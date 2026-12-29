// gas_smell: the smell is added on purpose (03_shorts/gas_smell: script, FACTS.md). 3D studio (DECISIONS #77).
// The school is told quietly: an empty building, the light goes out, a candle; no explosion, no people. Gas has no colour: it is a pale shimmer and marked as a drawing. The scent goes into the pipe at a station, before the houses.
// To scale: the column of air (0 to 15%, clear smell at 1, can explode from 5 to 15). The cloud with six green dots stands for a million molecules and says so.
// Colours: green = the added smell, pale grey = gas, red = danger.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/gas_smell.json";
import type { V3 } from "./kit3";
import { clamp01 } from "./kit3";
import { Ball, INKY, Lathe, RBox, Seg, Studio, Tag, Toy, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies } from "./parts/folk";
import { Stamp } from "./parts/labels";
import { Words } from "./parts/paint";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  none: S.at("hook", "գրեթե"), add: S.at("hook", "դիտմամբ"),
  sch: S.beat("school"), under: S.at("school", "հատակի"), out: S.at("school", "պայթյուն"), n300: S.at("school", "300"),
  law: S.beat("law"), stamp: S.at("law", "պարտադրեցին"), smell: S.at("law", "հոտ"),
  kno: S.beat("known"), y17: S.at("known", "1920-ին"), ger: S.at("known", "Գերմանական"),
  dro: S.beat("drop"), name: S.at("drop", "էթիլմերկապտան"), six: S.at("drop", "6-ը"), nose: S.at("drop", "քիթը"),
  sca: S.beat("scale"), one: S.at("scale", "1"), five: S.at("scale", "4-5"),
  gyu: S.beat("gyumri"), noleak: S.at("gyumri", "արտահոսք"), broke: S.at("gyumri", "չափից"),
  clo: S.beat("closing"), win: S.at("closing", "պատուհանները"), tap: S.at("closing", "փականները"), fire: S.at("closing", "կրակին"), call: S.at("closing", "Դուրս"),
  hookEnd: S.beat("school").start, last: S.beat("closing").start + 0.15, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, GRN = "#58B368", RED = "#D7263D";

