// "How does the petrol nozzle know that the tank is full?" (fuel_nozzle): no wire and no sensor, only a small hole near the tip, the air that is pulled through it and
// a thin sheet. All pictures of the nozzle come from one state over time (`stateAt`), so lever, valve, petrol, air and sheet always agree.
// Colours: amber = petrol, blue = air, red = the sheet and its pin, slate = the lever and its post, violet = the click.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/fuel_nozzle.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, Lathe, RBox, Seg, Studio, Tag, Tube, clay, gloss, metal, shotAt, walk } from "./studio";
import type { ToyLook, View } from "./studio";
import { Streaks, rnd } from "./parts/air";
import { BigHand, ss } from "./parts/bighand";
import { Call } from "./parts/labels";
import { AIRC, CARC, CarSide, FULL_Y, GREEN, HALF_Y, HOLE, Jet, Nozzle, PARTS, PETROL, POST, SHEET, Splash, Tank, airAt } from "./parts/nozzle";
import type { Noz } from "./parts/nozzle";
import { canvasMat, withFont } from "./parts/paint";
import { Person } from "./parts/person";
import { Arcs, SOUND } from "./parts/sound";
import { Ararat, Car } from "./parts/winter";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  leave: S.at("hook", "հեռանում"), clack: S.at("hook", "չխկ"), wire: S.at("hook", "Մեջը"), what: S.at("hook", "որտեղի"),
  cou: S.beat("counter"), n5000: S.at("counter", "5000"), stop: S.at("counter", "կդադարեցնի"), counts: S.at("counter", "հաշվում"), but: S.at("counter", "Բայց"), full: S.at("counter", "լիքը"), noz: S.at("counter", "ատրճանակն"),
  hol: S.beat("hole"), big: S.at("hole", "Մեծ"), petrol: S.at("hole", "բենզինն"), small: S.at("hole", "պստիկ"), in: S.at("hole", "ներս"), air: S.at("hole", "Այդ"), up: S.at("hole", "վերև"),
  suc: S.beat("suction"), itself: S.at("suction", "Հենց"), narrow: S.at("suction", "նեղ"), fast: S.at("suction", "արագանում"), press: S.at("suction", "ճնշումն"), pulled: S.at("suction", "խողովակից"), while: S.at("suction", "Քանի"), calm: S.at("suction", "հանգիստ"),
  cov: S.beat("covered"), rise: S.at("covered", "բարձրանում"), covers: S.at("covered", "ծածկում"), noair: S.at("covered", "Օդն"), narrow2: S.at("covered", "նեղ"), palm: S.at("covered", "Ափովդ"), same: S.at("covered", "նույնը"), stick: S.at("covered", "կկպչի"),
  tri: S.beat("trip"), sheet: S.at("trip", "թաղանթ"), pull: S.at("trip", "ձգվում"), pin: S.at("trip", "ձողիկ"), around: S.at("trip", "Ձողիկի"), balls: S.at("trip", "գնդիկներ", 0), hold: S.at("trip", "պահում"), post: S.at("trip", "հենարանը"), pin2: S.at("trip", "Ձողիկը"), slide: S.at("trip", "ներս"), free: S.at("trip", "ազատվում"),
  cli: S.beat("click"), pressed: S.at("click", "սեղմած"), noLean: S.at("click", "հենվելու"), spring: S.at("click", "Զսպանակը"), once: S.at("click", "միանգամից"), valve: S.at("click", "փականը"), chk: S.at("click", "Չխկ"),
  ear: S.beat("early"), half: S.at("early", "կիսատ"), blind: S.at("early", "Ատրճանակը", 0), one: S.at("early", "գիտի"), comes: S.at("early", "գալի"), back: S.at("early", "ցայտի"), cov2: S.at("early", "ծածկի"), thinks: S.at("early", "կկարծի"),
  toi: S.beat("toilet"), found: S.at("toilet", "զուգարանում"), cist: S.at("toilet", "Զուգարանի"), lifts: S.at("toilet", "բարձրացնում"), shuts: S.at("toilet", "փակում"), his: S.at("toilet", "Նրա"), barrels: S.at("toilet", "տակառներ"), had: S.at("toilet", "իսկապես"), now: S.at("toilet", "Հիմա"), tiny: S.at("toilet", "պստիկ"),
  clo: S.beat("closing"), hear: S.at("closing", "չխկոցը"), shut: S.at("closing", "փակեց"), gone: S.at("closing", "վերջացավ"),
  end: S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6,
});
type Tm = ReturnType<typeof times>;

