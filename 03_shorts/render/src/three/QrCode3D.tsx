// qr_code: how a phone reads a code with a piece bitten off (03_shorts/qr_code: PLAN.md, script, FACTS.md).
// The code is a bar of dark and white chocolate, and the three big squares of every QR code are its three eyes: a dark ring, a white ring, a pupil of 3 x 3. It is a real code (version 1, level H,
// the text MENU), and the bite is the biggest one that a reader survives (8 of 26 groups). It must never be readable in the film (TikTok does not recommend videos with a QR code): the pupils look about,
// and because that alone was not enough (one reader of two found it in 26 of 606 frames), one square is changed in each group of SPOILT: 13 wrong groups, and the code can repair 8.
// One colour, one meaning: gold = the message, teal = the reserve, green = the phone has read it.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, RBox, Seg, Studio, Tag, Toy, clay, fade, gloss, metal, shotAt } from "./studio";
import type { BrainPose, Face, StudioProps, ToyLook } from "./studio";
import { during, pop } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Inst, rnd } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { BX } from "./parts/merge";
import { Words, canvasMat } from "./parts/paint";
import { Glasses } from "./parts/things";
import { Cuff, Hand, aimHand } from "./parts/toyhand";
import RAW from "../data/qr_code.json";

const DARK = "#3A1F15", LIGHT = "#FBEFD2", MILK = "#8A5433", GOLD = "#F5B921", TEAL = "#1FA79A", GREEN = "#39C46A", PINK = "#EC5A92";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const ramp = (t: number, a: number, d: number) => clamp01((t - a) / d);

const times = (S: Timeline) => ({
  bite: 0.72, phone: S.at("hook", "Բայց"), read: S.at("hook", "կարդաց"), how: S.at("hook", "Ինչպե"), gone: S.at("hook", "չկա"), hookEnd: S.beat("signs").start,
  sig: S.beat("signs").start, n26: S.at("signs", "26"), eight: S.at("signs", "ութական"), n9: S.at("signs", "Բուն"), nine: S.at("signs", "9"), n17: S.at("signs", "17"), res: S.at("signs", "պահեստ"),
  lin: S.beat("line").start, copy: S.at("line", "կրկնօրինակ"), imag: S.at("line", "Պատկերացրու"), two: S.at("line", "երկու", 0), dots: S.at("line", "դարձրու"), draw: S.at("line", "գիծ", 0), more: S.at("line", "ևս"),
  eat: S.beat("eat").start, gulp: S.at("eat", "կեր"), left: S.at("eat", "Մնացած"), again: S.at("eat", "գիծը"), lost: S.at("eat", "կորած"), found: S.at("eat", "տեղում"),
  sam: S.beat("same").start, idea: S.at("same", "սկզբունքը"), lose: S.at("same", "կորցնել"), ate8: S.at("same", "հենց"),
  log: S.beat("logo").start, stick: S.at("logo", "լոգո", 0), room: S.at("logo", "ազատ"), cover: S.at("logo", "փակում"), forgive: S.at("logo", "ներում"),
  eye: S.beat("eyes").start, but: S.at("eyes", "աչքերը"), three: S.at("eyes", "երեք"), know: S.at("eyes", "գտնում"), turn: S.at("eyes", "հասկանում"), up: S.at("eyes", "վերևը"),
  har: S.beat("hara").start, bw: S.at("hara", "գտնեն"), got: S.at("hara", "Գտան"), m: [S.at("hara", "մեկ", 0), S.at("hara", "մեկ", 1), S.at("hara", "երեք"), S.at("hara", "մեկ", 2), S.at("hara", "մեկ", 3)], angle: S.at("hara", "անկյան"),
  fai: S.beat("fail").start, bite2: S.at("fail", "կերավ") + 0.1, blind: S.at("fail", "հեռախոսը"), none: S.at("fail", "գտնում"),
  clo: S.beat("closing").start, finger: S.at("closing", "մատով"), ok: S.at("closing", "կկարդա"), last: S.at("closing", "Միայն"), shut: S.at("closing", "աչքերը"), dont: S.at("closing", "փակիր", 1), end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Sh = ShotOf<Tm>;

// ================================================================ the code: version 1-H, mask 0, "MENU"
const N = 21, U = 0.06;
const BITS = ["111111101000101111111", "100000100000101000001", "101110100001001011101", "101110101110101011101", "101110100010101011101", "100000100110001000001", "111111101010101111111", "000000000101100000000", "001011101110110001001", "000111010100011000010", "010000111110110011111",
  "111101001000001000000", "000100111110000010110", "000000001000000100110", "111111100000101100011", "100000101100001110010", "101110101000110101111", "101110100001010100010", "101110101100001011101", "100000100000010101010", "111111100000010010111"];
const SPOILT = [0, 2, 3, 5, 7, 8, 11, 13, 15, 18, 20, 22, 25];
type Cell = { r: number; c: number; dark: boolean; w: number; j: number; eye: number; inner: boolean };
const EYE: [number, number][] = [[3, 3], [3, 17], [17, 3]]; // the middles of the three eyes
const eyeOf = (r: number, c: number) => (r < 7 && c < 7 ? 0 : r < 7 && c >= 14 ? 1 : r >= 14 && c < 7 ? 2 : -1);
const fixed = (r: number, c: number) => (r < 9 && c < 9) || (r < 9 && c >= N - 8) || (r >= N - 8 && c < 9) || r === 6 || c === 6;
const CELLS: Cell[] = (() => { // the signs in the order of the standard: two columns at a time from the right, up and down
  const w = new Map<number, number>();
  let k = 0, up = true;
  for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const q of [c, c - 1]) if (!fixed(r, q)) w.set(r * N + q, k++); } up = !up; }
  if (k !== 208) throw new Error(`qr_code: ${k} squares instead of 208`);
  return Array.from({ length: N * N }, (_, i) => { const r = Math.floor(i / N), c = i % N, e = eyeOf(r, c), n = w.get(i), [er, ec] = e < 0 ? [0, 0] : EYE[e]; const g = n === undefined ? -1 : Math.floor(n / 8), wrong = SPOILT.includes(g) && (n as number) % 8 === (g * 3) % 8; return { r, c, dark: (BITS[r][c] === "1") !== wrong, w: n === undefined ? -1 : Math.floor(n / 8), j: n === undefined ? 0 : n % 8, eye: e, inner: e >= 0 && Math.abs(r - er) < 3 && Math.abs(c - ec) < 3 }; });
})();
const home = (r: number, c: number): V3 => [(c - 10) * U, (10 - r) * U, 0];
const bitten = (q: { r: number; c: number }) => Math.hypot(q.r - 20.5, q.c - 20.5) < 8.5; // the biggest bite a reader survives
const eyeless = (q: { r: number; c: number }) => Math.hypot(q.r - 2.2, q.c - 18.8) < 6.1;