const Wall: React.FC<{ c: string }> = ({ c }) => <RBox at={[0, 1.8, -1.2]} size={[10, 5.6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} />;
const Smell: React.FC<{ id: string; at: V3; w: number; t: number; on: number; h?: number }> = ({ id, at, w, t, on, h = 0.1 }) => on < 0.03 ? null : <group position={[at[0], at[1] + 0.03 * Math.sin(t * 1.8), at[2]]} scale={[on, 1, 1]}><Tube name={`gsr${id}`} pts={Array.from({ length: 13 }, (_, i): V3 => [(i / 12 - 0.5) * w, h * Math.sin(i * 1.05), 0.05 * Math.cos(i * 0.9)])} r={0.026} mat={clay(GRN, { opacity: 0.75, rough: 0.6, emissive: GRN, glow: 0.2 })} shadow={false} /></group>;
const Stove: React.FC<{ t: number; flame: boolean }> = ({ t, flame }) => (
  <group><RBox at={[0, 0.42, 0]} size={[0.86, 0.84, 0.66]} r={0.05} mat={gloss("#F4F1EC")} /><RBox at={[0, 0.36, 0.33]} size={[0.62, 0.42, 0.03]} r={0.03} mat={gloss("#3B3642")} /><RBox at={[0, 0.86, 0]} size={[0.88, 0.04, 0.68]} r={0.015} mat={metal("#9AA3B0")} />{[-0.27, -0.09, 0.09, 0.27].map((x) => <Ball key={x} at={[x, 0.71, 0.345]} r={0.035} mat={gloss("#3B3642")} />)}
    {[-0.2, 0.2].map((x) => <React.Fragment key={x}><mesh position={[x, 0.9, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={clay("#3B3642")}><torusGeometry args={[0.13, 0.012, 8, 36]} /></mesh><Ball at={[x, 0.885, 0.05]} r={[0.06, 0.018, 0.06]} mat={clay("#5B5563")} /></React.Fragment>)}
    {flame ? Array.from({ length: 12 }, (_, i) => <Ball key={i} at={[0.2 + 0.085 * Math.cos(i * 0.5236), 0.93, 0.05 + 0.085 * Math.sin(i * 0.5236)]} r={[0.018, 0.042 + 0.008 * Math.sin(t * 15 + i * 2), 0.018]} mat={clay("#4A90E2", { emissive: "#3E7BFF", glow: 0.9, opacity: 0.85 })} shadow={false} />) : null}</group>
);
const Window: React.FC<{ at: V3; open: number }> = ({ at, open }) => <group position={at}><RBox at={[0, 0, 0]} size={[0.74, 0.92, 0.05]} r={0.02} mat={clay("#FFFFFF", { rough: 0.6 })} /><RBox at={[0, 0, 0.015]} size={[0.64, 0.82, 0.05]} r={0.01} mat={clay("#A9D8F2", { emissive: "#A9D8F2", glow: 0.35 })} />{[-1, 1].map((s) => <group key={s} position={[s * 0.32, 0, 0.05]} rotation={[0, s * 1.35 * open, 0]}><RBox at={[-s * 0.16, 0, 0]} size={[0.32, 0.82, 0.03]} r={0.012} mat={clay("#FFFFFF", { opacity: 0.35, rough: 0.05, coat: 1 })} /><RBox at={[-s * 0.31, 0, 0]} size={[0.035, 0.84, 0.045]} r={0.01} mat={clay("#FFFFFF")} /></group>)}</group>;
const Kitchen: Shot = ({ t, T }) => {
  const clo = t > T.gyu.start, op = clo ? smooth((t - T.win + 0.3) / 0.7) : 0, tp = clo ? smooth((t - T.tap + 0.2) / 0.5) : 0, V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.4, yaw: 0.06, pitch: 0.08 }, { at: 0.01, dur: 6, c: [0, 1.05, 0], h: 2.2, yaw: -0.05, pitch: 0.08 }, { at: T.clo.start - 0.2, c: [0, 1.12, 0], h: 2.6, yaw: 0.05, pitch: 0.07 }, { at: T.clo.start, dur: 8, c: [0, 1.12, 0], h: 2.45, yaw: -0.03, pitch: 0.07 }]);
  const pic = (x: number, on: number, bad: boolean, kind: "match" | "switch") => on < 0.03 ? null : <group position={[x, 0.42, 0.62]} scale={on}><mesh material={gloss(bad ? RED : GRN)}><torusGeometry args={[0.17, 0.022, 12, 44]} /></mesh><mesh position={[0, 0, -0.02]} material={clay("#FFFFFF")}><circleGeometry args={[0.16, 40]} /></mesh>{kind === "match" ? <><Seg a={[-0.05, -0.1, 0]} b={[0.03, 0.03, 0]} r={0.011} mat={clay("#D9B48A")} /><Ball at={[0.04, 0.06, 0]} r={[0.024, 0.04, 0.02]} mat={clay("#F2913A", { emissive: "#F2913A", glow: 0.6 })} /></> : <><RBox at={[0, 0, 0]} size={[0.14, 0.17, 0.03]} r={0.02} mat={clay("#E9ECF1")} /><RBox at={[0, 0.01, 0.02]} size={[0.06, 0.09, 0.03]} r={0.01} rot={[0.25, 0, 0]} mat={clay("#FFFFFF")} /></>}{bad ? <Seg a={[-0.12, 0.12, 0.05]} b={[0.12, -0.12, 0.05]} r={0.018} mat={gloss(RED)} /> : null}</group>;
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#F6E4CF" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#EBD3B8" /><Window at={[-0.72, 1.55, -1.1]} open={op} /><group position={[0.55, 0, -0.35]}><Stove t={t} flame={false} /></group><Tube name="gspipe" pts={[[1.12, 0.1, -0.6], [1.12, 1.2, -0.6], [1.12, 2.6, -0.6]]} r={0.03} mat={gloss("#F2C230")} /><group position={[1.12, 1.18, -0.55]} rotation={[0, 0, (Math.PI / 2) * tp]}><RBox at={[0, 0, 0.05]} size={[0.045, 0.24, 0.03]} r={0.012} mat={gloss(RED)} /></group>
        <Toy at={[-0.42, 0, 0.15]} yaw={0.35} look={HERO} pose={clo ? { arms: [{ to: [-0.1, 1.45, 0.3], pole: [-1, -0.3, 0] }, { to: [0.22, 1.3, 0.3], pole: [1, -0.6, 0] }], face: { eyes: 1, brow: 0.4, smile: 0.4, look: [0, 0] } } : { lean: -0.05, arms: [{ swing: 0.05, bend: 0.2 }, { to: [0.07, 1.42, 0.27], pole: [1, -0.6, 0] }], face: { eyes: 0.85, brow: -0.4, worry: 0.5, smile: -0.5, look: [0.5, -0.1] } }} />
        <Smell id="a" at={[0.42 - 0.7 * op, 1.32 + 0.12 * op, 0.0 - 0.7 * op]} w={1.05} t={t} on={1 - 0.75 * op} /><Smell id="b" at={[0.5 - 0.7 * op, 1.52, -0.12 - 0.6 * op]} w={0.8} t={t + 1.3} on={1 - 0.95 * op} h={0.07} />{clo ? <>{pic(-0.12, smooth((t - T.fire + 0.2) / 0.4), true, "match")}{pic(0.32, smooth((t - T.fire - 0.3) / 0.4), true, "switch")}</> : null}</Studio>
      <Tag x={760} y={640} on={clo ? 0 : Math.min(1.06, pop(t, T.add))} bg="#D9F2E0" size={48}>ավելացված է</Tag>
    </>
  );
};

