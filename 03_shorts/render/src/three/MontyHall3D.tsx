// monty_hall: three doors, a car and two goats (03_shorts/monty_hall: script, PLAN.md). 3D studio (DECISIONS #77); replaces the Manim v4.
//   hook        a game-show stage: three open booths, a car between two goats; they slam shut, change places, and you pick the first
//   host        the host reads his card and winks: he knows; he opens the one with a goat; an arrow offers the other door
//   choose      two closed doors and you between them
//   half        a hall full of people with signs: 1/2; the signs hang on both doors and are crossed out
//   first_guess back to the start; then the three equally likely cases, one above the other, the doors with windows: your yellow door hides the car once, a goat twice
//   no_news     in all three the host finds a goat to show, so nothing changes
//   switch_*    you hop to the other door: the one right guess turns into a loss, the two wrong guesses turn into cars
//   count       two shelves of three: staying wins one car of three, switching two
//   doubt       the host blindfolded: then it is 1/2; without the blindfold he knows
//   more        the other channel's video on a big screen;  takeaway: ask how the door was opened
// Colours: yellow = your first pick (its door, 1/3), blue = the doors you did not pick (2/3), green = a win, red = a loss.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, H, HeadMesh, INKY, Lathe, RBox, Seg, Studio, Swarm, Tag, Tube, W, clay, curveAt, gloss, metal, screenOf, shotAt, walk } from "./studio";
import type { Face, StudioProps, ToyLook, ToyPose, View } from "./studio";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { EyePerson } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies, Folk } from "./parts/folk";
import type { Body } from "./parts/folk";
import { BX, Built, CY, build, once, painted } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, withFont } from "./parts/paint";
import { Peep } from "./parts/peep";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import RAW from "../data/monty_hall.json";

const PICK = "#FFC91F", OTHER = "#3F86D8", WIN = "#2FA84F", LOSE = "#D7263D", GOLD = "#E3B34C", NAVY = "#2B3566";
const WIN_L = "#BFE8CB", LOSE_L = "#F9CBCB", WALL = "#F6E7D4";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const HOST: ToyLook = { top: "#FCF8F0", legs: "#2F2A3D", shoes: "#1F1B28", hair: "#2C2430", style: "short", logo: false };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const lab = (t: number, a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.2));

const times = (S: Timeline) => ({
  prize: S.at("hook", "մրցանակ"), goats: S.at("hook", "այծեր"), you: S.at("hook", "Դու"), first: S.at("hook", "1-ին"),
  host: S.beat("host"), knows: S.at("host", "գիտի"), where: S.at("host", "որտեղ"), yours: S.at("host", "Քո"), opens: S.at("host", "բացում"), behind: S.at("host", "որի"), goat: S.at("host", "այծ"), offers: S.at("host", "առաջարկում"), change: S.at("host", "փոխել"),
  choose: S.beat("choose"), two: S.at("choose", "2"), stay: S.at("choose", "Կմնա՞ս"), swap: S.at("choose", "կփոխես"),
  half: S.beat("half"), noDiff: S.at("half", "տարբերություն"), twoD: S.at("half", "2"), so: S.at("half", "ուրեմն"), h12: S.at("half", "1/2"), but: S.at("half", "Բայց"),
  back: S.beat("first_guess"), three: S.at("first_guess", "3"), one: S.at("first_guess", "մեկն"), picked: S.at("first_guess", "ընտրել"), guess: S.at("first_guess", "Մրցանակը"), p1: S.at("first_guess", "1/3"), wrongW: S.at("first_guess", "սխալվելունը"), p2: S.at("first_guess", "2/3"), wrong: S.at("first_guess", "սխալ", 1), twice: S.at("first_guess", "2", 1),
  news: S.beat("no_news"), openW: S.at("no_news", "բացելը"), nothing: S.at("no_news", "չի"), rightN: S.at("no_news", "ճիշտ"), wrongN: S.at("no_news", "սխալ"), hostN: S.at("no_news", "հաղորդավարը"), always: S.at("no_news", "միշտ"),
  lose: S.beat("switch_lose"), ifSw: S.at("switch_lose", "փոխես"), if1: S.at("switch_lose", "Եթե"), guessed: S.at("switch_lose", "գուշակել"), sw1: S.at("switch_lose", "փոխելիս"), lost: S.at("switch_lose", "կպարտվես"), of1: S.at("switch_lose", "3"),
  win: S.beat("switch_win"), goatP: S.at("switch_win", "այծ", 0), otherG: S.at("switch_win", "մյուս"), soW: S.at("switch_win", "Ուրեմն"), rest: S.at("switch_win", "մնացած"), sw2: S.at("switch_win", "փոխելիս"), won: S.at("switch_win", "կշահես"), of2: S.at("switch_win", "3"), twoOf: S.at("switch_win", "երկուսն"),
  count: S.beat("count"), c1: S.at("count", "1/3"), cSw: S.at("count", "փոխելիս"), c2: S.at("count", "2/3"), dbl: S.at("count", "կրկնապատկում"),
  doubt: S.beat("doubt"), notKnow: S.at("doubt", "չգիտենար"), rand: S.at("doubt", "պատահական"), opensR: S.at("doubt", "բացեր"), seeG: S.at("doubt", "այծ"), d12: S.at("doubt", "1/2"), secret: S.at("doubt", "Ամբողջ"), heKnows: S.at("doubt", "գիտի"),
  more: S.beat("more"), find: S.at("more", "գտի՛ր"), chan: S.at("more", "Համալսարանական"),
  take: S.beat("takeaway"), left2: S.at("takeaway", "2"), equal: S.at("takeaway", "հավասար"), ask: S.at("takeaway", "հարցրո՛ւ"), how: S.at("takeaway", "ինչպե՞ս"), openedW: S.at("takeaway", "բացվեց"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ on the page
// the title on the curtain: a white first line with a dark rim, the channel's highlighter under the second
const RIMT = [...Array.from({ length: 16 }, (_, i) => `${(5.5 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(5.5 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 #6A1F36`), "0 6px 18px #4A122490"].join(", ");
const CTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 82 }) => {
  if (on <= 0.01) return null;
  const L = text.split("|");
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 160, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
      {L.map((l, i) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1190 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 24px 4px", borderRadius: 14, whiteSpace: "nowrap", color: i === L.length - 1 ? "#2E2933" : "#FFFFFF", textShadow: i === L.length - 1 ? "none" : RIMT,
        background: i === L.length - 1 ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span></div>)}
    </div>
  );
};
// a red cross drawn over something at (x, y)
const Cross: React.FC<{ x: number; y: number; r?: number; k: number }> = ({ x, y, r = 80, k }) => {
  if (k <= 0.02) return null;
  const a = clamp01(k * 2), b = clamp01(k * 2 - 1), p = `M ${x - r} ${y - r} L ${x - r + 2 * r * a} ${y - r + 2 * r * a}${b > 0 ? ` M ${x + r} ${y - r} L ${x + r - 2 * r * b} ${y - r + 2 * r * b}` : ""}`;
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d={p} stroke="#FFFFFF" strokeWidth={38} strokeLinecap="round" fill="none" /><path d={p} stroke={LOSE} strokeWidth={24} strokeLinecap="round" fill="none" /></svg>;
};

// ================================================================ small shapes
const sp = () => once("mh-sp", () => new THREE.SphereGeometry(1, 34, 24));
const limb = (a: V3, b: V3, r: number, r2: number, c: string): Part => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
  return { g: new THREE.CylinderGeometry(r2, r, L, 24), c, at: A.add(B).multiplyScalar(0.5).toArray() as V3, rot: [e.x, e.y, e.z] };
};
const star = (at: V3, r: number, c: string): Part[] => [{ g: sp(), c, at, s: [r, r, r] }];

// ================================================================ the goats: a yellow eye with a lying pupil, a jaw that never rests
type Coat = { f: string; d: string; l: string; horn: string };
const COATS: Coat[] = [{ f: "#F8F2E7", d: "#D8CBB8", l: "#FFFDF8", horn: "#A08C76" }, { f: "#B5744A", d: "#583828", l: "#F6E6CC", horn: "#75614F" }];
const LEGS: [number, number][] = [[-0.115, 0.0], [0.115, 0.0], [-0.12, -0.6], [0.12, -0.6]];
const goatBody = (i: number) => build(`mh-goat-b${i}`, () => {
  const c = COATS[i], o: Part[] = [{ g: sp(), c: c.f, at: [0, 0.63, -0.32], s: [0.21, 0.22, 0.42] }, { g: sp(), c: c.f, at: [0, 0.67, -0.02], s: [0.175, 0.2, 0.17] }, { g: sp(), c: c.f, at: [0, 0.65, -0.62], s: [0.195, 0.2, 0.17] }, { g: sp(), c: c.l, at: [0, 0.52, -0.3], s: [0.17, 0.15, 0.34] }];
  o.push(limb([0, 0.7, -0.02], [0, 1.02, 0.12], 0.14, 0.1, c.f), { g: sp(), c: c.l, at: [0, 0.66, 0.11], s: [0.1, 0.16, 0.07] }, { g: sp(), c: c.f, at: [0, 0.84, -0.79], s: [0.045, 0.1, 0.045], rot: [-0.5, 0, 0] });
  if (i) o.push({ g: sp(), c: c.d, at: [0.09, 0.7, -0.38], s: [0.14, 0.16, 0.19] }, { g: sp(), c: c.l, at: [-0.11, 0.68, -0.55], s: [0.12, 0.14, 0.13] });
  return o;
});
const goatLeg = (i: number) => build(`mh-goat-l${i}`, () => { const c = COATS[i]; return [limb([0, 0, 0], [0, -0.26, 0], 0.062, 0.042, c.f), ...star([0, -0.26, 0], 0.044, c.f), limb([0, -0.26, 0], [0, -0.46, 0], 0.042, 0.034, i ? c.d : c.f), limb([0, -0.45, 0.004], [0, -0.55, 0.012], 0.04, 0.05, "#4B4048")]; });
const goatHead = (i: number) => build(`mh-goat-h${i}`, () => {
  const c = COATS[i], o: Part[] = [{ g: sp(), c: c.f, at: [0, 0.05, 0], s: [0.13, 0.132, 0.142] }, { g: sp(), c: c.f, at: [0, -0.03, 0.125], s: [0.082, 0.09, 0.165], rot: [0.5, 0, 0] }, { g: sp(), c: c.l, at: [0, -0.11, 0.232], s: [0.082, 0.062, 0.068] }, { g: sp(), c: "#EE9BA4", at: [0, -0.078, 0.29], s: [0.045, 0.027, 0.02] }];
  for (const q of [-1, 1]) {
    o.push({ g: sp(), c: "#7C4A52", at: [q * 0.02, -0.082, 0.306], s: [0.008, 0.009, 0.006] }, { g: sp(), c: c.f, at: [q * 0.068, -0.02, 0.05], s: [0.075, 0.08, 0.09] });
    o.push({ g: sp(), c: i ? c.d : c.f, at: [q * 0.215, 0.045, -0.02], s: [0.115, 0.036, 0.055], rot: [0, 0, -q * 0.32] }, { g: sp(), c: "#EFA9A4", at: [q * 0.225, 0.036, 0.004], s: [0.085, 0.022, 0.045], rot: [0.25, 0, -q * 0.32] });
    const h: V3[] = [[q * 0.055, 0.15, 0.0], [q * 0.085, 0.27, -0.03], [q * 0.125, 0.36, -0.1], [q * 0.17, 0.39, -0.19], [q * 0.2, 0.37, -0.27]], r = [0.036, 0.031, 0.025, 0.018, 0.009];
    h.slice(1).forEach((b, k) => o.push(limb(h[k], b, r[k], r[k + 1], k % 2 ? c.horn : c.d === "#583828" ? "#86705C" : "#B29E88"), { g: sp(), c: c.horn, at: b, s: [r[k + 1], r[k + 1], r[k + 1]] }));
  }
  ([[0, 0.17, 0.05, 0.05], [0.035, 0.165, 0.075, 0.036], [-0.035, 0.17, 0.07, 0.038], [0.0, 0.135, 0.115, 0.032]] as const).forEach(([x, y, z, r]) => o.push({ g: sp(), c: i ? c.d : c.l, at: [x, y, z], s: [r, r * 1.1, r] }));
  if (i) o.push({ g: sp(), c: c.l, at: [0, 0.01, 0.14], s: [0.036, 0.05, 0.13], rot: [0.62, 0, 0] });
  return o;
});
const goatJaw = (i: number) => build(`mh-goat-j${i}`, () => { const c = COATS[i]; return [{ g: sp(), c: c.l, at: [0, -0.012, 0.075], s: [0.062, 0.034, 0.075] }, limb([0, -0.02, 0.05], [0, -0.17, 0.035], 0.036, 0.007, i ? c.d : c.l), { g: sp(), c: i ? c.d : c.l, at: [0, -0.03, 0.05], s: [0.038, 0.03, 0.038] }]; });
type GoatP = { at?: V3; yaw?: number; s?: number; i?: 0 | 1; t: number; chew?: number; baa?: number; turn?: number; nod?: number; tilt?: number; open?: number; gaze?: number; gait?: number; mouth?: React.ReactNode };
const Goat: React.FC<GoatP> = ({ at = [0, 0, 0], yaw = 0, s = 1, i = 0, t, chew = 1, baa = 0, turn = 0, nod = 0, tilt = 0, open = 0.8, gaze = 0, gait = 0, mouth }) => {
  const pm = painted(0.92), c = COATS[i], ink = gloss("#1D1820"), ch = chew * (1 - baa), up = -lerp(-0.72, 0.76, clamp01(open));
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
      <Built g={goatBody(i)} mat={pm} at={[0, 0.012 * Math.sin(t * 2.6 + i), 0]} />
      {LEGS.map(([x, z], k) => <Built key={k} g={goatLeg(i)} mat={pm} at={[x, 0.56, z]} rot={[gait ? 0.42 * Math.sin(gait * Math.PI * 2 + (k === 0 || k === 3 ? 0 : Math.PI)) : 0, 0, 0]} />)}
      <group position={[0, 1.05, 0.13]} rotation={[nod - 0.25 * baa, turn, tilt, "YXZ"]}>
        <Built g={goatHead(i)} mat={pm} />
        {baa > 0.05 ? <><Ball at={[0, -0.155, 0.2]} r={[0.05, 0.02 + 0.03 * baa, 0.06]} mat={clay("#7A2230")} shadow={false} /><Ball at={[0, -0.165 - 0.012 * baa, 0.23]} r={[0.03, 0.012, 0.045]} mat={gloss("#EF7F92")} shadow={false} /></> : null}
        <Built g={goatJaw(i)} mat={pm} at={[0.02 * ch * Math.sin(t * 8.5 + i * 2), -0.142 - 0.01 * ch * Math.abs(Math.cos(t * 8.5 + i * 2)) - 0.03 * baa, 0.13]} rot={[0.42 * baa, 0, 0]} />
        {[-1, 1].map((q) => (
          <group key={q} position={[q * 0.084, 0.062, 0.104]} rotation={[-0.05, q * 0.42 + gaze * 0.3, 0]}>
            <Ball at={[0, 0, 0]} r={0.055} mat={gloss("#FFFFFF", { rough: 0.2 })} />
            <Ball at={[0, 0, 0.018]} r={[0.039, 0.039, 0.0395]} mat={gloss("#F3B53A", { rough: 0.2, emissive: "#E79A1C", glow: 0.25 })} shadow={false} />
            <Ball at={[0, 0, 0.051]} r={[0.026, 0.0105, 0.0085]} mat={ink} shadow={false} />
            <Ball at={[0.014, 0.018, 0.05]} r={0.0075} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} />
            <group rotation={[up, 0, 0]}><mesh geometry={once("mh-lid", () => new THREE.SphereGeometry(0.0605, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay(i ? c.f : c.d, { rough: 0.9 })} castShadow /></group>
          </group>
        ))}
        {mouth}
      </group>
    </group>
  );
};