// ================================================================ the bar
type EyeP = { look: [number, number]; lid?: number; gone?: boolean };
type BarP = { t: number; at?: V3; yaw?: number; tip?: number; spin?: number; s?: number; gone?: (q: Cell) => boolean; move?: (q: Cell) => { p: V3; s?: number } | null; eyes?: EyeP[]; ghost?: (q: Cell) => number; stand?: boolean };
const tileGeo = () => BX(U * 0.93, U * 0.93, 0.045, 0.012), baseGeo = () => BX(U * 1.004, U * 1.004, 0.04);
const LOOK0: EyeP[] = [0, 1, 2].map(() => ({ look: [0.5, -0.4] as [number, number] }));
const at4 = (p: V3, s = 1, sz = s) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion(), new THREE.Vector3(s, s, sz));
const OneEye: React.FC<{ e: EyeP; c: V3; t: number; i: number }> = ({ e, c, t, i }) => {
  const nap = Math.max(0, 1 - Math.abs(((t + i * 0.23) % 3.7) - 1.9) / 0.09), lid = Math.round(Math.max(clamp01(e.lid ?? 0), nap) * 30) / 30, [x, y] = e.look;
  return e.gone ? null : (
    <group position={c}>
      <RBox at={[0, 0, 0.012]} size={[U * 5, U * 5, 0.05]} r={0.02} mat={gloss("#FFF9EC")} />
      <RBox at={[U * 0.92 * x, U * 0.92 * y, 0.042]} size={[U * 2.9, U * 2.9, 0.05]} r={0.022} mat={clay(DARK, { rough: 0.45, coat: 0.25, env: 0.35 })} />
      <Ball at={[U * (0.92 * x + 0.75), U * (0.92 * y + 0.75), 0.07]} r={[0.022, 0.022, 0.008]} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} />
      {lid > 0.03 ? <RBox at={[0, U * 2.5 * (1 - lid) + 0.001, 0.066]} size={[U * 5.1, U * 5.1 * lid, 0.04]} r={0.014} mat={gloss("#A2683F")} /> : null}
    </group>
  );
};
const Bar: React.FC<BarP> = ({ t, at = [0, 0.74, 0], yaw = 0, tip = -0.05, spin = 0, s = 1, gone, move, eyes = LOOK0, ghost, stand = true }) => {
  const dark: THREE.Matrix4[] = [], light: THREE.Matrix4[] = [], base: THREE.Matrix4[] = [], ghosts: THREE.Matrix4[] = [];
  for (const q of CELLS) {
    if (gone?.(q)) { const g = ghost?.(q) ?? 0; if (g > 0.02) ghosts.push(at4(home(q.r, q.c), g)); continue; }
    const m = move?.(q), p = m?.p ?? home(q.r, q.c), k = m?.s ?? 1;
    if (k <= 0.02) continue;
    base.push(at4([p[0], p[1], p[2] - 0.034 * k], k));
    if (!q.inner || eyes[q.eye]?.gone) (q.dark ? dark : light).push(at4(p, k));
  }
  return (
    <group position={at} rotation={[tip, yaw, 0]} scale={s}>
      <group rotation={[0, 0, spin]}>
        <Inst geo={baseGeo()} mat={clay(MILK, { rough: 0.4, coat: 0.4 })} ms={base} shadow />
        <Inst geo={tileGeo()} mat={gloss(DARK, { rough: 0.3 })} ms={dark} shadow />
        <Inst geo={tileGeo()} mat={gloss(LIGHT, { rough: 0.35, coat: 0.5 })} ms={light} shadow />
        {ghosts.length ? <Inst geo={tileGeo()} mat={fade(TEAL, 0.62, { emissive: TEAL, glow: 0.5 })} ms={ghosts} /> : null}
        {move ? null : EYE.map(([r, c], i) => <OneEye key={i} e={eyes[i]} c={home(r, c)} t={t} i={i} />)}
      </group>
      {stand ? <RBox at={[0, -0.69, 0.02]} size={[0.92, 0.11, 0.26]} r={0.03} mat={clay("#B9773F", { rough: 0.7 })} /> : null}
    </group>
  );
};
const Crumbs: React.FC<{ t: number; at: number; p: V3; n?: number; dir?: number; seed: string }> = ({ t, at, p, n = 34, dir = 0.4, seed }) => {
  const q = t - at;
  if (q <= 0 || q > 9) return null;
  const ms = (s: number) => Array.from({ length: n / 2 }, (_, i) => {
    const k = `${seed}${s}${i}`, v: V3 = [rnd(`${k}x`, -1, 1) + dir, rnd(`${k}y`, 0.2, 2.1), rnd(`${k}z`, 0.2, 1.3)], g = 4.6, land = (v[1] + Math.sqrt(v[1] * v[1] + 2 * g * (p[1] - 0.015))) / g, u = Math.min(q, land), z = rnd(`${k}s`, 0.25, 0.75);
    return new THREE.Matrix4().compose(new THREE.Vector3(p[0] + v[0] * u * 0.7, p[1] + v[1] * u - (g * u * u) / 2, p[2] + 0.1 + v[2] * u * 0.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(7 * u * v[0], 5 * u, 6 * u * v[2])), new THREE.Vector3(z, z, z));
  });
  return <><Inst geo={tileGeo()} mat={gloss(DARK)} ms={ms(0)} shadow /><Inst geo={tileGeo()} mat={gloss(LIGHT)} ms={ms(1)} shadow /></>;
};

// ================================================================ the brain with an appetite
const Eater: React.FC<{ at: V3; yaw?: number; open: number; chew?: number; t: number; face?: Face; roll?: number; hop?: number; s?: number; arms?: BrainPose["arms"] }> = ({ at, yaw = -0.55, open, chew = 0, t, face = {}, roll = 0, hop = 0, s = 0.88, arms }) => {
  const ch = chew * (0.5 + 0.5 * Math.sin(t * 15)), o = Math.max(open, 0.28 * ch), big = o > 0.05 || chew > 0.05;
  return (
    <BrainToy at={[at[0], at[1] + hop, at[2]]} yaw={yaw} scale={s} pose={{ roll, hop: 0.012 * Math.sin(t * 3), arms: arms ?? [[-0.46, 0.02 + 0.03 * Math.sin(t * 4), 0.2], [0.46, 0.02 - 0.03 * Math.sin(t * 4), 0.2]], face: { eyes: 1, smile: 0.8, ...face, ...(big ? { open: 0.05 } : {}) } /* the kit's own smile would show inside the big mouth */ }}>
      {big ? <>
        <Ball at={[0, -0.075, 0.245]} r={[0.05 + 0.1 * o, 0.02 + 0.11 * o, 0.06]} mat={gloss("#7A2230")} shadow={false} />
        {o > 0.4 ? <><Ball at={[0, -0.075 - 0.07 * o, 0.272]} r={[0.07 * o, 0.035 * o, 0.045]} mat={clay("#F0708A")} shadow={false} /><RBox at={[0, -0.078 + 0.088 * o, 0.283]} size={[0.13 * o, 0.032, 0.03]} r={0.008} mat={clay("#FFFFFF", { rough: 0.3 })} shadow={false} /></> : null}
      </> : null}
      {chew > 0.05 ? [-1, 1].map((d) => <Ball key={d} at={[d * 0.19, -0.07, 0.17]} r={(0.1 + 0.02 * Math.sin(t * 15 + d)) * Math.min(1, chew * 1.5)} mat={clay("#F59DB8", { rough: 0.5, coat: 0.15 })} />) : null}
      {chew > 0.05 ? [[-0.11, -0.13], [0.1, -0.15], [0.14, -0.06]].map(([x, y]) => <Ball key={x} at={[x, y, 0.262]} r={[0.022, 0.015, 0.008]} mat={gloss(DARK)} shadow={false} />) : null}
    </BrainToy>
  );
};

// ================================================================ the cafe
const WALL = "#86CDBF", WOOD = "#C98B57";
const Cafe: React.FC<{ bare?: boolean; day?: number }> = ({ bare, day = 1 }) => (
  <>
    <RBox at={[0, 1.9, -2.5]} size={[12, 6, 0.1]} r={0.01} mat={clay(WALL, { rough: 0.95 })} shadow={false} />
    <RBox at={[0, 0.25, -2.42]} size={[12, 1.1, 0.08]} r={0.01} mat={clay("#4C9C90", { rough: 0.9 })} shadow={false} />
    <RBox at={[0, 0.82, -2.38]} size={[12, 0.07, 0.12]} r={0.02} mat={clay("#3A8277", { rough: 0.8 })} shadow={false} />
    <RBox at={[0, -0.06, 3.0]} size={[9, 0.12, 9.6]} r={0.04} mat={clay(WOOD, { rough: 0.55, coat: 0.25 })} />
    {[-1.5, -0.6, 0.3, 1.2, 2.1, 3, 3.9, 4.8, 5.7].map((z) => <RBox key={z} at={[0, 0.0015, z]} size={[9, 0.004, 0.014]} r={0.001} mat={clay("#A86E3F", { rough: 0.8 })} shadow={false} />)}
    <RBox at={[0, 0.004, 3.05]} size={[9, 0.008, 1.5]} r={0.003} mat={clay("#FFF3DF", { rough: 0.95 })} />{[2.38, 2.48, 3.62, 3.72].map((z) => <RBox key={z} at={[0, 0.0095, z]} size={[9, 0.004, 0.045]} r={0.001} mat={clay("#E4572E", { rough: 0.95 })} shadow={false} />)}
    {bare ? null : <>
      <RBox at={[-1.25, 2.0, -2.42]} size={[1.25, 1.5, 0.08]} r={0.03} mat={clay("#F4E6CF")} shadow={false} /><RBox at={[-1.25, 2.0, -2.38]} size={[1.08, 1.33, 0.05]} r={0.02} mat={clay("#BFE6F5", { emissive: "#CDEBFA", glow: Math.round(7 * day) / 10 })} shadow={false} /><RBox at={[-1.25, 2.0, -2.35]} size={[0.05, 1.33, 0.05]} r={0.01} mat={clay("#F4E6CF")} shadow={false} /><RBox at={[-1.25, 2.0, -2.35]} size={[1.08, 0.05, 0.05]} r={0.01} mat={clay("#F4E6CF")} shadow={false} />
      <RBox at={[1.75, 1.22, -2.25]} size={[1.5, 0.06, 0.3]} r={0.02} mat={clay("#8C5A33")} shadow={false} />
      {[["#F2C14E", 0.26], ["#E4572E", 0.19], ["#F4E6CF", 0.3], ["#7FB7BE", 0.22], ["#F2A0B5", 0.27]].map(([c, h], i) => <group key={i}><RBox at={[1.18 + i * 0.28, 1.25 + Number(h) / 2, -2.25]} size={[0.17, Number(h), 0.17]} r={0.05} mat={clay(String(c), { rough: 0.5 })} shadow={false} /></group>)}
      <Cup at={[-1.02, 0, 0.55]} />
    </>}
  </>
);
const Cup: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 0.015, 0]} material={gloss("#FFFFFF")} castShadow receiveShadow><cylinderGeometry args={[0.24, 0.17, 0.03, 40]} /></mesh>
    <mesh position={[0, 0.13, 0]} material={gloss("#FFFFFF")} castShadow receiveShadow><cylinderGeometry args={[0.15, 0.1, 0.2, 40]} /></mesh>
    <mesh position={[0, 0.226, 0]} material={gloss("#5A3220")}><cylinderGeometry args={[0.136, 0.136, 0.012, 36]} /></mesh>
    <mesh position={[0.17, 0.13, 0]} material={gloss("#FFFFFF")} castShadow><torusGeometry args={[0.055, 0.016, 12, 28]} /></mesh>
  </group>
);
const SET: Partial<StudioProps> = { at: [0.1, 0.6, 0], area: 2.1, floor: false, bg: WALL, ambient: 0.85, shade: 0.8, keyDir: [2.6, 5.2, 4.8] };

