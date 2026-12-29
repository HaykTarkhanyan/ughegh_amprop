// Is boredom good for you? (03_shorts/boredom/). No 3D: a squared notebook page and a blue ballpoint, the way people draw in a dull lesson. One displacement filter with four seeds makes every line
// tremble, 7.5 pictures a second; everything moves in steps of 1/15 s. One colour one meaning: blue = the pen, red = the button (and what it does), grey scribble = boredom, yellow = ideas and the open door.
// A new beat pulls the page up, like a swipe in a feed. Used for this Short only.
import React from "react";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/boredom.json";

type P2 = [number, number];
const INK = "#2346B5", RED = "#E2312A", GREY = "#74747E", PAPER = "#FCFBF5", GRID = "#D3E2F2", YEL = "#FFD84A", PALE = "#DCE6FA";
const R = (k: string, a: number, b: number) => a + (b - a) * random(`bd-${k}`);
const inside = (t: number, a: number, b: number) => t >= a && t < b;

const times = (S: Timeline) => ({
  min15: S.at("hook", "15"), phone: S.at("hook", "հեռախոս"), book: S.at("hook", "գիրք"), only: S.at("hook", "Միայն"), btn: S.at("hook", "կոճակ"), press: S.at("hook", "Սեղմես"), zap: S.at("hook", "կխփի"), would: S.at("hook", "Կսեղմե"),
  shock: S.beat("shock").start, n18: S.at("shock", "18"), one: S.at("shock", "մեկը"), n190: S.at("shock", "190"), before: S.at("shock", "Իսկ"), pay: S.at("shock", "կվճարեն"), noZap: S.at("shock", "չխփի"), hard: S.at("shock", "Այդքան"), idle: S.at("shock", "պարապ"), you: S.at("shock", "Դու"), yourBtn: S.at("shock", "կոճակ"), dull: S.at("shock", "ձանձրալի"), swipe1: S.at("shock", "սահեցնում"), but: S.at("shock", "Բայց"), more: S.at("shock", "ավելի"),
  claim: S.beat("claim").start, good: S.at("claim", "օգտակար"), ideas: S.at("claim", "գաղափար", 0), exp: S.at("claim", "Մի", 1), nums: S.at("claim", "հեռախոսահամարներ"), then: S.at("claim", "Հետո"), what: S.at("claim", "ինչի"), cups: S.at("claim", "երկու"), bored: S.at("claim", "Ձանձրացածները"), n11: S.at("claim", "11"), others: S.at("claim", "մյուսները"), n7: S.at("claim", "7"),
  repeat: S.beat("repeat").start, but2: S.at("repeat", "Բայց"), check: S.at("repeat", "ստուգեցին"), grp1: S.at("repeat", "Մի"), men: S.at("repeat", "երկու"), film: S.at("repeat", "մյուսը"), all2: S.at("repeat", "բոլորը"), feather: S.at("repeat", "փետուրը"), diff: S.at("repeat", "Որակի"), none: S.at("repeat", "չգտնվեց"), hope: S.at("repeat", "Հույս"), genius: S.at("repeat", "հանճար"),
  signal: S.beat("signal").start, many: S.at("signal", "Շատ"), bell: S.at("signal", "զանգ"), hunger: S.at("signal", "Սովն"), eat: S.at("signal", "կեր"), says: S.at("signal", "Ձանձրույթն"), nothing: S.at("signal", "այստեղ"), find: S.at("signal", "գտիր"), what2: S.at("signal", "Բայց"), oneMan: S.at("signal", "Մեկը"), takes: S.at("signal", "գիրք"), other: S.at("signal", "մյուսը"), presses: S.at("signal", "սեղմում"),
  swipe: S.beat("swipe").start, most: S.at("swipe", "Ուսանողների"), sw: S.at("swipe", "փոխել", 0), less: S.at("swipe", "կձանձրանա"), exp2: S.at("swipe", "Բայց"), opp: S.at("swipe", "հակառակը"), sw2: S.at("swipe", "փոխելիս"), moreB: S.at("swipe", "ձանձրանում"), till: S.at("swipe", "մինչև"), dif: S.at("swipe", "Տարբերությունը"), small: S.at("swipe", "փոքր"), older: S.at("swipe", "իսկ"), notSeen: S.at("swipe", "չերևաց"),
  empty: S.beat("empty").start, students: S.at("empty", "Ուրիշ"), sit: S.at("empty", "նստել"), min20: S.at("empty", "20"), fun: S.at("empty", "հաճույք"), better: S.at("empty", "Բայց"), went: S.at("empty", "անցավ"), expected: S.at("empty", "իրենք"), news: S.at("empty", "լուրեր"),
  close: S.beat("closing").start, dont: S.at("closing", "մի"), minute: S.at("closing", "րոպե"), want: S.at("closing", "ուզում"), isBell: S.at("closing", "Ձանձրույթը"), ring: S.at("closing", "զանգ"), door: S.at("closing", "դուռը"), open: S.at("closing", "բացում"), end: S.beat("closing").end,
});
type T = ReturnType<typeof times>;

// ---------------------------------------------------------------- pen
// a line that can draw itself: on 0..1
const L: React.FC<{ d: string; w?: number; c?: string; fill?: string; on?: number; o?: number }> = ({ d, w = 7, c = INK, fill = "none", on = 1, o = 1 }) =>
  on <= 0 ? null : <path d={d} fill={on >= 1 ? fill : "none"} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} {...(on < 1 ? { pathLength: 1, strokeDasharray: `${on} 2` } : {})} />;
const Tx: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number; a?: "middle" | "start" | "end"; children: React.ReactNode }> = ({ x, y, s = 60, c = INK, o = 1, a = "middle", children }) =>
  <text x={x} y={y} fontFamily={FONT} fontSize={s} fontWeight={850} fill={c} textAnchor={a} opacity={o} style={{ paintOrder: "stroke" }} stroke={PAPER} strokeWidth={s * 0.16} strokeLinejoin="round">{children}</text>;
const G: React.FC<{ x?: number; y?: number; s?: number; r?: number; sy?: number; o?: number; children: React.ReactNode }> = ({ x = 0, y = 0, s = 1, r = 0, sy, o = 1, children }) =>
  s <= 0.001 || o <= 0 ? null : <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s} ${sy ?? s})`} opacity={o}>{children}</g>;
const Tube: React.FC<{ d: string; w?: number; fill?: string }> = ({ d, w = 30, fill = PAPER }) => <><L d={d} w={w + 12} /><L d={d} w={w - 2} c={fill} /></>;
const smoothD = (p: P2[], closed = true) => {
  const n = p.length, g = (i: number) => (closed ? p[((i % n) + n) % n] : p[Math.min(Math.max(i, 0), n - 1)]);
  let s = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; s += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)},${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)},${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`; }
  return s;
};

// ---------------------------------------------------------------- the man
// front view; the origin is his hip (seat height); 1 unit = 1 px at s = 1; head top about -345, feet at +215 sitting, +300 standing
type ManP = { x: number; y: number; s?: number; stand?: boolean; look?: P2; mouth?: "flat" | "sad" | "o" | "smile" | "wavy"; hair?: "tuft" | "shock" | "old" | "cap"; lh?: P2; rh?: P2; lids?: number; shirt?: string; tilt?: number; headDy?: number; blink?: number; headOnly?: boolean };
const arm = (sh: P2, h: P2, out: number, l = 122): string => {
  const dx = h[0] - sh[0], dy = h[1] - sh[1], d = Math.min(Math.hypot(dx, dy), 2 * l - 1) || 1, k = Math.sqrt(Math.max(0, l * l - (d / 2) ** 2)), ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
  const e: P2 = [sh[0] + dx / 2 - uy * k * out, sh[1] + dy / 2 + ux * k * out];
  return `M${sh[0]},${sh[1]} Q${e[0].toFixed(1)},${e[1].toFixed(1)} ${h[0].toFixed(1)},${h[1].toFixed(1)}`;
};
const Man: React.FC<ManP> = ({ x, y, s = 1, stand, look = [0, 0], mouth = "flat", hair = "tuft", lh = [-52, 32], rh = [52, 32], lids = 0, shirt = PALE, tilt = 0, headDy = 0, blink = 1, headOnly }) => {
  const legs = stand ? ["M-30,0 L-36,280", "M30,0 L36,280"] : ["M-32,-6 Q-62,20 -56,60 L-54,190", "M32,-6 Q62,20 56,60 L54,190"], fy = stand ? 296 : 206;
  return (
    <G x={x} y={y} s={s}>
      {headOnly ? null : <>{legs.map((d, i) => <Tube key={i} d={d} w={44} />)}
      {[-1, 1].map((k) => <L key={k} d={`M${k * 30},${fy + 12} L${k * 104},${fy + 12} Q${k * 104},${fy - 22} ${k * 62},${fy - 24} L${k * 30},${fy - 24} Z`} fill={INK} />)}
      <L d="M-46,-176 Q-74,-170 -72,-130 L-62,8 Q0,24 62,8 L72,-130 Q74,-170 46,-176 Q0,-160 -46,-176 Z" fill={shirt} />
      <L d="M-58,-60 L58,-72 M-60,-20 L60,-32 M-64,-100 L64,-112" w={5} o={0.55} />
      <Tube d={arm([-62, -146], lh, 1)} /><Tube d={arm([62, -146], rh, -1)} />
      {[lh, rh].map((h, i) => <circle key={i} cx={h[0]} cy={h[1]} r={21} fill={PAPER} stroke={INK} strokeWidth={6} />)}</>}
      <G y={-250 + headDy} r={tilt}>
        {hair === "shock" ? <L d="M-70,-20 L-128,-52 L-74,-58 L-112,-120 L-46,-84 L-52,-158 L-6,-92 L22,-162 L42,-86 L104,-130 L74,-60 L126,-60 L70,-20 Z" fill={INK} /> : null}
        <L d="M-70,-4 Q-72,-78 0,-80 Q72,-78 70,-4 Q66,74 0,76 Q-66,74 -70,-4 Z" fill={PAPER} />
        <L d="M-71,-8 q-18,2 -14,20 q4,16 20,12 M71,-8 q18,2 14,20 q-4,16 -20,12" fill={PAPER} />
        {hair === "tuft" ? <L d="M-68,-26 Q-60,-92 4,-94 Q66,-92 69,-24 Q40,-34 30,-58 Q10,-34 -26,-52 Q-40,-28 -68,-26 Z" fill={INK} /> : null}
        {hair === "old" ? <><L d="M-68,-20 q-22,-6 -10,-24 q-10,-20 12,-22 M68,-20 q22,-6 10,-24 q10,-20 -12,-22" /><L d="M-44,-8 h36 v26 h-36 Z M8,-8 h36 v26 h-36 Z M-8,2 h16" w={5} /></> : null}
        {hair === "cap" ? <L d="M-72,-28 Q-66,-96 0,-96 Q66,-96 72,-28 Z M72,-28 L118,-22" fill={PALE} /> : null}
        {[-1, 1].map((k) => <g key={k}>{blink > 0.4 ? <circle cx={k * 26 + look[0] * 9} cy={-2 + look[1] * 9} r={8.5} fill={INK} /> : <L d={`M${k * 26 - 10},0 h20`} w={6} />}{lids > 0 ? <L d={`M${k * 26 - 17},${-12 + lids * 6} h34`} w={6} /> : <L d={`M${k * 26 - 15},${hair === "shock" ? -34 : -24} q15,-8 30,0`} w={5} />}</g>)}
        <L w={6} fill={mouth === "o" ? INK : "none"} d={{ flat: "M-18,38 h36", sad: "M-20,44 q20,-16 40,0", o: "M0,28 a12,14 0 1 0 0.1,0 Z", smile: "M-24,30 q24,24 48,0", wavy: "M-26,38 q8,-10 16,0 t16,0 t16,0" }[mouth]} />
      </G>
    </G>
  );
};
const Chair: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <G x={x} y={y} s={s}><L d="M-96,-120 L-92,10 L92,10 L96,-120 Z" fill={PAPER} /><L d="M-94,-80 H94 M-93,-36 H93" w={5} /><L d="M-92,10 L-104,210 M92,10 L104,210 M-104,26 H104" /></G>;