// ================================================================ the prize: a small green car with a big bow
const carGeo = () => build("mh-car", () => {
  const G = "#27A862", D = "#1B7F49", K = "#26304A", C = "#DDE3EA", o: Part[] = [{ g: BX(0.86, 0.25, 1.2, 0.1), c: G, at: [0, 0.29, 0] }, { g: BX(0.68, 0.12, 0.52, 0.055), c: "#35BC72", at: [0, 0.42, 0.27] }, { g: BX(0.68, 0.32, 0.64, 0.12), c: G, at: [0, 0.56, -0.16] }, { g: BX(0.57, 0.2, 0.05, 0.02), c: K, at: [0, 0.565, 0.146], rot: [-0.12, 0, 0] }, { g: BX(0.692, 0.17, 0.42, 0.05), c: K, at: [0, 0.57, -0.16] }];
  o.push({ g: BX(0.82, 0.075, 0.08, 0.034), c: C, at: [0, 0.185, 0.6] }, { g: BX(0.3, 0.1, 0.03, 0.014), c: K, at: [0, 0.31, 0.595] }, { g: BX(0.24, 0.085, 0.02, 0.008), c: "#FFFFFF", at: [0, 0.185, 0.645] }, { g: BX(0.3, 0.012, 0.036), c: C, at: [0, 0.31, 0.6] }, { g: BX(0.5, 0.02, 0.03), c: D, at: [0, 0.455, 0.535] });
  for (const q of [-1, 1]) {
    o.push({ g: sp(), c: G, at: [q * 0.35, 0.31, 0.36], s: [0.12, 0.15, 0.24] }, { g: sp(), c: G, at: [q * 0.35, 0.31, -0.38], s: [0.12, 0.15, 0.22] }, { g: CY(0.105, 0.05, 30), c: C, at: [q * 0.27, 0.345, 0.585], rot: [Math.PI / 2, 0, 0] });
    for (const z of [0.36, -0.38]) o.push({ g: CY(0.155, 0.15, 30), c: "#2B2733", at: [q * 0.385, 0.155, z], rot: [0, 0, Math.PI / 2] }, { g: CY(0.085, 0.162, 24), c: C, at: [q * 0.385, 0.155, z], rot: [0, 0, Math.PI / 2] });
  }
  const R = "#E8374F";
  o.push({ g: BX(0.1, 0.016, 0.5), c: R, at: [0, 0.487, 0.27] }, { g: BX(0.1, 0.016, 0.62), c: R, at: [0, 0.727, -0.16] });
  for (const q of [-1, 1]) o.push({ g: sp(), c: R, at: [q * 0.14, 0.85, -0.06], s: [0.135, 0.085, 0.06], rot: [0, -q * 0.25, q * 0.42] }, { g: sp(), c: "#B71E36", at: [q * 0.15, 0.853, -0.01], s: [0.07, 0.036, 0.03], rot: [0, -q * 0.25, q * 0.42] }, limb([q * 0.02, 0.79, -0.04], [q * 0.17, 0.7, 0.08], 0.024, 0.034, R));
  o.push({ g: sp(), c: "#FF5A70", at: [0, 0.8, -0.04], s: [0.055, 0.055, 0.05] });
  return o;
});
const Car: React.FC<{ at?: V3; yaw?: number; s?: number; lights?: number }> = ({ at = [0, 0, 0], yaw = 0, s = 1, lights = 0.3 }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
    <Built g={carGeo()} mat={painted(0.32, { env: 0.8, coat: 0.6 })} />
    {[-1, 1].map((q) => <Ball key={q} at={[q * 0.27, 0.345, 0.612]} r={[0.082, 0.082, 0.032]} mat={clay("#FFF6D0", { emissive: "#FFE58A", glow: Math.round(clamp01(lights) * 10) / 8, rough: 0.2 })} shadow={false} />)}
  </group>
);
const Podium: React.FC<{ h: number }> = ({ h }) => <><mesh position={[0, h / 2 + 0.04, 0]} material={clay("#EFE3FF", { rough: 0.5 })} castShadow receiveShadow><cylinderGeometry args={[0.43, 0.45, h, 40]} /></mesh><mesh position={[0, h + 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal(GOLD)}><torusGeometry args={[0.43, 0.018, 10, 48]} /></mesh></>;
const COLS = ["#FFC91F", "#3F86D8", "#2FA84F", "#EC5A92", "#FFFFFF", "#8A6FC2"];
const Confetti: React.FC<{ at: V3; t: number; t0: number; n?: number; s?: number; seed?: string }> = ({ at, t, t0, n = 50, s = 1, seed = "c" }) => {
  const u = t - t0;
  if (u <= 0 || u > 3.2) return null;
  return <Copies geo={once("mh-conf", () => new THREE.BoxGeometry(0.055, 0.03, 0.006))} mat={clay("#FFFFFF", { rough: 0.6 })} shadow={false} items={Array.from({ length: n }, (_, i) => {
    const a = random(`${seed}a${i}`) * Math.PI * 2, v = 0.5 + 1.1 * random(`${seed}v${i}`), up = 2.6 + 1.8 * random(`${seed}u${i}`), dr = 1 - Math.exp(-2.2 * u), y = up * dr * 0.62 - 0.62 * u * u * 0.8 - 0.25 * u;
    return { p: [at[0] + Math.cos(a) * v * dr * s, at[1] + y * s, at[2] + Math.sin(a) * v * dr * 0.5 * s + 0.2] as V3, s: s * (u > 2.4 ? Math.max(0.01, 1 - (u - 2.4) / 0.8) : 1), yaw: u * 9 * (random(`${seed}y${i}`) - 0.5) + a, c: COLS[i % COLS.length] };
  })} />;
};

// ================================================================ the booths
type Col = "pick" | "other";
const COL: Record<Col, [string, string, string]> = { other: [OTHER, "#2C66B0", "#74AEEF"], pick: [PICK, "#DFA20B", "#FFE58E"] };
const BXS: V3 = [-1.24, 0, 1.24];
const shellGeo = (c: Col) => build(`mh-shell-${c}`, () => {
  const [a, b] = COL[c], o: Part[] = [{ g: BX(1.14, 0.2, 0.2, 0.03), c: a, at: [0, 2.13, 0] }, { g: BX(1.24, 0.08, 0.28, 0.025), c: GOLD, at: [0, 2.27, 0] }, { g: BX(1.1, 2.1, 0.05), c: b, at: [0, 1.07, -1.25] }, { g: BX(1.1, 0.06, 1.2), c: b, at: [0, 2.17, -0.65] }, { g: BX(0.98, 2.04, 0.02), c: "#4353A0", at: [0, 1.05, -1.2] }, { g: BX(0.98, 0.04, 1.2), c: "#6E7CC4", at: [0, 0.02, -0.62] }];
  for (const q of [-1, 1]) o.push({ g: BX(0.12, 2.2, 0.18, 0.03), c: a, at: [q * 0.51, 1.1, 0] }, { g: BX(0.06, 2.1, 1.16), c: b, at: [q * 0.53, 1.07, -0.66] }, { g: BX(0.02, 2.04, 1.1), c: NAVY, at: [q * 0.485, 1.05, -0.64] });
  return o;
});
const leafGeo = (c: Col) => build(`mh-leaf-${c}`, () => {
  const [a, b, l] = COL[c], o: Part[] = [{ g: BX(0.9, 1.97, 0.07, 0.015), c: a, at: [0.45, 1.03, 0] }, { g: BX(0.68, 0.6, 0.1, 0.014), c: l, at: [0.45, 0.46, 0] }, { g: BX(0.68, 0.92, 0.1, 0.014), c: l, at: [0.45, 1.44, 0] }, { g: BX(0.02, 1.97, 0.075), c: b, at: [0.892, 1.03, 0] }];
  for (const z of [-1, 1]) o.push({ g: sp(), c: GOLD, at: [0.835, 0.88, z * 0.075], s: [0.045, 0.045, 0.04] });
  return o;
});
const BULBS: V3[] = [...Array.from({ length: 9 }, (_, i) => [-0.51, 0.18 + i * 0.235, 0.105] as V3), ...Array.from({ length: 5 }, (_, i) => [-0.34 + 0.17 * i, 2.13, 0.115] as V3), ...Array.from({ length: 9 }, (_, i) => [0.51, 0.18 + (8 - i) * 0.235, 0.105] as V3)];
const LIT = clay("#FFF7DC", { emissive: "#FFE9A0", glow: 1.1 }), DARK = clay("#D9C79A", { rough: 0.4 });
// the low booth of the three cases: mostly window
const LH = 1.62;
const lowShell = (c: Col) => build(`mh-low-${c}`, () => {
  const [a, b] = COL[c], o: Part[] = [{ g: BX(1.14, 0.13, 0.2, 0.03), c: a, at: [0, LH - 0.05, 0] }, { g: BX(1.22, 0.07, 0.28, 0.025), c: GOLD, at: [0, LH + 0.045, 0] }, { g: BX(1.1, LH - 0.06, 0.05), c: b, at: [0, LH / 2, -1.25] }, { g: BX(1.1, 0.06, 1.2), c: b, at: [0, LH - 0.03, -0.65] }, { g: BX(0.98, LH - 0.1, 0.02), c: "#4353A0", at: [0, LH / 2, -1.2] }, { g: BX(0.98, 0.04, 1.2), c: "#6E7CC4", at: [0, 0.02, -0.62] }];
  for (const q of [-1, 1]) o.push({ g: BX(0.12, LH, 0.18, 0.03), c: a, at: [q * 0.51, LH / 2, 0] }, { g: BX(0.06, LH - 0.06, 1.16), c: b, at: [q * 0.53, LH / 2, -0.66] }, { g: BX(0.02, LH - 0.1, 1.1), c: NAVY, at: [q * 0.485, LH / 2, -0.64] });
  return o;
});
const lowLeaf = (c: Col) => build(`mh-lowleaf-${c}`, () => {
  const [a, b, l] = COL[c];
  return [{ g: BX(0.9, 0.4, 0.07, 0.015), c: a, at: [0.45, 0.23, 0] }, { g: BX(0.9, 0.1, 0.07, 0.015), c: a, at: [0.45, 1.46, 0] }, { g: BX(0.09, 1.1, 0.07, 0.015), c: a, at: [0.045, 0.96, 0] }, { g: BX(0.09, 1.1, 0.07, 0.015), c: a, at: [0.855, 0.96, 0] }, { g: BX(0.7, 0.22, 0.1, 0.012), c: l, at: [0.45, 0.21, 0] }, { g: BX(0.8, 0.045, 0.11, 0.015), c: "#FFFFFF", at: [0.45, 0.42, 0] }, { g: BX(0.8, 0.045, 0.11, 0.015), c: "#FFFFFF", at: [0.45, 1.41, 0] },
    { g: BX(0.045, 1.0, 0.11, 0.015), c: "#FFFFFF", at: [0.09, 0.915, 0] }, { g: BX(0.045, 1.0, 0.11, 0.015), c: "#FFFFFF", at: [0.81, 0.915, 0] }, { g: sp(), c: GOLD, at: [0.84, 0.32, 0.075], s: [0.04, 0.04, 0.035] }, { g: BX(0.02, 1.5, 0.075), c: b, at: [0.892, 0.77, 0] }];
});
const Low: React.FC<{ at: V3; col: Col; open: number; shut: number; hop: number; hl?: number; children: React.ReactNode }> = ({ at, col, open, shut, hop, hl = 0, children }) => (
  <group position={[at[0], at[1] + hop, at[2]]} dispose={null}>
    <Built g={lowShell(col)} mat={painted(0.55, { coat: 0.2 })} /><group position={[0, 0, -0.62]}>{children}</group>
    {hl > 0.05 ? [[0, LH + 0.12, 1.36, 0.075], [0, 0.03, 1.36, 0.075], [-0.645, LH / 2 + 0.07, 0.075, LH + 0.1], [0.645, LH / 2 + 0.07, 0.075, LH + 0.1]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.13]} size={[w, h, 0.05]} r={0.025} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: Math.round(hl * 5) / 8 })} shadow={false} />) : null}
    <group position={[-0.45, 0, 0]} rotation={[0, -1.62 * open, 0]}><Built g={lowLeaf(col)} mat={painted(0.5, { coat: 0.25 })} />
      {shut > 0.02 ? <group position={[0.45, 1.41, 0]} scale={[1, shut, 1]}><RBox at={[0, -0.495, 0]} size={[0.7, 0.99, 0.03]} r={0.01} mat={clay(COL[col][2], { rough: 0.7 })} />{shut > 0.95 ? <Words at={[0, -0.49, 0.018]} h={1.0} color="#FFFFFF">?</Words> : null}</group> : null}</group>
  </group>
);
type BoothP = { at: V3; yaw?: number; s?: number; n?: number; sign?: number; col?: Col; open?: number; max?: number; t: number; bulbs?: number; hop?: number; children?: React.ReactNode };
// open 0-1: the leaf swings to `max` radians; bulbs 1 running, 2 all lit
const Booth: React.FC<BoothP> = ({ at, yaw = 0, s = 1, n, sign = 1, col = "other", open = 0, max = 1.92, t, bulbs = 1, hop = 0, children }) => {
  const lit = (i: number) => bulbs > 1.5 || (i + Math.floor(t * 7)) % 3 === 0;
  return (
    <group position={[at[0], at[1] + hop, at[2]]} rotation={[0, yaw, 0]} scale={s} dispose={null}>
      <Built g={shellGeo(col)} mat={painted(0.55, { coat: 0.2 })} />
      {bulbs > 0.5 ? <><Swarm r={0.026} max={BULBS.length} shadow={false} mat={LIT} pts={BULBS.map((p, i) => ({ p, r: lit(i) ? 0.028 : 0 }))} /><Swarm r={0.026} max={BULBS.length} shadow={false} mat={DARK} pts={BULBS.map((p, i) => ({ p, r: lit(i) ? 0 : 0.025 }))} /></> : null}
      {n && sign > 0.02 ? <group position={[0, 2.5, 0.02]} scale={sign}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal(GOLD)} castShadow><cylinderGeometry args={[0.265, 0.265, 0.1, 44]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={clay("#FFFDF6", { rough: 0.6 })}><cylinderGeometry args={[0.225, 0.225, 0.1, 44]} /></mesh><Words at={[0, 0, 0.07]} h={0.5}>{String(n)}</Words></group> : null}
      <group position={[0, 0, -0.62]}>{children}</group>
      <group position={[-0.45, 0, 0.0]} rotation={[0, -max * open, 0]}>
        <Built g={leafGeo(col)} mat={painted(0.5, { coat: 0.25 })} /><Words at={[0.45, 1.44, 0.054]} h={1.0} color="#FFFFFF">?</Words>
      </group>
    </group>
  );
};
const knobAt = (x: number, open: number, max = 1.92): V3 => [x - 0.45 + 0.835 * Math.cos(max * open), 0.88, 0.835 * Math.sin(max * open) + 0.1 * Math.cos(max * open)];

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
const SHUT: EyesP = { open: 0, pitch: Math.PI, lash: true };
// a point of the world in the frame of a person who stands at `at` with this yaw
const local = (at: V3, yaw: number, p: V3): V3 => { const x = p[0] - at[0], z = p[2] - at[2], c = Math.cos(yaw), s = Math.sin(yaw); return [c * x - s * z, p[1] - at[1], s * x + c * z]; };
const Suit: React.FC = () => (
  <>
    {[-1, 1].map((q) => <group key={q}><RBox at={[q * 0.052, 0.375, 0.128]} size={[0.052, 0.22, 0.02]} r={0.009} rot={[-0.06, q * 0.2, -q * 0.3]} mat={gloss("#2F2A3D")} />
      <Ball at={[q * 0.046, 0.487, 0.105]} r={[0.045, 0.03, 0.022]} rot={[0, 0, q * 0.25]} mat={gloss(LOSE)} /></group>)}
    <Ball at={[0, 0.487, 0.115]} r={[0.02, 0.022, 0.02]} mat={gloss("#9E1830")} />
    {[0.2, 0.12].map((y) => <Ball key={y} at={[0, y, 0.133]} r={[0.013, 0.013, 0.007]} mat={gloss("#2F2A3D")} shadow={false} />)}
    <RBox at={[0.115, 0.4, 0.118]} size={[0.05, 0.035, 0.02]} r={0.006} rot={[0, 0.45, 0.1]} mat={clay(PICK)} />
  </>
);
const HAIR = gloss("#2C2430", { rough: 0.38 });
const HostHead: React.FC<{ blind?: number }> = ({ blind = 0 }) => (
  <>
    {/* a wave of hair and a moustache */}
    <Ball at={[0, 0.0, -0.065]} r={[0.206, 0.2, 0.165]} mat={HAIR} />{[-1, 1].map((q) => <Ball key={q} at={[q * 0.188, 0.055, 0.015]} r={[0.03, 0.085, 0.055]} mat={HAIR} />)}
    {[[-0.1, 0.19, 0.1, 0.085, -0.1], [0.0, 0.225, 0.105, 0.1, 0.15], [0.1, 0.2, 0.09, 0.08, 0.5]].map(([x, y, z, q, a], i) => <Ball key={i} at={[x, y, z]} r={[q, 0.062, 0.095]} rot={[0.3, 0, a]} mat={HAIR} />)}
    <Seg a={[-0.03, 0.283, 0.12]} b={[0.09, 0.262, 0.155]} r={0.011} mat={clay("#F4F1EC", { rough: 0.5 })} shadow={false} />
    {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.012, -0.058, 0.2]} b={[q * 0.062, -0.066, 0.188]} r={0.0145} r2={0.0115} mat={clay("#2C2430")} shadow={false} /><Seg a={[q * 0.062, -0.066, 0.188]} b={[q * 0.098, -0.034, 0.168]} r={0.0115} r2={0.004} mat={clay("#2C2430")} shadow={false} /></group>)}
    {blind > 0.02 ? <group position={[0, lerp(0.34, 0.03, blind), 0]}><mesh material={clay(LOSE, { rough: 0.8, side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.236, 0.236, 0.14, 48, 1, true]} /></mesh><mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#B71E36")}><torusGeometry args={[0.236, 0.007, 8, 48]} /></mesh><mesh position={[0, -0.07, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#B71E36")}><torusGeometry args={[0.236, 0.007, 8, 48]} /></mesh>
      {[-1, 1].map((q) => <Seg key={q} a={[0.0, 0, -0.225]} b={[q * 0.09, -0.12, -0.27]} r={0.02} r2={0.035} mat={clay(LOSE, { rough: 0.8 })} />)}</group> : null}
  </>
);
const Host: React.FC<Omit<PeopleP, "look" | "onHead" | "onTorso"> & { blind?: number }> = ({ blind = 0, ...p }) => <People {...p} look={HOST} onTorso={<Suit />} onHead={<HostHead blind={blind} />} />;
// the host's secret card: a question mark outside, a glow inside
const Card: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[0.24, 0.32, 0.012]} r={0.005} mat={clay("#FFFFFF")} /><RBox at={[0, 0, 0.004]} size={[0.2, 0.28, 0.012]} r={0.005} mat={clay("#8A6FC2")} /><Words at={[0, 0.0, 0.0115]} h={0.3} color="#FFFFFF">?</Words><RBox at={[0, 0, -0.005]} size={[0.21, 0.29, 0.006]} r={0.002} mat={clay("#FFF3C0", { emissive: "#FFE07A", glow: 1.1 })} shadow={false} /></group>
);

