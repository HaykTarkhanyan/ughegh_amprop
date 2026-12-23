// hangover: do water, beer, pills or khash help? (03_shorts/hangover: script, FACTS.md). 3D studio (DECISIONS #77, #81); replaces the Manim scene of v1.
// The hangover has a body: a small red creature that sits on the hero's head and drums. What helps and what does not is what happens to it.
//   hook      New Year's morning; three candidates on the table; none is proven
//   zero      the alcohol goes down, the creature comes when it is nearly gone; the brain cleans up after the party
//   water     13 men in Japan, two evenings; the creature is the same with and without a litre of water; thirst goes, it stays
//   beer      it dozes for a moment, then it grows
//   pills     21 trials of 21 different things; paracetamol, alcohol and the liver
//   khash     searched and not found; the trial one would need: real khash and fake khash; volunteers?
//   time      a day passes and it shrinks; beer or wine first makes no difference, the number of glasses does
//   closing   khash because it is good; last night, one glass less
// Colours: red = the hangover, amber = alcohol, blue = water. Curves, creature sizes and the khash trial are drawn schemes, not data.
import React from "react";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Tube, clay, gloss, metal, screenOf, shotAt } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Person, palm, sit } from "./parts/person";
import { Soft, vapour } from "./parts/air";
import { Folk } from "./parts/folk";
import { Stamp } from "./parts/labels";
import { Chair, Clock, Glasses } from "./parts/things";
import { Flakes } from "./parts/winter";
import RAW from "../data/hangover.json";

const RED = "#E0443E", AMBER = "#F0A22E", WATER = "#4FB4F0";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const FRIENDS: ToyLook[] = [{ top: "#8A78A8", hair: "#8A5A35", style: "bob", logo: false }, { top: "#7FA36B", hair: "#2C2430", style: "short", logo: false }, { top: "#F2C230", hair: "#6B3A2E", style: "bun", logo: false }, { top: "#C9765A", hair: "#4A3428", style: "short", logo: false }];
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };

