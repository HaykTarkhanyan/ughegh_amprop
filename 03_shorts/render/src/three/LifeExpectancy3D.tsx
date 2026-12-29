// life_expectancy: "people lived 40 years on average" does not mean that 40 was old (03_shorts/life_expectancy: script, FACTS.md). 3D studio (DECISIONS #77).
// A candle is a life, its height the age reached, 1.8 cm a year. The 100 candles are drawn to fit the three averages of England and Wales, 1841: all of them 42, those who reached five 55, those who
// reached forty-five 69 (AGES below; the shape between is ours, and the picture says so).
// Colours: cream candles = lives, blue-grey = the children who died before five, the glass sheet = the average, yellow = what is being said.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/life_expectancy.json";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, RBox, Seg, Studio, Tag, Toy, clay, fade, gloss, metal, shotAt } from "./studio";
import type { ToyLook, View } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies, Folk } from "./parts/folk";
import { Words } from "./parts/paint";
import { Ararat } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  forty: S.at("hook", "40", 1), old: S.at("hook", "ծե՞ր"),
  two: S.beat("two"), one1: S.at("two", "1"), n79: S.at("two", "79"), mean: S.at("two", "Միջինը"), none: S.at("two", "ոչ"),
  dat: S.beat("data"), n42: S.at("data", "42"),
  kid: S.beat("kids"), n25: S.at("kids", "25"), pull: S.at("kids", "Հենց"),
  fiv: S.beat("five"), n55: S.at("five", "55"), n45: S.at("five", "45"), n69: S.at("five", "69"), notold: S.at("five", "Այնպես"),
  khr: S.beat("khrimian"), born: S.at("khrimian", "1820"), n87: S.at("khrimian", "87"),
  tod: S.beat("today"), n82: S.at("today", "82"), adults: S.at("today", "մեծերի"),
  clo: S.beat("closing"), when: S.at("closing", "Երբ"), ask: S.at("closing", "ինչի՞ց"),
  hookEnd: S.beat("two").start, last: S.beat("closing").start, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;

const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true };
const WAX = "#FFF1D6", KID = "#9DB2CC", FL = "#FF9A2E", YR = 0.018;
const waxGeo = () => keep("lewax", () => new THREE.CylinderGeometry(0.062, 0.066, 1, 20).translate(0, 0.5, 0)), flameGeo = () => keep("leflame", () => new THREE.SphereGeometry(1, 14, 12).translate(0, 0.8, 0));
const flameMat = () => keep("leflamem", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }));
type Wax = { p: V3; age: number; c?: string; lit?: number };
const Candles: React.FC<{ list: Wax[]; t: number; w?: number }> = ({ list, t, w = 1 }) => (
  <>
    <Copies geo={waxGeo()} mat={clay("#FFFFFF", { rough: 0.55 })} items={list.map((q) => ({ p: q.p, s: [w, Math.max(0.012, q.age * YR), w] as V3, c: q.c ?? WAX }))} />
    <Copies shadow={false} geo={flameGeo()} mat={flameMat()} items={list.map((q, i) => { const k = (q.lit ?? 1) * (1 + 0.12 * Math.sin(t * 9 + i * 2.1)); return { p: [q.p[0], q.p[1] + Math.max(0.012, q.age * YR) + 0.012, q.p[2]] as V3, s: [0.03 * w * (q.lit ?? 1), 0.052 * w * k, 0.03 * w * (q.lit ?? 1)] as V3, c: FL }; })} />
  </>
);
const beardMat = () => clay("#F6F4F2", { rough: 0.95 });
const Beard: React.FC<{ k?: number; long?: number }> = ({ k = 1, long = 1 }) => k < 0.03 ? null : (
  <group scale={[1, k, 1]} position={[0, 0, 0]}>
    <Ball at={[0, -0.17 - 0.06 * long, 0.13 + 0.05 * long]} r={[0.135, 0.13 + 0.09 * long, 0.075]} mat={beardMat()} /><Ball at={[0, -0.29 - 0.13 * long, 0.135 + 0.075 * long]} r={[0.085, 0.12 + 0.05 * long, 0.055]} mat={beardMat()} />
    {[-1, 1].map((q) => <React.Fragment key={q}><Ball at={[q * 0.125, -0.09, 0.09]} r={[0.055, 0.12, 0.07]} mat={beardMat()} /><Ball at={[q * 0.055, -0.068, 0.193]} r={[0.06, 0.024, 0.026]} rot={[0, 0, -q * 0.35]} mat={beardMat()} /></React.Fragment>)}
  </group>
);
const Room: React.FC<{ V: View; bg?: string; wall?: string; children: React.ReactNode; area?: number }> = ({ V, bg = "#F3E3CF", wall = "#E9CDB0", children, area = 3.4 }) => (
  <Studio view={V} at={[0, 0.9, 0]} area={area} bg={bg} keyDir={[-3, 5.6, 4.6]} light={2.2} ambient={0.8}><RBox at={[0, 2.4, -2.6]} size={[14, 7, 0.1]} r={0.01} mat={clay(wall, { rough: 0.95 })} />{children}</Studio>
);

