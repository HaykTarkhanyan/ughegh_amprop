// microwave: why chocolate melts in spots, and why the plate turns (03_shorts/microwave: script, facts in PLAN.md). 3D studio (DECISIONS #77, #81).
//   hook       an oven cut open, a bar of chocolate that lies still melts in spots; the invisible wave leaves footprints
//   field      a wave and its echo from the metal wall add up: places where the field swings hard, places where it does not
//   spacing    two neighbouring hot spots are half a wave apart, about 6 cm; the whole wave about 12
//   water      water molecules try to turn with the field, bump into their neighbours, and that is heat; ions of salt join in
//   frequency  about 2.45 GHz: no special resonance of water, but a depth that is useful in food
//   doubt      the model says about 6, a demonstration measured 7.1 cm: shape of the oven, food and the spreading of heat blur the picture
//   turntable  tolma on a turning plate: one marked piece goes through strong and weak field; closer to even, but not even
//   closing    so that the same piece does not stay in the hot spot
// Colours: yellow = the microwaves, red = strong field and heat, blue = weak field.
// Computed: the standing wave (the sum of the two running waves, five half waves between the walls), the melting (its square), all centimetres (6.12 cm = 0.52 units), every
// tolma's heat (summed up along its way through one fixed uneven field). `մոդելավորում` stays on screen where it is a model.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, H, INKY, RBox, Seg, Studio, Swarm, Tag, W, clay, gloss, metal, screenOf, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft, vapour } from "./parts/air";
import { Beam } from "./parts/eyes";
import { Stamp } from "./parts/labels";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Person } from "./parts/person";
import RAW from "../data/microwave.json";

const WAVE = "#FFC21A", HOT = "#E8432E", COLD = "#4FA6D8";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const glow = (c: string, g = 0.9) => clay(c, { emissive: c, glow: g });
const q10 = (x: number) => Math.round(clamp01(x) * 10) / 10;

