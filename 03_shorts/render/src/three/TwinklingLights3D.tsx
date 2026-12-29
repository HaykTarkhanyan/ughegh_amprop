// twinkling_lights: the lamp is steady, the air between is not (03_shorts/twinkling_lights: script, FACTS.md). 3D studio (DECISIONS #77).
// Colours: yellow = light, orange and blue bubbles = warm and cool air that bend it, the white curve = the brightness that reaches the eye.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/twinkling_lights.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Puff, RBox, Seg, Studio, Tag, Toy, clay, fade, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, rnd } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies } from "./parts/folk";
import { Globe } from "./parts/globe";
import { Ararat, Car } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  far: S.at("hook", "Հեռվի"), near: S.at("hook", "մոտիկ"), broken: S.at("hook", "փչացե՞լ"),
  air: S.beat("air"), moves: S.at("air", "Շարժվողն"), warm: S.at("air", "Տաք"), cold: S.at("air", "սառն"), bends: S.at("air", "լույսը"),
  pat: S.beat("path"), more: S.at("path", "շատ", 0), lot: S.at("path", "Մի"), there: S.at("path", "Ահա"),
  asp: S.beat("asphalt"), shakes: S.at("asphalt", "դողում"),
  sta: S.beat("stars"), space: S.at("stars", "Տիեզերական"), calm: S.at("stars", "հանգիստ"),
  pla: S.beat("planets"), dot: S.at("planets", "կետ"), disc: S.at("planets", "սկավառակ"), sum: S.at("planets", "ընդհանուրը"),
  use: S.beat("use"), notw: S.at("use", "չի"), planet: S.at("use", "մոլորակ"),
  clo: S.beat("closing"), isair: S.at("closing", "Թարթեցնողն"),
  hookEnd: S.beat("air").start, last: S.beat("closing").start, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true };
const NIGHT = "#1F2A55", LAMP = "#FFD773", WARM = "#FF9A4A", COOL = "#6FB6F2";
// how bright a far light looks at time t: a few sines that never fit together
const twk = (t: number, i: number, k = 1) => clamp01(0.62 + k * (0.3 * Math.sin(t * (9 + (i % 5) * 1.7) + i * 2.1) + 0.24 * Math.sin(t * (15.3 + (i % 7)) + i * 4.7) + 0.16 * Math.sin(t * 23.1 + i)));
const glowMat = () => keep("twg", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false })), dotGeo = () => keep("twd", () => new THREE.SphereGeometry(1, 10, 8));
const Bubbles: React.FC<{ t: number; box: [V3, V3]; n: number; k: number; seed: string; r?: number }> = ({ t, box: [a, b], n, k, seed, r = 0.22 }) => k < 0.03 ? null : (
  <>{[0, 1].map((w) => <Copies key={w} shadow={false} geo={keep("twb", () => new THREE.SphereGeometry(1, 20, 16))} mat={fade(w ? WARM : COOL, 0.34 * k, { rough: 0.15, coat: 0.6 })} items={Array.from({ length: n }, (_, i) => { const u = (t * 0.16 * rnd(`bv${seed}${w}${i}`, 0.7, 1.4) + rnd(`bu${seed}${w}${i}`)) % 1, y = w ? lerp(a[1], b[1], u) : lerp(b[1], a[1], u), q = r * rnd(`br${seed}${w}${i}`, 0.6, 1.25) * Math.sin(Math.PI * Math.min(0.98, u + 0.02)) ** 0.5; return { p: [rnd(`bx${seed}${w}${i}`, a[0], b[0]) + 0.05 * Math.sin(t * 2 + i), y, rnd(`bz${seed}${w}${i}`, a[2], b[2])] as V3, s: [q, q * 0.8, q] as V3 }; })} />)}</>
);
const CITY = keep("twcity", () => Array.from({ length: 190 }, (_, i) => ({ p: [rnd(`cx${i}`, -6.2, 6.2), rnd(`cy${i}`) ** 1.6 * 1.5 - 0.55, -13 - rnd(`cz${i}`, 0, 3)] as V3, s: rnd(`cs${i}`, 0.02, 0.05), c: ["#FFD773", "#FFE9B0", "#FFB45A", "#FFF6DC", "#BFE0FF"][i % 5] })));

