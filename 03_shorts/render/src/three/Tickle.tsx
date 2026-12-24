// tickle_self: why you cannot (quite) tickle yourself (03_shorts/tickle_self: script, FACTS.md). 3D studio (DECISIONS #77); replaces the all-Manim draft.
//   hook      the same person twice: tickling themselves with a bored face, tickled by a friend and squirming
//   predict   a doll's house: upstairs the brain and its fortune teller (the predictor), downstairs the two hands. The order goes down, its copy to the fortune
//             teller, the crystal ball shows what will be felt; the touch comes up, fits the outline, and is turned down
//   friend    no order, an empty crystal ball, the touch hits at full size; a scanner and its two pictures
//   robot     a handle in the left hand, a sponge on the right palm, two robots and a cable; the touch still fits
//   delay     a snail in the cable: the sponge comes late; columns up to the level of a stranger's touch; 2 of 16 noticed
//   rotate    the sponge moves askew by 30, 60, 90 degrees; columns; the fortune teller gets a surprise
//   fights    pushing that grows; pressing a finger in turns; x1.38 a turn, to scale; the own press feels weaker; two honest faces
//   takeaway  the brain runs one step ahead of the fingers; the friend jumps out
// Colours: teal = the own order and what is predicted from it, pink = the touch and the tickle, yellow = the sponge, violet = the other person (cuffs, their bars).
// Levels on the tickle columns and the scanner's glow are schematic (tag «սխեմա»); the force columns grow x1.38 each, to scale.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, BrainToy, H, INKY, Lathe, MiniHead, Puff, RBox, Seg, Studio, Tag, Toy, Tube, W, clay, curveAt, fade, gloss, metal, screenOf, shotAt } from "./studio";
import type { BrainPose, ToyLook, ToyPose } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { EyePerson } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { BX, Built, build, once } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Chair, CoatFront, CoatSkirt, Glasses, Meter, Table } from "./parts/things";
import { Cuff, Hand, POSES, aimHand, mixHex, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import RAW from "../data/tickle_self.json";

const OWN = INKY.teal, TOUCH = "#E5397F", FOAM = "#FFCC33", OTHER = "#8A6FC2", RED = "#D7263D", GOLD = "#D2A64C";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const FRIEND: ToyLook = { top: OTHER, hair: "#8A5A35", style: "bob", logo: false };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const q20 = (x: number) => Math.round(x * 20) / 20;
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));

const times = (S: Timeline) => ({
  friendW: S.at("hook", "Երբ"), laugh: S.at("hook", "ծիծաղից"), self: S.at("hook", "իսկ"), barely: S.at("hook", "հազիվ"), why: S.at("hook", "Ինչո՞ւ"),
  predict: S.beat("predict"), pred: S.at("predict", "կանխատեսումն"), when: S.at("predict", "Երբ"), order: S.at("predict", "հրաման", 0), copy: S.at("predict", "պատճենը"), teller: S.at("predict", "կանխատեսողի"), calc: S.at("predict", "հաշվում"), feel: S.at("predict", "զգալու"), touch: S.at("predict", "հպումը"), exact: S.at("predict", "ճիշտ"), expected: S.at("predict", "սպասվում"), brain: S.at("predict", "ուղեղն"), weaker: S.at("predict", "թուլացնում"),
  friend: S.beat("friend"), notYou: S.at("friend", "դու"), noPred: S.at("friend", "կանխատեսում"), none: S.at("friend", "չկա"), hit: S.at("friend", "Հպումը"), sudden: S.at("friend", "անսպասելի"), full: S.at("friend", "ամբողջ"), study: S.at("friend", "Մի"), outside: S.at("friend", "դրսից"), more: S.at("friend", "ավելի"), than: S.at("friend", "քան"), self2: S.at("friend", "ինքն"),
  robot: S.beat("robot"), robots: S.at("robot", "ռոբոտներով"), man: S.at("robot", "Մարդը"), handle: S.at("robot", "բռնակ"), second: S.at("robot", "իսկ"), sponge: S.at("robot", "սպունգով"), palm: S.at("robot", "ափը"), move: S.at("robot", "Շարժումը"), knew: S.at("robot", "կանխատեսում"), weak: S.at("robot", "թույլ"),
  delay: S.beat("delay"), late: S.at("delay", "ուշացում", 0), d100: S.at("delay", "100"), d200: S.at("delay", "200", 0), d300: S.at("delay", "300", 0), upTo: S.at("delay", "Մինչև"), bigger: S.at("delay", "մեծ"), tick: S.at("delay", "խուտուտ"), c200: S.at("delay", "200", 2), c300: S.at("delay", "300", 1), own: S.at("delay", "սեփական"), stranger: S.at("delay", "օտարի"), sixteen: S.at("delay", "Իսկ"), noticed: S.at("delay", "նկատել"), two: S.at("delay", "2-ը"),
  rotate: S.beat("rotate"), dirW: S.at("rotate", "ուղղության"), hand: S.at("rotate", "Մարդը"), askew: S.at("rotate", "թեք՝"), a30: S.at("rotate", "30"), a60: S.at("rotate", "60"), a90: S.at("rotate", "90"), more2: S.at("rotate", "Որքան"), tick2: S.at("rotate", "խուտուտ"), seer: S.at("rotate", "Կանխատեսողը"), any: S.at("rotate", "ամեն"), surprise: S.at("rotate", "անակնկալ"),
  fights: S.beat("fights"), fight: S.at("fights", "կռիվները"), pairs: S.at("fights", "Մի"), press: S.at("fights", "սեղմում", 0), task: S.at("fights", "խնդիրը"), same: S.at("fights", "ճիշտ"), but: S.at("fights", "Բայց"), turn: S.at("fights", "ամեն"), p38: S.at("fights", "38%"), yours: S.at("fights", "Քո"), seems: S.at("fights", "թույլ"), really: S.at("fights", "իրականում"), harder: S.at("fights", "ուժեղ"), both: S.at("fights", "երկուսն"), return: S.at("fights", "վերադարձնում"),
  take: S.beat("takeaway"), ahead: S.at("takeaway", "առաջ"), but2: S.at("takeaway", "Իսկ"), loves: S.at("takeaway", "սիրում"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ people
Object.assign(POSES, { // more shapes for the kit's hand: two of tickling fingers, two of a hand that walks on its fingers
  tickA: { curl: [0.3, 0.85, 0.3, 0.85], spread: 0.12, thumb: [0.85, 0.5, -0.3] },
  tickB: { curl: [0.85, 0.3, 0.85, 0.3], spread: 0.12, thumb: [0.75, 0.3, -0.45] },
  walkA: { curl: [-0.42, 0.42, 1.62, 1.6], spread: 0.0, thumb: [0.3, -0.5, -0.7] },
  walkB: { curl: [0.42, -0.42, 1.62, 1.6], spread: 0.0, thumb: [0.3, -0.5, -0.7] },
});
const wiggle = (t: number) => ((Math.floor(Math.max(0, t) * 7) % 2) ? "tickA" : "tickB");
// a point of the world in the frame of a person who stands at `at` with this yaw
const local = (at: V3, yaw: number, p: V3): V3 => { const x = p[0] - at[0], z = p[2] - at[2], c = Math.cos(yaw), s = Math.sin(yaw); return [c * x - s * z, p[1] - at[1], s * x + c * z]; };
const laughArc = () => once("tk-arc", () => new THREE.TorusGeometry(0.036, 0.0075, 10, 30, Math.PI * 0.86).rotateZ(Math.PI * 0.07));
const MOUTH: [number, number][] = [[-0.066, 0.016], [0, 0.004], [0.066, 0.016], [0.062, -0.02], [0.038, -0.055], [0, -0.068], [-0.038, -0.055], [-0.062, -0.02]];
// a real laugh: eyes squeezed to arches, a wide open mouth with teeth and tongue
const Laugh: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.083, 0.018, 0.206]} rotation={[0.05, s * 0.24, 0]} geometry={laughArc()} material={gloss("#2B2530")} />)}
    <group position={[0, -0.062, 0.176]} rotation={[0.3, 0, 0]} scale={[1, 0.55 + 0.45 * clamp01(k), 1]}>
      <Puff name="tk-mouth" pts={MOUTH} at={[0, 0, 0]} depth={0.012} bevel={0.008} mat={gloss("#7A2230")} shadow={false} />
      <RBox at={[0, 0.002, 0.026]} size={[0.094, 0.018, 0.008]} r={0.004} mat={gloss("#FFFFFF")} shadow={false} />
      <Ball at={[0, -0.046, 0.02]} r={[0.032, 0.016, 0.012]} mat={clay("#EF7F92")} shadow={false} />
    </group>
  </>
);
const BrainLaugh: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.108, 0.045, 0.285]} rotation={[0, s * 0.2, 0]} scale={1.25} geometry={laughArc()} material={gloss("#2B2530")} />)}
    <group position={[0, -0.028, 0.277]} rotation={[0.12, 0, 0]} scale={[1.35, 1.35 * (0.55 + 0.45 * clamp01(k)), 1.35]}>
      <Puff name="tk-mouth" pts={MOUTH} at={[0, 0, 0]} depth={0.012} bevel={0.008} mat={gloss("#7A2230")} shadow={false} />
      <RBox at={[0, 0.002, 0.026]} size={[0.094, 0.018, 0.008]} r={0.004} mat={gloss("#FFFFFF")} shadow={false} />
      <Ball at={[0, -0.046, 0.02]} r={[0.032, 0.016, 0.012]} mat={clay("#EF7F92")} shadow={false} />
    </group>
  </>
);
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: string; temp?: number };
const People: React.FC<{ at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; laugh?: number; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode }> = ({ look, pose, eyes = {}, hands = [], laugh = 0, onHead, children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0), ha = laugh > 0.4;
  return (
    <EyePerson look={look} pose={pose} {...p} eyes={ha ? { ...eyes, open: 0, lash: false, pitch: Math.PI } : eyes} onHead={<>{ha ? <Laugh k={laugh} /> : null}{onHead}</>}>
      {hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={(h.pose ?? "open") as HandPose} temp={h.temp ?? 0} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>)}
      {children}
    </EyePerson>
  );
};
// a big single forearm with its hand: the wrist at `at`, the fingers along dir, the back of the hand to `up`
const Fore: React.FC<{ at: V3; dir: V3; up: V3; pose: string; th?: number; s?: number; color: string; len?: number; temp?: number }> = ({ at, dir, up, pose, th = 1, s = 3, color, len = 0.4, temp = 0 }) => (
  <group position={at} quaternion={aimHand(dir, up)} scale={s}>
    <Hand at={[0, 0, 0]} q={new THREE.Quaternion()} th={th} pose={pose as HandPose} temp={temp} />
    <group position={[0, 0, -0.03]}><Cuff at={[0, 0, 0]} dir={[0, 0, 1]} color={color} /></group>
    <Seg a={[0, 0, -0.04]} b={[0, 0, -len]} r={0.045} r2={0.056} mat={clay(color, { rough: 0.8 })} />
  </group>
);

// ================================================================ the living room, cool and pale
const HOMEBG = "#D9E3EA";
const homeGeo = () => build("tk-home", () => {
  const o: Part[] = [{ g: BX(9, 5.4, 0.1), c: HOMEBG, at: [0, 2.7, -1.6] }, { g: BX(9, 0.14, 0.05, 0.01), c: "#FFFFFF", at: [0, 0.07, -1.53] }, { g: BX(9, 0.1, 16), c: "#E6D2B8", at: [0, -0.05, 6] }];
  for (let i = 0; i < 26; i++) o.push({ g: BX(0.05, 5.2, 0.006), c: "#CFDBE4", at: [-4 + 0.32 * i, 2.7, -1.547] });
  // a sofa and two pictures
  o.push({ g: BX(2.5, 0.36, 0.7, 0.09), c: "#9DB4C6", at: [0, 0.36, -1.1] }, { g: BX(2.5, 0.7, 0.24, 0.09), c: "#8FA8BC", at: [0, 0.72, -1.38] }, { g: BX(0.26, 0.6, 0.74, 0.09), c: "#8FA8BC", at: [-1.3, 0.42, -1.1] }, { g: BX(0.26, 0.6, 0.74, 0.09), c: "#8FA8BC", at: [1.3, 0.42, -1.1] });
  o.push({ g: BX(0.62, 0.5, 0.04, 0.01), c: "#FFFFFF", at: [-0.95, 1.86, -1.53] }, { g: BX(0.52, 0.4, 0.04), c: "#B9D7C6", at: [-0.95, 1.86, -1.525] }, { g: BX(0.44, 0.58, 0.04, 0.01), c: "#FFFFFF", at: [1.0, 1.9, -1.53] }, { g: BX(0.35, 0.49, 0.04), c: "#F0D9A8", at: [1.0, 1.9, -1.525] });
  return o;
});
const Home: React.FC = () => <Built g={homeGeo()} />;