// outside, away from the house: the call
const Outside: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0.1, 1.1, 0], h: 2.7, yaw: 0.1, pitch: 0.06 }, { at: T.call - 0.25, dur: 5, c: [0.1, 1.1, 0], h: 2.5, yaw: -0.05, pitch: 0.06 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} floor={false} bg="#CFE4F3" keyDir={[-2.8, 5, 5]} light={2.3}><RBox at={[0, 2, -4]} size={[16, 10, 0.1]} r={0.01} mat={clay("#BFDCF0", { rough: 1 })} /><RBox at={[0, -0.05, 0]} size={[14, 0.1, 9]} r={0.01} mat={clay("#B9C98E", { rough: 1 })} /><RBox at={[-1.35, 0.95, -2.2]} size={[1.9, 1.9, 1.0]} r={0.03} mat={clay("#E6AE9E", { rough: 0.95 })} /><RBox at={[-1.35, 1.95, -2.2]} size={[2.1, 0.12, 1.2]} r={0.03} mat={clay("#8E6B58")} />{[-1.75, -0.95].map((x) => <React.Fragment key={x}><RBox at={[x, 1.3, -1.68]} size={[0.42, 0.55, 0.03]} r={0.01} mat={clay("#6FB2DC")} /><RBox at={[x - 0.27, 1.3, -1.55]} size={[0.03, 0.55, 0.26]} r={0.01} mat={clay("#FFFFFF")} /></React.Fragment>)}<Smell id="o" at={[-1.2, 1.75, -1.4]} w={0.9} t={t} on={0.8} h={0.07} />
        <Toy at={[0.55, 0, 0.2]} yaw={-0.35} look={HERO} pose={{ arms: [{ swing: 0.05, bend: 0.2 }, { to: [0.2, 1.42, 0.14], pole: [1, -0.6, 0] }], face: { eyes: 1, brow: 0.4, open: 0.4 * Math.abs(Math.sin(t * 8)), smile: 0.1 } }} /><RBox at={[0.72, 1.45, 0.3]} size={[0.05, 0.2, 0.1]} r={0.02} rot={[0.2, -0.35, 0]} mat={gloss("#2E2933")} /></Studio>
      <Tag x={330} y={640} on={Math.min(1.08, pop(t, T.call + 0.5))} bg="#FFD43B" size={92}>1-04</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the school, empty, in the afternoon
