// The heart as a crew: one course of rhythm (`Course`: beat, chaos, flat, zap) drives the line on the monitor, the heart with a face, the heart made of cells and its blood.
// `Trace`, `Monitor`, `HeartToy`, `CellHeart`, `Paddle`, `Current`, `Boat` (four rowers and a drummer), `Megaphone`, `Aed` (a public defibrillator), `Cabinet`, `Clapper`.
// Colours: red = the heart and its cells, gold = the one who gives the rhythm, blue = the shock, green = the public device. First used in defibrillator.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { lerp } from "../../theme";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, INKY, Lathe, Puff, RBox, Seg, Swarm, Toy, Tube, clay, fade, gloss, joints, metal } from "../studio";
import type { ToyPose } from "../studio";
import { Copies, HAIRS, SKINS } from "./folk";
import { hexMix, once } from "./merge";
import { sit } from "./person";
import { arcGeo } from "./sound";

export const RED = "#D7263D", GOLD = "#F2B01E", SHOCK = "#2F6FE0", SAFE = "#1E9E5A", DARK = "#252C3D";
const smooth = (x: number) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
const bump = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

// ---------------------------------------------------------------- the course of the rhythm
export type Mode = "beat" | "chaos" | "flat" | "zap";
export type Course = { at: number; m: Mode; per?: number }[];
export const nowOf = (C: Course, t: number) => { let i = 0; while (i < C.length - 1 && C[i + 1].at <= t) i++; const c = C[i], u = (t - c.at) / (c.per ?? 1); return { ...c, i, age: t - c.at, n: Math.floor(u), u: u - Math.floor(u) }; };
export const ecg = (C: Course, t: number): number => {
  const N = nowOf(C, t);
  if (N.m === "zap") return 1.5 * Math.sin(clamp01(N.age / 0.28) * Math.PI * 2);
  if (N.m === "chaos") { const a = 0.72 + 0.28 * Math.sin(t * 2.1 + 1); return a * clamp01(N.age * 5) * (0.42 * Math.sin(t * 27) + 0.3 * Math.sin(t * 38.3 + 1) + 0.22 * Math.sin(t * 17.7 + 2)); }
  if (N.m === "flat") return 0.012 * Math.sin(t * 3);
  const x = N.u;
  return 0.13 * bump(x, 0.08, 0.03) - 0.14 * bump(x, 0.19, 0.011) + bump(x, 0.22, 0.016) - 0.24 * bump(x, 0.255, 0.013) + 0.25 * bump(x, 0.47, 0.06);
};
/** how hard the heart squeezes, 0 to 1 */
export const squeeze = (C: Course, t: number) => { const N = nowOf(C, t); return N.m === "beat" ? smooth((N.u - 0.2) / 0.1) * (1 - smooth((N.u - 0.36) / 0.28)) : 0; };
/** strokes of blood sent out since the course began */
export const pumped = (C: Course, t: number) => { let s = 0; C.forEach((c, i) => { if (c.m !== "beat" || c.at > t) return; const e = Math.min(t, C[i + 1]?.at ?? 1e9), u = (e - c.at) / (c.per ?? 1), n = Math.floor(u); s += n + smooth((u - n - 0.2) / 0.45); }); return s; };