// ================================================================ the stage
const WINE = "#A2334F";
const curtainGeo = () => once("mh-curtain", () => {
  const g = new THREE.PlaneGeometry(12, 7, 420, 1), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setZ(i, 0.1 * Math.sin(x * 8.5) + 0.035 * Math.sin(x * 19 + 1)); }
  g.computeVertexNormals();
  return g;
});
const stageGeo = () => build("mh-stage", () => {
  const o: Part[] = [{ g: BX(12, 0.16, 4.8, 0.04), c: "#E9BE8D", at: [0, -0.08, 0.1] }, { g: BX(12, 1.6, 0.1), c: "#7C2640", at: [0, -0.9, 2.42] }, { g: BX(12, 0.07, 0.14, 0.03), c: GOLD, at: [0, -0.15, 2.5] }];
  for (let i = 0; i < 9; i++) o.push({ g: BX(12, 0.003, 0.014), c: "#D3A472", at: [0, 0.0015, -2.0 + 0.5 * i] });
  return o;
});
const LINE = (n: number, x0: number, x1: number, y: number, sag: number, z: number): V3[] => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [lerp(x0, x1, u), y - sag * Math.sin(Math.PI * u), z] as V3; });
const GARL = [...LINE(9, -3.4, -1.13, 3.28, 0.26, -1.7), ...LINE(9, -1.13, 1.13, 3.28, 0.26, -1.7).slice(1), ...LINE(9, 1.13, 3.4, 3.28, 0.26, -1.7).slice(1)];
const FOOT = Array.from({ length: 25 }, (_, i) => [-3.6 + 0.3 * i, -0.32, 2.5] as V3);
const Stage: React.FC<{ t: number }> = ({ t }) => {
  const on = (i: number) => (i + Math.floor(t * 4)) % 2 === 0;
  const all = [...GARL, ...FOOT];
  return (
    <group dispose={null}>
      <mesh geometry={curtainGeo()} position={[0, 3.4, -2.15]} scale={[1, 1.4, 1]} material={clay(WINE, { rough: 0.8 })} receiveShadow />
      <Built g={stageGeo()} mat={painted(0.45, { coat: 0.25 })} />
      <Tube name="mh-wire" pts={GARL.map((p) => [p[0], p[1] + 0.05, p[2]] as V3)} r={0.009} mat={clay("#5E1C31")} shadow={false} />
      <Swarm max={all.length} shadow={false} mat={LIT} pts={all.map((p, i) => ({ p, r: on(i) ? 0.05 : 0 }))} /><Swarm max={all.length} shadow={false} mat={clay("#E8A95A", { rough: 0.4 })} pts={all.map((p, i) => ({ p, r: on(i) ? 0 : 0.045 }))} />
    </group>
  );
};
const Show: React.FC<StudioProps & { t: number }> = ({ t, children, ...p }) => <Studio at={[0, 1, 0]} area={3.4} floor={false} bg="#8E2B45" light={2.5} ambient={0.82} shade={0.75} keyDir={[-2.6, 6.4, 5.4]} {...p}><Stage t={t} />{children}</Studio>;
// an arrow that jumps from one door to another; the curve is fixed by its ends
const Leap: React.FC<{ a: V3; b: V3; h: number; k: number; color?: string; r?: number }> = ({ a, b, h, k, color = "#FFFFFF", r = 0.042 }) => {
  if (k <= 0.04) return null;
  const pts: V3[] = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + h * Math.sin(Math.PI * u), lerp(a[2], b[2], u)]; }), e = 0.9 * clamp01(k);
  const p = curveAt(pts, e), d = curveAt(pts, Math.min(1, e + 0.02)).sub(curveAt(pts, Math.max(0, e - 0.02))).normalize(), m = clay(color, { rough: 0.4, emissive: color, glow: 0.35 });
  return <group><Tube name={`mh-leap|${a.join()}|${b.join()}|${h}`} pts={pts} r={r} to={e} mat={m} /><Ball at={pts[0]} r={r} mat={m} /><mesh position={p.clone().addScaledVector(d, r * 1.6)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)} material={m} castShadow><coneGeometry args={[r * 3, r * 5.4, 30]} /></mesh></group>;
};
const MINE: V3 = [BXS[0], 0.32, 0.14];
const Mine: React.FC<{ view: View; on: number; size?: number; p?: V3; dy?: number }> = ({ view, on, size = 42, p = MINE, dy = 0 }) => <Tag p={p} view={view} on={on} size={size} bg={PICK} dy={dy}>քո ընտրածը</Tag>;

