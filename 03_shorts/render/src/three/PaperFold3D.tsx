// paper_fold: doubling looks small at first (03_shorts/paper_fold: script, FACTS.md). 3D studio (DECISIONS #77).
// To scale: the folded sheet (A4, 0.1 mm a layer) and its thickness, the stack beside Ararat, the stack on its way to the Moon (distance only; the balls are drawn too big). Under 1.5 mm a thickness is
// drawn as 1.5 mm, or one would see nothing.
// Colours: white and pale yellow = paper, orange = thickness, blue = what it is measured against.
import React from "react";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/paper_fold.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, INKY, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, shotAt } from "./studio";
import type { Arm, ToyLook, View } from "./studio";
import { rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Globe } from "./parts/globe";
import { Ararat } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  f1: S.at("hook", "կիսով"), f2: S.at("hook", "Հետո"), f3: S.at("hook", "ու", 1), ask: S.at("hook", "Քանի՞"),
  sev: S.beat("seven"), n67: S.at("seven", "6"), dbl: S.at("seven", "կրկնապատկվում"), n7: S.at("seven", "7-րդից"), n128: S.at("seven", "128"),
  ben: S.beat("bend"), all: S.at("bend", "գրեթե"),
  rec: S.beat("record"), said: S.at("record", "7"), y2002: S.at("record", "2002"), n12: S.at("record", "12", 0), m1200: S.at("record", "1200"),
  wha: S.beat("what_if"), n26: S.at("what_if", "26"), ara: S.at("what_if", "Արարատից"),
  moo: S.beat("moon"), n42: S.at("moon", "42"), luna: S.at("moon", "Լուսնից"),
  clo: S.beat("closing"), sud: S.at("closing", "Հետո"),
  hookEnd: S.beat("seven").start, last: S.beat("closing").start, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true };
const K = 4.4, W0 = 0.297 * K, D0 = 0.21 * K, TH = (n: number) => Math.max(0.0015, 0.0001 * 2 ** n) * K;

