// Everything drawn in icing on red gingerbread, after the Croatian licitar hearts (first used in storks). 2D, plain SVG, no filters: cheap to render, the same on every chip.
// A line (`Ice`) is a shadow, the icing and a shine on its upper left; `k` pipes it from 0 to 1. A surface (`Flood`) is thin icing that ran out inside a rim.
// Birds and people are rigs with few numbers: `Stork` (stands, looks up, clatters with the head thrown back, flies), `Man` (arms reach for a point, the face looks where you say).
import React from "react";
import { random } from "remotion";
import { clamp01 } from "../kit3";
import { lerp } from "../../theme";

export type P2 = [number, number];
export const INK = "#2A1517", CREAM = "#FFF7EA", SNOW = "#FFFFFF", SUN = "#FFD23F", LEAF = "#5DB04A", PINK = "#FF7FA8", SKY = "#6CC4E8", BEAK = "#FF8A2B", BROWN = "#8A4B22", STRAW = "#C98A3C", SKIN = "#FFD3A8", SHIRT = "#3F74C9", JEANS = "#2B4373";
const SH = "rgba(48,0,6,0.46)";
export const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
export const go = (t: number, a: number, d: number) => smooth((t - a) / d);
export const pop = (t: number, at: number, d = 0.5) => { const q = clamp01((t - at) / d); return q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.pow(1 - q, 3) * Math.cos(q * 7.5); };
export const mix = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
export const R = (k: string, a: number, b: number) => a + (b - a) * random(`ice-${k}`);
const f1 = (n: number) => n.toFixed(1);
/** a soft line through points */
export const thru = (p: P2[], closed = false): string => {
  const n = p.length, g = (i: number) => (closed ? p[((i % n) + n) % n] : p[Math.min(Math.max(i, 0), n - 1)]);
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`; }
  return d + (closed ? "Z" : "");
};
export const poly = (p: P2[], closed = true) => `M${p.map((q) => `${f1(q[0])} ${f1(q[1])}`).join("L")}${closed ? "Z" : ""}`;

/** a piped line */
export const Ice: React.FC<{ d: string; w?: number; c?: string; k?: number; a?: number; flat?: boolean }> = ({ d, w = 12, c = CREAM, k = 1, a = 1, flat }) => {
  if (k <= 0.004 || a <= 0.004) return null;
  const q = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, ...(k < 1 ? { pathLength: 1, strokeDasharray: `${k.toFixed(4)} 2` } : {}) };
  return <g opacity={a}>{flat ? null : <path d={d} {...q} stroke={SH} strokeWidth={w * 1.08} transform={`translate(${f1(w * 0.1)} ${f1(w * 0.38)})`} />}<path d={d} {...q} stroke={c} strokeWidth={w} /><path d={d} {...q} stroke="#FFFFFF" strokeOpacity={c === CREAM || c === SNOW ? 0.95 : 0.42} strokeWidth={w * 0.26} transform={`translate(${f1(-w * 0.14)} ${f1(-w * 0.2)})`} /></g>;
};
/** a surface of thin icing with a thicker rim */
export const Flood: React.FC<{ d: string; c: string; rim?: string; w?: number; a?: number; flat?: boolean }> = ({ d, c, rim, w = 7, a = 1, flat }) => a <= 0.004 ? null : (
  <g opacity={a}>{flat ? null : <path d={d} fill={SH} stroke={SH} strokeWidth={w} strokeLinejoin="round" transform="translate(2 8)" />}<path d={d} fill={c} stroke={rim ?? c} strokeWidth={w} strokeLinejoin="round" /><path d={d} fill="none" stroke="#FFFFFF" strokeOpacity={0.28} strokeWidth={w * 0.34} strokeLinejoin="round" transform={`translate(${f1(-w * 0.18)} ${f1(-w * 0.26)})`} /></g>
);
export const Bead: React.FC<{ x: number; y: number; r: number; c?: string; k?: number }> = ({ x, y, r, c = CREAM, k = 1 }) => k <= 0.01 ? null : (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${k.toFixed(3)})`}><circle cx={r * 0.1} cy={r * 0.34} r={r * 1.05} fill={SH} /><circle r={r} fill={c} /><circle cx={-r * 0.3} cy={-r * 0.36} r={r * 0.3} fill="#FFFFFF" opacity={0.85} /></g>
);
/** the zigzag of a licitar's edge along a straight line */
export const zig = (a: P2, b: P2, step = 26, amp = 15): string => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / step)), u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return thru(Array.from({ length: n + 1 }, (_, i): P2 => { const s = (i / n) * L, o = (i % 2 ? 1 : -1) * amp; return [a[0] + u[0] * s - u[1] * o, a[1] + u[1] * s + u[0] * o]; })); };
/** the same around any closed line given as points */
export const zigRound = (p: P2[], step = 26, amp = 14): string => {
  const q: P2[] = [...p, p[0]], L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const all = L[L.length - 1], n = Math.round(all / step / 2) * 2, out: P2[] = [];
  for (let k = 0, j = 1; k < n; k++) { const s = (k / n) * all; while (L[j] < s) j++; const u = (s - L[j - 1]) / (L[j] - L[j - 1] || 1), a = q[j - 1], b = q[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = k % 2 ? amp : -amp; out.push([lerp(a[0], b[0], u) - ((b[1] - a[1]) / l) * o, lerp(a[1], b[1], u) + ((b[0] - a[0]) / l) * o]); }
  return thru(out, true);
};
export const heart = (cx: number, cy: number, s: number, n = 90): P2[] => Array.from({ length: n }, (_, i): P2 => { const a = (i / n) * Math.PI * 2; return [cx + s * 16 * Math.pow(Math.sin(a), 3), cy - s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; });
export const spiral = (cx: number, cy: number, r: number, turns = 2.4, dir = 1, from = 0): string => thru(Array.from({ length: 40 }, (_, i): P2 => { const u = i / 39, a = from + dir * u * turns * Math.PI * 2, q = r * (1 - u * 0.94); return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; }));

export const Flower: React.FC<{ x: number; y: number; r?: number; c?: string; mid?: string; k?: number; n?: number; rot?: number }> = ({ x, y, r = 40, c = PINK, mid = CREAM, k = 1, n = 8, rot = 0 }) => k <= 0.01 ? null : (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${k.toFixed(3)}) rotate(${f1(rot + (1 - k) * 50)})`}><circle cy={r * 0.16} r={r * 0.94} fill={SH} />{Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${(360 / n) * i})`}><ellipse cx={r * 0.6} rx={r * 0.44} ry={r * 0.27} fill={c} /><path d={`M${r * 0.34} ${-r * 0.06}H${r * 0.86}`} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={r * 0.07} strokeLinecap="round" /></g>)}<Bead x={0} y={0} r={r * 0.27} c={mid} /></g>
);
export const Leaf: React.FC<{ x: number; y: number; l?: number; rot?: number; k?: number; c?: string }> = ({ x, y, l = 60, rot = 0, k = 1, c = LEAF }) => k <= 0.01 ? null : (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${k.toFixed(3)})`}><Flood d={`M0 0C${l * 0.3} ${-l * 0.34} ${l * 0.8} ${-l * 0.26} ${l} 0C${l * 0.8} ${l * 0.26} ${l * 0.3} ${l * 0.34} 0 0Z`} c={c} w={3} /><path d={`M${l * 0.12} 0H${l * 0.84}`} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" /></g>
);
/** a grass line with flowers, piped from the left */
export const Meadow: React.FC<{ y: number; k: number; id: string; x0?: number; x1?: number; n?: number; c?: string; flowers?: boolean }> = ({ y, k, id, x0 = -20, x1 = 1100, n = 26, c = LEAF, flowers = true }) => (
  <g><Ice d={thru(Array.from({ length: n * 2 + 1 }, (_, i): P2 => [lerp(x0, x1, i / (n * 2)), y - (i % 2 ? 34 + R(`${id}g${i}`, -12, 18) : 0)]))} w={11} c={c} k={k} />
    {flowers ? Array.from({ length: 7 }, (_, i) => { const u = (i + 0.5) / 7; return <Flower key={i} x={lerp(x0 + 40, x1 - 40, u) + R(`${id}x${i}`, -36, 36)} y={y + R(`${id}y${i}`, 34, 82)} r={R(`${id}r${i}`, 20, 31)} c={[PINK, SUN, SNOW, SKY][Math.floor(R(`${id}c${i}`, 0, 3.99))]} mid={i % 2 ? CREAM : SUN} k={smooth((k - u * 0.85) * 6)} rot={i * 23} />; }) : null}</g>
);

// ---------------------------------------------------------------- the nest: twigs of chocolate and straw, a back and a front so that somebody can stand inside
const twigs = (id: string, n: number, w: number, h: number) => Array.from({ length: n }, (_, i) => { const u = R(`${id}u${i}`, -1, 1), v = R(`${id}v${i}`, 0, 1), x = u * w * (0.5 - 0.13 * v), y = -h * 0.5 + v * h, l = R(`${id}l${i}`, 60, 150), a = R(`${id}a${i}`, -0.34, 0.34); return { d: thru([[x - l / 2 * Math.cos(a), y - l / 2 * Math.sin(a)], [x, y + R(`${id}b${i}`, -12, 12)], [x + l / 2 * Math.cos(a), y + l / 2 * Math.sin(a)]]), c: [BROWN, STRAW, "#6E3917", "#B0702D"][i % 4], w: R(`${id}w${i}`, 7, 12) }; });
const BACK = twigs("nb", 20, 420, 70), FRONT = twigs("nf", 46, 440, 96);
export const Nest: React.FC<{ x: number; y: number; s?: number; k?: number; children?: React.ReactNode }> = ({ x, y, s = 1, k = 1, children }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s})`}>{BACK.map((b, i) => <Ice key={i} d={b.d} w={b.w} c={b.c} k={smooth(k * 3 - i / BACK.length)} flat={i % 2 > 0} />)}<g transform="translate(0 6)">{children}</g><g transform="translate(0 44)">{FRONT.map((b, i) => <Ice key={i} d={b.d} w={b.w} c={b.c} k={smooth(k * 3 - 0.6 - i / FRONT.length)} flat={i % 3 > 0} />)}</g></g>
);
/** the house of Brodski Varos: white wall, tiles of icing, the nest on the ridge (origin: middle of the ridge) */
export const House: React.FC<{ x: number; y: number; w?: number; h?: number; wall?: number; k?: number; c?: string }> = ({ x, y, w = 760, h = 250, wall = 260, k = 1, c = "#D9502E" }) => {
  const a = w / 2, b = a + 70, rows = 5;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <Flood d={poly([[-a + 20, h - 10], [a - 20, h - 10], [a - 20, h + wall], [-a + 20, h + wall]])} c="#FFF1DC" a={smooth(k * 3)} />
      <Flood d={poly([[-a * 0.86, 0], [a * 0.86, 0], [b, h], [-b, h]])} c={c} rim="#F3774A" a={smooth(k * 3 - 0.4)} />
      {Array.from({ length: rows }, (_, r) => { const u = (r + 1) / rows, hw = lerp(a * 0.86, b, u) - 6, y0 = h * u - 8, n = 11 + r; return <Ice key={r} d={Array.from({ length: n }, (_, i) => { const p = lerp(-hw, hw, i / n), q = lerp(-hw, hw, (i + 1) / n); return `${i ? "" : `M${f1(p)} ${f1(y0 - 22)}`}Q${f1((p + q) / 2)} ${f1(y0 + 16)} ${f1(q)} ${f1(y0 - 22)}`; }).join("")} w={7} k={smooth(k * 4 - 1 - r * 0.35)} c={r % 2 ? "#FFE3C4" : CREAM} flat />; })}
      <Ice d={`M${-a * 0.86} 0H${a * 0.86}`} w={15} k={smooth(k * 3 - 0.5)} />
      <Ice d={zig([-b, h + 6], [b, h + 6], 30, 12)} w={9} k={smooth(k * 3 - 1)} />
    </g>
  );
};
export const Bucket: React.FC<{ x: number; y: number; s?: number; fish?: number; swing?: number }> = ({ x, y, s = 1, fish = 3, swing = 0 }) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${s}) rotate(${f1(swing)})`}>
    <Ice d="M-46 -84C-40 -150 40 -150 46 -84" w={7} c="#C9D6DE" />
    {([[-24, -18, SKY], [20, 14, "#A9DDF0"], [0, -4, "#86CFEA"]] as const).slice(0, fish).map(([fx, a, c], i) => <g key={i} transform={`translate(${fx} -80) rotate(${a})`}><Flood d="M0 30C-22 0 -18 -34 0 -48C18 -34 22 0 0 30Z" c={c} w={5} /><Flood d="M0 -44L-20 -76L0 -66L20 -76Z" c={c} w={5} /></g>)}
    <Flood d="M-52 -84L52 -84L38 0L-38 0Z" c="#9FB4C2" rim="#C9D6DE" /><Ice d="M-50 -62L50 -62" w={5} c="#DDE7EC" flat />
  </g>
);

// ---------------------------------------------------------------- the stork. Standing: origin between the feet, looks to the left; `dir` -1 turns it round
export type Head = { h: P2; c1: P2; c2: P2; b: number }; // head, the two bends of the neck, the way of the beak in degrees (180 = ahead, 270 = up)
export const HEADS = {
  rest: { h: [-112, -500], c1: [-112, -388], c2: [-84, -452], b: 170 }, up: { h: [-96, -512], c1: [-108, -396], c2: [-88, -462], b: 222 }, back: { h: [8, -462], c1: [-142, -420], c2: [-84, -530], b: 306 },
  down: { h: [-168, -404], c1: [-120, -366], c2: [-168, -434], b: 128 }, sad: { h: [-118, -420], c1: [-116, -374], c2: [-98, -428], b: 142 }, eat: { h: [-176, -176], c1: [-150, -330], c2: [-170, -250], b: 118 },
} satisfies Record<string, Head>;
export const headMix = (a: Head, b: Head, k: number): Head => ({ h: mix(a.h, b.h, k), c1: mix(a.c1, b.c1, k), c2: mix(a.c2, b.c2, k), b: lerp(a.b, b.b, k) });
/** clatter: the head goes back and comes forward again while the beak rattles */
export const clatter = (t: number, at: number, dur = 1.5): { head: Head; open: number } | null => { const q = (t - at) / dur; if (q <= 0 || q >= 1) return null; const k = Math.sin(Math.PI * clamp01(q * 1.05)); return { head: headMix(HEADS.rest, HEADS.back, smooth(k * 1.25)), open: q > 0.1 && q < 0.92 ? 9 + 9 * Math.sin(t * 75) : 2 }; };
const Beak: React.FC<{ p: P2; b: number; open?: number; l?: number; eye?: number }> = ({ p, b, open = 0, l = 122, eye = 1 }) => (
  <g transform={`translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(b)})`}>
    <g transform={`rotate(${f1(open)})`}><Flood d={`M8 2L${l - 6} 4L8 15Z`} c="#F26A1B" w={5} /></g><g transform={`rotate(${f1(-open)})`}><Flood d={`M8 -14L${l} 0L8 4Z`} c={BEAK} w={5} /></g>
    <circle r={29} fill={CREAM} /><circle cx={-4} cy={b > 90 && b < 270 ? 9 : -9} r={9} fill="#FFFFFF" opacity={0.9} />
    {eye > 0.3 ? <><ellipse cx={8} cy={b > 90 && b < 270 ? 7 : -7} rx={11} ry={7} fill={INK} /><circle cx={9} cy={b > 90 && b < 270 ? 8.5 : -8.5} r={2.6} fill="#FFFFFF" /></> : <path d="M0 6Q8 11 16 6" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
  </g>
);
export const Stork: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; head?: Head; open?: number; hurt?: number; ring?: boolean; walk?: number; sit?: number; droop?: number; eye?: number; lift?: number }> = ({ x, y, s = 1, dir = 1, head = HEADS.rest, open = 0, hurt = 0, ring, walk, sit = 0, droop = 0, eye = 1, lift = 0 }) => {
  const g = walk === undefined ? 0 : 1, a1 = g * 26 * Math.sin((walk ?? 0) * Math.PI), a2 = -a1, bob = g * 7 * Math.abs(Math.cos((walk ?? 0) * Math.PI)) + sit * 150, w = hurt * 27 + droop * 15;
  const leg = (hx: number, a: number, band?: boolean) => { const k: P2 = [hx + a * 1.5 + 6, -118], f: P2 = [hx + a * 2.4 - 6, -2 - Math.max(0, a) * 0.5]; return <g><Ice d={thru([[hx, -240 + bob], k, f])} w={12} c={BEAK} /><Ice d={`M${f1(f[0] - 34)} ${f1(f[1] + 4)}L${f1(f[0])} ${f1(f[1])}L${f1(f[0] + 20)} ${f1(f[1] + 5)}`} w={9} c={BEAK} flat />{band ? <Ice d={`M${f1(lerp(hx, k[0], 0.62) - 9)} ${f1(lerp(-240, k[1], 0.62))}h19`} w={11} c={SUN} flat /> : null}</g>; };
  return (
    <g transform={`translate(${f1(x)} ${f1(y - lift)}) scale(${(s * dir).toFixed(4)} ${s.toFixed(4)})`}>
      {sit < 0.6 ? <>{leg(44, a2)}{leg(16, a1, ring)}</> : null}
      <g transform={`translate(0 ${f1(bob)})`}>
        <Flood d="M60 -262C120 -270 190 -262 228 -228C180 -222 110 -226 60 -240Z" c={SNOW} w={6} />
        <Ice d={`M-50 -334C${f1(head.c1[0])} ${f1(head.c1[1])} ${f1(head.c2[0])} ${f1(head.c2[1])} ${f1(head.h[0])} ${f1(head.h[1])}`} w={40} c={CREAM} />
        <Flood d="M-82 -318C-82 -374 -14 -396 50 -378C118 -358 166 -310 186 -262C132 -256 74 -222 10 -226C-48 -230 -82 -268 -82 -318Z" c={CREAM} rim={SNOW} />
        <Ice d="M-66 -300C-70 -262 -40 -240 -10 -238M-48 -306C-50 -276 -26 -258 0 -256" w={6} c="#F1DFC6" flat />
        <g transform={`rotate(${f1(w)} -16 -340)`}>
          <Flood d="M26 -284C76 -272 128 -286 150 -296C188 -276 214 -244 226 -214C176 -226 96 -232 40 -258Z" c={INK} rim="#4A2A2C" w={6} />
          <Ice d="M70 -268C120 -262 168 -250 204 -228M58 -258C100 -250 140 -242 176 -232" w={5} c="#7A5456" flat />
          <Flood d="M-36 -336C8 -374 96 -354 148 -296C100 -278 36 -272 -8 -290C-30 -300 -42 -318 -36 -336Z" c={SNOW} rim={CREAM} w={6} />
          <Ice d="M-8 -312Q12 -292 32 -310Q52 -290 72 -308Q92 -288 112 -302M10 -334Q28 -316 46 -332Q64 -314 84 -328" w={5} c="#F1DFC6" flat />
        </g>
        <Beak p={head.h} b={head.b} open={open} eye={eye} />
      </g>
    </g>
  );
};
/** in the air: origin in the middle of the body, flies to the left; flap -1 (down) to 1 (up) */
export const Flyer: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; flap: number; rot?: number; ring?: boolean; a?: number }> = ({ x, y, s = 1, dir = 1, flap, rot = 0, ring, a = 1 }) => {
  const wing = (o: number, far: boolean) => { const q = flap * (far ? 0.86 : 1), T: P2 = [58 + o, -292 * q - 14], W: P2 = [-26 + o, -158 * q - 10], B: P2 = [104 + o, -150 * q + 4]; return <g><Flood d={`M${f1(W[0] + 8)} ${f1(W[1])}Q${f1(W[0] + 6)} ${f1(lerp(W[1], T[1], 0.66))} ${f1(T[0])} ${f1(T[1])}L${f1(T[0] + 30)} ${f1(T[1] + 46 * q)}L${f1(T[0] + 40)} ${f1(lerp(T[1], B[1], 0.5))}L${f1(B[0] + 14)} ${f1(B[1])}L${f1(74 + o)} 6L${f1(20 + o)} ${f1(-20 * q)}Z`} c={INK} rim="#4A2A2C" w={6} /><Flood d={`M${-44 + o} -12Q${f1(W[0] - 14)} ${f1(W[1] * 0.5)} ${f1(W[0])} ${f1(W[1])}Q${f1(30 + o)} ${f1(-96 * q)} ${f1(64 + o)} ${f1(-34 * q)}L${f1(54 + o)} 4Z`} c={far ? "#EBDAC2" : SNOW} rim={far ? "#EBDAC2" : CREAM} w={6} /></g>; };
  return a <= 0.01 ? null : (
    <g opacity={a} transform={`translate(${f1(x)} ${f1(y)}) scale(${(s * dir).toFixed(4)} ${s.toFixed(4)}) rotate(${f1(rot)})`}>
      {wing(14, true)}
      <Ice d="M84 8L268 26" w={10} c={BEAK} /><Ice d="M80 0L262 10" w={10} c={BEAK} flat />{ring ? <Ice d="M176 8v18" w={11} c={SUN} flat /> : null}
      <Flood d="M70 -12L150 -2L146 16L70 14Z" c={SNOW} w={6} />
      <Ice d="M-50 -2C-90 6 -130 -12 -176 -14" w={32} c={CREAM} />
      <Flood d="M-76 -2C-64 -36 20 -40 102 -4C60 34 -44 42 -76 -2Z" c={CREAM} rim={SNOW} />
      <Beak p={[-184, -14]} b={178} l={112} />
      {wing(0, false)}
    </g>
  );
};
export const Chick: React.FC<{ x: number; y: number; s?: number; k?: number; open?: number; rot?: number }> = ({ x, y, s = 1, k = 1, open = 0, rot = 0 }) => k <= 0.01 ? null : (
  <g transform={`translate(${f1(x)} ${f1(y)}) scale(${(s * k).toFixed(3)}) rotate(${f1(rot)})`}><Flood d="M-34 0C-44 -52 -24 -84 0 -84C26 -84 44 -50 34 0Z" c="#F4E7D3" rim={SNOW} /><circle cy={-96} r={30} fill={SNOW} /><g transform="translate(0 -100) rotate(-70)"><g transform={`rotate(${f1(open)})`}><Flood d="M12 2L54 3L12 12Z" c={INK} w={4} /></g><g transform={`rotate(${f1(-open)})`}><Flood d="M12 -11L56 0L12 3Z" c={INK} w={4} /></g></g><circle cx={-9} cy={-100} r={5.5} fill={INK} /><circle cx={13} cy={-98} r={5.5} fill={INK} /></g>
);

// ---------------------------------------------------------------- the man: white curls, glasses, the blue checked shirt (from AFP's photographs). Origin between the feet, 640 high
const CURLS: [number, number, number][] = [[-62, -588, 20], [-70, -560, 17], [-54, -618, 23], [-28, -640, 24], [4, -648, 25], [34, -638, 24], [58, -616, 22], [68, -586, 20], [72, -558, 16], [-10, -628, 20], [22, -622, 19]];
const arm = (s: P2, h: P2, side: number): P2 => { const a = 122, b = 118, d = Math.min(Math.hypot(h[0] - s[0], h[1] - s[1]), a + b - 2), u = Math.atan2(h[1] - s[1], h[0] - s[0]), q = Math.acos(Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d || 1)))); return [s[0] + a * Math.cos(u + side * q), s[1] + a * Math.sin(u + side * q)]; };
export const Man: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; l?: P2; r?: P2; look?: P2; back?: boolean; sit?: number; walk?: number; blink?: number; tilt?: number; smile?: number; hold?: React.ReactNode; bendL?: number; bendR?: number; young?: { hair: string; shirt: string; rim: string; line: string } }> = ({ x, y, s = 1, dir = 1, l = [-112, -228], r = [112, -228], look = [0, 0], back, sit = 0, walk, blink = 0, tilt = 0, smile = 1, hold, bendL = 1, bendR = -1, young }) => {
  const cloth = young?.shirt ?? SHIRT, g = walk === undefined ? 0 : 24 * Math.sin(walk * Math.PI), dy = sit * 150, SL: P2 = [-84, -446], SR: P2 = [84, -446], fx = look[0] * 15, fy = look[1] * 17;
  const limb = (S: P2, H: P2, side: number) => { const reach = 236, d = Math.hypot(H[0] - S[0], H[1] - S[1]), Q: P2 = d > reach ? mix(S, H, reach / d) : H; return <g><Ice d={thru([S, arm(S, Q, side), Q])} w={50} c={cloth} /><Bead x={Q[0]} y={Q[1]} r={25} c={SKIN} /></g>; };
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${(s * dir).toFixed(4)} ${s.toFixed(4)})`}>
      {sit > 0.5 ? <><Ice d="M-38 -96L-92 -92L-96 -18" w={56} c={JEANS} /><Ice d="M38 -96L92 -92L96 -18" w={56} c={JEANS} /></> : <><Ice d={thru([[-36, -250], [-40 + g * 0.7, -130], [-42 + g * 1.5, -24]])} w={62} c={JEANS} /><Ice d={thru([[36, -250], [40 - g * 0.7, -130], [42 - g * 1.5, -24]])} w={62} c={JEANS} /></>}
      {sit > 0.5 ? null : <><Flood d={`M${-84 + g * 1.5} 0C${-88 + g * 1.5} -38 ${-14 + g * 1.5} -38 ${-12 + g * 1.5} 0Z`} c="#6E3917" /><Flood d={`M${84 - g * 1.5} 0C${88 - g * 1.5} -38 ${14 - g * 1.5} -38 ${12 - g * 1.5} 0Z`} c="#6E3917" /></>}
      <g transform={`translate(0 ${dy})`}>
        {back ? <>{limb(SL, l, bendL)}{limb(SR, r, bendR)}</> : null}
        <Flood d="M-100 -232L-96 -432C-88 -484 -50 -490 0 -490C50 -490 88 -484 96 -432L100 -232C60 -218 -60 -218 -100 -232Z" c={cloth} rim={young?.rim ?? "#5A8EDC"} w={8} />
        {young ? <Ice d="M-88 -400Q-44 -380 0 -400Q44 -420 88 -400M-90 -350Q-45 -330 0 -350Q45 -370 90 -350M-92 -300Q-46 -280 0 -300Q46 -320 92 -300" w={11} c={young.line} flat /> : <>{[-62, -22, 22, 62].map((q) => <path key={q} d={`M${q} ${-474 + Math.abs(q) * 0.2}V-232`} stroke="#1F4487" strokeWidth={9} strokeOpacity={0.62} />)}{[-440, -396, -352, -308, -264].map((q) => <path key={q} d={`M-94 ${q}H94`} stroke="#DDE9FB" strokeWidth={6} strokeOpacity={0.6} />)}</>}
        <g transform={`rotate(${f1(tilt)} 0 -500)`}>
          <Ice d="M0 -500V-530" w={46} c={SKIN} flat />
          <Flood d="M-64 -566C-66 -618 -36 -636 0 -636C36 -636 66 -618 64 -566C62 -522 34 -494 0 -494C-34 -494 -62 -522 -64 -566Z" c={back ? "#F3E6D4" : SKIN} rim={back ? SNOW : "#FFDDBB"} />
          {back ? null : <g transform={`translate(${f1(fx)} ${f1(fy)})`}>
            {[-26, 26].map((q) => <g key={q}>{young ? null : <rect x={q - 21} y={-588} width={42} height={33} rx={12} fill="#FFFFFF" fillOpacity={0.55} stroke="#3B2A2A" strokeWidth={6} />}{blink > 0.5 ? <path d={`M${q - 9} -571h18`} stroke={INK} strokeWidth={5} strokeLinecap="round" /> : <circle cx={q + look[0] * 6} cy={-571 + look[1] * 7} r={6.5} fill={INK} />}<path d={`M${q - 17} -601Q${q} ${-611 + look[1] * 3} ${q + 17} -601`} stroke={young?.hair ?? SNOW} strokeWidth={9} strokeLinecap="round" fill="none" /></g>)}{young ? null : <path d="M-5 -575h10" stroke="#3B2A2A" strokeWidth={6} />}
            <path d="M0 -560Q9 -545 -1 -541" stroke="#E8A778" strokeWidth={6} fill="none" strokeLinecap="round" />{young ? null : <Ice d={`M-28 -526Q0 ${-540} 28 -526`} w={13} c={SNOW} flat />}<path d={`M-14 -514Q0 ${f1(-514 + 12 * smile)} 14 -514`} stroke="#A8442E" strokeWidth={5.5} fill="none" strokeLinecap="round" />
          </g>}
          {young ? <Flood d="M-70 -566C-82 -640 -30 -668 6 -664C52 -666 84 -634 70 -566C62 -600 44 -612 20 -610C-10 -606 -44 -616 -52 -596C-60 -588 -64 -580 -70 -566Z" c={young.hair} /> : CURLS.map(([cx, cy, cr], i) => <Bead key={i} x={cx} y={cy + (back ? 0 : look[1] * 4)} r={cr} c={SNOW} />)}{back ? [[-34, -586, 24], [0, -590, 26], [34, -586, 24], [-44, -554, 20], [-14, -556, 23], [18, -556, 23], [46, -552, 19]].map(([cx, cy, cr], i) => <Bead key={`b${i}`} x={cx} y={cy} r={cr} c={SNOW} />) : null}
        </g>
        {hold}
        {back ? null : <>{limb(SL, l, bendL)}{limb(SR, r, bendR)}</>}
      </g>
    </g>
  );
};
