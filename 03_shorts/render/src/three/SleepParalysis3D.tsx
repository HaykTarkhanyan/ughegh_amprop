// sleep_paralysis: awake, eyes open, and the body does not move (03_shorts/sleep_paralysis: script, FACTS.md). 3D studio (DECISIONS #77); replaces the Manim v2.
//   hook      a girl in her grandmother's room by moonlight, seen from the foot of the bed: the eyes wake up, the body is stone; the coat on the stand looks like someone
//   khipilik  an old book opens into a house: the khipilik hops onto a sleeping grandfather's chest and takes his breath; Fuseli at his "Nightmare", the picture built in clay
//   switch    the spirit goes up in smoke; the switch of the muscles on the wall; the dream runs and the legs run with it, until the brain turns the switch: then only the dream
//             plays football; close: the eyes still move under the lids, the chest still rises
//   mismatch  a bunk bed: consciousness sleeps on top, the muscles (a strong man) below. Mostly both get up; sometimes one wakes alone. Fear; the coat comes alive; the lamp: a coat
//   numbers   a hundred beds, 8 awake; a hundred students, 28 awake; a third study with another number (Norway, 19 of 100 beds for 18.8%); sleep debt; why the groups differ: unknown
//   doctor    morning, it passes by itself; a regular hour, lying on the side; when it comes back often, a doctor
//   pointer   a dolphin whose brain halves take turns; a jellyfish that naps without a brain; the long video
//   takeaway  the same night, calm; the book shuts on the khipilik; the strong man gets up a little late
// Colours: teal = muscles on, grey stone = muscles off, yellow = awake, pink = fear and what is not known. The figure at the bed is only ever the coat on its stand.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, TOY, Tag, Toy, Tube, clay, fade, gloss, joints, metal, shotAt, walk } from "./studio";
import type { StudioProps, ToyLook, ToyPose, View } from "./studio";
import { during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft } from "./parts/air";
import { EYE, EyePerson, aimEyes, headOf } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies } from "./parts/folk";
import { Num } from "./parts/labels";
import { light } from "./parts/light";
import { BX, Built, CY, SP, build, hexMix, once, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { canvasMat, withFont } from "./parts/paint";
import { Peep } from "./parts/peep";
import { Chair, CoatFront, Glasses, Stetho, Table } from "./parts/things";
import { Cuff, aimHand, handGeo, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import RAW from "../data/sleep_paralysis.json";

const ON = "#1FA596", STONE = "#99A1AE", AWAKE = "#FFC93C", FEAR = "#F0487F", WALL = "#3A5F7C", DEEP = "#1E3448", BRASS = "#E0B04A";
const GIRL: ToyLook = { top: ON, sleeve: ON, legs: ON, shoes: "#F2C19A", skin: "#F6C9A3", hair: "#2E2430", style: "bob", logo: false };
const IRIS = "#7A4A2A";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const r10 = (k: number) => Math.round(k * 10) / 10;
const frac = (x: number) => ((x % 1) + 1) % 1;

const times = (S: Timeline) => ({
  wake: S.at("hook", "Արթնանում"), eyesW: S.at("hook", "աչքերդ"), cant: S.at("hook", "չես"), move: S.at("hook", "շարժվել"), seems: S.at("hook", "թվում"), who: S.at("hook", "ինչ-որ"),
  kh: S.beat("khipilik"), name: S.at("khipilik", "խիպիլիկ"), evil: S.at("khipilik", "չար"), night: S.at("khipilik", "գիշերը"), sits: S.at("khipilik", "նստում"), chest: S.at("khipilik", "կրծքին", 0), breath: S.at("khipilik", "թողնում"), painter: S.at("khipilik", "Իսկ"), fus: S.at("khipilik", "Հենրի"), canvas: S.at("khipilik", "Մղձավանջ"), chest2: S.at("khipilik", "կրծքին", 1), demon: S.at("khipilik", "դև"),
  sw: S.beat("switch"), no: S.at("switch", "չէ"), para: S.at("switch", "կաթված"), all: S.at("switch", "ամեն"), one: S.at("switch", "անջատիչից"), rem: S.at("switch", "Արագ"), dream: S.at("switch", "երազ", 0), brain: S.at("switch", "ուղեղդ"), press: S.at("switch", "ճնշում"), most: S.at("switch", "կամային"), helps: S.at("switch", "դա", 1), act: S.at("switch", "չխաղաս"), eyes2: S.at("switch", "Աչքերդ"), and2: S.at("switch", "ու", 1), brW: S.at("switch", "շնչել"),
  mis: S.beat("mismatch"), cons: S.at("mismatch", "գիտակցությունդ"), musc: S.at("mismatch", "մկաններդ"), both: S.at("mismatch", "միասին"), but: S.at("mismatch", "Բայց"), cons2: S.at("mismatch", "գիտակցությունն"), ahead: S.at("mismatch", "առաջ", 0), awake: S.at("mismatch", "Արդեն"), swW: S.at("mismatch", "մկանների"), sec: S.at("mismatch", "վայրկյան"), min: S.at("mismatch", "րոպե"), off: S.at("mismatch", "անջատված"), stuck: S.at("mismatch", "անշարժ"), fear: S.at("mismatch", "վախ", 0), fear2: S.at("mismatch", "վախը"), hall: S.at("mismatch", "հալյուցինացիաներ"), hence: S.at("mismatch", "այստեղից"), some: S.at("mismatch", "ինչ-որ"), feel: S.at("mismatch", "զգացողությունը"),
  num: S.beat("numbers"), y11: S.at("numbers", "2011"), life: S.at("numbers", "կյանքում"), gen: S.at("numbers", "ընդհանուր"), n8: S.at("numbers", "շուրջ"), stu: S.at("numbers", "ուսանողների"), n28: S.at("numbers", "28"), other: S.at("numbers", "Այլ"), differ: S.at("numbers", "տարբեր", 0), lack: S.at("numbers", "Քնի"), messy: S.at("numbers", "խառը"), but2: S.at("numbers", "բայց"), unk: S.at("numbers", "հայտնի"),
  doc: S.beat("doctor"), safe: S.at("doctor", "վտանգավոր"), self: S.at("doctor", "ինքն"), may: S.at("doctor", "Կարող"), reg: S.at("doctor", "կանոնավոր"), back: S.at("doctor", "մեջքի"), ifW: S.at("doctor", "Իսկ"), rep: S.at("doctor", "կրկնվում"), worry: S.at("doctor", "անհանգստացնում"), worth: S.at("doctor", "արժե"),
  point: S.beat("long_pointer"), half: S.at("long_pointer", "ուղեղի"), turns: S.at("long_pointer", "հերթով"), andW: S.at("long_pointer", "և"), jelly: S.at("long_pointer", "մեդուզան"), nob: S.at("long_pointer", "որն"), see: S.at("long_pointer", "տե՛ս"),
  take: S.beat("takeaway"), cant2: S.at("takeaway", "չկարողանաս"), may2: S.at("takeaway", "դա"), khip: S.at("takeaway", "Խիպիլիկ"), none: S.at("takeaway", "չկա", 1), are: S.at("takeaway", "Կան"), late: S.at("takeaway", "ուշ"), on: S.at("takeaway", "միանում"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ words on the night
const RING = [...Array.from({ length: 16 }, (_, i) => `${(5.5 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(5.5 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 ${DEEP}`), `0 6px 18px ${DEEP}90`].join(", ");
const NTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 78 }) => {
  if (on <= 0.01) return null;
  const L = text.split("|");
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 168, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
      {L.map((l, i) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1190 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 22px 4px", borderRadius: 14, whiteSpace: "nowrap", color: i === L.length - 1 ? "#2E2933" : "#FFFFFF", textShadow: i === L.length - 1 ? "none" : RING,
        background: i === L.length - 1 ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span></div>)}
    </div>
  );
};
const Zs: React.FC<{ p: V3; view: View; t: number; on: number; c?: string; s?: number }> = ({ p, view, t, on, c = "#FFFFFF", s = 1 }) => on <= 0.02 ? null : <>{[0, 1, 2].map((i) => { const u = frac(t * 0.42 + i / 3); return <Num key={i} p={[p[0] + s * (0.08 * Math.sin(u * 5 + i) + 0.12 * u), p[1] + s * 0.5 * u, p[2]]} view={view} on={on * Math.sin(Math.PI * u)} size={40 + 44 * u} color={c}>զ</Num>; })}</>;
const QMARK: V3[] = [[-0.3, 0.56, 0], [-0.24, 0.82, 0], [0, 0.95, 0], [0.26, 0.82, 0], [0.28, 0.56, 0], [0.1, 0.36, 0], [0, 0.18, 0], [0, 0.02, 0]];
const QMark: React.FC<{ at: V3; s: number; c?: string; yaw?: number }> = ({ at, s, c = FEAR, yaw = 0 }) => { const m = gloss(c, { emissive: c, glow: 0.3 }); return s <= 0.02 ? null : <group position={at} scale={s} rotation={[0, yaw, 0]}><Tube name="sp-q" pts={QMARK} r={0.09} mat={m} /><Ball at={QMARK[0]} r={0.09} mat={m} /><Ball at={QMARK[7]} r={0.09} mat={m} /><Ball at={[0, -0.26, 0]} r={0.115} mat={m} /></group>; };
// where the eyes go: [time, yaw, pitch], a quick move to each
const gaze = (t: number, keys: [number, number, number][], d = 0.16) => { let y = keys[0][1], p = keys[0][2]; for (const [a, b, c] of keys.slice(1)) { const k = smooth((t - a) / d); y = lerp(y, b, k); p = lerp(p, c, k); } return { yaw: y, pitch: p }; };

// ================================================================ a person on their back in a bed along z (head at -z, feet at +z), and a quilt computed from the body
const TOP = 0.5;
type Lie = { top?: number; lean?: number; sit?: number; kick?: [number, number]; hands?: [V3 | null, V3 | null]; head?: ToyPose["head"]; face?: ToyPose["face"]; twist?: number };
const lie = ({ top = TOP, lean = -1.15, sit = 0, kick = [0, 0], hands = [null, null], head, face, twist }: Lie = {}): ToyPose => {
  const rest = (s: number): V3 => mix3([s * 0.31, top + 0.185, -0.12], [s * 0.2, top + 0.23, 0.28], sit);
  const foot = (s: number, k: number) => ({ p: [s * 0.11, top + 0.005 + 0.32 * k, 0.77 - 0.24 * k] as V3, pitch: -1.35 + 0.5 * k });
  return { hip: top + 0.13 - TOY.hip, lean: lerp(lean, -0.05, sit), twist, feet: [foot(-1, kick[0]), foot(1, kick[1])], head: head ?? { pitch: 0.28 * (1 - sit) }, face,
    arms: [{ to: hands[0] ?? rest(-1), pole: [-1, lerp(0.35, -0.5, sit), 0] }, { to: hands[1] ?? rest(1), pole: [1, lerp(0.35, -0.5, sit), 0] }] };
};
type Pt = { x: number; y: number; z: number; r: number };
const bodyPts = (pose: ToyPose, sit = 0, breath = 0, side = 0): Pt[] => {
  const J = joints(pose), out: Pt[] = [], c = Math.cos(side), s0 = Math.sin(side);
  const W = (p: THREE.Vector3, r: number) => { const dy = p.y - J.hipY; out.push({ x: p.x * c - dy * s0, y: J.hipY + p.x * s0 + dy * c, z: p.z, r }); };
  for (let k = 0; k < lerp(7, 1, smooth(sit * 1.6)); k++) for (const s of [-0.09, 0.09]) W(J.T(s, k * 0.075, 0.03), 0.135 + breath * smooth(k / 3));
  for (const l of J.legs) {
    for (let k = 0; k <= 5; k++) { W(l.h.clone().lerp(l.mid, k / 5), 0.108); W(l.mid.clone().lerp(l.end, k / 5), 0.092); }
    W(l.end.clone().add(new THREE.Vector3(0, -Math.sin(l.pitch) * 0.13, Math.cos(l.pitch) * 0.13)), 0.07);
  }
  return out;
};
const NU = 60, NM = 30, ND = 7, HW = 0.56, DROP = 0.32, NS = NM + 2 * ND;
const tent = (P: Pt[], x: number, z: number, top: number) => { let h = top + 0.02; for (const p of P) { const d = Math.hypot(x - p.x, z - p.z); if (d > 0.75) continue; const y = p.y + p.r - 1.12 * (Math.sqrt(d * d + 0.0121) - 0.11); if (y > h) h = y; } return h; };
const PATCH = ["#C9553F", "#EBC99B", "#3E6E97", "#D98F3D", "#F4E7D0", "#8E3E58", "#86A97C"];
const RUGGED = ["#8B2F3C", "#8B2F3C", "#C98A4A", "#8B2F3C", "#33456B"];
type QuiltP = { pose: ToyPose; t?: number; top?: number; sit?: number; stone?: number; side?: number; breath?: number; pal?: string[]; seed?: string; hw?: number };
// stone 0..1: from the feet up it turns to grey stone (the body under it is off); the white fold at the chest never does
const Quilt: React.FC<QuiltP> = ({ pose, top = TOP, sit = 0, stone = 0, side = 0, breath = 0, pal = PATCH, seed = "q", hw = HW }) => {
  const { g, base, grey } = useMemo(() => {
    const n = (NU + 1) * (NS + 1), G = new THREE.BufferGeometry(), idx: number[] = [], b: number[] = [], gr: number[] = [], w = new THREE.Color("#FFF8EC"), P = pal.map((c) => new THREE.Color(c)), S = [new THREE.Color("#8F97A5"), new THREE.Color("#A3ABB7")];
    for (let s = 0; s < 2; s++) for (let i = 0; i <= NU; i++) for (let j = 0; j <= NS; j++) {
      const pi = Math.floor((i - 7) / 9), pj = Math.floor((j + 2) / 8), q = i < 7 ? w : P[Math.floor(random(`${seed}${pi}|${pj}`) * P.length * 0.999)], a = S[(pi + pj + 40) % 2];
      const seam = i >= 7 && ((i - 7) % 9 === 0 || (j + 2) % 8 === 0) ? 0.86 : 1;
      b.push(q.r * seam, q.g * seam, q.b * seam); gr.push(a.r * seam, a.g * seam, a.b * seam);
    }
    const id = (i: number, j: number) => i * (NS + 1) + j;
    for (let i = 0; i < NU; i++) for (let j = 0; j < NS; j++) { const a = id(i, j), c = id(i, j + 1), d = id(i + 1, j), e = id(i + 1, j + 1); idx.push(a, d, c, c, d, e, a + n, c + n, d + n, c + n, e + n, d + n); }
    const rim: number[] = []; for (let j = 0; j <= NS; j++) rim.push(id(0, j)); for (let i = 1; i <= NU; i++) rim.push(id(i, NS)); for (let j = NS - 1; j >= 0; j--) rim.push(id(NU, j)); for (let i = NU - 1; i > 0; i--) rim.push(id(i, 0));
    rim.forEach((a, k) => { const c = rim[(k + 1) % rim.length]; idx.push(a, c, a + n, c, c + n, a + n); });
    G.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(2 * n * 3), 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(b), 3)); G.setIndex(idx);
    return { g: G, base: b, grey: gr };
  }, [pal, seed]);
  const P = bodyPts(pose, sit, breath, side), A = g.getAttribute("position") as THREE.BufferAttribute, C = g.getAttribute("color") as THREE.BufferAttribute, n = (NU + 1) * (NS + 1), z0 = lerp(-0.29, 0.06, sit), z1 = 1.0;
  let M: number[][] = Array.from({ length: NU + 1 }, (_, i) => Array.from({ length: NM + 1 }, (_, j) => tent(P, lerp(-hw, hw, j / NM), lerp(z0, z1, i / NU), top)));
  for (let k = 0; k < 2; k++) M = M.map((row, i) => row.map((v, j) => (2 * v + M[Math.max(0, i - 1)][j] + M[Math.min(NU, i + 1)][j] + row[Math.max(0, j - 1)] + row[Math.min(NM, j + 1)]) / 6));
  for (let i = 0; i <= NU; i++) {
    const u = i / NU, z = lerp(z0, z1, u), hard = i < 7 ? 0 : smooth((stone * 1.2 - (1 - u)) / 0.14);
    for (let j = 0; j <= NS; j++) {
      const m = Math.max(0, Math.min(NM, j - ND)), sd = j < ND ? -1 : j > ND + NM ? 1 : 0, dn = sd < 0 ? ND - j : sd > 0 ? j - ND - NM : 0, q = dn / ND, fold = 0.016 * Math.sin(z * 21 + sd) * q + 0.01 * Math.sin(z * 47) * q;
      const pi = (i - 7) / 9, pj = (j + 2) / 8, puff = i < 7 ? 0.014 : 0.016 * Math.abs(Math.sin(Math.PI * pi) * Math.sin(Math.PI * pj));
      const y = M[i][m] + puff - DROP * q - (i === 0 ? 0.014 : 0), x = lerp(-hw, hw, m / NM) + sd * (0.02 * Math.sin(Math.min(1, q * 4) * Math.PI * 0.5) + fold), a = i * (NS + 1) + j;
      A.setXYZ(a, x, y, z); A.setXYZ(n + a, x - sd * 0.03, y - (sd ? 0.004 : 0.03), z);
      for (const o of [a, n + a]) C.setXYZ(o, lerp(base[3 * o], grey[3 * o], hard), lerp(base[3 * o + 1], grey[3 * o + 1], hard), lerp(base[3 * o + 2], grey[3 * o + 2], hard));
    }
  }
  A.needsUpdate = true; C.needsUpdate = true;
  g.computeVertexNormals();
  return <mesh geometry={g} material={once("sp-wool", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.92, envMapIntensity: 0.4, side: THREE.DoubleSide }))} castShadow receiveShadow frustumCulled={false} />;
};
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose };
type SleeperP = { pose: ToyPose; stone?: number; eyes?: EyesP; sit?: number; side?: number; breath?: number; look?: ToyLook; hands?: HandSpec[]; onHead?: React.ReactNode; quilt?: boolean; top?: number; pal?: string[]; seed?: string; children?: React.ReactNode };
const Sleeper: React.FC<SleeperP> = ({ pose, stone = 0, eyes, sit = 0, side = 0, breath = 0, look = GIRL, hands, onHead, quilt = true, top = TOP, pal, seed, children }) => {
  const k = smooth((stone - 0.45) / 0.4), hy = joints(pose).hipY, c = hexMix(look.top ?? ON, STONE, k), skin = hexMix(look.skin ?? GIRL.skin!, STONE, k), w = wrists(pose, [0, 0, 0], 0);
  const H: HandSpec[] = hands ?? [{ i: 0, dir: [0.12, -0.25, 1], up: [-0.1, 1, 0.25], pose: "flat" }, { i: 1, dir: [-0.12, -0.25, 1], up: [0.1, 1, 0.25], pose: "flat" }];
  return (
    <group>
      <group position={[0, hy, 0]} rotation={[0, 0, side]}><group position={[0, -hy, 0]}>
        <EyePerson look={{ ...look, top: c, sleeve: c }} pose={pose} eyes={{ iris: IRIS, ...eyes }} onHead={<>{look.hair === GIRL.hair ? <Fringe /> : null}{onHead}</>} />
        {H.map((h) => <group key={h.i}><group position={w[h.i].c} quaternion={aimHand(h.dir, h.up)}><mesh geometry={handGeo(h.pose ?? "flat", h.i ? -1 : 1)[0]} material={clay(skin, { rough: 0.55 })} castShadow receiveShadow /></group><Cuff at={w[h.i].e} dir={w[h.i].d} color={c} /></group>)}
        {children}
      </group></group>
      {quilt ? <Quilt pose={pose} top={top} sit={sit} stone={stone} side={side} breath={breath} pal={pal} seed={seed} /> : null}
    </group>
  );
};
// a fringe for the girl's hair, so its front does not look like a cap
const Fringe: React.FC = () => <>{[[-0.95, 0.72, 0.05], [-0.62, 0.9, 0.056], [-0.28, 0.98, 0.058], [0.06, 1.0, 0.058], [0.4, 0.95, 0.056], [0.74, 0.84, 0.054], [1.05, 0.68, 0.048]].map(([a, e, r], i) => <Ball key={i} at={[Math.sin(a) * Math.cos(e) * 0.193, Math.sin(e) * 0.205, Math.cos(a) * Math.cos(e) * 0.193]} r={[r, r * 0.9, r]} mat={clay(GIRL.hair!, { rough: 0.75 })} />)}</>;
// closed lids with the eyeball moving under them
const LidBulge: React.FC<{ yaw: number; pitch?: number; skin?: string }> = ({ yaw, pitch = 0, skin = GIRL.skin! }) => <>{[-1, 1].map((s) => <Ball key={s} at={[s * EYE.x + 0.05 * Math.sin(yaw), EYE.y + 0.05 * Math.sin(pitch) - 0.004, EYE.z + 0.05 * Math.cos(yaw)]} r={0.0255} mat={clay(skin, { rough: 0.5 })} shadow={false} />)}</>;