// ---------------------------------------------------------------- boredom: a ball of grey scribble with half-closed eyes
const SCRIB = [0, 1, 2].map((v) => smoothD(Array.from({ length: 58 }, (_, i): P2 => { const a = i * 2.42 + R(`sa${v}${i}`, -0.3, 0.3), r = 74 + R(`sr${v}${i}`, -26, 34); return [r * 1.12 * Math.cos(a), r * Math.sin(a)]; })));
type ScribP = { x: number; y: number; s?: number; t: number; look?: P2; lid?: number; hands?: [P2, P2]; legs?: boolean; mouth?: string; o?: number; children?: React.ReactNode };
const Scrib: React.FC<ScribP> = ({ x, y, s = 1, t, look = [0, 0], lid = 0.5, hands, legs = true, mouth = "M-20,34 h40", o = 1, children }) => (
  <G x={x} y={y} s={s} o={o}>
    {legs ? <L d="M-34,84 L-38,136 h-20 M34,84 L38,136 h20" c={GREY} w={9} /> : null}
    {hands ? <L d={`M-84,10 Q${-110},${(10 + hands[0][1]) / 2 + 16} ${hands[0][0]},${hands[0][1]} M84,10 Q110,${(10 + hands[1][1]) / 2 + 16} ${hands[1][0]},${hands[1][1]}`} c={GREY} w={9} /> : null}
    <ellipse rx={92} ry={84} fill="#E4E4E8" />
    <path d={SCRIB[Math.floor(t * 5) % 3]} fill="none" stroke={GREY} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
    {[-1, 1].map((k) => <g key={k} transform={`translate(${k * 32} -8)`}><circle r={25} fill="#FFFFFF" stroke="#3C3C44" strokeWidth={5} /><circle cx={look[0] * 9} cy={5 + look[1] * 8} r={9} fill="#3C3C44" /><path d={`M-25,${-25 + 50 * lid * 0.9} A25,25 0 0 1 25,${-25 + 50 * lid * 0.9} Z`} fill="#A9A9B2" stroke="#3C3C44" strokeWidth={5} strokeLinejoin="round" display={lid > 0.05 ? undefined : "none"} /></g>)}
    <path d={mouth} fill="none" stroke="#3C3C44" strokeWidth={6} strokeLinecap="round" />
    {children}
  </G>
);