const times = (S: Timeline) => ({
  still: S.at("hook", "շարժվում"), some: S.at("hook", "որոշ"), inv: S.at("hook", "անտեսանելի"), trace: S.at("hook", "հետք"),
  field: S.beat("field"), walls: S.at("field", "պատերից"), echo: S.at("field", "անդրադառնում"), sum: S.at("field", "գումարվում"), strong: S.at("field", "ուժեղ", 0), weak: S.at("field", "թույլ"), lying: S.at("field", "Անշարժ"), parts: S.at("field", "մասերն"),
  space: S.beat("spacing"), two: S.at("spacing", "երկու", 0), half: S.at("spacing", "կես", 0), n6: S.at("spacing", "6"), one: S.at("spacing", "Մեկ"), n12: S.at("spacing", "12"), join: S.at("spacing", "միացրո՛ւ"),
  water: S.beat("water"), change: S.at("water", "Փոփոխվող"), turn: S.at("water", "շրջել"), bump: S.at("water", "փոխազդում"), heat: S.at("water", "ջերմություն"), ions: S.at("water", "Լուծված"),
  freq: S.beat("frequency"), ghz: S.at("frequency", "2,45"), res: S.at("frequency", "ջրի"), notRes: S.at("frequency", "չէ"), choice: S.at("frequency", "ընտրությունը"), deep: S.at("frequency", "խորությամբ"),
  doubt: S.beat("doubt"), six: S.at("doubt", "6"), no: S.at("doubt", "Ոչ"), meas: S.at("doubt", "չափել"), n71: S.at("doubt", "7,1"), shape: S.at("doubt", "Վառարանի"), food: S.at("doubt", "ուտելիքն"), spread: S.at("doubt", "ջերմության"), melt: S.at("doubt", "Հալման"),
  turnB: S.beat("turntable"), tolma: S.at("turntable", "տոլմա"), spins: S.at("turntable", "պտտվում"), follow: S.at("turntable", "Հետևի՛ր"), hotIn: S.at("turntable", "ուժեղ"), weakIn: S.at("turntable", "թույլ"), soft: S.at("turntable", "մեղմում"), same: S.at("turntable", "նույն"),
  close: S.beat("closing"), never: S.at("closing", "նույն", 0), end: S.beat("closing").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the field between two metal walls: x from -LW/2 to LW/2, five half waves
const HALF = 0.52, LW = HALF * 5, CM = HALF / 6.12, OMEGA = 5.2;
const phase = (x: number) => ((x + LW / 2) / HALF) * Math.PI;
const right = (x: number, t: number) => Math.sin(phase(x) - OMEGA * t), left = (x: number, t: number) => Math.sin(phase(x) + OMEGA * t); // the two running waves; their sum is 2 sin(kx) cos(wt)
const Curve: React.FC<{ f: (x: number) => number; y: number; z?: number; amp: number; c: string; r?: number; from?: number; to?: number; g?: number }> = ({ f, y, z = 0, amp, c, r = 0.02, from = -LW / 2, to = LW / 2, g = 0.9 }) => <Swarm shadow={false} max={150} pts={Array.from({ length: 150 }, (_, i) => { const x = lerp(from, to, i / 149); return { p: [x, y + amp * f(x), z] as V3, r }; })} mat={glow(c, g)} />;

// ================================================================ the oven, cut open in front
const OH = 1.42, OD = 1.25;
const Oven: React.FC<{ lit?: number; hz?: string; children?: React.ReactNode; panel?: boolean; w?: number; h?: number }> = ({ lit = 1, hz = "", children, panel = true, w = LW, h = OH }) => {
  const m = clay("#AEBBC9", { rough: 0.38, metal: 0.35 }), s = gloss("#F4EFE6");
  return (
    <group>
      <RBox at={[0, -0.03, 0]} size={[w, 0.06, OD]} r={0.01} mat={m} /><RBox at={[0, h / 2, -OD / 2]} size={[w, h, 0.05]} r={0.01} mat={m} />{[-1, 1].map((q) => <RBox key={q} at={[q * (w / 2 + 0.025), h / 2, 0]} size={[0.05, h, OD]} r={0.01} mat={m} />)}
      <RBox at={[0, h + 0.05, 0]} size={[w + 0.3, 0.1, OD + 0.06]} r={0.04} mat={s} /><RBox at={[0, -0.12, 0]} size={[w + 0.3, 0.12, OD + 0.06]} r={0.04} mat={s} />{[-1, 1].map((q) => <RBox key={q} at={[q * (w / 2 + 0.1), h / 2, 0]} size={[0.1, h + 0.1, OD + 0.06]} r={0.03} mat={s} />)}
      {[-1, 1].map((q) => <RBox key={q} at={[q * w * 0.4, -0.21, 0.3]} size={[0.16, 0.07, 0.16]} r={0.02} mat={clay("#3B3642")} />)}
      {panel ? <group position={[w / 2 + 0.42, h / 2, OD / 2 - 0.12]}><RBox at={[0, 0, -0.3]} size={[0.56, h + 0.32, 0.86]} r={0.05} mat={s} /><RBox at={[0, 0.42, 0.13]} size={[0.42, 0.18, 0.03]} r={0.01} mat={clay("#1F2A33")} />{hz ? <Words at={[0, 0.42, 0.15]} h={0.13} max={0.38} color="#7CF2B0">{hz}</Words> : null}{[0.08, -0.32].map((y) => <mesh key={y} position={[0, y, 0.17]} rotation={[Math.PI / 2, 0, 0]} material={metal("#C9A24A")} castShadow><cylinderGeometry args={[0.12, 0.13, 0.08, 36]} /></mesh>)}</group> : null}
      <pointLight position={[0, h - 0.15, 0.1]} intensity={0.9 * lit} distance={3.2} color="#FFE2A8" />
      {children}
    </group>
  );
};
// a bar of chocolate that melts by `k` where the field is strong; `half` = distance of the hot spots
const Choc: React.FC<{ k: number; half?: number; y?: number; z?: number; n?: number; steam?: number; t?: number; face?: boolean }> = ({ k, half = HALF, y = 0.03, z = 0.1, n = 11, steam = 0, t = 0, face }) => {
  const c = 0.205, L = n * c, hot = (x: number) => Math.cos((x / half) * Math.PI) ** 2; // a hot spot in the middle, as in the field above
  const spots = Array.from({ length: 9 }, (_, i) => (i - 4) * half).filter((x) => Math.abs(x) < L / 2 - 0.05);
  return (
    <group position={[0, y, z]}>
      <RBox at={[0, 0.012, 0]} size={[L + 0.03, 0.03, 2 * c + 0.03]} r={0.012} mat={gloss("#5A3220")} />
      {Array.from({ length: n * 2 }, (_, i) => { const x = (Math.floor(i / 2) - (n - 1) / 2) * c, m = q10(k * hot(x) * 1.25); return <RBox key={i} at={[x, 0.03 + 0.05 * (1 - 0.8 * m), (i % 2 ? 1 : -1) * c * 0.5]} size={[c - 0.02 + 0.018 * m, 0.1 * (1 - 0.8 * m) + 0.004, c - 0.02 + 0.018 * m]} r={0.022} mat={clay(m > 0.45 ? "#4B2413" : "#6E4128", { rough: 0.55 - 0.45 * m, coat: 0.2 + 0.8 * m })} />; })}
      {spots.map((x, i) => <React.Fragment key={i}><Ball at={[x, 0.028, 0]} r={[0.02 + 0.15 * k, 0.034 * k + 0.001, 0.02 + 0.235 * k]} mat={gloss("#3F1C0E", { rough: 0.08, coat: 1 })} />{k > 0.4 ? <Ball at={[x + 0.03 * Math.sin(i * 4), 0.005, 0.24 + 0.05 * k]} r={[0.07 * k, 0.018, 0.075 * k]} mat={gloss("#3F1C0E", { rough: 0.08, coat: 1 })} /> : null}{steam > 0.02 ? <group position={[x, 0, 0]}><Soft pts={vapour(t + i, 9, `mc${i}`, [0, 0.12, 0], [0.12, 0.03, 0.12], 0.36, 0.05, 0.75 * steam, 0.45)} color="#FFFFFF" /></group> : null}</React.Fragment>)}
      {face ? [-1, 1].map((q) => <group key={q} position={[q * 0.13, 0.055, 0.215]}><Ball at={[0, 0, 0]} r={[0.028, 0.036, 0.014]} mat={clay("#FFFFFF")} shadow={false} /><Ball at={[0, 0.004, 0.01]} r={[0.014, 0.018, 0.008]} mat={gloss("#17141C")} shadow={false} /></group>) : null}
    </group>
  );
};
const Counter: React.FC<{ y?: number }> = ({ y = -0.25 }) => <><RBox at={[0, y - 0.05, 0]} size={[8, 0.1, 2.4]} r={0.02} mat={clay("#C99B6B", { rough: 0.75 })} /><RBox at={[0, 1.4, -1.25]} size={[9, 5, 0.08]} r={0.01} mat={clay("#BFDCD3", { rough: 0.95 })} />{Array.from({ length: 24 }, (_, i) => <RBox key={i} at={[-3.6 + (i % 12) * 0.64, 1.7 + Math.floor(i / 12) * 0.64, -1.2]} size={[0.6, 0.6, 0.02]} r={0.02} mat={clay((i + Math.floor(i / 12)) % 2 ? "#D3E9E2" : "#CBE3DB", { rough: 0.5 })} />)}</>;
const LIT = { ambient: 0.72, shade: 0.8, keyDir: [2.4, 5.6, 6] as V3 };
const Model: React.FC<{ on?: number }> = ({ on = 1 }) => <Tag x={860} y={1078} on={on} size={30} bg="#FFF7EE">մոդելավորում</Tag>;

// ================================================================ hook
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const k = t < 0.02 ? 1 : lerp(0.72, 1, smooth(t / T.some)), wv = smooth((t - T.inv + 0.3) / 0.6);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.34, 0], h: 2.55, yaw: -0.2, pitch: 0.36 }, { at: 0, dur: 4.6, c: [0, 0.34, 0], h: 2.35, yaw: 0.06, pitch: 0.4 }, { at: T.some - 0.2, dur: 1.6, c: [0.1, 0.16, 0.1], h: 1.75, yaw: 0.14, pitch: 0.46 }, { at: T.inv - 0.3, dur: 1.2, c: [0, 0.42, 0], h: 2.35, yaw: -0.05, pitch: 0.22 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0]} area={2.4} floor={false} bg="#BFDCD3" {...LIT}><Counter />
        <Oven><Choc k={k} steam={0.9} t={t} face={wv < 0.2} />
          {wv > 0.02 ? <Curve f={(x) => Math.sin(phase(x)) * Math.cos(OMEGA * t) * Math.sin(phase(0))} y={0.72} z={0.1} amp={0.3 * wv} c={WAVE} r={0.026} /> : null}
          {wv > 0.3 ? Array.from({ length: 5 }, (_, i) => { const x = (i - 2) * HALF; return <Beam key={i} a={[x, 0.72, 0.1]} b={[x, 0.2, 0.1]} r={0.012} k={smooth((t - T.trace + 0.2 - 0.08 * i) / 0.4)} color={HOT} />; }) : null}
        </Oven>
      </Studio>
      <Tag x={540} y={400} on={pop(t, T.still - 0.4) * (1 - ramp(t, T.some - 0.1, 0.2))} size={48}>տեղից չի շարժվում</Tag>
      <Model />
    </>
  );
};

