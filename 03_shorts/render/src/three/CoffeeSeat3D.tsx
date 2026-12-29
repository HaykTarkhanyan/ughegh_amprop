// coffee_seat: caffeine takes adenosine's seat and does not switch it on (03_shorts/coffee_seat: script, FACTS.md). 3D studio (DECISIONS #77).
// Ten seats; about five go to caffeine (54% after one cup in the study), some adenosine still sits, the two keep changing places. The curves are true halvings with 2.7 and 9.9 hours.
// Colours: violet = adenosine (tiredness), brown = caffeine; a lamp on a seat = the brake is on, the cell is calmer.
import React from "react";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/coffee_seat.json";
import type { V3 } from "./kit3";
import { clamp01, mix3 } from "./kit3";
import { Ball, INKY, Lathe, RBox, Seg, Studio, Tag, Toy, Tube, clay, gloss, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Stamp } from "./parts/labels";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  two: S.at("hook", "2", 0), min: S.at("hook", "2", 1), why: S.at("hook", "ինչո՞ւ"),
  ade: S.beat("adenosine"), name: S.at("adenosine", "ադենոզինը"), sit: S.at("adenosine", "նստում"), calm: S.at("adenosine", "քունդ"),
  caf: S.beat("caffeine"), same: S.at("caffeine", "նույն"), not: S.at("caffeine", "ոչինչ"), stand: S.at("caffeine", "կանգնած"),
  hal: S.beat("half"), half: S.at("half", "կեսը"),
  lea: S.beat("leave"), h3: S.at("leave", "3-ից"), h10: S.at("leave", "10"), eve: S.at("leave", "Երեկոյան"),
  tir: S.beat("tired"), h49: S.at("tired", "49"), feel: S.at("tired", "հանգստացած", 0), fast: S.at("tired", "10"), n5: S.at("tired", "5"), n20: S.at("tired", "20"),
  cra: S.beat("crash"), rush: S.at("crash", "միանգամից"), none: S.at("crash", "չգտանք"),
  clo: S.beat("closing"), seat: S.at("closing", "աթոռն"),
  hookEnd: S.beat("adenosine").start, last: S.beat("closing").start + 0.2, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, ADE = "#8A6FC2", CAF = "#7A4A2A";