// ================================================================ grandmother's room at night: an iron bed, a carpet on the wall, a coat on its stand
const bedGeo = () => build("sp-bed", () => {
  const W = "#EDF1F5", B = BRASS, p: Part[] = [{ g: BX(1.1, 0.07, 2.14, 0.02), c: "#C6CED8", at: [0, 0.27, 0] }, { g: BX(1.04, 0.2, 2.06, 0.07), c: "#FFFDF6", at: [0, 0.4, 0] }];
  for (const [z, h] of [[-1.09, 1.12], [1.08, 0.66]]) {
    for (const x of [-0.58, 0.58]) p.push({ g: CY(0.028, h, 16), c: W, at: [x, h / 2, z] }, { g: SP(0.058), c: B, at: [x, h + 0.03, z] }, { g: SP(0.034), c: B, at: [x, h * 0.72, z] });
    p.push({ g: CY(0.02, 1.16, 14), c: W, at: [0, h - 0.06, z], rot: [0, 0, Math.PI / 2] }, { g: CY(0.018, 1.16, 14), c: W, at: [0, 0.38, z], rot: [0, 0, Math.PI / 2] });
    for (let i = -3; i <= 3; i++) p.push({ g: CY(0.013, h - 0.44, 10), c: W, at: [i * 0.145, (h + 0.32) / 2, z] }, { g: SP(0.024), c: B, at: [i * 0.145, (h + 0.36) / 2, z] });
  }
  return p;
});
const Pillows: React.FC = () => <><RBox at={[0, 0.57, -0.84]} size={[0.94, 0.16, 0.44]} r={0.075} rot={[0.12, 0, 0]} mat={clay("#F2E4CC", { rough: 0.95 })} /><RBox at={[0, 0.7, -0.83]} size={[0.8, 0.15, 0.44]} r={0.072} rot={[0.5, 0, 0]} mat={clay("#FFFFFF", { rough: 0.95 })} /></>;
const rugMat = () => canvasMat("sp-rug", 1200, 640, (g) => {
  const box = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const dia = (x: number, y: number, a: number, b: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.lineTo(x - a, y); g.fill(); };
  const step = (x: number, y: number, s: number, c: string) => { for (const [w, h] of [[1, 3.4], [2, 2.6], [3, 1.8], [3.8, 1]]) box(x - (w * s) / 2, y - (h * s) / 2, w * s, h * s, c); };
  box(0, 0, 1200, 640, "#24365C"); for (let i = 0; i < 24; i++) for (const y of [32, 608]) dia(25 + i * 50, y, 17, 17, i % 2 ? "#E9D3A6" : "#C25A3C"); for (let i = 1; i < 12; i++) for (const x of [32, 1168]) dia(x, 32 + i * 48, 17, 17, i % 2 ? "#E9D3A6" : "#C25A3C");
  box(64, 64, 1072, 512, "#E9D3A6"); box(76, 76, 1048, 488, "#7F2A3A");
  for (const [i, x] of [280, 600, 920].entries()) { step(x, 320, 88, "#E9D3A6"); step(x, 320, 76, i === 1 ? "#24365C" : "#B8483A"); step(x, 320, 46, "#E9D3A6"); step(x, 320, 34, i === 1 ? "#B8483A" : "#24365C"); dia(x, 320, 18, 18, "#E9D3A6"); }
  for (const x of [128, 440, 760, 1072]) for (const y of [150, 320, 490]) { dia(x, y, 22, 30, "#C98A4A"); dia(x, y, 10, 14, "#24365C"); }
});
const Rug: React.FC<{ at: V3; w?: number }> = ({ at, w = 1.5 }) => <group position={at}><RBox at={[0, 0, 0]} size={[w, w * 0.533, 0.025]} r={0.006} mat={clay("#24365C", { rough: 1 })} /><mesh position={[0, 0, 0.0135]} material={rugMat()} receiveShadow><planeGeometry args={[w, w * 0.533]} /></mesh></group>;
const HAT: [number, number][] = [[0, 0.155], [0.06, 0.16], [0.105, 0.14], [0.118, 0.07], [0.125, 0.03], [0.2, 0.018], [0.225, 0.028], [0.226, 0.018], [0.2, 0.0], [0, 0.0]];
// k: how much the coat seems to be someone
const CoatStand: React.FC<{ at: V3; k?: number; t: number; yaw?: number; look?: [number, number]; blink?: number }> = ({ at, k = 0, t, yaw = 0.35, look = [0.5, -0.3], blink = 0 }) => {
  const q = clamp01(k), wood = clay("#8D5B3C", { rough: 0.6 }), cloth = clay("#4C5478", { rough: 0.95 }), sway = q * 0.03 * Math.sin(t * 2.1), e = clamp01(q * 1.6 - 0.3) * (1 - blink);
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      {[0, 1, 2].map((i) => <Seg key={i} a={[0, 0.16, 0]} b={[0.23 * Math.sin(i * 2.1 + 0.4), 0.02, 0.23 * Math.cos(i * 2.1 + 0.4)]} r={0.018} mat={wood} />)}
      <Seg a={[0, 0.1, 0]} b={[0, 1.47, 0]} r={0.022} mat={wood} />
      <group position={[0, 0.3, 0]} rotation={[0.07 * q, 0, -0.1 * q + sway]} scale={[1 + 0.12 * q, 1 + 0.16 * q, 1 + 0.12 * q]}><group position={[0, -0.3, 0]}>
        <Lathe at={[0, 0.36, 0]} name="sp-coat" pts={[[0.17, 0.0], [0.2, 0.0], [0.205, 0.03], [0.18, 0.35], [0.165, 0.6], [0.185, 0.76], [0.15, 0.86], [0.07, 0.92], [0, 0.93]]} scale={[1, 1, 0.66]} mat={cloth} />
        <Seg a={[0.012, 0.42, 0.133]} b={[0.012, 1.1, 0.12]} r={0.006} mat={clay("#383F5E")} shadow={false} />{[0.6, 0.78, 0.96].map((y) => <Ball key={y} at={[0.045, y, 0.128]} r={0.016} mat={gloss(BRASS)} shadow={false} />)}
        {[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.16, 1.17, 0]} b={mix3([s * 0.225, 0.93, 0.02], s < 0 ? [-0.27, 0.95, 0.08] : [0.33, 1.05, 0.16], q)} r={0.062} r2={0.056} mat={cloth} /><Seg a={mix3([s * 0.225, 0.93, 0.02], s < 0 ? [-0.27, 0.95, 0.08] : [0.33, 1.05, 0.16], q)} b={mix3([s * 0.235, 0.7, 0.04], s < 0 ? [-0.36, 0.75, 0.16] : [0.47, 1.24, 0.26], q)} r={0.056} r2={0.06} mat={cloth} /></group>)}
        <mesh position={[0, 1.27, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.85, 1.4]} material={clay("#B8483A", { rough: 0.95 })} castShadow><torusGeometry args={[0.09, 0.038, 12, 32]} /></mesh><Seg a={[-0.06, 1.24, 0.09]} b={[-0.075, 0.98, 0.14]} r={0.034} mat={clay("#B8483A", { rough: 0.95 })} />
        {q > 0.02 ? <Ball at={[0, 1.37, 0]} r={[0.112 * smooth(q * 2), 0.115 * smooth(q * 2), 0.108 * smooth(q * 2)]} mat={clay("#3C4A74", { rough: 0.95 })} /> : null}
        {e > 0.03 ? [-1, 1].map((s) => <group key={s} position={[s * 0.05, 1.378, 0.096]}><Ball at={[0, 0, 0]} r={[0.041, 0.046 * e, 0.02]} mat={clay("#F1F7DC", { emissive: "#E9F5C8", glow: 0.75 })} shadow={false} /><Ball at={[0.015 * look[0], 0.016 * look[1], 0.016]} r={[0.018, 0.022 * e, 0.008]} mat={gloss("#1A1722")} shadow={false} /></group>) : null}
        <group position={[0, 1.45 - 0.005 * q, -0.01]} rotation={[-0.2, 0, 0.06]}><Lathe at={[0, 0, 0]} name="sp-hat" pts={HAT} mat={clay("#7A5240", { rough: 0.9 })} /><mesh position={[0, 0.056, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1.8]} material={clay("#C2503A")}><torusGeometry args={[0.118, 0.01, 8, 40]} /></mesh></group>
      </group></group>
    </group>
  );
};
// the shadow of the stand on the wall, which could be a person's
const SHADE: [number, number][] = [[-0.3, 0], [-0.27, 0.5], [-0.3, 0.95], [-0.2, 1.2], [-0.09, 1.28], [-0.1, 1.4], [-0.24, 1.44], [-0.23, 1.49], [-0.13, 1.5], [-0.1, 1.68], [0.1, 1.68], [0.13, 1.5], [0.23, 1.49], [0.24, 1.44], [0.1, 1.4], [0.09, 1.28], [0.2, 1.2], [0.3, 0.95], [0.27, 0.5], [0.3, 0]];
const WallShade: React.FC<{ k: number; x?: number }> = ({ k, x = -1.05 }) => k <= 0.02 ? null : <Puff name="sp-shade" pts={SHADE.map(([a, b]) => [a, b] as [number, number])} at={[x, 0.2, -1.392]} depth={0.002} bevel={0.004} mat={fade("#101E30", 0.55 * clamp01(k))} shadow={false} />;
const STARS = Array.from({ length: 18 }, (_, i) => ({ x: random(`px${i}`), y: random(`py${i}`), r: 0.004 + 0.005 * random(`pr${i}`) }));
const Window: React.FC<{ at: V3; day?: number }> = ({ at, day = 0 }) => (
  <group position={at}>
    <RBox at={[0, 0, 0]} size={[0.62, 0.86, 0.03]} r={0.01} mat={clay(hexMix("#173657", "#BFE6F8", day), { emissive: hexMix("#23507E", "#CDEBFA", day), glow: 0.6 })} shadow={false} />
    {day < 0.5 ? <><Ball at={[0.06, 0.16, 0.03]} r={[0.13, 0.13, 0.03]} mat={clay("#FFF7DA", { emissive: "#FFF2C8", glow: 0.8 })} shadow={false} /><Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={STARS.map((s) => ({ p: [(s.x - 0.5) * 0.54, (s.y - 0.5) * 0.78, 0.02] as V3, r: s.r }))} /></> : <Ball at={[0.08, 0.1, 0.03]} r={[0.12, 0.12, 0.03]} mat={clay("#FFE27A", { emissive: "#FFD24D", glow: 0.9 })} shadow={false} />}
    {[[0, 0.45, 0.74, 0.07], [0, -0.45, 0.8, 0.08], [-0.34, 0, 0.07, 0.9], [0.34, 0, 0.07, 0.9], [0, 0, 0.035, 0.86], [0, 0.0, 0.64, 0.035]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.045]} size={[w, h, 0.07]} r={0.012} mat={clay("#EEF3F7")} />)}
  </group>
);
const Lamp: React.FC<{ at: V3; on?: number }> = ({ at, on = 0 }) => (
  <group position={at}>
    <Lathe at={[0, 0, 0]} name="sp-lampb" pts={[[0, 0], [0.075, 0], [0.08, 0.015], [0.03, 0.04], [0.05, 0.12], [0.022, 0.2], [0.012, 0.25], [0, 0.25]]} mat={gloss("#D98F3D")} />
    <mesh position={[0, 0.33, 0]} material={clay("#FFE9BE", { emissive: "#FFCF6B", glow: r10(1.15 * on), side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.08, 0.15, 0.19, 36, 1, true]} /></mesh>
  </group>
);
const floorGeo = () => build("sp-floor", () => { const p: Part[] = [{ g: BX(12, 0.1, 9), c: "#4A4356", at: [0, -0.056, 1.5] }]; for (let i = 0; i < 26; i++) p.push({ g: BX(0.31, 0.02, 7.4, 0.006), c: ["#6D5A68", "#75616C", "#665462"][i % 3], at: [-4 + 0.32 * i, -0.01, 2] }); return p; });
type RoomP = { t: number; day?: number; lamp?: number; alive?: number; shade?: number; look?: [number, number]; blink?: number; stand?: boolean; left?: boolean };
const Room: React.FC<RoomP> = ({ t, day = 0, lamp = 0, alive = 0, shade = 0, look, blink, stand = true, left = true }) => (
  <>
    <RBox at={[0, 2.2, -1.45]} size={[12, 5, 0.1]} r={0.02} mat={clay(hexMix(WALL, "#E9DCC2", day), { rough: 0.95 })} />
    {left ? <RBox at={[-1.52, 2.2, 2]} size={[0.1, 5, 8]} r={0.02} mat={clay(hexMix("#365873", "#E2D3B6", day), { rough: 0.95 })} /> : null}
    <Built g={floorGeo()} /><RBox at={[0, 0.07, -1.385]} size={[12, 0.16, 0.04]} r={0.012} mat={clay(hexMix("#C3D0DC", "#FFFFFF", day))} />
    <Rug at={[0, 1.2, -1.38]} w={1.36} /><Window at={[1.12, 1.42, -1.39]} day={day} />
    <RBox at={[0.92, 0.27, -0.86]} size={[0.4, 0.54, 0.4]} r={0.03} mat={clay("#9A6644")} />{[0.38, 0.17].map((y) => <group key={y}><RBox at={[0.92, y, -0.655]} size={[0.33, 0.17, 0.02]} r={0.01} mat={clay("#7F5236")} /><Ball at={[0.92, y, -0.635]} r={0.018} mat={metal(BRASS)} /></group>)}
    <Lamp at={[0.92, 0.54, -0.86]} on={lamp} />{lamp > 0.03 ? <Soft color="#FFD98A" pts={[{ p: [0.92, 0.88, -0.8], r: 0.7 * (0.4 + 0.6 * lamp), a: 0.55 * lamp }]} /> : null}
    <pointLight position={[0.78, 1.15, -0.5]} color="#FFC777" intensity={3.6 * lamp} distance={5} decay={1.5} />
    <WallShade k={shade} />{stand ? <CoatStand at={[-0.93, 0, -1.0]} k={alive} t={t} look={look} blink={blink} /> : null}
    <Built g={bedGeo()} /><Pillows />
  </>
);
const Night: React.FC<StudioProps & { day?: number }> = ({ day = 0, ...p }) => <Studio floor={false} bg={hexMix(WALL, "#E9DCC2", day)} light={lerp(1.95, 2.7, day)} ambient={lerp(0.8, 1.02, day)} shade={0.72} keyColor={hexMix("#D3E3FF", "#FFEFD2", day)} keyDir={[2.7, 5.2, 3.8]} at={[0, 0.6, -0.2]} area={2.3} {...p} />;
const WIDE: ToyPose["face"] = { smile: -0.2, brow: 0.7, worry: 0.3, blush: 0.35 };

// ================================================================ hook
const Wake: React.FC<ShotP> = ({ t, T }) => {
  const th = 1 - smooth((t - 0.12) / 0.3), open = Math.max(1 - smooth((t - 0.1) / 0.18), smooth((t - 0.74) / 0.32)) * (1 - 0.9 * bump(t, 2.15, 0.2)), stone = Math.max(th, smooth((t - T.cant + 0.1) / 1.2));
  const strain = during(t, T.move - 0.45, T.move + 0.55, 0.15), who = smooth((t - T.who + 0.35) / 0.8), pose = lie({ face: { ...WIDE, smile: -0.2 - 0.3 * strain, worry: 0.3 + 0.4 * Math.max(strain, who), brow: 0.6 + 0.4 * who, sweat: t > T.move ? t * 0.35 : 0 }, head: { pitch: 0.28, roll: 0.012 * strain * Math.sin(t * 40) } });
  const st = aimEyes(headOf([0, 0, 0], 0, pose), [-0.93, 1.45, -0.9]);
  const g = gaze(t, [[0, st.yaw, st.pitch], [0.5, 0, 0], [1.25, 0.5, 0.05], [1.75, -0.5, 0.05], [T.cant - 0.05, 0, -0.42], [T.move + 0.2, 0.12, -0.42], [T.seems, 0.1, 0.1], [T.who - 0.45, st.yaw, st.pitch]]);
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.05, -0.48], h: 1.72, yaw: 0.06, pitch: 0.4 }, { at: 0.4, dur: 2.0, c: [0, 0.92, -0.46], h: 1.36, yaw: 0.02 }, { at: T.cant - 0.1, dur: 1.3, c: [0, 0.74, -0.16], h: 1.86, yaw: 0.05, pitch: 0.5 }, { at: T.seems, dur: 2.0, c: [-0.2, 1.06, -0.52], h: 1.68, yaw: -0.1, pitch: 0.38 }]);
  return (
    <Night view={cam}>
      <Room t={t} alive={0.6 * Math.max(th, who)} shade={Math.max(th, who)} look={[0.8, -0.4]} blink={bump(t, T.who + 0.95, 0.22)} />
      <Sleeper pose={pose} stone={stone} eyes={{ open: 0.98 * open + 0.06 * who, ...g }} breath={0.008 * Math.sin(t * 2.2)} />
    </Night>
  );
};

