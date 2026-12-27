// «Տարվան անուն տուր»: a theme for the year instead of a resolution (03_shorts/year_theme/). No 3D: one long patchwork cloth in SVG, felt patches, buttons and yarn, moved like stop motion
// (12 pictures a second). The camera travels up the cloth, a patch per beat, always along the red thread; the thread is one curve through all of them (`WAY`), sewn up to `sewnAt(t)`.
// The look was picked by Aik on 27 December 2026 ("1 is great"); its first sketch is year_theme/style/. Used for this Short only.
import React, { useMemo } from "react";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import { COVER } from "./studio";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/year_theme.json";

type P2 = [number, number];
const RED = "#C8322F", GREY = "#8C8C94", OCHRE = "#E9A93A", TEAL = "#4F7C82", SAGE = "#7FA08B", CLAY = "#C9764F", NAVY = "#2F4A5C", MILK = "#FFF3D6", LINEN = "#F7F1E6", BARK = "#5A3B22", INK = "#3A2413", PLUM = "#8A5A78", SKY = "#8FB6C9";
const H = 1920;
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const R = (k: string, a: number, b: number) => a + (b - a) * random(`yt-${k}`);

const times = (S: Timeline) => ({
  year: S.at("hook", "տարվա"), breaks: S.at("hook", "կտրվելու"), n365: S.at("hook", "365"), has: S.at("hook", "ունի"), but: S.at("hook", "Բայց"), thr: S.at("hook", "թել"), never: S.at("hook", "կտրվում"),
  tight: S.beat("tight"), week: S.at("tight", "ամեն"), book: S.at("tight", "գիրք"), tie: S.at("tight", "Թելը"), taut: S.at("tight", "ձիգ"), flag: S.at("tight", "դրոշակի"), third: S.at("tight", "Երրորդ"), ill: S.at("tight", "մրսում"), late: S.at("tight", "չես"), over: S.at("tight", "վերջ"), snap: S.at("tight", "կտրվեց"),
  theme: S.beat("theme"), other: S.at("theme", "ուրիշ"), name: S.at("theme", "անուն"), l1: S.at("theme", "Կարդալու"), l2: S.at("theme", "տարի"), goal: S.at("theme", "նպատակ"), not: S.at("theme", "չէ"), isT: S.at("theme", "թեմա"), says: S.at("theme", "Չի"), many: S.at("theme", "քանի"), hints: S.at("theme", "Միայն"), side: S.at("theme", "կողմը"),
  fork: S.beat("fork"), phone: S.at("fork", "հեռախոսն"), book2: S.at("fork", "գիրքը"), need: S.at("fork", "Թեման"), small: S.at("fork", "փոքրիկ"), choice: S.at("fork", "ընտրության"),
  miss: S.beat("miss"), chose: S.at("miss", "ընտրեցի"), nothing: S.at("miss", "Ոչինչ"), uncut: S.at("miss", "չկտրվեց"), it: S.at("miss", "Թելը"), loop: S.at("miss", "օղակ"), on: S.at("miss", "առաջ"), next: S.at("miss", "Հաջորդ"), again: S.at("miss", "կընտրես"),
  choose: S.beat("choose"), one: S.at("choose", "մեկ"), sleep: S.at("choose", "քուն"), friends: S.at("choose", "ընկերներ"), curious: S.at("choose", "հետաքրքրասիրություն"), whole: S.at("choose", "Մի"), tooMuch: S.at("choose", "շա"), start: S.at("choose", "Սկսիր"), winter: S.at("choose", "ձմեռվանից"),
  take: S.beat("takeaway"), cut: S.at("takeaway", "կտրվում"), loose: S.at("takeaway", "Թույլը"), all: S.at("takeaway", "ամբողջ"), end: S.beat("takeaway").words.slice(-1)[0].end,
});
type T = ReturnType<typeof times>;

