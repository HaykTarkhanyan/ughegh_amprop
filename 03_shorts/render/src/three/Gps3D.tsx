// gps_einstein: why the map in a phone needs Einstein (03_shorts/gps_einstein: script, facts in PLAN.md). 3D studio (DECISIONS #77, #81).
//   hook            a phone as a doll's house: Einstein lives in it; light runs 300 m in a microsecond along a ruler
//   travel_time     somebody in Yerevan, a satellite: sent, arrived; travel time becomes distance
//   orbit           the clock up there goes at another pace: motion slows it, the difference in gravity speeds it up
//   clock_showcase  a snail (motion) pulls the hand 7 back, a hare (gravity) 45 forward: +38 microseconds a day
//   receiver        four satellites give two things at once: the place and the error of the phone's own clock
//   doubt           38 is not the size of the error on the map: a common error can go into the phone's clock, the pin stays (simplified case)
//   corrections     orbits are not circles, so there is also a periodic part; behind the dot on the map all this is running
//   closing         even the pace of time is computed
// Colours: yellow = light and signals, blue = motion (slower), orange = gravity (faster), violet = the satellites' clocks, teal = the Earth's clock.
// Computed: the dial (4 degrees a microsecond: -7, +45, 38). Everything else is a scheme and says so; no size of an error on the map is shown anywhere.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, INKY, Lathe, RBox, Seg, Studio, Swarm, Tag, Tube, clay, curveAt, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { random } from "remotion";
import { Soft } from "./parts/air";
import { Globe, TILT } from "./parts/globe";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Person } from "./parts/person";
import { Tick } from "./parts/things";
import { Ararat, Sky, Street } from "./parts/winter";
import RAW from "../data/gps_einstein.json";

const LIGHT = "#FFC21A", MOVE = "#2F8FD6", GRAV = "#F28A1C", SATC = "#7B5BE0", EARTHC = "#1E9C8C", PHONEC = "#EC5A92", SPACE = "#1C2247";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const glow = (c: string, g = 0.9) => clay(c, { emissive: c, glow: g });