// ---------------------------------------------------------------- the nozzle over time
const RUN: Noz = { level: -2.55, flow: 1, air: 1, mem: 0, balls: 0, drop: 0, sq: 1 };
const DONE: Noz = { level: FULL_Y, flow: 0, air: 0, mem: 1, balls: 1, drop: 1, sq: 1 };
const stateAt = (t: number, T: Tm): Noz => {
  if (t < T.hol.start - 0.05) { const k = ramp(t, T.clack, 0.1); return { ...RUN, level: FULL_Y, flow: 1 - k, air: 0, mem: k, balls: k, drop: k }; }
  if (t < T.suc.start - 0.05) return { ...RUN, level: lerp(-2.6, -2.45, clamp01((t - T.hol.start) / 13)) };
  if (t < T.cov.start - 0.05) return { ...RUN, level: lerp(-2.45, -2.2, clamp01((t - T.suc.start) / 14)), air: 1 };
  if (t < T.palm - 0.05) return { ...RUN, level: lerp(-2.2, FULL_Y, ss(T.cov.start + 0.2, T.covers + 0.7, t)), air: 1 - ramp(t, T.covers + 0.25, 0.3), mem: 0.25 * ramp(t, T.narrow2, 1.2) };
  if (t < T.cli.start - 0.05) {
    // the pin starts to rise with the sheet, waits while the balls are explained, then goes the rest of the way
    const mem = 0.12 + 0.2 * ss(T.pull, T.pull + 1.2, t) + 0.68 * ss(T.pin2 - 0.1, T.pin2 + 1.2, t);
    return { ...RUN, level: FULL_Y, air: 0, mem, balls: ss(T.slide - 0.2, T.slide + 0.5, t), drop: 0.1 * ss(T.free, T.free + 0.5, t) };
  }
  if (t < T.ear.start - 0.05) { const k = 0.1 + 0.06 * ss(T.noLean, T.noLean + 0.5, t) + 0.84 * ss(T.once - 0.05, T.once + 0.12, t); return { ...DONE, drop: k, flow: 1 - ramp(t, T.once, 0.25) }; }
  if (t < T.now - 0.3) { const k = ss(T.thinks, T.thinks + 0.12, t); return { ...RUN, level: lerp(-2.52, HALF_Y, clamp01((t - T.ear.start) / 9)), flow: 1 - k, air: 1 - ss(T.cov2 - 0.1, T.cov2 + 0.1, t), mem: k, balls: k, drop: k }; }
  if (t < T.clo.start - 0.05) return { ...RUN, level: -2.4 };
  const k = ss(T.shut + 0.95, T.shut + 1.07, t);
  return { ...RUN, level: lerp(-1.75, FULL_Y, ss(T.clo.start, T.shut + 0.4, t)), air: 1 - ramp(t, T.shut + 0.1, 0.25), flow: 1 - k, mem: k, balls: k, drop: k };
};
const LIT = { keyDir: [-2.4, 4.6, 7.2] as V3, floor: false as const, area: 5.4, light: 2.5 };
const Board: React.FC = () => <mesh position={[0, 0, -1.05]} receiveShadow><planeGeometry args={[60, 60]} /><shadowMaterial color="#4B4066" opacity={0.3} /></mesh>;
const Works: React.FC<{ t: number; T: Tm; view: View; cut?: number; guard?: number; children?: React.ReactNode }> = ({ t, T, view, cut = 1, guard = 1, children }) => {
  const n = stateAt(t, T);
  return (
    <Studio view={view} at={[0, -0.9, 0]} {...LIT} keyDir={[lerp(5.2, -2.4, cut), 4.6, lerp(5, 7.2, cut)]}>
      <Board />
      {cut > 0.02 ? <><Tank level={n.level} t={t} back={1} /><Jet level={n.level} t={t} k={n.flow} /></> : null}
      <CarSide cut={cut} />
      <Nozzle n={n} t={t} cut={cut} guard={guard} />
      {children}
    </Studio>
  );
};
const Clack: React.FC<{ a: number; at?: V3; s?: number }> = ({ a, at = [1.42, 1.15, 0.3], s = 1.1 }) => a < 0 || a > 1.3 ? null : <Arcs at={[at[0] + 0.12 * a, at[1] + 0.5 * a, at[2]]} dir={[0.25, 1, 0]} s={s * (0.5 + 0.7 * clamp01(a / 0.5))} k={clamp01((1.3 - a) / 0.6)} />;
const Snap: React.FC<{ a: number; view: View; p?: V3; size?: number; dx?: number; dy?: number }> = ({ a, view, p = [1.42, 1.5, 0.3], size = 66, dx = 0, dy = 0 }) => a < 0 || a > 1.6 ? null : <Tag p={p} view={view} dx={dx} dy={dy - 30 * clamp01(a)} on={Math.min(1.08, a / 0.1) * clamp01((1.6 - a) / 0.25)} bg={SOUND} line={SOUND} ink="#fff" size={size}>չխկ</Tag>;

