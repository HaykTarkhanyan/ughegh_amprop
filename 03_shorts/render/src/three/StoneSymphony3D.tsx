// stone_symphony: why the basalt columns in the Garni gorge look as if somebody had cut them (03_shorts/stone_symphony: PLAN.md, script, FACTS.md).
// Version 2 (1 January 2027): no drawn world. Everything is light on real photographs of the place (parts/rocklight.tsx): a lamp at night, single columns that light up and play a note, lava, cracks.
// Only the skin of lava seen from above is computed (`Crust`), because nobody could photograph it.
// One meaning per colour: orange = hot, white = a crack, yellow = what we look at, blue and pink = the number of sides (6 and 5; 7 is yellow).
import React from "react";
import { Img, random, staticFile } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import { during, pop } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { stop } from "./parts/film";
import { CX, Crust, Light, Rock, cell, corner, onCrust, onPage, picturesOf, usePictures } from "./parts/rocklight";
import type { CrustView, P2, Photo, RockView } from "./parts/rocklight";
import RAW from "../data/stone_symphony.json"; // before the other data: check_cues.py takes the first one for the film's own
import COL from "../data/stone_columns.json";

const WARM = "#FFD43B", SIX = "#3F9BFF", FIVE = "#FF5C93", HOT = "#FF6A1F", INK = "#17161C", ICE = "#EAF3FF";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const go = (t: number, a: number, d: number) => smooth((t - a) / Math.max(0.001, d));
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const mixP = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

const times = (S: Timeline) => ({
  voice: S.beat("hook").words[0].start, ruler: S.at("hook", "քանոնով"), none: S.at("hook", "ոչ"), lava: S.at("hook", "լավան"), cold: S.at("hook", "սառել"), crack: S.at("hook", "ճաքել"), ask: S.at("hook", "Իսկ"), hex: S.at("hook", "վեցանկյուն"),
  shr: S.beat("shrink").start, fill: S.at("shrink", "լցրել"), hard: S.at("shrink", "պնդացել"), but: S.at("shrink", "Բայց"), small: S.at("shrink", "փոքրանում"), stuck: S.at("shrink", "կպած"), free: S.at("shrink", "Ազատ"), cracks: S.at("shrink", "ճաքում"), mud: S.at("shrink", "ինչպես"),
  six: S.beat("six").start, surf: S.at("six", "Մակերեսին"), deep: S.at("six", "խորանալիս"), three: S.at("six", "երեք"), equal: S.at("six", "հավասար"), join: S.at("six", "Միացրու"), hex2: S.at("six", "վեցանկյուն", 1),
  cnt: S.beat("count").start, count: S.at("count", "Հաշվի"), asked: S.beat("count").end, ans: S.beat("answer").start, pic: S.at("answer", "Այս"), twenty: S.at("answer", "20"), sixes: S.at("answer", "6"),
  stp: S.beat("steps").start, by: S.at("steps", "Քայլերով"), cool: S.at("steps", "սառել"), fwd: S.at("steps", "առաջ"), halt: S.at("steps", "կանգնել"), marks: S.at("steps", "Սյուների"), trace: S.at("steps", "հետքերն"),
  riv: S.beat("river").start, azat: S.at("river", "Ազատ"), y127: S.at("river", "128"), m60: S.at("river", "60"), mm: S.at("river", "կես"), stand: S.at("river", "Ձորում"),
  peo: S.beat("people").start, arm: S.at("people", "Հայաստանում"), early: S.at("people", "վաղ"), stones: S.at("people", "քարերն"),
  clo: S.beat("closing").start, up: S.at("closing", "վեր"), find: S.at("closing", "գտիր"), seven: S.at("closing", "7"), show: S.at("closing", "ցույց"), end: stop(S),
});
type T = ReturnType<typeof times>;

// ---------------------------------------------------------------- the photographs
const ph = (name: string, size: P2, o: Partial<Photo> = {}): Photo => ({ dir: "stone_symphony", name, size, ...o });
const ENDS = ph("ends", [2640, 2560], { id: true, line: true }), BANDS = ph("bands", [2080, 2560]), VALLEY = ph("valley", [1920, 2880], { elev: true }), ROAD = ph("road", [1920, 3413]), UP = ph("up", [1920, 2880]);
const [PICS, EXACT] = picturesOf([ENDS, BANDS, VALLEY, ROAD, UP]);
type Col = { id: number; c: P2; z: number; area: number; sides?: number; pts: P2[] };
const COLS = COL.columns as unknown as Col[], OURS = COLS.filter((c) => c.sides), SEVEN = OURS.reduce((a, b) => (Math.hypot(b.c[0] - 1027, b.c[1] - 1238) < Math.hypot(a.c[0] - 1027, a.c[1] - 1238) ? b : a));
const near = (x: number, y: number) => COLS.reduce((a, b) => (Math.hypot(b.c[0] - x, b.c[1] - y) < Math.hypot(a.c[0] - x, a.c[1] - y) ? b : a));
const view = (c: P2, z: number, par: P2 = [0, 0], piv = 0.5): RockView => ({ c, z, par, piv });
const sway = (t: number, k = 1): P2 => [46 * k * Math.sin(t * 0.42), 18 * k * Math.sin(t * 0.31 + 1)];