// ---------------------------------------------------------------- the line
export const Trace: React.FC<{ C: Course; t: number; w: number; amp: number; secs?: number; r?: number; color?: string; at?: V3; ball?: boolean }> = ({ C, t, w, amp, secs = 2.6, r = 0.026, color = RED, at = [0, 0, 0], ball = true }) => {
  const geo = useMemo(() => {
    const n = 260, pts: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) pts.push(new THREE.Vector3((i / n - 0.5) * w, amp * ecg(C, t - secs * (1 - i / n)), 0));
    const c = new THREE.CatmullRomCurve3(pts);
    c.getPointAt = c.getPoint; c.getTangentAt = c.getTangent;
    return new THREE.TubeGeometry(c, n * 2, r, 7, false);
  }, [C, t, w, amp, secs, r]);
  useEffect(() => () => geo.dispose(), [geo]);
  const m = clay(color, { emissive: color, glow: 0.9, rough: 0.4 });
  return <group position={at}><mesh geometry={geo} material={m} />{ball ? <Ball at={[w / 2, amp * ecg(C, t), 0]} r={r * 2.4} mat={clay("#FFFFFF", { emissive: color, glow: 0.7 })} shadow={false} /> : null}</group>;
};
export const Monitor: React.FC<{ C: Course; t: number; at?: V3; w?: number; h?: number; secs?: number; rot?: V3; amp?: number; y?: number }> = ({ C, t, at = [0, 0, 0], w = 2.6, h = 1.5, secs, rot, amp = 0.5, y = 0 }) => (
  <group position={at} rotation={rot}>
    <RBox at={[0, 0, -0.1]} size={[w + 0.22, h + 0.22, 0.2]} r={0.09} mat={clay("#EDEFF3", { rough: 0.5 })} />
    <RBox at={[0, 0, 0.005]} size={[w, h, 0.03]} r={0.05} mat={gloss(DARK)} />
    {Array.from({ length: 5 }, (_, i) => <RBox key={i} at={[0, ((i + 1) / 6 - 0.5) * h, 0.022]} size={[w * 0.95, 0.006, 0.002]} r={0.001} mat={clay("#3C4763")} shadow={false} />)}
    {Array.from({ length: 8 }, (_, i) => <RBox key={`v${i}`} at={[((i + 1) / 9 - 0.5) * w, 0, 0.022]} size={[0.006, h * 0.94, 0.002]} r={0.001} mat={clay("#3C4763")} shadow={false} />)}
    <Trace C={C} t={t} w={w * 0.9} amp={amp * h * 0.75} secs={secs} at={[-0.02, y * h, 0.06]} color="#FF4D63" />
  </group>
);

