// hangover: what helps, and what does not? (03_shorts/hangover: script, FACTS.md). 3D studio (DECISIONS #77, #81); replaces the Manim scene of v1.
// The hangover is a lodger: `Khum`, a small red creature that moves in on the hero's head with a suitcase and a dhol (the Armenian drum) and plays on it.
// What helps and what does not is what the creature does about it. Third direction, 31 Dec 2026, for script v5 (practical advice first).
//   hook      it lands on the sleeping head, everything jumps; water, beer and khash each get a "?", then the stamp; what is hidden in the hero's lap?
//   trick     the napkin comes off: a glass of water; vodka and water in turns, the creature shrinks with every water; caught, a red card, «ժուլիկություն»
//   water     it dives into the glass and floats in a swim ring; the Japanese inn, 13 men on two evenings; two equal hangovers; a bottle of vodka finds no free glass
//   food      the same glass on an empty and on a full stomach, and the level of alcohol in two tubes
//   beer      it loves the mug; at the party it waited on its suitcase and moved in when the alcohol was nearly gone; it is stretched from 1 to 2 January
//   pills     the stall with miracle powders; 21 jars on a shelf that wobbles; the liver's boiler room
//   khash     the star; the drawer with 0 trials; an empty pair of scales; everybody volunteers
//   morning   on the sofa: water, something light, sleep; no driving; a day goes by outside and it packs
//   closing   khash because it is good (the creature eats too); last night: a hand over the glass, and the creature on the window sill turns back into the snow
// Colours: red = the hangover, amber = alcohol, blue = water, gold = khash. The levels in the tubes, the creature's size and its stretching are drawn schemes,
// not data. 13 men and 21 jars are counted.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Tube, clay, fade, gloss, joints, metal, screenOf, shotAt } from "./studio";
import type { ToyLook, ToyPose, View } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft, vapour } from "./parts/air";
import { Eyes, faceFor } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies } from "./parts/folk";
import { Stamp } from "./parts/labels";
import { BX, Built, CY, SP, build, hexMix, once, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Page, Words, withFont } from "./parts/paint";
import { Person, palm, sit } from "./parts/person";
import type { HandSpec, PersonP } from "./parts/person";
import { Chair, Clock, CoatFront, CoatSkirt, Glasses } from "./parts/things";
import { Ararat, Flakes, Hat, Sky } from "./parts/winter";
import RAW from "../data/hangover.json";

const RED = "#E0443E", DARK = "#A32830", AMBER = "#F0A22E", WATER = "#4FB4F0", GOLD = "#FFD43B";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const FRIENDS: ToyLook[] = [{ top: "#8A78A8", hair: "#8A5A35", style: "bob", logo: false }, { top: "#7FA36B", hair: "#2C2430", style: "short", logo: false }, { top: "#F2C230", hair: "#6B3A2E", style: "bun", logo: false }, { top: "#C9765A", hair: "#4A3428", style: "short", logo: false }];
const GRANNY: ToyLook = { top: "#8E5FA8", legs: "#5B4A6E", hair: "#D9D4DC", style: "bun", logo: false }, GRANDPA: ToyLook = { top: "#5F7F9E", legs: "#4A4F66", hair: "#CFCBD2", style: "short", logo: false };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const frac = (x: number) => ((x % 1) + 1) % 1;
const mix = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const BEAT = 3.4; // blows on the dhol a second
const hit = (t: number) => Math.exp(-5 * frac(t * BEAT)); // 1 at each blow, then it rings out
const hopAt = (t: number, d: number, h: number) => { const u = frac(t * BEAT * 0.5 + d); return h * 4 * u * (1 - u); };

const times = (S: Timeline) => ({
  boom: S.at("hook", "պայթում"), water0: S.at("hook", "Ջուր"), jer0: S.at("hook", "Ջերմո՞ւկ"), beer0: S.at("hook", "գարեջո՞ւր"), khash0: S.at("hook", "խաշ"), none: S.at("hook", "Խումհարի"), proven: S.at("hook", "ապացուցված"), secret: S.at("hook", "Բայց"), hnark: S.at("hook", "հնարք"), still: S.at("hook", "դեռ"), glance: S.at("hook", "ցանկալի"), noticed: S.at("hook", "չբռնեն"),
  trick: S.beat("trick"), each: S.at("trick", "ամեն"), cup: S.at("trick", "բաժակից"), wat: S.at("trick", "ջուր"), jer: S.at("trick", "Ջերմուկ"), ifC: S.at("trick", "Եթե"), caught: S.at("trick", "բռնեն"), some: S.at("trick", "ոմանք"), cheat: S.at("trick", "ժուլիկություն"), letThem: S.at("trick", "Թող"),
  water: S.beat("water"), anti: S.at("water", "հակաթույն"), japan: S.at("water", "Ճապոնիայում"), men: S.at("water", "13"), sake: S.at("water", "սակե"), ev1: S.at("water", "մի"), ev2: S.at("water", "մյուսը"), litre: S.at("water", "լիտր"), result: S.at("water", "Խումհարի"), nodiff: S.at("water", "տարբերություն"), small: S.at("water", "Փորձը"), same: S.at("water", "նույնքան", 1), saves: S.at("water", "չի"), room: S.at("water", "Գաղտնիքն"), sip: S.at("water", "Ջերմուկ"), vodka: S.at("water", "օղի"),
  food: S.beat("food"), hungry: S.at("food", "սոված"), full: S.at("food", "կուշտ"), sameCup: S.at("food", "նույն"), inBlood: S.at("food", "արյանդ"), lessA: S.at("food", "քիչ"),
  beer: S.beat("beer"), odd: S.at("beer", "Տարօրինակ"), worst: S.at("beer", "խումհարն"), drunk: S.at("beer", "հարբած"), blood: S.at("beer", "արյանդ"), gone: S.at("beer", "մնացել"), one: S.at("beer", "Առավոտյան"), light: S.at("beer", "թեթևանաս"), notLong: S.at("beer", "բայց", 1), fresh: S.at("beer", "նոր"), more: S.at("beer", "խումհարը"),
  pills: S.beat("pills"), magic: S.at("pills", "հրաշք"), sci: S.at("pills", "Գիտնականները"), n21: S.at("pills", "21"), all: S.at("pills", "բոլոր"), quality: S.at("pills", "որակը"), low: S.at("pills", "ցածր"), para: S.at("pills", "Պարացետամոլ"), alc: S.at("pills", "ալկոհոլի"), harm: S.at("pills", "վնասել"), liver: S.at("pills", "լյարդդ"),
  khash: S.beat("khash"), khashW: S.at("khash", "խա՞շը"), search: S.at("khash", "Փնտրեցինք"), found: S.at("khash", "չգտանք"), so: S.at("khash", "Այսինքն"), helps: S.at("khash", "օգնում", 0), helpsNot: S.at("khash", "չի"), volunteers: S.at("khash", "Կամավորներ"),
  morning: S.beat("morning"), late: S.at("morning", "ո՞ւշ"), thirst: S.at("morning", "Ծարավդ"), wat2: S.at("morning", "ջրով"), jer2: S.at("morning", "Ջերմուկով"), bite: S.at("morning", "թեթև"), sleep: S.at("morning", "քնիր"), wheel: S.at("morning", "Ղեկին"), dont: S.at("morning", "մի՛"), focus: S.at("morning", "արյանդ"), rest: S.at("morning", "Մնացածը"), timeW: S.at("morning", "ժամանակի"), day: S.at("morning", "խումհարը"), longerDay: S.at("morning", "մեկ"), passes: S.at("morning", "անցնում"),
  danger: S.beat("danger"), wake: S.at("danger", "արթնացնել"), breath: S.at("danger", "դանդաղ"), notMe: S.at("danger", "խումհար"), call: S.at("danger", "Իսկույն"), stay: S.at("danger", "մենակ"),
  close: S.beat("closing"), tasty: S.at("closing", "համեղ"), notCure: S.at("closing", "ոչ"), onlyCure: S.at("closing", "միակ"), eve: S.at("closing", "երեկ", 0), less: S.at("closing", "քիչ"), end: S.beat("closing").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the creature
type Mouth = "grin" | "laugh" | "flat" | "sad" | "o" | "sleep" | "smile";
type KhumP = { t: number; at?: V3; yaw?: number; roll?: number; pitch?: number; s?: number; play?: number; hands?: [V3, V3]; look?: [number, number]; lids?: number | [number, number]; mouth?: Mouth; brow?: number; squash?: number; walk?: number; seated?: boolean; hearts?: number; children?: React.ReactNode };
const R3 = () => clay(RED, { rough: 0.42, coat: 0.3 }), D3 = () => clay(DARK, { rough: 0.5 }), INK = () => gloss("#2B2530"), WHITE = () => clay("#FFFFFF", { rough: 0.3 });
// the dhol: a two-headed drum, its axis along x
const dholGeo = () => build("hk-dhol", () => [
  { g: CY(0.072, 0.15, 28), c: "#B06B38", rot: [0, 0, Math.PI / 2] }, { g: CY(0.067, 0.172, 28), c: "#F6E9D0", rot: [0, 0, Math.PI / 2] },
  ...[-0.072, 0.072].map((x): Part => ({ g: CY(0.0795, 0.02, 28), c: "#6B3A22", at: [x, 0, 0], rot: [0, 0, Math.PI / 2] })),
  ...Array.from({ length: 12 }, (_, i): Part => { const a = (i / 12) * Math.PI * 2, b = ((i + 0.5) / 12) * Math.PI * 2, q = i % 2 ? 1 : -1, r = 0.0765; return stick([-0.066 * q, Math.cos(a) * r, Math.sin(a) * r], [0.066 * q, Math.cos(b) * r, Math.sin(b) * r], 0.004, 0.004, "#F4EAD8"); }),
]);
const lashGeo = () => once("hk-lash", () => new THREE.TorusGeometry(1.0, 0.085, 8, 28, Math.PI).rotateX(Math.PI / 2));
const lidGeo = () => once("hk-lid", () => new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2));
const HEARTP: [number, number][] = [[0, -0.95], [0.72, -0.18], [0.95, 0.35], [0.62, 0.8], [0.18, 0.68], [0, 0.38], [-0.18, 0.68], [-0.62, 0.8], [-0.95, 0.35], [-0.72, -0.18]];
const Khum: React.FC<KhumP> = ({ t, at = [0, 0, 0], yaw = 0, roll = 0, pitch = 0, s = 1, play = 0, hands, look = [0, 0], lids = 0, mouth = "grin", brow = 1, squash = 0, walk, seated, hearts = 0, children }) => {
  if (s <= 0.02) return null;
  const red = R3(), dark = D3(), ink = INK(), sq = 1 - squash - (play > 0.5 ? 0.07 * hit(t) : 0), L = typeof lids === "number" ? [lids, lids] : lids;
  const drumHand = (q: number): V3 => { const u = Math.pow(Math.sin(Math.PI * frac(t * BEAT * 0.5 + (q > 0 ? 0.5 : 0))), 0.8); return [q * lerp(0.108, 0.19, u), lerp(0.062, 0.25, u), lerp(0.175, 0.11, u)]; };
  const idle = (q: number): V3 => [q * 0.19, 0.075 + 0.006 * Math.sin(t * 3 + q), 0.07];
  const H = [-1, 1].map((q, i): V3 => play > 0.5 ? drumHand(q) : hands ? hands[i] : idle(q));
  const step = (q: number) => walk === undefined ? [0, 0] : [Math.max(0, Math.sin(walk * Math.PI * 2 + (q > 0 ? Math.PI : 0))) * 0.035, Math.cos(walk * Math.PI * 2 + (q > 0 ? Math.PI : 0)) * 0.05];
  const bob = walk === undefined ? 0 : 0.012 * Math.abs(Math.sin(walk * Math.PI * 2));
  return (
    <group position={at} rotation={[pitch, yaw, roll]} scale={s}>
      {[-1, 1].map((q) => <Ball key={q} at={seated ? [q * 0.075, 0.03, 0.15] : [q * 0.072, 0.024 + step(q)[0], 0.045 + step(q)[1]]} r={[0.048, 0.027, 0.062]} mat={dark} />)}
      <group position={[0, bob + (seated ? -0.012 : 0), 0]} scale={[1 + 0.4 * (1 - sq), sq, 1 + 0.4 * (1 - sq)]}>
        <Ball at={[0, 0.176, 0]} r={[0.16, 0.158, 0.136]} mat={red} />
        <Ball at={[0, 0.118, 0.048]} r={[0.105, 0.09, 0.096]} mat={clay("#F27B66", { rough: 0.5, coat: 0.2 })} />
        <Tube name="hk-tail" pts={[[0, 0.08, -0.11], [0.06, 0.05, -0.2], [0.17, 0.08, -0.21], [0.2, 0.19, -0.18]]} r={0.013} mat={red} /><mesh position={[0.2, 0.215, -0.18]} material={dark} castShadow><coneGeometry args={[0.034, 0.062, 16]} /></mesh>
        {[-1, 1].map((q, i) => (
          <group key={q}>
            <Seg a={[q * 0.075, 0.3, 0]} b={[q * 0.118, 0.36, 0]} r={0.032} r2={0.021} mat={dark} /><Seg a={[q * 0.118, 0.36, 0]} b={[q * 0.106, 0.415, 0.012]} r={0.021} r2={0.007} mat={dark} />
            <Ball at={[q * 0.054, 0.232, 0.1]} r={[0.047, 0.053, 0.032]} mat={WHITE()} shadow={false} />
            {hearts > 0.02 ? <group position={[q * 0.054, 0.232, 0.13]} scale={[0.04 * hearts, 0.04 * hearts, 0.02]}><Puff name="hk-heart" pts={HEARTP} at={[0, 0, -0.1]} depth={0.3} bevel={0.2} mat={clay("#F0567F", { rough: 0.3, emissive: "#F0567F", glow: 0.3 })} shadow={false} /></group>
              : <><Ball at={[q * 0.049 + look[0] * 0.02, 0.227 + look[1] * 0.02, 0.124]} r={[0.022, 0.027, 0.013]} mat={ink} shadow={false} /><Ball at={[q * 0.049 + look[0] * 0.02 + 0.008, 0.239 + look[1] * 0.02, 0.1345]} r={0.0062} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} /></>}
            <group position={[q * 0.054, 0.232, 0.1]} scale={[0.0505, 0.0565, 0.0435]}><group rotation={[lerp(-1.15, 0.8, clamp01(L[i])), 0, 0]}><mesh geometry={lidGeo()} material={red} />{L[i] > 0.1 ? <mesh geometry={lashGeo()} material={ink} /> : null}</group></group>
            <Seg a={[q * 0.018, 0.29 - 0.016 * brow, 0.122]} b={[q * 0.1, 0.29 + 0.018 * brow, 0.1]} r={0.0105} mat={ink} shadow={false} />
          </group>
        ))}
        <group position={[0, 0.03, 0]}>{mouth === "grin" ? <><Puff name="hk-grin" pts={[[-0.078, 0.133], [-0.04, 0.118], [0, 0.113], [0.04, 0.118], [0.078, 0.133], [0.055, 0.092], [0, 0.072], [-0.055, 0.092]]} at={[0, 0, 0.112]} depth={0.012} bevel={0.008} mat={gloss("#5E1622")} shadow={false} /><Puff name="hk-teeth" pts={[[-0.066, 0.127], [-0.036, 0.115], [0, 0.11], [0.036, 0.115], [0.066, 0.127], [0.046, 0.102], [0, 0.092], [-0.046, 0.102]]} at={[0, 0, 0.13]} depth={0.006} bevel={0.005} mat={WHITE()} shadow={false} /></>
          : mouth === "laugh" ? <><Puff name="hk-laugh" pts={[[-0.075, 0.14], [0, 0.134], [0.075, 0.14], [0.058, 0.078], [0, 0.05], [-0.058, 0.078]]} at={[0, 0, 0.11]} depth={0.014} bevel={0.01} mat={gloss("#5E1622")} shadow={false} /><RBox at={[0, 0.129, 0.142]} size={[0.1, 0.016, 0.012]} r={0.005} mat={WHITE()} shadow={false} /><Ball at={[0, 0.076, 0.138]} r={[0.03, 0.016, 0.01]} mat={clay("#F27B8C")} shadow={false} /></>
            : mouth === "o" ? <Ball at={[0, 0.105, 0.138]} r={[0.022, 0.026, 0.012]} mat={gloss("#5E1622")} shadow={false} />
              : <Tube name={`hk-m-${mouth}`} pts={mouth === "sad" ? [[-0.05, 0.092, 0.134], [0, 0.113, 0.141], [0.05, 0.092, 0.134]] : mouth === "smile" ? [[-0.05, 0.118, 0.134], [0, 0.097, 0.141], [0.05, 0.118, 0.134]] : mouth === "sleep" ? [[-0.022, 0.108, 0.139], [0, 0.103, 0.141], [0.022, 0.108, 0.139]] : [[-0.045, 0.107, 0.136], [0, 0.107, 0.142], [0.045, 0.107, 0.136]]} r={0.0095} mat={ink} shadow={false} />}</group>
      </group>
      {play > 0.02 ? <Built g={dholGeo()} at={[0, 0.056, 0.185]} scale={0.86 * play} mat={painted(0.6, { coat: 0.2 })} /> : null}
      {[-1, 1].map((q, i) => { const S: V3 = [q * 0.13, 0.17 * sq + bob, 0.035], h = H[i], e: V3 = [(S[0] + h[0]) / 2 + q * 0.035, (S[1] + h[1]) / 2 - 0.018, (S[2] + h[2]) / 2]; return <group key={q}><Seg a={S} b={e} r={0.023} mat={red} /><Seg a={e} b={h} r={0.022} mat={red} /><Ball at={h} r={0.033} mat={dark} /></group>; })}
      {children}
    </group>
  );
};
// the same creature as one small mesh, for crowds
const miniGeo = () => build("hk-mini", () => [
  { g: SP(1), c: RED, at: [0, 0.176, 0], s: [0.16, 0.158, 0.136] }, { g: SP(1), c: "#F27B66", at: [0, 0.115, 0.05], s: [0.105, 0.082, 0.094] },
  ...[-1, 1].flatMap((q): Part[] => [stick([q * 0.075, 0.3, 0], [q * 0.118, 0.36, 0], 0.036, 0.024, DARK), stick([q * 0.116, 0.35, 0], [q * 0.104, 0.42, 0.01], 0.024, 0.006, DARK), { g: SP(1), c: "#FFFFFF", at: [q * 0.054, 0.232, 0.1], s: [0.047, 0.053, 0.032] }, { g: SP(1), c: "#2B2530", at: [q * 0.049, 0.227, 0.126], s: [0.022, 0.027, 0.013] },
    stick([q * 0.018, 0.274, 0.125], [q * 0.1, 0.308, 0.102], 0.0125, 0.0125, "#2B2530"), { g: SP(1), c: DARK, at: [q * 0.072, 0.024, 0.045], s: [0.048, 0.027, 0.062] }, stick([q * 0.13, 0.17, 0.035], [q * 0.115, 0.08, 0.17], 0.024, 0.022, RED), { g: SP(1), c: DARK, at: [q * 0.115, 0.08, 0.18], s: [0.034, 0.034, 0.034] }]),
  { g: SP(1), c: "#5E1622", at: [0, 0.146, 0.13], s: [0.056, 0.019, 0.018] }, { g: CY(0.062, 0.14, 18), c: "#B06B38", at: [0, 0.06, 0.19], rot: [0, 0, Math.PI / 2] }, { g: CY(0.057, 0.16, 18), c: "#F6E9D0", at: [0, 0.06, 0.19], rot: [0, 0, Math.PI / 2] },
]);
const Minis: React.FC<{ items: { p: V3; s: number; yaw?: number }[] }> = ({ items }) => <Copies geo={miniGeo()} mat={painted(0.5, { coat: 0.25 })} items={items} />;
// a blow one can see: short yellow strokes round a point, facing the camera
const Bang: React.FC<{ at: V3; t: number; r: number; k?: number; yaw?: number }> = ({ at, t, r, k = 1, yaw = 0 }) => {
  const h = hit(t), u = frac(t * BEAT);
  if (k < 0.05 || h < 0.16) return null;
  return <group position={at} rotation={[0, yaw, 0]} scale={r * (0.92 + 0.3 * u) * k}>{Array.from({ length: 9 }, (_, i) => { const a = lerp(-0.35, Math.PI + 0.35, i / 8), q = 1 + 0.12 * (i % 2); return <Seg key={i} a={[Math.cos(a) * q, Math.sin(a) * q, 0]} b={[Math.cos(a) * (q + 0.3 * (1 - 0.6 * u)), Math.sin(a) * (q + 0.3 * (1 - 0.6 * u)), 0]} r={0.036} mat={clay(GOLD, { emissive: GOLD, glow: 0.7 })} shadow={false} />; })}</group>;
};
const caseGeo = () => build("hk-case", () => [{ g: BX(0.24, 0.15, 0.085, 0.02), c: "#9A6238", at: [0, 0.08, 0] }, { g: BX(0.246, 0.012, 0.09), c: "#5E3A22", at: [0, 0.095, 0] }, ...[-0.07, 0.07].map((x): Part => ({ g: BX(0.022, 0.155, 0.091, 0.006), c: "#6E4427", at: [x, 0.08, 0] })), stick([-0.035, 0.155, 0], [-0.03, 0.185, 0], 0.007, 0.007, "#4A2E1C"), stick([0.035, 0.155, 0], [0.03, 0.185, 0], 0.007, 0.007, "#4A2E1C"), stick([-0.035, 0.185, 0], [0.035, 0.185, 0], 0.008, 0.008, "#4A2E1C"), { g: SP(1), c: "#F2C230", at: [0.0, 0.05, 0.044], s: [0.022, 0.022, 0.003] }, { g: BX(0.04, 0.03, 0.004), c: "#5B8DEF", at: [0.1, 0.12, 0.0435] }]);
const Case: React.FC<{ at: V3; s?: number; yaw?: number; roll?: number }> = ({ at, s = 1, yaw = 0, roll = 0 }) => <Built g={caseGeo()} at={at} rot={[0, yaw, roll]} scale={s} mat={painted(0.6)} />;
const NightCap: React.FC = () => <group position={[0, 0.318, -0.01]} rotation={[-0.1, 0, -0.25]}><mesh position={[0, 0.07, 0]} material={clay("#5B8DEF", { rough: 0.9 })} castShadow><coneGeometry args={[0.1, 0.18, 28]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { rough: 0.95 })}><torusGeometry args={[0.092, 0.022, 12, 32]} /></mesh><Ball at={[0.0, 0.17, 0]} r={0.032} mat={clay("#FFFFFF", { rough: 0.95 })} /></group>;
const Zz: React.FC<{ t: number; at: V3; s?: number }> = ({ t, at, s = 1 }) => <group position={at} scale={s}>{[0, 1, 2].map((i) => { const u = frac(t * 0.5 + i / 3), k = Math.sin(Math.PI * u), x = 0.06 + 0.16 * u, y = 0.04 + 0.3 * u, w = 0.028 + 0.022 * u, m = clay("#FFFFFF", { rough: 0.5, emissive: "#FFFFFF", glow: 0.3 }); return k < 0.12 ? null : <group key={i} position={[x, y, 0]} scale={k}><Seg a={[-w, w, 0]} b={[w, w, 0]} r={0.0085} mat={m} shadow={false} /><Seg a={[w, w, 0]} b={[-w, -w, 0]} r={0.0085} mat={m} shadow={false} /><Seg a={[-w, -w, 0]} b={[w, -w, 0]} r={0.0085} mat={m} shadow={false} /></group>; })}</group>;

// ================================================================ people: the kit's figure with hands and with eyes that turn
const Guy: React.FC<PersonP & { eyes?: EyesP; bags?: number }> = ({ eyes = {}, bags = 0, pose, look, onHead, ...p }) => (
  <Person {...p} look={look} pose={{ ...pose, face: faceFor(pose.face) }} onHead={<><Eyes skin={look.skin} iris="#6B4A2E" {...eyes} />{bags > 0.05 ? [-1, 1].map((q) => <Ball key={q} at={[q * 0.079, -0.042, 0.169]} r={[0.043, 0.014, 0.02]} rot={[0.3, q * 0.35, 0]} mat={fade("#9A7FA8", 0.6 * bags)} shadow={false} />) : null}{onHead}</>} />
);
const HEADHANDS: HandSpec[] = [{ i: 0, dir: [0.2, 1, -0.1], up: [-1, 0.1, 0.2], pose: "flat" }, { i: 1, dir: [-0.2, 1, -0.1], up: [1, 0.1, 0.2], pose: "flat" }];
const headTop = (pose: ToyPose, at: V3, dy = 0.25): V3 => { const h = joints(pose).head; return [at[0] + h.x, at[1] + h.y + dy, at[2] + h.z]; };
const PartyHat: React.FC = () => <group position={[0, 0.24, 0]} rotation={[0, 0, -0.14]}><mesh material={clay("#8A5FC2")} castShadow position={[0, 0.13, 0]}><coneGeometry args={[0.11, 0.28, 28]} /></mesh><Swarm shadow={false} mat={clay(GOLD)} pts={Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, y = 0.02 + i * 0.018, r = 0.108 * (1 - (y + 0.01) / 0.28); return { p: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, r: 0.012 }; })} /><Ball at={[0, 0.28, 0]} r={0.034} mat={clay(GOLD)} /></group>;

