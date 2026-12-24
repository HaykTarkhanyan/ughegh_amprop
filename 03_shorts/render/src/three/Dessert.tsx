// dessert_room: why there is always room for dessert (03_shorts/dessert_room: script, FACTS.md). 3D studio (DECISIONS #77); replaces the Manim v1.
//   hook        a feast, a guest who cannot move, one more skewer refused; grandmother brings a glowing gata and a hatch opens in the belly
//   stomach     the belly cut open: khorovats comes down, the stomach swells, the nerve tells the brain; a very long ladder, and this was its lowest rung
//   hormones    one rung up: ghrelin jumps out of an empty stomach ("eat"), leptin out of the fat cells ("there are stores"); the brain is the judge
//   experiment  Oxford, 1981: eight foods, a heart-shaped balloon over each (how tempting it is); one is eaten, its balloon sinks far more than the rest
//   specific    khorovats against gata; then the savoury foods against the sweet ones
//   variety     48 people, four courses: four different ones against four times the same; Burnett's guess; the wedding table
//   sugar       mice: one group of nerve cells, two paths (stop eating / want sugar); the second path is clamped
//   doubt       in people? not known; the scanner; what is tested in people are the balloons
//   pointer     lunch time, comfort food, the long video;  takeaway: dessert's place is in the stomach, the appetite is in the head
// Colours: blue = "full" (nerve, signals), pink = how much one wants a food (hearts, the brain's wish), yellow = sweet, orange-red = calories, violet = ghrelin,
// green = leptin. The balloons show a direction, not measured sizes (card: «սխեմա»): all drop, the eaten one most, no food rises. The two calorie bars are 1 : 1.6.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { HeadSection, Nerve } from "./anatomy";
import { PAPER, clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, BrainToy, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, curveAt, gloss, metal, shotAt } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft } from "./parts/air";
import { Folk } from "./parts/folk";
import { BX, Built, CY, build, hexMix, once } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Peep } from "./parts/peep";
import { Arcs, Dash } from "./parts/sound";
import { Chair, CoatFront, CoatSkirt, Glasses, Table, Tick } from "./parts/things";
import { Cuff, Hand, aimHand, nets, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import RAW from "../data/dessert_room.json";

const FULL = "#2F8FD6", WANT = PAPER.pink, SWEET = "#F5B52E", CAL = "#E8632B", GHREL = "#7A55D9", LEPT = "#4FA668";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const r10 = (k: number) => Math.round(k * 10) / 10;

const times = (S: Timeline) => ({
  no: S.at("hook", "ոչ"), but: S.at("hook", "Բայց"), bring: S.at("hook", "բերում"), gata: S.at("hook", "գաթան"), room: S.at("hook", "տեղ"),
  stom: S.beat("stomach"), khor: S.at("stomach", "Խորովածից"), swell: S.at("stomach", "ձգվել"), nerve: S.at("stomach", "նյարդերն"), told: S.at("stomach", "հայտնել"), fullW: S.at("stomach", "լիքն"), but2: S.at("stomach", "Բայց"), ladder: S.at("stomach", "երկար"), lowest: S.at("stomach", "ամենացածր"),
  horm: S.beat("hormones"), hormW: S.at("hormones", "հորմոններն"), ghrel: S.at("hormones", "Գրելինը"), empty: S.at("hormones", "դատարկ"), says: S.at("hormones", "ասում"), eat: S.at("hormones", "կեր"), lept: S.at("hormones", "Լեպտինը"), fat: S.at("hormones", "ճարպային"), stores: S.at("hormones", "պաշար"), last: S.at("hormones", "Իսկ"), judge: S.at("hormones", "ուղեղինն"),
  exp: S.beat("experiment"), rate: S.at("experiment", "գնահատել"), eight: S.at("experiment", "8"), then: S.at("experiment", "Հետո"), ate: S.at("experiment", "կերան"), one: S.at("experiment", "մեկն"), again: S.at("experiment", "նորից"), eaten: S.at("experiment", "Կերած"), fell: S.at("experiment", "ընկել"), than: S.at("experiment", "քան"), others: S.at("experiment", "մյուս"),
  spec: S.beat("specific"), partly: S.at("specific", "մասամբ"), had: S.at("specific", "կերել", 0), stomF: S.at("specific", "Ստամոքսդ"), khor2: S.at("specific", "խորովածն"), gata2: S.at("specific", "գաթան"), kept: S.at("specific", "լավ"), more: S.at("specific", "Ավելին"), salty: S.at("specific", "աղիներն"), less: S.at("specific", "պակաս", 1), sweetW: S.at("specific", "քաղցրերն"), little: S.at("specific", "քիչ"),
  vari: S.beat("variety"), four: S.at("variety", "4", 1), when: S.at("variety", "Երբ"), diff: S.at("variety", "տարբեր"), sixty: S.at("variety", "60"), whenS: S.at("variety", "երբ"), same: S.at("variety", "նույն"), dean: S.at("variety", "Դին"), push: S.at("variety", "մղում"), maybe: S.at("variety", "Գուցե"), hard: S.at("variety", "հազիվ"), up: S.at("variety", "վեր"),
  sugar: S.beat("sugar"), y2025: S.at("sugar", "2025"), cells: S.at("sugar", "նույն"), hold: S.at("sugar", "զսպում"), also: S.at("sugar", "միաժամանակ"), on: S.at("sugar", "միացնում"), drive: S.at("sugar", "մղում"), feed: S.at("sugar", "կեր", 0), whenB: S.at("sugar", "Երբ"), shut: S.at("sugar", "փակեցին"), fullM: S.at("sugar", "կուշտ", 1), fewer: S.at("sugar", "քիչ"),
  doubt: S.beat("doubt"), dont: S.at("doubt", "Դեռ"), thirty: S.at("doubt", "30"), part: S.at("doubt", "հատվածն"), gluc: S.at("doubt", "գլյուկոզի"), notY: S.at("doubt", "բայց"), sameP: S.at("doubt", "նույնն"), people: S.at("doubt", "Մարդկանց"), tested: S.at("doubt", "ստուգված"), uneaten: S.at("doubt", "չկերած"), keeps: S.at("doubt", "լավ"),
  point: S.beat("long_pointer"), noon: S.at("long_pointer", "ճաշի"), sadCut: S.at("long_pointer", "և"), sad: S.at("long_pointer", "տխուր"), fatty: S.at("long_pointer", "կալորիական"), see: S.at("long_pointer", "տե՛ս"),
  take: S.beat("takeaway"), inStom: S.at("takeaway", "ստամոքսումդ"), app: S.at("takeaway", "Իսկ"), inHead: S.at("takeaway", "գլխումդ"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// a rod whose length changes from frame to frame: one unit shape, stretched (a Seg would keep a new geometry for every length)
const Rod: React.FC<{ a: V3; b: V3; r: number; mat: THREE.Material; shadow?: boolean }> = ({ a, b, r, mat, shadow = true }) => {
  const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length();
  return L < 1e-4 ? null : <mesh position={A.addScaledVector(D, 0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize())} scale={[r, L, r]} geometry={once("ds-rod", () => new THREE.CylinderGeometry(1, 1, 1, 14))} material={mat} castShadow={shadow} />;
};

// ================================================================ people
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose } | null;
const Person: React.FC<{ at?: V3; yaw?: number; scale?: number; look?: ToyLook; pose: ToyPose; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode }> = ({ look = HERO, pose, hands = [], children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return (
    <Toy look={look} pose={pose} {...p}>
      {hands.map((h) => h ? <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group> : null)}
      {children}
    </Toy>
  );
};
const Moustache: React.FC<{ c?: string }> = ({ c = "#2C2430" }) => <>{[-1, 1].map((s) => <Seg key={s} a={[s * 0.012, -0.05, 0.203]} b={[s * 0.082, -0.066, 0.18]} r={0.02} r2={0.009} mat={clay(c, { rough: 0.8 })} />)}</>;
const Skirt: React.FC<{ c: string; y?: number }> = ({ c, y = 0.26 }) => <Lathe at={[0, y, 0]} name={`ds-skirt${y}`} pts={[[0, 0], [0.24, 0], [0.25, 0.03], [0.225, 0.3], [0.19, 0.52], [0.155, 0.62], [0, 0.62]]} mat={clay(c, { rough: 0.85 })} />;
const GRANNY: ToyLook = { top: "#8E5C9E", hair: "#DCD6D0", style: "bun", legs: "#6B5A72", shoes: "#5A4038", logo: false };
const UNCLE: ToyLook = { top: "#5C74B0", hair: "#2C2430", style: "short", legs: "#3F4660", logo: false };
const Belly: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <>
    <Ball at={[0, 0.045, 0.075 * k]} r={[0.212, 0.15, 0.172 * k]} mat={clay(PAPER.skin, { rough: 0.55 })} />
    <Ball at={[0, 0.13, 0.08 * k]} r={[0.222, 0.166, 0.19 * k]} mat={clay(INKY.teal, { rough: 0.8 })} />
    <Ball at={[0, -0.005, 0.075 * k + 0.158 * k]} r={[0.012, 0.012, 0.008]} mat={clay("#D9956F")} shadow={false} />
  </>
);
const Puffed: React.FC<{ k: number }> = ({ k }) => k <= 0.03 ? null : <>{[-1, 1].map((s) => <Ball key={s} at={[s * 0.112, -0.055, 0.122]} r={0.03 + 0.042 * k} mat={clay("#F7C3A0", { rough: 0.55 })} shadow={false} />)}</>;

// ================================================================ hearts: how much one wants it
const heartGeo = () => once("ds-heart", () => nets((x, y, z) => { return x * x + 2.25 * y * y + z * z - 1 - z * Math.cbrt(x * x + 0.1125 * y * y + 1e-4); }, [-1.35, -0.85, -1.2], [1.35, 0.85, 1.4], 0.065, [0])[0].rotateX(-Math.PI / 2));
const Heart: React.FC<{ at: V3; s: number; sad?: number; rot?: V3; c?: string }> = ({ at, s, sad = 0, rot, c = WANT }) => s <= 0.004 ? null : <mesh geometry={heartGeo()} position={at} scale={s} rotation={rot} material={gloss(hexMix(c, "#C9B3BC", sad), { emissive: hexMix(c, "#000000", sad), glow: 0.12 })} castShadow />;
// a heart on a string: h how high it floats, k how full of air it is, sad how grey and limp
const Balloon: React.FC<{ at: V3; h: number; t: number; s?: number; on?: number; sad?: number; id?: number }> = ({ at, h, t, s = 0.092, on = 1, sad = 0, id = 0 }) => {
  if (on <= 0.02) return null;
  const sw = (1 - sad) * 0.014 * Math.sin(t * 1.7 + id * 1.3), size = s * Math.min(1.1, on) * lerp(1, 0.68, sad), c: V3 = [at[0] + sw + 0.05 * sad, at[1] + h * clamp01(on), at[2] + 0.02 * sad];
  return <><Rod a={at} b={[c[0], c[1] - size * 0.95, c[2]]} r={0.0034} mat={clay("#8D7F8B")} shadow={false} /><Heart at={c} s={size} sad={sad} rot={[0, 0.25 * Math.sin(t * 1.1 + id), -0.75 * sad - sw * 3]} /></>;
};
const Level: React.FC<{ x0: number; x1: number; y: number; z: number; on: number }> = ({ x0, x1, y, z, on }) => {
  const n = Math.round((x1 - x0) / 0.055);
  return on <= 0.02 ? null : <>{Array.from({ length: n }, (_, i) => i / n < on ? <Seg key={i} a={[x0 + i * 0.055, y, z]} b={[x0 + i * 0.055 + 0.026, y, z]} r={0.005} mat={clay("#6E6474")} shadow={false} /> : null)}</>;
};

// ================================================================ food
const GATA_L: [number, number][] = [[0, 0], [0.17, 0], [0.2, 0.012], [0.206, 0.03], [0.19, 0.047], [0.15, 0.054], [0, 0.058]];
const ringGeo = (R: number, r: number) => once(`ds-ring${R}|${r}`, () => new THREE.TorusGeometry(R, r, 8, 40).rotateX(Math.PI / 2));
const Gata: React.FC<{ at: V3; rot?: V3; s?: number; glow?: number }> = ({ at, rot, s = 1, glow = 0 }) => {
  const line = clay("#A45F1B", { rough: 0.6 });
  return (
    <group position={at} rotation={rot} scale={s}>
      <Lathe at={[0, 0, 0]} name="ds-gata" pts={GATA_L} mat={gloss("#EDA83C", { rough: 0.33, emissive: "#FFB52E", glow: r10(glow * 0.4) })} />
      <Swarm pts={Array.from({ length: 26 }, (_, i) => ({ p: [0.193 * Math.cos((i / 26) * Math.PI * 2), 0.034, 0.193 * Math.sin((i / 26) * Math.PI * 2)] as V3 }))} r={0.0235} mat={gloss("#D98F2C", { rough: 0.35 })} />
      {/* the fork's ornament: a rosette of circles */}
      <mesh geometry={ringGeo(0.148, 0.0042)} material={line} position={[0, 0.0545, 0]} />
      <mesh geometry={ringGeo(0.062, 0.0036)} material={line} position={[0, 0.0585, 0]} />
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} geometry={ringGeo(0.062, 0.0036)} material={line} position={[0.074 * Math.cos((i * Math.PI) / 3), 0.0565, 0.074 * Math.sin((i * Math.PI) / 3)]} />)}
    </group>
  );
};
const MEAT = ["#8E4A26", "#A85A2E", "#7D3F20", "#9A5129"];
// a flat metal skewer along +y with n pieces of meat (0: eaten bare)
const Skewer: React.FC<{ at: V3; rot?: V3; s?: number; n?: number; L?: number }> = ({ at, rot, s = 1, n = 5, L = 0.56 }) => (
  <group position={at} rotation={rot} scale={s}>
    <Seg a={[0, 0, 0]} b={[0, L, 0]} r={0.0065} mat={metal("#C9CFD6")} />
    <mesh position={[0, -0.022, 0]} material={metal("#C9CFD6")}><torusGeometry args={[0.022, 0.006, 8, 24]} /></mesh>
    {Array.from({ length: n }, (_, i) => i % 3 === 2 ? <Ball key={i} at={[0, L - 0.075 - i * 0.078, 0]} r={[0.036, 0.03, 0.036]} mat={gloss("#D8402F")} />
      : <RBox key={i} at={[0, L - 0.075 - i * 0.078, 0]} size={[0.085, 0.072, 0.08]} r={0.027} rot={[0, i * 0.8, 0.12 * (i % 2 ? 1 : -1)]} mat={clay(MEAT[i % 4], { rough: 0.5, coat: 0.35 })} />)}
  </group>
);
const PLATE: [number, number][] = [[0, 0], [0.06, 0.001], [0.098, 0.012], [0.112, 0.018], [0.108, 0.022], [0.07, 0.01], [0, 0.008]];
const Plate: React.FC<{ at: V3; s?: number; c?: string }> = ({ at, s = 1, c = "#FFFFFF" }) => <Lathe at={at} name="ds-plate" pts={PLATE} scale={[s, s, s]} mat={gloss(c)} />;
type FoodK = "cheese" | "bread" | "drum" | "salad" | "apple" | "cookie" | "cup" | "grapes" | "khor" | "gata" | "olives" | "sausage" | "baklava" | "honey" | "soup" | "pasta";
// one helping on a plate of radius 0.11; left: how much is still there (1 all, 0 eaten)
const Food: React.FC<{ k: FoodK; at: V3; s?: number; left?: number; plate?: boolean; yaw?: number }> = ({ k, at, s = 1, left = 1, plate = true, yaw = 0 }) => {
  const g = clamp01(left);
  const b = (x: number, y: number, z: number, r: number | V3, c: string, i: number | string = `${x}${z}`, m?: THREE.Material) => <Ball key={i} at={[x, y, z]} r={r} mat={m ?? gloss(c)} />;
  return (
    <group position={at} scale={s} rotation={[0, yaw, 0]}>
      {plate ? <Plate at={[0, 0, 0]} /> : null}
      <group position={[0, 0.012, 0]}>
        {k === "cheese" ? <group rotation={[-Math.PI / 2, 0, 0.5]}><Puff name="ds-che" pts={[[-0.075, -0.05], [0.085, -0.045], [-0.03, 0.075]]} depth={0.05} bevel={0.008} smooth={false} mat={clay("#FFF0C0", { rough: 0.6 })} />{[[-0.03, -0.02], [0.02, -0.03], [-0.03, 0.03]].map(([x, y], i) => <Ball key={i} at={[x, y, 0.064]} r={[0.012, 0.012, 0.004]} mat={clay("#E8CF87")} shadow={false} />)}</group> : null}
        {k === "bread" ? <><RBox at={[0, 0.045, 0]} size={[0.15, 0.08, 0.09]} r={0.038} mat={clay("#D9954C", { rough: 0.7 })} />{[-0.035, 0, 0.035].map((x) => <RBox key={x} at={[x, 0.083, 0]} size={[0.012, 0.008, 0.06]} r={0.003} rot={[0, 0.4, 0]} mat={clay("#F4D6A2")} />)}</> : null}
        {k === "drum" ? <group rotation={[0, 0.5, 0]}><Seg a={[-0.03, 0.032, 0]} b={[0.085, 0.035, 0]} r={0.012} mat={gloss("#FFF6E8")} />{[-0.013, 0.013].map((z) => b(0.095, 0.036, z, 0.0165, "#FFF6E8", z))}{[-0.012, 0.012].map((z) => b(-0.036, 0.033, z, 0.015, "#FFF6E8", `e${z}`))}{g > 0.02 ? <><Ball at={[-0.03, 0.05, 0]} r={[0.062 * g, 0.048 * g, 0.052 * g]} mat={gloss("#B9682C")} /><Ball at={[0.018, 0.043, 0]} r={[0.042 * g, 0.03 * g, 0.032 * g]} mat={gloss("#B9682C")} /></> : null}</group> : null}
        {k === "salad" ? <>{[[-0.04, 0.02], [0.04, 0.03], [0.0, -0.04], [0.05, -0.02], [-0.045, -0.025]].map(([x, z], i) => <Ball key={i} at={[x, 0.03 + 0.008 * (i % 2), z]} r={[0.042, 0.026, 0.036]} rot={[0, i, 0.4 * (i % 2 ? 1 : -1)]} mat={clay(i % 2 ? "#7DBB4B" : "#5FA341", { rough: 0.6 })} />)}{b(0.0, 0.062, 0.015, 0.024, "#E0402F", "t1")}{b(-0.035, 0.055, -0.01, 0.02, "#E0402F", "t2")}</> : null}
        {k === "apple" ? <>{b(0, 0.055, 0, [0.056, 0.052, 0.056], "#D93A32")}<Seg a={[0, 0.1, 0]} b={[0.008, 0.125, 0]} r={0.004} mat={clay("#6B4A2E")} /><Ball at={[0.028, 0.115, 0]} r={[0.024, 0.006, 0.012]} rot={[0, 0, 0.5]} mat={clay("#6FAF45")} /></> : null}
        {k === "cookie" ? <>{[[0, 0.012, 0], [0.022, 0.032, 0.012]].map(([x, y, z], i) => <group key={i} position={[x, y, z]}><Ball at={[0, 0, 0]} r={[0.068, 0.013, 0.068]} mat={clay("#D9A05B", { rough: 0.8 })} />{[0, 1, 2, 3, 4].map((j) => <Ball key={j} at={[0.04 * Math.cos(j * 1.3 + i), 0.011, 0.04 * Math.sin(j * 1.3 + i)]} r={0.0085} mat={clay("#5A3420")} shadow={false} />)}</group>)}</> : null}
        {k === "cup" ? <><Lathe at={[0, 0, 0]} name="ds-cup" pts={[[0, 0], [0.038, 0], [0.052, 0.055], [0, 0.056]]} mat={clay("#C98A54")} />{[[0.05, 0.062], [0.038, 0.088], [0.022, 0.11]].map(([r, y], i) => <Ball key={i} at={[0, y, 0]} r={[r, 0.02, r]} mat={clay("#FFE3EC", { rough: 0.5 })} />)}{b(0, 0.133, 0, 0.0155, "#D7263D")}</> : null}
        {k === "grapes" ? <Swarm r={0.021} mat={gloss("#7B4FA3")} pts={[[0, 0], [0.036, 0.01], [-0.034, 0.012], [0.016, -0.033], [-0.018, -0.032], [0.018, 0.036], [-0.02, 0.038], [0.05, -0.022], [-0.05, -0.02]].map(([x, z]) => ({ p: [x, 0.022, z] as V3 })).concat([[0.012, 0], [-0.018, 0.008], [0.004, -0.02], [0.004, 0.024]].map(([x, z]) => ({ p: [x, 0.054, z] as V3 })), [{ p: [0, 0.082, 0] }])} /> : null}
        {k === "khor" ? <><Skewer at={[-0.17, 0.032, 0.035]} rot={[0, 0, -Math.PI / 2]} s={0.62} n={Math.round(5 * g)} /><Skewer at={[-0.16, 0.032, -0.035]} rot={[0, 0.14, -Math.PI / 2]} s={0.62} n={Math.round(5 * g)} />{g > 0.5 ? <Skewer at={[-0.165, 0.078, 0]} rot={[0, -0.1, -Math.PI / 2]} s={0.62} n={5} /> : null}</> : null}
        {k === "gata" ? <Gata at={[0, 0.0, 0]} s={0.47} glow={0.5} /> : null}
        {k === "olives" ? <Swarm r={0.018} mat={gloss("#5B6B2A")} pts={[[0, 0], [0.036, 0.012], [-0.036, 0.008], [0.012, -0.034], [-0.022, -0.032], [0.014, 0.038], [-0.022, 0.036], [0.046, -0.022]].map(([x, z], i) => ({ p: [x, 0.018 + (i === 0 ? 0.026 : 0), z] as V3 }))} /> : null}
        {k === "sausage" ? <>{[-0.045, -0.015, 0.015, 0.045].map((x, i) => <mesh key={i} position={[x, 0.034, 0]} rotation={[0, 0, Math.PI / 2 - 0.5]} material={gloss("#B23A38")} castShadow><cylinderGeometry args={[0.04, 0.04, 0.012, 28]} /></mesh>)}</> : null}
        {k === "baklava" ? <>{[[-0.035, 0.0, 0], [0.035, 0.0, 0], [0, 0.036, 0]].map(([x, y, z], i) => <group key={i} position={[x, y, z]} rotation={[0, Math.PI / 4, 0]}><RBox at={[0, 0.018, 0]} size={[0.056, 0.034, 0.056]} r={0.006} mat={gloss("#D9912F")} /><Ball at={[0, 0.038, 0]} r={[0.012, 0.007, 0.009]} mat={clay("#7A4A22")} /></group>)}</> : null}
        {k === "honey" ? <><Lathe at={[0, 0, 0]} name="ds-hon" pts={[[0, 0], [0.045, 0], [0.052, 0.012], [0.052, 0.07], [0.036, 0.085], [0, 0.085]]} mat={gloss("#F0A21E", { opacity: 0.88 })} /><Lathe at={[0, 0.085, 0]} name="ds-lid" pts={[[0, 0], [0.041, 0], [0.041, 0.02], [0, 0.022]]} mat={clay("#FFFFFF")} /></> : null}
        {k === "soup" ? <><Lathe at={[0, 0, 0]} name="ds-bowl" pts={[[0, 0], [0.045, 0.002], [0.085, 0.045], [0.09, 0.062], [0.08, 0.06], [0.04, 0.012], [0, 0.01]]} mat={gloss("#8FC3D6")} /><mesh position={[0, 0.045, 0]} material={gloss("#E2622B")}><cylinderGeometry args={[0.077, 0.07, 0.006, 36]} /></mesh>{b(0.02, 0.05, 0.02, [0.018, 0.006, 0.018], "#FFFFFF")}</> : null}
        {k === "pasta" ? <>{Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0.03 * Math.cos(i * 2.2) * (g > 0.6 ? 1 : 0.6), 0.016 + 0.007 * (i % 3) * g, 0.03 * Math.sin(i * 2.2)]} rotation={[Math.PI / 2 + 0.3 * Math.sin(i), 0.3 * Math.cos(i * 2), 0]} material={clay("#F0D9A0", { rough: 0.5 })}><torusGeometry args={[0.034 * Math.max(0.3, g), 0.0075, 8, 24]} /></mesh>)}{b(0, 0.04 * Math.max(0.4, g), 0, [0.03 * g, 0.012, 0.03 * g], "#C9482F", "sauce")}</> : null}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- whole tables of food, melted into one mesh