// ---------------------------------------------------------------- the heart
export const HEART: [number, number][] = [[0, -0.1], [0.055, -0.05], [0.09, 0.0], [0.092, 0.045], [0.06, 0.075], [0.025, 0.068], [0, 0.04], [-0.025, 0.068], [-0.06, 0.075], [-0.092, 0.045], [-0.09, 0.0], [-0.055, -0.05]];
/** a heart with a face, about 1.5 wide at s = 1; asleep on a flat line, dizzy in chaos */
export const HeartToy: React.FC<{ C: Course; t: number; at?: V3; s?: number }> = ({ C, t, at = [0, 0, 0], s = 1 }) => {
  const N = nowOf(C, t), q = squeeze(C, t), ch = N.m === "chaos" ? clamp01(N.age * 5) : 0, zap = N.m === "zap" ? 1 : 0, awake = N.m === "beat" ? 1 : 0;
  const j = (k: number, a: number) => a * Math.sin(t * k), col = hexMix(awake || ch ? RED : "#A8344A", "#6FA0F5", zap * 0.6);
  const eye = gloss("#241C2B"), line = clay("#241C2B", { rough: 0.6 });
  return (
    <group position={[at[0] + ch * j(47, 0.022) + zap * j(90, 0.03), at[1] + ch * j(61, 0.018) - 0.03 * (1 - awake) * (1 - ch), at[2]]} scale={s * (1 - 0.1 * q)} rotation={[0, 0, ch * j(39, 0.03) - 0.06 * (1 - awake) * (1 - ch) * (1 - zap)]}>
      <Puff name="dheart" pts={HEART.map(([x, y]) => [x * 8, y * 8])} depth={0.24} bevel={0.22} mat={gloss(col, { emissive: col, glow: 0.12 + 0.2 * zap })} />
      {[[-0.16, 0.6, -0.36, 0.95, 0.12], [0.12, 0.55, 0.3, 0.98, 0.1]].map(([a, b, c, d, r], i) => <Seg key={i} a={[a, b * 0.72, -0.05]} b={[c, d * 0.86, -0.12]} r={r * 1.1} r2={r} mat={gloss(i ? "#5B8DEF" : RED)} />)}
      <group position={[0, 0.1, 0.665]}>
        {[-1, 1].map((d) => ch || zap ? (
          <React.Fragment key={d}>
            <Ball at={[d * 0.23, 0.03, -0.02]} r={[0.13, 0.14, 0.06]} mat={gloss("#FFFFFF")} shadow={false} />
            <Ball at={[d * 0.23 + 0.05 * Math.cos(t * 13 + d), 0.03 + 0.05 * Math.sin(t * 13 + d), 0.035]} r={[0.05, 0.05, 0.02]} mat={eye} shadow={false} />
          </React.Fragment>
        ) : awake ? (
          <React.Fragment key={d}>
            <Ball at={[d * 0.22, 0.03, 0]} r={[0.072, (t % 2.7) < 0.12 ? 0.012 : 0.092, 0.04]} mat={eye} shadow={false} />
            <Ball at={[d * 0.22 + 0.022, 0.065, 0.034]} r={0.02} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} />
          </React.Fragment>
        ) : <Tube key={d} name={`deye${d}`} pts={[[d * 0.22 - 0.09, 0.03, 0.005], [d * 0.22, -0.02, 0.025], [d * 0.22 + 0.09, 0.03, 0.005]]} r={0.018} mat={line} shadow={false} />)}
        {awake ? <Tube name="dsmile" pts={[[-0.11, -0.13, 0.03], [0, -0.2, 0.035], [0.11, -0.13, 0.03]]} r={0.018} mat={line} shadow={false} />
          : ch || zap ? <Ball at={[0, -0.19, 0.02]} r={[0.075, 0.06 + 0.02 * Math.sin(t * 25), 0.03]} mat={eye} shadow={false} /> : <Seg a={[-0.06, -0.17, 0.035]} b={[0.06, -0.17, 0.035]} r={0.016} mat={line} shadow={false} />}
      </group>
    </group>
  );
};
// the same outline filled with cells; the wave of the beat runs from the golden node at the upper left
const K = 11.5, NODE: V3 = [-0.62, 0.62, 0.42];
type Cell = { p: V3; d: number; f: number; ph: number };
const cells = (): Cell[] => once("dcells", () => {
  const poly = new THREE.CatmullRomCurve3(HEART.map(([x, y]) => new THREE.Vector3(x * K, y * K, 0)), true).getPoints(120), out: Cell[] = [];
  const inside = (x: number, y: number) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i].y > y) !== (poly[j].y > y) && x < ((poly[j].x - poly[i].x) * (y - poly[i].y)) / (poly[j].y - poly[i].y) + poly[i].x) c = !c; return c; };
  const edge = (x: number, y: number) => Math.min(...poly.map((q) => Math.hypot(q.x - x, q.y - y)));
  for (let r = -9; r < 9; r++) for (let c = -9; c < 9; c++) {
    const id = `${r}|${c}`, x = (c + (r % 2 ? 0.5 : 0)) * 0.17 + 0.03 * (random(`a${id}`) - 0.5), y = r * 0.15 + 0.03 * (random(`b${id}`) - 0.5);
    const e = inside(x, y) ? edge(x, y) : 0;
    if (e < 0.06 || Math.hypot(x - NODE[0], y - NODE[1]) < 0.15) continue;
    out.push({ p: [x, y, 0.16 + 0.42 * Math.sqrt(clamp01(e / 0.55))], d: Math.hypot(x - NODE[0], y - NODE[1]) / 2, f: 2.2 + 3 * random(`c${id}`), ph: random(`d${id}`) });
  }
  return out;
});
export const CellHeart: React.FC<{ C: Course; t: number; at?: V3; s?: number; vessel?: boolean }> = ({ C, t, at = [0, 0, 0], s = 1, vessel = true }) => {
  const N = nowOf(C, t), q = squeeze(C, t), ch = N.m === "chaos" ? clamp01(N.age * 4) : 0, zap = N.m === "zap" ? 1 : 0;
  const lit = (c: Cell) => N.m === "beat" ? bump(N.u, 0.07 + 0.24 * c.d, 0.05) : ch * Math.pow(0.5 + 0.5 * Math.sin((t * c.f + c.ph) * Math.PI * 2 * 0.55), 3);
  const node = N.m === "beat" ? bump(N.u, 0.03, 0.05) : 0, step = pumped(C, t);
  const path: V3[] = [[0.12, 0.62, -0.05], [0.16, 1.05, -0.05], [0.5, 1.4, -0.05], [0.98, 1.36, -0.05], [1.28, 1.0, -0.1], [1.34, 0.3, -0.15], [1.34, -0.9, -0.2], [1.34, -2.2, -0.2]];
  const curve = once("dvessel", () => new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))));
  const shake = ch * 0.018;
  return (
    <group position={at} scale={s}>
      {vessel ? (
        <>
          <Tube name="daorta" pts={path} r={0.17} mat={clay("#F2A5A5", { opacity: 0.4, rough: 0.15, coat: 0.6 })} shadow={false} />
          <Swarm max={26} r={0.06} mat={gloss(RED)} pts={Array.from({ length: 26 }, (_, i) => { const k = ((i + step * 3) / 26) % 1, p = curve.getPoint(k), a = i * 2.4; return { p: [p.x + 0.06 * Math.cos(a), p.y + 0.06 * Math.sin(a), p.z + 0.05 * Math.sin(a * 1.7)] as V3 }; })} />
        </>
      ) : null}
      <group scale={1 - 0.1 * q} position={[shake * Math.sin(t * 45), shake * Math.sin(t * 58), 0]}>
        <Puff name="dback" pts={HEART.map(([x, y]) => [x * K, y * K])} depth={0.16} bevel={0.16} mat={clay("#7E1A2E", { rough: 0.6 })} />
        <Copies geo={once("dcell", () => new THREE.SphereGeometry(0.095, 14, 10))} mat={clay("#FFFFFF", { rough: 0.4, coat: 0.4 })}
          items={cells().map((c) => { const k = lit(c); return { p: c.p, s: 1 + 0.14 * k, c: zap ? "#8DB4FF" : hexMix("#C2283F", "#FFD25A", k) }; })} />
        <Ball at={NODE} r={0.135 * (1 + 0.35 * node)} mat={gloss(GOLD, { emissive: GOLD, glow: 0.25 + 0.7 * Math.round(node * 10) / 10 })} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- the shock
/** a hand paddle that points along x; `side` -1 stands left of the heart */
export const Paddle: React.FC<{ side: -1 | 1; at: V3; hot?: number }> = ({ side, at, hot = 0 }) => (
  <group position={at} rotation={[0, side > 0 ? Math.PI : 0, 0]}>
    <RBox at={[0.02, 0, 0]} size={[0.07, 0.6, 0.6]} r={0.03} mat={hot > 0.05 ? metal("#BFD4FF", { emissive: SHOCK, glow: Math.round(hot * 10) / 10 }) : metal("#D5DAE0")} />
    <RBox at={[-0.1, 0, 0]} size={[0.2, 0.68, 0.68]} r={0.08} mat={gloss(SHOCK)} />
    {[-0.2, 0.2].map((y) => <Seg key={y} a={[-0.18, y, 0]} b={[-0.42, y, 0]} r={0.05} mat={clay(INKY.dark)} />)}
    <Seg a={[-0.42, -0.26, 0]} b={[-0.42, 0.26, 0]} r={0.065} mat={clay(INKY.dark, { rough: 0.7 })} />
    <Tube name="dcord" pts={[[-0.42, -0.26, 0], [-0.44, -0.6, 0], [-0.62, -0.95, -0.1], [-0.9, -1.5, -0.3]]} r={0.028} mat={clay(INKY.dark)} />
  </group>
);
/** the current between two points, new every 1/15 s */
export const Current: React.FC<{ a: V3; b: V3; t: number; on: number; n?: number; r?: number }> = ({ a, b, t, on, n = 3, r = 0.022 }) => on <= 0.02 ? null : (
  <>
    {Array.from({ length: n }, (_, j) => {
      const f = Math.floor(t * 15), pt = (i: number): V3 => { const k = i / 8, w = 0.34 * Math.sin(Math.PI * k), q = (s: string) => (random(`${s}${i}${j}${f}`) - 0.5) * 2 * w; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + q("y") + 0.3 * (j - (n - 1) / 2) * Math.sin(Math.PI * k), lerp(a[2], b[2], k) + 0.3 * Math.sin(Math.PI * k)]; };
      return Array.from({ length: 8 }, (_, i) => <Seg key={`${j}${i}`} a={pt(i)} b={pt(i + 1)} r={r} mat={clay("#EAF2FF", { emissive: "#5C93FF", glow: 1 })} shadow={false} />);
    })}
  </>
);
export const Megaphone: React.FC<{ at: V3; rot?: V3; s?: number; loud?: number }> = ({ at, rot, s = 1, loud = -1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <Lathe at={[0, 0, 0]} name="dmega" pts={[[0, 0], [0.11, 0], [0.14, 0.12], [0.18, 0.3], [0.42, 0.92], [0.47, 0.95], [0.45, 0.98], [0.38, 0.93], [0.12, 0.3], [0, 0.28]]} rot={[0, 0, -Math.PI / 2]} mat={gloss(SHOCK)} />
    <Lathe at={[0.86, 0, 0]} name="dmegar" pts={[[0.43, 0], [0.5, 0.03], [0.5, 0.1], [0.44, 0.13]]} rot={[0, 0, -Math.PI / 2]} mat={gloss("#FFFFFF")} />
    <RBox at={[0.2, -0.26, 0]} size={[0.12, 0.34, 0.1]} r={0.04} mat={clay(INKY.dark)} />
    {loud >= 0 ? [0, 1, 2].map((i) => { const k = clamp01((loud - i * 0.12) / 0.7); return k <= 0 || k >= 1 ? null : <group key={i} position={[1.15 + 0.9 * k, 0, 0]} scale={(0.8 + 1.4 * k)}><mesh geometry={arcGeo(1)} material={fade(SHOCK, 1 - k, { emissive: SHOCK, glow: 0.4 })} /></group>; }) : null}
  </group>
);

// ---------------------------------------------------------------- the boat: x is the way it goes; the rowers sit with their backs to it, the drummer at the stern sees it
export type Stroke = { u?: number; slump?: number; worry?: number; up?: number };
const XS = [-0.72, 0.13, 0.98, 1.83];
const bladeMat = () => clay("#FFFFFF", { rough: 0.5 });
export const Boat: React.FC<{ t: number; crew: (i: number) => Stroke; drum?: number; asleep?: number; at?: V3; roll?: number; yaw?: number; look?: number }> = ({ t, crew, drum, asleep = 0, at = [0, 0, 0], roll = 0, yaw = 0, look = 0 }) => {
  const hull = once("dhull", () => new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), wood = clay("#C98A4B", { rough: 0.65 }), trim = clay("#FFF3DF", { rough: 0.6 });
  const beat = drum === undefined ? 0 : bump(drum, 0, 0.09) + bump(drum, 1, 0.09), beat2 = drum === undefined ? 0 : bump(drum, 0.5, 0.09);
  const coxPose: ToyPose = sit({ lean: lerp(0.08, -0.12, asleep), arms: [{ to: [-0.13, 0.72 + 0.22 * (1 - beat) * (drum === undefined ? 0 : 1), 0.4], pole: [-1, -0.3, 0] }, { to: [0.13, 0.72 + 0.22 * (1 - beat2) * (drum === undefined ? 0 : 1), 0.4], pole: [1, -0.3, 0] }],
    head: { pitch: lerp(-0.05, 0.62, asleep), yaw: look * (1 - asleep) }, face: { smile: 0.7 * (1 - asleep), eyes: asleep > 0.5 ? 0 : (t % 3.3) < 0.12 ? 0.1 : 1, look: [0, 0] } });
  const cw = joints(coxPose).arms.map((a) => a.end);
  return (
    <group position={[at[0], at[1] - 0.27 + 0.025 * Math.sin(t * 2.2), at[2]]} rotation={[roll + 0.012 * Math.sin(t * 1.7), yaw, 0]}>
      <mesh geometry={hull} position={[0.15, 0.55, 0]} scale={[2.95, 0.6, 0.62]} material={clay("#2E9C94", { rough: 0.5, coat: 0.4, side: THREE.DoubleSide } as never)} castShadow receiveShadow />
      <mesh position={[0.15, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.35, 0.48, 1]} material={wood} receiveShadow><circleGeometry args={[1, 40]} /></mesh>
      <mesh position={[0.15, 0.55, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.95, 0.62, 1]} material={trim} castShadow><torusGeometry args={[1, 0.035, 10, 70]} /></mesh>
      {[...XS, -1.95].map((x) => <RBox key={x} at={[x + (x < -1.5 ? -0.02 : 0.02), 0.39, 0]} size={[0.26, 0.05, x < -1.5 ? 0.56 : x > 1.5 ? 0.74 : 0.92]} r={0.02} mat={wood} />)}
      {XS.map((x, i) => {
        const S = crew(i), u = S.u ?? 0.75, sl = S.slump ?? 0, c = Math.cos(u * Math.PI * 2), s = Math.sin(u * Math.PI * 2), live = S.u === undefined ? 0 : 1, side = i % 2 ? 1 : -1;
        const a = 0.5 * c * live, dip = lerp(lerp(-0.02, 0.1, live), 0.32, live * smooth(0.5 + 2.2 * s)) + sl * 0.3 - (S.up ?? 0) * 0.18, lean = lerp(0.12 + 0.3 * c * live, 0.62, sl);
        const d = new THREE.Vector3(Math.sin(a) * Math.cos(dip), -Math.sin(dip), side * Math.cos(a) * Math.cos(dip)), P = new THREE.Vector3(x - 0.36, 0.63, side * 0.6);
        const on = (k: number) => P.clone().addScaledVector(d, -k), h1 = on(0.6), h2 = on(0.36), L = (p: THREE.Vector3): V3 => [p.z, p.y + 0.04, -(p.x - x)];
        const arms = (side > 0 ? [h1, h2] : [h2, h1]).map((p, k) => ({ to: L(p), pole: [k ? 1 : -1, -0.5, -0.4] as V3 })) as [never, never];
        const blade = P.clone().addScaledVector(d, 1.5), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d);
        return (
          <React.Fragment key={i}>
            <Toy at={[x, 0, 0]} yaw={-Math.PI / 2} look={{ top: RED, skin: SKINS[i], hair: HAIRS[(i * 2 + 1) % 6], style: (["short", "bun", "curly", "bob"] as const)[i], logo: false, legs: "#4A5578" }}
              pose={sit({ lean, arms, head: { pitch: lerp(0.02 - lean * 0.5, 0.45, sl), yaw: 0 }, face: { eyes: sl > 0.5 ? 0 : ((t + i * 0.8) % 3.1) < 0.12 ? 0.1 : 1, smile: S.worry ? -0.4 * S.worry : 0.5 * (1 - sl), worry: S.worry ?? 0, open: 0.35 * (S.worry ?? 0), sweat: S.worry ? t * 0.5 : undefined } })} />
            <Seg a={on(0.68)} b={P.clone().addScaledVector(d, 1.35)} r={0.024} mat={clay("#E9C48F", { rough: 0.6 })} />
            <Ball at={P} r={0.05} mat={metal()} />
            <group position={blade} quaternion={q}><RBox at={[0, 0, 0]} size={[0.44, 0.19, 0.028]} r={0.012} mat={bladeMat()} /></group>
          </React.Fragment>
        );
      })}
      <Toy at={[-1.98, 0, 0]} yaw={Math.PI / 2} look={{ top: GOLD, skin: SKINS[0], hair: "#8A4B2A", style: "curly", logo: false, legs: "#4A5578" }} pose={coxPose} />
      <group position={[-1.55, 0.2, 0]}>
        <mesh position={[0, 0.2, 0]} scale={[0.2, 0.4, 0.2]} material={gloss("#B5472F")} castShadow><cylinderGeometry args={[1, 0.85, 1, 28]} /></mesh>
        <mesh position={[0, 0.405, 0]} scale={[0.2, 0.03, 0.2]} material={clay("#FFF6E4")}><cylinderGeometry args={[1, 1, 1, 28]} /></mesh>
      </group>
      {cw.map((p, i) => { const h = i ? beat2 : beat, w: V3 = [-1.98 + p.z, p.y, -p.x]; return <Seg key={i} a={w} b={[w[0] + 0.2, w[1] - 0.12 * h + 0.06 * (1 - h) - (drum === undefined ? 0.1 : 0), w[2]]} r={0.018} r2={0.026} mat={clay("#8A5F3C")} />; })}
    </group>
  );
};
const hills = () => once("dhills", () => Array.from({ length: 15 }, (_, i) => { const a = -1.75 + i * 0.25, R = 15 + 4 * random(`hr${i}`), h = 1.5 + 2.4 * random(`hh${i}`); return { p: [R * Math.sin(a), -0.3, -R * Math.cos(a)] as V3, s: [3.4 + 1.6 * random(`hw${i}`), h, 2.4] as V3, yaw: -a, c: ["#A9CDA0", "#BBD6A6", "#9CC3A8", "#C9D9AE"][i % 4] }; }));
/** the lake; `run` metres the boat has gone: foam and buoys pass by */
export const Lake: React.FC<{ run: number; t: number }> = ({ run, t }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={clay("#6FBFD8", { rough: 0.35, coat: 0.5, env: 0.6 })}><planeGeometry args={[70, 70]} /></mesh>
    <Copies shadow={false} geo={once("dhill", () => new THREE.SphereGeometry(1, 32, 18))} mat={clay("#FFFFFF", { rough: 0.95 })} items={hills()} />
    <Copies shadow={false} geo={once("dfoam", () => new THREE.CapsuleGeometry(0.035, 0.7, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.15, 1))} mat={clay("#FFFFFF", { opacity: 0.55, rough: 0.6 })}
      items={Array.from({ length: 90 }, (_, i) => { const x = ((random(`fx${i}`) * 16 - run) % 16 + 16) % 16 - 8, z = random(`fz${i}`) * 15 - 8; return { p: [x + 0.06 * Math.sin(t + i), 0.012, z] as V3, s: Math.abs(z) < 0.75 && Math.abs(x) < 3.3 ? 0.001 : 0.5 + random(`fs${i}`) }; })} />
    {[0, 1, 2].map((i) => { const x = ((i * 5.5 - run) % 16.5 + 16.5) % 16.5 - 8.2; return <group key={i} position={[x, 0.05 + 0.03 * Math.sin(t * 2 + i), -2.6]}><Ball at={[0, 0.1, 0]} r={0.2} mat={gloss("#F27A3D")} /><Seg a={[0, 0.2, 0]} b={[0, 0.62, 0]} r={0.02} mat={clay("#FFFFFF")} /><RBox at={[0.12, 0.54, 0]} size={[0.24, 0.16, 0.02]} r={0.01} mat={clay("#FFFFFF")} /></group>; })}
  </>
);