// ================================================================ things to drink and eat
const GLASS: [number, number][] = [[0, 0], [0.036, 0], [0.045, 0.14], [0.041, 0.14], [0.033, 0.008], [0, 0.008]];
const WaterGlass: React.FC<{ at: V3; s?: number; k?: number; c?: string }> = ({ at, s = 1, k = 0.8, c = WATER }) => <group position={at} scale={s}>{k > 0.03 ? <group scale={[1, k, 1]}><Lathe at={[0, 0.006, 0]} name="ho-wat" pts={[[0, 0], [0.032, 0], [0.041, 0.13], [0, 0.13]]} mat={clay(c, { opacity: 0.75, rough: 0.06, coat: 0.6 })} /></group> : null}<Lathe at={[0, 0, 0]} name="ho-glass" pts={GLASS} mat={clay("#D8EEF8", { opacity: 0.42, rough: 0.04, coat: 1, env: 1.5 })} /></group>;
const Beer: React.FC<{ at: V3; s?: number; k?: number; t: number }> = ({ at, s = 1, k = 1, t }) => (
  <group position={at} scale={s}>
    {k > 0.03 ? <group scale={[1, k, 1]}><Lathe at={[0, 0.012, 0]} name="ho-beer" pts={[[0, 0], [0.052, 0], [0.054, 0.15], [0, 0.15]]} mat={clay("#EE9A1C", { rough: 0.2, coat: 0.6, emissive: AMBER, glow: 0.3 })} /></group> : null}
    <Swarm mat={clay("#FFF8EA", { rough: 0.9 })} pts={Array.from({ length: 15 }, (_, i) => ({ p: [0.041 * Math.cos(i * 2.4) * (i > 2 ? 1 : 0.3), 0.012 + 0.15 * k + 0.01 + 0.012 * (i % 3), 0.041 * Math.sin(i * 2.4) * (i > 2 ? 1 : 0.3)] as V3, r: 0.02 }))} />
    <Swarm shadow={false} pts={Array.from({ length: 10 }, (_, i) => { const u = frac(t * 0.5 + i * 0.1); return { p: [0.05 * Math.cos(i * 2.1), 0.02 + 0.14 * u * k, 0.05 * Math.sin(i * 2.1)] as V3, r: 0.0035 }; })} mat={clay("#FFF3CF")} />
    <Lathe at={[0, 0, 0]} name="ho-mug" pts={[[0, 0], [0.058, 0], [0.061, 0.18], [0.056, 0.18], [0.053, 0.012], [0, 0.012]]} mat={clay("#E8F3F8", { opacity: 0.18, rough: 0.05, coat: 1, env: 1.2 })} />
    <mesh position={[0.075, 0.095, 0]} material={clay("#D8E8F0", { opacity: 0.7, rough: 0.1, coat: 1 })}><torusGeometry args={[0.042, 0.011, 12, 32]} /></mesh>
  </group>
);
const BottleW: React.FC<{ at: V3; c: string; s?: number; tilt?: number; label?: string }> = ({ at, c, s = 1, tilt = 0, label = "#F4EAD8" }) => (
  <group position={at} rotation={[0, 0, tilt]} scale={s}><Lathe at={[0, 0, 0]} name="ho-bot" pts={[[0, 0], [0.046, 0], [0.048, 0.01], [0.048, 0.19], [0.036, 0.235], [0.0165, 0.265], [0.0165, 0.325], [0.02, 0.33], [0.02, 0.345], [0, 0.345]]} mat={gloss(c, { rough: 0.15, coat: 1 })} /><mesh position={[0, 0.11, 0]} material={clay(label)}><cylinderGeometry args={[0.0492, 0.0492, 0.085, 32]} /></mesh></group>
);
const Wine: React.FC<{ at: V3; s?: number; c?: string; k?: number; tilt?: number }> = ({ at, s = 1, c = "#A8324A", k = 1, tilt = 0 }) => <group position={at} rotation={[0, 0, tilt]} scale={s}><Lathe at={[0, 0, 0]} name="ho-wg" pts={[[0, 0], [0.036, 0.002], [0.034, 0.006], [0.006, 0.01], [0.005, 0.075], [0.03, 0.095], [0.042, 0.13], [0.036, 0.17], [0.033, 0.17], [0.038, 0.13], [0, 0.088]]} mat={clay("#E3F1F7", { opacity: 0.45, rough: 0.05, coat: 1, env: 1.4 })} />{k > 0.03 ? <group position={[0, 0.09, 0]} scale={[1, k, 1]}><Lathe at={[0, 0, 0]} name="ho-wine" pts={[[0, 0], [0.027, 0.006], [0.037, 0.036], [0, 0.036]]} mat={gloss(c, { opacity: 0.9 })} /></group> : null}</group>;
// khash: amber broth in a clay bowl with a band of ornament, a trotter, shreds of meat, garlic, greens
const khashIn = () => build("hk-khash", () => [
  // pieces of trotter: lumps of two or three, pale skin on one side, darker meat on the other
  ...([[-0.066, -0.03, 0.4], [0.0, -0.068, 1.3], [0.064, -0.028, 2.2], [0.05, 0.05, 0.2], [-0.046, 0.05, 2.7]] as [number, number, number][]).flatMap(([x, z, q], i): Part[] => { const c = Math.cos(q), n = Math.sin(q), at = (d: number, e: number, y: number): V3 => [x + d * c + e * n, y, z - d * n + e * c]; return [{ g: SP(1), c: "#C98F70", at: at(0, 0, 0.0855), s: [0.043, 0.02, 0.027], rot: [0.1, q, 0.1] }, { g: SP(1), c: "#EBCDB4", at: at(-0.022, 0.004, 0.0905), s: [0.025, 0.02, 0.024], rot: [0, q, 0.3] }, { g: SP(1), c: i % 2 ? "#D9A98C" : "#B97C5E", at: at(0.026, -0.006, 0.089), s: [0.022, 0.017, 0.02], rot: [0, q, -0.2] }, { g: BX(1, 1, 1, 0), c: "#A96A50", at: at(0.004, 0.006, 0.1035), rot: [0.1, q + 0.5, 0.1], s: [0.026, 0.004, 0.006] }]; }),
  // crushed garlic in the middle
  ...Array.from({ length: 9 }, (_, i): Part => ({ g: SP(1), c: i % 3 ? "#FFFCF2" : "#F4ECD8", at: [0.018 * Math.cos(i * 2.4) * (i ? 1 : 0), 0.089 + 0.004 * (i % 3), 0.006 + 0.016 * Math.sin(i * 2.4) * (i ? 1 : 0)], s: [0.012, 0.008, 0.011] })),
  ...Array.from({ length: 13 }, (_, i): Part => ({ g: CY(1, 1, 14), c: i % 3 ? "#F2B84A" : "#FFDE8A", at: [0.115 * Math.cos(i * 2.4) * (0.55 + 0.45 * random(`ko${i}`)), 0.0845, 0.115 * Math.sin(i * 2.4) * (0.55 + 0.45 * random(`kp${i}`))], s: [0.008 + 0.008 * random(`kq${i}`), 0.002, 0.008 + 0.008 * random(`kq${i}`)] })),
  ...Array.from({ length: 26 }, (_, i): Part => ({ g: BX(1, 1, 1), c: i % 2 ? "#4F9A3E" : "#7DBB58", at: [0.112 * Math.sqrt((i + 0.5) / 26) * Math.cos(i * 2.4), i % 3 ? 0.107 : 0.088, 0.112 * Math.sqrt((i + 0.5) / 26) * Math.sin(i * 2.4)], rot: [0.15, i, 0.2], s: [0.015, 0.003, 0.007] })),
]);
const khashBand = () => build("hk-kband", () => Array.from({ length: 20 }, (_, i): Part => { const a = (i / 20) * Math.PI * 2, r = 0.1505; return { g: BX(0.022, 0.022, 0.006), c: i % 2 ? "#F4DDB0" : "#F2B53C", at: [Math.sin(a) * r, 0.076, Math.cos(a) * r], rot: [-0.55, a, Math.PI / 4] }; }));
const KhashBowl: React.FC<{ at: V3; s?: number; t: number; steam?: number; big?: boolean }> = ({ at, s = 1, t, steam = 1, big }) => s <= 0.03 ? null : (
  <group position={at} scale={s}>
    <Lathe at={[0, 0, 0]} name="ho-bowl" pts={[[0, 0], [0.07, 0], [0.08, 0.012], [0.135, 0.05], [0.165, 0.105], [0.157, 0.107], [0.125, 0.055], [0, 0.03]]} mat={gloss("#A8452F", { rough: 0.35 })} /><Built g={khashBand()} shadow={false} />
    <mesh position={[0, 0.083, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#F0D28E", { rough: 0.12, coat: 0.9, env: 0.9 })} receiveShadow><circleGeometry args={[0.149, 48]} /></mesh><Built g={khashIn()} mat={painted(0.4, { coat: 0.4 })} />
    {steam > 0.02 && s > 0.6 ? <Soft pts={vapour(t, big ? 34 : 14, "khash", [0, 0.13, 0], [0.2, 0.03, 0.12], big ? 0.55 : 0.34, big ? 0.075 : 0.055, (big ? 0.62 : 0.5) * steam * clamp01((s - 0.6) / 0.35), 0.4)} color="#FFFFFF" /> : null}
  </group>
);
// its company: lavash, garlic, radish, greens, salt
const khashSet = (n: string, x: number) => build(`hk-kset${n}`, () => [
  ...Array.from({ length: 4 }, (_, i): Part => ({ g: BX(0.32 - 0.012 * i, 0.016, 0.24 - 0.01 * i, 0.007), c: i % 2 ? "#EFD9AE" : "#F6E6C4", at: [-x, 0.011 + 0.018 * i, 0.1], rot: [0.02 * (i % 2), 0.22 - 0.11 * i, 0.015 * (i % 3)] })),
  ...Array.from({ length: 9 }, (_, i): Part => ({ g: CY(1, 1, 10), c: "#C58E52", at: [-x + (random(`lv${i}`) - 0.5) * 0.24, 0.0745, 0.1 + (random(`lz${i}`) - 0.5) * 0.16], s: [0.011, 0.003, 0.009] })),
  ...[[0, 0.02], [0.085, 0.07]].flatMap(([dx, z]): Part[] => [{ g: SP(1), c: "#FFFAF0", at: [x + dx, 0.032, z], s: [0.042, 0.034, 0.042] }, ...Array.from({ length: 5 }, (_, i): Part => ({ g: SP(1), c: "#F1E6D6", at: [x + dx + 0.022 * Math.cos(i * 1.257), 0.03, z + 0.022 * Math.sin(i * 1.257)], s: [0.021, 0.031, 0.021] })), stick([x + dx, 0.055, z], [x + dx + 0.012, 0.095, z], 0.009, 0.005, "#E9D9BC")]),
  ...[[0.02, 0.15], [0.1, 0.165], [0.06, 0.2]].flatMap(([dx, z]): Part[] => [{ g: SP(1), c: "#D7265A", at: [x + dx, 0.028, z], s: [0.03, 0.029, 0.03] }, ...[-1, 0, 1].map((q): Part => stick([x + dx, 0.05, z], [x + dx + 0.03 * q, 0.1, z - 0.03], 0.004, 0.012, "#5FA04A"))]),
  ...Array.from({ length: 12 }, (_, i): Part => stick([x + 0.16, 0.014, -0.05], [x + 0.02 + 0.014 * i, 0.03 + 0.016 * (i % 3), -0.2 + 0.012 * (i % 4)], 0.005, 0.016, i % 3 ? "#5FA04A" : "#3F8A3C")),
  { g: CY(0.04, 0.03, 20, 0.05), c: "#5B8DEF", at: [-x + 0.02, 0.016, -0.14] }, { g: SP(1), c: "#FFFFFF", at: [-x + 0.02, 0.032, -0.14], s: [0.042, 0.014, 0.042] },
]);

// ================================================================ the home on New Year's morning
const WX = 1.02, WY = 1.8, WW = 1.2, WH = 1.24, WZ = -1.8, TY = 0.76;
const wallGeo = () => build("hk-wall", () => {
  const p: Part[] = [], up = "#A9CBDD", low = "#7CABC6", x0 = -5, x1 = 5, top = 4.4, l = WX - WW / 2, r = WX + WW / 2, b = WY - WH / 2, tp = WY + WH / 2;
  const box = (a: number, c: number, y0: number, y1: number, col: string, z = 0) => p.push({ g: BX(1, 1, 1), c: col, at: [(a + c) / 2, (y0 + y1) / 2, WZ - 0.06 + z], s: [c - a, y1 - y0, 0.12] });
  box(x0, l, 0.95, top, up); box(r, x1, 0.95, top, up); box(l, r, tp, top, up); box(l, r, 0.95, b, up); box(x0, x1, 0, 0.95, low);
  box(x0, x1, 0.93, 0.985, "#F6FAFB", 0.02); box(x0, x1, 0, 0.12, "#F6FAFB", 0.025);
  for (let i = 0; i < 24; i++) box(-4.9 + i * 0.41, -4.62 + i * 0.41, 0.2, 0.85, "#8BB8D0", 0.008);
  for (let i = 0; i < 34; i++) for (let j = 0; j < 11; j++) { const x = -4.9 + i * 0.29 + (j % 2) * 0.145, y = 1.12 + j * 0.3; if (x > l - 0.1 && x < r + 0.1 && y > b - 0.1 && y < tp + 0.1) continue; p.push({ g: BX(0.042, 0.042, 0.006), c: "#BEDAE7", at: [x, y, WZ + 0.001], rot: [0, 0, Math.PI / 4] }); }
  return p;
});
const frameGeo = () => build("hk-frame", () => {
  const p: Part[] = [], c = "#FFFFFF", z = WZ + 0.03;
  for (const [x, y, w, h, d] of [[0, WH / 2 + 0.03, WW + 0.2, 0.09, 0.12], [-WW / 2 - 0.03, 0, 0.09, WH, 0.12], [WW / 2 + 0.03, 0, 0.09, WH, 0.12], [0, 0, 0.055, WH, 0.07], [0, 0.26, WW, 0.045, 0.06]]) p.push({ g: BX(w, h, d, 0.012), c, at: [WX + x, WY + y, z] });
  p.push({ g: BX(WW + 0.3, 0.06, 0.24, 0.015), c, at: [WX, WY - WH / 2 - 0.03, z + 0.06] }, { g: BX(WW - 0.02, 0.07, 0.12, 0.03), c: "#F3F7FB", at: [WX, WY - WH / 2 + 0.03, WZ - 0.13] });
  // the radiator under it
  for (let i = 0; i < 11; i++) p.push({ g: BX(0.075, 0.56, 0.1, 0.025), c: "#F4F6F6", at: [WX - 0.45 + i * 0.09, 0.48, WZ + 0.12] });
  return p;
});
const curtGeo = () => build("hk-curt", () => [...[-1, 1].flatMap((q) => Array.from({ length: 5 }, (_, i): Part => ({ g: CY(0.05, 1.66, 12, 0.044), c: i % 2 ? "#F2C25A" : "#E9B143", at: [WX + q * (WW / 2 + 0.07 + i * 0.07), WY - 0.05, WZ + 0.13 + 0.018 * (i % 2)] }))), stick([WX - 1.1, WY + 0.8, WZ + 0.14], [WX + 1.1, WY + 0.8, WZ + 0.14], 0.018, 0.018, "#8A5F3F"), { g: SP(0.035), c: "#8A5F3F", at: [WX - 1.1, WY + 0.8, WZ + 0.14] }, { g: SP(0.035), c: "#8A5F3F", at: [WX + 1.1, WY + 0.8, WZ + 0.14] }]);
const floorGeo = () => build("hk-floor", () => Array.from({ length: 44 }, (_, i): Part => ({ g: BX(0.222, 0.1, 15.9), c: ["#C98F5E", "#D19A69", "#C38857", "#D6A273"][i % 4], at: [-4.8 + i * 0.226, -0.05, 6.05] })));
const roofGeo = () => build("hk-roofs", () => [[-1.5, 0.5, 0.62, "#DB9583"], [-0.98, 0.66, 0.5, "#E6AE9E"], [-0.46, 0.44, 0.56, "#EBBBA8"], [0.1, 0.6, 0.54, "#D28D86"], [0.66, 0.4, 0.58, "#E6AE9E"], [1.2, 0.62, 0.52, "#DB9583"], [1.75, 0.5, 0.6, "#EBBBA8"]].flatMap(([x, h, w, c]): Part[] => { const X = WX + (x as number), H = h as number, W = w as number; return [{ g: BX(W, H + 0.8, 0.4), c: c as string, at: [X, 1.0 + (H - 0.8) / 2, -3.1] }, { g: BX(W + 0.05, 0.075, 0.46, 0.03), c: "#F6FAFD", at: [X, 1.0 + H + 0.03, -3.1] }, { g: BX(0.07, 0.16, 0.07), c: "#B9776A", at: [X + 0.12, 1.0 + H + 0.12, -3.1] }, { g: BX(0.09, 0.04, 0.09, 0.015), c: "#F6FAFD", at: [X + 0.12, 1.0 + H + 0.21, -3.1] }]; }));
const paneGeo = () => build("hk-panes", () => Array.from({ length: 21 }, (_, i): Part => ({ g: BX(0.075, 0.11, 0.01), c: "#FFFFFF", at: [WX - 1.6 + (i % 14) * 0.255, 1.16 + 0.2 * Math.floor(i / 7) * 0.8 - (i % 3) * 0.05, -2.895] })));
const DAYSKY: [string, string, string] = ["#FDE7CE", "#CFE4F2", "#8FC2E6"], NIGHTSKY: [string, string, string] = ["#4A5796", "#2E3A78", "#1A2352"];
// what one sees through the window: Ararat over snowed-in roofs of pink tuff
const Outside: React.FC<{ t: number; n: number; snow?: boolean }> = ({ t, n, snow = true }) => (
  <><Sky c={DAYSKY} to={NIGHTSKY} k={n} /><Ararat at={[WX + 0.16, 1.32, -4.3]} s={0.037} k={lerp(1, 0.35, n)} /><Built g={roofGeo()} mat={painted(0.9, { tint: hexMix("#FFFFFF", "#6670B0", n) })} shadow={false} /><Built g={paneGeo()} mat={painted(0.5, { tint: hexMix("#6F8FB0", "#FFD27A", n), emissive: "#FFC25A", glow: Math.round(n * 10) / 10 })} shadow={false} />
    {snow ? <Flakes t={t} box={[[WX - 0.85, 1.0, -2.75], [WX + 0.85, 2.6, -2.1]]} n={46} r={0.012} v={0.22} /> : null}</>
);
const treeGeo = () => build("hk-tree", () => {
  const p: Part[] = [{ g: CY(0.06, 0.34, 14), c: "#8A5F3F", at: [0, 0.15, 0] }, { g: CY(0.2, 0.16, 20, 0.24), c: "#C94F43", at: [0, 0.08, 0] }];
  [[0.26, 0.6, 0.52], [0.55, 0.52, 0.48], [0.83, 0.43, 0.44], [1.09, 0.33, 0.42], [1.34, 0.22, 0.4]].forEach(([y, r, h], j) => { const n = 13 - j; p.push({ g: CY(r * 0.96, h, 40, 0.02), c: j % 2 ? "#3F9156" : "#378A4F", at: [0, y + h / 2, 0] }); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + j * 0.4, q = (r * Math.PI) / n; p.push({ g: SP(1), c: j % 2 ? "#3F9156" : "#378A4F", at: [Math.cos(a) * r * 0.86, y + 0.035, Math.sin(a) * r * 0.86], s: [q * 1.12, q * 0.75, q * 1.12] }); } });
  for (let i = 0; i < 20; i++) { const y = 0.33 + (i / 20) * 1.15, r = lerp(0.6, 0.16, i / 20), a = i * 2.4 + 0.5; p.push({ g: SP(0.042), c: ["#D7263D", "#F2C230", "#F4F1EA", "#5B8DEF"][i % 4], at: [Math.cos(a) * r, y, Math.sin(a) * r] }); }
  return p;
});
const Tree: React.FC<{ at: V3; t: number; s?: number; n?: number }> = ({ at, t, s = 1, n = 0 }) => (
  <group position={at} scale={s}><Built g={treeGeo()} mat={painted(0.8, { tint: hexMix("#FFFFFF", "#8088C4", n) })} />
    {[0, 1].map((o) => <Swarm key={o} shadow={false} mat={clay("#FFE9A0", { emissive: "#FFD45A", glow: Math.sin(t * 3.2 + o * Math.PI) > 0 ? 1.4 : 0.35 })} pts={Array.from({ length: 16 }, (_, i) => { const j = i * 2 + o, y = 0.3 + (j / 32) * 1.25, r = lerp(0.61, 0.14, j / 32), a = j * 1.35; return { p: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, r: 0.02 }; })} />)}
    <Ball at={[0, 1.76, 0]} r={0.066} mat={clay(GOLD, { emissive: GOLD, glow: 0.8 })} />{Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 + Math.PI / 2; return <Seg key={i} a={[0, 1.76, 0]} b={[0.12 * Math.cos(a), 1.76 + 0.12 * Math.sin(a), 0]} r={0.03} r2={0.006} mat={clay(GOLD, { emissive: GOLD, glow: 0.8 })} />; })}</group>
);
const rugParts = (w: number, h: number): Part[] => {
  const p: Part[] = [{ g: BX(w, h, 0.03), c: "#8E2634", at: [0, 0, 0] }];
  ([[0.12, "#E9D3A8"], [0.17, "#2B3A67"], [0.36, "#E9D3A8"], [0.41, "#A33040"]] as [number, string][]).forEach(([d, c], i) => p.push({ g: BX(w - d, h - d, 0.02), c, at: [0, 0, 0.012 + 0.005 * i] }));
  const n = Math.max(1, Math.round((w - 0.4) / 0.62));
  for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * 0.62; for (const [s, c, z] of [[0.36, "#2B3A67", 0.032], [0.28, "#E9D3A8", 0.037], [0.2, "#D0762F", 0.042], [0.11, "#2B3A67", 0.047], [0.05, "#E9D3A8", 0.052]] as [number, string, number][]) p.push({ g: BX(s, s, 0.02), c, at: [x, 0, z], rot: [0, 0, Math.PI / 4] }); }
  const m = Math.round((w - 0.2) / 0.115);
  for (let i = 0; i < m; i++) for (const y of [-h / 2 + 0.13, h / 2 - 0.13]) p.push({ g: BX(0.05, 0.05, 0.02), c: i % 2 ? "#D0762F" : "#E9D3A8", at: [(i - (m - 1) / 2) * 0.115, y, 0.024], rot: [0, 0, Math.PI / 4] });
  for (let i = 0; i < Math.round(w / 0.05); i++) p.push({ g: BX(0.018, 0.08, 0.01), c: "#F1E3C6", at: [-w / 2 + 0.03 + i * 0.05, -h / 2 - 0.035, 0] });
  return p;
};
const wallRug = () => build("hk-rug", () => rugParts(1.45, 1.0)), floorRug = () => build("hk-rug2", () => rugParts(2.8, 1.7));
const garlandP = (i: number): V3 => { const x = -3.2 + i * 0.16, u = frac((x + 3.2) / 1.6); return [x, 3.02 - 0.2 * 4 * u * (1 - u), WZ + 0.05]; };
// `n`: 0 day, 1 night. The table, the people and the light belong to the shot.
const Set: React.FC<{ t: number; n?: number; tree?: V3 | null; rug?: boolean; clock?: number }> = ({ t, n = 0, tree = [-1.32, 0, -1.12], rug = true, clock }) => {
  const tint = hexMix("#FFFFFF", "#6D74B8", n), P = painted(0.9, { tint });
  return (
    <group>
      <Outside t={t} n={n} /><Built g={wallGeo()} mat={P} /><Built g={frameGeo()} mat={painted(0.6, { tint })} /><Built g={curtGeo()} mat={P} /><Built g={floorGeo()} mat={painted(0.62, { coat: 0.15, tint: hexMix("#FFFFFF", "#8A80B4", n) })} />
      {rug ? <Built g={wallRug()} at={[-0.98, 1.82, WZ + 0.02]} mat={P} /> : null}<Built g={floorRug()} at={[0, 0.004, 0.25]} rot={[-Math.PI / 2, 0, 0]} mat={P} />
      {tree ? <Tree at={tree} t={t} n={n} /> : null}
      {[0, 1].map((o) => <Swarm key={o} shadow={false} mat={clay(o ? "#FFD98A" : "#FF9E7A", { emissive: o ? "#FFC94A" : "#FF7A4A", glow: Math.sin(t * 2.6 + o * Math.PI) > 0 ? 1.3 : 0.5 })} pts={Array.from({ length: 20 }, (_, i) => ({ p: garlandP(i * 2 + o), r: 0.026 }))} />)}
      <Tube name="hk-gar" pts={Array.from({ length: 41 }, (_, i) => garlandP(i))} r={0.006} mat={clay("#3F6B4A")} shadow={false} />
      {clock === undefined ? null : <Clock at={[-1.16, 1.98, WZ + 0.06]} r={0.28} min={clock} />}
    </group>
  );
};
const Home: React.FC<{ view: View; t: number; n?: number; at?: V3; area?: number; tree?: V3 | null; rug?: boolean; clock?: number; children: React.ReactNode }> = ({ view, t, n = 0, at = [0, 0.9, -0.2], area = 2.4, children, ...p }) => (
  <Studio view={view} at={at} area={area} floor={false} bg={n > 0.5 ? "#2E3A78" : "#CFE4F2"} light={lerp(2.5, 1.75, n)} ambient={lerp(0.86, 0.62, n)} keyColor={n > 0.5 ? "#ffd9a6" : "#fff1de"} keyDir={[2.8, 5.6, 5.2]}><Set t={t} n={n} {...p} />{children}</Studio>
);
// the table: a white cloth with an embroidered hem
const clothGeo = (w: number, d: number) => build(`hk-cloth${w}|${d}`, () => {
  const p: Part[] = [{ g: BX(w, 0.05, d, 0.02), c: "#FFFDF8", at: [0, TY - 0.025, 0] }, { g: BX(w, 0.34, 0.02, 0.008), c: "#FBF7F0", at: [0, TY - 0.19, d / 2 - 0.004] }, ...[-1, 1].map((q): Part => ({ g: BX(0.02, 0.34, d, 0.008), c: "#F6F1E8", at: [q * (w / 2 - 0.004), TY - 0.19, 0] }))];
  for (const y of [0.325, 0.255]) p.push({ g: BX(w, 0.014, 0.024), c: "#D7263D", at: [0, TY - y, d / 2 - 0.002] });
  const n = Math.round(w / 0.085);
  for (let i = 0; i < n; i++) p.push({ g: BX(0.036, 0.036, 0.024), c: i % 3 === 1 ? "#2B4A9A" : "#D7263D", at: [(i - (n - 1) / 2) * 0.085, TY - 0.29, d / 2 - 0.002], rot: [0, 0, Math.PI / 4] });
  for (const q of [-1, 1]) for (const z of [-1, 1]) p.push({ g: BX(0.07, TY - 0.04, 0.07, 0.015), c: "#A87B50", at: [q * (w / 2 - 0.12), (TY - 0.04) / 2, z * (d / 2 - 0.12)] });
  return p;
});
const Cloth: React.FC<{ at?: V3; w?: number; d?: number; n?: number }> = ({ at = [0, 0, 0], w = 2.3, d = 0.9, n = 0 }) => <Built g={clothGeo(w, d)} at={at} mat={painted(0.85, { tint: hexMix("#FFFFFF", "#9A9AD0", n) })} />;
// what lies on a New Year's table
const tang = (x: number, z: number, y = 0): Part[] => [{ g: SP(1), c: "#F28A1C", at: [x, y + 0.038, z], s: [0.043, 0.038, 0.043] }, { g: CY(0.007, 0.01, 8), c: "#4E8A3C", at: [x, y + 0.077, z] }, { g: BX(0.03, 0.004, 0.014), c: "#5FA04A", at: [x + 0.014, y + 0.08, z], rot: [0, 0.5, 0.2] }];
const pom = (x: number, z: number, s = 1): Part[] => [{ g: SP(1), c: "#9E1F3A", at: [x, 0.056 * s, z], s: [0.06 * s, 0.056 * s, 0.06 * s] }, { g: CY(0.013 * s, 0.03 * s, 8, 0.022 * s), c: "#B5394E", at: [x, 0.122 * s, z] }];
const plate = (x: number, z: number, r = 0.13): Part[] => [{ g: CY(r * 0.75, 0.014, 32, r), c: "#FFFFFF", at: [x, 0.008, z] }, { g: CY(r * 0.7, 0.004, 32), c: "#DCEAF2", at: [x, 0.0155, z] }];
const dried = (x: number, z: number): Part[] => [...plate(x, z, 0.17), ...Array.from({ length: 30 }, (_, i): Part => ({ g: SP(1), c: ["#E0862E", "#6B3A2E", "#F2B84B", "#A8542E", "#D9A05B"][i % 5], at: [x + 0.125 * Math.sqrt((i + 0.5) / 30) * Math.cos(i * 2.4), 0.03 + 0.012 * (i % 2), z + 0.125 * Math.sqrt((i + 0.5) / 30) * Math.sin(i * 2.4)], s: [0.023, 0.013, 0.018] }))];
const sujukh = (x: number, z: number): Part[] => [...plate(x, z, 0.13), ...Array.from({ length: 9 }, (_, i): Part => ({ g: CY(0.026, 0.02, 14), c: i % 2 ? "#7A3426" : "#8E3F2B", at: [x + (i % 3 - 1) * 0.055, 0.028 + (i > 5 ? 0.02 : 0), z + (Math.floor(i / 3) % 2 - 0.4) * 0.06], rot: [0, i, 0.1] })), ...Array.from({ length: 9 }, (_, i): Part => ({ g: SP(1), c: "#EBD3A6", at: [x + (i % 3 - 1) * 0.055, 0.04 + (i > 5 ? 0.02 : 0), z + (Math.floor(i / 3) % 2 - 0.4) * 0.06], s: [0.012, 0.005, 0.01] }))];
const bits = (n: number, w: number, d: number, seed: string): Part[] => Array.from({ length: n }, (_, i): Part => ({ g: BX(0.022, 0.003, 0.016), c: ["#F2C230", "#E4738F", "#5B8DEF", "#58B7A8"][i % 4], at: [(random(`${seed}x${i}`) - 0.5) * w, 0.003, (random(`${seed}z${i}`) - 0.5) * d], rot: [0, i * 1.3, 0.12 * (i % 3)] }));
const candle = (x: number, z: number, h = 0.16): Part[] => [{ g: CY(0.034, 0.02, 18, 0.03), c: "#D9A93C", at: [x, 0.01, z] }, { g: CY(0.015, h, 12), c: "#F7EFE0", at: [x, 0.02 + h / 2, z] }];
const Fire: React.FC<{ at: V3; t: number }> = ({ at, t }) => <group position={at}><Ball at={[0, 0.012, 0]} r={[0.017, 0.04 + 0.005 * Math.sin(t * 13), 0.017]} mat={clay("#FF9A2A", { emissive: "#FF8A1A", glow: 1.3 })} shadow={false} /><Ball at={[0, 0.004, 0.008]} r={[0.01, 0.022, 0.012]} mat={clay("#FFF0B8", { emissive: "#FFE68A", glow: 1.4 })} shadow={false} /><Soft pts={[{ p: [0, 0.015, 0.01], r: 0.16 + 0.01 * Math.sin(t * 11), a: 0.5 }]} color="#FFC45A" /></group>;
const onTable = (name: string, make: () => Part[]) => build(`hk-t-${name}`, make);