// ================================================================ hook: the same person twice
const SELF: V3 = [-0.62, 0, 0], VICTIM: V3 = [0.42, 0, 0], TICK: V3 = [0.92, 0, -0.26], TYAW = -0.62;
const Bored: React.FC<{ t: number; look?: number; stop?: number; at?: V3 }> = ({ t, look = 0, stop = 0, at = SELF }) => {
  const j = (1 - stop) * 0.012 * Math.sin(t * 21), up: V3 = [-0.46, 1.6, 0.08];
  const pose: ToyPose = { side: 0.02, arms: [{ to: up, pole: [-1, -0.5, 0.1] }, { to: mix3([-0.13 + j, 1.13 + j, 0.21], [0.16, 1.2, 0.36], stop), pole: [0.7, -0.9, 0.3] }], head: { roll: -0.05, yaw: 0.06, pitch: 0.02 + 0.12 * stop }, face: { smile: -0.15, brow: -0.2 + 0.7 * stop, blush: 0.3 } };
  return <People at={at} look={HERO} pose={pose} eyes={{ open: lerp(0.52, 0.95, stop), yaw: lerp(0.35 * look, 0.1, stop), pitch: -0.36 }} hands={[{ i: 0, dir: [-0.1, 1, 0.1], up: [-0.4, 0, -1], pose: "flat" }, { i: 1, dir: stop > 0.5 ? [-0.2, 0.9, 0.2] : [-1, 0.22, -0.35], up: stop > 0.5 ? [0.1, 0.2, 1] : [0.2, 0.3, 1], pose: stop > 0.5 ? "open" : wiggle(t) }]} />;
};
const Tickled: React.FC<{ t: number; k?: number; at?: V3; fk?: number }> = ({ t, k = 1, at = VICTIM, fk = 1 }) => {
  const sh = k * Math.sin(t * 17), sw = k * Math.sin(t * 5.2), dx = at[0] - VICTIM[0], F: V3 = [TICK[0] + dx, 0, TICK[2]];
  const pose: ToyPose = { hip: -0.05 * k + 0.012 * sh, side: k * (0.2 + 0.07 * sw), lean: k * 0.1, twist: -0.12 * k + 0.05 * sw, feet: [{ p: [-0.12 - 0.05 * k, 0, 0.02] }, { p: [0.08, k * 0.05 * Math.max(0, sw), 0.02 + 0.04 * k] }],
    arms: k > 0.3 ? [{ to: [-0.24 + 0.02 * sh, 1.12 + 0.02 * sw, 0.27], pole: [-1, -0.5, -0.2] }, { to: [-0.02 + 0.02 * sh, 0.98, 0.27], pole: [1, -0.5, 0] }] : [{ swing: 0.03, bend: 0.25 }, { swing: 0.03, bend: 0.25 }], head: { roll: 0.16 * k + 0.05 * sh, pitch: -0.16 * k, yaw: -0.1 * k }, face: { smile: k > 0.3 ? 1 : 0.4, brow: 0.7 * k, blush: 0.35 + 0.65 * k, sweat: 0 } };
  const h1: V3 = [at[0] + 0.19 + 0.012 * sh, 1.17 + 0.03 * Math.sin(t * 6), 0.09], h2: V3 = [at[0] + 0.23, 0.97 + 0.03 * Math.sin(t * 6 + 1.6), 0.05], l1 = local(F, TYAW, h1), l2 = local(F, TYAW, h2);
  const fp: ToyPose = { lean: 0.16, arms: [{ to: l1, pole: [-0.8, -0.7, 0] }, { to: l2, pole: [0.8, -0.8, 0] }], head: { roll: -0.1, yaw: -0.05, pitch: 0.05 }, face: { smile: 1, brow: 0.6, blush: 0.6 } };
  return (
    <>
      <People at={at} look={HERO} pose={pose} laugh={k > 0.3 ? 0.72 + 0.28 * sh : 0} hands={[{ i: 0, dir: [0.35, 0.65, 0.7], up: [-0.9, 0.3, 0.2], pose: "open" }, { i: 1, dir: [-0.85, 0.15, 0.3], up: [0.1, 0.4, 0.9], pose: "open" }]} />
      {k > 0.3 ? [-1, 1].map((s) => [0, 1].map((i) => { const u = (((t * 1.5 + i * 0.5 + (s > 0 ? 0.25 : 0)) % 1) + 1) % 1; return <Ball key={`${s}${i}`} at={[at[0] - 0.12 + s * (0.2 + 0.13 * u), 1.62 + 0.1 * u - 0.2 * u * u, 0.18]} r={[0.012, 0.016, 0.012]} mat={fade("#6EC3F2", 1 - u, { rough: 0.1 })} shadow={false} />; })) : null}
      {fk > 0.02 ? <People at={[F[0], 0, F[2]]} yaw={TYAW} scale={Math.min(1, fk)} look={FRIEND} pose={fp} eyes={{ yaw: -0.3, pitch: -0.12 }} hands={[{ i: 0, dir: [-0.5, 0.05, 1], up: [0, 1, 0.1], pose: wiggle(t) }, { i: 1, dir: [-0.7, 0.1, 1], up: [0, 1, 0.1], pose: wiggle(t + 0.07) }]} /> : null}
    </>
  );
};
const Pair: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.01, 1.25, 0], h: 1.94, yaw: 0.06, pitch: 0.05 }, { at: 0.7, dur: 1.3, c: [-0.62, 1.38, 0.05], h: 1.2, yaw: -0.08 }, { at: T.friendW - 0.25, dur: 0.75, c: [0.5, 1.32, 0], h: 1.36, yaw: 0.1 }, { at: T.laugh, dur: 1.4, c: [0.46, 1.34, 0], h: 1.22, yaw: 0.02 }, { at: T.self - 0.1, dur: 0.75, c: [-0.62, 1.4, 0.05], h: 1.14, yaw: 0.08 }, { at: T.barely, dur: 1.2, c: [-0.62, 1.42, 0.05], h: 1.04, yaw: -0.02 }]);
  return (
    <>
      <Studio view={cam} at={[0.1, 1, 0]} area={2.2} floor={false} bg={HOMEBG}>
        <Home />
        <Bored t={t} look={t > T.self ? 0 : Math.sin(t * 1.3)} stop={smooth((t - T.barely - 0.35) / 0.35)} />
        <Tickled t={t} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.friendW + 0.15) * (1 - ramp(t, T.self - 0.25, 0.2))} size={54} bg="#D9CEF0">ընկերոջ ձեռքը</Tag>
      <Tag x={540} y={236} on={pop(t, T.self + 0.25) * (1 - ramp(t, T.why - 0.2, 0.15))} size={54} bg="#BDE6DF">քո ձեռքը</Tag>
      <Tag x={540} y={236} on={pop(t, T.why - 0.05)} size={70}>ինչո՞ւ</Tag>
    </>
  );
};

// ================================================================ the touch as a pink hand print, the prediction as its teal outline
const PRINT: [number, number][] = [[-0.11, -0.22], [0.1, -0.22], [0.15, -0.1], [0.25, 0.0], [0.28, 0.07], [0.22, 0.095], [0.145, 0.045], [0.14, 0.13], [0.155, 0.25], [0.11, 0.295], [0.068, 0.25], [0.058, 0.14], [0.048, 0.14], [0.05, 0.3], [0.0, 0.345], [-0.05, 0.3], [-0.044, 0.14], [-0.056, 0.14], [-0.075, 0.26], [-0.12, 0.285], [-0.155, 0.24], [-0.128, 0.11], [-0.14, 0.09], [-0.175, 0.16], [-0.22, 0.165], [-0.235, 0.115], [-0.18, 0.0], [-0.15, -0.12]];
const Print: React.FC<{ at: V3; s?: number; rot?: number; k?: number }> = ({ at, s = 1, rot = 0, k = 1 }) => s <= 0.02 || k <= 0.03 ? null : (
  <group position={at} rotation={[0, 0, rot]} scale={s}><Puff name="tk-print" pts={PRINT} at={[0, 0, -0.04]} depth={0.03} bevel={0.026} mat={k > 0.97 ? gloss(TOUCH, { emissive: TOUCH, glow: 0.3 }) : fade(TOUCH, k, { rough: 0.3, emissive: TOUCH, glow: 0.2 })} /></group>
);
const RIM: V3[] = [...PRINT, PRINT[0]].map(([x, y]) => [x * 1.13, (y - 0.04) * 1.11 + 0.04, 0]);
const Rim: React.FC<{ at: V3; s?: number; rot?: number; to?: number; bad?: number }> = ({ at, s = 1, rot = 0, to = 1, bad = 0 }) => s <= 0.02 ? null : (
  <group position={at} rotation={[0, 0, rot]} scale={s}><Tube name="tk-rim" pts={RIM} r={0.0165} to={to} mat={clay(OWN, { rough: 0.4, emissive: OWN, glow: q20(0.35 - 0.3 * bad) })} /></group>
);
const Note: React.FC<{ at: V3; s?: number; rot?: number; ghost?: boolean }> = ({ at, s = 1, rot = 0, ghost }) => s <= 0.02 ? null : ( // the order: a letter with a teal seal
  <group position={at} rotation={[0, 0, rot]} scale={s}>
    <RBox at={[0, 0, 0]} size={[0.3, 0.21, 0.03]} r={0.012} mat={ghost ? clay("#8FD9CD", { rough: 0.6 }) : gloss(OWN)} />
    <Seg a={[-0.135, 0.09, 0.018]} b={[0, -0.01, 0.018]} r={0.0105} mat={clay("#FFFFFF")} shadow={false} /><Seg a={[0.135, 0.09, 0.018]} b={[0, -0.01, 0.018]} r={0.0105} mat={clay("#FFFFFF")} shadow={false} />
    <Ball at={[0, -0.012, 0.022]} r={[0.036, 0.036, 0.014]} mat={clay("#FFFFFF")} shadow={false} />
  </group>
);

// ================================================================ the predictor: a small brain with a turban and a crystal ball
const Turban: React.FC<{ off?: number }> = ({ off = 0 }) => (
  <group position={[0, 0.36 + off, -0.0]} rotation={[-0.1, 0, 0.3 * Math.min(1, off * 3)]}>
    {[[0.235, 0.09, 0], [0.18, 0.085, 0.09], [0.1, 0.075, 0.165]].map(([R, r, y], i) => <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2 + 0.14 * (i % 2 ? 1 : -1), 0.12, 0]} material={clay(i === 1 ? "#F4FBF9" : OWN, { rough: 0.8 })} castShadow receiveShadow><torusGeometry args={[R, r, 18, 48]} /></mesh>)}
    <Ball at={[0, 0.2, 0]} r={0.08} mat={clay(OWN, { rough: 0.8 })} />
    <Ball at={[0, 0.06, 0.31]} r={[0.05, 0.06, 0.03]} mat={gloss(RED)} /><mesh position={[0, 0.06, 0.3]} material={metal(GOLD)}><torusGeometry args={[0.056, 0.012, 10, 32]} /></mesh>
    <Seg a={[0, 0.12, 0.29]} b={[0.03, 0.4, 0.22]} r={0.02} r2={0.008} mat={clay("#FFFFFF", { rough: 0.9 })} /><Ball at={[0.02, 0.33, 0.24]} r={[0.05, 0.12, 0.018]} rot={[0.2, 0, -0.1]} mat={clay("#FFFFFF", { rough: 0.9 })} />
  </group>
);
const Crystal: React.FC<{ at: V3; glow: number; s?: number; t: number; show?: number }> = ({ at, glow, s = 1, t, show = 0 }) => (
  <group position={at} scale={s}>
    <Lathe at={[0, 0, 0]} name="tk-stand" pts={[[0, 0], [0.17, 0], [0.17, 0.03], [0.09, 0.07], [0.1, 0.11], [0.15, 0.15], [0, 0.12]]} mat={metal(GOLD)} />
    <Ball at={[0, 0.31, 0]} r={0.2} mat={clay(glow > 0.3 ? "#A9EBDD" : "#D3DBE2", { opacity: 0.5, rough: 0.04, coat: 1, env: 1.6, emissive: OWN, glow: q20(glow * 0.35) })} />
    {show > 0.03 ? <group position={[0, 0.3, 0.02]} rotation={[0, 0.3 * Math.sin(t * 2), 0]}><Rim at={[0, 0, 0]} s={0.42 * show} /></group> : <Ball at={[0.03 * Math.sin(t * 2), 0.29, 0]} r={[0.09, 0.07, 0.07]} mat={clay("#FFFFFF", { opacity: 0.4 })} shadow={false} />}
  </group>
);
// tickle-o-meter: pink, a flat face below, a laughing one on top
const Giggle: React.FC<{ at: V3; k: number; s?: number; t: number }> = ({ at, k, s = 1, t }) => (
  <group position={at} scale={s}>
    <Meter at={[0, 0, 0]} k={Math.round(clamp01(k) * 60) / 60} color={TOUCH} h={1.15} />
    <MiniHead at={[0, 1.34, 0.02]} r={0.17} mood="happy" hair="#8A5A35" tip={k > 0.7 ? 0.1 * Math.sin(t * 17) : 0} />
    <MiniHead at={[0, 0.13, 0.2]} r={0.11} mood="ok" />
  </group>
);

