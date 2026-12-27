// "How does a ship climb a hill?" (ship_uphill): water runs down by itself and lifts the ship; two tubs on a wheel balance because a boat pushes out its own weight in water.
// The locks and the wheel come from parts/canal.tsx, each drawn from one number. Colours: red = what is lifted, blue = water, yellow = gates and valves, green = the hill, pale stone = what is built.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/ship_uphill.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, Puff, RBox, Seg, Studio, Tag, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { StudioProps, View } from "./studio";
import { Inst, keep, rnd } from "./parts/air";
import { ss } from "./parts/bighand";
import { AX, BOAT_D, Boat, DEEP, FULL, GATE, HillFront, LC, LH, SAIL, SHIP, SHUT, STONE, Ship, Stairs, WATER, WR, WZ, Water, Wheel, climbAt, tubAt, wayY } from "./parts/canal";
import type { Climb } from "./parts/canal";
import { EndRoom } from "./parts/endroom";
import { BX, Built, CY, build } from "./parts/merge";
import type { Part } from "./parts/merge";
import { withFont } from "./parts/paint";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  but: S.at("hook", "Բայց"), how: S.at("hook", "Բա", 1),
  sta: S.beat("stairs"), cut: S.at("stairs", "Արի"), each: S.at("stairs", "Ամեն"), gates: S.at("stairs", "դարպասներ"), name: S.at("stairs", "շլյուզ"), or: S.at("stairs", "ջրի"),
  cha: S.beat("chamber"), shut: S.at("chamber", "հետևի"), pipe: S.at("chamber", "խողովակ"), pours: S.at("chamber", "գալիս"), rises: S.at("chamber", "Ջուրը"), equal: S.at("chamber", "Երբ"), opens: S.at("chamber", "առջևի"), open2: S.at("chamber", "բացվում", 1),
  nop: S.beat("nopump"), itself: S.at("nopump", "Ջուրն"), hence: S.at("nopump", "հենց"),
  pan: S.beat("panama"), three: S.at("panama", "3"), giant: S.at("panama", "Հսկա"), m26: S.at("panama", "26"), sails: S.at("panama", "լողում"), other: S.at("panama", "մյուս"),
  cos: S.beat("cost"), litres: S.at("cost", "200"), pools: S.at("cost", "80"), sea: S.at("cost", "Ու"), sea2: S.at("cost", "ծովն"),
  whe: S.beat("wheel"), scot: S.at("wheel", "Շոտլանդիայում"), y2002: S.at("wheel", "2002"), ends: S.at("wheel", "Երկու"), tubs: S.at("wheel", "տաշտեր"), boat: S.at("wheel", "Նավակը"), into: S.at("wheel", "մեջ"), lifts: S.at("wheel", "վերև"),
  rid: S.beat("riddle"), only: S.at("riddle", "միայն"), withb: S.at("riddle", "մյուսում"), which: S.at("riddle", "Քո"), heavier: S.at("riddle", "ծանր"),
  bal: S.beat("balance"), enters: S.at("balance", "Երբ"), part: S.at("balance", "ջրի"), same: S.at("balance", "ճիշտ"), ten: S.at("balance", "10", 0), ten2: S.at("balance", "10", 1), still: S.at("balance", "Դրա"),
  tur: S.beat("turn"), easy: S.at("turn", "շատ"), half: S.at("turn", "Կես"), kettles: S.at("turn", "8"), up: S.at("turn", "Ու"), m24: S.at("turn", "24"),
  sev: S.beat("sevan"), high: S.at("sevan", "Լիճը"), m1900: S.at("sevan", "1900"), stack: S.at("sevan", "Իրար"), n73: S.at("sevan", "73"), van: S.at("sevan", "Մարշրուտկայով"),
  clo: S.beat("closing"), floats: S.at("closing", "պարզապես"), work: S.at("closing", "գործը"),
  end: S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };
const SKY = "#DCEFF7";
const Day: React.FC<Partial<StudioProps> & { view: View; children: React.ReactNode }> = ({ children, ...p }) => <Studio at={[2.4, 0.6, 0]} area={6} floor={false} bg={SKY} keyDir={[-4.2, 8, 7]} light={2.5} fog={[6, 26]} fogColor={SKY} {...p}>{children}</Studio>;
const Cloud: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}>{[[0, 0, 0.34], [0.38, -0.06, 0.26], [-0.38, -0.07, 0.25], [0.12, 0.17, 0.24]].map(([x, y, r], i) => <Ball key={i} at={[x, y, 0]} r={[r * 1.15, r * 0.8, r * 0.7]} mat={clay("#FFFFFF", { rough: 1, emissive: "#FFFFFF", glow: 0.25 })} shadow={false} />)}</group>;
const Hills: React.FC<{ z?: number }> = ({ z = -9 }) => <>{[[-5, 0.4, 3.6, "#B7D692"], [6.5, 1.6, 4.4, "#A9CB84"], [1.5, 1.2, 3.8, "#C3DDA1"]].map(([x, y, r, c], i) => <Ball key={i} at={[x as number, (y as number) - 1.4, z - i]} r={[r as number, (r as number) * 0.62, 1.2]} mat={clay(c as string, { rough: 1 })} shadow={false} />)}</>;