// ================================================================ the head on the table, the drummer on the head
const HZ = -0.6, TZ = 0.36; // the seat, the middle of the table before it
const slump = (t: number, o: { bang?: number; yaw?: number; lean?: number; worry?: number; smile?: number } = {}): ToyPose => { const l = o.lean ?? 0.88, h = hit(t) * (o.bang ?? 1), k = clamp01((l - 0.16) / 0.72); return sit({ lean: l, arms: [{ to: [-0.24, lerp(1.13, 0.99, k), lerp(0.17, 0.55, k)], pole: [-1, -0.4, 0.2] }, { to: [0.24, lerp(1.13, 0.99, k), lerp(0.17, 0.55, k)], pole: [1, -0.4, 0.2] }], head: { pitch: -l + 0.06 * h + 0.04, roll: 0.05 * Math.sin(t * 2.1) + 0.03 * h * (frac(t * BEAT * 0.5) < 0.5 ? 1 : -1), yaw: o.yaw ?? 0 }, face: { worry: o.worry ?? 1, smile: o.smile ?? -0.9, brow: 0.1, blush: 0.7 } }); };
const crown = (x: React.ReactNode, y = 0.25) => <group position={[0, y, 0]}>{x}</group>;
const Lid: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="hk-lidm" pts={[[0.2, 0], [0.206, 0.012], [0.196, 0.06], [0.15, 0.13], [0.07, 0.172], [0, 0.18]]} mat={metal("#DDE3EA", { rough: 0.18, env: 1.3, side: THREE.DoubleSide })} /><Ball at={[0, 0.2, 0]} r={0.026} mat={metal("#D2A64C")} /></group>;
// ================================================================ the opening
const Hook: React.FC<ShotP> = ({ t, T }) => {
  // the blow at «պայթում»: the drummer leaps, comes down with everything it has, and the table jumps
  const watch = t > T.water0 - 0.2 && t < T.none - 0.05, near = t > T.water0 - 0.4, bang = watch ? 0 : 1, laugh = t > T.none - 0.05, leap = clamp01((t - T.boom + 0.5) / 0.5), air = leap < 1 ? 4 * leap * (1 - leap) : 0, after = t < T.boom ? 0 : Math.exp(-4.2 * (t - T.boom)), v = clamp01((t - T.boom) / 0.62), toss = 4 * v * (1 - v), gone = pop(t, T.proven);
  const cam0 = shotAt(t, [{ at: 0, c: [0, 1.32, 0.02], h: 1.24, yaw: -0.13, pitch: 0.1 }, { at: 0, dur: 1.7, c: [0, 1.36, 0.02], h: 1.12, yaw: 0.05, pitch: 0.11 }, { at: T.boom - 0.45, dur: 0.4, c: [0, 1.42, 0.02], h: 1.5, yaw: 0.02, pitch: 0.12 }, { at: T.boom, dur: 0.12, c: [0, 1.24, 0.02], h: 1.2, yaw: 0, pitch: 0.12 }, { at: T.water0 - 0.35, dur: 0.6, c: [-0.03, 1.05, 0.1], h: 1.34, yaw: -0.1, pitch: 0.2 }, { at: T.water0 + 0.3, dur: 3.4, c: [0.03, 1.05, 0.1], h: 1.26, yaw: 0.07, pitch: 0.2 }, { at: T.none - 0.1, dur: 1.8, c: [0, 1.2, 0.1], h: 1.4, yaw: 0.08, pitch: 0.17 }]);
  const sh: V3 = [0.02 * after * Math.sin(t * 70), 0.035 * after * Math.sin(t * 57), 0], cam: View = { ...cam0, pos: [cam0.pos[0] + sh[0], cam0.pos[1] + sh[1], cam0.pos[2]], look: [cam0.look[0] + sh[0], cam0.look[1] + sh[1], cam0.look[2]] };
  const x = [-0.44, 0, 0.44], z = [0.5, 0.6, 0.5], lx = !watch ? 0 : t < T.beer0 - 0.1 ? -1 : t < T.khash0 - 0.1 ? 0 : 0.9;
  const pose = slump(t, { bang: bang * (air > 0 ? 0 : 1) + 3.2 * after, yaw: 0.12 * lx, lean: lerp(0.88, 0.56, smooth((t - T.water0 + 0.4) / 0.6)) }), at: V3 = [0, 0, HZ], H = headTop(pose, at, 0.25), jump = (d: number, h = 0.055) => hopAt(t + 0.07, d, h) * bang * (near ? 0.35 : air > 0 ? 0 : 1) + (0.2 + 0.3 * d) * toss * (near ? 0 : 1);
  return (
    <>
      <Home view={cam} t={t} at={[0, 0.95, 0]} rug={false} area={2.3}>
        <group position={[-0.62, 1.5, WZ + 0.03]} rotation={[0, 0, 0.05 * Math.sin(t * 5) * bang + 0.5 * after * Math.sin(t * 16)]}><Page n="1" month="հունվար" s={0.42} rings /></group>
        <Chair at={[0, 0, HZ]} color="#A87B50" /><Cloth at={[0, 0, TZ]} />
        <Built g={onTable("hook", () => [...dried(-0.86, -0.1), ...pom(-1.02, 0.2), ...pom(1.04, -0.3, 0.9), ...bits(46, 2.0, 0.8, "hk")])} at={[0, TY, TZ]} />
        {[[-0.5, 0.3, 0.1], [-0.63, 0.42, 0.4], [-0.72, 0.24, 0.75], [0.52, 0.5, 0.6]].map(([a, b, d], i) => near && i === 3 ? null : <Built key={i} g={onTable("tang", () => tang(0, 0))} at={[a - (near ? 0.24 : 0), TY + jump(d), b]} rot={[2.4 * v * (1 - v) * (i % 2 ? 1 : -1), i, 0]} />)}
        <group position={[near ? 0.86 : 0.58, TY + jump(0.3, 0.05), near ? 0.1 : 0.24]} rotation={[0, 0.6, 0]}><BottleW at={[0, 0, 0]} c="#2F5D3A" s={0.95} tilt={0.06 * Math.sin(t * 9) * bang + 0.5 * toss} /></group><group position={[near ? 0.92 : 0.46, TY + 0.04 + jump(0.8, 0.045), 0.36]} rotation={[0, 0.4 + t * 0.2 + 3 * v, 0]}><Wine at={[0, 0, 0]} s={1.1} k={0} tilt={Math.PI / 2 - 0.1} /></group>
        <Guy at={at} look={HERO} pose={pose} hands={HEADHANDS} bags={1} eyes={{ yaw: 0.35 * lx, pitch: watch ? -0.3 : 0.16, open: after > 0.35 ? 1.15 : watch ? 0.66 : 0.5 - 0.14 * hit(t), cross: after > 0.35 ? 0.4 : 0 }}
          onHead={crown(<Khum t={t} at={[0, 0.3 * air, 0]} s={1.42} play={air > 0.02 ? 0 : 1} hands={air > 0.02 ? [[-0.23, 0.27, 0.08], [0.23, 0.27, 0.08]] : watch ? [[-0.15, 0.1, 0.16], [0.15, 0.1, 0.16]] : undefined} squash={0.35 * after + (leap > 0 && leap < 0.12 ? 0.2 : 0)} look={[lx, watch ? -0.8 : 0]} mouth={air > 0.02 ? "o" : watch ? "flat" : laugh || after > 0.2 ? "laugh" : "grin"} lids={laugh ? 0.55 : watch ? 0.2 : 0} pitch={watch ? 0.16 : 0} brow={watch ? 0.4 : 1} />)} />
        <Bang at={[H[0], H[1] + 0.26, H[2] + 0.05]} t={after > 0.12 ? T.boom : t} r={0.36 + 0.5 * (after > 0 && after < 1 ? 1 - after : 0) * (after > 0.12 ? 1 : 0)} k={air > 0.02 ? 0 : bang} />
        {near ? <><WaterGlass at={[x[0] - 0.09, TY, z[0] + 0.05]} s={1.45 * Math.min(1.05, pop(t, T.water0 - 0.05))} /><Jermuk at={[x[0] + 0.09, TY, z[0] - 0.06]} s={1.35 * Math.min(1.05, pop(t, T.jer0 - 0.05))} /><Beer at={[x[1], TY, z[1]]} s={1.25 * Math.min(1.05, pop(t, T.beer0 - 0.05))} t={t} /><KhashBowl at={[x[2], TY, z[2]]} s={1.15 * Math.min(1.05, pop(t, T.khash0 - 0.05))} t={t} steam={1} /></> : null}
      </Home>
      {gone > 0.01 ? <Stamp x={540} y={232} on={gone} color="#C2283C" size={60} rot={-4}>ապացուցված դեղ չկա</Stamp> : null}
      {[T.water0, T.beer0, T.khash0].map((a, i) => { const s = screenOf([x[i], TY, z[i]], cam); return <Tag key={i} x={s.x} y={s.y + 66} on={Math.min(near ? 1.05 : 0, pop(t, a + 0.1)) * (1 - ramp(t, T.none - 0.2, 0.2))} size={62} bg={GOLD}>?</Tag>; })}
    </>
  );
};

// ================================================================ the secret: last night, under the table; then the trick, and who catches it
// Jermuk is the well-known Armenian mineral water: a green bottle with its name in plain letters, not the real label
const Jermuk: React.FC<{ at: V3; s?: number; roll?: number }> = ({ at, s = 1, roll = 0 }) => s <= 0.03 ? null : (
  <group position={at} rotation={[0, 0, roll]} scale={s}>
    <Lathe at={[0, 0, 0]} name="hk-jer" pts={[[0, 0], [0.04, 0], [0.046, 0.01], [0.046, 0.165], [0.032, 0.222], [0.016, 0.255], [0.016, 0.3], [0, 0.3]]} mat={gloss("#3FA77A", { rough: 0.1, coat: 1 })} />
    <mesh position={[0, 0.305, 0]} material={clay("#2F6FD0", { rough: 0.4 })} castShadow><cylinderGeometry args={[0.02, 0.02, 0.032, 24]} /></mesh>
    <mesh position={[0, 0.1, 0]} material={clay("#FFFFFF", { rough: 0.6 })}><cylinderGeometry args={[0.0505, 0.0505, 0.09, 36]} /></mesh>
    <mesh position={[0, 0.137, 0]} material={clay("#2F6FD0", { rough: 0.6 })}><cylinderGeometry args={[0.051, 0.051, 0.01, 36]} /></mesh><Words at={[0, 0.095, 0.0518]} h={0.032} color="#1F5FB8">Ջերմուկ</Words>
  </group>
);
// a glass under a red napkin: something is there, and nobody says what
const Draped: React.FC<{ at: V3; s?: number; roll?: number }> = ({ at, s = 1, roll = 0 }) => s <= 0.03 ? null : (
  <group position={at} rotation={[0, 0, roll]} scale={s}><Lathe at={[0, 0, 0]} name="hk-drape" pts={[[0, 0.002], [0.092, 0], [0.1, 0.004], [0.08, 0.03], [0.061, 0.09], [0.056, 0.15], [0.042, 0.17], [0, 0.175]]} mat={clay("#D7263D", { rough: 0.95, side: THREE.DoubleSide })} />
    <Swarm shadow={false} mat={clay("#FFFFFF", { rough: 0.9 })} pts={Array.from({ length: 24 }, (_, i) => { const y = 0.02 + 0.006 * i, a = i * 2.4, r = y < 0.03 ? 0.085 : lerp(0.08, 0.056, clamp01((y - 0.03) / 0.09)); return { p: [r * Math.cos(a), y, r * Math.sin(a)] as V3, r: 0.0065 }; })} /></group>
);
// a table with a narrow hem: one sees what the hands do under it
const barGeo = () => build("hk-bar", () => { const p: Part[] = [{ g: BX(2.4, 0.045, 0.86, 0.018), c: "#FFFDF8", at: [0, TY - 0.0225, 0] }, { g: BX(2.4, 0.06, 0.02, 0.006), c: "#FBF7F0", at: [0, TY - 0.06, 0.428] }, { g: BX(2.4, 0.014, 0.024), c: "#D7263D", at: [0, TY - 0.082, 0.429] }]; for (const q of [-1, 1]) for (const z of [-1, 1]) p.push({ g: BX(0.06, TY - 0.04, 0.06, 0.012), c: "#A87B50", at: [q * 1.08, (TY - 0.04) / 2, z * 0.34] }); for (let i = 0; i < 28; i++) p.push({ g: BX(0.022, 0.022, 0.024), c: i % 3 === 1 ? "#2B4A9A" : "#D7263D", at: [(i - 13.5) * 0.085, TY - 0.055, 0.43], rot: [0, 0, Math.PI / 4] }); return p; });
const SEAT = -0.5;
const Feast: React.FC<{ view: View; t: number; n?: number; dark?: number; children: React.ReactNode }> = ({ view, t, n = 1, dark = 0, children }) => (
  <Home view={view} t={t} n={n} at={[0.1, 1.0, -0.1]} area={2.3} tree={[-1.62, 0, -1.2]}>
    <pointLight position={[0, 2.1, 0.9]} intensity={3.6 * (1 - 0.75 * dark)} distance={4.5} color="#FFCF96" />
    <Built g={barGeo()} at={[0, 0, 0.14]} mat={painted(0.8, { tint: "#EDE6F4" })} />
    <Built g={onTable("feast", () => [...dried(-0.84, -0.12), ...sujukh(0.82, -0.1), ...pom(-1.05, 0.12), ...tang(0.98, 0.18), ...tang(1.06, 0.1), ...tang(1.02, 0.14, 0.06), ...candle(0.5, -0.24, 0.2), ...candle(-0.5, -0.24, 0.16), ...bits(44, 2.1, 0.7, "ft")])} at={[0, TY, 0.14]} mat={painted(0.8, { tint: "#E9DFF0" })} />
    <Fire at={[0.5, TY + 0.245, -0.1]} t={t} /><Fire at={[-0.5, TY + 0.205, -0.1]} t={t + 1} />
    <Chair at={[0, 0, SEAT]} color="#A87B50" />{children}
  </Home>
);
// a friend at the side of the table: chats to the outside; `see` turns the head to the hero; `point` stretches the arm out at them
const Pal: React.FC<{ q: number; t: number; see: number; point?: number; look: ToyLook; glass?: boolean }> = ({ q, t, see, point = 0, look, glass = true }) => {
  const inn = q < 0 ? 1 : 0, arm = (i: number): ToyPose["arms"] extends [infer A, infer _B] | undefined ? A : never => i === inn ? { to: mix([-q * 0.2, 0.84, 0.36], [-q * 0.46, 1.12, 0.3], point), pole: [-q, -0.6, 0] } : { to: [q * 0.22, 0.86 + (glass ? 0.05 + 0.03 * Math.sin(t * 2.2 + q) : 0), 0.36], pole: [q, -0.6, 0] };
  const pose = sit({ lean: 0.06 + 0.1 * see, side: -0.12 * q * point, arms: [arm(0), arm(1)], head: { yaw: q * lerp(0.75, -0.75, see), roll: 0.05 * Math.sin(t * 2.4 + q) * (1 - see), pitch: 0.02 }, face: { smile: see > 0.5 ? (point > 0.5 ? -0.3 : 0.1) : 1, open: point > 0.5 ? 0.45 + 0.3 * Math.sin(t * 13 + q) : see > 0.5 ? 0.25 : 0.25 + 0.25 * Math.sin(t * 9 + q * 2), brow: see > 0.5 ? 1 : 0.3, blush: 0.5 } });
  const out = 1 - inn as 0 | 1, d: V3 = [-q * 0.45, 0.15, 1], g = palm(pose, out, d, 0.1);
  return <><Chair at={[q * 0.86, 0, SEAT + 0.02]} color="#A87B50" /><Guy at={[q * 0.86, 0, SEAT + 0.02]} yaw={-q * 0.42} look={look} pose={pose} eyes={{ yaw: q * lerp(0.3, -0.42, see), open: see > 0.5 ? 1.12 : 0.9 }} onHead={q > 0 ? <PartyHat /> : undefined} hands={[0, 1].map((i): HandSpec => i === inn ? { i: i as 0 | 1, dir: point > 0.3 ? [-q, 0.12, 0.35] : [-q * 0.3, -0.1, 1], up: [0, 1, 0], pose: point > 0.3 ? "point" : "flat" } : { i: i as 0 | 1, dir: d, up: [q * 0.7, 0.4, 0.2], pose: "open" })}>{glass ? <Wine at={[g[0], g[1] - 0.12, g[2] + 0.01]} s={1.35} c={AMBER} k={0.8} /> : null}</Guy></>;
};
const Secret: React.FC<ShotP> = ({ t, T }) => {
  const show = smooth((t - T.hnark + 0.25) / 0.45), seen = smooth((t - T.noticed + 0.08) / 0.16), hide = smooth((t - T.noticed - 0.02) / 0.22), dart = seen > 0.3 ? 0 : during(t, T.still, T.noticed - 0.1, 0.2) * Math.sin((t - T.still) * 4.6), jolt = seen * Math.exp(-6 * Math.max(0, t - T.noticed)) * Math.sin((t - T.noticed) * 30);
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.12, -0.1], h: 1.9, yaw: -0.24, pitch: 0.04 }, { at: T.secret - 0.1, dur: 0.75, c: [0.03, 0.8, -0.1], h: 1.08, yaw: 0.05, pitch: -0.05 }, { at: T.still - 0.1, dur: 0.9, c: [0, 0.99, -0.1], h: 1.62, yaw: -0.03, pitch: 0.03 }, { at: T.noticed - 0.15, dur: 0.3, c: [0, 1.1, -0.1], h: 1.72, yaw: 0, pitch: 0.04 }]);
  const pose = sit({ lean: 0.05 - 0.08 * seen, side: 0.05 * dart, arms: [{ to: mix([-0.06, lerp(0.46, 0.53, show), 0.36], [-0.3, 0.5, 0.1], hide), pole: [-1, -0.5, -0.2] }, { to: [0.25, 0.84, 0.36], pole: [1, -0.5, 0] }], head: { yaw: 0.35 * dart, pitch: -0.02 + 0.12 * during(t, T.hnark - 0.2, T.still, 0.3), roll: 0.02 * jolt }, face: { smile: seen > 0.5 ? 0.95 : 0.55, brow: seen > 0.5 ? 1 : 0.4, blush: 0.6 + 0.4 * seen, worry: 0.7 * seen, sweat: seen > 0.5 ? t : undefined } });
  const dir: V3 = [0.35, 0.05, 1], p = palm(pose, 0, dir, 0.09), glow = show * (1 - hide);
  return (
    <>
      <Feast view={cam} t={t}>
        <Guy at={[0, 0, SEAT]} look={HERO} pose={pose} eyes={{ yaw: 0.6 * dart, pitch: t > T.hnark - 0.2 && t < T.still ? 0.4 : 0, open: seen > 0.5 ? 1.2 : 0.82 }} hands={[{ i: 0, dir, up: [0, -1, 0], pose: "open" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }]} onHead={<group rotation={[0, 0, 0.25]}><PartyHat /></group>}>
          <Soft pts={[{ p: [p[0], p[1] + 0.13, p[2] - 0.12], r: 0.3 + 0.02 * Math.sin(t * 5), a: 0.75 * glow }]} color="#FFD45A" /><Draped at={[p[0], p[1] + 0.03 - 0.25 * (1 - show), p[2]]} s={0.95 * show} />
        </Guy>
        <Wine at={[0.18, TY, 0.12]} s={1.35} c={AMBER} k={0.9} />
        <Pal q={-1} t={t} see={seen} look={FRIENDS[0]} /><Pal q={1} t={t + 0.7} see={seen} look={FRIENDS[2]} />
      </Feast>
      <Tag p={[0.27, 0.6, -0.1]} view={cam} on={pop(t, T.hnark - 0.05) * (1 - ramp(t, T.still - 0.1, 0.2))} size={84} bg={GOLD}>?</Tag>
      {[-1, 1].map((q) => <Tag key={q} p={[q * 0.72, 1.86, -0.4]} view={cam} on={pop(t, T.noticed)} size={84} bg="#FBD5D2">!</Tag>)}
    </>
  );
};
// the napkin comes off; then glass by glass, vodka and water in turns
const Row: React.FC<ShotP> = ({ t, T }) => {
  const off = clamp01((t - T.trick.start - 0.3) / 0.6), rev = Math.min(1.06, pop(t, T.trick.start + 0.3)), clear = 1 - smooth((t - T.each - 0.02) / 0.25), X = (i: number) => -0.7 + 0.28 * i, at = [T.cup, lerp(T.cup, T.wat, 0.75), T.wat, T.wat + 0.25, T.jer - 0.12, T.jer], hop = [0, 1, 2, 3, 4, 5].filter((i) => t > at[i]).length;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.02, 0.3], h: 0.74, yaw: 0.1, pitch: 0.12 }, { at: T.trick.start, dur: 1.0, c: [0, 0.98, 0.3], h: 0.8, yaw: -0.06, pitch: 0.12 }, { at: T.each - 0.1, dur: 0.45, c: [-0.36, 1.0, 0.25], h: 1.02, yaw: -0.2, pitch: 0.16 }, { at: T.cup + 0.15, dur: T.jer - T.cup, c: [0.02, 1.02, 0.2], h: 1.26, yaw: 0.16, pitch: 0.15 }, { at: T.jer + 0.12, dur: 0.6, c: [0, 1.12, 0], h: 1.55, yaw: 0, pitch: 0.12 }]);
  const pose = sit({ lean: 0.12, arms: [{ to: [-0.25, 0.84, 0.3], pole: [-1, -0.5, 0] }, { to: [0.25, 0.84, 0.3], pole: [1, -0.5, 0] }], head: { yaw: clear > 0.5 ? 0 : lerp(-0.4, 0.4, clamp01(hop / 6)) * (t > T.jer + 0.2 ? 0.2 : 1), pitch: 0.14 }, face: { smile: 1, brow: 0.5, blush: 0.7 } });
  return (
    <>
      <Feast view={cam} t={t}>
        <Guy at={[0, 0, SEAT]} look={HERO} pose={pose} eyes={{ pitch: 0.2, open: 0.9, each: t > T.jer + 0.4 ? [1, 0.1] : [1, 1] }} hands={[{ i: 0, dir: [0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }]} onHead={<PartyHat />} />
        {clear > 0.03 ? <><Draped at={[0.5 * off, TY + 0.9 * off, 0.36]} s={1.35 * (off < 1 ? 1 : 0)} roll={-2.6 * off} /><WaterGlass at={[-0.1, TY, 0.36]} s={1.5 * (off > 0 ? rev : 0) * clear} k={0.85} /><Jermuk at={[0.11, TY, 0.33]} s={1.4 * (off > 0 ? rev : 0) * clear} /></> : null}
        {at.map((a, i) => { const s = Math.min(1.08, pop(t, a - 0.05)), y = TY + 0.1 * Math.max(0, Math.sin(Math.PI * clamp01((t - a) / 0.25))); return t < a - 0.05 ? null : i % 2 ? (i === 5 ? <group key={i}><WaterGlass at={[X(i) - 0.05, y, 0.4]} s={1.3 * s} k={0.85} /><Jermuk at={[X(i) + 0.09, y, 0.33]} s={1.3 * s} /></group> : <WaterGlass key={i} at={[X(i), y, 0.38]} s={1.4 * s} k={0.85} />) : <Wine key={i} at={[X(i), y, 0.38]} s={1.4 * s} c={AMBER} k={0.95} />; })}
        {t > T.each - 0.1 ? <Khum t={t} at={[-0.57, TY, 0.02]} s={Math.min(1, pop(t, T.each - 0.1)) * (1.15 - 0.2 * [1, 3, 5].filter((i) => t > at[i] + 0.1).length)} yaw={0.25} mouth={t < at[1] ? "grin" : "sad"} brow={t < at[1] ? 1 : -0.9} look={[0.6, -0.2]} hands={[[-0.16, 0.1, 0.14], [0.16, 0.1, 0.14]]} /> : null}
        <Pal q={-1} t={t} see={0} look={FRIENDS[0]} /><Pal q={1} t={t + 0.7} see={0} look={FRIENDS[2]} />
      </Feast>
      <Tag x={540} y={236} on={pop(t, T.trick.start + 0.4) * (1 - ramp(t, T.each - 0.1, 0.15))} size={64} bg="#BFE4F9">ջուր կամ Ջերմուկ</Tag>
      <Tag x={540} y={236} on={pop(t, T.cup)} size={52}>1 բաժակ, հետո 1 բաժակ ջուր</Tag>
    </>
  );
};
// caught: a spotlight, two pointing friends, and the hangover as the referee with a red card
const Caught: React.FC<ShotP> = ({ t, T }) => {
  const lit = smooth((t - T.caught + 0.05) / 0.1), point = smooth((t - T.some + 0.3) / 0.25), j = clamp01((t - T.some) / 0.45), card = smooth((t - T.cheat + 0.2) / 0.18), shrug = smooth((t - T.letThem + 0.12) / 0.25), froz = lit * (1 - shrug), jolt = lit * Math.exp(-7 * Math.max(0, t - T.caught)) * Math.sin((t - T.caught) * 34);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.24, -0.1], h: 1.0, yaw: 0.16, pitch: 0.05 }, { at: T.ifC - 0.1, dur: 0.4, c: [0, 1.22, -0.1], h: 1.06, yaw: 0.05, pitch: 0.05 }, { at: T.caught - 0.05, dur: 0.18, c: [0, 1.16, -0.05], h: 1.78, yaw: 0, pitch: 0.06 }, { at: T.cheat - 0.15, dur: 0.3, c: [0.04, 1.14, -0.05], h: 1.62, yaw: -0.05, pitch: 0.06 }, { at: T.letThem - 0.12, dur: 0.4, c: [0.05, 1.18, -0.1], h: 1.34, yaw: 0.02, pitch: 0.05 }]);
  const pose = sit({ lean: -0.04, arms: [{ to: mix([-0.115, 1.05, 0.26], [-0.36, 1.06, 0.24], shrug), pole: [-1, -0.7, 0] }, { to: mix([0.24, 0.84, 0.36], [0.38, 1.06, 0.22], shrug), pole: [1, -0.6, 0] }], head: { pitch: -0.12 * (1 - lit), roll: 0.05 * jolt + 0.13 * shrug }, face: { smile: shrug > 0.5 ? 1 : 0.1, brow: shrug > 0.5 ? 0.9 : 1, blush: 1, worry: 0.8 * froz, sweat: froz > 0.5 ? t : undefined } }), dir: V3 = [0.55, 0.45, 0.6], p = palm(pose, 0, dir, 0.1), K: V3 = [0.42, TY + 0.95 * (1 - j) + 0.35 * 4 * j * (1 - j) * 0.5, 0.36], look = froz > 0.5 ? 0.5 * Math.sign(Math.sin((t - T.caught) * 6)) : 0;
  return (
    <>
      <Feast view={cam} t={t} dark={lit}>
        {lit > 0.05 ? <><mesh position={[0, 1.95, SEAT + 0.05]} material={clay("#FFF3C0", { opacity: 0.16, emissive: "#FFF0B0", glow: 0.9, side: THREE.DoubleSide })}><coneGeometry args={[0.62, 2.3, 44, 1, true]} /></mesh><pointLight position={[0, 2.2, 0.5]} intensity={4.2 * lit} distance={2.6} color="#FFF3CF" /></> : null}
        <Guy at={[0, 0, SEAT]} look={HERO} pose={pose} eyes={{ open: lit < 0.5 ? 0.15 : shrug > 0.5 ? 0.8 : 1.25, yaw: look, pitch: lit > 0.5 ? 0 : 0.1, each: shrug > 0.6 ? [1, 0.1] : [1, 1] }} hands={[{ i: 0, dir, up: [-0.7, 0.4, 0.4], pose: "open" }, { i: 1, dir: shrug > 0.4 ? [0.8, 0.25, 0.5] : [-0.3, -0.1, 1], up: shrug > 0.4 ? [0, -1, 0.2] : [0, 1, 0.1], pose: shrug > 0.4 ? "open" : "flat" }]} onHead={<><PartyHat />{froz > 0.5 ? [-1, 1].map((q) => <Ball key={q} at={[q * 0.115, -0.075, 0.135]} r={[0.052, 0.046, 0.045]} mat={clay("#F2A88E", { rough: 0.6 })} />) : null}</>}>
          <group position={[p[0] + 0.02, p[1] - 0.06, p[2] + 0.02]} rotation={[-0.75 * (1 - lit), 0, 0]}><WaterGlass at={[0, 0, 0]} s={1.3} k={0.6} /></group>
        </Guy>
        <Jermuk at={[-0.3, TY, 0.36]} s={1.45} /><Wine at={[-0.12, TY, 0.42]} s={1.25} c={AMBER} k={0} />
        <Pal q={-1} t={t} see={lit} point={point * (1 - 0.6 * shrug)} glass={false} look={FRIENDS[0]} /><Pal q={1} t={t + 0.7} see={lit} point={point * (1 - 0.6 * shrug)} glass={false} look={FRIENDS[2]} />
        {j > 0 ? <Khum t={t} at={K} yaw={-0.42} s={1.3} mouth={shrug > 0.5 ? "sad" : "o"} brow={shrug > 0.5 ? -0.8 : 1} squash={j >= 1 ? 0.2 * Math.exp(-9 * (t - T.some - 0.45)) : 0} look={[-0.6, 0.4]} hands={[[-0.2, 0.12, 0.08], card > 0.05 ? mix([0.2, 0.12, 0.08], [0.2, 0.44 - 0.2 * shrug + 0.012 * Math.sin(t * 22), 0.08], card) : [0.2, 0.36, 0.05]]}>
          {card > 0.05 ? <RBox at={[0.2, 0.53 - 0.2 * shrug + 0.012 * Math.sin(t * 22), 0.09]} size={[0.1, 0.145, 0.008]} r={0.004} rot={[0, 0, -0.12]} mat={clay("#E01530", { rough: 0.5, emissive: "#E01530", glow: 0.35 })} /> : null}
          <group position={[-0.02, 0.135, 0.165]} rotation={[0, 0.5, 0]}><Ball at={[0, 0, 0.02]} r={0.026} mat={gloss("#F2C230")} /><RBox at={[0.03, 0.012, 0.01]} size={[0.05, 0.02, 0.026]} r={0.006} mat={gloss("#F2C230")} /></group>
        </Khum> : null}
      </Feast>
      <Stamp x={540} y={250} on={pop(t, T.cheat - 0.02)} color="#C2283C" size={88} rot={-6}>ժուլիկություն</Stamp>
    </>
  );
};

