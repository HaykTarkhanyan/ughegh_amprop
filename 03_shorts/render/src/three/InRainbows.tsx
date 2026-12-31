// in_rainbows: how Radiohead sold an album for whatever people wanted to pay (03_shorts/in_rainbows: PLAN.md, script, FACTS.md).
// No 3D and no cuts: the page is black, the album has ten songs, so ten lines of light draw the whole film. They are sound waves, drops, ten days, a rainbow, ten shelves,
// the grooves of a disc, the sea and at the end the question mark, and they flow from one picture into the next (`plan`, `linesAt`).
// One meaning per colour: only the music has colour. People, things and money are white. The lettering follows the album's own cover and the shop of October 2007:
// heavy capitals, stacked, a colour per line (Montserrat Armenian Black, OFL, public/in_rainbows/).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { cancelRender, continueRender, delayRender, random, staticFile } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp, ramp } from "../theme";
import { clamp01 } from "./kit3";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { stop } from "./parts/film";
import RAW from "../data/in_rainbows.json";

const fontWait = delayRender("Montserrat Armenian");
new FontFace("MontArm", `url(${staticFile("in_rainbows/MontserratArm-Black.otf")}) format("opentype")`, { weight: "900" }).load()
  .then((f) => { document.fonts.add(f); continueRender(fontWait); }).catch((e) => cancelRender(e));
const BIG = "MontArm, NotoArm, sans-serif";

type P2 = [number, number];
const N = 10, M = 132, TAU = Math.PI * 2;
const C = ["#FF2E44", "#FF6B1C", "#FFA41B", "#FFE23A", "#B4E33A", "#3DD15F", "#20D2C6", "#2E9BFF", "#7463FF", "#E24DE0"]; // red outside, as in a rainbow
const W = "#F6F3EC", BLACK = "#000000";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const R = (k: string, a: number, b: number) => a + (b - a) * random(`ir-${k}`);
const pop = (t: number, at: number, d = 0.45) => { const q = clamp01((t - at) / d); return q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.pow(1 - q, 3) * Math.cos(q * 7.5); };
const inout = (t: number, a: number, b: number, d = 0.3) => ramp(t, a, d) * (1 - ramp(t, b - d, d));

const times = (S: Timeline) => ({
  q: S.at("hook", "հարցական"), empty: S.at("hook", "գինը"), c1: S.at("hook", "Սեղմում"), a1: S.at("hook", "որոշիր", 0) - 0.35, c2: S.at("hook", "սեղմում"), a2: S.at("hook", "լուրջ") - 0.3,
  who: S.beat("who").start, band: S.at("who", "Ռադիոհեդ"), album: S.at("who", "Ին"), zero0: S.at("who", "զրո"),
  leak: S.beat("leak").start, contract: S.at("leak", "Ձայնագրող"), over: S.at("leak", "ավարտվել"), earlier: S.at("leak", "Իսկ"), leaks: S.at("leak", "արտահոսել"), band2: S.at("leak", "Որոշեցին"), tap: S.at("leak", "ծորակն"), open: S.at("leak", "կբացեն"),
  idea: S.beat("idea").start, boss: S.at("idea", "մենեջերի"), rest: S.at("idea", "Մյուսները"), mad: S.at("idea", "խելքը"), site: S.at("idea", "Կայքն"), sure: S.at("idea", "վստա"),
  days: S.beat("days").start, post: S.at("days", "տող"), ready: S.at("days", "պատրաստ"), ten: S.at("days", "դուրս"),
  you: S.beat("you").start, youEnd: S.beat("zero").start,
  zero: S.beat("zero").start, none: S.at("zero", "ոչ", 0), half: S.at("zero", "կեսը"), study: S.at("zero", "Մի"), four: S.at("zero", "4"), six: S.at("zero", "6"),
  pir: S.beat("pirates").start, free: S.at("pirates", "ձրի"), count: S.at("pirates", "Բայց"), pirate: S.at("pirates", "տորենտներով"), habit: S.at("pirates", "սովորություն"), form: S.at("pirates", "տվյալներ"),
  tw: S.beat("twist").start, but: S.at("twist", "Բայց"), disc0: S.at("twist", "սկավառակը"), more: S.at("twist", "ավելի"), prev: S.at("twist", "նախորդ"),
  box: S.beat("box").start, noOne: S.at("box", "չկար"), own: S.at("box", "վաճառում"), fan: S.at("box", "Իսկ"), forty: S.at("box", "40"), hundred: S.at("box", "100"),
  dis: S.beat("disc").start, had: S.at("disc", "բայց"), shop: S.at("disc", "սկավառակը"), first: S.at("disc", "գլխավորեց"), uk: S.at("disc", "Բրիտանիայում"), us: S.at("disc", "Ամերիկայում"),
  boat: S.beat("boat").start, ship: S.at("boat", "նավով"), photo: S.at("boat", "լուսանկարն"), usual: S.at("boat", "15"), five: S.at("boat", "5", 0), p64: S.at("boat", "64"), any: S.at("boat", "ինչքան"), p55: S.at("boat", "55"), avg: S.at("boat", "միջինը"),
  self: S.beat("self").start, eye: S.at("self", "աչքում"), stingy: S.at("self", "ժլատ"), one: S.at("self", "մեկն"), other: S.at("self", "մյուսն"),
  lim: S.beat("limit").start, known: S.at("limit", "հայտնի"), next: S.at("limit", "Հաջորդ"),
  clo: S.beat("closing").start, yours: S.at("closing", "քո"), how: S.at("closing", "ինչքա"), end: stop(S),
});
type T = ReturnType<typeof times>;

// ---------------------------------------------------------------- the ten lines
type Shape = (i: number, u: number, t: number) => P2;
type Sty = { a: number; from: number; to: number; w: number };
type Key = { at: number; dur: number; f: Shape; s?: (i: number, t: number) => Partial<Sty>; lag?: number };
const wave = (i: number, u: number, t: number, k = 1) => (Math.sin(u * TAU * (1.6 + 0.21 * i) + t * (2.1 + 0.16 * i) + i * 1.3) * 0.62 + Math.sin(u * TAU * (4.3 + 0.37 * i) - t * (3.0 + 0.1 * i)) * 0.3 + Math.sin(u * TAU * (9.1 + 0.5 * i) + t * 5.2 + i) * 0.12) * k;
const rows = (x0: number, x1: number, y0: number, gap: number): Shape => (i, u) => [lerp(x0, x1, u), y0 + i * gap];
const rrect = (cx: number, cy: number, w: number, h: number, r: number, u: number): P2 => { // u = 0 at the top left corner, clockwise
  const a = w - 2 * r, b = h - 2 * r, q = (Math.PI / 2) * r, L = 2 * (a + b) + 4 * q, x0 = cx - w / 2, y0 = cy - h / 2;
  let s = (((u % 1) + 1) % 1) * L;
  const arc = (x: number, y: number, from: number): P2 => [x + r * Math.cos(from + s / r), y + r * Math.sin(from + s / r)];
  if (s < a) return [x0 + r + s, y0]; s -= a;
  if (s < q) return arc(x0 + w - r, y0 + r, -Math.PI / 2); s -= q;
  if (s < b) return [x0 + w, y0 + r + s]; s -= b;
  if (s < q) return arc(x0 + w - r, y0 + h - r, 0); s -= q;
  if (s < a) return [x0 + w - r - s, y0 + h]; s -= a;
  if (s < q) return arc(x0 + r, y0 + h - r, Math.PI / 2); s -= q;
  if (s < b) return [x0, y0 + h - r - s]; s -= b;
  return arc(x0 + r, y0 + r, Math.PI);
};
const nested = (cx: number, cy: number, w: number, h: number, gap: number, r = 34): Shape => (i, u, t) => { const g = (N - i) * gap + 6 * Math.sin(t * 2.4 - i * 0.55); return rrect(cx, cy, w + 2 * g, h + 2 * g, r + g * 0.6, u); };
// a curve through points, and lines beside it
const along = (pts: P2[], per = 24): P2[] => { const p: P2[] = [], g = (i: number) => pts[Math.min(Math.max(i, 0), pts.length - 1)]; for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let j = 0; j < per; j++) { const s = j / per, f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * s + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * s * s + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * s * s * s); p.push([f(0), f(1)]); } } p.push(pts[pts.length - 1]); return p; };
const beside = (path: P2[], gap: number): Shape => (i, u) => { const k = u * (path.length - 1), j = Math.min(Math.floor(k), path.length - 2), a = path[j], b = path[j + 1], q = path[Math.max(0, j - 2)], e = path[Math.min(path.length - 1, j + 3)], dx = e[0] - q[0], dy = e[1] - q[1], l = Math.hypot(dx, dy) || 1, o = (i - (N - 1) / 2) * gap; return [lerp(a[0], b[0], k - j) + (dy / l) * o, lerp(a[1], b[1], k - j) - (dx / l) * o]; };
const QM = along([[352, 640], [350, 520], [420, 408], [545, 368], [672, 412], [738, 528], [700, 650], [606, 742], [552, 826], [546, 930]]);

