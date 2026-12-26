// hypnic_jerk: the jolt as you fall asleep (03_shorts/hypnic_jerk: script, FACTS.md). 3D studio (DECISIONS #77); replaces the Manim v1 / v2.
//   hook      a whole sleeper in a bed at night, thrown up by the jolt; sleep again; the charge runs through the body; the jolt; awake
//   common    its name; the hero's room is one of twelve in a house cut open: they all jolt, the baby, the child, the grandparents
//   what      the phone falls on the face as the muscles let go; the bed rolls from day into night; a signal reaches the muscles; one leg only (and the cat);
//             a fall, a flash, a bang
//   why       not known; three explanations hang on three spring scales and do not weigh the same (tree, rumour, medical book)
//   tree      an ancestor asleep on a branch, a chimpanzee in its nest, the body slips, the jolt saves it
//   dying     the control room: the heart slows, the brain mistakes sleep for something else and hits the button (tag: a popular claim)
//   handover  the medical proposal: the day shift hands the lever to the night shift, it wobbles, a stray spark reaches a leg
//   known     coffee, stress, hard exercise in some people; harmless; when to ask a doctor
//   pointer   strange dreams, what sleep is for, the long video;  takeaway: tonight you may "fall" again, like so many; why, nobody knows yet
// Colours: yellow = the jolt and its signal, red = muscle (bright and short: tense, pale and long: relaxed), blue = sleep, warm light = awake.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { PAPER, clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, curveAt, gloss, joints, metal, shotAt } from "./studio";
import type { StudioProps, ToyLook, ToyPose, View } from "./studio";
import { during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft } from "./parts/air";
import { Beam } from "./parts/eyes";
import { Num } from "./parts/labels";
import { BX, Built, CY, SP, build, hexMix, once } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Peep } from "./parts/peep";
import { Arcs } from "./parts/sound";
import { Chair, CoatFront, CoatSkirt, Glasses, Stetho, Table, Tick } from "./parts/things";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import RAW from "../data/hypnic_jerk.json";

const JOLT = "#FFC91F", MUSCLE = "#E2473F", LIMP = "#F2B9AE", NIGHT = "#5B70B8";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const PJ: ToyLook = { top: "#8FB4E6", legs: "#8FB4E6", shoes: PAPER.skin, hair: "#4A3428", logo: false };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const r10 = (k: number) => Math.round(k * 10) / 10;
// a jolt at time a: up in 0.07 s, then it shakes out
const jerk = (t: number, a: number, fade = 5) => { const s = t - a; return s <= 0 ? 0 : s < 0.07 ? s / 0.07 : Math.exp(-(s - 0.07) * fade) * (0.72 + 0.28 * Math.cos((s - 0.07) * 24)); };

const times = (S: Timeline) => ({
  sudden: S.at("hook", "հանկարծ"), whole: S.at("hook", "ամբողջ"), jolt: S.at("hook", "ցնցվում"), wake: S.at("hook", "արթնանում"),
  common: S.beat("common"), name: S.at("common", "հիպնիկ"), alone: S.at("common", "մենակ"), many: S.at("common", "շատ"), ages: S.at("common", "բոլոր"), agesW: S.at("common", "տարիքներում"),
  what: S.beat("what"), falling: S.at("what", "Քնելիս"), slowly: S.at("what", "աստիճանաբար"), relax: S.at("what", "թուլանում"), and: S.at("what", "Ու"), pass: S.at("what", "անցնելու"), sud2: S.at("what", "հանկարծ"), sig: S.at("what", "ազդանշան"), contr: S.at("what", "կծկվում"), partW: S.at("what", "Ցնցումը"), only: S.at("what", "միայն"), notWake: S.at("what", "արթնացնում"), some: S.at("what", "Երբեմն"), fall: S.at("what", "ընկնելու"), flash: S.at("what", "լույսի"), bang: S.at("what", "բարձր"),
  why: S.beat("why"), dunno: S.at("why", "չգիտենք"), three: S.at("why", "Կա"), threeW: S.at("why", "բացատրություն"), unequal: S.at("why", "հավասարազոր"),
  tree: S.beat("tree"), untested: S.at("tree", "ստուգված"), anc: S.at("tree", "Մեր"), today: S.at("tree", "ինչպես"), chimp: S.at("tree", "շիմպանզեները"), loose: S.at("tree", "Թուլացող"), slip: S.at("tree", "ընկնում"), save: S.at("tree", "ցնցումն"),
  dying: S.beat("dying"), claim: S.at("dying", "տարածված"), heart: S.at("dying", "սրտի"), slow: S.at("dying", "դանդաղում"), musc: S.at("dying", "մկանները"), brainW: S.at("dying", "ուղեղը"), death: S.at("dying", "մեռնելու"), send: S.at("dying", "ազդանշան"), youW: S.at("dying", "քեզ"),
  hand: S.beat("handover"), medic: S.at("handover", "բժշկական"), over: S.at("handover", "Արթնությունից"), shaky: S.at("handover", "անկայուն"), supp: S.at("handover", "ենթադրվում"), stray: S.at("handover", "պատահական"), arrive: S.at("handover", "հասնում"), too: S.at("handover", "Սա"), unproven: S.at("handover", "ապացուցված"),
  known: S.beat("known"), someP: S.at("known", "Որոշ"), often: S.at("known", "հաճախանում"), coffee: S.at("known", "շատ"), stress: S.at("known", "սթրեսից"), gym: S.at("known", "ծանր"), ordin: S.at("known", "Սովորական"), harmless: S.at("known", "անվնաս"), ifW: S.at("known", "Իսկ", 1), disturb: S.at("known", "խանգարում"), worry: S.at("known", "անհանգստացնում"), worth: S.at("known", "արժե"),
  point: S.beat("long_pointer"), dreams: S.at("long_pointer", "երազներն"), andW: S.at("long_pointer", "և"), forW: S.at("long_pointer", "ինչի"), see: S.at("long_pointer", "տե՛ս"),
  take: S.beat("takeaway"), fall2: S.at("takeaway", "ընկնես"), fear: S.at("takeaway", "Մի"), sleepW: S.at("takeaway", "քնելիս"), lots: S.at("takeaway", "շատ-շատերը"), why2: S.at("takeaway", "Իսկ"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ small things
// the title on a night wall: white first line, the channel's highlighter under the second
const RING = [...Array.from({ length: 16 }, (_, i) => `${(5.5 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(5.5 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 #2E3D80`), "0 6px 18px #1E285890"].join(", ");
const NTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 74 }) => {
  if (on <= 0.01) return null;
  const L = text.split("|");
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 168, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
      {L.map((l, i) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1190 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 22px 4px", borderRadius: 14, whiteSpace: "nowrap", color: i === L.length - 1 ? "#2E2933" : "#FFFFFF", textShadow: i === L.length - 1 ? "none" : RING,
        background: i === L.length - 1 ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span></div>)}
    </div>
  );
};
const Zs: React.FC<{ p: V3; view: View; t: number; on: number; c?: string }> = ({ p, view, t, on, c = "#FFFFFF" }) => on <= 0.02 ? null : <>{[0, 1, 2].map((i) => { const u = (((t * 0.42 + i / 3) % 1) + 1) % 1; return <Num key={i} p={[p[0] + 0.08 * Math.sin(u * 5 + i) + 0.12 * u, p[1] + 0.5 * u, p[2]]} view={view} on={on * Math.sin(Math.PI * u)} size={40 + 44 * u} color={c}>զ</Num>; })}</>;
const BOLT: [number, number][] = [[0.12, 0.5], [-0.24, -0.06], [-0.03, -0.06], [-0.14, -0.5], [0.26, 0.12], [0.05, 0.12], [0.26, 0.5]];
const Bolt: React.FC<{ at: V3; s: number; rot?: number; yaw?: number }> = ({ at, s, rot = 0, yaw = 0 }) => s <= 0.01 ? null : <group position={at} rotation={[0, yaw, rot]} scale={s}><Puff name="hj-bolt" pts={BOLT} at={[0, 0, -0.05]} depth={0.06} bevel={0.025} smooth={false} mat={gloss(JOLT, { emissive: "#FFB300", glow: 0.55 })} /></group>;
const QMARK: V3[] = [[-0.3, 0.56, 0], [-0.24, 0.82, 0], [0, 0.95, 0], [0.26, 0.82, 0], [0.28, 0.56, 0], [0.1, 0.36, 0], [0, 0.18, 0], [0, 0.02, 0]];
const QMark: React.FC<{ at: V3; s: number; c?: string; yaw?: number; glow?: number }> = ({ at, s, c = PAPER.pink, yaw = 0, glow = 0 }) => { const m = gloss(c, { emissive: c, glow }); return s <= 0.02 ? null : <group position={at} scale={s} rotation={[0, yaw, 0]}><Tube name="hj-q" pts={QMARK} r={0.09} mat={m} /><Ball at={QMARK[0]} r={0.09} mat={m} /><Ball at={QMARK[7]} r={0.09} mat={m} /><Ball at={[0, -0.26, 0]} r={0.115} mat={m} /></group>; };
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose } | null;
const Person: React.FC<{ at?: V3; yaw?: number; scale?: number; look?: ToyLook; pose: ToyPose; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode }> = ({ look = HERO, pose, hands = [], children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return (
    <Toy look={look} pose={pose} {...p}>
      {hands.map((h) => h ? <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group> : null)}
      {children}
    </Toy>
  );
};

// ================================================================ the sleeper: one jointed person in a bed, head at -x, and a blanket computed from that body
const TOPY = 0.5, XH = 0.02; // the mattress's top; where the hips are
export type Sleep = { J?: number; near?: number; far?: number; arms?: number; sit?: number; hop?: number; yaw?: number; roll?: number; face?: ToyPose["face"]; hands?: [V3, V3]; nod?: number };
// J: how hard it jolts (near / far: how much each leg takes part, arms: the arms); sit: 0 lying, 1 sitting up. The person looks along +x, so x < 0 is the side to us.
const sleepPose = ({ J = 0, near = 1, far = 0.55, arms = 1, sit = 0, hop = 0, yaw = -0.62, roll = 0, face, hands, nod = 0 }: Sleep): ToyPose => {
  const h = hop + 0.0, a = J * arms, mix = (r: V3, s: V3, j: V3): V3 => [0, 1, 2].map((i) => lerp(lerp(r[i], s[i], sit), j[i], a * (1 - 0.75 * sit))) as V3;
  const N = mix([-0.17, 0.835, -0.05], [-0.3, 0.66, -0.14], [-0.5, 1.02, -0.32]), F = mix([0.44, 0.68, -0.86], [0.06, 0.97, 0.2], [0.52, 1.0, -0.42]);
  const up = (q: V3): V3 => [q[0], q[1] + h, q[2]];
  return {
    hip: TOPY + 0.13 - 0.842 + h, lean: lerp(-1.47, -0.1, sit) + 0.34 * J * (1 - sit),
    feet: [{ p: [-0.11 - 0.05 * J * near, TOPY + 0.005 + h + 0.3 * J * near, 0.77 - 0.2 * J * near], pitch: -1.35 + 0.5 * J * near }, { p: [0.11 + 0.03 * J * far, TOPY + 0.005 + h + 0.3 * J * far, 0.77 - 0.2 * J * far], pitch: -1.35 + 0.5 * J * far }],
    arms: [{ to: up(hands?.[0] ?? N), pole: [-1, lerp(0.1, -0.5, sit), 0.2] }, { to: up(hands?.[1] ?? F), pole: [1, lerp(0.1, -0.5, sit), 0.2] }],
    head: { yaw: yaw * (1 - 0.3 * sit), pitch: 0.16 * (1 - sit) + nod, roll }, face,
  };
};
type Pt = { x: number; y: number; z: number; r: number };
const bodyPts = (pose: ToyPose, sit = 0): Pt[] => {
  const J = joints(pose), out: Pt[] = [], W = (p: THREE.Vector3, r: number) => out.push({ x: XH + p.z, y: p.y, z: -p.x, r });
  for (let k = 0; k < lerp(7, 1, smooth(sit * 1.6)); k++) for (const s of [-0.08, 0.08]) W(J.T(s, k * 0.075, 0.03), 0.135);
  for (const l of J.legs) {
    for (let k = 0; k <= 5; k++) { W(l.h.clone().lerp(l.mid, k / 5), 0.108); W(l.mid.clone().lerp(l.end, k / 5), 0.092); }
    W(l.end.clone().add(new THREE.Vector3(0, -Math.sin(l.pitch) * 0.13, Math.cos(l.pitch) * 0.13)), 0.07);
  }
  return out;
};
const NX = 60, NM = 30, ND = 7, HW = 0.53, DROP = 0.33; // cells along, across, and down each side
const NS = NM + 2 * ND;
const tent = (P: Pt[], x: number, z: number) => { let h = TOPY + 0.02; for (const p of P) { const d = Math.hypot(x - p.x, z - p.z); if (d > 0.75) continue; const y = p.y + p.r - 1.12 * (Math.sqrt(d * d + 0.0121) - 0.11); if (y > h) h = y; } return h; };
// how high the blanket lies at a place (for the cat on it)
const Blanket: React.FC<{ pose: ToyPose; sit?: number; fly?: number; t: number; c?: [string, string]; up?: number; off?: number }> = ({ pose, sit = 0, fly = 0, t, c = ["#E8765C", "#F6B08E"], up = -0.32, off = 0 }) => {
  const g = useMemo(() => {
    const n = (NX + 1) * (NS + 1), G = new THREE.BufferGeometry(), idx: number[] = [], col: number[] = [];
    const pal = [new THREE.Color("#FFF7EC"), new THREE.Color(c[0]), new THREE.Color(c[1])];
    for (let s = 0; s < 2; s++) for (let i = 0; i <= NX; i++) for (let j = 0; j <= NS; j++) { const q = i < 7 ? pal[0] : (i - 7) % 13 < 3 ? pal[2] : pal[1]; col.push(q.r, q.g, q.b); }
    const id = (i: number, j: number, s = 0) => s * n + i * (NS + 1) + j;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NS; j++) { const a = id(i, j), b = id(i, j + 1), d = id(i + 1, j), e = id(i + 1, j + 1); idx.push(a, b, d, b, e, d, a + n, d + n, b + n, b + n, d + n, e + n); }
    const rim: number[] = []; for (let j = 0; j <= NS; j++) rim.push(id(0, j)); for (let i = 1; i <= NX; i++) rim.push(id(i, NS)); for (let j = NS - 1; j >= 0; j--) rim.push(id(NX, j)); for (let i = NX - 1; i > 0; i--) rim.push(id(i, 0));
    rim.forEach((a, k) => { const b = rim[(k + 1) % rim.length]; idx.push(a, a + n, b, b, a + n, b + n); });
    G.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(2 * n * 3), 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); G.setIndex(idx);
    return G;
  }, [c[0], c[1]]);
  const P = bodyPts(pose, sit), A = g.getAttribute("position") as THREE.BufferAttribute, n = (NX + 1) * (NS + 1), x0 = lerp(XH + up, XH + 0.05, sit) + off, x1 = 0.99 - 1.4 * off;
  let M: number[][] = Array.from({ length: NX + 1 }, (_, i) => Array.from({ length: NM + 1 }, (_, j) => tent(P, lerp(x0, x1, i / NX), lerp(-HW, HW, j / NM))));
  for (let k = 0; k < 2; k++) M = M.map((row, i) => row.map((v, j) => (2 * v + M[Math.max(0, i - 1)][j] + M[Math.min(NX, i + 1)][j] + row[Math.max(0, j - 1)] + row[Math.min(NM, j + 1)]) / 6)); // the cloth rounds what it covers
  for (let i = 0; i <= NX; i++) {
    const u = i / NX, x = lerp(x0, x1, u);
    for (let j = 0; j <= NS; j++) {
      const m = Math.max(0, Math.min(NM, j - ND)), side = j < ND ? -1 : j > ND + NM ? 1 : 0, dn = side < 0 ? ND - j : side > 0 ? j - ND - NM : 0, q = dn / ND;
      const wave = fly * (0.2 + 0.1 * Math.sin(5 * u + t * 9) + 0.05 * Math.sin(11 * u - 7 * (m / NM) + t * 7)) * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.12)));
      const fold = 0.016 * Math.sin(x * 21 + side) * q + 0.01 * Math.sin(x * 47) * q;
      const y = M[i][m] + wave - DROP * q * (1 - 0.55 * fly) + (i < 7 ? 0.012 : 0) - (i === 0 ? 0.012 : 0), z = lerp(-HW, HW, m / NM) + side * (0.018 * Math.sin(Math.min(1, q * 4) * Math.PI * 0.5) + fold + 0.12 * fly * q);
      A.setXYZ(i * (NS + 1) + j, x, y, z); A.setXYZ(n + i * (NS + 1) + j, x, y - (side ? 0.004 : 0.03), z - side * 0.03);
    }
  }
  A.needsUpdate = true;
  g.computeVertexNormals();
  return <mesh geometry={g} material={once("hj-wool", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.4, side: THREE.DoubleSide }))} castShadow receiveShadow frustumCulled={false} />;
};
const bedGeo = () => build("hj-bed", () => {
  const W1 = "#B07A4C", W2 = "#C99160", p: Part[] = [{ g: BX(2.12, 0.16, 1.06, 0.03), c: W1, at: [0, 0.27, 0] }, { g: BX(2.04, 0.2, 1.0, 0.07), c: "#FFFDF6", at: [0, 0.41, 0] }];
  p.push({ g: BX(0.09, 1.0, 1.12, 0.04), c: W2, at: [-1.09, 0.56, 0] }, { g: BX(0.05, 0.42, 0.9, 0.02), c: W1, at: [-1.045, 0.76, 0] }, { g: BX(0.08, 0.62, 1.12, 0.035), c: W2, at: [1.08, 0.36, 0] });
  for (const z of [-0.56, 0.56]) p.push({ g: CY(0.05, 1.12, 16), c: W1, at: [-1.09, 0.56, z] }, { g: SP(0.07), c: W2, at: [-1.09, 1.15, z] }, { g: CY(0.05, 0.72, 16), c: W1, at: [1.08, 0.36, z] }, { g: SP(0.065), c: W2, at: [1.08, 0.75, z] });
  return p;
});
const Pillow: React.FC<{ at?: V3; rot?: V3; c?: string }> = ({ at = [-0.76, TOPY + 0.055, 0], rot = [0, 0, 0.1], c = "#FFFFFF" }) => <group position={at} rotation={rot}><RBox at={[0, 0, 0]} size={[0.44, 0.13, 0.76]} r={0.064} mat={clay(c, { rough: 0.95 })} /><Ball at={[0, 0.012, 0.22]} r={[0.2, 0.082, 0.17]} mat={clay(c, { rough: 0.95 })} /><Ball at={[0, 0.012, -0.22]} r={[0.2, 0.082, 0.17]} mat={clay(c, { rough: 0.95 })} /></group>;
type BedP = { t: number; s?: Sleep; fly?: number; blanket?: boolean; pillow?: number; look?: ToyLook; hands?: HandSpec[]; children?: React.ReactNode; onHead?: React.ReactNode; cover?: [string, string]; up?: number; off?: number };
const Bed: React.FC<BedP> = ({ t, s = {}, fly = 0, blanket = true, pillow = 0, look = PJ, hands, children, onHead, cover, up, off }) => {
  const pose = sleepPose(s);
  return (
    <group>
      <Built g={bedGeo()} />
      <Pillow at={[-0.76 - 0.05 * pillow, TOPY + 0.055 + 0.12 * pillow, 0]} rot={[0.2 * pillow, 0.1 * pillow, 0.1 - 0.4 * pillow]} />
      <Person at={[XH, 0, 0]} yaw={Math.PI / 2} look={look} pose={pose} hands={hands} onHead={onHead} />
      {blanket ? <Blanket pose={pose} sit={s.sit} fly={fly} t={t} c={cover} up={up} off={off} /> : null}
      {children}
    </group>
  );
};
// the charge that runs through the body from the head to the feet, a zigzag over the blanket; k: how far it has come
const Charge: React.FC<{ k: number; a?: number; pose: ToyPose }> = ({ k, a = 1, pose }) => {
  if (k <= 0.02 || a <= 0.05) return null;
  const P = bodyPts(pose), N = 13, pts: V3[] = Array.from({ length: N + 1 }, (_, i) => { const x = lerp(-0.5, 0.86, i / N); return [x, tent(P, x, 0) + 0.075, (i % 2 ? 0.085 : -0.085) + 0.02]; });
  return <>{pts.slice(1).map((q, i) => { const f = clamp01(k * N - i); return f <= 0 ? null : <Beam key={i} a={pts[i]} b={q} k={f} r={0.02 * a} color={JOLT} />; })}</>;
};
const Cat: React.FC<{ at: V3; yaw?: number; rot?: V3; eyes?: number; s?: number; t: number; shock?: number }> = ({ at, yaw = 0, rot = [0, 0, 0], eyes = 0, s = 1, t, shock = 0 }) => {
  const f = clay("#F0A04B", { rough: 0.9 }), w = clay("#FFF3E2", { rough: 0.9 }), ink = gloss("#2B2530");
  return (
    <group position={at} rotation={[rot[0], yaw + rot[1], rot[2]]} scale={s}>
      <Ball at={[0, 0.1, 0]} r={[0.2, 0.115 + 0.004 * Math.sin(t * 2.4), 0.155]} mat={f} />{[-0.08, 0, 0.08].map((x) => <Ball key={x} at={[x - 0.03, 0.115, 0]} r={[0.018, 0.108, 0.148]} mat={clay("#D07F2E", { rough: 0.9 })} shadow={false} />)}
      <Tube name={shock > 0.3 ? "hj-tail2" : "hj-tail"} pts={shock > 0.3 ? [[-0.17, 0.12, 0], [-0.27, 0.22, 0], [-0.3, 0.36, 0], [-0.26, 0.48, 0]] : [[-0.17, 0.06, 0.03], [-0.17, 0.045, 0.14], [-0.03, 0.045, 0.19], [0.12, 0.045, 0.18]]} r={shock > 0.3 ? 0.04 : 0.028} mat={f} />
      {shock > 0.3 ? [[-0.1, 0.08], [0.1, 0.08], [-0.1, -0.08], [0.1, -0.08]].map(([x, z], i) => <Seg key={i} a={[x, 0.06, z]} b={[x * 1.7, -0.08, z * 1.7]} r={0.028} mat={f} />) : null}
      <group position={[0.17, 0.15 + 0.07 * shock, 0.09]}>
        <Ball at={[0, 0, 0]} r={[0.1, 0.09, 0.09]} mat={f} /><Ball at={[0, -0.025, 0.065]} r={[0.05, 0.035, 0.035]} mat={w} /><Ball at={[0, -0.008, 0.099]} r={[0.013, 0.009, 0.008]} mat={gloss("#E5798D")} />
        {[-1, 1].map((e) => <group key={e}><mesh position={[e * 0.06, 0.088, 0]} rotation={[0, 0, -e * 0.3]} material={f} castShadow><coneGeometry args={[0.035, 0.075, 16]} /></mesh>
          {eyes > 0.4 ? <><Ball at={[e * 0.038, 0.018, 0.078]} r={0.021} mat={clay("#E9F7B0")} shadow={false} /><Ball at={[e * 0.038, 0.018, 0.092]} r={[0.007, 0.015, 0.008]} mat={ink} shadow={false} /></> : <Seg a={[e * 0.022, 0.012, 0.087]} b={[e * 0.056, 0.014, 0.077]} r={0.0048} mat={ink} shadow={false} />}</group>)}
      </group>
    </group>
  );
};

