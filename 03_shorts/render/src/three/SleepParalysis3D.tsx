// sleep_paralysis: awake, eyes open, and the body does not move (03_shorts/sleep_paralysis: script, FACTS.md). 3D studio (DECISIONS #77); replaces the Manim v2.
//   hook      a girl in her grandmother's room: moonlight falls through the window on her face, her body turns to stone; somebody in a hat stands at the foot of the bed (only ever a coat on its stand)
//   khipilik  an old book opens into a house: the khipilik peeps over the bed, hops onto a sleeping grandfather's chest and pinches his nose; Fuseli by candlelight, his "Nightmare" built in clay
//   switch    the spirit goes up in smoke. The body is a house: the brain has the switch, strong men in the arms, legs and belly are the muscles, two at the bellows breathe. She dreams of football
//             (the khipilik keeps the goal, sheep watch); the men run along until the switch goes down: dark rooms, sleeping men; the eyes and the bellows have the night shift. The cat on her never wakes
//   mismatch  dawn: the lamp in the head (consciousness) and the men wake together; another night the lamp is first: the brain pulls at a stuck switch, rings bells over snoring men, seconds, minutes.
//             Fear: the brain runs a film projector and its beam gives the coat eyes; from her pillow over her own stone feet; the lamp: a coat and a hat
//   numbers   a block of flats with 100 windows, 8 light up; a students' home, 28; a house in Norway, 19 of 100 for 18.8%; a night at the desk; why the groups differ: unknown
//   doctor    morning, the stone falls off by itself; the cuckoo calls at the same hour every night, lying on the side; when it comes back often, grandmother is there, and a doctor
//   pointer   a dolphin whose brain halves take turns; a jellyfish that naps without a brain; the long video
//   takeaway  the same night, calm; the book shuts on the khipilik, his cap sticks out; the men get up a little late; the first thing her hand does is stroke the cat
// Colours: teal = muscles on, grey stone = muscles off, yellow = awake, pink = fear and what is not known.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, TOY, Tag, Tube, clay, fade, gloss, joints, metal, shotAt, vec, walk } from "./studio";
import type { BrainPose, StudioProps, ToyLook, ToyPose, View } from "./studio";
import { during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft } from "./parts/air";
import { EYE, EyePerson, Eyes, aimEyes, headOf } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies } from "./parts/folk";
import { Call, Num } from "./parts/labels";
import { light } from "./parts/light";
import { BX, Built, CY, SP, build, hexMix, once, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { canvasMat, withFont } from "./parts/paint";
import { Chair, CoatFront, Glasses, Stetho, Table } from "./parts/things";
import { Cuff, aimHand, handGeo, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Car, Sky } from "./parts/winter";
import type { SkyC } from "./parts/winter";
import RAW from "../data/sleep_paralysis.json";

const ON = "#1FA596", STONE = "#99A1AE", AWAKE = "#FFC93C", FEAR = "#F0487F", WALL = "#3A5F7C", DEEP = "#1E3448", BRASS = "#E0B04A";
const GIRL: ToyLook = { top: ON, sleeve: ON, legs: ON, shoes: "#F2C19A", skin: "#F6C9A3", hair: "#2E2430", style: "bob", logo: false };
const IRIS = "#7A4A2A";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const r10 = (k: number) => Math.round(k * 10) / 10;
const frac = (x: number) => ((x % 1) + 1) % 1;
// a picture out of n, there and back again (0 .. n-1 .. 0); v = rounds a second
const swing = (t: number, n: number, v = 1) => Math.round((n - 1) * (0.5 - 0.5 * Math.cos(t * v * 2 * Math.PI)));
const RND = (r: number, n = 20) => once(`sp-r${r}|${n}`, () => new THREE.SphereGeometry(r, n, Math.round(n * 0.75)));
const limb = (a: V3 | THREE.Vector3, b: V3 | THREE.Vector3, r: number, r2: number, c: string): Part[] => {
  const p = vec(a), q = vec(b), L = p.distanceTo(q), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()));
  return [{ g: new THREE.CylinderGeometry(r2, r, L, 14, 1, true), c, at: p.clone().add(q).multiplyScalar(0.5).toArray() as V3, rot: [e.x, e.y, e.z] }, { g: RND(r, 14), c, at: p.toArray() as V3 }, { g: RND(r2, 14), c, at: q.toArray() as V3 }];
};

