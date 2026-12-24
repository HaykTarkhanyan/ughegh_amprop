// amberd_road: the road to Amberd where cars roll uphill (03_shorts/amberd_road: script, FACTS.md). 3D studio (DECISIONS #77, #81).
//   hook     a cabriolet Zhiguli in neutral rolls "up" the road; magnet: a bottle and water do the same; a magnet under the road? it pulls neither plastic nor water
//   map      the real relief round the place (NASA SRTM), the road's real height profile (heights x6), 6 m and 1 m per 100 m; four height maps, none shows a climb
//   turn     so the car rolls down: the eye is wrong
//   lab      three boards on a table, all downhill: 16 of 20 see the middle one climb, 4 level, 0 down; tape: a roll of tape "climbs" it
//   why      the brain measures by the horizon, the mountains hide it; it takes the steep road for the floor
//   tilt     the hook's picture in a frame, turned until the true horizon lies level (Ararat stands upright again)
//   others   the 22 places the paper lists; a spirit level turns the arrow round; closing: water on the level, the eye shrugs
// Colours: orange = what the eye sees, blue = what is really so (level, down, water).
// One world for hook, bottle, water and tilt: everything in it goes down to the right (13 degrees around, 3.5 at the spot; enlarged, the tag says so). `Rolled` turns it by ROLL
// round the line of sight, which is the mistake of the eye; the tilt beat turns the finished picture back by the same angle. Nothing else changes between the two.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/amberd_road.json";
import REL from "../data/amberd_relief.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, BrainToy, INKY, Lathe, RBox, Seg, Studio, Tag, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook, ToyPose, View } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft, smooth } from "./parts/air";
import { EyePerson, cap } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Cuff, Hand, SKIN, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Copies, Folk } from "./parts/folk";
import { Globe, onGlobe } from "./parts/globe";
import { canvasMat, withFont } from "./parts/paint";
import { CoatFront, CoatSkirt, Glasses } from "./parts/things";
import { Ararat, Sky } from "./parts/winter";
import { BX, Built, CY, SP, build, once, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";

const SEEN = "#FF8A1F", TRUE = "#1F86C9";
const r10 = (k: number) => Math.round(k * 10) / 10;
const rad = Math.PI / 180;
const bump = (t: number, at: number, d: number) => { const u = (t - at) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u); };

const times = (S: Timeline) => ({
  hook: S.beat("hook"), neutral: S.at("hook", "նեյտրալի"), starts: S.at("hook", "սկսում"), toward: S.at("hook", "Դեպի"), up: S.at("hook", "վեր"),
  mag: S.beat("magnet"), bottle: S.at("magnet", "Շիշն"), water: S.at("magnet", "ջուրն"), say: S.at("magnet", "Ասում"), under: S.at("magnet", "գետնի"), is: S.at("magnet", "մագնիս", 0), but: S.at("magnet", "Բայց"), plastic: S.at("magnet", "պլաստիկե"), nor: S.at("magnet", "ո՛չ", 1), wat2: S.at("magnet", "ջուրը"),
  map: S.beat("map"), found: S.at("map", "գտանք"), sat: S.at("map", "արբանյակային"), looked: S.at("map", "նայեցինք"), heights: S.at("map", "բարձրությունները"), first: S.at("map", "Սկզբում"), steep: S.at("map", "կտրուկ"), m100: S.at("map", "100"), m6: S.at("map", "6"), here: S.at("map", "հենց"), m1: S.at("map", "1", 1), four: S.at("map", "4"), none: S.at("map", "ոչ"), rise: S.at("map", "վերելք"),
  turn: S.beat("turn"), down: S.at("turn", "ներքև"), wrong: S.at("turn", "Սխալվում"), eye: S.at("turn", "աչքդ"),
  lab: S.beat("lab"), table: S.at("lab", "սեղանի"), b1: S.at("lab", "կտրուկ", 0), b2: S.at("lab", "մեղմ", 0), b3: S.at("lab", "կտրուկ", 1), whole: S.at("lab", "Ամբողջն"), falls: S.at("lab", "իջնում", 0), n20: S.at("lab", "20"), n16: S.at("lab", "16-ին"), rises: S.at("lab", "բարձրանում"), n4: S.at("lab", "4-ին"), flat: S.at("lab", "հարթ"), nobody: S.at("lab", "ոչ"), saw: S.at("lab", "չտեսավ"),
  tape: S.beat("tape"), up2: S.at("tape", "այն"), roll: S.at("tape", "գլանակ"), put: S.at("tape", "դրեցին"), rose: S.at("tape", "բարձրացավ"), people: S.at("tape", "Մարդիկ"), some: S.at("tape", "ոմանք"), fear: S.at("tape", "վախենում"),
  why: S.beat("why"), brain: S.at("why", "Ուղեղդ"), horizon: S.at("why", "հորիզոնով"), hills: S.at("why", "սարերում"), hidden: S.at("why", "երևում"), steep2: S.at("why", "Կտրուկ"), flatter: S.at("why", "հարթ"), beside: S.at("why", "կողքի"), climb: S.at("why", "վերելք"),
  tilt: S.beat("tilt"), turnIt: S.at("tilt", "թեքենք"), level: S.at("tilt", "հորիզոնն"), straight: S.at("tilt", "ուղիղ"), see: S.at("tilt", "Տեսնո"), road: S.at("tilt", "Ճանապարհն"), goes: S.at("tilt", "իջնում"),
  oth: S.beat("others"), n22: S.at("others", "20-ից"), where: S.at("others", "Որտեղ"), measured: S.at("others", "չափել"), always: S.at("others", "միշտ"), opp: S.at("others", "հակառակն"),
  close: S.beat("closing"), phone: S.at("closing", "հեռախոսիդ"), lev: S.at("closing", "հարթաչափով"), knows: S.at("closing", "Ջուրը"), below: S.at("closing", "ներքևը"), yours: S.at("closing", "Աչքդ"), end: S.beat("closing").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ people
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose };
type ManP = { at?: V3; yaw?: number; scale?: number; pose: ToyPose; hands?: HandSpec[]; eyes?: EyesP; look?: ToyLook; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const HERO: ToyLook = { top: INKY.teal, legs: "#5B5F78", hair: "#4A3428", sleeve: SKIN };
const Man: React.FC<ManP> = ({ look = HERO, pose, hands = [], eyes = {}, onTorso, children, ...p }) => {
  const now = useT(), shut = (((now + 0.7) % 3.3) + 3.3) % 3.3 < 0.12 ? 0.06 : 1, ps = { ...pose, hip: (pose.hip ?? 0) + 0.003 * Math.sin(now * 2.1) }, w = wrists(ps, [0, 0, 0], 0), bare = look.sleeve === SKIN;
  return (
    <EyePerson look={look} pose={ps} {...p} eyes={{ ...eyes, open: (eyes.open ?? 1) * shut }} onTorso={<>{bare ? [-1, 1].map((s) => <Ball key={s} at={[s * 0.188, 0.432, 0]} r={[0.08, 0.088, 0.08]} mat={clay(look.top ?? INKY.teal, { rough: 0.8 })} />) : null}{onTorso}</>}>
      {hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} />{bare ? null : <Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} />}</group>)}
      {children}
    </EyePerson>
  );
};
// the dog of seasons_tilt; its nose to +x
type PupP = { at: V3; yaw?: number; s?: number; t: number; pitch?: number; up?: number; sit?: boolean; run?: number; tip?: number; ears?: number };
const Pup: React.FC<PupP> = ({ at, yaw = 0, s = 1, t, up = 0, sit, run = 0, tip = 0, pitch = 0, ears = 0 }) => {
  const f = clay("#D0925A", { rough: 0.9 }), d = clay("#8A5A35", { rough: 0.9 }), k = gloss("#2B2530"), leg = (p: number) => 0.09 * run * Math.sin(t * 22 + p), fly = ears * (0.1 + 0.03 * Math.sin(t * 27));
  return (
    <group position={at} rotation={[0, yaw, pitch, "YXZ"]} scale={s}>
      <group position={[0, 0.03 * run * Math.abs(Math.sin(t * 11)), 0]} rotation={[0, 0, sit ? 0.42 : 0]}><RBox at={[sit ? 0.06 : 0, sit ? 0.31 : 0.36, 0]} size={[0.56, 0.27, 0.25]} r={0.125} mat={f} /></group>
      {[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[0.2, 0.32, q * 0.075]} b={[0.2 + leg(q * 1.6), 0.045, q * 0.075]} r={0.042} mat={f} />{sit ? <><Ball at={[-0.12, 0.12, q * 0.11]} r={[0.14, 0.11, 0.07]} mat={f} /><Seg a={[-0.1, 0.045, q * 0.13]} b={[0.05, 0.04, q * 0.13]} r={0.04} mat={f} /></> : <Seg a={[-0.19, 0.32, q * 0.075]} b={[-0.19 - leg(q * 1.6), 0.045, q * 0.075]} r={0.042} mat={f} />}</React.Fragment>)}
      <Seg a={[0.21, 0.4, 0]} b={[0.31, sit ? 0.62 : 0.56, 0]} r={0.098} r2={0.085} mat={f} />
      <group position={[-0.26, sit ? 0.16 : 0.42, 0]} rotation={[0.35 * Math.sin(t * 9), 0, 0]}><Seg a={[0, 0, 0]} b={[-0.17, 0.19, 0]} r={0.032} mat={d} /></group>
      <group position={[0.33, sit ? 0.68 : 0.61, 0]} rotation={[tip, 0, 0.1 + up]}>
        <Ball at={[0, 0, 0]} r={[0.17, 0.158, 0.158]} mat={f} /><RBox at={[0.16, -0.015, 0]} size={[0.2, 0.095, 0.135]} r={0.045} mat={f} /><Ball at={[0.265, 0.025, 0]} r={0.034} mat={k} />
        {[-1, 1].map((q) => <React.Fragment key={q}><Ball at={[0.115, 0.065, q * 0.095]} r={0.028} mat={k} shadow={false} /><Ball at={[0.136, 0.077, q * 0.098]} r={0.009} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} /><Seg a={[-0.02, 0.12, q * 0.12]} b={[-0.07 - fly * 1.4, -0.05 + fly * 1.6, q * 0.175]} r={0.046} mat={d} /></React.Fragment>)}
      </group>
    </group>
  );
};
// the eye itself, on two legs: iris to where it looks, blush, lids. Its feet are on `at`, it is about 1.25 high
type EyeP = { at: V3; yaw?: number; s?: number; look?: [number, number]; open?: number; blush?: number; arms?: [V3, V3]; roll?: number; sweat?: number; t?: number; brow?: number; step?: number };
const EyeGuy: React.FC<EyeP> = ({ at, yaw = 0, s = 1, look = [0, 0], open = 1, blush = 0, arms = [[-0.62, 0.45, 0.12], [0.62, 0.45, 0.12]], roll = 0, sweat = 0, t = 0, brow = 0, step = 0 }) => {
  const ink = gloss("#2B2530"), R = 0.42, up = -lerp(-0.5, 0.95, clamp01(open)), cy = 0.8 + 0.015 * Math.sin(t * 3), g = r10(blush);
  return s <= 0.02 ? null : (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.15, cy - 0.36, 0]} b={[q * 0.17, 0.05 + 0.08 * Math.max(0, q * step), 0]} r={0.032} mat={ink} /><RBox at={[q * 0.175, 0.045 + 0.08 * Math.max(0, q * step), 0.05]} size={[0.15, 0.09, 0.26]} r={0.043} mat={clay("#FFFFFF", { rough: 0.5 })} />
        <Seg a={[q * 0.38, cy - 0.06, 0.02]} b={[(q * 0.38 + arms[q < 0 ? 0 : 1][0]) / 2 + q * 0.05, (cy - 0.06 + arms[q < 0 ? 0 : 1][1]) / 2 - 0.04, arms[q < 0 ? 0 : 1][2] / 2]} r={0.028} mat={ink} /><Seg a={[(q * 0.38 + arms[q < 0 ? 0 : 1][0]) / 2 + q * 0.05, (cy - 0.06 + arms[q < 0 ? 0 : 1][1]) / 2 - 0.04, arms[q < 0 ? 0 : 1][2] / 2]} b={arms[q < 0 ? 0 : 1]} r={0.028} mat={ink} /><Ball at={arms[q < 0 ? 0 : 1]} r={0.068} mat={clay("#FFFFFF", { rough: 0.5 })} /></group>)}
      <group position={[0, cy, 0]} rotation={[0, 0, roll]}>
        <Ball at={[0, 0, 0]} r={R} mat={gloss("#FFFFFF", { rough: 0.18, coat: 1, env: 0.7 })} />
        <group rotation={[-look[1], look[0], 0, "YXZ"]}><mesh geometry={cap(R * 1.008, 0.56)} material={gloss("#1B2A44", { rough: 0.15, coat: 1 })} /><mesh geometry={cap(R * 1.014, 0.5)} material={gloss("#7A5230", { rough: 0.15, coat: 1, emissive: "#7A5230", glow: 0.12 })} /><mesh geometry={cap(R * 1.02, 0.25)} material={gloss("#14111A", { rough: 0.08, coat: 1 })} /><Ball at={[0.1, 0.12, R * 0.965]} r={0.045} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} shadow={false} /></group>
        <group rotation={[up, 0, 0]}><mesh geometry={once("am-lid", () => new THREE.SphereGeometry(0.42 * 1.05, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay(SKIN, { rough: 0.55 })} castShadow /><mesh rotation={[Math.PI / 2, 0, 0]} geometry={once("am-lash", () => new THREE.TorusGeometry(0.42 * 1.05, 0.013, 10, 60, 2.5).rotateZ((Math.PI - 2.5) / 2))} material={ink} /></group>
        <group rotation={[1.0, 0, 0]}><mesh geometry={once("am-lid2", () => new THREE.SphereGeometry(0.42 * 1.04, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2))} material={clay(SKIN, { rough: 0.55 })} /></group>
        {[-1, 1].map((q) => <Seg key={q} a={[0, 0.425 + 0.035 * Math.max(0, brow), 0.24]} b={[q * 0.17, 0.375 + 0.035 * Math.max(0, brow), 0.25]} r={0.022} r2={0.013} mat={clay("#4A3428")} />)}
        {g > 0 ? [-1, 1].map((q) => <Ball key={q} at={[q * 0.3, -0.19, 0.27]} r={[0.085, 0.05, 0.03]} rot={[0, q * 0.75, 0]} mat={clay("#F0607E", { opacity: 0.75 * g })} shadow={false} />) : null}
        {sweat > 0.02 ? <Ball at={[0.3, 0.24 - 0.12 * ((t * 0.9) % 1), 0.27]} r={[0.03, 0.045, 0.03]} mat={gloss("#7CC7F2")} shadow={false} /> : null}
      </group>
    </group>
  );
};
// a horseshoe magnet with a face, its ends up; 1.9 high
const magGeo = () => build("am-mag", (): Part[] => [{ g: once("am-arc", () => new THREE.TorusGeometry(0.6, 0.25, 18, 44, Math.PI).rotateZ(Math.PI)), c: "#C8232C" }, ...[-1, 1].flatMap((s): Part[] => [{ g: CY(0.25, 0.42, 30), c: "#C8232C", at: [s * 0.6, 0.2, 0] }, { g: CY(0.255, 0.3, 30), c: "#D3D9E0", at: [s * 0.6, 0.55, 0] }])]);
const Mag: React.FC<{ at: V3; s?: number; rot?: number; strain?: number; t: number; look?: number; face?: boolean; field?: number }> = ({ at, s = 1, rot = 0, strain = 0, t, look = 0, face = true, field = 0 }) => {
  const ink = gloss("#2B2530"), sh = 0.02 * strain * Math.sin(t * 41);
  return (
    <group position={[at[0] + sh * s, at[1], at[2]]} rotation={[0, 0, rot]} scale={s}>
      <Built g={magGeo()} mat={painted(0.3, { env: 0.8, coat: 0.6 })} />
      {face ? <group position={[0, -0.6, 0.25]}>{[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.15, 0.06, -0.01]} r={[0.085, 0.1, 0.05]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[q * 0.15 + 0.03 * look, 0.075, 0.035]} r={[0.036, 0.046, 0.02]} mat={ink} shadow={false} /><Seg a={[q * 0.07, 0.17 + 0.03 * strain, 0]} b={[q * 0.24, 0.2 - 0.05 * strain, -0.01]} r={0.017} mat={ink} shadow={false} /></group>)}<Seg a={[-0.08, -0.09 - 0.02 * strain, 0.02]} b={[0.08, -0.09 + 0.04 * (1 - strain), 0.02]} r={0.018} mat={ink} shadow={false} /></group> : null}
      {field > 0.02 ? [0, 1, 2].map((i) => { const u = (((t * 0.7 + i / 3) % 1) + 1) % 1, a = r10(field * Math.sin(Math.PI * u) * 0.8); return a <= 0.05 ? null : <mesh key={i} position={[0, 0.8 + 1.5 * u, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.75 + 0.5 * u} material={clay("#9B7BE0", { opacity: a, emissive: "#9B7BE0", glow: 0.5 })}><torusGeometry args={[1, 0.035, 10, 60]} /></mesh>; }) : null}
    </group>
  );
};