// ================================================================ the khipilik: a shaggy spirit with a pointed cap, long arms and big feet
const furGeo = (c: [string, string]) => build(`sp-fur${c[0]}`, () => {
  const p: Part[] = [{ g: SP(0.2), c: c[0], at: [0, 0.27, 0], s: [1, 1.15, 0.9] }];
  for (let i = 0; i < 210; i++) { const y = 1 - (2 * (i + 0.5)) / 210, a = i * 2.39996, r = Math.sqrt(1 - y * y), d: V3 = [Math.cos(a) * r, y, Math.sin(a) * r]; if (d[2] > 0.72 && d[1] > -0.3 && Math.abs(d[0]) < 0.6) continue; const q: V3 = [d[0] * 0.19, 0.27 + d[1] * 0.218, d[2] * 0.17], l = 0.07 + 0.035 * random(`fur${i}`); p.push(stick(q, [q[0] + d[0] * l, q[1] + d[1] * l - 0.045, q[2] + d[2] * l], 0.032, 0.003, c[i % 2])); }
  return p;
});
const FUR: [string, string] = ["#6E5A78", "#7D688A"], MUD: [string, string] = ["#6A4A34", "#77563E"];
const GRIN: [number, number][] = [[-0.085, 0.022], [0, 0.0], [0.085, 0.022], [0.07, -0.02], [0.035, -0.046], [0, -0.052], [-0.035, -0.046], [-0.07, -0.02]];
type KhP = { at: V3; yaw?: number; s?: number; look?: [number, number]; arms?: [V3, V3]; sq?: number; grin?: number; hat?: boolean; fur?: [string, string]; brow?: number; blink?: number; tilt?: number; ears?: boolean };
const Khip: React.FC<KhP> = ({ at, yaw = 0, s = 1, look = [0, 0], arms = [[-0.3, 0.06, 0.12], [0.3, 0.06, 0.12]], sq = 0, grin = 1, hat = true, fur = FUR, brow = 0, blink = 0, tilt = 0, ears }) => {
  const skin = clay(fur === MUD ? "#A9764F" : "#B79BB9", { rough: 0.7 }), ink = gloss("#231E2B"), e = 1 - blink;
  return (
    <group position={at} rotation={[0, yaw, tilt]} scale={[s * (1 + 0.16 * sq), s * (1 - 0.22 * sq), s * (1 + 0.16 * sq)]}>
      <Built g={furGeo(fur)} />
      <Ball at={[0, 0.31, 0.1]} r={[0.145, 0.13, 0.09]} mat={skin} />
      {[-1, 1].map((q) => (
        <group key={q}>
          <group position={[q * 0.058, 0.35, 0.165]}><Ball at={[0, 0, 0]} r={[0.05, 0.054 * Math.max(0.12, e), 0.036]} mat={gloss("#FFFFFF")} shadow={false} />{e > 0.4 ? <Ball at={[0.02 * look[0], 0.02 * look[1], 0.03]} r={[0.021, 0.024, 0.012]} mat={ink} shadow={false} /> : null}</group>
          <Seg a={[q * 0.02, 0.402 - 0.025 * brow, 0.185]} b={[q * 0.108, 0.425 + 0.02 * brow, 0.155]} r={0.013} mat={clay(fur[0], { rough: 0.95 })} shadow={false} />
          <Seg a={[q * 0.17, 0.3, 0.02]} b={[(q * 0.19 + arms[q < 0 ? 0 : 1][0]) / 2 + q * 0.06, 0.16 + arms[q < 0 ? 0 : 1][1] / 2, arms[q < 0 ? 0 : 1][2] / 2]} r={0.032} mat={clay(fur[1], { rough: 0.95 })} />
          <Seg a={[(q * 0.19 + arms[q < 0 ? 0 : 1][0]) / 2 + q * 0.06, 0.16 + arms[q < 0 ? 0 : 1][1] / 2, arms[q < 0 ? 0 : 1][2] / 2]} b={arms[q < 0 ? 0 : 1]} r={0.03} mat={clay(fur[1], { rough: 0.95 })} />
          <Ball at={arms[q < 0 ? 0 : 1]} r={0.045} mat={skin} />{[-1, 0, 1].map((f) => <Ball key={f} at={[arms[q < 0 ? 0 : 1][0] + f * 0.03, arms[q < 0 ? 0 : 1][1] - 0.02, arms[q < 0 ? 0 : 1][2] + 0.04]} r={0.02} mat={skin} />)}
          <Ball at={[q * 0.12, 0.05, 0.14]} r={[0.065, 0.05, 0.12]} mat={skin} />{[-1, 0, 1].map((f) => <Ball key={f} at={[q * 0.12 + f * 0.035, 0.045, 0.25]} r={0.026} mat={skin} />)}
          {ears ? <mesh position={[q * 0.15, 0.47, 0.03]} rotation={[0, 0, -q * 0.5]} material={skin} castShadow><coneGeometry args={[0.045, 0.13, 14]} /></mesh> : null}
        </group>
      ))}
      <Ball at={[0, 0.3, 0.2]} r={[0.036, 0.031, 0.034]} mat={clay(fur === MUD ? "#C58B60" : "#CDB0CB", { rough: 0.5 })} shadow={false} />
      <group position={[0, 0.262, 0.174]} rotation={[0.2, 0, 0]} scale={[1, grin >= 0 ? 0.4 + 0.6 * grin : -0.5, 1]}><Puff name="sp-grin" pts={GRIN} at={[0, 0, 0]} depth={0.008} bevel={0.007} mat={gloss("#5A1B2A")} shadow={false} />{grin > 0.3 ? <><RBox at={[-0.03, -0.004, 0.022]} size={[0.02, 0.02, 0.006]} r={0.004} mat={gloss("#FFFFFF")} shadow={false} /><RBox at={[0.034, -0.004, 0.022]} size={[0.02, 0.02, 0.006]} r={0.004} mat={gloss("#FFFFFF")} shadow={false} /></> : null}</group>
      {hat ? <group position={[0, 0.455, -0.01]} rotation={[-0.12, 0, 0.1]}><Lathe at={[0, 0, 0]} name="sp-cap" pts={[[0.165, 0], [0.16, 0.05], [0.125, 0.15], [0.075, 0.27], [0.035, 0.37], [0.012, 0.42], [0, 0.425]]} mat={clay("#C2503A", { rough: 0.95 })} /><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#F3E6CC", { rough: 1 })} castShadow><torusGeometry args={[0.158, 0.034, 12, 36]} /></mesh></group> : null}
    </group>
  );
};
const GRANDPA: ToyLook = { top: "#EFE3CC", sleeve: "#EFE3CC", legs: "#EFE3CC", shoes: "#E8B48C", skin: "#EFBE96", hair: "#EDE9E2", style: "bald", logo: false };
const Whiskers: React.FC<{ up?: number }> = ({ up = 0 }) => <>{[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.012, -0.05, 0.212]} b={[s * 0.075, -0.062 + 0.02 * up, 0.2]} r={0.022} r2={0.016} mat={clay("#F4F1EB", { rough: 0.9 })} shadow={false} /><Seg a={[s * 0.075, -0.062 + 0.02 * up, 0.2]} b={[s * 0.12, -0.04 + 0.03 * up, 0.17]} r={0.016} r2={0.005} mat={clay("#F4F1EB", { rough: 0.9 })} shadow={false} /><Ball at={[s * 0.19, 0.02, -0.03]} r={[0.05, 0.1, 0.09]} mat={clay("#EDE9E2", { rough: 0.9 })} /></group>)}</>;
// the house of the old book: a wall of tuff with a hearth, a low bed; it stands up from the pages (o 0..1)
const houseGeo = () => build("sp-house", () => {
  const T1 = ["#C98B74", "#B97A68", "#D79F85", "#C4836F", "#AE7263"], p: Part[] = [{ g: BX(2.5, 1.42, 0.06), c: "#8E5A50", at: [0, 0.71, 0] }];
  for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) { const x = -1.2 + (i + (r % 2) * 0.5) * 0.29; if (x > 1.2 || (r === 6 && (i < 2 || i > 6)) || (Math.abs(x - 0.02) < 0.32 && r > 1 && r < 6 && r > 2)) continue; p.push({ g: BX(0.27, 0.185, 0.07, 0.02), c: T1[Math.floor(random(`tf${r}${i}`) * 5)], at: [x, 0.1 + r * 0.2, 0.035] }); }
  p.push({ g: BX(2.7, 0.09, 0.2, 0.02), c: "#6B4632", at: [0, 1.46, 0.05] }); for (let i = 0; i < 7; i++) p.push({ g: CY(0.05, 0.24, 12), c: "#7D533B", at: [-1.14 + 0.38 * i, 1.46, 0.1], rot: [Math.PI / 2, 0, 0] });
  p.push({ g: BX(0.7, 0.05, 0.12, 0.01), c: "#6B4632", at: [0.02, 0.56, 0.06] }, { g: BX(0.7, 0.05, 0.12, 0.01), c: "#6B4632", at: [0.02, 1.2, 0.06] }, { g: BX(0.05, 0.64, 0.12, 0.01), c: "#6B4632", at: [-0.32, 0.88, 0.06] }, { g: BX(0.05, 0.64, 0.12, 0.01), c: "#6B4632", at: [0.36, 0.88, 0.06] }, { g: BX(0.62, 0.62, 0.02), c: "#1C3654", at: [0.02, 0.88, 0.035] });
  return p;
});
const jugGeo = () => build("sp-jug", () => [{ g: SP(0.16), c: "#A65B3D", at: [0, 0.18, 0], s: [1, 1.15, 1] }, { g: CY(0.06, 0.12, 20), c: "#A65B3D", at: [0, 0.38, 0] }, { g: CY(0.085, 0.03, 20), c: "#C27A54", at: [0, 0.44, 0] }, { g: CY(0.163, 0.02, 24), c: "#E9D3A6", at: [0, 0.2, 0] }]);
const pagesMat = () => canvasMat("sp-pages", 700, 900, (g) => { g.fillStyle = "#F7EACD"; g.fillRect(0, 0, 700, 900); g.fillStyle = "#B8483A"; g.fillRect(70, 80, 110, 130); g.fillStyle = "#F7EACD"; g.fillRect(95, 105, 60, 80); g.fillStyle = "#A99A80"; for (let r = 0; r < 20; r++) { const x = r < 4 ? 210 : 70; g.fillRect(x, 92 + r * 38, (640 - x) * (0.86 + 0.14 * random(`ln${r}`)), 11); } });
const Book: React.FC<{ o: number; children?: React.ReactNode }> = ({ o, children }) => {
  const a = lerp(1.5, 0.05, smooth(o)); // each half turns up about the spine as the book shuts
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} rotation={[0, 0, s * a]}>
          <RBox at={[s * 0.8, -0.055, 0]} size={[1.58, 0.05, 2.34]} r={0.02} mat={clay("#7E2A38", { rough: 0.6 })} /><RBox at={[s * 0.77, 0.0, 0]} size={[1.5, 0.085, 2.22]} r={0.02} mat={clay("#F7EACD", { rough: 0.9 })} />
          <mesh position={[s * 0.77, 0.0435, 0]} rotation={[-Math.PI / 2, 0, 0]} material={pagesMat()} receiveShadow><planeGeometry args={[1.42, 2.12]} /></mesh>
        </group>
      ))}
      {o > 0.25 ? <group scale={[1, Math.max(0.02, smooth((o - 0.3) / 0.7)), 1]} position={[0, 0.05, 0]}>{children}</group> : null}
    </group>
  );
};
const GTOP = 0.24;
const Folktale: React.FC<{ t: number; o: number; kh?: React.ReactNode; choke?: number; press?: number }> = ({ t, o, kh, choke = 0, press = 0 }) => {
  const snore = (1 - choke) * Math.sin(t * 2.6), pose = lie({ top: GTOP, lean: -1.24, head: { pitch: 0.2, yaw: -0.62 }, face: { smile: -0.1, brow: choke > 0.5 ? 1 : -0.1, worry: 0.6 * choke, open: choke > 0.5 ? 0.6 + 0.15 * Math.sin(t * 9) : 0.16 + 0.12 * snore, blush: 0.4 + 0.6 * choke } });
  return (
    <>
      <RBox at={[0, -0.12, 0.2]} size={[9, 0.08, 6]} r={0.02} mat={clay("#6B4938", { rough: 0.7 })} />
      <Book o={o}>
        <Built g={houseGeo()} at={[0, 0, -0.82]} /><Ball at={[0.12, 1.0, -0.77]} r={[0.1, 0.1, 0.02]} mat={clay("#FFF7DA", { emissive: "#FFF2C8", glow: 0.8 })} shadow={false} />
        <Built g={jugGeo()} at={[1.18, 0, -0.45]} /><Built g={jugGeo()} at={[0.98, 0, -0.62]} scale={0.8} />
        <group rotation={[0, Math.PI / 2, 0]} position={[0.02, 0, 0.14]}>
          <RBox at={[0, 0.07, 0.02]} size={[1.02, 0.14, 2.1]} r={0.03} mat={clay("#7D533B")} /><RBox at={[0, 0.18, 0.02]} size={[0.96, 0.12, 2.0]} r={0.05} mat={clay("#E8D7B8", { rough: 1 })} />
          <RBox at={[0, 0.37, -0.76]} size={[0.62, 0.14, 0.4]} r={0.065} rot={[0.42, 0, 0]} mat={clay("#B8483A", { rough: 1 })} />
          <Sleeper pose={pose} top={GTOP} look={GRANDPA} pal={RUGGED} seed="gp" breath={0.03 * snore * (1 - choke) - 0.03 * press} eyes={{ open: choke > 0.5 ? 1 : 0, lash: choke < 0.5, yaw: 0.1, pitch: -0.25 }} onHead={<Whiskers up={0.6 * Math.max(0, snore)} />} />
        </group>
        {kh}
      </Book>
      {/* a candle beside the book */}
      <group position={[1.36, 0.02, 1.36]}><RBox at={[0, 0, 0]} size={[0.34, 0.03, 0.34]} r={0.014} mat={metal(BRASS)} /><Seg a={[0, 0.05, 0]} b={[0, 0.34, 0]} r={0.055} mat={clay("#FFF4DC", { emissive: "#FFD98A", glow: 0.2 })} /><Ball at={[0.004 * Math.sin(t * 13), 0.47 + 0.006 * Math.sin(t * 17), 0]} r={[0.028, 0.06, 0.028]} mat={clay("#FFD45A", { emissive: "#FFB52E", glow: 1.6 })} shadow={false} /></group>
      <Soft color="#FFD98A" pts={[{ p: [1.36, 0.5, 1.36], r: 0.6 + 0.03 * Math.sin(t * 15), a: 0.5 }]} />
      <pointLight position={[1.2, 0.9, 1.4]} color="#FFC070" intensity={3 + 0.3 * Math.sin(t * 14)} distance={6} decay={1.4} />
    </>
  );
};
const PLUM = "#4A3B5C";
const Warm: React.FC<StudioProps> = (p) => <Studio floor={false} bg={PLUM} light={1.9} ambient={0.82} shade={0.75} keyColor="#FFE7C6" keyDir={[-2.6, 5.4, 4.6]} at={[0, 0.5, 0.1]} area={2.6} {...p} />;
const Tale: React.FC<ShotP> = ({ t, T }) => {
  const o = smooth((t - T.kh.start + 0.25) / 1.35), up = pop(t, T.name - 0.35), jump = clamp01((t - T.sits + 0.05) / 0.55), land = T.sits + 0.5, sat = t > land ? 1 : 0, choke = smooth((t - T.breath + 0.2) / 0.3), bounce = sat * Math.max(0, Math.exp(-(t - land) * 3) * Math.cos((t - land) * 13)) + 0.35 * choke * (0.5 + 0.5 * Math.sin(t * 8));
  const from: V3 = [0.62, 0.02 - 0.55 * (1 - up), -0.42], to: V3 = [-0.2, 0.6, 0.12], j = smooth(jump), p: V3 = [lerp(from[0], to[0], j), lerp(from[1], to[1], j) + 0.5 * Math.sin(Math.PI * jump) - 0.05 * bounce, lerp(from[2], to[2], j)];
  const rub = during(t, T.evil - 0.1, T.sits - 0.2, 0.2), rb = 0.03 * Math.sin(t * 16);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.42, 0.2], h: 3.3, yaw: -0.3, pitch: 0.62 }, { at: T.kh.start, dur: 2.2, c: [0.02, 0.58, 0.1], h: 2.95, yaw: 0.05, pitch: 0.42 }, { at: T.night - 0.1, dur: 1.4, c: [-0.18, 0.68, 0.05], h: 1.7, yaw: 0.16, pitch: 0.24 }, { at: T.breath, dur: 1.6, c: [-0.26, 0.66, 0.05], h: 1.5, yaw: 0.26 }]);
  return (
    <>
      <Warm view={cam}>
        <Folktale t={t} o={o} choke={choke} press={sat * (0.7 + 0.3 * bounce)} kh={up > 0.02 ? <Khip at={p} s={0.86} yaw={lerp(0, 0.25, j)} sq={bounce} look={t < T.night ? [0, 0.1] : [-0.6, -0.5]} brow={rub} grin={1} arms={rub > 0.4 ? [[-0.07 + rb, 0.16, 0.24], [0.07 - rb, 0.15, 0.24]] : sat ? [[-0.2, 0.02, 0.2], [0.2, 0.02, 0.2]] : [[-0.34, 0.42 * (1 - j) + 0.2, 0.1], [0.34, 0.42 * (1 - j) + 0.2, 0.1]]} /> : null} />
      </Warm>
      <Zs p={[-0.72, 0.85, 0.2]} view={cam} t={t} on={during(t, T.kh.start + 1.3, T.breath, 0.3)} />
      <Tag x={540} y={236} on={pop(t, T.name - 0.1)} size={62} bg="#F3E6CC">խիպիլիկ</Tag>
    </>
  );
};
// ---------------------------------------------------------------- Fuseli at his canvas; the picture itself built in clay, after the painting of 1781
const horseHead = () => build("sp-horse", () => [stick([0, -0.35, -0.12], [0, 0.08, 0], 0.17, 0.13, "#B9AFA6"), { g: SP(0.14), c: "#B9AFA6", at: [0, 0.1, 0.02] }, stick([0, 0.08, 0.04], [0, -0.1, 0.3], 0.125, 0.082, "#B9AFA6"), { g: SP(0.088), c: "#A2958D", at: [0, -0.11, 0.31], s: [1, 0.9, 0.9] }, stick([-0.07, 0.2, 0], [-0.1, 0.36, -0.01], 0.04, 0.006, "#B9AFA6"), stick([0.07, 0.2, 0], [0.1, 0.36, -0.01], 0.04, 0.006, "#B9AFA6"), ...[0, 1, 2, 3, 4].map((i) => ({ g: SP(0.055), c: "#6A5A54", at: [0.02 * Math.sin(i * 2), 0.24 - i * 0.09, -0.1 - 0.02 * i] as V3 })), ...[-1, 1].flatMap((s) => [{ g: SP(0.042), c: "#FFFFFF", at: [s * 0.095, 0.1, 0.1] as V3 }, { g: SP(0.013), c: "#2B2530", at: [s * 0.122, 0.1, 0.13] as V3 }, { g: SP(0.02), c: "#4A3B38", at: [s * 0.04, -0.09, 0.385] as V3 }])]);
const LADY: ToyLook = { top: "#FBF6EC", sleeve: "#FBF6EC", legs: "#FBF6EC", shoes: "#F0C6A4", skin: "#F8D9BE", hair: "#C48A4E", style: "bob", logo: false };
const Nightmare: React.FC<{ t: number; wink?: number; look?: [number, number] }> = ({ t, look = [0, 0], wink = 0 }) => (
  <group>
    <RBox at={[0, 0, -0.42]} size={[2.1, 1.62, 0.04]} r={0.01} mat={clay("#3A1B22", { rough: 1 })} shadow={false} />
    {Array.from({ length: 12 }, (_, i) => { const x = -0.98 + i * 0.178; return <Seg key={i} a={[x, 0.86, -0.34]} b={[x + 0.05 * Math.sin(i * 2), i < 3 ? -0.1 : i > 9 ? -0.3 : 0.34 - 0.12 * Math.sin(i), -0.36]} r={0.095} mat={clay(i % 2 ? "#8E2B33" : "#7A232D", { rough: 1 })} />; })}
    <Built g={horseHead()} at={[-0.76, 0.12, -0.2]} rot={[0.1, 0.75, 0]} scale={0.95} />
    <RBox at={[-0.27, -0.56, -0.02]} size={[1.4, 0.3, 0.6]} r={0.08} mat={clay("#C9A15A", { rough: 1 })} /><RBox at={[-0.27, -0.44, 0]} size={[1.36, 0.14, 0.62]} r={0.06} mat={clay("#F4ECDD", { rough: 1 })} /><RBox at={[-0.2, -0.62, 0.3]} size={[0.5, 0.3, 0.05]} r={0.03} mat={clay("#B8483A", { rough: 1 })} />
    <group position={[0.02, -0.36 - 0.42, 0.02]} rotation={[0, -Math.PI / 2, 0]} scale={0.84}>
      <EyePerson look={LADY} pose={{ hip: 0.5 + 0.13 - TOY.hip, lean: -1.9, feet: [{ p: [-0.1, 0.5, 0.76], pitch: -1.2 }, { p: [0.1, 0.5, 0.76], pitch: -1.2 }], arms: [{ to: [-0.1, 0.5, -0.92], pole: [-1, 0.4, 0] }, { to: [0.27, 0.12, -0.55], pole: [1, 0, -0.4] }], head: { pitch: -0.35, yaw: 0.7 }, face: { smile: 0.05, brow: 0, blush: 0.5 } }} eyes={{ open: 0 }} />
      <Lathe at={[0, 0.63, 0.02]} name="sp-gown" pts={[[0.16, 0], [0.19, 0.2], [0.17, 0.5], [0.2, 0.84], [0.12, 0.88], [0, 0.88]]} rot={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.72]} mat={clay("#FBF6EC", { rough: 0.95 })} />
    </group>
    <Khip at={[0.24, -0.13, 0.04]} yaw={-0.12} s={1.12} hat={false} ears fur={MUD} look={look} grin={-0.6} brow={0.8} blink={wink} arms={[[-0.12, 0.06, 0.24], [0.1, 0.2, 0.23]]} />
    <Soft color="#FF9A5A" pts={[{ p: [0.25, 0.25, 0.1], r: 0.7 + 0.02 * Math.sin(t * 5), a: 0.14 }]} />
  </group>
);
const FR: V3 = [0.12, 1.42, 0];
const Fuseli: React.FC<ShotP> = ({ t, T }) => {
  const turn = smooth((t - T.fus + 0.1) / 0.4) * (1 - smooth((t - T.canvas + 0.1) / 0.5)), dab = Math.sin(t * 9), bl = clay("#4A5A8A", { rough: 0.85 });
  const pose: ToyPose = { lean: 0.05, arms: [{ to: [-0.3, 1.02, 0.28], pole: [-1, -0.6, 0] }, { to: [0.12 + 0.02 * dab, 1.42 + 0.02 * Math.cos(t * 7), 0.42], pole: [1, -0.4, -0.2] }], head: { yaw: -1.35 * turn, pitch: -0.05 }, face: { smile: 0.8, brow: 0.5 * turn, look: [-0.3 * turn, 0] } };
  const w = joints(pose).arms[1].end, look: [number, number] = t > T.demon - 0.1 ? [-0.1, 0] : [-0.8, -0.5];
  const cam = shotAt(t, [{ at: 0, c: [-0.18, 1.22, 0.2], h: 2.65, yaw: -0.1, pitch: 0.05 }, { at: T.painter, dur: 1.8, c: [-0.16, 1.24, 0.2], h: 2.35, yaw: 0.05 }, { at: T.canvas, dur: 1.5, c: [FR[0] + 0.04, FR[1], 0], h: 1.75, yaw: 0.1, pitch: 0.03 }, { at: T.chest2 - 0.2, dur: 1.9, c: [FR[0] + 0.27, FR[1] - 0.06, 0], h: 1.22, yaw: -0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0.2]} area={2.2} floor={false} bg="#7E9488" light={2.2} ambient={0.85} shade={0.75} keyDir={[-2.2, 4.4, 5.6]}>
        <RBox at={[0, 2, -0.75]} size={[12, 5, 0.1]} r={0.02} mat={clay("#7E9488", { rough: 0.95 })} /><RBox at={[0, -0.05, 1.5]} size={[12, 0.1, 6]} r={0.02} mat={clay("#8A6648", { rough: 0.7 })} />
        {/* the frame on two legs */}
        {[-0.8, 0.8].map((x) => <Seg key={x} a={[FR[0] + x, 0.02, -0.1]} b={[FR[0] + x, 0.6, -0.2]} r={0.035} mat={clay("#8D5B3C")} />)}
        {[[0, 0.86, 2.3, 0.16], [0, -0.86, 2.3, 0.16], [-1.09, 0, 0.16, 1.86], [1.09, 0, 0.16, 1.86]].map(([x, y, ww, h], i) => <RBox key={i} at={[FR[0] + x, FR[1] + y, 0.18]} size={[ww, h, 0.18]} r={0.045} mat={gloss("#D6A33C", { metal: 0.35, rough: 0.35 })} />)}
        {[[-1.09, 0.86], [1.09, 0.86], [-1.09, -0.86], [1.09, -0.86]].map(([x, y], i) => <Ball key={i} at={[FR[0] + x, FR[1] + y, 0.27]} r={[0.11, 0.11, 0.05]} mat={gloss("#E7BC5C", { metal: 0.35, rough: 0.35 })} />)}
        <group position={[FR[0], FR[1], 0]}><Nightmare t={t} look={look} wink={bump(t, T.demon + 0.12, 0.2)} /></group>
        <group visible={t < T.chest2 + 0.6}><Toy at={[-1.12, 0, 0.95]} yaw={2.45} look={{ top: "#4A5A8A", legs: "#E8DCC2", hair: "#F1EEE8", style: "bob", shoes: "#2B2530", logo: false }} pose={pose} onTorso={<Lathe at={[0, -0.36, 0]} name="sp-frock" pts={[[0.24, 0], [0.25, 0.02], [0.2, 0.3], [0.165, 0.42], [0.15, 0.43]]} mat={bl} />} onHead={<Ball at={[0, -0.06, -0.21]} r={[0.05, 0.12, 0.05]} mat={clay("#F1EEE8", { rough: 0.9 })} />}>
          <Seg a={[w.x - 0.02, w.y - 0.02, w.z - 0.03]} b={[w.x + 0.03, w.y + 0.06, w.z + 0.26]} r={0.009} mat={clay("#C99160")} /><Ball at={[w.x + 0.034, w.y + 0.068, w.z + 0.29]} r={[0.014, 0.014, 0.034]} mat={clay("#B8483A")} />
          <group position={[-0.34, 1.06, 0.36]} rotation={[1.2, 0, 0.2]}><Ball at={[0, 0, 0]} r={[0.2, 0.14, 0.012]} mat={clay("#C99160")} />{["#B8483A", "#F4ECDD", "#3A1B22", "#D6A33C", "#6A4A34"].map((c, i) => <Ball key={c} at={[-0.12 + 0.06 * i, 0.05 * Math.sin(i * 1.4), -0.014]} r={[0.026, 0.026, 0.012]} mat={gloss(c)} />)}</group>
        </Toy></group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.canvas - 0.15)} size={56} bg="#F3E6CC">«Մղձավանջ», 1781</Tag>
      <Tag x={540} y={338} on={pop(t, T.canvas + 0.5)} size={36}>նկարազարդում՝ ըստ կտավի</Tag>
    </>
  );
};