// ================================================================ the phone: drawn flat over the picture, it sees the same bar
type PhoneP = { x?: number; y?: number; w?: number; rot?: number; k: number; on: number; t: number; gone?: (q: Cell) => boolean; menu?: boolean; lost?: boolean; logo?: boolean; spin?: number; lids?: number };
const Phone: React.FC<PhoneP> = ({ x = 540, y = 800, w = 430, rot = -3, k, on, t, gone, menu, lost, logo, spin = 0, lids = 0 }) => {
  if (k <= 0.01) return null;
  const q = 5.6, sx = 100, sy = 178, ok = !lost && t > on, grip = lost ? 1.16 + 0.1 * Math.sin(t * 3.1) : lerp(1.34, 1.06, smooth(ramp(t, on - 0.55, 0.5))), dx = lost ? 24 * Math.sin(t * 2.3) : 0, dy = lost ? 30 * Math.cos(t * 1.7) : 0, h = (q * N * grip) / 2, L = 20;
  const col = ok ? GREEN : "#FFFFFF", page = menu ? smooth(ramp(t, on + 0.3, 0.35)) : 0, line = (((t * 0.9) % 2) + 2) % 2, laser = line < 1 ? line : 2 - line;
  const corner = (a: number, b: number) => <path key={`${a}${b}`} d={`M${a * h} ${b * (h - L)} V${b * h} H${a * (h - L)}`} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - w + (1 - k) * 1500, width: w, height: w * 2, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 22px 26px rgba(20,12,8,0.45))" }}>
      <svg width={w} height={w * 2} viewBox="0 0 200 400" style={{ display: "block", overflow: "visible" }}>
        <rect x={0} y={0} width={200} height={400} rx={30} fill="#1D1A20" /><clipPath id={`scr${x}`}><rect x={9} y={9} width={182} height={382} rx={23} /></clipPath>
        <g clipPath={`url(#scr${x})`}>
          <rect x={9} y={9} width={182} height={382} fill="#2F6E67" /><rect x={9} y={275} width={182} height={130} fill="#B77B49" />
          <g transform={`translate(${sx},${sy}) rotate(${(-spin * 180) / Math.PI})`}>
            <rect x={-q * 10.5 - 3} y={-q * 10.5 - 3} width={q * N + 6} height={q * N + 6} rx={4} fill={MILK} opacity={gone ? 0 : 1} />
            {CELLS.filter((c) => !gone?.(c)).map((c) => <rect key={c.r * N + c.c} x={(c.c - 10.5) * q} y={(c.r - 10.5) * q} width={q * 0.96} height={q * 0.96} rx={0.9} fill={c.dark ? DARK : LIGHT} />)}
            {EYE.map(([r, c], i) => gone?.({ r, c } as Cell) ? null : <g key={i} transform={`translate(${(c - 10) * q},${(r - 10) * q})`}><rect x={-q * 2.5} y={-q * 2.5} width={q * 5} height={q * 5} rx={2} fill="#FFF9EC" /><rect x={-q * 1.45 + 2.6 * Math.sin(t * 1.3 + 1)} y={-q * 1.45 + 2.4} width={q * 2.9} height={q * 2.9} rx={2.4} fill={DARK} />{lids > 0.03 ? <rect x={-q * 2.5} y={-q * 2.5} width={q * 5} height={q * 5 * lids} rx={2} fill="#A2683F" /> : null}</g>)}
            {logo ? <><circle r={q * 2.9} fill="#FFF6E4" stroke="#D7263D" strokeWidth={2.2} /><path d="M-7 -2 H6 Q6 9 -0.5 9 Q-7 9 -7 -2 Z" fill="#D7263D" /></> : null}
          </g>
          <g transform={`translate(${sx + dx},${sy + dy}) rotate(${(-spin * 180) / Math.PI})`}>{[-1, 1].flatMap((a) => [-1, 1].map((b) => corner(a, b)))}{ok ? null : <rect x={-h + 6} y={lerp(-h + 8, h - 8, laser) - 1.5} width={2 * h - 12} height={3} rx={1.5} fill={lost ? "#FF6B5E" : "#FFFFFF"} opacity={0.85} />}</g>
          {ok ? <g transform={`translate(${sx},322) scale(${pop(t, on)})`}><circle r={29} fill={GREEN} /><path d="M-13 1 L-4 11 L14 -10" stroke="#FFFFFF" strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g> : lost ? <g transform={`translate(${sx},322)`}><circle r={29} fill="#FF6B5E" /><text y={15} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#FFFFFF">?</text></g> : null}
          {page > 0.01 ? <g transform={`translate(0,${(1 - page) * 400})`}>
            <rect x={9} y={9} width={182} height={382} fill="#FFF7EA" /><rect x={9} y={9} width={182} height={74} fill={TEAL} /><text x={100} y={62} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={27} fill="#FFFFFF">ՄԵՆՅՈՒ</text>
            {([["Սուրճ", "900"], ["Գաթա", "1000"], ["Թեյ", "700"], ["Շոկոլադ", "կերել են"]] as const).map(([a, b], j) => <g key={a} transform={`translate(0,${128 + j * 62})`} opacity={ramp(t, on + 0.5 + 0.07 * j, 0.15)}><text x={22} y={0} fontFamily={FONT} fontWeight={850} fontSize={j === 3 ? 18 : 22} fill="#2E2933">{a}</text><text x={178} y={0} textAnchor="end" fontFamily={FONT} fontWeight={850} fontSize={j === 3 ? 14 : 21} fill={j === 3 ? "#D7263D" : TEAL}>{b}</text>{j === 3 ? <path d="M19 -6 H105" stroke="#D7263D" strokeWidth={4} strokeLinecap="round" /> : null}<path d="M22 20 H178" stroke="#E5D6BE" strokeWidth={2} /></g>)}
          </g> : null}
        </g>
        <rect x={72} y={17} width={56} height={13} rx={6.5} fill="#1D1A20" />
      </svg>
    </div>
  );
};

