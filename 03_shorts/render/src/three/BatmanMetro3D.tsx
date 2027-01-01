// batman_metro: does anybody give up a seat more often when Batman is in the carriage? (03_shorts/batman_metro: PLAN.md, script, FACTS.md; Pagnini et al., 2025)
// One metro carriage carries the film. It is seen along its length (two benches of six, the woman near us, Batman about 3 m behind her) or from the seats across at the far door.
// Colours: warm yellow = awake (a glow at the moment of waking); red trains = a seat was offered, blue ones = it would have been offered anyway. No row of phones: the study says nothing about them. Batman's face is open, as in the study.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Puff, RBox, Seg, Studio, Tag, Toy, clay, gloss, joints, shotAt, walk } from "./studio";
import type { Face, Shot, StudioProps, ToyLook, ToyPose } from "./studio";
import { during, pop } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Inst, Soft, keep, rnd } from "./parts/air";
import type { Puffy } from "./parts/air";
import { Eyes, aimEyes, faceFor, headOf } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { BX, Built, CY, SP, build, once, painted } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat } from "./parts/paint";
import { Glasses } from "./parts/things";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import RAW from "../data/batman_metro.json";

const HP = Math.PI / 2, WARM = "#FFC93C", COLD = "#6FB6FF", NIGHT = "#141A2A", BAT = "#23242E", SUIT = "#646B7C";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const r2 = (x: number, n = 20) => Math.round(x * n) / n;

