// closest_planet: on average Mercury, not Venus, is the planet nearest to us (03_shorts/closest_planet: script, FACTS.md). 3D studio (DECISIONS #77).
// The toy solar system is computed: circular orbits, 1 metre = 1 astronomical unit, real periods; Venus really stands at 0.28 and at 1.72. Only the balls are drawn too big.
// Colours: gold = Venus, violet-grey = Mercury, red = Mars, blue = the Earth; a ribbon of the planet's colour is its distance from us.
import React from "react";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/closest_planet.json";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, Seg, Studio, Swarm, Tag, Tube, clay, shotAt } from "./studio";
import type { View } from "./studio";
import { rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Globe, Sun3 } from "./parts/globe";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  venus0: S.at("hook", "Վեներան"), school: S.at("hook", "դպրոցում"), but: S.at("hook", "Բայց"), wrong: S.at("hook", "սխալ"),
  ven: S.beat("venus"), near: S.at("venus", "մոտենում"), forty: S.at("venus", "40"), nobody: S.at("venus", "Ուրիշ"),
  far: S.beat("far"), months: S.at("far", "10"), n260: S.at("far", "260"),
  mer: S.beat("mercury"), notfar: S.at("mercury", "հեռու"), us: S.at("mercury", "մեզնից"),
  sim: S.beat("sim"), y200: S.at("sim", "200"), a: S.at("sim", "Մերկուրի"), b: S.at("sim", "Վեներա"), c: S.at("sim", "Մարս"),
  oft: S.beat("often"), o1: S.at("often", "46"), o2: S.at("often", "Վեներան"), o3: S.at("often", "Մարսը"),
  all: S.beat("all"), every: S.at("all", "բոլոր"), nep: S.at("all", "Նեպտունին"),
  clo: S.beat("closing"), stays: S.at("closing", "Միջինում"),
  hookEnd: S.beat("venus").start, last: S.at("closing", "Միջինում") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;

// ---------------------------------------------------------------- the sky and the planets
const SKY = "#CFC9F3", C = { mercury: "#8C86B0", venus: "#F2A541", earth: "#4FA6D8", mars: "#D9573F" };
type Key = "mercury" | "venus" | "earth" | "mars";
const ORB: Record<Key, { r: number; P: number; s: number; a0: number }> = { mercury: { r: 0.387, P: 87.969, s: 0.062, a0: 2.3 }, venus: { r: 0.723, P: 224.701, s: 0.095, a0: 0 }, earth: { r: 1, P: 365.256, s: 0.1, a0: 0 }, mars: { r: 1.524, P: 686.98, s: 0.078, a0: 2.5 } };
const NAME: Record<Key, string> = { mercury: "Մերկուրի", venus: "Վեներա", earth: "Երկիր", mars: "Մարս" };
const where = (k: Key, D: number): V3 => { const o = ORB[k], a = Math.PI / 2 + o.a0 - (2 * Math.PI * D) / o.P; return [o.r * Math.cos(a), 0, o.r * Math.sin(a)]; };
const dist = (k: Key, D: number) => { const p = where(k, D), e = where("earth", D); return Math.hypot(p[0] - e[0], p[2] - e[2]); };
// the running mean distance over the first Y years, in million km (the numbers of FACTS.md), sampled every 4 days
const KM = 149.6, STEP = 4, MEAN = (() => { const n = Math.round((200 * 365.25) / STEP), m: Record<string, number[]> = {}; for (const k of ["mercury", "venus", "mars"] as Key[]) { let s = 0; m[k] = Array.from({ length: n }, (_, i) => (s += dist(k, i * STEP)) * KM / (i + 1)); } return m; })();
const meanAt = (k: Key, Y: number) => MEAN[k][Math.min(MEAN[k].length - 1, Math.max(0, Math.floor((Y * 365.25) / STEP)))];