// ================================================================ the doll's house: the mind upstairs, the hands downstairs
// upstairs is a head (skin walls, curls for a roof, two ears), downstairs a teal shirt
const houseGeo = () => build("tk-house", () => {
  const skin = "#F2BE98", o: Part[] = [{ g: BX(2.86, 1.66, 0.06), c: "#CDE3E6", at: [0, 0.83, -0.5] }, { g: BX(2.86, 1.2, 0.06), c: "#BFD3E4", at: [0, -0.68, -0.5] }], sp = once("tk-sp", () => new THREE.SphereGeometry(1, 30, 22));
  o.push({ g: BX(2.98, 0.1, 1.0, 0.03), c: skin, at: [0, -0.05, 0] }, { g: BX(2.98, 0.1, 1.0, 0.03), c: "#17877A", at: [0, -1.3, 0] });
  for (const q of [-1, 1]) {
    o.push({ g: BX(0.1, 1.26, 0.98, 0.03), c: skin, at: [q * 1.45, 0.6, 0] }, { g: BX(0.1, 1.25, 0.98, 0.03), c: "#1E9C8C", at: [q * 1.45, -0.7, 0] });
    o.push({ g: sp, c: skin, at: [q * 1.54, 0.62, 0.14], s: [0.13, 0.22, 0.12] }, { g: sp, c: "#DE9A78", at: [q * 1.57, 0.62, 0.21], s: [0.075, 0.14, 0.07] });
  }
  for (let i = 0; i < 9; i++) o.push({ g: BX(0.03, 1.6, 0.01), c: "#BDD8DC", at: [-1.28 + 0.32 * i, 0.8, -0.465] });
  o.push({ g: BX(1.9, 0.02, 0.62, 0.008), c: "#F7F1E8", at: [0.1, 0.008, 0.02] });
  Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6, x = 1.46 * u, y = 1.66 - 0.36 * Math.pow(Math.abs(u), 3.2), q = 0.02 * (i % 3); o.push({ g: sp, c: i % 2 ? "#54402F" : "#4A3428", at: [x, y - 0.06 + q, 0.34], s: [0.165, 0.165, 0.165] }, { g: sp, c: i % 2 ? "#4A3428" : "#54402F", at: [x * 0.95 + 0.06, y + 0.07 - q, 0.06], s: [0.2, 0.2, 0.2] }, { g: sp, c: "#4A3428", at: [x * 0.93, y + 0.06, -0.24], s: [0.24, 0.24, 0.24] }); });
  return o;
});
const BR: V3 = [-0.56, 0, -0.02], SEER: V3 = [0.98, 0, -0.1], CB: V3 = [0.58, 0.0, 0.28], FR: V3 = [0.16, 0.76, 0.36];
const PALM: V3 = [-0.72, -0.95, 0.2];
type HouseP = { t: number; brain: BrainPose; seer: BrainPose; own: boolean; tickle: number; glow: number; show: number; gauge: number; turban?: number; laugh?: number; children?: React.ReactNode };
const House: React.FC<HouseP> = ({ t, brain, seer, own, tickle, glow, show, gauge, turban = 0, laugh = 0, children }) => {
  const m = tickle * 0.075 * Math.sin(t * 6.3), col = own ? OWN : OTHER;
  return (
    <group>
      <Built g={houseGeo()} />
      <BrainToy at={BR} scale={0.92} yaw={0.18} pose={brain}>{laugh > 0.3 ? <BrainLaugh k={laugh} /> : null}</BrainToy>
      <BrainToy at={SEER} scale={0.68} yaw={-0.35} pose={seer}><Turban off={turban} /></BrainToy>
      <Crystal at={CB} glow={glow} s={0.88} t={t} show={show} />
      {/* downstairs: an open palm, and the hand that tickles it */}
      <Fore at={PALM} dir={[1, 0.02, 0.12]} up={[0, -1, 0.25]} pose="flat" th={-1} s={3.1} color={OWN} len={0.25} />
      <Fore at={[0.02 + m, -0.62 - 0.02 * tickle * Math.sin(t * 12), 0.24]} dir={[-1, -0.36, 0.05]} up={[-0.35, 1, 0.3]} pose={tickle > 0.3 ? wiggle(t) : "open"} th={own ? 1 : -1} s={3.1} color={col} len={0.5} />
      <Giggle at={[-1.2, 0.02, 0.26]} k={gauge} s={0.72} t={t} />
      {children}
    </group>
  );
};
const HBG = "#FFF7EE";
const Predict: React.FC<ShotP> = ({ t, T }) => {
  const ord = clamp01((t - T.order - 0.05) / 0.85), cp = clamp01((t - T.copy + 0.15) / 1.0), tk = smooth((t - T.order - 0.75) / 0.3), calc = smooth((t - T.calc + 0.1) / 0.6), rim = smooth((t - T.feel + 0.35) / 0.6), up = smooth((t - T.touch + 0.1) / (T.exact + 0.45 - T.touch)), fit = pop(t, T.exact + 0.45), weak = smooth((t - T.weaker + 0.05) / 0.6);
  const P0: V3 = [-0.06, 0.72, 0.45], down = curveAt([P0, [0.12, 0.55, 0.66], [0.26, 0.0, 0.7], [0.32, -0.42, 0.55]], smooth(ord)), over = curveAt([P0, [0.16, 1.08, 0.5], [0.44, 1.1, 0.45], [CB[0], 0.42, CB[2] + 0.12]], smooth(cp)), touch = curveAt([[-0.42, -0.72, 0.42], [-0.4, -0.2, 0.68], [-0.2, 0.35, 0.6], FR], up);
  const cam = shotAt(t, [{ at: 0, c: [0.0, 0.66, 0], h: 2.5, yaw: 0.2, pitch: 0.05 }, { at: T.predict.start, dur: 1.9, c: [0.0, 0.18, 0], h: 3.05, yaw: -0.05 }, { at: T.copy - 0.2, dur: 1.5, c: [0.28, 0.6, 0.1], h: 2.3, yaw: 0.08 }, { at: T.touch - 0.35, dur: 1.0, c: [0.0, 0.2, 0], h: 3.0, yaw: -0.06 }, { at: T.brain - 0.3, dur: 1.6, c: [-0.1, 0.42, 0.1], h: 2.5, yaw: 0.05 }]);
  const intro = t < T.when - 0.1, rs = 0.92 * rim, size = lerp(lerp(0.9, 1, up), 0.34, weak);
  const lab = (a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.2)), dn = screenOf([down.x, down.y, down.z], cam), ov = screenOf([over.x, over.y, over.z], cam), se = screenOf([SEER[0] - 0.02, 1.02, 0.1], cam);
  return (
    <>
      <Studio view={cam} at={[0, 0.1, 0]} area={2.3} bg={HBG} floorY={-1.36}>
        <House t={t} own tickle={tk * (1 - weak * 0.3)} glow={Math.max(intro ? 0.4 + 0.4 * Math.sin(t * 5) : 0, calc)} show={calc * (1 - rim)} gauge={0.42 * tk * (t < T.touch ? 0.0 : 1) * lerp(0, 1, up) * lerp(1, 0.22, weak)}
          brain={{ hop: 0.03 * bump(t, T.order, 0.4), arms: weak > 0.05 ? [[-0.5, -0.05, 0.2], [0.56, lerp(0.32, -0.12, weak), 0.32]] : ord > 0 && ord < 1 ? [[-0.5, -0.05, 0.2], [0.56, 0.22, 0.25]] : [[-0.5, -0.08, 0.15], [0.48, 0.02, 0.22]], face: { smile: weak > 0.5 ? 0.9 : 0.6, open: bump(t, T.order - 0.05, 0.7) * 0.5, look: up > 0 ? [0.9, 0.3] : ord > 0 && ord < 1 ? [0.8, -0.7] : [0.6, 0], brow: 0.4, eyes: weak > 0.5 ? 0.45 : 1 } }}
          seer={{ hop: 0.03 * bump(t, T.teller, 0.4) + 0.02 * clamp01(fit) * Math.abs(Math.sin(t * 6)) * (1 - weak), arms: calc > 0.05 && rim < 0.5 ? [[-0.5, -0.02 + 0.08 * Math.sin(t * 6), 0.35], [0.1, -0.02 - 0.08 * Math.sin(t * 6), 0.42]] : rim > 0.4 ? [[-0.56, 0.28, 0.25], [0.45, 0.0, 0.2]] : [[-0.45, 0.02, 0.28], [0.42, 0.02, 0.28]], face: { smile: fit > 0.5 ? 1 : 0.5, eyes: calc > 0.2 && rim < 0.3 ? 0.45 : 1, look: [-0.9, calc > 0.1 && rim < 0.5 ? -0.9 : 0.2], brow: 0.6 } }}>
          {ord > 0 && ord < 1 ? <Note at={[down.x, down.y, down.z]} s={1.05 * clamp01(ord * 8)} rot={0.3 * Math.sin(t * 9)} /> : null}
          {cp > 0 && cp < 1 ? <Note ghost at={[over.x, over.y, over.z]} s={1.05 * clamp01(cp * 8) * lerp(1, 0.35, clamp01(cp * 4 - 3))} rot={-0.3 * Math.sin(t * 9)} /> : null}
          <Rim at={mix3([CB[0], 0.28, CB[2]], FR, rim)} s={rs * lerp(1, 0.4, weak)} />
          {up > 0.02 ? <Print at={[touch.x, touch.y, touch.z]} s={0.92 * size * clamp01(up * 6)} k={lerp(1, 0.55, weak)} rot={0.25 * Math.sin(t * 7) * (1 - up)} /> : null}
        </House>
      </Studio>
      <Tag x={540} y={236} on={lab(T.pred - 0.1, T.when - 0.25)} size={58} bg="#BDE6DF">կանխատեսում</Tag>
      {ord > 0 && ord < 1 ? <Tag x={dn.x + 190} y={dn.y + 6} on={pop(t, T.order + 0.05)} size={44}>հրաման</Tag> : null}
      {cp > 0 && cp < 1 ? <Tag x={ov.x - 60} y={ov.y - 96} on={pop(t, T.copy - 0.1) * clamp01((0.8 - cp) * 8)} size={44} bg="#BDE6DF">պատճեն</Tag> : null}
      <Tag x={Math.min(790, se.x)} y={Math.max(300, se.y - 110)} on={lab(T.teller - 0.05, T.feel - 0.3)} size={46} bg="#BDE6DF">կանխատեսող</Tag>
      <Tag x={540} y={236} on={lab(T.exact + 0.45, T.brain + 0.2)} size={54} bg="#B9E8C6">համընկավ</Tag>
      <Tag x={540} y={236} on={pop(t, T.weaker - 0.1)} size={54} bg="#F9C6DA">թուլացնում է</Tag>
    </>
  );
};
const NoPred: React.FC<ShotP> = ({ t, T }) => {
  const no = smooth((t - T.noPred + 0.1) / 0.4), tk = smooth((t - T.hit + 0.3) / 0.25), up = Math.pow(clamp01((t - T.sudden + 0.15) / 0.55), 1.6), big = pop(t, T.full - 0.1), hit = up >= 1 ? 1 : 0, sh = hit * Math.sin(t * 24);
  const cam = shotAt(t, [{ at: 0, c: [0.0, 0.2, 0], h: 3.1, yaw: 0.14, pitch: 0.05 }, { at: T.friend.start, dur: 2.2, c: [0.05, 0.0, 0], h: 2.8, yaw: 0.0 }, { at: T.noPred - 0.3, dur: 0.9, c: [0.34, 0.6, 0.1], h: 2.2, yaw: -0.1 }, { at: T.hit - 0.25, dur: 0.8, c: [0, 0.2, 0], h: 3.0, yaw: 0.05 }, { at: T.full - 0.3, dur: 1.2, c: [-0.12, 0.56, 0.1], h: 2.45, yaw: -0.04 }]);
  const to: V3 = [0.12, 0.78, 0.5], p = curveAt([[-0.42, -0.72, 0.42], [-0.35, -0.1, 0.75], to], up);
  return (
    <>
      <Studio view={cam} at={[0, 0.1, 0]} area={2.3} bg={HBG} floorY={-1.36}>
        <House t={t} own={false} laugh={hit * (0.75 + 0.25 * sh)} tickle={tk} glow={0} show={0} gauge={lerp(0, 0.98, hit * clamp01((t - T.sudden - 0.3) / 0.35)) + 0.015 * sh}
          brain={{ hop: hit * 0.06 * Math.abs(Math.sin(t * 9)), roll: 0.1 * sh, arms: hit ? [[-0.6, 0.3 + 0.05 * sh, 0.1], [0.55, 0.3 - 0.05 * sh, 0.1]] : [[-0.5, -0.08, 0.15], [0.48, -0.08, 0.15]], face: { smile: hit ? 1 : 0.3, eyes: hit ? 0 : 1, look: hit ? [0, 0] : [0.4, t < T.noPred ? -1 : 0.1], brow: hit ? 1 : 0.2 } }}
          seer={{ arms: no > 0.3 ? [[-0.62, 0.2, 0.2], [0.62, 0.2, 0.2]] : [[-0.45, 0.02, 0.28], [0.42, 0.02, 0.28]], hop: hit * 0.05 * bump(t, T.sudden + 0.4, 0.4), face: { smile: no > 0.3 ? -0.6 : 0.2, worry: no, look: [-0.7, hit ? 0.3 : -0.8], brow: 0.5, open: hit ? 0.4 : 0 } }}>
          {up > 0.01 ? <Print at={[p.x + 0.01 * sh, p.y, p.z]} s={(0.9 + 0.62 * clamp01(big)) * clamp01(up * 5)} rot={-0.12 + 0.05 * sh} /> : null}
          {hit ? Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2, r = 0.62 + 0.06 * Math.sin(t * 14 + i); return Math.cos(a) < -0.2 && Math.abs(Math.sin(a)) < 0.9 ? null : <Seg key={i} a={[to[0] + r * Math.cos(a), to[1] + r * Math.sin(a) * 0.9, 0.42]} b={[to[0] + (r + 0.12) * Math.cos(a), to[1] + (r + 0.12) * Math.sin(a) * 0.9, 0.42]} r={0.018} mat={clay(TOUCH, { emissive: TOUCH, glow: 0.5 })} shadow={false} />; }) : null}
        </House>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.friend.start + 0.1) * (1 - ramp(t, T.noPred - 0.25, 0.2))} size={54} bg="#D9CEF0">ընկերոջ ձեռքը</Tag>
      <Tag x={540} y={236} on={pop(t, T.none - 0.35) * (1 - ramp(t, T.hit - 0.2, 0.2))} size={54}>կանխատեսում չկա</Tag>
      <Tag x={540} y={236} on={pop(t, T.full)} size={60} bg="#F9C6DA">ամբողջ ուժով</Tag>
    </>
  );
};

