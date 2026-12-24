// bayes_test: a 99 percent accurate test for a rare disease says "positive": how likely are you ill? (03_shorts/bayes_test: script, PLAN.md, FACTCHECK_FIXES.md). 3D studio (#77, #81).
//   hook       a swab in the nose; the test, a proud machine with a medal "99%", pops its answer up like a toaster; the fear: ill or healthy?
//   guess      everybody in the square knows it: 99%; a hall of 160 doctors, one in five is right; a flap board: the rarer the disease, the smaller the number; "%" turns into two people
//   crowd      a thousand people on the square, ten blocks of a hundred, one ill in each
//   meaning    the medal is two medals; a hundred ill and a hundred healthy march through the gate of the test
//   test_*     the gate rolls over the thousand: ten ill hold up a card; then ten of the 990 healthy as well; one of them has a face
//   reveal     the twenty come forward: ten and ten; the board drops from 99% to 50%
//   why        everybody in rings of ten: 99 rings of healthy people, one of ill ones; 1% of the many is one ring too: as large as the ring of the ill
//   rarer      the same square at dusk: one ill among a thousand, eleven glowing cards
//   retest     the twenty again; ten keep a second card, ten throw theirs away; after two positives it is 99 of 100; the doctor's room
//   formula    Bayes at his blackboard; a tube of belief: from 1% to 50% when the card drops in
//   takeaway   the machine shows off its medal; the question is how rare the thing is
// Colours: red = ill, blue = healthy, a yellow card with a plus = the test said positive, violet = the test, teal = you, green = a right answer.
// Every number on screen comes from the four constants below (N, PREV, SENS, FPR). Counts are expected values rounded to whole people (9.9 -> 10), as the script says them.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { PAPER, clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook, ToyPose, View } from "./studio";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { EyePerson, aimEyes, headOf } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies, SKINS } from "./parts/folk";
import { Stamp } from "./parts/labels";
import { BX, Built, build, once, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Peep } from "./parts/peep";
import type { HandSpec } from "./parts/person";
import { crown, trunk } from "./parts/rail";
import { CoatFront, CoatSkirt, Chair, Glasses, Stetho, Table } from "./parts/things";
import { Cuff, Hand, aimHand, handGeo, wrists } from "./parts/toyhand";
import { Ararat, Sky, glassGeo, housesGeo } from "./parts/winter";
import RAW from "../data/bayes_test.json";

// ================================================================ the numbers
const N = 1000, PREV = 1 / 100, SENS = 0.99, FPR = 0.01, RARE = 1 / 1000;
const ILLN = Math.round(N * PREV), WELLN = N - ILLN, TP = Math.round(ILLN * SENS), FP = Math.round(WELLN * FPR), POSN = TP + FP, PPV = Math.round((100 * TP) / POSN); // 10, 990, 10, 10, 20, 50
const TIMES = WELLN / ILLN; // 99
const R_ILL = Math.round(N * RARE), R_WELL = N - R_ILL, R_FP = Math.round(R_WELL * FPR), R_POS = R_ILL + R_FP, R_PPV = Math.round((100 * R_ILL) / R_POS); // 1, 999, 10, 11, 9
const PPV2 = Math.round((100 * ILLN * SENS * SENS) / (ILLN * SENS * SENS + WELLN * FPR * FPR)); // 99
const RIGHT_DOCS = 21, DOCS = 160; // percent of 160 gynaecologists (Gigerenzer et al., 2007)
const AGAIN = String(Math.round(FP * FPR * 10) / 10).replace(".", ","); // 0,1

const ILL = "#E2384D", ILL_D = "#8E2336", POS = "#FFC91F", TEST = "#7A5CC8", TEST_L = "#B9A4F2", WIN = "#2FA84F", WELL = "#4F7FC4", TUFF = "#DB9583";
const WELLS = ["#4F7FC4", "#6C97D6", "#3D66A8", "#86AEE0", "#5A8FB8", "#7C93C9", "#A3BFE4"];
const PANTS = ["#3F4766", "#565E7E", "#2F3550", "#6A6880"];
const HAIR = ["#4A3428", "#2C2430", "#8A5A35", "#B98A4E", "#6B3A2E", "#CFCBD2"];
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const GRAN: ToyLook = { top: WELL, legs: "#3D4F86", hair: "#DAD7DE", style: "bun", logo: false };
const DOC: ToyLook = { top: "#FFFFFF", legs: "#4A5578", hair: "#2C2430", style: "bob", logo: false };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const lab = (t: number, a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.2));

const times = (S: Timeline) => ({
  rare0: S.at("hook", "հազվադեպ"), test0: S.at("hook", "Թեստը"), n99a: S.at("hook", "99"), ans: S.at("hook", "պատասխանը"), pos: S.at("hook", "դրական"), what: S.at("hook", "Որքա՞ն"), really: S.at("hook", "իսկապես"), illQ: S.at("hook", "հիվանդ", 1),
  guess: S.beat("guess"), g99: S.at("guess", "99"), similar: S.at("guess", "Նման"), err: S.at("guess", "սխալվում"), docs: S.at("guess", "բժիշկներ"), study: S.at("guess", "հետազոտությունում"), n160: S.at("guess", "160"), only: S.at("guess", "միայն"), fifth: S.at("guess", "հինգերորդը"), but: S.at("guess", "Իսկ"), dep: S.at("guess", "կախված"), rareG: S.at("guess", "հազվադեպ"), p50: S.at("guess", "50"), p9: S.at("guess", "9", 1), other: S.at("guess", "այլ", 0), count: S.at("guess", "Հաշվենք"), notP: S.at("guess", "տոկոսներով"), people: S.at("guess", "մարդկանցով"),
  crowd: S.beat("crowd"), thousand: S.at("crowd", "հազար", 0), dis: S.at("crowd", "Հիվանդությունը"), of100: S.at("crowd", "հարյուրից"), one: S.at("crowd", "մեկն"), so: S.at("crowd", "Ուրեմն"), ofK: S.at("crowd", "հազարից"), ten: S.at("crowd", "տասը"),
  mean: S.beat("meaning"), diff: S.at("meaning", "տարբեր"), ours: S.at("meaning", "Մեր"), hI: S.at("meaning", "հարյուր", 0), finds: S.at("meaning", "գտնում"), n99m: S.at("meaning", "99"), hW: S.at("meaning", "հարյուր", 1), onlyW: S.at("meaning", "միայն"), oneW: S.at("meaning", "մեկին"), give: S.at("meaning", "տալիս"),
  tsick: S.beat("test_sick"), tenI: S.at("test_sick", "Տասը"), found: S.at("test_sick", "գտնում"),
  thealthy: S.beat("test_healthy"), n990: S.at("test_healthy", "990"), pct: S.at("test_healthy", "մեկ"), tenW: S.at("test_healthy", "տասը"), also: S.at("test_healthy", "նույնպես"), alsoP: S.at("test_healthy", "դրական", 0), these: S.at("test_healthy", "Սրանք"), falseW: S.at("test_healthy", "կեղծ"),
  reveal: S.beat("reveal"), gather: S.at("reveal", "հավաքենք"), twenty: S.at("reveal", "Քսան"), ofThem: S.at("reveal", "Նրանցից"), illR: S.at("reveal", "հիվանդ"), tenR: S.at("reveal", "տասը"), soR: S.at("reveal", "Այսինքն"), your: S.at("reveal", "քո"), notR: S.at("reveal", "ոչ"), n99r: S.at("reveal", "99"), n50r: S.at("reveal", "50"),
  why: S.beat("why"), healthyW: S.at("why", "Առողջները"), n99w: S.at("why", "99"), illW: S.at("why", "հիվանդները"), testE: S.at("why", "Թեստի"), small: S.at("why", "փոքր"), oneE: S.at("why", "մեկ"), error: S.at("why", "սխալը"), huge: S.at("why", "հսկայական"),
  rarer: S.beat("rarer"), moreR: S.at("rarer", "ավելի"), ofK2: S.at("rarer", "հազարից"), same: S.at("rarer", "Թեստը"), oneI: S.at("rarer", "Հիվանդ"), butR: S.at("rarer", "իսկ"), falseR: S.at("rarer", "կեղծ"), tenF: S.at("rarer", "տասը"), posR: S.at("rarer", "Դրական"), of11: S.at("rarer", "տասնմեկից"), p9r: S.at("rarer", "9"),
  retest: S.beat("retest"), again20: S.at("retest", "Դրական"), n20: S.at("retest", "քսան"), again: S.at("retest", "նորից", 0), illA: S.at("retest", "Հիվանդները"), posA: S.at("retest", "դրական", 0), fromH: S.at("retest", "առողջներից"), each: S.at("retest", "յուրաքանչյուրը"), chance: S.at("retest", "շանս"), onePct: S.at("retest", "մեկ"), so2: S.at("retest", "ուստի"), none: S.at("retest", "ոչ"), ifW: S.at("retest", "Եթե"), equal: S.at("retest", "նույնքան"), two: S.at("retest", "երկու"), prob: S.at("retest", "հավանականությունը"), n99t: S.at("retest", "99"), real: S.at("retest", "Իրական"), confirm: S.at("retest", "հաստատում"), extra: S.at("retest", "լրացուցիչ"), hiv: S.at("retest", "ՄԻԱՎ"),
  formula: S.beat("formula"), bayes: S.at("formula", "Բայեսի"), start: S.at("formula", "Սկսիր"), spread: S.at("formula", "տարածված"), upd: S.at("formula", "թարմացրու"), ansF: S.at("formula", "պատասխանով"),
  take: S.beat("takeaway"), n99z: S.at("takeaway", "99"), ask: S.at("takeaway", "հարցրու"), how: S.at("takeaway", "որքա՞ն"), rareZ: S.at("takeaway", "հազվադեպ"), seek: S.at("takeaway", "փնտրում"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ people by the thousand: jointed, with faces, hands and cards, in some fifteen draws
const colr = (h: string) => once(`by-col${h}`, () => new THREE.Color(h));
class Bin {
  mesh: THREE.InstancedMesh; n = 0; cap: number;
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, cap: number, shadow = true) { this.cap = cap; this.mesh = new THREE.InstancedMesh(geo, mat, cap); this.mesh.frustumCulled = false; this.mesh.castShadow = shadow; this.mesh.receiveShadow = true; this.mesh.setColorAt(0, colr("#FFFFFF")); }
  put(m: THREE.Matrix4, c = "#FFFFFF") { if (this.n >= this.cap) return; this.mesh.setMatrixAt(this.n, m); this.mesh.setColorAt(this.n, colr(c)); this.n++; }
  done() { this.mesh.count = this.n; this.n = 0; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; }
}
const HR = 0.2;
const oh = (az: number, el: number, lift = 0): V3 => { const r = HR + lift; return [Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r * 1.05, Math.cos(az) * Math.cos(el) * r]; };
type Lod = 0 | 1 | 2; // the thousand, a hundred close by, a few in the foreground
const seg = (q: Lod, a: number, b: number, c: number) => (q === 2 ? c : q === 1 ? b : a);
const arcTube = (w: number, d: number, r: number, hi: Lod) => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w, d * 0.4, 0), new THREE.Vector3(0, -d, 0.008), new THREE.Vector3(w, d * 0.4, 0)), seg(hi, 3, 8, 14), r, seg(hi, 3, 5, 8), false);
type Mood = 0 | 1 | 2 | 3; // content, worried, shocked, overjoyed
const faceGeo = (m: Mood, hi: Lod) => build(`by-face${m}${hi}`, () => {
  const k = hi ? 1 : 1.25, e = new THREE.SphereGeometry(1, seg(hi, 6, 9, 16), seg(hi, 4, 7, 12)), c = "#ffffff", p: Part[] = [];
  for (const s of [-1, 1]) {
    if (m === 3) p.push({ g: arcTube(0.036, -0.03, 0.0105 * k, hi), c, at: oh(s * 0.36, 0.1, 0.004), rot: [-0.1, s * 0.36, 0] });
    else p.push({ g: e, c, at: oh(s * 0.36, 0.1, 0.001), rot: [-0.1, s * 0.36, 0], s: m === 2 ? [0.028 * k, 0.04 * k, 0.012] : [0.0225 * k, 0.032 * k, 0.012] });
    const w = m === 1 ? 1 : 0.42, b = m === 2 ? 1.1 : 0.2;
    if (m !== 3) p.push(stick(oh(s * 0.22, 0.38 + 0.1 * b + 0.13 * w, 0.006), oh(s * 0.5, 0.4 + 0.1 * b - 0.13 * w, 0.004), 0.0085 * k, 0.0085 * k, c));
  }
  if (m === 2) p.push({ g: e, c, at: oh(0, -0.44, 0.0), rot: [0.42, 0, 0], s: [0.036, 0.042, 0.012] });
  else p.push({ g: arcTube(0.052 * (m === 3 ? 1.25 : 1), m === 1 ? -0.026 : m === 3 ? 0.055 : 0.034, 0.0095 * k, hi), c, at: oh(0, m === 1 ? -0.46 : -0.4, 0.004), rot: [0.42, 0, 0] });
  return p;
});
const hairGeo = (style: number, hi: Lod) => build(`by-hair${style}${hi}`, () => {
  const c = "#ffffff", b = new THREE.SphereGeometry(1, seg(hi, 7, 10, 18), seg(hi, 5, 8, 14)), p: Part[] = [{ g: new THREE.SphereGeometry(1, seg(hi, 9, 16, 28), seg(hi, 4, 9, 16), 0, Math.PI * 2, 0, 1.45), c, at: [0, 0.006, -0.008], rot: [-0.42, 0, 0], s: [0.216, 0.226, 0.214] }];
  if (style === 1) for (const [a, e, r] of [[0, 1.0, 0.085], [0.6, 0.92, 0.085], [-0.6, 0.92, 0.085], [1.3, 0.6, 0.088], [-1.3, 0.6, 0.088], [2.1, 0.4, 0.1], [-2.1, 0.4, 0.1], [3.14, 0.6, 0.12], [2.6, -0.1, 0.09], [-2.6, -0.1, 0.09], [0, 1.45, 0.11]]) p.push({ g: b, c, at: oh(a, e, -0.02), s: [r, r, r] });
  if (style >= 2) for (const s of [-1, 1]) p.push(stick(oh(s * 1.45, 0.45), style === 2 ? [s * 0.19, -0.17, -0.03] : oh(s * 1.6, -0.05, -0.02), 0.055, 0.055, c));
  if (style === 2) p.push({ g: b, c, at: [0, -0.05, -0.1], s: [0.215, 0.2, 0.135] });
  if (style === 3) p.push({ g: b, c, at: [0, 0.24, -0.08], s: [0.1, 0.1, 0.1] });
  if (style === 4) p.push({ g: b, c, at: [0, 0.255, -0.03], s: [0.06, 0.06, 0.06] }, { g: new THREE.TorusGeometry(0.2, 0.034, seg(hi, 3, 5, 10), seg(hi, 9, 16, 30)), c, at: [0, 0.065, -0.012], rot: [Math.PI / 2 - 0.32, 0, 0] }); // a woolly hat: the ill
  return p;
});
const bodyGeo = (n: string, hi: Lod) => once(`by-b${n}${hi}`, () => {
  const lathe = (pts: number[][], z: number) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(seg(hi, 5, 10, 22)).map((q) => new THREE.Vector2(Math.max(0, q.x), q.y)), seg(hi, 8, 14, 26)).scale(1, 1, z);
  const cap = (r: number, L: number) => hi ? new THREE.CapsuleGeometry(r, L, seg(hi, 0, 3, 6), seg(hi, 0, 8, 14)) : new THREE.CylinderGeometry(r, r * 0.85, L + r, 5, 1, true);
  if (n === "torso") return lathe([[0, -0.06], [0.12, -0.055], [0.162, 0.0], [0.167, 0.1], [0.17, 0.24], [0.184, 0.36], [0.172, 0.44], [0.12, 0.505], [0.062, 0.53], [0.058, 0.58]], 0.78);
  if (n === "skirt") return lathe([[0, -0.45], [0.2, -0.45], [0.236, -0.44], [0.215, -0.24], [0.19, -0.05], [0.166, 0.1]], 0.85);
  if (n === "leg") return cap(0.074, 0.66).translate(0, -0.37, 0);
  if (n === "shoe") return (hi ? new THREE.CapsuleGeometry(0.048, 0.12, seg(hi, 0, 2, 5), seg(hi, 0, 7, 12)).rotateX(Math.PI / 2) : new THREE.BoxGeometry(0.1, 0.08, 0.21)).translate(0, -0.775, 0.045);
  if (n === "upper") return cap(0.06, 0.255).translate(0, 0.1275, 0);
  if (n === "fore") return cap(0.05, 0.235).translate(0, 0.1175, 0);
  if (n === "hand") return new THREE.SphereGeometry(0.054, seg(hi, 5, 8, 16), seg(hi, 4, 7, 12));
  const q = new THREE.SphereGeometry(1, seg(hi, 10, 16, 28), seg(hi, 7, 11, 20));
  return build(`by-head${hi}`, () => [{ g: q, c: "#fff", s: [HR, HR * 1.05, HR * 0.98] }, ...(hi ? [-1, 1].map((s): Part => ({ g: q, c: "#fff", at: [s * HR * 0.99, -0.01, 0], s: [0.03, 0.045, 0.036] })) : []), { g: hi ? q : new THREE.SphereGeometry(1, 4, 3), c: "#fff", at: oh(0, -0.1, 0.012), s: [0.024, 0.021, 0.024] }]);
});
const CARDW = 0.34, CARDH = 0.42;
const plusGeo = () => build("by-plus", () => [{ g: BX(0.21, 0.066, 0.014), c: "#fff", at: [0, 0, 0.017] }, { g: BX(0.066, 0.21, 0.014), c: "#fff", at: [0, 0, 0.017] }]);
const cardGeo = () => BX(CARDW, CARDH, 0.026, 0.012);
export type Card = { k: number; mode?: "up" | "chest" | "two"; s?: number };
export type Cit = { id: number; x: number; z: number; y?: number; s?: number; yaw?: number; lean?: number; top: string; legs?: string; hair?: string; style?: number; skin?: string; skirt?: boolean; under?: string; mood?: Mood; w?: number; wa?: number; nod?: number; turn?: number; arms?: [V3 | null, V3 | null]; card?: Card };
const UPV = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1);
export const Citizens: React.FC<{ people: Cit[]; hi?: boolean; glow?: number }> = ({ people, hi: near = false, glow = 0.2 }) => {
  const hi: Lod = !near ? 0 : people.length > 70 ? 1 : 2;
  const cap = Math.ceil((people.length + 1) / 40) * 40, bright = Math.round(glow * 10) / 10;
  const B = useMemo(() => {
    const m = clay("#FFFFFF", { rough: 0.78 }), sk = clay("#FFFFFF", { rough: 0.55 }), g = (n: string) => bodyGeo(n, hi);
    return { torso: new Bin(g("torso"), m, cap), skirt: new Bin(g("skirt"), m, cap), leg: new Bin(g("leg"), m, 2 * cap), shoe: new Bin(g("shoe"), clay("#FFFFFF", { rough: 0.5 }), 2 * cap), upper: new Bin(g("upper"), m, 2 * cap), fore: new Bin(g("fore"), m, 2 * cap), hand: new Bin(g("hand"), sk, 2 * cap), head: new Bin(g("head"), sk, cap),
      hair: [0, 1, 2, 3, 4].map((q) => new Bin(hairGeo(q, hi), clay("#FFFFFF", { rough: 0.85 }), cap)), face: ([0, 1, 2, 3] as Mood[]).map((q) => new Bin(faceGeo(q, hi), gloss("#2B2530"), cap, false)),
      card: new Bin(cardGeo(), clay(POS, { rough: 0.5, emissive: "#FFB400", glow: bright }), 2 * cap), plus: new Bin(plusGeo(), clay("#3A2A12", { rough: 0.6 }), 2 * cap, false) };
  }, [cap, hi, bright]);
  const M = new THREE.Matrix4(), L = new THREE.Matrix4(), O = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), d = new THREE.Vector3(), pole = new THREE.Vector3();
  const put = (b: Bin, x: number, y: number, z: number, rx: number, ry: number, c: string, s = 1) => { L.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, 0, "YXZ")), d.set(s, s, s)); b.put(O.multiplyMatrices(M, L), c); };
  const limb = (b: Bin, a: THREE.Vector3, z: THREE.Vector3, c: string) => { q.setFromUnitVectors(UPV, d.copy(z).sub(a).normalize()); L.compose(a, q, ONE); b.put(O.multiplyMatrices(M, L), c); };
  for (const c of people) {
    const s = c.s ?? 1;
    if (s < 0.02) continue;
    const wa = c.wa ?? 0, ph = (c.w ?? 0) * Math.PI * 2, sw = Math.sin(ph) * wa, skin = c.skin ?? SKINS[0];
    M.compose(new THREE.Vector3(c.x, (c.y ?? 0) + 0.035 * wa * Math.abs(Math.cos(ph)), c.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(c.lean ?? 0, c.yaw ?? 0, 0, "YXZ")), new THREE.Vector3(s, s, s));
    put(B.torso, 0, 0.842, 0, 0, 0, c.top);
    if (c.skirt) put(B.skirt, 0, 0.842, 0, 0, 0, c.top);
    put(B.head, 0, 1.577, 0.012, c.nod ?? 0, c.turn ?? 0, skin); if (hi && c.under) put(B.hair[2], 0, 1.572, 0.008, c.nod ?? 0, c.turn ?? 0, c.under, 0.985); put(B.hair[c.style ?? 0], 0, 1.577, 0.012, c.nod ?? 0, c.turn ?? 0, c.hair ?? HAIR[0]); put(B.face[c.mood ?? 0], 0, 1.577, 0.012, c.nod ?? 0, c.turn ?? 0, "#2B2530");
    const k = smooth(c.card?.k ?? 0), mode = c.card?.mode ?? "up", cs = c.card?.s ?? 1;
    for (const i of [0, 1]) {
      const u = i ? 1 : -1;
      put(B.leg, u * 0.09, 0.82, 0, u * 0.5 * sw, 0, c.legs ?? PANTS[0]); if (hi) put(B.shoe, u * 0.09, 0.82, 0, u * 0.5 * sw, 0, "#F4EFE8");
      const rest: V3 = [u * 0.25, 0.835, 0.05 - u * 0.2 * sw], sh = new THREE.Vector3(u * 0.18, 1.275, 0), to: V3 = c.arms?.[i] ?? rest, up = mode === "two" || (mode === "up" && i === 1);
      const goal: V3 = mode === "chest" ? [u * 0.17, 1.03, 0.3] : up ? [u * 0.27, 1.72, 0.1] : to, h = new THREE.Vector3(lerp(to[0], goal[0], k), lerp(to[1], goal[1], k), lerp(to[2], goal[2], k) + (up || mode === "chest" ? 0.18 * Math.sin(Math.PI * k) : 0));
      const D = h.clone().sub(sh), len = Math.min(0.4895, Math.max(0.05, D.length())); D.normalize();
      const x = (0.255 * 0.255 - 0.235 * 0.235 + len * len) / (2 * len), hh = Math.sqrt(Math.max(0, 0.255 * 0.255 - x * x));
      pole.set(u * 0.6, -0.4, -0.8); pole.addScaledVector(D, -pole.dot(D)).normalize();
      const el = sh.clone().addScaledVector(D, x).addScaledVector(pole, hh), en = sh.clone().addScaledVector(D, len);
      limb(B.upper, sh, el, c.top); limb(B.fore, el, en, c.top);
      const f = en.clone().sub(el).normalize(); put(B.hand, en.x + f.x * 0.035, en.y + f.y * 0.035, en.z + f.z * 0.035, 0, 0, skin);
      if (k > 0.05 && up) { put(B.card, en.x, en.y + 0.05 + (CARDH / 2) * cs * k, en.z + 0.045, -0.12, 0, "#FFFFFF", cs * k); put(B.plus, en.x, en.y + 0.05 + (CARDH / 2) * cs * k, en.z + 0.045, -0.12, 0, "#3A2A12", cs * k); }
    }
    if (k > 0.05 && mode === "chest") { put(B.card, 0, 1.12, 0.36, -0.1, 0, "#FFFFFF", cs * k); put(B.plus, 0, 1.12, 0.36, -0.1, 0, "#3A2A12", cs * k); }
  }
  const all = [B.torso, B.skirt, B.leg, B.shoe, B.upper, B.fore, B.hand, B.head, ...B.hair, ...B.face, B.card, B.plus];
  all.forEach((b) => b.done());
  return <>{all.map((b, i) => <primitive key={`${cap}${bright}${i}`} object={b.mesh} />)}</>;
};