const LS = () => once("ds-ls", () => new THREE.SphereGeometry(1, 10, 8));
type Dish = "khor" | "greens" | "cheese" | "tomato" | "lavash" | "grapes" | "dolma" | "bottle" | "glass" | "bread" | "peach" | "eggplant";
const dish = (k: Dish, x: number, z: number, id: string, y = 0): Part[] => {
  const rr = (i: number) => random(`${id}${i}`), pl: Part = { g: CY(0.115, 0.014, 20, 0.125), c: "#FFFFFF", at: [x, y + 0.007, z] };
  const heap = (n: number, r: number, c: string[], R = 0.07, sy = 1): Part[] => Array.from({ length: n }, (_, i) => ({ g: LS(), c: c[i % c.length], at: [x + R * Math.sqrt(i / n) * Math.cos(i * 2.4), y + 0.014 + r * sy + (i < n / 3 ? r * 1.2 : 0), z + R * Math.sqrt(i / n) * Math.sin(i * 2.4)] as V3, s: [r, r * sy, r] as V3 }));
  if (k === "khor") return [{ g: BX(0.44, 0.02, 0.24, 0.008), c: "#F4EBDD", at: [x, y + 0.01, z] }, ...[-0.07, 0, 0.07].flatMap((dz, j): Part[] => [{ g: BX(0.5, 0.008, 0.012), c: "#BFC6CE", at: [x, y + 0.055, z + dz] }, ...Array.from({ length: 4 }, (_, i): Part => ({ g: BX(0.075, 0.065, 0.07, 0.02), c: i === 2 ? "#D8402F" : MEAT[(i + j) % 4], at: [x - 0.14 + i * 0.092, y + 0.055, z + dz], rot: [0.4 * rr(i + 9 * j), 0.4 * rr(i + j), 0] }))])];
  if (k === "greens") return [pl, ...heap(11, 0.036, ["#5FA341", "#7DBB4B", "#4C8C38"], 0.085, 0.8), { g: LS(), c: "#D7263D", at: [x + 0.05, y + 0.06, z + 0.04], s: [0.022, 0.022, 0.022] }];
  if (k === "cheese") return [pl, ...[0, 1, 2, 3, 4].map((i): Part => ({ g: BX(0.075, 0.045, 0.055, 0.008), c: i % 2 ? "#FFF6DA" : "#FFEFC2", at: [x + 0.055 * Math.cos(i * 1.6) * (i < 4 ? 1 : 0), y + 0.038 + (i === 4 ? 0.045 : 0), z + 0.05 * Math.sin(i * 1.6) * (i < 4 ? 1 : 0)], rot: [0, i * 0.7, 0] }))];
  if (k === "tomato") return [pl, ...heap(7, 0.036, ["#E0402F", "#E85A35", "#7DBB4B"], 0.075)];
  if (k === "grapes") return [pl, ...heap(14, 0.023, ["#7B4FA3", "#6A3F92"], 0.075), ...heap(4, 0.022, ["#7B4FA3"], 0.03).map((p) => ({ ...p, at: [p.at![0], p.at![1] + 0.04, p.at![2]] as V3 }))];
  if (k === "peach") return [pl, ...heap(5, 0.044, ["#F2A25C", "#EE8B57"], 0.075)];
  if (k === "dolma") return [pl, ...[0, 1, 2, 3, 4, 5, 6].map((i): Part => ({ g: LS(), c: i % 2 ? "#6E8A3A" : "#5D7A30", at: [x - 0.06 + (i % 4) * 0.04 + (i > 3 ? 0.02 : 0), y + 0.032 + (i > 3 ? 0.036 : 0), z], s: [0.021, 0.021, 0.06] }))];
  if (k === "eggplant") return [pl, ...[-0.05, 0, 0.05].map((dz, i): Part => ({ g: LS(), c: ["#5A2F63", "#6B3A75", "#5A2F63"][i], at: [x, y + 0.038, z + dz], s: [0.085, 0.028, 0.026] }))];
  if (k === "lavash") return [0, 1, 2, 3].map((i): Part => ({ g: BX(0.36, 0.014, 0.24, 0.005), c: i % 2 ? "#F3DDB2" : "#F9E9C8", at: [x + 0.012 * (i % 2), y + 0.012 + i * 0.016, z], rot: [0, 0.08 * (i - 1.5), 0] }));
  if (k === "bread") return [{ g: BX(0.26, 0.09, 0.15, 0.042), c: "#D9954C", at: [x, y + 0.05, z], rot: [0, 0.5, 0] }];
  if (k === "bottle") return [{ g: CY(0.045, 0.2, 16), c: "#7A1F33", at: [x, y + 0.1, z] }, { g: CY(0.045, 0.06, 16, 0.017), c: "#7A1F33", at: [x, y + 0.23, z] }, { g: CY(0.017, 0.07, 12), c: "#5A1526", at: [x, y + 0.29, z] }, { g: CY(0.0465, 0.08, 16), c: "#F7EAD0", at: [x, y + 0.1, z] }];
  return [{ g: CY(0.028, 0.004, 14), c: "#E4EEF2", at: [x, y + 0.002, z] }, { g: CY(0.005, 0.06, 8), c: "#E4EEF2", at: [x, y + 0.032, z] }, { g: CY(0.018, 0.07, 14, 0.034), c: "#B9304A", at: [x, y + 0.097, z] }];
};
const KINDS: Dish[] = ["khor", "greens", "cheese", "tomato", "lavash", "dolma", "grapes", "eggplant", "bread", "peach"];
const spreadGeo = (name: string, w: number, rows: number[], step = 0.42) => build(`ds-sp${name}`, () => rows.flatMap((z, r) => {
  const n = Math.floor(w / step), out: Part[] = [];
  for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * (w / n); out.push(...dish(KINDS[(i * 3 + r * 4) % KINDS.length], x, z, `${name}${r}${i}`)); if (i < n - 1) out.push(...dish((i + r) % 3 === 0 ? "bottle" : "glass", x + w / n / 2, z + 0.07 * (i % 2 ? 1 : -1), `${name}b${r}${i}`)); }
  return out;
}));
const rugGeo = () => build("ds-rug", () => {
  const p: Part[] = [{ g: BX(2.5, 1.2, 0.03), c: "#9E2B3A", at: [0, 0, 0] }];
  ([[2.38, 1.08, "#E9D3A8"], [2.32, 1.02, "#2B3A67"], [2.12, 0.82, "#E9D3A8"], [2.07, 0.77, "#9E2B3A"]] as [number, number, string][]).forEach(([w, h, c], i) => p.push({ g: BX(w, h, 0.02), c, at: [0, 0, 0.014 + 0.005 * i] }));
  for (const x of [-0.68, 0, 0.68]) for (const [s, c, z] of [[0.42, "#2B3A67", 0.034], [0.32, "#E9D3A8", 0.039], [0.24, "#C96A2F", 0.044], [0.13, "#2B3A67", 0.049], [0.06, "#E9D3A8", 0.054]] as [number, string, number][]) p.push({ g: BX(s, s, 0.02), c, at: [x, 0, z], rot: [0, 0, Math.PI / 4] });
  for (const x of [-0.34, 0.34]) for (const y of [-0.24, 0.24]) p.push({ g: BX(0.13, 0.13, 0.02), c: "#E9D3A8", at: [x, y, 0.034], rot: [0, 0, Math.PI / 4] }, { g: BX(0.07, 0.07, 0.02), c: "#2B3A67", at: [x, y, 0.039], rot: [0, 0, Math.PI / 4] });
  for (let i = 0; i < 18; i++) for (const y of [-0.46, 0.46]) p.push({ g: BX(0.055, 0.055, 0.02), c: i % 2 ? "#C96A2F" : "#E9D3A8", at: [-1.02 + i * 0.12, y, 0.025], rot: [0, 0, Math.PI / 4] });
  for (let i = 0; i < 46; i++) p.push({ g: BX(0.02, 0.09, 0.01), c: "#F1E3C6", at: [-1.22 + i * 0.054, -0.64, 0] });
  return p;
});
const Cloth: React.FC<{ at: V3; w: number; d: number; h?: number }> = ({ at, w, d, h = 0.74 }) => (
  <group position={at}>
    <RBox at={[0, h - 0.02, 0]} size={[w, 0.04, d]} r={0.015} mat={clay("#FFFDF8", { rough: 0.9 })} />
    {[-1, 1].map((s) => <group key={s}><RBox at={[0, h - 0.17, (s * d) / 2]} size={[w, 0.33, 0.022]} r={0.01} mat={clay("#FFFDF8", { rough: 0.9 })} /><RBox at={[0, h - 0.29, (s * d) / 2 + s * 0.003]} size={[w, 0.045, 0.022]} r={0.008} mat={clay("#C8374A", { rough: 0.9 })} /><RBox at={[(s * w) / 2, h - 0.17, 0]} size={[0.022, 0.33, d]} r={0.01} mat={clay("#FFFDF8", { rough: 0.9 })} /></group>)}
    {[-1, 1].map((s) => [-1, 1].map((q) => <RBox key={`${s}${q}`} at={[s * (w / 2 - 0.1), h / 2 - 0.05, q * (d / 2 - 0.1)]} size={[0.06, h - 0.1, 0.06]} r={0.015} mat={clay("#A87B52")} />))}
  </group>
);
const Room: React.FC<{ wall?: string; floor?: string; rug?: boolean; z?: number }> = ({ wall = "#F6E3C8", floor = "#D8A878", rug = true, z = -1.9 }) => (
  <>
    <RBox at={[0, 2.2, z - 0.06]} size={[12, 4.6, 0.1]} r={0.02} mat={clay(wall, { rough: 0.95 })} shadow={false} />
    <RBox at={[0, -0.05, 5.75]} size={[12, 0.1, 16.5]} r={0.02} mat={clay(floor, { rough: 0.8 })} />
    <RBox at={[0, 0.06, z + 0.01]} size={[12, 0.13, 0.05]} r={0.015} mat={clay("#FFFFFF")} />
    {rug ? <Built g={rugGeo()} at={[0, 1.42, z + 0.04]} /> : null}
  </>
);

// ================================================================ hook
const SLUMP: ToyPose = { hip: -0.335, lean: -0.26, feet: [{ p: [-0.2, 0, 0.5], pitch: -0.1 }, { p: [0.2, 0, 0.52], pitch: -0.1 }] };
const Hatch: React.FC<{ k: number; fat: number }> = ({ k, fat }) => k <= 0.02 ? null : (
  <group position={[0, 0.135, 0.27 * fat + 0.012]} rotation={[-0.06, 0, 0]} scale={1.12 * Math.min(1.06, k)}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFF0B0", { emissive: "#FFD35A", glow: 1.1 })}><cylinderGeometry args={[0.092, 0.092, 0.012, 40]} /></mesh>
    <mesh position={[0, 0, 0.006]} material={gloss(SWEET)} castShadow><torusGeometry args={[0.096, 0.0145, 14, 48]} /></mesh>
    <group position={[-0.1, 0, 0.012]} rotation={[0, -2.15 * smooth(k * 1.3 - 0.3), 0]}><mesh position={[0.095, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#F7C64F")} castShadow><cylinderGeometry args={[0.088, 0.088, 0.018, 40]} /></mesh><Ball at={[0.165, 0, 0.017]} r={0.011} mat={metal("#B9762A")} /></group>
  </group>
);
const Rays: React.FC<{ at: V3; t: number; k: number; r?: number }> = ({ at, t, k, r = 0.3 }) => k <= 0.02 ? null : (
  <group position={at} rotation={[0, 0, t * 0.35]}>{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, L = 0.1 + 0.05 * (i % 2) + 0.02 * Math.sin(t * 4 + i); return <Rod key={i} a={[r * Math.cos(a), r * Math.sin(a), 0]} b={[(r + L * k) * Math.cos(a), (r + L * k) * Math.sin(a), 0]} r={0.011} mat={clay("#FFC93C", { emissive: "#FFB300", glow: 0.7 })} shadow={false} />; })}</group>
);
const Feast: React.FC<ShotP> = ({ t, T }) => {
  const no = smooth((t - T.no + 0.5) / 0.3) * (1 - ramp(t, T.but - 0.1, 0.35)), come = smooth((t - T.but) / 1.0), see = smooth((t - T.gata + 0.05) / 0.25), open = pop(t, T.room - 0.02);
  const cam = shotAt(t, [{ at: 0, c: [0.06, 0.93, 0], h: 2.12, yaw: -0.07, pitch: 0.1 }, { at: 0, dur: 2.9, c: [0.03, 0.93, 0], h: 2.02, yaw: 0.04 }, { at: T.but, dur: 1.2, c: [0.2, 0.98, 0.1], h: 1.72, yaw: 0.12 }, { at: T.room - 0.35, dur: 0.8, c: [0.1, 0.84, 0.15], h: 1.3, yaw: 0.05 }]);
  const sigh = Math.sin(t * 2.6), wide = clamp01(open), hand = (s: 1 | -1): V3 => [s * lerp(0.225, 0.36, wide), lerp(0.7, 0.8, wide) + 0.01 * sigh, 0.25];
  const stop: V3 = [-0.42, 1.12, 0.27], L = hand(-1), k = no;
  const pose: ToyPose = { ...SLUMP, arms: [{ to: [lerp(L[0], stop[0], k), lerp(L[1], stop[1], k), lerp(L[2], stop[2], k)], pole: [-1, -0.5, -0.1] }, { to: hand(1), pole: [1, -0.4, -0.2] }],
    head: { pitch: 0.24 - 0.1 * see, yaw: k * 0.3 * Math.sin((t - T.no) * 11) * (t > T.no - 0.3 ? 1 : 0) + 0.55 * see * (1 - 0.6 * clamp01(open)), roll: 0.1 * (1 - see) * (1 - k) },
    face: { eyes: lerp(lerp(0.32, 0.1, k), 1, see), smile: lerp(-0.5, 1, see), brow: lerp(-0.2, 1, see), worry: 0.6 * (1 - see), blush: 0.9, look: [0.6 * see, 0], open: 0.55 * bump(t, T.gata, 0.8), sweat: see > 0.5 ? 0 : t * 0.6 } };
  const gx = lerp(0.98, 0.8, come), gz = lerp(-0.12, 0.12, come);
  const gp: ToyPose = { lean: 0.1 * come, arms: [{ to: [-0.21, lerp(1.0, 1.07, come), 0.42], pole: [-1, -0.8, 0] }, { to: [0.21, lerp(1.0, 1.07, come), 0.42], pole: [1, -0.8, 0] }], feet: [{ p: [-0.09, 0.03 * Math.abs(Math.sin(come * 9)), 0] }, { p: [0.09, 0.03 * Math.abs(Math.cos(come * 9)) * (come > 0 && come < 1 ? 1 : 0), 0] }], head: { yaw: -0.35, pitch: 0.06 }, face: { smile: 1, eyes: 0.9, look: [-0.5, 0] } };
  const gy = -0.62, off = 0.47, gw: V3 = [gx + off * Math.sin(gy), lerp(1.09, 1.16, come), gz + off * Math.cos(gy)];
  const push = smooth((t - T.no + 0.75) / 0.5) * (1 - ramp(t, T.but - 0.2, 0.6));
  const up: ToyPose = { lean: 0.16 * push, arms: [{ to: [-0.12, lerp(0.95, 1.2, push), lerp(0.3, 0.47, push)], pole: [-1, -0.6, 0] }, { swing: 0.1, bend: 0.4 }], head: { yaw: 0.35 }, face: { smile: t > T.no + 0.2 && t < T.but ? -0.2 : 0.9, brow: 0.5 } };
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.4} floor={false}>
        <Room />
        <Cloth at={[0, 0, -0.98]} w={3.4} d={0.86} />
        <Built g={spreadGeo("feast", 3.2, [-0.2, 0.18])} at={[0, 0.74, -0.98]} />
        <Chair at={[0, 0, 0]} color="#A5714A" />
        <Person look={HERO} pose={pose} onTorso={<><Belly k={1.2 + 0.02 * sigh} /><Hatch k={open} fat={1.2 + 0.02 * sigh} /></>} onHead={<Puffed k={0.9 * (1 - see)} />}
          hands={[k > 0.35 ? { i: 0, dir: [-0.25, 1, 0.05], up: [1, 0.25, 0.1], pose: "open" } : { i: 0, dir: [lerp(0.75, -0.25, wide), lerp(-0.25, 0.5, wide), 0.35], up: [-0.2, 0.55, 0.9], pose: wide > 0.4 ? "open" : "flat" }, { i: 1, dir: [lerp(-0.75, 0.25, wide), lerp(-0.25, 0.5, wide), 0.35], up: [0.2, 0.55, 0.9], pose: wide > 0.4 ? "open" : "flat" }]} />
        <Person at={[-1.12, 0, 0.0]} yaw={Math.PI / 2 - 0.35} look={UNCLE} pose={up} onHead={<Moustache />} hands={[{ i: 0, dir: [0.1, 0.35, 1], up: [0.2, 1, -0.2], pose: "fist" }]}><Skewer at={[-0.12, lerp(0.94, 1.17, push), lerp(0.34, 0.52, push)]} rot={[0.55, 0, 0]} s={0.92} /></Person>
        <Person at={[gx, 0, gz]} yaw={gy} look={GRANNY} pose={gp} onHead={<Glasses />} hands={[{ i: 0, dir: [0.3, 0.15, 1], up: [-0.3, -1, 0.2], pose: "flat" }, { i: 1, dir: [-0.3, 0.15, 1], up: [0.3, -1, 0.2], pose: "flat" }]}><Skirt c="#6F4F86" /><RBox at={[0, 0.73, 0.224]} size={[0.25, 0.42, 0.02]} r={0.01} rot={[-0.17, 0, 0]} mat={clay("#FFFDF8", { rough: 0.9 })} /></Person>
        {/* the gata on its board, its face to us */}
        <Soft color="#FFD257" pts={[{ p: [gw[0], gw[1] + 0.03, gw[2] - 0.02], r: 0.46 + 0.03 * Math.sin(t * 3), a: 0.75 }]} />
        <group position={gw} rotation={[0.95, -0.18, 0.05]}><mesh material={clay("#B9804A", { rough: 0.8 })} position={[0, -0.014, 0]} castShadow><cylinderGeometry args={[0.235, 0.235, 0.026, 48]} /></mesh><Gata at={[0, 0, 0]} s={1.05} glow={0.55 + 0.45 * come} /></group>
        <Rays at={[gw[0], gw[1] + 0.03, gw[2] - 0.05]} t={t} k={1 - come} r={0.29} />
      </Studio>
      <Tag p={[0, 0.615, 0.33]} view={cam} dx={205} dy={64} on={pop(t, T.room + 0.35)} size={52} bg="#FFE08A">տեղ կա</Tag>
    </>
  );
};