// ================================================================ the scanner and its two pictures
const LABBG = "#DCE8EA";
const labGeo = () => build("tk-lab", () => {
  const o: Part[] = [{ g: BX(9, 5, 0.1), c: LABBG, at: [0, 2.5, -1.5] }, { g: BX(9, 0.1, 16), c: "#C3CFD6", at: [0, -0.05, 6] }, { g: BX(9, 0.06, 0.04), c: "#A9C6C8", at: [0, 1.05, -1.44] }];
  for (let i = 0; i < 12; i++) o.push({ g: BX(0.012, 5, 0.01), c: "#C9D8DB", at: [-3.9 + 0.7 * i, 2.5, -1.445] });
  for (let i = 0; i < 9; i++) o.push({ g: BX(9, 0.004, 0.01), c: "#B4C2CA", at: [0, 0.001, -1.2 + 0.5 * i] });
  o.push({ g: BX(1.1, 0.04, 0.3, 0.01), c: "#FFFFFF", at: [1.15, 1.85, -1.34] }, { g: BX(1.1, 0.04, 0.3, 0.01), c: "#FFFFFF", at: [-1.25, 1.85, -1.34] });
  [[-1.6, 0.1, 0.22, "#8FD3F7"], [-1.38, 0.075, 0.16, "#F9C6DA"], [-1.14, 0.09, 0.26, "#B9E8C6"], [-0.9, 0.07, 0.14, "#FFE08A"], [0.86, 0.09, 0.2, "#D9CEF0"], [1.1, 0.08, 0.26, "#8FD3F7"], [1.4, 0.1, 0.16, "#FFD9A8"]].forEach(([x, w, h, c]) => o.push({ g: BX(w as number, h as number, 0.1, 0.02), c: c as string, at: [x as number, 1.87 + (h as number) / 2, -1.34] }));
  return o;
});
const LIE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0).multiplyScalar(-1), new THREE.Vector3(0, 1, 0)).multiply(new THREE.Matrix4().makeRotationZ(0)));
const Scanner: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.02, 0], h: 2.7, yaw: -0.4, pitch: 0.12 }, { at: T.study - 0.2, dur: 3.4, c: [0.0, 1.0, 0], h: 2.3, yaw: -0.1, pitch: 0.16 }]);
  const j = 0.03 * Math.sin(t * 6), D: V3 = [-0.42, 0, -0.5], hold: V3 = [-0.3 + j, 1.12, -0.06], l = local(D, 0.2, hold);
  const pose: ToyPose = { lean: 0.22, arms: [{ to: [-0.24, 0.95, 0.26], pole: [-1, -0.5, 0] }, { to: l, pole: [0.8, -0.7, 0] }], head: { pitch: 0.2 }, face: { smile: 0.6, look: [0, -0.7] } }, w = wrists(pose, D, 0.2)[1];
  const lie: ToyPose = { feet: [{ p: [-0.1, 0.02, 0.0] }, { p: [0.1, 0.02, 0.0] }], arms: [{ swing: 0.05, bend: 0.1 }, { to: [0.3, 0.84, 0.02], pole: [1, 0, -0.4] }], face: { smile: 0.5, eyes: 1 } };
  return (
    <Studio view={cam} at={[0, 0.8, 0]} area={2.4} floor={false} bg={LABBG}>
      <Built g={labGeo()} />
      {/* the ring */}
      <group position={[0.86, 1.02, -0.05]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh material={gloss("#FFFFFF")} castShadow receiveShadow geometry={once("tk-mri", () => { const p = [[0.4, -0.3], [0.44, -0.36], [0.6, -0.38], [0.8, -0.36], [0.86, -0.28], [0.86, 0.28], [0.8, 0.36], [0.6, 0.38], [0.44, 0.36], [0.4, 0.3], [0.4, -0.3]].map(([x, y]) => new THREE.Vector2(x, y)); return new THREE.LatheGeometry(p, 64); })} />
        <mesh position={[0, -0.37, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay(OWN, { emissive: OWN, glow: 0.4 + 0.3 * Math.round(Math.sin(t * 6) * 5) / 5 })}><torusGeometry args={[0.5, 0.018, 12, 64]} /></mesh>
      </group>
      <RBox at={[0.86, 0.25, -0.05]} size={[0.62, 0.5, 1.2]} r={0.08} mat={gloss("#EDF2F5")} />
      {/* the table with the person */}
      <RBox at={[-0.3, 0.74, 0.0]} size={[2.3, 0.08, 0.56]} r={0.035} mat={clay("#FFFFFF")} /><RBox at={[-0.6, 0.35, 0]} size={[0.5, 0.7, 0.36]} r={0.05} mat={clay("#C9D3DE")} />
      <group position={[-0.95, 0.9, 0.0]} quaternion={LIE}><Toy look={HERO} pose={lie} /></group>
      <Fore at={[-0.12, 0.9, 0.3]} dir={[-1, 0, 0.1]} up={[0, -1, 0]} pose="flat" th={1} s={1.05} color={OWN} len={0.08} />
      <Toy at={D} yaw={0.2} look={{ top: "#FFFFFF", hair: "#6B3A2E", style: "bun", logo: false }} pose={pose} onHead={<Glasses />} onTorso={<CoatFront shirt={OTHER} />}><CoatSkirt /></Toy>
      <Hand at={w.c} q={aimHand([0.1, -0.35, 1], [0, 1, 0.3])} th={-1} pose="fist" /><Cuff at={w.e} dir={w.d} color="#FFFFFF" />
      <Seg a={[w.c[0], w.c[1] - 0.01, w.c[2] + 0.05]} b={[-0.27 + j, 0.98, 0.27]} r={0.012} mat={metal()} /><Seg a={[-0.27 + j, 0.985, 0.27]} b={[-0.27 + j, 0.945, 0.28]} r={0.032} mat={clay(FOAM, { rough: 1 })} />
    </Studio>
  );
};
const SLICE: [number, number][] = [[-0.86, 0.12], [-0.94, 0.42], [-0.8, 0.74], [-0.46, 0.95], [-0.05, 1.02], [0.36, 0.93], [0.68, 0.68], [0.82, 0.36], [0.74, 0.1], [0.46, 0.04], [0.26, -0.12], [0.0, -0.08], [-0.24, 0.0], [-0.56, 0.02]];
const FOLDS: V3[][] = [[[-0.72, 0.2, 0], [-0.78, 0.44, 0], [-0.58, 0.54, 0], [-0.5, 0.36, 0]], [[-0.62, 0.74, 0], [-0.42, 0.7, 0], [-0.4, 0.86, 0]], [[0.3, 0.84, 0], [0.32, 0.64, 0], [0.5, 0.6, 0]], [[0.66, 0.46, 0], [0.5, 0.36, 0], [0.62, 0.2, 0]], [[0.36, 0.44, 0], [0.24, 0.28, 0], [0.4, 0.14, 0]], [[-0.34, 0.16, 0], [-0.26, 0.34, 0], [-0.12, 0.2, 0]]];
const STRIP: V3[] = [[-0.12, 0.96, 0.06], [-0.06, 0.78, 0.075], [-0.12, 0.6, 0.075], [-0.04, 0.42, 0.075]];
const ScanPic: React.FC<{ glow: number; on: number }> = ({ glow, on }) => { const g = q20(glow * on); return (
  <group>
    <RBox at={[0.0, 0.42, -0.12]} size={[2.3, 1.86, 0.14]} r={0.08} mat={gloss("#3B4152")} /><RBox at={[0.0, 0.42, -0.06]} size={[2.12, 1.68, 0.06]} r={0.03} mat={clay("#1F2430", { rough: 0.4 })} />
    <Puff name="tk-cereb" pts={[[-0.8, 0.0], [-0.84, -0.18], [-0.64, -0.32], [-0.4, -0.26], [-0.34, -0.06], [-0.5, 0.02]]} at={[0, 0, -0.03]} depth={0.02} bevel={0.04} mat={clay("#8793A6", { rough: 0.7 })} />
    <Puff name="tk-stem" pts={[[-0.28, 0.02], [-0.06, 0.0], [-0.1, -0.26], [-0.14, -0.4], [-0.28, -0.4], [-0.28, -0.2]]} at={[0, 0, -0.035]} depth={0.02} bevel={0.035} mat={clay("#7C889B", { rough: 0.7 })} />
    <Puff name="tk-slice" pts={SLICE} at={[0, 0, -0.03]} depth={0.03} bevel={0.05} mat={clay("#A9B4C4", { rough: 0.7 })} />
    {FOLDS.map((p, i) => <Tube key={i} name={`tk-fold${i}`} pts={p.map(([x, y]) => [x, y, 0.082] as V3)} r={0.014} mat={clay("#77839A", { rough: 0.8 })} shadow={false} />)}
    <Tube name="tk-strip" pts={STRIP} r={0.062} mat={clay(mixHex("#93A0B3", TOUCH, clamp01(g * 1.15)), { emissive: TOUCH, glow: g > 0.5 ? g * 1.1 : g * 0.3, rough: 0.5 })} shadow={false} />
    {g > 0.45 ? <><Ball at={[-0.09, 0.64, 0.07]} r={[0.32, 0.36, 0.03]} mat={clay(TOUCH, { opacity: 0.25, emissive: TOUCH, glow: 0.8 })} shadow={false} /><Ball at={[-0.09, 0.66, 0.08]} r={[0.2, 0.3, 0.04]} mat={clay("#FF8FBC", { opacity: 0.4, emissive: TOUCH, glow: 1 })} shadow={false} /></> : null}
  </group>
); };
const Scans: React.FC<ShotP> = ({ t, T }) => {
  const a = pop(t, T.outside - 0.15), b = pop(t, T.than - 0.05), ga = clamp01((t - T.outside - 0.3) / 0.5) * (0.9 + 0.1 * Math.sin(t * 7)), gb = clamp01((t - T.than - 0.4) / 0.5) * 0.24, X = 0.68;
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.12, 0], h: 2.4, yaw: 0.16, pitch: 0.06 }, { at: T.outside - 0.2, dur: 3.2, c: [-0.12, 1.1, 0], h: 2.6, yaw: 0.02 }, { at: T.than - 0.3, dur: 2.6, c: [0.0, 1.1, 0], h: 2.72, yaw: -0.07 }]);
  const hands = (x: number, own: boolean, k: number) => k <= 0.02 ? null : <group position={[x, 0.56, 0.35]} scale={k}><Fore at={[-0.38, -0.12, 0]} dir={[1, 0.02, 0.1]} up={[0, -1, 0.3]} pose="flat" th={-1} s={1.75} color={OWN} len={0.12} /><Fore at={[0.12 + 0.04 * Math.sin(t * 6.3), 0.08, 0.02]} dir={[-1, -0.45, 0.05]} up={[-0.35, 1, 0.3]} pose={wiggle(t)} th={own ? 1 : -1} s={1.75} color={own ? OWN : OTHER} len={0.16} /></group>;
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2} floor={false} bg={LABBG}>
        <Built g={labGeo()} />
        <RBox at={[0, 0.3, 0.1]} size={[2.7, 0.06, 0.9]} r={0.025} mat={clay("#FFFFFF")} />{[-1.2, 1.2].map((x) => <RBox key={x} at={[x, 0.14, 0.1]} size={[0.08, 0.28, 0.6]} r={0.02} mat={clay("#B9C6CE")} />)}
        <group position={[-X, 1.22, 0]} scale={0.56 * a}><ScanPic glow={0.95} on={ga} /></group>
        <group position={[X, 1.22, 0]} scale={0.56 * b}><ScanPic glow={1} on={gb} /></group>
        {hands(-X, false, a)}{hands(X, true, b)}
      </Studio>
      <Tag p={[-X, 2.12, 0]} view={cam} on={a} size={52} bg="#D9CEF0">դրսից</Tag>
      <Tag p={[X, 2.12, 0]} view={cam} on={b} size={52} bg="#BDE6DF">ինքը</Tag>
      <Tag x={842} y={1082} on={a} size={30}>սխեմա</Tag>
    </>
  );
};