// ================================================================ the shots
const look3 = (x: number, y: number, lid = 0): EyeP[] => [0, 1, 2].map(() => ({ look: [x, y] as [number, number], lid }));
const MOUTH: V3 = [0.5, 0.36, 0.1]; // the corner without an eye
const Hook: Sh = ({ t, T }) => {
  const go = smooth((t - T.bite + 0.42) / 0.42), back = smooth((t - T.bite - 0.05) / 0.5), ate = t >= T.bite, x = lerp(lerp(1.06, 0.84, go), 1.14, back), up = smooth((t - T.phone + 0.15) / 0.55) * (1 - smooth((t - T.gone + 1.15) / 0.45));
  const open = ate ? 0 : lerp(0.72 + 0.1 * Math.sin(t * 5), 1.15, go), scared = ramp(t, T.bite - 0.5, 0.25), q = ramp(t, T.gone - 0.8, 0.3);
  const view = shotAt(t, [{ at: 0, c: [0.24, 0.74, 0], h: 1.8, yaw: -0.05, pitch: 0.09 }, { at: 0.25, dur: 0.45, c: [0.33, 0.66, 0], h: 1.58, yaw: 0.02, pitch: 0.08 }, { at: T.bite + 0.5, dur: 1.0, c: [0.24, 0.74, 0], h: 1.84, yaw: 0.06, pitch: 0.09 }, { at: T.gone - 1.2, dur: 1.0, c: [0.16, 0.64, 0], h: 1.55, yaw: 0.1, pitch: 0.07 }]);
  const eyes: EyeP[] = ate ? (t < T.how ? look3(0.9, -0.9, 0) : look3(0.75 * Math.sin(t * 1.9), -0.5, 0.15)) : look3(lerp(-0.55 + 0.3 * Math.sin(t * 2.1), 0.95, scared), lerp(0.3, -0.7, scared), 0.25 * (1 - scared));
  return (
    <>
      <Studio view={view} {...SET}>
        <Cafe />
        <Bar t={t} gone={ate ? bitten : undefined} eyes={eyes} spin={ate ? 0.03 * Math.exp(-(t - T.bite) * 5) * Math.sin((t - T.bite) * 40) : 0} ghost={(c) => (q > 0 ? 0.55 * q * (0.6 + 0.4 * Math.sin(t * 5 + c.r * 0.5 + c.c * 0.4)) : 0)} />
        <Eater t={t} at={[x, 0, 0.22]} yaw={lerp(-0.75, -0.3, back)} open={open} chew={ate ? 1 - ramp(t, T.how + 1.2, 0.6) : 0} roll={0.12 * go * (1 - back)} face={{ look: [-0.6, 0], brow: 0.5, smile: 1, eyes: ate && back > 0.6 && t < T.phone ? 0.12 : 1 }} />
        <Crumbs t={t} at={T.bite} p={MOUTH} seed="a" />
      </Studio>
      <Phone t={t} k={up} on={T.read} gone={bitten} menu />
      <Tag p={[0.42, 0.34, 0.1]} view={view} on={pop(t, T.gone - 0.2)} size={74} bg="#FFD43B">?</Tag>
    </>
  );
};

// 26 signs: each of eight squares; nine of them carry the message, seventeen are the reserve
const slotOf = (w: number): V3 => { const i = w < 9 ? w : w - 9, row = Math.floor(i / 5), n = w < 9 ? (row ? 4 : 5) : row < 3 ? 5 : 2; return [((i % 5) - (n - 1) / 2) * 0.29, (w < 9 ? 0.5 : -0.02) - row * 0.165, 0.12]; };
const Signs: Sh = ({ t, T }) => {
  const lift = smooth((t - T.eight + 0.25) / 0.45) * (1 - smooth((t - T.n9 + 0.35) / 0.45)), out = (w: number) => smooth((t - T.n26 - 0.1 - w * 0.035) / 0.75), W0 = 4, count = Math.min(26, Math.max(0, Math.floor((t - T.n26 - 0.1) / 0.035)));
  const gold = (w: number) => pop(t, T.n9 + 0.06 * w), teal = (w: number) => pop(t, T.n17 + 0.03 * (w - 9)), away = smooth((t - T.n26 + 0.1) / 0.6);
  const view = shotAt(t, [{ at: T.sig, c: [0, 0.76, 0], h: 1.62, yaw: 0.16, pitch: 0.06 }, { at: T.sig + 0.05, dur: T.n26 - T.sig, c: [0, 0.76, 0], h: 1.55, yaw: 0.05, pitch: 0.06 }, { at: T.n26 - 0.1, dur: 1.2, c: [0, 0.74, 0], h: 1.5, yaw: -0.05, pitch: 0.05 }, { at: T.n17 - 0.2, dur: 2.5, c: [0.06, 0.72, 0], h: 1.46, yaw: 0.05, pitch: 0.05 }]);
  const move = (q: Cell): { p: V3; s?: number } => {
    const h = home(q.r, q.c);
    if (q.w < 0) return { p: [h[0] * (1 + 0.5 * away), h[1] * (1 + 0.5 * away), h[2] - 0.5 * away], s: 1 - away };
    const cell: V3 = [((q.j % 4) - 1.5) * U, (0.5 - Math.floor(q.j / 4)) * U, 0];
    const k = out(q.w), s = slotOf(q.w);
    if (q.w === W0 && lift > 0) { const z = lerp(1, 2.9, lift); return { p: [lerp(s[0], 0, lift) + cell[0] * z, lerp(s[1], 0.06, lift) + cell[1] * z, lerp(s[2], 0.5, lift)], s: z }; }
    return { p: [lerp(h[0], s[0] + cell[0], k), lerp(h[1], s[1] + cell[1], k), lerp(0, s[2], k) + 0.35 * Math.sin(Math.PI * k)] };
  };
  const flat = t > T.n26 - 0.15, sneak = smooth((t - T.res + 0.3) / 0.6);
  return (
    <>
      <Studio view={view} {...SET} at={[0, 0.7, 0]}>
        <Cafe bare />
        <Bar t={t} move={flat ? move : undefined} stand={t < T.n26} eyes={look3(0.6 * Math.sin(t * 1.7), 0.5)} />
        {flat && away < 1 ? <group position={[0, 0.74, 0]} rotation={[-0.05, 0, 0]}>{EYE.map(([r, c], i) => { const h = home(r, c); return <group key={i} position={[h[0] * 0.5 * away, h[1] * 0.5 * away, -0.5 * away]} scale={Math.max(0.001, 1 - away)}><OneEye e={{ look: [lerp(0.6 * Math.sin(t * 1.7), 0.3, lift), -0.7 * lift + 0.5 * (1 - lift)] }} c={h} t={t} i={i} /></group>; })}</group> : null}
        <group position={[0, 0.74, 0]} rotation={[-0.05, 0, 0]}>{Array.from({ length: 26 }, (_, w) => { const k = Math.min(1.08, w < 9 ? gold(w) : teal(w)), s = slotOf(w); return k <= 0.02 ? null : <RBox key={w} at={[s[0], s[1], s[2] - 0.05]} size={[0.276 * k, 0.152 * Math.min(1, k), 0.04]} r={0.016} mat={w < 9 ? metal(GOLD, { rough: 0.25 }) : gloss(TEAL)} />; })}</group>
        {sneak > 0.01 ? <Eater t={t} at={[lerp(1.7, 0.98, sneak), 0, 0.3]} open={0.5 * sneak} yaw={-0.7} face={{ look: [-0.8, -0.2], brow: 0.6 }} s={0.72} /> : null}
      </Studio>
      <Tag x={540} y={236} on={t < T.nine - 0.1 ? pop(t, T.n26) : 0} size={62} bg="#FFFFFF">{t > T.eight - 0.1 ? "26 խումբ, 8-ական" : `${Math.max(1, count)} խումբ`}</Tag>
      <Tag x={540} y={236} on={pop(t, T.nine - 0.1)} size={60} bg="#FFE27A">9 խումբ՝ գրվածը</Tag>
      <Tag p={[0, 0.898, 0.15]} view={view} on={t < T.copy - 0.1 ? pop(t, T.n17 - 0.05) : 0} size={46} bg="#8FE0D5">17 խումբ՝ պահեստ</Tag>
      <Tag p={[0, 0.898, 0.15]} view={view} on={pop(t, T.copy - 0.1)} size={46} bg="#FF8A7A">կրկնօրինակ չէ</Tag>
    </>
  );
};

