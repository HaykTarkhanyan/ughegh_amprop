// stone_symphony: the story of a monument, the basalt columns in the Garni gorge (03_shorts/stone_symphony: PLAN.md, script, FACTS.md): where it is, how it came about, what people did to it.
// Since version 2 (1 January 2027) no drawn world; version 3 tells it as a story of the place, like amberd_road. Everything is light on real photographs of the place (parts/rocklight.tsx): a lamp at night, single columns that light up and play a note, lava, cracks.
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
import { CX, Crust, Light, Rock, onPage, picturesOf, usePictures } from "./parts/rocklight";
import type { CrustView, P2, Photo, RockView } from "./parts/rocklight";
import RAW from "../data/stone_symphony.json"; // before the other data: check_cues.py takes the first one for the film's own
import COL from "../data/stone_columns.json";

const WARM = "#FFD43B", SIX = "#3F9BFF", FIVE = "#FF5C93", HOT = "#FF6A1F", INK = "#17161C", ICE = "#EAF3FF";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const go = (t: number, a: number, d: number) => smooth((t - a) / Math.max(0.001, d));
const mixP = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

const times = (S: Timeline) => ({
  yer: S.at("hook", "Գառնիի"), gorge: S.at("hook", "ձորում"), below: S.at("hook", "տաճարից"), as: S.at("hook", "Սյուները"), ruler: S.at("hook", "քանոնով"), none: S.at("hook", "ոչ"), how: S.at("hook", "Բա", 1),
  lav: S.beat("lava").start, n128: S.at("lava", "128"), ppl: S.at("lava", "մարդիկ"), geg: S.at("lava", "Գեղամա"), flow: S.at("lava", "լավա"), fill: S.at("lava", "լցրեց"),
  crk: S.beat("crack").start, but: S.at("crack", "Բայց"), small: S.at("crack", "փոքրանալ"), cracks: S.at("crack", "ճաքեց"), mud: S.at("crack", "ինչպես"), net: S.at("crack", "Ճաքերը"), more: S.at("crack", "որքան"), reg: S.at("crack", "կանոնավոր"), cols: S.at("crack", "ստացվեցին"),
  cnt: S.beat("count").start, hexa: S.at("count", "վեցանկյուն"), count: S.at("count", "հաշվի"), asked: S.beat("count").end, ans: S.beat("answer").start, pic: S.at("answer", "Վեցանկյունը"), five: S.at("answer", "5"), sev: S.at("answer", "7", 1),
  riv: S.beat("river").start, hid: S.at("river", "թաքնված"), azat: S.at("river", "Ազատ"), m60: S.at("river", "60"), mm: S.at("river", "կես"),
  tem: S.beat("temple").start, rock: S.at("temple", "նույնպիսի"),
  saw: S.beat("saw").start, saw1: S.at("saw", "սղոցել՝"), yrs: S.at("saw", "2000"), elec: S.at("saw", "էլեկտրական"), cut: S.at("saw", "կտրում"), sold: S.at("saw", "վաճառում"), price: S.at("saw", "250"), press: S.at("saw", "Լրագրողներն"), alarm: S.at("saw", "ահազանգեցին"), y08: S.at("saw", "2008"), mon: S.at("saw", "հուշարձան"),
  clo: S.beat("closing").start, up: S.at("closing", "վեր"), find: S.at("closing", "գտիր"), seven: S.at("closing", "7"), show: S.at("closing", "ցույց"), joke: S.at("closing", "Մենակ"), blade: S.at("closing", "սղոց"), end: stop(S),
});
type T = ReturnType<typeof times>;

// ---------------------------------------------------------------- the photographs
const ph = (name: string, size: P2, o: Partial<Photo> = {}): Photo => ({ dir: "stone_symphony", name, size, ...o });
const ENDS = ph("ends", [2640, 2560], { id: true, line: true }), BANDS = ph("bands", [2080, 2560]), VALLEY = ph("valley", [1920, 2880], { elev: true }), ROAD = ph("road", [1920, 3413]), UP = ph("up", [1920, 2880]), TEMPLE = ph("temple", [1860, 2160], { elev: true }), MAP = ph("map", [2560, 3584], { elev: true });
const [PICS, EXACT] = picturesOf([ENDS, BANDS, VALLEY, ROAD, UP, TEMPLE, MAP]);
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
const fit = (x: string) => Math.min(86, 1290 / x.length);
const Title: React.FC<{ a: string; b: string; on: number }> = ({ a, b, on }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 0, width: 1080, top: 160, textAlign: "center", opacity: clamp01(on * 1.5), transform: `translateY(${(1 - clamp01(on)) * -18}px)`, fontFamily: FONT, fontWeight: 900, lineHeight: 1.18 }}>
    <div style={{ fontSize: fit(a), color: "#FFFFFF", textShadow: "0 4px 24px rgba(0,0,0,0.85)" }}>{a}</div>
    <div style={{ marginTop: 20 }}><span style={{ fontSize: fit(b), color: INK, background: WARM, borderRadius: 20, padding: "0px 28px 8px" }}>{b}</span></div>
  </div>
);
const A: React.FC<{ from: P2; to: P2; k: number; color?: string; w?: number }> = ({ from, to, k, color = ICE, w = 11 }) => {
  if (k <= 0.02) return null;
  const e = mixP(from, to, clamp01(k)), d = Math.atan2(to[1] - from[1], to[0] - from[0]), h = w * 2.6, P = (q: number): P2 => [e[0] - h * Math.cos(d + q), e[1] - h * Math.sin(d + q)];
  return <g stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={path([from, e], false)} /><path d={path([P(0.55), e, P(-0.55)], false)} /></g>;
};