// ================================================================ the bedroom at night: a blue window, a warm lamp
const Glow: React.FC<{ at: V3; r: number; a: number; c?: string }> = ({ at, r, a, c = "#FFD98A" }) => <Soft color={c} pts={[{ p: at, r, a }]} />;
const Lamp: React.FC<{ at: V3; on?: number }> = ({ at, on = 1 }) => (
  <group position={at}>
    <Lathe at={[0, 0, 0]} name="hj-lampb" pts={[[0, 0], [0.07, 0], [0.075, 0.015], [0.03, 0.05], [0.045, 0.12], [0.02, 0.2], [0.012, 0.26], [0, 0.26]]} mat={gloss("#3FA79A")} />
    <mesh position={[0, 0.34, 0]} material={clay("#FFE7B0", { emissive: "#FFCF6B", glow: r10(1.15 * on), side: THREE.DoubleSide })}><cylinderGeometry args={[0.085, 0.15, 0.2, 36, 1, true]} /></mesh>
    <Ball at={[0, 0.33, 0]} r={0.04} mat={clay("#FFFFFF", { emissive: "#FFE9B0", glow: r10(1.4 * on) })} shadow={false} />
  </group>
);
const STARS = Array.from({ length: 60 }, (_, i) => ({ x: random(`sx${i}`), y: random(`sy${i}`), r: 0.4 + 0.8 * random(`sr${i}`) }));
const Moon: React.FC<{ at: V3; r: number }> = ({ at, r }) => <group position={at}><Ball at={[0, 0, 0]} r={[r, r, r * 0.3]} mat={clay("#FFF6D6", { emissive: "#FFF0C0", glow: 0.75 })} shadow={false} />{[[-0.3, 0.25, 0.2], [0.25, -0.1, 0.26], [-0.1, -0.42, 0.15]].map(([x, y, q], i) => <Ball key={i} at={[x * r, y * r, r * 0.27]} r={[q * r, q * r, 0.03 * r]} mat={clay("#EBDDB0", { emissive: "#EBDDB0", glow: 0.45 })} shadow={false} />)}</group>;
const WindowN: React.FC<{ at: V3; day?: number }> = ({ at, day = 0 }) => (
  <group position={at}>
    <RBox at={[0, 0, 0]} size={[0.98, 1.06, 0.03]} r={0.01} mat={clay(hexMix("#2C3C86", "#BFE3F6", day), { emissive: hexMix("#33479C", "#BFE3F6", day), glow: 0.55 })} shadow={false} />
    {day < 0.5 ? <><Moon at={[0.2, 0.22, 0.04]} r={0.13} /><Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={STARS.slice(0, 16).map((s) => ({ p: [(s.x - 0.5) * 0.86, (s.y - 0.5) * 0.94, 0.02] as V3, r: 0.0065 * s.r + 0.002 }))} /></> : null}
    {[[0, 0.55, 1.1, 0.07], [0, -0.55, 1.16, 0.08], [-0.51, 0, 0.07, 1.1], [0.51, 0, 0.07, 1.1], [0, 0, 0.04, 1.06], [0, 0.05, 1.0, 0.04]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.05]} size={[w, h, 0.07]} r={0.012} mat={clay("#F4F1FF")} />)}
    {[-1, 1].map((s) => <group key={s}>{[0, 1, 2].map((i) => <Seg key={i} a={[s * (0.66 - 0.075 * i), 0.6, 0.12]} b={[s * (0.68 - 0.055 * i), -0.72, 0.12]} r={0.05} mat={clay("#A9B8EE", { rough: 0.95 })} />)}</group>)}
    <Seg a={[-0.86, 0.68, 0.12]} b={[0.86, 0.68, 0.12]} r={0.018} mat={metal("#D9B45A")} />
  </group>
);
const Bedroom: React.FC<{ lamp?: number; win?: V3; clock?: number }> = ({ lamp = 1, win = [0.55, 1.62, -1.32], clock }) => (
  <>
    <RBox at={[0, 2.2, -1.45]} size={[12, 4.8, 0.1]} r={0.02} mat={clay(NIGHT, { rough: 0.95 })} shadow={false} />
    <RBox at={[0, -0.05, 5.75]} size={[12, 0.1, 16.5]} r={0.02} mat={clay("#7A6FA6", { rough: 0.85 })} />
    <RBox at={[0, 0.07, -1.38]} size={[12, 0.15, 0.05]} r={0.015} mat={clay("#C9D0F2")} />
    <RBox at={[0.1, 0.008, 0.75]} size={[1.9, 0.02, 0.85]} r={0.01} mat={clay("#F3DDB9", { rough: 1 })} />
    <WindowN at={win} />
    <RBox at={[-1.42, 0.26, -0.42]} size={[0.44, 0.52, 0.42]} r={0.03} mat={clay("#C99160")} />{[0.36, 0.16].map((y) => <group key={y}><RBox at={[-1.42, y, -0.205]} size={[0.36, 0.17, 0.02]} r={0.01} mat={clay("#B07A4C")} /><Ball at={[-1.42, y, -0.185]} r={0.018} mat={metal("#E0B04A")} /></group>)}
    <Lamp at={[-1.42, 0.52, -0.42]} on={lamp} />
    <Glow at={[-1.42, 0.88, -0.5]} r={0.75 * (0.4 + 0.6 * lamp)} a={0.55 * lamp} />
    <pointLight position={[-1.2, 1.05, -0.1]} color="#FFC777" intensity={3.2 * lamp} distance={5} decay={1.6} />
    {clock === undefined ? null : <Clk at={[-0.55, 1.78, -1.36]} r={0.23} min={clock} />}
  </>
);
const Clk: React.FC<{ at: V3; r: number; min: number }> = ({ at, r, min }) => {
  const m = (min / 60) * Math.PI * 2, h = m / 12;
  return (
    <group position={at} scale={r}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#F2C230")} castShadow><cylinderGeometry args={[1.1, 1.1, 0.2, 60]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.96, 0.96, 0.2, 60]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.8 * Math.sin((i * Math.PI) / 6), 0.8 * Math.cos((i * Math.PI) / 6), 0.14]} size={i % 3 ? [0.045, 0.1, 0.02] : [0.08, 0.17, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay(INKY.dark)} shadow={false} />)}
      <Seg a={[0, 0, 0.17]} b={[0.46 * Math.sin(h), 0.46 * Math.cos(h), 0.17]} r={0.055} mat={clay(INKY.dark)} shadow={false} /><Seg a={[0, 0, 0.2]} b={[0.72 * Math.sin(m), 0.72 * Math.cos(m), 0.2]} r={0.038} mat={clay("#D7263D")} shadow={false} /><Ball at={[0, 0, 0.2]} r={0.07} mat={clay("#D7263D")} shadow={false} />
    </group>
  );
};
const NightStudio: React.FC<StudioProps> = (p) => <Studio floor={false} bg={NIGHT} light={2.1} ambient={0.92} keyColor="#FFF1DC" keyDir={[-2.4, 6.2, 4.2]} {...p} />;
const ASLEEP: ToyPose["face"] = { eyes: 0.05, smile: 0.35, blush: 0.5, brow: -0.1 };
const SHOCK: ToyPose["face"] = { eyes: 1, open: 0.75, brow: 1, worry: 0.45, smile: 0, blush: 0.5 };

// ================================================================ hook
const catOn = (pose: ToyPose, x: number, z: number) => tent(bodyPts(pose), x, z) + 0.015;
const REST = sleepPose({});
const Jump: React.FC<ShotP> = ({ t, T }) => {
  const J0 = 1 - smooth((t - 0.14) / 0.4), J1 = jerk(t, T.jolt), sit = smooth((t - T.wake + 0.2) / 0.4), J = Math.max(J0, J1), drowse = smooth((t - 0.75) / 0.5) * (1 - smooth((t - T.jolt) / 0.05));
  const hop = 0.34 * J0 + 0.18 * bump(t, T.jolt, 0.42), fly = Math.max(J0, bump(t, T.jolt + 0.02, 0.6)), chargeK = clamp01((t - T.whole) / (T.jolt - T.whole)), chargeA = t > T.jolt ? 1 - smooth((t - T.jolt - 0.1) / 0.3) : 1;
  const s: Sleep = { J: J + 0.25 * J0, far: lerp(0.55, 0.85, J0), hop, sit, face: drowse > 0.5 ? ASLEEP : { ...SHOCK, open: sit > 0.5 ? 0.5 + 0.2 * Math.sin(t * 14) : 0.8 }, yaw: lerp(-0.62, -0.5, sit), roll: 0.1 * drowse };
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 0.83, 0], h: 2.18, yaw: 0.3, pitch: 0.36 }, { at: 0.3, dur: 2.4, c: [-0.12, 0.8, 0], h: 1.98, yaw: 0.16 }, { at: T.jolt, dur: 0.25, c: [-0.08, 0.85, 0], h: 2.1, yaw: 0.16 }, { at: T.wake - 0.1, dur: 0.6, c: [-0.08, 0.92, 0], h: 1.85, yaw: 0.26, pitch: 0.28 }]);
  const cj = Math.max(J0, bump(t, T.jolt + 0.05, 0.6)), pose = sleepPose(s);
  return (
    <>
      <NightStudio view={cam} at={[0, 0.6, 0]} area={2.2}>
        <Bedroom />
        <Bed t={t} s={s} fly={fly} off={0.3 * J0} pillow={Math.max(0.55 * J0, bump(t, T.jolt, 0.5))}><Charge k={chargeK} a={chargeA} pose={pose} /></Bed>
        <Cat at={[0.62, catOn(REST, 0.62, -0.3) + 0.42 * cj, -0.3]} yaw={-0.4} rot={[0, 0, 0.5 * cj]} t={t} eyes={Math.max(cj, sit) > 0.15 ? 1 : 0} shock={cj} />
        {J0 > 0.05 || (t > T.jolt && t < T.jolt + 0.7) ? [[-0.95, 1.42, -0.5], [0.95, 1.2, 0.0], [0.25, 1.62, -0.55]].map(([x, y, z], i) => <Bolt key={i} at={[x, y, z]} s={0.42 * Math.max(J0, bump(t, T.jolt, 0.7))} rot={[0.5, -0.45, 0][i]} />) : null}
      </NightStudio>
      <Zs p={[-0.62, 1.08, 0.1]} view={cam} t={t} on={drowse * (1 - ramp(t, T.whole - 0.2, 0.3))} />
    </>
  );
};