// ================================================================ the stomach (front view: its body to our right, its exit to our left), and the body cut open
const CLINE = () => once("ds-cl", () => new THREE.CatmullRomCurve3([[0.2, 0.4], [0.27, 0.16], [0.2, -0.1], [0.02, -0.27], [-0.2, -0.28], [-0.38, -0.15]].map(([x, y]) => new THREE.Vector3(x, y, 0))));
const RAD: [number, number][] = [[0, 0.17], [0.15, 0.25], [0.35, 0.27], [0.55, 0.22], [0.75, 0.145], [0.9, 0.095], [1, 0.075]];
const radAt = (u: number, k: number) => { const i = Math.max(1, RAD.findIndex(([x]) => x >= u - 1e-6)); const [a, b] = [RAD[i - 1], RAD[i]]; const r = lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0])); return r * lerp(lerp(0.5, 1.14, k), lerp(0.82, 1.05, k), smooth((u - 0.5) / 0.35)); };
const tumGeo = (k: number) => once(`ds-tum${k}`, () => {
  const N = 64, M = 40, pos: number[] = [], idx: number[] = [], c = CLINE();
  for (let i = 0; i <= N; i++) {
    const u = 0.5 - 0.5 * Math.cos((Math.PI * i) / N), C = c.getPoint(u), T = c.getTangent(u), n = new THREE.Vector3(T.y, -T.x, 0);
    const e = u < 0.1 ? Math.sqrt(Math.max(0, 1 - Math.pow(1 - u / 0.1, 2))) : u > 0.95 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.95) / 0.05, 2))) : 1;
    for (let j = 0; j < M; j++) { const a = (j / M) * Math.PI * 2, r = radAt(u, k) * e * (1 + (1 - k) * 0.05 * Math.sin(5 * a + 18 * u)); pos.push(C.x + r * Math.cos(a) * n.x, C.y + r * Math.cos(a) * n.y, 0.86 * r * Math.sin(a)); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = a + M, q = i * M + ((j + 1) % M), d = q + M; idx.push(a, b, q, b, d, q); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
type TumFace = { eyes?: number; smile?: number; open?: number; look?: [number, number]; brow?: number; worry?: number };
// k: 0 empty and limp, 1 stretched tight; limbs: it stands on its own two feet (its soles at y -0.62)
const Tummy: React.FC<{ at: V3; s?: number; k: number; face?: TumFace; limbs?: boolean; arms?: [V3, V3]; rot?: V3 }> = ({ at, s = 1, k, face: f = {}, limbs, arms = [[-0.42, 0.12, 0.3], [0.62, 0.1, 0.3]], rot }) => {
  const q = Math.round(clamp01(k) * 24) / 24, r = radAt(0.33, q), C = CLINE().getPoint(0.33), ink = gloss("#2B2530"), z = (dx: number, dy: number) => 0.86 * Math.sqrt(Math.max(0.001, r * r - dx * dx - dy * dy * 0.6));
  const [lx, ly] = f.look ?? [0, 0], sm = r10(f.smile ?? 0.6);
  return (
    <group position={at} scale={s} rotation={rot}>
      <mesh geometry={tumGeo(q)} material={gloss("#F08A8E", { rough: 0.34, coat: 0.5 })} castShadow receiveShadow />
      {[-1, 1].map((e) => { const dx = e * 0.088 + 0.014 * lx, dy = 0.05 + 0.014 * ly; return (
        <group key={e} position={[C.x + dx, C.y + dy, z(dx, dy) + 0.002]}>
          <Ball at={[0, 0, 0]} r={[0.024, Math.max(0.004, 0.035 * (f.eyes ?? 1)), 0.014]} mat={ink} shadow={false} />
          {(f.eyes ?? 1) > 0.5 ? <Ball at={[0.007, 0.013, 0.012]} r={0.0072} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} /> : null}
          <Seg a={[-e * 0.03, 0.058 + 0.02 * (f.brow ?? 0) + 0.018 * (f.worry ?? 0), -0.004]} b={[e * 0.028, 0.058 + 0.02 * (f.brow ?? 0) - 0.018 * (f.worry ?? 0), -0.008]} r={0.0075} mat={ink} shadow={false} />
          <Ball at={[e * 0.04, -0.052, -0.012]} r={[0.026, 0.017, 0.01]} mat={clay("#E0556F", { opacity: 0.45 })} shadow={false} />
        </group>
      ); })}
      {(f.open ?? 0) > 0.05 ? <Ball at={[C.x, C.y - 0.045, z(0, -0.05) + 0.002]} r={[0.034, 0.008 + 0.034 * (f.open ?? 0), 0.012]} mat={gloss("#7A2230")} shadow={false} />
        : <group position={[C.x, C.y - 0.04, z(0, -0.045) + 0.004]}><Tube name={`ds-tm${sm}`} pts={[[-0.045, 0.016 * sm, -0.006], [0, -0.02 * sm, 0.002], [0.045, 0.016 * sm, -0.006]]} r={0.008} mat={ink} shadow={false} /></group>}
      {limbs ? <>
        {[-1, 1].map((e) => <group key={e}><Seg a={[0.06 + e * 0.12, -0.32, 0]} b={[0.06 + e * 0.13, -0.57, 0]} r={0.018} mat={ink} /><RBox at={[0.06 + e * 0.135, -0.59, 0.035]} size={[0.1, 0.065, 0.17]} r={0.03} mat={clay("#FFFFFF", { rough: 0.5 })} /></group>)}
        {arms.map((h, i) => { const a: V3 = i ? [C.x + 0.9 * r, C.y - 0.04, 0.05] : [C.x - 0.86 * r, C.y - 0.1, 0.05]; return <group key={i}><Rod a={a} b={h} r={0.017} mat={ink} /><Ball at={h} r={0.04} mat={clay("#FFFFFF", { rough: 0.5 })} /></group>; })}
      </> : null}
    </group>
  );
};
const circle = (x: number, y: number, r: number, ry = r, n = 24): [number, number][] => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * Math.PI * 2), y + ry * Math.sin((i / n) * Math.PI * 2)]);
const keyhole = (w: number, rx: number, ry: number): [number, number][] => [[w, 1.15], [w, 0.75], [w + 0.02, 0.5], ...Array.from({ length: 19 }, (_, i): [number, number] => { const a = Math.PI * 0.36 - (i / 18) * Math.PI * 1.72; return [rx * Math.cos(a), -0.24 + ry * Math.sin(a)]; }), [-w - 0.02, 0.5], [-w, 0.75], [-w, 1.15]];
const TORSO: [number, number][] = [[-0.6, -1.35], [-0.68, -0.8], [-0.76, -0.25], [-0.74, 0.25], [-0.76, 0.6], [-0.62, 0.8], [-0.3, 0.92], [0.3, 0.92], [0.62, 0.8], [0.76, 0.6], [0.74, 0.25], [0.76, -0.25], [0.68, -0.8], [0.6, -1.35]];
const GULLET: V3[] = [[-0.03, 1.06, 0.3], [-0.03, 0.8, 0.3], [0.0, 0.52, 0.32], [0.1, 0.3, 0.42]];
const NERVE: V3[] = [[0.3, 0.2, 0.52], [0.24, 0.45, 0.42], [0.1, 0.62, 0.32], [0.085, 0.9, 0.3], [0.09, 1.12, 0.36], [0.12, 1.3, 0.5]];
const HAIR14 = Array.from({ length: 15 }, (_, i) => { const a = -0.28 + (i / 14) * (Math.PI + 0.56); return { p: [0.6 * Math.cos(a), 1.56 + 0.62 * Math.sin(a), -0.12 - 0.05 * (i % 2)] as V3, r: 0.17 + 0.03 * (i % 3) }; });
// the hero cut open from the front: the stomach in the belly, the mascot in the head, the gullet and the nerve between them
const BodyCut: React.FC<{ k: number; tum?: TumFace; brain?: React.ComponentProps<typeof BrainToy>["pose"]; pulse?: number[]; food?: React.ReactNode; bellyK?: number }> = ({ k, tum, brain, pulse = [], food, bellyK = 0 }) => (
  <group>
    <group scale={[1 + 0.05 * bellyK, 1, 1]}><Puff name="ds-torso" pts={TORSO} at={[0, 0, -0.55]} depth={0.3} bevel={0.14} mat={clay(INKY.teal, { rough: 0.8 })} /></group>
    {[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.74, 0.55, -0.3]} b={[s * 0.98, -0.15, -0.28]} r={0.19} r2={0.16} mat={clay(INKY.teal, { rough: 0.8 })} /><Seg a={[s * 0.98, -0.15, -0.28]} b={[s * 0.86, -0.85, -0.1]} r={0.16} r2={0.13} mat={clay(INKY.teal, { rough: 0.8 })} /></group>)}
    <Seg a={[0, 0.8, -0.28]} b={[0, 1.15, -0.28]} r={0.22} mat={clay(PAPER.skin, { rough: 0.55 })} />
    <Swarm pts={HAIR14} mat={clay("#4A3428", { rough: 0.75 })} />
    {[-1, 1].map((s) => <Ball key={s} at={[s * 0.62, 1.5, -0.25]} r={[0.09, 0.13, 0.09]} mat={clay(PAPER.skin, { rough: 0.55 })} />)}
    <Puff name="ds-head" pts={circle(0, 1.56, 0.62, 0.62)} at={[0, 0, -0.5]} depth={0.3} bevel={0.14} mat={clay(PAPER.skin, { rough: 0.55 })} />
    <Puff name="ds-rim" pts={keyhole(0.2, 0.67, 0.64)} at={[0, 0, -0.05]} depth={0.03} bevel={0.05} mat={clay(PAPER.skin, { rough: 0.55 })} />
    <Puff name="ds-ins" pts={keyhole(0.145, 0.6, 0.57)} at={[0, 0, 0.02]} depth={0.02} bevel={0.04} mat={clay("#FBE6D6", { rough: 0.8 })} shadow={false} />
    <Puff name="ds-hin" pts={circle(0, 1.56, 0.52, 0.52)} at={[0, 0, 0.02]} depth={0.02} bevel={0.04} mat={clay("#FBE6D6", { rough: 0.8 })} shadow={false} />
    <Tube name="ds-gut" pts={[[-0.36, -0.42, 0.2], [-0.42, -0.6, 0.2], [-0.22, -0.68, 0.2], [0.02, -0.6, 0.2], [0.24, -0.68, 0.2], [0.42, -0.56, 0.2], [0.36, -0.44, 0.2]]} r={0.07} mat={clay("#F6B7A6", { rough: 0.5 })} />
    <Tube name="ds-gul" pts={GULLET} r={0.058} mat={clay("#E39A98", { rough: 0.5 })} />
    <Tummy at={[0, 0, 0.36]} k={k} face={tum} />
    <Nerve name="ds-n" pts={NERVE} color={FULL} r={0.02} tail={0.16} />
    {pulse.map((p, i) => <Nerve key={i} name="ds-n" pts={NERVE} pulse={p} color={FULL} r={0.021} tail={0.16} />)}
    {food}
    <BrainToy at={[0, 1.1, 0.34]} scale={0.84} pose={brain} />
  </group>
);
const Chunk: React.FC<{ u: number; i: number }> = ({ u, i }) => { if (u <= 0 || u >= 1) return null; const p = curveAt(GULLET, u), s = 1.35 * smooth(u / 0.12) * smooth((1 - u) / 0.14); return <group position={[p.x, p.y, p.z + 0.1]} rotation={[u * 3, i, u * 2 + i]} scale={s}><RBox at={[0, 0, 0]} size={[0.11, 0.095, 0.1]} r={0.032} mat={clay(MEAT[i % 4], { rough: 0.5, coat: 0.35 })} /></group>; };
const Inside: React.FC<ShotP> = ({ t, T }) => {
  const k = lerp(0.34, 0.6, smooth((t - T.stom.start) / 1.6)) + 0.4 * smooth((t - T.khor - 0.2) / (T.swell - T.khor + 0.3)), tight = smooth((t - T.swell + 0.1) / 0.4);
  const ride = smooth((t - T.nerve - 0.2) / (T.fullW - T.nerve + 0.1)), heard = pop(t, T.fullW);
  const cam = shotAt(t, [{ at: 0, c: [0, -0.12, 0.1], h: 2.5, yaw: -0.16, pitch: 0.06 }, { at: T.stom.start, dur: 1.6, c: [0.06, -0.12, 0.2], h: 1.52, yaw: 0.02 }, { at: T.swell - 0.2, dur: 1.2, c: [0.06, -0.1, 0.2], h: 1.42, yaw: 0.14 }, { at: T.nerve - 0.1, dur: 1.5, c: [0.05, 0.72, 0.1], h: 2.85, yaw: 0.02, pitch: 0.03 }]);
  const chunk = (a: number) => Array.from({ length: 9 }, (_, i) => <Chunk key={i} i={i} u={(t - a - i * 0.36) / 0.75} />);
  const Q = curveAt(NERVE, 0.05 + 0.9 * ride);
  const pulses = t < T.nerve ? [] : [0, 1].map((i) => { const u = (t - T.nerve - i * 0.6) / 1.2; return u < 0 ? -1 : (u % 1) * 1.16; });
  return (
    <>
      <Studio view={cam} at={[0, 0.2, 0]} area={2.6} floor={false}>
        <BodyCut k={k} bellyK={k} pulse={pulses} food={chunk(T.stom.start - 0.2)}
          tum={{ eyes: tight > 0.5 ? 0.55 : 1, look: t < T.swell - 0.4 ? [-0.5, 1] : [0, 0], smile: tight > 0.3 ? -0.3 : 0.7, brow: 0.5 * (1 - tight), worry: tight, open: t < T.khor ? 0.5 * Math.abs(Math.sin(t * 7)) : 0 }}
          brain={{ face: { smile: heard > 0.5 ? 0.2 : 0.8, look: [0.3, heard > 0.4 ? -1 : 0], brow: heard > 0.4 ? 1 : 0.1, open: heard > 0.4 && t < T.but2 - 0.3 ? 0.4 : 0 }, arms: [[-0.46, -0.12, 0.12], [0.42, lerp(-0.12, 0.2, clamp01(heard)), 0.16]] }} />
        {/* the wall is stretched */}
        {tight > 0.03 && t < T.nerve + 0.6 ? ([[0.62, 0.22, [0.19, 0.08, 0]], [0.56, -0.14, [0.17, -0.1, 0]], [-0.08, 0.16, [-0.17, 0.1, 0]], [-0.2, -0.52, [-0.06, -0.17, 0]]] as [number, number, V3][]).map(([x, y, d], i) => <Arrow3 key={i} a={[x - 0.1 * Math.sign(d[0]), y, 0.62]} d={d} color={FULL} k={tight * (0.85 + 0.15 * Math.sin(t * 8))} r={0.017} />) : null}
      </Studio>
      {ride > 0.02 ? <Tag p={[Q.x + 0.12, Q.y, 0.5]} view={cam} dx={lerp(150, 190, ride)} dy={ride > 0.95 ? -10 : 0} on={pop(t, T.told)} size={lerp(44, 60, clamp01(heard))} bg="#BFE0F7">լիքն ենք</Tag> : null}
    </>
  );
};

