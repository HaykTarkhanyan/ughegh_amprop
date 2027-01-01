// Look "bird letters" (05_book_lover/STYLES.md): a page of an Armenian manuscript that is alive. Scribes built letters out of birds (թռչնագիր) and drew small people in the margins;
// here the birds of the letter leave it and act, and the film goes down the page from miniature to miniature. Everything is SVG drawn by this file: parchment, ink line, flat
// mineral colours, gold leaf that catches the light. One meaning per colour: gold = what is counted or won (days, the nose at the end), the rest is the scribe's palette.
import React, { useLayoutEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender } from "remotion";
import type { Cue } from "../series/sfx";
import { SAY, SERIF, Voice, clamp, mix, phraseAt, ramp, serifLoaded, smooth, spring, useT } from "./common";

const INK = "#35201A", RED = "#A51E2D", BLUE = "#1E4F93", GREEN = "#2E7A55", SKY = "#7FB4C9", CREAM = "#F5E6C4", OCHRE = "#CE8A2B", GOLD = "url(#gold)";
type P = [number, number];
const TAU = Math.PI * 2;
const spline = (pts: P[], per = 14): P[] => { const g = (i: number) => pts[Math.min(Math.max(i, 0), pts.length - 1)], o: P[] = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < per; j++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], s = j / per; o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * s + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * s * s + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * s ** 3)) as P); } o.push(pts[pts.length - 1]); return o; };
const line = (p: P[], close = false) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + (close ? "Z" : "");
const nrm = (p: P[], i: number): { n: P; d: P } => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { d, n: [-d[1], d[0]] }; };

