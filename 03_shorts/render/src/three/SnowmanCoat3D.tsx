// snowman_coat: a coat gives no heat, it slows heat down both ways (03_shorts/snowman_coat: script, FACTS.md). 3D studio (DECISIONS #77).
// Colours: orange = heat, always as little balls that travel; pale blue rings = still air; blue = water; brown = the fur coat.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/snowman_coat.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, fade, gloss, metal, shotAt } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { HEAT, Soft, keep, rnd, smooth, vapour } from "./parts/air";
import { Half } from "./parts/cut";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies } from "./parts/folk";
import { Gauge } from "./parts/things";
import { Hat, SNOW, Street } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  soon: S.at("hook", "շո՞ւտ"), late: S.at("hook", "ուշ"),
  gue: S.beat("guess"), warms: S.at("guess", "տաքացնում", 0), but: S.at("guess", "Բայց"),
  pro: S.beat("proof"), same: S.at("proof", "նույնն"), you: S.at("proof", "Վառարանը"), w100: S.at("proof", "100"),
  air: S.beat("air"), still: S.at("air", "անշարժ"), water: S.at("air", "ջրից"),
  sno: S.beat("snowman"), wants: S.at("snowman", "Դրսի"), later: S.at("snowman", "ուշ"),
  the: S.beat("thermos"), cold: S.at("thermos", "սառը", 0), knows: S.at("thermos", "Նա"),
  lay: S.beat("layers"), two: S.at("layers", "երկու"), wet: S.at("layers", "Իսկ"), full: S.at("layers", "ջուր"),
  clo: S.beat("closing"), keeps: S.at("closing", "պահում"),
  hookEnd: S.beat("guess").start, last: S.beat("closing").start, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true };
const FUR = "#9A6A43", FUR2 = "#C79A6B";

