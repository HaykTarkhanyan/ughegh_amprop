// «Տարվան անուն տուր»: a theme for the year instead of a resolution (03_shorts/year_theme/). No 3D: one long patchwork cloth in SVG, felt patches, buttons and yarn, moved like stop motion
// (12 pictures a second). The camera travels up the cloth, a patch per beat, always along the red thread; the thread is one curve through all of them (`WAY`), sewn up to `sewnAt(t)`.
// Version 2 (29 December 2026): 12 parts, the list of New Year plans as the hook, and patches for the fog, the audiobooks, the year of health and the December self; captions lower (capTop).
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
  big: S.at("hook", "ցուցակ"), i1: S.at("hook", "ցուցակ") + 0.2, i2: S.at("hook", "ցուցակ") + 0.42, i3: S.at("hook", "ցուցակ") + 0.64, i4: S.at("hook", "ցուցակ") + 0.86, sure: S.at("hook", "հաստա", 0),
  last: S.at("hook", "Անցած"), dec: S.beat("again").start, maybe: S.at("again", "Գուցե"), itsList: S.at("again", "ցուցակի"),
  tight: S.beat("tight"), line: S.at("tight", "Վերցնենք") + 0.4, week: S.at("tight", "շաբաթը", 0), go: S.at("tight", "շաբաթը", 0) - 0.3, land: S.at("tight", "շաբաթը", 0) + 0.9, flag: S.at("tight", "Այսպիսի"), tie: S.at("tight", "նպատակը"), taut: S.at("tight", "քաշած"), third: S.at("tight", "Երրորդ"), ill: S.at("tight", "մրսում"), late: S.at("tight", "չես"), over: S.at("tight", "վերջ"), snap: S.at("tight", "կտրվեց"),
  theme: S.beat("theme"), other: S.at("theme", "ուրիշ"), instead: S.at("theme", "փոխարեն"), name: S.at("theme", "անուն"), l1: S.at("theme", "Կարդալու"), l2: S.at("theme", "տարի"), goal: S.at("theme", "նպատակ"), not: S.at("theme", "չէ"), isT: S.at("theme", "թեմա"), says: S.at("theme", "Նպատակը"), many: S.at("theme", "քանի"), hints: S.at("theme", "Թեման", 0), side: S.at("theme", "կողմ"),
  fork: S.beat("fork"), phone: S.at("fork", "հեռախոսն"), book2: S.at("fork", "գիրքը", 0), need: S.at("fork", "թեման"), small: S.at("fork", "կարդալու"), open: S.at("fork", "գիրքը", 1),
  miss: S.beat("miss"), nothing: S.at("miss", "Ոչի"), uncut: S.at("miss", "չկտրվեց"), it: S.at("miss", "Կարմիր"), loop: S.at("miss", "օղակ"), next: S.at("miss", "Մեկ"), again: S.at("miss", "Կարևորն"), months: S.at("miss", "ամիսների"),
  fog: S.beat("fog"), summer: S.at("fog", "ամռանը"), fogs: S.at("fog", "մառախուղ"), map: S.at("fog", "քարտեզ"), noMap: S.at("fog", "չկա"),
  change: S.beat("change"), job: S.at("change", "աշխատանքի"), noTime: S.at("change", "ժամանակ"), audio: S.at("change", "աուդիոգրքեր"), listSays: S.at("change", "Ցուցակը"), failed: S.at("change", "չստացվեց"), themeSays: S.at("change", "թեման"), fine: S.at("change", "կարգին"), still: S.at("change", "կարդալու", 1), ears: S.at("change", "ականջներով"),
  health: S.beat("health"), hName: S.at("health", "Առողջության"), weight: S.at("health", "Սկսեցիր"), real: S.at("health", "հասկացար"), bed: S.at("health", "քուն"), moves: S.at("health", "Նպատակդ"), stays: S.at("health", "մնաց"),
  you: S.beat("you"), wrote: S.at("you", "Ցուցակը"), decMan: S.at("you", "դեկտեմբերի"), notHim: S.at("you", "նա"), owe: S.at("you", "Նրան"), owes: S.at("you", "ոչինչ"),
  choose: S.beat("choose"), one: S.at("choose", "մի", 0), sleep: S.at("choose", "քուն"), friends: S.at("choose", "ընկերներ"), curious: S.at("choose", "հետաքրքրասիրություն"), wide: S.at("choose", "լայն"), goalIn: S.at("choose", "նպատակդ"), whole: S.at("choose", "Ամբողջ"), tooMuch: S.at("choose", "շա"), start: S.at("choose", "Սկզբի"), winter: S.at("choose", "ձմեռը"),
  take: S.beat("takeaway"), cut: S.at("takeaway", "կտրվում"), loose: S.at("takeaway", "Ազատ"), all: S.at("takeaway", "ամբողջ"), yours: S.at("takeaway", "Իսկ"), write: S.at("takeaway", "Գրիր"), end: S.beat("takeaway").words.slice(-1)[0].end,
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
  [[196, 1232], [330, 1272], [480, 1250], [640, 1276], [800, 1250], [940, 1200], [1010, 1040], [1000, 760], [1010, 480], [900, 220], [600, 60]],
  [[560, -60 + H], [500, 1640], [350, 1440], [250, 1300], [330, 1232], [480, 1236], [660, 1262], [850, 1190], [980, 1010], [1010, 700], [950, 360], [840, 120]],
  [[780, -60 + H], [640, 1660], [430, 1450], [330, 1240], [372, 1010], [500, 880], [680, 830], [860, 756], [940, 600], [860, 450], [700, 330], [600, 180], [590, 40]],
  [[590, -60 + H], [420, 1620], [180, 1440], [70, 1290], [190, 1226], [400, 1232], [620, 1222], [830, 1232], [1000, 1190], [1040, 1010], [1010, 700], [900, 380], [740, 160]],
  [[660, -60 + H], [560, 1660], [450, 1420], [470, 1250], [640, 1130], [800, 980], [838, 790], [740, 610], [550, 540], [360, 600], [272, 780], [330, 970], [510, 1070], [690, 1070], [870, 1040], [990, 940], [1010, 700], [930, 430], [780, 220], [660, 60]],
  [[640, -60 + H], [540, 1640], [260, 1470], [110, 1330], [220, 1240], [440, 1232], [640, 1240], [850, 1180], [950, 1000], [820, 820], [560, 740], [440, 580], [600, 400], [700, 220], [610, 40]],
  [[600, -60 + H], [420, 1640], [130, 1450], [50, 1310], [200, 1244], [540, 1240], [860, 1244], [1010, 1170], [1036, 900], [1020, 560], [930, 300], [740, 150], [620, 40]],
  [[590, -60 + H], [460, 1640], [170, 1450], [80, 1320], [210, 1244], [420, 1240], [640, 1244], [860, 1240], [1006, 1170], [1036, 960], [1030, 640], [960, 220], [760, 120], [600, 40]],
  [[590, -60 + H], [440, 1640], [150, 1450], [70, 1310], [210, 1244], [440, 1240], [660, 1246], [870, 1240], [1006, 1150], [1036, 860], [1010, 480], [860, 230], [640, 60]],
  [[600, -60 + H], [470, 1640], [560, 1390], [450, 1230], [290, 1130], [350, 980], [600, 910], [800, 850], [780, 700], [540, 620], [330, 510], [360, 320], [520, 120]],
  [[570, -60 + H], [520, 1620], [560, 1380], [545, 1200], ...ring(540, 780, 300, 372, Math.PI * 0.5, Math.PI * 3.5, 25), [600, 330], [640, 150]],
  [[680, -60 + H], [780, 1600], [830, 1330], [690, 1200], [870, 1118], [690, 1036], [870, 954], [700, 876], [860, 804], [780, 744]],
];
const WAY = dense(LEGS.flatMap((leg, i) => leg.map(([x, y]): P2 => [x, y - i * H])));
// how long the thread is when it is sewn up to the point of patch `i` nearest to (x, y); `after`: search only behind this length (for loops)
const upTo = (i: number, x: number, y: number, after = 0) => { let m = 1e9, b = 0; WAY.p.forEach((p, k) => { const e = Math.hypot(p[0] - x, p[1] - (y - i * H)); if (WAY.l[k] >= after && (after === 0 || WAY.l[k] - after < 5200) && e < m) { m = e; b = WAY.l[k]; } }); return b; };
const keyed = (t: number, K: [number, number][], ease = smooth) => { let v = K[0][1]; for (let i = 1; i < K.length; i++) if (t >= K[i - 1][0]) v = lerp(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / Math.max(1e-3, K[i][0] - K[i - 1][0]))); return v; };
const sewKeys = (T: T): [number, number][] => {
  const L = (i: number, x: number, y: number, after = 0) => upTo(i, x, y, after), lp = L(4, 640, 1130), r0 = L(10, 545, 1200), end = WAY.l[WAY.l.length - 1];
  return [[0, L(0, 480, 1250)], [T.sure, L(0, 940, 1200)], [T.maybe, L(0, 1000, 760)], [T.tight.start - 0.1, L(0, 600, 60)], [T.week, L(1, 480, 1236)], [T.theme.start - 0.1, L(1, 480, 1236)], [T.theme.start + 0.6, L(1, 1010, 700)], [T.other + 0.5, L(2, 372, 1010)], [T.name, L(2, 372, 1010)], [T.l2 + 0.3, L(2, 860, 756)], [T.hints, L(2, 860, 756)], [T.side + 0.4, L(2, 600, 180)], [T.fork.start + 1.0, L(3, 830, 1232)],
    [T.nothing, L(3, 830, 1232)], [T.it - 0.25, L(3, 1010, 700)], [T.it + 0.1, lp], [T.next - 0.15, L(4, 800, 1056, lp + 900)], [T.fog.start - 0.3, L(4, 800, 1056, lp + 900)], [T.fog.start + 0.5, L(5, 220, 1240)], [T.fogs, L(5, 640, 1240)], [T.change.start - 0.3, L(5, 640, 1240)], [T.change.start + 0.5, L(6, 200, 1244)], [T.job, L(6, 860, 1244)], [T.health.start - 0.3, L(6, 1010, 1170)], [T.health.start + 0.5, L(7, 210, 1244)], [T.bed, L(7, 860, 1240)], [T.you.start - 0.3, L(7, 1006, 1170)],
    [T.you.start + 0.5, L(8, 210, 1244)], [T.wrote, L(8, 870, 1240)], [T.choose.start - 0.3, L(8, 1006, 1150)], [T.choose.start + 0.35, L(9, 560, 1390)], [T.sleep, L(9, 350, 980)], [T.friends, L(9, 800, 850)], [T.curious, L(9, 335, 500)], [T.whole - 0.1, L(9, 520, 120)], [T.whole + 0.5, r0], [T.start - 0.1, L(10, 540, 480, r0 + 1900)], [T.take.start, L(10, 640, 150, r0)], [T.cut, L(11, 830, 1330)], [T.loose, L(11, 690, 1222)], [T.all + 0.8, end]] as [number, number][];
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
    <linearGradient id="capg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".2" stopColor="#484848" /><stop offset=".8" stopColor="#484848" /><stop offset="1" stopColor="#fff" /></linearGradient>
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
type Pose = { l?: P2; r?: P2; step?: number; lean?: number; head?: number; smile?: number; blink?: boolean; ill?: number; scarf?: string; flip?: boolean; eyes?: P2; phones?: number; shades?: boolean };
const HERO: Look = { shirt: OCHRE };
const Man: React.FC<{ x: number; y: number; s?: number; rot?: number; look?: Look; pose?: Pose; left?: React.ReactNode; right?: React.ReactNode }> = ({ x, y, s = 1, rot = 0, look = HERO, pose = {}, left, right }) => {
  const { l = [-74, -96], r = [74, -96], step = 0, lean = 0, head = 0, smile = 1, blink, ill = 0, scarf, flip, eyes = [8, 0], phones = 0, shades } = pose, tr = look.trousers ?? NAVY, hair = look.hair ?? BARK, skin = look.skin ?? "#F3C9A4";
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
        {shades ? <g filter="url(#shs)"><path d={`M${ex - 32},${-50 + ey}h26v10q-13,14 -26,0zM${ex + 2},${-50 + ey}h26v10q-13,14 -26,0zM${ex - 8},${-47 + ey}h12`} fill="#2B2530" stroke="#2B2530" strokeWidth={3} /></g> : null}
        {phones > 0.02 ? <g filter="url(#shs)" transform={`translate(0,-42) scale(${phones})`}><path d="M-52 4C-58 -76 58 -76 52 4" fill="none" stroke={RED} strokeWidth={13} strokeLinecap="round" /><rect x={-66} y={-20} width={26} height={48} rx={12} fill={NAVY} /><rect x={40} y={-20} width={26} height={48} rx={12} fill={NAVY} /></g> : null}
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

// 0: the list of plans, and the lists of the years before
const PLANS = ["Քաղցր չուտել", "Գումար խնայել", "Սպորտով զբաղվել", "Շաբաթը մի գիրք", "Անգլերեն սովորել", "Շուտ քնել", "Քիչ հեռախոս"];
const PW = 660, PH = 940;
// a sheet of the list, the origin in its middle. `len`: how far it is unrolled; `show(i)`: how much of line i is written
const Sheet: React.FC<{ year: string; len?: number; show?: (i: number) => number; old?: number; needle?: number }> = ({ year, len = 1, show = () => 1, old = 0, needle }) => {
  const h = PH * len, c = old > 0 ? "#E2D7C1" : "#FFFDF4", ink = old > 0 ? "#8A7A66" : INK, y = (i: number) => -PH / 2 + 232 + i * 98;
  return <g><g filter="url(#sh)"><path d={`M${-PW / 2},${-PH / 2}H${PW / 2}V${-PH / 2 + h}H${-PW / 2}Z`} fill={c} /></g><Stitch d={`M${-PW / 2 + 18},${-PH / 2 + 18}H${PW / 2 - 18}`} c={old > 0 ? "#B3A48C" : RED} w={5} /><Txt x={-PW / 2 + 40} y={-PH / 2 + 88} size={104} c={old > 0 ? "#8A7A66" : RED} anchor="start">{year}</Txt><Txt x={-PW / 2 + 300} y={-PH / 2 + 96} size={50} c={ink} anchor="start">պլաններ</Txt><Stitch d={`M${-PW / 2 + 40},${-PH / 2 + 164}H${PW / 2 - 40}`} c={old > 0 ? "#B3A48C" : "#C9A878"} w={4.5} />
    {PLANS.map((p, i) => { const k = clamp01(show(i)); return y(i) + 34 > -PH / 2 + h ? null : <g key={i} opacity={old > 0 ? 1 - 0.45 * clamp01(old - 1) : 1}><rect x={-PW / 2 + 42} y={y(i) - 25} width={50} height={50} rx={8} fill="none" stroke={ink} strokeWidth={5} strokeDasharray="11 7" />{k > 0.01 ? <Txt x={-PW / 2 + 118} y={y(i)} size={50} c={ink} anchor="start">{p.slice(0, Math.ceil(p.length * k))}</Txt> : null}{needle === i && k > 0.02 && k < 1 ? <g transform={`translate(${-PW / 2 + 130 + p.length * 29 * k},${y(i) + 10}) rotate(-28) scale(1.1)`}><Needle /></g> : null}</g>; })}
    {len < 0.995 ? <g filter="url(#sh)"><rect x={-PW / 2 - 14} y={-PH / 2 + h - 26} width={PW + 28} height={54} rx={27} fill="#EFE4CC" stroke="#C9B48E" strokeWidth={4} /></g> : null}</g>;
};
const Fir: React.FC<{ t: number; f: number }> = ({ t, f }) => <g transform="translate(0,214)">{[0, 1].map((r) => <Felt key={r} d={`M-60,${-60 + r * 20}H1140V${20 + r * 26}${Array.from({ length: 20 }, (_, i) => `L${1140 - i * 62 - 31},${(r ? 92 : 58) + 14 * Math.sin(i * 1.9 + r)}L${1140 - (i + 1) * 62},${20 + r * 22}`).join("")}Z`} c={r ? "#5E8768" : "#3F6B4F"} />).reverse()}{[RED, OCHRE, SKY, MILK, RED, OCHRE, SKY].map((c, i) => <g key={i} transform={`translate(${70 + i * 156},${96 + 22 * Math.sin(i * 2.2)}) rotate(${6 * Math.sin(t * 2 + i)}) scale(${1 + ((f >> 2) % 3 === i % 3 ? 0.12 : 0)})`}><Button c={c} r={27} /></g>)}</g>;
const PICK: P2 = [540, 700], LINE_Y = 56; // where the new list stands when one line is taken from it; the height of «Շաբաթը մի գիրք» on the sheet
const lineAt = (T: T, i: number) => [-2, 0.2, T.i1, T.i2, T.i3, T.i4, T.i4 + 0.22][i] - 0.12;
const Hook: React.FC<Sc> = ({ t, T, f }) => {
  const len = keyed(t, [[0, 0.42], [0.05, 0.42], [0.6, 0.6], [T.big - 0.1, 0.62], [T.big + 0.4, 1.03], [T.big + 0.55, 0.985], [T.big + 0.7, 1]]), show = (i: number) => clamp01((t - lineAt(T, i)) / 0.3), now = [0, 1, 2, 3, 4, 5, 6].findIndex((i) => show(i) > 0 && show(i) < 1);
  const u = smooth((t - T.last + 0.1) / 0.55), v = smooth((t - T.dec + 0.1) / 0.6), bye = (i: number) => (i > 2 ? 0 : Math.max(0, t - T.itsList + 0.05 - i * 0.08)), mid = smooth((t - T.tight.start + 0.15) / 0.5), shake = t > T.itsList - 0.1 && t < T.tight.start ? 3 * Math.sin(f * 2.4) : 0;
  const at = (a: [number, number, number, number], b: [number, number, number, number], c: [number, number, number, number], i: number) => { const q = a.map((x, k) => lerp(lerp(x, b[k], u), c[k], v)); return `translate(${q[0]},${q[1] + 1500 * bye(i) ** 2}) rotate(${q[2] + shake + 60 * bye(i)}) scale(${q[3]})`; };
  return (
    <>
      <Patch pts={[[-80, 1250], [220, 1214], [520, 1250], [800, 1226], [1160, 1256], [1160, 2050], [-80, 2050]]} c="#F4F7FA" s="#A9BFD0" m={[0.985, 0.955]} />
      {Array.from({ length: 14 }, (_, i) => { const y = (R(`h${i}`, 0, 1) + t * R(`hv${i}`, 0.08, 0.16)) % 1; return <g key={i} transform={`translate(${R(`hx${i}`, 20, 1060) + 14 * Math.sin(f * 0.2 + i)},${240 + 1000 * y}) rotate(${f * 4 + i * 30})`} opacity={0.9 * during(y, 0, 1, 0.1)}><Snow r={R(`hr${i}`, 15, 28)} /></g>; })}
      <Fir t={t} f={f} />
      {v > 0.01 ? <><g transform={at([200, 700, 0, 0.5], [200, 700, 0, 0.5], [212, 560, -13, 0.56], 0)}><Sheet year="2024" old={2} /></g><g transform={at([330, 700, 0, 0.6], [330, 700, 0, 0.6], [400, 610, -5, 0.58], 1)}><Sheet year="2025" old={2} /></g></> : null}
      {u > 0.01 ? <g transform={at([500, 720, 0, 0.9], [350, 690, -5, 0.86], [596, 680, 3, 0.6], 2)}><Sheet year="2026" old={1 + v} /></g> : null}
      <g transform={at([468, 756, -1.6, 0.98], [800, 640, 8, 0.56], [lerp(806, PICK[0], mid), lerp(760, PICK[1], mid), lerp(11, 0, mid), lerp(0.62, 0.95, mid)], 3)}><Sheet year="2027" len={len} show={(i) => (i === 3 && t > T.go ? 0 : show(i))} needle={now} />{t > T.line && t < T.go ? <g transform={`translate(0,${LINE_Y})`}><Stitch d={box(610 * Math.min(1, pop(t, T.line)) + 50, 90, 24)} c={RED} w={8} /></g> : null}</g>
    </>
  );
};
const HookFront: React.FC<Sc> = ({ t, T, f }) => {
  const yes = pop(t, T.sure - 0.08) * (1 - smooth((t - T.last + 0.35) / 0.3)), cheer = during(t, T.sure - 0.1, T.last), write = t < T.sure - 0.1, look = t > T.last, shrug = smooth((t - T.maybe) / 0.35) * (1 - smooth((t - T.tight.start) / 0.3));
  return <><g transform="translate(168,1226)"><g filter="url(#sh)"><circle r={60} fill={RED} /></g>{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} rx={54 - i * 3} ry={18 + i * 8} transform={`rotate(${i * 37 + f * 5})`} fill="none" stroke="#F0796B" strokeWidth={5} />)}</g>
    {t >= T.go ? null : <Man x={872} y={1244 - 40 * cheer * Math.abs(Math.sin((t - T.sure) * 6)) - 46 * Math.sin(Math.PI * clamp01((t - T.big - 0.1) / 0.5)) - 22 * Math.abs(Math.sin(t * 5)) * (t < 1.2 ? 1 : 0)} s={1.06} pose={{ scarf: RED, l: shrug > 0.5 ? [-100, -170] : cheer > 0.2 ? [-80, -330] : write ? [-88, -190 - 26 * Math.sin(f * 0.9)] : [-66, -190], r: shrug > 0.5 ? [98, -170] : cheer > 0.2 ? [80, -330] : [74, -104], smile: cheer > 0.2 || write ? 1 : shrug > 0.5 ? 0 : t > T.tight.start + 0.15 ? 0.7 : -0.7, eyes: look && shrug < 0.5 ? [-10, -5] : write ? [-10, -4] : [2, 0], head: shrug > 0.5 ? 9 : look ? -7 : 0 }} left={write ? <g transform="rotate(-38)"><path d="M0 14V-78" stroke={OCHRE} strokeWidth={15} strokeLinecap="round" /><path d="M-7 -80L0 -104L7 -80Z" fill={INK} /></g> : null} />}
    <On x={510} y={760} k={yes * 1.05} rot={-11}><Label text="հաստա՛տ" w={760} h={190} size={122} c={RED} ink="#FFF8EC" /></On></>;
};

