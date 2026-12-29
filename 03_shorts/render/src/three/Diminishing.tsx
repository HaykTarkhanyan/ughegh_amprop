// Diminishing returns, in life (03_shorts/diminishing_returns/). No 3D: a flat printed travel poster, the road to Gyumri. One picture for every example: equal steps that lift you less each time.
// One colour one meaning: teal = the step you add, orange = what you win, red = the price. The dark ground below keeps the white captions readable. A new beat drives in from the right. Used for this Short only.
import React from "react";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/diminishing_returns.json";

type P2 = [number, number];
const INK = "#2B1B38", CREAM = "#FFF3DF", PEACH = "#FFD3AE", ORANGE = "#FF7A1A", RED = "#D9292B", TEAL = "#12807B", PLUM = "#6B4C86", PLUM2 = "#593D73", MIST = "#D9C6D6", WHITE = "#FFFDF7", PINK = "#FFA3B3", FOLD = "#EC7C93", GREY = "#CDBFC4";
const GY = 1200; // the ground line

const times = (S: Timeline) => ({
  n60: S.at("hook", "60"), n80: S.at("hook", "80"), half: S.at("hook", "կես"), add1: S.at("hook", "20", 0), n18: S.at("hook", "18"), add2: S.at("hook", "20", 1), n12: S.at("hook", "12", 1),
  price: S.beat("price").start, gain: S.at("price", "շահածդ"), less: S.at("price", "քչանում"), cost: S.at("price", "Իսկ"), law: S.at("price", "օրենքն"), brake: S.at("price", "արգելակելիս"), late: S.at("price", "ուշ"),
  name: S.beat("name").start, econ: S.at("name", "տնտեսագետներից"), same: S.at("name", "նույն"), start: S.at("name", "սկիզբը"), then: S.at("name", "հետո"), few: S.at("name", "քիչ"),
  words: S.beat("words").start, w1000: S.at("words", "1000"), w80: S.at("words", "80"), second: S.at("words", "Երկրորդ"), w9: S.at("words", "9"), third: S.at("words", "երրորդը"), w4: S.at("words", "4"), equal: S.at("words", "Նույնքան"), rare: S.at("words", "հազվադեպ"),
  practice: S.beat("practice").start, p3: S.at("practice", "3"), p9: S.at("practice", "9"), week1: S.at("practice", "Մեկ"), same1: S.at("practice", "գրեթե"), week4: S.at("practice", "4"), x3: S.at("practice", "Երեք"), none: S.at("practice", "չերևաց"),
  todo: S.beat("todo").start, exam: S.at("todo", "քննությունը"), lists: S.at("todo", "բառեր"), ahead: S.at("todo", "պարզ"), w9b: S.at("todo", "9"), shrank: S.at("todo", "փոքրացել"), long: S.at("todo", "Երկար"), other: S.at("todo", "մնացած"), n27: S.at("todo", "27"), bit: S.at("todo", "քիչ"),
  turn: S.beat("turn").start, look: S.at("turn", "Նայիր"), eight: S.at("turn", "8", 0), who: S.at("turn", "ո", 0), what: S.at("turn", "ի", 0), small: S.at("turn", "փոքր"), nobody: S.at("turn", "ոչ"), big: S.at("turn", "Մեկ"), more: S.at("turn", "որքան"), better: S.at("turn", "այնքան"), end: S.at("turn", "Մինչև"),
  close: S.beat("closing").start, ask: S.at("closing", "հարցրու"), goal: S.at("closing", "նպատակիդ"), stop: S.at("closing", "կանգ"), notYet: S.at("closing", "Չես"), go: S.at("closing", "շարունակիր"), gyumri: S.at("closing", "Գյումրին"), fin: S.beat("closing").end,
});
type T = ReturnType<typeof times>;

// ---------------------------------------------------------------- small pieces
const G: React.FC<{ x?: number; y?: number; s?: number; r?: number; o?: number; children: React.ReactNode }> = ({ x = 0, y = 0, s = 1, r = 0, o = 1, children }) =>
  s <= 0.001 || o <= 0 ? null : <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>{children}</g>;
const L: React.FC<{ d: string; w?: number; c?: string; fill?: string; on?: number; o?: number }> = ({ d, w = 8, c = INK, fill = "none", on = 1, o = 1 }) =>
  on <= 0 ? null : <path d={d} fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} {...(on < 1 ? { pathLength: 1, strokeDasharray: `${on} 2` } : {})} />;
const Tx: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number; a?: "middle" | "start" | "end"; edge?: string; children: React.ReactNode }> = ({ x, y, s = 48, c = INK, o = 1, a = "middle", edge, children }) =>
  o <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontSize={s} fontWeight={850} fill={c} textAnchor={a} opacity={o} {...(edge ? { stroke: edge, strokeWidth: s * 0.2, strokeLinejoin: "round" as const, style: { paintOrder: "stroke" } } : {})}>{children}</text>;
const Box: React.FC<{ x: number; y: number; w: number; h: number; c: string; r?: number; o?: number }> = ({ x, y, w, h, c, r = 10, o = 1 }) => w <= 0 || h <= 0 ? null : <rect x={x} y={y} width={w} height={h} rx={Math.min(r, w / 2, h / 2)} fill={c} opacity={o} />;
const P = (t: number, a: number) => Math.min(1.08, pop(t, a, 9, 0.4));