const times = (S: Timeline) => ({
  m300: S.at("hook", "300"), micro: S.at("hook", "միկրովայրկյանում"), mill: S.at("hook", "միլիոնական"), phone: S.at("hook", "Հեռախոսիդ"),
  travel: S.beat("travel_time"), place: S.at("travel_time", "Տեղդ"), cmp: S.at("travel_time", "համեմատում"), sent: S.at("travel_time", "ուղարկել"), came: S.at("travel_time", "հասել"), way: S.at("travel_time", "Ճանապարհի"), dist: S.at("travel_time", "հեռավորությունը"),
  orbit: S.beat("orbit"), pace: S.at("orbit", "տեմպով"), motion: S.at("orbit", "Շարժումն"), slow: S.at("orbit", "դանդաղեցնում"), grav: S.at("orbit", "ուղեծրի"), diff: S.at("orbit", "տարբերությունն"), fast: S.at("orbit", "արագացնում"), two: S.at("orbit", "Երկու"), opp: S.at("orbit", "հակառակ"),
  show: S.beat("clock_showcase"), n7: S.at("clock_showcase", "7"), n45: S.at("clock_showcase", "45"), look: S.at("clock_showcase", "Մեծ"), unc: S.at("clock_showcase", "Չուղղված"), n38: S.at("clock_showcase", "38"), that: S.at("clock_showcase", "Այդ"), sig: S.at("clock_showcase", "ազդանշանի"), ign: S.at("clock_showcase", "անտեսել"),
  rec: S.beat("receiver"), perfect: S.at("receiver", "կատարյալ"), n4: S.at("receiver", "4"), spot: S.at("receiver", "տեղդ"), dev: S.at("receiver", "շեղումը"), only: S.at("receiver", "Այսինքն"),
  doubt: S.beat("doubt"), no: S.at("doubt", "Ոչ"), common: S.at("doubt", "ընդհանուր"), pass: S.at("doubt", "անցնել"), only2: S.at("doubt", "միայն"), prec: S.at("doubt", "Ճշգրիտ"), corr: S.at("doubt", "ուղղումները"),
  real: S.beat("corrections"), period: S.at("corrections", "պարբերաբար"), rate: S.at("corrections", "տեմպը"), changes: S.at("corrections", "փոփոխությունները"), dot: S.at("corrections", "Քարտեզի"), whole: S.at("corrections", "ամբողջ"),
  close: S.beat("closing"), even: S.at("closing", "նույնիսկ"), end: S.beat("closing").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the cast
const EyesMouth: React.FC<{ r: number; z: number; mood?: "ok" | "oh" | "worry" | "strain" }> = ({ r, z, mood = "ok" }) => {
  const ink = gloss("#2B2530");
  return <>{[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.3 * r, 0.1 * r, z]} r={[0.1 * r, 0.14 * r, 0.05 * r]} mat={ink} shadow={false} /><Ball at={[q * 0.3 * r + 0.03 * r, 0.15 * r, z + 0.045 * r]} r={0.032 * r} mat={glow("#FFFFFF")} shadow={false} /><Ball at={[q * 0.52 * r, -0.16 * r, z - 0.01 * r]} r={[0.1 * r, 0.06 * r, 0.02 * r]} mat={clay("#F7A8B8")} shadow={false} />{mood === "worry" || mood === "strain" ? <Seg a={[q * 0.17 * r, (mood === "strain" ? 0.3 : 0.42) * r, z]} b={[q * 0.44 * r, (mood === "strain" ? 0.42 : 0.32) * r, z]} r={0.03 * r} mat={ink} shadow={false} /> : null}</group>)}
    {mood === "oh" ? <Ball at={[0, -0.24 * r, z]} r={[0.08 * r, 0.1 * r, 0.03 * r]} mat={clay("#8E2F3C")} shadow={false} /> : <Tube name={`gp-m${mood}`} pts={(mood === "worry" ? [[-0.16, -0.3], [0, -0.22], [0.16, -0.3]] : mood === "strain" ? [[-0.14, -0.25], [0, -0.24], [0.14, -0.25]] : [[-0.17, -0.2], [0, -0.32], [0.17, -0.2]]).map(([x, y]) => [x * r, y * r, z + 0.01 * r] as V3)} r={0.032 * r} mat={ink} shadow={false} />}</>;
};
// a clock with a face; `hand` in turns, clockwise
const ClockGuy: React.FC<{ at: V3; s?: number; yaw?: number; roll?: number; c: string; hand: number; mood?: "ok" | "oh" | "worry" | "strain"; legs?: boolean; plaster?: boolean }> = ({ at, s = 1, yaw = 0, roll = 0, c, hand, mood = "ok", legs = true, plaster }) => {
  if (s <= 0.01) return null;
  const a = hand * Math.PI * 2, ink = gloss("#2B2530"), y = legs ? 0.44 : 0;
  return (
    <group position={at} rotation={[0, yaw, roll]} scale={s}>
      <group position={[0, y, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(c)} castShadow><cylinderGeometry args={[0.29, 0.29, 0.14, 56]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={clay("#FFFDF6", { rough: 0.5 })} receiveShadow><cylinderGeometry args={[0.245, 0.245, 0.14, 56]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => { const b = (i / 12) * Math.PI * 2; return <Seg key={i} a={[0.205 * Math.sin(b), 0.205 * Math.cos(b), 0.083]} b={[0.228 * Math.sin(b), 0.228 * Math.cos(b), 0.083]} r={0.0062} mat={ink} shadow={false} />; })}
        <EyesMouth r={0.2} z={0.086} mood={mood} /><Seg a={[-0.03 * Math.sin(a), -0.03 * Math.cos(a), 0.1]} b={[0.19 * Math.sin(a), 0.19 * Math.cos(a), 0.1]} r={0.0115} mat={clay(c)} shadow={false} /><Ball at={[0, 0, 0.1]} r={0.02} mat={clay(c)} shadow={false} />
        <Ball at={[0, 0.32, 0]} r={0.035} mat={metal("#D2A64C")} />
        {plaster ? <group position={[0.14, 0.15, 0.09]} rotation={[0, 0, -0.7]}>{[0, Math.PI / 2].map((q) => <RBox key={q} at={[0, 0, 0]} rot={[0, 0, q]} size={[0.16, 0.05, 0.012]} r={0.005} mat={clay("#F2C9A0")} shadow={false} />)}</group> : null}
        {legs ? [-1, 1].map((q) => <group key={q}><Seg a={[q * 0.28, -0.02, 0]} b={[q * 0.37, -0.12, 0.05]} r={0.018} mat={ink} /><Ball at={[q * 0.37, -0.14, 0.05]} r={0.036} mat={clay("#FFFFFF")} /></group>) : null}
      </group>
      {legs ? [-1, 1].map((q) => <group key={q}><Seg a={[q * 0.09, 0.19, 0]} b={[q * 0.1, 0.05, 0]} r={0.02} mat={ink} /><RBox at={[q * 0.1, 0.03, 0.02]} size={[0.12, 0.06, 0.13]} r={0.028} mat={clay("#FFFFFF")} /></group>) : null}
    </group>
  );
};
// a satellite with its clock in front; it looks down with the dish
const Sat: React.FC<{ at: V3; s?: number; roll?: number; yaw?: number; hand: number; mood?: "ok" | "oh" | "worry" | "strain"; n?: string }> = ({ at, s = 1, roll = 0, yaw = 0, hand, mood }) => s <= 0.01 ? null : (
  <group position={at} rotation={[0, yaw, roll]} scale={s}>
    <RBox at={[0, 0, 0]} size={[0.62, 0.66, 0.46]} r={0.05} mat={metal("#E2B24A", { rough: 0.38 })} /><RBox at={[0, 0.35, 0]} size={[0.5, 0.06, 0.36]} r={0.02} mat={clay("#F4F1EA")} />
    {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.3, 0, 0]} b={[q * 0.46, 0, 0]} r={0.025} mat={metal()} /><RBox at={[q * 0.93, 0, 0]} size={[0.94, 0.46, 0.035]} r={0.012} mat={gloss("#2E57B8")} />{[-0.3, 0, 0.3].map((x) => <RBox key={x} at={[q * 0.93 + x, 0, 0]} size={[0.014, 0.46, 0.042]} r={0.003} mat={clay("#BFD0F2")} shadow={false} />)}<RBox at={[q * 0.93, 0, 0]} size={[0.94, 0.014, 0.042]} r={0.003} mat={clay("#BFD0F2")} shadow={false} /></group>)}
    <Seg a={[0, -0.33, 0]} b={[0, -0.44, 0]} r={0.03} mat={metal()} /><mesh position={[0, -0.5, 0]} material={clay("#F4F1EA", { side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.06, 0.2, 0.14, 36, 1, true]} /></mesh>
    <ClockGuy at={[0, 0, 0.24]} s={0.98} c={SATC} hand={hand} mood={mood} legs={false} />
  </group>
);
const Einstein: React.FC<{ at: V3; yaw?: number; scale?: number; arms: React.ComponentProps<typeof Person>["pose"]; hands?: React.ComponentProps<typeof Person>["hands"]; children?: React.ReactNode }> = ({ at, yaw = 0, scale = 1, arms, hands, children }) => (
  <Person at={at} yaw={yaw} scale={scale} look={{ top: "#9AA1AE", legs: "#6B5A4A", hair: "#F4F1EC", style: "bald", logo: false, shoes: "#4A3B30" }} pose={arms} hands={hands} onHead={<group>
    {Array.from({ length: 17 }, (_, i) => { const a = lerp(-0.42, Math.PI + 0.42, i / 16), w = 0.215 + 0.03 * random(`eh${i}`); return <Ball key={i} at={[w * Math.cos(a), w * Math.sin(a) + 0.03, -0.035 - 0.03 * random(`ez${i}`)]} r={0.062 + 0.026 * random(`er${i}`)} mat={clay("#F7F4EF", { rough: 0.95 })} />; })}
    {Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * Math.PI * 2, e = 0.55 + 0.5 * random(`e2${i}`); return <Ball key={`b${i}`} at={[0.2 * Math.cos(a) * Math.cos(e) * 1.05, 0.2 * Math.sin(e) + 0.035, -0.05 + 0.17 * Math.sin(a) * Math.cos(e) * 0.75 - 0.06]} r={0.07} mat={clay("#F7F4EF", { rough: 0.95 })} />; })}
    {[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.042, -0.052, 0.192]} r={[0.05, 0.022, 0.024]} rot={[0, q * 0.25, -q * 0.32]} mat={clay("#E9E4DC", { rough: 0.95 })} /><Seg a={[q * 0.045, 0.075, 0.182]} b={[q * 0.115, 0.082, 0.158]} r={0.012} mat={clay("#E9E4DC", { rough: 0.95 })} /></group>)}
  </group>}>{children}</Person>
);
const Snail: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => (
  <group position={at} scale={[-s, s, s]}>
    <Seg a={[-0.13, 0.02, 0]} b={[0.1 + 0.01 * Math.sin(t * 3), 0.022, 0]} r={0.026} mat={clay("#BFD9EE")} /><Seg a={[0.1 + 0.01 * Math.sin(t * 3), 0.025, 0]} b={[0.145, 0.1, 0]} r={0.027} mat={clay("#BFD9EE")} />
    {[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[0.15, 0.11, q * 0.012]} b={[0.175, 0.17, q * 0.03]} r={0.006} mat={clay("#BFD9EE")} /><Ball at={[0.175, 0.176, q * 0.03]} r={0.014} mat={gloss("#17141C")} /></React.Fragment>)}
    <Ball at={[-0.02, 0.115, 0]} r={[0.095, 0.095, 0.055]} mat={gloss(MOVE)} /><Tube name="gp-spiral" pts={Array.from({ length: 22 }, (_, i) => { const a = i * 0.55, r = 0.008 + 0.0037 * i; return [-0.02 + r * Math.cos(a), 0.115 + r * Math.sin(a), 0.052 - 0.0008 * i] as V3; })} r={0.009} mat={clay("#1D5F94")} />
  </group>
);
// a hare that leans into a rope; it looks to +x
const Hare: React.FC<{ at: V3; t: number; s?: number; run?: number }> = ({ at, t, s = 1, run = 0 }) => { const f = clay("#F4A259", { rough: 0.9 }), w = clay("#FFF3E2", { rough: 0.9 }), k = Math.sin(t * 16) * run; return s <= 0.01 ? null : (
  <group position={at} scale={s} rotation={[0, 0, -0.16 * run]}>
    <Ball at={[-0.05, 0.27, 0]} r={[0.2, 0.17, 0.14]} mat={f} /><Ball at={[0.14, 0.42, 0]} r={[0.12, 0.115, 0.105]} mat={f} /><Ball at={[0.225, 0.39, 0]} r={[0.06, 0.05, 0.065]} mat={w} /><Ball at={[0.275, 0.405, 0]} r={0.018} mat={gloss("#8E2F3C")} />
    {[-1, 1].map((q) => <group key={q}><Seg a={[0.1, 0.5, q * 0.045]} b={[0.0 - 0.05 * run, 0.76, q * 0.075]} r={0.034} r2={0.022} mat={f} /><Seg a={[0.105, 0.53, q * 0.05 + 0.014 * q]} b={[0.02 - 0.05 * run, 0.72, q * 0.077 + 0.014 * q]} r={0.016} mat={clay("#F7B7B0")} /><Ball at={[0.215, 0.455, q * 0.07]} r={[0.02, 0.027, 0.014]} mat={gloss("#17141C")} />
      <Seg a={[-0.12, 0.2, q * 0.08]} b={[-0.17 + 0.09 * k * q, 0.04, q * 0.09]} r={0.045} r2={0.034} mat={f} /><Seg a={[0.08, 0.2, q * 0.07]} b={[0.12 - 0.09 * k * q, 0.04, q * 0.08]} r={0.035} r2={0.028} mat={f} /></group>)}
    <Ball at={[-0.25, 0.31, 0]} r={0.055} mat={w} />
  </group>
); };

