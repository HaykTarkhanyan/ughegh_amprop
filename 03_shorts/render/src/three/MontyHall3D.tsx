// monty_hall: three doors, a car and two goats (03_shorts/monty_hall: script, PLAN.md). 3D studio (DECISIONS #77); replaces the Manim v4.
// Second director's pass, 24 December 2026: a real television studio (truss, beams, cameras, audience, control room, the back of the set), and the reason one sees: the way the host opens a door says where the car is.
//   hook         three open booths, a car between two goats, you and the host in the gaps; the goats' own faces; the booths are shuffled (from above); your palm turns door 1 yellow
//   host         he reads his card and hides it from the camera; he walks past your door (behind a studio camera); a goat steps out; he offers the other door
//   choose       two doors tower over you; your face between a yellow and a blue light, and a goat with an opinion
//   half         the audience shrugs and holds up 1/2; you weigh two small doors in your hands: level, and then not
//   first_guess  the control room rewinds; three equally likely cases = a studio building with three floors; a balance: one case with the car against two with a goat
//   no_news      each door carries a coin of 1/3; the opened door's coin goes to the other blue door, yours stays 1/3; in all three cases there is a goat to show
//   switch_lose  a jump from the yellow mark to the blue; if you had the car, the goat gets it; one floor of three
//   switch_win   BEHIND THE SET: a goat behind your door; the host looks behind one door, shuts it, and opens the other; what he left shut hides the car; you win; two floors of three
//   count        six of you go home: three who stayed (one car, two goats to ride), three who switched (two cars, one goat)
//   doubt        the host blindfolded; from inside the booth he meets the goat; then the two doors do weigh the same; without the blindfold the car shines in his eye
//   more         the other channel's video in a living room;  takeaway: a magnifying glass on the door knob
// Colours: yellow = your first pick (its door, 1/3), blue = the doors you did not pick (2/3), green = a win, red = a loss.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, H, HeadMesh, INKY, Lathe, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, W, clay, curveAt, fade, gloss, joints, metal, screenOf, shotAt, walk } from "./studio";
import type { Face, StudioProps, ToyLook, ToyPose, View } from "./studio";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { EYE, EyePerson, aimEyes, headOf } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies } from "./parts/folk";
import { BX, Built, CY, build, once, painted } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Peep } from "./parts/peep";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import RAW from "../data/monty_hall.json";

const PICK = "#FFC91F", OTHER = "#3F86D8", WIN = "#2FA84F", LOSE = "#D7263D", GOLD = "#E3B34C", NAVY = "#2B3566";
const WIN_L = "#BFE8CB", LOSE_L = "#F9CBCB", WALL = "#F6E7D4", BLUE_L = "#9CC8F7";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const HOST: ToyLook = { top: "#FCF8F0", legs: "#2F2A3D", shoes: "#1F1B28", hair: "#2C2430", style: "short", logo: false };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const lab = (t: number, a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.2));
const lim = (x: number, a: number) => Math.max(-a, Math.min(a, x));
const blink = (t: number, o = 0) => { const u = (((t + o * 1.37) % 3.3) + 3.3) % 3.3; return u < 0.18 ? Math.abs(u / 0.09 - 1) : 1; };