// two numbers, a straight line, two spare points
const BX0 = [-0.48, -0.16, 0.16, 0.48], VAL = [2, 3, 4, 5], yOf = (v: number) => 0.16 + v * 0.2;
const Board: React.FC = () => (
  <>
    <RBox at={[0, 0.78, -0.06]} size={[1.42, 1.38, 0.07]} r={0.03} mat={clay("#FFF6E4", { rough: 0.9 })} /><RBox at={[0, 0.78, -0.1]} size={[1.52, 1.48, 0.07]} r={0.04} mat={clay("#8C5A33", { rough: 0.7 })} />
    {[1, 2, 3, 4, 5, 6].map((v) => <RBox key={v} at={[0, yOf(v), -0.022]} size={[1.3, 0.008, 0.006]} r={0.002} mat={clay("#D9C7A8")} shadow={false} />)}
    {BX0.map((x) => <RBox key={x} at={[x, 0.78, -0.02]} size={[0.012, 1.2, 0.006]} r={0.002} mat={clay("#CDB891")} shadow={false} />)}
  </>
);
const Sweet: React.FC<{ i: number; k: number; ghost?: boolean; dy?: number; home?: number; t?: number }> = ({ i, k, ghost, dy = 0, home: q = 1, t = 0 }) => k <= 0.02 ? null : ( // home 0: big, in the middle of the board; 1: at its place
  <group position={[lerp(i ? 0.27 : -0.27, BX0[i], q), lerp(0.8 + 0.02 * Math.sin(t * 4 + i * 2), yOf(VAL[i]), q) + dy + 0.16 * Math.sin(Math.PI * q), lerp(0.22, 0.06, q)]} scale={k * lerp(2.3, 1, q)}>
    <Ball at={[0, 0, 0]} r={[0.092, 0.092, 0.06]} mat={ghost ? fade(i < 2 ? GOLD : TEAL, 0.55, { emissive: i < 2 ? GOLD : TEAL, glow: 0.4 }) : gloss(i < 2 ? GOLD : TEAL)} shadow={!ghost} />
    <Words at={[0, -0.002, 0.066]} h={0.105} color={i < 2 ? "#3A1F15" : "#FFFFFF"}>{String(VAL[i])}</Words>
  </group>
);
const Line: Sh = ({ t, T }) => {
  const eat = t > T.eat - 0.1, view = shotAt(t, [{ at: T.imag - 1, c: [0, 0.8, 0], h: 1.72, yaw: 0.14, pitch: 0.05 }, { at: T.imag, dur: 6, c: [0, 0.8, 0], h: 1.6, yaw: -0.04, pitch: 0.05 }, { at: T.eat - 0.2, dur: 1.0, c: [0.12, 0.78, 0], h: 1.72, yaw: 0.02, pitch: 0.05 }, { at: T.left, dur: 2.5, c: [0.16, 0.8, 0], h: 1.72, yaw: 0.06, pitch: 0.05 }]);
  const e1 = T.gulp - 0.55, e2 = T.gulp + 0.12, gone1 = t > e1, gone2 = t > e2, kIn = (i: number) => pop(t, [T.two - 0.1, T.two + 0.25, T.more + 0.05, T.more + 0.35][i]), put = (i: number) => (i < 2 ? smooth((t - T.dots - 0.1 - 0.18 * i) / 0.55) : 1);
  const d1 = smooth((t - T.draw + 0.15) / 0.6), fall = smooth((t - e2 - 0.1) / 0.45), d2 = smooth((t - T.again + 0.35) / 0.55), a: V3 = [-0.66, yOf(2) - 0.1125, 0.02], b: V3 = [0.66, yOf(5) + 0.1125, 0.02];
  const P = (k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), 0.02];
  // the brain: from the right, takes the 5, then the gold 3
  const s1 = smooth((t - e1 + 0.6) / 0.5), s2 = smooth((t - e1 - 0.08) / 0.5), s3 = smooth((t - e2 - 0.25) / 0.6), bx = lerp(lerp(lerp(1.5, 0.74, s1), 0.2, s2), 1.0, s3), jump = 0.44 * Math.sin(Math.PI * clamp01((t - e1 + 0.5) / 0.95)) + 0.1 * bump(t, e2 - 0.3, 0.5);
  const biting = Math.max(bump(t, e1 - 0.45, 0.5), bump(t, e2 - 0.4, 0.45));
  return (
    <>
      <Studio view={view} {...SET}>
        <Cafe bare />
        <Board />
        {d1 > 0.01 && fall < 1 ? <group position={[0, -0.9 * fall * fall, 0.25 * fall]} rotation={[0, 0, -0.5 * fall]}><Seg a={a} b={P(Math.max(0.02, d1))} r={0.019} mat={gloss(PINK)} /></group> : null}
        {d2 > 0.01 ? <Seg a={a} b={P(Math.max(0.02, d2))} r={0.019} mat={gloss(PINK)} /> : null}
        {[0, 1, 2, 3].map((i) => <Sweet key={i} i={i} t={t} home={put(i)} k={(i === 3 && gone1) || (i === 1 && gone2) ? 0 : Math.min(1.1, kIn(i))} dy={i < 2 ? 0 : 0.3 * (1 - clamp01(kIn(i)))} />)}
        <Sweet i={3} ghost k={pop(t, T.lost - 0.1)} /><Sweet i={1} ghost={t < T.found - 0.1} k={pop(t, T.lost + 0.15) * (1 + 0.25 * bump(t, T.found - 0.12, 0.5))} />
        {eat ? <Eater t={t} at={[bx, 0, 0.5]} yaw={lerp(-0.7, 0.15, s3)} open={0.25 + 0.9 * biting} chew={s3 > 0.1 ? 1 - ramp(t, T.again, 0.5) : 0} hop={jump} face={{ look: [-0.5, 0.5], brow: 0.5 }} s={0.8} /> : null}
      </Studio>
      <Tag x={540} y={236} on={during(t, T.two - 0.15, T.more - 0.15, 0.2)} size={60} bg="#FFE27A">Պահում ենք՝ 2 և 3</Tag>
      <Tag x={540} y={236} on={during(t, T.more, T.eat - 0.1, 0.2)} size={60} bg="#8FE0D5">+ 2 պահեստային կետ</Tag>
      <Tag x={540} y={236} on={pop(t, T.found - 0.15)} size={66} bg="#FFE27A">Գտանք՝ 2 և 3</Tag>
    </>
  );
};

// the same sum for the bar: the eight groups it has lost come back
const LOST8 = [...new Set(CELLS.filter((q) => bitten(q) && q.w >= 0).map((q) => q.w))].sort((x, y) => x - y);
if (LOST8.length !== 8) throw new Error(`qr_code: the bite touches ${LOST8.length} groups, not 8`);
const Same: Sh = ({ t, T }) => {
  const view = shotAt(t, [{ at: T.sam, c: [0.1, 0.72, 0], h: 1.65, yaw: -0.14, pitch: 0.07 }, { at: T.sam + 0.05, dur: 4, c: [0.14, 0.66, 0], h: 1.4, yaw: 0.06, pitch: 0.06 }, { at: T.ate8 - 0.8, dur: 0.8, c: [0.36, 0.66, 0], h: 1.66, yaw: 0.02, pitch: 0.07 }]);
  const at8 = (w: number) => T.lose - 0.1 + LOST8.indexOf(w) * 0.13, n = LOST8.filter((w) => t >= at8(w)).length, flash = bump(t, T.ate8 - 0.05, 0.6);
  return (
    <>
      <Studio view={view} {...SET}>
        <Cafe />
        <Bar t={t} gone={bitten} ghost={(q) => pop(t, at8(q.w)) * (1 - 0.35 * flash)} eyes={look3(0.85, -0.75, 0.3 * (1 - ramp(t, T.idea, 0.5)))} />
        <Eater t={t} at={[1.08, 0, 0.2]} yaw={t > T.ate8 ? -0.1 : -0.5} open={0} face={{ look: t > T.ate8 ? [0.5, 0.9] : [-0.7, 0], brow: t > T.ate8 ? 1.2 : 0.6, worry: t > T.ate8 ? 0.8 : 0, smile: t > T.ate8 ? 0.25 : 0.7 }} />
      </Studio>
      <Tag x={540} y={236} on={n ? pop(t, T.lose - 0.1) : 0} size={64} bg="#FFFFFF">{`${Math.max(1, n)} խումբ`}</Tag>
    </>
  );
};