// ---------------------------------------------------------------- things
const BOLT = "M14,-58 L-30,10 L-4,8 L-16,58 L32,-14 L6,-12 Z";
const Bolt: React.FC<{ x: number; y: number; s?: number; r?: number }> = (p) => <G {...p}><path d={BOLT} fill={RED} stroke={RED} strokeWidth={8} strokeLinejoin="round" /></G>;
const Btn: React.FC<{ x: number; y: number; s?: number; down?: number }> = ({ x, y, s = 1, down = 0 }) => (
  <G x={x} y={y} s={s}><L d="M-100,0 a100,34 0 0 0 200,0 v26 a100,34 0 0 1 -200,0 Z" fill={PALE} /><L d="M-100,0 a100,34 0 1 0 200,0 a100,34 0 1 0 -200,0" fill={PAPER} />
    <G y={down * 26}><path d="M-72,-2 v-30 a72,34 0 0 1 144,0 v30 a72,24 0 0 1 -144,0 Z" fill={RED} stroke="#A81812" strokeWidth={7} strokeLinejoin="round" /><path d="M-46,-38 q14,-16 40,-18" stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.85} /></G></G>
);
const Stand: React.FC<{ x: number; y: number; down?: number; s?: number }> = ({ x, y, down, s = 1 }) => <G x={x} y={y} s={s}><L d="M-112,20 L-122,200 H122 L112,20 Z" fill={PAPER} /><G y={112} s={0.85}><path d={BOLT} fill="none" stroke={RED} strokeWidth={9} strokeLinejoin="round" /></G><Btn x={0} y={12} down={down} /></G>;
const Clock: React.FC<{ x: number; y: number; r?: number; min: number; span?: number; label?: string }> = ({ x, y, r = 80, min, span = 0, label }) => {
  const p = (m: number, q: number): P2 => [q * Math.sin((m / 60) * 2 * Math.PI), -q * Math.cos((m / 60) * 2 * Math.PI)], e = p(span, r - 12), h = p(min, r * 0.72);
  return <G x={x} y={y}><circle r={r} fill={PAPER} stroke={INK} strokeWidth={8} />{span > 0.2 ? <path d={`M0,0 L0,${-r + 12} A${r - 12},${r - 12} 0 0 1 ${e[0]},${e[1]} Z`} fill={PALE} /> : null}{[0, 15, 30, 45].map((m) => <L key={m} d={`M${p(m, r - 16)} L${p(m, r - 6)}`} w={7} />)}<L d={`M0,0 L${h[0]},${h[1]}`} w={9} /><L d="M0,0 L0,1" w={16} />{label ? <Tx x={0} y={r + 62} s={50}>{label}</Tx> : null}</G>;
};
const Phone: React.FC<{ x: number; y: number; s?: number; r?: number; children?: React.ReactNode; id: string }> = ({ x, y, s = 1, r = 0, children, id }) => <G x={x} y={y} s={s} r={r}><rect x={-160} y={-290} width={320} height={580} rx={44} fill={INK} stroke={INK} strokeWidth={8} /><clipPath id={id}><rect x={-140} y={-262} width={280} height={524} rx={22} /></clipPath><g clipPath={`url(#${id})`}><rect x={-140} y={-262} width={280} height={524} fill={PAPER} />{children}</g></G>;
const Book: React.FC<{ x: number; y: number; s?: number; r?: number; on?: number }> = ({ on = 1, ...p }) => <G {...p}><L d="M0,-44 Q-50,-74 -108,-56 V50 Q-50,34 0,62 Q50,34 108,50 V-56 Q50,-74 0,-44 Z M0,-44 V62" fill={PAPER} on={on} /><L d="M-86,-26 q36,-8 64,6 M-86,0 q36,-8 64,6 M-86,26 q36,-8 64,6 M86,-26 q-36,-8 -64,6 M86,0 q-36,-8 -64,6" w={5} on={on} /></G>;
const Cross: React.FC<{ x: number; y: number; s?: number; on: number }> = ({ x, y, s = 1, on }) => <G x={x} y={y} s={s}><L d="M-90,-80 L90,80" on={clamp01(on * 2)} w={13} /><L d="M90,-80 L-90,80" on={clamp01(on * 2 - 1)} w={13} /></G>;
const Bulb: React.FC<{ x: number; y: number; s?: number }> = (p) => <G {...p}><L d="M-20,34 Q-22,14 -36,0 A42,42 0 1 1 36,0 Q22,14 20,34 Z" fill={YEL} /><L d="M-18,48 H18 M-10,62 H10 M-10,30 L-12,4 L0,14 L12,4 L10,30" w={6} /></G>;
const Cup: React.FC<{ x: number; y: number; s?: number; r?: number }> = (p) => <G {...p}><L d="M-62,-80 L-42,84 H42 L62,-80 Z" fill={PAPER} /><L d="M-62,-80 a62,18 0 1 0 124,0 a62,18 0 1 0 -124,0" fill={PALE} /><L d="M-54,-20 Q0,-2 54,-20" w={5} /></G>;
const Bell: React.FC<{ x: number; y: number; s?: number; t: number; ring: number }> = ({ x, y, s = 1, t, ring }) => { const a = ring * 20 * Math.sin(t * 26); return <G x={x} y={y} s={s}>{ring > 0.05 ? <L d="M-118,-46 q-22,40 0,84 M-148,-66 q-34,62 0,124 M118,-46 q22,40 0,84 M148,-66 q34,62 0,124" c={RED} w={8} o={ring} /> : null}<G r={a}><circle cx={-a * 0.5} cy={72} r={18} fill={RED} stroke="#A81812" strokeWidth={6} /><path d="M-84,58 Q-60,38 -58,-10 Q-56,-76 0,-80 Q56,-76 58,-10 Q60,38 84,58 Z" fill={RED} stroke="#A81812" strokeWidth={7} strokeLinejoin="round" /><path d="M-34,-6 q2,-40 24,-50" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" /><circle cy={-92} r={12} fill={PAPER} stroke={INK} strokeWidth={6} /></G></G>; };
const Coin: React.FC<{ x: number; y: number; s?: number }> = (p) => <G {...p}><circle r={38} fill={PALE} stroke={INK} strokeWidth={7} /><circle r={26} fill="none" stroke={INK} strokeWidth={4} /><L d="M-10,14 V-6 a10,10 0 0 1 20,0 M-16,2 H16 M-16,12 H16" w={5} /></G>;
const Tv: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; id: string }> = ({ x, y, w, h, children, id }) => <G x={x} y={y}><clipPath id={id}><rect width={w} height={h} rx={22} /></clipPath><rect x={-14} y={-14} width={w + 28} height={h + 28} rx={32} fill={PAPER} stroke={INK} strokeWidth={9} /><g clipPath={`url(#${id})`}><rect width={w} height={h} fill="#F2F6FE" />{children}</g></G>;
// a bird's feather: bare quill, down at its root, barbs that all lean to the tip, a few splits
const Feather: React.FC<{ x: number; y: number; s?: number; r?: number }> = (p) => <G {...p}><L d="M-51,144 q-20,-2 -26,-26 q-2,-10 8,-12 M-51,144 q20,-2 26,-26 q2,-10 -8,-12 M-48,130 q-20,-5 -30,-24 q-2,-10 8,-12 M-48,130 q20,-5 30,-24 q2,-10 -8,-12 M-45,117 q-20,-8 -34,-22 q-2,-10 8,-12 M-45,117 q20,-8 34,-22 q2,-10 -8,-12 M-42,103 q-20,-11 -38,-20 q-2,-10 8,-12 M-42,103 q20,-11 38,-20 q2,-10 -8,-12" w={5} o={0.8} /><L d="M-39,89 L-50,71 -60,42 -65,19 -68,-0 -70,-18 -70,-35 -70,-50 -68,-64 -66,-77 -34,-24 -63,-89 -60,-101 -56,-112 -52,-122 -47,-132 -42,-142 -36,-151 -30,-160 -24,-169 1,-126 -18,-178 -11,-186 -4,-195 3,-203 10,-211 17,-220 24,-228 32,-236 39,-245 47,-253 55,-262 62,-271 70,-280 80,-306 70,-280 69,-267 69,-255 69,-243 68,-231 68,-219 68,-208 68,-196 46,-174 68,-185 68,-174 67,-162 67,-151 67,-140 66,-130 65,-119 64,-108 24,-77 63,-97 61,-86 59,-75 57,-64 54,-53 51,-42 47,-31 42,-19 -2,15 37,-7 31,6 24,18 15,32 5,46 -8,62 -25,81 Z" fill={PALE} w={6} /><L d="M-36,79 L-56,47 M-31,58 L-63,8 M-26,37 L-64,-25 M-20,15 L-62,-53 M-14,-7 L-56,-78 M-8,-30 L-49,-101 M-1,-54 L-40,-121 M6,-78 L-30,-141 M14,-103 L-19,-160 M21,-129 L-7,-178 M30,-155 L6,-196 M38,-182 L20,-214 M47,-209 L34,-232 M56,-237 L48,-251 M-36,79 L-12,64 M-31,58 L9,36 M-26,37 L23,10 M-20,15 L34,-14 M-14,-7 L42,-37 M-8,-30 L48,-60 M-1,-54 L53,-82 M6,-78 L56,-104 M14,-103 L59,-126 M21,-129 L61,-148 M30,-155 L62,-171 M38,-182 L64,-194 M47,-209 L65,-218 M56,-237 L67,-242" w={3.5} o={0.6} /><L d="M-60,190 Q-30,20 70,-280" w={9} /></G>;
const Shelf: React.FC<{ y: number }> = ({ y }) => <L d={`M90,${y} H990`} w={6} o={0.5} />;
// the empty room: back wall, floor, a corner on each side
const Room: React.FC = () => <><L d="M210,392 H870 V946 H210 Z" w={6} o={0.75} /><L d="M210,392 L-20,250 M870,392 L1100,250 M210,946 L-20,1230 M870,946 L1100,1230" w={6} o={0.75} /><L d="M120,1056 H960 M20,1186 H1060 M420,946 L330,1260 M660,946 L750,1260" w={4} o={0.28} /></>;
const Wire: React.FC<{ live?: number; t: number }> = ({ live = 0, t }) => <><L d="M640,1130 Q560,1250 470,1200 Q380,1150 372,1064" w={8} c={live > 0 ? RED : INK} /><L d="M338,1056 h58 v26 h-58 Z" fill={PALE} w={6} />{live > 0 ? [0, 1, 2].map((i) => { const u = (t * 1.6 + i / 3) % 1; return <Bolt key={i} x={lerp(640, 372, u)} y={1130 + 90 * Math.sin(Math.PI * u) - 66 * u} s={0.42} r={90} />; }) : null}</>;
const Sparks: React.FC<{ x: number; y: number; r?: number; t: number; on: number }> = ({ x, y, r = 150, t, on }) => on <= 0 ? null : <G x={x} y={y} o={on}>{Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 2 * Math.PI + (Math.floor(t * 7.5) % 2) * 0.35, q = r * (0.92 + 0.16 * (i % 2)); return <L key={i} d={`M${q * Math.cos(a)},${q * Math.sin(a)} L${(q + 24) * Math.cos(a + 0.09)},${(q + 24) * Math.sin(a + 0.09)} L${(q + 34) * Math.cos(a - 0.05)},${(q + 34) * Math.sin(a - 0.05)} L${(q + 62) * Math.cos(a)},${(q + 62) * Math.sin(a)}`} c={RED} w={9} />; })}</G>;
// little doodles at the foot of the page: the longer the boredom, the more of them
const MARG = [smoothD(Array.from({ length: 34 }, (_, i): P2 => [(6 + i * 1.7) * Math.cos(i * 0.62), (6 + i * 1.7) * Math.sin(i * 0.62)]), false), "M-50,-20 h70 v70 h-70 Z M-50,-20 l28,-28 h70 l-28,28 M20,50 l28,-28 v-70", "M0,-12 a12,12 0 1 0 0.1,0 M0,-14 q-24,-50 0,-56 q24,6 0,56 M12,-2 q50,-24 56,0 q-6,24 -56,0 M0,14 q-24,50 0,56 q24,-6 0,-56 M-12,-2 q-50,-24 -56,0 q6,24 56,0", "M-60,0 q60,-56 120,0 q-60,56 -120,0 M0,-18 a18,18 0 1 0 0.1,0 M-40,-34 l-10,-18 M0,-44 v-20 M40,-34 l10,-18", "M-64,20 l22,-50 l22,50 l22,-50 l22,50 l22,-50 l22,50"];
const Margin: React.FC<{ k: string; from: number; t: number }> = ({ k, from, t }) => <>{[0, 1, 2, 3].map((i) => <G key={i} x={170 + i * 246 + R(`${k}x${i}`, -34, 34)} y={1772 + R(`${k}y${i}`, -46, 40)} r={R(`${k}r${i}`, -14, 14)} s={0.95}><L d={MARG[(i + k.length) % 5]} w={6} o={0.5} on={from <= 0 && i < 2 ? 1 : ramp(t, from + 0.6 + i * 1.5, 1.2)} /></G>)}</>;