// ---------------------------------------------------------------- lines and words over the picture
const SVG: React.FC<{ children: React.ReactNode; blend?: React.CSSProperties["mixBlendMode"] }> = ({ children, blend }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, mixBlendMode: blend }}>{children}</svg>;
const path = (p: P2[], close = true) => p.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("") + (close ? "Z" : "");
// an outline that draws itself (k 0..1) with a soft glow
const Draw: React.FC<{ p: P2[]; k: number; color: string; w?: number; close?: boolean; a?: number }> = ({ p, k, color, w = 9, close = true, a = 1 }) => k <= 0.001 || a <= 0.001 ? null : (
  <g opacity={a} fill="none" strokeLinejoin="round" strokeLinecap="round">
    {[[w * 4.2, 0.13], [w * 2.3, 0.22], [w, 1]].map(([s, o]) => <path key={s} d={path(p, close)} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - clamp01(k)} stroke={color} strokeWidth={s} opacity={o} />)}
    <path d={path(p, close)} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - clamp01(k)} stroke="#FFFFFF" strokeWidth={w * 0.34} opacity={0.85} />
  </g>
);
const Chip: React.FC<{ x: number; y: number; on: number; size?: number; bg?: string; ink?: string; children: React.ReactNode }> = ({ x, y, on, size = 54, bg = "#FFFFFF", ink = INK, children }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${Math.min(on, 1.1)})`, opacity: clamp01(on * 2), fontFamily: FONT, fontSize: size, fontWeight: 850, color: ink, background: bg, borderRadius: size * 0.42, padding: `${size * 0.14}px ${size * 0.46}px ${size * 0.2}px`, whiteSpace: "nowrap", lineHeight: 1.15, boxShadow: "0 6px 26px rgba(0,0,0,0.45)" }}>{children}</div>
);
const Txt: React.FC<{ x: number; y: number; on: number; size?: number; color?: string; align?: "left" | "center"; w?: number; children: React.ReactNode }> = ({ x, y, on, size = 40, color = ICE, align = "center", w = 800, children }) => on <= 0.01 ? null : <div style={{ position: "absolute", left: align === "center" ? x - 540 : x, width: align === "center" ? 1080 : undefined, top: y, textAlign: align, opacity: clamp01(on), fontFamily: FONT, fontSize: size, fontWeight: w, color, whiteSpace: "nowrap", textShadow: "0 3px 18px rgba(0,0,0,0.75)" }}>{children}</div>;
const Title: React.FC<{ a: string; b: string; on: number }> = ({ a, b, on }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 0, width: 1080, top: 160, textAlign: "center", opacity: clamp01(on * 1.5), transform: `translateY(${(1 - clamp01(on)) * -18}px)`, fontFamily: FONT, fontWeight: 900, lineHeight: 1.18 }}>
    <div style={{ fontSize: 86, color: "#FFFFFF", textShadow: "0 4px 24px rgba(0,0,0,0.85)" }}>{a}</div>
    <div style={{ marginTop: 20 }}><span style={{ fontSize: 86, color: INK, background: WARM, borderRadius: 20, padding: "0px 28px 8px" }}>{b}</span></div>
  </div>
);
const A: React.FC<{ from: P2; to: P2; k: number; color?: string; w?: number }> = ({ from, to, k, color = ICE, w = 11 }) => {
  if (k <= 0.02) return null;
  const e = mixP(from, to, clamp01(k)), d = Math.atan2(to[1] - from[1], to[0] - from[0]), h = w * 2.6, P = (q: number): P2 => [e[0] - h * Math.cos(d + q), e[1] - h * Math.sin(d + q)];
  return <g stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={path([from, e], false)} /><path d={path([P(0.55), e, P(-0.55)], false)} /></g>;
};

// ---------------------------------------------------------------- 1. the stones play; nobody cut them
const HOOK = (t: number): RockView => view([1290, 1092 + 6 * Math.sin(t * 0.5)], lerp(0.8, 0.9, clamp01(t / 11)), sway(t));
const RUN = [[1235, 975], [960, 860], [1030, 1230], [1500, 850], [1510, 1230], [1760, 900]].map(([x, y]) => near(x, y)), BEATS = [0, 0.14, 0.28, 0.42, 0.56, 0.7];
const TWINKLE = Array.from({ length: 26 }, (_, i) => ({ c: COLS[(i * 7 + 3) % COLS.length], at: 1.25 + 0.11 * i }));
const HEX = COLS.filter((c) => c.sides === 6).reduce((a, b) => (Math.hypot(b.c[0] - 1330, b.c[1] - 1120) < Math.hypot(a.c[0] - 1330, a.c[1] - 1120) ? b : a));
const hookLit = (t: number, off: number) => [...RUN.map((c, i) => [c.id, WARM, off * (t >= BEATS[i] - 0.001 || i === 0 ? 0.30 + 0.75 * Math.exp(-(t - BEATS[i]) * 2.2) : 0)] as const), ...TWINKLE.filter(({ c, at }) => t > at && !RUN.includes(c)).map(({ c, at }) => [c.id, WARM, off * 0.6 * Math.exp(-(t - at) * 1.5)] as const)];
const HookRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const off = 1 - go(t, T.none - 0.1, 0.5), hot = go(t, T.lava - 0.15, 0.45) * (1 - go(t, T.cold, 0.75)), r = 2100 * go(t, T.crack - 0.05, 0.9);
  return <Rock photo={ENDS} view={HOOK(t)} t={t} a={a} amb={0.13} lit={hookLit(t, off)} spot={{ at: [1290 + 380 * Math.sin(t * 0.5), 980], r: 900, k: 0.62 }} hot={hot * 0.94} line={go(t, T.crack - 0.05, 0.2) * (1 - 0.55 * go(t, T.ask, 0.8))} wave={{ at: HEX.c, r, soft: 260 }} />;
};
const HookOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const v = HOOK(t), pts = HEX.pts.map((q) => onPage(v, q, HEX.z)), side = near(1230, 1190), sp = side.pts.map((q) => onPage(v, q, side.z));
  const e = sp.map((p, i) => [p, sp[(i + 1) % sp.length]] as const).sort((a, b) => Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]) - Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]))[0], ang = (Math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0]) * 180) / Math.PI, m = mixP(e[0], e[1], 0.5), on = pop(t, T.ruler - 0.25), fall = go(t, T.none, 0.7);
  return (
    <SVG>
      {on > 0.01 && fall < 1 ? <g transform={`translate(${m[0]},${m[1] + 900 * fall * fall}) rotate(${ang + 70 * fall}) scale(${on})`}><rect x={-250} y={-4} width={500} height={74} rx={10} fill={WARM} opacity={0.94} />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${-238 + i * 19} -4v${i % 5 ? 20 : 34}`} stroke={INK} strokeWidth={4} />)}</g> : null}
      <Draw p={pts} k={go(t, T.hex - 0.15, 0.85)} color={WARM} w={11} />
    </SVG>
  );
};