// ================================================================ a name, and a whole house of them
const Named: React.FC<ShotP> = ({ t, T }) => {
  const br = Math.sin(t * 7.5), cam = shotAt(t, [{ at: 0, c: [-0.02, 1.0, 0], h: 1.7, yaw: 0.5, pitch: 0.16 }, { at: T.common.start, dur: 2.4, c: [-0.02, 1.02, 0], h: 1.42, yaw: 0.34 }]);
  const s: Sleep = { sit: 1, yaw: -0.5, face: { eyes: 1, brow: 0.8, open: 0.25 + 0.12 * br, worry: 0.3, blush: 0.6, sweat: t * 0.6, look: [0.5 * Math.sin(t * 2.1), 0] }, hands: [[-0.3, 0.66, -0.12], [0.03, 0.98 + 0.012 * br, 0.17]] };
  return (
    <NightStudio view={cam} at={[0, 0.6, 0]} area={2.2}>
      <Bedroom />
      <Bed t={t} s={s} hands={[null, { i: 1, dir: [-0.8, 0.1, 0.2], up: [0, 0.2, 1], pose: "flat" }]} />
      <Cat at={[0.6, 0.62, 0.05]} yaw={-0.9} t={t} eyes={1} />
      <Bolt at={[-0.52, 1.72, -0.1]} s={0.3 * pop(t, T.name)} rot={0.35} /><Bolt at={[0.55, 1.66, -0.1]} s={0.26 * pop(t, T.name + 0.12)} rot={-0.35} />
    </NightStudio>
  );
};
const RX = (c: number) => (c - 1) * 1.06, RY = (r: number) => 0.14 + r * 0.9;
type Who = "hero" | "baby" | "kid" | "gran" | "grandpa" | "woman" | "man";
const ROOMS: { w: Who; hair: string; cover: string; wall: string }[] = [
  { w: "man", hair: "#2C2430", cover: "#6FA8A0", wall: "#8C86C4" }, { w: "woman", hair: "#8A5A35", cover: "#D98BB0", wall: "#7F93CE" }, { w: "grandpa", hair: "#D9D4CE", cover: "#8A9A5B", wall: "#8A8FCB" },
  { w: "woman", hair: "#6B3A2E", cover: "#E0A84E", wall: "#7C8BC9" }, { w: "hero", hair: "#4A3428", cover: "#E8765C", wall: "#7083C6" }, { w: "man", hair: "#B98A4E", cover: "#7FB069", wall: "#9088C6" },
  { w: "baby", hair: "#C99A62", cover: "#F6C6D0", wall: "#8F93D2" }, { w: "kid", hair: "#3B2A20", cover: "#F2C230", wall: "#7A95CF" }, { w: "gran", hair: "#E4DFDA", cover: "#A98BC9", wall: "#8287C6" },
  { w: "man", hair: "#4A3428", cover: "#5B8DEF", wall: "#8791CF" }, { w: "kid", hair: "#8A5A35", cover: "#7FC4B4", wall: "#8A84C2" }, { w: "woman", hair: "#2C2430", cover: "#E4738F", wall: "#7B8ECC" },
];
const houseGeo = () => build("hj-house", () => {
  const F = "#E6AE9E", D = "#D28D86", TR = "#F8E9DB", p: Part[] = [], H = RY(4) - 0.04;
  for (let c = 0; c <= 3; c++) p.push({ g: BX(0.08, H, 0.86, 0.01), c: F, at: [-1.59 + c * 1.06, H / 2, 0] });
  for (let r = 0; r <= 4; r++) p.push({ g: BX(3.3, 0.09, 0.9, 0.01), c: r === 0 ? D : TR, at: [0, RY(r) - 0.05, 0] });
  p.push({ g: BX(3.44, 0.1, 1.04, 0.02), c: D, at: [0, H + 0.03, 0] }, { g: BX(0.26, 0.42, 0.26), c: F, at: [0.9, H + 0.26, -0.1] }, { g: BX(0.34, 0.07, 0.34), c: TR, at: [0.9, H + 0.48, -0.1] });
  for (let i = 0; i < 26; i++) p.push({ g: BX(0.16, 0.075, 0.012), c: hexMix(F, i % 2 ? "#C77F72" : "#F6D3C4", 0.6), at: [-1.59 + 1.06 * (i % 4), 0.2 + 0.13 * i, 0.43] });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) p.push({ g: BX(0.24, 0.3, 0.02), c: "#33479C", at: [RX(c) + 0.22, RY(r) + 0.5, -0.4] }, { g: BX(0.29, 0.03, 0.04), c: "#FFFFFF", at: [RX(c) + 0.22, RY(r) + 0.34, -0.39] }, { g: BX(0.02, 0.3, 0.03), c: "#FFFFFF", at: [RX(c) + 0.22, RY(r) + 0.5, -0.39] });
  return p;
});
const miniBedGeo = () => build("hj-mb", () => [{ g: BX(0.76, 0.08, 0.36, 0.02), c: "#C99160", at: [0, 0.12, 0] }, { g: BX(0.72, 0.08, 0.34, 0.03), c: "#FFFDF6", at: [0, 0.18, 0] }, { g: BX(0.045, 0.36, 0.38, 0.015), c: "#B07A4C", at: [-0.38, 0.2, 0] }, { g: BX(0.045, 0.24, 0.38, 0.015), c: "#B07A4C", at: [0.38, 0.14, 0] }, { g: BX(0.17, 0.06, 0.28, 0.028), c: "#FFFFFF", at: [-0.27, 0.245, 0] }]);
const Mini: React.FC<{ i: number; j: number; lit: number; t: number }> = ({ i, j, lit, t }) => {
  const R = ROOMS[i], c = i % 3, r = Math.floor(i / 3), k = R.w === "baby" ? 0.8 : R.w === "kid" ? 0.86 : 1, ink = gloss("#2B2530"), up = lit > 0.5, skin = clay(PAPER.skin, { rough: 0.55 }), hair = clay(R.hair, { rough: 0.8 }), wool = clay(R.cover, { rough: 0.95 });
  return (
    <group position={[RX(c), RY(r), 0]}>
      <RBox at={[0, 0.4, -0.42]} size={[1.0, 0.82, 0.03]} r={0.004} mat={clay(hexMix(R.wall, "#FFD98F", 0.85 * lit), { emissive: "#FFC466", glow: r10(0.42 * lit), rough: 0.95 })} shadow={false} />
      <group position={[-0.08, 0, 0.05]}>
        <Built g={miniBedGeo()} />
        <group position={[-0.26, 0.315 + 0.12 * j, 0.03]} rotation={[-0.15, 0.1, 0.3 * (1 - lit) - 0.1 * j]} scale={k}>
          <Ball at={[0, 0, 0]} r={[0.098, 0.1, 0.094]} mat={skin} />
          {R.w === "baby" ? <Ball at={[0.01, 0.095, 0.03]} r={[0.03, 0.016, 0.02]} mat={hair} /> : <mesh geometry={once("hj-cap", () => new THREE.SphereGeometry(0.106, 24, 14, 0, Math.PI * 2, 0, 1.35))} material={hair} rotation={[-0.62, 0, 0]} />}
          {R.w === "gran" ? <Ball at={[0, 0.12, -0.03]} r={0.045} mat={hair} /> : null}{R.w === "grandpa" ? <Ball at={[0, -0.062, 0.06]} r={[0.062, 0.05, 0.04]} mat={hair} /> : null}
          {R.w === "hero" ? [[-0.07, 0.06], [0, 0.09], [0.07, 0.06], [-0.1, 0.01], [0.1, 0.01]].map(([x, y], q) => <Ball key={q} at={[x, y, 0.02]} r={0.045} mat={hair} />) : null}{R.w === "woman" ? [-1, 1].map((e) => <Seg key={e} a={[e * 0.09, 0.03, 0]} b={[e * 0.1, -0.08, -0.01]} r={0.03} mat={hair} />) : null}
          {[-1, 1].map((e) => up ? <Ball key={e} at={[e * 0.036, 0.012, 0.088]} r={[0.011, 0.016, 0.008]} mat={ink} shadow={false} /> : <Seg key={e} a={[e * 0.022, 0.008, 0.092]} b={[e * 0.05, 0.01, 0.084]} r={0.0045} mat={ink} shadow={false} />)}
          {up ? <Ball at={[0, -0.034, 0.09]} r={[0.013, 0.015, 0.006]} mat={gloss("#7A2230")} shadow={false} /> : <Seg a={[-0.014, -0.034, 0.092]} b={[0.014, -0.034, 0.092]} r={0.004} mat={ink} shadow={false} />}
        </group>
        <group position={[0.06, 0.235 + 0.09 * j, 0]} rotation={[0, 0, 0.12 * j]}><Ball at={[0, 0, 0]} r={[0.27, 0.085 * (1 + 0.5 * j), 0.165]} mat={wool} /><Ball at={[0.12, 0.012 + 0.05 * j, 0.03]} r={[0.17, 0.075, 0.13]} mat={wool} /><Ball at={[0.25, 0.03 + 0.09 * j, 0.06]} r={[0.06, 0.07, 0.05]} mat={wool} /></group>
        {R.w === "kid" ? <group position={[-0.1, 0.33 + 0.16 * j, 0.13]} rotation={[0, 0, 0.6 * j]}><Ball at={[0, 0, 0]} r={0.04} mat={clay("#B07A4C")} />{[-1, 1].map((e) => <Ball key={e} at={[e * 0.03, 0.035, 0]} r={0.016} mat={clay("#B07A4C")} />)}</group> : null}
        {R.w === "baby" ? [-0.3, -0.15, 0, 0.15, 0.3].map((x) => <Seg key={x} a={[x, 0.1, 0.19]} b={[x, 0.36, 0.19]} r={0.009} mat={clay("#FFFFFF")} />).concat([<Seg key="r" a={[-0.36, 0.37, 0.19]} b={[0.36, 0.37, 0.19]} r={0.012} mat={clay("#FFFFFF")} />]) : null}
      </group>
      <Ball at={[0.4, 0.42, 0.0]} r={0.035} mat={clay("#FFE7B0", { emissive: "#FFCF6B", glow: r10(1.3 * lit) })} shadow={false} /><Seg a={[0.4, 0.0, 0]} b={[0.4, 0.39, 0]} r={0.008} mat={metal("#D9B45A")} />
      <Bolt at={[-0.02, 0.6 + 0.03 * Math.sin(t * 20), 0.25]} s={0.36 * j} rot={0.15} />
    </group>
  );
};
const HSTARS = STARS.map((s) => ({ p: [(s.x - 0.5) * 13, 0.2 + s.y * 9, -4] as V3, r: 0.018 * s.r + 0.006 }));
const House: React.FC<{ t: number; at: (i: number) => number[]; quest?: number; children?: React.ReactNode }> = ({ t, at, quest = 0, children }) => (
  <>
    <RBox at={[0, -0.13, 5.9]} size={[14, 0.2, 16.2]} r={0.02} mat={clay("#5C7A6A", { rough: 0.95 })} />
    <Built g={houseGeo()} />
    {ROOMS.map((_, i) => { const A = at(i), j = Math.max(0, ...A.map((a) => jerk(t, a, 4.5))), lit = Math.max(0, ...A.map((a) => ramp(t, a + 0.05, 0.18) * (1 - ramp(t, a + 3.6, 0.8)))); return <Mini key={i} i={i} j={j} lit={lit} t={t} />; })}
    <Swarm pts={HSTARS} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} shadow={false} />
    <group scale={1 - quest}><Moon at={[-2.55, 3.75, -2.5]} r={0.34} /></group>
    {[[-2.35, 0.75], [2.4, 0.9], [-3.1, 1.0], [3.2, 0.8]].map(([x, s], i) => <group key={i} position={[x, -0.05, -0.4]} scale={s}><Seg a={[0, 0, 0]} b={[0, 0.7, 0]} r={0.06} mat={clay("#6B5147")} />{[[0, 1.1, 0.42], [0.25, 0.85, 0.3], [-0.26, 0.88, 0.3]].map(([a, b, r], q) => <Ball key={q} at={[a, b, 0]} r={r} mat={clay(["#4B7F62", "#3F7056"][q % 2], { rough: 0.95 })} />)}</group>)}
    {children}
  </>
);
const Everyone: React.FC<ShotP> = ({ t, T }) => {
  const wave = (i: number) => { const r = Math.floor(i / 3), c = i % 3; if (i === 4) return [T.common.start - 1]; if (r === 2) return [T.ages - 0.05 + c * 0.36]; return [T.many - 0.25 + 0.17 * (Math.abs(r - 1) + Math.abs(c - 1)) + 0.12 * random(`wv${i}`)]; };
  const cam = shotAt(t, [{ at: 0, c: [0, RY(1) + 0.42, 0], h: 1.05, yaw: 0, pitch: 0.05 }, { at: T.alone - 0.25, dur: 1.35, c: [0, 1.95, 0], h: 4.05, yaw: -0.16, pitch: 0.03 }, { at: T.ages - 0.75, dur: 0.9, c: [0, RY(2) + 0.42, 0], h: 2.6, yaw: 0.06, pitch: 0.05 }]);
  return <Studio view={cam} at={[0, 1.8, 0]} area={4} floor={false} bg="#3F509B" light={2.0} ambient={0.9} keyDir={[-2.5, 5, 7]}><House t={t} at={wave} /></Studio>;
};

// ================================================================ what happens
const Muscle: React.FC<{ a: V3; b: V3; k: number; w?: number; hot?: number }> = ({ a, b, k, w = 1, hot = 0 }) => {
  const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize()), r = lerp(0.034, 0.064, k) * w;
  return <mesh position={A.addScaledVector(D, 0.5)} quaternion={q} scale={[r, L * lerp(0.5, 0.37, k), r]} geometry={once("hj-ms", () => new THREE.SphereGeometry(1, 24, 16))} material={gloss(hexMix(LIMP, MUSCLE, k), { emissive: "#D7263D", glow: r10(0.15 * k + 0.35 * hot) })} castShadow />;
};
// an arm that holds something up, and lets go
const ArmX: React.FC<{ k: number }> = ({ k }) => {
  const a = lerp(0.25, 1.95, smooth(k)), E: V3 = [0.02, 0.0, 0], W: V3 = [E[0] + 0.62 * Math.sin(a) * 0.55 + 0.2, E[1] - 0.5 * Math.cos(a), 0], S: V3 = [-0.62, 0.12, 0], bone = clay("#FFF6E6", { rough: 0.5 });
  return (
    <group>
      <Seg a={S} b={E} r={0.17} r2={0.13} mat={clay("#F7CBA6", { opacity: 0.4 })} shadow={false} /><Seg a={E} b={W} r={0.13} r2={0.09} mat={clay("#F7CBA6", { opacity: 0.4 })} shadow={false} />
      <Seg a={S} b={E} r={0.035} mat={bone} /><Seg a={E} b={W} r={0.03} mat={bone} /><Ball at={E} r={0.055} mat={bone} />
      <group position={[0, 0.07 - 0.02 * (1 - k), 0.06]}><Muscle a={[S[0] + 0.06, S[1], 0]} b={[E[0] + 0.0, E[1] + 0.01, 0]} k={k} w={2.0} /></group><group position={[0, -0.04, 0.05]}><Muscle a={[S[0] + 0.1, S[1] - 0.04, 0]} b={[E[0] - 0.02, E[1] - 0.03, 0]} k={k * 0.7} w={1.3} /></group>
      <Muscle a={[E[0] + 0.02, E[1], 0.07]} b={[W[0], W[1], 0.05]} k={k} w={1.4} /><Ball at={W} r={[0.1, 0.1, 0.08]} mat={clay(PAPER.skin)} />
    </group>
  );
};
const PhoneFall: React.FC<ShotP> = ({ t, T }) => {
  const loose = smooth((t - T.slowly + 0.1) / (T.relax - T.slowly + 0.25)), drop = clamp01((t - T.relax - 0.12) / 0.24), hit = t > T.relax + 0.36, sq = bump(t, T.relax + 0.36, 0.35);
  const let1 = smooth((t - T.relax - 0.1) / 0.6), dip = 0.05 * loose + 0.012 * Math.sin(t * 2) * (1 - loose);
  const hold: [V3, V3] = [[-0.1, 1.1 - dip, -0.5], [0.1, 1.1 - dip, -0.5]], down: [V3, V3] = [[-0.4, 0.66, -0.42], [0.42, 0.66, -0.55]];
  const H = [0, 1].map((i) => [0, 1, 2].map((q) => lerp(hold[i][q], down[i][q], let1)) as V3) as [V3, V3];
  const s: Sleep = { hands: H, yaw: -0.1, nod: -0.06 * sq, face: { eyes: hit ? 0.04 : lerp(0.75, 0.12, loose), smile: hit ? -0.1 : 0.2, brow: hit ? 0.3 : lerp(0.2, -0.3, loose), blush: 0.5, look: [0, 0.6] } };
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 0.9, 0], h: 1.8, yaw: 0.5, pitch: 0.24 }, { at: T.what.start, dur: 3, c: [-0.42, 0.93, 0], h: 1.28, yaw: 0.32, pitch: 0.24 }, { at: T.relax - 0.2, dur: 1.4, c: [-0.46, 0.88, 0], h: 1.12, yaw: 0.16 }]);
  const y = lerp(1.14 - dip, 0.95, drop * drop);
  return (
    <>
      <NightStudio view={cam} at={[-0.3, 0.6, 0]} area={1.9}>
        <Bedroom lamp={0.55} />
        <Bed t={t} s={s} hands={[let1 < 0.5 ? { i: 0, dir: [0.2, 0.8, -0.35], up: [-1, 0.2, 0], pose: "open" } : null, let1 < 0.5 ? { i: 1, dir: [-0.2, 0.8, -0.35], up: [1, 0.2, 0], pose: "open" } : null]}>
          <group position={[-0.55 - 0.13 * drop, y, 0.0]} rotation={[0.25 * drop, 0, lerp(-0.2, 0.12, drop)]}><RBox at={[0, 0, 0]} size={[0.3, 0.022, 0.16]} r={0.01} mat={gloss("#2B2F45")} /><RBox at={[0, -0.0125, 0]} size={[0.27, 0.004, 0.14]} r={0.001} mat={clay("#CFEBFF", { emissive: "#9FD6FF", glow: 1.1 })} shadow={false} /><Ball at={[-0.11, 0.013, 0.045]} r={[0.016, 0.004, 0.016]} mat={gloss("#5A6080")} /></group>
          {hit ? null : <Glow at={[-0.66, 0.99 - dip, 0.02]} r={0.26} a={0.22} c="#BFE4FF" />}
        </Bed>
        {sq > 0.02 ? [0, 1, 2, 3].map((i) => <Beam key={i} a={[-0.66 + 0.24 * Math.cos(0.6 + i * 0.65), 0.95 + 0.2 * Math.sin(0.6 + i * 0.65), 0.12]} b={[-0.66 + (0.24 + 0.12 * sq) * Math.cos(0.6 + i * 0.65), 0.95 + (0.2 + 0.12 * sq) * Math.sin(0.6 + i * 0.65), 0.12]} r={0.009} color="#FFFFFF" />) : null}
      </NightStudio>
      <Peep x={765} y={935} w={340} h={300} on={pop(t, T.falling + 0.35)} line={MUSCLE} bg="#FFF3EA" view={{ pos: [0.12, 0.08, 4], look: [0.02, 0.06, 0], fov: 19 }} at={[0, 0, 0]} area={1.2}><ArmX k={1 - loose} /></Peep>
      <Zs p={[-0.72, 1.12, 0.1]} view={cam} t={t} on={smooth((t - T.relax - 0.75) / 0.4)} />
    </>
  );
};
const Border: React.FC<ShotP> = ({ t, T }) => {
  const u = smooth((t - T.and + 0.1) / (T.sud2 - T.and + 0.35)), x = lerp(-0.86, 0.12, u), nt = smooth((x + 0.42) / 0.42), wob = nt > 0.3 ? 0.012 * Math.sin(t * 26) : 0;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.94, 0], h: 2.35, yaw: -0.12, pitch: 0.16 }, { at: T.and - 0.1, dur: 2.7, c: [0, 0.92, 0], h: 2.15, yaw: 0.1 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={2.6} floor={false} bg="#8FC7EC">
        <RBox at={[-5, 2.0, -1.6]} size={[10, 6, 0.1]} r={0.01} mat={clay("#A9DAF5", { rough: 1 })} shadow={false} /><RBox at={[5, 2.0, -1.6]} size={[10, 6, 0.1]} r={0.01} mat={clay("#46589F", { rough: 1 })} shadow={false} />
        <RBox at={[-5, -0.05, 5.75]} size={[10, 0.1, 16.5]} r={0.01} mat={clay("#F3D88A", { rough: 0.95 })} /><RBox at={[5, -0.05, 5.75]} size={[10, 0.1, 16.5]} r={0.01} mat={clay("#7468A8", { rough: 0.95 })} />
        <Ball at={[-0.72, 1.7, -1.4]} r={[0.2, 0.2, 0.08]} mat={clay("#FFD43B", { emissive: "#FFC21F", glow: 0.8 })} shadow={false} />{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + t * 0.3; return <Seg key={i} a={[-0.72 + 0.27 * Math.cos(a), 1.7 + 0.27 * Math.sin(a), -1.4]} b={[-0.72 + 0.35 * Math.cos(a), 1.7 + 0.35 * Math.sin(a), -1.4]} r={0.018} mat={clay("#FFD43B", { emissive: "#FFC21F", glow: 0.8 })} shadow={false} />; })}
        <Moon at={[0.74, 1.72, -1.42]} r={0.19} /><Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={STARS.slice(0, 30).map((s) => ({ p: [0.1 + s.x * 1.7, 0.75 + s.y * 1.9, -1.52] as V3, r: 0.009 * s.r + 0.003 }))} />
        {Array.from({ length: 7 }, (_, i) => <RBox key={i} at={[0, 0.006, -1.3 + i * 0.42]} size={[0.045, 0.012, 0.24]} r={0.004} mat={clay("#FFFFFF")} shadow={false} />)}
        <group position={[x, wob, 0.12]} rotation={[0, 0, wob * 1.5]} scale={0.66}>
          <group position={[0, 0.06, 0]}><Bed t={t} s={{ face: nt > 0.5 ? ASLEEP : { eyes: lerp(0.8, 0.2, nt * 2), smile: 0.6, blush: 0.5 }, yaw: -0.6 }} /></group>
          {[-1.0, 1.0].map((a) => [-0.46, 0.46].map((z) => <group key={`${a}${z}`} position={[a, 0.07, z]} rotation={[0, 0, -x * 9]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#3B3642")} castShadow><cylinderGeometry args={[0.075, 0.075, 0.05, 24]} /></mesh><RBox at={[0, 0, 0.026]} size={[0.1, 0.02, 0.01]} r={0.003} mat={clay("#D5DAE0")} shadow={false} /></group>))}
        </group>
        <Bolt at={[0.02, 1.42, 0.3]} s={0.44 * pop(t, T.sud2 - 0.05)} />
      </Studio>
      <Tag x={290} y={250} on={pop(t, T.and + 0.15)} size={56} bg="#FFE08A">արթուն</Tag><Tag x={790} y={250} on={pop(t, T.and + 0.55)} size={56} bg="#C9D6FF">քուն</Tag>
    </>
  );
};
// the body seen through: muscles, and a signal that runs into them
const Through: React.FC<{ t: number; J: number; k: number; sig: number; hot: number }> = ({ t, J, k, sig, hot }) => {
  const pose = sleepPose({ J, hop: 0.09 * J, yaw: -0.5 }), q = joints(pose), at = (p: THREE.Vector3): V3 => [XH + p.z, p.y + 0.02, -p.x], hi = (p: V3): V3 => [p[0], p[1] + 0.085, p[2]], L = 2.6;
  const spine: V3[] = [at(q.head), at(q.T(0, 0.45, 0)), at(q.T(0, 0.0, 0))], seg = (a: V3, b: V3, s0: number, key: string) => { const f = clamp01(sig * L - s0); return f <= 0 ? null : <Beam key={key} a={hi(a)} b={hi(b)} k={f * 1.6} r={0.02} color={JOLT} />; };
  return (
    <group>
      <Built g={bedGeo()} /><RBox at={[0, 0.425, 0]} size={[2.05, 0.2, 1.02]} r={0.07} mat={clay("#27357A", { rough: 0.9 })} /><Pillow c="#3A4A94" />
      <group position={[XH, 0, 0]} rotation={[0, Math.PI / 2, 0]}><Toy look={{ ghost: 0.22, logo: false }} pose={pose} /></group>
      <Glow at={at(q.head)} r={0.3} a={0.85 * smooth(sig * 5)} c="#FFD23F" />
      {q.arms.map((a, i) => <group key={i}><Muscle a={at(a.sh)} b={at(a.mid)} k={k} hot={hot} w={1.1} /><Muscle a={at(a.mid)} b={at(a.end)} k={k} hot={hot} w={0.9} />{seg(spine[1], at(a.sh), 0.5, `s${i}`)}{seg(at(a.sh), at(a.mid), 0.9, `u${i}`)}{seg(at(a.mid), at(a.end), 1.4, `f${i}`)}</group>)}
      {q.legs.map((a, i) => <group key={i}><Muscle a={at(a.h)} b={at(a.mid)} k={k} hot={hot} w={1.45} /><Muscle a={at(a.mid)} b={at(a.end)} k={k} hot={hot} w={1.15} />{seg(spine[2], at(a.h), 1.0, `h${i}`)}{seg(at(a.h), at(a.mid), 1.2, `t${i}`)}{seg(at(a.mid), at(a.end), 1.7, `c${i}`)}</group>)}
      {[-1, 1].map((s) => <group key={s}><Muscle a={at(q.T(s * 0.03, 0.4, 0.07))} b={at(q.T(s * 0.17, 0.4, 0.06))} k={k} hot={hot} w={1.5} /><Muscle a={at(q.T(s * 0.05, 0.06, 0.09))} b={at(q.T(s * 0.05, 0.3, 0.09))} k={k} hot={hot} w={1.0} /></group>)}
      {seg(spine[0], spine[1], 0.0, "n")}{seg(spine[1], spine[2], 0.45, "b")}
    </group>
  );
};
const Signal: React.FC<ShotP> = ({ t, T }) => {
  const sig = smooth((t - T.sig + 0.75) / 1.25) * 0.999, J = Math.max(jerk(t, T.contr, 3), 0.0), hot = J, k = lerp(0.12, 1, clamp01(J * 1.2));
  const cam = shotAt(t, [{ at: 0, c: [-0.02, 0.66, 0], h: 2.15, yaw: 0.34, pitch: 0.62 }, { at: T.sud2, dur: 2.6, c: [-0.02, 0.66, 0], h: 1.92, yaw: 0.12, pitch: 0.7 }, { at: T.contr, dur: 0.3, c: [-0.02, 0.72, 0], h: 2.05, yaw: 0.12, pitch: 0.6 }]);
  return (
    <>
      <NightStudio view={cam} at={[0, 0.6, 0]} area={2}><Bedroom lamp={0.7} /><Through t={t} J={J} k={k} sig={t > T.contr + 0.1 ? 0 : sig} hot={hot} /></NightStudio>
      <Tag x={540} y={236} on={pop(t, T.sig - 0.1) * (1 - ramp(t, T.contr - 0.2, 0.2))} size={58} bg="#FFE08A">կարճ ազդանշան</Tag><Tag x={540} y={236} on={pop(t, T.contr)} size={58} bg="#FBD5D0">մկանները կծկվում են</Tag>
    </>
  );
};
const OneLeg: React.FC<ShotP> = ({ t, T }) => {
  const a = T.only + 0.05, b = T.notWake - 0.35, J = Math.max(jerk(t, a, 6), 0.85 * jerk(t, b, 6)), s: Sleep = { J, near: 1, far: 0.06, arms: 0.02, face: ASLEEP, roll: 0.12, yaw: -0.7 };
  const cam = shotAt(t, [{ at: 0, c: [0.02, 0.74, 0], h: 2.05, yaw: 0.3, pitch: 0.34 }, { at: T.partW, dur: 1.9, c: [0.16, 0.78, 0], h: 1.72, yaw: 0.02, pitch: 0.3 }, { at: b + 0.1, dur: 1.5, c: [-0.16, 0.76, 0], h: 1.6, yaw: 0.2 }]);
  const f = Math.max(bump(t, a + 0.02, 0.62), 0.8 * bump(t, b + 0.02, 0.55)), woke = t > a + 0.05, y = catOn(REST, 0.5, 0.1);
  return (
    <>
      <NightStudio view={cam} at={[0, 0.6, 0]} area={2.1}>
        <Bedroom lamp={0.8} />
        <Bed t={t} s={s} />
        <Cat at={[0.5 + 0.03 * f, y + 0.6 * f, 0.1]} yaw={-0.35} rot={[0.3 * f, 1.2 * f, 0.4 * f]} t={t} eyes={woke ? 1 : 0} shock={f} s={1.05} />
        <Bolt at={[0.86, 1.12, 0.2]} s={0.34 * Math.max(jerk(t, a, 3), jerk(t, b, 3))} rot={-0.4} />
      </NightStudio>
      <Zs p={[-0.66, 1.0, 0.15]} view={cam} t={t} on={1} />
    </>
  );
};
const VSTARS = Array.from({ length: 90 }, (_, i) => ({ x: (random(`vx${i}`) - 0.5) * 7, y: random(`vy${i}`) * 6, z: -1 - 3 * random(`vz${i}`), r: 0.012 + 0.02 * random(`vr${i}`) }));
const Extras: React.FC<ShotP> = ({ t, T }) => {
  const f = t - T.some, fl = t > T.flash ? Math.exp(-(t - T.flash) * 3.2) : 0, bg0 = smooth((t - T.bang + 0.25) / 0.2), clash = clamp01((t - T.bang + 0.08) / 0.12), ring = t > T.bang + 0.04 ? Math.exp(-(t - T.bang) * 2.2) : 0;
  const w = (a: number, p = 0) => Math.sin(t * a + p), ears = bg0;
  const pose: ToyPose = { lean: 0.1 * w(4), feet: [{ p: [-0.22, 0.12 + 0.08 * w(9), 0.2 + 0.14 * w(9)], pitch: 0.4 }, { p: [0.22, 0.12 - 0.08 * w(9), -0.12 - 0.14 * w(9)], pitch: 0.5 }], arms: ears > 0.5 ? [{ to: [-0.24, 1.57, 0.03], pole: [-1, 0.2, 0.1] }, { to: [0.24, 1.57, 0.03], pole: [1, 0.2, 0.1] }] : [{ to: [-0.5, 1.5 + 0.12 * w(11), 0.1], pole: [-0.5, -1, 0] }, { to: [0.5, 1.5 + 0.12 * w(11, 2), 0.1], pole: [0.5, -1, 0] }],
    head: { pitch: -0.05, yaw: 0.1 * w(5) }, face: bg0 > 0.5 ? { eyes: 0.08, worry: 1, smile: -1 } : { eyes: 1, open: 0.8, brow: 1 } };
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.9, yaw: 0.15, pitch: 0.3 }, { at: T.some, dur: 2.6, c: [0, 1.0, 0], h: 2.3, yaw: -0.1, pitch: 0.34 }, { at: T.bang - 0.35, dur: 0.45, c: [0, 1.25, 0], h: 1.75, yaw: 0, pitch: 0.12 }]);
  const lid = (s: 1 | -1) => <group position={[s * lerp(0.95, 0.4, clash) + 0.006 * ring * w(90), 1.56, 0.18]} rotation={[0, -s * 0.75, 0]}><group rotation={[0, 0, -s * Math.PI / 2]}><Lathe at={[0, 0, 0]} name="hj-lid" pts={[[0, 0.06], [0.29, 0.0], [0.305, 0], [0.3, 0.012], [0.2, 0.06], [0.06, 0.085], [0, 0.09]]} mat={metal("#E6B84C", { side: THREE.DoubleSide })} /><Ball at={[0, 0.12, 0]} r={0.04} mat={gloss("#B9503F")} /></group></group>;
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.2} floor={false} bg="#434A97" light={2.2}>
        <Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={VSTARS.map((s) => ({ p: [s.x, ((s.y + f * 2.6) % 6) - 2, s.z] as V3, r: s.r }))} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => { const y = ((random(`st${i}`) * 3 + f * 5) % 3) - 0.6, x = -0.95 + i * 0.32; return <Beam key={i} a={[x, y, -0.5]} b={[x, y + 0.5, -0.5]} r={0.008} color="#B9C6FF" />; })}
        <group position={[0, 0.06 * w(3), 0]} rotation={[0.24, 0, 0.16 * w(2.3) * (1 - bg0)]}>
          <group position={[0, 0, 0]}><Person look={PJ} pose={pose} hands={ears > 0.5 ? [{ i: 0, dir: [0.2, 1, 0], up: [-1, 0.1, 0], pose: "flat" }, { i: 1, dir: [-0.2, 1, 0], up: [1, 0.1, 0], pose: "flat" }] : [{ i: 0, dir: [-0.6, 0.8, 0], up: [0, 0.1, -1], pose: "open" }, { i: 1, dir: [0.6, 0.8, 0], up: [0, 0.1, -1], pose: "open" }]} /></group>
          {bg0 > 0.02 ? <group scale={bg0}>{lid(-1)}{lid(1)}</group> : null}
        </group>
        <group position={[0.72, 0.42 + 0.1 * w(2.1), -0.25]} rotation={[0.5, t * 1.1, 0.6]} scale={0.8 * (1 - bg0)}><Pillow at={[0, 0, 0]} /></group>
        <group position={[-0.72, 1.55 + 0.1 * w(2.6, 1), -0.2]} rotation={[t * 1.6, 0.4, 0.5]} scale={1 - bg0}><RBox at={[0, 0, 0]} size={[0.13, 0.05, 0.3]} r={0.024} mat={clay("#E8765C")} /><Ball at={[0, 0.045, 0.07]} r={[0.07, 0.045, 0.08]} mat={clay("#F6B08E")} /></group>
        {fl > 0.03 ? <group position={[0.1, 1.72, -0.45]} rotation={[0, 0, t * 2]}>{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, R = (i % 2 ? 0.62 : 1.0) * (1.2 - 0.4 * fl); return <mesh key={i} position={[R * 0.5 * Math.cos(a), R * 0.5 * Math.sin(a), 0]} rotation={[0, 0, a - Math.PI / 2]} scale={[1, R, 1]} geometry={once("hj-ray", () => new THREE.ConeGeometry(0.055, 1, 12))} material={clay("#FFF6C8", { emissive: "#FFF0A8", glow: 1.4 })} />; })}</group> : null}
        {ring > 0.05 ? [-1, 1].map((s) => [0, 1].map((i) => { const q = ((t - T.bang) * 1.6 + i * 0.5) % 1; return <Arcs key={`${s}${i}`} at={[s * (0.62 + 0.4 * q), 1.62 + 0.18 * q, 0.2]} dir={[s, 0.35, 0]} s={0.22 + 0.16 * q} k={ring > 0.1 ? 1 - q : ring} />; })) : null}
      </Studio>
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: 0.85 * clamp01(fl * 1.3 - 0.3) }} />
      <Tag x={540} y={236} on={pop(t, T.some + 0.05)} size={58}>երբեմն</Tag>
    </>
  );
};