// ================================================================ two waves make one that stands still
const Field: React.FC<ShotP> = ({ t, T }) => {
  const go = clamp01((t - T.field.start - 0.1) / 1.4), echo = clamp01((t - T.echo + 0.35) / 1.2), join = smooth((t - T.sum + 0.7) / 0.9), choc = smooth((t - T.lying + 0.6) / 0.6), k = 0.95 * smooth((t - T.parts + 1.4) / 2.6), a = 0.2, edge = lerp(-LW / 2, LW / 2, go);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.68, 0], h: 2.6, yaw: -0.18, pitch: 0.1 }, { at: T.field.start, dur: 5, c: [0, 0.68, 0], h: 2.42, yaw: 0.05 }, { at: T.lying - 0.4, dur: 1.4, c: [0, 0.52, 0], h: 2.3, yaw: -0.06, pitch: 0.24 }]);
  const y1 = lerp(1.06, 0.78, join), y2 = lerp(0.46, 0.78, join), s = (x: number) => (right(x, t) + left(x, t)) / 2, P = (x: number) => screenOf([x, 0.78, 0.12], cam);
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={2.4} floor={false} bg="#BFDCD3" {...LIT}><Counter />
        <Oven>
          {join < 0.98 ? <><Curve f={(x) => right(x, t)} y={y1} z={0.12} amp={a * (1 - 0.6 * join)} c={WAVE} to={edge} r={0.022} /><Ball at={[Math.min(edge, LW / 2 - 0.04), y1, 0.12]} r={0.05 * (1 - join)} mat={glow(WAVE, 1)} shadow={false} />
            {echo > 0.01 ? <Curve f={(x) => left(x, t)} y={y2} z={0.12} amp={a * (1 - 0.6 * join)} c="#FF9A3C" from={lerp(LW / 2, -LW / 2, echo)} r={0.022} /> : null}
            {go > 0.95 && join < 0.4 ? <Ball at={[LW / 2 - 0.02, y1, 0.12]} r={[0.04, 0.16 + 0.05 * Math.sin(t * 20), 0.14]} mat={glow("#FFFFFF", 0.8)} shadow={false} /> : null}</> : null}
          {join > 0.02 ? <Curve f={s} y={0.78} z={0.12} amp={0.42 * join} c={HOT} r={0.028} /> : null}
          {join > 0.6 ? Array.from({ length: 5 }, (_, i) => { const x = (i - 2) * HALF, y = 0.78 + 0.42 * s(x); return <Beam key={i} a={[x, 0.78, 0.12]} b={[x, y, 0.12]} r={0.012} color={HOT} />; }) : null}{join > 0.6 ? Array.from({ length: 4 }, (_, i) => <Ball key={i} at={[(i - 1.5) * HALF, 0.78, 0.12]} r={0.045} mat={glow(COLD, 0.7)} shadow={false} />) : null}
          {choc > 0.02 ? <group scale={[1, choc, 1]}><Choc k={k} steam={k > 0.5 ? 0.7 : 0} t={t} /></group> : null}
        </Oven>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.walls - 0.2) * (1 - ramp(t, T.sum - 0.6, 0.2))} size={50} bg="#FFE9A8">մետաղից անդրադառնում են</Tag><Tag x={540} y={236} on={pop(t, T.sum - 0.2) * (1 - ramp(t, T.strong - 0.3, 0.2))} size={56} bg="#FFD43B">գումարվում են</Tag>
      <Tag x={P(0).x} y={P(0).y - 185} on={pop(t, T.strong - 0.1)} size={44} bg="#FBD0C8">ուժեղ</Tag><Tag x={P(HALF * 0.5).x + 20} y={P(HALF * 0.5).y + 95} on={pop(t, T.weak - 0.1) * (1 - ramp(t, T.lying, 0.25))} size={44} bg="#CFE6F5">թույլ</Tag>
      <Model />
    </>
  );
};