const times = (S: Timeline) => ({
  prize: S.at("hook", "մրցանակ"), two2: S.at("hook", "մյուս"), goats: S.at("hook", "այծեր"), you: S.at("hook", "Դու"), first: S.at("hook", "1-ին"),
  host: S.beat("host"), knows: S.at("host", "գիտի"), where: S.at("host", "որտեղ"), yours: S.at("host", "Քո"), opens: S.at("host", "բացում"), behind: S.at("host", "որի"), notMine: S.at("host", "չընտրած"), goat: S.at("host", "այծ"), and: S.at("host", "և"), offers: S.at("host", "առաջարկում"), change: S.at("host", "փոխել"),
  choose: S.beat("choose"), two: S.at("choose", "2"), stay: S.at("choose", "Կմնա՞ս"), swap: S.at("choose", "կփոխես"),
  half: S.beat("half"), noDiff: S.at("half", "տարբերություն"), twoD: S.at("half", "2"), so: S.at("half", "ուրեմն"), h12: S.at("half", "1/2"), but: S.at("half", "Բայց"),
  back: S.beat("first_guess"), start0: S.at("first_guess", "սկզբում"), guess2: S.at("first_guess", "Այսինքն"), three: S.at("first_guess", "3"), one: S.at("first_guess", "մեկն"), picked: S.at("first_guess", "ընտրել"), guess: S.at("first_guess", "Մրցանակը"), p1: S.at("first_guess", "1/3"), wrongW: S.at("first_guess", "սխալվելունը"), p2: S.at("first_guess", "2/3"), wrong: S.at("first_guess", "սխալ", 1), twice: S.at("first_guess", "2", 1),
  news: S.beat("no_news"), openW: S.at("no_news", "բացելը"), nothing: S.at("no_news", "չի"), rightN: S.at("no_news", "ճիշտ"), wrongN: S.at("no_news", "սխալ"), hostN: S.at("no_news", "հաղորդավարը"), always: S.at("no_news", "միշտ"),
  lose: S.beat("switch_lose"), see: S.at("switch_lose", "տեսնենք"), ifSw: S.at("switch_lose", "փոխես"), prizeL: S.at("switch_lose", "մրցանակը"), if1b: S.at("switch_lose", "եթե"), if1: S.at("switch_lose", "Եթե"), guessed: S.at("switch_lose", "գուշակել"), sw1: S.at("switch_lose", "փոխելիս"), lost: S.at("switch_lose", "կպարտվես"), of1: S.at("switch_lose", "3"),
  win: S.beat("switch_win"), goatP: S.at("switch_win", "այծ", 0), otherG: S.at("switch_win", "մյուս"), byHost: S.at("switch_win", "հաղորդավարն"), opened: S.at("switch_win", "բացել"), soW: S.at("switch_win", "Ուրեմն"), rest: S.at("switch_win", "մնացած"), sw2: S.at("switch_win", "փոխելիս"), won: S.at("switch_win", "կշահես"), of2: S.at("switch_win", "3"), twoOf: S.at("switch_win", "երկուսն"),
  count: S.beat("count"), c1: S.at("count", "1/3"), cSw: S.at("count", "փոխելիս"), c2: S.at("count", "2/3"), dbl: S.at("count", "կրկնապատկում"),
  doubt: S.beat("doubt"), notKnow: S.at("doubt", "չգիտենար"), rand: S.at("doubt", "պատահական"), opensR: S.at("doubt", "բացեր"), seeG: S.at("doubt", "այծ"), really: S.at("doubt", "իսկապես"), whereD: S.at("doubt", "որտեղ"), d12: S.at("doubt", "1/2"), secret: S.at("doubt", "Ամբողջ"), that: S.at("doubt", "որ", 1), heKnows: S.at("doubt", "գիտի"),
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
const carGeo = (bow = true) => build(`mh-car${bow}`, () => {
  const G = "#27A862", D = "#1B7F49", K = "#26304A", C = "#DDE3EA", o: Part[] = [{ g: BX(0.86, 0.25, 1.2, 0.1), c: G, at: [0, 0.29, 0] }, { g: BX(0.68, 0.12, 0.52, 0.055), c: "#35BC72", at: [0, 0.42, 0.27] }, { g: BX(0.68, 0.32, 0.64, 0.12), c: G, at: [0, 0.56, -0.16] }, { g: BX(0.57, 0.2, 0.05, 0.02), c: K, at: [0, 0.565, 0.146], rot: [-0.12, 0, 0] }, { g: BX(0.692, 0.17, 0.42, 0.05), c: K, at: [0, 0.57, -0.16] }];
  o.push({ g: BX(0.82, 0.075, 0.08, 0.034), c: C, at: [0, 0.185, 0.6] }, { g: BX(0.3, 0.1, 0.03, 0.014), c: K, at: [0, 0.31, 0.595] }, { g: BX(0.24, 0.085, 0.02, 0.008), c: "#FFFFFF", at: [0, 0.185, 0.645] }, { g: BX(0.3, 0.012, 0.036), c: C, at: [0, 0.31, 0.6] }, { g: BX(0.5, 0.02, 0.03), c: D, at: [0, 0.455, 0.535] });
  for (const q of [-1, 1]) {
    o.push({ g: sp(), c: G, at: [q * 0.35, 0.31, 0.36], s: [0.12, 0.15, 0.24] }, { g: sp(), c: G, at: [q * 0.35, 0.31, -0.38], s: [0.12, 0.15, 0.22] }, { g: CY(0.105, 0.05, 30), c: C, at: [q * 0.27, 0.345, 0.585], rot: [Math.PI / 2, 0, 0] });
    for (const z of [0.36, -0.38]) o.push({ g: CY(0.155, 0.15, 30), c: "#2B2733", at: [q * 0.385, 0.155, z], rot: [0, 0, Math.PI / 2] }, { g: CY(0.085, 0.162, 24), c: C, at: [q * 0.385, 0.155, z], rot: [0, 0, Math.PI / 2] });
  }
  for (const q of [-1, 1]) o.push({ g: BX(0.14, 0.07, 0.03, 0.012), c: "#E8374F", at: [q * 0.28, 0.36, -0.605] });
  o.push({ g: BX(0.5, 0.17, 0.03, 0.012), c: K, at: [0, 0.59, -0.478], rot: [0.06, 0, 0] }, { g: BX(0.24, 0.085, 0.02, 0.008), c: "#FFFFFF", at: [0, 0.29, -0.602] }, { g: BX(0.82, 0.075, 0.08, 0.034), c: C, at: [0, 0.185, -0.6] });
  if (!bow) return o;
  const R = "#E8374F";
  o.push({ g: BX(0.1, 0.016, 0.5), c: R, at: [0, 0.487, 0.27] }, { g: BX(0.1, 0.016, 0.62), c: R, at: [0, 0.727, -0.16] });
  for (const q of [-1, 1]) o.push({ g: sp(), c: R, at: [q * 0.14, 0.85, -0.06], s: [0.135, 0.085, 0.06], rot: [0, -q * 0.25, q * 0.42] }, { g: sp(), c: "#B71E36", at: [q * 0.15, 0.853, -0.01], s: [0.07, 0.036, 0.03], rot: [0, -q * 0.25, q * 0.42] }, limb([q * 0.02, 0.79, -0.04], [q * 0.17, 0.7, 0.08], 0.024, 0.034, R));
  o.push({ g: sp(), c: "#FF5A70", at: [0, 0.8, -0.04], s: [0.055, 0.055, 0.05] });
  return o;
});
const Car: React.FC<{ at?: V3; yaw?: number; s?: number; lights?: number; bow?: boolean; roll?: number; children?: React.ReactNode }> = ({ at = [0, 0, 0], yaw = 0, s = 1, lights = 0.3, bow = true, roll = 0, children }) => (
  <group position={at} rotation={[0, yaw, roll]} scale={s} dispose={null}>
    <Built g={carGeo(bow)} mat={painted(0.32, { env: 0.8, coat: 0.6 })} />
    {[-1, 1].map((q) => <Ball key={q} at={[q * 0.27, 0.345, 0.612]} r={[0.082, 0.082, 0.032]} mat={clay("#FFF6D0", { emissive: "#FFE58A", glow: Math.round(clamp01(lights) * 10) / 8, rough: 0.2 })} shadow={false} />)}
    {children}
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
const shellGeo = (c: Col, open = false) => build(`mh-shell-${c}${open}`, () => {
  const [a, b] = COL[c], o: Part[] = [{ g: BX(1.14, 0.2, 0.2, 0.03), c: a, at: [0, 2.13, 0] }, { g: BX(1.24, 0.08, 0.28, 0.025), c: GOLD, at: [0, 2.27, 0] }, ...(open ? [] : [{ g: BX(1.1, 2.1, 0.05), c: b, at: [0, 1.07, -1.25] as V3 }, { g: BX(0.98, 2.04, 0.02), c: "#4353A0", at: [0, 1.05, -1.2] as V3 }]), { g: BX(1.1, 0.06, 1.2), c: b, at: [0, 2.17, -0.65] }, { g: BX(0.98, 0.04, 1.2), c: "#6E7CC4", at: [0, 0.02, -0.62] }];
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
type PeopleP = { at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode; aim?: V3; hs?: number; t?: number; seed?: number };
// `aim`: a point of the world to look at, the head takes the share `hs` of the turn, the eyes the rest (after LondonBombs3D); with `t` the person blinks
const People: React.FC<PeopleP> = ({ look, pose: pose0, hands = [], children, aim, hs = 0.6, t, seed = 0, eyes: eyes0 = {}, ...p }) => {
  const at = p.at ?? [0, 0, 0], yaw = p.yaw ?? 0, scale = p.scale ?? 1;
  let pose = pose0, eyes = eyes0;
  if (aim) {
    const h = pose0.head ?? {}, q = new THREE.Vector3(...aim).applyMatrix4(headOf(at, yaw, { ...pose0, head: {} }, scale).invert()).sub(new THREE.Vector3(0, EYE.y, EYE.z));
    pose = { ...pose0, head: { yaw: lim(Math.atan2(q.x, q.z) * hs, 1.05) + (h.yaw ?? 0), pitch: lim(-Math.atan2(q.y, Math.hypot(q.x, q.z)) * hs, 0.5) + (h.pitch ?? 0), roll: h.roll } };
    eyes = { ...aimEyes(headOf(at, yaw, pose, scale), aim), ...eyes0 };
  }
  if (t !== undefined && eyes.pitch !== Math.PI) eyes = { ...eyes, open: (eyes.open ?? 0.95) * blink(t, seed) };
  const w = wrists(pose, [0, 0, 0], 0);
  return (
    <EyePerson look={look} pose={pose} eyes={eyes} {...p}>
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

// ================================================================ audience, crew and riders: a whole person in two draws (after FairShare3D)
type Who = ToyLook & { specs?: boolean; beard?: boolean; phones?: boolean };
const WHO: Record<string, Who> = {
  me: HERO, a: { top: "#F2A541", hair: "#2C2430", style: "short", skin: "#C98F66" }, b: { top: "#5B8DEF", hair: "#E4E0DA", style: "short", specs: true, beard: true }, c: { top: "#8A6FC2", hair: "#D9B26A", style: "bob" }, d: { top: "#D9775A", hair: "#1F1B22", style: "bun", skin: "#9A6B4C" },
  e: { top: "#7FB069", hair: "#B5562E", style: "curly" }, f: { top: "#E4738F", hair: "#2C2430", style: "bob", skin: "#EDB98F" }, g: { top: "#F2C230", hair: "#4A3428", style: "short", beard: true, skin: "#EDB98F" }, h: { top: "#6C7A9C", hair: "#F0EDE8", style: "bun", specs: true }, i: { top: "#58B7A8", hair: "#6B3A2E", style: "bun" },
  j: { top: "#C9654B", hair: "#8A5A35", style: "curly", specs: true }, op: { top: "#4B5170", hair: "#7A3F26", style: "short", phones: true }, dir: { top: "#C2577A", hair: "#7A3F26", style: "bun", phones: true, specs: true, legs: "#3E4668" },
};
const RND = (r: number, n = 22) => once(`mh-r${r}|${n}`, () => new THREE.SphereGeometry(r, n, Math.round(n * 0.75)));
const arr3 = (v: THREE.Vector3) => v.toArray() as V3;
const limbs = (a: V3, b: V3, r: number, r2: number, c: string): Part[] => [limb(a, b, r, r2, c), { g: RND(r, 14), c, at: a }, { g: RND(r2, 14), c, at: b }];
const SITF: ToyPose = { hip: -0.335, feet: [{ p: [-0.1, 0, 0.38] }, { p: [0.1, 0, 0.38] }] };
const RIDEF: ToyPose = { feet: [{ p: [-0.27, 0.4, 0.1], pitch: 0.3 }, { p: [0.27, 0.4, 0.1], pitch: 0.3 }] };
const POSES3: Record<string, ToyPose> = {
  sit: { ...SITF, arms: [{ to: [-0.13, 0.7, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.13, 0.7, 0.3], pole: [1, -0.4, -0.3] }] },
  shrug: { ...SITF, arms: [{ to: [-0.44, 0.98, 0.2], pole: [-0.3, -1, 0] }, { to: [0.44, 0.98, 0.2], pole: [0.3, -1, 0] }] },
  sign: { ...SITF, arms: [{ to: [-0.13, 0.7, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.27, 1.12, 0.24], pole: [1, -0.6, 0] }] },
  gasp: { ...SITF, lean: 0.12, arms: [{ to: [-0.12, 1.14, 0.3], pole: [-1, -0.7, 0] }, { to: [0.12, 1.14, 0.3], pole: [1, -0.7, 0] }] },
  cheer: { ...SITF, arms: [{ to: [-0.34, 1.36, 0.08], pole: [-1, -0.1, 0] }, { to: [0.34, 1.36, 0.08], pole: [1, -0.1, 0] }] },
  op: { lean: 0.12, arms: [{ to: [-0.24, 1.14, 0.4], pole: [-1, -0.5, 0] }, { to: [0.24, 1.14, 0.4], pole: [1, -0.5, 0] }] },
  rideS: { ...RIDEF, lean: 0.16, arms: [{ to: [-0.1, 1.02, 0.36], pole: [-1, -0.5, 0] }, { to: [0.1, 1.02, 0.36], pole: [1, -0.5, 0] }] },
  rideH: { ...RIDEF, arms: [{ to: [-0.34, 1.66, 0.1], pole: [-1, -0.1, 0] }, { to: [0.34, 1.66, 0.1], pole: [1, -0.1, 0] }] },
  beam: { feet: [{ p: [-0.2, 0, 0] }, { p: [0.2, 0, 0] }], hip: -0.05, arms: [{ to: [-0.62, 1.34, 0.04], pole: [-0.2, -1, 0] }, { to: [0.62, 1.34, 0.04], pole: [0.2, -1, 0] }] },
};
const TORSO3: [number, number][] = [[0, -0.05], [0.12, -0.045], [0.158, 0.0], [0.165, 0.1], [0.168, 0.24], [0.182, 0.36], [0.172, 0.44], [0.12, 0.505], [0.066, 0.53], [0, 0.535]];
const palBody = (who: string, pose: string) => build(`mh-pb${who}|${pose}`, () => {
  const w = WHO[who], J = joints(POSES3[pose]), e = new THREE.Euler().setFromRotationMatrix(J.M), top = w.top ?? INKY.teal, legs = w.legs ?? "#4A5578", skin = w.skin ?? "#F7CBA6";
  const body = once("mh-torso", () => new THREE.LatheGeometry(new THREE.SplineCurve(TORSO3.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(26).map((q) => new THREE.Vector2(Math.max(0, q.x), q.y)), 28));
  return [
    ...J.legs.flatMap((l): Part[] => [...limbs(arr3(l.h), arr3(l.mid), 0.086, 0.068, legs), ...limbs(arr3(l.mid), arr3(l.end), 0.068, 0.056, legs), { g: BX(0.105, 0.075, 0.215, 0.036), c: "#FFFFFF", at: [l.end.x, l.end.y - 0.03, l.end.z + 0.045], rot: [l.pitch, 0, 0] }]),
    { g: body, c: top, at: [0, J.hipY, 0], rot: [e.x, e.y, e.z], s: [1, 1, 0.8] }, limb(arr3(J.T(0, 0.48, 0)), arr3(J.T(0, 0.62, 0.01)), 0.058, 0.058, skin),
    ...J.arms.flatMap((a): Part[] => [{ g: RND(0.074, 14), c: top, at: arr3(a.sh) }, ...limbs(arr3(a.sh), arr3(a.mid), 0.066, 0.054, top), ...limbs(arr3(a.mid), arr3(a.end), 0.054, 0.044, top), { g: RND(0.056, 16), c: skin, at: arr3(a.end.clone().add(a.end.clone().sub(a.mid).normalize().multiplyScalar(0.04))) }]),
  ];
});
type Mood = "happy" | "laugh" | "wow" | "hmm" | "flat" | "sad";
const CURL3: V3[] = [[0, 0.2, 0.09], [0.11, 0.19, 0.08], [-0.11, 0.19, 0.08], [0.18, 0.13, 0.03], [-0.18, 0.13, 0.03], [0.2, 0.05, -0.05], [-0.2, 0.05, -0.05], [0.15, 0.12, -0.13], [-0.15, 0.12, -0.13], [0, 0.23, -0.02], [0.12, 0.21, -0.03], [-0.12, 0.21, -0.03], [0, 0.14, -0.18], [0.12, 0.0, -0.17], [-0.12, 0.0, -0.17]];
const palHead = (who: string, mood: Mood) => build(`mh-ph${who}|${mood}`, () => {
  const w = WHO[who], skin = w.skin ?? "#F7CBA6", hair = w.hair ?? "#4A3428", ink = "#2B2530", st = w.style ?? "curly";
  const o: Part[] = [{ g: RND(0.2, 32), c: skin, s: [1, 1.05, 0.98] }, ...[-1, 1].map((s): Part => ({ g: RND(1, 14), c: skin, at: [s * 0.198, -0.01, 0], s: [0.03, 0.045, 0.036] })), { g: RND(1, 14), c: skin, at: [0, -0.028, 0.208], s: [0.025, 0.022, 0.026] }];
  o.push({ g: once("mh-hair", () => new THREE.SphereGeometry(1, 32, 18, 0, Math.PI * 2, 0, 1.45)), c: hair, at: [0, 0.006, -0.008], rot: [-0.42, 0, 0], s: [0.214, 0.224, 0.212] });
  if (st === "curly") CURL3.forEach((p) => o.push({ g: RND(0.082, 14), c: hair, at: p }));
  if (st === "bun" || st === "bob") { for (const s of [-1, 1]) o.push(...limbs([s * 0.185, 0.09, 0.02], st === "bob" ? [s * 0.19, -0.17, -0.03] : [s * 0.19, -0.03, -0.03], 0.055, 0.05, hair)); o.push(st === "bob" ? { g: RND(1, 20), c: hair, at: [0, -0.05, -0.1], s: [0.21, 0.19, 0.13] } : { g: RND(0.1, 18), c: hair, at: [0, 0.25, -0.07] }, ...limbs([-0.12, 0.145, 0.105], [0.05, 0.19, 0.09], 0.05, 0.05, hair)); }
  if (w.beard) o.push({ g: RND(1, 20), c: hair, at: [0, -0.115, 0.07], s: [0.165, 0.11, 0.125] }, ...limbs([-0.06, -0.058, 0.188], [0.06, -0.058, 0.188], 0.018, 0.018, hair));
  if (w.phones) o.push({ g: new THREE.TorusGeometry(0.243, 0.016, 10, 36, Math.PI), c: "#2B2F3A", at: [0, 0, -0.01] }, ...[-1, 1].flatMap((s): Part[] => [{ g: RND(1, 16), c: "#2B2F3A", at: [s * 0.24, -0.02, 0], s: [0.04, 0.066, 0.066] }, { g: RND(1, 14), c: "#F2A800", at: [s * 0.268, -0.02, 0], s: [0.018, 0.034, 0.034] }]), ...limbs([0.25, -0.07, 0.02], [0.13, -0.13, 0.2], 0.008, 0.008, "#2B2F3A"), { g: RND(0.02, 10), c: "#2B2F3A", at: [0.12, -0.132, 0.205] });
  const gz: [number, number] = mood === "hmm" ? [0.4, 0.6] : mood === "sad" ? [0, -0.35] : [0, 0], arc = (r: number, th: number, a: number, up: boolean) => new THREE.TorusGeometry(r, th, 7, 16, a).rotateZ((up ? 1 : -1) * Math.PI / 2 - a / 2);
  for (const s of [-1, 1]) {
    const c: V3 = [s * 0.08, 0.03, 0.142];
    if (mood === "laugh") o.push({ g: arc(0.036, 0.0085, 2.1, true), c: ink, at: [s * 0.078, 0.02, 0.186], rot: [-0.1, s * 0.38, 0] });
    else { const q = mood === "wow" ? 1.14 : 1, d = new THREE.Vector3(gz[0], gz[1], 1.25).normalize(), at = (k: number): V3 => [c[0] + d.x * k, c[1] + d.y * k, c[2] + d.z * k]; o.push({ g: RND(0.062, 22), c: "#FFFFFF", at: c, s: [q, q, q] }, { g: RND(1, 20), c: "#3F7FC4", at: at(0.042), s: [0.041, 0.041, 0.026] }, { g: RND(1, 16), c: "#17141C", at: at(0.052), s: [0.025, 0.025, 0.021] }, { g: RND(0.0095, 10), c: "#FFFFFF", at: [at(0.066)[0] + 0.013, at(0.066)[1] + 0.017, at(0.066)[2] + 0.004] }); }
    const bt = mood === "sad" ? 0.45 : mood === "wow" ? 0.12 : mood === "hmm" ? (s > 0 ? -0.05 : 0.3) : 0.1, by = mood === "wow" || (mood === "hmm" && s > 0) ? 0.15 : 0.122;
    o.push({ g: BX(0.08, 0.018, 0.018, 0.008), c: hair === "#F0EDE8" || hair === "#E4E0DA" ? "#B9B2AA" : hair, at: [s * 0.084, by, 0.186 - (by - 0.12) * 0.5], rot: [-0.25, s * 0.4, -s * bt] });
    o.push({ g: RND(1, 12), c: `#${new THREE.Color(skin).lerp(new THREE.Color("#F0708A"), 0.4).getHexString()}`, at: [s * 0.12, -0.05, 0.145], s: [0.034, 0.022, 0.02] });
    if (w.specs) o.push({ g: new THREE.TorusGeometry(0.066, 0.007, 8, 26), c: ink, at: [s * 0.082, 0.03, 0.204], rot: [0, s * 0.2, 0] });
  }
  if (mood === "laugh") o.push({ g: RND(1, 20), c: "#7A2230", at: [0, -0.09, 0.166], s: [0.062, 0.045, 0.026], rot: [0.4, 0, 0] }, { g: BX(0.085, 0.02, 0.016, 0.006), c: "#FFFFFF", at: [0, -0.066, 0.186], rot: [0.35, 0, 0] });
  else if (mood === "wow") o.push({ g: RND(1, 18), c: "#7A2230", at: [0, -0.096, 0.172], s: [0.034, 0.042, 0.018], rot: [0.42, 0, 0] });
  else if (mood === "hmm" || mood === "flat") o.push(...limbs([-0.04, -0.088, 0.183], [0.035, mood === "hmm" ? -0.074 : -0.088, 0.186], 0.0085, 0.0085, ink));
  else o.push({ g: arc(0.056, 0.0088, 1.7, mood === "sad"), c: ink, at: [0, mood === "sad" ? -0.135 : -0.05, mood === "sad" ? 0.165 : 0.186], rot: [0.36, 0, 0] });
  return o;
});
type PalP = { who: string; pose?: string; mood?: Mood; at?: V3; yaw?: number; s?: number; hy?: number; hp?: number; hr?: number; roll?: number; tint?: string; children?: React.ReactNode };
const Pal: React.FC<PalP> = ({ who, pose = "sit", mood = "happy", at = [0, 0, 0], yaw = 0, s = 1, hy = 0, hp = 0, hr = 0, roll = 0, tint, children }) => {
  const J = once(`mh-pj${pose}`, () => joints(POSES3[pose])), m = painted(0.62, tint ? { tint } : {});
  return s <= 0.02 ? null : <group position={at} rotation={[0, yaw, roll]} scale={s} dispose={null}><Built g={palBody(who, pose)} mat={m} /><group position={[J.head.x, J.head.y, J.head.z]} rotation={[hp, hy, hr, "YXZ"]}><Built g={palHead(who, mood)} mat={m} /></group>{children}</group>;
};
// rows of seats that rise to the back
const SEATW = 0.72, ROWD = 0.92, RISE = 0.44;
const AUDI = "fbcaedghijcbgafdjieh".split("");
const seatGeo = () => build("mh-seat", () => [{ g: BX(0.6, 0.66, 0.1, 0.05), c: "#A63A59", at: [0, 0.76, -0.27] }, { g: BX(0.58, 0.13, 0.5, 0.05), c: "#BC4664", at: [0, 0.4, 0.02] }, { g: BX(0.07, 0.36, 0.44, 0.03), c: "#5B2138", at: [-0.33, 0.42, 0] }, { g: BX(0.07, 0.36, 0.44, 0.03), c: "#5B2138", at: [0.33, 0.42, 0] }]);
type SeatP = { t: number; rows?: number; cols?: number; at?: V3; yaw?: number; tint?: string; pose?: (r: number, i: number) => string; mood?: (r: number, i: number) => Mood; hop?: (r: number, i: number) => number; look?: number; skip?: (r: number, i: number) => boolean; children?: React.ReactNode };
const Seats: React.FC<SeatP> = ({ t, rows = 4, cols = 5, at, yaw = 0, tint, pose = () => "sit", mood = () => "happy", hop = () => 0, look = 0, skip = () => false, children }) => (
  <group position={at} rotation={[0, yaw, 0]} dispose={null}>
    {Array.from({ length: rows }, (_, r) => <RBox key={r} at={[0, r * RISE - 0.42, -r * ROWD]} size={[cols * SEATW + 6, 0.84, 0.94]} r={0.02} mat={clay(tint ? (r % 2 ? "#3A2340" : "#432949") : r % 2 ? "#6E3552" : "#7B3E5C", { rough: 0.9 })} />)}
    {Array.from({ length: rows * cols }, (_, k) => { const r = Math.floor(k / cols), i = k % cols, x = (i - (cols - 1) / 2) * SEATW + (r % 2 ? 0.3 : 0), n = r * 7 + i;
      return <group key={k} position={[x, r * RISE, -r * ROWD]}><Built g={seatGeo()} mat={painted(0.8, tint ? { tint } : {})} />{skip(r, i) ? null : <Pal who={AUDI[n % AUDI.length]} pose={pose(r, i)} mood={mood(r, i)} at={[0, hop(r, i), 0]} tint={tint} hy={look + 0.14 * Math.sin(t * 0.9 + n * 1.7)} hr={0.05 * Math.sin(t * 1.3 + n)} />}</group>; })}
    {children}
  </group>
);

// ================================================================ the studio: a sunburst with bulbs, curtains, a lighting truss with beams, the audience's backs, a camera
const curtainGeo = () => once("mh-curtain", () => {
  const g = new THREE.PlaneGeometry(12, 7, 420, 1), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setZ(i, 0.1 * Math.sin(x * 8.5) + 0.035 * Math.sin(x * 19 + 1)); }
  g.computeVertexNormals();
  return g;
});
const SUN: V3 = [0, 1.15, -2.1], SUNR = 3.35;
const sunGeo = () => once("mh-sun", () => {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], N = 32, C = ["#D0476A", "#A32E50"].map((c) => new THREE.Color(c)), D = ["#8E2747", "#6E1C39"].map((c) => new THREE.Color(c));
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) {
    const a = (i / N + k / N / 4) * Math.PI * 2, b = (i / N + (k + 1) / N / 4) * Math.PI * 2;
    for (const [q, r] of [[a, 0], [a, SUNR], [b, SUNR]]) { pos.push(Math.sin(q) * r, Math.cos(q) * r, 0); nor.push(0, 0, 1); const c = (r ? D : C)[i % 2]; col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  for (const [n, v] of [["position", pos], ["normal", nor], ["color", col]] as [string, number[]][]) g.setAttribute(n, new THREE.Float32BufferAttribute(v, 3));
  g.index = null;
  // the triangles run clockwise from the front: turn them
  const P = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < P.count; i += 3) { const x = P.getX(i + 1), y = P.getY(i + 1); P.setXY(i + 1, P.getX(i + 2), P.getY(i + 2)); P.setXY(i + 2, x, y); }
  return g;
});
const stageGeo = () => build("mh-stage", () => {
  const o: Part[] = [{ g: BX(14, 0.16, 5.0, 0.04), c: "#DDA878", at: [0, -0.08, 0.1] }, { g: BX(14, 1.6, 0.1), c: "#5A1F38", at: [0, -0.9, 2.52] }, { g: BX(14, 0.07, 0.14, 0.03), c: GOLD, at: [0, -0.15, 2.6] }, { g: BX(14, 0.1, 9), c: "#3A2340", at: [0, -1.25, 6.8] }];
  for (let i = 0; i < 10; i++) o.push({ g: BX(14, 0.003, 0.014), c: "#C28C5E", at: [0, 0.0015, -2.2 + 0.5 * i] });
  o.push({ g: new THREE.TorusGeometry(SUNR, 0.09, 12, 90, Math.PI * 1.3).rotateZ(-Math.PI * 0.15), c: GOLD, at: [SUN[0], SUN[1], SUN[2] + 0.03] });
  return o;
});
const trussGeo = () => build("mh-truss", () => {
  const o: Part[] = [], c = "#8D8AA0", w = 5.6;
  for (const [y, z] of [[0, 0], [0.3, 0], [0.15, 0.26]]) o.push(limb([-w, y, z], [w, y, z], 0.024, 0.024, c));
  for (let i = 0; i < 28; i++) { const x = -w + i * 0.4, u = i % 2; o.push(limb([x, u ? 0.3 : 0, 0], [x + 0.4, u ? 0 : 0.3, 0], 0.013, 0.013, c), limb([x, u ? 0.15 : 0, u ? 0.26 : 0], [x + 0.4, u ? 0 : 0.15, u ? 0 : 0.26], 0.013, 0.013, c)); }
  return o;
});
const lampGeo = () => build("mh-lamp", () => [{ g: CY(0.15, 0.3, 26, 0.09), c: "#2E2A3C", at: [0, 0, 0] }, { g: CY(0.165, 0.05, 26), c: "#46415A", at: [0, -0.14, 0] }, { g: CY(0.05, 0.12, 16), c: "#2E2A3C", at: [0, 0.2, 0] }]);
const shaftGeo = () => once("mh-shaft", () => { const g = new THREE.CylinderGeometry(1, 0.12, 1, 40, 16, true).translate(0, 0.5, 0), P = g.attributes.position, c: number[] = []; for (let i = 0; i < P.count; i++) { const k = Math.pow(1 - clamp01(P.getY(i)), 1.15); c.push(k, k, k); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; });
const shaftMat = (c: string, k: number) => once(`mh-shm${c}${Math.round(k * 40)}`, () => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(c).multiplyScalar(Math.round(k * 40) / 40), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide, toneMapped: false, fog: false }));
const YU = new THREE.Vector3(0, 1, 0);
const Shaft: React.FC<{ a: V3; b: V3; r: number; k?: number; c?: string }> = ({ a, b, r, k = 1, c = "#FFE3AE" }) => {
  if (k <= 0.03) return null;
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(YU, d.normalize());
  return <group position={A} quaternion={q}>{[[1, 0.13], [0.6, 0.13]].map(([w, o], i) => <mesh key={i} scale={[r * w, L, r * w]} geometry={shaftGeo()} material={shaftMat(c, o * k)} renderOrder={-1} />)}</group>;
};
const RIM = Array.from({ length: 27 }, (_, i) => { const a = -1.02 + (i / 26) * 2.04; return [SUN[0] + Math.sin(a) * SUNR, SUN[1] + Math.cos(a) * SUNR, SUN[2] + 0.14] as V3; });
const FOOT = Array.from({ length: 27 }, (_, i) => [-3.9 + 0.3 * i, -0.32, 2.6] as V3);
const TR: V3 = [0, 4.5, -1.35];
type BeamS = { to: V3; k?: number; c?: string; r?: number; x?: number; back?: number }; // back: the depth at which it lands (behind the fronts of the doors, so that it lights the air and not the faces)
const HAIRD = ["#3A2830", "#2A2230", "#5A3C34", "#6B5244", "#8A7A74", "#40302E"], SHIRTD = ["#4F6A86", "#7E5A52", "#5E5480", "#4F7468", "#86604A", "#7A4A62"];
// the front rows from behind: heads and shoulders in the half-dark
const PITP = Array.from({ length: 24 }, (_, k) => { const r = Math.floor(k / 12), i = k % 12; return { x: -4.0 + 0.74 * i + (r ? 0.34 : 0) + 0.08 * (random(`px${k}`) - 0.5), z: 3.5 + 0.85 * r, y: 0.2 - 0.1 * r + 0.08 * random(`py${k}`), k }; });
const Pit: React.FC<{ t: number; at?: V3; up?: number }> = ({ t, at = [0, 0, 0], up = 0 }) => {
  const bob = (k: number) => 0.02 * Math.sin(t * 2.2 + k * 1.9) + 0.07 * up * Math.abs(Math.sin(t * 7 + k)), sph = RND(1, 20), P = (k: number, dx: number, dy: number, dz: number): V3 => { const p = PITP[k]; return [at[0] + p.x + dx, at[1] + p.y + dy + bob(k), at[2] + p.z + dz]; };
  const buns = PITP.filter((p) => p.k % 4 === 1), hands = up > 0.05 ? PITP.filter((p) => p.k % 3 !== 1) : [];
  return (
    <group dispose={null}>
      <Copies geo={sph} mat={clay("#FFFFFF", { rough: 0.85 })} items={PITP.map((p) => ({ p: P(p.k, 0, -0.5, 0), s: [0.27, 0.34, 0.2] as V3, c: SHIRTD[(p.k * 5) % 6] }))} />
      <Copies geo={sph} mat={clay("#FFFFFF", { rough: 0.8 })} items={PITP.map((p) => ({ p: P(p.k, 0, 0, 0), s: [0.205, 0.215, 0.205] as V3, c: HAIRD[(p.k * 7) % 6] }))} />
      <Copies geo={sph} mat={clay("#FFFFFF", { rough: 0.6 })} items={PITP.flatMap((p) => [-1, 1].map((s) => ({ p: P(p.k, s * 0.2, -0.04, -0.02), s: [0.03, 0.045, 0.035] as V3, c: "#C99272" })))} />
      <Copies geo={sph} mat={clay("#FFFFFF", { rough: 0.8 })} items={buns.map((p) => ({ p: P(p.k, 0, 0.24, 0.05), s: 0.1, c: HAIRD[(p.k * 7) % 6] }))} />
      {hands.map((p) => { const s = p.k % 2 ? 1 : -1, a = P(p.k, s * 0.26, -0.3, 0), b = P(p.k, s * 0.3, 0.16 + 0.12 * up, -0.05); return <Seg key={p.k} a={a} b={b} r={0.055} mat={clay(SHIRTD[(p.k * 5) % 6], { rough: 0.85 })} />; })}
      {hands.length ? <Copies key={hands.length} geo={sph} mat={clay("#FFFFFF", { rough: 0.6 })} items={hands.map((p) => ({ p: P(p.k, (p.k % 2 ? 1 : -1) * 0.31, 0.24 + 0.12 * up, -0.05), s: 0.07, c: "#D9A07C" }))} /> : null}
    </group>
  );
};
const tvGeo = () => build("mh-tv", () => [
  { g: BX(0.32, 0.36, 0.66, 0.05), c: "#7C829C", at: [0, 1.3, 0] }, { g: BX(0.34, 0.1, 0.5, 0.03), c: "#5B6080", at: [0, 1.14, 0] }, { g: CY(0.12, 0.3, 26), c: "#2B2733", at: [0, 1.31, -0.46], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.15, 0.12, 26), c: "#3B3642", at: [0, 1.31, -0.6], rot: [Math.PI / 2, 0, 0] },
  { g: BX(0.36, 0.27, 0.16, 0.03), c: "#3B3F52", at: [0, 1.64, 0.16] }, { g: BX(0.3, 0.21, 0.01), c: "#FFF3DC", at: [0, 1.64, 0.245] }, { g: BX(0.07, 0.15, 0.01), c: PICK, at: [-0.09, 1.63, 0.252] }, { g: BX(0.07, 0.15, 0.01), c: OTHER, at: [0, 1.63, 0.252] }, { g: BX(0.07, 0.15, 0.01), c: OTHER, at: [0.09, 1.63, 0.252] },
  limb([-0.13, 1.16, 0.28], [-0.24, 1.1, 0.56], 0.018, 0.018, "#2B2733"), limb([0.13, 1.16, 0.28], [0.24, 1.1, 0.56], 0.018, 0.018, "#2B2733"), limb([0, 0.1, 0], [0, 1.12, 0], 0.09, 0.07, "#9AA0B8"), { g: CY(0.36, 0.1, 30, 0.3), c: "#5B6080", at: [0, 0.1, 0] },
]);
const Tv: React.FC<{ at: V3; yaw?: number; s?: number; t: number; who?: boolean }> = ({ at, yaw = 0, s = 1, t, who = true }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
    <Built g={tvGeo()} mat={painted(0.45, { coat: 0.3 })} /><Ball at={[0.1, 1.53, -0.1]} r={0.035} mat={clay("#FF3B4E", { emissive: "#FF2038", glow: Math.sin(t * 4) > -0.3 ? 1.4 : 0.4 })} shadow={false} />
    {who ? <Pal who="op" pose="op" at={[0, 0, 0.98]} yaw={Math.PI} hy={0.1 * Math.sin(t)} /> : null}
  </group>
);
const Dusk: React.FC<{ k?: number; c?: string }> = ({ k = 0.5, c = "38,8,34" }) => <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1920, background: `linear-gradient(180deg, rgba(${c},${(0.55 * k).toFixed(3)}) 0px, rgba(${c},0) 420px), radial-gradient(82% 56% at 50% 54%, rgba(${c},0) 52%, rgba(${c},${(0.75 * k).toFixed(3)}) 100%)` }} />;
type ShowP = StudioProps & { t: number; dim?: number; truss?: boolean; pit?: boolean; up?: number; beams?: BeamS[]; dusk?: number };
const Show: React.FC<ShowP> = ({ t, children, dim = 0, truss = true, pit, up = 0, beams, dusk, ...p }) => {
  const on = (i: number) => (i + Math.floor(t * 4)) % 2 === 0, all = [...RIM, ...FOOT], bs = beams ?? [-1.24, 0, 1.24].map((x): BeamS => ({ to: [x, 0, 0.4], k: 0.8 }));
  return (
    <>
      <Studio at={[0, 1, 0]} area={3.4} floor={false} bg="#2E0E26" light={lerp(2.35, 0.75, dim)} ambient={lerp(0.76, 0.36, dim)} shade={0.8} keyDir={[-2.6, 6.4, 5.4]} {...p}>
        <group dispose={null}>
          <mesh geometry={sunGeo()} position={SUN} material={painted(0.85)} receiveShadow />
          {[-1, 1].map((s) => <mesh key={s} geometry={curtainGeo()} position={[s * 5.35, 3.2, -1.75]} scale={[0.42, 1.4, 1.6]} material={clay("#8C2743", { rough: 0.8 })} castShadow receiveShadow />)}
          <mesh geometry={curtainGeo()} position={[0, 4, -2.7]} scale={[1.3, 1.6, 1]} material={clay("#4A1430", { rough: 0.9 })} />
          <Built g={stageGeo()} mat={painted(0.42, { coat: 0.35 })} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0.2]} scale={[1, 0.72, 1]} material={clay("#FFF1CE", { emissive: "#FFE3A0", glow: 0.5 })} receiveShadow><ringGeometry args={[2.62, 2.7, 90]} /></mesh>
          <Swarm max={all.length} shadow={false} mat={LIT} pts={all.map((q, i) => ({ p: q, r: on(i) ? 0.055 : 0 }))} /><Swarm max={all.length} shadow={false} mat={clay("#E8A95A", { rough: 0.4 })} pts={all.map((q, i) => ({ p: q, r: on(i) ? 0 : 0.05 }))} />
          {truss ? <><Built g={trussGeo()} mat={painted(0.35, { env: 0.8 })} at={TR} shadow={false} />
            {bs.map((b, i) => { const x = b.x ?? b.to[0] * 0.9, a: V3 = [x, TR[1] - 0.2, TR[2] + 0.12], to: V3 = [b.to[0], b.to[1], b.back ?? -1.62], d = new THREE.Vector3(...to).sub(new THREE.Vector3(...a)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); return <group key={i}><group position={a} quaternion={q}><Built g={lampGeo()} mat={painted(0.4)} shadow={false} /><Ball at={[0, -0.16, 0]} r={[0.14, 0.03, 0.14]} mat={clay(b.c ?? "#FFF2C4", { emissive: b.c ?? "#FFE9A0", glow: 1.2 })} shadow={false} /></group><Shaft a={[a[0] + d.x * 0.16, a[1] + d.y * 0.16, a[2] + d.z * 0.16]} b={to} r={b.r ?? 0.62} k={b.k ?? 0.8} c={b.c} /></group>; })}</> : null}
          {pit ? <Pit t={t} up={up} /> : null}
        </group>
        <directionalLight position={[-5, 3.5, -3]} intensity={0.8} color="#FF86B4" /><directionalLight position={[5, 3.5, -3]} intensity={0.8} color="#86A8FF" />
        {children}
      </Studio>
      <Dusk k={dusk ?? lerp(0.5, 0.85, dim)} />
    </>
  );
};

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
const MICH: HandSpec = { i: 1, dir: [-0.5, 0.75, 0.3], up: [0.6, 0.2, 0.7], pose: "fist" };
const Mic: React.FC<{ pose: ToyPose }> = ({ pose }) => { const w = wrists(pose, [0, 0, 0], 0)[1].c, a: V3 = [w[0] - 0.045, w[1] + 0.02, w[2] + 0.04]; return <><Seg a={a} b={[a[0] - 0.03, a[1] + 0.13, a[2] + 0.0]} r={0.017} mat={clay("#3B3642", { rough: 0.4 })} /><Ball at={[a[0] - 0.038, a[1] + 0.165, a[2]]} r={0.038} mat={metal("#9AA3AE", { rough: 0.5 })} /></>; };