// a logo is a polite bite
const logoMat = () => canvasMat("qr-logo", 512, 512, (g) => {
  g.fillStyle = "#FFF6E4"; g.fillRect(0, 0, 512, 512); g.lineWidth = 26; g.strokeStyle = "#D7263D"; g.beginPath(); g.arc(256, 256, 226, 0, 7); g.stroke();
  g.fillStyle = "#D7263D"; g.beginPath(); g.moveTo(140, 236); g.lineTo(330, 236); g.quadraticCurveTo(326, 380, 236, 380); g.quadraticCurveTo(146, 380, 140, 236); g.fill();
  g.lineWidth = 22; g.beginPath(); g.arc(336, 290, 38, -1.4, 1.7); g.stroke(); g.lineCap = "round"; for (const x of [186, 236, 286]) { g.beginPath(); g.moveTo(x, 200); g.bezierCurveTo(x - 30, 170, x + 30, 150, x, 112); g.stroke(); }
});
const BigHandIn: React.FC<{ at: V3; dir: V3; pose: "flat" | "point" | "open"; s?: number; sleeve?: string; up?: V3 }> = ({ at, dir, pose, s = 2.3, sleeve = "#F2C14E", up = [0, 0, 1] }) => {
  const d = new THREE.Vector3(...dir).normalize(), w = (k: number): V3 => [at[0] - d.x * k, at[1] - d.y * k, at[2] - d.z * k];
  return <><Hand at={at} q={aimHand([d.x, d.y, d.z], up)} pose={pose} scale={s} /><Cuff at={w(0.1 * s)} dir={[d.x, d.y, d.z]} color="#FFFFFF" r={0.05 * s} /><Seg a={w(0.11 * s)} b={w(1.1 * s)} r={0.052 * s} mat={clay(sleeve, { rough: 0.85 })} /></>;
};
const Logo: Sh = ({ t, T }) => {
  const come = smooth((t - T.stick + 0.75) / 0.6), press = t > T.stick + 0.05, leave = smooth((t - T.stick - 0.35) / 0.7), x = lerp(lerp(1.5, 0.2, come), 1.7, leave), y = lerp(lerp(1.15, 0.7, come), 1.0, leave), z = lerp(0.5, press ? 0.13 : 0.24, come), sigh = ramp(t, T.forgive - 0.3, 0.4), nod = 0.05 * bump(t, T.forgive, 0.7);
  const view = shotAt(t, [{ at: T.log, c: [0.08, 0.76, 0], h: 1.72, yaw: -0.1, pitch: 0.07 }, { at: T.log + 0.05, dur: 4, c: [0, 0.74, 0], h: 1.5, yaw: 0.06, pitch: 0.06 }, { at: T.room - 0.2, dur: 1.2, c: [0, 0.74, 0], h: 1.28, yaw: -0.05, pitch: 0.05 }, { at: T.cover, dur: 2, c: [0.1, 0.72, 0], h: 1.62, yaw: 0.05, pitch: 0.06 }]);
  const under = during(t, T.room - 0.1, T.cover + 0.5, 0.3), cross: EyeP[] = [{ look: [0.95, -0.95], lid: 0.5 * sigh }, { look: [-0.95, -0.95], lid: 0.5 * sigh }, { look: [0.95, 0.95], lid: 0.5 * sigh }];
  return (
    <>
      <Studio view={view} {...SET}>
        <Cafe />
        <Bar t={t} tip={-0.05 + nod} eyes={come > 0.3 ? cross : look3(0.7 * Math.sin(t * 2), 0.2)} />
        {come > 0.01 ? <group position={press ? [0, 0.74, 0.045 + 0.34 * under] : [x - 0.2, y + 0.04, z - 0.03]} rotation={[-0.05 + nod, 0.5 * under, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFF6E4")} castShadow><cylinderGeometry args={[0.172, 0.172, 0.018, 56]} /></mesh><mesh position={[0, 0, 0.0095]} material={logoMat()}><circleGeometry args={[0.169, 56]} /></mesh></group> : null}
        {leave < 1 && come > 0.01 ? <BigHandIn at={[x + 0.16, y - 0.06, z + 0.06]} dir={[-0.94, 0.3, -0.12]} pose="flat" /> : null}
      </Studio>
      <Tag x={540} y={236} on={during(t, T.room - 0.15, T.cover + 0.3, 0.2)} size={58} bg="#FFFFFF">տակն էլ է կոդ</Tag>
      <Phone t={t} x={858} y={1010} w={212} rot={5} k={smooth((t - T.cover - 0.1) / 0.5)} on={T.forgive} logo />
    </>
  );
};

// the eyes: where the code is and which way is up
const L3: React.FC<{ h: number; z: number; mat: THREE.Material }> = ({ h, z, mat }) => <>{[-1, 1].flatMap((a) => [-1, 1].map((b) => <group key={`${a}${b}`}><Seg a={[a * h, b * h, z]} b={[a * (h - 0.16), b * h, z]} r={0.016} mat={mat} /><Seg a={[a * h, b * h, z]} b={[a * h, b * (h - 0.16), z]} r={0.016} mat={mat} /></group>))}</>;
const Eyes: Sh = ({ t, T }) => {
  const turn = smooth((t - T.turn + 0.3) / 0.8) * 1.25 + smooth((t - T.turn - 0.75) / 0.9) * 0.95, grab = smooth((t - T.know + 0.4) / 0.5), lag = smooth((t - T.turn + 0.15) / 0.8) * 1.25 + smooth((t - T.turn - 0.9) / 0.9) * 0.95;
  const view = shotAt(t, [{ at: T.eye, c: [0, 0.9, 0], h: 1.2, yaw: 0.12, pitch: 0.05 }, { at: T.but - 0.1, dur: 0.7, c: [0, 0.84, 0], h: 1.5, yaw: 0, pitch: 0.05 }, { at: T.turn - 0.4, dur: 1, c: [0.06, 0.8, 0], h: 1.9, yaw: -0.05, pitch: 0.04 }]);
  const wide = t > T.but - 0.1, ring = (i: number) => pop(t, T.three + 0.17 * i) * (1 - ramp(t, T.know + 0.2, 0.3)), ok = t > T.know + 0.1;
  const dir = -turn, lk = (i: number): [number, number] => { const a = 1.2 * t + i * 2.1, v: [number, number] = wide && t < T.know ? [0.15, 0.9 - 0.3 * i] : [0.7 * Math.cos(a), 0.7 * Math.sin(a)]; return v; };
  return (
    <>
      <Studio view={view} {...SET} at={[0, 0.8, 0]}>
        <Cafe bare />
        <Bar t={t} at={[0, 0.86, 0]} spin={dir} stand={false} tip={-0.02} eyes={[0, 1, 2].map((i) => ({ look: lk(i), lid: wide ? 0 : 0.45 }))} />
        <group position={[0, 0.86, 0]} rotation={[-0.02, 0, dir]}>
          {EYE.map(([r, c], i) => { const k = ring(i), h = home(r, c), a = U * 4.1 * Math.min(1.1, k); return k <= 0.02 ? null : <group key={i} position={[h[0], h[1], 0.06]}>{([[0, a, 1, 0], [0, -a, 1, 0], [a, 0, 0, 1], [-a, 0, 0, 1]] as const).map(([x, y, dx, dy], j) => <Seg key={j} a={[x - dx * a, y - dy * a, 0]} b={[x + dx * a, y + dy * a, 0]} r={0.014} mat={clay(PINK, { emissive: PINK, glow: 0.4 })} />)}</group>; })}
          {t > T.turn - 0.3 ? <group scale={Math.max(0.001, Math.min(1.05, pop(t, T.turn - 0.2)))}><Seg a={[0, 0.72, 0.05]} b={[0, 0.92, 0.05]} r={0.04} mat={gloss(GOLD)} /><mesh position={[0, 1.0, 0.05]} material={gloss(GOLD)} castShadow><coneGeometry args={[0.12, 0.2, 32]} /></mesh></group> : null}
        </group>
        {grab > 0.02 ? <group position={[0, 0.86, 0]} rotation={[-0.02, 0, -lag]}><L3 h={lerp(1.0, 0.7, grab)} z={0.1} mat={clay(ok ? GREEN : "#FFFFFF", { emissive: ok ? GREEN : "#FFFFFF", glow: 0.5 })} /></group> : null}
      </Studio>
      <Tag x={540} y={236} on={during(t, T.but - 0.1, T.know - 0.1, 0.2)} size={64} bg="#FFFFFF">3 աչք</Tag>
      <Tag x={540} y={236} on={during(t, T.know, T.turn - 0.1, 0.2)} size={58} bg="#BDF0CB">գտավ կոդը</Tag>
      <Tag p={[1.12 * Math.sin(turn), 0.86 + 1.12 * Math.cos(turn), 0.05]} view={view} dy={66} dx={-46} on={pop(t, T.up - 0.35)} size={56} bg="#FFE27A">վերև</Tag>
    </>
  );
};

// the man who looked for the rarest pattern in print
const HARA: ToyLook = { top: "#F4F6F9", legs: "#3F4A5E", hair: "#1E1A1F", style: "short", logo: false, sleeve: "#F4F6F9" };
const PAPERS = ["#E4572E", "#F2C14E", "#7FB7BE", "#F2A0B5", "#FFFFFF", "#9AC1A1", "#C9ADDB"];
const Hara: Sh = ({ t, T }) => {
  const q = (t - T.har) / 0.42, n = Math.floor(Math.max(0, q)), u = Math.max(0, q) - n, day = 0.5 + 0.5 * Math.cos((t - T.har) * 4.2), view = shotAt(t, [{ at: T.har, c: [0, 1.12, 0], h: 1.75, yaw: 0.16, pitch: 0.1 }, { at: T.har + 0.05, dur: T.bw - T.har, c: [0, 1.1, 0], h: 1.5, yaw: -0.08, pitch: 0.1 }, { at: T.bw - 0.5, dur: 0.9, c: [0, 1.36, 0], h: 1.42, yaw: 0.03, pitch: 0.06 }]);
  const hx = 0.14 + 0.05 * Math.sin(t * 3), pile = (x: number, z: number, m: number, s: string) => Array.from({ length: m }, (_, i) => <RBox key={`${s}${i}`} at={[x + rnd(`${s}x${i}`, -0.02, 0.02), 0.755 + i * 0.03, z]} size={[0.3, 0.027, 0.22]} r={0.006} rot={[0, rnd(`${s}r${i}`, -0.15, 0.15), 0]} mat={clay(PAPERS[(i * 3 + s.length) % 7], { rough: 0.7 })} />);
  return (
    <Studio view={view} {...SET} at={[0, 0.9, 0]} bg="#C9B592">
      <RBox at={[0, 1.9, -1.6]} size={[9, 6, 0.1]} r={0.01} mat={clay("#CDBA96", { rough: 0.95 })} shadow={false} />
      <RBox at={[0.95, 1.75, -1.54]} size={[0.72, 0.8, 0.05]} r={0.02} mat={clay("#FFFFFF")} shadow={false} /><RBox at={[0.95, 1.75, -1.5]} size={[0.62, 0.7, 0.04]} r={0.01} mat={clay(day > 0.5 ? "#BFE6F5" : "#22304F", { emissive: day > 0.5 ? "#CDEBFA" : "#22304F", glow: 0.6 })} shadow={false} />{day <= 0.5 ? <Ball at={[1.08, 1.92, -1.47]} r={[0.06, 0.06, 0.01]} mat={clay("#FFF3C4", { emissive: "#FFF3C4", glow: 0.8 })} shadow={false} /> : null}
      <RBox at={[0, 0.71, 0.45]} size={[2.6, 0.06, 0.95]} r={0.02} mat={clay("#9C6B43", { rough: 0.6 })} /><RBox at={[0, 0.34, 0.86]} size={[2.5, 0.7, 0.05]} r={0.01} mat={clay("#85573A", { rough: 0.7 })} /><RBox at={[0, -0.03, 1.5]} size={[9, 0.06, 7]} r={0.01} mat={clay("#A99878", { rough: 0.9 })} />
      <Toy at={[0, 0, -0.12]} look={HARA} pose={{ lean: 0.22, arms: [{ to: [-0.16, 0.84, 0.44], pole: [-1, -0.3, 0] }, { to: [hx, 0.98, 0.42], pole: [1, -0.4, 0] }], face: { look: [0.1, -0.8], brow: -0.2, smile: 0.1, worry: 0.2 } }} onHead={<Glasses />} />
      <group position={[hx - 0.03, 0.98, 0.5]} rotation={[-0.5, 0, 0.5]}><mesh position={[0, 0.16, 0]} material={gloss("#2B2530")} castShadow><torusGeometry args={[0.085, 0.012, 14, 40]} /></mesh><mesh position={[0, 0.16, 0]} material={fade("#D6F1FF", 0.35, { rough: 0.05, coat: 1 })}><circleGeometry args={[0.083, 36]} /></mesh><Seg a={[0, 0.07, 0]} b={[0, -0.07, 0]} r={0.014} mat={clay("#8C5A33")} /></group>
      {pile(-0.72, 0.5, 9 + Math.min(9, n), "left")}{pile(0.74, 0.5, Math.max(2, 17 - n), "rig")}
      <RBox at={[lerp(0.74, -0.72, u), 0.78 + 0.03 * Math.max(0, 15 - n) * (1 - u) + 0.3 * Math.sin(Math.PI * u), 0.52]} size={[0.3, 0.02, 0.22]} r={0.005} rot={[0, 0, 1.5 * Math.sin(Math.PI * u)]} mat={clay(PAPERS[n % 7], { rough: 0.7 })} />
      {[[-1.12, 0.96, 0.2, 0.42], [-1.05, 1.33, 0.15, 0.3], [1.2, 0.92, 0.25, 0.36]].map(([x, y, z, s], i) => <group key={i}><RBox at={[x, y, z]} size={[s, s * 0.85, s]} r={0.012} rot={[0, 0.3 - 0.2 * i, 0]} mat={clay("#C79A63", { rough: 0.9 })} /><RBox at={[x, y, z]} size={[s * 0.18, s * 0.87, s * 1.01]} r={0.004} rot={[0, 0.3 - 0.2 * i, 0]} mat={clay("#E6CFA4", { rough: 0.8 })} /></group>)}
      {t > T.bw - 0.15 ? (() => { const e = (t - T.bw + 0.15) / 0.56, j = Math.floor(e), f = e - j, W1 = TRIES[j % TRIES.length], sum = W1.reduce((a, b) => a + b, 0), k = Math.min(1, pop(f, 0, 14)), cross = f > 0.45 ? Math.min(1.1, pop(f, 0.45, 16)) : 0; let x = (-sum / 2) * 0.1; return (
        <group position={[0, 1.96, 0.1]} scale={Math.max(0.01, k)}>
          {W1.map((w, i) => { const q = x + (w * 0.1) / 2; x += w * 0.1; return <RBox key={i} at={[q, 0, 0]} size={[w * 0.1 - 0.008, 0.16, 0.07]} r={0.014} mat={gloss(i % 2 ? LIGHT : DARK)} />; })}
          {cross > 0.02 ? [-1, 1].map((d) => <Seg key={d} a={[-0.15 * cross, -0.13 * d * cross, 0.09]} b={[0.15 * cross, 0.13 * d * cross, 0.09]} r={0.02} mat={gloss("#E5383B")} />) : null}
        </group>); })() : null}
      <RBox at={[-0.02, 0.745, 0.58]} size={[0.34, 0.012, 0.25]} r={0.004} rot={[0, 0.08, 0]} mat={clay("#FFFFFF", { rough: 0.7 })} />
    </Studio>
  );
};
// proportions that are all over the magazines, one after another crossed out
const TRIES = [[1, 2, 1, 1, 2], [2, 1, 1, 2, 1], [1, 1, 1, 1, 1], [1, 3, 1, 2, 1], [2, 1, 2, 1, 2], [1, 1, 2, 1, 1], [3, 1, 1, 1, 3]];
// one eye alone: every cut through its middle is 1 1 3 1 1
const Ratio: Sh = ({ t, T }) => {
  const a = 0.62 * Math.sin(Math.max(0, t - T.angle + 0.25) * 1.5), W1 = [1, 1, 3, 1, 1], S3 = 2.1, half = (3.5 * U * S3) / Math.cos(a), c: V3 = [0, 1.02, 0], view = shotAt(t, [{ at: T.got - 1, c: [0, 0.82, 0], h: 1.5, yaw: 0.1, pitch: 0.05 }, { at: T.got, dur: 6, c: [0, 0.82, 0], h: 1.36, yaw: -0.06, pitch: 0.05 }]);
  const lit = (i: number) => pop(t, T.m[i] - 0.06), x0 = (i: number) => W1.slice(0, i).reduce((s, v) => s + v, 0) - 3.5, unit = 0.128 / Math.cos(a), cells = CELLS.filter((q) => q.eye === 0 && !q.inner), m = (q: Cell) => at4([(q.c - 3) * U, (3 - q.r) * U, 0]);
  return (
    <Studio view={view} {...SET} at={[0, 0.8, 0]}>
      <Cafe bare />
      <group position={c} scale={S3 * Math.min(1, 0.5 + 0.5 * pop(t, T.got - 0.15))}><Inst geo={baseGeo()} mat={clay(MILK, { rough: 0.4, coat: 0.4 })} ms={cells.map((q) => at4([(q.c - 3) * U, (3 - q.r) * U, -0.034]))} shadow /><Inst geo={tileGeo()} mat={gloss(DARK, { rough: 0.3 })} ms={cells.map(m)} shadow /><OneEye e={{ look: [0, 0] }} c={[0, 0, 0]} t={0} i={0} /></group>
      <group position={[c[0], c[1], 0.19]} rotation={[0, 0, a]}>
        <Seg a={[-half - 0.16, 0, 0]} b={[half + 0.16, 0, 0]} r={0.008} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.4 })} />
        {W1.map((w, i) => { const k = Math.min(1, lit(i)), x = ((x0(i) + w / 2) * U * S3) / Math.cos(a); return k <= 0.02 ? null : <RBox key={i} at={[x, 0, 0.005]} size={[Math.max(0.01, ((w * U * S3) / Math.cos(a) - 0.012) * k), 0.045, 0.03]} r={0.01} mat={gloss(i % 2 ? GOLD : PINK)} />; })}
      </group>
      {W1.map((w, i) => { const k = lit(i), x = (x0(i) + w / 2) * unit; return k <= 0.02 ? null : <group key={i} position={[x, 0.27, 0.12]} scale={[1, Math.min(1.15, k), 1]}><RBox at={[0, 0, 0]} size={[w * unit - 0.012, 0.15, 0.09]} r={0.014} mat={gloss(i % 2 ? LIGHT : DARK)} /><Words at={[0, 0, 0.049]} h={0.11} color={i % 2 ? DARK : "#FFFFFF"}>{String(w)}</Words></group>; })}
    </Studio>
  );
};