const Wall: React.FC<{ c: string }> = ({ c }) => <RBox at={[0, 1.8, -1.3]} size={[10, 5.6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} />;
const Cup: React.FC<{ at: V3; s?: number; fill?: number }> = ({ at, s = 1, fill = 1 }) => (
  <group position={at} scale={s}><Lathe name="cscup" at={[0, 0, 0]} pts={[[0, 0], [0.13, 0], [0.17, 0.04], [0.19, 0.26], [0.175, 0.26], [0.155, 0.05], [0, 0.03]]} mat={gloss("#F4F1EC")} /><mesh position={[0.2, 0.14, 0]} material={gloss("#F4F1EC")} castShadow><torusGeometry args={[0.065, 0.018, 12, 32]} /></mesh>
    <mesh position={[0, 0.05 + 0.18 * fill, 0]} rotation={[-Math.PI / 2, 0, 0]} material={gloss("#2E1A10", { rough: 0.15 })}><circleGeometry args={[0.155 + 0.02 * fill, 40]} /></mesh></group>
);
// the two molecules as little people: the same double ring (that is why both fit), adenosine with a sugar ring on top and larger, caffeine with three small methyl bumps
const Mol: React.FC<{ at: V3; kind: "a" | "c"; s?: number; t: number; id: number; up?: number }> = ({ at, kind, s = 1, t, id, up = 0 }) => {
  const c = kind === "a" ? ADE : CAF, m = gloss(c, { rough: 0.35 }), k = kind === "a" ? 1 : 0.82, bob = 0.008 * Math.sin(t * 3 + id * 1.9), lid = kind === "a" ? 0.45 : 1;
  return (
    <group position={[at[0], at[1] + bob, at[2]]} scale={s * k}>
      <Ball at={[-0.05, 0.1, 0]} r={[0.085, 0.09, 0.06]} mat={m} /><Ball at={[0.06, 0.1, 0]} r={[0.07, 0.075, 0.055]} mat={m} />
      {kind === "a" ? <Ball at={[0.0, 0.22, 0]} r={[0.07, 0.065, 0.055]} mat={gloss("#A48DD6", { rough: 0.35 })} /> : ([[-0.13, 0.15, 0], [0.13, 0.13, 0], [0.0, 0.2, 0]] as V3[]).map((p, i) => <Ball key={i} at={p} r={0.03} mat={gloss("#A66A3E")} />)}
      {[-0.035, 0.035].map((x) => <React.Fragment key={x}><Ball at={[x, 0.12, 0.056]} r={[0.02, 0.021 * lid + 0.002, 0.008]} mat={clay("#FFFFFF")} shadow={false} /><Ball at={[x, 0.118, 0.062]} r={[0.011, 0.012 * lid + 0.002, 0.006]} mat={clay("#2B2530")} shadow={false} /></React.Fragment>)}
      <Seg a={[-0.016, 0.076, 0.06]} b={[0.016, 0.076 + (kind === "a" ? 0 : 0.004), 0.06]} r={0.004} mat={clay("#2B2530")} shadow={false} />
      {up > 0.3 ? [-0.03, 0.04].map((x) => <Seg key={x} a={[x, 0.03, 0]} b={[x, -0.05, 0.01]} r={0.014} mat={m} />) : null}
    </group>
  );
};
const Seat: React.FC<{ at: V3; on: number }> = ({ at, on }) => (
  <group position={at}><RBox at={[0, 0.05, 0]} size={[0.25, 0.07, 0.16]} r={0.03} mat={clay("#F3B6AE", { rough: 0.7 })} /><RBox at={[0, 0.17, -0.07]} size={[0.25, 0.26, 0.05]} r={0.03} mat={clay("#EE9F96", { rough: 0.7 })} />{[-1, 1].map((s) => <RBox key={s} at={[s * 0.125, 0.11, 0]} size={[0.045, 0.1, 0.17]} r={0.02} mat={clay("#E88F86", { rough: 0.7 })} />)}
    <Ball at={[0, 0.345, -0.07]} r={0.032} mat={on > 0.5 ? clay("#FFD43B", { emissive: "#FFC21A", glow: 0.9 }) : clay("#8E8596", { rough: 0.5 })} shadow={false} /></group>
);
const SEATS: V3[] = Array.from({ length: 10 }, (_, i): V3 => [((i % 5) - 2) * 0.36, i < 5 ? 0.98 : 0.42, i < 5 ? -0.12 : 0.2]);
const TAKEN = [1, 3, 5, 7, 9]; // the seats caffeine gets; adenosine keeps 0, 2, 6 (and 8 for a while), 4 stays empty
const Cell: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.35, yaw: 0.12, pitch: 0.14 }, { at: T.ade.start, dur: 9, c: [0, 0.98, 0], h: 2.2, yaw: 0, pitch: 0.12 }, { at: T.caf.start, dur: 9, c: [0, 0.96, 0], h: 2.1, yaw: -0.08, pitch: 0.12 }, { at: T.hal.start, dur: 6, c: [0, 0.96, 0], h: 2.2, yaw: 0.04, pitch: 0.12 }]);
  const swap = t > T.hal.start ? Math.floor((t - T.hal.start) / 1.3) : 0; // they come and go: every 1.3 s one pair changes places, the count stays
  const caf = TAKEN.map((s, i) => (swap % 5 === i && swap > 0 ? [2, 0, 6, 8, 4][i] : s)), lamps: boolean[] = [];
  const A = [0, 2, 6, 8, 1, 3, 5, 7].map((home, i) => { const inn = smooth((t - T.sit + 0.3 - 0.22 * i) / 0.6), k = TAKEN.indexOf(home), out = k >= 0 ? smooth((t - T.same - 0.12 * k + 0.2) / 0.5) : caf.includes(home) && t > T.hal.start ? 1 : 0, s = SEATS[home], from: V3 = [s[0] * 1.3 + (i % 2 ? 0.7 : -0.7), 1.9 + 0.1 * i, 0.5], q = k >= 0 ? k : 2, beside: V3 = [(q - 2) * 0.4, 0.04, 0.62]; const p = mix3(mix3(from, [s[0], s[1] + 0.07, s[2] + 0.02], inn), beside, out); if (inn > 0.9 && out < 0.3) lamps[home] = true; return { p, inn, out, i }; });
  const calm = clamp01(lamps.filter(Boolean).length / 7);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.6} floor={false} bg="#FBE3DF" keyDir={[-2.4, 4.5, 5]} light={2.2}>
        <RBox at={[0, 0.98, -0.5]} size={[3.4, 0.42, 0.7]} r={0.2} mat={clay("#F6CFC6", { rough: 0.75 })} /><RBox at={[0, 0.42, -0.2]} size={[3.6, 0.42, 0.7]} r={0.2} mat={clay("#F2C0B6", { rough: 0.75 })} /><Ball at={[0, 1.52, -1.2]} r={[1.5, 0.95, 0.7]} mat={clay("#F9DAD2", { rough: 0.8, emissive: "#F08BA8", glow: 0.12 * (1 - calm) * (0.5 + 0.5 * Math.sin(t * 9)) })} />
        {[-0.24, 0.24].map((x) => <React.Fragment key={x}><Ball at={[x, 1.72, -0.55]} r={[0.1, 0.105 * lerp(1, 0.25, calm), 0.03]} mat={clay("#FFFFFF")} shadow={false} /><Ball at={[x, 1.7, -0.522]} r={[0.05, 0.055 * lerp(1, 0.25, calm), 0.02]} mat={clay("#2B2530")} shadow={false} /></React.Fragment>)}<Tube name="csmouth" pts={[[-0.09, 1.52, -0.52], [0, 1.49, -0.51], [0.09, 1.52, -0.52]]} r={0.011} mat={clay("#2B2530")} shadow={false} />
        {SEATS.map((s, i) => <Seat key={i} at={s} on={lamps[i] ? 1 : 0} />)}
        {A.map((a) => (a.inn < 0.02 ? null : <Mol key={a.i} at={a.p} kind="a" t={t} id={a.i} up={a.out} />))}
        {t > T.caf.start ? caf.map((h, i) => { const k = smooth((t - T.same - 0.12 * i + 0.1) / 0.55), s = SEATS[h]; return k < 0.02 ? null : <Mol key={i} at={mix3([s[0] * 1.2 + (i % 2 ? -0.6 : 0.6), 2.0, 0.6], [s[0], s[1] + 0.07, s[2] + 0.03], k)} kind="c" t={t} id={i + 20} />; }) : null}
      </Studio>
      <Tag x={540} y={240} on={ramp(t, T.name, 0.3) * (1 - ramp(t, T.caf.start - 0.3, 0.2))} bg="#DDD3F2" size={52}>ադենոզին</Tag>
      <Tag x={540} y={240} on={ramp(t, T.caf.start + 0.1, 0.3) * (1 - ramp(t, T.hal.start - 0.3, 0.2))} bg="#E9CDB4" size={52}>կոֆեին</Tag>
      <Tag x={540} y={240} on={Math.min(1.06, pop(t, T.half))} bg="#FFD43B" size={52}>մոտ կեսը</Tag>
    </>
  );
};