// a sheet folded `f` times (a fraction is a fold on its way), always across the longer side, lying on y 0
const Sheet: React.FC<{ f: number; at?: V3; c?: string }> = ({ f, at = [0, 0, 0], c = "#FFFFFF" }) => {
  const n = Math.floor(f + 1e-6), p = smooth(f - n), x = n % 2 === 0, w = W0 / 2 ** Math.ceil(n / 2), d = D0 / 2 ** Math.floor(n / 2), h = TH(n), a = Math.PI * p, L = x ? w : d, m = clay(c, { rough: 0.9 }), m2 = clay("#FFF3CF", { rough: 0.9 });
  const lines = n >= 2 ? Math.min(9, 2 ** (n - 1)) : 0;
  const half = (k: number, mat: typeof m) => <><RBox at={x ? [k * L * 0.25, h / 2, 0] : [0, h / 2, k * L * 0.25]} size={x ? [L / 2, h, d] : [w, h, L / 2]} r={Math.min(0.004, h / 3)} mat={mat} />{Array.from({ length: lines }, (_, i) => { const y = (h * (i + 0.5)) / lines; return x ? <Seg key={i} a={[k * L * 0.25 - L * 0.245, y, d / 2 + 0.0012]} b={[k * L * 0.25 + L * 0.245, y, d / 2 + 0.0012]} r={0.0012} mat={clay("#B9B2A6")} shadow={false} /> : <Seg key={i} a={[-w / 2 + 0.004, y, k * L * 0.25 + (k * L) / 4 + k * 0.0012]} b={[w / 2 - 0.004, y, k * L * 0.25 + (k * L) / 4 + k * 0.0012]} r={0.0012} mat={clay("#B9B2A6")} shadow={false} />; })}</>;
  return <group position={[at[0] + (x ? (L / 4) * p : 0), at[1], at[2] + (x ? 0 : (L / 4) * p)]}>{half(-1, m)}<group position={[0, h, 0]} rotation={x ? [0, 0, a] : [-a, 0, 0]}><group position={[0, -h, 0]}>{half(1, p > 0.02 ? m2 : m)}</group></group></group>;
};
const Desk: React.FC<{ V: View; children: React.ReactNode }> = ({ V, children }) => <Studio view={V} at={[0, 0.5, 0]} area={2.6} floor={false} bg="#E3EDF7" keyDir={[-2.6, 5, 3.6]} light={2.3} ambient={0.85}><RBox at={[0, -0.09, 0.9]} size={[8, 0.18, 4.4]} r={0.02} mat={clay("#7FA7C9", { rough: 0.8 })} /><RBox at={[0, 1.8, -2]} size={[9, 6, 0.1]} r={0.01} mat={clay("#D2E1F0", { rough: 0.95 })} />{children}</Studio>;
const Fold: Shot = ({ t, T }) => {
  const sev = t >= T.sev.start - 0.05 && t < T.ben.start, clo = t >= T.clo.start - 0.5, go = (at: number) => smooth((t - at) / 0.75);
  const f = sev ? (t < T.dbl ? 3 + go(T.sev.start) : lerp(4, 7, clamp01((t - T.dbl) / Math.max(0.8, T.n7 - T.dbl + 0.3)))) : clo ? 7 : go(T.f1) + go(T.f2) + go(T.f3), stuck = sev && t > T.n128 ? 1 : 0, sh = stuck * 0.006 * Math.sin(t * 45);
  const V = clo ? shotAt(t, [{ at: 0, c: [0, 0.78, 0], h: 2.3, yaw: 0.1, pitch: 0.12 }, { at: T.clo.start, dur: 6, c: [0, 0.8, 0], h: 2.15, yaw: -0.04, pitch: 0.12 }]) : sev ? shotAt(t, [{ at: 0, c: [0, 0.12, 0.1], h: 1.5, yaw: 0.16, pitch: 0.62 }, { at: T.sev.start, dur: 7, c: [0, 0.05, 0.14], h: 0.92, yaw: -0.1, pitch: 0.6 }]) : shotAt(t, [{ at: 0, c: [0, 0.55, 0], h: 2.3, yaw: 0.1, pitch: 0.42 }, { at: 0.01, dur: 8, c: [0, 0.5, 0], h: 2.05, yaw: -0.04, pitch: 0.42 }]);
  const arms: [Arm, Arm] = clo ? [{ to: [-0.1, 1.08, 0.4] as V3, pole: [-1, -0.6, 0] as V3 }, { to: [0.1, 1.08, 0.4] as V3, pole: [1, -0.6, 0] as V3 }] : [{ to: [-0.24 + 0.05 * Math.sin(t * 3), 0.88, 0.4] as V3, pole: [-1, -0.2, 0] as V3 }, { to: [0.24 - 0.05 * Math.sin(t * 3), 0.88, 0.4] as V3, pole: [1, -0.2, 0] as V3 }];
  const u = clo ? clamp01((t - T.clo.start) / Math.max(1, T.end - T.clo.start - 0.7)) : 0, X = (i: number) => 150 + (780 * i) / 42, N = Math.round(42 * u);
  return (
    <>
      <Desk V={V}>
        <Toy at={[sh, -0.82, sev ? -0.72 : -0.62]} scale={1.05} look={HERO} pose={{ lean: 0.16, arms, head: { pitch: 0.22 }, face: { eyes: 1, brow: stuck ? -0.6 : 0.4, smile: stuck ? -0.3 : 0.5, sweat: stuck ? t : undefined, look: [0, -0.6] } }} />
        <Sheet f={f} at={clo ? [-0.02, 0.28, -0.18] : [sh, 0.001, 0.16]} />
        {clo ? <><RBox at={[0.98, 1.22, -1.92]} size={[0.92, 1.1, 0.07]} r={0.03} mat={clay("#FFFFFF", { rough: 0.6 })} /><RBox at={[0.98, 1.22, -1.88]} size={[0.8, 0.98, 0.03]} r={0.01} mat={clay("#26356B")} /><Ball at={[1.08, 1.4, -1.86]} r={[0.15, 0.15, 0.02]} mat={clay("#FFF3C9", { emissive: "#FFEFB0", glow: 0.7 })} shadow={false} /></> : null}
      </Desk>
      {!sev && !clo ? <Tag x={860} y={560} on={f > 0.3 ? 1 : 0} bg="#FFD43B" size={74}>{Math.max(1, Math.round(f))}</Tag> : null}
      {sev ? <><Tag x={540} y={236} on={1} bg={stuck ? "#F3A3A0" : "#FFFFFF"} size={56}>{`${Math.round(f)} ծալք, ${2 ** Math.round(f)} շերտ`}</Tag><Tag x={540} y={360} on={Math.min(1.06, pop(t, T.n128 + 0.5))} bg="#FFE1C2" size={48}>≈ 13 մմ</Tag></> : null}
      {clo ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, fontFamily: FONT, fontWeight: 850 }}><path d={`M150 1215H930`} stroke="#2E2933" strokeWidth={6} /><path d={Array.from({ length: N + 1 }, (_, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${(1210 - 560 * 2 ** (i - 42)).toFixed(1)}`).join("")} stroke="#F2782A" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /><circle cx={X(N)} cy={1210 - 560 * 2 ** (N - 42)} r={15} fill="#F2782A" stroke="#2E2933" strokeWidth={5} /></svg> : null}
    </>
  );
};

// ---------------------------------------------------------------- the fold from the side: outer layers go a long way round
const Bend: Shot = ({ t, T }) => {
  const n = 13, k = ramp(t, T.all - 0.3, 0.9), V = shotAt(t, [{ at: 0, c: [0.12, 0.9, 0], h: 1.75, yaw: 0.22, pitch: 0.06 }, { at: T.ben.start, dur: 6, c: [0.12, 0.9, 0], h: 1.55, yaw: -0.06, pitch: 0.06 }]);
  return (
    <Studio view={V} at={[0, 0.9, 0]} area={2.2} floor={false} bg="#F3E7D6" keyDir={[-2.2, 4, 4.4]} light={2.3}><RBox at={[0, 1, -0.8]} size={[8, 8, 0.1]} r={0.01} mat={clay("#E8D6BD", { rough: 0.95 })} />
      {Array.from({ length: n }, (_, i) => { const r = 0.045 + i * 0.044, arc: V3[] = [[0.42, 0.9 + r, 0], [0.02, 0.9 + r, 0], ...Array.from({ length: 13 }, (_, j) => { const a = Math.PI / 2 + (Math.PI * j) / 12; return [r * Math.cos(a) * 1.0, 0.9 + r * Math.sin(a), 0] as V3; }), [0.02, 0.9 - r, 0], [0.42, 0.9 - r, 0]]; const hot = k * (i / (n - 1)), c = hot > 0.55 ? "#F2782A" : hot > 0.25 ? "#F7B27A" : i % 2 ? "#FFFFFF" : "#F4ECDD"; return <Tube key={i} name={`pfb${i}`} pts={arc} r={0.0195} mat={clay(c, { rough: 0.9 })} />; })}
      {k > 0.1 ? <Arrow3 a={[-0.72, 1.42, 0.1]} d={[0.24, -0.2, 0]} color="#D7263D" k={k} r={0.022} /> : null}
    </Studio>
  );
};
const Record: Shot = ({ t, T }) => {
  const f = 12 * smooth((t - T.y2002) / Math.max(1.5, T.n12 - T.y2002 + 0.2)), n = Math.min(12, Math.floor(f + 1e-6)), p = smooth(f - n), L = 34 / 2 ** Math.min(n, 6.6), h = Math.max(0.012, 0.0001 * 2 ** n), V = shotAt(t, [{ at: 0, c: [0.05, 0.95, -0.6], h: 2.9, yaw: 0.12, pitch: 0.16 }, { at: T.y2002, dur: 5, c: [0.1, 0.7, -0.2], h: 2.2, yaw: 0.05, pitch: 0.17 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.8, -1]} area={5} floor={false} bg="#F0E9DB" keyDir={[-2.6, 6, 4.4]} light={2.3} fog={[7, 34]} fogColor="#F0E9DB">
        <RBox at={[0, -0.05, -16]} size={[3.6, 0.1, 42]} r={0.01} mat={clay("#C7B79C", { rough: 0.6 })} />{[-1, 1].map((q) => <React.Fragment key={q}><RBox at={[q * 1.85, 1.6, -16]} size={[0.1, 3.4, 42]} r={0.01} mat={clay("#E4D9C4", { rough: 0.95 })} />{Array.from({ length: 9 }, (_, i) => <RBox key={i} at={[q * 1.79, 1.0, -1.5 - i * 3.4]} size={[0.05, 2.0, 1.0]} r={0.02} mat={clay("#7C9FB8", { rough: 0.8 })} />)}</React.Fragment>)}
        <RBox at={[0.32, h / 2, 0.35 - L / 2]} size={[0.34, h, L]} r={Math.min(0.02, h / 3)} mat={clay("#FFFFFF", { rough: 0.95 })} />{n < 12 && t > T.y2002 ? <RBox at={[0.32, h + 0.02 + 0.42 * Math.sin(Math.PI * p) * Math.min(1, L), 0.35 - lerp(0.75, 0.25, p) * L]} size={[0.34, h, L / 2]} r={0.004} rot={[-0.5 * Math.sin(Math.PI * p) * Math.min(1, 1 / L), 0, 0]} mat={clay("#FFF3CF", { rough: 0.95 })} /> : null}
        {n > 7 ? Array.from({ length: Math.min(14, n * 2 - 8) }, (_, i) => <Seg key={i} a={[0.155, (h * (i + 0.5)) / Math.min(14, n * 2 - 8), 0.354]} b={[0.485, (h * (i + 0.5)) / Math.min(14, n * 2 - 8), 0.354]} r={0.0022} mat={clay("#C9C0B0")} shadow={false} />) : null}
        <mesh position={[0.32, 0.12, 0.86]} rotation={[0, 0, Math.PI / 2]} material={clay("#FFFFFF", { rough: 0.95 })} castShadow><cylinderGeometry args={[0.12, 0.12, 0.3, 36]} /></mesh><mesh position={[0.32, 0.12, 0.86]} rotation={[0, 0, Math.PI / 2]} material={clay("#B08D62")}><cylinderGeometry args={[0.045, 0.045, 0.304, 24]} /></mesh>
        <Toy at={[-0.32, 0, 0.05]} yaw={0.5} scale={0.95} look={{ top: "#E4738F", legs: "#44507A", hair: "#6B3A2E", style: "bob", logo: false }} pose={{ lean: 0.22 * (n < 12 ? 1 : 0.2), hip: -0.05, arms: n < 12 ? [{ to: [-0.02, 0.86, 0.42], pole: [-1, -0.4, 0] }, { to: [0.2, 0.86, 0.42], pole: [1, -0.4, 0] }] : [{ to: [-0.34, 1.66, 0.12], pole: [-1, -0.2, 0] }, { to: [0.34, 1.66, 0.12], pole: [1, -0.2, 0] }], face: { eyes: 1, smile: n < 12 ? 0.3 : 1, look: [0.4, -0.5 * (n < 12 ? 1 : 0)] } }} />
      </Studio>
      <Tag x={540} y={236} on={t < T.y2002 - 0.2 ? Math.min(1.06, pop(t, T.said)) : 1} bg={n >= 12 ? "#FFD43B" : "#FFFFFF"} size={60}>{t < T.y2002 - 0.2 ? "8-ից ավելի՞" : `${n} ծալք`}</Tag><Tag x={540} y={356} on={Math.min(1.06, pop(t, T.m1200))} size={42}>1200 մետր թուղթ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- Ararat, the Moon
const km = (n: number) => 1e-7 * 2 ** n, name = (k: number) => (k < 0.001 ? `${Math.round(k * 1e6)} մմ` : k < 1 ? `${Math.round(k * 1000)} մ` : k < 100 ? `${k.toFixed(1).replace(".", ",")} կմ` : k < 1000 ? `${Math.round(k)} կմ` : `${Math.round(k / 1000)} 000 կմ`);
const Pile: React.FC<{ h: number; x?: number; w?: number; y?: number }> = ({ h, x = 0, w = 0.17, y = 0 }) => h < 0.002 ? null : <><RBox at={[x, y + h / 2, 0.2]} size={[w, h, w]} r={Math.min(0.012, h / 3)} mat={clay("#FFFDF6", { rough: 0.9 })} />{Array.from({ length: Math.min(40, Math.ceil(h / 0.055)) }, (_, i) => <RBox key={i} at={[x, y + (i + 0.5) * 0.055, 0.2]} size={[w + 0.004, 0.005, w + 0.004]} r={0.001} mat={clay("#F2A25A")} shadow={false} />)}</>;
const Peak: Shot = ({ t, T }) => {
  const S = 1.72 / 5.137, n = lerp(7, 26, clamp01((t - T.wha.start - 0.3) / Math.max(1.2, T.ara + 0.4 - T.wha.start - 0.3))), h = km(n) * S, V = shotAt(t, [{ at: 0, c: [0, 1.15, 0], h: 2.7, yaw: 0.06, pitch: 0.03 }, { at: T.wha.start, dur: 7, c: [0, 1.2, 0], h: 2.85, yaw: -0.03, pitch: 0.03 }]);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3.4} floor={false} bg="#CFE6F6" keyDir={[-3.4, 6, 5]} light={2.4}><Ararat at={[0.2, 0, -0.1]} s={1.72 / 25} /><RBox at={[0, -0.56, 1]} size={[14, 1.1, 5]} r={0.02} mat={clay("#B9C77E", { rough: 1 })} /><Pile h={h} x={-0.62} />
        {Array.from({ length: 13 }, (_, i) => <Seg key={i} a={[-1.3 + i * 0.2, 1.72, 0.3]} b={[-1.2 + i * 0.2, 1.72, 0.3]} r={0.007} mat={clay("#3E63B5")} shadow={false} />)}</Studio>
      <Tag x={540} y={236} on={1} bg={n > 25.9 ? "#FFD43B" : "#FFFFFF"} size={56}>{`${Math.floor(n + 0.02)} ծալք՝ ${name(km(Math.floor(n + 0.02)))}`}</Tag><Tag p={[0.9, 1.72, 0.3]} view={V} dy={-48} on={1} bg="#DCE6FB" size={38}>5137 մ</Tag>
    </>
  );
};
const ToMoon: Shot = ({ t, T }) => {
  const n = lerp(30, 42, clamp01((t - T.moo.start - 0.2) / Math.max(1, T.luna + 0.2 - T.moo.start - 0.2))), S = 1.75 / 384400, h = km(n) * S, V = shotAt(t, [{ at: 0, c: [0.05, 0.75, 0], h: 2.4, yaw: 0.06, pitch: 0.03 }, { at: T.moo.start, dur: 5, c: [0.05, 1.05, 0], h: 2.75, yaw: -0.03, pitch: 0.03 }]);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3.2} floor={false} bg="#1A2350" keyDir={[-3.4, 4, 5]} light={2.3} creases={0.4}><Swarm max={80} shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} pts={Array.from({ length: 80 }, (_, i) => ({ p: [rnd(`mx${i}`, -4, 4), rnd(`my${i}`, -3, 5), -3] as V3, r: rnd(`mr${i}`, 0.008, 0.024) }))} />
        <Globe at={[0, -0.92, 0]} r={1.02} spin={0.6 + t * 0.03} /><Pile h={h} x={0} y={0.1} w={0.1} />
        <Ball at={[0.42, 1.85, 0.2]} r={0.27} mat={clay("#D9D6CF", { rough: 1 })} />{[[0.34, 1.95, 0.42, 0.06], [0.5, 1.8, 0.44, 0.045], [0.42, 1.7, 0.42, 0.035], [0.55, 1.98, 0.39, 0.04]].map(([x, y, z, r], i) => <Ball key={i} at={[x, y, z]} r={[r, r, 0.02]} mat={clay("#BDB9B0", { rough: 1 })} shadow={false} />)}
        {Array.from({ length: 9 }, (_, i) => <Seg key={i} a={[-0.5 + i * 0.12, 1.85, 0.3]} b={[-0.44 + i * 0.12, 1.85, 0.3]} r={0.006} mat={clay("#9FC0FF", { emissive: "#9FC0FF", glow: 0.5 })} shadow={false} />)}</Studio>
      <Tag x={540} y={236} on={1} bg={n > 41.9 ? "#FFD43B" : "#FFFFFF"} size={56}>{`${Math.floor(n + 0.02)} ծալք՝ ${name(km(Math.floor(n + 0.02)))}`}</Tag><Tag p={[-0.5, 1.85, 0.3]} view={V} dx={-60} dy={-52} on={1} bg="#DCE6FB" size={36}>միջինը 384 400 կմ</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Fold], [T.ben.start - 0.05, Bend], [T.rec.start - 0.05, Record], [T.wha.start - 0.05, Peak], [T.moo.start - 0.05, ToMoon], [T.clo.start - 0.05, Fold]], "Քանի՞ անգամ կծալվի|մի թերթ թուղթը", "Սկզբում՝ թուղթ,|հետո՝ Լուսին", { dip: "#EEF4FA", size: 80 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.f1 + 0.2, name: "swish" }, { t: T.f2 + 0.2, name: "swish" }, { t: T.ask, name: "pop" }, { t: T.dbl, name: "pluck1" }, { t: T.n7, name: "pluck2" }, { t: T.n128, name: "thud" }, { t: T.all, name: "swish" }, { t: T.said, name: "pop" }, { t: T.n12, name: "chime" }, { t: T.n26, name: "whoosh" }, { t: T.ara, name: "ding" }, { t: T.n42, name: "whoosh" }, { t: T.luna, name: "chime" }, { t: T.sud, name: "swish" }];
};
export const PAPER_FOLD: StudioDef = { id: "PaperFold3D", short: "paper_fold", page: ["#E3EDF7", "#7FA7C9"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