// fur: a body with hundreds of short tufts on it (radius at height y given by `r`)
const Fur: React.FC<{ name: string; y0: number; y1: number; r: (y: number) => number; n?: number; sz?: number; c?: string; z?: number }> = ({ name, y0, y1, r, n = 420, sz = 0.034, c = FUR, z = 1 }) => {
  const it = keep(`fur|${name}`, () => Array.from({ length: n }, (_, i) => { const y = lerp(y0, y1, rnd(`fy${name}${i}`)), a = i * 2.39996, q = r(y); return { p: [q * Math.cos(a), y, q * Math.sin(a) * z] as V3, s: [sz, sz * 1.5, sz] as V3, c: i % 4 ? c : FUR2 }; }));
  return <Copies geo={keep("furb", () => new THREE.IcosahedronGeometry(1, 1))} mat={clay("#FFFFFF", { rough: 1 })} items={it} />;
};
const coatR = (y: number) => lerp(0.5, 0.3, smooth((y - 0.12) / 1.05));
const Snowman: React.FC<{ at: V3; melt?: number; coat?: boolean; look?: number; proud?: number; t: number }> = ({ at, melt = 0, coat, look = 0, proud = 0, t }) => {
  const m = clamp01(melt), h = lerp(1, 0.16, m), w = lerp(1, 0.72, m), sn = clay(SNOW, { rough: 0.95 }), wet = m > 0.03;
  return (
    <group position={at}>
      {wet ? <mesh position={[0, 0.012, 0.05]} scale={[0.35 + 0.65 * m, 1, 0.3 + 0.5 * m]} material={clay("#8CC8EA", { rough: 0.08, coat: 1, env: 1.4 })} receiveShadow><cylinderGeometry args={[1, 1.03, 0.02, 48]} /></mesh> : null}
      <group scale={[w, h, w]}>
        <Ball at={[0, 0.4, 0]} r={[0.45, 0.42, 0.44]} mat={sn} /><Ball at={[0, 0.98, 0]} r={[0.315, 0.31, 0.3]} mat={sn} />
        <group position={[0, 1.43, 0]} rotation={[0, look, 0.04 * Math.sin(t * 1.7)]}>
          <Ball at={[0, 0, 0]} r={[0.225, 0.22, 0.215]} mat={sn} />{[-0.078, 0.078].map((x) => <Ball key={x} at={[x, 0.05, 0.2]} r={0.024} mat={clay("#2B2530", { rough: 0.5 })} shadow={false} />)}
          <Seg a={[0, -0.015, 0.2]} b={[0, -0.03, 0.4]} r={0.032} r2={0.006} mat={clay("#F08A2C", { rough: 0.8 })} />{Array.from({ length: 5 }, (_, i) => { const x = (i - 2) * 0.042; return <Ball key={i} at={[x, -0.095 + (0.016 * (1 + proud) - 0.05 * m) * (i - 2) ** 2 * 0.25, 0.195]} r={0.011} mat={clay("#2B2530")} shadow={false} />; })}<Hat />
        </group>
        {[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[q * 0.27, 1.05, 0]} b={[q * 0.62, lerp(1.24, 0.9, m), 0.1]} r={0.017} mat={clay("#6B4630")} /><Seg a={[q * 0.52, lerp(1.18, 0.95, m), 0.07]} b={[q * 0.6, lerp(1.35, 1.0, m), 0.05]} r={0.011} mat={clay("#6B4630")} /></React.Fragment>)}
        {!coat ? [0.86, 1.0, 1.13].map((y) => <Ball key={y} at={[0, y, 0.3 - Math.abs(y - 0.98) * 0.12]} r={0.022} mat={clay("#2B2530")} shadow={false} />) : null}
        {coat ? <><Lathe name="sccoat" at={[0, 0, 0]} pts={[[0.5, 0.1], [0.5, 0.2], [0.455, 0.55], [0.37, 0.9], [0.31, 1.16], [0.24, 1.24]]} mat={clay(FUR, { rough: 1, side: THREE.DoubleSide })} /><Fur name="body" y0={0.1} y1={1.17} r={coatR} n={520} /><Fur name="coll" y0={1.18} y1={1.3} r={() => 0.265} n={90} sz={0.05} c={FUR2} />
          <Seg a={[0, 0.12, 0.525]} b={[0, 1.14, 0.335]} r={0.012} mat={clay("#6B4630")} />{[0.45, 0.72, 0.98].map((y) => <Ball key={y} at={[0.055, y, coatR(y) + 0.045]} r={0.03} mat={gloss("#F2C230")} />)}</> : null}
      </group>
    </group>
  );
};
const Yard: Shot = ({ t, T }) => {
  const sno = t >= T.sno.start - 0.1 && t < T.the.start, clo = t >= T.clo.start - 0.5, k = sno ? smooth((t - T.wants) / Math.max(1.2, T.later + 0.3 - T.wants)) : 0;
  const V = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.75, yaw: 0.12, pitch: 0.07 }, { at: 0.01, dur: 9, c: [0, 0.98, 0], h: 2.55, yaw: -0.05, pitch: 0.07 }, { at: T.sno.start - 0.1, c: [0, 0.9, 0], h: 2.6, yaw: -0.1, pitch: 0.09 }, { at: T.sno.start, dur: 9, c: [0, 0.86, 0], h: 2.4, yaw: 0.08, pitch: 0.09 }, { at: T.clo.start - 0.5, c: [0.3, 1.16, 0], h: 2.45, yaw: 0.1, pitch: 0.07 }, { at: T.clo.start, dur: 6, c: [0.3, 1.16, 0], h: 2.3, yaw: -0.02, pitch: 0.07 }]);
  const pose: ToyPose = clo ? { arms: [{ to: [-0.13, 1.08, 0.24], pole: [-1, -0.6, 0] }, { to: [0.13, 1.02, 0.25], pole: [1, -0.6, 0] }], face: { eyes: 1, smile: 0.9, look: [-0.7, 0] } } : { hip: 0.008 * Math.sin(t * 3), arms: [{ to: [-0.42, 1.12, 0.2], pole: [-0.4, -1, 0] }, { to: [0.42, 1.12, 0.2], pole: [0.4, -1, 0] }], head: { yaw: 0.45 * Math.sin(t * 1.5) }, face: { eyes: 1, brow: 0.6, worry: 0.3, smile: 0.1, look: [Math.sin(t * 1.5), 0] } };
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={4} floor={false} bg="#CDE7F6" keyDir={[-4, 7, 6]} light={2.5} fog={[10, 60]} fogColor="#DCEEF8">
        <Street snow={0.55} wet={0.4} lit={0.1} rows={[0]} parked={false} />
        {!clo ? <Snowman at={[-0.86, 0.14, 0.35]} t={t} melt={0.05 + 0.78 * k} look={0.25} /> : null}<Snowman at={[clo ? -0.38 : 0.86, 0.14, 0.35]} t={t} coat melt={0.24 * k} look={clo ? 0.2 : -0.25} proud={clo || k > 0.7 ? 1 : 0} />
        {!sno ? <Toy at={clo ? [0.72, 0.14, 0.4] : [0, 0.14, -0.25]} yaw={clo ? -0.3 : 0} look={clo ? { ...HERO, tee: false, logo: false, top: FUR } : HERO} pose={pose} onTorso={clo ? <><Lathe name="scboy" at={[0, 0, 0]} scale={[1, 1, 0.85]} pts={[[0.265, -0.28], [0.25, -0.1], [0.21, 0.2], [0.19, 0.42], [0.12, 0.5]]} mat={clay(FUR, { rough: 1, side: THREE.DoubleSide })} /><Fur name="boy" y0={-0.27} y1={0.4} r={(y) => lerp(0.265, 0.2, smooth((y + 0.28) / 0.7))} n={260} sz={0.026} z={0.85} /><Fur name="boyc" y0={0.44} y1={0.53} r={() => 0.165} n={60} sz={0.038} c={FUR2} /></> : undefined} /> : null}
        {/* heat from outside: into the bare one, stopped at the fur of the other */}
        {sno && t > T.wants ? <Swarm max={36} shadow={false} mat={clay(HEAT, { emissive: HEAT, glow: 0.7 })} pts={Array.from({ length: 36 }, (_, i) => { const b = i % 2, u = (t * 0.55 + rnd(`hu${i}`)) % 1, a = rnd(`ha${i}`, 0.2, 2.9), x0 = b ? 0.86 : -0.86, far = 1.25, near = b ? 0.56 : 0.2, d = lerp(far, near, Math.min(1, u * 1.15)); return { p: [x0 + d * Math.cos(a) * (b ? 1 : 1), 0.6 + 0.75 * d * Math.sin(a), 0.75] as V3, r: 0.026 * Math.sin(Math.PI * Math.min(0.96, u + 0.04)) * ramp(t, T.wants, 0.3) }; })} /> : null}
      </Studio>
      {!sno && !clo ? <><Tag p={[-0.86, 2.0, 0.35]} view={V} on={Math.min(1.1, pop(t, T.late + 0.1))} bg="#FFD43B" size={64}>?</Tag><Tag p={[0.86, 2.0, 0.35]} view={V} on={Math.min(1.1, pop(t, T.late + 0.1))} bg="#FFD43B" size={64}>?</Tag></> : null}
      {sno ? <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.wants))} bg="#FFE1C2" size={48}>տաքը դրսից է գալիս</Tag> : null}
    </>
  );
};

