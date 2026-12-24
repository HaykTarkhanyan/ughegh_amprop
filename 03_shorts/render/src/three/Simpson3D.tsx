// simpson: a treatment that is better for small stones and for large stones, and yet worse overall (03_shorts/simpson: script, PLAN.md). 3D studio (DECISIONS #77);
// replaces the Manim v4.
//   hook      a patient with two stones on his X-ray, pulled apart by two surgeons with their signs, 78% and 83%; each of them with 100 patients: whose stones fly off?
//   twist     the podium: the surgeon with 83% stands on top; then the one below gets the medal for small stones and the one for large stones
//   study     a boulder in a bowler hat reads the paper of 1986; an open operation with a zip, a small hole with a tube; two hospitals with 350 patients each
//   crowd     two stands of 350 people, everyone with the stone on the head; the stones fly off 273 and 289 of them; split: they change places by the size of the stone
//   small     93 : 87, large 73 : 69, the scoreboard: the first one wins both rounds and loses the match
//   why       time runs back, the stones fall on the heads again: boulders here, pebbles there; the square with 343 + 357 people who choose a hospital; two rooms;
//             a race with a boulder on the back
//   weighted  two see-saws: the prop slides to where more people stand
//   berkeley  100 men and 100 women, six departments, a wide gate and a narrow one
//   rule      the stone as a puppet player; two blenders; like with like; two decades; no coin was tossed
//   takeaway  the podium again, from further away: what each of the two had to carry
// Colours: teal = open surgery (the first treatment), violet = the small hole (the second), yellow = small stones and the people who had them, brick = large ones,
// white = a patient's gown. Blue / pink = men / women at Berkeley only.
// Every count and percentage is computed from the two tables below (PLAN.md). In a crowd each figure is one patient (stands, square) or 1% (hook, Berkeley).
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { PAPER, clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, Lathe, Puff, RBox, Seg, Studio, Tag, Tube, clay, gloss, metal, shotAt, walk } from "./studio";
import type { Face, StudioProps, ToyLook, ToyPose } from "./studio";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { BX, Built, CY, build, hexMix, once, painted } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Person } from "./parts/person";
import type { HandSpec } from "./parts/person";
import { Eyes, faceFor } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Soft, vapour } from "./parts/air";
import { Stamp } from "./parts/labels";
import RAW from "../data/simpson.json";

// ================================================================ the numbers
// Charig et al., BMJ 1986 (stones smaller than 2 cm / 2 cm and larger): [freed of the stone, patients]; index 0 open surgery, 1 through a small hole
type Rate = [number, number];
const STUDY: { small: Rate; large: Rate }[] = [{ small: [81, 87], large: [192, 263] }, { small: [234, 270], large: [55, 80] }];
const ALL: Rate[] = STUDY.map((s) => [s.small[0] + s.large[0], s.small[1] + s.large[1]]); // 273 / 350 and 289 / 350
const rate = ([a, b]: Rate) => (100 * a) / b;
const pc = (r: Rate) => Math.round(rate(r));
// Bickel et al., Science 1975, the six largest departments: [men admitted, men applied, women admitted, women applied]
const DEPTS: [number, number, number, number][] = [[512, 825, 89, 108], [353, 560, 17, 25], [120, 325, 202, 593], [138, 417, 131, 375], [53, 191, 94, 393], [22, 373, 24, 341]];
const sumD = (list: typeof DEPTS, i: 0 | 1 | 2 | 3) => list.reduce((a, d) => a + d[i], 0);
const MEN: Rate = [sumD(DEPTS, 0), sumD(DEPTS, 1)], WOMEN: Rate = [sumD(DEPTS, 2), sumD(DEPTS, 3)]; // 44.5% and 30.4%
const EASY = DEPTS.slice(0, 2), HARD = DEPTS.slice(2);
const gateRate = (l: typeof DEPTS) => (sumD(l, 0) + sumD(l, 2)) / (sumD(l, 1) + sumD(l, 3)); // 0.64 and 0.26
const HARD_M = Math.round((100 * sumD(HARD, 1)) / MEN[1]), HARD_W = Math.round((100 * sumD(HARD, 3)) / WOMEN[1]); // 49 and 93 of 100

const TEAM = ["#1E9C8C", "#7C5CC4"], TEAM_D = ["#14665C", "#513A8E"], TEAM_L = ["#C3E6DF", "#DCD2F1"];
const SIZE = ["#F5BE3B", "#B4473B"], SIZE_L = ["#FFE8A6", "#F2C4B8"];
const GOWN = "#F4F6F8", INK = "#2E2933", GOLD = "#E3B34C", MEN_C = "#3F7FD0", WOMEN_C = "#EC5A92";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const lab = (t: number, a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.2));
const r1 = (x: number) => Math.round(x * 10) / 10;

const times = (S: Timeline) => ({
  stones: S.at("hook", "երիկամի"), first: S.at("hook", "Առաջինից"), free: S.at("hook", "ազատվում"), p78: S.at("hook", "78"), second: S.at("hook", "երկրորդից"), p83: S.at("hook", "83"), which: S.at("hook", "Ո՞րը"),
  twist: S.beat("twist"), better: S.at("twist", "լավն"), smallW: S.at("twist", "փոքր"), largeW: S.at("twist", "մեծ"), each: S.at("twist", "Ավելի"), but: S.at("twist", "բայց"), overall: S.at("twist", "ընդհանուր"), thisIs: S.at("twist", "Սա"), name: S.at("twist", "Սիմպսոնի"),
  study: S.beat("study"), real: S.at("study", "իրական"), british: S.at("study", "բրիտանական"), removed: S.at("study", "Քարերը"), openOp: S.at("study", "բաց"), hole: S.at("study", "մաշկի"), tiny: S.at("study", "փոքր"), eachM: S.at("study", "Ամեն"), n350: S.at("study", "350"),
  crowd: S.beat("crowd"), c350: S.at("crowd", "350"), open: S.at("crowd", "Բաց"), openFree: S.at("crowd", "ազատվել"), n273: S.at("crowd", "273"), sec: S.at("crowd", "երկրորդ"), n289: S.at("crowd", "289"), seems: S.at("crowd", "Երկրորդն"),
  split: S.beat("split"), divide: S.at("split", "բաժանենք"), bySize: S.at("split", "չափի"),
  small: S.beat("small"), s93: S.at("small", "93"), sB: S.at("small", "երկրորդ"), s87: S.at("small", "87"),
  large: S.beat("large"), l73: S.at("large", "73"), vs: S.at("large", "ընդդեմ"), l69: S.at("large", "69"), lOpen: S.at("large", "Բաց"), both: S.at("large", "երկու"),
  why: S.beat("why"), look: S.at("why", "Նայիր"), big: S.at("why", "Մեծ"), openW: S.at("why", "բաց"), little: S.at("why", "փոքր"), secW: S.at("why", "երկրորդ"), fell: S.at("why", "Բաց"), hardC: S.at("why", "դժվար", 1), so: S.at("why", "դրա"), bad: S.at("why", "վատ"),
  weighted: S.beat("weighted"), groups: S.at("weighted", "խմբերի"), weigh: S.at("weighted", "կշռավորված"), wA: S.at("weighted", "Բաց"), q1: S.at("weighted", "երեք", 0), lg: S.at("weighted", "մեծ"), wB: S.at("weighted", "իսկ"), q2: S.at("weighted", "երեք", 1), sm: S.at("weighted", "փոքր"),
  berkeley: S.beat("berkeley"), bk: S.at("berkeley", "Բերքլիի"), six: S.at("berkeley", "Վեց"), adm: S.at("berkeley", "ընդունվել"), men: S.at("berkeley", "տղամարդ"), p45: S.at("berkeley", "45"), women: S.at("berkeley", "կին"), p30: S.at("berkeley", "30"), seemsB: S.at("berkeley", "Կարծես"), disc: S.at("berkeley", "խտրականություն"), butB: S.at("berkeley", "Բայց"), four: S.at("berkeley", "չորսում"), wom: S.at("berkeley", "կանայք", 0), turned: S.at("berkeley", "Պարզվեց"), often: S.at("berkeley", "հաճախ"), where: S.at("berkeley", "որտեղ"), few: S.at("berkeley", "քչերը"),
  rule: S.beat("rule"), here: S.at("rule", "Այստեղ"), choice: S.at("rule", "ընտրության"), result: S.at("rule", "արդյունքի"), mixS: S.at("rule", "ուստի"), mixes: S.at("rule", "խառնում"), honest: S.at("rule", "Ավելի"), like: S.at("rule", "նմանը"), butR: S.at("rule", "Բայց"), methods: S.at("rule", "մեթոդները"), years: S.at("rule", "տարբեր"), pats: S.at("rule", "հիվանդներին"), rand: S.at("rule", "պատահական"),
  take: S.beat("takeaway"), says: S.at("takeaway", "սա"), ask: S.at("takeaway", "հարցրու"), how: S.at("takeaway", "ինչո՞վ"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ many equal things with any turn and colour in one draw
const M4 = (p: V3, r: V3 = [0, 0, 0], s: number | V3 = 1) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
const Many: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; ms: THREE.Matrix4[]; cs?: string[]; shadow?: boolean }> = ({ geo, mat, ms, cs, shadow = true }) => {
  const n = Math.max(1, ms.length);
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; return m; }, [geo, mat, n]);
  const C = new THREE.Color();
  for (let i = 0; i < n; i++) { mesh.setMatrixAt(i, ms[i] ?? M4([0, -99, 0], [0, 0, 0], 1e-4)); if (cs) mesh.setColorAt(i, C.set(cs[i] ?? "#FFFFFF")); }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  return <primitive object={mesh} />;
};

// ================================================================ the stones: knobbly as real ones, with a face. kind 0 = a pebble, 1 = a boulder
type Lobe = { c: V3; q: number };
const lobes = (kind: 0 | 1): Lobe[] => once(`si-lobes${kind}`, () => {
  const n = kind ? 26 : 13, R = kind ? 0.68 : 0.56, q = kind ? 0.35 : 0.44, out: Lobe[] = [{ c: [0, -0.02, 0.24], q: 0.76 }, { c: [0, 0, 0], q: 0.84 }];
  for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + 0.5, w = Math.sqrt(1 - y * y), k = 1 + 0.16 * (random(`lb${kind}${i}`) - 0.5); out.push({ c: [R * w * Math.cos(a) * k, R * y * k, R * w * Math.sin(a) * k], q: q * (1 + 0.3 * (random(`lq${kind}${i}`) - 0.5)) }); }
  return out;
});
const rockR = (kind: 0 | 1, x: number, y: number, z: number) => { let s = 0; for (const { c, q } of lobes(kind)) { const b = x * c[0] + y * c[1] + z * c[2], d = b * b - (c[0] * c[0] + c[1] * c[1] + c[2] * c[2] - q * q); if (d > 0) s += Math.exp(22 * (b + Math.sqrt(d))); } return Math.log(s) / 22; };
const rockGeo = (kind: 0 | 1, fine = true) => once(`si-rock${kind}${fine}`, () => {
  const g = new THREE.SphereGeometry(1, fine ? 72 : 20, fine ? 52 : 14).rotateY(-Math.PI / 2), p = g.attributes.position as THREE.BufferAttribute, col: number[] = [], hi = new THREE.Color(SIZE[kind]), lo = new THREE.Color(kind ? "#6E2430" : "#C98217"), top = new THREE.Color(kind ? "#D2695A" : "#FFDB7C"), C = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = rockR(kind, x, y, z); p.setXYZ(i, x * r, y * r, z * r); const u = (r - 0.84) / 0.2; C.copy(lo).lerp(hi, clamp01(0.25 + u * 1.3)).lerp(top, clamp01(u - 0.55) * 0.9); if (fine) col.push(C.r, C.g, C.b); }
  g.computeVertexNormals();
  if (fine) g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
});
const onRock = (kind: 0 | 1, x: number, y: number, lift = 0): V3 => { const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)), r = rockR(kind, x, y, z) + lift; return [x * r, y * r, z * r]; };
type Mood = "smug" | "angry" | "scared" | "happy" | "sleepy" | "sad";
const LIDS: Record<Mood, number> = { smug: 0.56, angry: 0.62, scared: 1, happy: 0.95, sleepy: 0.22, sad: 0.6 }, BROWS: Record<Mood, number> = { smug: 0.35, angry: 1, scared: -0.9, happy: -0.2, sleepy: 0, sad: -1 };
const MOUTH: Record<Mood, [number, number][]> = { smug: [[-0.2, -0.36], [0.02, -0.4], [0.2, -0.33], [0.29, -0.24]], angry: [[-0.24, -0.42], [-0.08, -0.33], [0.1, -0.33], [0.24, -0.42]], scared: [], happy: [[-0.25, -0.27], [-0.12, -0.41], [0.12, -0.41], [0.25, -0.27]], sleepy: [[-0.12, -0.35], [0, -0.37], [0.12, -0.35]], sad: [[-0.2, -0.44], [-0.07, -0.35], [0.07, -0.35], [0.2, -0.44]] };
type RockP = { at?: V3; s?: number; kind: 0 | 1; yaw?: number; roll?: number; pitch?: number; sq?: number; look?: [number, number]; mood?: Mood; arms?: [V3, V3]; legs?: boolean; step?: number; bandage?: boolean; children?: React.ReactNode };
// `at` is its middle; with legs it is the ground under its feet
const Rock: React.FC<RockP> = ({ at = [0, 0, 0], s = 1, kind, yaw = 0, roll = 0, pitch = 0, sq = 1, look = [0, 0], mood = kind ? "smug" : "happy", arms, legs, step = 0, bandage, children }) => {
  if (s <= 0.01) return null;
  const ink = gloss("#2B2530"), white = gloss("#FFFFFF", { rough: 0.2 }), glove = clay("#FFFFFF", { rough: 0.6 }), lid = clay(kind ? "#97392F" : "#DE9F27", { rough: 0.7 }), up = -lerp(-0.72, 0.76, LIDS[mood]), br = BROWS[mood], sw = Math.sin(step * Math.PI * 2) * 0.16;
  return (
    <group position={at} rotation={[pitch, yaw, 0]} scale={s} dispose={null}>
      <group position={[0, legs ? 1.18 * sq : 0, 0]} rotation={[0, 0, roll]}>
        <group scale={[1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)]}>
          <Built g={rockGeo(kind)} mat={painted(0.72, { env: 0.5 })} />
          {[-1, 1].map((q) => { const p = onRock(kind, q * 0.27, 0.17, -0.07); return (
            <group key={q}>
              <group position={p}>
                <Ball at={[0, 0, 0]} r={0.19} mat={white} />
                <Ball at={[0.055 * look[0], 0.05 * look[1], 0.118]} r={[0.092, 0.1, 0.085]} mat={ink} shadow={false} />
                <Ball at={[0.055 * look[0] + 0.035, 0.05 * look[1] + 0.045, 0.197]} r={0.022} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} />
                <group rotation={[up, 0, 0]}><mesh geometry={once("si-lid", () => new THREE.SphereGeometry(0.205, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2))} material={lid} castShadow /></group>
              </group>
              <Seg a={[p[0] - q * 0.15, p[1] + 0.27 - 0.09 * br, p[2] + 0.12]} b={[p[0] + q * 0.17, p[1] + 0.27 + 0.07 * br, p[2] + 0.05]} r={kind ? 0.05 : 0.034} mat={clay(kind ? "#3A1B20" : "#6B4413")} shadow={false} />
              <Ball at={onRock(kind, q * 0.5, -0.14, -0.03)} r={[0.1, 0.065, 0.05]} mat={clay("#F2798C", { opacity: 0.5 })} shadow={false} />
            </group>); })}
          {mood === "scared" ? <Ball at={onRock(kind, 0, -0.33, -0.02)} r={[0.1, 0.13, 0.05]} mat={clay("#5A1D26")} shadow={false} /> : <Tube name={`si-m${kind}${mood}`} pts={MOUTH[mood].map(([x, y]) => onRock(kind, x, y, 0.005))} r={0.028} mat={ink} shadow={false} />}
          {kind && (mood === "smug" || mood === "angry") ? <RBox at={onRock(kind, mood === "smug" ? 0.09 : -0.08, mood === "smug" ? -0.41 : -0.31, 0.02)} size={[0.085, 0.1, 0.04]} r={0.018} mat={white} shadow={false} /> : null}
          {bandage ? <><mesh rotation={[0.12, 0, 0.3]} position={[0, 0.42, 0]} material={clay("#FBF7EE", { rough: 0.95 })} castShadow><torusGeometry args={[0.88, 0.09, 12, 48]} /></mesh>{[0.7, -0.7].map((r) => <RBox key={r} at={onRock(kind, -0.42, -0.2, 0.02)} rot={[0.2, -0.45, r]} size={[0.3, 0.09, 0.03]} r={0.012} mat={clay("#F3D3AE", { rough: 0.9 })} />)}</> : null}
        </group>
        {arms ? [0, 1].map((i) => { const q = i ? 1 : -1, a: V3 = [q * 0.92, -0.08, 0.12], b = arms[i], m: V3 = [(a[0] + b[0]) / 2 + q * 0.14, (a[1] + b[1]) / 2 - 0.1, (a[2] + b[2]) / 2]; return <group key={i}><Seg a={a} b={m} r={0.052} mat={ink} /><Seg a={m} b={b} r={0.052} mat={ink} /><Ball at={b} r={0.14} mat={glove} /></group>; }) : null}
        {children}
      </group>
      {legs ? [-1, 1].map((q) => <group key={q}><Seg a={[q * 0.34, 0.42 * sq, 0]} b={[q * 0.36, 0.1, sw * q]} r={0.06} mat={ink} /><RBox at={[q * 0.38, 0.075, 0.08 + sw * q]} size={[0.3, 0.15, 0.42]} r={0.07} mat={glove} /></group>) : null}
    </group>
  );
};
const Bowler: React.FC<{ s?: number }> = ({ s = 1 }) => <group position={[0, 0.86, -0.02]} rotation={[-0.08, 0, -0.06]} scale={s}><Lathe at={[0, 0, 0]} name="si-bowler" pts={[[0, 0.5], [0.3, 0.46], [0.46, 0.26], [0.47, 0.04], [0.62, 0.0], [0.74, 0.05], [0.73, 0.08], [0.6, 0.04]]} mat={clay("#2C2833", { rough: 0.7, side: THREE.DoubleSide })} /><mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#5B5266")}><torusGeometry args={[0.465, 0.03, 8, 40]} /></mesh></group>;

// ================================================================ the crowd: small round people, each with a stone on the head (one draw per part)
type Peg = { p: V3; c: string; id: number; k?: number; yaw?: number; roll?: number; sq?: number; up?: number; st?: 0 | 1; sk?: number; sl?: number; sad?: boolean; hat?: number };
const lathe = (pts: [number, number][], n: number) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(14).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), n);
const pair = (g: THREE.BufferGeometry, x: number, y: number, z: number) => { const a = g.clone().translate(-x, y, z).toNonIndexed(), b = g.clone().translate(x, y, z).toNonIndexed(), m = new THREE.BufferGeometry(); for (const n of ["position", "normal"]) m.setAttribute(n, new THREE.Float32BufferAttribute([...a.attributes[n].array, ...b.attributes[n].array], 3)); return m; };
const HAIRS = ["#4A3428", "#2C2430", "#8A5A35", "#B98A4E", "#6B3A2E", "#D9B26A"], SKINS = ["#F7CBA6", "#EDB98F", "#FAD8BA", "#C98F66", "#9A6B4C"];
const pick = (a: string[], tag: string) => a[Math.floor(random(tag) * a.length)];
const Pegs: React.FC<{ list: Peg[]; long?: boolean; hats?: boolean; stones?: boolean; caps?: boolean }> = ({ list, long, hats, stones = true, caps }) => {
  const white = clay("#FFFFFF", { rough: 0.7 }), root = list.map((p) => M4(p.p, [0, p.yaw ?? 0, p.roll ?? 0], [(p.k ?? 1) / Math.sqrt(p.sq ?? 1), (p.k ?? 1) * (p.sq ?? 1), (p.k ?? 1) / Math.sqrt(p.sq ?? 1)]));
  const part = (f: (p: Peg) => THREE.Matrix4) => list.map((p, i) => root[i].clone().multiply(f(p)));
  const head = M4([0, 0.455, 0]), arm = (q: number) => (p: Peg) => M4([q * 0.105, 0.3, 0.01], [0, 0, q * lerp(0.35, 2.75, clamp01(p.up ?? 0))]);
  const armG = once("si-parm", () => new THREE.CapsuleGeometry(0.03, 0.13, 4, 8).translate(0, -0.085, 0));
  const cs = list.map((p) => p.c);
  return (
    <>
      <Many geo={once("si-pb", () => lathe([[0, 0], [0.13, 0.004], [0.155, 0.05], [0.145, 0.2], [0.11, 0.32], [0.05, 0.36], [0, 0.362]], 16))} mat={white} ms={root} cs={cs} />
      <Many geo={armG} mat={white} ms={part(arm(-1))} cs={cs} shadow={false} /><Many geo={armG} mat={white} ms={part(arm(1))} cs={cs} shadow={false} />
      <Many geo={once("si-ph", () => new THREE.SphereGeometry(0.128, 18, 14))} mat={white} ms={part(() => head)} cs={list.map((p) => pick(SKINS, `sk${p.id}`))} />
      <Many geo={once(`si-pc${long ? 1 : 0}`, () => { const cap = new THREE.SphereGeometry(0.139, 18, 12, 0, Math.PI * 2, 0, 1.35).rotateX(-0.6); if (!long) return cap; const back = new THREE.SphereGeometry(0.135, 18, 12).scale(1.02, 1.15, 0.72).translate(0, -0.055, -0.06), a = cap.toNonIndexed(), b = back.toNonIndexed(), m = new THREE.BufferGeometry(); for (const n of ["position", "normal"]) m.setAttribute(n, new THREE.Float32BufferAttribute([...a.attributes[n].array, ...b.attributes[n].array], 3)); return m; })} mat={white} ms={part(() => head)} cs={list.map((p) => (caps ? hexMix(p.c, "#FFFFFF", 0.1 + 0.2 * (p.id % 2)) : pick(HAIRS, `ha${p.id}`)))} />
      <Many geo={once("si-pe", () => pair(new THREE.SphereGeometry(0.02, 8, 6), 0.045, 0.012, 0.119))} mat={clay("#2B2530", { rough: 0.3 })} ms={part(() => head)} shadow={false} />
      <Many geo={once("si-pm", () => new THREE.TorusGeometry(0.03, 0.0075, 6, 10, Math.PI).translate(0, 0, 0.118))} mat={clay("#2B2530", { rough: 0.3 })} ms={part((p) => M4([0, p.sad ? 0.39 : 0.422, 0], [p.sad ? 0.25 : 0.25, 0, p.sad ? 0 : Math.PI]))} shadow={false} />
      {stones ? ([0, 1] as const).map((k) => <Many key={k} geo={rockGeo(k, false)} mat={clay(SIZE[k], { rough: 0.7 })} ms={list.filter((p) => p.st === k).map((p) => { const r = k ? 0.17 : 0.08, a = p.sk ?? 1; return M4([p.p[0], p.p[1] + (p.k ?? 1) * ((p.sq ?? 1) * 0.575 + r * 0.86 + (p.sl ?? 0)), p.p[2]], [0.3 * p.id, 1.7 * p.id + 3 * (p.sl ?? 0), 0], Math.max(1e-4, r * a * (p.k ?? 1))); })} />) : null}
      {hats ? <Many geo={once("si-hat", () => { const b = new THREE.BoxGeometry(0.29, 0.016, 0.29).rotateY(0.5).translate(0, 0.14, 0).toNonIndexed(), c = new THREE.CylinderGeometry(0.115, 0.125, 0.08, 16).translate(0, 0.1, 0).toNonIndexed(), m = new THREE.BufferGeometry(); for (const n of ["position", "normal"]) m.setAttribute(n, new THREE.Float32BufferAttribute([...b.attributes[n].array, ...c.attributes[n].array], 3)); return m; })} mat={clay("#2B2A3D", { rough: 0.8 })} ms={part((p) => M4([0, 0.455 + 0.5 * (1 - clamp01(p.hat ?? 0)), 0], [0, 0, 0], Math.max(1e-4, clamp01((p.hat ?? 0) * 3))))} /> : null}
    </>
  );
};
const wob = (t: number, id: number, on: number): Partial<Peg> => ({ roll: 0.13 * on * Math.sin(t * 9 + id) });