const times = (S: Timeline) => ({
  wake: S.at("hook", "Արթնանում"), eyesW: S.at("hook", "աչքերդ"), but0: S.at("hook", "բայց"), cant: S.at("hook", "չես"), move: S.at("hook", "շարժվել"), seems: S.at("hook", "թվում"), who: S.at("hook", "ինչ-որ"),
  kh: S.beat("khipilik"), name: S.at("khipilik", "խիպիլիկ"), evil: S.at("khipilik", "չար"), night: S.at("khipilik", "գիշերը"), sits: S.at("khipilik", "նստում"), chest: S.at("khipilik", "կրծքին", 0), breath: S.at("khipilik", "թողնում"), painter: S.at("khipilik", "Իսկ"), fus: S.at("khipilik", "Հենրի"), canvas: S.at("khipilik", "Մղձավանջ"), chest2: S.at("khipilik", "կրծքին", 1), demon: S.at("khipilik", "դև"),
  sw: S.beat("switch"), no: S.at("switch", "չէ"), para: S.at("switch", "կաթված"), all: S.at("switch", "ամեն"), one: S.at("switch", "անջատիչից"), rem: S.at("switch", "Արագ"), dream: S.at("switch", "երազ", 0), brain: S.at("switch", "ուղեղդ"), press: S.at("switch", "ճնշում"), most: S.at("switch", "կամային"), helps: S.at("switch", "դա", 1), bed: S.at("switch", "անկողնում"), act: S.at("switch", "չխաղաս"), eyes2: S.at("switch", "Աչքերդ"), and2: S.at("switch", "ու", 1), brW: S.at("switch", "շնչել"),
  mis: S.beat("mismatch"), cons: S.at("mismatch", "գիտակցությունդ"), musc: S.at("mismatch", "մկաններդ"), both: S.at("mismatch", "միասին"), on1: S.at("mismatch", "միանում"), but: S.at("mismatch", "Բայց"), cons2: S.at("mismatch", "գիտակցությունն"), ahead: S.at("mismatch", "առաջ", 0), awake: S.at("mismatch", "Արդեն"), swW: S.at("mismatch", "մկանների"), sec: S.at("mismatch", "վայրկյան"), min: S.at("mismatch", "րոպե"), off: S.at("mismatch", "անջատված"), stuck: S.at("mismatch", "անշարժ"), fear: S.at("mismatch", "վախ", 0), fear2: S.at("mismatch", "վախը"), hall: S.at("mismatch", "հալյուցինացիաներ"), hence: S.at("mismatch", "այստեղից"), some: S.at("mismatch", "ինչ-որ"), feel: S.at("mismatch", "զգացողությունը"),
  num: S.beat("numbers"), y11: S.at("numbers", "2011"), life: S.at("numbers", "կյանքում"), gen: S.at("numbers", "ընդհանուր"), n8: S.at("numbers", "շուրջ"), stu: S.at("numbers", "ուսանողների"), n28: S.at("numbers", "28"), other: S.at("numbers", "Այլ"), differ: S.at("numbers", "տարբեր", 0), lack: S.at("numbers", "Քնի"), messy: S.at("numbers", "խառը"), but2: S.at("numbers", "բայց"), unk: S.at("numbers", "հայտնի"),
  doc: S.beat("doctor"), safe: S.at("doctor", "վտանգավոր"), self: S.at("doctor", "ինքն"), pass: S.at("doctor", "անցնում"), may: S.at("doctor", "Կարող"), reg: S.at("doctor", "կանոնավոր"), back: S.at("doctor", "մեջքի"), ifW: S.at("doctor", "Իսկ"), rep: S.at("doctor", "կրկնվում"), worry: S.at("doctor", "անհանգստացնում"), worth: S.at("doctor", "արժե"),
  point: S.beat("long_pointer"), half: S.at("long_pointer", "ուղեղի"), turns: S.at("long_pointer", "հերթով"), andW: S.at("long_pointer", "և"), jelly: S.at("long_pointer", "մեդուզան"), nob: S.at("long_pointer", "որն"), see: S.at("long_pointer", "տե՛ս"),
  take: S.beat("takeaway"), cant2: S.at("takeaway", "չկարողանաս"), may2: S.at("takeaway", "դա"), khip: S.at("takeaway", "Խիպիլիկ"), none: S.at("takeaway", "չկա", 1), are: S.at("takeaway", "Կան"), which: S.at("takeaway", "որոնք"), late: S.at("takeaway", "ուշ"), on: S.at("takeaway", "միանում"), end: S.beat("takeaway").end,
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
const Zs: React.FC<{ p: V3; view: View; t: number; on: number; c?: string; s?: number; f?: number }> = ({ p, view, t, on, c = "#FFFFFF", s = 1, f = 1 }) => on <= 0.02 ? null : <>{[0, 1, 2].map((i) => { const u = frac(t * 0.42 + i / 3); return <Num key={i} p={[p[0] + s * (0.08 * Math.sin(u * 5 + i) + 0.12 * u), p[1] + s * 0.5 * u, p[2]]} view={view} on={on * Math.sin(Math.PI * u)} size={f * (40 + 44 * u)} color={c}>զ</Num>; })}</>;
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
// wool with a pattern that can turn to cracked stone (aS 0..1; aQ: metres over the cloth); the cracks are the borders of random cells
const quiltMat = () => once("sp-wool", () => {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.92, envMapIntensity: 0.4, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aS; attribute vec2 aQ; varying float vS; varying vec2 vQ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvS = aS; vQ = aQ;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying float vS; varying vec2 vQ;
vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }`).replace("#include <color_fragment>", `#include <color_fragment>
if (vS > 0.01) {
  vec2 p = vQ * 4.6 + 0.35 * sin(vQ.yx * 9.0) + 7.0, ip = floor(p), fp = fract(p), id = ip; float a = 8.0, b = 8.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), r = g + h2(ip + g) - fp; float d = dot(r, r); if (d < a) { b = a; a = d; id = ip + g; } else if (d < b) b = d; }
  float ck = smoothstep(0.015, 0.06, sqrt(b) - sqrt(a)), tone = 0.86 + 0.24 * h2(id).x, gr = 0.94 + 0.12 * h2(floor(vQ * 110.0)).x;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.315, 0.35, 0.415) * tone * gr * mix(0.3, 1.0, ck), smoothstep(0.35, 0.65, vS));
}`);
  };
  return m;
});
type QuiltP = { pose: ToyPose; t?: number; top?: number; sit?: number; stone?: number; side?: number; breath?: number; pal?: string[]; seed?: string; hw?: number };
// stone 0..1: from the feet up it turns to grey stone (the body under it is off); the white fold at the chest never does
const Quilt: React.FC<QuiltP> = ({ pose, top = TOP, sit = 0, stone = 0, side = 0, breath = 0, pal = PATCH, seed = "q", hw = HW }) => {
  const { g } = useMemo(() => {
    const n = (NU + 1) * (NS + 1), G = new THREE.BufferGeometry(), idx: number[] = [], b: number[] = [], w = new THREE.Color("#FFF8EC"), P = pal.map((c) => new THREE.Color(c));
    for (let s = 0; s < 2; s++) for (let i = 0; i <= NU; i++) for (let j = 0; j <= NS; j++) {
      const pi = Math.floor((i - 7) / 9), pj = Math.floor((j + 2) / 8), q = i < 7 ? w : P[Math.floor(random(`${seed}${pi}|${pj}`) * P.length * 0.999)];
      const seam = i >= 7 && ((i - 7) % 9 === 0 || (j + 2) % 8 === 0) ? 0.86 : 1;
      b.push(q.r * seam, q.g * seam, q.b * seam);
    }
    const id = (i: number, j: number) => i * (NS + 1) + j;
    for (let i = 0; i < NU; i++) for (let j = 0; j < NS; j++) { const a = id(i, j), c = id(i, j + 1), d = id(i + 1, j), e = id(i + 1, j + 1); idx.push(a, d, c, c, d, e, a + n, c + n, d + n, c + n, e + n, d + n); }
    const rim: number[] = []; for (let j = 0; j <= NS; j++) rim.push(id(0, j)); for (let i = 1; i <= NU; i++) rim.push(id(i, NS)); for (let j = NS - 1; j >= 0; j--) rim.push(id(NU, j)); for (let i = NU - 1; i > 0; i--) rim.push(id(i, 0));
    rim.forEach((a, k) => { const c = rim[(k + 1) % rim.length]; idx.push(a, c, a + n, c, c + n, a + n); });
    G.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(2 * n * 3), 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(b), 3)); G.setAttribute("aS", new THREE.Float32BufferAttribute(new Float32Array(2 * n), 1)); G.setAttribute("aQ", new THREE.Float32BufferAttribute(new Float32Array(4 * n), 2)); G.setIndex(idx);
    return { g: G };
  }, [pal, seed]);
  const P = bodyPts(pose, sit, breath, side), A = g.getAttribute("position") as THREE.BufferAttribute, H = g.getAttribute("aS") as THREE.BufferAttribute, Q = g.getAttribute("aQ") as THREE.BufferAttribute, n = (NU + 1) * (NS + 1), z0 = lerp(-0.29, 0.06, sit), z1 = 1.0;
  let M: number[][] = Array.from({ length: NU + 1 }, (_, i) => Array.from({ length: NM + 1 }, (_, j) => tent(P, lerp(-hw, hw, j / NM), lerp(z0, z1, i / NU), top)));
  for (let k = 0; k < 2; k++) M = M.map((row, i) => row.map((v, j) => (2 * v + M[Math.max(0, i - 1)][j] + M[Math.min(NU, i + 1)][j] + row[Math.max(0, j - 1)] + row[Math.min(NM, j + 1)]) / 6));
  for (let i = 0; i <= NU; i++) {
    const u = i / NU, z = lerp(z0, z1, u), hard = i < 7 ? 0 : smooth((stone * 1.2 - (1 - u)) / 0.14);
    for (let j = 0; j <= NS; j++) {
      const m = Math.max(0, Math.min(NM, j - ND)), sd = j < ND ? -1 : j > ND + NM ? 1 : 0, dn = sd < 0 ? ND - j : sd > 0 ? j - ND - NM : 0, q = dn / ND, fold = 0.016 * Math.sin(z * 21 + sd) * q + 0.01 * Math.sin(z * 47) * q;
      const pi = (i - 7) / 9, pj = (j + 2) / 8, puff = i < 7 ? 0.014 : 0.016 * Math.abs(Math.sin(Math.PI * pi) * Math.sin(Math.PI * pj));
      const y = M[i][m] + puff - DROP * q - (i === 0 ? 0.014 : 0), x = lerp(-hw, hw, m / NM) + sd * (0.02 * Math.sin(Math.min(1, q * 4) * Math.PI * 0.5) + fold), a = i * (NS + 1) + j;
      A.setXYZ(a, x, y, z); A.setXYZ(n + a, x - sd * 0.03, y - (sd ? 0.004 : 0.03), z);
      for (const o of [a, n + a]) { H.setX(o, hard); Q.setXY(o, x + sd * DROP * q, z); }
    }
  }
  A.needsUpdate = true; H.needsUpdate = true; Q.needsUpdate = true;
  g.computeVertexNormals();
  return <mesh geometry={g} material={quiltMat()} castShadow receiveShadow frustumCulled={false} />;
};
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose };
type SleeperP = { pose: ToyPose; stone?: number; eyes?: EyesP; sit?: number; side?: number; breath?: number; look?: ToyLook; hands?: HandSpec[]; onHead?: React.ReactNode; quilt?: boolean; top?: number; pal?: string[]; seed?: string; children?: React.ReactNode };
const Sleeper: React.FC<SleeperP> = ({ pose, stone = 0, eyes, sit = 0, side = 0, breath = 0, look = GIRL, hands, onHead, quilt = true, top = TOP, pal, seed, children }) => {
  const k = smooth((stone - 0.45) / 0.4), hy = joints(pose).hipY, c = hexMix(look.top ?? ON, STONE, k), skin = hexMix(look.skin ?? GIRL.skin!, STONE, k), w = wrists(pose, [0, 0, 0], 0);
  const H: HandSpec[] = hands ?? [{ i: 0, dir: [0.12, -0.25, 1], up: [-0.1, 1, 0.25], pose: "flat" }, { i: 1, dir: [-0.12, -0.25, 1], up: [0.1, 1, 0.25], pose: "flat" }];
  return (
    <group>
      <group position={[0, hy, 0]} rotation={[0, 0, side]}><group position={[0, -hy, 0]}>
        <EyePerson look={{ ...look, top: c, sleeve: c }} pose={pose} eyes={{ iris: IRIS, lash: (eyes?.open ?? 1) < 0.3 || eyes?.each !== undefined, ...eyes }} onHead={<>{look.hair === GIRL.hair ? <><Fringe />{(eyes?.open ?? 1) > 0.3 ? <Brows w={pose.face?.worry ?? 0} /> : null}</> : null}{onHead}</>} />
        {H.map((h) => <group key={h.i}><group position={w[h.i].c} quaternion={aimHand(h.dir, h.up)}><mesh geometry={handGeo(h.pose ?? "flat", h.i ? -1 : 1)[0]} material={clay(skin, { rough: 0.55 })} castShadow receiveShadow /></group><Cuff at={w[h.i].e} dir={w[h.i].d} color={c} /></group>)}
        {children}
      </group></group>
      {quilt ? <Quilt pose={pose} top={top} sit={sit} stone={stone} side={side} breath={breath} pal={pal} seed={seed} /> : null}
    </group>
  );
};
const Brows: React.FC<{ w: number }> = ({ w }) => <>{[-1, 1].map((s) => <Seg key={s} a={[s * 0.036, 0.112 + 0.02 * w, 0.196]} b={[s * 0.118, 0.12 - 0.03 * w, 0.174]} r={0.0095} mat={clay("#2E2430", { rough: 0.8 })} shadow={false} />)}</>;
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
const floorGeo = () => build("sp-floor", () => { const p: Part[] = [{ g: BX(12, 0.1, 18.5), c: "#4A4356", at: [0, -0.056, 4.75] }]; for (let i = 0; i < 26; i++) p.push({ g: BX(0.31, 0.02, 9, 0.006), c: ["#6D5A68", "#75616C", "#665462"][i % 3], at: [-4 + 0.32 * i, -0.01, 2] }); return p; });
// what makes it a room: a round rug, slippers, the door and photographs on the left wall, a wardrobe
const decorGeo = () => build("sp-decor", () => {
  const p: Part[] = [{ g: CY(0.62, 0.014, 48), c: "#8E3E58", at: [-0.98, 0.008, 0.62] }, { g: CY(0.52, 0.016, 48), c: "#E9D3A6", at: [-0.98, 0.009, 0.62] }, { g: CY(0.44, 0.018, 48), c: "#B8566E", at: [-0.98, 0.01, 0.62] }];
  for (const [x, z, a] of [[-0.72, -0.12, 0.3], [-0.76, -0.3, 0.05]]) p.push({ g: RND(1, 16), c: "#D9708C", at: [x, 0.035, z], s: [0.055, 0.035, 0.12], rot: [0, a, 0] }, { g: RND(1, 12), c: "#FFF3E2", at: [x + 0.02, 0.06, z + 0.06], s: [0.045, 0.035, 0.045] });
  // the left wall: skirting, a door, a wardrobe
  p.push({ g: BX(0.04, 0.16, 8, 0.012), c: "#C3D0DC", at: [-1.455, 0.07, 2] }, { g: BX(0.05, 2.1, 1.02, 0.01), c: "#C3D0DC", at: [-1.46, 1.05, 1.5] }, { g: BX(0.06, 2.0, 0.86, 0.01), c: "#7C95A8", at: [-1.45, 1.0, 1.5] });
  for (const [y, h] of [[1.5, 0.7], [0.55, 0.75]]) p.push({ g: BX(0.07, h, 0.62, 0.02), c: "#8FA7B8", at: [-1.445, y, 1.5] }); p.push({ g: SP(0.035), c: BRASS, at: [-1.39, 0.98, 1.16] });
  for (const [y, z, w, h, c] of [[1.62, 0.02, 0.3, 0.38, "#E9D3A6"], [1.5, 0.5, 0.24, 0.3, "#C98A4A"], [1.3, -0.5, 0.34, 0.26, "#E0B04A"]] as [number, number, number, number, string][]) p.push({ g: BX(0.03, h, w, 0.008), c, at: [-1.455, y, z] }, { g: BX(0.034, h - 0.07, w - 0.07), c: "#F3EBDD", at: [-1.453, y, z] }, { g: SP(1), c: "#7C6A78", at: [-1.436, y - 0.03, z], s: [0.006, h * 0.2, w * 0.2] }, { g: SP(1), c: "#B99A8A", at: [-1.436, y + h * 0.12, z], s: [0.007, w * 0.13, w * 0.13] });
  return p;
});
// the wall one sees from the pillow: a wardrobe, a door that is ajar
const farGeo = () => build("sp-far", () => {
  const p: Part[] = [{ g: BX(12, 5, 0.1), c: "#C7D6DC", at: [0, 2.4, 3.3] }, { g: BX(12, 0.16, 0.05), c: "#EEF3F7", at: [0, 0.08, 3.23] }, { g: BX(1.1, 0.8, 0.04, 0.01), c: BRASS, at: [-0.35, 1.72, 3.23] }, { g: BX(0.98, 0.68, 0.05), c: "#BFE0EE", at: [-0.35, 1.72, 3.225] }, { g: CY(0.3, 0.42, 4, 0.02), c: "#8FA3C4", at: [-0.22, 1.66, 3.2], s: [1, 1, 0.05] }, { g: CY(0.2, 0.28, 4, 0.02), c: "#A9BAD6", at: [-0.62, 1.6, 3.198], s: [1, 1, 0.05] }, { g: CY(0.1, 0.14, 4, 0.02), c: "#FFFFFF", at: [-0.22, 1.8, 3.196], s: [1, 1, 0.05] }, { g: BX(0.98, 0.2, 0.052), c: "#8CC074", at: [-0.35, 1.48, 3.222] }, { g: BX(1.2, 0.72, 0.42, 0.02), c: "#9A6E54", at: [-0.35, 0.36, 3.02] }, { g: BX(1.28, 0.05, 0.48, 0.015), c: "#7F5643", at: [-0.35, 0.74, 3.02] }, ...[-0.29, 0.29].map((d): Part => ({ g: BX(0.52, 0.54, 0.02, 0.012), c: "#B4866A", at: [-0.35 + d, 0.36, 2.8] })), { g: RND(1, 18), c: "#C2503A", at: [-0.7, 0.88, 3.0], s: [0.1, 0.13, 0.1] }, ...[-1, 0, 1].map((d): Part => ({ g: SP(0.07), c: ["#FFD45E", "#F0708A", "#FFFFFF"][d + 1], at: [-0.7 + 0.08 * d, 1.1 + 0.04 * (d % 2), 3.0] })), { g: BX(1.3, 2.05, 0.5, 0.03), c: "#9A6E54", at: [0.95, 1.03, 2.95] }, { g: BX(1.42, 0.09, 0.58, 0.02), c: "#7F5643", at: [0.95, 2.1, 2.95] }];
  for (const s of [-1, 1]) p.push({ g: BX(0.58, 1.8, 0.03, 0.02), c: "#B4866A", at: [0.95 + s * 0.31, 1.05, 2.69] }, { g: SP(0.03), c: BRASS, at: [0.95 + s * 0.06, 1.05, 2.65] });
  p.push({ g: BX(0.4, 0.26, 0.34, 0.03), c: "#C98A4A", at: [0.75, 2.27, 2.9] }, { g: CY(0.17, 0.2, 24), c: "#D9708C", at: [1.22, 2.25, 2.9] });
  return p;
});
// where a thing lies on the quilt: the height of the hill there
const onQuilt = (pose: ToyPose, x: number, z: number, sit = 0, breath = 0) => tent(bodyPts(pose, sit, breath), x, z, TOP);
// the cat: whatever happens in this room, it sleeps (nobody is there). eyes 0..1: it looks up
const CAT = "#F0A04B";
const Cat: React.FC<{ at: V3; t: number; yaw?: number; s?: number; eyes?: number; up?: number; look?: number }> = ({ at, t, yaw = 0, s = 1, eyes = 0, up = 0, look = 0 }) => {
  const f = clay(CAT, { rough: 0.9 }), w = clay("#FFF3E2", { rough: 0.9 }), ink = gloss("#2B2530");
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      <Ball at={[0, 0.1, 0]} r={[0.205, 0.112 + 0.005 * Math.sin(t * 2.2), 0.16]} mat={f} />{[-0.1, -0.02, 0.06].map((x) => <Ball key={x} at={[x - 0.03, 0.113, 0]} r={[0.018, 0.106 + 0.005 * Math.sin(t * 2.2), 0.15]} mat={clay("#CF7E2D", { rough: 0.9 })} shadow={false} />)}
      <Tube name="sp-ctail" pts={[[-0.17, 0.06, 0.03], [-0.17, 0.045, 0.14], [-0.03, 0.045, 0.19], [0.12, 0.045, 0.18]]} r={0.028} mat={f} /><Ball at={[0.13, 0.045, 0.18]} r={0.03} mat={w} />
      <group position={[0.17, 0.14 + 0.09 * up, 0.09]} rotation={[0, look, 0.05 * Math.sin(t * 1.1)]}>
        <Ball at={[0, 0, 0]} r={[0.105, 0.092, 0.092]} mat={f} /><Ball at={[0, -0.026, 0.066]} r={[0.052, 0.036, 0.036]} mat={w} /><Ball at={[0, -0.008, 0.101]} r={[0.014, 0.01, 0.009]} mat={gloss("#E5798D")} />
        {[-0.04, 0, 0.04].map((x) => <Seg key={x} a={[x, 0.076, 0.036]} b={[x * 0.9, 0.05, 0.078]} r={0.008} mat={clay("#CF7E2D")} shadow={false} />)}
        {[-1, 1].map((e) => <group key={e}><mesh position={[e * 0.062, 0.09, 0]} rotation={[0, 0, -e * 0.3]} material={f} castShadow><coneGeometry args={[0.037, 0.08, 16]} /></mesh><mesh position={[e * 0.06, 0.087, 0.014]} rotation={[0.1, 0, -e * 0.3]} material={clay("#F3B9A8")}><coneGeometry args={[0.02, 0.05, 12]} /></mesh>
          {[-0.1, 0.12].map((a) => <Seg key={a} a={[e * 0.04, -0.03, 0.09]} b={[e * 0.13, -0.035 + 0.3 * a, 0.075]} r={0.0028} mat={clay("#FFFFFF")} shadow={false} />)}
          {eyes > 0.4 ? <><Ball at={[e * 0.04, 0.018, 0.079]} r={0.024} mat={clay("#E9F7B0", { emissive: "#D3EB7A", glow: 0.2 })} shadow={false} /><Ball at={[e * 0.04, 0.018, 0.096]} r={[0.009, 0.017, 0.009]} mat={ink} shadow={false} /></> : <Seg a={[e * 0.022, 0.012, 0.089]} b={[e * 0.058, 0.014, 0.078]} r={0.0052} mat={ink} shadow={false} />}</group>)}
      </group>
    </group>
  );
};
// where the coat stands: at the foot of the bed, on her right, its front to the girl
const STAND: V3 = [-0.94, 0, 0.86], STANDYAW = 2.55;
type RoomP = { t: number; day?: number; lamp?: number; alive?: number; shade?: number; look?: [number, number]; blink?: number; stand?: boolean; left?: boolean; far?: boolean; rug?: boolean; back?: boolean; lampOff?: boolean; shut?: boolean };
const Room: React.FC<RoomP> = ({ t, day = 0, lamp = 0, alive = 0, shade = 0, look, blink, stand = true, left = true, far, rug = true, back = true, lampOff, shut }) => (
  <>
    {back ? <><RBox at={[0, 2.2, -1.45]} size={[12, 5, 0.1]} r={0.02} mat={clay(hexMix(WALL, "#E9DCC2", day), { rough: 0.95 })} /><RBox at={[0, 0.07, -1.385]} size={[12, 0.16, 0.04]} r={0.012} mat={clay(hexMix("#C3D0DC", "#FFFFFF", day))} />{rug ? <Rug at={[0, 1.2, -1.38]} w={1.36} /> : null}<Window at={[1.12, 1.42, -1.39]} day={day} /></> : null}
    {left ? <RBox at={[-1.52, 2.2, 2]} size={[0.1, 5, 8]} r={0.02} mat={clay(hexMix("#365873", "#E2D3B6", day), { rough: 0.95 })} /> : null}
    <Built g={floorGeo()} />{left ? <Built g={decorGeo()} /> : null}{far ? <Built g={farGeo()} mat={painted(0.9, { tint: hexMix("#5E7F9A", "#FFFFFF", lamp) })} /> : null}
    <RBox at={[0.92, 0.27, -0.86]} size={[0.4, 0.54, 0.4]} r={0.03} mat={clay("#9A6644")} />{[0.38, 0.17].map((y) => <group key={y}><RBox at={[0.92, y, -0.655]} size={[0.33, 0.17, 0.02]} r={0.01} mat={clay("#7F5236")} /><Ball at={[0.92, y, -0.635]} r={0.018} mat={metal(BRASS)} /></group>)}
    {lampOff ? null : <Lamp at={[0.92, 0.54, -0.86]} on={lamp} />}{lamp > 0.03 ? <Soft color="#FFD98A" pts={[{ p: [0.92, 0.88, -0.8], r: 0.7 * (0.4 + 0.6 * lamp), a: 0.55 * lamp }]} /> : null}
    <pointLight position={[0.78, 1.15, -0.5]} color="#FFC777" intensity={5.5 * lamp} distance={7} decay={1.2} />
    <WallShade k={shade} />{stand ? <CoatStand at={STAND} k={alive} t={t} yaw={STANDYAW} look={look} blink={shut ? 1 : blink} /> : null}
    <Built g={bedGeo()} /><Pillows />
  </>
);
// moonlight (or sunlight) through a window one does not see: a dark board with four panes between the lamp and the room. It is invisible and only casts its shadow
const Gobo: React.FC<{ at: V3; dir: V3; w?: number; h?: number; roll?: number }> = ({ at, dir, w = 0.72, h = 1.0, roll = 0.1 }) => {
  const g = once(`sp-gobo${w}|${h}`, () => {
    const s = new THREE.Shape([[-7, -7], [7, -7], [7, 7], [-7, 7]].map(([x, y]) => new THREE.Vector2(x, y))), b = 0.035;
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x0 = x < 0 ? -w / 2 : b, x1 = x < 0 ? -b : w / 2, y0 = y < 0 ? -h / 2 : b, y1 = y < 0 ? -b : h / 2; s.holes.push(new THREE.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(([p, q]) => new THREE.Vector2(p, q)))); }
    return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
  });
  const d = new THREE.Vector3(...dir), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(d, new THREE.Vector3(), new THREE.Vector3(0, 1, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll));
  return <mesh geometry={g} quaternion={q} position={[at[0] + 0.55 * d.x, at[1] + 0.55 * d.y, at[2] + 0.55 * d.z]} castShadow frustumCulled={false} material={once("sp-gobom", () => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, colorWrite: false, depthWrite: false, side: THREE.DoubleSide }))} />;
};
// dark corners, a cold tone at night, a warm one by day; under the labels
const Grade: React.FC<{ night?: number; c?: string }> = ({ night = 1, c = "10,14,44" }) => <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1920, background: `radial-gradient(78% 56% at 50% 54%, rgba(${c},0) 45%, rgba(${c},${lerp(0.16, 0.62, night).toFixed(3)}) 100%)` }} />;
type NightP = StudioProps & { day?: number; pane?: [number, number] | null; grade?: number };
const Night: React.FC<NightP> = ({ day = 0, pane = [0.74, 1.05], grade, children, ...p }) => {
  const at = p.at ?? [0, 0.85, -0.42], dir = p.keyDir ?? [2.5, 4.6, 4.4];
  return (
    <>
      <Studio floor={false} bg={hexMix(WALL, "#E9DCC2", day)} light={lerp(3.7, 3.0, day)} ambient={lerp(0.6, 1.0, day)} shade={lerp(0.86, 0.6, day)} keyColor={hexMix("#CFE0FF", "#FFEBC8", day)} area={3.6} {...p} at={at} keyDir={dir}>{pane ? <Gobo at={at} dir={dir} w={pane[0]} h={pane[1]} /> : null}{children}</Studio>
      <Grade night={grade ?? 1 - day} />
    </>
  );
};
// brows: the fringe hides what is too high, so a worried brow stays low outside and rises only a little inside
const WIDE: ToyPose["face"] = { smile: -0.25, brow: -0.4, worry: 0.55, blush: 0.35 };
// the stone breaks off: chips jump from the quilt when the muscles are back
const Chips: React.FC<{ pose: ToyPose; k: number; sit?: number }> = ({ pose, k, sit = 0 }) => k <= 0 || k >= 1 ? null : <Copies geo={once("sp-shard", () => new THREE.DodecahedronGeometry(0.042).scale(1.25, 0.7, 1))} mat={once("sp-shardm", () => new THREE.MeshPhysicalMaterial({ roughness: 0.9, flatShading: true, envMapIntensity: 0.4 }))} items={Array.from({ length: 60 }, (_, i) => {
  const x = (random(`cx${i}`) - 0.5) * 1.1, z = -0.1 + 1.05 * random(`cz${i}`), v = 1.5 + 1.1 * random(`cv${i}`), u = k * 1.15, y = onQuilt(pose, x, z, sit) + v * u - 3.6 * u * u;
  return { p: [x * (1 + 1.5 * u), Math.max(0.03, y), z + 0.5 * u * (random(`cw${i}`) - 0.4)] as V3, s: (0.6 + 0.9 * random(`cs${i}`)) * Math.min(1, (1 - k) * 5), yaw: i + 7 * u, c: i % 2 ? "#8F97A5" : "#B4BBC6" };
})} />;

// ================================================================ hook
const Wake: React.FC<ShotP> = ({ t, T }) => {
  const th = 1 - smooth((t - 0.12) / 0.3), open = Math.max(1 - smooth((t - 0.1) / 0.18), smooth((t - 0.66) / 0.3)) * (1 - 0.9 * bump(t, 1.85, 0.2)), pose = lie({ face: { ...WIDE, smile: -0.25 - 0.3 * th }, head: { pitch: 0.3, yaw: -0.12 * th } });
  const st = aimEyes(headOf([0, 0, 0], 0, pose), [STAND[0], 1.5, STAND[2]]);
  const g = gaze(t, [[0, st.yaw, st.pitch], [0.5, 0, 0], [1.05, 0.5, 0.05], [1.45, -0.5, 0.05], [1.9, 0, 0]]);
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.0, -0.34], h: 1.72, yaw: -0.02, pitch: 0.13 }, { at: 0.2, dur: 2.3, c: [-0.06, 0.99, -0.46], h: 1.14, yaw: 0.06, pitch: 0.22 }]);
  return (
    <Night view={cam}>
      <Room t={t} alive={0.4} shut shade={1} />
      <Sleeper pose={pose} stone={Math.max(th, 0.25)} eyes={{ open: Math.min(1, open * 1.02), ...g }} breath={0.008 * Math.sin(t * 2.2)} />
      <Cat at={[0.17, onQuilt(pose, 0.17, 0.4) - 0.02, 0.4]} yaw={-0.45} t={t} s={1.05} />
    </Night>
  );
};
// the body turns to stone from the feet up; from the foot of the bed, over the hills of the feet
const Stone: React.FC<ShotP> = ({ t, T }) => {
  const st = smooth((t - T.but0 + 0.1) / 1.5), strain = during(t, T.move - 0.55, T.move + 0.6, 0.15), pose = lie({ face: { ...WIDE, smile: -0.3 - 0.4 * strain, sweat: t * 0.35 }, head: { pitch: 0.36, roll: 0.015 * strain * Math.sin(t * 40) } });
  const g = gaze(t, [[0, 0, -0.3], [T.move - 0.5, 0.35, -0.4], [T.move + 0.1, -0.35, -0.4], [T.move + 0.6, 0, -0.35]]);
  const cam = shotAt(t, [{ at: 0, c: [0.02, 0.8, 0.12], h: 1.95, yaw: 0.42, pitch: 0.3 }, { at: T.but0 - 0.15, dur: 2.4, c: [0, 0.82, -0.05], h: 1.6, yaw: 0.2, pitch: 0.24 }]);
  return (
    <Night view={cam} pane={[0.9, 1.7]} at={[0, 0.8, -0.1]}>
      <Room t={t} stand={false} />
      <Sleeper pose={pose} stone={0.25 + 0.75 * st} eyes={{ open: 1, ...g }} />
      <Cat at={[0.17, onQuilt(pose, 0.17, 0.4) - 0.02, 0.4]} yaw={-0.45} t={t} s={1.05} />
    </Night>
  );
};
// somebody in a hat, at the foot of the bed: seen from behind, his shadow on the wall over her
const Someone: React.FC<ShotP> = ({ t, T }) => {
  const who = smooth((t - T.who + 0.45) / 0.9), pose = lie({ face: { ...WIDE, smile: -0.5, sweat: t * 0.35 }, head: { pitch: 0.3 } }), st = aimEyes(headOf([0, 0, 0], 0, pose), [STAND[0], 1.5, STAND[2]]);
  const g = gaze(t, [[0, 0.3, -0.1], [T.seems + 0.5, -0.1, 0.1], [T.who - 0.35, st.yaw, st.pitch]]);
  const cam = shotAt(t, [{ at: 0, c: [-0.4, 1.06, 0.0], h: 2.3, yaw: 0.1, pitch: 0.12 }, { at: T.seems - 0.1, dur: 2.6, c: [-0.32, 1.12, -0.1], h: 2.05, yaw: -0.22, pitch: 0.09 }]);
  return (
    <Night view={cam}>
      <Room t={t} alive={0.4 * who} shut shade={who} left={false} />
      <Sleeper pose={pose} stone={1} eyes={{ open: 1.02, ...g }} breath={0.01 * Math.sin(t * 5)} />
      <Cat at={[0.17, onQuilt(pose, 0.17, 0.4) - 0.02, 0.4]} yaw={-0.45} t={t} s={1.05} />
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
          <RBox at={[s * 0.82, -0.081, 0]} size={[1.24, 0.008, 1.98]} r={0.003} mat={metal(BRASS)} /><RBox at={[s * 0.82, -0.083, 0]} size={[1.16, 0.01, 1.9]} r={0.003} mat={clay("#7E2A38", { rough: 0.6 })} />{[0, 1].map((q) => <RBox key={q} at={[s * 0.82, -0.086, 0]} size={[0.44, 0.01, 0.44]} r={0.004} rot={[0, (q * Math.PI) / 4, 0]} mat={metal(BRASS)} />)}<RBox at={[s * 0.82, -0.089, 0]} size={[0.3, 0.01, 0.3]} r={0.004} rot={[0, Math.PI / 4, 0]} mat={clay("#24365C", { rough: 0.6 })} />
          <mesh position={[s * 0.77, 0.0435, 0]} rotation={[-Math.PI / 2, 0, 0]} material={pagesMat()} receiveShadow><planeGeometry args={[1.42, 2.12]} /></mesh>
        </group>
      ))}
      {o > 0.25 ? <group scale={[1, Math.max(0.02, smooth((o - 0.3) / 0.7)), 1]} position={[0, 0.05, 0]}>{children}</group> : null}
    </group>
  );
};
const GTOP = 0.24;
const sleepyGrandpa = (t: number, choke: number): ToyPose => { const snore = (1 - choke) * Math.sin(t * 2.6); return lie({ top: GTOP, lean: -1.24, head: { pitch: 0.2 - 0.1 * choke, yaw: -0.62 - 0.36 * choke, roll: 0.05 * choke * Math.sin(t * 17) }, face: { smile: -0.1 - 0.5 * choke, brow: choke > 0.5 ? 1 : -0.1, worry: 0.6 * choke, open: choke > 0.5 ? 0 : 0.16 + 0.12 * snore, blush: 0.4 + 0.6 * choke } }); };
const BEDAT: V3 = [0.02, 0, 0.14];
// on the table round the book: a pomegranate, spectacles, a cup of tea
const tableGeo = () => build("sp-tale-table", () => {
  const p: Part[] = [{ g: BX(9, 0.08, 16.8, 0.02), c: "#6B4938", at: [0, -0.12, 5.6] }]; for (let i = 0; i < 26; i++) p.push({ g: BX(9, 0.084, 0.01), c: "#523527", at: [0, -0.119, -2.2 + i * 0.6] });
  p.push({ g: RND(1, 26), c: "#B3304A", at: [-1.72, 0.12, 1.0], s: [0.22, 0.2, 0.22] }, ...[0, 1, 2, 3, 4].map((i): Part => ({ g: CY(0.035, 0.09, 8, 0.004), c: "#C9485E", at: [-1.72 + 0.045 * Math.cos(i * 1.26), 0.33, 1.0 + 0.045 * Math.sin(i * 1.26)], rot: [0.35 * Math.sin(i * 1.26), 0, -0.35 * Math.cos(i * 1.26)] })));
  p.push({ g: RND(1, 22), c: "#A62A42", at: [-1.98, 0.09, 0.62], s: [0.19, 0.17, 0.19] });
  for (const s of [-1, 1]) p.push({ g: new THREE.TorusGeometry(0.13, 0.014, 10, 34), c: BRASS, at: [-1.0 + s * 0.16, -0.06, 1.46], rot: [Math.PI / 2, 0, 0] }); p.push({ g: CY(0.01, 0.1, 8), c: BRASS, at: [-1.0, -0.06, 1.46], rot: [0, 0, Math.PI / 2] });
  // behind: a shelf of old books and a small window
  p.push({ g: BX(9, 3.4, 0.1), c: "#43314F", at: [0, 1.4, -2.3] }, { g: BX(9, 0.07, 0.42), c: "#5E4034", at: [0, 1.95, -2.05] });
  let x = -2.6; for (let i = 0; x < 2.6; i++) { const w = 0.09 + 0.09 * random(`tb${i}`), h = 0.36 + 0.22 * random(`th${i}`); if (random(`tg${i}`) > 0.12) p.push({ g: BX(Math.round(w * 50) / 50, Math.round(h * 25) / 25, 0.3, 0.01), c: ["#7E2A38", "#33456B", "#8A6A3A", "#4E6B52", "#6B4B6E"][Math.floor(random(`tc${i}`) * 5)], at: [x + w / 2, 1.985 + h / 2, -2.05], rot: [0, 0, random(`tr${i}`) > 0.85 ? 0.14 : 0] }); x += w + 0.015; }
  return p;
});
const Folktale: React.FC<{ t: number; o: number; kh?: React.ReactNode; choke?: number; press?: number; turn?: number; table?: boolean }> = ({ t, o, kh, choke = 0, press = 0, turn = 0, table = true }) => {
  const snore = (1 - choke) * Math.sin(t * 2.6), pose = sleepyGrandpa(t, choke);
  return (
    <>
      {table ? <Built g={tableGeo()} /> : null}
      <group rotation={[0, turn, 0]}><Book o={o}>
        <Built g={houseGeo()} at={[0, 0, -0.82]} /><Ball at={[0.12, 1.0, -0.77]} r={[0.1, 0.1, 0.02]} mat={clay("#FFF7DA", { emissive: "#FFF2C8", glow: 0.8 })} shadow={false} />
        <Built g={jugGeo()} at={[1.18, 0, -0.45]} /><Built g={jugGeo()} at={[0.98, 0, -0.62]} scale={0.8} />
        <group rotation={[0, Math.PI / 2, 0]} position={BEDAT}>
          <RBox at={[0, 0.07, 0.02]} size={[1.02, 0.14, 2.1]} r={0.03} mat={clay("#7D533B")} /><RBox at={[0, 0.18, 0.02]} size={[0.96, 0.12, 2.0]} r={0.05} mat={clay("#E8D7B8", { rough: 1 })} />
          <RBox at={[0, 0.37, -0.76]} size={[0.62, 0.14, 0.4]} r={0.065} rot={[0.42, 0, 0]} mat={clay("#B8483A", { rough: 1 })} />
          <Sleeper pose={pose} top={GTOP} look={GRANDPA} pal={RUGGED} seed="gp" breath={0.03 * snore * (1 - choke) - 0.03 * press} eyes={{ open: choke > 0.5 ? 1.02 : 0, lash: choke < 0.5, yaw: 0.35, pitch: 0.05, skin: GRANDPA.skin }} onHead={<><Whiskers up={0.6 * Math.max(0, snore)} />{choke > 0.1 ? [-1, 1].map((s) => <Ball key={s} at={[s * 0.115, -0.075, 0.12]} r={[0.075 * choke, 0.066 * choke, 0.065 * choke]} mat={clay("#F0A08A", { rough: 0.55 })} />) : null}</>} />
        </group>
        {kh}
      </Book></group>
      {/* a candle beside the book */}
      <group position={[1.36, 0.02, 1.36]}><RBox at={[0, -0.03, 0]} size={[0.34, 0.03, 0.34]} r={0.014} mat={metal(BRASS)} /><Seg a={[0, 0.02, 0]} b={[0, 0.34, 0]} r={0.055} mat={clay("#FFF4DC", { emissive: "#FFD98A", glow: 0.2 })} /><Ball at={[0.004 * Math.sin(t * 13), 0.47 + 0.006 * Math.sin(t * 17), 0]} r={[0.028, 0.06, 0.028]} mat={clay("#FFD45A", { emissive: "#FFB52E", glow: 1.6 })} shadow={false} /></group>
      <Soft color="#FFD98A" pts={[{ p: [1.36, 0.5, 1.36], r: 0.7 + 0.03 * Math.sin(t * 15), a: 0.55 }]} />
      <pointLight position={[1.2, 0.9, 1.4]} color="#FFC070" intensity={4.2 + 0.4 * Math.sin(t * 14)} distance={7} decay={1.3} />
    </>
  );
};
const PLUM = "#43314F";
const Warm: React.FC<StudioProps> = ({ children, ...p }) => <><Studio floor={false} bg={PLUM} light={1.75} ambient={0.62} shade={0.8} keyColor="#FFE2BC" keyDir={[-2.6, 5.4, 4.6]} at={[0, 0.5, 0.1]} area={3} {...p}>{children}</Studio><Grade night={0.85} c="30,12,34" /></>;
// the old book opens, a house stands up from its pages
const Tale: React.FC<ShotP> = ({ t, T }) => {
  const o = smooth((t - T.kh.start + 0.55) / 1.25), cam = shotAt(t, [{ at: 0, c: [0, 0.5, 0.2], h: 3.1, yaw: -0.42, pitch: 0.55 }, { at: T.kh.start - 0.1, dur: 2.3, c: [-0.02, 0.62, 0.1], h: 2.45, yaw: 0.02, pitch: 0.32 }]);
  return <><Warm view={cam}><Folktale t={t} o={o} /></Warm><Zs p={[-0.72, 0.85, 0.2]} view={cam} t={t} on={during(t, T.kh.start + 1.0, T.name + 2, 0.3)} /></>;
};
// first a red cap behind the bed, then two eyes; he rubs his hands
const Peeping: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.name + 0.22) / 0.5), more = smooth((t - T.evil + 0.25) / 0.4), rub = during(t, T.evil + 0.05, T.sits, 0.2), rb = 0.03 * Math.sin(t * 17), y = lerp(-0.42, lerp(0.17, 0.34, more), up), g = t < T.name + 0.55 ? -0.9 : t < T.evil ? 0.1 : -0.7;
  const cam = shotAt(t, [{ at: 0, c: [0.3, 0.68, -0.2], h: 1.3, yaw: 0.02, pitch: 0.12 }, { at: T.name - 0.2, dur: 2.9, c: [0.28, 0.66, -0.25], h: 1.02, yaw: -0.16, pitch: 0.1 }]);
  return (
    <>
      <Warm view={cam}><Folktale t={t} o={1} kh={<Khip at={[0.34, y, -0.46]} s={0.92} yaw={-0.22} look={[g, -0.15]} brow={rub} grin={lerp(0.2, 1, more)} blink={bump(t, T.name + 0.5, 0.16)} arms={rub > 0.4 ? [[-0.06 + rb, 0.2, 0.27], [0.06 - rb, 0.19, 0.27]] : [[-0.23, 0.2, 0.26], [0.23, 0.2, 0.26]]} />} /></Warm>
      <Zs p={[-0.3, 0.98, 0.2]} view={cam} t={t} on={0.9} s={0.7} />
      <Tag x={540} y={236} on={pop(t, T.name - 0.05)} size={66} bg="#F3E6CC">խիպիլիկ</Tag>
    </>
  );
};
// a jump, and he sits on the chest
const Lands: React.FC<ShotP> = ({ t, T }) => {
  const a = T.sits + 0.02, jump = clamp01((t - a) / 0.5), land = a + 0.5, sat = t > land ? 1 : 0, bounce = sat * Math.max(0, Math.exp(-(t - land) * 3.2) * Math.cos((t - land) * 13)), j = smooth(jump), from: V3 = [0.75, 0.3, -0.42], to: V3 = [-0.24, 0.6, 0.14];
  const p: V3 = [lerp(from[0], to[0], j), lerp(from[1], to[1], j) + 0.42 * Math.sin(Math.PI * jump) - 0.07 * bounce, lerp(from[2], to[2], j)];
  const cam = shotAt(t, [{ at: 0, c: [-0.02, 0.8, 0.0], h: 2.0, yaw: -0.3, pitch: 0.3 }, { at: T.night, dur: 1.9, c: [-0.22, 0.74, 0.05], h: 1.62, yaw: -0.08, pitch: 0.2 }]);
  return (
    <>
      <Warm view={cam}><Folktale t={t} o={1} press={sat * (0.7 + 0.3 * bounce)} kh={<Khip at={p} s={0.88} yaw={lerp(-0.3, -0.05, j)} sq={bounce} tilt={-0.35 * Math.sin(Math.PI * jump)} look={[-0.6, -0.5]} grin={1} arms={sat ? [[-0.2, 0.02, 0.2], [0.2, 0.02, 0.2]] : [[-0.36, 0.5, 0.1], [0.36, 0.5, 0.1]]} />} /></Warm>
      <Zs p={[-0.72, 0.85, 0.2]} view={cam} t={t} on={1 - sat} />
      <Tag x={540} y={236} on={1} size={66} bg="#F3E6CC">խիպիլիկ</Tag>
    </>
  );
};
// face to face: he pinches the old man's nose
const NoAir: React.FC<ShotP> = ({ t, T }) => {
  const c = smooth((t - T.breath + 0.12) / 0.3), pose = sleepyGrandpa(t, c), n = new THREE.Vector3(0, 0.0, 0.245).applyMatrix4(headOf(BEDAT, Math.PI / 2, pose)), at: V3 = [-0.24, 0.56, 0.2], yaw = -0.62, s = 0.88, d = n.clone().sub(new THREE.Vector3(...at)).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw).multiplyScalar(1 / s), rest: V3 = [-0.24, 0.3, 0.3], hand = mix3(rest, [d.x, d.y + 0.03, d.z], c);
  const cam = shotAt(t, [{ at: 0, c: [-0.42, 0.8, 0.2], h: 1.2, yaw: -0.3, pitch: 0.12 }, { at: T.breath - 0.3, dur: 1.4, c: [-0.45, 0.78, 0.2], h: 1.04, yaw: -0.16, pitch: 0.1 }]);
  return (
    <>
      <Warm view={cam}><Folktale t={t} o={1} choke={c} press={1} kh={<Khip at={at} s={s} yaw={yaw} look={[-0.7, -0.3]} grin={1} brow={0.6} sq={0.06 * Math.sin(t * 6)} arms={[hand, [0.22, 0.02, 0.2]]} />} /></Warm>
      <Tag x={540} y={236} on={1} size={66} bg="#F3E6CC">խիպիլիկ</Tag>
    </>
  );
};
// ---------------------------------------------------------------- Fuseli at his canvas; the picture itself built in clay, after the painting of 1781
const horseHead = () => build("sp-horse", () => [stick([0, -0.35, -0.12], [0, 0.08, 0], 0.17, 0.13, "#B9AFA6"), { g: SP(0.14), c: "#B9AFA6", at: [0, 0.1, 0.02] }, stick([0, 0.08, 0.04], [0, -0.1, 0.3], 0.125, 0.082, "#B9AFA6"), { g: SP(0.088), c: "#A2958D", at: [0, -0.11, 0.31], s: [1, 0.9, 0.9] }, stick([-0.07, 0.2, 0], [-0.1, 0.36, -0.01], 0.04, 0.006, "#B9AFA6"), stick([0.07, 0.2, 0], [0.1, 0.36, -0.01], 0.04, 0.006, "#B9AFA6"), ...[0, 1, 2, 3, 4].map((i) => ({ g: SP(0.055), c: "#6A5A54", at: [0.02 * Math.sin(i * 2), 0.24 - i * 0.09, -0.1 - 0.02 * i] as V3 })), ...[-1, 1].flatMap((s) => [{ g: SP(0.042), c: "#FFFFFF", at: [s * 0.095, 0.1, 0.1] as V3 }, { g: SP(0.013), c: "#2B2530", at: [s * 0.122, 0.1, 0.13] as V3 }, { g: SP(0.02), c: "#4A3B38", at: [s * 0.04, -0.09, 0.385] as V3 }])]);
const LADY: ToyLook = { top: "#DCE6F6", sleeve: "#DCE6F6", legs: "#DCE6F6", shoes: "#F0C6A4", skin: "#F8D9BE", hair: "#C48A4E", style: "bob", logo: false };
const Nightmare: React.FC<{ t: number; wink?: number; look?: [number, number] }> = ({ t, look = [0, 0], wink = 0 }) => (
  <group>
    <RBox at={[0, 0, -0.42]} size={[2.1, 1.62, 0.04]} r={0.01} mat={clay("#3A1B22", { rough: 1 })} shadow={false} />
    {Array.from({ length: 12 }, (_, i) => { const x = -0.98 + i * 0.178; return <Seg key={i} a={[x, 0.86, -0.34]} b={[x + 0.05 * Math.sin(i * 2), i < 3 ? -0.1 : i > 9 ? -0.3 : 0.34 - 0.12 * Math.sin(i), -0.36]} r={0.095} mat={clay(i % 2 ? "#8E2B33" : "#7A232D", { rough: 1 })} />; })}
    <Built g={horseHead()} at={[-0.76, 0.12, -0.2]} rot={[0.1, 0.75, 0]} scale={0.95} />
    <RBox at={[-0.27, -0.56, -0.02]} size={[1.4, 0.3, 0.6]} r={0.08} mat={clay("#C9A15A", { rough: 1 })} /><RBox at={[-0.27, -0.44, 0]} size={[1.36, 0.14, 0.62]} r={0.06} mat={clay("#F4ECDD", { rough: 1 })} /><RBox at={[-0.2, -0.62, 0.3]} size={[0.5, 0.3, 0.05]} r={0.03} mat={clay("#B8483A", { rough: 1 })} />
    <group position={[0.02, -0.36 - 0.42, 0.02]} rotation={[0, -Math.PI / 2, 0]} scale={0.84}>
      <EyePerson look={LADY} pose={{ hip: 0.5 + 0.13 - TOY.hip, lean: -1.9, feet: [{ p: [-0.1, 0.5, 0.76], pitch: -1.2 }, { p: [0.1, 0.5, 0.76], pitch: -1.2 }], arms: [{ to: [-0.1, 0.5, -0.92], pole: [-1, 0.4, 0] }, { to: [0.27, 0.12, -0.55], pole: [1, 0, -0.4] }], head: { pitch: -0.35, yaw: 0.7 }, face: { smile: 0.05, brow: 0, blush: 0.5 } }} eyes={{ open: 0 }} />
      <Lathe at={[0, 0.63, 0.02]} name="sp-gown" pts={[[0.16, 0], [0.19, 0.2], [0.17, 0.5], [0.2, 0.84], [0.12, 0.88], [0, 0.88]]} rot={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.72]} mat={clay("#DCE6F6", { rough: 0.95 })} />{[-0.15, -0.09, -0.03, 0.03, 0.09, 0.15].map((x, i) => <Seg key={i} a={[x * 0.9, 0.735 - 1.6 * x * x, 0.02]} b={[x * 1.25, 0.72 - 1.9 * x * x, 0.84]} r={0.026} mat={clay(i % 2 ? "#C3D2EC" : "#E9F0FB", { rough: 0.95 })} />)}<mesh position={[0, 0.63, 0.0]} scale={[1, 0.72, 1]} material={clay("#5B7FC0", { rough: 0.7 })} castShadow><torusGeometry args={[0.178, 0.032, 12, 40]} /></mesh>
    </group>
    <Khip at={[0.24, -0.13, 0.04]} yaw={-0.12} s={1.12} hat={false} ears fur={MUD} look={look} grin={-0.6} brow={0.8} blink={wink} arms={[[-0.12, 0.06, 0.24], [0.1, 0.2, 0.23]]} />
    <Soft color="#FF9A5A" pts={[{ p: [0.25, 0.25, 0.1], r: 0.7 + 0.02 * Math.sin(t * 5), a: 0.14 }]} />
  </group>
);
const FR: V3 = [0.12, 1.42, 0];
// a painter's room by candlelight: a window with the moon, studies on the wall, jars with brushes
const atelierGeo = () => build("sp-atelier", () => {
  const p: Part[] = [{ g: BX(12, 5, 0.1), c: "#5A4650", at: [0, 2.4, -0.95] }, { g: BX(12, 1.0, 0.05), c: "#493741", at: [0, 0.5, -0.89] }, { g: BX(12, 0.06, 0.09), c: "#6E5661", at: [0, 1.02, -0.87] }, { g: BX(12, 0.1, 15.9), c: "#6B4A38", at: [0, -0.05, 6.05] }];
  for (let i = 0; i < 28; i++) p.push({ g: BX(12, 0.004, 0.014), c: "#523729", at: [0, 0.001, -0.8 + 0.5 * i] });
  for (const [x, y, r, k] of [[-1.42, 1.95, 0.08, 0], [-1.86, 1.62, -0.06, 1], [-1.38, 1.42, -0.04, 2], [1.72, 1.9, 0.06, 1], [1.66, 1.42, -0.07, 0]] as [number, number, number, number][]) p.push({ g: BX(0.36, 0.44, 0.012), c: "#EADBBE", at: [x, y, -0.89], rot: [0, 0, r] }, { g: SP(1), c: ["#8A5A4A", "#6A5A54", "#7A6A8A"][k], at: [x, y + 0.02, -0.88], s: [0.1, 0.13, 0.006] }, { g: SP(1), c: "#B99A7A", at: [x + 0.03, y - 0.13, -0.88], s: [0.12, 0.03, 0.006] });
  // a small table with jars
  p.push({ g: BX(0.62, 0.05, 0.44, 0.015), c: "#8D5B3C", at: [1.42, 0.78, 0.86] }); for (const [x, z] of [[1.16, 0.7], [1.68, 0.7], [1.16, 1.02], [1.68, 1.02]]) p.push({ g: CY(0.02, 0.76, 10), c: "#74492F", at: [x, 0.38, z] });
  for (const [x, z, c] of [[1.26, 0.78, "#7FA3A8"], [1.44, 0.74, "#C98A4A"]] as [number, number, string][]) { p.push({ g: CY(0.055, 0.14, 18), c, at: [x, 0.875, z] }); for (let i = 0; i < 4; i++) p.push(stick([x, 0.9, z], [x + 0.06 * Math.cos(i * 1.7), 1.14 + 0.03 * i, z + 0.06 * Math.sin(i * 1.7)], 0.007, 0.007, "#D9B48A"), { g: SP(1), c: ["#B8483A", "#3A1B22", "#F4ECDD", "#6A4A34"][i], at: [x + 0.063 * Math.cos(i * 1.7), 1.15 + 0.03 * i, z + 0.063 * Math.sin(i * 1.7)], s: [0.012, 0.03, 0.012] }); }
  return p;
});
const Candle: React.FC<{ at: V3; t: number; h?: number; i?: number }> = ({ at, t, h = 0.26, i = 0 }) => <group position={at}><mesh position={[0, 0.012, 0]} material={metal(BRASS)} castShadow><cylinderGeometry args={[0.09, 0.1, 0.024, 28]} /></mesh><Seg a={[0, 0.03, 0]} b={[0, h, 0]} r={0.032} mat={clay("#FFF4DC", { emissive: "#FFD98A", glow: 0.3 })} /><Ball at={[0.003 * Math.sin(t * 13 + i), h + 0.085, 0]} r={[0.019, 0.045 + 0.004 * Math.sin(t * 17 + i), 0.019]} mat={clay("#FFD45A", { emissive: "#FFB52E", glow: 1.7 })} shadow={false} /></group>;
const Atelier: React.FC<StudioProps & { t: number }> = ({ t, children, ...p }) => (
  <>
    <Studio at={[0, 1.2, 0.2]} area={2.6} floor={false} bg="#5A4650" light={2.1} ambient={0.6} shade={0.8} keyColor="#FFDCAA" keyDir={[2.6, 3.6, 5.4]} {...p}>
      <Built g={atelierGeo()} />
      <group position={[-1.62, 2.55, -0.88]}><RBox at={[0, 0, 0]} size={[0.8, 0.7, 0.03]} r={0.01} mat={clay("#23406E", { emissive: "#23507E", glow: 0.5 })} shadow={false} /><Ball at={[0.12, 0.05, 0.02]} r={[0.13, 0.13, 0.02]} mat={clay("#FFF7DA", { emissive: "#FFF2C8", glow: 0.8 })} shadow={false} /></group>
      <Candle at={[1.6, 0.805, 0.95]} t={t} h={0.34} /><Candle at={[1.46, 0.805, 1.0]} t={t} h={0.22} i={2} />
      <Soft color="#FFD08A" pts={[{ p: [1.55, 1.22, 0.98], r: 0.75 + 0.03 * Math.sin(t * 13), a: 0.6 }]} />
      <pointLight position={[1.35, 1.35, 1.2]} color="#FFB968" intensity={3.6 + 0.4 * Math.sin(t * 15)} distance={6} decay={1.2} />
      {children}
    </Studio>
    <Grade night={0.8} c="30,12,24" />
  </>
);
const Canvas3: React.FC<{ t: number; look: [number, number]; wink?: number }> = ({ t, look, wink }) => (
  <>
    {[-0.8, 0.8].map((x) => <Seg key={x} a={[FR[0] + x, 0.02, -0.1]} b={[FR[0] + x, 0.6, -0.2]} r={0.035} mat={clay("#8D5B3C")} />)}
    {[[0, 0.86, 2.3, 0.16], [0, -0.86, 2.3, 0.16], [-1.09, 0, 0.16, 1.86], [1.09, 0, 0.16, 1.86]].map(([x, y, ww, h], i) => <RBox key={i} at={[FR[0] + x, FR[1] + y, 0.18]} size={[ww, h, 0.18]} r={0.045} mat={gloss("#D6A33C", { metal: 0.35, rough: 0.35 })} />)}
    {[[-1.09, 0.86], [1.09, 0.86], [-1.09, -0.86], [1.09, -0.86]].map(([x, y], i) => <Ball key={i} at={[FR[0] + x, FR[1] + y, 0.27]} r={[0.11, 0.11, 0.05]} mat={gloss("#E7BC5C", { metal: 0.35, rough: 0.35 })} />)}
    <group position={[FR[0], FR[1], 0]}><Nightmare t={t} look={look} wink={wink} /></group>
  </>
);
const Fuseli: React.FC<ShotP> = ({ t, T }) => {
  const turn = smooth((t - T.fus + 0.1) / 0.35) * (1 - smooth((t - T.canvas + 0.55) / 0.4)), dab = Math.sin(t * 9), bl = clay("#4A5A8A", { rough: 0.85 });
  const pose: ToyPose = { lean: 0.05, arms: [{ to: [-0.3, 1.02, 0.28], pole: [-1, -0.6, 0] }, { to: [0.12 + 0.02 * dab, 1.42 + 0.02 * Math.cos(t * 7), 0.42], pole: [1, -0.4, -0.2] }], head: { yaw: -1.25 * turn, pitch: -0.05 }, face: { smile: 0.8, brow: 0.5 * turn } }, w = joints(pose).arms[1].end;
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.36, 0.4], h: 2.15, yaw: -0.04, pitch: 0.06 }, { at: T.painter - 0.1, dur: 2.2, c: [-0.36, 1.4, 0.35], h: 1.75, yaw: 0.12 }]);
  return (
    <Atelier t={t} view={cam}>
      <Canvas3 t={t} look={[-0.8, 0.1]} />
      <EyePerson at={[-1.0, 0, 0.95]} yaw={2.35} look={{ top: "#4A5A8A", legs: "#E8DCC2", hair: "#F1EEE8", style: "bob", shoes: "#2B2530", logo: false }} pose={pose} eyes={{ yaw: -0.35 * turn, iris: "#4E7FA8" }} onTorso={<><Lathe at={[0, -0.36, 0]} name="sp-frock" pts={[[0.24, 0], [0.25, 0.02], [0.2, 0.3], [0.165, 0.42], [0.15, 0.43]]} mat={bl} /><Ball at={[0, 0.44, 0.1]} r={[0.09, 0.07, 0.05]} mat={clay("#FFFFFF", { rough: 0.9 })} /></>} onHead={<><Ball at={[0, -0.06, -0.21]} r={[0.05, 0.12, 0.05]} mat={clay("#F1EEE8", { rough: 0.9 })} /><RBox at={[0, -0.02, -0.235]} size={[0.13, 0.05, 0.03]} r={0.014} mat={clay("#2B2530")} /></>}>
        <Seg a={[w.x - 0.02, w.y - 0.02, w.z - 0.03]} b={[w.x + 0.03, w.y + 0.06, w.z + 0.26]} r={0.009} mat={clay("#C99160")} /><Ball at={[w.x + 0.034, w.y + 0.068, w.z + 0.29]} r={[0.014, 0.014, 0.034]} mat={clay("#B8483A")} />
        <group position={[-0.34, 1.06, 0.36]} rotation={[1.2, 0, 0.2]}><Ball at={[0, 0, 0]} r={[0.2, 0.14, 0.012]} mat={clay("#C99160")} />{["#B8483A", "#F4ECDD", "#3A1B22", "#D6A33C", "#6A4A34"].map((c, i) => <Ball key={c} at={[-0.12 + 0.06 * i, 0.05 * Math.sin(i * 1.4), -0.014]} r={[0.026, 0.026, 0.012]} mat={gloss(c)} />)}</group>
      </EyePerson>
    </Atelier>
  );
};
const Painting: React.FC<ShotP> = ({ t, T }) => {
  const look: [number, number] = t > T.demon - 0.15 ? [-0.1, 0] : [-0.8, -0.5], cam = shotAt(t, [{ at: 0, c: [FR[0], FR[1] + 0.02, 0], h: 2.35, yaw: 0.3, pitch: 0.04 }, { at: T.canvas - 0.2, dur: 1.9, c: [FR[0] + 0.04, FR[1], 0], h: 1.72, yaw: 0.08, pitch: 0.03 }, { at: T.chest2 - 0.25, dur: 1.6, c: [FR[0] + 0.26, FR[1] - 0.04, 0], h: 1.02, yaw: -0.1 }]);
  return (
    <>
      <Atelier t={t} view={cam}><Canvas3 t={t} look={look} wink={bump(t, T.demon + 0.08, 0.2)} /></Atelier>
      <Tag x={540} y={236} on={pop(t, T.canvas - 0.1)} size={56} bg="#F3E6CC">«Մղձավանջ», 1781</Tag>
      <Tag x={540} y={338} on={pop(t, T.canvas + 0.45)} size={36}>նկարազարդում՝ ըստ կտավի</Tag>
    </>
  );
};

// ================================================================ the switch
const Poof: React.FC<{ at: V3; k: number; r?: number; c?: string }> = ({ at, k, r = 0.5, c = "#D9CBE6" }) => k <= 0 || k >= 1 ? null : <Soft color={c} pts={Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, q = Math.sqrt(k); return { p: [at[0] + Math.cos(a) * r * q * (0.4 + 0.6 * random(`pf${i}`)), at[1] + 0.25 * q + Math.sin(a) * r * 0.7 * q * random(`pg${i}`), at[2] + 0.1 * Math.sin(i * 5)] as V3, r: r * (0.35 + 0.4 * q), a: 0.85 * (1 - k) }; })} />;
const NotASpirit: React.FC<ShotP> = ({ t, T }) => {
  const gone = t > T.no + 0.14, sh = smooth((t - T.sw.start - 0.1) / 0.3), pose = lie({ face: { smile: gone ? 0.1 : -0.4, brow: gone ? 0 : -0.4, worry: gone ? 0.1 : 0.55, blush: 0.4 } }), e = aimEyes(headOf([0, 0, 0], 0, pose), [0, 1.35, 0.1]);
  const g = gaze(t, [[0, e.yaw, e.pitch], [T.no + 0.4, 0.3, -0.2], [T.para + 0.1, -0.35, -0.3]]), wob = Math.sin(t * 9) * 0.05 * (gone ? 0 : 1), up = during(t, T.no + 0.2, T.para + 0.9, 0.2);
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.0, -0.22], h: 1.65, yaw: -0.8, pitch: 0.26 }, { at: T.sw.start, dur: 1.5, c: [0, 1.0, -0.2], h: 1.42, yaw: -0.66 }, { at: T.no + 0.2, dur: 2.2, c: [0.02, 0.86, -0.16], h: 1.5, yaw: -0.4, pitch: 0.34 }]);
  return (
    <Night view={cam} pane={[0.9, 1.5]} at={[0, 0.85, -0.2]}>
      <Room t={t} left={false} stand={false} />
      <Sleeper pose={pose} stone={1} eyes={{ ...g, open: 1 }} breath={gone ? 0.012 * Math.sin(t * 2.4) : -0.02} />
      {gone ? null : <Khip at={[0, 0.8, -0.04]} yaw={-0.6} s={0.82 * (1 + 0.25 * smooth((t - T.no) / 0.14))} tilt={wob} look={[0.3, 0.2]} brow={-1.2 * sh} grin={1 - 1.6 * sh} arms={[[-0.3, lerp(0.05, 0.3, sh), 0.16], [0.3, lerp(0.05, 0.3, sh), 0.16]]} />}
      <Poof at={[0, 1.08, -0.05]} k={(t - T.no - 0.1) / 0.75} />
      <Cat at={[0.12, onQuilt(pose, 0.12, 0.42) - 0.02, 0.42]} yaw={-0.4} t={t} s={1.05} eyes={up} up={up} look={-0.5 * up} />
    </Night>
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
const BULB: [number, number][] = [[0, 0.27], [0.06, 0.26], [0.105, 0.2], [0.112, 0.14], [0.085, 0.07], [0.05, 0.02], [0.046, 0], [0, 0]];
const Dial: React.FC<{ at: V3; r: number; min: number }> = ({ at, r, min }) => { const a = min * Math.PI * 2; return (
  <group position={at} scale={r}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#C2503A")} castShadow><cylinderGeometry args={[1.12, 1.12, 0.2, 60]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.98, 0.98, 0.2, 60]} /></mesh>
    {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.83 * Math.sin((i * Math.PI) / 6), 0.83 * Math.cos((i * Math.PI) / 6), 0.14]} size={i % 3 ? [0.045, 0.1, 0.02] : [0.08, 0.17, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay(INKY.dark)} shadow={false} />)}
    <Seg a={[0, 0, 0.17]} b={[0.45 * Math.sin(a / 12), 0.45 * Math.cos(a / 12), 0.17]} r={0.06} mat={clay(INKY.dark)} shadow={false} /><Seg a={[0, 0, 0.2]} b={[0.74 * Math.sin(a), 0.74 * Math.cos(a), 0.2]} r={0.042} mat={clay("#C2503A")} shadow={false} /><Ball at={[0, 0, 0.2]} r={0.075} mat={clay("#C2503A")} shadow={false} />
  </group>
); };
// ================================================================ the men in the house: a strong man in a teal vest, baked in a few poses, two draws each
const CREW = [{ skin: "#F0BE95", hair: "#2E2430", bald: false, beard: false }, { skin: "#D99F74", hair: "#5A3826", bald: true, beard: true }, { skin: "#F7CFA8", hair: "#C9803F", bald: false, beard: false }];
const SHORTS = "#24506B";
const barbell = (y: number, z: number, w = 0.86): Part[] => [{ g: CY(0.015, w, 10), c: "#C9CED6", at: [0, y, z], rot: [0, 0, Math.PI / 2] }, ...[-1, 1].flatMap((s): Part[] => [{ g: CY(0.12, 0.05, 20), c: "#3B3642", at: [s * (w / 2 - 0.03), y, z], rot: [0, 0, Math.PI / 2] }, { g: CY(0.085, 0.05, 20), c: "#5B5666", at: [s * (w / 2 - 0.08), y, z], rot: [0, 0, Math.PI / 2] }])];
const WIDEF: ToyPose["feet"] = [{ p: [-0.17, 0, 0] }, { p: [0.17, 0, 0] }];
const SEAT: ToyPose["feet"] = [{ p: [-0.13, 0, 0.7], pitch: -1.2 }, { p: [0.13, 0, 0.68], pitch: -1.2 }];
const crewPose = (k: string): { p: ToyPose; extra?: Part[] } => {
  const n = Number(k.slice(-1)) || 0;
  if (k.startsWith("run")) { const w = walk(n / 8, 1.0, 0.05, 0.22), a = Math.sin((n / 8) * Math.PI * 2 + 0.6); return { p: { ...w, lean: 0.16, arms: [{ swing: -0.95 * a, bend: 1.3, out: 0.2 }, { swing: 0.95 * a, bend: 1.3, out: 0.2 }] } }; }
  if (k.startsWith("lift")) { const u = [0, 0.35, 0.75, 1][n], y = lerp(1.18, 1.72, u), z = lerp(0.24, 0.05, u); return { p: { hip: lerp(-0.14, 0, u), feet: WIDEF, arms: [{ to: [-0.27, y, z], pole: [-1, -0.4, -0.2] }, { to: [0.27, y, z], pole: [1, -0.4, -0.2] }], head: { pitch: -0.12 } }, extra: barbell(y + 0.05, z + 0.02) }; }
  if (k.startsWith("pump")) { const u = n / 3, y = lerp(1.24, 0.72, u); return { p: { hip: -0.1 * u, lean: lerp(0.06, 0.55, u), feet: [{ p: [-0.12, 0, -0.12] }, { p: [0.12, 0, 0.14] }], arms: [{ to: [-0.1, y, 0.46], pole: [-1, -0.2, -0.2] }, { to: [0.1, y, 0.46], pole: [1, -0.2, -0.2] }] }, extra: [{ g: CY(0.018, 0.42, 10), c: "#8D5B3C", at: [0, y + 0.02, 0.5], rot: [0, 0, Math.PI / 2] }] }; }
  if (k === "up") return { p: { feet: WIDEF, arms: [{ to: [-0.36, 1.7, 0.08], pole: [-1, 0, -0.1] }, { to: [0.36, 1.7, 0.08], pole: [1, 0, -0.1] }], head: { pitch: -0.12 } } };
  if (k === "stretch") return { p: { lean: -0.1, side: 0.1, feet: WIDEF, arms: [{ to: [-0.3, 1.74, -0.02], pole: [-1, 0.2, 0] }, { to: [0.16, 1.52, 0.1], pole: [1, 0.6, 0] }], head: { pitch: -0.2, roll: 0.1 } } };
  if (k === "wave") return { p: { hip: -0.72, lean: -0.2, feet: SEAT, arms: [{ to: [-0.34, 0.2, 0.2], pole: [-1, 0.2, -0.4] }, { to: [0.44, 0.76, 0.28], pole: [1, -0.4, -0.2] }], head: { pitch: 0.26, roll: 0.2, yaw: -0.3 } } };
  return { p: { hip: -0.72, lean: -0.16, side: 0.04, feet: SEAT, arms: [{ to: [-0.33, 0.13, 0.2], pole: [-1, 0.2, -0.4] }, { to: [0.33, 0.13, 0.24], pole: [1, 0.2, -0.4] }], head: { pitch: 0.42, roll: 0.16 } } };
};
const TORSO: [number, number][] = [[0, -0.05], [0.12, -0.045], [0.15, 0.0], [0.16, 0.1], [0.18, 0.24], [0.215, 0.36], [0.2, 0.44], [0.13, 0.505], [0.066, 0.53], [0, 0.535]];
const crewBody = (who: number, k: string) => build(`sp-cb${who}|${k}`, () => {
  const { p, extra = [] } = crewPose(k), J = joints(p), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(J.M)), sk = CREW[who].skin;
  const body = once("sp-torso", () => new THREE.LatheGeometry(new THREE.SplineCurve(TORSO.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(26).map((q) => new THREE.Vector2(Math.max(0, q.x), q.y)), 26).scale(1, 1, 0.78));
  return [
    ...J.legs.flatMap((l): Part[] => [...limb(l.h, l.h.clone().lerp(l.mid, 0.7), 0.098, 0.088, SHORTS), ...limb(l.h.clone().lerp(l.mid, 0.7), l.mid, 0.074, 0.066, sk), ...limb(l.mid, l.end, 0.066, 0.05, sk), { g: BX(0.105, 0.075, 0.215, 0.036), c: "#FFFFFF", at: [l.end.x, l.end.y - 0.03, l.end.z + 0.045], rot: [l.pitch, 0, 0] }]),
    { g: body, c: ON, at: [0, J.hipY, 0], rot: [e.x, e.y, e.z] }, { g: RND(1, 18), c: SHORTS, at: [0, J.hipY - 0.01, 0], s: [0.168, 0.1, 0.13] }, ...[-1, 1].map((s): Part => ({ g: RND(1, 16), c: "#23AD9D", at: J.T(s * 0.085, 0.36, 0.085).toArray() as V3, s: [0.1, 0.085, 0.07], rot: [e.x, e.y, e.z] })),
    ...limb(J.T(0, 0.48, 0), J.T(0, 0.6, 0.01), 0.066, 0.06, sk),
    ...J.arms.flatMap((a): Part[] => [{ g: RND(0.1, 16), c: sk, at: a.sh.toArray() as V3 }, ...limb(a.sh, a.mid, 0.08, 0.062, sk), { g: RND(0.083, 16), c: sk, at: a.sh.clone().lerp(a.mid, 0.55).toArray() as V3 }, ...limb(a.mid, a.end, 0.066, 0.048, sk), { g: RND(0.06, 16), c: sk, at: a.end.clone().add(a.end.clone().sub(a.mid).normalize().multiplyScalar(0.04)).toArray() as V3 }]), ...extra,
  ];
});
type Mood = "sleep" | "happy" | "yawn" | "busy";
const crewHead = (who: number, mood: Mood) => build(`sp-ch${who}|${mood}`, () => {
  const { skin, hair, bald, beard } = CREW[who], ink = "#2B2530", arc = (r: number, w: number, a: number, up: boolean) => new THREE.TorusGeometry(r, w, 7, 16, a).rotateZ((up ? 1 : -1) * Math.PI / 2 - a / 2);
  const o: Part[] = [{ g: RND(0.2, 30), c: skin, s: [1, 1.05, 0.98] }, ...[-1, 1].map((s): Part => ({ g: RND(1, 14), c: skin, at: [s * 0.198, -0.01, 0], s: [0.03, 0.045, 0.036] })), { g: RND(1, 14), c: skin, at: [0, -0.02, 0.21], s: [0.032, 0.028, 0.03] }];
  if (!bald) o.push({ g: once("sp-chair", () => new THREE.SphereGeometry(1, 30, 16, 0, Math.PI * 2, 0, 1.4)), c: hair, at: [0, 0.006, -0.008], rot: [-0.42, 0, 0], s: [0.214, 0.224, 0.212] }, { g: RND(1, 16), c: hair, at: [0.05, 0.19, 0.07], s: [0.11, 0.05, 0.07], rot: [0, 0, -0.3] });
  if (beard) o.push({ g: RND(1, 20), c: hair, at: [0, -0.12, 0.06], s: [0.17, 0.12, 0.13] });
  for (const s of [-1, 1]) {
    o.push(...limb([s * 0.012, -0.062, 0.205], [s * 0.095, -0.052, 0.182], 0.024, 0.014, hair), ...limb([s * 0.095, -0.052, 0.182], [s * 0.128, -0.015, 0.16], 0.014, 0.005, hair));
    if (mood === "sleep" || mood === "yawn") o.push({ g: arc(0.034, 0.0085, 2.1, false), c: ink, at: [s * 0.078, 0.05, 0.188], rot: [-0.1, s * 0.38, 0] });
    else o.push({ g: RND(0.05, 18), c: "#FFFFFF", at: [s * 0.076, 0.045, 0.15] }, { g: RND(1, 14), c: "#17141C", at: [s * 0.073, 0.045, 0.197], s: [0.021, 0.023, 0.01] });
    o.push({ g: BX(0.08, 0.02, 0.018, 0.008), c: hair, at: [s * 0.082, mood === "sleep" ? 0.105 : 0.125, 0.182], rot: [-0.25, s * 0.4, s * (mood === "busy" ? 0.25 : -0.12)] }, { g: RND(1, 12), c: "#F2A08C", at: [s * 0.125, -0.02, 0.145], s: [0.034, 0.024, 0.02] });
  }
  if (mood === "yawn") o.push({ g: RND(1, 18), c: "#7A2230", at: [0, -0.115, 0.178], s: [0.045, 0.052, 0.024], rot: [0.42, 0, 0] });
  else if (mood === "sleep") o.push({ g: RND(1, 16), c: "#7A2230", at: [0.01, -0.108, 0.183], s: [0.026, 0.02, 0.014], rot: [0.42, 0, 0] });
  else if (mood === "happy") o.push({ g: RND(1, 18), c: "#7A2230", at: [0, -0.1, 0.176], s: [0.05, 0.03, 0.022], rot: [0.42, 0, 0] }, { g: BX(0.07, 0.016, 0.014, 0.004), c: "#FFFFFF", at: [0, -0.086, 0.193], rot: [0.4, 0, 0] });
  else o.push(...limb([-0.03, -0.1, 0.184], [0.03, -0.1, 0.184], 0.0085, 0.0085, ink));
  return o;
});
type ManP = { who?: number; pose: string; mood?: Mood; at: V3; yaw?: number; s: number; k?: number; hy?: number; hr?: number; puff?: number };
const Man: React.FC<ManP> = ({ who = 0, pose, mood = "busy", at, yaw = 0, s, k = 1, hy = 0, hr = 0, puff = 0 }) => {
  const P = once(`sp-cj${pose}`, () => crewPose(pose).p), J = once(`sp-cJ${pose}`, () => joints(P)), h = P.head ?? {}, m = painted(0.6, { tint: hexMix("#8794C8", "#FFFFFF", k) });
  return <group position={at} rotation={[0, yaw, 0]} scale={[s, s * (1 + puff), s]}><Built g={crewBody(who, pose)} mat={m} /><group position={[J.head.x, J.head.y, J.head.z]} rotation={[(h.pitch ?? 0) + 0.6 * puff, (h.yaw ?? 0) + hy, (h.roll ?? 0) + hr, "YXZ"]}><Built g={crewHead(who, mood)} mat={m} /></group></group>;
};

// ================================================================ the body as a house: the brain and the lamp of consciousness live in the head, two men at the bellows in the chest, the muscles in the arms, the belly and the legs
type RoomId = "armL" | "armR" | "belly" | "legL" | "legR";
const MUSCLES: RoomId[] = ["armL", "armR", "belly", "legL", "legR"];
type Box4 = [number, number, number, number];
const RM: Record<RoomId | "chest" | "head", Box4> = { armL: [-1.03, 1.2, -0.67, 1.88], armR: [0.67, 1.2, 1.03, 1.88], belly: [-0.47, 1.05, 0.47, 1.47], legL: [-0.52, 0.2, -0.1, 0.87], legR: [0.1, 0.2, 0.52, 0.87], chest: [-0.47, 1.58, 0.47, 2.04], head: [-0.56, 2.93, 0.56, 3.46] };
const DP = 0.46;
const rrect = <P extends THREE.Path>(P: P, [x0, y0, x1, y1]: Box4, r: number, rt = r): P => { P.moveTo(x0 + r, y0); P.lineTo(x1 - r, y0); P.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false); P.lineTo(x1, y1 - rt); P.absarc(x1 - rt, y1 - rt, rt, 0, Math.PI / 2, false); P.lineTo(x0 + rt, y1); P.absarc(x0 + rt, y1 - rt, rt, Math.PI / 2, Math.PI, false); P.lineTo(x0, y0 + r); P.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false); return P; };
const slab = (o: THREE.Shape, holes: [Box4, number, number?][]) => { for (const [b, r, rt] of holes) o.holes.push(rrect(new THREE.Path(), b, r, rt)); return new THREE.ExtrudeGeometry(o, { depth: DP - 0.05, bevelEnabled: true, bevelSize: 0.025, bevelOffset: -0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, 0.025); };
const HEADC: [number, number] = [0, 2.87];
const clothGeo = () => build("sp-hcloth", () => {
  const w = "#FFFFFF", o: Part[] = [{ g: slab(rrect(new THREE.Shape(), [-0.57, 0.96, 0.57, 2.13], 0.17), [[RM.chest, 0.05], [RM.belly, 0.05]]), c: w }];
  for (const s of [-1, 1]) o.push({ g: slab(rrect(new THREE.Shape(), s < 0 ? [-1.12, 1.08, -0.59, 2.06] : [0.59, 1.08, 1.12, 2.06], 0.15, 0.22), [[s < 0 ? RM.armL : RM.armR, 0.05]]), c: w }, { g: slab(rrect(new THREE.Shape(), s < 0 ? [-0.6, 0.08, -0.03, 0.99] : [0.03, 0.08, 0.6, 0.99], 0.09), [[s < 0 ? RM.legL : RM.legR, 0.05]]), c: w }, { g: BX(0.5, 0.08, DP + 0.05, 0.035), c: "#E4F3F0", at: [s * 0.855, 1.1, DP / 2] }, { g: BX(0.55, 0.08, DP + 0.05, 0.035), c: "#E4F3F0", at: [s * 0.315, 0.11, DP / 2] });
  o.push({ g: new THREE.TorusGeometry(0.2, 0.065, 12, 34), c: "#E4F3F0", at: [0, 2.12, DP / 2], rot: [Math.PI / 2, 0, 0], s: [1.15, 1, 1] });
  return o;
});
const skinGeo = () => build("sp-hskin", () => {
  const c = GIRL.skin!, e = new THREE.Shape(); e.absellipse(HEADC[0], HEADC[1], 0.76, 0.74, 0, Math.PI * 2, false, 0);
  const o: Part[] = [{ g: slab(e, [[RM.head, 0.05, 0.28]]), c }, { g: CY(0.17, 0.2, 26), c, at: [0, 2.16, DP / 2] }, { g: RND(1, 18), c, at: [0, 2.5, DP + 0.03], s: [0.065, 0.055, 0.06] }];
  for (const s of [-1, 1]) o.push({ g: RND(1, 22), c, at: [s * 0.855, 0.98, DP / 2], s: [0.15, 0.13, 0.17] }, { g: RND(1, 14), c, at: [s * 0.74, 0.99, DP / 2 + 0.12], s: [0.05, 0.08, 0.05] }, { g: RND(1, 16), c: "#F09A96", at: [s * 0.4, 2.47, DP - 0.005], s: [0.1, 0.065, 0.02] }, { g: BX(0.3, 0.13, 0.62, 0.06), c: "#E8708A", at: [s * 0.32, 0.02, DP / 2 + 0.12] }, { g: RND(1, 16), c: "#FFF3E2", at: [s * 0.32, 0.09, DP / 2 + 0.3], s: [0.13, 0.08, 0.1] });
  return o;
});
const hairGeo = () => build("sp-hhair", () => {
  const h = GIRL.hair!, o: Part[] = [{ g: new THREE.TorusGeometry(0.76, 0.12, 14, 60, Math.PI * 1.06).rotateZ(-Math.PI * 0.03), c: h, at: [0, HEADC[1], DP / 2], s: [1, 0.99, 2.2] }];
  for (const s of [-1, 1]) o.push(...limb([s * 0.77, 2.88, 0.2], [s * 0.74, 2.3, 0.2], 0.15, 0.17, h), ...limb([s * 0.72, 2.92, 0.36], [s * 0.67, 2.32, 0.38], 0.1, 0.12, h));
  // a fringe of curls between the room and the eyes, a bow
  for (let i = 0; i < 9; i++) o.push({ g: RND(1, 16), c: h, at: [-0.6 + 0.15 * i, 2.888 - 0.02 * Math.abs(i - 4) * 0.5, DP - 0.005], s: [0.092, 0.062 + 0.008 * (i % 2), 0.055], rot: [0, 0, -0.12 * (i - 4)] });
  for (const s of [-1, 1]) o.push({ g: RND(1, 18), c: "#E8708A", at: [0.62 + s * 0.11, 3.5, DP / 2 + 0.1], s: [0.12, 0.085, 0.06], rot: [0, 0, -0.6 + s * 0.3] }); o.push({ g: SP(0.05), c: "#C9506E", at: [0.62, 3.5, DP / 2 + 0.14] });
  return o;
});
// what stands in the rooms: a treadmill for each leg, a bench and weights in the belly, a rack in the arms
const gearGeo = (id: RoomId | "head") => build(`sp-hgear${id}`, () => {
  const [x0, y0, x1] = RM[id], x = (x0 + x1) / 2, o: Part[] = [{ g: BX(x1 - x0 + 0.02, 0.02, DP - 0.06), c: "#C98F5E", at: [x, y0 + 0.002, DP / 2 - 0.01] }];
  if (id === "legL" || id === "legR") o.push({ g: BX(0.36, 0.045, 0.26, 0.02), c: "#3B3642", at: [x, y0 + 0.035, 0.2] }, { g: CY(0.008, 0.26, 8), c: "#C9CED6", at: [x + 0.17, y0 + 0.17, 0.09] }, { g: BX(0.06, 0.05, 0.12, 0.012), c: "#E8708A", at: [x + 0.165, y0 + 0.31, 0.1] });
  if (id === "belly") o.push({ g: BX(0.02, 0.2, 0.02), c: "#8D5B3C", at: [0, y0 + 0.1, 0.08] }, ...[-0.09, 0.09].map((d): Part => ({ g: SP(0.045), c: "#5B5666", at: [d, y0 + 0.05, 0.12] })));
  if (id === "armL" || id === "armR") o.push(...[0.1, 0.16].map((r, i): Part => ({ g: new THREE.TorusGeometry(0.05, 0.012, 8, 20), c: i ? "#E8708A" : BRASS, at: [x - 0.08 + 0.16 * i, y0 + 0.56, 0.05], rot: [0, 0, r] })));
  if (id === "head") { o.push({ g: BX(0.24, 0.025, 0.2, 0.008), c: "#8D5B3C", at: [-0.34, y0 + 0.17, 0.16] }, ...[-0.43, -0.25].map((d): Part => ({ g: CY(0.01, 0.17, 8), c: "#74492F", at: [d, y0 + 0.085, 0.16] }))); let q = -0.44; for (let i = 0; i < 6; i++) { o.push({ g: BX(0.028, 0.1 + 0.02 * (i % 3), 0.08), c: ["#C9654B", "#5F93AE", "#8DAA74", "#E0B565", "#7E6BA6", "#EDE3D0"][i], at: [q, y0 + 0.235 + 0.01 * (i % 3), 0.12] }); q += 0.033; } }
  return o;
});
const WIRES: [string, RoomId, V3[]][] = ([["armL", [[0.5, 2.9], [0.55, 2.55], [0.3, 2.2], [0, 2.09], [-0.5, 2.08], [-0.85, 1.98]]], ["armR", [[0.5, 2.9], [0.57, 2.55], [0.42, 2.2], [0.62, 2.02], [0.85, 1.98]]], ["belly", [[0.5, 2.9], [0.55, 2.5], [0.3, 2.18], [0.52, 1.95], [0.52, 1.6], [0.3, 1.52]]], ["legL", [[0.5, 2.9], [0.55, 2.5], [0.3, 2.18], [0.525, 1.9], [0.525, 1.15], [0.2, 1.0], [-0.31, 0.94]]], ["legR", [[0.5, 2.9], [0.55, 2.5], [0.3, 2.18], [0.53, 1.9], [0.53, 1.15], [0.31, 0.94]]]] as [RoomId, [number, number][]][]).map(([id, p]) => [`sp-wire${id}`, id, p.map(([x, y]) => [x, y, DP + 0.012] as V3)]);
const pane = (k: number, warm = "#FFE0A0") => clay(hexMix("#28325A", warm, k), { rough: 0.9, emissive: warm === "#FFE0A0" ? "#FFBE62" : "#FFC93C", glow: r10(0.45 * k) });
type Act = { pose: string; mood: Mood; hr?: number };
const asleep = (): Act => ({ pose: "slump", mood: "sleep" });
// what the men do while their light is on: run with the dream, lift, or cheer
const atWork = (t: number, ph: number) => (id: RoomId, i: number): Act => id === "legL" || id === "legR" ? { pose: `run${((Math.floor(ph * 8 + (id === "legR" ? 4 : 0)) % 8) + 8) % 8}`, mood: "busy" } : { pose: `lift${swing(t + 0.33 * i + (id === "armR" ? 0.45 : 0), 4, 0.75)}`, mood: "busy" };
type HouseP = { t: number; k: (id: RoomId) => number; act: (id: RoomId, i: number) => Act; lamp: number; lever: number; brain?: BrainPose; cap?: boolean; eyes: EyesP; smile?: number; pull?: boolean; bell?: number };
const House: React.FC<HouseP> = ({ t, k, act, lamp, lever, brain = {}, cap = true, eyes, smile = 1, bell = 0 }) => {
  const br = 0.5 - 0.5 * Math.cos(t * 2.4), pump = Math.round(3 * br), on = MUSCLES.reduce((a, m) => a + k(m), 0) / 5, cloth = painted(0.85, { tint: hexMix(STONE, ON, on) });
  const who: Record<RoomId, number[]> = { armL: [0], armR: [2], belly: [1, 0], legL: [2], legR: [1] };
  return (
    <group>
      <Built g={clothGeo()} mat={cloth} /><Built g={skinGeo()} mat={painted(0.55)} /><Built g={hairGeo()} mat={painted(0.75)} />
      {([...MUSCLES, "chest", "head"] as (RoomId | "chest" | "head")[]).map((id) => { const [x0, y0, x1, y1] = RM[id], q = id === "chest" ? 0.9 : id === "head" ? 0.35 + 0.65 * lamp : k(id); return <RBox key={id} at={[(x0 + x1) / 2, (y0 + y1) / 2, 0.012]} size={[x1 - x0 + 0.05, y1 - y0 + 0.05, 0.03]} r={0.005} mat={pane(q, id === "head" ? "#FFD977" : undefined)} />; })}
      {MUSCLES.map((id) => { const [x0, y0, x1] = RM[id], q = k(id), x = (x0 + x1) / 2, men = who[id], leg = id === "legL" || id === "legR"; return (
        <group key={id}>
          <Built g={gearGeo(id)} mat={painted(0.8, { tint: hexMix("#8794C8", "#FFFFFF", q) })} />
          {men.map((w, i) => { const A = act(id, i), sit = A.pose === "slump" || A.pose === "wave", px = men.length > 1 ? x + (i ? 0.24 : -0.24) : sit ? x - 0.06 : x; return <Man key={i} who={w} pose={A.pose} mood={A.mood} k={q} s={id === "belly" ? 0.225 : 0.315} at={[px, y0 + (leg ? (sit ? 0.062 : 0.06) : 0.014), sit ? 0.14 : 0.21]} yaw={sit ? (i || id === "legR" || id === "armR" ? -0.45 : 0.45) : A.pose.startsWith("run") ? 1.0 : 0} hr={A.hr} puff={sit ? 0.025 * Math.sin(t * 2.3 + w * 1.4 + x * 3) : 0} />; })}
          {bell > 0.02 && leg ? <group position={[x + 0.02, RM[id][3] - 0.01, 0.3]} rotation={[0, 0, 0.55 * bell * Math.sin(t * 19 + x)]}><Seg a={[0, 0, 0]} b={[0, -0.09, 0]} r={0.006} mat={clay("#FFF3E2")} /><Lathe at={[0, -0.18, 0]} name="sp-bell2" pts={[[0.062, 0], [0.05, 0.02], [0.042, 0.06], [0.025, 0.085], [0, 0.092]]} mat={metal(BRASS)} /><Ball at={[0.012, -0.185, 0]} r={0.014} mat={metal(BRASS)} /></group> : null}
        </group>
      ); })}
      {/* the night shift: two at the bellows */}
      <group position={[0, RM.chest[1], 0.2]}>
        <RBox at={[0, 0.02, 0]} size={[0.26, 0.03, 0.24]} r={0.01} mat={clay("#8D5B3C")} />{[0, 1, 2, 3].map((i) => <Ball key={i} at={[0, 0.045 + (i + 0.5) * (lerp(0.27, 0.13, br) / 4), 0]} r={[0.115 + 0.012 * br, lerp(0.045, 0.024, br), 0.105]} mat={clay(i % 2 ? "#C9553F" : "#E07A5F", { rough: 0.8 })} />)}<RBox at={[0, 0.05 + lerp(0.27, 0.13, br), 0]} size={[0.3, 0.025, 0.2]} r={0.01} mat={clay("#8D5B3C")} />
        <Seg a={[0, 0.36, -0.12]} b={[0, 0.5, -0.12]} r={0.035} mat={clay("#BFE8E1")} />
        <Man who={2} pose={`pump${pump}`} at={[-0.27, 0.005, 0]} yaw={Math.PI / 2 - 0.25} s={0.235} /><Man who={0} pose={`pump${pump}`} at={[0.27, 0.005, 0]} yaw={-Math.PI / 2 + 0.25} s={0.235} />
      </group>
      {/* the head: brain, switch, lamp */}
      <Built g={gearGeo("head")} />
      <group position={[-0.31, RM.head[3] - 0.005, 0.27]}><Seg a={[0, 0, 0]} b={[0, -0.09, 0]} r={0.008} mat={clay("#3B3642")} /><group position={[0, -0.075, 0]} rotation={[Math.PI, 0, 0]} scale={0.62}><Seg a={[0, -0.02, 0]} b={[0, 0.03, 0]} r={0.05} mat={metal("#B9C0C9")} /><Lathe at={[0, 0.04, 0]} name="sp-bulb" pts={BULB} mat={clay(hexMix("#8FA0BE", "#FFE27A", lamp), { emissive: AWAKE, glow: r10(1.5 * lamp), rough: 0.2, coat: 0.6 })} shadow={false} /></group></group>
      {lamp > 0.05 ? <Soft color="#FFE58A" pts={[{ p: [-0.31, 3.27, 0.45], r: 0.42, a: 0.75 * lamp }]} /> : null}
      <SwitchBox at={[0.4, 3.2, 0.13]} k={lever} s={0.52} />
      <BrainToy at={[0.03, RM.head[1] + 0.012, 0.27]} scale={0.4} pose={brain}>{cap ? <NightCap /> : null}</BrainToy>
      {/* the face: two windows that are never quite dark */}
      <group visible={(eyes.open ?? 1) >= 0.3} position={[0, 2.62 - EYE.y * 2.35, DP - 0.045 - EYE.z * 2.35]} scale={2.35}><Eyes skin={GIRL.skin} iris={IRIS} {...eyes} /></group>
      {(eyes.open ?? 1) < 0.3 ? [-1, 1].map((s) => <group key={s} position={[s * 0.2 + 0.02 * (eyes.yaw ?? 0), 2.6, DP + 0.004]}><Tube name="sp-hlash" pts={[[-0.13, 0.03, 0], [-0.075, -0.022, 0.012], [0, -0.042, 0.016], [0.075, -0.022, 0.012], [0.13, 0.03, 0]]} r={0.015} mat={gloss("#2B2530")} shadow={false} />{[-0.1, 0, 0.1].map((x) => <Seg key={x} a={[x, -0.04 + 3 * x * x, 0.012]} b={[x * 1.25, -0.08 + 3 * x * x, 0.014]} r={0.008} mat={gloss("#2B2530")} shadow={false} />)}</group>) : null}
      {[-1, 1].map((s) => <Seg key={s} a={[s * 0.12, 2.785, DP + 0.02]} b={[s * 0.27, 2.775, DP + 0.02]} r={0.015} mat={clay(GIRL.hair!, { rough: 0.8 })} shadow={false} />)}
      {smile > 0 ? <Tube name="sp-hsmile" pts={[[-0.13, 2.345, DP], [-0.07, 2.305, DP + 0.012], [0, 2.292, DP + 0.016], [0.07, 2.305, DP + 0.012], [0.13, 2.345, DP]]} r={0.016} mat={gloss("#2B2530")} shadow={false} /> : <Tube name="sp-hflat" pts={[[-0.1, 2.3, DP], [-0.03, 2.318, DP + 0.012], [0.03, 2.318, DP + 0.012], [0.1, 2.3, DP]]} r={0.016} mat={gloss("#2B2530")} shadow={false} />}
      {WIRES.map(([n, id, p]) => <Tube key={n} name={n} pts={p} r={0.011} mat={clay(hexMix("#6D7690", "#46E0C8", k(id)), { emissive: "#2BE0C4", glow: r10(0.7 * k(id)) })} shadow={false} />)}
    </group>
  );
};
// where the house stands: a garden on a hill, neighbours, the night sky or the dawn
const NIGHTSKY: SkyC = ["#4A5AA0", "#26326E", "#141A44"], DAWNSKY: SkyC = ["#FFD39A", "#FFB59E", "#8FC0EA"];
const gardenGeo = () => build("sp-garden", () => {
  const p: Part[] = [{ g: RND(1, 40), c: "#7DB36A", at: [0, -3.05, -1.2], s: [8, 3.02, 5] }, { g: RND(1, 30), c: "#6BA35E", at: [-3.6, -1.6, -5], s: [4.4, 2.6, 2] }, { g: RND(1, 30), c: "#74AC64", at: [3.8, -1.7, -5.4], s: [4.6, 2.9, 2] }];
  for (const [x, z, s] of [[-1.75, -0.6, 1], [1.9, -0.9, 1.15], [2.6, -2.2, 0.9], [-2.7, -2.0, 1.1]]) p.push({ g: CY(0.06, 0.7, 10, 0.045), c: "#8A5F3F", at: [x, 0.25, z], s: [s, s, s] }, ...([[0, 0.95, 0, 0.42], [0.25, 0.75, 0.1, 0.28], [-0.26, 0.78, 0.05, 0.3], [0.05, 1.3, 0, 0.28]] as [number, number, number, number][]).map(([a, b, c, r]): Part => ({ g: RND(1, 18), c: r > 0.4 ? "#5E9A58" : "#6FAE62", at: [x + a * s, b * s, z + c * s], s: [r * s, r * s, r * s] })));
  for (const [x, z, c, r] of [[-2.55, -3.3, "#E6AE9E", "#B8584A"], [2.2, -3.6, "#F0D6A8", "#7E5A8E"], [3.3, -3.0, "#BFD6DC", "#B8584A"], [-3.5, -3.1, "#EBBBA8", "#6A7FA8"]] as [number, number, string, string][]) p.push({ g: BX(0.8, 0.75, 0.6, 0.02), c, at: [x, 0.55, z] }, { g: CY(0.68, 0.46, 4, 0.02), c: r, at: [x, 1.14, z], rot: [0, Math.PI / 4, 0] });
  // a fence and flowers in front, stepping stones
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) p.push({ g: BX(0.075, 0.42, 0.03, 0.012), c: "#F4EFE6", at: [s * (0.86 + 0.19 * i), 0.14, 0.95] }, { g: CY(0.052, 0.06, 4, 0.004), c: "#F4EFE6", at: [s * (0.86 + 0.19 * i), 0.38, 0.95], rot: [0, Math.PI / 4, 0] }); for (const y of [0.08, 0.24]) p.push({ g: BX(0.95, 0.04, 0.02), c: "#E4DCCB", at: [s * 1.24, y, 0.93] }); }
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = s * (0.75 + 1.1 * random(`fx${i}`)), z = 0.35 + 0.5 * random(`fz${i}`); p.push({ g: CY(0.01, 0.16, 6), c: "#4E8A4C", at: [x, 0.02, z] }, { g: SP(0.042), c: ["#F0708A", "#FFD45E", "#FFFFFF", "#C58BE0"][i % 4], at: [x, 0.12, z] }); }
  for (let i = 0; i < 4; i++) p.push({ g: CY(0.2, 0.03, 20), c: "#D9CDB8", at: [0.05 * Math.sin(i * 2), -0.05 - 0.05 * i, 0.9 + 0.42 * i], s: [1.2, 1, 0.8] });
  return p;
});
const litGeo = () => build("sp-gardenlit", () => ([[-2.55, -3.3], [2.2, -3.6], [3.3, -3.0], [-3.5, -3.1]] as [number, number][]).flatMap(([x, z], i): Part[] => [{ g: BX(0.16, 0.2, 0.02), c: "#FFFFFF", at: [x - 0.18, 0.62, z + 0.31] }, ...(i % 2 ? [] : [{ g: BX(0.16, 0.2, 0.02), c: "#FFFFFF", at: [x + 0.18, 0.62, z + 0.31] as V3 }])]));
const SKYSTARS = Array.from({ length: 90 }, (_, i) => ({ p: [-7 + 14 * random(`gx${i}`), 1.6 + 7.4 * random(`gy${i}`), -9 - 0.5 * random(`gz${i}`)] as V3, r: 0.012 + 0.018 * random(`gr${i}`) ** 2 }));
const HouseStage: React.FC<StudioProps & { dawn?: number; t: number }> = ({ dawn = 0, t, children, ...p }) => (
  <>
    <Studio floor={false} bg="#141A44" light={lerp(1.35, 2.6, dawn)} ambient={lerp(0.62, 1.0, dawn)} shade={0.75} keyColor={hexMix("#C7D6FF", "#FFE2B4", dawn)} keyDir={[-3.4, 5.2, 6.2]} at={[0, 1.7, 0.2]} area={3} {...p}>
      <Sky c={NIGHTSKY} to={DAWNSKY} k={dawn} /><Built g={gardenGeo()} mat={painted(0.9, { tint: hexMix("#7C93C8", "#FFFFFF", dawn) })} /><Built g={litGeo()} mat={painted(0.8, { tint: "#FFD98A", emissive: "#FFC45A", glow: r10(0.9 * (1 - dawn)) })} shadow={false} />
      {dawn < 0.95 ? <><Swarm shadow={false} max={90} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={SKYSTARS.map((s, i) => ({ p: s.p, r: s.r * (1 - dawn) * (0.75 + 0.35 * Math.sin(t * 2 + i)) }))} /><group position={[-2.3, lerp(5.2, 7, dawn), -8]}><Ball at={[0, 0, 0]} r={[0.62, 0.62, 0.1]} mat={clay("#FFF6D6", { emissive: "#FFF0C0", glow: 0.8 })} shadow={false} /><Ball at={[-0.2, 0.15, 0.08]} r={[0.14, 0.14, 0.03]} mat={clay("#EBDDB0", { emissive: "#EBDDB0", glow: 0.5 })} shadow={false} /><Ball at={[0.18, -0.2, 0.08]} r={[0.19, 0.19, 0.03]} mat={clay("#EBDDB0", { emissive: "#EBDDB0", glow: 0.5 })} shadow={false} /></group></> : null}
      {dawn > 0.02 ? <><Ball at={[2.1, lerp(-1.5, 3.6, dawn), -7.5]} r={[0.62, 0.62, 0.1]} mat={clay("#FFE27A", { emissive: "#FFD24D", glow: 1.0 })} shadow={false} /><Soft color="#FFE9A8" pts={[{ p: [2.1, lerp(-1.5, 3.6, dawn), -7.4], r: 2.4, a: 0.7 * dawn }]} /></> : null}
      {children}
    </Studio>
    <Grade night={0.75 * (1 - dawn)} />
  </>
);

const zz = (id: RoomId | "bL" | "bR"): V3 => id === "bL" ? [-0.16, 1.4, 0.5] : id === "bR" ? [0.3, 1.4, 0.5] : [(RM[id as RoomId][0] + RM[id as RoomId][2]) / 2 + 0.05, RM[id as RoomId][1] + 0.42, 0.5];
const RoomZs: React.FC<{ view: View; t: number; on: number; s?: number }> = ({ view, t, on, s = 0.62 }) => <>{(["armL", "armR", "bL", "bR", "legL", "legR"] as const).map((id, i) => <Zs key={id} p={zz(id)} view={view} t={t * 0.8 + 0.61 * i} on={on} s={s} f={0.62} />)}</>;
// everything begins with one switch: the whole house with its lights on, then the room in the head
const OneSwitch: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.66, 0.2], h: 4.5, yaw: -0.3, pitch: 0.03 }, { at: T.all - 0.2, dur: 1.35, c: [0, 1.7, 0.2], h: 4.1, yaw: -0.12 }, { at: T.one - 0.75, dur: 1.0, c: [0.06, 3.1, 0.2], h: 1.42, yaw: 0.05, pitch: 0.04 }, { at: T.one + 0.3, dur: 1.5, c: [0.1, 3.12, 0.2], h: 1.26, yaw: 0.12 }]);
  const look = t > T.one - 0.3 ? 0.9 : 0;
  return (
    <HouseStage view={cam} t={t}>
      <House t={t} k={() => 1} act={atWork(t, 0.9 * t)} lamp={0} lever={1} eyes={{ open: 0, yaw: 0.2 * Math.sin(t * 2) }} brain={{ arms: [[-0.46, -0.12, 0.12], [lerp(0.5, 0.66, smooth((t - T.one + 0.1) / 0.3)), lerp(-0.12, 0.24, smooth((t - T.one + 0.1) / 0.3)), 0.12]], face: { eyes: 1, smile: 0.8, look: [look, 0.1], brow: 0.3 } }} />
    </HouseStage>
  );
};
// ---------------------------------------------------------------- the dream: she plays football on a cloud, the khipilik keeps the goal, sheep watch
const cloudGeo = () => build("sp-isle", () => {
  const p: Part[] = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = 0.3 + 0.16 * random(`cl${i}`); p.push({ g: RND(1, 18), c: i % 3 ? "#FFFFFF" : "#F1E6FF", at: [2.1 * Math.cos(a), -0.24 - 0.08 * random(`cm${i}`), 0.95 * Math.sin(a)], s: [r * 1.25, r, r] }); }
  p.push({ g: RND(1, 30), c: "#F6EEFF", at: [0, -0.42, 0], s: [2.0, 0.42, 0.95] }, { g: CY(1, 0.1, 60), c: "#7CC46A", at: [0, -0.045, 0], s: [2.12, 1, 0.98] });
  return p;
});
const sheepGeo = () => build("sp-sheep", () => { const p: Part[] = [{ g: RND(1, 16), c: "#FFFFFF", at: [0, 0.3, 0], s: [0.17, 0.16, 0.15] }, { g: RND(1, 16), c: "#4A3F52", at: [0, 0.44, 0.1], s: [0.075, 0.095, 0.08] }, { g: RND(0.075, 12), c: "#FFFFFF", at: [0, 0.54, 0.07] }]; for (let i = 0; i < 12; i++) { const a = i * 2.4, y = 0.2 + 0.02 * i; p.push({ g: RND(0.075, 12), c: "#FFFFFF", at: [0.15 * Math.cos(a), y, 0.13 * Math.sin(a)] }); } for (const s of [-1, 1]) p.push({ g: RND(1, 10), c: "#4A3F52", at: [s * 0.095, 0.46, 0.08], s: [0.05, 0.022, 0.03], rot: [0, 0, -s * 0.4] }, { g: SP(0.02), c: "#FFFFFF", at: [s * 0.03, 0.46, 0.172] }, { g: SP(0.011), c: "#17141C", at: [s * 0.03, 0.46, 0.188] }, { g: CY(0.024, 0.18, 8), c: "#4A3F52", at: [s * 0.08, 0.09, 0.03] }); return p; });
const VM = () => painted(0.75);
const DreamPitch: React.FC<{ t: number; ph: number; kick?: number; shot?: number; goal?: number }> = ({ t, ph, kick = 0, shot = 0, goal = 0 }) => {
  const w = walk(ph, 1.0, 0.05, 0.22), a = Math.sin(ph * Math.PI * 2 + 0.6), won = shot > 0.98, hop = 0.12 * Math.abs(Math.sin(t * 7)), d = ph * 0.95, dive = smooth(shot * 1.25);
  const pose: ToyPose = won ? { hip: hop, feet: [{ p: [-0.12, hop, 0] }, { p: [0.12, hop, 0] }], arms: [{ to: [-0.34, 1.72 + hop, 0.05], pole: [-1, 0, 0] }, { to: [0.34, 1.72 + hop, 0.05], pole: [1, 0, 0] }], head: { yaw: -0.7 }, face: { smile: 1, brow: 0.7 } }
    : kick > 0.02 ? { lean: -0.24 * kick, hip: -0.04, feet: [{ p: [-0.08, 0, 0] }, { p: [0.08, 0.1 + 0.42 * kick, -0.35 + 0.95 * kick], pitch: -0.6 * kick }], arms: [{ swing: 0.9, bend: 0.5, out: 0.4 }, { swing: -0.9, bend: 0.5, out: 0.4 }], head: { yaw: -0.3 }, face: { smile: 0.8, brow: 0.5 } }
      : { ...w, lean: 0.18, arms: [{ swing: -0.9 * a, bend: 1.2, out: 0.2 }, { swing: 0.9 * a, bend: 1.2, out: 0.2 }], head: { yaw: -0.8, pitch: -0.06 }, face: { smile: 1, brow: 0.2 } };
  const gx = 1.62 + 1.2 * (1 - goal), ball: V3 = [lerp(0.42 + 0.14 * Math.sin(ph * 12.5), gx + 0.12, shot), 0.1 + 0.62 * Math.sin((Math.PI * shot) / 1.6), lerp(0.24, -0.12, shot)];
  return (
    <group>
      <Built g={cloudGeo()} mat={painted(0.9, { emissive: "#B7A6E8", glow: 0.18 })} />
      <Copies geo={BX(0.34, 0.012, 1.5)} mat={clay("#8FD37A", { rough: 0.95 })} shadow={false} items={Array.from({ length: 5 }, (_, i) => { const x = (frac(i / 5 - d / 3.4) - 0.5) * 3.4; return { p: [x, 0.004, 0] as V3, s: [1, 1, Math.sqrt(Math.max(0.05, 1 - (x / 2.12) ** 2))] as V3 }; })} />
      <Copies geo={sheepGeo()} mat={VM()} items={Array.from({ length: 9 }, (_, i) => ({ p: [-1.6 + 0.4 * i, 0.02 + (won ? 0.2 : 0.05) * Math.abs(Math.sin(t * (won ? 8 : 4) + i * 1.3)), -0.62 + 0.13 * Math.abs(i - 4) * 0.4] as V3, s: 0.95, yaw: 0.3 * Math.sin(i) }))} />
      {goal > 0.02 ? <group position={[gx, 0, -0.12]} scale={goal}>{[-0.52, 0.52].map((z) => <Seg key={z} a={[0, 0, z]} b={[0, 0.98, z]} r={0.03} mat={clay("#FFFFFF")} />)}<Seg a={[0, 0.98, -0.52]} b={[0, 0.98, 0.52]} r={0.03} mat={clay("#FFFFFF")} />{[-0.26, 0, 0.26].map((z) => <Seg key={z} a={[0, 0.98, z]} b={[0.34, 0, z]} r={0.007} mat={clay("#FFFFFF")} shadow={false} />)}{[0.25, 0.5, 0.75].map((y) => <Seg key={y} a={[0.34 * (1 - y), y, -0.52]} b={[0.34 * (1 - y), y, 0.52]} r={0.007} mat={clay("#FFFFFF")} shadow={false} />)}
        <Khip at={[-0.12, 0.02 + 0.36 * Math.sin(Math.PI * Math.min(1, dive)), lerp(0.06, 0.34, dive)]} yaw={-1.1} s={0.95} tilt={-0.9 * dive} look={[-0.5, 0]} grin={won ? -0.7 : 0.6} brow={won ? -1 : 0.3} arms={[[-0.34, 0.5, 0.12], [0.34, 0.5 + 0.1 * dive, 0.12]]} /></group> : null}
      <EyePerson at={[-0.1, 0, 0.1]} yaw={1.25} look={{ ...GIRL, shoes: "#FFFFFF" }} pose={pose} eyes={{ iris: IRIS, yaw: -0.2 }} onHead={<Fringe />} />
      <group position={ball} rotation={[0, 0, -t * 7 * (won ? 0 : 1)]}><Ball at={[0, 0, 0]} r={0.1} mat={clay("#FFFFFF")} />{[0, 1.26, 2.5, 3.8, 5.0].map((q) => <Ball key={q} at={[0.076 * Math.cos(q), 0.076 * Math.sin(q), 0.055]} r={0.028} mat={clay("#2B2530")} shadow={false} />)}<Ball at={[0, 0, 0.082]} r={0.026} mat={clay("#2B2530")} shadow={false} /></group>
    </group>
  );
};
const DREAMSKY: SkyC = ["#FFC4D2", "#B79AE8", "#5A4FB0"];
const PuffRow: React.FC<{ d: number; y: number; z: number; n: number; s: number; c: string; seed: string }> = ({ d, y, z, n, s, c, seed }) => <Copies geo={once("sp-puffc", () => build("sp-puffcloud", () => ([[0, 0, 0, 0.5], [0.45, -0.06, 0.05, 0.36], [-0.48, -0.08, 0, 0.38], [0.15, 0.2, 0, 0.34], [-0.2, 0.16, 0.05, 0.3], [0.82, -0.14, 0, 0.22], [-0.82, -0.15, 0, 0.22]] as [number, number, number, number][]).map(([x, q, w, r]): Part => ({ g: RND(1, 18), c: "#FFFFFF", at: [x, q, w], s: [r, r * 0.8, r * 0.7] }))))} mat={painted(0.95, { tint: c, emissive: c, glow: 0.2 })} shadow={false} items={Array.from({ length: n }, (_, i) => ({ p: [(frac(i / n - d + 0.3 * random(`${seed}${i}`)) - 0.5) * 9, y + 0.7 * (random(`${seed}y${i}`) - 0.5), z] as V3, s: s * (0.7 + 0.6 * random(`${seed}s${i}`)) }))} />;
const DreamRun: React.FC<ShotP> = ({ t, T }) => {
  const ph = (t - T.dream) * 1.35 + 9, cam = shotAt(t, [{ at: 0, c: [-0.15, 0.95, 0.1], h: 2.9, yaw: 0.42, pitch: 0.1 }, { at: T.rem - 0.15, dur: 2.9, c: [0.05, 0.98, 0.1], h: 2.35, yaw: -0.12, pitch: 0.13 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={3} floor={false} bg="#5A4FB0" light={2.5} ambient={0.92} shade={0.6} keyColor="#FFE8F2" keyDir={[-2.4, 5, 5]}>
        <Sky c={DREAMSKY} />
        <group position={[-1.7, 3.1, -7]}><Ball at={[0, 0, 0]} r={[1.05, 1.05, 0.2]} mat={clay("#FFF6D6", { emissive: "#FFF0C0", glow: 0.7 })} shadow={false} />{[[-0.35, 0.3, 0.2], [0.32, -0.12, 0.26], [-0.12, -0.5, 0.16]].map(([x, y, q], i) => <Ball key={i} at={[x, y, 0.18]} r={[q, q, 0.04]} mat={clay("#EBDDB0", { emissive: "#EBDDB0", glow: 0.45 })} shadow={false} />)}</group>
        <PuffRow d={ph * 0.05} y={1.5} z={-5} n={6} s={0.95} c="#E9D9FF" seed="pa" /><PuffRow d={ph * 0.09} y={0.3} z={-2.6} n={6} s={0.9} c="#FFE3F0" seed="pb" />
        <Swarm shadow={false} mat={clay("#FFF3B8", { emissive: "#FFE27A", glow: 0.9 })} pts={Array.from({ length: 26 }, (_, i) => ({ p: [-4 + 8 * random(`dx${i}`), 1.6 + 3.6 * random(`dy${i}`), -6] as V3, r: 0.03 + 0.03 * Math.abs(Math.sin(t * 2 + i)) }))} />
        <DreamPitch t={t} ph={ph} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.rem)} size={62} bg="#DCEBFA">REM քուն</Tag>
    </>
  );
};
// the men run along with the dream, until the brain turns the switch: arms, belly, legs go dark, only the bellows and the eyes stay
const SwitchOff: React.FC<ShotP> = ({ t, T }) => {
  const down = T.press + 0.3, lever = 1 - smooth((t - down) / 0.14), ph = (t - T.dream) * 1.35 + 9, when: Record<RoomId, number> = { armL: 0.55, armR: 0.75, belly: 1.0, legL: 1.3, legR: 1.55 }, k = (id: RoomId) => 1 - smooth((t - down - when[id]) / 0.18), reach = smooth((t - T.press + 0.35) / 0.3);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.68, 0.2], h: 1.5, yaw: 0.2, pitch: 0.03 }, { at: T.brain - 0.2, dur: 0.6, c: [0, 0.7, 0.2], h: 1.42, yaw: 0.12 }, { at: T.press - 0.12, dur: 0.01, c: [0.08, 3.1, 0.2], h: 1.3, yaw: 0.14, pitch: 0.04 }, { at: down + 0.22, dur: 0.75, c: [0, 1.68, 0.2], h: 4.1, yaw: 0.04, pitch: 0.02 }, { at: down + 1.0, dur: 1.8, c: [0, 1.7, 0.2], h: 3.85, yaw: -0.08 }]);
  return (
    <>
      <HouseStage view={cam} t={t}>
        <House t={t} k={k} act={(id, i) => (k(id) > 0.5 ? atWork(t, ph)(id, i) : asleep())} lamp={0} lever={lever} eyes={{ open: 0, yaw: 0.7 * Math.sin(t * 5) }}
          brain={{ arms: [[-0.46, 0.0 + 0.04 * Math.sin(t * 4), 0.14], [lerp(0.5, 0.68, reach), lerp(-0.1, lerp(0.34, 0.12, 1 - lever), reach), 0.2]], roll: -0.1 * reach, face: { eyes: 1, smile: t > down ? 1 : 0.3, brow: 0.4, look: [t < down + 0.4 ? 0.9 : 0, t > down + 0.6 ? -0.8 : 0.1] }, hop: -0.05 * bump(t, down - 0.08, 0.35) }} />
      </HouseStage>
      <RoomZs view={cam} t={t} on={smooth((t - down - 1.5) / 0.4)} />
      <Tag x={540} y={236} on={pop(t, T.most + 0.05)} size={45} bg="#D5DAE2">կամային մկանների մեծ մասը</Tag>
    </>
  );
};
const LUNA: V3 = [4.6, 4.2, 2.2]; // for shots across the bed: moonlight from the window's side
const Bubbles: React.FC<{ k: number; to: V3 }> = ({ k, to }) => <>{[0.12, 0.34, 0.58].map((u, i) => <Ball key={i} at={mix3([0, 1.22, -0.6], to, u)} r={(0.045 + 0.035 * i) * Math.min(1, k)} mat={clay("#F6EEFF", { emissive: "#CDBBF5", glow: 0.3 })} shadow={false} />)}</>;
// over the bed the dream goes on and she scores; in the bed nothing moves, and the cat sleeps on her legs
const DreamOverBed: React.FC<ShotP> = ({ t, T }) => {
  const ph = (t - T.dream) * 1.35 + 9, kt = T.bed - 0.35, kick = smooth((t - kt) / 0.2), shot = clamp01((t - kt - 0.14) / 0.42), k = pop(t, T.helps - 0.35), pose = lie({ lean: -1.3, head: { pitch: 0.15, yaw: 0.5 }, face: { smile: t > kt + 0.5 ? 1 : 0.6, blush: 0.5, brow: 0 } });
  const cam = shotAt(t, [{ at: 0, c: [-0.2, 1.5, -0.05], h: 3.0, yaw: 1.0, pitch: 0.2 }, { at: T.helps - 0.1, dur: 2.7, c: [-0.2, 1.52, -0.05], h: 2.62, yaw: 1.16, pitch: 0.16 }]);
  return (
    <Night view={cam} at={[0, 0.8, 0]} keyDir={LUNA} pane={[1.0, 2.2]}>
      <Room t={t} stand={false} />
      <Sleeper pose={pose} stone={1} eyes={{ open: 0 }} breath={0.014 * Math.sin(t * 2.2)} onHead={<LidBulge yaw={0.7 * Math.sin(t * 5)} />} />
      <Cat at={[0.06, onQuilt(pose, 0.06, 0.42) - 0.02, 0.42]} yaw={0.9} t={t} s={1.15} />
      <group position={[-0.35, 1.76, 0.02]} rotation={[0, 1.16, 0]} scale={0.62 * Math.max(0.01, k)}><DreamPitch t={t} ph={ph} goal={pop(t, T.helps + 0.1)} kick={t > kt - 0.2 ? kick : 0} shot={shot} /></group>
      <Bubbles k={k} to={[-0.1, 1.6, -0.15]} />
      <Soft color="#D9C6FF" pts={[{ p: [-0.5, 2.05, 0], r: 1.25, a: 0.3 * k }]} />
    </Night>
  );
};
const EyesMove: React.FC<ShotP> = ({ t, T }) => {
  const pose = lie({ lean: -1.12, head: { pitch: 0.3, yaw: 0.05 }, face: { smile: 0.5, blush: 0.55, brow: 0 } }), y = 0.85 * Math.sin((t - T.eyes2) * 5.6);
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.0, -0.58], h: 0.86, yaw: -0.42, pitch: 0.4 }, { at: T.eyes2 - 0.2, dur: 2.1, c: [0, 1.0, -0.58], h: 0.64, yaw: -0.16, pitch: 0.36 }]);
  return (
    <Night view={cam} at={[0, 0.95, -0.5]} pane={[0.5, 0.62]} grade={0.6}>
      <Room t={t} left={false} stand={false} />
      <Sleeper pose={pose} stone={0.86} eyes={{ open: 0 }} onHead={<LidBulge yaw={y} pitch={0.14 * Math.sin(t * 3.1)} />} />
    </Night>
  );
};
// the breath: the cat on her belly goes up and down with it
const CatRides: React.FC<ShotP> = ({ t, T }) => {
  const s = Math.sin((t - T.and2) * 3.4 - 0.6), b = 0.012 + 0.05 * (0.5 + 0.5 * s), pose = lie({ lean: -1.24, head: { pitch: 0.22, yaw: 0.4 }, face: { smile: 0.55, blush: 0.5, brow: 0 } });
  const cam = shotAt(t, [{ at: 0, c: [0, 0.84, -0.3], h: 1.36, yaw: 0.72, pitch: 0.2 }, { at: T.and2 - 0.1, dur: 1.6, c: [0, 0.86, -0.28], h: 1.2, yaw: 0.86, pitch: 0.18 }]);
  return (
    <Night view={cam} at={[0, 0.85, -0.25]} keyDir={LUNA} pane={[0.9, 1.5]} grade={0.7}>
      <Room t={t} stand={false} />
      <Sleeper pose={pose} stone={0.86} eyes={{ open: 0 }} breath={b} onHead={<LidBulge yaw={0.6 * Math.sin(t * 5)} />} />
      <Cat at={[0.02, onQuilt(pose, 0.02, -0.08, 0, b) - 0.025, -0.08]} yaw={0.75} t={t} s={1.05} />
      <Breath t={t - T.and2 + 0.2} p={[0.03, 1.02, -0.5]} k={0.8} />
    </Night>
  );
};
const Breath: React.FC<{ t: number; p: V3; k?: number }> = ({ t, p, k = 1 }) => <Soft color="#D9F5F0" pts={Array.from({ length: 7 }, (_, i) => { const u = frac(t * 0.54 + i * 0.045), a = Math.sin(Math.PI * Math.min(1, u * 1.6)); return { p: [p[0] + 0.05 * Math.sin(i * 2.2) * (1 + u), p[1] + 0.4 * u + 0.03 * i, p[2] + 0.12 * u] as V3, r: 0.05 + 0.11 * u, a: 0.55 * k * (u < 0.62 ? a : 0) }; })} />;

// ================================================================ consciousness and the muscles: together, and apart
const Cons: React.FC<{ view: View; on: number }> = ({ view, on }) => <Call p={[-0.31, 3.24, 0.4]} view={view} x={350} y={262} on={on} size={44} bg="#FFD45E">գիտակցություն</Call>;
const Musc: React.FC<{ view: View; on: number; bg?: string }> = ({ view, on, bg = "#A9E0D8" }) => <Call p={[0.32, 0.5, 0.45]} view={view} x={822} y={1040} on={on} size={44} bg={bg}>մկաններ</Call>;
const Together: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.both + 0.12) / 0.2), dawn = smooth((t - T.mis.start - 0.2) / 2.6), ring = during(t, T.both - 0.75, T.both + 0.1, 0.1), k = () => up;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.7, 0.2], h: 4.35, yaw: 0.26, pitch: 0.02 }, { at: T.mis.start, dur: 3.6, c: [0, 1.7, 0.2], h: 3.95, yaw: -0.06 }]);
  return (
    <>
      <HouseStage view={cam} t={t} dawn={dawn}>
        <House t={t} k={k} lamp={up} lever={up} cap={up < 0.5} smile={1} bell={ring} act={(id, i) => up > 0.5 ? { pose: id === "belly" && i ? "stretch" : "up", mood: "happy", hr: 0.1 * Math.sin(t * 8 + i) } : asleep()}
          eyes={{ open: up, yaw: up < 0.5 ? 0.4 * Math.sin(t * 2) : 0.25 * Math.sin(t * 2) }} brain={{ arms: up > 0.5 ? [[-0.46, 0.34 + 0.04 * Math.sin(t * 9), 0.1], [0.46, 0.36 - 0.04 * Math.sin(t * 9), 0.1]] : [[-0.44, -0.16, 0.12], [0.44, -0.16, 0.12]], hop: up * 0.07 * Math.abs(Math.sin(t * 8)), face: { eyes: up, smile: 1, brow: 0.6 * up } }} />
      </HouseStage>
      <RoomZs view={cam} t={t} on={0.9 * (1 - up)} />
      <Cons view={cam} on={pop(t, T.cons - 0.1)} /><Musc view={cam} on={pop(t, T.musc - 0.1)} />
    </>
  );
};
// the same in the bed: she sits up and stretches
const Stretch: React.FC<ShotP> = ({ t, T }) => {
  const a = T.on1 + 0.1, sit = smooth((t - a) / 0.35), s = Math.sin(t * 5), pose = lie({ sit, hands: sit > 0.4 ? [[-0.42, 1.44 + 0.03 * s, 0.0], [0.4, 1.47 - 0.03 * s, 0.0]] : undefined, face: { smile: 1, brow: 0.6, blush: 0.6 } });
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, -0.2], h: 1.9, yaw: 0.34, pitch: 0.26 }, { at: a - 0.2, dur: 1.3, c: [0, 1.04, -0.2], h: 1.7, yaw: 0.2 }]);
  return (
    <Night view={cam} day={1} pane={[1.3, 2.2]}>
      <Room t={t} day={1} stand={false} />
      <Sleeper pose={pose} sit={sit} eyes={{ open: 1, yaw: 0.1 }} hands={sit > 0.4 ? HANDSUP : undefined} />
      <Cat at={[0.16, onQuilt(pose, 0.16, 0.45, sit) - 0.02, 0.45]} yaw={-0.4} t={t} s={1.05} />
    </Night>
  );
};
const HANDSUP: HandSpec[] = [{ i: 0, dir: [-0.1, 1, 0], up: [-1, 0, -0.4], pose: "open" }, { i: 1, dir: [0.1, 1, 0], up: [1, 0, -0.4], pose: "open" }];
// another night: the lamp goes on, the brain is wide awake; the camera goes down: below everybody sleeps
const LampFirst: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.cons2 - 0.05) / 0.16) * (1 - 0.7 * bump(t, T.cons2 + 0.28, 0.14)), dn = smooth((t - T.ahead - 0.15) / 0.3), cam = shotAt(t, [{ at: 0, c: [0, 3.0, 0.2], h: 1.6, yaw: -0.14, pitch: 0.04 }, { at: T.but, dur: 1.5, c: [0, 2.98, 0.2], h: 1.42, yaw: -0.02 }, { at: T.ahead + 0.05, dur: 1.05, c: [0, 1.62, 0.2], h: 3.9, yaw: 0.1, pitch: 0.02 }]);
  return (
    <>
      <HouseStage view={cam} t={t}>
        <House t={t} k={() => 0} lamp={up} lever={0} act={asleep} smile={up > 0.5 ? 0 : 1} eyes={{ open: up, yaw: 0.3 * Math.sin(t * 6), pitch: -0.4 * dn }} brain={{ arms: up > 0.5 ? [[-0.44, 0.2, 0.2], [0.44, 0.2, 0.2]] : [[-0.44, -0.16, 0.12], [0.44, -0.16, 0.12]], hop: 0.14 * bump(t, T.cons2 + 0.05, 0.35), face: { eyes: up, brow: 1, smile: 0.2, open: up > 0.5 ? 0.6 : 0, look: [0, -0.9 * dn] } }} />
      </HouseStage>
      <RoomZs view={cam} t={t} on={0.95} />
      <Cons view={cam} on={pop(t, T.cons2 + 0.15)} /><Musc view={cam} on={pop(t, T.ahead + 0.7)} bg="#D5DAE2" />
    </>
  );
};
const AwakeStone: React.FC<ShotP> = ({ t, T }) => {
  const pose = lie({ face: { ...WIDE, smile: -0.35 }, head: { pitch: 0.3 } }), g = gaze(t, [[0, -0.4, 0], [T.awake + 0.25, 0.45, 0.05], [T.awake + 0.65, 0, -0.4]]), cam = shotAt(t, [{ at: 0, c: [0, 0.92, -0.38], h: 1.5, yaw: -0.3, pitch: 0.3 }, { at: T.awake - 0.15, dur: 1.3, c: [0, 0.94, -0.42], h: 1.25, yaw: -0.2 }]);
  return <Night view={cam}><Room t={t} left={false} stand={false} /><Sleeper pose={pose} stone={1} eyes={{ open: 1.02, ...g }} breath={0.01 * Math.sin(t * 3)} /><Cat at={[0.12, onQuilt(pose, 0.12, 0.36) - 0.02, 0.36]} yaw={-0.4} t={t} s={1.05} /></Night>;
};
// the brain hangs on a switch that does not move yet
const Stuck: React.FC<ShotP> = ({ t, T }) => {
  const h = Math.abs(Math.sin((t - T.swW) * 5.2)), cam = shotAt(t, [{ at: 0, c: [0.12, 3.16, 0.2], h: 1.35, yaw: 0.3, pitch: 0.05 }, { at: T.swW - 0.25, dur: 1.5, c: [0.14, 3.17, 0.2], h: 1.12, yaw: 0.12 }]);
  return (
    <HouseStage view={cam} t={t}>
      <House t={t} k={() => 0} lamp={1} lever={0.1 * h} act={asleep} smile={0} cap={false} eyes={{ open: 1, yaw: 0.35, pitch: 0.35 }} brain={{ roll: -0.16 - 0.08 * h, hop: 0.1 * h, arms: [[0.8, -0.14 + 0.03 * h, 0.05], [0.88, -0.04 + 0.03 * h, 0.05]], face: { eyes: 0.5 + 0.5 * h, brow: -0.6, worry: 0.7, open: 0.3 + 0.3 * h, look: [0.9, 0.2], sweat: t } }} />
      <Swarm shadow={false} max={3} mat={clay("#8FD3F5", { rough: 0.1, emissive: "#8FD3F5", glow: 0.3 })} pts={[0, 1, 2].map((i) => { const u = frac(t * 1.3 + i / 3); return { p: [-0.02 - 0.14 * u - 0.03 * i, 3.4 + 0.07 * Math.sin(u * 3) - 0.1 * u * u, 0.42] as V3, r: 0.013 * (1 - u) }; })} />
    </HouseStage>
  );
};
// down in the legs a bell rings and a clock goes round; one of them waves: not yet
const FiveMore: React.FC<ShotP> = ({ t, T }) => {
  const ring = 0.4 + 0.6 * during(t, T.sec - 0.4, T.off + 0.3, 0.2), min = t < T.min - 0.3 ? 0.02 + 0.06 * Math.max(0, t - T.sec + 0.5) : 0.1 + 2.1 * smooth((t - T.min + 0.3) / 1.5), wv = during(t, T.min - 0.1, T.off + 0.75, 0.05) > 0.5, cl = pop(t, T.sec - 0.45);
  const cam = shotAt(t, [{ at: 0, c: [0.06, 0.78, 0.2], h: 1.75, yaw: -0.24, pitch: 0.04 }, { at: T.sec - 0.6, dur: 3.4, c: [0.1, 0.8, 0.2], h: 1.45, yaw: 0.06 }]);
  return (
    <>
      <HouseStage view={cam} t={t}>
        <House t={t} k={() => 0} lamp={1} lever={0} act={(id) => id === "legR" && wv ? { pose: "wave", mood: "yawn", hr: 0.08 * Math.sin(t * 6) } : asleep()} eyes={{ open: 1 }} bell={ring} />
        <Dial at={[0, 1.02, DP + 0.12]} r={0.235 * cl} min={min} />
      </HouseStage>
      <RoomZs view={cam} t={t} on={0.95} s={0.3} />
      <Tag x={540} y={236} on={pop(t, T.sec - 0.15) * (1 - ramp(t, T.min - 0.3, 0.15))} size={58}>վայրկյաններ</Tag>
      <Tag x={540} y={236} on={pop(t, T.min - 0.15)} size={58}>երբեմն՝ րոպեներ</Tag>
    </>
  );
};
const HEART: [number, number][] = [[0, -0.1], [0.055, -0.05], [0.09, 0.0], [0.092, 0.045], [0.06, 0.075], [0.025, 0.068], [0, 0.04], [-0.025, 0.068], [-0.06, 0.075], [-0.092, 0.045], [-0.09, 0.0], [-0.055, -0.05]];
const Heart: React.FC<{ at: V3; s: number; rot?: V3 }> = ({ at, s, rot }) => <group position={at} rotation={rot} scale={s}><Puff name="sp-heart" pts={HEART} depth={0.02} bevel={0.022} mat={gloss(FEAR, { emissive: FEAR, glow: 0.6 })} /></group>;
const Guess: React.FC<{ on: number }> = ({ on }) => <Tag x={540} y={236} on={on} size={50}>հնարավոր բացատրություն</Tag>;
// from high above: a small bed in a big dark room, a long shadow on the floor
const FromAbove: React.FC<ShotP> = ({ t, T }) => {
  const pose = lie({ face: { ...WIDE, smile: -0.4 }, head: { pitch: 0.1 } }), g = gaze(t, [[0, 0, 0.2], [T.stuck + 0.4, 0.4, 0.2], [T.stuck + 0.9, -0.5, 0.1], [T.stuck + 1.5, 0, 0.3]]), k = smooth((t - T.stuck + 0.2) / 1.6);
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 0.45, -0.05], h: 3.6, yaw: 0.36, pitch: 1.04 }, { at: T.stuck - 0.2, dur: 2.4, c: [-0.06, 0.5, -0.15], h: 2.9, yaw: 0.16, pitch: 1.02 }]);
  return (
    <>
      <Night view={cam} pane={[1.0, 2.1]} at={[0, 0.6, -0.1]}>
        <Room t={t} />
        <group position={[STAND[0] + 0.1, 0.012, STAND[2] + 0.1]} rotation={[-Math.PI / 2, 0, -2.65]} scale={[1.1, 1 + 0.5 * k, 1]}><Puff name="sp-shade2" pts={SHADE.map(([a, b]) => [a, b] as [number, number])} depth={0.002} bevel={0.004} mat={fade("#0B1226", 0.6)} shadow={false} /></group>
        <Sleeper pose={pose} stone={1} eyes={{ open: 1.02, ...g }} />
        <Cat at={[0.12, onQuilt(pose, 0.12, 0.42) - 0.02, 0.42]} yaw={-0.4} t={t} s={1.05} />
      </Night>
      <Guess on={pop(t, T.stuck - 0.1)} />
    </>
  );
};
const FearFace: React.FC<ShotP> = ({ t, T }) => {
  const f = smooth((t - T.fear + 0.3) / 0.4), beat = Math.max(0, Math.sin(t * lerp(5, 9, f))) ** 3, pose = lie({ face: { ...WIDE, smile: -0.7, worry: 0.7, sweat: t * 0.5 } }), st = aimEyes(headOf([0, 0, 0], 0, pose), [STAND[0], 1.5, STAND[2]]), g = gaze(t, [[0, 0.3, -0.2], [T.fear - 0.15, st.yaw, st.pitch]]);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.94, -0.4], h: 1.22, yaw: 0.26, pitch: 0.34 }, { at: T.fear - 0.45, dur: 1.5, c: [-0.02, 0.95, -0.42], h: 0.98, yaw: 0.12 }]);
  return (
    <>
      <Night view={cam}>
        <Room t={t} stand={false} />
        <Sleeper pose={pose} stone={1} eyes={{ ...g, open: 1.05 }} breath={0.01 * Math.sin(t * 6)} />
        <Heart at={[0, 0.88, -0.02]} rot={[-0.42, 0, 0]} s={(0.95 + 0.32 * beat) * f} /><Soft color="#FF7BA6" pts={[{ p: [0, 0.88, 0.0], r: 0.24 + 0.08 * beat, a: 0.6 * f }]} />
      </Night>
      <Guess on={1} />
    </>
  );
};
// ---------------------------------------------------------------- fear runs the projector: a beam gives the coat its eyes
const projGeo = () => build("sp-proj", () => [{ g: BX(0.2, 0.17, 0.13, 0.02), c: "#4A5578", at: [0, 0.2, 0] }, { g: CY(0.045, 0.1, 22), c: "#C9CED6", at: [-0.14, 0.21, 0], rot: [0, 0, Math.PI / 2] }, { g: CY(0.055, 0.03, 22), c: BRASS, at: [-0.19, 0.21, 0], rot: [0, 0, Math.PI / 2] }, ...[-1, 1].map((s): Part => ({ g: CY(0.012, 0.13, 8), c: "#2B2530", at: [s * 0.06, 0.065, 0] })), { g: BX(0.2, 0.02, 0.13, 0.008), c: "#2B2530", at: [0, 0.115, 0] }]);
const reelGeo = () => build("sp-reel", () => [{ g: new THREE.TorusGeometry(0.078, 0.012, 10, 30), c: "#C9CED6" }, { g: CY(0.058, 0.03, 26), c: "#2B2530", rot: [Math.PI / 2, 0, 0] }, ...[0, 1, 2].map((i): Part => ({ g: BX(0.15, 0.016, 0.034), c: "#C9CED6", rot: [0, 0, (i * Math.PI) / 3] }))]);
const Shaft: React.FC<{ a: V3; b: V3; r0: number; r1: number; k: number; c: string }> = ({ a, b, r0, r1, k, c }) => {
  const A = vec(a), D = vec(b).sub(A), L = D.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize()), o = Math.round(k * 12) / 60;
  return k <= 0.04 ? null : <mesh position={A.addScaledVector(D, 0.5)} quaternion={q} renderOrder={4} geometry={once(`sp-shaft${r0}|${r1}|${L.toFixed(2)}`, () => new THREE.CylinderGeometry(r1, r0, L, 44, 1, true))} material={once(`sp-shaftm${o}|${c}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))} />;
};
const Projector: React.FC<ShotP> = ({ t, T }) => {
  const on = smooth((t - T.fear2 + 0.05) / 0.2) * (0.9 + 0.1 * Math.sin(t * 31)), al = smooth((t - T.hall + 0.15) / 0.7), pose = lie({ face: { ...WIDE, smile: -0.6, sweat: t * 0.4 } }), st = aimEyes(headOf([0, 0, 0], 0, pose), [STAND[0], 1.5, STAND[2]]), cr = t * 9, P: V3 = [0.86, 0.54, -0.72], lens: V3 = [0.6, 1.33, -0.6], to: V3 = [STAND[0] + 0.04, 1.4, STAND[2] - 0.06];
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.08, 0.0], h: 2.7, yaw: 0.76, pitch: 0.18 }, { at: T.fear2 - 0.2, dur: 2.7, c: [-0.1, 1.14, 0.06], h: 2.36, yaw: 0.98, pitch: 0.13 }]);
  return (
    <>
      <Night view={cam} keyDir={LUNA} pane={[0.8, 1.1]} ambient={0.5}>
        <Room t={t} lampOff stand={false} /><CoatStand at={STAND} yaw={2.05} k={al} t={t} look={[0.3, -0.2]} blink={bump(t, T.hall + 1.0, 0.2)} />
        <Sleeper pose={pose} stone={1} eyes={{ ...st, open: 1.04 }} breath={0.01 * Math.sin(t * 6)} />
        <Cat at={[0.14, onQuilt(pose, 0.14, 0.4) - 0.02, 0.4]} yaw={0.7} t={t} s={1.05} />
        {/* the frightened brain turns the crank */}
        <BrainToy at={[P[0] + 0.08, P[1] + 0.3, P[2] - 0.22]} yaw={-0.2} scale={0.46} pose={{ arms: [[-0.5, 0.1, 0.2], [0.18 + 0.14 * Math.cos(cr), 0.05 + 0.14 * Math.sin(cr), 0.42]], hop: 0.02 * Math.sin(cr), face: { eyes: 1, brow: 0.8, worry: 1, open: 0.5, look: [-0.8, 0.2] } }}><NightCap /></BrainToy>
        <group position={[P[0] - 0.02, P[1] + 0.52, P[2] + 0.12]} rotation={[0, -0.68, 0]} scale={1.25}><Built g={projGeo()} mat={painted(0.45, { coat: 0.3 })} />{[[-0.045, 0.37], [0.085, 0.36]].map(([x, y], i) => <Built key={i} g={reelGeo()} at={[x, y, 0]} rot={[0, 0, -cr * 0.7]} mat={painted(0.4)} />)}</group>
        {[["#7E2A38", 0.36], ["#33456B", 0.33], ["#C98A4A", 0.35], ["#4E6B52", 0.31], ["#7E2A38", 0.33]].map(([c, w], i) => <RBox key={i} at={[P[0] + 0.012 * (i % 2), P[1] + 0.052 + 0.104 * i, P[2] + 0.12]} size={[w as number, 0.1, 0.24]} r={0.012} rot={[0, 0.08 * ((i % 3) - 1), 0]} mat={clay(c as string, { rough: 0.7 })} />)}{[["#C9654B", 0.3], ["#5F93AE", 0.28], ["#E0B565", 0.3]].map(([c, w], i) => <RBox key={`b${i}`} at={[P[0] + 0.08, P[1] + 0.05 + 0.1 * i, P[2] - 0.2]} size={[w as number, 0.096, 0.2]} r={0.012} mat={clay(c as string, { rough: 0.7 })} />)}
        <Shaft a={lens} b={to} r0={0.045} r1={0.42} k={on} c="#FF9CC0" /><Shaft a={lens} b={to} r0={0.03} r1={0.25} k={0.8 * on} c="#FFD0E0" />
        <Soft color="#FFB8D0" pts={[{ p: lens, r: 0.16, a: 0.9 * on }, { p: [to[0], 1.4, to[2] - 0.15], r: 0.7, a: 0.24 * on }]} />
        <pointLight position={[-0.45, 1.35, 0.1]} color="#FF9CC0" intensity={2.4 * on} distance={2.2} decay={1.2} />
      </Night>
      <Guess on={1} />
    </>
  );
};
// what she sees from her pillow, over her own stone feet; then the lamp: a coat and a hat
const FromPillow: React.FC<ShotP> = ({ t, T }) => {
  const end = T.mis.end + 0.12, lamp = smooth((t - end) / 0.1), al = smooth((t - T.hence + 0.1) / 0.5) * (1 - lamp), near = smooth((t - T.some + 0.3) / 1.6) * (1 - lamp), free = smooth((t - end - 0.15) / 0.5), pose = lie({ lean: -1.22, kick: [0.4, 0.34] }), z = lerp(0, 0.05, smooth((t - T.hence) / 3)), look: V3 = [-0.4 - 0.05 * near, 1.17, 1.0];
  const cam: View = { pos: [0.1, 1.24, -0.62 + z], look: mix3(look, [-0.4, 1.12, 1.0], lamp), fov: lerp(88, 80, smooth((t - T.hence) / 3)) };
  return (
    <>
      <Night view={cam} at={[0, 0.7, 0.5]} area={4.2} pane={[1.0, 1.7]} keyDir={[3.4, 5.6, -3.0]} ambient={lerp(0.42, 0.75, lamp)} grade={lerp(1, 0.35, lamp)}>
        <group visible={t < end + 5}><Room t={t} far back={false} lamp={lamp} stand={false} /></group>
        <CoatStand at={[lerp(-0.86, -0.7, near), 0, lerp(1.3, 1.18, near)]} yaw={2.62} k={al * (0.85 + 0.15 * near)} t={t} look={[0.25 * Math.sin(t * 1.6), -0.25]} blink={bump(t, T.some + 0.15, 0.22) + bump(t, T.feel + 0.3, 0.2)} />
        <Quilt pose={pose} stone={1 - free} />
        <Cat at={[0.2, onQuilt(pose, 0.2, 0.42) - 0.02, 0.42]} yaw={2.4} t={t} s={1.0} eyes={0} />
        {lamp > 0.02 ? <pointLight position={[0.7, 1.5, -0.2]} color="#FFCF8A" intensity={4.5 * lamp} distance={7} decay={1.1} /> : null}
      </Night>
      <Guess on={1 - ramp(t, end - 0.1, 0.2)} />
    </>
  );
};