// ================================================================ half a wave, about 6 cm; a whole one, about 12
const Bracket: React.FC<{ a: V3; b: V3; view: ReturnType<typeof shotAt>; on: number; c: string; dy?: number }> = ({ a, b, view, on, c, dy = 0 }) => { if (on <= 0.01) return null; const p = screenOf(a, view), q = screenOf(b, view), mx = lerp(p.x, q.x, on); return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d={`M ${p.x} ${p.y + dy} L ${mx} ${lerp(p.y, q.y, on) + dy} M ${p.x} ${p.y + dy - 20} L ${p.x} ${p.y + dy + 20} M ${mx} ${lerp(p.y, q.y, on) + dy - 20} L ${mx} ${lerp(p.y, q.y, on) + dy + 20}`} stroke={c} strokeWidth={13} strokeLinecap="round" fill="none" /></svg>; };
const Rule: React.FC<{ y: number; z: number; L?: number }> = ({ y, z, L = 28 }) => <group position={[0, y, z]}><RBox at={[0, 0, 0]} size={[L * CM + 0.1, 0.03, 0.2]} r={0.01} mat={clay("#F6D67A", { rough: 0.6 })} />{Array.from({ length: L + 1 }, (_, i) => <RBox key={i} at={[(i - L / 2) * CM, 0.017, -0.1 + (i % 5 === 0 ? 0.055 : 0.035)]} size={[0.009, 0.004, i % 5 === 0 ? 0.1 : 0.06]} r={0.001} mat={clay("#2E2933")} shadow={false} />)}</group>;
const Spacing: React.FC<ShotP> = ({ t, T }) => {
  const p1 = pop(t, T.two - 0.1), h1 = smooth((t - T.half + 0.4) / 0.7), h2 = smooth((t - T.one + 0.1) / 0.8), wh = smooth((t - T.n12 + 0.5) / 0.6), pause = t > T.space.end + 0.1, alt = pause ? Math.floor((t - T.space.end) / 0.75) % 3 : -1;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.12, 0.15], h: 2.3, yaw: -0.16, pitch: 0.8, fov: 26 }, { at: T.space.start, dur: 4, c: [0, 0.12, 0.2], h: 1.95, yaw: 0.02, pitch: 0.86 }, { at: T.half - 0.4, dur: 1.4, c: [-0.02, 0.14, 0.2], h: 1.62, yaw: 0, pitch: 0.86 }]);
  const A: V3 = [-HALF, 0.1, 0.36], B: V3 = [0, 0.1, 0.36], C: V3 = [HALF, 0.1, 0.36], ys = (x: number) => 0.24 * Math.cos((x / HALF) * Math.PI) * Math.cos(OMEGA * 0.5 * t);
  return (
    <>
      <Studio view={cam} at={[0, 0.2, 0]} area={1.9} floor={false} bg="#AEBBC9" {...LIT}><RBox at={[0, -0.03, 0]} size={[7, 0.06, 5]} mat={clay("#AEBBC9", { rough: 0.45, metal: 0.2 })} />
        <Choc k={1} steam={0} t={t} z={-0.02} />
        {[-HALF, 0, HALF].map((x, i) => { const s = i < 2 ? p1 : wh; return s > 0.02 ? <mesh key={i} position={[x, 0.11, -0.02]} rotation={[-Math.PI / 2, 0, 0]} material={glow(HOT, 0.9)}><torusGeometry args={[0.18 * s + 0.012 * Math.sin(t * 5), 0.013, 10, 48]} /></mesh> : null; })}
        {h1 > 0.02 ? <Swarm shadow={false} max={90} pts={Array.from({ length: 90 }, (_, i) => { const x = lerp(-HALF, h2 > 0.02 ? lerp(0, HALF, h2) : lerp(-HALF, 0, h1), i / 89); return { p: [x, 0.16, -0.62 - ys(x)] as V3, r: 0.018 }; })} mat={glow(WAVE, 1)} /> : null}
        <Rule y={0.02} z={0.62} />
      </Studio>
      <Bracket a={A} b={B} view={cam} on={h1} c={alt === 1 ? "#F0B6AC" : HOT} dy={26} /><Bracket a={B} b={C} view={cam} on={h2} c={alt === 0 ? "#F0B6AC" : HOT} dy={26} /><Bracket a={[-HALF, 0.1, 0.36]} b={[HALF, 0.1, 0.36]} view={cam} on={wh} c="#2E2933" dy={300} />
      <Tag x={(screenOf(A, cam).x + screenOf(B, cam).x) / 2} y={screenOf(A, cam).y + 92} on={pop(t, T.n6 - 0.2) * (alt === 0 ? 1.1 : 1)} size={48} bg="#FBD0C8">մոտ 6 սմ</Tag><Tag x={(screenOf(B, cam).x + screenOf(C, cam).x) / 2} y={screenOf(B, cam).y + 92} on={pop(t, T.one + 0.5) * (alt === 1 ? 1.1 : 1)} size={48} bg="#FBD0C8">մոտ 6 սմ</Tag>
      <Tag x={540} y={screenOf(B, cam).y + 372} on={pop(t, T.n12 - 0.1) * (alt === 2 ? 1.08 : 1)} size={54} bg="#FFD43B">մոտ 12 սմ</Tag><Tag x={540} y={236} on={pop(t, T.half - 0.1)} size={54} bg="#FFE9A8">{t > T.one + 0.3 ? "ամբողջ ալիքը" : "կես ալիքը"}</Tag>
      <Model on={t < T.n12 - 0.2 ? 1 : 0} />
    </>
  );
};