const times = (S: Timeline) => ({
  water0: S.at("hook", "Ջո՞ւր"), beer0: S.at("hook", "գարեջո՞ւր"), khash0: S.at("hook", "խաշ", 0), none: S.at("hook", "Խումհարի"), proven: S.at("hook", "դեռ"), check: S.at("hook", "Բայց"), last: S.at("hook", "խաշը"),
  zero: S.beat("zero"), worst: S.at("zero", "Խումհարն"), drunk: S.at("zero", "հարբած"), blood: S.at("zero", "արյանդ"), gone: S.at("zero", "մնացել"), party: S.at("zero", "Խնջույքն"), clean: S.at("zero", "մաքրում"), infl: S.at("zero", "բորբոքում"), sleep: S.at("zero", "կիսատ"), stom: S.at("zero", "գրգռված"),
  water: S.beat("water"), dry: S.at("water", "մարմինդ"), japan: S.at("water", "Ճապոնիայում"), men: S.at("water", "13"), sake: S.at("water", "սակե"), ev1: S.at("water", "մի", 0), ev2: S.at("water", "մյուսը"), litre: S.at("water", "լիտր"), result: S.at("water", "Գլխացավի"), nodiff: S.at("water", "տարբերություն"), small: S.at("water", "Փորձը"), thirst: S.at("water", "ջուրը"), quench: S.at("water", "կհագեցնի"), stays: S.at("water", "կմնա"),
  beer: S.beat("beer"), one: S.at("beer", "Առավոտյան"), light: S.at("beer", "թեթևանաս"), notLong: S.at("beer", "ոչ"), longer: S.at("beer", "ձգել"),
  pills: S.beat("pills"), magic: S.at("pills", "հրաշք"), n21: S.at("pills", "21"), n386: S.at("pills", "386"), twice: S.at("pills", "երկու"), quality: S.at("pills", "որակը"), low: S.at("pills", "ցածր"), warn: S.at("pills", "զգուշացում"), para: S.at("pills", "պարացետամոլն"), alc: S.at("pills", "ալկոհոլի"), liver: S.at("pills", "լյարդը"),
  khash: S.beat("khash"), khashW: S.at("khash", "խաշը"), search: S.at("khash", "Փնտրեցինք"), found: S.at("khash", "չգտանք"), so: S.at("khash", "Այսինքն"), helps: S.at("khash", "օգնում", 0), helpsNot: S.at("khash", "չի"), imagine: S.at("khash", "Պատկերացրու"), half1: S.at("khash", "կեսին", 0), half2: S.at("khash", "կեսին", 1), fake: S.at("khash", "կեղծ"), volunteers: S.at("khash", "Կամավորներ"),
  time: S.beat("time"), timeW: S.at("time", "Ժամանակը"), day: S.at("time", "օր"), more: S.at("time", "ավելի"), passes: S.at("time", "անցնում"), order: S.at("time", "Խմիչքների"), n90: S.at("time", "90"), noLink: S.at("time", "կապ"), first: S.at("time", "սկզբում"), amount: S.at("time", "Կարևորը"), qty: S.at("time", "քանակն"),
  close: S.beat("closing"), tasty: S.at("closing", "համեղ"), only: S.at("closing", "միակ"), eve: S.at("closing", "երեկ", 0), less: S.at("closing", "մի", 1), end: S.beat("closing").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the creature
const Khum: React.FC<{ t: number; s?: number; drum?: number; asleep?: number; sad?: number; at?: V3; yaw?: number }> = ({ t, s = 1, drum = 1, asleep = 0, sad = 0, at = [0, 0, 0], yaw = 0 }) => {
  if (s <= 0.02) return null;
  const red = clay(RED, { rough: 0.45, coat: 0.25 }), dark = clay("#A82A2E", { rough: 0.5 }), ink = gloss("#2B2530"), b = drum * (1 - asleep);
  const hit = (o: number) => Math.max(0, Math.sin(t * 11 + o)), sq = 1 + 0.05 * b * Math.sin(t * 22);
  return (
    <group position={at} rotation={[0, yaw, 0.05 * Math.sin(t * 5.5) * b + 0.35 * asleep]} scale={s}>
      <Ball at={[0, 0.13, 0]} r={[0.155, 0.13 * sq, 0.13]} mat={red} />
      {[-1, 1].map((q) => <group key={q}>
        <Seg a={[q * 0.075, 0.24, 0]} b={[q * 0.115, 0.32, 0]} r={0.03} r2={0.008} mat={dark} />
        <Ball at={[q * 0.052, 0.165, 0.112]} r={[0.036, 0.04 * (1 - 0.9 * asleep), 0.022]} mat={clay("#FFFFFF", { rough: 0.3 })} shadow={false} />
        {asleep < 0.6 ? <Ball at={[q * 0.047, 0.158, 0.131]} r={[0.016, 0.02, 0.01]} mat={ink} shadow={false} /> : null}
        <Seg a={[q * 0.02, 0.205 - 0.012 * (1 - 2 * sad), 0.125]} b={[q * 0.09, 0.215 + 0.014 * (1 - 2 * sad), 0.112]} r={0.0095} mat={ink} shadow={false} />
        <Seg a={[q * 0.14, 0.13, 0.03]} b={[q * 0.21, 0.13 + 0.12 * hit(q > 0 ? 0 : Math.PI) * b, 0.09]} r={0.022} mat={red} />
        {b > 0.2 ? <><Seg a={[q * 0.21, 0.13 + 0.12 * hit(q > 0 ? 0 : Math.PI) * b, 0.09]} b={[q * 0.14, 0.02 + 0.2 * hit(q > 0 ? 0 : Math.PI) * b, 0.2]} r={0.009} mat={clay("#D9B48A")} /><Ball at={[q * 0.14, 0.02 + 0.2 * hit(q > 0 ? 0 : Math.PI) * b, 0.2]} r={0.024} mat={clay("#F4EAD8")} /></> : null}
        <Ball at={[q * 0.07, 0.012, 0.05]} r={[0.05, 0.025, 0.06]} mat={dark} />
      </group>)}
      <Tube name={`kh-mouth${sad > 0.5 ? 1 : asleep > 0.5 ? 2 : 0}`} pts={sad > 0.5 ? [[-0.045, 0.082, 0.128], [0, 0.1, 0.133], [0.045, 0.082, 0.128]] : asleep > 0.5 ? [[-0.02, 0.095, 0.13], [0, 0.092, 0.132], [0.02, 0.095, 0.13]] : [[-0.055, 0.108, 0.125], [0, 0.076, 0.133], [0.055, 0.108, 0.125]]} r={0.009} mat={ink} shadow={false} />
      {asleep > 0.5 ? [0, 1, 2].map((i) => { const u = (t * 0.6 + i / 3) % 1; return <Ball key={i} at={[0.14 + 0.16 * u, 0.26 + 0.24 * u, 0.05]} r={0.012 + 0.022 * u} mat={clay("#FFFFFF", { opacity: Math.round((1 - u) * 8) / 10 })} shadow={false} />; }) : null}
    </group>
  );
};
const onTop = (x: React.ReactNode, y = 0.27): React.ReactNode => <group position={[0, y, 0]}>{x}</group>;

// ================================================================ things to drink and eat
const GLASS: [number, number][] = [[0, 0], [0.036, 0], [0.045, 0.14], [0.041, 0.14], [0.033, 0.008], [0, 0.008]];
const WaterGlass: React.FC<{ at: V3; s?: number; k?: number; c?: string }> = ({ at, s = 1, k = 0.8, c = WATER }) => <group position={at} scale={s}>{k > 0.03 ? <group scale={[1, k, 1]}><Lathe at={[0, 0.006, 0]} name="ho-wat" pts={[[0, 0], [0.032, 0], [0.041, 0.13], [0, 0.13]]} mat={clay(c, { opacity: 0.75, rough: 0.06, coat: 0.6 })} /></group> : null}<Lathe at={[0, 0, 0]} name="ho-glass" pts={GLASS} mat={clay("#D8EEF8", { opacity: 0.42, rough: 0.04, coat: 1, env: 1.5 })} /></group>;
const Beer: React.FC<{ at: V3; s?: number; k?: number; t: number }> = ({ at, s = 1, k = 1, t }) => (
  <group position={at} scale={s}>
    {k > 0.03 ? <group scale={[1, k, 1]}><Lathe at={[0, 0.012, 0]} name="ho-beer" pts={[[0, 0], [0.052, 0], [0.054, 0.15], [0, 0.15]]} mat={clay("#EE9A1C", { rough: 0.2, coat: 0.6, emissive: AMBER, glow: 0.3 })} /></group> : null}
    {Array.from({ length: 11 }, (_, i) => <Ball key={i} at={[0.04 * Math.cos(i * 2.4) * (i ? 1 : 0), 0.012 + 0.15 * k + 0.012 + 0.012 * (i % 3), 0.04 * Math.sin(i * 2.4) * (i ? 1 : 0)]} r={0.021} mat={clay("#FFF8EA", { rough: 0.9 })} />)}
    <Swarm shadow={false} pts={Array.from({ length: 10 }, (_, i) => { const u = (t * 0.5 + i * 0.1) % 1; return { p: [0.035 * Math.cos(i * 2.1), 0.02 + 0.14 * u * k, 0.035 * Math.sin(i * 2.1)] as V3, r: 0.0035 }; })} mat={clay("#FFF3CF")} />
    <Lathe at={[0, 0, 0]} name="ho-mug" pts={[[0, 0], [0.058, 0], [0.061, 0.18], [0.056, 0.18], [0.053, 0.012], [0, 0.012]]} mat={clay("#E8F3F8", { opacity: 0.18, rough: 0.05, coat: 1, env: 1.2 })} />
    <mesh position={[0.075, 0.095, 0]} material={clay("#D8E8F0", { opacity: 0.7, rough: 0.1, coat: 1 })}><torusGeometry args={[0.042, 0.011, 12, 32]} /></mesh>
  </group>
);
const KhashBowl: React.FC<{ at: V3; s?: number; t: number; fake?: boolean; steam?: number }> = ({ at, s = 1, t, fake, steam = 1 }) => (
  <group position={at} scale={s}>
    <Lathe at={[0, 0, 0]} name="ho-bowl" pts={[[0, 0], [0.07, 0], [0.08, 0.012], [0.135, 0.05], [0.165, 0.105], [0.157, 0.107], [0.125, 0.055], [0, 0.03]]} mat={fake ? clay("#CFC9C2", { rough: 0.9 }) : gloss("#B5533C", { rough: 0.35 })} />
    <mesh position={[0, 0.083, 0]} rotation={[-Math.PI / 2, 0, 0]} material={fake ? clay("#E4DED4", { rough: 1 }) : clay("#EBD3A0", { rough: 0.15, coat: 0.8 })} receiveShadow><circleGeometry args={[0.149, 48]} /></mesh>
    {fake ? <><RBox at={[0, 0.09, 0]} size={[0.13, 0.008, 0.09]} r={0.003} mat={clay("#FFFFFF")} /><Seg a={[-0.04, 0.096, 0.018]} b={[0.04, 0.096, -0.018]} r={0.006} mat={clay("#D7263D")} shadow={false} /><Seg a={[-0.04, 0.096, -0.018]} b={[0.04, 0.096, 0.018]} r={0.006} mat={clay("#D7263D")} shadow={false} /></> : <>
      <Seg a={[-0.06, 0.086, 0.01]} b={[0.03, 0.09, -0.04]} r={0.03} r2={0.022} mat={clay("#D9A98A", { rough: 0.5, coat: 0.3 })} /><Ball at={[0.055, 0.086, 0.045]} r={[0.036, 0.022, 0.026]} mat={clay("#CC9778", { rough: 0.5, coat: 0.3 })} />
      {Array.from({ length: 9 }, (_, i) => <Ball key={i} at={[0.1 * Math.cos(i * 2.6), 0.087, 0.1 * Math.sin(i * 2.6)]} r={[0.007, 0.003, 0.007]} mat={clay(i % 2 ? "#5FA04A" : "#FFF6E0")} shadow={false} />)}</>}
    {!fake && steam > 0.02 && s > 0.6 ? <Soft pts={vapour(t, 40, "khash", [0, 0.13, 0], [0.2, 0.03, 0.12], 0.5, 0.085, 0.8 * steam * clamp01((s - 0.6) / 0.35), 0.4)} color="#FFFFFF" /> : null}
  </group>
);
const BottleW: React.FC<{ at: V3; c: string; s?: number; tilt?: number; label?: string }> = ({ at, c, s = 1, tilt = 0, label = "#F4EAD8" }) => (
  <group position={at} rotation={[0, 0, tilt]} scale={s}><Lathe at={[0, 0, 0]} name="ho-bot" pts={[[0, 0], [0.046, 0], [0.048, 0.01], [0.048, 0.19], [0.036, 0.235], [0.0165, 0.265], [0.0165, 0.325], [0.02, 0.33], [0.02, 0.345], [0, 0.345]]} mat={gloss(c, { rough: 0.15, coat: 1 })} /><mesh position={[0, 0.11, 0]} material={clay(label)}><cylinderGeometry args={[0.0492, 0.0492, 0.085, 32]} /></mesh></group>
);
const Wine: React.FC<{ at: V3; s?: number; c?: string; k?: number }> = ({ at, s = 1, c = "#A8324A", k = 1 }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="ho-wg" pts={[[0, 0], [0.036, 0.002], [0.034, 0.006], [0.006, 0.01], [0.005, 0.075], [0.03, 0.095], [0.042, 0.13], [0.036, 0.17], [0.033, 0.17], [0.038, 0.13], [0, 0.088]]} mat={clay("#E3F1F7", { opacity: 0.45, rough: 0.05, coat: 1, env: 1.4 })} />{k > 0.03 ? <group position={[0, 0.09, 0]} scale={[1, k, 1]}><Lathe at={[0, 0, 0]} name="ho-wine" pts={[[0, 0], [0.027, 0.006], [0.037, 0.036], [0, 0.036]]} mat={gloss(c, { opacity: 0.9 })} /></group> : null}</group>;

// ================================================================ New Year's room
const LIGHTS = ["#F2C230", "#E4738F", "#5B8DEF", "#F0A22E"];
const Tree: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => (
  <group position={at} scale={s}>
    <Seg a={[0, 0, 0]} b={[0, 0.3, 0]} r={0.06} mat={clay("#8A5F3F")} />
    {[[0.3, 0.58, 0.62], [0.72, 0.46, 0.56], [1.12, 0.33, 0.5]].map(([y, r, h], i) => <mesh key={i} position={[0, y + h / 2, 0]} material={clay("#3F8A52", { rough: 0.85 })} castShadow receiveShadow><coneGeometry args={[r, h, 9]} /></mesh>)}
    {Array.from({ length: 22 }, (_, i) => { const y = 0.36 + (i / 22) * 1.1, r = lerp(0.52, 0.12, i / 22), a = i * 2.4, on = Math.sin(t * 3 + i * 1.7) > 0; return <Ball key={i} at={[Math.cos(a) * r, y, Math.sin(a) * r]} r={0.035} mat={i % 3 ? clay(LIGHTS[i % 4], { emissive: LIGHTS[i % 4], glow: on ? 0.9 : 0.15 }) : gloss(LIGHTS[(i + 1) % 4])} />; })}
    <Ball at={[0, 1.68, 0]} r={0.06} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.8 })} />
  </group>
);
const Room: React.FC<{ t: number; night?: boolean; tidy?: boolean }> = ({ t, night, tidy }) => (
  <group>
    <RBox at={[0, -0.05, 0]} size={[8, 0.1, 6]} mat={clay(night ? "#A88264" : "#DDB992", { rough: 0.8 })} />
    <RBox at={[0, 1.8, -1.75]} size={[8, 4.2, 0.1]} mat={clay(night ? "#6C6490" : "#F2DFC8", { rough: 1 })} />
    <group position={[0.75, 1.62, -1.68]}><RBox at={[0, 0, 0]} size={[1.05, 1.0, 0.03]} mat={clay(night ? "#2B3560" : "#BFE0F2", { emissive: night ? "#2B3560" : "#BFE0F2", glow: 0.4 })} /><Flakes t={t} box={[[-0.5, -0.48, 0.02], [0.5, 0.48, 0.04]]} n={24} r={0.016} v={0.2} />{[[0, 0.52, 1.18, 0.08], [0, -0.52, 1.24, 0.09], [-0.55, 0, 0.08, 1.1], [0.55, 0, 0.08, 1.1], [0, 0, 0.045, 1.0]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.05]} size={[w, h, 0.07]} r={0.014} mat={clay("#FFFFFF")} />)}</group>
    <Tree at={[-1.15, 0, -1.05]} t={t} />
    {tidy ? null : <Swarm shadow={false} pts={Array.from({ length: 40 }, (_, i) => ({ p: [lerp(-1.6, 1.6, random(`cf${i}`)), 0.008, lerp(-0.6, 1.2, random(`cz${i}`))] as V3, r: 0.018 }))} mat={clay("#F2C230")} />}
  </group>
);
const TY = 0.76;
const Feast: React.FC<{ full?: boolean; w?: number }> = ({ full = true, w = 2.1 }) => (
  <group>
    <RBox at={[0, TY - 0.03, 0]} size={[w, 0.06, 0.86]} r={0.02} mat={clay("#FFFFFF", { rough: 0.85 })} /><RBox at={[0, TY - 0.17, 0.425]} size={[w, 0.3, 0.02]} r={0.008} mat={clay("#F6F1EA", { rough: 0.9 })} /><RBox at={[0, TY - 0.29, 0.437]} size={[w, 0.035, 0.012]} r={0.004} mat={clay("#D7263D")} />
    {[-1, 1].map((q) => <Seg key={q} a={[q * (w / 2 - 0.12), 0, 0]} b={[q * (w / 2 - 0.12), TY - 0.06, 0]} r={0.035} mat={clay("#A87B50")} />)}
    {full ? <>
      <BottleW at={[-0.82, TY, -0.18]} c="#2F5D3A" /><BottleW at={[-0.68, TY, -0.05]} c="#8A3B22" s={0.9} /><BottleW at={[0.8, TY + 0.045, -0.12]} c="#2F5D3A" tilt={Math.PI / 2 - 0.02} />
      <Wine at={[0.58, TY, -0.1]} k={0.3} /><Wine at={[-0.5, TY, -0.22]} k={0.0} />
      {[[-0.86, 0.2], [-0.76, 0.26], [-0.8, 0.14]].map(([x, z], i) => <Ball key={i} at={[x, TY + 0.038 + (i === 2 ? 0.055 : 0), z]} r={0.042} mat={clay("#F28A1C", { rough: 0.6 })} />)}
      <Lathe at={[0.82, TY, 0.2]} name="ho-plate" pts={[[0, 0], [0.09, 0], [0.13, 0.018], [0.127, 0.022], [0.085, 0.008], [0, 0.008]]} mat={gloss("#FFFFFF")} /><Seg a={[0.78, TY + 0.03, 0.2]} b={[0.86, TY + 0.03, 0.17]} r={0.014} mat={clay("#F4EAD8")} />
    </> : null}
  </group>
);