// ================================================================ the phone as a doll's house: a deep frame with a map for a back wall
const mapMat = () => canvasMat("gp-map", 1024, 1800, (g) => {
  g.fillStyle = "#EFE7D6"; g.fillRect(0, 0, 1024, 1800);
  g.fillStyle = "#CFE6C2"; for (const [x, y, w, h] of [[60, 120, 260, 300], [640, 980, 330, 380], [90, 1300, 300, 260]]) { g.beginPath(); g.roundRect(x, y, w, h, 50); g.fill(); }
  g.strokeStyle = "#A9D3EE"; g.lineWidth = 70; g.lineCap = "round"; g.beginPath(); g.moveTo(-40, 760); g.bezierCurveTo(300, 560, 560, 980, 1100, 700); g.stroke();
  for (const [w, c] of [[46, "#D9CDB6"], [34, "#FFFFFF"]] as const) { g.strokeStyle = c; g.lineWidth = w; for (const [a, b, d, e] of [[380, -20, 430, 1820], [780, -20, 720, 1820], [-20, 480, 1044, 420], [-20, 1080, 1044, 1160], [-20, 1520, 1044, 1470]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); } g.beginPath(); g.arc(560, 1115, 190, 0, 7); g.stroke(); }
});
const PW = 1.16, PH = 2.02;
const Pin: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => s <= 0.01 ? null : <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="gp-pin" pts={[[0, 0], [0.035, 0.09], [0.115, 0.22], [0.125, 0.29], [0.09, 0.37], [0, 0.4]]} mat={gloss("#E0443E")} /><Ball at={[0, 0.28, 0.09]} r={[0.055, 0.055, 0.05]} mat={clay("#FFFFFF")} /></group>;
const Phone: React.FC<{ at?: V3; yaw?: number; s?: number; back?: React.ReactNode; children?: React.ReactNode }> = ({ at = [0, 0, 0], yaw = 0, s = 1, back, children }) => { const m = gloss("#2B2F45"), d = 0.56; return (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    {[-1, 1].map((q) => <RBox key={q} at={[q * (PW / 2 + 0.035), PH / 2, -d / 2 + 0.05]} size={[0.07, PH + 0.14, d]} r={0.03} mat={m} />)}<RBox at={[0, 0.0, -d / 2 + 0.05]} size={[PW + 0.14, 0.08, d]} r={0.03} mat={m} /><RBox at={[0, PH, -d / 2 + 0.05]} size={[PW + 0.14, 0.08, d]} r={0.03} mat={m} />
    <RBox at={[0, PH / 2, -d + 0.05]} size={[PW, PH, 0.03]} r={0.005} mat={clay("#2B2F45")} /><mesh position={[0, PH / 2, -d + 0.07]} scale={[PW, PH - 0.05, 1]} material={mapMat()} receiveShadow><planeGeometry args={[1, 1]} /></mesh>
    <RBox at={[0, PH - 0.075, -d + 0.1]} size={[0.3, 0.05, 0.03]} r={0.02} mat={m} />{children}{back ? <group position={[0, PH / 2, -d + 0.02]} rotation={[0, Math.PI, 0]}>{back}</group> : null}
  </group>
); };
// light on its way: a bright head with a tail, `k` 0..1 along the path
const vec3 = (q: THREE.Vector3): V3 => [q.x, q.y, q.z];
const Pulse: React.FC<{ path: V3[]; k: number; r?: number; tail?: number; c?: string }> = ({ path, k, r = 0.05, tail = 0.16, c = LIGHT }) => k <= 0 || k >= 1 ? null : <><Soft pts={[{ p: vec3(curveAt(path, k)), r: r * 3.2, a: 0.75 }]} color="#FFC21A" />{Array.from({ length: 7 }, (_, i) => <Ball key={i} at={curveAt(path, Math.max(0, k - (tail * i) / 7))} r={r * (1 - i * 0.12)} mat={glow(c, 1.1 - i * 0.1)} shadow={false} />)}</>;
const Signal: React.FC<{ a: V3; b: V3; t: number; on: number; n?: number; c?: string; r?: number; sp?: number }> = ({ a, b, t, on, n = 5, c = LIGHT, r = 0.018, sp = 0.55 }) => on <= 0.02 ? null : <>{Array.from({ length: n * 3 }, (_, i) => { const u = (i / (n * 3) + t * sp) % 1, v = Math.min(1, u + 0.035), p = (q: number): V3 => [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)]; return u > on ? null : <Seg key={i} a={p(u)} b={p(v)} r={r} mat={glow(c, 1)} shadow={false} />; })}</>;
const Stars: React.FC = () => <Swarm shadow={false} max={130} pts={Array.from({ length: 130 }, (_, i) => { const a = random(`ga${i}`) * Math.PI * 2, e = Math.asin(2 * random(`ge${i}`) - 1), R = 34; return { p: [R * Math.cos(e) * Math.cos(a), R * Math.sin(e), R * Math.cos(e) * Math.sin(a)] as V3, r: 0.05 + 0.08 * random(`gr${i}`) }; })} mat={glow("#FFFFFF", 1)} />;

// ================================================================ hook
const Ruler: React.FC<{ at: V3; L: number }> = ({ at, L }) => (
  <group position={at}><RBox at={[0, 0, 0]} size={[L + 0.16, 0.05, 0.34]} r={0.02} mat={clay("#F6D67A", { rough: 0.6 })} />
    {Array.from({ length: 31 }, (_, i) => <RBox key={i} at={[-L / 2 + (L * i) / 30, 0.028, -0.17 + (i % 10 === 0 ? 0.09 : i % 5 === 0 ? 0.06 : 0.045)]} size={[0.012, 0.006, i % 10 === 0 ? 0.17 : i % 5 === 0 ? 0.11 : 0.075]} r={0.001} mat={clay("#2E2933")} shadow={false} />)}
    {[0, 100, 200, 300].map((v, i) => <Words key={v} at={[-L / 2 + (L * i) / 3 + (i === 0 ? 0.07 : i === 3 ? -0.13 : 0), 0.03, 0.09]} rot={[-Math.PI / 2, 0, 0]} h={0.15}>{v === 300 ? "300 մ" : String(v)}</Words>)}</group>
);
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const L = 2.7, u = clamp01(((t + 0.62) % 1.9) / 1.05), x = -L / 2 + L * u, big = smooth((t - T.phone + 0.3) / 0.9), wag = Math.sin(t * 3);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.98, yaw: -0.14, pitch: 0.2 }, { at: 0, dur: 5.6, c: [0, 0.98, 0], h: 2.86, yaw: 0.1, pitch: 0.2 }, { at: T.phone - 0.3, dur: 1.2, c: [0, 1.14, -0.1], h: 2.3, yaw: -0.04, pitch: 0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.4} bg="#DCE6F2">
        <Phone at={[0, 0.04, -0.12]}>
          <Einstein at={[-0.06, 0.04, -0.12]} yaw={0.12} scale={0.98} arms={{ arms: [{ to: [-0.42, 1.2 + 0.03 * wag, 0.3], pole: [-1, -0.6, 0] }, { to: [0.34, 1.02, 0.36], pole: [1, -0.6, 0] }], head: { roll: 0.06 * wag, pitch: 0.08 - 0.1 * big }, face: { smile: 1, brow: 0.4, look: [0.2, -0.4 + 0.5 * big], blush: 0.6 } }} hands={[{ i: 0, dir: [-0.2, 1, 0.2], up: [0, 0, 1], pose: "open" }, { i: 1, dir: [0.3, 0.1, 1], up: [0, 1, 0], pose: "flat" }]} />
          <ClockGuy at={[0.36, 1.08, 0.36]} s={0.62} c={SATC} hand={t * 0.5} legs={false} /><Pin at={[0.38, 1.42 + 0.03 * Math.abs(wag), -0.34]} s={0.9} />
        </Phone>
        <Ruler at={[0, 0.03, 0.62]} L={L} />
        {u > 0 && u < 1 ? <><Ball at={[x, 0.2, 0.62]} r={0.075} mat={glow("#FFF6CF", 1.3)} shadow={false} /><Soft pts={[{ p: [x, 0.2, 0.6], r: 0.27, a: 0.8 }, ...Array.from({ length: 12 }, (_, i) => ({ p: [Math.max(-L / 2, x - 0.07 * (i + 1)), 0.2, 0.6] as V3, r: 0.13 - 0.008 * i, a: 0.55 * (1 - i / 12) }))]} color="#FFC21A" /></> : null}
      </Studio>
      <Tag x={t > T.mill - 0.5 ? 620 : 790} y={925} on={pop(t, T.m300 - 0.1) * (1 - ramp(t, T.phone - 0.35, 0.2))} size={46} bg="#FFE9A8">{t > T.mill - 0.5 ? "վայրկյանի միլիոնականը" : t > T.micro - 0.1 ? "1 միկրովայրկյան" : "մոտ 300 մ"}</Tag>
    </>
  );
};