// ================================================================ why? three explanations that do not weigh the same
const Shrug: React.FC<ShotP> = ({ t, T }) => {
  const q = pop(t, T.why.start), k = smooth((t - T.dunno + 0.25) / 0.35), cam = shotAt(t, [{ at: 0, c: [0.0, 1.02, 0], h: 2.05, yaw: 0.7, pitch: 0.14 }, { at: T.why.start, dur: 3.8, c: [0.02, 1.08, 0], h: 1.75, yaw: 0.98, pitch: 0.12 }]);
  const s: Sleep = { sit: 1, yaw: -0.25, roll: 0.14 * k, face: { eyes: 1, brow: 0.9, smile: lerp(0.1, -0.3, k), worry: 0.3, look: [0, k > 0.5 ? 0 : 0.8] }, hands: [[lerp(-0.26, -0.42, k), lerp(0.72, 1.06, k), lerp(0.2, 0.18, k)], [lerp(0.26, 0.42, k), lerp(0.72, 1.06, k), lerp(0.2, 0.18, k)]] };
  return (
    <NightStudio view={cam} at={[0, 0.6, 0]} area={2.2}>
      <Bedroom win={[0.0, 1.7, -1.32]} />
      <Bed t={t} s={s} hands={k > 0.3 ? [{ i: 0, dir: [-0.8, 0.25, 0.5], up: [0, -1, 0], pose: "open" }, { i: 1, dir: [0.8, 0.25, 0.5], up: [0, -1, 0], pose: "open" }] : []} />
      <Cat at={[0.62, 0.63, -0.02]} yaw={0.6} t={t} eyes={1} s={0.95} />
      <group position={[-0.02, 1.93, 0]} rotation={[0, 0.9, 0]}><QMark at={[0, 0, 0]} s={0.42 * q} yaw={0.22 * Math.sin(t * 2)} glow={0.2} /></group>
    </NightStudio>
  );
};
const TinyTree: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Lathe at={[0, 0, 0]} name="hj-tpot" pts={[[0, 0], [0.12, 0], [0.16, 0.1], [0, 0.1]]} mat={clay("#C9765A")} />
    <Seg a={[0, 0.08, 0]} b={[0, 0.34, 0]} r={0.035} r2={0.025} mat={clay("#8A5F3F")} /><Seg a={[0, 0.25, 0]} b={[0.16, 0.3, 0.03]} r={0.022} mat={clay("#8A5F3F")} />
    {[[0, 0.5, 0.15], [-0.12, 0.42, 0.11], [0.1, 0.45, 0.11], [0.02, 0.6, 0.1]].map(([x, y, r], i) => <Ball key={i} at={[x, y, -0.02]} r={r} mat={clay(["#5FA04A", "#7DB862"][i % 2], { rough: 0.9 })} />)}
    <group position={[0.15, 0.345, 0.05]} rotation={[0, 0.3, 0.1 * Math.sin(t * 2)]}><Ball at={[0, 0, 0]} r={[0.06, 0.035, 0.04]} mat={clay("#7A5238")} /><Ball at={[0.05, 0.025, 0.02]} r={0.034} mat={clay("#7A5238")} /><Ball at={[0.055, 0.018, 0.047]} r={[0.02, 0.018, 0.012]} mat={clay("#D9A880")} /></group>
  </group>
);
const Book: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}><RBox at={[0, 0.1, 0]} size={[0.44, 0.17, 0.32]} r={0.012} mat={clay("#FFF8EA")} />{[0.008, 0.192].map((y) => <RBox key={y} at={[0, y, 0]} size={[0.47, 0.022, 0.35]} r={0.008} mat={clay("#2F6F9F")} />)}<RBox at={[-0.232, 0.1, 0]} size={[0.02, 0.2, 0.35]} r={0.008} mat={clay("#2F6F9F")} />
    <RBox at={[0, 0.206, 0]} size={[0.15, 0.006, 0.05]} r={0.002} mat={clay("#FFFFFF")} /><RBox at={[0, 0.206, 0]} size={[0.05, 0.006, 0.15]} r={0.002} mat={clay("#FFFFFF")} />
    <RBox at={[0.0, 0.1, 0.178]} size={[0.3, 0.012, 0.004]} r={0.001} mat={clay("#E3D7BD")} shadow={false} /></group>
);
const Rumour: React.FC<{ t: number }> = ({ t }) => (
  <group position={[0, 0.33, 0]} scale={1 + 0.02 * Math.sin(t * 3)}>
    {[[0, 0, 0.17], [0.16, 0.02, 0.13], [-0.16, 0.02, 0.13], [0.07, 0.1, 0.13], [-0.08, 0.1, 0.13], [0.1, -0.08, 0.11], [-0.08, -0.08, 0.12]].map(([x, y, r], i) => <Ball key={i} at={[x, y, 0]} r={[r, r * 0.9, r * 0.75]} mat={clay("#FFFFFF", { rough: 0.8 })} />)}
    <Ball at={[-0.17, -0.2, 0]} r={0.045} mat={clay("#FFFFFF")} /><Ball at={[-0.22, -0.27, 0]} r={0.026} mat={clay("#FFFFFF")} />
    {[-0.1, 0, 0.1].map((x, i) => <Ball key={x} at={[x, 0.02 + 0.02 * Math.sin(t * 6 - i), 0.135]} r={0.028} mat={clay("#8A8194")} shadow={false} />)}
  </group>
);
const Spring: React.FC<{ y0: number; y1: number }> = ({ y0, y1 }) => <>{Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, lerp(y0, y1, (i + 0.5) / 9), 0]} rotation={[Math.PI / 2 + 0.16, 0, 0]} material={metal("#AEB6C0")}><torusGeometry args={[0.042, 0.0085, 8, 24]} /></mesh>)}</>;
const Scales: React.FC<ShotP> = ({ t, T }) => {
  const settle = clamp01((t - T.unequal + 0.25) / 1.1), e = settle <= 0 ? 0 : 1 - Math.exp(-5 * settle) * Math.cos(11 * settle), W = [0.24, 0.03, 0.5], Y = 1.72;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.06, 0], h: 2.45, yaw: -0.2, pitch: 0.06 }, { at: T.three, dur: 3.4, c: [0, 1.02, 0], h: 2.08, yaw: 0.1 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2}>
        <Seg a={[-1.12, Y + 0.12, -0.05]} b={[1.12, Y + 0.12, -0.05]} r={0.045} mat={clay("#B07A4C")} />{[-1.1, 1.1].map((x) => <Seg key={x} a={[x, 0, -0.05]} b={[x, Y + 0.12, -0.05]} r={0.04} mat={clay("#B07A4C")} />)}{[-1.1, 1.1].map((x) => <RBox key={x} at={[x, 0.03, -0.05]} size={[0.16, 0.06, 0.6]} r={0.02} mat={clay("#9A6840")} />)}
        {[-0.7, 0, 0.7].map((x, i) => { const on = pop(t, T.three + 0.05 + 0.28 * i), d = 0.16 * clamp01(on) * (1 - e) + W[i] * e, y = Y - 0.42 - d, a = -(d / 0.6) * Math.PI * 1.5; return (
          <group key={x} position={[x, 0, 0]}>
            <Seg a={[0, Y + 0.1, 0]} b={[0, Y - 0.02, 0]} r={0.01} mat={metal()} />
            <mesh position={[0, Y - 0.14, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#D9534F")} castShadow><cylinderGeometry args={[0.16, 0.16, 0.07, 44]} /></mesh><mesh position={[0, Y - 0.14, 0.034]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF")}><cylinderGeometry args={[0.135, 0.135, 0.07, 44]} /></mesh>
            {Array.from({ length: 10 }, (_, q) => { const b = Math.PI / 2 - (q / 10) * Math.PI * 1.7; return <Seg key={q} a={[0.105 * Math.cos(b), Y - 0.14 + 0.105 * Math.sin(b), 0.072]} b={[0.124 * Math.cos(b), Y - 0.14 + 0.124 * Math.sin(b), 0.072]} r={0.004} mat={clay("#2E2933")} shadow={false} />; })}
            <Seg a={[0, Y - 0.14, 0.078]} b={[0.095 * Math.cos(Math.PI / 2 + a), Y - 0.14 + 0.095 * Math.sin(Math.PI / 2 + a), 0.078]} r={0.007} mat={clay("#2E2933")} shadow={false} />
            <Spring y0={Y - 0.3} y1={y + 0.02} />
            {[-1, 1].map((s) => <Seg key={s} a={[0, y, 0]} b={[s * 0.25, y - 0.42, 0]} r={0.0065} mat={metal()} />)}<Lathe at={[0, y - 0.45, 0]} name="hj-pan" pts={[[0, 0], [0.18, 0.005], [0.27, 0.035], [0.275, 0.045], [0.26, 0.042], [0.17, 0.018], [0, 0.014]]} mat={metal("#D5DAE0")} />
            <group position={[0, y - 0.43, 0]} scale={Math.min(1.05, on)}>{i === 0 ? <TinyTree t={t} /> : i === 1 ? <Rumour t={t} /> : <Book s={0.95} />}</group>
          </group>
        ); })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.threeW - 0.1)} size={62} bg="#FFE08A">3 բացատրություն</Tag>
    </>
  );
};