// ================================================================ hook
const SEATZ = -0.56;
const ache = (t: number, sad = 1): ToyPose => sit({ lean: 0.16, arms: [{ to: [-0.225, 1.12, 0.17], pole: [-1, -0.5, 0.35] }, { to: [0.225, 1.12, 0.17], pole: [1, -0.5, 0.35] }], head: { roll: 0.05 * Math.sin(t * 5.5), pitch: 0.06 }, face: { eyes: 0.4, worry: sad, smile: -0.9, brow: 0.2, blush: 0.6 } });
const HEADHANDS = [{ i: 0 as const, dir: [0.2, 1, -0.2] as V3, up: [-1, 0.1, 0.2] as V3, pose: "flat" as const }, { i: 1 as const, dir: [-0.2, 1, -0.2] as V3, up: [1, 0.1, 0.2] as V3, pose: "flat" as const }];
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const near = t > T.water0 - 0.35, sci = pop(t, T.check - 0.15), no = pop(t, T.proven - 0.05);
  const cam = shotAt(t, [{ at: 0, c: [-0.05, 1.06, -0.2], h: 1.95, yaw: -0.28, pitch: 0.1 }, { at: 0, dur: 3.3, c: [0, 1.1, -0.2], h: 1.7, yaw: 0.08 }, { at: T.water0 - 0.35, dur: 0.9, c: [0, 1.06, 0.1], h: 1.42, yaw: -0.06, pitch: 0.14 }, { at: T.none, dur: 3.6, c: [0.02, 1.08, 0.1], h: 1.5, yaw: 0.1 }, { at: T.check - 0.2, dur: 1.0, c: [0.06, 1.05, 0.1], h: 1.6, yaw: 0.0 }]);
  const x = [-0.42, 0, 0.42], y = TY, at3 = [T.water0, T.beer0, T.khash0], num = [T.check + 0.15, T.check + 0.4, T.last];
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.4} floor={false} bg="#F2DFC8">
        <Room t={t} /><Chair at={[0, 0, SEATZ]} color="#A87B50" /><Feast />
        <Person at={[0, 0, SEATZ]} look={HERO} pose={ache(t)} hands={HEADHANDS} onHead={onTop(<Khum t={t} s={0.95} />)} />
        {near ? <><WaterGlass at={[x[0], y, 0.22]} s={1.45 * Math.min(1.05, pop(t, at3[0]))} /><Beer at={[x[1], y, 0.24]} s={1.25 * Math.min(1.05, pop(t, at3[1]))} t={t} /><KhashBowl at={[x[2], y, 0.22]} s={1.15 * Math.min(1.05, pop(t, at3[2]))} t={t} /></> : null}
        {sci > 0.02 ? <BrainToy at={[0.93, TY, 0.12]} scale={0.42 * sci} yaw={-0.5} pose={{ arms: [[-0.5, 0.1, 0.2], [0.42, 0.12, 0.25]], face: { smile: 0.5, look: [-0.8, -0.2], brow: 0.5 } }}><group position={[0, 0.03, 0.1]} scale={1.35}><Glasses /></group></BrainToy> : null}
      </Studio>
      {no > 0.02 && t < T.check - 0.1 ? <Stamp x={540} y={1010} on={no} color="#C2283C" size={58} rot={-6}>դեռ ապացուցված չէ</Stamp> : null}
      {num.map((a, i) => { const s = screenOf([x[i], y + (i === 0 ? 0.24 : i === 1 ? 0.28 : 0.22), 0.24], cam); return <Tag key={i} x={s.x} y={s.y - 46} on={pop(t, a)} size={54} bg="#FFD43B">{i + 1}</Tag>; })}
    </>
  );
};