const times = (S: Timeline) => ({
  doors: S.at("hook", "դռները"), enters: S.at("hook", "մտնում"), kind: S.at("hook", "Մարդիկ"), hookEnd: S.beat("setup").start,
  set: S.beat("setup").start, woman: S.at("setup", "Ներս"), real: S.at("setup", "Իրականում"), belly: S.at("setup", "փորը"), stopT: S.at("setup", "Մինչև"), seat: S.at("setup", "տեղ"),
  wo: S.beat("without").start, p38: S.at("without", "38"),
  bas: S.beat("base").start, slow: S.at("base", "շտապիր"), some: S.at("base", "մասն"), saw: S.at("base", "38"),
  bat: S.beat("batman").start, door2: S.at("batman", "դռնից"), him: S.at("batman", "Բեթմենի"), apart: S.at("batman", "Կնոջ"), now: S.at("batman", "Այնտեղ"), p67: S.at("batman", "67"),
  ask: S.beat("ask").start, whyQ: S.at("ask", "ինչո"), ans: S.at("ask", "Հիմնականում"), preg: S.at("ask", "կինը"), right: S.at("ask", "այդպես"), name: S.at("ask", "Բեթմենի"),
  uns: S.beat("unseen").start, seen: S.at("unseen", "նրան"), p44: S.at("unseen", "32"), no: S.at("unseen", "ոչ"),
  why: S.beat("why").start, hyp: S.at("why", "Հետազոտողների"), auto: S.at("why", "մեխանիկորեն"),
  wav: S.beat("wave").start, one: S.at("wave", "մեկին"), next: S.at("wave", "կողքինը"), maybe: S.at("wave", "գուցե"), last1: S.at("wave", "նրանք"),
  dou: S.beat("doubt").start, remind: S.at("doubt", "հիշեցնում"), hen: S.at("doubt", "Հավի"),
  clo: S.beat("closing").start, head: S.at("closing", "շուրջդ"), last: S.at("closing", "շուրջդ") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Sh = ShotOf<Tm>;

// ================================================================ the carriage: x across, z along, we look towards -z
const SEATS = [0.05, -0.55, -1.15, -1.75, -2.35, -2.95], FAR = -4.05, NEAR = 1.15, HALF = 0.56; // the middles of the doors
const WALLC = "#F1E8DA", LOWC = "#7FA3B5", SEATC = "#C4574A", METAL = "#F0B429";
const wallParts = (s: 1 | -1): Part[] => {
  const x = s * 1.42, P: Part[] = [], put = (z0: number, z1: number, y0: number, y1: number, c: string, dx = 0, w = 0.08) => P.push({ g: BX(w, Math.round((y1 - y0) * 1000) / 1000, Math.round((z1 - z0) * 1000) / 1000), c, at: [x + dx, (y0 + y1) / 2, (z0 + z1) / 2] });
  const spans: [number, number][] = [[-6.4, FAR - HALF], [FAR + HALF, NEAR - HALF], [NEAR + HALF, 4.4]];
  for (const [a, b] of spans) {
    put(a, b, 0, 0.5, LOWC); put(a, b, 0.5, 0.98, WALLC); put(a, b, 1.72, 2.4, WALLC);
    const n = Math.max(1, Math.round((b - a) / 1.7)), w = (b - a) / n;
    for (let i = 0; i <= n; i++) { const z = a + i * w; put(Math.max(a, z - 0.09), Math.min(b, z + 0.09), 0.98, 1.72, WALLC); }
    put(a, b, 0.96, 1.0, "#D8CBB6", -s * 0.03, 0.1); put(a, b, 1.7, 1.74, "#D8CBB6", -s * 0.03, 0.1);
  }
  for (const m of [FAR, NEAR]) { put(m - HALF - 0.05, m - HALF, 0, 2.08, METAL, -s * 0.03, 0.09); put(m + HALF, m + HALF + 0.05, 0, 2.08, METAL, -s * 0.03, 0.09); put(m - HALF - 0.05, m + HALF + 0.05, 2.04, 2.4, WALLC); put(m - HALF - 0.05, m + HALF + 0.05, 2.02, 2.08, METAL, -s * 0.03, 0.09); }
  // benches: six seats between the doors, two behind the far door
  for (const [z0, z1] of [[-3.28, 0.38], [-6.2, -4.8]] as const) {
    P.push({ g: BX(0.5, 0.12, z1 - z0, 0.05), c: SEATC, at: [s * 1.12, 0.36, (z0 + z1) / 2] }, { g: BX(0.09, 0.56, z1 - z0, 0.04), c: SEATC, at: [s * 1.34, 0.72, (z0 + z1) / 2] }, { g: BX(0.36, 0.3, z1 - z0), c: "#5E6B78", at: [s * 1.2, 0.15, (z0 + z1) / 2] });
    for (const z of [z0 - 0.03, z1 + 0.03]) P.push({ g: BX(0.52, 0.95, 0.035, 0.015), c: "#DCEAF0", at: [s * 1.14, 0.55, z] });
  }
  return P;
};
const roofParts = (): Part[] => [
  { g: BX(2.9, 0.08, 11), c: "#FBF5EA", at: [0, 2.44, -1] },
  ...[-1, 1].flatMap((s): Part[] => [{ g: CY(0.018, 10.4, 12), c: METAL, at: [s * 0.62, 2.06, -1.1], rot: [HP, 0, 0] }, ...[2, 0.9, -0.2, -1.3, -2.4, -3.5, -4.6, -5.6].map((z): Part => ({ g: CY(0.014, 0.36, 8), c: METAL, at: [s * 0.62, 2.23, z] }))]),
];
const poleParts = (): Part[] => [-3.36, 0.46, -4.74].flatMap((z) => [-1, 1].map((s): Part => ({ g: CY(0.021, 2.4, 14), c: METAL, at: [s * 0.86, 1.2, z] })));
const floorMat = () => canvasMat("bm-floor", 512, 1024, (g) => { g.fillStyle = "#A9B4BF"; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 2600; i++) { g.fillStyle = ["#8E9AA6", "#C4CDD5", "#7E8A97"][i % 3]; g.fillRect(rnd(`fx${i}`, 0, 512), rnd(`fy${i}`, 0, 1024), 3, 3); } });
const strapParts = (): Part[] => [{ g: BX(0.035, 0.2, 0.008), c: "#3B3F4C", at: [0, -0.1, 0] }, { g: once("bm-loop", () => new THREE.TorusGeometry(0.062, 0.013, 8, 22)), c: "#F6EFE4", at: [0, -0.25, 0] }];
const doorParts = (): Part[] => [{ g: BX(0.05, 0.9, 0.54, 0.02), c: "#3F7F95", at: [0, 0.46, 0] }, { g: BX(0.05, 0.24, 0.54, 0.02), c: "#3F7F95", at: [0, 1.91, 0] }, { g: BX(0.05, 0.95, 0.07), c: "#3F7F95", at: [0, 1.35, 0.235] }, { g: BX(0.05, 0.95, 0.07), c: "#3F7F95", at: [0, 1.35, -0.235] }, { g: BX(0.07, 1.98, 0.02), c: "#2B2F3A", at: [0, 1.0, 0.27] }];
const pane = () => clay("#BFD9E6", { opacity: 0.22, rough: 0.1, coat: 1, env: 1.2 });
type CarP = { t: number; run?: number; open?: [number, number]; sides?: [boolean, boolean]; wide?: boolean; out?: "tunnel" | "milan" | "yerevan"; dim?: number };
// open: how far the near and the far door on the left are open; sides: draw the left and the right wall; wide: floor and roof go on to the right (for the view from the seats across)
const Carriage: React.FC<CarP> = ({ t, run = 1, open = [0, 0], sides = [true, true], wide, out = "tunnel", dim = 0 }) => {
  const lamp = keep(`bm-lamp${r2(dim, 5)}`, () => new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFF6DF").multiplyScalar(1 - 0.62 * r2(dim, 5)) })), P = painted(0.7);
  return (
    <group>
      <mesh rotation={[-HP, 0, 0]} position={[wide ? 1.4 : 0, 0, -1]} receiveShadow material={floorMat()}><planeGeometry args={[wide ? 5.7 : 2.9, 11]} /></mesh>
      <Built g={build("bm-roof", roofParts)} mat={P} shadow={false} />
      {wide ? <RBox at={[3.2, 2.44, -1]} size={[3.6, 0.08, 11]} r={0.01} mat={clay("#FBF5EA", { rough: 0.8 })} shadow={false} /> : null}
      <mesh position={[0, 2.392, -1]} rotation={[HP, 0, 0]} material={lamp}><planeGeometry args={[0.42, 10.6]} /></mesh>
      <Built g={build("bm-poles", poleParts)} mat={gloss("#FFFFFF", { rough: 0.3 })} at={[0, 0, 0]} shadow={false} />
      <Built g={build("bm-poles2", poleParts)} mat={painted(0.3, { coat: 0.6 })} />
      {[1.6, 0.9, 0.2, -0.5, -1.2, -1.9, -2.6].flatMap((z, i) => [-1, 1].map((s) => <Built key={`${z}${s}`} g={build("bm-strap", strapParts)} at={[s * 0.62, 2.05, z]} rot={[0.05 * run * Math.sin(t * 2.3 + i * 0.4), 0, 0.09 * run * Math.sin(t * 3.1 + i)]} shadow={false} />))}
      {([-1, 1] as const).map((s, j) => sides[j] ? <Built key={s} g={build(`bm-wall${s}`, () => wallParts(s))} mat={P} shadow={false} /> : null)}
      {([-1, 1] as const).map((s, j) => sides[j] ? [NEAR, FAR].map((m, d) => [-1, 1].map((q) => { const o = s < 0 ? open[d] : 0; return <group key={`${s}${m}${q}`} position={[s * 1.43, 0.03, m + q * (0.28 + 0.53 * o)]} rotation={[0, q > 0 ? Math.PI : 0, 0]}><Built g={build("bm-door", doorParts)} mat={painted(0.5)} shadow={false} /><RBox at={[0, 1.35, 0]} size={[0.012, 0.94, 0.42]} r={0.004} mat={pane()} shadow={false} /></group>; })) : null)}
      {/* the end of the carriage */}
      <RBox at={[0, 1.2, -6.4]} size={[2.9, 2.5, 0.08]} r={0.02} mat={clay(WALLC, { rough: 0.8 })} shadow={false} /><RBox at={[0, 1.0, -6.34]} size={[0.8, 1.95, 0.05]} r={0.03} mat={clay("#3F7F95", { rough: 0.5 })} shadow={false} /><RBox at={[0, 1.42, -6.31]} size={[0.5, 0.75, 0.02]} r={0.05} mat={clay(NIGHT, { rough: 0.2 })} shadow={false} />
      <Outside t={t} run={run} out={out} both={!wide} />
    </group>
  );
};
// what passes behind the windows: the dark tunnel with its lamps, or a station
const Outside: React.FC<{ t: number; run: number; out: string; both: boolean }> = ({ t, run, out, both }) => {
  const st = out !== "tunnel", wall = out === "yerevan" ? "#E3AFA0" : "#F3E9D2";
  return (
    <group>
      {(both ? [-1, 1] : [-1]).map((s) => <RBox key={s} at={[s * (st && s < 0 ? 3.6 : 1.95), 1.4, -1]} size={[0.05, 4.4, 14]} r={0.01} mat={clay(st && s < 0 ? wall : NIGHT, { rough: 0.95 })} shadow={false} />)}
      {st ? null : (both ? [-1, 1] : [-1]).flatMap((s) => Array.from({ length: 6 }, (_, i) => { const z = ((i * 2.3 + t * 5.2 * run) % 13.8) - 7.4; return <RBox key={`${s}${i}`} at={[s * 1.9, 1.5, z]} size={[0.02, 0.1, 0.55]} r={0.01} mat={keep("bm-lite", () => new THREE.MeshBasicMaterial({ color: "#FFD98A" }))} shadow={false} />; }))}
      {st ? <><RBox at={[-2.6, -0.04, -1]} size={[2.2, 0.08, 14]} r={0.01} mat={clay(out === "yerevan" ? "#CDB9A6" : "#D9D4C8", { rough: 0.8 })} shadow={false} /><RBox at={[-1.62, 0.004, -1]} size={[0.14, 0.02, 14]} r={0.004} mat={clay("#F5C93B", { rough: 0.7 })} shadow={false} />
        {[-6.2, -1.9, 2.4].map((z) => <RBox key={z} at={[-3.35, 1.6, z]} size={[0.5, 3.8, 0.5]} r={0.06} mat={clay(out === "yerevan" ? "#C98677" : "#D8C7A4", { rough: 0.8 })} shadow={false} />)}</> : null}
    </group>
  );
};

// ================================================================ people
type HandSpec = { i: 0 | 1; dir?: V3; up?: V3; pose?: HandPose };
type ManP = { at?: V3; yaw?: number; scale?: number; look: ToyLook; pose?: ToyPose; eyes?: EyesP; hands?: HandSpec[]; glove?: string; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const Man: React.FC<ManP> = ({ look, pose = {}, eyes, hands = [], glove, onHead, children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return (
    <Toy look={look} pose={{ ...pose, face: faceFor(pose.face) }} onHead={<><Eyes skin={look.skin} {...eyes} />{onHead}</>} {...p}>
      {([0, 1] as const).map((i) => { const h = hands.find((q) => q.i === i), d = h?.dir ?? w[i].d, s = i ? 1 : -1; return <group key={i}>{glove ? <Ball at={w[i].c} r={0.062} mat={clay(glove, { rough: 0.6 })} /> : <Hand at={w[i].c} q={aimHand(d, h?.up ?? (Math.abs(d[1]) > 0.6 ? [s, 0, 0.25] : [0.15 * s, 1, 0]))} th={i ? -1 : 1} pose={h?.pose ?? "open"} />}<Cuff at={w[i].e} dir={w[i].d} color={glove ?? look.sleeve ?? look.top ?? INKY.teal} /></group>; })}
      {children}
    </Toy>
  );
};
// how the head must turn (k 0..1 of the way) so that the face points at p
const turnTo = (at: V3, yaw: number, pose: ToyPose, p: V3, k: number): { yaw: number; pitch: number } => {
  const h = joints(pose).head, c = Math.cos(yaw), s = Math.sin(yaw), wx = at[0] + h.x * c + h.z * s, wz = at[2] - h.x * s + h.z * c, dx = p[0] - wx, dy = p[1] - at[1] - h.y, dz = p[2] - wz, x = dx * c - dz * s, z = dx * s + dz * c;
  return { yaw: k * Math.max(-1.25, Math.min(1.25, Math.atan2(x, z))), pitch: k * Math.max(-0.5, Math.min(0.6, -Math.atan2(dy, Math.hypot(x, z)))) };
};
const L = (top: string, legs: string, hair: string, style: ToyLook["style"], skin?: string): ToyLook => ({ top, legs, hair, style, logo: false, ...(skin ? { skin } : {}) });
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", tee: true };
const LEFT = [HERO, L("#F28C38", "#3F4E7A", "#8A4B2A", "bob"), L("#7C5FB8", "#39405E", "#2C2430", "short"), L("#D9A62E", "#5B4A3E", "#1F1A20", "curly", "#C98F66"), L("#4F74B5", "#2E3654", "#B9B2AE", "short"), L("#C73A6A", "#4A3B52", "#33242A", "bun")];
const RIGHT = [L("#3F8F5B", "#3C4257", "#6B3A2E", "short"), L("#E9D9C0", "#6B5A7A", "#4A3428", "bob"), L("#D8574A", "#33405F", "#2B2530", "curly"), L("#5C93C9", "#4A5578", "#D9B06A", "bun"), L("#5A5F73", "#2E3240", "#1F1A20", "bald", "#D7A07A"), L("#8FB84A", "#4A4560", "#8A4B2A", "short")];
const Phone: React.FC<{ at: V3; rot: V3; k?: number }> = ({ at, rot, k = 1 }) => <group position={at} rotation={rot}><RBox at={[0, 0, 0]} size={[0.082, 0.16, 0.012]} r={0.006} mat={gloss("#20222B")} /><mesh position={[0, 0, 0.0072]} material={keep(`bm-scr${r2(k, 4)}`, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(COLD).multiplyScalar(0.35 + 0.75 * r2(k, 4)) }))}><planeGeometry args={[0.07, 0.146]} /></mesh></group>;
const Buds: React.FC = () => <>{[-1, 1].map((s) => <Ball key={s} at={[s * 0.206, -0.03, 0.02]} r={0.022} mat={gloss("#FFFFFF")} />)}</>;
type Kind = "phone" | "buds" | "sleep" | "book" | "stare";
const Bk: React.FC<{ at: V3; rot: V3; c: string }> = ({ at, rot, c }) => <group position={at} rotation={rot}>{[-1, 1].map((q) => <group key={q} rotation={[0, q * 0.3, 0]}><RBox at={[q * 0.062, 0, 0]} size={[0.122, 0.17, 0.014]} r={0.005} mat={clay(c, { rough: 0.7 })} /><RBox at={[q * 0.059, 0, 0.009]} size={[0.11, 0.155, 0.012]} r={0.004} mat={clay("#FFFBF0", { rough: 0.9 })} /></group>)}</group>;
// one seated passenger. side -1 left bench, 1 right bench; wake 0..1 lifts the head to `see`; offer 0..1 gets up
type RiderP = { side: 1 | -1; z: number; look: ToyLook; t: number; i: number; wake?: number; see?: V3; offer?: number; nod?: number; kind?: Kind; face?: Face };
const Rider: React.FC<RiderP> = ({ side, z, look, t, i, wake = 0, see = [0, 1.45, -0.2], offer = 0, nod = 0, kind = "phone", face }) => {
  const yaw = side < 0 ? HP : -HP, u = smooth(offer), f = -side, at: V3 = [side * lerp(1.08, 0.66, u), 0, z], w = smooth(wake), down = 1 - w, sleep = kind === "sleep", lap = sleep || kind === "stare" || kind === "buds";
  const arms: ToyPose["arms"] = u > 0.02 ? [{ to: [lerp(-0.06, -0.3, u), lerp(0.62, 0.86, u), lerp(0.3, 0.12, u)], pole: [-1, -0.4, -0.3] }, { to: [lerp(0.06, 0.34, u), lerp(0.62, 1.02, u), lerp(0.3, 0.26, u)], pole: [1, -0.5, -0.3] }] : lap ? [{ to: [-0.1, 0.6, 0.24], pole: [-1, -0.4, -0.3] }, { to: [0.06, 0.6, 0.27], pole: [1, -0.4, -0.3] }] : [{ to: [-0.055, lerp(0.8, 0.66, w), 0.29], pole: [-1, -0.5, -0.3] }, { to: [0.055, lerp(0.8, 0.66, w), 0.29], pole: [1, -0.5, -0.3] }];
  const base: ToyPose = { hip: lerp(-0.335, 0, u), lean: 0.05 * down + 0.42 * Math.sin(Math.PI * u), feet: [{ p: [-0.1, 0, lerp(0.38, 0, u)] }, { p: [0.1, 0, lerp(0.38, 0, u)] }], arms };
  const to = turnTo(at, yaw, base, see, w), breathe = 0.012 * Math.sin(t * 1.7 + i * 1.3), pose: ToyPose = { ...base, head: { yaw: to.yaw, pitch: to.pitch + down * ({ sleep: 0.34, stare: 0.02, buds: 0.1, phone: 0.36, book: 0.34 } as const)[kind] + 0.09 * nod * Math.sin(t * 2.6) + breathe, roll: sleep ? 0.3 * down : kind === "buds" ? 0.08 * down * Math.sin(t * 4.2) : 0 }, face: face ?? (w > 0.5 ? { smile: 0.7, brow: 0.55 * bump(wake, 0.4, 0.6) + 0.2, blush: 0.4 } : { smile: 0.05, blush: 0.25 }) };
  const lid = sleep ? lerp(0.0, 1, w) : lap ? 0.55 : lerp(0.45, 1, w), eyes: EyesP = w > 0.5 ? { ...aimEyes(headOf(at, yaw, pose), see), open: 1 } : { yaw: 0, pitch: lap ? 0 : -0.36, open: r2(lid) };
  return (
    <Man at={at} yaw={yaw} look={look} pose={pose} eyes={eyes} onHead={kind === "buds" ? <Buds /> : undefined} hands={u > 0.02 ? [{ i: 1, dir: [0.35, 0.1, 1], up: [f * 0, 1, 0], pose: "flat" }] : lap ? [{ i: 0, dir: [0.5, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.5, -0.1, 1], up: [0, 1, 0], pose: "flat" }] : [{ i: 0, dir: [0.35, 0.75, 0.45], up: [-0.8, 0, 0.5], pose: "open" }, { i: 1, dir: [-0.35, 0.75, 0.45], up: [0.8, 0, 0.5], pose: "open" }]}>
      {lap ? null : kind === "book" ? <Bk at={u > 0.02 ? [-0.32, 0.86, 0.16] : [0, lerp(0.89, 0.74, w), 0.34]} rot={[-0.62 + 0.3 * w, Math.PI, 0]} c={["#C4574A", "#3F6FB0", "#4F8F5B"][i % 3]} /> : <Phone at={u > 0.02 ? [-0.32, 0.86, 0.16] : [0, lerp(0.87, 0.72, w), 0.335]} rot={[-0.62 + 0.3 * w, Math.PI, 0]} k={down} />}
    </Man>
  );
};
// the riders of one side; `wakeOf(z)` 0..1
type Row = { t: number; wakeOf?: (z: number, side: 1 | -1) => number; seeOf?: (z: number, side: 1 | -1) => V3; nod?: number; skip?: (z: number, side: 1 | -1) => boolean; offer?: (z: number, side: 1 | -1) => number; sides?: (1 | -1)[] };
const Riders: React.FC<Row> = ({ t, wakeOf = () => 0, seeOf, nod, skip, offer, sides = [-1, 1] }) => (
  <>{sides.flatMap((s) => (s < 0 ? LEFT : RIGHT).map((look, i) => { const z = SEATS[i]; return skip?.(z, s) ? null : <Rider key={`${s}${i}`} side={s} z={z} look={look} t={t} i={i + (s > 0 ? 6 : 0)} wake={wakeOf(z, s)} see={seeOf?.(z, s)} nod={nod} offer={offer?.(z, s) ?? 0} kind={(s < 0 ? (["book", "stare", "phone", "sleep", "buds", "book"] as const) : (["buds", "phone", "sleep", "book", "stare", "phone"] as const))[i]} />; }))}</>
);

// the woman: a researcher; `fake` 0..1 lifts the false belly on its straps
const MUM: ToyLook = L("#F06C8E", "#4B4F7A", "#7A3E22", "bob");
const Mum: React.FC<{ at: V3; yaw: number; t: number; go?: number; fake?: number; see?: V3; face?: Face; wink?: number }> = ({ at, yaw, t, go = 0, fake = 0, see, face, wink = 0 }) => {
  const wk = go > 0 ? walk(go) : null, f = smooth(fake), hold: V3 = [0.03, lerp(1.02, 1.06, f), lerp(0.27, 0.46, f)];
  const base: ToyPose = { ...(wk ? { hip: wk.hip, feet: wk.feet } : { hip: 0.004 * Math.sin(t * 2) }), lean: -0.05, arms: [{ to: [-hold[0] - 0.13 * f, hold[1] - 0.1 * f, hold[2]], pole: [-1, -0.4, 0] }, { to: [hold[0] + 0.13 * f + 0.02, hold[1] - 0.18 * (1 - f) - 0.1 * f, hold[2] + 0.01], pole: [1, -0.4, 0] }], face: face ?? { smile: 0.5, blush: 0.5 } };
  const to = see ? turnTo(at, yaw, base, see, 1) : { yaw: 0, pitch: 0.02 }, pose = { ...base, head: to };
  return (
    <Man at={at} yaw={yaw} look={MUM} pose={pose} eyes={{ ...(see ? aimEyes(headOf(at, yaw, pose), see) : {}), open: 1, each: [1, r2(1 - wink)] }} hands={[{ i: 0, dir: [1, -0.2, 0.5], up: [0, 0.35, 1], pose: "flat" }, { i: 1, dir: [-1, 0.15, 0.5], up: [0, 0.35, 1], pose: "flat" }]}
      onTorso={<><Ball at={[0, 0.16 + 0.02 * f, 0.075 + 0.2 * f]} r={[0.158, 0.168, 0.15]} mat={clay(f > 0.05 ? "#F7D9C0" : "#F06C8E", { rough: 0.8 })} />{f > 0.05 ? [-1, 1].map((s) => <Seg key={s} a={[s * 0.13, 0.4, 0.09]} b={[s * 0.1, 0.24, 0.12 + 0.2 * f]} r={0.012} mat={clay("#F4EFE6")} />) : null}</>} />
  );
};

// Batman: a man in a costume. The cowl has ears and leaves the face free; the cape moves
const BATP: [number, number][] = [[0, 0.028], [0.012, 0.05], [0.022, 0.03], [0.06, 0.05], [0.11, 0.03], [0.088, 0.012], [0.076, -0.014], [0.05, -0.006], [0.032, -0.02], [0, -0.05], [-0.032, -0.02], [-0.05, -0.006], [-0.076, -0.014], [-0.088, 0.012], [-0.11, 0.03], [-0.06, 0.05], [-0.022, 0.03], [-0.012, 0.05]];
const Sign: React.FC<{ at: V3; k?: number; rot?: V3 }> = ({ at, k = 1, rot }) => <group position={at} scale={k} rotation={rot}><mesh material={gloss(WARM, { rough: 0.4 })} rotation={[HP, 0, 0]} scale={[0.128, 1, 0.076]}><cylinderGeometry args={[1, 1, 0.012, 40]} /></mesh><Puff name="bm-bat" pts={BATP} at={[0, 0, 0.004]} depth={0.004} bevel={0.002} smooth={false} mat={clay(BAT, { rough: 0.6 })} shadow={false} /></group>;
const hoodGeo = () => once("bm-hood", () => new THREE.SphereGeometry(0.2225, 44, 28, HP + 1.02, Math.PI * 2 - 2.04, 0, Math.PI).scale(1, 1.06, 1));
const capGeo = () => once("bm-cap", () => new THREE.SphereGeometry(0.2245, 44, 24, 0, Math.PI * 2, 0, 1.22).scale(1, 1.06, 1));
const Hood: React.FC<{ c: string; children?: React.ReactNode }> = ({ c, children }) => { const m = once(`bm-hoodm${c}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.55, envMapIntensity: 0.6, side: THREE.DoubleSide })); return <><mesh geometry={hoodGeo()} material={m} castShadow receiveShadow /><mesh geometry={capGeo()} material={m} rotation={[-0.3, 0, 0]} castShadow receiveShadow />{children}</>; };
const NX = 26, NY = 18;
const Cape: React.FC<{ t: number; id: string; wind?: number }> = ({ t, id, wind = 0.3 }) => {
  const g = once(`bm-cape${id}`, () => { const q = new THREE.BufferGeometry(), idx: number[] = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); } q.setIndex(idx); q.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((NX + 1) * (NY + 1) * 3), 3)); return q; });
  const P = g.attributes.position as THREE.BufferAttribute;
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const u = (i / NX) * 2 - 1, v = j / NY, a = u * lerp(1.5, 1.32, v), r = lerp(0.2, 0.4, v), hem = 0.11 * Math.abs(Math.sin(u * Math.PI * 2.5)) * Math.pow(v, 3);
    P.setXYZ(k3(i, j), Math.sin(a) * r * 1.05, lerp(1.315, 0.16, v) + hem - 0.03 * Math.abs(u) * (1 - v), -Math.cos(a) * r * 0.8 + 0.02 - 0.05 * v + v * wind * (0.07 * Math.sin(t * 3 + u * 3.2 - v * 2.4) + 0.03 * Math.sin(t * 5.1 + u * 7)));
  }
  P.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  return <mesh geometry={g} material={once("bm-capem", () => new THREE.MeshPhysicalMaterial({ color: BAT, roughness: 0.7, envMapIntensity: 0.55, side: THREE.DoubleSide }))} castShadow receiveShadow />;
};
const k3 = (i: number, j: number) => j * (NX + 1) + i;
const Batman: React.FC<{ at: V3; yaw: number; t: number; id?: string; go?: number; pose?: ToyPose; see?: V3; wind?: number; hands?: HandSpec[]; open?: number }> = ({ at, yaw, t, id = "a", go = 0, pose = {}, see, wind, open = 1 }) => {
  const wk = go > 0 ? walk(go) : null, base: ToyPose = { ...(wk ? { hip: wk.hip, feet: wk.feet, arms: wk.arms, twist: wk.twist } : {}), face: { smile: 0.1, brow: -0.25, blush: 0.3 }, ...pose }, p: ToyPose = see ? { ...base, head: turnTo(at, yaw, base, see, 1) } : base;
  return (
    <Man at={at} yaw={yaw} look={{ top: SUIT, legs: SUIT, shoes: BAT, hair: BAT, style: "bald", logo: false }} glove={BAT} pose={p} eyes={{ ...(see ? aimEyes(headOf(at, yaw, p), see) : {}), open }}
      onHead={<Hood c={BAT}>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.128, 0.262, 0.01]} rotation={[0, 0, -s * 0.16]} material={clay(BAT, { rough: 0.55 })} castShadow><coneGeometry args={[0.05, 0.2, 20]} /></mesh>)}</Hood>}
      onTorso={<><Sign at={[0, 0.315, 0.142]} rot={[-0.1, 0, 0]} /><mesh position={[0, 0.045, 0]} scale={[1, 1, 0.78]} rotation={[HP, 0, 0]} material={gloss("#E9B22E")}><torusGeometry args={[0.166, 0.021, 10, 40]} /></mesh><RBox at={[0, 0.045, 0.137]} size={[0.07, 0.05, 0.03]} r={0.01} mat={gloss("#F6CF5A")} /></>}>
      <Cape t={t} id={id} wind={wind} />
    </Man>
  );
};
// the surprise at the end: nobody has tried this yet
const Hen: React.FC<{ at: V3; yaw: number; t: number; flap?: number }> = ({ at, yaw, t, flap = 0 }) => {
  const fl = flap * Math.sin(t * 15), white = clay("#FFF9EC", { rough: 0.9 }), red = clay("#E0393E", { rough: 0.5 }), arm = (s: number) => ({ to: [s * (0.42 + 0.04 * fl), 1.02 + 0.13 * fl, 0.06] as V3, pole: [s, 0.2, -0.4] as V3 });
  return (
    <Man at={at} yaw={yaw} glove="#FFF9EC" look={{ top: "#FFF9EC", legs: "#F6B52C", shoes: "#EF8A1D", hair: "#FFF9EC", style: "bald", logo: false }} pose={{ hip: 0.01 * Math.sin(t * 6), arms: [arm(-1), arm(1)], face: { smile: 0.9, brow: 0.6, blush: 0.6 }, head: { roll: 0.08 * Math.sin(t * 3), pitch: 0, yaw: 0 } }}
      onHead={<Hood c="#FFF9EC">{[[0, 0.262, 0.09, 0.05], [0, 0.29, 0.02, 0.06], [0, 0.265, -0.055, 0.052]].map(([x, y, z, r]) => <Ball key={z} at={[x, y, z]} r={[0.026, r, r]} mat={red} />)}<mesh position={[0, 0.17, 0.225]} rotation={[HP + 0.15, 0, 0]} material={gloss("#F6A21C")} castShadow><coneGeometry args={[0.045, 0.12, 18]} /></mesh></Hood>}
      onTorso={<><Ball at={[0, 0.16, -0.02]} r={[0.285, 0.29, 0.25]} mat={white} />{[-0.16, 0, 0.16].map((x) => <Ball key={x} at={[x, 0.3, -0.27]} r={[0.055, 0.17, 0.05]} rot={[-0.5, 0, -x * 2]} mat={white} />)}</>}>
      {[-1, 1].map((s) => <Ball key={s} at={[s * 0.36, 1.08 + 0.07 * fl, -0.02]} r={[0.17, 0.12, 0.06]} rot={[0, 0, s * (-0.5 + 0.5 * fl)]} mat={white} />)}
    </Man>
  );
};

// ================================================================ the stage: the two ways of looking
const Metro: React.FC<{ t: number; keys: Shot[]; car: Omit<CarP, "t">; children: React.ReactNode } & Partial<StudioProps>> = ({ t, keys, car, children, ...p }) => (
  <Studio view={shotAt(t, keys)} at={[0, 0.8, -1.6]} area={4.2} floor={false} keyDir={[1.6, 6, 4.4]} light={2.1} ambient={0.95} shade={0.6} bg={NIGHT} {...p}><Carriage t={t} {...car} />{children}</Studio>
);
const ALONG = { c: [0, 1.12, -1.2] as V3, h: 2.62, yaw: 0.05, pitch: 0.09, fov: 74 };
const DOOR = { c: [-1.42, 1.12, FAR] as V3, h: 2.24, yaw: HP, pitch: 0.03, fov: 66 }; // from the seats across: the right wall is not drawn
const across = { sides: [true, false] as [boolean, boolean], wide: true };
const HERE: V3 = [-0.3, 0, -0.7], THERE: V3 = [0.3, 0, -3.5]; // the woman, and Batman 3 m behind her
const Row2: React.FC<{ t: number; wake?: number; see?: V3 }> = ({ t, wake = 0, see }) => <><Rider side={-1} z={-2.95} look={LEFT[5]} t={t} i={5} kind="book" wake={wake} see={see} /><Rider side={-1} z={-5.12} look={RIGHT[2]} t={t} i={8} kind="phone" wake={wake} see={see} /><Rider side={-1} z={-2.35} look={LEFT[4]} t={t} i={4} kind="buds" wake={wake} see={see} /><Rider side={-1} z={-5.72} look={RIGHT[0]} t={t} i={9} kind="sleep" wake={wake} see={see} /></>;
const glow = (at: V3, k: number): Puffy[] => (k <= 0.02 ? [] : [{ p: at, r: 0.34, a: 0.42 * k }, { p: at, r: 0.2, a: 0.4 * k }]);

// ---------------------------------------------------------------- hook: the far door, and who comes in
const Hook: Sh = ({ t, T }) => {
  const op = lerp(0.72, 1, smooth((t - 0.1) / 0.9)), go = smooth((t - T.enters + 0.5) / 1.7), x = lerp(-2.05, -1.3, go), wk = go > 0.01 && go < 0.99 ? go * 1.15 : 0, up = t > T.kind ? smooth((t - T.kind) / 0.5) : 0;
  return (
    <Metro t={t} keys={[{ at: 0, ...DOOR, c: [-1.42, 1.24, FAR] }, { at: 0, dur: 9, ...DOOR, c: [-1.42, 1.27, FAR], h: 2.1 }]} car={{ run: 0, open: [0, op], out: "milan", ...across }} at={[-1.2, 0.8, FAR]} area={2.8} keyDir={[4, 5, 2.4]}>
      <Row2 t={t} wake={0} />
      <Batman at={[x, 0, FAR]} yaw={HP} t={t} go={wk} wind={0.7} see={up > 0.5 ? [1.6, 1.45, FAR + 0.3] : undefined} pose={wk ? {} : { arms: [{ to: [-0.24, 0.93, 0.1], pole: [-1, 0, -0.4] }, { to: [0.24, 0.93, 0.1], pole: [1, 0, -0.4] }] }} />
    </Metro>
  );
};
// ---------------------------------------------------------------- all seats are taken; she comes in; the belly is false; one stop
const Strip: React.FC<{ on: number; k: number }> = ({ on, k }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 130, top: 206, width: 820, height: 116, borderRadius: 30, background: "#FFFFFF", border: "5px solid #2E2933", opacity: clamp01(on * 2), transform: `scale(${Math.min(on, 1.05)})` }}>
    <svg width={810} height={106} viewBox="0 0 810 106"><path d="M110 53H700" stroke="#C9CED6" strokeWidth={16} strokeLinecap="round" /><path d={`M110 53H${110 + 590 * k}`} stroke="#E8573F" strokeWidth={16} strokeLinecap="round" />{[110, 700].map((x) => <circle key={x} cx={x} cy={53} r={23} fill="#FFFFFF" stroke="#2E2933" strokeWidth={8} />)}<g transform={`translate(${110 + 590 * k},53)`}><rect x={-42} y={-27} width={84} height={54} rx={16} fill="#E8573F" stroke="#2E2933" strokeWidth={5} /><rect x={-28} y={-15} width={24} height={20} rx={5} fill="#FFE9B0" /><rect x={5} y={-15} width={24} height={20} rx={5} fill="#FFE9B0" /></g></svg>
  </div>
);
const Setup: Sh = ({ t, T }) => {
  const go = smooth((t - T.woman + 0.35) / 1.8), at: V3 = [lerp(-1.9, HERE[0], smooth(go * 1.25)), 0, lerp(NEAR, HERE[2], smooth((go - 0.4) / 0.6))], yaw = go < 0.62 ? HP : lerp(HP, Math.PI * 0.94, smooth((go - 0.62) / 0.3)), close = t > T.real - 0.1 && t < T.stopT - 0.15, fake = during(t, T.belly - 0.1, T.stopT - 0.35, 0.35), wink = bump(t, T.belly + 0.45, 0.6);
  const keys: Shot[] = [{ at: 0, ...ALONG, h: 2.75 }, { at: T.set, dur: 6, ...ALONG, h: 2.5 }, { at: T.stopT - 0.15, ...ALONG, h: 2.6 }, { at: T.stopT, dur: 4, ...ALONG, h: 2.45 }];
  if (close) return (
    <>
      <Studio view={shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 1.2, yaw: 0.16, pitch: 0.02, fov: 34 }, { at: T.real, dur: 4, c: [0, 1.2, 0], h: 1.08, yaw: 0.08, pitch: 0.02, fov: 34 }])} bg="#BFD9DC" area={2}>
        <RBox at={[0, 1.4, -1.3]} size={[7, 5, 0.1]} r={0.02} mat={clay("#CFE3E4", { rough: 0.95 })} shadow={false} /><RBox at={[-0.78, 1.5, -1.2]} size={[0.62, 0.86, 0.04]} r={0.02} mat={clay("#FFFDF6")} />{[0, 1, 2, 3].map((j) => <RBox key={j} at={[-0.78 - 0.04 * (j % 2), 1.74 - j * 0.15, -1.17]} size={[0.4 - 0.08 * (j % 2), 0.03, 0.01]} r={0.004} mat={clay("#9FB3BC")} />)}
        <Mum at={[0.06, 0, 0]} yaw={0} t={t} fake={fake} wink={wink} see={[0.3, 1.4, 4]} face={{ smile: 0.9, blush: 0.6, brow: 0.4 }} />
      </Studio>
      <Tag x={540} y={222} on={during(t, T.real + 0.35, T.belly - 0.05, 0.2)} size={54}>հետազոտող է</Tag>
      <Tag x={540} y={222} on={during(t, T.belly + 0.1, T.stopT - 0.2, 0.2)} size={54}>փորը կեղծ է</Tag>
    </>
  );
  return (
    <>
      <Metro t={t} keys={keys} car={{ run: t < T.real ? 0 : 1, open: [t < T.real ? 1 - smooth((t - T.woman - 1.6) / 0.6) : 0, 0], out: t < T.real ? "milan" : "tunnel" }}>
        <Riders t={t} />
        <Mum at={at} yaw={yaw} t={t} go={go > 0.01 && go < 0.98 ? go * 2.1 : 0} see={t > T.seat - 0.6 ? [lerp(-1.1, 1.1, smooth((t - T.seat + 0.2) / 0.9)), 1.1, -1.2] : undefined} face={{ smile: 0.3, blush: 0.5, worry: 0.25 }} />
      </Metro>
      <Tag x={540} y={262} on={during(t, T.set + 0.5, T.woman - 0.05, 0.25)} size={54}>ազատ տեղ չկա</Tag>
      <Strip on={pop(t, T.stopT - 0.05)} k={smooth((t - T.stopT - 0.2) / (T.wo - T.stopT - 0.2)) * 0.96} />
    </>
  );
};
// ---------------------------------------------------------------- the count: a hundred little trains
const trainParts = (lit: boolean, body = "#E8573F") => (): Part[] => [{ g: BX(0.086, 0.116, 0.04, 0.02), c: lit ? body : "#59627A", at: [0, 0, 0] }, { g: BX(0.068, 0.054, 0.012, 0.006), c: lit ? "#FFE28A" : "#343B50", at: [0, 0.022, 0.018] }, ...[-0.024, 0.024].map((x): Part => ({ g: SP(0.008), c: lit ? "#FFF6D0" : "#7D869C", at: [x, -0.036, 0.021] })), { g: BX(0.06, 0.012, 0.02), c: "#2B3042", at: [0, -0.068, 0] }];
const Hundred: React.FC<{ y: number; n: number; k: number; seed: string; any?: number; cols?: number }> = ({ y, n, k, seed, any = 0, cols = 20 }) => {
  const order = seed === "row" ? Array.from({ length: 100 }, (_, i) => i) : once(`bm-ord${seed}`, () => Array.from({ length: 100 }, (_, i) => i).sort((a, b) => rnd(`${seed}${a}`) - rnd(`${seed}${b}`))), on = Math.floor(n * clamp01(k) + 1e-6), lit: THREE.Matrix4[] = [], off: THREE.Matrix4[] = [], blue: THREE.Matrix4[] = [];
  for (let r = 0; r < 100; r++) { const i = order[r], c = i % cols, q = Math.floor(i / cols), rows = 100 / cols, z = r < on ? 0.03 * Math.max(0, 1 - (n * clamp01(k) - r) / 6) : 0; (r < any ? blue : r < on ? lit : off).push(new THREE.Matrix4().makeTranslation((c - (cols - 1) / 2) * 0.098, y + ((rows - 1) / 2 - q) * 0.146, z)); }
  return <>{off.length ? <Inst geo={build("bm-tr0", trainParts(false))} mat={painted(0.7)} ms={off} /> : null}{lit.length ? <Inst geo={build("bm-tr1", trainParts(true))} mat={painted(0.5, { emissive: "#5A2A10", glow: 0.5 })} ms={lit} /> : null}{blue.length ? <Inst geo={build("bm-tr2", trainParts(true, "#3F8FE0"))} mat={painted(0.5, { emissive: "#10305A", glow: 0.5 })} ms={blue} /> : null}</>;
};
const Big: React.FC<{ y: number; on: number; n: string; label: string; hot?: boolean }> = ({ y, on, n, label, hot }) => on <= 0.01 ? null : <><Tag x={330} y={y} on={on} size={50} bg="#1B2236" ink="#FFFFFF" line="#1B2236">{label}</Tag><Tag x={806} y={y} on={on} size={84} bg={hot ? WARM : "#FFFFFF"}>{n}</Tag></>;
const Count: Sh = ({ t, T }) => {
  const second = t > T.now - 0.3, a = second ? 1 : smooth((t - T.wo - 0.3) / Math.max(0.6, T.p38 + 0.5 - T.wo)), b = smooth((t - T.now) / Math.max(0.8, T.p67 + 0.3 - T.now)), drift = 0.02 * Math.sin(t * 0.7), v = shotAt(0, [{ at: 0, c: [0.02, 0, 0], h: 2.16, yaw: drift, pitch: 0.02, fov: 30 }]);
  return (
    <>
      <Studio view={v} at={[0, 0, 0]} area={1.6} floor={false} bg="#1B2236" light={2.2} keyDir={[1.5, 3, 5]} creases={0}><Hundred y={0.62} n={38} k={a} seed="w" /><Hundred y={-0.46} n={67} k={second ? b : 0} seed="b" /></Studio>
      <Big y={300} on={second ? 1 : pop(t, T.wo + 0.1)} n={`${Math.round(38 * a)}%`} label="առանց Բեթմենի" />
      <Big y={762} on={second ? 1 : pop(t, T.wo + 0.3)} n={second ? `${Math.round(67 * b)}%` : "?"} label="Բեթմենի հետ" hot={second} />
      <Small on={second ? smooth((t - T.p67 - 0.3) / 0.3) : 0} y={1172}>մեկ հետազոտություն, 138 ուղևորություն</Small>
    </>
  );
};
const Small: React.FC<{ on: number; y: number; x?: number; children: React.ReactNode }> = ({ on, y, x = 540, children }) => on <= 0.01 ? null : <div style={{ position: "absolute", left: x - 500, width: 1000, top: y, textAlign: "center", fontFamily: FONT, fontSize: 36, fontWeight: 700, color: "#C7D0E4", opacity: on }}>{children}</div>;
// "Magic? Don't rush": of the 67 about 38 would have been lit without him
const Base: Sh = ({ t, T }) => {
  const any = Math.floor(38 * smooth((t - T.some + 0.1) / Math.max(0.9, T.saw + 0.4 - T.some)) + 1e-6), v = shotAt(0, [{ at: 0, c: [0.27, -0.06, 0], h: 1.6, yaw: 0.02 * Math.sin(t * 0.7), pitch: 0.02, fov: 30 }]), q = pop(t, T.saw + 0.4);
  return (
    <>
      <Studio view={v} at={[0, 0, 0]} area={1.6} floor={false} bg="#1B2236" light={2.2} keyDir={[1.5, 3, 5]} creases={0}><Hundred y={0} n={67} k={1} seed="row" any={any} cols={10} /></Studio>
      <Tag x={540} y={232} on={during(t, T.bas + 0.05, T.some - 0.1, 0.2)} size={76}>կախարդա՞նք</Tag>
      <Tag x={842} y={486} on={any > 0 ? pop(t, T.some) : 0} size={92} bg="#3F8FE0" ink="#FFFFFF">{any}</Tag><Small x={842} y={562} on={any > 0 ? clamp01((t - T.some) / 0.3) : 0}>կզիջեին</Small><Small x={842} y={606} on={any > 0 ? clamp01((t - T.some) / 0.3) : 0}>առանց նրա էլ</Small>
      <Tag x={842} y={806} on={q} size={92} bg="#E8573F" ink="#FFFFFF">?</Tag><Small x={842} y={882} on={clamp01(q)}>մնացածը</Small>
    </>
  );
};
// ---------------------------------------------------------------- the other carriage: he comes in by the far door and just stands there
const Other: Sh = ({ t, T }) => {
  const go = smooth((t - T.door2 + 0.6) / 2.0), at: V3 = [lerp(-1.95, THERE[0], smooth(go * 1.3)), 0, lerp(FAR, THERE[2], smooth((go - 0.45) / 0.55))], yaw = lerp(HP, 0.02, smooth((go - 0.6) / 0.35)), v = [{ at: 0, ...ALONG, h: 2.6 }, { at: T.bat, dur: 4, ...ALONG, h: 2.4, c: [0, 1.15, -1.6] as V3 }, { at: T.apart - 0.3, dur: 3.5, ...ALONG, h: 2.5, c: [0, 1.12, -1.4] as V3 }], view = shotAt(t, v), gap = pop(t, T.apart + 0.15);
  return (
    <>
      <Metro t={t} keys={v} car={{ run: go > 0.98 ? 1 : 0, open: [0, smooth((t - T.door2 + 1.1) / 0.5) * (1 - smooth((t - T.apart + 0.6) / 0.5))], out: go > 0.98 ? "tunnel" : "milan" }}>
        <Riders t={t} /><Mum at={HERE} yaw={Math.PI * 0.94} t={t} />
        <Batman at={at} yaw={yaw} t={t} go={go > 0.01 && go < 0.98 ? go * 1.9 : 0} pose={go >= 0.98 ? { arms: [{ swing: 0.05, out: 0.16, bend: 0.2 }, { to: [0.46, 1.42, 0.12], pole: [1, -0.4, 0] }] } : {}} />
        {gap > 0.02 ? <Seg a={[HERE[0], 0.03, HERE[2] - 0.25]} b={[HERE[0] + (THERE[0] - HERE[0]) * gap, 0.03, lerp(HERE[2] - 0.25, THERE[2] + 0.25, clamp01(gap))]} r={0.016} mat={clay(WARM, { emissive: WARM, glow: 0.5 })} shadow={false} /> : null}
      </Metro>
      <Tag p={[0.42, 0.06, -1.7]} view={view} on={gap} size={46}>մոտ 3 մ</Tag>
    </>
  );
};
// ---------------------------------------------------------------- they are asked why, with him in plain sight
const ASKED = [LEFT[1], HERO, RIGHT[1]];
const Ask: Sh = ({ t, T }) => {
  const n = t < T.right - 0.1 ? 0 : 1, since = [T.ask, T.right - 0.1][n], un = t > T.uns - 0.05, k = pop(t, since, 0.4), look = ASKED[un ? 2 : n] ?? HERO, hush = smooth((t - T.name + 0.1) / 0.6), shrug = un ? smooth((t - T.p44 + 0.1) / 0.35) : 0;
  const me: V3 = [lerp(-0.2, -0.26, shrug), 0, -0.55], keys: Shot[] = [{ at: 0, c: [0.02, 1.2, -0.7], h: 1.42, yaw: 0.05, pitch: 0.03, fov: 42 }, { at: T.name - 0.2, dur: 1.1, c: [0.18, 1.3, -1.7], h: 1.12, yaw: 0.05, pitch: 0.03, fov: 42 }, { at: T.uns - 0.05, c: [0, 1.22, -0.6], h: 1.3, yaw: 0.0, pitch: 0.03, fov: 40 }, { at: T.uns, dur: 5, c: [0, 1.26, -0.6], h: 1.12, yaw: 0, pitch: 0.03, fov: 40 }];
  const arms: ToyPose["arms"] = shrug > 0.02 ? [{ to: [lerp(-0.25, -0.42, shrug), lerp(0.8, 1.14, shrug), 0.2], pole: [-1, -0.8, 0] }, { to: [lerp(0.25, 0.42, shrug), lerp(0.8, 1.14, shrug), 0.2], pole: [1, -0.8, 0] }] : n === 1 ? [{ swing: 0.1, out: 0.14, bend: 0.3 }, { to: [0.28, 1.12, 0.32], pole: [1, -0.6, 0] }] : [{ swing: 0.08, out: 0.14, bend: 0.3 }, { swing: 0.12, out: 0.14, bend: 0.5 }];
  const talk = un ? 0 : 0.3 * Math.max(0, Math.sin(t * 13)) * during(t, since + 0.2, since + 1.5, 0.2), batAt: V3 = [0.32, 0, -2.6];
  return (
    <>
      <Metro t={t} keys={keys} car={{ run: 0, out: "milan" }}>
        <Riders t={t} skip={(z) => z > -0.9} />
        <Man at={me} yaw={un ? 0 : 0.28} look={look} scale={un ? 1 : lerp(0.9, 1, k)} pose={{ arms, head: un ? { yaw: 0, pitch: 0, roll: 0.16 * shrug } : { yaw: 0.25, pitch: 0.02 }, face: un ? { smile: -0.1, brow: 0.9, blush: 0.4 } : { smile: 0.6, open: talk, brow: 0.3, blush: 0.4 } }} eyes={{ yaw: un ? 0.1 * Math.sin(t * 2) : 0.4, pitch: un ? 0.1 : 0, open: 1 }} hands={shrug > 0.02 ? [{ i: 0, dir: [-0.7, 0.35, 0.6], up: [0, -1, 0.2], pose: "flat" }, { i: 1, dir: [0.7, 0.35, 0.6], up: [0, -1, 0.2], pose: "flat" }] : []} />
        {un ? null : <Man at={[0.66, 0, 0.02]} yaw={-2.35} look={L("#F4EFE6", "#4A5578", "#2C2430", "short")} pose={{ arms: [{ to: [-0.1, 1.02, 0.3], pole: [-1, -0.5, 0] }, { to: [0.1, 1.04, 0.3], pole: [1, -0.5, 0] }], head: { yaw: 0, pitch: 0.05 + 0.05 * Math.sin(t * 4) }, face: { smile: 0.3 } }} onHead={<Glasses />}><group position={[0, 1.08, 0.36]} rotation={[-0.5, Math.PI, 0]}><RBox at={[0, 0, 0]} size={[0.26, 0.19, 0.014]} r={0.01} mat={gloss("#2B2F3A")} /></group></Man>}
        <Batman at={batAt} yaw={0.04} t={t} id="ask" see={hush > 0.5 || un ? [0.2, 1.4, 3] : undefined} pose={{ arms: hush > 0.3 ? [{ swing: 0.05, out: 0.15, bend: 0.2 }, { to: [0.16, lerp(0.9, 1.22, hush), 0.3], pole: [1, -0.6, 0] }] : [{ swing: 0.05, out: 0.15, bend: 0.2 }, { swing: 0.05, out: 0.15, bend: 0.2 }], face: { smile: lerp(0.2, -0.6, hush), worry: 0.7 * hush, brow: 0.2, blush: 0.3 } }} />
      </Metro>
      <Tag x={540} y={300} on={during(t, T.whyQ - 0.1, T.ans + 0.3, 0.2)} size={62} bg="#FFFFFF">ինչո՞ւ</Tag>
      <Tag x={540} y={300} on={un ? during(t, T.seen - 0.05, T.p44 - 0.1, 0.18) : 0} size={58} bg="#FFFFFF">Բեթմենին տեսա՞ք</Tag>
      <Tag x={430} y={330} on={during(t, T.preg - 0.05, T.right - 0.12, 0.18)} size={60} bg={WARM}>կինը հղի է</Tag>
      <Tag x={430} y={330} on={during(t, T.right, T.name - 0.1, 0.18)} size={60} bg={WARM}>այդպես է ճիշտ</Tag>
      <Tag x={540} y={262} on={un ? pop(t, T.p44 - 0.1) : 0} size={104} bg="#FFFFFF">32-ից 14-ը</Tag>
      <Tag x={300} y={470} on={un ? pop(t, T.no - 0.05) : 0} size={76} bg={WARM}>ոչ</Tag>
    </>
  );
};
// ---------------------------------------------------------------- the carriage on autopilot
const Why: Sh = ({ t, T }) => {
  const d = smooth((t - T.hyp) / 1.2);
  return (
    <>
      <Metro t={t} keys={[{ at: 0, ...ALONG, h: 2.35, c: [0, 1.1, -1.3] }, { at: T.why, dur: 11, ...ALONG, h: 1.95, c: [0, 1.05, -1.7] }]} car={{ run: 1, dim: d }} light={lerp(2.1, 0.55, d)} ambient={lerp(0.95, 0.5, d)}>
        <Riders t={t} nod={d} />
        <pointLight position={[0, 1.7, -0.9]} color={COLD} intensity={1.6 * d} distance={4} decay={1.6} /><pointLight position={[0, 1.7, -2.6]} color={COLD} intensity={1.6 * d} distance={4} decay={1.6} />
      </Metro>
      <Tag x={540} y={262} on={during(t, T.why + 0.1, T.hyp - 0.1, 0.25)} size={64}>մնացածնե՞րը</Tag>
      <Tag x={540} y={262} on={during(t, T.hyp + 0.15, T.auto - 0.1, 0.25)} size={64}>վարկած</Tag>
      <Tag x={540} y={262} on={during(t, T.auto, T.wav - 0.05, 0.25)} size={64} bg={COLD}>մեխանիկորեն</Tag>
    </>
  );
};
// ---------------------------------------------------------------- one wakes, then the neighbour: the wave runs from him towards us
const Wave: Sh = ({ t, T }) => {
  const t0 = T.one - 0.15, tEnd = Math.max(t0 + 2.6, T.maybe + 0.6), front = (z: number, s: number) => t0 + (tEnd - t0) * clamp01((z + 2.95) / 3.0) * 0.94 + (s > 0 ? 0.16 : 0), wake = (z: number, s: number) => clamp01((t - front(z, s)) / 0.55), sky = smooth((t - t0) / (tEnd - t0)), up = clamp01((t - T.last1 + 0.2) / 1.0);
  const glows = ([-1, 1] as const).flatMap((s) => SEATS.map((z) => { const q = t - front(z, s); return glow([s * 1.02, 1.32, z], q > 0 ? Math.exp(-q * 1.3) * clamp01(q / 0.18) : 0); })).flat();
  return (
    <>
      <Metro t={t} keys={[{ at: 0, ...ALONG, h: 2.3, c: [0, 1.12, -1.75] }, { at: T.wav, dur: Math.max(2, T.last1 - T.wav), ...ALONG, h: 2.62 }]} car={{ run: 1, dim: 1 - sky }} light={lerp(0.7, 2.1, sky)} ambient={lerp(0.55, 0.95, sky)}>
        <Riders t={t} wakeOf={wake} seeOf={(z, s) => (z < -2.2 ? [THERE[0], 1.5, THERE[2]] : z < -0.9 && t < front(z, s) + 0.7 ? [s * 1.0, 1.25, z - 0.6] : [HERE[0], 1.4, HERE[2]])} offer={(z, s) => (s < 0 && z === SEATS[2] ? up : 0)} />
        <Mum at={[HERE[0] + 0.22 * smooth(up), 0, HERE[2] + 0.1 * smooth(up)]} yaw={up > 0.05 ? lerp(Math.PI * 0.94, -HP * 1.2, smooth(up)) : Math.PI * 0.94} t={t} see={up > 0.3 ? [-0.7, 1.4, -1.15] : undefined} face={{ smile: 0.3 + 0.7 * up, blush: 0.6 }} />
        <Batman at={THERE} yaw={0.02} t={t} pose={{ arms: [{ swing: 0.05, out: 0.16, bend: 0.2 }, { to: [0.46, 1.42, 0.12], pole: [1, -0.4, 0] }] }} />
        <Soft pts={glows} color={WARM} />
      </Metro>
      <Tag x={540} y={262} on={during(t, T.wav + 0.2, T.dou - 0.1, 0.25)} size={64}>վարկած</Tag>
    </>
  );
};
// ---------------------------------------------------------------- or it is the hero; and who has not been tried yet
const HEART: [number, number][] = [[0, -0.12], [0.075, -0.045], [0.125, 0.02], [0.115, 0.08], [0.062, 0.102], [0.018, 0.08], [0, 0.05], [-0.018, 0.08], [-0.062, 0.102], [-0.115, 0.08], [-0.125, 0.02], [-0.075, -0.045]];
const Doubt: Sh = ({ t, T }) => {
  const h = t > T.hen - 0.45, op = h ? smooth((t - T.hen + 0.4) / 0.5) : 0, go = smooth((t - T.hen - 0.1) / 0.9), turn = smooth((t - T.remind + 0.1) / 0.6), k = pop(t, T.dou + 0.35), w = h ? smooth((t - T.hen - 0.5) / 0.4) : smooth((t - T.dou - 0.2) / 0.4), bob = 0.012 * Math.sin(t * 2.4);
  const keys: Shot[] = [{ at: 0, c: [-1.1, 1.28, -2.65], h: 1.3, yaw: HP, pitch: 0.02, fov: 40 }, { at: T.dou, dur: 5, c: [-1.1, 1.3, -2.65], h: 1.18, yaw: HP, pitch: 0.02, fov: 40 }, { at: T.hen - 0.45, ...DOOR, h: 2.2 }, { at: T.hen, dur: 4, ...DOOR, h: 1.95 }], see: V3 = h ? [-1.2, 1.4, FAR] : [0.4, 1.7, -3.2];
  return (
    <>
      <Metro t={t} keys={keys} car={{ run: h ? 0 : 1, open: [0, op], out: h ? "milan" : "tunnel", ...across }} at={[-1.2, 0.8, -3.3]} area={2.8} keyDir={[4, 5, 2.4]}>
        <Row2 t={t} wake={w} see={see} />
        {h ? <Hen at={[lerp(-2.1, -1.0, go), 0, FAR]} yaw={HP} t={t} flap={smooth((t - T.hen - 0.6) / 0.4)} /> : [-2.95, -2.35].map((z, i) => <group key={z} position={[-0.98, 1.74 + bob * (i ? -1 : 1), z]} rotation={[0, HP, 0]} scale={k}><group rotation={[0, Math.PI * turn, 0]} scale={turn < 0.5 ? 1.25 : 1}>{turn < 0.5 ? <Sign at={[0, 0, 0]} /> : <group rotation={[0, Math.PI, 0]}><Puff name="bm-heart" pts={HEART} depth={0.03} bevel={0.018} mat={gloss("#F0476B")} /></group>}</group></group>)}
      </Metro>
      <Tag x={540} y={262} on={during(t, T.dou + 0.1, T.hen - 0.5, 0.25)} size={64}>կամ գուցե…</Tag>
      <Tag x={540} y={262} on={h ? pop(t, T.hen + 0.5) : 0} size={64} bg={WARM}>չեն փորձել</Tag>
    </>
  );
};
// ---------------------------------------------------------------- Yerevan: shoes in the open door; then we look up
const Closing: Sh = ({ t, T }) => {
  const up = smooth((t - T.head + 0.55) / 0.9);
  return (
    <Metro t={t} keys={[{ at: 0, ...DOOR, c: [-0.95, 0.1, FAR], h: 0.5, fov: 46, pitch: 0.42 }, { at: T.clo, dur: T.head - T.clo - 0.6, ...DOOR, c: [-0.95, 0.12, FAR], h: 0.56, fov: 46, pitch: 0.4 }, { at: T.head - 0.55, dur: 0.95, ...DOOR, c: [-1.2, 1.34, FAR], h: 1.86, fov: 62, pitch: 0.03 }]} car={{ run: 0, open: [0, 1], out: "yerevan", ...across }} at={[-1.2, 0.8, FAR]} area={2.8} keyDir={[4, 5, 2.4]}>
      <Row2 t={t} wake={0} />
      <RBox at={[-3.52, 1.98, FAR]} size={[0.05, 0.36, 2.3]} r={0.03} mat={clay("#7A3B34", { rough: 0.7 })} shadow={false} /><Words at={[-3.48, 1.98, FAR]} rot={[0, HP, 0]} h={0.21} max={2.1} color="#FFF3DC">ԵՐԻՏԱՍԱՐԴԱԿԱՆ</Words>
      <Mum at={[-0.95, 0, FAR]} yaw={HP} t={t} see={up > 0.5 ? [2.2, 1.35, FAR] : [-0.9, 1.0, FAR + 1.2]} face={{ smile: 0.2 + 0.7 * up, blush: 0.6, brow: 0.3 }} />
    </Metro>
  );
};

const Scene = film(times, (T) => [[-1, Hook], [T.set - 0.05, Setup], [T.wo - 0.05, Count], [T.bat - 0.05, Other], [T.now - 0.12, Count], [T.ask - 0.05, Ask], [T.bas - 0.05, Base], [T.why - 0.05, Why], [T.wav - 0.05, Wave], [T.dou - 0.05, Doubt], [T.clo - 0.05, Closing]], "Բեթմենը|մետրոյում", "Շուրջդ|նայիր", { dip: NIGHT, size: 92 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: 0.15, name: "whoosh" }, { t: T.enters, name: "thud" }, { t: T.woman - 0.2, name: "swish" }, { t: T.belly, name: "pop" }, { t: T.p38, name: "tick" }, { t: T.door2 - 0.9, name: "whoosh" }, { t: T.p67 + 0.2, name: "ding" }, { t: T.preg - 0.1, name: "pop" }, { t: T.right - 0.05, name: "pop" }, { t: T.p44, name: "thud" },
    { t: T.one, name: "pluck1" }, { t: T.next, name: "pluck2" }, { t: T.maybe + 0.3, name: "pluck3" }, { t: T.last1, name: "chime" }, { t: T.hen - 0.35, name: "whoosh" }, { t: T.head, name: "swish" }];
};
export const BATMAN_METRO: StudioDef = { id: "BatmanMetro3D", short: "batman_metro", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"], card: "over" };