// ---------------------------------------------------------------- the hill and the stairs inside it
const HILL = { c: [2.2, 0.75, 0] as V3, h: 4.3, yaw: -0.42, pitch: 0.1 };
const Opening: React.FC<ShotP> = ({ t, T }) => {
  const down = ss(T.cut + 0.1, T.cut + 1.9, t), p = lerp(1.2, 2.9, clamp01((t - T.cut - 0.6) / (T.sta.end - T.cut - 0.4))), c = climbAt(p);
  // from outside the ship slides up the slope; when the hill opens it stands level in its basin
  const flat = ss(T.cut + 0.15, T.cut + 0.75, t), hx = lerp(0.75, 2.45, clamp01(t / (T.cut + 0.75))), sx = lerp(hx, c.x, flat), sy = lerp(wayY(hx), c.y, flat), nod = 0.03 * Math.sin(t * 2.1) * (1 - flat);
  const cam = shotAt(t, [{ at: 0, ...HILL, c: [1.35, 0.42, 0], h: 3.0 }, { at: 0.01, dur: T.cut, ...HILL, c: [2.0, 0.62, 0], h: 3.3, yaw: -0.32 }, { at: T.cut, dur: 3, ...HILL, h: 4.5, c: [2.25, 0.55, 0], yaw: -0.36, pitch: 0.16 }, { at: T.each + 1, dur: 4, ...HILL, h: 4.3, c: [2.25, 0.6, 0], yaw: -0.22, pitch: 0.14 }]);
  return (
    <>
      <Day view={cam}><Hills /><Cloud at={[0.4, 3.3 + 0.02 * Math.sin(t), -4]} /><Cloud at={[4.6 - 0.03 * t, 4.0, -5]} s={1.2} />
        <Stairs c={c} t={t} drain={-1} gates={ss(0.04, 0.3, down)} ship={false}><Ship at={[sx, sy, 0]} tilt={0.3 * (1 - flat) + nod} /><HillFront down={down} /></Stairs></Day>
      {[0, 1, 2].map((i) => <Tag key={i} p={[(i + 0.5) * LC, i * LH - DEEP - 0.42, WZ]} view={cam} on={pop(t, T.each + 0.3 + 0.35 * i) * (1 - ramp(t, T.sta.end - 0.1, 0.2))} size={52}>{i + 1}</Tag>)}
      <Tag x={540} y={262} on={pop(t, T.name)} bg="#FFD43B" size={60}>շլյուզ</Tag>
    </>
  );
};
// one basin, close: the times of the words set the ship's place, the gate and the level
const chamberP = (t: number, T: Tm) => {
  const k: [number, number][] = [[T.cha.start - 0.1, -0.12], [T.shut + 0.2, SAIL], [T.shut + 1.6, SHUT], [T.pipe + 0.3, SHUT], [T.equal + 1.6, FULL], [T.opens - 0.1, FULL], [T.open2 + 0.5, 1], [T.nop.start + 0.3, 1.02]];
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
  return k[k.length - 1][1];
};
const CHAM = { c: [0.88, 0.12, 0] as V3, h: 2.25, yaw: -0.4, pitch: 0.17 };
const Chamber: React.FC<ShotP> = ({ t, T }) => {
  const c = climbAt(chamberP(t, T)), cam = shotAt(t, [{ at: 0, ...CHAM, c: [0.3, 0.1, 0], h: 2.7, yaw: -0.55 }, { at: T.cha.start, dur: T.shut - T.cha.start + 1, ...CHAM }, { at: T.pipe - 0.6, dur: 1.4, ...CHAM, c: [1.2, 0.02, 0], h: 2.05, yaw: -0.24, pitch: 0.1 }, { at: T.rises + 0.4, dur: 3.5, ...CHAM, c: [1.0, 0.22, 0], h: 2.25, yaw: -0.3, pitch: 0.14 }]);
  const eq = during(t, T.equal + 1.3, T.nop.start, 0.3);
  return (
    <>
      <Day view={cam} at={[1, 0.2, 0]} area={3.6}><Hills /><Stairs c={c} t={t} drain={-1}>
        {eq > 0.02 ? <RBox at={[LC, LH + 0.004, WZ + 0.012]} size={[LC * 1.7, 0.022, 0.012]} r={0.005} mat={gloss("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} /> : null}
      </Stairs></Day>
      <Tag x={540} y={262} on={during(t, T.equal + 1.5, T.nop.start, 0.25)} size={52}>մակարդակը նույնն է</Tag>
    </>
  );
};
const NoPump: React.FC<ShotP> = ({ t, T }) => {
  const p = lerp(1.2, 1.92, clamp01((t - T.nop.start) / (T.nop.end + 0.5 - T.nop.start))), c = climbAt(p), a = pop(t, T.itself + 0.5), b = pop(t, T.hence + 0.4);
  const cam = shotAt(t, [{ at: 0, c: [2.55, 0.75, 0], h: 3.0, yaw: -0.3, pitch: 0.12 }, { at: T.nop.start, dur: 5, c: [2.6, 0.78, 0], h: 2.7, yaw: -0.16, pitch: 0.1 }]);
  return (
    <Day view={cam}><Hills /><Stairs c={c} t={t} drain={-1}>
      <Arrow3 a={[2.5 * LC, 3 * LH - 0.02, WZ + 0.1]} d={[0, -0.66, 0]} color="#1F6FB2" k={a} r={0.045} />
      <Arrow3 a={[1.5 * LC - 0.72, LH - 0.2, WZ + 0.1]} d={[0, 0.8, 0]} color={SHIP} k={b} r={0.045} />
    </Stairs></Day>
  );
};

// ---------------------------------------------------------------- Panama
const LAKE = 1.7;
const Panama: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.pan.start) / (T.sails - 0.2 - T.pan.start)), v = clamp01((t - T.sails + 0.2) / (T.pan.end + 0.6 - T.sails + 0.2)), over = 6 * LC + 2 * LAKE - 0;
  // up on the near side; then over the lake; then down the far stairs, which are the same stairs mirrored and run backwards
  const pUp = lerp(0.5, 3.05, u), c = climbAt(pUp), lakeX = lerp(c.x, 3 * LC + 2 * LAKE + 0.4, ss(0, 0.62, v)), pd = v < 0.6 ? 3 : lerp(3, 1.7, (v - 0.6) / 0.4), d = climbAt(pd), onDown = v >= 0.6;
  const shipAt: V3 = u < 1 ? [c.x, c.y, 0] : onDown ? [over - d.x, d.y, 0] : [Math.min(lakeX, over - climbAt(3).x), 3 * LH, 0];
  const cam = shotAt(t, [{ at: 0, c: [2.4, 0.7, 0], h: 4.6, yaw: -0.75, pitch: 0.16 }, { at: T.pan.start, dur: T.sails - T.pan.start, c: [2.8, 0.85, 0], h: 4.4, yaw: -0.6, pitch: 0.15 }, { at: T.sails - 0.2, dur: 3.4, c: [6.3, 0.75, 0], h: 6.8, yaw: -0.8, pitch: 0.2 }]);
  const r = ramp(t, T.giant, 1.0) * (1 - ramp(t, T.sails + 1.3, 0.3));
  return (
    <>
      <Day view={cam} at={[5, 0.5, 0]} area={9} fog={[10, 40]}>
        <Hills z={-14} />
        <Stairs c={c} t={t} drain={-1} lake={LAKE} ship={false} />
        <group position={[over, 0, 0]} scale={[-1, 1, 1]}><Stairs c={d} t={t} drain={-1} lake={LAKE} ship={false} /></group>
        <Ship at={shipAt} />
        {r > 0.02 ? <><RBox at={[3 * LC + 0.12, 0.75 * r, WZ + 0.2]} size={[0.06, Math.max(0.02, Math.round(150 * r) / 100), 0.05]} r={0.008} mat={clay("#2E2933")} />{[0, 1.5 * r].map((y, i) => <RBox key={i} at={[3 * LC + 0.12, y, WZ + 0.2]} size={[0.3, 0.05, 0.05]} r={0.01} mat={clay("#2E2933")} />)}</> : null}
      </Day>
      <Tag p={[3 * LC + 0.12, 0.72, WZ + 0.2]} view={cam} dx={-20} on={pop(t, T.m26 - 0.3) * (1 - ramp(t, T.sails + 1.3, 0.25))} bg="#FFD43B" size={64}>26 մ</Tag>
      <Tag x={540} y={262} on={pop(t, T.pan.start + 0.5)} size={56}>Պանամա</Tag>
    </>
  );
};