// a body drawn along a line: `w(u)` is half its width, covered with rows of feathers
const Body: React.FC<{ pts: P[]; w: (u: number) => number; cols: string[]; belly?: string; t: number; row?: number }> = ({ pts, w, cols, t, belly, row = 24 }) => {
  const p = spline(pts), L: P[] = [], R: P[] = [], acc = [0];
  for (let i = 1; i < p.length; i++) acc.push(acc[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const len = acc[acc.length - 1];
  p.forEach((q, i) => { const { n } = nrm(p, i), h = w(acc[i] / len); L.push([q[0] + n[0] * h, q[1] + n[1] * h]); R.push([q[0] - n[0] * h, q[1] - n[1] * h]); });
  const feathers: React.ReactNode[] = [];
  for (let s = len - 6, k = 0; s > 8; s -= row, k++) {
    let i = acc.findIndex((a) => a >= s); if (i < 1) i = 1;
    const u = s / len, h = w(u), { n, d } = nrm(p, i), m = Math.max(1, Math.round(h / 15)), c = p[i], lift = 1 + 0.10 * Math.sin(t * 3 - k * 0.5);
    for (let j = 0; j < m; j++) {
      const o = ((j + 0.5) / m - 0.5) * 2 * h * 0.94, r = (h / m) * 0.98, a: P = [c[0] + n[0] * (o - r), c[1] + n[1] * (o - r)], b: P = [c[0] + n[0] * (o + r), c[1] + n[1] * (o + r)], e = row * 1.25 * lift;
      feathers.push(<path key={`${k}-${j}`} d={`M${a[0]} ${a[1]} C${a[0] + d[0] * e} ${a[1] + d[1] * e} ${b[0] + d[0] * e} ${b[1] + d[1] * e} ${b[0]} ${b[1]}Z`} fill={cols[(k + (belly && j === 0 ? 1 : 0)) % cols.length]} stroke={INK} strokeWidth={2.6} />);
      feathers.push(<path key={`q${k}-${j}`} d={`M${c[0] + n[0] * o + d[0] * 3} ${c[1] + n[1] * o + d[1] * 3}L${c[0] + n[0] * o + d[0] * e * 0.55} ${c[1] + n[1] * o + d[1] * e * 0.55}`} stroke={CREAM} strokeWidth={2.4} opacity={0.8} />);
    }
  }
  const out = line([...L, ...R.reverse()], true), id = `b${Math.round(pts[0][0])}${Math.round(pts.length)}${cols[0].slice(1)}`;
  return (<><clipPath id={id}><path d={out} /></clipPath><path d={out} fill={cols[0]} /><g clipPath={`url(#${id})`}>{feathers}</g><path d={out} fill="none" stroke={INK} strokeWidth={6.5} strokeLinejoin="round" /></>);
};
// a head at the end of a neck: looks along `a` (degrees, 0 = to the left); `look` turns the eye to us
const Head: React.FC<{ at: P; a: number; r?: number; beak?: number; open?: number; col: string; cap: string; lid?: number; look?: P }> = ({ at, a, r = 46, beak = 92, open = 0, col, cap, lid = 1, look = [0, 0] }) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${a})`} stroke={INK} strokeWidth={6} strokeLinejoin="round">
    {[-22, 0, 22].map((q, i) => <g key={i} transform={`rotate(${q + 62}) translate(0 ${-r})`}><path d="M0 4 C-7 -18 -6 -34 0 -48 C6 -34 7 -18 0 4Z" fill={GOLD} strokeWidth={4} /><circle cx={0} cy={-52} r={8} fill={RED} strokeWidth={4} /></g>)}
    <path d={`M${-r * 0.72} ${-r * 0.42} L${-r - beak} ${6 - open * 14} L${-r * 0.9} ${8}Z`} fill={GOLD} /><path d={`M${-r * 0.9} ${6} L${-r - beak * 0.86} ${12 + open * 26} L${-r * 0.55} ${r * 0.52}Z`} fill={OCHRE} />
    <circle r={r} fill={col} /><path d={`M${-r * 0.5} ${-r * 0.86} A${r} ${r} 0 0 1 ${r} 0 C${r * 0.4} ${-r * 0.4} 0 ${-r * 0.5} ${-r * 0.5} ${-r * 0.86}Z`} fill={cap} strokeWidth={4} />
    <ellipse cx={-10} cy={-2} rx={17} ry={17 * lid} fill={CREAM} strokeWidth={4.5} />{lid > 0.3 ? <circle cx={-13 + look[0]} cy={-2 + look[1]} r={7.5} fill={INK} stroke="none" /> : null}
  </g>
);
const Plumes: React.FC<{ at: P; a: number; n?: number; len?: number; fan: number; t: number }> = ({ at, a, n = 5, len = 190, fan, t }) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${a})`} stroke={INK} strokeLinejoin="round">
    {Array.from({ length: n }, (_, i) => { const q = (i - (n - 1) / 2) * fan + 2.5 * Math.sin(t * 2.3 + i), l = len * (1 - 0.09 * Math.abs(i - (n - 1) / 2)); return (
      <g key={i} transform={`rotate(${q})`}><path d={`M0 0 C${l * 0.3} -26 ${l * 0.75} -34 ${l} 0 C${l * 0.75} 34 ${l * 0.3} 26 0 0Z`} fill={[BLUE, GREEN, RED, GREEN, BLUE][i % 5]} strokeWidth={5.5} /><path d={`M10 0L${l * 0.66} 0`} stroke={CREAM} strokeWidth={4} /><circle cx={l * 0.8} cy={0} r={15} fill={GOLD} strokeWidth={4.5} /><circle cx={l * 0.8} cy={0} r={6} fill={BLUE} strokeWidth={0} /></g>); })}
  </g>
);