// ================================================================ the world of the slope: x along the road (down to the right), z to the camera, y up. True downhill everywhere
const A1 = 13 * rad, A2 = 3.5 * rad, ROLL = 11 * rad, s1 = Math.tan(A1), s2 = Math.tan(A2), X0 = -6, X1 = 6.6;
const spl = (u: number, b = 0.55) => b * Math.log(1 + Math.exp(u / b));
const ryRaw = (x: number) => -s1 * x + (s1 - s2) * (spl(x - X0) - spl(x - X1)), RY0 = ryRaw(0);
const ry = (x: number) => ryRaw(x) - RY0;
const slope = (x: number) => Math.atan((ry(x + 0.05) - ry(x - 0.05)) / 0.1);
const hash = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const fbm = (x: number, y: number) => 0.55 * noise(x, y) + 0.3 * noise(x * 2.1 + 7, y * 2.1) + 0.15 * noise(x * 4.3, y * 4.3 + 5);
const field = (name: string, [x0, x1, nx]: V3, [z0, z1, nz]: V3, y: (x: number, z: number) => number, col: (x: number, z: number) => THREE.Color): THREE.BufferGeometry => once(`am-f|${name}`, () => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), P = g.attributes.position, c: number[] = [];
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, y(x, z)); const k = col(x, z); c.push(k.r, k.g, k.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
});
const C = (h: string) => once(`am-c|${h}`, () => new THREE.Color(h));
const mixc = (a: string, b: string, k: number) => C(a).clone().lerp(C(b), clamp01(k));
const grass = (x: number, z: number) => { const n = fbm(x * 0.35, z * 0.35), m = noise(x * 1.7 + 30, z * 1.7); return mixc("#C9A55C", "#8FA24E", (n - 0.42) * 3.2).lerp(C("#E3C685"), 0.35 * m); };
const near = (x: number, z: number) => { const u = z - 1.95; return ry(x) + (u <= 0 ? 0 : -0.3 * u - 0.5 * smooth(u / 5) + 0.42 * (fbm(x * 0.5, z * 0.5) - 0.5) * Math.min(1, u)); };
const hillY = (x: number, z: number) => { const u = -z - 1.95; if (u <= 0) return ry(x) - 0.02; const b = lerp(ry(x), -s1 * x - 0.0, smooth(u / 9)); return b + 0.19 * Math.min(u, 24) - 0.5 * Math.max(0, u - 24) + (1.5 * (fbm(x * 0.13 + 3, z * 0.13) - 0.5) * Math.min(1, u / 6) + 0.3 * (fbm(x * 0.6, z * 0.6) - 0.5)) * Math.min(1, u / 1.5); };
const nearGeo = () => field("near", [-46, 50, 190], [1.7, 27, 56], near, (x, z) => z < 2.3 ? mixc("#B79A6A", "#A58A5E", noise(x * 2, z * 3)) : grass(x, z));
const hillGeo = () => field("hill", [-64, 70, 200], [-40, -1.7, 70], hillY, (x, z) => z > -2.3 ? mixc("#B79A6A", "#A58A5E", noise(x * 2, z * 3)) : grass(x + 9, z));
const roadCol = (x: number, z: number) => { const n = fbm(x * 0.9, z * 0.9), e = Math.abs(z) > 1.6 ? 0.5 : 0, patch = noise(x * 0.28 + 11, 2) > 0.66 && Math.abs(z - 0.5) < 0.8 ? 0.32 : 0; return mixc("#8E8A8C", "#6D696F", n + patch).lerp(C("#B79A6A"), e * noise(x * 3, z * 3)); };
const roadGeo = () => field("road", [-46, 50, 420], [-1.78, 1.78, 18], (x, z) => ry(x) + 0.03 - 0.012 * z * z * 0.3, roadCol);
const rocky = () => once("am-rock", () => { const g = new THREE.IcosahedronGeometry(1, 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 0.78 + 0.42 * noise(x * 1.6 + 5, y * 1.6 + z * 1.3 + 9); P.setXYZ(i, x * k, y * k * 0.72, z * k); } g.computeVertexNormals(); return g; });
const bushy = () => once("am-bush", () => { const parts: Part[] = Array.from({ length: 9 }, (_, i) => ({ g: SP(1), c: i % 3 ? "#7C9A4A" : "#94AE58", at: [0.62 * Math.cos(i * 2.4) * (i ? 0.75 : 0), 0.35 + 0.3 * hash(i, 3), 0.62 * Math.sin(i * 2.4) * (i ? 0.75 : 0)] as V3, s: [0.42, 0.4, 0.42] as V3 })); return build("am-bushg", () => parts); });
const tuft = () => once("am-tuft", () => build("am-tuftg", () => Array.from({ length: 7 }, (_, i): Part => ({ g: CY(0.035, 0.42, 5, 0.004), c: i % 2 ? "#B9A04E" : "#D7BC70", at: [0.09 * Math.cos(i * 2.4), 0.18, 0.09 * Math.sin(i * 2.4)], rot: [0.35 * Math.sin(i * 2.4), 0, -0.35 * Math.cos(i * 2.4)] }))));
type It = { p: V3; s?: number | V3; yaw?: number; c?: string };
const strew = (tag: string, n: number, x: [number, number], z: [number, number], y: (x: number, z: number) => number, s: [number, number], cols?: string[]): It[] => once(`am-st|${tag}`, () => Array.from({ length: n }, (_, i) => { const X = lerp(x[0], x[1], random(`${tag}x${i}`)), Z = lerp(z[0], z[1], random(`${tag}z${i}`)); return { p: [X, y(X, Z) + 0.02, Z] as V3, s: lerp(s[0], s[1], Math.pow(random(`${tag}s${i}`), 2)), yaw: random(`${tag}y${i}`) * 6.3, c: cols ? cols[i % cols.length] : undefined }; }));
const STONES = ["#8C8890", "#A39C9A", "#7A7680", "#B58A6C", "#96909A"];
// turns everything by the angle a round the line of sight (counter-clockwise on the page): the mistake of the eye
const Rolled: React.FC<{ view: View; a?: number; children: React.ReactNode }> = ({ view, a = ROLL, children }) => {
  const d = new THREE.Vector3(...view.pos).sub(new THREE.Vector3(...view.look)).normalize(), q = new THREE.Quaternion().setFromAxisAngle(d, a);
  return <group position={view.look} quaternion={q}><group position={[-view.look[0], -view.look[1], -view.look[2]]}>{children}</group></group>;
};
const rolled = (p: V3, view: View, a = ROLL): V3 => { const L = new THREE.Vector3(...view.look), d = new THREE.Vector3(...view.pos).sub(L).normalize(); return new THREE.Vector3(...p).sub(L).applyAxisAngle(d, a).add(L).toArray() as V3; };
// what lies behind the hills: the Ararat valley. The horizon is where it is for the camera, on the level of its eye
const plainGeo = () => once("am-plain", () => { const g = new THREE.PlaneGeometry(150, 40, 420, 260), P = g.attributes.position, c: number[] = [], F = ["#A9BE74", "#C9C07A", "#8FAE66", "#D6C58A", "#9DB56E", "#B8A968"]; for (let i = 0; i < P.count; i++) { const x = P.getX(i), d = 20 - P.getY(i), far = 1 / (0.35 + d), row = Math.floor(9 * far), k = C(F[Math.floor(hash(Math.floor(x * (0.12 + 0.5 * far) + 40 * hash(row, 7)), row) * 6)]).clone(); k.lerp(C("#A3BA9C"), Math.exp(-d / 1.3)); if (hash(Math.floor(x * 1.6), Math.floor(d * 5)) > 0.965 && d > 0.4) k.lerp(C("#5E8A4E"), 0.7); c.push(k.r, k.g, k.b); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; });
const basic = () => once("am-basic", () => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }));
const SKY: [string, string, string] = ["#FFF0DA", "#CFE8F5", "#8FC8EC"];
const ridge = (name: string, h: number, c1: string, c2: string, f: number) => once(`am-ridge|${name}`, () => { const n = 160, pos: number[] = [], col: number[] = [], top = (x: number) => h * (0.62 + 0.6 * fbm(x * f + h, 3)) - s1 * x; for (let i = 0; i < n; i++) { const a = -120 + (240 * i) / n, b = -120 + (240 * (i + 1)) / n; pos.push(a, -60, 0, b, -60, 0, b, top(b), 0, a, -60, 0, b, top(b), 0, a, top(a), 0); for (const q of [c2, c2, c1, c2, c1, c1]) { const k = C(q); col.push(k.r, k.g, k.b); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); return g; });
const Land: React.FC<{ view: View; sink?: number; front?: boolean; vista?: boolean }> = ({ view, sink = 0, front = true, vista }) => {
  const eye = view.pos[1], dn = -34 * smooth(sink);
  return (
    <>
      <Sky c={SKY} />
      {vista ? <><mesh geometry={plainGeo()} material={basic()} position={[0, eye - 20, -104]} renderOrder={-4} /><group position={[0, eye + 0.92, -104.5]}><Ararat at={[-4.6, 0, 0]} s={0.24} /></group></> : null}
      <group position={[0, dn, 0]}>
        <mesh geometry={ridge("a", 9.5, "#B9BEA6", "#C9CBB0", 0.05)} material={basic()} position={[0, 0, -86]} /><mesh geometry={ridge("b", 6.2, "#B7AF7C", "#C8BA82", 0.07)} material={basic()} position={[0, 0, -60]} />
        <mesh geometry={hillGeo()} material={painted(0.95)} castShadow receiveShadow />
        <Copies geo={rocky()} mat={clay("#FFFFFF", { rough: 0.95 })} items={strew("hr", 130, [-34, 38], [-26, -2.6], hillY, [0.1, 0.8], STONES)} /><Copies geo={bushy()} mat={painted(0.95)} items={strew("hb", 90, [-34, 38], [-28, -3.4], hillY, [0.35, 1.2])} /><Copies geo={tuft()} mat={painted(0.95)} items={strew("ht", 260, [-16, 18], [-9, -2.1], hillY, [0.6, 1.5])} shadow={false} />
      </group>
      <mesh geometry={roadGeo()} material={painted(0.95, { env: 0.3 })} receiveShadow />
      {front ? <><mesh geometry={nearGeo()} material={painted(0.95)} receiveShadow castShadow />
        <Copies geo={rocky()} mat={clay("#FFFFFF", { rough: 0.95 })} items={strew("nr", 60, [-20, 24], [2.3, 10], near, [0.08, 0.5], STONES)} /><Copies geo={tuft()} mat={painted(0.95)} items={strew("nt", 240, [-15, 17], [2.5, 9], near, [0.45, 0.95])} shadow={false} /><Copies geo={bushy()} mat={painted(0.95)} items={strew("nb", 16, [-18, 22], [4.5, 12], near, [0.4, 0.9])} /></> : null}
    </>
  );
};

// ================================================================ the car: a Zhiguli without a roof; its front to +x, the wheels on y 0
const RED = "#D7263D";
const carGeo = () => build("am-car", (): Part[] => [
  { g: BX(3.0, 0.4, 1.32, 0.1), c: RED, at: [0, 0.66, 0] }, { g: BX(1.0, 0.1, 1.24, 0.045), c: RED, at: [0.98, 0.88, 0] }, { g: BX(0.62, 0.1, 1.24, 0.045), c: RED, at: [-1.17, 0.88, 0] }, { g: BX(1.42, 0.05, 1.08), c: "#3A2F36", at: [-0.2, 0.84, 0] },
  ...[-1, 1].flatMap((s): Part[] => [
    { g: BX(1.42, 0.09, 0.09, 0.04), c: RED, at: [-0.2, 0.885, s * 0.615] }, { g: BX(2.92, 0.03, 0.02), c: "#E3E7EC", at: [0, 0.73, s * 0.665] }, { g: BX(0.012, 0.34, 0.012), c: "#8E1A2A", at: [-0.14, 0.66, s * 0.662] }, { g: BX(0.15, 0.035, 0.03, 0.01), c: "#E3E7EC", at: [-0.36, 0.8, s * 0.672] },
    stick([0.55, 0.88, s * 0.58], [0.36, 1.33, s * 0.53], 0.032, 0.028, "#E3E7EC"),
    { g: CY(0.1, 0.05, 24), c: "#FFF3C9", at: [1.5, 0.68, s * 0.5], rot: [0, 0, Math.PI / 2] }, { g: CY(0.075, 0.05, 24), c: "#FFF3C9", at: [1.5, 0.68, s * 0.29], rot: [0, 0, Math.PI / 2] }, { g: BX(0.04, 0.15, 0.2, 0.015), c: "#B3141F", at: [-1.49, 0.68, s * 0.5] }, { g: BX(0.04, 0.07, 0.2, 0.015), c: "#FF9A3D", at: [-1.492, 0.755, s * 0.5] },
    ...[-0.95, 0.95].map((x): Part => ({ g: CY(0.35, 0.03, 30), c: "#5E1220", at: [x, 0.42, s * 0.655], rot: [Math.PI / 2, 0, 0] })),
    { g: BX(0.44, 0.13, 0.46, 0.05), c: "#A9713F", at: [0.02, 0.86, s * 0.29] }, { g: BX(0.13, 0.46, 0.46, 0.06), c: "#A9713F", at: [-0.2, 1.04, s * 0.29], rot: [0, 0, 0.12] },
  ]),
  { g: BX(0.36, 0.13, 1.02, 0.05), c: "#A9713F", at: [-0.62, 0.86, 0] }, { g: BX(0.13, 0.36, 1.02, 0.06), c: "#A9713F", at: [-0.84, 1.0, 0], rot: [0, 0, 0.12] },
  stick([0.36, 1.33, -0.53], [0.36, 1.33, 0.53], 0.028, 0.028, "#E3E7EC"), { g: BX(0.18, 0.12, 1.1, 0.04), c: "#3A2F36", at: [0.5, 0.93, 0] },
  { g: BX(0.03, 0.2, 0.86, 0.01), c: "#2F2C36", at: [1.497, 0.68, 0] }, { g: BX(0.1, 0.1, 1.38, 0.045), c: "#DDE2E8", at: [1.53, 0.47, 0] }, { g: BX(0.1, 0.1, 1.38, 0.045), c: "#DDE2E8", at: [-1.53, 0.47, 0] }, { g: BX(0.02, 0.11, 0.42, 0.008), c: "#FFFFFF", at: [1.588, 0.47, 0] },
]);
const wheelGeo = () => build("am-wheel", (): Part[] => [{ g: CY(0.3, 0.2, 32), c: "#2F2C36", rot: [Math.PI / 2, 0, 0] }, { g: CY(0.185, 0.215, 28), c: "#DDE2E8", rot: [Math.PI / 2, 0, 0] }, ...[0, 1, 2, 3].map((i): Part => ({ g: CY(0.036, 0.225, 12), c: "#4A4652", at: [0.115 * Math.cos((i * Math.PI) / 2), 0.115 * Math.sin((i * Math.PI) / 2), 0], rot: [Math.PI / 2, 0, 0] }))]);
const Zhiguli: React.FC<{ roll?: number; gear?: number; children?: React.ReactNode }> = ({ roll = 0, gear = 0, children }) => (
  <group>
    <Built g={carGeo()} mat={painted(0.34, { env: 0.8, coat: 0.55 })} />
    {[-0.95, 0.95].map((x) => [-0.6, 0.6].map((z) => <Built key={`${x}${z}`} g={wheelGeo()} mat={painted(0.6)} at={[x, 0.3, z]} rot={[0, 0, -roll]} />))}
    <mesh position={[0.455, 1.105, 0]} rotation={[0, Math.PI / 2, 0]} material={clay("#CFE8F3", { opacity: 0.22, rough: 0.05, coat: 1, env: 1.6, side: THREE.DoubleSide })}><planeGeometry args={[1.06, 0.46]} /></mesh>
    <group position={[0.35, 1.03, -0.29]} rotation={[0, Math.PI / 2, 0]}><group rotation={[-0.5, 0, 0]}><mesh material={clay("#2F2C36", { rough: 0.5 })} castShadow><torusGeometry args={[0.15, 0.018, 12, 36]} /></mesh><Seg a={[-0.14, 0, 0]} b={[0.14, 0, 0]} r={0.012} mat={clay("#2F2C36")} /></group></group>
    <group position={[0.3, 0.86, 0]} rotation={[0.42 * (1 - gear), 0, -0.36 * (1 - gear)]}><Seg a={[0, 0, 0]} b={[0, 0.2, 0]} r={0.013} mat={metal()} /><Ball at={[0, 0.235, 0]} r={0.05} mat={gloss("#2B2530")} /></group>
    {children}
  </group>
);
// where the car stands on the road at x, turned with it
const OnRoad: React.FC<{ x: number; z?: number; lift?: number; children: React.ReactNode }> = ({ x, z = 0, lift = 0.03, children }) => <group position={[x, ry(x) + lift, z]} rotation={[0, 0, slope(x)]}>{children}</group>;
const Crew: React.FC<{ t: number; hand?: number; joy?: number; ears?: number }> = ({ t, hand = 0, joy = 0, ears = 0 }) => {
  const w = 0.03 * Math.sin(t * 9) * joy, lever: V3 = [-0.36, 0.93 - 0.06 * (1 - hand), 0.4], wheel: V3 = [0.1, 0.9, 0.36], m = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], j = smooth(joy);
  const R = m(m([-0.12, 0.9, 0.36], lever, smooth(hand)), [-0.36, 1.36 + w, 0.12], j), L = m(wheel, [0.36, 1.36 - w, 0.12], j);
  return (
    <>
      <Man at={[-0.02, 0.4, -0.29]} yaw={Math.PI / 2} scale={0.72} pose={{ hip: -0.335, lean: -0.08 * j, feet: [{ p: [-0.1, 0, 0.34] }, { p: [0.1, 0, 0.34] }], head: { yaw: -0.55 * j - 0.45 * hand * (1 - j), pitch: 0.2 * hand * (1 - j) }, arms: [{ to: R, pole: [-1, -0.4, 0] }, { to: L, pole: [1, -0.4, 0] }], face: { smile: 0.8, open: 0.85 * j, brow: 0.8 * j } }}
        eyes={{ yaw: -0.4 * hand, pitch: -0.35 * hand * (1 - j) }} hands={j > 0.4 ? [{ i: 0, dir: [-0.2, 1, 0.1], up: [0, 0.1, -1], pose: "open" }, { i: 1, dir: [0.2, 1, 0.1], up: [0, 0.1, -1], pose: "open" }] : [{ i: 0, dir: [-0.15, -0.35, 1], up: [0, 1, 0.3], pose: "fist" }, { i: 1, dir: [0, 0.4, 1], up: [0, 1, -0.2], pose: "fist" }]} />
      <Pup at={[-0.74, 0.62, 0.22]} t={t} s={0.92} sit up={0.12} ears={ears} />
    </>
  );
};
const Tail: React.FC<{ x: number; t: number; k: number }> = ({ x, t, k }) => k <= 0.02 ? null : <Soft color="#D9C49A" pts={Array.from({ length: 7 }, (_, i) => { const u = (((t * 1.3 + i / 7) % 1) + 1) % 1, X = x - 1.5 - 1.5 * u; return { p: [X, ry(X) + 0.12 + 0.35 * u, 0.6 - (i % 2) * 1.2] as V3, r: 0.12 + 0.3 * u, a: 0.42 * k * Math.sin(Math.PI * u) }; })} />;
// the camera's point for the hook's picture: it moves level on the page although the world goes down
const lookH = (x: number, up = 1.9): V3 => [x, -Math.tan(ROLL) * x + up, 0];
const carX = (t: number, t0: number) => { const u = Math.max(0, t - t0); return -4.3 + 0.62 * u * u; };