// ================================================================ zero: at the party it waits; when the alcohol is nearly gone it moves in
const Vial: React.FC<{ at: V3; k: number; t: number }> = ({ at, k, t }) => (
  <group position={at}>
    <mesh position={[0, 0.05, 0]} material={clay("#4A4458", { rough: 0.4 })} castShadow><cylinderGeometry args={[0.15, 0.17, 0.1, 36]} /></mesh>
    {k > 0.005 ? <><mesh position={[0, 0.1 + 0.6 * k, 0]} scale={[1, k, 1]} material={clay(AMBER, { rough: 0.2, coat: 0.6, emissive: AMBER, glow: 0.25 })}><cylinderGeometry args={[0.098, 0.098, 1.2, 36]} /></mesh><Swarm shadow={false} mat={clay("#FFE3A8", { emissive: "#FFE3A8", glow: 0.3 })} pts={Array.from({ length: 9 }, (_, i) => { const u = frac(t * 0.4 + i * 0.13); return { p: [0.07 * Math.cos(i * 2.4), 0.1 + 1.2 * k * u, 0.092] as V3, r: 0.011 * (k > 0.08 ? 1 : 0) }; })} /></> : null}
    <mesh position={[0, 0.71, 0]} material={clay("#DDF0F8", { opacity: 0.34, rough: 0.04, coat: 1, env: 1.5 })}><cylinderGeometry args={[0.118, 0.118, 1.24, 40, 1, true]} /></mesh>
    {[0.1, 1.33].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal("#C9CED6")}><torusGeometry args={[0.118, 0.014, 12, 40]} /></mesh>)}
    {[0.25, 0.5, 0.75].map((q) => <Seg key={q} a={[-0.05, 0.1 + 1.2 * q, 0.118]} b={[0.05, 0.1 + 1.2 * q, 0.118]} r={0.006} mat={clay("#4A4458")} shadow={false} />)}
  </group>
);
const Party: React.FC<ShotP> = ({ t, T }) => {
  const drain = smooth((t - T.blood + 0.25) / 1.9), k = lerp(0.92, 0.03, drain), n = 1 - smooth((t - T.blood + 0.1) / 1.6), sit2 = smooth((t - T.blood - 0.1) / 0.8), j0 = T.gone - 1.0, j = clamp01((t - j0) / 0.55), big = smooth((t - T.gone + 0.3) / 0.45), settled = j >= 1;
  const sway = 1.25 * Math.sin(t * 2.3) * (1 - sit2), hic = Math.max(0, Math.sin(Math.PI * clamp01((t - T.drunk) / 0.35))), at: V3 = [0.08 + 0.05 * sway * (1 - sit2), 0.05 * hic, lerp(0.42, 0.02, sit2)];
  const pose: ToyPose = { hip: -0.335 * sit2 - 0.02 * (1 - sit2), lean: lerp(0.02, 0.16, sit2), side: 0.1 * sway, feet: [{ p: [-0.12, 0, lerp(0.02, 0.38, sit2)] }, { p: [0.12, 0.05 * Math.max(0, sway), lerp(0, 0.38, sit2)] }], arms: [{ to: mix([-0.36, 1.36 + 0.05 * Math.sin(t * 4.6), 0.22], [-0.24, 1.13, 0.17], sit2), pole: [-1, -0.4, 0.2] }, { to: mix([0.46, 1.08 - 0.08 * sway, 0.12], [0.24, 1.13, 0.17], sit2), pole: [1, -0.4, 0.1] }], head: { roll: 0.16 * sway + 0.06 * Math.sin(t * 5.5) * sit2, pitch: lerp(-0.05, -0.08, sit2) }, face: { smile: lerp(1, -0.95, sit2), blush: 1, worry: sit2, brow: 0.2 * (1 - sit2) } };
  const C0: V3 = [0.66, 0.158, 0.62], H = headTop(pose, at), pK: V3 = j <= 0 ? C0 : [lerp(C0[0], H[0], j), lerp(C0[1], H[1], j) + 0.55 * 4 * j * (1 - j) * 0.6, lerp(C0[2], H[2], j)], s = lerp(1.05, 1.62, big);
  const cam = shotAt(t, [{ at: 0, c: [0.56, 0.36, 0.55], h: 0.98, yaw: -0.42, pitch: 0.1 }, { at: T.odd, dur: 2.2, c: [0.6, 0.36, 0.55], h: 0.84, yaw: -0.22, pitch: 0.1 }, { at: T.worst - 0.1, dur: 1.3, c: [0.02, 0.88, 0.15], h: 2.1, yaw: 0.1, pitch: 0.08 }, { at: T.drunk + 0.5, dur: 2.4, c: [0.02, 0.9, 0.15], h: 2.0, yaw: -0.06, pitch: 0.08 }, { at: T.gone - 0.35, dur: 0.7, c: [-0.08, 1.2, 0.1], h: 1.72, yaw: -0.1, pitch: 0.05 }]);
  const V: V3 = [-0.62, 0, 0.42], top = screenOf([V[0], 1.36, V[2]], cam), lab = pop(t, T.worst + 0.95) * (1 - ramp(t, T.gone - 0.35, 0.15));
  return (
    <>
      <Home view={cam} t={t} n={Math.round(n * 10) / 10} at={[0, 0.8, 0.1]} area={2.3}>
        <Cloth at={[0.1, 0, -1.02]} n={n} w={2.2} d={0.8} />
        <Built g={onTable("party", () => [...dried(-0.55, 0.05), ...sujukh(0.72, 0.1), ...plate(0.1, 0.12), ...tang(0.42, 0.2), ...tang(0.5, 0.12), ...tang(0.46, 0.16, 0.06), ...pom(-0.2, 0.2), ...candle(0.3, -0.1), ...candle(-0.32, -0.12, 0.2), ...bits(50, 2.0, 0.7, "pt")])} at={[0.1, TY, -1.02]} mat={painted(0.8, { tint: hexMix("#FFFFFF", "#8A90CC", n) })} />
        {[[0.4, 0.2], [-0.22, 0.24]].map(([x, h], i) => <Fire key={i} at={[x, TY + h, -1.12 - 0.02 * i]} t={t + i} />)}
        <BottleW at={[-0.05, TY, -1.15]} c="#2F5D3A" /><BottleW at={[0.86, TY, -1.12]} c="#8A3B22" s={0.92} />
        <Swarm shadow={false} max={60} mat={clay("#F2C230", { emissive: "#F2C230", glow: 0.25 })} pts={Array.from({ length: 60 }, (_, i) => { const y = 2.7 - frac(random(`pc${i}`) + t * 0.16 * (0.7 + random(`pv${i}`))) * 2.7; return { p: [lerp(-1.4, 1.4, random(`px${i}`)) + 0.08 * Math.sin(t * 2 + i), Math.max(0.012, y), lerp(-0.5, 0.9, random(`pz${i}`))] as V3, r: n > 0.3 ? 0.014 : y < 0.4 ? 0.014 : 0 }; })} />
        <Chair at={[0.08, 0, 0.02]} color="#A87B50" />
        <Vial at={V} k={k} t={t} />
        <Guy at={at} look={HERO} pose={pose} hands={sit2 > 0.6 ? HEADHANDS : [{ i: 0, dir: [0.4, 0.55, 0.6], up: [-0.7, 0.4, 0.3], pose: "open" }, { i: 1, dir: [0.9, 0.2, 0.3], up: [0, 1, 0], pose: "open" }]} bags={sit2} eyes={{ yaw: 0.2 * sway, pitch: 0.06, open: sit2 > 0.5 ? 0.45 : 0.78 + 0.25 * hic, each: sit2 > 0.5 ? [1, 1] : [1, 0.62], cross: 0.42 * (1 - sit2) }} onHead={sit2 < 0.7 ? <PartyHat /> : undefined}>
          {sit2 < 0.6 ? <group position={palm(pose, 0, [0.4, 0.55, 0.6], 0.1)} rotation={[0, 0, 0.55 + 0.4 * sway]}><Wine at={[0.02, -0.1, 0.02]} s={1.5} c={AMBER} k={0.55} /></group> : null}
        </Guy>
        {sit2 < 0.3 ? Array.from({ length: 5 }, (_, i) => { const a = t * 3.4 + (i / 5) * Math.PI * 2, h = joints(pose).head, q: V3 = [at[0] + h.x + 0.33 * Math.cos(a), at[1] + h.y + 0.2 + 0.05 * Math.sin(a * 2), at[2] + h.z + 0.33 * Math.sin(a)]; return <group key={i} position={q} rotation={[0, 0, t * 2 + i]}>{[0, 1, 2, 3, 4].map((j) => <Seg key={j} a={[0, 0, 0]} b={[0.042 * Math.sin(j * 1.257), 0.042 * Math.cos(j * 1.257), 0]} r={0.014} r2={0.004} mat={clay(GOLD, { emissive: GOLD, glow: 0.9 })} shadow={false} />)}</group>; }) : null}
        {sit2 < 0.3 ? <Swarm shadow={false} max={7} mat={clay("#F39A12", { rough: 0.15, coat: 0.8, emissive: AMBER, glow: 0.3 })} pts={Array.from({ length: 7 }, (_, i) => { const u = frac(t * 1.3 + i / 7), c = palm(pose, 0, [0.4, 0.55, 0.6], 0.1); return { p: [at[0] + c[0] - 0.09 - 0.05 * u, at[1] + c[1] + 0.02 - 1.3 * u * u, at[2] + c[2] + 0.03] as V3, r: 0.013 * (u < 0.92 ? 1 : 0) }; })} /> : null}
        <Case at={[0.66, 0, 0.62]} s={1.1} yaw={-0.12} />
        <Khum t={t} at={pK} yaw={lerp(-0.12, 0, j)} s={s} play={settled ? 1 : 0} seated={j <= 0} mouth={j <= 0 ? (t > T.drunk + 0.6 ? "grin" : "flat") : "laugh"} lids={j <= 0 && t < T.worst ? 0.42 : 0} brow={j <= 0 ? 0.5 : 1} look={j <= 0 ? (t < T.worst - 0.3 ? [-0.2, -0.9] : [-0.9, 0.7]) : [0, 0]}
          hands={j <= 0 ? [[-0.15, 0.085 + 0.006 * Math.sin(t * 12), 0.17], [0.16, 0.05, 0.1]] : [[-0.26, 0.36, 0.05], [0.26, 0.36, 0.05]]}>
          {j <= 0 ? <group position={[-0.16, 0.105, 0.2]} rotation={[-0.35, -0.1, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#D9A93C")} castShadow><cylinderGeometry args={[0.055, 0.055, 0.02, 30]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.004]} material={clay("#FFFFFF")}><cylinderGeometry args={[0.044, 0.044, 0.02, 30]} /></mesh><Seg a={[0, 0, 0.016]} b={[0.032 * Math.sin(t * 2.2), 0.032 * Math.cos(t * 2.2), 0.016]} r={0.004} mat={INK()} shadow={false} /><Seg a={[0, 0, 0.016]} b={[0.018, 0.012, 0.016]} r={0.005} mat={INK()} shadow={false} /></group> : null}
        </Khum>
        <Bang at={[H[0], H[1] + 0.34, H[2] + 0.05]} t={t} r={0.5} k={settled ? big : 0} />
      </Home>
      {lab > 0.02 ? <><svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: clamp01(lab) }}><line x1={330} y1={280} x2={top.x} y2={top.y - 12} stroke="#FFE0A8" strokeWidth={8} strokeLinecap="round" /><circle cx={top.x} cy={top.y - 8} r={13} fill="#FFE0A8" /></svg><Tag x={400} y={250} on={lab} size={44} bg="#FFE0A8">ալկոհոլն արյան մեջ</Tag></> : null}
      <Tag p={[pK[0], pK[1] + 0.42 * s, pK[2]]} view={cam} dx={-34} dy={-44} on={j <= 0 ? pop(t, T.odd + 0.75) : 0} size={44} bg="#FBD5D2">խումհար (պախմել)</Tag>
      <Tag x={540} y={236} on={pop(t, T.gone - 0.15)} size={58}>ալկոհոլ՝ մոտ 0</Tag>
      {t > T.worst ? <Tag x={196} y={1222} on={1} size={30} bg="#FFF7EE">սխեմա</Tag> : null}
    </>
  );
};

// ---------------------------------------------------------------- the brain cleans up what the party left in the body
const sofaGeo = () => build("hk-sofa", () => { const m = "#D79A4E", n = "#EBB970"; return [{ g: BX(2.2, 0.3, 0.82, 0.06), c: m, at: [0, 0.2, 0] }, ...[-1, 0, 1].map((i): Part => ({ g: BX(0.62, 0.13, 0.72, 0.05), c: n, at: [i * 0.63, 0.385, 0.04] })), { g: BX(2.2, 0.78, 0.2, 0.09), c: m, at: [0, 0.6, -0.36] }, ...[-1, 1].map((q): Part => ({ g: BX(0.2, 0.52, 0.86, 0.09), c: m, at: [q * 1.06, 0.36, 0.0] })), ...[-1, 1].flatMap((q): Part[] => [-0.3, 0.3].map((z): Part => ({ g: CY(0.03, 0.08, 10), c: "#6B4630", at: [q * 1.0, 0.03, z] })))]; });
const Sofa: React.FC<{ at: V3; n?: number }> = ({ at, n = 0 }) => <Built g={sofaGeo()} at={at} mat={painted(0.95, { tint: hexMix("#FFFFFF", "#8A8ACC", n) })} />;

// ================================================================ water: no antidote; the trial; the real reason
// the hangover in a big glass, in a swim ring: water does not hurt it at all
const Float: React.FC<ShotP> = ({ t, T }) => {
  const dive = clamp01((t - T.water.start + 0.05) / 0.4), wet = Math.exp(-5 * Math.max(0, t - T.water.start - 0.3)) * (dive >= 1 ? 1 : 0), top = TY + 0.5 + 0.012 * Math.sin(t * 4), y = lerp(TY + 1.1, top - 0.03, dive * dive), cam = shotAt(t, [{ at: 0, c: [0, 1.16, 0.3], h: 1.15, yaw: 0.2, pitch: 0.12 }, { at: T.water.start - 0.1, dur: 1.7, c: [0, 1.14, 0.35], h: 0.9, yaw: -0.05, pitch: 0.13 }]);
  return (
    <>
      <Home view={cam} t={t} at={[0, 1.0, 0.1]} area={1.9} rug={false}>
        <Cloth at={[0, 0, TZ]} /><Built g={onTable("float", () => [...tang(-0.42, 0.02), ...tang(-0.35, 0.1), ...pom(0.44, -0.04), ...bits(34, 1.7, 0.7, "fo")])} at={[0, TY, TZ]} />
        <WaterGlass at={[0, TY, 0.42]} s={3.7} k={0.97} />
        <Khum t={t} at={[0, y, 0.42]} s={0.66} yaw={0.3 * Math.sin(t * 1.3)} roll={0.07 * Math.sin(t * 3.1)} mouth={dive < 1 ? "o" : "laugh"} lids={dive >= 1 ? 0.45 : 0} brow={-0.4} look={[0, 0]} squash={0.25 * wet} hands={dive < 1 ? [[-0.2, 0.42, 0.06], [0.2, 0.42, 0.06]] : [[-0.25, 0.12 + 0.05 * Math.sin(t * 7), 0.1], [0.25, 0.12 - 0.05 * Math.sin(t * 7), 0.1]]}>
          <mesh position={[0, 0.1, 0.01]} rotation={[Math.PI / 2 - 0.08, 0, 0]} material={gloss("#FFD43B")} castShadow><torusGeometry args={[0.165, 0.05, 16, 44]} /></mesh>{[0, 1, 2, 3, 4].map((i) => <Ball key={i} at={[0.165 * Math.sin(i * 1.257), 0.12, 0.01 + 0.165 * Math.cos(i * 1.257)]} r={0.036} mat={gloss("#FFFFFF")} shadow={false} />)}
        </Khum>
        {wet > 0.03 ? <Swarm shadow={false} max={18} mat={clay("#8FD3F7", { opacity: 0.9, rough: 0.05, coat: 1 })} pts={Array.from({ length: 18 }, (_, i) => { const a = i * 2.4, u = 1 - wet; return { p: [(0.1 + 0.22 * u) * Math.cos(a), top + 0.75 * u * (1.15 - u) * (0.6 + 0.4 * random(`fs${i}`)), 0.42 + (0.1 + 0.22 * u) * Math.sin(a)] as V3, r: 0.015 }; })} /> : null}
      </Home>
      <Tag x={540} y={236} on={pop(t, T.anti)} size={64} bg="#FBD5D2">հակաթույն չէ</Tag>
    </>
  );
};
// a Japanese inn cut open: the same 13 men on two evenings, upstairs without water, downstairs with about a litre each
const ROBES = ["#4C5C8C", "#6B7F72", "#8A6A5A", "#5E5A7E", "#3F7A86", "#7A5C74"];
const arcM = (up: boolean): Part => ({ g: once("hk-arc", () => new THREE.TorusGeometry(0.042, 0.0095, 6, 14, Math.PI)), c: "#2B2530", at: [0, up ? 0.845 : 0.87, 0.156], rot: [0, 0, up ? 0 : Math.PI] });
const manGeo = (i: number, ill: boolean) => build(`hk-man${i}${ill}`, () => {
  const c = ROBES[i % 6], sk = ["#F2C6A0", "#EDB98F", "#F5D0AE"][i % 3], hair = i % 6 === 4 ? "#8E8A92" : i % 2 ? "#2C2430" : "#3B3038", w = i % 5 === 3 ? 1.12 : 1;
  const p: Part[] = [{ g: once("hk-robe", () => new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [0.25, 0.01], [0.26, 0.12], [0.19, 0.32], [0.185, 0.5], [0.195, 0.62], [0.1, 0.735], [0, 0.75]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(22), 20)), c, s: [w, 1, 0.82 * w] }, { g: CY(0.2 * w, 0.075, 20), c: i % 2 ? "#E9DCC0" : "#2E2A40", at: [0, 0.37, 0], s: [1, 1, 0.85] },
    stick([-0.066, 0.742, 0.075], [-0.05, 0.63, 0.16], 0.017, 0.017, "#F7F2E8"), stick([-0.05, 0.63, 0.16], [0.02, 0.43, 0.163], 0.017, 0.014, "#F7F2E8"), stick([0.066, 0.742, 0.075], [0.05, 0.63, 0.16], 0.017, 0.017, "#F7F2E8"), stick([0.05, 0.63, 0.16], [0.012, 0.52, 0.162], 0.017, 0.014, "#F7F2E8"), { g: SP(1), c: sk, at: [0, 0.905, 0], s: [0.168, 0.174, 0.165] }];
  if (i % 7 !== 5) p.push({ g: once("hk-mcap", () => new THREE.SphereGeometry(0.18, 20, 12, 0, Math.PI * 2, 0, 1.4).rotateX(-0.5)), c: hair, at: [0, 0.912, -0.004] });
  for (const q of [-1, 1]) {
    p.push({ g: SP(0.026), c: sk, at: [q * 0.167, 0.895, 0] });
    if (ill) p.push(stick([q * 0.04, 0.935, 0.158], [q * 0.095, 0.915, 0.14], 0.0105, 0.0105, "#2B2530"), stick([q * 0.03, 0.975, 0.156], [q * 0.1, 0.955, 0.138], 0.009, 0.009, hair), stick([q * 0.18 * w, 0.6, 0.02], [q * 0.3, 0.7, 0.08], 0.062, 0.052, c), stick([q * 0.3, 0.7, 0.08], [q * 0.2, 0.89, 0.06], 0.05, 0.04, c), { g: SP(0.047), c: sk, at: [q * 0.188, 0.935, 0.05] });
    else p.push({ g: SP(1), c: "#2B2530", at: [q * 0.06, 0.922, 0.152], s: [0.019, 0.027, 0.012] }, stick([q * 0.035, 0.972, 0.156], [q * 0.09, 0.972, 0.142], 0.008, 0.008, hair), { g: SP(1), c: "#F08A8A", at: [q * 0.1, 0.875, 0.125], s: [0.026, 0.017, 0.012] });
  }
  if (!ill) p.push(stick([-0.18 * w, 0.6, 0.02], [-0.2, 0.42, 0.14], 0.062, 0.05, c), stick([-0.2, 0.42, 0.14], [-0.1, 0.4, 0.24], 0.05, 0.042, c), { g: SP(0.044), c: sk, at: [-0.085, 0.4, 0.255] }, stick([0.18 * w, 0.6, 0.02], [0.27, 0.5, 0.14], 0.062, 0.05, c), stick([0.27, 0.5, 0.14], [0.15, 0.66, 0.24], 0.05, 0.042, c), { g: SP(0.044), c: sk, at: [0.135, 0.68, 0.25] }, { g: CY(0.024, 0.045, 14, 0.038), c: "#FFFFFF", at: [0.11, 0.72, 0.28] });
  p.push(arcM(ill));
  return p;
});
const FL2 = [1.72, 0.12];
const MEN = Array.from({ length: 13 }, (_, i) => ({ i, x: i < 7 ? (i - 3) * 0.49 : (i - 7 - 2.5) * 0.49, z: i < 7 ? 0.1 : -0.42, y: i < 7 ? 0 : 0.17 }));
const innGeo = () => build("hk-inn", () => {
  const p: Part[] = [{ g: BX(4.4, 0.24, 2.4, 0.04), c: "#8D8792", at: [0, -0.12, 0.05] }], wood = "#6B4630", w = 3.86;
  for (const f of FL2) {
    p.push({ g: BX(w + 0.2, 0.12, 1.95), c: wood, at: [0, f - 0.06, 0] }, { g: BX(w, 0.02, 1.85), c: "#D3BE86", at: [0, f + 0.005, 0] }, ...[-2, -1, 0, 1, 2].map((i): Part => ({ g: BX(0.02, 0.024, 1.85), c: "#8E8250", at: [i * 0.76, f + 0.005, 0] })), { g: BX(w, 0.17, 0.62), c: "#8A5A3A", at: [0, f + 0.085, -0.5] }, { g: BX(w, 0.016, 0.6), c: "#D3BE86", at: [0, f + 0.175, -0.5] });
    p.push({ g: BX(w, 1.44, 0.05), c: "#F6EBD0", at: [0, f + 0.76, -0.88] });
    for (let i = 0; i <= 14; i++) p.push({ g: BX(i % 2 ? 0.02 : 0.045, 1.44, 0.03), c: wood, at: [-w / 2 + (i * w) / 14, f + 0.76, -0.85] });
    for (const y of [0.42, 0.78, 1.14]) p.push({ g: BX(w, 0.018, 0.025), c: wood, at: [0, f + y + 0.1, -0.85] });
    for (const q of [-1, 1]) p.push({ g: BX(0.12, 1.52, 0.12), c: wood, at: [q * 1.98, f + 0.74, 0.88] }, { g: BX(0.12, 1.52, 0.12), c: wood, at: [q * 1.98, f + 0.74, -0.88] }, { g: BX(0.05, 1.44, 1.7), c: "#EFE2C4", at: [q * 1.98, f + 0.74, 0] });
    p.push({ g: BX(w + 0.24, 0.13, 0.12), c: wood, at: [0, f + 1.44, 0.88] });
    // the low table
    p.push({ g: BX(3.5, 0.05, 0.4, 0.015), c: "#8A4B32", at: [0, f + 0.27, 0.6] }, ...[-1.6, -0.55, 0.55, 1.6].map((x): Part => ({ g: BX(0.08, 0.25, 0.3), c: "#6B3826", at: [x, f + 0.125, 0.6] })));
  }
  const y = 3.26;
  p.push({ g: BX(4.3, 0.12, 2.1), c: wood, at: [0, y, 0] });
  for (const q of [-1, 1]) p.push({ g: BX(4.9, 0.09, 1.55, 0.03), c: "#56607E", at: [0, y + 0.42, q * 0.62], rot: [q * 0.55, 0, 0] });
  for (let i = 0; i < 25; i++) p.push({ g: CY(0.045, 1.55, 8), c: "#67719180".slice(0, 7), at: [-2.4 + i * 0.2, y + 0.475, 0.64], rot: [Math.PI / 2 + 0.55, 0, 0] });
  p.push({ g: BX(5.0, 0.17, 0.2, 0.06), c: "#454E6A", at: [0, y + 0.86, 0] }, ...[-1, 1].map((q): Part => ({ g: BX(0.2, 0.32, 0.24, 0.05), c: "#454E6A", at: [q * 2.46, y + 0.92, 0] })));
  return p;
});
const lampGeo = () => build("hk-lamps", () => FL2.flatMap((f) => [-1.72, 1.72].flatMap((x): Part[] => [{ g: SP(1), c: "#F0573E", at: [x, f + 1.2, 0.8], s: [0.1, 0.125, 0.1] }])));
const lampCaps = () => build("hk-lampc", () => FL2.flatMap((f) => [-1.72, 1.72].flatMap((x): Part[] => [...[-0.12, 0.12].map((y): Part => ({ g: CY(0.05, 0.03, 16), c: "#2B2530", at: [x, f + 1.2 + y, 0.8] })), stick([x, f + 1.32, 0.8], [x, f + 1.42, 0.8], 0.006, 0.006, "#2B2530")])));
const sakeGeo = (lite: boolean) => build(`hk-sake${lite}`, () => Array.from({ length: 13 }, (_, i) => (i - 6) * 0.262).flatMap((x): Part[] => lite
  ? [{ g: CY(0.043, 0.17, 18), c: "#58B9F2", at: [x + 0.09, 0.085, -0.02] }, { g: CY(0.043, 0.05, 18, 0.017), c: "#8FD3F7", at: [x + 0.09, 0.195, -0.02] }, { g: CY(0.019, 0.026, 14), c: "#FFFFFF", at: [x + 0.09, 0.232, -0.02] }, { g: CY(0.0436, 0.05, 18), c: "#FFFFFF", at: [x + 0.09, 0.08, -0.02] }]
  : [{ g: once("hk-tok", () => new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [0.034, 0], [0.043, 0.05], [0.034, 0.1], [0.014, 0.135], [0.024, 0.165], [0, 0.16]].map(([a, b]) => new THREE.Vector2(a, b))).getPoints(16), 16)), c: "#FBF8F2", at: [x - 0.04, 0, 0] }, { g: CY(0.0395, 0.012, 16), c: "#4C6FB5", at: [x - 0.04, 0.072, 0] }]));
