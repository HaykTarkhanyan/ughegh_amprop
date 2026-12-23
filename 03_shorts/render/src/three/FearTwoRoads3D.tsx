// fear_two_roads: why the body jumps before we know what scared us (03_shorts/fear_two_roads: script, FACTS.md, PLAN.md). 3D studio (DECISIONS #77); replaces the Manim v2.
//   hook       a man with an axe at the door, a heart that leaps; the lamp: a dressing gown and a dustpan
//   question   a race: the heart is there long before the light bulb; the head cut open: the signal takes several roads, one is shorter
//   station    a pop-up book: the brain as a city; trams from the eye and the ear reach the main station
//   fast       a courier takes a rough copy down the short road to the almond, the city's siren; it goes off
//   taxi       the taxi rank opposite the station sends its cars through the body: heart, breath, muscles
//   slow       the tram with the sharp picture winds its way to the detective, who finds a gown; the siren has long rung
//   evidence   rats without their hearing cortex still freeze at the sound; in a few patients the almond answers a frightened face within 74 ms
//   why        two errors, two prices; two ancestors and a rustle; the careful one has the children; faces everywhere: two dots and a curve
//   doubt      many more roads, a quarrel over the short one; the race again; a burst balloon is a reflex of the brainstem
//   pointer    adrenaline, the long video;  takeaway: the gown, the balloon, better safe than sorry
// Colours: pink = the alarm and the short road (dashed: for human sight it is still studied), teal = the second, careful look and the long road,
// yellow = the signal itself (trams, courier, taxis), mint = the dressing gown, grey = the other roads.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { PAPER, clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, H, HeadMesh, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Tube, W, clay, curveAt, fade, gloss, metal, screenOf, shotAt, walk } from "./studio";
import type { StudioProps, ToyLook, ToyPose } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { HeadSection } from "./anatomy";
import { Air, Soft } from "./parts/air";
import { EyePerson } from "./parts/eyes";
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
import { Ararat, Sky } from "./parts/winter";
import RAW from "../data/fear_two_roads.json";

const ALARM = "#EC5A92", CALM = "#1E9C8C", SIG = "#FFC91F", MINT = "#8FDCC4", GREY = "#A9A4B0", RED = "#D7263D", WOOD = "#C99160";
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
const Thump: React.FC<{ q: number; k: number }> = ({ q, k }) => k <= 0.05 ? null : <>{[0, 1].map((i) => <mesh key={i} position={[q * (0.1 + 0.09 * i + 0.05 * k), 0.02, 0]} rotation={[0, 0, q > 0 ? -0.55 : Math.PI - 0.55]} material={fade(ALARM, k, { emissive: ALARM, glow: 0.5 })}><torusGeometry args={[0.24 + 0.05 * i, 0.017, 8, 24, 1.1]} /></mesh>)}</>;
const BOLT: [number, number][] = [[0.12, 0.5], [-0.24, -0.06], [-0.03, -0.06], [-0.14, -0.5], [0.26, 0.12], [0.05, 0.12], [0.26, 0.5]];
const Bolt: React.FC<{ at: V3; s: number; rot?: number; yaw?: number; c?: string }> = ({ at, s, rot = 0, yaw = 0, c = SIG }) => s <= 0.01 ? null : <group position={at} rotation={[0, yaw, rot]} scale={s}><Puff name="fr-bolt" pts={BOLT} at={[0, 0, -0.05]} depth={0.06} bevel={0.025} smooth={false} mat={gloss(c, { emissive: "#FFB300", glow: 0.55 })} /></group>;
const QM: V3[] = [[-0.3, 0.56, 0], [-0.24, 0.82, 0], [0, 0.95, 0], [0.26, 0.82, 0], [0.28, 0.56, 0], [0.1, 0.36, 0], [0, 0.18, 0], [0, 0.02, 0]];
const QMark: React.FC<{ at: V3; s: number; c?: string; rot?: V3 }> = ({ at, s, c = ALARM, rot = [0, 0, 0] }) => { const m = gloss(c, { emissive: c, glow: 0.2 }); return s <= 0.02 ? null : <group position={at} scale={s} rotation={rot}><Tube name="fr-q" pts={QM} r={0.09} mat={m} /><Ball at={QM[0]} r={0.09} mat={m} /><Ball at={QM[7]} r={0.09} mat={m} /><Ball at={[0, -0.26, 0]} r={0.115} mat={m} /></group>; };

// ================================================================ people
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose };
type PeopleP = { at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const People: React.FC<PeopleP> = ({ look, pose, hands = [], children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return (
    <EyePerson look={look} pose={pose} {...p}>
      {hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>)}
      {children}
    </EyePerson>
  );
};
const local = (at: V3, yaw: number, p: V3): V3 => { const x = p[0] - at[0], z = p[2] - at[2], c = Math.cos(yaw), s = Math.sin(yaw); return [c * x - s * z, p[1] - at[1], s * x + c * z]; };
const DOWN: ToyPose["arms"] = [{ swing: 0.03, bend: 0.2 }, { swing: 0.03, bend: 0.2 }];
// a coat or a robe below the belt, in the torso's own frame
const Skirt: React.FC<{ c: string }> = ({ c }) => <Lathe at={[0, -0.36, 0]} name="fr-coat" pts={[[0.2, 0], [0.205, 0.02], [0.19, 0.2], [0.17, 0.36], [0.172, 0.42]]} mat={clay(c, { rough: 0.8, side: THREE.DoubleSide })} />;

// ================================================================ the gown on its door: a hooded man with an axe, or a hood, a hook and a dustpan
const BODYP: [number, number][] = [[0, 0.3], [0.33, 0.3], [0.325, 0.36], [0.275, 0.8], [0.235, 1.12], [0.265, 1.34], [0.225, 1.47], [0.11, 1.56], [0, 1.57]];
const rAt = (y: number) => { const p = BODYP.slice(1, 8); for (let i = 1; i < p.length; i++) if (y <= p[i][1]) { const u = (y - p[i - 1][1]) / (p[i][1] - p[i - 1][1]); return lerp(p[i - 1][0], p[i][0], u); } return 0.1; };
const DOTS: V3[] = Array.from({ length: 7 }, (_, r) => Array.from({ length: 6 }, (_, i) => { const y = 0.4 + r * 0.155, a = -1.15 + i * 0.46 + (r % 2 ? 0.23 : 0), q = rAt(y); return [Math.sin(a) * q, y, Math.cos(a) * q * 0.5 + 0.002] as V3; })).flat().filter((p) => Math.abs(p[0]) > 0.03);
const AXE: [number, number][] = [[0, -0.075], [0, 0.075], [0.11, 0.1], [0.27, 0.19], [0.31, 0.0], [0.27, -0.19], [0.11, -0.1]];
const Gown: React.FC<{ k: number; t: number; at?: V3; yaw?: number; s?: number; sway?: number; eyes?: number }> = ({ k, t, at = [0, 0, 0], yaw = 0, s = 1, sway = 0, eyes = 1 }) => {
  const c = (day: string, night = "#12162B") => clay(hexMix(night, day, k), { rough: 0.95, env: r10(0.15 + 0.4 * k) });
  const m = c(MINT), d = c("#5DB99F"), w = c("#FFFFFF"), glint = (1 - k) * eyes;
  return (
    <group position={at} rotation={[0, yaw, 0.03 * sway * Math.sin(t * 2.2)]} scale={s} dispose={null}>
      <Lathe at={[0, 0, 0]} name="fr-gown" pts={BODYP} scale={[1, 1, 0.5]} mat={m} />
      {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.215, 1.4, 0.0]} b={[q * 0.32, 1.02, 0.05]} r={0.088} r2={0.095} mat={m} /><Seg a={[q * 0.32, 1.02, 0.05]} b={[q * 0.325, 0.74, 0.08]} r={0.095} r2={0.108} mat={m} /><mesh position={[q * 0.325, 0.66, 0.085]} material={d} castShadow><cylinderGeometry args={[0.112, 0.116, 0.1, 28]} /></mesh>
        <Seg a={[q * 0.085, 1.5, 0.095]} b={[q * 0.02, 1.13, 0.13]} r={0.03} mat={w} /></group>)}
      {/* hood, its hollow, and the hook with two round knobs in it */}
      <Ball at={[0, 1.71, -0.015]} r={[0.19, 0.225, 0.15]} mat={m} /><Ball at={[0, 1.69, 0.055]} r={[0.137, 0.168, 0.095]} mat={c("#2C7564", "#070912")} />
      <mesh position={[0, 1.69, 0.078]} scale={[1, 1.22, 1]} material={w} castShadow><torusGeometry args={[0.142, 0.024, 12, 44]} /></mesh>
      {k > 0.1 ? <RBox at={[0, 1.73, 0.13]} size={[0.15, 0.05, 0.03]} r={0.012} mat={metal("#D9A93F")} /> : null}
      {[-1, 1].map((q) => <Ball key={q} at={[q * 0.052, 1.73, 0.155]} r={0.021} mat={clay(hexMix("#FFE9EE", "#F0C75A", k), { emissive: hexMix("#FF5C86", "#F0C75A", k), glow: r10(1.5 * glint + 0.1), rough: 0.2 })} shadow={false} />)}
      <mesh position={[0, 1.11, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.53, 1.4]} material={d} castShadow><torusGeometry args={[0.24, 0.026, 12, 44]} /></mesh>
      <Ball at={[0.05, 1.1, 0.14]} r={[0.036, 0.03, 0.026]} mat={d} /><Seg a={[0.055, 1.09, 0.15]} b={[0.1, 0.72, 0.17]} r={0.019} mat={d} /><Seg a={[0.045, 1.09, 0.15]} b={[0.02, 0.8, 0.165]} r={0.019} mat={d} />
      {k > 0.05 ? <Copies geo={once("fr-dot", () => new THREE.SphereGeometry(1, 14, 10))} mat={w} shadow={false} items={DOTS.map((p) => ({ p, s: [0.026, 0.026, 0.012] as V3 }))} /> : null}
      {/* the "axe": a dustpan on a long stick, hung up next to the gown */}
      <group position={[0.41, 0.62, 0.17]} rotation={[0, 0, -0.1]}>
        <Seg a={[0, -0.32, 0]} b={[0, 1.12, 0]} r={0.018} mat={c("#D9A56B", "#1A1F38")} /><Ball at={[0, 1.13, 0]} r={0.027} mat={c("#D9A56B", "#1A1F38")} />
        <group position={[0.0, 0.97, -0.02]}><Puff name="fr-axe" pts={AXE} depth={0.03} bevel={0.012} smooth={false} mat={k > 0.5 ? gloss("#FF7A4D") : clay("#39426E", { rough: 0.25, env: 1.1 })} />
          {k > 0.5 ? <>{[-0.1, 0, 0.1].map((y) => <Seg key={y} a={[0.1, y * 0.6, 0.055]} b={[0.27, y * 1.25, 0.055]} r={0.008} mat={clay("#D9542C")} shadow={false} />)}<Seg a={[0.29, -0.17, 0.03]} b={[0.31, 0.0, 0.03]} r={0.016} mat={clay("#3B3642")} /><Seg a={[0.31, 0.0, 0.03]} b={[0.29, 0.17, 0.03]} r={0.016} mat={clay("#3B3642")} /></>
            : <><Seg a={[0.283, -0.175, 0.045]} b={[0.316, 0.0, 0.045]} r={0.0075} mat={clay("#DDE7FF", { emissive: "#BFD0FF", glow: r10(0.5 + 0.8 * Math.max(0, Math.sin(t * 3))) })} shadow={false} /><Seg a={[0.316, 0.0, 0.045]} b={[0.283, 0.175, 0.045]} r={0.0075} mat={clay("#DDE7FF", { emissive: "#BFD0FF", glow: r10(0.5 + 0.8 * Math.max(0, Math.sin(t * 3))) })} shadow={false} /></>}</group>
      </group>
    </group>
  );
};
const DOORX = 1.02, DOORZ = -1.36;
// the bedroom: k 0 = night, 1 = the lamp is on
const Bedroom: React.FC<{ k: number; t: number; eyes?: number; sway?: number; clock?: number }> = ({ k, t, eyes = 1, sway = 0, clock }) => {
  const c = (day: string, night: string, o = {}) => clay(hexMix(night, day, k), { rough: 0.9, ...o });
  return (
    <>
      <RBox at={[0, 2.4, -1.5]} size={[12, 5.4, 0.1]} mat={c("#EFC79B", "#26305E")} shadow={false} /><RBox at={[0, -0.05, 1]} size={[12, 0.1, 6]} mat={c("#B98A5E", "#2F2F58")} /><RBox at={[0, 0.07, -1.43]} size={[12, 0.15, 0.05]} mat={c("#FFF6E8", "#3D4A84")} />
      {Array.from({ length: 15 }, (_, i) => <RBox key={i} at={[-3.3 + 0.44 * i, 2.5, -1.445]} size={[0.09, 5, 0.01]} r={0.002} mat={c("#F3D2AB", "#2B3668")} shadow={false} />)}
      {/* the door */}
      <RBox at={[DOORX, 1.09, -1.43]} size={[1.16, 2.2, 0.06]} r={0.02} mat={c("#FFFFFF", "#53639F")} /><RBox at={[DOORX, 1.05, -1.41]} size={[0.98, 2.06, 0.07]} r={0.02} mat={c("#F2E4D0", "#43528F")} />
      {[[1.52, 0.86], [0.56, 0.72]].map(([y, h]) => <RBox key={y} at={[DOORX, y, -1.375]} size={[0.74, h, 0.03]} r={0.012} mat={c("#E3D0B6", "#394781")} />)}<Ball at={[DOORX - 0.42, 1.0, -1.33]} r={0.04} mat={metal("#D9A93F")} />
      <Gown at={[DOORX - 0.04, 0.12, DOORZ + 0.16]} k={k} t={t} eyes={eyes} sway={sway} />
      {/* the bedside table with its lamp, a picture */}
      <RBox at={[-0.15, 0.26, -1.2]} size={[0.44, 0.52, 0.36]} r={0.03} mat={c(WOOD, "#3E3B66")} /><RBox at={[-0.15, 0.34, -0.935]} size={[0.4, 0.18, 0.02]} r={0.01} mat={c("#B07A4C", "#34325A")} /><Ball at={[-0.15, 0.34, -0.915]} r={0.02} mat={metal("#D9A93F")} />
      <group position={[-0.15, 0.52, -1.15]}><Lathe at={[0, 0, 0]} name="fr-lamp" pts={[[0, 0], [0.07, 0], [0.075, 0.015], [0.03, 0.05], [0.045, 0.12], [0.02, 0.2], [0.012, 0.26], [0, 0.26]]} mat={c("#D9775A", "#3A3560")} /><mesh position={[0, 0.35, 0]} material={clay(hexMix("#46508A", "#FFE7B0", k), { emissive: "#FFCF6B", glow: r10(1.1 * k), side: THREE.DoubleSide })}><cylinderGeometry args={[0.095, 0.165, 0.22, 36, 1, true]} /></mesh></group>
      {k > 0.05 ? <><Soft color="#FFE2A0" pts={[{ p: [-0.15, 0.9, -1.1], r: 0.85, a: 0.5 * k }]} /><pointLight position={[-0.05, 1.05, -0.75]} color="#FFC777" intensity={2.6 * k} distance={5} decay={1.6} /></> : null}
      {clock === undefined ? null : <group position={[-0.95, 1.95, -1.42]} scale={0.26}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#D9775A")} castShadow><cylinderGeometry args={[1.12, 1.12, 0.2, 60]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.97, 0.97, 0.2, 60]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.82 * Math.sin((i * Math.PI) / 6), 0.82 * Math.cos((i * Math.PI) / 6), 0.14]} size={i % 3 ? [0.045, 0.1, 0.02] : [0.08, 0.17, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay(INKY.dark)} shadow={false} />)}
        <Seg a={[0, 0, 0.17]} b={[0.46 * Math.sin(clock / 12), 0.46 * Math.cos(clock / 12), 0.17]} r={0.055} mat={clay(INKY.dark)} shadow={false} /><Seg a={[0, 0, 0.2]} b={[0.72 * Math.sin(clock), 0.72 * Math.cos(clock), 0.2]} r={0.038} mat={clay(RED)} shadow={false} /></group>}
    </>
  );
};
const Room: React.FC<StudioProps & { k: number }> = ({ k, children, ...p }) => <Studio at={[0, 1, -0.3]} area={2.6} floor={false} bg={hexMix("#26305E", "#EFC79B", k)} light={lerp(1.25, 2.3, k)} ambient={lerp(0.5, 0.85, k)} keyColor={hexMix("#A9BBFF", "#FFF0DA", k)} keyDir={[-2.6, 5.4, 4.6]} shade={0.75} {...p}>{children}</Studio>;

// the hero in bed, sitting up: in the person's own frame the bed lies along +z; `up` 0-1 is how high the blanket is pulled
const bedGeo = () => build("fr-bed", () => {
  const p: Part[] = [{ g: BX(1.06, 0.16, 2.12, 0.03), c: "#B07A4C", at: [0, 0.27, 0.6] }, { g: BX(1.0, 0.2, 2.04, 0.07), c: "#FFFDF6", at: [0, 0.42, 0.6] }, { g: BX(1.14, 1.02, 0.09, 0.04), c: "#C99160", at: [0, 0.6, -0.5] }, { g: BX(1.12, 0.6, 0.08, 0.035), c: "#C99160", at: [0, 0.36, 1.68] }];
  for (const x of [-0.56, 0.56]) p.push({ g: CY(0.05, 1.16, 16), c: "#B07A4C", at: [x, 0.58, -0.5] }, { g: sp(), c: "#C99160", at: [x, 1.18, -0.5], s: [0.07, 0.07, 0.07] }, { g: CY(0.05, 0.72, 16), c: "#B07A4C", at: [x, 0.36, 1.68] }, { g: sp(), c: "#C99160", at: [x, 0.74, 1.68], s: [0.065, 0.065, 0.065] });
  return p;
});
const quiltGeo = () => build("fr-quilt", () => {
  const A = "#E8765C", B = "#F6B08E", o: Part[] = [{ g: BX(1.1, 0.26, 1.42, 0.12), c: A, at: [0, 0.56, 0.93] }, { g: BX(1.12, 0.3, 1.3, 0.05), c: A, at: [0, 0.46, 0.94] }];
  for (const x of [-0.13, 0.13]) o.push({ g: sp(), c: A, at: [x, 0.66, 0.6], s: [0.15, 0.14, 0.62] }, { g: sp(), c: A, at: [x, 0.7, 1.26], s: [0.12, 0.17, 0.13] });
  for (let i = 0; i < 5; i++) o.push({ g: BX(1.125, 0.304, 0.07, 0.03), c: B, at: [0, 0.46, 0.46 + 0.26 * i] });
  return o;
});
const BEDAT: V3 = [-1.0, 0, -0.35], BEDYAW = Math.PI / 2 - 0.62;
type BedP = { t: number; up: number; face: ToyPose["face"]; yaw?: number; pitch?: number; roll?: number; eyes?: EyesP; shake?: number; hands?: [V3, V3] | null; heart?: number; hz?: number; children?: React.ReactNode; lean?: number };
const InBed: React.FC<BedP> = ({ t, up, face, yaw = 0.12, pitch = 0, roll = 0, eyes, shake = 0, hands, heart = 0, hz = 2, children, lean = -0.06 }) => {
  const sh = shake * 0.008 * Math.sin(t * 47), top = lerp(0.82, 1.17, up), h = hands ?? [[-0.115 + sh, top + 0.0, 0.235], [0.115 + sh, top + 0.0, 0.235]];
  const pose: ToyPose = { hip: 0.63 - 0.842, lean, feet: [{ p: [-0.11, 0.5, 0.77], pitch: -1.35 }, { p: [0.11, 0.5, 0.77], pitch: -1.35 }], arms: [{ to: h[0], pole: [-1, -0.7, 0] }, { to: h[1], pole: [1, -0.7, 0] }], head: { yaw: yaw + sh * 2, pitch, roll }, face };
  const b = 1 + 0.32 * beatK(t, hz);
  return (
    <group position={BEDAT} rotation={[0, BEDYAW, 0]} dispose={null}>
      <Built g={bedGeo()} /><RBox at={[0, 0.78, -0.33]} size={[0.8, 0.5, 0.2]} r={0.09} rot={[-0.12, 0, 0]} mat={clay("#FFFFFF", { rough: 0.95 })} />
      <Built g={quiltGeo()} mat={painted(0.95)} />
      <group position={[0, 0.5, 0.06]} scale={[1, (top - 0.5) / 0.7, 0.86]}><Lathe at={[0, 0, 0]} name="fr-wrap" pts={[[0, 0], [0.5, 0], [0.49, 0.1], [0.4, 0.3], [0.33, 0.5], [0.3, 0.62], [0.27, 0.69], [0.2, 0.7], [0, 0.66]]} mat={clay("#E8765C", { rough: 0.95 })} /></group>
      <mesh position={[0, top - 0.02, 0.06]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1.2]} material={clay("#FFF3E4", { rough: 0.95 })} castShadow><torusGeometry args={[0.262, 0.045, 14, 44]} /></mesh>
      <People look={PJ} pose={pose} eyes={eyes} hands={hands === null ? [] : [{ i: 0, dir: [0.35, 0.2, 1], up: [-0.2, 1, -0.1], pose: "fist" }, { i: 1, dir: [-0.35, 0.2, 1], up: [0.2, 1, -0.1], pose: "fist" }]} />
      {heart > 0.02 ? <group position={[-0.06, lerp(0.8, 0.96, heart), 0.62]} rotation={[0, -BEDYAW + 0.15, 0.06]} scale={heart * b}><HeartB s={1.15} />{[-1, 1].map((q) => <Thump key={q} q={q} k={clamp01(b * 2.8 - 2.8)} />)}</group> : null}
      {children}
    </group>
  );
};

// ================================================================ hook
const Night: React.FC<ShotP> = ({ t, T }) => {
  const k = r10(smooth((t - T.gown + 0.05) / 0.22)), hb = pop(t, T.heart - 0.05), wide = 1 - k;
  const cam = shotAt(t, [{ at: 0, c: [0.12, 1.14, -0.4], h: 2.56, yaw: 0.05, pitch: 0.07 }, { at: 0, dur: 3.6, c: [0.13, 1.18, -0.4], h: 2.4, yaw: -0.05 }, { at: T.heart - 0.3, dur: 0.9, c: [-0.42, 1.18, 0], h: 1.7, yaw: 0.02 }, { at: T.see - 0.2, dur: 1.3, c: [0.12, 1.17, -0.4], h: 2.5, yaw: 0.0 }]);
  return (
    <Room view={cam} k={k}>
      <Bedroom k={k} t={t} eyes={0.7 + 0.5 * bump(t, T.axe, 0.8)} />
      <InBed t={t} up={lerp(0.72 + 0.28 * smooth((t - T.heart + 0.2) / 0.4), 0.3, smooth((t - T.gown - 0.25) / 0.4))} shake={wide} heart={hb * (1 - 0.0 * k)} hz={lerp(1.9, 2.6, ramp(t, T.heart, 1.6))} yaw={lerp(-0.3, -0.34, smooth((t - T.gown - 0.4) / 0.4))}
        eyes={{ yaw: lerp(0.58, 0.5, k), open: k > 0.5 ? 0.62 : 1, pitch: 0.08 }} face={k > 0.5 ? { smile: -0.25, worry: 0.1, blush: 0.9 } : { open: 0.55 + 0.25 * bump(t, T.axe, 0.6), brow: 1, worry: 0.7, blush: 0.2, sweat: t * 0.8 }}>
        {k < 0.95 ? <pointLight position={[0.1, 1.8, 1.0]} color="#C9D6FF" intensity={2.0 * (1 - k)} distance={3} decay={1.4} /> : null}
      </InBed>
    </Room>
  );
};