// ---------------------------------------------------------------- curves
const smoothD = (pts: P2[], closed = false) => {
  const n = pts.length, g = (i: number) => (closed ? pts[((i % n) + n) % n] : pts[Math.min(Math.max(i, 0), n - 1)]);
  let s = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; s += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)},${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)},${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`; }
  return s + (closed ? "Z" : "");
};
type Way = { p: P2[]; l: number[] };
const dense = (pts: P2[], per = 26): Way => {
  const p: P2[] = [], g = (i: number) => pts[Math.min(Math.max(i, 0), pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let j = 0; j < per; j++) { const t = j / per, f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t ** 3); p.push([f(0), f(1)]); } }
  p.push(pts[pts.length - 1]);
  const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return { p, l };
};
const idx = (w: Way, s: number) => { let a = 0, b = w.l.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (w.l[m] <= s) a = m; else b = m; } return a; };
const pointAt = (w: Way, s: number): { p: P2; a: number } => { const i = Math.min(idx(w, s), w.p.length - 2), u = clamp01((s - w.l[i]) / Math.max(1e-6, w.l[i + 1] - w.l[i])), a = w.p[i], b = w.p[i + 1]; return { p: [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
const partD = (w: Way, from: number, to: number) => { const i = idx(w, Math.max(0, from)), j = idx(w, to), e = pointAt(w, to).p; return "M" + [...w.p.slice(i, j + 1), e].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L"); };

// the red thread through all patches: each patch has its own 1080 x 1920 with y down, patch i lies i * 1920 higher on the cloth
const ring = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, n: number): P2[] => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = lerp(a0, a1, u), r = lerp(r0, r1, clamp01((u - 0.62) / 0.38)); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const LEGS: P2[][] = [
  [[196, 1196], [262, 1150], [330, 1075], [420, 1062], [520, 1068], [640, 1010], [780, 880], [880, 700], [890, 480], [760, 240], [600, 60]],
  [[560, -60 + H], [500, 1640], [350, 1440], [250, 1300], [330, 1232], [480, 1236], [660, 1262], [850, 1190], [980, 1010], [1010, 700], [950, 360], [840, 120]],
  [[780, -60 + H], [640, 1660], [430, 1450], [330, 1240], [372, 1010], [500, 880], [680, 830], [860, 756], [940, 600], [860, 450], [700, 330], [600, 180], [590, 40]],
  [[590, -60 + H], [420, 1620], [180, 1440], [70, 1290], [190, 1226], [400, 1232], [620, 1222], [830, 1232], [1000, 1190], [1040, 1010], [1010, 700], [900, 380], [740, 160]],
  [[660, -60 + H], [560, 1660], [450, 1420], [470, 1250], [640, 1130], [800, 980], [838, 790], [740, 610], [550, 540], [360, 600], [272, 780], [330, 970], [510, 1070], [690, 1070], [870, 1040], [990, 940], [1010, 700], [930, 430], [780, 220], [660, 60]],
  [[600, -60 + H], [470, 1640], [560, 1390], [450, 1230], [290, 1130], [350, 980], [600, 910], [800, 850], [780, 700], [540, 620], [330, 510], [360, 320], [520, 120]],
  [[570, -60 + H], [520, 1620], [560, 1380], [545, 1200], ...ring(540, 780, 300, 372, Math.PI * 0.5, Math.PI * 3.5, 25), [600, 330], [640, 150]],
  [[680, -60 + H], [780, 1600], [830, 1330], [690, 1222], [870, 1132], [690, 1046], [870, 960], [700, 880], [860, 806], [780, 744]],
];
const WAY = dense(LEGS.flatMap((leg, i) => leg.map(([x, y]): P2 => [x, y - i * H])));
// how long the thread is when it is sewn up to the point of patch `i` nearest to (x, y); `after`: search only behind this length (for loops)
const upTo = (i: number, x: number, y: number, after = 0) => { let m = 1e9, b = 0; WAY.p.forEach((p, k) => { const e = Math.hypot(p[0] - x, p[1] - (y - i * H)); if (WAY.l[k] >= after && (after === 0 || WAY.l[k] - after < 5200) && e < m) { m = e; b = WAY.l[k]; } }); return b; };
const keyed = (t: number, K: [number, number][], ease = smooth) => { let v = K[0][1]; for (let i = 1; i < K.length; i++) if (t >= K[i - 1][0]) v = lerp(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / Math.max(1e-3, K[i][0] - K[i - 1][0]))); return v; };
const sewKeys = (T: T): [number, number][] => {
  const L = (i: number, x: number, y: number, after = 0) => upTo(i, x, y, after), lp = L(4, 640, 1130), r0 = L(6, 545, 1200), end = WAY.l[WAY.l.length - 1];
  return [[0, L(0, 262, 1150)], [T.but, L(0, 262, 1150)], [T.thr + 0.1, L(0, 640, 1010)], [T.never - 0.1, L(0, 890, 480)], [T.tight.start - 0.1, L(0, 600, 60)], [T.week, L(1, 480, 1236)], [T.other - 0.2, L(1, 480, 1236)], [T.theme.start + 0.75, L(1, 1010, 700)], [T.other + 0.5, L(2, 372, 1010)], [T.name, L(2, 372, 1010)], [T.l2 + 0.3, L(2, 860, 756)], [T.hints, L(2, 860, 756)], [T.side + 0.4, L(2, 600, 180)], [T.fork.start + 1.0, L(3, 830, 1232)],
    [T.nothing, L(3, 830, 1232)], [T.it - 0.25, L(3, 1010, 700)], [T.it + 0.1, lp], [T.next - 0.15, L(4, 800, 1056, lp + 900)], [T.again + 0.15, L(4, 800, 1056, lp + 900)], [T.choose.start + 0.3, L(5, 560, 1390)], [T.sleep, L(5, 350, 980)], [T.friends, L(5, 800, 850)], [T.curious, L(5, 335, 500)], [T.whole - 0.1, L(5, 520, 120)], [T.whole + 0.5, r0], [T.start - 0.1, L(6, 540, 480, r0 + 1900)], [T.take.start, L(6, 640, 150, r0)], [T.cut, L(7, 830, 1330)], [T.loose, L(7, 690, 1222)], [T.end - 0.1, end]] as [number, number][];
};

// ---------------------------------------------------------------- materials and small parts
const Defs: React.FC<{ boil: number }> = ({ boil }) => (
  <defs>
    <pattern id="weave" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#8A6A3A" fillOpacity=".12" /><rect x="4" y="4" width="4" height="4" fill="#8A6A3A" fillOpacity=".12" /><path d="M0 3.6H4M4 7.6H8M3.6 4V8M7.6 0V4" stroke="#6E5230" strokeOpacity=".3" strokeWidth=".8" /></pattern>
    <pattern id="felt" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1L2 0M3 4L5 3M1 4L2 3M4 1L5 2" stroke="#000" strokeOpacity=".10" strokeWidth=".9" /></pattern>
    <filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="3" dy="8" stdDeviation="6" floodColor="#4A3320" floodOpacity=".42" /></filter>
    <filter id="shs" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#4A3320" floodOpacity=".45" /></filter>
    <filter id="fuzz" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed={3 + boil} /><feDisplacementMap in="SourceGraphic" scale="7" /></filter>
    <filter id="fuzzs" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed={3 + boil} /><feDisplacementMap in="SourceGraphic" scale="4" /></filter>
    <radialGradient id="vig" cx=".5" cy=".42" r=".78"><stop offset=".6" stopColor="#3A2413" stopOpacity="0" /><stop offset="1" stopColor="#3A2413" stopOpacity=".36" /></radialGradient>
  </defs>
);
// anything that is put on the cloth: grows from nothing with a small overshoot, a little askew
const On: React.FC<{ x: number; y: number; k: number; rot?: number; tilt?: number; children: React.ReactNode }> = ({ x, y, k, rot = 0, tilt = 14, children }) => k <= 0.02 ? null : <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(rot + tilt * (1 - Math.min(1, k))).toFixed(2)}) scale(${k.toFixed(3)})`}>{children}</g>;
const Felt: React.FC<{ d: string; c: string; small?: boolean }> = ({ d, c, small }) => <g filter={small ? "url(#shs)" : "url(#sh)"}><g filter={small ? "url(#fuzzs)" : "url(#fuzz)"}><path d={d} fill={c} /><path d={d} fill="url(#felt)" /></g></g>;
const Stitch: React.FC<{ d: string; c?: string; w?: number; dash?: string; o?: number }> = ({ d, c = MILK, w = 5, dash = "17 13", o = 1 }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
const shrink = (pts: P2[], mx: number, my: number): P2[] => { const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length; return pts.map(([x, y]) => [cx + (x - cx) * mx, cy + (y - cy) * my]); };
const Patch: React.FC<{ pts: P2[]; c: string; s?: string; m?: P2 }> = ({ pts, c, s = MILK, m = [0.94, 0.9] }) => <><Felt d={smoothD(pts, true)} c={c} /><Stitch d={smoothD(shrink(pts, m[0], m[1]), true)} c={s} /></>;
const circle = (r: number, n = 12): P2[] => Array.from({ length: n }, (_, i) => [r * Math.cos((i * Math.PI * 2) / n), r * Math.sin((i * Math.PI * 2) / n)]);
const box = (w: number, h: number, r = 14) => `M${-w / 2 + r},${-h / 2}H${w / 2 - r}Q${w / 2},${-h / 2} ${w / 2},${-h / 2 + r}V${h / 2 - r}Q${w / 2},${h / 2} ${w / 2 - r},${h / 2}H${-w / 2 + r}Q${-w / 2},${h / 2} ${-w / 2},${h / 2 - r}V${-h / 2 + r}Q${-w / 2},${-h / 2} ${-w / 2 + r},${-h / 2}Z`;
const Txt: React.FC<{ x?: number; y?: number; size: number; c?: string; children: React.ReactNode; anchor?: "middle" | "start" }> = ({ x = 0, y = 0, size, c = INK, children, anchor = "middle" }) => <text x={x} y={y + size * 0.35} textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} fill={c}>{children}</text>;
// a woven label with the ends folded under
const Label: React.FC<{ text: string; w: number; h: number; size: number; c?: string; ink?: string; show?: number }> = ({ text, w, h, size, c = LINEN, ink = RED, show = 1 }) => (
  <><Felt d={box(w, h, 10)} c={c} small /><Stitch d={`M${-w / 2 + 16},${-h / 2 + 14}V${h / 2 - 14}M${w / 2 - 16},${-h / 2 + 14}V${h / 2 - 14}`} c={ink} w={4.5} dash="11 9" />
    <g clipPath="none"><Txt size={size} c={ink}>{text.slice(0, Math.ceil(text.length * clamp01(show)))}</Txt></g></>
);
const Yarn: React.FC<{ d: string; w: number; c?: string; light?: string; dark?: string; off?: number }> = ({ d, w, c = RED, light = "#F0796B", dark = "#8E1F22", off = 0 }) => (
  <g fill="none" strokeLinejoin="round"><g transform="translate(3,7)"><path d={d} stroke="#4A3320" strokeOpacity=".16" strokeWidth={w * 1.5} strokeLinecap="round" /><path d={d} stroke="#4A3320" strokeOpacity=".2" strokeWidth={w * 1.05} strokeLinecap="round" /></g><path d={d} stroke={dark} strokeWidth={w} strokeLinecap="round" /><path d={d} stroke={c} strokeWidth={w * 0.82} strokeLinecap="round" />
    <path d={d} stroke={light} strokeWidth={w * 0.5} strokeDasharray={`${w * 0.12} ${w * 0.2}`} strokeDashoffset={off} strokeOpacity=".42" /><path d={d} stroke={dark} strokeWidth={w * 0.8} strokeDasharray={`${w * 0.07} ${w * 0.57}`} strokeDashoffset={off} strokeOpacity=".55" /></g>
);
const Grey: React.FC<{ d: string; w?: number }> = ({ d, w = 11 }) => <Yarn d={d} w={w} c={GREY} light="#C9C9CF" dark="#5C5C66" />;
const Fray: React.FC<{ x: number; y: number; dir: number }> = ({ x, y, dir }) => <g stroke={GREY} strokeWidth={3} fill="none" strokeLinecap="round">{[-28, -12, 6, 22].map((q, i) => <path key={i} d={`M${x},${y}q${dir * 14},${q * 0.5} ${dir * (24 + 5 * (i % 2))},${q}`} />)}</g>;
const Button: React.FC<{ c: string; r?: number; mark?: string }> = ({ c, r = 38, mark }) => <><g filter="url(#shs)"><circle r={r} fill={c} /><circle r={r * 0.76} fill="none" stroke="#000" strokeOpacity=".16" strokeWidth={r * 0.1} /></g>{mark ? null : [-1, 1].flatMap((a) => [-1, 1].map((b) => <circle key={`${a}${b}`} cx={a * r * 0.2} cy={b * r * 0.2} r={r * 0.105} fill={INK} fillOpacity=".75" />))}</>;
const Needle: React.FC = () => <g filter="url(#shs)"><path d="M0 0L-88 8Q-100 0 -88 -8Z" fill="#D9DCE2" stroke="#8A8F99" strokeWidth={2} /><ellipse cx={-76} cy={0} rx={8} ry={3} fill="#5C5C66" /></g>;
// scissors that point to +x, `open` 0-1
const Scissors: React.FC<{ open: number; c?: string }> = ({ open, c = TEAL }) => { const a = 4 + 24 * open, blade = (s: number) => <g transform={`rotate(${s * a})`}><path d={`M0 ${-9 * s}L118 ${2 * s}Q124 ${6 * s} 114 ${8 * s}L0 ${11 * s}Z`} fill="#D5D9DF" stroke="#8A8F99" strokeWidth={2.5} /><path d={`M-8 0L-46 ${10 * s}`} stroke={c} strokeWidth={17} strokeLinecap="round" /><ellipse cx={-76} cy={22 * s} rx={34} ry={24} fill="none" stroke={c} strokeWidth={15} /></g>; return <g filter="url(#sh)">{blade(1)}{blade(-1)}<circle r={7} fill="#6B7078" /></g>; };
const Flag: React.FC<{ c?: string }> = ({ c = GREY }) => <g filter="url(#sh)"><path d="M0 0V-190" stroke={BARK} strokeWidth={13} strokeLinecap="round" /><path d="M5 -188L128 -146L5 -100Z" fill={c} /><path d="M5 -188L128 -146L5 -100Z" fill="url(#felt)" /></g>;
const Book: React.FC<{ c?: string; w?: number; h?: number }> = ({ c = TEAL, w = 84, h = 104 }) => <g filter="url(#shs)"><path d={box(w, h, 7)} fill={LINEN} /><path d={`M${-w / 2},${-h / 2 + 6}Q${-w / 2},${-h / 2} ${-w / 2 + 6},${-h / 2}H${w / 2 - 9}V${h / 2 - 8}H${-w / 2}Z`} fill={c} /><path d={`M${-w / 2 + 14},${-h / 2}V${h / 2 - 8}`} stroke="#000" strokeOpacity=".25" strokeWidth={4} /><Stitch d={`M${-w * 0.16},${-h * 0.22}H${w * 0.26}M${-w * 0.16},${-h * 0.06}H${w * 0.18}`} w={4.5} dash="9 8" /></g>;
const OpenBook: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`} filter="url(#shs)"><path d="M0 34L-66 22V-40Q-32 -50 0 -28Q32 -50 66 -40V22Z" fill={TEAL} /><path d="M0 26Q-28 6 -58 14V-44Q-28 -52 0 -32Z" fill="#FFFDF4" /><path d="M0 26Q28 6 58 14V-44Q28 -52 0 -32Z" fill="#F4EBD6" />{[-26, -12, 2].map((y) => <Stitch key={y} d={`M-46,${y - 2}L-12,${y + 6}M12,${y + 6}L46,${y - 2}`} c="#A08C6A" w={3.4} dash="8 6" />)}</g>;
const Phone: React.FC<{ glow?: number }> = ({ glow = 1 }) => <g filter="url(#shs)"><path d={box(66, 112, 13)} fill="#2B2530" /><path d={box(54, 92, 6)} fill={`rgba(150,214,236,${0.55 + 0.45 * glow})`} /><path d="M-16 -22a9 9 0 0 1 16 -4a9 9 0 0 1 16 4q0 14 -16 26q-16 -12 -16 -26z" fill={RED} /><Stitch d="M-18 28H18" c="#FFFFFF" w={5} dash="10 7" /></g>;

// ---------------------------------------------------------------- people of felt. The origin is between the feet; about 300 high.
type Look = { shirt: string; trousers?: string; hair?: string; skin?: string; style?: "cap" | "bun" | "bald" };
type Pose = { l?: P2; r?: P2; step?: number; lean?: number; head?: number; smile?: number; blink?: boolean; ill?: number; scarf?: string; flip?: boolean; eyes?: P2; shrug?: number };
const HERO: Look = { shirt: OCHRE };
const Man: React.FC<{ x: number; y: number; s?: number; rot?: number; look?: Look; pose?: Pose; left?: React.ReactNode; right?: React.ReactNode }> = ({ x, y, s = 1, rot = 0, look = HERO, pose = {}, left, right }) => {
  const { l = [-74, -96], r = [74, -96], step = 0, lean = 0, head = 0, smile = 1, blink, ill = 0, scarf, flip, eyes = [8, 0] } = pose, tr = look.trousers ?? NAVY, hair = look.hair ?? BARK, skin = look.skin ?? "#F3C9A4";
  const arm = (a: P2, sh: P2, k: number) => <><path d={`M${sh[0]},${sh[1]}Q${(sh[0] + a[0]) / 2 + k * 20},${(sh[1] + a[1]) / 2 + 16} ${a[0]},${a[1]}`} fill="none" stroke={look.shirt} strokeWidth={27} strokeLinecap="round" /><circle cx={a[0]} cy={a[1]} r={14} fill={skin} /></>;
  const ex = eyes[0], ey = eyes[1];
  return (
    <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(rot + lean).toFixed(2)}) scale(${(flip ? -s : s).toFixed(3)},${s})`}>
      <g filter="url(#sh)"><g filter="url(#fuzzs)">
        <path d={`M-14,-94L${-22 - step},-12M14,-94L${22 + step},-12`} stroke={tr} strokeWidth={31} strokeLinecap="round" /><path d={`M${-30 - step},-7h24M${14 + step},-7h24`} stroke="#3B3642" strokeWidth={17} strokeLinecap="round" />
        <path d="M-52 -98Q-56 -206 -6 -238Q46 -238 56 -98Q0 -74 -52 -98Z" fill={look.shirt} />
      </g></g>
      <Stitch d="M-41 -108Q-45 -200 -6 -226Q36 -226 45 -108" w={4} dash="12 10" />
      <g transform={`translate(2,-238) rotate(${head})`}>
        <g filter="url(#shs)"><g filter="url(#fuzzs)"><circle cx={0} cy={-42} r={46} fill={skin} />
          {look.style === "bald" ? <path d="M-47 -40Q-52 -62 -40 -72Q-34 -52 -38 -30ZM47 -40Q52 -62 40 -72Q34 -52 38 -30Z" fill={hair} /> : <path d="M-50 -46Q-46 -102 2 -102Q50 -100 48 -50Q18 -72 -50 -46Z" fill={hair} />}{look.style === "bun" ? <circle cx={-4} cy={-108} r={24} fill={hair} /> : null}</g></g>
        {blink ? <path d={`M${ex - 26},${-40 + ey}q8,7 16,0M${ex + 4},${-40 + ey}q8,7 16,0`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /> : <><circle cx={ex - 16} cy={-41 + ey} r={5.4} fill={INK} /><circle cx={ex + 12} cy={-41 + ey} r={5.4} fill={INK} /></>}
        <path d={`M${ex - 14},${-20 - 2 * smile}Q${ex - 2},${-20 + 11 * smile} ${ex + 10},${-20 - 2 * smile}`} stroke={INK} strokeWidth={4.4} fill="none" strokeLinecap="round" />
        {ill > 0.02 ? <><circle cx={ex - 2} cy={-30} r={7 + 4 * ill} fill={RED} opacity={ill} /><path d={`M${ex - 24},-22a8 5 0 1 0 .1 0M${ex + 20},-22a8 5 0 1 0 .1 0`} fill={RED} opacity={0.4 * ill} /></> : <><circle cx={ex - 28} cy={-26} r={7} fill={RED} opacity={0.22} /><circle cx={ex + 24} cy={-26} r={7} fill={RED} opacity={0.22} /></>}
      </g>
      {scarf ? <g filter="url(#shs)"><path d="M-36 -238Q0 -216 38 -238" stroke={scarf} strokeWidth={24} fill="none" strokeLinecap="round" /><path d="M20 -230Q34 -196 26 -160" stroke={scarf} strokeWidth={20} fill="none" strokeLinecap="round" /><Stitch d="M-32 -238Q0 -216 34 -238" w={3.6} dash="9 8" /></g> : null}
      {left ? <g transform={`translate(${l[0]},${l[1]})`}>{left}</g> : null}{right ? <g transform={`translate(${r[0]},${r[1]})`}>{right}</g> : null}
      <g filter="url(#shs)">{arm(l, [-38, -206], -1)}{arm(r, [40, -206], 1)}</g>
    </g>
  );
};