// ---------------------------------------------------------------- the thousand: who is who, and three ways to stand
type Who = { top: string; legs: string; hair: string; style: number; skin: string; skirt: boolean; under?: string };
const who = (tag: string, i: number): Who => { const r = (k: string) => random(`by${tag}${k}${i}`), st = Math.floor(r("s") * 4); return { top: WELLS[Math.floor(r("t") * WELLS.length)], legs: PANTS[Math.floor(r("p") * PANTS.length)], hair: HAIR[Math.floor(r("h") * HAIR.length)], style: st, skin: SKINS[Math.floor(r("k") * 0.8 * SKINS.length)], skirt: st >= 2 && r("d") > 0.45 }; };
const HATS = ["#3E6DB5", "#5686CC", "#6F9DDC", "#2F5AA0", "#8FB4E6", "#4C7FA8"];
const WHO: Who[] = Array.from({ length: N }, (_, i) => { const w = who("k", i); return { ...w, hair: HATS[Math.floor(random(`byhat${i}`) * HATS.length)], style: 4, under: w.style >= 2 ? w.hair : undefined }; }); // on the square everybody has a hat, so a colour is what one sees from above
const sick = (w: Who): Who => ({ ...w, top: ILL, legs: ILL_D, hair: ILL, style: 4, skirt: false });
const PB = 5.7, SP0 = 0.51, BLOCKS: [number, number][] = [[-1, -1], [0, -1], [1, -1], [-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0], [-1, 1], [0, 1], [1, 1]];
const FRONT = 8; // the block in the middle of the front
const cellIn = (tag: string, b: number, not = -9) => { for (let k = 0; ; k++) { const r = 3 + Math.floor(random(`by509${tag}${b}r${k}`) * 6), c = 1 + Math.floor(random(`by509${tag}${b}c${k}`) * 8), i = r * 10 + c; if (Math.abs(r - Math.floor(not / 10)) + Math.abs(c - (not % 10)) > 2 || not < 0) return i; } };
const ILLS = BLOCKS.map((_, b) => b * 100 + (b === FRONT ? 76 : cellIn("ill", b))), FPS_ = BLOCKS.map((_, b) => b * 100 + cellIn("fp", b, ILLS[b] % 100));
const illIx = new Map(ILLS.map((id, k) => [id, k])), fpIx = new Map(FPS_.map((id, k) => [id, k]));
const block = (i: number, open = 1): V3 => { const b = BLOCKS[Math.floor(i / 100)], r = Math.floor((i % 100) / 10), c = i % 10, P = lerp(5.05, PB, open), j = 1 - open; return [b[0] * P + (c - 4.5) * SP0 + 0.26 * j * (random(`bjx${i}`) - 0.5), 0, b[1] * P + (r - 4.5) * SP0 + 0.26 * j * (random(`bjz${i}`) - 0.5)]; };
// rings of ten: 99 of the healthy (one of them holds the ten wrong alarms) and one of the ill
const RINGC = 11, RINGR = 9, RX = 1.92, RZ = 1.84;
const ringAt = (g: number): V3 => [((g % RINGC) - (RINGC - 1) / 2) * RX, 0, -9.4 + Math.floor(g / RINGC) * RZ];
const FPRING = RINGC * (RINGR - 1) + 6;
const inRing = (k: number): V3 => (k < 3 ? [-0.46 + 0.46 * k, 0, -0.4] : k < 7 ? [-0.66 + 0.44 * (k - 3), 0, 0] : [-0.46 + 0.46 * (k - 7), 0, 0.4]);
const RING = (() => {
  const out: [number, number][] = Array.from({ length: N }, () => [0, 0]);
  ILLS.forEach((id, k) => { out[id] = [-1, k]; }); FPS_.forEach((id, k) => { out[id] = [FPRING, k]; });
  const rest = Array.from({ length: N }, (_, i) => i).filter((i) => !illIx.has(i) && !fpIx.has(i)).sort((a, b) => block(a)[2] - block(b)[2] || a - b), gs = Array.from({ length: RINGC * RINGR }, (_, g) => g).filter((g) => g !== FPRING);
  for (let r = 0, at = 0; r < RINGR; r++) { const row = gs.filter((g) => Math.floor(g / RINGC) === r), take = rest.slice(at, at + row.length * 10).sort((a, b) => block(a)[0] - block(b)[0]); take.forEach((id, k) => { out[id] = [row[Math.floor(k / 10)], k % 10]; }); at += row.length * 10; }
  return out;
})();
type TownP = { view?: View; at: (i: number) => { p: V3; w?: number; wa?: number; yaw?: number }; ill?: (k: number) => number; ills?: Map<number, number>; card?: (i: number) => Card | undefined; hop?: (i: number) => number; s?: (i: number) => number; mood?: (i: number) => Mood | undefined; arms?: (i: number) => [V3 | null, V3 | null] | undefined; near?: number; glow?: number; discs?: boolean; big?: number };
// people outside the picture are not drawn
const seen = (v: View) => {
  const P = new THREE.Vector3(...v.pos), f = new THREE.Vector3(...v.look).sub(P).normalize(), r = f.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), u = r.clone().cross(f), k = 960 / Math.tan((v.fov * Math.PI) / 360), d = new THREE.Vector3();
  return (p: V3) => { d.set(p[0], p[1] + 0.9, p[2]).sub(P); const z = d.dot(f), m = (1.9 * k) / z, x = 540 + (d.dot(r) * k) / z, y = 740 - (d.dot(u) * k) / z; return z > 0.4 && x > -m && x < 1080 + m && y > -m && y < 1250 + m; };
};
const Town: React.FC<TownP> = ({ view, at, ill, ills = illIx, card, hop, s, mood, arms, near = 99, glow, discs = true, big = 0.5 }) => {
  const ok = view ? seen(view) : () => true, lo: Cit[] = [], hi: Cit[] = [], spots: { p: V3; s: V3 }[] = [];
  for (let i = 0; i < N; i++) {
    const g = at(i), k = ills.get(i), q = k === undefined ? 0 : ill?.(k) ?? 1, w = q > 0.5 ? sick(WHO[i]) : WHO[i], size = (s?.(i) ?? 1) * (0.94 + 0.1 * random(`bs${i}`)) * (1 + big * q);
    if (size < 0.02 || !ok(g.p)) continue;
    const c: Cit = { id: i, x: g.p[0], y: g.p[1] + (hop?.(i) ?? 0), z: g.p[2], yaw: g.yaw ?? 0.3 * (random(`by${i}`) - 0.5), s: size, ...w, mood: mood?.(i) ?? (q > 0.5 ? 1 : 0), w: g.w, wa: g.wa, card: card?.(i), arms: arms?.(i) };
    (g.p[2] > near ? hi : lo).push(c);
    if (discs && q > 0.05) spots.push({ p: [g.p[0], 0.012, g.p[2]], s: [q * (0.9 + 2.2 * big), 1, q * (0.9 + 2.2 * big)] });
  }
  return <><Citizens people={lo} glow={glow} />{near < 90 ? <Citizens people={hi} hi glow={glow} /> : null}{spots.length ? <Copies geo={once("by-spot", () => new THREE.CylinderGeometry(0.42, 0.42, 0.02, 28))} mat={clay("#FFC3C6", { emissive: ILL, glow: 0.25 })} items={spots} shadow={false} /> : null}</>;
};

// ================================================================ the square: pink tuff, a clock tower, trees, Ararat
const groundMat = () => once("by-ground", () => {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d") as CanvasRenderingContext2D, a = new THREE.Color("#DDB99B"), b = new THREE.Color("#C99F82"), m = new THREE.Color();
  g.fillStyle = "#C4997C"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { m.copy(a).lerp(b, 0.55 * random(`bg${i}|${j}`) + ((i + j) % 2 ? 0.25 : 0)); g.fillStyle = `#${m.getHexString()}`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 12); t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, envMapIntensity: 0.4 });
});
const towerGeo = () => build("by-tower", () => {
  const o: Part[] = [{ g: BX(7, 11, 5), c: TUFF, at: [0, 5.5, 0] }, { g: BX(7.6, 0.4, 5.6), c: "#F8E9DB", at: [0, 11.1, 0] }, { g: BX(4.4, 5.2, 4), c: "#E6AE9E", at: [0, 13.7, 0] }, { g: BX(4.9, 0.36, 4.5), c: "#F8E9DB", at: [0, 16.4, 0] }, { g: new THREE.ConeGeometry(2.6, 2.8, 8), c: "#B4604E", at: [0, 17.9, 0] }, { g: BX(0.12, 1.4, 0.12), c: "#E3B34C", at: [0, 19.8, 0] },
    { g: new THREE.CylinderGeometry(1.35, 1.35, 0.2, 40).rotateX(Math.PI / 2), c: "#F8E9DB", at: [0, 13.9, 2.05] }, { g: new THREE.CylinderGeometry(1.12, 1.12, 0.2, 40).rotateX(Math.PI / 2), c: "#FFFFFF", at: [0, 13.9, 2.1] }, { g: BX(0.11, 0.85, 0.05), c: "#2E2933", at: [0, 14.3, 2.24] }, { g: BX(0.6, 0.11, 0.05), c: "#2E2933", at: [0.27, 13.9, 2.24] }];
  for (const x of [-2.2, 0, 2.2]) for (const y of [8.6]) o.push({ g: BX(1.3, 2.4, 0.2), c: "#F8E9DB", at: [x, y, 2.5] }, { g: BX(0.95, 2.1, 0.24), c: "#6E8FA6", at: [x, y, 2.52] });
  return o;
});
const TREEX = [-13, -9.6, -5.2, 5.2, 9.6, 13];
const DAYC: [string, string, string] = ["#FFF4E4", "#D6EAF6", "#A8D2EE"], DUSKC: [string, string, string] = ["#FFB08A", "#B27DB4", "#4A4C94"];
const Plaza: React.FC<{ night?: number; back?: boolean }> = ({ night = 0, back = true }) => (
  <group>
    <Sky c={DAYC} to={DUSKC} k={night} />
    {night < 0.5 ? <Ararat at={[-9, 4, -90]} s={0.62} /> : <Ararat at={[-9, 4, -90]} s={0.62} k={0.5} />}
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={groundMat()} receiveShadow><planeGeometry args={[60, 60]} /></mesh>
    {[[14.4, 15.4, "#B9705F"], [15.65, 15.85, "#F4E2D0"], [13.95, 14.15, "#F4E2D0"]].map(([a, b, c], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} material={clay(c as string, { rough: 0.9 })} receiveShadow><ringGeometry args={[a as number, b as number, 120]} /></mesh>)}
    {(back ? [[-14, -15, 0], [14, -15, 0]] : [[-14, -15, 0], [14, -15, 0], [-15.5, 0, Math.PI / 2], [15.5, 0, -Math.PI / 2]]).map(([x, z, r], i) => <group key={i} position={[x, 0, z]} rotation={[0, r, 0]}><Built g={housesGeo()} /><Built g={glassGeo(true)} mat={painted(0.2, { tint: night > 0.5 ? "#FFC46B" : "#9FC2D6", emissive: "#FFB84D", glow: night > 0.5 ? 1 : 0, env: 0.9 })} shadow={false} /><Built g={glassGeo(false)} mat={painted(0.15, { tint: night > 0.5 ? "#4A5688" : "#A9C9DA", env: 1 })} shadow={false} /></group>)}
    <Built g={towerGeo()} at={[0, 0, -23]} />
    <Copies geo={trunk()} mat={clay("#8A5F3F", { rough: 0.9 })} items={TREEX.map((x) => ({ p: [x, 0, -17.0] as V3, s: 1.05 }))} /><Copies geo={crown()} mat={clay("#FFFFFF", { rough: 0.9 })} items={TREEX.map((x, i) => ({ p: [x, 0, -17.0] as V3, s: 1.05, yaw: i, c: ["#5FA04A", "#6FB054", "#83B84E"][i % 3] }))} />
  </group>
);
const FAR: V3 = [8.2, 16.6, 11.8];
const Sq: React.FC<{ view: View; night?: number; at?: V3; area?: number; back?: boolean; children: React.ReactNode }> = ({ view, night = 0, at = [0, 0, 0], area = 16.5, back, children }) => (
  <Studio view={view} at={at} area={area} floor={false} bg={night > 0.5 ? "#5A5597" : "#CFE6F3"} keyDir={FAR} light={night > 0.5 ? 1.25 : 2.5} ambient={night > 0.5 ? 0.62 : 0.82} keyColor={night > 0.5 ? "#C9B8FF" : undefined} shade={0.85}><Plaza night={night} back={back} />{children}</Studio>
);
const WIDE = { c: [0, 0.7, -0.1] as V3, h: 17.4, yaw: 0, pitch: 0.95 };

// ================================================================ the test: a machine with a face, as a box on a counter and as a gate on wheels
type Look = "proud" | "busy" | "sheepish";
const ScreenFace: React.FC<{ at: V3; w: number; h: number; mood?: Look; look?: number; t: number }> = ({ at, w, h, mood = "proud", look = 0, t }) => {
  const m = clay("#EFE9FF", { emissive: "#D9CCFF", glow: 0.9 }), bl = (t * 0.31) % 1 > 0.955 ? 0.15 : 1, e = h * 0.17;
  return (
    <group position={at}>
      <RBox at={[0, 0, 0]} size={[w, h, 0.08]} r={0.035} mat={clay("#33285E", { rough: 0.3, coat: 0.6 })} />
      {[-1, 1].map((q) => <group key={q}><Ball at={[q * w * 0.2 + look * w * 0.06, h * 0.1, 0.045]} r={[e * 0.75, e * bl * (mood === "proud" ? 0.8 : 1.05), 0.02]} mat={m} shadow={false} />{mood === "busy" ? null : <Seg a={[q * w * 0.13, h * (mood === "sheepish" ? 0.41 : 0.375), 0.045]} b={[q * w * 0.28, h * (mood === "sheepish" ? 0.3 : 0.365), 0.045]} r={h * 0.025} mat={m} shadow={false} />}</group>)}
      <group position={[look * w * 0.05, -h * 0.2, 0.05]} scale={[h, h * (mood === "sheepish" ? -0.7 : 1), h]}>{mood === "busy" ? <Seg a={[-0.16, 0, 0]} b={[0.16, 0, 0]} r={0.028} mat={m} shadow={false} /> : <Tube name="by-grin" pts={[[-0.2, 0.05, 0], [0, -0.07, 0], [0.2, 0.05, 0]]} r={0.026} mat={m} shadow={false} />}</group>
    </group>
  );
};
const Medal: React.FC<{ at: V3; s?: number; rim?: string; swing?: number; text?: string }> = ({ at, s = 1, rim = TEST, swing = 0, text = "99%" }) => s <= 0.02 ? null : (
  <group position={at} rotation={[0, 0, swing]} scale={s}>
    {[-1, 1].map((q) => <Seg key={q} a={[q * 0.13, 0, 0]} b={[q * 0.02, -0.24, 0.012]} r={0.032} mat={clay(rim, { rough: 0.8 })} />)}
    <group position={[0, -0.42, 0.02]}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(rim)} castShadow><cylinderGeometry args={[0.24, 0.24, 0.05, 40]} /></mesh>{Array.from({ length: 14 }, (_, i) => <Ball key={i} at={[0.235 * Math.cos((i * Math.PI) / 7), 0.235 * Math.sin((i * Math.PI) / 7), 0]} r={0.035} mat={gloss(rim)} />)}<mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.2, 0.2, 0.05, 40]} /></mesh><Words at={[0, -0.005, 0.0395]} h={0.21} max={0.52} color="#33285E">{text}</Words></group>
  </group>
);
const PlusCard: React.FC<{ at?: V3; rot?: V3; s?: number }> = ({ at = [0, 0, 0], rot, s = 1 }) => s <= 0.02 ? null : (
  <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[CARDW, CARDH, 0.022]} r={0.01} mat={clay(POS, { rough: 0.5, emissive: "#FFB400", glow: 0.15 })} /><mesh geometry={plusGeo()} position={[0, 0, -0.004]} material={clay("#3A2A12", { rough: 0.6 })} receiveShadow /></group>
);
// the box: about 0.9 wide, stands on `at`; out 0..1 pops the card up through the slot on its top
const Tester: React.FC<{ at: V3; s?: number; yaw?: number; t: number; out?: number; mood?: Look; look?: number; shake?: number; medal?: number; swing?: number }> = ({ at, s = 1, yaw = 0, t, out = 0, mood = "proud", look = 0, shake = 0, medal = 1, swing = 0 }) => (
  <group position={[at[0] + 0.012 * shake * Math.sin(t * 55), at[1], at[2]]} rotation={[0, yaw, 0.012 * shake * Math.sin(t * 47)]} scale={s}>
    {out > 0.02 ? <PlusCard at={[0, 0.78 + 0.5 * out, 0]} s={1.18} rot={[-0.03, 0, 0]} /> : null}
    <RBox at={[0, 0.49, 0]} size={[0.96, 0.86, 0.52]} r={0.11} mat={gloss("#FBF8FF", { rough: 0.35 })} />
    <RBox at={[0, 0.17, 0.005]} size={[0.975, 0.12, 0.525]} r={0.04} mat={gloss(TEST)} />
    <RBox at={[0, 0.918, 0]} size={[0.56, 0.03, 0.12]} r={0.012} mat={clay("#33285E")} />
    {[-0.34, 0.34].map((x) => <RBox key={x} at={[x, 0.03, 0]} size={[0.14, 0.07, 0.4]} r={0.025} mat={clay("#4B4268")} />)}
    <ScreenFace at={[0, 0.7, 0.25]} w={0.7} h={0.3} mood={mood} look={look} t={t} />
    {[-0.4, 0.4].map((x, i) => <Ball key={x} at={[x, 0.95, 0.1]} r={0.035} mat={clay(TEST_L, { emissive: TEST_L, glow: shake > 0.1 && Math.floor(Math.max(0, t) * 8) % 2 === i ? 1.4 : 0.2 })} shadow={false} />)}
    <Medal at={[0, 0.545, 0.285]} s={0.68 * medal} swing={swing} />
  </group>
);
const Gate: React.FC<{ w: number; h?: number; z?: number; t: number; mood?: Look; look?: number; k?: number; sign?: number; n?: string; roll?: number }> = ({ w, h = 3.4, z = 0, t, mood = "proud", look = 0, k = 1, sign = 1, n = "ԹԵՍՏ", roll = 0 }) => (
  <group position={[0, 0, z]}>
    {[-1, 1].map((q) => <group key={q} position={[(q * w) / 2, 0, 0]}><RBox at={[0, h / 2 + 0.18, 0]} size={[0.8, h, 0.9]} r={0.2} mat={gloss("#FBF8FF", { rough: 0.35 })} /><RBox at={[0, h * 0.38, 0]} size={[0.83, 0.5, 0.93]} r={0.14} mat={gloss(TEST)} />{[-0.3, 0.3].map((zz) => <group key={zz} position={[0, 0.2, zz * 1.3]} rotation={[roll, 0, 0]}><mesh rotation={[0, 0, Math.PI / 2]} material={clay("#3B3642")} castShadow><cylinderGeometry args={[0.2, 0.2, 0.94, 24]} /></mesh></group>)}</group>)}
    <RBox at={[0, h + 0.1, 0]} size={[w + 0.9, 1.0 * sign, 1.0]} r={0.26} mat={gloss("#FBF8FF", { rough: 0.35 })} />
    <RBox at={[0, h - 0.36 * sign, 0]} size={[w - 0.6, 0.14, 0.5]} r={0.06} mat={clay(TEST_L, { emissive: "#9C7BFF", glow: 0.9 * k + 0.1 })} />
    <ScreenFace at={[0, h + 0.1, 0.5]} w={2.3 * sign} h={0.78 * sign} mood={mood} look={look} t={t} />
    {[-1, 1].map((q) => <group key={q} position={[q * (1.4 + 1.25) * sign, h + 0.1, 0.52]}><RBox at={[0, 0, 0]} size={[2.1 * sign, 0.72 * sign, 0.06]} r={0.025} mat={gloss(TEST)} /><Words at={[0, 0, 0.036]} h={0.62 * sign} max={1.9 * sign} color="#FFFFFF">{n}</Words></group>)}
    {k > 0.02 ? <mesh position={[0, (h - 0.4) / 2, 0]} material={clay("#B79BFF", { opacity: Math.round(k * 8) / 32, emissive: "#A585FF", glow: 0.8, side: THREE.DoubleSide })}><planeGeometry args={[w - 0.7, h - 0.4]} /></mesh> : null}
  </group>
);
// the station board: flap cells that turn over from one text to the next
const Flap: React.FC<{ a: string; b: string; k: number; at: V3; s: number; ink: string; i: number }> = ({ a, b, k, at, s, ink, i }) => (
  <group position={at} scale={s} rotation={[-Math.PI * smooth(k), 0, 0]}><RBox at={[0, 0, 0]} size={[0.62, 0.9, 0.05]} r={0.024} mat={clay("#2A2F4C", { rough: 0.5, coat: 0.2 })} />{a.trim() ? <Words at={[0, 0, 0.031 + 0.004 * i]} h={a === "%" ? 0.92 : 1.12} max={1.2} color={ink}>{a}</Words> : null}{b.trim() ? <Words at={[0, 0, -0.031 - 0.004 * i]} rot={[Math.PI, 0, 0]} h={b === "%" ? 0.92 : 1.12} max={1.2} color={ink}>{b}</Words> : null}</group>
);
type Flips = { at: number; s: string }[]; // three characters each
const Board: React.FC<{ at: V3; s?: number; t: number; flips: Flips; small?: Flips; posts?: number; yaw?: number }> = ({ at, s = 1, t, flips, small, posts, yaw = 0 }) => {
  const pick = (f: Flips) => { const i = Math.max(0, f.filter((x) => t >= x.at).length - 1); return { a: f[Math.max(0, i - 1)].s, b: f[i].s, at: i ? f[i].at : -99 }; }, big = pick(flips), sm = small ? pick(small) : null, y0 = small ? -0.28 : 0;
  return (
    <group position={at} scale={s} rotation={[0, yaw, 0]}>
      <RBox at={[0, 0, -0.07]} size={[2.35, small ? 1.72 : 1.22, 0.1]} r={0.045} mat={clay("#4B4F72", { rough: 0.45, coat: 0.3 })} />
      {[0, 1, 2].map((i) => <Flap key={i} i={i} a={big.a[i]} b={big.b[i]} k={clamp01((t - big.at - 0.07 * i) / 0.4)} at={[(i - 1) * 0.7, y0, 0.03]} s={1} ink="#FFFFFF" />)}
      {sm ? <group position={[0, 0.58, 0.03]} rotation={[-Math.PI * smooth((t - sm.at) / 0.4), 0, 0]}><RBox at={[0, 0, 0]} size={[2.04, 0.36, 0.05]} r={0.022} mat={clay("#2A2F4C", { rough: 0.5 })} /><Words at={[0, 0, 0.029]} h={0.36} max={3.1} color="#FFC4CA">{sm.a}</Words><Words at={[0, 0, -0.029]} rot={[Math.PI, 0, 0]} h={0.36} max={3.1} color="#FFC4CA">{sm.b}</Words></group> : null}
      {posts ? [-0.85, 0.85].map((x) => <Seg key={x} a={[x, -0.6, -0.08]} b={[x, -posts / s, -0.08]} r={0.05} mat={metal("#8A90A8")} />) : null}
    </group>
  );
};