// ================================================================ 1: the tree
const treeGeo = () => build("hj-tree", () => {
  const p: Part[] = [], G = ["#3F7F5E", "#2F6C50", "#4C9069", "#37775A"];
  const blob = (x: number, y: number, z: number, r: number, i: number) => p.push({ g: SP(1), c: G[i % 4], at: [x, y, z], s: [r, r * 0.78, r * 0.9] });
  for (let i = 0; i < 34; i++) blob(-2.4 + 4.6 * random(`tx${i}`), 5.0 + 1.0 * random(`ty${i}`) + 0.25 * Math.sin(i), -1.7 + 1.0 * random(`tz${i}`), 0.42 + 0.3 * random(`tr${i}`), i);
  for (const [x, y, z, r] of [[1.62, 2.86, -0.1, 0.26], [1.85, 2.68, 0.0, 0.2], [1.45, 2.98, -0.3, 0.2], [-1.75, 3.3, -0.3, 0.42], [-2.0, 2.9, -0.4, 0.3], [1.55, 4.75, -0.75, 0.3], [1.8, 4.6, -0.7, 0.24]]) blob(x, y, z, r, Math.round(x * 7 + 40));
  for (let i = 0; i < 26; i++) { const x = -4 + 8 * random(`gx${i}`); p.push({ g: SP(1), c: ["#35614F", "#3E7059", "#2D5645"][i % 3], at: [x, -0.05, -1.4 - 2.4 * random(`gz${i}`)], s: [0.6 + 0.5 * random(`gs${i}`), 0.3 + 0.35 * random(`gt${i}`), 0.5] }); }
  return p;
});
const Ape: React.FC<{ skin: string; fur: string; big?: boolean; jaw?: number }> = ({ skin, fur, big, jaw = 0 }) => (
  <group>
    <Ball at={[0, -0.075, 0.135]} r={[0.105, 0.078, 0.1]} mat={clay(skin, { rough: 0.6 })} /><Ball at={[0, -0.02, 0.185]} r={[0.04, 0.022, 0.03]} mat={clay(skin, { rough: 0.6 })} />{[-1, 1].map((e) => <Ball key={e} at={[e * 0.014, -0.025, 0.213]} r={0.0065} mat={gloss("#4A2E22")} shadow={false} />)}
    <Seg a={[-0.095, 0.085, 0.172]} b={[0.095, 0.085, 0.172]} r={0.024} mat={clay(fur, { rough: 0.9 })} />
    {jaw > 0.1 ? <Ball at={[0, -0.105, 0.218]} r={[0.036, 0.01 + 0.028 * jaw, 0.016]} mat={gloss("#5A1B2A")} shadow={false} /> : <Seg a={[-0.045, -0.098, 0.217]} b={[0.045, -0.098, 0.217]} r={0.0055} mat={gloss("#4A2E22")} shadow={false} />}
    {[-1, 1].map((e) => <Ball key={e} at={[e * 0.215, 0.01, -0.01]} r={[big ? 0.05 : 0.03, big ? 0.075 : 0.05, 0.045]} mat={clay(skin, { rough: 0.6 })} />)}
    {[-0.12, -0.05, 0.03, 0.1].map((x, i) => <Seg key={x} a={[x, 0.19, 0.03]} b={[x * 1.25, 0.245 + 0.012 * (i % 2), 0.0]} r={0.03} r2={0.01} mat={clay(fur, { rough: 0.95 })} />)}
  </group>
);
const PRONE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)));
const FURS: ToyLook = { top: "#8A6044", legs: "#8A6044", shoes: "#C99A73", skin: "#C99A73", hair: "#6E4A33", style: "short", logo: false };
const TreeNight: React.FC<ShotP> = ({ t, T }) => {
  const limp = smooth((t - T.loose + 0.1) / 1.2), sl = smooth((t - T.loose - 0.7) / (T.save - T.loose - 0.75)), sv = clamp01((t - T.save + 0.02) / 0.14), J = jerk(t, T.save, 3.5), phi = 0.62 * sl * (1 - sv) - 0.1 * J, br = 0.008 * Math.sin(t * 2.2);
  const cam = shotAt(t, [{ at: 0, c: [0.15, 2.9, 0], h: 4.9, yaw: -0.22, pitch: 0.0 }, { at: T.tree.start, dur: 3.4, c: [0.1, 3.0, 0], h: 4.3, yaw: 0.02 }, { at: T.anc - 0.2, dur: 1.4, c: [-0.08, 2.62, 0], h: 1.85, yaw: 0.14, pitch: 0.16 }, { at: T.today - 0.15, dur: 0.95, c: [0.62, 4.4, -0.4], h: 1.5, yaw: -0.12, pitch: 0.2 }, { at: T.loose - 0.35, dur: 0.9, c: [-0.05, 2.5, 0], h: 1.85, yaw: 0.16, pitch: 0.08 }, { at: T.slip - 0.15, dur: 0.8, c: [0, 1.95, 0], h: 2.75, yaw: 0.05, pitch: 0.06 }, { at: T.save - 0.15, dur: 0.4, c: [-0.02, 2.55, 0], h: 1.9, yaw: 0.14 }]);
  const reach = (s: number): V3 => sv > 0.02 ? [s * lerp(0.3, 0.13, sv), 1.2, lerp(0.42, 0.44, sv)] : [s * 0.3, lerp(1.2, 1.12, limp), lerp(0.38, 0.47, limp) + 0.02 * limp * Math.sin(t * 5 + s)];
  const leg = (s: number) => ({ p: [s * lerp(0.23, 0.16, sv), lerp(0.36, 0.3, limp), lerp(0.24, 0.36, limp * (1 - sv))] as V3, pitch: 0.7 });
  const fall = clamp01((t - T.slip) / 1.1), gA = during(t, T.slip, T.save + 0.05, 0.2);
  const face: ToyPose["face"] = t > T.save ? { eyes: 1, brow: 1, blush: 0 } : { eyes: 0.05, blush: 0 };
  return (
    <>
      <Studio view={cam} at={[0, 2.3, 0]} area={3.6} floor={false} bg="#4A5DA8" light={2.1} ambient={0.95} keyColor="#EAF0FF" keyDir={[2.6, 5.5, 5]}>
        <Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={STARS.map((s) => ({ p: [(s.x - 0.5) * 11, 0.6 + s.y * 7, -5.5] as V3, r: 0.022 * s.r + 0.006 }))} />
        <Moon at={[1.15, 3.35, -5]} r={0.62} />
        <RBox at={[0, -0.35, 4.5]} size={[16, 0.4, 19]} r={0.05} mat={clay("#3E6B58", { rough: 0.95 })} />
        <Built g={treeGeo()} />
        <Tube name="hj-trunk" pts={[[-1.55, -0.3, -0.25], [-1.35, 1.0, -0.25], [-1.2, 2.3, -0.25], [-0.95, 3.7, -0.4], [-0.6, 5.4, -0.75]]} r={0.33} mat={clay("#7A5B49", { rough: 0.95 })} />
        <Tube name="hj-branch" pts={[[-1.3, 2.05, -0.2], [-0.8, 2.34, -0.05], [-0.1, 2.4, 0], [0.7, 2.44, 0], [1.6, 2.68, -0.1]]} r={0.145} mat={clay("#86664F", { rough: 0.95 })} />
        <Tube name="hj-branch2" pts={[[-1.0, 3.45, -0.38], [-0.4, 4.0, -0.45], [0.4, 4.14, -0.5], [1.1, 4.27, -0.6], [1.65, 4.65, -0.7]]} r={0.1} mat={clay("#7A5B49", { rough: 0.95 })} />
        {[[-1.62, 1.5, 0.05], [-1.35, 2.7, 0.02], [-1.1, 3.4, -0.1]].map(([x, y, z], i) => <Ball key={i} at={[x + 0.1, y, z]} r={[0.05, 0.08, 0.03]} mat={clay("#5E4436", { rough: 0.95 })} shadow={false} />)}
        {/* the ancestor asleep on the branch */}
        <group position={[0, 2.4, 0]} rotation={[phi, 0, 0]}><group position={[-1.12, 0.27 + br + 0.05 * J, 0]} quaternion={PRONE}>
          <Toy look={FURS} pose={{ arms: [{ to: reach(-1), pole: [-1, 0, 0.3] }, { to: reach(1), pole: [1, 0, 0.3] }], feet: [leg(-1), leg(1)], head: { yaw: -1.22, pitch: -0.12 - 0.25 * J, roll: 0.1 }, face }} onHead={<Ape skin="#D3A37B" fur="#6E4A33" jaw={t > T.save ? 0.8 : 0} />} />
        </group></group>
        {gA > 0.02 ? <group position={[-0.25 + 0.15 * fall, lerp(2.2, 0.75, fall * fall), 0.55]} rotation={[0, 0, -1.2 - 1.3 * fall]}><group position={[0, -0.9, 0]}><Toy look={{ ghost: r10(0.5 * gA) }} pose={{ arms: [{ to: [-0.45, 1.55, 0.1], pole: [-1, 0, 0] }, { to: [0.45, 1.5, 0.15], pole: [1, 0, 0] }], feet: [{ p: [-0.25, 0.15, 0.1] }, { p: [0.25, 0.05, -0.1] }] }} /></group></group> : null}
        {/* the chimpanzee in its nest */}
        <group position={[0.66, 4.28, -0.36]}>
          {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.015 * (i % 2), 0.04 + i * 0.045, 0]} rotation={[Math.PI / 2 + 0.07 * (i - 1.5), 0.06 * (i % 2 ? 1 : -1), i]} scale={[1, 0.78, 1]} material={clay(["#7C5C40", "#5E8A4E", "#8A6A48", "#4F7B45"][i], { rough: 0.95 })} castShadow><torusGeometry args={[0.36 + 0.02 * i, 0.05, 10, 30]} /></mesh>)}
          {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return i > 2 && i < 8 ? null : <Ball key={i} at={[0.42 * Math.cos(a), 0.15 + 0.04 * (i % 3), 0.33 * Math.sin(a)]} r={[0.085, 0.02, 0.04]} rot={[0.3 * (i % 2 ? 1 : -1), -a, 0.6]} mat={clay(i % 2 ? "#4C9069" : "#6BA45E", { rough: 0.9 })} />; })}
          <Ball at={[0.08, 0.19 + br, 0]} r={[0.25, 0.15, 0.2]} mat={clay("#3A3038", { rough: 0.95 })} />
          <group position={[-0.17, 0.28 + br, 0.12]} rotation={[-0.1, 0.1, 0.35]} scale={0.72}><Ball at={[0, 0, 0]} r={[0.2, 0.19, 0.185]} mat={clay("#3A3038", { rough: 0.95 })} /><Ball at={[0, -0.005, 0.06]} r={[0.15, 0.13, 0.14]} mat={clay("#C99B7D", { rough: 0.6 })} /><Ape skin="#D8AE90" fur="#3A3038" big />{[-1, 1].map((e) => <Seg key={e} a={[e * 0.035, 0.04, 0.197]} b={[e * 0.085, 0.043, 0.183]} r={0.008} mat={gloss("#2B2530")} shadow={false} />)}</group>
          <Seg a={[0.05, 0.27, 0.16]} b={[-0.1, 0.17, 0.3]} r={0.05} r2={0.04} mat={clay("#3A3038", { rough: 0.95 })} /><Ball at={[-0.13, 0.16, 0.32]} r={0.042} mat={clay("#C99B7D")} />
        </group>
        <Bolt at={[0.95, 2.98, 0.25]} s={0.5 * clamp01(J * 1.6)} rot={-0.4} /><Bolt at={[-0.72, 3.05, 0.25]} s={0.42 * clamp01(J * 1.6)} rot={0.4} />
        <Swarm shadow={false} mat={clay("#FFF3A8", { emissive: "#FFE066", glow: 1.3 })} pts={Array.from({ length: 12 }, (_, i) => ({ p: [-1.6 + 3.4 * random(`ff${i}`) + 0.2 * Math.sin(t * 0.8 + i), 0.6 + 3.2 * random(`fg${i}`) + 0.15 * Math.sin(t * 1.1 + 2 * i), 0.5 * random(`fh${i}`)] as V3, r: 0.014 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7)) }))} />
      </Studio>
      <Zs p={[0.45, 2.95, 0.1]} view={cam} t={t} on={during(t, T.anc + 0.6, T.today - 0.1, 0.3)} />
      <Tag x={540} y={236} on={pop(t, T.untested - 0.05)} size={56}>չստուգված վարկած</Tag>
      <Tag p={[0.62, 4.14, 0]} view={cam} dy={70} on={pop(t, T.chimp - 0.1) * (1 - ramp(t, T.loose - 0.4, 0.2))} size={52} bg="#CDEBD3">շիմպանզե</Tag>
    </>
  );
};

// ================================================================ 2: the control room of the popular claim
const heartGeo = (): THREE.BufferGeometry => once("hj-heart", () => {
  const s = new THREE.SphereGeometry(1, 48, 36), P = s.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ax = Math.abs(x); P.setXYZ(i, x * (1.02 - 0.42 * Math.max(0, -y)), y * 0.92 + 0.5 * Math.pow(ax, 0.75) * (y > -0.6 ? 1 : 0.6) - 0.3, z * 0.68 * (1 - 0.15 * Math.max(0, -y))); }
  s.computeVertexNormals(); return s;
});
const beats = (t: number, T: Tm) => { const s = t - T.slow; return s < 0 ? 1.5 * s : 0.42 * s + 1.08 * 0.7 * (1 - Math.exp(-s / 0.7)); };
const ecg = (p: number) => { const u = ((p % 1) + 1) % 1; return u < 0.06 ? 0.14 * Math.sin((u / 0.06) * Math.PI) : u > 0.1 && u < 0.14 ? (u - 0.1) / 0.04 : u >= 0.14 && u < 0.19 ? 1 - ((u - 0.14) / 0.05) * 1.35 : u >= 0.19 && u < 0.23 ? -0.35 + ((u - 0.19) / 0.04) * 0.35 : u > 0.32 && u < 0.42 ? 0.2 * Math.sin(((u - 0.32) / 0.1) * Math.PI) : 0; };
const Trace: React.FC<{ f: (k: number) => number; w: number; h: number; c: string }> = ({ f, w, h, c }) => {
  const N = 150, g = useMemo(() => { const G = new THREE.BufferGeometry(), idx: number[] = []; G.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((N + 1) * 6), 3)); for (let i = 0; i < N; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); G.setIndex(idx); return G; }, []);
  const A = g.getAttribute("position") as THREE.BufferAttribute, P = Array.from({ length: N + 1 }, (_, i) => [(i / N - 0.5) * w, f(i / N) * h]);
  P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, r = 0.0085; A.setXYZ(2 * i, x - (dy / L) * r, y + (dx / L) * r, 0); A.setXYZ(2 * i + 1, x + (dy / L) * r, y - (dx / L) * r, 0); });
  A.needsUpdate = true;
  return <mesh geometry={g} material={once(`hj-tr${c}`, () => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, toneMapped: false }))} frustumCulled={false} />;
};
const NightCap: React.FC<{ c?: string }> = ({ c = "#5B78D6" }) => <group position={[0.02, 0.27, -0.02]} rotation={[0, 0, -0.12]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { rough: 0.95 })} castShadow><torusGeometry args={[0.2, 0.05, 12, 36]} /></mesh><Tube name="hj-ncap" pts={[[0, 0.0, 0], [0.02, 0.14, 0], [0.14, 0.24, 0.02], [0.28, 0.2, 0.04]]} r={0.1} mat={clay(c, { rough: 0.95 })} /><Ball at={[0, 0.04, 0]} r={[0.19, 0.12, 0.19]} mat={clay(c, { rough: 0.95 })} /><Ball at={[0.33, 0.17, 0.05]} r={0.07} mat={clay("#FFFFFF", { rough: 0.95 })} /></group>;
const Spirit: React.FC<{ t: number }> = ({ t }) => (
  <group rotation={[0, 0.2 * Math.sin(t * 1.5), 0.06 * Math.sin(t * 2)]}>
    <Lathe at={[0, 0, 0]} name="hj-ghost" pts={[[0, 0.0], [0.16, -0.02], [0.19, -0.02], [0.155, 0.12], [0.15, 0.3], [0.1, 0.4], [0, 0.42]]} mat={clay("#FFFFFF", { rough: 0.7, emissive: "#DCE6FF", glow: 0.25 })} />
    {[-1, 1].map((e) => <group key={e}><Seg a={[e * 0.13, 0.2, 0.05]} b={[e * 0.2, 0.14, 0.09]} r={0.035} mat={clay("#FFFFFF", { rough: 0.7 })} /><Seg a={[e * 0.03, 0.29, 0.138]} b={[e * 0.072, 0.292, 0.128]} r={0.0075} mat={gloss("#2B2530")} shadow={false} /><Ball at={[e * 0.078, 0.255, 0.125]} r={[0.018, 0.011, 0.006]} mat={clay("#F7B6C4")} shadow={false} /></group>)}
    <Ball at={[0, 0.245, 0.147]} r={[0.013, 0.013, 0.006]} mat={gloss("#2B2530")} shadow={false} />
    <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2 - 0.3, 0, 0]} material={clay("#FFD43B", { emissive: "#FFC21F", glow: 0.8 })}><torusGeometry args={[0.09, 0.014, 10, 36]} /></mesh>
  </group>
);
const bedView = { pos: [0.55, 1.75, 4.2] as V3, look: [-0.02, 0.66, 0] as V3, fov: 26 };
const BedPeep: React.FC<{ t: number; a: number; on: number; x: number; y: number }> = ({ t, a, on, x, y }) => {
  const J = jerk(t, a, 3), woke = t > a + 0.05;
  return <Peep x={x} y={y} w={330} h={250} on={on} line="#FFFFFF" bg={NIGHT} view={bedView} at={[0, 0.6, 0]} area={1.8}><Bed t={t} s={{ J, hop: 0.12 * bump(t, a, 0.4), face: woke ? SHOCK : ASLEEP }} fly={0.8 * bump(t, a, 0.5)} />{J > 0.05 ? <Bolt at={[0.75, 1.3, 0]} s={0.5 * J} rot={-0.3} /> : null}</Peep>;
};
const Control: React.FC<ShotP> = ({ t, T }) => {
  const p = beats(t, T), u = ((p % 1) + 1) % 1, pump = Math.exp(-u * 7), drain = smooth((t - T.musc) / (T.brainW - T.musc)), alarm = smooth((t - T.brainW + 0.1) / 0.25), think = pop(t, T.death - 0.15) * (1 - ramp(t, T.send + 0.1, 0.25)), hit = clamp01((t - T.send - 0.42) / 0.12), wind = smooth((t - T.send) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.0, 0], h: 2.5, yaw: -0.24, pitch: 0.06 }, { at: T.dying.start, dur: 2.2, c: [-0.18, 0.98, 0], h: 2.1, yaw: 0.06 }, { at: T.brainW - 0.15, dur: 1.0, c: [0.0, 1.03, 0.1], h: 2.08, yaw: -0.1 }, { at: T.send - 0.1, dur: 0.6, c: [0.02, 0.86, 0.2], h: 1.8, yaw: 0.05 }]);
  const B: V3 = [0.46, 0, 0.34], hx: V3 = hit > 0 ? [-0.5, lerp(0.3, 0.05, hit), 0.24] : [lerp(-0.46, -0.42, wind), lerp(alarm > 0.5 ? 0.24 : -0.12, 0.42, wind), 0.16];
  const cable = t > T.send + 0.5 ? clamp01((t - T.send - 0.5) / 0.4) : 0;
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.4} floor={false} bg="#E9A5BC" light={2.3}>
        <RBox at={[0, 2, -1.1]} size={[10, 5, 0.1]} r={0.02} mat={clay("#F0B0C4", { rough: 0.9 })} shadow={false} /><RBox at={[0, -0.05, 6]} size={[10, 0.1, 16]} r={0.02} mat={clay("#A2708F", { rough: 0.8 })} />
        {[[[-1.6, 2.6, -1.04], [-1.2, 2.2, -1.04], [-1.5, 1.8, -1.04], [-1.15, 1.4, -1.04]], [[-0.7, 2.8, -1.04], [-0.3, 2.45, -1.04], [-0.75, 2.1, -1.04], [-0.35, 1.95, -1.04]], [[0.4, 2.8, -1.04], [0.75, 2.4, -1.04], [0.35, 2.1, -1.04], [0.8, 1.75, -1.04]], [[1.5, 2.6, -1.04], [1.15, 2.2, -1.04], [1.6, 1.8, -1.04], [1.2, 1.4, -1.04]]].map((q, i) => <Tube key={i} name={`hj-fold${i}`} pts={q as V3[]} r={0.055} mat={clay("#E08FAB", { rough: 0.8 })} shadow={false} />)}
        {[[-1.6, 2.6], [-1.15, 1.4], [-0.7, 2.8], [-0.35, 1.95], [0.4, 2.8], [0.8, 1.75], [1.5, 2.6], [1.2, 1.4]].map(([x, y], i) => <Ball key={i} at={[x, y, -1.04]} r={0.055} mat={clay("#E08FAB", { rough: 0.8 })} shadow={false} />)}
        <RBox at={[-0.12, 0.3, -0.42]} size={[1.85, 0.6, 0.5]} r={0.04} mat={clay("#6F6A9A", { rough: 0.6 })} /><RBox at={[-0.12, 0.62, -0.38]} size={[1.95, 0.06, 0.6]} r={0.025} mat={clay("#8983B8", { rough: 0.5, coat: 0.3 })} />
        {Array.from({ length: 9 }, (_, i) => <Ball key={i} at={[-0.85 + i * 0.1, 0.655, -0.17]} r={0.018} mat={clay(["#7FD0A8", "#FFD98A", "#8FC9F0"][i % 3], { emissive: ["#7FD0A8", "#FFD98A", "#8FC9F0"][i % 3], glow: Math.floor(t * 3 + i) % 3 ? 0.2 : 1 })} shadow={false} />)}
        {/* the heart's screen, and the heart */}
        <RBox at={[-0.22, 1.13, -0.5]} size={[0.98, 0.66, 0.08]} r={0.04} mat={gloss("#3B3642")} /><RBox at={[-0.22, 1.13, -0.455]} size={[0.88, 0.56, 0.01]} r={0.004} mat={clay("#17223A", { rough: 0.3 })} /><RBox at={[-0.22, 0.74, -0.5]} size={[0.12, 0.2, 0.06]} r={0.02} mat={clay("#3B3642")} />
        <group position={[-0.22, 1.08, -0.44]}><Trace f={(k) => ecg(beats(t - (1 - k) * 2.6, T))} w={0.82} h={0.26} c="#6CF0B4" /></group>
        <RBox at={[-0.98, 0.34, 0.12]} size={[0.3, 0.68, 0.3]} r={0.03} mat={clay("#8983B8")} />
        <group position={[-0.98, 0.98, 0.14]} rotation={[0, 0.25, 0.04 * Math.sin(p * 6.28)]} scale={0.235 * (1 + 0.13 * pump)}><mesh geometry={heartGeo()} material={gloss("#E8475C")} castShadow />{[-1, 1].map((e) => <Seg key={e} a={[e * 0.18, 0.12 - 0.02 * drain, 0.66]} b={[e * 0.42, 0.12, 0.6]} r={0.035} mat={gloss("#2B2530")} shadow={false} />)}<Seg a={[-0.12, -0.16, 0.66]} b={[0.12, -0.16, 0.66]} r={0.03} mat={gloss("#2B2530")} shadow={false} /></group>
        {/* the muscles' gauge */}
        <RBox at={[0.74, 0.9, -0.42]} size={[0.07, 0.6, 0.07]} r={0.02} mat={clay("#8983B8")} /><RBox at={[0.74, 1.4, -0.46]} size={[0.92, 0.62, 0.05]} r={0.04} mat={clay("#FFF3EA", { rough: 0.7 })} /><group position={[0.75, 1.42, -0.36]} scale={0.56}><ArmX k={1 - drain} /></group>
        {/* the button */}
        <RBox at={[-0.06, 0.24, 0.6]} size={[0.32, 0.48, 0.32]} r={0.03} mat={clay("#6F6A9A")} /><mesh position={[-0.06, 0.49, 0.6]} material={metal("#D5DAE0")}><cylinderGeometry args={[0.15, 0.15, 0.04, 40]} /></mesh><Ball at={[-0.06, 0.51 - 0.035 * hit, 0.6]} r={[0.118, 0.085, 0.118]} mat={gloss(JOLT, { emissive: "#FFB300", glow: hit > 0.5 ? 1.2 : 0.25 })} />
        <BrainToy at={B} yaw={-0.12} scale={1.02} pose={{ hop: hit > 0 && hit < 1 ? 0.03 : alarm * 0.025 * Math.abs(Math.sin(t * 13)), roll: 0.04 * alarm * Math.sin(t * 19) * (1 - wind), arms: [hx, [lerp(0.5, 0.42, alarm), lerp(-0.12, 0.3, alarm), 0.16]], face: alarm > 0.5 ? { eyes: 1, brow: 1, open: hit > 0 ? 0.2 : 0.7, look: [-0.3, think > 0.5 ? 0.9 : 0], worry: 0.8 } : { eyes: 0.6, brow: -0.2, smile: 0.4, look: [-0.8, 0.5] } }}><NightCap /></BrainToy>
        {think > 0.03 ? <group position={[0.5, 1.62, 0.2]} scale={Math.min(1.05, think)}>{[[0, 0, 0.27], [0.24, 0.02, 0.2], [-0.24, 0.02, 0.2], [0.12, 0.17, 0.2], [-0.12, 0.17, 0.2], [0.12, -0.13, 0.18], [-0.12, -0.13, 0.18]].map(([x, y, r], i) => <Ball key={i} at={[x, y, -0.14]} r={[r, r * 0.9, r * 0.45]} mat={clay("#CFE0FF", { rough: 0.9 })} shadow={false} />)}<Ball at={[-0.12, -0.36, -0.05]} r={0.055} mat={clay("#CFE0FF")} shadow={false} /><group position={[0, -0.17, 0.05]} scale={0.8}><Spirit t={t} /></group></group> : null}
        {cable > 0.02 ? <Tube name="hj-cab" pts={[[-0.06, 0.1, 0.78], [-0.3, 0.03, 0.86], [-0.7, 0.03, 0.8], [-1.2, 0.03, 0.9]]} r={0.022} to={cable} mat={clay(JOLT, { emissive: JOLT, glow: 1.2 })} shadow={false} /> : null}
        {hit > 0.5 ? [0, 1, 2, 3, 4, 5].map((i) => { const q = clamp01((t - T.send - 0.52) / 0.5), a = 0.1 + i * 0.6; return q >= 1 ? null : <Beam key={i} a={[-0.06 + (0.17 + 0.2 * q) * Math.cos(a), 0.55 + (0.12 + 0.2 * q) * Math.sin(a), 0.66]} b={[-0.06 + (0.27 + 0.22 * q) * Math.cos(a), 0.55 + (0.2 + 0.22 * q) * Math.sin(a), 0.66]} r={0.014} color={JOLT} />; }) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.claim - 0.05)} size={58}>տարածված պնդում</Tag>
      <BedPeep t={t} a={T.youW + 0.25} on={pop(t, T.send + 0.55)} x={320} y={955} />
    </>
  );
};