// ---------------------------------------------------------------- the station (metres)
const WORKER: ToyLook = { skin: "#EDB98F", top: GREEN, legs: "#3E4A66", shoes: "#2B2530", hair: "#3A2A22", style: "short", logo: true };
const NZ: V3 = [-0.62, 0.79, 0.712];
const screen = (n: string, sub: string) => canvasMat(`pump|${n}|${sub}`, 680, 480, (g) => {
  g.fillStyle = "#1F2A3A"; g.fillRect(0, 0, 680, 480); g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#FFD98A"; g.font = `900 215px NotoArm`; g.fillText(n, 340, sub === " " ? 240 : 190, 640);
  g.fillStyle = "#D5EDE1"; g.font = "800 104px NotoArm"; g.fillText(sub, 340, 382, 640);
});
const Pump: React.FC<{ n: string; sub: string }> = ({ n, sub }) => (
  <group position={[-1.95, 0, 0.25]}>
    <RBox at={[0, 0.06, 0]} size={[1.0, 0.12, 0.7]} r={0.04} mat={clay("#C9CED8")} />
    <RBox at={[0, 0.95, 0]} size={[0.78, 1.7, 0.46]} r={0.07} mat={clay("#FFFFFF", { rough: 0.45 })} />
    <RBox at={[0, 1.86, 0]} size={[0.86, 0.26, 0.52]} r={0.08} mat={clay(GREEN, { rough: 0.45 })} />
    <RBox at={[0, 1.36, 0.215]} size={[0.72, 0.52, 0.06]} r={0.03} mat={clay("#1F2A3A")} />
    <mesh position={[0, 1.36, 0.2475]} material={screen(n, sub)}><planeGeometry args={[0.68, 0.48]} /></mesh>
    <RBox at={[0, 0.58, 0.215]} size={[0.6, 0.76, 0.05]} r={0.04} mat={clay("#E6ECF2")} />
    <RBox at={[0.4, 1.0, 0.05]} size={[0.06, 0.3, 0.16]} r={0.02} mat={clay("#3B3642")} />
  </group>
);
const Station: React.FC<{ t: number; T: Tm; n?: string; sub?: string; view: View; man?: boolean }> = ({ t, T, n = "0", sub = "ԴՐԱՄ", view, man = true }) => {
  const turn = Math.atan2(view.pos[0] - view.look[0], view.pos[2] - view.look[2]); // the mountain is far away: it stays behind the picture when the camera turns
  const u = t - T.leave + 0.75, w = walk(Math.max(0, u) * 1.2), go = u > 0, x = -0.13 + 0.95 * Math.max(0, u);
  return (
    <Studio view={view} at={[-0.4, 0.8, 0.3]} area={3.6} fog={[14, 40]} fogColor="#EAF0F6">
      <group rotation={[0, turn * 0.9, 0]}><Ararat at={[-6, -1.5, -80]} s={0.8} k={0.6} /></group>
      <Car at={[0.35, 0, 0]} color={CARC} />
      <mesh position={[-0.62, 0.776, 0.648]} material={clay("#2A3146")}><circleGeometry args={[0.066, 32]} /></mesh>
      <group position={NZ} rotation={[0, -Math.PI / 2, 0]} scale={0.1}><Nozzle n={{ ...RUN, sq: 1 }} t={t} cut={0} hose={false} /></group>
      <Seg a={[-0.62, 0.8, 1.05]} b={[-0.62, 0.8, 1.075]} r={0.025} mat={clay("#3B3642")} />
      <Tube name="sthose" pts={[[-0.62, 0.8, 1.06], [-0.64, 0.76, 1.16], [-0.8, 0.42, 1.2], [-1.12, 0.22, 1.0], [-1.42, 0.45, 0.6], [-1.53, 0.95, 0.34], [-1.56, 1.02, 0.3]]} r={0.021} mat={clay("#3B3642", { rough: 0.7 })} />
      <Pump n={n} sub={sub} />
      {man && x < 3.4 ? <Person at={[x, 0, lerp(1.06, 1.35, clamp01(u))]} yaw={go ? lerp(-Math.PI / 2, Math.PI / 2, ss(0, 0.45, u)) : -Math.PI / 2} look={WORKER}
        pose={go ? { ...w, face: { smile: 0.6 } } : { feet: [{ p: [-0.09, 0, 0.02] }, { p: [0.09, 0, -0.06] }], lean: 0.06, arms: [{ to: [-0.06, 0.8, 0.4], pole: [-1, -0.5, -0.4] }, { swing: 0, bend: 0.3, out: 0.12 }], head: { yaw: 0.35, pitch: 0.12 }, face: { smile: 0.5 } }}
        hands={go ? [] : [{ i: 0, dir: [0.05, -0.1, 1], up: [-0.2, 1, 0.1], pose: "fist" }]} /> : null}
    </Studio>
  );
};
const First: React.FC<{ t: number; T: Tm }> = ({ t, T }) => <Station t={t} T={T} n="1200" view={shotAt(t, [{ at: 0, c: [-0.55, 0.98, 0.4], h: 3.5, yaw: 0.22, pitch: 0.1 }, { at: 0, dur: 4.4, c: [-0.62, 0.95, 0.5], h: 3.0, yaw: 0.34, pitch: 0.1 }])} />;
const Outside: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cut = ramp(t, T.wire + 0.05, 0.8);
  const cam = shotAt(t, [{ at: 0, c: [0.7, -0.5, 0], h: 5.2, yaw: 1.0, pitch: 0.14 }, { at: T.leave + 0.7, dur: 2.6, c: [0.8, -0.45, 0], h: 4.7, yaw: 0.86, pitch: 0.13 }, { at: T.wire - 0.15, dur: 1.4, c: [0.05, -0.85, 0], h: 5.9, yaw: 0.0, pitch: 0.04 }, { at: T.what + 0.4, dur: 2.4, c: [0.05, -0.85, 0], h: 5.6, yaw: -0.08, pitch: 0.04 }]);
  return (
    <>
      <Works t={t} T={T} view={cam} cut={cut}><Clack a={t - T.clack} /></Works>
      <Snap a={t - T.clack} view={cam} p={[1.0, 0.95, 0.3]} dx={-300} dy={10} />
      <Tag p={[0.55, -0.35, 0.3]} view={cam} on={pop(t, T.what - 0.1)} bg={SOUND} line={SOUND} ink="#fff" size={78}>?</Tag>
    </>
  );
};
const Counter: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const k = clamp01((t - T.n5000 + 0.3) / (T.stop + 0.35 - T.n5000)), n = t > T.full - 0.15 ? "ԼԻՔԸ" : String(Math.round(k * 50) * 100);
  const cam = shotAt(t, [{ at: 0, c: [-1.85, 0.95, 0.4], h: 2.35, yaw: 0.2, pitch: 0.06 }, { at: T.cou.start, dur: 5.5, c: [-1.9, 1.0, 0.4], h: 2.15, yaw: -0.08, pitch: 0.05 }, { at: T.full + 0.35, dur: 1.5, c: [-0.66, 0.66, 0.75], h: 1.42, yaw: 0.62, pitch: 0.14 }]);
  return (
    <>
      <Station t={t} T={T} n={n} sub={n === "ԼԻՔԸ" ? " " : "ԴՐԱՄ"} view={cam} man={false} />
      <Tag x={540} y={262} on={pop(t, T.stop + 0.45) * (1 - ramp(t, T.but - 0.1, 0.25))} bg={GREEN} line={GREEN} ink="#fff" size={54}>սյունակն է կանգնեցնում</Tag>
      <Tag x={540} y={262} on={pop(t, T.noz)} bg={GREEN} line={GREEN} ink="#fff" size={54}>ատրճանակն է կանգնեցնում</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the cut-open pictures
const WHOLE = { c: [0.05, -0.85, 0] as V3, h: 5.6 }, END = { c: [-1.36, -1.6, 0] as V3, h: 2.84 }, NARROW = { c: [0.6, -0.51, 0] as V3, h: 1.82 }, CHAMBER = { c: [0.56, -0.66, 0] as V3, h: 1.75 };
const Hole: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...WHOLE, yaw: 0.12, pitch: 0.04 }, { at: T.hol.start + 0.2, dur: 1.4, ...END, yaw: 0.0, pitch: 0.04 }, { at: T.big + 0.3, dur: 6.5, ...END, h: 2.72, yaw: 0.1 }, { at: T.air - 0.1, dur: 3.2, c: [-0.35, -1.25, 0], h: 3.46, yaw: -0.06, pitch: 0.04 }]);
  const run = clamp01((t - T.air - 0.1) / 2.7), p = airAt(run);
  return (
    <>
      <Works t={t} T={T} view={cam} guard={1 - ramp(t, T.hol.start, 0.8)}>
        {run > 0 && run < 1 ? <Ball at={[p[0], p[1], 0.17]} r={0.055} mat={clay(AIRC, { emissive: AIRC, glow: 0.8 })} /> : null}
      </Works>
      <Call p={[-1.62, -1.62, 0.1]} view={cam} x={250} y={1010} on={pop(t, T.petrol - 0.1) * (1 - ramp(t, T.air - 0.2, 0.25))} bg={PETROL} size={50}>բենզին</Call>
      <Call p={PARTS.hole} view={cam} x={810} y={850} on={pop(t, T.small - 0.1) * (1 - ramp(t, T.air - 0.2, 0.25))} bg="#FFFFFF" size={50}>{t < T.in - 0.3 ? "պստիկ անցք" : "օդը՝ ներս"}</Call>
      <Tag p={[-0.32, -0.66, 0.3]} view={cam} on={pop(t, T.up + 0.6)} bg={AIRC} line={AIRC} ink="#fff" size={48}>օդ</Tag>
    </>
  );
};
const Suction: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.35, -1.25, 0], h: 3.46, yaw: -0.06, pitch: 0.04 }, { at: T.itself, dur: 1.7, ...NARROW, yaw: 0.0, pitch: 0.03 }, { at: T.fast, dur: 4.4, ...NARROW, h: 1.75, yaw: 0.1 }, { at: T.while - 0.1, dur: 1.7, c: [-0.4, -1.27, 0], h: 3.44, yaw: -0.04, pitch: 0.04 }]);
  const zoom = 1 - ramp(t, T.while - 0.2, 0.25);
  return (
    <>
      <Works t={t} T={T} view={cam} guard={0} />
      <Tag p={[0.55, 0.52, 0.3]} view={cam} on={pop(t, T.suc.start + 0.3) * (1 - ramp(t, T.itself - 0.1, 0.25))} bg={AIRC} line={AIRC} ink="#fff" size={66}>?</Tag>
      <Call p={PARTS.throat} view={cam} x={300} y={410} on={pop(t, T.narrow) * zoom} bg={PETROL} size={52}>{t < T.fast - 0.1 ? "նեղ տեղ" : t < T.press - 0.1 ? "արագ" : "ճնշումը՝ ցածր"}</Call>
      <Call p={[0.32, -0.3, 0.14]} view={cam} x={250} y={960} on={pop(t, T.pulled) * zoom} bg={AIRC} ink="#fff" size={52}>օդ</Call>
      <Tag p={[HOLE[0], HOLE[1], 0.2]} view={cam} dx={150} dy={70} on={pop(t, T.while + 1.1)} bg={AIRC} line={AIRC} ink="#fff" size={48}>բաց է</Tag>
    </>
  );
};
const Covered: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...WHOLE, h: 5.0, c: [-0.4, -0.9, 0], yaw: -0.08, pitch: 0.04 }, { at: T.cov.start + 0.3, dur: 2.2, ...END, yaw: 0.02, pitch: 0.04 }, { at: T.noair, dur: 1.6, c: [-0.22, -1.15, 0], h: 3.3, yaw: 0.06, pitch: 0.04 }]);
  return (
    <>
      <Works t={t} T={T} view={cam} guard={0} />
      <Call p={PARTS.hole} view={cam} x={800} y={650} on={pop(t, T.covers + 0.3) * (1 - ramp(t, T.noair + 0.1, 0.25))} bg="#FFFFFF" size={50}>փակ է</Call>
      <Tag p={[0.55, 0.05, 0.3]} view={cam} dy={-150} on={pop(t, T.narrow2)} bg={PETROL} size={48}>ձգում է</Tag>
    </>
  );
};
// a vacuum cleaner's hose and a palm: the same thing one can feel
const Palm: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const near = ss(T.palm + 0.1, T.palm + 1.3, t), on = ss(T.palm + 1.2, T.palm + 1.4, t), tug = on * 0.05 * Math.sin((t - T.palm) * 5) * ss(T.stick - 0.8, T.stick, t), pullOff = tug;
  const cam = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 3.0, yaw: -0.5, pitch: 0.14 }, { at: T.palm - 0.1, dur: 4.6, c: [0.02, -0.07, 0], h: 2.6, yaw: -0.28, pitch: 0.12 }]);
  const hx = lerp(-1.05, -0.17, near) - pullOff;
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.6} floor={false}>
        <mesh position={[0, 0, -1.5]} receiveShadow><planeGeometry args={[40, 40]} /><shadowMaterial color="#4B4066" opacity={0.17} /></mesh>
        <group position={[-pullOff, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0.2, 0, 0]} material={clay("#3B3642", { rough: 0.5 })} castShadow><cylinderGeometry args={[0.3, 0.3, 0.42, 48, 1, true]} /></mesh>
          <mesh rotation={[0, Math.PI / 2, 0]} position={[0, 0, 0]} material={clay("#59516A", { rough: 0.5 })} castShadow><torusGeometry args={[0.285, 0.04, 14, 48]} /></mesh>
          <mesh rotation={[0, -Math.PI / 2, 0]} position={[0.015, 0, 0]} material={clay("#17141C")}><circleGeometry args={[0.285, 48]} /></mesh>
          {Array.from({ length: 11 }, (_, i) => { const a = i / 10, x = 0.42 + a * 1.25, y = -0.42 * a * a * a; return <mesh key={i} position={[x, y, 0]} rotation={[0, Math.PI / 2, -0.9 * a * a]} material={clay(i % 2 ? "#8C84A0" : "#A29BB4", { rough: 0.5 })} castShadow><torusGeometry args={[0.2, 0.085, 14, 40]} /></mesh>; })}
        </group>
        <BigHand at={[hx, -0.02, 0]} d={[0, 1, 0.12]} n={[1, 0, 0]} s={0.86} cuff="#F08A5D" />
        <Streaks t={t} n={22} seed="vac" path={(i, u) => { const a = rnd(`va${i}`) * 6.28, r = lerp(0.75, 0.18, u ** 0.7) * (0.5 + 0.5 * rnd(`vr${i}`)); return [lerp(-0.85, 0.08, u), Math.cos(a) * r, Math.sin(a) * r]; }} speed={1.2} du={0.13} r={0.012} mat={clay(AIRC, { emissive: AIRC, glow: 0.3 })} k={1 - on} />
        {on > 0.1 ? [-1, 1].map((s) => <Arcs key={s} at={[-0.1, s * 0.62, 0.35]} dir={[0, s, 0.1]} s={0.001} k={0} />) : null}
      </Studio>
      <Tag x={540} y={300} on={pop(t, T.stick - 0.1)} bg={AIRC} line={AIRC} ink="#fff" size={58}>օդն էլ չի գալիս</Tag>
    </>
  );
};
const Trip: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.6, -0.5, 0], h: 2.7, yaw: -0.08, pitch: 0.03 }, { at: T.tri.start, dur: 1.8, ...CHAMBER, yaw: 0.02, pitch: 0.03 }, { at: T.around, dur: 1.2, c: [0.56, -0.74, 0], h: 1.42, yaw: 0.1, pitch: 0.05 }, { at: T.hold + 0.8, dur: 3, c: [0.56, -0.74, 0], h: 1.36, yaw: -0.06, pitch: 0.04 }, { at: T.free - 0.6, dur: 1.4, ...CHAMBER, h: 1.7, yaw: 0.02 }]);
  const off = 1 - ramp(t, T.around - 0.3, 0.25), off2 = 1 - ramp(t, T.free - 0.5, 0.25);
  return (
    <>
      <Works t={t} T={T} view={cam} guard={0} />
      <Call p={[0.36, -0.42, 0.14]} view={cam} x={230} y={720} on={pop(t, T.sheet) * off} bg={SHEET} ink="#fff" size={52}>թաղանթ</Call>
      <Call p={[0.55, -0.62, 0.14]} view={cam} x={850} y={860} on={pop(t, T.pin) * off} bg={SHEET} ink="#fff" size={52}>ձողիկ</Call>
      <Call p={PARTS.ball} view={cam} x={850} y={620} on={pop(t, T.balls) * off2} bg="#FFFFFF" size={52}>գնդիկ</Call>
      <Call p={PARTS.post} view={cam} x={240} y={1130} on={pop(t, T.post - 0.4)} bg={POST} ink="#fff" size={52}>{t < T.free - 0.1 ? "հենարան" : "ազատ է"}</Call>
    </>
  );
};
const Click: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [1.45, -0.62, 0], h: 3.7, yaw: 0.1, pitch: 0.04 }, { at: T.cli.start, dur: 3.4, c: [1.45, -0.6, 0], h: 3.45, yaw: -0.04, pitch: 0.04 }, { at: T.chk + 0.3, dur: 2.2, c: [0.6, -0.8, 0], h: 5.0, yaw: 0.08, pitch: 0.04 }]);
  const shake = t > T.once && t < T.once + 0.35 ? 0.02 * Math.sin((t - T.once) * 70) * (1 - (t - T.once) / 0.35) : 0;
  const v = { ...cam, look: [cam.look[0], cam.look[1] + shake, cam.look[2]] as V3 };
  return (
    <>
      <Works t={t} T={T} view={v}><Clack a={t - T.chk + 0.05} /></Works>
      <Call p={[2.55, -1.3, 0.12]} view={v} x={790} y={760} on={pop(t, T.pressed - 0.3) * (1 - ramp(t, T.spring - 0.2, 0.25))} bg={POST} ink="#fff" size={48}>լծակ</Call>
      <Call p={[1.35, 0.55, 0.14]} view={v} x={800} y={430} on={pop(t, T.spring) * (1 - ramp(t, T.chk - 0.2, 0.2))} bg="#FFFFFF" size={48}>{t < T.valve - 0.2 ? "զսպանակ" : "փականը փակ է"}</Call>
      <Snap a={t - T.chk + 0.05} view={v} size={78} />
    </>
  );
};
const Early: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...WHOLE, h: 5.5, yaw: 0.1, pitch: 0.04 }, { at: T.ear.start, dur: 5, ...WHOLE, h: 5.1, yaw: -0.06, pitch: 0.04 }, { at: T.one - 0.4, dur: 1.4, ...END, yaw: 0.04, pitch: 0.04 }, { at: T.back - 0.6, dur: 2, ...END, h: 2.72, yaw: -0.04 }, { at: T.thinks - 0.35, dur: 0.9, ...WHOLE, h: 5.0, yaw: 0.05, pitch: 0.04 }]);
  const k = t < T.back - 0.25 ? 0 : t < T.cov2 + 0.2 ? clamp01((t - T.back + 0.25) / 0.85) : 1 + 0.999 * clamp01((t - T.cov2 - 0.75) / 0.8);
  return (
    <>
      <Works t={t} T={T} view={cam} guard={during(t, -99, T.one - 0.2, 0.4) + ramp(t, T.thinks - 0.1, 0.4)}><Splash level={HALF_Y} k={k} /><Clack a={t - T.thinks - 0.08} /></Works>
      <Tag p={[-2.05, -2.75, 0.3]} view={cam} dy={70} on={pop(t, T.half - 0.2) * (1 - ramp(t, T.one - 0.5, 0.25))} bg="#FFFFFF" size={46}>կիսատ</Tag>
      <Call p={PARTS.hole} view={cam} x={810} y={850} on={pop(t, T.comes - 0.4) * (1 - ramp(t, T.thinks - 0.45, 0.2))} bg="#FFFFFF" size={50}>{t < T.cov2 - 0.05 ? "օդ կա՞" : "օդ չկա"}</Call>
      <Snap a={t - T.thinks - 0.08} view={cam} size={78} />
    </>
  );
};

