// mem_doorway: "why did I come in here?" and the door that gets the blame (03_shorts/mem_doorway: script, FACTS.md). 3D studio (DECISIONS #77); replaces the Manim v1.
// What somebody has in mind right now lies on a small shelf above the head, through the whole Short.
//   hook      a flat cut open like a doll's house: a step into the kitchen, a freeze, only dots left where the scissors were; a psychologist looks at the door through a glass
//   walk      a parcel, a ribbon, scissors needed; up, along, the phone, through the door, and the scissors are gone from the shelf
//   shelf     the accused: short-term memory; what one thinks of now lies there, little fits; three young people with 3, 4 and 5 things; a list in cappuccino foam; the new thought
//   door      the door questioned; 60 students; six blocks into a box; carried inside a room and through a door; two minutes of sums; "was the red cube in the box?"; 23 and 28 wrong of 100
//   episodes  the day as a strip of film whose pictures are the rooms (tag: a hypothesis); past the threshold the last picture goes dim, and the scissors with it
//   doubt     2021: four model doors, a headset; no effect found; only with counting backwards aloud more wrong "yes"; perhaps a busy head: not clear yet
//   advice    say it on the way: scissors, scissors, scissors; the phone can still get in between
//   pointer   learning under water, the London cab driver, the long video;  takeaway: the whole family stands in the kitchen and wonders; little fits at a time
// Colours: yellow = what is to be remembered (the scissors), pink = the new thought, a mistake, what is not known, violet = the door. The six blocks have their own colours.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, HeadMesh, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Tube, clay, fade, gloss, metal, shotAt, walk } from "./studio";
import type { StudioProps, ToyLook, ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft, vapour } from "./parts/air";
import { EyePerson, aimEyes, headOf } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Folk } from "./parts/folk";
import { Cone, light } from "./parts/light";
import { BX, Built, CY, SP, build, hexMix } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Chair, CoatFront, CoatSkirt, Glasses, Table } from "./parts/things";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import RAW from "../data/mem_doorway.json";

const KEEP = "#FFC72E", NEW = "#F0487F", DOOR = "#7A5BD0", DOORD = "#6245B5";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const r10 = (k: number) => Math.round(k * 10) / 10;
const frac = (x: number) => ((x % 1) + 1) % 1;