// ---------------------------------------------------------------- 2. lava in the valley, its skin, the cracks, the mud
const VAL = (t: number, t0: number): RockView => view([960, 1235 + 8 * (t - t0)], lerp(0.60, 0.66, clamp01((t - t0) / 7)), sway(t, 1.2));
const SKIN: CrustView = { c: [0.3, 0.2], z: 190 };
const crustView = (t: number, T: T): CrustView => ({ c: SKIN.c, z: lerp(168, 205, clamp01((t - T.but) / 7)) });
const ShrinkRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const k = go(t, T.but - 0.2, 0.45);
  return (
    <>
      <Rock order={1} photo={VALLEY} view={VAL(t, T.shr)} t={t} a={a} amb={0.30} sat={0.7} rel={1} level={lerp(0.02, 0.985, go(t, T.shr + 0.15, T.hard - T.shr + 0.1))} cool={go(t, T.hard - 0.1, 1.1)} />
      {k > 0 ? <Crust order={2} view={crustView(t, T)} t={t} a={k * a} mess={1.0} grow={0.42 * go(t, T.free - 0.1, 1.9) + 0.58 * go(t, T.cracks - 0.2, 1.3)} open={lerp(0.034, 0.085, go(t, T.cracks - 0.3, 0.8))} heat={1 - 0.35 * go(t, T.mud, 1)} skin={lerp(lerp(0.44, 0.60, go(t, T.but, T.stuck - T.but)), 1, go(t, T.free + 0.3, T.cracks - T.free + 0.6))} from={[0.3, 0.9]} /> : null}
    </>
  );
};
const ShrinkOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const pull = during(t, T.small - 0.1, T.stuck - 0.1, 0.25), stuck = during(t, T.stuck - 0.05, T.cracks - 0.15, 0.25), b = 0.5 + 0.5 * Math.sin(t * 7), m = go(t, T.mud - 0.15, 0.55), edge = lerp(1180, 540, m);
  return (
    <>
      <SVG>{Array.from({ length: 8 }, (_, i) => { const q = (i * Math.PI) / 4 + 0.2, c: P2 = [CX, 720], r = (k: number): P2 => [c[0] + k * Math.cos(q) * 1.05, c[1] + k * Math.sin(q)]; return <React.Fragment key={i}><g opacity={pull}><A from={r(430)} to={r(300 - 40 * b)} k={1} /></g></React.Fragment>; })}</SVG>
      <Chip x={540} y={268} on={pull > 0 ? pull : 0} size={60}>փոքրանում է</Chip>
      <Chip x={540} y={268} on={stuck} size={60} bg={HOT} ink="#FFFFFF">տակը դեռ տաք է</Chip>
      {m > 0.001 ? <div style={{ position: "absolute", inset: 0, clipPath: `polygon(${edge + 46}px 0, 1080px 0, 1080px 1920px, ${edge - 46}px 1920px)` }}><Img src={staticFile("stone_symphony/mud.jpg")} style={{ position: "absolute", left: -260, top: -60, width: 2070, height: 1380, objectFit: "cover", filter: "brightness(0.78) contrast(1.12)" }} /><div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(5,6,9,0.94) 70%)" }} /></div> : null}
      {m > 0.001 ? <SVG><path d={`M${edge + 46} 0L${edge - 46} 1920`} stroke="#FFFFFF" strokeWidth={8} /></SVG> : null}
      <Chip x={285} y={268} on={go(t, T.mud + 0.1, 0.4)} size={54}>լավա</Chip><Chip x={800} y={268} on={go(t, T.mud + 0.1, 0.4)} size={54}>ցեխ</Chip>
    </>
  );
};