// ---------------------------------------------------------------- the patches of the cloth. `Back` lies under the red thread, `Front` over it.
type Sc = { t: number; T: T; f: number };
const wob = (f: number, k: number, a = 1) => a * Math.sin(f * 0.9 + k * 2.1);
const snapper = (t: number, at: number) => (t < at - 0.34 ? 1 : t < at ? 1 - (t - at + 0.34) / 0.34 : Math.min(0.75, (t - at) / 0.4)); // open, shuts at `at`, opens again

// 0: the resolution is a tightrope, and there are scissors everywhere
const Hook: React.FC<Sc> = ({ t, T, f }) => {
  const cut = T.has + 0.2, y0 = 860, a = clamp01((t - cut) / 0.5), hang = t >= cut, drop = smooth((t - cut - 0.42) / 0.46), sway = hang ? 0 : 5 * Math.sin(f * 0.7), sag = 12 * Math.sin(f * 1.7) * clamp01((t - T.n365) / 1.4);
  const caught = t > T.but + 0.42, by = 1062 + (caught ? 26 * Math.exp(-3.2 * (t - T.but - 0.42)) * Math.cos(11 * (t - T.but - 0.42)) : 0), my = hang ? Math.min(lerp(y0 + 60 * smooth(a), by, drop), by) : y0 + 10 + sag * 0.5;
  const SC: [number, number, number, number][] = [[236, 640, 70, 0], [640, 610, 100, 0.32], [800, 1070, -100, 0.6], [176, 1060, -76, 0.85], [960, 1010, -128, 1.1], [420, 1160, -88, 1.35]];
  return (
    <>
      <Patch pts={[[-80, 1230], [180, 1190], [430, 1260], [720, 1220], [1160, 1290], [1160, 2050], [-80, 2050]]} c={CLAY} m={[0.985, 0.955]} />
      {[64, 1016].map((x, i) => <g key={x} transform={`translate(${x},${y0})`}><Button c={i ? NAVY : OCHRE} r={44} /></g>)}
      {hang ? <><Grey d={smoothD([[64, y0], [lerp(300, 150, a), y0 + 50 * a], [lerp(470, 158, a), lerp(y0, 1010, a)], [lerp(520, 210 + wob(f, 1, 10), a), lerp(y0, 1130, a)]])} /><Grey d={smoothD([[1016, y0], [lerp(760, 960, a), y0 + 70 * a], [lerp(620, 940 + wob(f, 2, 10), a), lerp(y0, 1060, a)]])} /></> : <Grey d={smoothD([[64, y0], [250, y0 + 7 + sag * 0.6], [470, y0 + 12 + sag], [760, y0 + 7 + sag * 0.6], [1016, y0]])} />}
      {SC.map(([x, y, r, d], i) => { const k = pop(t, T.breaks - 0.35 + d * 0.9), at = i === 1 ? cut : T.n365 + 0.5 + d * 0.9, away = smooth((t - T.but - 0.1) / 0.5); return i === 1 && t > T.thr ? null : <On key={i} x={x + (x < 540 ? -300 : 300) * away} y={y + wob(f, i, 5) + (i === 1 ? 92 * smooth((t - cut + 0.5) / 0.4) * (1 - smooth((t - cut - 0.15) / 0.4)) : 0)} k={k * 0.92} rot={r}><Scissors open={i === 1 ? snapper(t, cut) : (0.5 + 0.5 * Math.sin((t - at) * 7)) * (t > T.breaks ? 1 : 0.6)} c={[TEAL, RED, PLUM, OCHRE, TEAL, SAGE][i]} /></On>; })}
      <On x={842} y={600} k={pop(t, T.n365 - 0.05) * (1 - smooth((t - T.but) / 0.25))} rot={-4}><Label text="365" w={280} h={150} size={108} /></On>
      <Man x={470} y={my} rot={hang && !caught ? 10 * Math.sin(f * 1.3) : sway * 0.6} pose={{ l: hang && !caught ? [-90, -290] : caught ? [-86, -150] : [-104, -196 + sway * 3], r: hang && !caught ? [92, -280] : caught ? [88, -160] : [106, -196 - sway * 3], smile: caught ? 1 : t > T.breaks ? -0.9 : 0.6, eyes: hang && !caught ? [6, 6] : caught ? [8, 5] : [4 + 6 * Math.sin(f * 0.25), -3], step: caught ? 6 : 0 }} />
    </>
  );
};
const HookFront: React.FC<Sc> = ({ t, T, f }) => { // one pair tries the red thread, too
  const k = pop(t, T.thr + 0.15) * (1 - smooth((t - T.never - 0.5) / 0.3)), hit = T.never + 0.05, back = t > hit ? 40 * Math.exp(-5 * (t - hit)) * Math.abs(Math.cos(12 * (t - hit))) + 26 : 0;
  return <><g transform="translate(168,1216)"><g filter="url(#sh)"><circle r={66} fill={RED} /></g>{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} rx={60 - i * 3} ry={20 + i * 9} transform={`rotate(${i * 37 + (t > T.but ? f * 9 : 0)})`} fill="none" stroke="#F0796B" strokeWidth={5} />)}</g>
    <On x={758 - back} y={676 + wob(f, 3, 3)} k={k * 1.05} rot={6}><Scissors open={t < hit ? snapper(t, hit) : 0.34} c={PLUM} /></On></>;
};

