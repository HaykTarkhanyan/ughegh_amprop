// The old blood pressure set: arm with a cuff, dial gauge, rubber bulb and stethoscope, laid out on a board like in a shop photo, and the same arm cut open.
// Everything is drawn from one state (`Now`): the pressure of the cuff and the pressure in the artery, so needle, squeezed artery and taps cannot contradict
// each other. First used in blood_pressure.
// One colour, one meaning: navy = the cuff's push, red = blood and the heart's push, violet (SOUND) = the tap.
// The arm lies along x, its middle at y 0; the board is behind it at z BOARD (the camera looks along -z). Upper arm on the left, hand on the right.
import React from "react";
import { random } from "remotion";
import * as THREE from "three";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, Lathe, RBox, Seg, Tube, clay, fade, gloss, metal } from "../studio";
import { Inst } from "./air";
import { BigHand, SKIN, ss } from "./bighand";
import { once } from "./merge";
import { canvasMat } from "./paint";
import { Arcs, SOUND } from "./sound";

export const NAVY = "#2A3568", BLOOD = "#D7263D", AIR = "#9DB6EE", BOARD = -0.86;
export const HIGH = 110, LOW = 70;

// ---------------------------------------------------------------- the two pressures
// pressure in the artery over one beat (ph 0-1), 0 = the lowest, 1 = the highest: a quick rise, a slow fall with the small notch
export const pulse = (ph: number) => (ph < 0.16 ? ss(0, 0.16, ph) : Math.max(0, (1 - ss(0.16, 1.02, ph)) * 0.92 + 0.08 * (1 - clamp01((ph - 0.16) / 0.84)) + 0.07 * Math.exp(-(((ph - 0.5) / 0.06) ** 2))));
export type Now = { cuff: number; art: number; open: number; shake: number; tap: number; ph: number };
// beats: when each heartbeat starts (their distance sets the speed, so a long one is slow motion); cuff: its pressure over time
export type Course = { beats: number[]; cuff: (t: number) => number; taps: number[] };
export const course = (beats: number[], cuff: (t: number) => number): Course => ({ beats, cuff, taps: beats.filter((b) => { const p = cuff(b + 0.06); return p <= HIGH + 0.6 && p >= LOW + 0.6; }) });
// a beat in slow motion waits at its peak, so that the open artery can be seen
const slow = (u: number) => (u < 0.1 ? 1.3 * u : u < 0.55 ? 0.13 + ((u - 0.1) / 0.45) * 0.12 : 0.25 + ((u - 0.55) / 0.45) * 0.75);
export const nowAt = (C: Course, t: number): Now => {
  let i = 0;
  while (i < C.beats.length - 1 && C.beats[i + 1] <= t) i++;
  const len = (C.beats[i + 1] ?? C.beats[i] + 0.85) - C.beats[i], u = clamp01((t - C.beats[i]) / len);
  const ph = len > 3 ? slow(u) : u;
  const cuff = C.cuff(t), art = LOW + (HIGH - LOW) * pulse(ph);
  const last = C.taps.filter((x) => x <= t).pop() ?? -99, tap = t - last - 0.07 * Math.min(len, 3);
  return { cuff, art, ph, tap, open: ss(-7, 7, art - cuff), shake: tap < 0 || tap > 0.7 ? 0 : Math.exp(-5 * tap) * Math.sin(tap * 48) };
};
// how far the blood has run since t0 (units of x)
export const flowAt = (C: Course, t0: number, t: number) => {
  let q = 0;
  for (let x = t0; x < t; x += 1 / 30) { const n = nowAt(C, x); q += (n.open * (0.25 + 1.35 * pulse(n.ph))) / 30; }
  return q;
};