const Hook: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.starts - 0.25, x = t < t0 ? -4.3 - 1.3 * Math.pow(1 - clamp01(t / 2.5), 2) : carX(t, t0), PX = -2.7, pin: V3 = [PX, hillY(PX, -13) - 0.05, -13], here = 1 - ramp(t, T.neutral - 1.05, 0.25), hand = ramp(t, T.neutral - 0.75, 0.5), joy = ramp(t, T.neutral + 0.95, 0.45), gear = smooth((t - T.neutral - 0.15) / 0.3), k = smooth((t - t0) / 3.6);
  const lev: V3 = [-4.05, ry(-4.05) + 1.12, 0];
  const cam = shotAt(t, [{ at: 0, c: lookH(-3.4, 1.25), h: 6.9, yaw: 0.1, pitch: 0.055 }, { at: 0.02, dur: 2.95, c: lookH(-2.55, 1.2), h: 6.2, yaw: 0.02, pitch: 0.055 }, { at: T.neutral - 0.95, dur: 0.85, c: lev, h: 1.25, yaw: -0.12, pitch: 0.52 }, { at: T.neutral + 0.85, dur: 0.8, c: lookH(-2.2, 1.35), h: 7.2, yaw: 0.02, pitch: 0.055 }]);
  const v: View = k > 0 ? shotAt(t, [{ at: 0, c: lookH(lerp(-2.2, 2.7, k), lerp(1.35, 1.6, k)), h: lerp(7.2, 7.6, k), yaw: lerp(0.02, -0.1, k), pitch: 0.055 }]) : cam, view = k > 0 && t > T.neutral + 1.65 ? v : cam;
  const run = (x + 4.3) / 0.3, a = ramp(t, T.toward, 0.7), p: V3 = [x - 0.6, ry(x) + 2.15, 0];
  return (
    <>
      <Studio view={view} at={[view.look[0], ry(view.look[0]), 0]} area={t > T.neutral - 0.4 && t < T.neutral + 1.1 ? 3 : 9} floor={false} light={2.9} ambient={0.85} keyDir={[-3.5, 7, 6]} shade={0.85}>
        <Rolled view={view}>
          <Land view={view} />
          <OnRoad x={x}><Zhiguli roll={run} gear={gear}><Crew t={t} hand={hand} joy={joy} ears={clamp01((t - t0) / 1.5)} /></Zhiguli></OnRoad>
          <Tail x={x} t={t} k={clamp01((t - t0 - 0.5) / 1)} />{here > 0.02 ? <group position={pin} rotation={[0, 0, -ROLL]}><Pin at={[0, 0.06 * Math.abs(Math.sin(t * 3.2)), 0]} s={1.7 * here} /></group> : null}
          {a > 0.02 ? <group position={p} rotation={[0, 0, slope(x)]}><Arrow3 a={[0, 0, 0]} d={[2.6, 0, 0]} color={SEEN} k={a} r={0.13} /></group> : null}
        </Rolled>
      </Studio>
      <Tag p={rolled([pin[0], pin[1] + 0.6, pin[2]], view)} view={view} on={here} dx={194} size={48}>Արագած</Tag>
      <Tag p={rolled([lev[0] + 0.35, lev[1] + 0.05, 0], view)} view={view} on={during(t, T.neutral + 0.2, T.neutral + 1.15, 0.18)} dx={130} dy={-190} size={72}>նեյտրալ</Tag>
    </>
  );
};

// ================================================================ the bottle and the water
const petGeo: [number, number][] = [[0, 0], [0.05, 0], [0.062, 0.012], [0.062, 0.06], [0.056, 0.075], [0.062, 0.09], [0.062, 0.2], [0.05, 0.245], [0.022, 0.285], [0.02, 0.305], [0, 0.305]];
const Pet: React.FC<{ fill?: number; cap?: boolean }> = ({ cap: c = true }) => <group><Lathe at={[0, 0, 0]} name="am-pet" pts={petGeo} mat={clay("#BFE3F5", { opacity: 0.55, rough: 0.06, coat: 1, env: 1.8 })} /><Lathe at={[0, 0.1, 0]} name="am-petl" pts={[[0.0632, 0], [0.0636, 0.002], [0.0636, 0.075], [0.0632, 0.077]]} mat={clay("#2F6FD0", { rough: 0.5, side: THREE.DoubleSide })} />{[0.03, 0.05].map((y, i) => <mesh key={y} position={[0, 0.1 + y, 0.0]} rotation={[Math.PI / 2, 0, 0]} material={clay(i ? "#FFFFFF" : "#FF5A4A")}><torusGeometry args={[0.0637, 0.004, 8, 40]} /></mesh>)}{c ? <Lathe at={[0, 0.3, 0]} name="am-petc" pts={[[0, 0], [0.024, 0], [0.024, 0.028], [0, 0.03]]} mat={gloss("#2F6FD0")} /> : null}</group>;
const Climbers: React.FC<ShotP> = ({ t, T }) => {
  const b = Math.max(0, t - T.bottle - 0.1), bx = -1.7 + 1.05 * b * b, w = clamp01((t - T.water - 0.05) / 1.35), pour = ramp(t, T.water - 0.35, 0.35), x1 = -0.75 + 2.7 * smooth(w), wet = w > 0.01;
  const view = shotAt(t, [{ at: T.bottle - 0.3, c: [-0.35, 0.72, 0], h: 3.5, yaw: 0.05, pitch: 0.1 }, { at: T.bottle, dur: 1.9, c: [0.15, 0.65, 0], h: 3.3, yaw: -0.05, pitch: 0.1 }, { at: T.water, dur: 2, c: [0.3, 0.6, 0], h: 3.1, yaw: -0.1, pitch: 0.17 }]);
  const bs = 1.9, br = 0.062 * bs, a = ramp(t, T.water + 0.45, 0.7);
  return (
    <Studio view={view} at={[0, 0, 0]} area={3.4} floor={false} light={2.9} ambient={0.85} keyDir={[-3.5, 7, 6]} shade={0.85}>
      <Rolled view={view}>
        <Land view={view} />
        {pour < 0.5 || bx < 3 ? <OnRoad x={Math.min(6, bx)} z={0.75}><group position={[0, br, 0]} rotation={[0, 0, -(bx + 1.7) / br]}><group rotation={[Math.PI / 2, 0, 0]} scale={bs} position={[0, 0, -0.3]}><Pet /></group></group></OnRoad> : null}
        {/* the hero squats behind the road's middle: he lets the bottle go, then he pours */}
        <group position={[-1.5, ry(-1.5) + 0.03, -0.55]}>
          <Man yaw={0.85} pose={{ hip: -0.46, lean: 0.4, feet: [{ p: [-0.16, 0, 0.1] }, { p: [0.16, 0, 0.16] }], head: { yaw: 0.35, pitch: 0.12 }, arms: pour > 0.3 ? [{ to: [-0.08, 0.66, 0.44], pole: [-1, -0.2, 0] }, { to: [0.24, 0.42, 0.3], pole: [1, -0.2, 0] }] : [{ to: [-0.12, 0.42 + 0.35 * bump(t, T.bottle + 0.3, 1.2), 0.46], pole: [-1, 0, 0] }, { to: [0.24, 0.42, 0.3], pole: [1, -0.2, 0] }], face: { open: 0.5, brow: 1, smile: 0.5 } }} eyes={{ yaw: 0.5, pitch: -0.25 }}
            hands={[{ i: 0, dir: [0.3, -0.1, 1], up: [-0.6, 1, 0], pose: pour > 0.3 ? "fist" : "open" }, { i: 1, dir: [-0.3, -0.5, 0.8], up: [0, 1, 0.4], pose: "open" }]} />
        </group>
        {pour > 0.02 ? <group position={[-0.95, ry(-0.95) + 0.72, -0.02]} rotation={[0, 0, -1.95 * pour]} scale={1.5}><group position={[0, -0.2, 0]}><Pet cap={false} /></group></group> : null}
        {wet ? <><Seg a={[-0.72, ry(-0.7) + 0.62, 0.0]} b={[-0.66, ry(-0.66) + 0.04, 0.02]} r={0.022} r2={0.03} mat={gloss("#58B6EE", { rough: 0.05, coat: 1, env: 1.6 })} />
          <mesh geometry={once(`am-wet|${Math.round(x1 * 40)}`, () => { const n = 40, L = x1 + 0.85, S = new THREE.Shape(), up: [number, number][] = [], lo: [number, number][] = []; for (let i = 0; i <= n; i++) { const u = i / n, X = -0.85 + L * u, r = (0.1 + 0.035 * Math.sin(X * 9)) * Math.min(1, 6 * u + 0.6) * Math.sqrt(Math.min(1, (1 - u) * L * 5 + 0.0001)), m = 0.05 * Math.sin(X * 2.3) + 0.02; up.push([X, m + r]); lo.unshift([X, m - r]); } S.setFromPoints([...up, ...lo].map(([X, Y]) => new THREE.Vector2(X, Y))); const g = new THREE.ExtrudeGeometry(S, { depth: 0.012, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }).rotateX(Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + ry(P.getX(i)) + 0.055); g.computeVertexNormals(); return g; })} material={gloss("#58B6EE", { rough: 0.05, coat: 1, env: 1.6 })} castShadow receiveShadow /></> : null}
        <Pup at={[lerp(-0.4, 1.15, smooth((t - T.bottle - 0.5) / 1.6)), ry(lerp(-0.4, 1.15, smooth((t - T.bottle - 0.5) / 1.6))) + 0.03, -0.75]} yaw={t < T.bottle + 2 ? -0.25 : -2.7} pitch={0} t={t} s={1.0} run={during(t, T.bottle + 0.5, T.bottle + 2.0, 0.15)} up={-0.15} tip={0.3 * bump(t, T.water + 0.7, 1.2)} />
        {a > 0.02 ? <group position={[-0.1, ry(0) + 0.4, 0.35]} rotation={[0, 0, slope(0)]}><Arrow3 a={[0, 0, 0]} d={[1.7, 0, 0]} color={SEEN} k={a} r={0.05} /></group> : null}
      </Rolled>
    </Studio>
  );
};
// ---------------------------------------------------------------- the legend: a magnet under the road
const soilGeo = () => once("am-soil", () => { const nx = 420, ny = 90, g = new THREE.PlaneGeometry(1, 1, nx, ny), P = g.attributes.position, c: number[] = []; for (let i = 0; i < P.count; i++) { const x = lerp(-20, 24, P.getX(i) + 0.5), d = 12 * Math.pow(0.5 - P.getY(i), 1.5), w = d + 0.35 * (fbm(x * 0.6, d) - 0.5); P.setXYZ(i, x, ry(x) + 0.02 - d, 1.79); const st = (a: number, b: number) => smooth((w - a) / b), k = mixc("#C5A26C", "#A8713F", st(0.3, 0.25)).lerp(C("#86604A"), st(1.4, 0.35)).lerp(C("#62525E"), st(2.9, 0.5)).lerp(C("#4A3A3A"), 0.22 * fbm(x * 1.2, d * 2.5)); if (d < 0.1) k.copy(C("#77737A")); c.push(k.r, k.g, k.b); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; });
const Under: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.under - 0.05) / 0.55), m = pop(t, T.is - 0.1), x = lerp(-3.2, 1.5, smooth((t - T.say) / 3.2)), MX = 2.4, my = ry(MX) - 2.3;
  const view = shotAt(t, [{ at: T.say - 0.2, c: lookH(-0.2, 1.3), h: 8.2, yaw: 0, pitch: 0.06 }, { at: T.under - 0.45, dur: 1.1, c: lookH(1.0, -0.55), h: 8.0, yaw: -0.04, pitch: 0.03 }, { at: T.is + 0.2, dur: 1.6, c: lookH(1.2, -0.75), h: 7.3, yaw: -0.08, pitch: 0.03 }]);
  return (
    <Studio view={view} at={[1, -0.5, 1]} area={8} floor={false} light={2.9} ambient={0.9} keyDir={[-3.5, 6, 8]} shade={0.85}>
      <Rolled view={view}>
        <Land view={view} front={false} />
        <mesh geometry={soilGeo()} material={painted(0.95)} receiveShadow />
        <Copies geo={rocky()} mat={clay("#FFFFFF", { rough: 0.95 })} items={once("am-sst", () => Array.from({ length: 46 }, (_, i) => { const x = lerp(-9, 11, random(`ss${i}`)), d = lerp(0.6, 6, random(`sd${i}`)); return { p: [x, ry(x) - d, 1.78] as V3, s: lerp(0.08, 0.3, random(`sz${i}`)), yaw: i, c: STONES[i % 5] }; }).filter((q) => Math.hypot(q.p[0] - 2.4, q.p[1] - (ry(2.4) - 2.3)) > 1.9))} />
        {k > 0.02 ? <mesh position={[MX, my + 0.05, 1.83]} scale={[1.75 * k, 1.6 * k, 1]} material={clay("#3B2A33", { rough: 0.95 })} receiveShadow><circleGeometry args={[1, 60]} /></mesh> : null}
        {m > 0.02 ? <Mag at={[MX, my - 0.05, 2.15]} s={1.15 * m} rot={-ROLL} t={t} look={-0.6} field={clamp01((t - T.is - 0.3) / 0.4)} strain={0.25} /> : null}
        <OnRoad x={x}><Zhiguli roll={x / 0.3} gear={1}><Crew t={t} joy={0} hand={0} ears={0.4} /></Zhiguli></OnRoad>
      </Rolled>
    </Studio>
  );
};
// ---------------------------------------------------------------- the test at the wall: it lifts nails, not plastic, not water
const wallGeo = () => build("am-wall", (): Part[] => [{ g: BX(5.4, 0.09, 0.62, 0.03), c: "#C9B9A6", at: [0, 0.755, 0] }, { g: BX(5.3, 0.74, 0.46), c: "#6E635E", at: [0, 0.36, 0] }, ...Array.from({ length: 72 }, (_, i): Part => { const r = Math.floor(i / 12) - 2, x = -2.65 + 0.48 * (i % 12) + (Math.abs(r) % 2) * 0.22; return { g: BX(0.44, 0.165, 0.52, 0.045), c: ["#8C8078", "#A08F82", "#93857F", "#B09A86"][(i * 7 + r + 4) % 4], at: [x, 0.1 + r * 0.175, 0.01 * ((i * 3) % 3)] }; })]);
const NAILS: [number, number, number][] = [[-0.1, 0.03, 0.4], [-0.02, -0.05, 1.9], [0.07, 0.04, 2.7], [0.13, -0.04, 0.9], [0.02, 0.08, 1.3], [-0.14, -0.05, 2.2]];
const Cross: React.FC<{ at: V3; s: number; k: number; r?: number; c?: string }> = ({ at, s, k, r = 0.03, c = RED }) => k <= 0.02 ? null : <group position={at}>{[1, -1].map((a) => <Seg key={a} a={[-s * a * k, -s * k, 0]} b={[s * a * k, s * k, 0]} r={r} mat={gloss(c, { emissive: c, glow: 0.2 })} shadow={false} />)}</group>;
const Wall: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.but - 0.05) / 0.28), mx = t < T.nor - 0.35 ? lerp(-0.86, 0, smooth((t - T.but - 0.75) / 0.75)) : lerp(0, 0.86, smooth((t - T.nor + 0.3) / 0.6)), dip = 0.05 * bump(t, T.plastic + 0.05, 0.9) + 0.07 * bump(t, T.nor + 0.35, 0.8), str = Math.max(during(t, T.plastic - 0.05, T.plastic + 0.95, 0.15), during(t, T.nor + 0.3, T.wat2 + 0.6, 0.15)), my = 1.42 - dip;
  const view = shotAt(t, [{ at: T.but - 0.2, c: [-0.5, 1.12, 0], h: 1.9, yaw: 0.1, pitch: 0.1 }, { at: T.but + 0.7, dur: 0.9, c: [0, 1.12, 0], h: 1.85, yaw: 0, pitch: 0.1 }, { at: T.nor - 0.3, dur: 0.8, c: [0.5, 1.1, 0], h: 1.85, yaw: -0.08, pitch: 0.14 }]);
  const hx = mx * 0.95 + 0.4;
  return (
    <Studio view={view} at={[0, 0.9, 0]} area={2.4} floor={false} light={2.8} ambient={0.9} keyDir={[-3, 6, 5]} shade={0.85}>
      <group position={[0, -0.25, -3.4]}><Land view={view} /></group>
      <mesh position={[0, 0, 4]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#C9A55C", { rough: 0.95 })} receiveShadow><planeGeometry args={[30, 12]} /></mesh>
      <Built g={wallGeo()} />
      <Man at={[hx, 0, -0.52]} yaw={0} pose={{ lean: 0.1, head: { yaw: -0.4, pitch: 0.22 }, arms: [{ to: [mx - hx - 0.0, my + 0.16, 0.4], pole: [-1, 0.2, 0] }, { to: [0.3, 0.86, 0.22], pole: [1, -0.2, 0] }], face: { brow: str > 0.3 ? 0.4 : 0.9, smile: up * (1 - str) - 0.2, worry: str, sweat: undefined } }} eyes={{ pitch: -0.45, yaw: -0.45 }} hands={[{ i: 0, dir: [0, -0.5, 1], up: [0, 1, 0.4], pose: "fist" }, { i: 1, dir: [0, -0.4, 1], up: [0, 1, 0.3], pose: "flat" }]} />
      <Mag at={[mx, my, 0.02]} s={0.24} rot={Math.PI} t={t} face={false} strain={str * 1.4} />
      {NAILS.map(([x, z, r], i) => { const s = i % 2 ? 1 : -1, a: V3 = [-0.86 + x, 0.815, z], b: V3 = [mx + s * (0.144 + 0.02 * ((i % 3) - 1)), my - 0.24 - 0.03 * (i % 3), 0.02 + 0.03 * ((i % 3) - 1)], e = clamp01(up * 1.3 - 0.05 * i); return <group key={i} position={[lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)]} rotation={[0, r * (1 - e), (Math.PI / 2) * (1 - e) + 0.18 * s * e]}><Seg a={[0, -0.055, 0]} b={[0, 0.05, 0]} r={0.0075} mat={metal("#8F99A6")} /><Ball at={[0, 0.055, 0]} r={[0.018, 0.006, 0.018]} mat={metal("#8F99A6")} /></group>; })}
      <group position={[0, 0.8, 0.03]} rotation={[0, 0, 0.02 * Math.sin(t * 20) * str]} scale={1.05}><Pet /></group>
      <Lathe at={[0.86, 0.8, 0.03]} name="am-bowl" pts={[[0, 0], [0.09, 0.0], [0.17, 0.05], [0.21, 0.13], [0.2, 0.135], [0.16, 0.06], [0, 0.02]]} mat={clay("#F6F1E8", { rough: 0.3, coat: 0.6 })} /><mesh position={[0.86, 0.905, 0.03]} rotation={[-Math.PI / 2, 0, 0]} material={gloss("#58B6EE", { rough: 0.04, coat: 1, env: 1.8 })} receiveShadow><circleGeometry args={[0.186, 48]} /></mesh>
      <Cross at={[0.0, 0.98, 0.24]} s={0.13} k={pop(t, T.plastic + 0.55)} /><Cross at={[0.86, 0.93, 0.3]} s={0.12} k={pop(t, T.wat2 + 0.05)} />
    </Studio>
  );
};