const Two: React.FC<{ t: number }> = ({ t }) => {
  const b = 9 * Math.sin(t * 2.2), turn = ramp(t, SAY.heard - 0.15, 0.25), pts: P[] = [[196, 548 + b], [204, 452 + b * 0.6], [300, 388], [412, 440], [420, 560], [330, 690], [216, 812], [196, 900], [300, 938], [430, 926], [500, 900]];
  const bl = (at: number) => clamp(1 - Math.abs(t - at) / 0.1);
  return (<>
    <Plumes at={[470, 912]} a={-28 + 4 * Math.sin(t * 1.9)} fan={13 + 9 * ramp(t, SAY.habit, 0.5)} t={t} />
    <Body pts={pts} w={(u) => 27 + 44 * smooth((u - 0.18) / 0.5) - 22 * smooth((u - 0.86) / 0.14)} cols={[BLUE, SKY, GREEN, SKY]} t={t} />
    <path d="M330 930 C270 850 300 770 400 742 C392 800 402 850 452 884 C420 930 370 945 330 930Z" fill={RED} stroke={INK} strokeWidth={6} /><path d="M330 905 C310 850 330 810 376 782 M356 912 C340 868 356 836 388 812 M386 912 C376 880 384 860 402 846" stroke={GOLD} strokeWidth={7} fill="none" />
    <Head at={[194, 566 + b]} a={-62 + 26 * turn + 6 * Math.sin(t * 2.2 + 1)} col={SKY} cap={BLUE} beak={84} lid={1 - 0.95 * Math.min(1, bl(1.1) + bl(3.5) + bl(3.75))} look={[mix(0, 6, turn), 0]} open={t < 2.7 ? 0.5 + 0.5 * Math.sin(t * 19) : 0} />
  </>);
};
// the 1: a heron standing straight, its beak is the stroke of the digit
const One: React.FC<{ t: number; away: number }> = ({ t, away }) => {
  const s = 6 * Math.sin(t * 1.9 + 2), look = ramp(t, SAY.ask, 0.3);
  return (<g transform={`translate(0 ${-away * 900}) rotate(${away * -18} 800 600)`}>
    <path d={`M770 905 L746 962 M746 962 L690 974 M746 962 L716 992 M746 962 L770 990 M826 905 L846 962 M846 962 L790 990 M846 962 L880 990 M846 962 L906 972`} stroke={INK} strokeWidth={15} strokeLinecap="round" fill="none" /><path d={`M770 905 L746 962 M746 962 L690 974 M746 962 L716 992 M746 962 L770 990 M826 905 L846 962 M846 962 L790 990 M846 962 L880 990 M846 962 L906 972`} stroke={OCHRE} strokeWidth={6} strokeLinecap="round" fill="none" />
    <Body pts={[[790 + s, 420], [806 + s * 0.6, 520], [792, 640], [806, 780], [800, 922]]} w={(u) => 30 + 46 * smooth((u - 0.25) / 0.4) - 40 * smooth((u - 0.82) / 0.18)} cols={[RED, OCHRE, CREAM, OCHRE]} t={t + 3} />
    <path d="M846 640 C902 700 900 800 842 884 C812 820 806 720 846 640Z" fill={BLUE} stroke={INK} strokeWidth={6} /><path d="M850 690 C874 740 872 800 846 846 M838 700 C852 750 850 796 836 826" stroke={GOLD} strokeWidth={6} fill="none" />
    <Head at={[786 + s, 410]} a={mix(-46, -66, look) + 5 * Math.sin(t * 2.1)} col={CREAM} cap={RED} beak={150} r={44} look={[mix(0, -4, look), mix(0, 4, look)]} lid={t > 5.5 && t < 5.6 ? 0.05 : 1} />
  </g>);
};