// ---------------------------------------------------------------- the coat alone, and the stove inside us
const HangCoat: React.FC<{ t: number; open?: number }> = ({ t }) => (
  <group position={[0, 0, 0]} rotation={[0, 0, 0.02 * Math.sin(t * 1.3)]}>
    <Tube name="schook" pts={[[0, 1.9, 0], [0.05, 1.97, 0], [0, 2.03, 0], [-0.05, 1.97, 0]]} r={0.01} mat={metal("#7D8794")} /><Seg a={[-0.3, 1.72, 0]} b={[0, 1.9, 0]} r={0.02} mat={clay("#B9824E")} /><Seg a={[0.3, 1.72, 0]} b={[0, 1.9, 0]} r={0.02} mat={clay("#B9824E")} />
    <Lathe name="schang" at={[0, 0, 0]} scale={[1, 1, 0.62]} pts={[[0.45, 0.55], [0.43, 0.8], [0.36, 1.3], [0.33, 1.62], [0.17, 1.78]]} mat={clay(FUR, { rough: 1, side: THREE.DoubleSide })} /><Fur name="hang" y0={0.55} y1={1.7} r={(y) => lerp(0.46, 0.31, smooth((y - 0.55) / 1.15))} n={560} z={0.62} /><Fur name="hangc" y0={1.66} y1={1.82} r={() => 0.2} n={90} sz={0.05} c={FUR2} z={0.7} />
    {[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[q * 0.33, 1.6, 0]} b={[q * 0.52, 0.95, 0.04]} r={0.1} r2={0.085} mat={clay(FUR, { rough: 1 })} /><Copies geo={keep("furb", () => new THREE.IcosahedronGeometry(1, 1))} mat={clay("#FFFFFF", { rough: 1 })} items={Array.from({ length: 70 }, (_, i) => { const u = rnd(`sl${i}`), a = i * 2.4; return { p: [q * lerp(0.33, 0.52, u) + 0.1 * Math.cos(a), lerp(1.6, 0.95, u) + 0.02 * Math.sin(a), 0.1 * Math.sin(a)] as V3, s: [0.03, 0.045, 0.03] as V3, c: i % 4 ? FUR : FUR2 }; })} /></React.Fragment>)}
  </group>
);
const Room: Shot = ({ t, T }) => {
  const gue = t < T.pro.start - 0.05, you = t >= T.you - 0.1, V = shotAt(t, [{ at: 0, c: [0, 1.15, 0], h: 2.3, yaw: 0.14, pitch: 0.06 }, { at: T.gue.start, dur: 6, c: [0, 1.15, 0], h: 2.1, yaw: 0.02, pitch: 0.06 }, { at: T.pro.start, dur: 2, c: [0.18, 1.2, 0], h: 2.2, yaw: -0.05, pitch: 0.06 }, { at: T.you - 0.1, c: [0, 1.05, 0], h: 2.1, yaw: 0.12, pitch: 0.06 }, { at: T.you, dur: 6, c: [0, 1.08, 0], h: 1.85, yaw: -0.04, pitch: 0.06 }]);
  const fl = gue ? ramp(t, T.warms - 0.2, 0.3) * (1 - ramp(t, T.but + 0.3, 0.3)) : 0, glow = you ? 0.75 + 0.25 * Math.sin(t * 5) : 0;
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3} bg="#EFE2D0" keyDir={[-2.8, 5, 4.8]} light={2.2} ambient={0.85}>
        <RBox at={[0, 2, -1.1]} size={[9, 5.6, 0.1]} r={0.01} mat={clay("#E3D0B6", { rough: 0.95 })} /><RBox at={[0, 0.06, -1.03]} size={[9, 0.14, 0.05]} r={0.01} mat={clay("#FFFFFF")} />
        {!you ? <><Seg a={[-0.9, 2.05, -0.2]} b={[0.9, 2.05, -0.2]} r={0.022} mat={metal("#7D8794")} /><group position={[0, 0.02, -0.2]}><HangCoat t={t} /></group></> : <Toy at={[0, 0, 0]} scale={1.05} look={{ ...HERO, logo: false, tee: false }} pose={{ hip: 0.006 * Math.sin(t * 3), arms: [{ to: [-0.4, 0.9, 0.2], pole: [-1, -0.4, 0] }, { to: [0.4, 0.9, 0.2], pole: [1, -0.4, 0] }], face: { eyes: 1, smile: 0.7, look: [0, -0.6], brow: 0.5 } }} onTorso={<><RBox at={[0, 0.25, 0.135]} size={[0.24, 0.22, 0.05]} r={0.025} mat={metal("#5B5563")} /><RBox at={[0, 0.25, 0.158]} size={[0.18, 0.16, 0.02]} r={0.015} mat={clay("#FF7F2A", { emissive: "#FF5A12", glow: Math.round(glow * 10) / 10 })} />{[-0.045, 0, 0.045].map((x) => <Seg key={x} a={[x, 0.175, 0.172]} b={[x, 0.325, 0.172]} r={0.007} mat={metal("#3B3642")} />)}</>} />}
        {you ? <Soft color="#FF9A4A" pts={vapour(t, 14, "scbody", [0, 1.15, 0.15], [0.35, 0.3, 0.1], 0.5, 0.09, 0.42, 0.5)} /> : null}
        {fl > 0.03 ? ([["#FF7A2A", 1, 0.4], ["#FFB23A", 0.68, 0.44], ["#FFE27A", 0.36, 0.48]] as [string, number, number][]).map(([c, q, z], i) => <group key={i} position={[0.012 * Math.sin(t * 11 + i), 0.98, z]} scale={[q * fl * 0.62, q * fl * (0.62 + 0.05 * Math.sin(t * 13 + i * 2)), 1]}><Puff name="scflame" pts={[[0, -0.02], [0.2, 0.06], [0.29, 0.26], [0.21, 0.47], [0.17, 0.36], [0.07, 0.72], [-0.05, 0.5], [-0.11, 0.6], [-0.25, 0.32], [-0.2, 0.07]]} at={[0, 0, 0]} depth={0.02} bevel={0.012} mat={clay(c, { emissive: c, glow: 0.7 })} shadow={false} /></group>) : null}
        {!gue && !you ? <><Gauge at={[0, 0.72, 0.22]} lo={0} hi={40} v={21} h={0.62} step={10} s={0.8} /><Gauge at={[0.98, 0.95, -0.95]} lo={0} hi={40} v={21} h={0.62} step={10} s={0.8} /></> : null}
      </Studio>
      {gue ? <Tag p={[0, 1.2, 0.25]} view={V} on={Math.min(1.1, pop(t, T.but + 0.45))} bg="#F3A3A0" size={54}>0 ջերմություն</Tag> : null}
      {!gue && !you ? <><Tag p={[0, 1.55, 0.25]} view={V} on={Math.min(1.06, pop(t, T.same))} bg="#FFD43B" size={50}>21°</Tag><Tag p={[0.98, 1.85, -0.95]} view={V} on={Math.min(1.06, pop(t, T.pro.start + 0.6))} size={50}>21°</Tag></> : null}
      {you ? <Tag x={540} y={250} on={Math.min(1.08, pop(t, T.w100))} bg="#FFE1C2" size={62}>մոտ 100 վատտ</Tag> : null}
    </>
  );
};