// ================================================================ the real place: relief from NASA's height map. 1 unit = 400 m, heights to the same scale
const U = 1 / 400, N = REL.n, HF = REL.half, CZ = REL.cz;
const relY = () => once("am-rely", () => { const a = REL.y, o = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0, w = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const I = i + u, J = j + v; if (I < 0 || J < 0 || I >= N || J >= N) continue; const k = u === 0 && v === 0 ? 4 : u === 0 || v === 0 ? 2 : 1; s += k * a[J * N + I]; w += k; } o[j * N + i] = s / w; } return o; });
const hAt = (x: number, z: number) => { const Y = relY(), u = clamp01((x + HF) / (2 * HF)) * (N - 1), v = clamp01((z - CZ + HF) / (2 * HF)) * (N - 1), i = Math.min(N - 2, Math.floor(u)), j = Math.min(N - 2, Math.floor(v)), a = u - i, b = v - j; return lerp(lerp(Y[j * N + i], Y[j * N + i + 1], a), lerp(Y[(j + 1) * N + i], Y[(j + 1) * N + i + 1], a), b); };
const at3 = (x: number, z: number, up = 0): V3 => [x * U, hAt(x, z) * U + up, (z - CZ) * U];
const landMap = (lines: boolean) => canvasMat(`am-map${lines ? 1 : 0}`, 1100, 1100, (g) => {
  const S = 1100, img = g.createImageData(S, S), d = img.data, m = (2 * HF) / S;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = -HF + (i + 0.5) * m, z = CZ - HF + (j + 0.5) * m, h = hAt(x, z), gx = (hAt(x + 18, z) - hAt(x - 18, z)) / 36, gz = (hAt(x, z + 18) - hAt(x, z - 18)) / 36, st = Math.hypot(gx, gz), n = noise(x / 34, z / 34) * 0.6 + noise(x / 11, z / 11) * 0.4;
    const c = mixc("#D8B870", "#8FA658", (n - 0.38) * 2.2 + (st - 0.25) * 0.9).lerp(C("#9A7F68"), clamp01((st - 0.55) * 2.2)).lerp(C("#F0DDA4"), clamp01(h / 900));
    let k = 1 - 0.22 * clamp01(0.5 + 1.1 * (gx * 0.7 + gz * 0.4));
    if (lines) { const q = Math.abs(((h / 20) % 1 + 1) % 1 - 0.5), w = (0.5 - q) * 20 / Math.max(0.06, st) / m, big = Math.abs((Math.round(h / 20) % 5 + 5) % 5) < 0.5; if (w < (big ? 1.7 : 0.9)) k *= big ? 0.45 : 0.66; }
    const o = 4 * (j * S + i); d[o] = Math.pow(c.r, 1 / 2.2) * 255 * k; d[o + 1] = Math.pow(c.g, 1 / 2.2) * 255 * k; d[o + 2] = Math.pow(c.b, 1 / 2.2) * 255 * k; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
});
const reliefGeo = () => once("am-relief", () => { const g = new THREE.PlaneGeometry(2 * HF * U, 2 * HF * U, N - 1, N - 1).rotateX(-Math.PI / 2), P = g.attributes.position, Y = relY(); for (let i = 0; i < P.count; i++) P.setY(i, Y[i] * U); g.computeVertexNormals(); return g; });
const BASE = -1.25;
const skirtGeo = () => once("am-skirt", () => { const pos: number[] = [], col: number[] = [], Y = relY(), W2 = HF * U, st = (2 * W2) / (N - 1), a = C("#A8794C"), b = C("#7D5A45"), push = (p: V3, q: V3) => { for (const [v, k] of [[p, a], [[p[0], BASE, p[2]], b], [q, a], [q, a], [[p[0], BASE, p[2]], b], [[q[0], BASE, q[2]], b]] as [V3, THREE.Color][]) { pos.push(...v); col.push(k.r, k.g, k.b); } };
  for (let i = 0; i < N - 1; i++) { const p = -W2 + i * st, q = p + st; push([p, Y[(N - 1) * N + i] * U, W2], [q, Y[(N - 1) * N + i + 1] * U, W2]); push([W2, Y[(i + 1) * N + N - 1] * U, q], [W2, Y[i * N + N - 1] * U, p]); push([q, Y[i + 1] * U, -W2], [p, Y[i] * U, -W2]); push([-W2, Y[i * N] * U, p], [-W2, Y[(i + 1) * N] * U, q]); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; });
const ROADP = REL.road as [number, number, number][];
const Satellite: React.FC<{ at: V3; s?: number; t: number; look?: number }> = ({ at, s = 1, t, look = 0 }) => (
  <group position={at} rotation={[0.35, 0.35, 0.12 + 0.03 * Math.sin(t * 1.3)]} scale={s}>
    <RBox at={[0, 0, 0]} size={[0.62, 0.62, 0.5]} r={0.06} mat={metal("#E2B24A", { rough: 0.38 })} /><RBox at={[0, 0.33, 0]} size={[0.5, 0.06, 0.4]} r={0.02} mat={clay("#F4F1EA")} />
    {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.3, 0, 0]} b={[q * 0.5, 0, 0]} r={0.03} mat={metal()} /><RBox at={[q * 1.02, 0, 0]} size={[1.05, 0.5, 0.035]} r={0.012} mat={gloss("#2E57B8")} />{[-0.35, 0, 0.35].map((x) => <RBox key={x} at={[q * 1.02 + x, 0, 0]} size={[0.016, 0.5, 0.042]} r={0.003} mat={clay("#BFD0F2")} shadow={false} />)}<RBox at={[q * 1.02, 0, 0]} size={[1.05, 0.016, 0.042]} r={0.003} mat={clay("#BFD0F2")} shadow={false} />
      <Ball at={[q * 0.13, 0.05, 0.25]} r={[0.09, 0.1, 0.04]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[q * 0.13 + 0.02 * look, 0.02, 0.285]} r={[0.04, 0.05, 0.02]} mat={gloss("#2B2530")} shadow={false} /></group>)}
    <Seg a={[-0.07, -0.13, 0.26]} b={[0.07, -0.13, 0.26]} r={0.016} mat={gloss("#2B2530")} shadow={false} />
    <Seg a={[0, -0.3, 0]} b={[0, -0.42, 0]} r={0.05} mat={metal()} /><mesh position={[0, -0.48, 0]} material={clay("#F4F1EA", { side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.08, 0.24, 0.15, 36, 1, true]} /></mesh><Seg a={[0.18, 0.34, 0]} b={[0.26, 0.6, 0]} r={0.012} mat={metal()} /><Ball at={[0.26, 0.62, 0]} r={0.035} mat={clay("#FF5A4A", { emissive: "#FF5A4A", glow: (t % 0.8) < 0.4 ? 1 : 0.2 })} />
  </group>
);
// Amberd: walls and round towers of basalt over the gorge
const fortGeo = () => build("am-fort", (): Part[] => [{ g: BX(1.5, 0.75, 0.16, 0.02), c: "#8B7A70", at: [0, 0.37, 0.4] }, { g: BX(1.5, 0.85, 0.16, 0.02), c: "#7E6F68", at: [0, 0.42, -0.4] }, { g: BX(0.16, 0.8, 0.8, 0.02), c: "#84746B", at: [-0.72, 0.4, 0] }, ...([[-0.72, 0.4, 1.1], [-0.24, 0.43, 0.98], [0.26, 0.43, 1.05], [0.74, 0.4, 0.9], [0.74, -0.4, 0.75], [-0.72, -0.4, 1.2]] as V3[]).flatMap(([x, z, h]): Part[] => [{ g: CY(0.17, 1, 18, 0.15), c: "#93827A", at: [x, h / 2, z], s: [1, h, 1] }, { g: CY(0.165, 0.04, 18), c: "#A8968C", at: [x, h, z] }])]);
const Pin: React.FC<{ at: V3; s: number; c?: string }> = ({ at, s, c = RED }) => s <= 0.02 ? null : <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="am-pin" pts={[[0, 0], [0.03, 0.06], [0.1, 0.22], [0.165, 0.36], [0.19, 0.48], [0.165, 0.6], [0.09, 0.68], [0, 0.7]]} mat={gloss(c)} /><Ball at={[0, 0.48, 0.125]} r={[0.085, 0.085, 0.085]} mat={gloss("#FFFFFF")} /></group>;
const spot = at3(-1, 40);
const Place: React.FC<ShotP> = ({ t, T }) => {
  const on = ramp(t, T.sat - 0.2, 0.4) * (1 - ramp(t, T.looked + 0.2, 0.4)), pin = pop(t, T.found - 0.1), hts = clamp01((t - T.looked) / 0.5), sweep = smooth((t - T.found) / 1.9);
  const view = shotAt(t, [{ at: T.map.start - 0.2, c: [0.1, 0.55, 0.2], h: 9.8, yaw: 0.55, pitch: 0.5 }, { at: T.map.start - 0.1, dur: 2.6, c: [0.0, 0.35, 0.1], h: 8.4, yaw: 0.3, pitch: 0.55 }, { at: T.looked - 0.35, dur: 1.6, c: [spot[0] + 0.25, spot[1] + 0.22, spot[2] - 0.12], h: 3.4, yaw: 0.05, pitch: 0.62 }]);
  const S: V3 = [1.6 + 0.12 * Math.sin(t), 3.5, -1.2], road = useMemo(() => ROADP.map(([x, , z]) => at3(x, z, 0.022)), []), hi = at3(...([ROADP[84][0], ROADP[84][2]] as [number, number])), P = [spot[0], spot[1], spot[2]] as V3;
  const foot = (a: number): V3 => at3(lerp(-1500, 1500, sweep) * 0.35 + 700 * Math.cos(a), CZ - 300 + 700 * Math.sin(a), 0.05);
  return (
    <>
      <Studio view={view} at={[0, 0, 0]} area={7} floor={false} bg="#BFE0F2" light={3.0} ambient={0.75} keyDir={[-5, 6, 3]} shade={0.9}>
        <mesh geometry={reliefGeo()} material={landMap(hts > 0.3)} castShadow receiveShadow /><mesh geometry={skirtGeo()} material={painted(0.95)} />
        <Tube name="am-road3" pts={road} r={0.026} mat={clay("#5E5A62", { rough: 0.8 })} /><Tube name="am-road4" pts={road.map(([x, y, z]) => [x, y + 0.012, z] as V3)} r={0.019} mat={clay("#F6F1E8", { rough: 0.8 })} />
        <group position={at3(REL.fort[0], REL.fort[2], -0.02)} rotation={[0, 0.5, 0]} scale={0.24}><Built g={fortGeo()} /></group>
        <Pin at={P} s={pin * lerp(1.25, 0.5, smooth((t - T.looked + 0.35) / 1.6))} /><Pin at={hi} s={0.42 * pop(t, T.heights - 0.35)} c={TRUE} />
        <Satellite at={S} t={t} s={0.95} look={-0.5} />
        {on > 0.02 ? <mesh geometry={once(`am-beam|${Math.round(sweep * 30)}`, () => { const pos: number[] = [], a: V3 = [1.55, 3.1, -1.1]; for (let i = 0; i < 40; i++) pos.push(...a, ...foot((i / 40) * 2 * Math.PI), ...foot(((i + 1) / 40) * 2 * Math.PI)); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; })} material={once(`am-beamm|${r10(on)}`, () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.22 * r10(on), depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }))} /> : null}
      </Studio>
      <Tag p={at3(REL.fort[0], REL.fort[2], 0.3)} view={view} on={during(t, T.map.start + 0.4, T.looked - 0.2)} dy={-30} dx={-60} size={44}>Ամբերդ</Tag>
      <Tag p={[hi[0], hi[1] + 0.34, hi[2]]} view={view} on={pop(t, T.heights - 0.2)} dy={-46} dx={40} size={48} bg={TRUE} ink="#FFFFFF" line="#FFFFFF">{`${REL.base_m + Math.round(ROADP[84][1])} մ`}</Tag><Tag p={[P[0], P[1] + 0.36, P[2]]} view={view} on={pop(t, T.heights + 0.1)} dy={-46} dx={-60} size={48}>{`${REL.base_m} մ`}</Tag>
    </>
  );
};
// ---------------------------------------------------------------- the road unrolled: 100 m = 0.8, heights six times larger
const KM0 = 1.55, KM1 = 3.35, VX = 6, KX = 8, KY = (KX / 1000) * VX;
const prof = (km: number) => { const u = Math.max(0, Math.min(ROADP.length - 1.001, (km * 1000) / REL.step_m)), i = Math.floor(u); return lerp(ROADP[i][1], ROADP[i + 1][1], u - i); };
const px = (km: number) => (km - REL.spot_km) * KX, pY = (km: number) => { let s = 0; for (let i = -2; i <= 2; i++) s += prof(km + i * 0.0125); return (s / 5) * KY; };
const pSlope = (km: number) => Math.atan2(pY(km + 0.01) - pY(km - 0.01), 0.02 * KX);
const PDEPTH = 1.1;
const profGeo = () => once("am-prof", () => { const n = 220, pos: number[] = [], col: number[] = [], quad = (a: V3, b: V3, c: V3, d: V3, cs: THREE.Color[]) => { for (const [v, k] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]] as [V3, number][]) { pos.push(...v); col.push(cs[k].r, cs[k].g, cs[k].b); } }, bot = -8, z = PDEPTH / 2, w = 0.32;
  for (let i = 0; i < n; i++) { const a = lerp(KM0, KM1, i / n), b = lerp(KM0, KM1, (i + 1) / n), xa = px(a), xb = px(b), ya = pY(a), yb = pY(b), tk = (x: number, y: number) => grass(x * 3, y * 3 + 20), top = [tk(xa, z), tk(xb, z), tk(xb, w), tk(xa, w)], rd = [C("#77737A"), C("#77737A"), C("#85818A"), C("#85818A")];
    quad([xa, ya, z], [xb, yb, z], [xb, yb, w], [xa, ya, w], top); quad([xa, ya + 0.012, w], [xb, yb + 0.012, w], [xb, yb + 0.012, -w], [xa, ya + 0.012, -w], rd); quad([xa, ya, -w], [xb, yb, -w], [xb, yb, -z], [xa, ya, -z], top);
    quad([xa, ya - 0.16, z], [xb, yb - 0.16, z], [xb, yb, z], [xa, ya, z], [C("#8D6A3E"), C("#8D6A3E"), C("#9E9A50"), C("#9E9A50")]); quad([xa, bot, z], [xb, bot, z], [xb, yb - 0.16, z], [xa, ya - 0.16, z], [C("#D8B58A"), C("#D8B58A"), C("#A8784A"), C("#A8784A")]); }
  for (const s of [0, 1]) { const k = s ? KM1 : KM0, x = px(k), y = pY(k); quad([x, bot, s ? z : -z], [x, bot, s ? -z : z], [x, y, s ? -z : z], [x, y, s ? z : -z], [C("#D8B58A"), C("#D8B58A"), C("#A8784A"), C("#A8784A")]); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; });