// ---------------------------------------------------------------- the brain of the channel, in flat colours; the origin is between its feet, about 250 high
type Face = "happy" | "flat" | "tired" | "worry" | "o" | "calm";
const BUMPS: [number, number, number][] = [[-76, 12, 44], [-50, -36, 43], [4, -56, 46], [58, -36, 43], [82, 12, 42], [50, 46, 43], [-4, 52, 45], [-54, 48, 41], [0, 0, 72]];
const Brn: React.FC<{ x: number; y: number; s?: number; r?: number; face?: Face; look?: P2; lh?: P2; rh?: P2; walk?: number; legs?: "stand" | "sit" | "none"; glasses?: boolean; t?: number }> = ({ x, y, s = 1, r = 0, face = "happy", look = [0, 0], lh = [-140, 30], rh = [140, 30], walk, legs = "stand", glasses, t = 0 }) => {
  const a = walk === undefined ? 0 : Math.sin(walk) * 26, blink = t % 3.1 > 2.98 && face !== "calm" ? 0.1 : 1, ey = -8 + look[1] * 6, ex = look[0] * 7, shut = face === "calm";
  return (
    <G x={x} y={y} s={s} r={r}>
      {legs === "stand" ? [-1, 1].map((k) => <L key={k} d={`M${k * 34},-80 Q${k * 36 + a * k},-40 ${k * 36 + a * k},-6 h${16}`} w={9} />) : legs === "sit" ? [-1, 1].map((k) => <L key={k} d={`M${k * 30},-70 Q${k * 70 + 20},-60 ${k * 40 + 50},-6 h20`} w={9} />) : null}
      <G y={-150 + Math.abs(a) * 0.12}>
        <L d={`M-104,16 Q${(-104 + lh[0]) / 2 - 22},${(16 + lh[1]) / 2 + 18} ${lh[0]},${lh[1]}`} w={9} /><L d={`M108,16 Q${(108 + rh[0]) / 2 + 22},${(16 + rh[1]) / 2 + 18} ${rh[0]},${rh[1]}`} w={9} />
        {[lh, rh].map((h, i) => <circle key={i} cx={h[0]} cy={h[1]} r={10} fill={INK} />)}
        {BUMPS.map(([cx, cy, q], i) => <circle key={i} cx={cx} cy={cy} r={q} fill={PINK} />)}
        <L d="M-2,-100 q-10,24 6,40 M-84,-22 q20,-12 34,2 M88,-20 q-20,-10 -32,6 M-52,-66 q14,2 18,18 M56,-68 q-16,4 -16,20 M-96,34 q16,-10 26,2 M98,38 q-16,-10 -28,4 M-40,76 q8,-14 24,-10 M30,80 q6,-16 22,-12" c={FOLD} w={6} />
        {[-1, 1].map((k) => shut ? <L key={k} d={`M${k * 32 - 13},${ey} q13,12 26,0`} w={6} /> : <g key={k}><ellipse cx={k * 32 + ex} cy={ey} rx={10} ry={11 * blink} fill={INK} />{face === "tired" ? <L d={`M${k * 32 - 15},${ey - 9} h30`} w={6} /> : face === "worry" ? <L d={`M${k * 32 - 14},${ey - 24 + k * 5} l28,${k * -10 * -1}`} w={5} /> : null}</g>)}
        <L w={6} fill={face === "o" ? INK : "none"} d={{ happy: "M-20,20 q20,22 40,0", calm: "M-16,22 q16,14 32,0", flat: "M-16,28 h32", tired: "M-18,32 q18,-12 36,0", worry: "M-20,30 q10,-10 20,0 t20,0", o: "M0,18 a9,11 0 1 0 0.1,0 Z" }[face]} />
        {glasses ? <><L d="M-54,-10 a22,22 0 1 0 44,0 a22,22 0 1 0 -44,0 M10,-10 a22,22 0 1 0 44,0 a22,22 0 1 0 -44,0 M-10,-12 q10,-8 20,0" w={6} /><L d="M0,66 l-16,16 l16,50 l16,-50 Z" fill={INK} w={4} /></> : null}
        {face === "tired" ? <path d="M104,-66 q18,26 0,36 q-18,-10 0,-36 Z" fill="#8FD0E8" /> : null}
      </G>
    </G>
  );
};
// a square little car, wheels on y = 0, about 330 long; the brain is too big for it and looks out of the roof
const Car: React.FC<{ x: number; y: number; s?: number; roll?: number; tilt?: number; face?: Face; look?: P2; driver?: boolean; t?: number }> = ({ x, y, s = 1, roll = 0, tilt = 0, face = "happy", look = [0.8, 0], driver = true, t = 0 }) => (
  <G x={x} y={y} s={s}>
    <G r={tilt}>
      {driver ? <Brn x={-6} y={-62} s={0.86} legs="none" face={face} look={look} lh={[-120, 60]} rh={[96, 74]} t={t} /> : null}
      <path d="M-168,-34 L-168,-92 Q-166,-104 -152,-106 L-98,-110 L-72,-162 L66,-162 L104,-108 L158,-98 Q170,-94 170,-78 L170,-34 Z" fill={WHITE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-80,-110 L-60,-148 L-8,-148 L-8,-110 Z M8,-110 L8,-148 L58,-148 L84,-110 Z" fill="#9FD3D6" /><path d="M-168,-74 H170" stroke={INK} strokeWidth={5} /><rect x={150} y={-90} width={20} height={16} fill="#FFD84A" /><rect x={-168} y={-92} width={12} height={18} fill={RED} /><path d="M16,-92 h26 M-70,-92 h26" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </G>
    {[-98, 100].map((k) => <G key={k} x={k} y={-34} r={roll}><circle r={36} fill={INK} /><circle r={17} fill={GREY} /><path d="M-15,0 H15 M0,-15 V15" stroke={INK} strokeWidth={5} /></G>)}
  </G>
);
const Cow: React.FC<{ x: number; y: number; s?: number; scared?: number }> = ({ x, y, s = 1, scared = 0 }) => (
  <G x={x} y={y - 14 * scared} s={s}><path d="M-60,-40 V0 M-30,-40 V0 M34,-40 V0 M62,-40 V0" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M-78,-112 Q-80,-34 -60,-32 H64 Q84,-34 82,-112 Q0,-126 -78,-112 Z" fill={WHITE} stroke={INK} strokeWidth={7} /><path d="M-20,-117 q34,-4 44,0 q6,40 -20,38 q-30,-4 -24,-38 Z M46,-60 q26,-14 34,0 l-6,26 h-24 Z" fill={INK} />
    <path d="M82,-106 q16,30 6,60" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" /><path d="M-134,-146 h58 q12,60 -14,76 h-30 q-26,-16 -14,-76 Z" fill={WHITE} stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M-136,-146 l-20,-12 M-74,-146 l20,-12 M-126,-150 l-6,-24 M-84,-150 l6,-24" stroke={INK} strokeWidth={7} strokeLinecap="round" /><rect x={-128} y={-92} width={46} height={24} rx={11} fill={PINK} />{[-118, -92].map((k) => <circle key={k} cx={k} cy={-122} r={5 + 3 * scared} fill={INK} />)}</G>
);
const Rooster: React.FC<{ x: number; y: number; s?: number; crow?: number }> = ({ x, y, s = 1, crow = 0 }) => (
  <G x={x} y={y} s={s}><path d="M-20,-60 V0 h20 M24,-60 V0 h20" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /><path d="M-70,-120 Q-160,-150 -150,-236 Q-112,-222 -96,-190 Q-100,-240 -64,-262 Q-40,-200 -40,-150 Z" fill={INK} /><path d="M-84,-130 Q-80,-50 0,-48 Q74,-50 76,-130 Q80,-200 60,-250 Q30,-280 8,-246 Q0,-180 -30,-158 Q-60,-150 -84,-130 Z" fill={ORANGE} /><path d="M-40,-120 q30,40 70,4" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <G x={36} y={-250} r={-18 * crow}><path d="M-26,-20 q-10,-34 8,-28 q2,-26 20,-10 q16,-22 24,4 q16,0 4,30 Z" fill={RED} /><circle r={34} fill={ORANGE} /><path d={`M28,-14 L74,${-10 - 16 * crow} L30,2 Z M28,4 L66,${10 + 16 * crow} L26,16 Z`} fill="#FFD84A" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><circle cx={8} cy={-8} r={6} fill={INK} /><path d="M20,24 q14,18 0,30 q-16,-10 0,-30 Z" fill={RED} /></G></G>
);
const Sheet: React.FC<{ x: number; y: number; s?: number; r?: number; done?: number }> = ({ x, y, s = 1, r = 0, done = 1 }) => <G x={x} y={y} s={s} r={r}><rect x={-46} y={-60} width={92} height={120} rx={8} fill={WHITE} stroke={TEAL} strokeWidth={8} /><path d="M-26,-34 h30 M-26,-12 h52 M-26,8 h40" stroke={GREY} strokeWidth={7} strokeLinecap="round" /><L d="M-22,34 l14,14 l28,-30" c={TEAL} w={9} on={done} /></G>;
const Books: React.FC<{ x: number; y: number; s?: number; label?: string }> = ({ x, y, s = 1, label = "1000" }) => <G x={x} y={y} s={s}><Box x={-86} y={-36} w={172} h={36} c={TEAL} r={6} /><Box x={-78} y={-74} w={160} h={36} c="#0C625E" r={6} /><Box x={-84} y={-140} w={166} h={64} c={TEAL} r={6} /><path d="M66,-28 h12 M66,-20 h12 M62,-66 h12 M62,-58 h12" stroke={WHITE} strokeWidth={4} /><Tx x={0} y={-92} s={50} c={WHITE}>{label}</Tx></G>;
const Sign: React.FC<{ x: number; y: number; s?: number; n: string }> = ({ x, y, s = 1, n }) => <G x={x} y={y} s={s}><rect x={-7} y={-150} width={14} height={150} fill={INK} /><circle cy={-220} r={92} fill={RED} /><circle cy={-220} r={68} fill={WHITE} /><Tx x={0} y={-192} s={80}>{n}</Tx></G>;
const Town: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const house = (hx: number, w: number, h: number, c: string) => <g key={hx}><rect x={hx} y={-h} width={w} height={h} fill={c} /><path d={`M${hx - 10},${-h} h${w + 20} l-14,-34 h${-w + 8} Z`} fill={INK} />{[0.28, 0.72].map((k) => <path key={k} d={`M${hx + w * k - 15},${-h + 92} v-34 a15,15 0 0 1 30,0 v34 Z`} fill="#FFD84A" />)}</g>;
  return <G x={x} y={y} s={s}><path d="M96,0 V-190 h36 V-262 L186,-330 L240,-262 V-190 h36 V0 Z" fill="#8C3F3A" /><path d="M126,-262 L186,-344 L246,-262 Z M86,-190 h200 l-16,-24 h-168 Z" fill={INK} /><path d="M186,-344 v-40 M172,-370 h28" stroke={INK} strokeWidth={8} /><path d="M164,0 v-60 a22,22 0 0 1 44,0 V0 Z M176,-220 v-22 a10,10 0 0 1 20,0 v22 Z" fill="#FFD84A" />{house(-110, 180, 150, "#A8504A")}{house(300, 190, 170, "#5C4450")}</G>;
};
const Flag: React.FC<{ x: number; y: number; s?: number; t: number; c?: string }> = ({ x, y, s = 1, t, c = ORANGE }) => <G x={x} y={y} s={s}><rect x={-5} y={-190} width={10} height={190} fill={INK} /><path d={`M5,-188 q40,${-14 + 8 * Math.sin(t * 4)} 74,0 t40,4 v66 q-30,${8 + 8 * Math.sin(t * 4 + 1)} -60,-4 t-54,2 Z`} fill={c} /></G>;
const Cup: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => <G x={x} y={y} s={s}><path d="M-26,-40 h52 q0,40 -16,40 h-20 q-16,0 -16,-40 Z" fill={WHITE} stroke={INK} strokeWidth={6} /><path d={`M-8,-54 q${8 * Math.sin(t * 3)},-14 0,-28 M10,-54 q${-8 * Math.sin(t * 3)},-14 0,-28`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" /></G>;

// ---------------------------------------------------------------- the poster
const DOTS = Array.from({ length: 9 }, (_, j) => Array.from({ length: 28 }, (_, i) => <circle key={`${i}-${j}`} cx={i * 40 + (j % 2) * 20} cy={1010 - j * 36} r={12 - j * 1.35} fill={PEACH} />));
// mount Aragats with its four tops, seen from the road to Gyumri
// ploughed rows below the road: something to stand on, but quiet, because the captions lie on it
const FIELD = (y: number, dx: number) => <g fill="none" stroke={PLUM2} strokeWidth={10} strokeLinecap="round">{Array.from({ length: 15 }, (_, i) => { const x = 540 + (i - 7) * 150 - ((dx * 0.5) % 150); return <path key={i} d={`M${540 + (x - 540) * 0.7},${y + 130} L${540 + (x - 540) * 2.3},1940`} strokeDasharray={`${70 + (i % 3) * 30} 46`} />; })}</g>;
const Poster: React.FC<{ quiet?: number; dx?: number; sun?: boolean }> = ({ quiet = 0, dx = 0, sun = true }) => <>
  <rect width={1080} height={1920} fill={CREAM} />{DOTS}
  {sun ? <circle cx={850 - dx * 0.02} cy={560} r={120} fill={PEACH} opacity={1 - 0.6 * quiet} /> : null}
  <g opacity={1 - 0.72 * quiet}><path transform={`translate(${-dx * 0.05} 0)`} d={`M-80,${GY} L120,1060 L300,930 L372,868 L412,892 L470,812 L520,860 L584,826 L640,896 L716,872 L800,960 L980,1080 L1300,${GY} Z`} fill={MIST} /><path transform={`translate(${-dx * 0.05} 0)`} d="M372,868 L412,892 L470,812 L520,860 L584,826 L640,896 L600,884 L570,904 L530,888 L480,910 L440,900 L330,908 Z" fill={WHITE} />
    <path transform={`translate(${-((dx * 0.2) % 1080)} 0)`} d={`M-40,${GY} Q160,1050 380,1130 T820,1110 T1240,1130 T1660,1090 T2300,1130 V${GY} Z`} fill="#C9A3B4" /></g>
  <rect y={GY} width={1080} height={1920 - GY} fill={PLUM} />{FIELD(GY, dx)}<path d={`M0,${GY} H1080`} stroke={INK} strokeWidth={8} />
</>;
const Road: React.FC<{ dx: number; y?: number }> = ({ dx, y = GY }) => <><rect y={y} width={1080} height={92} fill={INK} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 160 - (dx % 160)} y={y + 40} width={84} height={10} fill={CREAM} />)}</>;