const School: Shot = ({ t, T }) => {
  const dark = ramp(t, T.out - 0.25, 0.7), g = ramp(t, T.under, 0.6) * (1 - ramp(t, T.out - 0.2, 0.2)), V = shotAt(t, [{ at: 0, c: [0, 0.75, 0], h: 3.0, yaw: 0.35, pitch: 0.2 }, { at: T.sch.start, dur: 11, c: [0, 0.75, 0], h: 2.7, yaw: 0.16, pitch: 0.17 }]), lit = dark < 0.4;
  const win = (x: number, z: number, n: number, ry = 0) => <group position={[x, 0, z]} rotation={[0, ry, 0]}>{Array.from({ length: n }, (_, i) => <RBox key={i} at={[(i - (n - 1) / 2) * 0.21, 0.42, 0]} size={[0.13, 0.22, 0.012]} r={0.006} mat={clay(lit ? "#DCEBF3" : "#2B2C3C", { emissive: "#DCEBF3", glow: lit ? 0.2 : 0 })} shadow={false} />)}</group>;
  return (
    <>
      <Studio view={V} at={[0, 0.5, 0]} area={3.2} floor={false} bg={dark > 0.5 ? "#23243A" : "#CFE0EA"} light={lerp(2.2, 0.5, dark)} ambient={lerp(0.95, 0.45, dark)} keyColor="#FFEBCF" keyDir={[-4, 4.4, 3]} fog={[6, 16]} fogColor={dark > 0.5 ? "#23243A" : "#CFE0EA"}><RBox at={[0, -0.12, 0]} size={[14, 0.1, 10]} r={0.02} mat={clay(dark > 0.5 ? "#4A4A5E" : "#C9AE84", { rough: 1 })} />
        <RBox at={[0, 0.02, -0.2]} size={[2.6, 0.16, 0.62]} r={0.01} mat={clay("#8E6B58", { rough: 0.95 })} /><RBox at={[0, 0.42, -0.2]} size={[2.6, 0.64, 0.62]} r={0.015} mat={clay("#C27A5E", { rough: 0.95 })} /><RBox at={[0, 0.77, -0.2]} size={[2.7, 0.08, 0.72]} r={0.02} mat={clay("#6B5A58", { rough: 0.9 })} />{[-1.1, 1.1].map((x) => <React.Fragment key={x}><RBox at={[x, 0.42, 0.32]} size={[0.44, 0.64, 0.6]} r={0.015} mat={clay("#B97157", { rough: 0.95 })} /><RBox at={[x, 0.77, 0.32]} size={[0.52, 0.08, 0.68]} r={0.02} mat={clay("#6B5A58", { rough: 0.9 })} />{win(x, 0.626, 2)}</React.Fragment>)}{win(-0.58, 0.116, 3)}{win(0.58, 0.116, 3)}<RBox at={[0, 0.46, 0.28]} size={[0.5, 0.72, 0.52]} r={0.015} mat={clay("#B97157", { rough: 0.95 })} /><RBox at={[0, 0.85, 0.28]} size={[0.58, 0.08, 0.6]} r={0.02} mat={clay("#6B5A58", { rough: 0.9 })} /><RBox at={[0, 0.33, 0.55]} size={[0.2, 0.42, 0.02]} r={0.01} mat={clay("#5B4A46")} />
        {[-1.75, 1.8].map((x, i) => <group key={x} position={[x, -0.08, -1.3 - i * 0.4]}>{[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([a, b]) => <Seg key={`${a}${b}`} a={[a, 0, b]} b={[a * 0.15, 1.5, b * 0.15]} r={0.014} mat={clay("#6B5A58")} />)}{[0.4, 0.8, 1.15].map((y) => <RBox key={y} at={[0, y, 0]} size={[0.38 * (1 - y * 0.55), 0.016, 0.38 * (1 - y * 0.55)]} r={0.004} mat={clay("#6B5A58")} />)}</group>)}
        {g > 0.03 ? <RBox at={[0, 0.02, 0.13]} size={[2.5, 0.12, 0.05]} r={0.02} mat={clay("#F4F1EC", { emissive: "#F4F1EC", glow: 0.4 + 0.25 * Math.sin(t * 3), opacity: Math.round(g * 16) / 20 })} shadow={false} /> : null}
        {dark > 0.4 ? <group position={[0, -0.07, 1.15]} scale={1.25}><Seg a={[0, 0, 0]} b={[0, 0.3, 0]} r={0.045} mat={clay("#FFF6E6", { emissive: "#FFC25A", glow: 0.25 })} /><Ball at={[0, 0.39 + 0.006 * Math.sin(t * 8), 0]} r={[0.03, 0.07, 0.03]} mat={clay("#FFB02E", { emissive: "#FF9A1F", glow: 1.1 })} shadow={false} /></group> : null}</Studio>
      <Tag x={540} y={250} on={ramp(t, T.sch.start + 0.2, 0.3) * (1 - dark)} size={46}>Նյու Լոնդոն, Տեխաս, 1937</Tag><Tag p={[0, 0.02, 0.2]} view={V} dy={64} on={g} size={34}>գազը գույն չունի, սա նկար է</Tag>
    </>
  );
};
// ---------------------------------------------------------------- the pipe at the station: a drop falls into the stream
const Pipe: React.FC<{ t: number; rate: number }> = ({ t, rate }) => (
  <group><Seg a={[-1.7, 0.72, 0]} b={[1.7, 0.72, 0]} r={0.24} mat={clay("#D9E6F0", { opacity: 0.36, rough: 0.04, coat: 1 })} shadow={false} />{[-1.0, 1.0].map((x) => <mesh key={x} position={[x, 0.72, 0]} rotation={[0, Math.PI / 2, 0]} material={gloss("#F2C230")} castShadow><torusGeometry args={[0.25, 0.04, 12, 44]} /></mesh>)}
    <Lathe name="gstank" at={[0, 1.24, 0]} pts={[[0, 0], [0.05, 0], [0.24, 0.14], [0.26, 0.2], [0.26, 0.5], [0.2, 0.6], [0, 0.62]]} mat={clay(GRN, { opacity: 0.85, rough: 0.15, coat: 1 })} /><Seg a={[0, 1.26, 0]} b={[0, 0.97, 0]} r={0.035} mat={metal()} /><mesh position={[0.1, 1.12, 0]} rotation={[0, Math.PI / 2, 0]} material={gloss(RED)}><torusGeometry args={[0.06, 0.014, 8, 24]} /></mesh>
    {Array.from({ length: rate > 1 ? 7 : 1 }, (_, i) => { const q = (t * (rate > 1 ? 2.4 : 0.8) + i / 7) % 1; return <Ball key={i} at={[0, 0.96 - 0.24 * q * q, 0]} r={[0.028, 0.036, 0.028]} mat={gloss(GRN)} shadow={false} />; })}
    <Copies geo={keep("gsdot", () => new THREE.SphereGeometry(1, 8, 6))} mat={clay("#FFFFFF", { rough: 0.6 })} shadow={false} items={Array.from({ length: 150 }, (_, i) => { const x = ((rnd(`qx${i}`, 0, 3.4) + t * 0.55) % 3.4) - 1.7, a = rnd(`qa${i}`, 0, 6.28), r = 0.19 * Math.sqrt(rnd(`qr${i}`)), gr = x > 0 && i % (rate > 1 ? 3 : 14) === 0; return { p: [x, 0.72 + r * Math.sin(a), r * Math.cos(a)] as V3, s: gr ? 0.026 : 0.016, c: gr ? GRN : "#AEB6C2" }; })} /></group>
);
const Law: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.3, yaw: 0.16, pitch: 0.08 }, { at: T.law.start, dur: 6, c: [0, 1.02, 0], h: 2.15, yaw: -0.02, pitch: 0.08 }]);
  return <><Studio view={V} at={[0, 0.9, 0]} area={2.6} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#D2E4F1" /><Pipe t={t} rate={1} /></Studio><Stamp x={540} y={330} on={clamp01((t - T.stamp + 0.3) / 0.25)} color="#B4434A" size={78}>պարտադիր</Stamp></>;
};
const Shelf: Shot = ({ t, T }) => {
  const y = Math.round(lerp(1937, 1920, smooth((t - T.y17 + 1.2) / 1.4))), V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.1, yaw: 0.2, pitch: 0.08 }, { at: T.kno.start, dur: 10, c: [0, 1.05, 0], h: 1.95, yaw: -0.05, pitch: 0.08 }]);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.4} bg="#EFE4D2" keyDir={[-2.8, 5, 5]} light={2.1}><Wall c="#DFD0B8" /><RBox at={[0, 0.5, -0.1]} size={[2.4, 0.07, 0.5]} r={0.02} mat={clay("#8E6B4A", { rough: 0.8 })} />{Array.from({ length: 9 }, (_, i) => <RBox key={i} at={[i < 4 ? -1.02 + i * 0.13 : 0.58 + (i - 4) * 0.13, 0.54 + rnd(`bh${i}`, 0.3, 0.42), -0.12]} size={[0.1, rnd(`bh${i}`, 0.3, 0.42) * 2, 0.34]} r={0.012} mat={clay(["#7A8FA8", "#A8705E", "#8FA07A", "#B59A66", "#7E748F"][i % 5], { rough: 0.9 })} />)}
        <group position={[0, 1.02, 0.08]} rotation={[-0.12, 0.1, 0]}><RBox at={[0, 0, 0]} size={[0.68, 0.94, 0.045]} r={0.012} mat={clay("#CFC7B6", { rough: 0.95 })} /><Words at={[0, 0.33, 0.026]} h={0.05} max={0.56} color="#4A4452">BUREAU OF MINES</Words><Words at={[0, 0.1, 0.026]} h={0.06} max={0.56} color="#4A4452">Stenches for Detecting</Words><Words at={[0, 0.0, 0.026]} h={0.06} max={0.56} color="#4A4452">Leakage of Gas</Words><Words at={[0, -0.32, 0.026]} h={0.12} color="#B4434A">1920</Words></group>{Array.from({ length: 40 }, (_, i) => <Ball key={i} at={[rnd(`dx${i}`, -0.7, 0.7), 0.6 + ((rnd(`dy${i}`, 0, 1.4) + t * 0.05) % 1.4), rnd(`dz${i}`, 0.2, 0.6)]} r={0.006} mat={clay("#FFF6E6", { emissive: "#FFF6E6", glow: 0.4 })} shadow={false} />)}</Studio>
      <Tag x={540} y={250} on={t < T.ger - 0.2 ? ramp(t, T.kno.start + 0.4, 0.3) : 0} bg={y === 1920 ? "#FFD43B" : "#FFFFFF"} size={66}>{y}</Tag><Tag x={540} y={250} on={Math.min(1.05, pop(t, T.ger))} bg="#D9F2E0" size={44}>գերմանական քաղաքներ՝ օրենք</Tag>
    </>
  );
};
const Drop: Shot = ({ t, T }) => {
  const cloud = t > T.name + 1.1, k = smooth((t - T.name - 1.1) / 0.6), z = smooth((t - T.six + 0.3) / 0.5), V = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.2, yaw: -0.14, pitch: 0.08 }, { at: T.dro.start, dur: 4, c: [0, 1.02, 0], h: 2.05, yaw: 0, pitch: 0.08 }]), sn = 1 + 0.06 * Math.sin(t * 9) * ramp(t, T.nose, 0.3);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.6} floor={!cloud} bg={cloud ? "#EEF1F5" : "#E3EFF8"} keyDir={[-2.8, 5, 5]} light={2.3}><Wall c={cloud ? "#E1E6EC" : "#D2E4F1"} />{!cloud ? <Pipe t={t} rate={1} /> : <>
        <Copies geo={keep("gsdot", () => new THREE.SphereGeometry(1, 8, 6))} mat={clay("#FFFFFF", { rough: 0.7 })} shadow={false} items={Array.from({ length: 2600 }, (_, i) => ({ p: [rnd(`mx${i}`, -1.25, 1.25) + 0.02 * Math.sin(t * 2 + i), 1.25 + rnd(`my${i}`, -0.62, 0.62) + 0.02 * Math.cos(t * 1.7 + i), rnd(`mz${i}`, -0.5, 0.1)] as V3, s: 0.013 * k, c: "#A5AEBB" }))} />{([[-0.85, 1.6], [-0.3, 1.02], [0.12, 1.66], [0.52, 1.2], [0.95, 1.6], [-0.7, 0.9]] as [number, number][]).map(([x, y], i) => <Ball key={i} at={[x, y + 0.02 * Math.sin(t * 2 + i), 0.2]} r={0.02 + 0.035 * z * (1 + 0.15 * Math.sin(t * 6 + i))} mat={gloss(GRN, { emissive: GRN, glow: 0.35 })} />)}
        {t > T.nose - 0.3 ? <group position={[0, 0.36, 0.5]} scale={smooth((t - T.nose + 0.3) / 0.4)}><Ball at={[0, 0.1, 0]} r={[0.13 * sn, 0.24, 0.16]} mat={clay("#F7CBA6", { rough: 0.55 })} />{[-1, 1].map((s) => <React.Fragment key={s}><Ball at={[s * 0.12 * sn, -0.06, 0.02]} r={[0.1 * sn, 0.085, 0.1]} mat={clay("#F4C09A", { rough: 0.55 })} /><Ball at={[s * 0.085, -0.115, 0.085]} r={[0.035 * sn, 0.022, 0.03]} mat={clay("#8E4F3A")} shadow={false} /></React.Fragment>)}</group> : null}</>}</Studio>
      <Tag x={540} y={250} on={cloud ? 0 : Math.min(1.05, pop(t, T.name))} bg="#D9F2E0" size={52}>էթիլմերկապտան</Tag><Tag x={540} y={250} on={cloud ? z : 0} bg="#D9F2E0" size={52}>6 / 1 000 000</Tag>
    </>
  );
};
const Scale: Shot = ({ t, T }) => {
  const Yv = (p: number) => 0.35 + p * 0.082, lv = 1 * smooth((t - T.one + 0.9) / 1.0) + 3.6 * smooth((t - T.five + 0.4) / 0.9), V = shotAt(t, [{ at: 0, c: [0, 1.08, 0], h: 2.4, yaw: 0.14, pitch: 0.06 }, { at: T.sca.start, dur: 8, c: [0, 1.08, 0], h: 2.25, yaw: -0.04, pitch: 0.06 }]), bell = t > T.one && t < T.five ? 0.35 * Math.sin(t * 22) : 0;
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.6} bg="#F6ECDD" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#EADBC4" /><RBox at={[0, Yv(9), -0.02]} size={[0.62, 1.54, 0.4]} r={0.03} mat={clay("#FFFFFF", { opacity: 0.35, rough: 0.05, coat: 1 })} shadow={false} /><RBox at={[0, Yv(10.7), -0.24]} size={[0.6, 12.6 * 0.082, 0.02]} r={0.01} mat={clay("#F3A7A0", { rough: 0.8 })} /><RBox at={[0, Yv(2.2), -0.24]} size={[0.6, 4.4 * 0.082, 0.02]} r={0.01} mat={clay("#BFE6C6", { rough: 0.8 })} /><RBox at={[0, (Yv(0) + Yv(lv)) / 2, 0]} size={[0.54, Math.max(0.01, Yv(lv) - Yv(0)), 0.32]} r={0.008} mat={clay(lv > 4.4 ? RED : GRN, { opacity: 0.75, rough: 0.2 })} />
        {[0, 5, 10, 15].map((p) => <RBox key={p} at={[-0.36, Yv(p), 0.1]} size={[0.12, 0.014, 0.05]} r={0.004} mat={clay("#2E2933")} />)}<RBox at={[0.4, Yv(1), 0.1]} size={[0.2, 0.018, 0.05]} r={0.004} mat={clay(GRN)} /><group position={[0.78, Yv(1) + 0.24, 0.1]} rotation={[0, 0, bell]}><Lathe name="gsbell" at={[0, -0.22, 0]} pts={[[0, 0.24], [0.05, 0.23], [0.08, 0.16], [0.09, 0.07], [0.14, 0], [0.12, 0], [0.07, 0.06], [0, 0.2]]} mat={metal("#E2B12A")} /><Ball at={[0, -0.22, 0]} r={0.026} mat={metal("#C98A4A")} /></group></Studio>
      {[5, 15].map((p) => <Tag key={p} p={[-0.42, Yv(p), 0.1]} view={V} dx={-62} on={1} size={34}>{p}%</Tag>)}<Tag p={[0.4, Yv(1), 0.1]} view={V} dx={60} dy={64} on={Math.min(1.05, pop(t, T.one))} bg="#D9F2E0" size={40}>1%՝ արդեն հստակ</Tag><Tag p={[0.3, Yv(8), 0.1]} view={V} dx={170} on={Math.min(1.05, pop(t, T.five))} bg="#F6CFCB" size={40}>կարող է պայթել</Tag>
    </>
  );
};
const Town: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.8, 0], h: 3.0, yaw: 0.25, pitch: 0.2 }, { at: T.gyu.start, dur: 9, c: [0, 0.8, 0], h: 2.7, yaw: 0.02, pitch: 0.17 }]), fix = t > T.broke - 0.35, W = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.1, yaw: 0.1, pitch: 0.08 }]);
  return fix ? <><Studio view={W} at={[0, 0.9, 0]} area={2.6} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#D2E4F1" /><Pipe t={t} rate={7} /></Studio><Tag x={540} y={250} on={1} bg="#D9F2E0" size={50}>չափից շատ</Tag></> : (
    <>
      <Studio view={V} at={[0, 0.6, 0]} area={3.4} floor={false} bg="#2A2F4E" light={1.0} ambient={0.6} keyColor="#CFE0FF" keyDir={[-3, 5, 4]} fog={[6, 16]} fogColor="#2A2F4E"><RBox at={[0, -0.05, -1]} size={[14, 0.1, 12]} r={0.02} mat={clay("#C9D3E6", { rough: 1 })} />
        {Array.from({ length: 22 }, (_, i) => { const x = ((i * 0.71) % 4.4) - 2.2 + rnd(`tx${i}`, -0.1, 0.1), z = 0.6 - Math.floor(i / 6) * 0.95, h = rnd(`tw${i}`, 0.35, 0.62); return <group key={i} position={[x, 0, z]}><RBox at={[0, h / 2, 0]} size={[0.56, h, 0.46]} r={0.015} mat={clay(["#3E3A44", "#5A4038", "#4A3B3A"][i % 3], { rough: 0.95 })} /><RBox at={[0, h + 0.03, 0]} size={[0.62, 0.07, 0.52]} r={0.02} mat={clay("#E9EEF6", { rough: 1 })} />{[-0.13, 0.13].map((w) => <RBox key={w} at={[w, h * 0.55, 0.232]} size={[0.1, 0.13, 0.01]} r={0.004} mat={clay("#FFE3A3", { emissive: "#FFC25A", glow: 0.6 })} shadow={false} />)}</group>; })}
        <group position={[0.2, 0, -1.3]}><RBox at={[0, 0.55, 0]} size={[0.6, 1.1, 0.6]} r={0.02} mat={clay("#4A3B3A", { rough: 0.95 })} /><Lathe name="gsdome" at={[0, 1.1, 0]} pts={[[0, 0.62], [0.2, 0.25], [0.21, 0], [0, 0]]} mat={clay("#5A4038", { rough: 0.95 })} /></group>{[0, 1, 2, 3, 4].map((i) => <Smell key={i} id={`g${i}`} at={[-0.7 + 0.35 * i + 0.1 * Math.sin(t + i), 0.85 + 0.22 * (i % 3), 0.4 - i * 0.3]} w={1.7} t={t + i * 0.8} on={1} h={0.09} />)}</Studio>
      <Tag x={540} y={250} on={1} size={48}>Գյումրի, 2022</Tag><Tag x={540} y={350} on={Math.min(1.05, pop(t, T.noleak))} bg="#D9F2E0" size={44}>արտահոսք չկա</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Kitchen], [T.sch.start - 0.05, School], [T.law.start - 0.05, Law], [T.kno.start - 0.05, Shelf], [T.dro.start - 0.05, Drop], [T.sca.start - 0.05, Scale], [T.gyu.start - 0.05, Town], [T.clo.start - 0.05, Kitchen], [T.call - 0.25, Outside]], "Գազը գրեթե հոտ չունի։|Ո՞վ է ավելացնում", "Այդ հոտը քեզ|զգուշացնում է", { size: 76 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.add, name: "pop" }, { t: T.under, name: "swish" }, { t: T.stamp, name: "thud" }, { t: T.smell, name: "pluck1" }, { t: T.y17, name: "ding" }, { t: T.ger, name: "pop" }, { t: T.name, name: "pluck2" }, { t: T.six, name: "ding" }, { t: T.nose, name: "pop" }, { t: T.one, name: "chime" }, { t: T.five, name: "thud" }, { t: T.noleak, name: "pop" }, { t: T.broke, name: "swish" }, { t: T.win, name: "swish" }, { t: T.tap, name: "pluck1" }, { t: T.call, name: "ding" }];
};
export const GAS_SMELL: StudioDef = { id: "GasSmell3D", short: "gas_smell", page: ["#F6E4CF", "#EBD3B8"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
