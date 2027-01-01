// storks: the man whose fourth son is a stork (03_shorts/storks: PLAN.md, script, FACTS.md). Klepetan, Malena and Stjepan Vokic in Brodski Varos, Croatia.
// 2D. Everything is drawn in icing on red gingerbread, as on the licitar hearts of Croatia (parts/icing.tsx): lines are piped while one watches, surfaces run out inside their rim.
// The ground never changes, only what is piped on it. Real photographs appear in the little mirror that such a heart carries: the president with the feather, and the two of them at the end.
// Malena has the hanging wing, Klepetan the yellow ring on his leg (the real one has a ring too).
import React, { useMemo } from "react";
import { Img, staticFile } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { stop } from "./parts/film";
import RAW from "../data/storks.json";
import LAND from "../data/land110.json";
import { BEAK, BROWN, Bead, Bucket, CREAM, Chick, Flood, Flower, Flyer, HEADS, House, INK, Ice, JEANS, LEAF, Leaf, Man, Meadow, Nest, PINK, R, SKIN, SKY, SNOW, STRAW, SUN, Stork, clatter, go, headMix, heart, mix, poly, pop, smooth, spiral, thru, zig, zigRound } from "./parts/icing";
import type { Head, P2 } from "./parts/icing";

const HOLD = 1.1, TAU = Math.PI * 2;
const times = (S: Timeline) => ({
  son4: S.at("hook", "չորրորդ"), stork: S.at("hook", "արագիլ"), yard: S.at("hook", "Ամեն"), sky: S.at("hook", "նայում"), wait: S.at("hook", "սպասում"), q: S.at("hook", "կգա"),
  mal: S.beat("malena").start, find: S.at("malena", "գտավ"), hunt: S.at("malena", "Որսորդները"), wing: S.at("malena", "թևը"), cant: S.at("malena", "չէր"), home: S.at("malena", "Տարավ"), name: S.at("malena", "Մալենա"),
  afr: S.beat("africa").start, build: S.at("africa", "սարքեց"), heat: S.at("africa", "տաքացուցիչով"), aqua: S.at("africa", "ակվարիումով"), tv: S.at("africa", "Միասին"),
  klp: S.beat("klep").start, off1: S.at("klep", "չվերադարձավ"), k: S.at("klep", "Հետո"), kl: S.at("klep", "Կլեպետանը"), chicks: S.at("klep", "Ձագեր"), aug: S.at("klep", "օգոստոսին"), fly: S.at("klep", "թռավ"),
  bck: S.beat("ask").start, came: S.at("back", "Կլեպետանը"), next: S.at("back", "հաջորդ"), south: S.at("back", "Աֆրիկայի"), km: S.at("back", "14"), roof: S.at("back", "տանիքին"),
  let_: S.beat("letter").start, mil: S.at("letter", "միլիոնավոր"), kill: S.at("letter", "սպանում"), pen: S.at("letter", "փետուրով"), quote: S.at("letter", "Ցավոք"), arr: S.at("letter", "Նամակը"), prom: S.at("letter", "խոստացավ"),
  lst: S.beat("lost").start, gone: S.at("lost", "անհետացավ"), die: S.at("lost", "մեռնելու"), year: S.at("lost", "Մի", 0), snd: S.at("lost", "կտկտոց"),
  dth: S.beat("death").start, died: S.at("death", "մահացավ"), y28: S.at("death", "28"), wings: S.at("death", "թևերը"), eve: S.at("death", "երեկո"), no: S.at("death", "Չկա"),
  app: S.beat("apple").start, har: S.at("apple", "Հարս"), walk: S.at("apple", "Բայց"), tree: S.at("apple", "խնձորենու"), bur: S.at("apple", "Այնտեղ"),
  clo: S.beat("closing").start, last: S.at("closing", "եկավ"), n25: S.at("closing", "25"), main: S.at("closing", "Կարևորը"), end: stop(S) + HOLD,
});
type T = ReturnType<typeof times>;
type Sc = { t: number; T: T };
const on = (t: number, a: number, b: number, d = 0.3) => go(t, a - d / 2, d) * (1 - go(t, b - d / 2, d));

// ---------------------------------------------------------------- small things
const Tag: React.FC<{ x: number; y: number; k: number; size?: number; c?: string; ink?: string; rot?: number; children: string }> = ({ x, y, k, size = 58, c = SNOW, ink = "#A5121F", rot = -2, children }) => {
  if (k <= 0.01) return null;
  const w = children.length * size * 0.655 + size * 0.9, h = size * 1.55;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${Math.min(k, 1.12).toFixed(3)})`} opacity={clamp01(k * 2)}><Flood d={`M${-w / 2} ${-h / 2}H${w / 2}V${h / 2}H${-w / 2}Z`} c={c} rim={c} w={14} /><text y={size * 0.34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={ink}>{children}</text></g>;
};
const Say: React.FC<{ x: number; y: number; k: number; size?: number; c?: string; children: string }> = ({ x, y, k, size = 70, c = SNOW, children }) => k <= 0.01 ? null : <text x={x} y={y} textAnchor="middle" opacity={clamp01(k)} fontFamily={FONT} fontWeight={900} fontSize={size} fill={c} stroke="rgba(60,0,8,0.7)" strokeWidth={size * 0.16} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
const Cloud: React.FC<{ x: number; y: number; s?: number; k?: number }> = ({ x, y, s = 1, k = 1 }) => <g transform={`translate(${x.toFixed(1)} ${y}) scale(${s})`}><Ice d="M-120 20C-160 10 -150 -40 -104 -34C-96 -84 -24 -92 -6 -50C30 -84 92 -58 84 -18C126 -22 132 22 96 24Z" w={11} k={k} /><Ice d={spiral(-40, -14, 24, 1.3)} w={7} k={k} flat /></g>;
const Sun: React.FC<{ x: number; y: number; r?: number; k?: number; t: number }> = ({ x, y, r = 54, k = 1, t }) => <g><Ice d={spiral(x, y, r, 2.2, 1, t * 0.12)} w={11} c={SUN} k={k} />{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU + t * 0.12; return <Ice key={i} d={`M${x + Math.cos(a) * r * 1.34} ${y + Math.sin(a) * r * 1.34}L${x + Math.cos(a) * r * 1.68} ${y + Math.sin(a) * r * 1.68}`} w={10} c={SUN} k={go(k, 0.5 + i * 0.04, 0.2)} flat />; })}</g>;
const Snow: React.FC<{ t: number; a: number; n?: number; id?: string }> = ({ t, a, n = 46, id = "s" }) => a <= 0.01 ? null : <g opacity={a}>{Array.from({ length: n }, (_, i) => { const sp = R(`${id}v${i}`, 90, 190), y = ((R(`${id}y${i}`, 0, 1500) + t * sp) % 1420) - 60, x = R(`${id}x${i}`, 0, 1080) + 26 * Math.sin(t * 1.3 + i); return <circle key={i} cx={x} cy={y} r={R(`${id}r${i}`, 3.5, 8.5)} fill="#FFFFFF" opacity={0.9} />; })}</g>;
const Plume: React.FC<{ x: number; y: number; rot: number; s?: number; c?: string; a?: number }> = ({ x, y, rot, s = 1, c = SNOW, a = 1 }) => <g opacity={a} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})`}><Flood d="M0 0C-16 -40 -20 -110 6 -156C28 -108 20 -40 0 0Z" c={c} rim={c === INK ? "#4A2A2C" : CREAM} w={4} /><Ice d="M-6 34L6 -140" w={5} c={c === INK ? "#E9DCC8" : "#E6D3B6"} flat /></g>;
/** the look of a bird that looks about a little */
const idle = (t: number, h: Head, s = 0): Head => ({ ...h, h: [h.h[0] + 5 * Math.sin(t * 1.1 + s), h.h[1] + 4 * Math.sin(t * 1.7 + s)], b: h.b + 5 * Math.sin(t * 0.9 + s) });
/** comes flying and stands: from `a` to `b` (the feet), lands at `at` */
const Land: React.FC<{ t: number; at: number; from: P2; to: P2; s: number; dir?: 1 | -1; dur?: number; head?: Head; open?: number; droop?: number; ring?: boolean }> = ({ t, at, from, to, s, dir = 1, dur = 1.3, head = HEADS.rest, open = 0, droop = 0, ring = true }) => {
  const u = (t - at + dur) / dur; if (u <= 0) return null;
  if (u < 1) { const e = 1 - Math.pow(1 - u, 2), p: P2 = [lerp(from[0], to[0], e), lerp(from[1], to[1] - 260 * s, e) - 60 * Math.sin(Math.PI * u) * (1 - u)]; return <Flyer x={p[0]} y={p[1]} s={s * 1.02} dir={dir} flap={Math.sin(t * 15) * 0.9} rot={(1 - u) * 6 - 14 * u} ring={ring} />; }
  const l = clamp01((t - at) / 0.3); return <Stork x={to[0]} y={to[1]} s={s} dir={dir} head={head} open={open} ring={ring} droop={droop} sit={0.16 * Math.sin(Math.PI * l)} />;
};
const Away: React.FC<{ t: number; at: number; from: P2; to: P2; s: number; dir?: 1 | -1; dur?: number; ring?: boolean }> = ({ t, at, from, to, s, dir = -1, dur = 1.5, ring }) => { const u = (t - at) / dur; if (u <= 0 || u >= 1) return null; const e = u * u * 0.6 + u * 0.4; return <Flyer x={lerp(from[0], to[0], e)} y={lerp(from[1] - 250 * s, to[1], e)} s={s * lerp(1.02, 0.6, u)} dir={dir} flap={Math.sin(t * 15) * 0.95} rot={8} ring={ring} a={1 - go(u, 0.85, 0.15)} />; };