// ================================================================ the switch
const Poof: React.FC<{ at: V3; k: number; r?: number; c?: string }> = ({ at, k, r = 0.5, c = "#D9CBE6" }) => k <= 0 || k >= 1 ? null : <Soft color={c} pts={Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, q = Math.sqrt(k); return { p: [at[0] + Math.cos(a) * r * q * (0.4 + 0.6 * random(`pf${i}`)), at[1] + 0.25 * q + Math.sin(a) * r * 0.7 * q * random(`pg${i}`), at[2] + 0.1 * Math.sin(i * 5)] as V3, r: r * (0.35 + 0.4 * q), a: 0.85 * (1 - k) }; })} />;
const NotASpirit: React.FC<ShotP> = ({ t, T }) => {
  const gone = t > T.no + 0.14, sh = smooth((t - T.sw.start - 0.1) / 0.3), pose = lie({ face: { smile: gone ? 0.1 : -0.4, brow: gone ? 0.5 : 0.9, worry: gone ? 0.1 : 0.5, blush: 0.4 } }), e = aimEyes(headOf([0, 0, 0], 0, pose), [0, 1.35, 0.1]);
  const g = gaze(t, [[0, e.yaw, e.pitch], [T.no + 0.4, 0.3, -0.2], [T.para + 0.1, -0.55, -0.05]]), wob = Math.sin(t * 9) * 0.05 * (gone ? 0 : 1);
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.04, -0.3], h: 1.7, yaw: -0.95, pitch: 0.3 }, { at: T.sw.start, dur: 1.6, c: [0, 1.04, -0.32], h: 1.52, yaw: -0.82 }, { at: T.no + 0.2, dur: 2.2, c: [0, 0.94, -0.42], h: 1.4, yaw: -0.5, pitch: 0.36 }]);
  return (
    <>
      <Night view={cam}>
        <Room t={t} left={false} stand={false} />
        <Sleeper pose={pose} stone={1} eyes={{ ...g, open: 1 }} breath={gone ? 0.012 * Math.sin(t * 2.4) : -0.02} />
        {gone ? null : <Khip at={[0, 0.82, -0.02]} yaw={-0.7} s={0.78 * (1 + 0.25 * smooth((t - T.no) / 0.14))} tilt={wob} look={[0.3, 0.2]} brow={-1.2 * sh} grin={1 - 1.6 * sh} arms={[[-0.3, lerp(0.05, 0.3, sh), 0.16], [0.3, lerp(0.05, 0.3, sh), 0.16]]} />}
        <Poof at={[0, 1.08, -0.05]} k={(t - T.no - 0.1) / 0.75} />
      </Night>
    </>
  );
};
// a wall switch with a lever, facing +z: k 1 = on (up, teal), 0 = off (down, grey)
const SwitchBox: React.FC<{ at: V3; yaw?: number; k: number; s?: number; c?: string }> = ({ at, yaw = 0, k, s = 1, c = ON }) => {
  const col = hexMix("#8B93A1", c, k), a = lerp(0.62, -0.62, smooth(k));
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      <RBox at={[0, 0, 0]} size={[0.4, 0.62, 0.07]} r={0.03} mat={clay("#F4EFE6", { rough: 0.5, coat: 0.3 })} /><RBox at={[0, 0, 0.03]} size={[0.13, 0.36, 0.03]} r={0.012} mat={clay("#3B3642")} />
      {[[-0.15, 0.26], [0.15, 0.26], [-0.15, -0.26], [0.15, -0.26]].map(([x, y], i) => <Ball key={i} at={[x, y, 0.036]} r={[0.018, 0.018, 0.008]} mat={metal()} />)}
      <group position={[0, 0, 0.04]} rotation={[a, 0, 0]}><Seg a={[0, 0, 0]} b={[0, 0, 0.2]} r={0.026} mat={metal("#C9CED6")} /><Ball at={[0, 0, 0.235]} r={0.062} mat={gloss(col, { emissive: col, glow: r10(0.35 * k) })} /></group>
      <Ball at={[0.135, 0.0, 0.04]} r={0.032} mat={clay(col, { emissive: col, glow: r10(1.2 * k) })} shadow={false} />
    </group>
  );
};
const NightCap: React.FC<{ c?: string }> = ({ c = "#C2503A" }) => <group position={[0.04, 0.33, -0.02]} rotation={[0, 0, -0.2]}><Lathe at={[0, 0, 0]} name="sp-ncap" pts={[[0.25, 0], [0.24, 0.06], [0.17, 0.2], [0.08, 0.33], [0.03, 0.4], [0, 0.41]]} mat={clay(c, { rough: 0.95 })} /><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { rough: 1 })} castShadow><torusGeometry args={[0.24, 0.045, 12, 36]} /></mesh><Ball at={[0, 0.43, 0]} r={0.06} mat={clay("#FFFFFF", { rough: 1 })} /></group>;
const CLOUD: [number, number][] = [[-0.86, -0.3], [-0.95, -0.02], [-0.78, 0.22], [-0.52, 0.3], [-0.38, 0.5], [-0.05, 0.56], [0.22, 0.47], [0.46, 0.5], [0.72, 0.32], [0.93, 0.12], [0.92, -0.2], [0.72, -0.42], [0.3, -0.44], [-0.1, -0.47], [-0.55, -0.44]];
// the dream: the same girl plays football in a cloud; ph the run, shot 0..1 the ball on its way into the goal
const Dream: React.FC<{ t: number; ph: number; goal?: number; kick?: number; shot?: number }> = ({ t, ph, goal = 0, kick = 0, shot = 0 }) => {
  const w = walk(ph, 0.95, 0.05, 0.2), won = shot > 0.98, bx = lerp(-0.02 + 0.05 * Math.sin(ph * 12.5), 0.6, shot);
  const pose: ToyPose = won ? { arms: [{ to: [-0.34, 1.7, 0.05], pole: [-1, 0, 0] }, { to: [0.34, 1.7, 0.05], pole: [1, 0, 0] }], hip: 0.1 * Math.abs(Math.sin(t * 7)), feet: [{ p: [-0.1, 0.1 * Math.abs(Math.sin(t * 7)), 0] }, { p: [0.1, 0.1 * Math.abs(Math.sin(t * 7)), 0] }], face: { smile: 1, brow: 0.7 } }
    : kick > 0.02 ? { lean: -0.2 * kick, hip: -0.03, feet: [{ p: [-0.08, 0, 0] }, { p: [0.08, 0.1 + 0.3 * kick, -0.3 + 0.8 * kick], pitch: -0.6 * kick }], arms: [{ swing: 0.8, bend: 0.4 }, { swing: -0.8, bend: 0.4 }], face: { smile: 0.8, brow: 0.5 } } : { ...w, lean: 0.16, face: { smile: 0.9, brow: 0.4 } };
  return (
    <group>
      <Puff name="sp-cloud" pts={CLOUD} at={[0, 0, -0.1]} depth={0.05} bevel={0.05} mat={clay("#DCEBFA", { rough: 0.9, emissive: "#BBD8F5", glow: 0.25 })} shadow={false} />
      <Puff name="sp-grass" pts={[[-0.84, -0.3], [-0.5, -0.24], [0, -0.22], [0.5, -0.24], [0.86, -0.22], [0.7, -0.38], [0.3, -0.4], [-0.1, -0.42], [-0.55, -0.4]]} at={[0, 0, 0.0]} depth={0.12} bevel={0.02} mat={clay("#7DBB63", { rough: 0.95 })} shadow={false} />
      {goal > 0.02 ? <group position={[0.62 + 0.5 * (1 - goal), -0.24, 0.08]} scale={goal}><Seg a={[-0.05, 0, 0.1]} b={[-0.05, 0.4, 0.1]} r={0.014} mat={clay("#FFFFFF")} /><Seg a={[0.05, 0, -0.08]} b={[0.05, 0.4, -0.08]} r={0.014} mat={clay("#FFFFFF")} /><Seg a={[-0.05, 0.4, 0.1]} b={[0.05, 0.4, -0.08]} r={0.014} mat={clay("#FFFFFF")} />{[0.1, 0.2, 0.3].map((y) => <Seg key={y} a={[-0.05, y, 0.1]} b={[0.16, y * 0.9, 0.02]} r={0.004} mat={clay("#FFFFFF")} shadow={false} />)}</group> : null}
      <Toy at={[-0.22, -0.23, 0.09]} yaw={1.35} scale={0.36} look={{ ...GIRL, legs: "#FFFFFF", shoes: "#C2503A" }} pose={pose} />
      <group position={[bx, -0.19 + 0.18 * Math.sin(Math.PI * shot), 0.12]} rotation={[0, 0, -t * 6 * (won ? 0 : 1)]}><Ball at={[0, 0, 0]} r={0.045} mat={clay("#FFFFFF")} />{[0, 1.26, 2.5, 3.8, 5.0].map((a) => <Ball key={a} at={[0.034 * Math.cos(a), 0.034 * Math.sin(a), 0.026]} r={0.013} mat={clay("#2B2530")} shadow={false} />)}</group>
    </group>
  );
};
const SwitchRoom: React.FC<ShotP> = ({ t, T }) => {
  const down = T.press + 0.35, k = 1 - smooth((t - down) / 0.14), stone = smooth((t - down - 0.12) / 0.75), dream = pop(t, T.dream - 0.5), ph = Math.max(0, t - T.dream) * 1.35, legs = smooth((t - T.dream - 0.1) / 0.4) * (1 - smooth((t - down - 0.05) / 0.2));
  const s = Math.sin(ph * 2 * Math.PI), kick: [number, number] = [0.75 * legs * Math.max(0, s), 0.75 * legs * Math.max(0, -s)], kt = T.act - 0.75, kf = smooth((t - kt) / 0.22), shot = clamp01((t - kt - 0.18) / 0.45);
  const pose = lie({ lean: -1.3, kick, hands: legs > 0.3 ? [[-0.36, 0.74 + 0.1 * legs * Math.max(0, -s), -0.15], [0.36, 0.74 + 0.1 * legs * Math.max(0, s), -0.15]] : undefined, head: { pitch: 0.15, yaw: 0.45 }, face: { smile: 0.7, blush: 0.5, brow: 0 } });
  const reach = smooth((t - T.brain) / 0.35), y = lerp(0.16, -0.16, 1 - k), cam = shotAt(t, [{ at: 0, c: [-1.3, 1.2, 0.5], h: 1.15, yaw: 1.12, pitch: 0.1 }, { at: T.all, dur: 2.2, c: [-1.3, 1.22, 0.52], h: 1.0, yaw: 1.25 }, { at: T.rem - 0.2, dur: 1.5, c: [-0.5, 1.22, -0.02], h: 2.55, yaw: 1.16, pitch: 0.2 }, { at: T.helps, dur: 2.6, c: [-0.5, 1.3, -0.12], h: 2.35, yaw: 1.06, pitch: 0.18 }]);
  const lever: V3 = [0.86, y * 1.5 + 0.12, 0.42];
  return (
    <>
      <Night view={cam} at={[-0.4, 0.8, 0]} keyDir={[4.6, 5.2, 2.6]} area={2.6}>
        <Room t={t} stand={false} />
        <SwitchBox at={[-1.44, 1.24, 0.28]} yaw={Math.PI / 2} k={k} />
        <Tube name="sp-cable" pts={[[-1.42, 0.95, 0.28], [-1.4, 0.6, 0.27], [-1.25, 0.2, 0.22], [-0.85, 0.12, 0.2], [-0.62, 0.3, 0.2], [-0.56, 0.5, 0.18]]} r={0.018} mat={clay("#2E2933")} />
        <RBox at={[-1.3, 0.8, 0.82]} size={[0.36, 0.05, 0.56]} r={0.015} mat={clay("#9A6644")} />
        <BrainToy at={[-1.28, 0.825, 0.82]} yaw={1.25} scale={0.56} pose={{ arms: [[-0.5, -0.05 + 0.03 * Math.sin(t * 3), 0.1], [lerp(0.5, lever[0], reach), lerp(-0.12, lever[1], reach), lerp(0.12, lever[2], reach)]], face: { eyes: t > T.brain - 0.2 ? 1 : 0.9, smile: t > down ? 1 : 0.5, brow: 0.4, look: [t > T.brain - 0.3 && t < down + 0.6 ? 0.9 : 0.2, -0.1] }, hop: -0.04 * bump(t, down - 0.05, 0.3) }}><NightCap /></BrainToy>
        <Sleeper pose={pose} stone={stone} eyes={{ open: 0 }} breath={0.014 * Math.sin(t * 2.2)} onHead={<LidBulge yaw={0.7 * Math.sin(t * 5) * dream} />} />
        {[[-0.62, 1.2, 0.045], [-0.6, 1.36, 0.07]].map(([z, yy, r], i) => <Ball key={i} at={[0.05, yy, z]} r={r * Math.min(1, dream)} mat={clay("#DCEBFA", { emissive: "#BBD8F5", glow: 0.25 })} shadow={false} />)}
        {dream > 0.02 ? <group position={[-0.1, 1.92, -0.36]} rotation={[0, 1.12, 0]} scale={0.98 * dream}><Dream t={t} ph={ph} goal={pop(t, T.helps - 0.1)} kick={t > kt - 0.3 ? kf : 0} shot={shot} /></group> : null}
      </Night>
      <Tag x={540} y={236} on={pop(t, T.rem) * (1 - ramp(t, T.most - 0.15, 0.2))} size={58} bg="#DCEBFA">REM քուն</Tag>
      <Tag x={540} y={236} on={pop(t, T.most + 0.05)} size={50} bg="#D5DAE2">կամային մկանների մեծ մասը</Tag>
    </>
  );
};
const Breath: React.FC<{ t: number; p: V3; k?: number }> = ({ t, p, k = 1 }) => <Soft color="#D9F5F0" pts={Array.from({ length: 7 }, (_, i) => { const u = frac(t * 0.36 + i * 0.045), a = Math.sin(Math.PI * Math.min(1, u * 1.6)); return { p: [p[0] + 0.05 * Math.sin(i * 2.2) * (1 + u), p[1] + 0.5 * u + 0.03 * i, p[2] + 0.16 * u] as V3, r: 0.05 + 0.12 * u, a: 0.55 * k * (u < 0.62 ? a : 0) }; })} />;
const StillAlive: React.FC<ShotP> = ({ t, T }) => {
  const b = smooth((t - T.and2 + 0.15) / 0.4), br = Math.sin((t - T.and2) * 2.6), pose = lie({ lean: -1.12, head: { pitch: 0.3 }, face: { smile: 0.45, blush: 0.5, brow: 0 } }), y = 0.75 * Math.sin((t - T.eyes2) * 5.2) * (1 - 0.6 * b);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.99, -0.58], h: 0.82, yaw: 0.22, pitch: 0.5 }, { at: T.eyes2, dur: 1.8, c: [0, 0.99, -0.58], h: 0.7, yaw: 0.08 }, { at: T.and2 - 0.15, dur: 1.0, c: [0, 0.84, -0.32], h: 1.5, yaw: 0.42, pitch: 0.36 }]);
  return (
    <Night view={cam}>
      <Room t={t} />
      <Sleeper pose={pose} stone={0.86} eyes={{ open: 0 }} breath={0.012 + 0.042 * b * br} onHead={<LidBulge yaw={y} pitch={0.1 * Math.sin(t * 3.1)} />} />
      <Breath t={t - T.and2 + 0.2} p={[0, 1.08, -0.5]} k={b} />
    </Night>
  );
};