const times = (S: Timeline) => ({
  freeze: S.at("hook", "քարանում"), what: S.at("hook", "ինչի՞"), psy: S.at("hook", "Հոգեբանները"), susp: S.at("hook", "կասկածում"), doorA: S.at("hook", "դռանը"),
  walk: S.beat("walk"), need: S.at("walk", "մկրատ", 0), up: S.at("walk", "Վեր"), go: S.at("walk", "գնում"), way: S.at("walk", "ճանապարհին"), phone: S.at("walk", "հեռախոսդ"), ping: S.at("walk", "ծլնգում"), there: S.at("walk", "Հասար"), head: S.at("walk", "գլխումդ"), gone: S.at("walk", "չկա"),
  shelf: S.beat("shelf"), guilty: S.at("shelf", "մեղավորը"), stm: S.at("shelf", "կարճաժամկետ"), in1: S.at("shelf", "Այնտեղ"), about: S.at("shelf", "ինչի"), now: S.at("shelf", "հենց"), few: S.at("shelf", "քիչ"), exp: S.at("shelf", "փորձերում"), hold: S.at("shelf", "պահում"), three: S.at("shelf", "3-ից"), comp: S.at("shelf", "Բըրնեթն"), capp: S.at("shelf", "կապուչինոյի"), written: S.at("shelf", "գրած"), seen: S.at("shelf", "երևում"), then: S.at("shelf", "հետո"), maybe: S.at("shelf", "Հնարավոր"), ring: S.at("shelf", "ծլնգոցը"), brought: S.at("shelf", "բերեց"), sc: S.at("shelf", "մկրատը"),
  door: S.beat("door"), q: S.at("door", "դո՞ւռն"), amer: S.at("door", "Ամերիկացի"), n60: S.at("door", "60"), six: S.at("door", "6", 1), put: S.at("door", "դնել"), carry: S.at("door", "տանել"), one: S.at("door", "մեկ", 0), two: S.at("door", "մեկ", 1), thru: S.at("door", "դռնով", 0), sums: S.at("door", "Այնտեղ"), min2: S.at("door", "2", 0), ans: S.at("door", "հետո", 0), red: S.at("door", "կարմիր"), was: S.at("door", "կա՞ր"), inbox: S.at("door", "Տուփում"), same: S.at("door", "նույն", 1), n23: S.at("door", "23"), thru2: S.at("door", "դռնով", 1), n28: S.at("door", "28"),
  epi: S.beat("episodes"), cut: S.at("episodes", "բաժանում"), eps: S.at("episodes", "դրվագների"), series: S.at("episodes", "սերիալը"), doorE: S.at("episodes", "դուռը"), bound: S.at("episodes", "սահման"), step: S.at("episodes", "Շեմն"), prev: S.at("episodes", "նախորդ"), hard: S.at("episodes", "դժվար"), sc2: S.at("episodes", "մկրատն"),
  doubt: S.beat("doubt"), aus: S.at("doubt", "ավստրալացի"), four: S.at("doubt", "4"), vr: S.at("doubt", "այդ"), eff: S.at("doubt", "Դռան"), none: S.at("doubt", "չգտան"), only: S.at("doubt", "Միայն"), way2: S.at("doubt", "ճանապարհին"), count: S.at("doubt", "բարձրաձայն"), after: S.at("doubt", "դռնից"), wrong: S.at("doubt", "սխալ"), rec: S.at("doubt", "ճանաչում"), may: S.at("doubt", "Գուցե"), busy: S.at("doubt", "գլուխդ"), but: S.at("doubt", "բայց"), clear: S.at("doubt", "պարզ"),
  adv: S.beat("advice"), tryIt: S.at("advice", "Փորձիր"), m1: S.at("advice", "մկրատ", 0), m2: S.at("advice", "մկրատ", 1), m3: S.at("advice", "մկրատ", 2), helps: S.at("advice", "Կրկնելն"), tho: S.at("advice", "թեև"), phone2: S.at("advice", "հեռախոսը"),
  point: S.beat("long_pointer"), better: S.at("long_pointer", "ավելի"), andW: S.at("long_pointer", "և"), taxi: S.at("long_pointer", "տաքսու"), brainW: S.at("long_pointer", "ուղեղը"), see: S.at("long_pointer", "տե՛ս"),
  take: S.beat("takeaway"), froze: S.at("takeaway", "քարանաս"), dont: S.at("takeaway", "մի", 0), some: S.at("takeaway", "Մեկ-մեկ"), stm2: S.at("takeaway", "Կարճաժամկետ"), few2: S.at("takeaway", "քիչ"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ people with big eyes and real hands
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose };
type ManP = { at?: V3; yaw?: number; scale?: number; look?: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const Man: React.FC<ManP> = ({ look = HERO, pose, eyes, hands = [], onHead, children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return <EyePerson look={look} pose={pose} eyes={eyes} onHead={onHead} {...p}>{hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>)}{children}</EyePerson>;
};
const QMARK: V3[] = [[-0.3, 0.56, 0], [-0.24, 0.82, 0], [0, 0.95, 0], [0.26, 0.82, 0], [0.28, 0.56, 0], [0.1, 0.36, 0], [0, 0.18, 0], [0, 0.02, 0]];
const QMark: React.FC<{ at: V3; s: number; c?: string; yaw?: number; roll?: number }> = ({ at, s, c = NEW, yaw = 0, roll = 0 }) => { const m = gloss(c, { emissive: c, glow: 0.25 }); return s <= 0.02 ? null : <group position={at} scale={s} rotation={[0, yaw, roll]}><Tube name="md-q" pts={QMARK} r={0.09} mat={m} /><Ball at={QMARK[0]} r={0.09} mat={m} /><Ball at={QMARK[7]} r={0.09} mat={m} /><Ball at={[0, -0.26, 0]} r={0.115} mat={m} /></group>; };

// ================================================================ the shelf above the head and what lies on it
const BLADE: [number, number][] = [[-0.018, -0.02], [-0.024, 0.06], [-0.018, 0.15], [0.002, 0.225], [0.016, 0.15], [0.018, 0.0]];
const dotsOf = (): V3[] => { // the outline of the scissors, as dots
  const out: V3[] = [];
  for (const s of [-1, 1]) { const a = s * 0.24, rot = (x: number, y: number): V3 => [x * Math.cos(a) - y * Math.sin(a), 0.19 + x * Math.sin(a) + y * Math.cos(a), 0]; for (let i = 0; i < 9; i++) { const q = (i / 9) * Math.PI * 2; out.push(rot(-s * 0.012 + 0.048 * Math.cos(q), -0.142 + 0.048 * Math.sin(q))); } for (let i = 0; i < 6; i++) { out.push(rot(-0.021, 0.01 + i * 0.038)); if (i < 5) out.push(rot(0.017, 0.03 + i * 0.038)); } out.push(rot(0, -0.03), rot(-s * 0.005, -0.065)); out.push(rot(0.001, 0.228)); }
  return out;
};
const DOTS = dotsOf();
// points up, standing on its rings; ghost 0 solid .. 1 only dots; about 0.42 high
const Scissors: React.FC<{ at?: V3; s?: number; open?: number; ghost?: number; glow?: number; yaw?: number; roll?: number }> = ({ at = [0, 0, 0], s = 1, open = 0.24, ghost = 0, glow = 0, yaw = 0, roll = 0 }) => {
  if (s <= 0.02) return null;
  const a = 1 - smooth(ghost * 1.3), y = (o = 0): THREE.Material => (a > 0.97 ? gloss(KEEP, { emissive: "#FFB300", glow: r10(0.15 + 0.6 * glow + o) }) : fade(KEEP, a)), b = a > 0.97 ? metal("#B9C4D0", { rough: 0.25 }) : fade("#B9C4D0", a);
  return (
    <group position={at} rotation={[0, yaw, roll]} scale={s}>
      {a > 0.03 ? <group position={[0, 0.19, 0]}>{[-1, 1].map((q) => <group key={q} rotation={[0, 0, q * open]} position={[0, 0, q * 0.008]}><Puff name="md-blade" pts={BLADE} at={[0, 0, -0.008]} depth={0.006} bevel={0.005} mat={b} /><Seg a={[0, 0, 0]} b={[-q * 0.01, -0.09, 0]} r={0.017} mat={y()} /><mesh position={[-q * 0.012, -0.142, 0]} material={y()} castShadow><torusGeometry args={[0.048, 0.016, 14, 36]} /></mesh></group>)}<Ball at={[0, 0, 0.018]} r={[0.016, 0.016, 0.01]} mat={b} /></group> : null}
      {ghost > 0.4 ? <Swarm shadow={false} r={0.0125 * smooth((ghost - 0.4) / 0.5)} mat={clay("#6F6780", { rough: 0.6 })} pts={DOTS.map((p) => ({ p }))} /> : null}
    </group>
  );
};
const BUB: [number, number][] = [[-0.17, 0.05], [-0.17, 0.2], [-0.12, 0.26], [0.12, 0.26], [0.17, 0.2], [0.17, 0.09], [0.12, 0.04], [0.0, 0.035], [-0.08, -0.035], [-0.075, 0.035], [-0.13, 0.035]];
const Message: React.FC<{ at?: V3; s?: number; t: number; yaw?: number; roll?: number }> = ({ at = [0, 0, 0], s = 1, t, yaw = 0, roll = 0 }) => s <= 0.02 ? null : <group position={at} scale={s} rotation={[0, yaw, roll]}><Puff name="md-bub" pts={BUB} at={[0, 0.03, -0.035]} depth={0.03} bevel={0.022} smooth={false} mat={gloss(NEW, { emissive: NEW, glow: 0.25 })} />{[-1, 0, 1].map((i) => <Ball key={i} at={[i * 0.075, 0.18 + 0.02 * Math.sin(t * 7 - i), 0.046]} r={0.024} mat={clay("#FFFFFF")} shadow={false} />)}</group>;
type Kind = "sc" | "msg" | "cup" | "note" | "ball" | "key" | "apple" | "sock" | "bread" | "none";
export type Thing = { k: Kind; s?: number; ghost?: number; glow?: number; dx?: number; dy?: number; roll?: number };
const Idea: React.FC<{ q: Thing; t: number }> = ({ q, t }) => {
  const s = Math.min(1.1, q.s ?? 1);
  if (q.k === "none" || s <= 0.02) return null;
  if (q.k === "sc") return <Scissors s={s * 1.25} ghost={q.ghost} glow={q.glow} />;
  if (q.k === "msg") return <Message s={s} t={t} />;
  return (
    <group scale={s}>
      {q.k === "cup" ? <><Lathe at={[0, 0, 0]} name="md-cup" pts={[[0, 0], [0.06, 0], [0.085, 0.03], [0.09, 0.15], [0.078, 0.15], [0.07, 0.04], [0, 0.03]]} mat={gloss("#F6F1E7")} /><mesh position={[0, 0.13, 0]} material={clay("#5B3A26")}><cylinderGeometry args={[0.08, 0.08, 0.01, 30]} /></mesh><mesh position={[0.1, 0.085, 0]} material={gloss("#F6F1E7")}><torusGeometry args={[0.035, 0.011, 10, 24]} /></mesh></> : null}
      {q.k === "note" ? <><Ball at={[-0.05, 0.04, 0]} r={[0.05, 0.038, 0.03]} rot={[0, 0, 0.4]} mat={gloss("#2F6FB0")} /><Ball at={[0.09, 0.065, 0]} r={[0.05, 0.038, 0.03]} rot={[0, 0, 0.4]} mat={gloss("#2F6FB0")} /><Seg a={[-0.008, 0.05, 0]} b={[-0.008, 0.26, 0]} r={0.011} mat={gloss("#2F6FB0")} /><Seg a={[0.132, 0.075, 0]} b={[0.132, 0.29, 0]} r={0.011} mat={gloss("#2F6FB0")} /><Seg a={[-0.008, 0.26, 0]} b={[0.132, 0.29, 0]} r={0.02} mat={gloss("#2F6FB0")} /></> : null}
      {q.k === "ball" ? <><Ball at={[0, 0.1, 0]} r={0.1} mat={gloss("#E2703A")} /><mesh position={[0, 0.1, 0]} rotation={[0.4, 0.4, 0]} material={clay("#5A2C18")}><torusGeometry args={[0.1, 0.004, 8, 40]} /></mesh><mesh position={[0, 0.1, 0]} rotation={[1.4, 0.5, 0]} material={clay("#5A2C18")}><torusGeometry args={[0.1, 0.004, 8, 40]} /></mesh></> : null}
      {q.k === "key" ? <group rotation={[0, 0, 0.35]}><mesh position={[0, 0.22, 0]} material={metal("#8FA0B3")} castShadow><torusGeometry args={[0.045, 0.014, 12, 32]} /></mesh><Seg a={[0, 0.175, 0]} b={[0, 0.02, 0]} r={0.013} mat={metal("#8FA0B3")} />{[0.03, 0.065].map((y) => <RBox key={y} at={[0.03, y, 0]} size={[0.05, 0.018, 0.014]} r={0.004} mat={metal("#8FA0B3")} />)}</group> : null}
      {q.k === "apple" ? <><Ball at={[-0.025, 0.09, 0]} r={[0.075, 0.085, 0.085]} mat={gloss("#63A844")} /><Ball at={[0.025, 0.09, 0]} r={[0.075, 0.085, 0.085]} mat={gloss("#63A844")} /><Seg a={[0, 0.16, 0]} b={[0.015, 0.21, 0]} r={0.007} mat={clay("#6B4632")} /><Ball at={[0.045, 0.2, 0]} r={[0.035, 0.013, 0.02]} rot={[0, 0, 0.4]} mat={clay("#3E8A3A")} /></> : null}
      {q.k === "sock" ? <><Seg a={[-0.02, 0.26, 0]} b={[-0.02, 0.07, 0]} r={0.045} mat={clay("#3F7FB8", { rough: 0.95 })} /><Seg a={[-0.02, 0.055, 0]} b={[0.085, 0.045, 0]} r={0.044} mat={clay("#3F7FB8", { rough: 0.95 })} /><Seg a={[-0.02, 0.28, 0]} b={[-0.02, 0.25, 0]} r={0.05} mat={clay("#FFFFFF", { rough: 0.95 })} /></> : null}
      {q.k === "bread" ? <><RBox at={[0, 0.07, 0]} size={[0.26, 0.13, 0.13]} r={0.06} mat={clay("#C98544", { rough: 0.8 })} />{[-0.06, 0.0, 0.06].map((x) => <Seg key={x} a={[x - 0.015, 0.13, 0.03]} b={[x + 0.015, 0.13, -0.03]} r={0.009} mat={clay("#F1D3A1")} shadow={false} />)}</> : null}
    </group>
  );
};
const Shelf: React.FC<{ at: V3; w?: number; things: Thing[]; t: number; s?: number; yaw?: number; k?: number; links?: number }> = ({ at, w = 0.8, things, t, s = 1, yaw = 0, k = 1, links = 1 }) => {
  if (k <= 0.02) return null;
  const n = things.length, g = Math.min(0.26, (w - 0.1) / Math.max(1, n)), wood = clay("#C98F5E", { rough: 0.6 });
  return (
    <group position={[at[0], at[1] + 0.015 * Math.sin(t * 2.1), at[2]]} rotation={[0, yaw, 0]} scale={s * Math.min(1.08, k)}>
      <RBox at={[0, -0.022, 0]} size={[w, 0.044, 0.2]} r={0.014} mat={wood} />{[-1, 1].map((q) => <Ball key={q} at={[(q * w) / 2, -0.022, 0]} r={[0.022, 0.034, 0.11]} mat={clay("#B07848", { rough: 0.6 })} />)}
      {links ? [[0, -0.12, 0.034], [0.01, -0.2, 0.022]].map(([x, y, r], i) => <Ball key={i} at={[x, y, 0]} r={r} mat={clay("#FFFFFF", { rough: 0.6, emissive: "#FFFFFF", glow: 0.15 })} />) : null}
      {things.map((q, i) => <group key={i} position={[(i - (n - 1) / 2) * g + (q.dx ?? 0), q.dy ?? 0, 0]} rotation={[0, 0, q.roll ?? 0]}><Idea q={q} t={t} /></group>)}
    </group>
  );
};

// ================================================================ the door, a suspect with a face
type DoorFace = { look?: [number, number]; brow?: number; smile?: number; eyes?: number; sweat?: number };
const LeafFace: React.FC<DoorFace> = ({ look = [0, 0], brow = 0, smile = -0.2, eyes = 1, sweat = 0 }) => eyes <= 0.02 ? null : (
  <group position={[0.45, 1.5, 0.03]}>
    {[-1, 1].map((s) => <group key={s} position={[s * 0.13, 0, 0]}><Ball at={[0, 0, 0]} r={[0.085, 0.1 * eyes, 0.045]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[0.035 * look[0], 0.04 * look[1] * eyes, 0.034]} r={[0.036, 0.042 * eyes, 0.016]} mat={gloss("#241C33")} shadow={false} /><Seg a={[-0.07, 0.14 + 0.03 * brow - s * 0.02 * brow, 0.02]} b={[0.07, 0.14 + 0.03 * brow + s * 0.02 * brow, 0.02]} r={0.014} mat={clay("#3E2B7A")} shadow={false} /></group>)}
    <Tube name={`md-dm${Math.round(smile * 5)}`} pts={[[-0.09, -0.2 + 0.035 * Math.round(smile * 5) / 5, 0.012], [0, -0.2 - 0.035 * Math.round(smile * 5) / 5, 0.016], [0.09, -0.2 + 0.035 * Math.round(smile * 5) / 5, 0.012]]} r={0.013} mat={gloss("#3E2B7A")} shadow={false} />
    {sweat > 0 ? [0, 0.5].map((o) => { const u = frac(sweat + o); return <Ball key={o} at={[0.27 - o * 0.02, 0.18 - 0.35 * u, 0.02]} r={[0.018, 0.026, 0.014]} mat={fade("#7CC8F0", 1 - u, { rough: 0.1 })} shadow={false} />; }) : null}
  </group>
);
// the leaf hangs at its left edge (x 0), 0.9 wide, facing +z
const Leaf: React.FC<{ face?: DoorFace | null }> = ({ face = null }) => (
  <group>
    <RBox at={[0.45, 1.0, 0]} size={[0.9, 2.0, 0.05]} r={0.015} mat={clay(DOOR, { rough: 0.5, coat: 0.25 })} />{[[0.45, 0.48, 0.62, 0.72]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.022]} size={[w, h, 0.02]} r={0.008} mat={clay(DOORD, { rough: 0.5 })} />)}
    {face ? null : <RBox at={[0.45, 1.44, 0.022]} size={[0.62, 0.84, 0.02]} r={0.008} mat={clay(DOORD, { rough: 0.5 })} />}
    <Ball at={[0.81, 0.98, 0.06]} r={0.036} mat={metal("#E0B04A")} />{face ? <LeafFace {...face} /> : null}
  </group>
);
const frameGeo = () => build("md-frame", () => [{ g: BX(0.1, 2.1, 0.2, 0.012), c: DOORD, at: [-0.52, 1.05, 0] }, { g: BX(0.1, 2.1, 0.2, 0.012), c: DOORD, at: [0.52, 1.05, 0] }, { g: BX(1.14, 0.1, 0.2, 0.012), c: DOORD, at: [0, 2.12, 0] }, { g: BX(1.0, 0.02, 0.2), c: "#C9A97E", at: [0, 0.008, 0] }]);
// a door in its frame, facing +z; open 0..1 swings the leaf away from us
const Door: React.FC<{ at?: V3; yaw?: number; s?: number; open?: number; face?: DoorFace | null; children?: React.ReactNode }> = ({ at = [0, 0, 0], yaw = 0, s = 1, open = 0, face = null, children }) => s <= 0.02 ? null : <group position={at} rotation={[0, yaw, 0]} scale={s}><Built g={frameGeo()} /><group position={[-0.455, 0.02, 0]} rotation={[0, open * 1.5, 0]}><Leaf face={face} /></group>{children}</group>;

// ================================================================ the flat: a living room (x < 0), a kitchen (x > 0), the doorway between them at x 0
const LIV = "#C3D8C9", KIT = "#BDD6E6";
const flatGeo = () => build("md-flat", () => {
  const p: Part[] = [{ g: BX(6.3, 0.18, 11), c: "#A87C66", at: [0, -0.11, 3.8] }];
  for (let i = 0; i < 10; i++) p.push({ g: BX(0.288, 0.02, 10.9, 0.005), c: ["#D7B08A", "#CFA67E", "#DDB994"][i % 3], at: [-2.86 + 0.3 * i, -0.01, 3.8] });
  for (let i = 0; i < 10; i++) for (let j = 0; j < 37; j++) p.push({ g: BX(0.29, 0.02, 0.29), c: (i + j) % 2 ? "#F4F1EA" : "#A9C3CF", at: [0.18 + 0.3 * i, -0.01, -1.5 + 0.29 * j] });
  p.push({ g: BX(3.1, 2.72, 0.08), c: LIV, at: [-1.55, 1.36, -1.66] }, { g: BX(3.1, 2.72, 0.08), c: KIT, at: [1.55, 1.36, -1.66] }, { g: BX(0.12, 2.72, 2.9), c: LIV, at: [-3.08, 1.36, -0.2] }, { g: BX(0.12, 2.72, 2.9), c: KIT, at: [3.08, 1.36, -0.2] });
  p.push({ g: BX(0.12, 2.72, 1.14), c: "#EFE6D6", at: [0, 1.36, -1.05] }, { g: BX(0.12, 0.56, 1.1), c: "#EFE6D6", at: [0, 2.44, 0.02] }, { g: BX(2.98, 0.12, 0.03), c: "#FFFFFF", at: [-1.55, 0.06, -1.6] }, { g: BX(2.98, 0.12, 0.03), c: "#FFFFFF", at: [1.55, 0.06, -1.6] });
  // the living room: a sofa, two pictures, a rug, a plant
  p.push({ g: BX(1.7, 0.26, 0.72, 0.08), c: "#D9825F", at: [-1.75, 0.3, -1.15] }, { g: BX(1.7, 0.62, 0.22, 0.08), c: "#CB7552", at: [-1.75, 0.62, -1.46] }, { g: BX(0.2, 0.46, 0.76, 0.08), c: "#CB7552", at: [-2.68, 0.42, -1.13] }, { g: BX(0.2, 0.46, 0.76, 0.08), c: "#CB7552", at: [-0.82, 0.42, -1.13] }, { g: BX(1.6, 0.12, 0.62), c: "#8F5B42", at: [-1.75, 0.12, -1.13] });
  p.push({ g: BX(1.9, 0.016, 1.1, 0.006), c: "#EADFC8", at: [-1.75, 0.008, -0.1] }, { g: BX(1.7, 0.018, 0.9, 0.006), c: "#B9CFC0", at: [-1.75, 0.01, -0.1] });
  p.push({ g: BX(0.6, 0.46, 0.04, 0.01), c: "#FFFFFF", at: [-2.2, 1.72, -1.6] }, { g: BX(0.5, 0.36, 0.045), c: "#E9B98A", at: [-2.2, 1.72, -1.598] }, { g: SP(0.09), c: "#FFF3DC", at: [-2.08, 1.78, -1.58], s: [1, 1, 0.15] }, { g: BX(0.4, 0.54, 0.04, 0.01), c: "#FFFFFF", at: [-1.35, 1.76, -1.6] }, { g: BX(0.3, 0.44, 0.045), c: "#6E9CB8", at: [-1.35, 1.76, -1.598] });
  p.push({ g: CY(0.13, 0.24, 20, 0.16), c: "#B5654A", at: [-0.4, 0.12, -1.35] }); for (let i = 0; i < 9; i++) { const a = i * 0.7; p.push({ g: SP(0.1), c: i % 2 ? "#5E9A58" : "#74AE68", at: [-0.4 + 0.17 * Math.cos(a), 0.55 + 0.09 * i * 0.7, -1.35 + 0.13 * Math.sin(a)], s: [1, 1.5, 0.6], rot: [0, a, 0.5 * Math.cos(a)] }); } p.push({ g: CY(0.018, 0.7, 8), c: "#6B4632", at: [-0.4, 0.5, -1.35] });
  // the kitchen: cupboards, a stove, tiles, a fridge
  p.push({ g: BX(1.42, 0.8, 0.56, 0.015), c: "#F4EFE4", at: [1.7, 0.44, -1.33] }, { g: BX(1.46, 0.05, 0.6, 0.012), c: "#B98A62", at: [1.7, 0.86, -1.32] }, { g: BX(1.42, 0.62, 0.02), c: "#EAF4F8", at: [1.7, 1.2, -1.61] }, { g: BX(1.42, 0.5, 0.3, 0.015), c: "#F4EFE4", at: [1.7, 1.86, -1.47] });
  for (let i = 0; i < 7; i++) p.push({ g: BX(0.006, 0.62, 0.024), c: "#C9DEE7", at: [1.1 + 0.2 * i, 1.2, -1.608] }); for (let i = 0; i < 3; i++) p.push({ g: BX(1.42, 0.006, 0.024), c: "#C9DEE7", at: [1.7, 1.04 + 0.2 * i, -1.608] });
  for (let i = 0; i < 3; i++) { const x = 1.23 + 0.47 * i; p.push({ g: BX(0.43, 0.2, 0.02, 0.008), c: "#E6DECF", at: [x, 0.7, -1.045] }, { g: BX(0.43, 0.48, 0.02, 0.008), c: "#E6DECF", at: [x, 0.33, -1.045] }, { g: SP(0.02), c: "#9AA5B1", at: [x, 0.7, -1.025] }, { g: SP(0.02), c: "#9AA5B1", at: [x + 0.16, 0.5, -1.025] }, { g: BX(0.43, 0.44, 0.02, 0.008), c: "#E6DECF", at: [x, 1.86, -1.315] }, { g: SP(0.018), c: "#9AA5B1", at: [x + 0.16, 1.7, -1.3] }); }
  p.push({ g: BX(0.44, 0.02, 0.44, 0.008), c: "#3B3642", at: [2.17, 0.89, -1.32] }, { g: CY(0.09, 0.016, 24), c: "#5A5361", at: [2.08, 0.905, -1.24] }, { g: CY(0.09, 0.016, 24), c: "#5A5361", at: [2.28, 0.905, -1.42] });
  p.push({ g: BX(0.58, 1.72, 0.6, 0.05), c: "#E9EEF1", at: [2.72, 0.88, -1.3] }, { g: BX(0.59, 0.012, 0.61), c: "#B4BEC7", at: [2.72, 1.2, -1.295] }, { g: CY(0.014, 0.3, 10), c: "#9AA5B1", at: [2.5, 1.4, -0.985] }, { g: CY(0.014, 0.4, 10), c: "#9AA5B1", at: [2.5, 0.9, -0.985] });
  return p;
});
const Jazzve: React.FC<{ at: V3; t: number }> = ({ at, t }) => <group position={at}><Lathe at={[0, 0, 0]} name="md-jazz" pts={[[0, 0], [0.07, 0], [0.08, 0.02], [0.06, 0.08], [0.045, 0.11], [0.06, 0.14], [0.052, 0.14], [0, 0.12]]} mat={metal("#C27A44", { rough: 0.3 })} /><Seg a={[0.05, 0.12, 0]} b={[0.24, 0.17, 0.03]} r={0.011} mat={clay("#4A3428")} /><Soft color="#FFFFFF" pts={vapour(t, 7, "jz", [0, 0.17, 0], [0.05, 0.02, 0.05], 0.4, 0.05, 0.5)} /></group>;
const Parcel: React.FC<{ at: V3; t?: number }> = ({ at }) => <group position={at}><RBox at={[0, 0.1, 0]} size={[0.34, 0.2, 0.26]} r={0.015} mat={clay("#7FA7C9", { rough: 0.7 })} /><RBox at={[0, 0.1, 0]} size={[0.045, 0.207, 0.267]} r={0.006} mat={clay("#FFFFFF")} /><RBox at={[0, 0.1, 0]} size={[0.347, 0.207, 0.045]} r={0.006} mat={clay("#FFFFFF")} /><Tube name="md-rib" pts={[[0, 0.21, 0], [0.06, 0.26, 0.04], [0.16, 0.24, 0.1], [0.22, 0.12, 0.16], [0.3, 0.02, 0.2], [0.42, 0.008, 0.16], [0.5, 0.008, 0.24]]} r={0.011} mat={clay("#FFFFFF")} /></group>;
type FlatP = { t: number; face?: DoorFace | null; open?: number; parcel?: boolean; children?: React.ReactNode };
const Flat: React.FC<FlatP> = ({ t, face = null, open = 1, parcel = true, children }) => (
  <>
    <Built g={flatGeo()} /><RBox at={[0, 2.79, -0.2]} size={[6.3, 0.14, 3.0]} r={0.01} mat={clay("#F8EAD6", { rough: 0.95, emissive: "#F3E3D0", glow: 0.42 })} shadow={false} />
    {/* the doorway: its frame crosses the way, the leaf stands open in the kitchen */}
    <group rotation={[0, Math.PI / 2, 0]}><Built g={frameGeo()} /></group>
    <group position={[0.06, 0.01, -0.47]} rotation={[0, (-Math.PI / 2) * (1 - open), 0]}><Leaf face={face} /></group>
    {parcel ? <><RBox at={[-1.75, 0.3, 0.02]} size={[0.86, 0.045, 0.44]} r={0.015} mat={clay("#B07848", { rough: 0.6 })} />{[-0.36, 0.36].map((x) => <RBox key={x} at={[-1.75 + x, 0.15, 0.02]} size={[0.05, 0.28, 0.36]} r={0.01} mat={clay("#8F5B42")} />)}<Parcel at={[-1.82, 0.325, 0.02]} /></> : null}
    <Jazzve at={[2.08, 0.915, -1.24]} t={t} />
    <group position={[-2.72, 0, -0.5]}><Seg a={[0, 0.02, 0]} b={[0, 1.5, 0]} r={0.016} mat={metal()} /><mesh position={[0, 1.58, 0]} material={clay("#FFE7B8", { emissive: "#FFD27A", glow: 0.5, side: THREE.DoubleSide })}><cylinderGeometry args={[0.12, 0.22, 0.26, 36, 1, true]} /></mesh><Ball at={[0, 0.02, 0]} r={[0.15, 0.025, 0.15]} mat={metal()} /></group>
    {children}
  </>
);
const Home: React.FC<StudioProps> = (p) => <Studio floor={false} bg="#F3E3D0" light={2.35} ambient={0.92} shade={0.72} keyDir={[-2.0, 3.6, 6.2]} at={[0, 1.0, -0.2]} area={3.4} {...p} />;
const Phone: React.FC<{ at: V3; rot?: V3; on?: number }> = ({ at, rot, on = 0 }) => <group position={at} rotation={rot}><RBox at={[0, 0, 0]} size={[0.085, 0.165, 0.014]} r={0.007} mat={gloss("#2B2A3A")} /><RBox at={[0, 0, 0.007]} size={[0.073, 0.148, 0.004]} r={0.002} mat={clay(hexMix("#4B5570", "#FFB6CE", on), { emissive: hexMix("#22304A", NEW, on), glow: r10(0.7 * on) })} shadow={false} /></group>;
// something in a hand of a posed person (their own frame)
const palmOf = (pose: ToyPose, i: 0 | 1): V3 => wrists(pose, [0, 0, 0], 0)[i].c;

// ================================================================ hook
const FROZEN: ToyPose = { lean: 0.03, hip: -0.02, feet: [{ p: [-0.09, 0, 0.0] }, { p: [0.09, 0.075, 0.2], pitch: -0.35 }], arms: [{ to: [-0.3, 0.98, 0.2], pole: [-1, -0.2, -0.6] }, { to: [0.31, 0.98, 0.16], pole: [1, -0.2, -0.6] }], head: { yaw: -0.45, pitch: -0.1 } };
const LADY: ToyLook = { top: "#FFFFFF", legs: "#4A5578", hair: "#6B3A2E", style: "bun", logo: false };
const HX = 1.3;
const Hook: React.FC<ShotP> = ({ t, T }) => {
  // the thumbnail is the freeze; then he is back in the living room and walks in again
  const back = smooth((t - 0.1) / 0.22), x = t < 0.34 ? lerp(HX, -0.42, back) : lerp(-0.42, HX, clamp01((t - 0.34) / (T.freeze + 0.28 - 0.34))), fz = t < 0.12 || t > T.freeze + 0.24, w = walk((x + 0.42) / 0.86);
  const jolt = bump(t, T.freeze + 0.24, 0.3), think = smooth((t - T.what - 0.1) / 0.4), q = t < 0.12 ? 1 : pop(t, T.what - 0.05), ghost = t < 0.2 ? 1 : lerp(0, 1, smooth((t - T.freeze + 0.55) / 0.5));
  const pose: ToyPose = fz ? { ...FROZEN, hip: -0.02 - 0.03 * jolt, lean: 0.03 + 0.07 * jolt, arms: [FROZEN.arms![0], { to: mix3([0.31, 0.98, 0.16], [0.2, 1.62, 0.12], t < 0.12 ? 1 : think), pole: [1, 0.2, -0.2] }], face: { smile: -0.25, brow: 0.8, worry: 0.35 } } : { ...w, lean: 0.05, head: { yaw: -0.3 }, face: { smile: 0.6 } };
  const cam = shotAt(t, [{ at: 0, c: [0.88, 1.8, 0], h: 2.2, yaw: 0.2, pitch: 0.05 }, { at: 0.4, dur: 1.6, c: [0.86, 1.7, 0], h: 2.35, yaw: 0.12 }, { at: T.what - 0.2, dur: 1.2, c: [1.2, 1.94, 0], h: 1.9, yaw: 0.04 }, { at: T.psy - 0.25, dur: 0.9, c: [0.36, 1.5, 0], h: 2.45, yaw: 0.2, pitch: 0.05 }]);
  const sus = smooth((t - T.susp + 0.35) / 0.4), pk = smooth((t - T.psy - 0.05) / 0.5), sw = Math.sin((t - T.susp) * 3.4);
  const pp: ToyPose = { lean: 0.22, twist: 0.1, arms: [{ to: [-0.2, 1.0, 0.24], pole: [-1, -0.5, 0] }, { to: [0.1 + 0.05 * sw, 1.34, 0.46], pole: [1, -0.8, 0] }], head: { yaw: 0.05 }, face: { smile: 0.2, brow: 0.7 } }, h = palmOf(pp, 1);
  return (
    <>
      <Home view={cam}>
        <Flat t={t} open={0.96 + 0.05 * Math.sin(t * 1.4)} face={sus > 0.02 ? { eyes: sus, look: [0.9 * Math.sin((t - T.susp) * 4.2), -0.1], brow: 0.8, smile: -0.4, sweat: t * 0.9 } : null}>
          <Man at={[x, 0, 0.16]} yaw={Math.PI / 2 - (fz ? 0.5 : 0)} pose={pose} eyes={{ yaw: fz ? -0.25 + 0.3 * think * Math.sin(t * 2.6) : 0, pitch: fz ? 0.25 : 0, open: fz ? 1.05 : 0.95 }} hands={fz ? [{ i: 0, dir: [-0.3, -0.2, 1], up: [-0.4, 1, 0], pose: "open" }, { i: 1, dir: [-0.5, 0.8, -0.1], up: [0.8, 0.3, 0.4], pose: "open" }] : undefined} />
          <Shelf at={[x, 2.14, 0.16]} t={t} w={0.62} things={[{ k: "sc", ghost }]} />
          <QMark at={[x + 0.46, 2.2, 0.2]} s={0.32 * q} roll={-0.12 + 0.06 * Math.sin(t * 3)} />
          {pk > 0.02 ? <Man at={[lerp(-1.6, -0.52, pk), 0, 0.74]} yaw={1.62} look={LADY} pose={{ ...pp, ...(pk < 0.98 ? { feet: walk(pk * 1.4).feet } : {}) }} eyes={{ yaw: 0.2, pitch: 0.02 }} onHead={<Glasses />} onTorso={<CoatFront shirt="#8FB7A6" />} hands={[{ i: 1, dir: [-0.6, 0.5, 0.6], up: [0.3, 0.2, 1], pose: "fist" }]}>
            <CoatSkirt /><group position={[h[0] - 0.02, h[1] + 0.05, h[2] + 0.06]} rotation={[0, -1.05, 0]}><Seg a={[0, -0.12, 0]} b={[0, 0.06, 0]} r={0.017} mat={clay("#4A3428")} /><mesh position={[0, 0.17, 0]} material={metal("#C9CED6")} castShadow><torusGeometry args={[0.115, 0.015, 14, 44]} /></mesh><mesh position={[0, 0.17, 0]} material={clay("#D8F0FA", { opacity: 0.35, rough: 0.03, coat: 1, env: 1.6, side: THREE.DoubleSide })}><circleGeometry args={[0.11, 40]} /></mesh></group>
          </Man> : null}
        </Flat>
      </Home>
    </>
  );
};

// ================================================================ walk: the errand
const Errand: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.up) / 0.7), t0 = T.up + 0.75, t1 = T.there + 0.35, u = clamp01((t - t0) / (t1 - t0)), X0 = -1.75, X1 = 1.12, x = lerp(X0, X1, u), going = u > 0 && u < 1, z = lerp(lerp(-1.1, -0.72, up), 0.14, smooth(u * 2.6));
  const look = smooth((t - T.phone + 0.1) / 0.35) * (1 - smooth((t - T.there - 0.2) / 0.3)), ring = during(t, T.ping - 0.1, T.ping + 0.8, 0.1), arrived = smooth((t - t1) / 0.3), shrug = smooth((t - T.head + 0.1) / 0.4);
  const hop = clamp01((t - T.ping - 0.05) / 0.55), ghost = smooth((t - T.ping - 0.75) / 1.1), W = walk((x - X0) / 0.88), tug = Math.sin(t * 6) * (1 - up);
  const sitP: ToyPose = { hip: lerp(-0.36, 0, up), lean: lerp(0.18, 0, up) + 0.15 * Math.sin(Math.PI * up), feet: [{ p: [-0.1, 0, lerp(0.38, 0, up)] }, { p: [0.1, 0, lerp(0.38, 0, up)] }], arms: [{ to: mix3([-0.17 - 0.03 * tug, 0.74, 0.42], [-0.24, 0.8, 0.1], up), pole: [-1, -0.4, -0.2] }, { to: mix3([0.17 + 0.03 * tug, 0.74, 0.42], [0.24, 0.8, 0.1], up), pole: [1, -0.4, -0.2] }], head: { pitch: 0.3 * (1 - up), yaw: 0 }, face: { smile: t > T.need ? 0.5 : -0.15, brow: t > T.need ? 0.7 : -0.1 } };
  const wp: ToyPose = { ...W, lean: 0.05, arms: [W.arms[0], look > 0.05 ? { to: mix3([0.24, 0.85, 0.16], [0.09, 1.2, 0.36], look), pole: [1, -0.7, 0] } : W.arms[1]], head: { pitch: 0.28 * look, yaw: -0.12 }, face: { smile: 0.6, brow: 0.3 * look } };
  const hands: ToyPose["arms"] = [{ to: mix3([-0.26, 0.82, 0.12], [-0.36, 1.02, 0.24], shrug), pole: [-1, -0.7, -0.3] }, { to: mix3([0.24, 0.85, 0.16], [0.36, 1.02, 0.24], shrug), pole: [1, -0.7, -0.3] }];
  const ep: ToyPose = { arms: hands, head: { yaw: -0.3, pitch: -0.06, roll: 0.1 * shrug }, side: 0.02, face: { smile: -0.35, brow: 0.8, worry: 0.5 } };
  const pose = u <= 0 ? sitP : going ? wp : ep, yaw = u <= 0 ? lerp(0, 1.2, smooth((t - T.up - 0.35) / 0.4)) : Math.PI / 2 - (going ? 0.1 * (1 - look) : lerp(0.1, 0.75, arrived)), top = 2.14 + (pose.hip ?? 0);
  const ph = palmOf(pose, 1), c = Math.cos(yaw), s = Math.sin(yaw), pw: V3 = [x + ph[0] * c + ph[2] * s, ph[1] + 0.12, z - ph[0] * s + ph[2] * c], land: V3 = [x + 0.2, top, z], mp: V3 = [lerp(pw[0], land[0], hop), lerp(pw[1], land[1], hop) + 0.28 * Math.sin(Math.PI * hop), lerp(pw[2], land[2] + 0.05, hop)];
  const cam = shotAt(t, [{ at: 0, c: [-1.6, 1.16, -0.5], h: 2.3, yaw: 0.24, pitch: 0.1 }, { at: T.walk.start, dur: 2.4, c: [-1.6, 1.22, -0.5], h: 2.05, yaw: 0.06 }, { at: T.up, dur: 1.1, c: [-1.35, 1.36, -0.2], h: 2.5, yaw: 0.08, pitch: 0.06 }, { at: T.go, dur: 3.6, c: [0.55, 1.38, 0], h: 2.4, yaw: 0.16 }, { at: T.there + 0.1, dur: 1.4, c: [1.05, 1.48, 0], h: 2.02, yaw: 0.02 }]);
  return (
    <Home view={cam}>
      <Flat t={t}>
        <Man at={[x, 0, z]} yaw={yaw} pose={pose} eyes={u <= 0 ? { pitch: t > T.need - 0.15 ? 0.35 : -0.35, yaw: 0 } : going ? { pitch: -0.42 * look, yaw: -0.1 } : { pitch: 0.3, yaw: 0.35 * Math.sin(t * 3) }}
          hands={u <= 0 ? [{ i: 0, dir: [0.5, -0.3, 0.8], up: [-0.3, 1, 0.2], pose: up > 0.5 ? "open" : "fist" }, { i: 1, dir: [-0.5, -0.3, 0.8], up: [0.3, 1, 0.2], pose: up > 0.5 ? "open" : "fist" }] : going ? (look > 0.3 ? [{ i: 1, dir: [-0.3, 0.6, 0.6], up: [0.4, -0.4, 0.8], pose: "open" }] : undefined) : [{ i: 0, dir: [-0.7, 0.2, 0.7], up: [0.1, -1, 0.1], pose: "open" }, { i: 1, dir: [0.7, 0.2, 0.7], up: [-0.1, -1, 0.1], pose: "open" }]}>
          {going && look > 0.3 ? <Phone at={[ph[0] - 0.03, ph[1] + 0.12 + 0.006 * ring * Math.sin(t * 70), ph[2] + 0.04]} rot={[-0.5, 0.15, 0]} on={ring > 0.1 || hop > 0 ? 1 : 0} /> : null}
        </Man>
        <Shelf at={[x, top, z]} t={t} w={0.78} k={pop(t, T.need - 0.45)} things={[{ k: "sc", s: pop(t, T.need - 0.1), glow: bump(t, T.need, 0.8), ghost, dx: -0.02 }, { k: hop >= 1 ? "msg" : "none", s: 1 + 0.12 * bump(t, T.ping + 0.6, 0.3) }]} />
        {hop > 0 && hop < 1 ? <Message at={mp} s={lerp(0.35, 1, hop)} t={t} /> : null}
        <QMark at={[x - 0.52, top + 0.08, z]} s={0.26 * pop(t, T.gone - 0.3)} roll={0.05 * Math.sin(t * 3)} />
      </Flat>
    </Home>
  );
};