// ================================================================ numbers: a hundred windows, behind every one a person
const CW = 0.44, RH = 0.42, Y0 = 0.62, BW = 10 * CW + 0.4, BH = Y0 + 10 * RH + 0.12;
type Kind = "gen" | "stud" | "norw";
const winAt = (i: number): V3 => [((i % 10) - 4.5) * CW, Y0 + (Math.floor(i / 10) + 0.5) * RH, 0];
const blockGeo = (kind: Kind) => build(`sp-block${kind}`, () => {
  const C = { gen: ["#DB9583", "#C98270", "#F8E9DB", "#8E5A50"], stud: ["#5E9DA6", "#4F8A94", "#F3EBDD", "#2C3350"], norw: ["#A93B32", "#932F2A", "#FFFFFF", "#F3F7FB"] }[kind], p: Part[] = [{ g: BX(BW, BH, 1.6, 0.02), c: C[0], at: [0, BH / 2, -0.82] }, { g: BX(BW + 0.1, 0.12, 1.7, 0.02), c: C[2], at: [0, BH + 0.02, -0.82] }, { g: BX(BW + 0.06, 0.34, 1.66, 0.02), c: C[1], at: [0, 0.17, -0.82] }];
  for (let r = 0; r <= 10; r++) p.push({ g: BX(BW + 0.02, 0.025, 0.03), c: r === 0 ? C[2] : C[1], at: [0, Y0 + r * RH - 0.005, 0.0] });
  if (kind === "norw") for (let i = 0; i < 44; i++) p.push({ g: BX(0.02, BH - 0.4, 0.012), c: C[1], at: [-BW / 2 + 0.06 + i * 0.108, BH / 2 + 0.18, -0.012] });
  for (let i = 0; i < 100; i++) { const [x, y] = winAt(i); p.push({ g: BX(0.35, 0.33, 0.04, 0.012), c: C[2], at: [x, y, 0.0] }, { g: BX(0.36, 0.025, 0.09, 0.008), c: C[2], at: [x, y - 0.165, 0.03] }); }
  for (const x of [-BW / 2 + 0.05, BW / 2 - 0.05]) p.push({ g: BX(0.12, BH, 0.06, 0.01), c: C[1], at: [x, BH / 2, 0.0] });
  // the way in, a lamp over it
  p.push({ g: BX(0.5, 0.52, 0.06, 0.01), c: C[2], at: [0, 0.27, 0.02] }, { g: BX(0.38, 0.46, 0.07, 0.01), c: C[3] === "#F3F7FB" ? "#3E6E97" : C[3], at: [0, 0.23, 0.03] }, { g: BX(0.7, 0.05, 0.34, 0.01), c: C[1], at: [0, 0.57, 0.16] });
  if (kind === "gen") { for (const [x, h] of [[-1.5, 0.42], [1.35, 0.36]]) p.push({ g: CY(0.26, h, 24), c: "#9FB0BC", at: [x, BH + 0.1 + h / 2, -0.8] }, { g: CY(0.28, 0.12, 24, 0.02), c: "#7F93A2", at: [x, BH + 0.16 + h, -0.8] }); for (const x of [-0.5, 0.35, 0.8]) p.push({ g: CY(0.012, 0.6, 6), c: "#6A5A62", at: [x, BH + 0.36, -0.6] }, ...[0.12, 0.24].map((d): Part => ({ g: BX(0.3 - d, 0.014, 0.014), c: "#6A5A62", at: [x, BH + 0.4 + d, -0.6] }))); }
  // the students' home wears a graduation cap
  if (kind === "stud") p.push({ g: CY(1.15, 0.5, 40, 1.05), c: "#2C3350", at: [0, BH + 0.3, -0.8] }, { g: BX(2.7, 0.1, 2.7, 0.03), c: "#37406A", at: [0, BH + 0.6, -0.8], rot: [0, Math.PI / 4, 0] }, { g: SP(0.09), c: BRASS, at: [0, BH + 0.68, -0.8] }, ...limb([0, BH + 0.69, -0.8], [1.25, BH + 0.68, 0.25], 0.03, 0.03, BRASS), ...limb([1.25, BH + 0.68, 0.25], [1.27, BH + 0.05, 0.3], 0.03, 0.03, BRASS), { g: CY(0.1, 0.32, 14, 0.04), c: BRASS, at: [1.27, BH - 0.06, 0.3] });
  // Norway: a pitched roof under snow
  if (kind === "norw") { for (const s of [-1, 1]) p.push({ g: BX(BW * 0.56, 0.16, 1.9, 0.05), c: C[3], at: [s * BW * 0.255, BH + 0.62, -0.8], rot: [0, 0, -s * 0.45] }); p.push({ g: new THREE.ExtrudeGeometry(new THREE.Shape([[-BW / 2, 0], [BW / 2, 0], [0, 1.14]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 1.55, bevelEnabled: false }), c: C[0], at: [0, BH, -1.58] }, { g: BX(0.36, 0.8, 0.36, 0.02), c: "#8E5A50", at: [1.3, BH + 0.72, -0.9] }, { g: BX(0.44, 0.12, 0.44, 0.04), c: C[3], at: [1.3, BH + 1.15, -0.9] }); }
  return p;
});
const HAIR5 = ["#4A3428", "#2C2430", "#8A5A35", "#B98A4E", "#6B3A2E", "#DAD5CE"], SKIN4 = ["#F7CBA6", "#EDB98F", "#FAD8BA", "#C98F66"], PYJ = ["#5B8DEF", "#E4738F", "#7FB069", "#8A6FC2", "#F2A541", "#58B7A8"];
const COVERS = ["#6F8FB8", "#7FA3C4", "#8AA0C9", "#6A86AE", "#93A9C6"];
const eyes2 = () => build("sp-eyes2", () => [-1, 1].flatMap((s) => [{ g: SP(0.0235), c: "#FFFFFF", at: [s * 0.028, 0.012, 0.054] as V3 }, { g: SP(0.0105), c: "#2B2530", at: [s * 0.028, 0.012, 0.075] as V3 }]));
const lids2 = () => build("sp-lids2", () => [-1, 1].map((s) => ({ g: SP(0.01), c: "#1E2338", at: [s * 0.027, 0.01, 0.066] as V3, s: [1.5, 0.35, 0.6] as V3 })));
const order = (seed: string) => once(`sp-ord${seed}`, () => { const a = Array.from({ length: 100 }, (_, i) => i); for (let i = 99; i > 0; i--) { const j = Math.floor(random(`${seed}${i}`) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; });
// a hundred of them; n wake up one after another from t0 on (more: single windows that are lit for a while, before the count)
const hundred = (seed: string, n: number, t: number, t0: number, dt: number, more: Record<number, number> = {}): number[] => { const rk = new Map(order(seed).map((v, i) => [v, i])); return Array.from({ length: 100 }, (_, i) => { const r = rk.get(i) ?? 99; return Math.max(more[i] ?? 0, r < n ? Math.min(1.08, pop(t, t0 + r * dt)) : 0); }); };
const Block: React.FC<{ kind: Kind; k: number[]; x?: number; lookAt?: number }> = ({ kind, k, x = 0, lookAt = 0 }) => {
  const pk = (a: string[], i: number, g: string) => a[Math.floor(random(`${kind}${g}${i}`) * a.length)], dim = (c: string, q: number) => hexMix(hexMix(c, "#27345E", 0.55), c, q), wh = clay("#FFFFFF", { rough: 0.75 }), vm = painted(0.7), on = (q: number) => clamp01(q);
  return (
    <group position={[x, 0, 0]}>
      <Built g={blockGeo(kind)} mat={painted(0.9, { tint: "#C3CCEC" })} />
      <Copies geo={BX(0.29, 0.27, 0.02)} mat={once("sp-wpane", () => new THREE.MeshPhysicalMaterial({ roughness: 0.8, envMapIntensity: 0.3 }))} shadow={false} items={k.map((q, i) => { const [a, b] = winAt(i); return { p: [a, b, 0.016] as V3, c: hexMix("#22305E", "#FFC93C", on(q)) }; })} />
      <Copies geo={BX(0.29, 0.27, 0.004)} mat={once("sp-wglow", () => new THREE.MeshBasicMaterial({ color: "#FFD45A", toneMapped: false }))} shadow={false} items={k.map((q, i) => { const [a, b] = winAt(i); return { p: [a, b, 0.0265] as V3, s: q > 0.5 ? 1 : 0.0001 }; })} />
      <Copies geo={BX(0.15, 0.07, 0.05, 0.02)} mat={wh} shadow={false} items={k.map((q, i) => { const [a, b] = winAt(i); return { p: [a - 0.05, b - 0.085, 0.045] as V3, c: dim("#FFFFFF", on(q)) }; })} />
      <Copies geo={RND(1, 14)} mat={wh} shadow={false} items={k.map((q, i) => { const [a, b] = winAt(i); return { p: [a + lerp(0.045, 0, on(q)), b - lerp(0.115, 0.075, on(q)), 0.05] as V3, s: q > 0.4 ? [0.058, 0.06, 0.035] as V3 : [0.0001, 0.0001, 0.0001] as V3, c: pk(PYJ, i, "py") }; })} />
      <Copies geo={RND(1, 14)} mat={wh} shadow={false} items={k.map((q, i) => { const [a, b] = winAt(i); return { p: [a + lerp(0.055, 0, on(q)), b - 0.118, 0.055] as V3, s: [lerp(0.092, 0.135, on(q)), lerp(0.045, 0.036, on(q)), 0.045] as V3, c: dim(pk(COVERS, i, "co"), on(q)) }; })} />
      <Copies geo={RND(0.066, 18)} mat={wh} shadow={false} items={k.map((q, i) => { const [a, b] = winAt(i); return { p: [a - 0.055 * (1 - on(q)), b + lerp(-0.05, 0.03 , on(q)), 0.065] as V3, c: dim(pk(SKIN4, i, "sk"), on(q)) }; })} />
      <Copies geo={once("sp-hr2", () => new THREE.SphereGeometry(0.0725, 18, 12, 0, Math.PI * 2, 0, 1.4).rotateX(-0.7))} mat={wh} shadow={false} items={k.map((q, i) => { const [a, b] = winAt(i); return { p: [a - 0.055 * (1 - on(q)), b + lerp(-0.047, 0.033, on(q)), 0.062] as V3, c: dim(pk(HAIR5, i, "ha"), on(q)) }; })} />
      <Copies geo={lids2()} mat={vm} shadow={false} items={k.map((q, i) => { const [a, b] = winAt(i); return { p: [a - 0.055, b - 0.05, 0.065] as V3, s: q < 0.4 ? 1 : 0.0001 }; })} />
      <Copies geo={eyes2()} mat={vm} shadow={false} items={k.map((q, i) => { const [a, b] = winAt(i); return { p: [a, b + 0.03, 0.065] as V3, s: q >= 0.4 ? 1 : 0.0001, yaw: lookAt }; })} />
      <Soft color="#FFD86B" pts={k.map((q, i) => { const [a, b] = winAt(i); return { p: [a, b, 0.12] as V3, r: 0.34, a: 0.4 * on(q) }; })} />
    </group>
  );
};
// the street in front of them: grass, a pavement, lamps, trees, parked cars; Norway has snow and a fjord behind it
const streetGeo = () => build("sp-street2", () => {
  const p: Part[] = [{ g: BX(60, 0.1, 40), c: "#4C6B66", at: [0, -0.06, -8] }, { g: BX(60, 0.1, 1.5), c: "#8E93A8", at: [0, -0.03, 1.0] }, { g: BX(60, 0.1, 3), c: "#454B66", at: [0, -0.07, 3.2] }];
  for (let i = -8; i < 9; i++) p.push({ g: BX(0.9, 0.02, 0.09), c: "#D8DBE8", at: [i * 1.8, -0.015, 3.0] });
  return p;
});
const treeRow = (xs: number[]) => build(`sp-trees${xs.join()}`, () => {
  const p: Part[] = []; for (const x of xs) { p.push({ g: CY(0.07, 0.9, 10, 0.05), c: "#6B4A3A", at: [x, 0.42, 0.75] }, ...([[0, 1.15, 0, 0.42], [0.24, 0.95, 0.08, 0.28], [-0.25, 0.98, 0, 0.3], [0.04, 1.48, 0, 0.27]] as [number, number, number, number][]).map(([a, b, c, r]): Part => ({ g: RND(1, 16), c: r > 0.4 ? "#4B7F5E" : "#5A9069", at: [x + a, b, 0.75 + c], s: [r, r, r] }))); }
  return p;
});
const lampsGeo = () => build("sp-lampposts", () => [-2.62, 2.62].flatMap((x): Part[] => [{ g: CY(0.03, 1.9, 10), c: "#2E3550", at: [x, 0.95, 1.5] }, { g: SP(0.12), c: "#FFFFFF", at: [x, 1.95, 1.5] }]));
const BSTARS = Array.from({ length: 80 }, (_, i) => ({ p: [-12 + 24 * random(`bsx${i}`), 3 + 13 * random(`bsy${i}`), -16] as V3, r: 0.03 + 0.035 * random(`bsr${i}`) ** 2 }));
const Street: React.FC<StudioProps & { t: number; moon?: V3; trees?: number[] }> = ({ t, moon = [3.6, 9.6, -15], trees = [-3.15, 3.15, -5.6, 5.4], children, ...p }) => (
  <>
    <Studio floor={false} bg="#1B2450" light={1.5} ambient={0.78} shade={0.7} keyColor="#CFDBFF" keyDir={[-5, 8, 8]} at={[0, 2.5, 0]} area={6} {...p}>
      <Sky c={["#5667AC", "#2B3876", "#161D4C"]} /><Built g={streetGeo()} mat={painted(0.95, { tint: "#A9B6E0" })} /><Built g={treeRow(trees)} mat={painted(0.95, { tint: "#A9B6E0" })} />
      <Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={BSTARS.map((s, i) => ({ p: s.p, r: s.r * (0.8 + 0.3 * Math.sin(t * 2.2 + i)) }))} />
      <group position={moon}><Ball at={[0, 0, 0]} r={[0.95, 0.95, 0.1]} mat={clay("#FFF6D6", { emissive: "#FFF0C0", glow: 0.8 })} shadow={false} />{[[-0.3, 0.25, 0.2], [0.3, -0.15, 0.26], [-0.1, -0.45, 0.15]].map(([x, y, q], i) => <Ball key={i} at={[x, y, 0.09]} r={[q, q, 0.03]} mat={clay("#EBDDB0", { emissive: "#EBDDB0", glow: 0.5 })} shadow={false} />)}</group>
      {children}
    </Studio>
    <Grade night={0.55} />
  </>
);
const Front: React.FC<{ car?: string; x?: number }> = ({ car = "#C9553F", x: cx = 1.15 }) => <><Built g={lampsGeo()} mat={painted(0.5, { emissive: "#FFD98A", glow: 0.25 })} /><Soft color="#FFE0A0" pts={[-2.62, 2.62].map((x) => ({ p: [x, 1.95, 1.55] as V3, r: 0.75, a: 0.6 }))} /><Car at={[cx, 0, 2.55]} yaw={0} color={car} scale={0.5} />{cx < 1.1 ? <Soft color="#FFE9A8" pts={[{ p: [cx + 0.75, 0.32, 2.7], r: 0.3, a: 0.9 }, { p: [cx + 1.2, 0.2, 2.7], r: 0.6, a: 0.45 }]} /> : null}</>;
// two neighbours in two windows: neither of them is the only one
const NEAR: [number, number] = [46, 48];
const TwoWindows: React.FC<ShotP> = ({ t, T }) => {
  const [a, b] = NEAR, on: Record<number, number> = { [a]: pop(t, T.num.start - 0.4), [b]: pop(t, T.num.start + 0.55) }, [x, y] = winAt(47), cam = shotAt(t, [{ at: 0, c: [x - 0.12, y, 0], h: 1.15, yaw: 0.35, pitch: 0.06 }, { at: T.num.start - 0.1, dur: 1.8, c: [x, y + 0.02, 0], h: 1.38, yaw: 0.05, pitch: 0.03 }]);
  return <Street view={cam} t={t}><Block kind="gen" k={hundred("gen", 0, t, 0, 0, on)} lookAt={0.0} /></Street>;
};
const Hundred: React.FC<ShotP> = ({ t, T }) => {
  const out = 1 - smooth((t - T.life + 0.6) / 0.4), on: Record<number, number> = { [NEAR[0]]: out, [NEAR[1]]: out }, [x, y] = winAt(47);
  const cam = shotAt(t, [{ at: 0, c: [x, y + 0.02, 0], h: 1.4, yaw: 0.05, pitch: 0.03 }, { at: T.y11 - 0.1, dur: 2.2, c: [0, 2.35, 0], h: 5.9, yaw: -0.34, pitch: 0.02 }, { at: T.life + 0.2, dur: 2.2, c: [0, 2.4, 0], h: 5.75, yaw: -0.05, pitch: 0.02 }, { at: T.gen + 0.2, dur: 3.3, c: [0, 2.33, 0], h: 5.35, yaw: 0.05 }]);
  return (
    <>
      <Street view={cam} t={t}><Block kind="gen" k={hundred("gen", 8, t, T.n8 - 0.45, 0.11, on)} /><Front x={lerp(-6.5, 1.15, 1 - (1 - clamp01((t - T.life + 0.5) / 2.7)) ** 2)} /></Street>
      {[12, 57, 83, 39].map((i, j) => { const [a, b] = winAt(i); return <Zs key={i} p={[a, b + 0.05, 0.3]} view={cam} t={t * 0.8 + 0.43 * j} on={during(t, T.life - 0.3, T.n8 - 0.4, 0.4)} s={0.7} f={0.72} />; })}
      <Tag x={540} y={236} on={pop(t, T.life - 0.1) * (1 - ramp(t, T.gen - 0.25, 0.2))} size={48}>կյանքում գոնե մեկ անգամ</Tag>
      <Tag x={540} y={236} on={pop(t, T.gen)} size={42} bg="#CFDDEE">ընդհանուր բնակչության խմբեր</Tag>
      <Tag x={540} y={1054} on={pop(t, T.n8 + 0.35)} size={58} bg="#FFD45E">շուրջ 8%</Tag>
    </>
  );
};
const Students: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 2.8, 0], h: 6.6, yaw: 0.5, pitch: 0.03 }, { at: T.stu - 0.2, dur: 2.4, c: [0, 2.42, 0], h: 5.7, yaw: 0.06, pitch: 0.02 }]);
  return (
    <>
      <Street view={cam} t={t} moon={[-4.4, 10.6, -15]}><Block kind="stud" k={hundred("stud", 28, t, T.stu + 0.35, 0.045)} /><Front car="#3E6E97" /></Street>
      <Tag x={540} y={236} on={pop(t, T.stu)} size={50} bg="#CFDDEE">ուսանողների խմբեր</Tag>
      <Tag x={540} y={1054} on={pop(t, T.n28)} size={58} bg="#FFD45E">28%</Tag>
    </>
  );
};
const nordGeo = () => build("sp-nord", () => {
  const p: Part[] = [{ g: BX(7.4, 0.1, 6), c: "#F3F7FB", at: [0.6, 0.0, -1.2] }];
  for (const [x, z, h, r] of [[-1.4, -9, 6.4, 3.2], [1.6, -10, 8.4, 3.8], [4.4, -9, 5.8, 3.0]]) p.push({ g: CY(r, h, 7, 0.05), c: "#5E74A6", at: [x, h / 2 - 0.2, z] }, { g: CY(r * 0.42, h * 0.42, 7, 0.05), c: "#F3F7FB", at: [x, h * 0.79 - 0.18, z + 0.02], s: [1.03, 1, 1.03] });
  for (const [x, z, s] of [[2.75, 0.5, 1.1], [3.3, 0.1, 1.5], [-2.8, 0.45, 0.95]]) { p.push({ g: CY(0.06, 0.4, 8), c: "#6B4A3A", at: [x, 0.2, z] }); for (let i = 0; i < 4; i++) p.push({ g: CY((0.46 - 0.09 * i) * s, 0.5 * s, 14, 0.03), c: "#3F7A66", at: [x, (0.45 + 0.32 * i) * s, z] }, { g: CY((0.28 - 0.055 * i) * s, 0.2 * s, 14, 0.02), c: "#F3F7FB", at: [x, (0.62 + 0.32 * i) * s, z + 0.02] }); }
  return p;
});
const SP3 = 5.1;
const Three: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [SP3 * 0.8, 2.7, 0], h: 8.4, yaw: 0.3, pitch: 0.03 }, { at: T.other - 0.1, dur: 1.5, c: [SP3 * 1.75, 2.8, 0], h: 7.4, yaw: 0.05, pitch: 0.03 }, { at: T.differ - 0.35, dur: 1.2, c: [SP3, 2.9, 0], h: 12.6, yaw: 0, pitch: 0.03 }]), all = smooth((t - T.differ - 0.3) / 0.4);
  const lab: [string, number][] = [["շուրջ 8%", 0], ["28%", SP3], ["18,8%", 2 * SP3]];
  return (
    <>
      <Street view={cam} t={t} area={11} at={[SP3, 2.5, 0]} moon={[2.2, 11.5, -15]} trees={[-3.1, -5.4]}>
        <Block kind="gen" k={hundred("gen", 8, 99, 0, 0)} /><Block kind="stud" k={hundred("stud", 28, 99, 0, 0)} x={SP3} /><Block kind="norw" k={hundred("norw", 19, t, T.other + 0.25, 0.05)} x={2 * SP3} /><Built g={nordGeo()} at={[2 * SP3, 0, 0]} mat={painted(0.9, { tint: "#C3CCEC" })} />
      </Street>
      <Tag x={540} y={236} on={pop(t, T.other + 0.1)} size={45}>տարբեր հետազոտություններ</Tag>
      {lab.map(([s, x], i) => <Tag key={i} p={[x, 0, 0.1]} view={cam} dy={36} dx={[52, 0, -40][i]} on={i < 2 ? all : pop(t, T.other + 0.85)} size={44} bg="#FFD45E">{s}</Tag>)}
      <Tag p={[2 * SP3, 0, 0.1]} view={cam} dy={104} dx={-80} on={pop(t, T.other + 1.0)} size={32}>Նորվեգիա, 2026</Tag>
    </>
  );
};
// why? the question hangs between the two houses like a moon
const WhyDiffer: React.FC<ShotP> = ({ t, T }) => {
  const q = pop(t, T.but2 + 0.15), X = 2.95, cam = shotAt(t, [{ at: 0, c: [0, 2.9, 0], h: 9.8, yaw: -0.3, pitch: 0.02 }, { at: T.but2 - 0.2, dur: 3.2, c: [0, 3.0, 0], h: 8.9, yaw: 0.1, pitch: 0.02 }]);
  return (
    <>
      <Street view={cam} t={t} area={8} moon={[-60, 0, -15]} trees={[-6.1, 6.1]}>
        <Block kind="gen" k={hundred("gen", 8, 99, 0, 0)} x={-X} lookAt={0.3} /><Block kind="stud" k={hundred("stud", 28, 99, 0, 0)} x={X} lookAt={-0.3} />
        <QMark at={[0, 4.9, 1.1]} s={1.75 * q} yaw={0.35 * Math.sin(t * 2.2)} /><Soft color="#FF8FB4" pts={[{ p: [0, 5.5, 0.8], r: 2.3, a: 0.5 * q }]} />
        <Built g={lampsGeo()} mat={painted(0.5, { emissive: "#FFD98A", glow: 0.25 })} at={[-2.62, 0, 0]} /><Car at={[-3.4, 0, 2.55]} color="#C9553F" scale={0.5} />
        <Cat at={[0.02, 0.02, 1.1]} yaw={0.3} t={t} s={1.7} eyes={1} up={1} />
      </Street>
      <Tag x={540} y={236} on={q} size={58} bg="#FBC3D5">պատճառը հայտնի չէ</Tag>
      {([["շուրջ 8%", -X], ["28%", X]] as [string, number][]).map(([s, x]) => <Tag key={s} p={[x, 0, 0.2]} view={cam} dy={34} on={1} size={48} bg="#FFD45E">{s}</Tag>)}
    </>
  );
};
// too little sleep, an upside-down day: behind the window sun and moon chase each other while she works on; the cat sleeps on the books
const deskGeo = () => build("sp-desk", () => {
  const p: Part[] = [{ g: BX(12, 5, 0.1), c: "#ffffff", at: [0, 2.4, -1.25] }, { g: BX(12, 0.12, 0.05), c: "#E6DFEA", at: [0, 0.06, -1.18] }, { g: BX(12, 0.1, 15.6), c: "#A9866E", at: [0, -0.05, 6.2] }];
  for (const [x, y, w] of [[-1.3, 1.72, 0.8], [-1.3, 1.28, 0.8]]) { p.push({ g: BX(w, 0.035, 0.24, 0.008), c: "#A9764C", at: [x, y, -1.07] }); let q = x - w / 2 + 0.04; for (let i = 0; q < x + w / 2 - 0.1; i++) { const b = 0.045 + 0.03 * random(`dw${y}${i}`), h = 0.2 + 0.1 * random(`dh${y}${i}`); p.push({ g: BX(Math.round(b * 100) / 100, Math.round(h * 50) / 50, 0.16, 0.005), c: ["#C9654B", "#5F93AE", "#8DAA74", "#E0B565", "#7E6BA6", "#EDE3D0"][Math.floor(random(`dc${y}${i}`) * 6)], at: [q + b / 2, y + 0.018 + h / 2, -1.07] }); q += b + 0.006; } }
  // notes on the wall, a pile of books, crumpled paper
  for (const [x, y, c, r] of [[1.06, 1.76, "#FFE27A", 0.08], [1.26, 1.7, "#F7B0C4", -0.06], [1.12, 1.54, "#BFE8E1", -0.1], [1.32, 1.5, "#FFE27A", 0.05]] as [number, number, string, number][]) p.push({ g: BX(0.15, 0.15, 0.01), c, at: [x, y, -1.19], rot: [0, 0, r] });
  for (let i = 0; i < 4; i++) p.push({ g: BX(0.34 - 0.02 * i, 0.055, 0.25, 0.01), c: ["#7E6BA6", "#C9654B", "#5F93AE", "#E0B565"][i], at: [0.56 + 0.01 * (i % 2), 0.77 + 0.055 * i, 0.5], rot: [0, 0.12 * (i % 3) - 0.1, 0] });
  for (const [x, z] of [[-0.95, 0.9], [-1.1, 0.6], [0.95, 1.0]]) p.push({ g: new THREE.IcosahedronGeometry(0.07, 0), c: "#FFFFFF", at: [x, 0.05, z], rot: [x, z, 0.4] });
  return p;
});
const UpAllNight: React.FC<ShotP> = ({ t, T }) => {
  const u = Math.max(0, t - T.lack + 0.3) * 0.62, day = smooth(0.5 + 1.1 * Math.sin(u * 2 * Math.PI)), nod = Math.max(0, Math.sin(t * 2.5)) ** 2, a = u * 2 * Math.PI;
  const pose: ToyPose = { hip: -0.335, lean: 0.12 + 0.05 * nod, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }], arms: [{ to: [-0.12, 0.84, 0.4], pole: [-1, -0.4, 0] }, { to: [0.13, 0.84 + 0.02 * Math.sin(t * 17), 0.4], pole: [1, -0.4, 0] }], head: { pitch: 0.12 + 0.3 * nod, roll: 0.06 * Math.sin(t) }, face: { smile: -0.3, brow: 0.2, worry: 0.4, blush: 0.2 } };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0.1], h: 2.05, yaw: 0.36, pitch: 0.12 }, { at: T.lack - 0.1, dur: 3.3, c: [0, 1.24, 0.1], h: 1.75, yaw: 0.02, pitch: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0.2]} area={2.6} floor={false} bg={hexMix("#4B5B8C", "#CDE6F3", day)} light={lerp(1.4, 2.6, day)} ambient={lerp(0.6, 1, day)} keyColor={hexMix("#C9D6FF", "#FFF0D8", day)} keyDir={[-2.2, 4.8, 4.8]}>
        <Built g={deskGeo()} mat={painted(0.9, { tint: hexMix("#6C7CB4", "#DCE6EE", day) })} />
        {/* a big window: the sky turns like a wheel */}
        <group position={[0, 1.78, -1.19]}>
          <RBox at={[0, 0, 0]} size={[1.44, 1.06, 0.02]} r={0.008} mat={clay(hexMix("#26346E", "#AEE0F7", day), { emissive: hexMix("#26346E", "#AEE0F7", day), glow: 0.5 })} shadow={false} />
          {/* below the hills they are gone */}
          <group visible={Math.sin(a) > -0.6}><Ball at={[-0.5 * Math.cos(a), -0.12 + 0.42 * Math.sin(a), 0.014]} r={[0.15, 0.15, 0.012]} mat={clay("#FFD24D", { emissive: "#FFC02E", glow: 0.9 })} shadow={false} /></group><group visible={Math.sin(a) < 0.6}><Ball at={[0.5 * Math.cos(a), -0.12 - 0.42 * Math.sin(a), 0.014]} r={[0.13, 0.13, 0.012]} mat={clay("#FFF7DA", { emissive: "#FFF2C8", glow: 0.8 })} shadow={false} /></group>
          <RBox at={[0, -0.47, 0.022]} size={[1.44, 0.2, 0.02]} r={0.008} mat={clay(hexMix("#1F3A48", "#7DB862", day))} shadow={false} />
          {[[0, 0.56, 1.6, 0.08], [0, -0.56, 1.7, 0.09], [-0.75, 0, 0.08, 1.16], [0.75, 0, 0.08, 1.16], [0, 0, 0.045, 1.06]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.05]} size={[w, h, 0.08]} r={0.012} mat={clay(hexMix("#9AA6D0", "#FFFFFF", day))} />)}
        </group>
        <Chair at={[0, 0, -0.02]} color="#8D6248" /><EyePerson look={{ ...GIRL, legs: "#4A5578", shoes: "#FFFFFF" }} pose={pose} eyes={{ iris: IRIS, open: lerp(0.62, 0.16, nod), pitch: -0.3 }} onHead={<Fringe />} />
        <Table at={[0, 0, 0.56]} w={1.7} d={0.62} color="#B98A62" />
        <group position={[-0.06, 0.77, 0.62]}><RBox at={[0, 0, 0]} size={[0.42, 0.02, 0.28]} r={0.008} mat={metal("#A9B1BC")} /><RBox at={[0, 0.115, 0.14]} size={[0.42, 0.23, 0.016]} r={0.008} rot={[0.12, 0, 0]} mat={metal("#A9B1BC")} /></group>
        {[[-0.62, 0.5], [-0.46, 0.66], [-0.66, 0.74], [-0.4, 0.44]].map(([x, z], i) => <group key={i} position={[x, 0.74, z]}><Lathe at={[0, 0, 0]} name="sp-mug" pts={[[0, 0], [0.042, 0], [0.047, 0.02], [0.047, 0.095], [0.04, 0.095], [0.04, 0.03], [0, 0.03]]} mat={gloss(["#C2503A", "#F4EFE6", "#3E6E97", "#D98F3D"][i])} /></group>)}
        <Cat at={[0.56, 0.96, 0.5]} yaw={-0.35} t={t} s={0.95} />
        <pointLight position={[-0.1, 1.05, 0.62]} color="#BFE4FF" intensity={0.9 * (1 - day)} distance={1.6} decay={1.4} />
        <Dial at={[-1.02, 2.2, -1.12]} r={0.17} min={u * 6} />
      </Studio>
      <Grade night={0.7 * (1 - day)} />
      <Tag x={540} y={236} on={pop(t, T.messy - 0.1)} size={48}>կապված է դրվագների հետ</Tag>
    </>
  );
};