// ================================================================ the two robots
const HZ = 1.0; // slower than the study's 2 Hz, so that a late sponge can be seen
const TY = 0.74, HP: V3 = [0.4, TY + 0.075, 0.2], PP: V3 = [-0.4, TY + 0.06, 0.12], AMP = 0.075;
const Bot: React.FC<{ at: V3; yaw?: number; color: string; eye: string; happy?: number; look?: number; t: number; nod?: number }> = ({ at, yaw = 0, color, eye, happy = 1, look = 0, t, nod = 0 }) => (
  <group position={at} rotation={[0, yaw, 0]}>
    <RBox at={[0, 0.05, 0]} size={[0.3, 0.1, 0.24]} r={0.03} mat={metal("#AEB7C2")} />
    <RBox at={[0, 0.2, 0]} size={[0.22, 0.24, 0.18]} r={0.05} mat={gloss(color)} /><Ball at={[0, 0.2, 0.095]} r={[0.03, 0.03, 0.012]} mat={clay(eye, { emissive: eye, glow: 0.6 + 0.4 * Math.round(Math.sin(t * 5) * 4) / 4 })} shadow={false} />
    <group position={[0, 0.44 + 0.012 * Math.sin(t * 6), 0]} rotation={[0.1 * nod, look, 0.06 * Math.sin(t * 3)]}>
      <RBox at={[0, 0, 0]} size={[0.3, 0.22, 0.22]} r={0.065} mat={gloss(color)} /><RBox at={[0, 0, 0.1]} size={[0.23, 0.15, 0.04]} r={0.018} mat={gloss("#23283A")} />
      {[-1, 1].map((s) => <Ball key={s} at={[s * 0.055, 0.02, 0.122]} r={[0.02, 0.026, 0.008]} mat={clay(eye, { emissive: eye, glow: 1 })} shadow={false} />)}
      <mesh position={[0, -0.022, 0.122]} rotation={[0, 0, Math.PI + 0.35]} material={clay(eye, { emissive: eye, glow: 1 })}><torusGeometry args={[0.03 * happy, 0.006, 8, 24, Math.PI - 0.7]} /></mesh>
      <Seg a={[0, 0.11, 0]} b={[0, 0.19, 0]} r={0.009} mat={metal()} /><Ball at={[0, 0.205, 0]} r={0.026} mat={clay(eye, { emissive: eye, glow: 0.7 })} />
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.16, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={metal()}><cylinderGeometry args={[0.04, 0.04, 0.03, 24]} /></mesh>)}
    </group>
  </group>
);
const Limb: React.FC<{ a: V3; b: V3; up?: number }> = ({ a, b, up = 0.2 }) => { const m: V3 = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + up, (a[2] + b[2]) / 2]; return <><Seg a={a} b={m} r={0.026} mat={metal("#C2CAD3")} /><Seg a={m} b={b} r={0.022} mat={metal("#C2CAD3")} /><Ball at={m} r={0.038} mat={gloss("#23283A")} /><Ball at={a} r={0.036} mat={gloss("#23283A")} /></>; };
const CABLE: V3[] = [[0.86, TY + 0.05, 0.3], [0.7, TY + 0.014, 0.52], [0.35, TY + 0.014, 0.6], [0, TY + 0.014, 0.6], [-0.35, TY + 0.014, 0.6], [-0.7, TY + 0.014, 0.52], [-0.86, TY + 0.05, 0.3]];
const Snail: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => (
  <group position={at} scale={[-s, s, s]}>
    <Seg a={[-0.13, 0.02, 0]} b={[0.1 + 0.01 * Math.sin(t * 3), 0.022, 0]} r={0.026} mat={clay("#E9B98C")} /><Seg a={[0.1 + 0.01 * Math.sin(t * 3), 0.025, 0]} b={[0.145, 0.1, 0]} r={0.027} mat={clay("#E9B98C")} />
    {[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[0.15, 0.11, q * 0.012]} b={[0.175, 0.17, q * 0.03]} r={0.006} mat={clay("#E9B98C")} /><Ball at={[0.175, 0.176, q * 0.03]} r={0.014} mat={gloss("#17141C")} /></React.Fragment>)}
    <Ball at={[-0.02, 0.115, 0]} r={[0.095, 0.095, 0.055]} mat={gloss("#C9765A")} />
    <Tube name="tk-spiral" pts={Array.from({ length: 22 }, (_, i) => { const a = i * 0.55, r = 0.008 + 0.0037 * i; return [-0.02 + r * Math.cos(a), 0.115 + r * Math.sin(a), 0.052 - 0.0008 * i] as V3; })} r={0.009} mat={clay("#8A4B2A")} />
  </group>
);
// the pair of robots on a table: `lag` seconds and `rot` radians between the handle and the sponge
type RigP = { t: number; lag?: number; rot?: number; box?: number; ghost?: number; tracks?: number; k?: number; laugh?: number; bots?: number; go?: number; person?: boolean };
const wave = (t: number) => Math.sin(t * Math.PI * 2 * HZ);
const Rig: React.FC<RigP> = ({ t, lag = 0, rot = 0, box = 0, ghost = 0, tracks = 0, k = 0, laugh = 0, bots = 1, go = 1, person = true }) => {
  const h = AMP * go * wave(t), s = AMP * go * wave(t - lag), sp: V3 = [PP[0] + s * Math.cos(rot), TY + 0.128, PP[2] + 0.105 - s * Math.sin(rot)], gh: V3 = [PP[0] + h, TY + 0.128, PP[2] + 0.105], C: V3 = [0, 0, -0.27], j = laugh > 0.3 ? 0.012 * Math.sin(t * 17) : 0;
  const pose: ToyPose = { hip: -0.335 + j, lean: 0.12, side: 0.05 * laugh * Math.sin(t * 6), feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [PP[0] + 0.0, PP[1], PP[2] - C[2] - 0.02], pole: [-1, -0.3, -0.4] }, { to: [HP[0] + h, HP[1] + 0.035, HP[2] - C[2] - 0.045], pole: [1, -0.3, -0.4] }], head: { pitch: 0.12 - 0.15 * laugh, roll: 0.05 * laugh * Math.sin(t * 8), yaw: laugh > 0.3 ? 0 : -0.12 * Math.sin(t * 0.9) }, face: { smile: 0.4 + 0.6 * k, brow: 0.7 + 0.4 * k, blush: 0.4 + 0.6 * k } };
  const w = wrists(pose, C, 0), pulse = (n: number) => { const u = (((t * 0.55 + n / 4) % 1) + 1) % 1; return curveAt(CABLE, u); };
  const foam = (p: V3, m: THREE.Material, m2: THREE.Material) => <><Seg a={[p[0], p[1] + 0.075, p[2]]} b={[p[0], p[1] + 0.03, p[2]]} r={0.016} mat={m2} /><mesh position={[p[0], p[1], p[2]]} material={m} castShadow><cylinderGeometry args={[0.036, 0.042, 0.065, 28]} /></mesh></>;
  return (
    <group>
      <Table at={[0, 0, 0.28]} w={2.3} d={0.84} color="#EDF3F4" />
      {person ? <>
        <Chair at={[0, 0, C[2] - 0.05]} color="#8FA8BC" />
        <People at={C} look={HERO} pose={pose} laugh={laugh} eyes={{ open: 1, pitch: -0.12, yaw: -0.25 }} />
        <Hand at={w[0].c} q={aimHand([0.04, 0.0, 1], [0, -1, 0])} th={1} pose="flat" /><Cuff at={w[0].e} dir={w[0].d} color={OWN} />
        <Hand at={w[1].c} q={aimHand([-0.15, -0.45, 1], [0, 1, 0.4])} th={-1} pose="fist" /><Cuff at={w[1].e} dir={w[1].d} color={OWN} />
      </> : <>
        <Fore at={[w[0].c[0], w[0].c[1], w[0].c[2]]} dir={[-0.1, 0.0, 1]} up={[0, -1, 0]} pose="flat" th={1} s={1} color={OWN} len={1.1} />
        <Fore at={[w[1].c[0], w[1].c[1], w[1].c[2]]} dir={[0.1, -0.2, 1]} up={[0, 1, 0.4]} pose="fist" th={-1} s={1} color={OWN} len={1.1} />
      </>}
      {/* robot 1: a rail with the handle */}
      <group scale={[1, 1, 1]}>
        <Bot at={[0.92, TY, 0.22]} yaw={-0.45} color={OWN} eye="#9CF3E3" t={t} look={-0.25} />
        <RBox at={[HP[0] + 0.05, TY + 0.02, HP[2] + 0.045]} size={[0.52, 0.03, 0.05]} r={0.01} mat={metal("#AEB7C2")} />
        <Seg a={[HP[0] + h, TY + 0.03, HP[2] + 0.045]} b={[HP[0] + h, TY + 0.125, HP[2] + 0.045]} r={0.017} mat={gloss("#23283A")} />
        <Ball at={[HP[0] + h, TY + 0.16, HP[2] + 0.045]} r={0.03} mat={gloss(OWN)} />
        <Limb a={[0.82, TY + 0.22, 0.3]} b={[HP[0] + h + 0.05, TY + 0.055, HP[2] + 0.05]} up={0.05} />
      </group>
      {/* robot 2: an arm with the sponge over the palm */}
      {bots > 0.02 ? <group>
        <Bot at={[-0.92, TY, 0.22]} yaw={0.45} color="#F2C230" eye="#FFF1B8" t={t + 0.7} look={0.25} />
        <Limb a={[-0.82, TY + 0.22, 0.3]} b={[sp[0], sp[1] + 0.09, sp[2]]} up={0.12} />
        {foam(sp, clay(FOAM, { rough: 1 }), metal())}
        {ghost > 0.03 ? foam(gh, clay(OWN, { opacity: q20(0.42 * ghost), rough: 0.6, emissive: OWN, glow: 0.3 }), clay(OWN, { opacity: q20(0.3 * ghost) })) : null}
      </group> : null}
      {tracks > 0.03 ? <>
        {[1, -1].map((q) => <Arrow3 key={`a${q}`} a={[HP[0], TY + 0.235, HP[2] + 0.045]} d={[q * 0.16, 0, 0]} color={OWN} k={tracks} r={0.0115} />)}
        {[1, -1].map((q) => <Arrow3 key={`b${q}`} a={[PP[0], TY + 0.09, PP[2] + 0.105]} d={[q * 0.17, 0, 0]} color={OWN} k={tracks} r={0.0095} />)}
        {[1, -1].map((q) => <Arrow3 key={`c${q}`} a={[PP[0], TY + 0.104, PP[2] + 0.105]} d={[q * 0.17 * Math.cos(rot), 0, -q * 0.17 * Math.sin(rot)]} color="#F29A00" k={tracks} r={0.0115} />)}
      </> : null}
      <Tube name="tk-cable" pts={CABLE} r={0.014} mat={clay("#3B4152", { rough: 0.5 })} />
      {[0, 1, 2, 3].map((n) => { const p = pulse(n); return <Ball key={n} at={[p.x, p.y + 0.004, p.z]} r={0.025 * go} mat={clay(OWN, { emissive: OWN, glow: 0.9 })} shadow={false} />; })}
      {box > 0.02 ? <group position={[0, TY, 0.6]} scale={box}><RBox at={[0, 0.075, 0]} size={[0.34, 0.15, 0.17]} r={0.035} mat={gloss("#FFFFFF")} /><RBox at={[0, 0.075, 0.082]} size={[0.26, 0.09, 0.012]} r={0.005} mat={gloss("#23283A")} /><Snail at={[0, 0.148, 0]} t={t} s={1.0} /></group> : null}
    </group>
  );
};
// what the brain feels, in a thought cloud over the head
const Cloud: React.FC<{ at: V3; s?: number; children: React.ReactNode }> = ({ at, s = 1, children }) => s <= 0.02 ? null : (
  <group position={at} scale={s}>
    {[[0, 0, 0.44, 0.33], [-0.34, -0.04, 0.25, 0.23], [0.34, -0.02, 0.26, 0.24], [-0.17, 0.18, 0.26, 0.2], [0.18, 0.19, 0.27, 0.2], [0.14, -0.18, 0.26, 0.17], [-0.17, -0.17, 0.25, 0.17]].map(([x, y, a, b], i) => <Ball key={i} at={[x, y, 0]} r={[a, b, 0.1]} mat={clay("#FFFFFF", { rough: 0.8 })} />)}
    {children}
  </group>
);
const Robots: React.FC<ShotP> = ({ t, T }) => {
  const go = smooth((t - T.handle + 0.3) / 0.5), b = pop(t, T.robot.start + 0.5), fit = pop(t, T.knew - 0.3), pr = smooth((t - T.knew) / 0.4), wk = smooth((t - T.weak + 0.6) / 0.6);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0.1], h: 2.5, yaw: -0.3, pitch: 0.16 }, { at: T.robot.start, dur: 2.8, c: [0, 1.04, 0.1], h: 2.2, yaw: 0.05, pitch: 0.24 }, { at: T.man - 0.1, dur: 1.4, c: [0.36, 0.98, 0.15], h: 1.42, yaw: 0.12, pitch: 0.3 }, { at: T.second - 0.1, dur: 1.4, c: [-0.36, 0.96, 0.18], h: 1.36, yaw: -0.14, pitch: 0.34 }, { at: T.move - 0.2, dur: 1.4, c: [0, 1.18, 0.1], h: 2.25, yaw: 0.04, pitch: 0.22 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0.1]} area={2} floor={false} bg={LABBG}>
        <Built g={labGeo()} />
        <Rig t={t} go={go} k={0.1} bots={b} />
        <Cloud at={[0, 1.92, -0.3]} s={0.85 * fit}><Rim at={[0, -0.02, 0.13]} s={0.62} /><Print at={[0, lerp(-0.5, -0.02, pr), 0.14]} s={0.56 * lerp(0.4, 1, pr) * lerp(1, 0.42, wk)} k={lerp(1, 0.6, wk)} /></Cloud>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.handle - 0.1) * (1 - ramp(t, T.second - 0.2, 0.2))} size={54} bg="#BDE6DF">բռնակ</Tag>
      <Tag x={540} y={236} on={pop(t, T.sponge - 0.1) * (1 - ramp(t, T.move - 0.3, 0.2))} size={54} bg="#FFE9A8">սպունգ</Tag>
      <Tag x={842} y={1082} on={pop(t, T.robot.start + 0.4)} size={30}>սխեմա</Tag>
    </>
  );
};
const Lag: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0.4], h: 1.8, yaw: -0.22, pitch: 0.24 }, { at: T.delay.start, dur: 2.6, c: [0, 0.94, 0.5], h: 1.12, yaw: 0.12, pitch: 0.24 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0.2]} area={1.5} floor={false} bg={LABBG}><Built g={labGeo()} /><Rig t={t} lag={0.05} box={pop(t, T.late - 0.15)} k={0.2} /></Studio>
      <Tag x={540} y={236} on={pop(t, T.late)} size={58}>ուշացում</Tag>
    </>
  );
};
const LagClose: React.FC<ShotP> = ({ t, T }) => {
  const n = t < T.d200 - 0.08 ? 100 : t < T.d300 - 0.08 ? 200 : 300;
  const cam = shotAt(t, [{ at: 0, c: [PP[0] + 0.03, TY + 0.1, PP[2] + 0.07], h: 0.66, yaw: -0.12, pitch: 0.66 }, { at: T.d100 - 0.4, dur: 3.4, c: [PP[0] + 0.03, TY + 0.1, PP[2] + 0.07], h: 0.52, yaw: 0.16, pitch: 0.74 }]);
  return (
    <>
      <Studio view={cam} at={[PP[0], 0.8, 0.2]} area={0.9} floor={false} bg={LABBG}><Built g={labGeo()} /><Rig t={t} lag={n / 1000} ghost={1} person={false} /></Studio>
      <Tag x={540} y={236} on={pop(t, n === 100 ? T.d100 - 0.08 : n === 200 ? T.d200 - 0.08 : T.d300 - 0.08)} size={66} bg="#FFD43B">{n} միլիվայրկյան</Tag>
      <Tag x={335} y={1056} on={pop(t, T.d100 + 0.2)} size={42} bg="#BDE6DF">սպասվածը</Tag><Tag x={705} y={1056} on={pop(t, T.d100 + 0.35)} size={42} bg="#FFE9A8">իրականը</Tag>
    </>
  );
};
// tickle columns with a head on each: how much it tickled (schematic), and the level of a stranger's touch
const Columns: React.FC<{ t: number; at: number[]; v: number[]; lab: string[]; line: number; cam: ReturnType<typeof shotAt>; hot?: number; unit?: string }> = ({ t, at, v, lab, line, cam, hot = 9, unit }) => {
  const X = [-0.93, -0.31, 0.31, 0.93], L = 1.16, hs = v.map((q, i) => q * L * clamp01(pop(t, at[i], 7, 0.8)));
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={2.2}>
        <RBox at={[0, 0.03, 0]} size={[2.6, 0.06, 0.66]} r={0.02} mat={clay("#FFFFFF")} />
        {X.map((x, i) => { const h = Math.max(0.02, Math.round(hs[i] * 100) / 100), hap = v[i] > 0.6, on = t > at[i] - 0.3 ? pop(t, at[i] - 0.3) : 0, sh = hap && t > at[i] + 0.2 ? Math.sin(t * 17 + i) : 0; return (
          <group key={x}>
            {hs[i] > 0.02 ? <RBox at={[x, 0.06 + h / 2, 0]} size={[0.4, h, 0.4]} r={0.02} mat={gloss(TOUCH, i >= hot ? { emissive: TOUCH, glow: 0.35 } : {})} /> : null}
            <group position={[x + 0.012 * sh, 0.06 + h, 0]} rotation={[0, 0, 0.1 * sh]} scale={on}><RBox at={[0, 0.08, -0.02]} size={[0.3, 0.17, 0.2]} r={0.07} mat={clay(OWN, { rough: 0.8 })} /><MiniHead at={[0, 0.32, 0]} r={0.185} mood={v[i] > 0.42 ? "happy" : "ok"} hair="#4A3428" glow={0} tip={hap ? -0.15 : 0} /></group>
          </group>
        ); })}
        {line > 0.02 ? <group position={[-1.3 + 1.3 * line, 0.06 + 0.92 * L, -0.24]}>{Array.from({ length: 13 }, (_, i) => <RBox key={i} at={[(-1.26 + 0.21 * i) * line, 0, 0]} size={[0.13, 0.026, 0.026]} r={0.009} mat={clay(OTHER, { emissive: OTHER, glow: 0.5 })} shadow={false} />)}</group> : null}
      </Studio>
      {X.map((x, i) => <Tag key={x} p={[x, 0.06, 0.34]} view={cam} dy={34} on={pop(t, at[i] - 0.3)} size={44} bg={i >= hot ? "#FFD43B" : "#FFFFFF"}>{lab[i]}</Tag>)}
      {unit ? <Tag p={[-0.1, 0.06, 0.34]} view={cam} dy={108} on={pop(t, at[0])} size={34}>{unit}</Tag> : null}
    </>
  );
};
const LevelsD: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.25, 0.86, 0], h: 2.45, yaw: 0.2, pitch: 0.08 }, { at: T.upTo - 0.2, dur: 4.2, c: [0, 0.8, 0], h: 2.5, yaw: -0.04 }, { at: T.c200, dur: 4.5, c: [0.03, 0.8, 0], h: 2.4, yaw: -0.12 }]);
  return (
    <>
      <Columns t={t} cam={cam} at={[T.upTo - 0.1, T.bigger - 0.5, T.tick - 0.6, T.c300 - 0.1]} v={[0.26, 0.52, 0.9, 0.91]} lab={["0", "100", "200", "300"]} line={smooth((t - T.stranger + 0.5) / 0.7)} hot={t > T.c200 - 0.1 ? 2 : 9} unit="միլիվայրկյան" />
      <Tag x={540} y={236} on={pop(t, T.upTo) * (1 - ramp(t, T.stranger - 0.6, 0.2))} size={52} bg="#F9C6DA">խուտուտը</Tag>
      <Tag x={540} y={236} on={pop(t, T.stranger - 0.2)} size={52} bg="#D9CEF0">ինչպես օտարի հպումը</Tag>
      <Tag x={868} y={330} on={pop(t, T.upTo + 0.2)} size={30}>սխեմա</Tag>
    </>
  );
};
const TOPS = ["#6FA8C9", "#E9A08E", "#8FB573", "#C9B06A", "#B7A2D8", "#7FBFB4", "#D98FA6", "#8FA3C9"], HAIRS = ["#4A3428", "#2C2430", "#8A5A35", "#B4552D", "#6B3A2E", "#D9B26A"];
const Sixteen: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.72, 0.1], h: 2.2, yaw: 0.16, pitch: 0.28 }, { at: T.sixteen, dur: 3.6, c: [0, 0.74, 0.1], h: 2.45, yaw: -0.06, pitch: 0.24 }]), W2 = [5, 10], up = pop(t, T.two - 0.4);
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={2.1}>
        {Array.from({ length: 16 }, (_, i) => { const r = Math.floor(i / 4), c = i % 4, x = -0.84 + 0.56 * c + (r % 2 ? 0.14 : -0.14), z = 0.75 - 0.5 * r, y = 0.32 * r, on = pop(t, T.sixteen - 0.1 + 0.05 * i), me = W2.includes(i), j = me ? 0.16 * clamp01(up) + 0.05 * clamp01(up) * Math.abs(Math.sin(t * 7)) : 0, s = Math.sin(t * 3 + i * 1.7); return (
          <group key={i} position={[x, y + j, z]} scale={on}>
            <RBox at={[0, 0.12 - j / 2, -0.02]} size={[0.4, Math.round((0.3 + j) * 50) / 50, 0.26]} r={0.09} mat={me && up > 0.3 ? gloss("#FFD43B") : clay(TOPS[i % 8], { rough: 0.8 })} />
            <MiniHead at={[0, 0.46, 0]} r={0.2} hair={HAIRS[(i * 5) % 6]} color={["#F7CBA6", "#E3AC80", "#B97A4F", "#F9D6BC"][(i * 3) % 4]} mood={me && up > 0.3 ? "happy" : "ok"} look={me ? 0 : 0.18 * s} />
          </group>
        ); })}
        {[0, 1, 2].map((r) => <RBox key={r} at={[0, 0.16 * (r + 1) - 0.02, 0.25 - 0.5 * r - 0.0]} size={[2.7, 0.32 * (r + 1) - 0.02, 0.48]} r={0.03} mat={clay("#E8EEF2")} />)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.noticed - 0.1)} size={60} bg="#FFD43B">նկատեց 16-ից 2-ը</Tag>
    </>
  );
};