// ---------------------------------------------------------------- the pictures
type Shot = { from: number; swipe?: boolean; el: (t: number) => React.ReactNode };
const kids = Array.from({ length: 42 }, (_, i) => i), order = [...kids].sort((a, b) => random(`bd-o${a}`) - random(`bd-o${b}`)), rank = kids.map((i) => order.indexOf(i));
const Mini: React.FC<{ x: number; y: number; hit: number; t: number; i: number }> = ({ x, y, hit, t, i }) => { const j = hit > 0 && hit < 1 ? 7 * Math.sin(t * 60 + i) : 0, c = hit > 0 ? RED : INK; return <G x={x + j} y={y} s={0.92}>{hit > 0 ? <L d="M-26,-54 L-46,-84 L-18,-72 L-10,-104 L6,-74 L30,-98 L26,-56 Z" c={c} fill={c} w={5} /> : <L d="M-24,-58 q24,-26 48,0" w={9} />}<circle cy={-40} r={27} fill={PAPER} stroke={c} strokeWidth={6} /><L d="M-28,40 Q-32,-8 0,-10 Q32,-8 28,40 Z" c={c} fill={hit > 0 ? "#FBD6D3" : PALE} w={6} /><circle cx={-9} cy={-42} r={4} fill={c} /><circle cx={9} cy={-42} r={4} fill={c} /><L d={hit > 0 ? "M-7,-27 q7,-9 14,0" : "M-8,-28 h16"} c={c} w={4} /></G>; };
// a dull or a lively doodled video for the feed
const Vid: React.FC<{ n: number; t: number }> = ({ n, t }) => { const k = ((n % 5) + 5) % 5; return <><rect x={-140} y={-262} width={280} height={524} fill={n % 2 ? "#EEF3FD" : PAPER} />
  {k === 0 ? <><L d={`M-90,60 h180`} /><L d={`M-60,58 q0,-70 60,-70 q46,0 46,40 q0,26 -26,26 q-22,0 -22,-20 M46,58 h40 q14,-30 0,-48`} /></> : k === 1 ? <G y={20} s={1 + 0.04 * Math.sin(t * 9)}><L d="M-70,-10 L-80,-80 L-34,-50 H34 L80,-80 L70,-10 Q66,60 0,62 Q-66,60 -70,-10 Z" fill={PAPER} /><L d="M-30,0 v8 M30,0 v8 M-10,26 q10,10 20,0 M-100,14 h40 M60,14 h40" /></G> : k === 2 ? <G y={20} r={t * 60}><circle r={78} fill={PAPER} stroke={INK} strokeWidth={8} /><L d="M0,-78 V78 M-78,0 H78 M-55,-55 Q0,0 -55,55 M55,-55 Q0,0 55,55" w={6} /></G> : k === 3 ? <><L d="M-84,70 Q-90,-10 0,-10 Q90,-10 84,70 Z" fill={PALE} /><L d={`M-40,-40 q-14,-24 0,-44 t0,-44 M0,-40 q-14,-24 0,-44 t0,-44 M40,-40 q-14,-24 0,-44 t0,-44`} w={6} /></> : <><L d="M-60,80 L0,-90 L60,80 M-36,16 H36" /><L d="M-100,80 H100" /></>}
  <L d="M-112,206 h120 M-112,232 h76" w={7} o={0.6} /><L d="M104,60 q-22,-26 -22,-6 q0,12 22,28 q22,-16 22,-28 q0,-20 -22,6 Z" w={5} /></>; };
const Feed: React.FC<{ at: number[]; t: number; base?: number }> = ({ at, t, base = 0 }) => { const u = at.reduce((s, a) => s + ramp(t, a, 0.26), 0), n = Math.floor(u), f = u - n; return <><G y={-f * 524}><Vid n={base + n} t={t} /></G>{f > 0 ? <G y={(1 - f) * 524}><Vid n={base + n + 1} t={t} /></G> : null}</>; };
const Face: React.FC<{ x: number; y: number; s?: number; mouth: ManP["mouth"]; hair?: ManP["hair"]; look?: P2; lids?: number; blink?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children, ...m }) => <G x={x} y={y} s={s}><Man x={0} y={250} headOnly {...m} />{children}</G>;
const blinkAt = (t: number) => ((t + 0.7) % 2.9) < 0.14 ? 0 : 1;
const Bub: React.FC<{ d?: string; x: number; y: number; w: number; h: number; tail: P2[]; on: number; children?: React.ReactNode }> = ({ x, y, w, h, tail, on, children }) => { const s = pop(on, 0, 8, 0.4); return on <= 0 ? null : <>{tail.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9 + i * 7} fill={PAPER} stroke={INK} strokeWidth={6} />)}<G x={x} y={y} s={Math.min(1.04, s)}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(w, h) * 0.42} fill={PAPER} stroke={INK} strokeWidth={8} />{children}</G></>; };

// under water: a big fish, a jellyfish that pumps itself up, two small fish, weeds, bubbles
const FishS: React.FC<{ x: number; y: number; s?: number; r?: number }> = (p) => <G {...p}><L d="M-96,0 Q-60,-52 30,-44 Q96,-34 104,6 Q50,40 -40,30 Q-80,24 -96,0 Z" fill={PAPER} /><L d="M-92,0 l-44,-34 q2,30 12,38 q-12,12 -4,34 Z" fill={PAPER} /><L d="M70,-10 v4 M30,28 q-10,30 -34,30 M64,20 q20,2 36,-8 M20,-20 q-16,20 0,38" /></G>;
const Nature: React.FC<{ t: number }> = ({ t }) => { const k = Math.sin(t * 5), jy = 128 - 14 * Math.sin(t * 5 - 0.8);
  return <><rect width={760} height={330} fill={PALE} /><L d={`M${-80 + 20 * Math.sin(t * 2)},26 ${Array.from({ length: 13 }, () => "q36,-22 72,0").join(" ")}`} w={6} o={0.7} />
    {[60, 104, 700].map((x, i) => <L key={x} d={`M${x},340 q${22 * Math.sin(t * 2 + i)},-40 0,-76 q${-22 * Math.sin(t * 2 + i)},-34 ${8 * Math.sin(t * 2 + i)},-${40 + i * 14}`} w={11} />)}
    <FishS x={lerp(190, 470, 0.5 - 0.5 * Math.cos(t * 0.9 + 0.6))} y={196 + 14 * Math.sin(t * 2.2)} s={1.05} r={5 * Math.sin(t * 2.2)} /><FishS x={250 + 40 * Math.sin(t)} y={84} s={0.42} /><FishS x={370 + 40 * Math.sin(t + 0.5)} y={98} s={0.36} />
    <G x={620} y={jy} s={1}><L d={[-42, -14, 14, 42].map((x, i) => `M${x},20 q${16 * Math.sin(t * 4 + i)},34 0,64 q${-16 * Math.sin(t * 4 + i)},30 0,${46 - 10 * k}`).join(" ")} w={6} /><L d={`M${-66 - 6 * k},24 Q${-70 - 6 * k},-62 0,-${66 - 6 * k} Q${70 + 6 * k},-62 ${66 + 6 * k},24 q-17,16 -33,0 q-17,16 -33,0 q-17,16 -33,0 q-17,16 -33,0 Z`} fill={PAPER} /><L d="M-20,-14 v8 M20,-14 v8 M-10,6 q10,8 20,0" /></G>
    {[0, 1, 2].map((i) => { const u = (t * 0.5 + i / 3) % 1; return <circle key={i} cx={520 + 8 * Math.sin(t * 4 + i * 2)} cy={310 - 260 * u} r={6 + i * 2} fill="none" stroke={INK} strokeWidth={5} opacity={0.8 * (1 - u)} />; })}</>; };
const Laundry: React.FC<{ t: number; k: number }> = ({ t, k }) => <><L d="M-10,64 Q380,96 780,64" w={6} />{[0, 1, 2, 3].map((i) => i < k ? <G key={i} x={212 + i * 122} y={84}><L d={i % 2 ? "M-40,0 H40 V96 H4 V30 H-4 V96 H-40 Z" : "M-34,0 L-56,26 L-38,40 L-34,34 V92 H34 V34 L38,40 L56,26 L34,0 Q0,18 -34,0 Z"} fill={PALE} /><L d="M-26,-10 v16 M26,-10 v16" w={8} /></G> : null)}<Man x={94} y={300} s={0.6} stand rh={[96, -300 + 30 * Math.sin(t * 1.4)]} lids={1} /><Man x={664} y={300} s={0.6} stand lh={[-96, -300 + 30 * Math.sin(t * 1.4 + 2)]} lids={1} hair="cap" /></>;
const Out5: React.FC<{ x: number; y: number; v: number; on: number; label: string; children: React.ReactNode; max?: number; c?: string }> = ({ x, y, v, on, label, children, max = 5, c = YEL }) => <G x={x} y={y}>{children}<rect x={-70} y={-lerp(0, (v / max) * 420, on)} width={140} height={lerp(0, (v / max) * 420, on)} fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" /><rect x={-70} y={-420} width={140} height={420} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="4 16" strokeLinecap="round" />{on > 0.6 ? <Tx x={0} y={-lerp(0, (v / max) * 420, on) - 26} s={72}>{label}</Tx> : null}</G>;