// ================================================================ in Yerevan
const Ground: React.FC = () => (
  <group><Sky c={["#FFF4E4", "#D6EAF6", "#A8D2EE"]} /><Ararat at={[-3.5, 0.6, -46]} s={0.3} /><RBox at={[0, -0.1, 1.5]} size={[60, 0.2, 25]} r={0.02} mat={clay("#C9B08A", { rough: 0.95 })} /><group position={[0, 0, -9.5]} scale={0.42}><Street snow={0} lit={0.2} parked={false} /></group></group>
);
const HandPhone: React.FC<{ at: V3; rot?: V3 }> = ({ at, rot = [-0.5, 0, 0] }) => <group position={at} rotation={rot}><RBox at={[0, 0, 0]} size={[0.13, 0.24, 0.02]} r={0.01} mat={gloss("#2B2F45")} /><RBox at={[0, 0, -0.011]} size={[0.112, 0.21, 0.004]} r={0.002} mat={glow("#CFE8F3", 0.4)} shadow={false} /></group>;
const LOOKP = { arms: [{ to: [-0.06, 1.12, 0.32], pole: [-1, -0.7, 0] }, { to: [0.07, 1.12, 0.32], pole: [1, -0.7, 0] }] as [{ to: V3; pole: V3 }, { to: V3; pole: V3 }], head: { pitch: 0.28 } };
const Travel: React.FC<ShotP> = ({ t, T }) => {
  const A: V3 = [1.2, 2.42, -0.1], B: V3 = [-0.78, 1.32, 0.22], go = clamp01((t - T.sent + 0.1) / (T.came - T.sent - 0.05)), later = t > T.way - 0.2, tape = smooth((t - T.dist + 0.35) / 0.7), up = t > T.cmp - 0.2 && t < T.way;
  const cam = shotAt(t, [{ at: 0, c: [-0.55, 1.3, 0], h: 2.7, yaw: 0.2, pitch: 0.05 }, { at: T.travel.start, dur: 3.8, c: [-0.5, 1.3, 0], h: 2.4, yaw: -0.04 }, { at: T.cmp - 0.6, dur: 1.4, c: [0.2, 1.5, 0], h: 3.4, yaw: 0.05, pitch: 0.02 }]);
  const N = 26, P = (q: number): V3 => [lerp(A[0], B[0], q), lerp(A[1] - 0.25, B[1], q), lerp(A[2], B[2], q)];
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={4} floor={false} ambient={0.62} shade={0.85} light={3} keyDir={[4, 6.4, 4]}>
        <Ground />
        <Person at={[-0.8, 0, 0]} yaw={0.3} look={HERO} pose={{ ...LOOKP, head: { pitch: up ? -0.12 : 0.26, yaw: up ? 0.35 : 0 }, face: { smile: 0.6, look: up ? [0.6, 0.7] : [0, -0.5], brow: up ? 0.6 : 0.1 } }} hands={[{ i: 0, dir: [0.35, 0.3, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.35, 0.3, 1], up: [0, 1, 0], pose: "flat" }]}><HandPhone at={[0, 1.2, 0.4]} /></Person>
        <Pin at={[-0.8, 2.12 + 0.03 * Math.sin(t * 3), 0]} s={0.75 * pop(t, T.place - 0.1) + 0.0001} />
        <Sat at={A} s={0.52 * pop(t, T.cmp - 0.4)} roll={-0.42} hand={t * 0.4} />
        {later ? null : <Pulse path={[P(0), P(0.5), P(1)]} k={go} r={0.12} tail={0.2} c="#FFB300" />}{later && tape < 0.98 ? <Signal a={P(0)} b={P(1)} t={t} on={1} r={0.036} c="#FFB300" /> : null}
        {tape > 0.01 ? Array.from({ length: N }, (_, i) => { const u = i / N; return u > tape ? null : <Seg key={i} a={P(u)} b={P(u + 1 / N)} r={0.045} mat={clay(i % 2 ? "#F6D67A" : "#2E2933", { rough: 0.6 })} />; }) : null}
      </Studio>
      <Tag p={A} view={cam} dy={-135} dx={-60} on={pop(t, T.sent - 0.35) * (1 - ramp(t, T.way - 0.2, 0.2))} size={46} bg="#FFE9A8">ուղարկվեց</Tag><Tag p={B} view={cam} dy={95} dx={235} on={pop(t, T.came - 0.05) * (1 - ramp(t, T.way - 0.2, 0.2))} size={46} bg="#FFE9A8">հասավ</Tag>
      <Tag x={540} y={236} on={pop(t, T.way - 0.05)} size={50} bg={tape > 0.4 ? "#FFD43B" : "#FFFFFF"}>{tape > 0.4 ? "→ հեռավորությունը" : "ճանապարհի ժամանակը"}</Tag>
      <Tag x={540} y={236} on={pop(t, T.travel.start + 0.5) * (1 - ramp(t, T.cmp - 0.3, 0.2))} size={50}>Երևան</Tag>
    </>
  );
};