// ================================================================ question: a race, the body against the mind
const RACE = "#CFE3EC";
const raceGeo = () => build("fr-race", () => {
  const o: Part[] = [{ g: BX(14, 0.1, 2.5), c: "#E58F72", at: [0, -0.05, 0] }, { g: BX(14, 0.08, 6), c: "#A9CC93", at: [0, -0.07, 0] }];
  for (const z of [-1.22, 0, 1.22]) o.push({ g: BX(14, 0.004, 0.05), c: "#FFF6EC", at: [0, 0.003, z] });
  for (let i = 0; i < 2; i++) for (let j = 0; j < 10; j++) o.push({ g: BX(0.11, 0.004, 0.244), c: (i + j) % 2 ? "#2E2933" : "#FFFFFF", at: [0.62 + 0.11 * i, 0.005, (j - 4.5) * 0.244], rot: [0, 0, 0] });
  for (const z of [-1.3, 1.3]) o.push(limb([0.68, 0, z], [0.68, 1.95, z], 0.035, 0.035, "#8E8794"));
  return o;
});
// two legs and two arms under a character: phase of the run, or standing
const Limbs: React.FC<{ y: number; w?: number; run: number; ph: number; c?: string; arms?: number; ay?: number; cheer?: number }> = ({ y, w = 0.09, run, ph, c = "#2B2530", arms = 0.2, ay = 0, cheer = 0 }) => {
  const m = gloss(c), f = (o: number): [V3, V3] => { const a = ph * Math.PI * 2 + o, x = 0.17 * Math.sin(a) * run, l = Math.max(0, Math.cos(a)) * 0.13 * run; return [[x * 0.4 + 0.07 * run, y * 0.52 + l * 0.6, 0], [x, 0.045 + l, 0]]; };
  return (
    <>
      {[-1, 1].map((q) => { const [k, e] = f(q > 0 ? 0 : Math.PI); return <group key={q} position={[0, 0, q * w]}><Seg a={[0, y, 0]} b={k} r={0.021} mat={m} /><Seg a={k} b={e} r={0.021} mat={m} /><RBox at={[e[0] + 0.035, e[1] - 0.01, 0]} size={[0.16, 0.07, 0.09]} r={0.032} mat={clay("#FFFFFF")} /></group>; })}
      {[-1, 1].map((q) => { const s = Math.sin(ph * Math.PI * 2 + (q > 0 ? Math.PI : 0)), b: V3 = mix3([0.14 * s * run + 0.03, y + ay - 0.02, q * (arms + 0.1)], [q * (arms * 1.95 + 0.16) * 0.88, y + ay + 0.72, -q * (arms * 1.95 + 0.16) * 0.48], cheer); const w0 = arms * 1.95; return <group key={q}><Seg a={mix3([0, y + ay + 0.1, q * arms], [q * w0 * 0.88, y + ay + 0.3, -q * w0 * 0.48], cheer)} b={b} r={0.019} mat={m} /><Ball at={b} r={0.04} mat={clay("#FFFFFF")} /></group>; })}
    </>
  );
};
const FaceK: React.FC<{ at: V3; s?: number; yaw?: number; open?: number; smile?: number; eyes?: number }> = ({ at, s = 1, yaw = 0, open = 0, smile = 1, eyes = 1 }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    {[-1, 1].map((q) => <group key={q} position={[q * 0.055, 0.03, 0]}><Ball at={[0, 0, 0]} r={[0.026, Math.max(0.004, 0.036 * eyes), 0.014]} mat={gloss("#2B2530")} shadow={false} />{eyes > 0.5 ? <Ball at={[0.008, 0.013, 0.011]} r={0.0075} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} /> : null}</group>)}
    {open > 0.05 ? <Ball at={[0, -0.045, 0]} r={[0.03, 0.01 + 0.028 * open, 0.012]} mat={gloss("#7A2230")} shadow={false} /> : <Tube name={`fr-m${smile > 0.3 ? 1 : smile < -0.3 ? 2 : 0}`} pts={smile > 0.3 ? [[-0.04, -0.03, 0], [0, -0.055, 0.004], [0.04, -0.03, 0]] : smile < -0.3 ? [[-0.035, -0.055, 0], [0, -0.035, 0.004], [0.035, -0.055, 0]] : [[-0.03, -0.045, 0], [0, -0.045, 0.004], [0.03, -0.045, 0]]} r={0.0085} mat={gloss("#2B2530")} shadow={false} />}
  </group>
);
// the heart with legs, and the light bulb that goes on when it has understood
const HeartRunner: React.FC<{ at: V3; ph: number; run: number; t: number; cheer?: number }> = ({ at, ph, run, t, cheer = 0 }) => (
  <group position={[at[0], at[1] + 0.05 * run * Math.abs(Math.sin(ph * Math.PI * 2)), at[2]]} rotation={[0, 0, -0.16 * run]} dispose={null}>
    <Limbs y={0.42} run={run} ph={ph} cheer={cheer} ay={0.12} arms={0.18} />
    <group position={[0, 0.78, 0]} rotation={[0, 0.5, 0]} scale={1 + 0.09 * beatK(t, 2.4)}><group scale={[2.35, 2.35, 2.6]}><HeartB c={ALARM} /></group><FaceK at={[0.04, 0.05, 0.2]} s={1.75} open={cheer > 0.4 ? 0.8 : 0.25 * run} /></group>
  </group>
);
const BulbRunner: React.FC<{ at: V3; ph: number; run: number; on: number; tired?: number }> = ({ at, ph, run, on, tired = 0 }) => (
  <group position={[at[0], at[1] + 0.03 * run * Math.abs(Math.sin(ph * Math.PI * 2)), at[2]]} rotation={[0, 0, -0.07 * run - 0.1 * tired]} dispose={null}>
    <Limbs y={0.34} run={run} ph={ph} w={0.075} ay={0.18} arms={0.2} cheer={on * (1 - tired)} />
    <mesh position={[0, 0.42, 0]} material={metal("#C9CED6")} castShadow><cylinderGeometry args={[0.115, 0.09, 0.17, 30]} /></mesh>{[0.37, 0.42, 0.47].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal("#9AA3AE")}><torusGeometry args={[0.108, 0.013, 8, 30]} /></mesh>)}
    <Lathe at={[0, 0.49, 0]} name="fr-bulb" pts={[[0, 0], [0.11, 0.0], [0.14, 0.08], [0.235, 0.22], [0.27, 0.38], [0.22, 0.54], [0.11, 0.625], [0, 0.645]]} mat={clay(on > 0.5 ? "#FFE58A" : "#C9D6DA", { rough: 0.12, coat: 1, env: 1.1, emissive: "#FFD23F", glow: r10(1.1 * on) })} />
    {on > 0.3 ? <Soft color="#FFE58A" pts={[{ p: [0, 0.9, -0.2], r: 0.9 * on, a: 0.7 }]} /> : null}
    <group position={[0, 0.83, 0]} rotation={[0, 0.5, 0]}><FaceK at={[0, 0, 0.262]} s={1.35} smile={on > 0.5 ? 1 : 0} eyes={tired > 0.4 ? 0.5 : 1} open={tired * 0.6} /></group>
  </group>
);
const STANDS: Body[] = Array.from({ length: 2 }, (_, r) => Array.from({ length: 12 }, (_, i) => ({ x: -2.7 + 0.48 * i + 0.24 * r, z: -2.3 - 0.6 * r, y: 0.05 + 0.24 * r, s: 0.52, yaw: 0.2 * Math.sin(i * 3), id: 40 + r * 10 + i }))).flat();
const Race: React.FC<{ t: number; t0: number; tH: number; tB: number; end: number; labels: [string, string]; view?: Parameters<typeof shotAt>[1] }> = ({ t, t0, tH, tB, end, labels, view }) => {
  const run = (a: number, b: number, k = 1.05) => { const u = clamp01((t - a) / (b - a)); return u < 1 ? Math.pow(u, k) : 1; };
  const h = run(t0, tH), b = run(t0 + 0.05, tB, 1.0), hx = lerp(-1.4, 0.98, h), bx = lerp(-1.4, -0.12, b), done = pop(t, tH + 0.02), lit = pop(t, tB + 0.02);
  const cam = shotAt(t, view ?? [{ at: 0, c: [-0.3, 1.02, 0], h: 2.9, yaw: 0.3, pitch: 0.16 }, { at: t0, dur: end - t0, c: [-0.02, 1.0, 0], h: 3.0, yaw: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.8} floor={false} bg={RACE} ambient={0.85} shade={0.75}>
        <Built g={raceGeo()} />
        <group position={[0.68, 1.9, 0]}>{Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0, (i % 2 ? 0.08 : -0.08), -1.21 + 0.22 * i]} size={[0.05, 0.16, 0.22]} r={0.005} mat={clay("#2E2933")} />)}<RBox at={[0, 0, 0]} size={[0.045, 0.33, 2.7]} r={0.01} mat={clay("#FFFFFF")} /></group><Folk people={STANDS} hop={(i) => 0.09 * Math.abs(Math.sin(t * 6 + i * 1.3)) * (h >= 1 ? 1 : 0.35)} />
        <HeartRunner at={[hx, 0, 0.58]} ph={hx * 1.9} run={h < 1 && t > t0 ? 1 : 0} t={t} cheer={h >= 1 ? Math.min(1, done) : 0} />
        <BulbRunner at={[bx, 0, -0.58]} ph={bx * 2.1} run={b < 1 && t > t0 ? 1 : 0} on={Math.min(1, lit)} tired={b >= 1 ? 0.6 * (1 - ramp(t, tB + 0.5, 0.5)) : 0} />
        {h >= 1 && t < tH + 1.4 ? <Copies geo={once("fr-conf", () => new THREE.BoxGeometry(0.06, 0.03, 0.006))} mat={clay("#FFFFFF", { rough: 0.6 })} shadow={false} items={Array.from({ length: 40 }, (_, i) => { const u = t - tH, a = random(`ca${i}`) * 6.28, v = 0.3 + 0.7 * random(`cv${i}`); return { p: [0.98 + Math.cos(a) * v * Math.min(1, u * 2), 1.1 + 1.5 * u * random(`cu${i}`) - 0.9 * u * u, 0.58 + Math.sin(a) * v * 0.6] as V3, yaw: u * 9 + i, c: ["#EC5A92", "#FFC91F", "#FFFFFF", "#8FDCC4"][i % 4] }; })} /> : null}
      </Studio>
      <Tag x={Math.min(745, screenOf([hx, 1.4, 0.58], cam).x)} y={screenOf([hx, 1.62, 0.58], cam).y} on={pop(t, tH - 0.25)} size={46} bg={ALARM_L}>{labels[0]}</Tag>
      <Tag x={Math.max(labels[1].length > 12 ? 390 : 290, screenOf([bx, 0, -0.58], cam).x - 120)} y={1000} on={pop(t, tB - 0.1)} size={46} bg={CALM_L}>{labels[1]}</Tag>
    </>
  );
};
const Question: React.FC<ShotP> = ({ t, T }) => <><Race t={t} t0={T.q.start - 0.1} tH={T.sooner + 0.25} tB={T.got + 0.35} end={T.known} labels={["մարմնի ռեակցիա", "հասկացա"]} /><Note on={pop(t, T.sooner + 0.4)} x={860} y={1070}>օրինակ</Note></>;

// inside the head: the signal comes in at the eye, meets one place, and leaves on several roads
const HUB: V3 = [-0.12, 0.3, 0.52], GOAL: V3 = [0.2, 0.06, 0.52];
const WIRES: { n: string; c: string; p: V3[] }[] = [
  { n: "g1", c: GREY, p: [HUB, [0.02, 0.5, 0.52], [0.2, 0.6, 0.52], [0.46, 0.6, 0.5]] }, { n: "g2", c: GREY, p: [HUB, [-0.2, 0.5, 0.52], [-0.18, 0.72, 0.52], [-0.02, 0.88, 0.48]] }, { n: "g3", c: GREY, p: [HUB, [-0.3, 0.22, 0.52], [-0.5, 0.16, 0.5], [-0.62, 0.0, 0.42]] },
  { n: "long", c: CALM, p: [HUB, [-0.3, 0.36, 0.52], [-0.52, 0.3, 0.52], [-0.72, 0.36, 0.52], [-0.74, 0.56, 0.52], [-0.56, 0.7, 0.52], [-0.4, 0.58, 0.52], [-0.28, 0.7, 0.52], [-0.36, 0.86, 0.5]] }, { n: "short", c: ALARM, p: [HUB, [0.02, 0.2, 0.52], GOAL] },
];
const IN: V3[] = [[1.5, 0.2, 0.55], [0.86, 0.18, 0.55], [0.5, 0.24, 0.55], [0.2, 0.34, 0.54], HUB];
const Inside: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.sig + 0.5) / 0.8), g = (i: number) => smooth((t - T.roads + 0.35 - 0.07 * i) / (i === 4 ? 0.35 : 1.1)), hot = bump(t, T.shortQ - 0.1, 0.7);
  const cam = shotAt(t, [{ at: 0, c: [0.05, -0.12, 0.2], h: 3.0, yaw: 0.35, pitch: 0.05 }, { at: T.known - 0.05, dur: 1.9, c: [0.02, 0.2, 0.3], h: 2.3, yaw: 0.05 }, { at: T.roads, dur: 2.4, c: [-0.08, 0.36, 0.4], h: 1.75, yaw: -0.12, pitch: 0.03 }]);
  const run = (i: number) => ((t - T.roads + 0.3) * [0.8, 0.85, 0.9, 0.5, 1.9][i]) % 1.35;
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={1.9} floor={false} bg="#DDEBEE" ambient={0.85} shade={0.7}>
        <HeadSection brainFace={null} open>
          {/* the rest of the face, so it is a person */}
          <Ball at={[0.72, 0.1, 0.06]} r={[0.1, 0.105, 0.1]} mat={gloss("#FFFFFF")} /><Ball at={[0.79, 0.1, 0.09]} r={[0.045, 0.06, 0.07]} mat={gloss("#2F8FD6")} /><Ball at={[0.818, 0.1, 0.11]} r={[0.022, 0.034, 0.045]} mat={gloss("#17141C")} shadow={false} />
          <Tube name="fr-in" pts={IN.slice(1)} r={0.02} to={k} mat={clay("#FFE9A8", { emissive: "#F7B500", glow: 0.15 })} />
          {WIRES.map((w, i) => w.n === "short" ? <group key={w.n}>{Array.from({ length: 4 }, (_, j) => g(4) * 4 > j ? <Tube key={j} name="fr-w-short" pts={w.p} r={0.034 + 0.008 * hot} from={j / 4 + 0.03} to={(j + 0.72) / 4} mat={clay(ALARM, { emissive: ALARM, glow: r10(0.35 + 0.7 * hot) })} /> : null)}</group>
            : <Tube key={w.n} name={`fr-w-${w.n}`} pts={w.p} r={w.n === "long" ? 0.03 : 0.017} to={g(i)} mat={clay(w.c, { emissive: w.c, glow: 0.2 })} />)}
          <Ball at={HUB} r={0.062 + 0.02 * bump(t, T.sig + 0.35, 0.4)} mat={gloss("#FFFFFF")} />
          <group position={GOAL} scale={0.07 + 0.03 * hot} rotation={[0, 0, -0.7]}><Ball at={[0, 0, 0]} r={[0.75, 1.15, 0.75]} mat={gloss(ALARM, { emissive: ALARM, glow: 0.4 })} /></group>
          {k < 1 && t > T.sig - 0.5 ? <Ball at={curveAt(IN, k)} r={0.055} mat={clay(SIG, { emissive: SIG, glow: 1 })} shadow={false} /> : null}
          {t > T.roads - 0.1 ? WIRES.map((w, i) => { const u = run(i); return u > 1 || u < 0 ? null : <Ball key={w.n} at={curveAt(w.p, u)} r={w.n === "short" || w.n === "long" ? 0.05 : 0.032} mat={clay(SIG, { emissive: SIG, glow: 1 })} shadow={false} />; }) : null}
        </HeadSection>
      </Studio>
      <Note on={pop(t, T.known + 0.2)}>մոդել</Note>
      <Tag x={540} y={236} on={lab(t, T.sig + 0.1, T.oneR - 0.25)} size={56}>մի քանի ճանապարհ</Tag>
      <Tag x={540} y={236} on={pop(t, T.oneR - 0.05)} size={56} bg={ALARM_L}>մեկն ավելի կարճ է</Tag>
    </>
  );
};

// ================================================================ what the signal carries: the door as the eye saw it, sharp or rough
const drawDoor = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const u = w / 100, R = (x: number, y: number, a: number, b: number, c: string) => { g.fillStyle = c; g.fillRect(x * u, y * u, a * u, b * u); };
  R(0, 0, 100, 130, "#3B4A86"); R(16, 8, 68, 122, "#6879B4"); R(22, 15, 56, 50, "#5A6BA6"); R(22, 73, 56, 50, "#5A6BA6");
  const P = (c: string, f: () => void) => { g.fillStyle = c; g.beginPath(); f(); g.closePath(); g.fill(); };
  P("#2E3A6B", () => { g.moveTo(75 * u, 18 * u); g.lineTo(92 * u, 14 * u); g.quadraticCurveTo(97 * u, 23 * u, 93 * u, 33 * u); g.lineTo(75 * u, 28 * u); }); R(71, 14, 4, 66, "#A97D4E");
  for (const q of [-1, 1]) P("#7CCBB3", () => { g.moveTo((50 + q * 14) * u, 38 * u); g.lineTo((50 + q * 27) * u, 80 * u); g.lineTo((50 + q * 16) * u, 84 * u); g.lineTo((50 + q * 8) * u, 48 * u); });
  P("#8FDCC4", () => { g.moveTo(50 * u, 12 * u); g.quadraticCurveTo(66 * u, 14 * u, 63 * u, 34 * u); g.lineTo(68 * u, 44 * u); g.lineTo(63 * u, 66 * u); g.lineTo(72 * u, 120 * u); g.lineTo(28 * u, 120 * u); g.lineTo(37 * u, 66 * u); g.lineTo(32 * u, 44 * u); g.lineTo(37 * u, 34 * u); g.quadraticCurveTo(34 * u, 14 * u, 50 * u, 12 * u); });
  P("#275F53", () => { g.ellipse(50 * u, 26 * u, 9 * u, 11 * u, 0, 0, 7); }); P("#F0C75A", () => { g.arc(46.5 * u, 23 * u, 1.7 * u, 0, 7); }); P("#F0C75A", () => { g.arc(53.5 * u, 23 * u, 1.7 * u, 0, 7); });
  R(36, 65, 28, 4, "#4FAE94"); R(51, 68, 3, 24, "#4FAE94");
  g.fillStyle = "#FFFFFF"; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const x = 38 + j * 8 + (i % 2 ? 4 : 0), y = 44 + i * 8.6; if (y < 118 && x < 67 && Math.abs(y - 67) > 4) { g.beginPath(); g.arc(x * u, y * u, 1.5 * u, 0, 7); g.fill(); } }
};
const SHARP = () => canvasMat("fr-sharp", 500, 650, (g) => drawDoor(g, 500, 650));
const ROUGH = () => canvasMat("fr-rough", 500, 650, (g) => { // the same picture in 7 x 9 grey blocks
  const c = document.createElement("canvas"); c.width = 500; c.height = 650; const q = c.getContext("2d") as CanvasRenderingContext2D; drawDoor(q, 500, 650);
  q.globalCompositeOperation = "source-atop"; const f = document.createElement("canvas"); f.width = 7; f.height = 9; const m = f.getContext("2d") as CanvasRenderingContext2D; m.imageSmoothingEnabled = true; m.imageSmoothingQuality = "high"; m.drawImage(c, 0, 0, 7, 9);
  const d = m.getImageData(0, 0, 7, 9); for (let i = 0; i < 63; i++) { const x = i % 7, y = Math.floor(i / 7), man = (y === 1 && x === 3) || (y >= 2 && y <= 7 && x >= 2 && x <= 4) || ((y === 3 || y === 4) && (x === 1 || x === 5)) || (y === 1 && x === 5) || (y === 2 && x === 5), l = (0.3 * d.data[4 * i] + 0.59 * d.data[4 * i + 1] + 0.11 * d.data[4 * i + 2]) / 255; const v = man ? 40 + 30 * l : 135 + 95 * l; d.data[4 * i] = v; d.data[4 * i + 1] = v; d.data[4 * i + 2] = v * 1.06; } m.putImageData(d, 0, 0);
  g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0, 500, 650);
});
const Pic: React.FC<{ at?: V3; rot?: V3; s?: number; rough?: boolean }> = ({ at = [0, 0, 0], rot = [0, 0, 0], s = 1, rough }) => s <= 0.02 ? null : (
  <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, -0.03]} size={[1.1, 1.4, 0.05]} r={0.02} mat={clay("#FFFFFF", { rough: 0.7 })} /><mesh material={rough ? ROUGH() : SHARP()} position={[0, 0, 0.003]}><planeGeometry args={[1, 1.3]} /></mesh></group>
);