// ================================================================ two in a bunk bed: consciousness on top, the muscles below
const YPAL = ["#FFD45E", "#FFE59A", "#F7B93B", "#FFF1C9"], TPAL = ["#1FA596", "#5CC4B7", "#17877B", "#BFE8E1"];
const LOW = 0.36, HIGH = 1.74;
const bunkGeo = () => build("sp-bunk", () => {
  const W1 = "#B9794F", W2 = "#D29467", p: Part[] = [];
  for (const x of [-1.12, 1.12]) for (const z of [-0.46, 0.46]) p.push({ g: BX(0.09, 2.2, 0.09, 0.02), c: W1, at: [x, 1.1, z] }, { g: SP(0.065), c: W2, at: [x, 2.22, z] });
  for (const h of [LOW, HIGH]) { p.push({ g: BX(2.2, 0.16, 0.05, 0.02), c: W2, at: [0, h - 0.15, 0.46] }, { g: BX(2.2, 0.16, 0.05, 0.02), c: W2, at: [0, h - 0.15, -0.46] }, { g: BX(2.18, 0.05, 0.88), c: W1, at: [0, h - 0.2, 0] }, { g: BX(2.1, 0.16, 0.84, 0.06), c: "#FFFDF6", at: [0, h - 0.085, 0] }); for (const x of [-1.12, 1.12]) p.push({ g: BX(0.06, 0.12, 0.86, 0.02), c: W2, at: [x, h + 0.3, 0] }); }
  for (let i = 0; i < 6; i++) p.push({ g: CY(0.024, 0.34, 12), c: W2, at: [0.86, 0.3 + i * 0.3, 0.53], rot: [0, 0, Math.PI / 2] }); for (const x of [0.69, 1.03]) p.push({ g: CY(0.028, 2.0, 12), c: W1, at: [x, 1.0, 0.53] });
  return p;
});
const BULB: [number, number][] = [[0, 0.27], [0.06, 0.26], [0.105, 0.2], [0.112, 0.14], [0.085, 0.07], [0.05, 0.02], [0.046, 0], [0, 0]];
const Bulb: React.FC<{ k: number }> = ({ k }) => <group position={[0, 0.2, 0]}><Seg a={[0, -0.02, 0]} b={[0, 0.03, 0]} r={0.05} mat={metal("#B9C0C9")} /><Lathe at={[0, 0.04, 0]} name="sp-bulb" pts={BULB} mat={clay(hexMix("#C9D3DE", "#FFE27A", k), { emissive: "#FFC93C", glow: r10(1.3 * k), rough: 0.2, coat: 0.6 })} shadow={false} /></group>;
const CONS: ToyLook = { top: "#FFC93C", sleeve: "#FFC93C", legs: "#FFC93C", shoes: "#F2C19A", skin: "#F8D2AE", hair: "#8A5A35", style: "bald", logo: false };
const MUSC: ToyLook = { top: ON, sleeve: "#F0BE95", legs: ON, shoes: "#F0BE95", skin: "#F0BE95", hair: "#2E2430", style: "short", logo: false };
// a: how far consciousness sits up, b: the muscles; flex: the strong man shows his arms; ring: the alarm clock
type BunkP = { t: number; a: number; b: number; flex?: number; ring?: number; k?: number; look?: number; poke?: number; min?: number; clock?: number };
const Bunk: React.FC<BunkP> = ({ t, a, b, flex = 0, ring = 0, k = b, look = 0, poke = 0, min = 0, clock = 0 }) => {
  const ha = HIGH + 0.13, hb = LOW + 0.13, st = Math.sin(t * 3);
  const pa = lie({ top: HIGH, lean: -1.32, sit: a, head: { pitch: lerp(0.15, 0.1 + 0.35 * look, a), yaw: lerp(-0.55, -0.3, a) }, twist: -0.75 * a, hands: a > 0.5 ? (poke > 0.02 ? [[-0.4, ha + 0.5 + 0.03 * Math.sin(t * 9), 0.0], [0.2, ha + 0.12, 0.36]] : look > 0.4 ? [[-0.36, ha + 0.12, 0.12], [0.12, ha + 0.12, 0.36]] : [[-0.34, ha + 0.84 + 0.03 * st, -0.28], [0.34, ha + 0.86 + 0.03 * st, 0.28]]) : undefined, face: { smile: a > 0.5 ? (look > 0.4 ? -0.2 : 1) : 0.4, brow: a * 0.6, blush: 0.5, worry: 0.6 * look, open: poke > 0.02 ? 0.5 + 0.3 * Math.sin(t * 12) : 0 } });
  const pb = lie({ top: LOW, lean: -1.3, sit: b, head: { pitch: 0.12, yaw: lerp(-0.6, -0.3, b) }, twist: -0.75 * b, hands: b > 0.4 ? [mix3([-0.3, hb + 0.2, 0.2], [-0.3, hb + 0.7, -0.24], flex), mix3([0.2, hb + 0.2, 0.36], [0.3, hb + 0.7, 0.28], flex)] : undefined, face: { smile: b > 0.5 ? 1 : -0.1, brow: 0.5 * b, blush: 0.4, open: b < 0.3 ? 0.22 + 0.18 * Math.max(0, st) : 0 } });
  const J = joints(pb), sk = hexMix(MUSC.skin!, STONE, 1 - k), flesh = clay(sk, { rough: 0.55 }), on = smooth(a * 1.4);
  return (
    <>
      <Built g={bunkGeo()} />
      {[HIGH, LOW].map((h) => <RBox key={h} at={[-0.82, h + 0.1, 0]} size={[0.4, 0.17, 0.62]} r={0.075} rot={[0, 0, -0.32]} mat={clay("#FFFFFF", { rough: 0.95 })} />)}
      <group rotation={[0, Math.PI / 2, 0]}>
        <Sleeper pose={pa} top={HIGH} sit={a} look={CONS} pal={YPAL} seed="cy" eyes={{ open: a > 0.25 ? 1 : 0, yaw: -0.3 * (1 - look), pitch: -0.3 * look }} onHead={<Bulb k={on} />} hands={a > 0.5 ? ([0, 1].map((i) => ({ i: i as 0 | 1, dir: look > 0.4 && !(poke > 0.02) ? [0, -0.6, 1] : poke > 0.02 && i === 0 ? [0.3, 0.3, -0.5] : [0, 1, 0.1], up: [i ? 1 : -1, 0, 0.3], pose: "open" })) as HandSpec[]) : undefined} />
        <group>
          <EyePerson look={{ ...MUSC, top: hexMix(ON, STONE, 1 - k), legs: hexMix(ON, STONE, 1 - k), sleeve: sk, skin: sk, shoes: sk }} pose={pb} eyes={{ iris: "#3B6B4A", open: b > 0.25 ? 1 : 0, yaw: -0.3 }}
            onHead={<>{[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.012, -0.052, 0.212]} b={[s * 0.09, -0.05, 0.19]} r={0.02} r2={0.013} mat={clay("#2E2430", { rough: 0.8 })} shadow={false} /><Seg a={[s * 0.09, -0.05, 0.19]} b={[s * 0.125, -0.01, 0.17]} r={0.013} r2={0.005} mat={clay("#2E2430", { rough: 0.8 })} shadow={false} /></group>)}</>}
            onTorso={<>{[-1, 1].map((s) => <Ball key={s} at={[s * 0.085, 0.36, 0.085]} r={[0.1, 0.085, 0.07]} mat={clay(hexMix(ON, STONE, 1 - k), { rough: 0.8 })} />)}</>} />
          {J.arms.map((r, i) => { const F = 1 + 0.25 * flex * Math.max(0, Math.sin(t * 7)); return <group key={i}><Ball at={r.sh.clone().lerp(r.mid, 0.05)} r={0.105} mat={flesh} /><Ball at={r.sh.clone().lerp(r.mid, 0.6)} r={0.092 * F} mat={flesh} /><Ball at={r.mid.clone().lerp(r.end, 0.4)} r={0.07} mat={flesh} /><Ball at={r.end.clone().add(r.end.clone().sub(r.mid).normalize().multiplyScalar(0.035))} r={0.066} mat={flesh} /></group>; })}
          <Quilt pose={pb} top={LOW} sit={b} pal={TPAL} seed="cm" stone={1 - k} hw={0.44} breath={b < 0.3 ? 0.02 * st : 0} />
        </group>
      </group>
      <SwitchBox at={[1.44, 0.98, 0.1]} k={k} s={0.9} yaw={-0.25} />
      <Tube name="sp-cab2" pts={[[1.42, 0.7, 0.1], [1.4, 0.45, 0.12], [1.3, 0.3, 0.2], [1.1, 0.3, 0.3]]} r={0.016} mat={clay("#2E2933")} />
      <Alarm at={[0.72, HIGH + 0.12, -0.1]} t={t} ring={ring} />
      {clock > 0.02 ? <Dial at={[0.5, 1.12, -0.44]} r={0.25 * clock} min={min} /> : null}
    </>
  );
};
const Dial: React.FC<{ at: V3; r: number; min: number }> = ({ at, r, min }) => { const a = min * Math.PI * 2; return (
  <group position={at} scale={r}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#C2503A")} castShadow><cylinderGeometry args={[1.12, 1.12, 0.2, 60]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.98, 0.98, 0.2, 60]} /></mesh>
    {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.83 * Math.sin((i * Math.PI) / 6), 0.83 * Math.cos((i * Math.PI) / 6), 0.14]} size={i % 3 ? [0.045, 0.1, 0.02] : [0.08, 0.17, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay(INKY.dark)} shadow={false} />)}
    <Seg a={[0, 0, 0.17]} b={[0.45 * Math.sin(a / 12), 0.45 * Math.cos(a / 12), 0.17]} r={0.06} mat={clay(INKY.dark)} shadow={false} /><Seg a={[0, 0, 0.2]} b={[0.74 * Math.sin(a), 0.74 * Math.cos(a), 0.2]} r={0.042} mat={clay("#C2503A")} shadow={false} /><Ball at={[0, 0, 0.2]} r={0.075} mat={clay("#C2503A")} shadow={false} />
  </group>
); };
const Alarm: React.FC<{ at: V3; t: number; ring: number }> = ({ at, t, ring }) => (
  <group position={at} rotation={[0, 0.2, 0.1 * ring * Math.sin(t * 55)]}>
    <Dial at={[0, 0, 0]} r={0.115} min={0} />{[-1, 1].map((s) => <group key={s}><Ball at={[s * 0.075, 0.135, 0]} r={[0.05, 0.036, 0.05]} rot={[0, 0, -s * 0.5]} mat={metal(BRASS)} /><Seg a={[s * 0.07, -0.1, 0]} b={[s * 0.095, -0.15, 0.02]} r={0.012} mat={metal()} /></group>)}
    {ring > 0.3 ? [-0.9, -0.3, 0.3, 0.9].map((a) => <Seg key={a} a={[0.24 * Math.sin(a), 0.03 + 0.24 * Math.cos(a), 0]} b={[0.32 * Math.sin(a), 0.03 + 0.32 * Math.cos(a), 0]} r={0.011} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} />) : null}
  </group>
);
const SLATE = "#4E6E8E";
const BunkStage: React.FC<{ view: View; children: React.ReactNode; dawn?: number }> = ({ view, children, dawn = 0 }) => (
  <Studio view={view} at={[0, 1.2, 0]} area={2.5} floor={false} bg={hexMix(SLATE, "#A9C9DD", dawn)} light={2.15} ambient={0.88} shade={0.75} keyColor="#FFF3E0" keyDir={[-2.2, 4.4, 6]}>
    <RBox at={[0, 2.5, -0.95]} size={[12, 6, 0.1]} r={0.02} mat={clay(hexMix(SLATE, "#A9C9DD", dawn), { rough: 0.95 })} /><RBox at={[0, -0.05, 1.5]} size={[12, 0.1, 7]} r={0.02} mat={clay("#3E566F", { rough: 0.8 })} />{children}
  </Studio>
);
const NameTags: React.FC<{ view: View; on: number; on2: number }> = ({ view, on, on2 }) => <><Tag p={[-1.06, HIGH + 0.66, 0.1]} view={view} on={on} size={38} bg="#FFD45E">գիտակցություն</Tag><Tag p={[-1.0, LOW + 0.74, 0.1]} view={view} on={on2} size={38} bg="#A9E0D8">մկաններ</Tag></>;
// the girl herself, in a window: what the two in the bunk mean for her
const GirlPeep: React.FC<{ t: number; on: number; stone: number; open: number; sit?: number; day?: number; x?: number; y?: number }> = ({ t, on, stone, open, sit = 0, day = 0, x = 795, y = 470 }) => {
  const s = Math.sin(t * 3), pose = lie({ sit, hands: sit > 0.5 ? [[-0.42, 1.42 + 0.03 * s, 0.02], [0.4, 1.46 + 0.03 * s, 0.02]] : undefined, face: open > 0.5 ? (sit > 0.5 ? { smile: 1, brow: 0.6 } : WIDE) : { smile: 0.4 }, head: { pitch: 0.28 * (1 - sit) } });
  return (
    <Peep x={x} y={y} w={310} h={240} on={on} line="#FFFFFF" bg={hexMix(WALL, "#E9DCC2", day)} view={{ pos: [0.9, 2.6, 3.6], look: [0, 0.84 + 0.22 * sit, -0.35], fov: 23 }} at={[0, 0.6, -0.2]} area={1.8} light={lerp(1.9, 2.6, day)} keyDir={[2.7, 5.2, 3.8]}>
      <Room t={t} day={day} stand={false} />
      <Sleeper pose={pose} stone={stone} sit={sit} eyes={{ open, yaw: 0.4 * Math.sin(t * 2.3) * (1 - sit) }} hands={sit > 0.5 ? [{ i: 0, dir: [0, 1, 0], up: [-1, 0, 0], pose: "open" }, { i: 1, dir: [0, 1, 0], up: [1, 0, 0], pose: "open" }] : undefined} />
    </Peep>
  );
};
const Together: React.FC<ShotP> = ({ t, T }) => {
  const r = during(t, T.mis.start + 0.35, T.both - 0.1, 0.1), up = smooth((t - T.both + 0.25) / 0.45);
  const cam = shotAt(t, [{ at: 0, c: [0.08, 1.52, 0], h: 3.35, yaw: -0.2, pitch: 0.08 }, { at: T.mis.start, dur: 4.4, c: [0.08, 1.54, 0], h: 3.2, yaw: 0.06 }]);
  return (
    <>
      <BunkStage view={cam} dawn={smooth((t - T.both + 0.4) / 0.8)}><Bunk t={t} a={up} b={up} flex={up} ring={r} /></BunkStage>
      <Zs p={[-0.42, 2.12, 0.3]} view={cam} t={t} on={0.9 * (1 - up)} s={0.9} /><Zs p={[-0.42, 0.78, 0.4]} view={cam} t={t + 0.7} on={0.9 * (1 - up)} s={0.7} />
      <NameTags view={cam} on={pop(t, T.cons - 0.1)} on2={pop(t, T.musc - 0.1)} />
      <GirlPeep t={t} on={pop(t, T.mis.start + 0.3)} stone={1 - up} open={up} sit={up} day={smooth((t - T.both + 0.4) / 0.8)} />
    </>
  );
};
const Alone: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.cons2 - 0.1) / 0.45), down = smooth((t - T.awake) / 0.5), poke = during(t, T.swW - 0.2, T.off + 0.2, 0.2);
  const cl = pop(t, T.sec - 0.5), min = t < T.min - 0.35 ? 0.05 + 0.055 * Math.max(0, t - T.sec + 0.5) : 0.12 + 1.6 * smooth((t - T.min + 0.35) / 1.3);
  const cam = shotAt(t, [{ at: 0, c: [0.08, 1.54, 0], h: 3.25, yaw: 0.1, pitch: 0.08 }, { at: T.but, dur: 3, c: [0.08, 1.54, 0], h: 3.15, yaw: -0.05 }, { at: T.swW - 0.3, dur: 1.6, c: [0.12, 1.5, 0], h: 3.1, yaw: 0.06 }]);
  return (
    <>
      <BunkStage view={cam}><Bunk t={t} a={up} b={0} k={0} look={down} poke={poke} clock={cl} min={min} /></BunkStage>
      <Zs p={[-0.42, 2.12, 0.3]} view={cam} t={t} on={0.9 * (1 - up)} s={0.9} /><Zs p={[-0.42, 0.78, 0.4]} view={cam} t={t + 0.7} on={1} s={0.7} />
      <NameTags view={cam} on={1} on2={1} />
      <GirlPeep t={t} on={1} stone={1} open={up} />
      <Tag x={540} y={236} on={pop(t, T.sec - 0.15) * (1 - ramp(t, T.min - 0.3, 0.15))} size={58}>վայրկյաններ</Tag>
      <Tag x={540} y={236} on={pop(t, T.min - 0.15)} size={58}>երբեմն՝ րոպեներ</Tag>
    </>
  );
};
const HEART: [number, number][] = [[0, -0.1], [0.055, -0.05], [0.09, 0.0], [0.092, 0.045], [0.06, 0.075], [0.025, 0.068], [0, 0.04], [-0.025, 0.068], [-0.06, 0.075], [-0.092, 0.045], [-0.09, 0.0], [-0.055, -0.05]];
const Heart: React.FC<{ at: V3; s: number; rot?: V3 }> = ({ at, s, rot }) => <group position={at} rotation={rot} scale={s}><Puff name="sp-heart" pts={HEART} depth={0.02} bevel={0.022} mat={gloss(FEAR, { emissive: FEAR, glow: 0.6 })} /></group>;
const Guess: React.FC<{ on: number }> = ({ on }) => <Tag x={540} y={236} on={on} size={50}>հնարավոր բացատրություն</Tag>;
// fear, the coat that seems to be someone, and the lamp
const Fear: React.FC<ShotP> = ({ t, T }) => {
  const f = smooth((t - T.fear + 0.35) / 0.5), rate = lerp(4.6, 8.5, f), beat = Math.max(0, Math.sin(t * rate)) ** 3, al = smooth((t - T.hall + 0.25) / 0.9), end = T.mis.end - 0.04, free = smooth((t - end) / 0.26), lamp = smooth((t - end - 0.24) / 0.1), alive = al * (1 - lamp);
  const pose0 = lie({ face: { smile: lerp(lerp(-0.2, -0.7, f), 0.6, lamp), brow: 0.6 + 0.4 * f, worry: lerp(0.3 + 0.6 * f, 0, lamp), blush: 0.4, sweat: t * 0.4 * (1 - lamp) }, hands: free > 0.02 ? [null, mix3([0.31, 0.685, -0.12], [0.6, 0.98, -0.62], free)] : undefined });
  const st = aimEyes(headOf([0, 0, 0], 0, pose0), [-0.93, 1.55, -0.85]), g = gaze(t, [[0, 0.3, -0.2], [T.stuck + 0.5, -0.3, -0.3], [T.fear - 0.2, 0, 0], [T.fear2 + 0.1, st.yaw, st.pitch], [end + 0.05, 0.5, 0.05]]);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.88, -0.36], h: 1.3, yaw: -0.18, pitch: 0.45 }, { at: T.stuck - 0.3, dur: 2.8, c: [0, 0.92, -0.42], h: 1.08, yaw: 0.02 }, { at: T.fear2 - 0.1, dur: 1.0, c: [-0.46, 1.06, -0.72], h: 1.5, yaw: 0.16, pitch: 0.24 }, { at: T.hence - 0.1, dur: 2.4, c: [-0.3, 0.98, -0.6], h: 1.72, yaw: 0.1, pitch: 0.28 }, { at: end - 0.1, dur: 0.45, c: [0.02, 0.98, -0.6], h: 1.95, yaw: 0.04 }]);
  return (
    <>
      <Night view={cam}>
        <Room t={t} alive={alive} shade={0.4 + 0.6 * alive - 0.8 * lamp} lamp={lamp} look={[0.9 * Math.cos(t * 1.4) * 0.3 + 0.6, -0.5]} blink={bump(t, T.some, 0.22) + bump(t, T.hall + 1.3, 0.2)} />
        <Sleeper pose={pose0} stone={1 - free} eyes={{ ...g, open: lerp(0.9, 1.06, f) }} breath={0.01 * Math.sin(t * lerp(3, 6, f))} />
        {f > 0.02 && lamp < 0.9 ? <><Heart at={[0, 0.88, -0.02]} rot={[-0.42, 0, 0]} s={(0.95 + 0.3 * beat) * f * (1 - lamp)} /><Soft color="#FF7BA6" pts={[{ p: [0, 0.88, 0.0], r: 0.2 + 0.07 * beat, a: 0.5 * f * (1 - lamp) }]} /></> : null}
      </Night>
      <Guess on={pop(t, T.stuck - 0.25) * (1 - ramp(t, end - 0.05, 0.2))} />
    </>
  );
};