// ================================================================ shelf: the short-term memory
const NIGHTB = "#4B4468";
const cover = () => canvasMat("md-cover", 600, 820, (g) => { g.fillStyle = "#2E9C8E"; g.fillRect(0, 0, 600, 820); g.fillStyle = "#FFF7EE"; g.textAlign = "center"; g.font = "850 54px NotoArm"; g.fillText("Դին Բըրնեթ", 300, 120); g.fillStyle = "#FFD43B"; g.font = "900 104px NotoArm"; g.fillText("Ապուշ", 300, 560); g.fillText("ուղեղը", 300, 680); });
const Accused: React.FC<ShotP> = ({ t, T }) => {
  const on = smooth((t - T.guilty + 0.15) / 0.3), look = Math.sin((t - T.guilty) * 2.4), bk = pop(t, T.shelf.start + 0.05), guilt = smooth((t - T.guilty) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [-0.2, 0.98, 0], h: 2.35, yaw: 0.3, pitch: 0.06 }, { at: T.shelf.start, dur: 2.2, c: [-0.05, 0.98, 0], h: 2.2, yaw: 0.14 }, { at: T.guilty - 0.2, dur: 2.4, c: [0.3, 1.0, 0], h: 1.75, yaw: -0.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2} floor={false} bg={NIGHTB} light={1.7} ambient={0.75} shade={0.8} keyDir={[-1.6, 5, 5]}>
        <RBox at={[0, 2, -1.1]} size={[12, 6, 0.1]} r={0.02} mat={clay(NIGHTB, { rough: 0.95 })} /><RBox at={[0, -0.05, 6]} size={[12, 0.1, 16]} r={0.02} mat={clay("#3C3658", { rough: 0.8 })} />
        {/* a big shelf on two brackets, the mascot on it: short-term memory */}
        <RBox at={[0, 0.5, 0]} size={[2.1, 0.09, 0.56]} r={0.03} mat={clay("#C98F5E", { rough: 0.6 })} />{[-0.8, 0.8].map((x) => <Seg key={x} a={[x, 0.46, 0.05]} b={[x, 0.05, -0.75]} r={0.03} mat={clay("#B07848")} />)}
        <group position={[-0.62, 0.55, -0.02]} rotation={[0, 0.3, 0]} scale={bk}><RBox at={[0, 0.42, 0]} size={[0.6, 0.82, 0.12]} r={0.015} mat={clay("#237C70", { rough: 0.6 })} /><mesh position={[0, 0.42, 0.0625]} material={cover()} receiveShadow><planeGeometry args={[0.575, 0.79]} /></mesh><RBox at={[0.01, 0.42, 0]} size={[0.6, 0.79, 0.1]} r={0.004} mat={clay("#FFF8EA")} /></group>
        <BrainToy at={[0.5, 0.545, 0.02]} yaw={-0.1 + 0.12 * look * guilt} pose={{ arms: [[lerp(-0.5, -0.46, guilt), lerp(-0.12, 0.24, guilt), 0.16], [lerp(0.5, 0.46, guilt), lerp(-0.12, 0.24, guilt), 0.16]], face: { eyes: 1, look: [0.9 * look * guilt, 0], smile: lerp(0.7, -0.35, guilt), brow: 0.8 * guilt, worry: 0.8 * guilt }, hop: 0.05 * bump(t, T.guilty, 0.3) }} />
        <group position={[0.5, 0.55, 0.02]}><Cone at={[0, 0, 0]} r={0.62} h={1.75} k={on} dark /></group>
        {on > 0.5 ? [0, 0.5].map((o) => { const u = frac(t * 0.8 + o); return <Ball key={o} at={[0.86, 1.34 - 0.24 * u + o * 0.1, 0.2]} r={[0.02, 0.03, 0.02]} mat={fade("#8FD3F7", 1 - u, { rough: 0.1 })} shadow={false} />; }) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.stm - 0.1)} size={54} bg="#FFD43B">կարճաժամկետ հիշողություն</Tag>
    </>
  );
};
const SITTER = (o: ToyPose = {}): ToyPose => ({ hip: -0.335, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }], arms: [{ to: [-0.14, 0.62, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.14, 0.62, 0.3], pole: [1, -0.4, -0.3] }], ...o });
const plain = (c: string, f = "#D9C3A0", z = -0.9) => <><RBox at={[0, 2, z - 0.05]} size={[14, 7, 0.1]} r={0.02} mat={clay(c, { rough: 0.95 })} /><RBox at={[0, -0.05, 2.5 + z]} size={[14, 0.1, 5]} r={0.02} mat={clay(f, { rough: 0.85 })} /></>;
// what he thinks of right now appears on the shelf; when it is full, the next ones find no room
const Now: React.FC<ShotP> = ({ t, T }) => {
  const at = [T.in1 + 0.05, T.about - 0.1, T.now - 0.1, T.now + 0.65], ks: Kind[] = ["cup", "note", "apple", "ball"], n = at.filter((a) => t > a - 0.02).length, cur = Math.max(0, n - 1), full = t > T.few - 0.4;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.36, 0], h: 2.4, yaw: -0.2, pitch: 0.06 }, { at: T.in1, dur: 2.8, c: [0, 1.45, 0], h: 2.1, yaw: 0.06 }, { at: T.few - 0.4, dur: 1.4, c: [0, 1.66, 0], h: 1.7, yaw: 0.1 }]);
  const extra: [Kind, number, number][] = [["key", T.few - 0.35, 1], ["sock", T.few + 0.35, -1], ["bread", T.few + 1.0, 1]];
  return (
    <Studio view={cam} at={[0, 1.1, 0]} area={2.2} floor={false} bg="#BFD6DD" light={2.4} ambient={0.92} shade={0.75} keyDir={[-2.4, 4.6, 5]}>
      {plain("#BFD6DD")}
      <Chair at={[0, 0, -0.02]} color="#7E93A8" />
      <Man pose={SITTER({ arms: [{ to: [-0.13, 0.62, 0.32], pole: [-1, -0.4, -0.3] }, { to: full ? [0.13, 0.62, 0.32] : [0.06, 1.15, 0.2], pole: [1, -0.6, 0] }], head: { pitch: -0.12, yaw: full ? 0 : 0.1 * Math.sin(t) }, face: { smile: full ? -0.2 : 0.7, brow: full ? 0.7 : 0.4, worry: full ? 0.4 : 0 } })} eyes={{ pitch: 0.4, yaw: full ? 0.4 * Math.sin(t * 4.5) : -0.35 + 0.24 * cur }} hands={full ? undefined : [{ i: 1, dir: [-0.35, 0.9, 0.1], up: [0.3, 0.1, 1], pose: "fist" }]} />
      <Shelf at={[0, 1.98, 0.04]} t={t} w={0.98} things={ks.map((k, i) => ({ k, s: pop(t, at[i]), glow: 0 }))} />
      {extra.map(([k, a, s]) => { const u = (t - a) / 0.95; if (u <= 0 || u >= 1) return null; const e = Math.min(1, u / 0.35), f = clamp01((u - 0.35) / 0.65); return <group key={k} position={[s * (0.2 + 0.62 * f), 2.5 - 0.16 * e + 0.22 * f - 1.5 * f * f, 0.12]} rotation={[0, 0, -s * 2.4 * f]} scale={Math.min(1, u * 6)}><Idea q={{ k }} t={t} /></group>; })}
    </Studio>
  );
};
// three young people of an experiment with 3, 4 and 5 things in mind
const YOUNG: ToyLook[] = [{ top: "#5F8FC2", hair: "#2C2430", style: "short", logo: false }, { top: "#8FAF6A", hair: "#8A5A35", style: "bob", logo: false, skin: "#EDB98F" }, { top: "#D98A4F", hair: "#3B2A20", style: "bun", logo: false, skin: "#C98F66" }];
const SETS: Kind[][] = [["key", "apple", "note"], ["cup", "sock", "ball", "bread"], ["note", "bread", "key", "cup", "apple"]];
const Trio: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.5, 0], h: 3.0, yaw: -0.2, pitch: 0.05 }, { at: T.exp, dur: 4.6, c: [0, 1.52, 0], h: 2.8, yaw: 0.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.6} floor={false} bg="#CFDDD2" light={2.4} ambient={0.92} shade={0.75} keyDir={[-2.4, 4.6, 5]}>
        {plain("#CFDDD2")}
        {[-1.08, 0, 1.08].map((x, i) => { const a = T.exp + 0.25 + 0.45 * i; return (
          <group key={i} position={[x, 0, 0]}>
            <Chair at={[0, 0, -0.02]} color="#9AA7B5" /><Man look={YOUNG[i]} pose={SITTER({ head: { pitch: -0.08, yaw: -0.12 * (i - 1) }, face: { smile: 0.5 + 0.2 * i, brow: 0.4 } })} eyes={{ pitch: 0.36, yaw: 0.25 * Math.sin(t * 2 + i * 2) }} />
            <Shelf at={[0, 1.98, 0.02]} t={t + i} w={[0.7, 0.86, 1.02][i]} k={pop(t, a - 0.25)} s={0.94} things={SETS[i].map((k, j) => ({ k, s: 0.86 * pop(t, a + 0.16 * j) }))} />
          </group>
        ); })}
      </Studio>
      {[-1.08, 0, 1.08].map((x, i) => <Tag key={i} p={[x, 2.58, 0.02]} view={cam} on={pop(t, T.hold - 0.1 + 0.42 * i)} size={60} bg="#FFD43B">{i + 3}</Tag>)}
      <Tag x={540} y={236} on={pop(t, T.exp + 0.1)} size={54}>միաժամանակ՝ մոտ 3-5 բան</Tag>
    </>
  );
};
// a list written in cappuccino foam: seen for a moment, then gone
const LIST = ["մկրատ", "հաց", "կաթ"];
const foam = (k: number) => { const q = Math.round(clamp01(k) * 12) / 12; return canvasMat(`md-foam${q}`, 800, 800, (g) => {
  g.clearRect(0, 0, 800, 800); g.save(); g.filter = q > 0 ? `blur(${(q * 26).toFixed(1)}px)` : "none"; g.globalAlpha = 1 - q; g.fillStyle = "#6B3F22"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "850 132px NotoArm"; LIST.forEach((s, i) => g.fillText(s, 400 + q * 40 * Math.sin(i * 2.2), 235 + i * 165 + q * 30, 600)); g.restore();
}); };
const Cappuccino: React.FC<ShotP> = ({ t, T }) => {
  const melt = clamp01((t - T.then + 0.75) / 1.1), stir = t * 1.2, show = ramp(t, T.comp + 0.45, 0.6);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.3, 0], h: 1.9, yaw: 0.35, pitch: 0.7 }, { at: T.comp, dur: 1.9, c: [0, 0.36, 0.02], h: 1.5, yaw: 0.12, pitch: 0.95 }, { at: T.written, dur: 3.4, c: [0, 0.38, 0.02], h: 1.28, yaw: -0.04, pitch: 1.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.2, 0]} area={1.6} floor={false} bg="#8FB3BE" light={2.3} ambient={0.88} shade={0.8} keyDir={[-2.2, 5, 2.4]}>
        <RBox at={[0, -0.06, 5]} size={[8, 0.1, 18]} r={0.02} mat={clay("#8FB3BE", { rough: 0.9 })} />
        <Lathe at={[0, 0, 0]} name="md-sauc" pts={[[0, 0.01], [0.3, 0.01], [0.55, 0.05], [0.74, 0.1], [0.75, 0.115], [0.55, 0.075], [0.3, 0.035], [0, 0.03]]} mat={gloss("#FFFFFF")} />
        <Lathe at={[0, 0.03, 0]} name="md-bigcup" pts={[[0, 0], [0.25, 0], [0.3, 0.03], [0.42, 0.16], [0.5, 0.36], [0.505, 0.38], [0.485, 0.38], [0.4, 0.18], [0.25, 0.05], [0, 0.04]]} mat={gloss("#FFFFFF")} />
        <mesh position={[0.56, 0.26, 0.06]} rotation={[0, 0.1, 0]} material={gloss("#FFFFFF")} castShadow><torusGeometry args={[0.1, 0.03, 14, 36]} /></mesh>
        <mesh position={[0, 0.355, 0]} material={clay("#A9693A", { rough: 0.55 })} receiveShadow><cylinderGeometry args={[0.482, 0.47, 0.03, 60]} /></mesh>
        <Ball at={[0, 0.366, 0]} r={[0.445, 0.02, 0.445]} mat={clay("#F6E5CB", { rough: 0.75 })} />
        <Swarm shadow={false} mat={clay("#FBF0DD", { rough: 0.6 })} pts={Array.from({ length: 60 }, (_, i) => { const a = i * 2.4 + 0.05 * stir + melt * 1.2, r = 0.36 + 0.09 * random(`fo${i}`); return { p: [Math.cos(a) * r, 0.374 - 0.05 * (r - 0.36), Math.sin(a) * r] as V3, r: 0.008 + 0.014 * random(`fp${i}`) }; })} />
        {show > 0.02 && melt < 1 ? <mesh position={[0, 0.3885, 0]} rotation={[-Math.PI / 2, 0, melt * 0.5]} scale={0.8 * (0.9 + 0.1 * show)} material={foam(Math.max(melt, 1 - show))}><planeGeometry args={[1, 1]} /></mesh> : null}
        <Soft color="#FFFFFF" pts={vapour(t, 8, "cp", [0, 0.45, -0.3], [0.5, 0.05, 0.2], 0.6, 0.12, 0.5)} />
        <group position={[-0.72, 0.09, 0.28]} rotation={[0, 0.5, 0]}><Ball at={[0, 0, 0.16]} r={[0.05, 0.016, 0.08]} mat={metal()} /><Seg a={[0, 0.005, 0.08]} b={[0, 0.02, -0.3]} r={0.013} mat={metal()} /></group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.comp + 0.1)} size={48}>համեմատությունը՝ գրքից</Tag>
    </>
  );
};
const PushedOut: React.FC<ShotP> = ({ t, T }) => {
  const arr = clamp01((t - T.ring + 0.35) / 0.7), a = smooth(arr), g = smooth((t - T.brought + 0.35) / 1.0), look = smooth((t - T.ring + 0.1) / 0.3), rg = during(t, T.maybe + 0.3, T.ring, 0.1);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.25, yaw: 0.22, pitch: 0.06 }, { at: T.maybe, dur: 3.6, c: [0, 1.0, 0], h: 1.95, yaw: -0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2} floor={false} bg="#BFD6DD" light={2.35} ambient={0.9} shade={0.75} keyDir={[-2.4, 4.6, 5]}>
        {plain("#BFD6DD")}
        <RBox at={[0, 0.5, 0]} size={[2.1, 0.09, 0.56]} r={0.03} mat={clay("#C98F5E", { rough: 0.6 })} />{[-0.8, 0.8].map((x) => <Seg key={x} a={[x, 0.46, 0.05]} b={[x, 0.05, -0.75]} r={0.03} mat={clay("#B07848")} />)}
        <Scissors at={[-0.68, 0.55, 0.05]} s={1.75} ghost={g} glow={0.4 * (1 - look)} yaw={0.15} open={0.24 + 0.08 * Math.sin(t * 5) * (1 - look)} />
        <BrainToy at={[0.02, 0.545, 0]} yaw={lerp(-0.45, 0.5, look)} scale={0.92} pose={{ arms: [mix3([-0.6, 0.02, 0.16], [-0.5, -0.12, 0.12], look), mix3([0.5, -0.12, 0.12], [0.52, 0.3, 0.2], look)], face: { smile: 0.8, look: [lerp(-0.8, 0.8, look), 0.1], brow: 0.5, open: 0.4 * bump(t, T.ring, 0.6) } }} />
        <Message at={[lerp(1.7, 0.76, a), 0.6 + 0.75 * (1 - a) + 0.3 * Math.sin(Math.PI * arr), 0.06]} s={1.7 * (0.5 + 0.5 * a) * (t > T.maybe + 0.25 ? 1 : 0) * (1 + 0.05 * rg * Math.sin(t * 40))} t={t} yaw={-0.15} roll={0.15 * rg * Math.sin(t * 45)} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.maybe - 0.05)} size={52}>հնարավոր բացատրություն</Tag>
    </>
  );
};