// ---------------------------------------------------------------- hook
const Hook: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 1.8, yaw: 0.1, pitch: 0.07 }, { at: 0.01, dur: 8, c: [0, 1.21, 0], h: 1.68, yaw: -0.06, pitch: 0.07 }]), ask = ramp(t, T.old, 0.3);
  return (
    <>
      <Room V={V}>
        <Toy at={[0, 0, -0.1]} scale={1} look={{ ...HERO, tee: false, logo: false }} pose={{ lean: 0.06, hip: 0.006 * Math.sin(t * 3), arms: [{ to: [-0.2, 0.93, 0.36], pole: [-1, -0.4, 0] }, { to: [lerp(0.2, 0.13, ask), lerp(0.93, 1.32, ask), lerp(0.36, 0.33, ask)], pole: [1, -0.5, 0] }], head: { roll: 0.1 * ask, pitch: 0.12 * (1 - ask) }, face: { eyes: 1, brow: 0.8 * ask, worry: ask, smile: lerp(0.5, -0.2, ask), look: [0.25 * Math.sin(t * 1.4), lerp(-0.5, 0.1, ask)] } }} onHead={<Beard long={0.55 + 0.05 * Math.sin(t * 2)} />} />
        <RBox at={[0, 0.4, 0.55]} size={[2.6, 0.8, 0.72]} r={0.04} mat={clay("#D7E6E2", { rough: 0.95 })} />
        <Lathe name="lecake" at={[0, 0.8, 0.52]} pts={[[0, 0], [0.34, 0], [0.36, 0.03], [0.36, 0.2], [0.33, 0.24], [0, 0.24]]} mat={clay("#F7C6D3", { rough: 0.6 })} /><Lathe name="lecream" at={[0, 1.0, 0.52]} pts={[[0, 0.05], [0.33, 0.05], [0.375, 0.02], [0.37, -0.03], [0.34, -0.02], [0.33, 0], [0, 0]]} mat={clay("#FFFFFF", { rough: 0.5 })} />
        {["4", "0"].map((n, i) => <group key={n} position={[-0.1 + 0.2 * i, 1.16, 0.62]}><Words h={0.34} color="#D7263D">{n}</Words><Seg a={[0, 0.13, -0.02]} b={[0, 0.17, -0.02]} r={0.006} mat={clay("#3B3642")} /></group>)}
        <Candles t={t} w={0.6} list={[0, 1].map((i) => ({ p: [-0.1 + 0.2 * i, 1.3, 0.6] as V3, age: 0 }))} />
      </Room>
      <Tag p={[0.42, 1.62, 0]} view={V} on={Math.min(1.12, pop(t, T.old))} bg="#FFD43B" size={80}>?</Tag>
    </>
  );
};