// ---------------------------------------------------------------- 1. the place as everybody knows it, where it lies, and the stones from below
const HOOK = (t: number, t0 = 0): RockView => view([1290, 1092 + 6 * Math.sin(t * 0.5)], lerp(0.8, 0.9, clamp01((t - t0) / 9)), sway(t));
const RUN = [[1235, 975], [960, 860], [1030, 1230], [1500, 850], [1510, 1230], [1760, 900]].map(([x, y]) => near(x, y)), BEATS = [0, 0.14, 0.28, 0.42, 0.56, 0.7];
const TWINKLE = Array.from({ length: 26 }, (_, i) => ({ c: COLS[(i * 7 + 3) % COLS.length], at: 1.25 + 0.11 * i }));
// the stones that shine t seconds after the run began
const hookLit = (t: number, off: number) => [...RUN.map((c, i) => [c.id, WARM, off * (t >= BEATS[i] - 0.001 ? 0.30 + 0.75 * Math.exp(-(t - BEATS[i]) * 2.2) : 0)] as const), ...TWINKLE.filter(({ c, at }) => t > at && !RUN.includes(c)).map(({ c, at }) => [c.id, WARM, off * 0.6 * Math.exp(-(t - at) * 1.5)] as const)];
const STONES: P2 = [1293, 2037], YEREVAN: P2 = [628, 1796];
const roadView = (t: number): RockView => view([960, lerp(2290, 1560, smooth(t / 4.2))], lerp(0.74, 0.66, smooth(t / 4.2)), sway(t, 1.2));
const TEMPLE_AT: P2 = [1262, 2045];
const mapView = (t: number, T: T): RockView => { const k = clamp01((t - T.yer + 0.3) / (T.as - T.yer + 0.2)), e = smooth(k), z = Math.exp(lerp(Math.log(0.62), Math.log(4.6), e)); return view(mixP([980, 1830], [1278, 2030], smooth(k * 1.7)), z, [0, 0]); };
const HookRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const m = go(t, T.yer - 0.3, 0.35), e = go(t, T.as - 0.3, 0.3), q = t - T.as + 0.1, off = 1 - go(t, T.none - 0.1, 0.5), r = 2100 * go(t, T.how - 0.05, 0.9);
  return (
    <>
      {m < 1 ? <Rock order={0} photo={ROAD} view={roadView(t)} t={t} a={a} night={0.12} amb={0.5} sat={1} floor={0.9} /> : null}
      {m > 0 && e < 1 ? <Rock order={1} photo={MAP} view={mapView(t, T)} t={t} a={m * a} night={0.55} amb={0.55} sat={1} rel={1.5} flat spot={{ at: [YEREVAN[0] + 400, 1900], r: 900, k: 0.5 }} /> : null}
      {e > 0 ? <Rock order={2} photo={ENDS} view={{ ...HOOK(t, T.as), z: HOOK(t, T.as).z * (1 - 0.25 * (1 - go(t, T.as - 0.3, 0.8))) }} t={t} a={e * a} amb={0.13} lit={hookLit(q, off)} spot={{ at: [1290 + 380 * Math.sin(t * 0.5), 980], r: 900, k: 0.62 }} line={go(t, T.how - 0.05, 0.2)} wave={{ at: [1250, 1000], r, soft: 260 }} /> : null}
    </>
  );
};
const Pin: React.FC<{ p: P2; on: number; color?: string; name: string; dy?: number; dx?: number; size?: number }> = ({ p, on, color = WARM, name, dy = -52, dx = 0, size = 46 }) => on <= 0.01 ? null : <><SVG><circle cx={p[0]} cy={p[1]} r={15 * on} fill={color} /><circle cx={p[0]} cy={p[1]} r={30 * on} fill="none" stroke={color} strokeWidth={5} opacity={0.6} /></SVG><Txt x={p[0] + dx} y={p[1] + dy - size * 0.6} on={on} size={size} w={850}>{name}</Txt></>;
const HookOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const v = HOOK(t, T.as), side = near(1230, 1190), sp = side.pts.map((q) => onPage(v, q, side.z));
  const e = sp.map((p, i) => [p, sp[(i + 1) % sp.length]] as const).sort((a, b) => Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]) - Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]))[0], ang = (Math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0]) * 180) / Math.PI, m = mixP(e[0], e[1], 0.5), on = pop(t, T.ruler - 0.25), fall = go(t, T.none, 0.7);
  const mv = mapView(t, T), Y = onPage(mv, YEREVAN), G = onPage(mv, STONES), H = onPage(mv, TEMPLE_AT), map = during(t, T.yer - 0.1, T.as - 0.2, 0.2);
  return (
    <>
      {map > 0.01 ? <div style={{ position: "absolute", inset: 0, opacity: map }}>{Y[0] > -60 ? <><SVG><Draw p={Array.from({ length: 30 }, (_, i): P2 => { const u = i / 29; return [lerp(Y[0], G[0], u), lerp(Y[1], G[1], u) - 90 * Math.sin(Math.PI * u)]; })} close={false} k={go(t, T.yer - 0.1, 0.6)} color={WARM} w={8} /></SVG><Pin p={Y} on={1} color="#FFFFFF" name="Երևան" size={54} /></> : null}
        <Pin p={[H[0] - 26, H[1]]} on={go(t, T.below - 0.15, 0.25)} color="#FFFFFF" name="տաճարը" dx={-150} dy={-84} size={58} /><Pin p={[G[0] + 26, G[1]]} on={go(t, T.yer + 0.2, 0.3)} name={t > T.below - 0.15 ? "Քարերի սիմֆոնիան" : "Գառնի"} dx={t > T.below - 0.15 ? 90 : 0} dy={104} size={58} /></div> : null}
      <SVG>{on > 0.01 && fall < 1 ? <g transform={`translate(${m[0]},${m[1] + 900 * fall * fall}) rotate(${ang + 70 * fall}) scale(${on})`}><rect x={-250} y={-4} width={500} height={74} rx={10} fill={WARM} opacity={0.94} />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${-238 + i * 19} -4v${i % 5 ? 20 : 34}`} stroke={INK} strokeWidth={4} />)}</g> : null}</SVG>
    </>
  );
};

// ---------------------------------------------------------------- 2. people were here already; lava comes down from the Geghama mountains and fills the valley
const STARS = Array.from({ length: 90 }, (_, i) => [random(`ssx${i}`) * 1080, random(`ssy${i}`) * 860, 1.3 + 2.4 * random(`ssr${i}`), random(`ssp${i}`) * 6] as const);
const Folk: React.FC<{ x: number; y: number; s: number; flip?: boolean; spear?: boolean }> = ({ x, y, s, flip, spear }) => <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} fill="#07070A" stroke="#07070A" strokeLinecap="round" strokeLinejoin="round"><circle cx={4} cy={-176} r={21} /><path d="M-26 -150Q2 -166 26 -146L30 -74L16 -66L-22 -66L-30 -80Z" strokeWidth={6} /><path d="M-12 -68L-20 -4M12 -68L20 -4" strokeWidth={19} /><path d="M22 -138L52 -104L74 -118" strokeWidth={14} fill="none" /><path d="M-24 -138L-38 -92" strokeWidth={14} fill="none" />{spear ? <path d="M78 6L70 -232" strokeWidth={6} /> : null}</g>;
const Camp: React.FC<{ t: number; on: number; far: number }> = ({ t, on, far }) => {
  const f = 1 + 0.08 * Math.sin(t * 13);
  return on <= 0.01 ? null : (
    <div style={{ position: "absolute", inset: 0, opacity: on, background: "#070A12" }}><SVG>
      <defs><radialGradient id="ssfire"><stop offset="0" stopColor="#FF9A3F" stopOpacity={0.85} /><stop offset="0.45" stopColor="#FF6A1F" stopOpacity={0.34} /><stop offset="1" stopColor="#FF6A1F" stopOpacity={0} /></radialGradient></defs>
      {STARS.map(([x, y, r, p], i) => <circle key={i} cx={x} cy={y} r={r} fill="#DCE8FF" opacity={(0.55 + 0.35 * Math.sin(t * 2 + p)) * (1 - 0.6 * far)} />)}
      <ellipse cx={850} cy={880} rx={720} ry={430} fill="url(#ssfire)" opacity={far} /><path d="M0 930Q180 820 330 900T640 850T900 905T1080 840V1200H0Z" fill="#151C2B" /><path d="M640 850Q760 800 900 905T1080 840" stroke="#FF8A3A" strokeWidth={7} fill="none" opacity={far} />
      <ellipse cx={540} cy={1010} rx={470 * f} ry={330 * f} fill="url(#ssfire)" /><path d="M0 1112Q240 1086 540 1100T1080 1094V1920H0Z" fill="#040406" /><ellipse cx={540} cy={1112} rx={330} ry={26} fill="#FF7A1F" opacity={0.26 * f} /><ellipse cx={540} cy={1116} rx={130} ry={16} fill="#FF9A3F" opacity={0.5} />
      {([[1, "#FF5A12"], [0.68, "#FFA21F"], [0.36, "#FFE88A"]] as const).map(([k, c], i) => <path key={i} d={`M${540 - 46 * k} 1116Q${540 - 52 * k} ${1066 - 20 * f * k} ${540 + 7 * Math.sin(t * 9 + i)} ${1116 - 152 * k * f}Q${540 + 58 * k} ${1062 - 14 * f * k} ${540 + 46 * k} 1116Z`} fill={c} />)}<path d="M478 1122L606 1106M474 1106L602 1124" stroke="#1A0D07" strokeWidth={15} strokeLinecap="round" />
      <Folk x={356} y={1130} s={1.12} spear /><Folk x={742} y={1130} s={1.0} flip={far < 0.5} /><Folk x={846} y={1136} s={0.76} flip={far < 0.5} />
    </SVG></div>
  );
};
const flowView = (t: number, T: T): RockView => view(mixP([1800, 1730], [1330, 2020], go(t, T.flow - 0.2, T.fill - T.flow)), lerp(1.3, 2.0, go(t, T.geg, T.fill - T.geg)), [0, 0]);
const VAL = (t: number, t0: number): RockView => view([960, 1290 + 8 * (t - t0)], lerp(0.64, 0.70, clamp01((t - t0) / 7)), sway(t, 1.2));
const LavaRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const m = go(t, T.geg - 0.35, 0.3), v = go(t, T.fill - 0.35, 0.35);
  return (
    <>
      {m > 0 && v < 1 ? <Rock order={3} photo={MAP} view={flowView(t, T)} t={t} a={m * a} night={0.8} amb={0.42} sat={1} rel={1.5} flat level={lerp(0.01, 0.93, go(t, T.geg, T.fill - T.geg - 0.1))} /> : null}
      {v > 0 ? <Rock order={4} photo={VALLEY} view={VAL(t, T.fill)} t={t} a={v * a} amb={0.30} sat={0.7} rel={1} level={lerp(0.02, 0.985, go(t, T.fill - 0.2, T.crk - T.fill + 0.3))} cool={go(t, T.crk - 0.1, 1.0)} /> : null}
    </>
  );
};
const LavaOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const v = flowView(t, T), on = during(t, T.geg - 0.1, T.fill - 0.35, 0.2);
  return (
    <>
      <Camp t={t} on={1 - go(t, T.geg - 0.35, 0.3)} far={go(t, T.ppl, T.geg - T.ppl)} />
      <Chip x={540} y={262} on={during(t, T.n128 - 0.1, T.geg - 0.4, 0.25)} size={64}>128 000 տարի առաջ</Chip>
      {on > 0.01 ? <div style={{ position: "absolute", inset: 0, opacity: on }}><Pin p={onPage(v, [1880, 1615])} on={1} color={HOT} name="Գեղամա լեռներ" size={56} /><Pin p={onPage(v, STONES)} on={go(t, T.flow - 0.1, 0.3)} name="Գառնի" dy={110} size={56} /></div> : null}
    </>
  );
};

// ---------------------------------------------------------------- 3. it goes on cooling and shrinking until it cracks like mud; the cracks go down step by step, the deeper the more regular
const crustView = (t: number, T: T): CrustView => ({ c: [0.3, 0.2], z: lerp(168, 196, clamp01((t - T.but) / 9)) });
// one bright side of a real column: its two edges, point by point along the same bands
const bandView = (t: number, T: T): RockView => view([1150, lerp(1800, 1900, clamp01((t - T.net) / 4))], lerp(0.88, 0.98, clamp01((t - T.net) / 4)), sway(t, 0.6));
const FACE: [P2[], P2[]] = [[[868, 1210], [905, 1300], [1050, 1800], [1160, 2210]], [[1185, 1385], [1225, 1478], [1380, 1985], [1492, 2390]]];
const along = (p: P2[], u: number): P2 => { const e = FACE[0], L = e.slice(1).map((q, i) => Math.hypot(q[0] - e[i][0], q[1] - e[i][1])), all = L.reduce((a, b) => a + b, 0); let s = clamp01(u) * all; for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) return mixP(p[i], p[i + 1], s / L[i]); s -= L[i]; } return p[p.length - 1]; };
const NS = 8, stepsAt = (T: T) => Array.from({ length: NS }, (_, i) => lerp(T.net + 0.15, T.more - 0.35, i / (NS - 1)));
const front = (t: number, T: T) => stepsAt(T).reduce((s, x) => s + go(t, x, 0.16), 0) / NS;
const CrackRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const k = go(t, T.but - 0.35, 0.5), e = go(t, T.cols - 0.35, 0.6), s = go(t, T.more - 0.1, T.cols - T.more), b = go(t, T.net - 0.25, 0.3) * (1 - go(t, T.more - 0.25, 0.3)), f = front(t, T);
  return (
    <>
      {k < 1 ? <Rock order={5} photo={VALLEY} view={VAL(t, T.fill)} t={t} a={a} amb={0.30} sat={0.7} rel={1} level={0.985} cool={go(t, T.crk - 0.1, 1.0)} /> : null}
      {k > 0 && e < 1 ? <Crust order={6} view={crustView(t, T)} t={t} a={k * a} mess={lerp(1.0, 0.34, s)} grow={0.40 * go(t, T.small - 0.1, T.cracks - T.small + 0.2) + 0.60 * go(t, T.cracks - 0.15, 1.1)} open={lerp(lerp(0.034, 0.085, go(t, T.cracks - 0.3, 0.8)), 0.045, s)} heat={lerp(1, 0.25, s)} skin={lerp(lerp(0.44, 0.60, go(t, T.but, T.small - T.but)), 1, go(t, T.small, T.cracks - T.small + 0.5))} from={[0.3, 0.9]} glow={0.95 * go(t, T.more - 0.1, 0.8)} /> : null}
      {b > 0 ? <Rock order={7} photo={BANDS} view={bandView(t, T)} t={t} a={b * a} amb={0.17} sat={0.5} spot={{ at: mixP(along(FACE[0], f), along(FACE[1], f), 0.5), r: 480, k: 1.05 }} /> : null}
      {e > 0 ? <Rock order={8} photo={ENDS} view={cntView(t, T)} t={t} a={e * a} amb={0.15} spot={{ at: [1290, 1000], r: 1000, k: 0.8 }} line={lerp(0.95, 0.12, go(t, T.cnt - 0.3, 0.9))} /> : null}
    </>
  );
};
const CrackOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const pull = during(t, T.small - 0.25, T.cracks - 0.1, 0.25), q = 0.5 + 0.5 * Math.sin(t * 7), m = go(t, T.mud - 0.15, 0.5) * (1 - go(t, T.net - 0.3, 0.25)), edge = lerp(1180, 540, m), d = during(t, T.more - 0.1, T.cols - 0.25, 0.25), dep = go(t, T.more - 0.1, T.cols - T.more - 0.1);
  const v = bandView(t, T), f = front(t, T), P = (z: P2) => onPage(v, z, 0.5), on = during(t, T.net - 0.1, T.more - 0.1, 0.25), quad = (x: number, y: number) => path([along(FACE[0], x), along(FACE[1], x), along(FACE[1], y), along(FACE[0], y)].map(P)), n = Math.max(2, Math.round(40 * f));
  return (
    <>
      <SVG>{Array.from({ length: pull > 0.001 ? 8 : 0 }, (_, i) => { const w = (i * Math.PI) / 4 + 0.2, r = (k: number): P2 => [CX + k * Math.cos(w) * 1.05, 720 + k * Math.sin(w)]; return <g key={i} opacity={pull}><A from={r(430)} to={r(300 - 40 * q)} k={1} /></g>; })}</SVG>
      <Chip x={540} y={268} on={pull} size={60}>փոքրանում է</Chip>
      {m > 0.001 ? <><div style={{ position: "absolute", inset: 0, clipPath: `polygon(${edge + 46}px 0, 1080px 0, 1080px 1920px, ${edge - 46}px 1920px)` }}><Img src={staticFile("stone_symphony/mud.jpg")} style={{ position: "absolute", left: -260, top: -60, width: 2070, height: 1380, objectFit: "cover", filter: "brightness(0.78) contrast(1.12)" }} /><div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(5,6,9,0.94) 70%)" }} /></div><SVG><path d={`M${edge + 46} 0L${edge - 46} 1920`} stroke="#FFFFFF" strokeWidth={8} /></SVG></> : null}
      <Chip x={285} y={268} on={m > 0.9 ? 1 : 0} size={54}>լավա</Chip><Chip x={800} y={268} on={m > 0.9 ? 1 : 0} size={54}>ցեխ</Chip>
      {on > 0.01 ? <div style={{ position: "absolute", inset: 0, opacity: on }}>
        <SVG blend="hard-light"><path d={quad(f, 1)} fill={HOT} opacity={0.62} /></SVG>
        <SVG>{f > 0.005 ? [0, 1].map((i) => <Draw key={i} close={false} k={1} a={0.85} color={ICE} w={7} p={Array.from({ length: n }, (_, j) => P(along(FACE[i], (f * j) / (n - 1))))} />) : null}{stepsAt(T).map((x, i) => <Draw key={`s${i}`} close={false} p={[P(along(FACE[0], (i + 1) / NS)), P(along(FACE[1], (i + 1) / NS))]} k={go(t, x + 0.05, 0.15)} color={ICE} w={6} a={0.28 + 0.72 * Math.exp(-Math.max(0, t - x) * 1.8)} />)}</SVG>
      </div> : null}
      <Chip x={540} y={268} on={during(t, T.net + 0.1, T.more - 0.15, 0.2)} size={60}>քայլ առ քայլ</Chip>
      {d > 0.001 ? <SVG><g opacity={d}><path d="M118 430V1080" stroke="rgba(255,255,255,0.4)" strokeWidth={12} strokeLinecap="round" /><path d={`M118 430V${lerp(430, 1080, dep)}`} stroke={ICE} strokeWidth={12} strokeLinecap="round" /><circle cx={118} cy={lerp(430, 1080, dep)} r={21} fill="#FFFFFF" /></g></SVG> : null}
      <Chip x={540} y={268} on={d} size={60} bg="#BFE0FF">ավելի խորը</Chip>
    </>
  );
};

// ---------------------------------------------------------------- 4. count this one
const cntView = (t: number, T: T): RockView => { const k = go(t, T.count - 0.9, 1.0), o = go(t, T.pic - 0.25, 1.3), a = view([1290, 1092], 0.8), c = mixP(mixP(a.c, [SEVEN.c[0], SEVEN.c[1] + 20], k), [1180, 1120], o); return view(c, lerp(lerp(a.z, 1.95, k), 0.84, o) * (1 + 0.012 * Math.max(0, t - T.cnt) * (1 - o)), sway(t, lerp(0.35, 0.8, o)), lerp(SEVEN.z, 0.5, o)); };
const ORDER = [...OURS].sort((a, b) => Math.hypot(a.c[0] - SEVEN.c[0], a.c[1] - SEVEN.c[1]) - Math.hypot(b.c[0] - SEVEN.c[0], b.c[1] - SEVEN.c[1]));
const TONE: Record<number, string> = { 5: FIVE, 6: SIX, 7: WARM };
const litAt = (i: number, c: Col, T: T) => (c.sides === 6 ? lerp(T.pic - 0.05, T.pic + 1.0, ORDER.filter((x) => x.sides === 6).indexOf(c) / 13) : c.sides === 5 ? T.five - 0.05 : T.sev - 0.05);
const CountRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const shut = 1 - go(t, T.riv - 0.05, 0.9), one = go(t, T.count - 0.3, 0.5) * (1 - go(t, T.pic - 0.2, 0.5)), lit: (readonly [number, string, number])[] = t < T.pic - 0.2 ? [[SEVEN.id, "#FFF2CF", 0.42 * one]] : ORDER.map((c, i) => { const n = go(t, T.pic - 0.3 + 0.02 * i, 0.2), k = go(t, litAt(i, c, T), 0.25); return [c.id, k > 0.02 ? TONE[c.sides ?? 6] : "#FFFFFF", (k > 0.02 ? 0.35 + 0.45 * k : 0.16 * n) * shut] as const; });
  return <Rock order={8} photo={ENDS} view={cntView(t, T)} t={t} a={a} amb={lerp(0.2, 0.13, one) * (0.35 + 0.65 * shut)} spot={{ at: t < T.pic ? SEVEN.c : [1180, 1120], r: lerp(520, 1000, go(t, T.pic, 0.8)), k: 0.9 * (0.15 + 0.85 * shut) }} lit={lit} line={0.12 * (1 - one)} />;
};
const CountOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const v = cntView(t, T), p = SEVEN.pts.map((q) => onPage(v, q, SEVEN.z)), c = onPage(v, SEVEN.c, SEVEN.z), out = 1 - go(t, T.pic - 0.25, 0.3), left = T.ans - T.asked, sec = Math.ceil(T.ans - t), ring = clamp01((t - T.asked) / Math.max(0.1, left)), wait = t > T.asked && t < T.ans;
  const n6 = ORDER.filter((x, i) => x.sides === 6 && t > litAt(i, x, T)).length, rest = t > T.five - 0.05;
  return (
    <>
      <SVG>
        <Draw p={p} k={go(t, T.count - 0.15, 0.8)} color={WARM} w={12} a={out} />
        {p.map((q, i) => { const r = p[(i + 1) % p.length], m = mixP(q, r, 0.5), d = Math.hypot(m[0] - c[0], m[1] - c[1]), e: P2 = [m[0] + ((m[0] - c[0]) / d) * 50, m[1] + ((m[1] - c[1]) / d) * 50], k = pop(t, T.ans - 0.25 + 0.11 * i) * out; return k > 0.01 ? <g key={i} transform={`translate(${e[0]},${e[1]}) scale(${Math.min(1.1, k)})`}><circle r={34} fill={WARM} /><text y={15} textAnchor="middle" fontFamily={FONT} fontSize={44} fontWeight={900} fill={INK}>{i + 1}</text></g> : null; })}
        {wait ? <g transform={`translate(${c[0]},${c[1]})`}><circle r={74} fill="rgba(10,11,16,0.55)" /><circle r={74} fill="none" stroke={WARM} strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={ring} transform="rotate(-90)" /><text y={25} textAnchor="middle" fontFamily={FONT} fontSize={72} fontWeight={900} fill="#FFFFFF">{sec}</text></g> : null}
        {ORDER.map((x, i) => { const k = go(t, litAt(i, x, T), 0.25), q = onPage(v, x.c, x.z); return t > T.pic && t < T.riv && k > 0.01 && q[1] > 400 ? <text key={x.id} x={q[0]} y={q[1] + 17} textAnchor="middle" fontFamily={FONT} fontSize={50} fontWeight={900} fill="#FFFFFF" opacity={k} style={{ textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>{x.sides}</text> : null; })}
      </SVG>
      <Chip x={540} y={262} on={during(t, T.hexa - 0.1, T.count - 0.3, 0.2)} size={62}>վեցանկյո՞ւն</Chip>
      <Chip x={540} y={262} on={during(t, T.count - 0.2, T.ans - 0.1, 0.25)} size={66} bg={WARM}>քանի՞ կողմ</Chip>
      <Chip x={540} y={262} on={during(t, T.ans - 0.02, T.pic - 0.1, 0.2)} size={92} bg={WARM}>7</Chip>
      {t > T.pic - 0.1 && t < T.riv - 0.05 ? <><Chip x={rest ? 262 : 540} y={262} on={pop(t, T.pic - 0.05)} size={56} bg={SIX} ink="#FFFFFF">6 կողմ՝ {n6}</Chip><Chip x={578} y={262} on={pop(t, T.five - 0.05)} size={56} bg={FIVE} ink="#FFFFFF">5՝ 4</Chip><Chip x={806} y={262} on={pop(t, T.sev - 0.05)} size={56} bg={WARM}>7՝ 3</Chip></> : null}
    </>
  );
};

// ---------------------------------------------------------------- 5. the river opens it
const RiverRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => { const cut = go(t, T.azat - 0.1, T.mm - T.azat), day = go(t, T.mm - 0.4, 1.2); return <Rock order={11} photo={VALLEY} view={VAL(t, T.riv)} t={t} a={a} night={1 - 0.85 * day} amb={lerp(0.34, 0.5, day)} sat={0.9} rel={1} level={lerp(0.985, 0.0, cut)} cool={1} water={go(t, T.azat - 0.2, 0.4)} />; };
const RiverOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const cut = go(t, T.azat - 0.1, T.mm - T.azat), on = during(t, T.azat - 0.05, T.tem - 0.2, 0.25), y0 = 430, y1 = 1080, y = lerp(y0, y1, cut);
  return (
    <>
      <Chip x={540} y={268} on={during(t, T.hid - 0.1, T.azat - 0.15, 0.25)} size={58}>քարի մեջ</Chip>
      {on > 0.001 ? <SVG><g opacity={on}><path d={`M150 ${y0}V${y1}`} stroke="rgba(255,255,255,0.35)" strokeWidth={12} strokeLinecap="round" /><path d={`M150 ${y0}V${y}`} stroke="#57C2FF" strokeWidth={12} strokeLinecap="round" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M130 ${lerp(y0, y1, i / 3)}h40`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />)}</g></SVG> : null}
      <Chip x={285} y={y} on={on} size={64} bg="#57C2FF">{Math.round(60 * cut)} մ</Chip>
      <Chip x={540} y={268} on={during(t, T.mm - 0.25, T.tem - 0.2, 0.25)} size={58}>միջինը՝ 0,5 մմ տարեկան</Chip>
    </>
  );
};