// ================================================================ door: the experiment as it was run (Radvansky et al., 2011, experiment 2)
const Questioned: React.FC<ShotP> = ({ t, T }) => {
  const on = smooth((t - T.door.start - 0.1) / 0.3), cam = shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 2.9, yaw: 0.3, pitch: 0.04 }, { at: T.door.start, dur: 2.6, c: [0, 1.22, 0], h: 2.35, yaw: -0.05 }]);
  return (
    <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg={NIGHTB} light={1.7} ambient={0.75} shade={0.8} keyDir={[-1.6, 5, 5]}>
      <RBox at={[0, 2.5, -1.5]} size={[12, 7, 0.1]} r={0.02} mat={clay(NIGHTB, { rough: 0.95 })} /><RBox at={[0, -0.05, 6]} size={[12, 0.1, 16]} r={0.02} mat={clay("#3C3658", { rough: 0.8 })} />
      <Door open={0.03 + 0.03 * Math.sin(t * 9) * smooth((t - T.q) / 0.2)} face={{ look: [0.9 * Math.sin((t - T.door.start) * 3.2), 0.1], brow: 0.8, smile: -0.5, sweat: t * 0.9, eyes: 1 - 0.9 * bump(t, T.q + 0.75, 0.2) }} />
      <Cone at={[0, 0, 0.35]} r={0.95} h={3.0} k={on} dark />
    </Studio>
  );
};
const PROF: ToyLook = { top: "#FFFFFF", legs: "#4A5578", hair: "#D9D4CE", style: "short", logo: false };
const Sixty: React.FC<ShotP> = ({ t, T }) => {
  const people = Array.from({ length: 60 }, (_, i) => ({ x: ((i % 10) - 4.5) * 0.46 + 0.12 * (Math.floor(i / 10) % 2), z: -0.9 - Math.floor(i / 10) * 0.55, y: Math.floor(i / 10) * 0.16, yaw: 0, id: i + 7 }));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.15, -0.4], h: 3.0, yaw: -0.25, pitch: 0.12 }, { at: T.amer, dur: 2.9, c: [0, 1.2, -0.9], h: 4.2, yaw: 0.08, pitch: 0.2 }]), wv = Math.sin(t * 6);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, -1.2]} area={3.8} floor={false} bg="#C9DAD6" light={2.4} ambient={0.92} shade={0.75} keyDir={[-2.6, 5, 5.5]}>
        <RBox at={[0, 3, -5]} size={[20, 9, 0.1]} r={0.02} mat={clay("#C9DAD6", { rough: 0.95 })} /><RBox at={[0, -0.05, 4]} size={[20, 0.1, 20]} r={0.02} mat={clay("#D3BE9E", { rough: 0.8 })} />
        {[1, 2, 3, 4, 5].map((r) => <RBox key={r} at={[0.05, r * 0.08 - 0.02, -0.9 - r * 0.55 - 0.02]} size={[4.9, r * 0.16, 0.54]} r={0.02} mat={clay("#B9A283", { rough: 0.9 })} />)}
        <Folk people={people} hop={(i) => 0.05 * Math.max(0, Math.sin(t * 5 + i * 1.7)) * (i % 3 === 0 ? 1 : 0)} />
        <Man at={[-0.75, 0, 0.35]} yaw={0.3} look={PROF} pose={{ arms: [{ swing: 0, out: 0.14, bend: 0.3 }, { to: [0.36, 1.44 + 0.02 * wv, 0.2], pole: [1, -0.4, -0.2] }], head: { yaw: -0.1 }, face: { smile: 0.8, brow: 0.4 } }} eyes={{ yaw: -0.1 }} onHead={<Glasses />} onTorso={<CoatFront shirt="#5F8FC2" />} hands={[{ i: 1, dir: [0.5, 0.6, 0.1], up: [-0.4, 0.5, -0.8], pose: "open" }]}><CoatSkirt /></Man>
        <Man at={[0.8, 0, 0.3]} yaw={-0.25} look={LADY} pose={{ arms: [{ to: [-0.1, 1.05, 0.3], pole: [-1, -0.6, 0] }, { to: [0.12, 1.0, 0.3], pole: [1, -0.6, 0] }], head: { yaw: 0.1, pitch: 0.05 }, face: { smile: 0.8, brow: 0.3 } }} onHead={<Glasses />} onTorso={<CoatFront shirt="#8FB7A6" />} hands={[{ i: 0, dir: [0.8, 0.2, 0.4], up: [0, 0.2, 1] }]}><CoatSkirt /><RBox at={[0.02, 1.12, 0.36]} size={[0.26, 0.34, 0.02]} r={0.008} rot={[-0.35, 0, 0]} mat={clay("#B98A62")} /></Man>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n60 - 0.05)} size={60} bg="#FFFFFF">60 ուսանող</Tag>
    </>
  );
};
// the six coloured blocks: cube, sphere, disc, wedge, cross, cylinder
const RED = "#D7263D", BLOCKC = [RED, "#2F7FC1", "#3FA35B", "#EE8A2A", "#6C7A89", "#7A4B32"];
const WEDGE: [number, number][] = [[-0.09, 0], [0.09, 0], [0.09, 0.15]], CROSS: [number, number][] = [[-0.03, -0.09], [0.03, -0.09], [0.03, -0.03], [0.09, -0.03], [0.09, 0.03], [0.03, 0.03], [0.03, 0.09], [-0.03, 0.09], [-0.03, 0.03], [-0.09, 0.03], [-0.09, -0.03], [-0.03, -0.03]];
const Block: React.FC<{ i: number; at: V3; rot?: V3; s?: number; c?: string }> = ({ i, at, rot, s = 1, c }) => { const m = gloss(c ?? BLOCKC[i], { rough: 0.35 }); return <group position={at} rotation={rot} scale={s}>{i === 0 ? <RBox at={[0, 0, 0]} size={[0.15, 0.15, 0.15]} r={0.014} mat={m} /> : i === 1 ? <Ball at={[0, 0, 0]} r={0.085} mat={m} /> : i === 2 ? <mesh material={m} castShadow receiveShadow><cylinderGeometry args={[0.1, 0.1, 0.045, 44]} /></mesh> : i === 3 ? <Puff name="md-wed" pts={WEDGE} at={[0, -0.075, -0.06]} depth={0.1} bevel={0.01} smooth={false} mat={m} /> : i === 4 ? <Puff name="md-cro" pts={CROSS} at={[0, 0, -0.04]} depth={0.06} bevel={0.01} smooth={false} mat={m} /> : <mesh material={m} castShadow receiveShadow><cylinderGeometry args={[0.06, 0.06, 0.17, 44]} /></mesh>}</group>; };
const BoxT: React.FC<{ at: V3; lid?: number; s?: number; yaw?: number; children?: React.ReactNode }> = ({ at, lid = 0, s = 1, yaw = 0, children }) => {
  const c = clay("#CBA877", { rough: 0.85 }), w = 0.52, d = 0.4, h = 0.26;
  return <group position={at} rotation={[0, yaw, 0]} scale={s}><RBox at={[0, 0.012, 0]} size={[w, 0.024, d]} r={0.006} mat={c} />{[-1, 1].map((q) => <React.Fragment key={q}><RBox at={[(q * w) / 2, h / 2, 0]} size={[0.022, h, d]} r={0.006} mat={c} /><RBox at={[0, h / 2, (q * d) / 2]} size={[w, h, 0.022]} r={0.006} mat={c} /></React.Fragment>)}{children}{lid > 0.02 ? <group position={[0.7 * (1 - lid), h + 0.02 + 0.3 * Math.sin(Math.PI * lid), 0]}><RBox at={[0, 0, 0]} size={[w + 0.05, 0.05, d + 0.05]} r={0.01} mat={clay("#B78F5C", { rough: 0.85 })} /></group> : null}</group>;
};
const SUBJ: ToyLook = { top: "#5F8FC2", hair: "#8A5A35", style: "bob", logo: false, skin: "#F3C6A0" };
const Packing: React.FC<ShotP> = ({ t, T }) => {
  const lid = smooth((t - T.carry + 0.75) / 0.35), k = (i: number) => clamp01((t - T.six - 0.05 - i * 0.27) / 0.42), last = Math.max(0, Math.min(5, Math.floor((t - T.six) / 0.27)));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.1, 0.3], h: 1.75, yaw: 0.3, pitch: 0.3 }, { at: T.n60, dur: 3.6, c: [0, 1.12, 0.3], h: 1.52, yaw: -0.05, pitch: 0.34 }]), e = aimEyes(headOf([0, 0, -0.32], 0, SITTER({ lean: 0.1, hip: -0.1 })), [0.2 * Math.sin(last * 2), 0.8, 0.4]);
  const x0 = (i: number) => (i < 3 ? -0.72 + i * 0.2 : 0.32 + (i - 3) * 0.2), rest: V3[] = [[-0.14, 0.11, -0.06], [0.02, 0.12, 0.08], [0.15, 0.06, -0.08], [-0.15, 0.1, 0.1], [0.14, 0.17, 0.08], [0.02, 0.2, -0.08]], g = clamp01((t - T.six) / 1.8);
  return (
    <Studio view={cam} at={[0, 0.9, 0.2]} area={1.7} floor={false} bg="#C9DAD6" light={2.35} ambient={0.88} shade={0.8} keyDir={[-2.2, 4.6, 3.6]}>
      {plain("#C9DAD6", "#D3BE9E", -1.2)}
      <Man at={[0, 0, -0.32]} look={SUBJ} pose={{ lean: 0.08, arms: [{ to: [lerp(-0.42, -0.24, g), 0.95 + 0.04 * Math.sin(t * 9), 0.36], pole: [-1, -0.2, -0.4] }, { to: [lerp(0.42, 0.24, g), 0.95 + 0.04 * Math.cos(t * 9), 0.36], pole: [1, -0.2, -0.4] }], head: { pitch: 0.3 }, face: { smile: 0.6, brow: 0.3 } }} eyes={{ yaw: e.yaw, pitch: -0.3 }} hands={[{ i: 0, dir: [0.4, -0.35, 0.8], up: [-0.2, 1, 0.2] }, { i: 1, dir: [-0.4, -0.35, 0.8], up: [0.2, 1, 0.2] }]} />
      <Table at={[0, 0, 0.34]} w={2.0} d={0.66} h={0.76} color="#F1E8DA" />
      <BoxT at={[0, 0.76, 0.36]} lid={lid}>
        {BLOCKC.map((_, i) => { const u = k(i); if (u < 1) return null; return <Block key={i} i={i} at={rest[i]} s={0.78} rot={[0.3 * i, 0.7 * i, 0.4]} />; })}
      </BoxT>
      {BLOCKC.map((_, i) => { const u = k(i), q = smooth(u); if (u >= 1) return null; const a: V3 = [x0(i), 0.84, 0.42 - 0.1 * (i % 2)]; return <Block key={i} i={i} at={[lerp(a[0], rest[i][0], q), lerp(a[1], 0.86, q) + 0.48 * Math.sin(Math.PI * u), lerp(a[2], 0.36, q)]} rot={[0, 0.5 + u * 2, u * 2.2]} />; })}
    </Studio>
  );
};
// the laboratory cut open from above: two rooms with walls of different colours, three tables, one doorway
const labGeo = () => build("md-lab", () => {
  const A = "#CFE2D3", B = "#C5D7EA", p: Part[] = [{ g: BX(3.0, 0.1, 3.4), c: "#E6DCC9", at: [-1.55, -0.06, 0] }, { g: BX(3.0, 0.1, 3.4), c: "#DCD5E2", at: [1.55, -0.06, 0] }], h = 1.15;
  p.push({ g: BX(3.06, h, 0.1), c: A, at: [-1.55, h / 2, -1.72] }, { g: BX(3.06, h, 0.1), c: B, at: [1.55, h / 2, -1.72] }, { g: BX(0.1, h, 3.5), c: A, at: [-3.08, h / 2, 0] }, { g: BX(0.1, h, 3.5), c: B, at: [3.08, h / 2, 0] }, { g: BX(0.1, h, 1.2), c: "#F2ECE0", at: [0, h / 2, -1.12] }, { g: BX(0.1, h, 1.2), c: "#F2ECE0", at: [0, h / 2, 1.12] }, { g: BX(6.26, 0.24, 0.1), c: "#F2ECE0", at: [0, 0.1, 1.74] });
  for (const [x, z] of [[-2.4, -1.05], [-2.4, 1.0], [2.35, -0.1]]) p.push({ g: BX(0.9, 0.06, 0.6, 0.02), c: "#FFFFFF", at: [x, 0.7, z] }, { g: BX(0.06, 0.68, 0.5), c: "#A9A2B2", at: [x - 0.36, 0.34, z] }, { g: BX(0.06, 0.68, 0.5), c: "#A9A2B2", at: [x + 0.36, 0.34, z] });
  return p;
});
const along = (P: V3[], u: number): { p: V3; yaw: number } => { const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[2] - P[i][2])), S = L.reduce((a, b) => a + b, 0); let s = clamp01(u) * S; for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) return { p: mix3(P[i], P[i + 1], Math.min(1, s / L[i])), yaw: Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][2] - P[i][2]) }; s -= L[i]; } return { p: P[0], yaw: 0 }; };
const PATH1: V3[] = [[-1.72, 0, -1.0], [-1.45, 0, -0.5], [-1.45, 0, 0.45], [-1.72, 0, 0.95]], PATH2: V3[] = [[-1.72, 0, -1.0], [-1.2, 0, -0.45], [-0.5, 0, -0.05], [0.6, 0, 0.0], [1.68, 0, -0.1]];
const Carry: React.FC<ShotP> = ({ t, T }) => {
  const second = t > T.two - 0.12, u = second ? clamp01((t - T.two - 0.05) / (T.sums - T.two - 0.45)) : clamp01((t - T.carry + 0.05) / (T.two - T.carry - 0.35)), P = second ? PATH2 : PATH1, L = second ? 3.6 : 2.1, q = along(P, smooth(u) * 0.5 + u * 0.5), mv = u > 0 && u < 1;
  const w = walk((u * L) / 0.8), pose: ToyPose = { ...w, ...(mv ? {} : { feet: undefined, hip: 0 }), lean: -0.03, arms: [{ to: [-0.24, 1.0, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.24, 1.0, 0.3], pole: [1, -0.4, -0.3] }], head: { pitch: 0.05 }, face: { smile: 0.5, brow: 0.3 } };
  const dots = (Q: V3[], on: number, k: number, c: string) => <Swarm shadow={false} max={26} mat={clay(c, { rough: 0.5 })} pts={Array.from({ length: 26 }, (_, i) => ({ p: ((v) => [v[0], 0.02, v[2]] as V3)(along(Q, i / 25).p), r: i / 25 <= k ? 0.032 * on : 0 }))} />;
  const cam = shotAt(t, [{ at: 0, c: [-0.9, 0.4, 0], h: 4.0, yaw: 0.1, pitch: 0.7 }, { at: T.carry, dur: 2.0, c: [-1.2, 0.4, 0], h: 3.6, yaw: 0.0, pitch: 0.72 }, { at: T.two - 0.1, dur: 1.2, c: [0, 0.3, 0], h: 5.2, yaw: 0.05, pitch: 0.74 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={3.8} floor={false} bg="#EADFCF" light={2.35} ambient={0.88} shade={0.75} keyDir={[-2.4, 6, 3.4]}>
        <Built g={labGeo()} /><group rotation={[0, Math.PI / 2, 0]}><Built g={frameGeo()} /></group>
        {dots(PATH1, 1, second ? 1 : u, second ? "#C9BFB4" : "#5F8FC2")}{second ? dots(PATH2, 1, u, DOOR) : null}
        <Man at={q.p} yaw={mv ? q.yaw : second ? Math.PI / 2 : u >= 1 ? -Math.PI / 2 : 0.4} look={SUBJ} pose={pose} hands={[{ i: 0, dir: [0.3, 0, 1], up: [-1, 0.2, 0.2] }, { i: 1, dir: [-0.3, 0, 1], up: [1, 0.2, 0.2] }]}><BoxT at={[0, 0.94, 0.42]} lid={1} s={0.82} /></Man>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.carry + 0.1) * (1 - ramp(t, T.two - 0.1, 0.12))} size={56} bg="#CFE2D3">նույն սենյակ</Tag>
      <Tag x={540} y={236} on={pop(t, T.thru - 0.15)} size={56} bg="#D9CEF5">դռնով</Tag>
      <Tag x={880} y={1062} on={1} size={36}>սխեմա</Tag>
    </>
  );
};
const Sums: React.FC<ShotP> = ({ t, T }) => {
  const k = clamp01((t - T.sums) / (T.ans - T.sums)), j = Math.sin(t * 9), cam = shotAt(t, [{ at: 0, c: [0.1, 1.2, 0], h: 2.3, yaw: -0.25, pitch: 0.08 }, { at: T.sums, dur: 2.8, c: [0.1, 1.24, 0], h: 2.05, yaw: 0.08 }]), a = k * 2 * Math.PI * 0.999;
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.2} floor={false} bg="#BFD0E4" light={2.35} ambient={0.9} shade={0.78} keyDir={[-2.4, 4.6, 5]}>
        {plain("#BFD0E4", "#D3C8DA", -0.95)}
        <RBox at={[0.42, 1.78, -0.88]} size={[1.24, 0.72, 0.05]} r={0.02} mat={clay("#3B3F57")} /><RBox at={[0.42, 1.78, -0.862]} size={[1.14, 0.62, 0.03]} r={0.01} mat={clay("#FFFFFF", { rough: 0.7 })} />
        <mesh position={[0.42, 1.78, -0.843]} material={canvasMat("md-sum", 1100, 600, (g) => { g.font = "850 170px NotoArm"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2E2933"; g.fillText("254", 550, 130); g.fillText("+ 742", 480, 300); g.fillRect(270, 395, 460, 12); g.fillStyle = NEW; g.fillText("?", 560, 500); })}><planeGeometry args={[1.12, 0.61]} /></mesh>
        <group position={[-0.66, 1.8, -0.86]} scale={0.3}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#3B3F57")} castShadow><cylinderGeometry args={[1.12, 1.12, 0.2, 60]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.98, 0.98, 0.2, 60]} /></mesh>{k > 0.01 ? <mesh position={[0, 0, 0.136]} material={clay("#9CC3E6", { side: THREE.DoubleSide })}><circleGeometry args={[0.8, 60, Math.PI / 2 - a, a]} /></mesh> : null}<Seg a={[0, 0, 0.17]} b={[0.72 * Math.sin(a), 0.72 * Math.cos(a), 0.17]} r={0.04} mat={clay("#3B3F57")} shadow={false} /><Seg a={[0, 1.1, 0]} b={[0, 1.32, 0]} r={0.09} mat={gloss("#3B3F57")} /></group>
        <Chair at={[0, 0, -0.32]} color="#7E93A8" />
        <Man at={[0, 0, -0.3]} look={SUBJ} pose={SITTER({ lean: 0.14, arms: [{ to: [-0.2, 1.36 + 0.012 * j, 0.16], pole: [-1, -0.2, 0.2] }, { to: [0.12 + 0.02 * j, 0.86, 0.42], pole: [1, -0.3, 0] }], head: { pitch: 0.16, roll: 0.08 }, face: { smile: -0.4, brow: 0.2, worry: 0.6, sweat: t * 0.5 } })} eyes={{ pitch: -0.32, yaw: 0.2 * Math.sin(t * 5) }} hands={[{ i: 0, dir: [0.2, 0.9, 0], up: [-1, 0, 0.3] }, { i: 1, dir: [-0.2, -0.5, 0.8], up: [0.2, 0.9, 0.3], pose: "fist" }]} />
        <Table at={[0, 0, 0.3]} w={1.6} d={0.62} h={0.76} color="#F1E8DA" /><RBox at={[0.1, 0.768, 0.3]} size={[0.42, 0.012, 0.3]} r={0.004} mat={clay("#FFFFFF")} />{[0, 1, 2, 3].map((i) => <RBox key={i} at={[0.08, 0.776, 0.2 + i * 0.05]} size={[0.3 - 0.05 * i * (i > 2 ? 1.6 : 0.4), 0.003, 0.01]} r={0.001} mat={clay("#7D8AA5")} shadow={false} />)}<Seg a={[0.13 + 0.02 * j, 0.79, 0.2]} b={[0.17 + 0.02 * j, 0.95, 0.12]} r={0.011} mat={clay("#EE8A2A")} />
        <BoxT at={[-0.55, 0.76, 0.3]} lid={1} s={0.7} yaw={0.2} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.min2 - 0.05)} size={60}>2 րոպե</Tag>
    </>
  );
};
const Button: React.FC<{ at: V3; c: string; text: string; k?: number }> = ({ at, c, text, k = 0 }) => <group position={at} rotation={[0.8, 0, 0]}><RBox at={[0, 0.03, 0]} size={[0.42, 0.06, 0.26]} r={0.02} mat={clay("#3B3F57")} /><RBox at={[0, 0.075 - 0.03 * k, 0]} size={[0.36, 0.07, 0.2]} r={0.03} mat={gloss(c)} /><Words at={[0, 0.112 - 0.03 * k, 0.005]} rot={[-Math.PI / 2, 0, 0]} h={0.17} max={0.34} color="#FFFFFF">{text}</Words></group>;
const WasIt: React.FC<ShotP> = ({ t, T }) => {
  const c = pop(t, T.red - 0.35), hov = Math.sin(t * 2.6), cam = shotAt(t, [{ at: 0, c: [0, 1.18, 0], h: 2.1, yaw: 0.25, pitch: 0.2 }, { at: T.ans, dur: 3.6, c: [0, 1.22, 0], h: 1.85, yaw: -0.06, pitch: 0.22 }]);
  const pose = SITTER({ lean: 0.12, arms: [{ to: [-0.2, 1.02 + 0.03 * hov, 0.42], pole: [-1, -0.7, -0.4] }, { to: [0.2, 1.02 - 0.03 * hov, 0.42], pole: [1, -0.7, -0.4] }], head: { pitch: -0.06, roll: 0.08 * hov }, face: { smile: -0.15, brow: 0.7, worry: 0.3 } });
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.1} floor={false} bg="#BFD0E4" light={2.35} ambient={0.9} shade={0.78} keyDir={[-2.4, 4.6, 5]}>
        {plain("#BFD0E4", "#D3C8DA", -0.95)}
        <Chair at={[0, 0, -0.34]} color="#7E93A8" /><Man at={[0, 0, -0.3]} look={SUBJ} pose={pose} eyes={{ pitch: 0.34, yaw: 0.2 * hov }} hands={[{ i: 0, dir: [0.1, -0.35, 1], up: [0, 1, 0.3] }, { i: 1, dir: [-0.1, -0.35, 1], up: [0, 1, 0.3] }]} />
        <Table at={[0, 0, 0.34]} w={1.9} d={0.74} h={0.72} color="#F1E8DA" />
        <Button at={[-0.27, 0.8, 0.52]} c="#4E9F7D" text="այո" /><Button at={[0.27, 0.8, 0.52]} c="#77708A" text="ոչ" />
        <BoxT at={[0.72, 0.72, 0.28]} lid={1} s={0.72} yaw={-0.25} /><group position={[0.76, 1.24 + 0.015 * hov, 0.28]}><QMark at={[0, 0, 0]} s={0.24 * pop(t, T.was - 0.15)} yaw={-0.2} /></group>
        <group position={[0, 1.94 + 0.02 * hov, -0.12]} scale={c}><Ball at={[0, -0.02, -0.12]} r={[0.3, 0.27, 0.05]} mat={clay("#FFFFFF", { rough: 0.8 })} /><Block i={0} at={[0, 0, 0.05]} rot={[0.42, t * 0.9, 0]} s={1.55} /></group>
        <Ball at={[0.1, 1.62, -0.1]} r={0.03} mat={clay("#FFFFFF")} />
      </Studio>
    </>
  );
};
// a hundred answers in each room; the wrong ones are pink: 23 and 28
const TS = 0.148;
const tilesGeo = (n: number) => build(`md-tiles${n}`, () => Array.from({ length: 100 }, (_, i) => ({ g: BX(TS - 0.018, TS - 0.018, 0.03, 0.012), c: i < n ? "#FFFFFF" : "#E4F0EA", at: [((i % 10) - 4.5) * TS, (Math.floor(i / 10) - 4.5) * TS, 0] as V3 })));
const crossGeo = () => build("md-x", () => [{ g: BX(0.08, 0.02, 0.012, 0.004), c: "#FFFFFF", at: [0, 0, 0.026], rot: [0, 0, 0.78] }, { g: BX(0.08, 0.02, 0.012, 0.004), c: "#FFFFFF", at: [0, 0, 0.026], rot: [0, 0, -0.78] }, { g: BX(TS - 0.01, TS - 0.01, 0.036, 0.014), c: NEW, at: [0, 0, 0] }]);
const Wrongs: React.FC<{ n: number; hot?: number; k: number }> = ({ n, hot = 99, k }) => <>{Array.from({ length: n }, (_, i) => { const a = clamp01(k * n - i), s = a <= 0 ? 0 : 0.6 + 0.4 * a + (i >= hot ? 0.16 : 0); return s <= 0 ? null : <Built key={i} g={crossGeo()} at={[((i % 10) - 4.5) * TS, (Math.floor(i / 10) - 4.5) * TS, 0.012 + (i >= hot ? 0.03 : 0)]} scale={s} />; })}</>;
const Errors: React.FC<ShotP> = ({ t, T }) => {
  const a = clamp01((t - T.inbox - 0.5) / (T.n23 - T.inbox - 0.3)), b = clamp01((t - T.thru2 + 0.1) / (T.n28 - T.thru2 + 0.35)), hot = t > T.n28 + 0.1 ? 23 : 99;
  const cam = shotAt(t, [{ at: 0, c: [-0.5, 1.2, 0], h: 2.6, yaw: 0.2, pitch: 0.04 }, { at: T.inbox, dur: 2.2, c: [-0.92, 1.2, 0], h: 2.35, yaw: 0.05 }, { at: T.thru2 - 0.5, dur: 1.1, c: [0, 1.18, 0], h: 3.35, yaw: -0.05, pitch: 0.05 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.8} floor={false} bg="#BFD0E4" light={2.35} ambient={0.9} shade={0.75} keyDir={[-2.0, 4.0, 6]}>
        {plain("#BFD0E4", "#D3C8DA", -0.7)}
        {[-0.94, 0.94].map((x, i) => <group key={i} position={[x, 1.22, 0]}><RBox at={[0, 0, -0.045]} size={[1.62, 1.62, 0.05]} r={0.03} mat={clay(i ? DOORD : "#8FB59C", { rough: 0.6 })} /><Built g={tilesGeo(0)} /><Wrongs n={i ? 28 : 23} k={i ? b : a} hot={i ? hot : 99} />{[-0.6, 0.6].map((q) => <Seg key={q} a={[q, -0.8, -0.06]} b={[q, -1.2, 0.0]} r={0.03} mat={metal()} />)}</group>)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.inbox + 0.1)} size={52} bg="#FBC3D5">սխալներ՝ 100 պատասխանից</Tag>
      <Tag p={[-0.94, 0.3, 0.1]} view={cam} dy={14} on={pop(t, T.same - 0.1)} size={36} bg="#CFE2D3">նույն սենյակ</Tag>
      <Tag p={[0.94, 0.3, 0.1]} view={cam} dy={14} on={pop(t, T.thru2 - 0.1)} size={36} bg="#D9CEF5">դռնից հետո</Tag>
      <Tag p={[-0.94, 2.03, 0.1]} view={cam} dy={-48} on={pop(t, T.n23 - 0.05)} size={64}>23%</Tag>
      <Tag p={[0.94, 2.03, 0.1]} view={cam} dy={-48} on={pop(t, T.n28 - 0.05)} size={64} bg="#FFFFFF">28%</Tag>
    </>
  );
};