// ================================================================ numbers: a hundred beds at a time, every one a person
const COVERS = ["#6F8FB8", "#7FA3C4", "#8AA0C9", "#6A86AE", "#93A9C6"];
const frameGeo = () => build("sp-blet", () => [{ g: BX(0.36, 0.1, 0.66, 0.02), c: "#8D6248", at: [0, 0.07, 0] }, { g: BX(0.33, 0.08, 0.62, 0.03), c: "#F7F4EC", at: [0, 0.14, 0] }, { g: BX(0.37, 0.28, 0.035, 0.012), c: "#A87553", at: [0, 0.18, -0.34] }, { g: BX(0.25, 0.06, 0.15, 0.025), c: "#FFFFFF", at: [0, 0.2, -0.23] }]);
const coverGeo = () => once("sp-cover", () => new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2));
const capGeo = () => build("sp-mcap", () => [{ g: BX(0.2, 0.016, 0.2, 0.004), c: "#2C3350", at: [0, 0.05, 0], rot: [0, 0.6, 0] }, { g: CY(0.07, 0.06, 18), c: "#2C3350", at: [0, 0.02, 0] }, { g: CY(0.008, 0.09, 8), c: "#E0B04A", at: [0.09, 0.02, 0.06] }, { g: SP(0.02), c: "#E0B04A", at: [0.09, -0.03, 0.06] }]);
const eyes2 = () => build("sp-eyes2", () => [-1, 1].flatMap((s) => [{ g: SP(0.026), c: "#FFFFFF", at: [s * 0.036, 0.018, 0.08] as V3 }, { g: SP(0.012), c: "#2B2530", at: [s * 0.036, 0.018, 0.102] as V3 }]));
const lids2 = () => build("sp-lids2", () => [-1, 1].map((s) => ({ g: SP(0.013), c: "#2B2530", at: [s * 0.036, 0.018, 0.088] as V3, s: [1.5, 0.35, 0.6] as V3 })));
type Person1 = { p: V3; k: number; id: number; s?: number };
// people in small beds; k 0 asleep, 1 awake and sitting up
const Beds: React.FC<{ list: Person1[]; caps?: boolean; lit?: boolean }> = ({ list, caps, lit = true }) => {
  const HA = ["#4A3428", "#2C2430", "#8A5A35", "#B98A4E", "#6B3A2E"], SK = ["#F7CBA6", "#EDB98F", "#FAD8BA", "#C98F66"], pk = (a: string[], i: number, g: string) => a[Math.floor(random(`${g}${i}`) * a.length)];
  const at = (q: Person1, y0: number, z0: number, y1: number, z1: number): V3 => { const s = q.s ?? 1; return [q.p[0], q.p[1] + s * lerp(y0, y1, q.k), q.p[2] + s * lerp(z0, z1, q.k)]; };
  const wh = clay("#FFFFFF", { rough: 0.75 }), vm = once("sp-vm", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.7, envMapIntensity: 0.5 }));
  return (
    <>
      <Copies geo={frameGeo()} mat={vm} items={list.map((q) => ({ p: q.p, s: q.s }))} />
      <Copies geo={coverGeo()} mat={wh} items={list.map((q) => { const s = q.s ?? 1; return { p: [q.p[0], q.p[1] + 0.15 * s, q.p[2] + 0.09 * s] as V3, s: [0.165 * s, 0.13 * s, 0.24 * s] as V3, c: hexMix(pk(COVERS, q.id, "co"), AWAKE, q.k) }; })} />
      <Copies geo={once("sp-trunk", () => new THREE.CapsuleGeometry(0.075, 0.12, 6, 14))} mat={wh} items={list.map((q) => ({ p: at(q, 0.14, -0.12, 0.27, -0.14), s: (q.s ?? 1) * (q.k > 0.05 ? 1 : 0.3), c: ON }))} />
      <Copies geo={once("sp-hd", () => new THREE.SphereGeometry(0.095, 18, 14))} mat={wh} items={list.map((q) => ({ p: at(q, 0.28, -0.2, 0.46, -0.13), s: q.s, c: pk(SK, q.id, "sk") }))} />
      <Copies geo={once("sp-hr", () => new THREE.SphereGeometry(0.103, 18, 12, 0, Math.PI * 2, 0, 1.4).rotateX(-0.75))} mat={wh} items={list.map((q) => ({ p: at(q, 0.283, -0.205, 0.465, -0.133), s: q.s, c: pk(HA, q.id, "ha") }))} />
      <Copies geo={lids2()} mat={vm} items={list.map((q) => ({ p: at(q, 0.28, -0.2, 0.46, -0.13), s: q.k < 0.4 ? q.s ?? 1 : 0.0001 }))} shadow={false} />
      <Copies geo={eyes2()} mat={vm} items={list.map((q) => ({ p: at(q, 0.28, -0.2, 0.46, -0.13), s: q.k >= 0.4 ? q.s ?? 1 : 0.0001 }))} shadow={false} />
      {caps ? <Copies geo={capGeo()} mat={vm} items={list.map((q) => ({ p: at(q, 0.3, 0.12, 0.55, -0.14), s: q.s, yaw: q.id * 0.7 }))} /> : null}
      {lit ? <Soft color="#FFD86B" pts={list.filter((q) => q.k > 0.02).map((q) => ({ p: at(q, 0.3, 0, 0.4, 0) as V3, r: 0.5 * (q.s ?? 1), a: 0.62 * q.k }))} /> : null}
    </>
  );
};
const CX = 0.5, CZ = 0.78;
const order = (seed: string) => once(`sp-ord${seed}`, () => { const a = Array.from({ length: 100 }, (_, i) => i); for (let i = 99; i > 0; i--) { const j = Math.floor(random(`${seed}${i}`) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; });
// a hundred of them; n wake up one after another from t0 on
const hundred = (seed: string, n: number, t: number, t0: number, dt: number, x = 0): Person1[] => { const o = order(seed), rk = new Map(o.map((v, i) => [v, i])); return Array.from({ length: 100 }, (_, i) => { const r = rk.get(i) ?? 99; return { p: [x + ((i % 10) - 4.5) * CX, 0, (Math.floor(i / 10) - 4.5) * CZ] as V3, k: r < n ? Math.min(1.08, pop(t, t0 + r * dt)) : 0, id: i + seed.length * 137 }; }); };
const NightField: React.FC<{ view: View; area?: number; children: React.ReactNode; at?: V3 }> = ({ view, area = 4.8, children, at = [0, 0, 0] }) => (
  <Studio view={view} at={at} area={area} floor={false} bg="#2C4A66" light={1.8} ambient={0.75} shade={0.7} keyColor="#D9E6FF" keyDir={[-4, 7, 3]}><RBox at={[0, -0.05, 0]} size={[60, 0.1, 60]} r={0.02} mat={clay("#35566F", { rough: 0.95 })} />{children}</Studio>
);
const Group100: React.FC<ShotP> = ({ t, T }) => {
  const first = smooth((t - T.y11 + 0.2) / 1.5), cam = shotAt(t, [{ at: 0, c: [1.0, 0.2, 1.4], h: 2.2, yaw: 0.5, pitch: 0.42 }, { at: T.num.start, dur: 1.9, c: [0.4, 0.2, 0.9], h: 2.7, yaw: 0.36, pitch: 0.46 }, { at: T.y11 - 0.2, dur: 2.6, c: [0, 0, 0.35], h: 6.1, yaw: 0.0, pitch: 0.8 }, { at: T.gen, dur: 3, c: [0, 0, 0.35], h: 5.8, yaw: -0.06, pitch: 0.76 }]);
  // at first only the few near the camera sit up, as an example; then all sleep again and the count begins
  const list = hundred("gen", 8, t, T.n8 - 0.5, 0.1).map((q) => ([66, 78, 85].includes(q.id - 3 * 137) ? { ...q, k: Math.max(q.k, pop(t, T.num.start + 0.35 + 0.28 * ((q.id - 3 * 137) % 4)) * (1 - first)) } : q));
  return (
    <>
      <NightField view={cam}><Beds list={list} /></NightField>
      <Tag x={540} y={236} on={pop(t, T.y11 + 0.6) * (1 - ramp(t, T.gen - 0.25, 0.2))} size={48}>կյանքում գոնե մեկ անգամ</Tag>
      <Tag x={540} y={236} on={pop(t, T.gen)} size={46} bg="#CFDDEE">ընդհանուր բնակչության խմբեր</Tag>
      <Tag x={540} y={1050} on={pop(t, T.n8 + 0.35)} size={66} bg="#FFD45E">շուրջ 8%</Tag>
    </>
  );
};
const Students: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.3, 0, 0.6], h: 4.4, yaw: 0.25, pitch: 0.72 }, { at: T.stu - 0.2, dur: 2.0, c: [0, 0, 0.35], h: 5.8, yaw: 0.05, pitch: 0.78 }]);
  return (
    <>
      <NightField view={cam}><Beds list={hundred("stud", 28, t, T.stu + 0.35, 0.045)} caps /></NightField>
      <Tag x={540} y={236} on={pop(t, T.stu)} size={50} bg="#CFDDEE">ուսանողների խմբեր</Tag>
      <Tag x={540} y={1050} on={pop(t, T.n28)} size={66} bg="#FFD45E">28%</Tag>
    </>
  );
};
const Three: React.FC<ShotP> = ({ t, T }) => {
  const late = t > T.but2 - 0.3, d = 6.1, w = 5.9;
  const cam = shotAt(t, [{ at: 0, c: [d / 2 - 0.4, 0, 0.3], h: 16.4, yaw: 0.06, pitch: 0.86 }, { at: T.other, dur: 2.4, c: [d / 2 - 0.1, 0, 0.3], h: 15.7, yaw: 0, pitch: 0.86 }, { at: T.but2 - 0.3, c: [0, 0.3, 0], h: 11.6, yaw: 0.16, pitch: 0.7 }, { at: T.but2, dur: 2.6, c: [0, 0.4, 0], h: 10.8, yaw: -0.08, pitch: 0.66 }]);
  const x: number[] = late ? [-3.4, 3.4] : [-w / 2, w / 2, w * 1.5], q = pop(t, T.but2 + 0.15);
  return (
    <>
      <NightField view={cam} area={11} at={[late ? 0 : w / 2, 0, 0]}>
        <Beds list={hundred("gen", 8, 99, 0, 0, x[0])} /><Beds list={hundred("stud", 28, 99, 0, 0, x[1])} caps />
        {late ? <QMark at={[0, 0.9, 1.2]} s={2.1 * q} yaw={0.35 * Math.sin(t * 2.2)} /> : <Beds list={hundred("norw", 19, t, T.other + 0.5, 0.05, x[2])} />}
      </NightField>
      <Tag x={540} y={236} on={late ? q : pop(t, T.other + 0.1)} size={late ? 58 : 48} bg={late ? "#FBC3D5" : "#FFFFFF"}>{late ? "պատճառը հայտնի չէ" : "տարբեր հետազոտություններ"}</Tag>
      {(late ? [["շուրջ 8%", x[0]], ["28%", x[1]]] : [["շուրջ 8%", x[0]], ["28%", x[1]], ["18,8%", x[2]]]).map(([s, xx], i) => <Tag key={i} p={[xx as number, 0, 4.4]} view={cam} dy={36} on={i < 2 ? 1 : pop(t, T.other + 0.7)} size={46} bg="#FFD45E">{s}</Tag>)}
      {late ? null : <Tag p={[x[2], 0, 4.4]} view={cam} dy={118} dx={-8} on={pop(t, T.other + 0.9)} size={32}>Նորվեգիա, 2026</Tag>}
    </>
  );
};
// too little sleep, an upside-down day: moon and sun chase each other while she works on
const UpAllNight: React.FC<ShotP> = ({ t, T }) => {
  const u = Math.max(0, t - T.lack + 0.3) * 0.62, day = smooth(0.5 - 0.9 * Math.cos(u * 2 * Math.PI)), nod = Math.max(0, Math.sin(t * 2.5)) ** 2, a = u * 2 * Math.PI;
  const pose: ToyPose = { hip: -0.335, lean: 0.12 + 0.05 * nod, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }], arms: [{ to: [-0.12, 0.84, 0.4], pole: [-1, -0.4, 0] }, { to: [0.13, 0.84 + 0.02 * Math.sin(t * 17), 0.4], pole: [1, -0.4, 0] }], head: { pitch: 0.12 + 0.3 * nod, roll: 0.06 * Math.sin(t) }, face: { smile: -0.3, brow: 0.2, worry: 0.4, blush: 0.2 } };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.15, 0.2], h: 2.2, yaw: 0.3, pitch: 0.1 }, { at: T.lack - 0.1, dur: 3.4, c: [0, 1.18, 0.2], h: 1.95, yaw: 0.05, pitch: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0.2]} area={2.2} floor={false} bg={hexMix("#2C4A66", "#CDE6F3", day)} light={lerp(1.7, 2.5, day)} ambient={lerp(0.75, 1, day)} keyColor={hexMix("#D9E6FF", "#FFF0D8", day)} keyDir={[-2.2, 4.8, 4.8]}>
        <RBox at={[0, 2, -1.2]} size={[12, 5, 0.1]} r={0.02} mat={clay(hexMix("#2F506D", "#DCEAF0", day), { rough: 0.95 })} /><RBox at={[0, -0.05, 1]} size={[12, 0.1, 6]} r={0.02} mat={clay(hexMix("#4A4356", "#C9A98A", day), { rough: 0.8 })} />
        <group position={[0, 1.74, -1.1]}><Ball at={[-0.92 * Math.cos(a), 0.45 * Math.sin(a), 0]} r={[0.15, 0.15, 0.05]} mat={clay("#FFD24D", { emissive: "#FFC02E", glow: 0.8 })} shadow={false} /><Ball at={[0.92 * Math.cos(a), -0.45 * Math.sin(a), 0]} r={[0.13, 0.13, 0.05]} mat={clay("#FFF7DA", { emissive: "#FFF2C8", glow: 0.7 })} shadow={false} /></group>
        <Chair at={[0, 0, -0.02]} color="#8D6248" /><EyePerson look={{ ...GIRL, legs: "#4A5578", shoes: "#FFFFFF" }} pose={pose} eyes={{ iris: IRIS, open: lerp(0.62, 0.16, nod), pitch: -0.3 }} onHead={<Fringe />} />
        <Table at={[0, 0, 0.56]} w={1.5} d={0.6} color="#B98A62" />
        <group position={[0.02, 0.77, 0.6]}><RBox at={[0, 0, 0]} size={[0.42, 0.02, 0.28]} r={0.008} mat={metal("#A9B1BC")} /><RBox at={[0, 0.135, 0.14]} size={[0.42, 0.27, 0.016]} r={0.008} rot={[0.12, 0, 0]} mat={metal("#A9B1BC")} /></group>
        {[-0.62, -0.47, -0.55, 0.55].map((x, i) => <group key={i} position={[x, 0.74, [0.5, 0.62, 0.76, 0.66][i]]}><Lathe at={[0, 0, 0]} name="sp-mug" pts={[[0, 0], [0.042, 0], [0.047, 0.02], [0.047, 0.095], [0.04, 0.095], [0.04, 0.03], [0, 0.03]]} mat={gloss(["#C2503A", "#F4EFE6", "#3E6E97", "#D98F3D"][i])} /></group>)}
        <Dial at={[0, 1.74, -1.1]} r={0.2} min={u * 6} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.messy - 0.1)} size={48}>կապված է դրվագների հետ</Tag>
    </>
  );
};