// ================================================================ the ladder
const RUNG = (i: number) => 0.55 + 0.9 * i;
const NR = 8, TOP = RUNG(NR - 1) + 0.5;
const Cloudy: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}>{[[0, 0, 0, 0.3], [0.32, -0.05, 0.02, 0.24], [-0.32, -0.05, 0.02, 0.25], [0.6, -0.1, 0, 0.17], [-0.6, -0.1, 0, 0.17], [0.12, 0.12, -0.05, 0.22]].map(([x, y, z, r], i) => <Ball key={i} at={[x, y, z]} r={[r, r * 0.78, r * 0.85]} mat={clay("#FFFFFF", { rough: 0.95 })} shadow={false} />)}</group>;
const Ladder: React.FC<{ lit: number[]; children?: React.ReactNode }> = ({ lit, children }) => (
  <group>
    <RBox at={[0, -0.08, 0]} size={[7, 0.16, 3]} r={0.05} mat={clay("#A9C56A")} />
    {[-1, 1].map((s) => <Seg key={s} a={[s * 0.72, 0.0, 0]} b={[s * 0.72, TOP + 0.15, 0]} r={0.045} mat={clay("#B9834F", { rough: 0.7 })} />)}
    {Array.from({ length: NR }, (_, i) => { const k = r10(lit[i] ?? 0); return <RBox key={i} at={[0, RUNG(i) - 0.035, 0]} size={[1.5, 0.07, 0.4]} r={0.03} mat={clay(hexMix("#D3A06A", FULL, k), { rough: 0.6, emissive: FULL, glow: 0.35 * k })} />; })}
    {[[-1.4, 2.9, -1.4, 0.9], [1.5, 4.2, -1.6, 1.0], [-1.6, 5.6, -1.2, 0.95], [1.5, 6.7, -1.5, 0.85]].map(([x, y, z, s], i) => <Cloudy key={i} at={[x, y, z]} s={s} />)}
    <Cloudy at={[0, TOP + 0.05, 0]} s={1.35} />
    {children}
  </group>
);
// a small round messenger: ball, face, legs; arms as targets from its middle
const Imp: React.FC<{ at: V3; c: string; s?: number; yaw?: number; arms?: [V3, V3]; open?: number; smile?: number; look?: [number, number]; brow?: number; children?: React.ReactNode; cap?: string }> = ({ at, c, s = 1, yaw = 0, arms = [[-0.26, -0.02, 0.1], [0.26, -0.02, 0.1]], open = 0, smile = 0.7, look = [0, 0], brow = 0.3, children, cap }) => {
  const ink = gloss("#2B2530"), sm = r10(smile);
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      {[-1, 1].map((e) => <group key={e}><Seg a={[e * 0.07, 0.16, 0]} b={[e * 0.075, 0.04, 0]} r={0.014} mat={ink} /><RBox at={[e * 0.08, 0.026, 0.02]} size={[0.075, 0.052, 0.12]} r={0.023} mat={clay("#FFFFFF", { rough: 0.5 })} /></group>)}
      <group position={[0, 0.33, 0]}>
        <Ball at={[0, 0, 0]} r={[0.19, 0.2, 0.18]} mat={gloss(c, { rough: 0.4 })} />
        {[-1, 1].map((e) => <group key={e} position={[e * 0.065 + 0.018 * look[0], 0.035 + 0.018 * look[1], 0.166]}><Ball at={[0, 0, 0]} r={[0.026, 0.034, 0.014]} mat={clay("#FFFFFF")} shadow={false} /><Ball at={[0.006 * look[0], 0.008 * look[1], 0.01]} r={[0.015, 0.021, 0.01]} mat={ink} shadow={false} /><Seg a={[-e * 0.025, 0.052 + 0.02 * brow, 0]} b={[e * 0.025, 0.056 + 0.02 * brow, -0.006]} r={0.0065} mat={ink} shadow={false} /></group>)}
        {open > 0.05 ? <Ball at={[0, -0.055, 0.17]} r={[0.034, 0.008 + 0.034 * open, 0.014]} mat={gloss("#5A1B2A")} shadow={false} /> : <group position={[0, -0.05, 0.176]}><Tube name={`ds-im${sm}`} pts={[[-0.04, 0.014 * sm, -0.006], [0, -0.018 * sm, 0], [0.04, 0.014 * sm, -0.006]]} r={0.007} mat={ink} shadow={false} /></group>}
        {arms.map((h, i) => <group key={i}><Rod a={[(i ? 1 : -1) * 0.17, -0.02, 0.02]} b={h} r={0.014} mat={ink} /><Ball at={h} r={0.034} mat={clay("#FFFFFF", { rough: 0.5 })} /></group>)}
        {cap ? <><mesh position={[0, 0.13, -0.01]} material={clay(cap)} castShadow><sphereGeometry args={[0.135, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh><Ball at={[0, 0.135, 0.12]} r={[0.1, 0.012, 0.07]} mat={clay(cap)} /></> : null}
        {children}
      </group>
    </group>
  );
};
const HORN: [number, number][] = [[0.018, 0], [0.026, 0.07], [0.05, 0.15], [0.1, 0.22], [0.108, 0.225], [0.098, 0.228], [0.04, 0.14], [0, 0.13]];
const Climb: React.FC<ShotP> = ({ t, T }) => {
  const l0 = smooth((t - T.lowest + 0.1) / 0.35), l1 = smooth((t - T.horm.start - 0.15) / 0.35), up = smooth((t - T.horm.start) / 1.0);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.35, 0], h: 2.6, yaw: -0.24, pitch: -0.04 }, { at: T.but2, dur: 1.5, c: [0, 3.9, 0], h: 8.7, yaw: -0.1, pitch: -0.03 }, { at: T.lowest - 0.35, dur: 0.95, c: [0, 0.92, 0], h: 2.05, yaw: 0.14, pitch: 0.05 }, { at: T.horm.start, dur: 1.1, c: [0, 1.75, 0], h: 2.05, yaw: -0.12, pitch: 0.03 }]);
  const wave = t < T.ladder + 0.8, hop = 0.03 * Math.abs(Math.sin(t * 5));
  return (
    <>
      <Studio view={cam} at={[0, 1.8, 0]} area={5} floor={false} bg="#DDEFF7">
        <Ladder lit={[l0, l1]}>
          <Tummy at={[-0.06, RUNG(0) + 0.62 * 0.68 + hop * l0, 0.06]} s={0.68} k={1} limbs face={{ look: [0, wave ? 1 : 0], smile: l0 > 0.5 ? 0.9 : 0.2, brow: 0.6, eyes: 1 }} arms={[[-0.42, 0.12 + 0.3 * l0, 0.2], [0.66, 0.12 + 0.3 * l0 + 0.06 * Math.sin(t * 9) * l0, 0.2]]} />
          <Imp at={[-0.36, RUNG(1) + hop * up, 0.05]} c={GHREL} s={0.98} yaw={0.15} look={[0.2, up > 0.5 ? 0.6 : 1]} cap="#4E33A3" />
          <Imp at={[0.36, RUNG(1) + (0.03 - hop) * up, 0.05]} c={LEPT} s={0.98} yaw={-0.15} look={[-0.2, up > 0.5 ? 0.6 : 1]} cap="#2F7D47" />
          <BrainToy at={[0, TOP + 0.24, 0.12]} pose={{ face: { look: [0, -1], smile: 0.8 }, arms: [[-0.42, 0.3 + 0.08 * Math.sin(t * 8), 0.1], [0.5, -0.12, 0.12]] }} />
        </Ladder>
      </Studio>
      <Tag p={[0, RUNG(0) - 0.035, 0.2]} view={cam} dy={78} on={pop(t, T.lowest + 0.1) * (1 - ramp(t, T.horm.start + 0.1, 0.3))} size={54} bg="#BFE0F7">ստամոքսի ձգում</Tag>
      <Tag p={[0, RUNG(1) + 1.02, 0.2]} view={cam} on={pop(t, T.hormW - 0.05)} size={58} bg="#BFE0F7">հորմոններ</Tag>
    </>
  );
};

// ================================================================ ghrelin, leptin, the judge
const arc = (u: number, a: V3, b: V3, h: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + h * 4 * u * (1 - u), lerp(a[2], b[2], u)];
const Ghrelin: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.ghrel - 0.45) / 0.85), landed = u >= 1, shout = smooth((t - T.eat + 0.15) / 0.2), growl = bump(t, T.ghrel - 0.2, 0.7) + bump(t, T.empty, 0.6);
  const cam = shotAt(t, [{ at: 0, c: [-0.12, 0.72, 0], h: 1.95, yaw: -0.2, pitch: 0.07 }, { at: T.ghrel - 0.2, dur: 3.4, c: [0.0, 0.76, 0], h: 1.75, yaw: 0.12 }]);
  const p = landed ? [0.34, 0, 0.12] as V3 : arc(u, [-0.36, 0.86, 0], [0.34, 0, 0.12], 0.32), sq = 1 + 0.14 * bump(t, T.ghrel + 1.3, 0.25);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={1.9}>
        <Tummy at={[-0.52 + 0.012 * growl * Math.sin(t * 50), 0.8, -0.05]} s={1.28} k={0.12 + 0.05 * growl} limbs face={{ eyes: 0.85, smile: -1, worry: 1, look: [landed ? 1 : 0.4, landed ? 0 : 0.9], open: 0.5 * growl }} arms={[[-0.12, -0.16, 0.24], [0.3, -0.16, 0.26]]} />
        {t > T.ghrel + 0.25 ? (
          <group position={p} scale={[1.15 * sq, 1.15 / sq, 1.15 * sq]}>
            <Imp at={[0, 0, 0]} c={GHREL} yaw={landed ? 0.35 : 0.8} cap="#4E33A3" open={landed ? 0.25 + 0.75 * shout * (0.6 + 0.4 * Math.sin(t * 16)) : 0.6} look={[0.2, 0.6]} brow={0.8} arms={[[-0.28, 0.14 - 0.1 * shout, 0.06], [0.17, 0.02, 0.2]]}>
              <group position={[0.12, 0.0, 0.2]} rotation={[0.3, 0, lerp(-0.9, -0.35, shout)]}><Lathe at={[0, 0, 0]} name="ds-horn" pts={HORN} mat={gloss("#FFFFFF", { side: THREE.DoubleSide })} /><mesh position={[0, 0.224, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss(GHREL)}><torusGeometry args={[0.104, 0.009, 10, 36]} /></mesh></group>
            </Imp>
          </group>
        ) : null}
        {shout > 0.05 ? [0, 1].map((i) => { const q = ((t - T.eat) * 1.5 + i * 0.5) % 1; return q < 0 ? null : <Arcs key={i} at={[0.68 + 0.12 * q, 0.86 + 0.3 * q, 0.3]} dir={[0.38, 0.92, 0]} s={0.24 + 0.2 * q} k={1 - q} />; }) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.ghrel + 0.1)} size={58} bg="#DCD0FA">գրելին</Tag>
      <Tag x={690} y={430} on={pop(t, T.eat - 0.02)} size={96} bg="#FFFFFF" line={GHREL}>կեր</Tag>
    </>
  );
};
const JARS = ["#D8402F", "#E88A2E", "#6E9A3A", "#7B3F8E", "#E2B23A", "#C2453C"];
const pantryGeo = () => build("ds-pantry", () => [0, 1, 2].flatMap((r): Part[] => [{ g: BX(2.5, 0.05, 0.34, 0.01), c: "#B9834F", at: [0, r * 0.52, 0] }, ...Array.from({ length: 9 }, (_, i): Part[] => { const x = -1.12 + i * 0.28, c = JARS[(i * 2 + r * 3) % JARS.length], h = 0.24 + 0.05 * ((i + r) % 2); return [{ g: CY(0.1, h, 18), c, at: [x, r * 0.52 + 0.025 + h / 2, 0.02] }, { g: CY(0.1, 0.03, 18, 0.075), c: "#EAF2F2", at: [x, r * 0.52 + 0.04 + h, 0.02] }, { g: CY(0.083, 0.035, 18), c: (i + r) % 2 ? "#F4EBDD" : "#E9C46A", at: [x, r * 0.52 + 0.07 + h, 0.02] }]; }).flat()]).concat([{ g: BX(0.06, 1.75, 0.36, 0.01), c: "#A06B45", at: [-1.28, 0.62, 0] }, { g: BX(0.06, 1.75, 0.36, 0.01), c: "#A06B45", at: [1.28, 0.62, 0] }, { g: BX(2.62, 0.06, 0.38, 0.01), c: "#A06B45", at: [0, 1.5, 0] }]));
const FatCell: React.FC<{ at: V3; r: number; t: number; id: number; happy?: number }> = ({ at, r, t, id, happy = 0 }) => {
  const b = 0.02 * Math.sin(t * 2.2 + id * 2), ink = gloss("#2B2530");
  return (
    <group position={[at[0], at[1] + r, at[2]]} scale={[r * (1 + b), r * (1 - b), r]}>
      <Ball at={[0, 0, 0]} r={[1.04, 1, 0.95]} mat={gloss("#FFE9B4", { rough: 0.3 })} />
      <Ball at={[0.42, 0.5, 0.62]} r={[0.16, 0.13, 0.08]} mat={clay("#E9A9A0")} shadow={false} />
      {[-1, 1].map((e) => <Seg key={e} a={[e * 0.17 - 0.08, 0.1, 0.93]} b={[e * 0.17 + 0.08, 0.1 + 0.02 * e, 0.92]} r={0.03} mat={ink} shadow={false} />)}
      <group position={[0, -0.12, 0.945]} scale={1.9}><Tube name={`ds-fm${r10(0.6 + 0.4 * happy)}`} pts={[[-0.07, 0.02, -0.01], [0, -0.03, 0.004], [0.07, 0.02, -0.01]]} r={0.014} mat={ink} shadow={false} /></group>
    </group>
  );
};
const Leptin: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.fat + 0.1) / 0.8), landed = u >= 1, show = smooth((t - T.stores + 0.15) / 0.3);
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 0.78, 0], h: 2.05, yaw: 0.2, pitch: 0.06 }, { at: T.lept - 0.2, dur: 4.4, c: [0.02, 0.84, 0], h: 1.88, yaw: -0.12 }]);
  const p = landed ? [0.55, 0, 0.35] as V3 : arc(u, [-0.18, 0.5, -0.05], [0.55, 0, 0.35], 0.5);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2}>
        <Built g={pantryGeo()} at={[0, 0.16, -0.75]} />
        <FatCell at={[-0.72, 0, 0.12]} r={0.33} t={t} id={0} happy={show} /><FatCell at={[-0.08, 0, 0.02]} r={0.29} t={t} id={1} happy={show} /><FatCell at={[-0.4, 0.53, -0.1]} r={0.28} t={t} id={2} happy={show} />
        {t > T.lept + 0.5 ? <Imp at={p} c={LEPT} s={1.15} yaw={landed ? -0.25 : 0.3} cap="#2F7D47" smile={1} open={landed && t > T.stores - 0.1 ? 0.5 * Math.abs(Math.sin(t * 9)) : 0} look={[-0.2, 0.5]} brow={0.7} arms={[[-0.15, lerp(-0.04, 0.27, show), 0.2], [0.15, lerp(-0.04, 0.27, show), 0.2]]}>
          <group position={[0, lerp(-0.1, 0.24, show), 0.2]} scale={0.8}><mesh position={[0, 0.11, 0]} material={gloss("#E88A2E")} castShadow><cylinderGeometry args={[0.1, 0.1, 0.22, 28]} /></mesh><mesh position={[0, 0.235, 0]} material={clay("#F4EBDD")} castShadow><cylinderGeometry args={[0.088, 0.088, 0.04, 28]} /></mesh></group>
        </Imp> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.lept + 0.1)} size={58} bg="#CDEBD3">լեպտին</Tag>
      <Tag x={665} y={420} on={pop(t, T.stores - 0.02)} size={78} bg="#FFFFFF" line={LEPT}>պաշար կա</Tag>
    </>
  );
};
const Judge: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.78, 0], h: 2.05, yaw: -0.25, pitch: 0.05 }, { at: T.last - 0.1, dur: 1.9, c: [0, 0.86, 0], h: 1.7, yaw: 0.08 }]);
  const lift = smooth((t - T.judge + 0.65) / 0.35), hit = clamp01((t - T.judge - 0.02) / 0.1), a = lerp(-0.3 + 0.8 * lift, -2.0, hit), sh = hit >= 1 ? 0.012 * Math.exp(-(t - T.judge) * 9) * Math.sin(t * 60) : 0;
  const h: V3 = [0.4, lerp(0.02 + 0.24 * lift, -0.18, hit), 0.3];
  return (
    <Studio view={cam} at={[0, 0.6, 0]} area={2}>
      <group position={[0, sh, 0]}>
        <RBox at={[0, 0.27, 0]} size={[1.35, 0.54, 0.5]} r={0.03} mat={clay("#9A6238", { rough: 0.6, coat: 0.2 })} />
        <RBox at={[0, 0.56, 0.02]} size={[1.5, 0.06, 0.6]} r={0.02} mat={clay("#B9804A", { rough: 0.5, coat: 0.3 })} />
        {[-0.42, 0, 0.42].map((x) => <RBox key={x} at={[x, 0.27, 0.25]} size={[0.34, 0.36, 0.02]} r={0.008} mat={clay("#B07848")} />)}
        <BrainToy at={[0, 0.42, -0.12]} scale={0.98} pose={{ arms: [[-0.4, -0.1, 0.34], h], face: { smile: hit > 0 ? 0.6 : 0.1, brow: hit > 0 ? 0.2 : -0.3, look: t < T.judge - 0.6 ? [0.8 * Math.sin((t - T.last) * 5), -0.6] : [0, 0] } }} />
        {/* the gavel */}
        <group position={[0.4, 0.42 + 0.98 * (0.52 + h[1]), 0.19]} rotation={[0.2, 0, a]}><Seg a={[0.02, -0.06, 0]} b={[-0.02, 0.17, 0]} r={0.013} mat={clay("#7A4A2A")} /><mesh position={[-0.02, 0.19, 0]} rotation={[0, 0, Math.PI / 2]} material={clay("#8A5430", { rough: 0.5, coat: 0.3 })} castShadow><cylinderGeometry args={[0.052, 0.052, 0.16, 28]} /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[-0.02 + s * 0.062, 0.19, 0]} rotation={[0, 0, Math.PI / 2]} material={metal("#E0B04A")}><cylinderGeometry args={[0.055, 0.055, 0.018, 28]} /></mesh>)}</group>
      </group>
      <Imp at={[-0.82, 0, 0.42]} c={GHREL} s={1.1} yaw={0.75} cap="#4E33A3" look={[0.6, 0.9]} smile={0.2} /><Imp at={[0.86, 0, 0.42]} c={LEPT} s={1.1} yaw={-0.75} cap="#2F7D47" look={[-0.6, 0.9]} smile={0.2} />
      {hit > 0.5 ? [0, 1, 2, 3, 4].map((i) => { const q = clamp01((t - T.judge - 0.06) / 0.5), b = -0.3 + i * 0.95; return q >= 1 ? null : <Rod key={i} a={[0.57 + (0.12 + 0.16 * q) * Math.cos(b), 0.62 + (0.1 + 0.16 * q) * Math.sin(b), 0.36]} b={[0.57 + (0.2 + 0.2 * q) * Math.cos(b), 0.62 + (0.17 + 0.2 * q) * Math.sin(b), 0.36]} r={0.012} mat={clay("#FFC93C", { emissive: "#FFB300", glow: 0.6 })} shadow={false} />; }) : null}
    </Studio>
  );
};