// ================================================================ doctor
// the sun comes in; nothing happened to her: the stone breaks off by itself
const Morning: React.FC<ShotP> = ({ t, T }) => {
  const day = smooth((t - T.doc.start + 0.1) / 1.2), a = T.self + 0.12, free = smooth((t - a) / 0.35), sit = smooth((t - T.pass + 0.02) / 0.42), s = Math.sin(t * 4), hug = 0;
  const pose = lie({ sit, hands: sit > 0.5 ? [[-0.42, 1.44 + 0.03 * s, 0.0], [0.4, 1.47 + 0.03 * s, 0.0]] : undefined, face: { smile: lerp(0.25, 1, free), brow: 0.5, blush: 0.5 + hug } }), st = gaze(t, [[0, 0, 0], [T.doc.start + 0.5, 0.45, 0.05], [T.safe + 0.2, -0.3, 0], [T.self - 0.2, 0, -0.35], [T.pass, 0.1, 0]]);
  const cam = shotAt(t, [{ at: 0, c: [-0.16, 0.9, -0.2], h: 1.9, yaw: 0.46, pitch: 0.34 }, { at: T.doc.start, dur: 2.2, c: [-0.06, 0.9, -0.26], h: 1.66, yaw: 0.2 }, { at: T.self - 0.1, dur: 1.2, c: [0, 1.0, -0.16], h: 1.95, yaw: 0.06, pitch: 0.26 }]);
  return (
    <>
      <Night view={cam} day={day} pane={[1.4, 2.4]}>
        <Room t={t} day={day} />
        <Sleeper pose={pose} sit={sit} stone={1 - free} eyes={{ open: 1, ...st }} breath={0.012 * Math.sin(t * 2.4)} hands={sit > 0.5 ? HANDSUP : undefined} />
        <Chips pose={pose} k={(t - a) / 1.05} sit={sit} />
        <Cat at={[0.12, onQuilt(pose, 0.12, 0.44, sit) - 0.02, 0.44]} yaw={-0.4} t={t} s={1.05} eyes={t > a + 0.2 && t < a + 1.1 ? 1 : 0} up={during(t, a + 0.15, a + 1.2, 0.15)} />
      </Night>
      <Tag x={540} y={236} on={pop(t, T.safe - 0.05)} size={58} bg="#BFE8E1">վտանգավոր չէ</Tag>
    </>
  );
};
const May: React.FC<{ on: number }> = ({ on }) => <Tag x={540} y={236} on={on} size={54} bg="#BFE8E1">կարող է օգնել</Tag>;
// a cuckoo clock over the bed: the bird calls at eleven, seven little moons in a row, one for every night
const cuckooGeo = () => build("sp-cuckoo", () => {
  const W = "#8D5B3C", D = "#6B4229", G = "#6FA054", p: Part[] = [{ g: BX(0.5, 0.5, 0.2, 0.02), c: W, at: [0, 0, 0] }];
  for (const s of [-1, 1]) { p.push({ g: BX(0.44, 0.06, 0.28, 0.015), c: D, at: [s * 0.165, 0.34, 0.02], rot: [0, 0, -s * 0.72] }); for (let i = 0; i < 4; i++) p.push({ g: RND(1, 12), c: i % 2 ? G : "#84B567", at: [s * 0.27, 0.2 - 0.14 * i, 0.09], s: [0.075, 0.045, 0.025], rot: [0, 0, s * (0.9 - 0.3 * i)] }); }
  p.push({ g: new THREE.ExtrudeGeometry(new THREE.Shape([[-0.25, 0], [0.25, 0], [0, 0.23]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.18, bevelEnabled: false }), c: W, at: [0, 0.24, -0.09] }, { g: BX(0.17, 0.18, 0.02, 0.01), c: "#2B1E1A", at: [0, 0.2, 0.105] }, { g: CY(0.03, 0.05, 6), c: "#D7263D", at: [0, 0.4, 0.11], rot: [Math.PI / 2, 0, 0] }, { g: BX(0.46, 0.05, 0.22, 0.012), c: D, at: [0, -0.26, 0.01] });
  return p;
});
const birdGeo = () => build("sp-bird", () => [{ g: RND(1, 18), c: "#F2A541", s: [0.055, 0.052, 0.075] }, { g: RND(0.045, 16), c: "#F2A541", at: [0, 0.055, 0.045] }, { g: CY(0.018, 0.05, 10, 0.002), c: "#D7463D", at: [0, 0.05, 0.105], rot: [Math.PI / 2, 0, 0] }, ...[-1, 1].flatMap((s): Part[] => [{ g: SP(0.011), c: "#2B2530", at: [s * 0.028, 0.066, 0.078] }, { g: RND(1, 12), c: "#D98A2F", at: [s * 0.055, 0.0, -0.01], s: [0.014, 0.035, 0.05] }]), { g: CY(0.044, 0.1, 14, 0.004), c: "#5B8DEF", at: [0.0, 0.125, 0.03], rot: [-0.25, 0, -0.15] }, { g: RND(0.016, 10), c: "#FFFFFF", at: [0.012, 0.175, 0.015] }]);
const SameHour: React.FC<ShotP> = ({ t, T }) => {
  const out = pop(t, T.may + 0.02) * (0.75 + 0.25 * Math.cos(Math.max(0, t - T.may) * 9)), sw = 0.32 * Math.sin(t * 4.4), pose = lie({ lean: -1.2, face: { smile: 0.8, blush: 0.6, brow: 0.2 }, head: { pitch: 0.3 } }), sleep = smooth((t - T.reg - 0.1) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0.04, 1.42, -0.6], h: 2.35, yaw: 0.3, pitch: 0.16 }, { at: T.may - 0.1, dur: 2.0, c: [0, 1.4, -0.6], h: 2.08, yaw: 0.04, pitch: 0.14 }]);
  return (
    <>
      <Night view={cam} at={[0, 1.4, -0.6]} pane={[1.5, 1.5]}>
        <Room t={t} rug={false} stand={false} lamp={1 - 0.75 * sleep} />
        <group position={[0, 1.9, -1.27]}>
          <Built g={cuckooGeo()} /><mesh position={[0, -0.05, 0.105]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFF6E2")}><cylinderGeometry args={[0.165, 0.165, 0.02, 40]} /></mesh>{Array.from({ length: 12 }, (_, i) => <Ball key={i} at={[0.135 * Math.sin((i * Math.PI) / 6), -0.05 + 0.135 * Math.cos((i * Math.PI) / 6), 0.118]} r={i % 3 ? 0.008 : 0.013} mat={clay("#6B4229")} shadow={false} />)}
          <Seg a={[0, -0.05, 0.125]} b={[-0.045, -0.05 + 0.078, 0.125]} r={0.012} mat={clay("#2B2530")} shadow={false} /><Seg a={[0, -0.05, 0.128]} b={[0, 0.07, 0.128]} r={0.009} mat={clay("#2B2530")} shadow={false} />
          <Built g={birdGeo()} at={[0, 0.165, 0.1 + 0.17 * out]} scale={1.1 * Math.max(0.01, out)} /><Seg a={[0, 0.14, 0.08]} b={[0, 0.14, 0.08 + 0.15 * out]} r={0.01} mat={metal(BRASS)} />
          <group position={[0, -0.26, 0.03]} rotation={[0, 0, sw]}><Seg a={[0, 0, 0]} b={[0, -0.2, 0]} r={0.008} mat={metal(BRASS)} /><Ball at={[0, -0.22, 0]} r={[0.05, 0.05, 0.015]} mat={metal(BRASS)} /></group>
        </group>
        {/* seven nights, the same moon */}
        {Array.from({ length: 7 }, (_, i) => { const k = pop(t, T.may + 0.12 + 0.13 * i); return <group key={i} position={[(i - 3) * 0.2, 1.33, -1.385]}><RBox at={[0, 0, 0]} size={[0.17, 0.17, 0.02]} r={0.03} mat={clay("#22345E")} />{k > 0.02 ? <Ball at={[0, 0, 0.014]} r={[0.055 * k, 0.055 * k, 0.012]} mat={clay("#FFF6D6", { emissive: "#FFEFB8", glow: 0.8 })} shadow={false} /> : null}</group>; })}
        <Sleeper pose={pose} eyes={{ open: 1 - sleep, pitch: 0.35 * (1 - sleep) }} breath={0.014 * Math.sin(t * 2.2)} />
      </Night>
      <May on={pop(t, T.may)} />
      <Tag x={540} y={1056} on={pop(t, T.reg)} size={50}>կանոնավոր քուն</Tag>
    </>
  );
};
const OnTheSide: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.back - 0.35) / 0.8), pose = lie({ lean: lerp(-1.28, -1.36, k), head: { pitch: 0.12 }, kick: [0, 0.35 * k], hands: [mix3([-0.31, 0.685, -0.12], [-0.06, 0.92, -0.2], k), mix3([0.31, 0.685, -0.12], [0.1, 0.92, -0.3], k)], face: { smile: 0.7, blush: 0.6 } }), hop = bump(t, T.back + 0.42, 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.66, 0.0], h: 2.1, yaw: 0.2, pitch: 0.78 }, { at: T.back - 0.4, dur: 2.2, c: [0.04, 0.7, -0.1], h: 1.8, yaw: 0.52, pitch: 0.62 }]);
  return (
    <>
      <Night view={cam} pane={[0.9, 1.6]} at={[0, 0.8, -0.2]}>
        <Room t={t} />
        <Sleeper pose={pose} side={-1.12 * k} eyes={{ open: 0 }} breath={0.014 * Math.sin(t * 2.2)} />
        <Cat at={[lerp(0.1, -0.33, k), lerp(onQuilt(pose, 0.1, 0.3), 0.6, k) + 0.22 * hop, lerp(0.34, 0.2, k)]} yaw={-0.4} t={t} s={1.05} eyes={hop > 0.1 ? 1 : 0} up={hop} />
      </Night>
      <May on={1} />
      <Tag x={540} y={1056} on={pop(t, T.back)} size={50}>ոչ մեջքի վրա</Tag>
    </>
  );
};
// the month on the wall has more and more marked nights; grandmother comes and sits down beside her
const GRANNY: ToyLook = { top: "#9A6FB0", sleeve: "#9A6FB0", legs: "#5A4A6E", shoes: "#D9708C", skin: "#F0C29C", hair: "#ECE8E2", style: "bun", logo: false };
const Again: React.FC<ShotP> = ({ t, T }) => {
  const marks = [3, 9, 12, 17, 20, 23, 26], k = smooth((t - T.worry + 0.35) / 0.45), g = smooth((t - T.rep + 0.35) / 0.6);
  const pose: ToyPose = { hip: -0.3, lean: 0.12 + 0.05 * k, side: -0.05 * k, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [-0.1, 0.68, 0.32], pole: [-1, -0.6, 0.1] }, { to: [0.1, 0.68, 0.34], pole: [1, -0.4, 0] }], head: { yaw: lerp(-0.5, 0.3, k), pitch: lerp(-0.12, 0.12, k), roll: -0.14 * k }, face: { smile: -0.5 + 0.7 * k * g, brow: 0.5, worry: 0.7, blush: 0.4 } };
  const gx = lerp(1.5, 0.42, g), gp: ToyPose = { hip: -0.3, lean: 0.06, side: 0.05, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: mix3([-0.2, 0.75, 0.3], [-0.5, 1.2, -0.12], smooth((g - 0.6) / 0.4)), pole: [-0.4, 0.3, -1] }, { to: [0.0, 0.8, 0.34], pole: [1, -0.4, 0] }], head: { yaw: -0.6, pitch: 0.1 }, face: { smile: 0.7, brow: 0.3, worry: 0.3, blush: 0.5 } };
  const cam = shotAt(t, [{ at: 0, c: [-0.05, 1.2, 0], h: 2.0, yaw: -0.24, pitch: 0.08 }, { at: T.ifW, dur: 2.9, c: [0, 1.16, 0], h: 1.82, yaw: 0.06, pitch: 0.08 }]);
  return (
    <Night view={cam} day={0.8} pane={[1.6, 1.6]} at={[0, 1.0, 0]} grade={0.25}>
      <RBox at={[0, 2.2, -0.95]} size={[12, 5, 0.1]} r={0.02} mat={clay("#E3D3B8", { rough: 0.95 })} /><Built g={floorGeo()} /><RBox at={[0, 0.07, -0.885]} size={[12, 0.16, 0.04]} r={0.012} mat={clay("#FFFFFF")} /><Window at={[1.12, 1.62, -0.88]} day={1} />
      <group position={[-0.36, 1.68, -0.88]} scale={0.92}>
        <RBox at={[0, 0, 0]} size={[1.06, 0.98, 0.03]} r={0.015} mat={clay("#FFFFFF", { rough: 0.9 })} /><RBox at={[0, 0.41, 0.012]} size={[1.06, 0.17, 0.03]} r={0.015} mat={clay("#3E6E97", { rough: 0.7 })} />
        {Array.from({ length: 28 }, (_, i) => { const x = -0.42 + (i % 7) * 0.14, y = 0.22 - Math.floor(i / 7) * 0.17, n = marks.indexOf(i), on = n < 0 ? 0 : pop(t, T.ifW + 0.2 + n * 0.17); return <group key={i} position={[x, y, 0.022]}><RBox at={[0, 0, 0]} size={[0.115, 0.135, 0.012]} r={0.01} mat={clay("#DDE6EE", { rough: 0.8 })} shadow={false} />{on > 0.02 ? <Ball at={[0, 0, 0.014]} r={[0.046 * on, 0.046 * on, 0.014]} mat={gloss(FEAR)} /> : null}</group>; })}
      </group>
      {/* the side of her bed */}
      <RBox at={[0.1, 0.27, -0.2]} size={[2.5, 0.07, 0.95]} r={0.02} mat={clay("#C6CED8")} /><RBox at={[0.1, 0.4, -0.2]} size={[2.46, 0.2, 0.92]} r={0.07} mat={clay("#FFFDF6", { rough: 0.95 })} /><RBox at={[0.62, 0.43, -0.2]} size={[1.3, 0.2, 0.98]} r={0.08} mat={clay("#C9553F", { rough: 0.95 })} /><RBox at={[0.62, 0.445, -0.2]} size={[0.34, 0.2, 0.99]} r={0.08} mat={clay("#EBC99B", { rough: 0.95 })} />
      <Cat at={[-0.86, 0.5, -0.12]} yaw={-0.2} t={t} s={1.0} />
      <EyePerson at={[-0.12, 0.03, 0.06]} yaw={0.1} look={GIRL} pose={pose} eyes={{ iris: IRIS, yaw: lerp(-0.4, 0.45, k), pitch: lerp(0.2, 0, k) }} onHead={<Fringe />} />
      <EyePerson at={[gx, 0.03 + 0.06 * Math.abs(Math.sin(g * 9)) * (1 - g), 0.06]} yaw={-0.12} look={GRANNY} pose={gp} eyes={{ iris: "#5B7A8E", yaw: -0.4 }} onHead={<Glasses />} onTorso={<Lathe at={[0, 0.2, 0]} name="sp-shawl" pts={[[0.215, 0], [0.225, 0.02], [0.2, 0.18], [0.13, 0.3], [0.08, 0.33]]} scale={[1, 1, 0.8]} mat={clay("#E9D3A6", { rough: 1, side: THREE.DoubleSide })} />} />
    </Night>
  );
};
const DOC: ToyLook = { top: "#FFFFFF", legs: "#3E6E97", shoes: "#FFFFFF", skin: "#EDB98F", hair: "#6B3A2E", style: "bun", logo: false };
// a doctor's room: a window with a garden, a chart of a night, a desk lamp, a plant
const officeGeo = () => build("sp-office", () => {
  const p: Part[] = [{ g: BX(12, 5, 0.1), c: "#A9CFC4", at: [0, 2.4, -1.25] }, { g: BX(12, 0.95, 0.05), c: "#86B5A9", at: [0, 0.47, -1.19] }, { g: BX(12, 0.06, 0.08), c: "#E4F1ED", at: [0, 0.97, -1.17] }, { g: BX(12, 0.1, 15.6), c: "#D8C3A5", at: [0, -0.05, 6.2] }];
  for (let i = 0; i < 28; i++) p.push({ g: BX(12, 0.004, 0.014), c: "#C2AB8B", at: [0, 0.001, -1.0 + 0.5 * i] });
  p.push({ g: BX(0.96, 0.76, 0.04, 0.01), c: "#FFFFFF", at: [0, 1.78, -1.19] }, { g: BX(0.86, 0.66, 0.045), c: "#22345E", at: [0, 1.78, -1.19] });
  // a night in steps on the chart, a moon
  let x = -0.36; for (const [w, y] of [[0.1, 0.12], [0.12, -0.06], [0.1, -0.2], [0.12, -0.04], [0.1, 0.06], [0.12, -0.1], [0.08, 0.1]]) { p.push({ g: BX(w, 0.022, 0.05), c: "#7FE0D0", at: [x + w / 2, 1.78 + y, -1.186] }); x += w; } p.push({ g: RND(1, 18), c: "#FFF6D6", at: [0.3, 2.0, -1.165], s: [0.06, 0.06, 0.012] });
  // window to the garden
  p.push({ g: BX(0.8, 1.0, 0.05, 0.01), c: "#FFFFFF", at: [1.22, 1.75, -1.19] }, { g: BX(0.68, 0.88, 0.055), c: "#BFE5F7", at: [1.22, 1.75, -1.19] }, { g: RND(1, 18), c: "#7DB862", at: [1.08, 1.42, -1.16], s: [0.2, 0.12, 0.01] }, { g: RND(1, 18), c: "#94C56E", at: [1.38, 1.4, -1.158], s: [0.16, 0.1, 0.01] }, { g: BX(0.03, 0.88, 0.07), c: "#FFFFFF", at: [1.22, 1.75, -1.17] });
  p.push({ g: CY(0.12, 0.24, 20, 0.16), c: "#C46A4A", at: [-1.3, 0.12, -0.7] }); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.12 + 0.05 * (i % 3), h = 0.42 + 0.05 * i; p.push({ g: RND(0.1, 14), c: i % 3 ? "#5E9A58" : "#7DB86A", at: [-1.3 + Math.cos(a) * r, h, -0.7 + Math.sin(a) * r * 0.8], s: [0.7, 1.5, 0.5], rot: [0.3 * Math.sin(a), a, 0.6 * Math.cos(a)] }); }
  // a low table with a glass of water and tissues
  p.push({ g: CY(0.2, 0.03, 34), c: "#B98A62", at: [0, 0.5, 0.05] }, { g: CY(0.02, 0.5, 10), c: "#8D6248", at: [0, 0.25, 0.05] }, { g: BX(0.14, 0.07, 0.1, 0.012), c: "#7FA8D9", at: [0.05, 0.55, 0.05] }, { g: CY(0.03, 0.09, 6, 0.004), c: "#FFFFFF", at: [0.05, 0.62, 0.05] }, { g: CY(0.028, 0.09, 16), c: "#D3EEF7", at: [-0.09, 0.56, 0.09] });
  return p;
});
const Doctor: React.FC<ShotP> = ({ t, T }) => {
  const g = Math.sin(t * 5), S0: ToyPose = { hip: -0.335, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }] }, cam = shotAt(t, [{ at: 0, c: [0.06, 1.1, 0], h: 2.05, yaw: -0.26, pitch: 0.08 }, { at: T.worth - 0.45, dur: 1.8, c: [0.04, 1.14, 0], h: 1.75, yaw: 0.02 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.4} floor={false} bg="#A9CFC4" light={2.6} ambient={0.88} shade={0.75} keyColor="#FFF0D6" keyDir={[2.8, 4.8, 5]}>
        <Built g={officeGeo()} />
        <Chair at={[-0.58, 0, -0.05]} yaw={0.95} color="#D98F3D" /><Chair at={[0.58, 0, -0.05]} yaw={-0.95} color="#3E6E97" />
        <EyePerson at={[-0.58, 0, -0.05]} yaw={0.95} look={{ ...GIRL, legs: "#4A5578", shoes: "#FFFFFF" }} pose={{ ...S0, lean: 0.06, arms: [{ to: [-0.12, 0.64, 0.3], pole: [-1, -0.4, -0.2] }, { to: [0.17, 0.94 + 0.03 * g, 0.36], pole: [1, -0.5, 0] }], head: { yaw: -0.25 }, face: { smile: 0.4, open: 0.3 * Math.abs(Math.sin(t * 8)), brow: 0.4, worry: 0.2, blush: 0.4 } }} eyes={{ iris: IRIS, yaw: 0.25 }} onHead={<Fringe />} />
        <EyePerson at={[0.58, 0, -0.05]} yaw={-0.95} look={DOC} pose={{ ...S0, lean: 0.12, arms: [{ to: [-0.1, 0.86, 0.34], pole: [-1, -0.5, -0.2] }, { to: [0.06 + 0.02 * Math.sin(t * 11), 0.92, 0.32], pole: [1, -0.5, -0.2] }], head: { yaw: 0.25, pitch: 0.04 + 0.08 * Math.sin(t * 6) }, face: { smile: 0.9, brow: 0.2 } }} eyes={{ iris: "#3B6B4A", yaw: -0.25, open: 0.9 }} onHead={<Glasses />} onTorso={<><CoatFront shirt="#5CC4B7" /><Stetho /></>}>
          <CoatSkirt2 /><RBox at={[-0.04, 0.86, 0.42]} size={[0.24, 0.02, 0.3]} r={0.008} rot={[-0.5, 0, 0]} mat={clay("#C98A4A")} /><RBox at={[-0.04, 0.874, 0.426]} size={[0.2, 0.01, 0.26]} r={0.003} rot={[-0.5, 0, 0]} mat={clay("#FFFFFF")} />
        </EyePerson>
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
const Dolphin: React.FC<{ t: number; eye: number; eye2?: number; front?: number; cap?: boolean }> = ({ t, eye: eyeR, eye2, front = 0, cap }) => {
  const g = gloss("#6D9ABF", { rough: 0.3, coat: 0.6 }), b = clay("#EAF3F8", { rough: 0.4, coat: 0.4 }), tail = 0.22 * Math.sin(t * 2.6);
  return (
    <group rotation={[0, 0, 0.05 * Math.sin(t * 2.6 + 1)]}>
      <Lathe at={[0, 0, 0]} name="sp-dol" pts={DOL} rot={[0, 0, -Math.PI / 2]} mat={g} /><Ball at={[0.1, -0.05, 0.0]} r={[0.5, 0.165, 0.168]} mat={b} />
      <Seg a={[0.55, -0.045, 0]} b={[0.82, -0.075, 0]} r={0.066} r2={0.034} mat={g} /><Seg a={[0.56, -0.085, 0]} b={[0.79, -0.105, 0]} r={0.045} r2={0.026} mat={b} />
      <Tube name="sp-dmouth" pts={[[0.8, -0.092, 0.03], [0.68, -0.083, 0.056], [0.56, -0.075, 0.085], [0.48, -0.05, 0.135]]} r={0.006} mat={clay("#2F4C66")} shadow={false} />
      {cap ? <group position={[0.34, 0.03, 0]} rotation={[0, 0, -0.12]} scale={0.42}><NightCap /></group> : null}
      {([[1, eyeR], [-1, eye2 ?? eyeR]] as [number, number][]).map(([sd, eye]) => <group key={sd} position={[0.4 + 0.095 * front, 0.05 + 0.03 * front, sd * (0.168 - 0.066 * front)]} rotation={[0, sd > 0 ? 0.35 + 0.85 * front : Math.PI - 0.35 - 0.85 * front, 0]} scale={1.45}><Ball at={[0, 0, 0]} r={[0.05, 0.05, 0.03]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[0.006, 0, 0.018]} r={[0.028, 0.03, 0.018]} mat={gloss("#1B2430")} shadow={false} /><Ball at={[0.016, 0.014, 0.034]} r={0.008} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} />{eye < 0.97 ? <Ball at={[0, 0.03 * eye, 0.006]} r={[0.056, 0.056 * (1 - eye), 0.045]} mat={clay("#6D9ABF", { rough: 0.35, coat: 0.4 })} shadow={false} /> : null}{eye < 0.5 ? <Seg a={[-0.045, -0.008, 0.036]} b={[0.045, -0.008, 0.036]} r={0.006} mat={clay("#2F4C66")} shadow={false} /> : null}</group>)}
      <Fin name="sp-fin1" pts={FINP} at={[-0.05, 0.17, 0]} /><Fin name="sp-fin2" pts={FINP} at={[0.16, -0.12, 0.13]} rot={[2.5, 0, 0.5 + 0.15 * Math.sin(t * 2)]} />
      <group position={[-0.78, 0, 0]} rotation={[0, 0, tail]}><group rotation={[Math.PI / 2 - 0.35, 0, Math.PI / 2]}><Fin name="sp-fluke" pts={FLUKE} at={[0, 0.02, 0]} /></group></group>
    </group>
  );
};
const HALF: [number, number][] = [[0.02, 0.3], [0.16, 0.32], [0.29, 0.24], [0.36, 0.1], [0.35, -0.06], [0.27, -0.2], [0.14, -0.27], [0.02, -0.26]];
const Halves: React.FC<{ a: number; b: number }> = ({ a, b }) => <>{[[-1, a], [1, b]].map(([s, k]) => { const c = hexMix("#5E7FA8", AWAKE, k); return <group key={s} position={[s * 0.028, 0, 0]} scale={[s, 1, 1]}><Puff name="sp-half" pts={HALF} at={[0, 0, 0]} depth={0.1} bevel={0.05} mat={clay(c, { rough: 0.5, emissive: AWAKE, glow: r10(0.45 * k), side: THREE.DoubleSide })} />{[[[0.08, 0.2], [0.17, 0.13], [0.14, 0.02]], [[0.27, 0.12], [0.2, 0.02], [0.27, -0.07]], [[0.07, -0.06], [0.15, -0.1], [0.12, -0.2]]].map((q, i) => <Tube key={i} name={`sp-hv${i}`} pts={q.map(([x, y]) => [x, y, 0.205] as V3)} r={0.013} mat={clay(hexMix("#46648C", "#D9962A", k))} shadow={false} />)}</group>; })}</>;
// a dolphin in a nightcap swims by; then face to face: one half of the brain sleeps, the eye on the other side is shut, and they change places
const DolphinIn: React.FC<ShotP> = ({ t, T }) => {
  const u = smooth((t - T.point.start + 0.25) / 1.9), dy = 0.05 * Math.sin(t * 1.3), cam = shotAt(t, [{ at: 0, c: [-0.1, 0.84, 0], h: 2.5, yaw: -0.4, pitch: 0.02 }, { at: T.point.start, dur: 1.9, c: [0.1, 0.84, 0], h: 2.0, yaw: 0.16, pitch: 0.05 }]);
  return (
    <Sea view={cam} t={t}>
      <group position={[lerp(-1.5, 0.0, u), 0.74 + dy, 0.15]} scale={1.18}><Dolphin t={t * 1.25} eye={1} cap /></group>
      <group position={[lerp(-1.9, -0.55, smooth((t - T.point.start) / 2.4)), 1.42 - dy, -1.0]} scale={0.62}><Dolphin t={t * 1.4 + 1} eye={1} /></group>
    </Sea>
  );
};
const DolphinFace: React.FC<ShotP> = ({ t, T }) => {
  const sw = smooth((t - T.turns + 0.1) / 0.35), b0 = pop(t, T.half - 0.12), dy = 0.03 * Math.sin(t * 1.6), cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0.2], h: 1.95, yaw: 0.22, pitch: 0.02 }, { at: T.half - 0.3, dur: 2.8, c: [0, 0.98, 0.2], h: 1.62, yaw: -0.1, pitch: 0.04 }]);
  return (
    <>
      <Sea view={cam} t={t}>
        <group position={[0, 0.62 + dy, -0.15]} rotation={[0, -Math.PI / 2, 0]} scale={1.5}><Dolphin t={t * 0.8} eye={sw} eye2={1 - sw} front={1} cap /></group>
        {b0 > 0.02 ? <group position={[0, 1.56 + 0.015 * Math.sin(t * 2), 0.1]} scale={0.78 * b0}><Halves a={1 - sw} b={sw} /></group> : null}
      </Sea>
      <Zs p={[lerp(0.32, -0.42, sw), 1.66, 0.25]} view={cam} t={t} on={b0} s={0.5} />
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
// the same night, seen from the ceiling: moonlight, a small bed, a coat on its stand
const OneNight: React.FC<ShotP> = ({ t, T }) => {
  const open = smooth((t - T.take.start - 0.6) / 0.35) * (1 - 0.95 * bump(t, T.cant2 + 0.5, 0.18)), pose = lie({ face: { smile: 0, brow: -0.1, worry: 0.3, blush: 0.45 }, head: { pitch: 0.12 } }), st = aimEyes(headOf([0, 0, 0], 0, pose), [STAND[0], 1.5, STAND[2]]);
  const g = gaze(t, [[0, 0, 0.1], [T.cant2 - 0.6, 0.45, 0.1], [T.cant2 + 0.1, st.yaw, st.pitch], [T.cant2 + 0.8, 0, 0.2]]), cam = shotAt(t, [{ at: 0, c: [-0.1, 0.5, -0.05], h: 3.5, yaw: 0.44, pitch: 0.9 }, { at: T.take.start, dur: 3.7, c: [-0.14, 0.76, -0.22], h: 2.05, yaw: 0.08, pitch: 0.7 }]);
  return (
    <Night view={cam} pane={[0.9, 1.5]} at={[0, 0.8, -0.2]}>
      <Room t={t} />
      <Sleeper pose={pose} stone={1} eyes={{ open, ...g }} breath={0.014 * Math.sin(t * 2.2)} />
      <Cat at={[0.12, onQuilt(pose, 0.12, 0.42) - 0.02, 0.42]} yaw={-0.4} t={t} s={1.05} />
    </Night>
  );
};
// now she knows: a calm face, a wink to the coat
const Calm: React.FC<ShotP> = ({ t, T }) => {
  const calm = smooth((t - T.may2) / 0.7), w = bump(t, T.may2 + 1.15, 0.3), pose = lie({ face: { smile: lerp(0, 0.95, calm), brow: 0, worry: 0.3 * (1 - calm), blush: 0.4 + 0.2 * calm }, head: { pitch: 0.32, roll: -0.05 * w } }), st = aimEyes(headOf([0, 0, 0], 0, pose), [STAND[0], 1.5, STAND[2]]), g = gaze(t, [[0, 0.1, 0], [T.may2 + 0.75, st.yaw, st.pitch], [T.may2 + 1.7, 0, -0.05]]);
  const cam = shotAt(t, [{ at: 0, c: [-0.12, 1.0, -0.42], h: 1.55, yaw: 0.34, pitch: 0.24 }, { at: T.may2 - 0.15, dur: 2.4, c: [-0.08, 0.99, -0.46], h: 1.22, yaw: 0.14 }]);
  return (
    <>
      <Night view={cam} grade={0.8}><Room t={t} /><Sleeper pose={pose} stone={1} eyes={{ open: 1, each: [1 - w, 1], ...g }} breath={0.014 * Math.sin(t * 2.2)} /></Night>
      <Tag x={540} y={236} on={pop(t, T.may2 + 0.15)} size={50}>կարող է լինել քնի կաթված</Tag>
    </>
  );
};
// the old book shuts on him; the red cap sticks out like a bookmark
const BookShut: React.FC<ShotP> = ({ t, T }) => {
  const a = T.none - 0.12, o = 1 - smooth((t - a) / 0.3), sc = smooth((t - T.khip + 0.1) / 0.25), shut = o < 0.12, turn = 0.95 * smooth((t - a - 0.05) / 0.45), w = Math.exp(-Math.max(0, t - a - 0.3) * 3) * Math.sin(t * 34);
  const cam = shotAt(t, [{ at: 0, c: [-0.12, 0.72, 0.05], h: 1.9, yaw: 0.12, pitch: 0.24 }, { at: T.khip - 0.15, dur: 0.6, c: [-0.06, 0.8, 0.05], h: 2.0, yaw: 0.0, pitch: 0.24 }, { at: a, dur: 0.5, c: [0.06, 0.98, 0], h: 2.3, yaw: 0.0, pitch: 0.16 }]);
  return (
    <Warm view={cam}>
      <Folktale t={t} o={o} turn={turn} kh={<Khip at={[-0.3, 0.55, 0.12]} yaw={0.1} s={0.9} look={[0, 0.5]} brow={-1.2 * sc} grin={1 - 1.7 * sc} arms={[[-0.32, lerp(0.05, 0.5, sc), 0.1], [0.32, lerp(0.05, 0.5, sc), 0.1]]} />} />
      {shut ? <group rotation={[0, turn, 0]}><group position={[0, 1.55, 0.5]} rotation={[0.25 + 0.12 * w, 0, 0.1 * w]} scale={[0.5, 1.05, 1.05]}><Lathe at={[0, -0.05, 0]} name="sp-cap" pts={[[0.165, 0], [0.16, 0.05], [0.125, 0.15], [0.075, 0.27], [0.035, 0.37], [0.012, 0.42], [0, 0.425]]} mat={clay("#C2503A", { rough: 0.95 })} /><Ball at={[0, 0.39, 0]} r={[0.06, 0.05, 0.05]} mat={clay("#F3E6CC", { rough: 1 })} /></group></group> : null}
      {shut ? <Poof at={[0.1, 1.72, 0.35]} k={(t - a - 0.2) / 0.5} r={0.34} c="#E9D9B8" /> : null}
    </Warm>
  );
};
// the men get up a little late: a yawn, a stretch, then the lights
const LateMen: React.FC<ShotP> = ({ t, T }) => {
  const w: Record<RoomId, number> = { legL: 0, legR: 0.12, belly: 0.24, armL: 0.36, armR: 0.44 }, a = T.which + 0.12, k = (id: RoomId) => smooth((t - a - w[id]) / 0.16), d = smooth((t - T.which + 0.4) / 1.4);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.72, 0.2], h: 1.6, yaw: 0.22, pitch: 0.03 }, { at: T.are - 0.1, dur: 1.15, c: [0, 0.74, 0.2], h: 1.45, yaw: 0.08 }, { at: T.which - 0.12, dur: 0.95, c: [0, 1.96, 0.2], h: 4.3, yaw: -0.04, pitch: 0.02 }]);
  return (
    <>
      <HouseStage view={cam} t={t} dawn={d}>
        <House t={t} k={k} lamp={1} lever={smooth((t - a + 0.05) / 0.14)} cap={false} smile={t > a ? 1 : 0} eyes={{ open: 1, yaw: 0.15 * Math.sin(t * 2), pitch: t < a ? -0.35 : 0 }}
          act={(id) => k(id) < 0.5 ? (id === "legR" && t > T.are + 0.55 ? { pose: "wave", mood: "yawn", hr: 0.08 * Math.sin(t * 5) } : asleep()) : t < a + w[id] + 0.6 ? { pose: "stretch", mood: "yawn", hr: 0.06 * Math.sin(t * 6) } : { pose: "up", mood: "happy" }}
          brain={{ arms: t > a ? [[-0.46, 0.34, 0.1], [0.46, 0.36, 0.1]] : [[-0.3, 0.0, 0.32], [0.3, 0.0, 0.32]], hop: t > a ? 0.07 * Math.abs(Math.sin(t * 8)) : 0, face: { eyes: 1, smile: 1, brow: 0.5, look: [0, t > a ? 0 : -0.6] } }} />
      </HouseStage>
      <RoomZs view={cam} t={t} on={0.95 * (1 - smooth((t - a + 0.1) / 0.2))} s={0.3} />
    </>
  );
};
// the first thing her hand does: it strokes the cat
const StrokesCat: React.FC<ShotP> = ({ t, T }) => {
  const a = T.late + 0.1, free = 1, sit = 0.86, r = smooth((t - a) / 0.35), st = 0.07 * Math.sin((t - a) * 7), pose = lie({ sit, head: { pitch: 0.24, yaw: 0.32, roll: 0.08 }, hands: [[-0.2, 0.72, 0.3], [lerp(0.4, 0.26, r), lerp(0.9, 0.97, r) + 0.02 * Math.cos((t - a) * 7), 0.33 + st]], face: { smile: 1, brow: 0.4, blush: 0.7 } });
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.02, -0.05], h: 1.72, yaw: 0.36, pitch: 0.24 }, { at: a - 0.1, dur: 1.5, c: [0.04, 1.02, -0.05], h: 1.5, yaw: 0.22 }]);
  return (
    <Night view={cam} day={1} pane={[1.4, 2.4]}>
      <Room t={t} day={1} />
      <Sleeper pose={pose} sit={sit} stone={1 - free} eyes={{ open: 0.94, yaw: 0.3, pitch: -0.34 }} hands={[{ i: 0, dir: [0.2, -0.3, 1], up: [-0.1, 1, 0.25], pose: "flat" }, { i: 1, dir: [-0.35, -0.35, 0.8], up: [0.1, 1, 0.3], pose: "flat" }]} />
      <Cat at={[0.2, onQuilt(pose, 0.2, 0.42, sit) - 0.02, 0.42]} yaw={-0.35} t={t} s={1.2} up={0.35} look={-0.2} />
    </Night>
  );
};