const Stars: React.FC<{ z?: number; n?: number; w?: number }> = ({ z = -5, n = 60, w = 6 }) => <Swarm max={n} shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} pts={Array.from({ length: n }, (_, i) => ({ p: [rnd(`sx${i}`, -w, w), rnd(`sy${i}`, -w, w * 1.1), z - rnd(`sz${i}`, 0, 2)] as V3, r: rnd(`sr${i}`, 0.01, 0.035) }))} />;
// a planet with a face; everything in units of its radius
const Guy: React.FC<{ at: V3; r: number; k: Key | string; look?: [number, number]; smile?: number; hand?: [number, number]; ring?: boolean; lid?: number }> = ({ at, r, k, look = [0, 0], smile = 1, hand, ring, lid = 1 }) => {
  const col = C[k as Key] ?? k, arm = clay(col, { rough: 0.55 });
  return (
    <group position={at} scale={r}>
      {k === "earth" ? <Globe r={1} spin={0.55} /> : <><Ball at={[0, 0, 0]} r={1} mat={clay(col, { rough: 0.6 })} />
        {[[-0.62, 0.5, 0.52, 0.16], [0.55, -0.55, 0.55, 0.2], [0.1, 0.82, 0.42, 0.12], [-0.45, -0.66, 0.5, 0.11]].map(([x, y, z, q], i) => <Ball key={i} at={[x, y, z]} r={[q, q, q * 0.5]} mat={clay(col, { rough: 0.95, env: 0.2 })} shadow={false} />)}</>}
      {[-0.33, 0.33].map((x) => <React.Fragment key={x}><Ball at={[x, 0.2, 0.9]} r={[0.2, 0.24 * lid, 0.13]} mat={clay("#FFFFFF", { rough: 0.3 })} shadow={false} /><Ball at={[x + 0.075 * look[0], 0.2 + 0.09 * look[1], 1.0]} r={[0.1, 0.12 * lid, 0.06]} mat={clay("#2B2530", { rough: 0.2 })} shadow={false} /></React.Fragment>)}
      {smile > 0.3 ? <Tube name="cpsmile" pts={[[-0.24, -0.2, 1.0], [0, -0.33, 1.01], [0.24, -0.2, 1.0]]} r={0.035} mat={clay("#2B2530")} shadow={false} /> : <Tube name="cpflat" pts={[[-0.17, -0.27, 1.0], [0, -0.25, 1.02], [0.17, -0.27, 1.0]]} r={0.035} mat={clay("#2B2530")} shadow={false} />}
      {hand ? [-1, 1].map((q, i) => { const up = hand[i], e: V3 = [q * (1.32 + 0.1 * up), lerp(-0.35, 0.95, up), 0.35]; return <React.Fragment key={q}><Seg a={[q * 0.9, -0.05, 0.3]} b={e} r={0.085} mat={arm} /><Ball at={e} r={0.17} mat={arm} /></React.Fragment>; }) : null}
      {ring ? <mesh rotation={[1.25, 0.25, 0]} material={clay("#F3E3B8", { rough: 0.7 })} castShadow><torusGeometry args={[1.62, 0.16, 8, 60]} /></mesh> : null}
    </group>
  );
};