// ================================================================ Oxford, 1981: eight foods
const X8 = (i: number) => (i - 3.5) * 0.25;
const LY = 0.86, EAT = 2, HT = 0.37;
const LABF: FoodK[] = ["cheese", "bread", "drum", "salad", "apple", "cookie", "cup", "grapes"];
const oxfordGeo = () => build("ds-ox", () => {
  const S = "#E9CF9F", D = "#D3B47F", p: Part[] = [{ g: CY(0.23, 0.2, 24), c: S, at: [0, 0.1, 0] }, { g: CY(0.2, 0.24, 24), c: S, at: [0, 0.32, 0] }, { g: CY(0.215, 0.03, 24), c: D, at: [0, 0.455, 0] }, { g: LS(), c: "#8FA3A0", at: [0, 0.46, 0], s: [0.175, 0.2, 0.175] }, { g: CY(0.035, 0.1, 12), c: S, at: [0, 0.69, 0] }, { g: CY(0.036, 0.07, 12, 0.002), c: "#8FA3A0", at: [0, 0.77, 0] }];
  for (let i = 0; i < 12; i++) p.push({ g: CY(0.014, 0.22, 8), c: "#F6E3BC", at: [0.205 * Math.cos((i * Math.PI) / 6), 0.32, 0.205 * Math.sin((i * Math.PI) / 6)] });
  for (const [x, h] of [[-0.52, 0.5], [-0.36, 0.34], [0.4, 0.4], [0.56, 0.62]]) p.push({ g: BX(0.13, h, 0.1), c: x < 0 ? S : D, at: [x, h / 2, -0.05] }, { g: CY(0.075, 0.28, 8, 0.001), c: "#B79A6B", at: [x, h + 0.13, -0.05] }, ...[-1, 1].map((s): Part => ({ g: CY(0.014, 0.12, 6, 0.001), c: "#B79A6B", at: [x + s * 0.058, h + 0.05, 0] })));
  p.push({ g: BX(1.5, 0.12, 0.06), c: D, at: [0, 0.06, -0.1] });
  return p;
});
const LabRoom: React.FC = () => (
  <>
    <RBox at={[0, 2.2, -1.75]} size={[12, 4.6, 0.1]} r={0.02} mat={clay("#DCE9EA", { rough: 0.95 })} shadow={false} />
    <RBox at={[0, -0.05, 5.75]} size={[12, 0.1, 16.5]} r={0.02} mat={clay("#C9D3D8", { rough: 0.6 })} />
    <group position={[0.34, 1.62, -1.68]}>
      <RBox at={[0, 0.3, 0]} size={[1.36, 1.02, 0.03]} r={0.01} mat={clay("#BFE0F4", { emissive: "#BFE0F4", glow: 0.35 })} shadow={false} />
      <Built g={oxfordGeo()} at={[0, -0.18, 0.04]} scale={[1.02, 1.02, 0.12]} />
      {[[0, 0.82, 1.46, 0.07], [0, -0.22, 1.5, 0.08], [-0.7, 0.3, 0.07, 1.1], [0.7, 0.3, 0.07, 1.1], [-0.24, 0.3, 0.035, 1.02], [0.24, 0.3, 0.035, 1.02]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.07]} size={[w, h, 0.07]} r={0.012} mat={clay("#FFFFFF")} />)}
    </group>
  </>
);
const TASTER: ToyLook = { top: "#8FA9CF", hair: "#8A5A35", style: "short", logo: false };
const Scientist: React.FC<{ at: V3; yaw: number; t: number; nod?: number }> = ({ at, yaw, t, nod = 0 }) => {
  const pose: ToyPose = { arms: [{ to: [-0.1, 1.06, 0.3], pole: [-1, -0.7, 0] }, { to: [0.13, 1.04 + 0.012 * Math.sin(t * 9), 0.32], pole: [1, -0.7, 0] }], head: { pitch: 0.18 + 0.05 * nod, yaw: 0.12 * Math.sin(t * 0.9) }, face: { smile: 0.6, look: [0, -0.3] } };
  return (
    <Person at={at} yaw={yaw} look={{ top: "#FFFFFF", hair: "#7A3E2B", style: "bun", logo: false, legs: "#4A5578" }} pose={pose} onHead={<Glasses />} onTorso={<CoatFront shirt="#8A78A8" />} hands={[{ i: 1, dir: [-0.6, 0.1, 0.6], up: [0, 1, -0.4], pose: "fist" }]}>
      <CoatSkirt />
      <group position={[-0.02, 1.08, 0.37]} rotation={[-0.75, 0, 0]}><RBox at={[0, 0, 0]} size={[0.24, 0.32, 0.016]} r={0.008} mat={clay("#A87B52")} /><RBox at={[0, -0.005, 0.011]} size={[0.2, 0.27, 0.006]} r={0.002} mat={clay("#FFFFFF")} />{[0, 1, 2, 3].map((i) => <Heart key={i} at={[-0.06, 0.085 - i * 0.055, 0.018]} s={0.016} />)}{[0, 1, 2, 3].map((i) => <RBox key={i} at={[0.025, 0.085 - i * 0.055, 0.016]} size={[0.1, 0.008, 0.002]} r={0.001} mat={clay("#A6A0B0")} shadow={false} />)}<Seg a={[0.1, -0.02, 0.03]} b={[0.17, 0.09, 0.08]} r={0.006} mat={gloss("#D7263D")} /></group>
    </Person>
  );
};
// how the eight hearts stand: appear in turn, are rated again, then the eaten one sinks far, the others a little
const Row: React.FC<{ t: number; T: Tm; done?: boolean }> = ({ t, T, done }) => {
  const d = done ? 1 : smooth((t - T.fell + 0.15) / 0.9), left = done ? 0 : 1 - clamp01((t - T.ate) / 1.1);
  return (
    <>
      <Table at={[0, 0, 0]} w={2.24} d={0.5} h={LY} color="#FFFFFF" />
      {LABF.map((k, i) => {
        const e = i === EAT, on = done ? 1 : pop(t, T.rate + 0.02 + i * 0.13), again = done ? 0 : bump(t, T.again + i * 0.09, 0.35), fly = done && !e ? 0.12 * bump(t, T.uneaten + 0.05 * i, 0.7) : 0;
        return <group key={i}>{e && !done && t > T.ate - 0.35 && t < T.one + 0.15 ? <Plate at={[X8(i), LY, 0.04]} /> : <Food k={k} at={[X8(i), LY, 0.04]} left={e ? left : 1} />}
          <Balloon at={[X8(i) + 0.0, LY + 0.02, -0.1]} h={e ? lerp(HT, 0.13, d) : lerp(HT, HT - 0.05, d)} t={t} id={i} s={0.094 * (1 + 0.28 * again + fly)} on={on} sad={e ? 0.9 * d : 0} /></group>;
      })}
    </>
  );
};
const Lab: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.22, -0.2], h: 2.6, yaw: -0.24, pitch: 0.08 }, { at: T.exp.start, dur: 3.0, c: [0, 1.16, -0.1], h: 2.08, yaw: 0.06 }, { at: T.then - 0.15, dur: 0.9, c: [X8(EAT) + 0.04, 1.26, -0.3], h: 1.12, yaw: 0.16, pitch: 0.06 }, { at: T.again - 0.15, dur: 0.9, c: [0, 1.12, -0.05], h: 2.04, yaw: -0.05 }, { at: T.fell, dur: 5, c: [0, 1.1, 0], h: 1.96, yaw: 0.05 }]);
  const bite = smooth((t - T.ate + 0.45) / 0.4) * (1 - smooth((t - T.one - 0.05) / 0.35)), i = clamp01((t - T.rate) / 1.3), chew = t > T.ate && t < T.again + 0.4 ? Math.abs(Math.sin(t * 9)) : 0, g = 1 - clamp01((t - T.ate - 0.1) / 1.1);
  const hand: V3 = [lerp(-0.12, -0.075, bite), lerp(0.98, 1.36, bite), lerp(0.42, 0.29, bite)], x = X8(EAT), d = smooth((t - T.fell + 0.15) / 0.9);
  const face: ToyPose["face"] = t > T.fell ? { smile: -0.1, brow: 0.3, worry: 0.7, eyes: 0.8, look: [-0.1, -0.9], blush: 0.5 } : bite > 0.5 ? { open: 0.25 + 0.5 * chew, eyes: 0.25, smile: 1, brow: 0.8, worry: 0.3, blush: 0.7 } : { smile: 0.9, brow: 0.4, worry: 0.15, look: [t < T.then ? lerp(-0.8, 0.9, i) : 0, -0.8], blush: 0.4 };
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg="#DCE9EA">
        <LabRoom />
        <Person at={[x, 0, -0.62]} look={TASTER} pose={{ lean: 0.05, arms: [{ to: hand, pole: [-1, -0.7, 0] }, { to: [0.2, 0.92, 0.36], pole: [1, -0.6, 0] }], head: { pitch: 0.1 }, face }} hands={[{ i: 0, dir: [0.35, 0.9, 0.2], up: [-0.4, 0.1, 0.9], pose: "fist" }]}>
          {bite > 0.05 && t > T.ate - 0.35 && t < T.one + 0.15 ? <group position={[hand[0] + 0.04, hand[1] + 0.1, hand[2] + 0.005]} rotation={[0, 0, Math.PI / 2 + 0.35]}><group rotation={[0, Math.PI, 0]}><Food k="drum" at={[0, -0.04, 0]} s={1.35} plate={false} left={g} /></group></group> : null}
        </Person>
        <Scientist at={[0.76, 0, -0.78]} yaw={-0.42} t={t} />
        <Level x0={-1.05} x1={1.05} y={LY + 0.02 + HT} z={-0.13} on={smooth((t - T.again) / 0.6)} />
        <Row t={t} T={T} />
        {d > 0.05 ? <Arrow3 a={[x + 0.13, LY + 0.02 + HT, 0.02]} d={[0, -0.24, 0]} color={WANT} k={d} r={0.014} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.exp.start + 0.35) * (1 - ramp(t, T.then - 0.2, 0.3))} size={58}>Օքսֆորդ, 1981</Tag>
      <Tag p={[x, LY - 0.17, 0.27]} view={cam} on={pop(t, T.fell - 0.1)} size={50} bg="#F9C6DA">կերածը</Tag>
      <Tag p={[X8(5.3), LY - 0.17, 0.27]} view={cam} on={pop(t, T.others - 0.1)} size={50}>մյուս յոթը</Tag>
    </>
  );
};

// ================================================================ khorovats against gata, savoury against sweet
const SIT = (o: ToyPose): ToyPose => ({ hip: -0.335, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], ...o });
const Appeal: React.FC<ShotP> = ({ t, T }) => {
  const d = smooth((t - T.had + 0.1) / 0.9), left = 1 - clamp01((t - T.spec.start - 0.2) / 2.4), eatU = t < T.had ? 0.5 - 0.5 * Math.cos((t - T.spec.start) * 5.2) : 0;
  const L = during(t, T.khor2 - 0.1, T.gata2 - 0.25, 0.3), R = smooth((t - T.gata2 + 0.25) / 0.4), y0 = 0.78, h0 = 0.56;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.2, yaw: 0.12, pitch: 0.1 }, { at: T.spec.start, dur: 4, c: [0, 1.02, 0], h: 2.05, yaw: -0.06 }, { at: T.khor2 - 0.3, dur: 0.8, c: [-0.36, 1.06, 0.1], h: 1.45, yaw: -0.12 }, { at: T.gata2 - 0.3, dur: 0.9, c: [0.36, 1.08, 0.1], h: 1.4, yaw: 0.14 }]);
  const hx = lerp(-0.26, -0.06, eatU), pose = SIT({ lean: -0.04 - 0.08 * d, arms: [{ to: [hx, lerp(0.84, 1.14, eatU), lerp(0.4, 0.26, eatU)], pole: [-1, -0.6, 0] }, { to: [0.18, 0.82, 0.34], pole: [1, -0.5, 0] }], head: { yaw: -0.5 * L + 0.55 * R, pitch: 0.06 },
    face: { look: [-0.7 * L + 0.7 * R, -0.5 * (L + R)], smile: R > 0.5 ? 1 : d > 0.5 ? -0.3 : 0.8, worry: R > 0.5 ? 0 : 0.5 * d, brow: R > 0.5 ? 0.8 : 0.1, eyes: R > 0.5 ? 1 : d > 0.5 ? 0.55 : 0.8, open: eatU > 0.7 ? 0.5 : 0, blush: 0.7 } });
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.4} floor={false}>
        <Room z={-1.5} />
        <Chair at={[0, 0, -0.32]} color="#A5714A" />
        <Person at={[0, 0, -0.32]} look={HERO} pose={pose} onTorso={<Belly />} onHead={<Puffed k={eatU < 0.4 && t < T.had ? 0.6 : 0} />} hands={[{ i: 0, dir: [0.55, 0.65, 0.3], up: [-0.3, 0.3, 0.9], pose: "fist" }, { i: 1, dir: [-0.5, -0.1, 0.8], up: [0, 1, 0.1], pose: "flat" }]}>{t < T.had ? <RBox at={[hx + 0.05, lerp(0.84, 1.14, eatU) + 0.085, lerp(0.4, 0.26, eatU) + 0.05]} size={[0.07, 0.06, 0.065]} r={0.02} mat={clay(MEAT[0], { rough: 0.5, coat: 0.35 })} /> : null}</Person>
        <Cloth at={[0, 0, 0.36]} w={2.3} d={0.62} />
        <Food k="khor" at={[-0.6, 0.745, 0.36]} s={1.75} left={left} yaw={0.15} />
        <Plate at={[0.6, 0.745, 0.36]} s={2.1} /><Gata at={[0.6, 0.768, 0.36]} s={0.95} glow={0.3 + 0.6 * R} />
        {R > 0.05 ? <Soft color="#FFD257" pts={[{ p: [0.6, 0.85, 0.25], r: 0.42, a: 0.45 * R }]} /> : null}
        <Level x0={-0.86} x1={-0.34} y={y0 + h0} z={0.24} on={smooth((t - T.partly) / 0.5)} /><Level x0={0.34} x1={0.86} y={y0 + h0} z={0.24} on={smooth((t - T.partly) / 0.5)} />
        <Balloon at={[-0.6, y0, 0.3]} h={lerp(h0, 0.2, d)} s={0.155} t={t} sad={0.9 * d} on={pop(t, T.spec.start + 0.1)} />
        <Balloon at={[0.6, y0, 0.3]} h={lerp(h0, h0 - 0.075, d)} s={0.155 * (1 + 0.1 * bump(t, T.kept - 0.1, 0.6))} t={t} id={2} on={pop(t, T.spec.start + 0.25)} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.spec.start + 0.3) * (1 - ramp(t, T.khor2 - 0.35, 0.3))} size={43}>զգայական-սպեցիֆիկ հագեցում</Tag>
      <Tag x={540} y={338} on={pop(t, T.partly) * (1 - ramp(t, T.stomF - 0.2, 0.3))} size={50} bg="#FFE08A">մասամբ</Tag>
      <Peep x={540} y={965} w={250} h={250} round line={FULL} on={pop(t, T.stomF - 0.1) * (1 - ramp(t, T.khor2 - 0.35, 0.25))} bg="#FBE6D6" view={{ pos: [0.02, 0.05, 4], look: [0.02, 0.03, 0], fov: 18.5 }} at={[0, 0, 0]} area={1}><Tummy at={[0, 0, 0]} k={1} face={{ eyes: 0.5, smile: 0.2, worry: 0.4 }} /></Peep>
      <Tag x={760} y={1035} on={pop(t, T.stomF + 0.45) * (1 - ramp(t, T.khor2 - 0.35, 0.25))} size={52} bg="#BFE0F7">լիքն է</Tag>
    </>
  );
};
const SAV: FoodK[] = ["khor", "cheese", "olives", "sausage"], SWE: FoodK[] = ["gata", "baklava", "cup", "honey"];
const Groups: React.FC<ShotP> = ({ t, T }) => {
  const a = smooth((t - T.less + 0.1) / 0.8), b = smooth((t - T.little + 0.1) / 0.6), y0 = 0.77, h0 = 0.44, xs = (i: number) => 0.345 + 0.226 * i, r = smooth((t - T.sweetW + 0.4) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.0, 0.2], h: 1.75, yaw: -0.2, pitch: 0.12 }, { at: T.more, dur: 1.4, c: [-0.56, 0.98, 0.3], h: 1.2, yaw: -0.08 }, { at: T.sweetW - 0.45, dur: 0.9, c: [0.0, 1.0, 0.2], h: 2.1, yaw: 0.04 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.4} floor={false}>
        <Room z={-1.5} />
        <Chair at={[0, 0, -0.42]} color="#A5714A" />
        <Toy at={[0, 0, -0.42]} look={HERO} onTorso={<Belly />} pose={SIT({ lean: -0.06, arms: [{ to: [-0.17, 0.8, 0.27], pole: [-1, -0.5, -0.2] }, { to: [0.17, 0.8, 0.27], pole: [1, -0.5, -0.2] }], head: { yaw: lerp(-0.45, 0.5, r), pitch: 0.08 }, face: { look: [lerp(-0.7, 0.7, r), -0.5], smile: r > 0.5 ? 1 : -0.2 - 0.4 * a, brow: r > 0.5 ? 0.8 : 0.1, worry: r > 0.5 ? 0 : 0.6, eyes: r > 0.5 ? 1 : 0.7, blush: 0.7 } })} />
        <Cloth at={[0, 0, 0.36]} w={2.4} d={0.6} />
        <Level x0={-1.12} x1={-0.18} y={y0 + h0} z={0.24} on={smooth((t - T.more) / 0.5)} /><Level x0={0.18} x1={1.12} y={y0 + h0} z={0.24} on={smooth((t - T.sweetW + 0.3) / 0.5)} />
        {SAV.map((k, i) => <group key={k}><Food k={k} at={[-xs(i), 0.745, 0.42]} s={1.02} left={i ? 1 : 0} yaw={i ? 0 : 0.9} /><Balloon at={[-xs(i), y0, 0.3]} s={0.1} t={t} id={i} h={i ? lerp(h0, h0 - 0.17, a) : 0.13} sad={i ? 0.45 * a : 0.9} on={1} /></group>)}
        {SWE.map((k, i) => <group key={k}><Food k={k} at={[xs(i), 0.745, 0.42]} s={1.02} /><Balloon at={[xs(i), y0, 0.3]} s={0.1} t={t} id={i + 4} h={lerp(h0, h0 - 0.05, b)} on={1} /></group>)}
      </Studio>
      <Tag p={[-0.65, 0.6, 0.68]} view={cam} on={pop(t, T.salty - 0.1)} size={54} bg="#FFFFFF">աղի</Tag>
      <Tag p={[0.65, 0.6, 0.68]} view={cam} on={pop(t, T.sweetW - 0.05)} size={54} bg="#FFE08A">քաղցր</Tag>
    </>
  );
};