// 1: a book a week, tied to a flag
const CELL = (i: number): P2 => [540 + ((i % 13) - 6) * 66, 420 + Math.floor(i / 13) * 74];
const Tight: React.FC<Sc> = ({ t, T, f }) => {
  const G = 1210, flagK = pop(t, T.flag - 0.35), pull = smooth((t - T.tie) / 0.7), taut = clamp01((t - T.taut) / 0.6), ill = smooth((t - T.ill + 0.1) / 0.4), snap = t >= T.snap + 0.1, a = clamp01((t - T.snap - 0.1) / 0.45), tr = (f % 2 ? 1 : -1) * 7 * clamp01((t - T.third) / 2) * (snap ? 0 : 1), hx = 290, Z = 1.25, FX = 850, FY = 1000, hand: P2 = [hx + 84 * Z, G - 160 * Z], tip: P2 = [FX, FY - 150];
  const ach = T.late + 0.1, sneeze = Math.exp(-(((t - ach - 0.28) / 0.14) ** 2)), lean = snap ? -13 * (1 - smooth((t - T.snap - 0.5) / 0.5)) : 5 * taut * (1 - ill) - 5 * ill + 20 * sneeze;
  return (
    <>
      <Patch pts={[[620, 1130], [760, 1010], [960, 1000], [1180, 1080], [1180, 1420], [860, 1440], [640, 1330]]} c={SAGE} /><Patch pts={[[-80, 1250], [200, 1205], [470, 1240], [760, 1290], [1180, 1270], [1180, 2050], [-80, 2050]]} c={TEAL} m={[0.985, 0.955]} />
      {Array.from({ length: 52 }, (_, i) => { const [x, y] = CELL(i), k = pop(t, T.week - 0.1 + i * 0.016), fall = snap && i >= 2 ? Math.max(0, t - T.snap - 0.12 - R(`c${i}`, 0, 0.35)) : 0; return k <= 0.02 || fall > 1.3 ? null : <g key={i} transform={`translate(${x + R(`dx${i}`, -90, 90) * fall},${y + 1500 * fall * fall}) rotate(${R(`r${i}`, -160, 160) * fall}) scale(${k})`}><rect x={-25} y={-29} width={50} height={58} rx={7} fill={i === 2 && t > T.third ? "#F6D9B0" : "#FFF9EA"} fillOpacity={0.62} stroke={i === 2 && t > T.third ? RED : "#7A6848"} strokeWidth={i === 2 && t > T.third ? 5.5 : 3.4} strokeDasharray="8 6" strokeLinecap="round" /></g>; })}
      {[0, 1].map((i) => { const [x, y] = CELL(i); return <On key={i} x={x} y={y} k={pop(t, T.book + i * 0.42)} rot={-4 + 8 * i}><Book c={i ? RED : OCHRE} w={44} h={52} /></On>; })}
      <On x={FX} y={FY + 26} k={flagK * 1.25} tilt={-30}><Flag c="#B9434A" /></On>
      {pull > 0.01 ? snap ? <><Grey d={smoothD([hand, [hand[0] + lerp(120, 26, a), hand[1] + lerp(-40, 70, a)], [hand[0] + lerp(230, 16, a), hand[1] + lerp(-70, 150, a)]])} /><Grey d={smoothD([tip, [tip[0] - lerp(120, 22, a), tip[1] + lerp(20, 80, a)], [tip[0] - lerp(230, 44, a), tip[1] + lerp(40, 168, a)]])} /></> : <Grey d={smoothD([hand, [lerp(hand[0], tip[0], pull * 0.5), lerp(hand[1], tip[1], pull * 0.5) + (1 - taut) * 90 + tr], [lerp(hand[0], tip[0], pull), lerp(hand[1], tip[1], pull)]])} /> : null}
      <Man x={hx} y={G} s={Z} pose={{ l: ill > 0.5 && !snap ? [-20, -226] : [-78, -100], r: pull > 0.01 ? [84, -160] : [76, -110], lean, smile: snap ? -1 : ill > 0.4 ? -0.6 : 1, ill, scarf: t > T.ill - 0.1 ? RED : undefined, blink: sneeze > 0.25, eyes: snap ? [10, 5] : [10, -3], head: 14 * sneeze }} />
      {t > T.ill ? [0, 1, 2].map((i) => { const u = ((t - T.ill) * 0.9 + i / 3) % 1; return <circle key={i} cx={hx + 76 + 74 * u} cy={G - 335 + 50 * u - 30 * i * u} r={5 + 3 * i} fill="#DDF0F7" opacity={(1 - u) * (snap ? 0 : 1)} />; }) : null}
    </>
  );
};