// a level line 100 m long and the drop below its end
const Drop: React.FC<{ km: number; k: number; d: number }> = ({ km, k, d }) => { const y = pY(km) + 0.1, x0 = px(km), x1 = px(km + 0.1), z = 0.1, L = (x1 - x0) * clamp01(k), yb = pY(km + 0.1) + 0.1, m = clay(TRUE, { emissive: TRUE, glow: 0.3 }), D = clamp01(d); return k <= 0.02 ? null : (
  <group>{Array.from({ length: 9 }, (_, i) => i / 9 < k ? <Seg key={i} a={[x0 + ((x1 - x0) * i) / 9, y, z]} b={[Math.min(x0 + L, x0 + ((x1 - x0) * (i + 0.6)) / 9), y, z]} r={0.012} mat={m} shadow={false} /> : null)}<Ball at={[x0, y, z]} r={0.032} mat={m} shadow={false} />{D > 0.02 ? <><RBox at={[x1, lerp(y, yb, D / 2), z]} size={[0.05, Math.max(0.02, Math.round((y - yb) * D * 100) / 100), 0.05]} r={0.01} mat={m} /><Ball at={[x1, lerp(y, yb, D), z]} r={0.032} mat={m} shadow={false} /></> : null}</group>
); };
const K6 = 2.2, K1 = 2.52;
const Profile: React.FC<ShotP> = ({ t, T }) => {
  const c6: V3 = [px(K6 + 0.055), pY(K6 + 0.05) + 0.2, 0], c1: V3 = [px(K1 + 0.05), pY(K1 + 0.05) + 0.2, 0];
  const view = shotAt(t, [{ at: T.first - 0.3, c: [-0.4, 0.25, 0], h: 9.6, yaw: 0.28, pitch: 0.2 }, { at: T.first, dur: 1.7, c: [-0.6, 0.3, 0], h: 8.6, yaw: 0.1, pitch: 0.16 }, { at: T.m100 - 0.45, dur: 0.9, c: c6, h: 2.0, yaw: 0.04, pitch: 0.14 }, { at: T.here - 0.35, dur: 1.0, c: c1, h: 1.9, yaw: -0.04, pitch: 0.14 }]);
  const km = lerp(1.72, 2.16, smooth((t - T.first) / 2.2)), k2 = t > T.here - 0.4 ? lerp(2.16, 2.475, smooth((t - T.here + 0.4) / 1.1)) : km;
  const six = ramp(t, T.m6 - 0.15, 0.3) * (1 - ramp(t, T.here - 0.2, 0.25)), one = ramp(t, T.m1 - 0.15, 0.3);
  return (
    <>
      <Studio view={view} at={[view.look[0], view.look[1], 0]} area={t > T.m100 ? 2.6 : 6} floor={false} bg="#CFE8F5" light={2.9} ambient={0.85} keyDir={[-3, 6, 5]} shade={0.85}>
        <Sky c={SKY} /><mesh geometry={profGeo()} material={painted(0.95)} castShadow receiveShadow />
        <Copies geo={rocky()} mat={clay("#FFFFFF", { rough: 0.95 })} items={once("am-prs", () => Array.from({ length: 60 }, (_, i) => { const k = lerp(KM0 + 0.02, KM1 - 0.02, random(`pr${i}`)); return { p: [px(k), pY(k) + 0.005, (i % 2 ? 1 : -1) * lerp(0.38, 0.5, random(`pz${i}`))] as V3, s: lerp(0.015, 0.05, random(`ps${i}`)), yaw: i, c: STONES[i % 5] }; }))} />
        <group position={[px(k2), pY(k2) + 0.015, 0.05]} rotation={[0, 0, pSlope(k2)]} scale={0.13}><Zhiguli roll={(k2 * KX) / 0.13 / 0.3} gear={1}><Crew t={t} joy={0} /></Zhiguli></group>
        <Drop km={K6} k={ramp(t, T.m100 - 0.1, 0.6)} d={ramp(t, T.m6 - 0.4, 0.45)} /><Drop km={K1} k={ramp(t, T.here + 0.35, 0.6)} d={ramp(t, T.m1 - 0.35, 0.4)} />
      </Studio>
      <Tag p={[px(K6 + 0.05), pY(K6) + 0.1, 0.1]} view={view} on={during(t, T.m100 + 0.2, T.here - 0.2)} dy={-62} size={50} line={TRUE}>100 մ</Tag><Tag p={[px(K6 + 0.1), (pY(K6) + pY(K6 + 0.1)) / 2 + 0.1, 0.1]} view={view} on={six} dx={150} size={62} bg={TRUE} ink="#FFFFFF" line="#FFFFFF">≈ 6 մ</Tag>
      <Tag p={[px(K1 + 0.05), pY(K1) + 0.1, 0.1]} view={view} on={ramp(t, T.here + 0.7, 0.3)} dy={-62} size={50} line={TRUE}>100 մ</Tag><Tag p={[px(K1 + 0.1), (pY(K1) + pY(K1 + 0.1)) / 2 + 0.1, 0.1]} view={view} on={one} dx={150} dy={6} size={62} bg={TRUE} ink="#FFFFFF" line="#FFFFFF">≈ 1 մ</Tag>
      <Tag x={540} y={236} on={during(t, T.first + 0.2, T.four - 0.2)} size={40}>բարձրությունը մեծացված է 6 անգամ</Tag>
    </>
  );
};
// ---------------------------------------------------------------- four height maps, each a sheet with eyes; the lines are the measured slopes of FACTS.md (heights x6)
const MAPS: [string, number, number, string][] = [["SRTM, 30 մ", -5.3, -1.3, "-1,3 %"], ["ASTER, 30 մ", -6.5, 0, "0 %"], ["SRTM, 90 մ", -5.9, -2.0, "-2 %"], ["Copernicus, 90 մ", -5.8, -0.6, "-0,6 %"]];
const Sheet: React.FC<{ i: number; at: V3; s: number; no: number; t: number }> = ({ i, at, s, no, t }) => { const [name, a, b, txt] = MAPS[i], shake = 0.32 * no * Math.sin((t + i * 0.04) * 15), ink = gloss("#2B2530"); return s <= 0.02 ? null : (
  <group position={at} rotation={[0, shake, 0]} scale={s}>
    <RBox at={[0, 0, -0.03]} size={[1.36, 1.2, 0.06]} r={0.028} mat={clay(["#F3E2B8", "#DCEBCB", "#F6D9C6", "#D5E6F2"][i], { rough: 0.8 })} />
    <mesh position={[0, 0, 0.003]} material={canvasMat(`am-sheet${i}`, 816, 720, (g) => {
      g.strokeStyle = "#00000018"; g.lineWidth = 3; for (let q = 1; q < 8; q++) { g.beginPath(); g.moveTo(0, q * 90); g.bezierCurveTo(220, q * 90 - 60 + 9 * i, 520, q * 90 + 70, 816, q * 90 - 20); g.stroke(); }
      const x0 = 90, x1 = 400, x2 = 726, y0 = 262, k = (x1 - x0) / 100 * 5, y1 = y0 - a * k, y2 = y1 - b * k; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#77737A"; g.lineWidth = 20; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = TRUE; g.lineWidth = 28; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2E2933"; g.font = "800 62px NotoArm"; g.fillText(name, 408, 146, 760); g.fillStyle = TRUE; g.font = "900 128px NotoArm"; g.fillText(txt, 408, 612, 700);
    })} receiveShadow><planeGeometry args={[1.36, 1.2]} /></mesh>
    <group position={[0, 0.6, 0.02]}>{[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.14, 0.05, 0]} r={[0.115, 0.125, 0.07]} mat={gloss("#FFFFFF")} /><Ball at={[q * 0.14 + 0.02 * Math.sin(t * 2 + i), 0.03, 0.06]} r={[0.046, 0.056, 0.024]} mat={ink} shadow={false} /></group>)}</group>
  </group>
); };
const Four: React.FC<ShotP> = ({ t, T }) => {
  const view = shotAt(t, [{ at: T.four - 0.2, c: [0, 0.02, 0], h: 3.1, yaw: 0.1, pitch: 0.03 }, { at: T.four, dur: 3, c: [0, 0.02, 0], h: 2.84, yaw: -0.08, pitch: 0.03 }]), no = during(t, T.none, T.turn.start - 0.05, 0.2);
  return (
    <>
      <Studio view={view} at={[0, 0, 0]} area={2.6} floor={false} bg="#F6E3C6" light={2.6} ambient={0.9} keyDir={[-2.5, 4, 7]} shade={0.7}>
        <mesh position={[0, 0, -0.55]} material={clay("#F2CF9E", { rough: 0.95 })} receiveShadow><planeGeometry args={[14, 14]} /></mesh>
        {MAPS.map((_, i) => <Sheet key={i} i={i} at={[i % 2 ? 0.76 : -0.76, i < 2 ? 0.8 : -0.72, 0]} s={pop(t, T.four - 0.15 + 0.16 * i)} no={no} t={t} />)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.rise)} size={56} bg={TRUE} ink="#FFFFFF" line="#FFFFFF">վերելք չկա</Tag>
    </>
  );
};
// ================================================================ so it rolls down; the eye was wrong
const RollDown: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.turn.start + 0.1) / 2.7), km = lerp(2.4, 2.78, u * u * 0.6 + u * 0.4), a = ramp(t, T.down - 0.1, 0.5), c: V3 = [px(lerp(2.52, 2.62, u)), pY(2.6) + 0.42, 0];
  const view = shotAt(t, [{ at: 0, c, h: 3.0, yaw: lerp(0.12, -0.06, u), pitch: 0.12 }]);
  return (
    <Studio view={view} at={[c[0], c[1], 0]} area={2.8} floor={false} light={2.9} ambient={0.85} keyDir={[-3, 6, 5]} shade={0.85}>
      <Sky c={SKY} /><mesh geometry={profGeo()} material={painted(0.95)} castShadow receiveShadow />
      <group position={[px(km), pY(km) + 0.015, 0.05]} rotation={[0, 0, pSlope(km)]} scale={0.21}><Zhiguli roll={(km * KX) / 0.21 / 0.3} gear={1}><Crew t={t} joy={1} hand={1} ears={1} /></Zhiguli></group>
      {a > 0.02 ? <group position={[px(2.5), pY(2.5) + 0.62, 0]} rotation={[0, 0, Math.atan2(pY(2.8) - pY(2.5), px(2.8) - px(2.5))]}><Arrow3 a={[0, 0, 0]} d={[2.0, 0, 0]} color={TRUE} k={a} r={0.07} /></group> : null}
    </Studio>
  );
};
const Ashamed: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.wrong - 0.15) / 0.55), view = shotAt(t, [{ at: T.wrong - 0.3, c: [0, 0.95, 0], h: 2.5, yaw: 0.12, pitch: 0.06 }, { at: T.wrong, dur: 2, c: [0, 0.9, 0], h: 2.05, yaw: -0.06, pitch: 0.06 }]), ang = lerp(0.42, -0.42, smooth((t - T.wrong - 0.05) / 0.45));
  return (
    <Studio view={view} at={[0, 0.8, 0]} area={2.4} floor={false} bg="#CFE8F5" light={2.8} ambient={0.85} keyDir={[-2.5, 5, 6]} shade={0.85}>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#E9C98C", { rough: 0.95 })} receiveShadow><planeGeometry args={[40, 40]} /></mesh>
      <EyeGuy at={[0, 0, 0]} t={t} look={[lerp(0.35, -0.28, k), lerp(0.35, -0.5, k)]} open={lerp(1, 0.66, k)} blush={k} sweat={k} roll={-0.09 * k} arms={k > 0.5 ? [[-0.12, 0.36, 0.5], [0.12, 0.36, 0.5]] : [[-0.62, 0.45, 0.12], [0.66, 1.0, 0.12]]} brow={-k} />
      <group position={[0.0, 1.62, 0]} rotation={[0, 0, ang]}><Arrow3 a={[-0.5, 0, 0]} d={[1.0, 0, 0]} color={ang > 0 ? SEEN : TRUE} r={0.05} /></group>
    </Studio>
  );
};
// ================================================================ the laboratory: three boards on a table, all downhill (15, 7.5, 15 % drawn; 3, 1.5, 3 % in the paper: five times larger, the tag says so)
const LA = Math.atan(0.15), LB = Math.atan(0.075), BL = 0.8, BX0 = -1.2, BY0 = 1.16;
const joints3 = (a: number, b: number, c: number): V3[] => { let p: V3 = [BX0, BY0, 0]; return [p, ...[a, b, c].map((q) => (p = [p[0] + BL * Math.cos(q), p[1] - BL * Math.sin(q), 0]))]; };
const Boards: React.FC<{ a: number; b: number; c: number; jacks?: boolean }> = ({ a, b, c, jacks = true }) => { const J = joints3(a, b, c); return (
  <>
    {[a, b, c].map((q, i) => <group key={i} position={J[i]} rotation={[0, 0, -q]}><RBox at={[BL / 2, -0.014, 0]} size={[BL - 0.006, 0.028, 0.5]} r={0.008} mat={clay(i === 1 ? "#F4E3BF" : "#DDB98A", { rough: 0.7 })} /></group>)}
    {J.map((p, i) => <React.Fragment key={i}><Seg a={[p[0], p[1] - 0.018, -0.252]} b={[p[0], p[1] - 0.018, 0.252]} r={0.013} mat={metal()} />{jacks ? <><Seg a={[p[0], 0.8, 0]} b={[p[0], p[1] - 0.04, 0]} r={0.017} mat={metal()} /><RBox at={[p[0], 0.79, 0]} size={[0.15, 0.03, 0.2]} r={0.01} mat={clay("#5B6478")} /><Ball at={[p[0], lerp(0.8, p[1], 0.5), 0.028]} r={0.028} mat={gloss(RED)} /></> : null}</React.Fragment>)}
  </>
); };
const Room: React.FC = () => (
  <>
    <mesh position={[0, 1.8, -1.5]} material={clay("#BFDCD3", { rough: 0.95 })} receiveShadow><planeGeometry args={[14, 6]} /></mesh><mesh rotation={[-Math.PI / 2, 0, 0]} material={clay("#CFAE86", { rough: 0.8 })} receiveShadow><planeGeometry args={[14, 8]} /></mesh>
    <RBox at={[0, 0.09, -1.48]} size={[14, 0.18, 0.05]} r={0.01} mat={clay("#F5EFE4")} />
    <group position={[-0.95, 2.2, -1.47]}><RBox at={[0, 0, 0]} size={[1.25, 1.05, 0.05]} r={0.02} mat={clay("#F5EFE4")} /><mesh position={[0, 0, 0.03]} material={clay("#BFE3F7", { emissive: "#BFE3F7", glow: 0.35 })}><planeGeometry args={[1.12, 0.92]} /></mesh>{[-0.36, 0, 0.36].map((x) => <group key={x} position={[x, -0.2, 0.032]}><mesh material={clay("#E8B98F")}><planeGeometry args={[0.3, 0.52]} /></mesh><mesh position={[0, -0.08, 0.002]} material={clay("#9C6B50")}><planeGeometry args={[0.17, 0.3]} /></mesh><mesh position={[0, 0.07, 0.002]} material={clay("#9C6B50")}><circleGeometry args={[0.085, 24]} /></mesh></group>)}<Seg a={[0, -0.5, 0.04]} b={[0, 0.5, 0.04]} r={0.02} mat={clay("#F5EFE4")} /></group>
    <group position={[1.15, 2.2, -1.46]}><RBox at={[0, 0, 0]} size={[0.85, 1.0, 0.03]} r={0.01} mat={clay("#FFFFFF")} />{[0.25, -0.12].map((y, i) => <React.Fragment key={y}><Seg a={[-0.24, y, 0.03]} b={[0.24, y, 0.03]} r={0.012} mat={clay("#2E2933")} />{[-1, 1].flatMap((q) => [-1, 1].map((w) => <Seg key={`${q}${w}`} a={[q * 0.24, y, 0.03]} b={[q * (i ? 0.33 : 0.15), y + w * 0.09, 0.03]} r={0.012} mat={clay("#2E2933")} />))}</React.Fragment>)}</group>
  </>
);
const TableL: React.FC = () => <group><RBox at={[0, 0.75, 0]} size={[3.1, 0.06, 0.85]} r={0.02} mat={clay("#F3E9DA", { rough: 0.5, coat: 0.2 })} />{[-1.4, 1.4].flatMap((x) => [-0.32, 0.32].map((z) => <RBox key={`${x}${z}`} at={[x, 0.36, z]} size={[0.07, 0.72, 0.07]} r={0.015} mat={clay("#8F8798")} />))}</group>;
const PROF: ToyLook = { top: "#FFFFFF", legs: "#3E4A66", hair: "#8A5A35", style: "bob", logo: false }, CHEM: ToyLook = { top: "#FFFFFF", legs: "#5A4A44", hair: "#C9C4BE", style: "short", logo: false }, SUBJ: ToyLook = { top: "#F2A541", legs: "#4A5578", hair: "#2C2430", style: "bun", logo: false, skin: "#EDB98F" };
const Lab: React.FC<ShotP> = ({ t, T }) => {
  const set = (at: number) => { const u = clamp01((t - at) / 0.35); return u + 0.12 * Math.sin(Math.PI * u) * (1 - u); }, a = LA * set(T.b1 - 0.05), b = LB * set(T.b2 - 0.05), c = LA * set(T.b3 - 0.05), J = joints3(a, b, c), str = ramp(t, T.whole - 0.1, 0.6), arr = ramp(t, T.falls - 0.2, 0.5), reach = during(t, T.b1 - 0.4, T.b3 + 0.6, 0.35);
  const view = shotAt(t, [{ at: T.lab.start - 0.2, c: [0.1, 1.3, 0], h: 3.7, yaw: 0.3, pitch: 0.12 }, { at: T.lab.start, dur: 3.2, c: [0, 1.2, 0], h: 3.3, yaw: 0.05, pitch: 0.1 }, { at: T.b1 - 0.4, dur: 1.2, c: [-0.22, 1.04, 0], h: 2.9, yaw: 0, pitch: 0.07 }, { at: T.whole, dur: 1.6, c: [-0.05, 1.06, 0], h: 2.65, yaw: -0.06, pitch: 0.07 }]);
  const hx = t < T.b2 - 0.2 ? -0.5 : t < T.b3 - 0.25 ? 0.3 : 0.75, m = clay(TRUE, { emissive: TRUE, glow: 0.3 });
  return (
    <>
      <Studio view={view} at={[0, 1, 0]} area={2.8} floor={false} bg="#BFDCD3" light={2.6} ambient={0.9} keyDir={[-2.5, 5.5, 5]} shade={0.8}>
        <Room /><TableL /><Boards a={a} b={b} c={c} />
        {/* the screen with the hole, and a volunteer in front of it */}
        <group position={[-1.38, 1.3, 0]}><RBox at={[0, -0.32, 0]} size={[0.035, 0.42, 0.62]} r={0.01} mat={clay("#4B5570")} /><RBox at={[0, 0.27, 0]} size={[0.035, 0.36, 0.62]} r={0.01} mat={clay("#4B5570")} />{[-0.2, 0.2].map((z) => <RBox key={z} at={[0, -0.01, z]} size={[0.035, 0.24, 0.22]} r={0.01} mat={clay("#4B5570")} />)}<mesh position={[-0.0, -0.01, 0]} rotation={[0, Math.PI / 2, 0]} material={clay("#F2C230")}><torusGeometry args={[0.095, 0.018, 12, 40]} /></mesh></group>
        <RBox at={[-1.92, 0.24, 0]} size={[0.36, 0.48, 0.36]} r={0.05} mat={clay("#8A6FC2")} />
        <Man at={[-1.92, 0.05, 0]} yaw={Math.PI / 2} look={SUBJ} pose={{ hip: -0.32, lean: 0.12, feet: [{ p: [-0.1, -0.05, 0.36] }, { p: [0.1, -0.05, 0.36] }], arms: [{ to: [-0.16, 0.6, 0.34], pole: [-1, -0.4, 0] }, { to: [0.16, 0.6, 0.34], pole: [1, -0.4, 0] }], face: { smile: 0.4, brow: 0.5 } }} eyes={{ pitch: -0.05 }} />
        <Man at={[hx, 0, -0.66]} yaw={0.1} look={PROF} onHead={<Glasses />} onTorso={<><CoatFront shirt="#58B7A8" /></>} pose={{ lean: 0.12, head: { pitch: 0.24, yaw: 0.1 }, arms: [{ to: [-0.25, lerp(0.95, 1.04, reach), 0.42], pole: [-1, 0, 0] }, { to: [0.25, lerp(0.95, 1.0, reach), 0.42], pole: [1, 0, 0] }], face: { smile: 0.6 } }} eyes={{ pitch: -0.4 }} hands={[{ i: 0, dir: [0.2, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }, { i: 1, dir: [-0.2, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }]}><CoatSkirt /></Man>
        <Man at={[1.62, 0, -0.45]} yaw={-0.65} look={CHEM} onTorso={<><CoatFront shirt="#C06A45" /></>} pose={{ head: { yaw: -0.25, pitch: 0.12 }, arms: [{ to: [0.1, 1.1, 0.26], pole: [-1, -0.6, 0.2] }, { to: [-0.06, 1.03, 0.28], pole: [1, -0.6, 0.2] }], face: { smile: 0.7, brow: 0.4 } }} eyes={{ yaw: -0.3, pitch: -0.25 }} hands={[{ i: 0, dir: [1, 0.1, 0.1], up: [0, 0.3, 1], pose: "flat" }, { i: 1, dir: [-1, 0.1, 0.1], up: [0, 0.3, 1], pose: "flat" }]}><CoatSkirt /></Man>
        {str > 0.02 ? <><Seg a={[BX0, BY0 + 0.02, 0.27]} b={[lerp(BX0, J[3][0] + 0.02, str), BY0 + 0.02, 0.27]} r={0.007} mat={m} shadow={false} />{J.slice(1).map((p, i) => str > (i + 1) / 3 - 0.02 ? <Seg key={i} a={[p[0], BY0 + 0.02, 0.27]} b={[p[0], p[1] + 0.01, 0.27]} r={0.01} mat={m} shadow={false} /> : null)}</> : null}
        {arr > 0.02 ? [a, b, c].map((q, i) => <group key={i} position={[J[i][0] + 0.16, J[i][1] + 0.05 - 0.16 * Math.tan(q), 0.14]} rotation={[0, 0, -q]}><Arrow3 a={[0, 0, 0]} d={[0.46, 0, 0]} color={TRUE} k={clamp01(arr * 1.6 - 0.3 * i)} r={0.022} /></group>) : null}
      </Studio>
      <Tag x={540} y={236} on={during(t, T.b1, T.n20 - 0.3)} size={44}>թեքությունը մեծացված է</Tag>
    </>
  );
};
// ---------------------------------------------------------------- 20 people choose: 16 up, 4 level, nobody down
const PODS: { x: number; w: number; c: string; a: number; n: number }[] = [{ x: -1.62, w: 2.5, c: SEEN, a: 0.2, n: 16 }, { x: 0.72, w: 1.5, c: "#A7A2AC", a: 0, n: 4 }, { x: 2.32, w: 1.3, c: TRUE, a: -0.2, n: 0 }];
const Vote: React.FC<ShotP> = ({ t, T }) => {
  const view = shotAt(t, [{ at: T.n20 - 0.4, c: [0.15, 1.2, 0], h: 5.4, yaw: 0.14, pitch: 0.2 }, { at: T.n16, dur: 3, c: [0.12, 1.22, 0], h: 4.95, yaw: 0.02, pitch: 0.18 }, { at: T.nobody - 0.25, dur: 1.4, c: [1.5, 1.1, 0], h: 3.6, yaw: -0.08, pitch: 0.17 }]);
  const people = Array.from({ length: 20 }, (_, i) => { const up = i < 16, j = up ? i : i - 16, go = up ? T.n16 - 0.1 + i * 0.075 : T.n4 - 0.1 + j * 0.13, u = smooth((t - go) / 0.55), a: V3 = [-1.55 + (i % 10) * 0.36, 0, 1.5 + (i >= 10 ? 0.5 : 0)], b: V3 = up ? [PODS[0].x - 0.84 + (j % 4) * 0.56, 0.3, 0.55 - Math.floor(j / 4) * 0.44] : [PODS[1].x - 0.3 + (j % 2) * 0.6, 0.3, 0.4 - Math.floor(j / 2) * 0.55]; return { id: i + 3, s: 0.8, x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) + 0.9 * Math.sin(Math.PI * u) + 0.03 * Math.abs(Math.sin(t * 6 + i)) * (u >= 1 ? 1 : 0), z: lerp(a[2], b[2], u), yaw: 0.25 * Math.sin(i * 1.7) * (1 - 0.4 * u) }; });
  const tw = clamp01((t - T.nobody - 0.1) / 1.9), tx = lerp(3.6, 1.0, tw);
  return (
    <>
      <Studio view={view} at={[0.3, 0.6, 0]} area={4.6} floor={false} bg="#D7E9E2" light={2.8} ambient={0.85} keyDir={[-3, 7, 5]} shade={0.85}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={clay("#EAD3AE", { rough: 0.95 })} receiveShadow><planeGeometry args={[40, 40]} /></mesh>
        {PODS.map((p, i) => <group key={i}><RBox at={[p.x, 0.15, 0]} size={[p.w, 0.3, 1.9]} r={0.05} mat={clay(p.c, { rough: 0.6 })} /><group position={[p.x, 2.15, -0.75]}><RBox at={[0, 0, 0]} size={[1.15, 0.62, 0.07]} r={0.06} mat={clay("#FFFFFF")} /><Seg a={[0, -0.3, -0.02]} b={[0, -1.9, -0.02]} r={0.025} mat={metal()} /><group rotation={[0, 0, p.a]} position={[0, 0, 0.07]}><Arrow3 a={[-0.38, 0, 0]} d={[0.78, 0, 0]} color={p.c} r={0.05} /></group></group></group>)}
        <Folk people={people} />
        {t > T.nobody - 0.1 && tw < 1 ? <group position={[tx, 0.3 + 0.2 + 0.18 * Math.abs(Math.sin(tw * 13)), 0.35]} rotation={[0, 0, (3.6 - tx) / 0.2]}>{Array.from({ length: 9 }, (_, i) => <mesh key={i} rotation={[i * 0.7, i * 1.3, 0]} material={clay(i % 2 ? "#B08D4A" : "#C9A55C", { rough: 0.95 })} castShadow><torusGeometry args={[0.2 - 0.006 * i, 0.0085, 6, 36]} /></mesh>)}</group> : null}
        <Pup at={[1.85, 0, 1.55]} yaw={0.75} t={t} sit s={0.95} tip={0.25 * during(t, T.nobody, T.saw + 0.3)} />
      </Studio>
      {PODS.map((p, i) => <Tag key={i} p={[p.x, 2.46, -0.7]} view={view} on={pop(t, [T.n16, T.n4, T.nobody][i] - 0.05)} dy={-48} size={74} bg={p.c} ink="#FFFFFF" line="#FFFFFF">{[16, 4, 0][i]}</Tag>)}
    </>
  );
};
// ---------------------------------------------------------------- the roll of tape, seen through the hole
const Tape3: React.FC<{ at: V3; turn: number; s?: number }> = ({ at, turn, s = 1 }) => <group position={at} rotation={[0, 0, -turn]} scale={s}><mesh rotation={[Math.PI / 2, 0, 0]} geometry={once("am-tape", () => new THREE.LatheGeometry([[0.048, -0.028], [0.079, -0.028], [0.081, -0.024], [0.081, 0.024], [0.079, 0.028], [0.048, 0.028], [0.048, -0.028]].map(([x, y]) => new THREE.Vector2(x, y)), 60))} material={gloss("#E8B04A", { rough: 0.2, side: THREE.DoubleSide })} castShadow /><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { side: THREE.DoubleSide })}><cylinderGeometry args={[0.047, 0.047, 0.057, 48, 1, true]} /></mesh>{[0, 1, 2].map((i) => <Ball key={i} at={[0.064 * Math.cos(i * 2.09), 0.064 * Math.sin(i * 2.09), 0.028]} r={[0.008, 0.008, 0.002]} mat={clay("#8A5A1C")} shadow={false} />)}</group>;
const Hole: React.FC = () => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><defs><radialGradient id="am-hole" cx="50%" cy="50%" r="50%"><stop offset="86%" stopColor="#1C2233" stopOpacity={0} /><stop offset="100%" stopColor="#1C2233" stopOpacity={0.55} /></radialGradient></defs><path d="M0 0H1080V1920H0Z M540 330 a395 395 0 1 0 0.01 0Z" fill="#4B5570" fillRule="evenodd" /><circle cx={540} cy={725} r={395} fill="url(#am-hole)" /><circle cx={540} cy={725} r={404} fill="none" stroke="#F2C230" strokeWidth={26} /></svg>;
const TapeUp: React.FC<ShotP> = ({ t, T }) => {
  const J = joints3(LA, LB, LA), s = 1.35, R = 0.081 * s, go = Math.max(0, t - T.up2), d = 0.1 + 0.16 * go * go, on2 = Math.min(d, BL), x = J[1][0] + on2 * Math.cos(LB) + Math.max(0, d - BL) * Math.cos(LA), y = J[1][1] - on2 * Math.sin(LB) - Math.max(0, d - BL) * Math.sin(LA) + R;
  const h = smooth((t - T.tape.start - 0.9) / 1.2), off = smooth((t - T.up2 - 0.05) / 0.5), hy = lerp(0.85, 0, h) + 0.8 * off, hp: V3 = [x - 0.01, y + hy, 0];
  const mid: V3 = [(J[1][0] + J[2][0]) / 2 + 0.02, (J[1][1] + J[2][1]) / 2 + 0.1, 0], view = shotAt(t, [{ at: T.tape.start - 0.3, c: mid, h: 1.66, yaw: 0.05, pitch: 0.12 }, { at: T.tape.start, dur: 5, c: mid, h: 1.5, yaw: -0.05, pitch: 0.12 }]);
  const a = ramp(t, T.rose, 0.6);
  return (
    <>
      <Studio view={view} at={mid} area={1.6} floor={false} bg="#BFDCD3" light={2.6} ambient={0.9} keyDir={[-2, 5, 4]} shade={0.85}>
        <mesh position={[0, 1.4, -1.5]} material={clay("#BFDCD3", { rough: 0.95 })} receiveShadow><planeGeometry args={[14, 8]} /></mesh>
        <Rolled view={view} a={LA}>
          <Boards a={LA} b={LB} c={LA} jacks={false} />
          <Tape3 at={[x, y + (h < 1 ? hy : 0), 0]} turn={d / R} s={s} />
          {off < 1 ? <group position={hp}><group position={[-0.02, 0.21 * s, 0.0]} scale={1.5}><Hand at={[0, 0, 0]} q={aimHand([0.12, -1, 0.1], [0, 0.1, 1])} th={1} pose="open" /><Seg a={[0, 0.02, 0]} b={[-0.06, 0.6, 0]} r={0.04} r2={0.055} mat={clay("#FFFFFF", { rough: 0.8 })} /></group></group> : null}
          {a > 0.02 ? <group position={[J[1][0] + 0.14, J[1][1] + 0.31, 0]} rotation={[0, 0, -LB]}><Arrow3 a={[0, 0, 0]} d={[0.62, 0, 0]} color={SEEN} k={a} r={0.022} /></group> : null}
        </Rolled>
      </Studio>
      <Hole />
    </>
  );
};
const Startled: React.FC<ShotP> = ({ t, T }) => {
  const sh = smooth((t - T.people) / 0.3), hide = smooth((t - T.some + 0.1) / 0.45), tr = 0.012 * Math.sin(t * 38) * ramp(t, T.some + 0.3, 0.3), d = 0.5 + 0.9 * clamp01((t - T.people + 0.4) / 2.4), J = joints3(LA, LB, LA), on2 = Math.min(d, BL), x = J[1][0] + on2 * Math.cos(LB) + Math.max(0, d - BL), y = J[1][1] - on2 * Math.sin(LB) - Math.max(0, d - BL) * Math.tan(LA) + 0.1;
  const view = shotAt(t, [{ at: T.people - 0.3, c: [0, 1.3, 0], h: 2.35, yaw: 0.08, pitch: 0.08 }, { at: T.people, dur: 1.4, c: [-0.05, 1.28, 0], h: 2.15, yaw: 0, pitch: 0.08 }, { at: T.some - 0.1, dur: 0.9, c: [0.25, 1.14, 0], h: 1.8, yaw: -0.08, pitch: 0.1 }]);
  return (
    <Studio view={view} at={[0, 1, 0]} area={2.2} floor={false} bg="#BFDCD3" light={2.6} ambient={0.9} keyDir={[-2.5, 5, 5]} shade={0.8}>
      <Room /><TableL /><Boards a={LA} b={LB} c={LA} /><Tape3 at={[x, y, 0.05]} turn={d / 0.1} s={1.25} />
      <Man at={[-0.55, 0, -0.62]} yaw={0.15} look={SUBJ} pose={{ hip: -0.02, lean: -0.05 * sh, head: { pitch: 0.2, yaw: 0.2 }, arms: sh > 0.4 ? [{ to: [-0.17, 1.42, 0.17], pole: [-1, -0.4, 0.2] }, { to: [0.17, 1.42, 0.17], pole: [1, -0.4, 0.2] }] : [{ to: [-0.24, 1.0, 0.35], pole: [-1, 0, 0] }, { to: [0.24, 1.0, 0.35], pole: [1, 0, 0] }], face: { open: 0.75 * sh, brow: sh } }} eyes={{ yaw: 0.35, pitch: -0.4 }} hands={sh > 0.4 ? [{ i: 0, dir: [0.25, 1, 0.05], up: [-1, 0.1, 0.4], pose: "flat" }, { i: 1, dir: [-0.25, 1, 0.05], up: [1, 0.1, 0.4], pose: "flat" }] : []} />
      <Man at={[0.55 + tr, 0, -0.62]} yaw={-0.12} look={{ top: "#8A6FC2", legs: "#4A5578", hair: "#B98A4E", style: "curly", logo: false }} pose={{ hip: -0.56 * hide, lean: 0.1 * hide, feet: [{ p: [-0.1 - 0.08 * hide, 0, 0.12 * hide] }, { p: [0.1 + 0.08 * hide, 0, 0.12 * hide] }], head: { pitch: 0.22 - 0.24 * hide, yaw: -0.25 }, arms: hide > 0.3 ? [{ to: [-0.26, 0.82, 0.24], pole: [-1, -0.6, -0.4] }, { to: [0.26, 0.82, 0.24], pole: [1, -0.6, -0.4] }] : [{ to: [-0.24, 1.05, 0.35], pole: [-1, 0, 0] }, { to: [0.24, 1.05, 0.35], pole: [1, 0, 0] }], face: { open: 0.5 * sh * (1 - hide), brow: sh, worry: hide, smile: -0.4 * hide } }} eyes={{ yaw: -0.4, pitch: -0.35 }} hands={hide > 0.3 ? [{ i: 0, dir: [0, 0.1, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [0, 0.1, 1], up: [0, 1, 0], pose: "open" }] : []} />
    </Studio>
  );
};

// ================================================================ why: the brain measures by the horizon
const seaGeo = () => once("am-sea", () => { const g = new THREE.PlaneGeometry(420, 70, 1, 12), P = g.attributes.position, c: number[] = []; for (let i = 0; i < P.count; i++) { const e = clamp01((35 - P.getY(i)) / 26), k = mixc("#8CCBE6", "#2F86BE", e * 1.6); c.push(k.r, k.g, k.b); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); return g; });
const peak = (k: string, w: number, h: number, c1: string, c2: string) => once(`am-pk|${k}`, () => { const n = 70, pos: number[] = [], col: number[] = [], top = (x: number) => h * Math.pow(Math.max(0, 1 - Math.abs(x) / w), 0.85) * (0.86 + 0.28 * noise(x * 0.35 + h, 4)); for (let i = 0; i < n; i++) { const a = -w + (2 * w * i) / n, b = -w + (2 * w * (i + 1)) / n; pos.push(a, -40, 0, b, -40, 0, b, top(b), 0, a, -40, 0, b, top(b), 0, a, top(a), 0); for (const y of [-40, -40, top(b), -40, top(b), top(a)]) { const q = mixc(c2, c1, y / h); col.push(q.r, q.g, q.b); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); return g; });
const LevelTool: React.FC<{ s?: number; bub?: number }> = ({ s = 1, bub = 0 }) => <group scale={s}><RBox at={[0, 0, 0]} size={[1.5, 0.15, 0.07]} r={0.02} mat={gloss("#F2C230")} />{[-0.68, 0.68].map((x) => <RBox key={x} at={[x, 0, 0]} size={[0.13, 0.155, 0.075]} r={0.02} mat={clay("#2F2C36")} />)}<RBox at={[0, 0.005, 0.02]} size={[0.44, 0.09, 0.06]} r={0.035} mat={gloss("#BFF08A", { emissive: "#BFF08A", glow: 0.3 })} /><Ball at={[0.15 * bub, 0.012, 0.05]} r={[0.05, 0.03, 0.014]} mat={gloss("#FFFFFF", { emissive: "#FFFFFF", glow: 0.4 })} shadow={false} />{[-0.075, 0.075].map((x) => <RBox key={x} at={[x, 0.005, 0.052]} size={[0.008, 0.09, 0.004]} r={0.001} mat={clay("#2F2C36")} shadow={false} />)}</group>;
const Measure: React.FC<ShotP> = ({ t, T }) => {
  const up = ramp(t, T.brain, 0.4), line = ramp(t, T.horizon - 0.25, 0.5), g = (i: number) => smooth((t - T.hills + 0.15 - 0.16 * i) / 0.45), lost = smooth((t - T.hidden + 0.1) / 0.6), tip = -0.2 * lost + 0.03 * Math.sin(t * 5) * lost;
  const view = shotAt(t, [{ at: T.why.start - 0.2, c: [0, 0.84, 0], h: 2.5, yaw: 0.05, pitch: -0.012 }, { at: T.why.start, dur: 4.5, c: [0, 0.84, 0], h: 2.2, yaw: -0.04, pitch: -0.012 }]), eye = view.pos[1];
  return (
    <>
      <Studio view={view} at={[0, 0.6, 0]} area={2.2} floor={false} light={2.8} ambient={0.85} keyDir={[-3, 5, 5]} shade={0.85}>
        <Sky c={["#FFF4E2", "#D6ECF7", "#9ED0EF"]} /><mesh geometry={seaGeo()} material={basic()} position={[0, eye - 35, -110]} />
        {([[-17, -80, 24, 19, "#A9A88C", "#8E9A6E"], [15, -72, 22, 22, "#B5A67C", "#93955F"], [-2, -58, 21, 13, "#C2B07A", "#A39C5E"]] as [number, number, number, number, string, string][]).map(([x, z, w, h, c1, c2], i) => { const k = g(i); return k <= 0.01 ? null : <mesh key={i} geometry={peak(`${i}`, w, h, c1, c2)} material={basic()} position={[x, eye - 1 - (h + 3) * (1 - k), z]} />; })}
        <group position={[0, 0.24, 0]}><RBox at={[0, -0.75, 0]} size={[3.4, 1.5, 1.3]} r={0.06} mat={clay("#D8B870", { rough: 0.95 })} /><Copies geo={tuft()} mat={painted(0.95)} items={strew("mt", 40, [-1.5, 1.5], [-0.55, 0.55], () => -0.02, [0.25, 0.6])} /><Copies geo={rocky()} mat={clay("#FFFFFF", { rough: 0.95 })} items={strew("mr", 9, [-1.5, 1.5], [-0.5, 0.5], () => 0, [0.04, 0.12], STONES)} /></group>
        <BrainToy at={[0, 0.24, 0.05]} scale={1.12} pose={{ arms: [[-0.52, -0.1 + 0.05 * up, 0.36], [0.52, -0.1 + 0.05 * up, 0.36]], face: { look: lost > 0.3 ? [Math.sin(t * 5) * 0.9, 0.3] : [0, 0.5], brow: lost > 0.3 ? 0.8 : 0.3, worry: lost, smile: 0.8 - 1.4 * lost, open: 0.35 * lost }, roll: tip * 0.5 }} />
        <group position={[0, eye + 0.005, 0.5]} rotation={[0, 0, tip]}><LevelTool s={0.96} bub={-lost} /></group>
        {line > 0.02 ? <group>{Array.from({ length: 15 }, (_, i) => Math.abs(i - 7) / 7.5 < line ? <RBox key={i} at={[(i - 7) * 5.6, eye, -84]} size={[3.6, 0.3, 0.1]} r={0.04} mat={clay(TRUE, { emissive: TRUE, glow: 0.5 })} shadow={false} /> : null)}</group> : null}
      </Studio>
      <Tag x={840} y={600} on={ramp(t, T.horizon, 0.3) * (1 - ramp(t, T.hills + 0.1, 0.25))} size={46} bg={TRUE} ink="#FFFFFF" line="#FFFFFF">հորիզոն</Tag>
    </>
  );
};
// the model: a steep road and a gentle one beside it (blue: as they are); the orange strips: as they seem, both turned by the same angle
const modelGeo = () => once("am-model", () => { const ext = (pts: [number, number][], c: string): Part => ({ g: new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: 1.5, bevelEnabled: false }).translate(0, 0, -0.75), c }), L = 2.6; return build("am-modelg", () => [ext([[-L, L * s1], [0, 0], [L, -L * s2], [L, -1.35], [-L, -1.35]], "#F1E4CC"), ext([[-L, L * s1 + 0.03], [0, 0.03], [L, -L * s2 + 0.03], [L, -L * s2 - 0.05], [0, -0.05], [-L, L * s1 - 0.05]], "#7E7A82")]); });
const Shift: React.FC<ShotP> = ({ t, T }) => {
  const a = smooth((t - T.flatter + 0.45) / 0.9), b = smooth((t - T.climb + 0.95) / 0.95), on = ramp(t, T.steep2 + 0.35, 0.3), on2 = ramp(t, T.beside, 0.3), arr = ramp(t, T.climb - 0.05, 0.4), L = 2.5;
  const view = shotAt(t, [{ at: T.steep2 - 0.2, c: [-0.35, -0.05, 0], h: 5.1, yaw: 0.16, pitch: 0.12 }, { at: T.steep2, dur: 3, c: [-0.15, -0.05, 0], h: 4.9, yaw: 0.04, pitch: 0.1 }, { at: T.beside - 0.2, dur: 1.5, c: [0.15, -0.1, 0], h: 4.75, yaw: -0.08, pitch: 0.1 }]);
  const strip = (side: -1 | 1, k: number, o: number) => o <= 0.02 ? null : <group position={[0, 0.06, 0.82]} rotation={[0, 0, (side < 0 ? -A1 : -A2) + ROLL * k]}><RBox at={[(side * L) / 2, 0, 0]} size={[L - 0.04, 0.085, 0.1]} r={0.03} mat={clay(SEEN, { emissive: SEEN, glow: 0.35, opacity: r10(o) })} shadow={false} /></group>;
  const m = clay(TRUE, { emissive: TRUE, glow: 0.25 }), lft: V3 = [-1.75, 1.75 * s1 + 0.1, 0.8], sft: V3 = [-1.55, 0.06 + 1.55 * Math.tan(A1 - ROLL * a), 0.85];
  return (
    <>
      <Studio view={view} at={[0, 0, 0]} area={3.6} floor={false} bg="#DCEBF3" light={2.7} ambient={0.88} keyDir={[-2.5, 6, 6]} shade={0.8}>
        <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#CFE0EA", { rough: 0.95 })} receiveShadow><planeGeometry args={[40, 40]} /></mesh>
        <Built g={modelGeo()} /><Seg a={[-2.58, 2.58 * s1 + 0.045, 0.76]} b={[0, 0.045, 0.76]} r={0.026} mat={m} /><Seg a={[0, 0.045, 0.76]} b={[2.58, -2.58 * s2 + 0.045, 0.76]} r={0.026} mat={m} />
        {strip(-1, a, on)}{strip(1, b, on2)}
        <group position={[lerp(-2.05, -0.55, smooth((t - T.steep2) / 5.5)), 0, 0]}>{(() => { const x = lerp(-2.05, -0.55, smooth((t - T.steep2) / 5.5)); return <group position={[0, -x * s1 + 0.045, -0.1]} rotation={[0, 0, -A1]} scale={0.33}><Zhiguli roll={x / 0.1} gear={1}><Crew t={t} ears={0.3} /></Zhiguli></group>; })()}</group>
        <BrainToy at={[1.75, -1.35, 1.45]} scale={1.0} yaw={-0.25} pose={{ arms: b > 0.05 ? [[-0.48, 0.1 + 0.42 * b, 0.1], [0.46, 0.15 + 0.42 * b, 0.1]] : [[-0.5, 0.05 + 0.2 * a, 0.12], [0.5, -0.12, 0.12]], face: { look: [-0.7 + 0.6 * b, 0.9], brow: 0.5 + 0.4 * b, smile: 0.7, open: 0.4 * bump(t, T.climb, 0.9) }, hop: 0.05 * Math.abs(Math.sin(t * 7)) * b }} />
        {arr > 0.02 ? <group position={[0.75, 0.52, 0.85]} rotation={[0, 0, ROLL - A2]}><Arrow3 a={[0, 0, 0]} d={[1.35, 0, 0]} color={SEEN} k={arr} r={0.06} /></group> : null}
      </Studio>
      <Tag p={lft} view={view} on={ramp(t, T.steep2 + 0.1, 0.3)} dy={-150} size={46} bg={TRUE} ink="#FFFFFF" line="#FFFFFF">իրականում</Tag><Tag p={sft} view={view} on={ramp(t, T.flatter - 0.3, 0.3)} dy={82} size={46} bg={SEEN} ink="#FFFFFF" line="#FFFFFF">թվում է</Tag>
    </>
  );
};