const DRIP = [170, 417, 663, 910]; // the four earlier records
const LIS = Array.from({ length: 10 }, (_, i) => 81 + i * 102); // ten listeners, one line each
const GATE = 236; // the open gate in the fence
const RB = { x: 560, y: 1080, r: 252, gap: 33 }; // the rainbow behind the fence

const plan = (T: T): Key[] => {
  const kick = (t: number) => 0.55 + 0.45 * Math.sin(t * 1.7) * 0.4 + (t > T.c1 ? 1.5 * Math.exp(-(t - T.c1) * 2.6) : 0) + (t > T.c2 ? 1.9 * Math.exp(-(t - T.c2) * 2.6) : 0);
  const hook: Shape = (i, u, t) => [lerp(-50, 1130, u), 790 + (i - 4.5) * 58 + wave(i, u, t, 46 * kick(t)) * (0.35 + 0.65 * Math.abs(Math.cos(Math.PI * u)))];
  const drip: Shape = (i, u, t) => { const b = [0, 0, 0, 1, 1, 2, 2, 2, 3, 3][i], k = i - [0, 3, 5, 8][b], n = [3, 2, 3, 2][b], at = T.leaks - 1.1 + 0.32 * b + 0.17 * k, len = 560 * clamp01(t < at ? 0 : 0.12 * smooth((t - at) / 0.5) + 0.88 * Math.pow(clamp01((t - at - 0.35) / 1.5), 1.7)) * (0.72 + 0.28 * R(`len${i}`, 0, 1)); return [DRIP[b] + (k - (n - 1) / 2) * 44 + 5 * Math.sin(u * 7 + i), 612 + u * Math.max(0.5, len)]; };
  const pour: Shape = (i, u, t) => { const fall = clamp01((t - T.open) / 0.55), e = u * fall; return [596 + (i - 4.5) * (8 + 58 * Math.pow(e, 1.6)) + wave(i, e, t * 1.6, 13 * e), 742 + 760 * e]; };
  const dayX = (i: number) => 540 + (i - 4.5) * 90;
  const dayOn = (i: number) => T.ten - 0.1 + i * 0.13;
  const calm: Shape = nested(540, 740, 500, 250, 25);
  const toTen: Shape = (i, u) => [lerp(540 + (i - 4.5) * 15, LIS[i], smooth(u)), lerp(320, 1062, u)];
  // the idea over the manager's head: a tangle, ten loops that never settle
  const tangle: Shape = (i, u, t) => { const a = TAU * u * (1 + (i % 2)) + i * 0.9, q = t * (0.45 + 0.05 * i), r = 96 + 17 * i + 22 * Math.sin(a * 1.6 + q + i); return [330 + r * Math.cos(a + q) * (0.95 + 0.16 * Math.sin(i * 2.1)), 500 + r * 0.86 * Math.sin(a * 1.13 - q * 0.8 + i * 0.6)]; };
  const bow: Shape = (i, u, t) => { const r = RB.r + (9 - i) * RB.gap, a = Math.PI * (1 + u); return [RB.x + r * Math.cos(a), RB.y + r * Math.sin(a) + 2 * Math.sin(t * 2 + i)]; };
  const pile: Shape = (i, u, t) => { const up = smooth((t - T.more + 0.55) / 1.1), x = 600 + i * 31, h = lerp(70 + 16 * Math.sin(i * 1.7), 660, up); return [lerp(x + 60 * Math.sin(u * 3 + i) * (1 - up), x, up), 1110 - u * h]; };
  const across: Shape = (i, u, t) => [lerp(236, 846, u), 760 + (i - 4.5) * 21 + wave(i, u, t, 7)];
  const beams: Shape = (i, u, t) => [540 + (i - 4.5) * lerp(40, 122, u) + 5 * Math.sin(t * 1.6 + i), 845 - 470 * u];
  const discF: Shape = (i, u) => { const r = 118 + (9 - i) * 33, a = -Math.PI / 2 + TAU * u; return [540 + r * Math.cos(a), 760 + r * Math.sin(a)]; };
  const sea: Shape = (i, u, t) => [lerp(-50, 1130, u), 1010 + i * 33 + (15 - i * 0.6) * Math.sin(u * TAU * (2.2 + 0.12 * i) + t * (1.5 - 0.06 * i) + i * 1.1)];
  const mirror: Shape = nested(735, 760, 236, 520, 9, 110);
  const tubes: Shape = (i, u) => [540 + (i - 4.5) * 74, lerp(400, 860, u)];
  const rays = (i: number, t: number) => 0.55 + 0.45 * Math.sin(t * 3.4 + i * 1.9);
  const mark = beside(QM, 13.5);
  return [
    { at: -9, dur: 0.1, f: hook },
    { at: T.who - 0.35, dur: 0.9, lag: 0.03, f: rows(-40, 1120, 372, 84) },
    { at: T.contract - 0.6, dur: 0.7, f: (i, u) => [lerp(-40, 1120, u), 1150 + i * 12], s: () => ({ a: 0.55 }) },
    { at: T.earlier - 0.15, dur: 0.6, f: drip, s: (i, t) => ({ a: ramp(t, T.leaks - 1.1 + 0.05 * i, 0.3), w: 2.2 }) },
    { at: T.band2 - 0.1, dur: 0.55, f: (i, u, t) => (t < T.open ? [596 + (i - 4.5) * 8, 742 + u] : pour(i, u, t)), s: (_, t) => ({ a: t < T.open ? 1 - ramp(t, T.band2, 0.35) : 1, w: 1.5 }) },
    { at: T.idea - 0.25, dur: 0.9, lag: 0.03, f: tangle, s: () => ({ w: 0.95, a: 0.85 }) },
    { at: T.site - 0.3, dur: 0.9, lag: 0.03, f: nested(540, 740, 560, 330, 15) },
    { at: T.days - 0.25, dur: 0.8, lag: 0.03, f: (i, u) => [dayX(i), lerp(1130, 850, u)], s: (i, t) => ({ a: 0.16 + 0.84 * ramp(t, dayOn(i), 0.16), w: 2.4 + 2.6 * Math.exp(-Math.max(0, t - dayOn(i)) * 5) * (t > dayOn(i) ? 1 : 0) }) },
    { at: T.you - 0.2, dur: 0.9, lag: 0.03, f: calm },
    { at: T.zero - 0.2, dur: 0.9, lag: 0.02, f: toTen, s: () => ({ w: 1.25 }) },
    { at: T.pir - 0.25, dur: 1.0, lag: 0.03, f: bow, s: () => ({ w: 3.1 }) },
    { at: T.tw - 0.2, dur: 0.8, lag: 0.02, f: pile, s: () => ({ w: 2.4 }) },
    { at: T.box - 0.2, dur: 0.8, lag: 0.02, f: across },
    { at: T.fan - 0.1, dur: 0.8, lag: 0.02, f: beams, s: (i, t) => ({ a: 0.55 + 0.4 * rays(i, t), w: 2 }) },
    { at: T.hundred - 0.35, dur: 0.6, lag: 0.02, f: rows(150, 930, 455, 70), s: () => ({ w: 1.3 }) },
    { at: T.dis - 0.2, dur: 1.0, lag: 0.04, f: discF, s: () => ({ w: 1.2 }) },
    { at: T.boat - 0.2, dur: 1.0, lag: 0.03, f: sea, s: () => ({ w: 1.5 }) },
    { at: T.self - 0.2, dur: 0.9, lag: 0.02, f: mirror, },
    { at: T.one - 0.3, dur: 0.7, lag: 0.02, f: (i, u, t) => [lerp(-50, 1130, u), 1112 + i * 13 + 3 * Math.sin(u * 9 + t * 2 + i)], s: () => ({ a: 0.8, w: 0.9 }) },
    { at: T.lim - 0.2, dur: 0.9, lag: 0.02, f: tubes, s: (i, t) => ({ w: 4.2, a: lerp(0.35 + 0.65 * rays(i, t), 0.3, ramp(t, T.next - 0.2, 0.4)) }) },
    { at: T.clo - 0.2, dur: 1.1, lag: 0.03, f: mark, s: () => ({ w: 1.7 }) },
    { at: T.end - 0.15, dur: 0.8, lag: 0.02, f: (i, u, t) => hook(i, u, Math.max(0, t - T.end - 0.65)) },
  ];
};
const mixS = (a: Sty, b: Sty, e: number): Sty => ({ a: lerp(a.a, b.a, e), from: lerp(a.from, b.from, e), to: lerp(a.to, b.to, e), w: lerp(a.w, b.w, e) });
const styleOf = (k: Key, i: number, t: number): Sty => ({ a: 1, from: 0, to: 1, w: 1, ...(k.s ? k.s(i, t) : {}) });
const linesAt = (keys: Key[], t: number) => {
  let n = 0; while (n + 1 < keys.length && t >= keys[n + 1].at) n++;
  return Array.from({ length: N }, (_, i) => {
    const k = keys[n], e = n === 0 ? 1 : smooth((t - k.at - i * (k.lag ?? 0)) / k.dur), old = keys[Math.max(0, n - 1)];
    const p: P2[] = [];
    for (let j = 0; j < M; j++) { const u = j / (M - 1), b = k.f(i, u, t); if (e >= 1) p.push(b); else { const a = old.f(i, u, t); p.push([lerp(a[0], b[0], e), lerp(a[1], b[1], e)]); } }
    return { p, s: e >= 1 ? styleOf(k, i, t) : mixS(styleOf(old, i, t), styleOf(k, i, t), e) };
  });
};
const Lines: React.FC<{ keys: Key[]; t: number }> = ({ keys, t }) => {
  const ref = useRef<HTMLCanvasElement>(null), floor = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) throw new Error("in_rainbows: no canvas");
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.fillStyle = BLACK; g.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = "lighter"; g.lineCap = "round"; g.lineJoin = "round";
    linesAt(keys, t).forEach(({ p, s }, i) => {
      const a = Math.floor(s.from * (M - 1)), b = Math.ceil(s.to * (M - 1));
      if (s.a <= 0.01 || b <= a) return;
      const way = new Path2D(); way.moveTo(p[a][0], p[a][1]); for (let j = a + 1; j <= b; j++) way.lineTo(p[j][0], p[j][1]);
      for (const [w, o] of [[74, 0.028], [38, 0.055], [18, 0.12]] as const) { g.strokeStyle = C[i]; g.lineWidth = w + 5 * (s.w - 1); g.globalAlpha = o * s.a; g.stroke(way); }
      g.lineWidth = 5.4 * s.w; g.globalAlpha = s.a; g.stroke(way);
      g.strokeStyle = "#FFFFFF"; g.lineWidth = 1.5 * s.w; g.globalAlpha = 0.42 * s.a; g.stroke(way);
    });
    // the floor under the picture: the same lines upside down, soft and dark, so the page is not empty behind the captions
    const f = floor.current?.getContext("2d");
    if (!f) throw new Error("in_rainbows: no floor canvas");
    f.setTransform(1, 0, 0, 1, 0, 0); f.fillStyle = BLACK; f.fillRect(0, 0, 270, 160); f.setTransform(1, 0, 0, -1, 0, 160); f.drawImage(g.canvas, 0, 640, 1080, 640, 0, 0, 270, 160);
  }, [keys, t]);
  return (
    <>
      <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />
      <canvas ref={floor} width={270} height={160} style={{ position: "absolute", left: 0, top: 1290, width: 1080, height: 640, filter: "blur(17px)", opacity: 0.5, WebkitMaskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0.75) 45%, rgba(0,0,0,0.3) 100%)", maskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0.75) 45%, rgba(0,0,0,0.3) 100%)" }} />
    </>
  );
};