// ---------------------------------------------------------------- in the fur: heat crawls through still air, runs through water
const Inside: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.5, yaw: 0.16, pitch: 0.06 }, { at: T.air.start, dur: 8, c: [0, 0.98, 0], h: 2.3, yaw: -0.08, pitch: 0.06 }]), wat = ramp(t, T.still - 0.5, 0.6), s = t - T.air.start;
  const dots = (x0: number, v: number, seed: string, n: number) => Array.from({ length: n }, (_, i) => { const u = (Math.max(0, s) * v * rnd(`dv${seed}${i}`, 0.8, 1.2) + rnd(`du${seed}${i}`) * (v < 0.1 ? 0.35 : 1)) % 1; return { p: [x0 + rnd(`dx${seed}${i}`, -0.36, 0.36) + 0.02 * Math.sin(t * 6 + i), 0.36 + 1.25 * u, rnd(`dz${seed}${i}`, -0.08, 0.2)] as V3, r: 0.034 * Math.min(1, 6 * (1 - u)) }; });
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3} bg="#E8E2F1" keyDir={[-2.6, 5, 4.8]} light={2.2}>
        <RBox at={[0, 2, -1]} size={[9, 5.6, 0.1]} r={0.01} mat={clay("#D8CFE6", { rough: 0.95 })} />
        <RBox at={[-0.5, 0.17, 0]} size={[0.94, 0.34, 0.6]} r={0.06} mat={clay("#F0B48A", { rough: 0.6 })} />{wat > 0.02 ? <RBox at={[0.5, 0.17, 0]} size={[0.94, 0.34, 0.6]} r={0.06} mat={clay("#F0B48A", { rough: 0.6 })} /> : null}
        {Array.from({ length: 30 }, (_, i) => { const x = -0.5 + rnd(`wx${i}`, -0.42, 0.42), z = rnd(`wz${i}`, -0.24, 0.24), b = rnd(`wb${i}`, -0.1, 0.1); return <Tube key={i} name={`schair${i}`} pts={[[x, 0.3, z], [x + b, 0.8, z + 0.03], [x - b * 0.6, 1.25, z], [x + b * 0.5, 1.72 + rnd(`wh${i}`, -0.08, 0.08), z]]} r={0.012} mat={clay(i % 3 ? FUR : FUR2, { rough: 0.9 })} />; })}
        {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[-0.5 + rnd(`ox${i}`, -0.36, 0.36), rnd(`oy${i}`, 0.5, 1.6), 0.27]} material={fade("#BFE4FB", 0.55 * ramp(t, T.still - 0.2, 0.4))}><torusGeometry args={[rnd(`or${i}`, 0.05, 0.1), 0.009, 8, 28]} /></mesh>)}
        <mesh position={[0.5, 0.34 + 0.65 * wat, 0]} scale={[1, Math.max(0.01, wat), 1]} material={fade("#5FB4E8", 0.42, { rough: 0.05, coat: 1 })}><boxGeometry args={[0.9, 1.3, 0.56]} /></mesh>
        <Swarm max={26} shadow={false} mat={clay(HEAT, { emissive: HEAT, glow: 0.8 })} pts={dots(-0.5, 0.035, "a", 26)} />{wat > 0.9 ? <Swarm max={26} shadow={false} mat={clay(HEAT, { emissive: HEAT, glow: 0.8 })} pts={dots(0.5, 0.7, "w", 26)} /> : null}
      </Studio>
      <Tag p={[-0.5, 0.17, 0.32]} view={V} on={1} size={36}>մաշկ</Tag>
      <Tag p={[-0.5, 1.95, 0]} view={V} on={Math.min(1.06, pop(t, T.still))} bg="#DDF1FC" size={46}>անշարժ օդ</Tag><Tag p={[0.5, 1.95, 0]} view={V} on={Math.min(1.06, pop(t, T.water))} bg="#A9D8F5" size={46}>ջուր՝ × 20</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the thermos