const Bud: React.FC<{ x: number; y: number; k: number; i: number }> = ({ x, y, k, i }) => (
  <g transform={`translate(${x} ${y}) rotate(${i * 31})`} stroke={INK}>
    {k > 0 ? Array.from({ length: 6 }, (_, j) => <ellipse key={j} transform={`rotate(${j * 60})`} cx={19 * k} cy={0} rx={14 * k} ry={9 * k} fill={i % 3 === 0 ? RED : i % 3 === 1 ? BLUE : GREEN} strokeWidth={3.5} />) : null}
    <circle r={8 + 5 * k} fill={k > 0 ? GOLD : CREAM} strokeWidth={4} />
  </g>
);
const Vine: React.FC<{ t: number }> = ({ t }) => {
  const pt = (u: number): P => [948 + 26 * Math.sin(u * TAU * 3.5), 1290 - u * 1090];
  return (<>
    <path d={line(Array.from({ length: 90 }, (_, i) => pt(i / 89)))} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" /><path d={line(Array.from({ length: 90 }, (_, i) => pt(i / 89)))} stroke={GREEN} strokeWidth={6} fill="none" strokeLinecap="round" />
    {Array.from({ length: 21 }, (_, i) => { const [x, y] = pt((i + 0.4) / 21), sg = i % 2 ? 1 : -1; return <Bud key={i} i={i} x={x + sg * 30} y={y} k={i < 3 ? 1 : spring(t, 0.05 + (i - 3) * 0.13, 11, 0.5)} />; })}
  </>);
};

