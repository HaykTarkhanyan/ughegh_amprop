// collatz: take your age, halve it or times three plus one (03_shorts/collatz: script, FACTS.md). 3D studio (DECISIONS #77).
// Every path is computed here by the rule itself (`path`); the posts and the range of 27 are to scale (27 is 1/342 of the peak 9232).
// Colours: blue = halving, orange = times three plus one, green = 1, the end.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/collatz.json";
import type { V3 } from "./kit3";
import { clamp01 } from "./kit3";
import { Ball, INKY, Lathe, RBox, Seg, Studio, Tag, Toy, clay, gloss, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies } from "./parts/folk";
import { Words } from "./parts/paint";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const path = (n: number) => { const o = [n]; while (n !== 1) { n = n % 2 ? 3 * n + 1 : n / 2; o.push(n); } return o; };
const P12 = path(12), P27 = path(27), TOP = Math.max(...P27), TOPI = P27.indexOf(TOP); // 9 steps; 111 steps, 9232 at step 77
const times = (S: Timeline) => ({
  even: S.at("hook", "զույգ"), odd: S.at("hook", "կենտ"), again: S.at("hook", "այդպես"),
  exa: S.beat("example"), hop: S.beat("example").words.filter((w) => /^\d/.test(w.w)).slice(1).map((w) => w.start), // 6, 3, 10, 5, 16, 8, 4, 2, 1
  que: S.beat("question"), all: S.at("question", "բոլո՞ր"),
  wil: S.beat("wild"), n27: S.at("wild", "27"), n111: S.at("wild", "111"), n9232: S.at("wild", "9232"),
  che: S.beat("checked"), sext: S.at("checked", "սեքստիլիոն"), zeros: S.at("checked", "Դա"),
  nop: S.beat("noproof"), far: S.at("noproof", "հեռվում"),
  tao: S.beat("tao"), low: S.at("tao", "ցածր", 0), not1: S.at("tao", "բոլորը", 0),
  clo: S.beat("closing"), steps: S.at("closing", "Տարիքդ"),
  hookEnd: S.beat("example").start, last: S.at("closing", "Տարիքդ") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, HALF = "#3E7BD6", UP = "#F2913A", ONE = "#3FA45B";

const Cake: React.FC<{ at: V3; n: string; flame: number }> = ({ at, n, flame }) => (
  <group position={at}>
    <Lathe name="clzplate" at={[0, 0, 0]} pts={[[0, 0], [0.5, 0], [0.56, 0.03], [0.54, 0.04], [0, 0.03]]} mat={gloss("#FFFFFF")} />
    <Lathe name="clzcake" at={[0, 0.035, 0]} pts={[[0, 0], [0.42, 0], [0.43, 0.02], [0.43, 0.28], [0.4, 0.31], [0, 0.31]]} mat={clay("#F6D8B8", { rough: 0.85 })} />
    <Lathe name="clzcream" at={[0, 0.25, 0]} pts={[[0, 0.11], [0.4, 0.11], [0.45, 0.07], [0.45, 0.0], [0.43, -0.03], [0.41, 0.0], [0, 0.0]]} mat={gloss("#F08BA8", { rough: 0.35 })} />
    {Array.from({ length: 12 }, (_, i) => <Ball key={i} at={[Math.cos(i * 0.5236) * 0.36, 0.38, Math.sin(i * 0.5236) * 0.36]} r={0.035} mat={gloss("#FFF3EC")} />)}
    {[...n].map((c, i) => { const x = (i - (n.length - 1) / 2) * 0.24; return <group key={i} position={[x, 0.36, 0]}><RBox at={[0, 0.16, -0.012]} size={[0.2, 0.3, 0.03]} r={0.03} mat={gloss("#FFD43B")} /><Words at={[0, 0.16, 0.01]} h={0.25} color="#B4434A">{c}</Words><Ball at={[0, 0.36 + 0.008 * Math.sin(flame * 9 + i), 0]} r={[0.022, 0.045, 0.022]} mat={clay("#FFB02E", { emissive: "#FF9A1F", glow: 0.9 })} shadow={false} /></group>; })}
  </group>
);
const Room: React.FC<{ c?: string }> = ({ c = "#F4DEC6" }) => <RBox at={[0, 1.8, -1.2]} size={[10, 5.6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} />;
const Party: Shot = ({ t, T }) => {
  const end = t > T.clo.start - 1, V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.35, yaw: 0, pitch: 0.1 }, { at: 0.01, dur: 6, c: [0, 1.0, 0], h: 2.15, yaw: 0.05, pitch: 0.1 }, { at: T.clo.start - 0.2, c: [0, 1.1, 0], h: 2.5, yaw: 0.05, pitch: 0.1 }, { at: T.clo.start, dur: 6, c: [0, 1.1, 0], h: 2.35, yaw: -0.03, pitch: 0.1 }]);
  const nod = 0.05 * Math.sin(t * 2.2), done = end ? Math.floor(clamp01((t - T.steps + 0.2) / 1.6) * 9) : 0;
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#FBEAD8" keyDir={[-2.8, 5, 5]} light={2.3}><Room />
        <RBox at={[0, 0.36, 0.3]} size={[1.7, 0.72, 0.9]} r={0.04} mat={clay("#7FB8E8", { rough: 0.8 })} /><Cake at={[0, 0.72, 0.42]} n={end ? String(P12[done]) : "12"} flame={t} />
        <Toy at={[0, 0.12, -0.45]} look={HERO} pose={{ lean: 0.1, twist: nod, arms: [{ to: [-0.52, 0.98, 0.5] }, { to: [0.52, 0.98, 0.5] }], face: { eyes: 1, brow: 0.5, smile: 0.7, look: [0, -0.5] } }} />
      </Studio>
      {!end ? <><Tag x={300} y={1020} on={Math.min(1.06, pop(t, T.even))} bg="#D3E1F8" size={46}>զույգ՝ ÷ 2</Tag><Tag x={770} y={1020} on={Math.min(1.06, pop(t, T.odd))} bg="#FBDDB8" size={46}>կենտ՝ × 3 + 1</Tag></> : <Tag x={540} y={1000} on={Math.min(1.06, pop(t, T.steps))} bg="#D9F2E0" size={48}>12՝ {done} քայլ</Tag>}
    </>
  );
};