// ================================================================ 3: the modest one
const shelfGeo = () => build("hj-shelf", () => {
  const C = ["#2F6F9F", "#5B8DBE", "#8FB3C9", "#C9D9E4", "#7F9FA8", "#D9534F", "#E9E2D2"], p: Part[] = [{ g: BX(3.6, 3.2, 0.05), c: "#B9835A", at: [0, 1.6, -0.16] }];
  for (let r = 0; r < 6; r++) { p.push({ g: BX(3.6, 0.05, 0.34, 0.01), c: "#C99160", at: [0, 0.12 + r * 0.52, 0] }); let x = -1.76; for (let i = 0; x < 1.66; i++) { const w = 0.06 + 0.06 * random(`hb${r}${i}`), h = 0.3 + 0.12 * random(`hh${r}${i}`), c = C[Math.floor(random(`hc${r}${i}`) * C.length)]; p.push({ g: BX(Math.round(w * 100) / 100, Math.round(h * 50) / 50, 0.22, 0.008), c, at: [x + w / 2, 0.145 + r * 0.52 + h / 2, 0] }, { g: BX(Math.round(w * 100) / 100 + 0.002, 0.02, 0.222), c: "#F4E3B0", at: [x + w / 2, 0.145 + r * 0.52 + h * 0.75, 0] }); x += w + 0.008; } }
  return p;
});
const DOC: ToyLook = { top: "#FFFFFF", hair: "#A9A3AE", style: "short", logo: false, legs: "#4A5578" };
const DocCoat: React.FC = () => <><CoatFront shirt="#7FB0C9" /><Stetho /></>;
const Library: React.FC<ShotP> = ({ t, T }) => {
  const op = smooth((t - T.medic + 0.35) / 0.7), cam = shotAt(t, [{ at: 0, c: [0, 1.22, 0], h: 2.1, yaw: 0.24, pitch: 0.06 }, { at: T.hand.start, dur: 4.2, c: [0.0, 1.26, 0.1], h: 1.62, yaw: -0.1 }]);
  const flap = (s: 1 | -1) => <group rotation={[0, 0, s * lerp(1.45, 0.16, op)]}><RBox at={[s * 0.155, -0.012, 0]} size={[0.31, 0.02, 0.4]} r={0.006} mat={clay("#2F6F9F")} /><RBox at={[s * 0.147, 0.013, 0]} size={[0.28, 0.034, 0.37]} r={0.008} mat={clay("#FFFBF0")} />{[0, 1, 2, 3, 4, 5].map((i) => <RBox key={i} at={[s * 0.147, 0.032, -0.13 + i * 0.05]} size={[i % 3 === 2 ? 0.14 : 0.22, 0.002, 0.009]} r={0.0008} mat={clay("#A6A0B0")} shadow={false} />)}</group>;
  return (
    <Studio view={cam} at={[0, 0.9, 0]} area={2.2} floor={false} bg="#F1E6D4">
      <RBox at={[0, 2, -1.5]} size={[12, 5, 0.1]} r={0.02} mat={clay("#F1E6D4", { rough: 0.95 })} shadow={false} /><RBox at={[0, -0.05, 6]} size={[12, 0.1, 16]} r={0.02} mat={clay("#D3AE84", { rough: 0.8 })} /><Built g={shelfGeo()} at={[0, 0, -1.05]} />
      <Person at={[0, 0, -0.12]} look={DOC} pose={{ arms: [{ to: [-0.2, 1.0, 0.37], pole: [-1, -0.6, 0] }, { to: [0.2, 1.0, 0.37], pole: [1, -0.6, 0] }], head: { pitch: 0.22, yaw: 0.12 * Math.sin(t * 1.4) }, face: { smile: 0.5, look: [0.4 * Math.sin(t * 2.4), -0.9], eyes: 0.8, brow: 0.3 } }} onHead={<Glasses />} onTorso={<DocCoat />} hands={[{ i: 0, dir: [0.35, 0.1, 1], up: [0, -1, 0.1], pose: "flat" }, { i: 1, dir: [-0.35, 0.1, 1], up: [0, -1, 0.1], pose: "flat" }]}><CoatSkirt /></Person>
      <group position={[0, 1.06, 0.36]} rotation={[0.62, 0, 0]}>{flap(-1)}{flap(1)}</group>
      <Table at={[0.86, 0, 0.0]} w={0.72} d={0.5} color="#C99160" /><group position={[0.84, 0.745, 0]} rotation={[0, 0.3, 0]}><Book /></group><group position={[0.86, 0.945, 0.01]} rotation={[0, -0.2, 0]}><Book s={0.86} /></group>
    </Studio>
  );
};
const rel = (p: V3, at: V3, yaw: number, s: number): V3 => { const q = new THREE.Vector3(p[0] - at[0], p[1] - at[1], p[2] - at[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw).divideScalar(s); return [q.x, q.y - 0.52, q.z]; };
const LINE: V3[] = [[0.0, 1.02, 0.33], [0.0, 0.92, 0.46], [0.12, 0.8, 0.5], [0.42, 0.72, 0.66], [0.52, 0.6, 0.92], [0.5, 0.52, 1.16]];
const Shift: React.FC<ShotP> = ({ t, T }) => {
  const go = smooth((t - T.over + 0.1) / 1.0), shake = smooth((t - T.shaky + 0.15) / 0.3) * (1 - ramp(t, T.too, 0.4)), fin = smooth((t - T.too) / 0.6), a = lerp(-0.72, 0.0, go) + shake * (0.2 * Math.sin(t * 9) + 0.09 * Math.sin(t * 23)) + 0.72 * fin;
  const tick = random(`fl${Math.floor(t * 12)}`), day = shake > 0.3 ? (tick > 0.5 ? 0.9 : 0.15) : lerp(1, 0.5, go) * (1 - fin), nt = shake > 0.3 ? (tick > 0.5 ? 0.15 : 0.9) : lerp(0.08, 0.5, go) + 0.5 * fin;
  const P: V3 = [0.46 * Math.sin(a), 1.32 + 0.46 * Math.cos(a), 0.12], A0: V3 = [-0.62, 0.96, 0.02], A1: V3 = [0.62, 0.96, 0.02], sp = clamp01((t - T.stray + 0.05) / (T.arrive - T.stray)), J = jerk(t, T.arrive + 0.02, 3), L = curveAt(LINE, sp);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.42, 0], h: 2.35, yaw: -0.18, pitch: 0.08 }, { at: T.over - 0.1, dur: 2.0, c: [0, 1.42, 0], h: 2.0, yaw: 0.05 }, { at: T.supp, dur: 1.5, c: [0.04, 1.14, 0.3], h: 2.75, yaw: -0.05, pitch: 0.12 }]);
  const q = pop(t, T.too + 0.15);
  return (
    <>
      <Studio view={cam} at={[0, 1.0, 0.2]} area={2.6} floor={false} bg="#7C8CCB" light={2.2}>
        <RBox at={[0, 2, -0.75]} size={[12, 6, 0.1]} r={0.02} mat={clay("#8797D6", { rough: 0.95 })} shadow={false} /><RBox at={[0, -0.05, 5.75]} size={[12, 0.1, 16.5]} r={0.02} mat={clay("#7468A8", { rough: 0.85 })} />
        <RBox at={[0, 0.48, -0.1]} size={[2.3, 0.94, 0.95]} r={0.04} mat={clay("#6C62A0", { rough: 0.8 })} /><RBox at={[0, 0.94, -0.1]} size={[2.4, 0.05, 1.02]} r={0.02} mat={clay("#A79FD6", { rough: 0.6 })} />
        <RBox at={[0, 1.14, 0.08]} size={[0.44, 0.38, 0.34]} r={0.04} mat={clay("#EFE9F8", { rough: 0.5, coat: 0.3 })} /><RBox at={[0, 1.335, 0.1]} size={[0.32, 0.02, 0.07]} r={0.008} mat={clay("#3B3642")} />
        <Seg a={[0, 1.3, 0.12]} b={P} r={0.022} mat={metal("#C2C8D0")} /><Ball at={P} r={0.062} mat={gloss("#D7263D")} />
        {/* two lamps: awake and asleep */}
        <group position={[-0.66, 2.05, -0.55]}><Glow at={[0, 0, 0.1]} r={0.62} a={0.75 * day} c="#FFE27A" /><Ball at={[0, 0, 0]} r={0.15} mat={clay("#FFD43B", { emissive: "#FFB300", glow: r10(1.2 * day) })} />{Array.from({ length: 10 }, (_, i) => { const b = (i / 10) * Math.PI * 2; return <Seg key={i} a={[0.2 * Math.cos(b), 0.2 * Math.sin(b), 0]} b={[0.27 * Math.cos(b), 0.27 * Math.sin(b), 0]} r={0.016} mat={clay("#FFD43B", { emissive: "#FFB300", glow: r10(1.2 * day) })} shadow={false} />; })}</group>
        <group position={[0.66, 2.05, -0.55]}><Glow at={[0, 0, 0.1]} r={0.62} a={0.65 * nt} c="#CFDCFF" /><Puff name="hj-cres" pts={Array.from({ length: 30 }, (_, i): [number, number] => { const k = i / 29; if (i < 18) { const b = 0.75 + (i / 17) * (Math.PI * 2 - 1.5); return [0.2 * Math.cos(b), 0.2 * Math.sin(b)]; } const b = Math.PI * 2 - 1.12 - ((i - 18) / 11) * (Math.PI * 2 - 2.24); return [0.085 + 0.145 * Math.cos(b), 0.145 * Math.sin(b) + 0 * k]; })} at={[0, 0, -0.04]} depth={0.03} bevel={0.022} mat={clay("#E8EEFF", { emissive: "#BFD0FF", glow: r10(1.1 * nt) })} /></group>
        <BrainToy at={A0} yaw={0.55} scale={0.84} pose={{ roll: 0.05 * shake * Math.sin(t * 9), arms: [[-0.42, -0.06 + 0.3 * fin, 0.14], fin > 0.4 ? [0.46, 0.34, 0.1] : rel(P, A0, 0.55, 0.84)], face: { smile: shake > 0.4 ? -0.2 : 0.9, open: shake > 0.4 ? 0.35 : 0, brow: shake > 0.4 ? 1 : 0.4, worry: shake, look: [0.6, 0.3], eyes: lerp(1, 0.55, fin) } }}><group position={[0, 0.33, 0.02]}><mesh material={clay("#FFD43B", { rough: 0.7 })} scale={[1, 0.85, 1]} castShadow><sphereGeometry args={[0.25, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh><Ball at={[0, 0.01, 0.24]} r={[0.19, 0.018, 0.13]} mat={clay("#F2B21E", { rough: 0.7 })} /></group></BrainToy>
        <BrainToy at={A1} yaw={-0.55} scale={0.84} pose={{ roll: -0.05 * shake * Math.sin(t * 9 + 1), arms: [rel(P, A1, -0.55, 0.84), [0.42, -0.06, 0.14]], face: { smile: shake > 0.4 ? -0.2 : 0.7, open: shake > 0.4 ? 0.35 : 0, brow: shake > 0.4 ? 1 : 0, worry: shake, look: [-0.6, 0.3], eyes: go < 0.5 ? 0.55 : 1 } }}><NightCap /></BrainToy>
        {/* a stray spark leaves the shaking switch by itself */}
        <Tube name="hj-line" pts={LINE} r={0.017} mat={clay("#3B3642", { rough: 0.5 })} />
        {sp > 0 && sp < 1 ? <><Ball at={L} r={0.045} mat={clay("#FFF6C8", { emissive: JOLT, glow: 1.5 })} shadow={false} /><Glow at={[L.x, L.y, L.z + 0.06]} r={0.24} a={0.9} c="#FFD23F" /><Bolt at={[L.x + 0.12, L.y + 0.13, L.z + 0.05]} s={0.22} rot={0.3 * Math.sin(t * 20)} /></> : null}
        <group position={[0.0, 0, 1.12]} scale={0.72}><Bed t={t} s={{ J, near: 0.25, far: 0.95, arms: 0.05, face: ASLEEP, roll: 0.1 }} />{J > 0.05 ? <Bolt at={[0.92, 1.2, 0]} s={0.42 * J} rot={-0.35} /> : null}</group>
        <QMark at={[0, 2.0, 0.05]} s={0.36 * q} yaw={0.25 * Math.sin(t * 2)} glow={0.2} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.supp - 0.05) * (1 - ramp(t, T.unproven - 0.3, 0.2))} size={58}>ենթադրություն</Tag><Tag x={540} y={236} on={pop(t, T.unproven - 0.1)} size={58}>դեռ ապացուցված չէ</Tag>
      <Tag p={[-0.66, 2.05, -0.5]} view={cam} dy={-125} on={pop(t, T.over + 0.05) * (1 - ramp(t, T.supp - 0.2, 0.25))} size={48} bg="#FFE08A">արթուն</Tag><Tag p={[0.66, 2.05, -0.5]} view={cam} dy={-125} on={pop(t, T.over + 0.5) * (1 - ramp(t, T.supp - 0.2, 0.25))} size={48} bg="#C9D6FF">քուն</Tag>
    </>
  );
};