// ---------------------------------------------------------------- 6. the temple stands on a rock of the same columns
const temView = (t: number, T: T): RockView => view([lerp(960, 820, smooth((t - T.rock + 0.4) / 2)), lerp(1180, 1500, smooth((t - T.rock + 0.4) / 2))], lerp(1.1, 0.98, smooth((t - T.rock + 0.4) / 2)), sway(t, 0.9), 0.3);
const TempleRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => { const k = go(t, T.rock - 0.3, 1.2); return <Rock order={12} photo={TEMPLE} view={temView(t, T)} t={t} a={a} night={lerp(0.5, 0.62, k)} amb={lerp(0.5, 0.42, k)} sat={0.95} rel={1.6} spot={{ at: mixP([935, 1120], [420, 1780], k), r: lerp(430, 620, k), k: 1.5 }} />; };
const TempleOver: React.FC<{ t: number; T: T }> = ({ t, T }) => <><Chip x={540} y={262} on={during(t, T.tem + 0.1, T.rock - 0.1, 0.25)} size={60} bg={WARM}>Գառնիի տաճարը</Chip><Chip x={540} y={262} on={during(t, T.rock + 0.1, T.saw - 0.15, 0.25)} size={60}>նույնպիսի ժայռ</Chip></>;

// ---------------------------------------------------------------- 7. nobody cut them, but they were sawn off and sold, until people made a noise
const sawView = (t: number, T: T): RockView => view([1300, 1095], lerp(0.84, 0.95, clamp01((t - T.saw) / 15)), sway(t, 0.7));
const GONE = [[1510, 1230], [960, 860], [1235, 975], [1760, 900], [1030, 1230]].map(([x, y]) => near(x, y)), goneAt = (T: T) => [T.saw1 + 0.35, T.elec + 0.35, T.cut + 0.3, T.sold + 0.35, T.price + 0.45];
const SawRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const q = t - T.saw - 0.1, at = goneAt(T), up = go(t, T.press - 0.2, 1.4);
  const lit = [...RUN.map((c, i) => [c.id, WARM, q >= BEATS[i] ? (0.34 + 0.7 * Math.exp(-(q - BEATS[i]) * 2)) * (t > (at[GONE.indexOf(c)] ?? 1e9) ? 0 : 1) : 0] as const), ...(up > 0 ? COLS.filter((c) => !GONE.includes(c) && !RUN.includes(c)).map((c, i) => [c.id, WARM, 0.34 * up * (0.6 + 0.4 * Math.sin(t * 2.3 + i))] as const) : [])];
  return <Rock order={14} photo={ENDS} view={sawView(t, T)} t={t} a={a} amb={lerp(0.12, 0.17, up)} lit={lit} spot={{ at: [1290, lerp(980, 1500, up)], r: lerp(900, 1300, up), k: lerp(0.5, 1.0, up) }} />;
};
const Blade: React.FC<{ x: number; y: number; r: number; t: number; a: number }> = ({ x, y, r, t, a }) => a <= 0.01 ? null : <g transform={`translate(${x},${y})`} opacity={a}><g transform={`rotate(${(t * 900) % 360})`}><path d={path(Array.from({ length: 48 }, (_, i): P2 => { const q = (i * Math.PI * 2) / 48, k = i % 2 ? r : r * 1.13; return [k * Math.cos(q + (i % 2 ? 0 : 0.05)), k * Math.sin(q + (i % 2 ? 0 : 0.05))]; }))} fill="#D7DEE8" stroke="#8C97A6" strokeWidth={4} /><circle r={r * 0.36} fill="#3A4250" /><path d={`M${-r * 0.8} 0A${r * 0.8} ${r * 0.8} 0 0 1 0 ${-r * 0.8}`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.7} /></g></g>;
const SawOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const v = sawView(t, T), at = goneAt(T), stopK = go(t, T.press - 0.15, 0.7);
  return (
    <>
      <SVG>
        {GONE.map((c, i) => { const k = go(t, at[i], 0.16), p = c.pts.map((q) => onPage(v, q, c.z)), m = onPage(v, c.c, c.z), f = clamp01((t - at[i]) / 0.9); return k <= 0 ? null : <g key={c.id}><path d={path(p)} fill="#020203" opacity={k} /><path d={path(p)} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.28 * k} /><g transform={`translate(${260 * f * (i % 2 ? -1 : 1)},${1500 * f * f}) rotate(${50 * f * (i % 2 ? -1 : 1)},${m[0]},${m[1]})`} opacity={f < 1 ? 1 : 0}><path d={path(p)} fill="#6B6148" stroke="#D9CBA0" strokeWidth={5} /></g></g>; })}
        {GONE.map((c, i) => { const q = clamp01((t - at[i] + 0.62) / 0.62), p = c.pts.map((z) => onPage(v, z, c.z)); if (q <= 0 || q >= 1) return null; const n = q * p.length, j = Math.floor(n) % p.length, z = mixP(p[j], p[(j + 1) % p.length], n - Math.floor(n)); return <g key={`b${i}`}><Draw p={[...p, p[0]]} close={false} k={q} color={HOT} w={9} /><Blade x={z[0]} y={z[1]} r={62} t={t} a={1} />{Array.from({ length: 16 }, (_, s) => { const g = random(`sk${i}${s}${Math.floor(t * 30)}`), h = random(`sh${i}${s}${Math.floor(t * 30)}`), w = -0.5 - 2.2 * g, r = 60 + 170 * h; return <path key={s} d={`M${z[0] + 60 * Math.cos(w)} ${z[1] + 60 * Math.sin(w)}L${z[0] + r * Math.cos(w)} ${z[1] + r * Math.sin(w) + 30 * h}`} stroke={h > 0.5 ? "#FFE9A8" : HOT} strokeWidth={4} strokeLinecap="round" />; })}</g>; })}
        {stopK > 0 ? Array.from({ length: 34 }, (_, i) => { const k = go(t, T.press - 0.1 + 0.05 * i, 0.3), x = 40 + random(`lx${i}`) * 1000, y = 1235 - random(`ly${i}`) * 150 * (0.4 + 0.6 * random(`lz${i}`)) - 14 * Math.abs(Math.sin(t * 4 + i)) * go(t, T.alarm - 0.2, 0.4); return k > 0 ? <g key={i} opacity={k}><circle cx={x} cy={y} r={30} fill="#FFE2A0" opacity={0.22} /><circle cx={x} cy={y} r={9} fill="#FFF6DC" /></g> : null; }) : null}
      </SVG>
      <Chip x={540} y={262} on={during(t, T.yrs - 0.1, T.price - 0.25, 0.2)} size={60}>2000-ականներ</Chip><Chip x={540} y={262} on={during(t, T.price - 0.15, T.press - 0.1, 0.2)} size={64} bg={HOT} ink="#FFFFFF">1 քարը՝ 250-300 դրամ</Chip>
      {([["2008՝ պաշտպանվող հուշարձան", T.y08 - 0.1, 236], ["2010՝ քրեական գործ", T.y08 + 0.5, 340], ["2012՝ նոր ահազանգ", T.y08 + 1.1, 444]] as const).map(([x, w, y]) => <Chip key={y} x={540} y={y} on={pop(t, w) * (1 - go(t, T.clo - 0.2, 0.2))} size={50} bg={y > 400 ? HOT : WARM} ink={y > 400 ? "#FFFFFF" : INK}>{x}</Chip>)}
    </>
  );
};