// ---------------------------------------------------------------- two lives; 55 and 82
const Line: React.FC<{ y: number; w?: number; on: number; z?: number; c?: string }> = ({ y, w = 1.5, on, z = 0.12, c = "#D7263D" }) => <>{Array.from({ length: 15 }, (_, i) => i / 15 < on ? <Seg key={i} a={[-w / 2 + (w * i) / 15, y, z]} b={[-w / 2 + (w * (i + 0.55)) / 15, y, z]} r={0.011} mat={clay(c, { emissive: c, glow: 0.3 })} shadow={false} /> : null)}</>;
const Pair: Shot = ({ t, T }) => {
  const now = t >= T.tod.start - 0.1, a = now ? 55 : 1, b = now ? 82 * smooth((t - T.n82 + 0.9) / 0.8) : 79 * smooth((t - T.n79 + 0.3) / 0.8), ka = now ? 1 : ramp(t, T.one1, 0.4), s = 0.82;
  const V = shotAt(t, [{ at: 0, c: [0, 0.86, 0], h: 2.05, yaw: 0.1, pitch: 0.09 }, { at: T.two.start, dur: 8, c: [0, 0.86, 0], h: 1.95, yaw: -0.05, pitch: 0.09 }, { at: T.tod.start - 0.1, c: [0, 0.86, 0], h: 2.1, yaw: -0.1, pitch: 0.09 }, { at: T.tod.start, dur: 8, c: [0, 0.86, 0], h: 1.95, yaw: 0.06, pitch: 0.09 }]);
  const y = (age: number) => 0.06 + age * YR;
  return (
    <>
      <Room V={V} bg="#DCE4F1" wall="#C6D2E6">
        {[-0.45, 0.45].map((x) => <Lathe key={x} name="ledish" at={[x, 0, 0]} pts={[[0, 0], [0.24, 0], [0.29, 0.05], [0.27, 0.06], [0.22, 0.03], [0, 0.06]]} mat={metal("#D2A64C")} />)}
        <Candles t={t} w={2.1} list={[{ p: [-0.45, 0.05, 0], age: a * ka, lit: ka * (now ? 1 : 1 - ramp(t, T.mean - 0.5, 0.4)) }, { p: [0.45, 0.05, 0], age: b, lit: b > 1 ? 1 : 0 }]} />
        {!now ? <Line y={y(40)} on={ramp(t, T.mean, 0.7)} w={1.9} z={0.02} /> : null}
        {!now ? <mesh geometry={waxGeo()} position={[0, 0.05, 0]} scale={[2.1, 40 * YR, 2.1]} material={fade("#FFFFFF", 0.42 * ramp(t, T.none - 0.6, 0.4))} /> : null}
      </Room>
      <Tag p={[-0.45, y(a), 0]} view={V} dy={now ? -150 : -128} on={now ? 1 : Math.min(1.06, pop(t, T.one1))} size={52}>{now ? "55" : "1 տարեկան"}</Tag>
      <Tag p={[0.45, y(b), 0]} view={V} dy={-158} on={Math.min(1.06, pop(t, now ? T.n82 : T.n79))} size={52} bg={now ? "#FFD43B" : "#FFFFFF"}>{now ? "82" : "79 տարեկան"}</Tag>
      {now ? <><Tag x={300} y={1190} on={1} size={40}>1841</Tag><Tag x={780} y={1190} on={ramp(t, T.tod.start + 1, 0.3)} size={40}>այսօր</Tag><Tag x={540} y={236} on={ramp(t, T.tod.start + 0.3, 0.3)} size={42}>մինչև ո՞ր տարիքը կապրի 5 տարեկանը</Tag></> : <>
        <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.mean))} bg="#FFD43B" size={60}>(1 + 79) : 2 = 40</Tag>
        <Tag p={[0, y(40) * s * 0.55, 0.1]} view={V} on={Math.min(1.06, pop(t, T.none))} size={42}>0 մարդ</Tag></>}
    </>
  );
};