// ================================================================ variety: 48 people, four courses
const Cloche: React.FC<{ at: V3; up: number }> = ({ at, up }) => up >= 0.99 ? null : (
  <group position={[at[0], at[1] + 0.5 * up, at[2] - 0.1 * up]} rotation={[-0.4 * up, 0, 0]} scale={1 - smooth((up - 0.75) / 0.25)}>
    <mesh material={metal("#D5DAE0", { rough: 0.2 })} castShadow><sphereGeometry args={[0.19, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <Ball at={[0, 0.205, 0]} r={0.024} mat={metal("#E0B04A")} /><mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#E0B04A")}><torusGeometry args={[0.19, 0.009, 10, 48]} /></mesh>
  </group>
);
const P48 = Array.from({ length: 48 }, (_, i) => { const r = Math.floor(i / 8), c = i % 8; return { x: (c - 3.5) * 0.52 + (r % 2 ? 0.13 : -0.13), z: -0.4 - r * 0.62, y: r * 0.2, id: i + 3, yaw: 0.2 * (random(`y48${i}`) - 0.5) }; });
const COURSES: FoodK[] = ["soup", "salad", "drum", "cup"];
const Crowd: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.42, -1.2], h: 4.1, yaw: -0.16, pitch: 0.12 }, { at: T.vari.start, dur: 2.6, c: [0, 1.36, -1.0], h: 3.7, yaw: 0.05 }, { at: T.four - 0.45, dur: 1.0, c: [0, 0.98, 1.2], h: 2.1, yaw: 0.0, pitch: 0.24 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={4.4} floor={false} bg="#E9EFEA">
        <RBox at={[0, -0.05, 4]} size={[16, 0.1, 20]} r={0.02} mat={clay("#D8E0DA", { rough: 0.7 })} />
        {[1, 2, 3, 4, 5].map((r) => <RBox key={r} at={[0, r * 0.1 - 0.0, -0.4 - r * 0.62 - 0.9]} size={[4.9, r * 0.2, 2.4 - 0.0]} r={0.02} mat={clay("#C9D6CE")} />)}
        <Folk people={P48} hop={(i) => 0.05 * Math.max(0, Math.sin(t * 5 + i * 0.7))} />
        <Cloth at={[0, 0, 1.3]} w={2.05} d={0.6} />
        {COURSES.map((k, i) => { const up = smooth((t - T.four - 0.02 - i * 0.2) / 0.55), x = (i - 1.5) * 0.48; return <group key={k}><Food k={k} at={[x, 0.745, 1.34]} s={1.5} /><Cloche at={[x, 0.75, 1.34]} up={up} /></group>; })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.vari.start + 1.6) * (1 - ramp(t, T.when - 0.4, 0.3))} size={64}>48 մարդ</Tag>
    </>
  );
};
const Diner: React.FC<{ x: number; t: number; go: number; glad: number; look: ToyLook; foods: FoodK[]; left: number[] }> = ({ x, t, go, glad, look, foods, left }) => {
  const u = go * (0.5 - 0.5 * Math.cos(t * 6.4)), h: V3 = [lerp(-0.14, -0.045, u), lerp(0.84, 1.13, u), lerp(0.36, 0.27, u)];
  return (
    <group position={[x, 0, 0]}>
      <Chair at={[0, 0, -0.4]} color="#8A78A8" />
      <Person at={[0, 0, -0.4]} look={look} pose={SIT({ lean: glad > 0.5 ? 0.02 : -0.02, arms: [{ to: h, pole: [-1, -0.6, 0] }, { to: [0.15, 0.8, 0.34], pole: [1, -0.5, 0] }], head: { pitch: glad > 0.5 ? 0.04 : 0.2, roll: glad > 0.5 ? 0.05 * Math.sin(t * 6) : 0.12 }, face: glad > 0.5 ? { smile: 1, eyes: u > 0.5 ? 0.15 : 1, open: u > 0.75 ? 0.6 : 0, blush: 0.7, brow: 0.6 } : { smile: -0.6, eyes: 0.35, brow: -0.4, open: u > 0.8 ? 0.35 : 0, look: [0, -0.8] } })} hands={[{ i: 0, dir: [0.5, 0.75, 0.3], up: [-0.4, 0.2, 0.9], pose: "fist" }]}>
        <Seg a={[h[0] + 0.0, h[1] + 0.03, h[2] + 0.06]} b={[h[0] + 0.04, h[1] + 0.16, h[2] + 0.02]} r={0.006} mat={metal()} /><Ball at={[h[0] + 0.044, h[1] + 0.175, h[2] + 0.018]} r={[0.018, 0.024, 0.008]} mat={metal()} />
      </Person>
      <Table at={[0, 0, 0.02]} w={0.86} d={0.36} />
      {foods.map((k, i) => <group key={i}>{left[i] < 0.06 ? <Plate at={[(i - 1.5) * 0.205, 0.742, 0.05]} s={0.86} /> : <Food k={k} at={[(i - 1.5) * 0.205, 0.742, 0.05]} s={0.86} left={left[i]} />}</group>)}
    </group>
  );
};
const Two: React.FC<ShotP> = ({ t, T }) => {
  const g = smooth((t - T.sixty + 0.55) / 1.1), done = pop(t, T.sixty - 0.02);
  const cam = shotAt(t, [{ at: 0, c: [-0.35, 0.92, 0], h: 1.8, yaw: 0.14, pitch: 0.1 }, { at: T.when, dur: 2.2, c: [0, 0.92, 0], h: 2.25, yaw: 0.02 }, { at: T.sixty, dur: 5.5, c: [0, 0.92, 0], h: 2.15, yaw: -0.06 }]);
  const eatA = [0, 1, 2, 3].map((i) => 1 - clamp01((t - T.when - 0.4 - i * 0.75) / 0.7)), eatB = [0, 1, 2, 3].map((i) => (i < 2 ? 1 - clamp01((t - T.when - 0.4 - i * 1.3) / 1.2) : i === 2 ? 1 - 0.45 * clamp01((t - T.when - 3) / 1.5) : 1));
  const H = 0.82, col = (x: number, h: number, c: string) => g < 0.02 ? null : <group position={[x, 0, 0.36]}><RBox at={[0, (h * g) / 2 + 0.002, 0]} size={[0.2, Math.max(0.02, h * g), 0.2]} r={0.012} mat={gloss(c, { rough: 0.4 })} /></group>;
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.4} bg="#F3EFE6">
        <Diner x={-0.68} t={t} go={t < T.when + 4.2 ? 1 : 0.25} glad={1} look={HERO} foods={["soup", "salad", "drum", "cup"]} left={eatA} />
        <Diner x={0.68} t={t * 0.7} go={t < T.when + 3.2 ? 0.9 : 0.12} glad={0} look={{ top: "#8A78A8", hair: "#8A5A35", style: "short", logo: false }} foods={["pasta", "pasta", "pasta", "pasta"]} left={eatB} />
        {col(-0.115, H * 1.6, CAL)}{col(0.115, H, "#B9B2BE")}
        {done > 0.1 ? <Rod a={[-0.115, H * 1.6 * g + 0.01, 0.36]} b={[-0.115, 1.69, 0.36]} r={0.009} mat={clay(CAL)} shadow={false} /> : null}
        {done > 0.1 ? <Level x0={-0.24} x1={0.24} y={H + 0.004} z={0.48} on={clamp01(done)} /> : null}
      </Studio>
      <Tag p={[0, 1.75, 0.36]} view={cam} on={done} size={60} bg="#FFD9C4" line={CAL}>+60% կալորիա</Tag>
      <Tag x={278} y={1035} on={pop(t, T.diff - 0.4)} size={40}>4 տարբեր</Tag>
      <Tag x={742} y={1035} on={pop(t, T.whenS)} size={40}>4 անգամ նույնը</Tag>
    </>
  );
};
const stallGeo = () => build("ds-stall", () => {
  const p: Part[] = [{ g: BX(1.5, 0.06, 0.8, 0.01), c: "#B9834F", at: [0, 0.62, 0] }, { g: BX(1.5, 0.5, 0.05), c: "#A87B52", at: [0, 0.36, 0.36] }];
  for (const x of [-0.7, 0.7]) for (const z of [-0.36, 0.36]) p.push({ g: BX(0.06, z < 0 ? 2.05 : 1.85, 0.06), c: "#8A5A3A", at: [x, z < 0 ? 1.02 : 0.92, z] });
  for (let i = 0; i < 8; i++) p.push({ g: BX(0.195, 0.03, 1.02), c: i % 2 ? "#FFFFFF" : "#D9534F", at: [-0.683 + i * 0.195, 1.96, 0.02], rot: [0.2, 0, 0] });
  const C: [string[], number][] = [[["#E0402F", "#E85A35"], 0.05], [["#5FA341", "#7DBB4B"], 0.055], [["#F2A25C", "#F0B45C"], 0.052], [["#5A2F63", "#7B4FA3"], 0.045]];
  C.forEach(([cs, r], j) => { const x = -0.54 + j * 0.36; p.push({ g: BX(0.33, 0.1, 0.62, 0.01), c: "#D9B27C", at: [x, 0.7, 0.06], rot: [0.16, 0, 0] }); for (let i = 0; i < 24; i++) p.push({ g: LS(), c: cs[i % cs.length], at: [x - 0.1 + (i % 4) * 0.067, 0.78 + 0.02 * (i % 3) - 0.016 * (Math.floor(i / 4) - 2.5), -0.18 + Math.floor(i / 4) * 0.095], s: [r, r, r] }); });
  for (const [x, c] of [[-0.45, "#FFEFC2"], [0.05, "#B9682C"], [0.5, "#7FB0C9"]] as [number, string][]) p.push({ g: BX(0.3, 0.13, 0.18, 0.05), c, at: [x, 0.98, -0.3] });
  p.push({ g: BX(1.44, 0.04, 0.24), c: "#B9834F", at: [0, 0.9, -0.3] });
  return p;
});
const Shove: React.FC<ShotP> = ({ t, T }) => {
  const go = smooth((t - T.push + 0.35) / 2.0), x = lerp(-0.42, 0.22, go), step = Math.sin(t * 14) * (t > T.push - 0.3 ? 1 : 0.3), wob = 0.05 * Math.sin(t * 9);
  const cam = shotAt(t, [{ at: 0, c: [-0.2, 0.95, 0], h: 2.1, yaw: 0.75, pitch: 0.08 }, { at: T.dean, dur: 4.4, c: [0.12, 0.95, 0], h: 2.15, yaw: 0.45 }]);
  const pose: ToyPose = { lean: -0.2, twist: 0.15, feet: [{ p: [-0.09, 0.02 * Math.max(0, step), 0.3], pitch: -0.3 }, { p: [0.09, 0.02 * Math.max(0, -step), 0.14], pitch: -0.24 }], hip: -0.05, arms: [{ to: [-0.42, 1.08 + wob, 0.33], pole: [-0.6, -1, 0] }, { to: [0.42, 1.25 - wob, 0.24], pole: [0.6, -1, 0] }], head: { pitch: 0.1, yaw: -0.5 }, face: { smile: t > T.push + 0.8 ? 1 : 0.1, brow: 0.9, open: t > T.push - 0.1 && t < T.push + 0.8 ? 0.5 : 0, look: [-0.3, 0] } };
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.6} floor={false} bg="#EAF3E4">
        <RBox at={[0, -0.05, 5.5]} size={[12, 0.1, 17]} r={0.02} mat={clay("#DCC8A6", { rough: 0.95 })} />
        <group position={[1.12, 0, -0.5]} rotation={[0, -0.1, 0]}><Built g={stallGeo()} /></group>
        <Person at={[x, 0, 0.1]} yaw={Math.PI / 2} look={HERO} pose={pose} hands={[{ i: 0, dir: [-0.3, 1, 0.2], up: [-0.2, 0.1, -1], pose: "open" }, { i: 1, dir: [0.3, 1, 0.2], up: [0.2, 0.1, -1], pose: "open" }]} />
        <BrainToy at={[x - 0.66, 0.16, 0.12]} yaw={Math.PI / 2} scale={1.02} pose={{ roll: 0, hop: 0.02 * Math.abs(step), arms: [[-0.12, 0.08, 0.5], [0.12, 0.08, 0.5]], face: { smile: 0.9, brow: -0.6, look: [0, 0.4] } }} />
        <Soft color="#CDB68F" pts={Array.from({ length: 7 }, (_, i) => { const u = (t * 1.6 + i / 7) % 1; return { p: [x + 0.12 - 0.35 * u, 0.05 + 0.1 * u, 0.22 + 0.06 * (i % 3)] as V3, r: 0.05 + 0.1 * u, a: 0.5 * (1 - u) * (t > T.push - 0.2 ? 1 : 0.2) }; })} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.dean + 0.6)} size={56} bg="#D9F0E4">ենթադրություն</Tag>
    </>
  );
};
const LAMPSW = Array.from({ length: 26 }, (_, i) => { const u = (i / 25) * 2 - 1; return { p: [u * 2.4, 2.12 - 0.22 * Math.cos(u * Math.PI * 2.0), -1.9 - 0.2 * Math.cos(u * 3)] as V3, r: 0.034 }; });
const Wedding: React.FC<ShotP> = ({ t, T }) => {
  const rise = (a: number, d: number, k: number) => k * (smooth((t - a) / (d * 0.55)) - smooth((t - a - d * 0.62) / (d * 0.3)));
  const r = rise(T.maybe + 0.6, 0.95, 0.6) + rise(T.hard, 0.95, 1), strain = clamp01(r * 1.6);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.15, 0.2], h: 1.55, yaw: 0.1, pitch: 0.12 }, { at: T.maybe, dur: 2.6, c: [0, 1.12, 0], h: 2.3, yaw: -0.08, pitch: 0.16 }]);
  const pose: ToyPose = { hip: -0.335 + 0.2 * r, lean: 0.05 + 0.22 * r, feet: [{ p: [-0.13, 0, 0.3] }, { p: [0.13, 0, 0.3] }], arms: [{ to: [-0.3, 0.8, 0.35], pole: [-1, 0.2, -0.3] }, { to: [0.3, 0.8, 0.35], pole: [1, 0.2, -0.3] }], head: { pitch: -0.12 * r + 0.05, roll: 0.05 * strain * Math.sin(t * 40) },
    face: { eyes: strain > 0.4 ? 0.1 : 0.7, smile: strain > 0.4 ? -0.6 : 0.2, worry: 0.8, blush: 0.5 + 0.5 * strain, sweat: t * 0.7, brow: 0.2 } };
  const guests = useMemo(() => [[-1.0, -1.1], [-1.45, -1.3], [-1.9, -1.1], [-1.2, -1.75], [1.05, -1.1], [1.5, -1.3], [1.9, -1.05], [1.25, -1.75], [-1.7, -1.9], [1.75, -1.9]].map(([x, z], i) => ({ x, z, id: i + 60, yaw: x > 0 ? -0.5 : 0.5 })), []);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, -0.4]} area={3.2} floor={false}>
        <Room rug={false} z={-2.9} wall="#F3D9D2" floor="#C98F66" />
        <Folk people={guests} hop={(i) => 0.09 * Math.abs(Math.sin(t * 5.5 + i * 1.1))} />
        {/* the couple */}
        <Toy at={[-0.24, 0.12, -1.9]} yaw={0.12} look={{ top: "#2C3350", legs: "#2C3350", shoes: "#1E2236", hair: "#2C2430", style: "short", logo: false }} pose={{ arms: [{ swing: 0.1, bend: 0.3 }, { to: [0.24, 0.95, 0.16], pole: [1, -0.6, 0] }], face: { smile: 1, eyes: 0.9 } }} onTorso={<><RBox at={[0, 0.37, 0.132]} size={[0.1, 0.17, 0.03]} r={0.012} mat={clay("#FFFFFF")} /><Ball at={[0, 0.46, 0.152]} r={[0.035, 0.018, 0.012]} mat={clay("#D7263D")} /></>} />
        <Toy at={[0.26, 0.12, -1.9]} yaw={-0.12} look={{ top: "#FFFFFF", legs: "#FFFFFF", hair: "#6B3A2E", style: "bun", logo: false }} pose={{ arms: [{ to: [-0.24, 0.95, 0.16], pole: [-1, -0.6, 0] }, { to: [0.13, 1.0, 0.28], pole: [1, -0.6, 0] }], face: { smile: 1, eyes: 0.9, blush: 0.7 } }} onHead={<mesh position={[0, 0.02, -0.06]} material={clay("#FFFFFF", { opacity: 0.55, side: THREE.DoubleSide })}><cylinderGeometry args={[0.225, 0.34, 0.75, 32, 1, true, Math.PI * 0.62, Math.PI * 0.76]} /></mesh>}><Lathe at={[0, 0, 0]} name="ds-dress" pts={[[0, 0], [0.42, 0], [0.43, 0.03], [0.33, 0.35], [0.18, 0.8], [0.15, 0.88], [0, 0.88]]} mat={clay("#FFFFFF", { rough: 0.7 })} /><Swarm pts={[[0, 0], [0.04, 0.02], [-0.04, 0.02], [0, 0.05], [0.02, -0.03]].map(([x, y]) => ({ p: [0.12 + x, 1.06 + y, 0.33] as V3 }))} r={0.034} mat={clay("#EC5A92")} /></Toy>
        <Swarm pts={LAMPSW} mat={clay("#FFD257", { emissive: "#FFB81F", glow: 0.9 })} shadow={false} />
        <Chair at={[0, 0, -0.42]} color="#E9D3A8" />
        <Person at={[0, 0, -0.42]} look={HERO} pose={pose} onTorso={<Belly k={1.12} />} hands={[{ i: 0, dir: [-0.2, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [0.2, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }]} />
        <Cloth at={[0, 0, 0.48]} w={4.2} d={0.98} />
        <Built g={spreadGeo("wed", 4.0, [-0.3, 0.0, 0.3], 0.4)} at={[0, 0.74, 0.5]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.maybe - 0.02)} size={62} bg="#D9F0E4">գուցե</Tag>
    </>
  );
};