// ---------------------------------------------------------------- white things
type Txt = { x: number; y: number; size: number; c?: string; anchor?: "start" | "middle" | "end"; k?: number; o?: number; rot?: number; font?: string; weight?: number; sp?: number; halo?: number; children: React.ReactNode };
const Tx: React.FC<Txt> = ({ x, y, size, c = W, anchor = "middle", k = 1, o = 1, rot = 0, font = BIG, weight = 900, sp = 0, halo = 0, children }) => k <= 0.01 || o <= 0.01 ? null : (
  <text transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`} textAnchor={anchor} fontFamily={font} fontSize={size} fontWeight={weight} letterSpacing={sp} fill={c} opacity={clamp01(o)} stroke={halo ? BLACK : undefined} strokeWidth={halo || undefined} strokeLinejoin="round" style={halo ? { paintOrder: "stroke" } : undefined}>{children}</text>
);
const G: React.FC<{ x?: number; y?: number; k?: number; o?: number; rot?: number; children: React.ReactNode }> = ({ x = 0, y = 0, k = 1, o = 1, rot = 0, children }) => k <= 0.01 || o <= 0.01 ? null : <g transform={`translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${k.toFixed(4)})`} opacity={clamp01(o)}>{children}</g>;
// a person: feet on (x, y), about 150 high
type Who = { x: number; y: number; k?: number; look?: P2; mouth?: number; brow?: number; phones?: string; o?: number; rot?: number; c?: string; arms?: [number, number]; blink?: boolean; children?: React.ReactNode };
const Man: React.FC<Who> = ({ x, y, k = 1, look = [0, 0], mouth = 0.5, brow = 0, phones, o = 1, rot = 0, c = W, arms, blink, children }) => (
  <G x={x} y={y} k={k} o={o} rot={rot}>
    {arms ? arms.map((a, j) => { const d = j ? 1 : -1; return <path key={j} d={`M${d * 40} -62 Q${d * 74} ${-58 - a * 20} ${d * (76 - Math.abs(a) * 6)} ${-34 - a * 62}`} stroke={c} strokeWidth={19} strokeLinecap="round" fill="none" />; }) : null}
    <path d="M-46 -14 V-96 a46 48 0 0 1 92 0 V-14 a14 14 0 0 1 -14 14 h-19 a9 9 0 0 1 -9 -9 v-3 a4 4 0 0 0 -8 0 v3 a9 9 0 0 1 -9 9 h-19 a14 14 0 0 1 -14 -14 Z" fill={c} />
    {[-16, 16].map((e) => <ellipse key={e} cx={e + look[0] * 7} cy={-100 + look[1] * 6} rx={5.6} ry={blink ? 1.2 : 8} fill={BLACK} />)}
    {brow ? [-1, 1].map((d) => <path key={d} d={`M${d * 27 + look[0] * 7} ${-121 + brow * 4 + look[1] * 6} L${d * 9 + look[0] * 7} ${-121 - brow * -9 + look[1] * 6}`} stroke={BLACK} strokeWidth={4.6} strokeLinecap="round" />) : null}
    <path d={`M${-11 + look[0] * 7} ${-79 + look[1] * 4} q11 ${mouth * 13} 22 0`} stroke={BLACK} strokeWidth={4.4} strokeLinecap="round" fill="none" />
    {phones ? <><path d="M-47 -98 a47 52 0 0 1 94 0" stroke={phones} strokeWidth={9} fill="none" /><rect x={-60} y={-114} width={20} height={38} rx={9} fill={phones} /><rect x={40} y={-114} width={20} height={38} rx={9} fill={phones} /></> : null}
    {children}
  </G>
);
const Coin: React.FC<{ x: number; y: number; r?: number; s?: string; k?: number; o?: number }> = ({ x, y, r = 34, s = "$", k = 1, o = 1 }) => <G x={x} y={y} k={k} o={o}><circle r={r} fill={W} /><circle r={r * 0.8} fill="none" stroke={BLACK} strokeWidth={r * 0.07} /><text y={r * 0.37} textAnchor="middle" fontFamily={BIG} fontSize={r * 1.05} fontWeight={900} fill={BLACK}>{s}</text></G>;
const Cursor: React.FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => <G x={x} y={y} k={1.9 - 0.32 * press}><path d="M0 0 L0 46 L11 36 L19 54 L28 50 L20 33 L35 32 Z" fill={W} stroke={BLACK} strokeWidth={4} strokeLinejoin="round" /></G>;
const Price: React.FC<{ x: number; y: number; w?: number; h?: number; k?: number; o?: number; children?: React.ReactNode }> = ({ x, y, w = 500, h = 250, k = 1, o = 1, children }) => <G x={x} y={y} k={k} o={o}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.14} fill={BLACK} stroke={W} strokeWidth={h * 0.036} /><text x={-w / 2 + h * 0.2} y={h * 0.2} fontFamily={BIG} fontSize={h * 0.56} fontWeight={900} fill={W}>£</text>{children}</G>;
const Note: React.FC<{ x: number; y: number; o: number; size?: number; anchor?: "start" | "middle" | "end"; children: React.ReactNode }> = ({ x, y, o, size = 32, anchor = "middle", children }) => <Tx x={x} y={y} size={size} o={o} font={FONT} weight={700} c="#C9C6CF" anchor={anchor}>{children}</Tx>;
const num = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

// ---------------------------------------------------------------- the pictures
type Sc = { t: number; T: T };
const Title: React.FC<{ o: number }> = ({ o }) => <g opacity={clamp01(o)}><Tx x={540} y={232} size={112} c={C[3]}>ՎՃԱՐԻՐ՝</Tx><Tx x={540} y={352} size={112} c={C[1]}>ԻՆՉՔԱՆ ՈՒԶԵՍ</Tx></g>;
const Hook: React.FC<Sc & { again?: boolean }> = ({ t, T, again }) => {
  const press = Math.max(0, 1 - Math.abs(t - T.c1 - 0.25) / 0.13, 1 - Math.abs(t - T.c2 - 0.25) / 0.13), go = smooth((t - T.c1 + 0.75) / 0.8), s1 = t - T.c1 - 0.25, s2 = t - T.c2 - 0.25;
  const shake = (s1 > 0 ? 13 * Math.exp(-s1 * 6) * Math.sin(s1 * 46) : 0) + (s2 > 0 ? 19 * Math.exp(-s2 * 5) * Math.sin(s2 * 46) : 0), up = smooth((t - T.a2 + 0.1) / 0.35);
  return (
    <>
      <Price x={395} y={740} w={540}>{Math.floor(t * 2.1) % 2 === 0 ? <rect x={-66} y={-72} width={13} height={144} fill={W} /> : null}</Price>
      <G x={826} y={740} rot={shake} k={1 + 0.035 * Math.sin(t * 3.1) - 0.09 * press}><rect x={-125} y={-125} width={250} height={250} rx={42} fill={W} /><text y={84} textAnchor="middle" fontFamily={BIG} fontSize={236} fontWeight={900} fill={BLACK}>?</text></G>
      {again ? null : (
        <>
          <G x={540} y={lerp(1010, 976, up)} k={pop(t, T.a1) * lerp(1, 0.62, up)} o={lerp(1, 0.75, up)}><rect x={-420} y={-74} width={840} height={128} rx={22} fill={BLACK} opacity={0.88} /><Tx x={0} y={-28} size={34} c={C[7]}>IT'S UP TO YOU</Tx><Tx x={0} y={42} size={78} c={C[7]}>ԴՈ՛Ւ ՈՐՈՇԻՐ</Tx></G>
          <G x={540} y={1128} k={pop(t, T.a2)}><rect x={-480} y={-82} width={960} height={142} rx={22} fill={BLACK} opacity={0.88} /><Tx x={0} y={-34} size={34} c={C[5]}>NO REALLY, IT'S UP TO YOU</Tx><Tx x={0} y={40} size={70} c={C[5]}>ՉԷ, ԼՈՒՐՋ, ԴՈ՛Ւ ՈՐՈՇԻՐ</Tx></G>
          <Cursor x={lerp(1010, 868, go)} y={lerp(1330, 800, go) + 6 * Math.sin(t * 2)} press={press} />
        </>
      )}
    </>
  );
};
const Who_: React.FC<Sc> = ({ t, T }) => {
  const z = pop(t, T.zero0 - 0.3), typed = t > T.zero0 + 0.05;
  return (
    <>
      <Tx x={84} y={440} size={92} c={C[2]} anchor="start" halo={26} o={ramp(t, T.who + 0.1, 0.25)}>2007</Tx>
      <Tx x={84} y={606} size={144} c={C[3]} anchor="start" halo={26} o={ramp(t, T.band - 0.05, 0.2)} sp={-2}>RADIOHEAD</Tx>
      <Tx x={84} y={774} size={130} c={C[7]} anchor="start" halo={26} o={ramp(t, T.album - 0.05, 0.2)} sp={-2}>IN RAINBOWS</Tx>
      <Tx x={996} y={440} size={50} c={C[5]} anchor="end" halo={26} o={ramp(t, T.album + 0.5, 0.25)}>10 ԵՐԳ</Tx>
      <Price x={540} y={1010} w={560} h={240} k={z}>{typed ? <text x={70} y={84} textAnchor="middle" fontFamily={BIG} fontSize={220} fontWeight={900} fill={W}>0</text> : <rect x={20} y={-70} width={10} height={140} fill={W} opacity={Math.floor(t * 4) % 2} />}</Price>
    </>
  );
};
const Contract: React.FC<Sc> = ({ t, T }) => {
  const on = pop(t, T.contract - 0.25), rip = smooth((t - T.over) / 0.5), away = smooth((t - T.earlier + 0.25) / 0.4), half = (s: 1 | -1) => (
    <G x={540 + s * (18 + 70 * rip) * (rip > 0 ? 1 : 0)} y={720 + 60 * rip + 900 * away * away} rot={s * 9 * rip}>
      <clipPath id={`rip${s}`}><path d={s < 0 ? "M-400 -400 H-20 L16 -250 L-22 -140 L20 -20 L-14 110 L22 230 L-10 400 H-400 Z" : "M400 -400 H-20 L16 -250 L-22 -140 L20 -20 L-14 110 L22 230 L-10 400 H400 Z"} /></clipPath>
      <g clipPath={`url(#rip${s})`}><rect x={-260} y={-330} width={520} height={660} rx={18} fill={W} /><Tx x={0} y={-236} size={58} c={BLACK}>ՊԱՅՄԱՆԱԳԻՐ</Tx>{[0, 1, 2, 3, 4, 5].map((j) => <rect key={j} x={-196} y={-170 + j * 52} width={[392, 360, 392, 330, 392, 210][j]} height={14} rx={7} fill="#B9B5AE" />)}<path d="M-190 226 c30 -70 44 -50 40 -8 c20 -50 40 -50 44 -6 c14 -30 30 -26 40 0 M60 232 c10 -60 40 -80 46 -30 c16 -20 40 -20 60 10" stroke={BLACK} strokeWidth={7} fill="none" strokeLinecap="round" /><path d="M-200 250 H-20 M40 250 H200" stroke="#8d8a86" strokeWidth={4} /></g>
    </G>
  );
  return <g transform={`translate(540,720) scale(${on}) translate(-540,-720)`}>{half(-1)}{half(1)}</g>;
};
const Leaks: React.FC<Sc> = ({ t, T }) => {
  const o = 1 - ramp(t, T.band2 - 0.05, 0.3);
  return (
    <g opacity={o}>
      {DRIP.map((x, j) => (
        <G key={j} x={x} y={510} k={pop(t, T.earlier + 0.05 + 0.1 * j)} rot={t > T.leaks - 1.1 + 0.32 * j ? 2.5 * Math.sin(t * 24) * Math.exp(-(t - T.leaks + 1.1 - 0.32 * j) * 3) : 0}>
          <rect x={-94} y={-94} width={188} height={188} rx={14} fill={W} /><circle r={70} fill={BLACK} /><circle r={24} fill={W} /><circle r={7} fill={BLACK} />{[38, 48, 58].map((r) => <circle key={r} r={r} fill="none" stroke="#3b3a40" strokeWidth={2.5} />)}
        </G>
      ))}
      <Tx x={540} y={316} size={62} o={ramp(t, T.earlier + 0.3, 0.3)}>ԺԱՄԱՆԱԿԻՑ ՇՈՒՏ</Tx>
      <Note x={910} y={396} o={ramp(t, T.earlier + 0.6, 0.3)} size={27}>Յորքի սոլոն</Note>
    </g>
  );
};
const Tap: React.FC<Sc> = ({ t, T }) => {
  const k = pop(t, T.band2 + 0.05), turn = smooth((t - T.open + 0.15) / 0.5);
  return (
    <G x={596} y={560} k={k}>
      <rect x={-650} y={-52} width={560} height={104} fill={W} /><rect x={-128} y={-78} width={46} height={156} rx={10} fill={W} />
      <path d="M-90 -52 H20 a78 78 0 0 1 78 78 V130 H-58 V72 a20 20 0 0 0 -20 -20 H-90 Z" fill={W} /><rect x={-76} y={122} width={192} height={44} rx={12} fill={W} />
      <rect x={-14} y={-118} width={34} height={74} fill={W} /><g transform={`translate(3,-128) scale(${Math.cos(turn * Math.PI * 2).toFixed(3)},1)`}><rect x={-112} y={-24} width={224} height={44} rx={22} fill={W} /><circle cx={-92} cy={-2} r={30} fill={W} /><circle cx={92} cy={-2} r={30} fill={W} /></g>
    </G>
  );
};
const POST = ["Well, the new album is finished,", "and it's coming out in 10 days;", "We've called it In Rainbows.", "Love from us all.", "Jonny"];
const Days: React.FC<Sc> = ({ t, T }) => {
  const k = pop(t, T.days + 0.25), typed = Math.floor(clamp01((t - T.post) / 2.4) * POST.join("").length), shops = ramp(t, T.ten + 2.1, 0.3), left = 10 - Math.min(10, Math.max(0, Math.floor((t - T.ten + 0.1) / 0.13) + 1));
  let n = typed;
  return (
    <>
      <G x={540} y={430} k={k}>
        <rect x={-440} y={-236} width={880} height={400} rx={26} fill={BLACK} stroke={W} strokeWidth={7} /><path d="M-440 -160 H440" stroke={W} strokeWidth={7} /><circle cx={-398} cy={-198} r={11} fill={W} /><circle cx={-362} cy={-198} r={11} fill={W} /><circle cx={-326} cy={-198} r={11} fill={W} />
        <Tx x={0} y={-186} size={30} font={FONT} weight={700}>radiohead.com</Tx>
        {POST.map((l, j) => { const s = l.slice(0, Math.max(0, n)); n -= l.length; return <Tx key={j} x={-396} y={-98 + j * 57} size={42} anchor="start" font={FONT} weight={700}>{s}</Tx>; })}
      </G>
      <Tx x={540} y={748} size={66} c={left ? W : C[5]} o={inout(t, T.ten - 0.1, T.ten + 60, 0.25)}>{left ? `${left} ՕՐ` : "10 ՀՈԿՏԵՄԲԵՐԻ"}</Tx>
      <Note x={540} y={798} o={shops} size={31}>միայն խմբի կայքում</Note>
    </>
  );
};
const You: React.FC<Sc> = ({ t, T }) => (
  <G x={540} y={740} k={pop(t, T.you - 0.1)}><Price x={0} y={0}>{Math.floor((t - T.you) * 2.1) % 2 === 0 ? <rect x={-60} y={-72} width={13} height={144} fill={W} /> : null}</Price></G>
);
const Idea: React.FC<Sc> = ({ t, T }) => {
  const a = 1 - ramp(t, T.site - 0.4, 0.25), b = ramp(t, T.site - 0.1, 0.25), mad = ramp(t, T.rest, 0.3), nod = 5 * Math.sin(t * 3);
  const ask = (x: number, y: number, at: number, size: number, rot: number, tail: number) => <G x={x} y={y} k={pop(t, at)} rot={rot}><path d={`M${tail * 40 - 22} 40 L${tail * 78} 96 L${tail * 40 + 26} 40 Z`} fill={W} /><rect x={-size * 3.75} y={-size * 1.0} width={size * 7.5} height={size * 1.9} rx={size * 0.6} fill={W} /><Tx x={0} y={size * 0.33} size={size} c={BLACK}>ՎՍՏԱ՞Հ ԵՍ</Tx></G>;
  return (
    <>
      <g opacity={a}>
        <Man x={330} y={1130 + nod * 0.3} k={2.15 * pop(t, T.idea - 0.1)} mouth={1} look={[0.7, -0.3]} arms={[0.9, 0.9]} />
        <Tx x={330} y={1215} size={42} o={ramp(t, T.boss - 0.1, 0.25)}>ՄԵՆԵՋԵՐԸ</Tx>
        {[0, 1, 2, 3, 4].map((n) => <Man key={n} x={[660, 780, 900, 720, 850][n]} y={[950, 930, 950, 1130, 1130][n]} k={[0.95, 0.95, 0.95, 1.15, 1.15][n] * pop(t, T.rest - 0.3 + 0.07 * n)} look={[-0.9, n > 2 ? -0.5 : 0]} mouth={lerp(0, -0.5, mad)} brow={n % 2 ? 1 : -1} />)}
        <G x={806} y={716} k={pop(t, T.mad - 0.1)} rot={3}><path d="M-10 60 L30 118 L52 60 Z" fill={W} /><rect x={-240} y={-84} width={480} height={160} rx={44} fill={W} /><Tx x={0} y={-8} size={50} c={BLACK}>ԽԵԼՔԸ</Tx><Tx x={0} y={48} size={50} c={BLACK}>ԹՌՑՐԵ՞Լ Է</Tx></G>
      </g>
      <g opacity={b}>
        <G x={540} y={740} k={pop(t, T.site - 0.1)}><rect x={-280} y={-165} width={560} height={330} rx={34} fill={BLACK} stroke={W} strokeWidth={9} /><Tx x={0} y={-78} size={44}>IN RAINBOWS</Tx><rect x={-216} y={-34} width={432} height={136} rx={22} fill="none" stroke={W} strokeWidth={7} strokeDasharray="22 15" strokeDashoffset={-t * 40} /><Tx x={-160} y={66} size={90}>£</Tx></G>
        {ask(276, 400, T.sure - 0.85, 48, -5, 1)}{ask(760, 330, T.sure - 0.35, 60, 4, -1)}{ask(560, 1130, T.sure + 0.05, 74, -2, 0)}
      </g>
    </>
  );
};
const Ten: React.FC<Sc> = ({ t, T }) => {
  const PAY = [1, 3, 4, 6, 8], fear = inout(t, T.none - 0.1, T.half - 0.3, 0.25), st = ramp(t, T.study, 0.3);
  return (
    <>
      <Tx x={540} y={268} size={78} k={pop(t, T.none - 0.1)} o={fear}>£0 ?</Tx>
      <Tx x={540} y={262} size={84} k={pop(t, T.half - 0.1)} o={ramp(t, T.half - 0.1, 0.2) * (1 - st)}>ՄՈՏ ԿԵՍԸ</Tx>
      <G o={st}><Tx x={540} y={222} size={64}>10-ԻՑ ՄՈՏ 4-Ը</Tx><Tx x={540} y={290} size={46} o={ramp(t, T.six - 0.1, 0.3)}>ՄԻՋԻՆԸ՝ $6</Tx></G>
      {LIS.map((x, j) => {
        const z = pop(t, T.zero + 0.1 + 0.06 * j), n = PAY.indexOf(j), at = T.half - 0.15 + 0.09 * n, drop = n === 3 ? ramp(t, T.four - 0.1, 0.3) : 0, paid = n >= 0 ? pop(t, at) * (1 - drop) : 0, bob = 4 * Math.sin(t * 5 + j * 1.3);
        return (
          <g key={x}>
            <Man x={x} y={1188 + bob * 0.4} k={0.86 * z} rot={bob * 0.5} phones={C[j]} mouth={fear > 0.4 ? -0.2 : 0.8} look={[0, paid > 0.3 && t < at + 1.1 ? -0.9 : 0]} />
            <G x={x} y={994} k={pop(t, T.zero + 0.35 + 0.06 * j)}><rect x={-43} y={-43} width={86} height={86} rx={18} fill={BLACK} stroke={W} strokeWidth={6} /><Tx x={0} y={22} size={62}>0</Tx></G>
            {paid > 0.02 ? <Coin x={x} y={994 - 22 * Math.sin(Math.PI * clamp01((t - at) / 0.4))} r={48} s="£" k={paid} /> : null}
          </g>
        );
      })}
      <Note x={540} y={870} o={ramp(t, T.six + 0.4, 0.3)} size={32}>խումբը համաձայն չէր այս թվերի հետ</Note>
    </>
  );
};
const Fence: React.FC<Sc> = ({ t, T }) => {
  const up = smooth((t - T.pir + 0.05) / 0.7), y = 1120 + 500 * (1 - up), P = 26, boards = Array.from({ length: P }, (_, j) => 24 + j * 42).filter((x) => x < GATE - 96 || x > GATE + 96), swing = smooth((t - T.free + 0.2) / 0.5);
  const jump = (n: number) => { // everybody at their own moment: up to the fence, over it, gone behind it
    const s = T.count + 0.1 + n * 0.3 + R(`j${n}`, 0, 0.12), q = (t - s) / 1.05, x = 430 + (n * 197) % 590;
    return { q, x: x - 26 * (1 - q), y: q < 0.35 ? lerp(1330, 1190, smooth(q / 0.35)) : lerp(1190, 1060, (q - 0.35) / 0.65) - 235 * Math.sin(Math.PI * clamp01((q - 0.35) / 0.65)), rot: 200 * smooth((q - 0.4) / 0.6), front: q < 0.62 };
  };
  const J = Array.from({ length: 60 }, (_, n) => jump(n)).filter((j) => j.q > 0 && j.q < 1), man = (j: ReturnType<typeof jump>, n: number) => <Man key={`${n}${j.x}`} x={j.x} y={j.y} k={0.62} rot={j.rot * 0.12} mouth={1} arms={[1, 1]} />;
  const walk = Array.from({ length: 24 }, (_, n) => { const q = (t - T.free - 0.1 - n * 0.62) / 1.9; return { q, y: lerp(1330, 1085, q), k: lerp(0.72, 0.5, q) }; }).filter((w) => w.q > 0 && w.q < 1), cnt = smooth((t - T.count - 0.2) / (T.pirate + 0.6 - T.count));
  return (
    <>
      {J.filter((j) => !j.front).map(man)}
      <clipPath id="ground"><rect x={0} y={0} width={1080} height={1262} /></clipPath>
      <g clipPath="url(#ground)"><G y={y - 1120}>
        <rect x={0} y={1010} width={GATE - 96} height={20} fill={W} /><rect x={GATE + 96} y={1010} width={1080} height={20} fill={W} /><rect x={0} y={1150} width={GATE - 96} height={20} fill={W} /><rect x={GATE + 96} y={1150} width={1080} height={20} fill={W} />
        {boards.map((x) => <path key={x} d={`M${x - 15} 1262 V968 L${x} 944 L${x + 15} 968 V1262 Z`} fill={W} stroke={BLACK} strokeWidth={4} />)}
        <rect x={GATE - 108} y={900} width={24} height={330} rx={6} fill={W} /><rect x={GATE + 84} y={900} width={24} height={330} rx={6} fill={W} />
        <g transform={`translate(${GATE - 84},0) skewY(${(-16 * swing).toFixed(2)}) scale(${(1 - 0.78 * swing).toFixed(3)},1)`}>{[0, 1, 2, 3].map((j) => <rect key={j} x={6 + j * 41} y={960} width={32} height={262} rx={5} fill={W} />)}<rect x={0} y={1040} width={168} height={18} fill={W} /></g>
        <G x={GATE} y={862} k={pop(t, T.free - 0.15)}><rect x={-170} y={-62} width={340} height={108} rx={18} fill={BLACK} stroke={W} strokeWidth={8} /><Tx x={0} y={18} size={72} o={1 - ramp(t, T.form - 0.15, 0.2)}>ՁՐԻ</Tx><Tx x={0} y={-14} size={42} o={ramp(t, T.form, 0.2)}>ՆԱԽ՝</Tx><Tx x={0} y={32} size={42} o={ramp(t, T.form, 0.2)}>ԼՐԱՑՐՈՒ</Tx></G>
      </G></g>
      {walk.map((w, n) => <Man key={n} x={GATE + 3} y={w.y + 6 * Math.abs(Math.sin(w.q * 14))} k={w.k} o={1 - ramp(w.q, 0.82, 0.18)} mouth={0.8} />)}
      {J.filter((j) => j.front).map(man)}
      <G x={560} y={246} k={pop(t, T.count + 0.05)}><rect x={-440} y={-104} width={880} height={218} rx={28} fill={BLACK} opacity={0.8} /><Tx x={0} y={0} size={122}>{num(2300000 * cnt)}</Tx><Tx x={0} y={74} size={46} c="#C9C6CF">ՏՈՐԵՆՏՆԵՐՈՎ, 25 ՕՐՈՒՄ</Tx></G>
      <G x={728} y={812} k={0.9 * pop(t, T.habit - 0.1) * (1 - ramp(t, T.form - 0.3, 0.2))} rot={-4}><rect x={-330} y={-66} width={660} height={118} rx={24} fill={W} /><Tx x={0} y={18} size={64} c={BLACK}>ՍՈՎՈՐՈՒԹՅՈ՞ՒՆ</Tx></G>
    </>
  );
};
const Twist: React.FC<Sc> = ({ t, T }) => {
  const g = smooth((t - T.but) / 0.7), a = ramp(t, T.but + 0.2, 0.3);
  return (
    <>
      <path d="M120 1114 H960" stroke={W} strokeWidth={8} strokeLinecap="round" opacity={ramp(t, T.tw, 0.3)} />
      <Man x={350} y={1110} k={1.25 * pop(t, T.tw + 0.1) * (1 - ramp(t, T.but - 0.2, 0.25))} mouth={-0.8} brow={-1} look={[0.9, 0.6]} />
      <rect x={170} y={1110 - 400 * g} width={300} height={400 * g} rx={10} fill="#8B8992" />
      <G o={a}><Tx x={320} y={620} size={40}>ՆԱԽՈՐԴԸ՝</Tx><Tx x={320} y={672} size={40}>ԱՄԲՈՂՋԸ</Tx></G>
      <G o={ramp(t, T.more - 0.1, 0.4)}><Tx x={740} y={306} size={42}>IN RAINBOWS՝</Tx><Tx x={740} y={360} size={42}>ՍԿԱՎԱՌԱԿԻՑ ԱՌԱՋ</Tx></G>
      <defs><linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={BLACK} /><stop offset="0.25" stopColor={BLACK} stopOpacity={0.94} /><stop offset="1" stopColor={BLACK} stopOpacity={0} /></linearGradient></defs>
      <rect x={560} y={400} width={360} height={270} fill="url(#dark)" /><Tx x={740} y={520} size={104} o={ramp(t, T.more + 0.5, 0.4)}>?</Tx>
      <Note x={740} y={1170} o={ramp(t, T.more + 0.7, 0.3)} size={30}>ինչքանով՝ չեն ասել</Note>
    </>
  );
};
const Across: React.FC<Sc> = ({ t, T }) => {
  const gone = smooth((t - T.noOne + 0.25) / 0.5), o = 1 - ramp(t, T.fan - 0.2, 0.3);
  return (
    <g opacity={o}>
      {[0, 1, 2, 3, 4].map((j) => <Man key={j} x={[60, 118, 176, 88, 150][j]} y={[800, 780, 800, 878, 878][j] + 3 * Math.sin(t * 6 + j)} k={0.62 * pop(t, T.box - 0.1 + 0.05 * j)} mouth={0.9} look={[0.8, 0]} />)}
      <Man x={940} y={880} k={1.35 * pop(t, T.box + 0.05)} phones={C[7]} mouth={0.9} look={[-0.8, 0]} />
      <G x={540} y={760 + 340 * gone * gone} rot={12 * gone} k={pop(t, T.box + 0.05)} o={1 - smooth((gone - 0.35) / 0.6)}><rect x={-180} y={-200} width={360} height={400} rx={20} fill={BLACK} stroke={W} strokeWidth={9} strokeDasharray={gone > 0 ? "26 18" : undefined} /><Tx x={0} y={18} size={39}>ԸՆԿԵՐՈՒԹՅՈՒՆ</Tx></G>
    </g>
  );
};
const Box: React.FC<Sc> = ({ t, T }) => {
  const o = 1 - ramp(t, T.hundred - 0.4, 0.25), lid = smooth((t - T.fan - 0.25) / 0.6), rise = (d: number) => smooth((t - T.fan - 0.9 - d) / 0.7);
  const vin = (x: number, y: number, d: number, rot: number) => { const q = rise(d); return <G x={x} y={lerp(960, y, q)} k={0.3 + 0.7 * q} o={q * 3} rot={rot * q}><circle r={122} fill="#0B0B0D" stroke={W} strokeWidth={6} />{[52, 70, 88, 106].map((r) => <circle key={r} r={r} fill="none" stroke="#55535c" strokeWidth={2.5} />)}<circle r={36} fill={W} /><circle r={7} fill={BLACK} /></G>; };
  return (
    <g opacity={o}>
      {vin(300, 660, 0.15, -20)}{vin(520, 590, 0.3, 10)}
      <G x={776} y={lerp(960, 650, rise(0.45))} k={0.3 + 0.7 * rise(0.45)} o={rise(0.45) * 3} rot={9 * rise(0.45)}><rect x={-92} y={-122} width={184} height={244} rx={8} fill={W} /><path d="M-66 -122 V122" stroke={BLACK} strokeWidth={5} />{[0, 1, 2].map((j) => <rect key={j} x={-44} y={-84 + j * 42} width={112} height={26} fill={C[[3, 1, 7][j]]} />)}</G>
      <G x={540} y={1000} k={pop(t, T.fan - 0.05)}>
        <path d={`M-250 -140 L${-250 - 90 * lid} ${-140 - 96 * lid + 60 * (1 - lid)} L${250 + 90 * lid} ${-140 - 96 * lid + 60 * (1 - lid)} L250 -140 Z`} fill="#CFCBC3" opacity={0.9 * (1 - lid) + 0.0} />
        <rect x={-250} y={-140} width={500} height={270} rx={14} fill={W} /><Tx x={0} y={-22} size={64} c={BLACK}>RADIOHEAD</Tx><Tx x={0} y={38} size={48} c={BLACK}>IN RAINBOWS</Tx>
      </G>
      <G x={860} y={1040} k={pop(t, T.forty - 0.1)} rot={7}><rect x={-120} y={-66} width={240} height={132} rx={24} fill={BLACK} stroke={W} strokeWidth={9} /><Tx x={0} y={34} size={92}>£40</Tx></G>
    </g>
  );
};
const Shelves: React.FC<Sc> = ({ t, T }) => {
  const s = T.hundred - 0.1, d = Math.max(1.2, T.dis - T.hundred - 1.0), q = smooth((t - s) / d), n = Math.floor(q * 100 + 0.001);
  return (
    <>
      <Tx x={540} y={282} size={138} k={pop(t, s)}>{num(n * 1000)}</Tx><Note x={540} y={345} o={ramp(t, s + 0.2, 0.3)} size={32}>ամեն քառակուսին՝ 1000 տուփ</Note>
      {Array.from({ length: n }, (_, j) => <rect key={j} x={166 + (j % 10) * 77.6} y={455 + 70 * Math.floor(j / 10) - 51} width={50} height={48} rx={6} fill={W} />)}
    </>
  );
};
const Disc: React.FC<Sc> = ({ t, T }) => {
  const k = smooth((t - T.dis - 0.1) / 0.8), one = (x: number, at: number, name: string) => <G x={x} y={1130} k={pop(t, at)}><rect x={-218} y={-92} width={436} height={176} rx={28} fill={BLACK} stroke={W} strokeWidth={9} /><Tx x={-148} y={44} size={128}>1</Tx><Tx x={-88} y={24} size={name.length > 5 ? 38 : 56} anchor="start">{name}</Tx></G>;
  return (
    <>
      <g opacity={k}><circle cx={540} cy={760} r={92} fill={BLACK} stroke={W} strokeWidth={6} /><circle cx={540} cy={760} r={40} fill={BLACK} stroke={W} strokeWidth={5} /><circle cx={540} cy={760} r={432} fill="none" stroke={W} strokeWidth={6} /></g>
      <Tx x={540} y={262} size={70} o={inout(t, T.dis + 0.2, T.had + 0.1)}>2 ԱՄԻՍ՝ ՁՐԻ</Tx><Tx x={540} y={262} size={62} o={inout(t, T.shop - 0.2, T.first - 0.1)}>31 ԴԵԿՏԵՄԲԵՐԻ</Tx>
      <Tx x={540} y={262} size={64} o={ramp(t, T.first - 0.1, 0.3)}>ՎԱՃԱՌՔԻ ՑՈՒՑԱԿ</Tx>
      {one(272, T.uk - 0.1, "ԲՐԻՏԱՆԻԱ")}{one(808, T.us - 0.1, "ԱՄՆ")}
    </>
  );
};
// the rainbow every disc throws from its underside
const Sheen: React.FC<Sc> = ({ t, T }) => {
  const o = smooth((t - T.dis - 0.5) / 0.9) * (1 - ramp(t, T.boat - 0.25, 0.4));
  if (o <= 0.01) return null;
  const a = t * 26, fan = (d: number) => `transparent ${d}deg, #ff2e44 ${d + 12}deg, #ffa41b ${d + 22}deg, #ffe23a ${d + 32}deg, #3dd15f ${d + 44}deg, #2e9bff ${d + 58}deg, #7463ff ${d + 70}deg, transparent ${d + 84}deg`;
  return <div style={{ position: "absolute", left: 540 - 428, top: 760 - 428, width: 856, height: 856, borderRadius: "50%", opacity: 0.62 * o, mixBlendMode: "screen", background: `conic-gradient(from ${a}deg, ${fan(0)}, ${fan(180)}, transparent 360deg)`, WebkitMaskImage: "radial-gradient(circle, transparent 96px, #000 130px)", maskImage: "radial-gradient(circle, transparent 96px, #000 130px)" }} />;
};
const Boat: React.FC<Sc> = ({ t, T }) => {
  const bob = 9 * Math.sin(t * 1.5), low = smooth((t - T.five + 0.5) / 0.7), x = lerp(-360, 540, smooth((t - T.ship + 1.0) / 1.5)), y = lerp(1000, 1088, low), k = lerp(1.15, 0.62, low);
  const flash = Math.max(0, 1 - Math.abs(t - T.photo + 0.2) / 0.16), grid = (cx: number, at: number, n: number, head: string, cat: number, price: string, pat: number) => {
    const g = pop(t, at - 0.15), q = smooth((t - cat + 0.35) / 0.9), full = Math.floor(n * q + 0.001);
    return (
      <G x={cx} y={0} o={ramp(t, at - 0.2, 0.3)}>
        <Tx x={0} y={330} size={head.length > 9 ? 47 : 64} k={g}>{head}</Tx>
        {Array.from({ length: 100 }, (_, j) => <rect key={j} x={-196 + (j % 10) * 40} y={366 + Math.floor(j / 10) * 34} width={32} height={26} rx={4} fill={j < full ? W : "#26252B"} />)}
        <Tx x={0} y={806} size={104} k={pop(t, cat - 0.1)}>{`${full}%`}</Tx>
        <G k={pop(t, pat)} x={0} y={878}><Coin x={-92} y={-8} r={34} /><Tx x={-42} y={16} size={66} anchor="start">{price}</Tx></G>
      </G>
    );
  };
  return (
    <>
      <G x={x} y={y + bob} rot={2.2 * Math.sin(t * 1.5 + 0.8)} k={k}>
        {[-150, -50, 50].map((d, j) => <Man key={d} x={d} y={-62} k={0.9} mouth={1} look={[0.4, -0.2]} arms={t > T.photo - 1 && t < T.five ? [1, 1] : undefined} blink={j === 1 && flash > 0.4} />)}
        <path d="M-270 -78 H270 L206 44 a26 26 0 0 1 -24 16 H-182 a26 26 0 0 1 -24 -16 Z" fill={W} stroke={BLACK} strokeWidth={6} /><path d="M-240 -36 H240" stroke={BLACK} strokeWidth={6} />
        <path d="M168 -78 V-250" stroke={W} strokeWidth={12} /><path d="M174 -250 L256 -220 L174 -190 Z" fill={W} />
      </G>
      <G x={540} y={600} k={pop(t, T.photo - 0.1) * (1 - ramp(t, T.five - 0.45, 0.25))} rot={-5}><rect x={-190} y={-170} width={380} height={330} rx={12} fill={W} /><G x={196} y={150} rot={12} k={pop(t, T.usual - 0.1)}><rect x={-104} y={-56} width={208} height={112} rx={22} fill={BLACK} stroke={W} strokeWidth={8} /><Tx x={0} y={28} size={78}>$15</Tx></G><rect x={-164} y={-146} width={328} height={226} fill="#1B1A20" />{[-90, 0, 90].map((d) => <Man key={d} x={d} y={76} k={0.88} mouth={1} c="#E9E5DC" />)}</G>
      {grid(290, T.five, 64, "5 ԴՈԼԱՐ", T.p64, "5", T.five + 0.1)}
      {grid(790, T.any, 55, "ԻՆՉՔԱՆ ՈՒԶԵՍ", T.p55, "6,43", T.avg)}
      <rect width={1080} height={1920} fill="#FFFFFF" opacity={0.75 * flash} />
    </>
  );
};
const Self: React.FC<Sc> = ({ t, T }) => {
  const go = smooth((t - T.one + 0.25) / 0.4), sus = ramp(t, T.eye, 0.4), coin = pop(t, T.self + 0.5), left = smooth((t - T.other) / 1.3);
  return (
    <>
      <g opacity={1 - go}>
        <Man x={300} y={1080} k={2.1 * pop(t, T.self - 0.05)} look={[0.9, 0.1]} mouth={lerp(0.4, -0.5, sus)} brow={sus > 0.4 ? -1 : 0} arms={[-0.2, 0.7]} /><Coin x={452} y={938} r={24} s="1" k={coin} />
        <clipPath id="glass"><rect x={617} y={500} width={236} height={520} rx={110} /></clipPath><rect x={617} y={500} width={236} height={520} rx={110} fill="#15141A" />
        <g clipPath="url(#glass)"><Man x={752} y={1040} k={1.75} look={[-0.9, lerp(0.1, 0.7, sus)]} mouth={-0.7 * sus} brow={sus > 0.4 ? 1 : 0} c="#BDB9C6" /><Coin x={640} y={918} r={20} s="1" k={coin} o={0.75} /></g>
        <Tx x={735} y={322} size={70} k={pop(t, T.stingy - 0.1)}>ԺԼԱ՞Տ</Tx>
      </g>
      <g opacity={go}>
        <Man x={290} y={1090} k={1.9} mouth={1} look={[0, 0.2]} arms={[0.8, 0.8]} phones={C[3]} />
        {[0, 1, 2, 3, 4].map((j) => <Coin key={j} x={150 + j * 70} y={690 - 34 * Math.sin((j / 4) * Math.PI)} r={36} k={pop(t, T.one + 0.1 + 0.1 * j)} />)}
        <Tx x={290} y={560} size={52} k={pop(t, T.one + 0.1)}>ՇԱՏ Է ՏԱԼԻՍ</Tx>
        <G k={pop(t, T.other - 0.1)} x={775} y={560}><Tx x={0} y={0} size={52}>ՉԻ ԳՆՈՒՄ</Tx></G>
        <Man x={lerp(745, 1010, left)} y={1090 - 8 * Math.abs(Math.sin(left * 11))} k={1.9 * lerp(1, 0.86, left)} mouth={-0.2} look={[lerp(0, 0.9, clamp01(left * 4)), 0]} o={pop(t, T.other - 0.2)} />
        <G x={712} y={838} k={pop(t, T.other - 0.05)} o={left}><circle r={52} fill={BLACK} stroke={W} strokeWidth={6} /><circle r={18} fill={W} /></G>
      </g>
    </>
  );
};
const Stage: React.FC<Sc> = ({ t, T }) => {
  const o = 1 - ramp(t, T.next - 0.15, 0.3), up = ramp(t, T.known - 0.1, 0.35), next = ramp(t, T.next, 0.3);
  return (
    <>
      <g opacity={o}>
        <rect x={150} y={930} width={780} height={34} rx={8} fill={W} /><path d="M190 964 L170 1010 H910 L890 964 Z" fill="#77747F" />
        {[0, 1, 2, 3, 4].map((j) => <Man key={j} x={260 + j * 140} y={932 - 7 * Math.abs(Math.sin(t * 5 + j))} k={0.95 * pop(t, T.lim + 0.1 + 0.07 * j)} mouth={1} arms={j === 2 ? [1, 1] : [0.2, 0.2]} />)}
        {Array.from({ length: 22 }, (_, j) => { const x = 14 + (j % 11) * 105 + (j > 10 ? 52 : 0), y = j > 10 ? 1300 : 1210; return <G key={j} x={x} y={y - 14 * up * Math.abs(Math.sin(t * 7 + j * 1.7))}><Man x={0} y={0} k={0.78} c={j > 10 ? "#8f8c97" : "#B7B4BE"} look={[0, -0.9]} arms={up > 0.3 ? [1, 1] : undefined} mouth={1} /></G>; })}
      </g>
      <g opacity={next}>
        {([[300, "2011"], [780, "2016"]] as const).map(([x, y], j) => <G key={y} x={x} y={760} k={pop(t, T.next + 0.15 + 0.3 * j)}><rect x={-190} y={-190} width={380} height={380} rx={22} fill={BLACK} stroke={W} strokeWidth={8} /><circle r={150} fill="#0B0B0D" stroke={W} strokeWidth={5} /><circle r={46} fill={W} /><circle r={9} fill={BLACK} /><Tx x={0} y={-230} size={72}>{y}</Tx><G x={120} y={170} rot={8}><rect x={-112} y={-58} width={224} height={116} rx={20} fill={W} /><Tx x={0} y={24} size={66} c={BLACK}>ԳԻՆ</Tx></G></G>)}
      </g>
    </>
  );
};
const Closing: React.FC<Sc> = ({ t, T }) => {
  const o = 1 - ramp(t, T.end - 0.1, 0.3), y = pop(t, T.yours - 0.1);
  return (
    <g opacity={o}>
      <G x={546} y={1180} k={1.15 * y}><Man x={0} y={0} k={1} mouth={0.9} look={[0, t > T.how - 0.2 ? 0 : -0.8]} /></G>
      <circle cx={546} cy={1105} r={52 * clamp01(1 - y)} fill={W} opacity={ramp(t, T.clo + 0.7, 0.3) * (1 - clamp01(y * 2))} />
      <Tx x={540} y={190} size={86} c={C[3]} o={ramp(t, T.clo + 0.2, 0.3)}>ՀԱՐՑԱԿԱՆԸ</Tx>
      <Tx x={540} y={288} size={86} c={C[1]} o={ramp(t, T.yours - 0.05, 0.25)}>ՔՈ ՄԱՍԻ՞Ն ԷՐ</Tx>
    </g>
  );
};

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = useMemo(() => times(S), [S]), keys = useMemo(() => plan(T), [T]), A = { t, T };
  const on = (a: number, b: number, d = 0.28) => inout(t, a - 0.1, b, d), again = t > T.end - 0.1;
  const part = (a: number, b: number, El: React.FC<Sc>, d?: number) => (t > a - 0.15 && t < b + 0.05 ? <g opacity={on(a, b, d)}><El {...A} /></g> : null);
  return (
    <div style={{ position: "absolute", inset: 0, background: BLACK }}>
      <Lines keys={keys} t={t} />
      <Sheen {...A} />
      <svg xmlns="http://www.w3.org/2000/svg" width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, display: "block" }}>
        {t < T.who ? <g opacity={1 - ramp(t, T.who - 0.35, 0.3)}><Hook {...A} /></g> : null}
        <Title o={again ? ramp(t, T.end + 0.35, 0.4) : 1 - ramp(t, T.who - 0.35, 0.3)} />
        {part(T.who, T.contract - 0.3, Who_)}
        {part(T.contract - 0.3, T.earlier + 0.3, Contract, 0.12)}
        {part(T.earlier, T.band2 + 0.35, Leaks, 0.12)}
        {part(T.band2, T.idea, Tap)}
        {part(T.idea, T.days, Idea)}
        {part(T.days, T.you, Days)}
        {part(T.you, T.zero, You)}
        {part(T.zero, T.pir, Ten)}
        {part(T.pir, T.tw, Fence)}
        {part(T.tw, T.box, Twist)}
        {part(T.box, T.fan + 0.2, Across, 0.15)}
        {part(T.fan, T.hundred, Box, 0.15)}
        {part(T.hundred - 0.2, T.dis, Shelves)}
        {part(T.dis, T.boat, Disc)}
        {part(T.boat, T.self, Boat)}
        {part(T.self, T.lim, Self)}
        {part(T.lim, T.clo, Stage)}
        {part(T.clo, T.end + 0.4, Closing)}
        {again ? <g opacity={ramp(t, T.end + 0.3, 0.4)}><Hook t={Math.max(0, t - T.end - 0.65)} T={T} again /></g> : null}
      </svg>
    </div>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.c1 + 0.2, name: "click" }, { t: T.a1, name: "pluck1" }, { t: T.c2 + 0.2, name: "click" }, { t: T.a2, name: "pluck3" }, { t: T.over, name: "swish" }, { t: T.open, name: "whoosh" }, { t: T.ten - 0.1, name: "ten" },
    { t: T.mad - 0.1, name: "pop" }, { t: T.sure - 0.55, name: "pop" }, { t: T.sure - 0.1, name: "pop" }, { t: T.half - 0.15, name: "pluck2" }, { t: T.four - 0.1, name: "tick" }, { t: T.count, name: "swish" }, { t: T.more - 0.3, name: "whoosh" }, { t: T.noOne, name: "thud" }, { t: T.forty - 0.1, name: "pop" },
    { t: T.uk - 0.1, name: "ding" }, { t: T.us - 0.1, name: "chime" }, { t: T.photo - 0.2, name: "click" }, { t: T.clo - 0.15, name: "strum" }, { t: T.yours - 0.1, name: "pluck4" },
  ];
};
export const IN_RAINBOWS: StudioDef = { id: "InRainbows", short: "in_rainbows", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
export { Lines, Man, Tx, beside, along, C, W, BLACK, RB }; // for InRainbowsCovers.tsx
export type { Key, P2 };