// ---------------------------------------------------------------- the arm
const CX0 = -1.95, CX1 = -0.45, CUT = 1.0, X0 = -4.6;
const envel = (x: number) => ss(CX0 - 0.12, CX0 + 0.28, x) * (1 - ss(CX1 - 0.28, CX1 + 0.12, x));
const bare = (x: number) => 0.6 + 0.04 * Math.sin((x + 2.6) * 0.9) - 0.06 * ss(0.2, 0.9, x) + 0.03 * Math.exp(-(((x - 1.35) / 0.35) ** 2)) - 0.23 * ss(1.1, 2.25, x);
const dip = (p: number) => 0.13 * ss(0, 150, p);
const armR = (x: number, p: number) => bare(x) - dip(p) * envel(x);
const cuffR = (x: number, p: number) => bare(x) + 0.07 + (0.05 + 0.17 * ss(0, 120, p)) * Math.sqrt(Math.max(0, 1 - ((x - (CX0 + CX1) / 2) / ((CX1 - CX0) / 2)) ** 4));
const step = (p: number) => Math.round(p / 6) * 6;
const surf = (name: string, r: (x: number) => number, x0: number, x1: number, a0: number, a1: number) => once(`sf|${name}`, () => {
  const N = 70, M = 30, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const x = x0 + ((x1 - x0) * i) / N, a = a0 + ((a1 - a0) * j) / M; pos.push(x, Math.cos(a) * r(x), Math.sin(a) * r(x)); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx.reverse()); g.computeVertexNormals();
  return g;
});
const Surf: React.FC<{ name: string; r: (x: number) => number; x0: number; x1: number; a0?: number; a1?: number; mat: THREE.Material; shadow?: boolean }> = ({ name, r, x0, x1, a0 = 0, a1 = Math.PI, mat, shadow = true }) => <mesh geometry={surf(name, r, x0, x1, a0, a1)} material={mat} castShadow={shadow} receiveShadow />;
// a flat cut face between two edges
const slab = (name: string, top: (x: number) => number, bot: (x: number) => number, x0: number, x1: number, d: number) => once(`sl|${name}`, () => {
  const N = 60, xs = Array.from({ length: N + 1 }, (_, i) => x0 + ((x1 - x0) * i) / N);
  const s = new THREE.Shape([...xs.map((x) => new THREE.Vector2(x, top(x))), ...xs.slice().reverse().map((x) => new THREE.Vector2(x, bot(x)))]);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelOffset: -0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 1 });
});
const Slab: React.FC<{ name: string; top: (x: number) => number; bot: (x: number) => number; x0: number; x1: number; z: number; d?: number; mat: THREE.Material }> = ({ name, top, bot, x0, x1, z, d = 0.03, mat }) => <mesh geometry={slab(name, top, bot, x0, x1, d)} position={[0, 0, z]} material={mat} castShadow receiveShadow />;

// ---------------------------------------------------------------- the artery
export const AY = 0.13, AZ = 0.16, AR = 0.17;
const lumen = (x: number, o: number) => 1 - (1 - o) * envel(x) * 0.94;
const wobble = (x: number, s: number) => s * 0.05 * Math.exp(-(((x + 0.4) / 0.32) ** 2));
const artGeo = (o: number, s: number, k: number) => once(`art|${o}|${s}|${k}`, () => {
  const N = 110, M = 22, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const x = X0 + ((1.35 - X0) * i) / N, a = (j / M) * Math.PI * 2, h = lumen(x, o);
    pos.push(x, wobble(x, s) + Math.cos(a) * AR * k * Math.max(0.1 * k, h), Math.sin(a) * AR * k * (1 + 0.4 * (1 - h)));
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
});
const cellGeo = () => once("bpcell", () => new THREE.LatheGeometry([[0, -0.012], [0.03, -0.014], [0.05, -0.024], [0.066, -0.016], [0.071, 0], [0.066, 0.016], [0.05, 0.024], [0.03, 0.014], [0, 0.012]].map(([x, y]) => new THREE.Vector2(x, y)), 22));
export const ArteryIn: React.FC<{ N: Now; run: number }> = ({ N, run }) => {
  const o = Math.round(N.open * 24) / 24, s = Math.round(N.shake * 5) / 5, L = 6.4, z = new THREE.Vector3(0, 0, 1);
  const cells = Array.from({ length: 62 }, (_, i) => {
    const u = (((random(`bpc${i}`) + run / L) % 1) + 1) % 1, x = X0 + 0.2 + u * L, h = lumen(x, o), a = random(`bpa${i}`) * 6.283, q = 0.6 * Math.sqrt(random(`bpq${i}`));
    const push = 0.06 * pulse(N.ph) * (1 - N.open) * (x < CX0 ? 1 : 0);
    const k = x > 1.2 ? 0 : ss(0.12, 0.6, h);
    return new THREE.Matrix4().compose(new THREE.Vector3(x + push, AY + wobble(x, s) + Math.cos(a) * AR * q * h, AZ + Math.sin(a) * AR * q * 0.6 + 0.02), new THREE.Quaternion().setFromAxisAngle(z, random(`bpr${i}`) * 6 + run * 1.5).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.5 + random(`bpt${i}`) * 1.3)), new THREE.Vector3(k, k, k));
  });
  return (
    <>
      <group position={[0, AY, AZ]}>
        <mesh geometry={artGeo(o, s, 1.18)} material={clay("#A92C40", { side: THREE.BackSide, rough: 0.7 })} receiveShadow />
        <mesh geometry={artGeo(o, s, 1)} material={clay("#F0868F", { opacity: 0.34, rough: 0.2, coat: 0.7 })} />
      </group>
      <Inst geo={cellGeo()} mat={clay("#E0233C", { rough: 0.4, emissive: BLOOD, glow: 0.25 })} ms={cells} />
    </>
  );
};