const Table: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.35, yaw: 0.04, pitch: 0.12 }, { at: 0.01, dur: 6, c: [0, 1.02, 0], h: 2.15, yaw: -0.04, pitch: 0.12 }]), b = 0.05;
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#F6E4CF" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#EBD3B8" /><RBox at={[0, 0.34, 0.34]} size={[1.8, 0.68, 0.7]} r={0.04} mat={clay("#A9785A", { rough: 0.8 })} />
        <Toy at={[0, -0.05, -0.18]} look={HERO} pose={{ lean: 0.14 + 0.03 * Math.sin(t * 1.3), arms: [{ to: [-0.22, 0.86, 0.36], pole: [-1, -0.2, -0.2] }, { to: [0.22, 0.86, 0.36], pole: [1, -0.2, -0.2] }], face: { eyes: 0.32 + 0.1 * Math.sin(t * 1.3), brow: 0.2, worry: 0.3, smile: -0.1, look: [0, -0.5] } }} /><Cup at={[0, 0.68, 0.4]} s={1.15} />
        <group position={[0.62, 1.32, 0.3]} rotation={[0, -0.1, 0.05 * Math.sin(t * 2)]}><RBox at={[0, 0, 0]} size={[0.5, 0.26, 0.09]} r={0.04} mat={clay("#FFFFFF", { rough: 0.5 })} /><RBox at={[0.275, 0, 0]} size={[0.05, 0.12, 0.07]} r={0.015} mat={clay("#5B5563")} /><RBox at={[0, 0, 0.03]} size={[0.44, 0.2, 0.05]} r={0.02} mat={clay("#4A4452")} /><RBox at={[-0.205 + b / 2, 0, 0.055]} size={[b * 0.6, 0.18, 0.02]} r={0.006} mat={clay("#D7263D", { emissive: "#D7263D", glow: 0.5 })} /></group></Studio>
      <Tag p={[0.62, 1.12, 0.3]} view={V} dy={40} on={Math.min(1.06, pop(t, T.two))} bg="#F6CFCB" size={46}>2 կկալ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- how it leaves: halves again and again