// ================================================================ zero: the curves, then the cleaning
const CX0 = -1.15, CW = 2.3;
const alc = (u: number) => u < 0.2 ? smooth(u / 0.2) : Math.max(0, 1 - (u - 0.2) / 0.42);
const hng = (u: number) => u < 0.36 ? 0 : u < 0.64 ? smooth((u - 0.36) / 0.28) : Math.max(0, 1 - smooth((u - 0.68) / 0.5) * 0.8);
const area = (f: (u: number) => number, h: number, a: number, b: number): [number, number][] => { const n = 46, p: [number, number][] = [[CX0 + a * CW, 0]]; for (let i = 0; i <= n; i++) { const u = lerp(a, b, i / n); p.push([CX0 + u * CW, 0.012 + h * f(u)]); } p.push([CX0 + b * CW, 0]); return p; };
const Curves: React.FC<ShotP> = ({ t, T }) => {
  const u = t < T.drunk - 0.4 ? 0.02 + 0.16 * smooth((t - T.zero.start) / 2.2) : lerp(lerp(0.18, 0.24, smooth((t - T.drunk) / 0.8)), 0.655, smooth((t - T.blood + 0.35) / 2.0));
  const drunk = clamp01(alc(u)), bad = hng(u), x = CX0 + u * CW, gA = smooth((t - T.zero.start - 0.2) / 1.0), gH = smooth((t - T.worst - 0.1) / 1.0);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.72, 0.1], h: 2.2, yaw: -0.24, pitch: 0.16 }, { at: T.zero.start, dur: 8.5, c: [0.05, 0.72, 0.1], h: 2.05, yaw: 0.18, pitch: 0.14 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2.1} floor={false}>
        <RBox at={[0, -0.06, 0.05]} size={[2.75, 0.12, 1.2]} r={0.04} mat={clay("#E9D8C2")} />
        {/* night on the left, morning on the right */}
        <RBox at={[-0.62, 0.78, -0.42]} size={[1.24, 1.56, 0.05]} r={0.02} mat={clay("#3A4478")} /><RBox at={[0.64, 0.78, -0.42]} size={[1.28, 1.56, 0.05]} r={0.02} mat={clay("#BFE0F2")} />
        <Ball at={[-0.95, 1.32, -0.36]} r={0.1} mat={clay("#FFF3C4", { emissive: "#FFF3C4", glow: 0.6 })} /><Swarm shadow={false} pts={Array.from({ length: 12 }, (_, i) => ({ p: [lerp(-1.15, -0.1, random(`st${i}`)), lerp(0.95, 1.5, random(`sy${i}`)), -0.385] as V3, r: 0.011 }))} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} />
        <Ball at={[0.98, 1.3, -0.36]} r={0.13} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.6 })} />
        <group scale={[1, Math.max(0.01, gA), 1]}><Puff name="ho-alc" pts={area(alc, 1.0, 0.0, 0.625)} at={[0, 0, -0.3]} depth={0.1} bevel={0.018} smooth={false} mat={clay(AMBER, { rough: 0.4, coat: 0.3 })} /></group>
        <group scale={[1, Math.max(0.01, gH), 1]}><Puff name="ho-hng" pts={area(hng, 0.86, 0.36, 1.0)} at={[0, 0, -0.14]} depth={0.1} bevel={0.018} smooth={false} mat={clay(RED, { rough: 0.45, coat: 0.2 })} /></group>
        <Person at={[x, 0, 0.32]} scale={0.46} yaw={0.25} look={HERO} pose={drunk > 0.45 ? { arms: [{ swing: 0.2, bend: 0.4 }, { to: [0.3, 1.5 + 0.05 * Math.sin(t * 5), 0.2], pole: [1, -0.4, 0] }], side: 0.07 * Math.sin(t * 2.4), face: { smile: 1, open: 0.35, blush: 1, eyes: 0.7 } } : { arms: [{ to: [-0.235, 1.5, 0.08], pole: [-1, -0.4, 0.3] }, { to: [0.235, 1.5, 0.08], pole: [1, -0.4, 0.3] }], head: { roll: 0.05 * Math.sin(t * 5.5) * bad }, face: { eyes: lerp(1, 0.35, bad), worry: bad, smile: lerp(0.2, -1, bad), blush: 0.5 } }}
          onHead={bad > 0.25 ? onTop(<Khum t={t} s={1.25 * smooth(bad)} />) : drunk > 0.45 ? <group position={[0, 0.24, 0]} rotation={[0, 0, 0.12]}><mesh material={clay("#8A78A8")} castShadow position={[0, 0.12, 0]}><coneGeometry args={[0.11, 0.26, 28]} /></mesh><Ball at={[0, 0.26, 0]} r={0.03} mat={clay("#FFD43B")} /></group> : undefined}>
          {drunk > 0.45 ? <Wine at={[0.3, 1.5 + 0.05 * Math.sin(t * 5), 0.27]} s={1.6} c={AMBER} /> : null}
        </Person>
        <RBox at={[x, 0.012, 0.1]} size={[0.018, 0.024, 0.9]} r={0.004} mat={clay("#2E2933")} shadow={false} />
      </Studio>
      <Tag p={[-0.5, 1.34, -0.15]} view={cam} dy={-20} on={pop(t, T.zero.start + 1.0)} size={44} bg="#FFE0A8">ալկոհոլն արյան մեջ</Tag>
      <Tag p={[0.42, 1.0, 0]} view={cam} dy={-40} dx={95} on={pop(t, T.worst + 0.7)} size={48} bg="#FBD5D2">խումհար</Tag>
      <Tag x={540} y={236} on={pop(t, T.gone - 0.1)} size={56}>ալկոհոլ՝ մոտ 0</Tag>
      <Tag x={870} y={1070} on={1} size={30} bg="#FFF7EE">սխեմա</Tag>
    </>
  );
};
const Stomach: React.FC<{ at: V3; s: number; t: number }> = ({ at, s, t }) => s <= 0.02 ? null : (
  <group position={at} scale={s} rotation={[0, -0.2, 0.05 * Math.sin(t * 8)]}>
    <Puff name="ho-sto" pts={[[-0.1, 0.34], [-0.03, 0.36], [0.0, 0.24], [0.14, 0.22], [0.2, 0.06], [0.12, -0.12], [-0.08, -0.2], [-0.26, -0.16], [-0.32, -0.08], [-0.24, -0.04], [-0.12, -0.02], [-0.1, 0.12]]} at={[0, 0, -0.08]} depth={0.04} bevel={0.075} mat={clay("#F08A7A", { rough: 0.45, coat: 0.3, emissive: RED, glow: 0.15 })} />
    {[-1, 1].map((q) => <group key={q}><Ball at={[0.05 + q * 0.055, 0.08, 0.115]} r={[0.018, 0.024, 0.01]} mat={gloss("#2B2530")} shadow={false} /><Seg a={[0.05 + q * 0.025, 0.125, 0.115]} b={[0.05 + q * 0.085, 0.14, 0.11]} r={0.007} mat={gloss("#2B2530")} shadow={false} /></group>)}
    <Tube name="ho-stm" pts={[[0.0, -0.01, 0.115], [0.025, 0.012, 0.118], [0.05, -0.008, 0.118], [0.075, 0.012, 0.118], [0.1, -0.008, 0.115]]} r={0.007} mat={gloss("#2B2530")} shadow={false} />
  </group>
);
const Cleaning: React.FC<ShotP> = ({ t, T }) => {
  const sw = Math.sin(t * 5), cam = shotAt(t, [{ at: 0, c: [0.05, 0.75, 0.1], h: 2.2, yaw: 0.3, pitch: 0.14 }, { at: T.party - 0.1, dur: 6.8, c: [0.05, 0.78, 0.1], h: 2.05, yaw: -0.14 }]);
  const lab = (p: V3, a: number, s: string) => <Tag p={p} view={cam} on={pop(t, a)} size={44} bg="#FBD5D2">{s}</Tag>;
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={2.3} floor={false} bg="#F2DFC8">
        <Room t={t} />
        <BottleW at={[-0.62, 0.05, 0.55]} c="#2F5D3A" tilt={Math.PI / 2} s={1.3} /><Wine at={[0.42, 0.06, 0.75]} s={1.3} k={0} />
        <BrainToy at={[0.0 + 0.05 * sw, 0, 0.35]} yaw={-0.2 + 0.12 * sw} scale={0.95} pose={{ hop: 0.015 * Math.abs(sw), arms: [[-0.36, -0.05, 0.3], [0.1, 0.06, 0.38]], face: { smile: -0.4, worry: 0.7, eyes: 0.6, sweat: t * 0.7 } }}>
          <group position={[-0.16, -0.04, 0.36]} rotation={[0.25, 0, -0.55 + 0.2 * sw]}><Seg a={[0, 0.42, 0]} b={[0, -0.36, 0]} r={0.018} mat={clay("#A87B50")} /><mesh position={[0, -0.42, 0]} material={clay("#E8C77E", { rough: 1 })} castShadow><coneGeometry args={[0.12, 0.2, 14]} /></mesh></group>
        </BrainToy>
        {/* what is left of the party */}
        <group position={[-0.74, 1.0, 0.1]} scale={Math.min(1.05, pop(t, T.infl - 0.05))}><Ball at={[0, 0, 0]} r={0.15 + 0.012 * Math.sin(t * 7)} mat={clay(RED, { emissive: RED, glow: 0.5, rough: 0.4 })} />{Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return <Seg key={i} a={[0.18 * Math.cos(a), 0.18 * Math.sin(a), 0]} b={[0.235 * Math.cos(a), 0.235 * Math.sin(a), 0]} r={0.018} mat={clay("#FF8A6A", { emissive: "#FF6A4A", glow: 0.5 })} />; })}</group>
        <group position={[0, 1.42, -0.2]} scale={1.15 * Math.min(1.05, pop(t, T.sleep - 0.05))}>{[-1, 1].map((q) => <group key={q} position={[q * 0.035, 0, 0]} rotation={[0, 0, q * -0.12]}><Puff name={`ho-moon${q}`} pts={q < 0 ? [[-0.01, 0.17], [-0.12, 0.13], [-0.18, 0], [-0.12, -0.13], [-0.01, -0.17], [-0.05, -0.08], [-0.02, 0.0], [-0.06, 0.08]] : [[0.02, 0.17], [0.0, 0.1], [0.05, 0.02], [0.0, -0.06], [0.04, -0.17], [0.09, -0.15], [0.05, 0], [0.09, 0.15]]} at={[0, 0, -0.04]} depth={0.03} bevel={0.025} smooth={false} mat={clay("#FFE08A", { emissive: "#FFD43B", glow: 0.35 })} /></group>)}</group>
        <Stomach at={[0.72, 0.98, 0.1]} s={0.78 * Math.min(1.05, pop(t, T.stom - 0.05))} t={t} />
      </Studio>
      {lab([-0.68, 1.36, 0.1], T.infl, "բորբոքում")}{lab([0, 1.8, -0.2], T.sleep, "կիսատ քուն")}{lab([0.68, 1.4, 0.1], T.stom, "ստամոքս")}
    </>
  );
};