// ================================================================ water: molecules that try to turn
const Mol: React.FC<{ at: V3; a: number; s?: number; mood?: number }> = ({ at, a, s = 1, mood = 0 }) => (
  <group position={at} rotation={[0, 0, a]} scale={s}>
    <Ball at={[0, 0, 0]} r={0.19} mat={gloss("#E8554A")} />{[-1, 1].map((q) => <Ball key={q} at={[q * 0.165, 0.128, 0]} r={0.118} mat={gloss("#F8F6F2")} />)}
    {[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.06, -0.015, 0.172]} r={[0.022, 0.03, 0.012]} mat={gloss("#17141C")} shadow={false} /></group>)}{mood > 0.5 ? <Ball at={[0, -0.095, 0.165]} r={[0.026, 0.034, 0.012]} mat={clay("#7A1F28")} shadow={false} /> : <Seg a={[-0.035, -0.09, 0.168]} b={[0.035, -0.09, 0.168]} r={0.007} mat={gloss("#17141C")} shadow={false} />}
  </group>
);
const GRID: [number, number, number][] = Array.from({ length: 14 }, (_, i) => { const row = i < 5 ? 0 : i < 9 ? 1 : 2, n = row === 1 ? 4 : 5, k = i < 5 ? i : i < 9 ? i - 5 : i - 9; return [(k - (n - 1) / 2) * 0.56, 0.42 + row * 0.5, random(`mg${i}`)]; });
const Water: React.FC<ShotP> = ({ t, T }) => {
  const E = Math.cos((t - T.change) * 3.6), on = smooth((t - T.change + 0.3) / 0.6), hit = smooth((t - T.bump + 0.3) / 0.6), hot = smooth((t - T.heat + 0.8) / 1.8), ion = smooth((t - T.ions + 0.2) / 0.6), bg = `#${new THREE.Color("#BFDFF0").lerp(new THREE.Color("#FFC59A"), Math.round(hot * 12) / 12).getHexString()}`;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.9, 0], h: 2.6, yaw: -0.14, pitch: 0.05 }, { at: T.water.start, dur: 5, c: [0, 0.92, 0], h: 2.35, yaw: 0.06 }, { at: T.turn, dur: 6, c: [0, 0.92, 0], h: 2.2, yaw: -0.04 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2} floor={false} bg={bg} keyDir={[-2.5, 4, 6]}>
        {on > 0.02 ? [-1.32, 1.32].map((x) => <Arrow3 key={x} a={[x, 0.92 - 0.5 * E * on, 0]} d={[0, 1.0 * E * on, 0]} color={WAVE} k={1} r={0.05} />) : null}
        {GRID.map(([x, y, r], i) => { const lag = Math.sin((t - T.change) * 3.6 - 0.9 - 0.5 * r), a = lerp((r - 0.5) * 5 + 0.3 * Math.sin(t * 2 + i), 0.95 * lag + (r - 0.5) * 0.8, on), sh = 0.022 * hit * (1 + 1.6 * hot); return <Mol key={i} at={[x + sh * Math.sin(t * 27 + i * 2), y + sh * Math.cos(t * 31 + i), 0.12 * (r - 0.5)]} a={a} mood={hot} />; })}
        {hit > 0.1 ? Array.from({ length: 9 }, (_, i) => { const u = (t * 1.7 + i * 0.37) % 1, g = GRID[(i * 5) % 14]; return <Ball key={i} at={[g[0] + 0.28, g[1] + 0.02, 0.2]} r={0.07 * hit * Math.sin(Math.PI * u)} mat={glow("#FF8A2A", 1.2)} shadow={false} />; }) : null}
        {ion > 0.02 ? [[-0.85, 0.66, 1], [0.28, 0.67, -1], [0.85, 1.17, 1], [-0.28, 1.17, -1]].map(([x, y, q], i) => <group key={i} position={[x, y + 0.16 * q * Math.sin((t - T.change) * 3.6), 0.3]} scale={ion}><Ball at={[0, 0, 0]} r={0.12} mat={gloss(q > 0 ? "#8A63D2" : "#4DB06A")} /><RBox at={[0, 0, 0.118]} size={[0.09, 0.02, 0.012]} r={0.003} mat={clay("#FFFFFF")} shadow={false} />{q > 0 ? <RBox at={[0, 0, 0.118]} size={[0.02, 0.09, 0.012]} r={0.003} mat={clay("#FFFFFF")} shadow={false} /> : null}</group>) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.water.start + 0.4) * (1 - ramp(t, T.turn - 0.3, 0.2))} size={50} bg="#CFE6F5">ջրի մոլեկուլներ</Tag><Tag x={540} y={236} on={pop(t, T.turn - 0.1) * (1 - ramp(t, T.heat - 0.3, 0.2))} size={50} bg="#FFE9A8">{t > T.bump - 0.1 ? "խփվում են հարևաններին" : "փորձում են շրջվել"}</Tag><Tag x={540} y={236} on={pop(t, T.heat - 0.1) * (1 - ramp(t, T.ions - 0.1, 0.2))} size={60} bg="#FBD0C8">ջերմություն</Tag><Tag x={540} y={236} on={pop(t, T.ions)} size={50} bg="#DDD3FA">աղերի իոններն էլ</Tag>
      <Tag x={835} y={1078} on={1} size={30} bg="#FFF7EE">պարզեցված պատկեր</Tag>
    </>
  );
};