// ================================================================ two clocks
const spinOf = (lon: number) => ((-90 - lon) * Math.PI) / 180;
const Space: React.FC<{ view: React.ComponentProps<typeof Studio>["view"]; children: React.ReactNode }> = ({ view, children }) => <Studio view={view} at={[0, 0, 0]} area={2.8} floor={false} bg={SPACE} light={2.4} ambient={0.75} keyDir={[-4, 4, 5]}><Stars />{children}</Studio>;
const turns = (t: number, keys: [number, number][]) => keys.reduce((s, [a, r], i) => s + r * Math.max(0, Math.min(t, keys[i + 1]?.[0] ?? 1e9) - a), 0); // the hand of a clock whose pace changes
const Orbit: React.FC<ShotP> = ({ t, T }) => {
  const G: V3 = [-0.42, -0.42, 0], R = 0.86, a = 0.78 - 0.035 * (t - T.orbit.start), OR = 1.62, S: V3 = [G[0] + OR * Math.cos(a), G[1] + OR * Math.sin(a), 0.15], mv = smooth((t - T.motion + 0.1) / 0.5) * (1 - smooth((t - T.grav + 0.2) / 0.4)) + smooth((t - T.two + 0.1) / 0.4), gr = smooth((t - T.grav - 0.1) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.05, 0], h: 3.5, yaw: -0.14, pitch: 0.05 }, { at: T.orbit.start, dur: 4, c: [0, 0.05, 0], h: 3.25, yaw: 0.05 }, { at: T.motion - 0.2, dur: 1.3, c: [0.18, 0.2, 0], h: 2.75, yaw: 0.08 }, { at: T.grav, dur: 2, c: [0.05, 0.1, 0], h: 3.05, yaw: -0.05 }]);
  const hS = turns(t, [[T.orbit.start - 1, 0.42], [T.motion, 0.13], [T.grav, 0.75], [T.two, 0.5]]), hE = 0.3 * (t - T.orbit.start), q = 2.05, E: V3 = [G[0] + (R + 0.01) * Math.cos(q), G[1] + (R + 0.01) * Math.sin(q), 0.1];
  return (
    <>
      <Space view={cam}>
        <Globe at={G} r={R} lean={TILT} spin={spinOf(38) + 0.03 * (t - T.orbit.start)} />
        <Tube name="gp-orb" pts={Array.from({ length: 97 }, (_, i) => { const b = (i / 96) * Math.PI * 2; return [G[0] + OR * Math.cos(b), G[1] + OR * Math.sin(b), 0.15 * Math.sin(b)] as V3; })} r={0.007} mat={glow("#8FA0D8", 0.5)} shadow={false} />
        <ClockGuy at={E} s={0.72} roll={q - Math.PI / 2} c={EARTHC} hand={hE} /><Sat at={S} s={0.52} roll={a - Math.PI / 2} hand={hS} mood={mv > 0.5 ? "strain" : gr > 0.5 ? "oh" : "ok"} />
        {mv > 0.05 ? [-0.26, -0.09, 0.09, 0.26].map((o, i) => { const f = (t * 1.8 + i * 0.27) % 1, b = a + 0.42 + 0.3 * f, rr = OR + o; return <Seg key={i} a={[G[0] + rr * Math.cos(b), G[1] + rr * Math.sin(b), 0.1]} b={[G[0] + rr * Math.cos(b + 0.13), G[1] + rr * Math.sin(b + 0.13), 0.1]} r={0.014 * mv} mat={glow(MOVE, 1)} shadow={false} />; }) : null}
        {gr > 0.05 ? <>{[-0.36, 0.36].map((o) => <Arrow3 key={o} a={[E[0] + 0.33 * Math.cos(q) + o * Math.sin(q), E[1] + 0.33 * Math.sin(q) - o * Math.cos(q), 0.42]} d={[-0.5 * Math.cos(q), -0.5 * Math.sin(q), 0]} color={GRAV} k={gr} r={0.034} />)}{[-0.62, 0.62].map((o) => <Arrow3 key={o} a={[S[0] - 0.02 * Math.cos(a) + o * Math.sin(a) * 1.15, S[1] - 0.02 * Math.sin(a) - o * Math.cos(a) * 1.15, 0.2]} d={[-0.26 * Math.cos(a), -0.26 * Math.sin(a), 0]} color={GRAV} k={gr} r={0.03} />)}</> : null}
      </Space>
      <Tag p={E} view={cam} dx={-40} dy={-265} on={pop(t, T.pace - 0.6) * (1 - ramp(t, T.motion - 0.1, 0.25))} size={42} bg="#C8EBE2">Երկրի ժամացույցը</Tag><Tag p={S} view={cam} dy={-170} dx={-20} on={pop(t, T.orbit.start + 0.3) * (1 - ramp(t, T.motion - 0.1, 0.25))} size={42} bg="#DDD3FA">արբանյակինը</Tag>
      <Tag x={540} y={236} on={pop(t, T.motion) * (1 - ramp(t, T.grav - 0.1, 0.2))} size={54} bg="#BFE0F7">շարժումը դանդաղեցնում է</Tag><Tag x={540} y={236} on={pop(t, T.grav + 0.4) * (1 - ramp(t, T.two - 0.2, 0.2))} size={46} bg="#FFD9A8">{t > T.fast - 0.3 ? "արագացնում է" : "ձգողության տարբերությունը"}</Tag>
      <Tag x={330} y={236} on={pop(t, T.two)} size={54} bg="#BFE0F7">← դանդաղ</Tag><Tag x={750} y={236} on={pop(t, T.opp - 0.2)} size={54} bg="#FFD9A8">արագ →</Tag>
      <Tag x={880} y={1075} on={1} size={30} bg="#FFF7EE">սխեմա</Tag>
    </>
  );
};

// ================================================================ the big hand: 4 degrees a microsecond
const DEG = 4, ang = (v: number) => (v * DEG * Math.PI) / 180, DR = 0.82, DC: V3 = [0, 1.3, 0];
const on = (v: number, r: number, z = 0.12): V3 => [DC[0] + r * Math.sin(ang(v)), DC[1] + r * Math.cos(ang(v)), z];
const Sector: React.FC<{ a: number; b: number; c: string; z: number }> = ({ a, b, c, z }) => Math.abs(b - a) < 0.05 ? null : <mesh position={[DC[0], DC[1], z]} material={clay(c, { emissive: c, glow: 0.25, side: THREE.DoubleSide })}><ringGeometry args={[0.4, 0.51, 60, 1, Math.PI / 2 - ang(Math.max(a, b)), ang(Math.abs(b - a))]} /></mesh>;
const DialShot: React.FC<ShotP> = ({ t, T }) => {
  const again = t > T.show.end + 0.25, a7 = again ? T.show.end + 0.7 : T.n7 - 0.1, a45 = again ? T.show.end + 1.9 : T.n45 - 0.1, back = smooth((t - a7) / 0.8), fwd = smooth((t - a45) / 1.7), v = -7 * back + 45 * fwd;
  const ink = gloss("#2B2530"), tip = on(v, 0.52, 0.16), sn: V3 = [-1.12, 0.05, 0.32], ha: V3 = [0.98 + 0.16 * fwd, 0.05, 0.4], pullS = back > 0 && fwd < 0.05, pullH = t > a45 - 0.6;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.6, yaw: -0.2, pitch: 0.06 }, { at: T.show.start, dur: 6, c: [0, 1.02, 0], h: 2.45, yaw: 0.08 }, { at: T.look - 0.2, dur: 1.4, c: [0, 1.06, 0], h: 2.42, yaw: 0.02 }, { at: T.show.end, dur: 1.4, c: [0, 1.04, 0], h: 2.4, yaw: -0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.3} bg="#E3E0F5">
        <mesh position={[0, 0.2, -0.05]} material={clay("#4A3F75")} castShadow><cylinderGeometry args={[0.09, 0.34, 0.42, 40]} /></mesh>
        <mesh position={DC} rotation={[Math.PI / 2, 0, 0]} material={gloss(SATC)} castShadow><cylinderGeometry args={[DR + 0.08, DR + 0.08, 0.18, 80]} /></mesh><mesh position={[DC[0], DC[1], 0.015]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFDF6", { rough: 0.5 })} receiveShadow><cylinderGeometry args={[DR, DR, 0.18, 80]} /></mesh>
        {Array.from({ length: 61 }, (_, i) => { const m = i - 10, big = m % 10 === 0; return <Seg key={i} a={on(m, big ? 0.69 : 0.73, 0.108)} b={on(m, 0.77, 0.108)} r={big ? 0.011 : 0.0055} mat={ink} shadow={false} />; })}
        {[-10, 0, 10, 20, 30, 40, 50].map((m) => { const p = on(m, 0.605, 0.109); return <Words key={m} at={p} h={0.13} color={m === 0 ? "#2E2933" : "#6E6676"}>{m > 0 ? `+${m}` : m < 0 ? `−${-m}` : "0"}</Words>; })}
        <Sector a={0} b={-7 * back} c={MOVE} z={0.1075} /><Sector a={-7} b={-7 + 45 * fwd} c={GRAV} z={0.1072} />
        <EyesMouth r={0.34} z={0.115} mood={pullS ? "worry" : pullH && fwd < 0.98 ? "oh" : "ok"} />
        <Seg a={on(v + 45, 0.09, 0.15)} b={tip} r={0.03} mat={clay("#D7263D")} /><Ball at={[DC[0], DC[1], 0.15]} r={0.055} mat={clay("#D7263D")} /><Ball at={tip} r={0.045} mat={clay("#D7263D")} />
        <Snail at={sn} t={t} s={1.75} />{back > 0.02 && fwd < 0.03 ? <Seg a={[sn[0] - 0.16, sn[1] + 0.12, sn[2]]} b={tip} r={0.009} mat={clay("#8A5F3F")} /> : null}
        <Hare at={ha} t={t} s={0.86} run={pullH && fwd < 0.98 ? 1 : 0.15} />{pullH && fwd > 0.02 ? <Seg a={[ha[0] - 0.02, ha[1] + 0.3, ha[2]]} b={tip} r={0.009} mat={clay("#8A5F3F")} /> : null}
      </Studio>
      <Tag p={sn} view={cam} dy={-150} dx={20} on={again ? pop(t, a7) : pop(t, T.n7 - 0.1)} size={58} bg="#BFE0F7">− 7</Tag><Tag p={[1.05, 0.05, 0.4]} view={cam} dy={-265} dx={-10} on={again ? pop(t, a45) : pop(t, T.n45 - 0.1)} size={58} bg="#FFD9A8">+ 45</Tag>
      <Tag x={540} y={236} on={pop(t, T.show.start + 0.3) * (1 - ramp(t, T.n38 - 0.3, 0.2))} size={46}>{t > T.unc - 0.1 ? "չուղղված ժամացույցը" : "օրական, միկրովայրկյան"}</Tag><Tag x={540} y={236} on={pop(t, T.n38 - 0.1)} size={54} bg="#FFD43B">օրական մոտ + 38 միկրովայրկյան</Tag>
    </>
  );
};