// ---------------------------------------------------------------- hook: how long 120 km take
const KM = [60, 80, 100, 120], MIN = [120, 90, 72, 60], PX = 4.5, X0 = 300, ROW = (i: number) => 392 + i * 122, HRS = ["2 ժամ", "1 ժ 30 ր", "1 ժ 12 ր", "1 ժամ"];
const Rows: React.FC<{ on: number[]; t: number; add: number[] }> = ({ on, add, t }) => <>{KM.map((v, i) => {
  const o = on[i], y = ROW(i), w = MIN[i] * PX, g = i ? (MIN[i - 1] - MIN[i]) * PX : 0;
  return <g key={v} opacity={Math.max(0.16, clamp01(o * 2))}>
    <Tx x={150} y={y + 58} s={62} a="end" c={TEAL}>{v}</Tx><Tx x={162} y={y + 56} s={32} a="start" c={TEAL}>կմ/ժ</Tx>
    <Box x={X0} y={y} w={w} h={80} c={PLUM2} /><Tx x={X0 + 24} y={y + 55} s={42} a="start" c={WHITE} o={o > 0 ? clamp01(o * 2 - 1) : 0}>{HRS[i]}</Tx>
    {i ? <g><Box x={X0 + w + 4} y={y - 6 * (1 - o)} w={g - 4} h={80} c={ORANGE} /><Tx x={X0 + w + g / 2} y={y + 56} s={i === 3 ? 40 : 46} c={WHITE}>{o > 0.3 ? MIN[i - 1] - MIN[i] : ""}</Tx><Tx x={X0 + w + g + 16} y={y + 54} s={40} a="start" c={ORANGE} o={clamp01(o * 2 - 1)}>րոպե</Tx></g> : null}
    {i && add[i] > 0 ? <G x={226} y={y - 21} s={P(t, add[i])}><rect x={-46} y={-25} width={92} height={50} rx={25} fill={TEAL} /><Tx x={0} y={14} s={38} c={WHITE}>+20</Tx></G> : null}
  </g>; })}</>;