// ================================================================ hook
const HP: V3 = [2.0, 0, 0.85]; // the host's place
const YP: V3 = [-1.98, 0, 0.95]; // yours
const showOff = (t: number, k = 1): ToyPose => ({ side: -0.03, arms: [{ to: mix3([-0.26, 0.85, 0.12], [-0.45, 1.02 + 0.02 * Math.sin(t * 5), 0.2], k), pole: [-0.6, -1, 0] }, { to: [0.16, 1.24, 0.24], pole: [0.9, -0.7, -0.1] }], head: { yaw: -0.25 * k, roll: -0.06 }, face: { smile: 1, brow: 0.7, blush: 0.5 } });
const MICH: HandSpec = { i: 1, dir: [-0.5, 0.75, 0.3], up: [0.6, 0.2, 0.7], pose: "fist" };
const Mic: React.FC<{ pose: ToyPose }> = ({ pose }) => { const w = wrists(pose, [0, 0, 0], 0)[1].c, a: V3 = [w[0] - 0.045, w[1] + 0.02, w[2] + 0.04]; return <><Seg a={a} b={[a[0] - 0.03, a[1] + 0.13, a[2] + 0.0]} r={0.017} mat={clay("#3B3642", { rough: 0.4 })} /><Ball at={[a[0] - 0.038, a[1] + 0.165, a[2]]} r={0.038} mat={metal("#9AA3AE", { rough: 0.5 })} /></>; };
const Open: React.FC<ShotP> = ({ t, T }) => {
  const c0 = T.goats + 0.3, k = 1 - Math.min(1, Math.max(0, t - c0) / 0.2) ** 2, sh = clamp01((t - c0 - 0.26) / 0.85), pick = t > T.first - 0.3, sg = pop(t, T.you + 0.1);
  // two quick swaps of closed booths, like cups over a ball
  const spot = (i: number): V3 => {
    let x = [0, 1, 2][i], z = 0, px = x; const u = sh * 2;
    const sw = (a: number, b: number, q: number) => { if (px !== a && px !== b) return; const f = px === a ? 1 : -1, e = smooth(q); x = px + f * e; z = f * 0.72 * Math.sin(Math.PI * e); if (q >= 1) { px += f; x = px; z = 0; } };
    sw(0, 1, clamp01(u)); if (u > 1) sw(1, 2, clamp01(u - 1));
    return sh >= 1 ? [BXS[i], 0, 0] : [BXS[0] + 1.24 * x, 0, z];
  };
  const wk = clamp01((t - T.you + 0.75) / 1.15), hx = lerp(-3.5, YP[0], wk), arrive = smooth((t - T.you - 0.35) / 0.35), yaw = lerp(Math.PI / 2, 0.35, arrive), at: V3 = [hx, 0, YP[2]];
  const wp = walk(((hx + 3.5) / 0.92), 0.92), gest = smooth((t - T.first + 0.35) / 0.3), tgt = local(at, yaw, [-1.55, 1.42, 0.35]);
  const pose: ToyPose = arrive < 0.5 ? { ...wp, face: { smile: 0.6 } } : { arms: [{ swing: 0.03, bend: 0.2 }, { to: mix3([0.27, 0.82, 0.08], tgt, gest), pole: [1, -0.7, -0.2] }], head: { yaw: 0.35 * (1 - gest) }, face: { smile: 0.9, brow: 0.5 } };
  const cam = shotAt(t, [{ at: 0, c: [0.13, 1.4, 0], h: 3.86, yaw: 0.05, pitch: 0.12 }, { at: 0, dur: 5, c: [0.12, 1.4, 0], h: 3.76, yaw: -0.05 }, { at: c0, dur: 0.9, c: [-0.05, 1.42, 0], h: 4.25, yaw: 0.0 }, { at: T.first - 0.4, dur: 1.2, c: [-0.32, 1.36, 0], h: 3.7, yaw: 0.05 }]);
  const flash = t < T.prize - 0.1 ? 0.35 : 0.55 + 0.45 * Math.sin((t - T.prize) * 11), baaA = Math.max(bump(t, T.goats - 0.05, 0.7), 0.0), baaB = bump(t, T.goats + 0.08, 0.6);
  const hp = showOff(t);
  return (
    <>
      <Show t={t} view={cam}>
        {[0, 1, 2].map((i) => <Booth key={i} at={spot(i)} n={i + 1} sign={sg} col={i === 0 && pick ? "pick" : "other"} open={k} max={1.66} t={t} bulbs={i === 0 && pick ? 2 : 1} hop={i === 0 ? 0.06 * bump(t, T.first - 0.3, 0.35) : 0}>
          {k > 0.02 || (sh > 0 && sh < 1) ? (i === 1 ? <group rotation={[0, 0.24 * Math.sin(t * 1.7), 0]}><Podium h={0.34} /><Car at={[0, 0.38 + 0.11 * Math.abs(Math.sin((t - T.prize) * 7)) * clamp01((t - T.prize + 0.05) / 0.1) * (1 - ramp(t, T.prize + 1.0, 0.4)), 0]} s={0.98} lights={flash} /></group> : <Goat at={[0, 0.04, (0.22 + 0.12 * (i ? baaB : baaA)) * k - 0.12 * (1 - k)]} s={1.2} i={i ? 1 : 0} t={t} yaw={i ? -0.2 : 0.2} baa={i ? baaB : baaA} turn={0.12 * Math.sin(t * 1.4 + i)} open={i ? 0.62 : 0.85} />) : null}
        </Booth>)}
        <Confetti at={[0, 1.7, 0.5]} t={t} t0={T.prize} n={60} s={1.1} seed="pr" />
        <Host at={HP} yaw={-0.35} pose={hp} hands={[{ i: 0, dir: [-0.9, 0.35, 0.3], up: [0.1, 0.7, -0.6], pose: "open" }, MICH]} eyes={{ yaw: -0.2 }}><Mic pose={hp} /></Host>
        {wk > 0 ? <People at={at} yaw={yaw} look={HERO} pose={pose} hands={arrive < 0.5 ? [] : [{ i: 1, dir: [0.5, 0.35, -0.7], up: [0, 0.8, 0.5], pose: "open" }]} eyes={{ yaw: 0.35 * (1 - gest) }} /> : null}
      </Show>
      <Mine view={cam} on={pop(t, T.first - 0.15)} />
    </>
  );
};

// ================================================================ host: he knows
const Knows: React.FC<ShotP> = ({ t, T }) => {
  const rd = smooth((t - T.host.start + 0.15) / 0.5), wink = bump(t, T.where + 0.2, 0.45), fold = smooth((t - T.where - 0.1) / 0.4), at: V3 = [0.62, 0, 1.0];
  const cam = shotAt(t, [{ at: 0, c: [0.52, 1.44, 1], h: 1.5, yaw: 0.22, pitch: 0.04 }, { at: T.host.start - 0.1, dur: 2.9, c: [0.58, 1.47, 1], h: 1.22, yaw: -0.1 }]);
  const hand: V3 = mix3([-0.02, 1.08, 0.36], [0.05, 0.98, 0.3], fold), temple: V3 = [0.27, 1.5, 0.17];
  const pose: ToyPose = { side: 0.03, arms: [{ to: hand, pole: [-1, -0.8, 0] }, { to: mix3([0.27, 0.84, 0.1], temple, fold), pole: [1, -0.7, 0.2] }], head: { pitch: lerp(0.24 * rd, 0.0, fold), yaw: -0.06, roll: -0.08 * fold }, face: { smile: lerp(0.2, 1, Math.max(fold, smooth((t - T.knows) / 0.3))), brow: 0.4 + 0.7 * bump(t, T.knows, 0.8) + 0.3 * fold, blush: 0.6 } };
  const w = wrists(pose, [0, 0, 0], 0)[0].c, b = pop(t, T.knows + 0.1);
  return (
    <>
      <Show t={t} view={cam} area={2.4} at={[0.6, 1.2, 0.8]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} sign={0} col={i ? "other" : "pick"} t={t} bulbs={i ? 1 : 2} />)}
        <Host at={at} pose={pose} hands={[{ i: 0, dir: [0.75, 0.6, 0.1], up: [-0.2, -0.1, 1], pose: "open" }, { i: 1, dir: [-0.3, 0.85, 0], up: [1, 0.2, 0.2], pose: "point" }]} eyes={{ pitch: lerp(-0.4 * rd, 0, fold), yaw: -0.05, each: [1, 1 - wink] }}><Card at={[w[0] + 0.05, w[1] + 0.17, w[2] + 0.02]} rot={[-0.35, 0.12, 0.05]} s={0.95} /></Host>
      </Show>
      {[[668, 610, 17], [702, 566, 25]].map(([x, y, r], i) => <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "#FFFDF6", border: "5px solid #2E2933", boxSizing: "border-box", transform: `scale(${clamp01(pop(t, T.knows + 0.04 * i))})` }} />)}
      <Peep x={802} y={432} w={250} h={250} round on={b} bg="#FFFDF6" line="#2E2933" border={7} view={{ pos: [0.9, 1.0, 3.2], look: [0, 0.44, 0], fov: 21 }} at={[0, 0, 0]} area={1}><Car yaw={0.25 + 0.3 * Math.sin(t * 2)} lights={0.8} /></Peep>
      <Tag x={430} y={250} on={pop(t, T.knows)} size={80} bg="#FFFFFF">գիտի</Tag>
    </>
  );
};