// ================================================================ water
const DrinkWater: React.FC<ShotP> = ({ t, T }) => {
  const again = t > T.small, a = again ? T.thirst : T.water.start + 0.4, up = smooth((t - a) / 0.5) * (1 - smooth((t - a - (again ? 1.6 : 1.5)) / 0.5)), k = 0.85 - 0.6 * smooth((t - a - 0.4) / 1.1), dry = again ? 0 : smooth((t - T.dry + 0.2) / 0.7), ok = again ? smooth((t - T.quench) / 0.4) : 0, back = again ? smooth((t - T.stays + 0.5) / 0.3) : 0;
  const pose = sit({ lean: 0.02, arms: [{ to: [lerp(-0.26, -0.1, up), lerp(0.86, 1.06, up), lerp(0.36, 0.27, up)], pole: [-1, -0.7, 0] }, { to: [0.2, 0.83, 0.36], pole: [1, -0.5, 0] }], head: { pitch: -0.12 * up, roll: 0.04 * Math.sin(t * 5.5) * (1 - up) }, face: { eyes: up > 0.5 ? 0.15 : 0.6, worry: Math.max(0.6 * (1 - ok), back), smile: back > 0.5 ? -0.8 : ok > 0.5 ? 0.7 : -0.3, blush: 0.5 } });
  const dir: V3 = [0.55, 0.5, 0.6], p = palm(pose, 0, dir, 0.1);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.12, -0.25], h: 1.45, yaw: -0.4, pitch: 0.06 }, { at: (again ? T.small : T.water.start) - 0.1, dur: 5, c: [0, 1.14, -0.25], h: 1.3, yaw: again ? 0.3 : 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, -0.2]} area={2} floor={false} bg="#F2DFC8">
        <Room t={t} /><Chair at={[0, 0, SEATZ]} color="#A87B50" /><Feast />
        <Person at={[0, 0, SEATZ]} look={dry > 0.5 ? { ...HERO, skin: "#EBC3A6" } : HERO} pose={pose} hands={[{ i: 0, dir, up: [-0.7, 0.4, 0.4], pose: "open" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }]} onHead={onTop(<Khum t={t} s={0.95} />)}>
          <group position={[p[0] + 0.02, p[1] - 0.06, p[2] + 0.02]} rotation={[-0.75 * up, 0, 0]}><WaterGlass at={[0, 0, 0]} s={1.25} k={k} /></group>
        </Person>
        {/* the drops the body is said to have lost */}
        {dry > 0.02 ? [0, 1, 2, 3].map((i) => { const u = (t * 0.55 + i * 0.25) % 1; return <Lathe key={i} at={[(i - 1.5) * 0.3, 1.25 + 0.4 * u, -0.1]} name="ho-drop" pts={[[0, -0.05], [0.032, -0.035], [0.036, -0.012], [0.02, 0.028], [0, 0.062]]} scale={[dry * (1 - u), dry * (1 - u), dry * (1 - u)]} mat={clay(WATER, { rough: 0.1, coat: 1, opacity: 0.85 })} />; }) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.dry) * (again ? 0 : 1)} size={56} bg="#BFE4F9">ջրազրկվա՞ծ</Tag>
      <Tag x={300} y={1040} on={again ? pop(t, T.quench) : 0} size={50} bg="#BFE4F9">ծարավը՝ անցավ</Tag>
      <Tag x={770} y={1040} on={again ? pop(t, T.stays - 0.3) : 0} size={50} bg="#FBD5D2">խումհարը՝ ոչ</Tag>
    </>
  );
};
const MEN = Array.from({ length: 13 }, (_, i) => ({ id: i, x: ((i % 7) - 3 + (i >= 7 ? 0.5 : 0)) * 0.42, z: i < 7 ? -0.05 : -0.7, s: 0.95, yaw: 0 }));
const Lantern: React.FC<{ at: V3; t: number }> = ({ at, t }) => <group position={at} rotation={[0, 0, 0.05 * Math.sin(t * 1.6 + at[0])]}><Ball at={[0, 0, 0]} r={[0.13, 0.16, 0.13]} mat={clay("#E8503A", { emissive: "#FF7A3A", glow: 0.7, rough: 0.7 })} />{[-0.155, 0.155].map((y) => <mesh key={y} position={[0, y, 0]} material={clay("#2B2530")}><cylinderGeometry args={[0.06, 0.06, 0.035, 20]} /></mesh>)}<Seg a={[0, 0.17, 0]} b={[0, 0.6, 0]} r={0.006} mat={clay("#2B2530")} shadow={false} /></group>;
const Japan: React.FC<ShotP> = ({ t, T }) => {
  const second = t > T.ev2 - 0.15, flip = 1 - Math.min(1, Math.abs(t - T.ev2 + 0.15) / 0.18), cam = shotAt(t, [{ at: 0, c: [0, 0.98, -0.2], h: 2.75, yaw: -0.22, pitch: 0.16 }, { at: T.japan - 0.1, dur: 5, c: [0, 0.94, -0.2], h: 2.5, yaw: 0.06, pitch: 0.18 }, { at: T.ev1, dur: 4, c: [0, 0.9, -0.1], h: 2.4, yaw: -0.08, pitch: 0.22 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.7, -0.2]} area={2.6} floor={false} bg="#39406E" light={2.2} ambient={0.85} keyColor="#ffe9cf">
        <RBox at={[0, -0.05, 0]} size={[7, 0.1, 4.4]} mat={clay("#C9B07E", { rough: 0.9 })} />
        <RBox at={[0, 1.5, -1.5]} size={[7, 3.4, 0.08]} mat={clay("#E9DCC0", { emissive: "#FFDFA0", glow: 0.12 })} />{[-2, -1, 0, 1, 2].map((i) => <RBox key={i} at={[i * 0.95, 1.5, -1.44]} size={[0.045, 3.2, 0.03]} r={0.008} mat={clay("#6B4630")} />)}{[0.6, 1.4, 2.2].map((y) => <RBox key={y} at={[0, y, -1.44]} size={[6, 0.035, 0.03]} r={0.008} mat={clay("#6B4630")} />)}
        {[-1.25, -0.42, 0.42, 1.25].map((x) => <Lantern key={x} at={[x, 2.0, -0.7]} t={t} />)}
        <Folk people={MEN.map((m) => ({ ...m, y: -0.16 }))} hop={(i) => 0.02 * Math.max(0, Math.sin(t * 3 + i * 1.3))} />
        <RBox at={[0, 0.32, 0.5]} size={[3.1, 0.07, 0.5]} r={0.02} mat={clay("#8A4B32", { rough: 0.4, coat: 0.4 })} />
        {MEN.slice(0, 7).map((m, i) => <group key={i} position={[m.x, 0.355, 0.5]}>
          <Lathe at={[-0.05, 0, 0]} name="ho-tok" pts={[[0, 0], [0.034, 0], [0.043, 0.05], [0.036, 0.1], [0.014, 0.135], [0.024, 0.165], [0.02, 0.165], [0, 0.13]]} mat={gloss("#F4F1EA")} /><Lathe at={[0.045, 0, 0.04]} name="ho-cho" pts={[[0, 0], [0.018, 0], [0.031, 0.034], [0.028, 0.034], [0, 0.008]]} mat={gloss("#F4F1EA")} />
          {second ? <group position={[0.1, 0, -0.06]} scale={pop(t, T.litre - 0.5 + 0.06 * i)}><Lathe at={[0, 0, 0]} name="ho-wb" pts={[[0, 0], [0.042, 0], [0.044, 0.17], [0.03, 0.21], [0.016, 0.225], [0.016, 0.25], [0, 0.25]]} mat={clay(WATER, { opacity: 0.8, rough: 0.06, coat: 1 })} /><mesh position={[0, 0.258, 0]} material={clay("#FFFFFF")}><cylinderGeometry args={[0.019, 0.019, 0.02, 20]} /></mesh></group> : null}
        </group>)}
      </Studio>
      <div style={{ position: "absolute", inset: 0, background: "#1E2448", opacity: 0.9 * clamp01(flip) }} />
      <Tag x={540} y={236} on={pop(t, T.men - 0.05) * (1 - ramp(t, T.ev1 - 0.15, 0.2))} size={58}>13 տղամարդ, 2 երեկո</Tag>
      <Tag x={540} y={236} on={pop(t, T.ev1) * (second ? 0 : 1)} size={56} bg="#FFE0A8">սակե՝ առանց ջրի</Tag>
      <Tag x={540} y={236} on={second ? pop(t, T.ev2) : 0} size={56} bg="#BFE4F9">սակե + մոտ 1 լիտր ջուր</Tag>
    </>
  );
};
const Same: React.FC<ShotP> = ({ t, T }) => {
  const eq = pop(t, T.nodiff), cam = shotAt(t, [{ at: 0, c: [0, 1.28, 0], h: 2.1, yaw: -0.16, pitch: 0.06 }, { at: T.result - 0.2, dur: 5, c: [0, 1.3, 0], h: 1.95, yaw: 0.12 }]);
  const man = (x: number, look: ToyLook, o: number) => <Person at={[x, 0, 0]} yaw={x > 0 ? -0.15 : 0.15} look={look} pose={{ arms: [{ to: [-0.235, 1.5, 0.08], pole: [-1, -0.4, 0.3] }, { to: [0.235, 1.5, 0.08], pole: [1, -0.4, 0.3] }], head: { roll: 0.05 * Math.sin(t * 5.5 + o) }, face: { eyes: 0.35, worry: 1, smile: -0.9, blush: 0.5 } }} hands={[{ i: 0, dir: [0.25, 1, -0.1], up: [-1, 0.1, 0.2], pose: "flat" }, { i: 1, dir: [-0.25, 1, -0.1], up: [1, 0.1, 0.2], pose: "flat" }]} onHead={onTop(<Khum t={t + o} s={1.05} />)} />;
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={1.9}>
        {man(-0.52, { top: "#6C7A9C", hair: "#2C2430", style: "short", logo: false }, 0)}{man(0.52, { top: "#6C7A9C", hair: "#2C2430", style: "short", logo: false }, 0.4)}
        {[-1, 1].map((q) => <group key={q}><RBox at={[q * 0.52, 0.05, 0.32]} size={[0.6, 0.1, 0.3]} r={0.03} mat={clay("#E9D8C2")} /></group>)}
        <WaterGlass at={[0.52, 0.1, 0.34]} s={2.0} /><group position={[-0.52, 0.1, 0.34]}><WaterGlass at={[0, 0, 0]} s={2.0} k={0} /></group>
      </Studio>
      <Tag x={300} y={1050} on={pop(t, T.result - 0.1)} size={46} bg="#FFE0A8">առանց ջրի</Tag><Tag x={780} y={1050} on={pop(t, T.result + 0.1)} size={46} bg="#BFE4F9">ջրով</Tag>
      <Tag x={540} y={640} on={eq} size={90} bg="#FFD43B">=</Tag>
      <Tag x={540} y={236} on={pop(t, T.nodiff + 0.1)} size={54}>տարբերություն չգտան</Tag>
      <Tag x={540} y={320} on={pop(t, T.small)} size={40} bg="#FFF7EE">փոքր փորձ՝ 13 հոգի</Tag>
    </>
  );
};

// ================================================================ beer
const BeerShot: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.one - 0.2) / 0.5) * (1 - smooth((t - T.light - 0.2) / 0.5)), k = 1 - 0.55 * smooth((t - T.one - 0.6) / 1.0), nap = smooth((t - T.light + 0.3) / 0.5) * (1 - smooth((t - T.notLong - 0.1) / 0.35)), big = smooth((t - T.longer + 1.6) / 1.7);
  const pose = sit({ lean: 0.03, arms: [{ to: [lerp(-0.26, -0.115, up), lerp(0.87, 1.04, up), lerp(0.36, 0.28, up)], pole: [-1, -0.7, 0] }, { to: [0.2, 0.83, 0.36], pole: [1, -0.5, 0] }], hip: -0.335 - 0.03 * big, head: { pitch: -0.1 * up + 0.12 * big, roll: 0.05 * Math.sin(t * 5.5) * (1 - nap) }, face: { eyes: nap > 0.5 ? 0.8 : big > 0.3 ? 0.2 : 0.5, worry: lerp(0.8, 0.1, nap), smile: nap > 0.5 ? 0.5 : -0.8, blush: 0.8 } });
  const dir: V3 = [0.55, 0.45, 0.6], p = palm(pose, 0, dir, 0.1);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.1, -0.25], h: 1.5, yaw: 0.36, pitch: 0.06 }, { at: T.beer.start, dur: 5, c: [0, 1.16, -0.25], h: 1.36, yaw: -0.1 }, { at: T.longer - 1.7, dur: 1.8, c: [0, 1.36, -0.25], h: 1.9, yaw: 0.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, -0.2]} area={2.1} floor={false} bg="#F2DFC8">
        <Room t={t} /><Chair at={[0, 0, SEATZ]} color="#A87B50" /><Feast />
        <Person at={[0, 0, SEATZ]} look={HERO} pose={pose} hands={[{ i: 0, dir, up: [-0.7, 0.4, 0.4], pose: "open" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }]} onHead={onTop(<Khum t={t} s={lerp(0.95, 2.1, big)} asleep={nap} />)}>
          <group position={[p[0] + 0.03, p[1] - 0.07, p[2] + 0.03]} rotation={[-0.6 * up, 0, 0]}><Beer at={[0, 0, 0]} s={1.05} k={k} t={t} /></group>
        </Person>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.light) * (1 - ramp(t, T.notLong + 0.1, 0.2))} size={56} bg="#B9E8C6">մի քիչ թեթև</Tag>
      <Tag x={540} y={236} on={pop(t, T.longer - 0.3)} size={56} bg="#FBD5D2">խումհարը ձգվում է</Tag>
    </>
  );
};