// ================================================================ doctor
const Morning: React.FC<ShotP> = ({ t, T }) => {
  const day = smooth((t - T.doc.start) / 1.1), free = smooth((t - T.self + 0.4) / 0.9), sit = smooth((t - T.self - 0.5) / 0.5), s = Math.sin(t * 3);
  const pose = lie({ sit, hands: sit > 0.5 ? [[-0.42, 1.44 + 0.03 * s, 0.0], [0.4, 1.47 + 0.03 * s, 0.0]] : undefined, face: { smile: lerp(0.1, 1, free), brow: 0.5, blush: 0.5 } });
  const cam = shotAt(t, [{ at: 0, c: [0, 0.84, -0.3], h: 1.55, yaw: 0.3, pitch: 0.42 }, { at: T.doc.start, dur: 2.2, c: [0, 0.88, -0.3], h: 1.65, yaw: 0.12 }, { at: T.self + 0.3, dur: 1.2, c: [0, 1.0, -0.2], h: 1.95, yaw: 0.05, pitch: 0.32 }]);
  return (
    <>
      <Night view={cam} day={day}>
        <Room t={t} day={day} />
        <Sleeper pose={pose} sit={sit} stone={1 - free} eyes={{ open: 1, yaw: 0.3 * Math.sin(t * 1.4) * (1 - sit) }} breath={0.012 * Math.sin(t * 2.4)} hands={sit > 0.5 ? [{ i: 0, dir: [-0.1, 1, 0], up: [-1, 0, -0.4], pose: "open" }, { i: 1, dir: [0.1, 1, 0], up: [1, 0, -0.4], pose: "open" }] : undefined} />
      </Night>
      <Tag x={540} y={236} on={pop(t, T.safe - 0.05)} size={58} bg="#BFE8E1">վտանգավոր չէ</Tag>
    </>
  );
};
const May: React.FC<{ on: number }> = ({ on }) => <Tag x={540} y={236} on={on} size={54} bg="#BFE8E1">կարող է օգնել</Tag>;
// the same hour every night: five nights in a row
const SameHour: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 0.84, 0], h: 2.7, yaw: -0.2, pitch: 0.24 }, { at: T.may, dur: 2.4, c: [0, 0.82, 0], h: 2.6, yaw: 0.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2.4} floor={false} bg="#3A5F7C" light={2} ambient={0.85} shade={0.72} keyColor="#E3ECFF" keyDir={[-2.4, 5, 5]}>
        <RBox at={[0, 2, -0.8]} size={[12, 5, 0.1]} r={0.02} mat={clay("#3A5F7C", { rough: 0.95 })} /><RBox at={[0, -0.05, 1]} size={[12, 0.1, 5]} r={0.02} mat={clay("#5D5468", { rough: 0.8 })} />
        {[0, 1, 2].map((i) => { const x = (i - 1) * 0.92, k = pop(t, T.may - 0.25 + 0.26 * i); return <group key={i}><Dial at={[x, 1.42, -0.68]} r={0.2 * Math.min(1.05, k)} min={11} /><Ball at={[x, 1.92, -0.7]} r={[0.1 * k, 0.1 * k, 0.03]} mat={clay("#FFF7DA", { emissive: "#FFF2C8", glow: 0.75 })} shadow={false} /></group>; })}
        <Beds lit={false} list={[0, 1, 2].map((i) => ({ p: [(i - 1) * 0.92, 0, 0] as V3, k: 1 - smooth((t - T.may - 0.26 * i - 0.12) / 0.35), id: 4, s: 2 }))} />
      </Studio>
      <May on={pop(t, T.may)} />
      <Tag x={540} y={1052} on={pop(t, T.reg)} size={50}>կանոնավոր քուն</Tag>
    </>
  );
};
const OnTheSide: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.back - 0.35) / 0.8), pose = lie({ lean: lerp(-1.28, -1.36, k), head: { pitch: 0.12 }, kick: [0, 0.35 * k], hands: [mix3([-0.31, 0.685, -0.12], [-0.06, 0.92, -0.2], k), mix3([0.31, 0.685, -0.12], [0.1, 0.92, -0.3], k)], face: { smile: 0.7, blush: 0.6 } });
  const cam = shotAt(t, [{ at: 0, c: [0, 0.7, -0.1], h: 1.95, yaw: 0.2, pitch: 0.72 }, { at: T.back - 0.4, dur: 2.2, c: [0.02, 0.74, -0.2], h: 1.75, yaw: 0.5, pitch: 0.6 }]);
  return (
    <>
      <Night view={cam}>
        <Room t={t} />
        <Sleeper pose={pose} side={-1.12 * k} eyes={{ open: 0 }} breath={0.014 * Math.sin(t * 2.2)} />
      </Night>
      <May on={1} />
      <Tag x={540} y={1052} on={pop(t, T.back)} size={50}>ոչ մեջքի վրա</Tag>
    </>
  );
};
// the month on the wall: more and more marked nights
const Again: React.FC<ShotP> = ({ t, T }) => {
  const marks = [3, 9, 12, 17, 20, 23, 26], sit = 0.9, k = smooth((t - T.worry + 0.3) / 0.4);
  const pose: ToyPose = { hip: -0.3, lean: 0.1 + 0.08 * k, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [-0.08, lerp(0.66, 1.38, k), lerp(0.34, 0.19, k)], pole: [-1, -0.8, 0.1] }, { to: [0.12, 0.66, 0.34], pole: [1, -0.4, 0] }], head: { yaw: lerp(0.35, 0, k), pitch: lerp(-0.1, 0.12, k), roll: -0.1 * k }, face: { smile: -0.4 - 0.2 * k, brow: 0.5, worry: 0.7, blush: 0.3 } };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 2.2, yaw: 0.16, pitch: 0.06 }, { at: T.ifW, dur: 2.9, c: [0, 1.12, 0], h: 2.0, yaw: -0.08, pitch: 0.08 }]);
  return (
    <Studio view={cam} at={[0, 0.9, 0]} area={2} floor={false} bg="#DCE9E8" light={2.4} ambient={0.92} shade={0.75} keyDir={[-2.4, 4.8, 5]}>
      <RBox at={[0, 2, -0.8]} size={[12, 5, 0.1]} r={0.02} mat={clay("#BCD3D6", { rough: 0.95 })} /><RBox at={[0, -0.05, 1]} size={[12, 0.1, 5]} r={0.02} mat={clay("#C9A98A", { rough: 0.8 })} />
      <group position={[0.36, 1.42, -0.72]}>
        <RBox at={[0, 0, 0]} size={[1.06, 0.98, 0.03]} r={0.015} mat={clay("#FFFFFF", { rough: 0.9 })} /><RBox at={[0, 0.41, 0.012]} size={[1.06, 0.17, 0.03]} r={0.015} mat={clay("#3E6E97", { rough: 0.7 })} />
        {Array.from({ length: 28 }, (_, i) => { const x = -0.42 + (i % 7) * 0.14, y = 0.22 - Math.floor(i / 7) * 0.17, n = marks.indexOf(i), on = n < 0 ? 0 : pop(t, T.ifW + 0.35 + n * 0.2); return <group key={i} position={[x, y, 0.022]}><RBox at={[0, 0, 0]} size={[0.115, 0.135, 0.012]} r={0.01} mat={clay("#E9EFF3", { rough: 0.8 })} shadow={false} />{on > 0.02 ? <Ball at={[0, 0, 0.014]} r={[0.046 * on, 0.046 * on, 0.014]} mat={gloss(FEAR)} /> : null}</group>; })}
      </group>
      <RBox at={[-0.42, 0.25, -0.05]} size={[1.5, 0.3, 0.7]} r={0.07} mat={clay("#FFFDF6", { rough: 0.95 })} /><RBox at={[-0.1, 0.27, -0.05]} size={[0.95, 0.31, 0.74]} r={0.07} mat={clay("#C9553F", { rough: 0.95 })} /><RBox at={[-0.98, 0.45, -0.08]} size={[0.32, 0.13, 0.5]} r={0.06} mat={clay("#FFFFFF", { rough: 0.95 })} /><RBox at={[-0.42, 0.07, -0.05]} size={[1.5, 0.14, 0.64]} r={0.02} mat={clay("#8D6248")} />
      <EyePerson at={[-0.42, 0.0, 0.08]} yaw={0.16 * sit} look={GIRL} pose={pose} eyes={{ iris: IRIS, yaw: lerp(0.5, 0, k), pitch: lerp(0.15, -0.15, k) }} onHead={<Fringe />} />
    </Studio>
  );
};
const DOC: ToyLook = { top: "#FFFFFF", legs: "#3E6E97", shoes: "#FFFFFF", skin: "#EDB98F", hair: "#6B3A2E", style: "bun", logo: false };
const Doctor: React.FC<ShotP> = ({ t, T }) => {
  const g = Math.sin(t * 5), cam = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.1, yaw: 0.2, pitch: 0.08 }, { at: T.worth - 0.4, dur: 1.8, c: [0, 1.04, 0], h: 1.85, yaw: -0.02 }]), S0: ToyPose = { hip: -0.335, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }] };
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2} floor={false} bg="#BFDCD3" light={2.4} ambient={0.92} shade={0.75}>
        <RBox at={[0, 2, -1.1]} size={[12, 5, 0.1]} r={0.02} mat={clay("#A9CFC4", { rough: 0.95 })} /><RBox at={[0, -0.05, 1]} size={[12, 0.1, 6]} r={0.02} mat={clay("#D8C3A5", { rough: 0.7 })} />
        <Chair at={[-0.62, 0, -0.1]} yaw={0.95} color="#D98F3D" /><Chair at={[0.62, 0, -0.1]} yaw={-0.95} color="#3E6E97" />
        <RBox at={[0, 1.72, -1.03]} size={[0.66, 0.5, 0.03]} r={0.012} mat={clay("#FFFFFF")} /><Heart at={[0, 1.73, -1.0]} s={1.7} />
        <EyePerson at={[-0.62, 0, -0.1]} yaw={0.95} look={{ ...GIRL, legs: "#4A5578", shoes: "#FFFFFF" }} pose={{ ...S0, lean: 0.06, arms: [{ to: [-0.12, 0.64, 0.3], pole: [-1, -0.4, -0.2] }, { to: [0.17, 0.94 + 0.03 * g, 0.36], pole: [1, -0.5, 0] }], head: { yaw: -0.25 }, face: { smile: 0.3, open: 0.3 * Math.abs(Math.sin(t * 8)), brow: 0.4, worry: 0.3 } }} eyes={{ iris: IRIS, yaw: 0.25 }} onHead={<Fringe />} />
        <EyePerson at={[0.62, 0, -0.1]} yaw={-0.95} look={DOC} pose={{ ...S0, lean: 0.08, arms: [{ to: [-0.12, 0.72, 0.33], pole: [-1, -0.5, -0.2] }, { to: [0.12, 0.72, 0.33], pole: [1, -0.5, -0.2] }], head: { yaw: 0.25, pitch: 0.06 + 0.08 * Math.sin(t * 6) }, face: { smile: 0.9, brow: 0.2 } }} eyes={{ iris: "#3B6B4A", yaw: -0.25, open: 0.9 }} onHead={<Glasses />} onTorso={<><CoatFront shirt="#5CC4B7" /><Stetho /></>}><CoatSkirt2 /></EyePerson>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.worth - 0.3)} size={58} bg="#BFE8E1">արժե դիմել բժշկի</Tag>
    </>
  );
};
// the tails of a coat on somebody who sits
const CoatSkirt2: React.FC = () => <>{[-1, 1].map((s) => <Seg key={s} a={[s * 0.12, 0.5, 0.02]} b={[s * 0.13, 0.49, 0.26]} r={0.1} r2={0.092} mat={clay("#FFFFFF", { rough: 0.8 })} />)}</>;