const Balcony: Shot = ({ t, T }) => {
  const air = t >= T.air.start - 0.1 && t < T.pat.start, clo = t >= T.clo.start - 0.5, show = air ? ramp(t, T.moves - 0.1, 0.5) : clo ? ramp(t, T.isair - 0.2, 0.5) : 0;
  const V = shotAt(t, [{ at: 0, c: [0.1, 1.55, 0], h: 2.7, yaw: 0.16, pitch: 0.05 }, { at: 0.01, dur: 9, c: [0.06, 1.55, 0], h: 2.5, yaw: 0.04, pitch: 0.05 }, { at: T.air.start, dur: 3, c: [0.1, 1.55, 0], h: 2.6, yaw: -0.05, pitch: 0.05 }, { at: T.clo.start - 0.5, c: [0.06, 1.55, 0], h: 2.6, yaw: 0.1, pitch: 0.05 }, { at: T.clo.start, dur: 6, c: [0.06, 1.55, 0], h: 2.4, yaw: 0, pitch: 0.05 }]);
  return (
    <>
      <Studio view={V} at={[0, 1.4, 0]} area={3} floor={false} bg={NIGHT} keyDir={[3.4, 3.2, 3.6]} keyColor="#FFE0A8" light={1.5} ambient={0.55} fog={[14, 90]} fogColor={NIGHT} creases={0.6}>
        <mesh position={[0, 6, -40]} material={keep("twsky", () => new THREE.MeshBasicMaterial({ color: "#2B3A72", fog: false, toneMapped: false }))}><planeGeometry args={[90, 26]} /></mesh>
        <Ararat at={[2.2, 1.2, -37]} s={0.3} k={0.3} /><Ball at={[0, -5.6, -17]} r={[17, 5.4, 4]} mat={clay("#17204A", { rough: 1 })} />
        <Copies shadow={false} geo={dotGeo()} mat={glowMat()} items={CITY.map((q, i) => { const b = twk(t, i); return { p: q.p, s: q.s * (0.45 + 1.0 * b), c: `#${new THREE.Color(q.c).multiplyScalar(0.35 + 0.75 * b).getHexString()}` }; })} />
        <Bubbles t={t} box={[[-2.6, 1.0, -5.5], [2.6, 2.8, -2.5]]} n={13} k={show} seed="b" r={0.42} />
        {/* the balcony: a rail, the boy with his back to us, one lamp beside him */}
        <RBox at={[0, 0.02, 0.6]} size={[7, 0.12, 3.2]} r={0.01} mat={clay("#6C5B7B", { rough: 0.9 })} /><Seg a={[-3.4, 1.08, -0.72]} b={[3.4, 1.08, -0.72]} r={0.035} mat={metal("#3B3F5C")} />{Array.from({ length: 27 }, (_, i) => <Seg key={i} a={[-3.25 + i * 0.25, 0.08, -0.72]} b={[-3.25 + i * 0.25, 1.08, -0.72]} r={0.012} mat={metal("#3B3F5C")} />)}
        <Toy at={[-0.42, 0.08, -0.12]} yaw={Math.PI - 0.35 + 0.25 * ramp(t, T.near, 0.5) * (air || clo ? 0 : 1)} look={HERO} pose={{ lean: 0.06, arms: [{ to: [-0.24, 1.0, 0.36], pole: [-1, -0.4, 0] }, { to: [0.24, 1.0, 0.36], pole: [1, -0.4, 0] }], head: { roll: 0.08 * Math.sin(t * 1.3), pitch: -0.05 }, face: { eyes: 1, smile: 0.5 } }} />
        <group position={[0.86, 0, -0.5]}><Seg a={[0, 0.08, 0]} b={[0, 2.02, 0]} r={0.022} mat={metal("#3B3F5C")} /><Ball at={[0, 2.12, 0]} r={0.125} mat={clay(LAMP, { emissive: LAMP, glow: 1.3 })} shadow={false} /><RBox at={[0, 2.26, 0]} size={[0.2, 0.03, 0.2]} r={0.01} mat={metal("#3B3F5C")} /><pointLight position={[0, 2.1, 0.15]} intensity={2.6} distance={3.4} decay={1.5} color="#FFD79A" /></group>
      </Studio>
      {!air && !clo ? <><Tag p={[-1.5, 2.15, -8]} view={V} dy={-150} on={Math.min(1.06, pop(t, T.far))} size={42}>թարթում են</Tag><Tag p={[0.86, 2.12, -0.5]} view={V} dy={-84} on={Math.min(1.06, pop(t, T.near))} bg="#FFE9A8" size={42}>հանգիստ է</Tag></> : null}
      {air ? <><Tag x={300} y={250} on={Math.min(1.06, pop(t, T.warm))} bg="#FFD9B5" size={46}>տաք օդ ↑</Tag><Tag x={770} y={250} on={Math.min(1.06, pop(t, T.cold))} bg="#CFE6FB" size={46}>սառը օդ ↓</Tag></> : null}
    </>
  );
};