// ================================================================ episodes: the day as a strip of film, its pictures are rooms
const RW = 2.7;
const stripGeo = () => build("md-strip", () => {
  const p: Part[] = [], walls = ["#C9C6E0", LIV, KIT], fl = ["#BCA58C", "#D7B08A", "#DDE4E6"];
  for (let i = 0; i < 3; i++) { const x = (i - 1) * RW; p.push({ g: BX(RW, 2.5, 0.08), c: walls[i], at: [x, 1.2, -1.24] }, { g: BX(RW, 0.08, 2.1), c: fl[i], at: [x, -0.05, -0.2] }, { g: BX(RW - 0.1, 0.1, 0.03), c: "#FFFFFF", at: [x, 0.05, -1.19] }); }
  for (const x of [-RW / 2, RW / 2]) p.push({ g: BX(0.1, 2.5, 0.72), c: "#EFE6D6", at: [x, 1.2, -0.86] }, { g: BX(0.1, 0.34, 1.1), c: "#EFE6D6", at: [x, 2.33, 0.02] });
  // picture 1: a bed and a window with the sun
  p.push({ g: BX(1.3, 0.3, 0.7, 0.06), c: "#FFFDF6", at: [-RW - 0.2, 0.32, -0.8] }, { g: BX(0.9, 0.16, 0.74, 0.06), c: "#6E9CB8", at: [-RW, 0.46, -0.79] }, { g: BX(0.3, 0.12, 0.5, 0.05), c: "#FFFFFF", at: [-RW - 0.64, 0.52, -0.8] }, { g: BX(0.08, 0.7, 0.76, 0.03), c: "#B07848", at: [-RW - 0.88, 0.4, -0.8] }, { g: BX(0.7, 0.8, 0.03), c: "#FFFFFF", at: [-RW + 0.35, 1.55, -1.19] }, { g: BX(0.6, 0.7, 0.035), c: "#CFEAF7", at: [-RW + 0.35, 1.55, -1.185] }, { g: SP(0.13), c: "#FFE08A", at: [-RW + 0.4, 1.6, -1.165], s: [1, 1, 0.1] });
  // picture 2: the sofa and the parcel
  p.push({ g: BX(1.4, 0.26, 0.6, 0.08), c: "#D9825F", at: [-0.1, 0.3, -0.8] }, { g: BX(1.4, 0.56, 0.2, 0.08), c: "#CB7552", at: [-0.1, 0.6, -1.06] }, { g: BX(0.18, 0.44, 0.64, 0.07), c: "#CB7552", at: [-0.86, 0.4, -0.8] }, { g: BX(0.18, 0.44, 0.64, 0.07), c: "#CB7552", at: [0.66, 0.4, -0.8] }, { g: BX(0.5, 0.4, 0.03), c: "#FFFFFF", at: [-0.1, 1.55, -1.19] }, { g: BX(0.42, 0.32, 0.035), c: "#E9B98A", at: [-0.1, 1.55, -1.185] }, { g: BX(0.26, 0.16, 0.2, 0.01), c: "#7FA7C9", at: [0.3, 0.52, -0.72] }, { g: BX(0.035, 0.166, 0.206), c: "#FFFFFF", at: [0.3, 0.52, -0.72] });
  // picture 3: the kitchen
  p.push({ g: BX(1.7, 0.8, 0.5, 0.015), c: "#F4EFE4", at: [RW + 0.35, 0.42, -0.94] }, { g: BX(1.74, 0.05, 0.54, 0.012), c: "#B98A62", at: [RW + 0.35, 0.84, -0.93] }, { g: BX(1.7, 0.44, 0.28, 0.015), c: "#F4EFE4", at: [RW + 0.35, 1.8, -1.06] }); for (let i = 0; i < 3; i++) p.push({ g: BX(0.5, 0.2, 0.02, 0.008), c: "#E6DECF", at: [RW - 0.2 + i * 0.55, 0.68, -0.685] }, { g: SP(0.02), c: "#9AA5B1", at: [RW - 0.2 + i * 0.55, 0.68, -0.665] }, { g: BX(0.5, 0.42, 0.02, 0.008), c: "#E6DECF", at: [RW - 0.2 + i * 0.55, 0.32, -0.685] });
  return p;
});
const barsGeo = () => build("md-bars", () => { const p: Part[] = []; for (const y of [2.68, -0.27]) { p.push({ g: BX(RW * 3 + 0.8, 0.36, 0.08), c: "#2E2933", at: [0, y, 0.84] }); for (let i = 0; i < 21; i++) p.push({ g: BX(0.2, 0.17, 0.02, 0.008), c: "#FFF7EE", at: [-4.2 + i * 0.42, y, 0.885] }); } return p; });
const Clapper: React.FC<{ at: V3; s: number; open: number }> = ({ at, s, open }) => s <= 0.02 ? null : (
  <group position={at} scale={s}>
    <RBox at={[0, 0, 0]} size={[0.74, 0.5, 0.04]} r={0.015} mat={clay("#3A3446", { rough: 0.6 })} />{[0.1, -0.04, -0.18].map((y) => <RBox key={y} at={[0, y, 0.022]} size={[0.62, 0.014, 0.004]} r={0.001} mat={clay("#FFFFFF")} shadow={false} />)}
    {[0, 1].map((b) => <group key={b} position={[-0.36, 0.275 + b * 0.075, 0.005]} rotation={[0, 0, b ? 0.62 * open : 0]}><RBox at={[0.36, 0, 0]} size={[0.74, 0.07, 0.05]} r={0.01} mat={clay("#FFFFFF")} />{[0, 1, 2, 3].map((i) => <RBox key={i} at={[0.1 + i * 0.18, 0, 0.002]} size={[0.08, 0.071, 0.051]} r={0.004} rot={[0, 0, b ? -0.45 : 0.45]} mat={clay("#3A3446")} shadow={false} />)}</group>)}
  </group>
);
const path = (t: number, K: [number, number][]) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
const Film: React.FC<ShotP> = ({ t, T }) => {
  const D2 = RW / 2, K: [number, number][] = [[T.epi.start, -RW - 0.45], [T.cut + 0.6, -RW / 2], [T.doorE, 0.5], [T.bound + 0.2, 0.82], [T.step, 0.95], [T.step + 0.55, D2 + 0.12], [T.prev + 0.3, D2 + 0.85]], x = path(t, K), moving = t < K[6][0] && !(t > T.bound + 0.2 && t < T.step);
  const gone = smooth((t - T.step - 0.45) / 0.5), dim = smooth((t - T.prev + 0.1) / 0.8), snap = 1 - smooth((t - T.bound - 0.02) / 0.09), cl = pop(t, T.doorE - 0.2) * (1 - ramp(t, T.step - 0.1, 0.2)), look = smooth((t - T.hard) / 0.4);
  const w = walk((x + 4) / 0.8, 0.86), pose: ToyPose = moving ? { ...w, lean: 0.04, head: { yaw: -0.25 }, face: { smile: 0.6 } } : t > T.prev ? { arms: [{ swing: 0.05, bend: 0.3 }, { to: [0.2, 1.6, 0.12], pole: [1, 0.2, -0.2] }], head: { yaw: -0.95 * look, pitch: -0.05 }, face: { smile: -0.3, brow: 0.7, worry: 0.4 } } : { head: { yaw: -0.3 }, face: { smile: 0.3, brow: 0.7 } };
  const yaw = t > T.prev + 0.3 ? lerp(Math.PI / 2, 0.5, smooth((t - T.prev - 0.3) / 0.4)) : Math.PI / 2, sx = gone > 0 ? lerp(x, 0.62, smooth(gone * 1.2)) : x;
  const cam = shotAt(t, [{ at: 0, c: [-RW + 0.2, 1.22, 0], h: 2.9, yaw: 0.12, pitch: 0.04 }, { at: T.cut, dur: 2.2, c: [-0.6, 1.2, 0], h: 4.7, yaw: 0.04 }, { at: T.series + 0.5, dur: 1.4, c: [1.3, 1.22, 0], h: 3.45, yaw: 0.1 }, { at: T.step - 0.1, dur: 1.6, c: [1.3, 1.22, 0], h: 3.35, yaw: 0.06 }]);
  const n = (i: number) => pop(t, T.eps - 0.25 + 0.3 * i);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={4.4} floor={false} bg="#F3E3D0" light={2.35} ambient={0.92} shade={0.72} keyDir={[-2.0, 3.2, 6.4]}>
        <Built g={stripGeo()} /><Built g={barsGeo()} shadow={false} />
        {[-D2, D2].map((q) => <group key={q} position={[q, 0, 0]} rotation={[0, Math.PI / 2, 0]}><Built g={frameGeo()} /></group>)}
        <Man at={[x, 0, 0]} yaw={yaw} pose={pose} eyes={{ yaw: t > T.prev ? -0.4 * look : 0, pitch: t > T.prev ? 0.2 : 0 }} hands={!moving && t > T.prev ? [{ i: 1, dir: [-0.5, 0.8, -0.1], up: [0.8, 0.3, 0.4], pose: "open" }] : undefined} />
        <Shelf at={[x, 2.02, 0]} t={t} w={0.5} s={0.8} things={gone > 0.02 ? [{ k: "sc", ghost: 1 }] : [{ k: "sc" }]} />
        {gone > 0.02 ? <Scissors at={[sx, lerp(2.02, 1.05, gone), -0.25]} s={1} ghost={0.1 * dim} glow={0.6 + 0.4 * Math.sin(t * 4)} roll={0.3 * gone} /> : null}
        {dim > 0.02 ? <mesh position={[0, 1.2, 0.72]} material={fade("#2B2745", 0.68 * dim, { rough: 1, env: 0 })}><planeGeometry args={[RW - 0.02, 2.62]} /></mesh> : null}
        {dim > 0.02 ? <mesh position={[-RW, 1.2, 0.72]} material={fade("#2B2745", 0.82 * dim, { rough: 1, env: 0 })}><planeGeometry args={[RW - 0.02, 2.62]} /></mesh> : null}
        {dim > 0.02 ? <Soft color="#FFD45A" pts={[{ p: [0.62, 1.24, 0.78], r: 0.32 + 0.03 * Math.sin(t * 4), a: 0.4 * dim * (0.7 + 0.3 * Math.sin(t * 4)) }]} /> : null}
        <Clapper at={[D2 + 0.66, 1.66, 1.0]} s={1.15 * cl} open={snap} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.epi.start + 0.15)} size={56}>վարկած</Tag>
      {[0, 1, 2].map((i) => <Tag key={i} p={[(i - 1) * RW, 2.68, 0.9]} view={cam} on={n(i) * (t < T.series + 1.2 || i > 0 ? 1 : 1 - ramp(t, T.series + 1.2, 0.3))} size={42} bg="#FFF7EE">դրվագ {i + 1}</Tag>)}
    </>
  );
};