// ---------------------------------------------------------------- 3. why six: irregular at the surface, straighter with depth; three cracks, almost equal angles
const J = { i: 1, j: 1 }; // 109, 113 and 138 degrees at the surface, 117, 119 and 125 in the depth // the meeting of three cracks we look at
const messAt = (t: number, T: T) => lerp(1.0, 0.34, go(t, T.deep - 0.1, T.join - T.deep - 0.3));
const sixView = (t: number, T: T): CrustView => { const p = corner(J.i, J.j, true, messAt(t, T)), k = go(t, T.three - 0.9, 1.1), o = go(t, T.join - 0.15, 1.5), v = crustView(T.six, T); return { c: mixP(mixP(v.c, p, k), [0.2, 0.35], o), z: lerp(lerp(v.z, 560, k), 176, o) }; };
const SixRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => <Crust order={3} view={sixView(t, T)} t={t} a={a} mess={messAt(t, T)} grow={1} open={lerp(0.085, 0.045, go(t, T.six, 1.5))} heat={0.62 * (1 - go(t, T.join, 2))} from={[0.3, 0.9]} glow={go(t, T.three - 0.2, 0.5) * 0.95} />;
const SixOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const m = messAt(t, T), v = sixView(t, T), p = corner(J.i, J.j, true, m), arms = [corner(J.i, J.j, false, m), corner(J.i - 1, J.j, false, m), corner(J.i, J.j - 1, false, m)], P = onCrust(v, p), Q = arms.map((a) => onCrust(v, a));
  const th = Q.map((q) => Math.atan2(q[1] - P[1], q[0] - P[0])), ord = [0, 1, 2].sort((a, b) => th[a] - th[b]), gaps = ord.map((a, i) => { const b = ord[(i + 1) % 3], d = (((th[b] - th[a]) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return { mid: th[a] + d / 2, deg: Math.round((d * 180) / Math.PI), from: th[a], d }; });
  const on = during(t, T.three, T.join - 0.05, 0.3), ang = during(t, T.equal - 1.0, T.join - 0.05, 0.3), dep = go(t, T.deep - 0.1, T.join - T.deep - 0.3), bar = during(t, T.surf - 0.1, T.join - 0.05, 0.3), hx = cell(0, 1, m).map((q) => onCrust(v, q)), h = go(t, T.hex2 - 0.55, 0.8);
  const ray = (a: number, r: number): P2 => [P[0] + r * Math.cos(a), P[1] + r * Math.sin(a)];
  return (
    <>
      <SVG>
        <g opacity={bar}><path d="M118 430V1080" stroke="rgba(255,255,255,0.4)" strokeWidth={12} strokeLinecap="round" /><path d={`M118 430V${lerp(430, 1080, dep)}`} stroke={ICE} strokeWidth={12} strokeLinecap="round" /><circle cx={118} cy={lerp(430, 1080, dep)} r={21} fill="#FFFFFF" /></g>
        {Q.map((q, i) => <Draw key={i} p={[P, mixP(P, q, 1)]} close={false} k={go(t, T.three - 0.1 + 0.16 * i, 0.35)} a={on} color={WARM} w={13} />)}
        {gaps.map((g, i) => <path key={i} d={path(Array.from({ length: 20 }, (_, n) => ray(g.from + 0.09 + ((g.d - 0.18) * n) / 19, 104)), false)} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.9 * ang} />)}
        <Draw p={hx} k={h} color={WARM} w={12} a={1 - go(t, T.cnt - 0.15, 0.3)} />
      </SVG>
      {gaps.map((g, i) => { const q = ray(g.mid, 205); return <Txt key={i} x={q[0]} y={q[1] - 34} on={ang} size={56} w={900}>{g.deg}°</Txt>; })}
      <Chip x={540} y={268} on={during(t, T.surf - 0.1, T.deep - 0.15, 0.2)} size={60}>մակերեսին</Chip><Chip x={540} y={268} on={during(t, T.deep, T.equal - 1.1, 0.2)} size={60} bg="#BFE0FF">ավելի խորը</Chip>
      <Chip x={540} y={268} on={ang} size={56} bg={WARM}>գրեթե հավասար</Chip>
    </>
  );
};