// ---------------------------------------------------------------- 8. look up and find it, without a saw
const closeView = (t: number, T: T): RockView => view(mixP([1290, 1092], [SEVEN.c[0] + 60, SEVEN.c[1] - 10], go(t, T.find, 1.6)), lerp(0.8, 1.15, go(t, T.find, 1.8)), sway(t, 0.9));
const CloseRock: React.FC<{ t: number; T: T; a: number }> = ({ t, T, a }) => {
  const k = go(t, T.find - 0.35, 0.5), s = go(t, T.seven - 0.1, 0.3);
  return (
    <>
      <Rock order={15} photo={UP} view={view([960, lerp(1690, 1190, go(t, T.clo, T.find - T.clo + 0.3))], lerp(0.64, 0.7, clamp01((t - T.clo) / 4)), sway(t, 1.3))} t={t} a={a} night={0.75} amb={0.36} sat={0.8} spot={{ at: [960, lerp(2300, 700, go(t, T.up - 0.4, 1.4))], r: 800, k: 0.5 }} />
      {k > 0 ? <Rock order={16} photo={ENDS} view={closeView(t, T)} t={t} a={k * a} amb={0.15} spot={{ at: SEVEN.c, r: 760, k: 0.8 }} lit={[[SEVEN.id, WARM, 0.85 * s], ...OURS.filter((c) => c.sides === 7 && c !== SEVEN).map((c) => [c.id, WARM, 0.5 * go(t, T.show, 0.4)] as const)]} /> : null}
    </>
  );
};
const CloseOver: React.FC<{ t: number; T: T }> = ({ t, T }) => {
  const v = closeView(t, T), c = onPage(v, SEVEN.c, SEVEN.z), k = go(t, T.joke - 0.1, 0.7), no = go(t, T.blade + 0.35, 0.6), x = lerp(lerp(1260, c[0] + 290, k), 1290, no);
  return <><SVG><Draw p={SEVEN.pts.map((q) => onPage(v, q, SEVEN.z))} k={go(t, T.seven - 0.15, 0.7)} color={WARM} w={11} /><Blade x={x} y={c[1] + 10 * Math.sin(t * 40) * k * (1 - no)} r={92} t={t * (1 - 1.6 * no)} a={k} /></SVG><Title a="Գտիր 7 կողմանին," b="սղոց մի՛ տար" on={go(t, T.seven, 0.4) * (1 - go(t, T.end - 0.05, 0.25))} /></>;
};