// ================================================================ doubt: 2021, four other experiments
const rooGeo = () => build("md-roo", () => { const c = "#C98F5E", d = "#B07848", l = "#F0D6B4"; return [{ g: SP(0.1), c, at: [0, 0.17, 0], s: [0.85, 1.25, 0.9] }, { g: SP(0.06), c: l, at: [0, 0.15, 0.055], s: [0.8, 1.2, 0.6] }, { g: SP(0.058), c, at: [0, 0.36, 0.03], s: [0.85, 0.95, 1.15] }, { g: SP(0.034), c: l, at: [0, 0.345, 0.09] }, { g: SP(0.012), c: "#2B2530", at: [0, 0.352, 0.122] }, rod([0, 0.24, 0], [0, 0.34, 0.02], 0.05, 0.04, c), rod([0, 0.1, -0.06], [0, 0.03, -0.3], 0.045, 0.014, d), ...[-1, 1].flatMap((s) => [{ g: SP(0.022), c, at: [s * 0.034, 0.44, 0.0] as V3, s: [0.8, 2.4, 0.6] as V3 }, { g: SP(0.0105), c: "#2B2530", at: [s * 0.032, 0.375, 0.085] as V3 }, { g: SP(0.055), c: d, at: [s * 0.075, 0.09, 0] as V3, s: [0.7, 1.2, 1.1] as V3 }, { g: SP(0.03), c: d, at: [s * 0.08, 0.018, 0.06] as V3, s: [0.9, 0.6, 2.6] as V3 }, { g: SP(0.018), c: d, at: [s * 0.06, 0.22, 0.08] as V3, s: [0.8, 1, 1.9] as V3 }])]; });
const rod = (a: V3, b: V3, r: number, r2: number, c: string): Part => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); return { g: CY(r, Math.round(L * 100) / 100, 14, r2), c, at: A.add(B).multiplyScalar(0.5).toArray() as V3, rot: [e.x, e.y, e.z] }; };
const AU1: ToyLook = { top: "#FFFFFF", legs: "#4A5578", hair: "#C98A4A", style: "bob", logo: false }, AU2: ToyLook = { top: "#FFFFFF", legs: "#5B6B57", hair: "#3B2A20", style: "short", logo: false, skin: "#C98F66" };
// k: how many doors are there; calm: the suspect is let go
const FourDoors: React.FC<ShotP> = ({ t, T }) => {
  const late = t > T.eff - 0.25, free = smooth((t - T.none + 0.35) / 0.4), op = (i: number) => (late ? 0.12 * free : 0.7 * during(t, T.four - 0.5 + 0.22 * i, T.four + 0.5 + 0.22 * i, 0.25));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.22, 0], h: 2.75, yaw: 0.24, pitch: 0.1 }, { at: T.doubt.start, dur: 4.6, c: [0, 1.2, 0], h: 2.4, yaw: -0.05, pitch: 0.12 }, { at: T.eff - 0.25, c: [0, 1.12, 0.3], h: 2.2, yaw: -0.16, pitch: 0.1 }, { at: T.eff, dur: 2.8, c: [0, 1.1, 0.3], h: 1.95, yaw: 0.06 }]), nod = Math.sin(t * 4);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg="#D6E3C8" light={2.35} ambient={0.9} shade={0.78} keyDir={[-2.4, 4.6, 5]}>
        {plain("#D6E3C8", "#C9B08C", -1.0)}
        {([[-0.62, AU1, 0.16], [0.6, AU2, -0.16]] as [number, ToyLook, number][]).map(([x, look, y], i) => <Man key={i} at={[x, 0, -0.42]} yaw={y} look={look} pose={{ lean: 0.1, arms: [{ to: [-0.26, 0.9, 0.3], pole: [-1, -0.2, -0.3] }, { to: i ? [0.2, 1.3, 0.2] : [0.26, 0.9, 0.3], pole: [1, -0.5, -0.2] }], head: { pitch: 0.18 + 0.04 * nod * (i ? 1 : -1) }, face: { smile: late ? 0.1 : 0.6, brow: late ? 0.8 : 0.3 } }} eyes={{ pitch: -0.3, yaw: 0.3 * Math.sin(t * 1.7 + i) }} onHead={i ? null : <Glasses />} onTorso={<CoatFront shirt={i ? "#C98A4A" : "#5F8FC2"} />} hands={i ? [{ i: 1, dir: [-0.5, 0.75, 0.1], up: [0.3, 0.1, 1], pose: "fist" }] : undefined}><CoatSkirt /></Man>)}
        <Table at={[0, 0, 0.3]} w={2.5} d={0.7} h={0.74} color="#F1E8DA" />
        {[0, 1, 2, 3].map((i) => <group key={i} position={[(i - 1.5) * 0.5, 0.74, 0.32]}><Door s={0.3 * (late ? 1 : pop(t, T.doubt.start + 0.35 + 0.35 * i))} open={op(i)} face={late ? { eyes: 1 - 0.85 * bump(t, T.none + 0.3 + 0.1 * i, 0.22), look: [0.8 * Math.sin(t * 3 + i) * (1 - free), 0.3 * free], brow: 0.6, smile: lerp(-0.5, 1, free), sweat: free < 0.5 ? t + i * 0.3 : 0 } : null} />
          <RBox at={[0, 0.045, 0.2]} size={[0.16, 0.09, 0.03]} r={0.01} mat={clay("#FFFFFF")} /><Words at={[0, 0.045, 0.217]} h={0.085}>{`${i + 1}`}</Words></group>)}
        <Built g={rooGeo()} at={[1.13, 0.74 + 0.05 * Math.abs(Math.sin(t * 5)) * during(t, T.aus, T.aus + 1.2, 0.1), 0.3]} rot={[0, -0.5, 0]} scale={0.85} />
      </Studio>
      <Tag x={540} y={236} on={late ? 0 : pop(t, T.doubt.start + 0.2) * (1 - ramp(t, T.four - 0.35, 0.15))} size={60}>2021</Tag>
      <Tag x={540} y={236} on={late ? 0 : pop(t, T.four - 0.2)} size={56}>4 այլ փորձ</Tag>
      <Tag x={540} y={236} on={late ? pop(t, T.none - 0.35) : 0} size={54}>ազդեցություն չգտան</Tag>
    </>
  );
};
const NEON = "#5FE0F0";
const Glow: React.FC<{ a: V3; b: V3; c?: string; r?: number }> = ({ a, b, c = NEON, r = 0.012 }) => <Seg a={a} b={b} r={r} mat={clay(c, { emissive: c, glow: 0.9 })} shadow={false} />;
// a virtual world: a grid for a floor, rooms of light, a door every 4 metres; sh: how far one has walked
const Virtual: React.FC<{ sh: number }> = ({ sh }) => (
  <>
    <RBox at={[0, -0.06, 4.75]} size={[16, 0.1, 18.5]} r={0.02} mat={clay("#232A52", { rough: 0.8 })} />
    {Array.from({ length: 9 }, (_, i) => <Glow key={`z${i}`} a={[-6, 0, -2.4 + i * 0.6]} b={[6, 0, -2.4 + i * 0.6]} r={0.006} c="#4A73B8" />)}{Array.from({ length: 21 }, (_, i) => { const x = -6 + frac(i / 20 - sh / 12) * 12; return <Glow key={`x${i}`} a={[x, 0, -2.4]} b={[x, 0, 2.4]} r={0.006} c="#4A73B8" />; })}
    {[-1, 0, 1, 2].map((k) => { const x = k * 4.4 + 2.9 - sh; return Math.abs(x) > 6.5 ? null : <group key={k} position={[x, 0, 0]}>{[[[0, 0, -2.4], [0, 2.7, -2.4]], [[0, 2.7, -2.4], [0, 2.7, 0.62]], [[0, 2.7, 0.62], [0, 0, 0.62]]].map(([a, b], i) => <Glow key={i} a={a as V3} b={b as V3} />)}<group rotation={[0, Math.PI / 2, 0]}><Built g={frameGeo()} /></group>{[[[0.02, 0, -0.56], [0.02, 2.17, -0.56]], [[0.02, 2.17, -0.56], [0.02, 2.17, 0.56]], [[0.02, 2.17, 0.56], [0.02, 0, 0.56]]].map(([a, b], i) => <Glow key={`d${i}`} a={a as V3} b={b as V3} c="#B79CFF" r={0.018} />)}</group>; })}
    <Glow a={[-6, 2.7, -2.4]} b={[6, 2.7, -2.4]} />
  </>
);
const Headset: React.FC = () => <group><RBox at={[0, 0.03, 0.2]} size={[0.33, 0.17, 0.14]} r={0.055} mat={gloss("#F2F4F8")} /><RBox at={[0, 0.03, 0.262]} size={[0.28, 0.12, 0.04]} r={0.018} mat={gloss("#26304F", { emissive: "#2F63A8", glow: 0.5 })} /><mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2 - 0.06, 0, 0]} scale={[1, 1.02, 1.5]} material={clay("#3B3F57")} castShadow><torusGeometry args={[0.226, 0.022, 12, 48]} /></mesh></group>;
const VRL: ToyLook = { top: "#5F8FC2", hair: "#6B3A2E", style: "short", logo: false };
const VR: React.FC<StudioProps> = (p) => <Studio floor={false} bg="#1A2044" light={1.9} ambient={0.8} shade={0.7} keyColor="#E6EEFF" keyDir={[-2.0, 5, 5.5]} at={[0, 1, 0]} area={2.6} {...p} />;
const PutOn: React.FC<ShotP> = ({ t, T }) => {
  const s = Math.sin(t * 1.8), cam = shotAt(t, [{ at: 0, c: [0.05, 1.5, 0], h: 1.3, yaw: 0.6, pitch: 0.04 }, { at: T.vr + 0.1, dur: 2.7, c: [0.35, 1.12, 0], h: 2.6, yaw: 0.22, pitch: 0.12 }]);
  return (
    <VR view={cam}><Virtual sh={0.9 + 0.35 * Math.max(0, t - T.vr)} />
      <Man look={VRL} yaw={0.9 + 0.3 * s} pose={{ arms: [{ to: [-0.24, 1.2 + 0.05 * s, 0.38], pole: [-1, -0.5, -0.2] }, { to: [0.24, 1.24 - 0.06 * s, 0.38], pole: [1, -0.5, -0.2] }], head: { yaw: 0.35 * s, pitch: -0.05 }, face: { smile: 0.2, open: 0.35, brow: 0.6 } }} eyes={{ open: 1 }} onHead={<Headset />} hands={[{ i: 0, dir: [0.1, 0.5, 0.9], up: [-0.2, 0.8, -0.5] }, { i: 1, dir: [-0.1, 0.5, 0.9], up: [0.2, 0.8, -0.5] }]} />
    </VR>
  );
};
const CONE = (c: string) => <mesh position={[0, 0.13, 0]} material={gloss(c, { emissive: c, glow: 0.2 })} castShadow><coneGeometry args={[0.1, 0.24, 36]} /></mesh>;
// counting backwards aloud on the way; behind the door a wrong thing is "recognised"
const Loaded: React.FC<ShotP> = ({ t, T }) => {
  const V = 0.95, stop = T.after + 0.35, sh = Math.min(Math.max(0, t - T.only), stop - T.only) * V, D = 2.9, base = (stop - T.only) * V - D - 0.55, S = sh - base, walking = t < stop, w = walk(sh / 0.8), ask = pop(t, T.after + 0.3), yes = pop(t, T.rec - 0.2);
  const pose: ToyPose = walking ? { ...w, lean: 0.04, head: { yaw: -0.3 }, face: { smile: 0, open: t > T.count - 0.4 ? 0.25 + 0.3 * Math.abs(Math.sin(t * 7)) : 0, brow: 0.3 } } : { arms: [{ swing: 0, out: 0.14, bend: 0.3 }, { to: mix3([0.26, 0.9, 0.2], [0.42, 1.24, 0.24], Math.min(1, yes)), pole: [0.6, -0.8, -0.1] }], head: { yaw: 0.05 }, face: { smile: 0.8, brow: 0.6 } };
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.4, 0], h: 2.7, yaw: 0.3, pitch: 0.08 }, { at: T.only, dur: 4, c: [0.15, 1.42, 0], h: 2.5, yaw: 0.1 }, { at: T.after + 0.2, dur: 1.2, c: [0.42, 1.5, 0], h: 2.2, yaw: 0.02 }]);
  return (
    <>
      <VR view={cam}><Virtual sh={S} />
        <Man look={VRL} yaw={walking ? Math.PI / 2 : 0.75} pose={pose} onHead={<Headset />} hands={walking ? undefined : [{ i: 1, dir: [0.9, 0.35, 0.3], up: [-0.2, 0.3, -0.9], pose: "open" }]} />
        <group position={[0, 2.14, 0]}><RBox at={[0, -0.022, 0]} size={[0.62, 0.044, 0.2]} r={0.014} mat={clay("#C98F5E", { rough: 0.6 })} /><group position={[-0.14, 0, 0]}>{CONE(KEEP)}</group></group>
        {ask > 0.02 ? <group position={[0.98, 1.66 + 0.02 * Math.sin(t * 2), 0.1]} scale={ask}><RBox at={[0, 0, -0.06]} size={[0.62, 0.66, 0.05]} r={0.05} mat={clay("#FFFFFF", { rough: 0.6 })} /><group position={[0, -0.16, 0.06]} scale={1.35}>{CONE("#4F8FD0")}</group></group> : null}
      </VR>
      {[0, 1, 2, 3, 4].map((i) => { const a = T.count - 0.45 + 0.46 * i, u = clamp01((t - a) / 1.45); return u <= 0 || u >= 1 || t > stop + 0.2 ? null : <Tag key={i} p={[0.34 + 0.78 * u, 1.58 + 0.66 * u, 0.2]} view={cam} on={Math.min(1, u * 7) * Math.min(1, (1 - u) * 5)} size={52}>{57 - i}</Tag>; })}
      <Tag x={540} y={236} on={pop(t, T.count - 0.15) * (1 - ramp(t, T.after - 0.1, 0.15))} size={54}>հետ է հաշվում</Tag>
      <Tag x={540} y={236} on={pop(t, T.wrong - 0.05)} size={52} bg="#FBC3D5">ավելի հաճախ՝ սխալ «այո»</Tag>
      <Tag p={[0.42, 1.98, 0.3]} view={cam} dx={-60} on={yes} size={60} bg={NEW} ink="#FFFFFF" line="#FFFFFF">այո</Tag>
    </>
  );
};
const BusyHead: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.may + 0.1) / (T.but - T.may + 0.2)), x = lerp(-1.25, 1.3, u), mv = u < 1, w = walk((x + 1.3) / 0.86), wob = Math.sin(t * 8), q = pop(t, T.but - 0.1), up = smooth((t - T.but) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [-0.8, 1.42, 0], h: 2.4, yaw: 0.3, pitch: 0.05 }, { at: T.may, dur: 3.4, c: [0.5, 1.5, 0], h: 2.45, yaw: 0.22 }, { at: T.but - 0.1, dur: 2.0, c: [0.52, 1.46, -0.1], h: 2.3, yaw: 0.16 }]);
  return (
    <>
      <Home view={cam}>
        <Flat t={t} parcel={false} open={0.97} face={{ eyes: smooth((t - T.may - 0.6) / 0.3), look: [up > 0.3 ? 0.2 * Math.sin(t * 2) : -0.7, 0.8 * up], brow: 0.9, smile: -0.1 }}>
          <Man at={[x, 0, 0.16]} yaw={mv ? Math.PI / 2 : lerp(Math.PI / 2, 0.9, up)} pose={mv ? { ...w, lean: 0.06, head: { yaw: -0.25, pitch: -0.08 }, face: { smile: -0.4, brow: 0.6, worry: 0.6, sweat: t * 0.7 } } : { arms: [{ to: [-0.34, 1.0, 0.24], pole: [-1, -0.7, -0.3] }, { to: [0.34, 1.0, 0.24], pole: [1, -0.7, -0.3] }], head: { roll: 0.1, pitch: -0.05 }, face: { smile: -0.2, brow: 0.8, worry: 0.4 } }} eyes={{ pitch: 0.3, yaw: 0.35 * Math.sin(t * 5) }} hands={mv ? undefined : [{ i: 0, dir: [-0.7, 0.2, 0.7], up: [0.1, -1, 0.1] }, { i: 1, dir: [0.7, 0.2, 0.7], up: [-0.1, -1, 0.1] }]} />
          <Shelf at={[x, 2.14, 0.16]} t={t} w={0.9} things={[{ k: "note", roll: 0.08 * wob }, { k: "ball", dy: 0.02 * Math.max(0, wob) }, { k: "msg", s: 0.85 }, { k: "cup", roll: -0.06 * wob }]} />
        </Flat>
        <QMark at={[-0.34, 1.62, 0.5]} s={0.55 * q} yaw={0.15} roll={0.05 * Math.sin(t * 3)} />
      </Home>
      <Tag x={540} y={236} on={q} size={62} bg="#FBC3D5">դեռ պարզ չէ</Tag>
    </>
  );
};