// ---------------------------------------------------------------- the rays: a near lamp and a far one, and the curve of what the eye gets
const EYE: V3 = [1.42, 0, 0];
const Path: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.75, yaw: 0.08, pitch: 0.05 }, { at: T.pat.start, dur: 9, c: [0, 0.98, 0], h: 2.6, yaw: -0.05, pitch: 0.05 }]);
  const row = (y: number, x0: number, k: number, n: number, seed: string) => { const w = k * 0.09; return (
    <group key={seed}>
      <Ball at={[x0, y, 0]} r={0.1} mat={clay(LAMP, { emissive: LAMP, glow: 1.3 })} shadow={false} /><Seg a={[x0, y - 0.1, 0]} b={[x0, y - 0.24, 0]} r={0.028} mat={metal("#8B94A3")} />
      {[-3, -2, -1, 0, 1, 2, 3].map((j) => { const N = 14, pts = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, x = lerp(x0 + 0.1, EYE[0] - 0.12, u); return [x, y + 0.016 * j * (1 - 0.35 * u) + w * u * (Math.sin(t * 5.1 + u * 7 + j * 1.3 + y) + 0.8 * Math.sin(t * 8.3 + u * 11 + j * 2.1)), 0.02] as V3; }); return pts.slice(1).map((p, i) => <Seg key={`${j}${i}`} a={pts[i]} b={p} r={0.0055} mat={clay("#FFF0B8", { emissive: "#FFE08A", glow: 0.9 })} shadow={false} />); })}
      <group position={[EYE[0], y, 0]}><Ball at={[0, 0, 0]} r={0.125} mat={clay("#FFFFFF", { rough: 0.25, coat: 0.6 })} /><Ball at={[-0.092, 0, 0]} r={[0.05, 0.068, 0.068]} mat={clay("#3E93C9", { rough: 0.3 })} shadow={false} /><Ball at={[-0.122, 0, 0]} r={[0.022, 0.032, 0.032]} mat={clay("#1F1B26")} shadow={false} /></group>
      <Bubbles t={t} box={[[x0 + 0.25, y - 0.2, -0.08], [EYE[0] - 0.3, y + 0.2, 0.14]]} n={n} k={1} seed={seed} r={0.13} />
    </group>); };
  const curve = (k: number, i: number) => Array.from({ length: 61 }, (_, j) => `${j ? "L" : "M"}${(j * 6.6).toFixed(1)} ${(66 - 58 * twk(t - (60 - j) * 0.045, i, k)).toFixed(1)}`).join(""), on = ramp(t, T.lot - 0.4, 0.4);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3} floor={false} bg="#33427E" keyDir={[-2.6, 5, 4.6]} light={2.0} ambient={0.9}>{row(1.42, 0.55, 0.12, 2, "n")}{row(0.7, -1.42, 1, 9, "f")}</Studio>
      <Tag p={[0.55, 1.42, 0]} view={V} dx={-150} on={1} size={38}>մոտիկ</Tag><Tag p={[-1.42, 0.7, 0]} view={V} dy={-86} dx={40} on={1} size={38}>հեռու</Tag>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} opacity={on}>{([[0.14, 3, 965], [1, 8, 1075]] as number[][]).map(([k, i, y], n) => <g key={n} transform={`translate(560 ${y})`}><rect x={-14} y={-12} width={424} height={92} rx={18} fill="#1F2A55" stroke="#FFFFFF" strokeWidth={4} /><path d={curve(k, i)} stroke={n ? "#FFB45A" : "#FFFFFF"} strokeWidth={7} fill="none" strokeLinejoin="round" /></g>)}
        <g style={{ fontFamily: FONT, fontWeight: 850, fontSize: 38 }} fill="#FFFFFF" textAnchor="end"><text x={525} y={1012}>մոտիկը</text><text x={525} y={1122}>հեռուն</text></g></svg>
    </>
  );
};
const Road: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.8, -2], h: 3.0, yaw: 0, pitch: 0.07 }, { at: T.asp.start, dur: 5, c: [0, 0.8, -2], h: 2.6, yaw: 0, pitch: 0.06 }]), wob = (a: number) => Math.sin(t * 9 + a) + 0.7 * Math.sin(t * 14.3 + a * 2.1);
  return (
    <>
      <Studio view={V} at={[0, 0.5, -2]} area={5} floor={false} bg="#BFE0F2" keyDir={[-3, 7, 3]} light={2.7} fog={[14, 46]} fogColor="#E8E4D2">
        <Ball at={[-9, -1.4, -26]} r={[12, 4, 4]} mat={clay("#C9B27E", { rough: 1 })} /><Ball at={[10, -1.8, -28]} r={[13, 4.8, 4]} mat={clay("#BFA873", { rough: 1 })} />
        <RBox at={[0, -0.1, -8]} size={[60, 0.1, 60]} r={0.01} mat={clay("#D9C48E", { rough: 1 })} /><RBox at={[0, -0.04, -8]} size={[2.6, 0.04, 60]} r={0.01} mat={clay("#6A6672", { rough: 0.9 })} />{Array.from({ length: 16 }, (_, i) => <RBox key={i} at={[0, -0.012, 3.4 - i * 1.7]} size={[0.11, 0.012, 0.8]} r={0.004} mat={clay("#FFFFFF")} shadow={false} />)}
        {/* the car far away, cut into slices that slide against each other as the hot air bends the light */}
        <group position={[0.55 + 0.035 * wob(0), 0.06 + 0.02 * wob(1), -15]} scale={[1 + 0.05 * wob(2), 1 + 0.07 * wob(3), 1]} rotation={[0, -Math.PI / 2 + 0.03 * wob(4), 0.02 * wob(5)]}><Car at={[0, 0, 0]} color="#D9534F" /></group>
        <group position={[0.55 + 0.05 * wob(6), -0.02, -14.7]} scale={[1.05 + 0.06 * wob(7), -(0.45 + 0.08 * wob(8)), 1]} rotation={[0, -Math.PI / 2, 0]}><Car at={[0, 0, 0]} color="#D9534F" mat={fade("#D9534F", 0.35)} /></group>
        <Bubbles t={t * 2.2} box={[[-1.3, 0.05, -6.5], [1.3, 0.9, -3]]} n={9} k={0.65 * ramp(t, T.asp.start + 0.4, 0.5)} seed="r" r={0.24} />
      </Studio>
    </>
  );
};