const Flask: React.FC<{ x: number; hot: boolean; t: number; k: number }> = ({ x, hot, t, k }) => (
  <group position={[x, 0, 0]}>
    <Half name="scfl" pts={[[0, 0.02], [0.3, 0.02], [0.33, 0.06], [0.33, 1.15], [0.2, 1.36], [0.2, 1.46], [0.17, 1.46], [0.17, 1.33], [0.3, 1.12], [0.3, 0.09], [0.28, 0.06], [0, 0.06]]} c={hot ? "#D95B4A" : "#4F8FCF"} cut="#F4F1EC" /><Half name="scfi" pts={[[0, 0.13], [0.24, 0.13], [0.26, 0.16], [0.26, 1.1], [0.145, 1.3], [0.145, 1.44], [0.125, 1.44], [0.125, 1.28], [0.235, 1.08], [0.235, 0.17], [0.22, 0.155], [0, 0.155]]} c="#D5DAE2" cut="#9AA3B2" />
    <Half name={hot ? "scth" : "sctc"} pts={[[0, 0.157], [0.22, 0.157], [0.233, 0.175], [0.233, 0.95], [0, 0.95]]} c={hot ? "#B4611F" : "#6FC3EE"} o={hot ? 0.8 : 0.5} />{!hot ? [[-0.09, 0.9, -0.05], [0.08, 0.88, -0.07], [0.0, 0.8, -0.04]].map((p, i) => <RBox key={i} at={p as V3} size={[0.11, 0.1, 0.09]} r={0.015} rot={[0.2 * i, 0.5 * i, 0.2]} mat={fade("#F2FBFF", 0.8, { rough: 0.05, coat: 1 })} />) : null}
    {hot ? <Soft color="#FFFFFF" pts={vapour(t, 9, "scsteam", [0, 1.52, 0], [0.06, 0.02, 0.05], 0.42, 0.06, 0.6, 0.6)} /> : null}
    {/* heat that tries to pass: out of the tea, into the ice water; both turn back at the wall */}
    {Array.from({ length: 8 }, (_, i) => { const q = i % 2 ? 1 : -1, u = (t * 0.6 + i * 0.13) % 1, w = u < 0.5 ? u * 2 : 2 - u * 2, d = hot ? lerp(0.1, 0.245, w) : lerp(0.62, 0.345, w); return <Ball key={i} at={[q * d, 0.3 + 0.16 * Math.floor(i / 2), 0.05]} r={0.026 * k} mat={clay(HEAT, { emissive: HEAT, glow: 0.8 })} shadow={false} />; })}
  </group>
);
const Thermos: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.82, 0], h: 2.2, yaw: 0.1, pitch: 0.08 }, { at: T.the.start, dur: 7, c: [0, 0.82, 0], h: 2.0, yaw: -0.05, pitch: 0.08 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.8, 0]} area={2.6} bg="#DDEBDD" keyDir={[-2.6, 5, 4.6]} light={2.2}><RBox at={[0, 1.8, -1]} size={[9, 5.6, 0.1]} r={0.01} mat={clay("#CBDFCD", { rough: 0.95 })} /><Flask x={-0.52} hot t={t} k={1} /><Flask x={0.52} hot={false} t={t} k={ramp(t, T.cold - 0.2, 0.3)} /></Studio>
      <Tag p={[-0.52, 1.75, 0]} view={V} on={Math.min(1.06, pop(t, T.the.start + 0.7))} bg="#FFE1C2" size={46}>տաք՝ տաք</Tag><Tag p={[0.52, 1.75, 0]} view={V} on={Math.min(1.06, pop(t, T.cold))} bg="#CBE8FA" size={46}>սառը՝ սառը</Tag>
    </>
  );
};