// ================================================================ advice: say it on the way
const SayIt: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.tryIt + 0.3, t1 = T.helps + 0.1, u = clamp01((t - t0) / (t1 - t0)), x = lerp(-1.55, 1.22, u), mv = u > 0 && u < 1, w = walk((x + 1.6) / 0.84), M = [T.m1, T.m2, T.m3], say = Math.max(...M.map((m) => bump(t, m - 0.02, 0.6))), grab = smooth((t - t1) / 0.35), held = smooth((t - t1 - 0.4) / 0.4), ph = pop(t, T.phone2 - 0.1), look = smooth((t - T.phone2 - 0.05) / 0.3);
  const pose: ToyPose = mv ? { ...w, lean: 0.04, head: { yaw: -0.3 }, face: { smile: 0.6, open: 0.6 * say, brow: 0.4 } } : u <= 0 ? { arms: [{ swing: 0.02, bend: 0.3 }, { to: [0.06, 1.5, 0.22], pole: [1, -0.6, 0] }], head: { yaw: 0.1, pitch: -0.05 }, face: { smile: 0.1, brow: 0.5 } }
    : { arms: [{ swing: 0.02, out: 0.15, bend: 0.3 }, { to: mix3([0.3, 0.92, 0.4], [0.33, 1.5, 0.2], held), pole: [1, -0.5, -0.2] }], head: { yaw: lerp(0, -0.35, look), pitch: -0.05 }, face: { smile: lerp(1, 0.2, look), brow: 0.6, blush: 0.6 } };
  const yaw = mv ? Math.PI / 2 : u <= 0 ? 0.5 : lerp(Math.PI / 2, 0.25, grab), hp = palmOf(pose, 1), glow = Math.max(0.15, ...M.map((m) => Math.exp(-Math.max(0, t - m) * 1.6) * (t > m ? 1 : 0)));
  const cam = shotAt(t, [{ at: 0, c: [-1.35, 1.42, 0], h: 2.3, yaw: 0.25, pitch: 0.05 }, { at: T.adv.start, dur: 1.8, c: [-1.3, 1.46, 0], h: 2.15, yaw: 0.1 }, { at: T.tryIt - 0.3, dur: 4.6, c: [0.95, 1.46, 0], h: 2.35, yaw: 0.18 }, { at: T.helps + 0.2, dur: 1.4, c: [1.25, 1.5, 0], h: 2.0, yaw: 0.0 }]);
  return (
    <>
      <Home view={cam}>
        <Flat t={t}>
          <Man at={[x, 0, 0.16]} yaw={yaw} pose={pose} eyes={{ yaw: mv ? -0.1 : u <= 0 ? 0.3 : -0.3 * look, pitch: u <= 0 ? 0.35 : mv ? 0.1 : 0.3 * look }} hands={u <= 0 ? [{ i: 1, dir: [-0.4, 0.8, 0.1], up: [0.4, 0.1, 1], pose: "fist" }] : mv ? undefined : [{ i: 1, dir: [0.05, 1, 0.1], up: [0.6, 0, -0.8], pose: "fist" }]}>
            {held > 0.05 ? <Scissors at={[hp[0] + 0.01, hp[1] + 0.02, hp[2] + 0.075]} s={0.88} glow={0.4} open={0.2 + 0.12 * Math.max(0, Math.sin(t * 9)) * (1 - look)} /> : null}
          </Man>
          <Shelf at={[x, 2.14, 0.16]} t={t} w={0.78} k={pop(t, T.tryIt - 0.4)} things={[{ k: "sc", glow: r10(glow), s: 1 + 0.16 * say, ghost: 0.34 * look, dx: -0.02 }, { k: ph > 0.02 ? "msg" : "none", s: ph }]} />
          {u <= 0 ? <QMark at={[-1.55, 2.2, 0.16]} s={0.26 * pop(t, T.adv.start + 0.1) * (1 - ramp(t, T.tryIt - 0.55, 0.15))} /> : null}
        </Flat>
      </Home>
      {M.map((m, i) => { const q = clamp01((t - m + 0.05) / 1.0); return q <= 0 || q >= 1 ? null : <Tag key={i} p={[x + 0.7 - 0.3 * q, 1.68 + 0.5 * q, 0.3]} view={cam} on={Math.min(1, q * 6) * Math.min(1, (1 - q) * 4)} size={58} bg="#FFD43B">մկրատ</Tag>; })}
    </>
  );
};

// ================================================================ pointer
const Diver: React.FC<ShotP> = ({ t, T }) => {
  const s = Math.sin(t * 1.6), cam = shotAt(t, [{ at: 0, c: [0.1, 1.2, 0], h: 2.3, yaw: -0.25, pitch: 0.02 }, { at: T.point.start, dur: 4, c: [0.12, 1.24, 0], h: 1.85, yaw: 0.1 }]), n = Math.floor(clamp01((t - T.point.start - 0.2) / 2.2) * 4.01);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg="#2A86A8" light={2.1} ambient={0.95} shade={0.6} keyColor="#E4FBFF" keyDir={[1.6, 7, 4]}>
        <RBox at={[0, 1, -2.6]} size={[16, 14, 0.1]} r={0.02} mat={clay("#2A86A8", { rough: 1 })} shadow={false} /><Soft color="#9BE9F5" pts={[{ p: [0.8, 3.2, -2.3], r: 2.6, a: 0.5 }]} />
        {[-1.1, -0.1, 0.9].map((x, i) => <mesh key={i} position={[x + 0.1 * Math.sin(t * 0.6 + i), 2.0, -1.9]} rotation={[0, 0, 0.22]} material={light(0.11 + 0.03 * Math.sin(t * 0.9 + i * 2), 1, true)}><planeGeometry args={[0.26, 6]} /></mesh>)}
        <Ball at={[0, -0.85, -0.4]} r={[4, 0.9, 2.4]} mat={clay("#E3CF9E", { rough: 1 })} />
        {[[-1.05, 0.02, -0.7, "#E0736B"], [1.05, 0.0, -0.8, "#D98F3D"]].map(([x, y, z, c], i) => <group key={i} position={[x as number, y as number, z as number]}>{[-0.5, -0.15, 0.2, 0.55].map((a, j) => <Seg key={j} a={[0, 0, 0]} b={[0.42 * Math.sin(a), 0.42 * Math.cos(a) * (0.8 + 0.3 * (j % 2)), 0.05 * j]} r={0.05} r2={0.032} mat={clay(c as string, { rough: 0.9 })} />)}</group>)}
        <group position={[-0.08, 0.32 + 0.05 * s, 0]} rotation={[0.12, 0.25, 0.05 * s]}>
          <Man look={{ top: "#33415E", sleeve: "#33415E", legs: "#33415E", shoes: "#EE8A2A", hair: "#4A3428", logo: false }} pose={{ lean: 0.1, hip: 0.0, feet: [{ p: [-0.12, 0.12 + 0.06 * s, -0.12], pitch: 0.9 }, { p: [0.12, 0.12 - 0.06 * s, -0.05], pitch: 0.9 }], arms: [{ to: [-0.08, 1.02, 0.36], pole: [-1, -0.5, 0] }, { to: [0.16 + 0.03 * Math.sin(t * 9), 1.1, 0.4], pole: [1, -0.6, 0] }], head: { pitch: 0.16, yaw: 0.1 }, face: { smile: 0.4, brow: 0.4 } }} eyes={{ pitch: -0.25, yaw: 0.1 }} hands={[{ i: 0, dir: [0.8, 0.2, 0.3], up: [0, -0.3, 1] }, { i: 1, dir: [-0.5, -0.3, 0.7], up: [0.4, 0.6, 0.5], pose: "fist" }]}
            onHead={<><mesh position={[0, 0.03, 0.165]} rotation={[0, 0, 0]} scale={[1.35, 0.85, 1]} material={gloss("#EE8A2A")} castShadow><torusGeometry args={[0.13, 0.022, 14, 48]} /></mesh><Ball at={[0, 0.03, 0.172]} r={[0.165, 0.1, 0.055]} mat={clay("#CFF3FA", { opacity: 0.28, rough: 0.03, coat: 1, env: 1.6 })} shadow={false} /><Ball at={[0, -0.09, 0.215]} r={[0.055, 0.04, 0.045]} mat={gloss("#3B3642")} /></>}
            onTorso={<><Seg a={[-0.08, 0.1, -0.2]} b={[-0.08, 0.44, -0.2]} r={0.08} mat={gloss("#EE8A2A")} /><Seg a={[0.08, 0.1, -0.2]} b={[0.08, 0.44, -0.2]} r={0.08} mat={gloss("#EE8A2A")} /></>}>
            <group position={[0.03, 1.12, 0.42]} rotation={[-0.45, 0, 0]}><RBox at={[0, 0, 0]} size={[0.42, 0.32, 0.02]} r={0.02} mat={clay("#FFFFFF")} />{[0, 1, 2, 3].map((i) => i < n ? <RBox key={i} at={[-0.03 - 0.02 * (i % 2), 0.1 - i * 0.062, 0.012]} size={[0.28 - 0.04 * (i % 2), 0.022, 0.006]} r={0.003} mat={clay("#33415E")} shadow={false} /> : null)}</group>
          </Man>
        </group>
        <Swarm shadow={false} mat={clay("#DDF7FF", { opacity: 0.6, rough: 0.05, coat: 1, env: 1.6 })} pts={Array.from({ length: 22 }, (_, i) => { const u = frac(t * 0.5 + i / 22 + 0.02 * (i % 3)); return { p: [0.02 + 0.1 * Math.sin(i * 3 + u * 5), 1.98 + 1.1 * u, 0.24] as V3, r: 0.014 + 0.03 * u * random(`db${i}`) + 0.006 }; })} />
        <QMark at={[0.78, 1.5, 0]} s={0.42 * pop(t, T.better)} yaw={-0.2} roll={0.06 * s} />
      </Studio>
    </>
  );
};
const cabGeo = () => build("md-cab", () => { const B = "#26232F", p: Part[] = [{ g: BX(2.5, 0.5, 1.05, 0.14), c: B, at: [0, 0.58, 0] }, { g: BX(1.5, 0.6, 0.98, 0.18), c: B, at: [-0.12, 1.02, 0] }, { g: BX(0.7, 0.2, 0.9, 0.08), c: B, at: [0.86, 0.82, 0] }, { g: BX(2.62, 0.09, 1.08, 0.03), c: "#8C93A0", at: [0, 0.36, 0] }, { g: BX(0.34, 0.12, 0.2, 0.03), c: "#F2A541", at: [0.12, 1.38, 0] }]; for (const [x, w] of [[-0.44, 0.52], [0.24, 0.5]]) p.push({ g: BX(w, 0.34, 0.02, 0.04), c: "#BFE1EF", at: [x, 1.08, 0.49] }); for (const x of [-0.78, 0.8]) for (const z of [-0.48, 0.48]) p.push({ g: CY(0.25, 0.14, 30), c: "#1C1A22", at: [x, 0.26, z], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.13, 0.15, 24), c: "#C9CED6", at: [x, 0.26, z], rot: [Math.PI / 2, 0, 0] }); for (const z of [-0.34, 0.34]) p.push({ g: SP(0.09), c: "#FFF3C4", at: [1.24, 0.66, z], s: [0.5, 1, 1] }); p.push({ g: BX(0.05, 0.26, 0.36, 0.02), c: "#C9CED6", at: [1.25, 0.6, 0] }); return p; });
const londonGeo = () => build("md-london", () => { const p: Part[] = [], C = ["#C98B74", "#D9A98C", "#B9776A"]; for (let i = 0; i < 7; i++) { const x = -3.6 + i * 1.2, h = 1.7 + 0.35 * ((i * 5) % 3); if (i === 4) continue; p.push({ g: BX(1.12, h, 0.4), c: C[i % 3], at: [x, h / 2, -1.6] }); for (let r = 0; r < Math.floor(h / 0.52); r++) for (let c = 0; c < 3; c++) p.push({ g: BX(0.19, 0.27, 0.03), c: "#F4EFE4", at: [x - 0.33 + c * 0.33, 0.4 + r * 0.5, -1.39] }, { g: BX(0.14, 0.22, 0.035), c: "#8FB3C9", at: [x - 0.33 + c * 0.33, 0.4 + r * 0.5, -1.385] }); }
  p.push({ g: BX(0.5, 2.5, 0.5), c: "#D9B77A", at: [1.2, 1.25, -1.6] }, { g: BX(0.6, 0.6, 0.6), c: "#E3C68C", at: [1.2, 2.55, -1.6] }, { g: CY(0.38, 0.6, 4, 0.02), c: "#5F7A86", at: [1.2, 3.12, -1.6], rot: [0, Math.PI / 4, 0] }, { g: CY(0.22, 0.03, 36), c: "#FFFFFF", at: [1.2, 2.56, -1.29], rot: [Math.PI / 2, 0, 0] }, { g: BX(0.02, 0.16, 0.02), c: "#2B2530", at: [1.2, 2.62, -1.265] }, { g: BX(0.11, 0.02, 0.02), c: "#2B2530", at: [1.24, 2.56, -1.265] }); return p; });