// ================================================================ the hook's picture, turned back until the horizon lies level
const Turned: React.FC<ShotP> = ({ t, T }) => {
  const sink = clamp01((t - T.tilt.start - 0.15) / 0.95), k = smooth((t - T.turnIt - 0.1) / (T.straight + 0.35 - T.turnIt)), deg = (ROLL / rad) * k, x = -5.6 + 1.0 * Math.pow(Math.max(0, t - T.see - 0.1), 2), a = ramp(t, T.goes - 0.05, 0.6), view = shotAt(t, [{ at: 0, c: lookH(0.3, 1.1), h: 13, yaw: 0, pitch: 0.05 }]);
  const W0 = 870, H0 = 660, hz = 740 - Math.tan(0.05) * (960 / Math.tan(14 * rad)), xx = Math.min(8.5, x);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #E9D7BE 0%, #F3E6D2 60%, #FFF7EE 100%)" }} />
      <div style={{ position: "absolute", left: 540 - W0 / 2 - 22, top: 740 - H0 / 2 - 22, width: W0 + 44, height: H0 + 44, transform: `rotate(${deg}deg)`, background: "#FFFFFF", borderRadius: 14, boxShadow: "0 18px 44px #6b4a2a66" }}>
        <div style={{ position: "absolute", left: 22, top: 22, width: W0, height: H0, overflow: "hidden", borderRadius: 4 }}>
          <div style={{ position: "absolute", left: W0 / 2 - 540, top: H0 / 2 - 740, width: 1080, height: 1920 }}>
            <Studio view={view} at={[0, 0, 0]} area={9} floor={false} light={2.9} ambient={0.85} keyDir={[-3.5, 7, 6]} shade={0.85}>
              <Rolled view={view}>
                <Land view={view} sink={sink} vista />
                <OnRoad x={xx}><Zhiguli roll={(xx + 5.6) / 0.3} gear={1}><Crew t={t} joy={ramp(t, T.goes, 0.4)} hand={ramp(t, T.goes, 0.4)} ears={ramp(t, T.goes, 0.5)} /></Zhiguli></OnRoad>
                {a > 0.02 ? <group position={[-3.6, ry(-3.6) + 2.7, 0]} rotation={[0, 0, -A2]}><Arrow3 a={[0, 0, 0]} d={[7.2, 0, 0]} color={TRUE} k={a} r={0.19} /></group> : null}
              </Rolled>
            </Studio>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, width: 1000, top: hz - 4, borderTop: `8px dashed ${TRUE}`, opacity: ramp(t, T.turnIt - 0.3, 0.3) * (1 - 0.65 * ramp(t, T.goes, 0.4)) }} />
      <Tag x={850} y={hz - 58} on={ramp(t, T.level - 0.15, 0.3) * (1 - ramp(t, T.goes - 0.1, 0.3))} size={44} bg={TRUE} ink="#FFFFFF" line="#FFFFFF">հորիզոն</Tag>
    </>
  );
};