// ---------------------------------------------------------------- the hook: a family picture, then the yard
const SONS = [{ hair: "#6E3917", shirt: "#3FA06A", rim: "#63C08A", line: CREAM }, { hair: "#3A2219", shirt: "#E3A32B", rim: "#F6C457", line: "#7A4A12" }, { hair: "#8A4B22", shirt: "#8E5BC0", rim: "#AC80D8", line: CREAM }];
const Family: React.FC<Sc & { again?: boolean }> = ({ t, T, again }) => {
  const c = clatter(t, again ? 1e9 : T.stork - 0.12, 1.5), z = again ? 1 : 1 + 0.1 * go(t, 0.1, T.stork) - 0.02, num = (i: number) => (again ? 0 : pop(t, lerp(0.15, T.son4 + 0.1, i / 3)));
  return (
    <g transform={`translate(540 800) scale(${z.toFixed(4)}) translate(${-540 - (again ? 0 : 60 * go(t, 0.3, T.stork))} -800)`}>
      <Ice d={zigRound([[40, 420], [540, 420], [1040, 420], [1040, 800], [1040, 1196], [540, 1196], [40, 1196], [40, 800]], 30, 12)} w={13} />
      <Ice d={spiral(118, 500, 42, 2, 1)} w={8} c={SKY} flat /><Ice d={spiral(962, 500, 42, 2, -1, Math.PI)} w={8} c={SKY} flat />
      <Ice d="M90 1150H990" w={10} c={LEAF} />
      <Man x={186} y={1146} s={0.88} look={[0.5, 0.1]} r={[206, -392]} tilt={2} />
      {SONS.map((y, i) => <Man key={i} x={372 + i * 146} y={1146} s={0.72 - i * 0.02} young={y} blink={Math.sin(t * 1.3 + i * 2) > 0.985 ? 1 : 0} look={[0.25, 0]} />)}
      <Stork x={908} y={1146} s={0.9} ring head={c ? c.head : idle(t, HEADS.rest)} open={c?.open ?? 0} />
      {[372, 518, 664, 850].map((x, i) => <g key={i}><Bead x={x + (i === 3 ? 40 : 0)} y={i === 3 ? 566 : 606} r={i === 3 ? 46 : 34} c={i === 3 ? SUN : SNOW} k={num(i)} />{num(i) > 0.3 ? <text x={x + (i === 3 ? 40 : 0)} y={i === 3 ? 586 : 620} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={i === 3 ? 58 : 42} fill="#A5121F">{i + 1}</text> : null}</g>)}
    </g>
  );
};
const NEST_Y = 640;
const Yard: React.FC<{ t: number; k: number; children?: React.ReactNode; man: React.ReactNode; onNest?: React.ReactNode; id?: string }> = ({ t, k, children, man, onNest, id = "y" }) => (
  <g>
    <Sun x={186} y={446} t={t} k={go(k, 0.1, 0.6)} /><Cloud x={470 + t * 7} y={430} s={0.8} k={go(k, 0.2, 0.6)} /><Cloud x={880 + t * 5} y={520} s={0.6} k={go(k, 0.3, 0.6)} />
    <House x={740} y={NEST_Y + 20} w={520} h={196} wall={300} k={k} /><Nest x={740} y={NEST_Y - 4} s={0.74} k={go(k, 0.3, 0.7)}>{onNest}</Nest>
    <Meadow y={1196} k={go(k, 0.1, 0.8)} id={id} />
    {children}{man}
  </g>
);
const Waiter: React.FC<{ t: number; up: number; x?: number; fish?: number }> = ({ t, up, x = 270, fish = 3 }) => <Man x={x} y={1216} s={1.06} look={[0.4, lerp(0.1, -1, up)]} tilt={lerp(0, -7, up)} r={[120, -262]} l={up < 0.5 ? mix([-112, -228], [-300, -430], up * 2) : mix([-300, -430], [-82, -626], up * 2 - 1)} bendL={up < 0.5 ? 1 : -1} blink={Math.sin(t * 1.1) > 0.985 ? 1 : 0} smile={lerp(0.9, 0.35, up)} hold={<Bucket x={130} y={-150} s={0.96} fish={fish} swing={3 * Math.sin(t * 2)} />} />;
const Hook: React.FC<Sc> = ({ t, T }) => {
  const k = go(t, T.yard - 0.2, 1.3), up = go(t, T.sky - 0.25, 0.7), p: P2[] = [[1060, 300], [960, 380], [850, 410], [760, 520]];
  return <g transform={`translate(0 ${(46 * go(t, T.sky, 1.6)).toFixed(1)})`}><Yard t={t} k={0.25 + 0.75 * k} man={<Waiter t={t} up={up} />} />{Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = Math.min(2, Math.floor(u * 3)), q = mix(p[a], p[a + 1], u * 3 - a), o = go(t, T.wait + i * 0.09, 0.2); return <Bead key={i} x={q[0]} y={q[1]} r={9} k={o} />; })}<Say x={742} y={560} k={pop(t, T.q - 0.1)} size={130} c={SUN}>?</Say></g>;
};