const Cab: React.FC<ShotP> = ({ t, T }) => {
  const sh = Math.max(0, t - T.andW) * 0.9, b = 0.012 * Math.sin(t * 17), g = pop(t, T.taxi - 0.25), big = pop(t, T.brainW - 0.2), cam = shotAt(t, [{ at: 0, c: [0, 1.25, 0], h: 2.9, yaw: 0.3, pitch: 0.05 }, { at: T.andW, dur: 3.2, c: [0, 1.32, 0], h: 2.6, yaw: 0.12 }]);
  return (
    <Studio view={cam} at={[0, 1, 0]} area={2.8} floor={false} bg="#D3E4EC" light={2.35} ambient={0.92} shade={0.75} keyDir={[-2.4, 4.6, 5.4]}>
      <Built g={londonGeo()} at={[1.0 - sh, 0, 0]} /><Built g={londonGeo()} at={[1.0 - sh + 7.2 + 1.2, 0, 0]} /><RBox at={[0, -0.06, 4.75]} size={[24, 0.1, 18.5]} r={0.02} mat={clay("#8D93A0", { rough: 0.9 })} /><RBox at={[0, 0.0, -1.1]} size={[24, 0.12, 0.6]} r={0.02} mat={clay("#CFCBD2", { rough: 0.9 })} />
      {Array.from({ length: 7 }, (_, i) => <RBox key={i} at={[-4.5 + frac(i / 7 - sh / 9) * 9, -0.005, 0.95]} size={[0.6, 0.012, 0.08]} r={0.004} mat={clay("#FFFFFF")} />)}
      <group position={[-0.15, b, 0]}><Built g={cabGeo()} />
        <group position={[0.24, 1.07, 0.47]} rotation={[0, 0.35, 0.04 * Math.sin(t * 5)]} scale={0.72}><HeadMesh look={{ hair: "#D9D4CE", style: "short" }} f={{ smile: 1, brow: 0.6, blush: 0.6 }} /><Lathe at={[0, 0.12, -0.01]} name="md-flat" pts={[[0.23, 0], [0.225, 0.04], [0.15, 0.09], [0, 0.1]]} mat={clay("#6C6A5A", { rough: 0.95 })} /><RBox at={[0, 0.13, 0.21]} size={[0.24, 0.02, 0.14]} r={0.01} mat={clay("#6C6A5A", { rough: 0.95 })} /></group>
        {/* his brain on the roof, the back part (the hippocampus) lit up */}
        <group position={[-0.32, 1.36, 0.05]} scale={0.86 * g}><BrainToy yaw={0.45} pose={{ face: { smile: 1, brow: 0.5, look: [0.4, 0.1] }, arms: [[-0.48, 0.05, 0.1], [0.5, 0.3 + 0.04 * Math.sin(t * 8), 0.12]] }}><Ball at={[-0.3, -0.06, -0.02]} r={[0.17 * big, 0.12 * big, 0.17 * big]} mat={gloss(KEEP, { emissive: "#FFB300", glow: 0.35 })} /></BrainToy></group>
      </group>
    </Studio>
  );
};
const Watch: React.FC<ShotP> = ({ t, T }) => {
  const on = pop(t, T.see - 0.05), b = 1 + 0.05 * Math.sin((t - T.see) * 5), cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.4, yaw: 0.24, pitch: 0.05 }, { at: T.see - 0.2, dur: 2.6, c: [0, 1.0, 0], h: 2.1, yaw: -0.1 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2} floor={false} bg="#BFD6DD" light={2.35} ambient={0.92} shade={0.75} keyDir={[-2.4, 4.6, 5]}>
        {plain("#BFD6DD")}
        <group position={[-0.2, 1.0, -0.2]} rotation={[-0.05, 0.12, 0]}><RBox at={[0, 0, 0]} size={[1.02, 1.8, 0.1]} r={0.09} mat={gloss("#2B2A3A")} /><RBox at={[0, 0, 0.045]} size={[0.92, 1.68, 0.02]} r={0.05} mat={clay("#F7D9A8", { emissive: "#F5C987", glow: 0.25 })} /><group position={[0, -0.62, 0.07]} scale={0.9}><Shelf at={[0, 0, 0]} t={0} w={0.7} links={0} things={[{ k: "sc" }, { k: "apple" }]} /></group>
          <group position={[0, 0.16, 0.09]} scale={0.95 * clamp01(on) * b}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#FFFFFF")} castShadow><cylinderGeometry args={[0.29, 0.29, 0.06, 56]} /></mesh><Puff name="md-play" pts={[[-0.095, -0.155], [-0.095, 0.155], [0.17, 0]]} at={[0, 0, 0.025]} depth={0.03} bevel={0.02} smooth={false} mat={gloss("#D7263D")} /></group></group>
        <BrainToy at={[0.62, 0, 0.42]} yaw={-0.35} scale={0.86} pose={{ hop: 0.05 * Math.abs(Math.sin(t * 5)), arms: [[-0.46, 0.34, 0.1], [0.5, -0.1, 0.1]], face: { smile: 1, look: [-0.6, 0.6], brow: 0.6 } }} />
      </Studio>
      <Tag x={540} y={236} on={on} size={64} bg="#FFD43B">երկար տեսանյութ</Tag>
    </>
  );
};

// ================================================================ takeaway: the whole family in the kitchen
const FAM: { look: ToyLook; s: number; to: V3; at: (T: Tm) => number }[] = [
  { look: { top: "#5F8F6B", legs: "#5F8F6B", hair: "#EDE9E2", style: "bun", logo: false, shoes: "#6B4632" }, s: 0.94, to: [2.2, 0, -0.28], at: (T) => T.froze + 0.15 },
  { look: { top: "#E2703A", legs: "#4A5578", hair: "#6B3A2E", style: "short", logo: false }, s: 0.62, to: [1.82, 0, 0.62], at: (T) => T.froze + 1.0 },
  { look: { top: "#5F7FA8", legs: "#3E3A4C", hair: "#2C2430", style: "short", logo: false }, s: 1.02, to: [0.5, 0, 0.1], at: (T) => T.froze + 1.75 },
];
const Family: React.FC<ShotP> = ({ t, T }) => {
  const calm = smooth((t - T.some) / 0.5), cam = shotAt(t, [{ at: 0, c: [1.1, 1.5, 0], h: 2.0, yaw: 0.05, pitch: 0.06 }, { at: T.take.start, dur: 2.2, c: [1.12, 1.46, 0], h: 2.2, yaw: 0.12 }, { at: T.dont - 0.3, dur: 2.2, c: [1.3, 1.36, 0], h: 2.62, yaw: 0.06 }]);
  return (
    <Home view={cam} at={[1.2, 1, 0]} area={2.8}>
      <Flat t={t}>
        <Man at={[1.18, 0, -0.02]} yaw={Math.PI / 2 - 1.05} pose={{ ...FROZEN, feet: undefined, hip: 0, arms: [FROZEN.arms![0], { to: [0.2, 1.62, 0.12], pole: [1, 0.2, -0.2] }], head: { yaw: -0.2, pitch: -0.06 }, face: { smile: lerp(-0.25, 0.8, calm), brow: 0.8, worry: 0.35 * (1 - calm) } }} eyes={{ yaw: 0.35 * Math.sin(t * 2.4), pitch: 0.25 * (1 - calm) }} hands={[{ i: 0, dir: [-0.3, -0.2, 1], up: [-0.4, 1, 0] }, { i: 1, dir: [-0.5, 0.8, -0.1], up: [0.8, 0.3, 0.4] }]} />
        <Shelf at={[1.18, 2.12, -0.02]} t={t} w={0.5} things={[{ k: "sc", ghost: 1 }]} />
        <QMark at={[1.5, 2.12, 0.02]} s={0.24} roll={0.06 * Math.sin(t * 3)} />
        {FAM.map((f, i) => { const a = f.at(T), d = [1.0, 0.95, 0.55][i], u = clamp01((t - a) / d), A: V3 = [-0.75, 0, 0.05]; if (t < a) return null; const p = mix3(A, f.to, u), L = Math.hypot(f.to[0] - A[0], f.to[2] - A[2]), mv = u < 1, w = walk((u * L) / (0.95 * f.s)), j = bump(t, a + d, 0.3); return (
          <group key={i}><Man at={p} scale={f.s} yaw={mv ? Math.atan2(f.to[0] - A[0], f.to[2] - A[2]) : [-0.35, -0.2, 0.7][i]} look={f.look} pose={mv ? { ...w, lean: 0.08, face: { smile: 0.5 } } : { hip: -0.03 * j, arms: i === 0 ? [{ to: [-0.05, 1.42, 0.24], pole: [-1, -0.7, 0] }, { swing: 0.03, bend: 0.4 }] : i === 1 ? [{ to: [-0.36, 0.98, 0.2], pole: [-1, -0.7, -0.3] }, { to: [0.36, 0.98, 0.2], pole: [1, -0.7, -0.3] }] : [{ swing: 0.02, bend: 0.3 }, { to: [0.2, 1.62, 0.1], pole: [1, 0.2, -0.2] }], head: { pitch: -0.08, roll: [0.08, -0.1, 0.06][i] }, face: { smile: lerp(-0.3, 0.7, calm), brow: 0.8, worry: 0.4 * (1 - calm) } }} eyes={{ pitch: mv ? 0 : 0.3 * (1 - calm), yaw: mv ? 0 : 0.35 * Math.sin(t * 2.2 + i * 2) }} hands={mv ? undefined : i === 0 ? [{ i: 0, dir: [0.4, 0.8, 0], up: [-0.3, 0.1, 1], pose: "fist" }] : i === 1 ? [{ i: 0, dir: [-0.7, 0.2, 0.7], up: [0.1, -1, 0.1] }, { i: 1, dir: [0.7, 0.2, 0.7], up: [-0.1, -1, 0.1] }] : [{ i: 1, dir: [-0.5, 0.8, -0.1], up: [0.8, 0.3, 0.4] }]} onHead={i === 0 ? <Glasses /> : undefined} />
            <QMark at={[p[0], 1.92 * f.s + (f.s < 0.7 ? 0.12 : 0.02), p[2]]} s={0.21 * pop(t, a + d + 0.05)} roll={0.08 * Math.sin(t * 3 + i)} /></group>
        ); })}
      </Flat>
    </Home>
  );
};
const FewThings: React.FC<ShotP> = ({ t, T }) => {
  const a = [T.stm2 + 0.05, T.stm2 + 0.45, T.stm2 + 0.85], cam = shotAt(t, [{ at: 0, c: [1.2, 1.62, 0], h: 2.1, yaw: 0.2, pitch: 0.04 }, { at: T.stm2, dur: 3.2, c: [1.2, 1.86, 0], h: 1.86, yaw: 0.04 }]), s = Math.sin(t * 2);
  return (
    <Home view={cam} at={[1.2, 1, 0]} area={2.6}>
      <Flat t={t}>
        <Man at={[1.2, 0, 0.1]} yaw={0.15} pose={{ arms: [{ to: [-0.35, 1.02, 0.24], pole: [-1, -0.7, -0.3] }, { to: [0.35, 1.02, 0.24], pole: [1, -0.7, -0.3] }], head: { roll: 0.07 * s, pitch: -0.06 }, face: { smile: 0.9, brow: 0.6, blush: 0.6 } }} eyes={{ pitch: 0.32, yaw: 0.25 * s }} hands={[{ i: 0, dir: [-0.7, 0.2, 0.7], up: [0.1, -1, 0.1] }, { i: 1, dir: [0.7, 0.2, 0.7], up: [-0.1, -1, 0.1] }]} />
        <Shelf at={[1.2, 2.12, 0.12]} t={t} w={0.86} things={[{ k: "cup", s: pop(t, a[0]) }, { k: "sc", s: pop(t, a[1]), glow: 0.3 }, { k: "apple", s: pop(t, a[2]) }]} />
      </Flat>
    </Home>
  );
};

const HOOK = "Ինչի՞ համար|էի եկել", SOME = "Մեկ-մեկ մոռանալը|սովորական բան է", CLOSE = "Միանգամից քիչ բան|է տեղավորվում";
const SceneRaw: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.walk.start - 0.05, Errand], [T.shelf.start - 0.05, Accused], [T.in1 - 0.15, Now], [T.exp - 0.15, Trio], [T.comp - 0.15, Cappuccino], [T.maybe - 0.2, PushedOut], [T.door.start - 0.05, Questioned], [T.amer - 0.2, Sixty], [T.six - 0.5, Packing], [T.carry - 0.1, Carry], [T.sums - 0.15, Sums], [T.ans - 0.1, WasIt], [T.inbox - 0.15, Errors],
    [T.epi.start - 0.05, Film], [T.doubt.start - 0.05, FourDoors], [T.vr - 0.1, PutOn], [T.eff - 0.2, FourDoors], [T.only - 0.15, Loaded], [T.may - 0.2, BusyHead], [T.adv.start - 0.05, SayIt], [T.point.start - 0.05, Diver], [T.andW - 0.1, Cab], [T.see - 0.2, Watch], [T.take.start - 0.05, Family], [T.stm2 - 0.2, FewThings], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.08, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.walk.start ? <Title text={HOOK} on={1 - ramp(t, T.walk.start - 0.35, 0.3)} size={84} /> : null}
      {t > T.some - 0.2 && t < T.stm2 ? <Title text={SOME} on={ramp(t, T.some, 0.35) * (1 - ramp(t, T.stm2 - 0.4, 0.25))} size={78} /> : null}
      {t > T.stm2 ? <Title text={CLOSE} on={ramp(t, T.stm2 + 0.5, 0.35) * (1 - ramp(t, end, 0.25))} size={78} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={84} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.what, name: "pop" }, { t: T.need - 0.1, name: "pluck1" }, { t: T.ping, name: "ding" }, { t: T.guilty - 0.1, name: "click" }, { t: T.exp + 0.25, name: "pluck2" }, { t: T.exp + 0.7, name: "pluck3" }, { t: T.exp + 1.15, name: "pluck4" }, { t: T.ring - 0.2, name: "pop" }, { t: T.carry - 0.45, name: "thud" },
    { t: T.n28 + 0.1, name: "thud" }, { t: T.bound + 0.08, name: "click" }, { t: T.vr, name: "whoosh" }, { t: T.but, name: "pop" }, { t: T.helps + 0.6, name: "chime" },
  ];
};
export const MEM_DOORWAY: StudioDef = { id: "MemDoorway3D", short: "mem_doorway", raw: RAW, Scene: withFont(SceneRaw), cues, ownTitle: ["hook", "walk", "shelf", "door", "episodes", "doubt", "advice", "long_pointer", "takeaway"] };