const shots = (T: T): Shot[] => [
  { from: -1, el: (t) => {
    const reach = ramp(t, T.would, 0.45), z = ramp(t, T.only, 0.6), dream = t - T.press, zapped = t >= T.zap;
    return <><Margin k="h" from={0} t={t} /><G x={540} y={780} s={1 + 0.1 * z}><G x={-540} y={-730 - 20 * z}>
      <Room /><Clock x={752} y={500} r={70} min={(t * 1.2) % 60} span={15 * ramp(t, T.min15, 0.9)} />
      <Chair x={370} y={850} s={1.05} /><Wire t={t} /><Man x={370} y={850} s={1.05} look={t > T.only ? [1, 0.6] : t > T.phone ? [-0.9, -0.3] : [Math.sin(t * 2.2) > 0.2 ? 1 : 0.1, 0.5]} mouth={t > T.would ? "wavy" : "flat"} lids={t > T.only ? 0 : 1} blink={blinkAt(t)} rh={[lerp(52, 236, reach), lerp(32, -36, reach) + (reach >= 1 ? 6 * Math.sin(t * 22) : 0)]} />
      <Stand x={726} y={930} s={1.06 + 0.06 * Math.sin(Math.max(0, t - T.btn) * 9) * (inside(t, T.btn, T.press) ? 1 : 0)} />
      {inside(t, T.phone, T.only) ? <G x={570} y={680} s={0.32}><Phone x={0} y={0} id="p0"><Vid n={1} t={t} /></Phone></G> : null}{inside(t, T.phone, T.only) ? <Cross x={570} y={680} on={ramp(t, T.phone + 0.2, 0.3)} /> : null}
      {inside(t, T.book, T.only) ? <><Book x={756} y={690} s={0.85} /><Cross x={756} y={690} on={ramp(t, T.book + 0.2, 0.25)} /></> : null}
      {dream > 0 && t < T.would ? <Bub x={690} y={590} w={440} h={280} tail={[[470, 640]]} on={dream}><G x={-120} y={46} s={0.62}><Btn x={0} y={0} s={1} down={t > T.press + 0.25 ? 1 : 0} /></G><Bolt x={2} y={0} s={zapped ? 0.95 : 0.6} r={-60} /><G x={118} y={14}><Face x={0} y={0} s={0.9} mouth={zapped ? "o" : "flat"} hair={zapped ? "shock" : "tuft"} /></G></Bub> : null}
      {t > T.would ? <Tx x={590} y={650} s={210 * Math.min(1.1, pop(t, T.would, 8, 0.4))} c={INK}>?</Tx> : null}
    </G></G></>; } },
  { from: T.shock, swipe: true, el: (t) => { const n = Math.round(18 * ramp(t, T.n18, 0.9, (x) => x));
    return <><Margin k="s" from={T.shock} t={t} />{kids.map((i) => <Mini key={i} i={i} t={t} x={150 + (i % 7) * 130} y={470 + Math.floor(i / 7) * 138} hit={rank[i] < n ? clamp01((t - T.n18 - (rank[i] / 18) * 0.9) * 2 + 0.02) : 0} />)}<Tx x={540} y={330} s={118}><tspan fill={n ? RED : INK}>{n || ""}</tspan>{n ? " / 42" : "42"}</Tx></>; } },
  { from: T.one, el: (t) => { const u = ramp(t, T.one + 0.25, T.n190 + 0.75 - T.one, (x) => x * x), n = Math.max(1, Math.round(190 * u)), d = Math.floor(t * 10) % 2;
    return <><Margin k="s" from={T.shock} t={t} /><G x={330} y={870} s={1.12}><Man x={0} y={0} stand hair="shock" mouth="wavy" look={[1, 0.8]} rh={[232, -40 + 34 * d]} lh={[-120, -60]} /></G><Stand x={716} y={930} down={d} s={1.2} /><Sparks x={716} y={880} r={150} t={t} on={d ? 1 : 0.4} /><Tx x={650} y={520} s={250} c={RED}>{n}</Tx></>; } },
  { from: T.before, el: (t) => { const p = ramp(t, T.pay - 1.3, 0.4), x = ramp(t, T.noZap - 0.4, 0.3);
    return <><Margin k="s" from={T.shock} t={t} /><Man x={320} y={850} s={1.15} stand mouth="sad" look={[1, 0.2]} rh={[lerp(60, 190, p), lerp(20, -110, p)]} lh={[-110, -20]} />{p > 0 ? [0, 1, 2].map((i) => <Coin key={i} x={lerp(500, 556 + i * 10, p)} y={lerp(860, 690 - i * 32, p)} s={1.05} />) : null}<Bolt x={770} y={660} s={2.3 + 0.2 * Math.sin(t * 9)} r={5 * Math.sin(t * 14)} />{x > 0 ? <Cross x={770} y={660} s={1.7} on={x} /> : null}<L d="M880,470 q50,190 0,380" w={0.1} /></>; } },
  { from: T.hard, el: (t) => { const g = ramp(t, T.hard, 1.7);
    return <><Margin k="s" from={T.shock} t={t} /><Room /><Clock x={740} y={530} r={74} min={(t * 3) % 60} span={15} /><Chair x={470} y={850} s={1.1} /><Man x={470} y={850} s={1.1} lids={1} mouth="sad" headDy={20 * g} tilt={-8 * g} look={[0, 0.8]} /><Scrib x={470} y={lerp(300, 474, ramp(t, T.hard, 0.35))} s={0.7 + 0.45 * g} t={t} look={[0, 1]} legs={false} hands={[[-108, 70], [108, 70]]} /></>; } },
  { from: T.you, el: (t) => { const at = [T.swipe1, T.swipe1 + 0.55, T.but + 0.1, T.but + 0.55, T.but + 1.0, T.more + 0.3, T.more + 0.75], g = at.reduce((s, a) => s + ramp(t, a, 0.3), 0), k = inside(t, T.yourBtn, T.dull) ? Math.abs(Math.sin((t - T.yourBtn) * 6)) : 0;
    return <><Margin k="y" from={T.shock} t={t} /><Phone x={360} y={770} s={1.45} id="p1"><Feed at={at} t={t} /><G x={0} y={196} s={0.62 + 0.14 * k}>{t < T.swipe1 && t > T.yourBtn ? <Btn x={0} y={0} /> : null}</G></Phone>
      {at.some((a) => inside(t, a - 0.08, a + 0.22)) ? <L d="M646,900 V640 M612,676 L646,636 L680,676" c={RED} w={13} /> : null}
      <Scrib x={820} y={1010 - 70 * (g / 7)} s={0.62 + 0.13 * g} t={t} look={[-1, -0.2]} lid={0.5 + 0.03 * g} /></>; } },
  { from: T.claim, swipe: true, el: (t) => { const n = t > T.ideas ? Math.min(5, 1 + Math.floor((t - T.ideas) / 0.16)) : 0;
    return <><Margin k="c" from={T.claim} t={t} /><rect x={90} y={400} width={900} height={560} rx={30} fill={PAPER} stroke={INK} strokeWidth={10} /><L d="M130,880 H950" w={9} o={0.35} /><L d={`M130,880 H${lerp(150, 620, ramp(t, T.claim, 5, (x) => x))}`} w={11} c={RED} /><L d="M136,912 v26 l22,-13 Z" fill={INK} />
      <Tx x={540} y={1050} s={62}>Veritasium</Tx><Tx x={540} y={1112} s={38}>Why Boredom is Good For You</Tx>
      <Scrib x={540} y={690} s={1.35} t={t} lid={lerp(0.5, 0.12, ramp(t, T.good, 0.3))} mouth={t > T.good ? "M-22,28 q22,22 44,0" : undefined} hands={[[-130, t > T.good ? -50 : 60], [130, t > T.good ? -50 : 60]]} />
      {Array.from({ length: n }, (_, i) => <Bulb key={i} x={540 + [-300, 300, -200, 200, 0][i]} y={[590, 590, 480, 480, 460][i]} s={0.8 * Math.min(1.1, pop(t, T.ideas + i * 0.16, 8, 0.4))} />)}</>; } },
  { from: T.exp, el: (t) => { const u = clamp01((t - T.exp - 0.3) / (T.then - T.exp - 0.3)) * 7, row = Math.min(6, Math.floor(u)), f = u - Math.floor(u);
    const num = (i: number) => `00${Math.floor(R(`n${i}`, 1, 9))} ${100 + Math.floor(R(`m${i}`, 0, 899))} ${100 + Math.floor(R(`q${i}`, 0, 899))}`;
    return <><Margin k="c" from={T.claim} t={t} /><G x={290} y={760} r={-3}><rect x={-190} y={-360} width={380} height={720} rx={12} fill={PALE} stroke={INK} strokeWidth={8} />{Array.from({ length: 11 }, (_, i) => <Tx key={i} x={0} y={-290 + i * 62} s={42}>{num(i)}</Tx>)}</G>
      <G x={760} y={760} r={2}><rect x={-210} y={-360} width={420} height={720} rx={12} fill={PAPER} stroke={INK} strokeWidth={8} />{Array.from({ length: row + 1 }, (_, i) => <Tx key={i} x={-160} y={-270 + i * 92} s={50} a="start">{i < row || u >= 7 ? num(i) : num(i).slice(0, Math.ceil(f * 11))}</Tx>)}
        <G x={-150 + 300 * f} y={-286 + row * 92 + 10 * Math.sin(t * 24)}><L d="M0,0 L16,-44 L116,-166 L150,-140 L46,-20 Z M16,-44 L46,-20" fill={PALE} /></G></G>
      <Clock x={540} y={400} r={74} min={15 * clamp01(u / 7)} span={15 * clamp01(u / 7)} />
      <Scrib x={540} y={1130} s={0.62 + 0.5 * clamp01(u / 7)} t={t} look={[0, -1]} lid={0.6} legs={false} /></>; } },
  { from: T.then, el: (t) => { const on = (i: number) => Math.min(1.08, pop(t, T.what + i * 0.42, 9, 0.45));
    return <><Margin k="c" from={T.claim} t={t} /><G x={0} y={0}><Cup x={440} y={760} s={1.5 + 0.12 * Math.sin(Math.max(0, t - T.cups) * 10) * (inside(t, T.cups, T.cups + 0.63) ? 1 : 0)} /><Cup x={650} y={760} s={1.5 + 0.12 * Math.sin(Math.max(0, t - T.cups) * 10) * (inside(t, T.cups, T.cups + 0.63) ? 1 : 0)} /></G>{t < T.what ? <Tx x={545} y={560} s={150}>?</Tx> : null}
      <G x={210} y={470} s={on(0)}><Cup x={0} y={30} s={0.8} /><L d="M0,-30 V-90 M0,-50 q-44,-6 -50,-44 q44,2 50,44 M0,-70 q44,-6 50,-44 q-44,2 -50,44" fill={PALE} /></G>
      <G x={850} y={480} s={on(1)}><Cup x={-76} y={0} s={0.55} r={90} /><Cup x={76} y={0} s={0.55} r={-90} /><L d="M-28,0 q28,44 56,0" w={6} /></G>
      <G x={210} y={1040} s={on(2)}><Face x={0} y={40} s={0.8} mouth="smile" /><Cup x={0} y={-66} s={0.7} r={180} /></G>
      <G x={860} y={1040} s={on(3)}><Cup x={0} y={40} s={0.85} /><L d="M-30,-40 L-50,-120 M0,-40 V-130 M30,-40 L46,-116 M46,-116 l14,-24 M-50,-120 l-8,-22" w={9} /></G></>; } },
  { from: T.bored, el: (t) => { const a = Math.round(11 * ramp(t, T.bored + 0.5, T.n11 + 0.3 - T.bored - 0.5, (x) => x)), b = Math.round(7 * ramp(t, T.others, T.n7 + 0.1 - T.others, (x) => x)), pos = (i: number): P2 => [((i % 3) - 1) * 118, -Math.floor(i / 3) * 128];
    return <><Margin k="c" from={T.claim} t={t} /><Shelf y={950} />{Array.from({ length: a }, (_, i) => <Bulb key={i} x={300 + pos(i)[0]} y={880 + pos(i)[1]} s={1.05} />)}{Array.from({ length: b }, (_, i) => <Bulb key={i} x={780 + pos(i)[0]} y={880 + pos(i)[1]} s={1.05} />)}
      <Scrib x={300} y={1070} s={0.85} t={t} legs={false} look={[0.4, -1]} /><Face x={780} y={1070} s={0.9} mouth="flat" look={[-0.4, -1]} />
      {t > T.n11 ? <Tx x={300} y={410} s={150}>11</Tx> : null}{t > T.n7 ? <Tx x={780} y={520} s={150}>7</Tx> : null}</>; } },
  { from: T.repeat, swipe: true, el: (t) => { const m = ramp(t, T.but2, 0.5), sx = lerp(1300, 540 + 230 * Math.sin((t - T.but2) * 1.5), m), sy = lerp(1300, 760 + 60 * Math.cos((t - T.but2) * 2.3), m), pos = (i: number): P2 => [((i % 3) - 1) * 118, -Math.floor(i / 3) * 128];
    return <><Margin k="r" from={T.repeat} t={t} /><Shelf y={950} />{Array.from({ length: 11 }, (_, i) => <Bulb key={i} x={300 + pos(i)[0]} y={880 + pos(i)[1]} s={1.05} />)}{Array.from({ length: 7 }, (_, i) => <Bulb key={i} x={780 + pos(i)[0]} y={880 + pos(i)[1]} s={1.05} />)}<Scrib x={300} y={1070} s={0.85} t={t} legs={false} look={[1, -0.6]} lid={0.3} /><Face x={780} y={1070} s={0.9} mouth="flat" />
      {m > 0 ? <G x={sx} y={sy} r={-20}><circle r={170} fill="#FFFFFF" fillOpacity={0.55} stroke={INK} strokeWidth={16} /><L d="M0,176 V360" w={44} /><L d="M0,196 V350" w={22} c={PALE} />{t > T.check ? <G r={20}><Tx x={0} y={74} s={220 * Math.min(1.1, pop(t, T.check, 8, 0.4))}>?</Tx></G> : null}</G> : null}</>; } },
  { from: T.grp1, el: (t) => { const f = ramp(t, T.film - 0.1, 0.35);
    return <><Margin k="r" from={T.repeat} t={t} /><Tv x={170} y={lerp(600, 380, f)} w={760} h={350} id="tv1"><Laundry t={t} k={1 + Math.floor(clamp01((t - T.men) / 3) * 3.2)} /></Tv><Scrib x={130} y={lerp(1010, 756, f)} s={lerp(1, 0.75, f)} t={t} look={[0.6, -1]} lid={0.72} />{f > 0 ? <G y={lerp(500, 0, f)} o={f}><Tv x={170} y={840} w={760} h={330} id="tv2"><Nature t={t} /></Tv></G> : null}</>; } },
  { from: T.all2, el: (t) => { const on = (i: number) => Math.min(1.08, pop(t, T.feather - 0.7 + i * 0.22, 9, 0.4));
    return <><Margin k="r" from={T.repeat} t={t} /><Feather x={530} y={850 + 12 * Math.sin(t * 2)} s={1.4} r={8 + 5 * Math.sin(t * 1.7)} />
      <G x={210} y={520} s={1.25 * on(0)}><L d="M-92,-60 H70 V84 H-92 Z" fill={PAPER} /><L d="M-68,-28 q14,-16 28,0 t28,0 t28,0 M-68,8 q14,-16 28,0 t28,0 M-68,44 q14,-16 28,0" w={6} /><Feather x={26} y={-34} s={0.4} r={20} /></G>
      <G x={890} y={500} s={1.05 * on(1)}><L d="M-100,-52 Q0,-34 100,-52 Q82,0 100,52 Q0,34 -100,52 Q-82,0 -100,-52 Z" fill={PALE} /><L d="M-60,-20 l20,16 M40,14 l22,-16" w={5} /><Feather x={74} y={-70} s={0.22} r={50} /><Feather x={-60} y={-76} s={0.18} r={-30} /></G>
      <G x={220} y={1010} s={on(2)}><Face x={0} y={0} s={1.15} mouth="smile" blink={0} /><Feather x={118} y={-20} s={0.34} r={-70 + 14 * Math.sin(t * 12)} /></G>
      <G x={870} y={1030} s={1.35 * on(3)}><Feather x={34} y={-70} s={0.36} r={6} /><L d="M-62,40 Q-60,-58 -20,-50 Q0,-36 20,-50 Q60,-58 62,40 Z" fill={PAPER} /><L d="M-62,16 H62 V42 H-62 Z" fill={INK} /><L d="M-112,40 Q0,74 112,40 Q0,54 -112,40 Z" fill={PAPER} /></G></>; } },
  { from: T.diff, el: (t) => { const on = ramp(t, T.diff, 0.8);
    return <><Margin k="r" from={T.repeat} t={t} /><Shelf y={980} /><Out5 x={320} y={980} v={2.88} on={on} label="2,9">{null}</Out5><Out5 x={760} y={980} v={2.81} on={on} label="2,8">{null}</Out5><Scrib x={320} y={1080} s={0.75} t={t} legs={false} /><G x={760} y={1086} s={0.3}><L d="M-300,-180 H300 V200 H-300 Z" w={26} fill="#F2F6FE" /><G x={0} y={40} s={1.7}><L d="M-96,0 Q-60,-52 30,-44 Q96,-34 104,6 Q50,40 -40,30 Q-80,24 -96,0 Z M-92,0 l-44,-34 q2,30 12,38 q-12,12 -4,34 Z" fill={PALE} w={12} /></G></G>
      {t > T.none ? <Tx x={540} y={800} s={210 * Math.min(1.1, pop(t, T.none, 8, 0.4))}>=</Tx> : null}<Tx x={540} y={470} s={44}>գաղափարների որակը՝ 5-ից</Tx></>; } },
  { from: T.hope, el: (t) => { const u = clamp01((t - T.genius) / 0.55), fy = u * u;
    return <><Margin k="r" from={T.repeat} t={t} /><Scrib x={540} y={840} s={2.6} t={t} look={[0, t > T.genius ? 1 : -1]} lid={0.42} hands={[[-120, 70], [120, 70]]} mouth={t > T.genius + 0.4 ? "M-20,40 q20,-14 40,0" : undefined} />
      <G x={540 + 330 * fy} y={lerp(608, 1090, fy)} r={fy * 160} s={1.9}><L d="M-62,-6 V44 Q0,72 62,44 V-6 Z" fill={INK} /><L d="M0,-62 L136,-14 L0,34 L-136,-14 Z" fill={INK} c={PAPER} w={5} /><L d="M0,-62 L136,-14 L0,34 L-136,-14 Z" w={6} /><L d="M0,-14 L96,10 V66" c={YEL} w={8} /><L d="M96,66 l-12,34 h24 Z" c={YEL} fill={YEL} /></G></>; } },
  { from: T.signal, swipe: true, el: (t) => { const r = t > T.bell ? 1 : 0, b = ramp(t, T.many, 0.5);
    return <><Margin k="g" from={T.signal} t={t} /><L d="M330,1190 V1080 Q170,980 180,760 Q200,400 560,396 Q880,400 896,690 L960,830 Q966,852 900,860 L896,960 Q890,1040 720,1030 L712,1190" fill={PAPER} w={11} /><L d="M820,700 h34 M800,650 q30,-18 62,0" w={10} /><L d="M824,944 H896" w={9} />
      <Scrib x={lerp(500, 420, b)} y={760} s={1.25} t={t} look={[r ? 1 : 0, r ? -0.4 : 0]} lid={r ? 0.2 : 0.5} hands={b > 0 ? [[-120, 60], [150 + (r ? 14 * Math.sin(t * 13) : 0), -20]] : [[-116, 60], [116, 60]]} />{b > 0 ? <G s={b} x={650} y={650}><Bell x={0} y={0} s={0.95} t={t} ring={r} /><L d={`M0,90 Q-10,120 ${-46 + (r ? 14 * Math.sin(t * 13) : 0)},112`} w={7} /></G> : null}{t < T.many ? <Tx x={560} y={600} s={150}>?</Tx> : null}</>; } },
  { from: T.hunger, el: (t) => { const a = ramp(t, T.eat - 0.25, 0.35), b = ramp(t, T.says, 0.4), c = ramp(t, T.nothing + 1.0, 0.5), q = t > T.what2;
    return <><Margin k="g" from={T.signal} t={t} /><Man x={220} y={640} s={0.62} stand mouth="sad" shirt={PAPER} look={[0.6, 0.6]} lh={[-34, -50]} rh={[96, 0]} /><G x={224} y={596} s={0.42}><L d="M-30,-90 Q-40,-40 20,-30 Q90,-20 70,40 Q40,90 -30,70 Q-80,50 -50,10" fill={PALE} w={12} /></G><Bell x={362} y={452} s={0.6} t={t} ring={t < T.says ? 1 : 0} />
      <L d="M440,600 H640 M600,564 L642,600 L600,636" w={12} on={a} />{a > 0 ? <G x={810} y={620} s={Math.min(1.05, pop(t, T.eat, 9, 0.45))}><L d="M-140,20 a140,46 0 1 0 280,0 a140,46 0 1 0 -280,0" fill={PAPER} /><L d="M-86,16 q10,-70 86,-70 q76,0 86,70 q-86,34 -172,0" fill={PALE} /><L d="M-40,-80 q-14,-22 0,-40 M4,-86 q-14,-22 0,-40 M48,-80 q-14,-22 0,-40" w={6} /></G> : null}
      {b > 0 ? <G y={lerp(120, 0, b)} o={b}><Scrib x={220} y={1050} s={1.05} t={t} legs={false} look={[1, 0]} lid={0.25} /><Bell x={362} y={902} s={0.6} t={t} ring={1} /></G> : null}
      <L d="M420,990 H520 Q590,990 620,900 M420,990 H680 M420,990 H520 Q590,990 620,1080 M590,924 L622,896 L646,930 M646,960 L684,990 L646,1020 M594,1050 L622,1084 L650,1056" w={11} on={c} />
      {c >= 1 ? <Tx x={820} y={1050 + (q ? 8 * Math.sin(t * 8) : 0)} s={(q ? 250 : 200) * Math.min(1.1, pop(t, T.find - 0.3, 8, 0.4))}>?</Tx> : null}</>; } },
  { from: T.oneMan, el: (t) => { const up = ramp(t, T.oneMan + 0.2, 0.4), bk = ramp(t, T.takes - 0.15, 0.3), o = 1, d = t > T.presses + 0.25 ? 1 : 0;
    return <><Margin k="g" from={T.signal} t={t} /><L d="M540,380 V1200" w={7} o={0.4} /><Man x={280} y={lerp(900, 840, up)} s={1.05} stand={up > 0.5} mouth={bk > 0.5 ? "smile" : "flat"} look={[0, bk > 0.5 ? 0.9 : 0]} lids={bk > 0.5 ? 0 : 1} lh={[lerp(-52, -78, bk), lerp(30, -66, bk)]} rh={[lerp(52, 78, bk), lerp(30, -66, bk)]} />{bk > 0 ? <Book x={280} y={lerp(1000, 762, bk)} s={0.95} /> : null}
      {o > 0 ? <G x={lerp(500, 0, o)}><Man x={700} y={840} s={1.05} stand mouth={d ? "o" : "flat"} hair={d ? "shock" : "tuft"} look={[1, 0.7]} lids={t < T.other ? 1 : 0} rh={[lerp(60, 178, ramp(t, T.presses, 0.2)), lerp(20, 58, ramp(t, T.presses, 0.2)) + d * 14]} /><Stand x={890} y={960} s={0.9} down={d} /><Sparks x={700} y={590} r={150} t={t} on={d} /></G> : null}</>; } },
  { from: T.swipe, swipe: true, el: (t) => { const guess = ramp(t, T.most, 0.4), sw = ramp(t, T.sw - 0.2, 0.3), l = ramp(t, T.less - 0.1, 0.7), at = [T.swipe + 0.9, T.sw - 0.1, T.sw + 0.4];
    return <><Margin k="w" from={T.swipe} t={t} /><Man x={290} y={830} s={1.12} stand look={[0.9, guess ? -0.4 : 0.6]} mouth={l > 0.5 ? "smile" : "flat"} lids={l > 0.5 ? 0 : 1} rh={[128, -54]} lh={[-70, 30]} /><Phone x={452} y={756} s={0.36} r={8} id="p2"><Feed at={at} t={t} /></Phone>
      {guess < 1 ? <Scrib x={800} y={960} s={1.5} t={t} look={[-1, -0.6]} o={1 - guess} /> : null}
      <Bub x={750} y={560} w={500} h={430} tail={[[440, 610], [476, 588]]} on={(t - T.most) * (guess > 0 ? 1 : 0)}><Phone x={-120} y={0} s={0.5} id="p3"><Feed at={[T.sw, T.sw + 0.4, T.less]} t={t} base={2} /></Phone>{sw > 0 ? <L d="M-14,60 V-70 M-40,-40 L-14,-74 L12,-40" c={RED} w={11} on={sw} /> : null}<Scrib x={128} y={10} s={lerp(1, 0.4, l)} t={t} legs={false} /></Bub></>; } },
  { from: T.exp2, el: (t) => { const at = Array.from({ length: 9 }, (_, i) => T.exp2 + 1.2 + i * 0.52), a = ramp(t, T.sw2, T.moreB + 0.4 - T.sw2), one = ramp(t, T.moreB + 0.7, 0.4);
    return <><Margin k="w" from={T.swipe} t={t} /><Phone x={290} y={660} s={1.02} id="p4"><Feed at={at} t={t} /></Phone>{at.some((x) => inside(t, x - 0.05, x + 0.2)) ? <L d="M494,760 V560 M464,596 L494,556 L524,596" c={RED} w={12} /> : null}<Scrib x={290} y={1070} s={0.85 + 0.55 * a} t={t} legs={false} look={[0, -0.8]} lid={0.5 + 0.15 * a} />
      <G o={0.25 + 0.75 * Math.max(one, t < T.sw2 ? 1 : 0)}><Phone x={790} y={660} s={1.02} id="p5"><Vid n={0} t={t} /><L d={`M-112,248 H${lerp(-100, 112, clamp01((t - T.exp2) / (T.dif - T.exp2)))}`} c={RED} w={10} /></Phone><Scrib x={790} y={1070} s={0.85} t={t} legs={false} look={[0, -0.8]} lid={0.4} /></G></>; } },
  { from: T.dif, el: (t) => { const on = ramp(t, T.dif - 0.05, 0.7), s = ramp(t, T.small - 0.2, 0.4), k = 420 / 7, y1 = 980 - 3.72 * k, y2 = 980 - 3.26 * k;
    return <><Margin k="w" from={T.swipe} t={t} /><Shelf y={980} /><Tx x={540} y={440} s={44}>ձանձրույթը՝ 7-ից</Tx><Out5 x={320} y={980} v={3.72} max={7} on={on} label="3,7" c="#C9C9D0">{null}</Out5><Out5 x={760} y={980} v={3.26} max={7} on={on} label="3,3" c="#C9C9D0">{null}</Out5>
      <G x={300} y={1090} s={0.27}><Phone x={0} y={0} id="p6"><Vid n={1} t={t} /></Phone></G><L d="M374,1130 V1050 M354,1074 L374,1048 L394,1074" c={RED} w={10} /><G x={760} y={1090} s={0.27}><Phone x={0} y={0} id="p7"><Vid n={0} t={t} /></Phone></G>
      {s > 0 ? <><L d={`M410,${y1} H670`} w={6} on={s} /><L d={`M410,${y2} H670`} w={6} on={s} /><L d={`M540,${y1 - 70} V${y1 - 10} M522,${y1 - 32} L540,${y1 - 8} L558,${y1 - 32} M540,${y2 + 70} V${y2 + 10} M522,${y2 + 32} L540,${y2 + 8} L558,${y2 + 32}`} on={s} w={9} /></> : null}</>; } },
  { from: T.older, el: (t) => { const at = Array.from({ length: 6 }, (_, i) => T.older + 0.4 + i * 0.5), e = t > T.notSeen;
    return <><Margin k="w" from={T.swipe} t={t} /><Chair x={540} y={880} s={1.12} /><Man x={540} y={880} s={1.12} hair="old" look={[Math.sin(t * 3), 0.6]} lh={[-104, -40]} rh={[104, -40]} shirt={PALE} /><Phone x={408} y={800} s={0.34} r={-8} id="p8"><Feed at={at} t={t} /></Phone><Phone x={672} y={800} s={0.34} r={8} id="p9"><Vid n={0} t={t} /></Phone><Scrib x={190} y={760} s={0.95} t={t} legs={false} look={[1, 0]} /><Scrib x={890} y={760} s={0.95} t={t} legs={false} look={[-1, 0]} />{e ? <Tx x={540} y={480} s={190 * Math.min(1.1, pop(t, T.notSeen, 8, 0.4))}>=</Tx> : null}</>; } },
  { from: T.empty, swipe: true, el: (t) => { const c = 20 * ramp(t, T.sit, T.fun - T.sit, (x) => x), th = t - T.fun;
    return <><Margin k="e" from={T.empty} t={t} /><Room /><Clock x={740} y={530} r={74} min={c} span={c} /><Chair x={460} y={850} s={1.1} /><Man x={460} y={850} s={1.1} lids={th > 0 ? 0 : 1} look={[0.3 * Math.sin(t * 1.4), t > T.sit ? -0.8 : 0.3]} mouth="flat" blink={blinkAt(t)} />
      <Scrib x={840} y={1000} s={0.8} t={t} look={[-1, -0.3]} />{t > T.sit + 0.3 ? <Bub x={250} y={470} w={210} h={130} tail={[[366, 560]]} on={t - T.sit - 0.3}>{[-1, 0, 1].map((k) => <circle key={k} cx={k * 48} cy={-6 * Math.max(0, Math.sin(t * 4 - k))} r={12} fill={INK} />)}</Bub> : null}</>; } },
  { from: T.better, el: (t) => { const g = ramp(t, T.went - 0.2, 0.4), e = ramp(t, T.expected - 0.1, 0.4), bx = -60 + 26 * Math.sin(t * 1.3), bob = 8 * Math.sin(t * 3);
    return <><Margin k="e" from={T.empty} t={t} /><Chair x={540} y={950} s={1.1} /><Man x={540} y={950} s={1.1} mouth="flat" look={[t > T.expected ? 0.8 : -0.8, -0.7]} blink={blinkAt(t)} />
      {g > 0 ? <Bub x={280} y={530} w={430} h={330} tail={[[430, 690], [402, 716]]} on={t - T.went + 0.25}><G x={bx + 40} y={10 + bob} s={1.1}><L d="M-90,20 H90 L54,66 H-54 Z M-56,20 L0,-70 L56,20 M0,-70 V20" fill={PAPER} /></G><L d="M-150,94 q30,-20 60,0 t60,0 t60,0 t60,0 t60,0" w={6} /></Bub> : null}
      {e > 0 ? <G o={0.75}><Bub x={800} y={530} w={430} h={330} tail={[[652, 690], [680, 716]]} on={t - T.expected + 0.15}><L d="M-110,30 q-40,-10 -26,-50 q10,-34 50,-28 q18,-46 72,-36 q40,8 44,42 q48,-8 58,30 q4,36 -36,42 Z" fill="#C9C9D0" c={GREY} /><L d="M-70,56 l-16,40 M-10,56 l-16,40 M50,56 l-16,40" c={GREY} /></Bub></G> : null}</>; } },
  { from: T.news, el: (t) => <><Margin k="e" from={T.empty} t={t} /><Chair x={290} y={880} s={1.15} /><Chair x={780} y={880} s={1.15} /><Man x={290} y={880} s={1.15} mouth="flat" blink={blinkAt(t)} look={[0, -0.6]} /><Man x={780} y={880} s={1.15} mouth="flat" hair="cap" look={[0, 0.9]} blink={blinkAt(t + 1)} lh={[-82, -60]} rh={[82, -60]} /><G x={780} y={816}><L d="M-104,-60 H104 V76 H-104 Z" fill={PAPER} /><L d="M-80,-34 H40 M-80,-4 H80 M-80,26 H80 M-80,52 H20" w={6} /></G><Tx x={535} y={640} s={170 * Math.min(1.1, pop(t, T.news + 0.5, 8, 0.4))}>≈</Tx></> },
  { from: T.close, swipe: true, el: (t) => { const back = ramp(t, T.dont, 0.4), go = ramp(t, T.close, 0.6) * (1 - back), th = t - T.minute;
    return <><Margin k="z" from={T.close} t={t} /><Room /><Clock x={760} y={520} r={66} min={lerp(0, 1.5, clamp01(th / 2.4)) * 10} /><Chair x={370} y={850} s={1.05} /><Man x={370} y={850} s={1.05} look={th > 0 ? [-0.2, -0.9] : [1, 0.6]} mouth={th > 1 ? "smile" : "flat"} blink={blinkAt(t)} rh={[lerp(52, 236, go), lerp(32, -36, go)]} /><Stand x={726} y={930} s={1.06} />
      {th > 0 ? <Bub x={420} y={330} w={470} h={190} tail={[[378, 458]]} on={th}>{[0, 1, 2].map((i) => <G key={i} x={(i - 1) * 140} s={Math.min(1.05, pop(t, T.minute + 0.45 + i * 0.4, 9, 0.45))}>{i === 0 ? <Book x={0} y={0} s={0.52} /> : i === 1 ? <G r={30} s={0.72}><L d="M-20,0 V-110 H20 V0 M0,0 a56,56 0 1 0 0.1,0 M0,38 a18,18 0 1 0 0.1,0" fill={PAPER} /></G> : <G s={0.62}><circle r={74} fill={PAPER} stroke={INK} strokeWidth={9} /><L d="M0,-30 L30,-8 L18,28 H-18 L-30,-8 Z M0,-30 V-72 M30,-8 L70,-22 M18,28 L44,62 M-18,28 L-44,62 M-30,-8 L-70,-22" fill={INK} /></G>}</G>)}</Bub> : null}</>; } },
  { from: T.isBell, el: (t) => { const p = t > T.ring ? 1 : 0, o = ramp(t, T.door - 0.1, 0.8);
    return <><Margin k="z" from={T.close} t={t} /><G y={-190 * ramp(t, T.end + 0.35, 0.5)}>
      <rect x={300} y={400} width={420} height={790} fill={YEL} stroke={INK} strokeWidth={11} />
      <G x={510} y={0} o={o}><circle cx={90} cy={520} r={52} fill="#FFF6CF" stroke={INK} strokeWidth={8} /><L d="M-200,900 Q-120,760 -20,850 Q80,740 200,880" fill="#FFF0AE" /><L d="M-120,860 V760 M-120,760 q-54,-10 -30,-56 q30,-46 60,0 q24,46 -30,56" fill="#FFF6CF" /><L d="M66,1010 V880" w={14} /><L d="M66,890 q-76,-6 -50,-70 q50,-70 100,0 q26,64 -50,70" fill="#FFF6CF" /><L d="M-200,1010 Q-60,960 60,1010 T210,1000" w={6} /><L d="M-10,560 q16,-20 28,0 q12,-20 28,0 M-50,640 q12,-16 22,0 q10,-16 22,0" w={6} /></G>
      <G x={300} y={795}><g transform={`skewY(${-14 * o}) scale(${1 - 0.72 * o} 1)`}><rect x={0} y={-395} width={420} height={790} fill={PAPER} stroke={INK} strokeWidth={11} /><rect x={54} y={-330} width={312} height={270} fill="none" stroke={INK} strokeWidth={7} /><rect x={54} y={20} width={312} height={300} fill="none" stroke={INK} strokeWidth={7} /><circle cx={376} cy={-14} r={20} fill={PALE} stroke={INK} strokeWidth={8} /></g></G>
      <L d="M60,1190 H1020" w={9} /><G x={796} y={760}><rect x={-44} y={-64} width={88} height={128} rx={18} fill={PAPER} stroke={INK} strokeWidth={8} /><circle r={27 - 4 * p * (Math.floor(t * 7.5) % 2)} fill={RED} stroke="#A81812" strokeWidth={7} />{p && t < T.door + 0.4 ? <L d="M-64,-88 q-26,30 0,66 M64,-88 q26,30 0,66" c={RED} w={9} /> : null}</G>
      <Scrib x={930} y={1030} s={1.0} t={t} look={[-0.9, -0.5]} lid={0.25} hands={[[-108, -210 - 12 * p * (Math.floor(t * 7.5) % 2)], [104, 60]]} />
      {o > 0.05 ? <Man x={lerp(-160, 196, ramp(t, T.door - 0.1, 0.6))} y={890} s={0.98} stand mouth="smile" look={[1, 0]} rh={[lerp(60, 122, o), lerp(20, -60, o)]} /> : null}</G></>; } },
];