// ================================================================ hook
const BIGSWEAT: [number, number, number, number][] = [[0.98, 0.5, 0, 1], [-0.92, 0.55, 0.3, 1], [-1.2, 0.2, 0.62, 0.8], [1.25, 0.12, 0.8, 0.85], [0.2, 0.52, 0.5, 0.75], [-0.3, 0.5, 0.15, 0.7]];
const Drops: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => <>{BIGSWEAT.map(([a, e, o, s], i) => { const u = (t * 0.42 + o) % 1, el = e - u * 0.85, r = 0.208; return <Ball key={i} at={[Math.sin(a) * Math.cos(el) * r, Math.sin(el) * r * 1.05, Math.cos(a) * Math.cos(el) * r]} r={[0.013 * s, 0.021 * s, 0.012 * s]} mat={fade("#9FDCFA", k * Math.min(1, u * 5) * (1 - Math.max(0, u - 0.8) * 5), { rough: 0.05, coat: 1, env: 1.6 })} shadow={false} />; })}</>;
const goatAt = (i: 0 | 1): V3 => [i ? 0.13 : -0.13, 0.04, 0.34];
const Open: React.FC<ShotP> = ({ t, T }) => {
  const win = smooth((t - T.prize + 0.15) / 0.3), flash = t < T.prize - 0.1 ? 0.4 : 0.55 + 0.45 * Math.sin((t - T.prize) * 11), hopC = 0.12 * Math.abs(Math.sin((t - T.prize) * 7)) * clamp01((t - T.prize + 0.05) / 0.1) * (1 - ramp(t, T.prize + 1.0, 0.4));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.36, 0.2], h: 3.5, yaw: 0.0, pitch: 0.035, fov: 40 }, { at: 0.1, dur: 1.5, c: [0, 1.34, 0.2], h: 3.36, yaw: 0.02 }, { at: T.prize - 0.45, dur: 1.5, c: [0.0, 1.26, 0.25], h: 2.95, yaw: -0.05, pitch: 0.05 }]);
  const you: V3 = [-0.6, 0, 1.2], him: V3 = [0.64, 0, 1.2], j = 0.012 * Math.sin(t * 17), look: V3 = win > 0.5 ? [0.25, 1.1, 2.3] : [0.35 * Math.sin(t * 1.7), 1.7, 8];
  return (
    <>
      <Show t={t} view={cam} pit up={win} beams={[{ to: [-1.24, 0, 0.3], k: 0.7 * (1 - 0.7 * win) }, { to: [0, 0.1, 0.3], k: 0.9 + 0.7 * win, r: 0.7, c: "#FFF0C0" }, { to: [1.24, 0, 0.3], k: 0.7 * (1 - 0.7 * win) }]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} sign={1} open={1} max={1.62} t={t} bulbs={i === 1 && win > 0.5 ? 2 : 1} hop={0.07 * bump(t, 0.42 + 0.13 * i, 0.36)}>
          {i === 1 ? <group rotation={[0, 0.24 * Math.sin(t * 1.7), 0]}><Podium h={0.34} /><Car at={[0, 0.38 + hopC, 0]} s={0.98} lights={flash} /></group> : <Goat at={goatAt(i ? 1 : 0)} s={1.24} i={i ? 1 : 0} t={t} yaw={i ? -0.05 : 0.05} turn={lerp(0.1 * Math.sin(t * 1.4 + i), i ? -0.7 : 0.7, win)} open={i ? 0.62 : 0.85} />}
        </Booth>)}
        <Confetti at={[0, 1.6, 0.7]} t={t} t0={T.prize} n={70} s={1.1} seed="pr" />
        <People at={you} t={t} look={HERO} aim={look} pose={{ hip: -0.01 + 0.03 * win * Math.abs(Math.sin(t * 8)), arms: [{ to: [-0.215 + j, 1.5, 0.13], pole: [-1, -0.5, 0.2] }, { to: [0.215 + j, 1.5, 0.13], pole: [1, -0.5, 0.2] }], face: { open: lerp(0.45, 0.8, win), brow: 1, worry: 0.7 * (1 - win), blush: 0.6 } }} hands={[{ i: 0, dir: [0.35, 0.95, 0.05], up: [-1, 0.2, 0.1], pose: "open" }, { i: 1, dir: [-0.35, 0.95, 0.05], up: [1, 0.2, 0.1], pose: "open" }]} onHead={<Drops t={t + 0.6} />} />
        <Host at={him} t={t} seed={2} yaw={-0.08} aim={[0.4, 1.7, 8]} pose={{ side: -0.04, arms: [{ to: [-0.36 - 0.02 * win, 1.6 + 0.02 * Math.sin(t * 5), 0.1], pole: [-1, -0.5, 0] }, { to: [0.15, 1.27, 0.24], pole: [0.9, -0.7, -0.1] }], face: { smile: 1, brow: 0.7, blush: 0.5 } }} hands={[{ i: 0, dir: [-0.45, 0.9, 0.1], up: [-0.3, 0, -1], pose: "open" }, MICH]}><Mic pose={{ side: -0.04, arms: [{}, { to: [0.15, 1.27, 0.24], pole: [0.9, -0.7, -0.1] }] }} /></Host>
      </Show>
    </>
  );
};
// the two who are nobody's prize, eye to eye
const GoatFace: React.FC<{ t: number; i: 0 | 1; t0: number; baa?: number }> = ({ t, i, t0, baa = 99 }) => {
  const u = t - t0, k = bump(t, baa, 0.75), cam = shotAt(t, [{ at: -1, c: [0.02, 1.4, 0.35], h: i ? 1.5 : 1.3, yaw: i ? -0.28 : 0.3, pitch: 0.02, fov: 38 }, { at: t0, dur: 1.4, c: [0.02, 1.4, 0.35], h: i ? 1.2 : 1.1, yaw: i ? -0.12 : 0.18 }]);
  return (
    <>
      <Show t={t} view={cam} at={[0, 1.2, 0.4]} area={2} truss={false} dusk={0.6}>
        {[-1, 0, 1].map((n) => <Booth key={n} at={[n * 1.24, 0, 0]} open={n ? 0 : 1} max={1.92} t={t} bulbs={1}>{n ? null : <Goat at={[0, 0.04, 0.62 + 0.22 * k]} s={1.24} i={i} t={t} baa={k} open={i ? 0.66 : 0.42 + 0.3 * smooth((u - 0.45) / 0.2)} turn={i ? 0.1 * Math.sin(u * 2) : lerp(0.32, 0.0, smooth((u - 0.4) / 0.25))} tilt={i ? 0 : 0.1 * smooth((u - 0.4) / 0.25)} mouth={i ? undefined : <GrassBunch />} />}</Booth>)}
      </Show>
      {k > 0.02 ? <Baa p={{ x: 815, y: 400 }} k={Math.min(1, k * 2)} /> : null}
    </>
  );
};
// a mouthful of the host's bow tie
const GrassBunch: React.FC = () => <group position={[0.05, -0.135, 0.29]} rotation={[0.2, 0.1, -0.35]}>{[-1, 1].map((q) => <Ball key={q} at={[q * 0.062, 0, 0]} r={[0.062, 0.042, 0.026]} rot={[0, 0, q * 0.25]} mat={gloss(LOSE)} />)}<Ball at={[0, 0, 0.01]} r={0.028} mat={gloss("#9E1830")} /></group>;
const Baa: React.FC<{ p: { x: number; y: number }; k: number }> = ({ p, k }) => k <= 0.02 ? null : <div style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%,-50%) rotate(-12deg) scale(${Math.min(1.1, k)})`, fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "#FFFFFF", textShadow: RIMT, whiteSpace: "nowrap" }}>Մե՜</div>;
// closed booths change places like cups over a ball, seen from the lighting bridge
const Shuffle: React.FC<ShotP> = ({ t, T }) => {
  const c0 = T.goats + 0.42, k = 1 - Math.min(1, Math.max(0, t - c0) / 0.18) ** 2, sh = clamp01((t - c0 - 0.2) / 0.78);
  const spot = (i: number): V3 => {
    let x = [0, 1, 2][i], z = 0, px = x; const u = sh * 2;
    const sw = (a: number, b: number, q: number) => { if (px !== a && px !== b) return; const f = px === a ? 1 : -1, e = smooth(q); x = px + f * e; z = f * 0.76 * Math.sin(Math.PI * e); if (q >= 1) { px += f; x = px; z = 0; } };
    sw(0, 1, clamp01(u)); if (u > 1) sw(1, 2, clamp01(u - 1));
    return sh >= 1 ? [BXS[i], 0, 0] : [BXS[0] + 1.24 * x, 0, z];
  };
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 4.3, yaw: 0.16, pitch: 0.5 }, { at: c0, dur: 1.1, c: [0, 1.0, 0], h: 3.9, yaw: -0.12, pitch: 0.42 }]);
  return (
    <Show t={t} view={cam} truss={false} pit up={0.6} beams={[]}>
      {[0, 1, 2].map((i) => <Booth key={i} at={spot(i)} n={i + 1} sign={pop(t, c0 + 1.0)} open={k} max={1.66} t={t}>{k > 0.02 ? (i === 1 ? <><Podium h={0.34} /><Car at={[0, 0.38, 0]} s={0.98} /></> : <Goat at={[0, 0.04, -0.1]} s={1.2} i={i ? 1 : 0} t={t} />) : null}</Booth>)}
      {sh > 0 && sh < 1 ? [0, 1, 2].map((i) => { const p = spot(i); return Math.abs(p[2]) > 0.05 ? <Seg key={i} a={[p[0] - 0.8 * Math.sign(p[2]), 0.03, p[2] + 0.1]} b={[p[0] - 1.25 * Math.sign(p[2]), 0.03, p[2] * 0.7]} r={0.025} mat={clay("#FFF1CE", { emissive: "#FFE3A0", glow: 0.6 })} shadow={false} /> : null; }) : null}
    </Show>
  );
};
const YOU1: V3 = [-2.04, 0, 0.5];
const Pick: React.FC<ShotP> = ({ t, T }) => {
  const wk = clamp01((t - T.you + 0.1) / 0.55), arrive = wk >= 1, on = t > T.first - 0.06, k = smooth((t - T.first + 0.34) / 0.26), at: V3 = [lerp(-3.1, YOU1[0], wk), 0, YOU1[2]], yaw = arrive ? 0.55 : 1.4, tgt = local(at, yaw, [-1.6, 1.43, 0.16]);
  const cam = shotAt(t, [{ at: 0, c: [-1.45, 1.3, 0.3], h: 3.1, yaw: 0.3, pitch: 0.04 }, { at: T.you, dur: 1.3, c: [-1.32, 1.38, 0.2], h: 2.6, yaw: 0.14 }]), wp = walk(wk * 1.2, 0.92);
  return (
    <>
      <Show t={t} view={cam} beams={[{ to: [-1.24, 0, 0.4], k: 1.2, c: on ? "#FFDF7A" : "#FFE9C4" }, { to: [0, 0, 0.4], k: 0.5 }]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i === 0 && on ? "pick" : "other"} t={t} bulbs={i === 0 && on ? 2 : 1} hop={i ? 0 : 0.07 * bump(t, T.first - 0.06, 0.32)} />)}
        <People at={at} yaw={yaw} t={t} look={HERO} aim={on ? [-1.4, 1.75, 5] : [-1.3, 1.5, 0]} pose={arrive ? { arms: [{ swing: 0.03, bend: 0.2 }, { to: mix3([0.27, 0.9, 0.12], tgt, k), pole: [1, -0.7, -0.2] }], face: { smile: 1, brow: 0.6 } } : { ...wp, face: { smile: 0.6 } }} hands={arrive ? [{ i: 1, dir: k > 0.5 ? [0.25, 0.75, 0.3] : [0.1, -1, 0.1], up: k > 0.5 ? [0.2, -0.2, -1] : [1, 0, 0], pose: "open" }] : []} />
        {on ? <Confetti at={[-1.24, 1.5, 0.3]} t={t} t0={T.first - 0.04} n={26} s={0.8} seed="pk" /> : null}
      </Show>
      <Mine view={cam} on={pop(t, T.first)} size={50} p={[-1.24, 0.4, 0.14]} />
    </>
  );
};

// ================================================================ host: he knows, and hides it even from the camera
const Knows: React.FC<ShotP> = ({ t, T }) => {
  const rd = smooth((t - T.host.start + 0.15) / 0.4), hide = smooth((t - T.where + 0.02) / 0.3), wink = bump(t, T.where + 0.55, 0.42), at: V3 = [0.62, 0, 1.0];
  const cam = shotAt(t, [{ at: 0, c: [0.52, 1.44, 1], h: 1.5, yaw: 0.0, pitch: 0.04 }, { at: T.host.start - 0.1, dur: 1.1, c: [0.6, 1.47, 1], h: 1.24, yaw: 0.05 }, { at: T.where - 0.25, dur: 0.6, c: [0.62, 1.45, 1], h: 1.14, yaw: 0.62, pitch: 0.17 }, { at: T.where + 0.45, dur: 1.0, c: [0.62, 1.47, 1], h: 1.08, yaw: 0.5, pitch: 0.12 }]);
  const hand: V3 = mix3([-0.02, 1.08, 0.38], [-0.05, 1.06, 0.25], hide);
  const pose: ToyPose = { side: 0.03, twist: -0.2 * hide, arms: [{ to: hand, pole: [-1, -0.8, 0] }, { to: mix3([0.27, 0.84, 0.1], [0.07, 1.16, 0.33], hide), pole: [1, -0.7, 0.2] }], head: { roll: -0.08 * hide }, face: { smile: lerp(0.3, 1, Math.max(hide, smooth((t - T.knows) / 0.3))), brow: 0.4 + 0.7 * bump(t, T.knows, 0.8) + 0.5 * hide, blush: 0.6 } };
  const w = wrists(pose, [0, 0, 0], 0)[0].c, b = pop(t, T.knows + 0.1) * (1 - ramp(t, T.where - 0.2, 0.2)), P = (x: number, y: number) => screenOf([0.62 + x, y, 1.0], cam), big = P(0.42, 1.95);
  return (
    <>
      <Show t={t} view={cam} area={2.4} at={[0.6, 1.2, 0.8]} dim={0.12}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} sign={0} col={i ? "other" : "pick"} t={t} bulbs={i ? 1 : 2} />)}
        <Host at={at} t={t} aim={hide > 0.4 ? cam.pos : [0.6 + w[0] + 0.05, w[1] + 0.2, 1.36]} pose={pose} hands={[{ i: 0, dir: [0.75, 0.6, 0.1], up: [-0.2, -0.1, 1], pose: "open" }, { i: 1, dir: hide > 0.4 ? [-0.85, 0.35, 0.1] : [0.05, -1, 0.1], up: hide > 0.4 ? [0.1, 0.1, 1] : [1, 0, 0], pose: "open" }]} eyes={{ each: [1, 1 - wink] }}><Card at={[w[0] + 0.05, w[1] + lerp(0.17, 0.12, hide), w[2] + 0.02]} rot={[-0.35 * (1 - hide), 0.12 - 0.3 * hide, 0.05]} s={0.95 * rd} /></Host>
      </Show>
      {[[0.22, 1.76, 14], [0.27, 1.81, 21]].map(([x, y, r], i) => { const p = P(x, y); return <div key={i} style={{ position: "absolute", left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "#FFFDF6", border: "5px solid #2E2933", boxSizing: "border-box", transform: `scale(${clamp01(b)})` }} />; })}
      <Peep x={big.x} y={big.y} w={236} h={236} round on={b} bg="#FFFDF6" line="#2E2933" border={7} view={{ pos: [0.9, 1.0, 3.2], look: [0, 0.44, 0], fov: 21 }} at={[0, 0, 0]} area={1}><Car yaw={0.25 + 0.3 * Math.sin(t * 2)} lights={0.8} /></Peep>
      <Tag x={430} y={250} on={pop(t, T.knows)} size={80} bg="#FFFFFF">գիտի</Tag>
    </>
  );
};
// past your door, on to the other two: behind a studio camera
const WalkBy: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.yours + 0.2) / 1.75), hx = lerp(-0.55, 1.55, u), cam = shotAt(t, [{ at: 0, c: [-0.1, 1.2, 0.2], h: 4.3, yaw: -0.2, pitch: 0.1, fov: 40 }, { at: T.yours - 0.2, dur: 1.9, c: [0.3, 1.2, 0.2], h: 3.9, yaw: -0.1 }]), wp = walk(u * 2.1, 0.92);
  const pulse = (i: number) => (i ? 0.08 * bump(t, T.notMine + 0.05 + 0.22 * i, 0.36) : 0), no = t > T.notMine;
  return (
    <Show t={t} view={cam} pit beams={[{ to: [-1.24, 0, 0.4], k: 0.3 }, { to: [0, 0, 0.4], k: no ? 1.2 : 0.5, c: "#FFF0D8" }, { to: [1.24, 0, 0.4], k: no ? 1.2 : 0.5, c: "#FFF0D8" }]}>
      {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i ? "other" : "pick"} t={t} bulbs={i ? (no ? 2 : 1) : 0} hop={pulse(i)} />)}
      <Host at={[hx, 0, 1.0]} yaw={1.25} t={t} aim={[hx + 0.4, 1.5, 4]} pose={{ ...wp, face: { smile: 1, brow: 0.5 } }} />
      <People at={YOU1} yaw={0.7} t={t} seed={1} look={HERO} aim={[hx, 1.6, 1]} pose={{ arms: [{ swing: 0.03, bend: 0.2 }, { to: local(YOU1, 0.7, [-1.62, 1.3, 0.2]), pole: [1, -0.7, -0.2] }], face: { smile: 0.4, brow: 0.4 } }} hands={[{ i: 1, dir: [0.4, 0.75, 0.2], up: [0, -0.2, -1], pose: "open" }]} />
      <Tv at={[-1.25, -0.72, 5.0]} yaw={-0.12} t={t} s={1.05} />
    </Show>
  );
};

// ================================================================ host: he opens a door with a goat
const D3 = BXS[2];
const Reveal: React.FC<ShotP> = ({ t, T }) => {
  const at: V3 = [2.02, 0, 0.62], op = smooth((t - T.behind + 0.35) / 0.65), let_ = smooth((t - T.behind - 0.2) / 0.35), out = smooth((t - T.goat + 0.4) / 0.55), baa = bump(t, T.goat - 0.05, 0.75), yaw = -1.05 + 0.45 * let_;
  const kn = local(at, yaw, knobAt(D3, op)), gst = local(at, yaw, [D3 + 0.38, 1.05, 0.9]), pull = smooth((t - T.opens + 0.05) / 0.3);
  const pose: ToyPose = { lean: 0.1 * (1 - let_), arms: [{ to: mix3(mix3([-0.27, 0.9, 0.1], kn, pull), gst, let_), pole: [-1, -0.8, 0] }, { to: [0.24, 0.86, 0.1], pole: [1, -0.6, 0] }], face: { smile: 1, brow: 0.6 + 0.4 * baa } };
  const cam = shotAt(t, [{ at: 0, c: [1.3, 1.2, 0.2], h: 2.9, yaw: -0.36, pitch: 0.04 }, { at: T.opens, dur: 1.2, c: [1.25, 1.22, 0.3], h: 2.5, yaw: -0.22 }, { at: T.behind + 0.4, dur: 1.5, c: [1.28, 1.24, 0.5], h: 2.05, yaw: -0.02 }]);
  return (
    <>
      <Show t={t} view={cam} at={[1, 1, 0.3]} area={2.8} beams={[{ to: [0, 0, 0.4], k: 0.4 }, { to: [1.24, 0, 0.6], k: 0.6 + 0.8 * op, r: 0.75 }]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i ? "other" : "pick"} open={i === 2 ? op : 0} t={t} bulbs={i === 2 ? 2 : 1}>
          {i === 2 ? <Goat at={[0.02, 0.04, 0.05 + 0.72 * out]} s={1.2} i={1} t={t} yaw={-0.12} baa={baa} gait={out > 0 && out < 1 ? out * 1.5 : 0} turn={-0.35 * bump(t, T.goat + 0.75, 1.6)} open={lerp(0.95, 0.7, ramp(t, T.goat + 0.5, 0.4))} /> : null}
        </Booth>)}
        <Host at={at} yaw={yaw} t={t} aim={let_ > 0.5 ? [1.4, 1.5, 6] : [1.3, 1.1, 0.3]} pose={pose} hands={[{ i: 0, dir: let_ > 0.5 ? [-0.7, 0.1, 0.7] : [-0.2, 0.1, 1], up: let_ > 0.5 ? [0.1, -0.8, 0.4] : [0, 1, 0], pose: let_ > 0.5 ? "open" : "fist" }]} />
      </Show>
      <Baa p={screenOf([D3 - 0.55, 1.72, 0.75], cam)} k={pop(t, T.goat - 0.05) * (1 - ramp(t, T.goat + 0.7, 0.2))} />
    </>
  );
};
const Offer: React.FC<ShotP> = ({ t, T }) => {
  const g = smooth((t - T.offers + 0.05) / 0.35), sw = smooth((t - T.change + 0.3) / 0.5), you: V3 = [-0.66, 0, 1.15], him: V3 = [0.7, 0, 1.1], yaw = -0.4;
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.44, 0.9], h: 2.5, yaw: 0.16, pitch: 0.04 }, { at: T.and - 0.05, dur: 2.2, c: [-0.02, 1.5, 0.9], h: 2.24, yaw: -0.08 }]);
  return (
    <>
      <Show t={t} view={cam} at={[0, 1.1, 0.8]} area={2.6} beams={[{ to: [-1.24, 0, 0.4], k: 0.6 }, { to: [0, 0, 0.3], k: 0.5 + sw, c: "#FFF0D8", r: 0.7 }]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} sign={i === 2 ? 0 : 1} col={i ? "other" : "pick"} open={i === 2 ? 1 : 0} t={t} bulbs={i === 0 || (i === 1 && sw > 0.3) ? 2 : 1} hop={i === 1 ? 0.06 * bump(t, T.change, 0.4) : 0}>{i === 2 ? <Goat at={[0.1, 0.04, 0.6]} s={1.2} i={1} t={t} yaw={-0.4} turn={-0.4} open={0.7} /> : null}</Booth>)}
        <Host at={him} yaw={yaw} t={t} seed={2} aim={[-0.5, 1.62, 1.6]} pose={{ side: 0.05 * g, arms: [{ to: mix3([-0.26, 0.9, 0.14], local(him, yaw, [0.3, 1.28, 0.72]), g), pole: [-0.7, -1, 0] }, { to: [0.24, 1.0, 0.16], pole: [1, -0.6, -0.3] }], face: { smile: 1, brow: 0.9 } }} hands={[{ i: 0, dir: [-0.9, 0.25, 0.1], up: [0.1, -0.9, 0.4], pose: "open" }, { i: 1, dir: [-0.8, 0.1, 0.3], up: [0, 0.2, 1], pose: "open" }]} />
        <People at={you} yaw={0.18} t={t} look={HERO} aim={sw > 0.4 ? [-0.02, 1.45, 0.35] : [0.7, 1.6, 1.2]} hs={0.75} pose={{ arms: [{ to: [-0.24, 1.61, 0.03], pole: [-1, 0.1, 0] }, { to: [0.16, 1.0, 0.2], pole: [1, -0.4, 0] }], face: { smile: -0.1, brow: 0.8, worry: 0.5 } }} hands={[{ i: 0, dir: [0.45, 0.8, -0.1], up: [-0.8, 0.45, 0.1], pose: "open" }, { i: 1, dir: [-0.9, 0.1, 0.3], up: [0, 0.3, 1], pose: "open" }]} onHead={<Drops t={t} k={sw} />} />
        <Leap a={[-1.1, 2.12, 0.35]} b={[0.02, 2.12, 0.35]} h={0.34} k={sw} />
      </Show>
      <Tag x={540} y={236} on={pop(t, T.change - 0.2)} size={74}>փոխե՞լ</Tag>
    </>
  );
};

// ================================================================ choose
const Tower: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.6, 1.5, 0], h: 3.3, yaw: 0.12, pitch: -0.13, fov: 52 }, { at: T.choose.start - 0.1, dur: 2.1, c: [-0.6, 1.42, 0], h: 2.8, yaw: -0.05, pitch: -0.12 }]), g = Math.sin((t - T.two) * 3.2);
  return (
    <>
      <Show t={t} view={cam} dim={0.75} at={[-0.5, 1, 0.6]} area={2.8} beams={[{ to: [-1.24, 0, 0.35], k: 1.5, c: "#FFDF7A", r: 0.72 }, { to: [0, 0, 0.35], k: 1.5, c: "#FFF0D8", r: 0.72 }]} dusk={0.8}>
        <pointLight position={[-1.24, 1.9, 1.4]} color="#FFE08A" intensity={5 + 3 * bump(t, T.two, 0.4)} distance={3.4} decay={1.6} /><pointLight position={[0.05, 1.9, 1.4]} color="#9CC4FF" intensity={6 + 3 * bump(t, T.two + 0.18, 0.4)} distance={3.4} decay={1.6} />
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i ? "other" : "pick"} open={i === 2 ? 1 : 0} t={t} bulbs={i === 2 ? 0 : 2} hop={i < 2 ? 0.08 * bump(t, T.two - 0.05 + 0.18 * i, 0.36) : 0}>{i === 2 ? <Goat at={[-0.1, 0.04, 0.75]} s={1.2} i={1} t={t} yaw={-0.7} turn={-0.35} open={0.6} /> : null}</Booth>)}
        <People at={[-0.62, 0, 1.95]} yaw={Math.PI} look={HERO} aim={[-0.62 + 0.7 * g, 1.7, 0]} hs={0.9} pose={{ arms: [{ to: [-0.24, 0.92, 0.06], pole: [-1, 0, -0.4] }, { to: [0.2, 1.62, -0.05], pole: [1, 0.2, 0] }] }} hands={[{ i: 1, dir: [-0.6, 0.7, -0.2], up: [0.3, 0.3, -0.9], pose: "open" }]} />
      </Show>
      <Mine view={cam} on={1} size={46} p={[-1.24, 0.5, 0.14]} />
    </>
  );
};
const Sweat: React.FC<ShotP> = ({ t, T }) => {
  const wait = t > T.swap + 0.75, side = wait ? Math.sin((t - T.swap - 0.75) * 5.0) : t > T.swap - 0.2 ? 1 : t > T.stay - 0.3 ? -1 : 0, sd = lim(side * 1.4, 1), g = smooth((t - T.swap - 0.85) / 0.45), ask = smooth((t - T.swap - 1.45) / 0.25), yl = 0.7 + 0.9 * Math.max(0, -sd), bl = 0.7 + 1.1 * Math.max(0, sd);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 1.45, yaw: 0.05, pitch: 0.0 }, { at: T.stay - 0.15, dur: 2.0, c: [0.02, 1.54, 0], h: 1.02, yaw: -0.03 }, { at: T.swap + 0.75, dur: 0.7, c: [0.17, 1.5, 0], h: 1.24, yaw: 0.0 }]), n = 0.006 * Math.sin(t * 26);
  return (
    <>
      <Studio view={cam} at={[0, 1.3, 0]} area={1.6} floor={false} bg="#1E0C22" light={1.15} ambient={0.5} shade={0.7} keyDir={[-0.6, 4, 5]}>
        <directionalLight position={[-4, 1.6, 1.6]} intensity={2.2 * yl} color="#FFC21F" /><directionalLight position={[4, 1.6, 1.6]} intensity={2.2 * bl} color="#4E97FF" />
        <Seats t={t} rows={5} cols={8} at={[0.2, -0.55, -2.7]} tint="#5C4C7C" pose={(r, i) => ((r * 3 + i) % 4 === 1 ? "gasp" : "sit")} mood={(r, i) => (["hmm", "wow", "flat", "hmm", "happy"] as Mood[])[(r * 2 + i) % 5]} />
        <People at={[0, 0, 0]} t={t} look={HERO} pose={{ arms: [{ to: [-0.08 + n, 1.3, 0.29], pole: [-1, -0.7, 0] }, { to: [0.08 + n, 1.3, 0.29], pole: [1, -0.7, 0] }], head: { yaw: 0.34 * sd * (1 - ask), roll: 0.05 * sd, pitch: 0.02 }, face: { smile: -0.5, brow: 0.6, worry: 0.8, blush: 0.7 } }} eyes={{ yaw: lerp(0.5 * sd, 0.45, ask), pitch: 0.02 }} hands={[{ i: 0, dir: [0.5, 0.8, 0.0], up: [-0.3, 0.2, 1], pose: "fist" }, { i: 1, dir: [-0.5, 0.8, 0.0], up: [0.3, 0.2, 1], pose: "fist" }]} onHead={<Drops t={t * 1.3} />} />
        {g > 0.01 ? <Goat at={[lerp(1.5, 0.56, g), 0.2, -0.12]} s={1.2} i={1} t={t} yaw={-0.3} turn={lerp(-0.75, 0.1, ask)} tilt={0.12 * ask} open={lerp(0.8, 0.5, ask)} /> : null}
      </Studio>
      <Dusk k={0.55} c="24,8,34" />
      <Tag x={292} y={282} on={pop(t, T.stay - 0.05) * (1 + 0.1 * Math.max(0, -sd))} size={64} bg={PICK}>մնա՞լ</Tag>
      <Tag x={775} y={282} on={pop(t, T.swap - 0.05) * (1 + 0.1 * Math.max(0, sd))} size={64} bg={BLUE_L}>փոխե՞լ</Tag>
    </>
  );
};

// ================================================================ half: what many say
const Board: React.FC<{ at: V3; rot?: V3; s?: number; text?: string; bg?: string; ink?: string }> = ({ at, rot = [0, 0, 0], s = 1, text = "1/2", bg = "#FFFFFF", ink }) => s <= 0.02 ? null : <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[0.66, 0.42, 0.03]} r={0.012} mat={clay("#2E2933")} /><RBox at={[0, 0, 0.006]} size={[0.61, 0.37, 0.03]} r={0.01} mat={clay(bg, { rough: 0.8 })} /><Words at={[0, 0, 0.024]} h={0.42} color={ink}>{text}</Words></group>;
const SIGNER = (r: number, i: number) => (r * 5 + i * 2) % 4 === 0 && !(r === 2 && (i === 3 || i === 4)) && !(r === 1 && i === 3);
const Many: React.FC<ShotP> = ({ t, T }) => {
  const sh = t > T.noDiff - 0.05, cam = shotAt(t, [{ at: 0, c: [0.0, 1.3, -0.4], h: 2.3, yaw: 0.26, pitch: 0.05, fov: 34 }, { at: T.half.start - 0.1, dur: 2.2, c: [0.05, 1.42, -0.4], h: 2.75, yaw: -0.12, pitch: 0.07 }]);
  const hop = (r: number, i: number) => 0.05 * bump(t, T.noDiff - 0.06 + 0.02 * ((r + i) % 3), 0.3), u = (r: number, i: number) => pop(t, T.half.start - 0.02 + 0.09 * ((r * 2 + i) % 6));
  return (
    <>
      <Studio view={cam} at={[0, 1.2, -0.6]} area={3} floor={false} bg="#2E1230" light={2.4} ambient={0.78} shade={0.75} keyDir={[-2.4, 5, 6]}>
        <Seats t={t} rows={5} cols={7} pose={(r, i) => (SIGNER(r, i) ? "sign" : sh ? "shrug" : "sit")} mood={(r, i) => (sh ? ((r + i) % 3 ? "flat" : "hmm") : (["happy", "hmm", "flat"] as Mood[])[(r + 2 * i) % 3])} hop={hop} look={sh ? 0.05 : 0.15} skip={(r, i) => r === 1 && i === 3}>
          {Array.from({ length: 35 }, (_, k) => { const r = Math.floor(k / 7), i = k % 7; if (!SIGNER(r, i)) return null; const x = (i - 3) * SEATW + (r % 2 ? 0.3 : 0), a = 0.07 * Math.sin(t * 5 + k); return <group key={k} position={[x + 0.29, r * RISE + 1.13 + hop(r, i), -r * ROWD + 0.27]} rotation={[0, 0, a]} scale={Math.min(1.08, u(r, i))}><RBox at={[0, 0.12, 0]} size={[0.03, 0.5, 0.025]} r={0.01} mat={clay("#C9A27A")} /><Board at={[0, 0.46, 0.01]} s={0.78} /></group>; })}
          {/* one of the audience prefers to eat the argument */}
          <Goat at={[0.36, RISE + 0.2, -ROWD + 0.2]} s={1.12} i={1} t={t} open={0.6} turn={0.12 * Math.sin(t * 1.3)} mouth={<Board at={[0.02 * Math.sin(t * 8.5), -0.17, 0.3]} rot={[0.1, 0, 0.16 + 0.06 * Math.sin(t * 8.5)]} s={0.6} />} />
        </Seats>
      </Studio>
      <Dusk k={0.5} />
      <Tag x={540} y={236} on={pop(t, T.noDiff - 0.1)} size={58}>տարբերություն չկա</Tag>
    </>
  );
};
// you as a pair of scales: a small yellow door in one hand, a small blue one in the other
const Weigh: React.FC<ShotP & { truth?: boolean }> = ({ t, T, truth }) => {
  const t0 = truth ? T.really - 0.15 : T.twoD, h0 = truth ? T.d12 - 0.1 : T.h12 - 0.1, raw = clamp01((t - T.but - 0.12) / 0.42), q = truth ? 0 : smooth(raw) + 0.12 * Math.sin(raw * Math.PI) * raw, wob = (truth ? 0.012 : 0.03) * Math.sin(t * 4.2) * (1 - clamp01(q)) * (1 - ramp(t, h0 - 0.3, 0.4));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.45, 0], h: 2.35, yaw: truth ? 0.1 : -0.1, pitch: 0.03 }, { at: t0 - 0.1, dur: truth ? 1.8 : 3.6, c: [0, 1.42, 0], h: 2.08, yaw: truth ? -0.04 : 0.06 }, ...(truth ? [] : [{ at: T.but, dur: 0.6, c: [0.08, 1.36, 0] as V3, h: 2.2, yaw: 0.02 }])]);
  const pose: ToyPose = { side: -0.1 * q, hip: -0.05 * q, feet: [{ p: [-0.14 - 0.06 * q, 0, 0] }, { p: [0.14 + 0.05 * q, 0, 0] }], arms: [{ to: [-0.62, 1.17 + 0.26 * q + wob, 0.2], pole: [-0.2, -1, 0] }, { to: [0.62, 1.17 - 0.42 * q - wob, 0.2], pole: [0.2, -1, 0] }], head: { roll: -0.1 * q }, face: q > 0.4 ? { open: 0.5, brow: 1, worry: 0.6 } : { smile: truth ? 0.7 : 0.35, brow: 0.7 } };
  const w = wrists(pose, [0, 0, 0], 0), cr = clamp01((t - T.but - 0.35) / 0.4), fall = truth ? 0 : Math.max(0, t - T.but - 1.05), S = 0.36;
  const base = (i: number): V3 => [w[i].c[0] + (i ? 0.075 : -0.075), w[i].c[1] + 0.045, w[i].c[2] + 0.2], bp = (i: number): V3 => { const b = base(i); return [b[0], b[1] - 0.2 - 2 * fall * fall, b[2] + 0.08]; };
  return (
    <>
      <Show t={t} view={cam} at={[0, 1.1, 0.2]} area={2} dim={0.3} beams={[{ to: [0, 0, 0.2], k: 1.0, r: 0.9 }]}>
        {truth ? <Host at={[1.55, 0, -0.75]} yaw={-0.3} blind={1} eyes={SHUT} pose={{ arms: [{ to: [-0.24, 1.2 + 0.05 * Math.sin(t * 5), 0.4], pole: [-1, -0.6, 0] }, { to: [0.22, 1.2 - 0.05 * Math.sin(t * 5), 0.4], pole: [1, -0.6, 0] }], face: { smile: 0.1, brow: 0.7 } }} hands={[{ i: 0, dir: [0, 0.25, 1], up: [0, 1, -0.2], pose: "open" }, { i: 1, dir: [0, 0.25, 1], up: [0, 1, -0.2], pose: "open" }]} /> : null}
        <People t={t} look={HERO} aim={q > 0.4 ? [0.7, 1.0, 0.5] : [0.55 * Math.sin(t * 2.3) * (1 - ramp(t, h0, 0.3)), 1.45, 1.6]} pose={pose} hands={[{ i: 0, dir: [-0.95, 0.05, 0.3], up: [0, -1, 0.1], pose: "open" }, { i: 1, dir: [0.95, 0.05, 0.3], up: [0, -1, 0.1], pose: "open" }]} />
        {[0, 1].map((i) => <group key={i} position={base(i)} rotation={[0, 0, (i ? -0.14 : 0.1) * q]} scale={Math.min(1.06, pop(t, t0 - 0.05 + 0.16 * i))}><Booth at={[0, 0, 0]} s={S} n={i + 1} col={i ? "other" : "pick"} t={t} bulbs={2} /></group>)}
        {[0, 1].map((i) => <Board key={i} at={bp(i)} rot={[0, 0, (i ? -1 : 1) * 1.6 * fall]} s={0.74 * pop(t, h0 + 0.14 * i)} />)}
      </Show>
      {truth ? null : [0, 1].map((i) => { const p = screenOf(base(i).map((v, n) => v + (n === 1 ? -0.2 : n === 2 ? 0.08 : 0)) as V3, cam); return <Cross key={i} x={p.x} y={p.y} r={64} k={clamp01(cr * 1.6 - 0.5 * i) * (1 - ramp(t, T.but + 1.0, 0.1))} />; })}
      {truth ? <Tag x={540} y={236} on={pop(t, T.d12 - 0.1)} size={62}>չգիտի → 1/2</Tag> : <Tag x={540} y={236} on={pop(t, T.but + 0.1)} size={66} bg="#FBE3E3" line={LOSE}>այդպես չէ</Tag>}
    </>
  );
};

// ================================================================ the three equally likely cases, one above the other: the car behind door 1, 2, 3; your pick is always door 1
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
// the studio building at night, cut open: three floors, three studios, on the roof an aerial
const rowGeo = () => build("mh-row", () => [{ g: BX(6.3, 0.12, 3.0, 0.03), c: "#C98F5C", at: [-0.1, -0.06, -0.1] }, { g: BX(0.24, 1.96, 2.7, 0.02), c: "#D98E6C", at: [-3.27, 0.9, -0.25] }, { g: BX(0.24, 1.96, 2.7, 0.02), c: "#D98E6C", at: [3.07, 0.9, -0.25] }, ...[0.45, 0.95, 1.45].flatMap((y) => [-3.27, 3.07].map((x): Part => ({ g: BX(0.25, 0.03, 2.72), c: "#B8704F", at: [x, y, -0.25] }))), ...[-2.2, -0.9, 0.4, 1.7].map((x): Part => ({ g: CY(0.075, 0.13, 16, 0.045), c: "#2E2A3C", at: [x, 1.76, 0.2] })), { g: CY(0.018, 5.9, 8), c: "#8D8AA0", at: [-0.1, 1.83, 0.2], rot: [0, 0, Math.PI / 2] }]);
const houseGeo = () => build("mh-house", () => {
  const y = WY[0] + 1.95, o: Part[] = [{ g: BX(6.9, 0.2, 3.2, 0.04), c: "#8E4F42", at: [-0.1, y, -0.2] }, { g: BX(6.7, 0.22, 0.12, 0.03), c: "#D98E6C", at: [-0.1, y + 0.2, 1.2] }, { g: BX(8, 0.3, 4), c: "#3B4170", at: [-0.1, -0.27, 0] }];
  for (const [a, b] of [[-0.16, 0.16], [0.16, 0]] as [number, number][]) for (let i = 0; i < 5; i++) o.push(limb([2.35 + a * (1 - i / 5), y + 0.1 + i * 0.26, -0.3], [2.35 + b * (1 - i / 5), y + 0.36 + i * 0.26, -0.3], 0.018, 0.018, "#D7DBE8"));
  o.push(limb([2.35, y, -0.3], [2.35, y + 1.55, -0.3], 0.03, 0.02, "#D7DBE8"));
  o.push({ g: new THREE.SphereGeometry(0.42, 26, 12, 0, Math.PI * 2, 0, 1.1).rotateX(Math.PI), c: "#EDEFF6", at: [-2.35, y + 0.75, -0.3], rot: [0.9, 0.5, 0] }, limb([-2.35, y, -0.3], [-2.35, y + 0.4, -0.3], 0.05, 0.04, "#A9AEC4"));
  for (let i = 0; i < 22; i++) { const x = -9 + i * 0.86, hh = 1.6 + 2.6 * random(`mhs${i}`); o.push({ g: BX(0.8, Math.round(hh * 20) / 20, 0.6), c: i % 2 ? "#2F3A6E" : "#37437C", at: [x, hh / 2 - 0.3, -5] }); for (let j = 0; j < 5; j++) if (random(`mhw${i}${j}`) > 0.45) o.push({ g: BX(0.1, 0.14, 0.02), c: "#FFD98A", at: [x - 0.2 + 0.2 * (j % 3), 0.3 + j * 0.42 * (hh / 3), -4.68] }); }
  return o;
});
const STARS = Array.from({ length: 70 }, (_, i) => ({ p: [-9 + 18 * random(`sx${i}`), 2 + 9 * random(`sy${i}`), -7] as V3, r: 0.014 + 0.026 * random(`sr${i}`) }));
const Bracket: React.FC<{ view: View; x: number; y0: number; y1: number; k: number; c: string }> = ({ view, x, y0, y1, k, c }) => {
  if (k <= 0.02) return null;
  const a = screenOf([x, y1, 0.6], view), b = screenOf([x, y0, 0.6], view), m = (a.y + b.y) / 2, h = ((b.y - a.y) / 2) * clamp01(k);
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d={`M ${a.x + 26} ${m - h} Q ${a.x} ${m - h} ${a.x} ${m - h + 26} L ${a.x} ${m + h - 26} Q ${a.x} ${m + h} ${a.x + 26} ${m + h}`} fill="none" stroke={c} strokeWidth={13} strokeLinecap="round" /></svg>;
};
const Worlds: React.FC<ShotP> = ({ t, T }) => {
  const full: { c: V3; h: number } = { c: [-0.25, 2.68, 0], h: 6.2 };
  const cam = shotAt(t, [{ at: 0, c: [0.1, WY[0] + 0.8, 0], h: 4.3, yaw: 0.06, pitch: 0.05 }, { at: T.guess + 0.05, dur: 1.0, ...full, yaw: 0.0 }, { at: T.p1 - 0.2, dur: 3.4, c: [-0.25, 2.66, 0], h: 6.1, yaw: -0.07 },
    { at: T.always - 4, c: [0.35, WY[0] + 0.55, 0], h: 4.5, yaw: 0.1 }, { at: T.rightN - 0.2, dur: 1.3, c: [0.45, WY[0] + 0.6, 0], h: 4.2, yaw: 0.02 }, { at: T.wrongN - 0.22, dur: 0.6, c: [0.1, 1.5, 0], h: 5.0, yaw: -0.05 }, { at: T.always - 0.25, dur: 0.8, ...full, yaw: 0 },
    { at: T.lost + 0.4, c: [0.2, WY[0] + 0.3, 0], h: 4.9, yaw: 0.05 }, { at: T.of1 - 0.35, dur: 0.8, ...full, yaw: -0.02 }, { at: T.won + 0.4, c: [0.1, 1.5, 0], h: 4.9, yaw: -0.05 }, { at: T.of2 - 0.2, dur: 0.9, ...full, yaw: 0.02 }]);
  const look = smooth((t - T.guess - 1.05) / 0.45); // the blinds go up: only we may look
  return (
    <>
      <Studio view={cam} at={[0, 2.7, 0]} area={4.4} floor={false} bg="#232B5E" light={2.45} ambient={0.8} shade={0.75} keyDir={[-2.4, 5.4, 7]}>
        <Built g={houseGeo()} mat={painted(0.75)} /><Swarm max={70} r={0.03} shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} pts={STARS} /><Ball at={[-3.6, 7.6, -6]} r={0.5} mat={clay("#FFF3C9", { emissive: "#FFE9A8", glow: 0.7 })} shadow={false} />
        <Ball at={[2.35, WY[0] + 3.55, -0.3]} r={0.07} mat={clay("#FF3B4E", { emissive: "#FF2038", glow: Math.sin(t * 5) > 0 ? 1.4 : 0.3 })} shadow={false} />
        {[0, 1, 2].map((w) => {
          const inn = w ? pop(t, T.guess + 0.25 + 0.28 * w) : 1; if (inn <= 0.02) return null;
          const right = w === 0, t2 = right ? T.lost + 0.45 : T.won + 0.45, land = t2 + 0.62 + 0.14 * (w === 2 ? 1 : 0), hop = clamp01((t - t2 + 0.05) / 0.62), res = t > land + 0.12, dOpen = smooth((t - land) / 0.32);
          const opn = smooth((t - (right ? T.rightN + 0.1 : T.wrongN + 0.05 + 0.15 * w)) / 0.45), wall = t < (right ? T.p1 - 0.1 : T.wrongW) ? WALL : res ? (right ? LOSE_L : WIN_L) : right ? WIN_L : LOSE_L;
          const from: V3 = [WX[0] - 0.93, 0, 0.8], to: V3 = [WX[REST[w]] - 0.74, 0, 1.15], e = smooth(hop), hx = lerp(from[0], to[0], e), hy = 0.42 * Math.sin(Math.PI * e) + 0.06 * bump(t, right ? T.p1 : T.p2, 0.35) + (res && !right ? 0.13 * Math.abs(Math.sin((t - land) * 7)) * (1 - ramp(t, land + 2.4, 0.6)) : 0);
          const hk = smooth((t - (right ? T.rightN - 0.4 : T.wrongN - 0.3)) / 0.4) * (1 - smooth((t - T.always - 0.9) / 0.45)), hxh = lerp(HOMEX, WX[SHOWN[w]] + (SHOWN[w] === 2 ? 0.92 : 0.72), hk), judge = pop(t, land + 0.3);
          const baa = Math.max(bump(t, right ? T.rightN + 0.45 : T.wrongN + 0.4 + 0.15 * w, 0.6), bump(t, T.always + 0.15 + 0.1 * w, 0.6), right ? bump(t, land + 0.25, 0.7) : 0, !right ? 0.0 : 0), jump = 0.1 * bump(t, T.always + 0.1 + 0.1 * w, 0.4);
          const face: Face = res ? (right ? { smile: -1, worry: 0.9, brow: 0.3 } : { smile: 1, brow: 0.7, eyes: 0.05, blush: 0.9 }) : (t > T.p2 - 0.2 && !right && look > 0.5) ? { smile: -0.35, worry: 0.4 } : { smile: 0.75, brow: 0.3 };
          return (
            <group key={w} position={[0, WY[w], 0]} scale={[inn, inn, inn]}>
              <Built g={rowGeo()} mat={painted(0.7)} />
              <RBox at={[-0.1, 0.93, -1.62]} size={[6.1, 1.86, 0.06]} r={0.02} mat={clay(wall, { rough: 0.95 })} />
              {[0, 1, 2].map((j) => {
                const car = j === w, shown = j === SHOWN[w], rest = j === REST[w], o = shown ? opn : rest ? dOpen : 0, gi = ((j + w) % 2) as 0 | 1, drive = car && !right ? smooth((t - land - 0.1) / 0.5) : 0;
                const lit = car ? (right ? (t > T.p1 - 0.1 && t < T.p1 + 1 ? 0.6 + 0.4 * Math.sin(t * 12) : 0.4) : drive > 0 ? 1 : 0.4) : 0;
                const lo = (right && j === 0 && t > T.p1 - 0.1 && t < T.p1 + 1.2) || (!right && j === 0 && t > T.p2 - 0.1 && t < T.p2 + 1.2) ? 0.75 + 0.25 * Math.sin(t * 9) : 0;
                const peek = !car && j === 0 ? 0.1 * bump(t, T.p2 - 0.05, 0.5) : 0;
                return (
                  <Low key={j} at={[WX[j], 0, 0]} col={j ? "other" : "pick"} shut={1 - look} open={Math.min(1, o)} hl={lo} hop={rest ? 0.05 * bump(t, t2 - 0.1, 0.4) : 0}>
                    {car ? <><Podium h={0.36} /><group position={[0, lerp(0.4, 0.02, drive) + 0.35 * Math.sin(Math.PI * drive) + 0.05 * (lit > 0.45 && drive === 0 ? Math.abs(Math.sin(t * 9)) : 0), 1.25 * drive]}><Car s={0.96} lights={lit} yaw={-0.2 * drive} /></group></>
                      : <Goat at={[0, 0.04 + peek + jump * (shown ? 1 : 0), 0.1 + (shown ? 0.55 * opn : rest ? 0.55 * dOpen : 0)]} s={0.98} i={gi} t={t + w} baa={shown || rest ? baa : 0} turn={shown || rest ? 0.2 * Math.sin(t * 1.2 + w) : 0} open={0.75} />}
                  </Low>
                );
              })}
              <Pawn t={t} at={[hx, hy, lerp(from[2], to[2], e)]} s={0.98} yaw={0.12} tilt={-0.14 * Math.sin(Math.PI * 2 * e) * (hop < 1 ? 1 : 0)} face={face} turn={hop <= 0 ? (t > t2 - 0.5 && t < t2 ? 0.45 : 0.1) : res ? 0.25 : 0.3} cheer={res && !right ? pop(t, land + 0.1) : 0} />
              <Pawn t={t} host at={[hxh, 0.1 * Math.abs(Math.sin(hk * Math.PI * 2)), 0.85]} s={0.98} yaw={-0.12} face={{ smile: 1, brow: 0.5 }} turn={-0.35} paddle={judge} good={!right} />
              <Leap a={[WX[0], 1.5, 0.35]} b={[WX[REST[w]], 1.5, 0.35]} h={0.24} r={0.045} color="#2E2933" k={smooth((t - T.lost - 0.2) / 0.3) * (hop > 0 ? 0 : 1)} />
              {res && !right ? <Confetti at={[WX[REST[w]], 1.0, 1.0]} t={t} t0={land + 0.1} n={46} s={0.95} seed={`w${w}`} /> : null}
            </group>
          );
        })}
      </Studio>
      <Dusk k={0.45} c="16,18,58" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 370, background: "linear-gradient(180deg, #1A1F4A 0px, #1A1F4A 285px, #1A1F4A00 365px)", opacity: Math.max(ramp(t, T.wrongN - 0.1, 0.35) * (1 - ramp(t, T.always + 0.05, 0.35)), t > T.won ? 1 - ramp(t, T.of2 + 0.15, 0.4) : 0) }} />
      <Frac view={cam} t={t} T={T} />
      <Tag x={540} y={236} on={lab(t, T.guess + 0.35, T.wrong + 2)} size={42}>3 հավասարահավանական դեպք</Tag>
      <Tag x={540} y={236} on={lab(t, T.rightN - 0.05, T.lose.start - 0.1)} size={54}>միշտ կա այծ ցույց տալու</Tag>
      <Tag x={540} y={236} on={lab(t, T.lost + 0.3, T.win.start - 0.05)} size={46} bg={LOSE_L}>պարտվում ես՝ 3 դեպքից 1-ում</Tag>
      <Tag x={540} y={236} on={pop(t, T.won + 0.45)} size={48} bg={WIN_L}>շահում ես՝ 3 դեպքից 2-ում</Tag>
    </>
  );
};
// the fractions at the left edge: one floor with the car behind your door, two with a goat
const Frac: React.FC<{ view: View; t: number; T: Tm }> = ({ view, t, T }) => {
  const x = -3.2, a = pop(t, T.p1 - 0.05), b = pop(t, T.p2 - 0.05), big = 1 + 0.12 * bump(t, T.twoOf, 0.5);
  const A = screenOf([x, WY[0] + 1.76, 0.6], view), B = screenOf([x, WY[1] - 0.05, 0.6], view), lx = (v: number, w: number) => Math.max(w, v);
  return (
    <>
      {A.y > 330 ? <Tag x={lx(A.x, 192)} y={A.y} on={a * (1 + 0.12 * bump(t, T.of1, 0.5))} size={50} bg={PICK}>1/3</Tag> : null}
      <Bracket view={view} x={-2.84} y0={WY[2] + 0.1} y1={WY[1] + 1.62} k={ramp(t, T.p2 - 0.1, 0.4)} c="#2E2933" />
      <Tag x={lx(B.x, 192)} y={B.y} on={b * big * (B.y > 330 && B.y < 1110 ? 1 : 0)} size={50} bg="#FFFFFF">2/3</Tag>
    </>
  );
};

// ================================================================ first_guess: the control room winds the tape back
const REW: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.back.start - 0.1) / 1.25), inn = smooth(u / 0.6), sh = smooth((u - 0.55) / 0.3);
  return <>{BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i === 0 && u < 0.8 ? "pick" : "other"} open={i === 2 ? 1 - sh : 0} t={t} bulbs={i === 0 && u < 0.8 ? 2 : 1}>
    {i === 2 && sh < 1 ? <Goat at={[0.02, 0.04, lerp(0.85, 0.0, inn)]} s={1.2} i={1} t={t} yaw={-0.12} open={0.65} gait={inn < 1 ? -inn * 2.4 : 0} mouth={<Board at={[0, -0.17, 0.3]} rot={[0.1, 0, 0.12]} s={0.62} />} /> : null}</Booth>)}</>;
};
const MON: V3 = [0.02, 2.02, -1.5], MW = 1.86, MH = 1.42;
const SIDE: [number, number, number][] = [[-1.46, 2.5, 0], [-1.46, 1.98, 1], [-1.46, 1.46, 2], [1.5, 2.5, 3], [1.5, 1.98, 4], [1.5, 1.46, 5], [-0.94, 3.06, 6], [0.02, 3.06, 7], [0.98, 3.06, 8]];
const roomGeo = () => build("mh-room", () => {
  const o: Part[] = [{ g: BX(9, 6, 0.1), c: "#2E3560", at: [0, 2.4, -1.75] }, { g: BX(9, 0.1, 15.9), c: "#262B4E", at: [0, -0.05, 6.05] }, { g: BX(MW + 0.16, MH + 0.16, 0.14, 0.04), c: "#171A2E", at: [MON[0], MON[1], MON[2] - 0.08] }];
  SIDE.forEach(([x, y]) => o.push({ g: BX(0.86, 0.48, 0.12, 0.03), c: "#171A2E", at: [x, y, -1.56] }));
  for (const x of [-3.6, -2.6, 2.6, 3.6]) o.push({ g: BX(0.7, 4.4, 0.4, 0.04), c: "#3C447A", at: [x, 2.2, -1.5] });
  // the desk: a sloping board full of keys
  o.push({ g: BX(4.6, 0.1, 0.55, 0.03), c: "#4A5288", at: [0, 0.88, -0.72] }, { g: BX(4.6, 0.86, 0.4, 0.03), c: "#333A68", at: [0, 0.43, -0.78] }, { g: BX(4.4, 0.03, 0.4, 0.01), c: "#1E223E", at: [0, 0.945, -0.7] });
  const C = ["#F2A800", "#E84A5F", "#58B7A8", "#8FA8E8", "#F6E7D4"];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) if (Math.abs(-2 + i * 0.16 + 0.5) > 0.3) o.push({ g: BX(0.08, 0.03, 0.07, 0.01), c: C[Math.floor(random(`mk${r}${i}`) * 5)], at: [-2 + i * 0.16, 0.97, -0.84 + r * 0.12] });
  return o;
});
const scr = (k: number) => canvasMat(`mh-scr${k}`, 256, 144, (g) => {
  g.fillStyle = "#0F1830"; g.fillRect(0, 0, 256, 144);
  if (k === 6 || k === 5) ["#FFFFFF", "#FFC91F", "#58C7C0", "#2FA84F", "#C95FB0", "#D7263D", "#3F86D8"].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 37, 0, 37, 144); });
  else if (k === 1 || k === 8) { g.strokeStyle = "#7CF2B0"; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= 256; x += 4) g.lineTo(x, 72 + 40 * Math.sin(x * 0.09 + k) * Math.cos(x * 0.031)); g.stroke(); }
  else if (k === 7) { g.fillStyle = "#7C2640"; g.fillRect(0, 0, 256, 144); [["#FFC91F", 42], ["#3F86D8", 104], ["#3F86D8", 166]].forEach(([c, x]) => { g.fillStyle = c as string; g.fillRect(x as number, 32, 48, 92); }); }
  else { g.fillStyle = ["#A2334F", "", "#5B4A78", "#A2334F", "#40508C"][k] || "#A2334F"; g.fillRect(0, 0, 256, 144); g.fillStyle = k === 3 ? "#FFC91F" : "#3F86D8"; g.fillRect(80, 18, 96, 126); g.fillStyle = "#FFFFFF"; g.font = "900 80px NotoArm"; g.textAlign = "center"; g.fillText("?", 128, 108); }
});
const HeadPhones: React.FC = () => <><mesh position={[0, 0.02, -0.02]} scale={[0.72, 0.86, 1]} geometry={once("mh-hp", () => new THREE.TorusGeometry(0.243, 0.018, 10, 36, Math.PI))} material={gloss("#2B2F3A")} castShadow />{[-1, 1].map((s) => <Ball key={s} at={[s * 0.17, 0.02, -0.02]} r={[0.045, 0.075, 0.075]} mat={gloss("#F2A800")} />)}</>;
const Control: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.72, -0.7], h: 3.0, yaw: 0, pitch: 0.03 }, { at: T.back.start - 0.05, dur: 1.5, c: [0.02, 1.86, -0.9], h: 2.45, yaw: 0 }]), a = screenOf([MON[0] - MW / 2, MON[1] + MH / 2, MON[2]], cam), b = screenOf([MON[0] + MW / 2, MON[1] - MH / 2, MON[2]], cam);
  const turn = -(t - T.back.start) * 5.2, dirAt: V3 = [-0.98, 0.0, -0.3], yaw = 1.3, wheel: V3 = [-0.5, 1.0, -0.62], hold = local(dirAt, yaw, [wheel[0] - 0.06 + 0.05 * Math.sin(turn), wheel[1] + 0.1, wheel[2] + 0.05 * Math.cos(turn)]), me = smooth((t - T.back.start - 0.5) / 0.3);
  return (
    <>
      <Studio view={cam} at={[0, 1.4, -0.6]} area={2.6} floor={false} bg="#1B2040" light={1.7} ambient={0.62} shade={0.75} keyDir={[1.2, 5, 5]} keyColor="#DCE6FF">
        <Built g={roomGeo()} mat={painted(0.6, { coat: 0.2 })} />
        {SIDE.map(([x, y], k) => <mesh key={k} position={[x, y, -1.495]} material={scr(k)}><planeGeometry args={[0.78, 0.4]} /></mesh>)}
        <pointLight position={[0, 2.0, -0.7]} color="#FFB9C8" intensity={3} distance={3} decay={1.6} />
        <group position={wheel}><mesh material={metal("#C9CFDD")} castShadow><cylinderGeometry args={[0.17, 0.18, 0.07, 40]} /></mesh><group rotation={[0, turn, 0]}><Ball at={[0.09, 0.045, 0]} r={[0.035, 0.02, 0.035]} mat={gloss(LOSE)} /></group></group>
        <People at={dirAt} yaw={yaw} t={t} look={{ top: "#C2577A", hair: "#7A3F26", style: "bun", legs: "#3E4668", logo: false }} aim={me > 0.5 ? [0.1, 2.0, -1.5] : [-0.3, 1.72, 4]} hs={0.55} pose={{ lean: 0.08, arms: [{ to: [-0.2, 0.98, 0.26], pole: [-1, -0.4, 0] }, { to: hold, pole: [1, -0.7, 0] }], face: { smile: 0.7, brow: 0.6 } }} hands={[{ i: 0, dir: [0.3, -0.4, 1], up: [0, 1, 0.3], pose: "open" }, { i: 1, dir: [0.1, -0.55, 0.8], up: [0, 1, 0.3], pose: "open" }]}
          onHead={<><mesh position={[0, 0, -0.01]} geometry={once("mh-hp2", () => new THREE.TorusGeometry(0.243, 0.016, 10, 40, Math.PI))} material={gloss("#2B2F3A")} castShadow />{[-1, 1].map((s) => <Ball key={s} at={[s * 0.245, -0.02, -0.005]} r={[0.04, 0.066, 0.066]} mat={gloss("#F2A800")} />)}</>} />
        <Goat at={[1.22, 0.06, -0.3]} yaw={-1.35} s={1.18} i={0} t={t} turn={lerp(0.9, 0.1, me)} open={0.7} mouth={<HeadPhones />} />
      </Studio>
      <Dusk k={0.5} c="12,14,48" />
      <Peep x={(a.x + b.x) / 2} y={(a.y + b.y) / 2} w={Math.round(b.x - a.x)} h={Math.round(b.y - a.y)} bare on={1} bg="#A32E50" view={{ pos: [0, 2.1, 9.2], look: [0, 1.42, 0], fov: 25 }} at={[0, 1, 0]} area={2.4} keyDir={[-2.6, 6.4, 5.4]}
        over={<><div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(180deg, rgba(20,10,40,0.16) 0px, rgba(20,10,40,0.16) 3px, rgba(255,255,255,0.03) 3px, rgba(255,255,255,0.03) 8px)" }} /><div style={{ position: "absolute", left: 0, right: 0, height: 26, top: `${((t * 1.7) % 1) * 100}%`, background: "rgba(255,255,255,0.24)" }} />
          <svg width={110} height={60} viewBox="0 0 110 60" style={{ position: "absolute", right: 22, top: 18 }}><path d="M 50 4 L 6 30 L 50 56 Z M 100 4 L 56 30 L 100 56 Z" fill="#FFFFFF" /></svg></>}>
        <mesh geometry={sunGeo()} position={SUN} material={painted(0.85)} /><Built g={stageGeo()} mat={painted(0.42)} /><REW t={t} T={T} />
      </Peep>
      <Tag x={540} y={236} on={pop(t, T.start0 - 0.1)} size={66}>սկզբում</Tag>
    </>
  );
};
const Again: React.FC<ShotP> = ({ t, T }) => {
  const one = t > T.one, k = smooth((t - T.one - 0.05) / 0.28), sp = (i: number) => (one ? (i ? 0.25 : 1.5) : 0.25 + 1.0 * clamp01((t - T.three + 0.12 - 0.16 * i) / 0.12));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.42, 0], h: 3.9, yaw: 0.2, pitch: 0.2 }, { at: T.three - 0.1, dur: 1.0, c: [0, 1.4, 0], h: 3.7, yaw: 0.1 }, { at: T.one - 0.1, dur: 1.2, c: [-0.62, 1.4, 0.1], h: 2.9, yaw: 0.06, pitch: 0.08 }]);
  return (
    <>
      <Show t={t} view={cam} dim={0.5} pit beams={BXS.map((x, i) => ({ to: [x, 0, 0.35] as V3, k: sp(i), c: i === 0 && one ? "#FFDF7A" : "#FFEBC8" }))}>
        {BXS.map((x, i) => <pointLight key={i} position={[x, 1.8, 1.3]} color={i === 0 && one ? "#FFE08A" : "#FFEBC8"} intensity={4 * sp(i)} distance={3} decay={1.6} />)}
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i === 0 && one ? "pick" : "other"} t={t} bulbs={i === 0 && one ? 2 : one ? 0 : 1} hop={0.08 * bump(t, T.three - 0.1 + 0.16 * i, 0.36) + (i === 0 ? 0.06 * bump(t, T.one, 0.35) : 0)} />)}
        <People at={YOU1} yaw={0.55} t={t} look={HERO} aim={one ? [-1.2, 1.7, 5] : [0.4, 1.4, 0.4]} pose={{ arms: [{ swing: 0.03, bend: 0.2 }, { to: mix3([0.27, 0.88, 0.12], local(YOU1, 0.55, [-1.6, 1.43, 0.16]), k), pole: [1, -0.7, -0.2] }], face: { smile: 0.8, brow: 0.5 } }} hands={[{ i: 1, dir: k > 0.5 ? [0.25, 0.75, 0.3] : [0.1, -1, 0.1], up: k > 0.5 ? [0.2, -0.2, -1] : [1, 0, 0], pose: "open" }]} />
      </Show>
      <Tag x={540} y={236} on={1} size={66}>սկզբում</Tag>
      <Mine view={cam} on={pop(t, T.one + 0.05)} size={48} p={[-1.24, 0.4, 0.14]} />
    </>
  );
};

// ================================================================ twice as likely: one case with the car against two with a goat, on a pair of scales
const Case: React.FC<{ t: number; car?: boolean; i?: 0 | 1; seed?: number }> = ({ t, car, i = 0, seed = 0 }) => <Booth at={[0, 0, 0]} col="pick" open={1} max={1.75} t={t + seed} bulbs={2}>{car ? <><Podium h={0.34} /><Car at={[0, 0.38, 0]} s={0.98} lights={0.8} yaw={0.2 * Math.sin(t * 2)} /></> : <Goat at={[0, 0.04, 0.24]} s={1.22} i={i} t={t + seed} turn={0.2 * Math.sin(t * 1.3 + seed)} open={0.7} />}</Booth>;
const PIV: V3 = [0, 2.5, -0.15], ARM = 1.18;
const Scales: React.FC<ShotP> = ({ t, T }) => {
  const t2 = T.twice - 0.22, hit = t2 + 0.3, raw = Math.max(0, t - hit), a = 0.27 * (1 - Math.exp(-4.2 * raw) * Math.cos(raw * 6.2)), lev = 0.02 * Math.sin(t * 2.4) * (t < hit ? 1 : 0), an = a + lev, fall = clamp01((t - t2) / 0.3), first = smooth((t - T.wrong + 0.35) / 0.35);
  const end = (s: number): V3 => [s * ARM * Math.cos(an), PIV[1] - s * ARM * Math.sin(an), PIV[2]], S = 0.45;
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.7, 0], h: 3.75, yaw: -0.16, pitch: 0.06 }, { at: T.wrong - 0.4, dur: 2.0, c: [0.05, 1.7, 0], h: 3.6, yaw: 0.02 }, { at: t2, dur: 1.9, c: [0.12, 1.66, 0], h: 3.42, yaw: 0.12 }]);
  const Cradle: React.FC<{ s: number; w: number; c: string; children: React.ReactNode }> = ({ s, w, c, children }) => { const e = end(s), y = -1.52; return <group position={e} rotation={[0, 0, 0.05 * Math.sin(t * 2 + s) * (raw > 0 && raw < 1.6 ? 1.6 : 0.5)]}>
    <Seg a={[0, 0, 0]} b={[0, -0.14, 0]} r={0.014} mat={metal(GOLD)} /><Seg a={[-w, -0.16, 0]} b={[w, -0.16, 0]} r={0.022} mat={metal(GOLD)} />{[-1, 1].map((q) => <Seg key={q} a={[q * w, -0.16, 0]} b={[q * w, y, 0]} r={0.012} mat={metal(GOLD)} />)}<RBox at={[0, y, 0.06]} size={[2 * w + 0.12, 0.07, 0.78]} r={0.03} mat={gloss(c)} /><group position={[0, y + 0.04, 0.3]}>{children}</group></group>; };
  return (
    <>
      <Show t={t} view={cam} at={[0, 1.4, 0]} area={3} dim={0.15} beams={[{ to: [-1.2, 0.8, 0.1], k: 0.7 }, { to: [1.2, 0.8, 0.1], k: 0.9 }]}>
        <Lathe at={[0, 0, PIV[2]]} name="mh-pillar" pts={[[0, 0], [0.46, 0], [0.47, 0.07], [0.3, 0.13], [0.12, 0.24], [0.075, 0.5], [0.065, 1.4], [0.075, 2.36], [0.12, 2.44], [0.1, 2.52], [0, 2.56]]} mat={metal(GOLD, { rough: 0.3 })} />
        <group position={PIV} rotation={[0, 0, -an]}><Seg a={[-ARM, 0, 0]} b={[ARM, 0, 0]} r={0.038} mat={metal(GOLD)} />{[-1, 1].map((s) => <Ball key={s} at={[s * ARM, 0, 0]} r={0.065} mat={metal(GOLD)} />)}<Ball at={[0, 0, 0.06]} r={0.1} mat={gloss(LOSE)} />
          <group position={[0, 0.04, 0]}><Pal who="me" pose="beam" mood={raw > 0.05 ? "wow" : "happy"} s={0.5} roll={an * 0.75 + 0.05 * Math.sin(t * 5)} hy={raw > 0 ? 0.5 : -0.3 * Math.sin(t * 1.5)} /></group></group>
        <Cradle s={-1} w={0.36} c={WIN}><group scale={S}><Case t={t} car /></group></Cradle>
        <Cradle s={1} w={0.66} c={LOSE}><group position={[-0.3, 0.9 * (1 - first), 0]} scale={S * Math.max(0.01, first)}><Case t={t} i={1} seed={1} /></group>{t > t2 ? <group position={[0.3, 1.3 * (1 - fall * fall), 0]} scale={S}><Case t={t} i={0} seed={2} /></group> : null}</Cradle>
      </Show>
      <Tag x={540} y={236} on={pop(t, T.twice - 0.05)} size={46} bg={LOSE_L}><div style={{ textAlign: "center" }}>սխալվել՝<br />2 անգամ ավելի հավանական</div></Tag>
      <Tag p={[end(-1)[0], end(-1)[1] - 1.72, 0.45]} view={cam} on={pop(t, T.guess2)} size={46} bg={WIN_L}>1</Tag><Tag p={[end(1)[0], end(1)[1] - 1.72, 0.45]} view={cam} on={pop(t, T.wrong)} size={46} bg={LOSE_L}>{t > hit ? "2" : "1"}</Tag>
    </>
  );
};

// ================================================================ no_news: every door carries a coin of 1/3; the opened door's coin goes to the other blue door
const Coin: React.FC<{ at: V3; s?: number; c: string; text: string; ink?: string; spin?: number; roll?: number }> = ({ at, s = 1, c, text, ink = "#FFFFFF", spin = 0, roll = 0 }) => s <= 0.02 ? null : (
  <group position={at} rotation={[0, spin, roll]} scale={s}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal(GOLD)} castShadow><cylinderGeometry args={[0.36, 0.36, 0.09, 48]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={gloss(c)}><cylinderGeometry args={[0.31, 0.31, 0.09, 48]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.012]} material={gloss(c)}><cylinderGeometry args={[0.31, 0.31, 0.09, 48]} /></mesh><Words at={[0, 0, 0.062]} h={0.38} color={ink}>{text}</Words></group>
);
const Coins: React.FC<ShotP> = ({ t, T }) => {
  const Y = 2.68, op = smooth((t - T.openW + 0.3) / 0.4), out = smooth((t - T.openW + 0.05) / 0.4), drop = clamp01((t - T.openW - 0.02) / 0.3), fly = clamp01((t - T.openW - 0.42) / 0.42), done = fly >= 1, head: V3 = [D3 + 0.0, 2.05, 0.5];
  const p: V3 = fly > 0 ? [lerp(head[0], 0, fly), lerp(head[1], Y, fly) + 0.75 * Math.sin(Math.PI * fly), lerp(head[2], 0.12, fly)] : [D3, lerp(Y, head[1], drop * drop), lerp(0.06, head[2], drop)], nod = 0.5 * bump(t, T.openW + 0.2, 0.2) - 0.75 * bump(t, T.openW + 0.38, 0.3);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.6, 0], h: 3.85, yaw: -0.12, pitch: 0.05 }, { at: T.news.start, dur: 1.0, c: [0.05, 1.6, 0], h: 3.75, yaw: 0.0 }, { at: T.openW + 0.5, dur: 1.3, c: [0.0, 1.62, 0], h: 3.6, yaw: 0.06 }]);
  const at: V3 = [2.02, 0, 0.62], yaw = -1.05;
  return (
    <>
      <Show t={t} view={cam} beams={[{ to: [-1.24, 0, 0.4], k: 0.8, c: "#FFDF7A" }, { to: [0, 0, 0.4], k: done ? 1.4 : 0.7, c: "#FFF0D8" }, { to: [1.24, 0, 0.5], k: 0.7 }]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} sign={0} col={i ? "other" : "pick"} open={i === 2 ? op : 0} t={t} bulbs={i === 0 || (i === 1 && done) ? 2 : 1} hop={i === 1 ? 0.06 * bump(t, T.openW + 0.82, 0.35) : 0}>{i === 2 ? <Goat at={[0.02, 0.04 + 0.16 * bump(t, T.openW + 0.36, 0.26), 0.05 + 0.75 * out]} s={1.2} i={1} t={t} yaw={-0.1} nod={nod} turn={done ? -0.5 : 0} open={0.72} gait={out > 0 && out < 1 ? out * 1.5 : 0} /> : null}</Booth>)}
        <Coin at={[-1.24, Y, 0.06]} c={PICK} ink="#2E2933" text="1/3" s={1 + 0.1 * bump(t, T.nothing, 0.5)} />
        <Coin at={[0, Y, 0.06]} c={OTHER} text={done ? "2/3" : "1/3"} s={done ? 1.0 + 0.32 * Math.min(1, pop(t, T.openW + 0.84)) : 1} />
        {done ? null : <Coin at={p} c={OTHER} text="1/3" spin={fly > 0 ? fly * Math.PI * 2 : 0} roll={-0.5 * Math.sin(Math.PI * fly)} />}
        {done ? <Confetti at={[0, 2.6, 0.2]} t={t} t0={T.openW + 0.84} n={24} s={0.7} seed="cn" /> : null}
        <Host at={at} yaw={yaw} t={t} aim={done ? [0, 2.7, 0.2] : [1.4, 1.4, 1]} pose={{ lean: 0.06, arms: [{ to: op > 0.95 ? [-0.3, 1.1, 0.3] : local(at, yaw, knobAt(D3, op)), pole: [-1, -0.8, 0] }, { to: [0.24, 0.9, 0.1], pole: [1, -0.6, 0] }], face: { smile: 1, brow: 0.7 } }} hands={[{ i: 0, dir: op > 0.95 ? [-0.7, 0.3, 0.6] : [-0.2, 0.1, 1], up: op > 0.95 ? [0, -0.9, 0.4] : [0, 1, 0], pose: op > 0.95 ? "open" : "fist" }]} />
        <People at={[-2.02, 0, 0.62]} yaw={0.6} t={t} seed={1} look={HERO} aim={done ? [0, 2.7, 0.2] : [1.2, 1.7, 0.8]} pose={{ arms: [{ swing: 0.03, bend: 0.2 }, { to: local([-2.02, 0, 0.62], 0.6, [-1.6, 1.35, 0.2]), pole: [1, -0.7, -0.2] }], face: done ? { open: 0.4, brow: 1 } : { smile: 0.4, brow: 0.5 } }} hands={[{ i: 1, dir: [0.3, 0.75, 0.2], up: [0.1, -0.2, -1], pose: "open" }]} />
      </Show>
    </>
  );
};

// ================================================================ switch_lose: your own shoes on the yellow mark, then the jump to the blue one
const Mark: React.FC<{ x: number; c: string; k: number }> = ({ x, c, k }) => <group position={[x, 0.006, 1.15]} rotation={[-Math.PI / 2, 0, 0]}><mesh material={clay(c, { emissive: c, glow: 0.3 + 0.5 * Math.round(k * 5) / 5 })} receiveShadow><circleGeometry args={[0.44, 60]} /></mesh><mesh position={[0, 0, 0.002]} material={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.2 })} receiveShadow><ringGeometry args={[0.44, 0.49, 60]} /></mesh></group>;
const Step: React.FC<ShotP> = ({ t, T }) => {
  const t1 = T.ifSw - 0.06, j = clamp01((t - t1) / 0.46), dn = smooth((t - t1 + 0.4) / 0.32) * (1 - smooth(j / 0.25)) + 0.8 * bump(t, t1 + 0.42, 0.34), air = Math.sin(Math.PI * j), x = lerp(-1.24, 0, smooth(j)), tap = j <= 0 ? Math.max(0, Math.sin(t * 9)) * (1 - smooth((t - t1 + 0.5) / 0.15)) : 0;
  const own = t < t1 - 0.34, u = smooth((t - T.lose.start) / 1.3); // first what you see when you look down
  const cam: View = own ? { pos: [lerp(-1.18, -0.72, u), 1.7, 1.12], look: [lerp(-1.14, -0.68, u), 0, 0.8], fov: 78 } : shotAt(t, [{ at: 0, c: [-0.74, 1.08, 1.1], h: 2.4, yaw: 0.14, pitch: 0.06 }, { at: t1 - 0.34, dur: 0.4, c: [-0.6, 1.1, 1.1], h: 2.35, yaw: 0.08 }, { at: t1 + 0.1, dur: 0.6, c: [-0.08, 1.22, 1.1], h: 2.3, yaw: -0.08 }]);
  const pose: ToyPose = { hip: -0.14 * dn + 0.02 * air, lean: 0.2 * dn, twist: 0.25 * air, feet: [{ p: [-0.12, 0.1 * air, -0.1 * air], pitch: 0.5 * air }, { p: [0.12, 0.05 * air, 0.12 * air], pitch: -0.32 * tap - 0.2 * air }], arms: [{ to: [-0.34, 1.05 + 0.45 * air, 0.1 - 0.2 * dn], pole: [-1, -0.3, -0.3] }, { to: [0.34, 1.05 + 0.45 * air, 0.1 - 0.2 * dn], pole: [1, -0.3, -0.3] }], face: { smile: j >= 1 ? 1 : 0.2, brow: 0.7, open: j > 0 && j < 1 ? 0.5 : 0 } };
  return (
    <>
      <Show t={t} view={cam} at={[-0.6, 0.6, 1]} area={2.4} truss={false}>
        {BXS.map((x0, i) => <Booth key={i} at={[x0, 0, 0]} n={i + 1} sign={0} col={i ? "other" : "pick"} open={i === 2 ? 1 : 0} t={t} bulbs={i === (j > 0.5 ? 1 : 0) ? 2 : 1} />)}
        <Mark x={-1.24} c={PICK} k={1 - j} /><Mark x={0} c={OTHER} k={j} />
        {own ? <Toy at={[-1.24, 0, 1.22]} yaw={Math.PI} look={{ ...HERO, only: "legs" }} pose={{ feet: [{ p: [-0.11, 0, 0.12] }, { p: [0.11, 0, 0.12], pitch: -0.4 * tap }] }}><Ball at={[0, 1.02, -0.02]} r={[0.21, 0.2, 0.17]} mat={clay(INKY.teal, { rough: 0.8 })} /></Toy> : null}
        <Goat at={[1.05, 0, 1.0]} s={1.15} i={1} t={t} yaw={-1.0} nod={lerp(1.0, 0.1, smooth((t - t1 - 0.05) / 0.3))} turn={-0.2} open={lerp(0.5, 0.95, j)} />
        {own ? null : <People at={[x, 0.42 * air, 1.15]} yaw={0.1 + 0.25 * air} t={t} look={HERO} aim={[x + 0.5, 1.5, 6]} pose={pose} hands={[{ i: 0, dir: [-0.6, 0.3 + air, 0.4], up: [0, 0.4, -1], pose: "open" }, { i: 1, dir: [0.6, 0.3 + air, 0.4], up: [0, 0.4, -1], pose: "open" }]} />}
        {j >= 1 ? <Copies geo={RND(1, 12)} mat={fade("#FFF1DC", 0.55 * (1 - clamp01((t - t1 - 0.46) / 0.5)))} shadow={false} items={Array.from({ length: 12 }, (_, i) => { const u = clamp01((t - t1 - 0.46) / 0.5), a = (i / 12) * Math.PI * 2; return { p: [Math.cos(a) * (0.25 + 0.4 * u), 0.05 + 0.1 * u, 1.15 + Math.sin(a) * (0.2 + 0.25 * u)] as V3, s: 0.05 + 0.05 * u }; })} /> : null}
      </Show>
      <Tag x={540} y={236} on={pop(t, T.ifSw + 0.42)} size={64}>եթե փոխես</Tag>
    </>
  );
};

// ================================================================ what the switch brings, twice from the same place: behind your first door the car (you lose it), or a goat (you win)
const Swap: React.FC<ShotP & { win?: boolean }> = ({ t, T, win }) => {
  const t0 = win ? T.sw2 : T.sw1, hit = win ? T.won - 0.28 : T.lost - 0.02, op = smooth((t - hit) / 0.36), show1 = win ? 1 : smooth((t - T.guessed + 0.15) / 0.4), aft = smooth((t - hit - 0.3) / 0.35), jump = win ? Math.abs(Math.sin((t - hit - 0.35) * 7.5)) * ramp(t, hit + 0.35, 0.05) : 0;
  const roll = win ? 0 : smooth((t - hit - 0.12) / 0.5), out = win ? smooth((t - hit - 0.12) / 0.4) : 0, baa = win ? 0 : bump(t, hit + 0.12, 0.7), at: V3 = [0.8, 0, 0.66], yaw = lerp(-1.0, -0.12, aft), kn = local(at, yaw, knobAt(0, op)), grab = smooth((t - t0 + 0.3) / 0.3);
  const cam = win ? shotAt(t, [{ at: 0, c: [0.05, 1.3, 0.5], h: 3.0, yaw: 0.06, pitch: 0.05 }, { at: hit, dur: 0.5, c: [0.15, 1.36, 0.8], h: 2.75, yaw: -0.05 }])
    : shotAt(t, [{ at: 0, c: [-0.4, 1.2, 0.4], h: 2.95, yaw: 0.18, pitch: 0.05 }, { at: T.lose.start + 2.9, dur: 1.6, c: [-0.38, 1.2, 0.4], h: 2.75, yaw: 0.06 }, { at: T.sw1 - 0.1, dur: 0.7, c: [-0.02, 1.3, 0.5], h: 2.85, yaw: -0.02 }]);
  const pose: ToyPose = win ? { hip: 0.02 * jump, arms: aft > 0.3 ? [{ to: [-0.32, 1.66 + 0.04 * Math.sin(t * 12), 0.1], pole: [-1, -0.2, 0] }, { to: [0.32, 1.66 + 0.04 * Math.sin(t * 12 + 1), 0.1], pole: [1, -0.2, 0] }] : [{ to: mix3([-0.27, 0.9, 0.1], kn, grab), pole: [-1, -0.8, 0] }, { to: [0.24, 0.9, 0.1], pole: [1, -0.6, 0] }], face: aft > 0.3 ? { smile: 1, brow: 1, blush: 1 } : { smile: 0.5, brow: 0.6 } }
    : { arms: aft > 0.3 ? [{ to: [-0.21, 1.6, 0.06], pole: [-1, 0, 0.1] }, { to: [0.21, 1.6, 0.06], pole: [1, 0, 0.1] }] : [{ to: mix3([-0.27, 0.9, 0.1], kn, grab), pole: [-1, -0.8, 0] }, { to: [0.24, 0.9, 0.1], pole: [1, -0.6, 0] }], face: aft > 0.3 ? { smile: -1, brow: 0.8, worry: 1, open: 0.35 } : { smile: 0.8, brow: 0.6 } };
  return (
    <>
      <Show t={t} view={cam} at={[0, 1, 0.5]} area={3} pit={win} up={win ? aft : 0} beams={[{ to: [-1.24, 0, 0.5], k: win ? 0.4 : 0.9, c: "#FFDF7A" }, { to: [0, 0, 0.6], k: 0.6 + op, c: win ? "#D9FFDF" : "#FFE3AE", r: 0.75 }]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i ? "other" : "pick"} open={i === 0 ? 0.92 * show1 : i === 1 ? op : 1} t={t} bulbs={i === 1 && win && op > 0.5 ? 2 : i === 0 ? 2 : 1}>
          {i === 0 ? (win ? <Goat at={[0, 0.04, 0.3]} s={1.2} i={0} t={t} yaw={0.1} turn={0.75 * op} open={lerp(0.6, 0.95, op)} />
            : <><Podium h={0.34} /><group position={[-0.1 * roll, lerp(0.38, 0.0, smooth(roll * 2)) + 0.05 * Math.abs(Math.sin(t * 9)) * (roll > 0 ? 0 : 1), 1.75 * roll]}><Car s={1.0} yaw={0.12 * roll} lights={0.6 + 0.4 * Math.sin(t * 12)} />{t > hit + 0.42 ? <Goat at={[0, 0.72 + 0.5 * (1 - smooth((t - hit - 0.42) / 0.2)), 0.12]} s={0.82} i={0} t={t} yaw={0.1} turn={0.4} open={0.45} /> : null}</group></>) : null}
          {i === 1 ? (win ? <><Podium h={0.34} /><Car at={[0, lerp(0.38, 0, smooth(out * 2)) + 0.05 * jump, -0.12 + 1.67 * out]} s={1.03} yaw={-0.18 * out} lights={1} /></> : <Goat at={[0.02, 0.04, 0.05 + 0.75 * smooth((t - hit - 0.1) / 0.45)]} s={1.22} i={1} t={t} baa={baa} yaw={0.1} turn={0.5 * smooth((t - hit - 0.8) / 0.3)} open={0.85} />) : null}
          {i === 2 && win ? <Goat at={[0.02, 0.04, 0.5]} s={1.2} i={1} t={t} yaw={-0.12} turn={-0.6 * op} open={0.75} /> : null}
        </Booth>)}
        <People at={[at[0] + 0.12 * aft, 0.2 * jump, at[2] + (win ? 0.3 : 0.1) * aft]} yaw={yaw} t={t} look={HERO} aim={win ? (aft > 0.4 ? [0.6, 1.8, 6] : [0, 1.2, 0]) : aft > 0.7 ? [-1.2, 1.1, 1.4] : op > 0.3 ? [0, 1.4, 0.6] : show1 > 0.3 && t < T.sw1 - 0.3 ? [1.6, 1.6, 6] : [0.2, 1.2, 0.2]} pose={pose} hands={aft > 0.3 ? (win ? [{ i: 0, dir: [-0.2, 1, 0], up: [0, 0, -1], pose: "open" }, { i: 1, dir: [0.2, 1, 0], up: [0, 0, -1], pose: "open" }] : [{ i: 0, dir: [0.6, 0.75, 0.1], up: [-0.8, 0.5, 0], pose: "open" }, { i: 1, dir: [-0.6, 0.75, 0.1], up: [0.8, 0.5, 0], pose: "open" }]) : [{ i: 0, dir: [-0.2, 0.1, 1], up: [0, 1, 0], pose: "fist" }]} />
        {win ? <Confetti at={[0, 1.7, 1.1]} t={t} t0={hit + 0.2} n={90} s={1.3} seed="win" /> : null}
      </Show>
      {win ? null : <Baa p={screenOf([-0.45, 1.86, 0.75], cam)} k={pop(t, hit + 0.12) * (1 - ramp(t, hit + 0.75, 0.2))} />}
    </>
  );
};

// ================================================================ switch_win: behind the set. What the audience does not see: a goat behind your door, and the host who knows which of the other two he must not open
const flatGeo = () => build("mh-flat", () => {
  const wood = "#B9A08E", bat = "#8A6A58", o: Part[] = [{ g: BX(9, 2.4, 0.05), c: wood, at: [0, 3.5, -0.12] }, { g: BX(12, 0.1, 9), c: "#4E3B46", at: [0, -0.05, -2] }, { g: BX(12, 0.1, 13.9), c: "#DDA878", at: [0, -0.05, 7.05] }];
  for (const s of [-1, 1]) o.push({ g: BX(3, 2.4, 0.05), c: wood, at: [s * 3.38, 1.2, -0.12] }, limb([s * 2.5, 2.9, -0.2], [s * 2.5, 0.02, -1.5], 0.04, 0.04, bat), limb([s * 2.5, 0.05, -0.2], [s * 2.5, 0.05, -1.55], 0.04, 0.04, bat), { g: BX(0.5, 0.18, 0.3, 0.08), c: "#7A6A58", at: [s * 2.5, 0.14, -1.45] }, { g: BX(0.46, 0.16, 0.28, 0.07), c: "#8A7962", at: [s * 2.46, 0.3, -1.42] });
  for (const y of [2.44, 3.5, 4.55]) o.push({ g: BX(9, 0.09, 0.07), c: bat, at: [0, y, -0.18] });
  for (let i = 0; i < 9; i++) o.push({ g: BX(0.08, 2.3, 0.06), c: bat, at: [-4 + i, 3.5, -0.17] });
  for (let i = 0; i < 9; i++) o.push({ g: BX(12, 0.003, 0.014), c: "#3F2F3A", at: [0, 0.0015, -5 + 0.5 * i] });
  for (let i = 0; i < 4; i++) o.push({ g: new THREE.TorusGeometry(0.2 - 0.012 * i, 0.028, 10, 36), c: "#D9C08C", at: [2.0, 0.03 + 0.05 * i, -2.0], rot: [Math.PI / 2, 0, 0] });
  o.push({ g: BX(0.62, 0.5, 0.5, 0.02), c: "#A9764C", at: [-2.15, 0.25, -1.95] }, { g: BX(0.66, 0.06, 0.54, 0.01), c: bat, at: [-2.15, 0.12, -1.95] }, { g: BX(0.66, 0.06, 0.54, 0.01), c: bat, at: [-2.15, 0.4, -1.95] });
  return o;
});
// the light that falls through an open door: a wedge as wide as the door
const wedgeGeo = () => once("mh-wedge", () => { const g = new THREE.CylinderGeometry(1.7, 1, 1, 4, 12, true).rotateY(Math.PI / 4).translate(0, 0.5, 0).toNonIndexed(), P = g.attributes.position, c: number[] = []; for (let i = 0; i < P.count; i++) { const k = Math.pow(1 - clamp01(P.getY(i)), 1.2); c.push(k, k, k); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; });
const Wedge: React.FC<{ x: number; w: number; k: number }> = ({ x, w, k }) => k <= 0.03 ? null : <mesh position={[x, 1.02, -0.05]} rotation={[-Math.PI / 2 - 0.06, 0, 0]} scale={[w * 0.7, 3.6, 1.38]} geometry={wedgeGeo()} material={shaftMat("#FFD9A0", 0.24 * k)} renderOrder={4} />;
const LEAK: [V3, V3][] = [[[-0.455, 1.05, 0], [0.022, 2.0, 0.03]], [[0.455, 1.05, 0], [0.022, 2.0, 0.03]], [[0, 0.045, 0], [0.9, 0.02, 0.03]], [[0, 2.03, 0], [0.9, 0.022, 0.03]]];
const Back: React.FC<{ x: number; n: number; col: Col; open: number; glow: number; children?: React.ReactNode }> = ({ x, n, col, open, glow, children }) => (
  <group position={[x, 0, 0]} dispose={null}>
    <Built g={shellGeo(col, true)} mat={painted(0.6)} /><group position={[0, 0, -0.62]}>{children}</group>
    <group position={[-0.45, 0, 0]} rotation={[0, -1.92 * open, 0]}><Built g={leafGeo(col)} mat={painted(0.55, { coat: 0.2 })} /></group>
    {LEAK.map(([p, s], i) => <RBox key={i} at={p} size={s} r={0.004} mat={clay("#FFE9B0", { emissive: "#FFDFA0", glow: Math.round(glow * 10) / 8 })} shadow={false} />)}
    <mesh position={[0, 2.54, -0.24]} rotation={[0, Math.PI, 0]} material={clay(COL[col][0], { rough: 0.7 })} castShadow><circleGeometry args={[0.23, 40]} /></mesh><Words at={[0, 2.54, -0.25]} rot={[0, Math.PI, 0]} h={0.42} color={col === "pick" ? "#2E2933" : "#FFFFFF"}>{String(n)}</Words>
  </group>
);
const Behind: React.FC<ShotP> = ({ t, T }) => {
  const pk0 = T.otherG + 0.0, peek = smooth((t - pk0 + 0.05) / 0.2) * (1 - smooth((t - pk0 - 0.62) / 0.12)), slam = bump(t, pk0 + 0.7, 0.22), o3 = T.byHost + 0.2, op3 = smooth((t - o3) / 0.4), out = smooth((t - o3 - 0.35) / 1.0), at2 = t > pk0 + 0.76, lit = smooth((t - T.soW - 0.1) / 0.3), light = Math.max(0.42 * peek, op3);
  const c1 = T.otherG - 0.32, c3 = T.soW - 0.12;
  const cam = shotAt(t, [{ at: 0, c: [-1.2, 1.12, -0.7], h: 1.7, yaw: Math.PI - 0.3, pitch: 0.03 }, { at: T.win.start - 0.05, dur: 2.2, c: [-1.22, 1.16, -0.7], h: 1.45, yaw: Math.PI - 0.2 }, { at: c1, c: [0.05, 1.32, -0.6], h: 3.3, yaw: Math.PI - 0.04, pitch: 0.08 }, { at: c1 + 0.1, dur: 2.5, c: [0.1, 1.34, -0.6], h: 3.05, yaw: Math.PI + 0.12 },
    { at: c3, c: [0.0, 1.2, -0.6], h: 3.0, yaw: Math.PI - 0.2, pitch: 0.06 }, { at: c3 + 0.1, dur: 2.0, c: [0.02, 1.2, -0.5], h: 2.5, yaw: Math.PI + 0.06, pitch: 0.08 }]);
  const goatOut: V3 = [0.02 + 0.5 * smooth((out - 0.6) / 0.4), 0.04, 0.0 + 2.0 * out], him: V3 = at2 ? [1.98, 0, 0.95] : [0.2, 0, 0.46], hy = at2 ? -2.3 : Math.PI;
  return (
    <>
      <Studio view={cam} at={[0, 1.1, -0.6]} area={3.2} floor={false} bg="#171230" light={1.35} ambient={0.6} shade={0.78} keyDir={[1.6, 5.2, -4.6]} keyColor="#A9B8FF">
        <Built g={flatGeo()} mat={painted(0.85)} />
        <RBox at={[0, 2.4, 6.5]} size={[16, 9, 0.1]} mat={clay("#FFC98A", { emissive: "#FFB765", glow: 0.75 })} shadow={false} />
        <Back x={-1.24} n={1} col="pick" open={0} glow={0.6}><Goat at={[0, 0.04, 0.12]} s={1.2} i={0} t={t} yaw={Math.PI - 0.35} turn={t > c3 ? 0.9 : lerp(-0.25, 0.3, smooth((t - T.goatP + 0.25) / 0.4))} open={t > T.goatP - 0.2 && t < c1 ? 0.5 : 0.75} /></Back>
        <Back x={0} n={2} col="other" open={0.5 * peek} glow={0.6 + 0.4 * lit}><group position={[0, 0, 0]}><Podium h={0.34} /><Car at={[0, 0.38 + 0.03 * slam + 0.05 * Math.abs(Math.sin((t - T.soW) * 8)) * lit * (1 - ramp(t, T.soW + 0.9, 0.3)), 0]} s={0.98} lights={0.2 + 0.8 * lit} /></group></Back>
        <Back x={1.24} n={3} col="other" open={op3} glow={0.6}>{out < 1 ? <Goat at={goatOut} s={1.2} i={1} t={t} yaw={lerp(Math.PI - 0.4, 0.1, smooth(op3 * 1.4 - 0.2))} open={0.75} gait={out > 0 && out < 1 ? out * 3 : 0} /> : null}</Back>
        {light > 0.02 ? <pointLight position={at2 ? [1.24, 1.5, 0.5] : [0.4, 1.5, 0.45]} color="#FFD9A0" intensity={9 * light} distance={4.5} decay={1.5} /> : null}
        {op3 > 0.02 ? <><Wedge x={1.24} w={0.9} k={op3} /><mesh position={[1.3, 0.006, -1.05]} rotation={[-Math.PI / 2, 0, 0]} material={fade("#FFE2AC", 0.5 * op3, { emissive: "#FFD58A", glow: 0.4 })}><planeGeometry args={[0.92, 2.0]} /></mesh></> : null}
        {peek > 0.02 ? <Wedge x={0.24} w={0.4} k={peek} /> : null}
        {lit > 0.02 ? [-1, 1].map((q) => <Shaft key={q} a={[q * 0.26, 0.72, -0.02]} b={[q * 0.3, 0.74, 0.7]} r={0.3} k={1.6 * lit} c="#FFF3C0" />) : null}
        {lit > 0.02 ? <pointLight position={[0, 1.0, -0.2]} color="#FFF0B8" intensity={3.2 * lit} distance={2.2} decay={1.6} /> : null}
        {(!at2 && peek > 0.02) || op3 > 0.02 ? <Host at={him} yaw={hy} t={t} aim={at2 ? [1.3, 1.2, 0.4] : [0.05, 0.9, -0.7]} hs={0.6} pose={{ lean: at2 ? 0.05 : 0.36 * peek, arms: [{ to: [-0.3, 1.0, 0.2], pole: [-1, -0.7, 0] }, { to: at2 ? [0.36, 1.12, 0.3] : [0.2, 1.2, 0.2], pole: [1, -0.7, 0] }], face: at2 ? { smile: 1, brow: 0.6 } : { open: 0.6, brow: 1.1 } }} hands={[{ i: 1, dir: [0.8, 0.2, 0.5], up: [0, -0.8, 0.4], pose: "open" }]} /> : null}
      </Studio>
      <Dusk k={0.8} c="14,10,40" />
      <Tag x={540} y={236} on={lab(t, T.goatP - 0.1, c1 - 0.12)} size={55} bg={PICK}>սկզբում այծ էիր ընտրել</Tag>
      <Tag x={540} y={236} on={lab(t, T.byHost + 0.1, c3 - 0.12)} size={58}>մյուս այծը բացված է</Tag>
      <Tag x={540} y={196} on={pop(t, T.soW + 0.15)} size={62} bg={BLUE_L}>մրցանակն այստեղ է</Tag>
    </>
  );
};

// ================================================================ count: six of you on the way home: three who stayed, three who switched
const UP = 2.2; // the height of the upper road
const roadGeo = (c: string) => build(`mh-road${c}`, () => [{ g: BX(11, 0.34, 1.7, 0.04), c, at: [0, -0.17, 0] }, { g: BX(11, 0.02, 1.5), c: "#565374", at: [0, 0.005, -0.02] }, { g: BX(11, 0.05, 0.08, 0.02), c: "#FFF6E4", at: [0, 0.02, 0.8] }]);
const P6 = 7.2;
const townGeo = () => build("mh-town", () => {
  const o: Part[] = [], C = ["#D98E6C", "#C97A5C", "#E0A583", "#B96A54", "#D6927A"];
  let x = -P6 / 2;
  for (let i = 0; i < 5; i++) { const w = P6 / 5, h = [3.4, 4.6, 3.0, 5.2, 3.8][i]; o.push({ g: BX(w - 0.04, h, 1), c: C[i], at: [x + w / 2, h / 2 - 0.6, 0] }, { g: BX(w + 0.06, 0.12, 1.1), c: "#8E4F42", at: [x + w / 2, h - 0.56, 0] });
    for (let r = 0; r * 0.85 + 0.5 < h - 0.9; r++) for (const q of [-1, 0, 1]) { const on = random(`tw${i}${r}${q}`) > 0.4; o.push({ g: BX(0.26, 0.42, 0.04, 0.01), c: "#FFF1DC", at: [x + w / 2 + q * 0.43, 0.35 + r * 0.85, 0.5] }, { g: BX(0.2, 0.36, 0.05), c: on ? "#FFD27A" : "#4A4F86", at: [x + w / 2 + q * 0.43, 0.35 + r * 0.85, 0.505] }); } x += w; }
  return o;
});
const postGeo = () => build("mh-post", () => [limb([0, 0, 0], [0, 1.55, 0], 0.035, 0.025, "#2E2A4A"), { g: CY(0.1, 0.05, 20), c: "#2E2A4A", at: [0, 0.02, 0] }]);
const wrap = (x: number, p: number) => ((x % p) + p) % p;
const Rider: React.FC<{ x: number; car: boolean; t: number; k: number; glad: number }> = ({ x, car, t, k, glad }) => {
  const y = car ? 0.018 * Math.sin(t * 17 + k) + 0.1 * glad * Math.abs(Math.sin(t * 7 + k)) : 0.07 * Math.abs(Math.sin(t * 6.2 + k));
  return <group position={[x, 0.02 + y, 0]} rotation={[car ? 0 : 0.0, 0.98, 0]}>
    {car ? <><Car s={1.02} bow={false} lights={0.9} /><group position={[0, 0.17, -0.16]}><Pal who="me" pose="rideH" mood="laugh" s={0.72} hy={-0.45} roll={0.05 * Math.sin(t * 9 + k)} /></group></>
      : <><Goat s={1.0} i={(k % 2) as 0 | 1} t={t + k} gait={t * 1.15 + k * 0.3} at={[0, 0, 0.36]} turn={-0.3} open={0.62} /><group position={[0, 0.25, 0.02]}><Pal who="me" pose="rideS" mood="sad" s={0.72} hy={-0.4} hp={0.12} /></group></>}
  </group>;
};
const Parade: React.FC<ShotP> = ({ t, T }) => {
  const e = [T.count.start - 0.35, T.cSw - 0.4], X = [-1.5, 0.02, 1.54], cars = [[false, false, true], [false, true, true]], dbl = pop(t, T.dbl - 0.05), won = [T.c1, T.c2], go = t * 1.5;
  const cam = shotAt(t, [{ at: 0, c: [0.05, 3.05, 0], h: 3.6, yaw: -0.05, pitch: 0.03 }, { at: T.count.start, dur: 2.6, c: [0.05, 3.0, 0], h: 3.75, yaw: 0.03 }, { at: T.cSw - 0.5, dur: 0.9, c: [0.02, 1.5, 0], h: 4.5, yaw: 0.0, pitch: 0.05 }, { at: T.c2 + 0.3, dur: 3.6, c: [0.02, 1.5, 0], h: 4.35, yaw: 0.05 }]);
  return (
    <>
      <Studio view={cam} at={[0, 2, 0]} area={4.4} floor={false} bg="#3B3F7E" light={2.35} ambient={0.78} shade={0.78} keyDir={[2.6, 6, 6]} keyColor="#FFE9CF">
        <Swarm max={70} r={0.03} shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} pts={STARS} /><Ball at={[2.6, 6.2, -6]} r={0.55} mat={clay("#FFF3C9", { emissive: "#FFE9A8", glow: 0.7 })} shadow={false} />
        {[-1, 0, 1, 2].map((n) => <Built key={n} g={townGeo()} mat={painted(0.85)} at={[n * P6 - wrap(go * 0.45, P6), 0.2, -4.2]} />)}
        {[0, 1].map((j) => { const Y = j ? 0 : UP, c = j ? OTHER : PICK; return (
          <group key={j} position={[0, Y, 0]}>
            <Built g={roadGeo(c)} mat={painted(0.6)} />
            {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[wrap(i * 0.95 - go, 11.4) - 5.7, 0.02, -0.02]} size={[0.42, 0.012, 0.06]} r={0.004} mat={clay("#FFF6E4")} shadow={false} />)}
            {[0, 1, 2].map((i) => { const x = wrap(i * 4 - go + j * 1.7, 12) - 6; return <group key={i} position={[x, 0, -0.95]}><Built g={postGeo()} mat={painted(0.5)} /><Ball at={[0, 1.6, 0]} r={0.09} mat={clay("#FFF3C9", { emissive: "#FFE08A", glow: 1.2 })} shadow={false} /></group>; })}
            {X.map((x, i) => { const inn = smooth((t - e[j] - 0.16 * (2 - i)) / 0.75); return inn <= 0 ? null : <Rider key={i} x={x - 6 * (1 - inn)} car={cars[j][i]} t={t} k={i + 3 * j} glad={cars[j][i] ? ramp(t, won[j] - 0.1, 0.2) : 0} />; })}
          </group>); })}
        {[[0, 2], [1, 1], [1, 2]].map(([j, i]) => <Confetti key={`${j}${i}`} at={[X[i], (j ? 0 : UP) + 1.3, 0.4]} t={t} t0={(j ? T.c2 : T.c1) + 0.02} n={34} s={0.85} seed={`q${j}${i}`} />)}
        {[1, 2].map((i) => <Confetti key={i} at={[X[i], 1.3, 0.4]} t={t} t0={T.dbl} n={44} s={1.0} seed={`d${i}`} />)}
      </Studio>
      <Dusk k={0.5} c="22,20,66" />
      <Tag p={[-0.05, UP - 0.17, 0.86]} view={cam} on={pop(t, T.count.start)} size={52} bg={PICK}>{t > T.c1 - 0.05 ? "մնալ՝ 1/3" : "մնալ"}</Tag>
      <Tag p={[-0.05, -0.2, 0.86]} view={cam} on={pop(t, T.cSw - 0.05)} size={52} bg={BLUE_L}>{t > T.c2 - 0.05 ? "փոխել՝ 2/3" : "փոխել"}</Tag>
      <Tag x={540} y={212} on={dbl} size={84} bg="#FFD43B">×2</Tag>
    </>
  );
};

// ================================================================ doubt: a host who does not know
const FISTS: HandSpec[] = [{ i: 0, dir: [0.1, 0.9, -0.3], up: [-1, 0, 0.2], pose: "fist" }, { i: 1, dir: [-0.1, 0.9, -0.3], up: [1, 0, 0.2], pose: "fist" }];
const Blindfold: React.FC<ShotP> = ({ t, T }) => {
  const put = smooth((t - T.doubt.start - 0.25) / 0.7), tie: [V3, V3] = [[-0.2, lerp(1.35, 1.52, put), 0.02], [0.2, lerp(1.35, 1.52, put), 0.02]], at: V3 = [0.5, 0, 1.15];
  const cam = shotAt(t, [{ at: 0, c: [0.48, 1.42, 1], h: 1.75, yaw: 0.12, pitch: 0.05 }, { at: T.doubt.start - 0.1, dur: 1.7, c: [0.5, 1.5, 1], h: 1.2, yaw: -0.08 }]);
  return (
    <>
      <Show t={t} view={cam} area={2.4} at={[0.5, 1.2, 0.8]} dim={0.2}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} sign={0} col={i ? "other" : "pick"} t={t} />)}
        <Host at={at} blind={put} t={t} eyes={put > 0.6 ? SHUT : {}} pose={{ arms: [{ to: tie[0], pole: [-1, 0.2, -0.3] }, { to: tie[1], pole: [1, 0.2, -0.3] }], head: { pitch: 0.04 }, face: { smile: 0.4, brow: 0.4 } }} hands={FISTS} />
      </Show>
      <Tag x={540} y={236} on={pop(t, T.notKnow - 0.05)} size={74}>չգիտի</Tag>
    </>
  );
};
// he feels his way: this door, or that one?
const Grope: React.FC<ShotP> = ({ t, T }) => {
  const a = smooth((t - T.whereD + 0.3) / 1.05), b = smooth((t - T.rand + 0.05) / 0.55), at: V3 = [lerp(lerp(-0.45, 0.82, a), 2.02, b), 0, lerp(1.15, 0.7, a)], mv = (a > 0 && a < 0.96) || (b > 0 && b < 0.94), g = Math.sin(t * 7), yaw = mv ? 1.35 : -1.0, wp = walk(a * 1.4 + b * 1.4, 0.7), door = b > 0.9 ? 2 : 1, kn = local(at, yaw, knobAt(BXS[door], 0));
  const cam = shotAt(t, [{ at: 0, c: [0.25, 1.3, 0.3], h: 3.0, yaw: -0.22, pitch: 0.06 }, { at: T.whereD - 0.3, dur: 2.4, c: [0.95, 1.3, 0.3], h: 2.8, yaw: -0.02 }]);
  const pose: ToyPose = mv ? { ...wp, arms: [{ to: [-0.2, 1.22 + 0.08 * g, 0.43], pole: [-1, -0.6, 0] }, { to: [0.2, 1.22 - 0.08 * g, 0.43], pole: [1, -0.6, 0] }], head: { yaw: 0.35 * Math.sin(t * 3), pitch: -0.12 }, face: { smile: -0.1, open: 0.3, brow: 0.7 } } : { lean: 0.08, arms: [{ to: kn, pole: [-1, -0.8, 0] }, { to: [0.34, 1.14, 0.3], pole: [1, -0.8, 0] }], head: { pitch: -0.12, yaw: 0.2 * g }, face: { smile: 0.2, brow: 0.8 } };
  return (
    <>
      <Show t={t} view={cam} at={[0.6, 1, 0.4]} area={3} dim={0.15} beams={[{ to: [0, 0, 0.4], k: door === 1 && a > 0.9 ? 1.2 : 0.5, c: "#FFF0D8" }, { to: [1.24, 0, 0.4], k: door === 2 ? 1.3 : 0.5, c: "#FFF0D8" }]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i ? "other" : "pick"} t={t} bulbs={i === door && !mv ? 2 : 1} hop={i === door && !mv ? 0.02 * Math.abs(Math.sin(t * 20)) : 0} />)}
        <Host at={at} yaw={yaw} blind={1} eyes={SHUT} pose={pose} hands={mv ? [{ i: 0, dir: [0, 0.25, 1], up: [0, 1, -0.2], pose: "open" }, { i: 1, dir: [0, 0.25, 1], up: [0, 1, -0.2], pose: "open" }] : [{ i: 0, dir: [-0.2, 0.1, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [0.4, 0.3, 0.8], up: [0, 1, -0.2], pose: "open" }]} />
        <Goat at={[-1.05, 0, 1.75]} s={1.1} i={0} t={t} yaw={1.3} turn={0.2} open={0.95} />
      </Show>
      <Tag x={540} y={236} on={1} size={74}>չգիտի</Tag>
      {[1, 2].map((i) => <Tag key={i} p={[BXS[i], 2.5, 0.1]} view={cam} on={i === door && !mv ? 1.1 : 0} size={62} bg="#FFD43B">?</Tag>)}
    </>
  );
};
// from inside the booth: the door opens, and the goat meets a man who sees nothing
const Inside: React.FC<ShotP> = ({ t, T }) => {
  const op = smooth((t - T.opensR + 0.02) / 0.42), pat = smooth((t - T.opensR - 0.5) / 0.35), look = smooth((t - T.opensR - 0.38) / 0.3), g = Math.sin(t * 7), at: V3 = [1.5, 0, 1.02];
  const view: View = { pos: [1.02, 1.62, -1.72], look: [1.3 + 0.03 * Math.sin(t), 1.3, 0.6], fov: 66 };
  return (
    <>
      <Studio view={view} at={[1.24, 1, 0]} area={2.6} floor={false} bg="#160D26" light={lerp(0.5, 1.5, op)} ambient={lerp(0.34, 0.62, op)} shade={0.7} keyDir={[1.8, 4.2, 5.2]} keyColor="#FFE6C2">
        <RBox at={[0, 2.4, 8.4]} size={[22, 12, 0.1]} mat={clay("#7A2A4E", { rough: 0.9 })} shadow={false} /><RBox at={[0, -0.09, 1.4]} size={[14, 0.16, 2.6]} r={0.03} mat={clay("#DDA878", { rough: 0.45 })} />
        <Seats t={t} rows={5} cols={9} at={[1.2, -0.9, 3.6]} yaw={Math.PI} tint="#D9B0B8" mood={(r, i) => (t > T.seeG ? ((r + i) % 2 ? "laugh" : "wow") : "hmm")} pose={(r, i) => (t > T.seeG && (r * 3 + i) % 4 === 0 ? "cheer" : "sit")} />
        <group position={[1.24, 0, 0]} dispose={null}><Built g={shellGeo("other", true)} mat={painted(0.6)} /><group position={[-0.45, 0, 0]} rotation={[0, -1.92 * op, 0]}><Built g={leafGeo("other")} mat={painted(0.5)} /></group>{LEAK.map(([p, s], i) => <RBox key={i} at={p} size={s} r={0.004} mat={clay("#FFE9B0", { emissive: "#FFDFA0", glow: 1 })} shadow={false} />)}</group>
        <pointLight position={[1.5, 1.9, 0.3]} color="#FFE3B8" intensity={5 * op} distance={3} decay={1.5} />
        <Goat at={[1.1, 0.04, -0.62]} s={1.2} i={0} t={t} turn={lerp(0.1 * Math.sin(t * 2), -2.25, look)} open={lerp(0.9, 0.55, look)} baa={0} />
        <Host at={at} yaw={Math.PI + 0.1} blind={1} eyes={SHUT} pose={{ lean: 0.12 * op, arms: [{ to: [-0.2, 1.24 + 0.07 * g * (1 - pat), 0.43], pole: [-1, -0.6, 0] }, { to: [0.22, lerp(1.24 - 0.07 * g, 1.36 + 0.03 * g, pat), 0.44], pole: [1, -0.6, 0] }], head: { yaw: 0.2 * Math.sin(t * 2.4), roll: 0.1 * Math.sin(t * 3) }, face: { smile: pat > 0.5 ? 0.6 : 0, brow: 0.9, open: pat > 0.5 ? 0.35 : 0.1 } }} hands={[{ i: 0, dir: [0, 0.2, 1], up: [0, 1, -0.2], pose: "open" }, { i: 1, dir: [0, -0.1, 1], up: [0, 1, 0.1], pose: "open" }]} />
      </Studio>
      <Dusk k={lerp(1, 0.6, op)} c="14,8,34" />
      <Tag x={540} y={236} on={1 - ramp(t, T.seeG + 0.5, 0.2)} size={74}>չգիտի</Tag>
    </>
  );
};
const Secret: React.FC<ShotP> = ({ t, T }) => {
  const off = smooth((t - T.secret - 0.05) / 0.4), z0 = T.that - 0.12, zoom = smooth((t - z0) / 0.55), wink = bump(t, T.secret + 0.6, 0.36), at: V3 = [0.62, 0, 1.0];
  const pose: ToyPose = { side: 0.03 * (1 - zoom), arms: [{ to: [-0.21, lerp(1.5, 1.76, off), 0.12], pole: [-1, lerp(0.1, -0.4, off), 0] }, { to: [0.26, 0.88, 0.1], pole: [1, -0.8, 0] }], face: { smile: 1, brow: 0.6 + 0.5 * zoom, blush: 0.6 } }, m = headOf(at, 0, pose), ey = new THREE.Vector3(EYE.x, EYE.y, EYE.z + EYE.r).applyMatrix4(m), eye: V3 = [ey.x, ey.y, ey.z];
  const cam = shotAt(t, [{ at: 0, c: [0.62, 1.5, 1], h: 1.4, yaw: -0.16, pitch: 0.03 }, { at: T.secret - 0.1, dur: 1.0, c: [0.62, 1.54, 1.05], h: 1.05, yaw: 0.02, pitch: 0.02 }, { at: z0, dur: 0.6, c: eye, h: 0.2, yaw: 0.0, pitch: 0.0 }, { at: z0 + 0.6, dur: 1.2, c: eye, h: 0.17, yaw: 0.0, pitch: 0.0 }]);
  const p = screenOf(eye, cam), q = screenOf([eye[0] + 0.0245, eye[1], eye[2]], cam), r = Math.abs(q.x - p.x), car = ramp(t, z0 + 0.25, 0.3);
  return (
    <>
      <Show t={t} view={cam} area={2.4} at={[0.6, 1.2, 0.8]} dim={0.1}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} sign={0} col={i ? "other" : "pick"} t={t} bulbs={i ? 1 : 2} />)}
        <Host at={at} pose={pose} blind={1 - off} eyes={off < 0.35 ? SHUT : { yaw: 0, pitch: 0, open: lerp(0.95, 1.05, zoom), each: [1 - wink, 1] }} hands={[{ i: 0, dir: [0.3, 0.9, 0.2], up: [-1, 0.2, 0], pose: "fist" }]} />
      </Show>
      {/* what he has in his eye */}
      {car > 0.02 && r > 20 ? <Peep x={p.x} y={p.y} w={Math.round(2 * r)} h={Math.round(2 * r)} round bare on={1} opacity={car} bg="#14243F" view={{ pos: [0.7, 1.0, 3.1], look: [0, 0.42, 0], fov: 22 }} at={[0, 0, 0]} area={1}><Car yaw={0.2 + 0.25 * Math.sin(t * 2.2)} lights={0.8} /></Peep> : null}
      {car > 0.02 && r > 20 ? <div style={{ position: "absolute", left: p.x + r * 0.3, top: p.y - r * 0.82, width: r * 0.42, height: r * 0.42, borderRadius: "50%", background: "#FFFFFF", opacity: 0.92 * car }} /> : null}
      <Tag x={540} y={236} on={pop(t, T.that + 0.12)} size={66} bg={WIN_L}>գիտի → 1/3 ու 2/3</Tag>
    </>
  );
};

// ================================================================ more: the other channel's video in your living room
const denGeo = () => build("mh-den", () => {
  const o: Part[] = [{ g: BX(12, 8, 0.1), c: "#6F9C9B", at: [0, 2.5, -1.9] }, { g: BX(12, 1.0, 0.06), c: "#5C8685", at: [0, 0.5, -1.83] }, { g: BX(12, 0.06, 0.1, 0.02), c: "#8DB6B2", at: [0, 1.02, -1.81] }, { g: BX(12, 0.1, 17), c: "#B98A62", at: [0, -0.05, 5.5] }, { g: CY(2.1, 0.02, 60), c: "#E9D3AE", at: [0, 0.01, 0.1], s: [1, 1, 0.6] }, { g: CY(1.9, 0.024, 60), c: "#C2577A", at: [0, 0.01, 0.1], s: [1, 1, 0.6] }];
  o.push({ g: BX(3.4, 0.42, 0.5, 0.04), c: "#8E5F3D", at: [0, 0.24, -1.5] }, { g: BX(0.9, 0.3, 0.02), c: "#A9764C", at: [-1.05, 0.24, -1.25] }, { g: BX(0.9, 0.3, 0.02), c: "#A9764C", at: [0, 0.24, -1.25] }, { g: BX(0.9, 0.3, 0.02), c: "#A9764C", at: [1.05, 0.24, -1.25] });
  const BK = ["#C9654B", "#5F93AE", "#8DAA74", "#E0B565", "#7E6BA6", "#EDE3D0"];
  for (const s of [-1, 1]) { o.push({ g: BX(0.9, 3.4, 0.34, 0.02), c: "#8E5F3D", at: [s * 2.72, 1.7, -1.66] }); for (let r = 0; r < 5; r++) { o.push({ g: BX(0.8, 0.56, 0.3), c: "#5E3D28", at: [s * 2.72, 0.42 + r * 0.66, -1.6] }); for (let i = 0; i < 9; i++) { const h = 0.3 + 0.2 * random(`mb${s}${r}${i}`); o.push({ g: BX(0.07, Math.round(h * 50) / 50, 0.2, 0.006), c: BK[Math.floor(random(`mc${s}${r}${i}`) * 6)], at: [s * 2.72 - 0.34 + i * 0.082, 0.14 + r * 0.66 + h / 2, -1.5] }); } } }
  o.push({ g: CY(0.2, 0.04, 24), c: "#2E2A3C", at: [2.0, 0.02, 0.3] }, limb([2.0, 0, 0.3], [2.0, 1.75, 0.3], 0.022, 0.022, "#2E2A3C"), { g: CY(0.27, 0.32, 30, 0.16), c: "#FFE0A3", at: [2.0, 1.85, 0.3] });
  o.push({ g: CY(0.17, 0.3, 24, 0.21), c: "#C46A4A", at: [-2.05, 0.15, 0.1] }); for (let i = 0; i < 12; i++) { const a = i * 2.4; o.push({ g: RND(1, 14), c: i % 3 ? "#5E9A58" : "#7DB86A", at: [-2.05 + Math.cos(a) * 0.17, 0.5 + i * 0.07, 0.1 + Math.sin(a) * 0.15], s: [0.08, 0.17, 0.05], rot: [0.3 * Math.sin(a), a, 0.6 * Math.cos(a)] }); }
  return o;
});
const More: React.FC<ShotP> = ({ t, T }) => {
  const play = pop(t, T.find - 0.2), cam = shotAt(t, [{ at: 0, c: [0, 1.75, -1], h: 4.4, yaw: 0.05, pitch: 0.06 }, { at: T.more.start - 0.1, dur: 4.6, c: [0, 1.72, -1], h: 4.05, yaw: -0.03 }]);
  const ps = screenOf([0, 2.42, -1.3], cam), nm = screenOf([0, 1.56, -1.3], cam), ch = screenOf([0, 1.24, -1.3], cam);
  return (
    <>
      <Studio view={cam} at={[0, 1.4, -0.4]} area={3} floor={false} bg="#4E7473" light={1.7} ambient={0.66} shade={0.78} keyDir={[-2.4, 5.6, 5]}>
        <Built g={denGeo()} mat={painted(0.8)} /><pointLight position={[2.0, 1.7, 0.6]} color="#FFD08A" intensity={6} distance={4} decay={1.6} /><pointLight position={[0, 2.0, -0.6]} color="#FFE6EE" intensity={5} distance={3.4} decay={1.6} />
        <RBox at={[0, 2.0, -1.55]} size={[4.0, 2.7, 0.16]} r={0.07} mat={clay("#2B2733", { rough: 0.35, coat: 0.4 })} /><RBox at={[0, 2.0, -1.46]} size={[3.82, 2.5, 0.04]} r={0.02} mat={clay("#FFFDF6", { emissive: "#FFF6E4", glow: 0.35 })} shadow={false} />
        <RBox at={[0, 2.47, -1.42]} size={[3.6, 1.4, 0.03]} r={0.015} mat={clay("#F6C6D3", { emissive: "#F6C6D3", glow: 0.15 })} shadow={false} />
        {[-0.95, 0, 0.95].map((x, i) => <group key={i} position={[x, 1.85, -1.38]} scale={[0.52, 0.52, 0.12]}><Built g={shellGeo(i ? "other" : "pick")} mat={painted(0.6)} /><group position={[-0.45, 0, 0.1]}><Built g={leafGeo(i ? "other" : "pick")} mat={painted(0.6)} /><Words at={[0.45, 1.44, 0.08]} h={1.0} color="#FFFFFF">?</Words></group></group>)}
        {/* the audience: you and two goats on a sofa */}
        <RBox at={[0, 0.34, 0.95]} size={[2.9, 0.66, 0.3]} r={0.13} mat={clay("#E07A5F", { rough: 0.9 })} /><RBox at={[0, 0.2, 0.55]} size={[2.8, 0.4, 0.9]} r={0.12} mat={clay("#C9634A", { rough: 0.9 })} />{[-1, 1].map((q) => <RBox key={q} at={[q * 1.5, 0.34, 0.6]} size={[0.26, 0.62, 1.0]} r={0.11} mat={clay("#E07A5F", { rough: 0.9 })} />)}
        <People at={[0, -0.24, 0.42]} yaw={Math.PI} look={{ ...HERO, logo: false }} pose={{ hip: -0.3, feet: [{ p: [-0.1, 0.1, 0.4] }, { p: [0.1, 0.1, 0.4] }], arms: [{ to: [-0.15, 0.7, 0.3], pole: [-1, -0.4, 0] }, { to: [0.12, 1.2, 0.3], pole: [1, -0.6, 0] }], head: { roll: 0.05 * Math.sin(t * 2), pitch: -0.1 } }} />
        {([-0.86, 0.86] as const).map((x, i) => <Goat key={i} at={[x, -0.16, 0.2]} yaw={Math.PI + (i ? 0.12 : -0.12)} s={1.05} i={i as 0 | 1} t={t + i} nod={-0.12} tilt={0.08 * Math.sin(t * 1.7 + i)} turn={0.35 * Math.sin(t * 0.9 + i * 2)} />)}
        {/* popcorn on the back of the sofa */}
        <Lathe at={[0.42, 0.66, 0.96]} name="mh-bowl" pts={[[0, 0], [0.09, 0.0], [0.15, 0.08], [0.18, 0.17], [0.165, 0.17], [0, 0.12]]} mat={gloss("#F6E7D4")} /><Swarm max={26} mat={clay("#FFF6DC")} pts={Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 0.028 * Math.sqrt(i); return { p: [0.42 + r * Math.cos(a), 0.83 + 0.05 * (1 - i / 26), 0.96 + r * Math.sin(a)] as V3, r: 0.034 }; })} />
      </Studio>
      <Dusk k={0.5} c="20,34,44" />
      {play > 0.02 ? <div style={{ position: "absolute", left: ps.x - 82, top: ps.y - 82, width: 164, height: 164, borderRadius: "50%", background: "#EC5A92", border: "8px solid #2E2933", boxSizing: "border-box", transform: `scale(${play * (1 + 0.05 * Math.sin(t * 5))})` }}><svg width={148} height={148} viewBox="-74 -74 148 148"><path d="M -20 -36 L 42 0 L -20 36 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" /></svg></div> : null}
      <Tag x={540} y={236} on={pop(t, T.more.start + 0.25)} size={64}>Ավելի մանրամասն</Tag>
      <div style={{ position: "absolute", left: nm.x, top: nm.y, transform: `translate(-50%,-50%) scale(${Math.min(1.05, pop(t, T.more.start + 0.5))})`, fontFamily: FONT, fontWeight: 900, fontSize: 42, color: "#2E2933", whiteSpace: "nowrap" }}>Մոնթի Հոլի «պարադոքսը»</div>
      <Tag x={ch.x} y={ch.y} on={pop(t, T.chan - 0.1)} size={34} bg="#B3E3D4">Համալսարանական մաթեմատիկա</Tag>
    </>
  );
};

// ================================================================ takeaway: ask how the door was opened
const AskA: React.FC<ShotP> = ({ t, T }) => {
  const q = [pop(t, T.left2 - 0.05), pop(t, T.left2 + 0.15)], eq = pop(t, T.equal - 0.05), at: V3 = [-0.5, 0, 1.0];
  const cam = shotAt(t, [{ at: 0, c: [-0.2, 1.4, 0.3], h: 3.3, yaw: 0.32, pitch: 0.07, fov: 40 }, { at: T.take.start, dur: 4.2, c: [-0.32, 1.4, 0.3], h: 2.95, yaw: 0.06 }]);
  return (
    <>
      <Show t={t} view={cam} at={[0, 1, 0.5]} area={3} dim={0.1} beams={[{ to: [-1.24, 0, 0.4], k: 0.9, c: "#FFDF7A" }, { to: [0, 0, 0.4], k: 0.9, c: "#FFF0D8" }]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} col={i ? "other" : "pick"} open={i === 2 ? 1 : 0} t={t} bulbs={i < 2 ? 2 : 1} hop={i < 2 ? 0.07 * bump(t, T.left2 - 0.05 + 0.2 * i, 0.35) : 0} />)}
        {[0, 1].map((i) => <Board key={i} at={[BXS[i], 1.46, 0.12]} s={1.25 * q[i]} text={eq > 0.1 ? "1/2" : "?"} />)}
        <Goat at={[1.5, 0.0, 1.5]} s={1.2} i={1} t={t} yaw={-1.25} turn={lerp(0, 0.75, smooth((t - T.equal) / 0.4))} open={0.6} />
        <People at={at} yaw={0.12} t={t} look={HERO} aim={[-0.4 + 0.8 * Math.sin((t - T.left2) * 2.4) * (1 - eq), 1.5, eq > 0.1 ? 6 : 2.2]} pose={{ arms: [{ to: [-0.4, 1.16, 0.2], pole: [-0.6, -1, 0] }, { to: [0.4, 1.16, 0.2], pole: [0.6, -1, 0] }], face: { smile: 0.5, brow: 0.8 }, head: { roll: 0.08 * Math.sin(t * 2) } }} hands={[{ i: 0, dir: [-0.9, 0.2, 0.5], up: [0, -1, 0.2], pose: "open" }, { i: 1, dir: [0.9, 0.2, 0.5], up: [0, -1, 0.2], pose: "open" }]} />
      </Show>
    </>
  );
};
const Lens: React.FC<{ at: V3; rot?: V3 }> = ({ at, rot = [0, 0, 0] }) => <group position={at} rotation={rot}><mesh material={metal(GOLD)} castShadow><torusGeometry args={[0.17, 0.022, 14, 48]} /></mesh><mesh material={fade("#CFEAFF", 0.28, { rough: 0.05, coat: 1 })}><circleGeometry args={[0.165, 48]} /></mesh><Seg a={[-0.12, -0.13, 0]} b={[-0.27, -0.29, 0]} r={0.026} mat={gloss("#6B3A2E")} /></group>;
const Ask: React.FC<ShotP> = ({ t, T }) => {
  const caught = smooth((t - T.how + 0.05) / 0.3), at: V3 = [0.2, 0, 1.28], yaw = 0.95, kn = knobAt(D3, 1), glass: V3 = [kn[0] - 0.02 + 0.03 * Math.sin(t * 2.2), kn[1] + 0.14 + 0.03 * Math.sin(t * 3), kn[2] + 0.24], hd = local(at, yaw, [glass[0] - 0.2, glass[1] - 0.24, glass[2] + 0.0]);
  const cam = shotAt(t, [{ at: 0, c: [0.95, 1.22, 0.9], h: 2.3, yaw: 0.2, pitch: 0.05 }, { at: T.ask - 0.1, dur: 1.2, c: [0.95, 1.26, 0.8], h: 2.3, yaw: 0.08 }, { at: T.how, dur: 1.6, c: [1.12, 1.4, 0.7], h: 2.75, yaw: -0.02 }]);
  const hp: ToyPose = { side: 0.05 * Math.sin(t * 3) * caught, arms: [{ to: mix3([-0.3, 0.9, 0.12], [-0.4, 1.18, 0.22], caught), pole: [-1, -0.7, 0] }, { to: [0.18, 0.98, -0.18], pole: [1, -0.2, -0.4] }], head: { roll: 0.08 * caught }, face: { smile: lerp(0.8, 0.3, caught), brow: 0.5 + 0.5 * caught, blush: 0.4 + 0.6 * caught } };
  return (
    <>
      <Show t={t} view={cam} at={[1, 1, 0.8]} area={2.8} dim={0.12} beams={[{ to: [1.1, 0, 0.8], k: 1.2, r: 0.9 }, { to: [-1.24, 0, 0.4], k: 0.4 }]}>
        {BXS.map((x, i) => <Booth key={i} at={[x, 0, 0]} n={i + 1} sign={0} col={i ? "other" : "pick"} open={i === 2 ? 1 : 0} t={t} bulbs={i === 2 ? 2 : 1}>{i === 2 ? <Goat at={[0.12, 0.04, 0.55]} s={1.2} i={1} t={t} yaw={-0.05} turn={lerp(-0.55, 0.6, smooth((t - T.how - 0.3) / 0.35)) * (1 - smooth((t - T.openedW - 0.5) / 0.3))} baa={bump(t, T.openedW + 0.75, 0.6)} open={0.7} /> : null}</Booth>)}
        <Lens at={glass} rot={[-0.15, 0.25, 0]} />
        <People at={at} yaw={yaw} t={t} look={HERO} aim={caught > 0.5 ? [2.05, 1.6, 0.9] : [kn[0], kn[1], kn[2]]} hs={0.75} pose={{ lean: 0.2 * (1 - caught) + 0.03, hip: -0.08 * (1 - caught), arms: [{ to: [-0.2, 0.95, 0.12], pole: [-1, 0, -0.4] }, { to: hd, pole: [1, -0.7, 0] }], face: { smile: lerp(0.1, 0.7, caught), brow: 0.9, worry: 0 } }} hands={[{ i: 1, dir: [0.1, 0.8, 0.5], up: [0.9, 0.2, -0.3], pose: "fist" }]} />
        <Host at={[2.05, 0, 0.8]} yaw={-0.35} t={t} seed={2} pose={hp} aim={caught > 0.4 ? [2.6, 2.6, 4] : [0.9, 1.1, 1.2]} hands={[{ i: 0, dir: [-0.8, 0.3, 0.5], up: [0, -1, 0.3], pose: "open" }]}><Card at={[0.27, 1.06, -0.2]} rot={[0, -0.5, 0.4]} s={0.95} /></Host>
      </Show>
    </>
  );
};

const HOOK = "3 դուռ,|1 մրցանակ", CLOSE = "Ինչպե՞ս|բացվեց դուռը";
const GoatW: React.FC<ShotP> = ({ t, T }) => <GoatFace t={t} i={0} t0={T.two2 - 0.1} />;
const GoatB: React.FC<ShotP> = ({ t, T }) => <GoatFace t={t} i={1} t0={T.goats - 0.5} baa={T.goats - 0.06} />;
const Lose: React.FC<ShotP> = (p) => <Swap {...p} />;
const Win: React.FC<ShotP> = (p) => <Swap {...p} win />;
const Level: React.FC<ShotP> = (p) => <Weigh {...p} truth />;
// from, shot, 1 = a new chapter (a short dark blink on the cut), 0 = a plain cut
type Row = [number, React.FC<ShotP>, 0 | 1];
const planOf = (T: Tm, end: number): Row[] => [
  [-1, Open, 0], [T.two2 - 0.1, GoatW, 0], [T.goats - 0.5, GoatB, 0], [T.goats + 0.34, Shuffle, 0], [T.you - 0.12, Pick, 0],
  [T.host.start - 0.08, Knows, 1], [T.yours - 0.15, WalkBy, 0], [T.opens - 0.1, Reveal, 0], [T.and - 0.08, Offer, 0],
  [T.choose.start - 0.06, Tower, 1], [T.stay - 0.18, Sweat, 0],
  [T.half.start - 0.1, Many, 1], [T.twoD - 0.14, Weigh, 0],
  [T.back.start - 0.06, Control, 1], [T.three - 0.16, Again, 0], [T.guess - 0.12, Worlds, 1], [T.guess2 - 0.08, Scales, 0],
  [T.news.start - 0.06, Coins, 0], [T.rightN - 0.22, Worlds, 0],
  [T.lose.start - 0.06, Step, 1], [T.if1 - 0.12, Lose, 0], [T.of1 - 0.42, Worlds, 0],
  [T.win.start - 0.06, Behind, 1], [T.sw2 - 0.16, Win, 0], [T.of2 - 0.66, Worlds, 0],
  [T.count.start - 0.06, Parade, 1],
  [T.doubt.start - 0.06, Blindfold, 1], [T.whereD - 0.22, Grope, 0], [T.opensR - 0.06, Inside, 0], [T.really - 0.12, Level, 0], [T.secret - 0.1, Secret, 0],
  [T.more.start - 0.06, More, 1], [T.take.start - 0.06, AskA, 1], [T.ask - 0.12, Ask, 0], [end + 0.25, Open, 1],
];
const SceneIn: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan = planOf(T, end);
  const dip = Math.max(...plan.slice(1).map(([c, , d]) => (d ? 1 - Math.min(1, Math.abs(t - c) / 0.12) : 0)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh key={shot} t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#24102C", opacity: clamp01(dip) }} />
      {t < T.host.start ? <CTitle text={HOOK} on={1 - ramp(t, T.two2 - 0.35, 0.25)} /> : null}
      {t > T.how - 0.2 ? <CTitle text={CLOSE} on={ramp(t, T.how - 0.1, 0.4) * (1 - ramp(t, end, 0.25))} /> : null}
      {t > end + 0.3 ? <CTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const Scene = withFont(SceneIn);
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.prize - 0.05, name: "chime" }, { t: T.goats + 0.42, name: "thud" }, { t: T.goats + 0.6, name: "swish" }, { t: T.first - 0.06, name: "pop" }, { t: T.knows, name: "tick" }, { t: T.goat - 0.1, name: "pop" }, { t: T.change - 0.2, name: "swish" }, { t: T.h12 - 0.1, name: "click" }, { t: T.but + 0.15, name: "thud" }, { t: T.back.start + 0.1, name: "whoosh" },
    { t: T.p1, name: "pluck1" }, { t: T.p2, name: "pluck2" }, { t: T.twice + 0.08, name: "thud" }, { t: T.openW + 0.84, name: "ding" }, { t: T.ifSw - 0.06, name: "swish" }, { t: T.lost, name: "thud" }, { t: T.byHost + 0.2, name: "whoosh" }, { t: T.won - 0.1, name: "ding" }, { t: T.dbl, name: "chime" }, { t: T.opensR, name: "click" }, { t: T.d12, name: "click" }, { t: T.heKnows, name: "ding" }, { t: T.openedW, name: "ding" },
  ];
};
export const MONTY_HALL: StudioDef = { id: "MontyHall3D", short: "monty_hall", raw: RAW, Scene, cues, ownTitle: ["hook", "host", "choose", "half", "first_guess", "no_news", "switch_lose", "switch_win", "count", "doubt", "more", "takeaway"] };