// of course it eats an eye as well
const Fail: Sh = ({ t, T }) => {
  const go = smooth((t - T.bite2 + 0.5) / 0.45), back = smooth((t - T.bite2 - 0.1) / 0.55), ate = t >= T.bite2, sly = t < T.bite2 - 0.5, up = smooth((t - T.blind + 0.3) / 0.5);
  const view = shotAt(t, [{ at: T.fai, c: [0.3, 0.8, 0], h: 1.75, yaw: 0.05, pitch: 0.08 }, { at: T.bite2 - 0.5, dur: 0.5, c: [0.4, 0.9, 0], h: 1.45, yaw: -0.02, pitch: 0.07 }, { at: T.bite2 + 0.5, dur: 0.8, c: [0.2, 0.78, 0], h: 1.8, yaw: 0.05, pitch: 0.08 }]);
  const eyes: EyeP[] = [0, 1, 2].map((i) => ({ look: ate ? [i ? 0.6 : 0.95, i ? 0.9 : 0.1] : [0.9, lerp(-0.6, 0, go)], gone: i === 1 && ate }));
  return (
    <>
      <Studio view={view} {...SET}>
        <Cafe />
        <Bar t={t} gone={ate ? eyeless : undefined} eyes={eyes} spin={ate ? -0.03 * Math.exp(-(t - T.bite2) * 5) * Math.sin((t - T.bite2) * 40) : 0} />
        <Eater t={t} at={[lerp(lerp(1.05, 0.82, go), 1.12, back), 0, 0.22]} yaw={lerp(-0.65, -0.35, back)} hop={0.52 * go * (1 - back)} open={ate ? 0 : sly ? 0.12 : 1.1 * go + 0.1} chew={ate ? 1 : 0} face={{ look: sly ? [0.9 * Math.sin((t - T.fai) * 7), 0.1] : [-0.6, 0.3], brow: 0.6, smile: 1 }} roll={0.1 * go * (1 - back)} />
        <Crumbs t={t} at={T.bite2} p={[0.52, 1.1, 0.1]} seed="b" />
      </Studio>
      <Phone t={t} k={up} on={999} lost gone={eyeless} />
    </>
  );
};
// try it at the table
const Closing: Sh = ({ t, T }) => {
  const come = smooth((t - T.finger + 0.6) / 0.6), leave = smooth((t - T.last + 0.1) / 0.6), k = come * (1 - leave), shut = ramp(t, T.shut - 0.1, 0.18) * (1 - ramp(t, T.dont + 0.1, 0.15)), sneak = smooth((t - T.last - 0.1) / 1.3);
  const view = shotAt(t, [{ at: T.clo, c: [0.2, 0.74, 0], h: 1.75, yaw: 0.1, pitch: 0.08 }, { at: T.clo + 0.05, dur: 3, c: [0.16, 0.7, 0], h: 1.5, yaw: -0.02, pitch: 0.07 }, { at: T.last - 0.1, dur: 1.0, c: [0.26, 0.62, 0], h: 1.78, yaw: -0.05, pitch: 0.09 }]);
  const lid = (i: number) => clamp01(1.2 * shut - 0.08 * i);
  return (
    <>
      <Studio view={view} {...SET}>
        <Cafe />
        <Bar t={t} eyes={[0, 1, 2].map((i) => ({ look: t > T.dont ? [0.95, -0.5] : k > 0.4 ? [0.9, -0.8] : [0.3, 0.4], lid: lid(i) }))} />
        {k > 0.01 ? <BigHandIn at={[lerp(1.5, 0.58, k), lerp(0.2, 0.27, k), lerp(0.5, 0.14, k)]} dir={[-0.95, 0.28, -0.1]} pose="point" s={2.1} sleeve="#E4572E" /> : null}
        {sneak > 0.01 ? <Eater t={t} at={[lerp(1.75, 1.06, sneak), 0, 0.22]} yaw={-0.75} open={lerp(0.1, 0.75, sneak)} face={{ look: [-0.6, 0], brow: 0.5 }} /> : null}
      </Studio>
      <Phone t={t} x={250} y={1000} w={212} rot={-5} k={smooth((t - T.finger) / 0.5) * (1 - smooth((t - T.last + 0.05) / 0.45))} on={T.ok - 0.1} gone={(q) => q.r > 14 && q.c > 15} />
    </>
  );
};