// ================================================================ pills
const JC = ["#E4738F", "#5B8DEF", "#7FA36B", "#F2C230", "#8A78A8", "#58B7A8", "#C9765A"];
const Jar: React.FC<{ at: V3; i: number; s: number }> = ({ at, i, s }) => s <= 0.02 ? null : (
  <group position={at} scale={s}>
    {i % 3 === 0 ? <><Lathe at={[0, 0, 0]} name="ho-jar" pts={[[0, 0], [0.075, 0], [0.08, 0.01], [0.08, 0.15], [0.06, 0.165], [0, 0.165]]} mat={gloss(JC[i % 7])} /><mesh position={[0, 0.19, 0]} material={clay("#FFFFFF")} castShadow><cylinderGeometry args={[0.064, 0.064, 0.045, 28]} /></mesh></>
      : i % 3 === 1 ? <RBox at={[0, 0.095, 0]} size={[0.15, 0.19, 0.09]} r={0.012} mat={clay(JC[i % 7])} /> : <><Lathe at={[0, 0, 0]} name="ho-fl" pts={[[0, 0], [0.065, 0], [0.068, 0.012], [0.045, 0.1], [0.022, 0.13], [0.022, 0.19], [0, 0.19]]} mat={gloss(JC[i % 7])} /><Ball at={[0, 0.205, 0]} r={0.026} mat={clay("#A87B50")} /></>}
    <RBox at={[0, 0.085, i % 3 === 1 ? 0.047 : 0.078]} size={[0.085, 0.06, 0.006]} r={0.002} mat={clay("#FFFFFF")} shadow={false} />
  </group>
);
const Shelf: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.0, yaw: -0.3, pitch: 0.06 }, { at: T.pills.start, dur: 6.5, c: [0, 1.0, 0], h: 2.05, yaw: 0.1 }, { at: T.quality - 0.6, dur: 1.4, c: [0.02, 1.0, 0], h: 2.15, yaw: -0.06 }]);
  const n = Math.round(386 * smooth((t - T.n386 + 0.5) / 1.1)), mag = during(t, T.magic - 0.1, T.n21 - 0.2, 0.3);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2} floor={false} bg="#A9C8BA" ambient={0.72} shade={0.85} keyDir={[2.6, 4.6, 6]}>
        <RBox at={[0, -0.05, 0]} size={[6, 0.1, 4]} mat={clay("#C9A87E")} /><RBox at={[0, 1.6, -0.5]} size={[6, 4, 0.1]} mat={clay("#A9C8BA", { rough: 0.95 })} />
        {[0.42, 0.86, 1.3].map((y) => <RBox key={y} at={[0, y - 0.02, -0.2]} size={[1.84, 0.045, 0.34]} r={0.012} mat={clay("#FFFFFF")} />)}{[-0.93, 0.93].map((x) => <RBox key={x} at={[x, 0.9, -0.2]} size={[0.05, 1.5, 0.36]} r={0.014} mat={clay("#FFFFFF")} />)}
        {/* 21 trials, 21 different remedies, each on the shelf once */}
        {Array.from({ length: 21 }, (_, i) => <Jar key={i} i={i} at={[((i % 7) - 3) * 0.25, 1.3 - Math.floor(i / 7) * 0.44 + 0.003, -0.17]} s={(i < 3 ? 1 : pop(t, T.n21 - 0.3 + 0.045 * i)) * (1 + 0.12 * Math.sin(Math.PI * clamp01((t - T.twice + 0.4 - 0.05 * i) / 0.35)))} />)}
        {mag > 0.02 ? <group position={[0.15, 0.52, 0.5]} scale={mag}><Lathe at={[0, 0, 0]} name="ho-pow" pts={[[0, 0], [0.16, 0], [0.12, 0.07], [0.05, 0.14], [0, 0.17]]} mat={clay("#FFFFFF", { rough: 1 })} /><Swarm shadow={false} pts={Array.from({ length: 18 }, (_, i) => { const u = (t * 0.6 + i / 18) % 1; return { p: [0.32 * Math.sin(i * 2.4) * (0.4 + u), 0.1 + 0.5 * u, 0.2 * Math.cos(i * 2.4)] as V3, r: 0.018 * Math.sin(Math.PI * u) }; })} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.9 })} /></group> : null}
        <BrainToy at={[0.95, 0, 0.55]} scale={0.6} yaw={-0.6} pose={{ arms: [[-0.52, 0.15 + 0.03 * Math.sin(t * 4), 0.15], [0.3, -0.02, 0.32]], face: { smile: t > T.quality ? -0.4 : 0.4, look: [-0.8, 0.6], brow: 0.5, worry: t > T.quality ? 0.5 : 0 } }}><group position={[0, 0.03, 0.1]} scale={1.35}><Glasses /></group></BrainToy>
      </Studio>
      <Tag x={265} y={236} on={pop(t, T.n21 - 0.05) * (1 - ramp(t, T.twice - 0.3, 0.2))} size={54}>21 փորձ</Tag><Tag x={715} y={236} on={pop(t, T.n386 - 0.4) * (1 - ramp(t, T.twice - 0.3, 0.2))} size={54}>{n} մասնակից</Tag>
      <Tag x={540} y={236} on={pop(t, T.twice - 0.05) * (1 - ramp(t, T.quality - 0.2, 0.2))} size={52}>ամեն մեկը՝ 1 անգամ</Tag>
      {t > T.quality ? <Stamp x={540} y={236} on={pop(t, T.low - 0.35)} color="#C2283C" size={56} rot={-4}>որակը՝ շատ ցածր</Stamp> : null}
    </>
  );
};
const Liver: React.FC<ShotP> = ({ t, T }) => {
  const p1 = pop(t, T.para - 0.1), p2 = pop(t, T.alc - 0.1), hit = smooth((t - T.liver + 0.55) / 0.4), cam = shotAt(t, [{ at: 0, c: [0, 0.92, 0], h: 1.8, yaw: -0.2, pitch: 0.06 }, { at: T.warn - 0.2, dur: 4, c: [0, 0.92, 0], h: 1.65, yaw: 0.1 }]), sh = 0.02 * Math.sin(t * 34) * hit;
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={1.7}>
        <group position={[lerp(-0.62, -0.2, hit), 1.2 - 0.35 * hit, 0.12]} rotation={[0, 0.3, 0.5 + 0.2 * Math.sin(t * 3)]} scale={p1 * (1 - 0.9 * hit)}><Seg a={[-0.1, 0, 0]} b={[0.0, 0, 0]} r={0.075} mat={gloss("#FFFFFF")} /><Seg a={[0.0, 0, 0]} b={[0.1, 0, 0]} r={0.0755} mat={gloss("#5B8DEF")} /></group>
        <group position={[lerp(0.62, 0.2, hit), 1.05 - 0.3 * hit, 0.12]} rotation={[0, 0, -0.12]} scale={p2 * (1 - 0.9 * hit)}><Wine at={[0, 0, 0]} s={2.0} c={AMBER} /></group>
        <group position={[sh, 0.62, 0]}>
          <Puff name="ho-liv" pts={[[-0.52, 0.1], [-0.4, 0.27], [-0.1, 0.3], [0.2, 0.22], [0.48, 0.12], [0.55, 0.05], [0.34, -0.04], [0.1, -0.12], [-0.16, -0.27], [-0.4, -0.28], [-0.54, -0.1]]} at={[0, 0, -0.14]} depth={0.08} bevel={0.1} mat={clay(hit > 0.5 ? "#8A3440" : "#A8463E", { rough: 0.4, coat: 0.4, emissive: RED, glow: Math.round(hit * 4) / 10 })} />
          {[-1, 1].map((q) => <group key={q}><Ball at={[-0.13 + q * 0.1, 0.07, 0.145]} r={[0.03, hit > 0.5 ? 0.008 : 0.042, 0.014]} mat={gloss("#2B2530")} shadow={false} /><Seg a={[-0.13 + q * 0.05, 0.15 + 0.03 * hit, 0.145]} b={[-0.13 + q * 0.15, 0.15 - 0.012 * hit, 0.14]} r={0.011} mat={gloss("#2B2530")} shadow={false} /></group>)}
          <Tube name={`ho-lm${hit > 0.5 ? 1 : 0}`} pts={hit > 0.5 ? [[-0.2, -0.08, 0.145], [-0.13, -0.035, 0.15], [-0.06, -0.08, 0.145]] : [[-0.19, -0.03, 0.145], [-0.13, -0.05, 0.15], [-0.07, -0.03, 0.145]]} r={0.012} mat={gloss("#2B2530")} shadow={false} />
        </group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.para)} size={48} bg="#FBD5D2" line="#D7263D">պարացետամոլ + ալկոհոլ</Tag>
      <Tag x={540} y={1050} on={pop(t, T.liver - 0.1)} size={52}>լյարդ</Tag>
    </>
  );
};