// 2: another thread, with a name
const Theme: React.FC<Sc> = ({ t, T, f }) => {
  const G = 1220, go = smooth((t - T.hints - 0.1) / 1.6), x = lerp(262, 440, go), fl = pop(t, T.goal - 0.2), out = smooth((t - T.not - 0.55) / 0.5), st = pop(t, T.many - 0.45);
  return (
    <>
      <Patch pts={[[560, 1240], [700, 1080], [900, 1040], [1180, 1110], [1180, 1500], [600, 1480]]} c={SAGE} /><Patch pts={[[-80, 1240], [220, 1212], [520, 1232], [800, 1262], [1180, 1230], [1180, 2050], [-80, 2050]]} c={PLUM} m={[0.985, 0.955]} />
      <On x={840} y={1086 + 90 * out} k={fl * 1.25 * (1 - out)} rot={70 * out} tilt={-30}><Flag c="#B9434A" />{t > T.not - 0.05 ? <Yarn d="M-60 -200L130 -60" w={15} c={NAVY} light="#7F9DB0" dark="#1E3442" /> : null}{t > T.not + 0.14 ? <Yarn d="M130 -200L-60 -60" w={15} c={NAVY} light="#7F9DB0" dark="#1E3442" /> : null}</On>
      {[OCHRE, TEAL, RED, SKY].map((c, i) => <On key={i} x={838 + R(`b${i}`, -12, 12)} y={1096 - i * 48 + wob(f, i, 1.4)} k={pop(t, T.many - 0.5 + i * 0.09) * (1 - smooth((t - T.hints - 0.3) / 0.3))} rot={R(`br${i}`, -5, 5)} tilt={26}><g transform="rotate(90)"><Book c={c} w={46} h={168} /></g></On>)}
      <On x={960} y={910} k={st * (1 - smooth((t - T.hints - 0.3) / 0.3))} rot={8 + wob(f, 5, 3)}><Button c={MILK} r={52} mark="?" /><Txt size={70} c={RED}>?</Txt></On>
      <Man x={x} y={G - 6 * Math.abs(Math.sin(go * Math.PI * 4))} s={1.25} pose={{ l: t > T.other ? [-60, -130] : [-74, -100], r: [88 - 30 * go, -168 - 20 * go], step: 20 * Math.sin(go * Math.PI * 5) * (go > 0 && go < 1 ? 1 : 0), smile: 1, eyes: t > T.not - 0.3 && t < T.isT ? [-4, -4] : [12, -5 * (1 - go)], head: t > T.hints ? -6 : 0 }} />
    </>
  );
};
const ThemeFront: React.FC<Sc> = ({ t, T, f }) => {
  const k = pop(t, T.name - 0.1), nod = t > T.isT ? 5 * Math.exp(-2.4 * (t - T.isT)) * Math.cos(9 * (t - T.isT)) : 0, sew = t < T.l1 ? 0 : clamp01((t - T.l1 + 0.1) / (T.l2 + 0.35 - T.l1));
  return <On x={560} y={590} k={k} rot={-4 + nod + wob(f, 1, 0.5)}><Label text="Կարդալու տարի" w={860} h={180} size={86} show={sew} />{sew > 0.02 && sew < 1 ? <g transform={`translate(${-340 + 700 * sew},${26 + (f % 2) * 14}) rotate(-24)`}><Needle /></g> : null}</On>;
};