// ================================================================ pointer: under water
const SEA = "#1F6E93";
const Sea: React.FC<StudioProps & { t: number }> = ({ t, children, ...p }) => (
  <Studio floor={false} bg={SEA} light={2.1} ambient={0.95} shade={0.6} keyColor="#E4FBFF" keyDir={[1.6, 7, 3.6]} at={[0, 0.8, 0]} area={2.8} {...p}>
    <RBox at={[0, 1, -3]} size={[16, 14, 0.1]} r={0.02} mat={clay("#1F6E93", { rough: 1, emissive: "#1F6E93", glow: 0.12 })} shadow={false} />
    <Soft color="#8FE3F2" pts={[{ p: [0.9, 3.0, -2.6], r: 2.6, a: 0.5 }, { p: [-1.2, 2.6, -2.6], r: 2.0, a: 0.28 }]} />
    {[-1.3, -0.4, 0.5, 1.4].map((x, i) => <mesh key={i} position={[x + 0.1 * Math.sin(t * 0.6 + i), 2.0, -2.2]} rotation={[0, 0, 0.22]} material={light(0.1 + 0.03 * Math.sin(t * 0.9 + i * 2), 1, true)}><planeGeometry args={[0.24 + 0.1 * (i % 2), 6]} /></mesh>)}
    <Ball at={[-0.6, -1.32, -0.6]} r={[4.2, 0.9, 2.4]} mat={clay("#E3CF9E", { rough: 1 })} /><Ball at={[2.2, -1.3, -1.2]} r={[2.6, 0.95, 2]} mat={clay("#D9C28E", { rough: 1 })} />
    {[[-1.15, -0.42, -0.7, "#E0736B"], [1.25, -0.4, -0.8, "#D98F3D"]].map(([x, y, z, c], i) => <group key={i} position={[x as number, y as number, z as number]}>{[-0.5, -0.15, 0.2, 0.55].map((a, j) => <Seg key={j} a={[0, 0, 0]} b={[0.42 * Math.sin(a), 0.42 * Math.cos(a) * (0.8 + 0.3 * (j % 2)), 0.05 * j]} r={0.05} r2={0.032} mat={clay(c as string, { rough: 0.9 })} />)}</group>)}
    <Swarm shadow={false} mat={clay("#DDF7FF", { opacity: 0.55, rough: 0.05, coat: 1, env: 1.6 })} pts={Array.from({ length: 26 }, (_, i) => { const u = frac(random(`bu${i}`) + t * (0.1 + 0.08 * random(`bv${i}`))); return { p: [lerp(-1.6, 1.6, random(`bx${i}`)) + 0.05 * Math.sin(u * 20 + i), -0.5 + 3.2 * u, -0.9 + 0.8 * random(`bz${i}`)] as V3, r: 0.014 + 0.026 * random(`br${i}`) }; })} />
    {children}
  </Studio>
);
const DOL: [number, number][] = [[0, -0.86], [0.035, -0.82], [0.075, -0.62], [0.16, -0.3], [0.21, 0.05], [0.2, 0.3], [0.165, 0.48], [0.12, 0.58], [0.06, 0.62], [0, 0.63]];
const Fin: React.FC<{ name: string; pts: [number, number][]; at: V3; rot?: V3; c?: string }> = ({ name, pts, at, rot = [0, 0, 0], c = "#5C86A8" }) => <group position={at} rotation={rot}><Puff name={name} pts={pts} at={[0, 0, -0.03]} depth={0.02} bevel={0.02} mat={clay(c, { rough: 0.35, coat: 0.4 })} /></group>;
const FINP: [number, number][] = [[-0.1, 0], [-0.13, 0.12], [-0.2, 0.24], [-0.05, 0.19], [0.08, 0.08], [0.12, 0]], FLUKE: [number, number][] = [[0, 0.02], [0.14, 0.05], [0.28, -0.02], [0.33, -0.12], [0.18, -0.08], [0, -0.05], [-0.18, -0.08], [-0.33, -0.12], [-0.28, -0.02], [-0.14, 0.05]];
// swims to +x; near / far: how awake each half is (its eye is the opposite one, which the camera sees)
const Dolphin: React.FC<{ t: number; eye: number }> = ({ t, eye }) => {
  const g = gloss("#6D9ABF", { rough: 0.3, coat: 0.6 }), b = clay("#EAF3F8", { rough: 0.4, coat: 0.4 }), tail = 0.22 * Math.sin(t * 2.6);
  return (
    <group rotation={[0, 0, 0.05 * Math.sin(t * 2.6 + 1)]}>
      <Lathe at={[0, 0, 0]} name="sp-dol" pts={DOL} rot={[0, 0, -Math.PI / 2]} mat={g} /><Ball at={[0.1, -0.05, 0.0]} r={[0.5, 0.165, 0.168]} mat={b} />
      <Seg a={[0.55, -0.045, 0]} b={[0.82, -0.075, 0]} r={0.066} r2={0.034} mat={g} /><Seg a={[0.56, -0.085, 0]} b={[0.79, -0.105, 0]} r={0.045} r2={0.026} mat={b} />
      <Tube name="sp-dmouth" pts={[[0.8, -0.092, 0.03], [0.68, -0.083, 0.056], [0.56, -0.075, 0.085], [0.48, -0.05, 0.135]]} r={0.006} mat={clay("#2F4C66")} shadow={false} />
      <group position={[0.4, 0.05, 0.168]} rotation={[0, 0.35, 0]} scale={1.45}><Ball at={[0, 0, 0]} r={[0.05, 0.05, 0.03]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[0.006, 0, 0.018]} r={[0.028, 0.03, 0.018]} mat={gloss("#1B2430")} shadow={false} /><Ball at={[0.016, 0.014, 0.034]} r={0.008} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} />{eye < 0.97 ? <Ball at={[0, 0.03 * eye, 0.006]} r={[0.056, 0.056 * (1 - eye), 0.045]} mat={clay("#6D9ABF", { rough: 0.35, coat: 0.4 })} shadow={false} /> : null}{eye < 0.5 ? <Seg a={[-0.045, -0.008, 0.036]} b={[0.045, -0.008, 0.036]} r={0.006} mat={clay("#2F4C66")} shadow={false} /> : null}</group>
      <Fin name="sp-fin1" pts={FINP} at={[-0.05, 0.17, 0]} /><Fin name="sp-fin2" pts={FINP} at={[0.16, -0.12, 0.13]} rot={[2.5, 0, 0.5 + 0.15 * Math.sin(t * 2)]} />
      <group position={[-0.78, 0, 0]} rotation={[0, 0, tail]}><group rotation={[Math.PI / 2 - 0.35, 0, Math.PI / 2]}><Fin name="sp-fluke" pts={FLUKE} at={[0, 0.02, 0]} /></group></group>
    </group>
  );
};
const HALF: [number, number][] = [[0.02, 0.3], [0.16, 0.32], [0.29, 0.24], [0.36, 0.1], [0.35, -0.06], [0.27, -0.2], [0.14, -0.27], [0.02, -0.26]];
const Halves: React.FC<{ a: number; b: number }> = ({ a, b }) => <>{[[-1, a], [1, b]].map(([s, k]) => { const c = hexMix("#5E7FA8", AWAKE, k); return <group key={s} position={[s * 0.028, 0, 0]} scale={[s, 1, 1]}><Puff name="sp-half" pts={HALF} at={[0, 0, 0]} depth={0.1} bevel={0.05} mat={clay(c, { rough: 0.5, emissive: AWAKE, glow: r10(0.45 * k), side: THREE.DoubleSide })} />{[[[0.08, 0.2], [0.17, 0.13], [0.14, 0.02]], [[0.27, 0.12], [0.2, 0.02], [0.27, -0.07]], [[0.07, -0.06], [0.15, -0.1], [0.12, -0.2]]].map((q, i) => <Tube key={i} name={`sp-hv${i}`} pts={q.map(([x, y]) => [x, y, 0.205] as V3)} r={0.013} mat={clay(hexMix("#46648C", "#D9962A", k))} shadow={false} />)}</group>; })}</>;
const Dolphins: React.FC<ShotP> = ({ t, T }) => {
  const sw = smooth((t - T.turns + 0.1) / 0.4), dy = 0.05 * Math.sin(t * 1.3), cam = shotAt(t, [{ at: 0, c: [-0.15, 0.86, 0], h: 2.35, yaw: -0.25, pitch: 0.02 }, { at: T.point.start, dur: 4.4, c: [0, 0.9, 0], h: 2.05, yaw: 0.12, pitch: 0.04 }]), b0 = pop(t, T.half - 0.15);
  return (
    <>
      <Sea view={cam} t={t}>
        <group position={[lerp(-0.35, 0.0, smooth((t - T.point.start) / 3)), 0.48 + dy, 0.1]} scale={1.12}><Dolphin t={t} eye={sw} /></group>
        {b0 > 0.02 ? <group position={[0.05, 1.4 + 0.02 * Math.sin(t * 2), 0]} scale={0.95 * b0}><Halves a={1 - sw} b={sw} /></group> : null}
      </Sea>
      <Zs p={[lerp(0.42, -0.42, sw), 1.52, 0.15]} view={cam} t={t} on={b0} s={0.55} />
    </>
  );
};
const Jelly: React.FC<ShotP> = ({ t, T }) => {
  const p = Math.sin(t * 1.9), sq = 0.06 * p, q = pop(t, T.nob - 0.1), y = 1.06 + 0.05 * Math.sin(t * 1.9 - 0.8);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.3, yaw: 0.2, pitch: 0.0 }, { at: T.andW, dur: 4.4, c: [0, 1.0, 0], h: 1.95, yaw: -0.1, pitch: 0.03 }]);
  const tent2: { p: V3; r: number }[] = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 17; j++) { const a = (i / 9) * Math.PI * 2, r = 0.36 * (1 + sq) - 0.008 * j, u = j / 16; tent2.push({ p: [Math.cos(a) * r + 0.07 * u * Math.sin(t * 1.9 - j * 0.4 + i), y - 0.06 - 0.052 * j, Math.sin(a) * r * 0.8 + 0.05 * u * Math.cos(t * 1.6 - j * 0.4 + i)], r: 0.023 * (1 - 0.6 * u) }); }
  return (
    <>
      <Sea view={cam} t={t}>
        <Swarm pts={tent2} mat={clay("#E9A6D4", { rough: 0.4, emissive: "#D77BC0", glow: 0.25 })} shadow={false} />
        {[0, 1, 2, 3].map((i) => <Seg key={i} a={[0.1 * Math.cos(i * 1.6), y - 0.02, 0.1 * Math.sin(i * 1.6)]} b={[0.13 * Math.cos(i * 1.6 + 0.4) + 0.03 * Math.sin(t * 2 + i), y - 0.5, 0.13 * Math.sin(i * 1.6 + 0.4)]} r={0.05} r2={0.02} mat={clay("#F6CDE6", { rough: 0.5 })} shadow={false} />)}
        <group position={[0, y, 0]} scale={[1 + sq, 1 - 1.4 * sq, 1 + sq]}>
          <Lathe at={[0, 0, 0]} name="sp-bell" pts={[[0.4, -0.05], [0.46, -0.03], [0.47, 0.06], [0.42, 0.24], [0.3, 0.4], [0.14, 0.48], [0, 0.5]]} mat={clay("#F3B7DC", { opacity: 0.62, rough: 0.15, coat: 1, env: 1.3, emissive: "#E58CC8", glow: 0.25, side: THREE.DoubleSide })} />
          {[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.1, 0.1, 0.445]} b={[s * 0.17, 0.1, 0.425]} r={0.012} mat={gloss("#5A2B4C")} shadow={false} /><Ball at={[s * 0.2, 0.04, 0.42]} r={[0.035, 0.02, 0.012]} mat={clay("#F0708A", { opacity: 0.6 })} shadow={false} /></group>)}<Ball at={[0, 0.035, 0.46]} r={[0.022, 0.012 + 0.008 * Math.max(0, p), 0.01]} mat={gloss("#5A2B4C")} shadow={false} />
        </group>
        <group position={[0.02, y + 0.14 - 0.4 * sq, -0.02]} scale={0.95}><NightCap /></group>
      </Sea>
      <Zs p={[0.42, 1.62, 0.2]} view={cam} t={t} on={1} s={0.7} />
      <Tag x={540} y={236} on={pop(t, T.andW + 0.4) * (1 - ramp(t, T.nob - 0.2, 0.15))} size={54}>քնի նման վիճակ</Tag>
      <Tag x={540} y={236} on={q} size={54} bg="#FBC3D5">ուղեղ չունի</Tag>
    </>
  );
};
const SeaTV: React.FC<ShotP> = ({ t, T }) => {
  const on = pop(t, T.see - 0.05), b = 1 + 0.05 * Math.sin((t - T.see) * 5), cam = shotAt(t, [{ at: 0, c: [0, 0.75, 0], h: 2.4, yaw: 0.24, pitch: 0.04 }, { at: T.see - 0.2, dur: 2.5, c: [0, 0.75, 0], h: 2.1, yaw: -0.1 }]);
  return (
    <>
      <Sea view={cam} t={t}>
        <group position={[0.05, 0.42, 0.1]} rotation={[0, 0, 0.05]}><RBox at={[0, 0, 0]} size={[1.36, 0.98, 0.5]} r={0.1} mat={gloss("#C2503A")} /><RBox at={[-0.1, 0.02, 0.235]} size={[1.02, 0.78, 0.06]} r={0.1} mat={clay("#CDEBFA", { emissive: "#A9DAF5", glow: 0.5 })} />{[0.2, 0.04].map((y) => <Ball key={y} at={[0.55, y, 0.26]} r={[0.05, 0.05, 0.03]} mat={gloss("#F4E7D0")} />)}{[-0.1, -0.16, -0.22].map((y) => <RBox key={y} at={[0.55, y, 0.25]} size={[0.1, 0.02, 0.02]} r={0.006} mat={clay("#7E2A38")} />)}{[-1, 1].map((s) => <Seg key={s} a={[0, 0.48, 0]} b={[s * 0.3, 0.86, -0.05]} r={0.012} mat={metal()} />)}
          <group position={[-0.1, 0.02, 0.29]} scale={0.95 * clamp01(on) * b}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#FFFFFF")} castShadow><cylinderGeometry args={[0.26, 0.26, 0.06, 56]} /></mesh><Puff name="sp-play" pts={[[-0.085, -0.14], [-0.085, 0.14], [0.155, 0]]} at={[0, 0, 0.025]} depth={0.03} bevel={0.02} smooth={false} mat={gloss("#D7263D")} /></group></group>
        <group position={[lerp(-1.6, -0.62, smooth((t - T.see + 0.3) / 0.8)), 1.24 + 0.04 * Math.sin(t * 2), 0.35]} rotation={[0, 0, -0.35]} scale={0.58}><Dolphin t={t * 1.6} eye={1} /></group>
      </Sea>
      <Tag x={540} y={236} on={on} size={64} bg="#FFD43B">երկար տեսանյութ</Tag>
    </>
  );
};

// ================================================================ takeaway
const OneNight: React.FC<ShotP> = ({ t, T }) => {
  const open = smooth((t - T.take.start - 0.55) / 0.35), calm = smooth((t - T.may2) / 0.6), pose = lie({ face: { smile: lerp(-0.1, 0.8, calm), brow: 0.5, worry: 0.25 * (1 - calm), blush: 0.45 } }), st = aimEyes(headOf([0, 0, 0], 0, pose), [-0.93, 1.45, -0.9]);
  const g = gaze(t, [[0, 0, 0], [T.cant2 - 0.5, 0.45, 0], [T.cant2, st.yaw, st.pitch], [T.cant2 + 0.7, 0, -0.4], [T.may2 + 0.2, 0.2, -0.05]]);
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 0.92, -0.44], h: 1.95, yaw: -0.22, pitch: 0.44 }, { at: T.take.start, dur: 3.6, c: [-0.12, 0.92, -0.46], h: 1.6, yaw: 0.02 }, { at: T.may2 - 0.1, dur: 1.8, c: [0, 0.92, -0.42], h: 1.36, yaw: 0.12 }]);
  return (
    <>
      <Night view={cam}><Room t={t} shade={0.25} left={false} /><Sleeper pose={pose} stone={1} eyes={{ open, ...g }} breath={0.014 * Math.sin(t * 2.2)} /></Night>
      <Tag x={540} y={236} on={pop(t, T.may2 + 0.15)} size={56}>կարող է լինել քնի կաթված</Tag>
    </>
  );
};
const BookShut: React.FC<ShotP> = ({ t, T }) => {
  const o = 1 - smooth((t - T.none + 0.05) / 0.4), sc = smooth((t - T.khip) / 0.3), cam = shotAt(t, [{ at: 0, c: [0, 0.58, 0.05], h: 2.1, yaw: 0.14, pitch: 0.3 }, { at: T.khip - 0.1, dur: 1.4, c: [0, 0.6, 0.05], h: 2.45, yaw: 0.0, pitch: 0.32 }]);
  return <Warm view={cam}><Folktale t={t} o={o} kh={<Khip at={[-0.3, 0.55, 0.12]} yaw={0.1} s={0.86} look={[0, 0.5]} brow={-1.2 * sc} grin={1 - 1.7 * sc} arms={[[-0.32, lerp(0.05, 0.5, sc), 0.1], [0.32, lerp(0.05, 0.5, sc), 0.1]]} />} /></Warm>;
};
const LateRiser: React.FC<ShotP> = ({ t, T }) => {
  const b = smooth((t - T.late + 0.25) / 0.45), k = smooth((t - T.late + 0.2) / 0.25), cam = shotAt(t, [{ at: 0, c: [0.1, 1.5, 0], h: 3.3, yaw: 0.14, pitch: 0.08 }, { at: T.are - 0.1, dur: 2.8, c: [0.08, 1.56, 0], h: 3.2, yaw: -0.06 }]), d = smooth((t - T.late) / 0.6);
  return (
    <>
      <BunkStage view={cam} dawn={d}><Bunk t={t} a={1} b={b} k={k} flex={b} look={0.9 * (1 - b)} /></BunkStage>
      <Zs p={[-0.42, 0.78, 0.4]} view={cam} t={t + 0.7} on={1 - b} s={0.7} />
      <GirlPeep t={t} on={pop(t, T.are)} stone={1 - k} open={1} sit={b} day={d} y={490} />
    </>
  );
};

const HOOK = "Արթուն ես,|բայց չես շարժվում", CLOSE = "Կան մկաններ, որոնք|մի քիչ ուշ են միանում";
const SceneRaw: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Wake], [T.kh.start - 0.05, Tale], [T.painter - 0.15, Fuseli], [T.sw.start - 0.05, NotASpirit], [T.all - 0.15, SwitchRoom], [T.eyes2 - 0.25, StillAlive], [T.mis.start - 0.05, Together], [T.but - 0.15, Alone], [T.stuck - 0.25, Fear],
    [T.num.start - 0.05, Group100], [T.stu - 0.2, Students], [T.other - 0.2, Three], [T.lack - 0.15, UpAllNight], [T.but2 - 0.3, Three], [T.doc.start - 0.05, Morning], [T.may - 0.15, SameHour], [T.back - 0.25, OnTheSide], [T.ifW - 0.15, Again], [T.worth - 0.7, Doctor],
    [T.point.start - 0.05, Dolphins], [T.andW - 0.1, Jelly], [T.see - 0.2, SeaTV], [T.take.start - 0.05, OneNight], [T.khip - 0.15, BookShut], [T.are - 0.12, LateRiser], [end + 0.25, Wake]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.1, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.kh.start ? <NTitle text={HOOK} on={1 - ramp(t, T.kh.start - 0.35, 0.3)} size={80} /> : null}
      {t > T.para - 0.3 && t < T.all ? <NTitle text="քնի կաթված" on={ramp(t, T.para - 0.25, 0.3) * (1 - ramp(t, T.all - 0.35, 0.2))} size={92} /> : null}
      {t > T.khip - 0.1 && t < T.are ? <NTitle text="Խիպիլիկ չկա" on={ramp(t, T.khip, 0.3) * (1 - ramp(t, T.are - 0.3, 0.2))} size={88} /> : null}
      {t > T.are ? <NTitle text={CLOSE} on={ramp(t, T.are + 0.1, 0.35) * (1 - ramp(t, end, 0.25))} size={74} /> : null}
      {t > end + 0.3 ? <NTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={80} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.kh.start + 0.1, name: "whoosh" }, { t: T.name - 0.3, name: "pop" }, { t: T.sits + 0.5, name: "thud" }, { t: T.no + 0.12, name: "pop" }, { t: T.press + 0.38, name: "thud" }, { t: T.act - 0.1, name: "ding" }, { t: T.mis.start + 0.35, name: "tick" }, { t: T.cons2 + 0.1, name: "pluck2" },
    { t: T.mis.end + 0.2, name: "click" }, { t: T.n8 - 0.45, name: "pluck1" }, { t: T.stu + 0.4, name: "pluck3" }, { t: T.but2 + 0.15, name: "pop" }, { t: T.none + 0.3, name: "thud" }, { t: T.late, name: "chime" },
  ];
};
export const SLEEP_PARALYSIS: StudioDef = { id: "SleepParalysis3D", short: "sleep_paralysis", raw: RAW, Scene: withFont(SceneRaw), cues, ownTitle: ["hook", "khipilik", "switch", "mismatch", "numbers", "doctor", "long_pointer", "takeaway"] };