// ================================================================ the city of the brain, a pop-up book. x to the right, z towards us, the ground at y 0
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
const Road: React.FC<{ name: string; pts: V3[]; w: number; c: string; y?: number; to?: number }> = ({ name, pts, w, c, y = 0.012, to = 1 }) => {
  const base = ribbon(name, pts, w).g;
  const g = React.useMemo(() => { const x = new THREE.BufferGeometry(); x.index = base.index; x.attributes = base.attributes; return x; }, [base]);
  const n = Math.round(150 * clamp01(to)) * 12; g.setDrawRange(0, n);
  return n < 12 ? null : <mesh geometry={g} material={clay(c, { rough: 0.85 })} position={[0, y, 0]} receiveShadow frustumCulled={false} />;
};
const along = (name: string, pts: V3[], w: number, u: number) => { const c = ribbon(name, pts, w).c, p = c.getPointAt(clamp01(u)), d = c.getTangentAt(clamp01(u)); return { p: [p.x, 0, p.z] as V3, yaw: Math.atan2(-d.z, d.x) }; }; // yaw 0 = nose to +x
const nearest = (x: number, z: number, pts: V3[], name: string) => { const c = ribbon(name, pts, 1).c; let m = 9; for (let i = 0; i <= 60; i++) { const p = c.getPointAt(i / 60); m = Math.min(m, Math.hypot(p.x - x, p.z - z)); } return m; };
type Hs = { x: number; z: number; w: number; h: number; d: number; yaw: number; c: string; r: string; tree: boolean };
const houses = () => once("fr-houses", () => {
  const out: Hs[] = [], inside = (x: number, z: number) => { let k = false; for (let i = 0, j = ISLE.length - 1; i < ISLE.length; j = i++) { const [xi, yi] = ISLE[i], [xj, yj] = ISLE[j]; if (yi > -z !== yj > -z && x < ((xj - xi) * (-z - yi)) / (yj - yi) + xi) k = !k; } return k; };
  for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) {
    const x = -4 + i * 0.58 + 0.24 * (random(`hx${i}|${j}`) - 0.5), z = -4.2 + j * 0.6 + 0.24 * (random(`hz${i}|${j}`) - 0.5), tree = random(`ht${i}|${j}`) > 0.66;
    if (!inside(x * 1.1, z * 1.09) || nearest(x, z, LONG, "long") < 0.56 || nearest(x, z, SHORT, "short") < 0.6 || nearest(x, z, RIVER, "river") < 0.52) continue;
    if ((Math.abs(x - ST[0]) < 1.45 && Math.abs(z - ST[2]) < 0.95) || (Math.abs(x - RANK[0]) < 1.55 && Math.abs(z - RANK[2]) < 0.6) || Math.hypot(x - AL[0], z - AL[2]) < 0.85 || (Math.abs(x - OF[0]) < 1.05 && Math.abs(z - OF[2]) < 0.95)) continue;
    out.push({ x, z, tree, w: 0.32 + 0.12 * random(`hw${i}|${j}`), h: 0.26 + 0.34 * Math.pow(random(`hh${i}|${j}`), 1.6), d: 0.32 + 0.1 * random(`hd${i}|${j}`), yaw: (random(`hy${i}|${j}`) - 0.5) * 0.3, c: ["#F6E3CC", "#EFCDB5", "#F9EFE2", "#E9D7C9", "#F3D9A8"][Math.floor(random(`hc${i}|${j}`) * 5)], r: ["#C9765A", "#B5654B", "#A9877A", "#D08D6C"][Math.floor(random(`hr${i}|${j}`) * 4)] });
  }
  return out;
});
const wallGeo = () => once("fr-wall", () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
const roofGeo = () => once("fr-roof", () => new THREE.ConeGeometry(0.76, 0.5, 4).rotateY(Math.PI / 4).translate(0, 0.25, 0));
const winGeo = () => build("fr-win", () => [-0.24, 0.24].flatMap((x) => [0.36, 0.72].map((y): Part => ({ g: BX(0.2, 0.17, 0.02), c: "#FFFFFF", at: [x, y, 0.5] }))));
// wave 0-1: the houses rise from left to right
const Houses: React.FC<{ wave: number }> = ({ wave }) => {
  const L = houses(), k = (h: Hs) => { const u = clamp01((wave * 1.35 - (h.x + 4.2) / 8.6) / 0.32); return u >= 1 ? 1 : Math.max(0.001, u * (2.1 - 1.1 * u)); }, B = L.filter((h) => !h.tree), R = L.filter((h) => h.tree), white = clay("#FFFFFF", { rough: 0.85 });
  return wave <= 0.01 ? null : (
    <>
      <Copies geo={wallGeo()} mat={white} items={B.map((h) => ({ p: [h.x, 0, h.z], s: [h.w, h.h * k(h), h.d], yaw: h.yaw, c: h.c }))} /><Copies geo={roofGeo()} mat={white} items={B.map((h) => ({ p: [h.x, h.h * k(h), h.z], s: [h.w * 1.04, 0.42 * k(h), h.d * 1.04], yaw: h.yaw, c: h.r }))} />
      <Copies geo={winGeo()} mat={clay("#6D86A6", { rough: 0.3 })} shadow={false} items={B.map((h) => ({ p: [h.x, 0, h.z], s: [h.w, h.h * k(h), h.d], yaw: h.yaw }))} />
      <Copies geo={once("fr-tr", () => new THREE.CylinderGeometry(0.035, 0.045, 0.2, 8).translate(0, 0.1, 0))} mat={clay("#8A5F3F")} items={R.map((h) => ({ p: [h.x, 0, h.z], s: k(h) }))} /><Copies geo={once("fr-cr", () => new THREE.SphereGeometry(0.17, 16, 12).translate(0, 0.32, 0))} mat={white} items={R.map((h) => ({ p: [h.x, 0, h.z], s: [k(h) * (0.8 + h.w), k(h) * (0.8 + h.h), k(h) * (0.8 + h.w)], c: h.yaw > 0 ? "#7DB862" : "#5FA04A" }))} />
    </>
  );
};
// the main station: arches, a clock tower with a spire and a horseman in front (a nod to Yerevan's)
const stationGeo = () => build("fr-station", () => {
  const S = "#F3DDB9", T2 = "#FFF6E6", D = "#4F5B78", o: Part[] = [{ g: BX(2.35, 0.08, 1.05, 0.02), c: "#CDBFB3", at: [0, 0.04, 0.05] }, { g: BX(2.2, 0.62, 0.62, 0.02), c: S, at: [0, 0.38, 0] }, { g: BX(2.3, 0.07, 0.72, 0.02), c: T2, at: [0, 0.71, 0] }, { g: BX(2.24, 0.12, 0.5, 0.03), c: "#C9765A", at: [0, 0.79, -0.02] }];
  for (const x of [-0.92, -0.62, 0.62, 0.92]) o.push({ g: BX(0.17, 0.26, 0.03), c: D, at: [x, 0.32, 0.315] }, { g: ARCH(0.085, 0.03), c: D, at: [x, 0.45, 0.315] });
  o.push({ g: BX(0.82, 0.92, 0.78, 0.02), c: "#F7E6C8", at: [0, 0.5, 0.02] }, { g: BX(0.9, 0.08, 0.86, 0.02), c: T2, at: [0, 0.98, 0.02] }, { g: BX(0.36, 0.4, 0.04), c: D, at: [0, 0.3, 0.415] }, { g: ARCH(0.18, 0.04), c: D, at: [0, 0.5, 0.415] });
  o.push({ g: BX(0.44, 0.5, 0.44, 0.02), c: "#F3DDB9", at: [0, 1.25, 0.02] }, { g: BX(0.52, 0.06, 0.52, 0.02), c: T2, at: [0, 1.51, 0.02] }, { g: CY(0.15, 0.024, 30), c: "#FFFFFF", at: [0, 1.27, 0.245], rot: [Math.PI / 2, 0, 0] }, { g: BX(0.018, 0.1, 0.01), c: "#2E2933", at: [0, 1.31, 0.262] }, { g: BX(0.07, 0.018, 0.01), c: "#2E2933", at: [0.03, 1.27, 0.262] });
  o.push({ g: CY(0.2, 0.16, 8, 0.15), c: "#C9765A", at: [0, 1.61, 0.02] }, { g: CY(0.12, 0.75, 12, 0.008), c: "#8E9AAF", at: [0, 2.05, 0.02] }, { g: sp(), c: "#E3B34C", at: [0, 2.44, 0.02], s: [0.045, 0.045, 0.045] });
  const G = "#4E7F78", hx = 0.98, hz = 0.82; // the horseman
  o.push({ g: BX(0.3, 0.22, 0.2, 0.02), c: "#B9A79C", at: [hx, 0.11, hz] }, { g: sp(), c: G, at: [hx, 0.38, hz], s: [0.15, 0.075, 0.06], rot: [0, 0, 0.5] }, limb([hx + 0.1, 0.44, hz], [hx + 0.18, 0.58, hz], 0.045, 0.032, G), { g: sp(), c: G, at: [hx + 0.22, 0.59, hz], s: [0.065, 0.032, 0.03], rot: [0, 0, -0.5] });
  for (const q of [-1, 1]) o.push(limb([hx - 0.1, 0.33, hz + q * 0.035], [hx - 0.09, 0.22, hz + q * 0.035], 0.022, 0.016, G), limb([hx + 0.1, 0.42, hz + q * 0.035], [hx + 0.2, 0.39 + 0.03 * q, hz + q * 0.035], 0.02, 0.014, G));
  o.push(limb([hx - 0.02, 0.44, hz], [hx - 0.01, 0.6, hz], 0.04, 0.034, G), { g: sp(), c: G, at: [hx, 0.65, hz], s: [0.034, 0.038, 0.034] }, limb([hx + 0.0, 0.57, hz], [hx + 0.16, 0.7, hz + 0.03], 0.014, 0.005, G));
  return o;
});
// the almond: the city's siren, on its tower. alarm 0-1; look: where the eyes go
const ALM: [number, number][] = [[0, 0], [0.2, 0.05], [0.335, 0.24], [0.365, 0.46], [0.29, 0.74], [0.14, 0.97], [0.03, 1.09], [0, 1.1]];
const towerGeo = () => build("fr-tower", () => { const o: Part[] = [{ g: CY(0.5, 0.1, 40), c: "#CDBFB3", at: [0, 0.05, 0] }]; for (let i = 0; i < 4; i++) o.push({ g: CY(0.235 - 0.01 * i, 0.2, 32), c: i % 2 ? "#FFFFFF" : "#F08FB4", at: [0, 0.2 + 0.2 * i, 0] }); o.push({ g: CY(0.36, 0.07, 40), c: "#FFFFFF", at: [0, 0.93, 0] }); return o; });
type AlmP = { at?: V3; s?: number; t: number; alarm: number; look?: [number, number]; squint?: number; yaw?: number; tilt?: number; bare?: boolean };
const Almond: React.FC<AlmP> = ({ at = [0, 0, 0], s = 1, t, alarm, look = [0, 0], squint = 0, yaw = 0, tilt = 0, bare }) => {
  const a = clamp01(alarm), sh = a * 0.03 * Math.sin(t * 60), m = gloss(ALARM, { rough: 0.38, emissive: ALARM, glow: r10(0.08 + 0.25 * a * (0.5 + 0.5 * Math.sin(t * 14))) }), ink = gloss("#2B2530");
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
      {bare ? null : <Built g={towerGeo()} mat={painted(0.5, { coat: 0.2 })} />}
      <group position={[sh, 0.95, 0]} rotation={[0, 0, tilt + sh * 1.5]} scale={[1 + 0.05 * a * Math.sin(t * 30), 1 - 0.04 * a * Math.sin(t * 30), 1]}>
        <Lathe at={[0, 0, 0]} name="fr-almond" pts={ALM} scale={[1, 1, 0.8]} mat={m} />
        {[-0.55, 0, 0.55].map((x) => <Tube key={x} name={`fr-ridge${x}`} pts={[[x * 0.33, 0.1, 0.24 - 0.09 * Math.abs(x)], [x * 0.62, 0.3, 0.285 - 0.13 * Math.abs(x)], [x * 0.55, 0.62, 0.262 - 0.12 * Math.abs(x)], [x * 0.2, 0.92, 0.135]]} r={0.007} mat={clay("#C93C76")} shadow={false} />)}
        {[-1, 1].map((q) => (
          <group key={q}>
            <Ball at={[q * 0.115, 0.56, 0.225]} r={[0.085, 0.1 * (1 - 0.45 * squint), 0.05]} mat={gloss("#FFFFFF", { rough: 0.2 })} />
            <Ball at={[q * 0.115 + 0.03 * look[0], 0.555 + 0.035 * look[1], 0.262]} r={[0.036 - 0.01 * a, 0.045 - 0.012 * a, 0.02]} mat={ink} shadow={false} /><Ball at={[q * 0.115 + 0.03 * look[0] + 0.012, 0.572 + 0.035 * look[1], 0.281]} r={0.009} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} />
            <Seg a={[q * 0.05, 0.68 + 0.05 * a - 0.03 * squint, 0.235]} b={[q * 0.19, 0.69 - 0.03 * a + 0.01 * squint, 0.2]} r={0.013} mat={ink} shadow={false} />
            {/* its two horns */}
            <group position={[q * 0.33, 0.4, 0.02]} rotation={[0, q * 0.95, 0]}><mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#FFFFFF", { side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.15 + 0.02 * a * Math.sin(t * 40), 0.045, 0.3, 32, 1, true]} /></mesh><mesh position={[0, 0, 0.31]} material={gloss(RED)}><torusGeometry args={[0.15 + 0.02 * a * Math.sin(t * 40), 0.02, 12, 36]} /></mesh></group>
          </group>
        ))}
        {a > 0.15 ? <group position={[0, 0.33, 0.27]}><Ball at={[0, 0, 0]} r={[0.105, 0.05 + 0.065 * a, 0.03]} mat={gloss("#7A2230")} shadow={false} /><Ball at={[0, -0.05 * a - 0.015, 0.018]} r={[0.055, 0.03, 0.02]} mat={clay("#EF7F92")} shadow={false} /><RBox at={[0, 0.045 + 0.05 * a, 0.02]} size={[0.12, 0.024, 0.02]} r={0.008} mat={clay("#FFFFFF")} shadow={false} /></group>
          : <Tube name={squint > 0.5 ? "fr-am2" : "fr-am1"} pts={squint > 0.5 ? [[-0.05, 0.345, 0.283], [0, 0.35, 0.289], [0.05, 0.335, 0.283]] : [[-0.06, 0.36, 0.281], [0, 0.33, 0.288], [0.06, 0.36, 0.281]]} r={0.012} mat={ink} shadow={false} />}
        <group position={[0, 1.08, 0]}><mesh position={[0, 0, 0]} material={clay("#3B3642")} castShadow><cylinderGeometry args={[0.1, 0.12, 0.06, 28]} /></mesh><Ball at={[0, 0.06, 0]} r={[0.085, 0.12, 0.085]} mat={clay("#FF4D5E", { rough: 0.15, coat: 1, emissive: "#FF2F45", glow: r10(a > 0.1 ? 0.5 + 1.2 * Math.max(0, Math.sin(t * 14)) : 0.1) })} /></group>
      </group>
    </group>
  );
};
// rings of the alarm, flat over the city
const Rings: React.FC<{ at: V3; t: number; t0: number; R?: number; n?: number; up?: boolean }> = ({ at, t, t0, R = 6, n = 4, up }) => <>{Array.from({ length: n }, (_, i) => { const u = (t - t0) / 1.6 - i / n; if (u <= 0) return null; const k = u % 1; return <mesh key={i} position={at} rotation={[up ? 0 : Math.PI / 2, 0, 0]} scale={0.4 + R * k} material={fade(ALARM, 0.85 * (1 - k), { emissive: ALARM, glow: 0.5 })}><torusGeometry args={[1, 0.05 / (0.4 + R * k), 8, 90]} /></mesh>; })}</>;