// ================================================================ host: he opens a door with a goat
const D3 = BXS[2];
const Baa: React.FC<{ p: { x: number; y: number }; k: number }> = ({ p, k }) => k <= 0.02 ? null : <div style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%,-50%) rotate(-12deg) scale(${Math.min(1.1, k)})`, fontFamily: FONT, fontWeight: 900, fontSize: 84, color: "#FFFFFF", textShadow: RIMT, whiteSpace: "nowrap" }}>Մե՜</div>;
const Reveal: React.FC<ShotP> = ({ t, T }) => {
  const wk = smooth((t - T.yours - 0.1) / (T.opens - T.yours - 0.15)), hx = lerp(0.62, 2.02, wk), at: V3 = [hx, 0, lerp(1.0, 0.62, wk)], moving = wk > 0 && wk < 0.97;
  const op = smooth((t - T.behind + 0.25) / 0.75), pull = t > T.opens + 0.15, let_ = smooth((t - T.behind - 0.28) / 0.35), off = smooth((t - T.offers + 0.1) / 0.4), out = smooth((t - T.goat + 0.35) / 0.6), baa = bump(t, T.goat - 0.05, 0.75);
  const yaw = moving ? Math.PI / 2 * 0.8 : lerp(-1.05, -0.42, off), wp = walk(wk * 1.5, 0.92);
  const kn = local(at, yaw, knobAt(D3, op)), gst = local(at, yaw, [D3 + 0.35, 1.02, 0.75]), toD2 = local(at, yaw, [0.9, 1.35, 0.9]);
  const pose: ToyPose = moving ? { ...wp, face: { smile: 1, brow: 0.5 }, head: { yaw: -0.5 } } : { lean: 0.08 * (1 - let_), arms: [{ to: mix3(mix3(pull ? kn : [-0.27, 0.9, 0.1], gst, let_), toD2, off), pole: [-1, -0.8, 0] }, { to: [0.24, 0.86, 0.1], pole: [1, -0.6, 0] }], head: { yaw: lerp(-0.1, -0.35, off) + 0.45 * let_ * (1 - off) }, face: { smile: 1, brow: 0.6 + 0.4 * bump(t, T.goat, 0.8) } };
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.4, 0], h: 4.15, yaw: -0.05, pitch: 0.12 }, { at: T.opens - 0.35, dur: 1.0, c: [1.12, 1.18, 0.1], h: 2.75, yaw: -0.2, pitch: 0.08 }, { at: T.behind + 0.5, dur: 1.4, c: [1.12, 1.16, 0.1], h: 2.55, yaw: -0.08 }, { at: T.offers - 0.35, dur: 0.8, c: [-0.08, 1.46, 0], h: 4.05, yaw: 0.03, pitch: 0.12 }]);
  const pulse = (i: number) => i && t < T.opens ? 0.05 * bump(t, T.yours + 0.35 + 0.18 * i, 0.35) : 0;
  const ahead = smooth((t - T.offers) / 0.4), hy = 0.3 + 0.35 * ahead;
  return (
    <>
      <Show t={t} view={cam}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i ? "other" : "pick"} open={i === 2 ? op : 0} t={t} bulbs={i === 0 ? 2 : i === 1 && t > T.change ? 2 : 1} hop={pulse(i) + (i === 1 ? 0.05 * bump(t, T.change, 0.4) : 0)}>
          {i === 2 ? <Goat at={[0.02, 0.04, 0.05 + 0.62 * out]} s={1.2} i={1} t={t} yaw={-0.12} baa={baa} gait={out > 0 && out < 1 ? out * 1.5 : 0} turn={-0.35 * bump(t, T.goat + 0.75, 1.6)} open={lerp(0.95, 0.7, ramp(t, T.goat + 0.5, 0.4))} /> : null}
        </Booth>)}
        <Host at={at} yaw={yaw} pose={pose} hands={moving ? [] : [{ i: 0, dir: let_ > 0.5 ? (off > 0.5 ? [-0.9, 0.3, 0.3] : [-0.7, 0.1, 0.7]) : [-0.2, 0.1, 1], up: let_ > 0.5 ? [0.1, -0.8, 0.4] : [0, 1, 0], pose: let_ > 0.5 ? "open" : "fist" }]} eyes={{ yaw: -0.25 * off }} />
        <People at={YP} yaw={hy} look={HERO} pose={{ arms: [{ swing: 0.03, bend: 0.2 }, { to: mix3([0.27, 0.83, 0.08], [0.1, 1.47, 0.24], ahead), pole: [1, -0.8, 0] }], head: { yaw: 0.35 }, face: { smile: lerp(0.5, 0.05, ahead), brow: 0.3 + 0.6 * bump(t, T.goat, 0.9) } }} eyes={{ yaw: 0.35 }} hands={ahead > 0.5 ? [{ i: 1, dir: [-0.6, 0.8, -0.1], up: [0.3, 0.3, 1], pose: "open" }] : []} />
        <Leap a={[BXS[0], 2.86, 0.1]} b={[BXS[1], 2.86, 0.1]} h={0.36} k={smooth((t - T.change + 0.35) / 0.5)} />
      </Show>
      <Mine view={cam} on={t < T.opens - 0.2 || t > T.offers ? 1 : 0} />
      {t > T.goat - 0.05 && t < T.offers - 0.3 ? <Baa p={screenOf([D3 - 0.62, 1.62, 0.75], cam)} k={pop(t, T.goat - 0.05) * (1 - ramp(t, T.goat + 0.75, 0.3))} /> : null}
      <Tag x={540} y={236} on={pop(t, T.change - 0.2)} size={70}>փոխե՞լ</Tag>
    </>
  );
};

// ================================================================ choose, half
const Third: React.FC<{ t: number; i?: number; goat?: Partial<GoatP> }> = ({ t, goat = {} }) => <Goat at={[0.02, 0.04, 0.62]} s={1.2} i={1} t={t} yaw={-0.12} open={0.7} {...goat} />;
const Choose: React.FC<ShotP> = ({ t, T }) => {
  const s = pop(t, T.stay - 0.05), w = pop(t, T.swap - 0.05), wait = t > T.swap + 0.75, side = wait ? Math.sin((t - T.swap - 0.75) * 5.2) : t > T.swap - 0.2 ? 1 : t > T.stay - 0.2 ? -1 : 0.7 * Math.sin(t * 2.6), sd = side;
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.4, 0], h: 4.0, yaw: 0.02, pitch: 0.12 }, { at: T.choose.start, dur: 5.6, c: [-0.5, 1.36, 0], h: 3.1, yaw: -0.02 }]);
  const pose: ToyPose = { arms: [{ to: [-0.17, 0.98, 0.2], pole: [-1, -0.4, 0] }, { to: [0.03, 1.44, 0.23], pole: [1, -0.9, 0.1] }], head: { yaw: 0.45 * sd, roll: 0.06 * sd, pitch: 0.02 }, face: { smile: -0.15, brow: 0.5, worry: 0.6, sweat: t * 0.7 } };
  return (
    <>
      <Show t={t} view={cam}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i ? "other" : "pick"} open={i === 2 ? 1 : 0} t={t} bulbs={i === 2 ? 1 : i === (side < 0 ? 0 : 1) ? 2 : 1} hop={i < 2 ? 0.06 * bump(t, T.two - 0.05 + 0.16 * i, 0.35) + 0.06 * bump(t, i ? T.swap : T.stay, 0.35) : 0}>{i === 2 ? <Third t={t} goat={{ turn: -0.45 }} /> : null}</Booth>)}
        <People at={[-0.62, 0, 1.15]} look={HERO} pose={pose} eyes={{ yaw: 0.5 * sd }} hands={[{ i: 0, dir: [0.9, 0.1, 0.3], up: [0, 0.3, 1], pose: "open" }, { i: 1, dir: [-0.35, 0.9, 0.05], up: [0.2, 0, 1], pose: "open" }]} />
      </Show>
      <Tag p={[BXS[0] - 0.12, 0.62, 0.14]} view={cam} on={s * (1 + 0.06 * Math.max(0, wait ? -side : 0))} size={56} bg={PICK}>մնա՞լ</Tag>
      <Tag p={[BXS[1] + 0.14, 0.62, 0.14]} view={cam} on={w * (1 + 0.06 * Math.max(0, wait ? side : 0))} size={56} bg="#9CC8F7">փոխե՞լ</Tag>
      <Mine view={cam} p={[BXS[0], 2.92, 0]} on={1} size={40} />
    </>
  );
};
const CROWD: Body[] = Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, i) => ({ x: -2.0 + 0.8 * i + (r % 2 ? 0.38 : 0), z: -r * 0.85, y: r * 0.42, s: 0.95 + 0.12 * random(`cs${r}${i}`), yaw: 0.25 * (random(`cy${r}${i}`) - 0.5), id: r * 10 + i }))).flat();
const SIGNS = [[0, 1], [0, 4], [1, 2], [1, 0], [2, 3], [2, 1], [2, 5], [3, 0], [3, 2], [3, 4], [4, 1], [4, 3]].map(([r, i], k) => ({ b: CROWD[r * 6 + i], k }));
const Board: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => s <= 0.02 ? null : <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[0.66, 0.42, 0.03]} r={0.012} mat={clay("#2E2933")} /><RBox at={[0, 0, 0.006]} size={[0.61, 0.37, 0.03]} r={0.01} mat={clay("#FFFFFF", { rough: 0.8 })} /><Words at={[0, 0, 0.024]} h={0.42}>1/2</Words></group>;
const Many: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.75, -1], h: 3.0, yaw: 0.12, pitch: 0.2 }, { at: T.half.start - 0.1, dur: 2.6, c: [0, 1.95, -1], h: 3.7, yaw: -0.08 }]);
  const say = (i: number) => Math.max(0, Math.sin(t * 9 + i * 1.7)) * 0.05;
  return (
    <>
      <Studio view={cam} at={[0, 1.6, -1.5]} area={3.4} floor={false} bg="#7C2640" light={2.5} ambient={0.85} shade={0.7} keyDir={[-2.4, 6, 6]}>
        <RBox at={[0, 2.5, -4.6]} size={[12, 9, 0.1]} mat={clay("#8E2B45", { rough: 0.9 })} shadow={false} />
        {[0, 1, 2, 3, 4].map((r) => <RBox key={r} at={[0, r * 0.42 - 0.31, -r * 0.85]} size={[8, 0.6, 0.86]} r={0.02} mat={clay(r % 2 ? "#6E2239" : "#7A2741")} />)}
        <Folk people={CROWD} hop={say} />
        {SIGNS.map(({ b, k }) => { const u = pop(t, T.half.start + 0.02 + 0.13 * k), y = (b.y ?? 0) + say(CROWD.indexOf(b)); return u <= 0.02 ? null : <group key={k} position={[b.x + 0.24, y + 0.75 + 1.0 * Math.min(1.1, u), b.z + 0.22]} rotation={[0, 0, 0.07 * Math.sin(t * 5 + k)]}><RBox at={[0, -0.42, -0.02]} size={[0.035, 0.9, 0.03]} r={0.01} mat={clay("#C9A27A")} /><Board at={[0, 0.12, 0]} s={0.86} /></group>; })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.noDiff - 0.1)} size={56}>տարբերություն չկա</Tag>
    </>
  );
};
const Half: React.FC<ShotP> = ({ t, T }) => {
  const no = clamp01((t - T.but - 0.02) / 0.4), fall = Math.max(0, t - T.but - 0.55), cam = shotAt(t, [{ at: 0, c: [-0.35, 1.38, 0], h: 3.9, yaw: -0.04, pitch: 0.12 }, { at: T.twoD - 0.1, dur: 4.2, c: [-0.6, 1.36, 0], h: 3.05, yaw: 0.02 }]);
  const bp = (i: number): V3 => [BXS[i], 1.42 - 2.4 * fall * fall, 0.12 + 0.25 * fall], up = [pop(t, T.h12 - 0.15), pop(t, T.h12 + 0.12)];
  return (
    <>
      <Show t={t} view={cam}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i ? "other" : "pick"} open={i === 2 ? 1 : 0} t={t} bulbs={i < 2 ? 2 : 1} hop={i < 2 ? 0.07 * bump(t, T.twoD - 0.02 + 0.14 * i, 0.35) : 0}>{i === 2 ? <Third t={t} goat={{ turn: -0.5, nod: 0.1 }} /> : null}</Booth>)}
        {[0, 1].map((i) => <Board key={i} at={bp(i)} rot={[0, 0, (i ? -1 : 1) * 1.6 * fall]} s={1.25 * up[i]} />)}
        <People at={[-0.62, 0, 1.0]} scale={0.98} look={HERO} pose={{ arms: [{ to: [-0.4, 1.16, 0.2], pole: [-0.6, -1, 0] }, { to: [0.4, 1.16, 0.2], pole: [0.6, -1, 0] }], head: { roll: 0.12, yaw: 0.1 * Math.sin(t * 2) }, face: { smile: no > 0.3 ? -0.4 : 0.1, brow: 0.9, worry: no > 0.3 ? 0.5 : 0 } }} hands={[{ i: 0, dir: [-0.9, 0.2, 0.5], up: [0, -1, 0.2], pose: "open" }, { i: 1, dir: [0.9, 0.2, 0.5], up: [0, -1, 0.2], pose: "open" }]} eyes={{ yaw: no > 0.3 ? 0.4 * Math.sin(t * 9) : 0 }} />
      </Show>
      {[0, 1].map((i) => { const p = screenOf([BXS[i], 1.42, 0.12], cam); return <Cross key={i} x={p.x} y={p.y} r={76} k={clamp01(no * 1.6 - 0.5 * i)} />; })}
      <Mine view={cam} p={[BXS[0], 2.92, 0]} on={t < T.so ? 1 : 1 - ramp(t, T.so, 0.3)} size={40} />
      <Tag x={540} y={236} on={pop(t, T.but + 0.02)} size={66} bg="#FBE3E3" line={LOSE}>այդպես չէ</Tag>
    </>
  );
};

// ================================================================ first_guess: back to three closed doors
const Again: React.FC<ShotP> = ({ t, T }) => {
  const inn = smooth((t - T.back.start - 0.1) / 0.75), sh = smooth((t - T.back.start - 0.7) / 0.35), yel = t < T.back.start + 0.55 || t > T.one + 0.1, k = smooth((t - T.one) / 0.3), again = t > T.one - 0.2;
  const cam = shotAt(t, [{ at: 0, c: [0.4, 1.4, 0], h: 3.7, yaw: -0.08, pitch: 0.12 }, { at: T.back.start - 0.05, dur: 1.3, c: [0.02, 1.42, 0], h: 4.0, yaw: 0.05 }, { at: T.one - 0.2, dur: 1.4, c: [-0.3, 1.38, 0], h: 3.7, yaw: 0.02 }]);
  const tgt = local(YP, 0.35, [-1.55, 1.42, 0.35]);
  return (
    <>
      <Show t={t} view={cam}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i === 0 && yel ? "pick" : "other"} open={i === 2 ? 1 - sh : 0} t={t} bulbs={i === 0 && yel ? 2 : 1} hop={0.07 * bump(t, T.three - 0.1 + 0.15 * i, 0.35) + (i === 0 ? 0.06 * bump(t, T.one + 0.1, 0.35) : 0)}>
          {i === 2 && sh < 1 ? <Goat at={[0.02, 0.04, lerp(0.75, 0.0, inn)]} s={1.2} i={1} t={t} yaw={-0.12} chew={1} open={0.65} gait={inn < 1 ? -inn * 2 : 0} mouth={<Board at={[0.02 * Math.sin(t * 8.5), -0.17, 0.3]} rot={[0.1, 0, 0.12 + 0.05 * Math.sin(t * 8.5)]} s={0.62} />} /> : null}
        </Booth>)}
        <People at={YP} yaw={0.35} look={HERO} pose={{ arms: [{ swing: 0.03, bend: 0.2 }, { to: mix3([0.27, 0.83, 0.08], tgt, again ? k : 0), pole: [1, -0.7, -0.2] }], head: { yaw: again ? 0.1 : 0.45, roll: 0.05 * Math.sin(t * 3) }, face: { smile: again ? 0.9 : 0.4, brow: 0.5 } }} hands={[{ i: 1, dir: again ? [0.5, 0.35, -0.7] : [0.1, -1, 0.1], up: again ? [0, 0.8, 0.5] : [1, 0, 0], pose: "open" }]} eyes={{ yaw: again ? 0.1 : 0.4 }} />
      </Show>
      <Tag x={540} y={236} on={pop(t, T.back.start + 0.6)} size={66}>սկզբում</Tag>
      <Mine view={cam} on={t < T.back.start + 0.5 ? 1 : pop(t, T.one + 0.15)} />
    </>
  );
};

// ================================================================ the three equally likely cases, one above the other: the car behind door 1, 2, 3; your pick is always door 1
const WX: V3 = [-1.2, 0.2, 1.6], WY: V3 = [3.9, 1.95, 0], HOMEX = 2.5, SHOWN = [2, 2, 1], REST = [1, 1, 2];
const CURLS: [number, number, number][] = [[0, 1.0, 0.085], [0.55, 0.95, 0.085], [-0.55, 0.95, 0.085], [1.1, 0.75, 0.088], [-1.1, 0.75, 0.088], [1.6, 0.35, 0.082], [-1.6, 0.35, 0.082], [2.1, 0.5, 0.1], [-2.1, 0.5, 0.1], [2.7, 0.35, 0.11], [-2.7, 0.35, 0.11], [3.14, 0.7, 0.12], [2.2, -0.1, 0.085], [-2.2, -0.1, 0.085], [3.14, -0.05, 0.1], [0, 1.45, 0.11], [2.4, 1.0, 0.11], [-2.4, 1.0, 0.11]];
const curlGeo = () => build("mh-curls", () => CURLS.map(([a, e, r]): Part => ({ g: sp(), c: "#4A3428", at: [Math.sin(a) * Math.cos(e) * 0.18, Math.sin(e) * 0.189, Math.cos(a) * Math.cos(e) * 0.18], s: [r, r, r] })));
// board-game figures: you and the host
const Pawn: React.FC<{ at: V3; yaw?: number; host?: boolean; face: Face; tilt?: number; turn?: number; paddle?: number; good?: boolean; cheer?: number; s?: number; t: number }> = ({ at, yaw = 0, host, face, tilt = 0, turn = 0, paddle = 0, good, cheer = 0, s = 1, t }) => {
  const top = clay(host ? "#FCF8F0" : INKY.teal, { rough: 0.8 });
  return (
    <group position={at} rotation={[0, yaw, tilt]} scale={s} dispose={null}>
      <Lathe at={[0, 0, 0]} name="mh-pawn" pts={[[0, 0], [0.3, 0], [0.33, 0.05], [0.3, 0.16], [0.25, 0.42], [0.26, 0.6], [0.2, 0.76], [0, 0.8]]} mat={top} />
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay(host ? "#2F2A3D" : "#4A5578")} castShadow><torusGeometry args={[0.305, 0.05, 14, 44]} /></mesh>
      {[-1, 1].map((q) => { const up = host ? 0 : cheer, sh: V3 = [q * 0.22, 0.62, 0.03], e: V3 = mix3([q * 0.36, 0.36, 0.1], [q * (host ? 0.42 : 0.5), 1.0 + 0.06 * Math.sin(t * 13 + q), 0.1], up); return <group key={q}><Seg a={sh} b={e} r={0.072} r2={0.062} mat={top} /><Ball at={e} r={0.075} mat={clay("#F7CBA6", { rough: 0.55 })} /></group>; })}
      {host ? <>{[-1, 1].map((q) => <Ball key={q} at={[q * 0.075, 0.7, 0.215]} r={[0.075, 0.05, 0.035]} rot={[0, 0, q * 0.25]} mat={gloss(LOSE)} />)}<Ball at={[0, 0.7, 0.23]} r={0.032} mat={gloss("#9E1830")} /></> : null}
      <group position={[0, 1.1, 0]} rotation={[0.02, turn, 0]} scale={1.85}><HeadMesh look={host ? HOST : { ...HERO, style: "bald" }} f={face} />{host ? <HostHead /> : <Built g={curlGeo()} mat={painted(0.75)} />}</group>
      {host && paddle > 0.05 ? <group position={[0, 0.44, 0.38]} scale={Math.min(1.08, paddle)}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF")} castShadow><cylinderGeometry args={[0.37, 0.37, 0.05, 44]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={gloss(good ? WIN : LOSE)}><cylinderGeometry args={[0.325, 0.325, 0.05, 44]} /></mesh>
        {(good ? [[[-0.17, 0.0], [-0.05, -0.13]], [[-0.05, -0.13], [0.18, 0.14]]] : [[[-0.14, -0.14], [0.14, 0.14]], [[-0.14, 0.14], [0.14, -0.14]]]).map(([a, b], i) => <Seg key={i} a={[a[0], a[1], 0.055]} b={[b[0], b[1], 0.055]} r={0.045} mat={clay("#FFFFFF")} shadow={false} />)}{[-1, 1].map((q) => <Ball key={q} at={[q * 0.36, -0.02, 0.03]} r={0.075} mat={clay("#F7CBA6", { rough: 0.55 })} />)}</group> : null}
    </group>
  );
};
const rowGeo = () => build("mh-row", () => [{ g: BX(6.3, 0.12, 3.0, 0.04), c: "#C98F5C", at: [-0.1, -0.06, -0.1] }, { g: BX(0.12, 1.95, 0.3, 0.04), c: "#B07A4C", at: [-3.2, 0.9, -1.4] }, { g: BX(0.12, 1.95, 0.3, 0.04), c: "#B07A4C", at: [3.0, 0.9, -1.4] }]);
const Bracket: React.FC<{ view: View; x: number; y0: number; y1: number; k: number; c: string }> = ({ view, x, y0, y1, k, c }) => {
  if (k <= 0.02) return null;
  const a = screenOf([x, y1, 0.6], view), b = screenOf([x, y0, 0.6], view), m = (a.y + b.y) / 2, h = ((b.y - a.y) / 2) * clamp01(k);
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d={`M ${a.x + 26} ${m - h} Q ${a.x} ${m - h} ${a.x} ${m - h + 26} L ${a.x} ${m + h - 26} Q ${a.x} ${m + h} ${a.x + 26} ${m + h}`} fill="none" stroke={c} strokeWidth={13} strokeLinecap="round" /></svg>;
};
const Worlds: React.FC<ShotP> = ({ t, T }) => {
  const full: { c: V3; h: number } = { c: [-0.25, 2.68, 0], h: 6.25 };
  
  const cam = shotAt(t, [{ at: 0, c: [0.1, WY[0] + 0.8, 0], h: 4.2, yaw: 0.06, pitch: 0.07 }, { at: T.guess + 0.05, dur: 1.0, ...full, yaw: 0.0 }, { at: T.wrong - 0.2, dur: 2.6, c: [-0.25, 2.66, 0], h: 6.2, yaw: -0.05 }, { at: T.news.start, dur: 1.6, ...full, yaw: 0.05 },
    { at: T.rightN - 0.25, dur: 0.5, c: [0, WY[0] + 0.4, 0], h: 5.2, yaw: 0.03 }, { at: T.wrongN - 0.2, dur: 0.55, c: [-0.15, 1.5, 0], h: 5.2, yaw: -0.03 }, { at: T.always - 0.2, dur: 0.8, ...full, yaw: 0 }, { at: T.if1 - 0.45, dur: 0.9, c: [0.05, WY[0] + 0.8, 0], h: 5.3, yaw: 0.07 }, { at: T.sw1 + 0.1, dur: 1.0, c: [0.5, WY[0] + 0.8, 0], h: 4.5, yaw: -0.04 }, { at: T.of1 - 0.35, dur: 0.8, ...full, yaw: 0 },
    { at: T.win.start - 0.05, dur: 1.1, c: [-0.5, 1.5, 0], h: 4.75, yaw: 0.06 }, { at: T.otherG - 0.2, dur: 0.9, c: [0.45, 1.5, 0], h: 4.75, yaw: -0.03 }, { at: T.rest - 0.35, dur: 0.8, c: [0.4, 1.5, 0], h: 4.65, yaw: 0.04 }, { at: T.sw2 + 0.15, dur: 0.8, ...full, yaw: 0 }]);
  const look = smooth((t - T.guess - 1.05) / 0.45); // the blinds go up: only we may look
  return (
    <>
      <Studio view={cam} at={[0, 2.7, 0]} area={4.2} floor={false} bg="#8E2B45" light={2.5} ambient={0.85} shade={0.7} keyDir={[-2.4, 5.4, 7]}>
        <mesh geometry={curtainGeo()} position={[0, 6, -2.4]} scale={[1.6, 3, 1]} material={clay(WINE, { rough: 0.8 })} receiveShadow />
        {[0, 1, 2].map((w) => {
          const inn = w ? pop(t, T.guess + 0.25 + 0.28 * w) : 1; if (inn <= 0.02) return null;
          const right = w === 0, t2 = right ? T.sw1 : T.sw2, land = t2 + 0.62 + 0.14 * (w === 2 ? 1 : 0), hop = clamp01((t - t2 + 0.05) / 0.62), res = t > land + 0.12, dOpen = smooth((t - land) / 0.32);
          const opn = smooth((t - T.openW + 0.1 - 0.1 * w) / 0.45), wall = t < (right ? T.p1 - 0.1 : T.wrongW) ? WALL : res ? (right ? LOSE_L : WIN_L) : right ? WIN_L : LOSE_L;
          const from: V3 = [WX[0] - 0.93, 0, 0.8], to: V3 = [WX[REST[w]] - 0.74, 0, 1.15], e = smooth(hop), hx = lerp(from[0], to[0], e), hy = 0.42 * Math.sin(Math.PI * e) + 0.06 * bump(t, right ? T.p1 : T.p2, 0.35) + (res && !right ? 0.13 * Math.abs(Math.sin((t - land) * 7)) * (1 - ramp(t, land + 2.4, 0.6)) : 0);
          const hk = smooth((t - T.news.start - 0.02) / 0.4) * (1 - smooth((t - T.openW - 0.75) / 0.45)), hxh = lerp(HOMEX, WX[SHOWN[w]] + (SHOWN[w] === 2 ? 0.92 : 0.72), hk), judge = pop(t, land + 0.3);
          const baa = Math.max(bump(t, T.openW + 0.3 + 0.12 * w, 0.6), bump(t, T.always + 0.15 + 0.1 * w, 0.6), right ? bump(t, land + 0.25, 0.7) : 0, !right ? 0.0 : 0), jump = 0.1 * bump(t, T.always + 0.1 + 0.1 * w, 0.4) + (right ? 0 : 0.1 * bump(t, T.otherG + 0.15, 0.45));
          const face: Face = res ? (right ? { smile: -1, worry: 0.9, brow: 0.3 } : { smile: 1, brow: 0.7, eyes: 0.05, blush: 0.9 }) : t > T.p2 - 0.2 && !right && look > 0.5 ? { smile: -0.35, worry: 0.4 } : { smile: 0.75, brow: 0.3 };
          return (
            <group key={w} position={[0, WY[w], 0]} scale={[inn, inn, inn]}>
              <Built g={rowGeo()} mat={painted(0.7)} />
              <RBox at={[-0.1, 0.93, -1.62]} size={[6.1, 1.86, 0.06]} r={0.02} mat={clay(wall, { rough: 0.95 })} />
              {[0, 1, 2].map((j) => {
                const car = j === w, shown = j === SHOWN[w], rest = j === REST[w], o = shown ? opn : rest ? dOpen : 0, gi = ((j + w) % 2) as 0 | 1, drive = car && !right ? smooth((t - land - 0.1) / 0.5) : 0;
                const lit = car ? (right ? (t > T.p1 - 0.1 && t < T.p1 + 1) || (t > T.guessed - 0.1 && t < T.sw1) ? 0.6 + 0.4 * Math.sin(t * 12) : 0.4 : t > T.soW && t < T.sw2 ? 0.6 + 0.4 * Math.sin(t * 12) : drive > 0 ? 1 : 0.4) : 0;
                const lo = !right && ((j === 0 && t > T.goatP - 0.1 && t < T.otherG - 0.1) || (shown && t > T.otherG - 0.05 && t < T.soW - 0.1) || (rest && t > T.rest - 0.25 && t < T.sw2)) ? 0.75 + 0.25 * Math.sin(t * 9) : right && j === 0 && t > T.guessed - 0.1 && t < T.sw1 ? 0.75 + 0.25 * Math.sin(t * 9) : 0;
                const peek = !car && j === 0 ? 0.1 * bump(t, T.p2 - 0.05, 0.5) + 0.1 * bump(t, T.goatP - 0.05, 0.5) : 0;
                return (
                  <Low key={j} at={[WX[j], 0, 0]} col={j ? "other" : "pick"} shut={1 - look} open={Math.min(1, o)} hl={lo} hop={(rest ? 0.05 * bump(t, T.ifSw + 0.1, 0.4) : 0) + (rest && !right ? 0.06 * bump(t, T.rest, 0.4) : 0)}>
                    {car ? <><Podium h={0.36} /><group position={[0, lerp(0.4, 0.02, drive) + 0.35 * Math.sin(Math.PI * drive) + 0.05 * (lit > 0.45 && drive === 0 ? Math.abs(Math.sin(t * 9)) : 0), 1.25 * drive]}><Car s={0.96} lights={lit} yaw={-0.2 * drive} /></group></>
                      : <Goat at={[0, 0.04 + peek + jump * (shown ? 1 : 0), 0.1 + (shown ? 0.55 * opn : rest ? 0.55 * dOpen : 0)]} s={0.98} i={gi} t={t + w} baa={shown || rest ? baa : 0} turn={shown || rest ? 0.2 * Math.sin(t * 1.2 + w) : 0} open={0.75} />}
                  </Low>
                );
              })}
              <Pawn t={t} at={[hx, hy, lerp(from[2], to[2], e)]} s={0.98} yaw={0.12} tilt={-0.14 * Math.sin(Math.PI * 2 * e) * (hop < 1 ? 1 : 0)} face={face} turn={hop <= 0 ? (t > T.ifSw - 0.2 && t < t2 ? 0.45 : 0.1) : res ? 0.25 : 0.3} cheer={res && !right ? pop(t, land + 0.1) : 0} />
              <Pawn t={t} host at={[hxh, 0.1 * Math.abs(Math.sin(hk * Math.PI * 2)), 0.85]} s={0.98} yaw={-0.12} face={{ smile: 1, brow: 0.5 }} turn={-0.35} paddle={judge} good={!right} />
              <Leap a={[WX[0], 1.5, 0.35]} b={[WX[REST[w]], 1.5, 0.35]} h={0.24} r={0.045} color="#2E2933" k={smooth((t - T.ifSw + 0.2 - 0.1 * w) / 0.45) * (hop > 0 ? 0 : 1)} />
              {res && !right ? <Confetti at={[WX[REST[w]], 1.0, 1.0]} t={t} t0={land + 0.1} n={46} s={0.95} seed={`w${w}`} /> : null}
            </group>
          );
        })}
      </Studio>
      {/* the first case steps back while the other two are told */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 350, background: "linear-gradient(180deg, #AA2F4F 0px, #AA2F4F 285px, #AA2F4F00 345px)", opacity: Math.max(ramp(t, T.win.start + 0.35, 0.5) * (1 - ramp(t, T.sw2 + 0.2, 0.4)), ramp(t, T.wrongN - 0.05, 0.35) * (1 - ramp(t, T.always - 0.2, 0.3))) }} />
      <Frac view={cam} t={t} T={T} />
      <Tag x={540} y={236} on={lab(t, T.guess + 0.35, T.wrong - 0.2)} size={42}>3 հավասարահավանական դեպք</Tag>
      <Tag x={540} y={236} on={lab(t, T.wrong - 0.05, T.news.end - 6.2)} size={42} bg={LOSE_L}>սխալվել՝ 2 անգամ ավելի հավանական</Tag>
      <Tag x={540} y={236} on={lab(t, T.openW + 0.2, T.lose.start - 0.1)} size={56}>միշտ կա այծ ցույց տալու</Tag>
      <Tag x={540} y={236} on={lab(t, T.ifSw - 0.1, T.lost - 0.15)} size={62}>եթե փոխես</Tag>
      <Tag x={540} y={236} on={lab(t, T.lost, T.win.start - 0.05)} size={50} bg={LOSE_L}>պարտվում ես՝ 3 դեպքից 1-ում</Tag>
      <Tag x={540} y={236} on={lab(t, T.goatP - 0.1, T.otherG - 0.2)} size={58} bg={PICK}>սկզբում այծ էիր ընտրել</Tag>
      <Tag x={540} y={236} on={lab(t, T.otherG - 0.05, T.soW - 0.1)} size={58}>մյուս այծը բացված է</Tag>
      <Tag x={540} y={236} on={lab(t, T.rest - 0.35, T.won - 0.2)} size={58} bg="#9CC8F7">մրցանակն այստեղ է</Tag>
      <Tag x={540} y={236} on={pop(t, T.won - 0.05)} size={50} bg={WIN_L}>շահում ես՝ 3 դեպքից 2-ում</Tag>
    </>
  );
};
// the fractions at the left edge: one floor with the car behind your door, two with a goat
const Frac: React.FC<{ view: View; t: number; T: Tm }> = ({ view, t, T }) => {
  const x = -3.2, a = pop(t, T.p1 - 0.05), b = pop(t, T.p2 - 0.05), big = 1 + 0.12 * bump(t, T.twice, 0.5) + 0.12 * bump(t, T.nothing, 0.5) + 0.12 * bump(t, T.twoOf, 0.5);
  const A = screenOf([x, WY[0] + 1.76, 0.6], view), B = screenOf([x, WY[1] - 0.05, 0.6], view), lx = (v: number, w: number) => Math.max(w, v);
  return (
    <>
      {A.y > 330 ? <Tag x={lx(A.x, 130)} y={A.y} on={a * (1 + 0.12 * bump(t, T.of1, 0.5))} size={50} bg={PICK}>1/3</Tag> : null}
      <Bracket view={view} x={-2.84} y0={WY[2] + 0.1} y1={WY[1] + 1.62} k={ramp(t, T.p2 - 0.1, 0.4)} c="#2E2933" />
      <Tag x={lx(B.x, 130)} y={B.y} on={b * big * (B.y > 330 && B.y < 1110 ? 1 : 0)} size={50} bg="#FFFFFF">2/3</Tag>
    </>
  );
};

// ================================================================ count: what three equally likely cases bring, staying and switching
const Count: React.FC<ShotP> = ({ t, T }) => {
  const X = [-1.22, 1.22], HH = 1.16, start = [T.count.start - 0.2, T.cSw - 0.35], cam = shotAt(t, [{ at: 0, c: [-0.5, 1.7, 0], h: 4.0, yaw: 0.1, pitch: 0.06 }, { at: T.cSw - 0.5, dur: 1.2, c: [0.05, 1.95, 0], h: 4.7, yaw: -0.05 }, { at: T.dbl, dur: 2.6, c: [0.02, 1.95, 0], h: 4.55, yaw: 0.04 }]);
  const dbl = pop(t, T.dbl - 0.05), side = smooth((t - T.cSw + 0.2) / 0.5), glad = smooth((t - T.c2) / 0.4);
  return (
    <>
      <Studio view={cam} at={[0, 1.6, 0]} area={3.2} floor={false} bg="#8E2B45" light={2.5} ambient={0.85} shade={0.72} keyDir={[-2.4, 5.6, 6]}>
        <Stage t={t} />
        {X.map((x, j) => {
          const n = j + 1, col = j ? OTHER : PICK, cnt = [T.c1, T.c2][j];
          return (
            <group key={j} position={[x, 0, 0]}>
              {[-0.78, 0.78].map((q) => <RBox key={q} at={[q, 1.78, -0.1]} size={[0.1, 3.56, 1.1]} r={0.03} mat={clay(COL[j ? "other" : "pick"][1])} />)}
              {[0, 1, 2, 3].map((r) => <RBox key={r} at={[0, 0.04 + r * HH, -0.1]} size={[1.6, 0.09, 1.16]} r={0.03} mat={clay(COL[j ? "other" : "pick"][0])} />)}
              {[0, 1, 2].map((r) => {
                const car = r < n, on = pop(t, start[j] + 0.13 * r), lit = car && t > cnt - 0.35 + 0.3 * r;
                return (
                  <group key={r} position={[0, 0.085 + r * HH, 0]}>
                    <RBox at={[0, 0.53, -0.6]} size={[1.5, 1.08, 0.05]} r={0.01} mat={clay(lit ? (j ? "#8FC3FA" : "#FFE27A") : "#C9BFC6", lit ? { emissive: col, glow: 0.35 } : {})} />
                    {on > 0.02 ? car ? <Car at={[0, 0.02 + 0.09 * bump(t, cnt + 0.12 * r, 0.4) + 0.6 * (1 - Math.min(1, on)), 0]} s={1.02 * Math.min(1, on)} yaw={0.3 * Math.sin(t * 1.3 + r)} lights={lit ? 0.9 : 0.2} /> : <Goat at={[0, 0.6 * (1 - Math.min(1, on)), 0.18]} s={0.66 * Math.min(1, on)} i={((r + j) % 2) as 0 | 1} t={t + r} yaw={0.45 * (r % 2 ? -1 : 1)} open={0.6} /> : null}
                  </group>
                );
              })}
            </group>
          );
        })}
        <People at={[0, 0, 0.95]} yaw={lerp(-0.45, 0.35, side)} look={HERO} pose={{ hip: 0.05 * glad * Math.abs(Math.sin(t * 7)), feet: [{ p: [-0.1, 0.05 * glad * Math.abs(Math.sin(t * 7)), 0] }, { p: [0.1, 0.05 * glad * Math.abs(Math.sin(t * 7)), 0] }], arms: glad > 0.3 ? [{ to: [-0.32, 1.66 + 0.04 * Math.sin(t * 12), 0.1], pole: [-1, -0.2, 0] }, { to: [0.32, 1.66 + 0.04 * Math.sin(t * 12 + 1), 0.1], pole: [1, -0.2, 0] }] : [{ to: [-0.2, 0.95, 0.2], pole: [-1, -0.5, 0] }, { to: [0.03, 1.44, 0.22], pole: [1, -0.8, 0] }], head: { yaw: lerp(-0.35, 0.3, side), pitch: -0.12 }, face: { smile: glad > 0.3 ? 1 : 0.2, brow: 0.6, blush: 0.3 + 0.5 * glad } }} hands={glad > 0.3 ? [{ i: 0, dir: [-0.2, 1, 0], up: [0, 0, -1], pose: "open" }, { i: 1, dir: [0.2, 1, 0], up: [0, 0, -1], pose: "open" }] : [{ i: 1, dir: [-0.4, 0.9, 0], up: [0.2, 0, 1], pose: "open" }]} eyes={{ yaw: lerp(-0.3, 0.3, side), pitch: 0.15 }} />
        <Confetti at={[X[1], 2.4, 0.8]} t={t} t0={T.dbl} n={70} s={1.3} seed="dbl" />
      </Studio>
      <Tag p={[X[0], 3.62, 0.5]} view={cam} dy={-66} on={pop(t, T.count.start)} size={58} bg={PICK}>{t > T.c1 - 0.05 ? "մնալ՝ 1/3" : "մնալ"}</Tag>
      <Tag p={[X[1], 3.62, 0.5]} view={cam} dy={-66} on={pop(t, T.cSw - 0.05)} size={58} bg="#9CC8F7">{t > T.c2 - 0.05 ? "փոխել՝ 2/3" : "փոխել"}</Tag>
      <Tag x={540} y={228} on={dbl} size={92} bg="#FFD43B">×2</Tag>
    </>
  );
};

// ================================================================ doubt: a host who does not know
const Blind: React.FC<ShotP> = ({ t, T }) => {
  const put = smooth((t - T.doubt.start - 0.25) / 0.7), wk = smooth((t - T.notKnow - 0.55) / 1.5), at: V3 = [lerp(0.5, 2.0, wk), 0, lerp(1.15, 0.65, wk)], grope = t > T.notKnow + 0.5, moving = wk > 0 && wk < 0.97, op = smooth((t - T.opensR + 0.15) / 0.5), done = t > T.seeG;
  const yaw = moving ? 1.25 : t < T.notKnow + 0.5 ? -0.05 : lerp(-1.05, -0.4, smooth((t - T.seeG) / 0.4)), wp = walk(wk * 2, 0.7), g = Math.sin(t * 6);
  const kn = local(at, yaw, knobAt(D3, op)), front: [V3, V3] = [[-0.2, 1.22 + 0.07 * g, 0.43], [0.2, 1.22 - 0.07 * g, 0.43]], tie: [V3, V3] = [[-0.2, lerp(1.35, 1.52, put), 0.02], [0.2, lerp(1.35, 1.52, put), 0.02]];
  const pose: ToyPose = grope && !(t > T.opensR - 0.3) ? { ...(moving ? wp : {}), arms: [{ to: front[0], pole: [-1, -0.6, 0] }, { to: front[1], pole: [1, -0.6, 0] }], head: { yaw: 0.25 * Math.sin(t * 3), pitch: -0.1 }, face: { smile: -0.1, open: 0.25, brow: 0.6 } }
    : grope ? { arms: [{ to: done ? [-0.34, 1.12, 0.26] : kn, pole: [-1, -0.8, 0] }, { to: [0.36, 1.14, 0.26], pole: [1, -0.8, 0] }], head: { yaw: done ? 0.1 : -0.1, roll: 0.1 * Math.sin(t * 2) }, face: { smile: 0.2, brow: 0.8, open: done ? 0.3 : 0 } }
      : { arms: [{ to: tie[0], pole: [-1, 0.2, -0.3] }, { to: tie[1], pole: [1, 0.2, -0.3] }], head: { pitch: 0.04 }, face: { smile: 0.4, brow: 0.4 } };
  const cam = shotAt(t, [{ at: 0, c: [0.4, 1.42, 1], h: 1.75, yaw: 0.12, pitch: 0.05 }, { at: T.doubt.start - 0.1, dur: 1.9, c: [0.45, 1.46, 1], h: 1.45, yaw: -0.06 }, { at: T.notKnow + 0.5, dur: 1.0, c: [0.12, 1.4, 0], h: 4.1, yaw: -0.05, pitch: 0.12 }, { at: T.seeG + 0.4, dur: 1.3, c: [-0.05, 1.42, 0], h: 4.1, yaw: 0.03 }]);
  const h = [pop(t, T.d12 - 0.25), pop(t, T.d12 - 0.05)], out = smooth((t - T.seeG + 0.2) / 0.6);
  return (
    <>
      <Show t={t} view={cam}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} sign={pop(t, T.notKnow + 0.75)} col={i ? "other" : "pick"} open={i === 2 ? op : 0} t={t} bulbs={i < 2 && t > T.d12 - 0.2 ? 2 : 1} hop={i < 2 ? 0.05 * bump(t, T.d12 - 0.2 + 0.2 * i, 0.35) : 0}>{i === 2 ? <Goat at={[0.02, 0.04, 0.05 + 0.6 * out]} s={1.2} i={0} t={t} baa={bump(t, T.seeG + 0.05, 0.7)} turn={0.5 * bump(t, T.seeG + 0.8, 2)} yaw={-0.1} open={0.95} /> : null}</Booth>)}
        {[0, 1].map((i) => <Board key={i} at={[BXS[i], 1.42, 0.12]} s={1.25 * h[i]} />)}
        <Host at={at} yaw={yaw} pose={pose} blind={put} eyes={put > 0.6 ? SHUT : {}} hands={grope ? [{ i: 0, dir: done ? [-0.7, 0.4, 0.6] : t > T.opensR - 0.3 ? [-0.2, 0.1, 1] : [0, 0.25, 1], up: done ? [0, -1, 0.4] : [0, 1, -0.2], pose: t > T.opensR - 0.3 && !done ? "fist" : "open" }, { i: 1, dir: done ? [0.7, 0.4, 0.6] : [0, 0.25, 1], up: done ? [0, -1, 0.4] : [0, 1, -0.2], pose: "open" }] : [{ i: 0, dir: [0.1, 0.9, -0.3], up: [-1, 0, 0.2], pose: "fist" }, { i: 1, dir: [-0.1, 0.9, -0.3], up: [1, 0, 0.2], pose: "fist" }]} />
        <People at={YP} yaw={0.5} look={HERO} pose={{ arms: [{ swing: 0.03, bend: 0.2 }, { to: [0.04, 1.45, 0.22], pole: [1, -0.8, 0] }], head: { yaw: 0.25 }, face: { smile: -0.1, brow: 0.7, worry: 0.3 } }} hands={[{ i: 1, dir: [-0.4, 0.9, 0], up: [0.2, 0, 1], pose: "open" }]} eyes={{ yaw: 0.35 }} />
      </Show>
      <Tag x={540} y={236} on={lab(t, T.notKnow - 0.05, T.d12 - 0.4)} size={70}>չգիտի</Tag>
      <Tag x={540} y={236} on={pop(t, T.d12 - 0.1)} size={62}>չգիտի → 1/2</Tag>
      <Mine view={cam} on={pop(t, T.notKnow + 0.9)} />
    </>
  );
};
const Secret: React.FC<ShotP> = ({ t, T }) => {
  const off = smooth((t - T.secret - 0.15) / 0.45), k = smooth((t - T.secret - 0.75) / 0.35), wink = bump(t, T.heKnows + 0.1, 0.42), at: V3 = [0.62, 0, 1.0];
  const cam = shotAt(t, [{ at: 0, c: [0.62, 1.48, 1], h: 1.5, yaw: -0.16, pitch: 0.03 }, { at: T.secret - 0.1, dur: 2.2, c: [0.62, 1.5, 1], h: 1.18, yaw: 0.08 }]);
  const pose: ToyPose = { side: 0.03, arms: [{ to: mix3([-0.21, lerp(1.5, 1.72, off), 0.12], [-0.06, 1.13, 0.36], k), pole: [-1, lerp(0.1, -0.8, k), 0] }, { to: mix3([0.27, 0.86, 0.1], [0.16, 1.3, 0.34], k), pole: [1, -0.8, 0] }], head: { roll: -0.09 * k, pitch: -0.02 }, face: { smile: 1, brow: 0.5 + 0.6 * wink, blush: 0.6 } };
  const w = wrists(pose, [0, 0, 0], 0)[0].c;
  return (
    <>
      <Show t={t} view={cam} area={2.4} at={[0.6, 1.2, 0.8]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} sign={0} col={i ? "other" : "pick"} t={t} bulbs={i ? 1 : 2} />)}
        <Host at={at} pose={pose} blind={1 - off} eyes={off < 0.35 ? SHUT : { each: [1, 1 - wink] }} hands={[{ i: 0, dir: k > 0.5 ? [0.75, 0.6, 0.1] : [0.3, 0.9, 0.2], up: k > 0.5 ? [-0.2, -0.1, 1] : [-1, 0.2, 0], pose: k > 0.5 ? "open" : "fist" }, { i: 1, dir: [-0.75, 0.55, 0.2], up: [0.3, 0.2, 1], pose: "open" }]}>{k > 0.85 ? <Card at={[w[0] + 0.05, w[1] + 0.17, w[2] + 0.02]} rot={[-0.35, 0.12, 0.05]} s={0.95 * pop(t, T.secret + 1.0)} /> : null}</Host>
      </Show>
      <Tag x={540} y={236} on={pop(t, T.heKnows - 0.35)} size={66} bg={WIN_L}>գիտի → 1/3 ու 2/3</Tag>
    </>
  );
};

// ================================================================ more: the other channel's video on a big screen
const More: React.FC<ShotP> = ({ t, T }) => {
  const play = pop(t, T.find - 0.2), cam = shotAt(t, [{ at: 0, c: [0, 1.75, -1], h: 4.4, yaw: 0.05, pitch: 0.06 }, { at: T.more.start - 0.1, dur: 4.6, c: [0, 1.72, -1], h: 4.05, yaw: -0.03 }]);
  const ps = screenOf([0, 2.42, -1.3], cam), nm = screenOf([0, 1.56, -1.3], cam), ch = screenOf([0, 1.24, -1.3], cam);
  return (
    <>
      <Studio view={cam} at={[0, 1.4, -0.4]} area={3} floor={false} bg="#5B4A78" light={2.2} ambient={0.85} shade={0.7} keyDir={[-2.4, 5.6, 5]}>
        <RBox at={[0, 2.5, -1.9]} size={[12, 8, 0.1]} mat={clay("#6B588C", { rough: 0.95 })} shadow={false} /><RBox at={[0, -0.05, 0]} size={[12, 0.1, 5]} mat={clay("#4D3E68", { rough: 0.9 })} />
        <RBox at={[0, 2.0, -1.55]} size={[4.0, 2.7, 0.16]} r={0.07} mat={clay("#2B2733", { rough: 0.35, coat: 0.4 })} /><RBox at={[0, 2.0, -1.46]} size={[3.82, 2.5, 0.04]} r={0.02} mat={clay("#FFFDF6", { emissive: "#FFF6E4", glow: 0.35 })} shadow={false} />
        <RBox at={[0, 2.47, -1.42]} size={[3.6, 1.4, 0.03]} r={0.015} mat={clay("#F6C6D3", { emissive: "#F6C6D3", glow: 0.15 })} shadow={false} />
        {[-0.95, 0, 0.95].map((x, i) => <group key={i} position={[x, 1.85, -1.38]} scale={[0.52, 0.52, 0.12]}><Built g={shellGeo(i ? "other" : "pick")} mat={painted(0.6)} /><group position={[-0.45, 0, 0.1]}><Built g={leafGeo(i ? "other" : "pick")} mat={painted(0.6)} /><Words at={[0.45, 1.44, 0.08]} h={1.0} color="#FFFFFF">?</Words></group></group>)}
        {/* the audience: you and two goats on a sofa */}
        <RBox at={[0, 0.34, 0.95]} size={[2.9, 0.66, 0.3]} r={0.13} mat={clay("#E07A5F", { rough: 0.9 })} /><RBox at={[0, 0.2, 0.55]} size={[2.8, 0.4, 0.9]} r={0.12} mat={clay("#C9634A", { rough: 0.9 })} />{[-1, 1].map((q) => <RBox key={q} at={[q * 1.5, 0.34, 0.6]} size={[0.26, 0.62, 1.0]} r={0.11} mat={clay("#E07A5F", { rough: 0.9 })} />)}
        <People at={[0, -0.24, 0.42]} yaw={Math.PI} look={{ ...HERO, logo: false }} pose={{ hip: -0.3, feet: [{ p: [-0.1, 0.1, 0.4] }, { p: [0.1, 0.1, 0.4] }], arms: [{ to: [-0.15, 0.7, 0.3], pole: [-1, -0.4, 0] }, { to: [0.12, 1.2, 0.3], pole: [1, -0.6, 0] }], head: { roll: 0.05 * Math.sin(t * 2), pitch: -0.1 } }} />
        {([-0.86, 0.86] as const).map((x, i) => <Goat key={i} at={[x, -0.16, 0.2]} yaw={Math.PI + (i ? 0.12 : -0.12)} s={1.05} i={i as 0 | 1} t={t + i} nod={-0.12} tilt={0.08 * Math.sin(t * 1.7 + i)} turn={0.35 * Math.sin(t * 0.9 + i * 2)} />)}
      </Studio>
      {play > 0.02 ? <div style={{ position: "absolute", left: ps.x - 82, top: ps.y - 82, width: 164, height: 164, borderRadius: "50%", background: "#EC5A92", border: "8px solid #2E2933", boxSizing: "border-box", transform: `scale(${play * (1 + 0.05 * Math.sin(t * 5))})` }}><svg width={148} height={148} viewBox="-74 -74 148 148"><path d="M -20 -36 L 42 0 L -20 36 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" /></svg></div> : null}
      <Tag x={540} y={236} on={pop(t, T.more.start + 0.25)} size={64}>Ավելի մանրամասն</Tag>
      <div style={{ position: "absolute", left: nm.x, top: nm.y, transform: `translate(-50%,-50%) scale(${Math.min(1.05, pop(t, T.more.start + 0.5))})`, fontFamily: FONT, fontWeight: 900, fontSize: 46, color: "#2E2933", whiteSpace: "nowrap" }}>Մոնթի Հոլի «պարադոքսը»</div>
      <Tag x={ch.x} y={ch.y} on={pop(t, T.chan - 0.1)} size={34} bg="#B3E3D4">Համալսարանական մաթեմատիկա</Tag>
    </>
  );
};

// ================================================================ takeaway: ask how the door was opened
const Ask: React.FC<ShotP> = ({ t, T }) => {
  const q = [pop(t, T.left2 - 0.05), pop(t, T.left2 + 0.15)], gone = ramp(t, T.ask - 0.1, 0.3), turn = smooth((t - T.ask + 0.1) / 0.4), caught = smooth((t - T.how + 0.1) / 0.3), sway = 0.16 * bump(t, T.openedW - 0.1, 0.9);
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.42, 0], h: 4.05, yaw: 0.08, pitch: 0.12 }, { at: T.take.start, dur: 4.2, c: [0.15, 1.42, 0], h: 3.9, yaw: -0.02 }, { at: T.ask - 0.1, dur: 1.2, c: [0.25, 1.42, 0], h: 3.95, yaw: -0.05 }]);
  const at: V3 = [-0.62, 0, 1.1], yaw = 0.75 * turn, tgt = local(at, yaw, [1.0, 1.4, 1.15]);
  const hp: ToyPose = { side: 0.05 * Math.sin(t * 3) * caught, arms: [{ to: mix3([-0.3, 0.9, 0.12], [-0.4, 1.18, 0.2], caught), pole: [-1, -0.7, 0] }, { to: [0.1, 0.95, -0.2], pole: [1, -0.2, -0.4] }], head: { yaw: lerp(-0.3, 0.45, caught), pitch: -0.08 * caught, roll: 0.06 * caught }, face: { smile: lerp(1, 0.3, caught), brow: 0.5 + 0.5 * caught, open: 0, blush: 0.4 + 0.6 * caught, sweat: caught > 0.4 ? t * 0.8 : 0 } };
  return (
    <>
      <Show t={t} view={cam}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i ? "other" : "pick"} open={i === 2 ? 1 - sway * 2.2 : 0} t={t} bulbs={i === 2 && turn > 0.5 ? 2 : 1} hop={i < 2 ? 0.05 * bump(t, T.left2 + 0.15 * i, 0.35) : 0}>{i === 2 ? <Third t={t} goat={{ at: [0.02, 0.04, 0.6], turn: 0.5 * caught - 0.2, baa: bump(t, T.openedW + 0.4, 0.6) }} /> : null}</Booth>)}
        {[0, 1].map((i) => <Board key={i} at={[BXS[i], 1.42, 0.12]} s={1.25 * q[i] * (1 - gone)} />)}
        <People at={at} yaw={yaw} look={HERO} pose={{ arms: turn > 0.4 ? [{ to: [-0.24, 0.92, 0.12], pole: [-1, -0.5, 0] }, { to: mix3([0.4, 1.16, 0.2], tgt, turn), pole: [1, -0.6, 0] }] : [{ to: [-0.4, 1.16, 0.2], pole: [-0.6, -1, 0] }, { to: [0.4, 1.16, 0.2], pole: [0.6, -1, 0] }], head: { roll: 0.1 * (1 - turn), yaw: 0.25 * turn }, face: { smile: lerp(0.1, 0.8, turn), brow: 0.8 } }} hands={turn > 0.4 ? [{ i: 1, dir: [0.35, 0.05, 1], up: [0, 1, 0], pose: "point" }] : [{ i: 0, dir: [-0.9, 0.2, 0.5], up: [0, -1, 0.2], pose: "open" }, { i: 1, dir: [0.9, 0.2, 0.5], up: [0, -1, 0.2], pose: "open" }]} eyes={{ yaw: 0.35 * turn }} />
        <Host at={[2.0, 0, 0.8]} yaw={-0.35} pose={hp} hands={[{ i: 0, dir: [-0.8, 0.3, 0.5], up: [0, -1, 0.3], pose: "open" }]} eyes={{ yaw: lerp(-0.2, 0.5, caught), pitch: 0.2 * caught }}><Card at={[0.23, 1.03, -0.2]} rot={[0, -0.4, 0.35]} s={0.9} /></Host>
      </Show>
      <Mine view={cam} on={1 - ramp(t, T.ask, 0.3)} p={[BXS[0], 0.32, 0.14]} />
      {[0, 1].map((i) => { const p = screenOf([BXS[i] + (i ? 0.2 : -0.2), 1.92, 0.2], cam); return <Tag key={i} x={p.x} y={p.y} on={q[i] * (1 - gone)} size={54} bg="#FFD43B">?</Tag>; })}
    </>
  );
};

const HOOK = "3 դուռ,|1 մրցանակ", CLOSE = "Ինչպե՞ս|բացվեց դուռը";
const SceneIn: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Open], [T.host.start - 0.08, Knows], [T.yours - 0.18, Reveal], [T.choose.start - 0.06, Choose], [T.half.start - 0.1, Many], [T.twoD - 0.12, Half], [T.back.start - 0.06, Again], [T.guess - 0.15, Worlds], [T.count.start - 0.06, Count], [T.doubt.start - 0.06, Blind], [T.secret - 0.12, Secret], [T.more.start - 0.06, More], [T.take.start - 0.06, Ask], [end + 0.25, Open]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.host.start ? <CTitle text={HOOK} on={1 - ramp(t, T.you - 0.4, 0.35)} /> : null}
      {t > T.how - 0.2 ? <CTitle text={CLOSE} on={ramp(t, T.how - 0.1, 0.4) * (1 - ramp(t, end, 0.25))} /> : null}
      {t > end + 0.3 ? <CTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const Scene = withFont(SceneIn);
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.goats + 0.5, name: "thud" }, { t: T.goats + 0.6, name: "swish" }, { t: T.first - 0.3, name: "pop" }, { t: T.knows, name: "tick" }, { t: T.goat - 0.1, name: "pop" }, { t: T.change - 0.2, name: "swish" }, { t: T.h12 - 0.1, name: "click" }, { t: T.but + 0.1, name: "thud" }, { t: T.guess + 0.3, name: "whoosh" },
    { t: T.p1, name: "pluck1" }, { t: T.p2, name: "pluck2" }, { t: T.lost + 0.1, name: "thud" }, { t: T.won + 0.1, name: "ding" }, { t: T.dbl, name: "chime" }, { t: T.d12, name: "click" }, { t: T.heKnows, name: "ding" }, { t: T.openedW, name: "ding" },
  ];
};
export const MONTY_HALL: StudioDef = { id: "MontyHall3D", short: "monty_hall", raw: RAW, Scene, cues, ownTitle: ["hook", "host", "choose", "half", "first_guess", "no_news", "switch_lose", "switch_win", "count", "doubt", "more", "takeaway"] };