// ================================================================ what doctors have noticed
const Observed: React.FC<ShotP> = ({ t, T }) => {
  const A = [T.often - 0.15, T.often + 0.35, T.often + 0.75], J = Math.max(...A.map((a) => jerk(t, a, 7))), n = A.filter((a) => t > a + 0.15).length + (t > T.known.start + 1.2 ? 1 : 0);
  const cam = shotAt(t, [{ at: 0, c: [0.0, 0.98, -0.2], h: 2.2, yaw: 0.22, pitch: 0.26 }, { at: T.known.start, dur: 5, c: [-0.02, 1.0, -0.2], h: 1.95, yaw: 0.02 }]);
  const pose: ToyPose = { lean: 0.1, arms: [{ to: [-0.12, 1.02, 0.31], pole: [-1, -0.7, 0] }, { to: [0.13, 1.02 + 0.014 * Math.sin(t * 15), 0.33], pole: [1, -0.7, 0] }], head: { pitch: 0.24, yaw: -0.12 }, face: { smile: 0.5, brow: J > 0.3 ? 1 : 0.4, worry: 0.35, look: [-0.2, -0.8] } };
  return (
    <>
      <NightStudio view={cam} at={[0, 0.6, 0]} area={2.2}>
        <Bedroom lamp={1} win={[0.78, 1.68, -1.32]} />
        <Person at={[0.12, 0, -0.86]} look={DOC} pose={pose} onHead={<Glasses />} onTorso={<DocCoat />} hands={[{ i: 1, dir: [-0.6, 0.1, 0.6], up: [0, 1, -0.4], pose: "fist" }]}><CoatSkirt />
          <group position={[-0.03, 1.06, 0.38]} rotation={[-0.85, 0, 0]}><RBox at={[0, 0, 0]} size={[0.28, 0.34, 0.016]} r={0.008} mat={clay("#A87B52")} /><RBox at={[0, -0.005, 0.011]} size={[0.24, 0.29, 0.006]} r={0.002} mat={clay("#FFFFFF")} />{Array.from({ length: n }, (_, i) => <Bolt key={i} at={[-0.075 + (i % 3) * 0.075, 0.07 - Math.floor(i / 3) * 0.1, 0.02]} s={0.08} />)}</group></Person>
        <Bed t={t} s={{ J, hop: 0.07 * J, face: J > 0.2 ? { ...SHOCK, eyes: 0.6 } : ASLEEP }} />
        <Bolt at={[-0.98, 1.42, 0.1]} s={0.36 * J} rot={0.4} /><Bolt at={[0.95, 1.2, 0.1]} s={0.36 * J} rot={-0.4} />
      </NightStudio>
      <Tag x={540} y={236} on={pop(t, T.someP)} size={58}>որոշ մարդիկ</Tag>
    </>
  );
};
const CUP: [number, number][] = [[0, 0], [0.032, 0], [0.036, 0.008], [0.05, 0.055], [0.052, 0.075], [0.045, 0.075], [0.04, 0.02], [0, 0.015]];
const Cup: React.FC<{ at: V3; c?: string; s?: number }> = ({ at, c = "#FFFFFF", s = 1 }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="hj-cup" pts={CUP} mat={gloss(c)} /><mesh position={[0, 0.062, 0]} material={gloss("#5A3420")}><cylinderGeometry args={[0.045, 0.045, 0.004, 28]} /></mesh><mesh position={[0.056, 0.042, 0]} material={gloss(c)}><torusGeometry args={[0.018, 0.0055, 8, 20]} /></mesh></group>;
const papersGeo = () => build("hj-papers", () => [-0.55, 0.5].flatMap((x, s) => Array.from({ length: s ? 26 : 20 }, (_, i): Part => ({ g: BX(0.3, 0.02, 0.22), c: ["#FFFFFF", "#F2EBDD", "#E6EEF6", "#FFE9B8"][i % 4], at: [x + 0.03 * Math.sin(i * 1.7) + 0.002 * i * (s ? 1 : -1), 0.755 + i * 0.022, 0.12 + 0.02 * Math.cos(i * 2.3)], rot: [0, 0.35 * Math.sin(i * 2.9), 0] }))));
const Triggers: React.FC<ShotP> = ({ t, T }) => {
  const G = 2.5, w1 = smooth((t - T.stress + 0.2) / 0.42), w2 = smooth((t - T.gym + 0.12) / 0.42), X = -G + G * w1 + G * w2, sh = (k: number) => k * 0.007 * Math.sin(t * 60);
  const cam: View = shotAt(t, [{ at: 0, c: [X, 1.08, 0], h: 2.1, yaw: 0.12, pitch: 0.1 }, { at: T.coffee - 0.2, dur: 4, c: [X, 1.08, 0], h: 1.98, yaw: -0.1 }]);
  cam.look = [X, 1.08, 0]; const base = shotAt(t, [{ at: 0, c: [0, 1.08, 0], h: 2.1, yaw: 0.12, pitch: 0.1 }, { at: T.coffee - 0.2, dur: 4, c: [0, 1.08, 0], h: 1.98, yaw: -0.1 }]); cam.pos = [base.pos[0] + X, base.pos[1], base.pos[2]];
  const near = (x: number) => Math.abs(X - x) < 2.0, lift = smooth((t - T.gym - 0.05) / 0.45), tr = sh(1.4);
  return (
    <>
      <Studio view={cam} at={[X, 0.8, 0]} area={2.4} floor={false} bg="#EFE7DA">
        <RBox at={[0, 2, -1.3]} size={[14, 5, 0.1]} r={0.02} mat={clay("#EFE3CF", { rough: 0.95 })} shadow={false} /><RBox at={[0, -0.05, 5.75]} size={[14, 0.1, 16.5]} r={0.02} mat={clay("#D2B48C", { rough: 0.85 })} />
        {near(-G) ? <group position={[-G, 0, 0]}>
          <Chair at={[0, 0, -0.35]} color="#B07A4C" /><Person at={[sh(1), 0, -0.35 + sh(0.6)]} look={HERO} pose={{ hip: -0.335, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [-0.1, 1.1 + 0.05 * Math.sin(t * 6), 0.3], pole: [-1, -0.6, 0] }, { to: [0.18, 0.84, 0.34], pole: [1, -0.5, 0] }], head: { roll: 0.02 * Math.sin(t * 50) }, face: { eyes: 1, brow: 1, smile: 1, blush: 0.7, look: [0.6 * Math.sin(t * 8), 0] } }} hands={[{ i: 0, dir: [0.7, 0.4, 0.4], up: [-0.4, 0.4, 0.8], pose: "fist" }]}><Cup at={[-0.045, 1.13 + 0.05 * Math.sin(t * 6), 0.36]} s={1.35} c="#D9534F" /></Person>
          <Table at={[0, 0, 0.14]} w={1.4} d={0.5} color="#C99160" />
          {Array.from({ length: 9 }, (_, i) => { const on = pop(t, T.coffee - 0.55 + i * 0.11), y = i > 6 ? 0.86 : 0.742; return on < 0.05 ? null : <Cup key={i} at={[i > 6 ? -0.38 + (i - 7) * 0.72 : -0.56 + i * 0.185, y, i > 6 ? 0.24 : 0.2 + 0.08 * (i % 2)]} s={1.35 * Math.min(1.1, on)} c={["#FFFFFF", "#8FC3D6", "#F2C230", "#E4A6B8"][i % 4]} />; })}
          <group position={[0.45, 0.742, 0.0]}><Lathe at={[0, 0, 0]} name="hj-jazz" pts={[[0, 0], [0.09, 0], [0.095, 0.03], [0.055, 0.13], [0.075, 0.19], [0.068, 0.19], [0, 0.17]]} mat={metal("#C9824A")} /><Seg a={[0.07, 0.15, 0]} b={[0.32, 0.24, 0]} r={0.014} mat={clay("#6B4630")} /></group>
          <Soft color="#FFFFFF" pts={Array.from({ length: 8 }, (_, i) => { const u = (t * 0.7 + i / 8) % 1; return { p: [0.45 + 0.05 * Math.sin(u * 6 + i), 0.96 + 0.45 * u, 0.0] as V3, r: 0.05 + 0.07 * u, a: 0.5 * Math.sin(Math.PI * u) }; })} />
        </group> : null}
        {near(0) ? <group>
          <Chair at={[0, 0, -0.35]} color="#8A78A8" /><Person at={[0, 0, -0.35]} look={HERO} pose={{ hip: -0.335, lean: 0.06, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [-0.225, 1.31, 0.08], pole: [-1, -0.2, 0.5] }, { to: [0.225, 1.31, 0.08], pole: [1, -0.2, 0.5] }], head: { yaw: 0.16 * Math.sin(t * 7), pitch: 0.1 }, face: { eyes: 1, brow: 0.4, worry: 1, smile: -1, open: 0.5, sweat: t } }} hands={[{ i: 0, dir: [0.35, 1, 0], up: [-1, 0.2, 0], pose: "open" }, { i: 1, dir: [-0.35, 1, 0], up: [1, 0.2, 0], pose: "open" }]} />
          <Table at={[0, 0, 0.12]} w={1.6} d={0.52} color="#E9D3B0" /><Built g={papersGeo()} /><group position={[0.04 + sh(1.5), 0.75, 0.24]} rotation={[0, 0.3, 0]}><RBox at={[0, 0.012, 0]} size={[0.12, 0.02, 0.22]} r={0.01} mat={gloss("#2B2F45")} /><RBox at={[0, 0.023, 0]} size={[0.1, 0.002, 0.19]} r={0.001} mat={clay("#FF8A8A", { emissive: "#FF5A5A", glow: 0.8 })} shadow={false} /></group>
          <group position={[0, 1.78, -0.2]}><Tube name="hj-mess" pts={[[-0.22, 0, 0], [-0.05, 0.13, 0.05], [0.12, 0.0, 0], [-0.02, -0.1, 0.04], [-0.14, 0.05, 0], [0.05, 0.14, -0.03], [0.2, 0.03, 0.03], [0.05, -0.08, 0], [-0.08, 0.02, 0.05], [0.1, 0.1, 0]]} r={0.012} mat={clay("#3B3642")} shadow={false} /></group>
        </group> : null}
        {near(G) ? <group position={[G, 0, 0]}>
          <Person at={[tr, 0, -0.1]} look={HERO} pose={{ hip: lerp(-0.2, -0.05, lift), feet: [{ p: [-0.22, 0, 0.02] }, { p: [0.22, 0, 0.02] }], arms: [{ to: [-0.31, lerp(1.32, 1.71, lift), 0.17], pole: [-1, -0.8, 0.3] }, { to: [0.31, lerp(1.32, 1.71, lift), 0.17], pole: [1, -0.8, 0.3] }], head: { pitch: 0.2 }, face: { eyes: 0.08, worry: 1, smile: -0.8, blush: 1, sweat: t * 1.2 } }} hands={[{ i: 0, dir: [0, 1, 0.1], up: [0, 0.1, -1], pose: "fist" }, { i: 1, dir: [0, 1, 0.1], up: [0, 0.1, -1], pose: "fist" }]}>
            <group position={[0, lerp(1.32, 1.71, lift) + 0.11, 0.19]} rotation={[0, 0, 0.03 * Math.sin(t * 12)]}><Seg a={[-0.78, 0, 0]} b={[0.78, 0, 0]} r={0.018} mat={metal("#C2C8D0")} />{[-1, 1].map((s) => [[0.55, 0.22, "#D9534F"], [0.62, 0.19, "#3B6FB5"], [0.69, 0.14, "#F2C230"]].map(([x, r, c]) => <mesh key={`${s}${x}`} position={[s * (x as number), 0, 0]} rotation={[0, 0, Math.PI / 2]} material={gloss(c as string)} castShadow><cylinderGeometry args={[r as number, r as number, 0.05, 40]} /></mesh>))}</group></Person>
          <RBox at={[0, 0.02, -0.05]} size={[1.7, 0.04, 1.0]} r={0.015} mat={clay("#5C6178", { rough: 0.95 })} />
        </group> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.coffee - 0.05)} size={60}>{w1 < 0.5 ? "շատ սուրճ" : w2 < 0.5 ? "սթրես" : "ծանր մարզում"}</Tag>
    </>
  );
};
const Harmless: React.FC<ShotP> = ({ t, T }) => {
  const a = T.ordin + 0.45, J = jerk(t, a, 6), ok = pop(t, T.harmless - 0.02);
  const cam = shotAt(t, [{ at: 0, c: [-0.02, 0.82, 0], h: 2.1, yaw: -0.05, pitch: 0.34 }, { at: T.ordin, dur: 2.6, c: [-0.02, 0.86, 0], h: 1.85, yaw: 0.22 }]);
  return (
    <>
      <NightStudio view={cam} at={[0, 0.6, 0]} area={2.1}>
        <Bedroom lamp={0.8} />
        <Bed t={t} s={{ J: 0.6 * J, hop: 0.05 * J, face: { ...ASLEEP, smile: lerp(0.35, 1, clamp01(ok)) }, roll: 0.14 }} />
        <Cat at={[0.6, catOn(REST, 0.6, -0.28) + 0.12 * bump(t, a, 0.4), -0.28]} yaw={-0.35} t={t} eyes={t > a && t < a + 0.8 ? 1 : 0} />
        <Bolt at={[0.92, 1.18, 0.1]} s={0.3 * J} rot={-0.4} />
        <Tick at={[0.42, 1.42, 0.1]} s={1.7 * ok} />
      </NightStudio>
      <Tag x={540} y={236} on={ok} size={66} bg="#B9E8C6">անվնաս</Tag>
      <Zs p={[-0.66, 1.05, 0.15]} view={cam} t={t} on={1 - J} />
    </>
  );
};
const Awake: React.FC<ShotP> = ({ t, T }) => {
  const A = [T.ifW + 0.05, T.disturb + 0.1, T.disturb + 0.7, T.disturb + 1.25], J = Math.max(...A.map((a) => jerk(t, a, 7))), sit = smooth((t - T.worry + 0.35) / 0.55), min = lerp(75, 195, smooth((t - T.ifW) / (T.worry - T.ifW)));
  const cam = shotAt(t, [{ at: 0, c: [-0.12, 1.1, 0], h: 2.3, yaw: 0.26, pitch: 0.22 }, { at: T.ifW, dur: 4, c: [-0.1, 1.08, 0], h: 1.98, yaw: 0.4, pitch: 0.2 }]);
  const s: Sleep = { J: J * (1 - sit), hop: 0.1 * J * (1 - sit), sit, yaw: lerp(-0.4, -0.55, sit), face: { eyes: sit > 0.5 ? 0.6 : lerp(0.75, 1, J), brow: J > 0.3 ? 0.9 : -0.1, worry: 1, smile: -0.8, blush: 0.2, look: [0, sit > 0.5 ? -0.5 : 0.3] }, hands: sit > 0.4 ? [[-0.09, 1.22, 0.2], [0.24, 0.78, 0.36]] : undefined };
  return (
    <NightStudio view={cam} at={[0, 0.6, 0]} area={2.2}>
      <Bedroom lamp={0.75} clock={min} win={[0.72, 1.66, -1.32]} />
      <Bed t={t} s={s} onHead={<>{[-1, 1].map((e) => <Seg key={e} a={[e * 0.05, -0.022, 0.196]} b={[e * 0.1, -0.018, 0.176]} r={0.0065} mat={clay("#B98AA8")} shadow={false} />)}</>} hands={sit > 0.6 ? [{ i: 0, dir: [0.2, 1, -0.1], up: [-0.9, 0, 0.4], pose: "flat" }] : []} />
      <Bolt at={[-0.98, 1.4, 0.15]} s={0.34 * J * (1 - sit)} rot={0.4} /><Bolt at={[0.92, 1.2, 0.1]} s={0.34 * J * (1 - sit)} rot={-0.4} />
    </NightStudio>
  );
};
const Visit: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.15, yaw: -0.18, pitch: 0.08 }, { at: T.worth - 0.2, dur: 2.2, c: [0, 1.0, 0], h: 1.85, yaw: 0.06 }]), g = Math.sin(t * 5);
  return (
    <Studio view={cam} at={[0, 0.8, 0]} area={2} floor={false} bg="#E3F0EC">
      <RBox at={[0, 2, -1.3]} size={[12, 5, 0.1]} r={0.02} mat={clay("#DDEDE8", { rough: 0.95 })} shadow={false} /><RBox at={[0, -0.05, 5.75]} size={[12, 0.1, 16.5]} r={0.02} mat={clay("#C5D3CF", { rough: 0.7 })} />
      <group position={[0.0, 1.72, -1.24]}><RBox at={[0, 0, 0]} size={[0.62, 0.74, 0.03]} r={0.012} mat={clay("#FFFFFF")} /><group position={[0, 0.02, 0.03]} scale={0.2}><mesh geometry={heartGeo()} material={gloss("#E8475C")} /></group></group>
      <Chair at={[-0.6, 0, -0.1]} yaw={0.95} /><Chair at={[0.6, 0, -0.1]} yaw={-0.95} color="#8A78A8" />
      <Person at={[-0.6, 0, -0.1]} yaw={0.95} look={HERO} pose={{ hip: -0.335, lean: 0.06, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }], arms: [{ to: [-0.12, 0.64, 0.3], pole: [-1, -0.4, -0.2] }, { to: [0.17, 0.92 + 0.03 * g, 0.36], pole: [1, -0.5, 0] }], head: { yaw: -0.2 }, face: { smile: 0.6, open: 0.25 * Math.abs(Math.sin(t * 8)), brow: 0.3, look: [0.2, 0.1] } }} hands={[{ i: 1, dir: [-0.1, 0.3, 1], up: [0.5, -0.8, 0.2], pose: "open" }]} />
      <Person at={[0.6, 0, -0.1]} yaw={-0.95} look={DOC} pose={{ hip: -0.335, lean: 0.08, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }], arms: [{ to: [-0.12, 0.7, 0.33], pole: [-1, -0.5, -0.2] }, { to: [0.12, 0.7, 0.33], pole: [1, -0.5, -0.2] }], head: { yaw: 0.2, pitch: 0.08 + 0.07 * Math.sin(t * 6) }, face: { smile: 0.9, eyes: 0.9, brow: 0.2, look: [-0.2, 0] } }} onHead={<Glasses />} onTorso={<DocCoat />} />
    </Studio>
  );
};