// ---------------------------------------------------------------- the arm, closed (cut 0) or open (cut 1), with the cuff
export const Arm: React.FC<{ N: Now; run: number; cut: number; cuffOn?: number; push?: number }> = ({ N, run, cut, cuffOn = 1, push = 0 }) => {
  const p = step(N.cuff), skin = clay(SKIN, { rough: 0.55 }), sleeve = clay("#58A79B", { rough: 0.8 });
  const front = (c: string, r: number) => (cut <= 0.01 ? clay(c, { rough: r }) : fade(c, 1 - cut, { rough: r }));
  const R = (x: number) => armR(x, p), Cu = (x: number) => cuffR(x, p), PI = Math.PI;
  return (
    <>
      <Surf name={`armb${p}`} r={R} x0={X0} x1={2.3} a0={PI} a1={2 * PI} mat={skin} />
      <Surf name="fore" r={(x) => bare(x)} x0={CUT} x1={2.3} mat={skin} />
      <BigHand at={[2.55, 0, 0]} d={[1, 0.02, 0]} n={[0, 0.25, 1]} s={0.92} left pose="open" />
      {cut < 0.98 ? <Surf name={`armf${p}`} r={R} x0={X0} x1={CUT} mat={front(SKIN, 0.55)} shadow={cut < 0.3} /> : null}
      {cut < 0.98 ? <Surf name="slf" r={(x) => 0.74 - 0.05 * Math.sin((x + 3) * 5)} x0={X0} x1={-2.75} mat={front("#58A79B", 0.8)} shadow={cut < 0.3} /> : null}
      <Surf name="slb" r={(x) => 0.74 - 0.05 * Math.sin((x + 3) * 5)} x0={X0} x1={-2.75} a0={PI} a1={2 * PI} mat={sleeve} />
      {/* cuff */}
      {cuffOn > 0 ? (
        <>
          <Surf name={`cub${p}`} r={Cu} x0={CX0} x1={CX1} a0={PI} a1={2 * PI} mat={clay(NAVY, { rough: 0.75 })} />
          {cut < 0.98 ? (
            <>
              <Surf name={`cuf${p}`} r={Cu} x0={CX0} x1={CX1} mat={front(NAVY, 0.75)} shadow={cut < 0.3} />
              {[CX0 + 0.01, CX1 - 0.01].map((x) => <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} geometry={once("cuh", () => new THREE.TorusGeometry(0.655, 0.05, 12, 60))} material={front("#1F2850", 0.7)} castShadow={cut < 0.3} />)}
              <Surf name={`cul${p}`} r={(x) => Cu(x) + 0.012} x0={-0.85} x1={-0.72} a0={0.35} a1={2.75} mat={front("#8FA3E0", 0.7)} shadow={false} />
            </>
          ) : null}
        </>
      ) : null}
      {/* the open side: skin, fat, muscle, bone, artery */}
      {cut > 0.02 ? (
        <>
          <Slab name={`s0${p}`} top={R} bot={(x) => -R(x)} x0={X0} x1={CUT} z={-0.02} mat={clay("#EDB088", { rough: 0.6 })} />
          <Slab name={`s1${p}`} top={(x) => R(x) - 0.045} bot={(x) => -R(x) + 0.045} x0={X0} x1={CUT} z={0.005} mat={clay("#FFE3AE", { rough: 0.6 })} />
          <Slab name={`s2${p}`} top={(x) => R(x) - 0.11} bot={(x) => -R(x) + 0.1} x0={X0} x1={CUT} z={0.03} mat={clay("#EE9C92", { rough: 0.65 })} />
          {[-0.4, -0.06].map((y, i) => <Seg key={i} a={[X0, y * (1 - dip(p)), 0.07]} b={[CUT - 0.1, y * (1 - dip(p)), 0.07]} r={0.008} mat={clay("#D97F78")} shadow={false} />)}
          <Seg a={[X0, -0.23, 0.05]} b={[0.72, -0.23, 0.05]} r={0.095} mat={clay("#FFF6E3", { rough: 0.5 })} />
          <Ball at={[0.78, -0.23, 0.05]} r={[0.17, 0.15, 0.1]} mat={clay("#FFF6E3", { rough: 0.5 })} />
          <ArteryIn N={N} run={run} />
          {cuffOn > 0 ? [1, -1].map((s) => (
            <group key={s} scale={[1, s, 1]}>
              <Slab name={`c0${p}`} top={Cu} bot={R} x0={CX0} x1={CX1} z={0} d={0.16} mat={clay(NAVY, { rough: 0.75, side: THREE.DoubleSide })} />
              <Slab name={`c1${p}`} top={(x) => Math.max(Cu(x) - 0.06, R(x) + 0.03)} bot={(x) => R(x) + 0.02} x0={CX0 + 0.09} x1={CX1 - 0.09} z={0.17} d={0.02} mat={clay(AIR, { rough: 0.4, side: THREE.DoubleSide })} />
            </group>
          )) : null}
          {push > 0.02 ? [1, -1].map((s) => [-1.62, -1.2, -0.78].map((x) => <Push key={`${s}${x}`} x={x} s={s} y={R(x) + 0.03} L={(0.05 + 0.2 * clamp01(N.cuff / 145)) * push} />)) : null}
        </>
      ) : null}
    </>
  );
};
// the cuff's push: a flat navy arrow into the arm
const Push: React.FC<{ x: number; s: number; y: number; L: number }> = ({ x, s, y, L }) => {
  const m = clay("#16205A", { rough: 0.4, emissive: "#2A3FC0", glow: 0.35 });
  return L < 0.03 ? null : (
    <group position={[x, s * (y - 0.02), 0.26]} rotation={[0, 0, s > 0 ? Math.PI : 0]}>
      <mesh position={[0, -L * 0.35, 0]} material={m}><cylinderGeometry args={[0.035, 0.035, L * 0.8, 16]} /></mesh>
      <mesh position={[0, 0.03, 0]} material={m}><coneGeometry args={[0.085, 0.13, 24]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- the dial: 0 to 300 like the real one
export const dialA = (p: number) => ((-150 + p) * Math.PI) / 180; // clockwise from the top
export const onDial = (at: V3, s: number, p: number, r = 1): V3 => [at[0] + Math.sin(dialA(p)) * r * s, at[1] + Math.cos(dialA(p)) * r * s, at[2] + 0.14 * s];
const face = () => canvasMat("bpdial", 1024, 1024, (g) => {
  g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(512, 512, 508, 0, 7); g.fill();
  g.strokeStyle = "#2B2530"; g.fillStyle = "#2B2530"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let p = 0; p <= 300; p += 5) {
    const a = dialA(p), big = p % 20 === 0, r0 = big ? 400 : p % 10 === 0 ? 425 : 445;
    g.lineWidth = big ? 12 : 6; g.beginPath(); g.moveTo(512 + Math.sin(a) * r0, 512 - Math.cos(a) * r0); g.lineTo(512 + Math.sin(a) * 478, 512 - Math.cos(a) * 478); g.stroke();
    if (big) { g.font = "850 58px NotoArm"; g.fillText(String(p), 512 + Math.sin(a) * 342, 512 - Math.cos(a) * 342); }
  }
  g.font = "750 50px NotoArm"; g.fillStyle = "#6E6676"; g.fillText("mmHg", 512, 690);
});
export const Dial: React.FC<{ at: V3; s?: number; p: number; pins?: [number, number]; twitch?: number }> = ({ at, s = 1, p, pins = [0, 0], twitch = 0 }) => (
  <group position={at} scale={s}>
    <RBox at={[0, -1.02, -0.02]} size={[0.62, 0.42, 0.24]} r={0.09} mat={clay("#2B3150", { rough: 0.5 })} />
    <Seg a={[0, -1.2, 0]} b={[0, -1.36, 0]} r={0.075} mat={metal()} />
    <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#2B3150")} castShadow receiveShadow><cylinderGeometry args={[1.0, 0.94, 0.24, 72]} /></mesh>
    <mesh position={[0, 0, 0.125]} material={face()} receiveShadow><circleGeometry args={[0.95, 72]} /></mesh>
    <mesh position={[0, 0, 0.12]} material={metal("#D5DAE0", { rough: 0.2 })} castShadow><torusGeometry args={[0.97, 0.05, 16, 80]} /></mesh>
    {([[HIGH, pins[0]], [LOW, pins[1]]] as const).map(([v, k]) => k <= 0.02 ? null : (
      <group key={v} rotation={[0, 0, -dialA(v)]}><Ball at={[0, 0.97, 0.17]} r={0.075 * Math.min(1.1, k)} mat={gloss(v === HIGH ? SOUND : "#8E8A99", { emissive: v === HIGH ? SOUND : "#000000", glow: 0.3 })} /></group>
    ))}
    <group rotation={[0, 0, -dialA(p + twitch)]}>
      <Seg a={[0, -0.18, 0.17]} b={[0, 0.72, 0.17]} r={0.03} r2={0.012} mat={gloss("#2B2530", { rough: 0.35 })} />
    </group>
    <Ball at={[0, 0, 0.17]} r={[0.075, 0.075, 0.05]} mat={metal("#C2C8D0")} />
  </group>
);

// ---------------------------------------------------------------- bulb, hoses, stethoscope
const RUBBER = () => gloss("#2A272E", { rough: 0.42, coat: 0.35 });
export const Bulb: React.FC<{ at: V3; rot?: V3; s?: number; squeeze?: number; hiss?: number }> = ({ at, rot = [0, 0, 0], s = 1, squeeze = 0 }) => (
  <group position={at} rotation={rot} scale={s}>
    <group scale={[1 - 0.32 * squeeze, 1 + 0.08 * squeeze, 1 - 0.12 * squeeze]}>
      <Lathe at={[0, 0, 0]} name="bpbulb" pts={[[0, -0.62], [0.13, -0.6], [0.34, -0.42], [0.44, -0.08], [0.4, 0.26], [0.22, 0.52], [0.13, 0.62], [0.12, 0.72], [0, 0.74]]} mat={RUBBER()} />
    </group>
    <Seg a={[0, 0.7, 0]} b={[0, 0.78, 0]} r={0.075} mat={metal("#C9CED6")} />
    <Seg a={[0, -0.6, 0]} b={[0, -0.86, 0]} r={0.085} mat={metal("#D5DAE0", { rough: 0.2 })} />
    <Seg a={[0.05, -0.74, 0]} b={[0.24, -0.74, 0]} r={0.045} mat={metal("#D5DAE0", { rough: 0.2 })} />
    <mesh position={[0.3, -0.74, 0]} rotation={[0, 0, Math.PI / 2]} material={metal("#B9C0C9")} castShadow><cylinderGeometry args={[0.1, 0.1, 0.1, 14]} /></mesh>
  </group>
);
export const Hose: React.FC<{ name: string; pts: V3[]; r?: number }> = ({ name, pts, r = 0.065 }) => <Tube name={name} pts={pts} r={r} mat={RUBBER()} />;
export const BELL: V3 = [0.32, 0.6, 0.16];
const LISTEN: V3[] = [[0.32, 0.86, 0.12], [0.36, 1.2, 0.05], [0.72, 1.42, 0.0], [1.2, 1.3, 0], [1.62, 1.28, 0]];
const LEG = (s: number): V3[] => [[1.62, 1.28, 0], [1.72 + s * 0.12, 1.52, 0], [1.76 + s * 0.42, 1.92, 0], [1.76 + s * 0.46, 2.3, 0]];
// k: the tap on its way from the bell to the ears (0-1; below 0 or above 1: none)
export const Stethoscope: React.FC<{ k?: number; bell?: number }> = ({ k = -1, bell = 1 }) => {
  const blue = gloss("#2F6FE0", { rough: 0.35 }), hot = clay(SOUND, { rough: 0.35, emissive: SOUND, glow: 0.7 });
  return bell <= 0 ? null : (
    <group>
      {bell > 0 ? (
        <>
          <Lathe at={[BELL[0], BELL[1] - 0.03, BELL[2]]} name="bpbell" pts={[[0, 0], [0.25, 0.0], [0.265, 0.03], [0.24, 0.07], [0.12, 0.1], [0.09, 0.2], [0.05, 0.22], [0, 0.22]]} mat={metal("#D5DAE0", { rough: 0.2 })} />
          <Tube name="bplisten" pts={LISTEN} r={0.06} mat={blue} />
          {k > 0 && k < 0.7 ? <Tube name="bplisten" pts={LISTEN} r={0.075} from={k / 0.6 - 0.22} to={k / 0.6} mat={hot} shadow={false} /> : null}
        </>
      ) : null}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube name={`bpleg${s}`} pts={LEG(s)} r={0.055} mat={blue} />
          {k > 0.55 && k < 1.1 ? <Tube name={`bpleg${s}`} pts={LEG(s)} r={0.07} from={(k - 0.6) / 0.4 - 0.25} to={(k - 0.6) / 0.4} mat={hot} shadow={false} /> : null}
          <Tube name={`bpbin${s}`} pts={[[1.76 + s * 0.46, 2.26, 0], [1.76 + s * 0.44, 2.7, 0], [1.76 + s * 0.3, 3.0, 0], [1.76 + s * 0.17, 3.1, 0]]} r={0.032} mat={metal("#D5DAE0", { rough: 0.2 })} />
          <Ball at={[1.76 + s * 0.14, 3.11, 0]} r={[0.095, 0.075, 0.075]} mat={gloss("#FFFFFF")} />
        </group>
      ))}
    </group>
  );
};
// the shake on its way from the artery's wall to the skin (k 0-1)
export const Shake: React.FC<{ k: number; x?: number; to?: V3; s?: number }> = ({ k, x = -0.34, to = BELL, s = 0.62 }) => {
  if (k <= 0 || k >= 1) return null;
  const a: V3 = [x, AY + 0.14, 0.3];
  const e = 1 - (1 - k) ** 1.6;
  return <Arcs at={[a[0] + (to[0] - a[0]) * e * 0.85, a[1] + (to[1] - a[1]) * e * 0.85, 0.34]} dir={[to[0] - a[0], to[1] - a[1], 0]} s={s * (0.65 + 0.5 * k)} k={clamp01(k / 0.08) * clamp01((1 - k) / 0.2)} />;
};
export const Board: React.FC = () => <mesh position={[0, 0, BOARD]} receiveShadow><planeGeometry args={[40, 40]} /><shadowMaterial color="#3E4A55" opacity={0.36} /></mesh>;