// ================================================================ people one meets: real eyes, real hands
type EP = { at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const Eyed: React.FC<EP> = ({ pose, look, hands = [], children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return <EyePerson {...p} look={look} pose={pose}>{hands.map((h) => h ? <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group> : null)}{children}</EyePerson>;
};
const loc = (at: V3, yaw: number, p: V3): V3 => { const x = p[0] - at[0], z = p[2] - at[2]; return [x * Math.cos(yaw) - z * Math.sin(yaw), p[1] - at[1], x * Math.sin(yaw) + z * Math.cos(yaw)]; };
// a card held up beside the face in the hand at x > 0
const HOLD: ToyPose["arms"] = [{ swing: 0.05, out: 0.14, bend: 0.3 }, { to: [0.41, 1.12, 0.26], pole: [1, -0.8, -0.1] }];
const HOLDH: HandSpec = { i: 1, dir: [-0.12, 1, 0.05], up: [0.15, 0, -1], pose: "open" };
const HeldCard: React.FC<{ s?: number }> = ({ s = 1 }) => <PlusCard at={[0.4, 1.35, 0.325]} rot={[-0.05, -0.1, -0.1]} s={s} />;
const Doctor: React.FC<Omit<EP, "look"> & { ribbon?: boolean; look?: ToyLook }> = ({ onTorso, onHead, children, ribbon, look = DOC, ...p }) => (
  <Eyed {...p} look={look} onHead={<>{onHead}</>} onTorso={<><CoatFront shirt={TEST} /><Stetho />{ribbon ? <Ribbon at={[0.1, 0.34, 0.142]} s={0.55} /> : null}{onTorso}</>}><CoatSkirt />{children}</Eyed>
);
const Ribbon: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}><Tube name="by-rib" pts={[[-0.05, -0.12, 0], [0.0, -0.02, 0.006], [0.036, 0.07, 0.01], [0, 0.11, 0.01], [-0.036, 0.07, 0.01], [0.0, -0.02, 0.016], [0.05, -0.12, 0.02]]} r={0.014} mat={gloss("#D7263D")} /></group>;

// the clinic: mint wall, a window on Ararat, a chart, shelves
const chart = () => canvasMat("by-chart", 400, 560, (g) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 400, 560); g.fillStyle = "#2E2933"; g.textAlign = "center"; g.textBaseline = "middle"; ["Ա", "Բ Գ", "Դ Ե Զ", "Է Ը Թ Ժ", "Ի Լ Խ Ծ Կ"].forEach((s, i) => { g.font = `850 ${[170, 110, 78, 56, 40][i]}px NotoArm`; g.fillText(s, 200, [110, 250, 350, 430, 500][i]); }); });
const JARS = ["#E79BB0", "#8FC7A8", "#B9A4F2", "#F0C27E"];
const Clinic: React.FC<{ dark?: number; bare?: boolean; wall?: string; low?: boolean }> = ({ dark = 0, bare, wall = "#BFE0D2", low }) => (
  <group>
    <RBox at={[0, 1.9, -1.75]} size={[9, 4.4, 0.1]} r={0.01} mat={clay(dark > 0.5 ? "#4A4E86" : wall, { rough: 0.95 })} /><RBox at={[0, 0.5, -1.68]} size={[9, 1.0, 0.06]} r={0.01} mat={clay(dark > 0.5 ? "#3C3F70" : "#8FBFAC", { rough: 0.9 })} /><RBox at={[0, 1.02, -1.66]} size={[9, 0.05, 0.08]} r={0.01} mat={clay("#F6FBF8")} />
    <RBox at={[0, -0.05, 6.05]} size={[9, 0.1, 15.9]} r={0.01} mat={clay(dark > 0.5 ? "#5E5A86" : "#D0B392", { rough: 0.85 })} />
    {bare ? null : <>
      <group position={low ? [1.5, 1.3, -1.67] : [-1.25, 1.85, -1.67]}><RBox at={[0, 0, 0]} size={[1.2, 1.1, 0.03]} r={0.01} mat={clay("#BFE3F5", { emissive: "#BFE3F5", glow: 0.35 })} />{[[-0.18, 0.62, 0.52], [0.3, 0.42, 0.34]].map(([x, w, h], i) => <group key={i} position={[x, -0.52, 0.02]}><mesh position={[0, h / 2, 0]} material={clay("#98A6D6")} scale={[1, 1, 0.05]}><coneGeometry args={[w, h, 40]} /></mesh><mesh position={[0, h * 0.8, 0.006]} material={clay("#FFFFFF")} scale={[1, 1, 0.06]}><coneGeometry args={[w * 0.4, h * 0.4, 40]} /></mesh></group>)}{[[0, 0.57, 1.32, 0.08], [0, -0.57, 1.4, 0.1], [-0.62, 0, 0.08, 1.2], [0.62, 0, 0.08, 1.2], [0, 0, 0.05, 1.1]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.05]} size={[w, h, i === 1 ? 0.2 : 0.09]} r={0.02} mat={clay("#FFFFFF", { rough: 0.5 })} />)}</group>
      <group position={low ? [-0.92, 1.42, -1.66] : [1.2, 1.85, -1.66]}><RBox at={[0, 0, -0.01]} size={[0.62, 0.86, 0.03]} r={0.012} mat={clay("#FFFFFF")} /><mesh position={[0, 0, 0.012]} material={chart()}><planeGeometry args={[0.56, 0.78]} /></mesh></group>
      {low ? null : <RBox at={[0.05, 2.02, -1.55]} size={[0.8, 0.04, 0.22]} r={0.012} mat={clay("#F6FBF8")} />}{(low ? [] : JARS).map((c, i) => <group key={c} position={[-0.24 + 0.2 * i, 2.04, -1.55]}><Seg a={[0, 0.05, 0]} b={[0, 0.11 + 0.03 * (i % 2), 0]} r={0.055} mat={gloss(c)} /><RBox at={[0, 0.2 + 0.03 * (i % 2), 0]} size={[0.075, 0.03, 0.075]} r={0.01} mat={clay("#FFFFFF")} /></group>)}
    </>}
  </group>
);
const Bubble: React.FC<{ x: number; y: number; on: number; size?: number; tail?: number; bg?: string; children: React.ReactNode }> = ({ x, y, on, size = 58, tail = 0, bg = "#FFFFFF", children }) => on <= 0.02 ? null : (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.min(on, 1.12)})`, opacity: clamp01(on * 2) }}>
    <svg width={90} height={60} style={{ position: "absolute", left: `calc(50% - 45px + ${tail * 40}px)`, top: "calc(100% - 9px)" }}><path d={`M 22 0 L ${45 + tail * 26} 50 L 66 0`} fill={bg} stroke={PAPER.ink} strokeWidth={5} strokeLinejoin="round" /></svg>
    <div style={{ position: "relative", fontFamily: FONT, fontWeight: 900, fontSize: size, color: PAPER.ink, background: bg, border: `5px solid ${PAPER.ink}`, borderRadius: size * 0.7, padding: `${size * 0.14}px ${size * 0.5}px`, whiteSpace: "nowrap", lineHeight: 1.2 }}>{children}<div style={{ position: "absolute", left: `calc(50% - 22px + ${tail * 40}px)`, bottom: -7, width: 42, height: 9, background: bg }} /></div>
  </div>
);

// ================================================================ hook
const Swab: React.FC<ShotP> = ({ t, T }) => {
  const tw = Math.sin(t * 9) * (0.4 + 0.6 * bump(t, 0.1, 2.4)), pose: ToyPose = { lean: -0.05, head: { pitch: -0.1 + 0.012 * tw, roll: 0.04 }, face: { smile: -0.7, brow: 0.8, worry: 0.75, blush: 0.75, sweat: 0.2 + t * 0.5 } }, m = headOf([0, 0, 0], 0, pose);
  const tip = new THREE.Vector3(0.012 + 0.004 * tw, -0.038, 0.226).applyMatrix4(m), dir = new THREE.Vector3(0.62, -0.3, 0.62).normalize(), on = (k: number): V3 => { const q = tip.clone().addScaledVector(dir, k); return [q.x, q.y, q.z]; };
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.53, 0.1], h: 0.86, yaw: -0.26, pitch: 0.03 }, { at: 0, dur: 2.7, c: [0.05, 1.54, 0.1], h: 0.74, yaw: -0.08 }]), hand = on(0.4), glove = clay(TEST, { rough: 0.35, coat: 0.3 });
  return (
    <>
      <Studio view={cam} at={[0, 1.4, 0]} area={1.7} floor={false} bg="#BFE0D2" ambient={0.9}>
        <Clinic low />
        <Eyed look={HERO} pose={pose} eyes={{ cross: 0.5, pitch: -0.33, yaw: 0.03, each: [1, 0.86 - 0.3 * bump(t, 1.2, 0.5)] }} />
        <Seg a={on(0.0)} b={on(0.035)} r={0.017} mat={clay("#FFFFFF", { rough: 0.95 })} /><Seg a={on(0.03)} b={on(0.5)} r={0.0062} mat={gloss("#D8CCF6")} />
        <group position={hand} quaternion={aimHand([-dir.x, -dir.y, -dir.z], [0.25, 1, 0.1])}><mesh geometry={handGeo("point", -1)[0]} material={glove} castShadow receiveShadow position={[0, -0.018, -0.03]} /></group>
        <Seg a={on(0.46)} b={[0.86, 1.02, 0.72]} r={0.056} r2={0.075} mat={clay("#FFFFFF", { rough: 0.8 })} />
      </Studio>
      <Tag x={540} y={1052} on={lab(t, T.rare0 - 0.1, T.test0 - 0.3)} size={52} bg="#FFD5D8">հազվադեպ հիվանդություն</Tag>
    </>
  );
};
const Toaster: React.FC<ShotP> = ({ t, T }) => {
  const x = t - T.pos + 0.12, out = x < 0 ? 0 : 1 - Math.exp(-7 * x) * Math.cos(11 * x), sh = clamp01((t - T.n99a - 1.7) / 0.6) * (x < 0 ? 1 : 0), jump = bump(t, T.pos - 0.05, 0.5), o = x > 0;
  const HA: V3 = [-0.98, 0, 0.2], DA: V3 = [0.98, 0, 0.15];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0.1], h: 2.35, yaw: -0.22, pitch: 0.1 }, { at: T.test0 - 0.1, dur: 0.9, c: [0, 1.3, 0.1], h: 2.05, yaw: -0.05 }, { at: T.n99a - 0.1, dur: 0.9, c: [0, 1.24, 0.2], h: 1.22, yaw: 0.1 }, { at: T.ans - 0.1, dur: 0.75, c: [0, 1.42, 0.1], h: 2.0, yaw: 0.02 }]);
  const hp: ToyPose = { lean: o ? -0.12 : 0.05, arms: o ? [{ to: [-0.255, 1.42, 0.1], pole: [-1, -0.4, 0.3] }, { to: [0.255, 1.42, 0.1], pole: [1, -0.4, 0.3] }] : [{ to: [-0.08, 1.36, 0.25], pole: [-1, -0.6, 0.2] }, { to: [0.08, 1.33, 0.26], pole: [1, -0.6, 0.2] }], face: { smile: o ? -0.9 : -0.3, open: o ? 0.8 : 0, brow: o ? 1 : 0.4, worry: 0.8, sweat: o ? t * 0.6 : 0 } };
  const dp: ToyPose = { lean: 0.05, arms: [{ to: [-0.28, lerp(1.02, 1.12, bump(t, T.test0, 0.8)), 0.36], pole: [-1, -0.7, 0] }, { to: [0.2, 0.98, 0.3], pole: [1, -0.6, 0] }], face: { smile: o ? -0.1 : 0.8, brow: 0.4, worry: o ? 0.5 : 0 } }, card: V3 = [0, 2.05, 0];
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.3} floor={false} bg="#BFE0D2" ambient={0.85}>
        <Clinic />
        <Table at={[0, 0.1, 0]} w={1.55} d={0.8} h={0.78} color="#E9C9A0" />
        <Tester at={[0, 0.88, 0]} s={0.92} t={t} out={out} mood={sh > 0.1 ? "busy" : "proud"} shake={sh} swing={0.12 * Math.sin(t * 5) * (1 - 0.5 * clamp01(t - T.n99a))} />
        <group position={[0, 0.08 * jump, 0]}><Eyed at={HA} yaw={0.75} look={HERO} pose={hp} eyes={{ ...aimEyes(headOf(HA, 0.75, hp), o ? card : [0, 1.4, 0.2]), open: 1 }} hands={o ? [{ i: 0, dir: [0.12, 1, 0.05], up: [-1, 0.1, 0.1], pose: "flat" }, { i: 1, dir: [-0.12, 1, 0.05], up: [1, 0.1, 0.1], pose: "flat" }] : [{ i: 0, dir: [0.7, 0.6, 0.1], up: [-0.4, 0.4, 1], pose: "fist" }, { i: 1, dir: [-0.7, 0.6, 0.1], up: [0.4, 0.4, 1], pose: "fist" }]} /></group>
        <Doctor at={DA} yaw={-0.72} pose={dp} eyes={aimEyes(headOf(DA, -0.72, dp), o ? [HA[0], 1.6, HA[2]] : [0, 1.4, 0.2])} onHead={<group position={[0, 0, 0.03]}><Glasses /></group>} hands={[{ i: 0, dir: [-0.1, 0.15, 1], up: [0, 1, 0], pose: "point" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0], pose: "flat" }]} />
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.n99a - 0.05, T.ans - 0.1)} size={70} bg="#E4DAFB">99% ճշգրիտ</Tag>
      <Tag x={540} y={236} on={pop(t, T.pos - 0.05)} size={64} bg="#FFE27A">դրական պատասխան</Tag>
    </>
  );
};
// a hill with a sun for the healthy future, a bed for the ill one
const Future: React.FC<{ t: number; x: number; y: number; on: number; ill?: boolean; w?: number }> = ({ t, x, y, on, ill, w = 330 }) => (
  <Peep x={x} y={y} w={w} h={w} round on={on} line={ill ? ILL : WELL} bg={ill ? "#F6D6D3" : "#CBE7F7"} view={{ pos: [0, 1.45, 4.6], look: [0, 1.28, 0], fov: ill ? 15 : 21 }} at={[0, 1.2, 0]} area={1.6}>
    {ill ? <><RBox at={[0, 1.35, -0.32]} size={[1.0, 0.72, 0.24]} r={0.11} mat={clay("#FFFFFF", { rough: 0.95 })} /><Toy look={{ ...HERO, skin: "#EFD0B8" }} pose={{ head: { roll: 0.16 + 0.03 * Math.sin(t * 2) }, face: { eyes: 0.45, worry: 1, smile: -0.8, blush: 1 } }} onHead={<><Seg a={[0.03, -0.09, 0.2]} b={[0.17, -0.02, 0.3]} r={0.012} mat={gloss("#FFFFFF")} /><Ball at={[0.17, -0.02, 0.3]} r={0.02} mat={gloss("#D7263D")} /><RBox at={[0, 0.16, 0.13]} size={[0.26, 0.07, 0.14]} r={0.03} mat={clay("#9CC7E8")} /></>} /><RBox at={[0, 0.95, 0.24]} size={[1.3, 0.56, 0.3]} r={0.13} mat={clay(ILL, { rough: 0.95 })} /></>
      : <><Ball at={[0, -0.75, -0.3]} r={[2.2, 0.98, 1]} mat={clay("#8FBF5E")} /><Ball at={[0.72, 2.0, -0.8]} r={0.2} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.7 })} /><Toy at={[0, 0.2 + 0.24 * Math.abs(Math.sin(t * 4)), 0]} scale={0.95} look={HERO} pose={{ feet: [{ p: [-0.2, 0.08, 0] }, { p: [0.2, 0.08, 0] }], arms: [{ to: [-0.42, 1.68, 0.05], pole: [-1, 0, 0] }, { to: [0.42, 1.68, 0.05], pole: [1, 0, 0] }], face: { smile: 1, open: 0.7, eyes: 0.1 } }} /></>}
  </Peep>
);
const Fear: React.FC<ShotP> = ({ t, T }) => {
  const a = smooth((t - T.really + 0.5) / 0.3), b = smooth((t - T.illQ + 0.1) / 0.35), pose: ToyPose = { arms: HOLD, head: { yaw: 0.1 * (b - a), roll: 0.03 * Math.sin(t * 2), pitch: 0.05 }, face: { smile: -0.6, brow: 0.6, worry: 1, blush: 0.5, sweat: t * 0.5 } }, m = headOf([0, 0, 0], 0, pose);
  const c = aimEyes(m, [0.42, 1.38, 0.45]), yaw = lerp(lerp(c.yaw, -0.5, a), 0.5, b), pitch = lerp(c.pitch, 0.24, a), cam = shotAt(t, [{ at: 0, c: [0.09, 1.68, 0.1], h: 1.02, yaw: 0.16, pitch: 0.0 }, { at: T.what - 0.1, dur: 3, c: [0.09, 1.73, 0.1], h: 1.14, yaw: -0.03 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.4, 0]} area={1.6} floor={false} bg="#4A4E86" light={2.2} ambient={0.75}><Clinic dark={1} bare /><Eyed look={HERO} pose={pose} eyes={{ yaw, pitch, open: 1 }} hands={[HOLDH]}><HeldCard s={1} /></Eyed></Studio>
      <Future t={t} x={278} y={478} w={380} on={pop(t, T.really - 0.4)} ill /><Future t={t} x={802} y={478} w={380} on={pop(t, T.really + 0.05)} />
      <Tag x={540} y={300} on={pop(t, T.what + 0.05)} size={110} bg="#FFE27A">?</Tag>
    </>
  );
};

// ================================================================ guess
const FRIENDS: { at: V3; yaw: number; look: ToyLook; arms: ToyPose["arms"]; hand: HandSpec; b: [number, number, number]; d: number }[] = [
  { at: [-0.84, 0, 0.0], yaw: 0.55, look: { top: "#8A78A8", legs: "#5B4F78", hair: "#DAD7DE", style: "bun", logo: false }, arms: [{ swing: 0.1 }, { to: [0.3, 1.32, 0.34], pole: [1, -0.8, 0] }], hand: { i: 1, dir: [-0.3, 0.5, 1], up: [0.2, 1, -0.4], pose: "open" }, b: [235, 470, 0.4], d: 0 },
  { at: [0.88, 0, 0.0], yaw: -0.55, look: { top: "#7FA36B", hair: "#2C2430", style: "short", logo: false }, arms: [{ to: [-0.3, 1.36, 0.32], pole: [-1, -0.8, 0] }, { swing: 0.1 }], hand: { i: 0, dir: [0.2, 0.9, 0.4], up: [0, 0.3, -1], pose: "open" }, b: [845, 455, -0.4], d: 0.22 },
  { at: [-0.42, 0, -0.85], yaw: 0.2, look: { top: "#D9935C", hair: "#8A5A35", style: "bob", logo: false }, arms: [{ to: [-0.4, 1.5, 0.2], pole: [-1, -0.6, 0] }, { swing: 0.1 }], hand: { i: 0, dir: [-0.1, 1, 0.1], up: [0, 0, -1], pose: "open" }, b: [440, 372, 0], d: 0.42 },
  { at: [0.46, 0, -0.9], yaw: -0.2, look: { top: "#C9C2B4", hair: "#6B3A2E", style: "curly", logo: false }, arms: [{ swing: 0.1 }, { to: [0.4, 1.5, 0.2], pole: [1, -0.6, 0] }], hand: { i: 1, dir: [0.1, 1, 0.1], up: [0, 0, -1], pose: "open" }, b: [660, 352, 0], d: 0.6 },
];
const WALKERS: Cit[] = Array.from({ length: 14 }, (_, i) => ({ id: i, x: -7 + 1.15 * i, z: -7 - 5 * random(`wz${i}`), ...who("w", i), yaw: random(`wy${i}`) > 0.5 ? 1.5 : -1.5 }));
const Many: React.FC<ShotP> = ({ t, T }) => {
  const g = smooth((t - T.g99) / 0.4), pose: ToyPose = { arms: [{ to: [-0.13, 1.0, 0.3], pole: [-1, -0.5, 0] }, { to: [0.13, 1.0, 0.3], pole: [1, -0.5, 0] }], hip: -0.02 - 0.05 * g, head: { yaw: 0.3 * Math.sin((t - T.g99) * 5) * g, pitch: 0.06 }, face: { smile: -0.7, brow: 0.5, worry: 1, sweat: t * 0.5 } };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.42, 0], h: 2.45, yaw: -0.2, pitch: 0.05 }, { at: T.guess.start, dur: 2.8, c: [0, 1.46, 0], h: 2.2, yaw: 0.1 }]);
  return (
    <>
      <Sq view={cam} at={[0, 1, 0]} area={3.6}>
        <Citizens people={WALKERS.map((w) => ({ ...w, x: w.x + (w.yaw as number > 0 ? 1 : -1) * 0.8 * (t - T.guess.start - 1.4), w: t * 0.95 + w.id * 0.37, wa: 0.9 }))} />
        {FRIENDS.map((f, i) => { const s = bump(t, T.g99 + f.d - 0.05, 0.5), say = t > T.g99 + f.d; return <group key={i} position={[0, 0.05 * s, 0]}><Eyed at={f.at} yaw={f.yaw} look={f.look} pose={{ lean: 0.08 + 0.08 * s, arms: f.arms, head: { roll: 0.05 * Math.sin(t * 3 + i) }, face: { smile: 0.8, brow: 0.7, open: say ? 0.25 + 0.4 * Math.abs(Math.sin(t * 8 + i)) : 0 } }} eyes={aimEyes(headOf(f.at, f.yaw, {}), [0, 1.5, 0.4])} hands={[f.hand]} onHead={i === 1 ? <><Seg a={[-0.06, -0.055, 0.2]} b={[0.06, -0.055, 0.2]} r={0.018} mat={clay("#2C2430")} /><Lathe at={[0, 0.12, 0.02]} name="by-cap" pts={[[0, 0.11], [0.16, 0.09], [0.235, 0.03], [0.2, 0], [0, 0]]} mat={clay("#5B5148", { rough: 0.9 })} /></> : undefined} /></group>; })}
        <Eyed at={[0, 0, 0.45]} look={HERO} pose={pose} eyes={{ yaw: 0.45 * Math.sin((t - T.g99) * 5) * g, pitch: 0.1 }} hands={[{ i: 0, dir: [0.3, 0.9, 0.2], up: [-0.2, 0, -1], pose: "open" }, { i: 1, dir: [-0.3, 0.9, 0.2], up: [0.2, 0, -1], pose: "open" }]}><PlusCard at={[0, 1.12, 0.38]} rot={[-0.1, 0, 0]} s={0.92} /></Eyed>
      </Sq>
      {FRIENDS.map((f, i) => <Bubble key={i} x={f.b[0]} y={f.b[1]} tail={f.b[2]} on={pop(t, T.g99 + f.d)} size={i < 2 ? 66 : 54}>99%</Bubble>)}
    </>
  );
};
// 160 doctors in a lecture hall; every one was sure, 21% were right
const DR = 10, DC = 16, RIGHTS = new Set(Array.from({ length: DOCS }, (_, i) => i).sort((a, b) => random(`by-doc${a}`) - random(`by-doc${b}`)).slice(0, Math.round((DOCS * RIGHT_DOCS) / 100)));
const hallGeo = () => build("by-hall", () => { const p: Part[] = []; for (let r = 0; r < DR; r++) p.push({ g: BX(9.6, 0.5 + 0.44 * r, 0.8), c: r % 2 ? "#8F6246" : "#9C6D4E", at: [0, (0.44 * r - 0.5) / 2, -0.8 * r] }, { g: BX(9.5, 0.86, 0.07, 0.02), c: "#C98F5F", at: [0, 0.44 * r + 0.43, -0.8 * r + 0.36] }, { g: BX(9.5, 0.05, 0.28, 0.02), c: "#E2B07E", at: [0, 0.44 * r + 0.87, -0.8 * r + 0.28] }); return p; });
const Doctors: React.FC<ShotP> = ({ t, T }) => {
  const sure = smooth((t - T.similar - 0.1) / 0.5), rev = (i: number) => smooth((t - T.only - 0.1 - 0.7 * random(`dr${i}`)) / 0.3), wrong = smooth((t - T.only + 0.2) / 0.5);
  const people = Array.from({ length: DOCS }, (_, i): Cit => { const r = Math.floor(i / DC), c = i % DC, ok = RIGHTS.has(i), w = who("d", i), k = ok ? rev(i) : 0, up = sure * (random(`dh${i}`) > 0.25 ? 1 : 0) * (ok ? 1 : 1 - wrong); return { id: i, x: (c - (DC - 1) / 2) * 0.58, y: 0.44 * r + 0.02 + 0.24 * k + 0.02 * Math.sin(t * 3 + i) * up, z: -0.8 * r - 0.08, ...w, top: "#FBFCFF", legs: "#DDE3EE", skirt: false, mood: ok && k > 0.5 ? 3 : wrong > 0.5 ? 1 : 0, nod: ok ? 0 : 0.22 * wrong, turn: 0.2 * Math.sin(t * 1.3 + i), arms: [null, [0.27, lerp(0.95, 1.72, Math.max(up, k)), 0.12]] }; });
  const cam = shotAt(t, [{ at: 0, c: [-1.0, 1.35, 0], h: 2.7, yaw: -0.22, pitch: 0.1 }, { at: T.similar, dur: 2.2, c: [0.3, 1.5, 0], h: 3.3, yaw: 0.1 }, { at: T.study - 0.2, dur: 1.4, c: [0, 2.9, -3.5], h: 8.3, yaw: 0, pitch: 0.36 }, { at: T.only, dur: 2.6, c: [0, 2.9, -3.5], h: 7.7, yaw: 0.05 }]);
  return (
    <>
      <Studio view={cam} at={[0, 2, -3]} area={6.5} floor={false} bg="#2F6A70" keyDir={[5, 13, 12]} ambient={0.75} shade={0.8}>
        <RBox at={[0, 4.5, -8.6]} size={[22, 13, 0.2]} r={0.02} mat={clay("#3D7F84", { rough: 0.95 })} />{[-6.4, 6.4].map((x) => <RBox key={x} at={[x, 4.5, -4]} size={[0.3, 13, 12]} r={0.02} mat={clay("#347076", { rough: 0.95 })} />)}{[-3.4, 0, 3.4].map((x) => <Ball key={x} at={[x, 7.9, -6]} r={[0.5, 0.18, 0.5]} mat={clay("#FFF2C4", { emissive: "#FFE9A0", glow: 0.9 })} shadow={false} />)}
        <Built g={hallGeo()} /><RBox at={[0, -0.05, 7]} size={[16, 0.1, 14]} r={0.02} mat={clay("#7E5640")} />
        <Citizens people={people} hi={t < T.study + 0.4} />
        {people.filter((p) => RIGHTS.has(p.id)).map((p) => { const k = rev(p.id); return k < 0.03 ? null : <group key={p.id} position={[p.x + 0.27, (p.y ?? 0) + 2.0, p.z + 0.1]} scale={0.62 * k}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(WIN, { emissive: WIN, glow: 0.3 })} castShadow><cylinderGeometry args={[0.36, 0.36, 0.06, 24]} /></mesh><mesh geometry={once("by-tick", () => build("by-tickg", () => [stick([-0.17, 0.01, 0.05], [-0.04, -0.13, 0.05], 0.045, 0.045, "#fff"), stick([-0.04, -0.13, 0.05], [0.19, 0.16, 0.05], 0.045, 0.045, "#fff")]))} material={clay("#FFFFFF")} /></group>; })}
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.docs, T.study + 0.1)} size={56}>սխալվում են նաև բժիշկներ</Tag>
      <Tag x={540} y={236} on={pop(t, T.n160 - 0.1)} size={56}>{DOCS} գինեկոլոգ{t > T.only + 0.3 ? <>՝ ճիշտ է <span style={{ color: WIN }}>{RIGHT_DOCS}%-ը</span></> : null}</Tag>
    </>
  );
};
// one lever from "one in ten" to "one in a thousand": the crowd on the table grows, what a positive is worth falls. The number is computed for every step
const GC = 50, GR = 20, RCELL = 18 * GC + 26, inA = (i: number) => { const c = i % GC, q = Math.floor(i / GC); return c >= 15 && c < 35 && q >= 15; };
const ORDER = (() => { const far = (i: number) => (inA(i) ? 0 : 100) + Math.hypot((i % GC) - 26, (Math.floor(i / GC) - 18) * 1.6) + 0.8 * random(`or${i}`), o = Array.from({ length: GC * GR }, (_, i) => i).filter((i) => i !== RCELL).sort((x, y) => far(x) - far(y)), rank = new Array<number>(GC * GR).fill(0); o.forEach((i, k) => { rank[i] = k + 1; }); return rank; })();
const worth = (m: number) => Math.round((100 * SENS) / (SENS + (m - 1) * FPR)); // a positive when one in m is ill
const Depends: React.FC<ShotP> = ({ t, T }) => {
  const e = 1 + smooth((t - T.dep) / (T.p50 - T.dep - 0.3)) + smooth((t - T.p9 + 0.55) / 0.55), M = Math.pow(10, e), step = (x: number) => (x > 990 ? 1000 : x > 400 ? Math.round(x / 100) * 100 : x > 96 && x < 112 ? 100 : x > 30 ? Math.round(x / 10) * 10 : Math.round(x)), m = step(M), any = t > T.other - 0.1;
  const val = `${worth(m)}%`.padStart(3, " "), flips: Flips = any ? [{ at: -9, s: `${worth(1000)}%`.padStart(3, " ") }, { at: T.other - 0.1, s: " ? " }] : [{ at: -9, s: val }], small: Flips = any ? [{ at: -9, s: "1000-ից 1 հիվանդ" }, { at: T.other - 0.2, s: "այլ դեպք" }] : [{ at: -9, s: `${m}-ից 1 հիվանդ` }];
  const z = clamp01(e - 2), S = 0.2 * Math.pow(0.078 / 0.2, z), OX = -0.02, zo = -7.5 * 0.56 * S * (1 - z), lx = lerp(-0.62, 0.62, (e - 1) / 2), HP: V3 = [lx + 0.14, 0, -0.36];
  const folk = Array.from({ length: GC * GR }, (_, i): Cit | null => { const red = i === RCELL, k = red ? 1 : clamp01(M + 0.001 - ORDER[i]); if (k < 0.03) return null; const w = red ? sick(WHO[i]) : WHO[i]; return { id: i, x: ((i % GC) - 24.5) * 0.56, z: (Math.floor(i / GC) - 9.5) * 0.56, ...w, s: k * (red ? 1.3 + 0.5 * z : 1), y: red ? 0.5 * bump(t, T.dep + 0.1, 0.5) + 0.7 * bump(t, T.p9 + 0.1, 0.5) : any ? 0.5 * Math.max(0, Math.sin((t - T.other) * 9 - (i % GC) * 0.25)) * clamp01((t - T.other) * 4) : 0, yaw: 0.3 * (random(`dy${i}`) - 0.5), mood: red ? 1 : 0 }; }).filter((c): c is Cit => c !== null);
  const pose: ToyPose = { lean: 0.14, arms: [{ to: [-0.21, 1.09, 0.33], pole: [-1, -0.7, 0] }, { to: [-0.05, 1.1, 0.33], pole: [1, -0.7, 0] }], head: { pitch: 0.14, yaw: 0.05 * Math.sin(t * 2) }, face: { smile: z > 0.5 ? -0.2 : 0.3, brow: 0.5 + 0.5 * z, open: 0.45 * bump(t, T.p9 - 0.1, 1.1) } };
  const cam = shotAt(t, [{ at: 0, c: [-0.05, 1.32, 0.2], h: 2.3, yaw: 0.24, pitch: 0.28 }, { at: T.dep - 0.2, dur: 2.6, c: [0, 1.4, 0.1], h: 2.75, yaw: 0.05, pitch: 0.26 }, { at: T.p50 - 0.3, dur: 3.2, c: [0, 1.38, 0.1], h: 2.62, yaw: -0.07, pitch: 0.29 }]);
  return (
    <Studio view={cam} at={[0, 1.1, 0.3]} area={2.6} floor={false} bg="#F0CFA8" ambient={0.75} shade={0.85}>
      <RBox at={[0, 2.2, -1.1]} size={[9, 5, 0.1]} r={0.01} mat={clay("#F0C99C", { rough: 0.95 })} /><RBox at={[0, 0.45, -1.04]} size={[9, 0.95, 0.06]} r={0.01} mat={clay("#C27E5C", { rough: 0.9 })} /><RBox at={[0, 0.95, -1.02]} size={[9, 0.06, 0.1]} r={0.02} mat={clay("#FFF3E2")} /><RBox at={[0, -0.05, 6.25]} size={[9, 0.1, 15.5]} r={0.01} mat={clay("#A8705A", { rough: 0.7 })} />
      {[-1.5, 1.5].map((x) => <group key={x} position={[x, 2.6, -0.95]}><Seg a={[0, 0, 0]} b={[0, 0, 0.18]} r={0.025} mat={metal("#D2A64C")} /><Ball at={[0, 0.06, 0.24]} r={0.14} mat={clay("#FFF2C4", { emissive: "#FFDF8A", glow: 0.9 })} shadow={false} /></group>)}
      <Board at={[0, 2.5, -0.9]} s={0.9} t={t} flips={flips} small={small} />
      {/* the table leans to the viewer, so that the crowd on it can be counted */}
      <group position={[OX, 0.88, 0]} rotation={[0.36, 0, 0]}><RBox at={[0, -0.04, 0.58]} size={[2.44, 0.08, 1.2]} r={0.03} mat={clay("#B07D55", { rough: 0.6, coat: 0.2 })} /><RBox at={[0, 0.002, 0.6]} size={[2.32, 0.012, 1.06]} r={0.005} mat={clay("#F3DEC0", { rough: 0.95 })} /><RBox at={[0, 0.03, 1.14]} size={[2.44, 0.07, 0.06]} r={0.02} mat={clay("#8A5F45")} /><group position={[0, 0.008, 0.62 + zo]} scale={S}><Citizens people={folk} hi={M < 130} /></group></group>
      {[-1.06, 1.02].map((x) => <React.Fragment key={x}><RBox at={[x, 0.4, 0.12]} size={[0.09, 0.8, 0.09]} r={0.02} mat={clay("#8A5F45")} /><RBox at={[x, 0.2, 0.95]} size={[0.09, 0.42, 0.09]} r={0.02} mat={clay("#8A5F45")} /></React.Fragment>)}
      <RBox at={[OX, 0.9, 0.0]} size={[1.6, 0.06, 0.1]} r={0.02} mat={clay("#4B4F72", { rough: 0.5 })} /><Seg a={[lx + 0.02, 0.91, 0.0]} b={[lx + 0.02, 1.06, 0.0]} r={0.017} mat={metal("#D2A64C")} /><Ball at={[lx + 0.02, 1.09, 0.0]} r={0.045} mat={gloss("#D2A64C")} />
      <Eyed at={HP} look={HERO} pose={pose} eyes={{ yaw: 0.16 * Math.sin(t * 1.7), pitch: any ? 0.25 : -0.3, open: 1 }} hands={[{ i: 0, dir: [0.35, -0.2, 1], up: [0, 1, 0.2], pose: "open" }, { i: 1, dir: [-0.2, -0.15, 1], up: [0, 1, 0.2], pose: "open" }]} />
    </Studio>
  );
};
// the percent sign: its two rings are two heads, a father's and a child's
const PA: Who = { top: "#6C97D6", legs: "#3F4766", hair: "#4A3428", style: 1, skin: SKINS[0], skirt: false }, KID: Who = { top: "#86AEE0", legs: "#565E7E", hair: "#8A5A35", style: 2, skin: SKINS[2], skirt: true };
const PAID = FRONT * 100 + 94, KIDID = FRONT * 100 + 95; WHO[PAID] = PA; WHO[KIDID] = KID;
const Percent: React.FC<ShotP> = ({ t, T }) => {
  const f = smooth((t - T.notP - 0.25) / 0.45), k = smooth((t - T.people + 0.25) / 0.45), wob = 0.06 * Math.sin((t - T.count) * 7) * (1 - f), c = "#3D8F86", X = 0.27, z0 = 7.99;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, z0], h: 2.1, yaw: -0.3, pitch: 0.02 }, { at: T.count, dur: 2.5, c: [0, 1.1, z0], h: 1.75, yaw: 0.12, pitch: 0.06 }]), ks = 0.66, tall = pop(t, T.count - 0.05);
  const body = (w: Who, x: number, s: number, i: number) => <Toy at={[x, 0, z0]} scale={s} look={{ top: w.top, legs: w.legs, hair: w.hair, skin: w.skin, style: w.style === 1 ? "curly" : "bob", logo: false }} pose={{ arms: i ? [{ to: [-0.34, 1.32, 0.1], pole: [-1, 0, 0] }, { to: [0.36, lerp(0.9, 1.72, k), 0.1], pole: [1, -0.6, 0] }] : [{ to: [-0.38, lerp(0.9, 1.7, k) + 0.05 * Math.sin(t * 12) * k, 0.1], pole: [-1, -0.6, 0] }, { to: [0.28, 0.86, 0.1], pole: [1, 0, 0] }], face: { smile: 1, brow: 0.5 } }} />;
  return (
    <>
      <Sq view={cam} at={[0, 1, z0]} area={3.4}>
        <group position={[0, 0, 0]} rotation={[0, 0, wob]}>
          {k < 0.98 ? [[-X, 1.577, 1], [X, 1.577 * ks, ks * 1.18]].map(([x, y, s], i) => <mesh key={i} position={[x, y, z0]} scale={s * tall * (1 + 0.14 * bump(t, T.people - 0.25, 0.4))} material={gloss(c)} castShadow><torusGeometry args={[0.19, 0.062, 18, 48]} /></mesh>) : null}
          {[1, -1].map((q) => <group key={q} position={[lerp(0.02 + q * 0.127, q * 0.95, f), lerp(1.28 + q * 0.283, 0.07, f * f) + 0.12 * Math.sin(Math.PI * f), z0 + 0.35 * f]} rotation={[0, 0, lerp(-0.42, -q * 1.45 - (q < 0 ? 0.2 : 0), f)]} scale={tall * (1 - smooth((t - T.people - 0.05) / 0.3))}><Seg a={[0, -0.31, 0]} b={[0, 0.31, 0]} r={0.062} mat={gloss(c)} /></group>)}
        </group>
        {k > 0.02 ? <>{[0, 1].map((i) => { const s = i ? ks : 1, x = i ? X : -X; return <group key={i} position={[x * (1 - k), 1.577 * s * (1 - k), z0 * (1 - k)]} scale={k}>{body(i ? KID : PA, x, s, i)}</group>; })}</> : null}
      </Sq>
      <Tag x={540} y={236} on={pop(t, T.people - 0.1)} size={60}>հաշվենք մարդկանցով</Tag>
    </>
  );
};

// ================================================================ crowd
const blockAt = (i: number, open: number, moving: number) => { const p = block(i, open); return { p, w: moving * 1.7 + random(`bw${i}`), wa: moving > 0 && moving < 1 ? 0.8 * Math.sin(Math.PI * moving) : 0, yaw: lerp(0.9, 0.12, open) * (random(`by${i}`) - 0.5) }; };
const Mark: React.FC<{ k: number; b?: number; c?: string }> = ({ k, b = FRONT, c = "#FFFFFF" }) => k <= 0.02 ? null : <group position={[BLOCKS[b][0] * PB, 0.02, BLOCKS[b][1] * PB]}>{[[0, -2.72, 5.56 * k, 0.12], [0, 2.72, 5.56 * k, 0.12], [-2.72, 0, 0.12, 5.56 * k], [2.72, 0, 0.12, 5.56 * k]].map(([x, z, w, d], i) => <mesh key={i} position={[x, 0, z]} scale={[w, 0.03, d]} geometry={BX(1, 1, 1)} material={clay(c, { emissive: c, glow: 0.4 })} />)}</group>;
const Crowd: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.crowd.start - 0.1, mv = clamp01((t - T.dis) / 1.3), open = smooth(mv), cam = shotAt(t, [{ at: 0, c: [0, 1.22, 7.99], h: 2.3, yaw: 0.12, pitch: 0.06 }, { at: t0 + 0.05, dur: 2.0, ...WIDE }, { at: T.dis, dur: 1.4, ...WIDE, h: 17.4, yaw: 0.05 }, { at: T.of100 - 0.35, dur: 0.95, c: [0, 0.9, 5.5], h: 5.9, yaw: -0.04, pitch: 0.62 }, { at: T.one + 0.2, dur: 1.0, c: [0, 1.0, 5.6], h: 5.0, yaw: 0.05, pitch: 0.56 }, { at: T.so - 0.05, dur: 1.2, ...WIDE }, { at: T.ten, dur: 1.6, ...WIDE, h: 17.2, yaw: 0.03 }]);
  const order = [FRONT, 7, 9, 5, 4, 3, 6, 1, 0, 2], when = (k: number) => (k === FRONT ? T.one - 0.05 : T.ofK + 0.13 * order.indexOf(k));
  const s = (i: number) => { if (i === PAID || i === KIDID) return t < t0 + 1.0 ? 0 : i === KIDID ? 0.66 : 1; const p = block(i, 0), d = Math.hypot(p[0], p[2] - 8.5); return t > t0 + 3 ? 1 : Math.min(1.08, pop(t, t0 + 0.05 + 0.052 * d)); };
  return (
    <>
      <Sq view={cam} back={t > t0 + 1.4}>
        <Town view={cam} big={t > T.of100 && t < T.so + 0.3 ? 0.14 : 0.5} at={(i) => blockAt(i, open, mv)} s={s} ill={(k) => smooth((t - when(k)) / 0.25)} near={t < t0 + 1.2 ? 5.5 : t > T.of100 - 0.2 && t < T.so + 0.5 ? 3 : 99} hop={(i) => (illIx.has(i) ? 0.35 * bump(t, when(illIx.get(i) as number), 0.5) + (i === ILLS[FRONT] ? 0.42 * smooth((t - T.one) / 0.3) * (1 - smooth((t - T.so - 0.4) / 0.5)) : 0) : 0.03 * Math.max(0, Math.sin(t * 5 + i * 1.7)) * (i % 4 === 0 ? 1 : 0))} mood={(i) => (illIx.has(i) && t > when(illIx.get(i) as number) ? 1 : i % 7 === 0 ? 3 : 0)} arms={(i) => (i % 9 === 0 && mv === 0 ? [null, [0.36, 1.66 + 0.05 * Math.sin(t * 9 + i), 0.1]] : undefined)} />
        {t < t0 + 1.0 ? <><Toy at={[-0.27, 0, 7.99]} look={{ top: PA.top, legs: PA.legs, hair: PA.hair, style: "curly", logo: false }} pose={{ arms: [{ to: [-0.38, 1.7 + 0.05 * Math.sin(t * 12), 0.1], pole: [-1, -0.6, 0] }, { to: [0.28, 0.86, 0.1], pole: [1, 0, 0] }], face: { smile: 1, brow: 0.5 } }} /><Toy at={[0.27, 0, 7.99]} scale={0.66} look={{ top: KID.top, legs: KID.legs, hair: KID.hair, skin: KID.skin, style: "bob", logo: false }} pose={{ arms: [{ to: [-0.34, 1.32, 0.1], pole: [-1, 0, 0] }, { to: [0.36, 1.72, 0.1], pole: [1, -0.6, 0] }], face: { smile: 1, brow: 0.5 } }} /></> : null}
        <Mark k={smooth((t - T.of100 + 0.1) / 0.4) * (1 - smooth((t - T.so) / 0.4))} />
      </Sq>
      <Tag x={540} y={236} on={lab(t, T.thousand - 0.05, T.of100 - 0.35)} size={76}>{N} մարդ</Tag>
      <Tag x={540} y={236} on={lab(t, T.of100 - 0.05, T.so - 0.05)} size={66}>{Math.round(1 / PREV)}-ից <span style={{ color: ILL }}>1 հիվանդ</span></Tag>
      <Tag x={540} y={236} on={pop(t, T.ofK - 0.05)} size={62}>{N} × 1% = <span style={{ color: ILL }}>{ILLN} հիվանդ</span></Tag>
    </>
  );
};

// ================================================================ meaning: two kinds of accurate
const GZ = -1.4, LANE = 3.5, MISS = 87, WRONG = 83; // the ill one the test misses, the healthy one it alarms
const Hall: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <><RBox at={[0, 5, -14]} size={[34, 12, 0.2]} r={0.02} mat={clay("#CFC4EA", { rough: 0.95 })} /><RBox at={[0, -0.05, 0]} size={[34, 0.1, 30]} r={0.02} mat={clay("#C9A98C", { rough: 0.85 })} />{[-9, -3, 3, 9].map((x) => <group key={x} position={[x, 5.2, -13.85]}><RBox at={[0, 0, 0]} size={[3.4, 4.6, 0.1]} r={0.03} mat={clay("#FFFFFF")} /><RBox at={[0, 0, 0.04]} size={[3.0, 4.2, 0.1]} r={0.03} mat={clay("#CBE7F7", { emissive: "#BFE3F5", glow: 0.35 })} /><RBox at={[0, 0, 0.08]} size={[0.14, 4.2, 0.1]} r={0.03} mat={clay("#FFFFFF")} /></group>)}
    {[[-LANE, "#F3B9BC"], [LANE, "#B7D0F0"]].map(([x, c]) => <RBox key={c as string} at={[x as number, 0.0, 0]} size={[6.3, 0.03, 27]} r={0.01} mat={clay(c as string, { rough: 0.95 })} shadow={false} />)}{children}</>
);
const squad = (t: number, side: -1 | 1, z: number, ill: boolean, move: number, ttt: Tm): Cit[] => Array.from({ length: 100 }, (_, i): Cit => {
  const r = Math.floor(i / 10), c = i % 10, w = ill ? sick(who("q", i)) : WHO[i + 300], zz = z + (r - 4.5) * 0.56, past = smooth((zz - GZ - 0.1) / 0.55), hit = ill ? i !== MISS : i === WRONG, odd = ill ? i === MISS : i === WRONG, o = odd ? past : 0;
  return { id: i, x: side * LANE + (c - 4.5) * 0.56, z: zz, y: odd ? 0.25 * bump(t, ill ? ttt.n99m + 0.25 : ttt.oneW, 0.5) : 0, s: 1 + (odd ? 0.12 * o : 0), yaw: 0, ...w, mood: odd && o > 0.5 ? 2 : ill ? 1 : 0, w: t * 1.4 + (r % 2) * 0.5, wa: move, card: hit ? { k: past, s: ill ? 1 : 1.9 } : undefined, arms: odd && ill ? [[-0.4, lerp(0.84, 1.3, o), 0.15], [0.4, lerp(0.84, 1.3, o), 0.15]] : undefined };
});
const Meaning: React.FC<ShotP> = ({ t, T }) => {
  const sp = smooth((t - T.diff + 0.05) / 0.6), up = 1 - smooth((t - T.ours + 0.05) / 0.4), a = clamp01((t - T.hI + 0.7) / (T.n99m - T.hI + 0.95)), b = clamp01((t - T.hW + 0.55) / (T.oneW - T.hW + 0.55)), mv = (k: number) => (k > 0 && k < 1 ? Math.min(1, 5 * k, 5 * (1 - k)) : 0), za = lerp(-8.2, 2.9, a), zb = lerp(-8.2, 2.9, b);
  const cam = shotAt(t, [{ at: 0, c: [0, 2.9, GZ + 0.5], h: 4.4, yaw: -0.22, pitch: 0.02 }, { at: T.mean.start, dur: 2.9, c: [0, 2.6, GZ + 0.5], h: 4.0, yaw: 0.1 }, { at: T.ours - 0.05, dur: 1.4, c: [-LANE + 0.6, 1.3, 0.6], h: 9.6, yaw: -0.05, pitch: 0.42 }, { at: T.finds - 0.2, dur: 1.4, c: [-LANE + 0.25, 1.1, 2.6], h: 7.4, yaw: 0.02, pitch: 0.52 }, { at: T.hW - 0.45, dur: 0.9, c: [LANE - 0.4, 1.2, 1.2], h: 9.0, yaw: 0.05, pitch: 0.42 }, { at: T.oneW - 0.4, dur: 0.9, c: [LANE - 0.25, 1.1, 2.7], h: 7.2, yaw: -0.02, pitch: 0.52 }, { at: T.give - 0.55, dur: 0.8, c: [0, 1.4, 2.5], h: 11.2, yaw: 0, pitch: 0.6 }]);
  const ma: V3 = [-1.0 * sp, 2.95, GZ + 0.62], mb: V3 = [1.0 * sp, 2.95, GZ + 0.62], miss: V3 = [-LANE + (7 - 4.5) * 0.56, 2.35, za + 3.5 * 0.56];
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={10} floor={false} bg="#CFC4EA" keyDir={[7, 15, 12]} ambient={0.78} shade={0.85}>
        <Hall><Gate w={13.6} z={GZ} t={t} mood={sp > 0.4 && up > 0.5 ? "sheepish" : "proud"} k={0.5 + 0.5 * Math.max(mv(a), mv(b))} sign={1} />
          {up > 0.02 ? <group><Medal at={ma} s={2.6 * up} rim={sp > 0.35 ? ILL : TEST} swing={0.1 * Math.sin(t * 4)} />{sp > 0.02 ? <Medal at={mb} s={2.6 * up * smooth(sp * 3)} rim={sp > 0.35 ? WELL : TEST} swing={-0.1 * Math.sin(t * 4)} /> : null}</group> : null}
          {t > T.ours - 0.2 ? <Citizens people={squad(t, -1, za, true, mv(a), T)} /> : null}{t > T.hW - 0.8 ? <Citizens people={squad(t, 1, zb, false, mv(b), T)} /> : null}</Hall>
      </Studio>
      <Tag p={[ma[0], 1.05, ma[2]]} view={cam} on={pop(t, T.diff + 0.3) * up} size={60} bg="#FFD5D8">հիվանդ</Tag>
      <Tag p={[mb[0], 1.05, mb[2]]} view={cam} on={pop(t, T.diff + 0.5) * up} size={60} bg="#D3E4FA">առողջ</Tag>
      <Tag x={540} y={236} on={lab(t, T.ours, T.hI - 0.1)} size={56}>մեր օրինակում</Tag>
      <Tag x={540} y={236} on={lab(t, T.hI, T.hW - 0.2)} size={58} bg="#FFD5D8">100 հիվանդից{t > T.n99m - 0.1 ? "՝ 99" : ""}</Tag>
      <Tag p={miss} view={cam} dy={-34} on={lab(t, T.n99m + 0.45, T.hW - 0.35)} size={46}>?</Tag>
      <Tag x={540} y={236} on={lab(t, T.hW, T.give - 0.45)} size={58} bg="#D3E4FA">100 առողջից{t > T.oneW - 0.1 ? "՝ 1" : ""}</Tag>
      <Tag p={[-LANE, 0.3, 6.3]} view={cam} on={pop(t, T.give - 0.35)} size={66} bg="#FFE27A">100-ից 99</Tag><Tag p={[LANE, 0.3, 6.3]} view={cam} on={pop(t, T.give - 0.2)} size={66} bg="#FFE27A">100-ից 1</Tag>
    </>
  );
};

// ================================================================ the test of the thousand
const BIG = 2.3; // a card in the wide view
const Sweep: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.tsick.start + 0.1) / 2.0), gz = lerp(-14.5, 13.5, u), cam = shotAt(t, [{ at: 0, c: [0, 1.4, 1.5], h: 13.5, yaw: 0.3, pitch: 0.42 }, { at: T.tsick.start, dur: 2.0, c: [0, 1.4, 1.2], h: 14.5, yaw: 0.1, pitch: 0.5 }, { at: T.tenI - 0.25, dur: 1.0, ...WIDE, h: 17.2 }]);
  const k = (i: number) => { const j = illIx.get(i); return j === undefined ? undefined : { k: smooth((gz - block(i)[2] - 0.2) / 1.2), s: BIG * (1 + 0.3 * bump(t, T.tenI + 0.12 * j, 0.4)) }; };
  return (
    <>
      <Sq view={cam}><Town view={cam} at={(i) => ({ p: block(i), yaw: 0.12 * (random(`by${i}`) - 0.5) })} card={k} near={99} hop={(i) => (illIx.has(i) ? 0.4 * bump(t, T.tenI + 0.12 * (illIx.get(i) as number), 0.45) : 0.12 * bump(gz, block(i)[2] - 1, 1.6))} />{u < 0.999 ? <Gate w={25.6} h={4.3} z={gz} t={t} sign={1.7} roll={gz * 4} mood="busy" /> : null}</Sq>
      <Tag x={540} y={236} on={lab(t, T.tsick.start + 0.1, T.tenI - 0.15)} size={62} bg="#E4DAFB">{N} թեստ</Tag>
      <Tag x={540} y={236} on={pop(t, T.tenI + 0.1)} size={62} bg="#FFD5D8">{ILLN} հիվանդ՝ {TP} դրական</Tag>
    </>
  );
};
const Blue: React.FC<ShotP> = ({ t, T }) => {
  const u = (t - T.thealthy.start) / 3.2, cam = shotAt(t, [{ at: 0, c: [-2.6, 1.3, 8.2], h: 3.0, yaw: -0.42, pitch: 0.1 }, { at: T.thealthy.start - 0.1, dur: 3.4, c: [2.6, 1.35, 8.2], h: 3.4, yaw: 0.34, pitch: 0.16 }]);
  return (
    <>
      <Sq view={cam} back={false} at={[0, 0, 4]} area={11}><Town view={cam} at={(i) => ({ p: block(i), yaw: 0.3 * (random(`by${i}`) - 0.5) })} near={5} discs={false} s={(i) => (illIx.has(i) ? 0 : 1)} hop={(i) => 0.13 * Math.max(0, Math.sin(t * 7 + block(i)[0] * 0.9)) * (i % 2 ? 1 : 0.5)} mood={(i) => (i % 3 === 0 ? 3 : 0)} arms={(i) => (i % 3 === 0 ? [[-0.38, 1.66 + 0.06 * Math.sin(t * 8 + i), 0.1], [0.38, 1.66 - 0.06 * Math.sin(t * 8 + i), 0.1]] : i % 3 === 1 ? [null, [0.36, 1.68 + 0.05 * Math.sin(t * 9 + i), 0.12]] : undefined)} /></Sq>
      <Tag x={540} y={236} on={pop(t, T.n990 - 0.3) * (u < 2 ? 1 : 0)} size={60} bg="#D3E4FA">{N} − {ILLN} = {WELLN} առողջ</Tag>
    </>
  );
};
const Alarm: React.FC<ShotP> = ({ t, T }) => {
  const when = (j: number) => T.pct + 0.25 + 0.15 * j, cam = shotAt(t, [{ at: 0, ...WIDE, h: 18.4, yaw: 0.07 }, { at: T.pct - 0.2, dur: 2.9, ...WIDE, h: 17.0, yaw: -0.04, pitch: 0.88 }]), n = FPS_.filter((_, j) => t > when(j)).length;
  return (
    <>
      <Sq view={cam}><Town view={cam} at={(i) => ({ p: block(i), yaw: 0.12 * (random(`by${i}`) - 0.5) })} card={(i) => (illIx.has(i) ? { k: 1, s: BIG * 0.8 } : fpIx.has(i) ? { k: pop(t, when(fpIx.get(i) as number)), s: BIG * 1.15 } : undefined)} hop={(i) => (fpIx.has(i) ? 0.55 * bump(t, when(fpIx.get(i) as number), 0.5) : 0)} mood={(i) => (fpIx.has(i) && t > when(fpIx.get(i) as number) ? 2 : undefined)} s={(i) => (fpIx.has(i) ? 1 + 0.45 * smooth((t - when(fpIx.get(i) as number)) / 0.2) : 1)} />
        <Copies geo={once("by-spot", () => new THREE.CylinderGeometry(0.42, 0.42, 0.02, 28))} mat={clay("#DCEBFF", { emissive: "#6FA8FF", glow: 0.35 })} shadow={false} items={FPS_.map((id, j) => { const p = block(id), q = smooth((t - when(j)) / 0.25) * 1.7; return { p: [p[0], 0.014, p[2]] as V3, s: [q, 1, q] as V3 }; })} /></Sq>
      <Tag x={540} y={236} on={pop(t, T.pct - 0.05)} size={60} bg="#D3E4FA">{WELLN} × 1%{n >= FP ? ` ≈ ${FP}` : ""}</Tag>
    </>
  );
};
const NEXT: { at: V3; look: ToyLook }[] = [{ at: [-0.72, 0, -0.12], look: { top: "#6C97D6", hair: "#4A3428", style: "short", logo: false } }, { at: [0.74, 0, -0.1], look: { top: "#3D66A8", hair: "#B98A4E", style: "bob", logo: false } }];
const Gran: React.FC<ShotP> = ({ t, T }) => {
  const see = smooth((t - T.alsoP + 0.2) / 0.3), off = smooth((t - T.these + 0.55) / 0.6), firm = smooth((t - T.falseW - 0.35) / 0.4), pose: ToyPose = { arms: [{ to: [lerp(-0.26, -0.2, 1 - firm), lerp(1.36, 0.98, firm), lerp(0.2, 0.06, firm)], pole: [-1, -0.5, 0.1] }, { to: [0.41, 1.12, 0.26], pole: [1, -0.8, -0.1] }], lean: -0.04 * see, head: { yaw: -0.22 * off * (1 - firm) + 0.08 * firm, pitch: 0.06 - 0.1 * firm, roll: 0.05 * Math.sin(t * 2.2) }, face: { smile: firm > 0.5 ? 0.35 : -0.6, open: see * (1 - off) * 0.85, brow: firm > 0.5 ? 0.1 : 1, worry: 0.8 * (1 - firm), blush: 0.6 } };
  const cam = shotAt(t, [{ at: 0, c: [0.03, 1.36, 0], h: 2.0, yaw: 0.24, pitch: 0.06 }, { at: T.also - 0.1, dur: 2.4, c: [0.05, 1.45, 0], h: 1.55, yaw: 0.02 }, { at: T.these - 0.4, dur: 1.2, c: [0.02, 1.36, 0], h: 2.0, yaw: -0.14, pitch: 0.08 }]), m = headOf([0, 0, 0], 0, pose), e = aimEyes(m, [0.4, 1.35, 0.33]);
  const rows = useMemo(() => Array.from({ length: 48 }, (_, i): Cit => ({ id: i, x: ((i % 12) - 5.5) * 0.62 + (Math.floor(i / 12) % 2) * 0.3, z: -1.0 - 0.62 * Math.floor(i / 12), yaw: 0, ...who("g", i), mood: 2 })), []);
  return (
    <>
      <Sq view={cam} at={[0, 1, 0]} area={3.4} back={false}>
        <Citizens hi people={rows.map((c, i) => ({ ...c, turn: Math.max(-0.7, Math.min(0.7, -c.x * 0.3)), mood: i % 4 === 0 ? 1 : off > 0.5 ? 2 : 0, lean: -0.06 * off, z: c.z - 0.12 * off }))} />
        {NEXT.map((n, i) => { const q = i ? 1 : -1, at: V3 = [n.at[0] + q * 0.22 * off, 0, n.at[2]], y = -q * 0.45; return <Eyed key={i} at={at} yaw={y} look={n.look} pose={{ side: q * -0.13 * off, arms: [{ to: i ? [-0.16, lerp(0.86, 1.2, off), 0.24] : [-0.25, 0.84, 0.06], pole: [-1, -0.6, 0] }, { to: i ? [0.25, 0.84, 0.06] : [0.16, lerp(0.86, 1.2, off), 0.24], pole: [1, -0.6, 0] }], face: { smile: -0.3, brow: 0.8 * see, open: 0.3 * off } }} eyes={aimEyes(headOf(at, y, {}), [0.25, 1.45, 0.3])} hands={[off > 0.3 ? { i: i ? 0 : 1, dir: [0, 1, 0.3], up: [0, 0.2, -1], pose: "flat" } : null]} />; })}
        <Eyed look={GRAN} pose={pose} eyes={{ yaw: lerp(e.yaw, off > 0.5 && firm < 0.5 ? 0.45 * Math.sin(t * 6) : 0, smooth((t - T.these + 0.5) / 0.3)), pitch: lerp(e.pitch, 0.02, off), open: 1 }} hands={[firm > 0.5 ? { i: 0, dir: [0.5, -0.4, 0.4], up: [-0.7, 0.3, 0.4], pose: "fist" } : { i: 0, dir: [0.4, 1, 0.05], up: [-1, 0.2, 0.3], pose: "flat" }, HOLDH]} onHead={<group position={[0, 0, 0.035]}><Glasses /></group>}><HeldCard s={1.05} /></Eyed>
      </Sq>
      <Stamp x={540} y={1010} on={ramp(t, T.falseW - 0.05, 0.22)} color={TEST} size={76} rot={-7}>կեղծ դրական</Stamp>
      <Tag x={540} y={236} on={pop(t, T.also - 0.05)} size={56} bg="#D3E4FA">առողջ, բայց դրական</Tag>
    </>
  );
};

// ================================================================ reveal: the twenty come forward
const STZ = 15.2, TIER = 1.02, TWENTY: number[] = [...ILLS, ...FPS_].sort((a, b) => random(`by20${a}`) - random(`by20${b}`));
const slot20 = (k: number): V3 => [((k % 10) - 4.5) * 0.76, k < 10 ? TIER : 0.25, STZ + (k < 10 ? -0.75 : 0.6)];
const slotSide = (j: number, side: -1 | 1): V3 => [side * (0.72 + 0.76 * (j % 5)), j < 5 ? TIER : 0.25, STZ + (j < 5 ? -0.75 : 0.6)];
const Stage: React.FC<{ w?: number; flat?: boolean }> = ({ w = 8.4, flat }) => <group position={[0, 0, STZ]}>{flat ? null : <><RBox at={[0, 0.5, -0.9]} size={[w, 1.0, 1.3]} r={0.05} mat={clay("#8D6BC9", { rough: 0.8 })} /><RBox at={[0, 1.005, -0.9]} size={[w - 0.3, 0.03, 1.1]} r={0.012} mat={clay("#F1E3D2", { rough: 0.8 })} /></>}<RBox at={[0, 0.115, 0]} size={[w, 0.23, 3.3]} r={0.05} mat={clay("#8D6BC9", { rough: 0.8 })} /><RBox at={[0, 0.235, 0]} size={[w - 0.3, 0.03, 3.0]} r={0.012} mat={clay("#F1E3D2", { rough: 0.8 })} /></group>;
const twenty = (t: number, T: Tm): Cit[] => TWENTY.map((id, k) => {
  const a = block(id), b = slot20(k), ill = illIx.has(id), j = ill ? (illIx.get(id) as number) : (fpIx.get(id) as number), c = slotSide(j, ill ? -1 : 1), u = clamp01((t - T.gather + 0.35 - 0.02 * k) / 2.5), v = smooth((t - T.ofThem - 0.03 * j) / 0.8), e = smooth(u), w = ill ? sick(WHO[id]) : WHO[id];
  const p: V3 = [lerp(lerp(a[0], b[0], e), c[0], v), lerp(lerp(0, b[1], smooth((u - 0.72) / 0.2)), c[1], v), lerp(lerp(a[2], b[2], e), c[2], v)], run = u > 0 && u < 1 ? 1 : v > 0 && v < 1 ? 0.7 : 0, pick = ill ? T.illR + 0.1 * j : T.tenR + 0.06 * j;
  return { id, x: p[0], y: p[1] + 0.22 * bump(t, pick, 0.4), z: p[2], s: 1.02, yaw: run && u < 1 ? 0.4 * Math.sign(b[0] - a[0]) : 0, ...w, w: t * 2.1 + k * 0.3, wa: run, mood: ill ? 1 : v > 0.9 ? 0 : 1, card: { k: 1, mode: "chest", s: 1.0 } };
});
const Rest: React.FC<{ t: number; view: View }> = ({ t, view }) => <Town view={view} discs={false} at={(i) => ({ p: block(i), yaw: 0.12 * (random(`by${i}`) - 0.5) })} s={(i) => (illIx.has(i) || fpIx.has(i) ? 0 : 1)} hop={(i) => 0.04 * Math.max(0, Math.sin(t * 4 + i * 1.7)) * (i % 4 === 0 ? 1 : 0)} />;
const Gather: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.8, 2], h: 17, yaw: -0.08, pitch: 0.66 }, { at: T.gather - 0.3, dur: 2.7, c: [0, 1.6, STZ - 1.2], h: 7.6, yaw: 0.03, pitch: 0.24 }, { at: T.ofThem, dur: 1.9, c: [0, 1.75, STZ - 0.4], h: 7.2, yaw: -0.04, pitch: 0.17 }]), g = pop(t, T.ofThem + 0.55);
  return (
    <>
      <Sq view={cam} at={[0, 0, 6]} area={14}><Rest t={t} view={cam} /><Stage /><Citizens people={twenty(t, T)} hi /></Sq>
      <Tag x={540} y={236} on={lab(t, T.twenty - 0.1, T.ofThem + 0.1)} size={62} bg="#FFE27A">{POSN} դրական պատասխան</Tag>
      <Tag p={[-2.25, 3.55, STZ]} view={cam} on={pop(t, T.illR - 0.1)} size={60} bg="#FFD5D8">{TP} հիվանդ</Tag><Tag p={[2.25, 3.55, STZ]} view={cam} on={pop(t, T.tenR + 0.05) * Math.min(1, g)} size={60} bg="#D3E4FA">{FP} առողջ</Tag>
    </>
  );
};
const You: React.FC<ShotP> = ({ t, T }) => {
  const fall = smooth((t - T.n50r + 0.1) / 0.4), ease = smooth((t - T.n50r - 0.5) / 0.7), HZ = 18.6, pose: ToyPose = { arms: [{ to: [lerp(-0.25, -0.33, ease), lerp(0.84, 1.12, ease), lerp(0.06, 0.24, ease)], pole: [-1, -0.7, 0] }, { to: [0.41, 1.12, 0.26], pole: [1, -0.8, -0.1] }], hip: 0.0, head: { yaw: 0.28 * Math.sin((t - T.your) * 2.4) * (1 - fall), pitch: 0.02 - 0.05 * ease, roll: 0.07 * ease }, face: { smile: lerp(-0.6, 0.45, ease), brow: 0.7, worry: 0.9 * (1 - ease), open: 0.35 * bump(t, T.n50r + 0.1, 0.8), blush: 0.5 } };
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.62, HZ], h: 1.5, yaw: 0.2, pitch: 0.0 }, { at: T.soR - 0.1, dur: 1.5, c: [0.05, 1.68, HZ], h: 1.6, yaw: 0.05, pitch: -0.02 }, { at: T.notR - 0.35, dur: 1.2, c: [0.05, 1.9, HZ], h: 2.16, yaw: -0.02, pitch: -0.05 }, { at: T.n50r + 0.6, dur: 2.2, c: [0.05, 1.87, HZ], h: 1.98, yaw: -0.08 }]);
  return (
    <>
      <Sq view={cam} at={[0, 1, HZ - 1.5]} area={6}><Rest t={t} view={cam} /><Stage />
        <Citizens people={twenty(99999, T).map((c) => ({ ...c, wa: 0, turn: c.x > 0 ? -0.25 : 0.25 }))} hi />
        <Board at={[0, 3.72, STZ - 1.9]} s={1.2} t={t} posts={3.6} flips={[{ at: -9, s: "   " }, { at: T.n99r - 0.2, s: "99%" }, { at: T.n50r - 0.1, s: `${PPV}%` }]} />
        <Eyed at={[0, 0, HZ]} look={HERO} pose={pose} eyes={{ yaw: 0.5 * Math.sin((t - T.your) * 2.4) * (1 - fall), pitch: lerp(0, 0.3 * (1 - ease), fall), open: 1 }} hands={[ease > 0.2 ? { i: 0, dir: [-0.6, 0.25, 0.7], up: [0, -1, 0.3], pose: "open" } : null, HOLDH]}><HeldCard s={1} /></Eyed></Sq>
      <Tag x={540} y={1076} on={pop(t, T.n50r + 0.35)} size={60} bg="#FFE27A">{TP} / {POSN} = {PPV}%</Tag>
    </>
  );
};

// ================================================================ why: rings of ten
const RED: V3 = [0, 0, 8.3];
const ringGeo = () => once("by-ringd", () => new THREE.CylinderGeometry(0.9, 0.9, 0.05, 40));
const Rings: React.FC<ShotP> = ({ t, T }) => {
  const mv = clamp01((t - T.why.start - 0.1) / 1.9), e = smooth(mv), out = smooth((t - T.error + 0.35) / 0.9), pair = smooth((t - T.small + 0.2) / 0.8), rx = lerp(0, -1.15, pair), alarm = (k: number) => smooth((t - T.oneE - 0.07 * k) / 0.25), n = Math.round(TIMES * clamp01((t - T.n99w + 0.55) / 1.1));
  const rc = (g: number): V3 => { if (g < 0) return [rx, 0, RED[2]]; const p = ringAt(g); return g === FPRING ? [lerp(p[0], 1.15, out), 0.6 * Math.sin(Math.PI * out), lerp(p[2], RED[2], out)] : p; };
  const at = (i: number) => { const a = block(i), [g, k] = RING[i], c = rc(g), o = inRing(k), w = mv > 0 && mv < 1; return { p: [lerp(a[0], c[0] + o[0], e), c[1] * e, lerp(a[2], c[2] + o[2], e)] as V3, w: t * 1.8 + random(`bw${i}`), wa: w ? 0.9 : 0, yaw: 0.2 * (random(`by${i}`) - 0.5) }; };
  const cam = shotAt(t, [{ at: 0, ...WIDE }, { at: T.why.start - 0.1, dur: 2.0, c: [0, 0.4, 0.4], h: 18.2, yaw: 0.04, pitch: 1.12 }, { at: T.n99w, dur: 3, c: [0, 0.4, 0.6], h: 17.4, yaw: -0.04, pitch: 1.08 }, { at: T.testE - 0.4, dur: 1.4, c: [0.2, 0.8, 6.6], h: 6.2, yaw: 0.03, pitch: 0.6 }, { at: T.error + 0.1, dur: 1.1, c: [0, 1.0, 8.0], h: 4.5, yaw: 0, pitch: 0.46 }, { at: T.huge - 0.25, dur: 1.5, c: [0, 0.6, 0.9], h: 16.6, yaw: 0, pitch: 0.95 }]);
  return (
    <>
      <Sq view={cam} at={[0, 0, 1]} area={16.5}>
        <Town view={cam} at={at} discs={false} near={t > T.testE - 0.3 && t < T.huge + 0.6 ? 3.4 : 99} big={0.02 + 0.3 * smooth((t - T.huge) / 0.8)} card={(i) => { const [g, k] = RING[i]; return g === FPRING ? { k: alarm(k), s: 1.1 + 0.9 * smooth((t - T.huge) / 0.8) } : g < 0 ? { k: smooth((t - T.testE - 0.05 * k) / 0.3), s: 1.1 + 0.9 * smooth((t - T.huge) / 0.8) } : undefined; }} hop={(i) => { const [g, k] = RING[i]; return g === FPRING ? 0.3 * bump(t, T.oneE + 0.07 * k, 0.4) : g < 0 ? 0.25 * bump(t, T.illW + 0.05 * k, 0.4) : 0.16 * bump(t, T.n99w - 0.55 + (1.1 * g) / 99, 0.4); }} mood={(i) => (RING[i][0] === FPRING && t > T.oneE ? 2 : undefined)} s={(i) => (illIx.has(i) ? 0.85 : 1)} />
        <Copies geo={ringGeo()} mat={clay("#FFFFFF", { rough: 0.9 })} items={Array.from({ length: RINGC * RINGR }, (_, g) => { const p = rc(g), k = smooth((mv - 0.55) / 0.4); return { p: [p[0], 0.01 + p[1], p[2]] as V3, s: [k, 1, k] as V3, c: g === FPRING && t > T.oneE ? "#FFE9A6" : (g + Math.floor(g / RINGC)) % 2 ? "#8FB9EC" : "#F4F8FF" }; })} />
        <mesh geometry={ringGeo()} position={[rx, 0.012, RED[2]]} scale={[smooth((mv - 0.55) / 0.4), 1, smooth((mv - 0.55) / 0.4)]} material={clay("#F7AEB4", { rough: 0.9 })} receiveShadow />
      </Sq>
      <Tag x={540} y={236} on={lab(t, T.n99w - 0.5, T.testE - 0.3)} size={64}>{n >= TIMES ? <><span style={{ color: "#2F5FA8" }}>{WELLN}</span> = </> : null}{Math.max(1, n)} × <span style={{ color: ILL }}>{ILLN}</span></Tag>
      <Tag x={540} y={236} on={pop(t, T.oneE - 0.05)} size={62} bg="#D3E4FA">{WELLN} × 1% ≈ {FP}</Tag>
      <Tag p={[0, 0.0, RED[2] + 1.0]} view={cam} dy={26} on={lab(t, T.error + 0.65, T.huge - 0.2)} size={80} bg="#FFE27A">≈</Tag>
    </>
  );
};

// ================================================================ rarer: the same square at dusk
const R_ID = FRONT * 100 + 45, RMAP = new Map([[R_ID, 0]]), R_FPS = [0, 2, 3, 4, 5, 6, 7, 9, 1, 8].map((b) => b * 100 + (b === FRONT ? 72 : cellIn("rare", b))).slice(0, R_FP), rIx = new Map(R_FPS.map((id, k) => [id, k]));
const Dusk: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.same + 0.35) / 1.5), gz = lerp(-14.5, 13.5, u), gate = u > 0 && u < 1, found = smooth((t - T.ofK2 + 0.1) / 0.4), when = (j: number) => T.falseR - 0.1 + 0.17 * j, P = block(R_ID, 0.12), n = R_FPS.filter((_, j) => t > when(j)).length;
  const cam = shotAt(t, [{ at: 0, c: [-7, 1.2, -4], h: 9, yaw: -0.3, pitch: 0.4 }, { at: T.rarer.start - 0.1, dur: 2.3, c: [2, 1.0, 1.5], h: 10, yaw: 0.1, pitch: 0.5 }, { at: T.ofK2 - 0.35, dur: 0.9, c: [P[0], 1.3, P[2]], h: 3.7, yaw: 0.04, pitch: 0.42 }, { at: T.same - 0.35, dur: 1.0, c: [0, 1.4, 1.5], h: 15, yaw: -0.08, pitch: 0.5 }, { at: T.oneI - 0.2, dur: 0.7, c: [P[0], 1.4, P[2]], h: 4.2, yaw: -0.06, pitch: 0.36 }, { at: T.butR - 0.1, dur: 1.0, ...WIDE, h: 17.4, pitch: 0.9 }, { at: T.tenF, dur: 1.6, ...WIDE, h: 16.4, yaw: 0.03, pitch: 0.86 }]);
  return (
    <>
      <Sq view={cam} night={1}>
        <Town view={cam} at={(i) => ({ p: block(i, 0.12), yaw: 0.9 * (random(`by${i}`) - 0.5) })} ills={RMAP} ill={() => 1} glow={0.6} near={(t > T.ofK2 - 0.2 && t < T.same) || (t > T.oneI - 0.1 && t < T.butR + 0.2) ? P[2] - 2.2 : 99} card={(i) => (i === R_ID ? { k: smooth((gz - P[2]) / 1.4), s: 1.4 } : rIx.has(i) ? { k: pop(t, when(rIx.get(i) as number)), s: BIG * 1.1 } : undefined)} hop={(i) => (i === R_ID ? 0.25 * bump(t, T.ofK2, 0.5) + 0.2 * bump(t, T.oneI + 0.1, 0.5) : rIx.has(i) ? 0.5 * bump(t, when(rIx.get(i) as number), 0.5) : 0)} mood={(i) => (i === R_ID ? 1 : rIx.has(i) && t > when(rIx.get(i) as number) ? 2 : 0)} />
        {found > 0.02 ? <pointLight position={[P[0], 3.4, P[2] + 0.8]} intensity={4 * found} distance={5} color="#FFB9A8" /> : null}
        {gate ? <Gate w={25.6} h={4.3} z={gz} t={t} sign={1.7} roll={gz * 4} mood="busy" /> : null}
      </Sq>
      <Tag x={540} y={236} on={lab(t, T.ofK2 - 0.05, T.same - 0.3)} size={64}>{N}-ից <span style={{ color: ILL }}>{R_ILL} հիվանդ</span></Tag>
      <Tag x={540} y={236} on={lab(t, T.same, T.oneI - 0.2)} size={60} bg="#E4DAFB">նույն թեստը</Tag>
      <Tag x={540} y={236} on={lab(t, T.oneI, T.butR)} size={62} bg="#FFD5D8">{R_ILL} հիվանդ</Tag>
      <Tag x={540} y={236} on={pop(t, T.falseR - 0.1)} size={62} bg="#D3E4FA">{R_WELL} × 1%{n >= R_FP ? ` ≈ ${R_FP}` : ""}</Tag>
    </>
  );
};
const Eleven: React.FC<ShotP> = ({ t, T }) => {
  const p = useMemo(() => Array.from({ length: R_POS }, (_, k): Cit => { const a = (k - 5) * 0.2, ill = k === 5, w = WHO[R_FPS[k < 5 ? k : k - 1] ?? 0]; return { id: k, x: 3.5 * Math.sin(a), z: STZ - 3.5 * Math.cos(a) + 2.9, y: 0.25, yaw: -a * 0.6, ...(ill ? sick(w) : w), mood: ill ? 1 : 0, s: 1.05 }; }), []), look = smooth((t - T.of11 - 0.3) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, STZ - 0.6], h: 5.4, yaw: 0.24, pitch: 0.1 }, { at: T.posR - 0.1, dur: 2.0, c: [0, 1.95, STZ - 0.6], h: 5.8, yaw: 0.02, pitch: 0.05 }, { at: T.of11, dur: 3.2, c: [0, 2.0, STZ - 0.6], h: 5.4, yaw: -0.09, pitch: 0.04 }]);
  return (
    <>
      <Sq view={cam} night={1} at={[0, 0, STZ]} area={7}><Town view={cam} at={(i) => ({ p: block(i, 0.12), yaw: 0.9 * (random(`by${i}`) - 0.5) })} ills={RMAP} s={(i) => (i === R_ID || rIx.has(i) ? 0 : 1)} discs={false} /><Stage flat />
        <Citizens hi glow={0.9} people={p.map((c, k) => ({ ...c, y: 0.25 + 0.3 * bump(t, k === 5 ? T.of11 + 0.55 : T.posR + 0.1 + 0.08 * k, 0.45), turn: k === 5 ? 0 : -Math.sign(k - 5) * -0.0 + (k < 5 ? 0.55 : -0.55) * look, mood: k === 5 ? 1 : look > 0.5 ? 1 : 2, card: { k: pop(t, T.posR + 0.05 * k - 0.2), s: 0.95 } }))} />
        <pointLight position={[0, 3.2, STZ + 2]} intensity={14} distance={9} color="#FFD9A0" />
        <Board at={[0, 4.3, STZ - 2.4]} s={1.1} t={t} posts={4.1} flips={[{ at: -9, s: `${PPV}%` }, { at: T.p9r - 0.15, s: ` ${R_PPV}%` }]} /></Sq>
      <Tag x={540} y={1040} on={pop(t, T.of11 - 0.05)} size={64} bg="#FFE27A">{R_ILL} / {R_POS}{t > T.p9r - 0.15 ? ` ≈ ${R_PPV}%` : ""}</Tag>
    </>
  );
};

// ================================================================ retest
const Queue: React.FC<ShotP> = ({ t, T }) => {
  const go = t - T.again20, GX = -2.0;
  // the twenty come through the gate in two files; in front of it the ill hold a second card
  const file = Array.from({ length: POSN }, (_, k): Cit => { const ill = k < TP, j = k % TP, w = ill ? sick(WHO[ILLS[j]]) : WHO[FPS_[j]], x = (ill ? -1 : 1) * (0.52 + 0.98 * (j % 2)) , z0 = -6.0 - 1.15 * Math.floor(j / 2), z = ill ? Math.min(z0 + 3.4 * smooth((t - T.again20) / 1.4) + 6.4 * smooth((t - T.again + 0.1) / 1.9), 3.7 - 1.15 * Math.floor(j / 2)) : z0 + 3.4 * smooth((t - T.again20) / 1.4), past = ill ? smooth((z - GX) / 0.7) : 0, moving = t < T.illA + 0.4 && (ill || t < T.again20 + 1.4); return { id: k, x, z, yaw: 0, ...w, mood: 1, w: t * 1.5 + k * 0.4, wa: moving && t > T.again20 ? 0.8 : 0, y: 0.18 * bump(t, T.posA + 0.05 * j, 0.4) * (ill ? 1 : 0), card: { k: 1, mode: past > 0.4 ? "two" : "up", s: past > 0.4 ? 0.78 : 0.95 } }; });
  const hero: ToyPose = { arms: [{ to: [-0.36, 1.1, 0.22], pole: [-1, -0.7, 0] }, { to: [0.36, 1.1, 0.22], pole: [1, -0.7, 0] }], head: { roll: 0.08 * Math.sin(t * 3) }, face: { smile: -0.3, brow: 1, worry: 0.8 } }, HP: V3 = [0, 0, 4.4];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 4.4], h: 1.5, yaw: 0.2, pitch: 0.03 }, { at: T.retest.start, dur: 1.0, c: [0, 1.5, 4.4], h: 1.75, yaw: 0.05 }, { at: T.again20 - 0.15, dur: 1.0, c: [0, 1.65, -1.5], h: 5.0, yaw: -0.16, pitch: 0.16 }, { at: T.again, dur: 1.4, c: [-0.3, 1.5, 0.6], h: 4.9, yaw: 0.08, pitch: 0.2 }, { at: T.illA - 0.1, dur: 1.4, c: [-0.9, 1.5, 2.4], h: 3.6, yaw: 0.2, pitch: 0.14 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={7.5} floor={false} bg="#CFC4EA" keyDir={[6, 13, 12]} ambient={0.8} shade={0.85}><Hall>{null}</Hall><Gate w={4.6} h={2.9} z={GX} t={t} n="ԹԵՍՏ 2" sign={0.72} mood={go > 0 ? "busy" : "proud"} />
        <Citizens people={file} hi />{t < T.again20 + 0.35 ? <Eyed at={HP} look={HERO} pose={hero} eyes={{ yaw: 0.2 * Math.sin(t * 5), pitch: 0.05 }} hands={[{ i: 0, dir: [-0.7, 0.2, 0.6], up: [0, -1, 0.3], pose: "open" }, { i: 1, dir: [0.7, 0.2, 0.6], up: [0, -1, 0.3], pose: "open" }]} /> : null}</Studio>
      <Tag x={540} y={236} on={lab(t, T.n20 - 0.1, T.illA - 0.15)} size={60} bg="#E4DAFB">{POSN} մարդ՝ նորից</Tag>
      <Tag x={540} y={236} on={pop(t, T.illA)} size={60} bg="#FFD5D8">հիվանդները՝ նորից դրական</Tag>
    </>
  );
};
// a drum of a hundred balls, one of them yellow: the healthy woman's chance to be alarmed twice
const Lotto: React.FC<ShotP> = ({ t, T }) => {
  const sp = t < T.onePct - 0.35 ? 1 : Math.max(0.12, 1 - (t - T.onePct + 0.35) * 2), C: V3 = [-0.42, 1.36, 0.15], drop = clamp01((t - T.onePct + 0.15) / 0.5), glad = smooth((t - T.onePct - 0.35) / 0.35), AT: V3 = [0.58, 0, 0.0], Y = -0.62;
  const balls = Array.from({ length: Math.round(1 / FPR) }, (_, i) => { const a = i * 2.399 + t * 5 * sp * (0.7 + 0.5 * random(`la${i}`)), r = 0.36 * Math.cbrt(random(`lr${i}`)) + 0.02, el = Math.asin(2 * random(`le${i}`) - 1) + 0.5 * sp * Math.sin(t * 6 + i); return { p: [C[0] + r * Math.cos(a) * Math.cos(el), C[1] + r * Math.sin(el) * 0.98, C[2] + r * Math.sin(a) * Math.cos(el)] as V3, r: 0.044 }; }), hot = 37;
  const hc: V3 = [C[0] + 0.06, C[1] - 0.02 + 0.1 * Math.sin(t * 9), C[2] + 0.36], pose: ToyPose = { lean: 0.04, arms: [{ to: loc(AT, Y, [0.13, 1.2 + 0.12 * Math.sin(t * 9 * sp), 0.4]), pole: [-1, -0.7, 0] }, { to: glad > 0.1 ? [0.3, lerp(1.0, 1.62, glad), 0.12] : [0.16, 1.28, 0.24], pole: [1, -0.6, 0] }], head: { roll: 0.05 * Math.sin(t * 2.5) }, face: { smile: glad > 0.5 ? 1 : -0.2, brow: 0.6, worry: 0.8 * (1 - glad), open: 0.5 * glad } };
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.4, 0], h: 2.2, yaw: 0.26, pitch: 0.06 }, { at: T.fromH, dur: 2.4, c: [0.02, 1.4, 0], h: 1.95, yaw: 0.02 }, { at: T.chance - 0.2, dur: 1.2, c: [-0.16, 1.35, 0.1], h: 1.5, yaw: -0.08 }, { at: T.onePct + 0.1, dur: 0.8, c: [0.08, 1.36, 0.1], h: 1.95, yaw: 0.05 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.3} floor={false} bg="#CFC4EA" ambient={0.8}>
        <Clinic wall="#CDBFEA" bare /><Tester at={[1.55, 0.75, -1.1]} s={0.8} t={t} yaw={-0.4} /><RBox at={[1.55, 0.37, -1.1]} size={[1.0, 0.74, 0.6]} r={0.03} mat={clay("#8F7CC0")} />
        <Table at={[-0.42, 0, 0.12]} w={1.15} d={0.75} h={0.74} color="#E9C9A0" />
        {[-1, 1].map((q) => <Seg key={q} a={[C[0] + q * 0.4, 0.76, C[2]]} b={[C[0] + q * 0.44, C[1], C[2]]} r={0.028} mat={metal("#D2A64C")} />)}<RBox at={[C[0], 0.79, C[2]]} size={[1.0, 0.06, 0.36]} r={0.025} mat={clay(TEST)} />
        <Swarm pts={balls.filter((_, i) => i !== hot && !(i === 12 && drop > 0))} mat={gloss("#5E90DA")} /><Ball at={[C[0] + 0.25 * Math.cos(t * 3.1 * sp), C[1] + 0.2 * Math.sin(t * 4.3 * sp), C[2] + 0.27]} r={0.06} mat={gloss(POS, { emissive: "#FFB400", glow: 0.5 })} />
        <Ball at={C} r={0.44} mat={clay("#DDEBFA", { opacity: 0.2, rough: 0.03, coat: 1, env: 1.6 })} shadow={false} /><mesh position={C} rotation={[0, 0, 0]} material={metal("#D2A64C")}><torusGeometry args={[0.444, 0.014, 10, 60]} /></mesh>
        <Seg a={[C[0] + 0.44, C[1], C[2]]} b={[0.02, C[1], C[2]]} r={0.018} mat={metal("#D2A64C")} /><Seg a={[0.05, C[1], C[2]]} b={[0.1, 1.2 + 0.12 * Math.sin(t * 9 * sp), 0.36]} r={0.018} mat={metal("#D2A64C")} />
        {drop > 0 ? <Ball at={[C[0], lerp(C[1] - 0.42, 0.88, Math.min(1, drop * drop * 1.05)), C[2] + 0.36 * drop]} r={0.07} mat={gloss("#5E90DA")} /> : null}
        <Eyed at={AT} yaw={Y} look={GRAN} pose={pose} eyes={aimEyes(headOf(AT, Y, pose), glad > 0.5 ? [0, 1.5, 3] : hc)} hands={[{ i: 0, dir: [-0.2, 0.1, 1], up: [0, 1, 0], pose: "fist" }, { i: 1, dir: [-0.1, 1, 0.1], up: [0.3, 0.1, -1], pose: glad > 0.4 ? "open" : "fist" }]} onHead={<group position={[0, 0, 0.035]}><Glasses /></group>} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.each)} size={58} bg="#D3E4FA">երկրորդ կեղծ դրական</Tag>
      <Tag p={[C[0], 1.94, C[2]]} view={cam} on={pop(t, T.chance)} size={60} bg="#FFE27A">100-ից 1</Tag>
    </>
  );
};
const Relief: React.FC<ShotP> = ({ t, T }) => {
  const f = (k: number) => clamp01((t - T.none + 0.35 - 0.05 * k) / 1.5), Z = 9.5;
  const people = Array.from({ length: FP }, (_, k): Cit => { const id = FPS_[k], a = f(k), j = a > 0; return { id, x: ((k % 5) - 2) * 1.02 + (k < 5 ? 0.0 : 0.5) - 0.25, z: Z + (k < 5 ? 0.8 : -0.5), ...WHO[id], y: j ? 0.3 * Math.abs(Math.sin((t - T.none) * 5.5 + k)) : 0, yaw: 0.25 * Math.sin(k * 2), mood: j ? 3 : 1, arms: j ? [[-0.36, 1.72, 0.08], [0.36, 1.72, 0.08]] : undefined, card: j ? undefined : { k: 1, s: 1.05 } }; });
  const cam = shotAt(t, [{ at: 0, c: [0, 1.4, Z], h: 4.2, yaw: 0.2, pitch: 0.05 }, { at: T.so2 - 0.1, dur: 1.6, c: [0, 1.6, Z], h: 4.9, yaw: 0.02, pitch: 0.03 }, { at: T.none, dur: 1.6, c: [0, 1.8, Z], h: 5.2, yaw: -0.1 }]);
  return (
    <>
      <Sq view={cam} at={[0, 1, Z]} area={5.5} back={false}><Citizens hi people={people} />
        {people.map((c, k) => { const a = f(k); if (a <= 0 || a >= 1) return null; const y = 1.95 + 3.4 * a - 1.5 * a * a; return <group key={k} position={[c.x + 0.27 + 1.5 * a * Math.sin(k * 2.1), y, c.z + 0.1 - 0.8 * a]} rotation={[7 * a + k, 4 * a, 2 * a]}><PlusCard s={1.05 * (1 - smooth((a - 0.75) / 0.25))} /></group>; })}
        <Citizens people={WALKERS.map((w) => ({ ...w, w: t * 0.95 + w.id * 0.37, wa: 0.9, x: w.x + (w.yaw as number > 0 ? 1 : -1) * 0.8 * (t - T.so2), z: w.z + 6 }))} />
      </Sq>
      <Tag x={540} y={236} on={pop(t, T.so2 + 0.05)} size={62} bg="#D3E4FA">{FP} × 1% = {AGAIN}</Tag>
      <Tag x={540} y={1050} on={pop(t, T.none + 0.1)} size={58}>սովորաբար՝ ոչ ոք</Tag>
    </>
  );
};
const Twins: React.FC<ShotP> = ({ t, T }) => {
  const x = t - T.ifW - 0.35, land = x > 0, fall = clamp01((t - T.ifW + 0.05) / 0.4), th = land ? 0.26 * Math.exp(-3.1 * x) * Math.cos(7.5 * x) : 0.26, L = 0.68, PY = 1.98, e = pop(t, T.equal - 0.1);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.4, 0], h: 2.5, yaw: 0.24, pitch: 0.06 }, { at: T.ifW - 0.1, dur: 2.7, c: [0, 1.42, 0], h: 2.08, yaw: -0.08, pitch: 0.05 }]);
  const pan = (q: -1 | 1) => { const ex = q * L * Math.cos(th), ey = PY + q * L * Math.sin(th), py = ey - 0.86, up = q > 0 ? 1.2 * (1 - fall * fall) : 0; return (
    <group key={q}>{[-0.3, 0.3].map((d) => <Seg key={d} a={[ex, ey, 0.08]} b={[ex + d, py + 0.03, 0.08]} r={0.007} mat={metal("#C99A3E")} />)}<Lathe at={[ex, py - 0.03, 0.08]} name="by-pan" pts={[[0, 0], [0.2, 0.004], [0.32, 0.035], [0.34, 0.06], [0.3, 0.05], [0.18, 0.022], [0, 0.02]]} mat={metal("#E0B45A", { rough: 0.3 })} />
      <Tester at={[ex, py - 0.008 + up, 0.08]} s={0.64} t={t + q} look={-q * e} mood={land || q < 0 ? "proud" : "busy"} swing={0.14 * Math.sin(t * 5 + q)} /></group>); };
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.3} floor={false} bg="#BFE0D2" ambient={0.85}><Clinic /><Table at={[0, 0, 0.1]} w={2.3} d={0.85} h={0.78} color="#E9C9A0" />
        <Lathe at={[0, 0.78, 0]} name="by-foot" pts={[[0, 0], [0.24, 0], [0.24, 0.03], [0.08, 0.07], [0.035, 0.14], [0.03, 0.2], [0, 0.2]]} mat={metal("#D2A64C")} /><Seg a={[0, 0.9, 0]} b={[0, PY + 0.06, 0]} r={0.026} mat={metal("#D2A64C")} /><Ball at={[0, PY + 0.12, 0]} r={0.055} mat={metal("#D2A64C")} />
        <Seg a={[-L * Math.cos(th), PY - L * Math.sin(th), 0.04]} b={[L * Math.cos(th), PY + L * Math.sin(th), 0.04]} r={0.024} mat={metal("#D2A64C")} />{pan(-1)}{pan(1)}</Studio>
      <Tag p={[-L, 0.85, 0.42]} view={cam} on={pop(t, T.ifW + 0.0)} size={52} bg="#E4DAFB">1-ին թեստ</Tag><Tag p={[L, 0.85, 0.42]} view={cam} on={pop(t, T.ifW + 0.4)} size={52} bg="#E4DAFB">2-րդ թեստ</Tag>
      <Tag p={[0, PY + 0.38, 0]} view={cam} on={e} size={80} bg="#FFE27A">99% = 99%</Tag>
    </>
  );
};
// of a hundred people with two positives 99 are ill: the first block of a hundred turned inside out
const ODD = 95;
const Hundred: React.FC<ShotP> = ({ t, T }) => {
  const on = (i: number) => pop(t, T.two - 0.25 + 0.011 * (99 - i)), c2 = (i: number) => smooth((t - T.two - 0.2 - 0.6 * random(`c2${i}`)) / 0.3), w = smooth((t - T.n99t + 0.1) / 0.4);
  const people = Array.from({ length: 100 }, (_, i): Cit => { const well = i >= PPV2 ? i === 99 : false, id = i === ODD ? 99 : i === 99 ? ODD : i, odd = id === 99 || (well && PPV2 < 99), a = odd ? WHO[i] : sick(who("k", i)), r = Math.floor(i / 10), c = i % 10; return { id: i, x: (c - 4.5) * 0.66, z: (r - 4.5) * 0.66 - 1, ...a, s: Math.min(1.05, on(i)) * (odd ? 1.1 : 1), yaw: 0, mood: odd ? 0 : 1, y: odd ? 0.3 * bump(t, T.n99t, 0.5) + 0.2 * bump(t, T.n99t + 0.7, 0.5) : 0, card: { k: 1, mode: c2(i) > 0.3 ? "two" : "up", s: 0.86 } }; });
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0.4], h: 5.0, yaw: 0.2, pitch: 0.24 }, { at: T.two - 0.2, dur: 2.0, c: [0, 2.0, -1.2], h: 8.2, yaw: 0.02, pitch: 0.36 }, { at: T.n99t, dur: 1.8, c: [0, 1.9, -1.0], h: 7.2, yaw: -0.05, pitch: 0.36 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0, -1]} area={7.5} floor={false} bg="#CFC4EA" keyDir={[6, 13, 12]} ambient={0.8} shade={0.85}><Hall /><Citizens hi people={people} /><Board at={[0, 5.0, -5.4]} s={1.5} t={t} posts={5.0} flips={[{ at: -9, s: `${PPV}%` }, { at: T.n99t - 0.1, s: `${PPV2}%` }]} /><RBox at={[0, 0.02, -1]} size={[7.2, 0.04, 7.2]} r={0.015} mat={clay("#F3C9CC", { rough: 0.95 })} /></Studio>
      <Tag x={540} y={1050} on={pop(t, T.two)} size={56} bg="#FFE27A">2 դրական{w > 0.3 ? `՝ 100-ից ${PPV2}-ը հիվանդ` : ""}</Tag>
    </>
  );
};
const Vial: React.FC<{ at: V3; k: number; c: string; tick: number }> = ({ at, k, c, tick }) => k <= 0.02 ? null : (
  <group position={[at[0], at[1] + 0.35 * (1 - k), at[2]]}><Seg a={[0, 0.04, 0]} b={[0, 0.24, 0]} r={0.034} mat={clay("#E8F3FA", { opacity: 0.45, rough: 0.05, coat: 1 })} /><Seg a={[0, 0.045, 0]} b={[0, 0.14, 0]} r={0.027} mat={gloss(c)} /><RBox at={[0, 0.275, 0]} size={[0.085, 0.055, 0.085]} r={0.018} mat={gloss(TEST)} />{tick > 0.02 ? <group position={[0, 0.4, 0.02]} scale={0.45 * tick}><Seg a={[-0.1, 0.01, 0]} b={[-0.03, -0.07, 0]} r={0.03} mat={gloss(WIN)} /><Seg a={[-0.03, -0.07, 0]} b={[0.12, 0.11, 0]} r={0.03} mat={gloss(WIN)} /></group> : null}</group>
);
const MAN: ToyLook = { top: "#8E9BB0", legs: "#4A5164", hair: "#2C2430", style: "short", logo: false };
const DocRoom: React.FC<ShotP> = ({ t, T }) => {
  const a = smooth((t - T.confirm + 0.2) / 0.4), b = smooth((t - T.extra + 0.15) / 0.4), touch = smooth((t - T.hiv + 1.0) / 0.6), PA_: V3 = [-0.62, 0, 0.35], DA: V3 = [0.68, 0, 0.1], YD = -0.62;
  const pp: ToyPose = { hip: -0.335, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], lean: 0.08, arms: [{ to: [-0.1, 0.8, 0.34], pole: [-1, -0.3, -0.2] }, { to: [0.1, 0.8, 0.34], pole: [1, -0.3, -0.2] }], head: { pitch: 0.1 * (1 - touch), roll: 0.04 * Math.sin(t * 1.6) }, face: { smile: lerp(-0.4, 0.25, touch), brow: 0.4, worry: 0.8 * (1 - 0.6 * touch), blush: 0.4 } };
  const onSh = loc(DA, YD, [PA_[0] + 0.24, 1.0, PA_[2] - 0.06]), dp: ToyPose = { lean: 0.1 + 0.12 * touch, arms: [{ to: [lerp(-0.2, onSh[0], touch), lerp(0.98, onSh[1] + 0.05, touch), lerp(0.36, onSh[2], touch)], pole: [-1, -0.6, 0] }, { to: [0.16, lerp(0.9, 1.14, b * (1 - touch)), 0.36], pole: [1, -0.6, 0] }], head: { pitch: 0.12 }, face: { smile: 0.5, brow: 0.3, worry: 0.3 } };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.25, 0.1], h: 2.35, yaw: -0.2, pitch: 0.1 }, { at: T.real, dur: 2.6, c: [0, 1.22, 0.1], h: 2.05, yaw: 0.06 }, { at: T.extra - 0.1, dur: 2.4, c: [-0.02, 1.2, 0.1], h: 1.9, yaw: -0.05, pitch: 0.12 }]), TX = 0.02;
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.3} floor={false} bg="#F1DDC2" ambient={0.8} keyColor="#FFEFD6" shade={0.85}>
        <Clinic wall="#EBC9A4" /><Chair at={PA_} color="#7E93B8" />
        <Eyed at={PA_} yaw={0.35} look={MAN} pose={pp} eyes={aimEyes(headOf(PA_, 0.35, pp), touch > 0.5 ? [DA[0], 1.55, DA[2]] : [TX, 0.95, 0.62])} hands={[{ i: 0, dir: [0.8, 0.1, 0.6], up: [0, 1, 0.2], pose: "open" }, { i: 1, dir: [-0.8, 0.1, 0.6], up: [0, 1, 0.2], pose: "open" }]} />
        <Doctor at={DA} yaw={YD} pose={dp} ribbon eyes={aimEyes(headOf(DA, YD, dp), touch > 0.3 ? [PA_[0], 1.25, PA_[2]] : [TX, 1.0, 0.62])} onHead={<group position={[0, 0, 0.03]}><Glasses /></group>} hands={[{ i: 0, dir: touch > 0.5 ? [-0.8, -0.35, 0.4] : [0.1, -0.1, 1], up: [0, 1, 0.2], pose: "open" }, { i: 1, dir: [-0.5, 0.1, 1], up: [0, 1, 0], pose: "open" }]} />
        <group position={[TX, 0, 0.72]}><RBox at={[0, 0.66, 0]} size={[0.86, 0.05, 0.4]} r={0.02} mat={clay("#B07D55")} /><Seg a={[0, 0.02, 0]} b={[0, 0.64, 0]} r={0.035} mat={metal("#8A90A8")} /><RBox at={[0, 0.02, 0]} size={[0.4, 0.035, 0.3]} r={0.015} mat={metal("#8A90A8")} />
          <PlusCard at={[-0.29, 0.86, -0.02]} s={0.78} rot={[-0.12, 0.1, 0]} /><RBox at={[0.14, 0.71, 0.0]} size={[0.4, 0.05, 0.16]} r={0.02} mat={clay("#FFFFFF")} /><Vial at={[0.04, 0.72, 0]} k={a} c="#C8354B" tick={pop(t, T.extra)} /><Vial at={[0.24, 0.72, 0]} k={b} c="#E3B24A" tick={pop(t, T.hiv - 0.6)} /></group>
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.confirm - 0.05, T.hiv - 0.1)} size={56} bg="#E4DAFB">լրացուցիչ թեստեր</Tag>
      <Tag x={540} y={236} on={pop(t, T.hiv)} size={60} bg="#E4DAFB">օրինակ՝ ՄԻԱՎ</Tag>
    </>
  );
};

// ================================================================ formula
const FW = 1200, FH = 520;
const chalk = (hl: 0 | 1 | 2) => canvasMat(`by-f${hl}`, FW, FH, (g) => {
  g.textBaseline = "middle"; g.textAlign = "left"; const put = (s: string, x: number, y: number, c: string, z = 92) => { g.font = `850 ${z}px NotoArm`; g.fillStyle = c; g.fillText(s, x, y); return x + g.measureText(s).width; }, w = "#F4F1E6", r = hl === 1 ? "#FF8E99" : hl === 0 ? "#FF8E99" : "#C4767F", y = hl === 2 ? "#FFD84A" : hl === 0 ? "#FFD84A" : "#B39B4C";
  put("P(D | +) =", 20, 180, w); let x = put("P(+ | D)", 590, 110, y); x = put(" · ", x, 110, w); put("P(D)", x, 110, r); put("P(+)", 780, 262, y); g.strokeStyle = w; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(585, 186); g.lineTo(1180, 186); g.stroke();
  put("D՝ հիվանդ է,  +՝ թեստը դրական է", 95, 430, "#C9D8CF", 56);
});
const WIG = "#EFEAE0";
const BayesMan: React.FC<{ t: number; at: V3; yaw: number; write: number }> = ({ t, at, yaw, write }) => {
  const pose: ToyPose = { arms: [{ to: [-0.34 + 0.05 * Math.sin(t * 7) * write, 1.5 + 0.05 * Math.sin(t * 11) * write, 0.24], pole: [-1, -0.7, 0] }, { to: [0.2, 1.0, 0.26], pole: [1, -0.6, 0] }], head: { yaw: -0.2 * write, roll: 0.03 * Math.sin(t * 2) }, face: { smile: 0.7, brow: 0.6 } };
  return <Eyed at={at} yaw={yaw} look={{ top: "#2E2B38", legs: "#2E2B38", hair: WIG, style: "bald", logo: false, shoes: "#2E2B38" }} pose={pose} eyes={{ yaw: lerp(0.1, -0.5, write), pitch: 0.05 }} hands={[{ i: 0, dir: [-0.5, 0.8, 0.2], up: [0.2, 0.3, -1], pose: "fist" }, { i: 1, dir: [-0.6, 0.3, 0.8], up: [0, 1, 0], pose: "open" }]} onHead={<group>{[[0, 1.25, 0.1], [0.6, 0.95, 0.09], [-0.6, 0.95, 0.09], [1.25, 0.55, 0.085], [-1.25, 0.55, 0.085], [2.2, 0.6, 0.12], [-2.2, 0.6, 0.12], [3.14, 0.8, 0.13], [3.14, 0, 0.12]].map(([a, e, r], i) => <Ball key={i} at={oh(a, e, -0.01)} r={r} mat={clay(WIG, { rough: 0.95 })} />)}{[-1, 1].map((q) => [0.02, -0.07, -0.16].map((y, i) => <Seg key={`${q}${y}`} a={[q * 0.2, y, -0.06]} b={[q * 0.215, y, 0.03]} r={0.046 - 0.004 * i} mat={clay(WIG, { rough: 0.95 })} />))}</group>} onTorso={<>{[-1, 1].map((q) => <RBox key={q} at={[q * 0.035, 0.39, 0.142]} size={[0.055, 0.17, 0.016]} r={0.007} rot={[-0.05, 0, q * 0.1]} mat={clay("#FFFFFF")} />)}</>}><Lathe at={[0, 0, 0]} name="by-gown" pts={[[0, 0.05], [0.29, 0.05], [0.28, 0.12], [0.2, 0.62], [0.17, 0.95], [0, 0.97]]} scale={[1, 1, 0.82]} mat={clay("#2E2B38", { rough: 0.9 })} /></Eyed>;
};
const Study: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const books = build("by-books", () => { const o: Part[] = [{ g: BX(1.5, 3, 0.05), c: "#5B3B2A", at: [0, 1.5, -0.15] }]; for (let r = 0; r < 6; r++) { o.push({ g: BX(1.5, 0.05, 0.32), c: "#7B5238", at: [0, 0.1 + 0.5 * r, 0] }); let x = -0.7; for (let i = 0; x < 0.64; i++) { const w = 0.05 + 0.05 * random(`bk${r}${i}`), h = 0.28 + 0.13 * random(`bh${r}${i}`); o.push({ g: BX(Math.round(w * 100) / 100, Math.round(h * 50) / 50, 0.22, 0.008), c: ["#8E4A3C", "#4E6B5A", "#B98A4E", "#3F5A7A", "#D8C6A4", "#6B4A6E"][Math.floor(random(`bc${r}${i}`) * 6)], at: [x + w / 2, 0.125 + 0.5 * r + h / 2, -0.02] }); x += w + 0.01; } } for (const q of [-1, 1]) o.push({ g: BX(0.06, 3.05, 0.34), c: "#7B5238", at: [q * 0.76, 1.5, 0] }); return o; });
  return <><RBox at={[0, 2, -1.3]} size={[9, 5, 0.1]} r={0.01} mat={clay("#B8655A", { rough: 0.95 })} /><RBox at={[0, -0.05, 6.2]} size={[9, 0.1, 15.6]} r={0.01} mat={clay("#8A5F45", { rough: 0.7 })} />{[-2.2, 2.2].map((x) => <Built key={x} g={books} at={[x, 0, -1.05]} />)}{children}</>;
};
const Blackboard: React.FC<ShotP> = ({ t, T }) => {
  const on = smooth((t - T.bayes + 0.3) / 0.6), w = clamp01((t - T.formula.start - 0.1) / 0.4) * (1 - smooth((t - T.start + 0.9) / 0.4)), cam = shotAt(t, [{ at: 0, c: [0.3, 1.45, -0.6], h: 2.7, yaw: 0.26, pitch: 0.05 }, { at: T.formula.start, dur: 2.8, c: [0.1, 1.55, -0.7], h: 2.4, yaw: 0.0 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, -0.4]} area={2.5} floor={false} bg="#B8655A" ambient={0.7} keyColor="#FFE6C2" shade={0.85}><Study>
        <group position={[-0.24, 1.95, -1.05]} scale={0.94}><RBox at={[0, 0, 0]} size={[2.24, 1.2, 0.05]} r={0.02} mat={clay("#9A6A44")} /><RBox at={[0, 0, 0.018]} size={[2.12, 1.08, 0.04]} r={0.012} mat={clay("#2F5B4C", { rough: 0.95 })} /><group scale={[1, 1, 1]}>{on > 0.02 ? <mesh position={[0, 0.02, 0.044]} material={chalk(0)}><planeGeometry args={[2.02 * 1, (2.02 * FH) / FW]} /></mesh> : null}{on < 0.98 ? <RBox at={[1.06 * on + 0.0, 0.02, 0.05]} size={[2.1 * (1 - on) + 0.001, 0.96, 0.012]} r={0.003} mat={clay("#2F5B4C", { rough: 0.95 })} shadow={false} /> : null}</group></group>
        <BayesMan t={t} at={[1.02, 0, -0.45]} yaw={-0.4} write={w} />
        <group position={[-1.05, 0, -0.5]}><Table at={[0, 0, 0]} w={0.7} d={0.5} h={0.72} color="#7B5238" /><Seg a={[0, 0.74, 0]} b={[0, 0.92, 0]} r={0.03} mat={clay("#FFF6E4")} /><Ball at={[0, 1.0 + 0.004 * Math.sin(t * 20), 0]} r={[0.022, 0.045, 0.022]} mat={clay("#FFD36B", { emissive: "#FFB02E", glow: 1.5 })} shadow={false} /><pointLight position={[0, 1.1, 0.2]} intensity={1.2} distance={2.6} color="#FFC46B" /></group>
      </Study></Studio>
      <Tag x={540} y={236} on={pop(t, T.bayes - 0.05)} size={64}>Բայեսի բանաձև</Tag>
      <Tag p={[0.84, 0.72, -0.1]} view={cam} on={pop(t, T.bayes + 0.3)} size={36} bg="#F6E9D9">կերպարը՝ պայմանական</Tag>
    </>
  );
};
// belief as a tube: first as full as the disease is common, then the card falls in
const Belief: React.FC<ShotP> = ({ t, T }) => {
  const TH = 1.5, y0 = 0.42, X = 0.3, first = smooth((t - T.start - 0.2) / 0.9), fall = clamp01((t - T.upd + 0.05) / 0.55), rise = smooth((t - T.upd - 0.5) / 1.1), v = lerp(PREV, PPV / 100, rise) * first, yv = y0 + 0.04 + TH * v, C100 = useMemo(() => Array.from({ length: 100 }, (_, i): Cit => { const ill = i === 85, w = WHO[i + 500]; return { id: i, x: ((i % 10) - 4.5) * 0.56, z: (Math.floor(i / 10) - 4.5) * 0.56, ...(ill ? sick(w) : w), yaw: 0, s: ill ? 1.45 : 1, mood: ill ? 1 : 0 }; }), []);
  const pose: ToyPose = { arms: [{ to: [-0.25, 0.84, 0.06], pole: [-1, -0.4, 0] }, { to: fall < 0.35 && t > T.upd - 0.9 ? [0.12, lerp(1.0, 1.72, smooth((t - T.upd + 0.8) / 0.6)), 0.2] : [0.24, 1.1, 0.24], pole: [1, -0.7, 0] }], head: { pitch: -0.05 }, face: { smile: 0.6 * rise, brow: 0.7, open: 0.4 * bump(t, T.upd + 0.6, 1) } };
  const cam = shotAt(t, [{ at: 0, c: [-0.5, 0.95, 0.2], h: 1.5, yaw: -0.24, pitch: 0.34 }, { at: T.start + 0.3, dur: 1.6, c: [0.04, 1.32, 0], h: 2.35, yaw: -0.05, pitch: 0.16 }, { at: T.upd - 0.8, dur: 1.0, c: [0.1, 1.5, 0], h: 2.55, yaw: 0.08, pitch: 0.08 }, { at: T.upd + 0.8, dur: 1.4, c: [0.1, 1.48, 0], h: 2.4, yaw: 0.0 }]), hx: V3 = [0.98, 0, 0.0], cy = lerp(2.62, y0 + 0.35, fall * fall);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.4} floor={false} bg="#B8655A" ambient={0.75} keyColor="#FFEBD0" shade={0.85}><Study>
        <group position={[-0.16, 2.42, -1.1]} scale={0.96}><RBox at={[0, 0, 0]} size={[2.24, 1.1, 0.05]} r={0.02} mat={clay("#9A6A44")} /><RBox at={[0, 0, 0.018]} size={[2.12, 1.0, 0.04]} r={0.012} mat={clay("#2F5B4C", { rough: 0.95 })} /><mesh position={[0, 0.0, 0.044]} material={chalk(t < T.upd - 0.2 ? 1 : 2)}><planeGeometry args={[2.02, (2.02 * FH) / FW]} /></mesh></group>
        <group position={[-0.68, 0, 0.3]}><Table at={[0, 0, 0]} w={1.2} d={1.15} h={0.56} color="#9A6A44" /><group position={[0, 0.57, 0]} scale={0.2}><Citizens people={C100.map((c, i) => ({ ...c, y: i === 85 ? 0.8 * bump(t, T.spread, 0.6) : 0 }))} /></group></group>
        <group position={[X, 0, 0.1]}><RBox at={[0, 0.2, 0]} size={[0.62, 0.4, 0.5]} r={0.07} mat={clay("#4B4F72", { rough: 0.5 })} /><Seg a={[0, y0 + 0.1, 0]} b={[0, y0 + TH, 0]} r={0.2} mat={clay("#EAF3FA", { opacity: 0.28, rough: 0.04, coat: 1, env: 1.5 })} />
          {first > 0.02 ? <mesh position={[0, y0 + (0.04 + TH * v) / 2, 0]} material={gloss(ILL, { emissive: ILL, glow: 0.2 })} castShadow><cylinderGeometry args={[0.165, 0.165, 0.04 + TH * v, 36]} /></mesh> : null}
          {[0, 0.5, 1].map((q) => <group key={q} position={[0.24, y0 + 0.04 + TH * q, 0.1]}><RBox at={[0, 0, 0]} size={[0.1, 0.014, 0.02]} r={0.004} mat={clay("#FFFFFF")} /><Words at={[0.2, 0, 0.02]} h={0.13} color="#FFFFFF">{`${100 * q}%`}</Words></group>)}
          {fall > 0 && fall < 1 ? <PlusCard at={[0, cy, 0]} s={0.72} rot={[0, 5 * fall, 0]} /> : null}{fall >= 1 ? <PlusCard at={[0, Math.max(y0 + 0.3, y0 + TH * v - 0.1) + 0.02 * Math.sin(t * 4), 0.19]} s={0.55} /> : null}{t > T.upd - 0.9 && fall <= 0 ? <PlusCard at={[0.28, 1.95, 0.14]} s={0.72} /> : null}
          {rise > 0 && rise < 1 ? <Swarm pts={Array.from({ length: 10 }, (_, i) => ({ p: [0.12 * Math.cos(i * 2.4), y0 + TH * v * ((t * 1.3 + random(`bb${i}`)) % 1), 0.12 * Math.sin(i * 2.4)] as V3, r: 0.018 }))} mat={gloss("#FFB3BC")} shadow={false} /> : null}</group>
        <Eyed at={hx} yaw={-0.6} look={HERO} pose={pose} eyes={aimEyes(headOf(hx, -0.6, pose), [X, fall > 0 ? yv : 1.2, 0.1])} hands={[{ i: 1, dir: [-0.5, 0.8, 0.4], up: [0.3, 0.2, -1], pose: "open" }]} />
      </Study></Studio>
      <Tag p={[-0.68, 1.22, 0.1]} view={cam} on={lab(t, T.start + 0.25, T.upd - 0.6)} size={48} bg="#FFD5D8">որքան տարածված է</Tag>
      <Tag p={[X, yv, 0.2]} view={cam} dx={-190} on={pop(t, T.start + 0.8)} size={62} bg="#FFD5D8">{Math.max(1, Math.round(100 * v))}%</Tag>
      <Tag p={[-0.4, 1.6, 0.2]} view={cam} on={pop(t, T.upd - 0.1)} size={46} bg="#FFE27A">+ թեստի պատասխանը</Tag>
    </>
  );
};

// ================================================================ takeaway
const Show: React.FC<ShotP> = ({ t, T }) => {
  const hand = smooth((t - T.ask + 0.35) / 0.4), ask = t > T.ask + 0.3, AT: V3 = [-1.05, 0, 1.9], cam = shotAt(t, [{ at: 0, c: [0, 2.0, 0], h: 2.6, yaw: -0.2, pitch: 0.0 }, { at: T.take.start, dur: 2.0, c: [0, 2.0, 0], h: 2.2, yaw: 0.05 }, { at: T.n99z + 0.4, dur: 1.6, c: [-0.2, 1.75, 0.6], h: 3.3, yaw: 0.12, pitch: 0.05 }]);
  const heads = Array.from({ length: 9 }, (_, i): Cit => ({ id: i, x: (i - 4) * 0.72 + (i > 3 ? 0.18 : -0.36), z: 1.75 + 0.16 * (i % 2), yaw: Math.PI, ...who("h", i), y: -0.28 + 0.03 * Math.max(0, Math.sin(t * 6 + i)), arms: !ask && i % 2 ? [[-0.12, 1.3, 0.3], [0.12 - 0.05 * Math.sin(t * 14), 1.3, 0.3]] : undefined }));
  const pose: ToyPose = { twist: -0.3, arms: [{ swing: 0, bend: 0.2 }, { to: [0.27, lerp(0.86, 1.76, hand), 0.06], pole: [1, -0.6, 0] }], face: { smile: 0.8 } };
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0.4]} area={3.2} floor={false} bg="#6A3E8E" ambient={0.75} shade={0.85}>
        <RBox at={[0, -0.05, 6.25]} size={[12, 0.1, 15.5]} r={0.02} mat={clay("#8A5F79")} /><RBox at={[0, 0.35, -0.5]} size={[5.4, 0.7, 1.9]} r={0.05} mat={clay("#C98F5F")} />
        {Array.from({ length: 17 }, (_, i) => <Seg key={i} a={[-4.8 + 0.6 * i, 0, -1.55 - 0.06 * (i % 2)]} b={[-4.8 + 0.6 * i, 5, -1.55 - 0.06 * (i % 2)]} r={0.34} mat={clay(i % 2 ? "#7B4AA0" : "#6F4194", { rough: 0.95 })} />)}
        <Lathe at={[0, 0.7, -0.3]} name="by-ped" pts={[[0, 0], [0.62, 0], [0.62, 0.06], [0.5, 0.12], [0.48, 0.68], [0.58, 0.74], [0.58, 0.8], [0, 0.8]]} mat={clay("#F4E2D0")} />
        <Tester at={[0, 1.5, -0.3]} s={1.2} t={t} mood={ask ? "sheepish" : "proud"} look={ask ? -1 : 0.6 * Math.sin(t * 2)} swing={0.16 * Math.sin(t * 5) * (ask ? 0.3 : 1)} />
        {[-1, 1].map((q) => <mesh key={q} position={[q * 1.3, 3.3, 0.2]} rotation={[0.1, 0, q * 0.52]} material={clay("#FFE9A8", { opacity: ask ? 0.08 : 0.16, emissive: "#FFD36B", glow: 0.6, side: THREE.DoubleSide })}><cylinderGeometry args={[0.08, 0.7, 4.4, 40, 1, true]} /></mesh>)}
        <Citizens hi people={heads} /><Eyed at={AT} yaw={Math.PI} look={HERO} pose={pose} hands={[{ i: 1, dir: [0, 1, 0], up: [0, 0, -1], pose: "flat" }]} />
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.n99z - 0.05, T.how - 0.3)} size={70} bg="#E4DAFB">«99% ճշգրիտ»</Tag>
    </>
  );
};
const Ask: React.FC<ShotP> = ({ t, T }) => {
  const Z = 11.6, pose: ToyPose = { arms: [{ to: [-0.36, 1.05, 0.24], pole: [-1, -0.7, 0] }, { to: [0.32, 1.12, 0.28], pole: [1, -0.7, 0] }], head: { roll: 0.05, yaw: 0.2 * Math.sin(t * 1.6), pitch: -0.05 }, face: { smile: 0.8, brow: 0.8, open: 0.3 * Math.abs(Math.sin(t * 7)) * (t < T.end ? 1 : 0), blush: 0.5 } };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, Z], h: 1.9, yaw: 0.2, pitch: 0.06 }, { at: T.how - 0.1, dur: 1.2, c: [0, 1.5, Z - 0.4], h: 2.6, yaw: 0.04, pitch: 0.16 }, { at: T.rareZ - 0.1, dur: 2.4, c: [0, 0.7, 1.6], h: 19.0, yaw: 0, pitch: 0.7 }]), hot = smooth((t - T.rareZ - 0.2) / 0.5);
  return (
    <Sq view={cam} back={t > T.rareZ + 0.4} at={[0, 0, 1]}><Town view={cam} big={0.06 + 0.44 * smooth((t - T.rareZ - 0.5) / 0.8)} at={(i) => ({ p: block(i), yaw: 0.2 * (random(`by${i}`) - 0.5) })} near={t < T.rareZ + 0.7 ? 6 : 99} hop={(i) => (illIx.has(i) ? 0.45 * bump(t, T.rareZ + 0.5 + 0.13 * (illIx.get(i) as number), 0.5) : 0.03 * Math.max(0, Math.sin(t * 4 + i * 1.7)) * (i % 4 === 0 ? 1 : 0))} s={(i) => (illIx.has(i) ? 1 + 0.15 * hot : 1)} />
      <Eyed at={[0, 0, Z]} look={HERO} pose={pose} eyes={{ yaw: 0.2 * Math.sin(t * 1.6), pitch: 0.02 }} hands={[{ i: 0, dir: [-0.6, 0.25, 0.7], up: [0, -1, 0.3], pose: "open" }, { i: 1, dir: [0.5, 0.35, 0.7], up: [0, -1, 0.3], pose: "open" }]} /></Sq>
  );
};

const RIM = [...Array.from({ length: 16 }, (_, i) => `${(6 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(6 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 #FFFDF8`), "0 5px 16px #5b463655"].join(", ");
const BTitle: React.FC<{ text: string; on: number; size: number }> = ({ text, on, size }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 60, width: 960, top: 168, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
    {text.split("|").map((l, i, L) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1230 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 22px 4px", borderRadius: 14, whiteSpace: "nowrap", color: PAPER.ink, textShadow: i === L.length - 1 ? "none" : RIM, background: i === L.length - 1 ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span></div>)}
  </div>
);
const HOOK = "Թեստը դրական է.|իսկապե՞ս հիվանդ ես", CLOSE = "Որքա՞ն հազվադեպ է այն,|ինչ փնտրում ենք";
const SceneRaw: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Swab], [T.test0 - 0.15, Toaster], [T.what - 0.15, Fear], [T.guess.start - 0.05, Many], [T.similar - 0.12, Doctors], [T.but - 0.12, Depends], [T.count - 0.12, Percent], [T.crowd.start - 0.05, Crowd], [T.mean.start - 0.05, Meaning], [T.tsick.start - 0.05, Sweep],
    [T.thealthy.start - 0.05, Blue], [T.pct - 0.15, Alarm], [T.also - 0.2, Gran], [T.reveal.start - 0.05, Gather], [T.soR - 0.15, You], [T.why.start - 0.05, Rings], [T.rarer.start - 0.05, Dusk], [T.posR - 0.2, Eleven], [T.retest.start - 0.05, Queue], [T.fromH - 0.3, Lotto], [T.so2 - 0.15, Relief], [T.ifW - 0.15, Twins], [T.two - 0.2, Hundred], [T.real - 0.12, DocRoom],
    [T.formula.start - 0.05, Blackboard], [T.start - 0.12, Belief], [T.take.start - 0.05, Show], [T.how - 0.2, Ask], [end + 0.25, Swab]];
  const dip = Math.max(...plan.slice(1).map(([c, s]) => (s === Crowd ? 0 : 1 - Math.min(1, Math.abs(t - c) / 0.12))));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.2, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.test0 ? <BTitle text={HOOK} on={1 - ramp(t, T.test0 - 0.45, 0.3)} size={76} /> : null}
      {t > T.rareZ ? <BTitle text={CLOSE} on={ramp(t, T.rareZ + 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={72} /> : null}
      {t > end + 0.3 ? <BTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={76} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.pos - 0.12, name: "ding" }, { t: T.g99, name: "pop" }, { t: T.p50 - 0.1, name: "click" }, { t: T.p9 - 0.1, name: "click" }, { t: T.people - 0.2, name: "pop" }, { t: T.crowd.start + 0.1, name: "whoosh" }, { t: T.one, name: "pluck1" }, { t: T.tsick.start, name: "swish" }, { t: T.falseW, name: "thud" }, { t: T.gather, name: "whoosh" },
    { t: T.n50r + 0.1, name: "chime" }, { t: T.error + 0.6, name: "pluck3" }, { t: T.p9r, name: "ding" }, { t: T.onePct + 0.2, name: "tick" }, { t: T.none, name: "pop" }, { t: T.n99t, name: "chime" }, { t: T.upd + 0.5, name: "pluck2" }, { t: T.rareZ - 0.1, name: "whoosh" },
  ];
};
export const BAYES_TEST: StudioDef = { id: "BayesTest3D", short: "bayes_test", raw: RAW, Scene: withFont(SceneRaw), cues, ownTitle: ["hook", "guess", "crowd", "meaning", "test_sick", "test_healthy", "reveal", "why", "rarer", "retest", "formula", "takeaway"] };