// ================================================================ pointer
const FishB: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Ball at={[0, 0, 0]} r={[0.3, 0.2, 0.13]} mat={gloss("#FFA63D")} />{[-0.07, 0.09].map((x) => <Ball key={x} at={[x, 0, 0]} r={[0.03, 0.202, 0.135]} mat={gloss("#FFFFFF")} />)}
    <group position={[-0.27, 0, 0]} rotation={[0, 0.4 * Math.sin(t * 8), 0]}><Puff name="hj-ft" pts={[[0, 0], [-0.17, 0.15], [-0.21, 0.1], [-0.15, 0], [-0.21, -0.1], [-0.17, -0.15]]} at={[0, 0, -0.02]} depth={0.012} bevel={0.014} mat={gloss("#EC6B2D")} /></group>
    <group position={[-0.02, 0.17, 0]}><Puff name="hj-ff" pts={[[0.1, 0], [0.0, 0.13], [-0.15, 0.1], [-0.13, 0]]} at={[0, 0, -0.018]} depth={0.01} bevel={0.012} mat={gloss("#EC6B2D")} /></group>
    {[-1, 1].map((q) => <group key={q}><Ball at={[0.19, 0.06, q * 0.088]} r={0.045} mat={gloss("#FFFFFF")} /><Ball at={[0.205, 0.06, q * 0.121]} r={0.023} mat={gloss("#17141C")} /></group>)}<Seg a={[0.275, -0.05, 0.04]} b={[0.22, -0.085, 0.085]} r={0.01} mat={gloss("#8A3E12")} shadow={false} />
    {/* a bow tie, for the occasion */}
    {[-1, 1].map((s) => <mesh key={s} position={[0.1 + s * 0.045, -0.17, 0.09]} rotation={[0, 0, s * Math.PI / 2]} material={gloss("#D7263D")}><coneGeometry args={[0.04, 0.08, 16]} /></mesh>)}
  </group>
);
const Dreams: React.FC<ShotP> = ({ t, T }) => {
  const f = t - T.point.start, bob = 0.05 * Math.sin(t * 2.4), turn = t * 6, cam = shotAt(t, [{ at: 0, c: [0, 1.15, 0], h: 2.5, yaw: 0.22, pitch: 0.06 }, { at: T.point.start, dur: 2.4, c: [-0.06, 1.24, 0], h: 1.92, yaw: -0.1 }]);
  const wheel = (x: number) => <group position={[x, 0.24, 0]} rotation={[0, 0, -turn]}><mesh material={clay("#3B3642")} castShadow><torusGeometry args={[0.2, 0.02, 12, 40]} /></mesh>{[0, 1, 2].map((i) => <Seg key={i} a={[0.19 * Math.cos((i * Math.PI) / 3), 0.19 * Math.sin((i * Math.PI) / 3), 0]} b={[-0.19 * Math.cos((i * Math.PI) / 3), -0.19 * Math.sin((i * Math.PI) / 3), 0]} r={0.005} mat={metal()} />)}</group>;
  const m = clay("#58B7A8", { rough: 0.4, coat: 0.4 });
  return (
    <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg="#B79AE0" light={2.4}>
      <RBox at={[0, 0, -3]} size={[16, 14, 0.1]} r={0.02} mat={clay("#B79AE0", { rough: 1 })} shadow={false} />
      {/* full height: a sea of clouds down to the bottom edge */}
      {Array.from({ length: 63 }, (_, i) => { const r = Math.floor(i / 9), c = i % 9; return <Ball key={`sea${i}`} at={[(c - 4) * 0.44 + (r % 2) * 0.22, -0.06 - r * 0.32 + 0.03 * Math.sin(t * 1.3 + i), 0.1 + r * 0.24]} r={[0.42, 0.27, 0.36]} mat={clay(i % 3 ? "#FFE9F3" : "#F6DDEE", { rough: 0.95 })} />; })}
      {[[-0.95, 0.42, 0.1, 0.34], [-0.45, 0.32, 0.0, 0.36], [0.1, 0.34, 0.05, 0.38], [0.65, 0.32, 0.0, 0.36], [1.1, 0.42, 0.0, 0.32], [-1.4, 0.4, -0.1, 0.36], [1.5, 0.38, -0.1, 0.4]].map(([x, y, z, r], i) => <Ball key={i} at={[x, y - 0.12, z]} r={[r, r * 0.62, r * 0.9]} mat={clay("#FFE9F3", { rough: 0.95 })} />)}
      <group position={[0.02, 0.58 + bob * 0.4, 0.12]} rotation={[0, 0, 0.06 * Math.sin(t * 2.4)]}>
        {wheel(-0.36)}{wheel(0.36)}<Seg a={[-0.36, 0.24, 0]} b={[-0.12, 0.52, 0]} r={0.016} mat={m} /><Seg a={[-0.12, 0.52, 0]} b={[0.24, 0.52, 0]} r={0.016} mat={m} /><Seg a={[0.36, 0.24, 0]} b={[0.22, 0.64, 0]} r={0.016} mat={m} /><Seg a={[-0.02, 0.24, 0]} b={[-0.14, 0.58, 0]} r={0.016} mat={m} /><Seg a={[-0.02, 0.24, 0]} b={[0.24, 0.5, 0]} r={0.016} mat={m} /><Seg a={[-0.36, 0.24, 0]} b={[-0.02, 0.24, 0]} r={0.013} mat={m} /><Seg a={[0.22, 0.64, -0.12]} b={[0.22, 0.64, 0.12]} r={0.014} mat={clay("#3B3642")} /><Ball at={[-0.14, 0.6, 0]} r={[0.08, 0.025, 0.05]} mat={clay("#3B3642")} />
        <group position={[-0.06, 0.8, 0]} rotation={[0, 0, 0.12]}><FishB t={t} /></group>
      </group>
      {/* a house upside down, a clock that melts into the wind, a slipper with wings */}
      <Toy at={[-0.78, 1.76 + bob, -0.62]} yaw={0.35} scale={0.55} look={PJ} pose={{ hip: -0.335, feet: [{ p: [-0.1, 0.1 + 0.06 * Math.sin(t * 5), 0.36] }, { p: [0.1, 0.1 - 0.06 * Math.sin(t * 5), 0.36] }], arms: [{ to: [-0.26, 0.62, 0.02], pole: [-1, -0.4, 0] }, { to: [0.42, 1.5 + 0.07 * Math.sin(t * 9), 0.12], pole: [1, -0.6, 0] }], face: { smile: 1, brow: 0.8 } }} />
      <group position={[-0.82, 2.01 + bob, -0.6]} rotation={[0, 0.4 + 0.2 * Math.sin(t), Math.PI]} scale={0.95}><RBox at={[0, 0.16, 0]} size={[0.4, 0.32, 0.34]} r={0.015} mat={clay("#E6AE9E")} /><mesh position={[0, 0.42, 0]} rotation={[0, Math.PI / 4, 0]} material={clay("#B4604E")} castShadow><coneGeometry args={[0.35, 0.24, 4]} /></mesh><RBox at={[0, 0.1, 0.17]} size={[0.09, 0.18, 0.02]} r={0.006} mat={clay("#7C4B33")} />{[-0.12, 0.12].map((x) => <RBox key={x} at={[x, 0.2, 0.17]} size={[0.08, 0.09, 0.02]} r={0.005} mat={clay("#FFE08A", { emissive: "#FFC85A", glow: 0.6 })} />)}</group>
      <group position={[0.74, 1.9 - bob, -0.35]} rotation={[0.2, -0.5, 0.2 + 0.15 * Math.sin(t * 1.7)]} scale={1.3}><RBox at={[0, 0, 0]} size={[0.32, 0.05, 0.13]} r={0.024} mat={clay("#E8765C")} /><Ball at={[0.07, 0.045, 0]} r={[0.09, 0.05, 0.07]} mat={clay("#F6B08E")} />{[-1, 1].map((s) => <group key={s} position={[-0.04, 0.05, s * 0.06]} rotation={[s * (0.7 + 0.5 * Math.sin(t * 14)), 0, 0]}><Ball at={[0, 0, s * 0.12]} r={[0.06, 0.012, 0.13]} mat={clay("#FFFFFF")} /></group>)}</group>
      <Swarm shadow={false} mat={clay("#FFF3B8", { emissive: "#FFE27A", glow: 1 })} pts={Array.from({ length: 24 }, (_, i) => ({ p: [((random(`dx${i}`) * 4 - f * 0.6 + 8) % 4) - 2, 0.7 + 2.4 * random(`dy${i}`), -1.4] as V3, r: 0.02 + 0.015 * Math.sin(t * 4 + i) }))} />
    </Studio>
  );
};
const Purpose: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.02, 1.0, 0], h: 2.2, yaw: 0.3, pitch: 0.28 }, { at: T.andW, dur: 3, c: [-0.02, 1.06, 0], h: 2.05, yaw: 0.06 }]);
  return (
    <>
      <NightStudio view={cam} at={[0, 0.6, 0]} area={2.2}>
        <Bedroom lamp={0.7} win={[0.0, 1.95, -1.36]} />
        <Bed t={t} s={{ face: { ...ASLEEP, smile: 0.8 }, roll: 0.12 }} />
        <Cat at={[0.6, catOn(REST, 0.6, -0.26), -0.26]} yaw={-0.35} t={t} />
        {[0, 1, 2].map((i) => { const a = t * 0.9 + (i * Math.PI * 2) / 3; return <QMark key={i} at={[0.02 + 0.68 * Math.cos(a), 1.36 + 0.05 * Math.sin(t * 3 + i), 0.02 + 0.34 * Math.sin(a)]} s={0.27 * pop(t, T.andW + 0.2 + 0.25 * i)} c={[PAPER.pink, JOLT, "#8FC9F0"][i]} glow={0.25} />; })}
      </NightStudio>
    </>
  );
};
const TV: React.FC<ShotP> = ({ t, T }) => {
  const on = pop(t, T.see - 0.05), b = 1 + 0.05 * Math.sin((t - T.see) * 5), cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.3, yaw: 0.22, pitch: 0.05 }, { at: T.see - 0.1, dur: 2.6, c: [0, 1.0, 0], h: 2.05, yaw: -0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.2}>
        <RBox at={[0, 1.18, -0.2]} size={[1.94, 1.14, 0.1]} r={0.05} mat={gloss("#3B3642")} /><RBox at={[0, 1.18, -0.142]} size={[1.8, 1.0, 0.02]} r={0.008} mat={clay("#7F93DE", { emissive: "#6A80D8", glow: 0.4 })} />
        <Seg a={[0, 0.62, -0.22]} b={[0, 0.05, -0.22]} r={0.05} mat={clay("#3B3642")} /><RBox at={[0, 0.03, -0.18]} size={[0.8, 0.06, 0.4]} r={0.025} mat={clay("#3B3642")} />
        <group position={[0, 1.2, -0.08]} scale={0.98 * clamp01(on) * b}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#FFFFFF")} castShadow><cylinderGeometry args={[0.31, 0.31, 0.07, 56]} /></mesh><Puff name="hj-play" pts={[[-0.1, -0.16], [-0.1, 0.16], [0.18, 0]]} at={[0, 0, 0.03]} depth={0.03} bevel={0.02} smooth={false} mat={gloss(PAPER.pink)} /></group>
        <BrainToy at={[0.62, 0, 0.42]} yaw={-0.35} scale={0.82} pose={{ hop: 0.05 * Math.abs(Math.sin(t * 5)), arms: [[-0.46, 0.34, 0.1], [0.5, -0.1, 0.1]], face: { smile: 1, look: [-0.6, 0.6], brow: 0.6 } }}><NightCap /></BrainToy>
      </Studio>
      <Tag x={540} y={236} on={on} size={64} bg="#FFD43B">երկար տեսանյութ</Tag>
    </>
  );
};

// ================================================================ takeaway
const Tonight: React.FC<ShotP> = ({ t, T }) => {
  const a = T.fall2 + 0.42, J = jerk(t, a), calm = smooth((t - T.fear + 0.05) / 0.4), dream = pop(t, T.take.start + 0.5) * (1 - ramp(t, a, 0.15)), f = smooth((t - T.fall2 + 0.15) / 0.6);
  const cam = shotAt(t, [{ at: 0, c: [-0.08, 0.98, 0], h: 2.2, yaw: 0.02, pitch: 0.28 }, { at: T.take.start, dur: 2.6, c: [-0.08, 1.0, 0], h: 2.0, yaw: 0.2 }]);
  const wave = 0.07 * Math.sin(t * 9) * calm;
  const s: Sleep = { J, hop: 0.16 * bump(t, a, 0.42), yaw: -0.68, roll: 0.1 * calm, face: t < a ? ASLEEP : calm > 0.4 ? { eyes: 1, smile: 1, brow: 0.5, blush: 0.7 } : SHOCK, hands: calm > 0.05 && J < 0.4 ? [[lerp(-0.17, -0.44, calm), lerp(0.835, 1.02, calm) + wave, lerp(-0.05, -0.36, calm)], [0.44, 0.68, -0.86]] : undefined };
  return (
    <>
      <NightStudio view={cam} at={[0, 0.6, 0]} area={2.2}>
        <Bedroom lamp={0.9} />
        <Bed t={t} s={s} fly={bump(t, a, 0.55)} hands={calm > 0.4 ? [{ i: 0, dir: [-0.25, 1, -0.1], up: [0.9, 0.1, 0.2], pose: "open" }] : []} />
        <Cat at={[0.6, catOn(REST, 0.6, -0.28) + 0.34 * bump(t, a + 0.03, 0.55), -0.28]} yaw={-0.35} rot={[0, 0, 0.4 * bump(t, a + 0.03, 0.55)]} t={t} eyes={t > a ? 1 : 0} shock={bump(t, a + 0.03, 0.55)} />
        <Bolt at={[-0.95, 1.4, 0]} s={0.36 * J} rot={0.4} /><Bolt at={[0.92, 1.2, 0]} s={0.36 * J} rot={-0.4} />
        {/* the dream: a small fall */}
        {dream > 0.2 ? <group position={[-0.12, 1.6, 0.1]} scale={Math.min(1.04, dream)}>{[[0, 0, 0.36], [0.32, 0.0, 0.27], [-0.32, 0.0, 0.27], [0.17, 0.2, 0.26], [-0.17, 0.2, 0.26], [0.17, -0.18, 0.24], [-0.17, -0.18, 0.24]].map(([x, y, r], i) => <Ball key={i} at={[x, y, -0.16]} r={[r, r * 0.86, r * 0.4]} mat={clay("#E9EEFF", { rough: 0.9 })} shadow={false} />)}<Ball at={[-0.36, -0.42, -0.05]} r={0.07} mat={clay("#E9EEFF")} shadow={false} /><Ball at={[-0.46, -0.56, -0.05]} r={0.042} mat={clay("#E9EEFF")} shadow={false} />
          <group position={[0.02, lerp(0.02, -0.2, f), 0.06]} rotation={[0.2, 0.3, 0.35 * Math.sin(t * 5)]} scale={0.27}><group position={[0, -0.8, 0]}><Toy look={PJ} pose={{ arms: [{ to: [-0.5, 1.55 + 0.1 * Math.sin(t * 12), 0.1], pole: [-0.5, -1, 0] }, { to: [0.5, 1.55 - 0.1 * Math.sin(t * 12), 0.1], pole: [0.5, -1, 0] }], feet: [{ p: [-0.26, 0.15 + 0.08 * Math.sin(t * 11), 0.15] }, { p: [0.26, 0.15 - 0.08 * Math.sin(t * 11), -0.15] }], face: SHOCK }} /></group></group>
          {[-0.22, 0, 0.24].map((x, i) => <Seg key={x} a={[x, 0.2 + 0.05 * (i % 2), 0.02]} b={[x, 0.34 + 0.05 * (i % 2), 0.02]} r={0.008} mat={clay("#8FA3D9")} shadow={false} />)}</group> : null}
      </NightStudio>
      <Zs p={[-0.66, 1.0, 0.2]} view={cam} t={t} on={t < a ? 1 - clamp01(dream) : 0} />
    </>
  );
};
const ASK = Array.from({ length: 24 }, (_, i): V3 => i < 21 ? (() => { const p = curveAt(QMARK, i / 20); return [p.x, p.y, 0]; })() : [[-0.045, -0.24, 0], [0.045, -0.24, 0], [0, -0.32, 0]][i - 21] as V3);
const Neighbours: React.FC<ShotP> = ({ t, T }) => {
  const q = smooth((t - T.why2 + 0.2) / 0.9), wave = (i: number) => [T.sleepW - 0.1 + 0.15 * ((i * 5) % 12), T.lots + 0.4 + 0.2 * ((i * 7) % 12)];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.9, 0], h: 3.9, yaw: 0.18, pitch: 0.03 }, { at: T.sleepW - 0.2, dur: 2.2, c: [0, 2.32, 0], h: 4.75, yaw: 0.0 }, { at: T.why2 - 0.45, dur: 1.2, c: [0, 2.9, 0], h: 5.7, yaw: -0.08, pitch: 0.02 }]);
  return (
    <Studio view={cam} at={[0, 1.8, 0]} area={4} floor={false} bg="#3F509B" light={2.0} ambient={0.9} keyDir={[-2.5, 5, 7]}>
      <House t={t} at={wave} quest={q}>
        {q > 0.01 ? <Swarm shadow={false} mat={clay("#FFF6C8", { emissive: "#FFE27A", glow: 1.3 })} pts={ASK.map((p, i) => { const s = HSTARS[(i * 2) % HSTARS.length].p, k = smooth(q * 1.5 - 0.5 * random(`ak${i}`)); return { p: [lerp(s[0] * 0.5, p[0] * 0.95, k), lerp(s[1] * 0.6 + 2, 4.2 + p[1] * 0.84, k), lerp(-3, -0.2, k)] as V3, r: (0.066 + 0.012 * Math.sin(t * 5 + i)) * Math.min(1, q * 3) }; })} /> : null}
      </House>
    </Studio>
  );
};

const HOOK = "Քնելիս հանկարծ|ցնցվում ես", SOME = "Քնելիս ցնցվում են|շատ-շատերը", CLOSE = "Իսկ թե ինչու,|դեռ չգիտենք";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Jump], [T.common.start - 0.05, Named], [T.alone - 0.3, Everyone], [T.what.start - 0.05, PhoneFall], [T.and - 0.2, Border], [T.sig - 0.75, Signal], [T.partW - 0.2, OneLeg], [T.some - 0.2, Extras], [T.why.start - 0.05, Shrug], [T.three - 0.2, Scales], [T.tree.start - 0.05, TreeNight], [T.dying.start - 0.05, Control], [T.hand.start - 0.05, Library], [T.over - 0.2, Shift],
    [T.known.start - 0.05, Observed], [T.coffee - 0.2, Triggers], [T.ordin - 0.2, Harmless], [T.ifW - 0.15, Awake], [T.worth - 0.2, Visit], [T.point.start - 0.05, Dreams], [T.andW - 0.15, Purpose], [T.see - 0.15, TV], [T.take.start - 0.05, Tonight], [T.sleepW - 0.15, Neighbours], [end + 0.25, Jump]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.12, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.common.start ? <NTitle text={HOOK} on={1 - ramp(t, T.common.start - 0.35, 0.3)} size={80} /> : null}
      {t > T.name - 0.2 && t < T.what.start ? <NTitle text={"հիպնիկ ցնցում"} on={ramp(t, T.name - 0.1, 0.35) * (1 - ramp(t, T.what.start - 0.3, 0.25))} size={82} /> : null}
      {t > T.sleepW && t < T.why2 ? <NTitle text={SOME} on={ramp(t, T.sleepW + 0.2, 0.35) * (1 - ramp(t, T.why2 - 0.3, 0.25))} size={72} /> : null}
      {t > T.why2 ? <NTitle text={CLOSE} on={ramp(t, T.why2 + 0.05, 0.35) * (1 - ramp(t, end, 0.25))} size={78} /> : null}
      {t > end + 0.3 ? <NTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={80} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.jolt, name: "thud" }, { t: T.name, name: "pop" }, { t: T.many, name: "pluck2" }, { t: T.relax + 0.36, name: "thud" }, { t: T.sud2, name: "pop" }, { t: T.contr, name: "swish" }, { t: T.only + 0.05, name: "pluck3" }, { t: T.bang, name: "thud" },
    { t: T.why.start + 0.05, name: "pluck1" }, { t: T.unequal, name: "click" }, { t: T.save, name: "thud" }, { t: T.send + 0.5, name: "click" }, { t: T.stray, name: "swish" }, { t: T.harmless, name: "ding" }, { t: T.why2 + 0.5, name: "chime" },
  ];
};
export const HYPNIC: StudioDef = { id: "HypnicJerk3D", short: "hypnic_jerk", raw: RAW, Scene, cues, ownTitle: ["hook", "common", "what", "why", "tree", "dying", "handover", "known", "long_pointer", "takeaway"] };