const GX = (h: number) => -0.95 + (h / 12) * 1.95, GY = (v: number) => 0.45 + v * 1.0;
const Leave: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.6, yaw: 0.12, pitch: 0.06 }, { at: T.lea.start, dur: 9, c: [0, 1.0, 0], h: 2.45, yaw: -0.05, pitch: 0.06 }]), g = clamp01((t - T.lea.start - 0.4) / Math.max(1.5, T.h10 - T.lea.start));
  const cv = (hl: number) => keep(`cscv${hl}`, () => Array.from({ length: 49 }, (_, i): V3 => [GX(i / 4), GY(Math.pow(0.5, i / 4 / hl)), 0.05]));
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#D2E4F1" /><RBox at={[0.02, 0.98, -0.06]} size={[2.2, 1.4, 0.06]} r={0.04} mat={clay("#FFFFFF", { rough: 0.8 })} />
        <Seg a={[GX(0), GY(0), 0]} b={[GX(12), GY(0), 0]} r={0.009} mat={clay("#6B6474")} /><Seg a={[GX(0), GY(0), 0]} b={[GX(0), GY(1.08), 0]} r={0.009} mat={clay("#6B6474")} />{Array.from({ length: 24 }, (_, i) => <Seg key={i} a={[GX(i * 0.5), GY(0.5), -0.02]} b={[GX(i * 0.5 + 0.26), GY(0.5), -0.02]} r={0.005} mat={clay("#B9B1C2")} shadow={false} />)}
        <Tube name="csfast" pts={cv(2.7)} r={0.018} to={g} mat={gloss("#C98A4A")} /><Tube name="csslow" pts={cv(9.9)} r={0.018} to={g} mat={gloss(CAF)} />
        {t > T.h3 ? <><Seg a={[GX(2.7), GY(0), 0.02]} b={[GX(2.7), GY(0.5), 0.02]} r={0.006} mat={clay("#C98A4A")} /><Ball at={[GX(2.7), GY(0.5), 0.05]} r={0.034} mat={gloss("#C98A4A")} /></> : null}{t > T.h10 ? <><Seg a={[GX(9.9), GY(0), 0.02]} b={[GX(9.9), GY(0.5), 0.02]} r={0.006} mat={clay(CAF)} /><Ball at={[GX(9.9), GY(0.5), 0.05]} r={0.034} mat={gloss(CAF)} /></> : null}</Studio>
      <Tag p={[GX(2.7), GY(0), 0]} view={V} dy={46} on={Math.min(1.05, pop(t, T.h3))} bg="#F3DFC6" size={40}>≈ 3 ժամ</Tag><Tag p={[GX(9.9), GY(0), 0]} view={V} dy={46} on={Math.min(1.05, pop(t, T.h10))} bg="#E9CDB4" size={40}>≈ 10 ժամ</Tag><Tag p={[GX(0), GY(0.5), 0]} view={V} dx={64} on={ramp(t, T.lea.start + 0.8, 0.3)} size={36}>կեսը</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.eve))} bg="#3B3642" ink="#FFFFFF" size={46}>երեկոյան սուրճ</Tag>
    </>
  );
};
const Tired: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.6, yaw: 0.1, pitch: 0.07 }, { at: T.tir.start, dur: 11, c: [0, 1.0, 0], h: 2.45, yaw: -0.04, pitch: 0.07 }]), f = ramp(t, T.feel - 0.3, 0.4), U = 0.06, B: [number, number, string, string, number][] = [[0.02, 5, "#9AA3B2", "առանց կոֆեինի", T.n5], [0.55, 10, ADE, "կոֆեինով", T.fast], [1.08, 20, "#3FA45B", "հանգստացած", T.n20]], up = (q: number) => smooth((t - q + 0.3) / 0.5);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#ECE6F3" keyDir={[-2.8, 5, 5]} light={2.2}><Wall c="#DFD6EA" />
        <Toy at={[-0.66, 0, 0]} yaw={0.2} look={{ top: "#5B8DEF", hair: "#2C2430", legs: "#44507A" }} pose={{ lean: 0.03, arms: [{ swing: 0.05, bend: 0.2 }, { to: [0.32, lerp(0.9, 1.35, f), 0.3], pole: [1, -0.6, 0] }], face: { eyes: lerp(0.35, 1.05, f), brow: 0.7 * f, smile: lerp(-0.2, 0.9, f) } }} />
        <Toy at={[-1.08, 0, -0.5]} yaw={0.3} look={{ top: "#7E748F", legs: "#6B6280", hair: "#5A5268", skin: "#B5AAC4", shoes: "#6B6280" }} pose={{ lean: 0.24 + 0.03 * Math.sin(t * 1.5), arms: [{ swing: 0.15 }, { swing: 0.15 }], face: { eyes: 0.05, smile: -0.1 } }} />
        {B.map(([x, v, c, , q]) => <RBox key={x} at={[x, (v * U * up(q)) / 2 + 0.004, 0.05]} size={[0.34, v * U * up(q) + 0.008, 0.3]} r={0.004 + 0.02 * up(q)} mat={clay(c, { rough: 0.55 })} />)}</Studio>
      <Tag p={[-0.66, 1.62, 0]} view={V} dy={-118} on={Math.min(1.06, pop(t, T.feel))} bg="#D9F2E0" size={42}>լավ եմ</Tag><Tag x={540} y={250} on={ramp(t, T.h49, 0.3) * (1 - ramp(t, T.feel - 0.4, 0.2))} bg="#DDD3F2" size={52}>49 ժամ առանց քնի</Tag>
      {B.map(([x, v, , s, q], i) => <React.Fragment key={x}><Tag p={[x, v * U * 0.5, 0.2]} view={V} on={up(q) > 0.7 ? 1 : 0} size={40}>{`${v} ր`}</Tag><Tag p={[x, v * U, 0.2]} view={V} dy={i === 1 ? -34 : -34} on={up(q) > 0.8 ? 1 : 0} bg="#FFFFFF" size={22}>{s}</Tag></React.Fragment>)}<Tag p={[0.52, 1.6, 0]} view={V} dy={-10} on={ramp(t, T.fast - 0.2, 0.3)} size={34}>րոպե՝ մինչև քունը</Tag>
    </>
  );
};
const Crash: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.4, yaw: 0.2, pitch: 0.14 }, { at: T.cra.start, dur: 9, c: [0, 0.95, 0], h: 2.25, yaw: 0, pitch: 0.12 }]), k = smooth((t - T.cra.start - 0.4) / Math.max(1.4, T.rush - T.cra.start + 0.6)), st = clamp01((t - T.none + 0.35) / 0.25);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#F1ECE4" keyDir={[-2.4, 4.5, 5]} light={2.2}><Wall c="#E4DCCF" />
        <Toy at={[0.72, 0, 0]} yaw={-0.7} look={HERO} pose={{ lean: -0.1 * k, arms: [{ to: [-0.25, 1.25, 0.32] }, { to: [0.25, 1.25, 0.32] }], face: { eyes: 1.2, brow: 1, worry: 0.7, smile: -0.4, look: [-0.5, 0] } }} />
        {Array.from({ length: 26 }, (_, i) => { const r = Math.floor(i / 7), c = i % 7; return <Mol key={i} at={[lerp(-2.6, -0.62, k) + c * 0.13 - r * 0.1 + rnd(`cr${i}`, -0.05, 0.05), 0.08 + r * 0.24 + 0.1 * Math.sin(k * 3 + c * 0.7) + Math.abs(Math.sin(t * 6 + i)) * 0.04, rnd(`cz${i}`, -0.25, 0.3)]} kind="a" s={1.15} t={t} id={i} />; })}</Studio>
      <Stamp x={470} y={420} on={st} color="#B4434A" size={74}>ապացույց չգտանք</Stamp>
    </>
  );
};
const Throne: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.92, 0], h: 2.2, yaw: 0.14, pitch: 0.08 }, { at: T.clo.start, dur: 6, c: [0, 0.92, 0], h: 2.05, yaw: -0.02, pitch: 0.08 }]);
  return (
    <Studio view={V} at={[0, 0.8, 0]} area={2.6} bg="#F6E4CF" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#EBD3B8" />
      <group position={[-0.3, 0, 0]} scale={2.9}><Seat at={[0, 0, 0]} on={0} /></group><Cup at={[-0.3, 0.26 + 0.01 * Math.abs(Math.sin(t * 2.4)), 0.02]} s={1.35} />{[-0.09, 0.09].map((x) => <React.Fragment key={x}><Ball at={[-0.3 + x, 0.46, 0.265]} r={[0.036, 0.04, 0.014]} mat={clay("#FFFFFF")} shadow={false} /><Ball at={[-0.3 + x + 0.01, 0.455, 0.277]} r={[0.019, 0.022, 0.01]} mat={clay("#2B2530")} shadow={false} /></React.Fragment>)}<Tube name="cscs" pts={[[-0.36, 0.38, 0.262], [-0.3, 0.355, 0.268], [-0.24, 0.38, 0.262]]} r={0.008} mat={clay("#2B2530")} shadow={false} />
      <group rotation={[0, -0.25, 0]}><Mol at={[0.66, 0.16, 0.1]} kind="a" s={2.3} t={t} id={3} up={1} /></group><RBox at={[0.62, 0.3, 0.42]} size={[0.36, 0.22, 0.11]} r={0.05} rot={[0, -0.2, 0.1]} mat={clay("#FFFFFF", { rough: 0.9 })} />
    </Studio>
  );
};

const Scene = film(times, (T) => [[-1, Table], [T.ade.start - 0.05, Cell], [T.lea.start - 0.05, Leave], [T.tir.start - 0.05, Tired], [T.cra.start - 0.05, Crash], [T.clo.start - 0.05, Throne]], "Սուրճն ինչպե՞ս է|արթնացնում", "Ադենոզինի աթոռը|զբաղված է");
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.two, name: "pop" }, { t: T.why, name: "pluck1" }, { t: T.sit, name: "pop" }, { t: T.sit + 0.5, name: "pop" }, { t: T.calm, name: "swish" }, { t: T.same, name: "whoosh" }, { t: T.stand, name: "pluck2" }, { t: T.half, name: "ding" }, { t: T.h3, name: "pluck1" }, { t: T.h10, name: "pluck3" }, { t: T.feel, name: "pop" }, { t: T.fast, name: "thud" }, { t: T.rush, name: "whoosh" }, { t: T.none, name: "thud" }, { t: T.seat, name: "chime" }];
};
export const COFFEE_SEAT: StudioDef = { id: "CoffeeSeat3D", short: "coffee_seat", page: ["#F6E4CF", "#EBD3B8"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