// ================================================================ 2.45 GHz
const Freq: React.FC<ShotP> = ({ t, T }) => {
  const res = t > T.res - 0.35, sw = 0.55 * Math.sin(t * 2.6);
  const cam = res ? shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.6, yaw: 0.2, pitch: 0.05 }, { at: T.res - 0.35, dur: 2.6, c: [0, 0.95, 0], h: 2.4, yaw: -0.04 }]) : shotAt(t, [{ at: 0, c: [0.35, 0.62, 0], h: 2.9, yaw: -0.24, pitch: 0.12 }, { at: T.freq.start, dur: 1.6, c: [0.45, 0.65, 0], h: 2.7, yaw: -0.1 }, { at: T.ghz - 0.5, dur: 1.3, c: [1.45, 0.85, 0.3], h: 1.35, yaw: 0.02, pitch: 0.06 }]);
  return res ? (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2} bg="#CFE6F5">
        {[-1, 1].map((q) => <React.Fragment key={q}>{[-1, 1].map((z) => <Seg key={z} a={[q * 0.95, 0, z * 0.42]} b={[q * 0.78, 1.85, 0]} r={0.035} mat={clay("#C9553F")} />)}</React.Fragment>)}<Seg a={[-0.85, 1.85, 0]} b={[0.85, 1.85, 0]} r={0.04} mat={clay("#C9553F")} />
        <group position={[0, 1.85, 0]} rotation={[sw, 0, 0]}>{[-0.24, 0.24].map((x) => <Seg key={x} a={[x, 0, 0]} b={[x, -1.18, 0]} r={0.012} mat={metal()} />)}<RBox at={[0, -1.2, 0]} size={[0.62, 0.05, 0.26]} r={0.02} mat={clay("#F2C230")} /><Mol at={[0, -0.95, 0]} a={0} s={1.25} /></group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.res - 0.1)} size={46}>ջրի հատուկ ռեզոնա՞նս</Tag><Stamp x={540} y={640} on={pop(t, T.notRes - 0.15)} color="#D7263D" size={92} rot={-9}>ո՛չ</Stamp>
    </>
  ) : (
    <>
      <Studio view={cam} at={[0.4, 0.5, 0]} area={2.6} floor={false} bg="#BFDCD3" {...LIT}><Counter /><Oven hz={t > T.ghz - 0.2 ? "2,45" : "00:30"}><Curve f={(x) => Math.sin(phase(x)) * Math.cos(OMEGA * 1.6 * t)} y={0.72} z={0.1} amp={0.3} c={WAVE} r={0.022} /><Choc k={0.8} /></Oven></Studio>
      <Tag x={540} y={236} on={pop(t, T.ghz - 0.1)} size={60} bg="#FFE9A8">մոտ 2,45 գիգահերց</Tag>
    </>
  );
};
const cutMat = () => canvasMat("mw-cut", 768, 768, (g) => { const r = g.createRadialGradient(384, 384, 20, 384, 384, 384); r.addColorStop(0, "#F6E3A6"); r.addColorStop(0.42, "#F5D488"); r.addColorStop(0.7, "#F3A95C"); r.addColorStop(0.9, "#E9693C"); r.addColorStop(1, "#C94A2C"); g.fillStyle = r; g.beginPath(); g.arc(384, 384, 384, 0, 7); g.fill(); });
const Depth: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.choice - 0.3) / 1.4), cam = shotAt(t, [{ at: 0, c: [0, 0.85, 0], h: 2.4, yaw: -0.3, pitch: 0.08 }, { at: T.choice - 0.3, dur: 5, c: [0, 0.85, 0], h: 2.1, yaw: 0.1 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2} bg="#E9F0D8">
        <group position={[0, 0.82, 0]}><mesh scale={[0.92, 0.68, 0.7]} material={clay("#B98A52", { rough: 0.9 })} castShadow><sphereGeometry args={[1, 56, 36, 0, Math.PI, 0, Math.PI]} /></mesh></group>
        <group position={[0, 0.82, 0]} rotation={[0, 0, 0]}><mesh scale={[0.92, 0.68, 0.5]} material={clay("#B98A52", { rough: 0.9 })} castShadow><sphereGeometry args={[1, 56, 36, Math.PI, Math.PI, 0, Math.PI]} /></mesh></group>
        <mesh position={[0, 0.82, 0.72]} scale={[1.68, 1.22, 1]} material={cutMat()}><planeGeometry args={[1, 1]} /></mesh>
        <mesh position={[0, 0.06, 0]} material={clay("#FFFFFF")} castShadow receiveShadow><cylinderGeometry args={[1.15, 0.9, 0.08, 64]} /></mesh>
        {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + 0.31, u = (t * 0.55 + i * 0.13) % 1, R = lerp(1.32, 0.42, u), f = R > 0.92 ? 1 : clamp01((R - 0.36) / 0.56); return <Seg key={i} a={[R * Math.cos(a) * 0.98, 0.82 + R * 0.74 * Math.sin(a), 0.78]} b={[(R - 0.13) * Math.cos(a) * 0.98, 0.82 + (R - 0.13) * 0.74 * Math.sin(a), 0.78]} r={0.006 + 0.024 * f * k} mat={glow(WAVE, 1)} shadow={false} />; })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.deep - 0.5)} size={52} bg="#FFD43B">օգտակար խորություն</Tag><Tag x={860} y={1078} on={1} size={30} bg="#FFF7EE">սխեմա</Tag>
    </>
  );
};

// ================================================================ the model and a real demonstration
const Doubt: React.FC<ShotP> = ({ t, T }) => {
  const HM = 7.1 * CM, r2 = smooth((t - T.meas + 0.5) / 0.6), no = pop(t, T.no - 0.1), cam = shotAt(t, [{ at: 0, c: [0, 0.1, -0.35], h: 2.35, yaw: -0.14, pitch: 0.84, fov: 26 }, { at: T.doubt.start, dur: 4, c: [0, 0.1, -0.35], h: 2.1, yaw: 0.02, pitch: 0.88 }, { at: T.meas - 0.5, dur: 1.2, c: [0, 0.1, 0.04], h: 2.2, yaw: 0, pitch: 0.9 }]);
  const bar = (z: number, half: number, k: number) => <group position={[0, 0, z]}><Choc k={k} half={half} z={0} />{[-half / 2 - half / 2, 0].map((x, i) => <mesh key={i} position={[x, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow(HOT, 0.9)}><torusGeometry args={[0.18, 0.012, 10, 48]} /></mesh>)}</group>;
  return (
    <>
      <Studio view={cam} at={[0, 0.2, 0]} area={2.1} floor={false} bg="#AEBBC9" {...LIT}><RBox at={[0, -0.03, 0]} size={[7, 0.06, 6]} mat={clay("#AEBBC9", { rough: 0.45, metal: 0.2 })} />{bar(-0.62, HALF, 1)}{r2 > 0.02 ? <group position={[2.6 * (1 - r2), 0, 0]}>{bar(0.62, HM, 1)}</group> : null}</Studio>
      <Bracket a={[-HALF, 0.1, -0.3]} b={[0, 0.1, -0.3]} view={cam} on={1} c={HOT} dy={18} /><Bracket a={[-HM, 0.1, 0.94]} b={[0, 0.1, 0.94]} view={cam} on={smooth((t - T.n71 + 0.4) / 0.6)} c="#2E2933" dy={18} />
      <Tag x={screenOf([-HALF / 2, 0.1, -0.3], cam).x} y={screenOf([0, 0.1, -0.3], cam).y + 80} on={pop(t, T.doubt.start + 0.2)} size={44} bg="#FBD0C8">մոդելը՝ մոտ 6 սմ</Tag><Tag x={screenOf([-HM / 2, 0.1, 0.94], cam).x + 40} y={screenOf([0, 0.1, 0.94], cam).y + 80} on={pop(t, T.n71 - 0.1)} size={44} bg="#FFD43B">չափել են՝ 7,1 սմ</Tag>
      <Tag x={540} y={236} on={pop(t, T.doubt.start + 0.5) * (1 - ramp(t, T.no - 0.1, 0.15))} size={52}>ամեն վառարանո՞ւմ</Tag><Tag x={540} y={236} on={no * (1 - ramp(t, T.meas - 0.4, 0.2))} size={64} bg="#FBD0C8">ոչ</Tag>
    </>
  );
};
const Shapes: React.FC<ShotP> = ({ t, T }) => {
  const O: [number, number, number, string][] = [[-1.32, 0.96, 0.62, "a"], [0, 0.78, 0.92, "b"], [1.28, 0.62, 0.56, "c"]], cam = shotAt(t, [{ at: 0, c: [0, 0.4, 0], h: 3.3, yaw: -0.2, pitch: 0.42 }, { at: T.shape - 0.2, dur: 5, c: [0, 0.38, 0], h: 3.05, yaw: 0.06, pitch: 0.46 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0]} area={2.8} floor={false} bg="#BFDCD3" {...LIT}><Counter />
        {O.map(([x, w, h, s], j) => <group key={s} position={[x, 0, 0]} scale={pop(t, T.shape - 0.15 + 0.22 * j)}><group scale={[1, 1, 0.8]}><Oven panel={false} w={w} h={h} lit={0.3} /></group>
          {j === 0 ? <group scale={0.4}><Choc k={1} n={9} /></group> : j === 1 ? <><mesh position={[0, 0.05, 0.05]} material={clay("#FFFFFF")} castShadow><cylinderGeometry args={[0.32, 0.24, 0.05, 40]} /></mesh><Ball at={[0, 0.16, 0.05]} r={[0.24, 0.13, 0.2]} mat={clay("#D9A35C", { rough: 0.9 })} /></> : <><mesh position={[0, 0.12, 0.05]} material={clay("#5B8DEF")} castShadow><cylinderGeometry args={[0.13, 0.11, 0.22, 36]} /></mesh><mesh position={[0, 0.225, 0.05]} material={gloss("#8A5A34")}><cylinderGeometry args={[0.115, 0.115, 0.02, 36]} /></mesh></>}
          {Array.from({ length: 5 }, (_, i) => { const u = random(`${s}x${i}`) - 0.5, v = random(`${s}y${i}`), k = 0.7 + 0.3 * Math.sin(t * 4 + i); return <Ball key={i} at={[u * w * 0.82, 0.12 + v * (h - 0.25), 0.36]} r={(0.05 + 0.06 * random(`${s}r${i}`)) * k} mat={clay(HOT, { opacity: 0.45, emissive: HOT, glow: 0.6 })} shadow={false} />; })}</group>)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.shape)} size={48}>{t > T.spread - 0.1 ? "ջերմությունն էլ է տարածվում" : t > T.food - 0.1 ? "ուտելիքն էլ է ուրիշ" : "ձևն ուրիշ է"}</Tag>
    </>
  );
};
const Uneven: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.3, 0.12, 0.1], h: 1.4, yaw: 0.4, pitch: 0.42 }, { at: T.melt - 0.2, dur: 4.6, c: [-0.15, 0.12, 0.1], h: 1.5, yaw: -0.2, pitch: 0.5 }]);
  return (<><Studio view={cam} at={[0, 0.3, 0]} area={1.9} floor={false} bg="#BFDCD3" {...LIT}><Counter /><Oven><Choc k={1} steam={0.8} t={t} half={7.1 * CM} /></Oven></Studio><Tag x={540} y={236} on={pop(t, T.melt)} size={50} bg="#FBD0C8">դաշտն անհավասար է</Tag></>);
};

