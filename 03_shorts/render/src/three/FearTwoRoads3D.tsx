// fear_two_roads: why the body jumps before we know what scared us (03_shorts/fear_two_roads: script, FACTS.md, PLAN.md). 3D studio (DECISIONS #77); replaces the Manim v2.
// Second director's pass, 24 December 2026: the city of the brain is a small town at night, and one signal becomes two messengers.
//   hook       moonlight, a man with an axe at the door, a heart that leaps out of the blanket; the lamp: a dressing gown and a dustpan
//   question   a race in the stadium: the heart is through the tape long before the light bulb; his head opens: several roads, one is shorter
//   station    the book in bed, a city stands up on the quilt; trams come out of the eye and the ear and reach the main station; the messenger steps out
//   fast       he becomes two: one takes a scooter and a rough copy down the short pink road to the almond, the city's siren, asleep in a nightcap; it goes off
//   taxi       three drivers play backgammon opposite the station; their cabs climb over the quilt: heart, breath, muscles
//   slow       the careful twin takes the tram with the sharp picture; the detective's office; she finds a gown; the siren has long rung
//   evidence   what the rat sees; rats without their hearing cortex still freeze at the sound; in a few patients the almond answers a frightened face within 74 ms
//   why        the brain draws its own plan; two mistakes at one till; two ancestors and a rustle; the empty place at the fire; the siren goes from hand to hand; faces everywhere
//   doubt      many more roads, two scholars pull at the short one; the race again; a burst balloon is a reflex of the brainstem
//   pointer    adrenaline, the long video;  takeaway: the gown, the balloon; he tucks his alarm in, better safe than sorry
// Colours: pink = the alarm and the short road (dashed: for human sight it is still studied), teal = the second, careful look and the long road,
// yellow = the signal itself (messengers, trams, taxis), mint = the dressing gown, grey = the other roads.
import React from "react";
import * as THREE from "three";
import { random, useVideoConfig } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { PAPER, clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, H, HeadMesh, joints, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Tube, W, clay, curveAt, fade, gloss, metal, screenOf, shotAt, walk } from "./studio";
import type { StudioProps, ToyLook, ToyPose } from "./studio";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { HeadSection } from "./anatomy";
import { Air, Soft } from "./parts/air";
import { EYE, EyePerson, aimEyes, headOf } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies, Folk } from "./parts/folk";
import type { Body } from "./parts/folk";
import { Call } from "./parts/labels";
import { ARCH, BX, Built, CY, build, hexMix, once, painted } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Peep } from "./parts/peep";
import { Arcs } from "./parts/sound";
import { CoatFront, Glasses, Table } from "./parts/things";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Ararat, Car, Sky } from "./parts/winter";
import RAW from "../data/fear_two_roads.json";

const ALARM = "#EC5A92", CALM = "#1E9C8C", SIG = "#FFC91F", MINT = "#8FDCC4", RED = "#D7263D", WOOD = "#C99160";
const CALM_L = "#BDE6DF", ALARM_L = "#F9CBDC";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const PJ: ToyLook = { top: "#8FB4E6", legs: "#8FB4E6", shoes: PAPER.skin, hair: "#4A3428", logo: false };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const lab = (t: number, a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.2));
const beatK = (t: number, hz: number) => Math.pow(Math.abs(Math.sin(t * Math.PI * hz)), 5); // a heart's thump
const r10 = (k: number) => Math.round(k * 10) / 10;

const times = (S: Timeline) => ({
  axe: S.at("hook", "կացնով"), heart: S.at("hook", "Սիրտդ"), see: S.at("hook", "հասկանում"), gown: S.at("hook", "խալաթն"),
  q: S.beat("question"), sooner: S.at("question", "շուտ"), reacted: S.at("question", "արձագանքեց"), got: S.at("question", "հասկացար"), known: S.at("question", "Հայտնի"), sig: S.at("question", "ազդանշանը"), roads: S.at("question", "ճանապարհով"), oneR: S.at("question", "մեկն"), shortQ: S.at("question", "կարճ"),
  st: S.beat("station"), brain: S.at("station", "ուղեղը"), city: S.at("station", "քաղաք"), seen: S.at("station", "Տեսածիդ"), heard: S.at("station", "լսածիդ"), arrive: S.at("station", "հասնում"), main: S.at("station", "գլխավոր"), thal: S.at("station", "թալամուսն"),
  fast: S.beat("fast"), from: S.at("fast", "կայարանից"), shortF: S.at("fast", "կարճ"), leads: S.at("fast", "տանում"), almond: S.at("fast", "նշաձև"), alarmW: S.at("fast", "ահազանգը", 0), that: S.at("fast", "Այդ"), only: S.at("fast", "միայն"), coarse: S.at("fast", "կոպիտ"), door: S.at("fast", "դռան"), size: S.at("fast", "մարդու"), thing: S.at("fast", "բան"), on: S.at("fast", "միանում"),
  taxi: S.beat("taxi"), hypo: S.at("taxi", "հիպոթալամուսը"), rank: S.at("taxi", "տաքսիների"), order: S.at("taxi", "հրամանը"), body: S.at("taxi", "ամբողջ"), heartT: S.at("taxi", "Սիրտդ"), breath: S.at("taxi", "շնչառությունդ"), musc: S.at("taxi", "մկաններդ"), tense: S.at("taxi", "լարվում"),
  slow: S.beat("slow"), longer: S.at("slow", "երկար"), toCx: S.at("slow", "կեղև"), cortex: S.at("slow", "Կեղևը"), det: S.at("slow", "խուզարկուն"), exam: S.at("slow", "զննում"), comp: S.at("slow", "համեմատում"), concl: S.at("slow", "եզրակացնում"), itsGown: S.at("slow", "խալաթ"), but: S.at("slow", "Բայց"), rung: S.at("slow", "հնչել"),
  ev: S.beat("evidence"), rats: S.at("evidence", "առնետները"), whose: S.at("evidence", "որոնց"), damaged: S.at("evidence", "վնասված"), still: S.at("evidence", "այնուամենայնիվ"), freeze: S.at("evidence", "քարանալ"), paired: S.at("evidence", "զուգակցվում"), shock: S.at("evidence", "հոսանքի"), pats: S.at("evidence", "հիվանդների"), rec: S.at("evidence", "գրանցումներում"), almE: S.at("evidence", "նշաձև"), faceE: S.at("evidence", "վախեցած"), starts: S.at("evidence", "սկսվում"), tenth: S.at("evidence", "տասներորդից"), visual: S.at("evidence", "տեսողական"),
  why: S.beat("why"), maybe: S.at("why", "Հնարավոր"), cost: S.at("why", "սխալի"), price: S.at("why", "գինը"), imagine: S.at("why", "Պատկերացրու"), ago: S.at("why", "հազարավոր"), bush: S.at("why", "Թփերում"), rustle: S.at("why", "խշխշում"), first: S.at("why", "Մեկը"), lion: S.at("why", "առյուծ", 0), runs: S.at("why", "փախչում"), other: S.at("why", "Մյուսը"), check: S.at("why", "ստուգելու"), wind: S.at("why", "քամին"), vain: S.at("why", "իզուր"), but2: S.at("why", "Բայց"), really: S.at("why", "իսկապես"), lion2: S.at("why", "առյուծ", 1), second: S.at("why", "երկրորդը"), gone: S.at("why", "վերադառնում"), genes: S.at("why", "գեները"), passes: S.at("why", "փոխանցում"), firstW: S.at("why", "առաջինը"), so: S.at("why", "Դրա"), danger: S.at("why", "վտանգ"), faces: S.at("why", "դեմքեր"), arent: S.at("why", "չկան"), twoD: S.at("why", "երկու", 2), dots: S.at("why", "կետն"), curve: S.at("why", "կոր"), isFace: S.at("why", "դեմք", 1),
  doubt: S.beat("doubt"), no: S.at("doubt", "Ոչ"), more: S.at("doubt", "Ճանապարհները"), many: S.at("doubt", "շատ"), human: S.at("doubt", "մարդու"), much: S.at("doubt", "ինչքան"), argue: S.at("doubt", "վիճում"), butD: S.at("doubt", "Բայց"), react: S.at("doubt", "պաշտպանական"), can: S.at("doubt", "կարող"), begin: S.at("doubt", "սկսվել"), aware: S.at("doubt", "գիտակցաբար"), ex: S.at("doubt", "Օրինակ"), burst: S.at("doubt", "պայթած"), leap: S.at("doubt", "վեր"), stem: S.at("doubt", "ուղեղի"), reflex: S.at("doubt", "ռեֆլեքս"), ratsD: S.at("doubt", "առնետների"), eight: S.at("doubt", "8"),
  ptr: S.beat("long_pointer"), adr: S.at("long_pointer", "ադրենալինը"), whyP: S.at("long_pointer", "ինչու"), once: S.at("long_pointer", "միանգամից"), only2: S.at("long_pointer", "ընդամենը"), look: S.at("long_pointer", "տե՛ս"),
  take: S.beat("takeaway"), gown2: S.at("takeaway", "Խալաթից"), pop2: S.at("takeaway", "փուչիկից"), jump2: S.at("takeaway", "վեր"), shame: S.at("takeaway", "ամաչիր"), works: S.at("takeaway", "Պաշտպանությունդ"), better: S.at("takeaway", "Ավելի"), sorry: S.at("takeaway", "ափսոս"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ on the page
// a title on a dark wall: a white first line with a dark rim, the channel's highlighter under the second
const RIMT = [...Array.from({ length: 16 }, (_, i) => `${(5.5 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(5.5 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 #1B2347`), "0 6px 18px #10163490"].join(", ");
const DTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 84 }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 60, width: 960, top: 160, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
    {text.split("|").map((l, i, L) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1190 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 24px 4px", borderRadius: 14, whiteSpace: "nowrap", color: i === L.length - 1 ? "#2E2933" : "#FFFFFF", textShadow: i === L.length - 1 ? "none" : RIMT,
      background: i === L.length - 1 ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span></div>)}
  </div>
);
// the standing notes: small tags in a corner of the picture
const Note: React.FC<{ on: number; x?: number; y?: number; children: React.ReactNode; bg?: string }> = ({ on, x = 830, y = 350, children, bg = "#FFFFFF" }) => <Tag x={x} y={y} on={on} size={32} bg={bg}>{children}</Tag>;

// ================================================================ small shapes
const sp = () => once("fr-sp", () => new THREE.SphereGeometry(1, 34, 24));
const limb = (a: V3, b: V3, r: number, r2: number, c: string): Part => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
  return { g: new THREE.CylinderGeometry(r2, r, L, 22), c, at: A.add(B).multiplyScalar(0.5).toArray() as V3, rot: [e.x, e.y, e.z] };
};
const HEARTP: [number, number][] = [[0, -0.19], [0.1, -0.1], [0.17, 0.0], [0.175, 0.085], [0.115, 0.14], [0.047, 0.127], [0, 0.075], [-0.047, 0.127], [-0.115, 0.14], [-0.175, 0.085], [-0.17, 0.0], [-0.1, -0.1]];
const HeartB: React.FC<{ s?: number; c?: string }> = ({ s = 1, c = "#E8365F" }) => <group scale={s}><Puff name="fr-heart" pts={HEARTP} at={[0, 0, -0.07]} depth={0.05} bevel={0.045} mat={gloss(c, { emissive: c, glow: 0.25 })} /><Ball at={[-0.09, 0.075, 0.055]} r={[0.03, 0.022, 0.012]} rot={[0, 0, 0.6]} mat={clay("#FFFFFF", { opacity: 0.75 })} shadow={false} /></group>;
const BOLT: [number, number][] = [[0.12, 0.5], [-0.24, -0.06], [-0.03, -0.06], [-0.14, -0.5], [0.26, 0.12], [0.05, 0.12], [0.26, 0.5]];
const Bolt: React.FC<{ at: V3; s: number; rot?: number; yaw?: number; c?: string }> = ({ at, s, rot = 0, yaw = 0, c = SIG }) => s <= 0.01 ? null : <group position={at} rotation={[0, yaw, rot]} scale={s}><Puff name="fr-bolt" pts={BOLT} at={[0, 0, -0.05]} depth={0.06} bevel={0.025} smooth={false} mat={gloss(c, { emissive: "#FFB300", glow: 0.55 })} /></group>;
const QM: V3[] = [[-0.3, 0.56, 0], [-0.24, 0.82, 0], [0, 0.95, 0], [0.26, 0.82, 0], [0.28, 0.56, 0], [0.1, 0.36, 0], [0, 0.18, 0], [0, 0.02, 0]];
const QMark: React.FC<{ at: V3; s: number; c?: string; rot?: V3 }> = ({ at, s, c = ALARM, rot = [0, 0, 0] }) => { const m = gloss(c, { emissive: c, glow: 0.2 }); return s <= 0.02 ? null : <group position={at} scale={s} rotation={rot}><Tube name="fr-q" pts={QM} r={0.09} mat={m} /><Ball at={QM[0]} r={0.09} mat={m} /><Ball at={QM[7]} r={0.09} mat={m} /><Ball at={[0, -0.26, 0]} r={0.115} mat={m} /></group>; };

// ================================================================ people
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose };
type PeopleP = { at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode; aim?: V3; hs?: number; t?: number; seed?: number };
const lim = (x: number, m: number) => Math.max(-m, Math.min(m, x));
const blink = (t: number, seed: number) => { const u = (((t + seed * 1.37) % 3.3) + 3.3) % 3.3; return u < 0.17 ? Math.abs(u - 0.085) / 0.085 : 1; };
// a point of the world in the frame of somebody (or something) that stands at `at` and is turned by `yaw`
const local = (at: V3, yaw: number, p: V3): V3 => { const x = p[0] - at[0], z = p[2] - at[2], c = Math.cos(yaw), s = Math.sin(yaw); return [c * x - s * z, p[1] - at[1], s * x + c * z]; };
// aim: head and eyes turn to this point (hs: how much of it the head does); t: the person blinks
const People: React.FC<PeopleP> = ({ look, pose, hands = [], children, aim, hs = 0.6, t, seed = 0, eyes = {}, at = [0, 0, 0], yaw = 0, scale = 1, ...p }) => {
  let ps = pose, e: EyesP = eyes;
  if (aim) {
    const h = pose.head ?? {}, q = new THREE.Vector3(...aim).applyMatrix4(headOf(at, yaw, { ...pose, head: {} }, scale).invert()).sub(new THREE.Vector3(0, EYE.y, EYE.z));
    ps = { ...pose, head: { yaw: lim(Math.atan2(q.x, q.z) * hs, 1) + (h.yaw ?? 0), pitch: lim(-Math.atan2(q.y, Math.hypot(q.x, q.z)) * hs, 0.55) + (h.pitch ?? 0), roll: h.roll } };
    e = { ...aimEyes(headOf(at, yaw, ps, scale), aim), ...eyes };
  }
  if (t !== undefined) e = { ...e, open: (e.open ?? 0.9) * blink(t, seed) };
  const w = wrists(ps, [0, 0, 0], 0);
  return (
    <EyePerson at={at} yaw={yaw} scale={scale} look={look} pose={ps} eyes={e} {...p}>
      {hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>)}
      {children}
    </EyePerson>
  );
};
const DOWN: ToyPose["arms"] = [{ swing: 0.03, bend: 0.2 }, { swing: 0.03, bend: 0.2 }];
// where the wrist goes so that the palm of a hand that points along `dir` (own frame) lies on the world point p
const wristTo = (at: V3, yaw: number, p: V3, dir: V3): V3 => { const q = local(at, yaw, p), n = 0.085 / Math.hypot(...dir); return [q[0] - dir[0] * n, q[1] - dir[1] * n, q[2] - dir[2] * n]; };
// a coat or a robe below the belt, in the torso's own frame
const Skirt: React.FC<{ c: string }> = ({ c }) => <Lathe at={[0, -0.36, 0]} name="fr-coat" pts={[[0.2, 0], [0.205, 0.02], [0.19, 0.2], [0.17, 0.36], [0.172, 0.42]]} mat={clay(c, { rough: 0.8, side: THREE.DoubleSide })} />;
const Tache: React.FC<{ c: string }> = ({ c }) => <>{[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.01, -0.06, 0.206]} b={[s * 0.075, -0.074, 0.188]} r={0.022} r2={0.016} mat={clay(c, { rough: 0.85 })} /><Seg a={[s * 0.075, -0.074, 0.188]} b={[s * 0.115, -0.052, 0.17]} r={0.016} r2={0.006} mat={clay(c, { rough: 0.85 })} /></group>)}</>;
// the wide flat cap of an old taxi driver
const Flat: React.FC<{ c: string }> = ({ c }) => <group position={[0, 0.17, 0.02]} rotation={[0.08, 0, 0.03]}><mesh material={clay(c, { rough: 0.95 })} castShadow scale={[1, 1, 1.08]}><cylinderGeometry args={[0.285, 0.23, 0.075, 44]} /></mesh><Ball at={[0, 0.035, 0]} r={[0.285, 0.045, 0.305]} mat={clay(c, { rough: 0.95 })} /><Ball at={[0, -0.03, 0.235]} r={[0.17, 0.018, 0.1]} rot={[0.16, 0, 0]} mat={clay(hexMix(c, "#000000", 0.3), { rough: 0.95 })} /></group>;

// the signal: a messenger in yellow. At the station there are suddenly two: 1 the fast one (helmet), 2 the careful one (conductor's cap, glasses)
const SIGL: ToyLook = { top: SIG, legs: "#4A5AA0", hair: "#B5562E", style: "short", logo: false };
const CapY: React.FC<{ c?: string; b?: string }> = ({ c = SIG, b = "#FFFFFF" }) => <group position={[0, 0.12, -0.01]} rotation={[-0.12, 0, 0]}><mesh material={clay(c, { rough: 0.7 })} castShadow><cylinderGeometry args={[0.226, 0.222, 0.1, 44]} /></mesh><Ball at={[0, 0.05, 0]} r={[0.228, 0.075, 0.228]} mat={clay(c, { rough: 0.7 })} /><mesh position={[0, -0.028, 0]} material={clay(b)}><cylinderGeometry args={[0.231, 0.231, 0.03, 44]} /></mesh><Ball at={[0, -0.045, 0.215]} r={[0.17, 0.016, 0.11]} rot={[0.2, 0, 0]} mat={gloss("#2B2F55")} /><Ball at={[0, 0.035, 0.225]} r={[0.036, 0.036, 0.014]} mat={gloss("#FFFFFF")} /><Ball at={[0, 0.035, 0.238]} r={[0.017, 0.017, 0.008]} mat={gloss("#2F8FD6")} /></group>;
const Helmet: React.FC = () => <group><mesh position={[0, 0.045, -0.01]} rotation={[-0.28, 0, 0]} geometry={once("fr-helm2", () => new THREE.SphereGeometry(0.247, 40, 20, 0, Math.PI * 2, 0, 1.36))} material={gloss("#FFFFFF")} castShadow /><mesh position={[0, 0.045, -0.01]} rotation={[-0.28, 0, 0]} geometry={once("fr-helm3", () => new THREE.SphereGeometry(0.25, 12, 20, Math.PI * 1.5 - 0.17, 0.34, 0, 1.36))} material={gloss(ALARM)} /><mesh position={[0, 0.045, -0.01]} rotation={[-0.28, Math.PI, 0]} geometry={once("fr-helm3", () => new THREE.SphereGeometry(0.25, 12, 20, Math.PI * 1.5 - 0.17, 0.34, 0, 1.36))} material={gloss(ALARM)} />
  {[-1, 1].map((q) => <group key={q} position={[q * 0.075, 0.175, 0.2]} rotation={[-0.62, q * 0.22, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#2B2F55")} castShadow><cylinderGeometry args={[0.066, 0.07, 0.04, 30]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={gloss("#8FD3F2", { rough: 0.08, coat: 1, env: 1.4 })}><cylinderGeometry args={[0.052, 0.052, 0.03, 30]} /></mesh></group>)}</group>;
const Sig: React.FC<Omit<PeopleP, "look"> & { kind?: 0 | 1 | 2 }> = ({ kind = 0, onHead, onTorso, ...p }) => (
  <People {...p} look={SIGL} onTorso={<><mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.77, 2.4]} material={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.15 })}><torusGeometry args={[0.168, 0.0105, 10, 44]} /></mesh><Seg a={[0, 0.48, 0.11]} b={[0, 0.02, 0.128]} r={0.007} mat={clay("#C99A12")} shadow={false} />{[-1, 1].map((q) => <Seg key={q} a={[q * 0.02, 0.505, 0.1]} b={[q * 0.085, 0.44, 0.115]} r={0.02} mat={clay("#FFE27A")} />)}{onTorso}</>}
    onHead={<>{kind === 1 ? <Helmet /> : kind === 2 ? <><CapY c="#2F3E86" b={SIG} /><Glasses /></> : <CapY />}{onHead}</>} />
);

// ================================================================ light one can see: pools on the ground, glow round a lamp, beams, moonlight through a window
const poolTex = () => once("fr-pooltex", () => { const k = document.createElement("canvas"); k.width = k.height = 128; const g = k.getContext("2d") as CanvasRenderingContext2D, r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "#FFFFFF"); r.addColorStop(0.3, "#A8A8A8"); r.addColorStop(0.65, "#3A3A3A"); r.addColorStop(1, "#000000"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const x = new THREE.CanvasTexture(k); x.colorSpace = THREE.SRGBColorSpace; return x; });
const addMat = (c: string, o = 1, map?: () => THREE.Texture, id = "pool") => { const q = Math.round(clamp01(o) * 20) / 20; return once(`fr-add|${c}|${q}|${id}`, () => new THREE.MeshBasicMaterial({ map: (map ?? poolTex)(), color: new THREE.Color(c).multiplyScalar(q), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide })); };
const flatG = () => once("fr-flat", () => new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)), wallG = () => once("fr-wallp", () => new THREE.PlaneGeometry(2, 2));
const Pool: React.FC<{ at: V3; r: number | [number, number]; c?: string; k?: number; yaw?: number; up?: boolean }> = ({ at, r, c = "#FFD58A", k = 0.6, yaw = 0, up }) => k <= 0.03 ? null : <mesh geometry={up ? wallG() : flatG()} material={addMat(c, k)} position={at} rotation={[0, yaw, 0]} scale={typeof r === "number" ? [r, up ? r : 1, r] : [r[0], up ? r[1] : 1, r[1]]} renderOrder={3} />;
// the light of a window with six panes, thrown slantwise on a wall
const paneTex = () => once("fr-panetex", () => { const k = document.createElement("canvas"); k.width = 256; k.height = 320; const g = k.getContext("2d") as CanvasRenderingContext2D; g.fillStyle = "#000000"; g.fillRect(0, 0, 256, 320); g.filter = "blur(4px)"; g.fillStyle = "#FFFFFF"; g.transform(1, 0.12, -0.16, 1, 34, 6); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) g.fillRect(22 + i * 90, 12 + j * 88, 78, 76); return new THREE.CanvasTexture(k); });
const shaftGeo = () => once("fr-shaft", () => { const g = new THREE.CylinderGeometry(1, 0.05, 1, 40, 16, true).translate(0, 0.5, 0), P = g.attributes.position, c: number[] = []; for (let i = 0; i < P.count; i++) { const k = Math.pow(1 - clamp01(P.getY(i)), 1.5); c.push(k, k, k); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; });
const shaftMat = (c: string, k: number) => once(`fr-shm${c}${Math.round(k * 40)}`, () => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(c).multiplyScalar(Math.round(k * 40) / 40), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide, toneMapped: false, fog: false }));
// a beam from a to b, r wide at its end (after LondonBombs3D)
const Shaft: React.FC<{ a: V3; b: V3; r: number; k?: number; c?: string }> = ({ a, b, r, k = 1, c = "#FFE3A8" }) => {
  if (k <= 0.03) return null;
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <group position={A} quaternion={q}>{[[1, 0.12], [0.62, 0.12], [0.3, 0.13]].map(([w, o], i) => <mesh key={i} scale={[r * w, L, r * w]} geometry={shaftGeo()} material={shaftMat(c, o * k)} renderOrder={4} />)}</group>;
};
// darker corners and a warm side under the labels
const Grade: React.FC<{ night?: number; from?: number }> = ({ night = 0, from = 20 }) => <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1920, background: `radial-gradient(75% 52% at ${from}% 18%, rgba(255,240,196,${(0.26 * (1 - night)).toFixed(3)}) 0%, rgba(255,240,196,0) 70%), radial-gradient(82% 62% at 50% 54%, rgba(30,18,60,0) 55%, rgba(30,18,60,${lerp(0.2, 0.42, night).toFixed(3)}) 100%)` }} />;

// ================================================================ the gown on its door: a hooded man with an axe, or a hood, a hook and a dustpan
const BODYP: [number, number][] = [[0, 0.3], [0.33, 0.3], [0.325, 0.36], [0.275, 0.8], [0.235, 1.12], [0.265, 1.34], [0.225, 1.47], [0.11, 1.56], [0, 1.57]];
const rAt = (y: number) => { const p = BODYP.slice(1, 8); for (let i = 1; i < p.length; i++) if (y <= p[i][1]) { const u = (y - p[i - 1][1]) / (p[i][1] - p[i - 1][1]); return lerp(p[i - 1][0], p[i][0], u); } return 0.1; };
const DOTS: V3[] = Array.from({ length: 7 }, (_, r) => Array.from({ length: 6 }, (_, i) => { const y = 0.4 + r * 0.155, a = -1.15 + i * 0.46 + (r % 2 ? 0.23 : 0), q = rAt(y); return [Math.sin(a) * q, y, Math.cos(a) * q * 0.5 + 0.002] as V3; })).flat().filter((p) => Math.abs(p[0]) > 0.03);
const AXE: [number, number][] = [[0, -0.075], [0, 0.075], [0.11, 0.1], [0.27, 0.19], [0.31, 0.0], [0.27, -0.19], [0.11, -0.1]];
// flip: the stick hangs on the other side of the gown (between the bed and the door)
const Gown: React.FC<{ k: number; t: number; at?: V3; yaw?: number; s?: number; sway?: number; eyes?: number; flip?: boolean; stick?: boolean }> = ({ k, t, at = [0, 0, 0], yaw = 0, s = 1, sway = 0, eyes = 1, flip, stick = true }) => {
  const c = (day: string, night = "#0E1228") => clay(hexMix(night, day, k), { rough: 0.95, env: r10(0.12 + 0.43 * k) });
  const m = c(MINT), d = c("#5DB99F"), w = c("#FFFFFF"), glint = (1 - k) * eyes, edge = clay("#DDE7FF", { emissive: "#BFD0FF", glow: r10(0.6 + 1.0 * Math.max(0, Math.sin(t * 3))) });
  return (
    <group position={at} rotation={[0, yaw, 0.03 * sway * Math.sin(t * 2.2)]} scale={s} dispose={null}>
      <Lathe at={[0, 0, 0]} name="fr-gown" pts={BODYP} scale={[1, 1, 0.5]} mat={m} />
      {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.215, 1.4, 0.0]} b={[q * 0.32, 1.02, 0.05]} r={0.088} r2={0.095} mat={m} /><Seg a={[q * 0.32, 1.02, 0.05]} b={[q * 0.325, 0.74, 0.08]} r={0.095} r2={0.108} mat={m} /><mesh position={[q * 0.325, 0.66, 0.085]} material={d} castShadow><cylinderGeometry args={[0.112, 0.116, 0.1, 28]} /></mesh>
        <Seg a={[q * 0.085, 1.5, 0.095]} b={[q * 0.02, 1.13, 0.13]} r={0.03} mat={w} /></group>)}
      {/* hood, its hollow, and the hook with two round knobs in it */}
      <Ball at={[0, 1.71, -0.015]} r={[0.19, 0.225, 0.15]} mat={m} /><Ball at={[0, 1.69, 0.055]} r={[0.137, 0.168, 0.095]} mat={c("#2C7564", "#04050C")} />
      <mesh position={[0, 1.69, 0.078]} scale={[1, 1.22, 1]} material={w} castShadow><torusGeometry args={[0.142, 0.024, 12, 44]} /></mesh>
      {k > 0.1 ? <RBox at={[0, 1.73, 0.13]} size={[0.15, 0.05, 0.03]} r={0.012} mat={metal("#D9A93F")} /> : null}
      {[-1, 1].map((q) => <Ball key={q} at={[q * 0.052, 1.73, 0.155]} r={0.021 + 0.004 * glint} mat={clay(hexMix("#FFE9EE", "#F0C75A", k), { emissive: hexMix("#FF3C6E", "#F0C75A", k), glow: r10(1.9 * glint + 0.1), rough: 0.2 })} shadow={false} />)}
      {glint > 0.2 ? <Pool at={[0, 1.73, 0.2]} r={[0.17, 0.1]} up c="#FF2F62" k={0.95 * glint} /> : null}
      <mesh position={[0, 1.11, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.53, 1.4]} material={d} castShadow><torusGeometry args={[0.24, 0.026, 12, 44]} /></mesh>
      <Ball at={[0.05, 1.1, 0.14]} r={[0.036, 0.03, 0.026]} mat={d} /><Seg a={[0.055, 1.09, 0.15]} b={[0.1, 0.72, 0.17]} r={0.019} mat={d} /><Seg a={[0.045, 1.09, 0.15]} b={[0.02, 0.8, 0.165]} r={0.019} mat={d} />
      {k > 0.05 ? <Copies geo={once("fr-dot", () => new THREE.SphereGeometry(1, 14, 10))} mat={w} shadow={false} items={DOTS.map((p) => ({ p, s: [0.026, 0.026, 0.012] as V3 }))} /> : null}
      {/* the "axe": a dustpan on a long stick, hung up next to the gown */}
      {stick ? <group scale={[flip ? -1 : 1, 1, 1]}><group position={[0.41, 0.62, 0.17]} rotation={[0, 0, -0.1]}>
        <Seg a={[0, -0.32, 0]} b={[0, 1.12, 0]} r={0.018} mat={c("#D9A56B", "#4A4260")} /><Ball at={[0, 1.13, 0]} r={0.027} mat={c("#D9A56B", "#4A4260")} />
        <group position={[0.0, 0.97, -0.02]}><Puff name="fr-axe" pts={AXE} depth={0.03} bevel={0.012} smooth={false} mat={k > 0.5 ? gloss("#FF7A4D") : clay("#6A78AE", { rough: 0.22, env: 1.3, metal: 0.4 })} />
          {k > 0.5 ? <>{[-0.1, 0, 0.1].map((y) => <Seg key={y} a={[0.1, y * 0.6, 0.055]} b={[0.27, y * 1.25, 0.055]} r={0.008} mat={clay("#D9542C")} shadow={false} />)}<Seg a={[0.29, -0.17, 0.03]} b={[0.31, 0.0, 0.03]} r={0.016} mat={clay("#3B3642")} /><Seg a={[0.31, 0.0, 0.03]} b={[0.29, 0.17, 0.03]} r={0.016} mat={clay("#3B3642")} /></>
            : <><Seg a={[0.283, -0.175, 0.045]} b={[0.316, 0.0, 0.045]} r={0.009} mat={edge} shadow={false} /><Seg a={[0.316, 0.0, 0.045]} b={[0.283, 0.175, 0.045]} r={0.009} mat={edge} shadow={false} /></>}</group>
      </group></group> : null}
    </group>
  );
};
const DOORX = 1.02, DOORZ = -1.36;
// the window of the bedroom: a night sky with the moon over roofs; outside it stays night when the lamp is on
const nightPane = () => canvasMat("fr-npane", 400, 520, (g) => {
  const q = g.createLinearGradient(0, 0, 0, 520); q.addColorStop(0, "#141C50"); q.addColorStop(0.7, "#3A4A9A"); q.addColorStop(1, "#6A74BE"); g.fillStyle = q; g.fillRect(0, 0, 400, 520);
  for (let i = 0; i < 46; i++) { g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(random(`npx${i}`) * 400, random(`npy${i}`) * 400, 1.4 + 2.4 * random(`npr${i}`), 0, 7); g.fill(); }
  const u = g.createRadialGradient(262, 150, 40, 262, 150, 170); u.addColorStop(0, "#FFF3C8AA"); u.addColorStop(1, "#FFF3C800"); g.fillStyle = u; g.fillRect(0, 0, 400, 520); g.fillStyle = "#FFF3CF"; g.beginPath(); g.arc(262, 150, 62, 0, 7); g.fill(); g.fillStyle = "#EBDCAE"; for (const [x, y, r] of [[240, 135, 11], [282, 168, 15], [276, 122, 7]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = "#1C2454"; for (const [x, w, h] of [[0, 90, 90], [82, 110, 130], [188, 100, 76], [282, 130, 112]]) { g.fillRect(x, 520 - h, w, h); g.beginPath(); g.moveTo(x - 8, 520 - h); g.lineTo(x + w / 2, 520 - h - 44); g.lineTo(x + w + 8, 520 - h); g.fill(); } g.fillStyle = "#FFCF70"; for (const [x, y] of [[30, 465], [112, 430], [150, 470], [214, 478], [318, 440], [356, 440]]) g.fillRect(x, y, 18, 24);
});
const drape = (name: string, w: number, h: number, folds: number, amp: number) => once(`fr-dr|${name}`, () => { const g = new THREE.PlaneGeometry(w, h, folds * 10, 14).translate(w / 2, -h / 2, 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = -P.getY(i) / h; P.setZ(i, amp * (0.55 + 0.45 * y) * Math.sin((x / w) * folds * Math.PI * 2 + 0.5 * Math.sin(y * 3 + x * 5)) + 0.25 * amp * Math.sin((x / w) * folds * 13)); } g.computeVertexNormals(); return g; });
const WALLZ = -1.445;
// the bedroom: k 0 = night, 1 = the lamp is on. table: where the lamp stands; win: the window
const Bedroom: React.FC<{ k: number; t: number; eyes?: number; sway?: number; clock?: number; clockAt?: V3; table?: V3; win?: V3; flip?: boolean; gown?: boolean; pull?: number }> = ({ k, t, eyes = 1, sway = 0, clock, clockAt = [0.02, 2.02, -1.42], table = [-0.15, 0, -1.15], win = [-0.98, 1.82, WALLZ], flip, gown = true, pull = 0 }) => {
  const c = (day: string, night: string, o = {}) => clay(hexMix(night, day, k), { rough: 0.9, ...o });
  return (
    <>
      <RBox at={[0, 2.4, -1.5]} size={[12, 5.4, 0.1]} mat={c("#E9BE96", "#2C3870")} shadow={false} /><RBox at={[0, 0.52, -1.445]} size={[12, 1.04, 0.03]} mat={c("#C98B62", "#232D5E")} shadow={false} /><RBox at={[0, 1.06, -1.43]} size={[12, 0.05, 0.05]} r={0.012} mat={c("#FFF1DC", "#46549A")} /><RBox at={[0, -0.05, 6]} size={[12, 0.1, 16]} mat={c("#A9764C", "#2B2C58")} /><RBox at={[0, 0.07, -1.42]} size={[12, 0.15, 0.05]} mat={c("#FFF1DC", "#3D4A84")} />
      <Built g={build("fr-wallp", () => { const o: Part[] = []; for (let i = 0; i < 22; i++) o.push({ g: BX(0.055, 4.2, 0.012), c: "#FFFFFF", at: [-4.8 + 0.44 * i, 3.18, -1.446] }); for (let i = 0; i < 12; i++) o.push({ g: BX(12, 0.004, 0.014), c: "#FFFFFF", at: [0, 0.001, -1.2 + 0.36 * i] }); return o; })} mat={once(`fr-wpm${r10(k)}`, () => new THREE.MeshStandardMaterial({ color: hexMix("#36447F", "#F2CDA8", k), roughness: 0.95, envMapIntensity: 0.3, transparent: true, opacity: 0.55 }))} shadow={false} />
      {/* the window */}
      <group position={win}><mesh material={nightPane()} position={[0, 0, 0.012]}><planeGeometry args={[0.8, 1.04]} /></mesh>{[-0.42, 0.42].map((x) => <RBox key={x} at={[x, 0, 0.02]} size={[0.07, 1.16, 0.07]} r={0.012} mat={c("#FFFFFF", "#7383C6")} />)}{[-0.54, 0.54].map((y) => <RBox key={y} at={[0, y, 0.02]} size={[0.9, 0.07, 0.07]} r={0.012} mat={c("#FFFFFF", "#7383C6")} />)}<RBox at={[0, 0, 0.02]} size={[0.04, 1.06, 0.045]} r={0.01} mat={c("#FFFFFF", "#7383C6")} /><RBox at={[0, 0.14, 0.02]} size={[0.8, 0.04, 0.045]} r={0.01} mat={c("#FFFFFF", "#7383C6")} /><RBox at={[0, -0.6, 0.08]} size={[1.04, 0.05, 0.2]} r={0.014} mat={c("#FFFFFF", "#6272B4")} />
        <Seg a={[-0.72, 0.68, 0.1]} b={[0.72, 0.68, 0.1]} r={0.017} mat={c("#C9975A", "#3A3F70")} />{[-1, 1].map((q) => <mesh key={q} position={[q * 0.7, 0.67, 0.1 + 0.02 * Math.sin(t * 1.3 + q)]} scale={[-q * 1, 1, 1]} geometry={drape("bed", 0.27, 1.42, 3, 0.03)} material={c("#D9775A", "#3B4690", { side: THREE.DoubleSide })} castShadow />)}</group>
      {/* the door */}
      <RBox at={[DOORX, 1.09, -1.43]} size={[1.16, 2.2, 0.06]} r={0.02} mat={c("#FFFFFF", "#6474B8")} /><RBox at={[DOORX, 1.05, -1.41]} size={[0.98, 2.06, 0.07]} r={0.02} mat={c("#F2E4D0", "#5264A8")} />
      {[[1.52, 0.86], [0.56, 0.72]].map(([y, h]) => <RBox key={y} at={[DOORX, y, -1.375]} size={[0.74, h, 0.03]} r={0.012} mat={c("#E3D0B6", "#435596")} />)}<Ball at={[DOORX - 0.42, 1.0, -1.33]} r={0.04} mat={metal("#D9A93F")} />
      {gown ? <Gown at={[DOORX - 0.04, 0.12, DOORZ + 0.16]} k={k} t={t} eyes={eyes} sway={sway} flip={flip} /> : null}
      {/* moonlight through a second window, behind us */}
      {k < 0.9 ? <mesh geometry={wallG()} material={addMat("#7E98FF", 0.42 * (1 - k), paneTex, "pane")} position={[DOORX - 0.18, 1.32, -1.33]} scale={[0.86, 1.12, 1]} renderOrder={3} /> : null}
      {/* the bedside table with its lamp */}
      <group position={table}><RBox at={[0, 0.26, -0.05]} size={[0.44, 0.52, 0.36]} r={0.03} mat={c(WOOD, "#4A4678")} /><RBox at={[0, 0.34, 0.135]} size={[0.4, 0.18, 0.02]} r={0.01} mat={c("#B07A4C", "#3B3868")} /><Ball at={[0, 0.34, 0.155]} r={0.02} mat={metal("#D9A93F")} />
        <group position={[0, 0.52, 0]}><Lathe at={[0, 0, 0]} name="fr-lamp" pts={[[0, 0], [0.07, 0], [0.075, 0.015], [0.03, 0.05], [0.045, 0.12], [0.02, 0.2], [0.012, 0.26], [0, 0.26]]} mat={c("#D9775A", "#5A4E88")} /><mesh position={[0, 0.35, 0]} castShadow={false} material={clay(hexMix("#6272B4", "#FFE7B0", k), { emissive: "#FFCF6B", glow: r10(1.1 * k), side: THREE.DoubleSide })}><cylinderGeometry args={[0.095, 0.165, 0.22, 36, 1, true]} /></mesh>
          <Seg a={[0.06, 0.26, 0.07]} b={[0.06, 0.12 - 0.05 * pull, 0.07]} r={0.0045} mat={metal("#D9A93F")} /><Ball at={[0.06, 0.11 - 0.05 * pull, 0.07]} r={0.015} mat={metal("#D9A93F")} /></group>
        {k > 0.05 ? <><Soft color="#FFE2A0" pts={[{ p: [0, 0.9, 0.05], r: 0.85, a: 0.5 * k }]} /><Pool at={[0, 1.35, WALLZ + 0.02 - table[2]]} r={[1.1, 0.9]} up c="#FFC46A" k={0.4 * k} /><pointLight position={[0.1, 1.05, 0.4]} color="#FFC777" intensity={2.6 * k} distance={5} decay={1.6} /></> : null}</group>
      {/* a picture, slippers on a rug */}
      <group position={[2.12, 1.78, WALLZ + 0.02]}><RBox at={[0, 0, 0]} size={[0.56, 0.7, 0.04]} r={0.012} mat={c("#FFFFFF", "#6474B8")} /><RBox at={[0, 0, 0.01]} size={[0.44, 0.58, 0.04]} r={0.008} mat={c("#8CC7D9", "#3F5296")} /><Ball at={[-0.03, -0.12, 0.03]} r={[0.2, 0.12, 0.012]} mat={c("#7FAE6B", "#33467E")} shadow={false} /></group>
      {clock === undefined ? null : <group position={clockAt} scale={0.34}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#D9775A")} castShadow><cylinderGeometry args={[1.12, 1.12, 0.2, 60]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.97, 0.97, 0.2, 60]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.82 * Math.sin((i * Math.PI) / 6), 0.82 * Math.cos((i * Math.PI) / 6), 0.14]} size={i % 3 ? [0.045, 0.1, 0.02] : [0.08, 0.17, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay(INKY.dark)} shadow={false} />)}
        <Seg a={[0, 0, 0.17]} b={[0.46 * Math.sin(clock / 12), 0.46 * Math.cos(clock / 12), 0.17]} r={0.055} mat={clay(INKY.dark)} shadow={false} /><Seg a={[0, 0, 0.2]} b={[0.72 * Math.sin(clock), 0.72 * Math.cos(clock), 0.2]} r={0.038} mat={clay(RED)} shadow={false} /></group>}
    </>
  );
};
const Room: React.FC<StudioProps & { k: number }> = ({ k, children, ...p }) => <><Studio at={[0, 1, -0.3]} area={2.8} floor={false} bg={hexMix("#2C3870", "#E9BE96", k)} light={lerp(1.35, 2.2, k)} ambient={lerp(0.5, 0.8, k)} keyColor={hexMix("#A9BBFF", "#FFF0DA", k)} keyDir={[-3.4, 4.2, 4.6]} shade={0.8} {...p}>{children}</Studio><Grade night={1 - k} from={48} /></>;

// the hero in bed, sitting up: in the person's own frame the bed lies along +z; `up` 0-1 is how high the blanket is pulled
const bedGeo = () => build("fr-bed", () => {
  const p: Part[] = [{ g: BX(1.06, 0.16, 2.12, 0.03), c: "#B07A4C", at: [0, 0.27, 0.6] }, { g: BX(1.0, 0.2, 2.04, 0.07), c: "#FFFDF6", at: [0, 0.42, 0.6] }, { g: BX(1.14, 1.02, 0.09, 0.04), c: "#C99160", at: [0, 0.6, -0.5] }, { g: BX(1.12, 0.6, 0.08, 0.035), c: "#C99160", at: [0, 0.36, 1.68] }];
  for (const x of [-0.56, 0.56]) p.push({ g: CY(0.05, 1.16, 16), c: "#B07A4C", at: [x, 0.58, -0.5] }, { g: sp(), c: "#C99160", at: [x, 1.18, -0.5], s: [0.07, 0.07, 0.07] }, { g: CY(0.05, 0.72, 16), c: "#B07A4C", at: [x, 0.36, 1.68] }, { g: sp(), c: "#C99160", at: [x, 0.74, 1.68], s: [0.065, 0.065, 0.065] });
  return p;
});
// a patchwork quilt: squares in warm colours over the legs
const QC = ["#E8765C", "#F6B08E", "#F2C25E", "#5FA9A0", "#C95B6B", "#F7DDB8"];
const quiltGeo = () => build("fr-quilt", () => {
  const A = "#E8765C", o: Part[] = [{ g: BX(1.08, 0.24, 1.42, 0.11), c: A, at: [0, 0.55, 0.93] }, { g: BX(1.1, 0.3, 1.3, 0.05), c: A, at: [0, 0.45, 0.94] }];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) o.push({ g: BX(0.232, 0.026, 0.232, 0.012), c: QC[(i * 2 + j * 3 + ((i * j) % 2)) % 6], at: [-0.366 + 0.244 * j, 0.668, 0.44 + 0.244 * i] });
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) o.push({ g: BX(0.022, 0.232, 0.232, 0.01), c: QC[(i + (q > 0 ? 2 : 4)) % 6], at: [q * 0.553, 0.47, 0.44 + 0.244 * i] });
  return o;
});
const BEDAT: V3 = [-0.5, 0, 0.22], BEDYAW = Math.PI / 2 - 0.66;
const GOWNHEAD: V3 = [DOORX - 0.04, 1.8, -1.05];
type ArmP = { to: V3; pole?: V3; dir: V3; up: V3; pose?: HandPose };
type BedP = { t: number; up: number; face: ToyPose["face"]; at?: V3; turn?: number; yaw?: number; pitch?: number; roll?: number; eyes?: EyesP; shake?: number; hands?: [V3, V3] | null; left?: ArmP; right?: ArmP; aim?: V3; hs?: number; heart?: number; leap?: number; hz?: number; children?: React.ReactNode; lean?: number; onHead?: React.ReactNode };
const InBed: React.FC<BedP> = ({ t, up, face, at = BEDAT, turn = BEDYAW, yaw = 0, pitch = 0, roll = 0, eyes, shake = 0, hands, left, right, aim, hs, heart = 0, leap = 0, hz = 2, children, lean = -0.06, onHead }) => {
  const sh = shake * 0.008 * Math.sin(t * 47), top = lerp(0.82, 1.17, up), h = hands ?? [[-0.115 + sh, top + 0.0, 0.235], [0.115 + sh, top + 0.0, 0.235]], b = beatK(t, hz), s = 1 + 0.34 * b;
  const pose: ToyPose = { hip: 0.63 - 0.842, lean, feet: [{ p: [-0.11, 0.36, 0.77], pitch: -0.9 }, { p: [0.11, 0.36, 0.77], pitch: -0.9 }], arms: [right ? { to: right.to, pole: right.pole ?? [-1, -0.7, 0] } : { to: h[0], pole: [-1, -0.7, 0] }, left ? { to: left.to, pole: left.pole ?? [1, -0.7, 0] } : { to: h[1], pole: [1, -0.7, 0] }], head: { yaw: yaw + sh * 2, pitch, roll }, face };
  return (
    <group position={at} rotation={[0, turn, 0]} dispose={null}>
      <Built g={bedGeo()} /><RBox at={[0, 0.8, -0.35]} size={[0.84, 0.54, 0.2]} r={0.09} rot={[-0.12, 0, 0]} mat={clay("#FFFFFF", { rough: 0.95 })} />
      <Built g={quiltGeo()} mat={painted(0.95)} />
      <group position={[0, 0.5, 0.06]} scale={[1, (top - 0.5) / 0.7, 0.86]}><Lathe at={[0, 0, 0]} name="fr-wrap" pts={[[0, 0], [0.5, 0], [0.49, 0.1], [0.4, 0.3], [0.33, 0.5], [0.3, 0.62], [0.27, 0.69], [0.2, 0.7], [0, 0.66]]} mat={clay("#E8765C", { rough: 0.95 })} />{[0.14, 0.34, 0.5].map((y, i) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay(["#F2C25E", "#F7DDB8", "#5FA9A0"][i], { rough: 0.95 })}><torusGeometry args={[[0.476, 0.39, 0.332][i], 0.022, 10, 50]} /></mesh>)}</group>
      <mesh position={[0, top - 0.02, 0.06]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1.2]} material={clay("#F2C9A6", { rough: 0.95 })} castShadow><torusGeometry args={[0.262, 0.045, 14, 44]} /></mesh>
      <People t={t} look={PJ} pose={pose} eyes={eyes} aim={aim ? local(at, turn, aim) : undefined} hs={hs} onHead={onHead} hands={hands === null ? [] : [right ? { i: 0, dir: right.dir, up: right.up, pose: right.pose } : { i: 0, dir: [0.35, 0.2, 1], up: [-0.2, 1, -0.1], pose: "fist" }, left ? { i: 1, dir: left.dir, up: left.up, pose: left.pose } : { i: 1, dir: [-0.35, 0.2, 1], up: [0.2, 1, -0.1], pose: "fist" }]} />
      {heart > 0.02 ? <group position={[-0.04, lerp(0.8, 0.98, heart), 0.46 + (0.02 + 0.24 * b) * leap]} rotation={[0, -turn * 0.8 + 0.1, 0.06]} scale={heart * s}><HeartB s={1.15} /></group> : null}
      {children}
    </group>
  );
};

// ================================================================ hook
const LAMPT: V3 = [0.14, 0, -0.4]; // by the bed, between him and the door
const Night: React.FC<ShotP> = ({ t, T }) => {
  const on = T.gown - 0.1, k = r10(smooth((t - on) / 0.16)), hb = pop(t, T.heart - 0.1), wide = 1 - k, close = t > T.heart - 0.15 && t < T.see - 0.22, beat = beatK(t, 2.4), reach = smooth((t - T.see + 0.1) / 0.55) * (1 - smooth((t - on - 0.35) / 0.35)), pull = bump(t, on - 0.08, 0.3);
  const cam = shotAt(t, [{ at: 0, c: [0.24, 1.23, -0.35], h: 1.96, yaw: 0.04, pitch: 0.02, fov: 38 }, { at: 0, dur: 2.2, c: [0.26, 1.25, -0.35], h: 1.84, yaw: 0.0 }, { at: T.axe - 0.14, c: [0.8, 1.42, -1.1], h: 1.62, yaw: -0.12, pitch: -0.1, fov: 38 }, { at: T.axe - 0.14, dur: 1.9, c: [0.82, 1.5, -1.1], h: 1.2, yaw: 0.0, pitch: -0.14 },
    { at: T.heart - 0.16, c: [-0.22, 1.2, 0.47], h: 1.22, yaw: 0.46, pitch: 0.03, fov: 34 }, { at: T.heart - 0.16, dur: 1.8, c: [-0.22, 1.21, 0.47], h: 1.06, yaw: 0.38 }, { at: T.see - 0.24, c: [0.24, 1.24, -0.4], h: 2.0, yaw: -0.02, pitch: 0.03, fov: 38 }, { at: T.see - 0.24, dur: 1.6, c: [0.2, 1.22, -0.4], h: 1.86, yaw: 0.05 }]);
  const lampP: V3 = [LAMPT[0] + 0.06, 0.63 - 0.05 * pull, LAMPT[2] + 0.07], lp = local(BEDAT, BEDYAW, lampP), d: V3 = [0.75, -0.25, 0.1], rest: V3 = [0.115, lerp(0.82, 1.17, 0.85), 0.235];
  return (
    <div style={{ position: "absolute", inset: 0, transform: close ? `scale(${1 + 0.014 * beat})` : undefined, transformOrigin: "50% 40%" }}>
      <Room view={cam} k={k}>
        <Bedroom k={k} t={t} eyes={0.75 + 0.6 * bump(t, T.axe + 0.1, 0.9)} table={LAMPT} win={[-0.42, 1.78, WALLZ]} flip pull={pull} />
        <InBed t={t} up={lerp(0.66 + 0.34 * smooth((t - T.heart + 0.4) / 0.35), 0.25, smooth((t - on - 0.2) / 0.35))} shake={wide * (close ? 1.4 : 0.8)} heart={t > T.heart - 0.16 && t < T.see - 0.24 ? 1 : hb * (t > T.see - 0.24 ? 0.62 : 1)} leap={close ? 1 : 0.3} hz={2.4} aim={GOWNHEAD} hs={close ? 0.02 : 0.2}
          left={reach > 0.02 ? { to: mix3(rest, [lp[0] - d[0] * 0.09, lp[1] - d[1] * 0.09 + 0.02, lp[2] - d[2] * 0.09], reach), pole: [0.6, -1, 0], dir: mix3([-0.35, 0.2, 1], d, reach), up: [0, 1, 0.2], pose: reach > 0.9 && t < on + 0.4 ? "fist" : "open" } : undefined}
          eyes={{ open: k > 0.5 ? 0.6 : 1 }} face={k > 0.5 ? { smile: -0.35, worry: 0.1, blush: 0.9 } : { open: 0.6 + 0.3 * Math.max(bump(t, T.axe, 0.6), close ? beat : 0), brow: 1, worry: 0.75, blush: 0.2, sweat: t * 0.8 }}>
        </InBed>
        {k < 0.95 ? <><pointLight position={[-0.3, 1.75, 1.5]} color="#C9D6FF" intensity={3.0 * (1 - k)} distance={3.2} decay={1.4} /><pointLight position={[1.75, 2.2, -0.9]} color="#7FA0FF" intensity={3.2 * (1 - k)} distance={2.4} decay={1.5} /></> : null}
      </Room>
    </div>
  );
};

// ================================================================ question: a race in the stadium, the body against the mind. They run towards us
const TRK = 0.62; // half the distance of the two lanes
const stadGeo = (dusk: boolean) => build(`fr-stad${dusk}`, () => {
  const o: Part[] = [{ g: BX(3.4, 0.1, 24), c: "#D9775A", at: [0, -0.05, -7] }, { g: BX(40, 0.08, 40), c: "#8DBB74", at: [0, -0.07, -7] }];
  for (const x of [-1.6, 0, 1.6]) o.push({ g: BX(0.06, 0.004, 24), c: "#FFF6EC", at: [x, 0.003, -7] });
  for (const z of [-0.12, 0.12, -7.6]) for (let j = 0; j < 14; j++) { if (z < -1 && j % 2) continue; o.push({ g: BX(0.232, 0.004, z < -1 ? 0.08 : 0.24), c: z < -1 || (j + (z > 0 ? 1 : 0)) % 2 ? "#FFFFFF" : "#2E2933", at: [(j - 6.5) * 0.232, 0.006, z] }); }
  // stands on both sides and behind: steps, a rail, a roof on posts
  for (const q of [-1, 1]) { for (let r = 0; r < 4; r++) o.push({ g: BX(0.72, 0.34 + 0.34 * r, 17), c: r % 2 ? "#C9CFE2" : "#B7BFD8", at: [q * (3.0 + 0.7 * r), 0.17 + 0.17 * r, -7.5] }); o.push({ g: BX(0.08, 0.42, 17), c: "#FFFFFF", at: [q * 2.55, 0.25, -7.5] }, { g: BX(3.6, 0.12, 17.4), c: "#5F7FC0", at: [q * 4.6, 3.75, -7.5], rot: [0, 0, q * 0.1] }); for (let i = 0; i < 5; i++) o.push(limb([q * 5.9, 0, -15 + 3.7 * i], [q * 5.9, 3.8, -15 + 3.7 * i], 0.07, 0.07, "#8E97B5")); for (let i = 0; i < 12; i++) o.push({ g: BX(0.09, 0.3, 1.2), c: ["#EC5A92", "#1E9C8C", "#FFC91F", "#5B8DBE"][i % 4], at: [q * 2.5, 0.26, -15.2 + 1.4 * i] }); }
  for (let r = 0; r < 4; r++) o.push({ g: BX(9, 0.5 + 0.34 * r, 0.7), c: r % 2 ? "#C9CFE2" : "#B7BFD8", at: [0, 0.25 + 0.17 * r, -17 - 0.7 * r] });
  // the arch over the finish
  for (const q of [-1, 1]) o.push({ g: BX(0.16, 2.5, 0.16, 0.03), c: "#FFFFFF", at: [q * 1.78, 1.25, -0.02] }, { g: BX(0.4, 0.14, 0.4, 0.03), c: "#8E97B5", at: [q * 1.78, 0.07, -0.02] });
  o.push({ g: BX(3.9, 0.5, 0.16, 0.05), c: "#FFFFFF", at: [0, 2.55, -0.02] }); for (let i = 0; i < 15; i++) for (let j = 0; j < 2; j++) o.push({ g: BX(0.246, 0.2, 0.17), c: (i + j) % 2 ? "#2E2933" : "#FFFFFF", at: [(i - 7) * 0.246, 2.45 + 0.2 * j, -0.02] });
  // floodlights
  for (const q of [-1, 1]) for (const z of [-15.5, -4]) { o.push(limb([q * 6.6, 0, z], [q * 6.6, 6.6, z], 0.1, 0.07, "#8E97B5"), { g: BX(1.5, 0.9, 0.16, 0.04), c: "#5A648A", at: [q * 6.6, 6.9, z], rot: [0.2, -q * 0.5, 0] }); for (let i = 0; i < 6; i++) o.push({ g: sp(), c: "#FFF7DA", at: [q * 6.6 + (i % 3 - 1) * 0.44 * Math.cos(0.5), 6.72 + 0.38 * Math.floor(i / 3), z + 0.14 + (i % 3 - 1) * 0.2 * q], s: [0.15, 0.15, 0.08] }); }
  return o;
});
const CROWD: Body[] = [...[-1, 1].flatMap((q) => Array.from({ length: 4 }, (_, r) => Array.from({ length: 17 }, (_, i) => ({ x: q * (3.0 + 0.7 * r), z: -15 + 0.93 * i + 0.4 * (r % 2), y: 0.34 + 0.34 * r, s: 0.62, yaw: -q * 1.2, id: 100 * r + i + (q > 0 ? 1000 : 0) }))).flat()), ...Array.from({ length: 4 }, (_, r) => Array.from({ length: 13 }, (_, i) => ({ x: -4 + 0.66 * i + 0.3 * (r % 2), z: -17 - 0.7 * r, y: 0.5 + 0.34 * r, s: 0.62, yaw: 0, id: 3000 + 50 * r + i }))).flat()];
// two legs and two arms under a character that runs along its own +x: phase of the run, or standing. turn: where its face looks (1.57 = straight ahead)
const Limbs: React.FC<{ y: number; w?: number; run: number; ph: number; c?: string; arms?: number; ay?: number; cheer?: number; turn?: number; hold?: [V3, V3] }> = ({ y, w = 0.09, run, ph, c = "#2B2530", arms = 0.2, ay = 0, cheer = 0, turn = 0.5, hold }) => {
  const m = gloss(c), f = (o: number): [V3, V3] => { const a = ph * Math.PI * 2 + o, x = 0.2 * Math.sin(a) * run, l = Math.max(0, Math.cos(a)) * 0.17 * run; return [[x * 0.4 + 0.08 * run, y * 0.52 + l * 0.6, 0], [x, 0.045 + l, 0]]; }, ca = Math.cos(turn), sa = Math.sin(turn);
  return (
    <>
      {[-1, 1].map((q) => { const [k, e] = f(q > 0 ? 0 : Math.PI); return <group key={q} position={[0, 0, q * w]}><Seg a={[0, y, 0]} b={k} r={0.021} mat={m} /><Seg a={k} b={e} r={0.021} mat={m} /><RBox at={[e[0] + 0.035, e[1] - 0.01, 0]} size={[0.17, 0.075, 0.095]} r={0.034} mat={clay("#FFFFFF")} /><RBox at={[e[0] + 0.035, e[1] - 0.035, 0]} size={[0.175, 0.02, 0.1]} r={0.01} mat={clay("#E8503C")} /></group>; })}
      {[-1, 1].map((q, i) => { const s = Math.sin(ph * Math.PI * 2 + (q > 0 ? Math.PI : 0)), w0 = arms * 1.95, b: V3 = hold ? hold[i] : mix3([0.16 * s * run + 0.05, y + ay - 0.02 + 0.06 * run, q * (arms * 1.7 + 0.1)], [q * (w0 + 0.16) * ca, y + ay + 0.72, -q * (w0 + 0.16) * sa], cheer), a: V3 = mix3([0, y + ay + 0.12, q * arms * 1.6], [q * w0 * ca, y + ay + 0.3, -q * w0 * sa], cheer), e: V3 = [(a[0] + b[0]) / 2 - 0.05 * run, (a[1] + b[1]) / 2 - 0.05 * (1 - cheer), (a[2] + b[2]) / 2 + 0.05 * q * (1 - cheer)]; return <group key={q}><Seg a={a} b={e} r={0.019} mat={m} /><Seg a={e} b={b} r={0.019} mat={m} /><Ball at={b} r={0.045} mat={clay("#FFFFFF")} /></group>; })}
    </>
  );
};
const FaceK: React.FC<{ at: V3; s?: number; yaw?: number; open?: number; smile?: number; eyes?: number; look?: [number, number]; brow?: number }> = ({ at, s = 1, yaw = 0, open = 0, smile = 1, eyes = 1, look = [0, 0], brow }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    {[-1, 1].map((q) => <group key={q} position={[q * 0.055 + 0.012 * look[0], 0.03 + 0.012 * look[1], 0]}><Ball at={[0, 0, 0]} r={[0.026, Math.max(0.004, 0.036 * eyes), 0.014]} mat={gloss("#2B2530")} shadow={false} />{eyes > 0.5 ? <Ball at={[0.008, 0.013, 0.011]} r={0.0075} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} /> : null}{brow === undefined ? null : <Seg a={[-q * 0.025, 0.055 - 0.018 * brow, 0]} b={[q * 0.03, 0.055 + 0.012 * brow, 0]} r={0.0065} mat={gloss("#2B2530")} shadow={false} />}</group>)}
    {open > 0.05 ? <><Ball at={[0, -0.045, 0]} r={[0.03, 0.01 + 0.028 * open, 0.012]} mat={gloss("#7A2230")} shadow={false} />{open > 0.4 ? <Ball at={[0, -0.056 - 0.006 * open, 0.006]} r={[0.02, 0.012 * open, 0.009]} mat={clay("#FF9DB0")} shadow={false} /> : null}</> : <Tube name={`fr-m${smile > 0.3 ? 1 : smile < -0.3 ? 2 : 0}`} pts={smile > 0.3 ? [[-0.04, -0.03, 0], [0, -0.055, 0.004], [0.04, -0.03, 0]] : smile < -0.3 ? [[-0.035, -0.055, 0], [0, -0.035, 0.004], [0.035, -0.055, 0]] : [[-0.03, -0.045, 0], [0, -0.045, 0.004], [0.03, -0.045, 0]]} r={0.0085} mat={gloss("#2B2530")} shadow={false} />}
  </group>
);
// the heart with legs, and the light bulb that goes on when it has understood; both run towards us (+z)
const HeartRunner: React.FC<{ at: V3; ph: number; run: number; t: number; cheer?: number; yaw?: number }> = ({ at, ph, run, t, cheer = 0, yaw = 0 }) => (
  <group position={at} rotation={[0, yaw - Math.PI / 2, 0]} dispose={null}><group position={[0, 0.06 * run * Math.abs(Math.sin(ph * Math.PI * 2)) + 0.12 * cheer * Math.abs(Math.sin(t * 8)), 0]} rotation={[0, 0, -0.18 * run]}>
    <Limbs y={0.42} run={run} ph={ph} cheer={cheer} ay={0.12} arms={0.18} turn={Math.PI / 2} />
    <group position={[0, 0.78, 0]} rotation={[0, Math.PI / 2, 0]} scale={1 + 0.09 * beatK(t, 2.4)}><group scale={[2.35, 2.35, 2.6]}><HeartB c={ALARM} /></group><FaceK at={[0.0, 0.05, 0.27]} s={1.9} open={cheer > 0.4 ? 0.9 : 0.35 * run} brow={cheer > 0.4 ? -0.4 : 0.8} />
      <mesh position={[0, 0.235, 0.0]} rotation={[Math.PI / 2 - 0.1, 0, 0]} scale={[1, 0.62, 1.3]} material={clay("#FFFFFF")} castShadow><torusGeometry args={[0.375, 0.028, 12, 50]} /></mesh></group>
  </group></group>
);
const BulbRunner: React.FC<{ at: V3; ph: number; run: number; on: number; tired?: number; yaw?: number; hold?: [V3, V3]; look?: [number, number]; children?: React.ReactNode }> = ({ at, ph, run, on, tired = 0, yaw = 0, hold, look, children }) => (
  <group position={at} rotation={[0, yaw - Math.PI / 2, 0]} dispose={null}><group position={[0, 0.03 * run * Math.abs(Math.sin(ph * Math.PI * 2)), 0]} rotation={[0, 0, -0.08 * run - 0.1 * tired]}>
    <Limbs y={0.34} run={run} ph={ph} w={0.075} ay={0.18} arms={0.2} cheer={on * (1 - tired)} turn={Math.PI / 2} hold={hold} />
    <mesh position={[0, 0.42, 0]} material={metal("#C9CED6")} castShadow><cylinderGeometry args={[0.115, 0.09, 0.17, 30]} /></mesh>{[0.37, 0.42, 0.47].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal("#9AA3AE")}><torusGeometry args={[0.108, 0.013, 8, 30]} /></mesh>)}
    <Lathe at={[0, 0.49, 0]} name="fr-bulb" pts={[[0, 0], [0.11, 0.0], [0.14, 0.08], [0.235, 0.22], [0.27, 0.38], [0.22, 0.54], [0.11, 0.625], [0, 0.645]]} mat={clay(on > 0.5 ? "#FFE58A" : "#D5E2E8", { rough: 0.12, coat: 1, env: 1.1, emissive: "#FFD23F", glow: r10(1.1 * on) })} />
    {on > 0.3 ? <Soft color="#FFE58A" pts={[{ p: [0, 0.9, -0.2], r: 0.9 * on, a: 0.7 }]} /> : null}
    <group position={[0, 0.83, 0]} rotation={[0, Math.PI / 2, 0]}><FaceK at={[0, 0, 0.262]} s={1.35} smile={on > 0.5 ? 1 : 0} eyes={tired > 0.4 ? 0.5 : 1} open={tired * 0.6} look={look} /></group>{children}
  </group></group>
);
const Confetti: React.FC<{ t: number; at: V3; n?: number }> = ({ t: u, at, n = 60 }) => u <= 0 || u > 2.6 ? null : <Copies geo={once("fr-conf", () => new THREE.BoxGeometry(0.075, 0.04, 0.006))} mat={clay("#FFFFFF", { rough: 0.6 })} shadow={false} items={Array.from({ length: n }, (_, i) => { const a = random(`ca${i}`) * 6.28, v = 0.35 + 1.3 * random(`cv${i}`); return { p: [at[0] + Math.cos(a) * v * Math.min(1, u * 2), at[1] + 2.0 * u * random(`cu${i}`) - 0.8 * u * u, at[2] + Math.sin(a) * v * 0.7] as V3, yaw: u * 9 + i, c: ["#EC5A92", "#FFC91F", "#FFFFFF", "#8FDCC4"][i % 4] }; })} />;
const Stadium: React.FC<StudioProps & { t: number; dusk?: boolean; loud?: number }> = ({ t, dusk = false, loud = 0.35, children, ...p }) => (
  <><Studio at={[0, 0.8, 0]} area={4.2} floor={false} bg={dusk ? "#F0A98C" : "#BFE3F4"} ambient={0.8} shade={0.78} light={2.4} keyDir={[-4, 6, 5]} keyColor={dusk ? "#FFD2A6" : "#FFF1DC"} {...p}>
    <Sky c={dusk ? ["#FFC79A", "#E58F9A", "#6A5FA8"] : ["#DDF1FA", "#A9DAF3", "#5FB0E6"]} />
    {dusk ? null : <Swarm r={1} mat={clay("#FFFFFF", { rough: 1, emissive: "#FFFFFF", glow: 0.25 })} shadow={false} pts={once("fr-clouds", () => [[-14, 15, -60, 3], [-10.5, 15.6, -60, 3.8], [-6.8, 14.8, -60, 2.8], [13, 21, -62, 3.4], [17, 22, -62, 4.4], [21.5, 21, -62, 3.2]].map(([x, y, z, r]) => ({ p: [x, y, z] as V3, r })))} />}
    <Built g={stadGeo(dusk)} mat={painted(0.85)} /><Folk people={CROWD} hop={(i) => 0.16 * Math.abs(Math.sin(t * 6 + i * 1.3)) * loud} />
    {children}
  </Studio><Grade from={50} /></>
);
const LABY = 250;
const Question: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.q.start - 0.25, tH = T.sooner + 0.22, tB = T.got + 0.3, h = clamp01((t - t0) / (tH - t0)), b = clamp01((t - t0) / (tB - t0)), after = smooth((t - tH) / 0.5), hz = lerp(-6.2, 0.15, h) + 0.75 * after, bz = lerp(-7.4, 0.1, Math.pow(b, 0.94)), lit = pop(t, tB + 0.02), done = Math.min(1, pop(t, tH + 0.05));
  const cam = shotAt(t, [{ at: 0, c: [0.1, 0.92, hz], h: 2.7, yaw: 0.34, pitch: 0.05, fov: 36 }, { at: t0, dur: tH - t0, c: [0.12, 0.95, 0.2], h: 2.5, yaw: 0.16, pitch: 0.04 }, { at: tH, dur: 0.9, c: [0.02, 1.08, 0.5], h: 2.75, yaw: -0.1, pitch: 0.07 }]);
  if (t < tH) { const v = shotAt(0, [{ at: 0, c: [0.14, 0.95, hz - 0.1], h: lerp(2.6, 2.5, h), yaw: lerp(0.08, 0.16, h), pitch: 0.05, fov: 36 }]); cam.pos = v.pos; cam.look = v.look; }
  const L = screenOf([TRK, 1.45, hz], cam), B = screenOf([-TRK, 1.42, bz], cam);
  return (
    <>
      <Stadium view={cam} t={t} loud={h >= 1 ? 1 : 0.4} at={[0, 0.8, Math.max(-6, hz - 1)]}>
        <HeartRunner at={[TRK, 0, hz]} ph={hz * 0.95} run={h < 1 ? 1 : 0} t={t} cheer={h >= 1 ? done : 0} yaw={-0.1 * after} />
        <BulbRunner at={[-TRK, 0, bz]} ph={bz * 1.15} run={b < 1 ? 1 : 0} on={Math.min(1, lit)} tired={b >= 1 ? 0.5 * (1 - ramp(t, tB + 0.35, 0.4)) : 0} />
        {h < 1 ? <Soft color="#F0C4A0" pts={Array.from({ length: 8 }, (_, i) => { const u = (t * 2.4 + i / 8) % 1; return { p: [TRK + 0.2 * Math.sin(i * 3), 0.08 + 0.2 * u, hz - 0.3 - 1.2 * u] as V3, r: 0.08 + 0.2 * u, a: 0.6 * (1 - u) }; })} /> : null}
        {/* the tape */}
        {h < 1 ? <RBox at={[0, 0.82, 0.05]} size={[3.4, 0.09, 0.012]} r={0.004} mat={clay("#FFFFFF")} /> : t < tH + 1.2 ? [-1, 1].map((q) => <RBox key={q} at={[TRK + q * (0.62 + 0.5 * (t - tH)), 0.95 + 0.7 * (t - tH) - 1.2 * (t - tH) ** 2, hz - 0.1]} size={[0.8, 0.09, 0.012]} r={0.004} rot={[0, q * 0.7, q * (0.4 + 2 * (t - tH))]} mat={clay("#FFFFFF")} />) : null}
        <Confetti t={t - tH} at={[TRK * 0.6, 1.1, 0.3]} />
      </Stadium>
      <Tag x={lim(L.x - 540, 195) + 540} y={Math.max(LABY, L.y - 50)} on={pop(t, tH - 0.05)} size={48} bg={ALARM_L}>մարմնի ռեակցիա</Tag>
      <Tag x={Math.max(290, B.x - 60)} y={1000} on={pop(t, tB - 0.05)} size={48} bg={CALM_L}>հասկացա</Tag>
      <Note on={pop(t, T.sooner + 0.4)} x={850} y={1066}>օրինակ</Note>
    </>
  );
};

// ================================================================ what the signal carries: the door as the eye saw it, sharp or rough
const drawDoor = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const u = w / 100, R = (x: number, y: number, a: number, b: number, c: string) => { g.fillStyle = c; g.fillRect(x * u, y * u, a * u, b * u); };
  R(0, 0, 100, 130, "#3B4A86"); R(16, 8, 68, 122, "#6879B4"); R(22, 15, 56, 50, "#5A6BA6"); R(22, 73, 56, 50, "#5A6BA6");
  const P = (c: string, f: () => void) => { g.fillStyle = c; g.beginPath(); f(); g.closePath(); g.fill(); };
  P("#2E3A6B", () => { g.moveTo(25 * u, 18 * u); g.lineTo(8 * u, 14 * u); g.quadraticCurveTo(3 * u, 23 * u, 7 * u, 33 * u); g.lineTo(25 * u, 28 * u); }); R(25, 14, 4, 66, "#A97D4E");
  for (const q of [-1, 1]) P("#7CCBB3", () => { g.moveTo((50 + q * 14) * u, 38 * u); g.lineTo((50 + q * 27) * u, 80 * u); g.lineTo((50 + q * 16) * u, 84 * u); g.lineTo((50 + q * 8) * u, 48 * u); });
  P("#8FDCC4", () => { g.moveTo(50 * u, 12 * u); g.quadraticCurveTo(66 * u, 14 * u, 63 * u, 34 * u); g.lineTo(68 * u, 44 * u); g.lineTo(63 * u, 66 * u); g.lineTo(72 * u, 120 * u); g.lineTo(28 * u, 120 * u); g.lineTo(37 * u, 66 * u); g.lineTo(32 * u, 44 * u); g.lineTo(37 * u, 34 * u); g.quadraticCurveTo(34 * u, 14 * u, 50 * u, 12 * u); });
  P("#275F53", () => { g.ellipse(50 * u, 26 * u, 9 * u, 11 * u, 0, 0, 7); }); P("#F0C75A", () => { g.arc(46.5 * u, 23 * u, 1.7 * u, 0, 7); }); P("#F0C75A", () => { g.arc(53.5 * u, 23 * u, 1.7 * u, 0, 7); });
  R(36, 65, 28, 4, "#4FAE94"); R(51, 68, 3, 24, "#4FAE94");
  g.fillStyle = "#FFFFFF"; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = 38 + j * 8 + (i % 2 ? 4 : 0), y = 44 + i * 8.6; if (y < 118 && x < 67 && Math.abs(y - 67) > 4) { g.beginPath(); g.arc(x * u, y * u, 1.5 * u, 0, 7); g.fill(); } }
};
const SHARP = () => canvasMat("fr-sharp", 500, 650, (g) => drawDoor(g, 500, 650));
const ROUGH = () => canvasMat("fr-rough", 500, 650, (g) => { // the same picture in 7 x 9 grey blocks
  const c = document.createElement("canvas"); c.width = 500; c.height = 650; const q = c.getContext("2d") as CanvasRenderingContext2D; drawDoor(q, 500, 650);
  const f = document.createElement("canvas"); f.width = 7; f.height = 9; const m = f.getContext("2d") as CanvasRenderingContext2D; m.imageSmoothingEnabled = true; m.imageSmoothingQuality = "high"; m.drawImage(c, 0, 0, 7, 9);
  const d = m.getImageData(0, 0, 7, 9); for (let i = 0; i < 63; i++) { const x = i % 7, y = Math.floor(i / 7), man = (y === 1 && x === 3) || (y >= 2 && y <= 7 && x >= 2 && x <= 4) || ((y === 3 || y === 4) && (x === 1 || x === 5)) || (y === 1 && x === 1) || (y === 2 && x === 1), l = (0.3 * d.data[4 * i] + 0.59 * d.data[4 * i + 1] + 0.11 * d.data[4 * i + 2]) / 255; const v = man ? 40 + 30 * l : 135 + 95 * l; d.data[4 * i] = v; d.data[4 * i + 1] = v; d.data[4 * i + 2] = v * 1.06; } m.putImageData(d, 0, 0);
  g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0, 500, 650);
});
const Pic: React.FC<{ at?: V3; rot?: V3; s?: number; rough?: boolean; back?: boolean }> = ({ at = [0, 0, 0], rot = [0, 0, 0], s = 1, rough, back }) => s <= 0.02 ? null : (
  <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, -0.03]} size={[1.12, 1.42, 0.05]} r={0.02} mat={clay(rough ? "#FFFFFF" : "#F3D58A", { rough: 0.6 })} /><mesh material={rough ? ROUGH() : SHARP()} position={[0, 0, 0.003]}><planeGeometry args={[1, 1.3]} /></mesh>{back ? <mesh material={rough ? ROUGH() : SHARP()} position={[0, 0, -0.063]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1, 1.3]} /></mesh> : null}</group>
);

// ================================================================ the city of the brain, at night. x to the right, z towards us, the ground at y 0
const NIGHTSKY: [string, string, string] = ["#4A55A8", "#2A3580", "#141B4C"], NBG = "#2A3580";
const ST: V3 = [-2.25, 0, 2.15], AL: V3 = [2.05, 0, 2.3], OF: V3 = [1.95, 0, -3.05], RANK: V3 = [-1.95, 0, 3.62];
const ISLE: [number, number][] = [[-4.15, -0.6], [-4.1, 1.3], [-3.3, 3.0], [-1.7, 4.05], [0.4, 4.3], [2.4, 3.95], [3.8, 2.7], [4.25, 0.9], [4.05, -0.9], [3.5, -2.4], [2.5, -3.6], [0.8, -4.25], [-1.1, -4.4], [-2.9, -4.15], [-3.9, -2.7]]; // (x, -z)
const SHORT: V3[] = [[-0.95, 0, 2.3], [0.2, 0, 2.36], [1.35, 0, 2.32]];
const LONG: V3[] = [[-2.5, 0, 1.6], [-3.05, 0, 0.75], [-2.95, 0, -0.3], [-2.0, 0, -0.75], [-1.0, 0, -0.25], [-0.2, 0, 0.55], [0.95, 0, 0.75], [2.2, 0, 0.45], [2.95, 0, -0.4], [2.5, 0, -1.2], [1.2, 0, -1.15], [-0.2, 0, -1.2], [-1.5, 0, -1.75], [-1.75, 0, -2.75], [-0.75, 0, -3.35], [0.35, 0, -3.1], [1.15, 0, -2.85]];
const RIVER: V3[] = [[4.6, 0, -1.7], [3.4, 0, -1.95], [2.1, 0, -1.9], [0.8, 0, -2.0], [-0.4, 0, -2.2], [-1.6, 0, -2.25], [-2.7, 0, -1.95], [-4.6, 0, -2.3]];
const GREYS: V3[][] = [[[-3.3, 0, 2.0], [-3.75, 0, 1.2], [-3.7, 0, -0.6], [-3.3, 0, -1.5]], [[-1.7, 0, 1.55], [-1.3, 0, 0.95], [-0.4, 0, 1.4], [0.7, 0, 1.55], [2.6, 0, 1.45], [3.5, 0, 1.0]], [[-2.0, 0, 2.8], [-0.4, 0, 3.5], [1.0, 0, 3.55], [2.5, 0, 3.45]]];
const WEB: V3[][] = [[[-1.4, 0, 1.6], [-1.0, 0, 0.6], [-1.6, 0, 0.0], [-1.2, 0, -1.4], [0.5, 0, -2.6]], [[2.05, 0, 1.8], [1.7, 0, 0.3], [2.0, 0, -1.6], [1.9, 0, -2.4]], [[2.6, 0, 2.2], [3.7, 0, 1.6], [3.6, 0, -0.9], [2.9, 0, -2.8]], [[-3.2, 0, 1.6], [-1.6, 0, 0.5], [0.2, 0, -0.4], [1.5, 0, -2.4]], [[1.6, 0, 2.6], [0.6, 0, 3.0], [-0.6, 0, 3.0], [-1.2, 0, 2.7]], [[-3.4, 0, -1.4], [-2.4, 0, -2.9], [-0.8, 0, -3.8], [1.1, 0, -3.5]], [[-0.9, 0, 2.0], [0.4, 0, 1.0], [1.4, 0, 0.0], [1.0, 0, -1.6], [1.6, 0, -2.6]], [[3.4, 0, 0.9], [2.4, 0, 0.1], [0.6, 0, -0.5], [-1.8, 0, -1.2], [-3.4, 0, -0.9]], [[-2.2, 0, 1.5], [-2.2, 0, 0.3], [-3.4, 0, -0.4]], [[2.1, 0, 1.7], [0.5, 0, 0.3], [-0.7, 0, -0.9], [-2.6, 0, -1.0]], [[2.9, 0, 2.6], [3.3, 0, 2.0], [2.9, 0, 0.9], [3.8, 0, 0.1]]];
const ribbon = (name: string, pts: V3[], w: number) => once(`fr-rb|${name}|${w}`, () => {
  const N = 150, c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), pos: number[] = [], nor: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) { const p = c.getPointAt(i / N), d = c.getTangentAt(i / N), n = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(w / 2); pos.push(p.x - n.x, 0, p.z - n.z, p.x + n.x, 0, p.z + n.z); nor.push(0, 1, 0, 0, 1, 0); if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3, a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return { g, c };
});
const Road: React.FC<{ name: string; pts: V3[]; w: number; c: string; y?: number; to?: number; glow?: number }> = ({ name, pts, w, c, y = 0.012, to = 1, glow = 0 }) => {
  const base = ribbon(name, pts, w).g;
  const g = React.useMemo(() => { const x = new THREE.BufferGeometry(); x.index = base.index; x.attributes = base.attributes; return x; }, [base]);
  const n = Math.round(150 * clamp01(to)) * 12; g.setDrawRange(0, n);
  return n < 12 ? null : <mesh geometry={g} material={clay(c, glow ? { rough: 0.7, emissive: c, glow: r10(glow) } : { rough: 0.85 })} position={[0, y, 0]} receiveShadow frustumCulled={false} />;
};
const along = (name: string, pts: V3[], w: number, u: number) => { const c = ribbon(name, pts, w).c, p = c.getPointAt(clamp01(u)), d = c.getTangentAt(clamp01(u)); return { p: [p.x, 0, p.z] as V3, yaw: Math.atan2(-d.z, d.x) }; }; // yaw 0 = nose to +x
const nearest = (x: number, z: number, pts: V3[], name: string) => { const c = ribbon(name, pts, 1).c; let m = 9; for (let i = 0; i <= 60; i++) { const p = c.getPointAt(i / 60); m = Math.min(m, Math.hypot(p.x - x, p.z - z)); } return m; };
type Hs = { x: number; z: number; w: number; h: number; d: number; yaw: number; c: string; r: string; tree: boolean; lit: boolean };
const houses = () => once("fr-houses", () => {
  const out: Hs[] = [], inside = (x: number, z: number) => { let k = false; for (let i = 0, j = ISLE.length - 1; i < ISLE.length; j = i++) { const [xi, yi] = ISLE[i], [xj, yj] = ISLE[j]; if (yi > -z !== yj > -z && x < ((xj - xi) * (-z - yi)) / (yj - yi) + xi) k = !k; } return k; };
  for (let i = 0; i < 17; i++) for (let j = 0; j < 17; j++) {
    const x = -4 + i * 0.5 + 0.2 * (random(`hx${i}|${j}`) - 0.5), z = -4.2 + j * 0.52 + 0.2 * (random(`hz${i}|${j}`) - 0.5), tree = random(`ht${i}|${j}`) > 0.7;
    if (!inside(x * 1.09, z * 1.08) || nearest(x, z, LONG, "long") < 0.5 || nearest(x, z, SHORT, "short") < 0.55 || nearest(x, z, RIVER, "river") < 0.48) continue;
    if ((Math.abs(x - ST[0]) < 1.42 && Math.abs(z - ST[2]) < 0.95) || (Math.abs(x - RANK[0]) < 1.55 && Math.abs(z - RANK[2]) < 0.6) || Math.hypot(x - AL[0], z - AL[2]) < 0.8 || (Math.abs(x - OF[0]) < 1.02 && Math.abs(z - OF[2]) < 0.92)) continue;
    out.push({ x, z, tree, lit: random(`hl${i}|${j}`) > 0.2, w: 0.3 + 0.12 * random(`hw${i}|${j}`), h: 0.26 + 0.42 * Math.pow(random(`hh${i}|${j}`), 1.6), d: 0.3 + 0.1 * random(`hd${i}|${j}`), yaw: (random(`hy${i}|${j}`) - 0.5) * 0.3, c: ["#E9C0B4", "#D9A6A2", "#F1D9C6", "#C7A6C4", "#E3C39A"][Math.floor(random(`hc${i}|${j}`) * 5)], r: ["#A8574F", "#8A4E6A", "#96604E", "#6A5C92"][Math.floor(random(`hr${i}|${j}`) * 4)] });
  }
  return out;
});
const wallGeo = () => once("fr-wall", () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
const roofGeo = () => once("fr-roof", () => new THREE.ConeGeometry(0.76, 0.5, 4).rotateY(Math.PI / 4).translate(0, 0.25, 0));
const winGeo = () => build("fr-win", () => [0, 1].flatMap((side) => [-0.24, 0.24].flatMap((x) => [0.34, 0.72].map((y): Part => ({ g: BX(0.2, 0.19, 0.02), c: "#FFFFFF", at: side ? [0.5, y, x] : [x, y, 0.5], rot: side ? [0, Math.PI / 2, 0] : [0, 0, 0] })))));
const WARM = () => clay("#FFD890", { emissive: "#FFB13B", glow: 1.25, rough: 0.5 });
// wave 0-1: the houses rise from left to right, and their windows light up
const Houses: React.FC<{ wave: number }> = ({ wave }) => {
  const L = houses(), k = (h: Hs) => { const u = clamp01((wave * 1.35 - (h.x + 4.2) / 8.6) / 0.32); return u >= 1 ? 1 : Math.max(0.001, u * (2.1 - 1.1 * u)); }, B = L.filter((h) => !h.tree), R = L.filter((h) => h.tree), white = clay("#FFFFFF", { rough: 0.85 });
  return wave <= 0.01 ? null : (
    <>
      <Copies geo={wallGeo()} mat={white} items={B.map((h) => ({ p: [h.x, 0, h.z], s: [h.w, h.h * k(h), h.d], yaw: h.yaw, c: h.c }))} /><Copies geo={roofGeo()} mat={white} items={B.map((h) => ({ p: [h.x, h.h * k(h), h.z], s: [h.w * 1.04, 0.42 * k(h), h.d * 1.04], yaw: h.yaw, c: h.r }))} />
      <Copies geo={winGeo()} mat={WARM()} shadow={false} items={B.filter((h) => h.lit).map((h) => ({ p: [h.x, 0, h.z], s: [h.w, h.h * k(h), h.d], yaw: h.yaw }))} />
      <Copies geo={flatG()} mat={addMat("#FFB45A", 0.34)} shadow={false} items={B.filter((h) => h.lit).map((h) => ({ p: [h.x + 0.02, 0.031, h.z + h.d * 0.75], s: [0.34 * k(h), 1, 0.26 * k(h)] }))} />
      <Copies geo={once("fr-tr", () => new THREE.CylinderGeometry(0.035, 0.045, 0.2, 8).translate(0, 0.1, 0))} mat={clay("#6B4A4A")} items={R.map((h) => ({ p: [h.x, 0, h.z], s: k(h) }))} /><Copies geo={once("fr-cr", () => new THREE.SphereGeometry(0.17, 16, 12).translate(0, 0.32, 0))} mat={white} items={R.map((h) => ({ p: [h.x, 0, h.z], s: [k(h) * (0.8 + h.w), k(h) * (0.8 + h.h), k(h) * (0.8 + h.w)], c: h.yaw > 0 ? "#5F9A74" : "#4A8570" }))} />
    </>
  );
};
// street lamps along the two roads
const lampSpots = () => once("fr-lamps", () => [...Array.from({ length: 24 }, (_, i) => { const u = (i + 0.4) / 24, q = along("long", LONG, 0.5, u), s = i % 2 ? 0.33 : -0.33; return { p: [q.p[0] + Math.sin(q.yaw) * s, 0, q.p[2] + Math.cos(q.yaw) * s] as V3, u, long: true }; }), ...[0.08, 0.36, 0.64, 0.92].map((u, i) => { const q = along("short", SHORT, 0.4, u), s = i % 2 ? 0.36 : -0.36; return { p: [q.p[0], 0, q.p[2] + s] as V3, u, long: false }; })]);
const CityLamps: React.FC<{ long: number; short: number }> = ({ long, short }) => {
  const L = lampSpots().filter((l) => l.u < (l.long ? long : short));
  return L.length === 0 ? null : <><Copies geo={once("fr-lpost", () => new THREE.CylinderGeometry(0.011, 0.016, 0.44, 8).translate(0, 0.22, 0))} mat={clay("#2B2F55")} items={L.map((l) => ({ p: l.p }))} /><Copies geo={once("fr-lhead", () => new THREE.SphereGeometry(0.045, 14, 10).translate(0, 0.46, 0))} mat={clay("#FFF0C0", { emissive: "#FFD875", glow: 1.8 })} shadow={false} items={L.map((l) => ({ p: l.p }))} />
    <Copies geo={flatG()} mat={addMat("#FFCB70", 0.5)} shadow={false} items={L.map((l) => ({ p: [l.p[0], 0.034, l.p[2]], s: [0.44, 1, 0.44] }))} /><Soft color="#FFDf9A" pts={L.map((l) => ({ p: [l.p[0], 0.46, l.p[2]], r: 0.17, a: 0.6 }))} /></>;
};
// the main station: arches, a clock tower with a spire and a horseman in front (a nod to Yerevan's)
const stationGeo = () => build("fr-station", () => {
  const S = "#F3DDB9", T2 = "#FFF6E6", D = "#4F5B78", o: Part[] = [{ g: BX(2.35, 0.08, 1.05, 0.02), c: "#CDBFB3", at: [0, 0.04, 0.05] }, { g: BX(2.2, 0.62, 0.62, 0.02), c: S, at: [0, 0.38, 0] }, { g: BX(2.3, 0.07, 0.72, 0.02), c: T2, at: [0, 0.71, 0] }, { g: BX(2.24, 0.12, 0.5, 0.03), c: "#C9765A", at: [0, 0.79, -0.02] }];
  for (const x of [-0.92, -0.62, 0.62, 0.92]) o.push({ g: BX(0.21, 0.3, 0.02), c: T2, at: [x, 0.32, 0.311] }, { g: ARCH(0.105, 0.02), c: T2, at: [x, 0.46, 0.311] }, { g: BX(0.17, 0.26, 0.03), c: D, at: [x, 0.32, 0.315] }, { g: ARCH(0.085, 0.03), c: D, at: [x, 0.45, 0.315] });
  for (const x of [-1.07, -0.77, -0.47, 0.47, 0.77, 1.07]) o.push({ g: BX(0.05, 0.56, 0.05, 0.01), c: T2, at: [x, 0.38, 0.31] });
  o.push({ g: BX(0.82, 0.92, 0.78, 0.02), c: "#F7E6C8", at: [0, 0.5, 0.02] }, { g: BX(0.9, 0.08, 0.86, 0.02), c: T2, at: [0, 0.98, 0.02] }, { g: BX(0.44, 0.44, 0.03), c: T2, at: [0, 0.3, 0.41] }, { g: ARCH(0.22, 0.03), c: T2, at: [0, 0.5, 0.41] }, { g: BX(0.36, 0.4, 0.04), c: D, at: [0, 0.3, 0.415] }, { g: ARCH(0.18, 0.04), c: D, at: [0, 0.5, 0.415] });
  for (const x of [-0.34, 0.34]) o.push({ g: BX(0.06, 0.84, 0.05, 0.01), c: T2, at: [x, 0.5, 0.415] });
  o.push({ g: BX(0.44, 0.5, 0.44, 0.02), c: "#F3DDB9", at: [0, 1.25, 0.02] }, { g: BX(0.52, 0.06, 0.52, 0.02), c: T2, at: [0, 1.51, 0.02] }, { g: CY(0.17, 0.02, 36), c: "#C9765A", at: [0, 1.27, 0.243], rot: [Math.PI / 2, 0, 0] });
  o.push({ g: CY(0.2, 0.16, 8, 0.15), c: "#C9765A", at: [0, 1.61, 0.02] }, { g: CY(0.12, 0.75, 12, 0.008), c: "#8E9AAF", at: [0, 2.05, 0.02] }, { g: sp(), c: "#E3B34C", at: [0, 2.44, 0.02], s: [0.045, 0.045, 0.045] });
  return o;
});
const horseGeo = () => build("fr-horse", () => {
  const G = "#4E7F78", hx = 0.98, hz = 0.82, o: Part[] = [{ g: BX(0.3, 0.22, 0.2, 0.02), c: "#B9A79C", at: [hx, 0.11, hz] }, { g: sp(), c: G, at: [hx, 0.38, hz], s: [0.15, 0.075, 0.06], rot: [0, 0, 0.5] }, limb([hx + 0.1, 0.44, hz], [hx + 0.18, 0.58, hz], 0.045, 0.032, G), { g: sp(), c: G, at: [hx + 0.22, 0.59, hz], s: [0.065, 0.032, 0.03], rot: [0, 0, -0.5] }];
  for (const q of [-1, 1]) o.push(limb([hx - 0.1, 0.33, hz + q * 0.035], [hx - 0.09, 0.22, hz + q * 0.035], 0.022, 0.016, G), limb([hx + 0.1, 0.42, hz + q * 0.035], [hx + 0.2, 0.39 + 0.03 * q, hz + q * 0.035], 0.02, 0.014, G));
  o.push(limb([hx - 0.02, 0.44, hz], [hx - 0.01, 0.6, hz], 0.04, 0.034, G), { g: sp(), c: G, at: [hx, 0.65, hz], s: [0.034, 0.038, 0.034] }, limb([hx + 0.0, 0.57, hz], [hx + 0.16, 0.7, hz + 0.03], 0.014, 0.005, G));
  return o;
});
const stLitGeo = () => build("fr-stlit", () => { const o: Part[] = []; for (const x of [-0.92, -0.62, 0.62, 0.92]) for (const y of [0.245, 0.375]) o.push({ g: BX(0.14, 0.11, 0.012), c: "#FFFFFF", at: [x, y, 0.332] }); for (const x of [-0.92, -0.62, 0.62, 0.92]) o.push({ g: ARCH(0.07, 0.012), c: "#FFFFFF", at: [x, 0.45, 0.332] }); for (const x of [-0.08, 0.08]) for (const y of [0.18, 0.38]) o.push({ g: BX(0.14, 0.18, 0.012), c: "#FFFFFF", at: [x, y, 0.437] }); o.push({ g: ARCH(0.155, 0.012), c: "#FFFFFF", at: [0, 0.5, 0.437] }); return o; });
const Station: React.FC = () => <><Built g={stationGeo()} mat={painted(0.75)} /><Built g={stLitGeo()} mat={WARM()} shadow={false} /><mesh position={[0, 1.27, 0.256]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFF9E6", { emissive: "#FFE9B0", glow: 0.7 })}><cylinderGeometry args={[0.145, 0.145, 0.02, 40]} /></mesh><RBox at={[0, 1.315, 0.27]} size={[0.018, 0.1, 0.01]} r={0.003} mat={clay("#2E2933")} shadow={false} /><RBox at={[0.03, 1.27, 0.27]} size={[0.07, 0.018, 0.01]} r={0.003} mat={clay("#2E2933")} shadow={false} /></>;
// the almond: the city's siren, on its tower. alarm 0-1; look: where the eyes go; sleep: it nods with a nightcap on
const ALM: [number, number][] = [[0, 0], [0.2, 0.05], [0.335, 0.24], [0.365, 0.46], [0.29, 0.74], [0.14, 0.97], [0.03, 1.09], [0, 1.1]];
const towerGeo = () => build("fr-tower", () => { const o: Part[] = [{ g: CY(0.5, 0.1, 40), c: "#CDBFB3", at: [0, 0.05, 0] }]; for (let i = 0; i < 4; i++) o.push({ g: CY(0.235 - 0.01 * i, 0.2, 32), c: i % 2 ? "#FFFFFF" : "#F08FB4", at: [0, 0.2 + 0.2 * i, 0] }); o.push({ g: CY(0.36, 0.07, 40), c: "#FFFFFF", at: [0, 0.93, 0] }); return o; });
type AlmP = { at?: V3; s?: number; t: number; alarm: number; look?: [number, number]; squint?: number; yaw?: number; tilt?: number; bare?: boolean; sleep?: number; beam?: number };
const Almond: React.FC<AlmP> = ({ at = [0, 0, 0], s = 1, t, alarm, look = [0, 0], squint = 0, yaw = 0, tilt = 0, bare, sleep = 0, beam = 1 }) => {
  const a = clamp01(alarm), sh = a * 0.03 * Math.sin(t * 60), m = gloss(ALARM, { rough: 0.38, emissive: ALARM, glow: r10(0.12 + 0.35 * a * (0.5 + 0.5 * Math.sin(t * 14))) }), ink = gloss("#2B2530"), zz = sleep > 0.5;
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
      {bare ? null : <Built g={towerGeo()} mat={painted(0.5, { coat: 0.2 })} />}
      <group position={[sh, 0.95, 0]} rotation={[0, 0, tilt + sh * 1.5 + 0.1 * sleep * Math.sin(t * 1.6)]} scale={[1 + 0.05 * a * Math.sin(t * 30) + 0.012 * sleep * Math.sin(t * 2.4), 1 - 0.04 * a * Math.sin(t * 30), 1]}>
        <Lathe at={[0, 0, 0]} name="fr-almond" pts={ALM} scale={[1, 1, 0.8]} mat={m} />
        {[-0.55, 0, 0.55].map((x) => <Tube key={x} name={`fr-ridge${x}`} pts={[[x * 0.33, 0.1, 0.24 - 0.09 * Math.abs(x)], [x * 0.62, 0.3, 0.285 - 0.13 * Math.abs(x)], [x * 0.55, 0.62, 0.262 - 0.12 * Math.abs(x)], [x * 0.2, 0.92, 0.135]]} r={0.007} mat={clay("#C93C76")} shadow={false} />)}
        {[-1, 1].map((q) => (
          <group key={q}>
            {zz ? <Tube name={`fr-zz${q}`} pts={[[q * 0.115 - 0.07, 0.565, 0.262], [q * 0.115, 0.53, 0.287 - 0.01], [q * 0.115 + 0.07, 0.565, 0.262]]} r={0.012} mat={ink} shadow={false} /> : <><Ball at={[q * 0.115, 0.56, 0.225]} r={[0.085, 0.1 * (1 - 0.45 * squint), 0.05]} mat={gloss("#FFFFFF", { rough: 0.2 })} />
            <Ball at={[q * 0.115 + 0.03 * look[0], 0.555 + 0.035 * look[1], 0.262]} r={[0.036 - 0.01 * a, 0.045 - 0.012 * a, 0.02]} mat={ink} shadow={false} /><Ball at={[q * 0.115 + 0.03 * look[0] + 0.012, 0.572 + 0.035 * look[1], 0.281]} r={0.009} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} /></>}
            <Seg a={[q * 0.05, 0.68 + 0.05 * a - 0.03 * squint, 0.235]} b={[q * 0.19, 0.69 - 0.03 * a + 0.01 * squint, 0.2]} r={0.013} mat={ink} shadow={false} />
            {/* its two horns */}
            <group position={[q * 0.33, 0.4, 0.02]} rotation={[0, q * 0.95, 0]}><mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#FFFFFF", { side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.15 + 0.02 * a * Math.sin(t * 40), 0.045, 0.3, 32, 1, true]} /></mesh><mesh position={[0, 0, 0.31]} material={gloss(RED)}><torusGeometry args={[0.15 + 0.02 * a * Math.sin(t * 40), 0.02, 12, 36]} /></mesh></group>
          </group>
        ))}
        {a > 0.15 ? <group position={[0, 0.33, 0.27]}><Ball at={[0, 0, 0]} r={[0.105, 0.05 + 0.065 * a, 0.03]} mat={gloss("#7A2230")} shadow={false} /><Ball at={[0, -0.05 * a - 0.015, 0.018]} r={[0.055, 0.03, 0.02]} mat={clay("#EF7F92")} shadow={false} /><RBox at={[0, 0.045 + 0.05 * a, 0.02]} size={[0.12, 0.024, 0.02]} r={0.008} mat={clay("#FFFFFF")} shadow={false} /></group>
          : zz ? <Ball at={[0, 0.33, 0.285]} r={[0.03, 0.022 + 0.012 * Math.sin(t * 2.4), 0.012]} mat={gloss("#7A2230")} shadow={false} />
          : <Tube name={squint > 0.5 ? "fr-am2" : "fr-am1"} pts={squint > 0.5 ? [[-0.05, 0.345, 0.283], [0, 0.35, 0.289], [0.05, 0.335, 0.283]] : [[-0.06, 0.36, 0.281], [0, 0.33, 0.288], [0.06, 0.36, 0.281]]} r={0.012} mat={ink} shadow={false} />}
        {sleep > 0.02 ? <group position={[0, 0.98 + 0.5 * (1 - sleep), 0]} rotation={[0, 0, -0.14 - 0.9 * (1 - sleep)]}><Lathe at={[0, -0.16, 0]} name="fr-ncap" pts={[[0.26, 0], [0.24, 0.1], [0.16, 0.26], [0.07, 0.42], [0, 0.5]]} mat={clay("#5F7FD0", { rough: 0.95, side: THREE.DoubleSide })} /><mesh position={[0, -0.15, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { rough: 0.95 })} castShadow><torusGeometry args={[0.25, 0.04, 12, 40]} /></mesh><Seg a={[0.0, 0.3, 0]} b={[0.2, 0.2, 0.05]} r={0.05} r2={0.03} mat={clay("#5F7FD0", { rough: 0.95 })} /><Ball at={[0.24, 0.17, 0.05]} r={0.065} mat={clay("#FFFFFF", { rough: 0.95 })} /></group>
          : <group position={[0, 1.08, 0]}><mesh position={[0, 0, 0]} material={clay("#3B3642")} castShadow><cylinderGeometry args={[0.1, 0.12, 0.06, 28]} /></mesh><Ball at={[0, 0.06, 0]} r={[0.085, 0.12, 0.085]} mat={clay("#FF4D5E", { rough: 0.15, coat: 1, emissive: "#FF2F45", glow: r10(a > 0.1 ? 0.7 + 1.5 * Math.max(0, Math.sin(t * 14)) : 0.1) })} />
            {/* its light goes round */}
            {a > 0.1 ? <><Soft color="#FF7A9A" pts={[{ p: [0, 0.08, 0], r: 0.55, a: 0.75 * a }]} />{[0, Math.PI].map((o) => { const w = t * 5.2 + o; return <Shaft key={o} a={[0, 0.07, 0]} b={[Math.cos(w) * 5.4, -0.1, Math.sin(w) * 5.4]} r={0.95} k={1.6 * a * beam} c="#FF5C8C" />; })}</> : null}</group>}
      </group>
    </group>
  );
};
// rings of the alarm, flat over the city
const Rings: React.FC<{ at: V3; t: number; t0: number; R?: number; n?: number; up?: boolean }> = ({ at, t, t0, R = 6, n = 4, up }) => <>{Array.from({ length: n }, (_, i) => { const u = (t - t0) / 1.6 - i / n; if (u <= 0) return null; const k = u % 1; return <mesh key={i} position={at} rotation={[up ? 0 : Math.PI / 2, 0, 0]} scale={0.4 + R * k} material={fade("#FF8FB4", 0.85 * (1 - k), { emissive: ALARM, glow: 0.9 })}><torusGeometry args={[1, 0.05 / (0.4 + R * k), 8, 90]} /></mesh>; })}</>;

const taxiGeo = () => build("fr-taxi", () => {
  const Y = "#FFC91F", K = "#2E2933", o: Part[] = [{ g: BX(1.0, 0.22, 0.46, 0.09), c: Y, at: [0, 0.23, 0] }, { g: BX(0.54, 0.22, 0.4, 0.08), c: Y, at: [-0.05, 0.42, 0] }, { g: BX(0.56, 0.13, 0.34, 0.03), c: "#3C4E63", at: [-0.05, 0.43, 0] }, { g: BX(0.42, 0.13, 0.415, 0.03), c: "#3C4E63", at: [-0.05, 0.43, 0] }, { g: BX(0.03, 0.15, 0.42, 0.008), c: Y, at: [-0.05, 0.43, 0] }, { g: BX(0.05, 0.05, 0.44, 0.02), c: "#C9CED6", at: [0.49, 0.16, 0] }, { g: BX(0.05, 0.05, 0.44, 0.02), c: "#C9CED6", at: [-0.49, 0.16, 0] }];
  for (const z of [-1, 1]) { for (let i = 0; i < 9; i++) o.push({ g: BX(0.09, 0.05, 0.012), c: i % 2 ? K : "#FFFFFF", at: [-0.36 + 0.09 * i, 0.25, z * 0.229] }); for (const x of [-0.3, 0.32]) o.push({ g: CY(0.115, 0.1, 24), c: K, at: [x, 0.115, z * 0.2], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.055, 0.108, 16), c: "#DDE3EA", at: [x, 0.115, z * 0.2], rot: [Math.PI / 2, 0, 0] }); o.push({ g: BX(0.012, 0.05, 0.09, 0.004), c: RED, at: [-0.5, 0.27, z * 0.16] }); }
  return o;
});
const taxiLit = () => build("fr-taxil", () => [{ g: BX(0.2, 0.09, 0.13, 0.02), c: "#FFFFFF", at: [-0.05, 0.57, 0] }, ...[-1, 1].map((z): Part => ({ g: sp(), c: "#FFFFFF", at: [0.49, 0.25, z * 0.15], s: [0.03, 0.045, 0.045] }))]);
// beam: its headlights are on
const Taxi: React.FC<{ at: V3; yaw?: number; s?: number; hop?: number; beam?: number }> = ({ at, yaw = 0, s = 1, hop = 0, beam = 0 }) => <group position={[at[0], at[1] + hop, at[2]]} rotation={[0, yaw, 0]} scale={s} dispose={null}><Built g={taxiGeo()} mat={painted(0.35, { coat: 0.5, env: 0.7 })} /><Built g={taxiLit()} mat={clay("#FFF6D6", { emissive: "#FFE08A", glow: r10(0.5 + 1.1 * beam) })} shadow={false} />{beam > 0.05 ? <><Pool at={[1.05, 0.02, 0]} r={[0.75, 0.42]} c="#FFE9A8" k={0.95 * beam} />{[-1, 1].map((z) => <Shaft key={z} a={[0.5, 0.25, z * 0.15]} b={[1.7, 0.1, z * 0.24]} r={0.24} k={1.2 * beam} c="#FFEFC0" />)}</> : null}</group>;
const tramGeo = () => build("fr-tram", () => {
  const Y = "#FFC91F", K = "#2E2933", G = "#4F6A8E", o: Part[] = [{ g: BX(1.15, 0.26, 0.42, 0.06), c: Y, at: [0, 0.27, 0] }, { g: BX(1.17, 0.06, 0.435, 0.02), c: "#FFFFFF", at: [0, 0.37, 0] }, { g: BX(1.12, 0.09, 0.42, 0.035), c: Y, at: [0, 0.58, 0] }, { g: BX(0.8, 0.05, 0.3, 0.02), c: "#E3A90C", at: [0, 0.64, 0] }, { g: BX(1.0, 0.1, 0.34, 0.02), c: "#3B3642", at: [0, 0.12, 0] }, { g: BX(1.02, 0.16, 0.36), c: "#5A4632", at: [0, 0.46, 0] }];
  for (const x of [-0.55, -0.28, 0, 0.28, 0.55]) for (const z of [-0.195, 0.195]) o.push({ g: BX(0.035, 0.2, 0.03, 0.008), c: Y, at: [x, 0.47, z] });
  for (const q of [-1, 1]) o.push({ g: BX(0.02, 0.15, 0.32), c: G, at: [q * 0.555, 0.47, 0] }, { g: BX(0.03, 0.16, 0.025), c: Y, at: [q * 0.565, 0.47, 0] }, { g: BX(0.05, 0.04, 0.4, 0.015), c: "#C9CED6", at: [q * 0.57, 0.15, 0] });
  for (const x of [-0.34, 0.34]) for (const z of [-0.18, 0.18]) o.push({ g: CY(0.085, 0.06, 18), c: K, at: [x, 0.085, z], rot: [Math.PI / 2, 0, 0] });
  return o;
});
const tramLit = () => build("fr-traml", () => [...[-1, 1].map((z): Part => ({ g: sp(), c: "#FFFFFF", at: [0.575, 0.25, z * 0.12], s: [0.025, 0.045, 0.045] })), ...[-0.415, -0.14, 0.14, 0.415].flatMap((x) => [-1, 1].map((z): Part => ({ g: BX(0.2, 0.13, 0.012), c: "#FFFFFF", at: [x, 0.46, z * 0.186] })))]);
const Tram: React.FC<{ at: V3; yaw?: number; s?: number; load?: React.ReactNode; beam?: number }> = ({ at, yaw = 0, s = 1, load, beam = 1 }) => <group position={at} scale={s} dispose={null}><group rotation={[0, yaw, 0]}><Built g={tramGeo()} mat={painted(0.4, { coat: 0.4 })} /><Built g={tramLit()} mat={WARM()} shadow={false} />{beam > 0.05 ? <Pool at={[1.0, 0.02, 0]} r={[0.7, 0.4]} c="#FFE9A8" k={0.9 * beam} /> : null}</group>{load}</group>;
const bikeGeo = () => build("fr-bike", () => { const Y = "#FFC91F"; return [{ g: BX(0.5, 0.07, 0.14, 0.03), c: Y, at: [0, 0.14, 0] }, { g: BX(0.24, 0.17, 0.15, 0.06), c: Y, at: [-0.15, 0.25, 0] }, { g: BX(0.22, 0.05, 0.13, 0.02), c: "#3B3642", at: [-0.14, 0.355, 0] }, limb([0.2, 0.14, 0], [0.14, 0.47, 0], 0.035, 0.024, Y), limb([0.14, 0.47, -0.12], [0.14, 0.47, 0.12], 0.018, 0.018, "#3B3642"), { g: sp(), c: "#FFF4C9", at: [0.2, 0.36, 0], s: [0.035, 0.045, 0.045] }, ...[-0.22, 0.27].flatMap((x): Part[] => [{ g: CY(0.095, 0.06, 22), c: "#2E2933", at: [x, 0.095, 0], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.045, 0.066, 16), c: "#DDE3EA", at: [x, 0.095, 0], rot: [Math.PI / 2, 0, 0] }])]; });
// the fast messenger seen from above: a scooter, a card on the back that is always turned to us
const Courier: React.FC<{ at: V3; yaw?: number; s?: number; t: number; go?: number; card?: number; tilt?: number }> = ({ at, yaw = 0, s = 1, t, go = 1, card = 1, tilt = -0.62 }) => (
  <group position={[at[0], at[1] + 0.02 * go * Math.abs(Math.sin(t * 26)), at[2]]} scale={s} dispose={null}>
    <group rotation={[0, yaw, -0.09 * go]}><Built g={bikeGeo()} mat={painted(0.35, { coat: 0.5 })} /><Seg a={[-0.12, 0.38, 0]} b={[-0.06, 0.62, 0]} r={0.085} r2={0.07} mat={clay(SIG)} />{[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[-0.06, 0.58, q * 0.07]} b={[0.13, 0.48, q * 0.1]} r={0.026} mat={clay(SIG)} /><Seg a={[-0.1, 0.38, q * 0.06]} b={[0.06, 0.19, q * 0.07]} r={0.034} mat={clay("#4A5AA0")} /></React.Fragment>)}
      <Ball at={[-0.03, 0.78, 0]} r={0.12} mat={clay(PAPER.skin)} /><mesh position={[-0.035, 0.8, 0]} rotation={[0, 0, 0.15]} geometry={once("fr-helm", () => new THREE.SphereGeometry(0.137, 28, 16, 0, Math.PI * 2, 0, 1.45))} material={gloss("#F2F4F8")} castShadow /><Seg a={[0.075, 0.77, -0.05]} b={[0.075, 0.77, 0.05]} r={0.03} mat={gloss("#2B2530")} /></group>
    <Pic rough at={[-0.12, 1.22, 0]} rot={[tilt, 0, 0.03 * Math.sin(t * 13) * go]} s={0.62 * card} />
  </group>
);
const officeGeo = () => build("fr-office", () => { const C = "#CFEAE4", D = "#1E9C8C", o: Part[] = [{ g: BX(1.7, 0.08, 1.2, 0.02), c: "#CDBFB3", at: [0, 0.04, 0.05] }, { g: BX(1.5, 1.9, 0.95, 0.03), c: C, at: [0, 0.98, 0] }, { g: BX(1.62, 0.1, 1.07, 0.03), c: D, at: [0, 1.95, 0] }, { g: BX(1.56, 0.07, 1.0, 0.02), c: D, at: [0, 0.62, 0] }, { g: BX(0.32, 0.46, 0.04, 0.01), c: D, at: [0, 0.3, 0.48] }]; for (const y of [0.92, 1.45]) for (const x of [-0.48, 0, 0.48]) o.push({ g: BX(0.32, 0.34, 0.03), c: "#FFFFFF", at: [x, y, 0.475] }); for (const x of [-0.48, 0.48]) o.push({ g: BX(0.32, 0.28, 0.03), c: "#FFFFFF", at: [x, 0.32, 0.475] }); return o; });
const offLit = () => build("fr-offlit", () => { const o: Part[] = []; for (const y of [0.92, 1.45]) for (const x of [-0.48, 0, 0.48]) o.push({ g: BX(0.25, 0.27, 0.03), c: "#FFFFFF", at: [x, y, 0.485] }); for (const x of [-0.48, 0.48]) o.push({ g: BX(0.26, 0.22, 0.03), c: "#FFFFFF", at: [x, 0.32, 0.485] }); return o; });
const Lens: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} rotation={[0, 0, 0.1]} scale={s}><mesh material={metal("#F0BE4A", { emissive: "#E0A020", glow: 0.35 })} castShadow><torusGeometry args={[0.26, 0.045, 14, 44]} /></mesh><mesh material={clay("#BFE6F5", { opacity: 0.55, rough: 0.05, coat: 1, emissive: "#7FC8E8", glow: 0.4 })}><circleGeometry args={[0.25, 40]} /></mesh><Seg a={[0.19, -0.19, 0]} b={[0.38, -0.38, 0]} r={0.045} mat={clay("#A8703F")} /></group>;
const Office: React.FC<{ at?: V3; s?: number }> = ({ at = OF, s = 1 }) => <group position={at} scale={s} dispose={null}><Built g={officeGeo()} mat={painted(0.6)} /><Built g={offLit()} mat={WARM()} shadow={false} /><Lens at={[0.1, 2.42, 0.1]} /></group>;
const PAGE = "#FFFBF1";
const pagesGeo = (q: number) => build(`fr-pages${q}`, () => { const o: Part[] = [{ g: BX(7.9, 0.3, 11.4, 0.08), c: PAGE, at: [q * 4.0, -0.65, 0.2] }, { g: BX(8.3, 0.1, 12.0, 0.04), c: "#E8663C", at: [q * 4.05, -0.85, 0.2] }]; for (let i = 0; i < 17; i++) o.push({ g: BX(i % 5 === 4 ? 1.3 : 2.2, 0.01, 0.09), c: "#D5CBBE", at: [q * (6.35 - (i % 5 === 4 ? 0.45 * q : 0)), -0.497, -4.6 + 0.58 * i] }); return o; });
type CityP = { t: number; book?: boolean; rise?: number; wave?: number; short?: number; long?: number; grey?: number; web?: number; alarm?: number; almond?: Partial<AlmP>; ring0?: number; rank?: React.ReactNode; shortHot?: number; bare?: boolean; children?: React.ReactNode };
// book: it stands on the open pages of a book; bare: only the land and the roads
const City: React.FC<CityP> = ({ t, book, rise = 1, wave = 1, short = 1, long = 1, grey = 1, web = 0, alarm = 0, almond = {}, ring0, rank, shortHot = 1, bare, children }) => {
  const n = Math.round(7 * short), lm = (x: number) => { const u = clamp01((wave * 1.35 - (x + 4.2) / 8.6) / 0.32); return Math.max(0.001, u >= 1 ? 1 : u * (2.1 - 1.1 * u)); }, red = alarm > 0.1 ? 0.5 + 0.5 * Math.sin(t * 14) : 0;
  return (
    <group dispose={null}>
      {book ? <><Built g={pagesGeo(1)} mat={painted(0.9)} /><Built g={pagesGeo(-1)} mat={painted(0.9)} /></> : null}
      {rise > 0.02 ? (
        <group scale={[rise, rise, rise]}>
          <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]}><Puff name="fr-isle" pts={ISLE} depth={0.33} bevel={0.06} mat={clay("#4B8276", { rough: 0.95 })} /></group>
          <Swarm r={0.3} mat={clay("#F08FB0", { rough: 0.5, coat: 0.2, emissive: ALARM, glow: r10(0.1 + 0.25 * red) })} pts={once("fr-rim", () => { const c = new THREE.CatmullRomCurve3(ISLE.map(([x, y]) => new THREE.Vector3(x, 0, -y)), true, "centripetal"); return Array.from({ length: 50 }, (_, i) => { const p = c.getPointAt(i / 50), k = 1.045 + 0.02 * Math.sin(i * 2.3); return { p: [p.x * k, -0.3 + 0.05 * Math.sin(i * 1.7), p.z * k] as V3, r: 0.33 + 0.07 * Math.sin(i * 2.9) }; }); })} />
          <Road name="river" pts={RIVER} w={0.52} c="#4F9BE8" y={0.006} glow={0.3} />
          {GREYS.map((p, i) => <React.Fragment key={i}><Road name={`g${i}`} pts={p} w={0.2} c="#A7A2C0" y={0.01} to={grey} glow={0.1} /></React.Fragment>)}
          {web > 0.01 ? WEB.map((p, i) => <Road key={i} name={`w${i}`} pts={p} w={0.13} c={i % 2 ? "#D6D2F2" : "#B9B4E0"} y={0.014 + 0.0012 * i} to={clamp01(web * 2.2 - i * 0.11)} glow={0.7} />) : null}
          <Road name="long" pts={LONG} w={0.5} c="#D6F5EE" y={0.02} to={long} glow={0.3} /><Road name="long" pts={LONG} w={0.4} c={CALM} y={0.026} to={long} glow={0.4} />
          <Copies geo={BX(0.17, 0.01, 0.035)} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.3 })} shadow={false} items={Array.from({ length: 34 }, (_, i) => { const u = (i + 0.5) / 34, q = along("long", LONG, 0.5, u); return { p: [q.p[0], 0.032, q.p[2]] as V3, yaw: q.yaw, s: u < long ? 1 : 0.001 }; })} />
          {long > 0.7 ? <group position={[-1.75, 0.05, -2.24]} rotation={[0, 0.2, 0]}>{[-1, 1].map((q) => <group key={q}><RBox at={[q * 0.3, 0.09, 0]} size={[0.06, 0.16, 0.95]} r={0.02} mat={clay("#F7EFE2")} /></group>)}</group> : null}
          <Copies geo={BX(0.23, 0.05, 0.44, 0.015)} mat={gloss(ALARM, { emissive: ALARM, glow: 0.8 })} items={Array.from({ length: 7 }, (_, i) => { const q = along("short", SHORT, 0.4, (i + 0.5) / 7); return { p: [q.p[0], 0.03, q.p[2]] as V3, yaw: q.yaw, s: [i < n ? 1 : 0.001, 1, shortHot] as V3 }; })} />
          {n > 0 ? <Pool at={[0.2, 0.04, 2.34]} r={[1.5 * short, 0.75]} c="#FF5C96" k={0.45 + 0.2 * (shortHot - 1)} /> : null}
          {bare ? null : <><Houses wave={wave} /><CityLamps long={wave > 0.95 ? long : 0} short={wave > 0.95 ? short : 0} />
          <group position={ST} scale={[1, lm(ST[0]), 1]}><Station /><Built g={horseGeo()} mat={painted(0.6)} /><Pool at={[0, 0.09, 0.75]} r={[1.5, 0.6]} c="#FFC062" k={0.75} /></group>
          <Almond at={AL} s={lm(AL[0])} t={t} alarm={alarm} beam={0.45} {...almond} /><Pool at={[AL[0], 0.03, AL[2]]} r={1.1} c={ALARM} k={0.4 + 0.5 * red} />
          <group scale={[1, lm(OF[0]), 1]}><Office /></group><Pool at={[OF[0], 0.03, OF[2] + 0.7]} r={[1.2, 0.6]} c="#8FF0DC" k={0.5} />
          {rank ?? <Rank k={lm(RANK[0])} t={t} />}</>}
          {ring0 !== undefined && t > ring0 ? <Rings at={[AL[0], 1.5, AL[2]]} t={t} t0={ring0} /> : null}
          {children}
        </group>
      ) : null}
    </group>
  );
};
const Rank: React.FC<{ k?: number; t: number; go?: [number, number, number]; up?: number }> = ({ k = 1, t, go = [0, 0, 0], up = 0 }) => (
  <group position={RANK} scale={k}>
    <RBox at={[0, 0.015, 0]} size={[2.7, 0.03, 0.62]} r={0.01} mat={clay("#7E7A9C", { rough: 0.9 })} />
    {[0, 1, 2].map((i) => { const u = go[i], p: V3 = [-0.86 + 0.86 * i + (i === 2 ? 4.5 : i === 1 ? 1.2 : -2.6) * u, 0.02, 0.02 + (i === 2 ? 0.4 : i === 1 ? 3.4 : 1.6) * u * u]; return <Taxi key={i} at={p} s={0.72} yaw={i === 2 ? -0.1 * u : i === 1 ? -1.2 * smooth(u * 2) : u > 0.02 ? Math.PI + 0.5 * u : 0} hop={0.06 * up * Math.abs(Math.sin(t * 13 + i))} beam={Math.max(u > 0 ? 1 : 0, 0.8 * up)} />; })}
    <Seg a={[-1.5, 0, 0.05]} b={[-1.5, 0.85, 0.05]} r={0.025} mat={clay("#3B3642")} /><RBox at={[-1.5, 0.95, 0.05]} size={[0.52, 0.27, 0.05]} r={0.03} rot={[-0.3, 0, 0]} mat={gloss(SIG, { emissive: SIG, glow: 0.4 })} /><Words at={[-1.5, 0.956, 0.082]} rot={[-0.3, 0, 0]} h={0.24}>ՏԱՔՍԻ</Words>
  </group>
);
const starMat = () => once("fr-starm", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", fog: false, toneMapped: false }));
const Stars: React.FC = () => <Copies geo={once("fr-star", () => new THREE.SphereGeometry(1, 8, 6))} mat={starMat()} shadow={false} items={once("fr-stari", () => Array.from({ length: 340 }, (_, i) => { const a = random(`sa${i}`) * Math.PI * 2, e = Math.asin(random(`se${i}`) * 1.9 - 0.95), R = 95; return { p: [R * Math.cos(e) * Math.sin(a), R * Math.sin(e), -R * Math.cos(e) * Math.cos(a)] as V3, s: 0.07 + 0.2 * Math.pow(random(`sr${i}`), 3) }; }))} />;
const Moon: React.FC<{ az: number; el: number; r?: number }> = ({ az, el, r = 2.6 }) => { const R = 85, p: V3 = [R * Math.cos(el) * Math.sin(az), R * Math.sin(el), -R * Math.cos(el) * Math.cos(az)]; return <><Pool at={p} r={r * 4.4} up c="#8FA6FF" k={0.6} /><mesh position={p} material={once("fr-moonm", () => new THREE.MeshBasicMaterial({ color: "#FFF3CF", fog: false, toneMapped: false }))}><sphereGeometry args={[r, 40, 28]} /></mesh>{[[0.3, 0.3, 0.2], [-0.35, 0.05, 0.26], [0.15, -0.4, 0.16]].map(([x, y, q]) => <Ball key={x} at={[p[0] + x * r, p[1] + y * r, p[2] + r * 0.86]} r={[q * r, q * r, 0.2]} mat={once("fr-moonc", () => new THREE.MeshBasicMaterial({ color: "#EADDB0", fog: false, toneMapped: false })) as unknown as THREE.Material} shadow={false} />)}</>; };
// the stage of everything that happens in the city at night
const Dark: React.FC<StudioProps & { moon?: [number, number, number?] }> = ({ moon, children, ...p }) => <><Studio at={[0, 0, 0]} area={7.5} floor={false} bg={NBG} ambient={0.62} shade={0.78} light={1.75} keyDir={[-5, 9, 5.5]} keyColor="#C3CEFF" {...p}><Sky c={NIGHTSKY} /><Stars />{moon ? <Moon az={moon[0]} el={moon[1]} r={moon[2]} /> : null}{children}</Studio><Grade night={0.75} from={50} /></>;

// ================================================================ the same city from the pavement: here people are people
const TW = 26, WALLS = ["#E3AE98", "#D39A8C", "#EFCDB4", "#B98FA8", "#E3C39A", "#C98A7C", "#9FA8D0"], RF = ["#8E4B45", "#6E4A78", "#7F5548", "#565C92"];
type Cell = { x: number; w: number; h: number; d: number; c: string; r: string; gable: boolean };
const townCells = () => once("fr-tc", () => { const w = Array.from({ length: 10 }, (_, i) => 1.9 + 1.5 * random(`tw${i}`)), k = TW / w.reduce((a, b) => a + b, 0); let x = -TW / 2; return w.map((q, i): Cell => { const W = q * k, o = { x: x + W / 2, w: W, h: 2.7 + 2.6 * random(`th${i}`), d: 2.2, c: WALLS[(i * 3) % 7], r: RF[i % 4], gable: random(`tg${i}`) > 0.35 }; x += W; return o; }); });
const GABLE = (w: number, h: number, d: number) => { const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2); };
const townWins = (lit: boolean) => townCells().flatMap((b, i) => { const F = Math.max(1, Math.round(b.h / 1.55)), n = Math.max(2, Math.round(b.w / 1.0)); return Array.from({ length: F * n }, (_, q) => ({ x: b.x + ((q % n) - (n - 1) / 2) * (b.w / n), y: 1.12 + Math.floor(q / n) * ((b.h - 0.7) / F), door: q === 1, on: random(`tl${i}|${q}`) > 0.28, z: b.d / 2 })).filter((w) => !w.door && w.on === lit); });
const townGeo = () => build("fr-town", () => {
  const o: Part[] = [];
  townCells().forEach((b, i) => {
    const n = Math.max(2, Math.round(b.w / 1.0));
    o.push({ g: new THREE.BoxGeometry(b.w - 0.03, b.h, b.d), c: b.c, at: [b.x, b.h / 2, 0] }, { g: new THREE.BoxGeometry(b.w, 0.34, b.d + 0.08), c: "#7C6A86", at: [b.x, 0.17, 0] }, { g: new THREE.BoxGeometry(b.w + 0.05, 0.12, b.d + 0.16), c: "#F2DCCB", at: [b.x, b.h, 0] });
    o.push(b.gable ? { g: GABLE(b.w + 0.04, 0.95, b.d + 0.2), c: b.r, at: [b.x, b.h + 0.06, 0] } : { g: new THREE.BoxGeometry(b.w - 0.2, 0.3, b.d - 0.3), c: b.r, at: [b.x, b.h + 0.2, 0] }, { g: new THREE.BoxGeometry(0.28, 0.75, 0.3), c: "#8A6470", at: [b.x + b.w * 0.24, b.h + 0.75, -0.3] });
    const dx = b.x + (1 - (n - 1) / 2) * (b.w / n); o.push({ g: new THREE.BoxGeometry(0.78, 1.5, 0.06), c: "#F2DCCB", at: [dx, 0.75, b.d / 2 + 0.02] }, { g: new THREE.BoxGeometry(0.6, 1.4, 0.08), c: ["#4F6E9A", "#8A4E58", "#4E7F78"][i % 3], at: [dx, 0.7, b.d / 2 + 0.03] }, { g: sp(), c: "#E3B34C", at: [dx + 0.2, 0.7, b.d / 2 + 0.09], s: [0.035, 0.035, 0.035] }, { g: new THREE.BoxGeometry(0.9, 0.12, 0.4), c: "#A79AB4", at: [dx, 0.06, b.d / 2 + 0.2] });
  });
  for (const w of [...townWins(true), ...townWins(false)]) o.push({ g: BX(0.6, 0.84, 0.06, 0.02), c: "#F7E9DC", at: [w.x, w.y, w.z + 0.02] }, { g: BX(0.68, 0.06, 0.16, 0.015), c: "#F7E9DC", at: [w.x, w.y - 0.44, w.z + 0.08] });
  for (const w of townWins(false)) o.push({ g: BX(0.48, 0.72, 0.07), c: "#3C4780", at: [w.x, w.y, w.z + 0.022] });
  return o;
});
const townLit = () => build("fr-townl", () => townWins(true).flatMap((w) => [-0.125, 0.125].flatMap((dx) => [-0.19, 0.19].map((dy): Part => ({ g: BX(0.225, 0.35, 0.07), c: "#FFFFFF", at: [w.x + dx, w.y + dy, w.z + 0.022] })))));
const Town: React.FC<{ z?: number; off?: number; n?: number }> = ({ z = -4.6, off = 0, n = 1 }) => <>{Array.from({ length: n }, (_, i) => { const x = off + (i - (n - 1) / 2) * TW; return <group key={i} position={[x, 0, z]}><Built g={townGeo()} mat={painted(0.9)} /><Built g={townLit()} mat={WARM()} shadow={false} /></group>; })}</>;
const lampGeo = () => build("fr-slamp", () => [{ g: CY(0.12, 0.2, 18, 0.09), c: "#2B2F55", at: [0, 0.1, 0] }, { g: CY(0.045, 2.9, 14, 0.035), c: "#2B2F55", at: [0, 1.55, 0] }, { g: CY(0.12, 0.05, 18), c: "#2B2F55", at: [0, 2.98, 0] }, { g: CY(0.19, 0.12, 18, 0.05), c: "#2B2F55", at: [0, 3.42, 0] }]);
const SLamp: React.FC<{ at: V3; lit?: boolean }> = ({ at, lit }) => <group position={at}><Built g={lampGeo()} mat={painted(0.5)} /><mesh position={[0, 3.18, 0]} material={clay("#FFF0C0", { emissive: "#FFD36A", glow: 1.6 })}><cylinderGeometry args={[0.15, 0.1, 0.36, 18]} /></mesh><Soft color="#FFE0A0" pts={[{ p: [0, 3.18, 0.1], r: 0.95, a: 0.62 }]} /><Pool at={[0, 0.015, 0.1]} r={[1.7, 1.2]} c="#FFC468" k={0.75} />{lit ? <pointLight position={[0, 2.9, 0.6]} color="#FFCF80" intensity={7} distance={6} decay={1.6} /> : null}</group>;
// paving: big flat stones, a kerb along z = kerb
const paveGeo = () => build("fr-pave", () => { const o: Part[] = [{ g: new THREE.BoxGeometry(60, 0.1, 40), c: "#5B6296", at: [0, -0.07, 0] }]; for (let i = 0; i < 26; i++) for (let j = 0; j < 14; j++) { const q = random(`pv${i}|${j}`); o.push({ g: BX(1.04, 0.05, 0.84, 0.014), c: q > 0.66 ? "#7379B0" : q > 0.33 ? "#6A71A8" : "#7F84B8", at: [-13.5 + 1.08 * i + (j % 2) * 0.54, -0.025, -5 + 0.88 * j] }); } return o; });
const Pave: React.FC = () => <Built g={paveGeo()} mat={painted(0.75, { coat: 0.12 })} />;
const SK = 3.4; // the station this many times bigger than on the map
const Street: React.FC<StudioProps & { station?: boolean; sx?: number; sz?: number; moon?: [number, number, number?]; lamps?: V3[]; town?: number }> = ({ station, sx = 0, sz = -4.2, moon = [-0.16, 0.2, 2.6], lamps = [[-3.1, 0, -1.6], [3.1, 0, -1.6]], town = -6.4, children, ...p }) => (
  <Dark at={[0, 0.8, 0]} area={5} light={1.5} ambient={0.6} keyDir={[-4, 6, 6]} moon={moon} {...p}><Pave /><Town z={town} />{station ? <group position={[sx, 0, sz]} scale={SK}><Station /><Pool at={[0, 0.015, 0.95]} r={[1.6, 0.7]} c="#FFBE5C" k={0.85} /><RBox at={[0, 0.845, 0.44]} size={[0.6, 0.13, 0.03]} r={0.012} mat={clay("#2F3E86")} /><Words at={[0, 0.848, 0.457]} h={0.125} color="#FFF1C8">ԿԱՅԱՐԱՆ</Words></group> : null}{lamps.map((l, i) => <SLamp key={i} at={l} lit={i < 2} />)}{children}</Dark>
);
// the scooter; its rider sits on it and looks along +z
const vespaGeo = () => build("fr-vespa", () => {
  const Y = "#FFC91F", K = "#2E2933", o: Part[] = [{ g: BX(0.3, 0.07, 0.5, 0.03), c: Y, at: [0, 0.25, 0.1] }, { g: BX(0.26, 0.012, 0.4), c: K, at: [0, 0.29, 0.1] }, { g: BX(0.44, 0.62, 0.05, 0.024), c: Y, at: [0, 0.56, 0.38], rot: [-0.24, 0, 0] }, limb([0, 0.5, 0.42], [0, 0.17, 0.58], 0.035, 0.035, "#C9CED6"), { g: sp(), c: Y, at: [0, 0.31, 0.56], s: [0.085, 0.09, 0.2] }];
  for (const z of [0.58, -0.42]) o.push({ g: CY(0.175, 0.1, 30), c: K, at: [0, 0.175, z], rot: [0, 0, Math.PI / 2] }, { g: CY(0.095, 0.11, 24), c: "#FFFFFF", at: [0, 0.175, z], rot: [0, 0, Math.PI / 2] }, { g: CY(0.035, 0.12, 16), c: "#C9CED6", at: [0, 0.175, z], rot: [0, 0, Math.PI / 2] });
  o.push(limb([0, 0.6, 0.37], [0, 0.98, 0.26], 0.035, 0.03, Y), limb([-0.3, 1.0, 0.2], [0.3, 1.0, 0.2], 0.02, 0.02, "#C9CED6"), limb([-0.31, 1.0, 0.2], [-0.2, 1.0, 0.2], 0.03, 0.03, K), limb([0.31, 1.0, 0.2], [0.2, 1.0, 0.2], 0.03, 0.03, K), { g: BX(0.2, 0.14, 0.13, 0.05), c: Y, at: [0, 1.0, 0.26] });
  for (const q of [-1, 1]) o.push({ g: sp(), c: Y, at: [q * 0.1, 0.42, -0.36], s: [0.13, 0.2, 0.34] }, limb([q * 0.26, 1.0, 0.22], [q * 0.32, 1.17, 0.24], 0.008, 0.008, "#C9CED6"), { g: CY(0.055, 0.015, 20), c: "#C9CED6", at: [q * 0.33, 1.2, 0.24], rot: [Math.PI / 2, 0, 0] });
  o.push({ g: BX(0.26, 0.1, 0.56, 0.045), c: K, at: [0, 0.66, -0.26] }, { g: BX(0.32, 0.03, 0.26, 0.01), c: "#C9CED6", at: [0, 0.66, -0.66] }, limb([0.15, 0.2, -0.5], [0.15, 0.16, -0.78], 0.035, 0.04, "#C9CED6"), { g: BX(0.09, 0.05, 0.03, 0.01), c: RED, at: [0, 0.5, -0.7] });
  return o;
});
// Rider: the fast twin on the scooter with the rough picture on the rack. at = the point under the seat, yaw 1.57 = it drives to the right. pic: turned to us from its side
const Rider: React.FC<{ at: V3; yaw: number; t: number; go: number; picS?: number; wheelie?: number; face?: ToyPose["face"]; aim?: V3; lean?: number; picYaw?: number; left?: ArmP }> = ({ at, yaw, t, go, picS = 0.78, wheelie = 0, face, aim, lean = 0.2, picYaw = -Math.PI / 2, left }) => {
  const j = go * 0.018 * Math.sin(t * 38);
  return (
    <group position={[at[0], at[1] + Math.abs(j), at[2]]} rotation={[0, yaw, 0]} dispose={null}><group position={[0, 0, -0.42]} rotation={[-0.55 * wheelie, 0, 0]}><group position={[0, 0, 0.42]}>
      <Built g={vespaGeo()} mat={painted(0.32, { coat: 0.6, env: 0.7 })} /><Ball at={[0, 1.0, 0.335]} r={[0.07, 0.06, 0.02]} mat={clay("#FFF6D6", { emissive: "#FFE08A", glow: 1.6 })} shadow={false} />
      <Shaft a={[0, 1.0, 0.34]} b={[0, 0.3, 2.9]} r={0.6} k={1.5} c="#FFEBB0" /><Pool at={[0, 0.02, 2.3]} r={[0.75, 1.3]} c="#FFE3A0" k={0.95} />
      <Sig kind={1} t={t} at={[0, 0, -0.2]} aim={aim} hs={0.7} pose={{ hip: -0.06, lean, feet: [{ p: [-0.09, 0.23, 0.32] }, { p: [0.09, 0.23, 0.32] }], arms: [{ to: [-0.24, 1.0, 0.36], pole: [-1, -0.5, -0.3] }, left ? { to: left.to, pole: left.pole ?? [1, -0.5, 0] } : { to: [0.24, 1.0, 0.36], pole: [1, -0.5, -0.3] }], face: face ?? { open: 0.35, brow: 0.7, blush: 0.6 } }} eyes={{ open: 1 }} hands={left ? [{ i: 1, dir: left.dir, up: left.up, pose: left.pose }] : []} />
      <Pic rough back at={[0, 0.72 + 0.7 * picS, -0.68]} rot={[0.05 * Math.sin(t * 9) * go, picYaw, 0.03 * Math.sin(t * 13) * go]} s={picS} />
    </group></group></group>
  );
};

// ================================================================ question, second half: his head opens, and there are roads in it
const HUBC: V3 = [-1.7, 0.16, 1.9], GREY5: V3[][] = GREYS; // where the roads part, in the city's own metres
const SKULL = 1.777; // height of the opened head
const Lid: React.FC<{ k: number }> = ({ k }) => <group position={[0, -0.02, -0.185]} rotation={[-2.05 * k, 0, 0]}><group position={[0, 0, 0.185]}><mesh scale={[0.212, 0.14, 0.205]} geometry={once("fr-lid", () => new THREE.SphereGeometry(1, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay("#4A3428", { rough: 0.75 })} castShadow /><mesh position={[0, -0.001, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#F7B6C6", { rough: 0.6 })}><circleGeometry args={[0.205, 44]} /></mesh>
  {[[0, 0.08, 0.16], [0.12, 0.08, 0.12], [-0.12, 0.08, 0.12], [0.18, 0.05, 0.02], [-0.18, 0.05, 0.02], [0, 0.135, 0.04], [0.1, 0.115, 0.0], [-0.1, 0.115, 0.0], [0.06, 0.12, -0.11], [-0.07, 0.12, -0.11], [0.15, 0.05, -0.12], [-0.15, 0.05, -0.12], [0, 0.07, -0.17]].map(([x, y, z], i) => <Ball key={i} at={[x, y, z]} r={0.078} mat={clay("#4A3428", { rough: 0.75 })} />)}</group></group>;
const Inside: React.FC<ShotP> = ({ t, T }) => {
  const op = smooth((t - T.known - 0.55) / 0.75), at0 = T.sig - 0.05, k = smooth((t - at0) / 0.7), g = (i: number) => smooth((t - T.roads + 0.35 - 0.07 * i) / (i === 4 ? 0.35 : 1.2)), hot = bump(t, T.oneR + 0.05, 0.6) + bump(t, T.shortQ, 0.7);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 1.35, yaw: 0.24, pitch: 0.1, fov: 32 }, { at: T.known - 0.1, dur: 1.4, c: [0, 1.6, 0], h: 1.0, yaw: 0.1, pitch: 0.34 }, { at: T.sig - 0.5, dur: 1.5, c: [0, 1.74, 0.02], h: 0.62, yaw: 0.02, pitch: 0.72 }, { at: T.roads + 0.3, dur: 2.4, c: [0, 1.76, 0.02], h: 0.5, yaw: -0.14, pitch: 0.88 }]);
  const u = (v: number, i: number) => (((t - T.roads + 0.2) * v + i * 0.31) % 1.3 + 1.3) % 1.3, IN: V3[] = [[-1.7, -2.6, 6.2], [-1.75, 0.9, 5.6], [-1.75, 1.1, 4.0], HUBC];
  const run = (n: string, p: V3[], w: number, v: number, i: number, r: number, c = SIG) => { const x = u(v, i); return x > 1 || t < T.roads - 0.15 ? null : <Ball key={n} at={[along(n, p, w, x).p[0], 0.14, along(n, p, w, x).p[2]]} r={r} mat={clay(c, { emissive: c, glow: 1.4 })} shadow={false} />; };
  return (
    <>
      <Room view={cam} k={0.5} at={[0, 1.4, 0]} area={1.2} ambient={0.62} light={1.9}>
        <Bedroom k={0.5} t={t} eyes={0} table={[-0.72, 0, -1.15]} />
        <People t={t} at={[0, 0, 0]} look={{ ...PJ, style: op > 0.0 ? "bald" : "curly" }} pose={{ arms: DOWN, head: { pitch: -0.05 }, face: { smile: op > 0.5 ? 0.2 : -0.2, brow: 0.6 + 0.4 * op, worry: 0.7 * op, open: Math.max(0.45 * smooth((t - T.known - 0.75) / 0.4), 0.3 * bump(t, T.known + 0.5, 0.9)) } }} eyes={{ pitch: 0.42 * op, yaw: 0.12 * Math.sin(t * 1.3) }}
          onHead={op > 0.0 ? <group position={[0, SKULL - 1.577, 0]}><Lid k={op} />{Array.from({ length: 17 }, (_, i) => { const a = (i / 17) * Math.PI * 2; return <Ball key={i} at={[Math.sin(a) * 0.2, -0.055 - 0.022 * (1 - Math.cos(a)) * 0.6 - 0.008 * (i % 2), Math.cos(a) * 0.19 - 0.005]} r={0.056 + 0.006 * (i % 3)} mat={clay("#4A3428", { rough: 0.75 })} />; })}<mesh position={[0, -0.062, 0]} material={clay("#F7B6C6", { rough: 0.6 })} castShadow><cylinderGeometry args={[0.2, 0.17, 0.09, 48]} /></mesh></group> : null}>
          {op > 0.0 ? <group position={[0, SKULL + 0.008, 0.0]} scale={0.0415}><City t={t} bare wave={0} grey={g(0)} long={g(1)} short={g(4)} shortHot={1 + 0.7 * hot} rise={Math.min(1, 0.4 + op)}>
            <Ball at={HUBC} r={0.34 + 0.1 * bump(t, at0 + 0.65, 0.4)} mat={clay("#FFFFFF", { emissive: "#FFE9B0", glow: 0.8 })} /><Pool at={[HUBC[0], 0.06, HUBC[2]]} r={1.3} c="#FFDf90" k={0.8} />
            {k > 0 && k < 1 ? <><Ball at={curveAt(IN, k)} r={0.3} mat={clay(SIG, { emissive: SIG, glow: 1.6 })} shadow={false} /><Soft color="#FFE07A" pts={[{ p: curveAt(IN, k).toArray() as V3, r: 0.045, a: 0.8 }]} /></> : null}
            {run("long", LONG, 0.5, 0.42, 0, 0.2)}{run("short", SHORT, 0.4, 1.3, 1, 0.24)}{GREY5.map((p, i) => run(`g${i}`, p, 0.2, 0.7, i + 2, 0.12, "#FFE9A8"))}
            <group position={[2.05, 0, 2.3]} scale={1 + 0.35 * hot}><Ball at={[0, 0.3, 0]} r={[0.34, 0.5, 0.34]} mat={gloss(ALARM, { emissive: ALARM, glow: 0.7 })} /></group><Ball at={[1.7, 0.2, -2.8]} r={0.34} mat={gloss(CALM, { emissive: CALM, glow: 0.6 })} />
          </City></group> : null}
        </People>
        <pointLight position={[0.3, 2.3, 0.7]} color="#FFD9C0" intensity={1.6} distance={2.6} />
      </Room>
      <Note on={pop(t, T.known + 0.2)}>մոդել</Note>
      <Tag x={540} y={236} on={lab(t, T.sig + 0.5, T.oneR - 0.25)} size={56}>մի քանի ճանապարհ</Tag>
      <Tag x={540} y={236} on={pop(t, T.oneR - 0.05)} size={56} bg={ALARM_L}>մեկն ավելի կարճ է</Tag>
    </>
  );
};

// ================================================================ station: he opens the book in bed, and a city stands up on the quilt
const COVER: React.FC = () => <><Words at={[0, 0.19, 0.012]} h={0.1} max={0.4} color="#FFF6E6">Դին Բըրնեթ</Words><group position={[0.01, -0.01, 0.0]} scale={0.13}><Puff name="fr-cover" pts={[[-0.86, -0.1], [-0.92, 0.25], [-0.72, 0.6], [-0.3, 0.78], [0.15, 0.78], [0.5, 0.58], [0.66, 0.26], [0.58, 0.0], [0.28, -0.1], [0.08, -0.32], [-0.3, -0.36], [-0.6, -0.26]]} depth={0.02} bevel={0.05} mat={clay("#F9B4C8")} /></group><Words at={[0, -0.13, 0.012]} h={0.095} max={0.42} color="#FFF6E6">Ապուշ</Words><Words at={[0, -0.215, 0.012]} h={0.095} max={0.42} color="#FFF6E6">ուղեղը</Words></>;
const BB: V3 = [-0.08, 0, -0.66], BT = 0.05;
const BookBed: React.FC<ShotP> = ({ t, T }) => {
  const flat = t > T.brain - 0.4, o = smooth((t - T.brain + 0.4) / 0.55), rise = o < 0.5 ? 0 : Math.min(1.04, pop(t, T.brain - 0.12, 8, 0.7)), wave = clamp01((t - T.city + 0.8) / 1.1), look = smooth((t - T.city) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [-0.06, 1.2, -0.2], h: 1.36, yaw: 0.16, pitch: 0.06, fov: 34 }, { at: T.st.start, dur: 1.5, c: [-0.06, 1.2, -0.2], h: 1.18, yaw: 0.02, pitch: 0.06 }, { at: T.brain - 0.42, c: [-0.06, 1.12, -0.05], h: 1.3, yaw: -0.14, pitch: 0.4, fov: 34 }, { at: T.brain - 0.42, dur: 1.2, c: [-0.06, 1.06, 0.0], h: 1.16, yaw: -0.05, pitch: 0.46 }, { at: T.city - 0.1, dur: 1.5, c: [-0.06, 1.1, 0.06], h: 1.04, yaw: 0.1, pitch: 0.5 }]);
  const hands: [V3, V3] = flat ? [[-0.46, 0.97, 0.3], [0.46, 0.97, 0.3]] : [[-0.215, 0.95, 0.34], [0.215, 0.95, 0.34]], arm = (i: 0 | 1): ArmP => ({ to: hands[i], pole: [i ? 1 : -1, -0.6, 0], dir: flat ? [i ? -0.2 : 0.2, -0.25, 1] : [i ? -0.5 : 0.5, 0.35, 0.6], up: [i ? 0.3 : -0.3, 1, 0.2], pose: "open" });
  return (
    <>
      <Room view={cam} k={0.4} at={[0, 1, -0.2]} area={1.7} ambient={0.56} light={1.55}>
        <Bedroom k={0.4} t={t} eyes={0} table={[-0.98, 0, -0.95]} win={[-1.02, 1.85, WALLZ]} />
        <InBed t={t} at={BB} turn={BT} up={0.12} left={arm(1)} right={arm(0)} aim={flat ? [0, 0.9, 0.12] : [0.05 * Math.sin(t * 5), 1.15, 0.3]} hs={0.55} face={flat ? { open: 0.5 * look, smile: 0.8, brow: 1, blush: 0.7 } : { smile: 0.4, brow: 0.3 }} eyes={{ open: flat ? 1 : 0.8 }}>
          {flat ? <group position={[0, 0.93, 0.74]} rotation={[0.24, 0, 0]} scale={0.063}><group position={[4 * (1 - o), 0, 0]}>{o < 0.98 ? <><Built g={pagesGeo(1)} mat={painted(0.9)} /><group rotation={[0, 0, Math.PI * (1 - o)]}><Built g={pagesGeo(-1)} mat={painted(0.9)} /></group></> : null}<City t={t} book={o >= 0.98} rise={Math.max(0, rise)} wave={wave} short={0} long={0} grey={wave} almond={{ sleep: 1 }} /></group></group>
            : <group position={[0, 1.0, 0.44]} rotation={[-0.18, 0, 0.02 * Math.sin(t * 2)]}><RBox at={[0, 0, -0.02]} size={[0.43, 0.58, 0.05]} r={0.012} mat={clay("#FFFBF1")} /><RBox at={[0, 0, 0.004]} size={[0.45, 0.6, 0.014]} r={0.006} mat={clay("#E8663C", { rough: 0.6 })} /><COVER /></group>}
          {flat ? <pointLight position={[0, 1.12, 0.72]} color="#FFC58A" intensity={1.5 * wave} distance={1.6} decay={1.2} /> : null}
        </InBed>
      </Room>
      <Note on={pop(t, T.brain + 0.3)}>մոդել</Note>
      <Tag x={540} y={236} on={pop(t, T.brain - 0.05)} size={58}>ուղեղը՝ որպես քաղաք</Tag>
    </>
  );
};
// the eye and the ear are the two tunnels into the city
const EARP: [number, number][] = [[-0.12, -0.6], [0.12, -0.62], [0.26, -0.42], [0.3, -0.1], [0.46, 0.18], [0.44, 0.5], [0.2, 0.74], [-0.12, 0.72], [-0.34, 0.46], [-0.36, 0.05], [-0.26, -0.35]];
const CARDTILT = -0.6;
const SndCard: React.FC<{ s: number; at?: V3; tilt?: number }> = ({ s, at = [0, 0.95, 0.05], tilt = CARDTILT }) => s <= 0.02 ? null : <group position={at} rotation={[tilt, 0, 0]} scale={s}><RBox at={[0, 0, -0.03]} size={[1.1, 1.0, 0.05]} r={0.02} mat={clay("#FFFFFF")} /><Arcs at={[-0.12, 0, 0.03]} dir={[1, 0, 0]} s={0.95} /></group>;
const railGeo = (w: number, len: number) => build(`fr-rails${w}|${len}`, () => { const o: Part[] = [{ g: new THREE.BoxGeometry(w * 1.5, 0.03, len), c: "#6A5F86", at: [0, 0.0, len / 2] }]; for (let i = 0; i < len / 0.4; i++) o.push({ g: BX(w * 1.3, 0.04, 0.14), c: "#8A6A5C", at: [0, 0.03, 0.2 + 0.4 * i] }); for (const q of [-1, 1]) o.push({ g: BX(0.05, 0.06, len), c: "#D5DAE6", at: [q * w * 0.42, 0.07, len / 2] }); return o; });
const Hill: React.FC<{ pts: { p: V3; r: number }[] }> = ({ pts }) => <Swarm r={1} mat={clay("#F08FB0", { rough: 0.55, coat: 0.15, emissive: ALARM, glow: 0.08 })} pts={pts} />;
const EYEP: V3 = [-1.3, 1.62, -2.6], EARA: V3 = [1.75, 1.45, -2.7];
const Tunnels: React.FC<ShotP> = ({ t, T }) => {
  const a = (t - T.seen + 0.05) / 1.5, b = (t - T.heard + 0.15) / 1.5, c = clamp01((t - T.seen - 0.5) / 1.8), za = lerp(-1.0, 4.3, clamp01(a) ** 1.2), zb = lerp(-1.4, 4.2, clamp01(b) ** 1.2);
  const cam = shotAt(t, [{ at: 0, c: [-0.7, 1.75, -1.6], h: 3.7, yaw: 0.1, pitch: 0.1, fov: 40 }, { at: T.seen - 0.2, dur: 2.0, c: [0.18, 1.75, -1.6], h: 4.4, yaw: -0.05, pitch: 0.14 }]);
  return (
    <>
      <Dark view={cam} at={[0, 1, -1]} area={5.5} moon={[0.02, 0.4, 2.2]} light={1.9}>
        <RBox at={[0, -0.05, 0]} size={[40, 0.1, 24]} mat={clay("#4B8276", { rough: 0.95 })} />
        <Hill pts={once("fr-hill1", () => Array.from({ length: 44 }, (_, i) => { const x = -6.2 + 12.4 * random(`hq${i}`), z = -4.6 - 1.6 * random(`hw${i}`); return { p: [x, 0.1 + 2.0 * random(`he${i}`) * (1 - Math.abs(x) / 11), z] as V3, r: 0.7 + 0.5 * random(`hr${i}`) }; }))} />
        {/* the eye */}
        <group position={EYEP}><Ball at={[0, 0, -0.35]} r={1.36} mat={gloss("#FFFFFF", { rough: 0.14 })} />
          <mesh position={[0, -0.6, 0.98]} material={gloss("#2F8FD6", { rough: 0.2, emissive: "#2F8FD6", glow: 0.25 })} castShadow><torusGeometry args={[0.84, 0.2, 20, 60]} /></mesh><mesh position={[0, -0.6, 0.99]} material={once("fr-hole", () => new THREE.MeshBasicMaterial({ color: "#0B0E26" }))}><circleGeometry args={[0.8, 50]} /></mesh>
          <mesh position={[0, 0, -0.35]} rotation={[-0.72 + 1.0 * bump(t, T.seen + 1.15, 0.24), 0, 0]} geometry={once("fr-glid", () => new THREE.SphereGeometry(1.45, 44, 18, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay(PAPER.skin, { side: THREE.DoubleSide })} castShadow />
          {[-0.75, -0.4, 0, 0.4, 0.75].map((x) => <Seg key={x} a={[x * 1.35, 0.72 - 0.35 * x * x, 0.78 - 0.4 * x * x]} b={[x * 1.7, 1.02 - 0.3 * x * x, 1.12 - 0.4 * x * x]} r={0.035} r2={0.012} mat={clay("#4A3428")} />)}</group>
        {/* the ear */}
        <group position={EARA} rotation={[0, -0.1, 0]} scale={2.15}><Puff name="fr-ear" pts={EARP} depth={0.1} bevel={0.09} mat={clay(PAPER.skin, { rough: 0.55 })} /><Tube name="fr-ear1" pts={[[-0.2, 0.3, 0.29], [-0.04, 0.56, 0.3], [0.24, 0.5, 0.3], [0.31, 0.2, 0.29], [0.2, -0.02, 0.28]]} r={0.05} mat={clay("#EDAF88")} /><mesh position={[-0.02, -0.3, 0.27]} material={once("fr-hole", () => new THREE.MeshBasicMaterial({ color: "#0B0E26" }))}><circleGeometry args={[0.285, 44]} /></mesh><mesh position={[-0.02, -0.3, 0.27]} material={clay("#E39F7A")} castShadow><torusGeometry args={[0.285, 0.05, 14, 44]} /></mesh></group>
        <group position={[EYEP[0], 0, -2.1]} rotation={[0, 0.07, 0]}><Built g={railGeo(0.72, 9)} mat={painted(0.6)} /><Tram at={[0, 0.08, za + 0.4]} yaw={-Math.PI / 2} s={1.4} load={<Pic at={[0, 0.66 + 0.32 * clamp01(pop(t, T.seen + 0.4)), 0.3]} s={0.44 * Math.min(1.05, pop(t, T.seen + 0.4))} rot={[-0.08, 0, 0.03 * Math.sin(t * 9)]} />} /></group>
        <group position={[EARA[0] - 0.05, 0, -2.2]} rotation={[0, -0.09, 0]}><Built g={railGeo(0.66, 9)} mat={painted(0.6)} /><Tram at={[0, 0.08, zb + 0.4]} yaw={-Math.PI / 2} s={1.5} load={<SndCard at={[0, 0.66 + 0.32 * clamp01(pop(t, T.heard + 0.25)), 0.3]} tilt={-0.08} s={0.5 * Math.min(1.05, pop(t, T.heard + 0.3))} />} /></group>
        {/* a small side track: not everything goes to the main station */}
        {Array.from({ length: 9 }, (_, i) => { const u = (i + 0.5) / 9, x = -2.35 - 1.6 * u, z = -1.3 + 3.2 * u; return <RBox key={i} at={[x, 0.02, z]} size={[0.24, 0.04, 0.12]} r={0.01} rot={[0, -0.45, 0]} mat={clay("#B9B4D6")} />; })}
        {c > 0 && c < 1 ? <group position={[-2.35 - 1.6 * c, 0.05, -1.3 + 3.2 * c]} rotation={[0, -0.45, 0]}><RBox at={[0, 0.2, 0]} size={[0.32, 0.26, 0.5]} r={0.07} mat={gloss(SIG)} /><RBox at={[0, 0.24, 0]} size={[0.33, 0.1, 0.36]} r={0.02} mat={WARM()} /></group> : null}
        <pointLight position={[-1.2, 2.6, 1.6]} color="#FFE0C0" intensity={9} distance={8} decay={1.4} /><pointLight position={[2.0, 2.6, 1.6]} color="#FFE0C0" intensity={7} distance={7} decay={1.4} />
      </Dark>
      <Note on={1}>մոդել</Note>
    </>
  );
};
// the main station: both trams come in, the messenger steps out with the picture
const Arrive: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.arrive - 0.35, a = 1 - (1 - clamp01((t - s0) / 1.0)) ** 2, b = 1 - (1 - clamp01((t - s0 - 0.25) / 1.1)) ** 2, out = smooth((t - T.main - 0.05) / 0.7), named = pop(t, T.thal - 0.05), hop = 0.06 * bump(t, T.thal, 0.35), w = walk(out * 1.6, 0.8);
  const cam = shotAt(t, [{ at: 0, c: [0, 2.7, -2], h: 6.2, yaw: -0.2, pitch: 0.03, fov: 38 }, { at: s0, dur: 1.5, c: [0, 2.6, -2], h: 5.6, yaw: -0.02, pitch: 0.04 }, { at: T.main + 0.35, dur: 1.5, c: [0.0, 1.95, -1], h: 3.9, yaw: 0.06, pitch: 0.03 }]);
  const cp: V3 = [lerp(-1.6, 0, out), 0, lerp(-0.9, -0.2, out)], moving = out > 0.02 && out < 0.98;
  return (
    <>
      <Street view={cam} station moon={[-0.17, 0.22, 2.3]} at={[0, 1, -1.5]} area={5.5}>
        <Tram at={[lerp(-9, -2.45, a), 0.04 + hop, -1.35]} s={2.5} beam={1 - a} load={<Pic at={[0, 1.02, 0.1]} s={0.52 * (1 - out)} />} />
        <Tram at={[lerp(9, 2.45, b), 0.04 + hop, -1.35]} yaw={Math.PI} s={2.5} beam={1 - b} load={<SndCard at={[0, 0.98, 0.1]} tilt={0} s={0.5} />} />
        {out > 0.02 ? <Sig t={t} at={cp} yaw={moving ? 0.5 : 0.05} pose={{ ...(moving ? { hip: w.hip, feet: w.feet } : {}), arms: [{ to: [-0.37, 1.02, 0.3], pole: [-1, -0.5, 0] }, { to: [0.37, 1.02, 0.3], pole: [1, -0.5, 0] }], head: { yaw: 0.12 * Math.sin(t * 2) }, face: { smile: 0.9, brow: 0.5, blush: 0.6 } }} hands={[{ i: 0, dir: [0.1, 0.5, 1], up: [-1, 0, 0], pose: "open" }, { i: 1, dir: [-0.1, 0.5, 1], up: [1, 0, 0], pose: "open" }]}><Pic at={[0, 0.98, 0.39]} s={0.68} rot={[-0.05, 0, 0]} /></Sig> : null}
        <pointLight position={[0, 2.4, 1.4]} color="#FFD28A" intensity={9 * (0.4 + 0.6 * named)} distance={7} decay={1.5} />
      </Street>
      <Note on={1}>մոդել</Note>
      <Tag x={540} y={236} on={pop(t, T.main - 0.05)} size={58}>գլխավոր կայարան</Tag>
      <Tag x={400} y={348} on={named} size={60} bg="#FFD43B">= թալամուս</Tag>
    </>
  );
};

// ================================================================ fast: one signal becomes two; the quick one takes a rough copy down the short road
const Twins: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.fast.start + 0.18, k = smooth((t - s0) / 0.45), sp0 = bump(t, s0 - 0.05, 0.5), off = smooth((t - T.from - 0.25) / 0.5), go = clamp01((t - T.from - 0.28) / 0.45), rx = 1.05 * k + 6 * go * go;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.25, 0], h: 2.7, yaw: 0.08, pitch: 0.04, fov: 34 }, { at: s0, dur: 1.2, c: [0.05, 1.2, 0], h: 2.95, yaw: -0.05, pitch: 0.05 }]);
  const hold: ToyPose["arms"] = [{ to: [-0.33, 1.02, 0.3], pole: [-1, -0.5, 0] }, { to: [0.33, 1.02, 0.3], pole: [1, -0.5, 0] }], hh: HandSpec[] = [{ i: 0, dir: [0.1, 0.5, 1], up: [-1, 0, 0], pose: "open" }, { i: 1, dir: [-0.1, 0.5, 1], up: [1, 0, 0], pose: "open" }];
  return (
    <>
      <Street view={cam} station moon={[-0.2, 0.2, 2.2]} at={[0, 1, 0]} area={3.6}>
        <Tram at={[-2.55, 0.04, -1.5]} s={2.5} beam={0.6} />
        <Sig kind={k > 0.4 ? 2 : 0} t={t} at={[-0.95 * k, 0, 0]} yaw={0.12 * k + 6.283 * k * (k < 1 ? 1 : 0)} pose={{ arms: hold, face: { smile: 0.7, brow: 0.6, blush: 0.6 } }} aim={k > 0.9 ? [0.6, 1.4, 0.5] : undefined} hs={0.5} hands={hh}><Pic back at={[0, 0.94, 0.39]} s={0.6} rot={[-0.05, 0, 0]} /></Sig>
        {k > 0.4 ? <Rider at={[rx, 0, 0.1]} yaw={lerp(0.75, Math.PI / 2, off)} t={t} go={go > 0 ? 1 : 0.35} wheelie={bump(t, T.from + 0.28, 0.4)} picS={0.72 * Math.min(1, pop(t, s0 + 0.35))} picYaw={lerp(-0.75, -Math.PI / 2, off)} face={{ open: 0.7, smile: 1, brow: 0.9, blush: 0.6 }} /> : null}
        {sp0 > 0.02 ? <Soft color="#FFF1C0" pts={Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, q = 0.3 + 0.9 * k; return { p: [Math.cos(a) * q * 1.1, 1.0 + Math.sin(a) * q * 0.8, 0.5] as V3, r: 0.22 + 0.2 * random(`tp${i}`), a: 0.9 * sp0 }; })} /> : null}
        {go > 0 ? <Soft color="#C9CCF0" pts={Array.from({ length: 10 }, (_, i) => { const u = clamp01(go * 1.4 - i * 0.06); return { p: [1.0 + 3.6 * u * (i / 10), 0.15 + 0.3 * u, 0.1 + 0.2 * Math.sin(i * 3)] as V3, r: 0.12 + 0.35 * u, a: 0.7 * (1 - u) * (u > 0 ? 1 : 0) }; })} /> : null}
        <pointLight position={[0, 2.6, 2.4]} color="#FFDCA8" intensity={9} distance={7} decay={1.5} />
      </Street>
      <Note on={1 + 0.14 * bump(t, T.fast.start + 0.2, 0.5)} x={880} y={1050}>մոդել</Note>
    </>
  );
};
const Zip: React.FC<ShotP> = ({ t, T }) => {
  const x0 = (t - T.shortF) * 11, off = ((x0 % TW) + TW) % TW, cam = shotAt(t, [{ at: 0, c: [0.25, 1.15, 0], h: 2.5, yaw: 0.5, pitch: 0.07, fov: 36 }, { at: T.shortF - 0.3, dur: 2.0, c: [-0.05, 1.18, 0], h: 2.25, yaw: -0.16, pitch: 0.06 }]);
  const lampX = (i: number) => ((((i * 6.5 - x0) % 26) + 26) % 26) - 13;
  return (
    <>
      <Dark view={cam} at={[0, 0.8, 0]} area={3.6} moon={[-0.12, 0.2, 2.4]} light={1.6}>
        <RBox at={[0, -0.05, 0]} size={[60, 0.1, 30]} mat={clay("#5B6296", { rough: 0.9 })} /><RBox at={[0, 0.03, -2.0]} size={[60, 0.12, 1.5]} mat={clay("#7A80B6", { rough: 0.9 })} /><Town z={-4.0} off={-off} n={3} />
        {/* the short road: pink, dashed */}
        {Array.from({ length: 14 }, (_, i) => { const x = ((((i * 1.5 - x0) % 21) + 21) % 21) - 10.5; return <RBox key={i} at={[x, 0.012, 0.1]} size={[1.05, 0.03, 1.5]} r={0.014} mat={gloss(ALARM, { emissive: ALARM, glow: 0.75 })} />; })}<Pool at={[0, 0.04, 0.1]} r={[6, 1.7]} c="#FF5C96" k={0.35} />
        {[0, 1, 2, 3].map((i) => <SLamp key={i} at={[lampX(i), 0, -1.75]} />)}
        <Rider at={[0.35, 0.02, 0.1]} yaw={Math.PI / 2} t={t} go={1} picS={0.86} lean={0.34} face={{ open: 0.75, smile: 1, brow: 0.8, blush: 0.7 }} />
        <Soft color="#D6D3F2" pts={Array.from({ length: 10 }, (_, i) => { const u = (t * 2.6 + i / 10) % 1; return { p: [-0.7 - 2.4 * u, 0.16 + 0.35 * u, 0.15 + 0.12 * Math.sin(i * 3)] as V3, r: 0.08 + 0.32 * u, a: 0.6 * (1 - u) }; })} />
        <Air t={t} n={12} seed="zip" speed={2.6} w={0.014} a={0.7} color="#FFFFFF" path={(i, u) => [4 - 8 * u, 0.35 + 0.19 * i, 0.9 - 0.3 * (i % 5)]} />
        <pointLight position={[0.6, 2.2, 2.6]} color="#FFE0C0" intensity={9} distance={6} decay={1.5} />
      </Dark>
      <Note on={1}>մոդել</Note>
      <Tag x={540} y={236} on={pop(t, T.shortF - 0.05)} size={58} bg={ALARM_L}>կարճ ճանապարհ</Tag>
    </>
  );
};
// he brakes under the tower: the city's alarm is asleep
const Tower: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.almond - 0.28, a = 1 - (1 - clamp01((t - s0) / 0.65)) ** 2, wake = smooth((t - T.alarmW + 0.12) / 0.3), call = smooth((t - s0 - 0.75) / 0.3), rx = lerp(-4.6, -1.15, a);
  const cam = shotAt(t, [{ at: 0, c: [0.0, 1.9, 0], h: 4.0, yaw: 0.3, pitch: -0.07, fov: 40 }, { at: s0, dur: 1.5, c: [0.05, 2.05, 0], h: 4.2, yaw: 0.08, pitch: -0.05 }, { at: T.alarmW - 0.15, dur: 1.1, c: [0.02, 2.2, 0], h: 3.75, yaw: -0.05, pitch: -0.03 }]);
  return (
    <>
      <Street view={cam} moon={[-0.3, 0.3, 2.4]} at={[0, 1.4, 0]} area={4} town={-5.4} lamps={[[-2.5, 0, -1.9], [3.4, 0, -2.2]]}>
        <Almond at={[0.72, 0, -0.35]} s={1.85} t={t} alarm={0} sleep={1 - wake} look={[-0.9, -1]} yaw={-0.22} />
        {Array.from({ length: 4 }, (_, i) => <RBox key={i} at={[-3.6 + 1.25 * i, 0.012, 0.35]} size={[0.9, 0.03, 1.2]} r={0.014} mat={gloss(ALARM, { emissive: ALARM, glow: 0.75 })} />)}<Pool at={[-1.6, 0.04, 0.35]} r={[3, 1.4]} c="#FF5C96" k={0.45} /><Pool at={[0.72, 0.03, 0.2]} r={2} c={ALARM} k={0.5} />
        <Rider at={[rx, 0.02, 0.35]} yaw={Math.PI / 2 - 0.35 * a} t={t} go={a < 0.98 ? 1 : 0.12} wheelie={-0.25 * bump(t, s0 + 0.45, 0.35)} picS={0.8} picYaw={-Math.PI / 2 + 0.35 * a} aim={[0.7, 3.1, 0.2]} face={{ open: 0.4 + 0.5 * call * Math.abs(Math.sin(t * 9)), brow: 1, blush: 0.6 }} left={call > 0.05 ? { to: mix3([0.24, 1.0, 0.36], [0.2, 1.62, 0.3], call), pole: [1, 0.1, -0.2], dir: [0.15, 1, 0.1], up: [0.3, 0, -1], pose: "open" } : undefined} />
        <pointLight position={[-0.4, 3.4, 3.4]} color="#FFD8D8" intensity={14} distance={9} decay={1.4} />
      </Street>
      <Note on={1} x={880} y={1050}>մոդել</Note>
      <Tag x={540} y={236} on={pop(t, T.almond - 0.05)} size={60} bg={ALARM_L}>նշաձև մարմին</Tag>
      <Tag x={330} y={348} on={pop(t, T.alarmW - 0.05)} size={52} bg="#FFD43B">= ահազանգ</Tag>
    </>
  );
};
// she looks through a big lens: it only makes the blocks bigger
const PP: V3 = [-0.52, 0.94, 0.16], PS = 0.8;
const Squint: React.FC<ShotP> = ({ t, T }) => {
  const near = smooth((t - T.only) / 0.8), man = smooth((t - T.size + 0.2) / 0.7), blast = T.on - 0.2, go = t > blast, al = go ? Math.min(1, pop(t, blast)) : 0, ask = pop(t, T.thing - 0.1) * (1 - ramp(t, T.on - 0.9, 0.2)), gulp = smooth((t - T.on + 0.85) / 0.5) * (1 - al);
  const cam = shotAt(t, [{ at: 0, c: [0.08, 1.36, 0], h: 2.7, yaw: 0.14, pitch: 0.03, fov: 34 }, { at: T.that - 0.1, dur: 1.2, c: [0.02, 1.36, 0], h: 2.5, yaw: 0.04 }, { at: T.only - 0.2, c: [-0.02, 1.3, 0.1], h: 1.72, yaw: -0.3, pitch: 0.02, fov: 34 }, { at: T.only - 0.2, dur: 1.9, c: [-0.12, 1.26, 0.1], h: 1.55, yaw: -0.16 }, { at: T.door - 0.12, c: [0.05, 1.34, 0], h: 2.45, yaw: -0.05, pitch: 0.03, fov: 34 }, { at: T.door - 0.12, dur: 2.2, c: [0.02, 1.34, 0], h: 2.3, yaw: 0.06 }, { at: T.on - 0.85, c: [0.6, 1.9, 0], h: 1.7, yaw: -0.1, pitch: 0.02, fov: 36 }, { at: blast, dur: 0.25, c: [0.6, 1.9, 0], h: 1.42, yaw: 0.0 }]);
  const shk = al * 9 * Math.sin(t * 71), P0: V3 = [PP[0] + 0.0, PP[1], PP[2] + 0.03], o = (p: V3) => screenOf([P0[0] + p[0] * PS, P0[1] + p[1] * PS, P0[2]], cam), hd = o([0, 0.42, 0]), ft = o([0, -0.6, 0]), hh = ft.y - hd.y, D = `M ${hd.x} ${hd.y - hh * 0.02} a ${hh * 0.105} ${hh * 0.115} 0 1 1 0.1 0`, at: V3 = [PP[0], 0, PP[2] - 0.36];
  const hold = (q: -1 | 1): ArmP => ({ to: wristTo(at, 0, [PP[0] + q * 0.47, PP[1] - 0.12, PP[2] - 0.02], [q * 0.35, 0.5, 0.7]), pole: [q, -0.7, 0], dir: [q * 0.35, 0.5, 0.7], up: [q, 0.1, -0.4], pose: "open" });
  const L = hold(-1), R = hold(1);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shk}px, ${shk * 0.4}px)` }}>
      <Street view={cam} moon={[-0.34, 0.2, 2.2]} at={[0, 1.2, 0]} area={2.6} town={-4.4} lamps={[[-1.9, 0, -1.6], [2.9, 0, -2.0]]}>
        <Almond at={[0.72 - 0.08 * near, 0, -0.1]} s={1.26} t={t} alarm={al} yaw={-0.34 + 0.34 * al} tilt={0.14 * near * (1 - al) - 0.06 * gulp} squint={near * (1 - al) * (1 - gulp)} look={[al > 0.3 || gulp > 0.5 ? 0 : -1, al > 0.3 || gulp > 0.5 ? 0.3 : -0.55 + 0.2 * Math.sin(t * 3)]} />
        <Pool at={[0.7, 0.03, 0.3]} r={1.6} c={ALARM} k={0.5 + 0.5 * al} />
        <Sig kind={1} t={t} at={at} aim={al > 0.2 ? [0, 1.5, 3] : [0.72, 1.9, 0.3]} hs={0.5} pose={{ arms: [{ to: L.to, pole: L.pole }, { to: R.to, pole: R.pole }], head: { roll: 0.05 * Math.sin(t * 2) }, face: man > 0.3 && al < 0.2 ? { open: 0.25, brow: 0.9, worry: 0.6, blush: 0.6 } : { smile: 0.8, brow: 0.7, blush: 0.6 } }} hands={[{ i: 0, dir: L.dir, up: L.up }, { i: 1, dir: R.dir, up: R.up }]} />
        <Pic rough at={PP} s={PS} rot={[0, 0, 0.012 * Math.sin(t * 4)]} />
        {al > 0.1 ? <Rings at={[0.62, 1.95, -0.9]} t={t} t0={blast} R={3.6} up /> : null}
        <pointLight position={[-0.5, 2.3, 2.6]} color="#FFE6CC" intensity={8} distance={6} decay={1.5} /><pointLight position={[1.8, 2.2, 1.6]} color="#FFC4D8" intensity={4 + 8 * al * (0.5 + 0.5 * Math.sin(t * 14))} distance={5} decay={1.5} />
      </Street>
      {man > 0.02 && gulp < 0.02 && t < T.on - 0.86 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 1 - al }}><g fill="none" stroke={SIG} strokeWidth={12} strokeLinecap="round" strokeDasharray="20 20"><path d={D} opacity={man > 0.2 ? 1 : 0} /><path d={`M ${hd.x - hh * 0.06} ${hd.y + hh * 0.02} Q ${hd.x - hh * 0.32} ${hd.y + hh * 0.08} ${hd.x - hh * 0.3} ${hd.y + hh * 0.55} M ${hd.x + hh * 0.06} ${hd.y + hh * 0.02} Q ${hd.x + hh * 0.32} ${hd.y + hh * 0.08} ${hd.x + hh * 0.3} ${hd.y + hh * 0.55} M ${hd.x - hh * 0.2} ${hd.y + hh * 0.5} L ${hd.x - hh * 0.2} ${ft.y} M ${hd.x + hh * 0.2} ${hd.y + hh * 0.5} L ${hd.x + hh * 0.2} ${ft.y}`} opacity={man > 0.55 ? 1 : 0} /></g></svg> : null}
      <Note on={t < T.on - 0.86 ? 1 : 0} x={880} y={1050}>մոդել</Note>
      <Tag x={540} y={236} on={lab(t, T.coarse - 0.05, T.size - 0.25)} size={60}>կոպիտ պատկեր</Tag>
      <Tag x={540} y={236} on={lab(t, T.size - 0.1, T.on - 0.95)} size={60}>մարդու չափ մի բան</Tag>
      {t < T.on - 0.86 ? <Tag x={hd.x} y={(hd.y + ft.y) / 2} on={ask} size={96} bg="#FFFFFF">?</Tag> : null}
    </div>
  );
};

// ================================================================ taxi: the rank opposite the station hears the alarm
const DRV: { look: ToyLook; cap: string; t: string }[] = [{ look: { top: "#7A5C8E", legs: "#4A4152", hair: "#3A2F33", style: "short", logo: false, shoes: "#3B2C2A" }, cap: "#5A6172", t: "#3A2F33" }, { look: { top: "#B5563C", legs: "#3F4A66", hair: "#D9D4CE", style: "short", logo: false, shoes: "#3B2C2A", skin: "#EDB98F" }, cap: "#8A6A4A", t: "#D9D4CE" }, { look: { top: "#3F7F78", legs: "#4A4152", hair: "#6B3A2E", style: "short", logo: false, shoes: "#3B2C2A", skin: "#E5AE86" }, cap: "#3F4358", t: "#6B3A2E" }];
const nardGeo = () => build("fr-nard", () => { // a table with a backgammon board on it
  const o: Part[] = [{ g: BX(1.0, 0.05, 0.7, 0.02), c: "#8A5A3C", at: [0, 0.66, 0] }]; for (const x of [-0.4, 0.4]) for (const z of [-0.26, 0.26]) o.push(limb([x, 0, z], [x * 0.9, 0.66, z * 0.9], 0.03, 0.03, "#6F4630"));
  o.push({ g: BX(0.76, 0.05, 0.52, 0.01), c: "#5A3522", at: [0, 0.71, 0] }); for (const q of [-1, 1]) { o.push({ g: BX(0.34, 0.012, 0.46), c: "#D9A66C", at: [q * 0.182, 0.738, 0] }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) o.push({ g: CY(0.024, 0.18, 3, 0.002), c: (i + (s > 0 ? 1 : 0)) % 2 ? "#7A3B2A" : "#F4DDB8", at: [q * 0.182 + (i - 2.5) * 0.054, 0.746, s * 0.135], rot: [s > 0 ? -Math.PI / 2 : Math.PI / 2, 0, 0], s: [1, 1, 0.12] }); }
  for (let i = 0; i < 13; i++) { const q = i % 2 ? 1 : -1, c = i % 3 ? "#F6EEDD" : "#3A2A2A"; o.push({ g: CY(0.024, 0.016, 18), c, at: [q * 0.182 + ((i * 5) % 6 - 2.5) * 0.054, 0.755, (i % 4 < 2 ? 1 : -1) * (0.2 - 0.045 * (i % 3))] }); }
  for (const [x, z] of [[-0.42, 0.24], [0.43, -0.2]]) o.push({ g: CY(0.055, 0.012, 20), c: "#FFFFFF", at: [x, 0.692, z] }, { g: CY(0.028, 0.075, 18, 0.034), c: "#B5562E", at: [x, 0.735, z] });
  return o;
});
const stoolGeo = () => build("fr-stool", () => [{ g: CY(0.19, 0.05, 28), c: "#A9704A", at: [0, 0.44, 0] }, ...[0, 1, 2, 3].map((i): Part => limb([Math.cos(i * 1.57 + 0.78) * 0.17, 0, Math.sin(i * 1.57 + 0.78) * 0.17], [Math.cos(i * 1.57 + 0.78) * 0.12, 0.44, Math.sin(i * 1.57 + 0.78) * 0.12], 0.02, 0.02, "#6F4630"))]);
const Nardi: React.FC<ShotP> = ({ t, T }) => {
  const hear = smooth((t - T.hypo + 0.42) / 0.22), stand = smooth((t - T.rank - 0.25) / 0.4), red = 0.5 + 0.5 * Math.sin(t * 14), hopA = 0.14 * bump(t, T.hypo - 0.4, 0.35), throwK = Math.max(0, Math.sin(t * 3.1)), wideK = t > T.hypo + 0.9;
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.12, 0], h: 2.05, yaw: 0.16, pitch: 0.18, fov: 34 }, { at: T.taxi.start, dur: 1.4, c: [0.05, 1.14, 0], h: 1.85, yaw: 0.02, pitch: 0.14 }, { at: T.hypo + 0.9, c: [0.0, 2.0, -1.2], h: 4.6, yaw: 0.22, pitch: 0.1, fov: 36 }, { at: T.hypo + 0.9, dur: 2.6, c: [0.0, 2.05, -1.2], h: 5.0, yaw: -0.08, pitch: 0.12 }]);
  const man = (i: number, x: number, z: number, yaw: number, sit: boolean) => {
    const up = sit ? stand : 1, hip = lerp(-0.37, 0, up), hx = i === 0 ? 0.26 : -0.26;
    const arms: ToyPose["arms"] = hear > 0.4 ? [{ to: [-0.34, 1.32 + hip, 0.28], pole: [-1, -0.6, 0] }, { to: [0.34, 1.32 + hip, 0.28], pole: [1, -0.6, 0] }] : i === 2 ? [{ swing: 0.05, bend: 0.3 }, { to: [0.1, 1.3, 0.3], pole: [1, -0.7, 0] }] : [{ to: [-0.16, 0.8, 0.34], pole: [-1, -0.3, -0.2] }, { to: [0.14, 0.86 + 0.14 * throwK * (i ? 1 : 0), 0.42], pole: [1, -0.3, -0.2] }];
    return <People key={i} t={t} seed={i + 1} at={[x, hopA * (1 - 0.3 * i), z]} yaw={yaw} look={DRV[i].look} pose={{ hip, feet: sit ? [{ p: [-0.1, 0, lerp(0.36, 0, up)] }, { p: [0.1, 0, lerp(0.36, 0, up)] }] : undefined, lean: sit ? 0.14 * (1 - hear) : 0, arms, face: hear > 0.4 ? { open: 0.75, brow: 1, worry: 0.4 } : { smile: 0.8, brow: 0.2 } }} aim={hear > 0.3 ? [2.6, 3.6, 3.5] : i === 2 ? [0, 0.8, 0] : [hx * 0.2, 0.74, 0]} hs={hear > 0.3 ? 0.7 : 0.75} onHead={<><Tache c={DRV[i].t} /><Flat c={DRV[i].cap} /></>}
      hands={hear > 0.4 ? [{ i: 0, dir: [-0.2, 0.9, 0.3], up: [-0.3, 0.2, -1], pose: "open" }, { i: 1, dir: [0.2, 0.9, 0.3], up: [0.3, 0.2, -1], pose: "open" }] : [{ i: 1, dir: i === 2 ? [-0.4, 0.4, 0.6] : [0, -0.5, 1], up: i === 2 ? [0.4, 0.6, 0] : [0, 1, 0.4], pose: i === 2 ? "fist" : "open" }]}>{i === 2 && hear < 0.4 ? <group position={[0.06, 1.36, 0.38]}><mesh material={clay("#B5562E", { opacity: 0.85, rough: 0.1, coat: 1 })}><cylinderGeometry args={[0.036, 0.028, 0.09, 20]} /></mesh></group> : null}</People>;
  };
  const go = stand;
  return (
    <>
      <Street view={cam} station sz={-7.4} town={-9.4} moon={[-0.28, 0.24, 2.3]} at={[0, 1, -0.6]} area={4.6} lamps={[[-1.95, 0, -1.0], [3.6, 0, -3.6]]}>
        {[-2.9, 0.35, 3.6].map((x, i) => <Taxi key={i} at={[x - 0.2, 0, -2.15]} s={2.75} hop={0.05 * go * Math.abs(Math.sin(t * 15 + i))} beam={go} />)}
        <Seg a={[1.95, 0, -0.85]} b={[1.95, 2.5, -0.85]} r={0.045} mat={clay("#3B3642")} /><RBox at={[1.95, 2.5, -0.85]} size={[1.25, 0.5, 0.09]} r={0.05} mat={gloss(SIG, { emissive: SIG, glow: 0.45 })} /><Words at={[1.95, 2.51, -0.795]} h={0.46}>ՏԱՔՍԻ</Words>
        <Built g={nardGeo()} mat={painted(0.6)} at={[0, 0, 0]} /><Built g={stoolGeo()} at={[-0.78, 0, 0.05]} /><Built g={stoolGeo()} at={[0.78, 0, 0.05]} />
        {hear < 0.02 ? [0, 1].map((i) => <RBox key={i} at={[0.12 + 0.07 * i, 0.77 + 0.1 * Math.abs(Math.sin(t * 3.1 + i)), 0.03 * i]} size={[0.03, 0.03, 0.03]} r={0.006} rot={[t * 4 * (i + 1), t * 5, 0]} mat={clay("#FFFFFF")} />) : null}
        {man(0, -0.78, 0.05, Math.PI / 2 - 0.35, true)}{man(1, 0.78, 0.05, -Math.PI / 2 + 0.35, true)}{man(2, 0.06, -0.72, 0.06, false)}
        <pointLight position={[0, 2.6, 1.9]} color="#FFDDB0" intensity={8} distance={6} decay={1.5} /><pointLight position={[2.6, 3.0, 2.6]} color="#FF5C8C" intensity={r10(2 + 16 * red)} distance={9} decay={1.4} />
      </Street>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1920, background: `radial-gradient(70% 60% at 100% 10%, rgba(255,60,120,${(0.34 * red).toFixed(2)}) 0%, rgba(255,60,120,0) 80%)` }} />
      <Note on={wideK ? 1 : 0} x={850} y={1060}>մոդել</Note>
      <Tag x={540} y={236} on={pop(t, T.hypo - 0.05)} size={62} bg="#FFD43B">հիպոթալամուս</Tag>
      <Tag x={540} y={336} on={lab(t, T.rank - 0.05, T.order + 0.1)} size={48}>տաքսիների կանգառ</Tag>
    </>
  );
};
const AlarmCity: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.9, 0.9, 1.5], h: 5.0, yaw: 0.14, pitch: 0.42, fov: 34 }, { at: T.on, dur: 1.6, c: [0.1, 0.5, 0.4], h: 8.2, yaw: -0.06, pitch: 0.56 }]);
  return <><Dark view={cam}><City t={t} alarm={1} ring0={T.on - 0.4} /></Dark><Note on={1} x={850} y={1060}>մոդել</Note></>;
};
const TaxiGo: React.FC<ShotP> = ({ t, T }) => {
  const go = [0, 1, 2].map((i) => { const u = clamp01((t - T.order + 0.1 - 0.14 * (2 - i)) / 0.95); return u * u; }) as [number, number, number];
  const cam = shotAt(t, [{ at: 0, c: [-1.6, 0.5, 3.4], h: 3.4, yaw: 0.16, pitch: 0.42, fov: 34 }, { at: T.order - 0.1, dur: 1.3, c: [-1.2, 0.4, 3.5], h: 4.6, yaw: -0.05, pitch: 0.5 }]);
  return <><Dark view={cam} at={[-0.6, 0, 2.6]} area={5}><City t={t} alarm={1} ring0={T.on} rank={<Rank t={t} up={go[2] > 0 ? 0 : 1} go={go} />} /></Dark><Note on={1} x={850} y={1060}>մոդել</Note><Tag x={540} y={236} on={1} size={62} bg="#FFD43B">հիպոթալամուս</Tag></>;
};
// the order reaches the whole body: three small cabs climb over the quilt
const QB: V3 = [-0.05, 0, -0.5];
const OnQuilt: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.body + 0.3) / 1.75), cam = shotAt(t, [{ at: 0, c: [-0.02, 1.0, 0.3], h: 1.6, yaw: 0.42, pitch: 0.24, fov: 40 }, { at: T.body - 0.15, dur: 1.7, c: [-0.03, 1.08, 0.1], h: 1.3, yaw: 0.12, pitch: 0.2 }]);
  const Q: V3[] = [[0, 0.7, 1.62], [0, 0.71, 1.0], [0, 0.71, 0.66], [0, 0.86, 0.4], [0, 1.02, 0.3]];
  return (
    <>
      <Room view={cam} k={0.0} at={[0, 1, 0]} area={1.7} light={1.5} ambient={0.56}>
        <Bedroom k={0} t={t} eyes={1} table={[-0.95, 0, -0.9]} win={[-0.98, 1.82, WALLZ]} />
        <InBed t={t} at={QB} turn={0.04} up={0.62} shake={1} aim={curveAt(Q, u).add(new THREE.Vector3(...QB)).toArray() as V3} hs={0.55} face={{ open: 0.55, brow: 1, worry: 0.7, blush: 0.3, sweat: t * 0.8 }}>
          {[0, 1, 2].map((i) => { const v = clamp01(u * 1.25 - 0.12 * i), p = curveAt(Q, v), d = curveAt(Q, Math.min(1, v + 0.04)).sub(curveAt(Q, Math.max(0, v - 0.04))), x = [-0.26, 0.0, 0.26][i] * lerp(1, 0.62, v); return <group key={i} position={[p.x + x, p.y + 0.012 * Math.abs(Math.sin(t * 20 + i)), p.z]} rotation={[Math.atan2(d.y, -d.z), 0, 0]}><Taxi at={[0, 0, 0]} yaw={Math.PI / 2} s={0.27} beam={0.25} /></group>; })}
          <pointLight position={[0.2, 1.5, 1.3]} color="#FFE3B4" intensity={1.8} distance={2.6} decay={1.3} />
        </InBed>
      </Room>
    </>
  );
};
const LUNG: [number, number][] = [[0.0, 0.11], [0.045, 0.09], [0.075, 0.02], [0.082, -0.07], [0.05, -0.1], [0.012, -0.075], [-0.004, 0.0], [-0.01, 0.07]];
const BodyShot: React.FC<ShotP> = ({ t, T }) => {
  const h = smooth((t - T.heartT + 0.05) / 0.25), b = smooth((t - T.breath + 0.05) / 0.25), m = smooth((t - T.tense + 0.35) / 0.4), hz = lerp(1.1, 2.6, h), hb = 1 + (0.12 + 0.26 * h) * beatK(t, hz), br = 1 + (0.05 + 0.15 * b) * Math.sin(t * lerp(2.2, 7.5, b)), ms = t > T.musc - 0.3;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.28, 0.3], h: 1.12, yaw: 0.2, pitch: 0.0, fov: 34 }, { at: T.heartT - 0.2, dur: 1.4, c: [0, 1.24, 0.3], h: 0.94, yaw: 0.04 }, { at: T.breath - 0.15, c: [0, 1.34, 0.3], h: 1.24, yaw: -0.22, pitch: 0.06, fov: 34 }, { at: T.breath - 0.15, dur: 1.7, c: [0, 1.32, 0.3], h: 1.08, yaw: -0.08 }, { at: T.musc - 0.3, c: [0.0, 1.28, 0.3], h: 1.46, yaw: 0.3, pitch: -0.05, fov: 40 }, { at: T.musc - 0.3, dur: 1.5, c: [0.0, 1.31, 0.3], h: 1.26, yaw: 0.06 }]);
  const tr = m * 0.006 * Math.sin(t * 50), fist: [V3, V3] = [[-0.36, lerp(0.92, 1.46, m) + tr, lerp(0.14, 0.16, m)], [0.36, lerp(0.92, 1.46, m) - tr, lerp(0.14, 0.16, m)]];
  const pose: ToyPose = { twist: 0, arms: [{ to: fist[0], pole: [-1, lerp(-0.4, -1.1, m), -0.2] }, { to: fist[1], pole: [1, lerp(-0.4, -1.1, m), -0.2] }], face: ms ? { open: 0.0, smile: -0.7, brow: 0.2, worry: -0.9, blush: 0.9, sweat: t * 0.9 } : { open: 0.35 + 0.3 * b * (0.5 + 0.5 * Math.sin(t * 7.5)), brow: 1, worry: 0.6, blush: 0.4, sweat: t * 0.9 } };
  return (
    <>
      <Room view={cam} k={0.1} at={[0, 1.2, 0.2]} area={1.7} light={1.7} ambient={0.7}>
        <Bedroom k={0.1} t={t} eyes={1} />
        <People t={t} at={[0, 0, 0.35]} look={PJ} pose={pose} eyes={{ open: 1 }} aim={ms ? [0, 1.5, 3] : [0.02, 1.2, 1.2]} hs={0.4} hands={[{ i: 0, dir: [0.2, 1, 0.1], up: [-0.5, 0, -1], pose: "fist" }, { i: 1, dir: [-0.2, 1, 0.1], up: [0.5, 0, -1], pose: "fist" }]} onTorso={
          <group position={[0, 0.3, 0.13]}>
            {/* the open pyjama jacket: a small room with the heart and the lungs */}
            <RBox at={[0, 0, 0]} size={[0.32, 0.31, 0.03]} r={0.03} mat={clay("#FFFFFF")} /><RBox at={[0, 0, 0.008]} size={[0.28, 0.27, 0.022]} r={0.02} mat={clay("#7A2440", { emissive: "#B0204A", glow: r10(0.25 + 0.5 * h * beatK(t, hz)) })} />
            {[-1, 1].map((q) => <group key={q} position={[q * 0.03, 0.005, 0.017]} scale={[q * br * 1.12, br * 1.12, 1]}><Puff name="fr-lung" pts={LUNG} depth={0.01} bevel={0.012} mat={gloss(b > 0.3 ? "#F77FA8" : "#F0B3BE", b > 0.3 ? { emissive: ALARM, glow: 0.45 } : {})} /></group>)}
            <Seg a={[0, 0.13, 0.03]} b={[0, 0.07, 0.03]} r={0.012} mat={clay("#F7D5D0")} /><group position={[0.012, -0.015, 0.055]} scale={0.4 * hb}><HeartB c={h > 0.3 ? "#F0325F" : "#C9586E"} /></group>
          </group>}>
          {joints(pose).arms.map((a, i) => { const c = a.sh.clone().lerp(a.mid, 0.56), d = a.mid.clone().sub(a.sh); return <Ball key={i} at={[c.x, c.y + 0.035 * m, c.z + 0.01]} r={[0.05 + 0.045 * m, 0.075 + 0.025 * m, 0.05 + 0.04 * m]} rot={[0, 0, Math.atan2(-d.x, d.y)]} mat={m > 0.3 ? gloss(ALARM, { emissive: ALARM, glow: r10(0.4 + 0.3 * Math.sin(t * 12)) }) : clay("#8FB4E6")} />; })}
          {/* fast breath */}
          {b > 0.1 && !ms ? <Soft color="#DCE6FF" pts={Array.from({ length: 8 }, (_, i) => { const u = (t * 1.7 + i / 8) % 1; return { p: [0.02 + 0.16 * u * Math.sin(i * 2.2), 1.47 - 0.06 * u, 0.24 + 0.5 * u] as V3, r: 0.03 + 0.12 * u, a: 0.7 * b * (1 - u) }; })} /> : null}
          {/* two buttons fly off */}
          {m > 0.5 ? [0, 1, 2].map((i) => { const u = t - T.tense + 0.05 - 0.08 * i; return u < 0 || u > 1 ? null : <Ball key={i} at={[0.06 + (0.5 + 0.5 * i) * u * (i % 2 ? 1 : -1), 1.0 + 1.3 * u - 1.8 * u * u, 0.2 + 1.0 * u]} r={[0.022, 0.022, 0.008]} rot={[u * 9, u * 7, 0]} mat={gloss("#FFFFFF")} />; }) : null}
        </People>
        <pointLight position={[0.3, 1.8, 1.6]} color="#FFE3C4" intensity={2.4} distance={4} /><pointLight position={[-0.9, 1.5, 0.9]} color="#FF6A98" intensity={1.6} distance={2.4} />
      </Room>
      <Tag x={540} y={236} on={lab(t, T.heartT - 0.05, T.breath - 0.15)} size={62} bg={ALARM_L}>սիրտը</Tag>
      <Tag x={540} y={236} on={lab(t, T.breath - 0.05, T.musc - 0.35)} size={62} bg={ALARM_L}>շնչառությունը</Tag>
      <Tag x={540} y={236} on={pop(t, T.musc - 0.05)} size={62} bg={ALARM_L}>մկանները</Tag>
    </>
  );
};

// ================================================================ slow: the careful twin takes the tram, the long way round
const wagonGeo = () => build("fr-wagon", () => {
  const Y = "#FFC91F", o: Part[] = [{ g: BX(3.9, 0.16, 1.2, 0.04), c: "#3B3642", at: [0, 0.3, 0] }, { g: BX(4.0, 0.72, 1.3, 0.12), c: Y, at: [0, 0.7, 0] }, { g: BX(4.03, 0.1, 1.33, 0.03), c: "#FFFFFF", at: [0, 0.98, 0] }, { g: BX(4.05, 0.3, 1.36, 0.12), c: Y, at: [0, 2.5, 0] }, { g: BX(2.8, 0.14, 0.9, 0.05), c: "#E3A90C", at: [0, 2.68, 0] }, { g: BX(3.8, 1.3, 0.04), c: "#C98F55", at: [0, 1.7, -0.58] }, { g: BX(4.05, 0.07, 1.38, 0.02), c: "#FFFFFF", at: [0, 2.37, 0] }];
  for (const x of [-1.93, -0.97, 0.97, 1.93]) for (const z of [-0.6, 0.6]) o.push({ g: BX(0.11, 1.36, 0.09, 0.02), c: Y, at: [x, 1.7, z] });
  for (const x of [-1.2, 1.2]) for (const z of [-0.5, 0.5]) o.push({ g: CY(0.27, 0.14, 28), c: "#2E2933", at: [x, 0.27, z], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.12, 0.16, 20), c: "#C9CED6", at: [x, 0.27, z], rot: [Math.PI / 2, 0, 0] });
  for (const x of [-1.45, 1.45]) o.push({ g: BX(0.66, 0.5, 0.04), c: "#7FB0D8", at: [x, 1.75, -0.555] }, { g: BX(0.74, 0.58, 0.03), c: "#FFFFFF", at: [x, 1.75, -0.562] }); o.push(limb([-1.9, 2.2, 0.1], [1.9, 2.2, 0.1], 0.018, 0.018, "#C9CED6")); for (const x of [-1.3, 1.3]) o.push(limb([x, 2.2, 0.1], [x, 2.02, 0.1], 0.012, 0.012, "#8A5A35"), { g: new THREE.TorusGeometry(0.06, 0.012, 8, 20), c: "#FFFFFF", at: [x, 1.95, 0.1] });
  return o;
});
// the tram from the pavement, open at the side: he stands at the window and polishes the sharp picture
const Wagon: React.FC<{ x: number; z: number; t: number; aim?: V3; face?: ToyPose["face"]; wave?: number }> = ({ x, z, t, aim, face, wave = 0 }) => {
  const rub = [0.11 * Math.cos(t * 7), 0.12 * Math.sin(t * 7)], j = 0.008 * Math.sin(t * 21), at: V3 = [0.12, 0.36, -0.06], pc: V3 = [-0.36, 1.5, 0.44];
  return (
    <group position={[x, j, z]}><Built g={wagonGeo()} mat={painted(0.4, { coat: 0.4 })} /><Built g={build("fr-wagl", () => [...[-0.35, 0.35].map((q): Part => ({ g: sp(), c: "#FFFFFF", at: [2.01, 0.72, q], s: [0.05, 0.11, 0.11] })), { g: BX(3.4, 0.04, 0.3), c: "#FFFFFF", at: [0, 2.33, 0] }])} mat={WARM()} shadow={false} />
      <Pool at={[3.4, 0.03, 0]} r={[1.7, 0.9]} c="#FFE3A0" k={0.9} /><pointLight position={[0, 2.15, 0.2]} color="#FFDFA0" intensity={3.2} distance={3} decay={1.4} />
      <Sig kind={2} t={t} at={at} yaw={-0.1} aim={aim ?? [pc[0] + rub[0], pc[1] + rub[1] - 0.1, pc[2]]} hs={0.55} pose={{ arms: [{ to: [pc[0] - at[0] + 0.05, pc[1] - at[1] - 0.42, 0.4], pole: [-1, -0.5, 0] }, wave > 0.1 ? { to: [0.4, 1.6, 0.2], pole: [1, -0.3, 0] } : { to: [pc[0] - at[0] + rub[0] + 0.12, pc[1] - at[1] + rub[1] - 0.02, 0.47], pole: [1, -0.6, 0.1] }], face: face ?? { smile: 0.6, brow: 0.2 } }} hands={[{ i: 0, dir: [-0.2, 0.5, 0.8], up: [-1, 0, -0.2], pose: "open" }, { i: 1, dir: wave > 0.1 ? [0.2 * Math.sin(t * 12), 1, 0.1] : [-0.6, 0.6, 0.1], up: wave > 0.1 ? [0, 0, -1] : [0, 0, 1], pose: "open" }]} />
      <Pic at={pc} rot={[-0.08, 0.05, 0]} s={0.62} />{wave > 0.1 ? null : <Ball at={[pc[0] + rub[0], pc[1] + rub[1], pc[2] + 0.05]} r={[0.09, 0.065, 0.03]} rot={[0, 0, 0.4]} mat={clay("#FFFFFF", { rough: 0.95 })} />}
    </group>
  );
};
const SameTime: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.slow.start + 0.72, d = Math.max(0, t - s0), rx = 1.0 + 3.4 * Math.pow(d, 1.8), wx = -0.75 + 0.42 * Math.pow(d, 1.3), cam = shotAt(t, [{ at: 0, c: [0.1, 1.5, 0], h: 3.5, yaw: 0.16, pitch: 0.05, fov: 38 }, { at: s0, dur: 1.6, c: [-0.1, 1.5, 0], h: 3.3, yaw: -0.05, pitch: 0.05 }]);
  return (
    <>
      <Street view={cam} station sx={0.4} sz={-5.6} town={-7.6} moon={[-0.22, 0.2, 2.3]} at={[0, 1.1, 0]} area={4} lamps={[[-3.0, 0, -2.1], [3.0, 0, -2.1]]}>
        <RBox at={[0, 0.0, -0.45]} size={[40, 0.03, 1.5]} mat={clay(CALM, { emissive: CALM, glow: 0.4, rough: 0.8 })} />{Array.from({ length: 14 }, (_, i) => <RBox key={i} at={[-8 + 1.25 * i, 0.012, 1.05]} size={[0.9, 0.03, 1.1]} r={0.014} mat={gloss(ALARM, { emissive: ALARM, glow: 0.75 })} />)}
        <Wagon x={wx} z={-0.45} t={t} wave={t > s0 - 0.1 && t < s0 + 1.1 ? 1 : 0} aim={t < s0 + 1.1 ? [2.6, 1.0, 1.4] : undefined} face={{ smile: 1, brow: 0.6, blush: 0.6 }} />
        <Rider at={[rx, 0.02, 1.05]} yaw={Math.PI / 2} t={t} go={d > 0 ? 1 : 0.4} wheelie={bump(t, s0 + 0.02, 0.45)} picS={0.7} face={{ open: 0.8, smile: 1, brow: 0.9, blush: 0.7 }} />
        {d > 0 ? <Soft color="#D6D3F2" pts={Array.from({ length: 12 }, (_, i) => { const u = clamp01(d * 1.1 - i * 0.05); return { p: [1.0 + 3.0 * u * (i / 12), 0.15 + 0.35 * u, 1.1 + 0.2 * Math.sin(i * 3)] as V3, r: 0.1 + 0.4 * u, a: u > 0 ? 0.7 * (1 - u) : 0 }; })} /> : null}
        <pointLight position={[0, 2.8, 3.0]} color="#FFDCA8" intensity={9} distance={8} decay={1.5} />
      </Street>
      <Note on={1}>մոդել</Note>
      <Tag x={540} y={236} on={pop(t, T.slow.start + 0.1)} size={58}>միաժամանակ</Tag>
    </>
  );
};
const Tour: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.longer - 0.35, u = smooth(clamp01((t - t0) / (T.toCx + 0.35 - t0)) * 0.94 + 0.03), L = along("long", LONG, 0.5, 0.06 + 0.93 * u), near = smooth((t - T.toCx + 0.75) / 1.0), f = mix3([L.p[0] * 0.8, 0.45, L.p[2]], [OF[0] - 0.4, 1.3, OF[2] + 0.3], near);
  const cam = shotAt(0, [{ at: 0, c: f, h: lerp(4.4, 3.7, near), yaw: lerp(-0.5, -0.28, smooth((t - t0) / 2.4)), pitch: lerp(0.62, 0.24, near), fov: 36 }]);
  return (
    <>
      <Dark view={cam} at={[0, 0, 0]} moon={[-0.2, 0.12, 2.6]}>
        <City t={t} alarm={1} ring0={t0 - 2}>
          <Tram at={[L.p[0], 0.04, L.p[2]]} yaw={L.yaw} s={0.78} load={<Pic at={[0, 1.2, 0]} rot={[-0.35, 0, 0]} s={0.86} />} />
        </City>
      </Dark>
      <Note on={1}>մոդել</Note>
      <Tag x={540} y={236} on={lab(t, T.longer - 0.1, T.toCx - 0.15)} size={56} bg={CALM_L}>երկար ճանապարհ</Tag>
      <Tag x={540} y={236} on={pop(t, T.toCx - 0.05)} size={66} bg={CALM_L}>կեղև</Tag>
    </>
  );
};
// the detective's office: blinds, a green lamp, a desk
const DET: ToyLook = { top: "#C79A63", legs: "#5B4A3F", shoes: "#4A3A32", hair: "#5A3A28", style: "bob", logo: false };
const Fedora: React.FC<{ back?: number }> = ({ back = 0 }) => <group position={[0, 0.13 + 0.03 * back, -0.01 - 0.05 * back]} rotation={[-0.12 - 0.5 * back, 0, 0.04]}><mesh material={clay("#8A6238", { rough: 0.9 })} castShadow scale={[1, 1, 1.05]}><cylinderGeometry args={[0.33, 0.345, 0.022, 48]} /></mesh><Lathe at={[0, 0.0, 0]} name="fr-fedora" pts={[[0, 0], [0.222, 0], [0.218, 0.08], [0.2, 0.17], [0.15, 0.2], [0.05, 0.175], [0, 0.17]]} mat={clay("#8A6238", { rough: 0.9 })} /><mesh position={[0, 0.045, 0]} material={clay(CALM, { rough: 0.8 })}><cylinderGeometry args={[0.2235, 0.2255, 0.055, 48]} /></mesh></group>;
const DetCoat: React.FC = () => <><Skirt c="#C79A63" />{[-1, 1].map((q) => <RBox key={q} at={[q * 0.06, 0.4, 0.125]} size={[0.07, 0.17, 0.02]} r={0.008} rot={[-0.05, q * 0.2, -q * 0.42]} mat={clay("#AE8350")} />)}<RBox at={[0, 0.06, 0.0]} size={[0.345, 0.045, 0.275]} r={0.02} mat={clay("#8A6238")} /><RBox at={[0, 0.06, 0.137]} size={[0.06, 0.055, 0.02]} r={0.008} mat={metal("#D9A93F")} />{[0.27, 0.17].map((y) => [-0.045, 0.045].map((x) => <Ball key={`${x}${y}`} at={[x, y, 0.132]} r={0.011} mat={clay("#5B4A3F")} shadow={false} />))}</>;
const noirGeo = () => build("fr-noir", () => {
  const o: Part[] = [{ g: BX(12, 5.4, 0.1), c: "#2F6B6B", at: [0, 2.6, -1.9] }, { g: BX(12, 1.05, 0.06), c: "#4A3230", at: [0, 0.52, -1.84] }, { g: BX(12, 0.07, 0.1), c: "#7A5547", at: [0, 1.07, -1.82] }, { g: BX(12, 0.1, 16.3), c: "#5A3E36", at: [0, -0.05, 5.85] }];
  // the shelf of files: the memory
  o.push({ g: BX(1.5, 2.5, 0.4, 0.02), c: "#6F4A38", at: [1.72, 1.25, -1.62] }); const C = ["#D9775A", "#5B8DBE", "#E9C46A", "#1E9C8C", "#8A78A8", "#EDE3D0"];
  for (let r = 0; r < 4; r++) { o.push({ g: BX(1.38, 0.5, 0.3), c: "#3E2A26", at: [1.72, 0.36 + 0.6 * r, -1.5] }); let x = 1.07; for (let i = 0; x < 2.3; i++) { const w = 0.07 + 0.05 * random(`nb${r}${i}`), h = 0.34 + 0.12 * random(`nh${r}${i}`); o.push({ g: BX(Math.round(w * 100) / 100, Math.round(h * 50) / 50, 0.24, 0.008), c: C[Math.floor(random(`nc${r}${i}`) * 6)], at: [x + w / 2, 0.12 + h / 2 + 0.6 * r, -1.43] }); x += w + 0.008; } }
  // a hat stand
  o.push(limb([-1.75, 0, -1.4], [-1.75, 1.9, -1.4], 0.03, 0.025, "#8A5A35"), { g: CY(0.22, 0.05, 24), c: "#8A5A35", at: [-1.75, 0.025, -1.4] }); for (const q of [-1, 1]) o.push(limb([-1.75, 1.75, -1.4], [-1.75 + q * 0.17, 1.92, -1.36], 0.018, 0.022, "#8A5A35"));
  // the desk
  o.push({ g: BX(2.5, 0.07, 1.15, 0.02), c: "#8A5438", at: [0, 0.8, 0.42] }, { g: BX(2.3, 0.72, 0.08), c: "#6F4230", at: [0, 0.41, 0.86] }); for (const q of [-1, 1]) o.push({ g: BX(0.5, 0.76, 0.98, 0.02), c: "#7A4A34", at: [q * 0.9, 0.39, 0.42] }); for (let i = 0; i < 3; i++) o.push({ g: BX(0.6, 0.5, 0.02, 0.01), c: "#7F4E38", at: [-0.72 + 0.72 * i, 0.42, 0.905] });
  o.push({ g: BX(1.7, 0.012, 0.86, 0.004), c: "#2C5F58", at: [-0.05, 0.84, 0.44] });
  return o;
});
const blindTex = () => once("fr-blindt", () => { const k = document.createElement("canvas"); k.width = k.height = 256; const g = k.getContext("2d") as CanvasRenderingContext2D; g.fillStyle = "#000000"; g.fillRect(0, 0, 256, 256); g.filter = "blur(2.5px)"; g.fillStyle = "#FFFFFF"; g.transform(1, 0.1, -0.1, 1, 14, -8); for (let i = 0; i < 9; i++) g.fillRect(14, 20 + i * 25, 210, 13); return new THREE.CanvasTexture(k); });
const Blinds: React.FC<{ at: V3 }> = ({ at }) => <group position={at}><mesh material={nightPane()} position={[0, 0, 0]}><planeGeometry args={[1.3, 1.5]} /></mesh>{[-0.68, 0.68].map((x) => <RBox key={x} at={[x, 0, 0.02]} size={[0.09, 1.64, 0.07]} r={0.012} mat={clay("#EADBC6")} />)}{[-0.78, 0.78].map((y) => <RBox key={y} at={[0, y, 0.02]} size={[1.45, 0.09, 0.07]} r={0.012} mat={clay("#EADBC6")} />)}<Copies geo={BX(1.28, 0.055, 0.012)} mat={clay("#E9D9B8", { rough: 0.7 })} items={Array.from({ length: 13 }, (_, i) => ({ p: [0, 0.69 - 0.115 * i, 0.07] as V3 }))} />{[-0.45, 0.45].map((x) => <Seg key={x} a={[x, 0.75, 0.08]} b={[x, -0.75, 0.08]} r={0.006} mat={clay("#FFFFFF")} shadow={false} />)}</group>;
const Noir: React.FC<StudioProps & { lamp?: V3 }> = ({ lamp = [0.98, 0.835, 0.28], children, ...p }) => (
  <><Studio at={[0, 1, 0]} area={2.4} floor={false} bg="#2F6B6B" light={1.5} ambient={0.6} shade={0.82} keyDir={[-3.6, 4.4, 4.2]} keyColor="#C9D8FF" {...p}><Built g={noirGeo()} mat={painted(0.8)} /><Blinds at={[-0.62, 2.0, -1.84]} />
    <mesh geometry={wallG()} material={addMat("#A9C4FF", 0.5, blindTex, "blind")} position={[0.85, 1.85, -1.38]} scale={[1.15, 0.95, 1]} renderOrder={3} />
    <group position={lamp}><mesh position={[0, 0.02, 0]} material={metal("#D9A93F")} castShadow><cylinderGeometry args={[0.1, 0.12, 0.035, 32]} /></mesh><Seg a={[0, 0.03, 0]} b={[0, 0.36, 0]} r={0.014} mat={metal("#D9A93F")} /><mesh position={[-0.02, 0.4, 0.02]} rotation={[0.1, 0, Math.PI / 2]} material={gloss("#1F8A5F", { emissive: "#1F8A5F", glow: 0.5, side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.1, 0.1, 0.36, 32, 1, true, 0, Math.PI]} /></mesh><Pool at={[-0.25, 0.012, 0.12]} r={[0.95, 0.6]} c="#FFD890" k={0.6} /><pointLight position={[-0.1, 0.34, 0.12]} color="#FFDC9A" intensity={2.4} distance={3} decay={1.4} /></group>
    {children}</Studio><Grade night={0.7} from={60} /></>
);
// a photo from the memory: he himself in the gown on a good morning
const MEMO = () => canvasMat("fr-memo", 420, 520, (g) => {
  const C = (x: number, y: number, a: number, b: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }, q = g.createLinearGradient(0, 0, 0, 520); q.addColorStop(0, "#FFE9B8"); q.addColorStop(1, "#FBC98C"); g.fillStyle = q; g.fillRect(0, 0, 420, 520); C(70, 90, 56, 56, "#FFF6D8"); g.fillStyle = "#E4A86A"; g.fillRect(0, 440, 420, 80);
  g.fillStyle = "#8FDCC4"; g.beginPath(); g.moveTo(140, 245); g.quadraticCurveTo(210, 205, 280, 245); g.lineTo(318, 520); g.lineTo(102, 520); g.closePath(); g.fill(); C(210, 226, 92, 46, "#7CCBB3"); g.strokeStyle = "#8FDCC4"; g.lineWidth = 46; g.lineCap = "round"; g.beginPath(); g.moveTo(150, 270); g.lineTo(112, 372); g.lineTo(176, 384); g.moveTo(272, 270); g.lineTo(316, 356); g.lineTo(268, 330); g.stroke();
  C(210, 140, 80, 84, "#F7CBA6"); for (const [x, y, r] of [[210, 62, 40], [160, 74, 38], [260, 74, 38], [128, 112, 32], [292, 112, 32], [185, 50, 34], [238, 52, 34]]) C(x, y, r, r, "#4A3428"); for (const x of [180, 240]) { C(x, 140, 15, 17, "#FFFFFF"); C(x, 141, 9, 10, "#2F6FB0"); C(x, 141, 5, 6, "#17141C"); } C(158, 168, 13, 8, "#F39AA6"); C(262, 168, 13, 8, "#F39AA6"); g.strokeStyle = "#2B2530"; g.lineWidth = 6; g.beginPath(); g.arc(210, 160, 26, 0.35, 2.8); g.stroke();
  g.fillStyle = "#FFFFFF"; for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const x = 138 + 36 * j + (i % 2) * 16, y = 292 + 40 * i; if (Math.abs(x - 210) > 16) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } } g.strokeStyle = "#FFFFFF"; g.lineWidth = 15; g.beginPath(); g.moveTo(184, 232); g.lineTo(210, 380); g.lineTo(238, 232); g.stroke(); g.fillStyle = "#5DB99F"; g.fillRect(128, 384, 166, 18);
  g.fillStyle = "#E8765C"; g.fillRect(236, 300, 46, 52); g.strokeStyle = "#E8765C"; g.lineWidth = 9; g.beginPath(); g.arc(286, 326, 15, -1.4, 1.4); g.stroke(); C(178, 382, 20, 18, "#F7CBA6"); C(256, 338, 20, 18, "#F7CBA6");
});
const Print: React.FC<{ at: V3; rot: V3; s: number }> = ({ at, rot, s }) => s <= 0.02 ? null : <group position={at} rotation={rot} scale={s}><RBox at={[0, -0.04, -0.012]} size={[0.92, 1.2, 0.02]} r={0.006} mat={clay("#FFFFFF", { rough: 0.6 })} /><mesh material={MEMO()} position={[0, 0.02, 0.002]}><planeGeometry args={[0.8, 0.99]} /></mesh></group>;
const CaseIn: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.cortex - 0.12, turn = smooth((t - T.det + 0.2) / 0.4), give = smooth((t - t0) / 0.5), cam = shotAt(t, [{ at: 0, c: [-0.12, 1.25, 0], h: 2.4, yaw: -0.3, pitch: 0.06, fov: 36 }, { at: t0, dur: 1.8, c: [-0.02, 1.28, 0], h: 2.0, yaw: -0.05, pitch: 0.08 }]);
  return (
    <>
      <Noir view={cam}>
        <People t={t} at={[0.32, 0.03, -0.42]} yaw={-0.12} look={DET} pose={{ lean: 0.12, arms: [{ to: [-0.2, 0.93, 0.42], pole: [-1, -0.4, -0.3] }, turn > 0.1 ? { to: mix3([0.24, 0.93, 0.42], [0.22, 1.66, 0.2], turn), pole: [1, -0.2, 0] } : { to: [0.24, 0.93, 0.42], pole: [1, -0.4, -0.3] }], face: { smile: 0.7 * turn, brow: 0.4 + 0.5 * turn } }} aim={turn > 0.5 ? [-0.3, 1.3, 1.2] : [-0.9, 1.3, 0.3]} hs={0.6} onHead={<Fedora />} onTorso={<DetCoat />} hands={[{ i: 0, dir: [0, -0.2, 1], up: [0, 1, 0.2], pose: "open" }, { i: 1, dir: mix3([0, -0.2, 1], [-0.4, 0.8, 0.1], turn), up: mix3([0, 1, 0.2], [0.3, 0.2, 1], turn), pose: "open" }]} />
        <Sig kind={2} t={t} seed={1} at={[lerp(-1.75, -1.02, give), 0, 0.05]} yaw={0.85} pose={{ ...(give < 0.98 ? walk(give * 1.5, 0.7) : {}), arms: [{ to: [-0.3, 1.08, 0.32], pole: [-1, -0.5, 0] }, { to: [0.3, 1.08, 0.32], pole: [1, -0.5, 0] }], face: { smile: 0.8, brow: 0.5, blush: 0.6 } }} aim={[0.32, 1.5, -0.3]} hs={0.5} hands={[{ i: 0, dir: [0.1, 0.5, 1], up: [-1, 0, 0], pose: "open" }, { i: 1, dir: [-0.1, 0.5, 1], up: [1, 0, 0], pose: "open" }]}><Pic back at={[0, 1.04, 0.41]} s={0.56} rot={[-0.05, 0, 0]} /></Sig>
        <Lens at={[0.62, 0.95, 0.55]} s={0.4} />
      </Noir>
      <Tag x={540} y={236} on={lab(t, T.slow.start, T.det - 0.2)} size={66} bg={CALM_L}>կեղև</Tag>
      <Tag x={540} y={236} on={pop(t, T.det - 0.05)} size={60} bg={CALM_L}>կեղև = խուզարկու</Tag>
    </>
  );
};
// the picture lies on the desk; q = a point of it (-0.5..0.5, -0.65..0.65)
const PT: V3 = [-0.42, 0.875, 0.46], PR: V3 = [-Math.PI / 2 + 0.3, 0, 0.05], PZ = 0.62;
const onPic = (q: [number, number], up = 0): V3 => new THREE.Vector3(q[0], q[1], up / PZ).multiplyScalar(PZ).applyEuler(new THREE.Euler(...PR)).add(new THREE.Vector3(...PT)).toArray() as V3;
const lensMat = () => once("fr-lensm", () => { const m = SHARP().clone(), x = (m.map as THREE.Texture).clone(); x.needsUpdate = true; m.map = x; return m; });
const LR = 0.215, MAG = 1.9;
const Detect: React.FC<ShotP> = ({ t, T }) => {
  const sw = clamp01((t - T.exam + 0.1) / 1.75), q = curveAt([[0.0, 0.38, 0], [0.02, 0.1, 0], [-0.3, 0.34, 0], [-0.2, -0.3, 0], [0.03, 0.36, 0]], smooth(sw)), off = smooth((t - T.comp + 0.2) / 0.4), lens = mix3(onPic([q.x, q.y], 0.13), [-0.5, 1.36, 0.2], off), mem = pop(t, T.comp - 0.05), ping = t > T.comp && t < T.concl - 0.1 ? Math.sin((t - T.comp) * 5.5) : 0, stamp = pop(t, T.itsGown - 0.06), slam = bump(t, T.itsGown - 0.3, 0.6), sure = t > T.itsGown;
  const M = lensMat().map as THREE.Texture, rx = (2 * LR) / (MAG * PZ), ry = rx / 1.3; M.repeat.set(rx, ry); M.offset.set(0.5 + q.x - rx / 2, 0.5 + q.y / 1.3 - ry / 2);
  const cam = shotAt(t, [{ at: 0, c: [-0.18, 1.12, 0.2], h: 1.62, yaw: -0.14, pitch: 0.42, fov: 34 }, { at: T.exam - 0.2, dur: 1.5, c: [-0.26, 1.06, 0.26], h: 1.34, yaw: 0.04, pitch: 0.48 }, { at: T.comp - 0.25, dur: 0.7, c: [0.0, 1.1, 0.2], h: 1.74, yaw: 0.02, pitch: 0.44 }, { at: T.itsGown - 0.25, dur: 0.5, c: [-0.06, 1.13, 0.2], h: 1.55, yaw: -0.05, pitch: 0.4 }]);
  const at: V3 = [0.02, 0.02, -0.38], hand: V3 = mix3([lens[0] - 0.02, lens[1] + 0.17, lens[2] - 0.34], [lens[0] + 0.08, lens[1] - 0.32, lens[2] - 0.03], off), h0: V3 = local(at, 0, hand), free: V3 = sure ? [0.2, 1.42, 0.24] : [lerp(0.3, 0.42, off), 0.97, 0.42], sc = screenOf(onPic([0, -0.08], 0.05), cam);
  return (
    <>
      <Noir view={cam} at={[0, 1, 0.2]} area={1.6}>
        <Pic at={PT} rot={PR} s={PZ} />
        {/* the album page */}
        {mem > 0.02 ? <group position={[0.46, 0.868, 0.46]} rotation={[-Math.PI / 2 + 0.3, 0, -0.06]} scale={Math.min(1.04, mem)}><RBox at={[0, 0, -0.03]} size={[0.78, 0.92, 0.05]} r={0.012} mat={clay("#6E4C8A")} /><RBox at={[0, 0, -0.0]} size={[0.72, 0.86, 0.02]} r={0.006} mat={clay("#F4E8D2")} /><Print at={[0, 0.0, 0.018]} rot={[0, 0, 0.05]} s={0.66} />{[[-0.3, 0.36], [0.3, 0.36], [-0.3, -0.36], [0.3, -0.36]].map(([x, y]) => <Ball key={`${x}${y}`} at={[x * 0.93, y * 1.02, 0.014]} r={[0.02, 0.02, 0.006]} mat={metal("#D9A93F")} shadow={false} />)}</group> : null}
        <People t={t} at={at} look={DET} pose={{ lean: 0.2, arms: [{ to: [h0[0], h0[1] - 0.03, h0[2] - 0.02], pole: [-1, -0.3, -0.2] }, { to: free, pole: [1, -0.5, -0.2] }], head: { roll: 0.05 * Math.sin(t * 1.6) }, face: { smile: sure ? 1 : 0.1, brow: 0.3 + 0.6 * bump(t, T.concl - 0.2, 0.8), blush: sure ? 0.7 : 0.35 } }} aim={sure ? [0, 1.5, 3] : ping > 0 ? [0.46, 0.9, 0.5] : [lerp(lens[0], PT[0], off), 0.9, 0.5]} hs={sure ? 0.5 : 0.16} onHead={<Fedora back={1} />} onTorso={<DetCoat />} hands={[{ i: 0, dir: mix3([0.05, -0.6, 0.9], [-0.1, 0.9, 0.3], off), up: mix3([-0.3, 0.8, 0.5], [-0.8, 0, -0.5], off), pose: "fist" }, { i: 1, dir: sure ? [-0.35, 0.9, 0] : [0, -0.2, 1], up: sure ? [0.2, 0, 1] : [0, 1, 0.2], pose: "open" }]} />
        <group position={lens} rotation={[PR[0] * (1 - off), 0, PR[2] * (1 - off)]}><mesh material={metal("#F0BE4A", { emissive: "#E0A020", glow: 0.2 })} castShadow><torusGeometry args={[LR, 0.02, 16, 56]} /></mesh>{off < 0.6 ? <mesh material={lensMat()}><circleGeometry args={[LR, 56]} /></mesh> : <mesh material={clay("#BFE6F5", { opacity: 0.35, rough: 0.05, coat: 1, env: 1.4 })}><circleGeometry args={[LR, 48]} /></mesh>}<mesh position={[-0.05, 0.07, 0.012]} rotation={[0, 0, 0.7]} material={fade("#FFFFFF", 0.35)}><circleGeometry args={[LR * 0.35, 30, 0, 2.2]} /></mesh></group>
        <Seg a={[lerp(lens[0], hand[0], 0.52), lerp(lens[1], hand[1], 0.42), lerp(lens[2], hand[2], 0.6)]} b={hand} r={0.024} mat={clay("#8A5A35")} />
        {slam > 0.03 && t < T.itsGown + 0.12 ? <group position={[PT[0] + 0.05, 1.0 + 0.5 * (1 - clamp01((t - T.itsGown + 0.3) / 0.24)), PT[2]]}><RBox at={[0, 0, 0]} size={[0.46, 0.06, 0.24]} r={0.015} mat={clay("#8A5A35")} /><Lathe at={[0, 0.03, 0]} name="fr-stampk" pts={[[0, 0], [0.05, 0], [0.03, 0.08], [0.06, 0.16], [0.045, 0.22], [0, 0.23]]} mat={clay("#A8703F")} /></group> : null}
      </Noir>
      {mem > 0.02 ? <Tag x={screenOf([0.46, 0.9, 0.92], cam).x} y={Math.min(1050, screenOf([0.46, 0.86, 0.95], cam).y)} on={mem * (1 - ramp(t, T.itsGown - 0.3, 0.2))} size={42}>հիշողություն</Tag> : null}
      {stamp > 0.02 ? <div style={{ position: "absolute", left: sc.x + 6, top: sc.y, transform: `translate(-50%,-50%) rotate(-9deg) scale(${lerp(1.9, 1, clamp01(stamp))})`, opacity: clamp01(stamp * 1.6), fontFamily: FONT, fontWeight: 900, fontSize: 84, color: CALM, border: `11px solid ${CALM}`, borderRadius: 20, padding: "2px 28px 10px", background: "#FFFFFFEE", whiteSpace: "nowrap" }}>խալաթ է</div> : null}
    </>
  );
};
// she runs to the tower with the answer; the alarm has long been ringing
const TooLate: React.FC<ShotP> = ({ t, T }) => {
  const a = 1 - (1 - clamp01((t - T.but + 0.12) / 0.6)) ** 2, red = 0.5 + 0.5 * Math.sin(t * 14), x = lerp(-2.6, -0.72, a), w = walk(a * 2.6, 1.1), tx = -7 + 10.5 * (t - T.but), cam = shotAt(t, [{ at: 0, c: [0, 1.85, 0], h: 3.7, yaw: 0.26, pitch: -0.02, fov: 40 }, { at: T.but - 0.1, dur: 1.9, c: [0.04, 1.95, 0], h: 3.4, yaw: -0.04, pitch: 0.0 }]);
  const sgn: V3 = [0, 1.98 + 0.05 * Math.sin(t * 11), 0.12];
  return (
    <>
      <Street view={cam} moon={[-0.34, 0.26, 2.3]} at={[0, 1.4, 0]} area={3.8} town={-5.2} lamps={[[-2.4, 0, -1.9], [3.3, 0, -2.2]]}>
        <Almond at={[0.86, 0, -0.5]} s={1.72} t={t} alarm={1} yaw={-0.12} look={[0, 0.8]} /><Rings at={[0.86, 2.6, -1.2]} t={t} t0={T.but - 3} R={3.6} up />
        <Taxi at={[tx, 0, -2.6]} s={2.6} beam={1} /><Taxi at={[tx - 5.4, 0, -2.9]} s={2.6} beam={1} />
        <People t={t} at={[x, 0, 0.55]} yaw={a < 0.95 ? 1.0 : 0.42} look={DET} pose={{ ...(a < 0.95 ? { hip: w.hip, feet: w.feet } : { hip: 0.02 * Math.abs(Math.sin(t * 9)) }), arms: [{ to: [-0.24, 1.75 + 0.05 * Math.sin(t * 11), 0.12], pole: [-1, 0, -0.2] }, { to: [0.24, 1.75 + 0.05 * Math.sin(t * 11), 0.14], pole: [1, 0, -0.2] }], face: { open: 0.5 + 0.4 * Math.abs(Math.sin(t * 8)), brow: 1, worry: 0.7, sweat: t * 0.8 } }} aim={[0.9, 2.9, 0.4]} hs={0.4} onHead={<Fedora />} onTorso={<DetCoat />} hands={[{ i: 0, dir: [0.1, 1, 0.1], up: [-0.4, 0, -1], pose: "fist" }, { i: 1, dir: [-0.1, 1, 0.1], up: [0.4, 0, -1], pose: "fist" }]}>
          <group position={[sgn[0], sgn[1] + 0.38, sgn[2]]} rotation={[0.0, -0.42 * (a < 0.95 ? 1.6 : 1), 0.05 * Math.sin(t * 7)]}><Pic s={0.74} /><group position={[0, -0.05, 0.03]} rotation={[0, 0, 0.16]}><RBox at={[0, 0, 0]} size={[0.68, 0.24, 0.02]} r={0.01} mat={clay("#FFFFFF")} /><RBox at={[0, 0, -0.004]} size={[0.73, 0.29, 0.02]} r={0.01} mat={clay(CALM)} /><Words at={[0, 0.002, 0.012]} h={0.21} max={0.64} color={CALM}>խալաթ է</Words></group></group>
        </People>
        <pointLight position={[-0.6, 2.6, 3.0]} color="#FFE3CC" intensity={9} distance={7} decay={1.5} /><pointLight position={[2.0, 3.6, 1.8]} color="#FF5C8C" intensity={r10(3 + 16 * red)} distance={8} decay={1.4} />
      </Street>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1920, background: `radial-gradient(70% 60% at 78% 30%, rgba(255,60,120,${(0.26 * red).toFixed(2)}) 0%, rgba(255,60,120,0) 80%)` }} />
      <Tag x={540} y={236} on={pop(t, T.but + 0.05)} size={60} bg={ALARM_L}>ահազանգն արդեն հնչել է</Tag>
    </>
  );
};

// ================================================================ evidence: the laboratory
const LABW = "#BDD3E2";
const flask = (x: number, y: number, z: number, c: string, s = 1): Part[] => [{ g: CY(0.075, 0.13, 20, 0.03), c: "#EAF4F8", at: [x, y + 0.065 * s, z], s: [s, s, s] }, { g: CY(0.07, 0.06, 20, 0.05), c, at: [x, y + 0.035 * s, z + 0.004], s: [s * 1.02, s, s * 1.02] }, { g: CY(0.026, 0.08, 14), c: "#EAF4F8", at: [x, y + 0.165 * s, z], s: [s, s, s] }];
const labGeo = () => build("fr-lab", () => {
  const o: Part[] = [{ g: BX(12, 6, 0.1), c: LABW, at: [0, 2.6, -1.6] }, { g: BX(12, 0.1, 16), c: "#8FA6BA", at: [0, -0.05, 6] }, { g: BX(12, 1.1, 0.03), c: "#9DBBD0", at: [0, 0.55, -1.54] }, { g: BX(12, 0.05, 0.05), c: "#FFFFFF", at: [0, 1.12, -1.53] }];
  for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) o.push({ g: BX(0.44, 0.34, 0.012, 0.004), c: (i + j) % 5 === 0 ? "#B4CEDF" : "#A9C5D8", at: [-3.5 + 0.47 * i, 0.2 + 0.37 * j, -1.52] });
  // shelves with bottles and books, a wall cabinet, a clock, a pinned chart
  for (const [x, y, w] of [[-1.45, 1.75, 1.3], [-1.45, 2.3, 1.3], [1.55, 1.7, 1.3]]) o.push({ g: BX(w, 0.045, 0.28, 0.01), c: "#FFFFFF", at: [x, y, -1.42] }, ...[-1, 1].map((q): Part => ({ g: BX(0.03, 0.12, 0.2), c: "#D5DEE6", at: [x + q * (w / 2 - 0.15), y - 0.08, -1.42] })));
  const C = ["#EC5A92", "#1E9C8C", "#FFC91F", "#5B8DBE", "#8A6FC2"]; for (let i = 0; i < 5; i++) o.push(...flask(-1.95 + 0.25 * i, 1.77, -1.4, C[i], 1 + 0.25 * (i % 2)), ...flask(1.1 + 0.26 * i, 1.72, -1.4, C[(i + 2) % 5], 1.1 - 0.2 * (i % 2)));
  for (let i = 0; i < 9; i++) o.push({ g: BX(0.09, 0.26 + 0.04 * (i % 3), 0.2, 0.006), c: ["#C9654B", "#5F93AE", "#8DAA74", "#E0B565", "#7E6BA6"][i % 5], at: [-1.98 + 0.105 * i, 2.46 + 0.02 * (i % 3), -1.42], rot: [0, 0, i === 8 ? 0.2 : 0] });
  o.push({ g: CY(0.21, 0.05, 40), c: "#FFFFFF", at: [1.55, 2.4, -1.5], rot: [Math.PI / 2, 0, 0] }, { g: new THREE.TorusGeometry(0.21, 0.022, 10, 44), c: "#3B5C78", at: [1.55, 2.4, -1.47] }, { g: BX(0.018, 0.12, 0.012), c: "#2E2933", at: [1.55, 2.45, -1.46] }, { g: BX(0.09, 0.018, 0.012), c: "#2E2933", at: [1.585, 2.4, -1.46] });
  return o;
});
const Lab: React.FC<StudioProps & { from?: number }> = ({ children, from, ...p }) => <><Studio at={[0, 1, 0]} area={2.8} floor={false} bg={LABW} ambient={0.78} shade={0.8} keyDir={[-2.8, 5.6, 5]} {...p}><Built g={labGeo()} mat={painted(0.7)} />{children}</Studio><Grade from={from} /></>;
type RatP = { at?: V3; yaw?: number; s?: number; t: number; run?: number; stone?: number; jump?: number; scared?: number };
// a rat, 0.75 long with its tail, facing +x. stone: it holds still and turns to stone
const Rat: React.FC<RatP> = ({ at = [0, 0, 0], yaw = 0, s = 1, t, run = 0, stone = 0, jump = 0, scared = 0 }) => {
  const c = (x: string) => clay(hexMix(x, "#A5A3A8", stone), { rough: stone > 0.5 ? 1 : 0.85 }), f = c("#F3EEE8"), p = c("#F3A6AE"), ph = t * 11, live = 1 - stone, ink = stone > 0.6 ? clay("#77757C") : gloss("#1D1820");
  return (
    <group position={[at[0], at[1] + 0.32 * jump, at[2]]} rotation={[0, yaw, 0.35 * jump]} scale={s} dispose={null}>
      <Ball at={[-0.03, 0.17 + 0.006 * live * Math.sin(ph), 0]} r={[0.235, 0.15 + 0.02 * scared, 0.14]} rot={[0, 0, 0.08 + 0.12 * scared]} mat={f} /><Ball at={[-0.13, 0.17, 0]} r={[0.15, 0.155, 0.148]} mat={f} />
      <group position={[0.2, 0.22 + 0.03 * scared, 0]} rotation={[0, 0, 0.1 * live * run * Math.sin(ph * 0.5) + 0.1 * scared]}>
        <Ball at={[0.02, 0, 0]} r={[0.125, 0.1, 0.098]} mat={f} /><Ball at={[0.115, -0.028, 0]} r={[0.075, 0.05, 0.05]} mat={f} /><Ball at={[0.188, -0.022, 0]} r={0.018} mat={p} />
        {[-1, 1].map((q) => <group key={q}><Ball at={[-0.035, 0.105, q * 0.07]} r={[0.03, 0.078, 0.07]} rot={[q * 0.25, 0.4 * q, 0]} mat={f} /><Ball at={[-0.015, 0.105, q * 0.073]} r={[0.02, 0.058, 0.052]} rot={[q * 0.25, 0.4 * q, 0]} mat={p} /><Ball at={[0.078, 0.025, q * 0.066]} r={0.019 + 0.01 * scared} mat={ink} shadow={false} />{stone < 0.6 ? <Ball at={[0.088, 0.034, q * (0.08 + 0.008 * scared)]} r={0.006} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} /> : null}
          {[-0.3, 0, 0.3].map((a) => <Seg key={a} a={[0.15, -0.03, q * 0.035]} b={[0.17, -0.03 + 0.05 * a + 0.006 * live * Math.sin(ph * 1.7 + a), q * 0.14]} r={0.0025} mat={c("#8E8794")} shadow={false} />)}</group>)}
        {scared > 0.3 ? <Ball at={[0.12, -0.075, 0]} r={[0.022, 0.018, 0.02]} mat={stone > 0.5 ? ink : gloss("#7A2230")} shadow={false} /> : null}
      </group>
      {[[0.13, 0.06, 0], [0.13, -0.06, Math.PI], [-0.17, 0.08, Math.PI], [-0.17, -0.08, 0]].map(([x, z, o], i) => { const a = Math.sin(ph + o) * 0.05 * run * live; return <group key={i}><Seg a={[x, 0.12, z]} b={[x + a, 0.03, z]} r={i > 1 ? 0.042 : 0.03} r2={0.02} mat={f} /><Ball at={[x + a + 0.02, 0.016, z]} r={[0.042, 0.016, 0.024]} mat={p} /></group>; })}
      <Tube name="fr-tail" pts={[[-0.24, 0.13, 0], [-0.36, 0.06, 0.02], [-0.48, 0.05, -0.04], [-0.6, 0.12, -0.02], [-0.68, 0.2, 0.02]]} r={0.014} mat={p} />
    </group>
  );
};
const Speaker: React.FC<{ at: V3; yaw?: number; on: number; t: number }> = ({ at, yaw = 0, on, t }) => <group position={at} rotation={[0, yaw, 0]}><RBox at={[0, 0, 0]} size={[0.34, 0.46, 0.24]} r={0.035} mat={clay("#3B3642", { rough: 0.5 })} />{[[0.07, 0.12], [-0.12, 0.075]].map(([y, r], i) => <group key={i}><mesh position={[0, y * (i ? 1 : -0.6), 0.122]} rotation={[Math.PI / 2, 0, 0]} material={clay("#6B6474")}><cylinderGeometry args={[r, r, 0.02, 36]} /></mesh><Ball at={[0, y * (i ? 1 : -0.6), 0.125 + 0.015 * on * Math.sin(t * 60)]} r={[r * 0.72, r * 0.72, 0.03]} mat={clay("#A79FB5")} /></group>)}</group>;
const Cage: React.FC<{ hot?: number }> = ({ hot = 0 }) => (
  <>
    <RBox at={[0, -0.09, 0]} size={[2.5, 0.12, 0.95]} r={0.03} mat={clay("#8FA6B8")} />{Array.from({ length: 15 }, (_, i) => <Seg key={i} a={[-1.12 + 0.16 * i, 0.0, -0.42]} b={[-1.12 + 0.16 * i, 0.0, 0.42]} r={0.017} mat={metal(hot > 0.3 ? "#FFE27A" : "#D5DAE0", hot > 0.3 ? { emissive: "#FFC91F", glow: r10(0.7 * hot) } : {})} />)}
    {[-1, 1].map((q) => [-0.44, 0.44].map((z) => <RBox key={`${q}${z}`} at={[q * 1.21, 0.36, z]} size={[0.05, 0.84, 0.05]} r={0.015} mat={metal("#C2CAD4")} />))}{[-0.44, 0.44].map((z) => <RBox key={z} at={[0, 0.78, z]} size={[2.46, 0.045, 0.045]} r={0.015} mat={metal("#C2CAD4")} />)}
    <RBox at={[0, 0.36, -0.44]} size={[2.38, 0.8, 0.015]} r={0.004} mat={clay("#E3F1F7", { opacity: 0.35, rough: 0.05, coat: 1 })} />
  </>
);
// the city's three places on two shelves behind the cage: what is known to be cut, and the way that must be left
const MiniMap: React.FC<{ t: number; cut: number; hot: number; flow: number }> = ({ t, cut, hot, flow }) => {
  const S: V3 = [-0.95, 1.28, -0.75], A: V3 = [0.95, 1.28, -0.75], O: V3 = [0, 1.98, -0.85], pink: V3[] = [[-0.5, 1.33, -0.55], [0, 1.33, -0.5], [0.52, 1.33, -0.55]], teal: V3[] = [[-0.98, 1.95, -0.7], [-0.86, 2.22, -0.7], [-0.45, 2.28, -0.7], [0.45, 2.28, -0.7], [0.86, 2.2, -0.7], [0.98, 1.98, -0.7]];
  const p = curveAt(pink, flow);
  return (
    <>
      <RBox at={[0, 1.24, -0.85]} size={[2.9, 0.06, 0.7]} r={0.02} mat={clay("#FFFFFF")} /><RBox at={[0, 1.93, -0.95]} size={[0.92, 0.06, 0.55]} r={0.02} mat={clay("#FFFFFF")} />
      <group position={S} scale={0.36}><Built g={stationGeo()} mat={painted(0.75)} /></group><Almond at={A} s={0.42} t={t} alarm={hot} look={[-1, 0]} /><Office at={O} s={0.33} />
      {Array.from({ length: 5 }, (_, i) => <RBox key={i} at={[-0.42 + 0.21 * i, 1.3, -0.5]} size={[0.13, 0.035, 0.12]} r={0.01} mat={gloss(ALARM, { emissive: ALARM, glow: 0.25 })} />)}
      <Tube name="fr-mm-teal" pts={teal} r={0.024} mat={clay(cut > 0.5 ? "#B9B4BE" : CALM)} />
      {flow > 0 && flow < 1 ? <Ball at={p.add(new THREE.Vector3(0, 0.08, 0))} r={0.05} mat={clay(SIG, { emissive: SIG, glow: 1 })} shadow={false} /> : null}
      {cut > 0.02 ? <group position={[0, 2.3, -0.58]} scale={cut}>{[-1, 1].map((q) => <RBox key={q} at={[0, 0, q * 0.012]} size={[0.86, 0.1, 0.04]} r={0.02} rot={[0, 0, q * 0.72]} mat={gloss(RED)} />)}</group> : null}
    </>
  );
};
// what the rat sees: three big faces over the glass
const Joseph: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.36, 0.1], h: 1.9, yaw: 0.26, pitch: 0.04, fov: 46 }, { at: T.ev.start, dur: 3.5, c: [0.0, 1.32, 0.1], h: 1.6, yaw: -0.12, pitch: 0.05 }]), say = Math.max(0, Math.sin(t * 9)) * 0.35, look = (x: string, h: string, st: ToyLook["style"], sk?: string): ToyLook => ({ top: "#FFFFFF", sleeve: "#FFFFFF", legs: "#4A5578", hair: h, style: st, logo: false, shoes: x, skin: sk }), rx = 0.24 * Math.sin(t * 0.9), eye: V3 = [rx, 1.05, 0.62];
  const top: V3[] = [[-0.52, 1.34, 0.36], [0.52, 1.34, 0.36]];
  return (
    <>
      <Lab view={cam} at={[0, 1.2, 0.2]} area={1.9} from={30}>
        <Table at={[0, 0, 0.55]} w={2.3} d={0.9} h={0.8} color="#E8F0F4" />
        <group position={[0, 0.89, 0.6]} scale={0.56}><Cage /></group><Rat at={[rx, 0.9, 0.66]} yaw={Math.cos(t * 0.9) > 0 ? 0.35 : Math.PI - 0.35} s={0.86} t={t} run={1} />
        <People t={t} at={[0, 0, -0.32]} look={look("#3B3642", "#8E8794", "short")} pose={{ lean: 0.18, arms: [{ to: [-0.36, 1.06, 0.46], pole: [-1, -0.6, 0] }, { to: [0.3, 1.36 + 0.05 * Math.sin(t * 5), 0.42], pole: [1, -0.9, 0] }], face: { smile: 0.9, open: say, brow: 0.6 } }} aim={eye} hs={0.45} onHead={<><Glasses /><Ball at={[0, -0.15, 0.1]} r={[0.12, 0.07, 0.09]} mat={clay("#8E8794", { rough: 0.95 })} /></>} onTorso={<><CoatFront shirt="#8FB4E6" /><Skirt c="#FFFFFF" /></>} hands={[{ i: 0, dir: [0, -0.3, 1], up: [0, 1, 0.3], pose: "open" }, { i: 1, dir: [0.2, 0.8, 0.5], up: [0, 0.3, -1], pose: "open" }]} />
        <People t={t} seed={1} at={[-0.72, 0, -0.2]} yaw={0.45} look={look("#6B3A2E", "#6B3A2E", "bun")} pose={{ lean: 0.2, arms: [{ to: wristTo([-0.72, 0, -0.2], 0.45, top[0], [0, -0.3, 1]), pole: [-1, -0.6, 0] }, { to: [0.12, 1.36, 0.34], pole: [1, -0.8, 0] }], face: { smile: 0.7, brow: 0.8 } }} aim={eye} hs={0.5} onTorso={<><CoatFront shirt="#E9C46A" /><Skirt c="#FFFFFF" /></>} hands={[{ i: 0, dir: [0, -0.3, 1], up: [0, 1, 0.3], pose: "open" }, { i: 1, dir: [-0.4, 0.7, 0.2], up: [0.3, 0.2, 1], pose: "open" }]} />
        <People t={t} seed={2} at={[0.74, 0, -0.2]} yaw={-0.45} look={look("#2C2430", "#2C2430", "short", "#C98F66")} pose={{ lean: 0.2, arms: [{ to: [-0.1, 1.0, 0.4], pole: [-1, -0.6, 0] }, { to: wristTo([0.74, 0, -0.2], -0.45, top[1], [0, -0.3, 1]), pole: [1, -0.6, 0] }], face: { smile: 0.5, brow: 0.9 } }} aim={eye} hs={0.5} onTorso={<><CoatFront shirt="#8A78A8" /><Skirt c="#FFFFFF" /></>} hands={[{ i: 0, dir: [0.2, 0, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [0, -0.3, 1], up: [0, 1, 0.3], pose: "open" }]} />
      </Lab>
      <Tag x={540} y={236} on={pop(t, T.ev.start + 0.4)} size={54}>Ջոզեֆ Լեդու և գործընկերներ</Tag>
    </>
  );
};
const RatFreeze: React.FC<ShotP> = ({ t, T }) => {
  const cut = pop(t, T.damaged - 0.05), st = r10(smooth((t - T.freeze - 0.12) / 0.3)), snd = t > T.still + 0.35 ? 1 : 0, tf = T.freeze + 0.1, x = 0.5 * Math.sin(Math.min(t, tf) * 1.0), dir = Math.cos(Math.min(t, tf) * 1.0) > 0, cu = T.freeze - 0.32;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.6, 0], h: 1.9, yaw: 0.3, pitch: 0.06, fov: 36 }, { at: T.rats, dur: 1.0, c: [0, 0.62, 0], h: 1.75, yaw: 0.16 }, { at: T.whose - 0.25, dur: 1.0, c: [0, 1.38, 0], h: 3.05, yaw: -0.03, pitch: 0.06 }, { at: cu, c: [x + (dir ? 0.12 : -0.12), 0.42, 0], h: 1.35, yaw: dir ? 0.42 : -0.42, pitch: 0.05, fov: 40 }, { at: cu, dur: 1.4, c: [x + (dir ? 0.2 : -0.2), 0.42, 0], h: 1.0, yaw: dir ? 0.6 : -0.6, pitch: 0.03 }]);
  const of = screenOf([0, 2.92, -0.8], cam), pk = screenOf([0, 1.1, -0.4], cam), wide = t < cu;
  return (
    <>
      <Lab view={cam} at={[0, 0.8, 0]} area={2.4}>
        <RBox at={[0, -0.6, 0.2]} size={[3.4, 0.9, 1.5]} r={0.04} mat={clay("#E8F0F4")} />
        <Cage /><Rat at={[x, 0.02, 0.05]} yaw={dir ? 0.12 : Math.PI - 0.12} s={1.5} t={st > 0.5 ? tf : t} run={st > 0 ? 0 : 1} stone={st} scared={0.8 * st} />
        <Speaker at={[-1.45, 0.42, 0.25]} yaw={0.9} on={snd} t={t} />
        {snd ? [0, 1, 2].map((i) => { const u = ((t - T.still) * 0.9 + i / 3) % 1; return <Arcs key={i} at={[-1.2 + 1.3 * u, 0.42, 0.4]} dir={[1, 0, 0]} s={0.42} k={Math.min(1, u * 6) * (1 - u)} />; }) : null}
        {/* stone dust as it hardens */}
        {st > 0 && t < tf + 1 ? <Soft color="#D9D6DC" pts={Array.from({ length: 14 }, (_, i) => { const u = clamp01((t - tf) / 0.9), a = i * 2.4; return { p: [x + Math.cos(a) * (0.3 + 0.35 * u), 0.25 + Math.sin(a) * (0.2 + 0.25 * u), 0.35] as V3, r: 0.06 + 0.16 * u, a: 0.7 * (1 - u) }; })} /> : null}
        <MiniMap t={t} cut={cut} hot={smooth((t - T.freeze + 0.55) / 0.2)} flow={clamp01((t - T.still - 0.45) / 0.8)} />
      </Lab>
      {wide ? <><Tag x={of.x} y={Math.max(290, of.y - 30)} on={pop(t, T.whose + 0.3)} size={50} bg={CALM_L}>լսողական կեղև</Tag><Tag x={pk.x} y={pk.y} on={pop(t, T.still + 0.4)} size={34} bg={ALARM_L}>ենթադրվող ուղի</Tag></> : null}
      <Tag x={540} y={236} on={pop(t, T.freeze + 0.1)} size={60}>քարացավ</Tag>
    </>
  );
};
const Training: React.FC<ShotP> = ({ t, T }) => {
  const u = ((t - T.paired + 0.2) % 1.45) / 1.45, z = Math.max(0, t - T.shock + 0.05), hit = t > T.shock - 0.05 ? bump(z % 1.2, 0.0, 0.5) : 0;
  const cam = shotAt(t, [{ at: 0, c: [-0.05, 0.62, 0], h: 2.0, yaw: 0.26, pitch: 0.08, fov: 36 }, { at: T.paired - 0.3, dur: 3.0, c: [0, 0.6, 0], h: 1.72, yaw: -0.08 }]);
  return (
    <>
      <Lab view={cam}>
        <RBox at={[0, -0.6, 0.2]} size={[3.4, 0.9, 1.5]} r={0.04} mat={clay("#E8F0F4")} />
        <Cage hot={hit} /><Rat at={[0.1, 0.02, 0.05]} yaw={0.15} s={1.55} t={t} run={hit > 0.05 ? 0 : 0.4} jump={0.45 * hit} scared={hit > 0.05 ? 1 : 0} />
        <Speaker at={[-1.45, 0.42, 0.25]} yaw={0.9} on={1} t={t} />{[0, 1].map((i) => { const k = (u + i * 0.5) % 1; return <Arcs key={i} at={[-1.2 + 0.9 * k, 0.42, 0.4]} dir={[1, 0, 0]} s={0.42} k={Math.min(1, k * 6) * (1 - k)} />; })}
        <Bolt at={[-0.62, 0.36, 0.5]} s={0.5 * pop(t, T.shock - 0.1) * (0.85 + 0.2 * hit)} rot={-0.15} /><Bolt at={[0.86, 0.36, 0.5]} s={0.5 * pop(t, T.shock) * (0.85 + 0.2 * hit)} rot={0.15} />
      </Lab>
      <Tag x={540} y={236} on={pop(t, T.paired - 0.1)} size={50}>ուսուցում՝ ձայն և հոսանք</Tag>
    </>
  );
};
// the frightened face of the experiment, drawn by us
const ScaredPic: React.FC<{ at: V3; yaw?: number; s?: number; on?: number; calm?: boolean }> = ({ at, yaw = 0, s = 1, on = 1, calm }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}><RBox at={[0, 0, -0.06]} size={[1.0, 1.06, 0.08]} r={0.04} mat={clay("#3B3642", { rough: 0.4 })} /><RBox at={[0, 0, -0.03]} size={[0.9, 0.96, 0.05]} r={0.015} mat={clay(on > 0.5 ? "#FFF3D6" : "#5B5666", on > 0.5 ? { emissive: "#FFEBC0", glow: 0.35 } : {})} />
    {on > 0.02 ? <group position={[0, -0.01, 0.05]} scale={[1.55 * on, 1.55 * on, 0.75 * on]}><HeadMesh look={{ hair: "#8A5A35", style: "short", skin: "#F1B98F" }} f={calm ? { smile: 0.5, blush: 0.5 } : { eyes: 1.75, brow: 1.4, worry: 1, open: 1, blush: 0.1 }} />{calm ? null : [-1, 1].map((q) => <Ball key={q} at={[q * 0.071, 0.025, 0.182]} r={[0.05, 0.062, 0.02]} mat={gloss("#FFFFFF")} shadow={false} />)}{calm ? null : [-1, 1].map((q) => <Ball key={q} at={[q * 0.071, 0.022, 0.2]} r={[0.017, 0.021, 0.012]} mat={gloss("#2B2530")} shadow={false} />)}</group> : null}</group>
);
// a small group of patients: electrodes in the head for medical reasons, a face on the screen
const wardGeo = () => build("fr-wardg", () => {
  const o: Part[] = [{ g: BX(12, 6, 0.1), c: "#CDE3DA", at: [0, 2.6, -1.9] }, { g: BX(12, 1.15, 0.04), c: "#A9CFC2", at: [0, 0.57, -1.84] }, { g: BX(12, 0.05, 0.06), c: "#FFFFFF", at: [0, 1.17, -1.83] }, { g: BX(12, 0.1, 16.3), c: "#C7B9A6", at: [0, -0.05, 5.85] }];
  // a window with a day outside
  o.push({ g: BX(1.5, 1.35, 0.06, 0.012), c: "#FFFFFF", at: [0.1, 2.1, -1.84] }, { g: BX(1.36, 1.2, 0.065), c: "#AEDDF5", at: [0.1, 2.1, -1.84] }, { g: sp(), c: "#8CC074", at: [-0.2, 1.62, -1.81], s: [0.38, 0.17, 0.012] }, { g: sp(), c: "#6FAA5C", at: [0.42, 1.6, -1.805], s: [0.36, 0.13, 0.012] }, { g: sp(), c: "#FFFFFF", at: [0.4, 2.45, -1.81], s: [0.22, 0.07, 0.01] }, { g: sp(), c: "#FFFFFF", at: [0.52, 2.5, -1.81], s: [0.13, 0.08, 0.01] }, { g: BX(0.045, 1.2, 0.03), c: "#FFFFFF", at: [0.1, 2.1, -1.79] }, { g: BX(1.7, 0.06, 0.22, 0.015), c: "#FFFFFF", at: [0.1, 1.42, -1.74] });
  // the bed behind, a drip, a cupboard with a vase
  o.push({ g: BX(1.9, 0.16, 0.9, 0.04), c: "#E9EEF2", at: [1.75, 0.55, -1.2] }, { g: BX(1.8, 0.14, 0.84, 0.06), c: "#FFFFFF", at: [1.75, 0.68, -1.2] }, { g: BX(0.07, 0.75, 0.9, 0.03), c: "#8FB3C9", at: [2.72, 0.7, -1.2] }, { g: BX(1.05, 0.08, 0.88, 0.035), c: "#8FC7E0", at: [1.45, 0.75, -1.2] }); for (const x of [0.95, 2.55]) for (const z of [-1.55, -0.85]) o.push({ g: CY(0.03, 0.5, 10), c: "#B9C6CE", at: [x, 0.25, z] });
  o.push({ g: CY(0.018, 1.9, 10), c: "#B9C6CE", at: [0.72, 0.95, -1.5] }, { g: BX(0.3, 0.02, 0.02), c: "#B9C6CE", at: [0.72, 1.9, -1.5] }, { g: BX(0.16, 0.26, 0.06, 0.03), c: "#DDF0FA", at: [0.83, 1.74, -1.5] });
  return o;
});
const Bandage: React.FC = () => <><mesh position={[0, 0.03, -0.01]} rotation={[-0.32, 0, 0]} geometry={once("fr-band", () => new THREE.SphereGeometry(0.214, 40, 20, 0, Math.PI * 2, 0, 1.3))} material={clay("#FFFFFF", { rough: 0.95 })} castShadow />{[0.03, 0.07, 0.11].map((y) => <mesh key={y} position={[0, y + 0.02, -0.01 - y * 0.3]} rotation={[Math.PI / 2 - 0.32, 0, 0]} material={clay("#E8E4DC", { rough: 0.95 })}><torusGeometry args={[0.212 - y * 0.35, 0.007, 8, 44]} /></mesh>)}<Ball at={[-0.12, 0.17, -0.02]} r={0.022} mat={metal()} /><Ball at={[-0.17, 0.1, -0.05]} r={0.022} mat={metal()} /></>;
const Ward: React.FC<ShotP> = ({ t, T }) => {
  const cut2 = T.almE + 0.35, over = t > cut2, on = Math.min(1, pop(t, T.faceE - 0.05)), rec = smooth((t - T.rec + 0.1) / 0.8), scr: V3 = [0.86, 1.3, 0.15];
  const cam = shotAt(t, [{ at: 0, c: [-0.15, 1.2, 0], h: 2.6, yaw: 0.3, pitch: 0.07, fov: 36 }, { at: T.pats - 0.1, dur: 2.7, c: [-0.12, 1.24, 0], h: 2.15, yaw: 0.02, pitch: 0.06 }, { at: cut2, c: [0.42, 1.34, 0.2], h: 1.62, yaw: -0.98, pitch: 0.08, fov: 40 }, { at: cut2, dur: 1.9, c: [0.6, 1.33, 0.2], h: 1.32, yaw: -1.08, pitch: 0.06 }]);
  const pose: ToyPose = { hip: -0.335, lean: -0.08, feet: [{ p: [-0.1, 0, 0.42] }, { p: [0.1, 0, 0.42] }], arms: [{ to: [-0.3, 0.72, 0.26], pole: [-1, -0.4, -0.3] }, { to: [0.3, 0.72, 0.26], pole: [1, -0.4, -0.3] }], face: { smile: 0.1, brow: 0.3 + 0.6 * on } };
  const yaw = 1.15, at: V3 = [-0.62, 0, 0.12], seen = pop(t, T.pats + 0.2), cut = t > T.faceE - 0.12, nat: V3 = [-1.42, 0, -0.62];
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.6} floor={false} bg="#CDE3DA" ambient={0.78} shade={0.8} keyDir={over ? [-3.5, 5.4, 2.5] : [-2.6, 5.4, 5]}><Built g={wardGeo()} mat={painted(0.75)} />
        {over ? <group position={[2.9, 0, 0]}><RBox at={[0, 2, 0]} size={[0.1, 5, 7]} mat={clay("#CDE3DA")} shadow={false} /><RBox at={[-0.06, 0.57, 0]} size={[0.04, 1.15, 7]} mat={clay("#A9CFC2")} shadow={false} /><RBox at={[-0.07, 1.17, 0]} size={[0.06, 0.05, 7]} mat={clay("#FFFFFF")} shadow={false} />{[-1.5, 1.1].map((z) => <group key={z} position={[-0.06, 2.0, z]}><RBox at={[0, 0, 0]} size={[0.03, 0.62, 0.5]} r={0.01} mat={clay("#FFFFFF")} /><RBox at={[-0.01, 0, 0]} size={[0.03, 0.5, 0.38]} r={0.008} mat={clay(z < 0 ? "#8FC7E0" : "#F2C25E")} /></group>)}</group> : null}
        <group position={at} rotation={[0, yaw, 0]}><RBox at={[0, 0.36, -0.05]} size={[0.62, 0.16, 0.62]} r={0.06} mat={clay("#5F93B5")} /><RBox at={[0, 0.72, -0.33]} size={[0.62, 0.72, 0.14]} r={0.06} mat={clay("#5F93B5")} />{[-1, 1].map((q) => <RBox key={q} at={[q * 0.35, 0.58, -0.02]} size={[0.11, 0.09, 0.56]} r={0.035} mat={clay("#4F7F9E")} />)}<RBox at={[0, 0.15, -0.05]} size={[0.5, 0.3, 0.5]} r={0.03} mat={clay("#6B7F92")} /></group>
        <People t={t} at={at} yaw={yaw} look={{ top: "#BFE3D6", legs: "#BFE3D6", hair: "#6B3A2E", style: "bald", logo: false }} pose={pose} aim={scr} hs={0.7} onHead={<Bandage />} />
        {/* the thin wires to the recorder */}
        <Tube name="fr-wi1b" pts={[[-0.72, 1.4, 0.06], [-0.84, 1.66, -0.1], [-1.04, 1.58, -0.6], [-1.02, 1.35, -1.1]]} r={0.009} mat={clay(ALARM)} /><Tube name="fr-wi2b" pts={[[-0.76, 1.33, 0.05], [-0.94, 1.58, -0.1], [-1.16, 1.5, -0.6], [-1.14, 1.35, -1.1]]} r={0.009} mat={clay("#5B8DBE")} />
        <group position={[-0.92, 1.12, -1.22]} rotation={[0, 0.12, 0]}><RBox at={[0, 0, 0]} size={[0.9, 0.62, 0.3]} r={0.04} mat={clay("#F2F5F7")} /><RBox at={[0, 0.03, 0.15]} size={[0.78, 0.46, 0.02]} r={0.01} mat={clay("#1B2B4A", { emissive: "#1B2740", glow: 0.5 })} />{[0, 1, 2].map((r) => <Tube key={r} name={`fr-eeg${r}`} pts={Array.from({ length: 26 }, (_, i) => [-0.35 + i * 0.028, 0.15 - 0.125 * r + 0.04 * Math.sin(i * 1.9 + r) * (0.4 + 0.6 * random(`ee${r}${i}`)), 0.168] as V3)} r={0.006} to={rec * (((t * 0.6) % 1) * 0.4 + 0.6)} mat={clay(["#EC5A92", "#7FD0E8", "#FFE08A"][r], { emissive: ["#EC5A92", "#7FD0E8", "#FFE08A"][r], glow: 0.9 })} shadow={false} />)}<RBox at={[0, -0.7, 0]} size={[0.6, 0.8, 0.34]} r={0.03} mat={clay("#B9C6CE")} /></group>
        {/* the doctor writes it down */}
        {over ? null : <People t={t} seed={2} at={nat} yaw={0.75} look={{ top: "#FFFFFF", sleeve: "#FFFFFF", legs: "#4A5578", hair: "#2C2430", style: "bun", logo: false, skin: "#EDB98F" }} pose={{ arms: [{ to: [-0.1, 1.12, 0.3], pole: [-1, -0.6, 0] }, { to: [0.12 + 0.02 * Math.sin(t * 13), 1.2 + 0.012 * Math.sin(t * 17), 0.34], pole: [1, -0.6, 0] }], face: { smile: 0.4, brow: 0.3 } }} aim={rec > 0.5 && t % 2.4 > 1.2 ? [-1.35, 1.1, -0.2] : [-0.9, 1.2, -1.0]} hs={0.6} onTorso={<><CoatFront shirt="#7FC7B4" /><Skirt c="#FFFFFF" /></>} onHead={<Glasses />} hands={[{ i: 0, dir: [0.5, 0.2, 0.7], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [-0.4, 0.2, 0.7], up: [0, 1, 0.2], pose: "fist" }]}><RBox at={[0.02, 1.15, 0.37]} size={[0.3, 0.38, 0.02]} r={0.01} rot={[-0.9, 0, 0]} mat={clay("#C98F55")} /><RBox at={[0.02, 1.162, 0.366]} size={[0.26, 0.33, 0.012]} r={0.004} rot={[-0.9, 0, 0]} mat={clay("#FFFFFF")} /></People>}
        {/* the screen with the face */}
        <Seg a={[0.95, 0, 0.15]} b={[0.95, 0.85, 0.15]} r={0.035} mat={metal()} /><RBox at={[0.95, 0.02, 0.15]} size={[0.5, 0.05, 0.5]} r={0.02} mat={metal()} /><ScaredPic at={scr} yaw={over ? -1.2 : -0.72} s={0.98} on={cut ? on : Math.min(1, seen)} calm={!cut} />
        {over ? <pointLight position={[0.3, 1.5, 0.7]} color="#FFEBC0" intensity={1.2} distance={2} /> : null}
      </Studio><Grade />
      <Tag x={540} y={236} on={pop(t, T.pats - 0.05)} size={52}>հիվանդների փոքր խումբ</Tag>
      <Tag x={770} y={1050} on={pop(t, T.pats + 0.5)} size={34}>նկարազարդում</Tag>
    </>
  );
};
// the time ruler: 0 to 200 ms, to scale; the messenger rides along it in slow motion
const RX = (ms: number) => -1.62 + (3.24 * ms) / 200;
const Ruler: React.FC<ShotP> = ({ t, T }) => {
  const hit = T.tenth + 0.55, go = T.starts - 0.05, ms = t < hit ? (74 * clamp01((t - go) / (hit - go))) : 74, al = t > hit ? Math.min(1, pop(t, hit)) : 0, vis = pop(t, T.visual - 0.05), b = ms;
  const cam = shotAt(t, [{ at: 0, c: [-1.0, 0.86, 0.1], h: 1.9, yaw: 0.36, pitch: 0.12, fov: 36 }, { at: go, dur: 1.9, c: [-0.42, 1.0, 0.0], h: 2.35, yaw: 0.06, pitch: 0.12 }, { at: hit - 0.1, dur: 0.4, c: [-0.42, 1.2, 0], h: 2.5, yaw: 0.0, pitch: 0.08 }, { at: T.visual - 0.7, dur: 1.4, c: [0.08, 1.14, 0], h: 3.7, yaw: -0.06, pitch: 0.12 }]);
  const A = screenOf([RX(74), 2.6, 0], cam), O = screenOf([RX(158), 2.12, 0], cam);
  return (
    <>
      <Lab view={cam} at={[0, 0.8, 0]} area={2.6}>
        <RBox at={[0, -0.04, 0.2]} size={[4.6, 0.24, 1.7]} r={0.03} mat={clay("#E8F0F4")} />
        <group position={[0, 0.24, 0]}>
        {[-1.5, 1.5].map((x) => <RBox key={x} at={[x, -0.09, 0.1]} size={[0.12, 0.24, 0.8]} r={0.02} mat={clay("#B07A4C")} />)}<RBox at={[0, 0.02, 0.55]} size={[3.7, 0.34, 0.12]} r={0.03} mat={clay("#FFF6E2")} /><RBox at={[0, 0.2, 0.1]} size={[3.7, 0.05, 1.0]} r={0.02} mat={clay(WOOD)} /><RBox at={[(RX(0) + RX(b)) / 2, 0.232, 0.42]} size={[Math.max(0.02, RX(b) - RX(0)), 0.03, 0.16]} r={0.01} mat={gloss(SIG, { emissive: SIG, glow: 0.4 })} />
        {Array.from({ length: 21 }, (_, i) => <RBox key={i} at={[RX(i * 10), i % 5 ? 0.135 : 0.115, 0.612]} size={[0.014, i % 5 ? 0.07 : 0.11, 0.01]} r={0.003} mat={clay("#2E2933")} shadow={false} />)}
        {[0, 50, 100, 150, 200].map((v) => <Words key={v} at={[RX(v) + (v === 0 ? 0.05 : v === 200 ? -0.08 : 0), -0.02, 0.615]} h={0.2}>{v === 200 ? "200 մվ" : String(v)}</Words>)}
        <ScaredPic at={[RX(0) + 0.2, 0.9, -0.25]} yaw={0.3} s={0.66} on={1} /><Seg a={[RX(0) + 0.2, 0.2, -0.3]} b={[RX(0) + 0.2, 0.6, -0.3]} r={0.02} mat={metal()} />
        <Courier at={[RX(b) - 0.02, 0.24, 0.42]} s={0.56} t={t} go={t > go && t < hit ? 1 : 0.1} card={0} />
        <Almond at={[RX(74), 0.22, -0.1]} s={0.95 * Math.min(1, pop(t, T.almE + 1.7))} t={t} alarm={al} look={[-0.9 * (1 - al), -0.7 * (1 - al)]} /><RBox at={[RX(74), 0.232, 0.44]} size={[0.026, 0.034, 0.3]} r={0.006} mat={gloss(ALARM, { emissive: ALARM, glow: 0.4 })} />
        {al > 0.1 ? <Rings at={[RX(74), 1.6, -0.5]} t={t} t0={hit} R={1.6} n={3} up /> : null}
        {vis > 0.02 ? <group><Office at={[RX(158), 0.22, -0.15]} s={0.52 * Math.min(1, vis)} />{Array.from({ length: 5 }, (_, i) => <RBox key={i} at={[RX(140 + i * 9), 0.24, 0.42]} size={[0.08, 0.03, 0.12]} r={0.01} mat={clay(CALM)} />)}</group> : null}
        </group>
      </Lab>
      <Tag x={540} y={236} on={lab(t, T.starts - 0.1, hit - 0.25)} size={44}>վախի հետ կապված արձագանք</Tag>
      <Tag x={540} y={236} on={pop(t, hit)} size={62} bg="#FFD43B">մոտ 74 միլիվայրկյան</Tag>
      <Tag x={Math.max(330, A.x + 10)} y={Math.max(338, A.y - 10)} on={pop(t, hit + 0.1)} size={42} bg={ALARM_L}>նշաձև մարմին</Tag>
      <Tag x={Math.min(745, O.x + 20)} y={O.y - 14} on={vis} size={36} bg={CALM_L}>տեսողական կեղև՝<br />ավելի ուշ</Tag>
      <Note on={pop(t, T.visual + 0.9)} x={540} y={1070}>դեմքերի փորձ է, ոչ թե խալաթի</Note>
    </>
  );
};

// ================================================================ why: two prices
type LionP = { at?: V3; yaw?: number; s?: number; t: number; lick?: number; roar?: number; lids?: number; only?: boolean; gaze?: number };
const maneGeo = () => build("fr-mane", () => { const o: Part[] = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2 + r * 0.2, R = r ? 0.2 : 0.265; o.push({ g: sp(), c: r ? "#C9782F" : i % 2 ? "#9A4F20" : "#AC5C26", at: [Math.cos(a) * R, 0.01 + Math.sin(a) * R * 1.05, r ? 0.03 : -0.05], s: [0.105, 0.105, 0.095] }); } o.push({ g: sp(), c: "#9A4F20", at: [0, -0.2, -0.05], s: [0.2, 0.2, 0.14] }, { g: sp(), c: "#9A4F20", at: [0, 0, -0.14], s: [0.27, 0.28, 0.15] }); return o; });
const Lion: React.FC<LionP> = ({ at = [0, 0, 0], yaw = 0, s = 1, t, lick = 0, roar = 0, lids = 0.25, only, gaze = 0 }) => {
  const f = clay("#EDB661", { rough: 0.9 }), l = clay("#FFF0D2", { rough: 0.9 }), ink = gloss("#2B2530"), u = Math.sin(t * 4.2);
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
      {only ? null : <><Ball at={[0, 0.42, -0.12]} r={[0.23, 0.36, 0.26]} rot={[-0.2, 0, 0]} mat={f} /><Ball at={[0, 0.58, 0.05]} r={[0.17, 0.22, 0.14]} mat={clay("#AC5C26", { rough: 0.9 })} />{[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.2, 0.2, -0.08]} r={[0.13, 0.19, 0.23]} mat={f} /><Ball at={[q * 0.24, 0.05, 0.14]} r={[0.08, 0.055, 0.13]} mat={f} /><Seg a={[q * 0.12, 0.5, 0.1]} b={[q * 0.11, 0.08, 0.2]} r={0.078} r2={0.066} mat={f} /><Ball at={[q * 0.11, 0.055, 0.25]} r={[0.085, 0.056, 0.105]} mat={f} />{[-0.028, 0.028].map((x) => <Seg key={x} a={[q * 0.11 + x, 0.045, 0.35]} b={[q * 0.11 + x, 0.08, 0.335]} r={0.006} mat={clay("#A8702E")} shadow={false} />)}</group>)}
        <Tube name="fr-ltail" pts={[[0.1, 0.12, -0.3], [0.4, 0.08, -0.25], [0.56, 0.2, -0.1], [0.54, 0.42, 0.0]]} r={0.032} mat={f} /><Ball at={[0.54, 0.48, 0.0]} r={[0.06, 0.09, 0.06]} mat={clay("#9A4F20")} /></>}
      <group position={[0, 0.98, 0.08]} rotation={[0.04 * u * lick - 0.1 * roar, 0.1 * Math.sin(t * 1.3), 0.06 * Math.sin(t * 1.9)]}>
        <Built g={maneGeo()} mat={painted(0.95)} /><Ball at={[0, 0.02, 0.09]} r={[0.2, 0.19, 0.16]} mat={f} />
        {[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.17, 0.21, 0.04]} r={[0.06, 0.06, 0.035]} mat={f} /><Ball at={[q * 0.17, 0.205, 0.065]} r={[0.036, 0.036, 0.02]} mat={clay("#B9743A")} /><Ball at={[q * 0.052, -0.06, 0.215]} r={[0.072, 0.056, 0.06]} mat={l} />
          <Ball at={[q * 0.085, 0.07, 0.212]} r={[0.05, 0.052, 0.03]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[q * 0.085 + 0.012 * gaze, 0.066, 0.232]} r={[0.027, 0.03, 0.016]} mat={gloss("#D98A1C")} shadow={false} /><Ball at={[q * 0.085 + 0.012 * gaze, 0.066, 0.243]} r={[0.014, 0.02, 0.009]} mat={ink} shadow={false} /><Ball at={[q * 0.085 + 0.012, 0.08, 0.248]} r={0.0065} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} />
          <Ball at={[q * 0.085, 0.125 - 0.055 * lids, 0.212]} r={[0.058, 0.04, 0.042]} mat={f} shadow={false} /><Seg a={[q * 0.03, 0.128 - 0.03 * lids, 0.236]} b={[q * 0.14, 0.155 - 0.02 * lids, 0.2]} r={0.012} mat={clay("#9A4F20")} shadow={false} /></group>)}
        <Ball at={[0, -0.014, 0.268]} r={[0.043, 0.028, 0.024]} mat={gloss("#8A4A48")} /><Ball at={[0, -0.12, 0.17]} r={[0.075, 0.04 + 0.03 * roar, 0.06]} mat={l} />
        {roar > 0.1 ? <Ball at={[0, -0.105, 0.236]} r={[0.055, 0.05 * roar, 0.02]} mat={gloss("#7A2230")} shadow={false} /> : null}
        {lick > 0.1 ? <Ball at={[0.055 * u, -0.045 + 0.018 * Math.cos(t * 8.4), 0.278]} r={[0.036, 0.024, 0.014]} rot={[0, 0, 0.5 * u]} mat={gloss("#EF6F86")} shadow={false} /> : <Tube name="fr-lm" pts={[[-0.055, -0.088, 0.262], [-0.02, -0.1, 0.27], [0, -0.075, 0.275], [0.02, -0.1, 0.27], [0.055, -0.088, 0.262]]} r={0.007} mat={ink} shadow={false} />}
      </group>
    </group>
  );
};
// the brain itself is the builder of its city: a drawing with two roads
const planMat = () => canvasMat("fr-plan", 1100, 780, (g) => {
  g.fillStyle = "#2E5FB0"; g.fillRect(0, 0, 1100, 780); g.strokeStyle = "#5C88CF"; g.lineWidth = 2; for (let x = 0; x < 1100; x += 44) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 780); g.stroke(); } for (let y = 0; y < 780; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(1100, y); g.stroke(); }
  g.strokeStyle = "#FFFFFF"; g.lineWidth = 7; g.lineJoin = "round"; g.lineCap = "round"; g.strokeRect(24, 24, 1052, 732);
  const line = (p: number[][]) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  // station, siren, office
  line([[90, 640], [90, 540], [150, 540], [150, 490], [180, 450], [210, 490], [210, 540], [270, 540], [270, 640], [90, 640]]); g.beginPath(); g.arc(180, 512, 13, 0, 7); g.stroke(); line([[160, 640], [160, 600], [200, 600], [200, 640]]);
  g.beginPath(); g.ellipse(900, 520, 46, 62, 0, 0, 7); g.stroke(); line([[872, 580], [858, 650], [942, 650], [928, 580]]); g.beginPath(); g.arc(900, 448, 12, 0, 7); g.stroke(); for (const r of [36, 58]) for (const s of [0, Math.PI]) { g.beginPath(); g.arc(900 + (s ? -40 : 40), 515, r, s - 0.6, s + 0.6); g.stroke(); }
  line([[800, 250], [800, 90], [960, 90], [960, 250], [800, 250]]); for (const x of [830, 896]) for (const y of [118, 180]) g.strokeRect(x, y, 34, 38); g.beginPath(); g.arc(1010, 110, 30, 0, 7); g.stroke(); line([[1031, 132], [1054, 158]]);
  g.fillStyle = "#FFFFFF"; g.font = "800 40px NotoArm"; g.textAlign = "center"; g.lineWidth = 3; for (let i = 0; i < 9; i++) line([[330 + i * 28, 716], [330 + i * 28, i % 4 ? 726 : 736]]); line([[330, 716], [554, 716]]);
});
const HardHat: React.FC = () => <group position={[0, 0.36, 0.02]} rotation={[-0.12, 0, 0.12]}><mesh geometry={once("fr-hat", () => new THREE.SphereGeometry(0.23, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2))} material={gloss(SIG)} castShadow scale={[1, 0.85, 1.1]} /><mesh material={gloss(SIG)} castShadow scale={[1, 1, 1.14]} position={[0, 0, 0.02]}><cylinderGeometry args={[0.265, 0.27, 0.025, 40]} /></mesh>{[-0.07, 0.07].map((x) => <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1.1, 0.87, 1]} material={gloss("#F2B200")}><torusGeometry args={[0.232, 0.012, 8, 30, Math.PI]} /></mesh>)}</group>;
const studGeo = () => build("fr-stud", () => {
  const o: Part[] = [{ g: BX(12, 5.4, 0.1), c: "#3F4C94", at: [0, 2.6, -1.7] }, { g: BX(12, 1.0, 0.05), c: "#2F3A78", at: [0, 0.5, -1.64] }, { g: BX(12, 0.05, 0.08), c: "#6E7CC4", at: [0, 1.02, -1.62] }, { g: BX(12, 0.1, 16.3), c: "#7A5A5C", at: [0, -0.05, 5.85] }];
  for (let i = 0; i < 12; i++) o.push({ g: BX(12, 0.004, 0.014), c: "#624648", at: [0, 0.002, -1.4 + 0.4 * i] });
  // the easel of the drawing, paper rolls in a basket, a stool with a model house
  for (const x of [-0.2, 1.4]) o.push(limb([x, 0, -0.6], [x + (x > 0 ? -0.12 : 0.12), 2.45, -0.95], 0.035, 0.03, "#B9835A")); o.push({ g: BX(2.0, 0.06, 0.16, 0.015), c: "#C99160", at: [0.6, 0.78, -0.62] });
  o.push({ g: CY(0.2, 0.42, 26, 0.23), c: "#C98F5E", at: [-1.75, 0.21, -1.0] }); for (let i = 0; i < 5; i++) o.push({ g: CY(0.045, 0.75, 16), c: ["#FFFFFF", "#9CC4EE", "#F7E9C8"][i % 3], at: [-1.75 + 0.09 * (i - 2), 0.62 + 0.05 * (i % 2), -1.0 + 0.06 * (i % 3 - 1)], rot: [0.1 * (i % 2), 0, -0.12 * (i - 2)] });
  return o;
});
const Planner: React.FC<ShotP> = ({ t, T }) => {
  const p0 = T.why.start + 0.1, sh = smooth((t - p0 - 0.35) / 0.6), lo = smooth((t - p0 - 0.8) / 1.6), hmm = t > T.maybe - 0.2, cam = shotAt(t, [{ at: 0, c: [0.16, 1.28, 0], h: 2.6, yaw: 0.26, pitch: 0.05, fov: 36 }, { at: T.why.start, dur: 3.8, c: [0.14, 1.3, 0], h: 2.24, yaw: -0.1, pitch: 0.05 }]);
  const B: V3 = [0.6, 1.5, -0.68], P = (x: number, y: number): V3 => [((x - 550) / 1100) * 2.0, -((y - 390) / 780) * 1.42, 0.03], tip = t < p0 + 0.95 ? curveAt([P(290, 590), P(560, 610), P(830, 580)], sh) : curveAt([P(180, 420), P(180, 220), P(420, 160), P(560, 330), P(700, 220), P(790, 170)], lo), D: V3 = [-0.72, 0, 0.12];
  const ts = Math.sin(-0.14), tc = Math.cos(-0.14), TP = tip.toArray() as V3, tw: V3 = [B[0] + TP[0], B[1] + TP[1] * tc - TP[2] * ts, B[2] + TP[1] * ts + TP[2] * tc + 0.03], hd: V3 = [D[0] + 0.6 * Math.cos(0.35) + 0.2 * Math.sin(0.35), 1.22 + 0.02 * Math.abs(Math.sin(t * 5)), D[2] - 0.6 * Math.sin(0.35) + 0.2 * Math.cos(0.35)], near = mix3(hd, tw, 0.9);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg="#3F4C94" light={1.8} ambient={0.66} shade={0.8} keyDir={[-2.8, 4.6, 5]} keyColor="#FFEBD0"><Built g={studGeo()} mat={painted(0.8)} />
        <group position={[-1.12, 2.05, -1.62]}><mesh material={nightPane()}><planeGeometry args={[0.96, 1.25]} /></mesh>{[-0.5, 0.5].map((x) => <RBox key={x} at={[x, 0, 0.02]} size={[0.07, 1.38, 0.07]} r={0.012} mat={clay("#E9ECFB")} />)}{[-0.65, 0, 0.65].map((y) => <RBox key={y} at={[0, y, 0.02]} size={[1.06, y ? 0.07 : 0.04, 0.07]} r={0.012} mat={clay("#E9ECFB")} />)}</group>
        <group position={B} rotation={[-0.14, 0, 0]}><RBox at={[0, 0, -0.03]} size={[2.08, 1.5, 0.05]} r={0.015} mat={clay("#F2E9DA")} /><mesh material={planMat()} position={[0, 0, 0.0]}><planeGeometry args={[2.0, 1.42]} /></mesh>
        <Tube name="fr-plo" pts={[P(180, 420), P(180, 220), P(420, 160), P(560, 330), P(700, 220), P(790, 170)]} r={0.024} to={lo} mat={clay("#6FF0DA", { emissive: "#2FD0B4", glow: 0.6 })} />{[0, 1, 2, 3].map((i) => sh * 4 > i ? <Tube key={i} name="fr-psh" pts={[P(290, 590), P(560, 610), P(830, 580)]} r={0.028} from={i / 4 + 0.03} to={(i + 0.72) / 4} mat={clay("#FF8FB6", { emissive: ALARM, glow: 0.7 })} /> : null)}</group>
        <group position={[...D]}><Lathe at={[0, 0, 0]} name="fr-pstool" pts={[[0, 0], [0.3, 0], [0.3, 0.03], [0.1, 0.07], [0.07, 0.3], [0.1, 0.42], [0.34, 0.45], [0.34, 0.5], [0, 0.5]]} mat={clay("#C99160")} />
          <BrainToy at={[0, 0.5, 0]} yaw={hmm ? 0.12 : 0.35} scale={1.0} pose={{ hop: 0.02 * Math.abs(Math.sin(t * 5)), arms: hmm ? [[-0.42, -0.06, 0.24], [0.27, 0.4 + 0.02 * Math.sin(t * 16), 0.2]] : [[-0.44, -0.12, 0.2], [0.6, 0.2, 0.2]], face: hmm ? { look: [0.9, 1.4], smile: -0.2, brow: 0.8, worry: 0.6 } : { look: [1.4, 0.8], smile: 0.8, brow: 0.4 } }}><HardHat /></BrainToy></group>
        {!hmm ? <><Seg a={hd} b={near} r={0.026} mat={gloss(SIG)} /><Seg a={near} b={tw} r={0.026} r2={0.006} mat={clay("#F3D9B4")} /></> : null}
        <QMark at={[-0.66, 2.0 + 0.04 * Math.sin(t * 3), 0.2]} s={0.42 * pop(t, T.why.start + 0.25)} rot={[0, 0.3 * Math.sin(t * 2), -0.1]} c="#FFC91F" />
        <pointLight position={[-0.4, 2.2, 1.2]} color="#FFDCA8" intensity={2.6} distance={4} />
      </Studio><Grade night={0.4} from={30} />
      <Tag x={540} y={236} on={pop(t, T.maybe - 0.05)} size={52}>հնարավոր բացատրություն</Tag>
    </>
  );
};
// two mistakes at one till: a short receipt and one without an end (no figures: the source gives none)
const shopGeo = () => build("fr-shop", () => {
  const o: Part[] = [{ g: BX(12, 5.4, 0.1), c: "#F3D9B4", at: [0, 2.6, -1.9] }, { g: BX(12, 0.1, 16.5), c: "#C98F7A", at: [0, -0.05, 5.75] }]; for (let i = 0; i < 24; i++) for (let j = 0; j < 14; j++) if ((i + j) % 2) o.push({ g: BX(0.5, 0.004, 0.5), c: "#E8B9A2", at: [-6 + 0.5 * i, 0.002, -1.6 + 0.5 * j] });
  const C = ["#EC5A92", "#1E9C8C", "#FFC91F", "#5B8DBE", "#8A6FC2", "#E8663C", "#7FB069"];
  for (let r = 0; r < 4; r++) { o.push({ g: BX(4.6, 0.05, 0.36, 0.01), c: "#A9704A", at: [0, 0.75 + 0.55 * r, -1.66] }); let x = -2.2; for (let i = 0; x < 2.2; i++) { const w = 0.13 + 0.1 * random(`sw${r}${i}`), h = 0.2 + 0.2 * random(`sh${r}${i}`), c = C[Math.floor(random(`sc${r}${i}`) * 7)]; o.push(random(`sk${r}${i}`) > 0.55 ? { g: CY(0.07, 0.28, 18), c, at: [x + 0.08, 0.915 + 0.55 * r, -1.62] } : { g: BX(Math.round(w * 50) / 50, Math.round(h * 50) / 50, 0.2, 0.012), c, at: [x + w / 2, 0.775 + h / 2 + 0.55 * r, -1.62] }); if (random(`sk${r}${i}`) > 0.55) o.push({ g: CY(0.055, 0.05, 16), c: "#FFFFFF", at: [x + 0.08, 1.075 + 0.55 * r, -1.62] }); x += Math.max(w, 0.16) + 0.03; } }
  for (const x of [-2.33, 2.33]) o.push({ g: BX(0.07, 2.9, 0.4, 0.01), c: "#8F5A3A", at: [x, 1.45, -1.66] });
  o.push({ g: BX(3.6, 0.09, 0.95, 0.03), c: "#FFFFFF", at: [0, 0.98, 0] }, { g: BX(3.4, 0.94, 0.8, 0.02), c: "#1E9C8C", at: [0, 0.47, 0] }); for (let i = 0; i < 9; i++) o.push({ g: BX(0.05, 0.86, 0.02), c: "#17806F", at: [-1.5 + 0.375 * i, 0.47, 0.405] });
  // the till
  o.push({ g: BX(0.56, 0.3, 0.44, 0.04), c: "#C7354A", at: [0, 1.17, -0.06] }, { g: BX(0.5, 0.05, 0.22, 0.01), c: "#F4E8D8", at: [0, 1.31, 0.05], rot: [0.5, 0, 0] }, { g: BX(0.3, 0.1, 0.05, 0.012), c: "#CFF5D8", at: [0, 1.15, 0.155] }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) o.push({ g: CY(0.028, 0.03, 14), c: "#3B3642", at: [-0.15 + 0.1 * i, 1.345 - 0.045 * j, 0.03 + 0.085 * j], rot: [0.5, 0, 0] });
  return o;
});
// a strip of paper along a path in the plane x = const, w wide
const strip = (name: string, pts: [number, number][], w: number) => once(`fr-str|${name}`, () => { const N = 120, c = new THREE.CatmullRomCurve3(pts.map(([y, z]) => new THREE.Vector3(0, y, z)), false, "centripetal"), pos: number[] = [], nor: number[] = [], idx: number[] = []; for (let i = 0; i <= N; i++) { const p = c.getPointAt(i / N), d = c.getTangentAt(i / N), n = new THREE.Vector3(1, 0, 0).cross(d).multiplyScalar(-1); for (const q of [-1, 1]) { pos.push((q * w) / 2, p.y, p.z); nor.push(n.x, n.y, n.z); } if (i < N) { const a = 2 * i; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return { g, c }; });
const Receipt: React.FC<{ name: string; x: number; pts: [number, number][]; w: number; to: number; lines: number }> = ({ name, x, pts, w, to, lines }) => {
  const S = strip(name, pts, w), g = React.useMemo(() => { const q = new THREE.BufferGeometry(); q.index = S.g.index; q.attributes = S.g.attributes; return q; }, [S]), n = Math.round(120 * clamp01(to)); g.setDrawRange(0, n * 6);
  return n < 1 ? null : <group position={[x, 0, 0]}><mesh geometry={g} material={clay("#FFFFFF", { rough: 0.7, side: THREE.DoubleSide })} castShadow receiveShadow frustumCulled={false} />{Array.from({ length: lines }, (_, i) => { const u = (i + 0.6) / lines; if (u > to - 0.01) return null; const p = S.c.getPointAt(u), d = S.c.getTangentAt(u), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), d.clone().multiplyScalar(-1), new THREE.Vector3(1, 0, 0).cross(d).multiplyScalar(-1))); return <group key={i} position={p} quaternion={q}><RBox at={[-0.07 * w * 3, 0, 0.004]} size={[w * 0.42, 0.022, 0.006]} r={0.002} mat={clay("#8E8794")} shadow={false} /><mesh position={[w * 0.28, 0, 0.006]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#F2B200")}><cylinderGeometry args={[0.034, 0.034, 0.01, 18]} /></mesh></group>; })}</group>;
};
const Till: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.cost - 0.5, a = clamp01((t - t0 - 0.15) / 0.35), b = clamp01((t - T.price + 0.3) / 1.35), cam = shotAt(t, [{ at: 0, c: [-0.05, 1.32, 0], h: 2.9, yaw: 0.22, pitch: 0.1, fov: 38 }, { at: t0, dur: 1.1, c: [0, 1.3, 0], h: 2.8, yaw: 0.06, pitch: 0.12 }, { at: T.price - 0.1, dur: 1.2, c: [0.12, 1.08, 0.4], h: 3.1, yaw: -0.12, pitch: 0.2 }]);
  const g = screenOf([-0.98, 2.42, 0], cam), l = screenOf([1.05, 2.34, 0], cam), ink = 0.012 * Math.sin(t * 40);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0.4]} area={2.9} floor={false} bg="#F3D9B4" ambient={0.76} shade={0.8} keyDir={[-2.8, 5.4, 5]}><Built g={shopGeo()} mat={painted(0.75)} />
        <People t={t} at={[0, 0.1, -0.55]} look={{ top: "#5B8DBE", legs: "#3E465E", hair: "#B5562E", style: "bun", logo: false }} pose={{ arms: [{ to: [-0.2, 1.2, 0.36], pole: [-1, -0.6, 0] }, { to: [0.2, 1.2, 0.36], pole: [1, -0.6, 0] }], face: b > 0.2 ? { open: 0.45, brow: 1, worry: 0.5 } : { smile: 0.7, brow: 0.4 } }} aim={b > 0.05 ? [0.75, 0.9 - 0.7 * b, 0.8] : [-0.9, 1.6, 0.1]} hs={0.6} onTorso={<><RBox at={[0, 0.16, 0.115]} size={[0.24, 0.42, 0.03]} r={0.012} mat={clay("#FFFFFF")} />{[-1, 1].map((q) => <Seg key={q} a={[q * 0.1, 0.36, 0.125]} b={[q * 0.075, 0.51, 0.07]} r={0.012} mat={clay("#FFFFFF")} />)}</>} hands={[{ i: 0, dir: [0.1, -0.1, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [-0.1, -0.1, 1], up: [0, 1, 0], pose: "open" }]} />
        {/* the gown on a stand */}
        <Seg a={[-0.98, 1.02, -0.1]} b={[-0.98, 2.2, -0.12]} r={0.02} mat={metal("#D9A93F")} /><mesh position={[-0.98, 1.04, -0.08]} material={metal("#D9A93F")} castShadow><cylinderGeometry args={[0.2, 0.22, 0.035, 36]} /></mesh><Gown at={[-0.98, 0.93, -0.05]} k={1} t={t} s={0.74} stick={false} yaw={0.12} />
        <group position={[0, ink * (a < 1 && a > 0 ? 1 : 0), 0]}><Receipt name="small" x={-0.42} pts={[[1.2, 0.12], [1.13, 0.24], [1.045, 0.3], [1.04, 0.46]]} w={0.2} to={a} lines={1} /></group>
        {/* the lion */}
        <Lion at={[1.08, 1.02, -0.12]} s={0.95} t={t} lick={1} lids={0.3} yaw={-0.28} gaze={-0.6} />
        <Receipt name="long" x={0.46} pts={[[1.22, 0.14], [1.15, 0.3], [1.04, 0.42], [1.02, 0.52], [0.7, 0.58], [0.2, 0.6], [0.05, 0.72], [0.2, 0.95], [0.32, 1.12], [0.14, 1.26], [0.03, 1.3], [0.2, 1.48], [0.24, 1.64], [0.03, 1.78], [0.02, 2.6], [0.02, 4.4]]} w={0.3} to={b} lines={22} />
      </Studio><Grade from={70} />
      <Tag x={540} y={236} on={1} size={52}>հնարավոր բացատրություն</Tag>
      <Tag x={Math.max(265, g.x)} y={Math.max(345, g.y)} on={pop(t, T.cost + 0.05)} size={42}>իզուր վախեցա</Tag><Tag x={Math.min(800, l.x)} y={Math.max(345, l.y)} on={pop(t, T.price)} size={42} bg={ALARM_L}>չնկատեցի</Tag>
    </>
  );
};

// ================================================================ two ancestors and a rustle
const CARE: ToyLook = { top: "#C98A4B", sleeve: PAPER.skin, legs: PAPER.skin, shoes: "#EDB98F", hair: "#33241E", style: "bob", logo: false }, BOLD: ToyLook = { top: "#8E8178", sleeve: PAPER.skin, legs: PAPER.skin, shoes: "#EDB98F", hair: "#C9662F", style: "curly", logo: false };
const Fur: React.FC<{ c: string; d: string }> = ({ c, d }) => <><Lathe at={[0, -0.24, 0]} name="fr-fur" pts={[[0.215, 0], [0.225, 0.03], [0.2, 0.16], [0.175, 0.27], [0.17, 0.32]]} mat={clay(c, { rough: 1, side: THREE.DoubleSide })} />{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <Ball key={i} at={[Math.cos(a) * 0.212, -0.25 - 0.02 * (i % 2), Math.sin(a) * 0.212]} r={[0.058, 0.055, 0.058]} mat={clay(c, { rough: 1 })} />; })}{[[-0.08, 0.32], [0.09, 0.22], [-0.05, 0.12], [0.1, 0.4], [0.02, -0.08], [-0.12, -0.12]].map(([x, y], i) => <Ball key={i} at={[x, y, y < 0 ? 0.185 : 0.125]} r={[0.03, 0.022, 0.012]} mat={clay(d, { rough: 1 })} shadow={false} />)}<Seg a={[-0.19, 0.03, 0.09]} b={[0.19, 0.03, 0.09]} r={0.016} mat={clay("#6B4A32")} /></>;
const Careful: React.FC<Omit<PeopleP, "look">> = (p) => <People {...p} look={CARE} onTorso={<Fur c="#C98A4B" d="#7A4E28" />} />;
const Curious: React.FC<Omit<PeopleP, "look">> = (p) => <People {...p} look={BOLD} onTorso={<Fur c="#8E8178" d="#5A4F49" />} onHead={<group position={[0.02, 0.245, 0.06]} rotation={[0, 0.2, 0.25]}><Seg a={[-0.11, 0, 0]} b={[0.11, 0, 0]} r={0.018} mat={clay("#FFF9EC")} />{[-1, 1].map((q) => <React.Fragment key={q}><Ball at={[q * 0.12, 0.018, 0]} r={0.026} mat={clay("#FFF9EC")} /><Ball at={[q * 0.12, -0.018, 0]} r={0.026} mat={clay("#FFF9EC")} /></React.Fragment>)}</group>} />;
const bushGeo = () => build("fr-bush", () => Array.from({ length: 30 }, (_, i): Part => { const a = random(`ba${i}`) * Math.PI * 2, q = Math.sqrt(random(`br${i}`)), y = 0.18 + 0.62 * random(`by${i}`), R = 0.52 * Math.sqrt(1 - Math.pow(y / 1.05, 2)), r = 0.17 + 0.09 * random(`bs${i}`); return { g: sp(), c: ["#4F8F45", "#5FA04A", "#6FAE52", "#44803D"][i % 4], at: [Math.cos(a) * q * R, y, Math.sin(a) * q * R * 0.75], s: [r, r * 0.95, r] }; }));
const Bush: React.FC<{ at: V3; shake?: number; t: number; s?: number }> = ({ at, shake = 0, t, s = 1 }) => <group position={[at[0] + 0.02 * shake * Math.sin(t * 41), at[1], at[2]]} rotation={[0, 0, 0.05 * shake * Math.sin(t * 34)]} scale={s}><Built g={bushGeo()} mat={painted(0.95)} />{shake > 0.1 ? Array.from({ length: 7 }, (_, i) => { const u = (t * 1.1 + i / 7) % 1; return <Ball key={i} at={[(random(`lf${i}`) - 0.5) * 1.2 + 0.3 * u * (i % 2 ? 1 : -1), 0.9 + 0.35 * u - 0.7 * u * u, 0.4]} r={[0.05, 0.012, 0.03]} rot={[u * 6, i, u * 4]} mat={clay("#7DB862")} shadow={false} />; }) : null}</group>;
const wildGeo = () => build("fr-wild", () => {
  const o: Part[] = [{ g: BX(40, 0.1, 17.9), c: "#E2BD74", at: [0, -0.05, 5.05] }];
  for (let i = 0; i < 70; i++) { const x = (random(`gx${i}`) - 0.5) * 9, z = -2.6 + 4.8 * random(`gz${i}`); if (z > -0.6 && z < 1.2 && Math.abs(x) < 2.6 && i % 3) continue; for (let k = 0; k < 3; k++) o.push({ g: CY(0.022, 0.26, 5, 0.002), c: ["#C99A45", "#B98A3A", "#D8B45C"][k], at: [x + 0.05 * (k - 1), 0.12, z], rot: [0, 0, -0.28 * (k - 1)] }); }
  for (const [x, z, r] of [[-3.1, -1.6, 0.42], [3.3, -1.9, 0.5], [2.75, -1.5, 0.28]]) o.push({ g: sp(), c: "#A79B92", at: [x, r * 0.5, z], s: [r * 1.2, r * 0.8, r] });
  for (const [x, z, h] of [[-2.7, -3.2, 1.5], [3.6, -3.4, 1.8], [1.4, -3.7, 1.3]]) o.push(limb([x, 0, z], [x, h, z], 0.09, 0.06, "#8A5F3F"), { g: sp(), c: "#7F9F4C", at: [x, h + 0.25, z], s: [0.75, 0.42, 0.6] }, { g: sp(), c: "#8FAF58", at: [x + 0.35, h + 0.1, z + 0.15], s: [0.45, 0.3, 0.4] });
  return o;
});
const Wild: React.FC<StudioProps & { dusk?: boolean }> = ({ dusk, children, ...p }) => (
  <Studio at={[0, 0.8, 0]} area={3.6} floor={false} bg="#F9E2BC" ambient={0.78} shade={0.8} light={2.5} keyDir={[-4, 5, 4]} keyColor={dusk ? "#FFD9A8" : "#FFF0D8"} {...p}>
    <Sky c={dusk ? ["#FFD9A0", "#F7B98A", "#8E8FC4"] : ["#FBE6BE", "#CFE6EE", "#86C3E6"]} /><Ararat at={[1, -0.6, -60]} s={0.24} /><Built g={wildGeo()} mat={painted(0.95)} />{children}
  </Studio>
);
const Spear: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => { const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize(); return <><Seg a={a} b={b} r={0.017} mat={clay("#8A5F3F")} /><mesh position={new THREE.Vector3(...b).addScaledVector(d, 0.09)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)} material={clay("#8E8794", { rough: 0.5 })} castShadow><coneGeometry args={[0.045, 0.2, 5]} /></mesh></>; };
const dashRun = (ph: number): Pick<ToyPose, "hip" | "feet" | "twist"> => { const w = walk(ph, 1.45, 0.06, 0.24); return { hip: (w.hip as number) - 0.03, feet: w.feet, twist: w.twist }; };
const tuftGeo = () => build("fr-tuft", () => Array.from({ length: 9 }, (_, i): Part => ({ g: CY(0.018, 0.62 + 0.06 * (i % 4), 5, 0.002), c: ["#D9AE55", "#C4933C", "#E6C473"][i % 3], at: [0.03 * (i - 4), 0.28, 0.02 * (i % 3 - 1)], rot: [0.12 * (i % 3 - 1), 0, -0.13 * (i - 4)] })));
const Tufts: React.FC<{ at: V3[]; t: number; wind?: number; s?: number }> = ({ at, t, wind = 0, s = 1 }) => <>{at.map((p, i) => <Built key={i} g={tuftGeo()} at={p} rot={[0, i, 0.05 * Math.sin(t * 1.8 + i) + 0.35 * wind + 0.12 * wind * Math.sin(t * 9 + i)]} scale={s * (0.85 + 0.3 * random(`tu${i}`))} mat={painted(0.9)} shadow={false} />)}</>;
const HBONE: React.FC = () => <><Seg a={[-0.11, 0, 0]} b={[0.11, 0, 0]} r={0.02} mat={clay("#FFF9EC")} />{[-1, 1].map((q) => <React.Fragment key={q}><Ball at={[q * 0.122, 0.02, 0]} r={0.029} mat={clay("#FFF9EC")} /><Ball at={[q * 0.122, -0.02, 0]} r={0.029} mat={clay("#FFF9EC")} /></React.Fragment>)}</>;
// two people come over the steppe
const Steppe: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.imagine - 0.12, d = t - t0, z = -2.3 + 0.78 * d, ph = d * 0.92, cam = shotAt(t, [{ at: 0, c: [0.15, 1.12, z + 0.1], h: 2.9, yaw: 0.26, pitch: 0.03, fov: 32 }, { at: t0, dur: 3.2, c: [0.0, 1.16, z + 0.1], h: 2.3, yaw: 0.05, pitch: 0.02 }]);
  const a = walk(ph, 0.85), b = walk(ph + 0.45, 0.85), chat = Math.sin(t * 6);
  return (
    <>
      <Wild view={cam} at={[0, 0.8, z]}>
        <Tufts t={t} at={once("fr-tu1", () => Array.from({ length: 34 }, (_, i) => { const q = i % 2 ? 1 : -1; return [q * (0.95 + 1.5 * random(`t1${i}`)), 0, -3.4 + 5.6 * random(`t2${i}`)] as V3; }))} />
        <Careful t={t} at={[-0.4, 0, z]} yaw={0.05} pose={{ hip: a.hip, feet: a.feet, twist: a.twist, arms: [{ to: [-0.24, 0.98, 0.24], pole: [-1, -0.4, -0.3] }, { to: [0.18, 1.0, 0.28], pole: [1, -0.4, -0.3] }], face: { smile: 0.7, brow: 0.3 } }} aim={[0.4, 1.55, z + 0.2]} hs={0.4} hands={[{ i: 0, dir: [0.6, 0, 0.7], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [-0.6, 0, 0.7], up: [0, 1, 0], pose: "open" }]}>
          <group position={[-0.02, 0.98, 0.36]}><Lathe at={[0, -0.12, 0]} name="fr-bask" pts={[[0, 0], [0.13, 0], [0.18, 0.1], [0.2, 0.19], [0.185, 0.19], [0.16, 0.1], [0, 0.04]]} mat={clay("#A9703C", { rough: 1 })} />{[[0.06, 0.03, "#C7354A"], [-0.07, 0.02, "#E8863C"], [0, 0.06, "#C7354A"], [0.02, 0.0, "#8A6FC2"]].map(([x, z2, c], i) => <Ball key={i} at={[x as number, 0.07, (z2 as number) - 0.02 + 0.03 * i]} r={0.06} mat={gloss(c as string)} />)}</group></Careful>
        <Curious t={t} seed={1} at={[0.42, 0, z]} yaw={-0.05} pose={{ hip: b.hip, feet: b.feet, twist: b.twist, arms: [{ to: [-0.2, 1.28 + 0.06 * chat, 0.32], pole: [-1, -0.8, 0] }, { to: [0.3, 1.08, 0.2], pole: [1, -0.6, 0] }], face: { smile: 1, open: Math.max(0, chat) * 0.4, brow: 0.6 } }} aim={[-0.4, 1.55, z + 0.3]} hs={0.45} hands={[{ i: 0, dir: [-0.3, 0.6, 0.7], up: [-0.4, 0.4, -1], pose: "open" }, { i: 1, dir: [0, 0.1, 1], up: [1, 0, 0], pose: "fist" }]}><Spear a={[0.31, 0.1, 0.24]} b={[0.31, 1.95, 0.24]} /></Curious>
      </Wild>
      <Tag x={540} y={236} on={pop(t, T.ago - 0.1)} size={50}>հազարավոր տարիներ առաջ</Tag>
    </>
  );
};
// something rustles in the bush right in front of us
const Rustle: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.bush - 0.12, hear = smooth((t - T.rustle + 0.35) / 0.25), sh = t > t0 + 0.2 ? 0.6 + 0.4 * Math.sin(t * 5) : 0, cam = shotAt(t, [{ at: 0, c: [0.02, 1.02, 0], h: 2.35, yaw: -0.22, pitch: 0.0, fov: 34 }, { at: t0, dur: 1.9, c: [0.05, 1.12, 0], h: 2.0, yaw: -0.02, pitch: 0.02 }]);
  const BA: V3 = [0.32, -0.08, 1.35];
  return (
    <Wild view={cam} at={[0, 0.8, 0.4]}>
      <Bush at={BA} t={t} shake={sh} s={1.05} /><Bush at={[-0.62, -0.25, 1.5]} t={t} shake={sh * 0.7} s={0.8} /><Tufts t={t} at={[[-1.3, -0.1, 1.3], [1.35, -0.1, 1.2], [1.05, -0.1, 0.9], [-1.0, -0.1, 0.8]]} />
      <Careful t={t} at={[-0.52, 0, -0.35]} yaw={0.12} pose={{ lean: -0.06 * hear, arms: [{ to: mix3([-0.24, 0.96, 0.2], [-0.12, 1.24, 0.28], hear), pole: [-1, -0.5, 0] }, { to: mix3([0.24, 0.96, 0.2], [0.14, 1.3, 0.27], hear), pole: [1, -0.5, 0] }], face: hear > 0.4 ? { open: 0.55, brow: 1, worry: 0.8, sweat: t } : { smile: 0.6 } }} aim={hear > 0.3 ? [0.3, 0.7, 1.3] : [0.4, 1.55, 0]} hs={0.55} hands={[{ i: 0, dir: [0.4, 0.8, 0.2], up: [-0.5, 0.2, -1], pose: "open" }, { i: 1, dir: [-0.4, 0.8, 0.2], up: [0.5, 0.2, -1], pose: "open" }]} />
      <Curious t={t} seed={1} at={[0.34, 0, -0.4]} yaw={-0.05} pose={{ lean: 0.1 * hear, arms: [{ to: [-0.24, 0.96, 0.2], pole: [-1, -0.5, 0] }, { to: [0.3, 1.1, 0.2], pole: [1, -0.6, 0] }], face: hear > 0.4 ? { smile: 0.5, brow: 1 } : { smile: 0.9 } }} aim={hear > 0.3 ? [0.3, 0.7, 1.3] : [-0.5, 1.5, 0.2]} hs={0.6} hands={[{ i: 1, dir: [0, 0.1, 1], up: [1, 0, 0], pose: "fist" }]}><Spear a={[0.31, 0.1, 0.24]} b={[0.31, 1.95, 0.24]} /></Curious>
    </Wild>
  );
};
const HeSaysLion: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.first - 0.15, think = pop(t, T.lion - 0.45), cam = shotAt(t, [{ at: 0, c: [0.1, 1.5, 0], h: 1.3, yaw: 0.3, pitch: 0.0, fov: 32 }, { at: t0, dur: 1.8, c: [0.12, 1.52, 0], h: 1.12, yaw: 0.12, pitch: -0.02 }]), k = think;
  return (
    <>
      <Wild view={cam} at={[0, 1.2, 0]} area={2}>
        <Careful t={t} at={[-0.12, 0, 0]} yaw={0.3} pose={{ lean: -0.08, arms: [{ to: [-0.06, 1.34, 0.26], pole: [-1, -0.6, 0] }, { to: [0.17, 1.3, 0.28], pole: [1, -0.6, 0] }], face: { open: 0.5 + 0.35 * k, brow: 1, worry: 0.9, sweat: t * 1.2 } }} aim={[1.2, 0.9, 1.6]} hs={0.45} hands={[{ i: 0, dir: [0.35, 0.9, 0.1], up: [-0.5, 0.1, -1], pose: "open" }, { i: 1, dir: [-0.35, 0.9, 0.1], up: [0.5, 0.1, -1], pose: "open" }]} />
        <Curious t={t} seed={1} at={[1.25, 0, -1.3]} yaw={-0.2} pose={{ arms: DOWN, face: { smile: 0.4, brow: 0.9 } }} aim={[0.9, 0.7, 1.5]} />
      </Wild>
      {k > 0.02 ? <>{[[528, 590, 13], [574, 530, 21]].map(([x, y, r], i) => <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "#FFFDF6", border: "5px solid #2E2933", boxSizing: "border-box", opacity: clamp01(k * 2) }} />)}<Peep x={736} y={400} w={390} h={320} round on={k} bg="#FFF6E2" line="#2E2933" border={8} view={{ pos: [0, 1.0, 3.6], look: [0, 0.99, 0], fov: 14.5 }} at={[0, 1, 0]} area={0.9}><Lion t={t} only roar={0.9} lids={0} /></Peep></> : null}
    </>
  );
};
const Flee: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.runs - 0.12, u = clamp01((t - t0) / 1.25), x = 0.0 - 1.0 * u - 2.9 * u * u, cam = shotAt(t, [{ at: 0, c: [-0.1, 1.05, 0], h: 2.7, yaw: -0.2, pitch: 0.03, fov: 36 }, { at: t0, dur: 1.2, c: [-0.62, 1.1, 0], h: 2.9, yaw: 0.06, pitch: 0.03 }]);
  return (
    <Wild view={cam} at={[-0.6, 0.8, 0.2]}>
      <Bush at={[1.75, 0, 0.1]} t={t} shake={0.8} s={1.15} /><Tufts t={t} at={[[-2.2, 0, 1.0], [-1.4, 0, 1.25], [0.3, 0, 1.2], [1.0, 0, 1.1], [-0.6, 0, -1.2], [-2.6, 0, -0.9]]} wind={0.3} />
      <Careful at={[x, 0, 0.45]} yaw={-Math.PI / 2 + 0.42} pose={{ ...dashRun(u * 4.4), lean: 0.36, arms: [{ to: [-0.33, 1.7, 0.2 + 0.1 * Math.sin(t * 24)], pole: [-1, 0, -0.3] }, { to: [0.33, 1.7, 0.2 - 0.1 * Math.sin(t * 24)], pole: [1, 0, -0.3] }], face: { open: 1, brow: 1, worry: 0.8, sweat: t } }} hands={[{ i: 0, dir: [-0.2, 1, 0.1], up: [-0.3, 0, -1], pose: "open" }, { i: 1, dir: [0.2, 1, 0.1], up: [0.3, 0, -1], pose: "open" }]} />
      <Soft color="#EBCF98" pts={Array.from({ length: 14 }, (_, i) => { const w = (t * 2.2 + i / 14) % 1; return { p: [x + 0.4 + 1.2 * w, 0.12 + 0.35 * w, 0.45 + 0.16 * Math.sin(i * 3)] as V3, r: 0.12 + 0.34 * w, a: 0.8 * (1 - w) * Math.min(1, u * 5) }; })} />
      <Curious t={t} seed={1} at={[0.86, 0, -0.55]} yaw={-0.3} pose={{ arms: [{ to: [-0.36, 1.18, 0.24], pole: [-1, -0.7, 0] }, { to: [0.3, 1.1, 0.2], pole: [1, -0.6, 0] }], head: { roll: 0.12 }, face: { smile: 0.5, brow: 1 } }} aim={[x, 1.4, 0.45]} hs={0.6} hands={[{ i: 0, dir: [-0.8, 0.3, 0.5], up: [0, -1, 0.2], pose: "open" }, { i: 1, dir: [0, 0.1, 1], up: [1, 0, 0], pose: "fist" }]}><Spear a={[0.31, 0.1, 0.24]} b={[0.31, 1.95, 0.24]} /></Curious>
      {/* the basket stays behind */}
      <group position={[0.35, 0.1 + 0.5 * bump(t, t0, 0.5), 0.75]} rotation={[0.4, 0, 1.7]}><Lathe at={[0, -0.12, 0]} name="fr-bask" pts={[[0, 0], [0.13, 0], [0.18, 0.1], [0.2, 0.19], [0.185, 0.19], [0.16, 0.1], [0, 0.04]]} mat={clay("#A9703C", { rough: 1, side: THREE.DoubleSide })} /></group>{[0, 1, 2].map((i) => <Ball key={i} at={[0.35 - (0.25 + 0.22 * i) * smooth((t - t0) / 0.8), 0.06 + 0.4 * bump(t, t0 + 0.06 * i, 0.5), 0.85 + 0.12 * (i - 1)]} r={0.06} mat={gloss(["#C7354A", "#E8863C", "#8A6FC2"][i])} />)}
    </Wild>
  );
};
// seen from inside the bush
const Peek: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.other - 0.12, k = smooth((t - t0) / 1.3), part = smooth((t - T.check + 0.05) / 0.4), cam = shotAt(t, [{ at: 0, c: [0, 1.36, 0], h: 1.6, yaw: 0.12, pitch: 0.0, fov: 44 }, { at: t0, dur: 1.9, c: [0, 1.4, 0], h: 1.3, yaw: -0.04, pitch: 0.0 }]);
  const leaf = once("fr-leafs", () => Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * Math.PI * 2 + 0.3 * random(`lv${i}`), q = 0.52 + 0.4 * random(`lw${i}`); return { x: Math.cos(a) * q * 0.86, y: Math.sin(a) * q, z: 1.05 + 0.4 * random(`lz${i}`), r: 0.13 + 0.11 * random(`lr${i}`), c: i % 4 }; }));
  return (
    <Wild view={cam} at={[0, 1.2, 0]} area={2}>
      <Curious t={t} seed={1} at={[0.02, 0, lerp(-1.3, -0.1, k)]} yaw={0.0} pose={{ ...(k < 0.98 ? walk(k * 1.5, 0.7) : {}), lean: 0.2 * part, arms: [{ to: [-0.33, 1.14, 0.2], pole: [-1, -0.6, 0] }, { to: mix3([0.26, 1.0, 0.24], [0.33, 1.38, 0.42], part), pole: [1, -0.6, 0] }], face: { smile: 0.5, brow: 1, open: 0.2 * part } }} aim={[0.1 * Math.sin(t * 4), 1.2, 1.6]} hs={0.5} hands={[{ i: 0, dir: [0, 0.1, 1], up: [-1, 0, 0], pose: "fist" }, { i: 1, dir: [0.7, 0.5, 0.4], up: [0.2, 0.3, -1], pose: "open" }]}><Spear a={[-0.34, 0.2, 0.24]} b={[-0.34, 2.0, 0.24]} /></Curious>
      <Copies geo={sp()} mat={clay("#FFFFFF", { rough: 0.95 })} items={leaf.map((l, i) => ({ p: [l.x * (1.0 + (l.x > 0 ? 0.32 : 0.1) * part) + 0.012 * Math.sin(t * 17 + i), 1.4 + l.y * (1 + 0.1 * part) + 0.012 * Math.sin(t * 15 + 2 * i), l.z] as V3, s: [l.r, l.r * 0.86, l.r * 0.7] as V3, c: ["#2F6B3A", "#3C7F44", "#4C9450", "#27592F"][l.c] }))} />
    </Wild>
  );
};
const JustWind: React.FC<ShotP> = ({ t, T }) => {
  const g = ramp(t, T.wind - 0.3, 0.3), cam = shotAt(t, [{ at: 0, c: [0.1, 1.08, 0], h: 2.4, yaw: -0.16, pitch: 0.03, fov: 36 }, { at: T.wind - 0.25, dur: 1.2, c: [0.05, 1.12, 0], h: 2.25, yaw: 0.06, pitch: 0.03 }]);
  return (
    <>
      <Wild view={cam} at={[0, 0.8, 0]}>
        <group rotation={[0, 0, 0.1 * g]}><Bush at={[0.95, 0, 0.1]} t={t} shake={g} s={1.12} /></group><Tufts t={t} wind={g} at={[[-1.3, 0, 0.9], [-0.9, 0, 1.1], [0.2, 0, 1.15], [1.6, 0, 1.0], [-1.6, 0, -0.6], [0.2, 0, -1.0], [-0.6, 0, -1.1]]} />
        <Curious t={t} seed={1} at={[-0.12, 0, 0.12]} yaw={0.15} pose={{ side: -0.05 * g, arms: [{ to: [-0.4, 1.2, 0.22], pole: [-1, -0.7, 0] }, { to: [0.4, 1.2, 0.22], pole: [1, -0.7, 0] }], head: { roll: 0.16 }, face: { smile: 1, brow: 0.7, blush: 0.6 } }} aim={[0.3, 1.6, 3]} hs={0.5} hands={[{ i: 0, dir: [-0.9, 0.3, 0.5], up: [0, -1, 0.2], pose: "open" }, { i: 1, dir: [0.9, 0.3, 0.5], up: [0, -1, 0.2], pose: "open" }]} />
        <Spear a={[-0.72, 0.04, 0.75]} b={[-0.72 + 1.5, 0.05, 0.95]} />
        <Air t={t} n={18} seed="fw" speed={1.1} w={0.02} a={0.9} color="#FFFFFF" k={g} path={(i, u) => [2.8 - 5.6 * u, 0.4 + 0.1 * i + 0.16 * Math.sin(u * 9 + i), 0.5 + 0.06 * (i % 5)]} />
        <Copies geo={sp()} mat={clay("#FFFFFF", { rough: 0.9 })} shadow={false} items={Array.from({ length: 16 }, (_, i) => { const u = (((t * 0.9 + i / 16) % 1) + 1) % 1; return { p: [1.4 - 3.4 * u, 0.7 + 0.9 * random(`lq${i}`) + 0.22 * Math.sin(u * 8 + i), 0.55] as V3, s: [0.06 * g, 0.014 * g, 0.032 * g] as V3, yaw: t * 5 + i, c: i % 2 ? "#7DB862" : "#D9A441" }; })} />
      </Wild>
      <Tag x={540} y={236} on={pop(t, T.wind - 0.05)} size={62}>քամի</Tag>
    </>
  );
};
// the careful one sits in the top of a tree, for nothing
const treeGeo = () => build("fr-atree", () => { const o: Part[] = [limb([0, 0, 0], [0.06, 1.3, 0], 0.13, 0.1, "#8A5F3F"), limb([0.06, 1.3, 0], [-0.02, 2.5, 0], 0.1, 0.07, "#8A5F3F"), limb([0.03, 1.55, 0], [0.62, 2.05, 0.05], 0.06, 0.035, "#8A5F3F"), limb([0.0, 1.9, 0], [-0.6, 2.3, -0.1], 0.055, 0.03, "#8A5F3F")]; for (const [x, y, z, r] of [[0.75, 2.2, 0, 0.36], [-0.75, 2.5, -0.15, 0.4], [0.4, 2.95, -0.35, 0.42], [-0.32, 3.05, -0.35, 0.44], [1.05, 2.05, 0.0, 0.24], [-1.08, 2.35, -0.1, 0.27]]) o.push({ g: sp(), c: x > 0 ? "#8FAF58" : "#7F9F4C", at: [x, y, z], s: [r * 1.3, r * 0.72, r] }); return o; });
const UpTree: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.wind + 0.72, cam = shotAt(t, [{ at: 0, c: [0.12, 1.45, 0], h: 3.0, yaw: 0.2, pitch: -0.05, fov: 38 }, { at: t0, dur: 1.9, c: [0.08, 1.72, 0], h: 2.75, yaw: -0.03, pitch: -0.04 }]), sh = 0.012 * Math.sin(t * 43) * (t < T.vain + 0.4 ? 1 : 0.3), shy = smooth((t - T.vain - 0.1) / 0.4);
  return (
    <>
      <Wild view={cam} at={[0, 1.4, 0]} area={3}>
        <group position={[-0.35, 0, -0.1]} rotation={[0, 0, sh * 0.6]}><Built g={treeGeo()} mat={painted(0.95)} />
          <Careful t={t} at={[0.02 + sh, 1.42, 0.19]} yaw={0.18} pose={{ hip: -0.16, lean: 0.06, feet: [{ p: [-0.19, 0.2, 0.05], pitch: 0.4 }, { p: [0.19, 0.12, 0.05], pitch: 0.4 }], arms: [{ to: [-0.12, 1.42, 0.14], pole: [-1, -0.2, 0.3] }, shy > 0.2 ? { to: [0.17, 1.38, 0.3], pole: [1, -0.6, 0] } : { to: [0.13, 1.3, 0.14], pole: [1, -0.2, 0.3] }], face: shy > 0.5 ? { smile: -0.3, blush: 1, brow: 0.5, worry: 0.3 } : { open: 0.6, brow: 1, worry: 0.8, sweat: t } }} aim={[1.6, 0.6, 1.8]} hs={0.5} eyes={{ open: shy > 0.5 ? 0.7 : 1 }} hands={[{ i: 0, dir: [0.6, 0.6, -0.2], up: [-0.4, 0.2, 1], pose: "open" }, { i: 1, dir: shy > 0.2 ? [-0.5, 0.8, 0] : [-0.6, 0.6, -0.2], up: shy > 0.2 ? [0.3, 0.2, 1] : [0.4, 0.2, 1], pose: "open" }]} />
        </group>
        <Curious t={t} seed={1} at={[0.86, 0, 0.35]} yaw={-0.55} pose={{ lean: -0.05, arms: [{ to: [-0.12, 1.02, 0.24], pole: [-1, -0.4, 0] }, { to: [0.12, 1.02 + 0.02 * Math.sin(t * 18), 0.24], pole: [1, -0.4, 0] }], face: { smile: 1, blush: 0.9, brow: 0.6 } }} aim={[-0.3, 2.9, 0.2]} hs={0.65} eyes={{ open: 0.35 }} hands={[{ i: 0, dir: [0.7, 0, 0.4], up: [0, 0.2, 1], pose: "open" }, { i: 1, dir: [-0.7, 0, 0.4], up: [0, 0.2, 1], pose: "open" }]} />
        <Tufts t={t} at={[[-1.4, 0, 0.8], [1.5, 0, 0.9], [0.2, 0, 1.1], [-0.9, 0, -0.9]]} /><Air t={t} n={8} seed="fw2" speed={0.8} w={0.018} a={0.7} color="#FFFFFF" path={(i, u) => [3 - 6 * u, 1.2 + 0.24 * i + 0.16 * Math.sin(u * 9 + i), 0.5]} />
      </Wild>
      <Tag x={540} y={236} on={pop(t, T.vain - 0.1)} size={58} bg={ALARM_L}>իզուր վախեցավ</Tag>
    </>
  );
};
// the other day: he looks into the bush, and it stands behind him
const Behind: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.but2 - 0.12, come = smooth((t - T.really + 0.75) / 0.9), known = smooth((t - T.lion2 + 0.05) / 0.2), cam = shotAt(t, [{ at: 0, c: [0.2, 1.05, 0], h: 2.3, yaw: 0.2, pitch: 0.02, fov: 36 }, { at: t0, dur: 1.4, c: [0.12, 1.1, 0], h: 2.1, yaw: 0.05, pitch: 0.02 }, { at: T.lion2 - 0.3, dur: 0.5, c: [-0.02, 1.36, 0], h: 1.55, yaw: -0.02, pitch: 0.0 }]);
  return (
    <>
      <Wild view={cam} at={[0, 0.8, 0]} dusk>
        <Bush at={[1.0, 0, 0.5]} t={t} shake={t < T.really ? 0.5 : 0} s={1.05} /><Tufts t={t} at={[[-1.4, 0, 0.9], [-0.8, 0, 1.15], [0.3, 0, 1.2], [1.8, 0, 0.6]]} />
        <group position={[-0.62, -1.15 * (1 - come), -0.62]}><Lion t={t} s={1.62} yaw={0.3} roar={0.95 * known} lids={0.35 * (1 - known)} lick={come > 0.7 && known < 0.1 ? 1 : 0} gaze={0.8} /></group><Bush at={[-1.0, 0, -0.15]} t={t} shake={come > 0.05 && come < 0.95 ? 1 : 0} s={0.95} />
        <Curious t={t} seed={1} at={[0.2 + 0.05 * known, 0.05 * bump(t, T.lion2, 0.3), 0.1]} yaw={lerp(0.7, 0.2, known)} pose={{ lean: lerp(0.16, -0.1, known), arms: known > 0.3 ? [{ to: [-0.3, 1.34, 0.26], pole: [-1, -0.5, 0] }, { to: [0.3, 1.34, 0.26], pole: [1, -0.5, 0] }] : [{ to: [-0.26, 0.98, 0.14], pole: [-1, -0.7, 0] }, { to: [0.18, 1.12, 0.42], pole: [1, -0.6, 0] }], face: known > 0.3 ? { open: 0.2, smile: -0.6, brow: 1, worry: 0.8, sweat: t * 1.4 } : { smile: 0.9, brow: 0.6 } }} aim={known > 0.3 ? undefined : [1.0, 0.7, 0.6]} eyes={known > 0.3 ? { yaw: -0.6, open: 1 } : {}} hs={0.6} hands={[{ i: 0, dir: known > 0.3 ? [-0.1, 0.9, 0.3] : [0, 0.2, 1], up: [-0.3, 0.2, -1], pose: known > 0.3 ? "open" : "fist" }, { i: 1, dir: known > 0.3 ? [0.1, 0.9, 0.3] : [0.2, 0.2, 1], up: known > 0.3 ? [0.3, 0.2, -1] : [0.3, 1, 0], pose: "open" }]}>{known > 0.3 ? null : <Spear a={[-0.29, 0.2, 0.2]} b={[-0.27, 1.95, 0.22]} />}</Curious>
      </Wild>
      <Tag x={540} y={236} on={pop(t, T.really - 0.05)} size={62} bg={ALARM_L}>առյուծ է</Tag>
    </>
  );
};
// the evening after: one place at the fire stays empty
const Camp: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.05, 0.8, 0], h: 2.2, yaw: 0.2, pitch: 0.1, fov: 36 }, { at: T.second - 0.1, dur: 1.9, c: [0.05, 0.82, 0], h: 2.0, yaw: 0.02, pitch: 0.08 }]), fl = (i: number) => 0.8 + 0.2 * Math.sin(t * (13 + i * 3) + i * 2);
  return (
    <>
      <Dark view={cam} at={[0, 0.6, 0]} area={2.6} moon={[0.14, 0.2, 2.2]} light={0.95} ambient={0.42}>
        <RBox at={[0, -0.05, 0]} size={[60, 0.1, 24]} mat={clay("#7E7168", { rough: 1 })} /><Ararat at={[1, -0.6, -60]} s={0.24} k={0.35} />
        <Bush at={[1.05, 0, -1.9]} t={t} s={1.35} /><Bush at={[2.4, 0, -2.2]} t={t} s={1.2} />{t > T.gone - 0.35 ? [-1, 1].map((q) => <Ball key={q} at={[0.98 + 0.085 * q, 0.98, -1.25]} r={[0.036, 0.042 * (Math.sin(t * 2.2) > -0.9 ? 1 : 0.1), 0.02]} mat={clay("#FFD23F", { emissive: "#FFC21F", glow: 1.9 })} shadow={false} />) : null}
        {/* two logs, the fire */}
        <Seg a={[-1.05, 0.15, -0.15]} b={[-0.35, 0.15, -0.3]} r={0.15} mat={clay("#7A5238", { rough: 1 })} /><Seg a={[0.42, 0.15, -0.3]} b={[1.12, 0.15, -0.15]} r={0.15} mat={clay("#7A5238", { rough: 1 })} />
        {Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return <Ball key={i} at={[0.04 + 0.27 * Math.cos(a), 0.05, 0.42 + 0.2 * Math.sin(a)]} r={[0.085, 0.065, 0.075]} mat={clay("#8E8794", { rough: 1 })} />; })}{[0.5, -0.5, 0].map((q) => <Seg key={q} a={[0.04 - 0.2 * Math.cos(q), 0.06, 0.42 - 0.2 * Math.sin(q)]} b={[0.04 + 0.2 * Math.cos(q), 0.13, 0.42 + 0.2 * Math.sin(q)]} r={0.035} mat={clay("#5A3A28", { rough: 1 })} />)}
        {[[0, 0.17, 0.4, "#FF7A1F"], [-0.07, 0.13, 0.26, "#FF9E2C"], [0.08, 0.13, 0.28, "#FF9E2C"], [0.01, 0.1, 0.24, "#FFE27A"]].map(([x, w, h, c], i) => <Lathe key={i} at={[0.04 + (x as number), 0.1, 0.42 + 0.03 * i]} name={`fr-fl${i}`} pts={[[0, 0], [(w as number) * 0.7, 0.03], [(w as number) * 0.62, (h as number) * 0.4], [(w as number) * 0.25, (h as number) * 0.8], [0, h as number]]} scale={[1, fl(i), 0.7]} mat={once(`fr-flm${i}`, () => new THREE.MeshBasicMaterial({ color: c as string, toneMapped: false })) as unknown as THREE.Material} shadow={false} />)}
        <Soft color="#FFB45A" pts={[{ p: [0.04, 0.35, 0.35], r: 0.95 * fl(0), a: 0.42 }]} /><Pool at={[0.04, 0.02, 0.4]} r={[1.9, 1.3]} c="#FF9A3C" k={0.75 * fl(1)} />{Array.from({ length: 7 }, (_, i) => { const u = (((t * 0.7 + i / 7) % 1) + 1) % 1; return <Ball key={i} at={[0.04 + 0.2 * Math.sin(i * 3 + u * 5), 0.4 + 1.1 * u, 0.4]} r={0.012 * (1 - u)} mat={clay("#FFD27A", { emissive: "#FFB02E", glow: 2 })} shadow={false} />; })}
        <pointLight position={[0.04, 0.55, 0.62]} color="#FF9E4A" intensity={r10(3.4 * fl(2))} distance={4.5} decay={1.3} />
        <Careful t={t} at={[-0.66, 0, -0.12]} yaw={0.42} pose={{ hip: -0.52, lean: 0.14, feet: [{ p: [-0.12, 0, 0.36] }, { p: [0.12, 0, 0.36] }], arms: [{ to: [-0.1, 0.62, 0.4], pole: [-1, -0.1, 0] }, { to: [0.12, 0.62, 0.4], pole: [1, -0.1, 0] }], face: { smile: -0.7, worry: 0.8, brow: 0.6, blush: 0.2 } }} aim={t > T.gone - 0.2 ? [1.0, 1.0, -1.1] : [0.75, 0.6, 0.0]} hs={0.6} hands={[{ i: 0, dir: [0.5, -0.1, 0.7], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [-0.5, -0.1, 0.7], up: [0, 1, 0], pose: "open" }]} />
        {/* the place that waits: his bowl, his bone for the hair */}
        <group position={[0.76, 0.33, -0.16]}><Lathe at={[-0.12, 0, 0]} name="fr-cbowl" pts={[[0, 0], [0.07, 0], [0.12, 0.05], [0.13, 0.08], [0.115, 0.08], [0.06, 0.03], [0, 0.03]]} mat={clay("#C98F5E")} /><group position={[0.16, 0.0, 0.04]} rotation={[-0.9, 0.3, 0.3]}><HBONE /></group></group>
      </Dark>
      <Tag x={540} y={236} on={pop(t, T.gone - 0.25)} size={58}>չվերադարձավ</Tag>
    </>
  );
};
// the small siren goes from hand to hand through the ages
const LINE: { look: ToyLook; on?: React.ReactNode; hat?: React.ReactNode }[] = [
  { look: CARE, on: <Fur c="#C98A4B" d="#7A4E28" /> },
  { look: { top: "#B8483A", legs: "#B8483A", shoes: "#6B4A32", hair: "#33241E", style: "short", logo: false }, on: <><Skirt c="#B8483A" />{[0.32, 0.12, -0.18].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.77, 1]} material={clay("#E3B34C")}><torusGeometry args={[y < 0 ? 0.205 : 0.178, 0.014, 8, 40]} /></mesh>)}</>, hat: <mesh position={[0, 0.2, -0.01]} material={metal("#E3B34C")} castShadow><coneGeometry args={[0.17, 0.34, 32]} /></mesh> },
  { look: { top: "#4E6BB0", legs: "#3E465E", shoes: "#4A3A32", hair: "#33241E", style: "bob", logo: false }, on: <><Skirt c="#4E6BB0" /><RBox at={[0, 0.27, 0.12]} size={[0.13, 0.3, 0.03]} r={0.012} mat={clay("#E3B34C")} /></>, hat: <><mesh position={[0, 0.19, -0.01]} material={clay("#7B4B94")} castShadow><cylinderGeometry args={[0.17, 0.19, 0.13, 32]} /></mesh><mesh position={[0, 0.15, -0.01]} rotation={[Math.PI / 2, 0, 0]} material={clay("#E3B34C")}><torusGeometry args={[0.195, 0.013, 8, 36]} /></mesh></> },
  { look: { top: "#4A4352", legs: "#4A4352", shoes: "#1F1B28", hair: "#33241E", style: "short", logo: false }, on: <><RBox at={[0, 0.3, 0.12]} size={[0.1, 0.32, 0.03]} r={0.012} mat={clay("#FFFFFF")} /><Ball at={[0, 0.46, 0.115]} r={[0.05, 0.026, 0.02]} mat={gloss(RED)} /></>, hat: <><Tache c="#33241E" /><mesh position={[0, 0.17, -0.01]} material={gloss("#2B2733")} castShadow><cylinderGeometry args={[0.29, 0.29, 0.02, 40]} /></mesh><mesh position={[0, 0.27, -0.01]} material={gloss("#2B2733")} castShadow><cylinderGeometry args={[0.175, 0.17, 0.2, 36]} /></mesh></> },
  { look: HERO },
];
const LX = (i: number) => (i - 2) * 1.16;
const eraGeo = () => build("fr-era", () => {
  const o: Part[] = [], W5 = 1.16, back = -0.95;
  // a cave with a painted hunt, a fortress, a hall with an arch, a street of brick with a lamp, a room of today
  const wall = (i: number, c: string, f: string) => { o.push({ g: new THREE.BoxGeometry(i === 0 || i === 4 ? 4 : W5, 5, 0.12), c, at: [LX(i) + (i === 0 ? -1.42 : i === 4 ? 1.42 : 0), 2.5, back] }, { g: new THREE.BoxGeometry(i === 0 || i === 4 ? 4 : W5, 0.1, 5), c: f, at: [LX(i) + (i === 0 ? -1.42 : i === 4 ? 1.42 : 0), -0.05, 1.5] }); };
  wall(0, "#B98A63", "#A97C52"); wall(1, "#D9C3A0", "#C4A67E"); wall(2, "#6B5A8E", "#8A6A70"); wall(3, "#B5614C", "#7E8399"); wall(4, "#BFE0D6", "#D9A874");
  for (let i = 0; i < 9; i++) o.push({ g: sp(), c: i % 2 ? "#A87B56" : "#C69A70", at: [LX(0) - 1.5 + 0.25 * i * 0.8, 0.3 + 2.4 * random(`cv${i}`), back + 0.02], s: [0.36, 0.3, 0.1] }); const P = "#7A2F22"; o.push(limb([LX(0) - 0.35, 2.2, back + 0.1], [LX(0) + 0.05, 2.22, back + 0.1], 0.05, 0.045, P)); for (const x of [-0.33, -0.22, -0.05, 0.03]) o.push(limb([LX(0) + x, 2.2, back + 0.1], [LX(0) + x - 0.04, 1.98, back + 0.1], 0.02, 0.014, P)); o.push(limb([LX(0) + 0.05, 2.24, back + 0.1], [LX(0) + 0.16, 2.36, back + 0.1], 0.03, 0.03, P), limb([LX(0) - 0.72, 2.25, back + 0.1], [LX(0) - 0.72, 2.02, back + 0.1], 0.02, 0.02, P), { g: sp(), c: P, at: [LX(0) - 0.72, 2.32, back + 0.1], s: [0.04, 0.045, 0.02] }, limb([LX(0) - 0.7, 2.17, back + 0.1], [LX(0) - 0.45, 2.25, back + 0.1], 0.01, 0.01, P));
  for (let r = 0; r < 9; r++) for (let j = 0; j < 3; j++) o.push({ g: BX(0.375, 0.29, 0.1, 0.02), c: (r + j) % 3 ? "#E2CDAA" : "#CDB48E", at: [LX(1) - 0.385 + 0.385 * j + (r % 2 ? 0.05 : -0.05) * (j === 1 ? 1 : 0), 0.15 + 0.3 * r, back + 0.03] }); for (const x of [-0.4, 0, 0.4]) o.push({ g: BX(0.24, 0.3, 0.2, 0.02), c: "#E2CDAA", at: [LX(1) + x, 2.95, back + 0.03] });
  o.push({ g: BX(0.72, 1.7, 0.06), c: "#F6C46A", at: [LX(2), 1.35, back + 0.05] }, { g: ARCH(0.36, 0.06), c: "#F6C46A", at: [LX(2), 2.2, back + 0.05] }); for (const x of [-0.42, 0.42]) o.push({ g: CY(0.07, 2.2, 18), c: "#C9BEDD", at: [LX(2) + x, 1.1, back + 0.1] }, { g: BX(0.2, 0.09, 0.2, 0.02), c: "#E3DAF0", at: [LX(2) + x, 2.22, back + 0.1] }); for (const x of [-0.12, 0.12]) o.push({ g: BX(0.035, 2.0, 0.07), c: "#6B5A8E", at: [LX(2) + x, 1.5, back + 0.06] }); for (const y of [0.9, 1.4, 1.9]) o.push({ g: BX(0.72, 0.035, 0.07), c: "#6B5A8E", at: [LX(2), y, back + 0.06] });
  for (let r = 0; r < 18; r++) for (let j = 0; j < 4; j++) o.push({ g: BX(0.26, 0.13, 0.05, 0.008), c: (r * 3 + j) % 4 ? "#C2705A" : "#A95543", at: [LX(3) - 0.42 + 0.28 * j + (r % 2 ? 0.07 : -0.03), 0.1 + 0.155 * r, back + 0.045] }); o.push(limb([LX(3) + 0.42, 0, back + 0.3], [LX(3) + 0.42, 2.4, back + 0.3], 0.035, 0.028, "#2E3348"), { g: CY(0.1, 0.24, 14, 0.13), c: "#FFE9A8", at: [LX(3) + 0.42, 2.52, back + 0.3] }, { g: CY(0.15, 0.08, 14, 0.03), c: "#2E3348", at: [LX(3) + 0.42, 2.69, back + 0.3] });
  o.push({ g: BX(0.62, 0.78, 0.03, 0.01), c: "#FFFFFF", at: [LX(4) - 0.1, 2.15, back + 0.07] }, { g: BX(0.52, 0.68, 0.035, 0.01), c: "#5B8DBE", at: [LX(4) - 0.1, 2.15, back + 0.07] }, { g: sp(), c: "#FFC91F", at: [LX(4) - 0.02, 2.27, back + 0.09], s: [0.12, 0.12, 0.01] }, { g: BX(0.8, 0.5, 0.45, 0.03), c: "#E8765C", at: [LX(4) + 0.95, 0.25, back + 0.35] }, { g: BX(0.8, 0.5, 0.16, 0.06), c: "#E8765C", at: [LX(4) + 0.95, 0.65, back + 0.16] });
  for (let i = 0; i < 4; i++) o.push({ g: BX(0.05, 5, 0.2, 0.01), c: "#FFF6E8", at: [LX(i) + W5 / 2, 2.5, back + 0.08] });
  return o;
});
const Relay: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.genes - 0.3, at = (i: number) => T.genes + 0.35 + i * 0.6; let pos = LX(0), y = 0.97; for (let i = 0; i < 4; i++) { const u = smooth((t - at(i)) / 0.42); pos += 1.16 * u; y += 0.2 * Math.sin(Math.PI * clamp01((t - at(i)) / 0.42)); }
  const end = smooth((t - at(3) - 0.35) / 0.4), cam = shotAt(0, [{ at: 0, c: [lerp(LX(0) + 0.35, LX(4) - 0.35, smooth((t - t0 - 0.2) / 2.9)), 1.3, 0], h: 2.05, yaw: lerp(-0.12, 0.12, smooth((t - t0) / 3.2)), pitch: 0.04, fov: 36 }]);
  return (
    <>
      <Studio view={cam} at={[pos, 1, 0]} area={2.4} floor={false} bg="#B98A63" ambient={0.74} shade={0.8} keyDir={[-2.4, 5, 5]}><Built g={eraGeo()} mat={painted(0.85)} />
        {LINE.map((p, i) => { const has = Math.abs(pos - LX(i)) < 0.5, L = Math.abs(pos - LX(i)) < 1.4, side = pos < LX(i) ? -1 : 1, s = has ? 0 : side; return (
          <People key={i} t={t} seed={i} at={[LX(i), 0, 0]} yaw={0.32 * s} look={p.look} pose={{ arms: L ? [{ to: [-0.15 + 0.12 * s, 0.94, 0.36], pole: [-1, -0.5, -0.2] }, { to: [0.15 + 0.12 * s, 0.94, 0.36], pole: [1, -0.5, -0.2] }] : DOWN, face: { smile: has ? 1 : 0.5, brow: has ? 0.7 : 0.3, blush: 0.6 } }} aim={[pos, y + 0.1, 0.42]} hs={0.6} onTorso={p.on} onHead={p.hat} hands={L ? [{ i: 0, dir: [0.35, 0.15, 0.8], up: [0.3, -0.9, 0.2], pose: "open" }, { i: 1, dir: [-0.35, 0.15, 0.8], up: [-0.3, -0.9, 0.2], pose: "open" }] : []} />); })}
        <group position={[pos, y - 0.02, 0.46]} rotation={[0, 0, 0.3 * Math.sin(t * 7) * (1 - end)]}><Almond bare at={[0, -0.33, 0]} s={0.33 + 0.03 * end} t={t} alarm={0} look={[0.8, 0.2]} /><Soft color="#FF9EC0" pts={[{ p: [0, 0.18, -0.05], r: 0.42, a: 0.5 }]} /></group>
      </Studio><Grade />
      <Tag x={540} y={236} on={pop(t, T.genes - 0.05)} size={58} bg="#FFD43B">գեները՝ առաջինից</Tag>
    </>
  );
};

// ================================================================ danger and faces that are not there
const shadeMat = () => once("fr-shade", () => { const k = document.createElement("canvas"); k.width = 640; k.height = 720; const g = k.getContext("2d") as CanvasRenderingContext2D; g.filter = "blur(5px)"; g.fillStyle = "#FFFFFF"; const B = (f: () => void) => { g.beginPath(); f(); g.closePath(); g.fill(); };
  B(() => { g.ellipse(320, 560, 150, 210, 0, 0, 7); }); B(() => { g.ellipse(320, 270, 128, 112, 0, 0, 7); }); B(() => { g.moveTo(206, 236); g.lineTo(176, 70); g.lineTo(312, 178); }); B(() => { g.moveTo(434, 236); g.lineTo(464, 70); g.lineTo(328, 178); });
  for (const q of [-1, 1]) { B(() => { g.moveTo(320 + q * 110, 420); g.quadraticCurveTo(320 + q * 250, 420, 320 + q * 236, 250); g.lineTo(320 + q * 296, 236); g.quadraticCurveTo(320 + q * 320, 520, 320 + q * 100, 560); }); for (let i = 0; i < 4; i++) B(() => { const x = 320 + q * (222 + i * 25); g.moveTo(x - 13, 262); g.lineTo(x + q * 12, 168 + 9 * Math.abs(i - 1.5)); g.lineTo(x + 13, 262); }); }
  g.lineWidth = 34; g.strokeStyle = "#FFFFFF"; g.lineCap = "round"; g.beginPath(); g.moveTo(450, 660); g.quadraticCurveTo(620, 640, 590, 470); g.stroke();
  const x = new THREE.CanvasTexture(k); return new THREE.MeshBasicMaterial({ color: "#120C34", alphaMap: x, transparent: true, opacity: 0.72, depthWrite: false, toneMapped: false }); });
const alleyGeo = () => build("fr-alley", () => {
  const o: Part[] = [{ g: BX(12, 6, 0.1), c: "#A8687A", at: [0, 2.9, -1.5] }, { g: BX(12, 0.1, 16), c: "#5B6296", at: [0, -0.05, 6] }, { g: BX(12, 0.14, 0.5), c: "#7A80B6", at: [0, 0.03, -1.2] }];
  for (let r = 0; r < 22; r++) for (let j = 0; j < 14; j++) if (random(`al${r}|${j}`) > 0.36) o.push({ g: BX(0.44, 0.17, 0.05, 0.012), c: ["#B5768A", "#9C5F74", "#BE8092"][(r * 2 + j) % 3], at: [-3.2 + 0.48 * j + (r % 2 ? 0.24 : 0), 0.22 + 0.2 * r, -1.445] });
  o.push({ g: CY(0.27, 0.72, 30, 0.3), c: "#6F7FA8", at: [1.05, 0.36, -0.5] }, { g: CY(0.33, 0.06, 30), c: "#8C9BC2", at: [1.05, 0.75, -0.5] }); for (let i = 0; i < 12; i++) o.push({ g: BX(0.03, 0.62, 0.02), c: "#8C9BC2", at: [1.05 + 0.29 * Math.sin((i * Math.PI) / 6), 0.37, -0.5 + 0.29 * Math.cos((i * Math.PI) / 6)], rot: [0, (i * Math.PI) / 6, 0] });
  o.push({ g: BX(0.5, 0.42, 0.42, 0.02), c: "#C99160", at: [1.75, 0.21, -0.7] }, { g: BX(0.12, 0.425, 0.425), c: "#E3B98A", at: [1.75, 0.21, -0.7] }); return o;
});
const Kitty: React.FC<{ at: V3; t: number; yaw?: number; s?: number }> = ({ at, t, yaw = 0, s = 1 }) => { const f = clay("#F0A04B", { rough: 0.9 }), w = clay("#FFF3E0", { rough: 0.9 }); return (
  <group position={at} rotation={[0, yaw, 0]} scale={s}><Ball at={[0, 0.17, 0]} r={[0.12, 0.17, 0.12]} mat={f} /><Ball at={[0, 0.15, 0.06]} r={[0.075, 0.12, 0.07]} mat={w} /><group position={[0, 0.39, 0.03]} rotation={[0, 0, 0.12 * Math.sin(t * 2.2)]}><Ball at={[0, 0, 0]} r={[0.125, 0.11, 0.105]} mat={f} />{[-1, 1].map((q) => <group key={q}><mesh position={[q * 0.075, 0.105, 0]} rotation={[0, 0, -q * 0.25]} material={f} castShadow><coneGeometry args={[0.045, 0.1, 18]} /></mesh><Ball at={[q * 0.045, 0.02, 0.092]} r={[0.022, 0.028, 0.014]} mat={gloss("#2B2530")} shadow={false} /><Ball at={[q * 0.045 + 0.006, 0.03, 0.105]} r={0.007} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} /></group>)}<Ball at={[0, -0.025, 0.1]} r={[0.045, 0.03, 0.022]} mat={w} /><Ball at={[0, -0.01, 0.122]} r={0.01} mat={gloss("#D9667C")} shadow={false} /></group>
    {[-1, 1].map((q) => <Seg key={q} a={[q * 0.05, 0.16, 0.07]} b={[q * 0.05, 0.03, 0.11]} r={0.032} mat={f} />)}<Tube name="fr-ktail" pts={[[0.06, 0.05, -0.08], [0.22, 0.04, -0.06], [0.3, 0.14, 0.0], [0.27, 0.26, 0.02]]} r={0.028} mat={f} /></group>); };
const Alley: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.so - 0.12, u = smooth((t - t0) / 0.9), grow = 1 + 0.06 * Math.sin(t * 2.2), scare = smooth((t - T.danger + 0.5) / 0.3), w = walk(u * 1.6, 0.8), x = lerp(-1.7, -0.72, u), cam = shotAt(t, [{ at: 0, c: [0.1, 1.45, 0], h: 3.0, yaw: 0.2, pitch: 0.03, fov: 38 }, { at: t0, dur: 1.9, c: [0.12, 1.36, 0], h: 2.7, yaw: -0.04, pitch: 0.04 }]);
  return (
    <>
      <Dark view={cam} at={[0, 1, 0]} area={2.8} light={1.3} ambient={0.5} keyDir={[-3, 5, 5]}><Built g={alleyGeo()} mat={painted(0.9)} />
        <Pool at={[0.5, 1.75, -1.42]} r={[2.2, 1.9]} up c="#FFC06A" k={0.62} />
        <mesh material={shadeMat()} position={[0.52, 1.52 * grow, -1.4]} scale={[1.18 * grow, 1.42 * grow, 1]} geometry={wallG()} renderOrder={4} />
        <Kitty at={[1.05, 0.78, -0.45]} t={t} yaw={-0.35} s={0.92} />
        <group position={[1.85, 0, 0.55]}><RBox at={[0, 0.06, 0]} size={[0.2, 0.12, 0.2]} r={0.03} mat={clay("#2B2F55")} /><Ball at={[0, 0.16, 0]} r={0.09} mat={clay("#FFF0C0", { emissive: "#FFD36A", glow: 1.8 })} shadow={false} /><Soft color="#FFE0A0" pts={[{ p: [0, 0.18, 0.05], r: 0.55, a: 0.7 }]} /><Shaft a={[0, 0.16, 0]} b={[-1.4, 1.9, -1.9]} r={1.2} k={0.4} c="#FFD79A" /></group>
        <People t={t} at={[x, 0.05 * bump(t, T.danger - 0.45, 0.3), 0.3]} yaw={lerp(1.0, 0.35, scare)} look={HERO} pose={{ ...(u < 0.98 ? { hip: w.hip, feet: w.feet } : {}), lean: -0.14 * scare, arms: scare > 0.3 ? [{ to: [-0.12, 1.3, 0.28], pole: [-1, -0.5, 0] }, { to: [0.13, 1.36, 0.27], pole: [1, -0.5, 0] }] : [{ swing: 0.3 * Math.sin(t * 6), bend: 0.4 }, { swing: -0.3 * Math.sin(t * 6), bend: 0.4 }], face: scare > 0.3 ? { open: 0.8, brow: 1, worry: 0.7, sweat: t } : { smile: 0.6 } }} aim={scare > 0.3 ? [0.52, 2.2, -1.3] : undefined} hs={0.6} hands={scare > 0.3 ? [{ i: 0, dir: [0.4, 0.8, 0.2], up: [-0.5, 0.2, -1], pose: "open" }, { i: 1, dir: [-0.4, 0.8, 0.2], up: [0.5, 0.2, -1], pose: "open" }] : []} onTorso={<><RBox at={[0, 0.26, -0.2]} size={[0.3, 0.38, 0.17]} r={0.07} mat={clay("#EC5A92")} />{[-1, 1].map((q) => <Seg key={q} a={[q * 0.1, 0.46, 0.08]} b={[q * 0.12, 0.16, 0.12]} r={0.018} mat={clay("#C9407A")} />)}</>} />
        <pointLight position={[-0.6, 1.9, 2.2]} color="#FFDDB8" intensity={5} distance={5} decay={1.5} />
      </Dark>
      <Tag x={540} y={236} on={pop(t, T.danger - 0.05)} size={52}>վտանգ ու դեմքեր ամենուր</Tag>
    </>
  );
};
// a house that stares, a car that grins; when he looks closer, a house and a car
const FaceStreet: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.faces - 0.15, off = smooth((t - T.arent + 0.15) / 0.3), al = 1 - off, x = lerp(-0.35, 0.18, smooth((t - t0) / 2.2)), stop = t > T.arent - 0.4, w = walk((t - t0) * 1.0, 0.5), gx = lerp(-0.6, 0.5, smooth((t - t0) / 2.2)), cam = shotAt(t, [{ at: 0, c: [0.0, 1.5, 0], h: 3.5, yaw: 0.16, pitch: 0.03, fov: 40 }, { at: t0, dur: 3.6, c: [0.02, 1.42, 0], h: 2.95, yaw: -0.07, pitch: 0.04 }]), lit = WARM(), ink = clay("#2A1E3E");
  const wink = (o: number) => (((t + o) % 1.9) < 0.12 && al > 0.5 ? 0.12 : 1);
  return (
    <>
      <Dark view={cam} at={[0, 1, 0]} area={3.6} moon={[0.06, 0.25, 2.2]} light={1.45}><Pave /><Town z={-5.6} />
        {/* the house: two windows, a door */}
        <group position={[-1.15, 0, -1.55]} rotation={[0, 0.16, 0.02 * al * Math.sin(t * 3)]}><RBox at={[0, 1.3, 0]} size={[2.1, 2.6, 1.4]} r={0.04} mat={clay("#D9808A")} /><RBox at={[0, 0.14, 0]} size={[2.18, 0.28, 1.48]} r={0.03} mat={clay("#8A5A78")} /><group position={[0, 2.6, 0]}><mesh geometry={once("fr-fgab", () => GABLE(2.4, 0.95, 1.8))} material={clay("#6E4A8A")} castShadow /></group><RBox at={[0.62, 3.2, -0.1]} size={[0.28, 0.7, 0.28]} r={0.02} mat={clay("#A8606E")} />
          {[-0.5, 0.5].map((q, i) => <group key={q} position={[q, 1.75, 0.71]}><RBox at={[0, 0, 0]} size={[0.68, 0.7, 0.06]} r={0.03} mat={clay("#FFF1E0")} /><RBox at={[0, 0, 0.02]} size={[0.54, 0.56 * wink(i * 0.0), 0.05]} r={0.02} mat={lit} />{al > 0.05 ? <Ball at={[0.16 * gx + 0.04, -0.06, 0.05]} r={[0.12 * al, 0.14 * al * wink(0), 0.03]} mat={ink} shadow={false} /> : null}<RBox at={[0, 0, 0.05]} size={[0.035 * off + 0.001, 0.56, 0.02]} r={0.004} mat={clay("#FFF1E0")} shadow={false} /><RBox at={[0, 0, 0.05]} size={[0.54, 0.035 * off + 0.001, 0.02]} r={0.004} mat={clay("#FFF1E0")} shadow={false} /><RBox at={[0, 0.42, 0.06]} size={[0.74, 0.09, 0.14]} r={0.03} rot={[0, 0, (q > 0 ? -1 : 1) * -0.18 * al]} mat={clay("#6E4A8A")} /></group>)}
          <group position={[0, 0.62, 0.71]}><RBox at={[0, 0.02, 0]} size={[1.0, 0.92, 0.06]} r={0.28} mat={clay("#FFF1E0")} /><RBox at={[0, 0.0, 0.02]} size={[0.84, 0.78, 0.06]} r={0.24} mat={clay("#5A2A3E")} />{al > 0.05 ? <RBox at={[0, 0.29, 0.05]} size={[0.6, 0.12 * al, 0.03]} r={0.02} mat={clay("#FFFFFF")} shadow={false} /> : null}<Ball at={[0.26, 0.0, 0.06]} r={0.035} mat={metal("#E3B34C")} /></group></group>
        {/* the car */}
        <group position={[1.32, 0, -0.75]} rotation={[0, -0.28, 0]}><group rotation={[0, -Math.PI / 2, 0]}><Car at={[0, 0.02 * al * Math.abs(Math.sin(t * 9)), 0]} color="#5B8DEF" scale={0.98} /></group>
          {[-0.43, 0.43].map((q) => <group key={q} position={[q, 0.62, 1.34]}><Ball at={[0, 0, 0]} r={[0.18, 0.18, 0.09]} mat={clay("#FFF6D6", { emissive: "#FFE08A", glow: 1.4 })} shadow={false} />{al > 0.05 ? <Ball at={[-0.05, -0.02, 0.075]} r={[0.07 * al, 0.085 * al, 0.03]} mat={ink} shadow={false} /> : null}{al > 0.05 ? <RBox at={[0, 0.17, 0.03]} size={[0.42, 0.11 * al, 0.16]} r={0.04} rot={[0, 0, (q > 0 ? 1 : -1) * 0.3]} mat={clay("#3E6BC4")} /> : null}</group>)}
          {off > 0.6 ? <RBox at={[0, 0.4, 1.38]} size={[1.0, 0.12, 0.1]} r={0.04} mat={clay("#D5DAE6")} /> : <Tube name="fr-grin" pts={[[-0.4, 0.42, 1.36], [-0.2, 0.3, 1.42], [0, 0.265, 1.44], [0.2, 0.3, 1.42], [0.4, 0.42, 1.36]]} r={0.05} mat={clay("#F4F6FA")} />}{al > 0.3 ? [-0.24, -0.12, 0, 0.12, 0.24].map((q) => <RBox key={q} at={[q, 0.29 + 0.9 * q * q * 1.2, 1.47]} size={[0.018, 0.09, 0.02]} r={0.003} mat={clay("#2B2530")} shadow={false} />) : null}</group>
        <SLamp at={[0.32, 0, -2.3]} />
        <People t={t} at={[x, 0.0, 0.55]} yaw={stop ? 0.1 : 0.9} look={HERO} pose={{ ...(stop ? {} : { hip: w.hip - 0.05, feet: w.feet }), lean: stop ? 0 : 0.14, arms: stop ? [{ to: [-0.36, 1.14, 0.24], pole: [-1, -0.7, 0] }, { to: [0.36, 1.14, 0.24], pole: [1, -0.7, 0] }] : [{ to: [-0.24, 1.28, 0.3], pole: [-1, -0.6, 0] }, { to: [0.24, 1.28, 0.3], pole: [1, -0.6, 0] }], face: stop ? { smile: 0.7, brow: 0.7, blush: 0.8 } : { open: 0.4, brow: 1, worry: 0.7, sweat: t * 0.8 } }} aim={stop ? [0.2, 1.5, 4] : t % 1.6 < 0.8 ? [-1.1, 1.7, -0.8] : [1.3, 0.7, 0.6]} hs={0.65} hands={stop ? [{ i: 0, dir: [-0.8, 0.3, 0.5], up: [0, -1, 0.2], pose: "open" }, { i: 1, dir: [0.8, 0.3, 0.5], up: [0, -1, 0.2], pose: "open" }] : [{ i: 0, dir: [-0.1, 0.9, 0.3], up: [-0.3, 0.2, -1], pose: "open" }, { i: 1, dir: [0.1, 0.9, 0.3], up: [0.3, 0.2, -1], pose: "open" }]} onTorso={<RBox at={[0, 0.26, -0.2]} size={[0.3, 0.38, 0.17]} r={0.07} mat={clay("#EC5A92")} />} />
        <pointLight position={[0, 2.6, 2.8]} color="#FFDDB8" intensity={9} distance={7} decay={1.5} />
      </Dark>
      <Tag x={540} y={236} on={1} size={52}>վտանգ ու դեմքեր ամենուր</Tag>
    </>
  );
};
const kitGeo = () => build("fr-kit", () => { const o: Part[] = [{ g: BX(12, 5, 0.1), c: "#FBD9A8", at: [0, 2.2, -1.9] }, { g: BX(12, 0.1, 16.5), c: "#C98F6B", at: [0, -0.05, 5.75] }]; for (let i = 0; i < 16; i++) for (let j = 0; j < 5; j++) o.push({ g: BX(0.4, 0.24, 0.03, 0.008), c: (i * 3 + j) % 5 === 0 ? "#9AD6C6" : "#FFF6E6", at: [-3.2 + 0.42 * i + (j % 2 ? 0.21 : 0), 1.0 + 0.26 * j, -1.84] }); o.push({ g: BX(5, 0.9, 0.5, 0.02), c: "#1E9C8C", at: [0, 0.45, -1.6] }, { g: BX(5.1, 0.06, 0.56, 0.01), c: "#FFFFFF", at: [0, 0.92, -1.6] }, { g: BX(2.7, 0.07, 1.35, 0.03), c: "#C98F55", at: [0, 0.74, 0.32] }); for (const x of [-1.2, 1.2]) o.push({ g: BX(0.09, 0.72, 0.09, 0.02), c: "#A9703C", at: [x, 0.36, 0.85] });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) o.push({ g: BX(0.245, 0.008, 0.245), c: (i + j) % 2 ? "#F7F3EA" : "#7FA9DE", at: [-0.62 + 0.248 * i, 0.779, -0.06 + 0.248 * j] }); o.push({ g: CY(0.075, 0.14, 26, 0.085), c: "#E8765C", at: [0.78, 0.85, 0.12] }, { g: CY(0.072, 0.02, 26), c: "#5A3A28", at: [0.78, 0.915, 0.12] }, { g: new THREE.TorusGeometry(0.05, 0.014, 10, 24), c: "#E8765C", at: [0.88, 0.85, 0.12] }); return o; });
// breakfast: two olives and a slice of pepper
const Plate: React.FC<ShotP> = ({ t, T }) => {
  const d = [pop(t, T.twoD + 0.05), pop(t, T.dots - 0.05)], c = smooth((t - T.curve + 0.05) / 0.35), live = Math.min(1, pop(t, T.isFace - 0.12)), wink = bump(t, T.isFace + 0.22, 0.32), cam = shotAt(t, [{ at: 0, c: [0, 1.16, 0.05], h: 1.8, yaw: 0.18, pitch: 0.36, fov: 34 }, { at: T.twoD - 0.2, dur: 2.6, c: [0, 1.15, 0.1], h: 1.5, yaw: -0.04, pitch: 0.48 }]);
  const PL: V3 = [0, 0.8, 0.36], drop = (k: number) => 0.05 + 0.7 * (1 - Math.min(1, k)), fork = t > T.isFace - 0.05 ? 1 : 0;
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0.2]} area={1.7} floor={false} bg="#FBD9A8" ambient={0.76} shade={0.82} keyDir={[-2.6, 5, 4]}><Built g={kitGeo()} mat={painted(0.7)} />
        <group position={PL} rotation={[0.16 + 0.04 * live * Math.sin(t * 9), 0, 0.05 * live * Math.sin(t * 7)]}><Lathe at={[0, 0, 0]} name="fr-plate" pts={[[0, 0.012], [0.24, 0.012], [0.3, 0.03], [0.4, 0.06], [0.405, 0.05], [0.31, 0.012], [0.2, -0.01], [0, -0.01]]} mat={gloss("#FFFFFF")} /><mesh position={[0, 0.058, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#5B8DBE")}><torusGeometry args={[0.392, 0.009, 10, 64]} /></mesh>
          {[-1, 1].map((q, i) => d[i] > 0.02 ? <group key={q} position={[q * 0.115, drop(d[i]), -0.075]}><Ball at={[0, 0, 0]} r={[0.056, 0.045 * (i ? 1 - 0.75 * wink : 1), 0.056 * (i ? 1 - 0.8 * wink : 1)]} mat={gloss("#26202E")} /><Ball at={[-0.018, 0.036, -0.018]} r={0.011} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} /></group> : null)}
          <Tube name="fr-pep" pts={[[-0.165, 0.045, 0.06], [-0.1, 0.045, 0.135], [0, 0.045, 0.165], [0.1, 0.045, 0.135], [0.165, 0.045, 0.06]]} r={0.027} to={c} mat={gloss("#E0263A")} />{c > 0.02 ? <Ball at={[-0.165, 0.045, 0.06]} r={0.027} mat={gloss("#E0263A")} /> : null}{c > 0.98 ? <Ball at={[0.165, 0.045, 0.06]} r={0.027} mat={gloss("#E0263A")} /> : null}</group>
        <People t={t} at={[0, 0, -0.62]} look={HERO} pose={{ lean: lerp(0.26, 0.08, fork), arms: [{ to: mix3([-0.34, 0.86, 0.5], [-0.3, 1.2, 0.34], fork), pole: [-1, -0.4, 0] }, { to: mix3([0.36, 0.98, 0.42], [0.34, 1.34, 0.26], fork), pole: [1, -0.4, 0] }], face: fork ? { open: 0.75, brow: 1, worry: 0.3, blush: 0.6 } : { smile: 0.5, brow: 0.3 } }} aim={PL} hs={0.45} hands={[{ i: 0, dir: fork ? [-0.1, 0.9, 0.3] : [0.2, -0.2, 1], up: fork ? [-0.3, 0.2, -1] : [0, 1, 0.2], pose: "open" }, { i: 1, dir: fork ? [0.1, 0.9, 0.3] : [-0.4, 0.2, 0.8], up: fork ? [0.3, 0.2, -1] : [0.2, 0.9, 0], pose: fork ? "open" : "fist" }]}>{fork ? null : <group position={[0.33, 1.02, 0.52]} rotation={[0.9, 0, 0.35]}><Seg a={[0, -0.12, 0]} b={[0, 0.12, 0]} r={0.01} mat={metal()} />{[-0.02, 0, 0.02].map((x) => <Seg key={x} a={[x, 0.12, 0]} b={[x, 0.2, 0]} r={0.005} mat={metal()} />)}<Seg a={[-0.022, 0.125, 0]} b={[0.022, 0.125, 0]} r={0.008} mat={metal()} /></group>}</People>
      </Studio><Grade from={25} />
      <Tag x={540} y={236} on={lab(t, T.twoD, T.isFace - 0.2)} size={56}>{c > 0.02 ? "2 կետ + 1 կոր գիծ" : "2 կետ"}</Tag>
      <Tag x={540} y={236} on={pop(t, T.isFace - 0.1)} size={70} bg="#FFD43B">դեմք</Tag>
    </>
  );
};

// ================================================================ doubt: the map is not that simple
const WebCity: React.FC<ShotP> = ({ t, T }) => {
  const web = clamp01((t - T.no - 0.2) / 1.9), q = pop(t, T.doubt.start + 0.3) * (1 - ramp(t, T.no - 0.05, 0.2)), cam = shotAt(t, [{ at: 0, c: [0, 0.5, 0.4], h: 7.6, yaw: 0.5, pitch: 0.5, fov: 34 }, { at: T.doubt.start, dur: 3.0, c: [0, 0.4, 0.1], h: 8.2, yaw: 0.05, pitch: 0.8 }, { at: T.many - 0.5, dur: 1.4, c: [0, 0.4, 0.1], h: 8.7, yaw: -0.18, pitch: 0.9 }]);
  return (
    <>
      <Dark view={cam}><City t={t} web={web} almond={{ look: [0.5 * Math.sin(t * 2), 0.6] }}>{web > 0.02 ? WEB.map((p, i) => { const u = (((t * 0.42 + i * 0.37) % 1) + 1) % 1, a = along(`w${i}`, p, 0.13, u); return web * 2.2 - i * 0.11 < 0.9 ? null : <Ball key={i} at={[a.p[0], 0.08, a.p[2]]} r={0.075} mat={clay(SIG, { emissive: SIG, glow: 1.6 })} shadow={false} />; }) : null}</City></Dark>
      <Note on={1} x={t > T.many ? 715 : 800}>{t > T.many ? "սխեման պարզեցված է" : "մոդել"}</Note>
      <Tag x={540} y={236} on={q} size={62}>այսքան պա՞րզ է</Tag>
      <Tag x={540} y={236} on={lab(t, T.no - 0.05, T.many - 0.5)} size={80} bg={ALARM_L}>ոչ</Tag>
      <Tag x={540} y={236} on={pop(t, T.many - 0.3)} size={56}>ճանապարհները շատ են</Tag>
    </>
  );
};
// two scholars pull at the short road: wide or narrow?
const Quarrel: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.human - 0.3, A = Math.sin(t * 5.2), fat = 0.16 + 0.1 * A, sw = 0.5 * Math.sin(t * 5.2 + 0.4), cam = shotAt(t, [{ at: 0, c: [0, 2.0, -3], h: 8.2, yaw: 0.16, pitch: 0.24, fov: 36 }, { at: t0, dur: 3.6, c: [0, 2.35, -3], h: 6.6, yaw: -0.05, pitch: 0.18 }]), S = 5.2;
  const sci = (q: -1 | 1, look: ToyLook, front: string, extra: React.ReactNode, w: number) => { const at: V3 = [q * 2.75 + 0.35 * sw, -5.0, -5.4], yaw = -q * 0.42, h = local(at, yaw, [q * 1.35 + sw, 2.15 + 0.25 * q * A, -3.6]), hp: V3 = [h[0] / S, h[1] / S, h[2] / S]; return <People t={t} seed={q + 1} at={at} yaw={yaw} scale={S} look={look} pose={{ lean: 0.06, side: -q * 0.05 * w, arms: [{ to: [hp[0] - 0.05, hp[1] + 0.02, hp[2] - 0.05], pole: [-1, -0.7, 0] }, { to: [hp[0] + 0.05, hp[1] - 0.03, hp[2] - 0.06], pole: [1, -0.8, 0] }], face: { open: w > 0 ? 0.35 + 0.5 * w : 0, brow: 0.6, worry: -0.8, smile: -0.7, blush: 0.6 } }} aim={[-q * 2.6, 2.7, -4.6]} hs={0.75} onTorso={<CoatFront shirt={front} />} onHead={extra} hands={[{ i: 0, dir: [-q * 0.8, 0.3, 0.4], up: [0, 0.9, 0.2], pose: "fist" }, { i: 1, dir: [-q * 0.8, 0.3, 0.4], up: [0, 0.9, 0.2], pose: "fist" }]} />; };
  return (
    <>
      <Dark view={cam} at={[0, 0, -2]} area={8.5} light={1.9} ambient={0.7} moon={[0.0, 0.34, 2.4]}>
        {sci(-1, { top: "#FFFFFF", legs: "#4A5578", hair: "#8A5A35", style: "bun", logo: false }, "#1E9C8C", <Glasses />, A)}{sci(1, { top: "#FFFFFF", legs: "#4A5578", hair: "#D9D4DE", style: "short", logo: false, skin: "#EDB98F" }, "#EC5A92", <Tache c="#D9D4DE" />, -A)}
        {/* the short road between their hands */}
        {Array.from({ length: 7 }, (_, i) => { const u = (i + 0.5) / 7, x = lerp(-1.5, 1.5, u) + sw; return <RBox key={i} at={[x, 2.15 + 0.25 * A * (u * 2 - 1) - 0.18 * Math.sin(Math.PI * u), -3.5]} size={[0.34, 0.24 + Math.round(fat * 40) / 40 * 1.5, 0.09]} r={0.04} mat={gloss(ALARM, { emissive: ALARM, glow: 0.8 })} />; })}
        <City t={t} web={1} shortHot={Math.max(0.35, 1 + 0.75 * A)} almond={{ look: [0.5 * A, 1] }} />
        <QMark at={[sw * 0.6, 3.45 + 0.1 * Math.sin(t * 3), -3.7]} s={1.15 * pop(t, T.much - 0.2)} rot={[0, 0.25 * Math.sin(t * 2), 0]} c="#FFC91F" />
        <pointLight position={[0, 5.5, 1.5]} color="#FFE3C4" intensity={40} distance={14} decay={1.4} />
      </Dark>
      <Note on={1} x={715} y={1066}>սխեման պարզեցված է</Note>
      <Tag x={540} y={236} on={pop(t, T.much - 0.2)} size={56} bg={ALARM_L}>դեռ վիճում են</Tag>
    </>
  );
};
// the race once more: she still reads the conditions when the heart is through the tape
const Paper: React.FC<{ at: V3; rot: V3; s?: number }> = ({ at, rot, s = 1 }) => <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[0.36, 0.48, 0.012]} r={0.005} mat={clay("#FFFFFF")} />{[-1, 1].map((q) => <React.Fragment key={q}>{Array.from({ length: 6 }, (_, i) => <RBox key={i} at={[0.02, 0.17 - 0.065 * i, q * 0.009]} size={[i % 3 === 2 ? 0.16 : 0.25, 0.018, 0.006]} r={0.002} mat={clay("#9AA3BE")} shadow={false} />)}</React.Fragment>)}</group>;
const Race2: React.FC<ShotP> = ({ t, T }) => {
  const Z0 = -6.95, t0 = T.react - 0.15, tH = T.begin + 0.62, got = T.aware + 0.95, h = clamp01((t - t0) / (tH - t0)), after = smooth((t - tH) / 0.5), hz = lerp(Z0, 0.15, h * h * (1.6 - 0.6 * h)) + 0.7 * after, b = smooth((t - got - 0.25) / 1.6), bz = lerp(Z0, -4.4, b), lit = Math.min(1, pop(t, got)), done = h >= 1 ? Math.min(1, pop(t, tH + 0.02)) : 0, read = t < got ? 1 : 0;
  const cutF = tH - 0.55, st = t < cutF;
  const cam = st ? shotAt(t, [{ at: 0, c: [0.02, 0.86, Z0 + 0.1], h: 2.35, yaw: -0.12, pitch: 0.06, fov: 36 }, { at: T.butD - 0.1, dur: 2.0, c: [-0.02, 0.86, Z0 + 0.1], h: 1.95, yaw: 0.06, pitch: 0.06 }, { at: t0, dur: 0.9, c: [0.2, 0.95, Math.max(Z0 + 0.1, hz - 0.2)], h: 2.5, yaw: 0.12, pitch: 0.05 }]) : shotAt(t, [{ at: 0, c: [0.16, 1.02, 0.3], h: 2.6, yaw: 0.12, pitch: 0.08, fov: 36 }, { at: cutF, dur: 3.6, c: [0.04, 1.08, 0.5], h: 2.4, yaw: -0.1, pitch: 0.11 }]);
  const H1 = screenOf([TRK, 1.5, hz], cam), B1 = screenOf([-TRK, 1.35, bz], cam), hb: [V3, V3] = [[0.38, 0.62, -0.2], [0.38, 0.62, 0.2]];
  return (
    <>
      <Stadium view={cam} t={t} dusk loud={h >= 1 ? 1 : 0.35} at={[0, 0.8, st ? Math.max(Z0 + 0.5, hz) : 0]}>
        <HeartRunner at={[TRK, 0.05 * (h <= 0 ? Math.abs(Math.sin(t * 7)) : 0), hz]} ph={hz * 0.95} run={h > 0 && h < 1 ? 1 : 0} t={t} cheer={done} yaw={-0.12 * after} />
        <BulbRunner at={[-TRK, 0, bz]} ph={bz * 1.15} run={b > 0 && b < 1 ? 1 : 0} on={lit} hold={read ? hb : undefined} look={read ? [0.6 * Math.sin(t * 3), -1.4] : undefined}>
          {read ? <group rotation={[0, Math.PI / 2, 0]}><Paper at={[0, 0.64, 0.42]} rot={[-0.55, 0, 0]} /></group> : null}<group position={[0.0, 0.86, 0]} rotation={[0, Math.PI / 2, 0]}>{[-1, 1].map((q) => <mesh key={q} position={[q * 0.075, 0.0, 0.285]} material={gloss("#3B3642")}><torusGeometry args={[0.062, 0.009, 10, 32]} /></mesh>)}<Seg a={[-0.014, 0, 0.288]} b={[0.014, 0, 0.288]} r={0.008} mat={gloss("#3B3642")} /></group>
        </BulbRunner>
        {h > 0 && h < 1 ? <Soft color="#F0C4A0" pts={Array.from({ length: 10 }, (_, i) => { const u = (t * 2.4 + i / 10) % 1; return { p: [TRK + 0.2 * Math.sin(i * 3), 0.08 + 0.2 * u, hz - 0.3 - 1.4 * u] as V3, r: 0.08 + 0.24 * u, a: 0.65 * (1 - u) }; })} /> : null}
        {h < 1 ? <RBox at={[0, 0.82, 0.05]} size={[3.4, 0.09, 0.012]} r={0.004} mat={clay("#FFFFFF")} /> : t < tH + 1.2 ? [-1, 1].map((q) => <RBox key={q} at={[TRK + q * (0.62 + 0.5 * (t - tH)), 0.95 + 0.7 * (t - tH) - 1.2 * (t - tH) ** 2, hz - 0.1]} size={[0.8, 0.09, 0.012]} r={0.004} rot={[0, q * 0.7, q * (0.4 + 2 * (t - tH))]} mat={clay("#FFFFFF")} />) : null}
        <Confetti t={t - tH} at={[TRK * 0.6, 1.1, 0.3]} />
      </Stadium>
      <Tag x={540} y={236} on={lab(t, T.butD + 0.3, T.react - 0.1)} size={56} bg={CALM_L}>լավ հիմնավորված է</Tag>
      <Tag x={540} y={236} on={pop(t, T.can - 0.05)} size={52} bg="#FFD43B">կարող են ավելի շուտ սկսվել</Tag>
      {st ? null : <><Tag x={lim(H1.x - 540, 170) + 540} y={Math.max(360, H1.y - 40)} on={pop(t, tH - 0.05)} size={44} bg={ALARM_L}>մարմնի ռեակցիա</Tag><Tag x={Math.max(345, B1.x + 40)} y={Math.max(440, B1.y - 50)} on={pop(t, got)} size={36} bg={CALM_L}>գիտակցված գնահատում</Tag></>}
      <Note on={1} x={850} y={1066}>օրինակ</Note>
    </>
  );
};
const BAL = "#8A6FC2";
// a balloon, and what is left of it
const Balloon: React.FC<{ at: V3; t: number; t0: number; s?: number; tie: V3 }> = ({ at, t, t0, s = 1, tie }) => {
  const u = t - t0;
  if (u > 1.2) return null;
  return u < 0 ? <group><group position={at} scale={s} rotation={[0, 0, 0.05 * Math.sin(t * 2)]}><Lathe at={[0, -0.34, 0]} name="fr-ball" pts={[[0, 0], [0.03, 0.01], [0.17, 0.12], [0.265, 0.32], [0.25, 0.5], [0.13, 0.62], [0, 0.65]]} mat={gloss(BAL)} /><mesh position={[0, -0.355, 0]} material={gloss("#6E55A3")}><coneGeometry args={[0.035, 0.05, 16]} /></mesh><Ball at={[-0.09, 0.1, 0.2]} r={[0.035, 0.07, 0.02]} rot={[0, 0, -0.4]} mat={clay("#FFFFFF", { opacity: 0.6 })} shadow={false} /></group><Tube name={`fr-str${tie.join()}`} pts={[[at[0], at[1] - 0.37 * s, at[2]], [at[0] + 0.03, (at[1] + tie[1]) / 2, at[2]], tie]} r={0.006} mat={clay("#6E6676")} shadow={false} /></group>
    : <group position={at}>{u < 0.3 ? Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = 0.22 + 1.1 * u; return <Seg key={i} a={[Math.cos(a) * r, Math.sin(a) * r, 0]} b={[Math.cos(a) * (r + 0.2 - 0.5 * u), Math.sin(a) * (r + 0.2 - 0.5 * u), 0]} r={0.026} mat={clay("#FFE27A", { emissive: SIG, glow: 0.8 })} shadow={false} />; }) : null}
      {Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + 0.3, v = 1.1 + 0.6 * random(`bp${i}`), e = (1 - Math.exp(-3 * u)) / 3; return <Ball key={i} at={[Math.cos(a) * v * e * 1.6, Math.sin(a) * v * e * 1.6 - 1.1 * u * u, 0.1 * (i % 3)]} r={[0.075, 0.045, 0.012]} rot={[u * 6 + i, u * 4, i]} mat={gloss(BAL)} />; })}</group>;
};
const PARTY = "#F6D7A6";
const partyGeo = () => build("fr-party", () => {
  const o: Part[] = [{ g: BX(12, 7, 0.1), c: PARTY, at: [0, 2.4, -1.5] }, { g: BX(12, 1.0, 0.04), c: "#EFA98A", at: [0, 0.5, -1.44] }, { g: BX(12, 0.05, 0.06), c: "#FFFFFF", at: [0, 1.02, -1.43] }, { g: BX(12, 0.1, 16.2), c: "#B97F55", at: [0, -0.05, 5.9] }];
  for (let i = 0; i < 13; i++) { const x = -2.6 + 0.44 * i, y = 2.5 - 0.22 * Math.sin(Math.PI * ((i % 6.5) / 6.5)); o.push({ g: new THREE.ConeGeometry(0.15, 0.3, 3), c: ["#EC5A92", "#1E9C8C", "#FFC91F", "#5B8DBE"][i % 4], at: [x, y, -1.38], rot: [0, 0, Math.PI] }); }
  // the table with the cake
  o.push({ g: BX(1.5, 0.06, 0.7, 0.02), c: "#FFFFFF", at: [1.5, 0.78, -0.85] }, { g: BX(1.52, 0.3, 0.72, 0.02), c: "#EC5A92", at: [1.5, 0.66, -0.85] }); for (let i = 0; i < 9; i++) o.push({ g: sp(), c: "#EC5A92", at: [0.8 + 0.175 * i, 0.5, -0.49], s: [0.088, 0.07, 0.02] }); for (const x of [0.85, 2.15]) o.push({ g: BX(0.07, 0.5, 0.07), c: "#A9703C", at: [x, 0.25, -0.6] });
  o.push({ g: CY(0.27, 0.03, 40), c: "#FFFFFF", at: [1.35, 0.83, -0.8] }, { g: CY(0.22, 0.16, 40), c: "#FFF3E4", at: [1.35, 0.92, -0.8] }, { g: CY(0.15, 0.13, 36), c: "#F6B0C2", at: [1.35, 1.06, -0.8] }); for (let i = 0; i < 10; i++) o.push({ g: sp(), c: "#F6B0C2", at: [1.35 + 0.205 * Math.cos(i * 0.628), 1.0, -0.8 + 0.205 * Math.sin(i * 0.628)], s: [0.035, 0.035, 0.035] }); for (let i = 0; i < 4; i++) o.push({ g: CY(0.011, 0.12, 8), c: ["#5B8DBE", "#FFC91F"][i % 2], at: [1.35 + 0.07 * Math.cos(i * 1.57), 1.18, -0.8 + 0.07 * Math.sin(i * 1.57)] }, { g: sp(), c: "#FFB02E", at: [1.35 + 0.07 * Math.cos(i * 1.57), 1.26, -0.8 + 0.07 * Math.sin(i * 1.57)], s: [0.014, 0.026, 0.014] });
  return o;
});
const PHat: React.FC<{ c?: string }> = ({ c = "#5B8DBE" }) => <group position={[0, 0.2, -0.02]} rotation={[-0.12, 0, -0.14]}><mesh position={[0, 0.13, 0]} material={gloss(c)} castShadow><coneGeometry args={[0.13, 0.32, 30]} /></mesh>{[0.05, 0.13].map((y, i) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#FFC91F")}><torusGeometry args={[0.105 - 0.4 * (y - 0.05) - 0.002 * i, 0.012, 8, 30]} /></mesh>)}<Ball at={[0, 0.3, 0]} r={0.042} mat={clay("#FFFFFF", { rough: 0.9 })} /></group>;
const Pop: React.FC<ShotP> = ({ t, T }) => {
  const b0 = T.burst + 0.3, u = t - b0, j = u > 0 ? Math.sin(Math.PI * clamp01((u - 0.02) / 1.05)) : 0, up = u > 0.02 && u < 1.1, cam = shotAt(t, [{ at: 0, c: [-0.08, 1.12, 0], h: 2.5, yaw: 0.2, pitch: 0.05, fov: 36 }, { at: T.ex, dur: 0.9, c: [-0.08, 1.16, 0], h: 2.2, yaw: 0.04 }, { at: b0, dur: 0.2, c: [-0.05, 1.32, 0], h: 2.45, yaw: 0 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg={PARTY} ambient={0.78} shade={0.8}><Built g={partyGeo()} mat={painted(0.8)} />
        <Balloon at={[-0.66, 1.62, 0.15]} t={t} t0={b0} s={1.15} tie={[-0.72, 0.62, 0.2]} /><Balloon at={[2.05, 2.2, -0.9]} t={t} t0={999} s={0.9} tie={[2.05, 0.85, -0.9]} /><Balloon at={[-1.62, 2.1, -0.9]} t={t} t0={999} s={0.95} tie={[-1.6, 0.2, -0.9]} />
        {/* the small one with the needle */}
        <People t={t} at={[-1.04, 0, 0.3]} yaw={0.55} scale={0.62} look={{ top: "#EC5A92", legs: "#5B8DBE", hair: "#8A5A35", style: "bun", logo: false }} pose={{ arms: [{ swing: 0.05, bend: 0.3 }, { to: mix3([0.2, 1.2, 0.3], [0.2, 1.74, 0.22], smooth((t - b0 + 0.45) / 0.4)), pole: [1, -0.4, 0] }], head: { pitch: -0.25, yaw: 0.15 }, face: { smile: 1, brow: 0.8, blush: 0.8 } }} eyes={{ pitch: 0.3 }}>{t > b0 - 0.5 ? <group position={mix3([0.2, 1.24, 0.34], [0.2, 1.78, 0.27], smooth((t - b0 + 0.45) / 0.4))}><Seg a={[0, 0, 0]} b={[0.05, 0.24, 0.02]} r={0.009} r2={0.003} mat={metal("#C9CED6")} /><Ball at={[0, 0, 0]} r={0.034} mat={gloss(RED)} /></group> : null}</People>
        <People t={t} at={[0.42, 0.42 * j, 0.1]} yaw={-0.25} look={HERO} onHead={<PHat />} pose={{ feet: up ? [{ p: [-0.17, 0.12 + 0.12 * j, -0.05], pitch: 0.5 }, { p: [0.17, 0.2 + 0.1 * j, 0.1], pitch: 0.3 }] : undefined, arms: up ? [{ to: [-0.46, 1.52, 0.1], pole: [-1, 0.2, 0] }, { to: [0.46, 1.52, 0.1], pole: [1, 0.2, 0] }] : [{ to: [-0.12, 1.12, 0.3], pole: [-1, -0.6, 0] }, { to: [0.12, 1.12, 0.3], pole: [1, -0.6, 0] }], head: { pitch: up ? -0.1 : 0.12, roll: up ? 0.1 : 0 }, face: up ? { open: 1, brow: 1, worry: 0.4 } : { smile: 0.9 } }} eyes={up ? {} : { pitch: -0.3 }} hands={up ? [{ i: 0, dir: [-0.9, 0.5, 0], up: [0, 0, -1], pose: "open" }, { i: 1, dir: [0.9, 0.5, 0], up: [0, 0, -1], pose: "open" }] : [{ i: 0, dir: [0.4, 0.1, 1], up: [-0.5, 1, 0], pose: "open" }, { i: 1, dir: [-0.4, 0.1, 1], up: [0.5, 1, 0], pose: "open" }]}>{up ? null : <group position={[0, 1.14, 0.42]}><Lathe at={[0, 0, 0]} name="fr-cake" pts={[[0, 0], [0.14, 0], [0.15, 0.01], [0.14, 0.02], [0, 0.02]]} mat={gloss("#FFFFFF")} /><mesh position={[0, 0.07, 0]} material={clay("#F6B0C2")} castShadow><cylinderGeometry args={[0.1, 0.1, 0.1, 30]} /></mesh><Ball at={[0, 0.14, 0]} r={0.028} mat={gloss(RED)} /></group>}</People>
        {up ? <group position={[0.42 + 0.5 * u, 1.2 + 1.5 * u - 1.9 * u * u, 0.5]} rotation={[u * 5, 0, u * 7]}><mesh material={clay("#F6B0C2")} castShadow><cylinderGeometry args={[0.1, 0.1, 0.1, 30]} /></mesh><Ball at={[0, 0.07, 0]} r={0.028} mat={gloss(RED)} /></group> : null}
      </Studio><Grade from={25} />
      <Tag x={540} y={236} on={pop(t, b0)} size={76} bg="#FFD43B">պա՜խ</Tag>
    </>
  );
};
// the short way of the startle: ear, brainstem, muscles
const LOOPS: V3[] = [[-1.35, 0.1, 0.5], [-0.9, -0.06, 0.52], [-0.52, -0.16, 0.5], [-0.28, -0.26, 0.46], [-0.27, -0.6, 0.4], [-0.33, -1.1, 0.36], [-0.35, -1.7, 0.36]];
const Stem: React.FC<ShotP> = ({ t, T }) => {
  const k = clamp01((t - T.stem + 0.05) / 0.9), on = pop(t, T.stem - 0.1), again = ((t - T.reflex) * 1.6) % 1, jolt = 0.05 * bump(t, T.stem + 0.8, 0.3), cam = shotAt(t, [{ at: 0, c: [-0.05, 0.05, 0.2], h: 3.2, yaw: -0.24, pitch: 0.04, fov: 34 }, { at: T.stem - 0.2, dur: 1.5, c: [-0.15, -0.26, 0.3], h: 2.35, yaw: 0.06 }]), s = screenOf([-0.26, -0.42, 0.45], cam), p = curveAt(LOOPS, k < 1 ? k : Math.max(0, again));
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={1.9} floor={false} bg={PARTY} ambient={0.8} shade={0.75}>
        <group position={[0, -1.6, -1.2]} scale={1.25}><Built g={partyGeo()} mat={painted(0.8)} /></group>
        <group position={[0, jolt, 0]}><HeadSection brainFace={null} open>
          <Ball at={[0.72, 0.1, 0.06]} r={[0.1, 0.105, 0.1]} mat={gloss("#FFFFFF")} /><Ball at={[0.79, 0.1, 0.09]} r={[0.03, 0.04, 0.07]} mat={gloss("#17141C")} />
          <Ball at={[-0.26, -0.3, 0.2]} r={[0.15, 0.36, 0.13]} rot={[0, 0, 0.1]} mat={gloss("#FFCF4A", { emissive: SIG, glow: r10(0.25 + 0.45 * on * (0.5 + 0.5 * Math.sin(t * 9))) })} />
          <Tube name="fr-loop" pts={LOOPS} r={0.026} to={k} mat={clay("#FFF3CF", { emissive: SIG, glow: 0.4 })} /><Ball at={p} r={0.06} mat={clay(SIG, { emissive: SIG, glow: 1 })} shadow={false} />
          {/* the party hat of the last picture */}
          <group position={[-0.12, 1.12, -0.1]} rotation={[0, 0, 0.16]}><mesh position={[0, 0.38, 0]} material={gloss("#5B8DBE")} castShadow><coneGeometry args={[0.42, 0.95, 40]} /></mesh>{[0.1, 0.34].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#FFC91F")}><torusGeometry args={[0.36 - 0.44 * (y - 0.1), 0.035, 10, 40]} /></mesh>)}<Ball at={[0, 0.88, 0]} r={0.12} mat={clay("#FFFFFF", { rough: 0.9 })} /></group>
        </HeadSection></group>
        {[0, 1].map((i) => { const u = (t * 1.3 + i * 0.5) % 1; return <Arcs key={i} at={[-1.75 + 0.32 * u, 0.12, 0.45]} dir={[1, 0, 0]} s={0.36} k={Math.min(1, u * 5) * (1 - u)} />; })}
      </Studio><Grade from={25} />
      <Call p={[-0.26, -0.42, 0.45]} view={cam} x={Math.min(760, s.x + 330)} y={s.y + 190} on={pop(t, T.stem)} bg="#FFD43B" size={52}>ուղեղի բուն</Call>
      <Tag x={540} y={236} on={pop(t, T.reflex - 0.05)} size={62}>ցնցման ռեֆլեքս</Tag>
    </>
  );
};
const RatPop: React.FC<ShotP> = ({ t, T }) => {
  const b0 = T.ratsD + 0.55, u = t - b0, j = u > 0 ? Math.sin(Math.PI * clamp01(u / 0.75)) : 0, up = u > 0 && u < 0.75, ms = pop(t, T.eight - 0.15), cam = shotAt(t, [{ at: 0, c: [0.1, 0.58, 0], h: 2.0, yaw: 0.2, pitch: 0.05, fov: 36 }, { at: T.ratsD - 0.1, dur: 3.4, c: [0.12, 0.56, 0], h: 1.68, yaw: -0.06 }]);
  return (
    <>
      <Lab view={cam} at={[0, 0.6, 0]} area={1.8}>
        <RBox at={[0, -0.5, 0.2]} size={[3.6, 1.0, 1.5]} r={0.04} mat={clay("#E8F0F4")} />
        <Rat at={[-0.32, 0, 0.1]} yaw={0.25} s={1.7} t={t} run={up ? 0 : 0.3} jump={1.15 * j} scared={up || u > 0 ? 1 : 0} />
        <Balloon at={[0.72, 0.86, 0.1]} t={t} t0={b0} s={0.85} tie={[0.74, 0.02, 0.1]} />
        {/* a stopwatch */}
        <group position={[0.74, 0.62, -0.1]} scale={0.36 * ms}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#C9CED6")} castShadow><cylinderGeometry args={[1.12, 1.12, 0.24, 60]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF")}><cylinderGeometry args={[0.97, 0.97, 0.24, 60]} /></mesh><RBox at={[0, 1.25, 0]} size={[0.28, 0.3, 0.2]} r={0.05} mat={metal("#C9CED6")} />{Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.82 * Math.sin((i * Math.PI) / 6), 0.82 * Math.cos((i * Math.PI) / 6), 0.16]} size={[0.05, 0.14, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay(INKY.dark)} shadow={false} />)}<Seg a={[0, 0, 0.2]} b={[0.68 * Math.sin(0.3), 0.68 * Math.cos(0.3), 0.2]} r={0.045} mat={clay(RED)} shadow={false} /><Ball at={[0, 0, 0.2]} r={0.08} mat={clay(RED)} shadow={false} /></group>
      </Lab>
      <Tag x={540} y={236} on={pop(t, T.ratsD - 0.05)} size={46}>{t > T.eight - 0.1 ? "առնետներ՝ մոտ 8 միլիվայրկյան" : "առնետներ"}</Tag>
    </>
  );
};

// ================================================================ the long video
const Drop: React.FC<{ at: V3; s: number; t: number }> = ({ at, s, t }) => <group position={at} rotation={[0, 0, 0.2 * Math.sin(t * 9)]} scale={s}><Lathe at={[0, -0.12, 0]} name="fr-drop" pts={[[0, 0], [0.09, 0.02], [0.13, 0.1], [0.09, 0.2], [0.03, 0.29], [0, 0.33]]} mat={gloss(ALARM, { emissive: ALARM, glow: 0.2 })} /><FaceK at={[0, 0.0, 0.125]} s={0.85} open={0.7} /></group>;
const Adrenal: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.adr + 0.45) / 0.6), sh = k * 0.008 * Math.sin(t * 53), cam = shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 2.2, yaw: 0.26, pitch: 0.05, fov: 36 }, { at: T.ptr.start, dur: 2.6, c: [-0.06, 1.2, 0], h: 1.72, yaw: -0.06 }]), P = [-0.12, 0, 0.35] as V3;
  return (
    <>
      <Room view={cam} k={0.8} at={[0, 1, 0]} area={2}>
        <Bedroom k={0.8} t={t} table={[-0.98, 0, -1.0]} win={[-0.98, 1.82, WALLZ]} />
        <People t={t} at={[P[0] + sh, 0, P[2]]} look={PJ} pose={{ hip: -0.03, feet: [{ p: [-0.1 - sh, 0, 0] }, { p: [0.1 + sh, 0, 0] }], arms: [{ to: [-0.34 + sh, 1.18, 0.26], pole: [-1, -0.6, 0] }, { to: [0.34 - sh, 1.18, 0.26], pole: [1, -0.6, 0] }], head: { yaw: 0.1 * Math.sin(t * 3) }, face: { smile: -0.5, worry: 0.7, brow: 1, blush: 0.9, sweat: t } }} aim={[P[0] + 0.7 * Math.cos(t * 2.2), 1.3 + 0.3 * Math.sin(t * 1.7), 1.2]} hs={0.35} hands={[{ i: 0, dir: [-0.4, 0.3, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [0.4, 0.3, 1], up: [0, 1, 0], pose: "open" }]} />
        {Array.from({ length: 13 }, (_, i) => { const u = (t * 0.42 + i / 13) % 1, a = u * Math.PI * 4 + i * 0.6, y = 0.3 + 1.6 * u; return <Drop key={i} at={[P[0] + Math.cos(a) * 0.54, y, P[2] + Math.sin(a) * 0.5]} s={0.95 * k * Math.min(1, u * 8, (1 - u) * 8)} t={t + i} />; })}
      </Room>
      <Tag x={540} y={236} on={pop(t, T.adr - 0.05)} size={64} bg={ALARM_L}>ադրենալին</Tag>
    </>
  );
};
// an hourglass with pink sand: k = how much is still in the upper half
const Hourglass: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const w = clay(WOOD), sand = gloss(ALARM, { emissive: ALARM, glow: 0.3 }), H1 = 0.235, r1 = (y: number) => 0.022 + 0.135 * Math.sqrt(clamp01(y / H1)), h = Math.max(0.02, H1 * k * 0.92), g = 0.05 + 0.14 * (1 - k);
  return (
    <group>
      {[0.02, 0.56].map((y) => <mesh key={y} position={[0, y, 0]} material={w} castShadow><cylinderGeometry args={[0.2, 0.2, 0.045, 40]} /></mesh>)}{[0.5, 2.6, 4.7].map((q) => <Seg key={q} a={[0.172 * Math.cos(q), 0.03, 0.172 * Math.sin(q)]} b={[0.172 * Math.cos(q), 0.55, 0.172 * Math.sin(q)]} r={0.013} mat={w} />)}
      <mesh position={[0, 0.29 + h / 2, 0]} material={sand}><cylinderGeometry args={[r1(h) * 0.93, 0.014, h, 36]} /></mesh><mesh position={[0, 0.05 + g / 2, 0]} material={sand}><coneGeometry args={[0.135, g, 36]} /></mesh>
      <Seg a={[0, 0.29, 0]} b={[0, 0.07, 0]} r={0.006 + 0.0015 * Math.sin(t * 31)} mat={sand} shadow={false} />
      <Lathe at={[0, 0.045, 0]} name="fr-hglass" pts={[[0.13, 0], [0.158, 0.05], [0.14, 0.13], [0.06, 0.21], [0.022, 0.245], [0.06, 0.28], [0.14, 0.36], [0.158, 0.44], [0.13, 0.49]]} mat={clay("#FFFFFF", { opacity: 0.28, rough: 0.06, coat: 1, env: 1.3, side: THREE.DoubleSide })} shadow={false} />
    </group>
  );
};
const Still: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.whyP, lv = lerp(0.92, 0.55, clamp01(u / 4.4)), beat = beatK(t, 2.5), cam = shotAt(t, [{ at: 0, c: [0.12, 1.22, -0.3], h: 2.1, yaw: 0.14, pitch: 0.05, fov: 38 }, { at: T.whyP - 0.1, dur: 2.2, c: [0.16, 1.24, -0.3], h: 1.95, yaw: 0.0, pitch: 0.05 }, { at: T.only2 - 1.1, c: [-0.08, 1.16, 0.42], h: 1.44, yaw: 0.4, pitch: 0.06, fov: 36 }, { at: T.only2 - 1.1, dur: 2.4, c: [-0.05, 1.17, 0.42], h: 1.32, yaw: 0.28, pitch: 0.06 }]);
  return (
    <>
      <Room view={cam} k={1}>
        <Bedroom k={1} t={t} table={LAMPT} win={[-9, 1.86, WALLZ]} flip clock={0.6 + u * 2.4} clockAt={[-0.3, 1.86, -1.42]} sway={t > T.only2 - 0.2 ? 2.2 : 0} />
        <InBed t={t} up={0.35} shake={1.8} heart={0.72 + 0.05 * beat} leap={0.2} hz={2.5} aim={t > T.only2 - 0.3 ? GOWNHEAD : [0.2, 1.1, 1.2]} hs={0.5} eyes={{ open: 0.75 }} face={{ smile: -0.6, worry: 0.5, blush: 0.8, sweat: t * 0.8 }}>
          {/* how much of it is left: goes down slowly */}
          <group position={[0.3, 0.68, 0.62]} rotation={[0, -BEDYAW + 0.3, 0]} scale={0.78}><Hourglass k={lv} t={t} /></group>
        </InBed>
      </Room>
      <Tag x={540} y={236} on={pop(t, T.once - 0.1)} size={56}>միանգամից չի անցնում</Tag>
      <Note on={pop(t, T.whyP + 0.3)} x={850} y={1064}>օրինակ</Note>
    </>
  );
};
// the two of them on the sofa, from behind
const Watch: React.FC<ShotP> = ({ t, T }) => {
  const k = pop(t, T.look - 0.05), cam = shotAt(t, [{ at: 0, c: [0, 1.4, 0], h: 2.75, yaw: 0.16, pitch: 0.08, fov: 36 }, { at: T.look - 0.2, dur: 2.8, c: [0, 1.42, 0], h: 2.4, yaw: -0.05, pitch: 0.06 }]), s = screenOf([0.3, 1.68, -1.05], cam), fl = 0.85 + 0.15 * Math.sin(t * 9);
  return (
    <>
      <Room view={cam} k={0.0} at={[0, 1, -0.4]} area={2.4} light={1.2} ambient={0.5}>
        <RBox at={[0, 2.4, -1.5]} size={[12, 5.4, 0.1]} mat={clay("#3A2F6B")} shadow={false} /><RBox at={[0, -0.05, 6]} size={[12, 0.1, 16]} mat={clay("#4A3A5C")} /><RBox at={[0, 0.07, -1.42]} size={[12, 0.15, 0.05]} mat={clay("#6A5CA8")} />
        <RBox at={[0, 0.3, -1.12]} size={[2.3, 0.56, 0.42]} r={0.03} mat={clay("#8A5A48")} />{[-0.57, 0.57].map((x) => <RBox key={x} at={[x, 0.3, -0.9]} size={[1.0, 0.42, 0.03]} r={0.015} mat={clay("#9C6A54")} />)}
        <Pool at={[0, 1.6, -1.42]} r={[2.6, 1.9]} up c="#FFB48A" k={0.55 * fl} />
        <RBox at={[0, 1.62, -1.14]} size={[2.3, 1.5, 0.1]} r={0.05} mat={clay("#1E1A2A", { rough: 0.35, coat: 0.4 })} /><RBox at={[0, 1.63, -1.085]} size={[2.16, 1.34, 0.02]} r={0.01} mat={clay("#EFC79B", { emissive: "#EFC79B", glow: 0.75 })} shadow={false} /><RBox at={[0, 0.72, -1.14]} size={[0.6, 0.3, 0.2]} r={0.02} mat={clay("#1E1A2A")} />
        <group position={[0, 0, -1.0]}><Gown at={[-0.55, 0.92, 0]} k={1} t={t} s={0.66} stick={false} /></group>
        {/* the sofa, he, and the siren with its nightcap */}
        <RBox at={[0, 0.46, 0.98]} size={[2.1, 0.92, 0.26]} r={0.11} mat={clay("#1E9C8C", { rough: 0.9 })} />{[-1, 1].map((q) => <RBox key={q} at={[q * 1.06, 0.36, 0.62]} size={[0.24, 0.72, 0.85]} r={0.1} mat={clay("#17806F", { rough: 0.9 })} />)}<RBox at={[0, 0.3, 0.6]} size={[1.9, 0.28, 0.7]} r={0.08} mat={clay("#1E9C8C", { rough: 0.9 })} />
        <People at={[-0.42, 0.02, 0.62]} yaw={Math.PI - 0.1} look={HERO} pose={{ hip: -0.38, lean: -0.05, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: [{ to: [-0.12, 0.72, 0.34], pole: [-1, -0.4, 0] }, { to: [0.14, 0.95 + 0.14 * Math.abs(Math.sin(t * 2.4)), 0.32], pole: [1, -0.4, 0] }], head: { roll: 0.08 * Math.sin(t * 1.4) } }} />
        <group rotation={[0, 0, 0]}><Almond bare at={[0.44, 0.02, 0.62]} s={0.78} t={t} alarm={0} yaw={Math.PI + 0.12} tilt={0.05 * Math.sin(t * 1.7)} /></group>
        <pointLight position={[0, 1.5, -0.3]} color="#FFC79A" intensity={r10(2.6 * fl)} distance={3.4} decay={1.3} />
      </Room>
      <div style={{ position: "absolute", left: s.x - 80, top: s.y - 80, width: 160, height: 160, borderRadius: "50%", background: ALARM, border: "9px solid #2E2933", boxSizing: "border-box", transform: `scale(${k * (1 + 0.05 * Math.sin(t * 5))})` }}><svg width={142} height={142} viewBox="-71 -71 142 142"><path d="M -19 -34 L 41 0 L -19 34 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" /></svg></div>
      <Tag x={540} y={236} on={pop(t, T.look)} size={66} bg="#FFD43B">երկար տեսանյութ</Tag>
      <Tag x={540} y={1050} on={pop(t, T.look + 0.35)} size={42}>Վեբինար 1 · «Ապուշ ուղեղը»</Tag>
    </>
  );
};

// ================================================================ takeaway
const Check: React.FC<{ at: V3; s: number }> = ({ at, s }) => s <= 0.02 ? null : <group position={at} scale={s}><Seg a={[-0.11, 0.01, 0]} b={[-0.03, -0.08, 0]} r={0.03} mat={gloss("#2FB58C", { emissive: "#1E9C8C", glow: 0.3 })} /><Seg a={[-0.03, -0.08, 0]} b={[0.13, 0.12, 0]} r={0.03} mat={gloss("#2FB58C", { emissive: "#1E9C8C", glow: 0.3 })} /></group>;
const Safe: React.FC<ShotP> = ({ t, T }) => {
  const g0 = T.gown2 + 0.25, b0 = T.pop2 + 0.05, j1 = bump(t, g0, 0.45), j2 = bump(t, b0 + 0.06, 0.65), up = j1 > 0.05 || j2 > 0.05, al = pop(t, g0 - 0.05), zz = pop(t, b0 + 0.05), shy = t > T.shame - 0.35;
  const cam = shotAt(t, [{ at: 0, c: [0.12, 1.22, 0], h: 2.5, yaw: 0.2, pitch: 0.05, fov: 36 }, { at: T.take.start, dur: 1.3, c: [0.14, 1.28, 0], h: 2.3, yaw: 0.03 }, { at: T.shame - 0.45, dur: 1.2, c: [0.1, 1.42, 0.1], h: 1.75, yaw: -0.1, pitch: 0.03 }]);
  const at: V3 = [0.2, 0.24 * j1 + 0.36 * j2, 0.12];
  const mk = [at[0] - 0.42, 2.02 + at[1] * 0.5, 0.15] as V3, mz = [at[0] + 0.34, 2.02 + at[1] * 0.5, 0.15] as V3, z = screenOf([mz[0] + 0.06, mz[1] + 0.32, 0.25], cam);
  return (
    <>
      <Room view={cam} k={0.9}>
        <Bedroom k={0.9} t={t} sway={5 * bump(t, g0 - 0.3, 0.9)} table={[-0.95, 0, -1.0]} win={[-0.98, 1.82, WALLZ]} />
        <Balloon at={[-0.62, 1.55, 0.45]} t={t} t0={b0} s={1.05} tie={[-0.78, 0.55, -0.7]} />
        <People t={t} at={at} yaw={up ? 0.05 : 0.12} look={PJ} pose={{ feet: up ? [{ p: [-0.16, 0.1, -0.03], pitch: 0.45 }, { p: [0.16, 0.16, 0.08], pitch: 0.3 }] : undefined, arms: up ? [{ to: [-0.45, 1.5, 0.1], pole: [-1, 0.2, 0] }, { to: [0.45, 1.5, 0.1], pole: [1, 0.2, 0] }] : shy ? [{ to: [-0.2, 0.94, 0.2], pole: [-1, -0.5, 0] }, { to: [0.14, 1.6, -0.1], pole: [1, 0.1, -0.2] }] : [{ to: [-0.24, 0.92, 0.18], pole: [-1, -0.5, 0] }, { to: [0.34, 1.2, 0.2], pole: [1, -0.8, 0] }], head: { roll: shy ? 0.14 : 0 }, face: up ? { open: 1, brow: 1, worry: 0.4 } : { smile: 1, blush: shy ? 1 : 0.5, brow: 0.4 } }} aim={up ? [0.3, 1.5, 3] : shy ? [0.4, 1.45, 3] : t < g0 ? [0.98, 1.6, -0.9] : [0.1, 1.5, 3]} hs={0.6} hands={up ? [{ i: 0, dir: [-0.9, 0.5, 0], up: [0, 0, -1], pose: "open" }, { i: 1, dir: [0.9, 0.5, 0], up: [0, 0, -1], pose: "open" }] : shy ? [{ i: 1, dir: [-0.3, 0.9, -0.3], up: [0.3, 0, -1], pose: "open" }] : [{ i: 1, dir: [0.5, 0.2, 0.7], up: [0, 1, 0], pose: "open" }]} />
        {al > 0.02 ? <Almond bare at={[mk[0], mk[1] - 0.34, mk[2]]} s={0.36 * Math.min(1.05, al)} t={t} alarm={j1 > 0.05 || t < g0 + 0.8 ? 1 : 0} /> : null}<Bolt at={mz} s={0.4 * Math.min(1.05, zz)} rot={0.1} />
      </Room>
      <Tag x={Math.min(748, z.x + 90)} y={Math.max(300, z.y - 30)} on={pop(t, b0 + 0.1)} size={42} bg="#FFD43B">ցնցման ռեֆլեքս</Tag>
    </>
  );
};
// good night: he and his alarm under one quilt, the gown on its hook
const Tucked: React.FC<ShotP> = ({ t, T }) => {
  const ok = pop(t, T.works + 0.1), sleep = smooth((t - T.better - 0.35) / 0.5), test = bump(t, T.works - 0.05, 0.55), dark = r10(smooth((t - T.sorry - 0.1) / 0.5)), k = 1 - dark, pat = 0.03 * Math.sin(t * 6) * (1 - dark);
  const cam = shotAt(t, [{ at: 0, c: [-0.02, 1.12, 0.3], h: 1.52, yaw: 0.36, pitch: 0.08, fov: 38 }, { at: T.works - 0.2, dur: 1.5, c: [0.0, 1.14, 0.3], h: 1.4, yaw: 0.24, pitch: 0.08 }, { at: T.better - 0.3, dur: 1.5, c: [0.24, 1.2, -0.35], h: 1.98, yaw: 0.04, pitch: 0.03 }]);
  return (
    <>
      <Room view={cam} k={k}>
        <Bedroom k={k} t={t} eyes={0} table={LAMPT} win={[-0.42, 1.78, WALLZ]} flip />
        <InBed t={t} up={0.22} aim={sleep > 0.5 ? undefined : [0.0, 1.2, 0.9]} hs={0.5} yaw={sleep > 0.5 ? -0.35 : 0} roll={0.12 * sleep} eyes={{ open: lerp(0.8, 0.3, sleep) }} face={{ smile: 1, blush: 0.9, brow: 0.3 }} right={{ to: [-0.12, 0.86, 0.3], pole: [-1, -0.7, 0], dir: [0.4, 0.1, 1], up: [0, 1, 0], pose: "open" }} left={{ to: [0.32, 1.02 + pat, 0.4], pole: [1, -0.5, 0], dir: [0.3, 0.1, 1], up: [0, 1, 0], pose: "open" }}>
          <group position={[0.36, 0.13, 0.56]} rotation={[0, -0.75, 0]}><Almond bare at={[0, 0, 0]} s={0.6} t={t} alarm={test} sleep={sleep} look={[-0.8, 0.5]} tilt={-0.08} /></group>
          <Check at={[0.44, 1.56, 0.5]} s={1.0 * Math.min(1.1, ok) * (1 - ramp(t, T.better + 0.2, 0.3))} />
        </InBed>
        {dark > 0 ? <pointLight position={[-0.7, 1.75, 1.2]} color="#C9D6FF" intensity={2.4 * dark} distance={3.2} decay={1.4} /> : null}
      </Room>
      <Tag x={540} y={236} on={lab(t, T.works - 0.05, T.better - 0.25)} size={62} bg={CALM_L}>սարքին է</Tag>
    </>
  );
};

const HOOK = "Դռան մոտ|կացնով մարդ է", CLOSE = "Ավելի լավ է ապահով,|քան ափսոս";
const SceneIn: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const { durationInFrames, fps } = useVideoConfig();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Night], [T.q.start - 0.06, Question], [T.known - 0.08, Inside], [T.st.start - 0.06, BookBed], [T.seen - 0.12, Tunnels], [T.arrive - 0.35, Arrive], [T.fast.start - 0.06, Twins], [T.shortF - 0.18, Zip], [T.almond - 0.28, Tower], [T.that - 0.12, Squint], [T.on + 0.14, AlarmCity], [T.hypo - 0.62, Nardi], [T.order - 0.12, TaxiGo], [T.body - 0.12, OnQuilt], [T.heartT - 0.14, BodyShot],
    [T.slow.start - 0.06, SameTime], [T.longer - 0.35, Tour], [T.cortex - 0.12, CaseIn], [T.exam - 0.2, Detect], [T.but - 0.12, TooLate], [T.ev.start - 0.06, Joseph], [T.rats - 0.12, RatFreeze], [T.paired - 0.35, Training], [T.pats - 0.2, Ward], [T.starts - 0.2, Ruler],
    [T.why.start - 0.06, Planner], [T.cost - 0.5, Till], [T.imagine - 0.12, Steppe], [T.bush - 0.12, Rustle], [T.first - 0.15, HeSaysLion], [T.runs - 0.12, Flee], [T.other - 0.12, Peek], [T.wind - 0.25, JustWind], [T.wind + 0.72, UpTree], [T.but2 - 0.12, Behind], [T.second - 0.1, Camp], [T.genes - 0.3, Relay], [T.so - 0.12, Alley], [T.faces - 0.15, FaceStreet], [T.twoD - 0.15, Plate],
    [T.doubt.start - 0.06, WebCity], [T.human - 0.3, Quarrel], [T.butD - 0.12, Race2], [T.ex - 0.12, Pop], [T.stem - 0.2, Stem], [T.ratsD - 0.15, RatPop], [T.ptr.start - 0.06, Adrenal], [T.whyP - 0.12, Still], [T.look - 0.2, Watch], [T.take.start - 0.1, Safe], [T.works - 0.2, Tucked], [end + 0.25, Night]];
  const shot = plan.filter(([c]) => t >= c).length - 1;
  // a short cream dip only where the story changes its place; inside a story the cuts are hard
  const soft = [Question, Inside, BookBed, Joseph, Ward, Planner, Steppe, Relay, WebCity, Race2, Adrenal, Watch, Safe], dip = Math.max(0, ...plan.slice(1).filter(([, s]) => soft.includes(s)).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.12)));
  const Sh = plan[shot][1];
  return (
    <>
      {/* the last picture counts up to 0, so the film ends on its first frame */}
      <Sh t={shot === plan.length - 1 ? t - durationInFrames / fps : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) * 0.8 }} />
      {t < T.q.start ? <DTitle text={HOOK} on={1 - ramp(t, T.heart - 0.4, 0.2)} /> : null}
      {t > T.better - 0.2 ? <DTitle text={CLOSE} on={ramp(t, T.better, 0.4) * (1 - ramp(t, end, 0.25))} size={74} /> : null}
      {t > end + 0.3 ? <DTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const Scene = withFont(SceneIn);
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.gown - 0.08, name: "click" }, { t: T.gown, name: "ding" }, { t: T.sooner + 0.22, name: "pop" }, { t: T.roads - 0.35, name: "whoosh" }, { t: T.city - 0.2, name: "swish" }, { t: T.thal, name: "tick" }, { t: T.from + 0.3, name: "whoosh" }, { t: T.on - 0.18, name: "thud" }, { t: T.heartT, name: "pluck1" }, { t: T.breath, name: "pluck2" }, { t: T.tense, name: "pluck3" }, { t: T.itsGown, name: "ding" },
    { t: T.freeze + 0.15, name: "click" }, { t: T.tenth + 0.55, name: "chime" }, { t: T.runs - 0.1, name: "swish" }, { t: T.lion2 - 0.05, name: "thud" }, { t: T.isFace, name: "pop" }, { t: T.many - 0.5, name: "whoosh" }, { t: T.burst + 0.3, name: "thud" }, { t: T.ratsD + 0.55, name: "pop" }, { t: T.pop2 + 0.05, name: "thud" }, { t: T.works + 0.1, name: "ding" },
  ];
};
export const FEAR_TWO_ROADS: StudioDef = { id: "FearTwoRoads3D", short: "fear_two_roads", raw: RAW, Scene, cues, ownTitle: ["hook", "question", "station", "fast", "taxi", "slow", "evidence", "why", "doubt", "long_pointer", "takeaway"] };