const Inn: React.FC<{ t: number; ill: boolean; water?: number; heads?: number; calm?: boolean; glow?: number }> = ({ t, ill, water = 1, heads = 0, calm, glow = 1 }) => (
  <group>
    <Built g={innGeo()} mat={painted(0.8)} /><Built g={lampGeo()} mat={painted(0.6, { emissive: "#FF6A3A", glow: Math.round(glow * 8) / 10 })} shadow={false} /><Built g={lampCaps()} shadow={false} />
    {FL2.map((f, fi) => <group key={f}>
      {MEN.map((m) => <Built key={m.i} g={manGeo(m.i, ill)} at={[m.x, f + m.y + (calm ? 0 : ill ? 0 : 0.022 * Math.max(0, Math.sin(t * 3.4 + m.i * 1.3 + fi))), m.z]} rot={[0, -m.x * 0.05, calm ? 0 : 0.03 * Math.sin(t * 2.2 + m.i)]} scale={0.91} />)}
      <Built g={sakeGeo(false)} at={[0, f + 0.296, 0.62]} mat={painted(0.35, { coat: 0.5 })} />
      {fi === 1 && water > 0.02 ? <Built g={sakeGeo(true)} at={[0, f + 0.296, 0.62]} scale={[1, water, 1]} mat={painted(0.2, { coat: 0.8 })} /> : null}
    </group>)}
    {heads > 0.01 ? <Minis items={FL2.flatMap((f) => MEN.map((m) => ({ p: [m.x, f + m.y + 0.955 + (calm ? 0 : 0.028 * Math.abs(Math.sin(t * BEAT * 0.5 * Math.PI))), m.z] as V3, s: 0.62 * clamp01(heads * 1.6 - 0.6 * (m.i / 12)) })))} /> : null}
  </group>
);
const fujiGeo = () => build("hk-fuji", () => [{ g: once("hk-fj1", () => new THREE.LatheGeometry([[9, 0], [5.2, 2.2], [2.6, 4.9], [1.05, 7.1], [0, 7.15]].map(([a, b]) => new THREE.Vector2(a, b)), 40)), c: "#7F8CC2" }, { g: once("hk-fj2", () => new THREE.LatheGeometry([[2.45, 5.15], [2.1, 5.35], [1.09, 7.16], [0, 7.22]].map(([a, b]) => new THREE.Vector2(a, b)), 40)), c: "#FFFFFF" }, ...Array.from({ length: 9 }, (_, i): Part => { const a = (i / 9) * Math.PI * 2; return stick([Math.sin(a) * 2.1, 5.55, Math.cos(a) * 2.1], [Math.sin(a) * 3.0, 4.5, Math.cos(a) * 3.0], 0.34, 0.05, "#FFFFFF"); })]);
const pineGeo = () => build("hk-pine", () => [[-3.1, 0.6, 1], [3.15, -0.3, 1.25], [-3.5, -1.6, 1.4], [3.6, 1.0, 0.8]].flatMap(([x, z, s]): Part[] => [stick([x, 0, z], [x + 0.12 * s, 1.1 * s, z], 0.08, 0.05, "#6B4630"), ...[[0, 1.1, 0.5], [0.34, 0.86, 0.34], [-0.3, 0.74, 0.36], [0.1, 1.4, 0.34]].map(([a, b, r]): Part => ({ g: SP(1), c: "#4B7F5C", at: [x + a * s, b * s, z], s: [r * s, r * s * 0.52, r * s * 0.8] }))]));
const Japan: React.FC<ShotP> = ({ t, T }) => {
  const ill = t > T.result - 0.42, day = smooth((t - T.result + 0.75) / 0.6), water = Math.min(1.05, pop(t, T.litre - 0.75)), heads = smooth((t - T.result + 0.15) / 0.9), both = t > T.result - 0.6, low = t > T.ev2 - 0.1;
  const cam = shotAt(t, [{ at: 0, c: [0, 2.35, 0], h: 5.3, yaw: -0.34, pitch: 0.03 }, { at: T.japan - 0.1, dur: 1.5, c: [0, 2.2, 0], h: 4.5, yaw: -0.16, pitch: 0.05 }, { at: T.men - 0.35, dur: 1.0, c: [0, 2.42, 0.2], h: 2.62, yaw: 0.05, pitch: 0.1 }, { at: T.sake, dur: 2.2, c: [0, 2.4, 0.2], h: 2.5, yaw: -0.06, pitch: 0.12 }, { at: T.ev2 - 0.25, dur: 0.8, c: [0, 0.82, 0.2], h: 2.5, yaw: 0.04, pitch: 0.12 }, { at: T.result - 0.55, dur: 0.8, c: [0, 1.56, 0], h: 3.72, yaw: -0.05, pitch: 0.06 }, { at: T.nodiff - 0.2, dur: 1.7, c: [0, 1.56, 0], h: 3.5, yaw: 0.07, pitch: 0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.7, 0.2]} area={3.4} floor={false} bg="#6A6FB0" light={lerp(1.9, 2.6, day)} ambient={lerp(0.78, 0.95, day)} keyColor={day > 0.5 ? "#fff1de" : "#ffd9a6"} keyDir={[2.6, 3.4, 7]}>
        <Sky c={["#F7B7A0", "#9A86C6", "#454E92"]} to={["#FFF0DA", "#CFE4F2", "#8FC2E6"]} k={day} /><Built g={fujiGeo()} at={[-2.6, -1.2, -13]} mat={painted(0.95, { tint: hexMix("#C9B4E0", "#FFFFFF", day) })} shadow={false} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.24, 0]} material={clay("#7E9A78", { rough: 1 })} receiveShadow><circleGeometry args={[14, 60]} /></mesh><Built g={pineGeo()} at={[0, -0.24, 0]} />
        <Inn t={t} ill={ill} water={water} heads={heads} glow={1 - 0.8 * day} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.men - 0.05) * (1 - ramp(t, T.ev1 - 0.15, 0.2))} size={58}>13 տղամարդ, 2 երեկո</Tag>
      <Tag x={540} y={236} on={both || low ? 0 : pop(t, T.ev1)} size={56} bg="#FFE0A8">սակե՝ առանց ջրի</Tag>
      <Tag x={540} y={236} on={low && !both ? pop(t, T.ev2) : 0} size={56} bg="#BFE4F9">սակե + մոտ 1 լիտր ջուր</Tag>
      {both ? <><Tag p={[0, FL2[0] + 0.07, 0.95]} view={cam} on={pop(t, T.result - 0.1)} size={38} bg="#FFE0A8">առանց ջրի</Tag><Tag p={[0, FL2[1] + 0.07, 0.95]} view={cam} on={pop(t, T.result + 0.1)} size={38} bg="#BFE4F9">ջրով</Tag></> : null}
      <Tag x={540} y={236} on={pop(t, T.nodiff)} size={58}>տարբերություն չգտան</Tag>
    </>
  );
};
const COAT = "#FFFFFF";
const Magnifier: React.FC<{ s?: number }> = ({ s = 1 }) => <group scale={s}><mesh material={metal("#D2A64C")} castShadow><torusGeometry args={[0.11, 0.014, 12, 40]} /></mesh><Ball at={[0, 0, 0]} r={[0.105, 0.105, 0.012]} mat={clay("#DDF1FA", { opacity: 0.35, rough: 0.04, coat: 1 })} shadow={false} /><Seg a={[0.08, -0.08, 0]} b={[0.19, -0.19, 0]} r={0.016} mat={clay("#A87B50")} /></group>;
// the trial was small, and it points one way: the same vodka gives the same hangover, with the water or without
const Same: React.FC<ShotP> = ({ t, T }) => {
  const X = 0.4, on = smooth((t - T.saves + 0.15) / 0.2), eq = pop(t, T.same - 0.05), cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0.1], h: 1.8, yaw: 0.16, pitch: 0.1 }, { at: T.small - 0.1, dur: 1.9, c: [0, 0.99, 0.15], h: 1.32, yaw: 0.05, pitch: 0.17 }, { at: T.same - 0.1, dur: 1.4, c: [0, 0.99, 0.2], h: 1.2, yaw: -0.05, pitch: 0.17 }]);
  const cups = (q: number, i: number, c: "a" | "w") => { const at0 = T.small + 0.25 + 0.14 * i + (c === "w" ? 1.3 : 0); return { x: q * X + (i - 1) * 0.15, z: c === "a" ? 0.46 : 0.6, s: Math.min(1.06, pop(t, at0)) * (c === "a" ? 1.35 : 1.05) }; };
  return (
    <>
      <Studio view={cam} at={[0, 1, 0.1]} area={2.4} floor={false} bg="#8FC2E6" light={2.6} ambient={0.95} keyDir={[2.6, 3.4, 7]}>
        <Sky c={["#FFF0DA", "#CFE4F2", "#8FC2E6"]} to={["#FFF0DA", "#CFE4F2", "#8FC2E6"]} k={1} /><Built g={fujiGeo()} at={[0, 0.1, -13]} scale={0.3} mat={painted(0.95)} shadow={false} /><Built g={pineGeo()} at={[0, -0.02, -1.4]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={clay("#7E9A78", { rough: 1 })} receiveShadow><circleGeometry args={[14, 60]} /></mesh>
        <Built g={barGeo()} at={[0, 0, 0.3]} mat={painted(0.8)} />
        {[-1, 1].map((q) => <React.Fragment key={q}>
          {[0, 1, 2].map((i) => { const a = cups(q, i, "a"), w = cups(q, i, "w"); return <React.Fragment key={i}><Wine at={[a.x, TY, a.z]} s={a.s} c={AMBER} k={0.9} />{q > 0 ? <WaterGlass at={[w.x, TY, w.z]} s={w.s} k={0.85} /> : null}</React.Fragment>; })}
          <Khum t={t} at={[q * X, TY + 0.01 + 0.05 * on * hit(t), -0.02]} s={1.24 + 0.12 * on} yaw={-q * 0.12} play={on} mouth={on > 0.5 ? "laugh" : "grin"} brow={on > 0.5 ? 1 : 0.4} look={[on > 0.5 ? 0 : -q * 0.7, on > 0.5 ? 0 : -0.2]} hands={on > 0.5 ? undefined : [[-0.16, 0.1, 0.14], [0.16, 0.1, 0.14]]} />
          <Bang at={[q * X, TY + 0.24, 0.1]} t={t} r={0.36} k={on} />
        </React.Fragment>)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.small + 0.05) * (1 - ramp(t, T.same - 0.3, 0.2))} size={56}>փոքր փորձ՝ 13 հոգի</Tag>
      <Tag x={540} y={236} on={pop(t, T.saves - 0.05)} size={60} bg="#FBD5D2">նույն խումհարը</Tag>
      <Tag p={[0, 1.0, 0.3]} view={cam} on={eq} size={84} bg={GOLD}>=</Tag>
    </>
  );
};
// a bottle of vodka with a face, looking for a free glass
const Vodka: React.FC<{ at: V3; t: number; s?: number; yaw?: number; walk?: number; sad?: number; up?: number; look?: number }> = ({ at, t, s = 1, yaw = 0, walk = 0, sad = 0, up = 0, look = 0 }) => {
  const st = walk * Math.sin(t * 13), y = 0.06 + walk * 0.02 * Math.abs(st), arm = clay("#C9D9E6", { rough: 0.3 });
  return (
    <group position={at} rotation={[0, yaw, 0.1 * st]} scale={s}>
      {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.028, y + 0.02, 0]} b={[q * 0.034, 0.025 + 0.025 * Math.max(0, q * st), 0.01]} r={0.009} mat={INK()} /><Ball at={[q * 0.036, 0.012 + 0.025 * Math.max(0, q * st), 0.02]} r={[0.022, 0.013, 0.034]} mat={gloss("#D7263D")} /></group>)}
      <group position={[0, y, 0]} scale={[1 + 0.05 * sad, 1 - 0.08 * sad, 1 + 0.05 * sad]}>
        <Lathe at={[0, 0, 0]} name="hk-vod" pts={[[0, 0], [0.056, 0], [0.06, 0.012], [0.06, 0.24], [0.045, 0.29], [0.021, 0.325], [0.021, 0.37], [0, 0.37]]} mat={gloss("#DCEAF4", { rough: 0.08, coat: 1 })} /><mesh position={[0, 0.385, 0]} material={gloss("#D7263D")} castShadow><cylinderGeometry args={[0.026, 0.026, 0.042, 26]} /></mesh>
        <mesh position={[0, 0.075, 0]} material={clay("#FFFFFF", { rough: 0.6 })}><cylinderGeometry args={[0.0612, 0.0612, 0.1, 36]} /></mesh><mesh position={[0, 0.119, 0]} material={clay("#D7263D", { rough: 0.6 })}><cylinderGeometry args={[0.0616, 0.0616, 0.012, 36]} /></mesh><Words at={[0, 0.072, 0.0628]} h={0.05} color="#D7263D">օղի</Words>
        {[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.026, 0.19, 0.05]} r={[0.02, 0.025, 0.012]} mat={WHITE()} shadow={false} /><Ball at={[q * 0.026 + 0.008 * look, 0.188 - 0.008 * sad, 0.061]} r={[0.009, 0.012, 0.005]} mat={INK()} shadow={false} /><Seg a={[q * 0.012, 0.226 + 0.01 * sad, 0.054]} b={[q * 0.044, 0.226 - 0.012 * sad, 0.044]} r={0.004} mat={INK()} shadow={false} /></group>)}
        <Tube name={`hk-vm${sad > 0.5 ? 1 : 0}`} pts={sad > 0.5 ? [[-0.018, 0.142, 0.059], [0, 0.152, 0.0615], [0.018, 0.142, 0.059]] : [[-0.02, 0.154, 0.059], [0, 0.142, 0.0615], [0.02, 0.154, 0.059]]} r={0.0042} mat={INK()} shadow={false} />
        {[-1, 1].map((q) => { const h: V3 = mix([q * 0.1, lerp(0.09, 0.03, sad), 0.05], [q * 0.12, 0.3, 0.05], up); return <group key={q}><Seg a={[q * 0.057, 0.16, 0]} b={h} r={0.009} mat={arm} /><Ball at={h} r={0.018} mat={WHITE()} /></group>; })}
      </group>
    </group>
  );
};
// the real reason: while the glass is full of water, the vodka has nowhere to go
const NoRoom: React.FC<ShotP> = ({ t, T }) => {
  const a = T.sip - 0.25, up = smooth((t - a) / 0.35), k = 0.9 - 0.35 * smooth((t - a - 0.3) / 1.6), come = clamp01((t - T.room - 0.1) / 1.0), sad = smooth((t - T.vodka + 0.1) / 0.3), go = clamp01((t - T.vodka - 0.55) / 0.8), x = lerp(lerp(0.95, 0.27, smooth(come)), 0.75, go), walk = (come > 0.02 && come < 0.98) || go > 0.02 ? 1 : 0, ask = smooth((t - T.room - 1.15) / 0.2) * (1 - sad);
  const cam = shotAt(t, [{ at: 0, c: [0.12, 1.1, 0], h: 1.55, yaw: -0.2, pitch: 0.08 }, { at: T.room - 0.1, dur: 1.7, c: [0.1, 1.09, 0.05], h: 1.24, yaw: 0.02, pitch: 0.09 }, { at: T.vodka - 0.25, dur: 0.6, c: [0.12, 1.02, 0.1], h: 1.08, yaw: 0.08, pitch: 0.09 }]);
  const pose = sit({ lean: -0.02, arms: [{ to: mix([-0.22, 0.88, 0.32], [-0.115, 1.05, 0.26], up), pole: [-1, -0.7, 0] }, { to: [0.18, 0.84, 0.3], pole: [1, -0.5, 0] }], head: { pitch: -0.1 * up, yaw: 0.12 * ask }, face: { smile: up > 0.6 ? 0.3 : 0.9, brow: 0.6, blush: 0.7 } }), dir: V3 = [0.55, 0.45, 0.6], p = palm(pose, 0, dir, 0.1);
  return (
    <>
      <Feast view={cam} t={t}>
        <Guy at={[0, 0, SEAT]} look={HERO} pose={pose} eyes={{ yaw: 0.45 * come, pitch: -0.2, open: up > 0.6 ? 0.7 : 0.95 }} onHead={<PartyHat />} hands={[{ i: 0, dir, up: [-0.7, 0.4, 0.4], pose: "open" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }]}><group position={[p[0] + 0.02, p[1] - 0.06, p[2] + 0.02]} rotation={[-0.75 * up, 0, 0]}><WaterGlass at={[0, 0, 0]} s={1.3} k={k} /></group></Guy>
        <Jermuk at={[-0.27, TY, 0.32]} s={1.35} />
        <Vodka at={[x, TY, 0.36]} t={t} s={1.15} walk={walk} yaw={go > 0.02 ? 1.1 : come < 1 ? -0.95 : -0.3} sad={sad} up={ask * (0.7 + 0.3 * Math.sin(t * 12))} look={-1} />
      </Feast>
      <Tag x={540} y={236} on={pop(t, T.vodka - 0.05)} size={60} bg="#BFE4F9">օղու տեղ չկա</Tag>
    </>
  );
};

// ================================================================ food: the same glass on an empty and on a full stomach
const bellyGeo = (full: boolean) => build(`hk-belly${full}`, () => full ? [{ g: SP(1), c: "#E9C58E", at: [-0.035, -0.045, 0.012], s: [0.055, 0.03, 0.03] }, { g: SP(1), c: "#E9C58E", at: [0.045, -0.05, 0.016], s: [0.05, 0.028, 0.03] }, { g: SP(1), c: "#9A4A34", at: [0.0, -0.012, 0.018], s: [0.045, 0.026, 0.03] }, { g: SP(1), c: "#7FB36B", at: [-0.05, 0.004, 0.014], s: [0.03, 0.02, 0.025] }, { g: SP(1), c: "#F2F0E4", at: [0.048, 0.0, 0.02], s: [0.026, 0.024, 0.024] }, { g: SP(1), c: "#D7263D", at: [0.0, 0.028, 0.016], s: [0.022, 0.022, 0.022] }] : [{ g: SP(1), c: "#C98F5E", at: [0.01, -0.068, 0.02], s: [0.008, 0.005, 0.008] }, { g: SP(1), c: "#C98F5E", at: [-0.02, -0.066, 0.02], s: [0.006, 0.004, 0.006] }]);
const Food: React.FC<ShotP> = ({ t, T }) => {
  const X = 0.3, drink = smooth((t - T.sameCup + 0.15) / 0.3) * (1 - smooth((t - T.inBlood + 0.1) / 0.3)), kc = 0.9 * (1 - smooth((t - T.sameCup - 0.1) / 0.8)), rise = smooth((t - T.inBlood + 0.1) / 1.5), lv = [0.86 * rise, 0.45 * rise], hot = smooth((t - T.lessA + 0.4) / 0.5), come = clamp01((t - T.inBlood - 0.3) / 1.4), eat = during(t, T.full - 0.4, T.sameCup - 0.15, 0.2);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.92, 0], h: 2.3, yaw: 0.22, pitch: 0.07 }, { at: T.food.start - 0.05, dur: 0.9, c: [-0.2, 0.98, 0], h: 1.5, yaw: 0.16, pitch: 0.06 }, { at: T.full - 0.35, dur: 0.55, c: [0.22, 0.98, 0], h: 1.5, yaw: -0.14, pitch: 0.06 }, { at: T.sameCup - 0.2, dur: 0.6, c: [0, 0.86, 0.1], h: 1.92, yaw: 0.03, pitch: 0.07 }, { at: T.lessA - 0.3, dur: 0.9, c: [0, 0.82, 0.15], h: 1.84, yaw: -0.04, pitch: 0.07 }]);
  return (
    <>
      <Home view={cam} t={t} at={[0, 0.9, 0]} area={2.2} tree={null}>
        {[-1, 1].map((q, i) => { const full = q > 0, chew = full ? eat * (0.5 + 0.5 * Math.sin(t * 11)) : 0, growl = !full && t < T.full ? 0.012 * Math.sin(t * 26) : 0, inn = full ? 0 : 1, ha: V3 = mix([-q * 0.26, 0.88, 0.3], [-q * 0.115, 1.05, 0.26], drink), free: V3 = full ? mix([0.2, 0.8, 0.32], [0.07, 1.06, 0.29], eat * (0.5 + 0.5 * Math.sin(t * 5.5))) : [-0.2, 0.62, 0.27];
          const pose = sit({ lean: -0.04, arms: full ? [{ to: ha, pole: [-1, -0.7, 0] }, { to: free, pole: [1, -0.6, 0] }] : [{ to: free, pole: [-1, -0.4, 0] }, { to: ha, pole: [1, -0.7, 0] }], head: { pitch: -0.1 * drink + (full ? 0 : 0.08 * (1 - hot)), roll: full ? 0 : 0.14 * hot * Math.sin(t * 3) }, face: full ? { smile: 1, open: chew, blush: 0.7 + 0.2 * rise, brow: 0.3 } : { smile: hot > 0.5 ? 0.5 : -0.7, worry: 0.8 * (1 - hot), blush: 0.4 + 0.6 * rise } });
          const d: V3 = [-q * 0.55, 0.45, 0.6].map((v, j) => j === 0 ? (full ? 0.55 : -0.55) : v) as V3, g = palm(pose, inn as 0 | 1, d, 0.1);
          return (
            <group key={q}>
              <Built g={onTable("fstool", () => [{ g: CY(0.2, 0.05, 30), c: "#A87B50", at: [0, 0.4, 0] }, ...[0, 1, 2].map((j): Part => stick([0.13 * Math.cos(j * 2.1 + 0.5), 0.38, 0.13 * Math.sin(j * 2.1 + 0.5)], [0.2 * Math.cos(j * 2.1 + 0.5), 0, 0.2 * Math.sin(j * 2.1 + 0.5)], 0.02, 0.018, "#8A5F3F"))])} at={[q * X, 0, -0.25]} />
              <Guy at={[q * X, 0, -0.25]} look={FRIENDS[full ? 1 : 0]} pose={pose} eyes={full ? { open: 0.9, pitch: -0.1 } : { open: hot > 0.5 ? 0.6 : 0.85, cross: 0.4 * hot, pitch: hot > 0.5 ? 0 : -0.25 }} hands={[0, 1].map((h): HandSpec => h === inn ? { i: h as 0 | 1, dir: d, up: [full ? -0.7 : 0.7, 0.4, 0.4], pose: "open" } : { i: h as 0 | 1, dir: full ? [-0.5, 0.6, 0.4] : [0.6, 0, 0.5], up: full ? [0.6, 0.2, 0.5] : [0, 0.4, 1], pose: full ? "fist" : "flat" })}
                onTorso={<group position={[growl, 0.22, 0.125]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay(full ? "#C4583F" : "#3A2230", { rough: 0.7 })}><cylinderGeometry args={[0.1, 0.1, 0.02, 40]} /></mesh><mesh material={metal(GOLD)} castShadow position={[0, 0, 0.01]}><torusGeometry args={[0.102, 0.014, 14, 44]} /></mesh><Built g={bellyGeo(full)} /></group>}>
                <group position={[g[0] - q * 0.0, g[1] - 0.06, g[2] + 0.02]} rotation={[-0.75 * drink, 0, 0]}><Wine at={[0, -0.03, 0]} s={1.4} c={AMBER} k={kc} /></group>
                {full && eat > 0.2 ? <Ball at={palm(pose, 1, [-0.5, 0.6, 0.4], 0.12)} r={[0.045, 0.03, 0.03]} mat={clay("#E9C58E", { rough: 0.9 })} /> : null}
              </Guy>
              <group position={[q * 0.42, 0, 0.44]} scale={0.62}><Vial at={[0, 0, 0]} k={lv[i]} t={t} /></group>
            </group>
          ); })}
        {come > 0 ? <Khum t={t} at={[lerp(0.25, -0.1, smooth(come)), 0, 0.62]} s={0.95} yaw={come < 1 ? -1.0 : -0.5} walk={come < 1 ? t * 2.4 : undefined} mouth={come < 1 ? "grin" : "laugh"} brow={0.8} look={[-0.6, 0.3]} hands={[[-0.2, 0.24, 0.1], [0.2, 0.1, 0.06]]}><Case at={[0.27, -0.03, 0.05]} s={0.9} yaw={0.4} /></Khum> : null}
      </Home>
      <Tag x={540} y={236} on={t < T.full - 0.2 ? pop(t, T.hungry - 0.1) : 0} size={72}>սոված</Tag><Tag x={540} y={236} on={t < T.sameCup - 0.15 ? pop(t, T.full - 0.05) : 0} size={72} bg="#CFE8B5">կուշտ</Tag>
      <Tag x={540} y={236} on={pop(t, T.sameCup) * (1 - ramp(t, T.inBlood - 0.2, 0.15))} size={60}>նույն բաժակը</Tag><Tag x={540} y={236} on={pop(t, T.inBlood)} size={54} bg="#FFE0A8">ալկոհոլն արյան մեջ</Tag>
      {t > T.inBlood ? <Tag x={196} y={1222} on={1} size={30} bg="#FFF7EE">սխեմա</Tag> : null}
    </>
  );
};

// ================================================================ beer
const Heart: React.FC<{ at: V3; s: number; roll?: number }> = ({ at, s, roll = 0 }) => s <= 0.003 ? null : <group position={at} rotation={[0, 0, roll]} scale={[s, s, s * 0.6]}><Puff name="hk-heart2" pts={HEARTP} at={[0, 0, -0.3]} depth={0.3} bevel={0.28} mat={clay("#F0567F", { rough: 0.3, coat: 0.5, emissive: "#F0567F", glow: 0.25 })} /></group>;
// the one who is glad about the beer is the hangover
const BeerLove: React.FC<ShotP> = ({ t, T }) => {
  const see = smooth((t - T.beer.start - 0.55) / 0.35), pose = slump(t, { bang: 0, yaw: -0.3, worry: 0.7, smile: -0.5 }), at: V3 = [0.36, 0, HZ], cam = shotAt(t, [{ at: 0, c: [-0.02, 0.98, 0.25], h: 0.98, yaw: 0.26, pitch: 0.1 }, { at: T.beer.start - 0.05, dur: 2.0, c: [-0.02, 0.98, 0.25], h: 0.84, yaw: 0.04, pitch: 0.12 }]);
  return (
    <>
      <Home view={cam} t={t} at={[0, 0.9, 0.1]} area={1.8} rug={false}>
        <Chair at={[0.36, 0, HZ]} color="#A87B50" /><Cloth at={[0, 0, TZ]} /><Built g={onTable("beer", () => [...tang(0.55, 0.05), ...tang(0.62, 0.14), ...bits(40, 1.9, 0.7, "br")])} at={[0, TY, TZ]} />
        <Guy at={at} look={HERO} pose={pose} hands={HEADHANDS} bags={1} eyes={{ yaw: -0.5, pitch: -0.1, open: 0.62 }} />
        <Beer at={[-0.02, TY, 0.52]} s={1.95} t={t} />
        <Khum t={t} at={[-0.29, TY, 0.5]} s={1.3} yaw={lerp(0.2, 0.62, see)} roll={-0.1 * see + 0.03 * Math.sin(t * 6)} hearts={see} mouth={see > 0.5 ? "laugh" : "o"} brow={-0.7} look={[0.8, 0.3]} hands={see > 0.3 ? [[0.02, 0.22, 0.2], [0.17, 0.12, 0.13]] : [[-0.16, 0.28, 0.12], [0.17, 0.3, 0.12]]} />
        {[0, 1, 2, 3].map((i) => { const u = frac(t * 0.6 + i / 4); return <Heart key={i} at={[-0.34 + 0.13 * i + 0.03 * Math.sin(t * 3 + i), 1.2 + 0.42 * u, 0.5]} s={0.04 * see * Math.sin(Math.PI * u)} roll={0.2 * Math.sin(t * 4 + i)} />; })}
      </Home>
    </>
  );
};
const BeerSip: React.FC<ShotP> = ({ t, T }) => {
  const a = T.one, up = smooth((t - a) / 0.4) * (1 - smooth((t - T.light + 0.05) / 0.4)), k = 1 - 0.5 * smooth((t - a - 0.35) / 1.0), nap = smooth((t - T.light + 0.45) / 0.5), wake = smooth((t - T.notLong - 0.25) / 0.25), wake2 = smooth((t - T.notLong - 0.62) / 0.2);
  const pose = sit({ lean: -0.06, arms: [{ to: [lerp(-0.27, -0.115, up), lerp(0.86, 1.05, up), lerp(0.32, 0.26, up)], pole: [-1, -0.7, 0] }, { to: [0.3, 0.72, 0.2], pole: [1, -0.4, -0.3] }], head: { pitch: -0.12 * up, roll: 0.05 * nap }, face: { smile: nap > 0.5 ? 0.6 : -0.7, worry: lerp(0.9, 0.1, nap), blush: 0.8 } }), dir: V3 = [0.55, 0.45, 0.6], p = palm(pose, 0, dir, 0.1), at: V3 = [0.1, 0, -0.62], H = headTop(pose, at);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.02, -0.4], h: 1.8, yaw: -0.62, pitch: 0.08 }, { at: T.one - 0.1, dur: 2.4, c: [0.05, 1.12, -0.4], h: 1.5, yaw: -0.4, pitch: 0.08 }, { at: T.notLong - 0.02, dur: 0.02, c: [H[0], H[1] + 0.22, H[2]], h: 0.74, yaw: -0.18, pitch: 0.06 }, { at: T.notLong + 0.1, dur: 1.0, c: [H[0], H[1] + 0.25, H[2]], h: 0.6, yaw: -0.02, pitch: 0.03 }]);
  return (
    <>
      <Home view={cam} t={t} at={[0, 0.9, -0.4]} area={2.0} tree={[-1.5, 0, -1.15]}>
        <Sofa at={[0.1, 0, -0.78]} />
        <Guy at={at} look={HERO} pose={pose} bags={1 - 0.5 * nap} eyes={{ open: up > 0.5 ? 0.15 : nap > 0.5 ? 0.85 : 0.5, pitch: 0.05 }} hands={[{ i: 0, dir, up: [-0.7, 0.4, 0.4], pose: "open" }, { i: 1, dir: [0.1, -0.2, 1], up: [0, 1, 0.1], pose: "flat" }]}
          onHead={crown(<Khum t={t} s={1.15} play={nap < 0.3 ? 1 : 0} lids={wake2 > 0.02 ? 0.42 * (1 - 0.4 * wake2) : [nap, nap * (1 - wake)]} mouth={wake2 > 0.5 ? "grin" : nap > 0.4 ? "sleep" : "grin"} brow={wake2 > 0.5 ? 1 : nap > 0.4 ? -0.2 : 1} look={[wake > 0.3 && wake2 < 0.5 ? 0.5 : 0, 0]} roll={0.1 * nap * (1 - wake2)} hands={[[-0.14, 0.05, 0.12], [0.14, 0.05, 0.12]]} squash={0.12 * nap * (1 - wake2) + 0.025 * Math.sin(t * 3) * nap}>{nap > 0.3 ? <NightCap /> : null}{nap > 0.5 && wake < 0.3 ? <Zz t={t} at={[0.12, 0.3, 0.08]} s={1.25} /> : null}</Khum>)}>
          <group position={[p[0] + 0.03, p[1] - 0.07, p[2] + 0.03]} rotation={[-0.6 * up, 0, 0]}><Beer at={[0, 0, 0]} s={1.1} k={k} t={t} /></group>
        </Guy>
      </Home>
      <Tag x={540} y={236} on={pop(t, T.light - 0.1) * (1 - ramp(t, T.notLong - 0.15, 0.12))} size={60} bg="#B9E8C6">մի քիչ թեթև</Tag>
      <Tag x={540} y={236} on={pop(t, T.notLong + 0.35)} size={60}>ոչ երկար</Tag>
    </>
  );
};
// new alcohol only makes it longer: from the page of the 1st to the page of the 2nd
const Stretch: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.more + 0.05) / 0.75), wob = k > 0.98 ? 0.03 * Math.sin((t - T.more) * 15) * Math.exp(-(t - T.more - 0.7) * 3) : 0, sip = 1 - smooth((t - T.more + 0.2) / 0.3), y0 = 1.86, x0 = -0.66, x1 = lerp(-0.42, 0.72, k) + wob, sag = 0.07 * k * (1 - 0.3 * k), beer = Math.min(1.05, pop(t, T.fresh - 0.1));
  const body = Array.from({ length: 44 }, (_, i) => { const u = i / 43, x = lerp(x0, x1, u); return { p: [x, y0 + 0.135 - sag * 4 * u * (1 - u), 0.06] as V3, r: 0.128 - 0.045 * k * Math.sin(Math.PI * u) }; });
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.62, 0], h: 1.5, yaw: -0.16, pitch: 0.03 }, { at: T.fresh - 0.1, dur: 1.2, c: [-0.32, 1.62, 0], h: 1.4, yaw: -0.08 }, { at: T.more - 0.1, dur: 0.95, c: [0, 1.5, 0], h: 1.98, yaw: 0.05, pitch: 0.03 }]), up = slump(t, { lean: 0.16, bang: 0 });
  return (
    <>
      <Home view={cam} t={t} at={[0, 1.4, 0]} area={2.0} rug={false} tree={null}>
        <Tube name="hk-line" pts={[[-2.6, 2.02, 0], [-1.3, 1.95, 0], [0, 1.93, 0], [1.3, 1.95, 0], [2.6, 2.02, 0]]} r={0.009} mat={clay("#F4EAD8")} />
        {[-0.62, 0.62].map((x, i) => <group key={x} position={[x, 1.42, -0.02]} rotation={[0, 0, 0.02 * Math.sin(t * 2 + i)]}><Page n={`${i + 1}`} month="հունվար" s={0.84} />{[-0.3, 0.3].map((q) => <RBox key={q} at={[q, 0.5, 0.01]} size={[0.035, 0.1, 0.05]} r={0.01} mat={clay("#C98F5E")} />)}</group>)}
        {/* its back stays on the 1st, its front is pulled to the 2nd */}
        <Swarm pts={body} max={44} mat={R3()} /><Swarm shadow={false} max={44} mat={clay("#F27B66", { rough: 0.5, coat: 0.2 })} pts={body.map((b) => ({ p: [b.p[0], b.p[1] - 0.05, b.p[2] + 0.052] as V3, r: b.r * 0.74 }))} />{Array.from({ length: 7 }, (_, i) => { const b = body[3 + i * 5]; return <mesh key={i} position={[b.p[0], b.p[1] + b.r + 0.018, b.p[2]]} rotation={[0, 0, 0.25]} material={D3()} castShadow><coneGeometry args={[0.03, 0.075, 14]} /></mesh>; })}<Ball at={[x0 - 0.02, y0 + 0.03, 0.12]} r={[0.05, 0.03, 0.06]} mat={D3()} /><Ball at={[x0 + 0.1, y0 + 0.03, 0.13]} r={[0.05, 0.03, 0.06]} mat={D3()} /><Tube name="hk-tail2" pts={[[-0.76, 1.95, 0.03], [-0.86, 1.92, 0.03], [-0.93, 2.0, 0.03], [-0.9, 2.1, 0.03]]} r={0.014} mat={R3()} /><mesh position={[-0.9, 2.13, 0.03]} material={D3()}><coneGeometry args={[0.035, 0.065, 16]} /></mesh>
        <Khum t={t} at={[x1, y0 - 0.02, 0.08]} s={1.08} roll={-0.06 * k} mouth={sip > 0.5 ? "o" : "grin"} look={[sip > 0.5 ? -0.9 : 0.5, sip > 0.5 ? 0.1 : -0.2]} brow={sip > 0.5 ? -0.2 : 1} hands={sip > 0.5 ? [[-0.19, 0.14, 0.12], [0.16, 0.08, 0.1]] : [[-0.17, 0.26, 0.1], [0.2, 0.28, 0.08]]} />
        <Built g={onTable("shelf1", () => [{ g: BX(0.3, 0.03, 0.22, 0.01), c: "#A87B50", at: [0, -0.015, 0] }])} at={[-1.02, 1.8, 0.05]} /><Beer at={[-1.02, 1.8, 0.05]} s={1.25 * beer} t={t} k={1 - 0.6 * smooth((t - T.fresh - 0.3) / 0.9)} />
        {sip > 0.3 && beer > 0.8 ? <Tube name="hk-straw" pts={[[-1.02, 1.86, 0.08], [-0.99, 2.12, 0.1], [-0.9, 2.17, 0.16], [-0.6, 2.0, 0.25], [-0.44, 1.945, 0.24]]} r={0.009} mat={clay("#FFFFFF")} /> : null}
        <Guy at={[0, -0.62, 0.42]} look={HERO} pose={{ ...up, hip: 0, feet: undefined }} hands={HEADHANDS} bags={1} eyes={{ yaw: lerp(-0.4, 0.35, k), pitch: 0.4, open: 0.85 }} />
      </Home>
      <Tag x={540} y={236} on={pop(t, T.more + 0.2)} size={58} bg="#FBD5D2">խումհարը ձգվում է</Tag><Tag x={870} y={1072} on={pop(t, T.more)} size={30} bg="#FFF7EE">սխեմա</Tag>
    </>
  );
};