// ---------------------------------------------------------------- posts as high as their numbers, the ball hops from one to the next
const px = (i: number) => (i - 4.5) * 0.235, U = 0.075;
const Posts: Shot = ({ t, T }) => {
  const at = [T.exa.start + 0.2, ...T.hop], q = t >= T.que.start - 0.05, V = shotAt(t, [{ at: 0, c: [0, 0.78, 0], h: 2.35, yaw: 0.22, pitch: 0.14 }, { at: T.exa.start, dur: 5, c: [0, 0.78, 0], h: 2.2, yaw: 0.04, pitch: 0.12 }, { at: T.que.start - 0.1, dur: 1.4, c: [0.82, 0.42, 0], h: 1.45, yaw: 0, pitch: 0.16 }]);
  let i = 0; while (i < at.length - 1 && t >= at[i + 1]) i++;
  const L = [7, 8, 9], s = (t - T.que.start) * 1.6, a = q && s > 0 ? L[Math.floor(s + 2) % 3] : Math.max(0, i - 1), b = q && s > 0 ? L[Math.floor(s + 3) % 3] : i, k = q && s > 0 ? smooth(s % 1) : smooth((t - at[i]) / 0.28);
  const y = lerp(P12[a] * U, P12[b] * U, k) + 0.35 * 4 * k * (1 - k) * (a === b ? 0 : 1);
  return (
    <>
      <Studio view={V} at={[0, 0.7, 0]} area={3} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Room c="#D2E4F1" />
        {P12.map((n, j) => { const up = smooth((t - at[j] + 0.35) / 0.3); return <group key={j} position={[px(j), 0, 0]}><RBox at={[0, (n * U * up) / 2, 0]} size={[0.19, Math.max(0.01, n * U * up), 0.24]} r={Math.min(0.02, n * U * up * 0.3)} mat={clay(n === 1 ? ONE : j > 0 && P12[j] > P12[j - 1] ? UP : HALF, { rough: 0.6 })} /><Words at={[0, 0.075, 0.34]} rot={[-0.7, 0, 0]} h={0.15 * up + 0.001}>{String(n)}</Words></group>; })}
        <Ball at={[lerp(px(a), px(b), k), y + 0.075, 0]} r={0.075} mat={gloss("#D7263D")} />
      </Studio>
      <Tag x={540} y={250} on={q ? ramp(t, T.que.start + 0.3, 0.3) * (1 - ramp(t, T.all - 0.4, 0.2)) : 0} bg="#D9F2E0" size={52}>4, 2, 1, 4, 2, 1...</Tag>
      <Tag x={540} y={250} on={Math.min(1.06, pop(t, T.all))} bg="#FFD43B" size={56}>բոլո՞ր թվերը</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the path of 27, to scale
const RX = (i: number) => (i - 55.5) * 0.0205, RU = 1.75 / TOP;
const Range: Shot = ({ t, T }) => {
  const g = clamp01((t - T.n27) / Math.max(1, T.n9232 - T.n27)), n = t < T.n9232 ? Math.floor(smooth(g) * TOPI) : Math.round(lerp(TOPI, 111, smooth((t - T.n9232 - 0.5) / 1.4))), V = shotAt(t, [{ at: 0, c: [0, 0.85, 0], h: 2.5, yaw: 0.2, pitch: 0.08 }, { at: T.wil.start, dur: 9, c: [0, 0.85, 0], h: 2.35, yaw: -0.08, pitch: 0.08 }]);
  const box = keep("clzbar", () => new THREE.BoxGeometry(1, 1, 1)), it = P27.map((v, i) => { const h = Math.max(0.006, v * RU); return { p: [RX(i), h / 2, 0] as V3, s: (i <= n ? [0.0175, h, 0.22] : [0.0001, 0.0001, 0.0001]) as V3, c: i === 111 ? ONE : i > 0 && v > P27[i - 1] ? UP : HALF }; });
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#ECE6F3" keyDir={[-2.8, 5, 5]} light={2.3}><Room c="#DFD6EA" /><RBox at={[0, -0.03, 0]} size={[2.6, 0.06, 0.5]} r={0.02} mat={clay("#6B6474", { rough: 0.8 })} /><Copies geo={box} mat={clay("#FFFFFF", { rough: 0.55 })} items={it} />
        <Ball at={[RX(n), P27[n] * RU + 0.05, 0]} r={0.05} mat={gloss("#D7263D")} />
        {t > T.n9232 - 0.1 ? <><Seg a={[RX(TOPI), TOP * RU, 0]} b={[RX(TOPI), TOP * RU + 0.24, 0]} r={0.008} mat={clay("#6B6474")} /><RBox at={[RX(TOPI) + 0.09, TOP * RU + 0.19, 0]} size={[0.17, 0.1, 0.01]} r={0.004} mat={clay("#F2A800")} /></> : null}
      </Studio>
      <Tag p={[RX(0), 0, 0.2]} view={V} dy={46} on={Math.min(1.06, pop(t, T.n27))} bg="#FFFFFF" size={46}>27</Tag>
      <Tag x={330} y={300} on={t > T.n27 ? 1 : 0} bg="#FFFFFF" size={50}>քայլ {n}</Tag><Tag x={330} y={405} on={Math.min(1.06, pop(t, T.n9232))} bg="#FFD43B" size={56}>9232</Tag>
      <Tag p={[RX(111), 0, 0.2]} view={V} dy={46} on={n >= 111 ? 1 : 0} bg="#D9F2E0" size={46}>1</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the checking machines
const Racks: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.7, yaw: 0.1, pitch: 0.12 }, { at: T.che.start, dur: 10, c: [0, 1.0, -0.4], h: 2.4, yaw: -0.06, pitch: 0.1 }]), z = Math.floor(clamp01((t - T.zeros + 0.1) / 1.6) * 7), dots = keep("clzled", () => Array.from({ length: 6 * 2 * 14 }, (_, i) => ({ c: i % 6, s: Math.floor(i / 6) % 2, r: Math.floor(i / 12) })));
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={4} floor={false} bg="#22304F" keyDir={[-2.4, 5, 5]} light={2.0} fog={[6, 16]} fogColor="#22304F"><RBox at={[0, -0.05, -2]} size={[14, 0.1, 14]} r={0.01} mat={clay("#33456B", { rough: 0.5 })} />
        {[-1, 1].map((s) => Array.from({ length: 6 }, (_, i) => <RBox key={`${s}${i}`} at={[s * 0.95, 0.95, 0.5 - i * 0.78]} size={[0.62, 1.9, 0.7]} r={0.03} mat={clay("#4A5B85", { rough: 0.45 })} />))}
        <Copies geo={keep("clzd", () => new THREE.BoxGeometry(1, 1, 1))} mat={clay("#FFFFFF", { rough: 0.4, emissive: "#8FE8B0", glow: 0.55 })} items={dots.map((d, i) => ({ p: [(d.s ? 1 : -1) * 0.633, 0.22 + d.r * 0.12, 0.5 - d.c * 0.78 + rnd(`cl${i}`, -0.2, 0.2)] as V3, s: [0.012, 0.03, rnd(`cw${i}`, 0.05, 0.22)] as V3, c: rnd(`cx${i}|${Math.floor(t * 3 + i * 0.37)}`) < 0.7 ? "#7FF0A8" : "#3B5C74" }))} />
        <Toy at={[0, 0, -0.5]} yaw={0.2} look={HERO} pose={{ arms: [{ swing: 0.1, bend: 0.2 }, { to: [0.34, 1.35, 0.2] }], face: { eyes: 1, brow: 0.8, smile: 0.4, look: [0.4, 0.5] } }} />
      </Studio>
      <Tag x={540} y={270} on={Math.min(1.04, pop(t, T.zeros))} bg="#FFFFFF" size={40}>{`2${" 000".repeat(z)}`}</Tag>
    </>
  );
};
const Road: Shot = ({ t, T }) => {
  const s = smooth((t - T.nop.start) / Math.max(1, T.far - T.nop.start + 0.6)), z0 = -6 * s, V = shotAt(t, [{ at: 0, c: [0, 0.55, 0], h: 2.2, yaw: 0, pitch: 0.3 }, { at: T.nop.start, dur: Math.max(1, T.far - T.nop.start + 0.6), c: [0, 0.55, -6], h: 2.2, yaw: 0, pitch: 0.3 }]), q = Math.min(1.1, pop(t, T.far + 0.1));
  return (
    <>
      <Studio view={V} at={[0, 0.5, z0]} area={4} floor={false} bg="#171C36" keyDir={[-2.4, 5, 4]} light={2.2} fog={[4, 9.5]} fogColor="#171C36">
        {Array.from({ length: 26 }, (_, i) => { const z = 1.2 - i * 0.46, ok = i < 12; return <group key={i} position={[0, 0, z]}><RBox at={[0, 0, 0]} size={[1.0, 0.08, 0.4]} r={0.03} mat={clay(ok ? "#3FA45B" : "#4B5578", { rough: 0.7 })} />{ok && s < 0.8 ? <Words at={[0, 0.046, 0.0]} rot={[-Math.PI / 2, 0, 0]} h={0.26} color="#FFFFFF">{String(i + 1)}</Words> : null}</group>; })}
        {q > 0.02 ? <group position={[0, 0.5 + 0.04 * Math.sin(t * 2), -7.2]} scale={q}><Ball at={[0, 0, 0]} r={0.36} mat={gloss("#D7263D", { emissive: "#D7263D", glow: 0.25 })} /><Words at={[0, 0, 0.37]} h={0.42} color="#FFFFFF">?</Words></group> : null}
      </Studio>
      <Tag x={540} y={250} on={ramp(t, T.nop.start + 0.2, 0.3) * (1 - ramp(t, T.far - 0.4, 0.3))} bg="#D9F2E0" size={48}>ստուգված</Tag><Tag x={540} y={250} on={ramp(t, T.far, 0.3)} bg="#FFFFFF" size={48}>չստուգված</Tag>
    </>
  );
};
const Sink: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.7, yaw: 0.08, pitch: 0.06 }, { at: T.tao.start, dur: 9, c: [0, 0.9, 0], h: 2.45, yaw: -0.05, pitch: 0.06 }]), few = ramp(t, T.not1, 0.4);
  const it = Array.from({ length: 420 }, (_, i) => { const up = i % 60 === 7, x = rnd(`sx${i}`, -1.05, 1.05), y0 = rnd(`sy${i}`, 1.1, 2.0), y1 = rnd(`sl${i}`, 0.02, 0.4), k = up ? 0 : smooth((t - T.tao.start - 0.6 - rnd(`sd${i}`, 0, 1.2)) / Math.max(1, T.low - T.tao.start)); return { p: [x, lerp(y0, y1, k) + (up ? 0.03 * Math.sin(t * 2 + i) : 0), rnd(`sz${i}`, -0.35, 0.35)] as V3, s: up ? 0.03 * (1 + 0.8 * few) : 0.026, c: up ? (few > 0.5 ? "#D7263D" : HALF) : HALF }; });
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Room c="#D2E4F1" /><RBox at={[0, 0.62, 0.42]} size={[2.5, 0.014, 0.014]} r={0.004} mat={clay("#D7263D", { emissive: "#D7263D", glow: 0.3 })} />{[0, 1, 2].map((i) => <RBox key={i} at={[0, 0.2 - i * 0.07, 0.46 + i * 0.03]} size={[3.4, 0.5 - i * 0.1, 0.02]} r={0.01} mat={clay("#E3EFF8", { opacity: 0.42, rough: 1 })} shadow={false} />)}
        <Copies geo={keep("clzs", () => new THREE.SphereGeometry(1, 14, 10))} mat={clay("#FFFFFF", { rough: 0.4, coat: 0.3 })} items={it} /></Studio>
      <Tag p={[-0.95, 0.62, 0.45]} view={V} dy={-34} dx={40} on={ramp(t, T.low - 0.3, 0.3)} bg="#F6CFCB" size={36}>շատ ցածր</Tag><Tag p={[0, 0.12, 0.5]} view={V} on={ramp(t, T.low + 0.4, 0.4)} size={40}>1 ... ?</Tag><Tag x={540} y={250} on={few} bg="#F6CFCB" size={44}>«գրեթե բոլորը» բոլորը չէ</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Party], [T.exa.start - 0.05, Posts], [T.wil.start - 0.05, Range], [T.che.start - 0.05, Racks], [T.nop.start - 0.05, Road], [T.tao.start - 0.05, Sink], [T.clo.start - 0.05, Party]], "Վերցրու տարիքդ", "Տարիքդ|քանի՞ քայլ արեց", { size: 88 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.even, name: "pop" }, { t: T.odd, name: "pop" }, ...T.hop.map((h, i): Cue => ({ t: h, name: i === T.hop.length - 1 ? "ding" : i % 2 ? "pluck1" : "pluck2" })), { t: T.all, name: "pop" }, { t: T.n27, name: "whoosh" }, { t: T.n9232, name: "ding" }, { t: T.zeros, name: "swish" }, { t: T.far, name: "thud" }, { t: T.low, name: "swish" }, { t: T.steps, name: "chime" }];
};
export const COLLATZ: StudioDef = { id: "Collatz3D", short: "collatz", page: ["#FBEAD8", "#F6E9D9"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