// ---------------------------------------------------------------- 4. count this one
const cntView = (t: number, T: T): RockView => { const k = go(t, T.cnt - 0.1, 1.0), o = go(t, T.pic - 0.25, 1.3), a = view([1290, 1092], 0.8), c = mixP(mixP(a.c, [SEVEN.c[0], SEVEN.c[1] + 20], k), [1180, 1120], o); return view(c, lerp(lerp(a.z, 1.95, k), 0.84, o) * (1 + 0.012 * Math.max(0, t - T.cnt) * (1 - o)), sway(t, lerp(0.35, 0.8, o)), lerp(SEVEN.z, 0.5, o)); };
const ORDER = [...OURS].sort((a, b) => Math.hypot(a.c[0] - SEVEN.c[0], a.c[1] - SEVEN.c[1]) - Math.hypot(b.c[0] - SEVEN.c[0], b.c[1] - SEVEN.c[1]));
const TONE: Record<number, string> = { 5: FIVE, 6: SIX, 7: WARM };
const litAt = (i: number, c: Col, T: T) => (c.sides === 6 ? lerp(T.sixes - 0.1, T.stp - 1.0, ORDER.filter((x) => x.sides === 6).indexOf(c) / 13) : T.stp - 0.75);
const CountRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const one = go(t, T.count - 0.3, 0.5) * (1 - go(t, T.pic - 0.2, 0.5)), lit: (readonly [number, string, number])[] = t < T.pic - 0.2 ? [[SEVEN.id, "#FFF2CF", 0.42 * one]] : ORDER.map((c, i) => { const n = go(t, T.twenty - 0.2 + 0.03 * i, 0.2), k = go(t, litAt(i, c, T), 0.25); return [c.id, k > 0.02 ? TONE[c.sides ?? 6] : "#FFFFFF", k > 0.02 ? 0.35 + 0.45 * k : 0.16 * n] as const; });
  return <Rock order={4} photo={ENDS} view={cntView(t, T)} t={t} a={a} amb={lerp(0.2, 0.13, one)} spot={{ at: t < T.pic ? SEVEN.c : [1180, 1120], r: lerp(520, 1000, go(t, T.pic, 0.8)), k: 0.9 }} lit={lit} line={0.12 * (1 - one)} />;
};
const CountOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const v = cntView(t, T), p = SEVEN.pts.map((q) => onPage(v, q, SEVEN.z)), c = onPage(v, SEVEN.c, SEVEN.z), out = 1 - go(t, T.pic - 0.25, 0.3), left = T.ans - T.asked, sec = Math.ceil(T.ans - t), ring = clamp01((t - T.asked) / Math.max(0.1, left)), wait = t > T.asked && t < T.ans;
  const n6 = ORDER.filter((x, i) => x.sides === 6 && t > litAt(i, x, T)).length, rest = t > T.stp - 0.75;
  return (
    <>
      <SVG>
        <Draw p={p} k={go(t, T.count - 0.15, 0.8)} color={WARM} w={12} a={out} />
        {p.map((q, i) => { const r = p[(i + 1) % p.length], m = mixP(q, r, 0.5), d = Math.hypot(m[0] - c[0], m[1] - c[1]), e: P2 = [m[0] + ((m[0] - c[0]) / d) * 50, m[1] + ((m[1] - c[1]) / d) * 50], k = pop(t, T.ans - 0.25 + 0.11 * i) * out; return k > 0.01 ? <g key={i} transform={`translate(${e[0]},${e[1]}) scale(${Math.min(1.1, k)})`}><circle r={34} fill={WARM} /><text y={15} textAnchor="middle" fontFamily={FONT} fontSize={44} fontWeight={900} fill={INK}>{i + 1}</text></g> : null; })}
        {wait ? <g transform={`translate(${c[0]},${c[1]})`}><circle r={74} fill="rgba(10,11,16,0.55)" /><circle r={74} fill="none" stroke={WARM} strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={ring} transform="rotate(-90)" /><text y={25} textAnchor="middle" fontFamily={FONT} fontSize={72} fontWeight={900} fill="#FFFFFF">{sec}</text></g> : null}
        {ORDER.map((x, i) => { const k = go(t, litAt(i, x, T), 0.25), q = onPage(v, x.c, x.z); return t > T.pic && k > 0.01 ? <text key={x.id} x={q[0]} y={q[1] + 17} textAnchor="middle" fontFamily={FONT} fontSize={50} fontWeight={900} fill="#FFFFFF" opacity={k} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>{x.sides}</text> : null; })}
      </SVG>
      <Chip x={540} y={262} on={during(t, T.count - 0.2, T.ans - 0.1, 0.25)} size={66} bg={WARM}>քանի՞ կողմ</Chip>
      <Chip x={540} y={262} on={during(t, T.ans - 0.02, T.pic - 0.1, 0.2)} size={92} bg={WARM}>7</Chip>
      {t > T.pic ? <><Chip x={540} y={262} on={during(t, T.twenty - 0.1, T.sixes - 0.1, 0.2)} size={66}>20 սյուն</Chip><Chip x={rest ? 262 : 540} y={262} on={pop(t, T.sixes - 0.1)} size={56} bg={SIX} ink="#FFFFFF">6 կողմ՝ {n6}</Chip><Chip x={578} y={262} on={pop(t, T.stp - 0.75)} size={56} bg={FIVE} ink="#FFFFFF">5՝ 4</Chip><Chip x={806} y={262} on={pop(t, T.stp - 0.65)} size={56} bg={WARM}>7՝ 3</Chip></> : null}
    </>
  );
};