// ================================================================ pills
const JC = ["#E4738F", "#5B8DEF", "#7FA36B", "#F2C230", "#8A78A8", "#58B7A8", "#C9765A"];
const lathe3 = (key: string, pts: [number, number][]) => once(`hk-${key}`, () => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(24), 26));
// 21 remedies: jar, box or flask, each with its own colour and mark, so no two are the same
const jarGeo = (i: number) => build(`hk-jar${i}`, () => {
  const c = JC[(i * 3) % 7], c2 = JC[(i * 3 + 2 + Math.floor(i / 7)) % 7], z = i % 3 === 1 ? 0.047 : 0.079, p: Part[] = i % 3 === 0 ? [{ g: lathe3("j0", [[0, 0], [0.075, 0], [0.08, 0.01], [0.08, 0.15], [0.06, 0.165], [0, 0.165]]), c }, { g: CY(0.064, 0.045, 26), c: "#FFFFFF", at: [0, 0.19, 0] }] : i % 3 === 1 ? [{ g: BX(0.15, 0.2, 0.09, 0.012), c, at: [0, 0.1, 0] }, { g: BX(0.151, 0.03, 0.091), c: c2, at: [0, 0.175, 0] }] : [{ g: lathe3("j2", [[0, 0], [0.065, 0], [0.068, 0.012], [0.045, 0.1], [0.022, 0.13], [0.022, 0.19], [0, 0.19]]), c }, { g: SP(0.027), c: "#A87B50", at: [0, 0.205, 0] }];
  p.push({ g: BX(0.09, 0.066, 0.006), c: "#FFFFFF", at: [0, 0.08, i % 3 === 2 ? 0.062 : z] });
  const m = i % 7, at: V3 = [0, 0.08, (i % 3 === 2 ? 0.062 : z) + 0.004];
  p.push(m === 0 ? { g: SP(1), c: c2, at, s: [0.02, 0.02, 0.004] } : m === 1 ? { g: BX(0.032, 0.032, 0.006), c: c2, at, rot: [0, 0, Math.PI / 4] } : m === 2 ? { g: BX(0.05, 0.014, 0.006), c: c2, at } : m === 3 ? { g: SP(1), c: c2, at, s: [0.03, 0.014, 0.004] } : m === 4 ? { g: BX(0.014, 0.046, 0.006), c: c2, at, rot: [0, 0, 0.5] } : m === 5 ? { g: CY(0.024, 0.006, 3), c: c2, at, rot: [Math.PI / 2, 0, 0] } : { g: BX(0.034, 0.034, 0.006), c: c2, at });
  return p;
});
const jarMat = () => painted(0.35, { coat: 0.5 });
const stallGeo = () => build("hk-stall", () => {
  const p: Part[] = [{ g: BX(2.7, 0.8, 0.6, 0.02), c: "#6F4FA0", at: [0, 0.4, 0] }, { g: BX(2.84, 0.06, 0.74, 0.02), c: "#E9C56A", at: [0, 0.83, 0] }];
  for (let i = 0; i < 9; i++) p.push({ g: BX(0.12, 0.7, 0.02), c: "#8666BC", at: [-1.2 + i * 0.3, 0.4, 0.3] });
  for (const q of [-1, 1]) p.push({ g: CY(0.035, 2.5, 14), c: "#E9C56A", at: [q * 1.3, 1.25, 0.2] });
  for (let i = 0; i < 12; i++) p.push({ g: BX(0.246, 0.03, 0.86), c: i % 2 ? "#FFF6E4" : "#8A5FC2", at: [-1.35 + i * 0.246, 2.42, 0.18], rot: [0.42, 0, 0] }, { g: CY(0.123, 0.03, 20), c: i % 2 ? "#FFF6E4" : "#8A5FC2", at: [-1.35 + i * 0.246, 2.24, 0.575], rot: [Math.PI / 2, 0, 0] });
  for (const y of [1.28, 1.66]) p.push({ g: BX(2.5, 0.035, 0.24), c: "#4E3A78", at: [0, y, -0.72] });
  p.push({ g: BX(2.9, 2.6, 0.06), c: "#59408A", at: [0, 1.3, -0.88] });
  return p;
});
// the stall with the miracle powders: a magician sells, the hangover sniffs at it and is not impressed
const Stall: React.FC<ShotP> = ({ t, T }) => {
  const wave = Math.sin(t * 3.2), puff = smooth((t - T.magic + 0.15) / 0.3), snz = Math.max(0, Math.sin(Math.PI * clamp01((t - T.magic - 0.55) / 0.35))), pose: ToyPose = { side: 0.05 * wave, arms: [{ to: [-0.44, 1.42 + 0.03 * wave, 0.26], pole: [-1, -0.5, 0] }, { to: [0.42, 1.28 + 0.06 * wave, 0.2], pole: [1, -0.4, 0] }], head: { roll: 0.06 * wave }, face: { smile: 1, open: 0.45, brow: 0.9, blush: 0.6 } }, dirP: V3 = [-0.5, 0.45, 0.7], q = palm(pose, 0, dirP, 0.09);
  const hp: ToyPose = { lean: 0.1, arms: [{ to: [-0.24, 1.53, 0.12], pole: [-1, -0.4, 0.3] }, { to: [0.22, 0.98, 0.3], pole: [1, -0.4, 0] }], head: { pitch: -0.04 }, face: { worry: 0.8, smile: -0.2, brow: 0.7 } };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0], h: 2.4, yaw: 0.3, pitch: 0.06 }, { at: T.pills.start - 0.1, dur: 2.4, c: [0.02, 1.24, 0.1], h: 1.95, yaw: -0.02, pitch: 0.08 }]);
  return (
    <Studio view={cam} at={[0, 1, 0]} area={2.3} floor={false} bg="#3A2E66" light={2.4} ambient={0.75} keyColor="#ffe3bd">
      <Sky c={["#6A4E9C", "#46387E", "#2A2358"]} /><RBox at={[0, -0.05, 5.8]} size={[12, 0.1, 16.4]} r={0.02} mat={clay("#5C4B78", { rough: 0.95 })} /><Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={Array.from({ length: 40 }, (_, i) => ({ p: [lerp(-5, 5, random(`sx${i}`)), lerp(2.2, 6, random(`sy2${i}`)), -5] as V3, r: 0.02 + 0.02 * random(`ss${i}`) }))} />
      <Built g={stallGeo()} mat={painted(0.7)} /><Swarm shadow={false} mat={clay("#FFE08A", { emissive: "#FFD45A", glow: 1.4 })} pts={Array.from({ length: 13 }, (_, i) => ({ p: [-1.35 + i * 0.225, 2.06 + 0.02 * Math.sin(i * 2), 0.62] as V3, r: 0.034 * (Math.sin(t * 6 + i * 1.6) > -0.2 ? 1 : 0.7) }))} />
      {Array.from({ length: 14 }, (_, i) => <Built key={i} g={jarGeo((i * 5) % 21)} at={[-1.05 + (i % 7) * 0.35, i < 7 ? 1.3 : 1.68, -0.7]} mat={jarMat()} />)}{[[-0.02, 3], [0.2, 11], [1.12, 6]].map(([x, i]) => <Built key={x} g={jarGeo(i)} at={[x, 0.86, 0.12]} scale={1.15} mat={jarMat()} />)}
      <Guy at={[0.42, 0, -0.38]} yaw={-0.1} look={{ top: "#4B3A8C", legs: "#2E2650", hair: "#2C2430", style: "short", logo: false }} pose={pose} eyes={{ yaw: -0.3, open: 1 }} hands={[{ i: 0, dir: dirP, up: [-0.5, 0.6, -0.2], pose: "open" }, { i: 1, dir: [0.6, 0.6, 0.5], up: [-0.2, 0.6, -0.4], pose: "open" }]}
        onHead={<><group position={[0, 0.2, -0.01]} rotation={[-0.08, 0, 0.06]}><mesh material={clay("#2E2650")} castShadow><cylinderGeometry args={[0.3, 0.3, 0.02, 40]} /></mesh><mesh position={[0, 0.17, 0]} material={clay("#2E2650")} castShadow><cylinderGeometry args={[0.2, 0.18, 0.34, 40]} /></mesh><mesh position={[0, 0.045, 0]} material={clay(GOLD)}><cylinderGeometry args={[0.184, 0.184, 0.06, 40]} /></mesh></group>{[-1, 1].map((s) => <Tube key={s} name={`hk-mst${s}`} pts={[[0, -0.055, 0.215], [s * 0.05, -0.066, 0.212], [s * 0.1, -0.05, 0.19], [s * 0.118, -0.018, 0.182]]} r={0.0095} mat={clay("#2C2430")} />)}</>}
        onTorso={<><Seg a={[-0.13, 0.49, 0.05]} b={[0.13, 0.49, 0.05]} r={0.05} mat={clay("#F4EAD8")} /><Ball at={[0, 0.46, 0.14]} r={0.03} mat={clay(GOLD, { emissive: GOLD, glow: 0.4 })} /></>}>
        <group position={[q[0] - 0.02, q[1] - 0.02, q[2] + 0.03]} rotation={[0, 0, 0.3 + 1.5 * puff]}><Built g={jarGeo(9)} at={[0, -0.05, 0]} mat={jarMat()} /></group>
      </Guy>
      <Swarm shadow={false} max={44} mat={clay(GOLD, { emissive: GOLD, glow: 1 })} pts={Array.from({ length: 44 }, (_, i) => { const u = frac(t * 0.75 + i / 44); return { p: [-0.1 - 0.42 * u * (0.3 + random(`pw${i}`)), 1.46 - 0.6 * u * u + 0.08 * Math.sin(i * 2 + u * 6), 0.0 + 0.3 * random(`pz${i}`)] as V3, r: 0.02 * puff * Math.sin(Math.PI * u) }; })} />
      <Soft pts={Array.from({ length: 14 }, (_, i) => { const u = frac(t * 0.6 + i / 14); return { p: [-0.12 - 0.34 * u, 1.44 - 0.45 * u * u, 0.1] as V3, r: 0.07 + 0.13 * u, a: 0.42 * puff * Math.sin(Math.PI * u) }; })} color="#FFF3D0" />
      <Khum t={t} at={[-0.34, 0.86, 0.16]} s={1.25} yaw={0.45} squash={-0.12 * snz} pitch={-0.2 * Math.max(0, Math.sin(Math.PI * clamp01((t - T.magic - 0.25) / 0.3))) + 0.35 * snz} mouth={snz > 0.1 ? "o" : "flat"} lids={snz > 0.1 ? 1 : 0.42} brow={0.4} look={[0.7, 0.5]} hands={[[-0.1, 0.1, 0.17], [0.1, 0.12, 0.17]]} />
      <Guy at={[-0.98, 0, 0.42]} yaw={0.95} look={HERO} pose={hp} bags={1} eyes={{ yaw: 0.1, pitch: 0.12, open: 0.7 }} hands={[{ i: 0, dir: [0.25, 1, -0.1], up: [-1, 0.1, 0.2], pose: "flat" }, { i: 1, dir: [0.1, 0.1, 1], up: [0.6, 0.6, 0], pose: "open" }]} />
    </Studio>
  );
};
const labGeo = () => build("hk-lab", () => {
  const p: Part[] = [{ g: BX(9, 4.8, 0.1), c: "#9CC9B4", at: [0, 2.3, -0.62] }, { g: BX(9, 0.95, 0.03), c: "#7FB49D", at: [0, 0.47, -0.56] }, { g: BX(9, 0.05, 0.05), c: "#EAF5EF", at: [0, 0.96, -0.55] }];
  for (let i = 0; i < 15; i++) for (let j = 0; j < 22; j++) p.push({ g: BX(0.596, 0.1, 0.596), c: (i + j) % 2 ? "#E3D7C6" : "#C9B69F", at: [-4.2 + i * 0.6, -0.05, -0.3 + j * 0.6] });
  return p;
});
const rackGeo = () => build("hk-rack", () => [...[0.42, 0.88, 1.34].map((y): Part => ({ g: BX(1.86, 0.045, 0.32, 0.012), c: "#FFFFFF", at: [0, y - 0.023, 0] })), ...[-0.93, 0.93].flatMap((x): Part[] => [{ g: BX(0.05, 1.66, 0.34, 0.012), c: "#F3F1EC", at: [x, 0.83, 0] }]), { g: BX(1.9, 0.05, 0.34, 0.012), c: "#FFFFFF", at: [0, 1.7, 0] }, { g: BX(1.82, 1.36, 0.02), c: "#DCEBE3", at: [0, 1.04, -0.15] }]);
const LADY: ToyLook = { top: COAT, legs: "#4A5578", hair: "#6B3A2E", style: "bun", logo: false };
// 21 trials, 21 different remedies. Later: nothing was tested twice, and the whole shelf stands badly
const Shelf: React.FC<ShotP> = ({ t, T }) => {
  const w0 = T.low - 0.3, wob = t < T.all ? 0 : lerp(0, 1, smooth((t - w0) / 0.4)), shake = during(t, T.all, w0, 0.15) * 0.018 * Math.sin(t * 24), ang = -0.13 * wob + shake + 0.02 * wob * Math.sin((t - w0) * 14) * Math.exp(-(t - w0) * 3), slide = smooth((t - w0 - 0.1) / 0.5), X = 0.16;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.35, yaw: -0.3, pitch: 0.06 }, { at: T.sci - 0.1, dur: 2.4, c: [0.02, 1.0, 0], h: 2.0, yaw: 0.06, pitch: 0.06 }, { at: T.all - 0.1, dur: 0.8, c: [0.04, 1.0, 0], h: 2.0, yaw: -0.12, pitch: 0.06 }, { at: T.quality, dur: 2.2, c: [0.04, 0.98, 0], h: 1.9, yaw: 0.05, pitch: 0.06 }]);
  const write = 0.02 * Math.sin(t * 13), pose: ToyPose = { arms: [{ to: [-0.1, 1.06, 0.3], pole: [-1, -0.6, 0] }, { to: [0.12 + write, 1.16, 0.33], pole: [1, -0.6, 0] }], head: { pitch: wob > 0.3 ? -0.05 : 0.12, yaw: wob > 0.3 ? 0.4 : 0.1 }, face: { smile: wob > 0.3 ? -0.8 : 0.3, worry: wob, brow: 0.6, open: wob > 0.3 ? 0.4 : 0 } };
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2} floor={false} bg="#9CC9B4" ambient={0.75} shade={0.85} keyDir={[2.6, 4.6, 6]}>
        <Built g={labGeo()} />
        <group position={[X - 0.93, 0, -0.12]} rotation={[0, 0, ang]}><group position={[0.93, 0, 0]}><Built g={rackGeo()} />
          {Array.from({ length: 21 }, (_, i) => { const a = pop(t, T.sci + 0.02 + 0.066 * i), r = Math.floor(i / 7), x = ((i % 7) - 3) * 0.245; return a <= 0.02 ? null : <group key={i} position={[x + slide * (0.075 + 0.02 * (i % 3)) * (i % 7 === 6 ? 0.2 : 1) - 0, [1.34, 0.88, 0.42][r] + 0.002, 0.03]} rotation={[0, 0, -0.1 * slide * (i % 4 === 1 ? 1 : 0.2)]} scale={a}><Built g={jarGeo(i)} mat={jarMat()} /></group>; })}
        </group></group>
        <Guy at={[-1.02, 0, 0.34]} yaw={0.62} look={LADY} pose={pose} eyes={{ yaw: 0.2, pitch: wob > 0.3 ? 0.1 : -0.25, open: wob > 0.3 ? 1.1 : 0.9 }} onHead={<Glasses />} onTorso={<CoatFront shirt="#F2C230" />} hands={[{ i: 0, dir: [0.7, 0, 0.7], up: [0, -0.4, 1], pose: "open" }, { i: 1, dir: [-0.4, -0.5, 0.8], up: [0.4, 0.7, 0.2], pose: "fist" }]}><CoatSkirt /><group position={[0.0, 1.12, 0.38]} rotation={[-0.75, 0, 0]}><RBox at={[0, 0, 0]} size={[0.24, 0.32, 0.014]} r={0.006} mat={clay("#A87B50")} /><RBox at={[0, -0.01, 0.01]} size={[0.2, 0.27, 0.006]} r={0.002} mat={clay("#FFFFFF")} /></group></Guy>
        <BrainToy at={[1.02, 0, 0.5]} scale={0.56} yaw={-0.6} pose={{ arms: wob > 0.3 ? [[-0.52, 0.42 + 0.05 * Math.sin(t * 16), 0.2], [0.52, 0.42 - 0.05 * Math.sin(t * 16), 0.2]] : [[-0.52, 0.15 + 0.03 * Math.sin(t * 4), 0.15], [0.3, -0.02, 0.32]], face: { smile: t > T.quality ? -0.4 : 0.4, open: wob > 0.3 ? 0.6 : 0, look: [-0.8, 0.6], brow: 0.5, worry: t > T.quality ? 0.9 : 0 } }}><group position={[0, 0.03, 0.1]} scale={1.35}><Glasses /></group></BrainToy>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n21 - 0.05) * (1 - ramp(t, T.quality - 0.2, 0.2))} size={62}>21 փորձ</Tag>
      {t > T.quality ? <Stamp x={540} y={236} on={pop(t, T.low - 0.3)} color="#C2283C" size={58} rot={-4}>որակը՝ շատ ցածր</Stamp> : null}
    </>
  );
};
// the liver's boiler room: a pill from one pipe, alcohol from the other
const boilerGeo = () => build("hk-boiler", () => {
  const p: Part[] = [{ g: BX(8, 4.4, 0.1), c: "#7E3F4C", at: [0, 2.1, -0.9] }, { g: BX(8, 0.1, 15.9), c: "#5C3440", at: [0, -0.05, 6.05] }];
  for (let r = 0; r < 16; r++) for (let i = 0; i < 15; i++) if (random(`bk${r}${i}`) < 0.55) p.push({ g: BX(0.36, 0.17, 0.02), c: ["#8E4A57", "#894453", "#99525F"][i % 3], at: [-2.7 + i * 0.38 + (r % 2) * 0.19, 0.1 + r * 0.19, -0.845] });
  const pipe = (a: V3, b: V3, r: number, c: string) => p.push(stick(a, b, r, r, c)), joint = (x: number, y: number, z: number, r: number, c: string) => p.push({ g: SP(r), c, at: [x, y, z] });
  const cu = "#D08A4E", gr = "#8E98AE";
  pipe([-2.4, 2.3, -0.6], [-0.82, 2.3, -0.6], 0.09, gr); joint(-0.82, 2.3, -0.6, 0.12, gr); pipe([-0.82, 2.3, -0.6], [-0.82, 2.3, 0.05], 0.09, gr); joint(-0.82, 2.3, 0.05, 0.12, gr); pipe([-0.82, 2.3, 0.05], [-0.82, 1.86, 0.05], 0.09, gr); p.push({ g: CY(0.16, 0.12, 24, 0.12), c: "#6E7890", at: [-0.82, 1.82, 0.05] });
  pipe([2.4, 2.3, -0.6], [0.82, 2.3, -0.6], 0.09, cu); joint(0.82, 2.3, -0.6, 0.12, cu); pipe([0.82, 2.3, -0.6], [0.82, 2.3, 0.05], 0.09, cu); joint(0.82, 2.3, 0.05, 0.12, cu); pipe([0.82, 2.3, 0.05], [0.82, 1.86, 0.05], 0.09, cu); p.push({ g: CY(0.16, 0.12, 24, 0.12), c: "#A86A38", at: [0.82, 1.82, 0.05] });
  pipe([-1.7, 0, -0.7], [-1.7, 3.4, -0.7], 0.11, cu); pipe([1.75, 0, -0.7], [1.75, 3.4, -0.7], 0.07, gr); pipe([1.55, 0, -0.7], [1.55, 3.4, -0.7], 0.07, gr); pipe([-2.4, 0.5, -0.68], [2.4, 0.5, -0.68], 0.06, gr);
  for (const [x, y] of [[-1.7, 0.9], [-1.7, 1.9], [1.75, 1.3], [1.55, 0.8]]) p.push({ g: CY(0.15, 0.06, 20), c: "#5C6278", at: [x, y, -0.7] });
  p.push({ g: BX(1.6, 0.08, 0.7, 0.02), c: "#8E98AE", at: [0, 0.18, 0] }, { g: BX(1.5, 0.14, 0.6), c: "#5C6278", at: [0, 0.07, 0] });
  return p;
});
const Liver: React.FC<ShotP> = ({ t, T }) => {
  const p1 = clamp01((t - T.para + 0.1) / 0.5), p2 = smooth((t - T.alc + 0.1) / 0.45), clash = smooth((t - T.harm + 0.05) / 0.35), red = clash * (0.6 + 0.4 * Math.sin(t * 20)), sh = 0.022 * Math.sin(t * 34) * clash, cam = shotAt(t, [{ at: 0, c: [0, 1.15, 0], h: 2.3, yaw: -0.24, pitch: 0.05 }, { at: T.para - 0.3, dur: 3.2, c: [0, 1.08, 0], h: 1.95, yaw: 0.06, pitch: 0.06 }, { at: T.harm - 0.1, dur: 0.5, c: [0, 1.0, 0], h: 1.6, yaw: 0.02, pitch: 0.05 }]);
  const lh: V3 = [lerp(-0.72, -0.3, clash), lerp(0.98, 1.16, clash), 0.28], rh: V3 = [lerp(0.72, 0.3, clash), lerp(0.96, 1.16, clash), 0.28], arm = clay("#9A3F3A", { rough: 0.4, coat: 0.4 }), glove = clay("#F2C230", { rough: 0.8 });
  const pillY = p1 < 1 ? lerp(1.8, lh[1] + 0.12, p1 * p1) : lh[1] + 0.12;
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.1} floor={false} bg="#7E3F4C" ambient={0.72} light={2.6} keyColor={red > 0.4 ? "#ffb0a0" : "#ffe9cf"}>
        <Built g={boilerGeo()} mat={painted(0.6, { coat: 0.15 })} />
        <group position={[0, 2.5, -0.55]}><mesh material={clay("#3B3642")}><cylinderGeometry args={[0.13, 0.13, 0.07, 28]} /></mesh><Ball at={[0, 0.09, 0]} r={[0.11, 0.13, 0.11]} mat={clay("#FF4A3A", { emissive: "#FF2A1A", glow: Math.round((0.15 + 1.7 * red) * 5) / 5 })} /></group>
        <group position={[-1.18, 1.35, -0.66]}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#C9CED6")} castShadow><cylinderGeometry args={[0.2, 0.2, 0.08, 40]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]} material={clay("#FFFFFF")}><cylinderGeometry args={[0.17, 0.17, 0.08, 40]} /></mesh>{Array.from({ length: 7 }, (_, i) => { const a = lerp(2.4, -2.4, i / 6); return <RBox key={i} at={[0.135 * Math.sin(-a), 0.135 * Math.cos(-a), 0.064]} size={[0.014, 0.035, 0.006]} r={0.002} rot={[0, 0, a]} mat={clay(i > 4 ? RED : "#3B3642")} shadow={false} />; })}{(() => { const a = lerp(-1.6, 2.3, clash) + 0.08 * Math.sin(t * 15) * (0.3 + clash); return <Seg a={[0, 0, 0.07]} b={[0.12 * Math.sin(a), 0.12 * Math.cos(a), 0.07]} r={0.009} mat={clay(RED)} shadow={false} />; })()}</group>
        {/* the worker */}
        <group position={[sh, 0, 0]}>
          {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.16 - 0.06, 0.62, 0]} b={[q * 0.19 - 0.06, 0.32, 0.02]} r={0.05} mat={arm} /><RBox at={[q * 0.2 - 0.06, 0.27, 0.07]} size={[0.15, 0.1, 0.26]} r={0.045} mat={clay("#3B3642")} /></group>)}
          <group position={[0, 0.92 + 0.012 * Math.sin(t * 5), 0]}>
            <Puff name="ho-liv" pts={[[-0.52, 0.1], [-0.4, 0.27], [-0.1, 0.3], [0.2, 0.22], [0.48, 0.12], [0.55, 0.05], [0.34, -0.04], [0.1, -0.12], [-0.16, -0.27], [-0.4, -0.28], [-0.54, -0.1]]} at={[0, 0, -0.14]} depth={0.08} bevel={0.1} mat={clay(clash > 0.5 ? "#8A3440" : "#B34C42", { rough: 0.4, coat: 0.4, emissive: RED, glow: Math.round(clash * 4) / 10 })} />
            {[-1, 1].map((q) => <group key={q}><Ball at={[-0.13 + q * 0.105, 0.06, 0.14]} r={[0.062, 0.07, 0.026]} mat={WHITE()} shadow={false} /><Ball at={[-0.13 + q * 0.105 + (clash > 0.5 ? 0 : p2 > 0.3 ? 0.02 : p1 > 0.1 ? -0.02 : 0), 0.06 + (clash > 0.5 ? 0.02 : 0.012), 0.163]} r={[clash > 0.5 ? 0.018 : 0.029, clash > 0.5 ? 0.02 : 0.034, 0.01]} mat={INK()} shadow={false} /><Seg a={[-0.13 + q * 0.05, 0.155 + 0.03 * clash, 0.15]} b={[-0.13 + q * 0.165, 0.155 - 0.016 * clash, 0.14]} r={0.012} mat={INK()} shadow={false} /></group>)}
            {clash > 0.5 ? <Ball at={[-0.13, -0.085, 0.145]} r={[0.05, 0.04, 0.016]} mat={gloss("#4A1420")} shadow={false} /> : <Tube name="ho-lm0" pts={[[-0.19, -0.06, 0.145], [-0.13, -0.08, 0.15], [-0.07, -0.06, 0.145]]} r={0.013} mat={INK()} shadow={false} />}
            <group position={[-0.16, 0.3 + 0.12 * clash * Math.abs(Math.sin(t * 9)), 0]} rotation={[0, 0, 0.12]}><mesh geometry={once("hk-helm", () => new THREE.SphereGeometry(0.25, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2))} material={gloss("#F2C230")} scale={[1, 0.8, 0.9]} castShadow /><mesh position={[0, 0.0, 0.05]} material={gloss("#E0AE1E")} castShadow><cylinderGeometry args={[0.29, 0.29, 0.025, 40]} /></mesh></group>
          </group>
          {([[lh, -1], [rh, 1]] as [V3, number][]).map(([h, q]) => { const S: V3 = [q < 0 ? -0.46 : 0.42, q < 0 ? 0.94 : 0.98, 0.05], e: V3 = [(S[0] + h[0]) / 2 + q * 0.08, (S[1] + h[1]) / 2 - 0.14, 0.2]; return <group key={q}><Seg a={S} b={e} r={0.045} mat={arm} /><Seg a={e} b={h} r={0.042} mat={arm} /><Ball at={h} r={[0.075, 0.06, 0.075]} mat={glove} /></group>; })}
        </group>
        {p1 > 0.01 && clash < 0.95 ? <group position={[lh[0] + sh, pillY, 0.2]} rotation={[0, 0.3, p1 < 1 ? 3 * p1 : 0.3]}><Seg a={[-0.09, 0, 0]} b={[0, 0, 0]} r={0.062} mat={gloss("#FFFFFF")} /><Seg a={[0, 0, 0]} b={[0.09, 0, 0]} r={0.0625} mat={gloss("#5B8DEF")} /></group> : null}
        {p2 > 0.02 && clash < 0.95 ? <><group position={[rh[0] + sh, rh[1] + 0.03, 0.24]}><WaterGlass at={[0, 0, 0]} s={1.6} k={0.9 * p2} c="#F39A12" /></group>{clash < 0.1 ? <Seg a={[0.82, 1.78, 0.05]} b={[0.76, 1.1, 0.22]} r={0.02} mat={clay(AMBER, { rough: 0.15, coat: 0.8, emissive: AMBER, glow: 0.3 })} /> : null}</> : null}
        {clash > 0.05 ? <><Soft pts={vapour(t, 30, "stm", [-0.1, 1.2, 0.1], [0.9, 0.1, 0.2], 0.9, 0.15, clash, 1.1)} color="#FFE3DC" /><group position={[0, 1.22, 0.32]} scale={0.9 * smooth((clash - 0.4) / 0.5) * (0.9 + 0.15 * Math.sin(t * 22))}>{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <Seg key={i} a={[0.12 * Math.cos(a), 0.12 * Math.sin(a), 0]} b={[(0.2 + 0.05 * (i % 2)) * Math.cos(a), (0.2 + 0.05 * (i % 2)) * Math.sin(a), 0]} r={0.018} r2={0.006} mat={clay(GOLD, { emissive: GOLD, glow: 0.8 })} />; })}</group></> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.para)} size={50} bg="#FBD5D2" line="#D7263D">պարացետամոլ + ալկոհոլ</Tag>
      <Tag x={540} y={1068} on={pop(t, T.liver - 0.3)} size={50}>լյարդ</Tag>
    </>
  );
};