// ================================================================ khash
const KhashHero: React.FC<ShotP> = ({ t, T }) => {
  const s = pop(t, T.khash.start + 0.1), sr = smooth((t - T.search + 0.2) / 0.5), so = t > T.so - 0.2, cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0.05], h: 1.0, yaw: -0.35, pitch: 0.26 }, { at: T.khash.start, dur: 2.2, c: [0, 0.98, 0.05], h: 0.86, yaw: 0.05, pitch: 0.24 }, { at: T.search - 0.25, dur: 0.9, c: [0.0, 1.1, 0.0], h: 1.5, yaw: 0.16, pitch: 0.1 }, { at: T.so - 0.2, dur: 4, c: [0, 1.08, 0], h: 1.42, yaw: -0.1 }]);
  const look = Math.sin(t * 2.6);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={1.9} floor={false} bg="#F2DFC8">
        <Room t={t} /><Feast full={false} />
        <KhashBowl at={[0, TY, 0.12]} s={1.55 * Math.min(1.04, s)} t={t} />
        {/* what belongs to it: lavash, garlic, radish, greens */}
        <RBox at={[-0.46, TY + 0.02, 0.18]} size={[0.3, 0.03, 0.22]} r={0.014} rot={[0, 0.3, 0]} mat={clay("#F0DDB8", { rough: 0.95 })} /><RBox at={[-0.43, TY + 0.05, 0.15]} size={[0.26, 0.026, 0.2]} r={0.012} rot={[0, -0.1, 0.03]} mat={clay("#E8D0A4", { rough: 0.95 })} />
        {[0, 1, 2].map((i) => <Ball key={i} at={[0.42 + 0.075 * i, TY + 0.03, 0.22 - 0.05 * (i % 2)]} r={[0.034, 0.036, 0.034]} mat={i < 2 ? clay("#FFF8EE") : gloss("#D7264F")} />)}{Array.from({ length: 7 }, (_, i) => <Seg key={i} a={[0.42, TY + 0.012, 0.02]} b={[0.56 + 0.02 * (i % 3), TY + 0.03 + 0.012 * (i % 2), -0.1 + 0.035 * i]} r={0.006} r2={0.018} mat={clay("#5FA04A")} />)}
        {sr > 0.02 ? <group>
          {/* journals searched one after another */}
          {Array.from({ length: 6 }, (_, i) => <RBox key={i} at={[-0.72, TY + 0.02 + 0.04 * i, -0.18]} size={[0.3, 0.035, 0.22]} r={0.006} rot={[0, 0.2 * Math.sin(i * 3), 0]} mat={clay(JC[i], { rough: 0.7 })} />)}
          <BrainToy at={[0.66, TY - 0.0, -0.16]} scale={0.62 * sr} yaw={-0.35} pose={{ arms: [[-0.5 + 0.1 * look, 0.06, 0.32], [0.45, so ? 0.3 : -0.05, 0.15]], face: { smile: t > T.found ? -0.3 : 0.2, look: [-0.8 + 0.3 * look, -0.4], brow: so ? 0.9 : 0.4 } }}><group position={[0, 0.03, 0.1]} scale={1.35}><Glasses /></group>
            <group position={[-0.5 + 0.1 * look, 0.06, 0.36]}><mesh material={metal("#D2A64C")}><torusGeometry args={[0.11, 0.014, 12, 40]} /></mesh><Ball at={[0, 0, 0]} r={[0.105, 0.105, 0.012]} mat={clay("#DDF1FA", { opacity: 0.45, rough: 0.04, coat: 1 })} shadow={false} /><Seg a={[0.08, -0.08, 0]} b={[0.19, -0.19, 0]} r={0.016} mat={clay("#A87B50")} /></group></BrainToy></group> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.khashW) * (1 - ramp(t, T.search - 0.1, 0.2))} size={84} bg="#FFD43B">խաշ</Tag>
      <Tag x={540} y={236} on={pop(t, T.found - 0.1) * (1 - ramp(t, T.so - 0.1, 0.2))} size={60}>գտանք 0 փորձ</Tag>
      <Tag x={300} y={236} on={pop(t, T.helps - 0.1)} size={50} bg="#B9E8C6">օգնո՞ւմ է</Tag><Tag x={770} y={236} on={pop(t, T.helpsNot - 0.1)} size={50} bg="#FBD5D2">չի՞ օգնում</Tag>
    </>
  );
};
const TrialK: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.volunteers + 0.15) / 0.4), cam = shotAt(t, [{ at: 0, c: [0, 0.98, -0.1], h: 2.5, yaw: -0.2, pitch: 0.12 }, { at: T.imagine - 0.2, dur: 4.6, c: [0, 1.0, -0.1], h: 2.3, yaw: 0.12, pitch: 0.14 }, { at: T.fake - 0.2, dur: 0.8, c: [0.42, 1.0, 0], h: 1.75, yaw: -0.1, pitch: 0.18 }, { at: T.volunteers - 0.4, dur: 0.6, c: [0, 1.06, -0.1], h: 2.35, yaw: 0.0, pitch: 0.1 }]);
  const X = [-0.88, -0.38, 0.38, 0.88];
  return (
    <>
      <Studio view={cam} at={[0, 0.8, -0.1]} area={2.3} floor={false} bg="#E8F0EE">
        <RBox at={[0, -0.05, 0]} size={[6, 0.1, 4]} mat={clay("#CFDAD6")} /><RBox at={[0, 1.8, -1.4]} size={[7, 4, 0.1]} mat={clay("#DDE8E4")} />
        {[-0.63, 0.63].map((x) => <group key={x} position={[x, 0, 0]}><Feast full={false} w={1.14} /></group>)}
        {X.map((x, i) => { const sad = i > 1, look = i === 1 ? HERO : FRIENDS[i], hand = up * (sad ? 0 : 1); return (
          <group key={i}><Chair at={[x, 0, SEATZ]} color="#5B8DEF" />
            <Person at={[x, 0, SEATZ]} look={look} pose={sit({ arms: [{ to: [-0.17, 0.82, 0.34], pole: [-1, -0.4, -0.2] }, hand > 0.02 ? { to: [lerp(0.17, 0.3, hand), lerp(0.82, 1.42 + 0.03 * Math.sin(t * 9 + i), hand), lerp(0.34, 0.05, hand)], pole: [1, -0.4, 0] } : { to: [0.17, 0.82, 0.34], pole: [1, -0.4, -0.2] }], head: { yaw: sad && up > 0.3 ? -0.5 : 0, pitch: 0.12 }, face: sad ? { smile: t > T.fake ? -0.9 : 0.1, worry: t > T.fake ? 0.9 : 0, look: [up > 0.3 ? -0.8 : 0, -0.6], brow: 0.3 } : { smile: 1, look: [0, -0.5], open: up * 0.4, blush: 0.6 } })}
              hands={[null, hand > 0.4 ? { i: 1, dir: [0.1, 1, 0.05], up: [0, 0.1, -1], pose: "open" } : null]} onHead={onTop(<Khum t={t + i} s={0.72} drum={0.8} />)} /></group>
        ); })}
        {X.map((x, i) => <KhashBowl key={i} at={[x, TY, 0.08]} s={1.05 * pop(t, (i < 2 ? T.half1 : T.fake) - 0.15 + 0.1 * (i % 2))} t={t + i} fake={i > 1} steam={0.3} />)}
      </Studio>
      <Tag x={300} y={236} on={pop(t, T.half1 + 0.5)} size={54} bg="#FFD43B">խաշ</Tag><Tag x={770} y={236} on={pop(t, T.fake - 0.05)} size={54} bg="#E4DED4">կեղծ խաշ</Tag>
      <Tag x={540} y={1050} on={pop(t, T.volunteers)} size={58}>կամավորներ կա՞ն</Tag>
    </>
  );
};

// ================================================================ time
const TimeShot: React.FC<ShotP> = ({ t, T }) => {
  const u = smooth((t - T.timeW - 0.2) / (T.passes - T.timeW + 0.4)), s = lerp(1.0, 0.0, smooth(u * 1.02)), good = u > 0.8, cam = shotAt(t, [{ at: 0, c: [0.1, 1.15, -0.3], h: 1.75, yaw: -0.2, pitch: 0.06 }, { at: T.time.start, dur: 6.5, c: [0.12, 1.2, -0.3], h: 1.62, yaw: 0.12 }]);
  const dark = Math.max(0, Math.sin(Math.PI * clamp01((u - 0.2) / 0.55)));
  return (
    <>
      <Studio view={cam} at={[0, 1, -0.3]} area={2} floor={false} bg="#F2DFC8" light={2.6 - 1.1 * dark} ambient={1 - 0.35 * dark}>
        <Room t={t} night={dark > 0.6} tidy={good} /><Chair at={[0, 0, SEATZ]} color="#A87B50" /><Feast full={!good} />
        <Person at={[0, 0, SEATZ]} look={HERO} pose={good ? sit({ arms: [{ to: [-0.2, 0.83, 0.34], pole: [-1, -0.5, 0] }, { to: [0.33, 1.38, 0.1], pole: [1, -0.4, 0] }], face: { smile: 1, open: 0.2, blush: 0.6 } }) : ache(t, 1 - u)} hands={good ? [{ i: 0, dir: [0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }, { i: 1, dir: [0.1, 1, 0], up: [0.2, 0, -1], pose: "open" }] : HEADHANDS} onHead={onTop(<Khum t={t} s={s} sad={u > 0.45 ? 1 : 0} drum={1 - u} />)} />
        <Clock at={[-0.28, 1.95, -1.6]} r={0.3} min={(u * 1440) % 720 / 12} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.timeW - 0.05) * (1 - ramp(t, T.day - 0.3, 0.2))} size={76} bg="#FFD43B">ժամանակը</Tag>
      <Tag x={540} y={236} on={pop(t, T.day - 0.1)} size={56}>{t > T.more - 0.2 ? "մեկ օր, երբեմն՝ ավելի" : "մեկ օր"}</Tag>
    </>
  );
};
const crowd = (o: number) => Array.from({ length: 45 }, (_, i) => ({ id: i + o * 45, x: (o ? 0.78 : -0.78) + ((i % 9) - 4) * 0.155, z: -Math.floor(i / 9) * 0.26, s: 0.42, yaw: 0 }));
const Order: React.FC<ShotP> = ({ t, T }) => {
  const n = pop(t, T.n90 - 0.1), first = pop(t, T.order - 0.12), am = smooth((t - T.amount + 0.4) / 0.6), g = Math.floor(clamp01((t - T.amount) / 1.3) * 6), cam = shotAt(t, [{ at: 0, c: [0, 0.34, 0.2], h: 2.15, yaw: -0.2, pitch: 0.14 }, { at: T.order - 0.2, dur: 2.6, c: [0, 0.36, 0.2], h: 2.0, yaw: 0.0, pitch: 0.14 }, { at: T.n90 - 0.5, dur: 1.2, c: [0, 0.6, -0.2], h: 2.2, yaw: 0.1, pitch: 0.2 }]);
  if (am > 0.5) {
    const c2 = shotAt(t, [{ at: 0, c: [0.02, 0.72, 0], h: 1.95, yaw: 0.2, pitch: 0.08 }, { at: T.amount, dur: 2, c: [0.02, 0.74, 0], h: 1.8, yaw: -0.06 }]);
    return (
      <>
        <Studio view={c2} at={[0, 0.8, 0]} area={1.9}>
          <RBox at={[-0.38, 0.2, 0]} size={[1.05, 0.4, 0.5]} r={0.03} mat={clay("#E9D8C2")} />
          {Array.from({ length: 6 }, (_, i) => <Wine key={i} at={[-0.74 + (i % 3) * 0.31 + (i > 2 ? 0.12 : 0), 0.4, i > 2 ? -0.12 : 0.12]} s={2.5 * pop(t, T.amount - 0.05 + 0.2 * i)} c={AMBER} />)}
          <Khum t={t} s={0.6 + 0.35 * Math.min(6, g + 0.5)} at={[0.56, 0, 0]} yaw={-0.25} />
        </Studio>
        <Tag x={540} y={236} on={pop(t, T.qty - 0.1)} size={70} bg="#FFD43B">կարևորը քանակն է</Tag>
      </>
    );
  }
  const pair = (x: number, swap: boolean) => <group position={[x, 0, 0.5]}>{[0, 1].map((k) => { const beer = (k === 0) !== swap; return <group key={k} position={[-0.26 + 0.5 * k, 0, 0]} scale={first * (k ? pop(t, T.order + 0.45) : 1) * (1 + 0.16 * Math.sin(Math.PI * clamp01((t - T.first - 0.75 * k) / 0.5)))}>{beer ? <Beer at={[0, 0, 0]} s={1.7} t={t} /> : <Wine at={[0, 0, 0]} s={1.9} />}</group>; })}<Seg a={[-0.08, 0.14, 0]} b={[0.05 * first, 0.14, 0]} r={0.014} mat={clay("#2E2933")} /><mesh position={[0.075, 0.14, 0]} rotation={[0, 0, -Math.PI / 2]} material={clay("#2E2933")} scale={first}><coneGeometry args={[0.036, 0.07, 20]} /></mesh></group>;
  return (
    <>
      <Studio view={cam} at={[0, 0.5, -0.2]} area={2.2}>
        <group scale={[n, n, n]}><Folk people={[...crowd(0), ...crowd(1)]} hop={(i) => 0.012 * Math.max(0, Math.sin(t * 4 + i))} /></group>
        {pair(-0.78, false)}{pair(0.78, true)}
        <Khum t={t} s={0.95 * pop(t, T.noLink - 0.1)} at={[-0.78, 0.86, -0.4]} /><Khum t={t + 0.3} s={0.95 * pop(t, T.noLink)} at={[0.78, 0.86, -0.4]} />
      </Studio>
      <Tag x={540} y={236} on={n * (1 - ramp(t, T.noLink - 0.1, 0.2))} size={58}>90 մասնակից</Tag>
      <Tag x={540} y={236} on={pop(t, T.noLink)} size={44}>հերթականությունը կապ չունի</Tag>
      <Tag x={540} y={560} on={pop(t, T.noLink + 0.2)} size={80} bg="#FFD43B">=</Tag>
    </>
  );
};