// ---------------------------------------------------------------- stars from the ground and from orbit; a star and a planet; the sky above us
const STAR: [number, number][] = [[0, 0.5], [0.12, 0.13], [0.48, 0.12], [0.19, -0.08], [0.3, -0.45], [0, -0.22], [-0.3, -0.45], [-0.19, -0.08], [-0.48, 0.12], [-0.12, 0.13]];
const Star3: React.FC<{ at: V3; s: number; b: number }> = ({ at, s, b }) => <group position={at} scale={s * (0.55 + 0.6 * b)}><Puff name="twstar" pts={STAR} at={[0, 0, 0]} depth={0.08} bevel={0.03} smooth={false} mat={clay("#FFE38A", { emissive: "#FFD54A", glow: 0.25 + Math.round(8 * b) / 10 })} shadow={false} /></group>;
const Orbit: Shot = ({ t, T }) => {
  const sp = ramp(t, T.space - 0.3, 0.6), V = shotAt(t, [{ at: 0, c: [0, 1, 0], h: 2.8, yaw: 0.06, pitch: 0.04 }, { at: T.sta.start, dur: 8, c: [0, 1, 0], h: 2.6, yaw: -0.05, pitch: 0.04 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.8, 0]} area={3} floor={false} bg="#141B3D" keyDir={[-3, 4.4, 4]} light={2.2} creases={0.4}>
        <Globe at={[0, -2.05, -0.5]} r={2.35} spin={0.7 + t * 0.01} /><mesh position={[0, -2.05, -0.5]} material={fade("#7FC4F2", 0.24, { rough: 0.3 })}><sphereGeometry args={[2.62, 60, 40]} /></mesh>
        <Star3 at={[-0.92, 1.72, 0]} s={0.5} b={twk(t, 4)} /><Star3 at={[0.92, 1.72, 0]} s={0.5} b={sp > 0.1 ? 0.75 : twk(t, 9)} />
        {/* the ray down to the ground jitters in the air; the one to the station does not */}
        {Array.from({ length: 10 }, (_, i) => { const y = (q: number) => lerp(1.45, 0.42, q / 10), x = (q: number) => -0.92 + (y(q) < 0.62 ? 0.05 * Math.sin(t * 13 + q * 2) : 0) + 0.02 * q; return <Seg key={i} a={[x(i), y(i), 0.3]} b={[x(i + 1), y(i + 1), 0.3]} r={0.009} mat={clay("#FFF0B8", { emissive: "#FFE08A", glow: 1 })} shadow={false} />; })}
        <Toy at={[-0.66, 0.16, 0.5]} yaw={0.1} scale={0.2} look={HERO} pose={{ head: { pitch: -0.5 }, arms: [{ swing: 0, bend: 0.3 }, { swing: 0, bend: 0.3 }], face: { look: [-0.5, 1] } }} />
        {sp > 0.03 ? <group position={[0.86, 0.98 + 0.02 * Math.sin(t), 0.25]} rotation={[0.2, 0.35, 0.08]} scale={sp}><mesh rotation={[0, 0, Math.PI / 2]} material={metal("#D5DAE2")}><cylinderGeometry args={[0.09, 0.09, 0.42, 24]} /></mesh><Ball at={[0.21, 0, 0]} r={0.09} mat={metal("#C1C8D2")} />{[-1, 1].map((q) => <React.Fragment key={q}><RBox at={[0, q * 0.3, 0]} size={[0.18, 0.36, 0.014]} r={0.004} mat={clay("#3E63B5", { rough: 0.25, coat: 0.6 })} /><Seg a={[0, 0, 0]} b={[0, q * 0.14, 0]} r={0.012} mat={metal()} /></React.Fragment>)}</group> : null}
        {sp > 0.5 ? <Seg a={[0.92, 1.45, 0.25]} b={[0.9, 1.12, 0.25]} r={0.009} mat={clay("#FFF0B8", { emissive: "#FFE08A", glow: 1 })} shadow={false} /> : null}
      </Studio>
      <Tag x={270} y={330} on={1} size={42}>թարթում է</Tag><Tag x={810} y={330} on={Math.min(1.06, pop(t, T.calm))} bg="#FFE9A8" size={42}>չի թարթում</Tag>
    </>
  );
};
const Disc: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.1, yaw: 0.05, pitch: 0.03 }, { at: T.pla.start, dur: 10, c: [0, 1.05, 0], h: 1.95, yaw: -0.05, pitch: 0.03 }]), d = ramp(t, T.disc - 0.5, 0.6), b0 = twk(t, 4);
  const cell = keep("twcells", () => { const o: V3[] = []; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (Math.hypot(x, y) < 5.3) o.push([x, y, 0]); return o; }), bs = cell.map((_, i) => twk(t, i * 3 + 1)), mean = bs.reduce((a, b) => a + b, 0) / bs.length;
  const bar = (x: number, b: number, on: number) => <div style={{ position: "absolute", left: x, top: 1010, width: 300, height: 66, borderRadius: 20, border: "5px solid #FFFFFF", background: "#1F2A55", boxSizing: "border-box", overflow: "hidden", opacity: on }}><div style={{ width: `${100 * b}%`, height: "100%", background: "#FFD54A" }} /></div>;
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.6} floor={false} bg="#1B2450" keyDir={[-2.6, 5, 4.6]} light={2.0} creases={0.3}>
        <Ball at={[-0.68, 1.22, 0]} r={0.055 * (0.6 + 0.7 * b0)} mat={clay("#FFE38A", { emissive: "#FFD54A", glow: 0.3 + Math.round(9 * b0) / 10 })} shadow={false} /><Star3 at={[-0.68, 1.22, -0.05]} s={0.5} b={b0} />
        {d > 0.03 ? <Copies shadow={false} geo={dotGeo()} mat={glowMat()} items={cell.map((q, i) => ({ p: [0.66 + q[0] * 0.082 * d, 1.22 + q[1] * 0.082 * d, 0] as V3, s: 0.041 * d, c: `#${new THREE.Color("#F3C98B").multiplyScalar(0.25 + 0.95 * bs[i]).getHexString()}` }))} /> : null}
      </Studio>
      <Tag x={270} y={330} on={Math.min(1.06, pop(t, T.dot))} size={44}>աստղ՝ 1 կետ</Tag><Tag x={810} y={330} on={Math.min(1.06, pop(t, T.disc))} size={44}>մոլորակ՝ շատ կետ</Tag>
      {bar(120, b0, ramp(t, T.dot, 0.3))}{bar(660, mean, ramp(t, T.sum - 0.5, 0.3))}
    </>
  );
};
const Sky2: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.7, 0], h: 3.2, yaw: 0.08, pitch: -0.02 }, { at: T.use.start, dur: 6, c: [0, 1.75, 0], h: 3.0, yaw: -0.04, pitch: -0.02 }]), k = ramp(t, T.notw - 0.2, 0.4);
  return (
    <>
      <Studio view={V} at={[0, 1.2, 0]} area={3.4} floor={false} bg="#202C5E" keyDir={[-3, 5, 4.4]} light={1.8} ambient={0.75}>
        <Ball at={[0, -5.5, -3]} r={[11, 5.6, 5]} mat={clay("#2F4A4A", { rough: 1 })} /><Ararat at={[-1.2, 1.0, -30]} s={0.2} k={0.4} />
        {([[-1.15, 2.6, 0.3], [-0.45, 3.05, 0.22], [0.25, 2.42, 0.24], [-0.95, 1.95, 0.2], [1.2, 1.95, 0.2], [0.5, 3.1, 0.2]] as number[][]).map(([x, y, s], i) => <Star3 key={i} at={[x, y, -1]} s={s} b={twk(t, i * 5 + 2)} />)}
        <Ball at={[1.02, 2.72, -1]} r={0.085 + 0.02 * k} mat={clay("#FFF0C9", { emissive: "#FFE3A0", glow: 1.2 })} shadow={false} />
        <Toy at={[-0.25, 0.1, 0.3]} yaw={0.5} look={HERO} pose={{ head: { pitch: -0.35, yaw: 0.1 }, arms: [{ swing: 0.05, bend: 0.3 }, { to: [0.36, 1.66, 0.2], pole: [1, -0.4, 0] }], face: { eyes: 1, smile: 0.8, look: [0.5, 0.8], open: 0.2 } }} />
      </Studio>
      <Tag p={[1.02, 2.72, -1]} view={V} dy={-88} dx={-40} on={Math.min(1.08, pop(t, T.planet - 0.1))} bg="#FFD43B" size={46}>մոլորա՞կ</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Balcony], [T.pat.start - 0.05, Path], [T.asp.start - 0.05, Road], [T.sta.start - 0.05, Orbit], [T.pla.start - 0.05, Disc], [T.use.start - 0.05, Sky2], [T.clo.start - 0.05, Balcony]], "Ինչո՞ւ են հեռվի|լույսերը թարթում", "Լամպը հանգիստ է,|թարթեցնողն օդն է", { dip: "#2B3566", band: "#DDE3F7" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: 0.1, name: "pop" }, { t: T.far, name: "pluck1" }, { t: T.near, name: "pluck2" }, { t: T.moves, name: "whoosh" }, { t: T.warm, name: "pop" }, { t: T.cold, name: "pop" }, { t: T.lot, name: "swish" }, { t: T.there, name: "ding" }, { t: T.shakes, name: "swish" }, { t: T.space, name: "whoosh" }, { t: T.calm, name: "chime" }, { t: T.dot, name: "pluck1" }, { t: T.disc, name: "pluck3" }, { t: T.planet, name: "ding" }, { t: T.isair, name: "whoosh" }];
};
export const TWINKLING_LIGHTS: StudioDef = { id: "TwinklingLights3D", short: "twinkling_lights", page: ["#1F2A55", "#1F2A55"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