// ================================================================ mice
const QMARK: V3[] = [[-0.3, 0.56, 0], [-0.24, 0.82, 0], [0, 0.95, 0], [0.26, 0.82, 0], [0.28, 0.56, 0], [0.1, 0.36, 0], [0, 0.18, 0], [0, 0.02, 0]];
const QMark: React.FC<{ at: V3; s: number; c?: string; yaw?: number }> = ({ at, s, c = WANT, yaw = 0 }) => s <= 0.02 ? null : <group position={at} scale={s} rotation={[0, yaw, 0]}><Tube name="ds-q" pts={QMARK} r={0.09} mat={gloss(c)} /><Ball at={QMARK[0]} r={0.09} mat={gloss(c)} /><Ball at={QMARK[7]} r={0.09} mat={gloss(c)} /><Ball at={[0, -0.26, 0]} r={0.115} mat={gloss(c)} /></group>;
const FUR = "#B3ABBF", PINKY = "#F4B6BE";
// stands on its hind feet, 0.8 high at scale 1; arms: hand targets; fat: how full the belly is
const Mouse: React.FC<{ at: V3; yaw?: number; s?: number; t: number; arms?: [V3, V3]; fat?: number; eyes?: number; smile?: number; open?: number; look?: [number, number]; tilt?: number; brow?: number; children?: React.ReactNode }> = ({ at, yaw = 0, s = 1, t, arms = [[-0.13, 0.3, 0.2], [0.13, 0.3, 0.2]], fat = 1, eyes = 1, smile = 0.8, open = 0, look = [0, 0], tilt = 0, brow = 0, children }) => {
  const f = clay(FUR, { rough: 0.85 }), pk = clay(PINKY, { rough: 0.5 }), ink = gloss("#2B2530"), sm = r10(smile);
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      <Ball at={[0, 0.23, 0]} r={[0.19 * fat, 0.225, 0.18 * fat]} mat={f} /><Ball at={[0, 0.21, 0.052 * fat]} r={[0.15 * fat, 0.175, 0.15 * fat]} mat={clay("#F1EAEE", { rough: 0.9 })} />
      {[-1, 1].map((e) => <group key={e}><Ball at={[e * 0.11, 0.025, 0.14]} r={[0.045, 0.026, 0.085]} mat={pk} /><Seg a={[e * 0.13, 0.37, 0.06]} b={arms[e < 0 ? 0 : 1]} r={0.034} r2={0.024} mat={f} /><Ball at={arms[e < 0 ? 0 : 1]} r={0.032} mat={pk} /></group>)}
      <Tube name="ds-tail" pts={[[0, 0.07, -0.16], [0.14, 0.04, -0.27], [0.32, 0.05, -0.22], [0.42, 0.14, -0.12], [0.4, 0.25, -0.06]]} r={0.0155} mat={pk} />
      <group position={[0, 0.52, 0.05]} rotation={[0, 0, tilt]}>
        <Ball at={[0, 0, 0]} r={[0.155, 0.14, 0.15]} mat={f} /><Ball at={[0, -0.035, 0.11]} r={[0.085, 0.065, 0.1]} mat={f} /><Ball at={[0, -0.02, 0.212]} r={0.023} mat={gloss("#EC7F93")} />
        {[-1, 1].map((e) => <group key={e}><Ball at={[e * 0.135, 0.13, -0.015]} r={[0.11, 0.112, 0.03]} rot={[0, e * 0.25, 0.06 * Math.sin(t * 3 + e)]} mat={f} /><Ball at={[e * 0.138, 0.128, 0.012]} r={[0.076, 0.078, 0.018]} rot={[0, e * 0.25, 0]} mat={pk} shadow={false} />
          <Ball at={[e * 0.066 + 0.008 * look[0], 0.04 + 0.008 * look[1], 0.125]} r={[0.021, Math.max(0.004, 0.029 * eyes), 0.016]} mat={ink} shadow={false} />{eyes > 0.5 ? <Ball at={[e * 0.066 + 0.006, 0.05, 0.14]} r={0.0062} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} /> : null}
          <Seg a={[e * 0.045, 0.087 + 0.015 * brow, 0.125]} b={[e * 0.09, 0.083 + 0.015 * brow, 0.112]} r={0.005} mat={ink} shadow={false} />
          {[-0.2, 0.05, 0.3].map((q) => <Seg key={q} a={[e * 0.06, -0.035, 0.17]} b={[e * 0.2, -0.045 + q * 0.12, 0.15]} r={0.0026} mat={clay("#6E6474")} shadow={false} />)}</group>)}
        {open > 0.05 ? <Ball at={[0, -0.075, 0.172]} r={[0.022, 0.006 + 0.022 * open, 0.012]} mat={gloss("#7A2230")} shadow={false} /> : <group position={[0, -0.068, 0.186]}><Tube name={`ds-mm${sm}`} pts={[[-0.03, 0.012 * sm, -0.012], [0, -0.01 * sm, 0], [0.03, 0.012 * sm, -0.012]]} r={0.005} mat={ink} shadow={false} /></group>}
        <RBox at={[0, -0.09, 0.182]} size={[0.022, 0.018, 0.008]} r={0.003} mat={clay("#FFFFFF")} shadow={false} />
      </group>
      {children}
    </group>
  );
};
const pelletPts = (n: number, seed: string): { p: V3; r: number }[] => Array.from({ length: n }, (_, i) => { const l = i < n * 0.55 ? 0 : i < n * 0.88 ? 1 : 2, a = i * 2.4 + random(`${seed}${i}`), R = [0.15, 0.1, 0.045][l] * Math.sqrt(random(`${seed}r${i}`) * 0.7 + 0.3); return { p: [R * Math.cos(a), 0.075 + 0.04 * l, R * Math.sin(a)] as V3, r: 0.03 }; });
const Feed: React.FC<{ at: V3; s?: number; n: number; sweet?: boolean; c?: string }> = ({ at, s = 1, n, sweet, c = "#8FC3D6" }) => (
  <group position={at} scale={s}>
    <Lathe at={[0, 0, 0]} name="ds-feed" pts={[[0, 0], [0.12, 0], [0.16, 0.02], [0.2, 0.1], [0.208, 0.112], [0.194, 0.112], [0.15, 0.04], [0, 0.03]]} mat={gloss(c)} />
    <Swarm max={30} pts={pelletPts(30, "pl").slice(0, n)} mat={sweet ? gloss("#FFCB3D", { emissive: "#FFB300", glow: 0.25 }) : clay("#A48A6C", { rough: 0.95 })} />
  </group>
);
const Bench: React.FC = () => <><RBox at={[0, -0.04, -0.1]} size={[4, 0.08, 1.5]} r={0.03} mat={clay("#FFFFFF", { rough: 0.4, coat: 0.3 })} /><RBox at={[0, -0.5, 0.62]} size={[4, 0.86, 0.05]} r={0.02} mat={clay("#C9D6DC")} /></>;
const MiceIn: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.05, 0.42, 0], h: 1.5, yaw: 0.28, pitch: 0.12 }, { at: T.sugar.start, dur: 5.2, c: [0.05, 0.42, 0], h: 1.22, yaw: -0.08 }]), pat = 0.03 * Math.sin(t * 6);
  return (
    <>
      <Studio view={cam} at={[0, 0.3, 0]} area={1.6} floor={false} bg="#DCE9EA">
        <RBox at={[0, 1.4, -1.9]} size={[9, 4.2, 0.1]} r={0.02} mat={clay("#DCE9EA", { rough: 0.95 })} shadow={false} />
        <Bench />
        {/* the researcher behind the bench, chin on it */}
        <group position={[0.62, -0.66, -0.95]}><Scientist at={[0, 0, 0]} yaw={-0.35} t={t} /></group>
        <Mouse at={[-0.16, 0, 0.05]} yaw={0.25} t={t} s={1.12} fat={1.24 + 0.02 * Math.sin(t * 3)} arms={[[-0.2, 0.2 + pat, 0.2], [0.2, 0.2 - pat, 0.2]]} eyes={0.35} smile={1} tilt={0.05 * Math.sin(t * 2)} />
        <Feed at={[0.42, 0, 0.2]} s={0.92} n={3} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.sugar.start + 1.6)} size={60}>{t < T.y2025 - 0.1 ? "մկներ" : "մկներ, 2025"}</Tag>
    </>
  );
};
const MOUT: [number, number][] = [[1.22, -0.2], [1.02, 0.1], [0.62, 0.42], [0.2, 0.68], [-0.28, 0.76], [-0.7, 0.58], [-0.94, 0.15], [-0.98, -0.35], [-0.8, -0.82], [-0.3, -0.9], [0.2, -0.76], [0.62, -0.62], [1.0, -0.5], [1.2, -0.36]];
const MBRAIN: [number, number][] = [[-0.74, 0.08], [-0.66, 0.42], [-0.3, 0.58], [0.12, 0.52], [0.42, 0.3], [0.5, 0.1], [0.3, -0.02], [-0.05, -0.06], [-0.45, -0.04]];
const CELL: V3 = [-0.02, -0.2, 0.42];
const STOPP: V3[] = [CELL, [0.22, -0.36, 0.4], [0.5, -0.46, 0.38], [0.84, -0.44, 0.36]];
const WISH: V3[] = [CELL, [-0.16, 0.02, 0.46], [-0.1, 0.27, 0.48], [0.16, 0.36, 0.48], [0.52, 0.42, 0.44], [0.86, 0.62, 0.36], [1.08, 0.84, 0.34]];
// a pathway: pale, lit up to k in its colour, with sparks running on it
const Way: React.FC<{ name: string; pts: V3[]; k: number; c: string; t: number; r?: number; ghost?: boolean }> = ({ name, pts, k, c, t, r = 0.028, ghost }) => (
  <>
    {ghost ? <Dash path={pts} k={1} color={c} r={0.026} /> : <Tube name={`ds-${name}`} pts={pts} r={r} mat={clay("#D8CBDD", { rough: 0.5 })} />}
    {k > 0.02 && !ghost ? <Tube name={`ds-${name}`} pts={pts} r={r * 1.25} to={k} mat={clay(c, { emissive: c, glow: 0.5, rough: 0.35 })} shadow={false} /> : null}
    {k > 0.98 && !ghost ? [0, 1, 2].map((i) => { const p = curveAt(pts, (t * 0.8 + i / 3) % 1); return <Ball key={i} at={p} r={r * 1.9} mat={clay("#FFFFFF", { emissive: c, glow: 0.9 })} shadow={false} />; }) : null}
  </>
);
const Cells: React.FC<{ at: V3; k: number; t: number }> = ({ at, k, t }) => (
  <group position={at}>{[[0, 0], [-0.105, 0.04], [0.095, 0.05], [-0.05, -0.095], [0.07, -0.085]].map(([x, y], i) => { const g = r10(k * (0.75 + 0.25 * Math.sin(t * 9 + i * 2))); return <group key={i} position={[x, y, 0.02]}><Ball at={[0, 0, 0]} r={0.052} mat={gloss(FULL, { emissive: FULL, glow: g })} />{[0, 1, 2, 3].map((j) => { const a = i * 1.1 + j * 1.6; return <Seg key={j} a={[0, 0, 0]} b={[0.088 * Math.cos(a), 0.088 * Math.sin(a), 0.01]} r={0.0095} r2={0.004} mat={clay(FULL)} shadow={false} />; })}</group>; })}</group>
);
const MouseHead: React.FC<{ t: number; cells: number; stop: number; wish: number; heart?: number; children?: React.ReactNode }> = ({ t, cells, stop, wish, heart = 0, children }) => (
  <group>
    <Puff name="ds-mear" pts={circle(-0.5, 0.92, 0.44, 0.44)} at={[0, 0, -0.5]} depth={0.12} bevel={0.09} mat={clay(FUR, { rough: 0.85 })} /><Puff name="ds-mear2" pts={circle(-0.5, 0.92, 0.31, 0.31)} at={[0, 0, -0.24]} depth={0.02} bevel={0.05} mat={clay(PINKY, { rough: 0.6 })} />
    <Puff name="ds-mout" pts={MOUT} at={[0, 0, -0.5]} depth={0.32} bevel={0.13} mat={clay(FUR, { rough: 0.85 })} />
    <Puff name="ds-min" pts={MOUT.map(([x, y]) => [x * 0.9 + 0.0, y * 0.87] as [number, number])} at={[0, 0, 0.02]} depth={0.015} bevel={0.04} mat={clay("#F7E9E6", { rough: 0.8 })} shadow={false} />
    <Puff name="ds-mbr" pts={MBRAIN} at={[0, 0, 0.06]} depth={0.08} bevel={0.12} mat={clay("#F7AFC4", { rough: 0.5 })} />
    <Puff name="ds-mcb" pts={circle(-0.78, -0.04, 0.16, 0.17)} at={[0, 0, 0.06]} depth={0.05} bevel={0.08} mat={clay("#E98FA6", { rough: 0.5 })} />
    <Ball at={[1.27, -0.24, -0.1]} r={0.1} mat={gloss("#EC7F93")} />
    {[-0.14, 0.0, 0.14].map((q) => <Seg key={q} a={[1.1, -0.27 - 0.2 * q, 0.1]} b={[1.52, -0.36 - q * 1.5, 0.25]} r={0.0075} mat={clay("#9A90A6")} shadow={false} />)}
    <Ball at={[0.72, 0.1, 0.11]} r={[0.07, 0.085, 0.05]} mat={gloss("#2B2530")} /><Ball at={[0.74, 0.135, 0.155]} r={0.018} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} />
    <Way name="stop" pts={STOPP} k={stop} c={FULL} t={t} /><Way name="wish" pts={WISH} k={wish} c={WANT} t={t} />
    <Cells at={CELL} k={cells} t={t} />
    {/* the end of the first path: no more food */}
    <group position={[0.96, -0.46, 0.34]} scale={1 + 0.12 * stop * Math.sin(t * 8)}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(stop > 0.5 ? FULL : "#CFC6D6")} castShadow><cylinderGeometry args={[0.13, 0.13, 0.05, 40]} /></mesh><RBox at={[0, 0, 0.035]} size={[0.16, 0.042, 0.02]} r={0.008} mat={clay("#FFFFFF")} /></group>
    <Heart at={[1.14, 0.95, 0.34]} s={0.1 + 0.13 * heart + 0.012 * heart * Math.sin(t * 7)} sad={1 - heart} />
    {children}
  </group>
);
const mouseView = { pos: [0.25, 0.5, 3.4] as V3, look: [0.12, 0.34, 0] as V3, fov: 16.5 };
const Circuit: React.FC<ShotP> = ({ t, T }) => {
  const a = smooth((t - T.hold + 0.5) / 0.7), b = smooth((t - T.on) / 1.1) * (1 - smooth((t - T.shut) / 0.25)), clampK = smooth((t - T.shut + 0.3) / 0.3), stop = t > T.also - 0.2 && t < T.whenB ? 1 : a, heart = smooth((t - T.on - 0.8) / 0.4) * (1 - smooth((t - T.shut - 0.05) / 0.5));
  const cam = shotAt(t, [{ at: 0, c: [0.1, 0.0, 0.1], h: 2.5, yaw: -0.24, pitch: 0.04 }, { at: T.cells - 0.1, dur: 1.4, c: [0.06, -0.06, 0.1], h: 1.9, yaw: 0.08 }, { at: T.hold - 0.6, dur: 1.0, c: [0.12, -0.42, 0.1], h: 3.1, yaw: -0.05 }, { at: T.whenB - 0.1, dur: 1.2, c: [0.3, 0.02, 0.1], h: 2.35, yaw: 0.12 }]);
  const no = Math.sin(t * 9) * 0.14, munch = Math.abs(Math.sin(t * 9)), two = ramp(t, T.whenB - 0.3, 0.3), C = curveAt(WISH, 0.7), sw = t < T.also ? 0 : 1;
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.2} floor={false}>
        <MouseHead t={t} cells={smooth((t - T.cells) / 0.4)} stop={stop} wish={b * (sw ? 1 : 0)} heart={heart}>
          {/* the clamp that shuts the second path */}
          {clampK > 0.02 ? <group position={[C.x, C.y + 0.55 * (1 - clampK), C.z + 0.05]} rotation={[0, 0, 0.45]}>{[-1, 1].map((s) => <RBox key={s} at={[0, s * lerp(0.15, 0.052, clampK), 0]} size={[0.13, 0.06, 0.14]} r={0.018} mat={metal("#AEB6C0")} />)}<RBox at={[0, 0.02, -0.06]} size={[0.07, 0.3, 0.05]} r={0.015} mat={metal("#8E97A3")} /><Seg a={[0, 0.16, 0]} b={[0, 0.3, 0]} r={0.022} mat={gloss("#D7263D")} /><Ball at={[0, 0.31, 0]} r={0.05} mat={gloss("#D7263D")} /></group> : null}
        </MouseHead>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.hold - 0.1) * (1 - ramp(t, T.on - 0.25, 0.2))} size={54} bg="#BFE0F7">զսպում են ուտելը</Tag>
      <Tag x={540} y={236} on={pop(t, T.on + 0.1) * (1 - ramp(t, T.whenB - 0.2, 0.25))} size={54} bg="#F9C6DA">շաքարի ախորժակ</Tag>
      <Peep x={292} y={955} w={270} h={270} round line={FULL} bg="#E8F1F3" on={pop(t, T.hold - 0.1) * (1 - two)} view={mouseView} at={[0, 0.3, 0]} area={1}><Bench /><Mouse at={[0, 0, 0]} t={t} fat={1.22} yaw={0.25} arms={[[-0.18, 0.4, 0.22], [0.2, 0.42 + 0.02 * Math.sin(t * 9), 0.26]]} tilt={no} eyes={0.15} smile={-0.4} /><Feed at={[0.44, 0, 0.22]} s={0.72} n={26} /></Peep>
      <Peep x={788} y={955} w={270} h={270} round line={WANT} bg="#FCEBF1" on={pop(t, T.drive - 0.15) * (1 - two)} view={mouseView} at={[0, 0.3, 0]} area={1}><Bench /><Mouse at={[-0.1, 0, 0]} t={t} fat={1.26} yaw={0.35} arms={[[-0.05, 0.42 + 0.04 * munch, 0.25], [0.07, 0.42 + 0.04 * munch, 0.25]]} eyes={1} open={munch} brow={1} /><Ball at={[-0.03, 0.46, 0.27]} r={0.034} mat={gloss("#FFCB3D", { emissive: "#FFB300", glow: 0.25 })} /><Feed at={[0.4, 0, 0.24]} s={0.76} n={Math.round(26 - 12 * clamp01((t - T.drive) / 2))} sweet /></Peep>
    </>
  );
};
const Fewer: React.FC<ShotP> = ({ t, T }) => {
  const a = t - T.fullM, one = clamp01(a / 0.4) * (1 - clamp01((a - 0.95) / 0.3)), leave = smooth((t - T.fewer + 0.1) / 0.5), munch = a > 0.4 && a < 1.3 ? Math.abs(Math.sin(t * 10)) : 0;
  const cam = shotAt(t, [{ at: 0, c: [0.1, 0.42, 0], h: 1.35, yaw: -0.2, pitch: 0.12 }, { at: T.fullM - 0.2, dur: 2.6, c: [0.1, 0.42, 0], h: 1.2, yaw: 0.12 }]);
  return (
    <Studio view={cam} at={[0, 0.3, 0]} area={1.5} floor={false} bg="#DCE9EA">
      <RBox at={[0, 1.4, -1.9]} size={[9, 4.2, 0.1]} r={0.02} mat={clay("#DCE9EA", { rough: 0.95 })} shadow={false} /><Bench />
      <Mouse at={[-0.24, 0, 0]} t={t} s={1.12} fat={1.24} yaw={lerp(0.5, -0.15, leave)} arms={one > 0.02 ? [[-0.05, 0.42 + 0.03 * munch, 0.25], [0.08, 0.42 + 0.03 * munch, 0.25]] : leave > 0 ? [[-0.27, 0.42 * leave + 0.2 * (1 - leave), 0.12], [0.27, 0.42 * leave + 0.2 * (1 - leave), 0.12]] : [[-0.18, 0.2, 0.2], [0.18, 0.2, 0.2]]} eyes={leave > 0.4 ? 0.3 : 0.8} open={munch * 0.8} smile={0.3} tilt={0.12 * leave} brow={leave} />
      <Feed at={[0.42, 0, 0.12]} n={Math.round(28 - 3 * clamp01(a / 1.2))} sweet />
      <Balloon at={[0.42, 0.14, 0.12]} h={0.27} s={0.1} sad={0.75} t={t} />
    </Studio>
  );
};

// ================================================================ and people?
const FaceOff: React.FC<ShotP> = ({ t, T }) => {
  const q = pop(t, T.doubt.start + 0.55), sh = smooth((t - T.dont + 0.1) / 0.35), up = 0.28 * sh;
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.12, 0], h: 1.75, yaw: -0.1, pitch: 0.08 }, { at: T.doubt.start, dur: 3, c: [0.1, 1.2, 0], h: 1.62, yaw: 0.12 }]);
  return (
    <Studio view={cam} at={[0, 0.9, 0]} area={2} floor={false} bg="#DCE9EA">
      <RBox at={[0, 2.2, -1.75]} size={[12, 4.6, 0.1]} r={0.02} mat={clay("#DCE9EA", { rough: 0.95 })} shadow={false} />
      <Person at={[-0.34, 0, -0.34]} yaw={0.42} look={HERO} pose={SIT({ lean: 0.08, arms: [{ to: [-0.34, 0.84 + up, 0.3], pole: [-1, -0.5, -0.2] }, { to: [0.34, 0.84 + up, 0.3], pole: [1, -0.5, -0.2] }], head: { yaw: 0.3, roll: 0.12 * sh, pitch: 0.1 }, face: { look: [0.6, -0.5], brow: 0.9, smile: sh > 0.5 ? 0.1 : 0.4, worry: 0.3 } })} hands={[{ i: 0, dir: [-0.4, lerp(-0.1, 0.7, sh), 0.7], up: [0, lerp(1, -0.2, sh), lerp(0.1, -1, sh)], pose: "open" }, { i: 1, dir: [0.4, lerp(-0.1, 0.7, sh), 0.7], up: [0, lerp(1, -0.2, sh), lerp(0.1, -1, sh)], pose: "open" }]} />
      <Chair at={[-0.34, 0, -0.34]} yaw={0.42} />
      <Table at={[0.1, 0, 0.12]} w={2.0} d={0.62} />
      <Mouse at={[0.5, 0.74, 0.1]} yaw={-0.62} t={t} s={0.72} fat={1.2} arms={[[-0.24, 0.26 + 0.18 * sh, 0.14], [0.24, 0.26 + 0.18 * sh, 0.14]]} brow={0.8} look={[-0.5, 0.6]} smile={sh > 0.5 ? 0 : 0.6} />
      <Feed at={[0.12, 0.74, 0.28]} s={0.6} n={24} sweet />
      <QMark at={[0.2, 1.5, -0.3]} s={0.4 * q} yaw={0.2 * Math.sin(t * 2)} />
    </Studio>
  );
};
const LIE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));
const Scanner: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.0, 1.0, 0], h: 2.55, yaw: 0.85, pitch: 0.24 }, { at: T.thirty, dur: 5.6, c: [-0.02, 1.06, 0], h: 2.2, yaw: 0.55, pitch: 0.2 }]), glow = smooth((t - T.part) / 0.4) * (0.65 + 0.35 * Math.sin(t * 7)), drop = t > T.thirty + 0.6;
  const tube: V3[] = [[0.18, 1.55, -0.42], [0.12, 1.3, -0.4], [-0.1, 1.22, -0.2], [-0.42, 1.2, -0.03], [-0.585, 1.02, 0.0]];
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.4} floor={false} bg="#E3ECF0">
        <RBox at={[0, 2.2, -1.75]} size={[12, 4.6, 0.1]} r={0.02} mat={clay("#E3ECF0", { rough: 0.95 })} shadow={false} /><RBox at={[0, -0.05, 5.75]} size={[12, 0.1, 16.5]} r={0.02} mat={clay("#C3CDD4", { rough: 0.5 })} />
        <RBox at={[0.12, 0.6, 0]} size={[2.0, 0.1, 0.56]} r={0.045} mat={clay("#FFFFFF", { rough: 0.4 })} /><RBox at={[0.12, 0.67, 0]} size={[1.9, 0.06, 0.48]} r={0.028} mat={clay("#9CC7DA", { rough: 0.9 })} /><RBox at={[0.3, 0.28, 0]} size={[0.9, 0.56, 0.34]} r={0.05} mat={clay("#D5DCE2")} />
        <mesh position={[-0.72, 0.82, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, 1.9]} material={gloss("#FFFFFF")} castShadow receiveShadow><torusGeometry args={[0.6, 0.16, 28, 72]} /></mesh>
        <mesh position={[-0.41, 0.82, 0]} rotation={[0, Math.PI / 2, 0]} material={clay("#7FD0EE", { emissive: "#58C4EC", glow: 0.8 })}><torusGeometry args={[0.575, 0.014, 10, 72]} /></mesh>
        <RBox at={[-0.72, 0.08, 0]} size={[0.5, 0.18, 1.3]} r={0.05} mat={clay("#D5DCE2")} />
        <group position={[0.9, 0.85, 0]} quaternion={LIE}><Toy look={{ top: "#A9C6DC", legs: "#A9C6DC", shoes: "#F7CBA6", hair: "#8A5A35", style: "short", logo: false }} pose={{ arms: [{ swing: 0.15, bend: 0.5, out: 0.1 }, { swing: 0.15, bend: 0.5, out: 0.1 }], face: { smile: 0.4, eyes: 0.8 } }} /></group>
        {/* the sugar water */}
        <Seg a={[0.18, 0, -0.42]} b={[0.18, 1.85, -0.42]} r={0.014} mat={metal()} /><Lathe at={[0.18, 1.52, -0.42]} name="ds-bag" pts={[[0, 0], [0.03, 0.01], [0.085, 0.06], [0.09, 0.24], [0.03, 0.29], [0, 0.29]]} mat={gloss("#FFCB3D", { opacity: 0.85, emissive: "#FFB300", glow: 0.2 })} />
        <Tube name="ds-drip" pts={tube} r={0.011} mat={clay("#FFFFFF", { opacity: 0.7, rough: 0.1 })} />
        {drop ? [0, 1, 2, 3].map((i) => <Ball key={i} at={curveAt(tube, (t * 0.55 + i / 4) % 1)} r={0.022} mat={gloss("#FFCB3D", { emissive: "#FFB300", glow: 0.5 })} shadow={false} />) : null}
        {/* the screen: a scan, and one place in it that answers */}
        <group position={[0.34, 1.6, -1.1]} rotation={[0, 0.4, 0]}><RBox at={[0, 0, 0]} size={[1.02, 0.8, 0.06]} r={0.03} mat={clay("#3B3642")} /><RBox at={[0, 0, 0.032]} size={[0.93, 0.71, 0.01]} r={0.004} mat={clay("#1C2338", { rough: 0.3 })} />
          <group position={[0.02, -0.21, 0.04]} scale={0.46}><Puff name="ds-scan" pts={[[-0.86, 0.12], [-0.92, 0.45], [-0.72, 0.8], [-0.3, 0.98], [0.15, 0.98], [0.5, 0.78], [0.66, 0.46], [0.58, 0.2], [0.28, 0.14], [0.08, 0.02], [-0.2, -0.05], [-0.32, -0.25], [-0.5, -0.2], [-0.62, 0.02]]} depth={0.02} bevel={0.03} mat={clay("#9FB0C8", { emissive: "#8FA6C8", glow: 0.35 })} shadow={false} /><Ball at={[-0.1, 0.36, 0.09]} r={[0.12, 0.1, 0.03]} mat={clay("#FFD43B", { emissive: "#FFC21F", glow: r10(1.3 * glow) })} shadow={false} /></group>
          <RBox at={[0, -0.72, -0.02]} size={[0.06, 0.7, 0.05]} r={0.02} mat={metal()} />
        </group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.thirty)} size={62}>30 մարդ</Tag>
    </>
  );
};
const HWISH: V3[] = [[-0.04, 0.06, 0.5], [-0.16, 0.28, 0.5], [-0.06, 0.5, 0.5], [0.22, 0.58, 0.5], [0.5, 0.66, 0.46], [0.82, 0.92, 0.36]];
const Compare: React.FC<ShotP> = ({ t, T }) => {
  const q = pop(t, T.notY + 0.45), cam = shotAt(t, [{ at: 0, c: [0, 0.05, 0], h: 2.7, yaw: -0.2, pitch: 0.04 }, { at: T.notY, dur: 3, c: [0, 0.05, 0], h: 2.5, yaw: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2} floor={false}>
        <group position={[-0.66, -0.12, 0]} scale={0.47}><MouseHead t={t} cells={1} stop={0} wish={1} heart={1} /></group>
        <group position={[0.62, 0.05, 0]} scale={0.58}><HeadSection brainFace={null}><Way name="hw" pts={HWISH} k={0} c={WANT} t={t} ghost /><Heart at={[0.93, 1.03, 0.36]} s={0.15} sad={1} /></HeadSection></group>
        <QMark at={[0.66, 0.92, 0.2]} s={0.42 * q} yaw={0.25 * Math.sin(t * 2)} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.sameP - 0.5)} size={56}>նույն ուղի՞ն է</Tag>
    </>
  );
};
const Tested: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.14, -0.05], h: 2.3, yaw: 0.2, pitch: 0.08 }, { at: T.people, dur: 5.4, c: [0.06, 1.12, 0], h: 1.94, yaw: -0.08 }]), tick = pop(t, T.tested - 0.05), glad = smooth((t - T.uneaten) / 0.5);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg="#DCE9EA">
        <LabRoom />
        <Person at={[X8(EAT), 0, -0.62]} look={TASTER} pose={{ arms: [{ to: [-0.2, 0.92, 0.36], pole: [-1, -0.6, 0] }, { to: [lerp(0.2, 0.36, glad), lerp(0.92, 1.12, glad), 0.32], pole: [1, -0.6, 0] }], head: { yaw: 0.45 * glad, pitch: 0.08 }, face: { smile: lerp(0.4, 1, glad), look: [0.7 * glad, -0.6], brow: 0.5, worry: 0.2 * (1 - glad), blush: 0.6 } }} hands={[{ i: 1, dir: [0.8, 0.2, 0.6], up: [-0.2, 0.9, -0.3], pose: "open" }]} />
        <Scientist at={[0.76, 0, -0.78]} yaw={-0.42} t={t} nod={Math.sin(t * 6)} />
        <Level x0={-1.05} x1={1.05} y={LY + 0.02 + HT} z={-0.13} on={1} />
        <Row t={t} T={T} done />
        {tick > 0.02 ? <group position={[-0.94, 1.6, -0.3]}><Tick at={[0, 0, 0]} s={1.25 * tick} /></group> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.people + 0.1)} size={58} bg="#B9E8C6">մարդիկ, 1981</Tag>
    </>
  );
};