// ---------------------------------------------------------------- 200 million litres: 80 Olympic pools beside a ship of the same scale (1 = 100 m)
const Pools: React.FC<ShotP> = ({ t, T }) => {
  const n = 80 * clamp01((t - T.litres + 0.3) / Math.max(1.5, T.pools + 1.4 - T.litres)), cam = shotAt(t, [{ at: 0, c: [0.35, 0, 0.9], h: 5.6, yaw: 0.35, pitch: 0.62 }, { at: T.cos.start, dur: T.sea - T.cos.start, c: [0.1, 0, 0], h: 6.3, yaw: 0.16, pitch: 0.78 }]);
  const at = (i: number): V3 => [-1.75 + (i % 8) * 0.335, 0, 2.9 - Math.floor(i / 8) * 0.64], q = new THREE.Quaternion();
  const water = Array.from({ length: 80 }, (_, i) => { const k = clamp01(n - i), p = at(i); return new THREE.Matrix4().compose(new THREE.Vector3(p[0], 0.045, p[2]), q, new THREE.Vector3(0.235 * k + 1e-4, 0.03, 0.485 * k + 1e-4)); });
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={5.4} floor={false} bg="#E9D9BF" keyDir={[-4, 9, 4]} light={2.4}>
        <RBox at={[0, -0.1, 0]} size={[30, 0.2, 30]} r={0.02} mat={clay("#F1E3CB", { rough: 0.95 })} />
        <Inst geo={BX(0.28, 0.07, 0.54, 0.02)} mat={clay("#FFFFFF")} ms={Array.from({ length: 80 }, (_, i) => new THREE.Matrix4().setPosition(...at(i)))} shadow />
        <Inst geo={BX(0.24, 0.012, 0.49)} mat={clay("#C9D3DA")} ms={Array.from({ length: 80 }, (_, i) => { const p = at(i); return new THREE.Matrix4().setPosition(p[0], 0.032, p[2]); })} />
        <Inst geo={BX(1, 1, 1)} mat={gloss(WATER, { rough: 0.1, coat: 1 })} ms={water} />
        <RBox at={[1.72, -0.05, 0]} size={[1.0, 0.14, 7.2]} r={0.03} mat={gloss(WATER, { rough: 0.15 })} shadow={false} />
        <group position={[1.72, 0.03, 0.02 * Math.sin(t)]} rotation={[0, Math.PI / 2, 0]} scale={[3.15, 2.2, 1.35]}><Ship at={[0, 0.06, 0]} /></group>
      </Studio>
      <Tag x={540} y={262} on={pop(t, T.litres)} bg="#BFE3F7" size={58}>≈ 200 000 000 լիտր</Tag>
    </>
  );
};
// the last basin empties into the sea
const ToSea: React.FC<ShotP> = ({ t, T }) => {
  const f = ss(T.sea + 0.1, T.cos.end + 0.5, t), c: Climb = { x: 0, y: 0, lv: [LH * (1 - f), LH * 2, LH * 3], gate: [0, 0, 0, 0], fill: -1, flow: 0 }, on = during(t, T.sea, T.cos.end + 0.7, 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0.3, 0.1, 0], h: 3.0, yaw: -0.4, pitch: 0.18 }, { at: T.sea, dur: 4, c: [0.0, 0.05, 0], h: 2.7, yaw: -0.28, pitch: 0.15 }]);
  return (
    <>
      <Day view={cam} at={[0.5, 0.2, 0]} area={3.6}><Hills /><Stairs c={c} t={t} drain={on} ship={false}><Arrow3 a={[-0.4, 0.3, WZ + 0.1]} d={[-0.95, 0, 0]} color="#1F6FB2" k={pop(t, T.sea2 - 0.3)} r={0.045} /></Stairs></Day>
      <Tag p={[-0.95, 0.55, WZ]} view={cam} on={pop(t, T.sea2)} size={56}>ծով</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the wheel
const WCAM = { c: [0, 1.75, 0] as V3, h: 3.95, yaw: 0.6, pitch: 0.12 };
const Park: React.FC<{ view: View; children: React.ReactNode }> = ({ view, children }) => <Studio view={view} at={[0, 1.4, 0]} area={5.5} floor={false} bg={SKY} keyDir={[4.5, 7.5, 6]} light={2.5} fog={[7, 24]} fogColor={SKY}><Hills z={-16} />{children}</Studio>;
const WheelIn: React.FC<ShotP> = ({ t, T }) => {
  const z = lerp(4.4, 0, ss(T.boat - 1.6, T.into + 0.5, t)), low = 1 - ss(T.into + 0.4, T.into + 1.0, t), a = 0.62 * ss(T.lifts - 0.2, T.whe.end + 1.6, t);
  const cam = shotAt(t, [{ at: 0, ...WCAM, h: 4.7, c: [0, 1.7, 0], yaw: 0.9 }, { at: T.whe.start, dur: T.ends - T.whe.start, ...WCAM, h: 4.1, yaw: 0.62 }, { at: T.boat - 0.3, dur: 3, ...WCAM, c: [0, 1.6, 0.2], h: 4.1, yaw: 0.58, pitch: 0.24 }]);
  return (
    <>
      <Park view={cam}><Wheel a={a} low={low} boatZ={z} t={t} />
        {[0, 1].map((k) => { const p = tubAt(a, k as 0 | 1), on = during(t, T.ends + 0.1 + 0.3 * k, T.boat + 0.2, 0.25); return on > 0.02 ? <mesh key={k} position={[p[0], p[1], 1.04]} scale={0.7 + 0.3 * on} geometry={keep("wm2", () => new THREE.TorusGeometry(0.49, 0.03, 12, 60))} material={gloss(GATE)} /> : null; })}</Park>
      <Tag x={540} y={262} on={during(t, T.scot, T.ends + 0.6, 0.25)} size={56}>Շոտլանդիա, 2002</Tag>
    </>
  );
};
const KETTLE: [number, number][] = [[0, 0], [0.13, 0], [0.15, 0.03], [0.145, 0.14], [0.1, 0.23], [0.05, 0.26], [0, 0.265]];
const Kettle: React.FC<{ at: V3; on: number; t: number }> = ({ at, on, t }) => (
  <group position={at} scale={1.05}>
    <mesh geometry={keep("kettle", () => new THREE.LatheGeometry(KETTLE.map(([x, y]) => new THREE.Vector2(x, y)), 36))} material={metal(on > 0.5 ? "#F2A03D" : "#C3CAD3")} castShadow /><Ball at={[0, 0.285, 0]} r={0.025} mat={clay("#2E2933")} />
    <Seg a={[0.12, 0.12, 0]} b={[0.22, 0.21, 0]} r={0.028} r2={0.016} mat={metal(on > 0.5 ? "#F2A03D" : "#C3CAD3")} /><Tube name="kh" pts={[[-0.13, 0.06, 0], [-0.23, 0.1, 0], [-0.23, 0.22, 0], [-0.09, 0.25, 0]]} r={0.017} mat={clay("#2E2933")} />
    {on > 0.5 ? [0, 1, 2].map((i) => { const u = (t * 0.8 + i / 3) % 1; return <Ball key={i} at={[0.25 + 0.06 * u, 0.25 + 0.3 * u, 0]} r={0.02 + 0.045 * u} mat={clay("#FFFFFF", { opacity: Math.round(20 * 0.7 * (1 - u)) / 20 + 0.01, rough: 1 })} shadow={false} />; }) : null}
  </group>
);
const Turn: React.FC<ShotP> = ({ t, T }) => {
  const a = Math.PI * ss(0, 1, clamp01((t - T.tur.start + 0.2) / (T.up + 0.4 - T.tur.start))), out = ss(T.up + 1.1, T.tur.end + 3.2, t), high = ss(T.up + 0.5, T.up + 1.1, t);
  const cam = shotAt(t, [{ at: 0, ...WCAM, h: 4.2, yaw: 0.42, pitch: 0.08 }, { at: T.tur.start, dur: T.half - T.tur.start + 1.2, ...WCAM, c: [0, 1.6, 0], h: 4.15, yaw: 0.2, pitch: 0.09 }, { at: T.up - 0.2, dur: 2.6, ...WCAM, c: [0.1, 1.9, -0.3], h: 4.3, yaw: 0.62, pitch: 0.2 }]);
  const r = ramp(t, T.up + 0.2, 0.9), lo = AX - WR;
  return (
    <>
      <Park view={cam}><Wheel a={a} high={high} boatZ={-3.6 * out} t={t} />
        {Array.from({ length: 8 }, (_, i) => { const s = pop(t, T.half + 0.15 + 0.1 * i); return s < 0.02 ? null : <group key={i} position={[-1.62 + i * 0.45, lo - 0.02, 2.1]} scale={0.84 * Math.min(1.1, s)}><Kettle at={[0, 0.05, 0]} on={t > T.kettles + 0.13 * i ? 1 : 0} t={t + i * 0.17} /></group>; })}
        {t > T.half ? <RBox at={[0, lo, 2.1]} size={[3.7, 0.05, 0.42]} r={0.02} mat={clay("#B98455")} /> : null}
        {r > 0.02 ? <><RBox at={[1.35, lo + WR * r, 1.1]} size={[0.055, Math.max(0.02, Math.round(240 * r) / 100), 0.05]} r={0.008} mat={clay("#2E2933")} />{[lo, lo + 2 * WR * r].map((y, i) => <RBox key={i} at={[1.35, y, 1.1]} size={[0.28, 0.045, 0.05]} r={0.01} mat={clay("#2E2933")} />)}</> : null}
      </Park>
      <Tag p={[1.35, AX, 1.1]} view={cam} on={pop(t, T.m24 - 0.1)} bg="#FFD43B" size={62}>24 մ</Tag>
      <Tag x={540} y={262} on={during(t, T.kettles, T.up + 0.2, 0.25)} size={54}>կես պտույտ = 8 թեյնիկ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the balance. The boat of 10 t: what it pushes out fills the box, and the boat's depth sets both
const TW = 1.05, TDP = 0.34, TDZ = 0.5, PAN = 0.62; // half the tub's length is TW / 2
const bigTub = () => build("bal-tub", () => { const p: Part[] = [{ g: BX(TW + 0.06, 0.05, TDZ + 0.06, 0.01), c: "#7F93AE", at: [0, 0.025, 0] }, { g: BX(TW + 0.06, TDP + 0.02, 0.035, 0.008), c: "#7F93AE", at: [0, 0.05 + TDP / 2, -TDZ / 2 - 0.015] }]; for (const s of [-1, 1]) p.push({ g: BX(0.035, TDP + 0.02, TDZ + 0.06, 0.008), c: "#7F93AE", at: [s * (TW / 2 + 0.015), 0.05 + TDP / 2, 0] }); return p; });
const BTub: React.FC<{ at: V3; children?: React.ReactNode }> = ({ at, children }) => <group position={at}><Built g={bigTub()} /><Water x={[-TW / 2, TW / 2]} y={[0.05, 0.05 + TDP]} z={[-TDZ / 2, TDZ / 2 + 0.015]} /><group position={[0, 0.05 + TDP, 0]}>{children}</group></group>;
const beamY = 1.35, ARM = 0.72;
const Scale: React.FC<{ left?: React.ReactNode; right?: React.ReactNode; wedge?: number; tilt?: number }> = ({ left, right, wedge = 0, tilt = 0 }) => (
  <group>
    <RBox at={[0, 0.06, 0]} size={[0.9, 0.12, 0.7]} r={0.04} mat={clay("#B98455", { rough: 0.6 })} />
    <Seg a={[0, 0.1, -0.02]} b={[0, beamY, -0.02]} r={0.07} r2={0.05} mat={clay("#B98455", { rough: 0.6 })} />
    <group position={[0, beamY, 0]} rotation={[0, 0, tilt]}><RBox at={[0, 0, 0]} size={[2 * ARM + 0.16, 0.09, 0.12]} r={0.03} mat={clay(GATE)} /><Seg a={[0, 0, -0.09]} b={[0, 0, 0.1]} r={0.05} mat={clay("#2E2933")} /></group>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * ARM * Math.cos(tilt), s * ARM * Math.sin(tilt), 0]}>
        {[-1, 1].map((u) => <Seg key={u} a={[0, beamY + 0.02, 0]} b={[u * 0.55, PAN + 0.44, -0.27]} r={0.011} mat={metal("#8C97A5")} />)}
        <Ball at={[0, beamY + 0.03, 0]} r={0.045} mat={clay("#2E2933")} />
        <BTub at={[0, PAN, 0]}>{s < 0 ? left : right}</BTub>
        {wedge > 0.01 ? <RBox at={[0, PAN / 2 - 0.62 * (1 - wedge), 0]} size={[0.5, PAN - 0.02, 0.4]} r={0.03} mat={clay("#E58FA5")} /> : null}
      </group>
    ))}
  </group>
);
const Room: React.FC<{ view: View; children: React.ReactNode }> = ({ view, children }) => <Studio view={view} at={[0, 0.8, 0]} area={2.6} floor={false} bg="#F6E7CF" keyDir={[-3, 6.5, 5]} light={2.5}><RBox at={[0, -0.06, 6]} size={[24, 0.12, 21]} r={0.02} mat={clay("#E9CFA8", { rough: 0.9 })} /><RBox at={[0, 2, -2.6]} size={[16, 8, 0.1]} r={0.02} mat={clay("#F8ECD8", { rough: 1 })} shadow={false} />{children}</Studio>;
const BS = 0.62; // the wheel's boat on the balance
const Riddle: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.6, yaw: -0.2, pitch: 0.13 }, { at: T.rid.start, dur: 7, c: [0, 0.95, 0], h: 2.4, yaw: 0.12, pitch: 0.1 }]), q = T.which + 0.2, wob = 0.05 * Math.sin((t - q) * 5) * during(t, q, T.bal.start, 0.3);
  return (
    <>
      <Room view={cam}><Scale wedge={1} left={<Boat at={[0, 0.003 * Math.sin(t * 2.2), 0]} s={BS} />} /></Room>
      <Tag p={[ARM, PAN - 0.33, 0.4]} view={cam} on={pop(t, T.only)} bg="#BFE3F7" size={52}>ջուր</Tag>
      <Tag p={[-ARM, PAN - 0.33, 0.4]} view={cam} on={pop(t, T.withb)} bg="#FFC9BF" size={52}>ջուր + նավակ</Tag>
      <Tag x={540} y={262 + 90 * wob} on={pop(t, q)} bg="#FFD43B" size={84}>?</Tag>
    </>
  );
};
// under: how deep the boat stands in the water (0 above it, 1 afloat)
const BOX = 0.3;
const BalanceIn: React.FC<ShotP> = ({ t, T }) => {
  const free = 1 - ss(T.bal.start + 0.05, T.bal.start + 0.75, t), y0 = 0.62, down = ss(T.enters - 0.2, T.enters + 0.75, t), under = ss(T.enters + 0.6, T.same + 0.4, t);
  const boatY = lerp(lerp(y0, BOAT_D * BS, down), 0, under), afloat = under > 0.995, run = under * (1 - under) * 4;
  const out = ss(T.enters + 0.85, T.same + 0.75, t), boxH = 0.05 + 0.26 * out; // of the box, 0.3 x 0.3: 10 t at the boat's scale
  const first = t < T.enters - 0.3;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.4, yaw: 0.12, pitch: 0.1 }, { at: T.enters - 0.3, c: [-0.35, 0.85, 0], h: 2.5, yaw: -0.3, pitch: 0.14 }, { at: T.enters - 0.1, dur: 2.5, c: [-0.62, 0.72, 0], h: 1.95, yaw: -0.22, pitch: 0.16 }, { at: T.ten - 0.3, dur: 1.6, c: [-0.13, 0.86, 0], h: 2.75, yaw: -0.08, pitch: 0.11 }]);
  const lipX = -ARM - TW / 2 - 0.03, lipY = PAN + 0.05 + TDP, bx = lipX - 0.1, B = BOX;
  return (
    <>
      <Room view={cam}>
        <Scale wedge={free} left={first ? <Boat at={[0, 0, 0]} s={BS} /> : <><Boat at={[0, boatY + (afloat ? 0.003 * Math.sin(t * 2.2) : 0), 0]} s={BS} />
          {afloat ? null : [-0.28, 0.24].map((x) => <Seg key={x} a={[x, boatY + 0.05, 0]} b={[x * 0.1, boatY + 3.4, 0]} r={0.008} mat={clay("#2E2933")} />)}</>} />
        {run > 0.03 ? <><Tube name="spill" pts={[[lipX + 0.05, lipY + 0.005, 0.02], [lipX - 0.03, lipY + 0.005, 0.02], [bx, lipY - 0.08, 0.02], [bx - 0.02, lipY - 0.4, 0.02], [bx - 0.02, 0.1, 0.02]]} r={0.026} to={clamp01((t - T.enters - 0.7) / 0.35)} mat={gloss("#4FA9E2", { rough: 0.1 })} />
          <group position={[0, 0, 0.12]}><Tube name="spill" pts={[[lipX + 0.05, lipY + 0.005, 0.02], [lipX - 0.03, lipY + 0.005, 0.02], [bx, lipY - 0.08, 0.02], [bx - 0.02, lipY - 0.4, 0.02], [bx - 0.02, 0.1, 0.02]]} r={0.026} to={clamp01((t - T.enters - 0.8) / 0.35)} mat={gloss("#4FA9E2", { rough: 0.1 })} /></group></> : null}
        {first ? null : <group position={[bx - 0.04, 0, 0.06]}>
          <Water x={[-B / 2, B / 2]} y={[0.02, boxH - 0.03]} z={[-B / 2, B / 2]} />
          {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z], i) => <Seg key={i} a={[(x * B) / 2, 0.01, (z * B) / 2]} b={[(x * B) / 2, 0.36, (z * B) / 2]} r={0.01} mat={clay("#5B6B80")} />)}
          {[0.01, 0.36].map((y) => [[-1, -1, 1, -1], [-1, 1, 1, 1], [-1, -1, -1, 1], [1, -1, 1, 1]].map(([a, b, c, d], i) => <Seg key={`${y}${i}`} a={[(a * B) / 2, y, (b * B) / 2]} b={[(c * B) / 2, y, (d * B) / 2]} r={0.01} mat={clay("#5B6B80")} />))}
        </group>}
      </Room>
      <Tag p={[-ARM, PAN - 0.2, 0.4]} view={cam} on={pop(t, T.ten)} bg="#FFC9BF" size={54}>10 տ</Tag>
      <Tag p={[bx + 0.02, 0.52, 0.2]} view={cam} on={pop(t, T.ten2)} bg="#BFE3F7" size={54}>10 տ</Tag>
      <Tag x={540} y={262} on={during(t, T.still, T.tur.start, 0.25)} bg="#BFE8B0" size={60}>հավասար է</Tag>
    </>
  );
};