// the miniature below: a man whose nose grows into a tendril of the margin, with the 21st flower at its tip; the bird sits down on it
const SKIN = "#EBC197";
const NOSE: P[] = spline([[428, 604], [500, 606], [574, 574], [664, 540], [762, 562], [838, 648], [926, 700], [1000, 640], [978, 548], [894, 540], [872, 616], [928, 636]], 16);
const Man: React.FC<{ t: number }> = ({ t }) => {
  const n = spring(t, SAY.nose - 0.05, 4.6, 0.62), land = smooth((t - 7.7) / 0.5), sit = t > 8.2 ? 26 * Math.exp(-(t - 8.2) * 4) * Math.cos((t - 8.2) * 14) + 18 : 0;
  const m = Math.max(26, Math.min(NOSE.length, Math.round(mix(26, NOSE.length, n)))), droop = 0.040 * (1 - clamp(n * 1.6)), sway = (i: number) => (i / NOSE.length) * (12 * Math.sin(t * 2.1 + i * 0.03) * clamp(n) + sit);
  const c = NOSE.slice(0, m).map(([x, y], i) => [x, y + sway(i) + droop * Math.pow(Math.max(0, x - 430), 1.5)] as P), up: P[] = [], lo: P[] = [];
  c.forEach((q, i) => { const { n: v } = nrm(c, i), u = i / (c.length - 1), small = 1 - clamp(n * 2), h = mix(50 * Math.pow(1 - u * 0.93, 0.85), 40 * Math.sqrt(Math.max(0.02, 1 - Math.pow(u, 5))) * (0.82 + 0.25 * u), small); up.push([q[0] + v[0] * h, q[1] + v[1] * h]); lo.push([q[0] - v[0] * h, q[1] - v[1] * h]); });
  const tip = c[c.length - 1], td = nrm(c, c.length - 1).d, bl = clamp(1 - Math.abs(t - 6.6) / 0.1) + clamp(1 - Math.abs(t - 8.75) / 0.1), x0 = 452, y0 = 608;
  const at = NOSE[52], bx = mix(1330, at[0], land), by = mix(-420, at[1] + sway(52) - 176, land) - 150 * Math.sin(Math.PI * land), flap = land < 1 ? Math.sin(t * 34) : 0;
  const leaf = (k: number, a: number, col: string) => { const i = Math.round(k * NOSE.length), g = clamp((m - i) / 14); if (g <= 0) return null; const q = c[Math.min(i, c.length - 1)]; return <g key={k} transform={`translate(${q[0]} ${q[1]}) rotate(${a}) scale(${g})`}><path d="M0 0 C6 -34 44 -46 74 -26 C60 2 24 16 0 0Z" fill={col} stroke={INK} strokeWidth={5.5} /><path d="M8 -4 C26 -16 42 -22 58 -22" stroke={GOLD} strokeWidth={5} fill="none" /></g>; };
  const robe = "M84 1200 C96 980 176 884 292 862 L424 858 C570 884 664 980 690 1200Z";
  return (<>
    <clipPath id="robe"><path d={robe} /></clipPath><path d={robe} fill={BLUE} />
    <g clipPath="url(#robe)">
      {Array.from({ length: 40 }, (_, i) => { const x = 90 + (i % 8) * 84 + (Math.floor(i / 8) % 2) * 42, y = 900 + Math.floor(i / 8) * 72; return <g key={i} transform={`translate(${x} ${y})`}><circle r={19} fill={i % 2 ? RED : GREEN} stroke={INK} strokeWidth={4} /><circle r={8} fill={GOLD} /></g>; })}
      <path d="M170 1210 C190 1080 210 980 262 900 M560 1210 C548 1080 520 980 462 900" stroke={INK} strokeWidth={9} fill="none" /><path d="M182 1210 C202 1080 222 985 272 905 M548 1210 C536 1080 510 985 454 905" stroke={SKY} strokeWidth={7} fill="none" />
      <path d="M330 880 L330 1210 L420 1210 L420 880Z" fill={GOLD} stroke={INK} strokeWidth={7} />{[940, 1010, 1080, 1150].map((y, i) => <path key={y} d={`M375 ${y - 30} L404 ${y} L375 ${y + 30} L346 ${y}Z`} fill={i % 2 ? BLUE : RED} stroke={INK} strokeWidth={4.5} />)}
    </g>
    <path d={robe} fill="none" stroke={INK} strokeWidth={8} />
    <path d="M254 874 C296 936 424 936 474 868 L446 826 L286 826Z" fill={RED} stroke={INK} strokeWidth={7} /><path d="M280 878 C320 914 412 914 450 872" stroke={GOLD} strokeWidth={10} fill="none" strokeDasharray="3 18" strokeLinecap="round" />
    {leaf(0.30, -8, GREEN)}{leaf(0.47, 150, GREEN)}{leaf(0.62, 84, GREEN)}{leaf(0.80, -130, GREEN)}
    <path d={line([...up, ...lo.reverse()], true)} fill={SKIN} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {n > 0.05 ? <g transform={`translate(${tip[0] + td[0] * 14} ${tip[1] + td[1] * 14}) scale(${2.1 * clamp((n - 0.55) * 2.4)})`}><Bud x={0} y={0} k={1} i={0} /></g> : null}
    {/* head in profile, hair, beard */}
    <path d={`M262 860 C196 760 190 600 236 520 C276 450 380 430 432 486 C450 510 446 536 ${x0 - 8} ${y0 - 62} L${x0 - 2} ${y0 + 44} C${x0 + 10} ${y0 + 60} ${x0 + 24} ${y0 + 70} ${x0 + 12} ${y0 + 86} C${x0 + 30} ${y0 + 100} ${x0 + 10} ${y0 + 116} ${x0 + 2} ${y0 + 122} C${x0 + 10} ${y0 + 190} 420 850 360 870Z`} fill={SKIN} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M${x0 - 26} ${y0 - 54} L${x0 + 8} ${y0 - 36} L${x0 + 12} ${y0 + 30} L${x0 - 24} ${y0 + 38}Z`} fill={SKIN} />
    <path d={`M${x0 + 2} ${y0 + 36} C${x0 - 22} ${y0 + 30} ${x0 - 22} ${y0 - 2} ${x0 + 6} ${y0 - 4}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d={`M246 676 C262 790 330 812 ${x0 - 22} ${y0 + 118} C${x0 + 34} ${y0 + 130} ${x0 + 30} ${y0 + 210} 446 866 C400 946 290 910 256 846 C232 800 230 736 246 676Z`} fill="#4A2D22" stroke={INK} strokeWidth={7} />
    {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${262 + (i % 6) * 32 + (i > 5 ? 18 : 0)} ${792 + Math.floor(i / 6) * 50 + (i % 2) * 14} c16 -14 34 0 22 18 c-10 14 -26 4 -18 -8`} stroke={OCHRE} strokeWidth={5} fill="none" />)}
    <path d={`M${x0 - 70} ${y0 + 92} C${x0 - 30} ${y0 + 78} ${x0 - 6} ${y0 + 76} ${x0 + 16} ${y0 + 84} C${x0 - 6} ${y0 + 98} ${x0 - 40} ${y0 + 108} ${x0 - 70} ${y0 + 92}Z`} fill="#4A2D22" stroke={INK} strokeWidth={6} />
    <path d="M262 650 C236 620 244 590 268 596 C292 604 288 660 268 672Z" fill="#DFA979" stroke={INK} strokeWidth={6} /><path d="M232 600 C222 560 232 528 250 508 C262 548 258 580 250 604Z" fill="#4A2D22" stroke={INK} strokeWidth={6} />
    <ellipse cx={372} cy={y0 + 26} rx={34} ry={22} fill={RED} opacity={0.28} />
    {/* the large eye of the miniatures, and a brow that goes up with the nose */}
    <path d={bl > 0.5 ? `M322 ${y0 - 56} C350 ${y0 - 30} 404 ${y0 - 30} 436 ${y0 - 52}` : `M322 ${y0 - 56} C346 ${y0 - 98} 406 ${y0 - 96} 436 ${y0 - 52} C404 ${y0 - 26} 350 ${y0 - 26} 322 ${y0 - 56}Z`} fill={bl > 0.5 ? "none" : "#FFF6DF"} stroke={INK} strokeWidth={bl > 0.5 ? 9 : 7} strokeLinecap="round" />
    {bl > 0.5 ? null : <circle cx={384 + 22 * clamp(n)} cy={y0 - 58 + 4 * n} r={18} fill={INK} />}
    <path d={`M308 ${y0 - 106 - 20 * n} C344 ${y0 - 146 - 26 * n} 412 ${y0 - 144 - 26 * n} 448 ${y0 - 98 - 14 * n}`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />
    {/* the cap */}
    <path d="M206 560 C196 420 290 330 300 262 C352 330 462 380 452 520 C380 470 280 480 206 560Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M262 450 C282 400 306 370 312 330 M330 440 C346 410 340 380 330 350 M394 452 C392 424 380 400 366 384" stroke={OCHRE} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M206 560 C280 480 380 470 452 520 L456 488 C380 436 268 448 202 520Z" fill={GOLD} stroke={INK} strokeWidth={6} /><circle cx={300} cy={256} r={20} fill={GOLD} stroke={INK} strokeWidth={6} />
    {/* the bird of the 1 comes down */}
    {land > 0 ? <g transform={`translate(${bx} ${by})`}>
      <path d="M-14 84 L-18 138 M14 84 L16 138" stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d="M-14 84 L-18 136 M14 84 L16 136" stroke={OCHRE} strokeWidth={5} strokeLinecap="round" />
      <Plumes at={[64, 46]} a={18} n={3} len={120} fan={16} t={t} />
      <Body pts={[[-42, -52], [-50, 0], [-10, 50], [70, 48]]} w={(u) => 24 + 30 * Math.sin(Math.PI * clamp(u * 0.9 + 0.08))} cols={[RED, OCHRE, CREAM, OCHRE]} t={t} row={20} />
      <g transform={`rotate(${land < 1 ? -50 * flap : 0} 10 20)`}><path d="M-16 24 C10 -20 70 -10 104 34 C70 62 10 66 -16 24Z" fill={BLUE} stroke={INK} strokeWidth={6} /><path d="M6 26 C34 8 62 14 80 32" stroke={GOLD} strokeWidth={6} fill="none" /></g>
      <Head at={[-44, -66]} a={-20 + (t > 8.35 ? -24 * ramp(t, 8.35, 0.2) : 0)} r={34} beak={74} col={CREAM} cap={RED} lid={1 - 0.9 * clamp(1 - Math.abs(t - 8.95) / 0.09)} />
    </g> : null}
  </>);
};

const MINI = 1590; // how far down the page the miniature is
const LETTERS = "ՃանաչելզիմաստութիւնեւզխրատԻմանալզբանսհանճարոյ";
const Page: React.FC<{ t: number }> = ({ t }) => {
  const down = smooth((t - SAY.ask - 0.55) / 1.25), y = -MINI * down, fly = smooth((t - SAY.ask - 0.35) / 0.6);
  return (
    <g transform={`translate(0 ${y})`}>
      {/* the head-piece */}
      <g stroke={INK} strokeWidth={6}>
        <path d="M92 306 L92 168 C250 168 300 96 486 96 C672 96 722 168 880 168 L880 306Z" fill={GOLD} /><path d="M128 282 L128 200 C270 196 330 132 486 132 C642 132 702 196 844 200 L844 282Z" fill={BLUE} />
        {Array.from({ length: 9 }, (_, i) => { const x = 166 + i * 80, up = 30 * Math.sin((Math.PI * i) / 8); return <g key={i} transform={`translate(${x} ${244 - up})`}><path d="M0 -24 L24 0 L0 24 L-24 0Z" fill={i % 2 ? RED : GREEN} strokeWidth={4} /><circle r={8} fill={GOLD} strokeWidth={3} /></g>; })}
        {[-1, 1].map((s) => <path key={s} transform={`translate(${486 + s * 410} 110) scale(${s} 1)`} d="M-20 52 C-10 20 20 26 16 52 C40 30 52 62 22 72 C8 80 -12 74 -20 52Z" fill={GREEN} />)}
      </g>
      <Two t={t} /><One t={t} away={fly} /><Vine t={t} />
      {/* the scribe's lines between the letter and the miniature */}
      {Array.from({ length: 29 }, (_, r) => { const y = 1092 + r * 54, text = r >= 10 && r < 13; return (<g key={r}>{y < 1700 ? <path d={`M92 ${y} L870 ${y}`} stroke="#B98A54" strokeWidth={1.6} opacity={0.6} /> : null}{text && y < 1760 ? <text x={96} y={y - 8} textLength={770} lengthAdjust="spacingAndGlyphs" style={{ font: `600 42px ${SERIF}` }} fill={r === 10 ? RED : INK} opacity={0.9}>{(LETTERS + LETTERS).slice((r - 9) * 11, (r - 9) * 11 + 24)}</text> : null}</g>); })}
      {[0, 1, 2, 3, 4, 5].map((r) => <text key={r} x={96} y={MINI + 1620 + r * 54} textLength={r === 5 ? 420 : 880} lengthAdjust="spacingAndGlyphs" style={{ font: `600 42px ${SERIF}` }} fill={INK} opacity={0.55}>{(LETTERS + LETTERS).slice(r * 9 + 3, r * 9 + (r === 5 ? 16 : 30))}</text>)}
      {/* the miniature */}
      <g transform={`translate(0 ${MINI})`}>
        <rect x={70} y={212} width={760} height={990} fill={GOLD} stroke={INK} strokeWidth={9} />
        <path d="M70 430 C70 250 830 250 830 430 L830 212 L70 212Z" fill={GREEN} stroke={INK} strokeWidth={7} />{Array.from({ length: 11 }, (_, i) => <circle key={i} cx={104 + i * 69} cy={248 + 0.0 * i} r={13} fill={i % 2 ? RED : GOLD} stroke={INK} strokeWidth={4} />)}
        <clipPath id="mini"><rect x={74} y={100} width={1100} height={1098} /></clipPath><g clipPath="url(#mini)"><Man t={t} /></g>
        <rect x={54} y={196} width={792} height={1022} fill="none" stroke={RED} strokeWidth={16} opacity={0} />
      </g>
    </g>
  );
};

const Cap: React.FC = () => {
  const t = useT(), p = phraseAt(t); if (!p) return null;
  const rows: (typeof p.words)[] = []; let len = 99; for (const w of p.words) { if (len + w.w.length > 19) { rows.push([]); len = 0; } rows[rows.length - 1].push(w); len += w.w.length + 1; }
  return (<div style={{ position: "absolute", left: 0, width: 1080, top: 1352, textAlign: "center" }}>{rows.map((r, i) => (
    <div key={i} style={{ fontFamily: SERIF, fontWeight: 850, fontStretch: "88%", fontSize: 80, lineHeight: 1.2, whiteSpace: "nowrap", WebkitTextStroke: "12px #F6E8C6", paintOrder: "stroke fill" }}>
      {r.map((w, j) => <span key={j} style={{ marginLeft: j ? 22 : 0, color: t >= w.at - 0.03 ? RED : INK }}>{w.w}</span>)}</div>))}</div>);
};
const CUES: Cue[] = [...[0, 1, 2, 3, 4, 5].map((i) => ({ t: 0.1 + i * 0.42, name: (["pluck1", "pluck2", "pluck3", "pluck4", "pluck3", "pluck4"] as const)[i], gain: 0.12 })), { t: SAY.ask + 0.45, name: "whoosh", gain: 0.16 }, { t: SAY.nose - 0.02, name: "pop", gain: 0.4 }, { t: 7.5, name: "swish", gain: 0.25 }, { t: 8.18, name: "pluck1", gain: 0.25 }];

export const Birds: React.FC = () => {
  const t = useT(), [ready, setReady] = useState(false), [wait] = useState(() => delayRender("birds"));
  useLayoutEffect(() => { serifLoaded.then(() => { setReady(true); continueRender(wait); }).catch((e) => cancelRender(e)); }, [wait]);
  const seed = Math.floor(t * 7) % 4, g = ((t * 0.16) % 1) * 1.6 - 0.3; // the light that passes over the gold
  return (
    <AbsoluteFill style={{ background: "#F3E3BC" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", willChange: "transform" }}><defs>
          <filter id="skin" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.0035 0.005" numOctaves={5} seed={12} /><feColorMatrix type="matrix" values="0 0 0 0 0.50  0 0 0 0 0.29  0 0 0 0 0.10  0 0 0 1.5 -0.52" /></filter>
        </defs>
        <rect width={1080} height={1920} filter="url(#skin)" opacity={0.42} />
      </svg>
      {ready ? (<svg width={1080} height={1920} style={{ position: "absolute", willChange: "transform" }}>
        <defs>
          <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={1080} y2={700} spreadMethod="reflect"><stop offset={0} stopColor="#C98F1E" /><stop offset={clamp(g - 0.12, 0, 1)} stopColor="#D9A42C" /><stop offset={clamp(g, 0, 1)} stopColor="#FFF0A8" /><stop offset={clamp(g + 0.12, 0, 1)} stopColor="#DDA930" /><stop offset={1} stopColor="#BC7F17" /></linearGradient>
          <filter id="hand" x="-40" y="-40" width="1200" height="2040" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={seed + 2} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={8} xChannelSelector="R" yChannelSelector="G" /></filter>
        </defs>
        <g filter="url(#hand)"><Page t={t} /></g>
      </svg>) : null}
      <svg width={1080} height={1920} style={{ position: "absolute", willChange: "transform" }}><defs><filter id="fibre" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.35" numOctaves={2} seed={5} /><feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0 0.08  0 0 0 0.5 -0.17" /></filter></defs><rect width={1080} height={1920} filter="url(#fibre)" opacity={0.45} /></svg>
      <AbsoluteFill style={{ background: "radial-gradient(75% 62% at 50% 46%, rgba(120,66,20,0) 55%, rgba(120,66,20,0.34) 100%)" }} />
      <Cap /><Voice cues={CUES} />
    </AbsoluteFill>
  );
};