// ================================================================ closing
const Eat: React.FC<ShotP> = ({ t, T }) => {
  const c = 0.5 - 0.5 * Math.cos((t - T.close.start) * 3), cam = shotAt(t, [{ at: 0, c: [0, 1.04, -0.15], h: 1.95, yaw: 0.26, pitch: 0.12 }, { at: T.close.start, dur: 4.4, c: [0, 1.06, -0.15], h: 1.7, yaw: -0.06 }]);
  const eat = (i: number, x: number, look: ToyLook) => { const k = 0.5 - 0.5 * Math.cos((t - T.close.start) * 3 + i * 1.4), pose = sit({ lean: 0.1, arms: [{ to: [lerp(-0.12, -0.07, k), lerp(0.88, 1.1, k), lerp(0.4, 0.27, k)], pole: [-1, -0.6, 0] }, { to: [0.2, 0.83, 0.36], pole: [1, -0.5, 0] }], head: { pitch: 0.1 - 0.05 * k }, face: { smile: 1, open: k > 0.8 ? 0.4 : 0, eyes: k > 0.7 ? 0.2 : 1, look: [0, -0.5], blush: 0.7 } }), d: V3 = [0.5, 0.1, 0.5], q = palm(pose, 0, d, 0.09); return (
    <group key={i}><Chair at={[x, 0, SEATZ]} color="#A87B50" /><Person at={[x, 0, SEATZ]} look={look} pose={pose} hands={[{ i: 0, dir: d, up: [-0.5, 0.8, 0.2], pose: "open" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }]}><group position={q} rotation={[0, 0.6, 0.15]}><Seg a={[-0.06, 0, 0]} b={[0.09, 0.0, 0]} r={0.006} mat={metal()} /><Ball at={[0.11, 0, 0]} r={[0.032, 0.011, 0.022]} mat={metal()} /></group></Person></group>); };
  return (
    <>
      <Studio view={cam} at={[0, 0.9, -0.1]} area={2.2} floor={false} bg="#F2DFC8">
        <Room t={t} tidy /><Feast full={false} />
        {eat(0, 0, HERO)}{eat(1, -0.68, FRIENDS[0])}{eat(2, 0.68, FRIENDS[1])}
        {[0, -0.68, 0.68].map((x) => <KhashBowl key={x} at={[x, TY, 0.1]} s={1.05} t={t + x} steam={0.28} />)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.tasty - 0.05) * (0.98 + 0.04 * c)} size={74} bg="#FFD43B">համեղ է</Tag>
    </>
  );
};
const LastNight: React.FC<ShotP> = ({ t, T }) => {
  const no = smooth((t - T.less + 0.35) / 0.5), pour = 1 - no, cam = shotAt(t, [{ at: 0, c: [0.2, 1.2, -0.2], h: 2.0, yaw: -0.24, pitch: 0.12 }, { at: T.only - 0.2, dur: 4.5, c: [0.22, 1.27, -0.2], h: 1.86, yaw: 0.04 }]);
  const pose = sit({ arms: [{ to: [-0.2, 0.83, 0.36], pole: [-1, -0.5, 0] }, { to: [lerp(0.24, 0.3, no), lerp(0.84, 1.03, no), lerp(0.3, 0.4, no)], pole: [1, -0.5, 0] }], head: { yaw: 0.35 * no, roll: 0.05 * Math.sin(t * 2) }, face: { smile: 1, eyes: no > 0.5 ? 0.15 : 1, look: [0.6 * pour, -0.2], blush: 0.8 } });
  return (
    <Studio view={cam} at={[0, 1, -0.1]} area={2.1} floor={false} bg="#5E5784" light={2.1} ambient={0.8} keyColor="#ffe3bd">
      <Room t={t} night /><Feast />
      <Chair at={[0, 0, SEATZ]} color="#A87B50" />
      <Person at={[0, 0, SEATZ]} look={HERO} pose={pose} hands={[{ i: 0, dir: [0.3, -0.1, 1], up: [0, 1, 0.1], pose: "flat" }, { i: 1, dir: no > 0.3 ? [0.25, -0.12, 0.6] : [-0.3, -0.1, 1], up: [0, 1, 0], pose: "flat" }]} onHead={<group position={[0, 0.24, 0]} rotation={[0, 0, -0.12]}><mesh material={clay("#8A78A8")} castShadow position={[0, 0.12, 0]}><coneGeometry args={[0.11, 0.26, 28]} /></mesh><Ball at={[0, 0.26, 0]} r={0.03} mat={clay("#FFD43B")} /></group>} />
      <Wine at={[0.36, TY, -0.06]} s={1.5} c={AMBER} k={0} />
      {/* the friend's bottle, turned away */}
      <Person at={[0.84, 0, -0.46]} yaw={-0.78} look={FRIENDS[2]} pose={{ lean: 0.16, arms: [{ to: [0.02, lerp(1.18, 1.12, no), lerp(0.46, 0.34, no)], pole: [-1, -0.5, 0] }, { swing: 0.1, bend: 0.3 }], face: { smile: no > 0.5 ? 0.6 : 1, brow: no > 0.5 ? 0.8 : 0.1, look: [-0.3, -0.5] } }} hands={[{ i: 0, dir: [0.35, 0.1, 1], up: [-0.6, 0.7, 0], pose: "open" }]}><group position={[0.05, lerp(1.2, 1.1, no), lerp(0.56, 0.44, no)]} rotation={[lerp(1.95, 0.1, no), 0, 0]}><BottleW at={[0, -0.14, 0]} c="#2F5D3A" s={1.0} /></group></Person>
      <Khum t={t} s={0.6 * (1 - smooth((t - T.less - 0.1) / 0.6))} at={[-0.52, TY, 0.2]} yaw={0.4} sad={no} drum={1 - no} />
    </Studio>
  );
};

const HOOK = "Խումհար՝|ի՞նչն է օգնում", CLOSE = "Միակ հուսալի դեղը՝|մի բաժակ պակաս";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.zero.start - 0.05, Curves], [T.party - 0.15, Cleaning], [T.water.start - 0.05, DrinkWater], [T.japan - 0.15, Japan], [T.result - 0.2, Same], [T.thirst - 0.2, DrinkWater], [T.beer.start - 0.05, BeerShot], [T.pills.start - 0.05, Shelf], [T.warn - 0.35, Liver], [T.khash.start - 0.05, KhashHero], [T.imagine - 0.2, TrialK],
    [T.time.start - 0.05, TimeShot], [T.order - 0.2, Order], [T.close.start - 0.08, Eat], [T.only - 0.35, LastNight], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const veil = (o: number) => o > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 500, background: "linear-gradient(180deg, #FFF7EE 0px, #FFF7EEEE 300px, #FFF7EE00 500px)", opacity: o }} /> : null;
  const h0 = 1 - ramp(t, T.water0 - 0.5, 0.35), h1 = ramp(t, T.eve - 0.3, 0.4) * (1 - ramp(t, end, 0.25)), h2 = ramp(t, end + 0.3, 0.4);
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {veil(t < T.zero.start ? h0 : t > end ? h2 : h1)}
      {t < T.water0 ? <Title text={HOOK} on={h0} size={80} /> : null}
      {t > T.eve - 0.3 ? <Title text={CLOSE} on={h1} size={72} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={h2} size={80} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.water0, name: "pluck1" }, { t: T.beer0, name: "pluck2" }, { t: T.khash0, name: "pluck3" }, { t: T.proven, name: "thud" }, { t: T.gone - 0.3, name: "pop" }, { t: T.ev2 - 0.1, name: "swish" }, { t: T.nodiff, name: "ding" }, { t: T.longer - 0.6, name: "whoosh" },
    { t: T.low - 0.3, name: "thud" }, { t: T.liver - 0.2, name: "thud" }, { t: T.khashW, name: "chime" }, { t: T.volunteers, name: "pop" }, { t: T.passes, name: "ding" }, { t: T.qty, name: "tick" }, { t: T.less, name: "chime" },
  ];
};
export const HANGOVER: StudioDef = { id: "Hangover3D", short: "hangover", raw: RAW, Scene, cues, ownTitle: ["hook", "zero", "water", "beer", "pills", "khash", "time", "closing"] };