// the same way of the signal as before: here the microseconds count
const Way: React.FC<ShotP> = ({ t, T }) => {
  const A: V3 = [1.2, 2.42, -0.1], B: V3 = [-0.78, 1.32, 0.22], no = pop(t, T.ign - 0.1), cam = shotAt(t, [{ at: 0, c: [0.2, 1.5, 0], h: 3.5, yaw: -0.1, pitch: 0.03 }, { at: T.that, dur: 5, c: [0.2, 1.52, 0], h: 3.2, yaw: 0.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={4} floor={false} ambient={0.62} shade={0.85} light={3} keyDir={[4, 6.4, 4]}>
        <Ground /><Person at={[-0.8, 0, 0]} yaw={0.3} look={HERO} pose={{ ...LOOKP, face: { smile: 0.4, look: [0, -0.4], brow: 0.4 } }} hands={[{ i: 0, dir: [0.35, 0.3, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.35, 0.3, 1], up: [0, 1, 0], pose: "flat" }]}><HandPhone at={[0, 1.2, 0.4]} /></Person>
        <Sat at={A} s={0.56} roll={-0.42} hand={turns(t, [[T.that - 2, 0.5]])} mood={no > 0.5 ? "worry" : "ok"} /><Signal a={[A[0] - 0.1, A[1] - 0.25, A[2]]} b={B} t={t} on={1} r={0.036} c="#FFB300" />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.sig - 0.1)} size={46} bg="#FFE9A8">1 միկրովայրկյանում լույսը՝ 300 մ</Tag><Tag p={A} view={cam} dy={-150} dx={-70} on={pop(t, T.that + 0.2)} size={50} bg="#FFD43B">+ 38</Tag><Tag x={540} y={1050} on={no} size={46}>անտեսել չի լինի</Tag>
    </>
  );
};