// ---------------------------------------------------------------- hook and closing
const Hook: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1, 0], h: 2.5, yaw: -0.05, pitch: 0.02 }, { at: 0.01, dur: 9, c: [0, 1, 0], h: 2.3, yaw: 0.06, pitch: 0.02 }]);
  const w = (i: number) => 0.8 + 0.2 * Math.sin(t * 7 + i * 2), ven = ramp(t, T.venus0, 0.3), no = ramp(t, T.wrong, 0.25);
  const look: [number, number] = t < T.venus0 ? [[-1, 0.5], [1, 0.9], [1, -0.7]][Math.floor(Math.max(0, t) / 0.75) % 3] as [number, number] : no > 0.5 ? [1, 0.9] : [-1, 0.5];
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.6} floor={false} bg={SKY} keyDir={[-2.5, 4.5, 6]} light={2.3}>
        <Stars />
        <Guy at={[0, 0.98 + 0.02 * Math.sin(t * 2), 0]} r={0.44} k="earth" look={look} />
        <Guy at={[-0.86, 1.32 + 0.07 * ven * Math.abs(Math.sin((t - T.venus0) * 6)) * (1 - no), 0.05]} r={0.25} k="venus" look={[0.7, -0.3]} hand={[0.1, no > 0.5 ? 0.1 : w(0)]} smile={no > 0.5 ? 0 : 1} />
        <Guy at={[0.8, 1.62, 0]} r={0.15} k="mercury" look={[-0.7, -0.6]} hand={[w(1), 0.1]} />
        <Guy at={[0.88, 0.7, 0.05]} r={0.21} k="mars" look={[-0.8, 0.4]} hand={[t < T.venus0 ? w(2) : 0.1, 0.1]} />
      </Studio>
      <Tag p={[-0.86, 1.82, 0.05]} view={V} on={Math.min(1.1, pop(t, T.school)) * (1 - no)} bg="#7FD08A" size={52}>✓</Tag>
      <Tag p={[-0.86, 1.82, 0.05]} view={V} on={Math.min(1.1, pop(t, T.wrong))} bg="#F3A3A0" size={52}>?</Tag>
      {(["venus", "mercury", "mars"] as Key[]).map((k, i) => <Tag key={k} p={[[-0.86, 1.0, 0.05], [0.8, 1.41, 0], [0.88, 0.42, 0.05]][i] as V3} view={V} on={1} size={34}>{NAME[k]}</Tag>)}
    </>
  );
};
const Closing: Shot = ({ t, T }) => {
  const u = clamp01((t - T.clo.start) / Math.max(0.5, T.stays - T.clo.start)), q = ramp(t, T.stays - 0.1, 0.6, smooth);
  const V = shotAt(t, [{ at: 0, c: [0.1, 1.0, 0], h: 2.6, yaw: 0.05, pitch: 0.04 }, { at: T.clo.start, dur: 7, c: [0.1, 1.0, 0], h: 2.45, yaw: -0.05, pitch: 0.04 }]);
  const vp: V3 = u < 0.35 ? mix3([-2.4, 1.5, 0.6], [-0.95, 1.2, 0.6], smooth(u / 0.35)) : mix3([-0.95, 1.2, 0.6], [-3.2, 2.4, -7], smooth((u - 0.35) / 0.65)); // it comes right up and runs off
  const a = t * 1.5, mp: V3 = [0.72 + 0.5 * Math.cos(a), 1.32 + 0.1 * Math.sin(a), -0.6 + 0.5 * Math.sin(a)]; // Mercury keeps to its small circle round the Sun
  return (
    <Studio view={V} at={[0, 1, 0]} area={2.8} floor={false} bg={SKY} keyDir={[-2.5, 4.5, 6]} light={2.3}>
      <Stars />
      <Sun3 at={[0.72, 1.32, -0.6]} r={0.24} t={t} />
      <Tube name="cporb" pts={Array.from({ length: 49 }, (_, i) => { const w = (i / 48) * 2 * Math.PI; return [0.72 + 0.5 * Math.cos(w), 1.32 + 0.1 * Math.sin(w), -0.6 + 0.5 * Math.sin(w)] as V3; })} r={0.006} mat={clay("#FFFFFF")} shadow={false} />
      <Guy at={[-0.32, 0.78, 0.2]} r={0.4} k="earth" look={u < 0.45 ? [-1, 0.6] : q > 0.4 ? [1, 0.8] : [-0.9, 0.9]} smile={u > 0.5 && q < 0.4 ? 0 : 1} hand={[0.1, 0.2 + 0.7 * q * (0.85 + 0.15 * Math.sin(t * 8))]} />
      <Guy at={vp} r={0.25} k="venus" look={[u < 0.35 ? 1 : -0.6, 0]} hand={[0.2, u > 0.3 ? 0.7 + 0.3 * Math.sin(t * 9) : 0.2]} />
      <Guy at={mp} r={0.115 + 0.03 * q} k="mercury" look={[-0.8, -0.6]} hand={[0.3 + 0.6 * q * (0.8 + 0.2 * Math.sin(t * 9)), 0.1]} />
    </Studio>
  );
};