// ---------------------------------------------------------------- 1993: the pond
const Reeds: React.FC<{ x: number; y: number; k: number; t: number; n?: number; id: string }> = ({ x, y, k, t, n = 7, id }) => <g>{Array.from({ length: n }, (_, i) => { const h = R(`${id}h${i}`, 170, 330), px = x + i * 30 + R(`${id}x${i}`, -8, 8), sway = 9 * Math.sin(t * 1.2 + i); return <g key={i}><Ice d={thru([[px, y], [px + sway * 0.3, y - h * 0.5], [px + sway, y - h]])} w={9} c={LEAF} k={go(k, i * 0.06, 0.5)} />{i % 2 ? null : <Ice d={`M${px + sway} ${y - h - 4}v-52`} w={20} c={BROWN} k={go(k, 0.4 + i * 0.06, 0.2)} />}</g>; })}</g>;
const Pond: React.FC<Sc> = ({ t, T }) => {
  const k = go(t, T.mal - 0.1, 1.6), ring = on(t, T.hunt - 0.1, T.cant - 0.2, 0.25), hop = t > T.cant && t < T.cant + 0.9 ? Math.sin(Math.PI * clamp01((t - T.cant) / 0.9)) : 0, carry = go(t, T.home - 0.35, 0.4), walkIn = clamp01((t - T.find + 1.7) / 1.5), mx = t < T.home ? lerp(-140, 300, smooth(walkIn)) : lerp(300, 540, go(t, T.home - 0.2, 0.9));
  const step = walkIn > 0 && walkIn < 1 ? t * 2.6 : undefined;
  return (
    <g>
      <Cloud x={820 - t * 5} y={470} s={0.8} k={k} />
      {[0, 1, 2, 3].map((r) => <Ice key={r} d={zig([420 - r * 60, 1120 + r * 34], [1100, 1120 + r * 34], 58, 9)} w={11} c={r % 2 ? SKY : "#A9DDF0"} k={go(k, r * 0.1, 0.6)} />)}
      <Reeds x={850} y={1118} k={k} t={t} id="ra" /><Reeds x={456} y={1112} k={k} t={t} n={3} id="rb" />
      <Meadow y={1216} k={k} id="pond" x1={470} n={12} />
      {t < T.home + 0.02 ? <Stork x={690} y={1126} s={0.82} hurt={1} head={idle(t, headMix(HEADS.sad, HEADS.up, hop))} sit={0.55 * (1 - hop)} lift={hop * 40} eye={Math.sin(t * 0.9) > 0.97 ? 0 : 1} /> : null}
      {ring > 0 ? <g opacity={ring}><Ice d={thru(Array.from({ length: 24 }, (_, i): P2 => [712 + 128 * Math.cos((i / 24) * TAU), 918 + 128 * Math.sin((i / 24) * TAU)]), true)} w={11} c={SUN} k={go(t, T.hunt - 0.1, 0.5)} />{[0, 1, 2, 3].map((i) => { const a = (i * TAU) / 4; return <Ice key={i} d={`M${712 + 104 * Math.cos(a)} ${918 + 104 * Math.sin(a)}L${712 + 156 * Math.cos(a)} ${918 + 156 * Math.sin(a)}`} w={11} c={SUN} k={go(t, T.hunt + 0.2, 0.25)} flat />; })}</g> : null}
      {[0, 1, 2, 3].map((i) => { const u = (t - T.wing - i * 0.16) / 2.6; return u > 0 && u < 1 ? <Plume key={i} x={740 + i * 40 + 50 * Math.sin(u * 7 + i)} y={lerp(920, 1180, u)} rot={60 + 60 * Math.sin(u * 6 + i)} s={0.5} c={i % 2 ? INK : SNOW} a={1 - go(u, 0.85, 0.15)} /> : null; })}
      {walkIn > 0 ? <Man x={mx} y={1216} s={1.02} walk={t > T.home - 0.2 && t < T.home + 0.7 ? t * 2.6 : step} look={[0.6, lerp(0.4, 0.9, carry)]} tilt={6 * go(t, T.find - 0.1, 0.4) * (1 - carry) - 3 * carry} l={carry > 0.5 ? [36, -276] : [-112, -228]} r={carry > 0.5 ? [150, -322] : [lerp(112, 190, go(t, T.find - 0.1, 0.4)), lerp(-228, -350, go(t, T.find - 0.1, 0.4))]} smile={lerp(-0.4, 0.8, carry)} bendL={carry > 0.5 ? 1 : -1} hold={carry > 0.5 ? <Stork x={-34} y={-176} s={0.62} dir={-1} hurt={0.5} sit={1} head={idle(t, headMix(HEADS.sad, HEADS.rest, go(t, T.home, 1)))} /> : undefined} /> : null}
      <Tag x={770} y={560} k={pop(t, T.name - 0.1)} size={74} rot={3}>Մալենա</Tag><Say x={776} y={676} k={go(t, T.name + 0.45, 0.3)} size={56}>Փոքրիկ</Say>
    </g>
  );
};