// ---------------------------------------------------------------- the film: each part lies over the one before and comes in softly
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), ready = usePictures(PICS, EXACT), F = 0.35;
  const parts: [number, React.FC<{ t: number; T: T; a: number }>, React.FC<{ t: number; T: T }>][] = [[-1, HookRock, HookOver], [T.lav, LavaRock, LavaOver], [T.crk, CrackRock, CrackOver], [T.cnt, CountRock, CountOver], [T.hid - 0.3, RiverRock, RiverOver], [T.tem, TempleRock, TempleOver], [T.saw, SawRock, SawOver], [T.clo, CloseRock, CloseOver]];
  const back = go(t, T.end + 0.2, 0.45), n = parts.filter(([a]) => t >= a - F / 2).length - 1, k = n === 0 ? 1 : clamp01((t - (parts[n][0] - F / 2)) / F);
  if (!ready) return null;
  const Now = parts[n][1], Over = parts[n][2], Was = k < 1 ? parts[n - 1][1] : null;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#050609" }}>
      <Light>{Was ? <Was key={`r${n - 1}`} t={t} T={T} a={1} /> : null}<Now key={`r${n}`} t={t} T={T} a={k} />{back > 0 ? <HookFirst a={back} /> : null}</Light>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(4,5,8,0.62) 0, rgba(4,5,8,0.25) 330px, rgba(4,5,8,0) 520px)" }} />
      {back < 1 ? <div style={{ position: "absolute", inset: 0, opacity: k * (1 - back) }}><Over t={t} T={T} /></div> : null}
      <Title a="Ո՞վ է տաշել" b="Քարերի սիմֆոնիան" on={t < T.lav ? 1 - go(t, T.how - 0.15, 0.3) : back} />
    </div>
  );
};
const HookFirst: React.FC<{ a: number }> = ({ a }) => <Rock order={20} photo={ROAD} view={roadView(0)} t={0} a={a} night={0.12} amb={0.5} sat={1} floor={0.9} />;