const taxiGeo = () => build("fr-taxi", () => {
  const Y = "#FFC91F", K = "#2E2933", o: Part[] = [{ g: BX(1.0, 0.22, 0.46, 0.09), c: Y, at: [0, 0.23, 0] }, { g: BX(0.54, 0.22, 0.4, 0.08), c: Y, at: [-0.05, 0.42, 0] }, { g: BX(0.56, 0.13, 0.34, 0.03), c: "#3C4E63", at: [-0.05, 0.43, 0] }, { g: BX(0.42, 0.13, 0.415, 0.03), c: "#3C4E63", at: [-0.05, 0.43, 0] }, { g: BX(0.2, 0.09, 0.13, 0.02), c: "#FFFFFF", at: [-0.05, 0.57, 0] }];
  for (const z of [-1, 1]) { for (let i = 0; i < 9; i++) o.push({ g: BX(0.09, 0.05, 0.012), c: i % 2 ? K : "#FFFFFF", at: [-0.36 + 0.09 * i, 0.25, z * 0.229] }); for (const x of [-0.3, 0.32]) o.push({ g: CY(0.115, 0.1, 24), c: K, at: [x, 0.115, z * 0.2], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.055, 0.108, 16), c: "#DDE3EA", at: [x, 0.115, z * 0.2], rot: [Math.PI / 2, 0, 0] }); o.push({ g: sp(), c: "#FFF4C9", at: [0.49, 0.25, z * 0.15], s: [0.03, 0.045, 0.045] }); }
  return o;
});
const Taxi: React.FC<{ at: V3; yaw?: number; s?: number; hop?: number }> = ({ at, yaw = 0, s = 1, hop = 0 }) => <group position={[at[0], at[1] + hop, at[2]]} rotation={[0, yaw, 0]} scale={s} dispose={null}><Built g={taxiGeo()} mat={painted(0.35, { coat: 0.5, env: 0.7 })} /></group>;
const tramGeo = () => build("fr-tram", () => { const Y = "#FFC91F", o: Part[] = [{ g: BX(1.15, 0.36, 0.42, 0.07), c: Y, at: [0, 0.35, 0] }, { g: BX(1.17, 0.13, 0.44, 0.03), c: "#FFFFFF", at: [0, 0.41, 0] }, { g: BX(1.08, 0.05, 0.38, 0.02), c: "#E3A90C", at: [0, 0.55, 0] }, { g: BX(1.0, 0.1, 0.34, 0.02), c: "#3B3642", at: [0, 0.12, 0] }]; for (let i = 0; i < 4; i++) o.push({ g: BX(0.18, 0.1, 0.45), c: "#4F6A8E", at: [-0.39 + 0.26 * i, 0.41, 0] }); o.push({ g: BX(1.18, 0.1, 0.24), c: "#4F6A8E", at: [0, 0.41, 0] }, { g: sp(), c: "#FFF4C9", at: [0.58, 0.27, 0], s: [0.03, 0.05, 0.05] }); for (const x of [-0.34, 0.34]) for (const z of [-0.18, 0.18]) o.push({ g: CY(0.085, 0.06, 18), c: "#2E2933", at: [x, 0.085, z], rot: [Math.PI / 2, 0, 0] }); return o; });
const Tram: React.FC<{ at: V3; yaw?: number; s?: number; load?: React.ReactNode }> = ({ at, yaw = 0, s = 1, load }) => <group position={at} scale={s} dispose={null}><group rotation={[0, yaw, 0]}><Built g={tramGeo()} mat={painted(0.4, { coat: 0.4 })} /></group>{load}</group>;
const bikeGeo = () => build("fr-bike", () => { const Y = "#FFC91F"; return [{ g: BX(0.5, 0.07, 0.14, 0.03), c: Y, at: [0, 0.14, 0] }, { g: BX(0.24, 0.17, 0.15, 0.06), c: Y, at: [-0.15, 0.25, 0] }, { g: BX(0.22, 0.05, 0.13, 0.02), c: "#3B3642", at: [-0.14, 0.355, 0] }, limb([0.2, 0.14, 0], [0.14, 0.47, 0], 0.035, 0.024, Y), limb([0.14, 0.47, -0.12], [0.14, 0.47, 0.12], 0.018, 0.018, "#3B3642"), { g: sp(), c: "#FFF4C9", at: [0.2, 0.36, 0], s: [0.035, 0.045, 0.045] }, ...[-0.22, 0.27].flatMap((x): Part[] => [{ g: CY(0.095, 0.06, 22), c: "#2E2933", at: [x, 0.095, 0], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.045, 0.066, 16), c: "#DDE3EA", at: [x, 0.095, 0], rot: [Math.PI / 2, 0, 0] }])]; });
// the courier: a helmet, a scooter, a card on the back that is always turned to us
const Courier: React.FC<{ at: V3; yaw?: number; s?: number; t: number; go?: number; card?: number; tilt?: number }> = ({ at, yaw = 0, s = 1, t, go = 1, card = 1, tilt = -0.62 }) => (
  <group position={[at[0], at[1] + 0.02 * go * Math.abs(Math.sin(t * 26)), at[2]]} scale={s} dispose={null}>
    <group rotation={[0, yaw, -0.09 * go]}><Built g={bikeGeo()} mat={painted(0.35, { coat: 0.5 })} /><Seg a={[-0.12, 0.38, 0]} b={[-0.06, 0.62, 0]} r={0.085} r2={0.07} mat={clay("#6C7A9C")} />{[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[-0.06, 0.58, q * 0.07]} b={[0.13, 0.48, q * 0.1]} r={0.026} mat={clay("#6C7A9C")} /><Seg a={[-0.1, 0.38, q * 0.06]} b={[0.06, 0.19, q * 0.07]} r={0.034} mat={clay("#4A5578")} /></React.Fragment>)}
      <Ball at={[-0.03, 0.78, 0]} r={0.12} mat={clay(PAPER.skin)} /><mesh position={[-0.035, 0.8, 0]} rotation={[0, 0, 0.15]} geometry={once("fr-helm", () => new THREE.SphereGeometry(0.137, 28, 16, 0, Math.PI * 2, 0, 1.45))} material={gloss("#F2F4F8")} castShadow /><Seg a={[0.075, 0.77, -0.05]} b={[0.075, 0.77, 0.05]} r={0.03} mat={gloss("#2B2530")} /></group>
    <Pic rough at={[-0.12, 1.22, 0]} rot={[tilt, 0, 0.03 * Math.sin(t * 13) * go]} s={0.62 * card} />
  </group>
);
const officeGeo = () => build("fr-office", () => { const C = "#CFEAE4", D = "#1E9C8C", o: Part[] = [{ g: BX(1.7, 0.08, 1.2, 0.02), c: "#CDBFB3", at: [0, 0.04, 0.05] }, { g: BX(1.5, 1.9, 0.95, 0.03), c: C, at: [0, 0.98, 0] }, { g: BX(1.62, 0.1, 1.07, 0.03), c: D, at: [0, 1.95, 0] }, { g: BX(1.56, 0.07, 1.0, 0.02), c: D, at: [0, 0.62, 0] }, { g: BX(0.32, 0.46, 0.04, 0.01), c: D, at: [0, 0.3, 0.48] }]; for (const y of [0.92, 1.45]) for (const x of [-0.48, 0, 0.48]) o.push({ g: BX(0.32, 0.34, 0.03), c: "#FFFFFF", at: [x, y, 0.475] }, { g: BX(0.25, 0.27, 0.03), c: "#FFE08A", at: [x, y, 0.485] }); for (const x of [-0.48, 0.48]) o.push({ g: BX(0.32, 0.28, 0.03), c: "#7FA9B8", at: [x, 0.32, 0.475] }); return o; });
const Office: React.FC<{ at?: V3; s?: number }> = ({ at = OF, s = 1 }) => <group position={at} scale={s} dispose={null}><Built g={officeGeo()} mat={painted(0.6)} /><group position={[0.1, 2.42, 0.1]} rotation={[0, 0, 0.1]}><mesh material={metal("#D9A93F")} castShadow><torusGeometry args={[0.26, 0.045, 14, 44]} /></mesh><mesh material={clay("#BFE6F5", { opacity: 0.55, rough: 0.05, coat: 1 })}><circleGeometry args={[0.25, 40]} /></mesh><Seg a={[0.19, -0.19, 0]} b={[0.38, -0.38, 0]} r={0.045} mat={clay("#8A5A35")} /></group></group>;
const PAGE = "#FFFBF1", TBL = "#CFDFE8";
const pagesGeo = (q: number) => build(`fr-pages${q}`, () => { const o: Part[] = [{ g: BX(7.9, 0.3, 11.4, 0.08), c: PAGE, at: [q * 4.0, -0.65, 0.2] }, { g: BX(8.3, 0.1, 12.0, 0.04), c: "#D9775A", at: [q * 4.05, -0.85, 0.2] }]; for (let i = 0; i < 17; i++) o.push({ g: BX(i % 5 === 4 ? 1.3 : 2.2, 0.01, 0.09), c: "#D5CBBE", at: [q * (6.35 - (i % 5 === 4 ? 0.45 * q : 0)), -0.497, -4.6 + 0.58 * i] }); return o; });
const COVERQ = (() => { const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0))); return [e.x, e.y, e.z] as V3; })();
type CityP = { t: number; open?: number; rise?: number; wave?: number; short?: number; long?: number; grey?: number; web?: number; alarm?: number; almond?: Partial<AlmP>; ring0?: number; rank?: React.ReactNode; gates?: boolean; shortHot?: number; dim?: number; children?: React.ReactNode };
const City: React.FC<CityP> = ({ t, open = 1, rise = 1, wave = 1, short = 1, long = 1, grey = 1, web = 0, alarm = 0, almond = {}, ring0, rank, gates, shortHot = 1, children }) => {
  const n = Math.round(7 * short), lm = (x: number) => { const u = clamp01((wave * 1.35 - (x + 4.2) / 8.6) / 0.32); return Math.max(0.001, u >= 1 ? 1 : u * (2.1 - 1.1 * u)); };
  return (
    <group dispose={null}>
      <Built g={pagesGeo(1)} mat={painted(0.9)} />
      <group position={[0, -0.8 * (1 - open) * 0, 0]} rotation={[0, 0, -Math.PI * (1 - open)]}><Built g={pagesGeo(-1)} mat={painted(0.9)} />
        {open < 0.7 ? <><Words at={[-4.05, -0.915, -2.9]} rot={COVERQ} h={3.4} max={11.6} color="#FFF6E6">Ապուշ ուղեղը</Words><Words at={[-4.05, -0.915, 4.6]} rot={COVERQ} h={2.3} max={10} color="#FFE3B0">Դին Բըրնեթ</Words><group position={[-4.05, -0.95, 0.9]} rotation={COVERQ} scale={2.0}><Puff name="fr-cover" pts={[[-0.86, -0.1], [-0.92, 0.25], [-0.72, 0.6], [-0.3, 0.78], [0.15, 0.78], [0.5, 0.58], [0.66, 0.26], [0.58, 0.0], [0.28, -0.1], [0.08, -0.32], [-0.3, -0.36], [-0.6, -0.26]]} depth={0.02} bevel={0.05} mat={clay("#F59DB8")} /></group></> : null}</group>
      {rise > 0.02 ? (
        <group scale={[rise, rise, rise]}>
          <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]}><Puff name="fr-isle" pts={ISLE} depth={0.33} bevel={0.06} mat={clay("#DCE9CB", { rough: 0.95 })} /></group>
          <Swarm r={0.3} mat={clay("#F3A3BC", { rough: 0.55, coat: 0.12 })} pts={once("fr-rim", () => { const c = new THREE.CatmullRomCurve3(ISLE.map(([x, y]) => new THREE.Vector3(x, 0, -y)), true, "centripetal"); return Array.from({ length: 50 }, (_, i) => { const p = c.getPointAt(i / 50), k = 1.045 + 0.02 * Math.sin(i * 2.3); return { p: [p.x * k, -0.3 + 0.05 * Math.sin(i * 1.7), p.z * k] as V3, r: 0.33 + 0.07 * Math.sin(i * 2.9) }; }); })} />
          <Road name="river" pts={RIVER} w={0.52} c="#8CCBEF" y={0.006} />
          {GREYS.map((p, i) => <React.Fragment key={i}><Road name={`g${i}`} pts={p} w={0.2} c="#BDB8C2" y={0.01} to={grey} /></React.Fragment>)}
          {web > 0.01 ? WEB.map((p, i) => <Road key={i} name={`w${i}`} pts={p} w={0.17} c={i % 2 ? "#A19BA9" : "#8F899A"} y={0.014 + 0.0012 * i} to={clamp01(web * 2.2 - i * 0.11)} />) : null}
          <Road name="long" pts={LONG} w={0.5} c="#E9F6F2" y={0.02} to={long} /><Road name="long" pts={LONG} w={0.4} c={CALM} y={0.026} to={long} />
          <Copies geo={BX(0.17, 0.01, 0.035)} mat={clay("#FFFFFF")} shadow={false} items={Array.from({ length: 34 }, (_, i) => { const u = (i + 0.5) / 34, q = along("long", LONG, 0.5, u); return { p: [q.p[0], 0.032, q.p[2]] as V3, yaw: q.yaw, s: u < long ? 1 : 0.001 }; })} />
          {long > 0.7 ? <group position={[-1.75, 0.05, -2.24]} rotation={[0, 0.2, 0]}>{[-1, 1].map((q) => <group key={q}><RBox at={[q * 0.3, 0.09, 0]} size={[0.06, 0.16, 0.95]} r={0.02} mat={clay("#F7EFE2")} /></group>)}</group> : null}
          <Copies geo={BX(0.23, 0.05, 0.44, 0.015)} mat={gloss(ALARM, { emissive: ALARM, glow: 0.15 })} items={Array.from({ length: 7 }, (_, i) => { const q = along("short", SHORT, 0.4, (i + 0.5) / 7); return { p: [q.p[0], 0.03, q.p[2]] as V3, yaw: q.yaw, s: [i < n ? 1 : 0.001, 1, shortHot] as V3 }; })} />
          <Houses wave={wave} />
          <group position={ST} scale={[1, lm(ST[0]), 1]}><Built g={stationGeo()} mat={painted(0.75)} /></group>
          <Almond at={AL} s={lm(AL[0])} t={t} alarm={alarm} {...almond} />
          <group scale={[1, lm(OF[0]), 1]}><Office /></group>
          {rank ?? <Rank k={lm(RANK[0])} t={t} />}
          {ring0 !== undefined && t > ring0 ? <Rings at={[AL[0], 1.5, AL[2]]} t={t} t0={ring0} /> : null}
          {children}
        </group>
      ) : null}
      {gates ? <Gates t={t} /> : null}
    </group>
  );
};
const Rank: React.FC<{ k?: number; t: number; go?: [number, number, number]; up?: number }> = ({ k = 1, t, go = [0, 0, 0], up = 0 }) => (
  <group position={RANK} scale={k}>
    <RBox at={[0, 0.015, 0]} size={[2.7, 0.03, 0.62]} r={0.01} mat={clay("#8F899A", { rough: 0.9 })} />
    {[0, 1, 2].map((i) => { const u = go[i], p: V3 = [-0.86 + 0.86 * i + (i === 2 ? 4.5 : i === 1 ? 1.2 : -2.6) * u, 0.02, 0.02 + (i === 2 ? 0.4 : i === 1 ? 3.4 : 1.6) * u * u]; return <Taxi key={i} at={p} s={0.72} yaw={i === 2 ? -0.1 * u : i === 1 ? -1.2 * smooth(u * 2) : u > 0.02 ? Math.PI + 0.5 * u : 0} hop={0.06 * up * Math.abs(Math.sin(t * 13 + i))} />; })}
    <Seg a={[-1.5, 0, 0.05]} b={[-1.5, 0.85, 0.05]} r={0.025} mat={clay("#3B3642")} /><RBox at={[-1.5, 0.95, 0.05]} size={[0.52, 0.27, 0.05]} r={0.03} rot={[-0.3, 0, 0]} mat={gloss(SIG)} /><Words at={[-1.5, 0.956, 0.082]} rot={[-0.3, 0, 0]} h={0.24}>ՏԱՔՍԻ</Words>
  </group>
);
// the eye and the ear at the edge of the book, each with a track to the station
const EYEG: V3 = [-6.0, 0, 1.55], EARG: V3 = [-6.0, 0, 3.75], TR1: V3[] = [[-5.6, 0, 1.75], [-4.6, 0, 1.95], [-4.0, 0, 1.9], [-3.65, 0, 1.85]], TR2: V3[] = [[-5.6, 0, 3.55], [-5.0, 0, 3.4], [-4.4, 0, 3.05], [-3.85, 0, 2.7]], TR3: V3[] = [[-5.3, 0, 1.7], [-4.9, 0, 0.6], [-4.2, 0, 0.2], [-3.5, 0, 0.15]];
const EARP: [number, number][] = [[-0.12, -0.6], [0.12, -0.62], [0.26, -0.42], [0.3, -0.1], [0.46, 0.18], [0.44, 0.5], [0.2, 0.74], [-0.12, 0.72], [-0.34, 0.46], [-0.36, 0.05], [-0.26, -0.35]];
const Gates: React.FC<{ t: number }> = ({ t }) => (
  <>
    {([[TR1, "t1", 1], [TR2, "t2", 1]] as const).map(([p, n]) => <React.Fragment key={n}><Road name={n} pts={p as V3[]} w={0.42} c="#A79FA9" y={0.03} /><Copies geo={BX(0.07, 0.03, 0.5)} mat={clay("#7C6A5C")} items={Array.from({ length: 13 }, (_, i) => { const q = along(n, p as V3[], 0.42, (i + 0.5) / 13); return { p: [q.p[0], 0.045, q.p[2]] as V3, yaw: q.yaw }; })} /></React.Fragment>)}
    {Array.from({ length: 9 }, (_, i) => { const q = along("t3", TR3, 0.2, (i + 0.3) / 9); return <RBox key={i} at={[q.p[0], 0.03, q.p[2]]} size={[0.14, 0.03, 0.13]} r={0.01} rot={[0, q.yaw, 0]} mat={clay(GREY)} />; })}
    <group position={EYEG} rotation={[-0.25, 0.9, 0]}><Ball at={[0, 0.62, 0]} r={0.62} mat={gloss("#FFFFFF", { rough: 0.15 })} /><Ball at={[0.06 * Math.sin(t * 1.4), 0.66, 0.34]} r={[0.31, 0.31, 0.3]} mat={gloss("#2F8FD6", { rough: 0.2 })} /><Ball at={[0.07 * Math.sin(t * 1.4), 0.67, 0.5]} r={[0.15, 0.15, 0.15]} mat={gloss("#17141C")} shadow={false} /><Ball at={[0.12, 0.8, 0.6]} r={0.05} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} /><mesh position={[0, 0.62, -0.02]} rotation={[-0.75, 0, 0]} geometry={once("fr-glid", () => new THREE.SphereGeometry(0.68, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay(PAPER.skin, { side: THREE.DoubleSide })} castShadow /></group>
    <group position={[EARG[0], 0.72, EARG[2]]} rotation={[-0.35, 0.5, 0]} scale={1.05}><Puff name="fr-ear" pts={EARP} depth={0.1} bevel={0.09} mat={clay(PAPER.skin, { rough: 0.55 })} /><Tube name="fr-ear1" pts={[[-0.18, 0.34, 0.29], [-0.02, 0.56, 0.3], [0.24, 0.48, 0.3], [0.28, 0.2, 0.29], [0.12, -0.05, 0.28], [0.1, -0.3, 0.27]]} r={0.05} mat={clay("#EDAF88")} /><Ball at={[-0.04, 0.05, 0.22]} r={[0.12, 0.16, 0.08]} mat={clay("#B96F58")} /></group>
  </>
);
const Desk: React.FC<StudioProps> = ({ children, ...p }) => <Studio at={[0, 0, 0]} area={7.5} floor={false} bg={TBL} ambient={0.82} shade={0.7} light={2.5} keyDir={[-5, 11, 6]} {...p}><RBox at={[0, -1.05, 0]} size={[60, 0.3, 60]} mat={clay(TBL, { rough: 0.95 })} shadow={false} />{children}</Studio>;
const PIT = 0.82;

// ================================================================ station: the book opens, a city stands up
const PopUp: React.FC<ShotP> = ({ t, T }) => {
  const o = smooth((t - T.brain + 0.75) / 0.95), rise = o < 0.55 ? 0 : Math.min(1.02, pop(t, T.brain - 0.15, 8, 0.7)), wave = clamp01((t - T.city + 0.75) / 1.15);
  const cam = shotAt(t, [{ at: 0, c: [4.05, 0, 0.3], h: 14.2, yaw: 0.14, pitch: 0.98 }, { at: T.st.start, dur: 1.2, c: [4.05, 0, 0.3], h: 13.2, yaw: 0.06, pitch: 0.95 }, { at: T.brain - 0.7, dur: 1.4, c: [0, 0, 0.1], h: 11.4, yaw: 0.0, pitch: PIT }, { at: T.city - 0.3, dur: 1.6, c: [0, 0.2, 0], h: 9.4, yaw: -0.08, pitch: PIT - 0.06 }]);
  return (
    <>
      <Desk view={cam}><City t={t} open={o} rise={Math.max(0, rise)} wave={wave} short={0} long={0} grey={wave} /></Desk>
      <Note on={pop(t, T.brain + 0.3)}>մոդել</Note>
      <Tag x={540} y={236} on={pop(t, T.brain - 0.05)} size={58}>ուղեղը՝ որպես քաղաք</Tag>
    </>
  );
};
const CARDTILT = -0.6;
const SndCard: React.FC<{ s: number }> = ({ s }) => <group position={[0, 0.95, 0.05]} rotation={[CARDTILT, 0, 0]} scale={s}><RBox at={[0, 0, -0.03]} size={[1.1, 1.0, 0.05]} r={0.02} mat={clay("#FFFFFF")} /><Arcs at={[-0.12, 0, 0.03]} dir={[1, 0, 0]} s={0.95} /></group>;
const Trains: React.FC<ShotP> = ({ t, T }) => {
  const a = smooth((t - T.seen + 0.25) / (T.main - T.seen + 0.1)), b = smooth((t - T.heard + 0.25) / (T.main - T.heard + 0.25)), c = smooth((t - T.heard - 0.4) / 1.6), A = along("t1", TR1, 0.42, 0.04 + 0.96 * a), B = along("t2", TR2, 0.42, 0.04 + 0.96 * b), C = along("t3", TR3, 0.2, c), glow = pop(t, T.main - 0.05);
  const cam = shotAt(t, [{ at: 0, c: [-4.3, 0.45, 2.3], h: 5.2, yaw: 0.05, pitch: 0.68 }, { at: T.seen - 0.2, dur: 2.6, c: [-3.3, 0.6, 2.1], h: 5.0, yaw: -0.02 }, { at: T.main - 0.15, dur: 1.3, c: [-2.2, 0.95, 2.1], h: 3.9, yaw: 0.05, pitch: 0.5 }]);
  const hop = 0.08 * bump(t, T.main, 0.4) + 0.08 * bump(t, T.thal, 0.4);
  return (
    <>
      <Desk view={cam} at={[-3, 0, 2]} area={5}>
        <City t={t} short={0} long={0} gates>
          <Tram at={[A.p[0], 0.05 + hop, A.p[2]]} yaw={A.yaw} s={0.85} load={<Pic at={[0, 1.35, -0.1]} rot={[CARDTILT, 0, 0]} s={0.92} />} />
          <Tram at={[B.p[0], 0.05 + hop, B.p[2]]} yaw={B.yaw} s={0.85} load={<SndCard s={0.6} />} />
          {c > 0 ? <group position={[C.p[0], 0.05, C.p[2]]} rotation={[0, C.yaw, 0]}><RBox at={[0, 0.16, 0]} size={[0.36, 0.2, 0.24]} r={0.05} mat={gloss(SIG)} />{[-0.1, 0.1].map((x) => <Seg key={x} a={[x, 0.05, -0.1]} b={[x, 0.05, 0.1]} r={0.045} mat={clay("#2E2933")} />)}</group> : null}
        </City>
        {glow > 0.02 ? <pointLight position={[ST[0], 1.2, ST[2] + 1.6]} color="#FFD98A" intensity={5 * Math.min(1, glow)} distance={4} /> : null}
      </Desk>
      <Note on={1}>մոդել</Note>
      <Tag x={540} y={236} on={pop(t, T.main - 0.05) * (1 - 0.0)} size={58}>գլխավոր կայարան</Tag>
      <Tag x={400} y={348} on={pop(t, T.thal - 0.05)} size={60} bg="#FFD43B">= թալամուս</Tag>
    </>
  );
};

// ================================================================ fast: a rough copy down the short road
const Dash1: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.shortF + 0.35) / 0.8), g = smooth((t - T.leads + 0.05) / (T.almond - T.leads + 0.35)), split = smooth((t - T.fast.start - 0.25) / 0.6), S = along("short", SHORT, 0.4, 0.0 + 0.95 * g), L = along("long", LONG, 0.5, 0.02 + 0.13 * smooth((t - T.leads) / 3.2));
  const cam = shotAt(t, [{ at: 0, c: [-1.6, 0.75, 2.2], h: 4.4, yaw: 0.06, pitch: 0.58 }, { at: T.from - 0.1, dur: 1.4, c: [-0.1, 0.6, 1.9], h: 6.3, yaw: -0.03, pitch: 0.66 }, { at: T.almond - 0.35, dur: 1.2, c: [0.95, 0.95, 2.2], h: 4.7, yaw: 0.03, pitch: 0.5 }]);
  const al = screenOf([AL[0], 2.45, AL[2]], cam), seen = g > 0.6 ? 1 : 0;
  return (
    <>
      <Desk view={cam} at={[0, 0, 1.5]} area={5.4}>
        <City t={t} short={k} long={smooth((t - T.fast.start - 0.2) / 1.2)} almond={{ look: [-1, seen ? -0.6 : -0.2], squint: 0 }}>
          {split < 1 ? null : <Tram at={[L.p[0], 0.04, L.p[2]]} yaw={L.yaw} s={0.75} load={<Pic at={[0, 1.25, 0]} rot={[CARDTILT, 0, 0]} s={0.85} />} />}
          {split < 1 ? <Pic at={[ST[0] + 0.0 - 0.3 * split, 1.0 + 0.9 * split, ST[2] + 0.75]} rot={[-0.5, 0, 0]} s={0.75 + 0.1 * split} /> : null}
          <Courier at={mix3([-0.95, 0.05, 2.75], [S.p[0], 0.05, S.p[2] + 0.12], smooth((t - T.leads + 0.35) / 0.3))} yaw={S.yaw} t={t} go={g > 0 && g < 1 ? 1 : 0.15} card={split} s={0.92} />
        </City>
      </Desk>
      <Note on={1 + 0.14 * bump(t, T.fast.start + 0.2, 0.5)}>մոդել</Note>
      <Tag x={540} y={236} on={lab(t, T.shortF - 0.05, T.almond - 0.3)} size={58} bg={ALARM_L}>կարճ ճանապարհ</Tag>
      <Tag x={540} y={236} on={pop(t, T.almond - 0.05)} size={60} bg={ALARM_L}>նշաձև մարմին</Tag>
      <Tag x={Math.min(760, al.x)} y={Math.max(360, al.y - 60)} on={pop(t, T.alarmW - 0.05)} size={52} bg="#FFD43B">= ահազանգ</Tag>
    </>
  );
};
const Squint: React.FC<ShotP> = ({ t, T }) => {
  const near = smooth((t - T.only) / 0.8), man = smooth((t - T.size + 0.2) / 0.7), go = t > T.on - 0.12, al = go ? Math.min(1, pop(t, T.on - 0.12)) : 0, ask = pop(t, T.thing - 0.1) * (1 - ramp(t, T.on - 0.4, 0.2));
  const cam = shotAt(t, [{ at: 0, c: [0.0, 1.3, 0], h: 2.9, yaw: 0.12, pitch: 0.06 }, { at: T.that - 0.1, dur: 3.4, c: [-0.12, 1.32, 0], h: 2.55, yaw: -0.06 }, { at: T.on - 0.15, dur: 0.35, c: [0.32, 1.42, 0], h: 2.3, yaw: 0.02 }]);
  const shk = al * 9 * Math.sin(t * 71), P0: V3 = [-0.62, 1.48, 0.0];
  const o = (p: V3) => screenOf([P0[0] + p[0] * 0.98, P0[1] + p[1] * 0.98, 0.05], cam), hd = o([0, 0.42, 0]), ft = o([0, -0.6, 0]), hh = ft.y - hd.y, D = [`M ${hd.x} ${hd.y - hh * 0.02}`, `a ${hh * 0.105} ${hh * 0.115} 0 1 1 0.1 0`].join(" ");
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shk}px, ${shk * 0.4}px)` }}>
      <Studio view={cam} at={[0, 1.2, 0]} area={2.1} floor={false} bg="#CFDCEB" ambient={0.85} shade={0.7}>
        <RBox at={[0, -0.05, 0]} size={[12, 0.1, 5]} mat={clay("#DCE9CB")} /><RBox at={[0, 2.5, -2.2]} size={[12, 7, 0.1]} mat={clay("#CFDCEB")} shadow={false} />
        {[[-2.6, 0.9, "#F6E3CC", "#C9765A"], [-1.75, 0.7, "#EFCDB5", "#B5654B"], [2.2, 1.0, "#F9EFE2", "#A9877A"], [1.55, 0.62, "#F3D9A8", "#C9765A"], [-0.2, 0.6, "#F9EFE2", "#D08D6C"]].map(([x, h, c, r], i) => <group key={i} position={[x as number, 0, -1.5]}><RBox at={[0, (h as number) / 2, 0]} size={[0.72, h as number, 0.6]} r={0.02} mat={clay(c as string)} /><mesh position={[0, (h as number) + 0.18, 0]} rotation={[0, Math.PI / 4, 0]} material={clay(r as string)}><coneGeometry args={[0.6, 0.4, 4]} /></mesh>{[-0.17, 0.17].map((q) => <RBox key={q} at={[q, (h as number) * 0.62, 0.31]} size={[0.15, 0.2, 0.02]} r={0.006} mat={clay("#7C96B8")} shadow={false} />)}</group>)}
        <Almond at={[0.68 - 0.1 * near, 0, -0.1]} s={1.32} t={t} alarm={al} yaw={-0.32 + 0.3 * al} tilt={0.12 * near * (1 - al)} squint={near * (1 - al)} look={[al > 0.3 ? 0 : -1, al > 0.3 ? 0 : 0.1 + 0.2 * Math.sin(t * 3)]} />
        <group position={[P0[0] + 0.05, 0, 0]}>
          <Pic rough at={[0, P0[1], 0]} rot={[0, 0.06, 0.02 * Math.sin(t * 4)]} s={1.0 + 0.04 * near} />
          {/* the courier holds it up from behind */}
          {[-1, 1].map((q) => <Ball key={q} at={[q * 0.53, 1.02, 0.03]} r={0.075} mat={clay(PAPER.skin)} />)}
          <Seg a={[-0.17, 0.05, -0.12]} b={[-0.12, 0.78, -0.14]} r={0.08} mat={clay("#4A5578")} /><Seg a={[0.17, 0.05, -0.12]} b={[0.12, 0.78, -0.14]} r={0.08} mat={clay("#4A5578")} />{[-1, 1].map((q) => <RBox key={q} at={[q * 0.17, 0.05, -0.05]} size={[0.13, 0.09, 0.26]} r={0.04} mat={clay("#FFFFFF")} />)}
        </group>
        {al > 0.1 ? <Rings at={[0.6, 1.9, -0.9]} t={t} t0={T.on - 0.1} R={3.6} up /> : null}
      </Studio>
      {man > 0.02 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 1 - al }}><g fill="none" stroke={SIG} strokeWidth={13} strokeLinecap="round" strokeDasharray="22 22"><path d={D} pathLength={1000} opacity={man > 0.2 ? 1 : 0} /><path d={`M ${hd.x - hh * 0.06} ${hd.y + hh * 0.02} Q ${hd.x - hh * 0.32} ${hd.y + hh * 0.08} ${hd.x - hh * 0.3} ${hd.y + hh * 0.55} M ${hd.x + hh * 0.06} ${hd.y + hh * 0.02} Q ${hd.x + hh * 0.32} ${hd.y + hh * 0.08} ${hd.x + hh * 0.3} ${hd.y + hh * 0.55} M ${hd.x - hh * 0.2} ${hd.y + hh * 0.5} L ${hd.x - hh * 0.2} ${ft.y} M ${hd.x + hh * 0.2} ${hd.y + hh * 0.5} L ${hd.x + hh * 0.2} ${ft.y}`} opacity={man > 0.55 ? 1 : 0} /></g></svg> : null}
      <Note on={1}>մոդել</Note>
      <Tag x={540} y={236} on={lab(t, T.coarse - 0.05, T.size - 0.25)} size={60}>կոպիտ պատկեր</Tag>
      <Tag x={540} y={236} on={lab(t, T.size - 0.1, T.on - 0.35)} size={60}>մարդու չափ մի բան</Tag>
      <Tag x={hd.x} y={(hd.y + ft.y) / 2} on={ask} size={110} bg="#FFFFFF">?</Tag>
    </div>
  );
};

// ================================================================ taxi: the order to the whole body
const TaxiGo: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.hypo + 0.1) / 0.3), go = [0, 1, 2].map((i) => { const u = clamp01((t - T.order - 0.05 - 0.16 * (2 - i)) / 0.85); return u * u; }) as [number, number, number];
  const cam = shotAt(t, [{ at: 0, c: [0.6, 0.7, 2.4], h: 6.4, yaw: 0.04, pitch: 0.62 }, { at: T.taxi.start + 0.1, dur: 1.3, c: [-1.7, 0.62, 3.3], h: 3.9, yaw: -0.02, pitch: 0.5 }, { at: T.order - 0.1, dur: 1.1, c: [-1.3, 0.4, 3.6], h: 5.0, yaw: 0.04 }]);
  return (
    <>
      <Desk view={cam} at={[-0.6, 0, 2.6]} area={5}>
        <City t={t} alarm={1} ring0={T.on} rank={<Rank t={t} up={up * (go[2] > 0 ? 0 : 1)} go={go} />} />
      </Desk>
      <Note on={1} x={850} y={1060}>մոդել</Note>
      <Tag x={540} y={236} on={pop(t, T.hypo - 0.05)} size={62} bg="#FFD43B">հիպոթալամուս</Tag>
      <Tag x={540} y={336} on={lab(t, T.rank - 0.05, T.order + 0.1)} size={48}>տաքսիների կանգառ</Tag>
    </>
  );
};
const LUNG: [number, number][] = [[0.0, 0.11], [0.045, 0.09], [0.075, 0.02], [0.082, -0.07], [0.05, -0.1], [0.012, -0.075], [-0.004, 0.0], [-0.01, 0.07]];
const BodyShot: React.FC<ShotP> = ({ t, T }) => {
  const h = smooth((t - T.heartT + 0.05) / 0.25), b = smooth((t - T.breath + 0.05) / 0.25), m = smooth((t - T.tense + 0.35) / 0.4), hz = lerp(1.1, 2.6, h), hb = 1 + (0.12 + 0.24 * h) * beatK(t, hz), br = 1 + (0.05 + 0.13 * b) * Math.sin(t * lerp(2.2, 7.5, b));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.16, 0], h: 2.15, yaw: 0.14, pitch: 0.04 }, { at: T.body - 0.1, dur: 1.7, c: [0, 1.2, 0], h: 1.75, yaw: 0.02 }, { at: T.heartT - 0.2, dur: 1.4, c: [0, 1.22, 0], h: 1.36, yaw: -0.05 }, { at: T.musc - 0.35, dur: 0.9, c: [0, 1.24, 0], h: 1.6, yaw: 0.06 }]);
  const tr = m * 0.006 * Math.sin(t * 50), fist: [V3, V3] = [[-0.33, lerp(0.92, 1.36, m) + tr, lerp(0.14, 0.24, m)], [0.33, lerp(0.92, 1.36, m) - tr, lerp(0.14, 0.24, m)]];
  const pose: ToyPose = { arms: [{ to: fist[0], pole: [-1, lerp(-0.4, -1.1, m), -0.2] }, { to: fist[1], pole: [1, lerp(-0.4, -1.1, m), -0.2] }], face: { open: 0.35 + 0.15 * b * Math.sin(t * 7.5), brow: 1, worry: 0.6, blush: 0.4, sweat: t * 0.9 } };
  // each cab comes down over the face to its place
  const paths: V3[][] = [[[0.0, 1.95, 0.32], [0.02, 1.75, 0.34], [0.17, 1.5, 0.28], [0.1, 1.33, 0.27], [0.02, 1.19, 0.25]], [[-0.05, 1.95, 0.32], [-0.1, 1.72, 0.34], [-0.2, 1.48, 0.26], [-0.12, 1.32, 0.26], [-0.07, 1.2, 0.25]], [[0.05, 1.95, 0.32], [0.16, 1.7, 0.3], [0.24, 1.47, 0.2], [0.33, 1.34, 0.12], [0.37, 1.2, 0.15]]], at = [T.heartT, T.breath, T.musc + 0.3];
  const cabs = paths.map((p, i) => { const u = clamp01((t - at[i] + 0.95) / 0.95); if (u <= 0 || t > at[i] + 0.55) return null; const e = smooth(u), q = curveAt(p, e), d = curveAt(p, Math.min(1, e + 0.03)).sub(curveAt(p, Math.max(0, e - 0.03))).normalize(), z = new THREE.Vector3(0, 0.05, 1).normalize(), side = new THREE.Vector3().crossVectors(d, z).normalize(), up = new THREE.Vector3().crossVectors(side, d); return <group key={i} position={q} quaternion={new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, up, side))}><Taxi at={[0, 0, 0]} s={0.19 * (1 - smooth((t - at[i] - 0.2) / 0.3)) + 0.001} /></group>; });
  return (
    <>
      <Room view={cam} k={0.12} light={1.9} ambient={0.75}>
        <Bedroom k={0.12} t={t} eyes={1} />
        <People at={[0, 0, 0.35]} look={PJ} pose={pose} eyes={{}} hands={[{ i: 0, dir: [0.2, 1, 0.1], up: [-0.5, 0, -1], pose: "fist" }, { i: 1, dir: [-0.2, 1, 0.1], up: [0.5, 0, -1], pose: "fist" }]} onTorso={
          <group position={[0, 0.3, 0.13]}>
            <RBox at={[0, 0, 0]} size={[0.3, 0.29, 0.03]} r={0.014} mat={clay("#FFFFFF")} /><RBox at={[0, 0, 0.008]} size={[0.26, 0.25, 0.022]} r={0.008} mat={clay("#6B2A3C")} />
            {[-1, 1].map((q) => <group key={q} position={[q * 0.028, 0.0, 0.017]} scale={[q * br, br, 1]}><Puff name="fr-lung" pts={LUNG} depth={0.01} bevel={0.012} mat={gloss(b > 0.3 ? "#F77FA8" : "#F0B3BE", b > 0.3 ? { emissive: ALARM, glow: 0.35 } : {})} /></group>)}
            <group position={[0.012, -0.015, 0.05]} scale={0.36 * hb}><HeartB c={h > 0.3 ? "#F0325F" : "#C9586E"} /></group>
          </group>}>
          {[-1, 1].map((q) => <Ball key={q} at={[q * lerp(0.235, 0.3, m), lerp(1.18, 1.2, m), lerp(0.05, 0.045, m)]} r={[0.05 + 0.035 * m, 0.075 + 0.02 * m, 0.05 + 0.032 * m]} rot={[0, 0, q * 0.5]} mat={m > 0.3 ? gloss(ALARM, { emissive: ALARM, glow: r10(0.3 + 0.2 * Math.sin(t * 12)) }) : clay("#8FB4E6")} />)}
        </People>
        {cabs}
        <pointLight position={[0.3, 1.8, 1.6]} color="#FFE3C4" intensity={2.2} distance={4} />
      </Room>
      <Tag x={540} y={236} on={lab(t, T.heartT - 0.05, T.breath - 0.15)} size={62} bg={ALARM_L}>սիրտը</Tag>
      <Tag x={540} y={236} on={lab(t, T.breath - 0.05, T.musc - 0.15)} size={62} bg={ALARM_L}>շնչառությունը</Tag>
      <Tag x={540} y={236} on={pop(t, T.musc - 0.05)} size={62} bg={ALARM_L}>մկանները</Tag>
    </>
  );
};

// ================================================================ slow: the tram, the detective
const Tour: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.slow.start + 0.25, g = smooth((t - t0) / 0.75), u = clamp01((t - t0) / (T.toCx + 0.35 - t0)), S = along("short", SHORT, 0.4, 0.95 * g), L = along("long", LONG, 0.5, 0.01 + 0.985 * u), rung = t0 + 0.8, al = t > rung ? Math.min(1, pop(t, rung)) : 0;
  const cam = shotAt(t, [{ at: 0, c: [-0.6, 0.4, 1.4], h: 6.9, yaw: 0.05, pitch: 0.74 }, { at: T.slow.start + 0.5, dur: 1.5, c: [0, 0.2, 0], h: 9.1, yaw: -0.03, pitch: 0.8 }, { at: T.longer + 0.3, dur: 1.9, c: [0.9, 0.7, -1.9], h: 6.2, yaw: 0.04, pitch: 0.66 }]);
  const of = screenOf([OF[0], 3.0, OF[2]], cam);
  return (
    <>
      <Desk view={cam}>
        <City t={t} alarm={al} ring0={rung} almond={{ look: [-1, -0.4] }}>
          <Tram at={[L.p[0], 0.04, L.p[2]]} yaw={L.yaw} s={0.78} load={<Pic at={[0, 1.25, 0]} rot={[CARDTILT, 0, 0]} s={0.95} />} />
          <Courier at={[S.p[0], 0.05, S.p[2] + 0.1]} yaw={S.yaw} t={t} go={g < 1 ? 1 : 0} s={0.85} />
        </City>
      </Desk>
      <Note on={1}>մոդել</Note>
      <Tag x={540} y={236} on={lab(t, T.slow.start + 0.1, T.longer - 0.25)} size={58}>միաժամանակ</Tag>
      <Tag x={540} y={236} on={lab(t, T.longer - 0.1, T.toCx - 0.15)} size={56} bg={CALM_L}>երկար ճանապարհ</Tag>
      <Tag x={540} y={236} on={pop(t, T.toCx - 0.05)} size={66} bg={CALM_L}>կեղև</Tag>
      {of.y < 0 ? null : null}
    </>
  );
};
const DET: ToyLook = { top: "#C79A63", legs: "#5B4A3F", shoes: "#4A3A32", hair: "#5A3A28", style: "bob", logo: false };
const Fedora: React.FC = () => <group position={[0, 0.13, -0.01]} rotation={[-0.12, 0, 0.04]}><mesh material={clay("#8A6238", { rough: 0.9 })} castShadow scale={[1, 1, 1.05]}><cylinderGeometry args={[0.33, 0.345, 0.022, 48]} /></mesh><Lathe at={[0, 0.0, 0]} name="fr-fedora" pts={[[0, 0], [0.222, 0], [0.218, 0.08], [0.2, 0.17], [0.15, 0.2], [0.05, 0.175], [0, 0.17]]} mat={clay("#8A6238", { rough: 0.9 })} /><mesh position={[0, 0.045, 0]} material={clay(CALM, { rough: 0.8 })}><cylinderGeometry args={[0.2235, 0.2255, 0.055, 48]} /></mesh></group>;
const DetCoat: React.FC = () => <><Lathe at={[0, -0.36, 0]} name="fr-coat" pts={[[0.2, 0], [0.205, 0.02], [0.19, 0.2], [0.17, 0.36], [0.172, 0.42]]} mat={clay("#C79A63", { rough: 0.8, side: THREE.DoubleSide })} />{[-1, 1].map((q) => <RBox key={q} at={[q * 0.06, 0.4, 0.125]} size={[0.07, 0.17, 0.02]} r={0.008} rot={[-0.05, q * 0.2, -q * 0.42]} mat={clay("#AE8350")} />)}<RBox at={[0, 0.06, 0.0]} size={[0.345, 0.045, 0.275]} r={0.02} mat={clay("#8A6238")} /><RBox at={[0, 0.06, 0.137]} size={[0.06, 0.055, 0.02]} r={0.008} mat={metal("#D9A93F")} />{[0.27, 0.17].map((y) => [-0.045, 0.045].map((x) => <Ball key={`${x}${y}`} at={[x, y, 0.132]} r={0.011} mat={clay("#5B4A3F")} shadow={false} />))}</>;
// the hero on a good morning, in the gown
const Wearing: React.FC<{ t: number }> = ({ t }) => (
  <People look={{ ...HERO, top: MINT, legs: PAPER.skin, shoes: "#F29C6B", logo: false }} pose={{ arms: [{ swing: 0.05, bend: 0.2 }, { to: [0.12, 1.28, 0.3], pole: [1, -0.8, 0] }], head: { roll: 0.06 * Math.sin(t * 2) }, face: { smile: 1, blush: 0.6 } }} eyes={{ open: 0.75 }} hands={[{ i: 1, dir: [-0.7, 0.3, 0.5], up: [0.4, 0.2, 1], pose: "open" }]}
    onTorso={<><Lathe at={[0, -0.36, 0]} name="fr-robe" pts={[[0.21, 0], [0.215, 0.02], [0.2, 0.2], [0.176, 0.36], [0.178, 0.42]]} mat={clay(MINT, { rough: 0.95, side: THREE.DoubleSide })} />{[-1, 1].map((q) => <Seg key={q} a={[q * 0.075, 0.5, 0.075]} b={[q * 0.012, 0.13, 0.142]} r={0.024} mat={clay("#FFFFFF", { rough: 0.95 })} />)}<RBox at={[0, 0.08, 0.0]} size={[0.355, 0.04, 0.28]} r={0.018} mat={clay("#5DB99F")} /><Ball at={[0, 0.5, -0.11]} r={[0.15, 0.09, 0.09]} mat={clay(MINT, { rough: 0.95 })} />{[[-0.1, 0.35], [0.11, 0.33], [-0.12, 0.2], [0.12, 0.17], [-0.1, -0.08], [0.09, -0.12], [0.0, -0.2], [-0.05, -0.27]].map(([x, y], i) => <Ball key={i} at={[x, y, y > 0 ? 0.126 : 0.178 - Math.abs(x) * 0.4]} r={[0.019, 0.019, 0.009]} mat={clay("#FFFFFF")} shadow={false} />)}</>}>
    <group position={[0.05, 1.3, 0.38]}><mesh material={gloss("#E8765C")} castShadow><cylinderGeometry args={[0.055, 0.05, 0.12, 30]} /></mesh></group>
  </People>
);
const LENS = 0.3;
const Detect: React.FC<ShotP> = ({ t, T }) => {
  const side = smooth((t - T.comp + 0.45) / 0.6), ex = smooth((t - T.exam + 0.1) / 0.45), sw = clamp01((t - T.exam) / 1.9), PC: V3 = [-0.62, 1.42, -0.1], path: V3[] = [[-0.6, 1.88, 0.4], [-0.62, 1.42, 0.4], [-0.42, 1.0, 0.4], [-0.36, 1.72, 0.4]], q = curveAt(path, smooth(sw)), lens: V3 = mix3([lerp(0.12, 0.62, side), lerp(1.12, 0.92, side), 0.55], [q.x, q.y, q.z], ex * (1 - smooth((t - T.comp) / 0.5)));
  const mem = pop(t, T.comp - 0.05), stamp = pop(t, T.itsGown - 0.05), at: V3 = [lerp(0.62, 1.06, side), 0, lerp(0.12, 0.3, side)], yaw = -0.55, big = smooth((t - T.comp + 0.3) / 0.7);
  const cam = shotAt(t, [{ at: 0, c: [0.12, 1.24, 0], h: 2.75, yaw: 0.14, pitch: 0.05 }, { at: T.cortex - 0.1, dur: 1.7, c: [0.1, 1.28, 0], h: 2.45, yaw: 0.0 }, { at: T.exam - 0.15, dur: 1.0, c: [-0.22, 1.38, 0], h: 1.95, yaw: -0.06 }, { at: T.comp - 0.35, dur: 0.8, c: [0.2, 1.28, 0], h: 2.65, yaw: 0.02 }]);
  const lp = local(at, yaw, lens), pose: ToyPose = { lean: 0.1 * ex * (1 - big), arms: [{ to: [lp[0] + 0.12, lp[1] - 0.24, lp[2] - 0.12], pole: [-1, -0.8, 0] }, { to: big > 0.4 ? [0.1, 1.42, 0.24] : [0.24, 0.92, 0.16], pole: [1, -0.7, 0] }], head: { yaw: -0.3, pitch: 0.05 * ex, roll: 0.06 * Math.sin(t * 1.6) }, face: { smile: stamp > 0.5 ? 1 : 0.2, brow: 0.3 + 0.5 * bump(t, T.det, 0.7) } };
  const w = wrists(pose, at, yaw)[0].c, L = screenOf(lens, cam), rp = Math.abs(screenOf([lens[0] + LENS * 0.93, lens[1], lens[2]], cam).x - L.x);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.3} floor={false} bg="#A9CFC8" ambient={0.82} shade={0.75} keyDir={[-2.6, 5.4, 5]}>
        <RBox at={[0, 2.4, -1.5]} size={[10, 5.4, 0.1]} mat={clay("#A9CFC8", { rough: 0.95 })} shadow={false} /><RBox at={[0, -0.05, 1]} size={[10, 0.1, 6]} mat={clay("#C99D70")} /><RBox at={[0, 0.07, -1.43]} size={[10, 0.15, 0.05]} mat={clay("#EAF5F2")} />
        {/* a shelf of albums: the memory */}
        <RBox at={[1.42, 1.0, -1.25]} size={[1.0, 2.0, 0.36]} r={0.02} mat={clay("#B07A4C")} />{[0, 1, 2].map((r) => <group key={r}><RBox at={[1.42, 0.45 + 0.6 * r, -1.16]} size={[0.9, 0.5, 0.3]} r={0.01} mat={clay("#7E5434")} />{Array.from({ length: 7 }, (_, i) => <RBox key={i} at={[1.05 + 0.122 * i, 0.42 + 0.6 * r + 0.02 * (i % 3), -1.04]} size={[0.095, 0.38 + 0.03 * ((i * r) % 3), 0.24]} r={0.012} mat={clay(["#D9775A", "#5B8DBE", "#E9C46A", "#1E9C8C", "#8A78A8"][(i + r * 2) % 5])} />)}</group>)}
        {/* an easel with the sharp picture */}
        {[-0.42, 0.42].map((x) => <Seg key={x} a={[PC[0] + x * 1.2, 0, 0.05]} b={[PC[0] + x * 0.5, 2.25, -0.2]} r={0.022} mat={clay(WOOD)} />)}<Seg a={[PC[0], 0, -0.7]} b={[PC[0], 2.2, -0.22]} r={0.022} mat={clay("#B07A4C")} /><RBox at={[PC[0], 0.7, 0.0]} size={[1.1, 0.05, 0.12]} r={0.015} mat={clay(WOOD)} />
        <Pic at={PC} rot={[-0.06, 0, 0]} s={0.98} />
        <People at={at} yaw={yaw} look={DET} pose={pose} eyes={{ yaw: -0.35, pitch: lerp(0, clamp01((lens[1] - 1.4) * 1.4), ex) }} onHead={<Fedora />} onTorso={<DetCoat />} hands={[{ i: 0, dir: [-0.3, 0.9, 0.2], up: [0.3, 0.1, -1], pose: "fist" }, { i: 1, dir: big > 0.4 ? [-0.35, 0.9, 0] : [0, -0.6, 1], up: big > 0.4 ? [0.2, 0, 1] : [0, 1, 0.5], pose: "open" }]} />
        <Seg a={w} b={[lerp(w[0], lens[0], 0.42), lerp(w[1], lens[1], 0.42), lerp(w[2], lens[2], 0.42)]} r={0.03} mat={clay("#8A5A35")} /><Seg a={[w[0] - 0.0, w[1] - 0.09, w[2]]} b={w} r={0.03} mat={clay("#8A5A35")} />
        <mesh position={lens} material={metal("#D9A93F")} castShadow><torusGeometry args={[LENS, 0.032, 16, 56]} /></mesh>
        {ex < 0.05 ? <mesh position={lens} material={clay("#BFE6F5", { opacity: 0.35, rough: 0.05, coat: 1, env: 1.4 })}><circleGeometry args={[LENS * 0.97, 48]} /></mesh> : null}
      </Studio>
      {ex > 0.05 && big < 0.9 ? <div style={{ position: "absolute", left: L.x - rp, top: L.y - rp, width: 2 * rp, height: 2 * rp, borderRadius: "50%", overflow: "hidden", boxShadow: "inset 0 0 26px #00000040", opacity: Math.min(1, ex * 1.4) * (1 - big) }}><Peep bare x={rp} y={rp} w={Math.round(2 * rp)} h={Math.round(2 * rp)} view={{ pos: [lens[0], lens[1], 3.0], look: [lens[0], lens[1], -0.1], fov: 5.6 }} at={PC} area={1.2} keyDir={[-2.6, 5.4, 5]} bg="#EAF5F2"><Pic at={PC} rot={[-0.06, 0, 0]} s={0.98} /></Peep></div> : null}
      <Peep x={600} y={520} w={250} h={320} on={mem} rot={3} border={16} line="#FFFFFF" bg="#FCE7C9" view={{ pos: [0.25, 1.35, 4], look: [0.02, 1.2, 0], fov: 19 }} at={[0, 1, 0]} area={1.4}><Wearing t={t} /></Peep>
      <Tag x={600} y={722} on={mem} size={42}>հիշողություն</Tag>
      <Tag x={540} y={236} on={lab(t, T.slow.start, T.det - 0.2)} size={66} bg={CALM_L}>կեղև</Tag>
      <Tag x={540} y={236} on={lab(t, T.det - 0.05, T.comp - 0.3)} size={60} bg={CALM_L}>կեղև = խուզարկու</Tag>
      {stamp > 0.02 ? <div style={{ position: "absolute", left: 420, top: 900, transform: `translate(-50%,-50%) rotate(-8deg) scale(${lerp(2.2, 1, clamp01(stamp))})`, opacity: clamp01(stamp * 1.6), fontFamily: FONT, fontWeight: 900, fontSize: 96, color: CALM, border: `11px solid ${CALM}`, borderRadius: 20, padding: "4px 34px 12px", background: "#FFFFFFEE", whiteSpace: "nowrap" }}>խալաթ է</div> : null}
    </>
  );
};
const TooLate: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.9, 0.9, 0.3], h: 8.0, yaw: 0.05, pitch: 0.6 }, { at: T.but - 0.1, dur: 1.9, c: [1.5, 1.2, 2.1], h: 4.2, yaw: -0.03, pitch: 0.42 }]);
  return (
    <>
      <Desk view={cam} at={[1, 0, 1]} area={6}><City t={t} alarm={1} ring0={T.but - 3} /></Desk>
      <Peep x={300} y={905} w={320} h={320} round line={ALARM} border={12} on={pop(t, T.rung - 0.55)} view={{ pos: [0.9, 1.6, 4.0], look: [-0.78, 1.08, -0.1], fov: 17.5 }} at={[-0.8, 1, 0.3]} area={1.6} bg="#5A6AA8"><InBed t={t} up={0.62} heart={1} hz={2.6} yaw={0.1} face={{ open: 0.4, brow: 1, worry: 0.7, sweat: t * 0.8 }} /></Peep>
      <Tag x={540} y={236} on={pop(t, T.but + 0.05)} size={60} bg={ALARM_L}>ահազանգն արդեն հնչել է</Tag>
    </>
  );
};

// ================================================================ evidence: the rat
const LABW = "#C6D9E6";
const labGeo = () => build("fr-lab", () => { const o: Part[] = [{ g: BX(12, 6, 0.1), c: LABW, at: [0, 2.6, -1.6] }, { g: BX(12, 0.1, 6), c: "#9FB4C4", at: [0, -0.05, 1] }, { g: BX(12, 0.14, 0.05), c: "#FFFFFF", at: [0, 0.07, -1.53] }]; for (let i = 0; i < 12; i++) o.push({ g: BX(0.02, 5.8, 0.01), c: "#B7CCDB", at: [-3.6 + 0.66 * i, 2.7, -1.545] }); return o; });
const Lab: React.FC<StudioProps> = ({ children, ...p }) => <Studio at={[0, 1, 0]} area={2.8} floor={false} bg={LABW} ambient={0.85} shade={0.75} keyDir={[-2.8, 5.6, 5]} {...p}><Built g={labGeo()} />{children}</Studio>;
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
        {scared > 0.3 ? <Ball at={[0.12, -0.075, 0]} r={[0.022, 0.018, 0.02]} mat={gloss("#7A2230")} shadow={false} /> : null}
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
const Joseph: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0], h: 2.7, yaw: 0.14, pitch: 0.06 }, { at: T.ev.start, dur: 3.4, c: [0, 1.28, 0], h: 2.4, yaw: -0.04 }]), say = Math.max(0, Math.sin(t * 9)) * 0.3, look = (x: string, h: string, st: ToyLook["style"], sk?: string): ToyLook => ({ top: "#FFFFFF", sleeve: "#FFFFFF", legs: "#4A5578", hair: h, style: st, logo: false, shoes: x, skin: sk });
  return (
    <>
      <Lab view={cam}>
        <Table at={[0, 0, 0.45]} w={1.9} d={0.62} h={0.8} color="#E8F0F4" />
        <group position={[0, 0.88, 0.45]} scale={0.6}><Cage /><Rat at={[0.35 * Math.sin(t * 0.9), 0.02, 0]} yaw={Math.cos(t * 0.9) > 0 ? 0.2 : Math.PI - 0.2} s={1.35} t={t} run={1} /></group>
        <People at={[0, 0, -0.35]} look={look("#3B3642", "#8E8794", "short")} pose={{ arms: [{ to: [-0.36, 1.02, 0.3], pole: [-1, -0.6, 0] }, { to: [0.34, 1.3 + 0.05 * Math.sin(t * 5), 0.3], pole: [1, -0.9, 0] }], head: { pitch: 0.12, yaw: 0.08 * Math.sin(t * 2) }, face: { smile: 0.9, open: say, brow: 0.5 } }} eyes={{ pitch: -0.12 }} onHead={<><Glasses /><Ball at={[0, -0.15, 0.1]} r={[0.12, 0.07, 0.09]} mat={clay("#8E8794", { rough: 0.95 })} /></>} onTorso={<><CoatFront shirt="#8FB4E6" /><Skirt c="#FFFFFF" /></>} hands={[{ i: 0, dir: [0, -0.6, 1], up: [0, 1, 0.5], pose: "open" }, { i: 1, dir: [0.3, 0.8, 0.4], up: [0, 0.3, -1], pose: "open" }]} />
        <People at={[-0.78, 0, -0.5]} yaw={0.35} look={look("#6B3A2E", "#6B3A2E", "bun")} pose={{ arms: DOWN, head: { pitch: 0.1, yaw: 0.2 }, face: { smile: 0.8 } }} eyes={{ yaw: 0.2, pitch: -0.2 }} onTorso={<><CoatFront shirt="#E9C46A" /><Skirt c="#FFFFFF" /></>} /><People at={[0.78, 0, -0.5]} yaw={-0.35} look={look("#2C2430", "#2C2430", "short", "#C98F66")} pose={{ arms: [{ swing: 0.03, bend: 0.2 }, { to: [0.1, 1.4, 0.24], pole: [1, -0.7, 0] }], head: { pitch: 0.1, yaw: -0.2 }, face: { smile: 0.6 } }} eyes={{ yaw: -0.2, pitch: -0.2 }} onTorso={<><CoatFront shirt="#8A78A8" /><Skirt c="#FFFFFF" /></>} />
      </Lab>
      <Tag x={540} y={236} on={pop(t, T.ev.start + 0.4)} size={54}>Ջոզեֆ Լեդու և գործընկերներ</Tag>
    </>
  );
};
const RatFreeze: React.FC<ShotP> = ({ t, T }) => {
  const cut = pop(t, T.damaged - 0.05), st = r10(smooth((t - T.freeze - 0.1) / 0.3)), snd = t > T.still + 0.35 ? 1 : 0, x = t < T.freeze + 0.1 ? 0.5 * Math.sin(t * 1.0) : 0.5 * Math.sin((T.freeze + 0.1) * 1.0), dir = Math.cos(Math.min(t, T.freeze + 0.1) * 1.0) > 0;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.72, 0], h: 2.4, yaw: 0.1, pitch: 0.06 }, { at: T.whose - 0.2, dur: 1.1, c: [0, 1.4, 0], h: 3.2, yaw: -0.03 }, { at: T.freeze - 0.2, dur: 1.2, c: [0, 1.36, 0], h: 3.1, yaw: 0.05 }]);
  const of = screenOf([0, 2.92, -0.8], cam), pk = screenOf([0, 1.1, -0.4], cam);
  return (
    <>
      <Lab view={cam}>
        <RBox at={[0, -0.6, 0.2]} size={[3.4, 0.9, 1.5]} r={0.04} mat={clay("#E8F0F4")} />
        <Cage /><Rat at={[x, 0.02, 0.05]} yaw={dir ? 0.12 : Math.PI - 0.12} s={1.5} t={st > 0.5 ? T.freeze : t} run={st > 0 ? 0 : 1} stone={st} scared={0.8 * st} />
        <Speaker at={[-1.45, 0.42, 0.25]} yaw={0.9} on={snd} t={t} />
        {snd ? [0, 1].map((i) => { const u = ((t - T.still) * 0.9 + i * 0.5) % 1; return <Arcs key={i} at={[-1.2 + 0.85 * u, 0.42, 0.4]} dir={[1, 0, 0]} s={0.42} k={Math.min(1, u * 6) * (1 - u)} />; }) : null}
        <MiniMap t={t} cut={cut} hot={smooth((t - T.freeze + 0.15) / 0.2)} flow={clamp01((t - T.still - 0.5) / 0.9)} />
      </Lab>
      <Tag x={of.x} y={Math.max(290, of.y - 30)} on={pop(t, T.whose + 0.3)} size={50} bg={CALM_L}>լսողական կեղև</Tag>
      <Tag x={pk.x} y={pk.y} on={pop(t, T.still + 0.4)} size={34} bg={ALARM_L}>ենթադրվող ուղի</Tag>
      <Tag x={795} y={960} on={pop(t, T.freeze + 0.05)} size={48}>քարացավ</Tag>
    </>
  );
};
const Training: React.FC<ShotP> = ({ t, T }) => {
  const u = ((t - T.paired + 0.2) % 1.45) / 1.45, z = Math.max(0, t - T.shock + 0.05), hit = t > T.shock - 0.05 ? bump(z % 1.2, 0.0, 0.5) : 0;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.55, 0], h: 2.5, yaw: 0.12, pitch: 0.08 }, { at: T.paired, dur: 2.8, c: [0, 0.55, 0], h: 2.3, yaw: -0.05 }]);
  return (
    <>
      <Lab view={cam}>
        <RBox at={[0, -0.6, 0.2]} size={[3.4, 0.9, 1.5]} r={0.04} mat={clay("#E8F0F4")} />
        <Cage hot={hit} /><Rat at={[0.1, 0.02, 0.05]} yaw={0.15} s={1.55} t={t} run={hit > 0.05 ? 0 : 0.4} jump={0.8 * hit} scared={hit > 0.05 ? 1 : 0} />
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
const Ward: React.FC<ShotP> = ({ t, T }) => {
  const on = Math.min(1, pop(t, T.faceE - 0.05)), rec = smooth((t - T.rec + 0.1) / 0.8), cam = shotAt(t, [{ at: 0, c: [-0.1, 1.2, 0], h: 2.7, yaw: 0.16, pitch: 0.06 }, { at: T.pats - 0.1, dur: 4.6, c: [0.02, 1.22, 0], h: 2.4, yaw: -0.05 }]);
  const pose: ToyPose = { hip: -0.335, lean: -0.08, feet: [{ p: [-0.1, 0, 0.42] }, { p: [0.1, 0, 0.42] }], arms: [{ to: [-0.12, 0.62, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.12, 0.62, 0.3], pole: [1, -0.4, -0.3] }], head: { yaw: 0.1 }, face: { smile: 0.1, brow: 0.2 + 0.5 * on } };
  const yaw = 0.75, at: V3 = [-0.72, 0, 0.1], seen = pop(t, T.pats + 0.35), cut = t > T.faceE - 0.12;
  return (
    <>
      <Lab view={cam}>
        <group position={at} rotation={[0, yaw, 0]}><RBox at={[0, 0.36, -0.05]} size={[0.62, 0.16, 0.62]} r={0.06} mat={clay("#8FB3C9")} /><RBox at={[0, 0.82, -0.33]} size={[0.62, 0.9, 0.14]} r={0.06} mat={clay("#8FB3C9")} /><RBox at={[0, 0.15, -0.05]} size={[0.5, 0.3, 0.5]} r={0.03} mat={clay("#6B7F92")} /></group>
        <People at={at} yaw={yaw} look={{ top: "#BFE3D6", legs: "#BFE3D6", hair: "#6B3A2E", style: "bald", logo: false }} pose={pose} eyes={{ yaw: 0.1, open: 0.9 }} onHead={<><mesh position={[0, 0.03, -0.01]} rotation={[-0.32, 0, 0]} geometry={once("fr-band", () => new THREE.SphereGeometry(0.214, 40, 20, 0, Math.PI * 2, 0, 1.3))} material={clay("#FFFFFF", { rough: 0.95 })} castShadow />{[0.03, 0.07, 0.11].map((y) => <mesh key={y} position={[0, y + 0.02, -0.01 - y * 0.3]} rotation={[Math.PI / 2 - 0.32, 0, 0]} material={clay("#E8E4DC", { rough: 0.95 })}><torusGeometry args={[0.212 - y * 0.35, 0.007, 8, 44]} /></mesh>)}<Ball at={[-0.12, 0.17, -0.02]} r={0.022} mat={metal()} /><Ball at={[-0.17, 0.1, -0.05]} r={0.022} mat={metal()} /></>} />
        {/* the thin wires to the recorder */}
        <Tube name="fr-wi1" pts={[[-0.86, 1.42, 0.12], [-0.95, 1.66, 0.0], [-1.14, 1.62, -0.4], [-1.12, 1.3, -0.84]]} r={0.009} mat={clay(ALARM)} /><Tube name="fr-wi2" pts={[[-0.91, 1.35, 0.13], [-1.06, 1.56, 0.02], [-1.3, 1.52, -0.4], [-1.26, 1.3, -0.84]]} r={0.009} mat={clay("#5B8DBE")} />
        <group position={[-1.2, 1.05, -0.95]}><RBox at={[0, 0, 0]} size={[0.78, 0.58, 0.3]} r={0.04} mat={clay("#F2F5F7")} /><RBox at={[0, 0.03, 0.15]} size={[0.66, 0.42, 0.02]} r={0.01} mat={clay("#233048", { emissive: "#1B2740", glow: 0.4 })} />{[0, 1, 2].map((r) => <Tube key={r} name={`fr-eeg${r}`} pts={Array.from({ length: 22 }, (_, i) => [-0.3 + i * 0.0285, 0.15 - 0.125 * r + 0.035 * Math.sin(i * 1.9 + r) * (0.4 + 0.6 * random(`ee${r}${i}`)), 0.168] as V3)} r={0.006} to={rec * (((t * 0.6) % 1) * 0.4 + 0.6)} mat={clay(["#EC5A92", "#7FD0E8", "#FFE08A"][r], { emissive: ["#EC5A92", "#7FD0E8", "#FFE08A"][r], glow: 0.7 })} shadow={false} />)}<RBox at={[0, -0.65, 0]} size={[0.5, 0.75, 0.3]} r={0.03} mat={clay("#B9C6CE")} /></group>
        {/* the screen with the face */}
        <Seg a={[0.82, 0, -0.1]} b={[0.82, 0.8, -0.1]} r={0.03} mat={metal()} /><RBox at={[0.82, 0.02, -0.1]} size={[0.5, 0.05, 0.4]} r={0.02} mat={metal()} /><ScaredPic at={[0.82, 1.32, -0.05]} yaw={-0.5} s={1.02} on={cut ? on : Math.min(1, seen)} calm={!cut} />
      </Lab>
      <Tag x={540} y={236} on={pop(t, T.pats - 0.05)} size={52}>հիվանդների փոքր խումբ</Tag>
      <Tag x={760} y={960} on={pop(t, T.pats + 0.5)} size={34}>նկարազարդում</Tag>
    </>
  );
};
// the time ruler: 0 to 200 ms, to scale; the ball runs in slow motion
const RX = (ms: number) => -1.62 + (3.24 * ms) / 200;
const Ruler: React.FC<ShotP> = ({ t, T }) => {
  const hit = T.tenth + 0.55, go = T.starts - 0.05, ms = t < hit ? (74 * clamp01((t - go) / (hit - go))) : 74 + 34 * (t - hit), b = Math.min(196, ms), al = t > hit ? Math.min(1, pop(t, hit)) : 0, vis = pop(t, T.visual - 0.05);
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.12, 0], h: 3.3, yaw: 0.12, pitch: 0.1 }, { at: go, dur: 2.2, c: [-0.15, 1.12, 0], h: 3.4, yaw: 0.0 }, { at: T.visual - 0.6, dur: 1.4, c: [0.0, 1.14, 0], h: 3.75, yaw: -0.04 }]);
  const A = screenOf([RX(74), 2.55, 0], cam), O = screenOf([RX(158), 2.12, 0], cam);
  return (
    <>
      <Lab view={cam}>
        <group position={[0, 0.24, 0]}>
        {[-1.5, 1.5].map((x) => <RBox key={x} at={[x, -0.12, 0.1]} size={[0.12, 0.3, 0.8]} r={0.02} mat={clay("#B07A4C")} />)}<RBox at={[0, 0.02, 0.55]} size={[3.7, 0.34, 0.12]} r={0.03} mat={clay("#FFF6E2")} /><RBox at={[0, 0.2, 0.1]} size={[3.7, 0.05, 1.0]} r={0.02} mat={clay(WOOD)} /><RBox at={[(RX(0) + RX(b)) / 2, 0.232, 0.42]} size={[Math.max(0.02, RX(b) - RX(0)), 0.03, 0.12]} r={0.01} mat={gloss(SIG, { emissive: SIG, glow: 0.3 })} />
        {Array.from({ length: 21 }, (_, i) => <RBox key={i} at={[RX(i * 10), i % 5 ? 0.135 : 0.115, 0.612]} size={[0.014, i % 5 ? 0.07 : 0.11, 0.01]} r={0.003} mat={clay("#2E2933")} shadow={false} />)}
        {[0, 50, 100, 150, 200].map((v) => <Words key={v} at={[RX(v) + (v === 0 ? 0.05 : v === 200 ? -0.08 : 0), -0.02, 0.615]} h={0.2}>{v === 200 ? "200 մվ" : String(v)}</Words>)}
        <ScaredPic at={[RX(0) + 0.24, 0.86, -0.25]} yaw={0.3} s={0.62} on={1} /><Seg a={[RX(0) + 0.24, 0.2, -0.3]} b={[RX(0) + 0.24, 0.6, -0.3]} r={0.02} mat={metal()} />
        <Ball at={[RX(b), 0.33, 0.42]} r={0.1} mat={gloss(SIG, { emissive: SIG, glow: 0.7 })} />
        <Almond at={[RX(74), 0.22, -0.08]} s={0.95 * Math.min(1, pop(t, T.almE + 1.7))} t={t} alarm={al} look={[-0.9 * (1 - al), -0.7 * (1 - al)]} /><Seg a={[RX(74), 0.23, 0.5]} b={[RX(74), 0.55, 0.5]} r={0.014} mat={clay(ALARM)} />
        {al > 0.1 ? <Rings at={[RX(74), 1.6, -0.5]} t={t} t0={hit} R={1.6} n={3} up /> : null}
        {vis > 0.02 ? <group><Office at={[RX(158), 0.22, -0.15]} s={0.52 * Math.min(1, vis)} />{Array.from({ length: 5 }, (_, i) => <RBox key={i} at={[RX(140 + i * 9), 0.24, 0.42]} size={[0.08, 0.03, 0.12]} r={0.01} mat={clay(CALM)} />)}</group> : null}
        </group>
      </Lab>
      <Tag x={540} y={236} on={lab(t, T.starts - 0.1, hit - 0.25)} size={44}>վախի հետ կապված արձագանք</Tag>
      <Tag x={540} y={236} on={pop(t, hit)} size={62} bg="#FFD43B">մոտ 74 միլիվայրկյան</Tag>
      <Tag x={A.x + 10} y={A.y - 10} on={pop(t, hit + 0.1)} size={42} bg={ALARM_L}>նշաձև մարմին</Tag>
      <Tag x={Math.min(765, O.x)} y={O.y} on={vis} size={38} bg={CALM_L}>տեսողական կեղև՝<br />ավելի ուշ</Tag>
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
const WhyCity: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.5, 0.2], h: 8.6, yaw: -0.28, pitch: 0.74 }, { at: T.why.start, dur: 4, c: [0, 0.6, 0.2], h: 8.9, yaw: 0.12, pitch: 0.68 }]);
  return (
    <>
      <Desk view={cam}><City t={t} almond={{ look: [0.6 * Math.sin(t * 2), 0.6] }}><QMark at={[-0.4, 2.5 + 0.12 * Math.sin(t * 2.4), -0.6]} s={2.1 * pop(t, T.why.start + 0.02)} rot={[-0.5, 0.35 * Math.sin(t * 1.5), 0]} c="#8A6FC2" /></City></Desk>
      <Note on={1 - ramp(t, T.maybe - 0.2, 0.2)}>մոդել</Note>
      <Tag x={540} y={236} on={pop(t, T.maybe - 0.05)} size={52}>հնարավոր բացատրություն</Tag>
    </>
  );
};
const Scales: React.FC<ShotP> = ({ t, T }) => {
  const k = pop(t, T.price - 0.1, 5, 0.42), a = -0.3 * k, L = 1.12, by = 2.12, P = (q: number): V3 => [q * L * Math.cos(a), by + q * L * Math.sin(a), 0], cam = shotAt(t, [{ at: 0, c: [0, 1.25, 0], h: 3.5, yaw: 0.14, pitch: 0.06 }, { at: T.cost - 0.4, dur: 2.6, c: [0, 1.22, 0], h: 3.3, yaw: -0.05 }]);
  const pan = (q: number, c: React.ReactNode) => { const p = P(q); return <group position={[p[0], p[1] - 1.16, 0]}>{[-0.44, 0.44].map((x) => <Seg key={x} a={[0, 1.16, 0]} b={[x, 0.03, 0]} r={0.009} mat={metal("#B8923C")} />)}<Lathe at={[0, -0.09, 0]} name="fr-pan" pts={[[0, 0], [0.3, 0.02], [0.47, 0.1], [0.485, 0.11], [0.46, 0.115], [0.3, 0.045], [0, 0.03]]} mat={metal("#E3B34C")} />{c}</group>; };
  const g = screenOf([P(-1)[0], P(-1)[1] - 1.5, 0], cam), l = screenOf([P(1)[0], P(1)[1] - 1.5, 0], cam);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.6} floor={false} bg="#D9CDE6" ambient={0.82} shade={0.75}>
        <RBox at={[0, 2.4, -1.6]} size={[12, 7, 0.1]} mat={clay("#D9CDE6")} shadow={false} /><RBox at={[0, -0.05, 0.8]} size={[12, 0.1, 6]} mat={clay("#B7A6CC")} />
        <Lathe at={[0, 0, 0]} name="fr-base" pts={[[0, 0], [0.42, 0], [0.42, 0.05], [0.16, 0.12], [0.05, 0.2], [0, 0.2]]} mat={metal("#E3B34C")} /><Seg a={[0, 0.1, 0]} b={[0, by, 0]} r={0.035} mat={metal("#E3B34C")} /><Ball at={[0, by + 0.03, 0]} r={0.075} mat={metal("#E3B34C")} /><Seg a={P(-1)} b={P(1)} r={0.032} mat={metal("#E3B34C")} />
        {pan(-1, <Gown at={[0, -0.13, 0]} k={1} t={t} s={0.56} />)}{pan(1, <Lion at={[0, -0.04, 0.02]} s={0.82} t={t} lick={1} lids={0.3} yaw={-0.2} />)}
      </Studio>
      <Tag x={540} y={236} on={1} size={52}>հնարավոր բացատրություն</Tag>
      <Tag x={g.x + 6} y={g.y + 30} on={pop(t, T.cost + 0.1)} size={42}>իզուր վախեցա</Tag><Tag x={l.x - 6} y={l.y + 24} on={pop(t, T.price)} size={42} bg={ALARM_L}>չնկատեցի</Tag>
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
  const o: Part[] = [{ g: BX(40, 0.1, 9), c: "#E2BD74", at: [0, -0.05, 0.6] }];
  for (let i = 0; i < 70; i++) { const x = (random(`gx${i}`) - 0.5) * 9, z = -2.6 + 4.8 * random(`gz${i}`); if (z > -0.6 && z < 1.2 && Math.abs(x) < 2.6 && i % 3) continue; for (let k = 0; k < 3; k++) o.push({ g: CY(0.022, 0.26, 5, 0.002), c: ["#C99A45", "#B98A3A", "#D8B45C"][k], at: [x + 0.05 * (k - 1), 0.12, z], rot: [0, 0, -0.28 * (k - 1)] }); }
  for (const [x, z, r] of [[-3.1, -1.6, 0.42], [3.3, -1.9, 0.5], [2.75, -1.5, 0.28]]) o.push({ g: sp(), c: "#A79B92", at: [x, r * 0.5, z], s: [r * 1.2, r * 0.8, r] });
  for (const [x, z, h] of [[-2.7, -3.2, 1.5], [3.6, -3.4, 1.8], [1.4, -3.7, 1.3]]) o.push(limb([x, 0, z], [x, h, z], 0.09, 0.06, "#8A5F3F"), { g: sp(), c: "#7F9F4C", at: [x, h + 0.25, z], s: [0.75, 0.42, 0.6] }, { g: sp(), c: "#8FAF58", at: [x + 0.35, h + 0.1, z + 0.15], s: [0.45, 0.3, 0.4] });
  return o;
});
const ROCK: V3 = [-2.05, 0, 0.1], BSH: V3 = [1.12, 0, -0.25];
const Wild: React.FC<StudioProps & { dusk?: boolean }> = ({ dusk, children, ...p }) => (
  <Studio at={[0, 0.8, 0]} area={3.6} floor={false} bg="#F9E2BC" ambient={0.78} shade={0.8} light={2.5} keyDir={[-4, 5, 4]} keyColor={dusk ? "#FFD9A8" : "#FFF0D8"} {...p}>
    <Sky c={dusk ? ["#FFD9A0", "#F7B98A", "#8E8FC4"] : ["#FBE6BE", "#CFE6EE", "#86C3E6"]} /><Ararat at={[1, -0.6, -60]} s={0.24} /><Built g={wildGeo()} mat={painted(0.95)} />{children}
  </Studio>
);
const Rock: React.FC = () => <><Ball at={[ROCK[0], 0.32, ROCK[2] + 0.42]} r={[0.5, 0.56, 0.34]} mat={clay("#A79B92", { rough: 1 })} /><Ball at={[ROCK[0] + 0.42, 0.18, ROCK[2] + 0.5]} r={[0.3, 0.3, 0.26]} mat={clay("#B7ABA1", { rough: 1 })} /></>;
const Spear: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => { const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize(); return <><Seg a={a} b={b} r={0.017} mat={clay("#8A5F3F")} /><mesh position={new THREE.Vector3(...b).addScaledVector(d, 0.09)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)} material={clay("#8E8794", { rough: 0.5 })} castShadow><coneGeometry args={[0.045, 0.2, 5]} /></mesh></>; };
const dashRun = (ph: number): Pick<ToyPose, "hip" | "feet" | "twist"> => { const w = walk(ph, 1.45, 0.06, 0.24); return { hip: (w.hip as number) - 0.03, feet: w.feet, twist: w.twist }; };
const Ancestors: React.FC<ShotP> = ({ t, T }) => {
  const day2 = t > T.but2 - 0.1, rst = day2 ? 0 : t > T.bush - 0.05 && t < T.wind + 0.6 ? (t < T.other ? 1 : 0.7) : 0, run = clamp01((t - T.runs + 0.15) / 1.25), ax = lerp(-0.62, -4.4, run * run), hid = t > T.wind - 0.3, think = pop(t, T.lion - 0.35) * (1 - ramp(t, T.runs - 0.1, 0.2));
  const go = smooth((t - T.other - 0.1) / 1.6), bx = lerp(0.12, 0.62, go), part = smooth((t - T.check - 0.1) / 0.4), calm = t > T.wind, ph = (bx - 0.12) * 2.4;
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.05, 0], h: 3.4, yaw: 0.14, pitch: 0.07 }, { at: T.imagine, dur: 3.0, c: [0.1, 1.02, 0], h: 3.05, yaw: -0.02 }, { at: T.bush - 0.1, dur: 0.8, c: [0.3, 0.98, 0], h: 2.75, yaw: -0.05 }, { at: T.first - 0.2, dur: 0.6, c: [-0.35, 1.18, 0], h: 2.35, yaw: 0.05 }, { at: T.runs - 0.05, dur: 0.6, c: [-0.8, 1.0, 0], h: 3.1, yaw: 0 }, { at: T.other - 0.15, dur: 0.7, c: [0.5, 1.02, 0], h: 2.6, yaw: 0.06 }, { at: T.wind + 0.45, dur: 0.6, c: [-0.95, 0.95, 0], h: 3.5, yaw: 0.0 }]);
  const look = t > T.bush + 0.15, pc: ToyPose = run > 0 && run < 1 ? { ...dashRun(run * 5.2), lean: 0.32, arms: [{ to: [-0.33, 1.62, 0.2 + 0.1 * Math.sin(t * 24)], pole: [-1, 0, -0.3] }, { to: [0.33, 1.62, 0.2 - 0.1 * Math.sin(t * 24)], pole: [1, 0, -0.3] }], face: { open: 1, brow: 1, worry: 0.8, sweat: t } }
    : { arms: look ? [{ to: [-0.14, 1.2, 0.3], pole: [-1, -0.6, 0] }, { to: [0.14, 1.22, 0.3], pole: [1, -0.6, 0] }] : DOWN, lean: look ? -0.08 : 0, head: { yaw: look ? 0.65 : 0.1 * Math.sin(t) }, face: look ? { open: 0.5, brow: 1, worry: 0.8, sweat: t } : { smile: 0.6 } };
  const rockUp = smooth((t - T.wind - 0.55) / 0.35);
  return (
    <>
      <Wild view={cam}>
        <Bush at={BSH} shake={rst} t={t} s={1.15} /><Rock />
        {run < 1 && !hid ? <Careful at={[ax, 0, 0.25]} yaw={run > 0 ? -Math.PI / 2 + 0.35 : 0.25} pose={pc} eyes={look && run <= 0 ? { yaw: 0.5 } : {}} hands={look ? [{ i: 0, dir: [0.2, 0.9, 0.3], up: [-0.6, 0, -1], pose: "open" }, { i: 1, dir: [-0.2, 0.9, 0.3], up: [0.6, 0, -1], pose: "open" }] : []} /> : null}
        {run > 0 && run < 1 ? <Soft color="#E9CF9A" pts={Array.from({ length: 9 }, (_, i) => { const u = (t * 2.2 + i / 9) % 1; return { p: [ax + 0.35 + 0.7 * u, 0.1 + 0.2 * u, 0.3 + 0.12 * Math.sin(i * 3)] as V3, r: 0.1 + 0.2 * u, a: 0.75 * (1 - u) }; })} /> : null}
        {hid ? <Careful at={[ROCK[0], -0.62 + 0.24 * rockUp + 0.02 * Math.sin(t * 9), ROCK[2] - 0.05]} yaw={0.7} pose={{ arms: [{ to: [-0.15, 1.12, 0.3], pole: [-1, -0.4, 0] }, { to: [0.15, 1.12, 0.3], pole: [1, -0.4, 0] }], face: t > T.vain ? { smile: -0.3, blush: 1, brow: 0.5 } : { open: 0.4, brow: 1, worry: 0.8, sweat: t } }} eyes={{ yaw: 0.45, open: t > T.vain + 0.3 ? 0.6 : 1 }} hands={[{ i: 0, dir: [0, 0.3, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [0, 0.3, 1], up: [0, 1, 0], pose: "open" }]} /> : null}
        <Curious at={[bx, 0, 0.3]} yaw={lerp(0.45, 1.05, go) - (calm ? 0.75 : 0)} pose={{ ...(go > 0.02 && go < 0.98 ? walk(ph * 1.4, 0.6) : {}), lean: 0.16 * part * (calm ? 0 : 1), arms: [{ to: calm ? [-0.36, 1.12, 0.22] : [-0.26, 0.98, 0.14], pole: [-1, -0.7, 0] }, { to: calm ? [0.36, 1.12, 0.22] : mix3([0.16, 1.05, 0.34], [0.02, 1.12, 0.46], part), pole: [1, -0.6, 0] }], head: { yaw: calm ? 0.1 : look ? 0.35 * (1 - go) : 0, roll: calm ? 0.14 : 0.05 }, face: calm ? { smile: 1, brow: 0.4 } : { smile: 0.4, brow: 0.7 } }} eyes={{ yaw: look && !calm ? 0.4 : 0 }}
          hands={[{ i: 0, dir: calm ? [-0.9, 0.2, 0.5] : [0, 1, 0.2], up: calm ? [0, -1, 0.2] : [-1, 0, 0], pose: calm ? "open" : "fist" }, { i: 1, dir: calm ? [0.9, 0.2, 0.5] : [0, 0.2, 1], up: calm ? [0, -1, 0.2] : [0.4, 1, 0], pose: "open" }]}>{calm ? null : <Spear a={[-0.29, 0.25, 0.18]} b={[-0.27, 1.8, 0.2]} />}</Curious>
        {/* the wind that it was */}
        {t > T.wind - 0.5 && t < T.but2 ? <Air t={t} n={16} seed="fw" speed={0.8} w={0.022} a={0.85} color="#FFFFFF" k={ramp(t, T.wind - 0.4, 0.4)} path={(i, u) => [3.2 - 6.4 * u, 0.5 + 0.1 * i + 0.16 * Math.sin(u * 9 + i), 0.2 + 0.06 * (i % 5)]} /> : null}
      </Wild>
      {think > 0.02 ? <>{[[388, 505, 14], [436, 452, 22]].map(([x, y, r], i) => <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "#FFFDF6", border: "5px solid #2E2933", boxSizing: "border-box", opacity: clamp01(think * 2) }} />)}<Peep x={590} y={395} w={260} h={230} round on={think} bg="#FFF6E2" line="#2E2933" border={7} view={{ pos: [0, 1.0, 3.6], look: [0, 0.99, 0], fov: 14.5 }} at={[0, 1, 0]} area={0.9}><Lion t={t} only roar={0.9} lids={0} /></Peep></> : null}
      <Tag x={540} y={236} on={lab(t, T.ago - 0.1, T.first - 0.1)} size={50}>հազարավոր տարիներ առաջ</Tag>
      <Tag x={540} y={236} on={pop(t, T.wind - 0.05) * (1 - ramp(t, T.wind + 0.62, 0.2))} size={62}>քամի</Tag>
      <Tag x={540} y={236} on={pop(t, T.vain - 0.1)} size={58} bg={ALARM_L}>իզուր վախեցավ</Tag>
    </>
  );
};
const LionDay: React.FC<ShotP> = ({ t, T }) => {
  const rise = smooth((t - T.lion2 + 0.35) / 0.35), gone = t > T.second + 0.25, puff = clamp01((t - T.second + 0.1) / 0.7), sit = smooth((t - T.second - 0.35) / 0.4), shock = t > T.lion2 - 0.05;
  const cam = shotAt(t, [{ at: 0, c: [0.55, 1.05, 0], h: 2.8, yaw: -0.1, pitch: 0.06 }, { at: T.but2, dur: 1.8, c: [0.62, 1.1, 0], h: 2.5, yaw: 0.04 }, { at: T.second + 0.3, dur: 0.9, c: [0.5, 0.74, 0.2], h: 2.15, yaw: -0.03 }]);
  return (
    <>
      <Wild view={cam} dusk>
        <group position={sit > 0 ? [lerp(BSH[0], 0.62, sit), 0, lerp(-0.55, 0.2, sit)] : [BSH[0] - 0.05, lerp(-0.75, 0.05, rise), -0.55]}><Lion t={t} s={1.12} yaw={lerp(-0.45, -0.08, sit)} roar={rise * (1 - sit) * 0.9} lick={sit > 0.7 ? 1 : 0} lids={lerp(0, 0.65, sit)} /></group>
        <Bush at={BSH} shake={t < T.second ? 1 : 0} t={t} s={1.08} /><Rock />
        {gone ? <><Spear a={[-0.5, 0.03, 0.5]} b={[0.3, 0.05, 0.72]} /><group position={[-0.3, 0.05, 0.95]} rotation={[-0.4, 0.4, 0.2]}><Seg a={[-0.11, 0, 0]} b={[0.11, 0, 0]} r={0.022} mat={clay("#FFF9EC")} />{[-1, 1].map((q) => <React.Fragment key={q}><Ball at={[q * 0.125, 0.022, 0]} r={0.032} mat={clay("#FFF9EC")} /><Ball at={[q * 0.125, -0.022, 0]} r={0.032} mat={clay("#FFF9EC")} /></React.Fragment>)}</group></>
          : <Curious at={[0.22, shock ? 0.1 * bump(t, T.lion2, 0.3) : 0, 0.35]} yaw={0.75} pose={{ lean: shock ? -0.18 : 0.14, arms: shock ? [{ to: [-0.36, 1.62, 0.12], pole: [-1, 0, 0] }, { to: [0.36, 1.62, 0.12], pole: [1, 0, 0] }] : [{ to: [-0.26, 0.98, 0.14], pole: [-1, -0.7, 0] }, { to: [0.05, 1.12, 0.44], pole: [1, -0.6, 0] }], head: { yaw: 0.2 }, face: shock ? { open: 1, brow: 1, worry: 0.6 } : { smile: 0.8, brow: 0.6 } }} eyes={{ yaw: 0.35 }} hands={[{ i: 0, dir: [0, 1, 0.1], up: [-0.3, 0, -1], pose: shock ? "open" : "fist" }, { i: 1, dir: shock ? [0, 1, 0.1] : [0, 0.2, 1], up: [0.3, shock ? 0 : 1, -1], pose: "open" }]} />}
        {puff > 0 && puff < 1 ? <Soft color="#F1DBAE" pts={Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, q = Math.sqrt((i + 1) / 22) * (0.55 + 0.55 * puff); return { p: [0.25 + Math.cos(a) * q * 0.62, 0.92 + Math.sin(a) * q * 0.95, 0.75] as V3, r: (0.16 + 0.16 * random(`pf${i}`)) * (0.5 + 1.1 * puff), a: 0.95 * (1 - puff * puff) }; })} /> : null}
      </Wild>
      <Tag x={540} y={236} on={lab(t, T.really - 0.05, T.second - 0.1)} size={62} bg={ALARM_L}>առյուծ է</Tag>
      <Tag x={540} y={236} on={pop(t, T.gone - 0.25)} size={58}>չվերադարձավ</Tag>
    </>
  );
};
// the careful one's line down the ages: every one of them carries the same small siren
const LINE: { x: number; look: ToyLook; on?: React.ReactNode; hat?: React.ReactNode }[] = [
  { x: -1.5, look: CARE, on: <Fur c="#C98A4B" d="#7A4E28" /> },
  { x: -0.75, look: { top: "#B8483A", legs: "#B8483A", shoes: "#6B4A32", hair: "#33241E", style: "short", logo: false }, on: <><Skirt c="#B8483A" />{[0.32, 0.12, -0.18].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.77, 1]} material={clay("#E3B34C")}><torusGeometry args={[y < 0 ? 0.205 : 0.178, 0.014, 8, 40]} /></mesh>)}</>, hat: <mesh position={[0, 0.2, -0.01]} material={clay("#E3B34C")} castShadow><coneGeometry args={[0.16, 0.34, 32]} /></mesh> },
  { x: 0.0, look: { top: "#5E6B8C", legs: "#3E465E", shoes: "#4A3A32", hair: "#33241E", style: "bob", logo: false }, on: <><Skirt c="#5E6B8C" /><RBox at={[0, 0.27, 0.12]} size={[0.13, 0.3, 0.03]} r={0.012} mat={clay("#E3B34C")} /></>, hat: <><mesh position={[0, 0.19, -0.01]} material={clay("#7B4B94")} castShadow><cylinderGeometry args={[0.17, 0.19, 0.13, 32]} /></mesh><mesh position={[0, 0.15, -0.01]} rotation={[Math.PI / 2, 0, 0]} material={clay("#E3B34C")}><torusGeometry args={[0.195, 0.013, 8, 36]} /></mesh></> },
  { x: 0.75, look: { top: "#3B3642", legs: "#3B3642", shoes: "#1F1B28", hair: "#33241E", style: "short", logo: false }, on: <><RBox at={[0, 0.3, 0.12]} size={[0.1, 0.32, 0.03]} r={0.012} mat={clay("#FFFFFF")} /><Ball at={[0, 0.46, 0.115]} r={[0.05, 0.026, 0.02]} mat={gloss(RED)} /></>, hat: <><mesh position={[0, 0.17, -0.01]} material={gloss("#2B2733")} castShadow><cylinderGeometry args={[0.29, 0.29, 0.02, 40]} /></mesh><mesh position={[0, 0.27, -0.01]} material={gloss("#2B2733")} castShadow><cylinderGeometry args={[0.175, 0.17, 0.2, 36]} /></mesh></> },
  { x: 1.5, look: HERO },
];
const Line: React.FC<ShotP> = ({ t, T }) => {
  const at = (i: number) => T.genes - 0.25 + (i ? 0.3 + 0.36 * i : 0), gust = bump(t, T.firstW + 0.35, 0.55), cam = shotAt(t, [{ at: 0, c: [-0.9, 1.0, 0], h: 2.7, yaw: 0.12, pitch: 0.05 }, { at: T.genes, dur: 2.0, c: [0, 1.05, 0], h: 3.7, yaw: -0.02 }]);
  return (
    <>
      <Wild view={cam} dusk>
        {LINE.map((p, i) => { const k = Math.min(1.04, i ? pop(t, at(i)) : 1), al = clamp01(gust * 1.5); return k <= 0.02 ? null : (
          <group key={i} position={[p.x, 0.22 * gust * (1 - 0.1 * i), 0.3 - 0.12 * Math.abs(i - 2)]} scale={k}>
            <People look={p.look} pose={{ arms: gust > 0.2 ? [{ to: [-0.3, 1.35, 0.18], pole: [-1, -0.5, 0] }, { to: [0.3, 1.35, 0.18], pole: [1, -0.5, 0] }] : DOWN, feet: [{ p: [-0.1, 0.05 * gust, 0] }, { p: [0.1, 0.05 * gust, 0] }], head: { yaw: 0.12 * Math.sin(t * 1.3 + i) }, face: gust > 0.2 ? { open: 0.8, brow: 1, worry: 0.5 } : { smile: 0.8 } }} onTorso={p.on} onHead={p.hat} />
            <Almond bare at={[0, 1.42, 0.0]} s={0.36} t={t + i * 0.1} alarm={al} />
          </group>); })}
      </Wild>
      <Tag x={540} y={236} on={pop(t, T.genes - 0.05)} size={58} bg="#FFD43B">գեները՝ առաջինից</Tag>
    </>
  );
};

// ================================================================ faces that are not there
const FACEBG = "#BFD6DE";
const Things: React.FC<ShotP> = ({ t, T }) => {
  const n = [pop(t, T.so + 0.02), pop(t, T.danger - 0.15), pop(t, T.faces - 0.1)], wob = (i: number) => 0.05 * bump(t, T.faces + 0.1 + 0.2 * i, 0.5) + 0.05 * bump(t, T.arent - 0.3 + 0.12 * i, 0.4);
  const cam = shotAt(t, [{ at: 0, c: [-0.75, 1.05, 0], h: 2.8, yaw: 0.12, pitch: 0.06 }, { at: T.so + 0.4, dur: 2.0, c: [0.05, 1.22, 0], h: 3.65, yaw: -0.03 }]);
  const dark = clay("#3C4A66", { rough: 0.35 });
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={3} floor={false} bg={FACEBG} ambient={0.82} shade={0.78}>
        <RBox at={[0, 2.4, -1.5]} size={[12, 7, 0.1]} mat={clay(FACEBG)} shadow={false} /><RBox at={[0, -0.05, 0.8]} size={[12, 0.1, 6]} mat={clay("#E6CFAE")} />
        {/* a house: two windows, a door */}
        <group position={[-1.15, wob(0), -0.3]} rotation={[0, 0.12, 0]} scale={Math.min(1.04, Math.max(0.001, n[0]))}><RBox at={[0, 0.72, 0]} size={[1.22, 1.44, 0.8]} r={0.03} mat={clay("#F1B8A2")} /><mesh position={[0, 1.72, 0]} rotation={[0, Math.PI / 4, 0]} material={clay("#B5523F")} castShadow><coneGeometry args={[1.0, 0.62, 4]} /></mesh>{[-0.29, 0.29].map((x) => <group key={x}><RBox at={[x, 0.98, 0.4]} size={[0.36, 0.38, 0.05]} r={0.02} mat={clay("#FFFFFF")} /><RBox at={[x, 0.98, 0.415]} size={[0.27, 0.29, 0.05]} r={0.012} mat={dark} /><RBox at={[x + 0.05, 1.04, 0.44]} size={[0.08, 0.08, 0.012]} r={0.004} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} /></group>)}<RBox at={[0, 0.34, 0.4]} size={[0.62, 0.42, 0.05]} r={0.14} mat={clay("#FFFFFF")} /><RBox at={[0, 0.34, 0.415]} size={[0.52, 0.33, 0.05]} r={0.12} mat={clay("#7C4B33")} /></group>
        {/* a wall socket that has seen something */}
        <group position={[0.08, 2.42 + wob(1), -1.38]} scale={Math.min(1.04, Math.max(0.001, n[1])) * 1.3}><RBox at={[0, 0, 0]} size={[0.72, 0.72, 0.07]} r={0.05} mat={clay("#FFFFFF", { rough: 0.4 })} /><mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={clay("#E3E1DC")}><cylinderGeometry args={[0.28, 0.28, 0.03, 48]} /></mesh><mesh position={[0, 0, 0.045]} material={clay("#F6F4EF")}><torusGeometry args={[0.28, 0.018, 12, 56]} /></mesh>{[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.05, 0.047]} rotation={[Math.PI / 2, 0, 0]} material={clay("#2B2530")}><cylinderGeometry args={[0.042, 0.042, 0.02, 28]} /></mesh>)}<Ball at={[0, -0.12, 0.05]} r={[0.045, 0.052, 0.014]} mat={clay("#2B2530")} shadow={false} /></group>
        {/* a washing machine that sings */}
        <group position={[1.28, wob(2), -0.35]} rotation={[0, -0.2, 0.01 * Math.sin(t * 40)]} scale={Math.min(1.04, Math.max(0.001, n[2]))}><RBox at={[0, 0.62, 0]} size={[1.0, 1.24, 0.8]} r={0.05} mat={clay("#FAFBFD", { rough: 0.35, coat: 0.3 })} /><RBox at={[0, 1.06, 0.4]} size={[0.94, 0.25, 0.03]} r={0.015} mat={clay("#C3CEDA")} />{[-0.22, 0.22].map((x) => <group key={x}><mesh position={[x, 1.06, 0.43]} rotation={[Math.PI / 2, 0, 0]} material={clay("#2B2733")} castShadow><cylinderGeometry args={[0.08, 0.085, 0.05, 32]} /></mesh><Ball at={[x + 0.025, 1.085, 0.46]} r={0.017} mat={clay("#FFFFFF")} shadow={false} /></group>)}<mesh position={[0, 0.48, 0.4]} material={metal("#B9C2CC")} castShadow><torusGeometry args={[0.29, 0.045, 16, 52]} /></mesh><mesh position={[0, 0.48, 0.402]} material={gloss("#46648A")}><circleGeometry args={[0.28, 44]} /></mesh><Ball at={[0.05 * Math.sin(t * 5), 0.36, 0.4]} r={[0.17, 0.09, 0.05]} mat={clay("#E8567C")} shadow={false} /></group>
        <People at={[0.08, 0.1 * bump(t, T.faces + 0.15, 0.4), 0.55]} yaw={0.15} look={HERO} pose={{ lean: -0.06, arms: [{ to: [-0.32, 1.3, 0.26], pole: [-1, -0.6, 0] }, { to: [0.32, 1.3, 0.26], pole: [1, -0.6, 0] }], head: { yaw: 0.5 * Math.sin(t * 2.6) }, face: { open: 0.45, brow: 1, worry: 0.5, sweat: t * 0.8 } }} eyes={{ yaw: 0.5 * Math.sin(t * 2.6) }} hands={[{ i: 0, dir: [-0.2, 0.9, 0.3], up: [-0.3, 0.2, -1], pose: "open" }, { i: 1, dir: [0.2, 0.9, 0.3], up: [0.3, 0.2, -1], pose: "open" }]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.danger - 0.05)} size={52}>վտանգ ու դեմքեր ամենուր</Tag>
    </>
  );
};
const Smiley: React.FC<ShotP> = ({ t, T }) => {
  const d = [pop(t, T.twoD + 0.05), pop(t, T.dots - 0.05)], c = smooth((t - T.curve + 0.05) / 0.4), live = pop(t, T.isFace - 0.1), wink = bump(t, T.isFace + 0.3, 0.35), cam = shotAt(t, [{ at: 0, c: [0, 1.15, 0], h: 2.6, yaw: 0.16, pitch: 0.03 }, { at: T.twoD - 0.1, dur: 2.6, c: [0, 1.15, 0], h: 2.25, yaw: -0.05 }]);
  const drop = (k: number): V3 => [0, 0, 0.12 + 0.9 * (1 - Math.min(1, k))];
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={1.9} floor={false} bg="#F4B79A" ambient={0.82} shade={0.8}>
        <RBox at={[0, 1.2, -0.7]} size={[12, 7, 0.1]} mat={clay("#F4B79A")} shadow={false} />
        <group position={[0, 1.15 + 0.05 * live * Math.abs(Math.sin(t * 8)), 0]} rotation={[0, 0.25 * live * Math.sin(t * 3), 0.1 * live * Math.sin(t * 5)]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFF8EA", { rough: 0.55, coat: 0.2 })} castShadow receiveShadow><cylinderGeometry args={[0.8, 0.8, 0.14, 72]} /></mesh><mesh position={[0, 0, 0.07]} material={clay("#FFFFFF")}><torusGeometry args={[0.77, 0.035, 14, 72]} /></mesh>
          {[-1, 1].map((q, i) => d[i] > 0.02 ? <group key={q} position={[q * 0.26, 0.2, drop(d[i])[2]]}><Ball at={[0, 0, 0]} r={[0.095, 0.095 * (i ? 1 - 0.9 * wink : 1), 0.06]} mat={gloss("#2B2530")} /></group> : null)}
          <Tube name="fr-curve" pts={[[-0.36, -0.14, 0.12], [-0.22, -0.3, 0.13], [0, -0.37, 0.13], [0.22, -0.3, 0.13], [0.36, -0.14, 0.12]]} r={0.045} to={c} mat={gloss("#2B2530")} />{c > 0.02 ? <Ball at={[-0.36, -0.14, 0.12]} r={0.045} mat={gloss("#2B2530")} /> : null}{c > 0.98 ? <Ball at={[0.36, -0.14, 0.12]} r={0.045} mat={gloss("#2B2530")} /> : null}
        </group>
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.twoD, T.isFace - 0.2)} size={56}>{c > 0.02 ? "2 կետ + 1 կոր գիծ" : "2 կետ"}</Tag>
      <Tag x={540} y={236} on={pop(t, T.isFace - 0.1)} size={70} bg="#FFD43B">դեմք</Tag>
    </>
  );
};

// ================================================================ doubt: the map is not that simple
const Quarrel: React.FC<ShotP> = ({ t, T }) => {
  const web = clamp01((t - T.no - 0.35) / 2.0), two = pop(t, T.human - 0.35), breathe = t > T.much - 0.4 ? 1 + 0.75 * Math.sin((t - T.much) * 3.4) : 1, arg = t > T.human, A = Math.sin(t * 7.5), q = pop(t, T.doubt.start + 0.3) * (1 - ramp(t, T.no - 0.05, 0.2));
  const cam = shotAt(t, [{ at: 0, c: [0, 0.4, 0], h: 8.8, yaw: 0.14, pitch: 0.8 }, { at: T.doubt.start, dur: 2.6, c: [0, 0.4, 0], h: 9.0, yaw: -0.04 }, { at: T.human - 0.5, dur: 1.3, c: [0, 1.6, -0.6], h: 12.2, yaw: 0.02, pitch: 0.46 }]);
  const sci = (x: number, look: ToyLook, front: string, extra: React.ReactNode, w: number) => <People at={[x, -6.1 - 6 * (1 - Math.min(1, two)), -6.3]} yaw={x > 0 ? -0.35 : 0.35} scale={5.7} look={look} pose={{ lean: 0.12, arms: x < 0 ? [{ to: [-0.33, 1.28 + 0.07 * w, 0.28], pole: [-1, -0.7, 0] }, { to: [0.18, 1.18, 0.44], pole: [1, -0.8, 0] }] : [{ to: [-0.18, 1.18, 0.44], pole: [-1, -0.8, 0] }, { to: [0.33, 1.28 - 0.07 * w, 0.28], pole: [1, -0.7, 0] }], head: { yaw: (x > 0 ? -0.35 : 0.35) + 0.08 * w, pitch: 0.12 }, face: { open: arg ? 0.35 + 0.35 * w * (x > 0 ? -1 : 1) : 0, brow: 0.8, worry: -0.6, smile: -0.4 } }} eyes={{ yaw: x > 0 ? -0.35 : 0.35, pitch: -0.12 }} onTorso={<CoatFront shirt={front} />} onHead={extra} hands={[{ i: 0, dir: [-0.2, 0.8, 0.5], up: [0, 0.4, -1], pose: "open" }, { i: 1, dir: [0.2, 0.8, 0.5], up: [0, 0.4, -1], pose: "open" }]} />;
  return (
    <>
      <Desk view={cam} at={[0, 0, -1]} area={8.5}>
        {two > 0.02 ? <>{sci(-3.4, { top: "#FFFFFF", legs: "#4A5578", hair: "#8A5A35", style: "bun", logo: false }, "#1E9C8C", <Glasses />, A)}{sci(3.4, { top: "#FFFFFF", legs: "#4A5578", hair: "#B9B2BE", style: "short", logo: false, skin: "#EDB98F" }, "#EC5A92", null, -A)}</> : null}
        <City t={t} web={web} shortHot={Math.max(0.3, breathe)} almond={{ look: [0.5 * A, 0.5] }}><QMark at={[0.2, 0.85, 2.3]} s={1.8 * pop(t, T.much - 0.2)} rot={[-0.4, 0.2 * Math.sin(t * 2), 0]} /></City>
      </Desk>
      <Note on={1} x={800}>{t > T.many ? "սխեման պարզեցված է" : "մոդել"}</Note>
      <Tag x={540} y={236} on={q} size={62}>այսքան պա՞րզ է</Tag>
      <Tag x={540} y={236} on={lab(t, T.no - 0.05, T.many - 0.5)} size={80} bg={ALARM_L}>ոչ</Tag>
      <Tag x={540} y={236} on={lab(t, T.many - 0.3, T.human - 0.1)} size={56}>ճանապարհները շատ են</Tag>
      <Tag x={540} y={236} on={pop(t, T.much - 0.2)} size={56} bg={ALARM_L}>դեռ վիճում են</Tag>
    </>
  );
};
const Race2: React.FC<ShotP> = ({ t, T }) => (
  <>
    <Race t={t} t0={T.react - 0.35} tH={T.begin + 0.75} tB={T.aware + 1.55} end={T.ex} labels={["մարմնի ռեակցիա", "գիտակցված գնահատում"]} view={[{ at: 0, c: [-0.5, 1.0, 0], h: 2.7, yaw: 0.36, pitch: 0.16 }, { at: T.butD - 0.1, dur: 2.2, c: [-0.35, 1.0, 0], h: 2.8, yaw: 0.24 }, { at: T.react, dur: 5.5, c: [-0.02, 1.0, 0], h: 3.0, yaw: 0.05 }]} />
    <Tag x={540} y={236} on={lab(t, T.butD + 0.3, T.react - 0.1)} size={56} bg={CALM_L}>լավ հիմնավորված է</Tag>
    <Tag x={540} y={236} on={pop(t, T.can - 0.05)} size={52} bg="#FFD43B">կարող են ավելի շուտ սկսվել</Tag>
    <Note on={1} x={860} y={1070}>օրինակ</Note>
  </>
);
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
const Pop: React.FC<ShotP> = ({ t, T }) => {
  const b0 = T.burst + 0.3, u = t - b0, j = u > 0 ? Math.sin(Math.PI * clamp01((u - 0.02) / 1.05)) : 0, up = u > 0.02 && u < 1.1, cam = shotAt(t, [{ at: 0, c: [-0.05, 1.1, 0], h: 2.8, yaw: 0.14, pitch: 0.05 }, { at: T.ex, dur: 0.9, c: [-0.05, 1.12, 0], h: 2.6, yaw: 0.02 }, { at: b0, dur: 0.2, c: [-0.05, 1.24, 0], h: 2.7, yaw: 0 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg={PARTY} ambient={0.82} shade={0.78}>
        <RBox at={[0, 2.4, -1.5]} size={[12, 7, 0.1]} mat={clay(PARTY)} shadow={false} /><RBox at={[0, -0.05, 0.8]} size={[12, 0.1, 6]} mat={clay("#C98F5C")} />
        {Array.from({ length: 11 }, (_, i) => { const x = -2.2 + 0.44 * i, y = 2.42 - 0.22 * Math.sin(Math.PI * ((i % 5.5) / 5.5)); return <mesh key={i} position={[x, y, -1.38]} rotation={[0, 0, Math.PI]} material={clay(["#EC5A92", "#1E9C8C", "#FFC91F", "#5B8DBE"][i % 4])}><coneGeometry args={[0.15, 0.3, 3]} /></mesh>; })}
        <Balloon at={[-0.7, 1.55, 0.15]} t={t} t0={b0} s={1.15} tie={[-0.72, 0.62, 0.2]} />
        {/* the small one with the needle */}
        <People at={[-1.08, 0, 0.3]} yaw={0.55} scale={0.62} look={{ top: "#EC5A92", legs: "#5B8DBE", hair: "#8A5A35", style: "bun", logo: false }} pose={{ arms: [{ swing: 0.05, bend: 0.3 }, { to: mix3([0.2, 1.2, 0.3], [0.2, 1.72, 0.22], smooth((t - b0 + 0.45) / 0.4)), pole: [1, -0.4, 0] }], head: { pitch: -0.25, yaw: 0.15 }, face: { smile: 1, brow: 0.8, blush: 0.8 } }} eyes={{ pitch: 0.3 }}>{t > b0 - 0.5 ? <group position={mix3([0.2, 1.24, 0.34], [0.2, 1.76, 0.27], smooth((t - b0 + 0.45) / 0.4))}><Seg a={[0, 0, 0]} b={[0.05, 0.24, 0.02]} r={0.009} r2={0.003} mat={metal("#C9CED6")} /><Ball at={[0, 0, 0]} r={0.034} mat={gloss(RED)} /></group> : null}</People>
        <People at={[0.42, 0.42 * j, 0.1]} yaw={-0.25} look={HERO} pose={{ feet: up ? [{ p: [-0.17, 0.12 + 0.12 * j, -0.05], pitch: 0.5 }, { p: [0.17, 0.2 + 0.1 * j, 0.1], pitch: 0.3 }] : undefined, hip: up ? 0.0 : 0, arms: up ? [{ to: [-0.46, 1.52, 0.1], pole: [-1, 0.2, 0] }, { to: [0.46, 1.52, 0.1], pole: [1, 0.2, 0] }] : [{ to: [-0.12, 1.12, 0.3], pole: [-1, -0.6, 0] }, { to: [0.12, 1.12, 0.3], pole: [1, -0.6, 0] }], head: { pitch: up ? -0.1 : 0.12, roll: up ? 0.1 : 0 }, face: up ? { open: 1, brow: 1, worry: 0.4 } : { smile: 0.9 } }} eyes={up ? {} : { pitch: -0.3 }} hands={up ? [{ i: 0, dir: [-0.9, 0.5, 0], up: [0, 0, -1], pose: "open" }, { i: 1, dir: [0.9, 0.5, 0], up: [0, 0, -1], pose: "open" }] : [{ i: 0, dir: [0.4, 0.1, 1], up: [-0.5, 1, 0], pose: "open" }, { i: 1, dir: [-0.4, 0.1, 1], up: [0.5, 1, 0], pose: "open" }]}>{up ? null : <group position={[0, 1.14, 0.42]}><Lathe at={[0, 0, 0]} name="fr-cake" pts={[[0, 0], [0.14, 0], [0.15, 0.01], [0.14, 0.02], [0, 0.02]]} mat={gloss("#FFFFFF")} /><mesh position={[0, 0.07, 0]} material={clay("#F6B0C2")} castShadow><cylinderGeometry args={[0.1, 0.1, 0.1, 30]} /></mesh><Ball at={[0, 0.14, 0]} r={0.028} mat={gloss(RED)} /></group>}</People>
      </Studio>
      <Tag x={540} y={236} on={pop(t, b0)} size={76} bg="#FFD43B">պա՜խ</Tag>
    </>
  );
};
// the short way of the startle: ear, brainstem, muscles
const LOOPS: V3[] = [[-1.35, 0.1, 0.5], [-0.9, -0.06, 0.52], [-0.52, -0.16, 0.5], [-0.28, -0.26, 0.46], [-0.27, -0.6, 0.4], [-0.33, -1.1, 0.36], [-0.35, -1.7, 0.36]];
const Stem: React.FC<ShotP> = ({ t, T }) => {
  const k = clamp01((t - T.stem + 0.05) / 0.9), on = pop(t, T.stem - 0.1), again = ((t - T.reflex) * 1.6) % 1, cam = shotAt(t, [{ at: 0, c: [-0.1, -0.15, 0.2], h: 3.0, yaw: -0.2, pitch: 0.04 }, { at: T.stem - 0.2, dur: 1.5, c: [-0.2, -0.32, 0.3], h: 2.3, yaw: 0.06 }]), s = screenOf([-0.26, -0.42, 0.45], cam), p = curveAt(LOOPS, k < 1 ? k : Math.max(0, again));
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={1.9} floor={false} bg="#DDEBEE" ambient={0.85} shade={0.7}>
        <HeadSection brainFace={null} open>
          <Ball at={[0.72, 0.1, 0.06]} r={[0.1, 0.105, 0.1]} mat={gloss("#FFFFFF")} /><Ball at={[0.79, 0.1, 0.09]} r={[0.03, 0.04, 0.07]} mat={gloss("#17141C")} />
          <Ball at={[-0.26, -0.3, 0.2]} r={[0.15, 0.36, 0.13]} rot={[0, 0, 0.1]} mat={gloss("#FFCF4A", { emissive: SIG, glow: r10(0.25 + 0.35 * on * (0.5 + 0.5 * Math.sin(t * 9))) })} />
          <Tube name="fr-loop" pts={LOOPS} r={0.026} to={k} mat={clay("#FFF3CF", { emissive: SIG, glow: 0.3 })} /><Ball at={p} r={0.06} mat={clay(SIG, { emissive: SIG, glow: 1 })} shadow={false} />
        </HeadSection>
        {[0, 1].map((i) => { const u = (t * 1.3 + i * 0.5) % 1; return <Arcs key={i} at={[-1.75 + 0.32 * u, 0.12, 0.45]} dir={[1, 0, 0]} s={0.36} k={Math.min(1, u * 5) * (1 - u)} />; })}
      </Studio>
      <Call p={[-0.26, -0.42, 0.45]} view={cam} x={Math.min(760, s.x + 330)} y={s.y + 190} on={pop(t, T.stem)} bg="#FFD43B" size={52}>ուղեղի բուն</Call>
      <Tag x={540} y={236} on={pop(t, T.reflex - 0.05)} size={62}>ցնցման ռեֆլեքս</Tag>
    </>
  );
};
const RatPop: React.FC<ShotP> = ({ t, T }) => {
  const b0 = T.ratsD + 0.55, u = t - b0, j = u > 0 ? Math.sin(Math.PI * clamp01(u / 0.75)) : 0, up = u > 0 && u < 0.75, ms = pop(t, T.eight - 0.15), cam = shotAt(t, [{ at: 0, c: [0.05, 0.62, 0], h: 2.2, yaw: 0.14, pitch: 0.05 }, { at: T.ratsD - 0.1, dur: 3.4, c: [0.05, 0.66, 0], h: 2.0, yaw: -0.05 }]);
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
  const k = smooth((t - T.adr + 0.45) / 0.6), sh = k * 0.008 * Math.sin(t * 53), cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.5, yaw: 0.14, pitch: 0.05 }, { at: T.ptr.start, dur: 2.6, c: [0, 1.05, 0], h: 2.25, yaw: -0.05 }]);
  return (
    <>
      <Room view={cam} k={1}>
        <Bedroom k={1} t={t} />
        <People at={[-0.12 + sh, 0, 0.4]} look={PJ} pose={{ hip: -0.03, feet: [{ p: [-0.1 - sh, 0, 0] }, { p: [0.1 + sh, 0, 0] }], arms: [{ to: [-0.34 + sh, 1.16, 0.24], pole: [-1, -0.6, 0] }, { to: [0.34 - sh, 1.16, 0.24], pole: [1, -0.6, 0] }], face: { smile: -0.5, worry: 0.7, brow: 1, blush: 0.9, sweat: t } }} hands={[{ i: 0, dir: [-0.4, 0.3, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [0.4, 0.3, 1], up: [0, 1, 0], pose: "open" }]} />
        {Array.from({ length: 11 }, (_, i) => { const u = (t * 0.42 + i / 11) % 1, a = u * Math.PI * 4 + i * 0.6, y = 0.3 + 1.55 * u; return <Drop key={i} at={[-0.12 + Math.cos(a) * 0.52, y, 0.42 + Math.sin(a) * 0.5]} s={0.85 * k * Math.min(1, u * 8, (1 - u) * 8)} t={t + i} />; })}
      </Room>
      <Tag x={540} y={236} on={pop(t, T.adr - 0.05)} size={64} bg={ALARM_L}>ադրենալին</Tag>
    </>
  );
};
const Still: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.whyP, lv = lerp(0.95, 0.62, clamp01(u / 4.4)), cam = shotAt(t, [{ at: 0, c: [-0.3, 1.2, -0.3], h: 2.8, yaw: 0.1, pitch: 0.06 }, { at: T.whyP - 0.1, dur: 4.4, c: [-0.18, 1.22, -0.3], h: 2.55, yaw: -0.06 }]);
  return (
    <>
      <Room view={cam} k={1}>
        <Bedroom k={1} t={t} clock={0.6 + u * 2.4} sway={t > T.only2 - 0.2 ? 2.2 : 0} />
        <InBed t={t} up={0.35} shake={1.6} heart={1} hz={2.5} yaw={-0.25} eyes={{ yaw: 0.5, open: 0.75 }} face={{ smile: -0.6, worry: 0.5, blush: 0.8, sweat: t * 0.8 }} />
        {/* how much of it is left: goes down slowly */}
        <group position={[0.42, 0.42, 0.55]}><RBox at={[0, 0.45, 0]} size={[0.24, 0.96, 0.2]} r={0.09} mat={clay("#FFFFFF", { opacity: 0.45, rough: 0.1, coat: 1, env: 1.2 })} /><RBox at={[0, 0.02 + 0.44 * lv, 0]} size={[0.16, 0.86 * lv, 0.13]} r={0.06} mat={gloss(ALARM, { emissive: ALARM, glow: 0.25 })} /><RBox at={[0, -0.04, 0]} size={[0.32, 0.07, 0.28]} r={0.03} mat={clay("#3B3642")} /><Seg a={[0, -0.42, 0]} b={[0, -0.05, 0]} r={0.03} mat={clay("#3B3642")} /></group>
      </Room>
      <Tag x={540} y={236} on={pop(t, T.once - 0.1)} size={56}>միանգամից չի անցնում</Tag>
      <Note on={pop(t, T.whyP + 0.3)} x={820} y={1064}>օրինակ</Note>
    </>
  );
};
const Watch: React.FC<ShotP> = ({ t, T }) => {
  const k = pop(t, T.look - 0.15), cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 3.5, yaw: 0.1, pitch: 0.05 }, { at: T.look - 0.2, dur: 2.8, c: [0, 1.5, 0], h: 3.3, yaw: -0.04 }]), s = screenOf([0, 1.72, 0], cam);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={2.8} floor={false} bg="#5A6AA8" ambient={0.82} shade={0.72} light={2.3}>
        <RBox at={[0, 2.4, -1.4]} size={[12, 8, 0.1]} mat={clay("#5A6AA8")} shadow={false} /><RBox at={[0, -0.05, 0.8]} size={[12, 0.1, 6]} mat={clay("#44508A")} />
        <RBox at={[0, 1.75, -0.6]} size={[3.0, 1.9, 0.16]} r={0.07} mat={clay("#2B2733", { rough: 0.35, coat: 0.4 })} /><RBox at={[0, 1.75, -0.51]} size={[2.82, 1.72, 0.04]} r={0.02} mat={clay("#EFC79B", { emissive: "#EFC79B", glow: 0.2 })} shadow={false} />
        <group position={[0, 0, -0.36]}><Gown at={[-0.98, 0.94, 0]} k={1} t={t} s={0.82} /><Almond bare at={[0.92, 0.42, 0.02]} s={1.0} t={t} alarm={0.0} look={[-1, 0]} /></group>
        {[-0.55, 0.55].map((x) => <Seg key={x} a={[x, 0.8, -0.6]} b={[x * 1.25, 0.02, -0.4]} r={0.035} mat={clay("#2B2733")} />)}
      </Studio>
      <div style={{ position: "absolute", left: s.x - 88, top: s.y - 88, width: 176, height: 176, borderRadius: "50%", background: ALARM, border: "9px solid #2E2933", boxSizing: "border-box", transform: `scale(${k * (1 + 0.05 * Math.sin(t * 5))})` }}><svg width={158} height={158} viewBox="-79 -79 158 158"><path d="M -21 -38 L 45 0 L -21 38 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" /></svg></div>
      <Tag x={540} y={236} on={pop(t, T.look)} size={66} bg="#FFD43B">երկար տեսանյութ</Tag>
      <Tag x={540} y={1010} on={pop(t, T.look + 0.35)} size={42}>Վեբինար 1 · «Ապուշ ուղեղը»</Tag>
    </>
  );
};

// ================================================================ takeaway
const Check: React.FC<{ at: V3; s: number }> = ({ at, s }) => s <= 0.02 ? null : <group position={at} scale={s}><Seg a={[-0.11, 0.01, 0]} b={[-0.03, -0.08, 0]} r={0.03} mat={gloss(CALM)} /><Seg a={[-0.03, -0.08, 0]} b={[0.13, 0.12, 0]} r={0.03} mat={gloss(CALM)} /></group>;
const Safe: React.FC<ShotP> = ({ t, T }) => {
  const g0 = T.gown2 + 0.25, b0 = T.pop2 + 0.05, j1 = bump(t, g0, 0.45), j2 = bump(t, b0 + 0.06, 0.65), up = j1 > 0.05 || j2 > 0.05, ok = pop(t, T.works - 0.05), al = pop(t, g0 - 0.05), zz = pop(t, b0 + 0.05), shy = t > T.shame - 0.35, hug = smooth((t - T.better + 0.2) / 0.6), off = 0.0;
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.15, 0], h: 2.9, yaw: 0.1, pitch: 0.05 }, { at: T.take.start, dur: 3.2, c: [0.05, 1.22, 0], h: 2.75, yaw: -0.02 }, { at: T.better - 0.4, dur: 1.4, c: [0.2, 1.25, 0], h: 3.0, yaw: 0.03 }]);
  const at: V3 = [0.15 + 0.16 * hug, 0.24 * j1 + 0.36 * j2, 0.25 - 0.35 * hug];
  const mk = [at[0] - 0.42, 2.0 + at[1] * 0.5, 0.25] as V3, mz = [at[0] + 0.34, 2.02 + at[1] * 0.5, 0.25] as V3, z = screenOf([mz[0] + 0.06, mz[1] + 0.32, 0.25], cam);
  return (
    <>
      <Room view={cam} k={1 - off}>
        <Bedroom k={1} t={t} sway={5 * bump(t, g0 - 0.3, 0.9)} />
        <group position={[-1.75, 0, 0.2]} rotation={[0, Math.PI / 2, 0]}><Built g={bedGeo()} /><Built g={quiltGeo()} mat={painted(0.95)} /></group>
        <Balloon at={[-0.62, 1.62, 0.55]} t={t} t0={b0} s={1.05} tie={[-0.1, 0.72, 0.75]} />
        <People at={at} yaw={up ? 0.05 : lerp(0.12, 0.35, hug)} look={HERO} pose={{ feet: up ? [{ p: [-0.16, 0.1, -0.03], pitch: 0.45 }, { p: [0.16, 0.16, 0.08], pitch: 0.3 }] : undefined, arms: up ? [{ to: [-0.45, 1.5, 0.1], pole: [-1, 0.2, 0] }, { to: [0.45, 1.5, 0.1], pole: [1, 0.2, 0] }] : hug > 0.3 ? [{ to: [-0.26, 0.86, 0.12], pole: [-1, -0.5, 0] }, { to: [0.48, 1.26, -0.02], pole: [0.6, -1, -0.2] }] : shy ? [{ to: [-0.2, 0.92, 0.16], pole: [-1, -0.5, 0] }, { to: [0.12, 1.62, -0.12], pole: [1, 0.1, -0.2] }] : [{ to: [-0.24, 0.88, 0.12], pole: [-1, -0.5, 0] }, { to: [0.36, 1.18, 0.12], pole: [1, -0.8, 0] }], head: { roll: shy ? 0.12 : 0, yaw: up ? 0 : 0.12 }, face: up ? { open: 1, brow: 1, worry: 0.4 } : { smile: 1, blush: shy ? 1 : 0.5, brow: 0.4 } }} eyes={up ? {} : { yaw: hug > 0.3 ? 0.25 : 0 }} hands={up ? [{ i: 0, dir: [-0.9, 0.5, 0], up: [0, 0, -1], pose: "open" }, { i: 1, dir: [0.9, 0.5, 0], up: [0, 0, -1], pose: "open" }] : hug > 0.3 ? [{ i: 1, dir: [0.8, 0.3, 0.3], up: [0, 0.6, -0.8], pose: "open" }] : []} />
        {al > 0.02 ? <Almond bare at={[mk[0], mk[1] - 0.34, mk[2]]} s={0.36 * Math.min(1.05, al)} t={t} alarm={j1 > 0.05 || t < g0 + 0.8 ? 1 : 0} /> : null}<Bolt at={mz} s={0.4 * Math.min(1.05, zz)} rot={0.1} />
        <Check at={[mk[0] + 0.02, mk[1] + 0.52, 0.35]} s={0.95 * ok} /><Check at={[mz[0] + 0.02, mz[1] + 0.42, 0.35]} s={0.95 * pop(t, T.works + 0.2)} />
      </Room>
      <Tag x={Math.min(748, z.x + 90)} y={Math.max(300, z.y - 30)} on={lab(t, b0 + 0.1, T.works - 0.15)} size={42} bg="#FFD43B">ցնցման ռեֆլեքս</Tag>
      <Tag x={540} y={236} on={lab(t, T.works - 0.05, T.better - 0.15)} size={62} bg={CALM_L}>սարքին է</Tag>
    </>
  );
};

const HOOK = "Դռան մոտ|կացնով մարդ է", CLOSE = "Ավելի լավ է ապահով,|քան ափսոս";
const SceneIn: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Night], [T.q.start - 0.06, Question], [T.known - 0.08, Inside], [T.st.start - 0.06, PopUp], [T.seen - 0.2, Trains], [T.fast.start - 0.06, Dash1], [T.that - 0.12, Squint], [T.taxi.start - 0.06, TaxiGo], [T.body - 0.12, BodyShot], [T.slow.start - 0.06, Tour], [T.cortex - 0.12, Detect], [T.but - 0.12, TooLate], [T.ev.start - 0.06, Joseph], [T.rats - 0.12, RatFreeze], [T.paired - 0.35, Training], [T.pats - 0.2, Ward], [T.starts - 0.2, Ruler],
    [T.why.start - 0.06, WhyCity], [T.cost - 0.5, Scales], [T.imagine - 0.12, Ancestors], [T.but2 - 0.12, LionDay], [T.genes - 0.3, Line], [T.so - 0.12, Things], [T.twoD - 0.15, Smiley], [T.doubt.start - 0.06, Quarrel], [T.butD - 0.12, Race2], [T.ex - 0.12, Pop], [T.stem - 0.2, Stem], [T.ratsD - 0.15, RatPop], [T.ptr.start - 0.06, Adrenal], [T.whyP - 0.12, Still], [T.look - 0.2, Watch], [T.take.start - 0.1, Safe], [end + 0.25, Night]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.q.start ? <DTitle text={HOOK} on={1 - ramp(t, T.heart - 0.35, 0.35)} /> : null}
      {t > T.better - 0.2 ? <Title text={CLOSE} on={ramp(t, T.better, 0.4) * (1 - ramp(t, end, 0.25))} size={74} /> : null}
      {t > end + 0.3 ? <DTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const Scene = withFont(SceneIn);
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.gown, name: "ding" }, { t: T.sooner + 0.25, name: "pop" }, { t: T.roads - 0.35, name: "whoosh" }, { t: T.city - 0.2, name: "swish" }, { t: T.thal, name: "tick" }, { t: T.on, name: "thud" }, { t: T.heartT, name: "pluck1" }, { t: T.breath, name: "pluck2" }, { t: T.tense, name: "pluck3" }, { t: T.itsGown, name: "ding" },
    { t: T.freeze + 0.15, name: "click" }, { t: T.tenth + 0.55, name: "chime" }, { t: T.lion2 - 0.1, name: "thud" }, { t: T.isFace, name: "pop" }, { t: T.many - 0.5, name: "whoosh" }, { t: T.burst + 0.3, name: "thud" }, { t: T.ratsD + 0.55, name: "pop" }, { t: T.pop2 + 0.05, name: "thud" }, { t: T.works, name: "ding" },
  ];
};
export const FEAR_TWO_ROADS: StudioDef = { id: "FearTwoRoads3D", short: "fear_two_roads", raw: RAW, Scene, cues, ownTitle: ["hook", "question", "station", "fast", "taxi", "slow", "evidence", "why", "doubt", "long_pointer", "takeaway"] };