// ---------------------------------------------------------------- Africa in a store room
const Palm: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => <g><Ice d={thru([[x, y], [x + 16, y - 120], [x + 6, y - 250]])} w={24} c={BROWN} k={go(k, 0, 0.5)} />{[-165, -125, -92, -58, -15, 20, 160].map((a, i) => <Leaf key={i} x={x + 6} y={y - 252} l={128} rot={a + 3 * Math.sin(t * 1.4 + i)} k={go(k, 0.4 + i * 0.06, 0.25)} />)}</g>;
const Room: React.FC<Sc> = ({ t, T }) => {
  const k = go(t, T.afr + 0.5, 1.3), b = go(t, T.build - 0.9, 1.1), h = go(t, T.heat - 0.15, 0.5), a = go(t, T.aqua - 0.15, 0.6), sway = Math.sin(t * 2.2);
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => { const u = (t - T.afr + 0.3 - i * 0.28) / 3.6; return u > 0 && u < 1 ? <Flyer key={i} x={lerp(980, -160, u) + i * 20} y={430 + 46 * (i % 3) - 40 * u} s={0.36} flap={Math.sin(t * 13 + i * 1.7)} /> : null; })}
      <Snow t={t} a={go(t, T.afr + 0.2, 0.8)} />
      <Flood d="M96 560L540 392L984 560V1216H96Z" c="#F4C069" rim={CREAM} w={16} a={clamp01(k * 2)} />
      <rect x={104} y={1168} width={872} height={44} fill="#B8702E" opacity={clamp01(k * 2)} /><Ice d={zig([86, 560], [540, 388], 30, 11)} w={12} k={k} /><Ice d={zig([540, 388], [994, 560], 30, 11)} w={12} k={k} />
      <Palm x={190} y={1168} k={b} t={t} /><Sun x={270} y={690} r={44} t={t} k={b} />
      <g transform={`translate(560 ${lerp(470, 560, 1)})`}><Ice d="M-130 -96L-110 -10M130 -96L110 -10" w={6} c={BROWN} k={b} /><Tag x={0} y={26} k={pop(t, T.build - 0.1)} size={70} rot={sway * 1.2} c="#FFF7EA">Աֆրիկա</Tag></g>
      <Nest x={400} y={1128} s={0.66}><Stork x={10} y={28} s={1.02} hurt={1} sit={0.5} head={idle(t, headMix(HEADS.rest, HEADS.up, go(t, T.build, 0.6)))} /></Nest>
      <g opacity={clamp01(h * 2)}><Flood d="M588 1020H724V1160H588Z" c="#8D99A5" rim="#C4CED6" />{[0, 1, 2, 3].map((i) => <Ice key={i} d={`M${612 + i * 30} 1044V1136`} w={13} c={i * 0.2 < h ? "#FF6A2B" : "#6B7681"} flat />)}{[0, 1, 2].map((i) => { const u = (t * 0.6 + i / 3) % 1; return <Ice key={`w${i}`} d={thru([[624 + i * 34, 1006 - u * 80], [614 + i * 34, 986 - u * 80], [626 + i * 34, 966 - u * 80]])} w={7} c="#FF9A4B" a={h * (1 - u)} flat />; })}</g>
      <g opacity={clamp01(a * 2)}><Flood d="M764 984H952V1160H764Z" c="#BFE8F5" rim={SNOW} /><path d="M768 1020H948V1156H768Z" fill={SKY} opacity={0.75} />{[0, 1, 2].map((i) => { const x = 858 + 58 * Math.sin(t * (0.9 + i * 0.25) + i * 2), d = Math.cos(t * (0.9 + i * 0.25) + i * 2) > 0 ? -1 : 1; return <g key={i} transform={`translate(${x.toFixed(1)} ${1054 + i * 34}) scale(${d * 0.5} 0.5)`}><Flood d="M-30 0C-10 -22 22 -20 36 0C22 20 -10 22 -30 0Z" c={[SUN, PINK, BEAK][i]} w={5} /><Flood d="M34 0L60 -18L60 18Z" c={[SUN, PINK, BEAK][i]} w={5} /></g>; })}</g>
      {t < T.heat - 0.1 ? <g opacity={on(t, T.afr + 1.6, T.heat - 0.2)}><Man x={820} y={1206} s={0.84} look={[-0.7, -0.6]} l={[-196, -560 + 12 * Math.sin(t * 9)]} bendL={-1} tilt={-4} /></g> : null}
    </g>
  );
};
const TvRoom: React.FC<Sc> = ({ t, T }) => {
  const q = t - T.tv, fl = 0.5 + 0.5 * Math.sin(t * 9) * Math.sin(t * 3.7);
  return (
    <g transform="translate(0 -84)">
      <rect y={0} width={1080} height={2010} fill="#1B0A2A" opacity={0.42} />
      <ellipse cx={540} cy={800} rx={560} ry={440} fill="#FFE9A8" opacity={0.10 + 0.05 * fl} />
      <Ice d="M470 520L400 410M610 520L690 400" w={9} c="#C4CED6" />
      <Flood d="M236 520H844V930H236Z" c="#5B3520" rim="#8A5630" w={18} /><Flood d="M272 556H760V894H272Z" c="#F7B955" rim="#FFE3A8" w={10} />
      <circle cx={628} cy={690} r={66} fill="#FF7A3A" /><path d="M272 800Q400 770 520 798T760 790V894H272Z" fill="#B5652A" /><Ice d="M372 820V716" w={13} c="#5B3520" flat /><Ice d="M300 712Q372 664 450 712" w={26} c="#4F8F3E" flat />
      <Flyer x={lerp(800, 250, (q * 0.22) % 1)} y={644 + 10 * Math.sin(t * 2)} s={0.3} flap={Math.sin(t * 12)} />
      <Bead x={802} y={620} r={17} c="#E9DCC8" /><Bead x={802} y={680} r={17} c="#E9DCC8" />
      <Ice d="M300 950L270 1000M780 950L810 1000" w={16} c="#5B3520" />
      <Flood d="M90 1196H700V1330H90Z" c="#8A5630" rim="#B87A48" w={12} />
      <Man x={330} y={1560} s={1.1} back tilt={2 * Math.sin(t * 0.8)} />
      <Stork x={790} y={1400} s={1.02} hurt={1} head={idle(t, { h: [-60, -520], c1: [-96, -396], c2: [-52, -470], b: 196 })} />
    </g>
  );
};

// ---------------------------------------------------------------- the roof from near
const Roof: React.FC<{ children?: React.ReactNode; over?: React.ReactNode; y?: number; t: number; k?: number }> = ({ children, over, y = 930, t, k = 1 }) => <g><Cloud x={210 + t * 4} y={470} s={0.9} k={k} /><Cloud x={900 - t * 5} y={560} s={0.6} k={k} /><House x={540} y={y} w={900} h={320} wall={24} k={k} /><Nest x={540} y={y - 24} s={1.36} k={k}>{children}</Nest>{over}</g>;
const N0 = (x: number, y = 906): P2 => [540 + x * 1.36, y + 8]; // a place on the nest in the picture
const Klep: React.FC<Sc> = ({ t, T }) => {
  const c = clatter(t, T.kl + 0.1, 1.7), c2 = clatter(t, T.kl + 0.5, 1.5), ch = [0, 1, 2].map((i) => pop(t, T.chicks - 0.1 + i * 0.24)), off = [0, 1, 2].map((i) => T.aug + 0.25 + i * 0.42), step = go(t, T.fly + 0.5, 1.1);
  return (
    <Roof t={t} over={<>
      <Away t={t} at={T.klp + 1.1} from={N0(150)} to={[1240, 330]} s={0.96} />
      <Land t={t} at={T.kl - 0.1} from={[-200, 360]} to={N0(-158)} s={1.0} dir={-1} dur={1.5} head={c ? c.head : idle(t, HEADS.rest, 2)} open={c?.open ?? 0} />
      {t > T.fly + 0.1 ? <Away t={t} at={T.fly + 0.1} from={N0(-158)} to={[1260, 300]} s={1.0} ring dur={1.8} /> : null}
      {off.map((o, i) => <Away key={i} t={t} at={o} from={N0(-66 + i * 60)} to={[1240, 360 + i * 60]} s={0.5} dur={1.6} />)}
    </>}>
      {t < T.klp + 1.1 ? <Stork x={150} y={0} s={0.72} dir={1} head={idle(t, HEADS.rest, 1)} /> : null}
      <Stork x={t < T.k ? -130 : lerp(-130, 156, go(t, T.k, 0.9)) + 30 * step} y={0} s={0.7} dir={t < T.k ? -1 : t < T.aug ? 1 : -1} hurt={1} walk={(step > 0 && step < 1) || (t > T.k && t < T.k + 0.9) ? t * 2 : undefined} head={c2 ? c2.head : idle(t, t > T.klp + 1.2 && t < T.k ? headMix(HEADS.up, HEADS.sad, go(t, T.off1, 0.8)) : t > T.aug ? HEADS.up : HEADS.rest)} open={c2?.open ?? 0} />
      {ch.map((q, i) => (t < off[i] ? <Chick key={i} x={-60 + i * 58} y={26} s={0.84} k={q} open={t < T.aug ? 8 + 8 * Math.sin(t * 9 + i * 2) : 2} rot={6 * Math.sin(t * 3 + i * 2)} /> : null))}
    </Roof>
  );
};
/** he is not there: the seasons go over the two who wait; then he is */
const Seasons: React.FC<Sc> = ({ t, T }) => {
  const a = T.bck, d = (T.came - 0.5 - a) / 3, fall = on(t, a - 0.5, a + d, 0.5), win = on(t, a + d, a + 2 * d, 0.5), c = clatter(t, T.came + 0.35, 1.6), here = win < 0.5;
  return (
    <g>
      <Yard t={t} k={1} id="se" man={<Waiter t={t} up={1 - 0.75 * go(t, T.came + 0.1, 0.5)} fish={win > 0.5 ? 0 : 3} />} onNest={<>{here ? <Stork x={60} y={0} s={0.72} hurt={1} dir={-1} head={idle(t, t < T.came ? HEADS.up : HEADS.rest)} /> : null}</>}>
        <Land t={t} at={T.came + 0.2} from={[1240, 260]} to={[680, NEST_Y + 2]} s={0.6} dur={1.3} head={c ? c.head : HEADS.rest} open={c?.open ?? 0} />
      </Yard>
      {fall > 0 ? <g opacity={fall}>{Array.from({ length: 22 }, (_, i) => { const y = ((R(`l${i}`, 0, 1200) + t * R(`lv${i}`, 130, 240)) % 1100) + 240; return <Leaf key={i} x={R(`lx${i}`, 0, 1080) + 40 * Math.sin(t * 2 + i)} y={y} l={44} rot={t * 90 + i * 50} c={[BEAK, SUN, "#D9502E"][i % 3]} />; })}</g> : null}
      <Snow t={t} a={win} n={70} id="w" />{win > 0 ? <g opacity={win}><Ice d="M500 656H980" w={24} c={SNOW} /><Ice d="M-20 1200Q260 1172 540 1198T1100 1192" w={40} c={SNOW} /></g> : null}
    </g>
  );
};