// ---------------------------------------------------------------- the hundred
const AGES = [...Array.from({ length: 25 }, (_, i) => 0.2 + 3.6 * Math.pow(i / 24, 1.6)), ...Array.from({ length: 75 }, (_, i) => 5 + 85 * Math.pow((i + 0.5) / 75, 0.7))];
const ORDER = (() => { const o = AGES.map((_, i) => i); for (let i = 99; i > 0; i--) { const j = Math.floor(rnd(`leo${i}`) * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; })(); // seat -> life
const Hundred: Shot = ({ t, T }) => {
  const grow = (i: number) => smooth((t - T.dat.start - 0.15 - 0.012 * i) / 0.9), kid = t >= T.kid.start, five = t >= T.fiv.start - 0.05, a45 = ramp(t, T.n45, 0.5);
  const lv = t < T.fiv.start ? 41.6 : t < T.n45 ? lerp(41.6, 55, smooth((t - T.n55 + 1) / 1.1)) : lerp(55, 68.8, smooth((t - T.n69 + 1) / 1.1));
  const V = shotAt(t, [{ at: 0, c: [0, 0.62, 0.1], h: 3.7, yaw: 0.3, pitch: 0.3 }, { at: T.dat.start, dur: 7, c: [0, 0.62, 0.1], h: 3.35, yaw: 0.16, pitch: 0.34 }, { at: T.kid.start, dur: 1.6, c: [0, 0.35, 0.1], h: 3.75, yaw: -0.05, pitch: 0.95 }, { at: T.fiv.start, dur: 8, c: [0, 0.68, 0.1], h: 3.4, yaw: -0.2, pitch: 0.28 }]);
  const list: Wax[] = ORDER.map((id, seat) => {
    const x = (seat % 10) - 4.5, z = Math.floor(seat / 10) - 4.5, age = AGES[id], child = id < 25, out = kid && child ? ramp(t, T.n25 - 0.8 + 0.05 * id, 0.4) : 0, off = child ? out : five && age < 45 ? a45 : 0;
    return { p: [x * 0.31, 0, z * 0.31] as V3, age: age * grow(seat) * (child && five ? 1 : 1), c: child && kid ? KID : off > 0.5 ? "#D9CDBE" : WAX, lit: (1 - off) * grow(seat) };
  });
  const sheet = t < T.n42 - 0.4 ? 0 : 0.34 * ramp(t, T.n42 - 0.4, 0.5) * (kid && !five ? 1 - 0.75 * ramp(t, T.kid.start, 0.5) : 1);
  return (
    <>
      <Room V={V} bg="#D7D2E4" wall="#BDB6D3" area={3.8}>
        <RBox at={[0, -0.03, 0]} size={[3.5, 0.06, 3.5]} r={0.02} mat={clay("#8D7AA8", { rough: 0.95 })} />
        {kid && !five ? <Copies shadow={false} geo={keep("lering", () => new THREE.CylinderGeometry(0.135, 0.135, 0.014, 28))} mat={clay("#FFFFFF", { rough: 0.8 })} items={list.flatMap((q, i) => (ORDER[i] < 25 ? [{ p: [q.p[0], 0.008, q.p[2]] as V3, s: ramp(t, T.n25 - 0.8 + 0.05 * ORDER[i], 0.3) + 0.001, c: "#4F8FE0" }] : []))} /> : null}
        <Candles list={list} t={t} />
        {sheet > 0.02 ? <mesh position={[0, lv * YR, 0]} material={fade("#FFD43B", sheet, { rough: 0.2, side: THREE.DoubleSide })}><boxGeometry args={[3.4, 0.012, 3.4]} /></mesh> : null}
        {sheet > 0.02 ? ([[-1.7, -1.7, 1.7, -1.7], [1.7, -1.7, 1.7, 1.7], [1.7, 1.7, -1.7, 1.7], [-1.7, 1.7, -1.7, -1.7]] as number[][]).map(([x, z, X, Z], i) => <Seg key={i} a={[x, lv * YR, z]} b={[X, lv * YR, Z]} r={0.016} mat={clay("#E0A92E", { emissive: "#E0A92E", glow: 0.25 })} shadow={false} />) : null}
      </Room>
      <Tag x={540} y={236} on={(t < T.fiv.start - 0.05 ? Math.min(1.06, pop(t, T.n42)) : 1) * (t > T.kid.start && t < T.fiv.start - 0.05 ? 1 - ramp(t, T.n25 - 0.3, 0.2) : 1)} bg="#FFD43B" size={60}>{`միջինը՝ ${Math.round(lv)}`}</Tag>
      {kid && !five ? <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.n25))} bg="#C9D7E8" size={54}>100-ից մոտ 25-ը</Tag> : null}
      {five ? <Tag x={540} y={348} on={ramp(t, T.fiv.start + 0.1, 0.3)} size={42}>{a45 > 0.5 ? "ովքեր հասել էին 45-ի" : "ովքեր հասել էին 5-ի"}</Tag> : null}
      {five ? <Tag x={540} y={1178} on={ramp(t, T.n55, 0.3) * (1 - a45)} size={36} line="#9C93B8">պարզեցված՝ (25 × 1 + 75 × 55) : 100 ≈ 42</Tag> : <Tag x={540} y={1178} on={ramp(t, T.dat.start + 0.8, 0.4) * (1 - ramp(t, T.fiv.start - 0.4, 0.2))} size={30} line="#9C93B8">1 մոմը 1 կյանք է, պատկերը մոտավոր է</Tag>}
    </>
  );
};