// ================================================================ the 22 places of the paper's first footnote (towns, rounded coordinates)
const PLACES: [number, number][] = [[40.2, -79.2], [39.5, -76.7], [39.6, -86.4], [40.0, -78.6], [42.7, -90.1], [41.0, -74.2], [36.1, -81.7], [44.6, -86.1], [27.9, -81.6], [39.4, -77.6], [49.0, -122.2], [50.2, -99.5], [46.1, -64.9], [41.7, 12.7], [55.4, -4.8], [38.7, -9.5], [40.7, 17.3], [46.1, 11.3], [38.1, 23.9], [-37.4, 144.6], [13.3, -59.6], [33.4, 126.5]];
const World: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.oth.start, L = u < 1.0 ? lerp(-100, -82, smooth(u / 1.0)) : u < 2.1 ? lerp(-82, 14, smooth((u - 1.0) / 0.9)) : lerp(14, 128, smooth((u - 2.15) / 0.95));
  const view = shotAt(t, [{ at: 0, c: [0, 0.02, 0], h: 2.75, yaw: 0, pitch: 0.28 }]), order = PLACES.map((_, i) => (i < 13 ? 0.1 + i * 0.06 : i < 19 ? 1.35 + (i - 13) * 0.08 : i === 20 ? 0.9 : 2.75 + (i - 19) * 0.08));
  return (
    <>
      <Studio view={view} at={[0, 0, 0]} area={1.9} floor={false} bg="#DCEBF3" light={3.0} ambient={0.85} keyDir={[-2.5, 3.5, 5]} shade={0.7}>
        <Globe r={1.18} spin={-(90 + L) * rad}>{PLACES.map(([la, lo], i) => { const g = onGlobe(la, lo, 1.02), s = pop(t, T.oth.start + order[i]); return s <= 0.02 ? null : <group key={i} position={g.at} quaternion={g.q}><Pin at={[0, 0, 0]} s={0.23 * s} c={SEEN} /></group>; })}</Globe>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n22 - 0.1)} size={64} bg={SEEN} ink="#FFFFFF" line="#FFFFFF">20-ից ավելի</Tag>
    </>
  );
};
const Checked: React.FC<ShotP> = ({ t, T }) => {
  const view = shotAt(t, [{ at: T.where - 0.3, c: [0, 0, 0], h: 4.5, yaw: 0.18, pitch: 0.14 }, { at: T.where, dur: 3.4, c: [0, 0, 0], h: 4.15, yaw: -0.06, pitch: 0.14 }]);
  return (
    <Studio view={view} at={[0, 0, 0]} area={3} floor={false} bg="#DCEBF3" light={2.7} ambient={0.9} keyDir={[-2.5, 5, 6]} shade={0.75}>
      {[0, 1, 2].map((i) => { const y = 1.12 - 1.42 * i, at = [T.measured - 0.35, T.measured + 0.1, T.measured + 0.5][i], dn = smooth((t - at) / 0.3), fl = smooth((t - [T.always - 0.05, T.always + 0.35, T.opp + 0.25][i]) / 0.4), sl = [0.075, 0.055, 0.09][i], c = ["#D8B870", "#9DB36A", "#C9A079"][i], ang = lerp(0.2, -sl - 0.08, fl); return (
        <group key={i} position={[0, y, 0]}>
          <group rotation={[0, 0, -sl]}><RBox at={[0, -0.25, 0]} size={[3.3, 0.3, 1.1]} r={0.05} mat={clay(c, { rough: 0.95 })} /><RBox at={[0, -0.1, 0]} size={[3.3, 0.05, 0.72]} r={0.012} mat={clay("#7E7A82", { rough: 0.95 })} />{[-1.2, -0.6, 0, 0.6, 1.2].map((x) => <RBox key={x} at={[x, -0.072, 0]} size={[0.3, 0.006, 0.05]} r={0.002} mat={clay("#F3EEE4")} shadow={false} />)}
            {dn > 0.01 ? <group position={[-0.55, 0.0 + 1.0 * (1 - dn), 0.22]}><LevelTool s={0.8} bub={-smooth((t - at - 0.25) / 0.4)} /></group> : null}</group>
          <group position={[0.72, 0.36, 0.2]} rotation={[0, 0, ang]}><Arrow3 a={[-0.6, 0, 0]} d={[1.2, 0, 0]} color={fl > 0.5 ? TRUE : SEEN} r={0.055} /></group>
        </group>
      ); })}
    </Studio>
  );
};