// ---------------------------------------------------------------- the computed solar system, seen from above
const dayOf = (t: number, T: Tm) => {
  if (t < T.far.start) return lerp(-52, 0, smooth((t - T.ven.start) / (T.forty - T.ven.start))) + 1.2 * Math.max(0, t - T.forty);
  const d0 = 1.2 * (T.far.start - T.forty), d1 = 292;
  if (t < T.mer.start) return lerp(d0, d1, smooth((t - T.far.start - 0.2) / (T.n260 - T.far.start - 0.2)));
  if (t < T.sim.start) return d1 + 44 * (t - T.mer.start);
  const d2 = d1 + 44 * (T.sim.start - T.mer.start);
  return t < T.oft.start ? d2 + 330 * (t - T.sim.start) : d2 + 330 * (T.oft.start - T.sim.start) + 120 * (t - T.oft.start);
};
const Ribbon: React.FC<{ k: Key; D: number; V: View; on: number; text?: string; side?: number }> = ({ k, D, V, on, text, side = 1 }) => {
  if (on <= 0.02) return null;
  const e = where("earth", D), p = where(k, D), a: V3 = [e[0], 0.2, e[2]], b = mix3(a, [p[0], 0.2, p[2]], on);
  return <><Seg a={a} b={b} r={0.017} mat={clay(C[k], { emissive: C[k], glow: 0.35 })} />{text ? <Tag p={mix3(a, b, 0.5)} view={V} dx={side * 170} dy={-4} on={on} bg="#FFFFFF" line={C[k]} size={44}>{text}</Tag> : null}</>;
};
const Solar: Shot = ({ t, T }) => {
  const D = dayOf(t, T), high = ramp(t, T.sim.start - 0.1, 0.9, smooth);
  const V = shotAt(t, [{ at: 0, c: [0, 0, 0.35], h: 2.3, yaw: 0, pitch: 1.0 }, { at: T.ven.start, dur: 3, c: [0, 0, 0.18], h: 2.15, pitch: 1.05 }, { at: T.far.start, dur: 2.5, c: [0, 0, 0], h: 2.3, pitch: 1.1 }, { at: T.sim.start - 0.1, dur: 1.1, c: [0, 0, 1.12], h: 4.3, pitch: 1.05 }]);
  const near = (["mercury", "venus", "mars"] as Key[]).reduce((m, k) => (dist(k, D) < dist(m, D) ? k : m), "mercury" as Key);
  const inVen = t < T.far.start, inFar = !inVen && t < T.mer.start, inMer = t >= T.mer.start && t < T.sim.start, inOft = t >= T.oft.start;
  const Y = 200 * Math.pow(clamp01((t - T.sim.start) / Math.max(0.5, T.a - 0.2 - T.sim.start)), 2.2);
  const bars: [Key, number][] = [["mercury", T.a], ["venus", T.b], ["mars", T.c]], out = inOft ? 1 - ramp(t, T.oft.start, 0.3) : 1;
  const strip: [Key, number, number][] = [["mercury", 46, T.oft.start + 0.7], ["venus", 37, T.o2], ["mars", 17, T.o3]];
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={4} floor={false} bg={SKY} keyDir={[-3, 7, 3]} light={2.2} creases={0.4}>
        <Swarm max={90} shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} pts={Array.from({ length: 90 }, (_, i) => ({ p: [rnd(`qx${i}`, -4, 4), -1.6, rnd(`qz${i}`, -4.5, 6)] as V3, r: rnd(`qr${i}`, 0.012, 0.03) }))} />
        {(Object.keys(ORB) as Key[]).map((k) => (k === "mars" && high < 0.02 ? null : <mesh key={k} rotation={[Math.PI / 2, 0, 0]} material={clay(k === "earth" ? "#8FB9E6" : "#FFFFFF", { rough: 0.8 })}><torusGeometry args={[ORB[k].r, 0.0075 * (1 + 0.6 * high), 8, 120]} /></mesh>))}
        <group rotation={[-Math.PI / 2 + 0.5, 0, 0]}><Sun3 r={0.13} t={t} /></group>
        {(Object.keys(ORB) as Key[]).map((k) => { const p = where(k, D), s = ORB[k].s * (1 + 0.45 * high); return k === "mars" && high < 0.02 ? null : k === "earth" ? <group key={k} position={p} rotation={[0.9, 0, 0]}><Globe r={s} spin={t} /></group> : <Ball key={k} at={p} r={s} mat={clay(C[k], { rough: 0.5 })} />; })}
        {inOft ? <Ribbon k={near} D={D} V={V} on={1} /> : null}
        {t >= T.sim.start && !inOft ? bars.map(([k]) => <Ribbon key={k} k={k} D={D} V={V} on={high} />) : null}
        {inVen ? <Ribbon k="venus" D={D} V={V} on={ramp(t, T.near, 0.5)} /> : null}
        {inFar ? <Ribbon k="venus" D={D} V={V} on={1} /> : null}
        {inMer ? <Ribbon k="mercury" D={D} V={V} on={ramp(t, T.mer.start, 0.4)} /> : null}
      </Studio>
      {inVen || inFar || inMer ? (["earth", inMer ? "mercury" : "venus"] as Key[]).map((k) => <Tag key={k} p={where(k, D)} view={V} dy={k === "earth" ? 78 : -72} on={1} size={34}>{NAME[k]}</Tag>) : null}
      {inVen ? <Tag x={540} y={300} on={Math.min(1.08, pop(t, T.forty))} line={C.venus} size={58}>մոտ 40 մլն կմ</Tag> : null}
      {inFar ? <><Tag x={540} y={236} on={Math.min(1.08, pop(t, T.months)) * (1 - ramp(t, T.n260 - 0.2, 0.2))} size={52}>{`${Math.max(0, Math.min(10, Math.round(D / 29.2)))} ամիս հետո`}</Tag><Tag x={540} y={236} on={Math.min(1.08, pop(t, T.n260))} line={C.venus} size={58}>մոտ 260 մլն կմ</Tag></> : null}
      {inMer ? <Tag x={540} y={236} on={Math.min(1.05, pop(t, T.notfar))} line={C.mercury} size={52}>{`${Math.round((dist("mercury", D) * KM) / 5) * 5} մլն կմ`}</Tag> : null}
      {t >= T.sim.start && !inOft ? <Tag x={540} y={236} on={Math.min(1.05, pop(t, T.y200 - 0.5))} size={54}>{`${Math.round(Y)} տարի`}</Tag> : null}
      {inOft ? <Tag x={540} y={236} on={Math.min(1.05, pop(t, T.oft.start + 0.1))} line={C[near]} size={48}>{`հիմա ամենամոտը՝ ${NAME[near]}`}</Tag> : null}
      {t >= T.sim.start && out > 0.01 ? bars.map(([k, at], i) => { const v = meanAt(k, Math.max(0.2, Y)), w = (v / 253) * 610 * high; return (
        <div key={k} style={{ position: "absolute", left: 120, top: 905 + 106 * i, height: 82, display: "flex", alignItems: "center", opacity: out, fontFamily: FONT, fontWeight: 850, fontSize: 40, color: "#2E2933" }}>
          <div style={{ width: w, height: 82, borderRadius: 16, background: C[k], border: "5px solid #2E2933", boxSizing: "border-box", display: "flex", alignItems: "center", paddingLeft: 20, color: "#FFFFFF", overflow: "hidden", whiteSpace: "nowrap" }}>{NAME[k]}</div>
          <span style={{ marginLeft: 16, whiteSpace: "nowrap", opacity: 0.35 + 0.65 * ramp(t, at, 0.3) }}>{Math.round(v)} մլն կմ</span>
        </div>); }) : null}
      {inOft ? <div style={{ position: "absolute", left: 100, top: 985, width: 880, height: 128, borderRadius: 24, border: "6px solid #2E2933", background: "#FFFFFF", overflow: "hidden", display: "flex", boxSizing: "border-box", fontFamily: FONT, fontWeight: 850, color: "#FFFFFF" }}>
        {strip.map(([k, n, at]) => <div key={k} style={{ width: `${n * smooth((t - at) / 0.6)}%`, background: C[k], display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden", whiteSpace: "nowrap", lineHeight: 1.15 }}><span style={{ fontSize: 34 }}>{NAME[k]}</span><span style={{ fontSize: 46 }}>{n}%</span></div>)}
      </div> : null}
    </>
  );
};

// ---------------------------------------------------------------- everybody's neighbour
const ROW: [string, number, number, boolean?][] = [["venus", -1.62, 0.2], ["earth", -1.02, 0.21], ["mars", -0.5, 0.15], ["#D9A877", 0.2, 0.42], ["#E8CF98", 1.22, 0.32, true], ["#9FD8DE", 2.12, 0.24], ["#5677D9", 2.82, 0.24]];
const All: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [-1.5, 1, 0], h: 2.9, yaw: 0.05, pitch: 0.06 }, { at: T.all.start, dur: 3.4, c: [0.0, 1.0, 0], h: 5.7, yaw: 0, pitch: 0.06 }]);
  const nep = ramp(t, T.nep, 0.4);
  return (
    <>
      <Studio view={V} at={[0.3, 1, 0]} area={5} floor={false} bg={SKY} keyDir={[-3, 5, 6]} light={2.3}>
        <Stars w={7} n={80} />
        <Sun3 at={[-2.9, 1.1, -0.4]} r={0.42} t={t} />
        <Guy at={[-2.12, 1.05 + 0.03 * Math.sin(t * 5), 0.2]} r={0.13} k="mercury" look={[0.9, 0]} hand={[0.2, 0.8 + 0.2 * Math.sin(t * 6)]} />
        {ROW.map(([k, x, r, ring], i) => { const on = ramp(t, T.every - 0.2 + 0.1 * i, 0.3), me = i === ROW.length - 1; return <Guy key={i} at={[x, 1.0 + 0.32 * Math.sin(i * 1.9) + 0.05 * on * Math.abs(Math.sin(t * 5 + i)), 0]} r={r} k={k} ring={ring} look={[lerp(0, -1, on), 0]} hand={me ? [0.2 + 0.7 * nep * (0.8 + 0.2 * Math.sin(t * 9)), 0.1] : undefined} />; })}
      </Studio>
      <Tag p={[-2.12, 1.05, 0.2]} view={V} dy={-92} on={1} size={36}>Մերկուրի</Tag>
      <Tag p={[2.82, 1.0 + 0.32 * Math.sin(6 * 1.9), 0]} view={V} dy={-120} on={Math.min(1.08, pop(t, T.nep))} size={36}>Նեպտուն</Tag>
      <Tag x={540} y={1170} on={ramp(t, T.all.start + 0.6, 0.4)} size={28} line="#B7AFE6">չափերն ու հեռավորությունները պայմանական են</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Hook], [T.ven.start - 0.05, Solar], [T.all.start - 0.05, All], [T.clo.start - 0.05, Closing]], "Ո՞ր մոլորակն է|մեզ ամենամոտը", "Մոտը նա է,|ով հեռու չի գնում", { dip: "#E4E0FA" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: 0.1, name: "pop" }, { t: T.school, name: "ding" }, { t: T.wrong, name: "thud" }, { t: T.near, name: "swish" }, { t: T.forty, name: "pop" }, { t: T.far.start + 0.3, name: "whoosh" }, { t: T.n260, name: "pluck3" }, { t: T.mer.start + 0.1, name: "swish" },
    { t: T.sim.start, name: "whoosh" }, { t: T.a, name: "pluck1" }, { t: T.b, name: "pluck2" }, { t: T.c, name: "pluck3" }, { t: T.o1 - 0.5, name: "pop" }, { t: T.nep, name: "chime" }, { t: T.stays, name: "ding" }];
};
export const CLOSEST_PLANET: StudioDef = { id: "ClosestPlanet3D", short: "closest_planet", page: ["#CFC9F3", "#CFC9F3"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