// 3: the queue, a phone in one hand, a book in the other
const QX = 262, QG = 1214, QZ = 1.28;
const Queue: React.FC<Sc> = ({ t, T, f }) => (
  <>
    <Patch pts={[[-80, 700], [200, 560], [420, 640], [560, 820], [540, 1300], [-80, 1300]]} c={SAGE} /><Patch pts={[[-80, 1240], [300, 1222], [700, 1236], [1180, 1226], [1180, 2050], [-80, 2050]]} c={OCHRE} m={[0.985, 0.955]} />
    <Patch pts={circle(118).map(([x, y]): P2 => [x + 800, y + 430])} c={OCHRE} m={[0.86, 0.86]} /><Patch pts={[[150, 420], [130, 350], [220, 300], [310, 250], [410, 300], [500, 310], [510, 400], [400, 440], [260, 440]]} c={LINEN} s="#B9A98E" m={[0.9, 0.78]} />
    <g transform="translate(1010,1226) scale(1.16)"><Felt d="M-120 0V-330H150V0Z" c={LINEN} /><Felt d="M-140 -170H150V0H-140Z" c={NAVY} /><Stitch d="M-124 -154H150" />{[0, 1, 2, 3, 4].map((i) => <Felt key={i} small d={`M${-160 + i * 66},-480H${-94 + i * 66}V-376Q${-127 + i * 66},-344 ${-160 + i * 66},-376Z`} c={i % 2 ? LINEN : RED} />)}</g>
    <Man x={800} y={QG + wob(f * 0.35, 1, 2)} s={1.18} look={{ shirt: PLUM, hair: "#B9B2AE", style: "bun", trousers: "#5A5166" }} pose={{ flip: false, smile: 0.2, l: [-58, -108], r: [66, -120], blink: (f % 40) < 3 }} />
    <Man x={572} y={QG + wob(f * 0.35, 3, 2)} s={1.26} look={{ shirt: TEAL, hair: "#2C2430", style: "bald", skin: "#C98F66", trousers: "#3F4E7A" }} pose={{ smile: -0.2, l: [-60, -110], r: [52, -150], head: 5 * Math.sin(f * 0.18), blink: (f % 53) < 3 }} />
  </>
);
const QueueFront: React.FC<Sc> = ({ t, T, f }) => {
  const ph = pop(t, T.phone - 0.15), bk = pop(t, T.book2 - 0.15), won = smooth((t - T.miss.start - 0.1) / 0.5), curl = smooth((t - T.need + 0.1) / 1.1) * (1 - smooth((t - T.miss.start) / 0.5)), sc = 0.1 * Math.sin(f * 0.5), tug = t > T.small && won < 0.1 ? 5 * Math.sin(f * 1.1) : 0;
  const lift = 26 * Math.sin((t - T.need) * 2.6) * during(t, T.need, T.miss.start), L: P2 = [lerp(-104, -40, won), lerp(-190 - lift, -196, won)], Rr: P2 = [lerp(106, 98, won) + tug, lerp(-190 + lift, -92, won)], b: P2 = [QX + Rr[0] * QZ, QG + (Rr[1] - 34) * QZ];
  const w = dense([[QX + 190, 1232], [QX + 226, 1130], [b[0] + 78, b[1] + 78], [b[0] - 10, b[1] + 62], [b[0] - 74, b[1] + 16], [b[0] - 14, b[1] - 34], [b[0] + 70, b[1] - 6], [b[0] + 50, b[1] + 40], [b[0] - 30, b[1] + 36]]);
  const cutters = pop(t, T.nothing - 0.3) * (1 - smooth((t - T.it + 0.1) / 0.3));
  return (
    <>
      <Man x={QX} y={QG} s={QZ} pose={{ l: L, r: Rr, smile: won > 0.5 ? 0.3 : 0.5, eyes: won > 0.5 ? [-9, 7] : [9 * Math.sin((t - T.need) * 2.6) * (t > T.need ? 1 : 0.4), 0], head: won * -9 + 4 * sc }} left={ph > 0.02 ? <g transform={`translate(-4,-34) rotate(${-8 + 14 * won}) scale(${ph * lerp(1, 1.12, won)})`}><Phone glow={0.5 + 0.5 * Math.sin(f * 0.6)} /></g> : null} right={bk > 0.02 ? <g transform={`translate(4,-34) rotate(${8 + 22 * won + tug * 0.6}) scale(${bk})`}><Book c={RED} /></g> : null} />
      {curl > 0.02 ? <Yarn d={partD(w, 0, w.l[w.l.length - 1] * curl)} w={15} /> : null}
      <On x={104} y={1088 + 22 * during(t, T.uncut - 0.1, T.uncut + 0.5, 0.15)} k={cutters * 1.1} rot={78}><Scissors open={snapper(t, T.uncut)} c={PLUM} /></On>
    </>
  );
};
const during = (t: number, a: number, b: number, e = 0.3) => clamp01((t - a) / e) * clamp01((b - t) / e);

// 4: the thread makes a loop and goes on, with him on it
const Loop: React.FC<Sc> = () => <><Patch pts={[[-80, 520], [120, 380], [330, 430], [420, 620], [260, 780], [-80, 800]]} c={SKY} /><Patch pts={[[700, 1320], [860, 1180], [1180, 1160], [1180, 1700], [700, 1640]]} c={CLAY} /><Patch pts={[[-80, 1420], [240, 1340], [480, 1430], [420, 1760], [-80, 1800]]} c={TEAL} /></>;
const LoopFront: React.FC<Sc & { s: number }> = ({ t, T, f, s }) => {
  if (t < T.it - 0.35 || t > T.choose.start + 0.5 || s < upTo(4, 470, 1250)) return null;
  const q = pointAt(WAY, Math.max(upTo(4, 470, 1250), s - 60)), y = q.p[1] + 4 * H, both = pop(t, T.next + 0.05), got = pop(t, T.again - 0.05), k = Math.min(1, pop(t, T.it - 0.35)), still = t > T.next - 0.1;
  return <g transform={`translate(${q.p[0].toFixed(1)},${y.toFixed(1)}) rotate(${((q.a * 180) / Math.PI).toFixed(1)}) scale(${0.98 * k})`}><Man x={0} y={-10} pose={{ l: got > 0.5 ? [-30, -170] : still ? [-104, -186 + 10 * Math.sin(f * 0.6)] : [-104, -220 + 14 * Math.sin(f)], r: got > 0.5 ? [52, -166] : still ? [104, -186 - 10 * Math.sin(f * 0.6)] : [104, -220 - 14 * Math.sin(f)], step: still ? 0 : 16 * Math.sin(f * 1.3), smile: 1, eyes: got > 0.5 ? [8, 7] : still ? [11 * Math.sin(f * 0.6), 0] : [9, 0] }} left={still && got < 0.5 ? <g transform={`translate(-4,-34) rotate(-8) scale(${both})`}><Phone /></g> : null} right={still && got < 0.5 ? <g transform={`translate(4,-34) rotate(8) scale(${both})`}><Book c={RED} /></g> : null} />{got > 0.02 ? <g transform={`translate(14,-190) scale(${got})`}><OpenBook s={0.95} /></g> : null}</g>;
};