const cues = (S: Timeline): Cue[] => {
  const T = times(S), st = (i: number) => `stone${i}` as Cue["name"];
  return [{ t: 0, name: "stone_end", gain: 0.2 }, { t: T.yer - 0.35, name: "whoosh", gain: 0.14 }, { t: T.as - 0.55, name: "whoosh", gain: 0.16 }, { t: T.as - 0.1, name: "stones", gain: 0.36 }, { t: T.ruler - 0.2, name: "click" }, { t: T.none + 0.1, name: "swish" }, { t: T.how, name: "crunch", gain: 0.3 },
    { t: T.geg - 0.3, name: "whoosh", gain: 0.16 }, { t: T.fill - 0.3, name: "whoosh", gain: 0.14 }, { t: T.cracks - 0.1, name: "crunch", gain: 0.34 }, { t: T.mud - 0.1, name: "swish" }, { t: T.cols - 0.1, name: st(5) },
    ...Array.from({ length: 7 }, (_, i): Cue => ({ t: T.ans - 0.2 + 0.11 * i, name: st(1 + i), gain: 0.2 })), { t: T.pic, name: st(4) }, { t: T.five, name: st(5) }, { t: T.sev, name: st(7) },
    ...stepsAt(T).map((x, i): Cue => ({ t: x, name: st(1 + (i % 8)), gain: 0.15 })), { t: T.azat, name: "whoosh", gain: 0.14 }, { t: T.tem + 0.1, name: st(6) },
    { t: T.saw + 0.1, name: "stones", gain: 0.34 }, ...goneAt(T).flatMap((x): Cue[] => [{ t: x - 0.62, name: "saw" }, { t: x + 0.05, name: "thud", gain: 0.26 }]), { t: T.y08, name: st(8) }, { t: T.y08 + 1.1, name: "saw", gain: 0.09 }, { t: T.joke - 0.1, name: "saw", gain: 0.12 }, { t: T.seven - 0.05, name: st(8) }, { t: T.end - 0.1, name: "stone_end" }];
};
export const STONE_SYMPHONY: StudioDef = { id: "StoneSymphony3D", short: "stone_symphony", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"], card: "over" };
export { Draw, ENDS, SEVEN, SVG, near }; // for StoneCover.tsx