// ================================================================ the turning plate; the field is fixed and uneven, each piece sums up what it meets
const SPOTS: [number, number, number, number][] = [[-0.5, 0.22, 0.2, 1], [0.42, -0.42, 0.18, 0.95], [0.28, 0.5, 0.15, 0.8], [-0.22, -0.55, 0.14, 0.7], [0.02, 0.02, 0.13, 0.75]];
const fieldAt = (x: number, z: number) => SPOTS.reduce((s, [a, b, r, k]) => s + k * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (2 * r * r)), 0.04);
const PIECES: [number, number][] = [...Array.from({ length: 9 }, (_, i) => [0.56, (i / 9) * Math.PI * 2 + 0.25] as [number, number]), ...Array.from({ length: 4 }, (_, i) => [0.24, (i / 4) * Math.PI * 2 + 0.6] as [number, number])];
const SPIN = 0.92, MARK = 3;
const turned = (t: number, T: Tm) => SPIN * Math.max(0, t - T.spins + 0.3);
const warm = (i: number, t: number, T: Tm) => { const t0 = T.tolma + 0.2, n = 70; if (t <= t0) return 0; let s = 0; const dt = (t - t0) / n; for (let j = 0; j < n; j++) { const a = PIECES[i][1] - turned(t0 + (j + 0.5) * dt, T); s += fieldAt(PIECES[i][0] * Math.cos(a), PIECES[i][0] * Math.sin(a)) * dt; } return 1 - Math.exp(-s / 3.4); };
const Tolma: React.FC<{ k: number; flag?: boolean }> = ({ k, flag }) => { const h = Math.round(k * 12) / 12, c = `#${new THREE.Color("#6E9440").lerp(new THREE.Color("#B8562A"), h * 0.75).getHexString()}`; return (
  <group><Seg a={[-0.08, 0.07, 0]} b={[0.08, 0.07, 0]} r={0.066} mat={clay(c, { rough: 0.6, coat: 0.3, emissive: "#FF4A1A", glow: 0.55 * h })} />{[-0.05, 0.01, 0.07].map((x) => <mesh key={x} position={[x, 0.07, 0]} rotation={[0, Math.PI / 2 + 0.35, 0]} material={clay("#54732F")}><torusGeometry args={[0.067, 0.004, 8, 28]} /></mesh>)}
    {flag ? <><Seg a={[0, 0.12, 0]} b={[0, 0.42, 0]} r={0.009} mat={clay("#F4EAD8")} /><RBox at={[0.075, 0.37, 0]} size={[0.15, 0.1, 0.008]} r={0.003} mat={glow("#FFD43B", 0.35)} /></> : null}</group>
); };
const Plate: React.FC<{ t: number; T: Tm; field?: number }> = ({ t, T, field = 1 }) => { const a = turned(t, T); return (
  <group position={[0, 0.06, 0]}>
    <mesh position={[0, 0, 0]} material={gloss("#EAF3F6")} castShadow receiveShadow><cylinderGeometry args={[0.82, 0.74, 0.04, 80]} /></mesh><mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#C9DFE8")}><torusGeometry args={[0.79, 0.022, 12, 80]} /></mesh>
    {PIECES.map(([r, b], i) => <group key={i} position={[r * Math.cos(b - a), 0.015, r * Math.sin(b - a)]} rotation={[0, -(b - a) + 0.9, 0]}><Tolma k={warm(i, t, T)} flag={i === MARK} /></group>)}
    {field > 0.02 ? SPOTS.map(([x, z, r, k], i) => <mesh key={i} position={[x, 0.2, z]} rotation={[-Math.PI / 2, 0, 0]} material={clay(HOT, { opacity: Math.round(field * (0.24 + 0.16 * k + 0.05 * Math.sin(t * 5 + i)) * 20) / 20, emissive: HOT, glow: 0.8 })}><circleGeometry args={[r * 1.35, 48]} /></mesh>) : null}
  </group>
); };
const Turn: React.FC<ShotP> = ({ t, T }) => {
  const a = PIECES[MARK][1] - turned(t, T), now = clamp01(fieldAt(PIECES[MARK][0] * Math.cos(a), PIECES[MARK][0] * Math.sin(a))), end = t > T.soft - 0.3, fol = t > T.follow - 0.2, p = t > T.turnB.end + 0.2, tm = PIECES.map((_, i) => warm(i, t, T));
  const cam = shotAt(t, [{ at: 0, c: [0, 0.35, 0], h: 2.5, yaw: -0.2, pitch: 0.4 }, { at: T.turnB.start, dur: 3.4, c: [0, 0.2, 0], h: 2.2, yaw: 0.02, pitch: 0.72 }, { at: T.follow - 0.2, dur: 1.2, c: [0.0, 0.12, 0.02], h: 1.95, yaw: 0.04, pitch: 0.84 }, { at: T.soft - 0.3, dur: 5, c: [0, 0.1, 0.05], h: 2.0, yaw: -0.05, pitch: 0.8 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.3, 0]} area={2} floor={false} bg="#BFDCD3" {...LIT}><Counter /><Oven lit={0.7}><Plate t={t} T={T} field={smooth((t - T.spins + 0.2) / 0.8)} /></Oven></Studio>
      <Tag x={540} y={236} on={pop(t, T.tolma - 0.1) * (1 - ramp(t, T.spins - 0.3, 0.2))} size={56} bg="#CFE3B0">տոլմա</Tag><Tag x={540} y={236} on={(fol && !end ? 1 : 0) * pop(t, T.follow - 0.1)} size={52} bg={now > 0.42 ? "#FBD0C8" : "#CFE6F5"}>{now > 0.42 ? "ուժեղ դաշտում" : "թույլ դաշտում"}</Tag>
      <Tag x={540} y={236} on={end ? pop(t, T.soft - 0.2) : 0} size={48} bg="#FFD43B">{t > T.same - 0.3 ? "բայց ամեն տեղ նույնը չէ" : "տաքացումն ավելի մեղմ է"}</Tag>
      {fol ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{tm.map((k, i) => <g key={i}><rect x={245 + i * 46} y={1070 - 150 * k} width={34} height={150 * k + 4} rx={8} fill={i === MARK ? "#F2B705" : "#E8432E"} stroke="#2E2933" strokeWidth={i === MARK ? 5 : 0} opacity={p || end ? 1 : i === MARK ? 1 : 0.45} /></g>)}<path d="M 232 1076 L 850 1076" stroke="#2E2933" strokeWidth={5} strokeLinecap="round" /></svg> : null}
      <Tag x={860} y={1112} on={fol ? 1 : 0} size={28} bg="#FFF7EE">նկարազարդում</Tag>
    </>
  );
};
const Close: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.25, 0.92, 0], h: 3.7, yaw: 0.2, pitch: 0.16 }, { at: T.close.start, dur: 4, c: [0.25, 0.98, 0], h: 3.5, yaw: -0.02, pitch: 0.18 }]);
  return (
    <Studio view={cam} at={[0.2, 0.6, 0]} area={3} floor={false} bg="#BFDCD3" {...LIT}><Counter />
      <Person at={[-1.05, -0.72, 0.95]} yaw={0.85} look={HERO} pose={{ lean: 0.1, arms: [{ to: [-0.12, 1.02, 0.3], pole: [-1, -0.6, 0] }, { to: [0.2, 1.15, 0.34], pole: [1, -0.6, 0] }], face: { smile: 1, look: [0.4, -0.2], blush: 0.7 } }} hands={[{ i: 0, dir: [0.5, 0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [0.3, 0.2, 1], up: [0, 1, 0], pose: "flat" }]} />
      <Oven hz="00:30" lit={0.8}><Plate t={t} T={T} field={0} /></Oven>
    </Studio>
  );
};