// ---------------------------------------------------------------- the way: 14,000 km of icing
const at = ([lon, lat]: P2): P2 => [560 + (lon - 24) * 10.6, 800 - (lat - 6.5) * 9.7];
const AFR = (LAND as unknown as [number, number][][][]).map((p) => p[0]).filter((r) => { const x = r.map((q) => q[0]), y = r.map((q) => q[1]); return Math.max(...x) > -24 && Math.min(...x) < 74 && Math.max(...y) > -36 && Math.min(...y) < 66; }).filter((r) => r.length > 11 || Math.max(...r.map((q) => q[0])) - Math.min(...r.map((q) => q[0])) < 90).map((r) => r.map((q): P2 => [q[0] < -120 ? q[0] + 360 : q[0], q[1]])).map((r) => poly(r.map(at)));
const WAY: P2[] = ([[18.6, -33.6], [24, -24], [30, -13], [34.5, -2], [33.5, 10], [33, 20], [33.2, 28], [35.9, 33.9], [34, 37.6], [28.6, 41], [23, 43.6], [18, 45.2]] as P2[]).map(at);
const wayAt = (u: number): P2 => { const n = WAY.length - 1, k = clamp01(u) * n, i = Math.min(n - 1, Math.floor(k)); return mix(WAY[i], WAY[i + 1], k - i); };
const HOME = at([18, 45.2]), CAPE = at([18.6, -33.6]), LEB = at([35.9, 33.9]);
const Map: React.FC<{ k: number; way: number; children?: React.ReactNode }> = ({ k, way, children }) => <g><g opacity={k}>{AFR.map((d, i) => <Flood key={i} d={d} c="#E2A95C" rim={CREAM} w={5} />)}</g><Ice d={thru(WAY)} w={13} c={SNOW} k={way} />{children}</g>;
const Way: React.FC<Sc> = ({ t, T }) => {
  const a = T.next - 0.35, k = go(t, a, 0.5), n = 15, span = T.roof - T.next, u = clamp01((t - T.next) / span), trip = u * 4, f = trip % 1, p = wayAt(f), q = wayAt(Math.min(1, f + 0.03)), ang = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
  return (
    <Map k={k} way={go(t, T.next - 0.1, 1.3)}>
      <Bead x={HOME[0]} y={HOME[1]} r={19} c={SUN} k={k} /><Bead x={CAPE[0]} y={CAPE[1]} r={19} c={SUN} k={go(t, T.south - 0.2, 0.3)} />
      <Tag x={HOME[0] - 190} y={HOME[1] - 44} k={pop(t, T.next)} size={44}>Խորվաթիա</Tag><Tag x={CAPE[0] - 210} y={CAPE[1] + 6} k={pop(t, T.south - 0.1)} size={44}>Քեյփթաուն</Tag>
      {u < 1 ? <Flyer x={p[0]} y={p[1]} s={0.52} flap={Math.sin(t * 16)} rot={ang < -90 || ang > 90 ? 0 : 0} dir={q[0] < p[0] - 0.5 ? 1 : -1} ring /> : null}
      <Tag x={278} y={800} k={pop(t, T.km - 0.1)} size={60} c={SUN}>{`${(Math.round((14000 * go(t, T.km - 0.1, 1.1)) / 500) * 500).toLocaleString("en-US").replace(",", " ")} կմ`}</Tag>
      {Array.from({ length: n }, (_, i) => <Bead key={i} x={168 + (i % 5) * 50} y={910 + Math.floor(i / 5) * 54} r={17} c={i % 2 ? PINK : SNOW} k={pop(u * n, i + 0.2, 1)} />)}
    </Map>
  );
};

// ---------------------------------------------------------------- Lebanon and the letter
const Leb: React.FC<Sc> = ({ t, T }) => {
  const z = lerp(1, 3.1, go(t, T.let_ - 0.15, 1.2)), c = mix([540, 800], LEB, go(t, T.let_ - 0.15, 1.2)), dark = go(t, T.mil - 0.3, 1);
  return (
    <g>
      <g transform={`translate(540 ${lerp(800, 780, 1)}) scale(${z.toFixed(4)}) translate(${(-c[0]).toFixed(2)} ${(-c[1]).toFixed(2)})`}><Map k={1} way={1}><Ice d={thru(WAY.slice(6, 9))} w={13} c="#5A0A14" k={go(t, T.let_ + 0.5, 0.9)} /></Map></g>
      <rect width={1080} height={1920} fill="#2A0008" opacity={0.5 * dark} />
      {Array.from({ length: 44 }, (_, i) => { const s = T.let_ + 0.3 + i * 0.1, u = (t - s) / 4.6, hit = i % 4 !== 0, die = Math.max(s + 0.9, T.mil + 0.2 + ((i * 7) % 11) * 0.2), dead = hit && t > die, tt = dead ? (die - s) / 4.6 : u; if (u <= 0 || tt >= 1 || tt <= 0) return null; const x = lerp(430, 700, tt) + R(`b${i}`, -190, 190) * 0.8, y = lerp(1180, 380, tt) + R(`c${i}`, -30, 30), fall = dead ? (t - die) * 300 : 0, al = dead ? 1 - clamp01((t - die) / 0.7) : 1; return al <= 0 ? null : <g key={i} opacity={al}><Ice d={`M${(x - 40).toFixed(1)} ${(y - 18 - 16 * Math.sin(t * 14 + i) + fall).toFixed(1)}L${x.toFixed(1)} ${(y + fall).toFixed(1)}L${(x + 40).toFixed(1)} ${(y - 18 - 16 * Math.sin(t * 14 + i) + fall).toFixed(1)}`} w={14} c={dead ? "#FF8A7A" : SNOW} /></g>; })}
      <Tag x={700} y={560} k={pop(t, T.let_ + 0.35)} size={64}>Լիբանան</Tag>
    </g>
  );
};
const LINES = Array.from({ length: 7 }, (_, r) => thru(Array.from({ length: 30 }, (_, i): P2 => [212 + i * (r === 6 ? 12 : 22.4), 560 + r * 84 + (i % 2 ? 12 : -12) * R(`h${r}${i}`, 0.35, 1.1)])));
const Letter: React.FC<Sc> = ({ t, T }) => {
  const w = clamp01((t - T.pen + 0.2) / (T.arr - T.pen - 0.5)), row = Math.min(6, Math.floor(w * 7)), f = w * 7 - row, x = 212 + f * 29 * (row === 6 ? 12 : 22.4), y = 560 + row * 84, k = go(t, T.pen - 0.75, 0.5);
  return <g transform={`translate(0 ${((1 - k) * 700).toFixed(1)}) rotate(-2.5 540 800)`}><Flood d="M150 440H930V1206H150Z" c="#FFFBF2" rim="#F1E3CB" w={14} /><Ice d={zigRound([[176, 466], [540, 466], [904, 466], [904, 820], [904, 1180], [540, 1180], [176, 1180], [176, 820]], 26, 8)} w={7} c="#D9303C" flat />{LINES.map((d, r) => <Ice key={r} d={d} w={7} c="#2B3E73" k={r < row ? 1 : r === row ? f : 0} flat />)}{w < 1 ? <Plume x={x} y={y - 26} rot={24 + 5 * Math.sin(t * 20)} s={1.9} c={INK} /> : null}</g>;
};