// ================================================================ four satellites, two answers; then where a common error goes
const SATS: V3[] = [[-1.2, 2.72, -0.5], [-0.42, 3.05, -0.8], [0.42, 3.05, -0.8], [1.2, 2.72, -0.5]];
const Four: React.FC<{ t: number; n: (i: number) => number; beam: number; off: number; err?: number; flow?: number; seq?: number; mood?: "ok" | "oh" | "worry" | "strain"; lock?: number; both?: number }> = ({ t, n, beam, off, err = 0, flow = 0, seq = -1, mood = "worry", lock = 0, both = 0 }) => (
  <group>
    <Phone at={[0, 0.04, 0]}>
      <Pin at={[-0.2, 1.14 + 0.02 * Math.sin(t * 3) * (1 - lock), -0.3]} s={1.15 + 0.12 * lock * Math.max(0, Math.sin(t * 5))} />
      {both > 0.02 ? <>{([[0.34, 0, 0], [0, 0.34, 0], [-0.2, -0.17, 0.2]] as V3[]).map((d, i) => <Arrow3 key={i} a={[-0.2, 1.14, -0.26]} d={d} color="#2E2933" k={both} r={0.012} />)}</> : null}
      <ClockGuy at={[0.2, 0.05, -0.1]} s={1.28} c={PHONEC} hand={off} mood={mood} plaster />
      {flow > 0.02 ? <mesh position={[0.2, 0.05 + 0.44 * 1.28, 0.03]} material={clay(SATC, { opacity: 0.5, emissive: SATC, glow: 0.4 })}><circleGeometry args={[0.31 * flow, 48]} /></mesh> : null}
    </Phone>
    {SATS.map((p, i) => <group key={i}><Sat at={p} s={0.36 * n(i)} roll={-0.42 * p[0]} hand={t * 0.4 + err * 0.12} mood={err > 0.3 ? "worry" : "ok"} /><Signal a={[p[0] * 0.93, p[1] - 0.22, p[2] + 0.1]} b={[p[0] * 0.22, 1.75, 0]} t={t + i * 0.13} on={beam * n(i)} n={3} r={seq === i ? 0.026 : 0.014} c={err > 0.3 ? SATC : LIGHT} /></group>)}
  </group>
);
const Receiver: React.FC<ShotP> = ({ t, T }) => {
  const wob = 0.12 * Math.sin(t * 2.6) + 0.04 * Math.sin(t * 7), pause = t > T.rec.end - 0.2, seq = pause ? Math.floor((t - T.rec.end + 0.2) / 0.95) % 4 : -1, fix = smooth((t - T.dev + 0.4) / 0.8);
  const cam = shotAt(t, [{ at: 0, c: [0.08, 0.9, 0], h: 2.1, yaw: 0.16, pitch: 0.05 }, { at: T.rec.start, dur: 2.2, c: [0.1, 0.86, 0], h: 1.85, yaw: 0.06 }, { at: T.n4 - 0.9, dur: 1.3, c: [0, 1.5, 0], h: 3.3, yaw: -0.05, pitch: 0.02 }, { at: T.only, dur: 6, c: [0, 1.5, 0], h: 3.2, yaw: 0.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={3} bg="#CFE0F2"><Four t={t} n={(i) => pop(t, T.n4 - 0.5 + 0.18 * i)} beam={smooth((t - T.n4 - 0.3) / 0.8)} off={0.08 + wob * (1 - fix) + 0.1 * fix} seq={seq} mood={fix > 0.5 ? "ok" : "worry"} both={smooth((t - T.spot + 0.2) / 0.6)} /></Studio>
      <Tag x={540} y={236} on={pop(t, T.rec.start + 0.2) * (1 - ramp(t, T.n4 - 0.6, 0.2))} size={50} bg="#F9C6DA">հեռախոսի ժամացույցը</Tag><Tag x={540} y={236} on={pop(t, T.n4 - 0.1)} size={56} bg="#FFE9A8">4 արբանյակ</Tag>
      <Tag x={245} y={800} on={pop(t, T.spot - 0.1)} size={52} bg="#FBD5D2">տեղդ</Tag><Tag x={842} y={935} on={pop(t, T.dev - 0.2)} size={42} bg="#F9C6DA">ժամացույցի<br />շեղումը</Tag>
    </>
  );
};
const DoubtShot: React.FC<ShotP> = ({ t, T }) => {
  const q = t < T.common - 0.5, no = smooth((t - T.no + 0.1) / 0.3), flow = smooth((t - T.pass + 0.2) / 0.9), err = smooth((t - T.common + 0.2) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 2.7, yaw: -0.12, pitch: 0.04 }, { at: T.doubt.start, dur: 3.4, c: [0, 1.2, 0], h: 2.5, yaw: 0.06 }, { at: T.common - 0.5, dur: 1.2, c: [0, 1.5, 0], h: 3.3, yaw: 0.05, pitch: 0.02 }, { at: T.only2 - 0.6, dur: 1.6, c: [0, 1.42, 0], h: 3.05, yaw: -0.05 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={3} bg="#CFE0F2">
        <Four t={t} n={(i) => (q ? 0 : pop(t, T.common - 0.5 + 0.1 * i))} beam={q ? 0 : 1} off={0.18 + 0.32 * flow} err={err} flow={flow} mood={flow > 0.4 ? "strain" : "ok"} lock={flow} />
      </Studio>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - ramp(t, T.common - 0.6, 0.2) }}><Tag x={540} y={236} on={pop(t, T.doubt.start + 0.25)} size={56}>38 = տեղիդ սխա՞լը</Tag>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d={`M 270 ${196} L ${270 + 540 * no} ${196 + 80 * no}`} stroke="#D7263D" strokeWidth={no > 0.02 ? 16 : 0} strokeLinecap="round" /></svg></div>
      <Tag x={540} y={236} on={pop(t, T.common - 0.2)} size={46} bg="#DDD3FA">{t > T.pass - 0.1 ? "→ հեռախոսի ժամացույցը" : "արբանյակների ընդհանուր սխալը"}</Tag><Tag x={245} y={860} on={pop(t, T.only2 - 0.9)} size={46} bg="#FBD5D2">տեղդ՝ նույնը</Tag><Tag x={880} y={1075} on={t > T.common - 0.3 ? 1 : 0} size={30} bg="#FFF7EE">պարզեցված դեպք</Tag>
    </>
  );
};
const Fix: React.FC<ShotP> = ({ t, T }) => {
  const turn = smooth((t - T.prec - 0.5) / 2.4), done = pop(t, T.corr + 0.1), cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.6, yaw: 0.2, pitch: 0.05 }, { at: T.prec, dur: 4, c: [0.26, 1.0, 0], h: 2.8, yaw: -0.06 }]), hE = 0.3 * (t - T.prec), hS = hE + 0.33 * (1 - turn), w = turn > 0.02 && turn < 0.98 ? Math.sin(t * 7) * 0.05 : 0;
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.4} floor={false} bg={SPACE} ambient={0.85} keyDir={[-3, 5, 6]}><Stars />
        {[[-0.62, 0.02, 0.34], [-0.95, -0.02, 0.28], [-0.3, -0.03, 0.3], [-0.78, -0.12, 0.3]].map(([x, y, r], i) => <Ball key={i} at={[x, y - 0.1, 0]} r={[r, r * 0.6, r * 0.7]} mat={clay("#FFFFFF", { rough: 0.95 })} />)}
        <Einstein at={[-0.62, 0.02, 0.1]} yaw={0.75} arms={{ arms: [{ to: [-0.12, 1.02, 0.36], pole: [-1, -0.6, 0] }, { to: [0.16, 1.24 + w, 0.42], pole: [1, -0.6, 0] }], face: { smile: 0.8, look: [0.5, 0.2], brow: 0.3 } }} hands={[{ i: 0, dir: [0.4, 0.2, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [0.1, 0.35, 1], up: [-1, 0, 0], pose: "fist" }]} />
        <group position={[-0.16, 1.3 + w, 0.44]} rotation={[0, 0, -0.35 + w * 5]}><Seg a={[-0.02, 0, 0]} b={[0.36, 0, 0]} r={0.026} mat={metal()} /><mesh position={[0.42, 0, 0]} material={metal()} castShadow><torusGeometry args={[0.055, 0.022, 12, 28]} /></mesh></group>
        <Sat at={[0.58, 1.2 + 0.02 * Math.sin(t * 1.4), 0]} s={0.92} roll={0.05} yaw={-0.15} hand={hS} mood={turn > 0.9 ? "ok" : "oh"} /><ClockGuy at={[0.35, 0.02, 0.5]} s={0.85} c={EARTHC} hand={hE} /><Tick at={[1.12, 1.72, 0.5]} s={done + 0.0001} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.prec + 0.4)} size={48} bg="#FFD43B">հարաբերականության ուղղում</Tag>
    </>
  );
};