const Scene = film<Tm>(times, (T) => [[-1, Hook], [T.sig - 0.12, Signs], [T.imag - 0.15, Line], [T.sam - 0.12, Same], [T.log - 0.12, Logo], [T.eye - 0.12, Eyes], [T.har - 0.12, Hara], [T.got - 0.2, Ratio], [T.fai - 0.12, Fail], [T.clo - 0.12, Closing]],
  "Կարդում է այն,|ինչ չկա", "Աչքերը|մի՛ փակիր", { dip: "#3A8277" });

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.bite, name: "crunch" }, { t: T.read, name: "ding" }, { t: T.gone - 0.2, name: "pop" }, { t: T.eight - 0.2, name: "pop" }, { t: T.n26, name: "swish" }, { t: T.n9, name: "chime", gain: 0.2 }, { t: T.dots, name: "pluck1" }, { t: T.dots + 0.22, name: "pluck2" }, { t: T.draw, name: "swish" }, { t: T.more + 0.1, name: "pluck3" }, { t: T.more + 0.4, name: "pluck4" },
    { t: T.gulp - 0.55, name: "crunch", gain: 0.3 }, { t: T.gulp + 0.12, name: "crunch", gain: 0.3 }, { t: T.found - 0.1, name: "ding" }, { t: T.stick + 0.05, name: "thud" }, { t: T.forgive, name: "ding", gain: 0.2 }, ...[0, 1, 2].map((i): Cue => ({ t: T.three + 0.17 * i, name: "pop" })), { t: T.turn, name: "whoosh" },
    ...T.m.map((t, i): Cue => ({ t: t - 0.04, name: i === 2 ? "thud" : "tick", gain: i === 2 ? 0.24 : 0.22 })), { t: T.bite2, name: "crunch" }, { t: T.none, name: "thud" }, { t: T.ok - 0.1, name: "ding", gain: 0.2 },
  ];
};
export { Bar, Eater, Cafe, bitten, DARK, LIGHT, tileGeo, SET }; // for QrCodeCover.tsx
export const QR_CODE: StudioDef = { id: "QrCode3D", short: "qr_code", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"], card: "over" };