// ================================================================ khash
const rayMat = () => once("hk-raym", () => new THREE.MeshBasicMaterial({ color: "#FFC94A", transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }));
const rayGeo = () => once("hk-rayg", () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.022, 0.26, 0, 0.022, 0.26, 0, 0.2, 2.4, 0, -0.022, 0.26, 0, 0.2, 2.4, 0, -0.2, 2.4, 0], 3)); return g; });
const KhashStar: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.khashW + 0.42) / 0.5), peek = smooth((t - T.khashW - 0.2) / 0.5), sniff = t > T.khashW + 0.55, cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0.1], h: 1.2, yaw: -0.4, pitch: 0.2 }, { at: T.khash.start - 0.05, dur: 2.3, c: [0, 0.95, 0.1], h: 0.76, yaw: 0.04, pitch: 0.42 }]), rays = up * (0.8 + 0.2 * Math.sin(t * 3));
  return (
    <>
      <Home view={cam} t={t} n={0.8} at={[0, 0.85, 0.1]} area={1.3} rug={false}>
        <Cloth at={[0, 0, 0.1]} n={0.5} /><Built g={khashSet("a", 0.335)} at={[0, TY, 0.14]} mat={painted(0.7, { coat: 0.12 })} />
        <group position={[0, 0.98, -0.42]} rotation={[0, 0, t * 0.14]} scale={rays}>{Array.from({ length: 14 }, (_, i) => <mesh key={i} rotation={[0, 0, (i / 14) * Math.PI * 2]} material={rayMat()} geometry={rayGeo()} />)}</group>
        <pointLight position={[0, 1.75, 0.6]} intensity={3.4} distance={2.6} color="#FFD9A0" />
        <KhashBowl at={[0, TY, 0.12]} s={1.35} t={t} steam={up} big />
        <Lid at={[0.0 + 0.5 * up * up, TY + 0.11 + 0.95 * up, 0.12]} s={1.12} />
        <Khum t={t} at={[-0.02, TY - 0.24 + 0.31 * peek, -0.22]} s={1.15} mouth="smile" lids={sniff ? 1 : 0} look={[0, -0.8]} brow={sniff ? -0.6 : -0.3} pitch={sniff ? -0.12 : 0.05} hands={[[-0.12, 0.13, 0.17], [0.12, 0.13, 0.17]]} />
        {[[-0.66, -0.12, 0.2], [0.68, -0.16, 0.16]].map(([x, z, h], i) => <group key={i}><Built g={onTable(`cnd${i}`, () => candle(0, 0, h))} at={[x, TY, z]} /><Fire at={[x, TY + h + 0.045, z]} t={t + i} /></group>)}
      </Home>
      <Tag x={540} y={236} on={pop(t, T.khashW)} size={92} bg={GOLD}>խաշ</Tag>
    </>
  );
};
// the catalogue: the drawer for khash trials is empty
const DW = 0.36, DH = 0.25, DC = 9, DR = 12, dAt = (c: number, r: number): V3 => [(c - 4) * DW, 0.16 + r * DH, 0];
const cabGeo = () => build("hk-cab", () => {
  const p: Part[] = [{ g: BX(DC * DW + 0.12, DR * DH + 0.14, 0.5), c: "#6E4427", at: [0, 0.03 + (DR * DH) / 2, -0.29] }, { g: BX(9, 0.1, 15.5), c: "#A06B45", at: [0, -0.05, 6.25] }, { g: BX(9, 4.8, 0.1), c: "#5E7F86", at: [0, 2.3, -0.62] }];
  for (let c = 0; c < DC; c++) for (let r = 0; r < DR; r++) { if (c === 4 && r === 4) { p.push({ g: BX(DW - 0.03, DH - 0.03, 0.02), c: "#2E1C12", at: [dAt(c, r)[0], dAt(c, r)[1], -0.035] }); continue; } const [x, y] = dAt(c, r); p.push({ g: BX(DW - 0.03, DH - 0.03, 0.05, 0.012), c: (c + r) % 2 ? "#B57A48" : "#A96F40", at: [x, y, -0.02] }, { g: BX(0.15, 0.06, 0.012), c: "#F4EAD8", at: [x, y + 0.045, 0.008] }, { g: SP(1), c: "#D9A93C", at: [x, y - 0.045, 0.022], s: [0.03, 0.015, 0.02] }); }
  return p;
});
const Drawer: React.FC<{ out: number; at: V3; label?: string }> = ({ out, at, label }) => (
  <group position={[at[0], at[1], at[2] + out]}>
    <RBox at={[0, 0, -0.02]} size={[DW - 0.03, DH - 0.03, 0.05]} r={0.012} mat={clay("#C98B52", { rough: 0.6 })} /><RBox at={[0, 0.045, 0.008]} size={[label ? 0.24 : 0.15, label ? 0.095 : 0.06, 0.014]} r={0.004} mat={clay("#FFF6E4")} />{label ? <Words at={[0, 0.045, 0.0165]} h={0.1}>{label}</Words> : null}<Ball at={[0, -0.055, 0.022]} r={[0.034, 0.016, 0.022]} mat={metal("#D9A93C")} />
    {[-1, 1].map((q) => <RBox key={q} at={[q * (DW / 2 - 0.028), -0.02, -0.24]} size={[0.016, DH - 0.08, 0.42]} r={0.004} mat={clay("#B57A48")} />)}<RBox at={[0, -0.1, -0.24]} size={[DW - 0.05, 0.014, 0.42]} r={0.004} mat={clay("#8E5A34")} />{label ? null : Array.from({ length: 9 }, (_, i) => <RBox key={i} at={[0, 0.0, -0.08 - i * 0.04]} size={[DW - 0.08, 0.15, 0.008]} r={0.002} mat={clay(i % 3 ? "#F4EAD8" : "#E9D3A8")} />)}
  </group>
);
const Drawers: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.search - 0.15, open = smooth((t - T.search - 0.72) / 0.5), D = dAt(4, 4), see = smooth((t - T.found + 0.75) / 0.6), f = t - T.found + 0.45, wing = Math.sin(t * 34), cam = shotAt(t, [{ at: 0, c: [0, 1.35, 0], h: 2.7, yaw: 0.36, pitch: 0.04 }, { at: t0, dur: 1.0, c: [0.05, 1.28, 0], h: 2.0, yaw: 0.22, pitch: 0.08 }, { at: T.search + 0.75, dur: 1.1, c: [0.17, D[1] + 0.08, 0.3], h: 1.05, yaw: 0.1, pitch: 0.46 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={2.0} floor={false} bg="#5E7F86" ambient={0.78}>
        <Built g={cabGeo()} mat={painted(0.6, { coat: 0.12 })} />
        {([[2, 6, 0], [6, 7, 0.22], [2, 3, 0.42]] as [number, number, number][]).map(([c, r, d], i) => <Drawer key={i} at={dAt(c, r)} out={0.03 + 0.36 * Math.max(0, Math.sin(Math.PI * clamp01((t - t0 - d) / 0.55)))} />)}
        <Drawer at={D} out={0.012 + 0.42 * open} label="խաշ" />
        <BrainToy at={[0.62, D[1] - 0.42, 0.42]} scale={0.66} yaw={-0.72} pose={{ arms: [[-0.4, 0.12 + 0.03 * Math.sin(t * 3), 0.4], [0.42, see > 0.5 ? 0.24 : -0.05, 0.15]], roll: 0.05 * Math.sin(t * 3), face: { smile: t > T.found ? -0.4 : 0.2, look: [-0.8, -0.7], brow: 0.9, worry: see * 0.6 } }}><group position={[0, 0.03, 0.1]} scale={1.35}><Glasses /></group><group position={[-0.42, 0.14, 0.46]}><Magnifier s={1.2} /></group></BrainToy>
        <Built g={onTable("ladder", () => [...[-1, 1].flatMap((q): Part[] => [stick([q * 0.17, 0, 0.35], [q * 0.13, D[1] - 0.42, 0.0], 0.024, 0.024, "#D9B48A")]), ...[0, 1, 2].map((i): Part => ({ g: BX(0.34 - i * 0.02, 0.03, 0.08), c: "#D9B48A", at: [0, 0.2 + i * 0.22, 0.26 - i * 0.11] })), { g: BX(0.42, 0.035, 0.36, 0.01), c: "#E9C79A", at: [0, D[1] - 0.435, 0] }])} at={[0.62, 0, 0.42]} />
        {/* the only thing in it: a moth */}
        {f > 0 ? <group position={[D[0] + 0.02 + 0.09 * Math.sin(f * 3.4), D[1] + 0.02 + 0.3 * smooth(f / 1.4), 0.2 + 0.08 * Math.sin(f * 2.3)]} rotation={[0.5, 0.4 * Math.sin(f * 3), 0]} scale={1.15}><Seg a={[0, -0.018, 0]} b={[0, 0.022, 0]} r={0.008} mat={clay("#8E7A68")} />{[-1, 1].map((q) => <group key={q} rotation={[0, q * (0.35 + 0.75 * Math.abs(wing)), 0]}><Ball at={[q * 0.034, 0.012, 0]} r={[0.034, 0.028, 0.003]} mat={clay("#E9DCC0", { rough: 0.9 })} /><Ball at={[q * 0.024, -0.018, 0]} r={[0.022, 0.018, 0.003]} mat={clay("#D9C49C", { rough: 0.9 })} /><Ball at={[q * 0.036, 0.014, 0.003]} r={[0.009, 0.009, 0.002]} mat={clay("#8E7A68")} shadow={false} /></group>)}</group> : null}
        <Soft pts={Array.from({ length: 12 }, (_, i) => { const u = clamp01((t - T.search - 1.0) / 1.5 - i * 0.03); return { p: [D[0] + 0.2 * Math.sin(i * 2.4) * u, D[1] + 0.04 + 0.22 * u, 0.22 + 0.1 * Math.cos(i * 2.4)] as V3, r: 0.05 + 0.07 * u, a: 0.4 * Math.sin(Math.PI * u) }; })} color="#F1E3C6" />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.found - 0.1)} size={66}>գտանք 0 փորձ</Tag>
    </>
  );
};
// proven neither way: two empty pans; the beam leans to each answer in turn, and neither holds
const scaleGeo = () => build("hk-scale", () => [{ g: CY(0.17, 0.035, 36, 0.13), c: "#D9A93C", at: [0, 0.018, 0] }, { g: CY(0.02, 0.72, 18), c: "#D9A93C", at: [0, 0.38, 0] }, { g: SP(0.036), c: "#E9C56A", at: [0, 0.76, 0] }, { g: CY(0.045, 0.03, 20), c: "#E9C56A", at: [0, 0.05, 0] }]);
const Scales: React.FC<ShotP> = ({ t, T }) => {
  const lean = (at: number) => { const u = t - at + 0.15; return u <= 0 ? 0 : smooth(u / 0.28) * (u < 0.6 ? 1 : Math.exp(-4 * (u - 0.6)) * Math.cos(6 * (u - 0.6))); };
  const a = 0.13 * Math.sin((t - T.so) * 2.6) * Math.exp(-(t - T.so) * 1.3) + 0.27 * lean(T.helps) - 0.27 * lean(T.helpsNot), L = 0.5, B: V3 = [0, TY + 0.74, 0.0], end = (q: number): V3 => [B[0] + q * L * Math.cos(a), B[1] + q * L * Math.sin(a), B[2]], side = t < T.helps - 0.3 ? 0 : t < T.helpsNot - 0.35 ? -1 : 1;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 1.75, yaw: 0.3, pitch: 0.12 }, { at: T.so - 0.2, dur: 1.8, c: [0, 1.12, 0], h: 1.52, yaw: 0.04, pitch: 0.12 }, { at: T.helps - 0.3, dur: 0.6, c: [-0.13, 1.14, 0], h: 1.34, yaw: 0.14, pitch: 0.12 }, { at: T.helpsNot - 0.35, dur: 0.6, c: [0.13, 1.14, 0], h: 1.34, yaw: -0.14, pitch: 0.12 }]);
  return (
    <>
      <Home view={cam} t={t} at={[0, 1, 0]} area={1.7} rug={false}>
        <Cloth at={[0, 0, 0.1]} /><Built g={khashSet("b", 0.42)} at={[0, TY, 0.24]} mat={painted(0.7, { coat: 0.12 })} />
        <Built g={scaleGeo()} at={[0, TY, 0]} mat={painted(0.3, { env: 1, coat: 0.6 })} /><Seg a={end(-1)} b={end(1)} r={0.016} mat={metal("#D9A93C")} />
        {[-1, 1].map((q) => { const e = end(q), y = e[1] - 0.42; return <group key={q}>{[0, 1, 2].map((i) => <Seg key={i} a={e} b={[e[0] + 0.15 * Math.cos(i * 2.094 + 0.5), y, e[2] + 0.15 * Math.sin(i * 2.094 + 0.5)]} r={0.0035} mat={metal("#D9A93C")} shadow={false} />)}<Lathe at={[e[0], y - 0.04, e[2]]} name="hk-pan" pts={[[0, 0], [0.09, 0.004], [0.16, 0.034], [0.168, 0.045], [0.158, 0.044], [0.09, 0.014], [0, 0.01]]} mat={metal("#E9C56A", { side: THREE.DoubleSide })} /></group>; })}
        <KhashBowl at={[0, TY, 0.36]} s={1.12} t={t} steam={0.8} />
        <BrainToy at={[-0.86, TY, -0.1]} scale={0.56} yaw={0.55} pose={{ arms: [[-0.42, side < 0 ? 0.3 : -0.05, 0.2], [0.5, 0.2 + 0.05 * Math.sin(t * 3), 0.3]], face: { smile: -0.2, brow: 0.9, look: [0.8, 0.1], worry: 0.4 } }}><group position={[0, 0.03, 0.1]} scale={1.35}><Glasses /></group><group position={[0.5, 0.22, 0.36]} rotation={[0, 0.2, 0.9]}><Magnifier s={1.05} /></group></BrainToy>
        <Khum t={t} at={[0.95, TY, 0.12]} s={1.25} yaw={-0.5} mouth={side > 0 ? "laugh" : side < 0 ? "o" : "flat"} brow={side < 0 ? -0.9 : -0.2} lids={side ? 0 : 0.2} look={[-0.6, 0.3]} squash={-0.06 * during(t, T.helps, T.khash.end, 0.3) * Math.abs(Math.sin(t * 2.6))} hands={[[-0.24, 0.24 + 0.02 * Math.sin(t * 2.6), 0.08], [0.24, 0.24 + 0.02 * Math.sin(t * 2.6), 0.08]]} />
      </Home>
      <Tag x={540} y={236} on={pop(t, T.so + 0.45)} size={58}>ապացուցված չէ</Tag>
      <Tag p={[end(-1)[0], B[1] + 0.06, 0]} view={cam} dy={-104} dx={22} on={pop(t, T.helps - 0.1)} size={42} bg="#B9E8C6">օգնո՞ւմ է</Tag><Tag p={[end(1)[0], B[1] + 0.06, 0]} view={cam} dy={-104} dx={-24} on={pop(t, T.helpsNot - 0.1)} size={42} bg="#FBD5D2">չի՞ օգնում</Tag>
    </>
  );
};

// ================================================================ time
const blanketGeo = () => build("hk-blanket", () => { const p: Part[] = [{ g: BX(0.56, 0.07, 0.5, 0.03), c: "#7FA36B", at: [0, 0.6, 0.2] }, { g: BX(0.56, 0.5, 0.07, 0.03), c: "#7FA36B", at: [0, 0.37, 0.46] }]; for (const x of [-0.18, 0, 0.18]) p.push({ g: BX(0.05, 0.072, 0.502, 0.01), c: "#E9DCB4", at: [x, 0.602, 0.2] }, { g: BX(0.05, 0.502, 0.072, 0.01), c: "#E9DCB4", at: [x, 0.37, 0.462] }); for (const y of [0.24, 0.42]) p.push({ g: BX(0.562, 0.04, 0.073), c: "#5E8250", at: [0, y, 0.462] }); return p; });
const TimeShot: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.timeW, n = smooth((t - t0 - 0.7) / 0.7) * (1 - smooth((t - T.longerDay + 0.45) / 0.8)), hop0 = T.day - 0.45, j = clamp01((t - hop0) / 0.5), pack = smooth((t - hop0 - 0.6) / 0.45), go = clamp01((t - hop0 - 1.2) / 1.9), u = clamp01((t - t0) / (T.passes - t0)), good = smooth((t - T.passes + 0.55) / 0.5), s = lerp(1.45, 0.92, smooth(u * 1.4)) * lerp(1, 0.8, smooth(go * 1.2));
  const pose = sit({ lean: lerp(0.16, -0.1, good), arms: [{ to: mix([-0.24, 1.13, 0.17], [-0.34, 1.56, 0.05], good), pole: [-1, -0.4, 0.2] }, { to: mix([0.24, 1.13, 0.17], [0.36, 1.52, 0.05], good), pole: [1, -0.4, 0.2] }], head: { pitch: lerp(-0.08, -0.06, good), roll: 0.05 * Math.sin(t * 2) * (1 - good) }, face: { worry: 1 - good, smile: lerp(-0.9, 1, good), blush: 0.6 } }), at: V3 = [-0.36, 0, -0.62], H = headTop(pose, at), S0: V3 = [0.26, 0.46, -0.42];
  const cam = shotAt(t, [{ at: 0, c: [-0.05, 1.1, -0.4], h: 1.95, yaw: -0.3, pitch: 0.08 }, { at: T.rest - 0.05, dur: 3.6, c: [0.1, 1.14, -0.4], h: 1.74, yaw: -0.06, pitch: 0.08 }, { at: hop0 - 0.1, dur: 1.0, c: [0.24, 1.0, -0.4], h: 1.72, yaw: 0.08, pitch: 0.1 }]);
  // over the seat, up on the arm of the sofa, and a wave from there
  const walkP: V3 = go < 0.4 ? [lerp(0.3, 0.72, go / 0.4), 0.46, -0.42] : go < 0.58 ? [lerp(0.72, 1.0, (go - 0.4) / 0.18), lerp(0.46, 0.62, (go - 0.4) / 0.18) + 0.16 * Math.sin(Math.PI * (go - 0.4) / 0.18), -0.44] : [1.0, 0.62, -0.44];
  const kp: V3 = j <= 0 ? [H[0], H[1], H[2]] : j < 1 ? [lerp(H[0], S0[0], j), lerp(H[1], S0[1], j) + 0.35 * 4 * j * (1 - j) * 0.6, lerp(H[2], S0[2], j)] : go <= 0 ? S0 : walkP, tired = smooth((t - t0 - 0.9) / 0.6), wave = go > 0.6;
  return (
    <>
      <Home view={cam} t={t} n={Math.round(n * 10) / 10} at={[0.1, 0.9, -0.3]} area={2.2} rug={false} tree={[-1.62, 0, -1.2]} clock={u * 120}>
        <Ball at={[WX - 0.2 + (t > T.day ? 0.45 : 0), t > T.day ? lerp(1.0, 2.36, smooth((t - T.longerDay + 0.4) / 1.4)) : lerp(2.3, 1.0, smooth((t - t0 - 0.1) / 1.0)), -4.6]} r={0.16} mat={clay("#FFD35A", { emissive: "#FFC23A", glow: 1.3 })} shadow={false} /><Ball at={[WX + 0.3, lerp(1.1, 2.4, smooth((t - t0 - 0.9) / 0.9)) - 1.4 * smooth((t - T.longerDay + 0.7) / 0.7), -4.5]} r={0.12} mat={clay("#FFF6D8", { emissive: "#FFF0C0", glow: 1 })} shadow={false} />
        <Sofa at={[-0.05, 0, -0.78]} n={n} /><Built g={blanketGeo()} at={[at[0], 0, at[2]]} mat={painted(1, { tint: hexMix("#FFFFFF", "#8A8ACC", n) })} />
        <Guy at={at} look={HERO} pose={pose} bags={1 - good} eyes={{ open: good > 0.5 ? 0.22 : lerp(0.45, 0.12, n), pitch: 0.05 }} hands={good > 0.5 ? [{ i: 0, dir: [-0.2, 1, 0], up: [0, 0.1, -1], pose: "fist" }, { i: 1, dir: [0.2, 1, 0], up: [0, 0.1, -1], pose: "fist" }] : HEADHANDS} />
        <Khum t={t} at={kp} s={s} yaw={go > 0 ? (wave ? 0.35 : 1.25) : j > 0 ? 0.25 : 0} play={j <= 0 ? 1 : 0} seated={false} walk={go > 0 && !wave ? (t - hop0) * 2.6 : undefined} mouth={j > 0 ? (wave ? "grin" : "flat") : tired > 0.5 ? "o" : "grin"} lids={0.5 * tired * (j > 0 ? 0.6 : 1)} brow={lerp(1, -0.8, tired)} look={[0, j > 0 && go <= 0 ? -0.6 : 0]} hands={j < 1 ? [[-0.22, 0.3, 0.05], [0.22, 0.3, 0.05]] : go <= 0 ? [[-0.1, 0.12, 0.2], [0.2 * (1 - pack) + 0.1 * pack, 0.12, 0.2]] : [[-0.24, 0.12, 0.06], wave ? [0.22, 0.32 + 0.03 * Math.sin(t * 16), 0.06] : [0.19, 0.1, 0.06]]}>
          {go > 0 ? <Case at={[-0.28, -0.03, 0.06]} s={1.0} yaw={1.3} /> : null}
        </Khum>
        {j >= 0 && go <= 0 ? <><Case at={[0.62, 0.45, -0.36]} s={1.25} yaw={-0.3} />{j >= 1 ? <Built g={dholGeo()} at={mix([0.4, 0.62, -0.28], [0.61, 0.6, -0.35], pack)} rot={[0, 0.4, 1.2 * pack]} scale={1.15 * (1 - 0.85 * pack)} mat={painted(0.6, { coat: 0.2 })} /> : null}</> : null}
        <Bang at={[H[0], H[1] + 0.27, H[2] + 0.05]} t={t} r={0.38} k={j <= 0 ? 1 - tired : 0} />
      </Home>
      <Tag x={540} y={236} on={pop(t, T.timeW - 0.05) * (1 - ramp(t, T.day - 0.3, 0.2))} size={78} bg={GOLD}>ժամանակը</Tag>
      <Tag x={540} y={236} on={pop(t, T.day - 0.1)} size={56}>սովորաբար՝ մեկ օր</Tag>
    </>
  );
};