// 1: a book a week, tied to a flag
const CELL = (i: number): P2 => [540 + ((i % 13) - 6) * 66, 456 + Math.floor(i / 13) * 74];
const Tight: React.FC<Sc> = ({ t, T, f }) => {
  const G = 1210, flagK = pop(t, T.flag - 0.35), pull = smooth((t - T.tie) / 0.7), taut = clamp01((t - T.taut) / 0.6), ill = smooth((t - T.ill + 0.1) / 0.4), snap = t >= T.snap + 0.1, a = clamp01((t - T.snap - 0.1) / 0.45), tr = (f % 2 ? 1 : -1) * 7 * clamp01((t - T.third) / 2) * (snap ? 0 : 1), hx = 290, Z = 1.25, FX = 850, FY = 1000, hand: P2 = [hx + 84 * Z, G - 160 * Z], tip: P2 = [FX, FY - 150];
  const ach = T.late + 0.1, sneeze = Math.exp(-(((t - ach - 0.28) / 0.14) ** 2)), lean = snap ? -13 * (1 - smooth((t - T.snap - 0.5) / 0.5)) : 5 * taut * (1 - ill) - 5 * ill + 20 * sneeze;
  return (
    <>
      <Patch pts={[[620, 1130], [760, 1010], [960, 1000], [1180, 1080], [1180, 1420], [860, 1440], [640, 1330]]} c={SAGE} /><Patch pts={[[-80, 1250], [200, 1205], [470, 1240], [760, 1290], [1180, 1270], [1180, 2050], [-80, 2050]]} c={TEAL} m={[0.985, 0.955]} />
      {Array.from({ length: 52 }, (_, i) => { const [x, y] = CELL(i), k = pop(t, T.land - 0.1 + i * 0.01), fall = snap && i >= 2 ? Math.max(0, t - T.snap - 0.12 - R(`c${i}`, 0, 0.35)) : 0; return k <= 0.02 || fall > 1.3 ? null : <g key={i} transform={`translate(${x + R(`dx${i}`, -90, 90) * fall},${y + 1500 * fall * fall}) rotate(${R(`r${i}`, -160, 160) * fall}) scale(${k})`}><rect x={-25} y={-29} width={50} height={58} rx={7} fill={i === 2 && t > T.third ? "#F6D9B0" : "#FFF9EA"} fillOpacity={0.62} stroke={i === 2 && t > T.third ? RED : "#7A6848"} strokeWidth={i === 2 && t > T.third ? 5.5 : 3.4} strokeDasharray="8 6" strokeLinecap="round" /></g>; })}
      {[0, 1].map((i) => { const [x, y] = CELL(i); return <On key={i} x={x} y={y} k={pop(t, T.land + 0.35 + i * 0.35)} rot={-4 + 8 * i}><Book c={i ? RED : OCHRE} w={44} h={52} /></On>; })}
      <On x={FX} y={FY + 26} k={flagK * 1.25} tilt={-30}><Flag c="#B9434A" /></On>
      {pull > 0.01 ? snap ? <><Grey d={smoothD([hand, [hand[0] + lerp(120, 26, a), hand[1] + lerp(-40, 70, a)], [hand[0] + lerp(230, 16, a), hand[1] + lerp(-70, 150, a)]])} /><Grey d={smoothD([tip, [tip[0] - lerp(120, 22, a), tip[1] + lerp(20, 80, a)], [tip[0] - lerp(230, 44, a), tip[1] + lerp(40, 168, a)]])} /></> : <Grey d={smoothD([hand, [lerp(hand[0], tip[0], pull * 0.5), lerp(hand[1], tip[1], pull * 0.5) + (1 - taut) * 90 + tr], [lerp(hand[0], tip[0], pull), lerp(hand[1], tip[1], pull)]])} /> : null}
      {t < T.land + 1.8 ? Array.from({ length: 12 }, (_, i) => { const y = (R(`h${i}`, 0, 1) + t * R(`hv${i}`, 0.08, 0.16)) % 1; return <g key={i} transform={`translate(${R(`hx${i}`, 20, 1060) + 14 * Math.sin(f * 0.2 + i)},${200 + 1000 * y}) rotate(${f * 4 + i * 30})`} opacity={0.9 * during(y, 0, 1, 0.1) * clamp01((T.land + 1.8 - t) / 1.8)}><Snow r={R(`hr${i}`, 15, 28)} /></g>; }) : null}
      {t < T.land ? null : <Man x={hx} y={G} s={Z} pose={{ l: ill > 0.5 && !snap ? [-20, -226] : [-78, -100], r: pull > 0.01 ? [84, -160] : [76, -110], lean, smile: snap ? -1 : ill > 0.4 ? -0.6 : 1, ill, scarf: RED, blink: sneeze > 0.25, eyes: snap ? [10, 5] : [10, -3], head: 14 * sneeze }} />}
      {t > T.ill ? [0, 1, 2].map((i) => { const u = ((t - T.ill) * 0.9 + i / 3) % 1; return <circle key={i} cx={hx + 76 + 74 * u} cy={G - 335 + 50 * u - 30 * i * u} r={5 + 3 * i} fill="#DDF0F7" opacity={(1 - u) * (snap ? 0 : 1)} />; }) : null}
    </>
  );
};