// ================================================================ real orbits, and what stands behind the dot
const Real: React.FC<ShotP> = ({ t, T }) => {
  const G: V3 = [-0.2, 0.42, 0], ax = 1.42, bx = 0.98, u = 0.55 * (t - T.real.start) + 0.6, th = u - 0.28 * Math.sin(u), S: V3 = [G[0] + 0.3 + ax * Math.cos(th), G[1] + bx * Math.sin(th), 0.35 * Math.sin(th + 0.6)], k = clamp01((t - T.period + 0.4) / 4.2), fr = smooth((t - T.rate + 0.3) / 0.5), fw = smooth((t - T.changes + 0.3) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0.02, 0.05, 0], h: 3.7, yaw: -0.12, pitch: 0.12 }, { at: T.real.start, dur: 8, c: [0.05, -0.02, 0], h: 3.25, yaw: 0.06, pitch: 0.12 }]), X = (q: number) => lerp(-1.45, 1.45, q), Y = (q: number, w: number) => -1.22 + 0.42 * q + w * 0.13 * Math.sin(q * Math.PI * 6);
  return (
    <>
      <Space view={cam}>
        <Globe at={G} r={0.5} lean={TILT} spin={spinOf(50) + 0.06 * (t - T.real.start)} />
        <Tube name="gp-ell" pts={Array.from({ length: 97 }, (_, i) => { const b = (i / 96) * Math.PI * 2; return [G[0] + 0.3 + ax * Math.cos(b), G[1] + bx * Math.sin(b), 0.35 * Math.sin(b + 0.6)] as V3; })} r={0.008} mat={glow("#8FA0D8", 0.5)} shadow={false} /><Sat at={S} s={0.36} roll={Math.atan2(S[1] - G[1], S[0] - G[0]) - Math.PI / 2} hand={0.4 * t + 0.1 * Math.sin(t * 3)} />
        <RBox at={[0, -1.05, -0.12]} size={[3.2, 0.95, 0.05]} r={0.03} mat={clay("#2B3368")} />
        <Seg a={[X(0), Y(0, 0), 0]} b={[X(Math.max(0.01, k)), Y(Math.max(0.01, k), 0), 0]} r={0.016 + 0.012 * fr} mat={glow(GRAV, 0.5 + 0.5 * fr)} shadow={false} /><Tube name="gp-wave" pts={Array.from({ length: 91 }, (_, i) => [X(i / 90), Y(i / 90, 1), 0.04] as V3)} r={0.016 + 0.01 * fw} to={Math.max(0.01, k)} mat={glow(LIGHT, 0.6 + 0.5 * fw)} shadow={false} /><Ball at={[X(k), Y(k, 1), 0.05]} r={0.05} mat={glow("#FFFFFF", 0.8)} shadow={false} />
      </Space>
      <Tag x={540} y={236} on={pop(t, T.real.start + 0.3) * (1 - ramp(t, T.rate - 0.4, 0.2))} size={48}>ուղեծիրը շրջան չէ</Tag><Tag x={330} y={236} on={pop(t, T.rate - 0.2)} size={42} bg="#FFD9A8">ընդհանուր տեմպը</Tag><Tag x={770} y={236} on={pop(t, T.changes - 0.4)} size={42} bg="#FFE9A8">պարբերականը</Tag>
      <Tag x={880} y={1075} on={1} size={30} bg="#FFF7EE">սխեմա</Tag>
    </>
  );
};
const Gear: React.FC<{ at: V3; r: number; n: number; a: number; c: string }> = ({ at, r, n, a, c }) => (
  <group position={at} rotation={[0, 0, a]}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal(c)} castShadow><cylinderGeometry args={[r, r, 0.07, 48]} /></mesh>{Array.from({ length: n }, (_, i) => { const b = (i / n) * Math.PI * 2; return <RBox key={i} at={[(r + 0.02) * Math.cos(b), (r + 0.02) * Math.sin(b), 0]} rot={[0, 0, b]} size={[0.07, (Math.PI * r) / n, 0.07]} r={0.008} mat={metal(c)} />; })}<Ball at={[0, 0, 0.04]} r={0.045} mat={metal("#8C93AB")} />{[0, 1, 2, 3, 4].map((i) => { const b = (i / 5) * Math.PI * 2; return <Ball key={i} at={[r * 0.58 * Math.cos(b), r * 0.58 * Math.sin(b), 0.036]} r={[r * 0.15, r * 0.15, 0.008]} mat={clay("#3B3642")} shadow={false} />; })}</group>
);
const Behind: React.FC<ShotP> = ({ t, T }) => {
  const y = smooth((t - T.dot - 0.75) / 1.1), a = t * 1.4, yaw = Math.PI * y, crank = -t * 4;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.1, 0], h: 2.6, yaw: -0.12, pitch: 0.05 }, { at: T.dot, dur: 3, c: [0.02, 1.1, 0], h: 2.45, yaw: 0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} bg="#DCE6F2">
        <group position={[0, 0, -0.25]} rotation={[0, yaw, 0]}><Phone at={[0, 0.04, 0.23]} back={<group>
          <Gear at={[-0.28, 0.48, 0.05]} r={0.26} n={14} a={a} c="#D2A64C" /><Gear at={[0.2, 0.25, 0.06]} r={0.22} n={12} a={-a * 14 / 12 + 0.12} c="#C9765A" /><Gear at={[-0.2, -0.14, 0.05]} r={0.3} n={16} a={a * 14 / 16} c="#8FA0D8" /><Gear at={[0.26, -0.42, 0.06]} r={0.2} n={11} a={-a * 14 / 11} c="#D2A64C" />
          <ClockGuy at={[-0.28, -0.62, 0.12]} s={0.62} c={SATC} hand={t * 0.4} legs={false} /><ClockGuy at={[0.3, 0.72, 0.12]} s={0.55} c={EARTHC} hand={t * 0.4} legs={false} /></group>}><Pin at={[-0.1, 1.1, -0.3]} s={1.3} /></Phone></group>
        {y > 0.6 ? <Einstein at={[0.92, 0, 0.35]} yaw={-0.9} scale={0.86 * smooth((y - 0.6) / 0.4) + 0.001} arms={{ arms: [{ to: [-0.14 + 0.07 * Math.cos(crank), 1.08 + 0.07 * Math.sin(crank), 0.36], pole: [-1, -0.6, 0] }, { to: [0.18, 0.92, 0.26], pole: [1, -0.6, 0] }], face: { smile: 0.9, look: [-0.3, 0] } }} hands={[{ i: 0, dir: [0.2, 0.2, 1], up: [0, 1, 0], pose: "fist" }, null]} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.dot) * (y < 0.4 ? 1 : 0)} size={54}>կետը քարտեզին</Tag><Tag x={540} y={236} on={y > 0.6 ? pop(t, T.whole - 0.35) : 0} size={54} bg="#FFD43B">իսկ հետևում՝ հաշվարկը</Tag>
    </>
  );
};
const Close: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.62, 0], h: 3.7, yaw: 0.14, pitch: 0.04 }, { at: T.close.start, dur: 4, c: [0, 1.5, 0], h: 3.0, yaw: -0.05 }]), P: V3 = [-0.02, 1.3, 0.4];
  return (
    <Studio view={cam} at={[0, 1, 0]} area={4} floor={false} ambient={0.62} shade={0.85} light={3} keyDir={[4, 6.4, 4]}>
      <Ground /><Person at={[0, 0, 0]} yaw={0.12} look={HERO} pose={{ ...LOOKP, face: { smile: 1, look: [0, -0.4], blush: 0.6 } }} hands={[{ i: 0, dir: [0.35, 0.3, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.35, 0.3, 1], up: [0, 1, 0], pose: "flat" }]}><HandPhone at={[0, 1.2, 0.4]} /></Person>
      <Pin at={[0, 2.02 + 0.03 * Math.sin(t * 3), 0]} s={0.75} />
      {[-1, 1].map((q) => <group key={q}><Sat at={[q * 1.12, 2.2 + 0.03 * Math.sin(t * 1.5 + q), -0.3]} s={0.4} roll={-q * 0.5} hand={t * 0.4} /><Signal a={[q * 0.95, 2.02, -0.2]} b={P} t={t} on={1} n={3} r={0.015} /></group>)}
    </Studio>
  );
};

const HOOK = "Էյնշտեյնը|հեռախոսիդ մեջ", CLOSE = "Նույնիսկ ժամանակի|տեմպն են հաշվում";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.travel.start - 0.05, Travel], [T.orbit.start - 0.05, Orbit], [T.show.start - 0.05, DialShot], [T.that - 0.12, Way], [T.show.end + 0.15, DialShot], [T.rec.start - 0.05, Receiver], [T.doubt.start - 0.05, DoubtShot], [T.prec - 0.2, Fix], [T.real.start - 0.05, Real], [T.dot - 0.25, Behind], [T.close.start - 0.08, Close], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1], back = shot === plan.length - 1;
  return (
    <>
      <Sh t={back ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.travel.start ? <Title text={HOOK} on={1 - ramp(t, T.travel.start - 0.35, 0.3)} size={84} /> : null}
      {t > T.close.start && !back ? <Title text={CLOSE} on={ramp(t, T.even - 0.3, 0.4) * (1 - ramp(t, end, 0.25))} size={76} /> : null}
      {back ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={84} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.m300, name: "swish" }, { t: T.phone, name: "pop" }, { t: T.sent, name: "pluck1" }, { t: T.came, name: "pluck2" }, { t: T.dist, name: "ding" }, { t: T.motion, name: "whoosh" }, { t: T.n7, name: "tick" }, { t: T.n45, name: "whoosh" }, { t: T.n38, name: "ding" },
    { t: T.n4, name: "pop" }, { t: T.no, name: "thud" }, { t: T.corr + 0.1, name: "chime" }, { t: T.dot + 0.9, name: "whoosh" }, { t: T.even, name: "tick" },
  ];
};
export const GPS_EINSTEIN: StudioDef = { id: "GpsEinstein3D", short: "gps_einstein", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "travel_time", "orbit", "clock_showcase", "receiver", "doubt", "corrections", "closing"] };