// ---------------------------------------------------------------- 5. step by step along a real column
const bandView = (t: number, T: T): RockView => view([1150, lerp(1830, 1900, clamp01((t - T.stp) / 10))], lerp(0.86, 0.96, clamp01((t - T.stp) / 10)), sway(t, 0.6));
const FACE: [P2[], P2[]] = [[[868, 1210], [905, 1300], [1050, 1800], [1160, 2210]], [[1185, 1385], [1225, 1478], [1380, 1985], [1492, 2390]]]; // the two edges of one bright side, point by point along the same bands
const along = (p: P2[], u: number): P2 => { const e = FACE[0], L = e.slice(1).map((q, i) => Math.hypot(q[0] - e[i][0], q[1] - e[i][1])), all = L.reduce((a, b) => a + b, 0); let s = clamp01(u) * all; for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) return mixP(p[i], p[i + 1], s / L[i]); s -= L[i]; } return p[p.length - 1]; };
const NS = 9, stepsAt = (T: T) => { const a = T.by + 0.05, b = T.marks - 0.25; return Array.from({ length: NS }, (_, i) => lerp(a, b, i / (NS - 1))); };
const front = (t: number, T: T) => stepsAt(T).reduce((s, x) => s + go(t, x, 0.16), 0) / NS;
const StepsRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => { const f = front(t, T), m = go(t, T.marks - 0.1, 0.8), at = mixP(along(FACE[0], f), along(FACE[1], f), 0.5); return <Rock order={5} photo={BANDS} view={bandView(t, T)} t={t} a={a} amb={lerp(0.17, 0.3, m)} sat={0.5} spot={{ at: m > 0 ? mixP(at, [1200, 1850], m) : at, r: lerp(460, 1100, m), k: lerp(1.0, 1.25, m) }} />; };
const StepsOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const v = bandView(t, T), f = front(t, T), P = (q: P2) => onPage(v, q, 0.5), m = go(t, T.marks - 0.1, 0.6), on = go(t, T.by - 0.4, 0.5) * (1 - m), L = stepsAt(T);
  const quad = (a: number, b: number) => path([along(FACE[0], a), along(FACE[1], a), along(FACE[1], b), along(FACE[0], b)].map(P));
  return (
    <>
      <SVG blend="hard-light"><path d={quad(f, 1)} fill={HOT} opacity={0.62 * on} /></SVG>
      <SVG blend="screen">{L.map((x, i) => <path key={i} d={quad(i / NS, (i + 1) / NS)} fill={HOT} opacity={0.55 * Math.exp(-Math.max(0, t - x) * 3.4) * (t > x ? 1 : 0)} />)}</SVG>
      <SVG>
        {[0, 1].map((s) => { const n = Math.max(2, Math.round(40 * f)); return f > 0.005 ? <Draw key={s} close={false} k={1} a={0.85 * (1 - 0.7 * m)} color={ICE} w={7} p={Array.from({ length: n }, (_, i) => P(along(FACE[s], (f * i) / (n - 1))))} /> : null; })}
        {L.map((x, i) => <Draw key={i} close={false} p={[P(along(FACE[0], (i + 1) / NS)), P(along(FACE[1], (i + 1) / NS))]} k={go(t, x + 0.06, 0.2)} color={m > 0 ? WARM : ICE} w={lerp(6, 7, m)} a={lerp(0.28 + 0.72 * Math.exp(-Math.max(0, t - x) * 1.6), 0.45 + 0.55 * bump(t, T.marks + 0.17 * i, 0.9), m)} />)}
      </SVG>
      <Chip x={540} y={262} on={during(t, T.by - 0.05, T.cool - 0.35, 0.2)} size={66}>քայլերով</Chip>
      <Chip x={540} y={262} on={during(t, T.cool - 0.1, T.fwd - 0.5, 0.2)} size={62} bg="#BFE0FF">սառեց</Chip><Chip x={540} y={262} on={during(t, T.fwd - 0.3, T.halt - 0.15, 0.2)} size={62} bg={HOT} ink="#FFFFFF">ճաքեց</Chip><Chip x={540} y={262} on={during(t, T.halt, T.marks - 0.1, 0.2)} size={62}>կանգնեց</Chip>
      <Chip x={540} y={262} on={go(t, T.marks + 0.3, 0.3) * (1 - go(t, T.riv - 0.2, 0.2))} size={62} bg={WARM}>ամեն գիծ՝ մի քայլ</Chip>
    </>
  );
};