// ---------------------------------------------------------------- the toilet and the barrel (metres)
const WATERC = "#4FB3E8", MAN: ToyLook = { skin: "#F2C6A0", top: "#8C5A3C", legs: "#5B5566", shoes: "#2B2530", hair: "#6B4A32", style: "short", logo: true };
const box = (at: V3, size: V3, mat: THREE.Material, r = 0.02) => <RBox at={at} size={size} r={r} mat={mat} />;
const Toilet: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.28, 1.05, 0], h: 2.75, yaw: 0.16, pitch: 0.08 }, { at: T.toi.start, dur: 5, c: [0.24, 1.08, 0], h: 2.5, yaw: 0.02, pitch: 0.08 }, { at: T.cist - 0.1, dur: 1.4, c: [-0.2, 1.56, 0], h: 1.3, yaw: 0.06, pitch: 0.05 }]);
  const fill = ss(T.cist - 0.3, T.shuts + 0.35, t), y0 = 1.13, w = lerp(1.24, 1.57, fill), arm = Math.atan2(w + 0.03 - 1.66, 0.5), tap = 1 - ss(T.shuts - 0.1, T.shuts + 0.35, t);
  const por = clay("#FFFFFF", { rough: 0.3, coat: 0.6 }), px = -0.63, fx = px + Math.cos(arm) * 0.55, fy = 1.66 + Math.sin(arm) * 0.55;
  return (
    <>
      <Studio view={cam} at={[0.2, 0.9, 0]} area={2.4} fog={[8, 20]}>
        <RBox at={[0, 2.5, -0.5]} size={[8, 5.0, 0.1]} r={0.02} mat={clay("#D9E8E4", { rough: 0.9 })} />
        <RBox at={[0, 0.55, -0.44]} size={[8, 1.1, 0.04]} r={0.01} mat={clay("#A9CFC6", { rough: 0.6 })} />
        {/* the bowl */}
        <Lathe at={[-0.2, 0, 0.1]} name="fnbowl" pts={[[0, 0], [0.17, 0.0], [0.15, 0.12], [0.17, 0.24], [0.26, 0.38], [0.28, 0.43], [0.23, 0.44], [0, 0.43]]} scale={[1, 1, 1.25]} mat={por} />
        <Lathe at={[-0.2, 0.44, 0.1]} name="fnseat" pts={[[0, 0], [0.28, 0], [0.3, 0.02], [0.28, 0.04], [0, 0.045]]} scale={[1, 1, 1.25]} mat={clay("#C98B55", { rough: 0.5 })} />
        <Seg a={[-0.2, 0.42, -0.28]} b={[-0.2, 1.1, -0.28]} r={0.045} mat={por} />
        {/* the tank on the wall, its front taken away */}
        {box([-0.2, 1.42, -0.42], [1.0, 0.68, 0.04], por)}{box([-0.2, 1.1, -0.27], [1.0, 0.05, 0.34], por)}{box([-0.68, 1.42, -0.27], [0.05, 0.68, 0.34], por)}{box([0.28, 1.42, -0.27], [0.05, 0.68, 0.34], por)}
        <RBox at={[-0.2, (y0 + w) / 2, -0.26]} size={[0.9, w - y0, 0.28]} r={0.015} mat={gloss(WATERC, { rough: 0.12 })} />
        {/* the tap, the arm and the float */}
        <Seg a={[-0.98, 1.66, -0.25]} b={[-0.56, 1.66, -0.25]} r={0.03} mat={metal("#C9A24B")} />
        <Seg a={[-0.56, 1.66, -0.25]} b={[-0.56, 1.6, -0.25]} r={0.028} mat={metal("#C9A24B")} />
        {tap > 0.03 ? <Seg a={[-0.56, 1.58, -0.23]} b={[-0.56, w, -0.23]} r={0.02 * tap + 0.002} mat={gloss(WATERC, { rough: 0.1 })} /> : null}
        <Seg a={[px, 1.68, -0.16]} b={[fx, fy, -0.16]} r={0.014} mat={metal("#C9A24B")} />
        <Ball at={[fx, fy, -0.16]} r={0.095} mat={gloss("#E98A3A")} />
        <Person at={[0.98, 0, 0.12]} yaw={-0.95} look={MAN} pose={{ feet: [{ p: [-0.09, 0, 0.03] }, { p: [0.1, 0, -0.03] }], arms: [{ to: [0.06, 1.22, 0.24], pole: [-0.7, -0.8, 0.1] }, { to: [-0.08, 0.98, 0.2], pole: [1, -0.4, 0] }], head: { yaw: 0.1, pitch: -0.12, roll: 0.06 * Math.sin(t * 1.3) }, face: { smile: 0.35, brow: 0.5, eyes: 1.1 } }} hands={[{ i: 0, dir: [0.1, 1, 0.1], up: [0, 0, 1], pose: "fist" }]} />
      </Studio>
      <Tag p={[1.0, 1.95, 0.12]} view={cam} on={pop(t, T.found) * (1 - ramp(t, T.cist - 0.2, 0.2))} bg={SOUND} line={SOUND} ink="#fff" size={74}>!</Tag>
      <Call p={[fx, fy, -0.1]} view={cam} x={800} y={520} on={pop(t, T.lifts + 0.2)} bg="#E98A3A" size={52}>լողան</Call>
      <Tag p={[-0.56, 1.62, -0.2]} view={cam} dx={10} dy={-120} on={pop(t, T.shuts + 0.35)} bg="#FFFFFF" size={48}>փակ է</Tag>
    </>
  );
};
const Barrel: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.05, 0.78, 0], h: 1.95, yaw: 0.14, pitch: 0.1 }, { at: T.his, dur: 3.6, c: [0.05, 0.8, 0], h: 1.75, yaw: -0.08, pitch: 0.1 }]);
  const k = ss(T.barrels - 0.4, T.had + 0.6, t), lv = lerp(0.2, 0.66, k), up = ss(0.5, 0.6, lv - 0.02), fl = Math.max(0.5, lv), on = 1 - ss(0.62, 0.655, lv);
  const wood = clay("#B98352", { rough: 0.8 }), hoop = metal("#6F7888");
  const stave = (a: number) => { const pts: V3[] = [[0.33, 0.03, 0], [0.385, 0.25, 0], [0.4, 0.42, 0], [0.385, 0.6, 0], [0.33, 0.82, 0]]; return pts.map(([r, y]): V3 => [r * Math.sin(a), y, r * Math.cos(a)]); };
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={1.9} fog={[7, 18]}>
        {/* the back half of a barrel */}
        {Array.from({ length: 15 }, (_, i) => { const a = Math.PI / 2 + ((i + 0.5) / 15) * Math.PI; return <Tube key={i} name={`stv${i}`} pts={stave(a)} r={0.043} mat={clay(i % 2 ? "#B98352" : "#A87446", { rough: 0.8 })} />; })}
        {[[0.12, 0.375], [0.72, 0.385]].map(([y, r]) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={hoop} castShadow><torusGeometry args={[r + 0.03, 0.016, 10, 40, Math.PI]} /></mesh>)}
        <mesh position={[0, 0.02, 0]} rotation={[0, 0, 0]} material={wood} receiveShadow><cylinderGeometry args={[0.35, 0.35, 0.04, 40, 1, false, Math.PI / 2, Math.PI]} /></mesh>
        <mesh position={[0, 0.04 + (lv - 0.04) / 2, 0]} material={gloss(PETROL, { rough: 0.2 })} castShadow><cylinderGeometry args={[0.352, 0.34, lv - 0.04, 48, 1, false, Math.PI / 2, Math.PI]} /></mesh>
        <mesh position={[0, 0.04 + (lv - 0.04) / 2, 0.001]} material={gloss(PETROL, { rough: 0.2 })}><planeGeometry args={[0.7, lv - 0.04]} /></mesh>
        {/* pipe, float on it, the rod up to the handle */}
        <Seg a={[0, 1.12, 0.03]} b={[0, 0.42, 0.03]} r={0.036} mat={metal("#AEB7C4")} />
        <Seg a={[0, 1.12, 0.03]} b={[0.62, 1.3, 0.03]} r={0.05} mat={clay(GREEN, { rough: 0.45 })} />
        <Tube name="blhose" pts={[[0.6, 1.295, 0.03], [0.8, 1.32, 0], [1.0, 1.1, -0.05], [1.12, 0.6, -0.1], [1.2, 0.04, -0.15]]} r={0.035} mat={clay("#3B3642")} />
        {on > 0.03 ? <Seg a={[0, 0.4, 0.03]} b={[0, lv - 0.01, 0.03]} r={0.024 * on + 0.001} mat={gloss(PETROL)} /> : null}
        <mesh position={[0, fl, 0.03]} material={gloss("#E98A3A")} castShadow><cylinderGeometry args={[0.13, 0.13, 0.085, 36]} /></mesh>
        <Seg a={[0.085, fl, 0.1]} b={[0.085, fl + 0.6, 0.1]} r={0.01} mat={metal("#C9A24B")} />
        <Seg a={[0.03, 1.02 + 0.02 * up, 0.09]} b={[0.5, 0.98 + 0.12 * up, 0.09]} r={0.02} mat={clay(POST)} />
      </Studio>
      <Call p={[0.1, fl, 0.12]} view={cam} x={800} y={800} on={pop(t, T.had)} bg="#E98A3A" size={52}>լողան</Call>
      <Tag x={540} y={300} on={pop(t, T.his + 0.3)} bg="#FFFFFF" size={54}>1943 թ.</Tag>
    </>
  );
};
const Today: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...WHOLE, h: 4.6, c: [-0.6, -0.95, 0], yaw: -0.1, pitch: 0.04 }, { at: T.now - 0.2, dur: 3.2, ...END, yaw: 0.05, pitch: 0.04 }]);
  return <><Works t={t} T={T} view={cam} guard={0} /><Call p={PARTS.hole} view={cam} x={810} y={850} on={pop(t, T.tiny)} bg="#FFFFFF" size={50}>պստիկ անցք</Call></>;
};
const Close: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...WHOLE, h: 5.4, yaw: 0.12, pitch: 0.04 }, { at: T.clo.start, dur: 5.6, ...WHOLE, h: 5.0, yaw: -0.06, pitch: 0.04 }]);
  const a = t - T.shut - 1.0;
  return <><Works t={t} T={T} view={cam}><Clack a={a} at={[1.42, 0.98, 0.3]} s={0.001} /></Works><Snap a={a} view={cam} p={[1.42, 1.0, 0.3]} dx={-10} dy={64} size={60} /></>;
};