const HOOK = "Ինչո՞ւ է շոկոլադը|կետերով հալվում", CLOSE = "Որ նույն կտորը|տաք կետում չմնա";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.field.start - 0.05, Field], [T.space.start - 0.05, Spacing], [T.water.start - 0.05, Water], [T.freq.start - 0.05, Freq], [T.res - 0.35, Freq], [T.choice - 0.3, Depth], [T.doubt.start - 0.05, Doubt], [T.shape - 0.2, Shapes], [T.melt - 0.2, Uneven], [T.turnB.start - 0.08, Turn], [T.close.start - 0.3, Close], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1], back = shot === plan.length - 1;
  return (
    <>
      <Sh t={back ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.still - 0.4 ? <Title text={HOOK} on={1 - ramp(t, T.still - 0.8, 0.35)} size={80} /> : null}
      {t > T.close.start && !back ? <Title text={CLOSE} on={ramp(t, T.never - 0.4, 0.4) * (1 - ramp(t, end, 0.25))} size={82} /> : null}
      {back ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={80} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.some, name: "pop" }, { t: T.inv, name: "whoosh" }, { t: T.echo, name: "tick" }, { t: T.sum, name: "chime" }, { t: T.n6, name: "pluck1" }, { t: T.n12, name: "pluck2" }, { t: T.heat, name: "whoosh" }, { t: T.ghz, name: "tick" }, { t: T.notRes, name: "thud" },
    { t: T.n71, name: "ding" }, { t: T.shape, name: "pop" }, { t: T.spins, name: "swish" }, { t: T.never, name: "chime" },
  ];
};
export const MICROWAVE: StudioDef = { id: "Microwave3D", short: "microwave", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "field", "spacing", "water", "frequency", "doubt", "turntable", "closing"] };