// ---------------------------------------------------------------- 6. the river opens it
const RiverRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const cut = go(t, T.azat - 0.1, T.mm - T.azat), day = go(t, T.mm - 0.4, 1.4), s = go(t, T.stand - 0.25, 0.5), q = clamp01((t - T.stand) / 4);
  return (
    <>
      <Rock order={6} photo={VALLEY} view={VAL(t, T.riv)} t={t} a={a} night={1 - 0.85 * day} amb={lerp(0.34, 0.5, day)} sat={0.9} rel={1} level={lerp(0.985, 0.0, cut)} cool={1} water={go(t, T.azat - 0.2, 0.4)} />
      {s > 0 ? <Rock order={7} photo={ROAD} view={view([960, lerp(2270, 2080, smooth(q))], lerp(0.72, 0.64, smooth(q)), sway(t, 1.3))} t={t} a={s * a} night={0.45} amb={0.5} sat={0.85} spot={{ at: [960, 1500], r: 1100, k: 0.35 * go(t, T.stand + 0.4, 1.5) }} /> : null}
    </>
  );
};
const RiverOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const cut = go(t, T.azat - 0.1, T.mm - T.azat), on = during(t, T.azat - 0.05, T.stand - 0.2, 0.25), y0 = 430, y1 = 1080, y = lerp(y0, y1, cut);
  return (
    <>
      <Chip x={540} y={268} on={during(t, T.riv + 0.1, T.azat - 0.15, 0.25)} size={58}>քարի ներսում</Chip>
      <SVG><g opacity={on}><path d={`M150 ${y0}V${y1}`} stroke="rgba(255,255,255,0.35)" strokeWidth={12} strokeLinecap="round" /><path d={`M150 ${y0}V${y}`} stroke="#57C2FF" strokeWidth={12} strokeLinecap="round" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M130 ${lerp(y0, y1, i / 3)}h40`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />)}</g></SVG>
      <Chip x={285} y={y} on={on} size={64} bg="#57C2FF">{Math.round(60 * cut)} մ</Chip>
      <Chip x={540} y={268} on={during(t, T.mm - 0.25, T.stand - 0.2, 0.25)} size={58}>միջինը՝ 0,5 մմ տարեկան</Chip>
      <Chip x={540} y={268} on={go(t, T.stand + 0.5, 0.35) * (1 - go(t, T.peo - 0.25, 0.2))} size={60} bg={WARM}>լավայի ներսը</Chip>
    </>
  );
};

// ---------------------------------------------------------------- 7. people were here before these stones
const PeopleRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => { const fl = 1 + 0.10 * Math.sin(t * 11) + 0.07 * Math.sin(t * 17.3); const k = go(t, T.stones - 0.75, 1.1); return <Rock order={8} photo={UP} view={view([960, 1560], 0.62, sway(t, 1))} t={t} a={a} amb={0.13 * k} sat={0.5} spot={{ at: [960, 2050], r: 950 * (0.96 + 0.04 * fl), k: 1.0 * fl * k, col: "#FFA050" }} />; };
const STARS = Array.from({ length: 90 }, (_, i) => [random(`ssx${i}`) * 1080, random(`ssy${i}`) * 860, 1.3 + 2.4 * random(`ssr${i}`), random(`ssp${i}`) * 6] as const);
const Folk: React.FC<{ x: number; y: number; s: number; flip?: boolean; spear?: boolean }> = ({ x, y, s, flip, spear }) => <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} fill="#07070A" stroke="#07070A" strokeLinecap="round" strokeLinejoin="round"><circle cx={4} cy={-176} r={21} /><path d="M-26 -150Q2 -166 26 -146L30 -74L16 -66L-22 -66L-30 -80Z" strokeWidth={6} /><path d="M-12 -68L-20 -4M12 -68L20 -4" strokeWidth={19} /><path d="M22 -138L52 -104L74 -118" strokeWidth={14} fill="none" /><path d="M-24 -138L-38 -92" strokeWidth={14} fill="none" />{spear ? <path d="M78 6L70 -232" strokeWidth={6} /> : null}</g>;
const PeopleOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const a = go(t, T.arm - 0.1, 0.9), b = go(t, T.stones - 0.5, 0.7), W = 830, out = 1 - go(t, T.clo - 0.2, 0.2), f = 1 + 0.08 * Math.sin(t * 13), on = go(t, T.peo, 0.4) * out;
  const Bar: React.FC<{ y: number; k: number; part: number; color: string; label: string; n: string; ink: string }> = ({ y, k, part, color, label, n, ink }) => k <= 0.01 ? null : <><Txt x={125} y={y} on={k * 2 * out} size={44} align="left" w={850}>{label}</Txt><div style={{ position: "absolute", left: 125, top: y + 62, height: 92, width: W * part * k, background: color, borderRadius: 18, opacity: out, display: "flex", alignItems: "center", justifyContent: "flex-end", overflow: "visible" }}><span style={{ fontFamily: FONT, fontSize: 46, fontWeight: 900, color: ink, paddingRight: 24, whiteSpace: "nowrap", opacity: clamp01(k * 9 - 8) }}>{n}</span></div></>;
  return (
    <>
      <SVG><g opacity={on * (1 - go(t, T.stones - 0.75, 1.1))}>{STARS.map(([x, y, r, p], i) => <circle key={i} cx={x} cy={y} r={r} fill="#DCE8FF" opacity={0.55 + 0.35 * Math.sin(t * 2 + p)} />)}<path d="M0 930Q180 820 330 900T640 850T900 905T1080 840V1200H0Z" fill="#151C2B" /></g><g opacity={on}><path d="M0 1112Q240 1086 540 1100T1080 1094V1920H0Z" fill="#040406" /><defs><radialGradient id="ssfire"><stop offset="0" stopColor="#FF9A3F" stopOpacity={0.85} /><stop offset="0.45" stopColor="#FF6A1F" stopOpacity={0.34} /><stop offset="1" stopColor="#FF6A1F" stopOpacity={0} /></radialGradient></defs><ellipse cx={540} cy={1010} rx={470 * (0.97 + 0.03 * f)} ry={330 * (0.97 + 0.03 * f)} fill="url(#ssfire)" opacity={1 - 0.6 * go(t, T.stones - 0.75, 1.1)} /><path d="M0 1112Q240 1086 540 1100T1080 1094V1920H0Z" fill="#040406" /><ellipse cx={540} cy={1112} rx={330} ry={26} fill="#FF7A1F" opacity={0.26 * f} /><ellipse cx={540} cy={1116} rx={130} ry={16} fill="#FF9A3F" opacity={0.5} />{[[0, 1, "#FF5A12"], [0, 0.68, "#FFA21F"], [0, 0.36, "#FFE88A"]].map(([x, k, c], i) => <path key={i} d={`M${540 - 46 * +k} 1116Q${540 - 52 * +k} ${1066 - 20 * f * +k} ${540 + +x + 7 * Math.sin(t * 9 + i)} ${1116 - 152 * +k * f}Q${540 + 58 * +k} ${1062 - 14 * f * +k} ${540 + 46 * +k} 1116Z`} fill={String(c)} />)}<path d="M478 1122L606 1106M474 1106L602 1124" stroke="#1A0D07" strokeWidth={15} strokeLinecap="round" /><Folk x={356} y={1130} s={1.12} spear /><Folk x={742} y={1130} s={1.0} flip /><Folk x={846} y={1136} s={0.76} flip /></g></SVG>
      <Bar y={286} k={a} part={1} color={WARM} ink={INK} label="մարդիկ Հայաստանում" n="ավելի քան 300 000 տարի" />
      <Bar y={500} k={b} part={128 / 330} color="#DDE6F2" ink={INK} label="այս քարերը" n="128 000" />
    </>
  );
};

// ---------------------------------------------------------------- 8. look up and find it
const closeView = (t: number, T: T): RockView => view(mixP([1290, 1092], [SEVEN.c[0] + 60, SEVEN.c[1] - 10], go(t, T.find, 1.6)), lerp(0.8, 1.15, go(t, T.find, 1.8)), sway(t, 0.9));
const CloseRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const k = go(t, T.find - 0.35, 0.5), s = go(t, T.seven - 0.1, 0.3);
  return (
    <>
      <Rock order={9} photo={UP} view={view([960, lerp(1690, 1190, go(t, T.clo, T.find - T.clo + 0.3))], lerp(0.64, 0.7, clamp01((t - T.clo) / 4)), sway(t, 1.3))} t={t} a={a} night={0.75} amb={0.36} sat={0.8} spot={{ at: [960, lerp(2300, 700, go(t, T.up - 0.4, 1.4))], r: 800, k: 0.5 }} />
      {k > 0 ? <Rock order={10} photo={ENDS} view={closeView(t, T)} t={t} a={k * a} amb={0.15} spot={{ at: SEVEN.c, r: 760, k: 0.8 }} lit={[[SEVEN.id, WARM, 0.85 * s], ...OURS.filter((c) => c.sides === 7 && c !== SEVEN).map((c) => [c.id, WARM, 0.5 * go(t, T.show, 0.4)] as const)]} /> : null}
    </>
  );
};
const CloseOver: React.FC<{ t: number; T: T }> = ({ t, T }) => { const v = closeView(t, T); return <><SVG><Draw p={SEVEN.pts.map((q) => onPage(v, q, SEVEN.z))} k={go(t, T.seven - 0.15, 0.7)} color={WARM} w={11} /></SVG><Title a="Գտիր 7 կողմանի" b="սյունը" on={go(t, T.seven, 0.4) * (1 - go(t, T.end - 0.05, 0.25))} /></>; };

// ---------------------------------------------------------------- the film: each part lies over the one before and comes in softly
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), ready = usePictures(PICS, EXACT), F = 0.35;
  const parts: [number, React.FC<{ t: number; T: T; a: number }>, React.FC<{ t: number; T: T }>][] = [[-1, HookRock, HookOver], [T.shr, ShrinkRock, ShrinkOver], [T.six, SixRock, SixOver], [T.cnt, CountRock, CountOver], [T.stp, StepsRock, StepsOver], [T.riv, RiverRock, RiverOver], [T.peo, PeopleRock, PeopleOver], [T.clo, CloseRock, CloseOver]];
  const back = go(t, T.end + 0.2, 0.45), n = parts.filter(([a]) => t >= a - F / 2).length - 1, k = n === 0 ? 1 : clamp01((t - (parts[n][0] - F / 2)) / F);
  if (!ready) return null;
  const Now = parts[n][1], Over = parts[n][2], Was = k < 1 ? parts[n - 1][1] : null;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#050609" }}>
      <Light>{Was ? <Was key={`r${n - 1}`} t={t} T={T} a={1} /> : null}<Now key={`r${n}`} t={t} T={T} a={k} />{back > 0 ? <HookFirst a={back} /> : null}</Light>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(4,5,8,0.62) 0, rgba(4,5,8,0.25) 330px, rgba(4,5,8,0) 520px)" }} />
      {back < 1 ? <div style={{ position: "absolute", inset: 0, opacity: k * (1 - back) }}><Over t={t} T={T} /></div> : null}
      <Title a="Ո՞վ է տաշել" b="այս քարերը" on={t < T.shr ? 1 - go(t, T.crack - 0.2, 0.3) : back} />
    </div>
  );
};
const HookFirst: React.FC<{ a: number }> = ({ a }) => <Rock order={20} photo={ENDS} view={HOOK(0)} t={0} a={a} amb={0.13} lit={hookLit(0, 1)} spot={{ at: [1290, 980], r: 900, k: 0.62 }} />;

const cues = (S: Timeline): Cue[] => {
  const T = times(S), st = (i: number) => `stone${i}` as Cue["name"];
  return [{ t: 0, name: "stones" }, { t: T.ruler - 0.2, name: "click" }, { t: T.none + 0.1, name: "swish" }, { t: T.lava - 0.35, name: "whoosh", gain: 0.16 }, { t: T.crack, name: "crunch", gain: 0.34 }, { t: T.hex + 0.1, name: st(5) },
    { t: T.shr + 0.1, name: "whoosh", gain: 0.14 }, { t: T.cracks - 0.1, name: "crunch", gain: 0.34 }, { t: T.mud - 0.1, name: "swish" }, ...[0, 1, 2].map((i): Cue => ({ t: T.three - 0.05 + 0.16 * i, name: st(2 + i) })), { t: T.hex2, name: st(6) },
    ...Array.from({ length: 7 }, (_, i): Cue => ({ t: T.ans - 0.2 + 0.11 * i, name: st(1 + i), gain: 0.2 })), { t: T.sixes, name: st(4) }, { t: T.stp - 0.7, name: st(7) },
    ...stepsAt(T).map((x, i): Cue => ({ t: x, name: st(1 + (i % 8)), gain: 0.15 })), { t: T.azat, name: "whoosh", gain: 0.14 }, { t: T.stand - 0.2, name: "swish" }, { t: T.arm, name: st(3) }, { t: T.stones - 0.3, name: st(1) },
    { t: T.seven - 0.05, name: st(8) }, { t: T.end - 0.1, name: "stone_end" }];
};
export const STONE_SYMPHONY: StudioDef = { id: "StoneSymphony3D", short: "stone_symphony", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"], card: "over" };
export { Draw, ENDS, SEVEN, SVG, near }; // for StoneCover.tsx