// ---------------------------------------------------------------- stairs: equal steps, lower and lower
const RISE = [290, 165, 95, 50, 24], SW = 158, SX = 172, topOf = (i: number) => GY - RISE.slice(0, i + 1).reduce((a, b) => a + b, 0);
const Stairs: React.FC<{ on: (i: number) => number; upto?: number }> = ({ on, upto = 5 }) => <>{RISE.slice(0, upto).map((h, i) => { const k = on(i), base = i ? topOf(i - 1) : GY; return k <= 0 ? null : <g key={i}><Box x={SX + i * SW} y={base - 2} w={SW + 1} h={GY - base + 2} c="#F3B98B" r={0} o={clamp01(k * 2)} /><rect x={SX + i * SW} y={base - h * k} width={SW + 1} height={h * k} fill={ORANGE} /><rect x={SX + i * SW} y={base - h * k - 16} width={SW - 6} height={16} rx={6} fill={TEAL} /></g>; })}</>;
const onStair = (i: number): P2 => i < 0 ? [96, GY] : [SX + i * SW + SW / 2, topOf(i) - 16];
// where the climber is: hops from stair to stair at the given times
const climb = (t: number, at: number[], d = 0.45): { p: P2; hop: number } => { let p = onStair(-1), hop = 0; at.forEach((a, i) => { const k = ramp(t, a, d, (x) => x); if (k > 0) { const q = onStair(i), f = i ? onStair(i - 1) : onStair(-1); p = [lerp(f[0], q[0], k), lerp(f[1], q[1], k) - 90 * Math.sin(Math.PI * k)]; hop = k < 1 ? 1 : 0; } }); return { p, hop }; };

// ---------------------------------------------------------------- bars
const Bar: React.FC<{ x: number; w?: number; v: number; k?: number; c?: string; label: string; base?: number; px?: number; s?: number }> = ({ x, w = 130, v, k = 1, c = ORANGE, label, base = GY - 100, px = 6, s = 52 }) => { const h = v * px * clamp01(k); return k <= 0 ? null : <><Box x={x - w / 2} y={base - h} w={w} h={h} c={c} r={8} /><Tx x={x} y={base - h - 18} s={s}>{label}</Tx></>; };
const WORDS100 = Array.from({ length: 100 }, (_, i) => ({ i, r: random(`dr-w${i}`), w: 26 + 18 * random(`dr-l${i}`) })), ORDER = [...WORDS100].sort((a, b) => a.r - b.r).map((x) => x.i), RANK = WORDS100.map((x) => ORDER.indexOf(x.i));
// the sentence: ten words, two of them hidden
const SENT = [["Երեկ", "գիշերը"], ["հարևանիս", "*աքլորը"], ["մեր", "բակում", "*երգեց"], ["ու", "բոլորիս", "արթնացրեց"]];
const Sentence: React.FC<{ y: number; t: number; from: number; open: number; pulse: [number, number] }> = ({ y, t, from, open, pulse }) => { let n = 0, blank = 0; return <><rect x={80} y={y - 86} width={920} height={446} rx={30} fill={WHITE} stroke={INK} strokeWidth={7} />{SENT.map((row, j) => {
  const S = 62, len = (w: string) => w.replace("*", "").length * 43, tot = row.reduce((a, w) => a + len(w) + 26, -26); let x = 540 - tot / 2;
  return row.map((w) => { const hid = w[0] === "*", c = x + len(w) / 2, on = clamp01((t - from - 0.09 * n++) / 0.2), pi = hid ? pulse[blank++] : 0, up = hid ? P(t, pi) : 1; x += len(w) + 26;
    return hid && t < open ? <G key={w} x={c} y={y + j * 98 - 22} s={(1 + (t > pi && t < pi + 0.5 ? 0.12 * Math.sin(Math.PI * (t - pi) / 0.5) : 0)) * (on > 0 ? 1 : 0.001)}><rect x={-len(w) / 2} y={-42} width={len(w)} height={84} rx={14} fill={GREY} />{up > 0.05 && t > pi ? <Tx x={0} y={26} s={74 * up} c={RED}>?</Tx> : null}</G>
      : <Tx key={w} x={c} y={y + j * 98} s={S * (hid ? P(t, open) : 1)} c={hid ? ORANGE : INK} o={on}>{w.replace("*", "")}</Tx>; }); })}</>; };