// ---------------------------------------------------------------- the public device
const Bolt: React.FC<{ at: V3; s: number; color: string }> = ({ at, s, color }) => <Puff name="dbolt" at={at} pts={([[0.02, 0.1], [-0.05, -0.005], [-0.005, -0.005], [-0.03, -0.1], [0.05, 0.02], [0.005, 0.02]] as [number, number][]).map(([x, y]) => [x * s, y * s])} smooth={false} depth={0.012} bevel={0.004} mat={clay(color, { emissive: color, glow: 0.25 })} />;
export const Sign: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <RBox at={[0, 0, 0]} size={[0.4, 0.4, 0.03]} r={0.012} mat={clay(SAFE, { rough: 0.5 })} />
    <Puff name="dsign" at={[0, 0.005, 0.018]} pts={HEART.map(([x, y]) => [x * 1.55, y * 1.55])} depth={0.01} bevel={0.006} mat={clay("#FFFFFF")} />
    <Bolt at={[0, 0, 0.034]} s={0.85} color={SAFE} />
  </group>
);
/** 1.5 wide at s = 1, lies back a little; `lamp` 0..1 the shock button, `say` seconds since it began to speak (-1: silent) */
export const Aed: React.FC<{ C: Course; t: number; at?: V3; rot?: V3; s?: number; open?: number; lamp?: number; say?: number; screen?: boolean }> = ({ C, t, at = [0, 0, 0], rot, s = 1, open = 1, lamp = 0, say = -1, screen = true }) => (
  <group position={at} rotation={rot} scale={s}>
    <RBox at={[0, 0, 0]} size={[1.6, 1.25, 0.34]} r={0.12} mat={clay("#F4F6F8", { rough: 0.45, coat: 0.3 })} />
    <RBox at={[0, 0, 0.02]} size={[1.66, 1.31, 0.14]} r={0.07} mat={clay(SAFE, { rough: 0.5 })} />
    <RBox at={[0, 0.2, 0.17]} size={[1.24, 0.6, 0.03]} r={0.04} mat={gloss(DARK)} />
    {screen ? <Trace C={C} t={t} w={1.12} amp={0.21} at={[0, 0.2, 0.2]} r={0.014} secs={2.2} color="#FF4D63" /> : null}
    <Ball at={[0.44, -0.36, 0.17]} r={[0.17, 0.17, 0.07]} mat={lamp > 0.03 ? gloss(SHOCK, { emissive: SHOCK, glow: Math.round(lamp * 10) / 10 }) : gloss("#B9C0C9")} />
    <Bolt at={[0.44, -0.36, 0.245]} s={0.85} color="#FFFFFF" />
    <Ball at={[0.02, -0.36, 0.17]} r={[0.11, 0.11, 0.05]} mat={gloss(SAFE)} />
    <Swarm shadow={false} r={0.02} mat={clay(INKY.dark)} pts={Array.from({ length: 19 }, (_, i) => { const r = i === 0 ? 0 : i < 7 ? 0.06 : 0.12, a = (i < 7 ? i : (i - 7) / 2) * (Math.PI / 3); return { p: [-0.46 + r * Math.cos(a), -0.36 + r * Math.sin(a), 0.178] as V3 }; })} />
    {say >= 0 ? [0, 1, 2].map((i) => { const k = ((say * 1.1 + i / 3) % 1); return <group key={i} position={[-0.85 - 0.5 * k, -0.4 - 0.12 * k, 0.25]} rotation={[0, 0, Math.PI + 0.2]} scale={0.45 + 0.7 * k}><mesh geometry={arcGeo(1)} material={fade(SAFE, Math.sin(Math.PI * k), { emissive: SAFE, glow: 0.3 })} /></group>; }) : null}
    {open < 1 ? null : null}
  </group>
);
export const Cabinet: React.FC<{ at: V3; C: Course; t: number; door: number }> = ({ at, C, t, door }) => (
  <group position={at}>
    <RBox at={[0, 0, 0]} size={[0.78, 0.7, 0.12]} r={0.03} mat={clay(SAFE, { rough: 0.5 })} />
    <RBox at={[0, 0, 0.05]} size={[0.68, 0.6, 0.06]} r={0.02} mat={clay("#E9F3EC")} />
    <Aed C={C} t={t} at={[0, 0, 0.14]} s={0.34} screen={false} />
    <group position={[-0.39, 0, 0.2]} rotation={[0, -1.9 * door, 0]}>
      <RBox at={[0.39, 0, 0]} size={[0.78, 0.7, 0.018]} r={0.02} mat={clay("#DDF1EA", { opacity: 0.35, rough: 0.05, coat: 1 })} />
      {[-0.33, 0.33].map((y) => <RBox key={y} at={[0.39, y, 0.005]} size={[0.78, 0.045, 0.035]} r={0.012} mat={clay(SAFE)} />)}
      {[0.02, 0.76].map((x) => <RBox key={x} at={[x, 0, 0.005]} size={[0.045, 0.7, 0.035]} r={0.012} mat={clay(SAFE)} />)}
      <Seg a={[0.7, -0.07, 0.04]} b={[0.7, 0.07, 0.04]} r={0.016} mat={metal()} />
    </group>
  </group>
);
/** a film clapperboard; `open` 1 = the stick is up */
export const Clapper: React.FC<{ at: V3; rot?: V3; s?: number; open: number; children?: React.ReactNode }> = ({ at, rot, s = 1, open, children }) => {
  const bar = (y: number) => <>{Array.from({ length: 6 }, (_, i) => <RBox key={i} at={[(i - 2.5) * 0.2, y, 0.036]} size={[0.1, 0.13, 0.012]} r={0.004} rot={[0, 0, -0.35]} mat={clay("#FFFFFF")} />)}</>;
  return (
    <group position={at} rotation={rot} scale={s}>
      <RBox at={[0, -0.42, 0]} size={[1.24, 0.78, 0.06]} r={0.03} mat={clay(INKY.dark, { rough: 0.6 })} />
      <RBox at={[0, 0.05, 0]} size={[1.24, 0.15, 0.06]} r={0.02} mat={clay(INKY.dark)} />{bar(0.05)}
      <group position={[-0.6, 0.14, 0]} rotation={[0, 0, 0.55 * open]}><group position={[0.6, 0.08, 0]}><RBox at={[0, 0, 0]} size={[1.24, 0.15, 0.06]} r={0.02} mat={clay(INKY.dark)} />{bar(0)}</group></group>
      {children}
    </group>
  );
};