// ================================================================ pointer
const Clk: React.FC<{ at: V3; r: number; min: number }> = ({ at, r, min }) => {
  const m = (min / 60) * Math.PI * 2, h = m / 12;
  return (
    <group position={at} scale={r}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#8A78A8")} castShadow><cylinderGeometry args={[1.1, 1.1, 0.2, 60]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.96, 0.96, 0.2, 60]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.8 * Math.sin((i * Math.PI) / 6), 0.8 * Math.cos((i * Math.PI) / 6), 0.14]} size={i % 3 ? [0.045, 0.1, 0.02] : [0.08, 0.17, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay(INKY.dark)} shadow={false} />)}
      <Seg a={[0, 0, 0.17]} b={[0.46 * Math.sin(h), 0.46 * Math.cos(h), 0.17]} r={0.055} mat={clay(INKY.dark)} shadow={false} /><Seg a={[0, 0, 0.2]} b={[0.72 * Math.sin(m), 0.72 * Math.cos(m), 0.2]} r={0.038} mat={clay("#D7263D")} shadow={false} /><Ball at={[0, 0, 0.2]} r={0.07} mat={clay("#D7263D")} shadow={false} />
    </group>
  );
};
const Noon: React.FC<ShotP> = ({ t, T }) => {
  const m = lerp(660, 780, smooth((t - T.point.start) / (T.noon - T.point.start + 0.3))), hit = pop(t, T.noon + 0.3), growl = clamp01(hit) * Math.sin(t * 38);
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.2, 0], h: 2.1, yaw: 0.2, pitch: 0.06 }, { at: T.point.start, dur: 3.2, c: [0.02, 1.2, 0], h: 1.9, yaw: -0.08 }]);
  return (
    <Studio view={cam} at={[0, 0.9, 0]} area={2.3} floor={false} bg="#EAF0F6">
      <RBox at={[0, 2.2, -1.5]} size={[12, 4.6, 0.1]} r={0.02} mat={clay("#DFE8F2", { rough: 0.95 })} shadow={false} /><RBox at={[0, -0.05, 5.75]} size={[12, 0.1, 16.5]} r={0.02} mat={clay("#C9B79C", { rough: 0.8 })} />
      <Clk at={[0.42, 1.78, -1.38]} r={0.3 * (1 + 0.06 * bump(t, T.noon + 0.3, 0.4))} min={m} />
      <Chair at={[-0.15, 0, -0.38]} />
      <Person at={[-0.15 + 0.004 * growl, 0, -0.38]} look={HERO} pose={SIT({ lean: 0.05, arms: [{ to: [-0.13, lerp(0.84, 0.66, clamp01(hit)), lerp(0.36, 0.24, clamp01(hit))], pole: [-1, -0.5, -0.2] }, { to: [0.15, 0.84, 0.36], pole: [1, -0.5, -0.2] }], head: { yaw: 0.35 * clamp01(hit), pitch: 0.12 - 0.2 * clamp01(hit) }, face: { look: [hit > 0.4 ? 0.7 : 0, hit > 0.4 ? 0.8 : -0.8], brow: hit > 0.4 ? 1 : -0.2, smile: hit > 0.4 ? 0.4 : 0.1, open: hit > 0.4 ? 0.35 : 0 } })} hands={[{ i: 1, dir: [-0.2, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }]} />
      <Table at={[-0.1, 0, 0.1]} w={1.7} d={0.62} color="#E9D3B0" />
      <group position={[0.12, 0.745, 0.12]} rotation={[0, 0.2, 0]}><RBox at={[0, 0.012, 0]} size={[0.44, 0.022, 0.3]} r={0.008} mat={metal("#C2C8D0")} /><RBox at={[0, 0.15, 0.17]} size={[0.44, 0.29, 0.018]} r={0.008} rot={[0.25, 0, 0]} mat={metal("#C2C8D0")} /></group>
      <Lathe at={[-0.62, 0.74, 0.12]} name="ds-mug" pts={[[0, 0], [0.05, 0], [0.056, 0.1], [0.048, 0.1], [0.044, 0.01], [0, 0.01]]} mat={gloss("#F2C230")} />
      {hit > 0.3 ? [0, 1].map((i) => { const q = ((t - T.noon - 0.3) * 1.3 + i * 0.5) % 1; return <Heart key={i} at={[-0.62 + 0.1 * i - 0.05 * q, 1.1 + 0.75 * q, 0.05]} s={0.075 * Math.sin(Math.PI * clamp01(q + 0.05))} rot={[0, 0, 0.2]} />; }) : null}
    </Studio>
  );
};
const SLICE: [number, number][] = [[0, -0.34], [0.2, 0.12], [0.17, 0.2], [0, 0.225], [-0.17, 0.2], [-0.2, 0.12]];
const Blue: React.FC<ShotP> = ({ t, T }) => {
  const g = smooth((t - T.fatty + 0.35) / 0.6), cam = shotAt(t, [{ at: 0, c: [0, 1.06, 0], h: 2.0, yaw: -0.18, pitch: 0.06 }, { at: T.sadCut, dur: 3.4, c: [0, 1.04, 0], h: 1.8, yaw: 0.1 }]);
  return (
    <Studio view={cam} at={[0, 0.9, 0]} area={2} bg="#E4E8F2" floor={false}>
      <RBox at={[0, -0.05, 5.8]} size={[12, 0.1, 16.4]} r={0.02} mat={clay("#C3C9DA", { rough: 0.9 })} />
      <RBox at={[0, 0.3, -0.05]} size={[1.5, 0.34, 0.74]} r={0.1} mat={clay("#7E8FB8", { rough: 0.95 })} /><RBox at={[0, 0.66, -0.38]} size={[1.5, 0.78, 0.24]} r={0.11} mat={clay("#7E8FB8", { rough: 0.95 })} />{[-0.76, 0.76].map((x) => <RBox key={x} at={[x, 0.45, -0.05]} size={[0.22, 0.5, 0.76]} r={0.1} mat={clay("#6F80AA", { rough: 0.95 })} />)}
      <Person at={[0, 0.03, -0.05]} look={{ top: "#E4A6B8", hair: "#6B3A2E", style: "bob", logo: false }} pose={{ hip: -0.32, lean: -0.04, feet: [{ p: [-0.1, 0, 0.44] }, { p: [0.1, 0, 0.44] }], arms: [{ to: [-0.17, lerp(0.68, 0.96, g), lerp(0.3, 0.33, g)], pole: [-1, -0.6, 0] }, { to: [0.17, lerp(0.68, 0.96, g), lerp(0.3, 0.33, g)], pole: [1, -0.6, 0] }], head: { pitch: lerp(0.26, 0.08, g), roll: 0.08 }, face: { worry: 1, smile: lerp(-1, 0.1, g), eyes: 0.7, look: [0, -0.7], open: g > 0.9 ? 0.3 * Math.abs(Math.sin(t * 7)) : 0, blush: 0.6 } }} hands={[{ i: 0, dir: [0.5, 0.6, 0.6], up: [-0.6, 0.2, 0.3], pose: "open" }, { i: 1, dir: [-0.5, 0.6, 0.6], up: [0.6, 0.2, 0.3], pose: "open" }]}>
        {g > 0.02 ? <group position={[0, lerp(0.7, 0.985, g), 0.42]} rotation={[-0.42, 0, 0]} scale={0.9 * g}><Puff name="ds-piz" pts={SLICE} depth={0.02} bevel={0.016} mat={clay("#FFD36B", { rough: 0.4, coat: 0.3 })} /><Seg a={[-0.17, 0.19, 0.02]} b={[0.17, 0.19, 0.02]} r={0.034} mat={clay("#C98A48", { rough: 0.8 })} />{[[-0.07, 0.09], [0.075, 0.07], [0.0, -0.07], [0.01, -0.2]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.053]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#C8372D")}><cylinderGeometry args={[0.042 - 0.005 * i, 0.042 - 0.005 * i, 0.012, 24]} /></mesh>)}</group> : null}
      </Person>
      <group position={[0.0, 1.92, -0.05]}>{[[0, 0, 0.17], [0.2, -0.03, 0.14], [-0.2, -0.03, 0.14], [0.36, -0.06, 0.09], [-0.36, -0.06, 0.09], [0.08, 0.09, 0.13]].map(([x, y, r], i) => <Ball key={i} at={[x + 0.02 * Math.sin(t), y, 0]} r={[r, r * 0.85, r]} mat={clay("#8E97B0", { rough: 0.95 })} />)}</group>
      <Swarm shadow={false} max={20} mat={clay("#6FB2E8", { emissive: "#4FA0E0", glow: 0.3 })} pts={Array.from({ length: 20 }, (_, i) => { const u = (random(`rn${i}`) + t * 1.1) % 1; return { p: [(random(`rx${i}`) - 0.5) * 0.76, 1.8 - 0.62 * u * (Math.abs(random(`rx${i}`) - 0.5) < 0.3 ? 0.35 : 1), 0.05 + 0.12 * (i % 3 - 1)] as V3, r: 0.0135 * (1 - u * 0.3) }; })} />
      <Balloon at={[0.36, 1.0, 0.4]} h={0.34 * g} s={0.1} t={t} on={g} />
    </Studio>
  );
};
const TV: React.FC<ShotP> = ({ t, T }) => {
  const on = pop(t, T.see - 0.05), b = 1 + 0.05 * Math.sin((t - T.see) * 5), cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.3, yaw: -0.22, pitch: 0.05 }, { at: T.see - 0.1, dur: 2.8, c: [0, 1.0, 0], h: 2.05, yaw: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.2}>
        <RBox at={[0, 1.18, -0.2]} size={[1.94, 1.14, 0.1]} r={0.05} mat={gloss("#3B3642")} /><RBox at={[0, 1.18, -0.142]} size={[1.8, 1.0, 0.02]} r={0.008} mat={clay("#8FD0C6", { emissive: "#6FC4B8", glow: 0.4 })} />
        <Seg a={[0, 0.62, -0.22]} b={[0, 0.05, -0.22]} r={0.05} mat={clay("#3B3642")} /><RBox at={[0, 0.03, -0.18]} size={[0.8, 0.06, 0.4]} r={0.025} mat={clay("#3B3642")} />
        <group position={[0, 1.2, -0.08]} scale={0.98 * clamp01(on) * b}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#FFFFFF")} castShadow><cylinderGeometry args={[0.31, 0.31, 0.07, 56]} /></mesh><Puff name="ds-play" pts={[[-0.1, -0.16], [-0.1, 0.16], [0.18, 0]]} at={[0, 0, 0.03]} depth={0.03} bevel={0.02} smooth={false} mat={gloss(WANT)} /></group>
        <BrainToy at={[-0.62, 0, 0.42]} yaw={0.35} scale={0.82} pose={{ hop: 0.05 * Math.abs(Math.sin(t * 5)), arms: [[-0.5, -0.1, 0.1], [0.46, 0.34, 0.1]], face: { smile: 1, look: [0.6, 0.6], brow: 0.6 } }} />
      </Studio>
      <Tag x={540} y={236} on={on} size={64} bg="#FFD43B">երկար տեսանյութ</Tag>
    </>
  );
};

// ================================================================ takeaway
const Both: React.FC<ShotP> = ({ t, T }) => {
  const u = (t - T.take.start - 0.15) / 1.55, p = curveAt(GULLET, u), inside = smooth((u - 0.9) / 0.15), head = pop(t, T.app + 0.15), glad = clamp01(head);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.35, 0.1], h: 2.4, yaw: -0.14, pitch: 0.04 }, { at: T.take.start, dur: 1.9, c: [0.04, 0.02, 0.2], h: 1.9, yaw: 0.05 }, { at: T.app - 0.5, dur: 1.0, c: [0, 0.9, 0.1], h: 3.3, yaw: -0.04 }]);
  const s = smooth(u / 0.1) * (1 - inside);
  return (
    <Studio view={cam} at={[0, 0.2, 0]} area={2.6} floor={false}>
      <BodyCut k={0.93 + 0.07 * inside} bellyK={1 + 0.2 * inside} pulse={t > T.app ? [0, 1].map((i) => (((t - T.app) / 1.1 + i * 0.5) % 1) * 1.16) : []} tum={{ eyes: inside > 0.3 ? 0.4 : 1, smile: 1, look: [-0.5, inside > 0.3 ? 0 : 1], brow: 0.6 }}
        brain={{ hop: 0.03 * glad * Math.abs(Math.sin(t * 6)), arms: [[-0.44, lerp(-0.12, 0.26, glad), 0.12], [0.44, lerp(-0.12, 0.26, glad), 0.12]], face: { smile: 1, open: glad > 0.5 ? 0.4 : 0, brow: glad } }}
        food={u > 0 && s > 0.01 ? <><Soft color="#FFD257" pts={[{ p: [p.x, p.y, p.z + 0.12], r: 0.26, a: 0.5 * s }]} /><Gata at={[p.x, p.y, p.z + 0.2]} rot={[1.25, 0, 0.2]} s={0.85 * s} glow={0.8} /></> : null} />
      {[[-0.92, 2.12, 0.16], [0.95, 2.16, 0.18], [-1.08, 1.62, 0.13], [1.1, 1.66, 0.13]].map(([x, y, z], i) => <Heart key={i} at={[x, y + 0.04 * Math.sin(t * 3 + i), 0.2]} s={z * pop(t, T.app + 0.25 + 0.14 * i)} rot={[0, 0.2 * Math.sin(t * 2 + i), i % 2 ? -0.2 : 0.2]} />)}
    </Studio>
  );
};

const HOOK = "Կուշտ ես,|բայց գաթայի տեղ կա", CLOSE = "Տեղը՝ ստամոքսումդ,|ախորժակը՝ գլխումդ";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Feast], [T.stom.start - 0.05, Inside], [T.but2 - 0.15, Climb], [T.ghrel - 0.2, Ghrelin], [T.lept - 0.2, Leptin], [T.last - 0.2, Judge], [T.exp.start - 0.05, Lab], [T.spec.start - 0.05, Appeal], [T.more - 0.2, Groups], [T.vari.start - 0.05, Crowd], [T.when - 0.2, Two], [T.dean - 0.2, Shove], [T.maybe - 0.2, Wedding],
    [T.sugar.start - 0.05, MiceIn], [T.cells - 0.2, Circuit], [T.fullM - 0.2, Fewer], [T.doubt.start - 0.05, FaceOff], [T.thirty - 0.25, Scanner], [T.notY - 0.15, Compare], [T.people - 0.2, Tested], [T.point.start - 0.05, Noon], [T.sadCut - 0.12, Blue], [T.see - 0.2, TV], [T.take.start - 0.08, Both], [end + 0.25, Feast]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const first = t < T.but + 0.8 ? 1 - ramp(t, T.but + 0.1, 0.35) : 0;
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      {first > 0.01 || t > end + 0.3 ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 480, background: "linear-gradient(180deg, #FFF7EE 0px, #FFF7EEE0 300px, #FFF7EE00 480px)", opacity: t > end ? 1 : first }} /> : null}
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {first > 0.01 ? <Title text={HOOK} on={first} size={76} /> : null}
      {t > T.app ? <Title text={CLOSE} on={ramp(t, T.app + 0.35, 0.4) * (1 - ramp(t, end, 0.25))} size={72} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={76} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.gata, name: "chime" }, { t: T.room + 0.05, name: "pop" }, { t: T.stom.start - 0.3, name: "whoosh" }, { t: T.fullW, name: "ding" }, { t: T.eat, name: "pluck2" }, { t: T.stores, name: "pluck3" }, { t: T.judge + 0.05, name: "thud" }, { t: T.rate + 0.5, name: "pluck1" }, { t: T.fell + 0.3, name: "swish" },
    { t: T.had + 0.2, name: "swish" }, { t: T.sixty, name: "ding" }, { t: T.on + 0.9, name: "pop" }, { t: T.shut, name: "click" }, { t: T.tested, name: "ding" }, { t: T.inHead, name: "chime" },
  ];
};
export const DESSERT: StudioDef = { id: "DessertRoom3D", short: "dessert_room", page: ["#FFF3E4", "#F4C89C"], raw: RAW, Scene, cues, ownTitle: ["hook", "stomach", "hormones", "experiment", "specific", "variety", "sugar", "doubt", "long_pointer", "takeaway"] };