// ---------------------------------------------------------------- lost and back
const Lost: React.FC<Sc> = ({ t, T }) => {
  const leave = T.gone - 0.25, yr = clamp01((t - T.year + 0.1) / (T.snd - T.year - 0.5)), c = clatter(t, T.snd - 0.1, 1.9), back = t > T.snd + 0.15, dim = on(t, T.die - 0.4, T.snd, 0.5);
  return (
    <g>
      <Roof t={t} over={<><Away t={t} at={leave} from={N0(-158)} to={[-260, 620]} s={0.98} dir={1} ring dur={2.1} />{back ? <g transform={`translate(${((1 - go(t, T.snd + 0.1, 0.35)) * -420).toFixed(1)} 0)`}><Stork x={N0(-158)[0]} y={N0(0)[1]} s={0.98} dir={-1} ring head={c ? c.head : idle(t, HEADS.rest)} open={c?.open ?? 0} /></g> : null}</>}>
        {t < leave ? <Stork x={-158} y={0} s={0.72} dir={-1} ring droop={1} head={idle(t, HEADS.sad)} eye={Math.sin(t * 3) > 0.4 ? 0 : 1} /> : null}
        <Stork x={156} y={0} s={0.7} hurt={1} dir={1} head={idle(t, t < leave ? HEADS.rest : back ? HEADS.rest : headMix(HEADS.up, HEADS.sad, go(t, T.die, 1.4)))} />
      </Roof>
      <rect width={1080} height={1920} fill="#14052B" opacity={0.46 * dim} />
      <g opacity={on(t, T.year - 0.3, T.snd - 0.05, 0.3)}>{Array.from({ length: 12 }, (_, i) => { const x = 138 + i * 73, y = 372 + 40 * Math.pow((i - 5.5) / 5.5, 2); return <g key={i}><circle cx={x} cy={y} r={25} fill="none" stroke={CREAM} strokeOpacity={0.5} strokeWidth={5} /><Bead x={x} y={y} r={25} c={i < 3 ? PINK : i < 6 ? LEAF : i < 9 ? BEAK : SKY} k={pop(yr * 12, i + 0.1, 0.9)} /></g>; })}</g>
    </g>
  );
};

// ---------------------------------------------------------------- she is not there
const WING = (side: 1 | -1) => Array.from({ length: 9 }, (_, i) => { const u = i / 8, x = side * lerp(120, 306, u), y = lerp(-452, -520, u), l = lerp(190, 330, Math.sin(u * 2.2)), a = side * lerp(0.04, 0.5, u); return { d: thru([[x, y], [x + Math.sin(a) * l * 0.5 + side * 8, y + Math.cos(a) * l * 0.5], [x + Math.sin(a) * l, y + Math.cos(a) * l]]), c: i > 3 ? INK : SNOW, w: 34 }; });
const Wings: React.FC<Sc> = ({ t, T }) => {
  const gone = go(t, T.died - 0.25, 1), w = go(t, T.y28 - 0.2, T.wings - T.y28 + 0.5);
  return (
    <g>
      <rect width={1080} height={1920} fill="#14052B" opacity={0.34} />
      {t < T.y28 + 0.2 ? <g opacity={1 - gone}><Stork x={560} y={1150} s={1.16} hurt={1} head={idle(t, headMix(HEADS.rest, HEADS.sad, go(t, T.dth, 1)))} eye={t > T.died - 0.5 ? 0 : 1} /></g> : null}
      {[0, 1, 2, 3, 4].map((i) => { const u = (t - T.died - 0.1 - i * 0.12) / 2.4; return u > 0 && u < 1 && t < T.eve ? <Plume key={i} x={480 + i * 60 + 46 * Math.sin(u * 6 + i)} y={lerp(900, 360, u)} rot={30 * Math.sin(u * 7 + i)} s={0.52} a={(1 - u) * 0.95} /> : null; })}
      <g opacity={go(t, T.y28 - 0.25, 0.5)}>
        <g transform="translate(540 1180) scale(1.22)">{([1, -1] as const).map((s) => WING(s).map((f, i) => <Ice key={`${s}${i}`} d={f.d} w={f.w} c={f.c} k={go(w, i * 0.07, 0.4)} />))}</g>
        <Man x={540} y={1180} s={1.22} l={[-300, -506]} r={[300, -506]} bendL={-1} bendR={1} look={[0, 0.9]} tilt={0} smile={0.7} />
        <Stork x={560} y={1196} s={0.72} hurt={1} head={idle(t, HEADS.up)} />
      </g>
    </g>
  );
};
const Bench: React.FC<Sc> = ({ t, T }) => {
  const a = T.eve - 1.1, inn = go(t, a, 1.6), out = go(t, T.no + 1.15, 1.9), x = lerp(lerp(1250, 720, inn), 1260, out), walking = (inn > 0 && inn < 0.99) || (out > 0 && out < 0.99), look = go(t, T.no - 0.9, 0.5);
  return (
    <g>
      <rect width={1080} height={1920} fill="#1A0A35" opacity={0.5} /><Sun x={840} y={lerp(560, 760, go(t, a, 5))} t={t} r={64} k={1} />
      <Meadow y={1196} k={1} id="be" />
      <Ice d="M120 1010H520" w={26} c={BROWN} /><Ice d="M120 1092H520" w={30} c={BROWN} /><Ice d="M150 1092V1206M490 1092V1206" w={22} c="#6E3917" />
      <Man x={320} y={1176} s={1.0} sit={0.6} look={[lerp(0.9, 0.5, look), lerp(0.1, 0.5, look)]} l={[-64, -254]} r={[64, -254]} smile={-0.35} tilt={lerp(0, 6, go(t, T.no - 0.1, 0.5))} blink={Math.sin(t * 1.4) > 0.97 ? 1 : 0} />
      <Ice d="M282 1092L250 1100L246 1182M358 1092L392 1100L396 1182" w={54} c={JEANS} />
      <Stork x={x} y={1206} s={0.92} dir={out > 0.02 ? -1 : 1} ring walk={walking ? t * 1.9 : undefined} head={idle(t, out > 0.02 ? HEADS.sad : headMix(HEADS.rest, HEADS.down, look * (1 - go(t, T.no + 0.5, 0.5))))} />
      <Say x={500} y={500} k={on(t, T.no - 0.1, T.no + 2.4)} size={84}>«Չկա, Կլեպո»</Say>
    </g>
  );
};