// 5: one word you like
const WORDS: { x: number; y: number; c: string; w: number; word: string; at: keyof T }[] = [{ x: 290, y: 1030, c: NAVY, w: 260, word: "քուն", at: "sleep" }, { x: 785, y: 800, c: OCHRE, w: 390, word: "ընկերներ", at: "friends" }, { x: 320, y: 430, c: SAGE, w: 730, word: "հետաքրքրասիրություն", at: "curious" }];
const Pick: React.FC<Sc> = ({ t, T, f }) => (
  <>
    <Patch pts={[[-80, 1400], [260, 1310], [620, 1380], [1180, 1300], [1180, 2050], [-80, 2050]]} c={CLAY} m={[0.985, 0.955]} /><Patch pts={[[720, 1140], [860, 1010], [1180, 980], [1180, 1330], [820, 1330]]} c={SKY} />
    {WORDS.map((w, i) => { const k = pop(t, T.one - 0.1 + i * 0.16), n = smooth((t - (T[w.at] as number) + 0.12) / 0.3); return <On key={i} x={w.x} y={w.y} k={k * (1 + 0.1 * during(t, T[w.at] as number, (T[w.at] as number) + 0.6, 0.2))} rot={wob(f * 0.4, i, 1)}><Patch pts={circle(158)} c={n > 0.5 ? w.c : LINEN} s={n > 0.5 ? MILK : "#B9A98E"} m={[0.88, 0.88]} /></On>; })}
  </>
);
const PickFront: React.FC<Sc> = ({ t, T, f }) => (
  <>
    {WORDS.map((w, i) => { const k = pop(t, (T[w.at] as number) - 0.1); return k <= 0.02 ? null : (
      <g key={i}><On x={w.x} y={w.y - 22} k={k}>
        {i === 0 ? <><path d="M20 -84A78 78 0 1 0 72 34A62 62 0 0 1 20 -84Z" fill="#FFE9A8" filter="url(#shs)" /><Stitch d="M4 -58A56 56 0 1 0 44 38" c="#C99A3A" w={4} dash="11 9" />{[0, 1, 2].map((q) => <Txt key={q} x={46 + q * 28} y={-28 - q * 32 + 4 * Math.sin(f * 0.5 + q)} size={34 + q * 9} c={MILK}>զ</Txt>)}</> : null}
        {i === 1 ? <><g transform="translate(-50,104) scale(.62)"><Man x={0} y={0} look={{ shirt: RED, hair: "#2C2430", style: "bun" }} pose={{ l: [-70, -110], r: [78, -200 + 8 * Math.sin(f * 0.8)], smile: 1 }} /></g><g transform="translate(52,104) scale(.62)"><Man x={0} y={0} look={{ shirt: TEAL }} pose={{ l: [-78, -200 - 8 * Math.sin(f * 0.8)], r: [70, -110], smile: 1, eyes: [-8, 0] }} /></g></> : null}
        {i === 2 ? <g transform={`rotate(${6 * Math.sin(f * 0.35)})`} filter="url(#shs)"><path d="M34 34L84 88" stroke={BARK} strokeWidth={24} strokeLinecap="round" /><circle cx={-12} cy={-14} r={64} fill="#DDF0F7" fillOpacity={0.85} stroke={OCHRE} strokeWidth={15} /><Txt x={-12} y={-14} size={84} c={RED}>?</Txt></g> : null}
      </On><On x={Math.max(w.w / 2 + 50, Math.min(1030 - w.w / 2, w.x + (i === 2 ? 170 : 0)))} y={w.y + (i === 2 ? 146 : 158)} k={k} rot={i === 1 ? 3 : -3} tilt={-10}><Label text={w.word} w={w.w} h={104} size={i === 2 ? 53 : 62} ink={RED} /></On></g>); })}
  </>
);

// 6: the whole year, or only its winter
const COLS = [SKY, SKY, SAGE, SAGE, "#A9C27E", OCHRE, OCHRE, "#E08A4A", CLAY, CLAY, PLUM, SKY]; // January to December
const Snow: React.FC<{ r: number; c?: string }> = ({ r, c = "#FFFFFF" }) => <g stroke={c} strokeWidth={r * 0.16} strokeLinecap="round" fill="none">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d={`M${-r},0H${r}M${-r * 0.62},${-r * 0.24}L${-r * 0.42},0L${-r * 0.62},${r * 0.24}M${r * 0.62},${-r * 0.24}L${r * 0.42},0L${r * 0.62},${r * 0.24}`} /></g>)}</g>;
const YearBack: React.FC<Sc> = ({ t, T, f }) => { const w = smooth((t - T.winter + 0.1) / 0.5); return (
  <><Patch pts={[[-80, 1330], [240, 1262], [560, 1320], [860, 1270], [1180, 1330], [1180, 2050], [-80, 2050]]} c="#F4F7FA" s="#A9BFD0" m={[0.985, 0.955]} /><On x={540} y={780} k={pop(t, T.whole - 0.35)}><Patch pts={circle(222)} c={w > 0.5 ? "#6E93AA" : LINEN} s={w > 0.5 ? "#FFFFFF" : "#B9A98E"} m={[0.9, 0.9]} /></On>
    {w > 0.02 ? Array.from({ length: 16 }, (_, i) => { const u = (R(`s${i}`, 0, 1) + (t - T.winter) * R(`v${i}`, 0.1, 0.2)) % 1; return <g key={i} transform={`translate(${R(`sx${i}`, 40, 1040) + 16 * Math.sin(f * 0.2 + i)},${200 + 1080 * u}) rotate(${f * 4 + i * 30})`} opacity={w * during(u, 0, 1, 0.1)}><Snow r={R(`sr${i}`, 18, 38)} /></g>; }) : null}</>); };
const YearFront: React.FC<Sc & { s: number }> = ({ t, T, f, s }) => { const w = smooth((t - T.winter + 0.1) / 0.5), r0 = upTo(6, 545, 1200); return (
  <>
    {COLS.map((c, i) => { const a = Math.PI / 2 + ((i + 0.5) * Math.PI) / 6, on = pop(s, r0 + 120 + ((i + 0.5) / 12) * Math.PI * 600, 0.02, 0.6), start = smooth((t - T.start) / 0.5), m = (i + 6) % 12, win = m === 11 || m === 0 || m === 1; const col = COLS[m]; return <g key={i} opacity={win ? 1 : 1 - 0.72 * start}><On x={540 + 300 * Math.cos(a)} y={780 + 300 * Math.sin(a)} k={on * (win ? 1 + 0.42 * w : 1 - 0.2 * start)} rot={R(`bt${i}`, -30, 30)}><Button c={win && w > 0.5 ? "#4E86A6" : col} r={44} mark={win && w > 0.5 ? "s" : undefined} />{win && w > 0.5 ? <Snow r={29} /> : null}</On></g>; })}
    <Man x={540} y={946} s={0.98} pose={{ l: w > 0.5 ? [-34, -150] : [-90, -160 + 5 * wob(f, 1)], r: w > 0.5 ? [40, -150] : [90, -160 - 5 * wob(f, 1)], smile: w > 0.5 ? 1 : t > T.tooMuch - 0.2 ? -0.5 : 0.4, eyes: w > 0.5 ? [2, 8] : [2 + 8 * Math.sin(f * 0.3), -4], scarf: w > 0.5 ? RED : undefined }} />
    {w > 0.5 ? <g transform="translate(543,776)"><OpenBook s={0.95} /></g> : null}
  </>); };

// 7: the tight one tears, the loose one carries the year
const Take: React.FC<Sc> = ({ t, T, f }) => { const cut = T.cut + 0.18, a = clamp01((t - cut) / 0.45), sh = (f % 2 ? 1 : -1) * 6 * clamp01((t - T.take.start) / 0.7); return (
  <>
    <Patch pts={[[-80, 1330], [240, 1270], [520, 1320], [1180, 1290], [1180, 2050], [-80, 2050]]} c={CLAY} m={[0.985, 0.955]} />
    <g transform="translate(250,560)"><Button c={NAVY} r={44} /></g><g transform="translate(250,1190)"><Button c={NAVY} r={44} /></g>
    {t < cut ? <Grey d={`M246,560L${250 + sh},830L250,1190`} w={13} /> : <><Grey w={13} d={smoothD([[250, 560], [250 + 30 * a, lerp(700, 640, a)], [250 - 10 * a + wob(f, 1, 5), lerp(870, 770, a)]])} /><Fray x={250 - 10 + wob(f, 1, 5)} y={lerp(870, 780, a)} dir={1} /><Grey w={13} d={smoothD([[250, 1190], [250 - 40 * a, lerp(1010, 1120, a)], [250 + 60 * a, lerp(840, 1150, a)], [250 + 110 * a, lerp(840, 1206, a)]])} /></>}
  </>); };