// ---------------------------------------------------------------- Sevan: 1 = 500 m of height, the tower's 73 stairs are 26 m each
const YH = (m: number) => m / 500, SEV = YH(1900);
const mount = (): [number, number][] => [[-0.55, -7], [-0.55, 0.0], [-0.1, 0.35], [0.15, 1.0], [0.45, 1.5], [0.6, 2.3], [0.95, 2.9], [1.12, SEV + 0.12], [1.3, SEV + 0.1], [1.38, SEV - 0.12], [3.0, SEV - 0.12], [4.2, SEV - 0.12], [4.2, -7]];
const road: V3[] = [[-0.45, 0.06, 0.5], [0.6, 0.35, 0.5], [2.2, 0.75, 0.5], [2.55, 1.0, 0.5], [2.1, 1.25, 0.5], [1.05, 1.5, 0.5], [0.85, 1.72, 0.5], [1.2, 1.95, 0.5], [2.3, 2.3, 0.5], [2.6, 2.55, 0.5], [2.2, 2.8, 0.5], [1.5, 3.05, 0.5], [1.4, 3.3, 0.5], [1.75, 3.5, 0.5], [2.35, SEV - 0.02, 0.5]];
const Van: React.FC<{ at: V3; rot: number; flip: boolean; s: number }> = ({ at, rot, flip, s }) => <group position={at} rotation={[0, 0, rot]} scale={[flip ? -s : s, s, s]}><Built g={build("marsh", () => { const p: Part[] = [{ g: BX(0.36, 0.17, 0.15, 0.03), c: "#FFD23F", at: [0, 0.14, 0] }, { g: BX(0.1, 0.09, 0.14, 0.02), c: "#FFD23F", at: [0.2, 0.1, 0] }]; for (let i = 0; i < 4; i++) p.push({ g: BX(0.06, 0.06, 0.01), c: "#3D5570", at: [-0.12 + i * 0.075, 0.17, 0.076] }); p.push({ g: BX(0.01, 0.06, 0.12), c: "#3D5570", at: [0.183, 0.18, 0] }); for (const x of [-0.11, 0.14]) for (const z of [-0.07, 0.07]) p.push({ g: CY(0.04, 0.03).clone().rotateX(Math.PI / 2), c: "#2E2933", at: [x, 0.045, z] }); return p; })} /></group>;
const church = () => build("sevanavank", () => { const p: Part[] = [], c = "#6B5A55"; for (const [x, s] of [[0, 1], [0.27, 0.8]]) p.push({ g: BX(0.17 * s, 0.13 * s, 0.13 * s), c, at: [x, 0.065 * s, 0] }, { g: CY(0.05 * s, 0.09 * s, 8), c, at: [x, 0.17 * s, 0] }, { g: CY(0.06 * s, 0.075 * s, 8, 0.001), c: "#554641", at: [x, 0.25 * s, 0] }); return p; });
// lower slopes on the face, darker and greener, and trees beside the road
const BANDS: [number, string][] = [[1.05, "#7FB356"], [2.35, "#94C067"]];
const band = (y: number): [number, number][] => [[-0.52, -7], [-0.52, Math.min(y, 0.0)], ...(y > 1.2 ? [[-0.08, 0.36], [0.17, 1.0], [0.47, 1.5]] as [number, number][] : [[-0.08, 0.36], [0.12, 0.8]] as [number, number][]), ...Array.from({ length: 14 }, (_, i): [number, number] => { const x = (y > 1.2 ? 0.66 : 0.24) + i * 0.27; return [x, y + 0.13 * Math.sin(x * 2.6 + y)]; }), [4.18, y], [4.18, -7]];
const faceTrees = () => build("sev-trees", () => { const p: Part[] = [], c = keep("sev-road", () => new THREE.CatmullRomCurve3(road.map((q) => new THREE.Vector3(...q)))); for (let i = 0; i < 46; i++) { const x = rnd(`509sx${i}`, 0.3, 4), y = rnd(`509sy${i}`, -1.9, 2.9); if (x < 0.35 + y * 0.28) continue; if (c.getPoints(70).some((q) => Math.hypot(q.x - x, q.y - y) < 0.24)) continue; const k = rnd(`509sk${i}`, 0.7, 1.2); p.push({ g: CY(0.07, 0.2, 12, 0.004), c: i % 2 ? "#4F8F45" : "#5FA04A", at: [x, y, 0.46], s: [k, k, k] }); } return p; });
const Sevan: React.FC<ShotP> = ({ t, T }) => {
  const n = 73 * ss(T.stack - 0.1, T.n73 + 1.0, t), u = lerp(0.09, 1, ss(T.van - 0.5, T.sev.end + 0.1, t)), van = 1.45 * pop(t, T.van - 0.5), cv = keep("sev-road", () => new THREE.CatmullRomCurve3(road.map((p) => new THREE.Vector3(...p)))), P = cv.getPointAt(u), D = cv.getTangentAt(u), hy = YH(26);
  const cam = shotAt(t, [{ at: 0, c: [1.7, 3.55, 0], h: 2.6, yaw: 0.22, pitch: 0.16 }, { at: T.high - 0.3, dur: 2.4, c: [0.75, 2.0, 0], h: 4.9, yaw: 0.06, pitch: 0.08 }, { at: T.van - 0.2, dur: 3, c: [0.85, 2.05, 0], h: 4.7, yaw: -0.08, pitch: 0.07 }]);
  const tower = Array.from({ length: 73 }, (_, i) => i).filter((i) => i < n), up = lerp(0, 3.2, clamp01((t - T.n73) / 4)), si = Math.min(72, Math.floor(up)), sx = -1.15;
  const m = Math.round((1900 * ss(T.high, T.m1900 + 0.9, t)) / 50) * 50, r = ss(T.high, T.m1900 + 0.9, t);
  return (
    <>
      <Studio view={cam} at={[0.6, 1.9, 0]} area={4.4} floor={false} bg={SKY} keyDir={[-4.5, 6.5, 7]} light={2.5}>
        <Cloud at={[-1.0, 4.75, -1.4]} s={0.6} />
        {/* the mountains round the lake */}
        <Puff name="sev-back" smooth={false} pts={[[0.9, 2], [1.0, 3.9], [1.35, 4.35], [1.6, 4.15], [2.0, 4.75], [2.4, 4.3], [2.75, 4.55], [3.4, 4.1], [4.4, 4.3], [4.4, 2]]} at={[0, 0, -1.7]} depth={0.3} bevel={0.05} mat={clay("#A79BC0", { rough: 1 })} />
        <Puff name="sev-snow" smooth={false} pts={[[1.75, 4.42], [2.0, 4.77], [2.23, 4.48], [2.1, 4.42], [2.0, 4.5], [1.88, 4.4]]} at={[0, 0, -1.55]} depth={0.2} bevel={0.03} mat={clay("#FFFFFF", { rough: 1 })} />
        <Puff name="sev-mount" smooth={false} pts={mount()} at={[0, 0, -0.85]} depth={1.2} bevel={0.06} mat={clay("#A9C77A", { rough: 0.95 })} />
        {BANDS.map(([y, c], i) => <Puff key={i} name={`sev-band${i}`} smooth={false} pts={band(y)} at={[0, 0, 0.37 - 0.015 * i]} depth={0.08} bevel={0.02} mat={clay(c, { rough: 0.95 })} />)}<Built g={faceTrees()} />
        <RBox at={[2.8, SEV - 0.09, -0.3]} size={[2.7, 0.12, 1.25]} r={0.03} mat={gloss("#2C86C8", { rough: 0.08, coat: 1 })} />
        <Ball at={[2.05, SEV - 0.05, -0.42]} r={[0.5, 0.13, 0.22]} mat={clay("#A9C77A", { rough: 0.95 })} /><Built g={church()} at={[1.95, SEV + 0.06, -0.4]} />
        <group position={[0, 0, -0.03]}><Tube name="sev-road" pts={road} r={0.05} mat={clay("#6D6672", { rough: 0.95 })} /></group>
        {van > 0.02 ? <Van at={[P.x, P.y + 0.045, 0.56]} rot={Math.atan2(D.y, Math.abs(D.x)) * (D.x < 0 ? -1 : 1)} flip={D.x < 0} s={van} /> : null}
        {/* the sea and the tower of stairs */}
        <Water x={[-6, -0.5]} y={[-2.4, 0]} z={[-3, 0.6]} /><RBox at={[-3.2, -5.4, -1.2]} size={[6, 6, 4]} r={0.02} mat={clay("#E3CF9E")} />
        <Inst geo={BX(0.62, hy * 0.62, 0.34)} mat={clay(STONE)} shadow ms={tower.map((i) => new THREE.Matrix4().setPosition(sx + (i % 2 ? 0.07 : -0.07), hy * (i + 0.31), 0))} />
        <Inst geo={BX(0.6, hy * 0.36, 0.33)} mat={gloss(WATER)} ms={tower.map((i) => new THREE.Matrix4().setPosition(sx + (i % 2 ? 0.07 : -0.07), hy * (i + 0.8), 0))} />
        <Ship at={[t < T.n73 ? -1.95 : sx + 0.52, t < T.n73 ? 0 : hy * (si + 1), 0.3]} s={0.36} />
        {r > 0.02 ? <><RBox at={[-0.32, (SEV * r) / 2, 0.45]} size={[0.045, Math.max(0.02, Math.round(100 * SEV * r) / 100), 0.04]} r={0.008} mat={clay("#2E2933")} />{[0, SEV * r].map((y, i) => <RBox key={i} at={[-0.32, y, 0.45]} size={[0.22, 0.04, 0.04]} r={0.01} mat={clay("#2E2933")} />)}</> : null}
      </Studio>
      <Tag p={[-0.32, 1.9, 0.45]} view={cam} on={pop(t, T.high + 0.3)} bg="#FFD43B" size={56}>{m} մ</Tag>
      <Tag p={[sx, Math.max(0.25, hy * n) + 0.25, 0]} view={cam} on={pop(t, T.stack + 0.3)} size={56}>{Math.min(73, Math.max(1, Math.round(n)))} ×</Tag>
      <Tag x={700} y={262} on={during(t, T.sev.start + 0.2, T.high, 0.25)} size={56}>Սևան</Tag>
    </>
  );
};
const Close: React.FC<ShotP> = ({ t, T }) => {
  const p = lerp(2.42, 3.22, clamp01((t - T.clo.start) / (T.end - T.clo.start))), cam = shotAt(t, [{ at: 0, c: [3.3, 1.0, 0], h: 3.3, yaw: -0.5, pitch: 0.12 }, { at: T.clo.start, dur: T.end - T.clo.start + 1, c: [3.4, 1.05, 0], h: 4.2, yaw: -0.36, pitch: 0.12 }]);
  return <Day view={cam}><Hills /><Cloud at={[3.4, 3.8, -4]} /><Stairs c={climbAt(p)} t={t} drain={-1} /></Day>;
};