const Page: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <><rect width={1080} height={1920} fill={PAPER} /><path d={`${Array.from({ length: 20 }, (_, i) => `M${i * 54 + 27},0 V1920`).join("")}${Array.from({ length: 36 }, (_, i) => `M0,${i * 54 + 15} H1080`).join("")}`} stroke={GRID} strokeWidth={2.5} fill="none" /><g filter="url(#bdBoil)">{children}</g></>
);
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const now = useT(), t = Math.floor(now * 15 + 1e-6) / 15, T = React.useMemo(() => times(S), [S]), list = React.useMemo(() => shots(T), [T]);
  let i = 0; while (i + 1 < list.length && list[i + 1].from <= now + 1e-6) i++;
  const u = list[i].swipe ? ramp(now, list[i].from, 0.34) : 1, seed = 3 + (Math.floor(now * 7.5) % 4);
  const end = T.end + 0.2, two = [["Ձանձրույթը զանգ է", ramp(now, T.bell, 0.3) * (1 - ramp(now, T.swipe - 0.3, 0.2))], ["Ձանձրույթը զանգ է,|իսկ դուռը դու ես բացում", ramp(now, T.isBell, 0.3) * (1 - ramp(now, end, 0.3))]] as const; // the two lines come when the voice says them
  return (<>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs><filter id="bdBoil" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={seed} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={9} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
      <Page>{list[i].el(t)}</Page>
      {u < 1 && i > 0 ? <g transform={`translate(${-40 * u} ${-2040 * u}) rotate(${-5 * u})`}><rect x={0} y={14} width={1080} height={1930} fill="#1D2B55" opacity={0.18} /><Page>{list[i - 1].el(list[i].from - 0.02)}</Page></g> : null}
    </svg>
    {two.map(([text, on]) => on > 0 ? <Title key={text} text={text} on={on} /> : null)}
  </>);
};

const cues = (S: Timeline): Cue[] => { const T = times(S); return [
  { t: T.btn, name: "thud" }, { t: T.zap, name: "click" }, { t: T.n18, name: "pluck2" }, { t: T.n190 + 0.75, name: "ding" }, { t: T.swipe1, name: "swish" }, { t: T.ideas, name: "pluck3" }, { t: T.n11, name: "ding" },
  { t: T.none, name: "thud" }, { t: T.genius, name: "swish" }, { t: T.bell, name: "chime" }, { t: T.presses + 0.25, name: "click" }, { t: T.opp, name: "pluck1" }, { t: T.went, name: "pluck4" }, { t: T.ring, name: "chime" }, { t: T.open, name: "ding" },
]; };

export const BOREDOM: StudioDef = { id: "Boredom", short: "boredom", raw: RAW, Scene, cues, capTop: 1380, ownTitle: ["signal", "closing"] };