// ---------------------------------------------------------------- the apple tree
const Tree: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => <g><Ice d={thru([[x - 12, y], [x - 4, y - 150], [x - 26, y - 300]])} w={46} c={BROWN} k={go(k, 0, 0.5)} /><Ice d={thru([[x - 8, y - 170], [x + 70, y - 270], [x + 130, y - 330]])} w={26} c={BROWN} k={go(k, 0.2, 0.4)} /><Ice d={thru([[x - 12, y - 210], [x - 96, y - 300], [x - 150, y - 340]])} w={24} c={BROWN} k={go(k, 0.25, 0.4)} />
  {Array.from({ length: 84 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i / 84), px = x - 10 + 262 * r * Math.cos(a), py = y - 440 + 196 * r * Math.sin(a), q = go(k, 0.35 + i * 0.006, 0.14); return R(`tr${i}`, 0, 1) > 0.5 ? <Flower key={i} x={px} y={py} r={33 + 6 * Math.sin(i)} c={i % 4 === 1 ? "#FFD3E0" : SNOW} mid={SUN} k={q} n={5} rot={i * 31 + 3 * Math.sin(t + i)} /> : <Leaf key={i} x={px} y={py} l={74} rot={i * 47} k={q} />; })}</g>;
const Nesting: React.FC<Sc> = ({ t, T }) => { const c = clatter(t, T.har + 0.35, 1.5); return <Roof t={t} k={1} over={<Tag x={770} y={420} k={pop(t, T.har - 0.1)} size={96}>Հարս</Tag>}><Stork x={-158} y={0} s={0.73} dir={-1} ring head={c ? c.head : idle(t, HEADS.rest)} open={c?.open ?? 0} /><Stork x={156} y={0} s={0.7} dir={1} head={idle(t, headMix(HEADS.rest, HEADS.up, go(t, T.har, 0.6)), 2)} /></Roof>; };
const Apple: React.FC<Sc> = ({ t, T }) => {
  const a = T.walk - 0.1, k = go(t, a - 0.2, 1.5), u = clamp01((t - a) / (T.bur - a - 0.3)), w = u < 1 && u > 0 ? t * 2.1 : undefined, mx = lerp(-60, 430, smooth(u) * 0.35 + u * 0.65), sx = lerp(-330, 196, smooth(u) * 0.35 + u * 0.65), bow = go(t, T.bur - 0.3, 0.9);
  return (
    <g transform={`translate(540 860) scale(${(1 + 0.07 * go(t, T.bur - 0.4, 2)).toFixed(4)}) translate(-540 -860)`}>
      <Cloud x={230 + t * 4} y={450} s={0.7} k={k} /><Tree x={776} y={1190} k={k} t={t} /><Meadow y={1196} k={k} id="ap" />
      {Array.from({ length: 16 }, (_, i) => { const q = ((t * 0.17 + R(`p${i}`, 0, 1)) % 1); return <ellipse key={i} cx={620 + R(`q${i}`, 0, 380) + 50 * Math.sin(q * 8 + i)} cy={lerp(800, 1210, q)} rx={11} ry={7} fill={i % 3 ? "#FFE3EC" : SNOW} opacity={go(t, T.tree, 0.6) * (1 - go(q, 0.88, 0.12))} transform={`rotate(${i * 40 + t * 60} ${620} ${900})`} />; })}
      <g transform={`translate(716 1172) scale(${pop(t, T.bur - 0.2).toFixed(3)})`}><Flood d={poly(heart(0, 0, 4.3, 50))} c="#D9202E" rim={CREAM} w={9} /><Bead x={0} y={-2} r={9} c={CREAM} /></g>
      <Man x={mx} y={1212} s={0.98} walk={w} look={[0.5, lerp(0.1, 0.9, bow)]} tilt={7 * bow} smile={0.2} /><Stork x={sx} y={1210} s={0.86} dir={-1} ring walk={w} head={idle(t, headMix(HEADS.rest, HEADS.down, bow))} />
    </g>
  );
};