// ---------------------------------------------------------------- Khrimian Hayrik
const Hayrik: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0.05, 1.12, 0], h: 2.2, yaw: 0.22, pitch: 0.05 }, { at: T.khr.start, dur: 7, c: [0, 1.2, 0], h: 1.85, yaw: 0.02, pitch: 0.05 }]), robe = "#2F2A3A";
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#F6D7B0" keyDir={[-3.4, 4.2, 4.6]} keyColor="#FFE0B0" light={2.4} fog={[9, 60]} fogColor="#F6D7B0" floor={false}>
        <Ararat at={[1.6, 1.0, -30]} s={0.2} />
        <Ball at={[-3, -2.9, -5]} r={[7, 3.4, 4]} mat={clay("#A9B777", { rough: 1 })} /><Ball at={[4, -3.2, -6]} r={[7, 3.9, 4]} mat={clay("#BFC587", { rough: 1 })} />
        <RBox at={[0, -0.05, 1.5]} size={[12, 0.1, 9]} r={0.02} mat={clay("#C9B07C", { rough: 1 })} />
        {[[-0.98, -1.3, 1], [1.15, -1.5, 0.85]].map(([x, z, s], i) => <group key={i} position={[x, 0, z]} scale={s}><RBox at={[0, 0.75, 0]} size={[0.44, 1.5, 0.2]} r={0.07} mat={clay("#C98A6E", { rough: 0.95 })} /><Seg a={[0, 0.42, 0.11]} b={[0, 1.24, 0.11]} r={0.026} mat={clay("#A96A50")} /><Seg a={[-0.13, 0.98, 0.11]} b={[0.13, 0.98, 0.11]} r={0.026} mat={clay("#A96A50")} /></group>)}
        <Toy at={[0, 0, 0]} scale={1} look={{ top: robe, legs: robe, shoes: "#1F1B26", hair: "#F6F4F2", style: "short", logo: false }} onTorso={<><Lathe name="lerobe" at={[0, 0, 0]} scale={[1, 1, 0.8]} pts={[[0.33, -0.8], [0.3, -0.5], [0.2, -0.05], [0.17, 0.06]]} mat={clay(robe, { rough: 0.95, side: THREE.DoubleSide })} /><Seg a={[-0.09, 0.44, 0.13]} b={[0, 0.25, 0.165]} r={0.008} mat={metal("#D2A64C")} /><Seg a={[0.09, 0.44, 0.13]} b={[0, 0.25, 0.165]} r={0.008} mat={metal("#D2A64C")} /><Seg a={[0, 0.25, 0.17]} b={[0, 0.13, 0.17]} r={0.013} mat={metal("#D2A64C")} /><Seg a={[-0.035, 0.21, 0.17]} b={[0.035, 0.21, 0.17]} r={0.013} mat={metal("#D2A64C")} /></>}
          onHead={<><Beard long={1.05} /><Lathe name="leveghar" at={[0, 0.115, -0.045]} rot={[-0.16, 0, 0]} pts={[[0.215, -0.02], [0.222, 0.05], [0.2, 0.16], [0.12, 0.3], [0.03, 0.41], [0, 0.43]]} mat={clay("#241F2E", { rough: 0.9, side: THREE.DoubleSide })} /></>}
          pose={{ hip: -0.01 + 0.005 * Math.sin(t * 2), arms: [{ to: [-0.34, 1.12, 0.28], pole: [-1, -0.6, 0] }, { to: [0.2, 1.1 + 0.05 * Math.sin(t * 2.2), 0.36], pole: [1, -0.6, 0] }], face: { eyes: 0.9, smile: 0.7, look: [0.1, 0], brow: 0.3 } }} />
        <Seg a={[-0.36, 0, 0.32]} b={[-0.35, 1.5, 0.29]} r={0.02} mat={clay("#6B4630")} /><Ball at={[-0.35, 1.53, 0.29]} r={0.04} mat={gloss("#D2A64C")} />
      </Studio>
      <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.born))} size={52}>{t < T.n87 ? "1820" : "1820 - 1907"}</Tag>
      <Tag x={790} y={620} on={Math.min(1.08, pop(t, T.n87))} bg="#FFD43B" size={60}>87 տարի</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the average is nobody