// ================================================================ the same with the direction
const Askew: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0.1], h: 2.3, yaw: 0.2, pitch: 0.22 }, { at: T.rotate.start, dur: 2.2, c: [0, 0.98, 0.12], h: 1.95, yaw: -0.05, pitch: 0.42 }, { at: T.hand - 0.1, dur: 2.2, c: [0.0, 0.9, 0.2], h: 1.55, yaw: 0.04, pitch: 0.64 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0.2]} area={1.6} floor={false} bg={LABBG}><Built g={labGeo()} /><Rig t={t} tracks={smooth((t - T.hand + 0.3) / 0.6)} k={0.2} /></Studio>
      <Tag x={540} y={236} on={pop(t, T.dirW - 0.05)} size={54}>ուղղությունը</Tag>
    </>
  );
};
const AskewClose: React.FC<ShotP> = ({ t, T }) => {
  const a = 30 * smooth((t - T.a30 + 0.15) / 0.35) + 30 * smooth((t - T.a60 + 0.15) / 0.35) + 30 * smooth((t - T.a90 + 0.15) / 0.35), rot = (a * Math.PI) / 180, O: V3 = [PP[0], TY + 0.11, PP[2] + 0.105];
  const cam = shotAt(t, [{ at: 0, c: [PP[0] + 0.03, TY + 0.1, PP[2] + 0.09], h: 0.7, yaw: 0.12, pitch: 0.94 }, { at: T.askew - 0.3, dur: 3, c: [PP[0] + 0.02, TY + 0.1, PP[2] + 0.09], h: 0.58, yaw: -0.04, pitch: 1.04 }]);
  const c = screenOf(O, cam), n = 14, pts = Array.from({ length: n + 1 }, (_, i) => { const q = (rot * i) / n, s = screenOf([O[0] + 0.12 * Math.cos(q), O[1], O[2] - 0.12 * Math.sin(q)], cam); return `${s.x.toFixed(1)},${s.y.toFixed(1)}`; });
  return (
    <>
      <Studio view={cam} at={[PP[0], 0.8, 0.2]} area={0.9} floor={false} bg={LABBG}><Built g={labGeo()} /><Rig t={t} rot={rot} tracks={1} person={false} /></Studio>
      {a > 2 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><polygon points={`${c.x},${c.y} ${pts.join(" ")}`} fill="#FFD43B" fillOpacity={0.55} /><polyline points={pts.join(" ")} fill="none" stroke="#2E2933" strokeWidth={8} strokeLinecap="round" /></svg> : null}
      <Tag x={540} y={236} on={pop(t, t > T.a90 - 0.1 ? T.a90 - 0.1 : t > T.a60 - 0.1 ? T.a60 - 0.1 : T.a30 - 0.1)} size={86} bg="#FFD43B">{t > T.a90 - 0.1 ? 90 : t > T.a60 - 0.1 ? 60 : 30}°</Tag>
      <Tag x={335} y={1056} on={pop(t, T.askew)} size={42} bg="#BDE6DF">սպասվածը</Tag><Tag x={705} y={1056} on={pop(t, T.askew + 0.15)} size={42} bg="#FFE0A8">իրականը</Tag>
    </>
  );
};
const LevelsR: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.2, 0.86, 0], h: 2.5, yaw: -0.2, pitch: 0.08 }, { at: T.more2 - 0.1, dur: 4.2, c: [0, 0.8, 0], h: 2.42, yaw: 0.08 }]);
  return (
    <>
      <Columns t={t} cam={cam} at={[T.more2 - 0.05, T.more2 + 0.65, T.more2 + 1.6, T.tick2 - 0.35]} v={[0.26, 0.48, 0.7, 0.91]} lab={["0°", "30°", "60°", "90°"]} line={0} />
      <Tag x={540} y={236} on={pop(t, T.more2)} size={52} bg="#F9C6DA">խուտուտը</Tag><Tag x={868} y={330} on={pop(t, T.more2)} size={30}>սխեմա</Tag>
    </>
  );
};
const Surprise: React.FC<ShotP> = ({ t, T }) => {
  const rim = smooth((t - T.seer - 0.05) / 0.6), up = Math.pow(clamp01((t - T.any + 0.1) / 0.75), 1.4), hit = up >= 1 ? 1 : 0, wow = pop(t, T.surprise - 0.05), sh = hit * Math.sin(t * 22), off = 0.42 * Math.max(0, Math.sin(Math.PI * clamp01((t - T.surprise + 0.05) / 0.9)));
  const cam = shotAt(t, [{ at: 0, c: [0.3, 0.52, 0.1], h: 2.1, yaw: 0.14, pitch: 0.05 }, { at: T.seer - 0.1, dur: 2.6, c: [0.36, 0.6, 0.1], h: 1.75, yaw: -0.04 }, { at: T.any - 0.2, dur: 1.2, c: [0.22, 0.56, 0.1], h: 2.05, yaw: 0.06 }]);
  const p = curveAt([[-0.42, -0.72, 0.42], [-0.35, -0.1, 0.75], [-0.1, 0.5, 0.66], [FR[0], FR[1], FR[2] + 0.07]], up);
  return (
    <>
      <Studio view={cam} at={[0, 0.3, 0]} area={2.2} bg={HBG} floorY={-1.36}>
        <House t={t} own laugh={hit * (0.75 + 0.25 * sh)} tickle={1} glow={0.7} show={0} gauge={lerp(0.2, 0.85, hit)} turban={off}
          brain={{ hop: hit * 0.05 * Math.abs(Math.sin(t * 9)), roll: 0.07 * sh, face: { smile: hit ? 1 : 0.4, eyes: hit ? 0 : 1, look: hit ? [0, 0] : [0.8, 0.2], brow: 0.5 }, arms: [[-0.5, 0.0, 0.15], [0.5, 0.05, 0.15]] }}
          seer={{ hop: 0.16 * bump(t, T.surprise - 0.05, 0.5), arms: hit ? [[-0.66, 0.36, 0.2], [0.66, 0.36, 0.2]] : [[-0.6, 0.42, 0.3], [0.45, 0.0, 0.2]], face: { smile: hit ? 0 : 0.9, open: hit ? 0.95 : 0, look: [-0.9, 0.3], brow: hit ? 1.6 : 0.4 } }}>
          <Rim at={mix3([CB[0], 0.28, CB[2]], FR, rim)} s={(0.92 + 0.05 * Math.sin(t * 5) * (1 - hit)) * rim} rot={0.05 * sh} bad={hit} />
          {hit ? null : <Note at={[SEER[0] - 0.42, 0.84 + 0.02 * Math.sin(t * 6), 0.3]} s={0.85 * pop(t, T.seer + 0.95)} rot={0.12 * Math.sin(t * 4)} />}
          {up > 0.01 ? <Print at={[p.x, p.y, p.z]} s={0.95 * clamp01(up * 5)} rot={-1.05 + 0.04 * sh} /> : null}
          {wow > 0.1 ? Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + 0.2, r = 0.5 + 0.12 * clamp01(wow); return <Seg key={i} a={[SEER[0] - 0.08 + r * Math.cos(a) * 0.95, 0.5 + r * Math.sin(a), 0.12]} b={[SEER[0] - 0.08 + (r + 0.1) * Math.cos(a) * 0.95, 0.5 + (r + 0.1) * Math.sin(a), 0.12]} r={0.016} mat={clay("#FFD43B", { emissive: "#FFB800", glow: 0.6 })} shadow={false} />; }) : null}
        </House>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.surprise - 0.05)} size={62} bg="#FFD43B">անակնկալ</Tag>
    </>
  );
};