const HOOK = "Արթուն ես,|բայց չես շարժվում", CLOSE = "Կան մկաններ, որոնք|մի քիչ ուշ են միանում";
const SceneRaw: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Wake], [T.but0 - 0.15, Stone], [T.seems - 0.12, Someone],
    [T.kh.start - 0.05, Tale], [T.name - 0.22, Peeping], [T.sits - 0.12, Lands], [T.breath - 0.2, NoAir], [T.painter - 0.15, Fuseli], [T.canvas - 0.18, Painting],
    [T.sw.start - 0.05, NotASpirit], [T.all - 0.15, OneSwitch], [T.rem - 0.12, DreamRun], [T.brain - 0.12, SwitchOff], [T.helps - 0.15, DreamOverBed], [T.eyes2 - 0.25, EyesMove], [T.and2 - 0.12, CatRides],
    [T.mis.start - 0.05, Together], [T.on1 + 0.22, Stretch], [T.but - 0.12, LampFirst], [T.awake - 0.12, AwakeStone], [T.swW - 0.15, Stuck], [T.sec - 0.62, FiveMore], [T.stuck - 0.25, FromAbove], [T.fear - 0.5, FearFace], [T.fear2 - 0.2, Projector], [T.hence - 0.12, FromPillow],
    [T.num.start - 0.05, TwoWindows], [T.y11 - 0.12, Hundred], [T.stu - 0.2, Students], [T.other - 0.2, Three], [T.lack - 0.15, UpAllNight], [T.but2 - 0.3, WhyDiffer],
    [T.doc.start - 0.05, Morning], [T.may - 0.15, SameHour], [T.back - 0.25, OnTheSide], [T.ifW - 0.15, Again], [T.worth - 0.7, Doctor],
    [T.point.start - 0.05, DolphinIn], [T.half - 0.3, DolphinFace], [T.andW - 0.1, Jelly], [T.see - 0.2, SeaTV], [T.take.start - 0.05, OneNight], [T.may2 - 0.2, Calm], [T.khip - 0.15, BookShut], [T.are - 0.12, LateMen], [T.late + 0.12, StrokesCat], [end + 0.25, Wake]];
  // a short dip on every cut: dark between two nights, cream where a bright picture is on one side
  const bright = new Set<React.FC<ShotP>>([DreamRun, Stretch, Morning, Again, Doctor, DolphinIn, DolphinFace, Jelly, SeaTV, StrokesCat]);
  const cut = plan.slice(1).map(([c], i) => ({ k: 1 - Math.min(1, Math.abs(t - c) / 0.1), day: bright.has(plan[i][1]) || bright.has(plan[i + 1][1]) })).reduce((a, b) => (b.k > a.k ? b : a));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.1, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: cut.day ? "#FFF7EE" : "#0D1434", opacity: clamp01(cut.k) * 0.8 }} />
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
    { t: T.kh.start + 0.1, name: "whoosh" }, { t: T.name - 0.1, name: "pop" }, { t: T.sits + 0.5, name: "thud" }, { t: T.no + 0.12, name: "pop" }, { t: T.press + 0.32, name: "thud" }, { t: T.bed + 0.15, name: "ding" }, { t: T.both - 0.05, name: "chime" }, { t: T.cons2 + 0.08, name: "pluck2" },
    { t: T.mis.end + 0.14, name: "click" }, { t: T.n8 - 0.42, name: "pluck1" }, { t: T.stu + 0.4, name: "pluck3" }, { t: T.but2 + 0.15, name: "pop" }, { t: T.none + 0.12, name: "thud" }, { t: T.which + 0.15, name: "chime" },
  ];
};
export const SLEEP_PARALYSIS: StudioDef = { id: "SleepParalysis3D", short: "sleep_paralysis", raw: RAW, Scene: withFont(SceneRaw), cues, ownTitle: ["hook", "khipilik", "switch", "mismatch", "numbers", "doctor", "long_pointer", "takeaway"] };