const TakeFront: React.FC<Sc & { s: number }> = ({ t, T, f, s }) => { const w0 = upTo(7, 830, 1330), w1 = WAY.l[WAY.l.length - 1], u = clamp01((s - w0) / (w1 - w0)), q = pointAt(WAY, Math.max(w0, s - 10)); return (
  <>
    {Array.from({ length: 12 }, (_, i) => { const at = w0 + ((i + 0.6) / 12.4) * (w1 - w0), p = pointAt(WAY, at).p; return <On key={i} x={p[0]} y={p[1] + 7 * H} k={pop(s, at, 0.02, 0.6)} rot={R(`tb${i}`, -30, 30)}><Button c={COLS[i]} r={31} /></On>; })}
    <g transform={`translate(${q.p[0]},${q.p[1] + 7 * H}) scale(.8)`}><Man x={-30} y={-14 + 5 * wob(f, 2)} pose={{ l: [-86, -230 + 12 * Math.sin(f)], r: [60, -170], smile: 1, step: u < 1 ? 14 * Math.sin(f * 1.2) : 0 }} right={<g transform="translate(6,-34) rotate(10)"><Book c={RED} /></g>} /></g>
  </>); };

// ---------------------------------------------------------------- the camera and the whole cloth
const CLOTH = ["#EBDDC5", "#C9D8D9", "#F2E4BF", "#EDD3C6", "#D3DDC8", "#EBDDC5", "#BCD2DF", "#F0E3CB"];
const camera = (t: number, T: T) => {
  const to = (a: number, d: number) => smooth((t - a) / d);
  const y = to(T.tight.start - 0.25, 0.7) + to(T.theme.start - 0.2, 0.75) + to(T.fork.start - 0.2, 0.75) + to(T.it - 0.6, 0.65) + to(T.choose.start - 0.25, 0.75) + to(T.whole - 0.55, 0.75) + to(T.take.start - 0.35, 0.7);
  const z = to(T.need - 0.2, 1.0) * (1 - to(T.it - 0.7, 0.6));
  return { y, s: 1 + 0.34 * z, cx: lerp(540, 400, z), cy: lerp(960, 985, z) };
};
const Strip: React.FC<{ text: string; on: number; y?: number; size?: number }> = ({ text, on, y = 226, size = 92 }) => {
  if (on <= 0.02 || COVER.on) return null;
  const L = text.split("|"), fs = (s: string) => Math.min(size, 1330 / s.length);
  return <g opacity={clamp01(on * 2)}>{L.map((l, i) => { const f = fs(l), last = i === L.length - 1; return <g key={i} transform={`translate(540,${y + i * (size * 1.5)}) rotate(${i % 2 ? 1.1 : -1.3}) scale(${Math.min(1.04, on)})`}><Felt d={box(Math.min(1000, l.length * f * 0.66 + 80), f * 1.42, 12)} c={last ? RED : LINEN} small /><Stitch d={box(Math.min(984, l.length * f * 0.66 + 64), f * 1.42 - 18, 9)} c={last ? "#F6B7A8" : "#C9A878"} w={3.6} dash="12 9" /><Txt size={f} c={last ? "#FFF8EC" : INK}>{l}</Txt></g>; })}</g>;
};

const HOOK = "Տարվան|անուն տուր", CLOSE = "Ձիգ թելը կտրվում է,|թույլը տանում է|ամբողջ տարին";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const real = useT(), T = useMemo(() => times(S), [S]), keys = useMemo(() => sewKeys(T), [T]), over = T.end + 0.6 + 1.4, again = real >= over;
  const t0 = again ? Math.min(0.3, real - over) : real, f = Math.floor(t0 * 12 + 1e-6), t = f / 12, c = camera(t, T), s = keyed(t, keys, (x) => clamp01(x)), i0 = Math.floor(c.y + 1e-6), seen = [i0, i0 + 1].filter((i) => i < 8 && i <= c.y + 1), A: Sc = { t, T, f };
  const top = -c.y * H - 260, bot = -c.y * H + H + 260, a = Math.max(0, WAY.l[WAY.p.findIndex((p) => p[1] < bot)] - 400), tip = pointAt(WAY, s), moving = keyed(t + 1 / 12, keys, (x) => clamp01(x)) - s > 4 && t > T.but;
  const lay = (Bs: React.FC<Sc & { s: number }>[]) => seen.map((i) => { const B = Bs[i]; return <g key={i} transform={`translate(0,${-i * H})`}><B {...A} s={s} /></g>; });
  const dip = Math.max(0, 1 - Math.abs(real - over) / 0.14);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block" }}>
        <Defs boil={Math.floor(f / 3) % 4} />
        <g transform={`translate(540,960) scale(${c.s.toFixed(4)}) translate(${-c.cx.toFixed(1)},${(-c.cy + c.y * H).toFixed(1)})`}>
          {seen.map((i) => <g key={i} transform={`translate(0,${-i * H})`}><rect x={-60} y={-2} width={1200} height={H + 4} fill={CLOTH[i]} /><rect x={-60} y={-2} width={1200} height={H + 4} fill="url(#weave)" /></g>)}
          {seen.map((i) => <g key={`s${i}`} transform={`translate(0,${-i * H})`}><path d="M-60 0H1140" stroke="#4A3320" strokeOpacity=".28" strokeWidth={9} /><Stitch d="M-60 -20H1140M-60 20H1140" c="#A5814F" w={5} dash="22 15" /></g>)}
          {lay([Hook, Tight, Theme, Queue, Loop, Pick, YearBack, Take])}
          {s > a ? <Yarn d={partD(WAY, a, Math.min(s, WAY.l[WAY.p.findIndex((p) => p[1] < top)] ?? s))} w={24} off={WAY.l[idx(WAY, Math.max(0, a))]} /> : null}
          {moving ? <g transform={`translate(${tip.p[0].toFixed(1)},${tip.p[1].toFixed(1)}) rotate(${((tip.a * 180) / Math.PI + 7 * (f % 2)).toFixed(1)}) translate(84,0)`}><Needle /></g> : null}
          {lay([HookFront, () => null, ThemeFront, QueueFront, LoopFront, PickFront, YearFront, TakeFront])}
        </g>
        <rect width={1080} height={1920} fill="url(#vig)" />
        <Strip text={HOOK} on={again ? pop(real, over + 0.05) : 1 - ramp(real, T.but - 0.3, 0.25)} />
        <Strip text="Ոչինչ չկտրվեց" on={pop(t, T.nothing - 0.05) * (1 - ramp(real, T.it - 0.55, 0.2))} size={88} />
        <Strip text={CLOSE} on={again ? 0 : pop(t, T.take.start + 0.05)} y={176} size={70} />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
    </div>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.n365, name: "pop" }, { t: T.has + 0.18, name: "click" }, { t: T.but + 0.42, name: "whoosh" }, { t: T.never, name: "click" }, { t: T.flag - 0.3, name: "thud" }, { t: T.snap + 0.1, name: "pluck" }, { t: T.name - 0.1, name: "pop" }, { t: T.not, name: "swish" }, { t: T.phone - 0.1, name: "pop" }, { t: T.book2 - 0.1, name: "pop" }, { t: T.uncut, name: "click" }, { t: T.loop, name: "whoosh" },
    { t: T.sleep - 0.05, name: "pluck1" }, { t: T.friends - 0.05, name: "pluck2" }, { t: T.curious - 0.05, name: "pluck3" }, { t: T.winter, name: "chime" }, { t: T.cut + 0.18, name: "pluck" }, { t: T.end - 0.2, name: "ding" }];
};
export const YEAR_THEME: StudioDef = { id: "YearTheme", short: "year_theme", raw: RAW, Scene, cues, ownTitle: ["hook", "tight", "theme", "fork", "miss", "choose", "takeaway"] };