// ================================================================ fights
const RIVAL: ToyLook = { top: OTHER, hair: "#2C2430", style: "short", logo: false };
const Shoves: React.FC<ShotP> = ({ t, T }) => {
  const list = [T.fights.start + 0.35, T.fights.start + 1.05, T.fights.start + 1.75, T.fight - 0.1, T.fight + 0.5, T.fight + 1.1], n = Math.max(0, list.filter((a) => t >= a).length - 1), u = Math.max(0, t - list[n]), pw = (n + 1) / 6, who = n % 2, push = bump(t, list[n] - 0.12, 0.45), back = smooth(u / 0.14) * (1 - smooth((u - 0.2) / 0.4)) * pw, mad = clamp01((n + 0.5) / 5);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.1, 0], h: 2.4, yaw: -0.16, pitch: 0.05 }, { at: T.fights.start, dur: 4.2, c: [0, 1.2, 0], h: 1.95, yaw: 0.1 }]);
  const one = (i: 0 | 1) => {
    const s = i ? 1 : -1, act = t >= list[0] - 0.12 && who === i, hurt = t >= list[0] && who !== i, k = act ? push : 0, b = hurt ? back : 0, L = i ? RIVAL : HERO, x = 0.45 + 0.24 * b - 0.07 * k, at: V3 = [s * x, 0, 0], yaw = -s * (Math.PI / 2 - 0.22), red = clamp01(mad * 1.1 - 0.2);
    const hit1 = local(at, yaw, [-s * 0.14, 1.2, 0.06]), hit2 = local(at, yaw, [-s * 0.14, 1.2, 0.2]), fist = (h: number): V3 => [(h ? 1 : -1) * 0.25, 1.0 + 0.1 * mad, 0.17], near = hit1[0] < hit2[0];
    const pose: ToyPose = { hip: 0.01 - 0.03 * b, lean: 0.03 + 0.1 * mad + 0.16 * k - 0.5 * b, feet: [{ p: [-0.1, 0, -0.08 - 0.12 * b] }, { p: [0.1, 0, 0.08] }], arms: [{ to: mix3(fist(0), near ? hit1 : hit2, k), pole: [-1, -0.6, -0.3] }, { to: mix3(fist(1), near ? hit2 : hit1, k), pole: [1, -0.6, -0.3] }],
      head: { pitch: -0.3 * b + 0.1 * mad, yaw: 0 }, face: { smile: lerp(0.2, -1, mad), worry: hurt && u < 0.35 ? 0.8 : -1.3 * clamp01(mad + 0.2), open: hurt ? 0.7 * bump(t, list[n], 0.5) : 0, blush: 0.3 + 0.7 * mad, brow: -0.2 } };
    return (
      <React.Fragment key={i}>
        <People at={at} yaw={yaw} look={{ ...L, skin: mixHex("#F7CBA6", "#F0806A", 0.75 * red) }} pose={pose} eyes={{ open: hurt && u < 0.35 ? 1 : 0.78 }} hands={[0, 1].map((h) => k > 0.4 ? { i: h as 0 | 1, dir: [0, 0.75, 0.6] as V3, up: [0, 0.5, -1] as V3, pose: "open" } : { i: h as 0 | 1, dir: [h ? -0.2 : 0.2, 0.3, 1] as V3, up: [h ? 0.6 : -0.6, 0.6, 0] as V3, pose: "fist" })} />
        {red > 0.2 ? [0, 1, 2].map((q) => { const v = (((t * 1.3 + q / 3 + i * 0.17) % 1) + 1) % 1; return <Ball key={q} at={[s * (x + 0.06 + 0.12 * v) , 1.86 + 0.26 * v, -0.05 + 0.05 * q]} r={(0.035 + 0.05 * v) * red} mat={fade("#FFFFFF", 0.95 * (1 - v), { rough: 1 })} shadow={false} />; }) : null}
      </React.Fragment>
    );
  };
  const hx = who ? -0.28 : 0.28, star = u < 0.4 && t > list[0] ? smooth(u / 0.12) : 0;
  return (
    <Studio view={cam} at={[0, 1, 0]} area={2} floor={false} bg={HOMEBG}>
      <Home />{one(0)}{one(1)}
      {star > 0.05 ? Array.from({ length: 5 + n }, (_, i) => { const a = (i / (5 + n)) * Math.PI * 2 + n, r = (0.08 + 0.16 * u) * (0.8 + pw); return <Seg key={i} a={[hx + r * Math.cos(a), 1.3 + r * Math.sin(a), 0.2]} b={[hx + (r + 0.05 + 0.05 * pw) * Math.cos(a), 1.3 + (r + 0.05 + 0.05 * pw) * Math.sin(a), 0.2]} r={0.012} mat={clay("#FFB800", { emissive: "#FFB800", glow: 0.6 })} shadow={false} />; }) : null}
    </Studio>
  );
};
// a round force meter: k = how far its needle has gone
const Dial: React.FC<{ at: V3; k: number; mark?: number; s?: number }> = ({ at, k, mark, s = 1 }) => { const A = (q: number) => Math.PI * (1.2 - 1.4 * clamp01(q)); return (
  <group position={at} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#3B4152")} castShadow><cylinderGeometry args={[0.34, 0.34, 0.09, 56]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.3, 0.3, 0.09, 56]} /></mesh>
    {Array.from({ length: 11 }, (_, i) => <Seg key={i} a={[0.22 * Math.cos(A(i / 10)), 0.22 * Math.sin(A(i / 10)), 0.06]} b={[0.265 * Math.cos(A(i / 10)), 0.265 * Math.sin(A(i / 10)), 0.06]} r={0.0065} mat={clay(INKY.dark)} shadow={false} />)}
    {mark !== undefined ? <Ball at={[0.24 * Math.cos(A(mark)), 0.24 * Math.sin(A(mark)), 0.066]} r={0.034} mat={gloss("#FFD43B", { emissive: "#FFB800", glow: 0.4 })} /> : null}
    <Seg a={[-0.05 * Math.cos(A(k)), -0.05 * Math.sin(A(k)), 0.072]} b={[0.2 * Math.cos(A(k)), 0.2 * Math.sin(A(k)), 0.072]} r={0.014} r2={0.007} mat={clay(RED)} /><Ball at={[0, 0, 0.072]} r={0.03} mat={gloss(INKY.dark)} />
  </group>
); };
const Presses: React.FC<ShotP> = ({ t, T }) => {
  const per = 1.05, a = T.press - 0.35, n = Math.max(0, Math.floor((t - a) / per)), u = t < a ? 0 : (t - a) / per - n, who = (n % 2) as 0 | 1, f = 0.42, k = t < a ? 0 : smooth(u / 0.25) * (1 - smooth((u - 0.6) / 0.3)), late = t > T.task - 0.1;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.3, yaw: 0.2, pitch: 0.14 }, { at: T.pairs, dur: 2.6, c: [0, 1.02, 0.05], h: 1.72, yaw: -0.04, pitch: 0.22 }, { at: T.task, dur: 4.6, c: [0, 1.04, 0.05], h: 1.6, yaw: 0.08, pitch: 0.18 }]);
  const one = (i: 0 | 1) => {
    const s = i ? 1 : -1, P: V3 = [s * 0.62, 0, -0.02], yaw = -s * Math.PI / 2, press = who === i ? k : 0, zp = i ? 0.17 : -0.05, zr = i ? -0.05 : 0.17; // the pressing hand of one lies over the resting hand of the other
    const hp = local(P, yaw, [s * 0.13, TY + 0.17 - 0.055 * press, zp]), hr = local(P, yaw, [s * 0.14, TY + 0.06, zr]), right = hp[0] < 0 ? 0 : 1;
    const arms: ToyPose["arms"] = right === 0 ? [{ to: hp, pole: [-1, -0.1, -0.5] }, { to: hr, pole: [1, -0.3, -0.5] }] : [{ to: hr, pole: [-1, -0.3, -0.5] }, { to: hp, pole: [1, -0.1, -0.5] }];
    const pose: ToyPose = { hip: -0.335, lean: 0.14 + 0.04 * press, feet: [{ p: [-0.1, 0, 0.34] }, { p: [0.1, 0, 0.34] }], arms, head: { pitch: 0.14, yaw: i ? 0.35 : -0.35 }, face: { smile: 0.4, brow: 0.3 + 0.5 * (who !== i ? k : 0), blush: 0.4 } };
    return (
      <React.Fragment key={i}>
        <Chair at={[P[0] + s * 0.04, 0, P[2]]} yaw={yaw} color="#8FA8BC" />
        <People at={P} yaw={yaw} look={i ? RIVAL : HERO} pose={pose} eyes={{ pitch: -0.25 }} hands={[{ i: right as 0 | 1, dir: [0, -0.35, 1], up: [0, 1, 0.3], pose: "point", temp: 0.5 * press }, { i: (1 - right) as 0 | 1, dir: [0, -0.02, 1], up: [0, 1, 0], pose: "flat", temp: 0.6 * (who !== i ? k : 0) }]} />
      </React.Fragment>
    );
  };
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={1.9} floor={false} bg={LABBG}>
        <Built g={labGeo()} /><Table at={[0, 0, 0.05]} w={0.8} d={0.66} color="#EDF3F4" />{one(0)}{one(1)}
        <Seg a={[0, TY, -0.2]} b={[0, TY + 0.62, -0.24]} r={0.018} mat={metal()} /><Dial at={[0, TY + 0.86, -0.22]} k={k * f} mark={late ? f : undefined} s={0.82} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.same - 0.1)} size={56} bg="#FFD43B">ճիշտ նույն ուժը</Tag>
    </>
  );
};
const F0 = 0.155;
const Growth: React.FC<ShotP> = ({ t, T }) => {
  const a = T.turn - 0.05, d = 0.47, n = Math.max(0, Math.min(7, Math.floor((t - a) / d))), cam = shotAt(t, [{ at: 0, c: [-0.2, 0.75, 0], h: 2.2, yaw: 0.18, pitch: 0.08 }, { at: T.but, dur: 4.2, c: [0, 1.0, 0], h: 2.72, yaw: -0.05 }]), mad = clamp01((t - a) / (8 * d));
  const one = (i: 0 | 1) => { const s = i ? 1 : -1, act = n % 2 === i && t > a, k = act ? bump(t, a + n * d - 0.05, d) : 0; return <People key={i} at={[s * 1.16, 0, -0.4]} yaw={-s * 1.0} look={i ? RIVAL : HERO} pose={{ hip: 0.02 - 0.03 * k, lean: 0.05 + 0.14 * k, arms: [{ to: [-0.15, 1.02 - 0.12 * k, 0.32], pole: [-1, -0.4, -0.2] }, { to: [0.15, 1.02 - 0.12 * k, 0.32], pole: [1, -0.4, -0.2] }], head: { yaw: 0 }, face: { smile: lerp(0.4, -1, mad), worry: -1.1 * mad, blush: 0.3 + 0.7 * mad, open: act && mad > 0.5 ? 0.4 * k : 0, brow: 0.1 } }} eyes={{ open: 0.9 }} hands={[0, 1].map((h) => ({ i: h as 0 | 1, dir: [h ? -0.6 : 0.6, -0.5, 0.6] as V3, up: [0, 1, 0.4] as V3, pose: "fist", temp: 0.7 * mad }))} />; };
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.4}>
        {one(0)}{one(1)}
        {Array.from({ length: 8 }, (_, i) => { const h = F0 * Math.pow(1.38, i) * clamp01(pop(t, a + i * d, 9, 0.75)); return h < 0.01 ? null : <RBox key={i} at={[-0.665 + 0.19 * i, h / 2, 0.25]} size={[0.155, Math.round(h * 100) / 100, 0.2]} r={0.015} mat={gloss(i % 2 ? OTHER : OWN)} />; })}
        <RBox at={[0, 0.0, 0.25]} size={[1.62, 0.02, 0.32]} r={0.008} mat={clay("#FFFFFF")} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.p38 - 0.1)} size={54} bg="#FFD43B">ամեն հերթին՝ մոտ +38%</Tag>
    </>
  );
};
const Tower: React.FC<{ k: number; h?: number; s?: number }> = ({ k, h = 1.2, s = 1 }) => (
  <group scale={s}>
    <RBox at={[0, h / 2, -0.03]} size={[0.3, h + 0.08, 0.06]} r={0.025} mat={clay("#FFFFFF")} />
    {Array.from({ length: 11 }, (_, i) => <RBox key={i} at={[0.105, 0.04 + (i / 10) * (h - 0.08), 0.004]} size={[i % 5 ? 0.04 : 0.07, 0.01, 0.006]} r={0.002} mat={clay(INKY.dark)} shadow={false} />)}
    <RBox at={[-0.03, 0.04 + (Math.round(k * 100) / 100) * (h - 0.08) / 2, 0.02]} size={[0.13, Math.max(0.02, Math.round(k * (h - 0.08) * 100) / 100), 0.06]} r={0.015} mat={gloss(OWN)} />
  </group>
);
const Feels: React.FC<ShotP> = ({ t, T }) => {
  const p = smooth((t - T.yours - 0.05) / 0.4), hard = smooth((t - T.harder + 0.35) / 0.5), real = p * lerp(0.5, 0.86, hard), felt = real * 0.58, j = 0.006 * Math.sin(t * 40) * hard, cl = pop(t, T.seems - 0.35);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.1, 0], h: 2.7, yaw: 0.18, pitch: 0.06 }, { at: T.yours, dur: 5, c: [0.05, 1.14, 0], h: 2.5, yaw: -0.06 }]);
  const pose: ToyPose = { lean: 0.16 + 0.12 * hard, hip: -0.03 * hard, arms: [{ to: [0.02 + j, 0.99 - 0.05 * p - 0.05 * hard, 0.4], pole: [-1, -0.2, -0.3] }, { to: [0.14 + j, 1.02 - 0.05 * p - 0.05 * hard, 0.38], pole: [1, -0.2, -0.3] }], head: { yaw: -0.1, pitch: 0.05 }, face: { smile: hard > 0.4 ? -0.5 : 0.3, worry: -0.9 * hard, brow: 0.2, blush: 0.3 + 0.7 * hard } };
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.3} bg="#DCE8EE">
        <People at={[-0.5, 0, -0.1]} yaw={0.75} look={HERO} pose={pose} eyes={{ open: lerp(0.9, 0.6, hard), yaw: 0.2 }} hands={[{ i: 0, dir: [0.25, -0.45, 1], up: [0, 1, 0.4], pose: "flat", temp: 0.6 * hard }, { i: 1, dir: [-0.25, -0.45, 1], up: [0, 1, 0.4], pose: "flat", temp: 0.6 * hard }]} />
        {/* a pad on a post, and the tower that shows the real force */}
        <Lathe at={[-0.13, 0, 0.3]} name="tk-post" pts={[[0, 0], [0.2, 0], [0.2, 0.03], [0.07, 0.07], [0.06, 0.7], [0.0, 0.7]]} mat={gloss("#3B4152")} /><mesh position={[-0.13, 0.86 - 0.05 * p - 0.05 * hard, 0.3]} material={gloss(RED)} castShadow><cylinderGeometry args={[0.17, 0.17, 0.1, 44]} /></mesh><mesh position={[-0.13, 0.76, 0.3]} material={metal()} castShadow><cylinderGeometry args={[0.2, 0.2, 0.08, 44]} /></mesh>
        <group position={[0.78, 0.02, 0.1]}><Tower k={real} h={1.55} s={1} /></group>
        <Cloud at={[-0.42, 2.12, 0.05]} s={1.02 * cl}><group position={[0, -0.29, 0.12]}><Tower k={felt} h={1} s={0.6} /></group></Cloud>
        <Ball at={[-0.4, 1.86, 0.05]} r={[0.05 * cl, 0.04 * cl, 0.03]} mat={clay("#FFFFFF")} />
      </Studio>
      <Tag p={[-0.42, 2.12, 0.1]} view={cam} dx={235} dy={6} on={pop(t, T.seems - 0.1)} size={44}>թվում է</Tag>
      <Tag p={[0.78, 1.68, 0.1]} view={cam} dy={-30} on={pop(t, T.really - 0.1)} size={44} bg="#BDE6DF">իրականում</Tag>
    </>
  );
};
const Honest: React.FC<ShotP> = ({ t, T }) => {
  const a = pop(t, T.both - 0.1), cam = shotAt(t, [{ at: 0, c: [0, 1.42, 0], h: 1.8, yaw: -0.14, pitch: 0.04 }, { at: T.both - 0.2, dur: 3.6, c: [0, 1.48, 0], h: 1.66, yaw: 0.06 }]);
  const one = (i: 0 | 1) => { const s = i ? 1 : -1, y = 0.004 * Math.sin(t * 3 + i); return (
    <People key={i} at={[s * 0.36, 0, 0]} yaw={-s * 0.12} look={i ? RIVAL : HERO} pose={{ side: 0.02 * Math.sin(t * 2 + i), arms: [{ to: [i ? -0.24 : -0.2, i ? 0.86 : 1.2, i ? 0.12 : 0.34], pole: [-1, -0.7, 0] }, { to: [i ? 0.2 : 0.24, i ? 1.2 : 0.86, i ? 0.34 : 0.12], pole: [1, -0.7, 0] }], head: { roll: s * 0.09 }, face: { smile: 0.9, brow: 1.1, worry: 0.7, blush: 0.7 } }} eyes={{ open: 1, yaw: -s * 0.12, pitch: 0.18 }} hands={i ? [{ i: 1, dir: [-0.35, 0.9, 0.3], up: [0.2, 0, 1], pose: "open", temp: 0.7 }] : [{ i: 0, dir: [0.35, 0.9, 0.3], up: [-0.2, 0, 1], pose: "open", temp: 0.7 }]}
      onHead={<mesh position={[0, 0.36 + y + 0.3 * (1 - clamp01(a)), -0.02]} rotation={[Math.PI / 2 - 0.2, 0, 0]} scale={clamp01(a)} material={clay("#FFD43B", { emissive: "#FFC400", glow: 0.7, rough: 0.3 })}><torusGeometry args={[0.14, 0.017, 14, 48]} /></mesh>} />
  ); };
  const L = screenOf([-0.36, 1.5, 0.2], cam), R = screenOf([0.36, 1.5, 0.2], cam);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={1.7} floor={false} bg={HOMEBG}><Home />{one(0)}{one(1)}</Studio>
      {[[L, T.return - 0.75, "#BDE6DF"], [R, T.return - 0.45, "#D9CEF0"]].map(([q, at, bg], i) => { const p = q as { x: number; y: number }, on = pop(t, at as number), x = i ? 745 : 318; return on < 0.03 ? null : (
        <React.Fragment key={i}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(on) }}><path d={`M ${x - 26} 300 L ${p.x} ${p.y - 262} L ${x + 26} 300 Z`} fill={bg as string} stroke="#2E2933" strokeWidth={5} strokeLinejoin="round" /></svg>
          <Tag x={x} y={262} on={on} size={38} bg={bg as string}><span style={{ display: "block", textAlign: "center" }}>նույնն եմ<br />վերադարձնում</span></Tag>
        </React.Fragment>
      ); })}
    </>
  );
};