const Nobody: Shot = ({ t, T }) => {
  const gone = ramp(t, T.when - 0.1, 0.9), V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.1, yaw: 0, pitch: 0.06 }, { at: T.when - 0.5, dur: 1.3, c: [0, 0.95, -1.2], h: 4.6, yaw: 0.05, pitch: 0.3 }]);
  const people = keep("lepeople", () => Array.from({ length: 100 }, (_, i) => ({ x: ((i % 10) - 4.5) * 0.5 + rnd(`lx${i}`, -0.12, 0.12), z: -3.8 + Math.floor(i / 10) * 0.5 + rnd(`lz${i}`, -0.12, 0.12), id: i, s: AGES[ORDER[i]] < 5 ? 0.5 : AGES[ORDER[i]] < 16 ? 0.75 : rnd(`ls${i}`, 0.92, 1.08) })));
  return (
    <>
      <Room V={V} bg="#EFE3D3" wall="#E2D0BA" area={5}>
        {gone > 0.02 ? <group position={[0, -1.7 * (1 - smooth(gone)), 0]}><Folk people={people} hop={(i) => 0.05 * Math.abs(Math.sin(t * 4 + i * 1.7)) * ramp(t, T.ask, 0.4)} /></group> : null}
        {gone < 0.98 ? <group><Toy at={[0, 0, 0.4]} scale={1} look={{ top: "#C9C4CF", legs: "#B5AFBE", skin: "#DAD5DF", hair: "#BDB7C6", shoes: "#A9A3B3", style: "bald", logo: false, ...(gone > 0.02 ? { ghost: 1 - gone } : {}) }} pose={{ face: { eyes: 0, smile: 0 } }} />{gone < 0.3 ? <Words at={[0, 1.13, 0.56]} h={0.24} color="#6B6474">42</Words> : null}</group> : null}
      </Room>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Hook], [T.two.start - 0.05, Pair], [T.dat.start - 0.05, Hundred], [T.khr.start - 0.05, Hayrik], [T.tod.start - 0.05, Pair], [T.clo.start - 0.05, Nobody]], "Առաջ 40 տարեկանը|ծե՞ր էր", "Միջինը|մարդ չէ", { dip: "#F6EADB", size: 84 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.old, name: "pop" }, { t: T.one1, name: "pluck1" }, { t: T.n79 - 0.3, name: "swish" }, { t: T.mean, name: "ding" }, { t: T.none, name: "pop" }, { t: T.dat.start + 0.2, name: "whoosh" }, { t: T.n42 - 0.4, name: "swish" }, { t: T.n55, name: "pluck2" }, { t: T.n69, name: "pluck3" }, { t: T.n87, name: "chime" }, { t: T.n82, name: "ding" }, { t: T.when - 0.2, name: "whoosh" }];
};
export const LIFE_EXPECTANCY: StudioDef = { id: "LifeExpectancy3D", short: "life_expectancy", page: ["#F3E3CF", "#E9CDB0"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