// ================================================================ closing
const SpoonM: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => <group position={at} rotation={rot} scale={s}><Seg a={[-0.06, 0, 0]} b={[0.09, 0, 0]} r={0.006} mat={metal()} /><Ball at={[0.11, 0, 0]} r={[0.032, 0.011, 0.022]} mat={metal()} /></group>;
const Eat: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.close.start, SZ = -0.52, cam = shotAt(t, [{ at: 0, c: [0.02, 1.08, -0.1], h: 2.2, yaw: 0.34, pitch: 0.16 }, { at: t0 - 0.05, dur: 2.4, c: [0.0, 1.08, -0.1], h: 1.86, yaw: 0.02, pitch: 0.18 }, { at: T.notCure - 0.25, dur: 0.8, c: [0.3, 1.0, 0.15], h: 0.98, yaw: -0.12, pitch: 0.14 }]);
  const spoon = (o: number, sp = 3) => 0.5 - 0.5 * Math.cos((t - t0) * sp + o), k = spoon(0), hand1 = (q: number, u: number): V3 => [q * lerp(0.13, 0.215, u), lerp(0.93, 1.085, u), lerp(0.44, 0.41, u)], hp = sit({ lean: 0.1, arms: [{ to: hand1(-1, k), pole: [-1, -0.6, 0] }, { to: [0.24, 0.84, 0.34], pole: [1, -0.5, 0] }], head: { pitch: 0.08 - 0.06 * k }, face: { smile: 1, open: k > 0.72 ? 0.5 : 0, blush: 0.8, brow: 0.4, worry: 0.2 } });
  const k2 = spoon(2.1, 2.6), gp = sit({ lean: 0.08, arms: [{ to: [-0.22, 0.84, 0.34], pole: [-1, -0.5, 0] }, { to: hand1(1, k2), pole: [1, -0.6, 0] }], head: { yaw: -0.1 }, face: { smile: 1, open: k2 > 0.72 ? 0.5 : 0, blush: 0.8, worry: 0.2 } }), nod = Math.sin(t * 2.4);
  // the spoon points from the hand into the bowl or to the mouth
  const sp = (q: number, u: number): { d: V3; rot: V3 } => { const y = lerp(-0.72, 0.5, u), z = lerp(-0.4, 0.3, u); return { d: [-q * Math.cos(z) * Math.cos(y), Math.sin(z), -Math.cos(z) * Math.sin(y)], rot: [0, q < 0 ? y : Math.PI - y, z] }; }, s1 = sp(-1, k), s2 = sp(1, k2), q = palm(hp, 0, s1.d, 0.12), q2 = palm(gp, 1, s2.d, 0.12);
  const gr: ToyPose = { lean: 0.2, arms: [{ to: [-0.16, 1.02, 0.36], pole: [-1, -0.7, 0] }, { to: [0.16, 1.02, 0.36], pole: [1, -0.7, 0] }], head: { roll: 0.05 * nod, pitch: 0.05, yaw: 0.2 }, face: { smile: 1, blush: 0.9, brow: 0.3 } };
  const u = spoon(1.0, 5.2);
  return (
    <>
      <Home view={cam} t={t} at={[0, 0.95, -0.1]} area={2.3} rug={false} tree={[-1.62, 0, -1.2]}>
        <Cloth at={[0, 0, 0.14]} w={2.6} d={0.92} /><Built g={khashSet("c", 0.4)} at={[-0.4, TY, 0.34]} mat={painted(0.7, { coat: 0.12 })} /><Built g={onTable("fam", () => [...tang(-1.0, 0.3), ...tang(-0.92, 0.36), ...tang(-0.96, 0.33, 0.06), ...pom(1.1, 0.32), ...plate(-0.72, -0.1, 0.12)])} at={[0, TY, 0.1]} />
        <Chair at={[0, 0, SZ]} color="#A87B50" /><Chair at={[0.78, 0, SZ]} color="#A87B50" />
        <Guy at={[0, 0, SZ]} look={HERO} pose={hp} eyes={{ open: k > 0.8 ? 0.12 : 0.9, pitch: -0.25 }} hands={[{ i: 0, dir: s1.d, up: [-0.4, 0.8, 0.3], pose: "fist" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }]}><SpoonM at={q} rot={s1.rot} s={1.1} /></Guy>
        <Guy at={[0.78, 0, SZ]} yaw={-0.12} look={GRANDPA} pose={gp} eyes={{ open: 0.85, yaw: -0.2, pitch: -0.2 }} hands={[{ i: 0, dir: [0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }, { i: 1, dir: s2.d, up: [0.4, 0.8, 0.3], pose: "fist" }]} onHead={[-1, 1].map((s) => <Ball key={s} at={[s * 0.042, -0.056, 0.2]} r={[0.05, 0.02, 0.022]} rot={[0, 0, s * -0.3]} mat={clay("#E9E5EA", { rough: 0.9 })} />)}><SpoonM at={q2} rot={s2.rot} s={1.1} /></Guy>
        <Guy at={[-0.8, 0, -0.5]} yaw={0.55} look={GRANNY} pose={gr} eyes={{ open: 0.9, yaw: 0.2, pitch: -0.15 }} onHead={<Glasses />} hands={[{ i: 0, dir: [0.4, 0.1, 1], up: [-0.8, 0.3, 0], pose: "open" }, { i: 1, dir: [-0.4, 0.1, 1], up: [0.8, 0.3, 0], pose: "open" }]}><KhashBowl at={[0, 0.99, 0.5]} s={1.0} t={t + 2} steam={0.9} /><Lathe at={[0, 0.12, 0]} name="hk-skirt" pts={[[0.24, 0], [0.245, 0.02], [0.21, 0.36], [0.17, 0.72], [0.15, 0.74]]} mat={clay("#6F4A86", { rough: 0.9, side: THREE.DoubleSide })} /></Guy>
        <KhashBowl at={[0, TY, 0.08]} s={1.1} t={t} steam={0.6} /><KhashBowl at={[0.74, TY, 0.08]} s={1.05} t={t + 1} steam={0.6} />
        {/* the lodger, packed and small by now, gets a plate for the road: khash is good, whatever it does or does not do */}
        <group position={[0.42, TY, 0.5]} rotation={[0, -0.22, 0]}><Khum t={t} s={0.98} seated mouth={u > 0.7 ? "o" : "smile"} lids={u > 0.6 ? 0.85 : 0.15} brow={-0.5} look={[0, -0.7]} hands={[mix([-0.14, 0.1, 0.23], [-0.045, 0.125, 0.19], u), [0.13, 0.07, 0.2]]}><KhashBowl at={[0, 0.02, 0.26]} s={0.62} t={t} steam={0} /><SpoonM at={mix([-0.1, 0.11, 0.25], [-0.03, 0.115, 0.175], u)} rot={[0, 0.5, 0.2]} s={0.62} /><Puff name="hk-bib" pts={[[-0.085, 0.09], [0.085, 0.09], [0, -0.03]]} at={[0, 0.0, 0.135]} depth={0.004} bevel={0.006} smooth={false} mat={clay("#FFFFFF", { rough: 0.95 })} /></Khum><Case at={[0.27, 0, -0.02]} s={1.0} yaw={0.25} /></group>
      </Home>
      <Tag x={540} y={236} on={pop(t, T.tasty - 0.05)} size={78} bg={GOLD}>համեղ է</Tag>
    </>
  );
};
// last night: the hand over the glass, and on the window sill somebody turns back
const LastNight: React.FC<ShotP> = ({ t, T }) => {
  const no = smooth((t - T.less + 0.4) / 0.45), arrive = smooth((t - T.onlyCure + 0.3) / 0.9), leave = clamp01((t - T.less - 0.85) / 1.2), sigh = smooth((t - T.less - 0.05) / 0.3), knock = during(t, T.eve - 0.4, T.less - 0.2, 0.2) * Math.max(0, Math.sin(t * 14));
  const cam = shotAt(t, [{ at: 0, c: [0.12, 1.28, -0.3], h: 2.1, yaw: -0.1, pitch: 0.08 }, { at: T.onlyCure - 0.35, dur: 2.6, c: [0.13, 1.27, -0.3], h: 1.86, yaw: -0.18, pitch: 0.08 }, { at: T.less - 0.6, dur: 1.0, c: [0.15, 1.28, -0.2], h: 1.66, yaw: -0.2, pitch: 0.1 }]);
  const tilt = lerp(lerp(0.12, 1.5, smooth((t - T.onlyCure - 0.2) / 2.5)), 0.1, no), at: V3 = [0.12, 0, -0.5], pose = sit({ lean: 0.06, arms: [{ to: [lerp(-0.24, -0.27, no), lerp(0.84, 1.055, no), lerp(0.3, 0.41, no)], pole: [-1, -0.4, 0.1] }, { to: [0.2, 0.83, 0.36], pole: [1, -0.5, 0] }], head: { yaw: -0.12 - 0.3 * no, roll: 0.05 * Math.sin(t * 2) }, face: { smile: 1, blush: 0.6, brow: 0.3 + 0.4 * no } });
  const sill = WY - WH / 2 + 0.07, kx = leave > 0 ? lerp(1.36, 2.05, smooth(leave)) : lerp(2.0, 1.36, arrive), kz = WZ - 0.22, fp: ToyPose = { lean: 0.16, arms: [{ to: [-0.2, 0.95, 0.2], pole: [-1, -0.5, 0] }, { to: [0.06, lerp(1.13, 1.14, no), lerp(0.43, 0.33, no)], pole: [1, -0.6, 0] }], head: { yaw: 0.1, pitch: 0.06 }, face: { smile: no > 0.5 ? 0.7 : 1, brow: no > 0.5 ? 0.9 : 0.2 } };
  return (
    <Home view={cam} t={t} n={1} at={[0.2, 1.1, -0.2]} area={2.3} tree={[-1.62, 0, -1.2]}>
      <pointLight position={[-0.3, 2.1, 0.9]} intensity={3.4} distance={4.5} color="#FFCF96" />
      <Cloth at={[0.1, 0, 0.14]} w={2.4} d={0.86} n={0.4} /><Built g={onTable("last", () => [...sujukh(-0.62, 0.12), ...dried(0.92, 0.08), ...tang(0.62, 0.22), ...tang(0.7, 0.14), ...tang(0.66, 0.18, 0.06), ...pom(-0.9, 0.0), ...candle(0.5, -0.12, 0.2), ...bits(40, 2.1, 0.7, "ln")])} at={[0.1, TY, 0.14]} mat={painted(0.8, { tint: "#E9DFF0" })} /><Fire at={[0.6, TY + 0.245, 0.02]} t={t} />
      <Chair at={at} color="#A87B50" />
      <Guy at={at} look={HERO} pose={pose} eyes={{ open: no > 0.5 ? 0.35 : 0.95, yaw: -0.35, pitch: -0.2 * (1 - no) }} onHead={<PartyHat />} hands={[{ i: 0, dir: no > 0.3 ? [-0.05, -0.06, 0.7] : [0.3, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }]} />
      <Wine at={[-0.16, TY, 0.04]} s={1.5} c={AMBER} k={0} />
      <Guy at={[-0.7, 0, -0.5]} yaw={0.72} look={FRIENDS[2]} pose={fp} eyes={{ open: no > 0.5 ? 1.05 : 0.85, yaw: 0.15, pitch: -0.2 }} hands={[null, { i: 1, dir: [-0.35, 0.1, 1], up: [0.6, 0.7, 0], pose: "open" }]}><group position={[0.02, lerp(1.15, 1.12, no), lerp(0.54, 0.44, no)]} rotation={[tilt, 0, 0]}><BottleW at={[0, -0.14, 0]} c="#2F5D3A" /></group></Guy>
      {/* outside in the snow, with its suitcase */}
      <Khum t={t} at={[kx, sill + 0.01 * knock, kz]} s={1.12} yaw={leave > 0.02 ? 1.15 : arrive < 1 ? -1.0 : -0.25} walk={(arrive < 1 || leave > 0.02) ? t * 2.4 : undefined} mouth={sigh > 0.4 ? "sad" : "grin"} brow={sigh > 0.4 ? -1 : 0.6} lids={0.35 * sigh} look={[sigh > 0.4 ? -0.2 : -0.6, sigh > 0.4 ? -0.6 : -0.3]} hands={[sigh > 0.4 ? [-0.18, 0.06, 0.07] : [-0.1, 0.24 + 0.03 * knock, 0.17 + 0.03 * knock], [0.22, 0.12, 0.05]]} squash={0.08 * sigh}>
        <Case at={[0.27, -0.03, 0.05]} s={0.95} yaw={0.4} /><group position={[0, 0.3, -0.005]} scale={0.62}><Hat c="#5B8DEF" /></group><Swarm shadow={false} mat={clay("#FFFFFF", { rough: 1 })} pts={[[-0.1, 0.285, 0.06], [0.12, 0.27, 0.05], [0.04, 0.3, 0.09]].map((p) => ({ p: p as V3, r: 0.02 }))} />
      </Khum>
    </Home>
  );
};

// "any volunteers?": every spoon goes up, the creature's first
const Volunteers: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.volunteers, cam = shotAt(t, [{ at: 0, c: [0, 1.16, -0.1], h: 2.0, yaw: 0.14, pitch: 0.08 }, { at: t0 - 0.1, dur: 1.0, c: [0, 1.18, -0.1], h: 1.72, yaw: -0.04, pitch: 0.08 }]);
  const who: [number, number, ToyLook][] = [[-0.62, -0.5, FRIENDS[0]], [0, -0.56, HERO], [0.62, -0.5, GRANDPA], [-0.32, -1.02, FRIENDS[2]], [0.34, -1.02, FRIENDS[1]]];
  return (
    <>
      <Home view={cam} t={t} at={[0, 1.0, -0.2]} area={2.4} rug={false} tree={null}>
        <Cloth at={[0, 0, 0.14]} w={2.4} d={0.86} /><Built g={onTable("vol", () => [...tang(-0.95, 0.1), ...tang(-0.88, 0.18), ...pom(0.95, 0.06), ...plate(0.62, 0.1, 0.12)])} at={[0, TY, 0.1]} />
        {who.map(([x, z, look], i) => { const up = smooth((t - t0 + 0.12 - 0.09 * i) / 0.2), back = z < -0.8, pose = sit({ lean: 0.05, arms: [{ to: [-0.22, 0.84, 0.32], pole: [-1, -0.5, 0] }, { to: mix([0.24, 0.84, 0.32], [0.26, 1.5 + 0.04 * Math.sin(t * 15 + i), 0.16], up), pole: [1, -0.4, 0.1] }], head: { pitch: -0.06 * up }, face: { smile: 1, open: 0.6 * up, brow: 0.9 * up, blush: 0.7 } }), d: V3 = [0.05, 1, 0.1], q = palm(pose, 1, d, 0.1);
          return <group key={i}>{back ? null : <Chair at={[x, 0, z]} color="#A87B50" />}<Guy at={[x, back ? 0.24 : 0, z]} look={look} pose={pose} eyes={{ open: 1.05 }} hands={[{ i: 0, dir: [0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }, { i: 1, dir: up > 0.3 ? d : [-0.3, -0.1, 1], up: up > 0.3 ? [0.3, 0, -1] : [0, 1, 0.1], pose: "fist" }]}>{up > 0.3 ? <SpoonM at={[q[0], q[1] + 0.03, q[2]]} rot={[0, 0, Math.PI / 2]} s={1.7} /> : null}</Guy></group>; })}
        {[-0.6, 0, 0.6].map((x) => <KhashBowl key={x} at={[x, TY, 0.08]} s={0.85} t={t + x} steam={0.3} />)}
        <Khum t={t} at={[0.31, TY + 0.09 * Math.abs(Math.sin(t * 9)), 0.36]} s={1.0} mouth="laugh" brow={1} look={[0, 0.3]} hands={[[-0.2, 0.36, 0.06], [0.2, 0.42 + 0.02 * Math.sin(t * 18), 0.06]]}><SpoonM at={[0.2, 0.46, 0.07]} rot={[0, 0, Math.PI / 2]} s={1.1} /></Khum>
      </Home>
      <Tag x={540} y={236} on={pop(t, t0 + 0.02)} size={68} bg={GOLD}>կամավորներ կա՞ն</Tag>
    </>
  );
};

// ================================================================ the next morning: what is worth doing
const Care: React.FC<ShotP> = ({ t, T }) => {
  const at: V3 = [-0.36, 0, -0.62], sip = smooth((t - T.wat2 + 0.1) / 0.3) * (1 - smooth((t - T.bite + 0.35) / 0.3)), bite = smooth((t - T.bite - 0.1) / 0.2) * (1 - smooth((t - T.sleep + 0.2) / 0.2)), nap = smooth((t - T.sleep + 0.05) / 0.35), k = 0.85 - 0.4 * smooth((t - T.wat2 - 0.1) / 1.0), wail = smooth((t - T.late + 0.1) / 0.3) * (1 - sip) * (1 - nap);
  const pose = sit({ lean: lerp(0.16, -0.16, Math.max(nap, 0.5 * sip)), arms: [{ to: [-0.26, lerp(0.95, 0.68, nap), 0.24], pole: [-1, -0.4, 0.2] }, { to: mix(mix([0.25, 0.86, 0.3], [0.115, 1.05, 0.26], Math.max(sip, bite)), [0.24, 0.68, 0.25], nap), pole: [1, -0.7, 0] }], head: { pitch: -0.1 * sip + 0.12 * nap, roll: 0.16 * nap }, face: { worry: 1 - 0.8 * nap, smile: lerp(-0.9, 0.35, Math.max(nap, 0.6 * sip)), open: 0.35 * wail + bite * (0.3 + 0.3 * Math.sin(t * 12)), blush: 0.6 } });
  const dir: V3 = [-0.55, 0.45, 0.6], p = palm(pose, 1, dir, 0.1), H = headTop(pose, at), quiet = Math.max(0.55 * sip, nap), hold = sip > 0.5 || bite > 0.5;
  const cam = shotAt(t, [{ at: 0, c: [-0.2, 1.24, -0.4], h: 1.3, yaw: 0.1, pitch: 0.05 }, { at: T.morning.start - 0.05, dur: 1.4, c: [-0.2, 1.24, -0.4], h: 1.46, yaw: 0.02, pitch: 0.06 }, { at: T.thirst - 0.1, dur: 0.7, c: [-0.02, 1.13, -0.35], h: 1.58, yaw: -0.2, pitch: 0.1 }, { at: T.wat2 + 0.1, dur: 1.6, c: [0.02, 1.19, -0.3], h: 1.42, yaw: 0.02, pitch: 0.11 }, { at: T.bite - 0.2, dur: 1.2, c: [-0.02, 1.25, -0.3], h: 1.34, yaw: 0.12, pitch: 0.09 }, { at: T.sleep - 0.15, dur: 0.6, c: [-0.18, 1.12, -0.4], h: 1.5, yaw: -0.04, pitch: 0.08 }]);
  const item = (a: number) => Math.min(1.06, pop(t, a - 0.08));
  return (
    <>
      <Home view={cam} t={t} n={0.55 * nap} at={[0, 0.95, -0.35]} area={2.1} rug={false} tree={[-1.62, 0, -1.2]}>
        <Sofa at={[-0.05, 0, -0.78]} n={0.5 * nap} /><Built g={blanketGeo()} at={[at[0], 0, at[2]]} mat={painted(1)} />
        <Built g={onTable("care", () => [{ g: CY(0.27, 0.04, 40), c: "#A87B50", at: [0, 0.6, 0] }, ...[0, 1, 2].map((i): Part => stick([0.17 * Math.cos(i * 2.1 + 0.5), 0.58, 0.17 * Math.sin(i * 2.1 + 0.5)], [0.23 * Math.cos(i * 2.1 + 0.5), 0, 0.23 * Math.sin(i * 2.1 + 0.5)], 0.02, 0.018, "#8A5F3F"))])} at={[0.36, 0, -0.1]} />
        <WaterGlass at={[0.24, 0.62, -0.02]} s={1.5 * item(T.wat2 - 0.35) * (sip > 0.5 ? 0 : 1)} k={k} /><Jermuk at={[0.4, 0.62, -0.14]} s={1.35 * item(T.jer2)} />
        <group position={[0.42, 0.63, 0.06]} scale={item(T.bite)}>{[0, 1].map((i) => <RBox key={i} at={[0.02 * i, 0.012 + 0.026 * i, 0.012 * i]} size={[0.15, 0.024, 0.11]} r={0.01} rot={[0, 0.3 + 0.5 * i, 0]} mat={clay(i ? "#E9C58E" : "#D9A868", { rough: 0.95 })} />)}</group>
        <Guy at={at} look={HERO} pose={pose} bags={1} eyes={{ open: nap > 0.5 ? 0.05 : sip > 0.5 ? 0.3 : 0.45, pitch: 0.05 }} hands={[{ i: 0, dir: [0.4, -0.2, 0.8], up: [0, 1, 0.2], pose: "flat" }, hold ? { i: 1, dir, up: [0.7, 0.4, 0.4], pose: bite > 0.5 ? "fist" : "open" } : { i: 1, dir: [-0.4, -0.2, 0.8], up: [0, 1, 0.2], pose: "flat" }]}>
          {sip > 0.5 ? <group position={[p[0] - 0.02, p[1] - 0.06, p[2] + 0.02]} rotation={[-0.75 * sip, 0, 0]}><WaterGlass at={[0, 0, 0]} s={1.3} k={k} /></group> : null}{bite > 0.3 ? <RBox at={[p[0], p[1] + 0.03, p[2] + 0.01]} size={[0.11, 0.022, 0.08]} r={0.01} rot={[0.5, 0, 0.2]} mat={clay("#E9C58E", { rough: 0.95 })} /> : null}
        </Guy>
        {nap > 0.05 ? <group position={[0, lerp(-0.12, 0, nap), 0]}><RBox at={[at[0], 0.8, at[2] + 0.2]} size={[0.6, 0.34, 0.16]} r={0.07} rot={[-0.35, 0, 0]} mat={clay("#7FA36B", { rough: 1 })} /></group> : null}
        <Khum t={t} at={[H[0], H[1], H[2]]} s={lerp(1.45, 1.05, quiet)} seated={quiet > 0.5} play={quiet > 0.4 ? 0 : 1} hands={quiet > 0.4 ? [[-0.13, 0.08, 0.15], [0.13, 0.08, 0.15]] : undefined} mouth={nap > 0.5 ? "o" : quiet > 0.4 ? "flat" : "laugh"} lids={nap > 0.5 ? 0.92 : 0.4 * quiet} brow={lerp(1, -0.7, quiet)} look={[0, quiet > 0.4 ? -0.4 : 0]} />
        <Bang at={[H[0], H[1] + 0.27, H[2] + 0.05]} t={t} r={0.38} k={1 - Math.min(1, 2.2 * quiet)} />
        {nap > 0.4 ? <Zz t={t} at={[H[0] + 0.16, H[1] + 0.2, H[2] + 0.12]} /> : null}
      </Home>
      <Tag x={540} y={236} on={t < T.bite - 0.15 ? pop(t, T.wat2 - 0.1) : 0} size={62} bg="#BFE4F9">ջուր կամ Ջերմուկ</Tag><Tag x={540} y={236} on={t < T.sleep - 0.15 ? pop(t, T.bite) : 0} size={62} bg="#FFE0A8">թեթև ուտելիք</Tag><Tag x={540} y={236} on={pop(t, T.sleep)} size={62} bg="#D9D6F2">քուն</Tag>
    </>
  );
};
// not a hangover: somebody who does not wake up. No jokes here: a hand on the shoulder, the number, and nobody leaves
const Danger: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.danger.start, shake = smooth((t - t0 - 0.4) / 0.3) * (1 - smooth((t - T.wake - 0.5) / 0.4)) * Math.sin(t * 13), look = smooth((t - T.breath + 0.2) / 0.5), no = smooth((t - T.notMe + 0.35) / 0.2) * (1 - smooth((t - T.call + 0.2) / 0.3)), num = Math.min(1.06, pop(t, T.call + 0.1)), breath = 0.012 * Math.sin(t * 1.1);
  const at: V3 = [-0.34, 0, -0.62], out = sit({ lean: -0.2 + breath + 0.02 * shake, side: 0.1 + 0.02 * shake, arms: [{ to: [-0.28, 0.64, 0.2], pole: [-1, -0.7, 0] }, { to: [0.28, 0.64, 0.22], pole: [1, -0.7, 0] }], head: { pitch: 0.2, roll: 0.34 + 0.04 * shake }, face: { smile: -0.15, blush: 0.2 } });
  const him: V3 = [0.42, 0, -0.5], pose = sit({ lean: 0.16, side: 0.12, arms: [{ to: [-0.5, 1.06 + 0.02 * shake, 0.02], pole: [-0.4, -0.8, 0.4] }, { to: [0.22, 0.86, 0.3], pole: [1, -0.6, 0] }], head: { yaw: -0.75, pitch: 0.16 + 0.1 * look }, face: { worry: 1, smile: -0.7, brow: 0.6, open: 0.18 } });
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.08, -0.4], h: 1.72, yaw: 0.1, pitch: 0.08 }, { at: t0, dur: 3.6, c: [0.02, 1.1, -0.4], h: 1.5, yaw: -0.02, pitch: 0.08 }, { at: T.notMe - 0.4, dur: 0.8, c: [0.06, 1.02, -0.3], h: 1.66, yaw: 0.02, pitch: 0.1 }]);
  return (
    <>
      <Home view={cam} t={t} n={0.8} at={[0, 0.95, -0.35]} area={2.1} rug={false} tree={null}>
        <Sofa at={[-0.05, 0, -0.78]} n={0.7} />
        <Guy at={at} look={FRIENDS[1]} pose={out} eyes={{ open: 0.02 }} hands={[{ i: 0, dir: [0.2, -0.3, 0.8], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.2, -0.3, 0.8], up: [0, 1, 0.2], pose: "flat" }]} />
        <Guy at={him} look={HERO} pose={pose} bags={0.4} eyes={{ open: 1, yaw: -0.4, pitch: -0.1 }} hands={[{ i: 0, dir: [-1, -0.15, -0.1], up: [0, 1, 0.3], pose: "open" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }]} />
        <Built g={onTable("dng", () => [{ g: CY(0.24, 0.04, 40), c: "#A87B50", at: [0, 0.6, 0] }, ...[0, 1, 2].map((i): Part => stick([0.15 * Math.cos(i * 2.1 + 0.5), 0.58, 0.15 * Math.sin(i * 2.1 + 0.5)], [0.2 * Math.cos(i * 2.1 + 0.5), 0, 0.2 * Math.sin(i * 2.1 + 0.5)], 0.02, 0.018, "#8A5F3F"))])} at={[0.06, 0, 0.12]} />
        <Khum t={t} at={[0.06, 0.62, 0.12]} s={1.05} yaw={0.5 * no * Math.sin(t * 9)} mouth="sad" brow={-1} look={[-0.3, 0.3]} hands={no > 0.2 ? [[-0.24, 0.3, 0.1], [0.24, 0.3, 0.1]] : [[-0.13, 0.1, 0.14], [0.13, 0.1, 0.14]]} />
      </Home>
      <Tag x={540} y={236} on={t < T.call - 0.1 ? pop(t, T.notMe - 0.1) : 0} size={62} bg="#FBD5D2">դա խումհար չէ</Tag>
      <Tag x={540} y={262} on={num} size={150} bg="#E01530" ink="#FFFFFF" line="#8E0D1F">103</Tag>
    </>
  );
};
// it holds out the wheel and the keys; the answer is no
const WheelToy: React.FC<{ at: V3; s?: number; roll?: number; rot?: V3 }> = ({ at, s = 1, roll = 0, rot = [0, 0, 0] }) => <group position={at} rotation={rot} scale={s}><group rotation={[0, 0, roll]}><mesh material={clay("#3B3642", { rough: 0.5 })} castShadow><torusGeometry args={[0.19, 0.026, 16, 48]} /></mesh>{[Math.PI / 2, Math.PI * 1.17, Math.PI * 1.83].map((a) => <Seg key={a} a={[0, 0, 0]} b={[0.185 * Math.cos(a + Math.PI), 0.185 * Math.sin(a + Math.PI), 0]} r={0.017} mat={metal("#C9CED6")} />)}<mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#D7263D")} castShadow><cylinderGeometry args={[0.055, 0.055, 0.05, 32]} /></mesh></group></group>;
const Wheel: React.FC<ShotP> = ({ t, T }) => {
  const no = Math.min(1.08, pop(t, T.dont - 0.05)), sway = Math.sin(t * 2.1), ban = t > T.dont, cam = shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 1.62, yaw: 0.24, pitch: 0.09 }, { at: T.wheel - 0.1, dur: 1.2, c: [0, 1.1, 0.1], h: 1.34, yaw: 0.02, pitch: 0.1 }, { at: T.focus - 0.15, dur: 0.8, c: [0, 1.22, 0], h: 1.2, yaw: -0.06, pitch: 0.07 }]);
  const push = smooth((t - T.dont + 0.05) / 0.25), pose = sit({ lean: 0.1, side: 0.08 * sway, arms: [{ to: [-0.24, 0.84, 0.32], pole: [-1, -0.5, 0] }, { to: mix([0.24, 0.84, 0.32], [0.3, 1.12, 0.36], push), pole: [1, -0.6, 0] }], head: { roll: 0.16 * sway, pitch: -0.04 }, face: { smile: -0.3, worry: 0.6, open: 0.2, blush: 0.7 } });
  return (
    <>
      <Home view={cam} t={t} at={[0, 1.0, 0]} area={2.1} rug={false}>
        <Chair at={[0, 0, HZ]} color="#A87B50" /><Cloth at={[0, 0, TZ]} /><Built g={onTable("whl", () => [...tang(-0.6, 0.0), ...tang(-0.53, 0.08), ...bits(34, 1.7, 0.7, "wh")])} at={[0, TY, TZ]} />
        <Guy at={[0, 0, HZ]} look={HERO} pose={pose} bags={1} eyes={{ yaw: 0.25 * Math.sin(t * 1.7), open: 0.55, each: [1, 0.6], cross: 0.45 }} hands={[{ i: 0, dir: [0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }, { i: 1, dir: push > 0.4 ? [0, 1, 0.15] : [-0.3, -0.1, 1], up: push > 0.4 ? [0, 0.1, -1] : [0, 1, 0.1], pose: push > 0.4 ? "open" : "flat" }]} />
        {[0, 1, 2, 3].map((i) => { const a = t * 3 + (i / 4) * Math.PI * 2; return <Ball key={i} at={[0.05 * sway + 0.28 * Math.cos(a), 1.62 + 0.03 * Math.sin(2 * a), HZ + 0.12 + 0.28 * Math.sin(a)]} r={0.022} mat={clay(GOLD, { emissive: GOLD, glow: 0.9 })} shadow={false} />; })}
        <Khum t={t} at={[-0.14, TY, 0.4]} s={1.12} yaw={0.3} mouth={ban ? "sad" : "grin"} brow={ban ? -0.9 : 1} look={[0.5, ban ? -0.4 : 0.2]} hands={[[-0.17, 0.12, 0.1], [0.19, 0.2, 0.17]]} />
        <WheelToy at={[0.27, TY + 0.225 + 0.01 * Math.sin(t * 7), 0.54]} s={0.92} roll={0.5 * Math.sin(t * 3) * (ban ? 0.15 : 1)} rot={[-0.2, 0.05, 0]} />
        <group position={[-0.35, TY + 0.21, 0.5]} rotation={[0, 0, 0.35 * Math.sin(t * 8) * (ban ? 0.2 : 1)]}><mesh position={[0, -0.02, 0]} material={metal("#C9CED6")}><torusGeometry args={[0.022, 0.005, 10, 28]} /></mesh><RBox at={[0, -0.075, 0]} size={[0.045, 0.06, 0.018]} r={0.008} mat={clay("#3B3642")} /><RBox at={[0, -0.135, 0]} size={[0.014, 0.07, 0.007]} r={0.003} mat={metal("#C9CED6")} /></group>
        {no > 0.02 ? <group position={[0.27, TY + 0.225, 0.64]} scale={no}><mesh material={gloss("#E01530")}><torusGeometry args={[0.24, 0.026, 16, 56]} /></mesh><Seg a={[-0.165, 0.165, 0]} b={[0.165, -0.165, 0]} r={0.024} mat={gloss("#E01530")} /></group> : null}
      </Home>
      <Tag x={540} y={236} on={pop(t, T.dont - 0.02)} size={62} bg="#FBD5D2">ղեկին մի՛ նստիր</Tag>
    </>
  );
};

const HOOK = "Խումհար (պախմել)՝|ի՞նչն է օգնում", CLOSE = "Միակ հուսալի դեղը՝|քիչ խմել";
// a title for a dark wall: the first line in white
const NightTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 74 }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 100, width: 880, top: 168, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
    {text.split("|").map((l, i) => <div key={i} style={{ marginTop: i ? 16 : 0, position: "relative", zIndex: i ? 0 : 1 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1190 / Math.max(1, l.length * 0.98)), fontWeight: 900, color: i ? "#2E2933" : "#FFFFFF", textShadow: i ? "none" : "0 3px 14px #1A235299", lineHeight: 1.22, padding: "2px 22px 4px", borderRadius: 14, whiteSpace: "nowrap", background: i ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span></div>)}
  </div>
);
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.secret - 0.1, Secret], [T.trick.start - 0.05, Row], [T.ifC - 0.1, Caught], [T.water.start - 0.05, Float], [T.japan - 0.15, Japan], [T.small - 0.1, Same], [T.room - 0.1, NoRoom], [T.food.start - 0.05, Food],
    [T.beer.start - 0.05, BeerLove], [T.odd - 0.1, Party], [T.one - 0.1, BeerSip], [T.fresh - 0.1, Stretch], [T.pills.start - 0.05, Stall], [T.sci - 0.12, Shelf], [T.para - 0.15, Liver], [T.khash.start - 0.05, KhashStar], [T.search - 0.15, Drawers], [T.so - 0.2, Scales], [T.volunteers - 0.15, Volunteers],
    [T.morning.start - 0.05, Care], [T.wheel - 0.1, Wheel], [T.rest - 0.1, TimeShot], [T.danger.start - 0.05, Danger], [T.close.start - 0.08, Eat], [T.onlyCure - 0.3, LastNight], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.1)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1], loop = shot === plan.length - 1;
  const h0 = 1 - ramp(t, T.water0 - 0.5, 0.3), h1 = ramp(t, T.eve - 0.3, 0.4) * (1 - ramp(t, end, 0.25)), h2 = ramp(t, end + 0.3, 0.4);
  return (
    <>
      <Sh t={loop ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: 0.85 * clamp01(dip) }} />
      {t < T.water0 ? <Title text={HOOK} on={h0} size={84} /> : null}
      {t > T.eve - 0.3 && !loop ? <NightTitle text={CLOSE} on={h1} size={74} /> : null}
      {loop ? <Title text={HOOK} on={h2} size={84} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.boom, name: "thud" }, { t: T.water0, name: "pluck1" }, { t: T.jer0, name: "pluck2" }, { t: T.beer0, name: "pluck3" }, { t: T.khash0, name: "pluck4" }, { t: T.proven, name: "thud" }, { t: T.hnark - 0.1, name: "whoosh" }, { t: T.noticed, name: "ding" },
    { t: T.trick.start + 0.3, name: "swish" }, { t: T.cup, name: "pluck1" }, { t: T.wat, name: "pluck2" }, { t: T.jer, name: "pluck3" }, { t: T.caught, name: "click" }, { t: T.cheat - 0.05, name: "thud" }, { t: T.water.start + 0.3, name: "pop" }, { t: T.nodiff, name: "ding" }, { t: T.saves - 0.05, name: "thud" }, { t: T.vodka, name: "pop" },
    { t: T.sameCup, name: "tick" }, { t: T.inBlood, name: "swish" }, { t: T.gone - 0.4, name: "pop" }, { t: T.more, name: "whoosh" }, { t: T.low - 0.3, name: "thud" }, { t: T.harm, name: "thud" }, { t: T.khashW - 0.2, name: "chime" }, { t: T.volunteers, name: "pop" },
    { t: T.wat2 - 0.1, name: "pluck1" }, { t: T.bite, name: "pluck2" }, { t: T.dont, name: "thud" }, { t: T.passes, name: "ding" }, { t: T.call, name: "thud" }, { t: T.less - 0.1, name: "chime" },
  ];
};
export const HANGOVER: StudioDef = { id: "Hangover3D", short: "hangover", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "trick", "water", "food", "beer", "pills", "khash", "morning", "danger", "closing"], gloss: { խումհար: "պախմել", խումհարն: "պախմելն", խումհարի: "պախմելի", խումհարը: "պախմելը" } };