// ================================================================ takeaway
const Ahead: React.FC<ShotP> = ({ t, T }) => {
  const s = (t - T.take.start) * 1.5, st = Math.floor(Math.max(0, t) * 5.5) % 2 ? "walkA" : "walkB", h = Math.abs(Math.sin(t * 5.5 * Math.PI)), cam = shotAt(t, [{ at: 0, c: [0.0, 0.72, 0], h: 2.5, yaw: -0.14, pitch: 0.08 }, { at: T.take.start, dur: 3, c: [0.05, 0.72, 0], h: 2.25, yaw: 0.1 }]);
  const wrap = (x: number, L: number) => ((((x % L) + L) % L) - L / 2);
  return (
    <Studio view={cam} at={[0, 0.6, 0]} area={2.3} floor={false} bg="#DDEBF1">
      <RBox at={[0, -0.05, 6.2]} size={[9, 0.1, 15.6]} mat={clay("#C9765A", { rough: 0.95 })} />
      {[-0.5, 0.5].map((z) => <RBox key={z} at={[0, 0.002, z]} size={[9, 0.008, 0.035]} r={0.003} mat={clay("#FFFFFF")} shadow={false} />)}
      {Array.from({ length: 9 }, (_, i) => <RBox key={i} at={[wrap(i * 0.8 - s, 7.2), 0.003, -0.85]} size={[0.32, 0.008, 0.07]} r={0.003} mat={clay("#F0D9CC")} shadow={false} />)}
      <RBox at={[0, 0.12, -1.6]} size={[9, 0.24, 0.1]} r={0.02} mat={clay("#A9C56A", { rough: 1 })} />
      {Array.from({ length: 7 }, (_, i) => <group key={i} position={[wrap(i * 1.05 - s * 0.6, 7.35), 0.2, -2.0]}><Seg a={[0, 0, 0]} b={[0, 0.4, 0]} r={0.05} mat={clay("#8A5F3F")} /><Ball at={[0, 0.75, 0]} r={[0.32, 0.42, 0.3]} mat={clay(["#83B84E", "#5FA04A"][i % 2], { rough: 0.9 })} /></group>)}
      <BrainToy at={[0.62, 0.0, 0.05]} scale={0.98} yaw={0.75} pose={{ hop: 0.09 * h, roll: -0.12, arms: [[-0.5, 0.05 + 0.2 * Math.sin(t * 17), 0.2], [0.5, 0.05 - 0.2 * Math.sin(t * 17), 0.2]], face: { smile: 1, look: [-0.6, 0], brow: 0.5 } }} />
      <Fore at={[-0.6, 0.735 + 0.03 * h, 0.1]} dir={[0.1, -1, 0.02]} up={[1, 0.1, -0.25]} pose={st} th={-1} s={4.3} color={OWN} len={0.6} />
    </Studio>
  );
};
const Ambush: React.FC<ShotP> = ({ t, T }) => {
  const f = pop(t, T.loves - 0.35), k = smooth((t - T.loves - 0.0) / 0.2), A: V3 = [-0.12, 0, 0];
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.22, 0], h: 1.75, yaw: -0.12, pitch: 0.05 }, { at: T.but2 - 0.2, dur: 3, c: [0.1, 1.26, 0], h: 1.6, yaw: 0.06 }]);
  return <Studio view={cam} at={[0, 1, 0]} area={2} floor={false} bg={HOMEBG}><Home /><Tickled t={t} k={k} at={A} fk={f} /></Studio>;
};

const HOOK = "Ինքդ քեզ խուտուտ տալը|գրեթե չի ստացվում", CLOSE = "Խուտուտը սիրում է|անակնկալներ";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.45;
  const plan: [number, React.FC<ShotP>][] = [[-1, Pair], [T.predict.start - 0.05, Predict], [T.friend.start - 0.05, NoPred], [T.study - 0.2, Scanner], [T.outside - 0.2, Scans], [T.robot.start - 0.05, Robots], [T.delay.start - 0.05, Lag], [T.d100 - 0.3, LagClose], [T.upTo - 0.25, LevelsD], [T.sixteen - 0.2, Sixteen],
    [T.rotate.start - 0.05, Askew], [T.askew - 0.25, AskewClose], [T.more2 - 0.25, LevelsR], [T.seer - 0.2, Surprise], [T.fights.start - 0.05, Shoves], [T.pairs - 0.2, Presses], [T.but - 0.15, Growth], [T.yours - 0.15, Feels], [T.both - 0.2, Honest], [T.take.start - 0.05, Ahead], [T.but2 - 0.2, Ambush], [end + 0.25, Pair]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.13)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const veil = t < T.friendW ? 1 - ramp(t, T.friendW - 0.5, 0.3) : t > T.but2 - 0.1 ? 1 : 0;
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {veil > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 500, background: "linear-gradient(180deg, #FFF7EE 0px, #FFF7EEF2 330px, #FFF7EE00 500px)", opacity: veil }} /> : null}
      {t < T.friendW ? <Title text={HOOK} on={1 - ramp(t, T.friendW - 0.5, 0.3)} size={72} /> : null}
      {t > T.but2 ? <Title text={CLOSE} on={ramp(t, T.but2 + 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={78} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={72} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.laugh - 0.1, name: "pop" }, { t: T.copy, name: "swish" }, { t: T.exact + 0.45, name: "click" }, { t: T.weaker, name: "ding" }, { t: T.sudden + 0.4, name: "thud" }, { t: T.robots, name: "pop" }, { t: T.d100, name: "pluck1" }, { t: T.d200, name: "pluck2" }, { t: T.d300, name: "pluck3" },
    { t: T.two - 0.35, name: "pop" }, { t: T.a90 - 0.05, name: "tick" }, { t: T.surprise, name: "chime" }, { t: T.p38, name: "pluck4" }, { t: T.loves - 0.3, name: "chime" },
  ];
};
export const TICKLE: StudioDef = { id: "TickleSelf3D", short: "tickle_self", raw: RAW, Scene, cues, ownTitle: ["hook", "predict", "friend", "robot", "delay", "rotate", "fights", "takeaway"] };
