// Everyday Science, the style samples (04_everyday_science/styles/README.md): what all four looks share. The same voice, the same three moments and the same walk, so that only the look differs.
// Not part of the films of «Ուղեղ Ամպրոպ»: nothing here is imported by them.
import React from "react";
import { Audio } from "@remotion/media";
import { cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import HOOK from "./hook.json";

export const FPS = 30, W = 1080, H = 1920, DUR = Math.round(9.7 * FPS);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const seg = (t: number, a: number, b: number) => smooth((t - a) / Math.max(1e-6, b - a));
export const useT = () => { const f = useCurrentFrame(), { fps } = useVideoConfig(); return f / fps; };
/** stop motion: the same picture stays for `1 / n` seconds */
export const onN = (t: number, n: number) => Math.floor(t * n + 1e-6) / n;

// ---------------------------------------------------------------- fonts
export const loadFont = (family: string, file: string) => {
  const h = delayRender(`font ${family}`);
  new FontFace(family, `url(${staticFile(`everyday_science/fonts/${file}`)})`).load().then((f) => { document.fonts.add(f); continueRender(h); }).catch((e) => cancelRender(e));
  return family;
};

// ---------------------------------------------------------------- the voice
export type Word = { w: string; start: number; end: number };
export type Phrase = { from: number; to: number; words: Word[] };
export const PHRASES: Phrase[] = HOOK.phrases.map((p) => {
  const ws = p.text.split(" "), n = ws.reduce((a, w) => a + w.length + 1, 0); let c = 0;
  return { from: p.from, to: p.to, words: ws.map((w) => { const a = c; c += w.length + 1; return { w, start: mix(p.from, p.to, a / n), end: mix(p.from, p.to, c / n) }; }) };
});
/** the moments: the hand lifts, it is heavy, same case, same hand (down again), the question */
export const M = { up: PHRASES[1].from, cm: PHRASES[1].words[1].start, heavy: PHRASES[2].from, same: PHRASES[3].from, down: PHRASES[4].from, ask: PHRASES[5].from, askCm: PHRASES[5].words[3].start, end: HOOK.end };
export const Sound: React.FC = () => <><Audio src={staticFile(HOOK.audio)} /><Audio src={staticFile("everyday_science/bed.wav")} volume={0.55} /></>;
/** the phrase that is being said, with how far each word is */
export const useCaption = (t: number) => {
  const i = PHRASES.findIndex((p, k) => t >= p.from - 0.06 && t < (PHRASES[k + 1]?.from ?? 99) - 0.06);
  return i < 0 ? null : { i, p: PHRASES[i], cur: PHRASES[i].words.reduce((a, w, k) => (t >= w.start - 0.03 ? k : a), 0) };
};

// ---------------------------------------------------------------- the walk (side view, metres, towards +x; the person is 1.72 tall)
/** 0 on its wheels, 1 lifted by one centimetre; lifted once more, without effort, while the question is asked */
export const lift = (t: number) => seg(t, M.up + 0.05, M.up + 0.4) * (1 - seg(t, M.down + 0.1, M.down + 0.32)) + seg(t, M.ask + 0.15, M.ask + 0.55);
/** how hard it is: comes a little after the lift, and stays a moment */
export const strain = (t: number) => seg(t, M.up + 0.2, M.up + 1.0) * (1 - seg(t, M.down + 0.2, M.down + 0.75));
const STEP = 1 / 120;
const table = (() => { const ph = [0.12], d = [0]; for (let i = 1; i < 12 * 120; i++) { const k = strain(i * STEP), f = mix(0.92, 0.66, k), s = mix(1.3, 0.72, k); ph.push(ph[i - 1] + f * STEP); d.push(d[i - 1] + f * s * STEP); } return { ph, d }; })();
const look = (a: number[], t: number) => { const x = Math.max(0, t) / STEP, i = Math.min(a.length - 2, Math.floor(x)); return mix(a[i], a[i + 1], clamp01(x - i)); };
/** where in the step cycle, and how many metres have been walked */
export const walkAt = (t: number) => ({ ph: look(table.ph, t), dist: look(table.d, t), k: strain(t) });

export type P = [number, number];
export const ik = (a: P, b: P, l1: number, l2: number, side: 1 | -1): P => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(l1 + l2 - 1e-4, Math.max(1e-4, Math.hypot(dx, dy))), c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), A = Math.atan2(dy, dx) + side * Math.acos(Math.max(-1, Math.min(1, c)));
  return [a[0] + l1 * Math.cos(A), a[1] + l1 * Math.sin(A)];
};
export type Body = { hip: P; neck: P; head: P; shoulder: P; lean: number; legs: { knee: P; ankle: P; toe: P; heel: P; down: number }[]; arms: { elbow: P; hand: P }[] };
/** legs[0] / arms[0]: the near side; arms[0] holds the handle at `grip` */
export const gait = (ph: number, k: number, grip: P, tremble = 0): Body => {
  const S = mix(1.3, 0.72, k), st = 0.62, a = (S * st) / 2;
  const hip: P = [0, 0.93 - 0.035 * k + 0.018 * Math.cos(4 * Math.PI * (ph - 0.06))];
  const lean = mix(0.05, 0.2, k) + 0.012 * Math.sin(4 * Math.PI * ph);
  const up = (r: number, l = lean): P => [hip[0] + r * Math.sin(l), hip[1] + r * Math.cos(l)];
  const shoulder = up(0.47), neck = up(0.54), hd = up(0.54, lean);
  const head: P = [hd[0] + 0.035 + 0.05 * k, hd[1] + 0.13 - 0.02 * k];
  const leg = (off: number) => {
    const u = (((ph + off) % 1) + 1) % 1, on = u < st, v = on ? u / st : (u - st) / (1 - st);
    const x = on ? mix(a, -a, v) : mix(-a, a, smooth(v));
    const pitch = on ? (v < 0.16 ? mix(0.34, 0, v / 0.16) : v > 0.62 ? mix(0, -0.75, (v - 0.62) / 0.38) : 0) : mix(-0.95, 0.34, smooth(v * 1.15));
    const y = 0.085 + (on ? (v > 0.62 ? 0.085 * ((v - 0.62) / 0.38) : 0) : mix(0.085, 0, v) + 0.07 * Math.sin(Math.PI * v) * mix(1, 0.6, k));
    const ankle: P = [x - 0.02, y], toe: P = [ankle[0] + 0.19 * Math.cos(pitch) + 0.06 * Math.sin(pitch), ankle[1] + 0.19 * Math.sin(pitch) - 0.06 * Math.cos(pitch)], heel: P = [ankle[0] - 0.07 * Math.cos(pitch) + 0.06 * Math.sin(pitch), ankle[1] - 0.07 * Math.sin(pitch) - 0.06 * Math.cos(pitch)];
    return { knee: ik(hip, ankle, 0.45, 0.44, 1), ankle, toe, heel, down: on ? 1 : 0 };
  };
  const swing = (0.42 - 0.3 * k) * Math.sin(2 * Math.PI * (ph + 0.5) - 0.3) + 0.05, far: P = [shoulder[0] + 0.3 * Math.sin(swing), shoulder[1] - 0.3 * Math.cos(swing)], bend = swing + 0.35 + 0.5 * k;
  const g: P = [grip[0], grip[1] + tremble];
  return { hip, neck, head, shoulder, lean, legs: [leg(0), leg(0.5)], arms: [{ elbow: ik(shoulder, g, 0.31, 0.29, -1), hand: g }, { elbow: far, hand: [far[0] + 0.28 * Math.sin(bend), far[1] - 0.28 * Math.cos(bend)] }] };
};

// ---------------------------------------------------------------- where a 3D point lands on the page
export type Shot = { p: [number, number, number]; to: [number, number, number]; fov: number };
export const project = (s: Shot, q: [number, number, number]): { x: number; y: number; px: number } => {
  const sub = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a: number[]) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
  const f = norm(sub(s.to, s.p)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), d = sub(q, s.p), z = dot(d, f), k = H / 2 / Math.tan((s.fov * Math.PI) / 360) / z;
  return { x: W / 2 + dot(d, r) * k, y: H / 2 - dot(d, u) * k, px: k }; // px: pixels for one unit at that depth
};