// ================================================================ on the way to Amberd: the phone's level, water, and the eye
const churchGeo = () => build("am-church", (): Part[] => [{ g: BX(0.62, 0.55, 0.5, 0.01), c: "#A9968A", at: [0, 0.27, 0] }, { g: BX(0.3, 0.7, 0.66, 0.01), c: "#A08D82", at: [0, 0.35, 0] }, { g: CY(0.16, 0.36, 12), c: "#B3A094", at: [0, 0.85, 0] }, { g: CY(0.2, 0.3, 12, 0.005), c: "#7E6F68", at: [0, 1.17, 0] }]);
const Phone: React.FC<{ tilt: number; on: number }> = ({ tilt, on }) => <group><RBox at={[0, 0.17, 0]} size={[0.68, 0.34, 0.035]} r={0.016} mat={gloss("#2B2A3A")} /><mesh position={[0, 0.17, 0.0185]} material={canvasMat(`am-ph${Math.round(tilt * 200)}|${on > 0.5 ? 1 : 0}`, 640, 300, (g) => { g.fillStyle = on > 0.5 ? "#12151F" : "#1B1E2A"; g.fillRect(0, 0, 640, 300); if (on > 0.5) { g.save(); g.translate(320, 150); g.rotate(-tilt); g.fillStyle = TRUE; g.fillRect(-500, 0, 1000, 400); g.fillStyle = "#FFFFFF"; g.fillRect(-500, -4, 1000, 8); g.restore(); g.strokeStyle = "#FF8A1F"; g.lineWidth = 7; g.setLineDash([26, 18]); g.beginPath(); g.moveTo(20, 150); g.lineTo(620, 150); g.stroke(); } })}><planeGeometry args={[0.63, 0.295]} /></mesh></group>;
const WALLT = 0.92, LANDY = -2.5;
const End: React.FC<ShotP> = ({ t, T }) => {
  const sl = 5 * rad, yW = (x: number) => WALLT - Math.tan(sl) * x, put = smooth((t - T.phone + 0.5) / 0.5), pour = ramp(t, T.knows - 0.35, 0.35) * (1 - ramp(t, T.yours - 0.15, 0.3)), run = clamp01((t - T.knows - 0.05) / 1.25), x1 = -0.14 + 1.6 * smooth(run), ey = smooth((t - T.yours + 0.25) / 0.35), sh = during(t, T.yours + 0.3, T.end + 0.9, 0.3);
  const view = shotAt(t, [{ at: T.close.start - 0.2, c: [0.05, 1.28, 0], h: 3.4, yaw: 0.16, pitch: 0.06 }, { at: T.close.start, dur: 2.2, c: [0.12, 1.2, 0], h: 2.85, yaw: 0.05, pitch: 0.06 }, { at: T.knows - 0.2, dur: 2.5, c: [0.2, 1.18, 0], h: 2.7, yaw: -0.04, pitch: 0.08 }]);
  return (
    <Studio view={view} at={[0, 1, 0]} area={2.8} floor={false} light={2.8} ambient={0.88} keyDir={[-3, 6, 5]} shade={0.85}>
      <group position={[0, LANDY, -4.2]}><Land view={view} /></group><mesh position={[0, 0, 3.5]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#C9A55C", { rough: 0.95 })} receiveShadow><planeGeometry args={[30, 12]} /></mesh>
      <group position={[1.9, hillY(1.9, -21) + LANDY - 0.12, -25.2]} rotation={[0, 0.35, -0.1]} scale={1.75}><Built g={fortGeo()} /><Built g={churchGeo()} at={[-1.55, -0.15, 0.6]} rot={[0, 0.3, 0]} scale={0.8} /></group>
      <group position={[0, WALLT - 0.8, 0]} rotation={[0, 0, -sl]}><Built g={wallGeo()} /></group>
      <Man at={[-0.72, 0, -0.55]} yaw={0.12} pose={{ lean: 0.08, head: { yaw: 0.35, pitch: 0.24 }, arms: [{ to: [-0.12, 1.04 + 0.2 * (1 - put), 0.36], pole: [-1, 0, 0] }, { to: pour > 0.2 ? [0.44, 1.3, 0.34] : [0.3, 0.98 + 0.22 * bump(t, T.phone - 0.6, 1), 0.36], pole: [1, 0.1, 0] }], face: { smile: 0.9, brow: 0.4 } }} eyes={{ yaw: 0.5, pitch: -0.35 }} hands={[{ i: 0, dir: [0.2, -0.3, 1], up: [0, 1, 0.3], pose: "open" }, { i: 1, dir: [0.5, -0.1, 1], up: [0.3, 1, 0], pose: pour > 0.2 ? "fist" : "open" }]} />
      {put > 0.02 ? <group position={[0.36, yW(0.36) + 0.6 * (1 - put), -0.1]} rotation={[-0.12, 0, -sl]} scale={1.18}><Phone tilt={sl * smooth((t - T.lev + 0.3) / 0.6)} on={t > T.phone + 0.1 ? 1 : 0} /></group> : null}
      {pour > 0.02 ? <group position={[-0.3, yW(-0.3) + 0.4, 0.05]} rotation={[0, 0, -1.95 * pour]} scale={1.05}><group position={[0, -0.2, 0]}><Pet cap={false} /></group></group> : null}
      {run > 0.01 ? <>{pour > 0.3 ? <Seg a={[-0.13, yW(-0.13) + 0.33, 0.06]} b={[-0.1, yW(-0.1) + 0.01, 0.15]} r={0.014} r2={0.02} mat={gloss("#58B6EE", { rough: 0.05, coat: 1, env: 1.6 })} /> : null}
        <mesh geometry={once(`am-run|${Math.round(x1 * 40)}`, () => { const n = 40, L = x1 + 0.2, up: V3[] = [], lo: V3[] = []; for (let i = 0; i <= n; i++) { const q = i / n, X = -0.2 + L * q, r = (0.06 + 0.014 * Math.sin(X * 14)) * Math.min(1, 6 * q + 0.5) * Math.sqrt(Math.min(1, (1 - q) * L * 8 + 0.0001)), m = 0.19 + 0.03 * Math.sin(X * 5); up.push([X, 0, m + r]); lo.unshift([X, 0, m - r]); } const g = new THREE.ExtrudeGeometry(new THREE.Shape([...up, ...lo].map(([X, , Z]) => new THREE.Vector2(X, Z))), { depth: 0.008, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 }).rotateX(Math.PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + yW(P.getX(i)) + 0.022); g.computeVertexNormals(); return g; })} material={gloss("#58B6EE", { rough: 0.05, coat: 1, env: 1.6 })} castShadow receiveShadow /></> : null}
      <EyeGuy at={[1.12, 0.46 * ey - 0.85 * (1 - ey), -0.62]} s={0.95} t={t} look={[-0.3, -0.25 - 0.1 * sh]} open={0.86} blush={0.9 * sh} arms={[[-0.62, 0.72 + 0.3 * sh, 0.2], [0.62, 0.72 + 0.3 * sh, 0.2]]} roll={0.1 * sh} brow={0.8 * sh} />
      <Pup at={[-1.42, 0.0, 0.62]} yaw={0.5} t={t} sit s={0.95} up={0.18} tip={0.25 * bump(t, T.knows + 0.4, 1.4)} />
    </Studio>
  );
};
const HOOK = "Մեքենան գլորվում է|դեպի վեր", CLOSE = "Ջուրը գիտի, որն է ներքևը։|Աչքդ՝ ոչ միշտ";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.mag.start - 0.12, Climbers], [T.say - 0.15, Under], [T.but - 0.15, Wall], [T.map.start - 0.05, Place], [T.first - 0.2, Profile], [T.four - 0.15, Four], [T.turn.start - 0.05, RollDown], [T.wrong - 0.12, Ashamed], [T.lab.start - 0.1, Lab], [T.n20 - 0.25, Vote], [T.tape.start - 0.05, TapeUp], [T.people - 0.12, Startled], [T.why.start - 0.05, Measure], [T.steep2 - 0.12, Shift], [T.tilt.start - 0.05, Turned], [T.oth.start - 0.15, World], [T.where - 0.12, Checked], [T.close.start - 0.08, End], [end + 0.25, Hook]];
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1], back = shot === plan.length - 1;
  let dip = 0;
  plan.forEach(([c], i) => { if (i) dip = Math.max(dip, 1 - Math.min(1, Math.abs(t - c) / 0.13)); });
  return (
    <>
      <Sh t={back ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.neutral ? <Title text={HOOK} on={1 - ramp(t, T.neutral - 1.05, 0.3)} /> : null}
      <Tag x={540} y={236} on={during(t, T.neutral + 1.9, T.toward + 5, 0.3) * (t < T.mag.start ? 1 : 0)} size={42}>նկարազարդում, թեքությունը մեծացված է</Tag>
      {t > T.knows - 0.2 ? <Title text={CLOSE} on={ramp(t, T.knows - 0.05, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.neutral + 0.15, name: "click" }, { t: T.starts, name: "whoosh" }, { t: T.is - 0.1, name: "thud" }, { t: T.found - 0.1, name: "pop" }, { t: T.m6 - 0.15, name: "pluck1" }, { t: T.m1 - 0.15, name: "pluck2" }, { t: T.b1, name: "tick" }, { t: T.b2, name: "tick" }, { t: T.b3, name: "tick" },
    { t: T.n16 - 0.05, name: "pop" }, { t: T.climb - 0.05, name: "swish" }, { t: T.turnIt + 0.1, name: "whoosh" }, { t: T.goes, name: "chime" }, { t: T.opp + 0.25, name: "ding" }];
};
export const AMBERD_ROAD: StudioDef = { id: "AmberdRoad3D", short: "amberd_road", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