// ---------------------------------------------------------------- two thin ones; wet
const Layers: Shot = ({ t, T }) => {
  const two = ramp(t, T.two - 0.2, 0.5), wet = ramp(t, T.wet, 0.6), fill = ramp(t, T.full - 0.3, 0.7), V = shotAt(t, [{ at: 0, c: [0, 1.1, 0], h: 2.1, yaw: 0.14, pitch: 0.06 }, { at: T.lay.start, dur: 9, c: [0, 1.1, 0], h: 1.85, yaw: -0.04, pitch: 0.06 }]);
  const sh = 0.012 * Math.sin(t * 38) * fill;
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.8} bg={wet > 0.5 ? "#C6D0DC" : "#D5E9F6"} keyDir={[-2.8, 5, 4.6]} light={2.2}>
        <RBox at={[0, 2, -1.4]} size={[9, 6, 0.1]} r={0.01} mat={clay(wet > 0.5 ? "#B7C3D1" : "#C3DDEF", { rough: 0.95 })} />
        <Toy at={[sh, 0, 0]} look={{ ...HERO, tee: false, logo: false, top: two > 0.5 ? "#5B8DEF" : "#E4738F" }} pose={{ arms: fill > 0.3 ? [{ to: [0.06, 1.08, 0.25], pole: [-1, -0.8, 0] }, { to: [-0.06, 1.0, 0.27], pole: [1, -0.8, 0] }] : [{ to: [-0.42, 1.0, 0.12], pole: [-1, -0.4, 0] }, { to: [0.42, 1.0, 0.12], pole: [1, -0.4, 0] }], face: { eyes: 1, smile: lerp(0.8, -0.6, fill), worry: fill, look: [0, -0.4 * (1 - fill)] } }} onHead={<Hat c="#F2A541" />}
          onTorso={two > 0.5 ? <><Lathe name="sccol" at={[0, 0, 0]} scale={[1, 1, 0.85]} pts={[[0.125, 0.44], [0.135, 0.47], [0.11, 0.53], [0.09, 0.5]]} mat={clay("#E4738F", { rough: 0.9, side: THREE.DoubleSide })} /><Lathe name="schem" at={[0, 0, 0]} scale={[1, 1, 0.82]} pts={[[0.19, -0.02], [0.2, -0.07], [0.185, -0.09], [0.17, -0.03]]} mat={clay("#E4738F", { rough: 0.9, side: THREE.DoubleSide })} /></> : undefined} />
        {wet > 0.05 ? <Copies shadow={false} geo={keep("scrain", () => new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6))} mat={clay("#FFFFFF", { rough: 0.1 })} items={Array.from({ length: 90 }, (_, i) => ({ p: [rnd(`rx${i}`, -1.6, 1.6), 2.8 - ((t * 3.4 + rnd(`rt${i}`) * 2.9) % 2.9), rnd(`rz${i}`, -0.9, 1.1)] as V3, s: wet, c: "#6FB6E2" }))} /> : null}
      </Studio>
      <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.two)) * (1 - ramp(t, T.wet - 0.1, 0.2))} bg="#DDF1FC" size={48}>արանքում օդ է</Tag><Tag x={540} y={236} on={Math.min(1.06, pop(t, T.full - 0.2))} bg="#A9D8F5" size={48}>արանքում ջուր է</Tag>
      {/* a close look between the two: air that holds the heat, then water that lets it through */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} opacity={two}>
        <defs><clipPath id="scz"><circle cx={800} cy={960} r={178} /></clipPath></defs><path d="M590 800L680 850M590 830L660 900" stroke="#2E2933" strokeWidth={6} />
        <circle cx={800} cy={960} r={186} fill="#2E2933" /><g clipPath="url(#scz)"><rect x={600} y={760} width={400} height={400} fill="#DDF1FC" /><rect x={600} y={760} width={400} height={400} fill="#4FA6DC" opacity={fill} />
          {([[690, "#E4738F"], [868, "#5B8DEF"]] as [number, string][]).map(([x, c]) => <g key={x}><rect x={x} y={760} width={46} height={400} fill={c} />{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${x + 6} ${770 + i * 30}q17 16 34 0`} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={5} fill="none" />)}</g>)}
          {Array.from({ length: 10 }, (_, i) => { const v = lerp(0.06, 0.75, fill), u = (t * v + rnd(`zu${i}`)) % 1, x = 640 + (fill > 0.5 ? 340 * u : 130 * u + (u > 0.5 ? 0 : 0)); return <circle key={i} cx={x} cy={810 + 30 * i} r={11} fill="#FF7F11" />; })}
          {fill < 0.5 ? Array.from({ length: 7 }, (_, i) => <circle key={i} cx={760 + 26 * (i % 4)} cy={812 + 46 * i} r={13} fill="none" stroke="#8CC8EA" strokeWidth={5} />) : null}</g>
      </svg>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Yard], [T.gue.start - 0.05, Room], [T.air.start - 0.05, Inside], [T.sno.start - 0.05, Yard], [T.the.start - 0.05, Thermos], [T.lay.start - 0.05, Layers], [T.clo.start - 0.05, Yard]], "Մուշտակով ձնեմարդը|շո՞ւտ կհալվի", "Մուշտակը չի տաքացնում,|պահում է", { dip: "#EAF4FB", band: "#CDE7F6" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: 0.1, name: "pop" }, { t: T.late + 0.1, name: "pluck1" }, { t: T.warms, name: "swish" }, { t: T.but + 0.45, name: "thud" }, { t: T.same, name: "ding" }, { t: T.w100, name: "pop" }, { t: T.still, name: "pluck2" }, { t: T.water, name: "whoosh" }, { t: T.wants, name: "swish" }, { t: T.later, name: "chime" }, { t: T.cold, name: "pop" }, { t: T.two, name: "pluck3" }, { t: T.wet, name: "whoosh" }, { t: T.keeps, name: "ding" }];
};
export const SNOWMAN_COAT: StudioDef = { id: "SnowmanCoat3D", short: "snowman_coat", page: ["#CDE7F6", "#F3F7FB"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