const HOOK = "Ոչ լար, ոչ սենսոր.|որտեղի՞ց գիտի", LAST = "Բենզինը փակեց անցքը,|օդը վերջացավ";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end;
  const plan: [number, React.FC<{ t: number; T: Tm }>][] = [[-1, First], [T.leave + 0.75, Outside], [T.cou.start - 0.05, Counter], [T.hol.start - 0.05, Hole], [T.suc.start - 0.05, Suction], [T.cov.start - 0.05, Covered], [T.palm - 0.05, Palm], [T.tri.start - 0.05, Trip],
    [T.cli.start - 0.05, Click], [T.ear.start - 0.05, Early], [T.toi.start - 0.05, Toilet], [T.his - 0.1, Barrel], [T.now - 0.3, Today], [T.clo.start - 0.05, Close], [end + 0.25, First]];
  const smoothCut = [T.suc.start - 0.05]; // the same picture goes on
  const dip = Math.max(...plan.slice(1).filter(([c]) => !smoothCut.includes(c)).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#F1EDF7", opacity: clamp01(dip) }} />
      {t < T.cou.start ? <Title text={HOOK} on={1 - ramp(t, T.cou.start - 0.35, 0.3)} /> : null}
      {t > T.shut - 0.3 && t < end + 0.3 ? <Title text={LAST} on={ramp(t, T.shut - 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={64} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.clack, name: "click", gain: 0.5 }, { t: T.wire, name: "swish" }, { t: T.stop + 0.35, name: "ding" }, { t: T.full + 0.3, name: "whoosh" }, { t: T.small, name: "pop" }, { t: T.itself + 0.2, name: "swish" }, { t: T.covers + 0.3, name: "pluck1" },
    { t: T.palm + 1.3, name: "thud" }, { t: T.sheet, name: "pluck1" }, { t: T.pin, name: "pluck2" }, { t: T.balls, name: "pluck3" }, { t: T.slide + 0.2, name: "tick" }, { t: T.once, name: "click", gain: 0.5 }, { t: T.chk, name: "click", gain: 0.5 },
    { t: T.back, name: "whoosh" }, { t: T.thinks + 0.08, name: "click", gain: 0.5 }, { t: T.found, name: "ding" }, { t: T.tiny, name: "pop" }, { t: T.shut + 1.0, name: "click", gain: 0.5 }, { t: T.gone + 0.7, name: "chime" },
  ];
};
export const FUEL_NOZZLE: StudioDef = { id: "FuelNozzle3D", short: "fuel_nozzle", page: ["#F6F3FA", "#CFC5E0"], raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