type Shot = { from: number; slide?: boolean; el: (t: number) => React.ReactNode };
const shots = (T: T): Shot[] => [
  { from: 0, el: (t) => { const f = 1 - ramp(t, 0.55, 0.3), dx = t * 300, on = [Math.max(f, ramp(t, T.n60, 0.5)), Math.max(f, ramp(t, T.half - 0.15, 0.4)), Math.max(f, ramp(t, T.n18 - 0.1, 0.4)), Math.max(f, ramp(t, T.n12 - 0.1, 0.4))];
    return <><Poster dx={dx} quiet={0.35} /><Rows on={on} t={t} add={[0, T.n80, T.add1, T.add2].map((a) => (f > 0.5 ? -9 : a))} /><Road dx={dx} />
      <G x={850} y={GY + 6}><rect x={-7} y={-120} width={14} height={120} fill={INK} /><rect x={-150} y={-262} width={300} height={150} rx={16} fill={TEAL} stroke={WHITE} strokeWidth={6} /><Tx x={0} y={-198} s={52} c={WHITE}>Գյումրի</Tx><Tx x={0} y={-136} s={46} c={WHITE}>120 կմ</Tx></G>
      <Car x={330 + 14 * Math.sin(t * 1.3)} y={GY + 40 + 2 * Math.sin(t * 21)} s={0.98} roll={dx * 1.6} t={t} /></>; } },
  // the same step, less won
  { from: T.price, slide: true, el: (t) => { const b = [0, 1, 2]; return <><Poster quiet={0.8} />
      {b.map((i) => { const x = 230 + i * 310, v = [30, 18, 12][i], k = ramp(t, T.gain - 0.1 + i * 0.35, 0.4), h = v * 15; return <g key={i}><Box x={x - 105} y={1058 - h * k} w={210} h={h * k} c={ORANGE} />{k > 0.5 ? <><Tx x={x} y={1058 - h * k - 60} s={92} c={ORANGE}>{v}</Tx><Tx x={x} y={1058 - h * k - 18} s={36} c={ORANGE}>րոպե</Tx></> : null}
        <G x={x} y={1112} s={P(t, T.price + 0.25 + i * 0.3)}><rect x={-125} y={-44} width={250} height={88} rx={12} fill={TEAL} /><Tx x={0} y={20} s={48} c={WHITE}>+20 կմ/ժ</Tx></G></g>; })}
      <L d="M372,476 Q560,600 846,694 M796,652 L850,696 L784,712" w={12} on={ramp(t, T.less - 0.2, 0.6)} /></>; } },
  { from: T.cost, el: (t) => { const dx = t * 620, fl = t > T.law + 0.35 && t < T.law + 0.5 ? 1 : 0, sx = 1240 - (t - T.cost) * 330, over = t > T.law; return <><Poster dx={dx} quiet={0.35} sun={false} /><Road dx={dx} />
      <Sign x={Math.max(660, sx)} y={GY} s={1.25} n="90" /><G x={Math.max(890, sx + 230)} y={GY}><rect x={-8} y={-520} width={16} height={520} fill={INK} /><rect x={-86} y={-560} width={130} height={74} rx={12} fill={INK} /><circle cx={-70} cy={-523} r={24} fill={fl ? WHITE : "#8FD0E8"} /></G>
      {fl ? <path d={`M${Math.max(890, sx + 230) - 80},${GY - 523} L100,820 L100,1240 L560,1240 Z`} fill={WHITE} opacity={0.75} /> : null}
      <Car x={300} y={GY + 40 + 3 * Math.sin(t * 30)} s={1.05} roll={dx * 1.6} t={t} face={over ? "worry" : "happy"} look={over ? [0.6, -0.8] : [0.8, 0]} />
      <G x={300} y={610} s={P(t, T.cost + 0.15)}><rect x={-190} y={-100} width={380} height={170} rx={26} fill={over ? RED : INK} /><Tx x={0} y={12} s={104} c={WHITE}>120</Tx><Tx x={0} y={52} s={34} c={WHITE}>կմ/ժ</Tx></G></>; } },
  { from: T.brake, el: (t) => { const u = ramp(t, T.brake + 0.1, Math.max(0.9, T.late - T.brake), (x) => 1 - (1 - x) ** 2), px = 7.2, D = [20, 35, 55, 79]; return <><Poster quiet={0.9} sun={false} /><Tx x={540} y={416} s={46}>որքան է գնում, մինչև կանգնի</Tx><L d={`M280,450 V1170`} w={6} />
      {KM.map((v, i) => { const y = 560 + i * 184, d = Math.min(D[i], 79 * u * [0.62, 0.75, 0.88, 1][i] + 0), w = d * px, done = d >= D[i] - 0.5; return <g key={v}><path d={`M0,${y} H1080`} stroke={INK} strokeWidth={4} opacity={0.25} /><Tx x={236} y={y - 22} s={66} a="end" c={TEAL}>{v}</Tx><Box x={280} y={y - 26} w={w} h={22} c={RED} r={4} /><Car x={280 + w - 62} y={y - 4} s={0.37} driver={false} tilt={done ? 0 : 3} /><Tx x={i === 3 ? 280 + w - 150 : 280 + Math.max(w + 22, 40)} y={i === 3 ? y - 84 : y - 24} s={54} a={i === 3 ? "end" : "start"} c={RED} o={done ? 1 : 0}>{`${D[i]} մ`}</Tx></g>; })}
      <Cow x={1004} y={1108} s={0.72} scared={clamp01(u * 3 - 1.8) * Math.abs(Math.sin(t * 9))} /></>; } },
  // the name and the shape
  { from: T.name, slide: true, el: (t) => { const at = [T.start, T.start + 0.75, T.then + 0.1, T.then + 0.75, T.then + 1.4], c = climb(t, at), late = t > T.then + 0.3; return <><Poster quiet={0.75} />
      <Stairs on={(i) => ramp(t, T.name + 0.5 + i * 0.28, 0.45)} />
      <L d={`M${SX - 40},${GY - 20} C${SX + 30},${topOf(1) + 60} ${SX + 200},${topOf(2) - 10} ${SX + 5 * SW},${topOf(4) - 74}`} w={11} on={ramp(t, T.same, 1.2)} />
      {[0, 1, 2].map((i) => <G key={i} x={180 + i * 170} y={480} s={P(t, T.same + 0.3 + i * 0.4) * (1 - ramp(t, T.start - 0.35, 0.3))}><circle r={74} fill={WHITE} stroke={INK} strokeWidth={6} />{i === 0 ? <Car x={0} y={34} s={0.36} driver={false} /> : i === 1 ? <Books x={0} y={42} s={0.6} label="ABC" /> : <Sheet x={0} y={0} s={0.74} />}</G>)}
      <Brn x={c.p[0]} y={c.p[1]} s={0.58} t={t} face={late ? "tired" : "happy"} glasses={t > T.econ - 0.3 && t < T.same} walk={c.hop ? t * 14 : undefined} lh={c.hop ? [-130, -60] : undefined} rh={c.hop ? [134, -60] : undefined} look={[0.8, -0.4]} /></>; } },
  // the first thousand words
  { from: T.words, slide: true, el: (t) => { const lit = 80 * ramp(t, T.w80 - 0.6, 1.2, (x) => x) + 9 * ramp(t, T.w9 - 0.2, 0.7, (x) => x) + 4 * ramp(t, T.w4 - 0.1, 0.5, (x) => x), rare = ramp(t, T.rare - 0.2, 0.4), rows = [[T.w1000 - 0.2, T.w80, "≈80 %"], [T.second, T.w9, "≈9 %"], [T.third, T.w4, "≈4 %"]] as const, eq = t > T.equal && t < T.rare ? Math.abs(Math.sin((t - T.equal) * 4)) * 0.08 : 0;
    return <><Poster quiet={0.9} sun={false} /><Tx x={318} y={416} s={40}>անգլերեն տեքստ</Tx><rect x={60} y={436} width={516} height={714} rx={14} fill={WHITE} stroke={INK} strokeWidth={7} />
      {WORDS100.map(({ i, w }) => { const x = 86 + (i % 10) * 47, y = 468 + Math.floor(i / 10) * 61, on = RANK[i] < lit, last = RANK[i] >= 93; return <Box key={i} x={x} y={y - (last ? 6 * rare : 0)} w={w - 4} h={26} r={6} c={on ? ORANGE : GREY} />; })}
      {rows.map(([a, b, s], i) => <g key={i}><G x={690} y={600 + i * 236} s={P(t, a) * (0.94 + eq)}><Books x={0} y={0} /></G><Tx x={906} y={572 + i * 236} s={[76, 72, 72][i] * P(t, b - 0.1)} c={ORANGE}>{t > b - 0.1 ? s : ""}</Tx></g>)}
      {rare > 0 ? <G x={318} y={1112} s={P(t, T.rare)}><Tx x={0} y={10} s={42} edge={WHITE}>հազվադեպ բառեր</Tx></G> : null}
      {t < T.w1000 - 0.2 ? <Brn x={820} y={1010} s={1.15} t={t} look={[-1, 0]} face="flat" /> : null}</>; } },
  // three problems or nine
  { from: T.practice, slide: true, el: (t) => { const n3 = [0, 1, 2].map((i) => T.p3 - 0.3 + i * 0.22), n9 = Array.from({ length: 9 }, (_, i) => T.p9 - 1.2 + i * 0.14), busy = t > T.p9 + 0.4; return <><Poster quiet={0.8} /><L d={`M540,420 V${GY}`} w={6} o={0.5} />
      {[270, 810].map((x, j) => <g key={x}><Tx x={x} y={450} s={64 * P(t, j ? T.p9 : T.p3)} c={TEAL}>{t > (j ? T.p9 : T.p3) ? (j ? "9 խնդիր" : "3 խնդիր") : ""}</Tx><Brn x={x} y={1030} s={0.98} legs="none" t={t} face={j && busy ? "tired" : t < T.p3 ? "flat" : "happy"} look={[0, t > T.p3 ? 0.9 : -0.6]} lh={[-96, 86 + 10 * Math.sin(t * 9)]} rh={[96, 86 - 10 * Math.sin(t * 9)]} /><Box x={x - 220} y={998} w={440} h={26} c={INK} r={6} /><Box x={x - 190} y={1020} w={20} h={180} c={INK} r={0} /><Box x={x + 170} y={1020} w={20} h={180} c={INK} r={0} /></g>)}
      {t < T.p3 - 0.3 ? <G x={540} y={600} s={P(t, T.practice + 0.6)}><rect x={-190} y={-110} width={380} height={190} rx={18} fill={WHITE} stroke={INK} strokeWidth={8} /><Tx x={0} y={12} s={84}>x + 7 = ?</Tx></G> : null}
      {n3.map((a, i) => <Sheet key={i} x={150 + i * 120} y={620} s={P(t, a)} done={ramp(t, a + 0.3, 0.3)} />)}
      {n9.map((a, i) => <Sheet key={`n${i}`} x={690 + (i % 3) * 120} y={530 + Math.floor(i / 3) * 96} s={0.72 * P(t, a)} done={ramp(t, a + 0.3, 0.3)} />)}</>; } },
  { from: T.week1, el: (t) => { const a = ramp(t, T.week1 + 0.5, 0.7), b = ramp(t, T.week4 + 0.1, 0.6), e = T.x3; return <><Poster quiet={0.9} sun={false} /><Tx x={540} y={414} s={42}>ճիշտ պատասխաններ</Tx><L d={`M80,${GY - 100} H1000`} w={7} /><L d="M540,440 V1090" w={5} o={0.3} />
      {[0, 1].map((j) => { const x = 290 + j * 500, k = j ? b : a, v = j ? 28 : 68, lab = j ? "≈28 %" : "≈68 %"; return <g key={j}><Tx x={x} y={474} s={48} o={k}>{j ? "4 շաբաթ անց" : "1 շաբաթ անց"}</Tx><Bar x={x - 108} v={v} k={k} label={lab} px={7.6} w={126} s={44} /><Bar x={x + 108} v={v} k={k} label={lab} px={7.6} w={126} s={44} /><Tx x={x} y={GY - 100 - v * 7.6 * 0.5 + 24} s={92 * P(t, (j ? T.week4 : T.same1) + 0.5)} c={INK}>{t > (j ? T.week4 : T.same1) + 0.5 ? "≈" : ""}</Tx>
        {[-108, 108].map((d, i) => <G key={d} x={x + d} y={GY - 50} s={t > e && i ? 1 + 0.12 * Math.abs(Math.sin((t - e) * 5)) : 1} o={k}><rect x={-66} y={-32} width={132} height={64} rx={12} fill={TEAL} /><Tx x={0} y={16} s={42} c={WHITE}>{i ? "9" : "3"}</Tx></G>)}</g>; })}
      {t > T.x3 ? <Brn x={790} y={790} s={0.8} t={t} face={t > T.none - 0.3 ? "worry" : "tired"} look={[0, 0.9]} lh={[-140, -30]} rh={[140, -30]} /> : null}</>; } },
  // what to do
  { from: T.todo, slide: true, el: (t) => { const ex = P(t, T.exam); return <><Poster quiet={0.8} /><Brn x={300} y={GY} s={1.25} t={t} face={t > T.exam ? "worry" : "flat"} look={[1, -0.4]} rh={[150, -40]} lh={[-120, 90]} />
      <G x={750} y={690} r={3}><rect x={-230} y={-210} width={460} height={460} rx={24} fill={WHITE} stroke={INK} strokeWidth={8} /><path d="M-230,-120 V-186 a24,24 0 0 1 24,-24 H206 a24,24 0 0 1 24,24 V-120 Z" fill={INK} />{Array.from({ length: 21 }, (_, i) => <rect key={i} x={-196 + (i % 7) * 57} y={-86 + Math.floor(i / 7) * 82} width={42} height={52} rx={8} fill={i < 8 ? GREY : i === 11 ? RED : "#EFE3DA"} />)}
        {ex > 0.05 ? <><G x={53} y={22} s={ex}><circle r={48} fill="none" stroke={RED} strokeWidth={10} /></G><Tx x={0} y={214} s={58 * ex} c={RED}>քննություն</Tx></> : null}</G>
      {t < T.exam ? <Tx x={300} y={760} s={150 * P(t, T.todo + 0.2)}>?</Tx> : null}</>; } },
  { from: T.lists, el: (t) => { const a = ramp(t, T.lists + 0.9, 0.7), b = ramp(t, T.w9b + 0.1, 1.0), v1 = lerp(31, 17, b), v2 = lerp(70, 24, b), gone = b > 0; return <><Poster quiet={0.9} sun={false} /><Tx x={540} y={414} s={42}>քանի՞ բառ են հիշում</Tx><L d={`M120,${GY - 100} H960`} w={7} />
      <G x={540} y={490} s={1 + 0.15 * Math.sin(Math.PI * b)}><rect x={-190} y={-48} width={380} height={84} rx={42} fill={INK} /><Tx x={0} y={12} s={48} c={CREAM}>{b > 0.4 ? "9 շաբաթ անց" : "1 շաբաթ անց"}</Tx></G>
      {gone ? <><rect x={230} y={GY - 100 - 31 * 6.8} width={200} height={31 * 6.8} rx={8} fill="none" stroke={ORANGE} strokeWidth={5} strokeDasharray="14 12" opacity={0.7} /><rect x={650} y={GY - 100 - 70 * 6.8} width={200} height={70 * 6.8} rx={8} fill="none" stroke={ORANGE} strokeWidth={5} strokeDasharray="14 12" opacity={0.7} /></> : null}
      <Bar x={330} v={v1} k={a} w={200} px={6.8} label={`${Math.round(v1)} %`} s={66} /><Bar x={750} v={v2} k={a} w={200} px={6.8} label={`${Math.round(v2)} %`} s={66} />
      {[330, 750].map((x, i) => <G key={x} x={x} y={GY - 48} s={P(t, T.lists + 0.4 + i * 0.3)}><rect x={-200} y={-36} width={400} height={72} rx={12} fill={TEAL} /><Tx x={0} y={15} s={39} c={WHITE}>{i ? "20 անգամ կրկնել" : "5 անգամ կրկնել"}</Tx></G>)}</>; } },
  { from: T.long, el: (t) => { const mv = (i: number) => (i < 3 ? 0 : ramp(t, T.other + 0.2 + (i - 3) * 0.16, 0.6)), days = ["այսօր", "2 օր հետո", "1 շաբաթ հետո"], st = ramp(t, T.n27, 0.4); return <><Poster quiet={0.9} sun={false} />
      {days.map((d, j) => <g key={d}><rect x={60 + j * 325} y={390} width={310} height={430} rx={20} fill={WHITE} stroke={INK} strokeWidth={7} /><rect x={60 + j * 325} y={390} width={310} height={72} rx={20} fill={INK} /><Tx x={215 + j * 325} y={438} s={34} c={CREAM}>{d}</Tx></g>)}
      {Array.from({ length: 9 }, (_, i) => { const k = mv(i), d = Math.floor(i / 3), c = i % 3, x0 = 125 + (i % 3) * 90, y0 = 530 + Math.floor(i / 3) * 104, x1 = 125 + d * 325 + c * 90, y1 = 640; return <Sheet key={i} x={i < 3 ? x0 : lerp(x0, x1, k)} y={i < 3 ? lerp(y0, y1, ramp(t, T.other + 0.2, 0.6)) : lerp(y0, y1, k) - 90 * Math.sin(Math.PI * k)} s={0.76} r={12 * Math.sin(Math.PI * k)} done={i < 3 ? 1 : 0} />; })}
      {st > 0 ? <G o={st}>{Array.from({ length: 27 }, (_, i) => <rect key={i} x={84 + (i % 9) * 42} y={910 + Math.floor(i / 9) * 60} width={32} height={46} rx={5} fill={INK} opacity={clamp01((t - T.n27 - i * 0.035) / 0.15)} />)}<Tx x={270} y={1142} s={38}>27 հետազոտություն</Tx>
        <L d="M480,990 H566 M538,962 L568,990 L538,1018" w={11} on={ramp(t, T.n27 + 1.1, 0.4)} /><Tx x={790} y={930} s={36} o={ramp(t, T.n27 + 1.1, 0.4)}>արդյունքը</Tx><Box x={605} y={1090 - 76} w={150} h={76} c="#F3B98B" /><Box x={825} y={1090 - 76} w={150} h={76} c="#F3B98B" /><Box x={825} y={1090 - 76 - 34 * ramp(t, T.bit - 0.2, 0.5)} w={150} h={34 * ramp(t, T.bit - 0.2, 0.5) + 4} c={ORANGE} r={6} /><Tx x={680} y={1138} s={31}>մեկ օրում</Tx><Tx x={900} y={1138} s={31}>տարբեր օրեր</Tx></G> : <Brn x={540} y={GY} s={1.05} t={t} face="happy" look={[0, -0.9]} lh={[-140, -60]} rh={[140, -60]} />}</>; } },
  // little is not nothing
  { from: T.turn, slide: true, el: (t) => { const p = onStair(3); return <><Poster quiet={0.75} /><Stairs on={() => 1} /><G x={SX + 4.5 * SW} y={topOf(4) - 60} s={1 + 0.1 * Math.sin(t * 8)}><L d="M0,-120 V-40 M-28,-70 L0,-38 L28,-70" c={INK} w={12} /></G><Brn x={p[0]} y={p[1]} s={0.72} t={t} face="flat" look={[1, 0.5]} rh={[138, 60]} /></>; } },
  { from: T.look, el: (t) => <><Poster quiet={0.85} sun={false} /><Sentence y={480} t={t} from={T.look + 0.2} open={9999} pulse={[T.who, T.what]} />
      <G x={300} y={960} s={P(t, T.eight - 0.2)}><Tx x={0} y={0} s={96} c={ORANGE}>8 / 10</Tx><Tx x={0} y={64} s={52} c={ORANGE}>= 80 %</Tx></G><Brn x={740} y={GY} s={1.2} t={t} face={t > T.who ? "worry" : "flat"} look={[-0.6, -1]} lh={[-130, 40]} rh={t > T.who ? [96, -96] : [140, 40]} /></> },
  { from: T.small - 0.25, el: (t) => { const n = t > T.nobody; return <><Poster quiet={0.85} sun={false} /><G x={540} y={430} s={P(t, T.small - 0.2)}><rect x={-370} y={-66} width={740} height={116} rx={24} fill={ORANGE} /><Tx x={0} y={14} s={56} c={WHITE}>գիտեն բառերի 80 %-ը</Tx></G>
      {Array.from({ length: 8 }, (_, i) => { const x = 180 + (i % 4) * 240, y = i < 4 ? 860 : 1130, m = t > T.nobody - 0.9 + i * 0.09; return <g key={i}><Brn x={x} y={y} s={0.72} t={t + i} face={m ? "worry" : "flat"} look={[0, m ? 0 : 0.9]} lh={m ? [-130, 20] : [-80, 70]} rh={m ? [130, 20] : [80, 70]} />{m ? <Tx x={x + 74} y={y - 176} s={78 * P(t, T.nobody - 0.9 + i * 0.09)} c={RED}>?</Tx> : null}</g>; })}
      {n ? <G x={540} y={560} s={P(t, T.nobody)}><Tx x={0} y={24} s={58} edge={CREAM}>բավարար հասկացավ՝ 0</Tx></G> : null}</>; } },
  { from: T.big, el: (t) => { const X = [[90, 50], [95, 60], [98, 68], [100, 75]], sx = (v: number) => 210 + (v - 90) * 66, a = (i: number) => ramp(t, T.more - 0.6 + i * 0.75, 0.5), base = GY - 150, px = 7; return <><Poster quiet={0.9} sun={false} /><Tx x={80} y={416} s={42} a="start" c={ORANGE}>որքանն են հասկանում</Tx>{t < T.more ? <Tx x={1000} y={416} s={40} a="end" o={0.8}>661 մարդ</Tx> : null}{t < T.more ? <g opacity={1 - ramp(t, T.more - 0.7, 0.4)}>{Array.from({ length: Math.floor(661 * ramp(t, T.big + 0.3, 1.9, (x) => x)) }, (_, i) => <circle key={i} cx={134 + (i % 32) * 26.2} cy={478 + Math.floor(i / 32) * 26.2} r={9} fill={PINK} />)}</g> : null}<L d={`M100,${base} H1000`} w={7} />
      {X.map(([v, q], i) => <g key={v}><Bar x={sx(v)} v={q} k={a(i)} w={104} px={px} label={a(i) > 0.8 ? `${q} %` : ""} s={46} /><G x={sx(v)} y={base + 38} s={P(t, T.big + 0.3 + i * 0.15)}><rect x={-60} y={-28} width={120} height={56} rx={10} fill={TEAL} /><Tx x={0} y={14} s={36} c={WHITE}>{`${v} %`}</Tx></G></g>)}
      <Tx x={540} y={base + 118} s={40}>քանի՞ բառ գիտեն տեքստից</Tx><L d={`M${sx(90)},${base - 50 * px - 84} L${sx(100)},${base - 75 * px - 84}`} w={11} on={ramp(t, T.better, 1.0)} /></>; } },
  { from: T.end - 0.2, el: (t) => { const c = clamp01((t - T.end - 0.25) / 0.15), z = t * 9; return <><Poster quiet={0.6} sun /><Sentence y={480} t={t} from={0} open={T.end} pulse={[0, 0]} /><Rooster x={420} y={GY} s={1.04 * P(t, T.end - 0.1)} crow={c * (0.7 + 0.3 * Math.sin(z))} />{c > 0 ? <L d="M560,890 l54,-30 M570,936 h64 M560,982 l54,30" w={11} /> : null}<Brn x={850} y={GY} s={0.92} t={t} face="o" look={[-1, -0.2]} lh={[-104, -56]} rh={[104, -56]} /></>; } },
  // the closing
  { from: T.close, slide: true, el: (t) => { const rest = t > T.stop - 0.2, a = onStair(2), k = [T.go - 0.2, T.go + 0.55], q = [ramp(t, k[0], 0.7), ramp(t, k[1], 0.7)], hopTo = (f: P2, g: P2, u: number): P2 => [lerp(f[0], g[0], u), lerp(f[1], g[1], u) - 50 * Math.sin(Math.PI * u)];
    let b: P2 = hopTo([a[0], a[1]], onStair(3), q[0]); if (q[1] > 0) b = hopTo(onStair(3), [onStair(4)[0] - 44, onStair(4)[1]], q[1]);
    const two = t > T.notYet - 0.1; return <><Poster quiet={0.75} /><Stairs on={() => 1} />
      <Flag x={two ? onStair(4)[0] + 34 : a[0] + 70} y={two ? topOf(4) - 16 : a[1]} t={t} s={0.92 * P(t, two ? T.notYet - 0.1 : T.goal - 0.2)} />
      {two ? <Brn x={b[0]} y={b[1]} s={0.68} t={t} face={q[1] >= 1 ? "happy" : "flat"} look={[1, -0.5]} walk={t * 6} /> : <><Brn x={a[0] - 14} y={a[1]} s={0.7} t={t} face={rest ? "calm" : "flat"} look={t > T.ask ? [1, 0.4] : [0, 0]} legs={rest ? "sit" : "stand"} rh={rest ? [84, 60] : t > T.ask ? [84, -76] : undefined} />{rest ? <Cup x={a[0] + 56} y={a[1] - 60} s={0.8} t={t} /> : null}</>}
      {!two && t > T.ask && !rest ? <G x={onStair(4)[0]} y={topOf(4) - 70}><Tx x={0} y={0} s={150 * P(t, T.ask + 0.2)} c={ORANGE}>?</Tx></G> : null}</>; } },
  { from: T.gyumri - 0.1, el: (t) => { const u = ramp(t, T.gyumri - 0.1, Math.max(1.6, T.fin - T.gyumri + 0.5), (x) => x), x = lerp(-60, 800, u), y = 1010; return <><Poster quiet={0.3} dx={t * 40} /><rect y={y - 4} width={1080} height={920} fill={PLUM} />{FIELD(y, t * 40)}<path d={`M0,${y - 4} H1080`} stroke={INK} strokeWidth={8} />
      <G x={210} y={y}><rect x={-7} y={-110} width={14} height={110} fill={INK} /><rect x={-150} y={-226} width={300} height={124} rx={14} fill={WHITE} stroke={INK} strokeWidth={8} /><Tx x={0} y={-146} s={60}>Գյումրի</Tx></G><Road dx={0} y={y} />
      {u < 1 ? <Car x={x} y={y + 40} s={lerp(0.92, 0.6, u)} roll={x * 1.8} t={t} /> : null}<Town x={566} y={y + 8} s={1.02} />
      <G x={330} y={590} s={P(t, T.gyumri + 0.5)}><rect x={-240} y={-78} width={480} height={132} rx={24} fill={TEAL} /><Tx x={0} y={-16} s={50} c={WHITE}>90 կմ/ժ-ով էլ</Tx><Tx x={0} y={36} s={42} c={WHITE}>1 ժամ 20 րոպե է</Tx></G></>; } },
];

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = React.useMemo(() => times(S), [S]), list = React.useMemo(() => shots(T), [T]);
  let i = 0; while (i + 1 < list.length && list[i + 1].from <= t + 1e-6) i++;
  const u = list[i].slide ? ramp(t, list[i].from, 0.38) : 1;
  const span = (a: number, b: number) => ramp(t, a, 0.35) * (1 - ramp(t, b - 0.25, 0.2));
  const own: [string, number][] = [["Շահը քչանում է", span(T.gain, T.cost)], ["Շահը քչանում է,|գինը մեծանում է", t < T.cost - 0.05 ? 0 : 1 - ramp(t, T.name - 0.25, 0.2)], ["Առաջին 1000 բառը|շատ է տալիս", span(T.w1000, T.second)], ["Նույնքան բառ,|ավելի քիչ օգուտ", span(T.second, T.practice)],
    ["3 խնդի՞ր,|թե՞ 9", span(T.p3 - 0.2, T.week1)], ["Երեք անգամ շատ աշխատանք,|գրեթե նույն արդյունքը", span(T.x3 - 0.1, T.todo)], ["Քննությունը մո՞տ է՝|կրկնիր", span(T.exam, T.w9b - 0.6)], ["Որքան շատ բառ,|այնքան լավ ես հասկանում", span(T.more, T.close)], ["Ի՞նչ է եղել", span(T.look + 0.3, T.small - 0.25)], ["80 %-ը քիչ է", span(T.nobody, T.big)],
    ["Մնացածը՝|ուրիշ օր", ramp(t, T.other, 0.35) * (1 - ramp(t, T.turn - 0.25, 0.2))], ["Քիչ՝|չի նշանակում անպետք", ramp(t, T.turn + 0.1, 0.35) * (1 - ramp(t, T.look - 0.25, 0.2))], ["Հաջորդ քայլից առաջ հարցրու՝|սա ի՞նչ կտա", ramp(t, T.ask - 0.1, 0.35)]];
  return (<>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      {u < 1 && i > 0 ? <g transform={`translate(${-1080 * u} 0)`}>{list[i - 1].el(list[i].from - 0.02)}</g> : null}
      <g transform={`translate(${1080 * (1 - u)} 0)`}>{list[i].el(t)}</g>
    </svg>
    {own.map(([text, on]) => (on > 0 ? <Title key={text} text={text} on={on} /> : null))}
  </>);
};

const cues = (S: Timeline): Cue[] => { const T = times(S); return [
  { t: T.half, name: "pluck4" }, { t: T.n18, name: "pluck3" }, { t: T.n12, name: "pluck2" }, { t: T.law + 0.35, name: "click" }, { t: T.late, name: "moo" }, { t: T.start, name: "pop" }, { t: T.w80, name: "ding" }, { t: T.p9, name: "tick" },
  { t: T.same1 + 0.5, name: "thud" }, { t: T.w9b + 0.1, name: "whoosh" }, { t: T.other + 0.3, name: "swish" }, { t: T.who, name: "pluck1" }, { t: T.end + 0.1, name: "chime" }, { t: T.stop, name: "pop" }, { t: T.go, name: "tick" },
]; };

export const DIMINISHING: StudioDef = { id: "DiminishingLife", short: "diminishing_returns", raw: RAW, Scene, cues, capTop: 1380, ownTitle: ["todo", "turn", "closing"] };