// ---------------------------------------------------------------- he came; the heart closes
const HEART = heart(540, 830, 31, 120);
const Closing: React.FC<Sc> = ({ t, T }) => {
  const c = clatter(t, T.last + 0.5, 1.7), h = go(t, T.main - 0.35, 1.5), z = lerp(1, 0.56, h);
  return (
    <g>
      <g opacity={1 - go(t, T.main + 0.2, 0.7)} transform={`translate(540 ${lerp(800, 800, h)}) scale(${z.toFixed(4)}) translate(-540 -800)`}>
        <Yard t={t} k={1} id="y" man={<Waiter t={t} up={1 - 0.8 * go(t, T.last - 0.1, 0.5)} x={230} />}><Land t={t} at={T.last + 0.35} from={[1260, 300]} to={[640, 1222]} s={1.0} dur={1.6} head={c ? c.head : idle(t, HEADS.rest)} open={c?.open ?? 0} /></Yard>
        <Tag x={560} y={470} k={pop(t, T.n25 - 0.1)} size={74} c={SUN}>25-րդ անգամ</Tag>
      </g>
      {h > 0 ? <g><Ice d={zigRound(HEART, 32, 15)} w={17} k={go(t, T.main - 0.3, 1.5)} /><Ice d={thru(heart(540, 830, 27.2, 80), true)} w={7} c={SKY} k={go(t, T.main, 1.4)} flat />
        {([[300, 500, 52, PINK], [780, 500, 52, PINK], [404, 470, 32, SUN], [676, 470, 32, SUN], [540, 1186, 56, SNOW], [416, 1108, 38, SKY], [664, 1108, 38, SKY]] as const).map(([x, y, r, col], i) => <Flower key={i} x={x} y={y} r={r} c={col} mid={i % 2 ? CREAM : SUN} k={pop(t, T.main + 0.45 + i * 0.09)} rot={i * 20} />)}
        {([[470, 1186, 170], [610, 1186, 10], [250, 486, 170], [830, 486, 10]] as const).map(([x, y, r], i) => <Leaf key={i} x={x} y={y} l={70} rot={r} k={pop(t, T.main + 0.8 + i * 0.08)} />)}</g> : null}
    </g>
  );
};
/** a photograph in the mirror of the heart */
const Mirror: React.FC<{ src: string; k: number; x: number; y: number; w: number; h: number; pos?: string; zoom?: number }> = ({ src, k, x, y, w, h, pos = "50% 50%", zoom = 1 }) => k <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, overflow: "hidden", borderRadius: 10, opacity: clamp01(k * 1.6), transform: `scale(${Math.min(1.04, 0.86 + 0.14 * k)})`, background: "#000" }}><Img src={staticFile(`storks/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom})`, transformOrigin: pos }} /></div>
);
const Frame: React.FC<{ k: number; x: number; y: number; w: number; h: number }> = ({ k, x, y, w, h }) => { const a = w / 2 + 6, b = h / 2 + 6, L = 46; return <g transform={`translate(${x} ${y})`}><Ice d={zigRound([[-a, -b], [0, -b], [a, -b], [a, 0], [a, b], [0, b], [-a, b], [-a, 0]], 24, 9)} w={14} k={k} />{([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([p, q], i) => <Ice key={i} d={`M${p * a} ${q * b}C${p * (a + L)} ${q * (b - 6)} ${p * (a + L)} ${q * (b + L)} ${p * (a + 4)} ${q * (b + L - 4)}C${p * (a - 8)} ${q * (b + 24)} ${p * (a - 4)} ${q * (b + 10)} ${p * a} ${q * b}`} w={10} k={go(k, 0.6, 0.4)} flat />)}</g>; };

const Title: React.FC<{ a: string; b: string; k: number }> = ({ a, b, k }) => k <= 0.01 ? null : (
  <g opacity={clamp01(k * 1.5)} transform={`translate(0 ${((1 - clamp01(k)) * -20).toFixed(1)})`}><text x={540} y={232} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={Math.min(96, 1500 / a.length)} fill={SNOW} stroke="rgba(60,0,8,0.75)" strokeWidth={15} strokeLinejoin="round" paintOrder="stroke">{a}</text><g transform="translate(540 318)"><Flood d={`M${-b.length * 29 - 40} -52H${b.length * 29 + 40}V52H${-b.length * 29 - 40}Z`} c={SNOW} rim={SNOW} w={18} /><text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={Math.min(88, 1300 / b.length)} fill="#B3121F">{b}</text></g></g>
);

const Page: React.FC = () => (
  <g><Ice d={zigRound([[30, 30], [540, 30], [1050, 30], [1050, 960], [1050, 1890], [540, 1890], [30, 1890], [30, 960]], 34, 11)} w={13} />
    <Ice d={spiral(122, 1700, 58, 2.3, 1)} w={9} c={SKY} flat /><Ice d={spiral(958, 1700, 58, 2.3, -1, Math.PI)} w={9} c={SKY} flat />
    {([[150, 1830, -24], [930, 1830, 204], [250, 1812, -8], [830, 1812, 188], [440, 1836, 10], [640, 1836, 170]] as const).map(([x, y, r], i) => <Leaf key={i} x={x} y={y} l={74} rot={r} />)}
    <Flower x={110} y={1812} r={46} c={PINK} mid={SUN} /><Flower x={970} y={1812} r={46} c={PINK} mid={SUN} /><Flower x={372} y={1826} r={30} c={SNOW} mid={SUN} /><Flower x={708} y={1826} r={30} c={SNOW} mid={SUN} /><Flower x={540} y={1814} r={40} c={SUN} mid={CREAM} /></g>
);
const up = (El: React.FC<Sc>, z: number): React.FC<Sc> => { const Up: React.FC<Sc> = (p) => <g transform={`translate(540 1226) scale(${z}) translate(-540 -1226)`}><El {...p} /></g>; return Up; };
const PondUp = up(Pond, 1.22), RoomUp = up(Room, 1.06), SeasonsUp = up(Seasons, 1.07), BenchUp = up(Bench, 1.16), AppleUp = up(Apple, 1.1);

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = useMemo(() => times(S), [S]), A = { t, T }, again = t > T.end - 0.05;
  const part = (a: number, b: number, El: React.FC<Sc>, d = 0.3) => { const o = on(t, a, b, d); return o > 0.004 ? <g opacity={o}><El {...A} /></g> : null; };
  const pres = on(t, T.arr - 0.15, T.lst, 0.35), real = go(t, T.main + 0.5, 0.8) * (again ? 1 - go(t, T.end, 0.35) : 1);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#8E1420" }}>
      <Img src={staticFile("storks/ground.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
      <svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, display: "block" }}>
        <Page />
        {t < T.yard ? <g opacity={1 - go(t, T.yard - 0.3, 0.3)}><Family {...A} /></g> : null}
        {part(T.yard - 0.1, T.mal, Hook)}{part(T.mal, T.afr, PondUp)}{part(T.afr, T.tv - 0.15, RoomUp)}{part(T.tv - 0.15, T.klp, TvRoom)}{part(T.klp, T.bck, Klep)}{part(T.bck, T.next - 0.35, SeasonsUp)}{part(T.next - 0.35, T.let_, Way, 0.4)}
        {part(T.let_, T.pen - 0.4, Leb, 0.1)}{part(T.pen - 0.6, T.arr, Letter)}{part(T.lst, T.dth, Lost)}{part(T.dth, T.eve - 1.0, Wings)}{part(T.eve - 1.0, T.app, BenchUp)}{part(T.app, T.walk - 0.1, Nesting)}{part(T.walk - 0.1, T.clo, AppleUp)}
        {t > T.clo - 0.2 ? <g opacity={go(t, T.clo - 0.15, 0.3) * (1 - go(t, T.end, 0.35))}><Closing {...A} /></g> : null}
        {again ? <g opacity={go(t, T.end + 0.15, 0.4)}><Family t={0} T={T} again /></g> : null}
      </svg>
      <Mirror src="president.jpg" k={pres} x={540} y={800} w={860} h={640} pos="52% 40%" zoom={1 + 0.06 * go(t, T.arr, 4)} />
      <Mirror src="walk.jpg" k={real} x={540} y={788} w={770} h={431} pos="60% 0%" zoom={1 + 0.05 * go(t, T.main + 0.5, 5)} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {pres > 0.01 ? <g opacity={pres}><Frame k={go(t, T.arr - 0.1, 0.9)} x={540} y={800} w={860} h={640} /><Tag x={540} y={1168} k={pop(t, T.arr + 0.5)} size={46}>Լիբանանի նախագահը՝ փետուրով</Tag></g> : null}
        {real > 0.01 ? <g opacity={real}><Frame k={go(t, T.main + 0.4, 0.9)} x={540} y={788} w={770} h={431} /></g> : null}
        <Title a="Չորրորդ որդին" b="արագիլ է" k={again ? go(t, T.end + 0.25, 0.4) : 1 - go(t, T.mal - 0.45, 0.35)} /><Title a="Կարևորը՝" b="եկել է" k={go(t, T.main + 0.1, 0.5) * (1 - go(t, T.end - 0.05, 0.3))} />
      </svg>
    </div>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.stork - 0.1, name: "clatter" }, { t: T.yard - 0.1, name: "swish" }, { t: T.q - 0.1, name: "pluck2" }, { t: T.hunt + 0.1, name: "thud" }, { t: T.cant + 0.1, name: "whoosh" }, { t: T.name - 0.1, name: "chime", gain: 0.2 },
    { t: T.build - 0.1, name: "pop" }, { t: T.heat - 0.1, name: "tick" }, { t: T.aqua - 0.1, name: "pluck3" }, { t: T.klp + 1.1, name: "whoosh" }, { t: T.kl + 0.15, name: "clatter", gain: 0.26 }, { t: T.chicks - 0.1, name: "pop" }, { t: T.chicks + 0.14, name: "pop" }, { t: T.chicks + 0.38, name: "pop" }, { t: T.fly, name: "whoosh" },
    { t: T.came + 0.4, name: "clatter", gain: 0.24 }, { t: T.next - 0.2, name: "swish" }, { t: T.km - 0.1, name: "ding", gain: 0.2 }, { t: T.kill - 0.4, name: "thud", gain: 0.13 }, { t: T.pen - 0.5, name: "swish" }, { t: T.arr - 0.1, name: "chime" }, { t: T.gone - 0.2, name: "whoosh" },
    { t: T.snd - 0.15, name: "clatter", gain: 0.34 }, { t: T.y28 - 0.1, name: "strum", gain: 0.14 }, { t: T.har - 0.1, name: "pop" }, { t: T.bur - 0.1, name: "pluck1" }, { t: T.last + 0.5, name: "clatter", gain: 0.26 }, { t: T.main - 0.1, name: "strum", gain: 0.16 },
  ];
};
export const STORKS: StudioDef = { id: "Storks", short: "storks", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"], card: "over", hold: HOLD };
export { Family, Title as StorkTitle, SKIN, STRAW };