// 2: another thread, with a name
const Theme: React.FC<Sc> = ({ t, T, f }) => {
  const G = 1220, go = smooth((t - T.hints - 0.1) / 1.6), x = lerp(262, 232, go), fl = pop(t, T.goal - 0.2), out = smooth((t - T.not - 0.55) / 0.5), st = pop(t, T.many - 0.45);
  return (
    <>
      <Patch pts={[[560, 1240], [700, 1080], [900, 1040], [1180, 1110], [1180, 1500], [600, 1480]]} c={SAGE} /><Patch pts={[[-80, 1240], [220, 1212], [520, 1232], [800, 1262], [1180, 1230], [1180, 2050], [-80, 2050]]} c={PLUM} m={[0.985, 0.955]} />
      {t < T.instead + 1.2 ? <g transform={`translate(${650 + 60 * Math.max(0, t - T.instead)},${640 + 1700 * Math.max(0, t - T.instead) ** 2}) rotate(${5 + 70 * Math.max(0, t - T.instead)}) scale(${0.72 * Math.min(1.05, pop(t, T.theme.start - 0.1))})`}><Sheet year="2027" /></g> : null}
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
  const lift = 26 * Math.sin((t - T.need) * 2.6) * during(t, T.need, T.miss.start), L: P2 = [lerp(-104, -66, won), lerp(-190 - lift, -112, won)], Rr: P2 = [lerp(106, 98, won) + tug, lerp(-190 + lift, -92, won)], b: P2 = [QX + Rr[0] * QZ, QG + (Rr[1] - 34) * QZ];
  const w = dense([[QX + 190, 1232], [QX + 226, 1130], [b[0] + 78, b[1] + 78], [b[0] - 10, b[1] + 62], [b[0] - 74, b[1] + 16], [b[0] - 14, b[1] - 34], [b[0] + 70, b[1] - 6], [b[0] + 50, b[1] + 40], [b[0] - 30, b[1] + 36]]);
  const cutters = pop(t, T.nothing - 0.3) * (1 - smooth((t - T.it + 0.1) / 0.3));
  return (
    <>
      <Man x={QX} y={QG} s={QZ} pose={{ l: L, r: Rr, smile: won > 0.5 ? 0.3 : 0.5, eyes: won > 0.5 ? [-9, 7] : [9 * Math.sin((t - T.need) * 2.6) * (t > T.need ? 1 : 0.4), 0], head: won * -9 + 4 * sc }} left={ph > 0.02 ? <g transform={`translate(-4,-34) rotate(${-8 + 14 * won}) scale(${ph * lerp(1, 1.12, won)})`}><Phone glow={0.5 + 0.5 * Math.sin(f * 0.6)} /></g> : null} right={bk > 0.02 ? <g transform={`translate(4,-34) rotate(${8 + 22 * won + tug * 0.6}) scale(${bk})`}><Book c={RED} /></g> : null} />
      {curl > 0.02 ? <Yarn d={partD(w, 0, w.l[w.l.length - 1] * curl)} w={15} /> : null}
      <On x={104} y={1088 + 22 * during(t, T.uncut - 0.1, T.uncut + 0.5, 0.15)} k={cutters * 1.1} rot={78}><Scissors open={snapper(t, T.uncut)} c={PLUM} /></On>
      <On x={440} y={676 + 4 * wob(f, 2)} k={pop(t, T.small - 0.1) * (1 - smooth((t - T.miss.start + 0.1) / 0.3))} rot={-4}><Label text={t < T.open - 0.05 ? "կարդալու տարի է" : "գիրքը բացիր"} w={640} h={120} size={t < T.open - 0.05 ? 58 : 66} /></On>
    </>
  );
};
const during = (t: number, a: number, b: number, e = 0.3) => clamp01((t - a) / e) * clamp01((b - t) / e);

// 4: the thread makes a loop and goes on, with him on it
const TREND: P2[] = [[-190, 80], [-140, 40], [-100, 74], [-50, 10], [-10, 44], [40, -20], [80, 20], [130, -50], [165, -24], [200, -92]];
const Loop: React.FC<Sc> = ({ t, T, f }) => <><Patch pts={[[-80, 520], [120, 380], [330, 430], [420, 620], [260, 780], [-80, 800]]} c={SKY} /><Patch pts={[[700, 1320], [860, 1180], [1180, 1160], [1180, 1700], [700, 1640]]} c={CLAY} /><Patch pts={[[-80, 1420], [240, 1340], [480, 1430], [420, 1760], [-80, 1800]]} c={TEAL} />
  <On x={330} y={420 + 2 * wob(f, 1)} k={pop(t, T.again + 0.1)} rot={-3}><Felt d={box(500, 290, 12)} c={LINEN} /><Stitch d="M-216 -112V112H216" c="#A08C6A" w={5} />{t > T.months - 0.2 ? (() => { const w = dense(TREND, 8), u = clamp01((t - T.months + 0.1) / 1.5), e = pointAt(w, w.l[w.l.length - 1] * u); return <><Yarn d={partD(w, 0, w.l[w.l.length - 1] * u)} w={14} /><g transform={`translate(${e.p[0]},${e.p[1]})`}><Button c={OCHRE} r={20} /></g></>; })() : null}</On></>;
const LoopFront: React.FC<Sc & { s: number }> = ({ t, T, f, s }) => {
  if (t < T.it - 0.35 || t > T.fog.start + 0.6 || s < upTo(4, 470, 1250)) return null;
  const q = pointAt(WAY, Math.max(upTo(4, 470, 1250), s - 60)), y = q.p[1] + 4 * H, both = pop(t, T.next + 0.05), got = pop(t, T.again - 0.05), k = Math.min(1, pop(t, T.it - 0.35)), still = t > T.next - 0.1;
  return <g transform={`translate(${q.p[0].toFixed(1)},${y.toFixed(1)}) rotate(${((q.a * 180) / Math.PI).toFixed(1)}) scale(${0.98 * k})`}><Man x={0} y={-10} pose={{ l: got > 0.5 ? [-30, -170] : still ? [-104, -186 + 10 * Math.sin(f * 0.6)] : [-104, -220 + 14 * Math.sin(f)], r: got > 0.5 ? [52, -166] : still ? [104, -186 - 10 * Math.sin(f * 0.6)] : [104, -220 - 14 * Math.sin(f)], step: still ? 0 : 16 * Math.sin(f * 1.3), smile: 1, eyes: got > 0.5 ? [8, 7] : still ? [11 * Math.sin(f * 0.6), 0] : [9, 0] }} left={still && got < 0.5 ? <g transform={`translate(-4,-34) rotate(-8) scale(${both})`}><Phone /></g> : null} right={still && got < 0.5 ? <g transform={`translate(4,-34) rotate(8) scale(${both})`}><Book c={RED} /></g> : null} />{got > 0.02 ? <g transform={`translate(14,-190) scale(${got})`}><OpenBook s={0.95} /></g> : null}</g>;
};

// 5: nobody knows in December what the summer is like
const Puff: React.FC<{ x: number; y: number; r: number; c: string }> = ({ x, y, r, c }) => <g transform={`translate(${x},${y})`}><Patch pts={[[-r * 1.35, r * 0.35], [-r * 1.2, -r * 0.2], [-r * 0.7, -r * 0.45], [-r * 0.2, -r * 0.85], [r * 0.4, -r * 0.7], [r * 0.75, -r * 0.35], [r * 1.25, -r * 0.2], [r * 1.35, r * 0.35], [r * 0.6, r * 0.6], [-r * 0.6, r * 0.6]]} c={c} s="#FFFFFF" m={[0.9, 0.82]} /></g>;
const Sun: React.FC<{ f: number; r?: number }> = ({ f, r = 110 }) => <g transform={`rotate(${f * 1.5})`}>{Array.from({ length: 10 }, (_, i) => <path key={i} transform={`rotate(${i * 36})`} d={`M${r + 22} 0H${r + 62}`} stroke={OCHRE} strokeWidth={19} strokeLinecap="round" />)}<Patch pts={circle(r)} c={OCHRE} m={[0.84, 0.84]} /></g>;
const FogBack: React.FC<Sc> = ({ t, T, f }) => <>
  <Patch pts={[[480, 1160], [700, 990], [940, 940], [1180, 1000], [1180, 1500], [520, 1460]]} c={SAGE} /><Patch pts={[[-80, 1256], [240, 1226], [560, 1250], [820, 1230], [1180, 1256], [1180, 2050], [-80, 2050]]} c={TEAL} m={[0.985, 0.955]} />
  <On x={690} y={500} k={pop(t, T.fog.start + 0.15) * 1.25}><Sun f={f} /><Txt size={130} c={RED}>?</Txt></On><On x={690} y={730} k={pop(t, T.summer - 0.1)} rot={-3}><Label text="ամառ" w={300} h={110} size={72} /></On></>;
const PUFFS: [number, number, number, number][] = [[230, 420, 200, 0], [860, 430, 220, 1], [560, 560, 240, 2], [150, 700, 190, 3], [900, 700, 230, 4], [600, 830, 220, 5], [900, 960, 220, 6], [620, 1060, 190, 7], [930, 1180, 200, 8]];
const FogFront: React.FC<Sc> = ({ t, T, f }) => { const mp = pop(t, T.map - 0.35), no = smooth((t - T.noMap) / 0.3), gx = 270; return <>
  {PUFFS.map(([x, y, r, i]) => { const u = smooth((t - T.fogs + 0.75 - i * 0.07) / 0.9), side = i % 2 ? 1 : -1; return u <= 0 ? null : <Puff key={i} x={x + side * 900 * (1 - u) + 16 * Math.sin(f * 0.12 + i * 2)} y={y} r={r} c={["#E6EBEF", "#D6DEE5", "#EEF1F3"][i % 3]} />; })}
  <Man x={gx} y={1250} s={1.3} pose={{ scarf: RED, l: mp > 0.1 ? [-72, -170] : [-74, -100], r: mp > 0.1 ? [76, -170] : [52 + 3 * Math.sin(f), -286], smile: t > T.fogs ? -0.5 : 0.6, eyes: mp > 0.4 ? [2, 8] : [11, -5], head: mp > 0.4 ? 5 * Math.sin(f * 0.6) : -5, lean: mp > 0.4 ? 0 : 4 }} />
  <On x={gx + 4} y={1250 - 212} k={mp} rot={no > 0 ? 180 * no : 4 * wob(f, 2)}><Felt d="M-150 -92L-50 -76L50 -92L150 -76V92L50 76L-50 92L-150 76Z" c={LINEN} /><path d="M-50 -76V92M50 -92V76" stroke="#B9A98E" strokeWidth={4} /><Txt size={120} c={RED}>?</Txt></On></>; };

// 6: a new job, no time to sit down with a book, and a book for the ears
const Bus: React.FC<Sc> = ({ t, T, f }) => { const go = (k: number) => 1300 - ((t * 330 + k * 430) % 1720); return <>
  <Patch pts={[[-80, 1000], [200, 900], [520, 960], [820, 880], [1180, 960], [1180, 1500], [-80, 1500]]} c={SAGE} />
  {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${go(i)},1090)`}><path d="M0 0V-70" stroke={BARK} strokeWidth={22} strokeLinecap="round" /><Felt d="M-90 -50L0 -270L90 -50Z" c={i % 2 ? "#5E8768" : "#3F6B4F"} /></g>)}
  <Patch pts={[[-80, 1256], [240, 1230], [560, 1252], [820, 1232], [1180, 1256], [1180, 2050], [-80, 2050]]} c={NAVY} m={[0.985, 0.955]} /></>; };
const Tick: React.FC<{ r?: number }> = ({ r = 62 }) => <><Button c="#4E8A5A" r={r} mark="t" /><path d={`M${-r * 0.42},${r * 0.02}L${-r * 0.1},${r * 0.36}L${r * 0.46},${-r * 0.34}`} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" /></>;
const BusFront: React.FC<Sc> = ({ t, T, f }) => {
  const come = smooth((t - T.change.start - 0.05) / 0.95), bx = lerp(-560, 520, come), hop = 5 * Math.abs(Math.sin(f * 0.9)), read = 1, busy = t > T.noTime - 0.2, ph = pop(t, T.audio - 0.15), li = pop(t, T.listSays - 0.15), lb = pop(t, T.themeSays - 0.1), ok = pop(t, T.fine - 0.05), fall = Math.max(0, t - T.still), mid = smooth((t - T.still) / 0.5), nod = ph > 0.5 ? 7 * Math.sin(f * 0.75) : 0;
  return <>
    <g transform={`translate(${bx.toFixed(1)},${(1222 - hop).toFixed(1)})`}>
      <Felt d="M-400 -56V-400Q-396 -470 -330 -474H250Q330 -470 356 -400L404 -230V-56Z" c={OCHRE} /><Stitch d="M-380 -200H384M-380 -76H384" c={MILK} />
      <clipPath id="busw"><path d={`M-250 -430H110V-210H-250Z`} /></clipPath>
      <rect x={-250} y={-430} width={360} height={220} rx={16} fill="#CFE6EE" />
      <g clipPath="url(#busw)"><Man x={-70} y={30} s={1.32} pose={{ l: read < 0.5 ? [-40, -168] : [-70, -140], r: read < 0.5 ? [44, -168] : [70, -140], eyes: read < 0.5 ? [2, 8] : ph > 0.5 ? [6, -2] : [9, 4], head: nod, smile: ph > 0.5 ? 1 : busy ? -0.9 : -0.2, phones: ph, blink: ph > 0.5 && f % 24 < 12 }} />{read < 0.98 ? <g transform={`translate(-68,${-226 + 150 * read}) scale(1.5)`}><OpenBook /></g> : null}</g>
      <rect x={-250} y={-430} width={360} height={220} rx={16} fill="none" stroke={BARK} strokeWidth={9} /><rect x={-372} y={-420} width={92} height={150} rx={12} fill="#CFE6EE" stroke={BARK} strokeWidth={8} /><path d="M146 -420H252Q300 -416 316 -372L352 -262H146Z" fill="#CFE6EE" stroke={BARK} strokeWidth={8} />
      {[-240, 240].map((x) => <g key={x} transform={`translate(${x},${-38 + hop}) rotate(${f * 24})`}><Button c="#3B3642" r={70} /></g>)}
      <On x={-60} y={-510} k={pop(t, T.job - 0.1)} rot={-1}><Label text="նոր աշխատանք" w={570} h={100} size={53} c={NAVY} ink={MILK} /></On>
      {ph > 0.5 ? [0, 1, 2].map((i) => { const u = ((t - T.audio) * 0.8 + i / 3) % 1; return <path key={i} d={`M${20 + 60 * u},${-370 - 40 * u}q${30 + 20 * u},${40 + 40 * u} 0,${80 + 80 * u}`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={1 - u} />; }) : null}
    </g>
    {fall < 1.1 ? <g transform={`translate(${246 - 80 * fall},${420 + 1700 * fall * fall}) rotate(${-5 - 80 * fall}) scale(${0.44 * li})`}><Sheet year="2027" />{t > T.failed - 0.05 ? <><Yarn d="M-240 -330L240 360" w={52} c={NAVY} light="#7F9DB0" dark="#1E3442" />{t > T.failed + 0.12 ? <Yarn d="M240 -330L-240 360" w={52} c={NAVY} light="#7F9DB0" dark="#1E3442" /> : null}</> : null}</g> : null}
    <On x={lerp(692, 540, mid)} y={lerp(390, 420, mid)} k={lb * lerp(0.62, 0.98, mid)} rot={-3 + wob(f, 1, 0.5)}><Label text="Կարդալու տարի" w={860} h={180} size={86} /></On>
    <On x={lerp(692, 540, mid)} y={lerp(520, 586, mid)} k={ok}><Tick /></On></>;
};

// 7: the year of health: the goal walks from the scales to the bed, the name stays
const Health: React.FC<Sc> = ({ t, T, f }) => <>
  <Patch pts={[[-80, 1256], [240, 1230], [560, 1252], [820, 1232], [1180, 1256], [1180, 2050], [-80, 2050]]} c={PLUM} m={[0.985, 0.955]} />
  <On x={745} y={760} k={pop(t, T.bed - 0.45)}><Patch pts={circle(250)} c={NAVY} m={[0.88, 0.88]} /><path d="M20 -150A88 88 0 1 0 82 -20A70 70 0 0 1 20 -150Z" fill="#FFE9A8" filter="url(#shs)" /></On></>;
const HealthFront: React.FC<Sc> = ({ t, T, f }) => {
  const k = pop(t, T.hName - 0.15), scale = pop(t, T.weight - 0.45), bed = pop(t, T.bed - 0.4), lie = smooth((t - T.bed + 0.1) / 0.5), gm = smooth((t - T.moves + 0.05) / 0.8), tired = t > T.real - 0.5, still = t > T.stays - 0.1, dial = 60 * Math.sin((t - T.weight) * 5) * Math.exp(-(t - T.weight) * 0.9) + 20;
  return <>
    <On x={540} y={360} k={k * (1 + (still ? 0.06 * Math.exp(-3 * (t - T.stays)) : 0))} rot={-3 + wob(f, 1, 0.4)}><Label text="Առողջության տարի" w={940} h={176} size={73} show={clamp01((t - T.hName + 0.1) / 0.9)} /></On>
    <On x={900} y={486} k={pop(t, T.stays - 0.05)}><Tick /></On>
    <On x={372} y={1246} k={scale * 1.35 * (1 - gm)}><Felt d="M-130 -58H130V0H-130Z" c={TEAL} /><circle cy={-28} r={24} fill="#FFFDF4" stroke={INK} strokeWidth={4} /><path d="M0 -28v-18" stroke={RED} strokeWidth={5} transform={`rotate(${dial} 0 -28)`} /></On>
    <On x={758} y={1244} k={bed}><Felt d="M-210 0V-110H190V0Z" c={BARK} /><Felt d="M176 0V-230H214V0Z" c={BARK} /><Felt d={`M-206 -96V-150H186V-96Z`} c={LINEN} /><g transform="translate(120,-170)"><Felt d={box(130, 70, 28)} c="#FFFDF4" /></g></On>
    {lie < 1 ? <Man x={lerp(372, 560, lie)} y={lerp(lerp(1240, 1170, clamp01(scale)), 1110, lie) - 200 * Math.sin(Math.PI * lie)} rot={86 * lie} s={1.12} pose={{ l: [-70, -110], r: tired ? [44, -250] : [70, -110], blink: tired && f % 10 < 6, smile: tired ? -0.4 : 0.6, eyes: [4, tired ? 2 : 9], head: tired ? 8 * Math.sin(f * 0.3) : 0 }} /> : <Man x={568} y={1090} rot={88} s={1.02} pose={{ l: [-56, -110], r: [50, -110], blink: true, smile: 1, eyes: [2, 0] }} />}
    {lie > 0.9 ? <g transform="translate(0,0)"><Felt d={`M556 1150V1064Q640 ${1030 + 5 * Math.sin(f * 0.35)} 790 1046V1150Z`} c={RED} /><Stitch d="M576 1136V1080Q650 1052 772 1064V1136" /></g> : null}
    {lie > 0.9 ? [0, 1, 2].map((q) => <Txt key={q} x={850 + q * 34} y={960 - q * 52 + 6 * Math.sin(f * 0.5 + q)} size={44 + q * 14} c={MILK}>զ</Txt>) : null}
    <On x={lerp(118, 420, gm)} y={1246 - 230 * Math.sin(Math.PI * gm)} k={pop(t, T.weight - 0.2) * 1.15} rot={-22 * Math.sin(Math.PI * gm)} tilt={-30}><Flag c="#B9434A" /></On></>;
};

// 8: the one who wrote the list is not you any more
const SEASON: { c: string; shirt: string }[] = [{ c: "#6E93AA", shirt: OCHRE }, { c: "#A9C27E", shirt: SAGE }, { c: "#F0C15A", shirt: RED }, { c: CLAY, shirt: TEAL }];
const You: React.FC<Sc> = ({ t, T, f }) => {
  const d = (T.wrote - T.you.start) / 4, i = Math.min(3, Math.max(0, Math.floor((t - T.you.start) / d))), old = smooth((t - T.wrote + 0.2) / 0.5), x = lerp(540, 738, old), sq = 1 - 0.09 * Math.exp(-7 * Math.max(0, (t - T.you.start) - i * d)), now = SEASON[i];
  const ph = pop(t, T.wrote - 0.15), fly = clamp01((t - T.owe + 0.05) / 1.5), fold = smooth((t - T.owe + 0.45) / 0.35), sway = 2 * Math.sin(f * 0.25), gone = smooth((t - T.owes) / 0.9);
  return <>
    <Patch pts={[[-80, 1256], [240, 1230], [560, 1252], [820, 1232], [1180, 1256], [1180, 2050], [-80, 2050]]} c={SAGE} m={[0.985, 0.955]} />
    <On x={x} y={760} k={pop(t, T.you.start - 0.1) * lerp(1, 0.72, old)}><Patch pts={circle(330)} c={now.c} m={[0.92, 0.92]} />
      {i === 0 ? [[-190, -120, 46], [180, -170, 54], [210, 60, 38], [-210, 90, 34]].map(([a, b, r], q) => <g key={q} transform={`translate(${a},${b}) rotate(${f * 4 + q * 20})`}><Snow r={r} /></g>) : null}
      {i === 1 ? [[-200, -100], [190, -160], [220, 70], [-190, 110]].map(([a, b], q) => <g key={q} transform={`translate(${a},${b}) scale(${1 + 0.08 * Math.sin(f * 0.6 + q)})`}>{[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={26 * Math.cos((r * Math.PI) / 180)} cy={26 * Math.sin((r * Math.PI) / 180)} r={17} fill={q % 2 ? "#F6B7C6" : "#FFFFFF"} />)}<circle r={13} fill={OCHRE} /></g>) : null}
      {i === 2 ? <g transform="translate(190,-190) scale(.62)"><Sun f={f} /></g> : null}
      {i === 3 ? [[-200, -110, 0], [180, -180, 1], [226, 50, 2], [-210, 90, 3]].map(([a, b, q]) => <g key={q} transform={`translate(${a + 10 * Math.sin(f * 0.4 + q)},${b}) rotate(${q * 60 + 12 * Math.sin(f * 0.4 + q)})`}><Felt small d="M0 -44Q36 -10 0 44Q-36 -10 0 -44Z" c={q % 2 ? RED : OCHRE} /></g>) : null}</On>
    <On x={286} y={760 + 900 * gone * gone} k={ph} rot={-5 + sway + 24 * gone}><Felt d={box(430, 620, 14)} c="#FFFDF4" /><rect x={-185} y={-280} width={370} height={450} rx={8} fill="#B9C2C8" /><Man x={-20} y={156} s={1.12} look={{ shirt: "#8F8C86", trousers: "#5E6268", hair: "#6A625A", skin: "#DCCFC2" }} pose={{ scarf: "#9A6A6A", l: [-60, -150], r: [84, -190], smile: 0.8, eyes: [8, 0] }} />{fold < 1 ? <g transform={`translate(104,-70) scale(${0.23 * (1 - fold)})`}><Sheet year="2027" old={1} /></g> : null}<Txt y={236} size={56} c={INK}>դեկտեմբեր</Txt></On>
    <g transform={`translate(${x},1246) scale(${1 / sq},${sq})`}><Man x={0} y={0} s={lerp(1.62, 1.4, old)} look={{ shirt: now.shirt }} pose={{ scarf: i === 0 ? RED : undefined, shades: i === 2, phones: i >= 1 && i !== 2 ? 1 : 0, l: t > T.owe ? [-92, -300 + 16 * Math.sin(f * 1.1)] : i === 3 ? [-60, -150] : [-84, -110], r: i === 1 || i === 3 ? [70, -166] : [84, -120], smile: 1, eyes: old > 0.5 ? [-10, 0] : [2, 0], head: t > T.notHim - 0.25 && t < T.notHim + 0.6 ? 9 * Math.sin((t - T.notHim) * 16) : 0 }} right={i === 1 || i === 3 ? <g transform="translate(4,-30) rotate(8)"><Book c={i === 1 ? RED : OCHRE} /></g> : null} /></g>
    {fly > 0 && fly < 1 ? <g transform={`translate(${lerp(390, 1200, fly)},${690 - 420 * Math.sin(fly * 1.9) + 30 * Math.sin(fly * 9)}) rotate(${-20 + 26 * fly}) scale(1.5)`}><g filter="url(#sh)"><path d="M-70 -6L80 -34L-20 34L-28 6Z" fill="#FFFDF4" stroke="#C9B48E" strokeWidth={3} /><path d="M-28 6L80 -34L-40 -2Z" fill="#E2D7C1" /></g></g> : null}</>;
};

// 9: one word you like
const WORDS: { x: number; y: number; c: string; w: number; word: string; at: keyof T }[] = [{ x: 290, y: 1030, c: NAVY, w: 260, word: "քուն", at: "sleep" }, { x: 785, y: 800, c: OCHRE, w: 390, word: "ընկերներ", at: "friends" }, { x: 320, y: 430, c: SAGE, w: 730, word: "հետաքրքրասիրություն", at: "curious" }];
const gone3 = (t: number, T: T) => 1 - smooth((t - T.wide + 0.3) / 0.35);
const Pick: React.FC<Sc> = ({ t, T, f }) => (
  <>
    <Patch pts={[[-80, 1400], [260, 1310], [620, 1380], [1180, 1300], [1180, 2050], [-80, 2050]]} c={CLAY} m={[0.985, 0.955]} /><Patch pts={[[720, 1140], [860, 1010], [1180, 980], [1180, 1330], [820, 1330]]} c={SKY} />
    {WORDS.map((w, i) => { const k = pop(t, T.one - 0.1 + i * 0.16) * gone3(t, T), n = smooth((t - (T[w.at] as number) + 0.12) / 0.3); return <On key={i} x={w.x} y={w.y} k={k * (1 + 0.1 * during(t, T[w.at] as number, (T[w.at] as number) + 0.6, 0.2))} rot={wob(f * 0.4, i, 1)}><Patch pts={circle(158)} c={n > 0.5 ? w.c : LINEN} s={n > 0.5 ? MILK : "#B9A98E"} m={[0.88, 0.88]} /></On>; })}
  </>
);
const PickFront: React.FC<Sc> = ({ t, T, f }) => (
  <>
    {WORDS.map((w, i) => { const k = pop(t, (T[w.at] as number) - 0.1) * gone3(t, T); return k <= 0.02 ? null : (
      <g key={i}><On x={w.x} y={w.y - 22} k={k}>
        {i === 0 ? <><path d="M20 -84A78 78 0 1 0 72 34A62 62 0 0 1 20 -84Z" fill="#FFE9A8" filter="url(#shs)" /><Stitch d="M4 -58A56 56 0 1 0 44 38" c="#C99A3A" w={4} dash="11 9" />{[0, 1, 2].map((q) => <Txt key={q} x={46 + q * 28} y={-28 - q * 32 + 4 * Math.sin(f * 0.5 + q)} size={34 + q * 9} c={MILK}>զ</Txt>)}</> : null}
        {i === 1 ? <><g transform="translate(-50,104) scale(.62)"><Man x={0} y={0} look={{ shirt: RED, hair: "#2C2430", style: "bun" }} pose={{ l: [-70, -110], r: [78, -200 + 8 * Math.sin(f * 0.8)], smile: 1 }} /></g><g transform="translate(52,104) scale(.62)"><Man x={0} y={0} look={{ shirt: TEAL }} pose={{ l: [-78, -200 - 8 * Math.sin(f * 0.8)], r: [70, -110], smile: 1, eyes: [-8, 0] }} /></g></> : null}
        {i === 2 ? <g transform={`rotate(${6 * Math.sin(f * 0.35)})`} filter="url(#shs)"><path d="M34 34L84 88" stroke={BARK} strokeWidth={24} strokeLinecap="round" /><circle cx={-12} cy={-14} r={64} fill="#DDF0F7" fillOpacity={0.85} stroke={OCHRE} strokeWidth={15} /><Txt x={-12} y={-14} size={84} c={RED}>?</Txt></g> : null}
      </On><On x={Math.max(w.w / 2 + 50, Math.min(1030 - w.w / 2, w.x + (i === 2 ? 170 : 0)))} y={w.y + (i === 2 ? 146 : 158)} k={k} rot={i === 1 ? 3 : -3} tilt={-10}><Label text={w.word} w={w.w} h={104} size={i === 2 ? 53 : 62} ink={RED} /></On></g>); })}
  </>
);

// a wide one, with room for you and for a goal that walks about
const WideFront: React.FC<Sc> = ({ t, T, f }) => { const k = pop(t, T.wide - 0.25), g = pop(t, T.goalIn - 0.2), walk = 70 * Math.sin((t - T.goalIn) * 1.5); return k <= 0.02 ? null : <On x={540} y={760} k={k}><Patch pts={circle(462, 14)} c={TEAL} s={RED} m={[0.9, 0.9]} /><Patch pts={[[-330, 190], [-120, 160], [140, 186], [330, 170], [300, 250], [160, 340], [-160, 340], [-300, 250]]} c={SAGE} m={[0.9, 0.82]} /><Man x={-130 + 30 * Math.sin((t - T.wide) * 1.2)} y={250} s={1.25} pose={{ l: [-100, -230 + 8 * Math.sin(f * 0.7)], r: [100, -230 - 8 * Math.sin(f * 0.7)], smile: 1, eyes: [10, 0], step: 6 * Math.sin(f * 0.8) }} /><On x={120 + walk} y={246} k={g * 1.25} rot={walk * 0.06} tilt={-30}><Flag c="#B9434A" /></On></On>; };

// 10: the whole year, or only its winter
const COLS = [SKY, SKY, SAGE, SAGE, "#A9C27E", OCHRE, OCHRE, "#E08A4A", CLAY, CLAY, PLUM, SKY]; // January to December
const Snow: React.FC<{ r: number; c?: string }> = ({ r, c = "#FFFFFF" }) => <g stroke={c} strokeWidth={r * 0.16} strokeLinecap="round" fill="none">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d={`M${-r},0H${r}M${-r * 0.62},${-r * 0.24}L${-r * 0.42},0L${-r * 0.62},${r * 0.24}M${r * 0.62},${-r * 0.24}L${r * 0.42},0L${r * 0.62},${r * 0.24}`} /></g>)}</g>;
const YearBack: React.FC<Sc> = ({ t, T, f }) => { const w = smooth((t - T.winter + 0.1) / 0.5); return (
  <><Patch pts={[[-80, 1330], [240, 1262], [560, 1320], [860, 1270], [1180, 1330], [1180, 2050], [-80, 2050]]} c="#F4F7FA" s="#A9BFD0" m={[0.985, 0.955]} /><On x={540} y={780} k={pop(t, T.whole - 0.35)}><Patch pts={circle(222)} c={w > 0.5 ? "#6E93AA" : LINEN} s={w > 0.5 ? "#FFFFFF" : "#B9A98E"} m={[0.9, 0.9]} /></On>
    {w > 0.02 ? Array.from({ length: 16 }, (_, i) => { const u = (R(`s${i}`, 0, 1) + (t - T.winter) * R(`v${i}`, 0.1, 0.2)) % 1; return <g key={i} transform={`translate(${R(`sx${i}`, 40, 1040) + 16 * Math.sin(f * 0.2 + i)},${200 + 1080 * u}) rotate(${f * 4 + i * 30})`} opacity={w * during(u, 0, 1, 0.1)}><Snow r={R(`sr${i}`, 18, 38)} /></g>; }) : null}</>); };
const YearFront: React.FC<Sc & { s: number }> = ({ t, T, f, s }) => { const w = smooth((t - T.winter + 0.1) / 0.5), r0 = upTo(10, 545, 1200); return (
  <>
    {COLS.map((c, i) => { const a = Math.PI / 2 + ((i + 0.5) * Math.PI) / 6, on = pop(s, r0 + 120 + ((i + 0.5) / 12) * Math.PI * 600, 0.02, 0.6), start = smooth((t - T.start) / 0.5), m = (i + 6) % 12, win = m === 11 || m === 0 || m === 1; const col = COLS[m]; return <g key={i} opacity={win ? 1 : 1 - 0.5 * start}><On x={540 + 300 * Math.cos(a)} y={780 + 300 * Math.sin(a)} k={on * (win ? 1 + 0.42 * w : 1 - 0.2 * start)} rot={R(`bt${i}`, -30, 30)}><Button c={win && w > 0.5 ? "#4E86A6" : col} r={44} mark={win && w > 0.5 ? "s" : undefined} />{win && w > 0.5 ? <Snow r={29} /> : null}</On></g>; })}
    <Man x={540} y={946} s={0.98} pose={{ l: w > 0.5 ? [-34, -150] : [-90, -160 + 5 * wob(f, 1)], r: w > 0.5 ? [40, -150] : [90, -160 - 5 * wob(f, 1)], smile: w > 0.5 ? 1 : t > T.tooMuch - 0.2 && t < T.start ? -0.5 : 0.6, eyes: w > 0.5 ? [2, 8] : [2 + 8 * Math.sin(f * 0.3), -4], scarf: w > 0.5 ? RED : undefined }} />
    {w > 0.5 ? <g transform="translate(543,776)"><OpenBook s={0.95} /></g> : null}
  </>); };

// 11: the tight one tears, the loose one carries the year
const Take: React.FC<Sc> = ({ t, T, f }) => { const cut = T.cut + 0.18, a = clamp01((t - cut) / 0.45), sh = (f % 2 ? 1 : -1) * 6 * clamp01((t - T.take.start) / 0.7); return (
  <>
    <Patch pts={[[-80, 1330], [240, 1270], [520, 1320], [1180, 1290], [1180, 2050], [-80, 2050]]} c={CLAY} m={[0.985, 0.955]} />
    <g transform="translate(250,560)"><Button c={NAVY} r={44} /></g><g transform="translate(250,1190)"><Button c={NAVY} r={44} /></g>
    {t < cut ? <Grey d={`M246,560L${250 + sh},830L250,1190`} w={13} /> : <><Grey w={13} d={smoothD([[250, 560], [250 + 30 * a, lerp(700, 640, a)], [250 - 10 * a + wob(f, 1, 5), lerp(870, 770, a)]])} /><Fray x={250 - 10 + wob(f, 1, 5)} y={lerp(870, 780, a)} dir={1} /><Grey w={13} d={smoothD([[250, 1190], [250 - 40 * a, lerp(1010, 1120, a)], [250 + 60 * a, lerp(840, 1150, a)], [250 + 110 * a, lerp(840, 1206, a)]])} /></>}
  </>); };
const TakeFront: React.FC<Sc & { s: number }> = ({ t, T, f, s }) => { const w0 = upTo(11, 830, 1330), w2 = upTo(11, 740, 1236), w1 = WAY.l[WAY.l.length - 1], u = clamp01((s - w0) / (w1 - w0)), q = pointAt(WAY, Math.max(w0, s - 10)); return (
  <>
    {Array.from({ length: 12 }, (_, i) => { const at = w2 + ((i + 0.1) / 11.9) * (w1 - w2), p = pointAt(WAY, at).p; return <On key={i} x={p[0]} y={p[1] + 11 * H} k={pop(s, at, 0.02, 0.6)} rot={R(`tb${i}`, -30, 30)}><Button c={COLS[i]} r={31} /></On>; })}
    <g transform={`translate(${q.p[0]},${q.p[1] + 11 * H}) scale(.8)`}><Man x={-30} y={-14 + 5 * wob(f, 2)} pose={{ l: [-86, -230 + 12 * Math.sin(f)], r: [60, -170], smile: 1, step: u < 1 ? 14 * Math.sin(f * 1.2) : 0 }} right={<g transform="translate(6,-34) rotate(10)"><Book c={RED} /></g>} /></g>
  </>); };

// ---------------------------------------------------------------- the camera and the whole cloth
const CLOTH = ["#BCD2DF", "#C9D8D9", "#F2E4BF", "#EDD3C6", "#D3DDC8", "#BCD2DF", "#F2E4BF", "#EDD3C6", "#EBDDC5", "#EBDDC5", "#BCD2DF", "#F0E3CB"];
const camera = (t: number, T: T) => {
  const to = (a: number, d: number) => smooth((t - a) / d);
  const y = to(T.go, T.land - T.go) + to(T.theme.start - 0.2, 0.75) + to(T.fork.start - 0.2, 0.75) + to(T.it - 0.6, 0.65) + to(T.fog.start - 0.25, 0.75) + to(T.change.start - 0.25, 0.75) + to(T.health.start - 0.25, 0.75) + to(T.you.start - 0.25, 0.75) + to(T.choose.start - 0.25, 0.75) + to(T.whole - 0.55, 0.75) + to(T.take.start - 0.35, 0.7);
  const z = to(T.need - 0.2, 1.0) * (1 - to(T.it - 0.7, 0.6));
  return { y, s: 1 + 0.34 * z, cx: lerp(540, 400, z), cy: lerp(960, 985, z) };
};
const Strip: React.FC<{ text: string; on: number; y?: number; size?: number }> = ({ text, on, y = 226, size = 92 }) => {
  if (on <= 0.02 || COVER.on) return null;
  const L = text.split("|"), fs = (s: string) => Math.min(size, 1330 / s.length);
  return <g opacity={clamp01(on * 2)}>{L.map((l, i) => { const f = fs(l), last = i === L.length - 1; return <g key={i} transform={`translate(540,${y + i * (size * 1.5)}) rotate(${i % 2 ? 1.1 : -1.3}) scale(${Math.min(1.04, on)})`}><Felt d={box(Math.min(1000, l.length * f * 0.66 + 80), f * 1.42, 12)} c={last ? RED : LINEN} small /><Stitch d={box(Math.min(984, l.length * f * 0.66 + 64), f * 1.42 - 18, 9)} c={last ? "#F6B7A8" : "#C9A878"} w={3.6} dash="12 9" /><Txt size={f} c={last ? "#FFF8EC" : INK}>{l}</Txt></g>; })}</g>;
};

// the way from the first patch to the second: one line of the list goes ahead as a strip of cloth and stays there as the heading, the hero hops after it (world coordinates)
const Bridge: React.FC<Sc> = ({ t, T, f }) => {
  if (t < T.go - 0.12 || t > T.theme.start + 0.6) return null;
  const m = smooth((t - T.go) / (T.land - T.go)), g = smooth((t - T.go + 0.12) / 0.35), fall = Math.max(0, t - T.snap - 0.3), x = lerp(PICK[0] - 8, 540, m), y = lerp(PICK[1] + LINE_Y * 0.95, 296 - H, m) + 1500 * fall * fall;
  return <>
    <g transform={`translate(${x},${y - 40 * Math.sin(Math.PI * m)}) rotate(${-3 * Math.sin(Math.PI * m) + wob(f, 1, 0.5) + 70 * fall}) scale(${lerp(0.58, 1, g)})`}><Label text="Շաբաթը մի գիրք" w={800} h={138} size={74} /></g>
    {t >= T.go && t < T.land ? <Man x={lerp(872, 290, m)} y={lerp(1244, 1210 - H, m) - 150 * Math.sin(Math.PI * m)} s={lerp(1.06, 1.25, m)} pose={{ l: [-80, -330], r: [80, -330], scarf: RED, smile: 1, eyes: [0, -9], lean: -10 * Math.sin(Math.PI * m), head: -4 }} /> : null}
  </>;
};
const CLOSE = "Ձիգ թելը կտրվում է,|ազատը քեզ հետ գալիս է|ամբողջ տարին";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const real = useT(), T = useMemo(() => times(S), [S]), keys = useMemo(() => sewKeys(T), [T]), over = T.end + 0.6 + 1.4, again = real >= over;
  const t0 = again ? Math.min(0.3, real - over) : real, f = Math.floor(t0 * 12 + 1e-6), t = f / 12, c = camera(t, T), red = t >= T.theme.start - 0.25, reach = (at: number) => { const q = keyed(at, keys, (x) => clamp01(x)); return red ? q : Math.min(q, upTo(0, 1000, 760)); }, s = reach(t), i0 = Math.floor(c.y + 1e-6), seen = [i0, i0 + 1].filter((i) => i < 12 && i <= c.y + 1), A: Sc = { t, T, f };
  // the red thread is new with the theme: it stops on the first patch, is not there on the one with the grey thread, and starts again on the third. Pale behind the captions.
  const capY = (y: number) => (y - 960) / c.s + c.cy - c.y * H;
  const top = -c.y * H - 260, bot = -c.y * H + H + 260, a = Math.max(red ? upTo(2, 790, 1910) : 0, WAY.l[WAY.p.findIndex((p) => p[1] < bot)] - 400), tip = pointAt(WAY, s), moving = reach(t + 1 / 12) - s > 4 && t > 0.2 && s > a;
  const lay = (Bs: React.FC<Sc & { s: number }>[]) => seen.map((i) => { const B = Bs[i]; return <g key={i} transform={`translate(0,${-i * H})`}><B {...A} s={s} /></g>; });
  const dip = Math.max(0, 1 - Math.abs(real - over) / 0.14);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920" style={{ display: "block" }}>
        <Defs boil={Math.floor(f / 3) % 4} />
        <g transform={`translate(540,960) scale(${c.s.toFixed(4)}) translate(${-c.cx.toFixed(1)},${(-c.cy + c.y * H).toFixed(1)})`}>
          {seen.map((i) => <g key={i} transform={`translate(0,${-i * H})`}><rect x={-60} y={-2} width={1200} height={H + 4} fill={CLOTH[i]} /><rect x={-60} y={-2} width={1200} height={H + 4} fill="url(#weave)" /></g>)}
          {seen.map((i) => <g key={`s${i}`} transform={`translate(0,${-i * H})`}><path d="M-60 0H1140" stroke="#4A3320" strokeOpacity=".28" strokeWidth={9} /><Stitch d="M-60 -20H1140M-60 20H1140" c="#A5814F" w={5} dash="22 15" /></g>)}
          {lay([Hook, Tight, Theme, Queue, Loop, FogBack, Bus, Health, You, Pick, YearBack, Take])}
          <Bridge {...A} />
          <mask id="capm" maskUnits="userSpaceOnUse" x={-400} y={capY(-300)} width={1900} height={2600}><rect x={-400} y={capY(-300)} width={1900} height={2600} fill="#fff" /><rect x={-400} y={capY(1330)} width={1900} height={capY(1570) - capY(1330)} fill="url(#capg)" /></mask>
          {s > a ? <g mask="url(#capm)"><Yarn d={partD(WAY, a, Math.min(s, WAY.l[WAY.p.findIndex((p) => p[1] < top)] ?? s))} w={24} off={WAY.l[idx(WAY, Math.max(0, a))]} /></g> : null}
          {moving ? <g transform={`translate(${tip.p[0].toFixed(1)},${tip.p[1].toFixed(1)}) rotate(${((tip.a * 180) / Math.PI + 7 * (f % 2)).toFixed(1)}) translate(84,0)`}><Needle /></g> : null}
          {lay([HookFront, () => null, ThemeFront, QueueFront, LoopFront, FogFront, BusFront, HealthFront, () => null, (p) => <><PickFront {...p} /><WideFront {...p} /></>, YearFront, TakeFront])}
        </g>
        <rect width={1080} height={1920} fill="url(#vig)" />
        <Strip text="Ոչինչ չկտրվեց" on={pop(t, T.nothing - 0.05) * (1 - ramp(real, T.it - 0.55, 0.2))} size={88} />
        <Strip text={CLOSE} on={again ? 0 : pop(t, T.take.start + 0.05) * (1 - smooth((t - T.yours + 0.1) / 0.25))} y={236} size={70} />
        {again ? null : <On x={540} y={316} k={pop(t, T.yours + 0.1)} rot={-3 + wob(f, 1, 0.5)}><Label text="" w={880} h={200} size={90} /><Stitch d="M-370 40H90" c={RED} w={7} dash="20 16" /><Txt x={250} y={4} size={92} c={RED}>տարի</Txt><g transform={`translate(${-330 + 200 * (0.5 + 0.5 * Math.sin((t - T.yours) * 2.4))},${22 + (f % 2) * 10}) rotate(-24)`}><Needle /></g></On>}
        {again ? null : <On x={345} y={905} k={pop(t, T.write - 0.05)} rot={-3 + wob(f, 1, 0.5)}><Felt d="M-190,92L-96,92L-214,196Z" c={LINEN} small /><Felt d={box(630, 226, 44)} c={LINEN} small /><Stitch d={box(606, 202, 36)} c="#C9A878" w={4} dash="12 9" /><Txt y={-48} size={72} c={RED}>Գրիր</Txt><Txt y={42} size={40}>մեկնաբանություններում</Txt></On>}
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
    </div>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: 0.1, name: "swish" }, { t: T.big, name: "whoosh" }, { t: T.i1 - 0.1, name: "pop" }, { t: T.i2 - 0.1, name: "pop" }, { t: T.i3 - 0.1, name: "pop" }, { t: T.i4 - 0.1, name: "pop" }, { t: T.sure, name: "thud" }, { t: T.last, name: "swish" }, { t: T.dec, name: "swish" }, { t: T.itsList - 0.05, name: "whoosh" }, { t: T.line, name: "click" }, { t: T.go, name: "swish" }, { t: T.flag - 0.3, name: "thud" }, { t: T.snap + 0.1, name: "pluck" }, { t: T.instead, name: "swish" }, { t: T.name - 0.1, name: "pop" }, { t: T.not, name: "swish" },
    { t: T.phone - 0.1, name: "pop" }, { t: T.book2 - 0.1, name: "pop" }, { t: T.small - 0.05, name: "pluck1" }, { t: T.uncut, name: "click" }, { t: T.loop, name: "whoosh" }, { t: T.months, name: "pluck2" }, { t: T.fogs - 0.6, name: "whoosh" }, { t: T.map - 0.3, name: "pop" }, { t: T.job - 0.1, name: "pop" }, { t: T.audio - 0.1, name: "chime" }, { t: T.failed, name: "click" }, { t: T.fine, name: "ding" },
    { t: T.hName - 0.1, name: "pop" }, { t: T.moves, name: "swish" }, { t: T.stays, name: "ding" }, { t: T.wrote - 0.1, name: "pop" }, { t: T.owe, name: "whoosh" }, { t: T.sleep - 0.05, name: "pluck1" }, { t: T.friends - 0.05, name: "pluck2" }, { t: T.curious - 0.05, name: "pluck3" }, { t: T.wide - 0.2, name: "pop" }, { t: T.winter, name: "chime" }, { t: T.cut + 0.18, name: "pluck" }, { t: T.yours, name: "pop" }, { t: T.write - 0.05, name: "ding" }];
};
export const YEAR_THEME: StudioDef = { id: "YearTheme", short: "year_theme", raw: RAW, Scene, cues, capTop: 1380, ownTitle: ["hook", "again", "tight", "theme", "fork", "miss", "fog", "change", "health", "you", "choose", "takeaway"] };
export { Defs, Felt, Stitch, Patch, Label, Yarn, Button, Needle, Book, Man, Txt, Snow, Fir, Sheet, box, circle, smoothD }; // for YearThemeCovers.tsx