const HOOK = "Ինչպե՞ս է նավը|սար բարձրանում", LAST = "Նավը լողում է,|գործը ջուրն է անում";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end;
  const plan: [number, React.FC<ShotP>][] = [[-1, Opening], [T.cha.start - 0.05, Chamber], [T.nop.start - 0.05, NoPump], [T.pan.start - 0.05, Panama], [T.cos.start - 0.05, Pools], [T.sea - 0.1, ToSea], [T.whe.start - 0.05, WheelIn],
    [T.rid.start - 0.05, Riddle], [T.bal.start - 0.05, BalanceIn], [T.enters - 0.3, BalanceIn], [T.tur.start - 0.05, Turn], [T.sev.start - 0.05, Sevan], [T.clo.start - 0.05, Close], [end + 0.25, Opening]];
  const smoothCut = [T.bal.start - 0.05]; // the same picture goes on
  const dip = Math.max(...plan.slice(1).filter(([c]) => !smoothCut.includes(c)).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1];
  return (
    <>
      <Sh key={shot} t={shot === plan.length - 1 ? 0 : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#EAF5FA", opacity: clamp01(dip) }} />
      {t < T.sta.start ? <Title text={HOOK} on={1 - ramp(t, T.sta.start - 0.35, 0.3)} size={76} /> : null}
      {t > T.clo.start && t < end + 0.3 ? <Title text={LAST} on={ramp(t, T.floats, 0.4) * (1 - ramp(t, end, 0.25))} size={72} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={76} /> : null}
      <EndRoom t={t} from={end} />
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.cut + 0.1, name: "whoosh" }, { t: T.each + 0.3, name: "pluck1" }, { t: T.each + 0.65, name: "pluck2" }, { t: T.each + 1.0, name: "pluck3" }, { t: T.shut + 1.6, name: "thud" }, { t: T.pipe + 0.3, name: "click" }, { t: T.equal + 1.6, name: "ding" },
    { t: T.itself + 0.5, name: "swish" }, { t: T.hence + 0.4, name: "pop" }, { t: T.m26, name: "pop" }, { t: T.pools + 1.4, name: "chime" }, { t: T.sea, name: "swish" }, { t: T.whe.start + 0.3, name: "whoosh" }, { t: T.into + 1.0, name: "thud" },
    { t: T.which + 0.2, name: "pop" }, { t: T.bal.start + 0.1, name: "ding" }, { t: T.enters + 0.8, name: "swish" }, { t: T.ten, name: "pop" }, { t: T.ten2, name: "pop" }, { t: T.kettles, name: "pluck2" }, { t: T.m24, name: "pop" }, { t: T.stack, name: "whoosh" }, { t: T.n73 + 0.9, name: "chime" }, { t: T.van, name: "pop" }, { t: T.work, name: "ding" },
  ];
};
export const SHIP_UPHILL: StudioDef = { id: "ShipUphill3D", short: "ship_uphill", page: ["#E6F3F9", "#C8DDB0"], raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