// ================================================================ people with a face
const own = (at: V3, yaw: number, p: V3, s = 1): V3 => { const x = (p[0] - at[0]) / s, z = (p[2] - at[2]) / s, c = Math.cos(yaw), n = Math.sin(yaw); return [x * c - z * n, (p[1] - at[1]) / s, x * n + z * c]; };
type ManP = { at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const Man: React.FC<ManP> = ({ look, pose, eyes, onHead, ...p }) => <Person {...p} look={look} pose={{ ...pose, face: faceFor(pose.face) }} onHead={<><Eyes skin={look.skin ?? PAPER.skin} {...eyes} />{onHead}</>} />;
const DOCS: ToyLook[] = [{ top: TEAM[0], legs: TEAM_D[0], hair: "#2C2430", style: "bun", logo: false, skin: "#EDB98F", shoes: "#FFFFFF" }, { top: TEAM[1], legs: TEAM_D[1], hair: "#8A5A35", style: "short", logo: false, shoes: "#FFFFFF" }];
const Cap: React.FC<{ i: number }> = ({ i }) => (
  <group>
    <mesh geometry={once("si-cap", () => new THREE.SphereGeometry(0.231, 40, 20, 0, Math.PI * 2, 0, 1.34))} material={clay(TEAM[i], { rough: 0.85 })} rotation={[-0.5, 0, 0]} position={[0, 0.022, -0.014]} castShadow />
    <mesh rotation={[Math.PI / 2 - 0.5, 0, 0]} position={[0, 0.07, 0.01]} material={clay(TEAM_D[i], { rough: 0.85 })}><torusGeometry args={[0.226, 0.013, 10, 48]} /></mesh>
    {i ? [-1, 1].map((q) => <Ball key={q} at={[q * 0.043, -0.058, 0.196]} r={[0.05, 0.021, 0.02]} rot={[0, q * 0.25, -q * 0.32]} mat={clay("#6E4526", { rough: 0.9 })} />) : null}
    {/* the mask, pulled down under the chin */}
    <Ball at={[0, -0.178, 0.088]} r={[0.118, 0.05, 0.095]} rot={[0.35, 0, 0]} mat={clay("#DCECF4", { rough: 0.9 })} />
  </group>
);
const Medal: React.FC<{ k: number; i: 0 | 1; t: number }> = ({ k, i, t }) => {
  if (k <= 0.01) return null;
  const x = i ? 0.082 : -0.082, drop = 1 - smooth(k), y = 0.2 + 1.2 * drop, sw = 0.05 * Math.sin(t * 5 + i);
  return (
    <group>
      {k > 0.8 ? [-1, 1].map((q) => <Seg key={q} a={[q * 0.085 + 0.01 * x, 0.5, 0.07]} b={[x + q * 0.014, 0.28, 0.158]} r={0.013} mat={clay(SIZE[i], { rough: 0.8 })} />) : null}
      <group position={[x, y, 0.168 + 0.12 * drop]} rotation={[0, 0, sw + 7 * drop]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={metal(GOLD, { rough: 0.25 })} castShadow><cylinderGeometry args={[0.088, 0.088, 0.022, 44]} /></mesh>
        <mesh position={[0, 0, 0.011]} material={metal("#F3CE73", { rough: 0.3 })}><torusGeometry args={[0.08, 0.008, 10, 44]} /></mesh>
        <Rock kind={i} s={i ? 0.066 : 0.045} at={[0, 0, 0.012]} mood={i ? "angry" : "sad"} />
      </group>
    </group>
  );
};
type DocP = Omit<ManP, "look" | "onTorso"> & { who: 0 | 1; medals?: [number, number]; t?: number };
const Doc: React.FC<DocP> = ({ who, medals = [0, 0], t = 0, onHead, ...p }) => <Man {...p} look={DOCS[who]} onHead={<><Cap i={who} />{onHead}</>} onTorso={<><Medal k={medals[0]} i={0} t={t} /><Medal k={medals[1]} i={1} t={t} /></>} />;
// the patient: a gown, bare legs, pink slippers
const PATIENT: ToyLook = { top: "#BFD8EE", legs: "#F7CBA6", hair: "#4A3428", logo: false, shoes: "#EE7FA6" };
const GownSkirt = () => <Lathe at={[0, 0.5, 0]} name="si-gown" pts={[[0.215, 0], [0.222, 0.015], [0.2, 0.2], [0.176, 0.38], [0.16, 0.4]]} mat={clay("#BFD8EE", { rough: 0.85, side: THREE.DoubleSide })} />;
const KIDNEY: [number, number][] = [[0.02, 0.5], [0.24, 0.44], [0.38, 0.2], [0.39, -0.1], [0.27, -0.4], [0.06, -0.5], [-0.1, -0.4], [-0.09, -0.2], [-0.02, -0.05], [-0.03, 0.1], [-0.12, 0.24], [-0.12, 0.42]];
// an X-ray plate hanging on the belly: a kidney with both stones in it
const XRay: React.FC<{ t: number; s?: number; wake?: number; look?: [number, number] }> = ({ t, s = 1, wake = 0, look = [0, 0] }) => (
  <group scale={s}>
    <RBox at={[0, 0, 0]} size={[0.46, 0.42, 0.035]} r={0.03} mat={metal("#D5DBE3", { rough: 0.35 })} />
    <RBox at={[0, 0, 0.012]} size={[0.41, 0.37, 0.03]} r={0.02} mat={clay("#14335C", { rough: 0.4, coat: 0.6, emissive: "#16467C", glow: 0.55 })} />
    {[0, 1, 2].map((i) => <Tube key={i} name={`si-rib${i}`} pts={[[-0.19, 0.12 - 0.09 * i, 0.028], [-0.1, 0.15 - 0.09 * i, 0.029], [-0.02, 0.1 - 0.09 * i, 0.028]]} r={0.009} mat={clay("#6FA3D4", { opacity: 0.6, emissive: "#6FA3D4", glow: 0.3 })} shadow={false} />)}
    <group position={[0.035, -0.005, 0.026]} scale={0.34}><Puff name="si-kid" pts={KIDNEY} depth={0.02} bevel={0.03} mat={clay("#9CC7EC", { emissive: "#7FB6E6", glow: 0.45, rough: 0.6 })} /></group>
    <Rock kind={1} s={0.088} at={[0.085, 0.03 + 0.004 * Math.sin(t * 6), 0.075]} roll={0.1 * Math.sin(t * 2.4)} mood={wake > 0.5 ? "scared" : "smug"} look={look} />
    <Rock kind={0} s={0.042} at={[0.05, -0.115 + 0.008 * Math.abs(Math.sin(t * 5)), 0.06]} roll={-0.15 * Math.sin(t * 3)} mood={wake > 0.5 ? "scared" : "happy"} look={look} />
  </group>
);
const Sick: React.FC<Omit<ManP, "look" | "onTorso"> & { t: number; wake?: number; gaze?: [number, number]; bare?: boolean }> = ({ t, wake, gaze, bare, children, ...p }) => (
  <Man {...p} look={PATIENT} onTorso={bare ? null : <><group position={[0, 0.13, 0.205]}><XRay t={t} wake={wake} look={gaze} /></group>{[-1, 1].map((q) => <Seg key={q} a={[q * 0.075, 0.5, 0.06]} b={[q * 0.17, 0.32, 0.185]} r={0.008} mat={clay("#59606E")} />)}</>}><GownSkirt />{children}</Man>
);

// ================================================================ small things
const Cup: React.FC<{ at: V3; s?: number; rot?: V3 }> = ({ at, s = 1, rot }) => <group position={at} rotation={rot} scale={s}><Lathe at={[0, 0, 0]} name="si-cup" pts={[[0, 0], [0.12, 0], [0.12, 0.04], [0.04, 0.07], [0.03, 0.14], [0.09, 0.19], [0.17, 0.3], [0.19, 0.46], [0.175, 0.46], [0.15, 0.31], [0, 0.22]]} mat={metal("#F0C355", { rough: 0.22, side: THREE.DoubleSide })} />{[-1, 1].map((q) => <mesh key={q} position={[q * 0.19, 0.33, 0]} material={metal("#F0C355", { rough: 0.22 })} castShadow><torusGeometry args={[0.08, 0.018, 10, 28]} /></mesh>)}</group>;
const Confetti: React.FC<{ t: number; t0: number; box: [V3, V3]; n?: number; cols?: string[] }> = ({ t, t0, box: [a, b], n = 90, cols = [...TEAM, "#FFD43B", "#EC5A92", "#FFFFFF"] }) => {
  const q = Array.from({ length: n }, (_, i) => { const u = (t - t0 - random(`cd${i}`) * 0.9) * (0.32 + 0.2 * random(`cv${i}`)); return u <= 0 || u > 1 ? M4([0, -99, 0], [0, 0, 0], 1e-4) : M4([lerp(a[0], b[0], random(`cx${i}`)) + 0.12 * Math.sin(t * 3 + i), lerp(b[1], a[1], u), lerp(a[2], b[2], random(`cz${i}`))], [t * 5 + i, t * 3 + i * 2, i], 1); });
  return <Many geo={once("si-cf", () => new THREE.BoxGeometry(0.055, 0.035, 0.006))} mat={clay("#FFFFFF", { rough: 0.6 })} ms={q} cs={q.map((_, i) => cols[i % cols.length])} shadow={false} />;
};
// a painted sky far behind everything
const Sky: React.FC<{ a?: string; b?: string; z?: number; y?: number; s?: number }> = ({ a = "#7DBDEB", b = "#E3F2FA", z = -40, y = 8, s = 90 }) => <mesh position={[0, y, z]} scale={[s, s * 0.7, 1]} geometry={once("si-pl", () => new THREE.PlaneGeometry(1, 1))} material={once(`si-sky${a}${b}`, () => { const c = document.createElement("canvas"); c.width = 8; c.height = 256; const g = c.getContext("2d") as CanvasRenderingContext2D, q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0.15, a); q.addColorStop(0.62, b); g.fillStyle = q; g.fillRect(0, 0, 8, 256); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: x, fog: false, toneMapped: false }); })} />;
const Cloud: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}>{([[0, 0, 0.5, 0.3], [0.45, -0.05, 0.38, 0.22], [-0.48, -0.06, 0.4, 0.2], [0.12, 0.18, 0.34, 0.25]] as const).map(([x, y, r, h], i) => <Ball key={i} at={[x, y, 0]} r={[r, h, 0.2]} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.35, rough: 1 })} shadow={false} />)}</group>;
const Tree: React.FC<{ at: V3; s?: number; c?: string }> = ({ at, s = 1, c = "#5FA05A" }) => <group position={at} scale={s}><Seg a={[0, 0, 0]} b={[0, 0.8, 0]} r={0.08} r2={0.05} mat={clay("#8A5F3F")} />{([[0, 1.2, 0, 0.48], [0.3, 1.0, 0.1, 0.34], [-0.32, 1.02, 0.06, 0.36], [0.06, 1.55, 0, 0.34]] as [number, number, number, number][]).map(([x, y, z, r], i) => <Ball key={i} at={[x, y, z]} r={r} mat={clay(i % 2 ? c : hexMix(c, "#FFFFFF", 0.1), { rough: 0.9 })} />)}</group>;
// two lines on one label: what it is, and the number that counts
const Two: React.FC<{ x: number; y: number; on: number; a: string; b: string; bg?: string; ink?: string; sa?: number; sb?: number }> = ({ x, y, on, a, b, bg = "#FFFFFF", ink = INK, sa = 36, sb = 62 }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.min(on, 1.1)})`, opacity: clamp01(on * 2), fontFamily: FONT, fontWeight: 850, color: ink, background: bg, border: `5px solid ${INK}`, borderRadius: 26, padding: "8px 26px 12px", whiteSpace: "nowrap", textAlign: "center", lineHeight: 1.18 }}>
    <div style={{ fontSize: sa }}>{a}</div><div style={{ fontSize: sb, fontWeight: 900 }}>{b}</div>
  </div>
);
const SOFT: Partial<StudioProps> = { ambient: 0.75, shade: 0.85 };
// a title that stays readable on a crowd: a white rim round the first line, the channel's highlighter under the second
const RIM = [...Array.from({ length: 16 }, (_, i) => `${(6 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(6 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 #FFFFFF`), "0 8px 20px #5b463650"].join(", ");
const Headline: React.FC<{ text: string; on: number; size?: number; y?: number }> = ({ text, on, size = 84, y = 150 }) => {
  if (on <= 0.01) return null;
  const L = text.split("|");
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: y, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
      {L.map((l, i) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1190 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 24px 4px", borderRadius: 14, whiteSpace: "nowrap", color: INK, textShadow: i === L.length - 1 ? "none" : RIM, background: i === L.length - 1 ? "#FFD43B" : "transparent" }}>{l}</span></div>)}
    </div>
  );
};

// ================================================================ the scoreboard: three rounds, two faces on top
const ROUNDS: { name: string; r: [Rate, Rate] }[] = [{ name: "փոքր", r: [STUDY[0].small, STUDY[1].small] }, { name: "մեծ", r: [STUDY[0].large, STUDY[1].large] }, { name: "ընդհանուր", r: [ALL[0], ALL[1]] }];
const Score: React.FC<{ at?: V3; s?: number; yaw?: number; on: [number, number, number]; t: number; hot?: number; children?: React.ReactNode }> = ({ at = [0, 0, 0], s = 1, yaw = 0, on, t, hot = -1, children }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
    <RBox at={[0, 0, -0.06]} size={[3.95, 2.75, 0.2]} r={0.1} mat={clay("#FFD98A", { rough: 0.5, coat: 0.3 })} /><RBox at={[0, 0, 0]} size={[3.75, 2.55, 0.16]} r={0.07} mat={clay("#2B3458", { rough: 0.6 })} />
    <RBox at={[0, -0.41, 0.085]} size={[3.45, 0.025, 0.012]} r={0.004} mat={clay("#8C97C4")} shadow={false} />
    {ROUNDS.map(({ name, r }, i) => { const y = [0.8, 0.02, -0.83][i], win = rate(r[0]) > rate(r[1]) ? 0 : 1, k = on[i]; return (
      <group key={name} position={[0, y, 0.08]}>
        {i < 2 ? <><Rock kind={i as 0 | 1} s={i ? 0.27 : 0.15} at={[-1.5, 0, 0.1]} mood={k > 0.5 ? "scared" : i ? "smug" : "happy"} roll={0.08 * Math.sin(t * 3 + i)} look={[0.8, 0]} /><Words at={[-0.84, 0, 0.012]} h={0.46} max={1.25} color="#FFFFFF">{name}</Words></>
          : <Words at={[-1.1, 0, 0.012]} h={0.46} max={2.05} color="#FFFFFF">{name}</Words>}
        {([0, 1] as const).map((q) => { const w = q === win, big = 1 + (hot === i && w ? 0.07 * Math.abs(Math.sin(t * 6)) : 0); return k <= 0.02 ? <RBox key={q} at={[0.12 + 1.12 * q, 0, 0.0]} size={[0.98, 0.58, 0.05]} r={0.024} mat={clay("#3C4672")} shadow={false} /> : (
          <group key={q} position={[0.12 + 1.12 * q, 0, 0.02]} scale={[big, big * Math.max(0.05, Math.min(1.1, k)), big]}><RBox at={[0, 0, 0]} size={[0.98, 0.58, 0.09]} r={0.04} mat={clay(w ? TEAM[q] : "#4A5482", { rough: 0.45, coat: 0.3, emissive: w ? TEAM[q] : "#000000", glow: w ? 0.35 : 0 })} /><Words at={[0, 0, 0.048]} h={0.62} max={0.9} color={w ? "#FFFFFF" : "#AEB8DE"}>{`${pc(r[q])}%`}</Words></group>); })}
      </group>); })}
    {children}
  </group>
);

// ================================================================ hook: the hospital corridor
const checker = (a: string, b: string, n = 9, m = 6) => build(`si-chk${a}${b}${n}`, () => Array.from({ length: n * m }, (_, i) => ({ g: BX(0.6, 0.06, 0.6), c: ((i % n) + Math.floor(i / n)) % 2 ? a : b, at: [((i % n) - (n - 1) / 2) * 0.6, -0.03, (Math.floor(i / n) - 1.5) * 0.6] as V3 })));
const Corridor: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <>
    <Built g={checker("#D9A877", "#F0D3AC", 11, 7)} at={[0, 0, -0.2]} />
    <RBox at={[0, 2.2, -1.5]} size={[9, 4.6, 0.1]} mat={clay("#F6E2C6", { rough: 0.95 })} /><RBox at={[0, 0.5, -1.46]} size={[9, 1.0, 0.1]} mat={clay("#E7B98A", { rough: 0.9 })} /><RBox at={[0, 1.02, -1.43]} size={[9, 0.07, 0.12]} r={0.02} mat={clay("#B9794A")} />
    {/* window with a garden, a heart poster, a clock, a plant */}
    <group position={[-1.55, 1.95, -1.42]}><RBox at={[0, 0, 0]} size={[0.9, 1.05, 0.03]} mat={clay("#A9DBF5", { emissive: "#A9DBF5", glow: 0.45 })} shadow={false} /><Ball at={[-0.2, -0.42, 0.01]} r={[0.32, 0.22, 0.02]} mat={clay("#7DB862")} shadow={false} /><Ball at={[0.25, -0.46, 0.01]} r={[0.3, 0.26, 0.02]} mat={clay("#94C56E")} shadow={false} /><Cloud at={[0.05 + 0.05 * Math.sin(t * 0.5), 0.22, 0.015]} s={0.3} />{[[0, 0.54, 1.0, 0.07], [0, -0.54, 1.08, 0.09], [-0.47, 0, 0.07, 1.1], [0.47, 0, 0.07, 1.1], [0, 0, 0.04, 1.05]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.04]} size={[w, h, 0.08]} r={0.012} mat={clay("#FFFDF6")} />)}</group>
    <group position={[1.62, 1.85, -1.42]} rotation={[0, 0, -0.02]}><RBox at={[0, 0, 0]} size={[0.74, 0.95, 0.03]} mat={clay("#FFFDF6")} /><group position={[-0.17, 0.02, 0.02]} scale={0.52}><Puff name="si-kid2" pts={KIDNEY.map(([x, y]) => [-x, y])} depth={0.02} bevel={0.04} mat={clay("#E58A8A")} /></group><group position={[0.15, 0.02, 0.02]} scale={0.52}><Puff name="si-kid3" pts={KIDNEY} depth={0.02} bevel={0.04} mat={clay("#E58A8A")} /></group><RBox at={[0, 0.41, 0.01]} size={[0.6, 0.06, 0.03]} r={0.01} mat={clay("#59606E")} /></group>
    <group position={[2.0, 0, -1.0]}><Lathe at={[0, 0, 0]} name="si-pot" pts={[[0, 0], [0.16, 0], [0.21, 0.34], [0.19, 0.34], [0, 0.3]]} mat={clay("#C9744D")} />{[0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} at={[0.2 * Math.cos(i * 1.05), 0.62 + 0.07 * (i % 2), 0.2 * Math.sin(i * 1.05)]} r={[0.07, 0.36, 0.03]} rot={[0.5 * Math.sin(i * 1.05), -i * 1.05, -0.5 * Math.cos(i * 1.05)]} mat={clay(i % 2 ? "#4E9A5B" : "#6BB56B")} />)}</group>
    {children}
  </>
);
// a board on a stick, held up in the outer hand
const Sign: React.FC<{ at: V3; hand: V3; who: 0 | 1; rot?: number; s?: number }> = ({ at, hand, who, rot = 0, s = 1 }) => <><Seg a={hand} b={[at[0], at[1], at[2] - 0.03]} r={0.016} mat={clay("#B98A5A")} /><group position={at} rotation={[0, 0, rot]} scale={s}><RBox at={[0, 0, 0]} size={[0.7, 0.44, 0.05]} r={0.024} mat={clay(TEAM[who], { rough: 0.5, coat: 0.3 })} /><RBox at={[0, 0, 0.012]} size={[0.63, 0.37, 0.05]} r={0.02} mat={clay("#FFFFFF", { rough: 0.7 })} /><Words at={[0, -0.005, 0.0385]} h={0.42} max={0.6} color={TEAM_D[who]}>{`${pc(ALL[who])}%`}</Words></group></>;
// two surgeons pull one patient: x < 0 the open operation, x > 0 the small hole
const Tug: React.FC<{ t: number; T: Tm; end?: boolean }> = ({ t, T, end }) => {
  const sw = 0.075 * Math.sin(t * 3.4 + 0.9), ask = end ? smooth((t - T.which + 0.1) / 0.3) : 0, gx = end ? (t < T.which + 0.05 ? -1 : t < T.which + 0.35 ? 1 : 0) : Math.sin(t * 3.4 + 0.6) > 0 ? 1 : -1;
  const P: V3 = [sw, 0, 0.1], hand = (q: number): V3 => [q * 0.6 + sw * 1.15, 1.2 + 0.03 * Math.sin(t * 3.4 + q), 0.26];
  const doc = (i: 0 | 1) => { const q = i ? 1 : -1, at: V3 = [q * 0.96 + sw * 0.7, 0, 0.02], yaw = -q * 0.42, h0 = hand(q), h: V3 = [h0[0] - q * 0.05, h0[1] + 0.015, h0[2] + 0.03], sign: V3 = [q * 1.0 + sw * 0.5, 1.97 + 0.03 * Math.sin(t * 5 + i), 0.12], grip: V3 = [q * 1.2 + sw * 0.5, 1.58, 0.2];
    const pose: ToyPose = { side: q * (-0.17 + q * sw * 1.2), arms: i ? [{ to: own(at, yaw, h), pole: [0, -1, 0.3] }, { to: own(at, yaw, grip), pole: [1, -0.6, -0.3] }] : [{ to: own(at, yaw, grip), pole: [-1, -0.6, -0.3] }, { to: own(at, yaw, h), pole: [0, -1, 0.3] }], feet: [{ p: [-0.17, 0, 0.1] }, { p: [0.17, 0, 0.02] }], head: { yaw: -q * 0.1, pitch: 0.05 }, face: { smile: i ? 0.9 : 0.6, brow: 0.5, blush: 0.4, open: Math.sin(t * 6 + i * 2) > 0.3 ? 0.35 : 0 } };
    return <React.Fragment key={i}><Doc who={i} at={at} yaw={yaw} pose={pose} eyes={{ yaw: -q * 0.45 * (ask ? 0.6 : 1), pitch: -0.05 }} hands={[{ i: i ? 0 : 1, dir: [i ? -1 : 1, 0, 0.35], up: [0, 1, 0], pose: "fist" }, { i: i ? 1 : 0, dir: [0, 1, 0.1], up: [i ? 1 : -1, 0, 0.2], pose: "fist" }]} /><Sign at={sign} hand={[grip[0], grip[1] - 0.06, grip[2] + 0.03]} who={i} rot={-q * 0.06 + sw * 0.8} /></React.Fragment>; };
  return (
    <>
      {([0, 1] as const).map(doc)}
      <Sick t={t} at={P} gaze={[gx, 0.3]} pose={{ side: -sw * 1.6, twist: sw, arms: [{ to: own(P, 0, hand(-1)), pole: [-0.2, -1, -0.2] }, { to: own(P, 0, hand(1)), pole: [0.2, -1, -0.2] }], head: { yaw: gx * 0.22 * (1 - ask), roll: sw * 1.5 }, face: ask ? { smile: -0.5, brow: 0.8, worry: 0.9, blush: 0.6 } : { open: 0.5 + 0.2 * Math.sin(t * 7), brow: 0.6, worry: 1.1, blush: 0.7, sweat: Math.max(0.001, t * 0.8) } }}
        eyes={{ yaw: gx * 0.5, pitch: 0.05 * ask }} hands={[{ i: 0, dir: [-1, -0.05, 0.3], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [1, -0.05, 0.3], up: [0, 1, 0], pose: "open" }]} />
    </>
  );
};
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const e = t > T.which - 0.4, cam = e ? shotAt(t, [{ at: 0, c: [0, 1.36, 0.1], h: 2.0, yaw: 0.2, pitch: 0.02 }, { at: T.which - 0.4, dur: 1.3, c: [0, 1.4, 0.1], h: 1.74, yaw: -0.06 }]) : shotAt(t, [{ at: 0, c: [0, 1.28, 0], h: 2.06, yaw: -0.08, pitch: 0.04 }, { at: 0.1, dur: 1.0, c: [0, 1.27, 0], h: 1.98, yaw: 0.02 }, { at: T.stones - 0.1, dur: 0.7, c: [0.03, 1.03, 0.25], h: 0.8, yaw: 0.1, pitch: 0.02 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.3} floor={false} bg="#F6E2C6" {...SOFT}><Corridor t={t}><Tug t={t} T={T} end={e} /></Corridor></Studio>
      {e ? <Quests t={t} at={[[215, 420], [865, 420]]} t0={T.which} /> : null}
    </>
  );
};
const Quests: React.FC<{ t: number; at: [number, number][]; t0: number }> = ({ t, at, t0 }) => <>{at.map(([x, y], i) => { const k = pop(t, t0 + 0.12 * i); return k <= 0.02 ? null : <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${(i - 1) * 14 + 5 * Math.sin(t * 4 + i)}deg) scale(${k})`, fontFamily: FONT, fontWeight: 900, fontSize: 150, lineHeight: 1, color: "#EC5A92", WebkitTextStroke: "14px #FFFFFF", paintOrder: "stroke fill" }}>?</div>; })}</>;
// a surgeon and a hundred patients (each figure is 1%): the stones fly off 78 or 83 of them
const Hundred: React.FC<{ t: number; T: Tm; who: 0 | 1 }> = ({ t, T, who }) => {
  const q = who ? 1 : -1, t0 = who ? T.second : T.first, tf = who ? T.second + 0.35 : T.free - 0.1, tn = who ? T.p83 : T.p78, n = pc(ALL[who]), S = STUDY[who];
  // of the hundred: how many came with a large stone, and how many of those kept it (rounded from the table)
  const big = Math.round((100 * S.large[1]) / 350), keptBig = Math.round((100 * (S.large[1] - S.large[0])) / 350), free = (i: number) => i < n;
  const kind = (i: number): 0 | 1 => { if (!free(i)) return i - n < keptBig ? 1 : 0; const left = big - keptBig, r = Math.floor(((i + 1) * left) / n) - Math.floor((i * left) / n); return r > 0 ? 1 : 0; };
  const cam = shotAt(t, [{ at: 0, c: [q * 0.12, 1.12, 0], h: 2.7, yaw: q * 0.34, pitch: 0.08 }, { at: t0 - 0.2, dur: 3.2, c: [q * -0.05, 1.14, 0], h: 2.45, yaw: q * 0.12 }]), up = smooth((t - tn + 0.5) / 0.5);
  const list: Peg[] = Array.from({ length: 100 }, (_, i) => { const c = i % 10, r = Math.floor(i / 10), off = free(i) ? clamp01((t - tf - (i / n) * (tn - tf + 0.1)) / 0.45) : 0, joy = free(i) ? smooth((off - 0.2) / 0.4) : 0; return { p: [-q * (0.72 - 0.0) + (c - 4.5) * 0.168, 0.12 + r * 0.205 + 0.05 * joy * Math.abs(Math.sin(t * 7 + i * 1.3)), -0.35 - r * 0.09] as V3, c: joy > 0.5 ? TEAM[who] : off > 0 ? TEAM_L[who] : GOWN, id: i + who * 300, k: 0.4, up: joy * (0.8 + 0.2 * Math.sin(t * 9 + i)), st: kind(i), sk: 1 - off, sl: 1.1 * off, sad: !free(i), sq: kind(i) && off < 0.1 ? 0.88 : 1, yaw: q * 0.12, ...(joy ? wob(t, i, 0.7) : {}) }; });
  const at: V3 = [q * 0.72, 0, 0.35], yaw = -q * 0.2, grip: V3 = [q * 0.95, 1.5, 0.5], open: V3 = [q * 0.36, lerp(1.02, 1.22, up), 0.62];
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.3} floor={false} bg="#F6E2C6" {...SOFT}>
        <Corridor t={t}>
          <Built g={build(`si-ris${who}`, () => Array.from({ length: 10 }, (_, r) => ({ g: BX(1.86, 0.205 * (r + 1) - 0.09, 0.1), c: r % 2 ? "#7D90BC" : "#8A9CC6", at: [-q * 0.72, (0.205 * (r + 1) - 0.09) / 2, -0.35 - r * 0.09] as V3 })))} />
          <Pegs list={list} />
          <Doc who={who} at={at} yaw={yaw} pose={{ side: q * -0.03 * Math.sin(t * 3), arms: who ? [{ to: own(at, yaw, open), pole: [-0.5, -1, -0.3] }, { to: own(at, yaw, grip), pole: [1, -0.6, -0.3] }] : [{ to: own(at, yaw, grip), pole: [-1, -0.6, -0.3] }, { to: own(at, yaw, open), pole: [0.5, -1, -0.3] }], head: { yaw: -q * 0.25 * (1 - up), roll: 0.05 * Math.sin(t * 2.6) }, face: { smile: 0.9, brow: 0.4 + 0.5 * up, open: up > 0.5 ? 0.5 : 0, blush: 0.5 } }} eyes={{ yaw: -q * 0.5 * (1 - up), pitch: 0.06 }} hands={[{ i: who ? 0 : 1, dir: [-q * 0.8, 0.25, 0.6], up: [0, -1, 0.2], pose: "open" }, { i: who ? 1 : 0, dir: [0, 1, 0.1], up: [q, 0, 0.2], pose: "fist" }]} />
          <Sign at={[q * 0.88, 2.06, 0.42]} hand={[grip[0], grip[1] - 0.06, grip[2] + 0.03]} who={who} rot={-q * 0.05 + 0.05 * bump(t, tn, 0.6)} s={1.12 + 0.18 * bump(t, tn, 0.7)} />
        </Corridor>
      </Studio>
      <Two x={540 - q * 175} y={262} on={pop(t, tn - 0.05)} a="քարից ազատվել է" b={`100-ից ${n}-ը`} bg={TEAM_L[who]} />
    </>
  );
};
const HundredA: React.FC<ShotP> = (p) => <Hundred {...p} who={0} />, HundredB: React.FC<ShotP> = (p) => <Hundred {...p} who={1} />;

// ================================================================ the stadium and its podium
const GRASS = "#86BF67";
const lawn = () => build("si-lawn", () => Array.from({ length: 14 }, (_, i) => ({ g: BX(3, 0.1, 60), c: i % 2 ? GRASS : "#7BB55D", at: [(i - 6.5) * 3, -0.05, -8] as V3 })));
const bunting = () => build("si-bunt", () => { const o: Part[] = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 26; i++) { const u = i / 25, x = lerp(-7, 7, u), y = 4.35 + r * 0.55 - 0.7 * Math.sin(Math.PI * ((u * 3) % 1)); o.push({ g: new THREE.ConeGeometry(0.13, 0.3, 3).rotateX(Math.PI), c: [TEAM[0], "#FFD43B", TEAM[1], "#FFFFFF"][i % 4], at: [x, y - 0.14, -3.6 - r * 0.6], s: [1, 1, 0.2] }); } return o; });
const CALM = ["#BCCBE6", "#E3D3BC", "#C6D9C2", "#E3C9D2", "#CFC8E0", "#D5DBE4"];
const FANS = Array.from({ length: 9 * 34 }, (_, i) => i);
const Arena: React.FC<{ t: number; cheer?: number; children?: React.ReactNode }> = ({ t, cheer = 0.3, children }) => (
  <>
    <Sky /><Cloud at={[-4, 6.4, -14]} s={1.6} /><Cloud at={[3.6 + 0.1 * t % 3, 7.4, -15]} s={1.3} />
    <Built g={lawn()} />
    <Built g={build("si-tier", () => Array.from({ length: 10 }, (_, r) => ({ g: BX(30, 0.56 * (r + 1), 0.72), c: r % 2 ? "#A9B9DA" : "#97A9CE", at: [0, (0.56 * (r + 1)) / 2 - 0.1, -7 - r * 0.72] as V3 })))} />
    <Pegs stones={false} list={FANS.map((i) => { const r = Math.floor(i / 34), on = random(`fn${i}`) < cheer ? 1 : 0; return { p: [((i % 34) - 16.5) * 0.62 + (r % 2) * 0.3, 0.46 + r * 0.56 + 0.12 * on * Math.abs(Math.sin(t * 6 + i)), -7 - r * 0.72] as V3, c: pick(CALM, `fs${i}`), id: 900 + i, k: 1.45, up: on * (0.7 + 0.3 * Math.sin(t * 7 + i)) }; })} />
    <Built g={bunting()} />
    {children}
  </>
);
const STEP = [0.42, 0.78, 0.24], PX = [-0.98, 0, 0.98];
const Podium: React.FC = () => (
  <>
    {PX.map((x, i) => <group key={x} position={[x, 0, 0]}><RBox at={[0, STEP[i] / 2, 0]} size={[0.96, STEP[i], 0.95]} r={0.03} mat={clay(i < 2 ? TEAM[i] : "#B9BFCC", { rough: 0.6, coat: 0.2 })} /><RBox at={[0, STEP[i] - 0.02, 0]} size={[0.98, 0.05, 0.97]} r={0.02} mat={clay("#FFFDF6")} /></group>)}
    <Words at={[PX[0], 0.19, 0.48]} h={0.5} color="#FFFFFF">2</Words><Words at={[0, 0.36, 0.48]} h={0.7} color="#FFFFFF">1</Words><Words at={[PX[2], 0.11, 0.48]} h={0.32} color={INK}>3</Words>
  </>
);
type Act = { sad: number; proud: number; shrug: number; med: [number, number]; sheep: number; lookUp?: number; amaze?: number; say?: number };
// arms between two or more ways to hold them
const armsOf = (list: [number, V3, V3][], pole = 1): ToyPose["arms"] => { let l = list[0][1], r = list[0][2]; for (const [k, a, b] of list.slice(1)) { l = mix3(l, a, clamp01(k)); r = mix3(r, b, clamp01(k)); } return [{ to: l, pole: [-1, -0.5 * pole, -0.3] }, { to: r, pole: [1, -0.5 * pole, -0.3] }]; };
const HANG: [V3, V3] = [[-0.27, 0.87, 0.06], [0.27, 0.87, 0.06]], HIPS: [V3, V3] = [[-0.215, 0.95, 0.09], [0.215, 0.95, 0.09]], SHRUG: [V3, V3] = [[-0.44, 1.14, 0.2], [0.44, 1.14, 0.2]], YAY: [V3, V3] = [[-0.36, 1.68, 0.06], [0.36, 1.68, 0.06]];
const palmUp = (k: number): HandSpec[] => k > 0.5 ? [{ i: 0, dir: [-0.75, 0.15, 0.6], up: [0, -1, 0.15], pose: "open" }, { i: 1, dir: [0.75, 0.15, 0.6], up: [0, -1, 0.15], pose: "open" }] : [{ i: 0, dir: [-0.1, -1, 0.1], up: [-1, 0, 0.2], pose: "open" }, { i: 1, dir: [0.1, -1, 0.1], up: [1, 0, 0.2], pose: "open" }];
const Ceremony: React.FC<{ t: number; a: Act }> = ({ t, a }) => {
  const am = a.amaze ?? 0, br = 0.012 * Math.sin(t * 3), low = Math.max(a.sheep, a.shrug), cupY = lerp(1.76, 0.9, low), cupZ = lerp(0.1, 0.25, low);
  return (
    <>
      <Podium />
      <Doc who={0} t={t} medals={a.med} at={[PX[0], STEP[0] + 0.005, 0]} yaw={0.12 - 0.1 * a.proud} pose={{ hip: br - 0.02 * a.sad, lean: 0.12 * a.sad - 0.06 * a.proud, arms: armsOf([[1, ...HANG], [a.proud, ...HIPS], [a.shrug, ...SHRUG], [am, [-0.3, 1.3, 0.24], [0.3, 1.3, 0.24]]]), head: { pitch: 0.3 * a.sad - 0.1 * a.proud + (am ? 0.25 : 0), yaw: 0.45 * (a.lookUp ?? 0), roll: 0.05 * Math.sin(t * 2.2) }, face: { smile: lerp(lerp(0.3, -0.9, a.sad), 1, a.proud) * (1 - a.shrug) - 0.3 * a.shrug, brow: 0.3 + 0.7 * a.proud + am * 0.8, worry: a.sad + a.shrug, open: am > 0.5 ? 0.75 : 0, blush: 0.3 + 0.5 * a.proud } }}
        eyes={{ pitch: am ? -0.35 : -0.25 * a.sad + 0.25 * (a.lookUp ?? 0), yaw: 0.55 * (a.lookUp ?? 0), open: 1 - 0.35 * a.sad }} hands={a.proud > 0.5 && a.shrug < 0.5 ? [{ i: 0, dir: [0.7, -0.3, 0.6], up: [-0.6, 0.4, 0.4], pose: "fist" }, { i: 1, dir: [-0.7, -0.3, 0.6], up: [0.6, 0.4, 0.4], pose: "fist" }] : palmUp(Math.max(a.shrug, am))} />
      <Doc who={1} at={[0, STEP[1] + 0.005 + 0.05 * (1 - a.sheep) * (1 - a.shrug) * Math.abs(Math.sin(t * 5)), 0]} yaw={-0.05} pose={{ hip: br, arms: [{ to: [-0.13, lerp(cupY - 0.06, cupY - 0.02, a.sheep), cupZ], pole: [-1, -0.3, 0.1] }, { to: [0.13, lerp(cupY - 0.06, cupY - 0.02, a.sheep), cupZ], pole: [1, -0.3, 0.1] }], head: { pitch: 0.12 * a.sheep, yaw: -0.4 * a.sheep, roll: 0.06 * Math.sin(t * 2.7 + 1) }, face: { smile: lerp(1, -0.35, Math.max(a.sheep, a.shrug)), open: a.sheep + a.shrug < 0.3 ? 0.6 : 0, brow: 0.7, worry: 0.9 * Math.max(a.sheep, a.shrug), blush: 0.4 + 0.6 * a.sheep, sweat: a.sheep > 0.5 ? Math.max(0.001, t) : 0 } }}
        eyes={{ yaw: -0.55 * a.sheep, pitch: -0.12 * a.sheep }} hands={[{ i: 0, dir: [0.35, 1, 0.1], up: [-1, 0.2, -0.2], pose: "open" }, { i: 1, dir: [-0.35, 1, 0.1], up: [1, 0.2, -0.2], pose: "open" }]}><Cup at={[0, cupY, cupZ + 0.03]} s={lerp(0.95, 0.82, low)} /></Doc>
    </>
  );
};
// the two beaten stones on the third step
const Beaten: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => <><Rock kind={1} s={0.24} at={[PX[2] - 0.06, STEP[2], 0.05]} legs mood={b > 0.5 ? "scared" : "angry"} bandage arms={[[-0.9, -0.62, 0.55], [0.9, -0.62, 0.55]]} look={[-0.8, 0.5]} roll={0.03 * Math.sin(t * 3)} /><Rock kind={0} s={0.1} at={[PX[2] + 0.3, STEP[2], 0.3]} legs mood={a > 0.5 ? "scared" : "sad"} bandage look={[-0.8, 0.6]} roll={-0.06 * Math.sin(t * 4)} /></>;
const Twist: React.FC<ShotP> = ({ t, T }) => {
  const m1 = clamp01((t - T.smallW + 0.35) / 0.5), m2 = clamp01((t - T.largeW + 0.35) / 0.5), proud = smooth((t - T.largeW - 0.3) / 0.4), hear = smooth((t - T.better + 0.1) / 0.35);
  const sheep = smooth((t - T.but + 0.1) / 0.4), shr = smooth((t - T.thisIs + 0.1) / 0.35), am = hear * (1 - proud);
  const cam = t < T.better - 0.15 ? shotAt(t, [{ at: 0, c: [-0.1, 1.45, 0], h: 3.1, yaw: 0.3, pitch: -0.02 }, { at: T.twist.start, dur: 2.9, c: [-0.42, 1.5, 0], h: 2.6, yaw: 0.08 }])
    : t < T.each - 0.25 ? shotAt(t, [{ at: 0, c: [-0.96, 1.72, 0.1], h: 1.5, yaw: -0.24, pitch: 0.0 }, { at: T.better - 0.15, dur: 3.4, c: [-0.97, 1.66, 0.1], h: 1.22, yaw: 0.06 }])
      : t < T.thisIs - 0.2 ? shotAt(t, [{ at: 0, c: [-0.9, 1.5, 0], h: 2.1, yaw: -0.62, pitch: -0.02 }, { at: T.each - 0.25, dur: 1.4, c: [-0.8, 1.55, 0], h: 2.0, yaw: -0.5 }, { at: T.but - 0.15, dur: 0.9, c: [-0.3, 2.0, 0], h: 1.75, yaw: -0.36, pitch: -0.1 }, { at: T.but + 0.8, dur: 1.4, c: [-0.42, 1.95, 0], h: 2.0, yaw: -0.3, pitch: -0.1 }])
        : shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 3.35, yaw: 0.0, pitch: 0.02 }, { at: T.thisIs - 0.2, dur: 1.9, c: [0, 1.52, 0], h: 3.0, yaw: 0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={2.6} floor={false} bg="#CDE8F8" fog={[7, 26]} fogColor="#DCEFFB">
        <Arena t={t} cheer={t > T.thisIs ? 0 : 0.45}>
          <Ceremony t={t} a={{ sad: 1 - hear, proud: proud * (1 - shr), shrug: shr, med: [m1, m2], sheep: sheep * (1 - shr), lookUp: Math.max(1 - hear, sheep * (1 - shr)), amaze: am }} /><Beaten t={t} a={m1} b={m2} />
          <Confetti t={t} t0={T.twist.start - 1.6} box={[[-1.6, 0, -0.8], [1.6, 3.6, 0.9]]} />
        </Arena>
      </Studio>
      {t < T.better - 0.2 ? <><Tag p={[0.62, 2.42, 0]} view={cam} on={pop(t, T.twist.start + 0.15)} size={62} bg={TEAM_L[1]}>{pc(ALL[1])}%</Tag><Tag p={[PX[0] - 0.12, 2.56, 0]} view={cam} on={pop(t, T.twist.start + 0.3)} size={62} bg={TEAM_L[0]}>{pc(ALL[0])}%</Tag></> : null}
      {t > T.better && t < T.each - 0.25 ? <><Tag x={330} y={250} on={pop(t, T.smallW - 0.05)} size={50} bg={SIZE_L[0]}>փոքր քարեր ✓</Tag><Tag x={750} y={250} on={pop(t, T.largeW - 0.05)} size={50} bg={SIZE_L[1]}>մեծ քարեր ✓</Tag></> : null}
      <Tag x={540} y={236} on={t > T.each - 0.2 ? lab(t, T.each, T.but - 0.15) : 0} size={56} bg={TEAM_L[0]}>ամեն խմբում՝ ավելի լավը</Tag>
      <Tag x={540} y={236} on={lab(t, T.but + 0.1, T.thisIs - 0.35)} size={56} bg={TEAM_L[1]}>ընդհանուր՝ ավելի վատը</Tag>
      <Headline text="Սիմպսոնի|պարադոքս" on={ramp(t, T.thisIs + 0.1, 0.4) * (1 - ramp(t, T.study.start - 0.25, 0.2))} size={90} y={150} />
    </>
  );
};

// ================================================================ study: London, 1986
const CITY = () => build("si-city", () => {
  const o: Part[] = [{ g: BX(0.62, 3.3, 0.6), c: "#C9B48C", at: [1.5, 0.9, -5] }, { g: BX(0.76, 0.85, 0.74), c: "#D6C29A", at: [1.5, 2.7, -5] }, { g: BX(0.82, 0.08, 0.8), c: "#A98F62", at: [1.5, 3.15, -5] }, { g: new THREE.ConeGeometry(0.52, 0.95, 4).rotateY(Math.PI / 4), c: "#5F6B7C", at: [1.5, 3.66, -5] }, { g: BX(0.05, 0.4, 0.05), c: "#D9B65A", at: [1.5, 4.25, -5] }];
  for (let i = -2; i < 3; i++) o.push({ g: BX(0.05, 2.4, 0.04), c: "#A98F62", at: [1.5 + i * 0.12, 0.95, -4.69] });
  for (let i = 0; i < 11; i++) { const x = -4.7 + i * 0.95, h = 0.9 + 0.5 * random(`ct${i}`); if (Math.abs(x - 1.5) < 0.5) continue; o.push({ g: BX(0.92, h, 0.5), c: ["#B9A8B8", "#A7B0C2", "#C4B7AC"][i % 3], at: [x, h / 2 - 0.55, -4.6] }, { g: new THREE.ConeGeometry(0.62, 0.34, 4).rotateY(Math.PI / 4), c: "#6C7284", at: [x, h - 0.38, -4.6], s: [1, 1, 0.55] }); for (const [a, b] of [[-0.2, 0.3], [0.2, 0.3], [-0.2, -0.05], [0.2, -0.05]]) o.push({ g: BX(0.16, 0.2, 0.02), c: "#FFE7A8", at: [x + a, h - 0.9 + b, -4.34] }); }
  return o;
});
const Bus: React.FC<{ x: number }> = ({ x }) => <group position={[x, 0.02, -3.2]} scale={0.72}><RBox at={[0, 0.34, 0]} size={[1.5, 0.94, 0.4]} r={0.07} mat={gloss("#D7263D")} />{[0.52, 0.1].map((y) => [-0.54, -0.2, 0.14, 0.48].map((a) => <RBox key={`${y}${a}`} at={[a, y + 0.02, 0.2]} size={[0.28, 0.2, 0.02]} r={0.02} mat={clay("#DDEFF8", { emissive: "#DDEFF8", glow: 0.3 })} shadow={false} />))}{[-0.45, 0.45].map((a) => <mesh key={a} position={[a, -0.12, 0.17]} rotation={[Math.PI / 2, 0, 0]} material={clay("#2B2530")}><cylinderGeometry args={[0.13, 0.13, 0.08, 24]} /></mesh>)}</group>;
const Paper: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.02, 0.42, 0], h: 1.42, yaw: 0.3, pitch: 0.1 }, { at: T.study.start, dur: 3.9, c: [0.0, 0.4, 0], h: 1.16, yaw: 0.02, pitch: 0.06 }]), sip = smooth((t - T.british) / 0.5) * (1 - smooth((t - T.british - 1.4) / 0.4)), op = smooth((t - T.study.start - 0.1) / 0.6);
  const cup: V3 = [lerp(1.2, 0.55, sip), lerp(-0.4, -0.18, sip), lerp(0.75, 1.15, sip)], rd = Math.sin(t * 2.2);
  return (
    <>
      <Studio view={cam} at={[0, 0.3, 0]} area={1.5} floor={false} bg="#B9CDDD" ambient={0.78} shade={0.85} keyDir={[2.4, 4.2, 4.2]}>
        <Sky a="#9DB6CC" b="#DCE7EE" z={-12} y={2} s={34} /><group position={[0, -0.12, -2.3]} scale={0.5}><Built g={CITY()} /><mesh position={[1.5, 2.7, -4.62]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFDF2", { emissive: "#FFF6D0", glow: 0.5 })}><cylinderGeometry args={[0.29, 0.29, 0.03, 40]} /></mesh><Seg a={[1.5, 2.7, -4.59]} b={[1.5, 2.92, -4.59]} r={0.02} mat={clay(INK)} shadow={false} /><Seg a={[1.5, 2.7, -4.59]} b={[1.63, 2.64, -4.59]} r={0.025} mat={clay(INK)} shadow={false} /></group>
        <Bus x={lerp(3.2, -3.6, clamp01((t - T.british + 0.7) / 3.2))} />
        <Many geo={once("si-rain", () => new THREE.BoxGeometry(0.006, 0.17, 0.006))} mat={clay("#EAF4FB", { opacity: 0.65, emissive: "#EAF4FB", glow: 0.3 })} ms={Array.from({ length: 80 }, (_, i) => M4([(random(`rx${i}`) - 0.5) * 4, 2.6 - (((random(`ry${i}`) + t * 1.5) % 1) + 1) % 1 * 3.4, -1.4 - random(`rz${i}`) * 1.4], [0, 0, -0.12]))} shadow={false} />
        {/* the wall round the window, sill, curtains */}
        {([[-1.75, 0.6, 1.7, 3.6], [1.75, 0.6, 1.7, 3.6], [0, 1.95, 1.9, 1.3], [0, -0.35, 1.9, 0.9]] as const).map(([x, y, w, h], i) => <RBox key={i} at={[x, y, -0.95]} size={[w, h, 0.12]} r={0.01} mat={clay("#E2CFAE", { rough: 0.95 })} />)}
        {([[0, 1.3, 1.9, 0.07], [0, 0.13, 2.0, 0.09], [-0.92, 0.7, 0.07, 1.2], [0.92, 0.7, 0.07, 1.2], [0, 0.7, 0.045, 1.2], [0, 0.92, 1.8, 0.04]] as const).map(([x, y, w, h], i) => <RBox key={i} at={[x, y, -0.86]} size={[w, h, 0.09]} r={0.015} mat={clay("#FFFDF6")} />)}
        {[-1, 1].map((q) => <group key={q} position={[q * 1.02, 0.72, -0.78]}>{[0, 1, 2].map((i) => <Seg key={i} a={[q * i * 0.09, 0.68, 0]} b={[q * i * 0.09, -0.72, 0.02 * i]} r={0.055} mat={clay(i % 2 ? "#4C6C93" : "#5B7DA6", { rough: 0.95 })} />)}</group>)}
        <RBox at={[0, -0.04, 0]} size={[3.2, 0.08, 1.5]} r={0.02} mat={clay("#8B5A3A", { rough: 0.5, coat: 0.3 })} />
        {/* the journal on a stand */}
        <group position={[-0.33, 0.0, 0.02]} rotation={[0, 0.2, 0]}><RBox at={[0, 0.02, 0.05]} size={[0.5, 0.035, 0.18]} r={0.012} mat={clay("#6E4429")} />
          <group position={[0, 0.035, 0.06]} rotation={[-0.16, 0, 0]} scale={[1, lerp(0.6, 1, op), 1]}><RBox at={[0, 0.34, 0]} size={[0.5, 0.67, 0.03]} r={0.008} mat={clay("#FFFFFF", { rough: 0.7 })} />
            <mesh position={[0, 0.34, 0.017]} scale={[0.49, 0.66, 1]} geometry={once("si-pl", () => new THREE.PlaneGeometry(1, 1))} material={canvasMat("si-bmj", 490, 660, (g) => { g.fillStyle = "#1D4E89"; g.fillRect(0, 0, 490, 190); g.fillStyle = "#FFFFFF"; g.font = "900 150px NotoArm"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BMJ", 245, 100); g.fillStyle = "#1D4E89"; g.font = "900 104px NotoArm"; g.fillText("1986", 245, 270); g.fillStyle = "#B9C2CC"; for (let i = 0; i < 4; i++) g.fillRect(50, 352 + i * 34, i === 3 ? 230 : 390, 13); [[TEAM[0], 0.78], [TEAM[1], 0.83]].forEach(([c, k], i) => { g.fillStyle = c as string; g.fillRect(50, 512 + i * 56, 390 * (k as number), 38); }); })} /></group></group>
        <Rock kind={1} s={0.205} at={[0.36, 0, 0.06]} legs yaw={-0.35} mood={sip > 0.4 ? "sleepy" : "smug"} look={sip > 0.4 ? [0, 0] : [-1.2 + 0.25 * rd, 0.2]} roll={0.04 * rd} arms={[[-1.15, 0.05 + 0.05 * rd, 0.7], [cup[0] - 0.12, cup[1] - 0.05, cup[2]]]}>
          <Bowler /><group position={[cup[0] - 0.02, cup[1] - 0.05, cup[2] + 0.1]} rotation={[0, 0, 0.5 * sip]}><Lathe at={[0, 0, 0]} name="si-tea" pts={[[0, 0], [0.13, 0.01], [0.24, 0.14], [0.27, 0.3], [0.25, 0.3], [0.2, 0.15], [0, 0.05]]} mat={gloss("#FFFFFF", { side: THREE.DoubleSide })} /><mesh position={[0, 0.24, 0]} material={gloss("#A65A22")}><cylinderGeometry args={[0.235, 0.22, 0.01, 30]} /></mesh></group>
        </Rock>
        <Soft pts={vapour(t, 7, "tea", [0.36 + 0.2 * (1 - sip), 0.34, 0.3], [0.05, 0.02, 0.03], 0.22, 0.05, 0.75)} color="#FFFFFF" />
        <Rock kind={0} s={0.07} at={[-0.02, 0, 0.36]} legs yaw={-0.3} mood="happy" look={[-1, 0.9]} arms={[[-0.9, 0.35 + 0.2 * Math.sin(t * 7), 0.5], [1, -0.4, 0.4]]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.real - 0.05)} size={62} bg="#FFD43B">իրական թվեր</Tag>
    </>
  );
};
// the operation: the patient lies on the side, as in a real one on a kidney; a zip in the drape, or a hole for one tube
const Theatre: React.FC<ShotP & { who: 0 | 1 }> = ({ t, T, who }) => {
  const a = who ? T.hole : T.openOp, op = smooth((t - a + 0.55) / 0.7), out = smooth((t - a - (who ? 0.5 : 0.25)) / (who ? 0.9 : 0.8)), h = TEAM[who];
  const cam = who ? shotAt(t, [{ at: 0, c: [0.02, 1.3, 0], h: 1.7, yaw: 0.42, pitch: 0.2 }, { at: a - 0.3, dur: 2.2, c: [-0.06, 1.22, 0.1], h: 1.42, yaw: 0.12, pitch: 0.2 }]) : shotAt(t, [{ at: 0, c: [-0.02, 1.2, 0], h: 2.3, yaw: -0.36, pitch: 0.2 }, { at: T.removed - 0.2, dur: 3.2, c: [0, 1.32, 0], h: 1.85, yaw: -0.08, pitch: 0.18 }]);
  const X = 0.08, at: V3 = [X, 0, -0.52], rise = lerp(1.0, 1.62, out), hx = who ? 0.1 : 0.21, hold: V3 = who ? [X + 0.1, 1.36, -0.1] : [X, rise, -0.12];
  const handW = (q: number): V3 => who ? (q < 0 ? [X - 0.1, 1.4, -0.08] : [X + 0.13, 1.33 + 0.12 * out, 0.04]) : [X + q * hx * lerp(1.5, 1.05, out), lerp(1.24, hold[1] - 0.02, out), -0.1];
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2} floor={false} bg={TEAM_L[who]} {...SOFT}>
        <RBox at={[0, 1.6, -1.6]} size={[8, 4.4, 0.1]} mat={clay(hexMix(TEAM_L[who], h, 0.2), { rough: 0.8 })} /><RBox at={[0, -0.05, 5.75]} size={[8, 0.1, 16.5]} mat={clay(hexMix(TEAM_L[who], TEAM_D[who], 0.4), { rough: 0.7 })} />
        <Built g={build(`si-tl${who}`, () => Array.from({ length: 44 }, (_, i) => ({ g: BX(0.44, 0.44, 0.02, 0.01), c: i % 3 ? hexMix(TEAM_L[who], h, 0.1) : hexMix(TEAM_L[who], h, 0.3), at: [((i % 11) - 5) * 0.46, 0.4 + Math.floor(i / 11) * 0.46, -1.54] as V3 })))} />
        {/* the lamp, the monitor with a pulse, a drip */}
        <group position={[X - 0.1, 2.42, -0.35]}><Seg a={[0, 0, 0]} b={[0, 1.4, 0]} r={0.03} mat={metal()} /><mesh material={gloss("#F4F7FA")} castShadow><cylinderGeometry args={[0.42, 0.5, 0.1, 44]} /></mesh>{[0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} at={[0.29 * Math.cos(i * 1.047), -0.05, 0.29 * Math.sin(i * 1.047)]} r={[0.1, 0.025, 0.1]} mat={clay("#FFF7D8", { emissive: "#FFF0B0", glow: 1 })} shadow={false} />)}</group>
        <group position={[1.05, 1.5, -1.0]} rotation={[0, -0.3, 0]}><Seg a={[0, -1.5, 0]} b={[0, -0.2, 0]} r={0.025} mat={metal()} /><RBox at={[0, 0, 0]} size={[0.66, 0.46, 0.1]} r={0.03} mat={clay("#EFF2F6")} /><RBox at={[0, 0, 0.045]} size={[0.57, 0.37, 0.03]} r={0.012} mat={clay("#17263D")} /><Tube name="si-ecg" from={Math.max(0, ((t * 0.6) % 1.25) - 0.4)} to={Math.min(1, (t * 0.6) % 1.25)} pts={[[-0.26, 0, 0.065], [-0.14, 0, 0.065], [-0.11, 0.05, 0.065], [-0.08, 0, 0.065], [-0.05, -0.05, 0.065], [-0.02, 0.15, 0.065], [0.01, -0.09, 0.065], [0.04, 0, 0.065], [0.12, 0.04, 0.065], [0.16, 0, 0.065], [0.26, 0, 0.065]]} r={0.009} mat={clay("#6BE39A", { emissive: "#6BE39A", glow: 1 })} shadow={false} /></group>
        <group position={[-1.25, 0, -0.75]}><Seg a={[0, 0, 0]} b={[0, 1.95, 0]} r={0.016} mat={metal()} /><Seg a={[-0.14, 1.95, 0]} b={[0.14, 1.95, 0]} r={0.014} mat={metal()} /><RBox at={[0.12, 1.74, 0]} size={[0.18, 0.28, 0.06]} r={0.028} mat={clay("#BFE4FB", { opacity: 0.75, rough: 0.1, coat: 1 })} /></group>
        <RBox at={[0, 0.56, 0]} size={[2.35, 0.12, 0.72]} r={0.05} mat={clay("#FFFFFF")} /><RBox at={[0.1, 0.26, 0]} size={[0.5, 0.52, 0.42]} r={0.03} mat={metal("#AEB7C4")} /><RBox at={[-0.86, 0.66, 0]} size={[0.44, 0.13, 0.5]} r={0.06} mat={clay("#FFFFFF", { rough: 0.95 })} />
        <group position={[0.78, 0.86, 0]} rotation={[0, 0, Math.PI / 2]}><Man look={PATIENT} pose={{ head: { roll: -0.05, pitch: 0.05 * Math.sin(t * 2) }, arms: [{ swing: 0.9, out: 0.1, bend: 1.3 }, { swing: 0.1, out: 0.1, bend: 0.3 }], face: { smile: out > 0.6 ? 0.9 : -0.2, brow: 0.3, worry: out > 0.6 ? 0 : 0.8, blush: 0.5 } }} eyes={{ open: out > 0.6 ? 0.25 : 0.95, pitch: 0, yaw: 0.45 }} /></group>
        {/* the drape */}
        <RBox at={[0.36, 0.86, 0]} size={[1.42, 0.62, 0.68]} r={0.25} mat={clay(hexMix(h, "#FFFFFF", 0.1), { rough: 0.95 })} /><RBox at={[0.36, 0.72, 0]} size={[1.46, 0.4, 0.74]} r={0.12} mat={clay(h, { rough: 0.95 })} />
        {who === 0 ? <>
          <Ball at={[X, 1.155, 0.05]} r={[0.32, 0.03, 0.02 + 0.17 * op]} mat={clay("#8E2F3F", { rough: 0.6 })} />
          <Many geo={once("si-zip", () => new THREE.BoxGeometry(0.018, 0.03, 0.036))} mat={metal("#F2D27A", { rough: 0.3 })} ms={Array.from({ length: 50 }, (_, i) => { const q = i % 2 ? 1 : -1, x = (Math.floor(i / 2) - 12) / 12, w = (0.012 + 0.175 * op) * Math.sqrt(Math.max(0, 1 - x * x)) + 0.014; return M4([X + 0.33 * x, 1.17, 0.05 + q * w]); })} />
          <RBox at={[X + 0.36, 1.19, 0.05]} size={[0.07, 0.03, 0.06]} r={0.01} mat={metal("#F2D27A")} />
          <Rock kind={1} s={0.215} at={[X, lerp(1.0, hold[1], out), lerp(0.05, -0.02, out)]} mood={out > 0.35 ? "angry" : "scared"} look={[0.3, 0.4]} roll={0.16 * Math.sin(t * 11) * out} arms={out > 0.4 ? [[-1.2, 0.65 + 0.2 * Math.sin(t * 13), 0.4], [1.2, 0.65 - 0.2 * Math.sin(t * 13), 0.4]] : undefined} />
          {out > 0.5 ? [-1, 1].map((q) => <Seg key={q} a={[X + q * 0.07, hold[1] - 0.18, 0.02]} b={[X + q * 0.1 + 0.03 * Math.sin(t * 13 + q), hold[1] - 0.33, 0.05]} r={0.014} mat={gloss("#2B2530")} />) : null}
        </> : <>
          <mesh position={[X + 0.06, 1.165, 0.12]} rotation={[Math.PI / 2 + 0.28, 0, 0]} material={gloss("#FFFFFF")} castShadow><torusGeometry args={[0.05, 0.016, 12, 36]} /></mesh><Ball at={[X + 0.06, 1.16, 0.12]} r={[0.04, 0.012, 0.04]} mat={clay("#8E2F3F")} />
          <Seg a={[X + 0.06, 1.1, 0.13]} b={[X - 0.02, 1.52, -0.12]} r={0.017} mat={metal("#C9D2DC", { rough: 0.2 })} /><Seg a={[X - 0.02, 1.52, -0.12]} b={[X - 0.03, 1.57, -0.155]} r={0.033} mat={clay("#2B2530", { rough: 0.4 })} />
          {/* the wire that brings the pebble out through the hole */}
          <Seg a={[X + 0.12, 1.36 + 0.12 * out, 0.05]} b={[X + lerp(0.07, 0.15, out), lerp(1.12, 1.31, out), lerp(0.12, 0.2, out)]} r={0.006} mat={metal("#8F9AA8")} />
          <Rock kind={0} s={lerp(0.034, 0.066, out)} at={[X + lerp(0.065, 0.165, out), lerp(1.1, 1.25, out) + 0.01 * Math.sin(t * 9) * out, lerp(0.12, 0.24, out)]} mood="scared" roll={0.4 * Math.sin(t * 8) * out} look={[0, 0.6]} arms={out > 0.5 ? [[-1.1, 0.6, 0.4], [1.1, 0.6, 0.4]] : undefined} />
        </>}
        <Doc who={who} at={at} pose={{ lean: who ? 0.2 : 0.1, arms: [{ to: own(at, 0, handW(-1)), pole: [-1, -0.3, 0] }, { to: own(at, 0, handW(1)), pole: [1, -0.3, 0] }], head: { pitch: who ? 0.28 : lerp(0.42, 0.05, out), roll: who ? 0.12 : 0 }, face: { smile: 0.7 * out, brow: 0.6, open: !who && out > 0.6 ? 0.55 : 0 } }} eyes={who ? { pitch: -0.3, each: [1, 0.25] } : { pitch: lerp(-0.4, 0.05, out) }}
          hands={[{ i: 0, dir: who ? [0.6, 0.1, 0.8] : [0.5, 0.4, 1], up: who ? [-0.6, 0.6, 0] : [-1, 0.3, 0.2], pose: who ? "fist" : "open" }, { i: 1, dir: who ? [-0.5, -0.4, 0.8] : [-0.5, 0.4, 1], up: who ? [0.6, 0.6, 0.2] : [1, 0.3, 0.2], pose: who ? "fist" : "open" }]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, a - 0.15)} size={56} bg={TEAM_L[who]}>{who ? "մաշկի փոքր անցքով" : "բաց վիրահատություն"}</Tag>
    </>
  );
};
const OpenOp: React.FC<ShotP> = (p) => <Theatre {...p} who={0} />, HoleOp: React.FC<ShotP> = (p) => <Theatre {...p} who={1} />;
// a hospital, 4.2 wide, its door at x 0, the front at z 0
const hospital = (i: number) => build(`si-hosp${i}`, () => {
  const w = hexMix(TEAM_L[i], "#FFFFFF", 0.3), o: Part[] = [{ g: BX(4.2, 3.0, 1.6, 0.04), c: w, at: [0, 1.5, -0.8] }, { g: BX(4.34, 0.18, 1.72, 0.03), c: TEAM[i], at: [0, 3.02, -0.8] }, { g: BX(4.26, 0.3, 1.66, 0.02), c: TEAM_D[i], at: [0, 0.15, -0.8] },
    { g: BX(1.24, 1.62, 0.1), c: TEAM_D[i], at: [0, 0.8, 0] }, { g: BX(1.06, 1.5, 0.12), c: "#26304F", at: [0, 0.75, 0.0] }, { g: BX(1.6, 0.12, 0.7, 0.03), c: TEAM[i], at: [0, 1.7, 0.3] }, { g: BX(1.5, 0.1, 0.6), c: "#E7E1D6", at: [0, 0.05, 0.3] },
    { g: BX(1.7, 0.74, 0.1, 0.03), c: TEAM[i], at: [0, 2.28, 0.02] }, { g: BX(1.56, 0.6, 0.1, 0.02), c: "#FFFFFF", at: [0, 2.28, 0.045] }];
  for (const x of [-1.62, -1.05, 1.05, 1.62]) for (const y of [0.95, 2.2]) o.push({ g: BX(0.42, 0.62, 0.05, 0.01), c: "#FFFFFF", at: [x, y, 0.01] }, { g: BX(0.34, 0.54, 0.05), c: "#A9D8F2", at: [x, y, 0.022] }, { g: BX(0.03, 0.54, 0.05), c: "#FFFFFF", at: [x, y, 0.03] }, { g: BX(0.5, 0.06, 0.12), c: TEAM[i], at: [x, y - 0.35, 0.05] });
  o.push({ g: CY(0.36, 0.1, 40).clone().rotateX(Math.PI / 2), c: "#FFFFFF", at: [0, 3.5, -0.3] }, { g: BX(0.44, 0.14, 0.14), c: TEAM[i], at: [0, 3.5, -0.29] }, { g: BX(0.14, 0.44, 0.14), c: TEAM[i], at: [0, 3.5, -0.29] }, { g: BX(0.12, 0.3, 0.1), c: "#8C93AB", at: [0, 3.08, -0.3] });
  return o;
});
const DOORX = [-2.2, 2.2];
const Street: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 6.6, yaw: -0.16, pitch: 0.07, fov: 40 }, { at: T.eachM - 0.2, dur: 2.7, c: [0, 1.62, 0], h: 5.7, yaw: 0.05, pitch: 0.07, fov: 40 }]), n = Math.round(350 * smooth((t - T.eachM + 0.1) / (T.n350 - T.eachM + 0.5)));
  const list: Peg[] = ([0, 1] as const).flatMap((i) => Array.from({ length: 15 }, (_, k) => { const u = (((k / 15 + (t - T.eachM) * 0.115) % 1) + 1) % 1, z = lerp(5.4, 0.1, u), q = i ? 1 : -1, big = random(`sb${i}${k}`) < STUDY[i].large[1] / 350; return { p: [DOORX[i] + q * 0.9 * Math.pow(1 - u, 2) * 1.5 + 0.16 * Math.sin(k * 5), 0.02 + 0.05 * Math.abs(Math.sin(t * 9 + k * 2)), z] as V3, c: GOWN, id: k + i * 40, k: 1.3 * (1 - smooth((u - 0.95) / 0.05)), yaw: Math.PI + q * 0.3 * (1 - u) + 0.5 * Math.sin(k), st: big ? 1 as const : 0 as const, sq: big ? 0.86 : 1, ...wob(t, k, 1) }; }));
  return (
    <>
      <Studio view={cam} at={[0, 1.4, 1]} area={5} floor={false} bg="#CDE8F8" keyDir={[4, 9, 7]} {...SOFT}>
        <Sky z={-26} y={6} s={60} /><Cloud at={[-2.4 + 0.08 * (t - 30), 6.1, -8]} s={1.4} /><Cloud at={[2.8 + 0.06 * (t - 30), 6.9, -9]} s={1.2} />
        <RBox at={[0, -0.05, 0]} size={[30, 0.1, 24]} mat={clay("#D9CBB4", { rough: 0.95 })} /><RBox at={[0, -0.02, 4]} size={[30, 0.08, 2.2]} mat={clay("#8E93A6", { rough: 0.95 })} />{[-4, -2.4, -0.8, 0.8, 2.4, 4].map((x) => <RBox key={x} at={[x, 0.022, 4]} size={[0.8, 0.012, 0.12]} r={0.004} mat={clay("#FFFFFF")} shadow={false} />)}
        {([0, 1] as const).map((i) => <group key={i} position={[DOORX[i], 0, 0]}><Built g={hospital(i)} /><Words at={[0, 2.275, 0.1]} h={0.66} color={TEAM_D[i]}>{String(n)}</Words></group>)}
        <Tree at={[0, 0, 0.5]} s={0.95} /><Tree at={[-4.5, 0, 0.6]} s={1.2} c="#79B25F" /><Tree at={[4.5, 0, 0.7]} s={1.15} c="#79B25F" />
        <Pegs list={list} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.eachM)} size={46}>ամեն մեթոդով՝ 350 հիվանդ</Tag>
    </>
  );
};

// ================================================================ the stands: 350 people on each side, every figure one patient of the study
const COLS = 18, ROWS = 21;
type Cit = { arm: 0 | 1; id: number; size: 0 | 1; ok: boolean; a: [number, number]; b: [number, number]; rank: number };
const CREW: Cit[] = ([0, 1] as const).flatMap((arm) => {
  const { small, large } = STUDY[arm];
  const make = (size: 0 | 1, ok: boolean, n: number) => Array.from({ length: n }, (_, i) => ({ size, ok, key: random(`cr${arm}${size}${ok ? 1 : 0}${i}`) }));
  const mixed = [...make(0, true, small[0]), ...make(1, true, large[0])].sort((x, y) => x.key - y.key), rest = [...make(0, false, small[1] - small[0]), ...make(1, false, large[1] - large[0])].sort((x, y) => x.key - y.key);
  // after the split: large stones below, one empty row, small stones above; in each part those who kept the stone stand last
  const n = [0, 0], base = [Math.ceil(large[1] / COLS) + 1, 0], bad = [small[0], large[0]], m = [0, 0];
  return [...mixed, ...rest].map((p, i) => { const j = p.ok ? n[p.size]++ : bad[p.size] + m[p.size]++; return { arm, id: arm * 1000 + i, size: p.size, ok: p.ok, a: [Math.floor(i / COLS), i % COLS], b: [base[p.size] + Math.floor(j / COLS), j % COLS], rank: i } as Cit; });
});
const SX = 4.5, CW = 0.4, RH = 0.6, RD = 0.42;
const cell = (arm: number, r: number, c: number): V3 => [(arm ? 1 : -1) * SX + (c - (COLS - 1) / 2) * CW, 0.5 + r * RH, -r * RD];
const standGeo = (i: number) => build(`si-stand${i}`, () => {
  const x = (i ? 1 : -1) * SX, w = COLS * CW + 0.3, o: Part[] = Array.from({ length: ROWS }, (_, r) => ({ g: BX(w, 0.5 + r * RH, RD), c: r % 2 ? "#7D90BC" : "#8A9CC6", at: [x, (0.5 + r * RH) / 2, -r * RD] as V3 }));
  for (const q of [-1, 1]) for (let r = 0; r < ROWS; r++) o.push({ g: BX(0.14, 0.62 + r * RH, RD), c: TEAM[i], at: [x + q * (w / 2 + 0.07), (0.62 + r * RH) / 2, -r * RD] });
  o.push({ g: BX(w + 0.4, 0.9, 0.3), c: TEAM[i], at: [x, 0.5 + ROWS * RH + 0.35, -ROWS * RD] }, { g: BX(w + 0.5, 0.12, 0.34), c: "#FFFFFF", at: [x, 0.5 + ROWS * RH + 0.85, -ROWS * RD] }, { g: BX(w + 0.28, 0.42, 0.1), c: TEAM[i], at: [x, 0.2, RD / 2 + 0.06] });
  return o;
});
// after the split the steps show which part is whose: yellow under the small stones, pink under the large ones
const BAND = ["#FFDF8C", "#F0AD9F"];
const bandGeo = (arm: number) => build(`si-band${arm}`, () => {
  const { small, large } = STUDY[arm], nl = Math.ceil(large[1] / COLS), ns = Math.ceil(small[1] / COLS), w = COLS * CW + 0.28, o: Part[] = [];
  for (const [from, n, s] of [[0, nl, 1], [nl + 1, ns, 0]]) for (let r = from; r < from + n; r++) o.push({ g: BX(w, RH, 0.02), c: r % 2 ? BAND[s] : hexMix(BAND[s], "#FFFFFF", 0.2), at: [0, 0.5 + (r + 0.5) * RH, -r * RD - RD / 2 + 0.02] }, { g: BX(w, 0.02, RD), c: hexMix(BAND[s], "#FFFFFF", 0.3), at: [0, 0.505 + r * RH, -r * RD] });
  return o;
});
// when the stones fly off: from the word that says it until just after the number
const offFrom = (T: Tm) => [T.openFree - 0.2, T.n289 - 1.05], offTo = (T: Tm) => [T.n273 + 0.4, T.n289 + 0.3];
// who stands where, with or without the stone, at the time t
const crewAt = (t: number, T: Tm): Peg[] => {
  const t0 = offFrom(T), t1 = offTo(T), cheer = [bump(t, T.openFree, 5.5), bump(t, T.n289 - 0.7, 5)];
  const back = t > T.look - 0.3, dimK = back ? 0 : ramp(t, T.small.start - 0.1, 0.4), low = !back && t > T.large.start - 0.4;
  return CREW.map((c) => {
    const j = random(`cj${c.id}`), n = ALL[c.arm][0], inn = smooth((t - T.crowd.start + 0.95 - 1.7 * (c.rank / 350) - 0.25 * j) / 0.4), mv = smooth((t - T.divide - 0.05 - 0.95 * j) / 0.75);
    const off = c.ok ? clamp01((t - lerp(t0[c.arm], t1[c.arm], c.rank / n)) / 0.5) : 0, again = c.ok ? smooth((t - T.look - 0.35 - 0.75 * j) / 0.32) : 0, done = smooth((t - t1[c.arm]) / 0.3), A = cell(c.arm, ...c.a), B = cell(c.arm, ...c.b), joy = c.ok ? smooth((off - 0.2) / 0.4) * (1 - again) : 0;
    const dim = dimK * (low ? (c.size === 0 ? 1 : 0) : (c.size === 1 ? 1 : 0)), hopIn = (1 - inn) * 1.2;
    const own3 = back ? smooth((t - T.look - 0.2 - 0.7 * j) / 0.4) : 0, base = joy > 0.4 ? TEAM[c.arm] : c.ok || done < 0.5 ? GOWN : "#D5DAE4", col = own3 > 0.5 ? SIZE[c.size] : base, has = c.ok ? (back ? again : 1 - off) : 1, fly = back ? 2.6 * (1 - again) : 1.6 * off, hit = back ? bump(t, T.look + 0.6 + 0.75 * j, 0.3) : 0;
    return { p: [lerp(A[0], B[0], mv), lerp(A[1], B[1], mv) + 1.1 * Math.sin(Math.PI * mv) + hopIn + joy * (0.03 + 0.16 * cheer[c.arm]) * Math.abs(Math.sin(t * 7 + c.id)), lerp(A[2], B[2], mv) + 1.6 * Math.sin(Math.PI * mv)] as V3, c: dim > 0.5 ? hexMix(col, BAND[c.size], 0.7) : col, id: c.id, k: Math.max(0.001, inn), up: joy * (back ? 0 : 0.35 + 0.65 * Math.max(cheer[c.arm] > 0.05 ? 0.9 + 0.1 * Math.sin(t * 9 + c.id) : 0, 0)), st: c.size, sk: has < 0.02 ? 0.001 : has * (dim > 0.5 ? 0.85 : 1), sl: fly, sq: has > 0.7 && c.size ? 0.84 - 0.14 * hit : 1 - 0.1 * hit, sad: !joy, yaw: 0.12 * Math.sin(c.id) };
  });
};
const Stands: React.FC<{ t: number; T: Tm; signs?: number; children?: React.ReactNode }> = ({ t, T, signs = 0, children }) => {
  const list = useMemo(() => crewAt(t, T), [t, T]), sad = t > T.look;
  return (
    <>
      <Sky z={-46} y={14} s={120} /><Cloud at={[-7 + 0.12 * (t - 32), 16.6, -20]} s={2.6} /><Cloud at={[5 + 0.1 * (t - 32), 18, -21]} s={2.2} /><Cloud at={[0.5 + 0.1 * (t - 32), 14.6, -22]} s={1.6} />
      <Built g={lawn()} /><RBox at={[0, 0.0, 2.6]} size={[40, 0.05, 1.8]} r={0.01} mat={clay("#6FA3D8", { rough: 0.9 })} />{[2.0, 2.6, 3.2].map((z) => <RBox key={z} at={[0, 0.03, z]} size={[40, 0.012, 0.05]} r={0.004} mat={clay("#FFFFFF")} shadow={false} />)}
      <Built g={standGeo(0)} /><Built g={standGeo(1)} />{signs > 0.02 ? [0, 1].map((i) => <Built key={i} g={bandGeo(i)} at={[i ? SX : -SX, 0, 0]} scale={[clamp01(signs), 1, 1]} />) : null}
      <Built g={build("si-aisle", () => Array.from({ length: ROWS }, (_, r) => ({ g: BX(1.7, 0.36 + r * RH, RD), c: r % 2 ? "#DCE2EE" : "#C9D2E4", at: [0, (0.36 + r * RH) / 2, -r * RD] as V3 })))} />
      {[-1, 1].map((q) => <group key={q} position={[q * 9.1, 0, -9.4]}><Seg a={[0, 0, 0]} b={[0, 16.4, 0]} r={0.16} mat={metal("#C2CAD6")} /><RBox at={[0, 16.8, 0.1]} size={[2.1, 1.3, 0.25]} r={0.06} mat={clay("#5B6480")} />{[-0.6, 0, 0.6].map((x) => [-0.3, 0.3].map((y) => <Ball key={`${x}${y}`} at={[x, 16.8 + y, 0.26]} r={[0.22, 0.22, 0.06]} mat={clay("#FFF7D2", { emissive: "#FFF2B0", glow: 0.9 })} shadow={false} />))}</group>)}
      <Pegs list={list} />
      {/* the two stones show which part is theirs */}
      {signs > 0.02 ? <><Rock kind={0} s={0.56 * signs} at={[0, cell(0, 17, 0)[1] - 0.1, cell(0, 17, 0)[2] + 0.45]} legs mood={sad ? "happy" : t > T.s93 ? "scared" : "happy"} roll={0.09 * Math.sin(t * 4)} arms={[[-1.35, 0.35 + 0.2 * Math.sin(t * 6), 0.3], [1.35, 0.35 - 0.2 * Math.sin(t * 6), 0.3]]} /><Rock kind={1} s={0.86 * signs} at={[0, 0.9, 0.6]} legs mood={sad ? "smug" : t > T.l73 ? "scared" : "smug"} roll={0.05 * Math.sin(t * 3)} arms={[[-1.2, -0.05 + 0.15 * Math.sin(t * 5), 0.4], [1.2, -0.05 - 0.15 * Math.sin(t * 5), 0.4]]} /></> : null}
      {children}
    </>
  );
};
const BIG: Partial<StudioProps> = { at: [0, 6, -4], area: 11.5, keyDir: [7, 15, 17], floor: false, bg: "#CDE8F8", ambient: 0.82, shade: 0.8 };
const FULL = { c: [0, 6.75, -4] as V3, h: 15.7, yaw: 0, pitch: 0.1 };
const Crowd: React.FC<ShotP> = ({ t, T }) => {
  const second = t > T.sec - 0.35, arm = second ? 1 : 0, x = arm ? SX : -SX, a0 = offFrom(T)[arm], a1 = offTo(T)[arm];
  const cam = t < T.open - 0.25 ? shotAt(t, [{ at: 0, c: [-3.4, 2.2, 0], h: 4.0, yaw: -0.3, pitch: 0.06 }, { at: T.crowd.start, dur: 0.9, c: [-3.2, 2.4, 0], h: 4.4, yaw: -0.24, pitch: 0.06 }, { at: T.crowd.start + 0.6, dur: 1.7, ...FULL }])
    : shotAt(t, [{ at: 0, c: [x, 2.5, -1], h: 6.6, yaw: arm ? -0.22 : 0.22, pitch: 0.06 }, { at: a0 - 0.1, dur: a1 - a0 + 0.2, c: [x, 9.8, -6], h: 8.2, yaw: arm ? -0.1 : 0.1, pitch: 0.06 }, { at: a1 + 0.25, dur: 1.1, c: [x * 0.96, 7.2, -4.5], h: 13.6, yaw: 0 }]);
  const n = CREW.filter((c) => c.arm === arm && c.ok && t > lerp(a0, a1, c.rank / ALL[arm][0]) + 0.1).length;
  return (
    <>
      <Studio view={cam} {...BIG}><Stands t={t} T={T} /></Studio>
      {t < T.open - 0.25 ? <><Two x={315} y={245} on={pop(t, T.c350 - 0.05)} a="բաց վիրահատություն" b="350" bg={TEAM_L[0]} sa={32} /><Two x={775} y={245} on={pop(t, T.c350 + 0.2)} a="փոքր անցքով" b="350" bg={TEAM_L[1]} sa={32} /></> : (
        <Two x={540} y={245} on={pop(t, (arm ? T.sec : T.open) - 0.1)} a={arm ? "փոքր անցքով" : "բաց վիրահատություն"} b={`350-ից ${n}-ը`} bg={TEAM_L[arm]} sa={38} sb={76} />)}
    </>
  );
};
// the scoreboard in front of the stands, the two surgeons look up at it
const Board: React.FC<{ t: number; on: [number, number, number]; hot?: number; cam: ReturnType<typeof shotAt>; fa: Face; fb: Face; ea?: EyesP; eb?: EyesP; pa: ToyPose["arms"]; pb: ToyPose["arms"]; ha?: HandSpec[]; hb?: HandSpec[]; med?: [number, number]; hop?: [number, number]; conf?: number; children?: React.ReactNode }> = ({ t, on, hot, cam, fa, fb, ea, eb, pa, pb, ha, hb, med, hop = [0, 0], conf, children }) => (
  <Studio view={cam} at={[0, 1.6, 0]} area={3.6} floor={false} bg="#CDE8F8" fog={[8, 28]} fogColor="#DCEFFB" keyDir={[3.4, 7, 7]}>
    <Arena t={t} cheer={0.35}>
      <Score t={t} on={on} hot={hot} at={[0, 3.18, -1.2]} />{[-1.5, 1.5].map((x) => <Seg key={x} a={[x, 0, -1.3]} b={[x, 1.9, -1.3]} r={0.07} mat={metal("#C2CAD6")} />)}
      <Doc who={0} t={t} medals={med} at={[-1.32, hop[0] * 0.14 * Math.abs(Math.sin(t * 8)), 0.35]} yaw={0.3} pose={{ arms: pa, face: fa, head: { yaw: 0.1, pitch: -0.1, roll: 0.05 * Math.sin(t * 3) } }} eyes={{ yaw: 0.3, pitch: 0.3, ...ea }} hands={ha ?? palmUp(0)} />
      <Doc who={1} at={[1.32, hop[1] * 0.14 * Math.abs(Math.sin(t * 8)), 0.35]} yaw={-0.3} pose={{ arms: pb, face: fb, head: { yaw: -0.1, pitch: -0.1, roll: 0.05 * Math.sin(t * 2.6 + 1) } }} eyes={{ yaw: -0.3, pitch: 0.3, ...eb }} hands={hb ?? palmUp(0)} />
      {conf ? <Confetti t={t} t0={conf} box={[[-1.9, 0, -0.6], [1.9, 4.4, 1]]} /> : null}
      {children}
    </Arena>
  </Studio>
);
const FISTS: HandSpec[] = [{ i: 0, dir: [-0.1, 1, 0.1], up: [-1, 0.1, -0.2], pose: "fist" }, { i: 1, dir: [0.1, 1, 0.1], up: [1, 0.1, -0.2], pose: "fist" }];
const Looks: React.FC<ShotP> = ({ t, T }) => {
  const k = pop(t, T.seems - 0.1), cam = shotAt(t, [{ at: 0, c: [0.42, 2.15, 0.35], h: 3.3, yaw: 0.3, pitch: -0.1, fov: 50 }, { at: T.seems - 0.3, dur: 1.5, c: [0.38, 2.08, 0.35], h: 2.75, yaw: 0.14, pitch: -0.12, fov: 50 }]);
  return <Board t={t} on={[0, 0, k]} hot={2} cam={cam} fa={{ smile: -0.7, worry: 0.7, brow: 0.4 }} fb={{ smile: 1, open: 0.6, brow: 0.9, blush: 0.7 }} pa={armsOf([[1, ...HANG]])} pb={armsOf([[1, [-0.42, 1.5, 0.1], [0.42, 1.5, 0.1]]])} hb={FISTS} hop={[0, 1]} eb={{ pitch: 0.1, yaw: -0.1 }} conf={T.seems - 0.5} />;
};
const Split: React.FC<ShotP> = ({ t, T }) => {
  const s = pop(t, T.bySize - 0.1), cam = shotAt(t, [{ at: 0, ...FULL, h: 14.6 }, { at: T.split.start, dur: 3.6, ...FULL }]);
  return (
    <>
      <Studio view={cam} {...BIG}><Stands t={t} T={T} signs={s} /></Studio>
      <Tag x={540} y={228} on={lab(t, T.divide, T.bySize + 0.55)} size={58} bg="#FFD43B">ըստ քարի չափի</Tag>
      <Tag x={540} y={228} on={pop(t, T.bySize + 0.65)} size={48} bg={SIZE_L[0]}>փոքր քարեր</Tag><Tag x={540} y={1092} on={pop(t, T.bySize + 0.95)} size={48} bg={SIZE_L[1]}>մեծ քարեր</Tag>
    </>
  );
};
const Group: React.FC<ShotP & { size: 0 | 1 }> = ({ t, T, size }) => {
  const b0 = size ? T.vs + 0.1 : T.sB - 0.3, b = t > b0, arm = b ? 1 : 0, r = size ? STUDY[arm].large : STUDY[arm].small, tn = size ? (b ? T.l69 : T.l73) : (b ? T.s87 : T.s93), st = size ? T.large.start : T.small.start, bg = SIZE_L[size];
  const vA: V3 = size ? [-SX + 0.25, 5.2, -3] : [-SX + 0.35, 11.6, -7.6], vB: V3 = size ? [SX - 0.35, 2.5, -1] : [SX - 0.3, 9.4, -6];
  const cam = shotAt(t, [{ at: 0, c: size ? [-4.4, 8.0, -5] : [-3.9, 12.5, -8.3], h: size ? 3.5 : 3.0, yaw: size ? 0.34 : -0.26, pitch: 0.05 }, { at: st + 0.45, dur: 1.1, c: vA, h: size ? 10.6 : 8.4, yaw: 0.14, pitch: 0.06 }, { at: b0 - 0.1, dur: 1.0, c: vB, h: size ? 8.6 : 10.4, yaw: -0.14, pitch: 0.06 }]);
  return (
    <>
      <Studio view={cam} {...BIG}><Stands t={t} T={T} signs={1} /></Studio>
      <Tag x={size ? 270 : 280} y={236} on={pop(t, st)} size={46} bg={bg}>{size ? "մեծ քարեր" : "փոքր քարեր"}</Tag>
      <Two key={arm} x={690} y={236} on={pop(t, tn - 0.1)} a={`${r[1]}-ից ${r[0]}${r[0] % 10 === 2 ? "-ն" : "-ը"}`} b={`${pc(r)}%`} bg={TEAM[arm]} ink="#FFFFFF" sa={40} sb={88} />
    </>
  );
};
const Small: React.FC<ShotP> = (p) => <Group {...p} size={0} />, Large: React.FC<ShotP> = (p) => <Group {...p} size={1} />;
// after the small stones: the first round goes to the open operation
const Round1: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.small.end - 0.1, cam = shotAt(t, [{ at: 0, c: [-0.5, 2.3, 0.35], h: 3.4, yaw: -0.36, pitch: -0.12, fov: 50 }, { at: t0, dur: 1.6, c: [-0.52, 2.2, 0.35], h: 2.75, yaw: -0.22, pitch: -0.16, fov: 50 }]);
  return <Board t={t} on={[pop(t, t0 + 0.15), 0, 0]} hot={0} cam={cam} fa={{ smile: 1, open: 0.6, brow: 0.9, blush: 0.6 }} fb={{ smile: -0.4, brow: 0.5, worry: 0.5 }} pa={armsOf([[1, ...HANG], [smooth((t - t0 - 0.2) / 0.3), ...YAY]])} ha={t > t0 + 0.35 ? FISTS : undefined} pb={armsOf([[1, ...HANG]])} hop={[t > t0 + 0.4 ? 1 : 0, 0]} med={[clamp01((t - t0 - 0.2) / 0.5), 0]} />;
};
const AllRounds: React.FC<ShotP> = ({ t, T }) => {
  const tot = T.large.end + 0.35, k = pop(t, tot), amaze = smooth((t - tot - 0.05) / 0.25), win = 1 - amaze;
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 2.55, 0], h: 4.9, yaw: 0.28, pitch: 0.0 }, { at: T.lOpen - 0.2, dur: 3.2, c: [0, 2.52, 0], h: 4.6, yaw: 0.06 }, { at: tot - 0.05, dur: 0.5, c: [0, 2.42, 0], h: 4.25, yaw: -0.04 }]);
  return (
    <>
      <Board t={t} on={[1, pop(t, T.lOpen), k]} hot={t > tot ? 2 : t > T.both ? (Math.floor((t - T.both) / 0.45) % 2) : 1} cam={cam} med={[1, clamp01((t - T.lOpen - 0.1) / 0.5)]}
        fa={amaze > 0.5 ? { open: 0.9, brow: 1, worry: 0.8 } : { smile: 1, open: 0.4, brow: 0.8, blush: 0.6 }} fb={amaze > 0.5 ? { smile: 0.8, brow: 1, worry: 0.6, blush: 0.9 } : { smile: -0.9, worry: 0.9 }} pa={armsOf([[1, ...HIPS], [win * smooth((t - T.lOpen) / 0.3), ...YAY], [amaze, [-0.2, 1.52, 0.2], [0.2, 1.52, 0.2]]])} pb={armsOf([[1, ...HANG], [amaze, ...SHRUG]])}
        ha={amaze > 0.5 ? [{ i: 0, dir: [0.1, 1, 0.1], up: [-1, 0, 0.1], pose: "flat" }, { i: 1, dir: [-0.1, 1, 0.1], up: [1, 0, 0.1], pose: "flat" }] : FISTS} hb={palmUp(amaze)} hop={[win, 0]} ea={amaze > 0.5 ? { yaw: 0.2, pitch: 0.2 } : {}} eb={amaze > 0.5 ? { yaw: 0, pitch: -0.05 } : { pitch: -0.2 }} />
    </>
  );
};

// ================================================================ why: who got which treatment
const How: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.why.start + 0.1) / 0.35), cam = shotAt(t, [{ at: 0, c: [-0.1, 2.0, 0.1], h: 3.5, yaw: 0.2, pitch: -0.05 }, { at: T.why.start - 0.3, dur: 1.5, c: [-0.42, 1.86, 0.2], h: 2.5, yaw: -0.1, pitch: -0.06 }]);
  return (
    <>
      <Board t={t} on={[1, 1, 1]} hot={2} cam={cam} med={[1, 1]} fa={{ smile: -0.4, worry: 0.8, brow: 0.9, open: k > 0.5 && t < T.why.start + 0.7 ? 0.5 : 0 }} fb={{ smile: 0.4 }} pa={armsOf([[1, ...HIPS], [k, ...SHRUG]])} pb={armsOf([[1, ...HANG]])} ha={palmUp(k)} ea={{ yaw: -0.05, pitch: 0.05 }} />
      <Quests t={t} at={[[80, 830], [430, 800]]} t0={T.why.start} />
    </>
  );
};
// time runs back: everybody carries the stone again
const Rewind: React.FC<ShotP> = ({ t, T }) => {
  const sh = 0.09 * bump(t, T.look + 0.5, 1.2), cam = shotAt(t, [{ at: 0, ...FULL, h: 13.8, yaw: 0.12 }, { at: T.look - 0.2, dur: 2.4, ...FULL, h: 15.6 }]);
  cam.pos = [cam.pos[0] + sh * Math.sin(t * 60), cam.pos[1] + sh * Math.cos(t * 53), cam.pos[2]];
  return <><Studio view={cam} {...BIG}><Stands t={t} T={T} signs={1} /></Studio><Tag x={540} y={228} on={pop(t, T.look)} size={58} bg="#FFD43B">բուժումից առաջ</Tag></>;
};
// the square in front of the two hospitals: 343 people with large stones, then 357 with small ones, all of them, walk to the treatment they got
const PCOL = 20, PXC = 5.0;
type Goer = { arm: 0 | 1; size: 0 | 1; to: V3; from: V3; id: number; j: number };
const GOERS: Goer[] = (() => {
  const out: Goer[] = [];
  for (const size of [1, 0] as const) {
    const n = STUDY.map((s) => (size ? s.large[1] : s.small[1])), all: { arm: 0 | 1; k: number; key: number }[] = ([0, 1] as const).flatMap((arm) => Array.from({ length: n[arm] }, (_, k) => ({ arm, k, key: random(`go${size}${arm}${k}`) }))).sort((a, b) => a.key - b.key);
    all.forEach(({ arm, k }, i) => { const idx = (size ? 0 : STUDY[arm].large[1]) + k, r = Math.floor(idx / PCOL), c = idx % PCOL; out.push({ arm, size, id: 2000 * (size + 1) + i, j: random(`gj${size}${i}`), to: [(arm ? 1 : -1) * PXC + (arm ? 1 : -1) * (c - (PCOL - 1) / 2) * 0.42, 0, -0.5 + r * 0.5], from: [((i % 24) - 11.5) * 0.44, 0, 10.4 + Math.floor(i / 24) * 0.5] }); });
  }
  return out;
})();
const Square: React.FC<ShotP> = ({ t, T }) => {
  const late = t > T.little - 0.35, t0 = [T.little - 0.2, T.big - 0.1];
  const cam = late ? shotAt(t, [{ at: 0, c: [0.6, 0.4, 4.6], h: 14.5, yaw: 0.05, pitch: 0.62 }, { at: T.little - 0.3, dur: 3.0, c: [3.7, 0.9, 2.6], h: 12.0, yaw: -0.1, pitch: 0.62 }, { at: T.secW + 0.25, dur: 0.9, c: [0, 0.7, 3.2], h: 16.4, yaw: 0, pitch: 0.72 }]) : shotAt(t, [{ at: 0, c: [-0.6, 0.4, 4.6], h: 14.5, yaw: -0.05, pitch: 0.62 }, { at: T.big, dur: 3.2, c: [-3.7, 0.9, 2.6], h: 12.0, yaw: 0.1, pitch: 0.62 }]);
  const list: Peg[] = GOERS.map((g) => { const s0 = t0[g.size] + 0.1 + 0.9 * g.j, d = 1.7 + 0.35 * g.j, u = smooth((t - s0) / d), here = g.size === 1 ? t > T.big - 0.5 : late, mov = u > 0.01 && u < 0.99 ? 1 : 0, x = lerp(g.from[0], g.to[0], Math.pow(u, 0.85)), z = lerp(g.from[2], g.to[2], u); return { p: [x, 0.02 + 0.09 * mov * Math.abs(Math.sin(t * 11 + g.id)), z] as V3, c: SIZE[g.size], id: g.id, k: here ? 1.12 : 0.001, yaw: mov ? Math.PI * 0.86 * (g.arm ? -1 : 1) : 0.15 * Math.sin(g.id), st: g.size, sq: g.size ? 0.84 : 1, ...wob(t, g.id, mov) }; });
  const n1 = STUDY[0].large[1], N1 = n1 + STUDY[1].large[1], n0 = STUDY[1].small[1], N0 = n0 + STUDY[0].small[1];
  return (
    <>
      <Studio view={cam} at={[0, 0, 4]} area={13} keyDir={[7, 16, 12]} floor={false} bg="#CDE8F8" ambient={0.82} shade={0.8}>
        <RBox at={[0, -0.1, 2]} size={[60, 0.2, 60]} r={0.02} mat={clay("#E4D6BE", { rough: 0.95 })} /><RBox at={[-PXC, 0.0, 3.4]} size={[9.2, 0.06, 10.4]} r={0.03} mat={clay(TEAM_L[0], { rough: 0.95 })} /><RBox at={[PXC, 0.0, 3.4]} size={[9.2, 0.06, 10.4]} r={0.03} mat={clay(TEAM_L[1], { rough: 0.95 })} />
        {([0, 1] as const).map((i) => <group key={i} position={[i ? PXC : -PXC, 0, -2.2]} scale={1.75}><Built g={hospital(i)} /><group position={[0, 2.28, 0.1]}>{i ? <><mesh position={[0, 0, 0]} rotation={[0, 0, 0]} material={gloss(TEAM_D[1])}><torusGeometry args={[0.13, 0.035, 12, 36]} /></mesh><Seg a={[0.1, 0.1, 0.03]} b={[0.4, 0.26, 0.05]} r={0.025} mat={metal()} /></> : <><Seg a={[-0.48, 0, 0]} b={[0.48, 0, 0]} r={0.028} mat={gloss(TEAM_D[0])} />{[-0.36, -0.18, 0, 0.18, 0.36].map((x) => <Seg key={x} a={[x, -0.11, 0.01]} b={[x, 0.11, 0.01]} r={0.02} mat={gloss(TEAM_D[0])} />)}</>}</group></group>)}
        {[[-10.2, -1], [0, -3.4], [10.2, -1], [-10.6, 5], [10.6, 5]].map(([x, z], i) => <Tree key={i} at={[x, 0, z]} s={2} c={i % 2 ? "#79B25F" : "#5FA05A"} />)}
        <Pegs list={list} />
      </Studio>
      {late ? <Two x={540} y={236} on={pop(t, T.little)} a="փոքր քարերով հիվանդներ" b={`${N0}-ից ${n0}-ը`} bg={TEAM_L[1]} sa={40} sb={78} /> : <Two x={540} y={236} on={pop(t, T.big)} a="մեծ քարերով հիվանդներ" b={`${N1}-ից ${n1}-ը`} bg={TEAM_L[0]} sa={40} sb={78} />}
    </>
  );
};
// two rooms side by side, cut open like a doll's house
const Rooms: React.FC<{ a: string; b: string; fa: string; fb: string; hh?: number; children: React.ReactNode }> = ({ a, b, fa, fb, hh = 2.35, children }) => (
  <>
    {[[-0.96, a, fa], [0.96, b, fb]].map(([x, w, f]) => <group key={x as number} position={[x as number, 0, 0]}><RBox at={[0, hh / 2, -0.82]} size={[1.86, hh + 0.04, 0.08]} r={0.01} mat={clay(w as string, { rough: 0.95 })} /><RBox at={[0, -0.05, 0]} size={[1.86, 0.1, 1.7]} r={0.01} mat={clay(f as string, { rough: 0.85 })} /></group>)}
    {[-1.93, 0, 1.93].map((x) => <RBox key={x} at={[x, hh / 2 - 0.02, 0]} size={[0.08, hh + 0.12, 1.7]} r={0.02} mat={clay("#FFF9EC")} />)}<RBox at={[0, hh + 0.04, 0]} size={[3.96, 0.09, 1.74]} r={0.02} mat={clay("#FFF9EC")} /><RBox at={[0, -0.13, 0]} size={[3.96, 0.1, 1.76]} r={0.02} mat={clay("#C9A27A")} />
    {children}
  </>
);
const PILE: [number, number, number, number, Mood][] = [[-1.6, 0.27, 0.15, 0.27, "smug"], [-0.3, 0.27, 0.2, 0.27, "angry"], [-1.62, 0.79, 0.05, 0.26, "angry"], [-0.29, 0.78, 0.05, 0.255, "smug"], [-1.58, 1.29, -0.05, 0.25, "smug"], [-0.34, 1.29, -0.05, 0.255, "sleepy"], [-1.14, 1.98, -0.25, 0.29, "smug"], [-0.6, 1.93, -0.3, 0.26, "angry"], [-1.62, 1.8, -0.1, 0.25, "happy"], [-0.27, 1.8, -0.1, 0.23, "smug"], [-1.5, 2.34, -0.2, 0.28, "angry"], [-0.42, 2.38, -0.2, 0.28, "smug"], [-0.97, 2.5, -0.15, 0.27, "sleepy"]];
const Swamped: React.FC<ShotP> = ({ t, T }) => {
  const k = (i: number) => clamp01((t - T.fell + 0.35 - i * 0.11) / 0.32), cam = shotAt(t, [{ at: 0, c: [-0.62, 1.12, 0], h: 2.3, yaw: 0.2, pitch: 0.05 }, { at: T.fell - 0.2, dur: 2.7, c: [0, 1.42, 0], h: 3.35, yaw: -0.05, pitch: 0.05 }]), sway = 0.03 * Math.sin(t * 5);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.4} floor={false} bg="#F3E2C8" keyDir={[1.6, 3.4, 6.4]} {...SOFT}>
        <Rooms a={hexMix(TEAM_L[0], TEAM[0], 0.2)} b={TEAM_L[1]} fa={hexMix(TEAM_L[0], TEAM_D[0], 0.5)} fb={hexMix(TEAM_L[1], TEAM_D[1], 0.4)} hh={2.8}>
          {PILE.map(([x, y, z, s, m], i) => { const u = k(i), f = u * u; return <Rock key={i} kind={1} s={s * smooth(u * 3)} at={[x, lerp(Math.min(y + 0.6, 2.5), y, f) + 0.01 * Math.sin(t * 8 + i), z]} yaw={-(x + 0.95) * 0.7} roll={0.2 * (random(`pl${i}`) - 0.5) + 0.04 * Math.sin(t * 3 + i)} mood={m} look={[-(x + 0.95) * 1.4, y > 1.4 ? -1 : 0.6]} sq={1 - 0.1 * bump(t, T.fell - 0.03 + i * 0.11, 0.25)} />; })}
          <Doc who={0} t={t} at={[-0.95, 0, 0.36]} pose={{ hip: -0.05, side: sway, arms: [{ to: [-0.2, 1.42, 0.24], pole: [-1, -0.6, 0.2] }, { to: [0.2, 1.42, 0.24], pole: [1, -0.6, 0.2] }], head: { yaw: 0.25 * Math.sin(t * 3), pitch: 0.06 }, face: { open: 0.55, worry: 1.1, brow: 0.8, sweat: t } }} eyes={{ yaw: 0.5 * Math.sin(t * 3.4), pitch: 0.2 }} hands={[{ i: 0, dir: [0.15, 1, 0.1], up: [-1, 0, 0.2], pose: "flat" }, { i: 1, dir: [-0.15, 1, 0.1], up: [1, 0, 0.2], pose: "flat" }]} />
          {/* the other room: a deck chair, a drink, one pebble */}
          <group position={[0.62, 1.72, -0.76]}><RBox at={[0, 0, 0]} size={[0.74, 0.98, 0.03]} r={0.01} mat={clay("#FFFDF6")} /><RBox at={[0, 0.0, 0.012]} size={[0.66, 0.9, 0.02]} r={0.006} mat={clay("#8AD3EE")} shadow={false} /><RBox at={[0, -0.33, 0.02]} size={[0.66, 0.24, 0.016]} r={0.006} mat={clay("#F2D79A")} shadow={false} /><Tube name="si-palm" pts={[[-0.08, -0.34, 0.03], [-0.05, -0.1, 0.03], [0.03, 0.12, 0.03]]} r={0.022} mat={clay("#A9754A")} shadow={false} />{[0, 1, 2, 3, 4].map((i) => <Ball key={i} at={[0.03 + 0.11 * Math.cos(i * 0.78), 0.12 + 0.08 * Math.sin(i * 0.78) - 0.02 * Math.abs(i - 2), 0.035]} r={[0.12, 0.03, 0.01]} rot={[0, 0, i * 0.78 + (i < 2 ? -0.4 : i > 2 ? 0.4 : 0)]} mat={clay("#3F9A5B")} shadow={false} />)}</group>
          <group position={[1.45, 1.9, -0.77]}><RBox at={[0, 0, 0]} size={[0.6, 0.6, 0.02]} mat={clay("#A9DBF5", { emissive: "#A9DBF5", glow: 0.45 })} shadow={false} /><Ball at={[0.12, 0.1, 0.015]} r={[0.1, 0.1, 0.02]} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.7 })} shadow={false} />{[[0, 0.31, 0.7, 0.06], [0, -0.31, 0.74, 0.07], [-0.32, 0, 0.06, 0.66], [0.32, 0, 0.06, 0.66]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.03]} size={[w, h, 0.06]} r={0.01} mat={clay("#FFFDF6")} />)}</group>
          <group position={[0.92, 0, -0.02]} rotation={[0, -0.42, 0]}>
            <RBox at={[0, 0.42, 0.06]} rot={[-0.12, 0, 0]} size={[0.52, 0.05, 0.62]} r={0.02} mat={clay("#FFD43B", { rough: 0.9 })} /><RBox at={[0, 0.78, -0.42]} rot={[-0.62, 0, 0]} size={[0.52, 0.82, 0.05]} r={0.02} mat={clay("#FFD43B", { rough: 0.9 })} />{[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.28, 0.02, 0.36]} b={[q * 0.28, 1.1, -0.68]} r={0.022} mat={clay("#B98A5A")} /><Seg a={[q * 0.28, 0.02, -0.46]} b={[q * 0.28, 0.46, 0.36]} r={0.022} mat={clay("#B98A5A")} /></group>)}
            <Doc who={1} at={[0, 0, -0.08]} pose={{ hip: -0.32, lean: -0.6, feet: [{ p: [-0.1, 0.12, 0.6], pitch: -0.7 }, { p: [0.13, 0.18, 0.59], pitch: -0.8 }], arms: [{ to: [-0.3, 0.98, 0.16], pole: [-1, -0.7, 0] }, { to: [0.2, 1.26, -0.42], pole: [1, 0.2, 0.2] }], head: { pitch: 0.4, roll: 0.06 * Math.sin(t * 1.8) }, face: { smile: 1, brow: 0.2, blush: 0.5 } }} eyes={{ open: 0.1 }} hands={[{ i: 0, dir: [0.1, 0.5, 0.8], up: [-1, 0, 0], pose: "fist" }, null]}
              onHead={<group position={[0, 0.03, 0.2]}>{[-1, 1].map((q) => <Ball key={q} at={[q * 0.08, 0, 0.005]} r={[0.072, 0.056, 0.028]} rot={[0, q * 0.28, 0]} mat={gloss("#1F1B28")} />)}<Seg a={[-0.03, 0.012, 0.03]} b={[0.03, 0.012, 0.03]} r={0.009} mat={gloss("#1F1B28")} /></group>}>
              <group position={[-0.28, 1.08, 0.27]}><Lathe at={[0, 0, 0]} name="si-gls" pts={[[0, 0], [0.04, 0.0], [0.055, 0.14], [0.05, 0.14], [0.035, 0.02], [0, 0.02]]} mat={clay("#FFFFFF", { opacity: 0.5, rough: 0.05, coat: 1 })} /><mesh position={[0, 0.06, 0]} material={gloss("#FF9A3D")}><cylinderGeometry args={[0.046, 0.036, 0.1, 24]} /></mesh><Seg a={[0, 0.05, 0]} b={[0.05, 0.24, 0]} r={0.006} mat={clay("#EC5A92")} /><mesh position={[-0.02, 0.19, 0]} material={clay("#EC5A92")}><coneGeometry args={[0.07, 0.04, 12]} /></mesh></group>
            </Doc>
          </group>
          <group position={[1.62, 0, 0.4]}><mesh position={[0, 0.2, 0]} material={clay("#FFFDF6")} castShadow><cylinderGeometry args={[0.17, 0.15, 0.4, 32]} /></mesh><Rock kind={0} s={0.1} at={[0, 0.4, 0]} legs yaw={-0.4} mood="happy" roll={0.12 * Math.sin(t * 5)} arms={[[-1.2, 0.5 + 0.3 * Math.sin(t * 9), 0.3], [1.1, -0.4, 0.3]]} /></group>
        </Rooms>
      </Studio>
      <Tag p={[-0.96, 2.9, 0.8]} view={cam} dy={-52} on={pop(t, T.hardC - 0.1)} size={50} bg={SIZE_L[1]}>դժվար դեպքեր</Tag><Tag p={[0.96, 2.9, 0.8]} view={cam} dy={-52} on={pop(t, T.hardC + 0.45)} size={50} bg={SIZE_L[0]}>հեշտ դեպքեր</Tag>
    </>
  );
};
// a runner on the track, with a boulder on the back or a pebble on the palm
const Runner: React.FC<{ who: 0 | 1; x: number; z: number; ph: number; load: 0 | 1; t: number; win?: number; tired?: number; med?: [number, number] }> = ({ who, x, z, ph, load, t, win = 0, tired = 0, med }) => {
  const w = walk(ph, 1.15, 0.05, 0.2), a = Math.sin(ph * Math.PI * 2 + 0.6), big = load === 1;
  const armsR: ToyPose["arms"] = win > 0.5 ? armsOf([[1, ...YAY]]) : big ? [{ to: [-0.19, 1.2, 0.27], pole: [-1, -0.8, 0] }, { to: [0.19, 1.2, 0.27], pole: [1, -0.8, 0] }] : [{ swing: -0.9 * a, bend: 1.2, out: 0.16 }, { to: [0.34, 1.3, 0.22], pole: [1, -0.7, -0.2] }];
  return (
    <Doc who={who} t={t} medals={med} at={[x, 0, z]} yaw={Math.PI / 2 - 0.12} pose={{ ...w, hip: w.hip - (big ? 0.07 : 0), lean: big ? 0.4 : 0.14, arms: armsR, head: { pitch: big ? -0.28 : -0.05, yaw: 0.12, roll: 0.06 * Math.sin(ph * 6.28) }, face: big ? { open: 0.45 + 0.25 * tired, worry: 0.9, brow: 0.3, sweat: t * 1.3, blush: 1 } : { smile: 1, open: win > 0.4 ? 0.6 : 0, brow: 0.6, blush: 0.5 } }} eyes={{ yaw: 0.2, open: big ? 0.72 : 1 }} hands={big ? [{ i: 0, dir: [0.4, 0.8, -0.2], up: [-0.3, 0.2, 1], pose: "fist" }, { i: 1, dir: [-0.4, 0.8, -0.2], up: [0.3, 0.2, 1], pose: "fist" }] : win > 0.5 ? FISTS : [null, { i: 1, dir: [0.3, 0.3, 0.9], up: [0, -1, 0.2], pose: "open" }]}>
      {big ? <group position={[0, 1.33, -0.24]} rotation={[0.36, 0, 0]}><Rock kind={1} s={0.4} at={[0, 0.06 + 0.02 * Math.sin(ph * 12.5), -0.2]} mood="smug" roll={0.07 * Math.sin(ph * 6.28)} look={[0, 0.3]} pitch={-0.25} arms={[[-0.55, 0.3, 1.02], [0.55, 0.3, 1.02]]} /></group> : <Rock kind={0} s={0.085} at={win > 0.5 ? [0.4, 1.86, 0.06] : [0.37, 1.42 + 0.03 * Math.sin(ph * 12.5), 0.34]} mood="happy" roll={0.2 * Math.sin(ph * 6.28)} />}
    </Doc>
  );
};
const track = () => build("si-track", () => { const o: Part[] = [{ g: BX(40, 0.04, 3.6), c: "#6FA3D8", at: [0, 0.0, 0] }]; for (const z of [-1.75, -0.6, 0.6, 1.75]) o.push({ g: BX(40, 0.012, 0.05), c: "#FFFFFF", at: [0, 0.024, z] }); return o; });
const FINISH = 1.35;
const Finish: React.FC = () => <><Built g={build("si-fin", () => Array.from({ length: 36 }, (_, i) => ({ g: BX(0.1, 0.012, 0.3), c: ((i % 3) + Math.floor(i / 3)) % 2 ? "#FFFFFF" : "#2B2A3D", at: [FINISH + (i % 3) * 0.1, 0.028, -1.65 + Math.floor(i / 3) * 0.3] as V3 })))} /><Seg a={[FINISH + 0.1, 0, -2.0]} b={[FINISH + 0.1, 2.75, -2.0]} r={0.045} mat={clay("#FFFFFF")} /><Built g={build("si-fin2", () => Array.from({ length: 24 }, (_, i) => ({ g: BX(0.17, 0.17, 0.03), c: ((i % 4) + Math.floor(i / 4)) % 2 ? "#FFFFFF" : "#2B2A3D", at: [FINISH + 0.22 + Math.floor(i / 4) * 0.17, 2.12 + (i % 4) * 0.17, -2.0] as V3 })))} /></>;
const Race: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.so - 0.15, u = t - t0, hit = T.bad - 0.1, xB = lerp(-1.35, FINISH + 0.05, clamp01(u / (hit - t0))) + 0.5 * smooth((t - hit) / 0.8), xA = -1.95 + 0.98 * u, won = smooth((t - hit) / 0.2);
  const cam = shotAt(t, [{ at: 0, c: [-1.1, 1.12, 0], h: 2.7, yaw: 0.92, pitch: 0.05 }, { at: t0, dur: 2.0, c: [0.75, 1.16, 0], h: 3.0, yaw: 0.72 }]);
  return (
    <>
      <Studio view={cam} at={[0.2, 1, 0]} area={3.2} floor={false} bg="#CDE8F8" fog={[7, 26]} fogColor="#DCEFFB" keyDir={[5, 6.5, 4]}>
        <Arena t={t} cheer={0.8}><Built g={track()} /><Finish /><Runner who={1} x={xB} z={-0.62} ph={u * 1.55} load={0} t={t} win={won} /><Runner who={0} x={xA} z={0.62} ph={u * 1.1} load={1} t={t} tired={1} med={[1, 1]} /><Confetti t={t} t0={hit - 0.2} box={[[0.8, 0, -1.3], [2.4, 3, 0.2]]} n={60} /></Arena>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.so + 0.1)} size={58} bg={TEAM_L[1]}>{`ընդհանուր՝ ${pc(ALL[0])}% < ${pc(ALL[1])}%`}</Tag>
    </>
  );
};

// ================================================================ weighted: a see-saw balances at the mean of those who stand on it
// one figure is a quarter of the patients (263 and 270 of 350 are 75% and 77%); at the end the prop stands at the exact mean of all 350
const KX = 0.083, XP = (p: number) => (p - 81) * KX, PS = 0.5, PLANK = 0.62;
const FOLKS: ToyLook[] = [{ hair: "#2C2430", style: "short", skin: "#EDB98F" }, { hair: "#8A5A35", style: "bob" }, { hair: "#4A3428", style: "bald", skin: "#C98F66" }, { hair: "#D9B26A", style: "bun" }];
const Carrier: React.FC<{ size: 0 | 1; x: number; y: number; i: number; t: number; k: number }> = ({ size, x, y, i, t, k }) => k <= 0.01 ? null : (
  <Man at={[x, y + 1.5 * (1 - k) * (1 - k), 0]} scale={PS} yaw={0.15 * Math.sin(i * 3)} look={{ ...FOLKS[i], top: SIZE[size], legs: size ? "#6E2430" : "#C98217", logo: false }} pose={size ? { hip: -0.05 - 0.02 * Math.sin(t * 5 + i), arms: [{ to: [-0.3, 1.64, 0.1], pole: [-1, -0.2, 0.2] }, { to: [0.3, 1.64, 0.1], pole: [1, -0.2, 0.2] }], feet: [{ p: [-0.14, 0, 0] }, { p: [0.14, 0, 0.04] }], face: { smile: -0.6, worry: 0.8, brow: 0.2, blush: 0.9, sweat: t * 0.8 + i * 0.3 } } : { arms: [{ to: [-0.24, 0.93, 0.08], pole: [-1, -0.4, -0.3] }, { to: [0.36, 1.36 + 0.04 * Math.sin(t * 6 + i), 0.24], pole: [1, -0.6, -0.2] }], face: { smile: 1, brow: 0.5, blush: 0.5 } }}
    eyes={{ yaw: 0.3 * Math.sin(t * 1.7 + i * 2), pitch: size ? 0.15 : 0.05 }} hands={size ? [{ i: 0, dir: [0.2, 1, 0], up: [-1, 0.2, 0], pose: "open" }, { i: 1, dir: [-0.2, 1, 0], up: [1, 0.2, 0], pose: "open" }] : [null, { i: 1, dir: [0.4, 0.3, 0.8], up: [0, -1, 0.2], pose: "open" }]}>
    {size ? <Rock kind={1} s={0.35} at={[0, 2.08, 0.02]} mood={i % 2 ? "sleepy" : "smug"} roll={0.06 * Math.sin(t * 4 + i)} look={[0, -0.8]} /> : <Rock kind={0} s={0.12} at={[0.41, 1.53 + 0.04 * Math.sin(t * 6 + i), 0.36]} mood="happy" roll={0.15 * Math.sin(t * 5 + i)} />}
  </Man>
);
// who hops on when: [size, time]
const Saw: React.FC<{ who: 0 | 1; hops: [0 | 1, number][]; t: number; at?: V3 }> = ({ who, hops, t, at = [0, 0, 0] }) => {
  const R = [rate(STUDY[who].small), rate(STUDY[who].large)], ks = hops.map(([, h]) => smooth((t - h) / 0.4)), big = hops.filter(([s]) => s === 1).length, w = ks.reduce((a, k) => a + k, 0) || 1, full = smooth((t - hops[hops.length - 1][1] - 0.35) / 0.5);
  const lag = hops.map(([, h]) => smooth((t - h - 0.3) / 0.55)), lw = lag.reduce((a, k) => a + k, 0), m0 = lw > 0.01 ? hops.reduce((a, [s], i) => a + lag[i] * R[s], 0) / lw : (R[0] + R[1]) / 2, m = lerp(m0, rate(ALL[who]), full), fx = XP(m);
  const tilt = hops.reduce((a, [s, h]) => { const x = t - h - 0.32; return a + (x > 0 ? (R[s] < m ? 1 : -1) * 0.075 * Math.exp(-3.4 * x) * Math.cos(9 * x) : 0); }, 0) * (w > 1 ? 1 : 0.3);
  const cnt = [0, 0], spot = hops.map(([s]) => { const n = s === 1 ? big : hops.length - big, j = cnt[s]++; return XP(R[s]) + (n > 1 ? (j - (n - 1) / 2) * 0.36 : 0); });
  return (
    <group position={at}>
      <Built g={build(`si-prop${who}`, () => { const s = new THREE.Shape([new THREE.Vector2(-0.3, 0), new THREE.Vector2(0.3, 0), new THREE.Vector2(0.035, PLANK - 0.07), new THREE.Vector2(-0.035, PLANK - 0.07)]); return [{ g: new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 }).translate(0, 0, -0.21), c: TEAM[who] }]; })} at={[fx, 0.0, 0]} />
      <Words at={[fx, 0.17, 0.236]} h={0.26} max={0.5} color="#FFFFFF">{`${Math.round(m)}%`}</Words>
      <group position={[fx, PLANK - 0.05, 0]} rotation={[0, 0, tilt]}><group position={[-fx, 0, 0]}>
        <RBox at={[0, 0, 0]} size={[2.96, 0.08, 0.5]} r={0.03} mat={clay("#E8B66C", { rough: 0.6, coat: 0.2 })} /><RBox at={[0, -0.0, 0.252]} size={[2.9, 0.06, 0.012]} r={0.004} mat={clay("#FFF6DF")} shadow={false} />
        <Built g={build("si-tk", () => Array.from({ length: 35 }, (_, i) => ({ g: BX(0.01, i % 5 === 4 ? 0.05 : 0.028, 0.006), c: INK, at: [XP(64 + i), i % 5 === 4 ? 0 : 0.012, 0.262] as V3 })))} />
        {[0, 1].map((s) => <group key={s}><RBox at={[XP(R[s]), 0.0, 0.27]} size={[0.035, 0.1, 0.02]} r={0.006} mat={gloss(SIZE[s])} /></group>)}
        {hops.map(([s], i) => <Carrier key={i} size={s} x={spot[i]} y={0.04} i={i} t={t} k={ks[i]} />)}
      </group></group>
    </group>
  );
};
const Garden: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <>
    <Sky z={-26} y={6} s={60} /><Cloud at={[-2.2 + 0.07 * (t - 84), 4.3, -10]} s={1.1} /><Cloud at={[2.6 + 0.06 * (t - 84), 5.0, -11]} s={0.9} /><Built g={lawn()} />
    {([0, 1] as const).map((i) => <group key={i} position={[i ? 3.3 : -3.3, 0, -6.4]} scale={0.95}><Built g={hospital(i)} /></group>)}
    <Ball at={[0, -0.02, 0.1]} r={[2.1, 0.05, 1.1]} mat={clay("#EBCF96", { rough: 1 })} /><Tree at={[-2.3, 0, -2.4]} s={1.25} c="#79B25F" /><Tree at={[2.4, 0, -2.9]} s={1.5} /><Tree at={[0.1, 0, -5.2]} s={1.7} c="#6BAA5B" />
    <Built g={build("si-fence", () => Array.from({ length: 41 }, (_, i) => ({ g: BX(0.09, 0.5, 0.04, 0.01), c: "#FFFFFF", at: [(i - 20) * 0.22, 0.25, -3.4] as V3 })).concat([0.16, 0.38].map((y) => ({ g: BX(9.2, 0.05, 0.03), c: "#F2EEE4", at: [0, y, -3.43] as V3 }))))} />
    {children}
  </>
);
const SawShot: React.FC<ShotP> = ({ t, T }) => {
  const a: [0 | 1, number][] = [[1, T.weighted.start - 0.35], [0, T.weighted.start + 0.05], [1, T.groups + 0.15], [1, T.weigh + 0.15]], b: [0 | 1, number][] = [[1, T.wB - 0.3], [0, T.wB + 0.05], [0, T.wB + 0.75], [0, T.q2 - 0.3]];
  const isB = t > T.wB - 0.2, both = t > T.weighted.end + 0.05, R = STUDY[isB ? 1 : 0];
  const cam = both ? shotAt(t, [{ at: 0, c: [0, 1.62, -0.2], h: 4.2, yaw: 0.18, pitch: 0.1 }, { at: T.weighted.end + 0.05, dur: 1.9, c: [0, 1.6, -0.2], h: 3.9, yaw: 0, pitch: 0.08 }])
    : isB ? shotAt(t, [{ at: 0, c: [0.05, 0.98, 0], h: 3.0, yaw: 0.24, pitch: 0.08 }, { at: T.wB, dur: 1.8, c: [0.12, 0.98, 0], h: 2.75, yaw: 0.06 }, { at: T.q2 - 0.1, dur: 1.2, c: [0.12, 1.05, 0], h: 2.35, yaw: -0.12 }])
      : shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 3.1, yaw: -0.24, pitch: 0.08 }, { at: T.weighted.start, dur: 3.6, c: [0, 0.98, 0], h: 2.75, yaw: 0.02 }, { at: T.wA - 0.1, dur: 1.6, c: [-0.5, 1.12, 0], h: 1.95, yaw: 0.16 }]);
  const tg = (p: number, y: number, z: number) => ({ p: [XP(p), y, z] as V3, view: cam });
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={both ? 3 : 2.2} floor={false} bg="#CDE8F8" ambient={0.85} shade={0.8}>
        <Garden t={t}>{both ? <><Saw who={0} hops={a} t={t} at={[0, 0, 0.8]} /><RBox at={[0, 0.8, -1.35]} size={[3.9, 1.6, 0.95]} r={0.14} mat={clay("#6FAF5E", { rough: 1 })} />{Array.from({ length: 26 }, (_, i) => <Ball key={i} at={[-1.86 + (i % 13) * 0.31, i < 13 ? 0.5 : 1.15, -0.9]} r={[0.21, 0.24, 0.07]} mat={clay(i % 2 ? "#79B968" : "#67A657", { rough: 1 })} shadow={false} />)}<Saw who={1} hops={b} t={t} at={[0, 1.6, -1.35]} /></> : <Saw who={isB ? 1 : 0} hops={isB ? b : a} t={t} />}</Garden>
      </Studio>
      {both ? null : <><Tag {...tg(rate(R.large), PLANK - 0.1, 0.28)} dy={62} dx={isB ? -20 : -62} on={pop(t, isB ? T.wB : T.weighted.start)} size={44} bg={SIZE_L[1]}>{pc(R.large)}%</Tag><Tag {...tg(rate(R.small), PLANK - 0.1, 0.28)} dy={62} dx={isB ? 66 : 20} on={pop(t, isB ? T.wB + 0.2 : T.weighted.start + 0.3)} size={44} bg={SIZE_L[0]}>{pc(R.small)}%</Tag></>}
      <Tag x={540} y={236} on={lab(t, T.weigh - 0.05, T.wA - 0.3)} size={62} bg="#FFD43B">կշռավորված միջին</Tag>
      {!isB ? <Two x={540} y={240} on={lab(t, T.q1 - 0.1, T.wB - 0.45)} a="մեծ քարերով" b="հիվանդների 3/4-ը" bg={SIZE_L[1]} sa={42} sb={58} /> : both ? null : <Two x={540} y={240} on={pop(t, T.q2 - 0.1)} a="փոքր քարերով" b="հիվանդների 3/4-ը" bg={SIZE_L[0]} sa={42} sb={58} />}
      {both ? <Tag x={540} y={236} on={pop(t, T.weighted.end + 0.15)} size={54} bg="#FFD43B">կշռավորված միջին</Tag> : null}
    </>
  );
};

// ================================================================ Berkeley, 1973
const MANL: ToyLook = { top: MEN_C, legs: "#8A6A4A", hair: "#6B3A2E", style: "curly", logo: false, shoes: "#F4EFE6" }, WOML: ToyLook = { top: WOMEN_C, legs: "#4A5578", hair: "#3A2A24", style: "bob", logo: false, skin: "#EDB98F", shoes: "#F4EFE6" };
const campus = () => build("si-camp", () => {
  const st = "#F3E9D6", o: Part[] = [];
  // a hall with columns
  o.push({ g: BX(7.6, 3.0, 1.4), c: st, at: [-2.6, 1.7, -9.6] }, { g: BX(8, 0.3, 1.9), c: "#E4D8C0", at: [-2.6, 3.3, -9.4] }, { g: BX(8.2, 0.5, 2.2), c: "#E4D8C0", at: [-2.6, 0.15, -9.2] });
  const ped = new THREE.Shape([new THREE.Vector2(-4, 0), new THREE.Vector2(4, 0), new THREE.Vector2(0, 1.1)]); o.push({ g: new THREE.ExtrudeGeometry(ped, { depth: 1.7, bevelEnabled: false }), c: "#C9785A", at: [-2.6, 3.45, -10.3] });
  for (let i = 0; i < 8; i++) o.push({ g: CY(0.17, 2.75, 18, 0.15), c: "#FFFDF6", at: [-6.1 + i, 1.8, -8.6] });
  return o;
});
// the bell tower of the campus
const tower = () => build("si-tower", () => {
  const st = "#F3E9D6", o: Part[] = [{ g: BX(1.3, 7.2, 1.3, 0.03), c: st, at: [0, 3.6, 0] }, { g: BX(1.46, 0.2, 1.46), c: "#D9CBB0", at: [0, 6.0, 0] }, { g: BX(1.46, 0.16, 1.46), c: "#D9CBB0", at: [0, 7.25, 0] }, { g: new THREE.ConeGeometry(0.98, 1.7, 4).rotateY(Math.PI / 4), c: "#B9C2CC", at: [0, 8.15, 0] }];
  for (const x of [-0.42, -0.14, 0.14, 0.42]) o.push({ g: BX(0.07, 5.2, 0.04), c: "#D9CBB0", at: [x, 2.9, 0.66] });
  for (const x of [-0.36, 0, 0.36]) o.push({ g: BX(0.22, 0.86, 0.05), c: "#5F6B80", at: [x, 6.6, 0.66] });
  o.push({ g: new THREE.CylinderGeometry(0.36, 0.36, 0.06, 32).rotateX(Math.PI / 2), c: "#FFFFFF", at: [0, 5.5, 0.67] }, { g: BX(0.03, 0.26, 0.03), c: INK, at: [0, 5.6, 0.71] }, { g: BX(0.18, 0.03, 0.03), c: INK, at: [0.08, 5.5, 0.71] });
  return o;
});
const Campus: React.FC<{ t: number; tow?: number; children?: React.ReactNode }> = ({ t, tow = 1, children }) => (
  <>
    <Sky a="#6FC0F2" b="#E4F4FC" z={-34} y={7} s={80} /><Cloud at={[-3 + 0.08 * (t - 99), 7.4, -16]} s={1.6} />
    {[[-9, 0.4, -20, 8, 3.2], [0, 0, -23, 9, 3.8], [9, 0.2, -20, 7, 2.9]].map(([x, y, z, r, h], i) => <Ball key={i} at={[x, y, z]} r={[r, h, 3]} mat={clay(["#D8BD78", "#CDB26C", "#DFC587"][i], { rough: 1 })} shadow={false} />)}
    <RBox at={[0, -0.06, -6]} size={[60, 0.1, 50]} r={0.02} mat={clay("#93C267", { rough: 0.95 })} /><RBox at={[0.2, -0.02, -3]} size={[2.6, 0.07, 16]} r={0.02} mat={clay("#EBDCC0", { rough: 0.95 })} />
    <Built g={campus()} /><Built g={tower()} at={[lerp(1.7, 2.6, (tow - 0.6) / 0.4), 0, -11]} scale={tow} /><Tree at={[-3.6, 0, -4.6]} s={1.7} c="#6FA95B" /><Tree at={[4.3, 0, -6]} s={2.1} c="#5E9C56" /><Tree at={[3.0, 0, -3.6]} s={1.25} c="#83B561" />
    {children}
  </>
);
const Van: React.FC<{ x: number; z: number; t: number }> = ({ x, z, t }) => <group position={[x, 0.02 * Math.abs(Math.sin(t * 12)), z]}><RBox at={[0, 0.5, 0]} size={[2.0, 0.55, 0.9]} r={0.12} mat={gloss("#EE8A3C")} /><RBox at={[0.03, 0.98, 0]} size={[1.92, 0.55, 0.86]} r={0.16} mat={gloss("#FFF8E8")} />{[-0.68, -0.22, 0.24, 0.7].map((a) => <RBox key={a} at={[a, 1.0, 0.425]} size={[0.38, 0.28, 0.02]} r={0.05} mat={clay("#A9D8F2")} />)}{[-0.62, 0.62].map((a) => <group key={a}><mesh position={[a, 0.22, 0.4]} rotation={[Math.PI / 2, 0, 0]} material={clay("#2B2530")} castShadow><cylinderGeometry args={[0.22, 0.22, 0.14, 30]} /></mesh><mesh position={[a, 0.22, 0.475]} rotation={[Math.PI / 2, 0, 0]} material={metal()}><cylinderGeometry args={[0.11, 0.11, 0.02, 24]} /></mesh></group>)}{[0, 1, 2, 3, 4].map((i) => <Ball key={i} at={[0.09 * Math.cos(i * 1.257), 0.55 + 0.09 * Math.sin(i * 1.257), 0.455]} r={[0.055, 0.055, 0.012]} mat={clay("#FFFFFF")} shadow={false} />)}<Ball at={[0, 0.55, 0.465]} r={[0.045, 0.045, 0.014]} mat={clay("#FFD43B")} shadow={false} /></group>;
const Applicant: React.FC<{ look: ToyLook; at: V3; yaw?: number; ph: number; t: number; side: number; face: Face; eyes?: EyesP }> = ({ look, at, yaw, ph, side, face, eyes }) => {
  const w = walk(ph, 0.92), h = side > 0 ? 1 : 0, hold: V3 = [side * 0.12, 1.04, 0.22], free = w.arms[1 - h];
  const arms: ToyPose["arms"] = h ? [free, { to: hold, pole: [1, -0.8, -0.4] }] : [{ to: hold, pole: [-1, -0.8, -0.4] }, free];
  return <Man at={at} yaw={yaw} look={look} pose={{ ...w, arms, face }} eyes={eyes} hands={h ? [null, { i: 1, dir: [-0.9, 0.1, 0.4], up: [0.3, 0.2, 1], pose: "flat" }] : [{ i: 0, dir: [0.9, 0.1, 0.4], up: [-0.3, 0.2, 1], pose: "flat" }, null]}><RBox at={[side * 0.02, 1.08, 0.2]} rot={[-0.1, 0, -side * 0.12]} size={[0.3, 0.38, 0.045]} r={0.012} mat={clay("#FFD43B", { rough: 0.7 })} /><RBox at={[side * 0.02, 1.11, 0.226]} rot={[-0.1, 0, -side * 0.12]} size={[0.18, 0.1, 0.012]} r={0.004} mat={clay("#FFFFFF")} /></Man>;
};
const Arrive: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.berkeley.start, d = 0.62 * u, cam = shotAt(t, [{ at: 0, c: [0.1, 1.75, -0.6], h: 3.7, yaw: -0.16, pitch: 0.02 }, { at: T.berkeley.start, dur: 2.8, c: [0.05, 1.45, 0.4], h: 2.7, yaw: 0.05, pitch: 0.02 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={3} floor={false} bg="#BFE0F2" fog={[16, 80]} fogColor="#E4F4FC">
        <Campus t={t} tow={0.6}><Van x={lerp(4.4, -4.6, clamp01(u / 3.2))} z={-2.7} t={t} /><Applicant look={MANL} side={-1} at={[-0.46, 0, -1.1 + d]} yaw={0.08} ph={d / 0.92} t={t} face={{ smile: 0.9, brow: 0.4, blush: 0.4 }} eyes={{ yaw: 0.35 * Math.sin(t * 1.5) }} /><Applicant look={WOML} side={1} at={[0.46, 0, -1.0 + d]} yaw={-0.08} ph={d / 0.92 + 0.35} t={t} face={{ smile: 1, brow: 0.6, blush: 0.5 }} eyes={{ yaw: -0.35 * Math.sin(t * 1.3 + 1) }} /></Campus>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.bk - 0.05)} size={62} bg="#FFD43B">Բերքլի, 1973</Tag>
    </>
  );
};
// 100 men and 100 women on the steps, one figure is 1%; those who were admitted put the cap on
const HX = 2.4;
const steps = () => build("si-steps", () => Array.from({ length: 10 }, (_, r) => ({ g: BX(10.4, 0.3 + r * 0.56, 0.45), c: r % 2 ? "#D7C6A6" : "#E3D4B8", at: [0, (0.3 + r * 0.56) / 2, -r * 0.45] as V3 })));
const Class: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const mk = (g: 0 | 1): Peg[] => { const n = pc(g ? WOMEN : MEN), t0 = (g ? T.p30 : T.p45) - 0.55; return Array.from({ length: 100 }, (_, i) => { const r = Math.floor(i / 10), c = i % 10, k = i < n ? clamp01((t - t0 - (i / n) * 0.9) / 0.35) : 0, inn = smooth((t - T.six - 0.0 + 0.5 - 0.5 * random(`cl${g}${i}`) - (g ? 0.35 : 0)) / 0.35), done = t > t0 + 1.4; return { p: [(g ? HX : -HX) + (c - 4.5) * 0.43, 0.3 + r * 0.56 + 0.7 * (1 - inn) + 0.14 * k * (1 - ramp(t, t0 + 1.6, 1)) * Math.abs(Math.sin(t * 8 + i)), -r * 0.45] as V3, c: i < n || !done ? (g ? WOMEN_C : MEN_C) : g ? "#F0B7CC" : "#B4CBE8", id: 5000 + g * 200 + i, k: 1.02 * inn + 0.001, up: k * 0.95, hat: k, sad: i >= n && done, yaw: 0.1 * Math.sin(i) }; }); };
  return <><Pegs list={mk(0)} stones={false} hats /><Pegs list={mk(1)} stones={false} hats long /></>;
};
const Admitted: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 3.0, -1.5], h: 9.2, yaw: 0.24, pitch: 0.1 }, { at: T.six - 0.1, dur: 2.2, c: [-0.1, 2.9, -1.5], h: 8.6, yaw: 0.06, pitch: 0.1 }, { at: T.men - 0.2, dur: 1.2, c: [-1.9, 2.5, -1.5], h: 6.2, yaw: 0.1, pitch: 0.1 }, { at: T.women - 0.3, dur: 1.2, c: [1.9, 2.5, -1.5], h: 6.2, yaw: -0.1, pitch: 0.1 }, { at: T.p30 + 0.45, dur: 0.9, c: [0, 2.85, -1.5], h: 8.4, yaw: 0, pitch: 0.1 }]), w = t > T.women - 0.15;
  return (
    <>
      <Studio view={cam} at={[0, 2.6, -1.5]} area={6} floor={false} bg="#BFE0F2" keyDir={[5, 11, 11]} ambient={0.85} shade={0.8}><Campus t={t}><Built g={steps()} at={[0, 0, 0]} /><Class t={t} T={T} /></Campus></Studio>
      <Two x={305} y={245} on={pop(t, T.men - 0.1)} a="տղամարդիկ" b={`100-ից ${pc(MEN)}-ը`} bg="#C9DDF6" sa={38} sb={t > T.p45 - 0.1 ? 58 : 0.1} />
      <Two x={775} y={245} on={w ? pop(t, T.women - 0.1) : 0} a="կանայք" b={`100-ից ${pc(WOMEN)}-ը`} bg="#FBD0DF" sa={38} sb={t > T.p30 - 0.1 ? 58 : 0.1} />
    </>
  );
};
const Unfair: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.seemsB) / 0.4), cam = shotAt(t, [{ at: 0, c: [0.05, 1.42, 1.8], h: 1.9, yaw: 0.24, pitch: 0.0 }, { at: T.seemsB - 0.3, dur: 1.9, c: [0.08, 1.48, 1.8], h: 1.45, yaw: -0.04 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.4, 1]} area={3} floor={false} bg="#BFE0F2"><Campus t={t}><Built g={steps()} /><Class t={t} T={T} />
        <Man at={[0.05, 0, 1.9]} look={WOML} yaw={-0.1} pose={{ side: 0.04 * Math.sin(t * 3), arms: armsOf([[1, ...HIPS], [k, [-0.42, 1.2, 0.26], [0.215, 0.95, 0.09]]]), head: { roll: -0.12 * k, yaw: 0.1 * Math.sin(t * 7) * k }, face: { smile: -0.9, worry: -1, brow: -0.15, open: Math.sin(t * 11) > 0.1 ? 0.55 : 0.15, blush: 1 } }} eyes={{ yaw: 0.05, open: 0.82 }} hands={[{ i: 0, dir: [-0.7, 0.3, 0.7], up: [0, -1, 0.2], pose: "open" }, { i: 1, dir: [-0.7, -0.3, 0.6], up: [0.6, 0.4, 0.4], pose: "fist" }]} />
      </Campus></Studio>
      <Stamp x={540} y={250} on={smooth((t - T.disc + 0.1) / 0.25)} color="#D7263D" size={66} rot={-5}>խտրականությո՞ւն</Stamp>
    </>
  );
};
// six departments, two pillars each: as high as the share of those admitted
const Six: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.8, 1.5, 0], h: 5.0, yaw: 0.4, pitch: 0.08 }, { at: T.butB - 0.2, dur: 2.3, c: [0, 1.72, 0], h: 5.9, yaw: 0.06, pitch: 0.06 }, { at: T.wom + 0.3, dur: 2.2, c: [0, 1.7, 0], h: 5.7, yaw: -0.05 }]), HH = 3.2;
  const pegM: Peg[] = [], pegW: Peg[] = [], X = (i: number) => (i - 2.5) * 1.12;
  let wi = 0;
  const wins = DEPTS.map((d) => d[2] / d[3] > d[0] / d[1]), order = wins.map((w) => (w ? wi++ : -1));
  DEPTS.forEach((d, i) => { const g = smooth((t - T.butB + 0.25 - i * 0.09) / 0.5), k = wins[i] ? pop(t, T.four - 0.15 + 0.28 * order[i]) : pop(t, T.wom + 1.0), hop = 0.12 * clamp01(k) * Math.abs(Math.sin(t * 7 + i));
    pegM.push({ p: [X(i) - 0.235, 0.36 + HH * (d[0] / d[1]) * g + (wins[i] ? 0 : hop), 0.05], c: MEN_C, id: 6000 + i, k: 0.98, up: wins[i] ? 0 : clamp01(k), sad: wins[i] && k > 0.3 }); pegW.push({ p: [X(i) + 0.235, 0.36 + HH * (d[2] / d[3]) * g + (wins[i] ? hop : 0), 0.05], c: WOMEN_C, id: 6100 + i, k: 0.98, up: wins[i] ? clamp01(k) : 0, sad: !wins[i] && k > 0.3 }); });
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={4.4} floor={false} bg="#BFE0F2" keyDir={[4, 8, 8]}>
        <Campus t={t}>
          <RBox at={[0, 0.17, 0]} size={[7.0, 0.38, 0.8]} r={0.04} mat={clay("#2B3458", { rough: 0.6 })} />
          {DEPTS.map((d, i) => { const g = smooth((t - T.butB + 0.25 - i * 0.09) / 0.5); return <group key={i} position={[X(i), 0.36, 0]}>{([0, 1] as const).map((q) => { const r = d[q * 2] / d[q * 2 + 1], h = Math.max(0.02, HH * r * g), x = q ? 0.235 : -0.235; return <group key={q}><mesh position={[x, h / 2, 0]} scale={[1, h, 1]} geometry={BX(0.43, 1, 0.5)} material={clay(q ? WOMEN_C : MEN_C, { rough: 0.6, coat: 0.2 })} castShadow receiveShadow />{r > 0.2 && g > 0.9 ? <Words at={[x, h - 0.2, 0.254]} h={0.42} max={0.62} color="#FFFFFF">{`${Math.round(100 * r)}`}</Words> : null}</group>; })}
            <Words at={[0, -0.18, 0.41]} h={0.36} color="#FFFFFF">{String(i + 1)}</Words>
            {wins[i] ? <group position={[0.42, HH * (d[2] / d[3]) * g, -0.1]} scale={clamp01(pop(t, T.four - 0.15 + 0.28 * order[i])) + 0.001}><Seg a={[0, 0, 0]} b={[0, 0.95, 0]} r={0.018} mat={clay("#FFFDF6")} /><RBox at={[0.17, 0.8, 0]} rot={[0, 0.2 * Math.sin(t * 6 + i), 0]} size={[0.34, 0.24, 0.02]} r={0.008} mat={clay("#FFD43B")} /></group> : null}</group>; })}
          <Pegs list={pegM} stones={false} /><Pegs list={pegW} stones={false} long />
        </Campus>
      </Studio>
      <Tag x={330} y={238} on={pop(t, T.butB)} size={44} bg="#C9DDF6">տղամարդիկ, %</Tag><Tag x={735} y={238} on={pop(t, T.butB + 0.1)} size={44} bg="#FBD0DF">կանայք, %</Tag>
      <Tag x={540} y={345} on={pop(t, T.four - 0.05)} size={56} bg="#FFD43B">6-ից 4-ում՝ կանայք</Tag>
    </>
  );
};
// two gates, as wide as the share of applicants they let through (departments 1-2, 3-6); 100 men and 100 women walk to the one they applied to
const GW = 3.3, GXC = [-2.45, 2.45];
const wallG = () => build("si-gate", () => { const o: Part[] = []; [gateRate(EASY), gateRate(HARD)].forEach((r, i) => { const w = GW * r, side = (4.9 - w) / 2, c = "#EBD9B6"; for (const q of [-1, 1]) o.push({ g: BX(side, 2.7, 0.6), c, at: [GXC[i] + q * (w / 2 + side / 2), 1.35, 0] }, { g: BX(0.16, 1.8, 0.68), c: "#C9785A", at: [GXC[i] + q * (w / 2 + 0.08), 0.9, 0] }); o.push({ g: BX(w + 0.02, 0.9, 0.6), c, at: [GXC[i], 2.25, 0] }, { g: BX(w + 0.32, 0.14, 0.68), c: "#C9785A", at: [GXC[i], 1.82, 0] }); }); o.push({ g: BX(10.1, 0.22, 0.86, 0.03), c: "#C9785A", at: [0, 2.8, 0] }); return o; });
const Gates: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0.6], h: 9.6, yaw: 0.14, pitch: 0.3 }, { at: T.turned - 0.2, dur: 2.6, c: [0.4, 1.3, 1.6], h: 9.0, yaw: 0, pitch: 0.36 }, { at: T.where - 0.3, dur: 2.0, c: [1.75, 1.2, 1.6], h: 6.9, yaw: -0.12, pitch: 0.3 }]);
  const mk = (g: 0 | 1): Peg[] => { const nh = g ? HARD_W : HARD_M; return Array.from({ length: 100 }, (_, i) => { const hard = i < nh, k = hard ? i : i - nh, j = random(`gt${g}${i}`), u = smooth((t - (g ? T.turned + 0.5 : T.turned - 0.6) - 1.5 * j) / 1.5), cx = GXC[hard ? 1 : 0], n = hard ? 11 : 9, slot = (hard ? HARD_M * (1 - g) * 0 + (g ? 0 : HARD_W) : g ? 100 - HARD_M : 0) + k, r = Math.floor(slot / n), c = slot % n, jam = hard ? 1 - 0.35 * Math.exp(-r * 0.4) : 1, to: V3 = [cx + (c - (n - 1) / 2) * 0.4 * jam, 0, 0.95 + r * 0.4], from: V3 = [(g ? 1 : -1) * (1.2 + 4 * random(`gu${g}${i}`)), 0, 8.5 + 2.5 * j], mov = u > 0.01 && u < 0.985 ? 1 : 0, push = hard && !mov ? 0.03 * Math.sin(t * 9 + i * 2) : 0; return { p: [lerp(from[0], to[0], Math.pow(u, 0.8)) + push, 0.02 + 0.08 * mov * Math.abs(Math.sin(t * 11 + i)) + (hard && !mov ? 0.03 * Math.abs(Math.sin(t * 6 + i)) : 0), lerp(from[2], to[2], u)] as V3, c: g ? WOMEN_C : MEN_C, id: 7000 + 200 * g + i, k: 1.12, yaw: Math.PI - 0.15 * Math.sin(i), sad: hard, up: 0, ...wob(t, i, mov) }; }); };
  return (
    <>
      <Studio view={cam} at={[0, 1, 2]} area={6.5} floor={false} bg="#BFE0F2" keyDir={[5, 11, 9]}>
        <Campus t={t}><RBox at={[0, 0.0, 6.25]} size={[12, 0.06, 15.5]} r={0.02} mat={clay("#E6D6B6", { rough: 0.95 })} /><Built g={wallG()} />
          {[gateRate(EASY), gateRate(HARD)].map((r, i) => <group key={i} position={[GXC[i], 2.3, 0.32]}><RBox at={[0, 0, 0]} size={[1.5, 0.66, 0.06]} r={0.025} mat={clay("#2B3458")} /><Words at={[0, 0.0, 0.034]} h={0.62} color={i ? "#FF9C8F" : "#9DE3B4"}>{`${Math.round(100 * r)}%`}</Words></group>)}
          <Pegs list={mk(0)} stones={false} caps /><Pegs list={mk(1)} stones={false} long caps /></Campus>
      </Studio>
      <Two x={762} y={245} on={pop(t, T.often - 0.1)} a="կանայք" b={`100-ից ${HARD_W}-ը`} bg="#FBD0DF" sa={38} sb={58} /><Two x={318} y={245} on={pop(t, T.often + 0.35)} a="տղամարդիկ" b={`100-ից ${HARD_M}-ը`} bg="#C9DDF6" sa={38} sb={58} />
      <Tag x={540} y={1044} on={pop(t, T.where)} size={44} bg="#FFD43B">որտեղ ընդունվում էին քչերը</Tag>
    </>
  );
};

// ================================================================ the rule
const Which: React.FC<ShotP> = ({ t, T }) => {
  const g = Math.sin((t - T.rule.start) * 3.6) > 0 ? -1 : 1, cam = shotAt(t, [{ at: 0, c: [0, 1.98, 0.75], h: 2.55, yaw: -0.24, pitch: -0.1, fov: 50 }, { at: T.rule.start, dur: 2.2, c: [0, 2.14, 0.75], h: 2.75, yaw: 0.04, pitch: -0.12, fov: 50 }]);
  return (
    <>
      <Board t={t} on={[1, 1, 1]} hot={g < 0 ? 0 : 2} cam={cam} med={[1, 1]} fa={{ smile: 0.9, open: g < 0 ? 0.6 : 0, brow: 0.7 }} fb={{ smile: 0.9, open: g > 0 ? 0.6 : 0, brow: 0.7 }} pa={armsOf([[1, ...HANG], [1, [-0.215, 0.95, 0.09], [0.36, 1.68, 0.04]]])} pb={armsOf([[1, ...HANG], [1, [-0.36, 1.68, 0.04], [0.215, 0.95, 0.09]]])} ha={[{ i: 1, dir: [0.35, 1, 0], up: [0, 0, -1], pose: "open" }, { i: 0, dir: [0.7, -0.3, 0.6], up: [-0.6, 0.4, 0.4], pose: "fist" }]} hb={[{ i: 0, dir: [-0.35, 1, 0], up: [0, 0, -1], pose: "open" }, { i: 1, dir: [-0.7, -0.3, 0.6], up: [0.6, 0.4, 0.4], pose: "fist" }]}>
        <Sick t={t} at={[0, 0, 0.75]} gaze={[g, 0.9]} pose={{ arms: [{ to: [-0.26, 0.9, 0.12], pole: [-1, -0.5, -0.3] }, { to: [0.27, 1.7 + 0.015 * Math.sin(t * 14), 0.0], pole: [1, 0.1, 0.1] }], head: { yaw: g * 0.3, pitch: -0.12, roll: 0.1 }, face: { smile: -0.3, worry: 0.9, brow: 0.7, blush: 0.6 } }} eyes={{ yaw: g * 0.5, pitch: 0.3 }} hands={[null, { i: 1, dir: [-1, 0.45, -0.05], up: [0.45, 1, 0.1], pose: "open" }]} />
      </Board>
      
    </>
  );
};
// the size of the stone pulls two strings: which treatment one gets, and how it ends
const Puppets: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.here + 0.15) / 0.6), l = smooth((t - T.choice + 0.65) / 0.7), r = smooth((t - T.result - 0.05) / 0.6), cam = shotAt(t, [{ at: 0, c: [0, 1.62, 0], h: 3.5, yaw: 0.2, pitch: 0.03 }, { at: T.here - 0.1, dur: 2.4, c: [0, 1.56, 0], h: 3.2, yaw: 0 }, { at: T.result - 0.1, dur: 1.0, c: [0.08, 1.54, 0], h: 3.1, yaw: -0.08 }]);
  const px = lerp(-0.42, -0.86, l), pull = 0.03 * Math.sin(t * 6), hL: V3 = [-0.62 - 0.12 * l, 2.36 + pull + 0.1 * (1 - l), 0.58], hR: V3 = [0.66, 2.42 - 0.12 * r + pull, 0.58], sy = lerp(1.42, 1.02, r), R0 = STUDY[0], val = Math.round(lerp(rate(R0.small), rate(R0.large), r)), bs = 0.62, by = lerp(1.6, 2.72, up);
  const cross = (h: V3) => <><Seg a={[h[0] - 0.2, h[1], h[2]]} b={[h[0] + 0.2, h[1], h[2]]} r={0.024} mat={clay("#C98F55")} /><Seg a={[h[0], h[1], h[2] - 0.14]} b={[h[0], h[1], h[2] + 0.14]} r={0.024} mat={clay("#C98F55")} /></>;
  const str = clay("#5B5266");
  return (
    <>
      <Studio view={cam} at={[0, 1.4, 0]} area={2.6} floor={false} bg="#39406B" light={2.7} ambient={0.75} shade={0.85} keyDir={[1.6, 3.6, 6.4]}>
        <RBox at={[0, 1.8, -1.2]} size={[9, 5.4, 0.1]} mat={clay("#4A528A", { rough: 0.95 })} /><RBox at={[0, -0.05, 5.75]} size={[9, 0.1, 16.5]} mat={clay("#8B5A3A", { rough: 0.7 })} />
        {/* the little theatre */}
        <RBox at={[0, 0.3, 0]} size={[3.1, 0.6, 1.3]} r={0.04} mat={clay("#E0A948", { rough: 0.6, coat: 0.2 })} /><RBox at={[0, 0.62, 0]} size={[3.2, 0.06, 1.4]} r={0.02} mat={clay("#FFF3D6")} /><RBox at={[0, 1.35, -0.6]} size={[2.9, 1.5, 0.05]} r={0.01} mat={clay("#CFE6F3", { rough: 0.95 })} />
        {[-1, 1].map((q) => <group key={q}><RBox at={[q * 1.48, 1.35, 0.1]} size={[0.16, 1.5, 0.9]} r={0.03} mat={clay("#E0A948", { rough: 0.6, coat: 0.2 })} />{[0, 1, 2].map((i) => <Seg key={i} a={[q * (1.33 - i * 0.09), 2.05, 0.3 + 0.03 * (i % 2)]} b={[q * (1.36 - i * 0.05), 0.68, 0.3 + 0.03 * (i % 2)]} r={0.062} mat={clay(i % 2 ? "#33507E" : "#3F6196", { rough: 0.95 })} />)}</group>)}
        <RBox at={[0, 2.12, 0.02]} size={[3.12, 0.14, 0.8]} r={0.03} mat={clay("#E0A948", { rough: 0.6, coat: 0.2 })} />
        {/* the master behind it */}
        <Rock kind={1} s={bs} at={[0, by, -0.52]} mood="smug" roll={0.04 * Math.sin(t * 2.6)} look={[l > 0.05 && r < 0.3 ? -1 : r >= 0.3 ? 1 : 0, -0.9]} arms={[[(hL[0] + 0.02) / bs, (hL[1] - by + 0.03) / bs, (hL[2] + 0.5) / bs], [(hR[0] - 0.02) / bs, (hR[1] - by + 0.03) / bs, (hR[2] + 0.5) / bs]]} />
        {cross(hL)}{cross(hR)}
        {/* left: the puppet of a patient between two doors */}
        {([0, 1] as const).map((i) => <group key={i} position={[i ? -0.24 : -1.02, 0.65, -0.42]}><RBox at={[0, 0.42, 0]} size={[0.42, 0.84, 0.06]} r={0.02} mat={clay(TEAM[i], { rough: 0.6, emissive: TEAM[i], glow: i ? 0 : 0.5 * r1(l) })} /><RBox at={[0, 0.4, 0.02]} size={[0.32, 0.72, 0.05]} r={0.015} mat={clay(i ? "#2B2A45" : l > 0.6 ? "#FFF1B8" : "#1F3E3A", { emissive: "#FFE9A0", glow: i ? 0 : l > 0.6 ? 0.5 : 0 })} /></group>)}
        <group position={[px, 0.66 + 0.05 * Math.abs(Math.sin(t * 8)) * (l < 1 ? 1 : 0.3), 0.12]} rotation={[0, 0, 0.12 * Math.sin(t * 5)]}><Man scale={0.5} look={PATIENT} yaw={-0.4 * l} pose={{ hip: -0.02, arms: [{ to: [-0.34, 1.5, 0.12], pole: [-1, -0.6, 0] }, { to: [0.34, 1.48, 0.12], pole: [1, -0.6, 0] }], feet: [{ p: [-0.12, 0.03, 0.05] }, { p: [0.12, 0.05 + 0.06 * Math.sin(t * 8), -0.02] }], face: { open: 0.5, worry: 0.8, brow: 0.8, blush: 0.6 } }} eyes={{ yaw: -0.4 * l, pitch: 0.2 }}><GownSkirt /></Man></group>
        {[[-0.17, 1.5], [0.17, 1.49], [0, 1.6]].map(([dx, y], i) => <Seg key={i} a={[hL[0] + dx * 1.0, hL[1], hL[2]]} b={[px + dx, i < 2 ? 0.66 + y * 0.5 + 0.02 : 1.52, 0.16]} r={0.006} mat={str} shadow={false} />)}
        {/* right: the result on two strings, it drops from the rate for small stones to the rate for large ones */}
        <group position={[0.68, sy, 0.16]} rotation={[0, 0, 0.05 * Math.sin(t * 4)]}><RBox at={[0, 0, 0]} size={[0.74, 0.46, 0.07]} r={0.03} mat={clay(TEAM[0], { rough: 0.5, coat: 0.3 })} /><RBox at={[0, 0, 0.012]} size={[0.66, 0.38, 0.07]} r={0.025} mat={clay("#FFFFFF")} /><Words at={[0, 0, 0.05]} h={0.42} max={0.62} color={TEAM_D[0]}>{`${val}%`}</Words></group>
        {[-0.26, 0.26].map((dx) => <Seg key={dx} a={[hR[0] + dx * 0.7, hR[1], hR[2]]} b={[0.68 + dx, sy + 0.22, 0.17]} r={0.006} mat={str} shadow={false} />)}
      </Studio>
      <Tag x={540} y={228} on={pop(t, T.here + 0.35)} size={58} bg={SIZE_L[1]}>քարի չափը</Tag>
      <Two x={330} y={1010} on={pop(t, T.choice - 0.45)} a="բուժման" b="ընտրություն" sa={42} sb={42} /><Tag x={740} y={1010} on={pop(t, T.result - 0.05)} size={46}>արդյունք</Tag>
    </>
  );
};
// two blenders: what goes into each total
const Blender: React.FC<{ at: V3; who: 0 | 1; t: number; k: number }> = ({ at, who, t, k }) => {
  const S = STUDY[who], nb = Math.round((20 * S.large[1]) / 350), ns = 20 - nb, sp = 1 + 5 * k, items = (n: number, kind: 0 | 1) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + t * sp * (0.7 + 0.3 * random(`bl${who}${kind}${i}`)), r = (kind ? 0.13 : 0.15) * Math.sqrt(0.25 + 0.75 * random(`br${who}${kind}${i}`)), y = 0.1 + (0.52 * (i + 0.5)) / n + 0.05 * k * Math.sin(t * 9 + i * 2), b = kind ? 0.074 : 0.034; return M4([r * Math.cos(a) * (0.8 + 0.35 * y), y, r * Math.sin(a) * (0.8 + 0.35 * y)], [t * 4 * k + i, i * 2, t * 3 * k], b); });
  const sh = 0.012 * k * Math.sin(t * 47 + who);
  return (
    <group position={[at[0] + sh, at[1], at[2]]}>
      <Lathe at={[0, 0, 0]} name="si-base" pts={[[0, 0], [0.27, 0], [0.28, 0.06], [0.22, 0.3], [0.2, 0.34], [0, 0.34]]} mat={gloss(TEAM[who])} /><RBox at={[0, 0.15, 0.245]} rot={[-0.2, 0, 0]} size={[0.32, 0.16, 0.05]} r={0.02} mat={clay("#1F2540")} /><Words at={[0, 0.152, 0.275]} rot={[-0.2, 0, 0]} h={0.17} max={0.3} color="#FFE27A">{`${pc(ALL[who])}%`}</Words>
      <group position={[0, 0.35, 0]}><Many geo={rockGeo(1, false)} mat={clay(SIZE[1], { rough: 0.7 })} ms={items(nb, 1)} /><Many geo={rockGeo(0, false)} mat={clay(SIZE[0], { rough: 0.7 })} ms={items(ns, 0)} />
        <Lathe at={[0, 0, 0]} name="si-jar" pts={[[0, 0.02], [0.18, 0.02], [0.2, 0.06], [0.29, 0.74], [0.3, 0.78], [0.275, 0.78], [0.18, 0.08], [0, 0.05]]} mat={clay("#DDF1FA", { opacity: 0.15, rough: 0.04, coat: 1, env: 1.2 })} /><Lathe at={[0, 0.76, 0]} name="si-lid" pts={[[0, 0], [0.31, 0], [0.3, 0.07], [0.12, 0.09], [0.1, 0.17], [0, 0.18]]} mat={gloss("#2F3557")} /><Tube name="si-hdl" pts={[[0.25, 0.62, 0], [0.42, 0.6, 0], [0.42, 0.24, 0], [0.22, 0.2, 0]]} r={0.028} mat={gloss("#2F3557")} /></group>
    </group>
  );
};
const Mixing: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.mixes + 0.1) / 0.4), cam = shotAt(t, [{ at: 0, c: [0, 0.68, 0], h: 2.35, yaw: -0.26, pitch: 0.1 }, { at: T.mixS - 0.2, dur: 3.6, c: [0, 0.7, 0], h: 2.0, yaw: 0.08 }]), sh = 0.01 * k * Math.sin(t * 50);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={1.8} floor={false} bg="#F3E3C6" {...SOFT}>
        <RBox at={[0, 1.2, -0.85]} size={[6, 3.4, 0.08]} mat={clay("#F6E7CC", { rough: 0.9 })} /><Built g={build("si-kt", () => Array.from({ length: 78 }, (_, i) => ({ g: BX(0.29, 0.29, 0.02, 0.01), c: (i * 7) % 5 === 0 ? "#F4B8A0" : i % 2 ? "#FFF6E2" : "#FBE8C8", at: [((i % 13) - 6) * 0.3, 0.2 + Math.floor(i / 13) * 0.3, -0.8] as V3 })))} />
        <RBox at={[0, -0.05, 0]} size={[5, 0.1, 1.5]} r={0.02} mat={clay("#C98F5F", { rough: 0.5, coat: 0.3 })} /><RBox at={[0, 1.56, -0.68]} size={[2.6, 0.05, 0.26]} r={0.012} mat={clay("#A96F42")} />{[-1.0, -0.72, 0.7, 1.0].map((x, i) => <Lathe key={x} at={[x, 1.585, -0.68]} name="si-mug" pts={[[0, 0], [0.075, 0], [0.085, 0.16], [0.075, 0.16], [0.065, 0.02], [0, 0.02]]} mat={gloss(["#5B8DEF", "#FFFFFF", "#7FB069", "#FFD43B"][i])} />)}
        <Blender at={[-0.62, 0, 0.05]} who={0} t={t} k={k} /><Blender at={[0.62, 0, 0.05]} who={1} t={t} k={k} />
        <group position={[0, 0, -0.18]}><BrainToy at={[sh, 0, 0]} scale={0.92} pose={{ hop: 0.02 * k * Math.abs(Math.sin(t * 13)), arms: [[-0.42, 0.42 - 0.0, 0.16], [0.42, 0.42, 0.16]], face: { smile: 1, brow: 0.9, look: [Math.sin(t * 2.6), 0.2] } }} /></group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.mixS + 0.2)} size={60} bg="#FFD43B">{t > T.mixes ? "հեշտ + դժվար" : "ընդհանուր թիվը"}</Tag>
    </>
  );
};
// like with like: boulder against boulder, pebble against pebble
const LikeWithLike: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.honest + 0.2, x0 = -1.5 + 0.72 * u, cam = shotAt(t, [{ at: 0, c: [-0.9, 1.25, 0], h: 3.7, yaw: 0.42, pitch: 0.16 }, { at: T.honest - 0.2, dur: 3.4, c: [0.72, 1.24, 0], h: 4.1, yaw: 0.6, pitch: 0.14 }]), gap = (a: Rate, b: Rate) => ((rate(a) - rate(b)) / 10) * 1.0 * smooth(u / 2.6);
  return (
    <>
      <Studio view={cam} at={[0.2, 1, 0]} area={3.6} floor={false} bg="#CDE8F8" fog={[7, 26]} fogColor="#DCEFFB" keyDir={[5, 6.5, 4]}>
        <Arena t={t} cheer={0.7}><Built g={track()} /><Finish />
          <Runner who={0} x={x0 + 0.9 + gap(STUDY[0].small, STUDY[1].small)} z={-1.3} ph={u * 1.5} load={0} t={t} med={[1, 1]} /><Runner who={1} x={x0 + 0.45} z={-0.75} ph={u * 1.45 + 0.3} load={0} t={t} />
          <Runner who={0} x={x0 - 0.1 + gap(STUDY[0].large, STUDY[1].large)} z={0.55} ph={u * 1.15} load={1} t={t} med={[1, 1]} /><Runner who={1} x={x0 - 0.55} z={1.4} ph={u * 1.1 + 0.4} load={1} t={t} />
        </Arena>
      </Studio>
      <Tag x={540} y={228} on={pop(t, T.like - 0.1)} size={62} bg="#FFD43B">նմանը՝ նմանի հետ</Tag>
      <Tag p={[x0 - 0.35, 2.45, 1.0]} view={cam} on={pop(t, T.like + 0.35)} size={40} bg={SIZE_L[1]}>{`${pc(STUDY[0].large)}% > ${pc(STUDY[1].large)}%`}</Tag><Tag p={[x0 + 0.62, 2.42, -1.0]} view={cam} on={pop(t, T.like + 0.65)} size={40} bg={SIZE_L[0]}>{`${pc(STUDY[0].small)}% > ${pc(STUDY[1].small)}%`}</Tag>
    </>
  );
};
// not a proof: the two methods belong to different years (1972-80 and 1980-85, PLAN.md)
const Eras: React.FC<ShotP> = ({ t, T }) => {
  const y = t > T.methods - 0.15, kA = pop(t, T.methods), kB = pop(t, T.years + 0.15), cam = shotAt(t, [{ at: 0, c: [-0.55, 1.2, 0], h: 2.3, yaw: 0.2, pitch: 0.04 }, { at: T.butR - 0.1, dur: 2.6, c: [-0.3, 1.18, 0], h: 2.55, yaw: 0.08 }, { at: T.methods - 0.2, dur: 1.3, c: [0, 1.2, 0], h: 2.95, yaw: -0.05, pitch: 0.06 }]), dance = Math.sin(t * 6);
  const wallA = build("si-70", () => Array.from({ length: 24 }, (_, i) => ({ g: new THREE.TorusGeometry(0.15, 0.035, 8, 28), c: i % 2 ? "#E9A23B" : "#A8502F", at: [-0.96 + ((i % 6) - 2.5) * 0.31, 0.2 + Math.floor(i / 6) * 0.6, -0.775] as V3 })).concat(Array.from({ length: 24 }, (_, i) => ({ g: new THREE.TorusGeometry(0.05, 0.035, 8, 20) as THREE.TorusGeometry, c: i % 2 ? "#A8502F" : "#E9A23B", at: [-0.96 + ((i % 6) - 2.5) * 0.31, 0.2 + Math.floor(i / 6) * 0.6, -0.775] as V3 }))));
  const wallB = build("si-80", () => Array.from({ length: 30 }, (_, i) => ({ g: i % 3 === 0 ? BX(0.18, 0.04, 0.02) : i % 3 === 1 ? new THREE.ConeGeometry(0.07, 0.13, 3).rotateX(0) : new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20).rotateX(Math.PI / 2), c: ["#FF5DA2", "#2ED3D9", "#FFE14A"][(i * 5) % 3], at: [0.96 + (random(`e8${i}`) - 0.5) * 1.7, 0.12 + 2.1 * random(`e9${i}`), -0.77] as V3, rot: [0, 0, 6 * random(`ea${i}`)] as V3 })));
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.4} floor={false} bg="#F3E2C8" keyDir={[1.6, 3.4, 6.4]} {...SOFT}>
        <Rooms a="#D98A4B" b="#3C3478" fa="#8A5A33" fb="#5A4DA8">
          <Built g={wallA} /><Built g={wallB} />
          {/* a television on legs; a computer with a green screen */}
          <group position={[-1.5, 0, -0.35]}>{[-0.18, 0.18].map((x) => <Seg key={x} a={[x, 0, 0]} b={[x * 0.8, 0.42, 0]} r={0.02} mat={clay("#5F3B22")} />)}<RBox at={[0, 0.66, 0]} size={[0.6, 0.5, 0.36]} r={0.05} mat={clay("#7A4A2A", { rough: 0.5, coat: 0.3 })} /><RBox at={[-0.06, 0.66, 0.17]} size={[0.38, 0.34, 0.04]} r={0.06} mat={clay("#BFD8E0", { emissive: "#CFE6EC", glow: 0.35 + 0.15 * r1(Math.abs(Math.sin(t * 9))) })} />{[-1, 1].map((q) => <Seg key={q} a={[0, 0.9, 0]} b={[q * 0.2, 1.24, 0]} r={0.01} mat={metal()} />)}</group>
          <group position={[1.5, 0, -0.35]}><RBox at={[0, 0.32, 0]} size={[0.66, 0.06, 0.5]} r={0.02} mat={clay("#F2EEE4")} />{[-0.27, 0.27].map((x) => <Seg key={x} a={[x, 0, 0]} b={[x, 0.3, 0]} r={0.022} mat={metal()} />)}<RBox at={[0, 0.58, -0.02]} size={[0.5, 0.44, 0.36]} r={0.04} mat={clay("#E9E2CF")} /><RBox at={[0, 0.6, 0.16]} size={[0.38, 0.28, 0.03]} r={0.03} mat={clay("#123322")} />{[0, 1, 2].map((i) => <RBox key={i} at={[-0.06 + 0.03 * i, 0.67 - i * 0.065, 0.18]} size={[0.2 + 0.03 * ((i + Math.floor(t * 4)) % 3), 0.02, 0.01]} r={0.004} mat={clay("#5BE88B", { emissive: "#5BE88B", glow: 1 })} shadow={false} />)}<RBox at={[0, 0.37, 0.18]} size={[0.44, 0.03, 0.14]} r={0.01} mat={clay("#CFC7B2")} /></group>
          <group position={[-0.96, 2.18, -0.3]}><Seg a={[0, 0, 0]} b={[0, 0.16, 0]} r={0.008} mat={metal()} /><Many geo={once("si-disco", () => new THREE.IcosahedronGeometry(0.15, 2))} mat={once("si-dm", () => new THREE.MeshPhysicalMaterial({ color: "#F4E6C4", metalness: 0.8, roughness: 0.2, flatShading: true }))} ms={[M4([0, -0.12, 0], [0, t * 1.5, 0])]} /></group>
          <Doc who={0} t={t} medals={[1, 1]} at={[-0.86, 0.03 * Math.abs(dance), 0.3]} yaw={0.14} pose={y ? { side: 0.07 * dance, hip: -0.04 * Math.abs(dance), arms: [{ to: [-0.215, 0.95, 0.09], pole: [-1, 0, -0.3] }, { to: [0.36 + 0.04 * dance, lerp(1.2, 1.7, (dance + 1) / 2), 0.14], pole: [1, -0.4, 0] }], face: { smile: 1, open: 0.4, brow: 0.6, blush: 0.6 } } : { arms: armsOf([[1, ...HANG], [smooth((t - T.butR) / 0.35), [-0.2, 1.08, 0.24], [0.2, 1.08, 0.24]]]), head: { pitch: 0.2 }, face: { smile: -0.5, worry: 0.9, brow: 0.7 } }} eyes={y ? {} : { pitch: -0.35 }} hands={y ? [{ i: 0, dir: [0.7, -0.3, 0.6], up: [-0.6, 0.4, 0.4], pose: "fist" }, { i: 1, dir: [0.2, 1, 0.1], up: [1, 0, 0], pose: "open" }] : palmUp(1)} />
          <Doc who={1} t={t} at={[0.84, 0, 0.3]} yaw={-0.14} pose={{ side: 0.05 * Math.sin(t * 6 + 1.5), arms: [{ to: [-0.24, 1.2 + 0.03 * Math.sin(t * 12), 0.26], pole: [-1, -0.8, 0] }, { to: [0.24, 1.2 - 0.03 * Math.sin(t * 12), 0.26], pole: [1, -0.8, 0] }], head: { roll: 0.09 * Math.sin(t * 6), yaw: -0.1 }, face: { smile: 1, brow: 0.5, blush: 0.4 } }} hands={[{ i: 0, dir: [0.7, 0.1, 0.6], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.7, 0.1, 0.6], up: [0, 1, 0.2], pose: "flat" }]} onHead={<><mesh rotation={[0, 0, 0]} position={[0, 0.03, -0.01]} material={gloss("#FF5DA2")}><torusGeometry args={[0.245, 0.014, 10, 40, Math.PI]} /></mesh>{[-1, 1].map((q) => <Ball key={q} at={[q * 0.235, 0.0, 0]} r={[0.04, 0.07, 0.07]} mat={clay("#FF8F3D", { rough: 0.95 })} />)}</>} />
        </Rooms>
      </Studio>
      <Tag p={[-0.96, 2.46, 0.8]} view={cam} dy={-52} on={kA} size={52} bg={TEAM_L[0]}>1972-80</Tag><Tag p={[0.96, 2.46, 0.8]} view={cam} dy={-52} on={kB} size={52} bg={TEAM_L[1]}>1980-85</Tag>
      <Tag x={540} y={236} on={lab(t, T.butR, T.methods - 0.3)} size={56} bg="#FFD43B">սա դեռ ապացույց չէ</Tag>
    </>
  );
};
// a coin between two doors: it was never tossed
const Coin: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.pats, u = clamp01((t - t0) / (T.rand - t0 + 0.35)), y = 1.5 + 0.62 * Math.sin(Math.PI * Math.min(1, u * 1.15)) , spin = 16 * Math.min(u, 1), x = clamp01((t - T.rand - 0.3) / 0.35), cam = shotAt(t, [{ at: 0, c: [0, 1.4, 0], h: 2.75, yaw: -0.14, pitch: 0.03 }, { at: t0 - 0.2, dur: 2.2, c: [0, 1.5, 0], h: 2.35, yaw: 0.05 }]), c: V3 = [0.36, y + 0.12, 0.5], hit = x > 0.3;
  const s = (a: V3, b: V3, k: number) => k > 0.02 ? <Seg a={a} b={mix3(a, b, clamp01(k))} r={0.034} mat={gloss("#D7263D")} /> : null;
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={2.3} floor={false} bg="#F6E2C6" {...SOFT}>
        <Corridor t={t}>
          {([0, 1] as const).map((i) => <group key={i} position={[i ? 0.98 : -0.98, 0, -1.36]}><RBox at={[0, 1.05, 0]} size={[0.96, 2.1, 0.1]} r={0.03} mat={clay(TEAM_D[i])} /><RBox at={[0, 1.02, 0.03]} size={[0.82, 1.98, 0.1]} r={0.03} mat={clay(TEAM[i], { rough: 0.6, coat: 0.2 })} /><Ball at={[i ? -0.32 : 0.32, 1.0, 0.1]} r={0.045} mat={metal(GOLD)} /><RBox at={[0, 1.5, 0.085]} size={[0.42, 0.42, 0.02]} r={0.04} mat={clay("#DDF1FA", { rough: 0.1, coat: 1 })} /></group>)}
          <Sick t={t} at={[-0.16, 0, 0.2]} gaze={[1, 0.8]} pose={{ arms: [{ to: [-0.26, 0.9, 0.1], pole: [-1, -0.5, -0.3] }, { to: [0.42, lerp(1.22, 1.32, bump(t, t0, 0.3)), 0.24], pole: [1, -0.7, 0] }], head: { yaw: 0.25, pitch: hit ? 0.05 : -0.16 }, face: hit ? { smile: -0.7, worry: 0.8, brow: 0.6 } : { smile: 0.6, open: 0.4, brow: 0.9 } }} eyes={{ yaw: 0.35, pitch: hit ? 0.05 : 0.32 }} hands={[null, { i: 1, dir: [0.3, 0.2, 0.9], up: [0, -1, 0.1], pose: "open" }]} />
          <group position={c} rotation={[spin, 0.1, 0]} scale={1.3}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#F0C355", { rough: 0.25 })} castShadow><cylinderGeometry args={[0.2, 0.2, 0.035, 48]} /></mesh>{[0, 1].map((i) => <group key={i} rotation={[0, i ? Math.PI : 0, 0]}><mesh position={[0, 0, 0.018]} rotation={[Math.PI / 2, 0, 0]} material={clay(TEAM[i], { rough: 0.5 })}><cylinderGeometry args={[0.155, 0.155, 0.008, 40]} /></mesh><Words at={[0, 0, 0.024]} h={0.2} color="#FFFFFF">?</Words></group>)}</group>
          {s([c[0] - 0.29, c[1] + 0.29, 0.66], [c[0] + 0.29, c[1] - 0.29, 0.66], x * 2)}{s([c[0] + 0.29, c[1] + 0.29, 0.67], [c[0] - 0.29, c[1] - 0.29, 0.67], x * 2 - 1)}
        </Corridor>
      </Studio>
      <Two x={540} y={236} on={pop(t, T.rand - 0.05)} a="պատահական" b="բաժանում չի եղել" bg="#FBD5D2" sa={52} sb={52} />
    </>
  );
};

// ================================================================ takeaway: the podium from further away, and what each of them had to carry
const HEAP: [number, number, number, number][] = [[-2.3, 0.34, 0.1, 0.34], [-1.8, 0.28, 0.5, 0.28], [-2.62, 0.36, -0.4, 0.36], [-1.98, 0.86, -0.3, 0.31], [-2.5, 0.99, -0.35, 0.29], [-1.8, 0.33, -0.5, 0.33], [-2.22, 1.42, -0.42, 0.29], [-2.72, 0.27, 0.35, 0.27], [-1.86, 1.36, -0.75, 0.26]];
const Takeaway: React.FC<ShotP> = ({ t, T }) => {
  const q = smooth((t - T.ask + 0.15) / 0.5), pull = smooth((t - T.how + 0.4) / 1.0);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.95, 0], h: 2.3, yaw: 0.28, pitch: -0.08 }, { at: T.take.start, dur: 2.4, c: [0, 1.9, 0], h: 2.1, yaw: 0.05, pitch: -0.08 }, { at: T.ask - 0.15, dur: 1.7, c: [-0.68, 1.6, 0], h: 4.55, yaw: 0.05, pitch: 0.06 }]);
  const peb = Array.from({ length: 9 }, (_, i): V3 => i < 5 ? [0.62 + 0.18 * i, STEP[2], 0.0 + 0.2 * (i % 2)] : [1.62 + 0.16 * ((i - 5) % 2), 0, 0.5 - 0.27 * (i - 5)]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={4} floor={false} bg="#CDE8F8" fog={[7, 28]} fogColor="#DCEFFB" keyDir={[3.4, 7, 6]}>
        <Arena t={t} cheer={0.35}>
          <Ceremony t={t} a={{ sad: 0, proud: 1 - q, shrug: 0, med: [1, 1], sheep: q, lookUp: q }} />
          {HEAP.map(([x, y, z, s], i) => <Rock key={i} kind={1} s={s} at={[x, y + 0.012 * Math.sin(t * 5 + i), z]} yaw={0.3 + 0.2 * Math.sin(i)} mood={(["smug", "angry", "smug", "sleepy", "angry"] as Mood[])[i % 5]} roll={0.15 * Math.sin(i * 3) + 0.04 * Math.sin(t * 3 + i)} look={[0.9, 0.4]} />)}
          {peb.map((p, i) => <Rock key={i} kind={0} s={0.115} at={[p[0], p[1] + 0.06 * Math.abs(Math.sin(t * 6 + i * 1.7)), p[2]]} legs yaw={-0.35} mood="happy" look={[-0.9, 0.5]} />)}
          <Confetti t={t} t0={T.take.start - 1.2} box={[[-1.2, 0, -0.8], [1.2, 3.8, 0.9]]} n={70} cols={[TEAM[1], "#DCD2F1", "#FFD43B", "#FFFFFF"]} />
        </Arena>
      </Studio>
      {t < T.ask - 0.1 ? <Tag x={690} y={200} on={pop(t, T.says - 0.05)} size={58} bg={TEAM_L[1]}>«սա ավելի լավն է»</Tag> : null}
      <Tag p={[-2.45, 2.02, 0]} view={cam} on={pop(t, T.how + 0.35) * pull} size={42} bg={SIZE_L[1]}>դժվար դեպքեր</Tag><Tag p={[1.3, 0.84, 0.2]} view={cam} on={pop(t, T.how + 0.6) * pull} size={42} bg={SIZE_L[0]}>հեշտ դեպքեր</Tag>
    </>
  );
};

const HOOK = "Ո՞ր բուժումը|կընտրես", CLOSE = "Ինչո՞վ են|տարբերվում խմբերը";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.first - 0.2, HundredA], [T.second - 0.2, HundredB], [T.which - 0.2, Hook], [T.twist.start - 0.05, Twist], [T.better - 0.15, Twist], [T.each - 0.25, Twist], [T.thisIs - 0.2, Twist],
    [T.study.start - 0.05, Paper], [T.removed - 0.25, OpenOp], [T.hole - 0.3, HoleOp], [T.eachM - 0.25, Street], [T.crowd.start - 0.05, Crowd], [T.open - 0.25, Crowd], [T.sec - 0.35, Crowd], [T.seems - 0.3, Looks], [T.split.start - 0.05, Split], [T.small.start - 0.05, Small], [T.small.end - 0.05, Round1], [T.large.start - 0.05, Large], [T.lOpen - 0.3, AllRounds],
    [T.why.start - 0.15, How], [T.look - 0.2, Rewind], [T.big - 0.2, Square], [T.little - 0.35, Square], [T.fell - 0.25, Swamped], [T.so - 0.15, Race], [T.weighted.start - 0.05, SawShot], [T.wB - 0.2, SawShot], [T.weighted.end + 0.05, SawShot],
    [T.berkeley.start - 0.05, Arrive], [T.six - 0.2, Admitted], [T.seemsB - 0.2, Unfair], [T.butB - 0.2, Six], [T.turned - 0.2, Gates], [T.rule.start - 0.05, Which], [T.here - 0.2, Puppets], [T.mixS - 0.2, Mixing], [T.honest - 0.2, LikeWithLike], [T.butR - 0.2, Eras], [T.pats - 0.2, Coin], [T.take.start - 0.05, Takeaway], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.12)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1], back = shot === plan.length - 1;
  return (
    <>
      <Sh t={back ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: 0.85 * clamp01(dip) }} />
      {t < T.first - 0.1 ? <Headline text={HOOK} on={1 - ramp(t, T.stones + 0.1, 0.3)} size={88} y={128} /> : null}
      {t > T.which - 0.15 && t < T.twist.start ? <Headline text={HOOK} on={ramp(t, T.which - 0.1, 0.25)} size={88} y={128} /> : null}
      {t > T.how - 0.4 ? <Headline text={CLOSE} on={ramp(t, T.how - 0.25, 0.4) * (1 - ramp(t, end, 0.25))} /> : null}
      {t > end + 0.3 ? <Headline text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={88} y={128} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.p78, name: "pluck1" }, { t: T.p83, name: "pluck2" }, { t: T.smallW, name: "ding" }, { t: T.largeW, name: "ding" }, { t: T.but, name: "thud" }, { t: T.divide, name: "swish" },
    { t: T.small.end + 0.1, name: "ding" }, { t: T.lOpen, name: "ding" }, { t: T.large.end + 0.35, name: "thud" }, { t: T.look + 0.5, name: "whoosh" }, { t: T.fell, name: "thud" }, { t: T.bad, name: "chime" }, { t: T.four, name: "pluck3" }, { t: T.mixes, name: "swish" }, { t: T.how, name: "pop" },
  ];
};
export const SIMPSON: StudioDef = { id: "Simpson3D", short: "simpson", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "twist", "study", "crowd", "split", "small", "large", "why", "weighted", "berkeley", "rule", "takeaway"] };
