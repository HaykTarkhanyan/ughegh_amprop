// rice_cooker: a cooker without a chip knows when the rice is done (03_shorts/rice_cooker: script, FACTS.md). 3D studio (DECISIONS #77).
// The cooker is cut open and drawn from one state: water left, grain size, temperature at the bottom, how far the magnet has dropped. The heater is on only while the magnet holds.
// Colours: blue = water, orange = heat, red and white = the magnet, violet-grey = the ferrite and its little arrows, yellow = what is being said.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/rice_cooker.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, INKY, Lathe, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, fade, gloss, metal, shotAt } from "./studio";
import type { ToyLook, View } from "./studio";
import { HEAT, Soft, keep, rnd, smooth, vapour } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Gauge, Tiles, gaugeY } from "./parts/things";
import { Ararat } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  chip: S.at("hook", "չիպ"), how: S.at("hook", "Բա"),
  wat: S.beat("water"), n100: S.at("water", "100"), extra: S.at("water", "Ավելորդ"), vap: S.at("water", "գոլորշի"),
  yer: S.beat("yerevan"), n1000: S.at("yerevan", "1000"), n97: S.at("yerevan", "97"),
  jum: S.beat("jump"), rest: S.at("jump", "մնացածը"), dry: S.at("jump", "երբ"), hot: S.at("jump", "արագ"),
  mag: S.beat("magnet"), fer: S.at("magnet", "ֆերիտի", 0), cur: S.at("magnet", "հոսանքը"), but: S.at("magnet", "Բայց"), weak: S.at("magnet", "թուլանում"),
  cli: S.beat("click"), click: S.at("click", "չըխկ"), off: S.at("click", "անջատվում"),
  curie: S.beat("curie"), n770: S.at("curie", "770"), just: S.at("curie", "հենց"),
  clo: S.beat("closing"), hotb: S.at("closing", "տաքացավ"),
  hookEnd: S.beat("water").start, last: S.at("closing", "Նա") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;

const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true };
const SHELL = "#F4EDE2", ACC = "#D95B4A", POT = "#C9CFD8", WATER = "#5FB4E8";

// ---------------------------------------------------------------- the back half of a turned body, with its cut faces
type P2 = [number, number];
const Half: React.FC<{ name: string; pts: P2[]; c: string; cut?: string; o?: number; y?: number }> = ({ name, pts, c, cut, o, y = 0 }) => {
  const g = keep(`rchalf|${name}`, () => new THREE.LatheGeometry([...pts, pts[0]].map(([x, h]) => new THREE.Vector2(x, h)), 40, Math.PI / 2, Math.PI)), f = keep(`rcface|${name}`, () => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, h]) => new THREE.Vector2(x, h)))));
  const m = o === undefined ? clay(c, { rough: 0.45, side: THREE.DoubleSide }) : fade(c, o, { rough: 0.1, side: THREE.DoubleSide }), k = o === undefined ? clay(cut ?? c, { rough: 0.8, side: THREE.DoubleSide }) : m;
  return <group position={[0, y, 0]}><mesh geometry={g} material={m} castShadow={o === undefined} receiveShadow /><mesh geometry={f} material={k} position={[0, 0, 0.001]} /><mesh geometry={f} material={k} position={[0, 0, 0.001]} scale={[-1, 1, 1]} /></group>;
};
type St = { water: number; grain: number; on: number; drop: number; boil: number };
const GR = keep("rcgr", () => Array.from({ length: 330 }, (_, i) => { const a = Math.PI + rnd(`ga${i}`, 0.02, 0.98) * Math.PI, r = 0.405 * Math.sqrt(rnd(`gr${i}`)); return { x: r * Math.cos(a), z: r * Math.sin(a) * 0.98 - 0.012, h: rnd(`gh${i}`) }; }));
const Inside: React.FC<{ t: number; s: St; near?: boolean }> = ({ t, s, near }) => {
  const top = 0.205 + 0.3 * s.water, bed = 0.075 + 0.19 * s.grain, y = -0.052 * s.drop, glow = Math.round(10 * s.on) / 10;
  return (
    <group>
      <Half name="shell" pts={[[0.5, 0.0], [0.56, 0.0], [0.585, 0.1], [0.585, 0.62], [0.55, 0.69], [0.49, 0.69], [0.53, 0.6], [0.53, 0.1]]} c={SHELL} cut="#E2D3BF" />
      <Half name="base" pts={[[0, -0.03], [0.52, -0.03], [0.55, 0.0], [0.55, 0.012], [0, 0.012]]} c={ACC} cut="#B8463A" />
      <Half name="pot" pts={[[0, 0.17], [0.43, 0.17], [0.47, 0.22], [0.47, 0.715], [0.5, 0.715], [0.5, 0.695], [0.49, 0.695], [0.49, 0.212], [0.44, 0.147], [0, 0.147]]} c={POT} cut="#9AA3B2" />
      <mesh geometry={keep("rcheat", () => new THREE.LatheGeometry(([[0.13, 0.1], [0.38, 0.1], [0.38, 0.14], [0.13, 0.14], [0.13, 0.1]] as P2[]).map(([a, b]) => new THREE.Vector2(a, b)), 40, Math.PI / 2, Math.PI))} material={clay(s.on > 0.5 ? "#FF7F2A" : "#8E8790", { emissive: "#FF5A12", glow: 0.9 * glow, side: THREE.DoubleSide })} />
      {[-1, 1].map((q) => <RBox key={q} at={[q * 0.255, 0.12, 0.002]} size={[0.25, 0.04, 0.006]} r={0.002} mat={clay(s.on > 0.5 ? "#FF7F2A" : "#8E8790", { emissive: "#FF5A12", glow: 0.9 * glow })} />)}
      {/* ferrite under the pot, magnet and spring below it */}
      <mesh position={[0, 0.131, 0]} material={clay("#6F6A8C", { rough: 0.5 })} castShadow><cylinderGeometry args={[0.085, 0.085, 0.03, 32]} /></mesh>
      <group position={[0, y, 0]}><mesh position={[0, 0.1005, 0]} material={gloss("#D7263D")} castShadow><cylinderGeometry args={[0.07, 0.07, 0.03, 32]} /></mesh><mesh position={[0, 0.0755, 0]} material={gloss("#F4F1EC")}><cylinderGeometry args={[0.07, 0.07, 0.02, 32]} /></mesh></group>
      <Tube name={`rcspr${Math.round(s.drop * 12)}`} pts={Array.from({ length: 61 }, (_, i) => { const a = (i / 60) * Math.PI * 2 * 4.5, h = lerp(0.014, 0.066 + y, i / 60); return [0.047 * Math.cos(a), h, 0.047 * Math.sin(a)] as V3; })} r={0.0048} mat={metal("#7D8794")} />
      {/* the contact: closed while the magnet is up */}
      <Seg a={[0.07, 0.082 + y, 0.02]} b={[0.2, 0.062 + y * 0.75, 0.02]} r={0.0075} mat={metal("#D2A64C")} /><Ball at={[0.2, 0.062 + y * 0.75, 0.02]} r={0.015} mat={metal("#D2A64C")} /><Ball at={[0.2, 0.036 - 0.0, 0.02]} r={0.013} mat={metal("#D2A64C")} shadow={false} /><Seg a={[0.2, 0.034, 0.02]} b={[0.46, 0.034, 0.02]} r={0.007} mat={metal("#D2A64C")} />
      {s.water > 0.02 ? <Half name={`w${Math.round(s.water * 30)}`} pts={[[0, 0.172], [0.43, 0.172], [0.468, 0.222], [0.468, top], [0, top]]} c={WATER} o={0.38} /> : null}
      <GrainBed bed={bed} grain={s.grain} />
      {s.boil > 0.05 ? <Swarm max={46} shadow={false} mat={clay("#EAF7FF", { rough: 0.1, emissive: "#BFE6FF", glow: 0.35 })} pts={Array.from({ length: 46 }, (_, i) => { const u = (t * rnd(`bs${i}`, 0.7, 1.3) + rnd(`bu${i}`)) % 1, g = GR[i * 5]; return { p: [g.x * 0.95, lerp(0.19, top - 0.01, u), g.z * 0.9 + 0.005] as V3, r: s.water < 0.05 ? 0 : rnd(`br${i}`, 0.007, 0.017) * s.boil * (0.5 + 0.6 * u) }; })} /> : null}
      {s.boil > 0.05 && !near ? <Soft color="#FFFFFF" pts={vapour(t, 16, "rcst", [0, 0.86, -0.05], [0.55, 0.05, 0.2], 0.62, 0.1, 0.55 * s.boil, 0.5)} /> : null}
    </group>
  );
};
const grainGeo = () => keep("rcgrain", () => new THREE.SphereGeometry(1, 8, 6));
const GrainBed: React.FC<{ bed: number; grain: number }> = ({ bed, grain }) => {
  const m = keep("rcgm", () => clay("#FFFDF4", { rough: 0.5 })), d = new THREE.Object3D(), k = lerp(0.62, 1, grain);
  return <instancedMesh args={[grainGeo(), m, GR.length]} castShadow frustumCulled={false} ref={(x) => { if (!x) return; GR.forEach((g, i) => { d.position.set(g.x, 0.185 + bed * g.h, g.z); d.rotation.set(i * 1.3, i * 0.7, i * 2.1); d.scale.set(0.03 * k, 0.012 * k, 0.012 * k); d.updateMatrix(); x.setMatrixAt(i, d.matrix); }); x.instanceMatrix.needsUpdate = true; }} />;
};
// the whole cooker from outside; `lid` 0 closed, 1 lifted off; `down` the lever pressed (cooking)
const Cooker: React.FC<{ at?: V3; scale?: number; lid?: number; down?: number; face?: number; look?: [number, number] }> = ({ at = [0, 0, 0], scale = 1, lid = 0, down = 1, face = 0, look = [0, 0] }) => (
  <group position={at} scale={scale}>
    <Lathe name="rcbody" at={[0, 0, 0]} pts={[[0, 0], [0.52, 0], [0.55, 0.03], [0.585, 0.12], [0.585, 0.6], [0.55, 0.69], [0.49, 0.7], [0.47, 0.6], [0, 0.6]]} mat={clay(SHELL, { rough: 0.35, coat: 0.4 })} />
    <Lathe name="rcring" at={[0, 0, 0]} pts={[[0.5, -0.02], [0.56, -0.02], [0.575, 0.06], [0.55, 0.075], [0.5, 0.07]]} mat={clay(ACC, { rough: 0.4 })} />
    {[-1, 1].map((q) => <RBox key={q} at={[q * 0.63, 0.5, 0]} size={[0.12, 0.07, 0.22]} r={0.03} mat={clay(ACC, { rough: 0.4 })} />)}
    <group position={[0.75 * lid, 0.7 + 0.42 * Math.sin(Math.min(1, lid) * Math.PI * 0.5) - 0.0 * lid, 0.05 * lid]} rotation={[0, 0, -0.75 * lid]}><Lathe name="rclid" at={[0, 0, 0]} pts={[[0, 0.17], [0.16, 0.16], [0.36, 0.1], [0.52, 0.02], [0.54, -0.01], [0.5, -0.015], [0, 0.0]]} mat={clay("#DCE8EE", { rough: 0.15, coat: 0.8 })} /><Ball at={[0, 0.215, 0]} r={[0.075, 0.05, 0.075]} mat={clay(ACC, { rough: 0.4 })} /></group>
    <RBox at={[0, 0.2, 0.56]} size={[0.34, 0.26, 0.09]} r={0.03} mat={clay("#FFFFFF", { rough: 0.4 })} />
    <group position={[0, 0.16, 0.6]} rotation={[lerp(-0.28, 0.32, down), 0, 0]}><RBox at={[0, 0, 0.055]} size={[0.13, 0.03, 0.13]} r={0.012} mat={clay("#3B3642", { rough: 0.4 })} /></group>
    <Ball at={[-0.09, 0.275, 0.605]} r={0.02} mat={clay(down > 0.5 ? "#FF3B2F" : "#8E8790", { emissive: "#FF3B2F", glow: down > 0.5 ? 1.1 : 0 })} shadow={false} /><Ball at={[0.09, 0.275, 0.605]} r={0.02} mat={clay(down > 0.5 ? "#8E8790" : "#FFC933", { emissive: "#FFB400", glow: down > 0.5 ? 0 : 1.0 })} shadow={false} />
    {face > 0.02 ? <group scale={[1, face, 1]} position={[0, 0.5, 0]}>{[-0.14, 0.14].map((x) => <React.Fragment key={x}><Ball at={[x, 0, 0.565]} r={[0.062, 0.075, 0.03]} mat={clay("#FFFFFF", { rough: 0.3 })} shadow={false} /><Ball at={[x + 0.022 * look[0], 0.022 * look[1], 0.592]} r={[0.031, 0.038, 0.014]} mat={clay("#2B2530")} shadow={false} /></React.Fragment>)}<Tube name="rcsmile" pts={[[-0.06, -0.085, 0.583], [0, -0.11, 0.588], [0.06, -0.085, 0.583]]} r={0.009} mat={clay("#2B2530")} shadow={false} /></group> : null}
  </group>
);
const Kitchen: React.FC<{ V: View; children: React.ReactNode; tone?: [string, string]; floorY?: number }> = ({ V, children, tone = ["#CFE3DC", "#BFD8CF"] }) => (
  <Studio view={V} at={[0, 0.5, 0]} area={2.4} floor={false} bg="#DCEBE5" keyDir={[-2.8, 5, 4.4]} light={2.4} ambient={0.9}>
    <Tiles at={[0, 1.3, -1.35]} w={6.4} h={3.6} s={0.32} tone={tone} grout="#EEF6F2" />
    <RBox at={[0, -0.09, 0.9]} size={[7, 0.12, 4.6]} r={0.02} mat={clay("#E0B98C", { rough: 0.7 })} /><RBox at={[0, -1.1, 3.1]} size={[7, 1.95, 0.1]} r={0.01} mat={clay("#C99A68", { rough: 0.8 })} />{children}
  </Studio>
);

// ---------------------------------------------------------------- hook and closing
const Hook: Shot = ({ t, T }) => {
  const done = t > T.how + 0.75 ? 0 : 1, V = shotAt(t, [{ at: 0, c: [0.1, 0.62, 0], h: 2.05, yaw: 0.12, pitch: 0.12 }, { at: 0.01, dur: 8, c: [0.08, 0.64, 0], h: 1.85, yaw: -0.05, pitch: 0.12 }]), wow = ramp(t, T.how + 0.75, 0.25);
  return (
    <>
      <Kitchen V={V}>
        <Toy at={[-0.62, -0.62, -0.62]} yaw={0.5} scale={1.02} look={HERO} pose={{ lean: 0.1 + 0.06 * wow, arms: [{ to: [-0.12, 1.02, 0.36], pole: [-1, -0.5, 0] }, { to: [0.16, 1.02, 0.36], pole: [1, -0.5, 0] }], head: { yaw: 0.15, pitch: 0.2, roll: 0.08 * Math.sin(t * 1.3) }, face: { eyes: 1, brow: 0.9 * wow, worry: 0.3 * (1 - wow), smile: 0.1 + 0.3 * wow, open: 0.4 * wow, look: [0.7, -0.5] } }} />
        <Cooker at={[0.28, 0 + 0.004 * Math.sin(t * 40) * done, 0.1]} scale={0.98} down={done} />
        {done ? <Soft color="#FFFFFF" pts={vapour(t, 12, "rch", [0.28, 0.98, 0.1], [0.12, 0.03, 0.12], 0.6, 0.075, 0.6, 0.6)} /> : null}
      </Kitchen>
      <Tag p={[0.28, 0.16, 0.7]} view={V} dy={92} on={Math.min(1.12, pop(t, T.how + 0.75))} bg="#FFD43B" size={50}>չըխկ</Tag>
    </>
  );
};
const Closing: Shot = ({ t, T }) => {
  const lid = smooth((t - T.clo.start - 0.3) / 1.1), V = shotAt(t, [{ at: 0, c: [0, 0.55, 0.1], h: 2.1, yaw: -0.1, pitch: 0.2 }, { at: T.clo.start, dur: 7, c: [0, 0.56, 0.1], h: 1.95, yaw: 0.06, pitch: 0.2 }]);
  const pilaf = keep("rcpil", () => Array.from({ length: 170 }, (_, i) => { const a = rnd(`pa${i}`) * 6.283, r = 0.27 * Math.sqrt(rnd(`pr${i}`)); return { p: [r * Math.cos(a), 0.05 + 0.15 * (1 - (r / 0.29) ** 2) * rnd(`ph${i}`, 0.7, 1), r * Math.sin(a)] as V3, raisin: i % 13 === 0 }; }));
  return (
    <Kitchen V={V}>
      <Cooker at={[-0.12, 0, -0.1]} lid={lid} down={0} face={1} look={[lerp(0.6, 0, ramp(t, T.hotb - 0.4, 0.4)), lerp(0.5, -0.9, ramp(t, T.hotb - 0.4, 0.4))]} />
      <Soft color="#FFFFFF" pts={vapour(t, 14, "rcc", [-0.12, 0.8, -0.1], [0.3, 0.04, 0.2], 0.55, 0.085, 0.6 * lid, 0.45)} />
      <group position={[0.28, -0.02, 0.98]}><Lathe name="rcplate" at={[0, 0, 0]} pts={[[0, 0], [0.24, 0], [0.38, 0.045], [0.37, 0.058], [0.23, 0.02], [0, 0.02]]} mat={gloss("#F9F6F0")} />
        <Swarm max={160} r={0.03} mat={clay("#FFF3CF", { rough: 0.5 })} pts={pilaf.filter((q) => !q.raisin).map((q) => ({ p: q.p, r: 0.03 }))} /><Swarm max={20} mat={clay("#6B3A2E", { rough: 0.5 })} pts={pilaf.filter((q) => q.raisin).map((q) => ({ p: [q.p[0], q.p[1] + 0.02, q.p[2]] as V3, r: 0.034 }))} />
        <RBox at={[0.05, 0.215, 0.02]} size={[0.09, 0.035, 0.08]} r={0.01} rot={[0.1, 0.5, 0.08]} mat={clay("#FFD95A", { rough: 0.3 })} /></group>
    </Kitchen>
  );
};

// ---------------------------------------------------------------- inside: water, jump
const stateAt = (t: number, T: Tm): St & { temp: number } => {
  const up = smooth((t - T.wat.start - 0.4) / Math.max(1, T.n100 - T.wat.start)), dry = t < T.jum.start ? 0 : smooth((t - T.jum.start - 0.2) / Math.max(1, T.dry + 0.5 - T.jum.start)), jump = smooth((t - T.dry - 1.0) / Math.max(0.8, T.hot + 0.5 - T.dry - 1.0));
  return { water: 0.86 * (1 - dry), grain: t < T.jum.start ? 0.12 * up : lerp(0.12, 1, dry), on: 1, drop: 0, boil: t < T.jum.start ? ramp(t, T.n100 - 0.5, 0.7) : clamp01(1.4 * (1 - dry)), temp: t < T.jum.start ? lerp(24, 100, up) : lerp(97, 103, jump) };
};
const Cut: Shot = ({ t, T }) => {
  const s = stateAt(t, T), jum = t >= T.jum.start - 0.1, V = shotAt(t, [{ at: 0, c: [-0.2, 0.43, 0], h: 1.75, yaw: 0.05, pitch: 0.16 }, { at: T.wat.start, dur: 7, c: [-0.2, 0.43, 0], h: 1.62, yaw: -0.05, pitch: 0.16 }, { at: T.jum.start - 0.1, c: [-0.2, 0.42, 0], h: 1.62, yaw: -0.05, pitch: 0.16 }, { at: T.jum.start, dur: 6, c: [-0.2, 0.42, 0], h: 1.6, yaw: 0.05, pitch: 0.16 }]);
  const G: V3 = [-0.84, 0.0, 0.12], y = gaugeY(G, 0, 120, 0.82, s.temp);
  return (
    <>
      <Kitchen V={V}><group position={[0.06, 0, 0]}><Inside t={t} s={s} /></group><Gauge at={G} lo={0} hi={120} v={s.temp} h={0.82} step={20} /></Kitchen>
      <Tag p={[G[0], y, G[2]]} view={V} dx={-14} dy={-66} on={1} bg={s.temp > 99.5 && jum ? "#FFB27A" : "#FFFFFF"} size={46}>{`${Math.round(s.temp)}°`}</Tag>
      {!jum ? <Tag x={600} y={250} on={Math.min(1.06, pop(t, T.extra)) } bg="#FFD43B" size={46}>ջերմություն → գոլորշի</Tag> : <Tag x={600} y={250} on={Math.min(1.06, pop(t, T.dry + 0.9))} bg="#FFD43B" size={46}>հատակին ջուր չմնաց</Tag>}
    </>
  );
};
const Hill: Shot = ({ t, T }) => {
  const k = ramp(t, T.n97 - 0.5, 0.8), V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 3.7, yaw: 0.08, pitch: 0.05 }, { at: T.yer.start, dur: 7, c: [0, 0.95, 0], h: 3.4, yaw: -0.05, pitch: 0.05 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.6, 0]} area={4} floor={false} bg="#CFE6F5" keyDir={[-4, 6, 5]} light={2.4} fog={[12, 90]} fogColor="#DDEDF6">
        <Ararat at={[1.2, 0.7, -34]} s={0.26} />
        <RBox at={[0, -1.05, 2]} size={[16, 0.5, 9]} r={0.02} mat={clay("#5FB4E8", { rough: 0.15, coat: 0.8 })} />
        <Ball at={[0.55, -0.75, -0.4]} r={[1.9, 1.55, 1.2]} mat={clay("#B9C77E", { rough: 1 })} /><Ball at={[2.6, -0.9, -1.4]} r={[1.7, 1.3, 1.2]} mat={clay("#A5B86E", { rough: 1 })} />
        {[[-0.35, 0.5, 0.18], [1.3, 0.48, 0.12], [1.62, 0.28, 0.35], [-0.62, 0.3, 0.4]].map(([x, y, z], i) => <group key={i} position={[x, y, z - 0.2]}><RBox at={[0, 0.09, 0]} size={[0.24, 0.24, 0.2]} r={0.015} mat={clay(["#E6AE9E", "#DB9583", "#EBBBA8", "#D28D86"][i], { rough: 0.9 })} />{[-0.055, 0.055].map((q) => <RBox key={q} at={[q, 0.11, 0.1]} size={[0.045, 0.06, 0.01]} r={0.003} mat={clay("#FFE6A8", { emissive: "#FFD27A", glow: 0.4 })} shadow={false} />)}</group>)}
        <Cooker at={[0.5, 0.78, 0.1]} scale={0.62} /><Soft color="#FFFFFF" pts={vapour(t, 9, "rchl", [0.5, 1.4, 0.1], [0.08, 0.02, 0.08], 0.5, 0.06, 0.6, 0.6)} />
        {ramp(t, T.yer.start + 1.2, 0.5) > 0.05 ? <Arrow3 a={[-1.05, -0.78, 0.6]} d={[0, 1.56, 0]} color="#D7263D" k={ramp(t, T.yer.start + 1.2, 0.9)} r={0.028} /> : null}
      </Studio>
      <Tag p={[-1.05, 0.05, 0.6]} view={V} dx={-10} on={Math.min(1.06, pop(t, T.n1000))} size={46}>մոտ 1000 մ</Tag>
      <Tag x={250} y={1168} on={ramp(t, T.yer.start + 0.4, 0.3)} size={40}>ծովի մոտ՝ 100°</Tag>
      <Tag p={[0.5, 1.6, 0.1]} view={V} dy={-70} on={Math.min(1.08, pop(t, T.n97 - 0.3))} bg="#FFD43B" size={64}>{`${Math.round(lerp(100, 97, k))}°`}</Tag>
    </>
  );
};

// ---------------------------------------------------------------- under the pot: ferrite and magnet
const Under: Shot = ({ t, T }) => {
  const heat = smooth((t - T.but - 0.3) / Math.max(1, T.weak - T.but)), drop = clamp01(1.12 * smooth((t - T.click) / 0.16)), on = t < T.click + 0.08 ? 1 : 0;
  const V = shotAt(t, [{ at: 0, c: [0.02, 0.2, 0], h: 0.95, yaw: 0.12, pitch: 0.06 }, { at: T.mag.start, dur: 3, c: [0.045, 0.115, 0], h: 0.58, yaw: 0.05, pitch: 0.04 }, { at: T.but, dur: 6, c: [0.045, 0.115, 0], h: 0.53, yaw: -0.05, pitch: 0.04 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.15, 0]} area={1.1} floor={false} bg="#EADFD2" keyDir={[-1.6, 2.2, 3.4]} light={2.3} ambient={1}>
        <RBox at={[0, -0.1, 0.5]} size={[5, 0.12, 4]} r={0.02} mat={clay("#E0B98C", { rough: 0.7 })} />
        <Inside t={t} s={{ water: 0, grain: 1, on, drop, boil: 0 }} near />
        {/* the ferrite's little arrows: in line while it is cool, every way when it is hot */}
        {[-0.058, -0.02, 0.02, 0.058].map((x, i) => { const w = heat * (1.9 * Math.sin(t * (7 + i) + i * 2.4) + (i % 2 ? 1.4 : -1.2)), L = 0.02; return <Arrow3 key={i} a={[x - (L / 2) * Math.sin(w), 0.131 + (L / 2) * Math.cos(w), 0.088]} d={[L * Math.sin(w), -L * Math.cos(w), 0]} color="#FFD43B" r={0.0028} />; })}
      </Studio>
      <Tag p={[-0.085, 0.131, 0.05]} view={V} dx={-128} dy={-34} on={Math.min(1.06, pop(t, T.fer))} line="#6F6A8C" size={44}>ֆերիտ</Tag>
      <Tag p={[-0.07, 0.09, 0.05]} view={V} dx={-140} dy={44} on={Math.min(1.06, pop(t, T.mag.start + 0.35))} line="#D7263D" size={44}>մագնիս</Tag>
      <Tag p={[0.2, 0.05, 0.02]} view={V} dx={-20} dy={104} on={Math.min(1.06, pop(t, T.cur)) * (1 - ramp(t, T.click, 0.15))} bg="#FFE08A" size={40}>հոսանքը միացված է</Tag>
      <Tag p={[0.2, 0.05, 0.02]} view={V} dx={-20} dy={104} on={Math.min(1.06, pop(t, T.click + 0.25))} bg="#D9D5DE" size={40}>անջատվեց</Tag>
      <Tag x={540} y={250} on={ramp(t, T.but, 0.3)} bg={heat > 0.9 ? "#FFB27A" : "#FFFFFF"} size={58}>{heat > 0.95 ? "մոտ 103°" : `${Math.round(lerp(97, 103, heat))}°`}</Tag>
      <Tag x={540} y={400} on={Math.min(1.15, pop(t, T.click)) * (1 - ramp(t, T.click + 1.3, 0.3))} bg="#FFD43B" size={76}>չըխկ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the Curie point: a nail on a magnet over a flame
const Curie: Shot = ({ t, T }) => {
  const g = smooth((t - T.curie.start - 0.8) / Math.max(1, T.n770 - T.curie.start - 0.4)), fall = Math.max(0, t - T.n770 - 0.25), y = Math.max(0.06, 0.98 - 4.2 * fall * fall), T0 = Math.round(lerp(20, 770, g));
  const V = shotAt(t, [{ at: 0, c: [0.05, 0.8, 0], h: 2.1, yaw: 0.1, pitch: 0.05 }, { at: T.curie.start, dur: 9, c: [0.05, 0.8, 0], h: 1.95, yaw: -0.04, pitch: 0.05 }]);
  const hot = `#${new THREE.Color("#8E959F").lerp(new THREE.Color("#FF5A1F"), Math.round(g * 12) / 12).getHexString()}`, Y = (c: number) => 1130 - (c / 800) * 700, just = ramp(t, T.just - 0.4, 0.4);
  return (
    <>
      <Studio view={V} at={[0, 0.7, 0]} area={2.4} bg="#E6DEF0" keyDir={[-2.4, 4, 4]} light={2.2}>
        <RBox at={[0, 1.6, -1.5]} size={[8, 5, 0.1]} r={0.01} mat={clay("#D5CAE4", { rough: 0.95 })} />
        <group position={[0.42, 1.36, 0]}><mesh material={gloss("#D7263D")} rotation={[0, 0, 0]} castShadow><torusGeometry args={[0.2, 0.07, 16, 40, Math.PI]} /></mesh>{[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[q * 0.2, 0, 0]} b={[q * 0.2, -0.13, 0]} r={0.07} mat={gloss("#D7263D")} /><RBox at={[q * 0.2, -0.22, 0]} size={[0.14, 0.12, 0.14]} r={0.02} mat={clay("#F4F1EC")} /></React.Fragment>)}</group>
        <Seg a={[0.42, 1.62, 0]} b={[0.42, 2.7, 0]} r={0.014} mat={metal("#7D8794")} />
        <group position={[0.42, y + 0.02, fall > 0 ? 0.05 : 0]} rotation={[0, 0, fall > 0 ? 0.5 * Math.min(1, fall * 3) : 0]}><Seg a={[-0.27, 0.06, 0]} b={[0.2, 0.06, 0]} r={0.026} mat={clay(hot, { rough: 0.4, metal: 0.4, emissive: "#FF4A0A", glow: Math.round(g * 8) / 10 })} /><Seg a={[0.2, 0.06, 0]} b={[0.3, 0.06, 0]} r={0.026} r2={0.004} mat={clay(hot, { rough: 0.4, metal: 0.4, emissive: "#FF4A0A", glow: Math.round(g * 8) / 10 })} /><Ball at={[-0.28, 0.06, 0]} r={[0.018, 0.06, 0.06]} mat={clay(hot, { emissive: "#FF4A0A", glow: Math.round(g * 8) / 10 })} /></group>
        {[[0.42, 0.62, 0.11, "#FF8A2A"], [0.42, 0.56, 0.065, "#FFD95A"]].map(([x, h, r, c], i) => <Ball key={i} at={[(x as number) + 0.012 * Math.sin(t * 11 + i), h as number, 0.02 * i]} r={[r as number, (r as number) * (1.9 + 0.2 * Math.sin(t * 13 + i * 2)), r as number]} mat={clay(c as string, { emissive: c as string, glow: 0.9 })} shadow={false} />)}
        <Lathe name="rcburn" at={[0.42, 0, 0]} pts={[[0, 0], [0.2, 0], [0.2, 0.04], [0.06, 0.07], [0.05, 0.42], [0, 0.42]]} mat={metal("#9AA3B2")} />
      </Studio>
      {/* the scale, true to size: 100 and the ferrite's limit nearly touch, iron is far up */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, fontFamily: FONT, fontWeight: 850 }}>
        <rect x={150} y={Y(800)} width={46} height={700} rx={23} fill="#FFFFFF" stroke="#2E2933" strokeWidth={5} /><rect x={156} y={Y(T0)} width={34} height={Math.max(20, Y(0) - Y(T0) - 6)} rx={17} fill={HEAT} />
        {([[770, "երկաթ՝ 770°", ramp(t, T.n770, 0.3)], [103, "ֆերիտ", just]] as [number, string, number][]).map(([c, s, on]) => <g key={s} opacity={on}><path d={`M196 ${Y(c)}H232`} stroke="#2E2933" strokeWidth={6} /><text x={244} y={Y(c) + (c === 103 ? -8 : 14)} fontSize={42} fill={c === 103 ? "#5C5684" : "#2E2933"}>{s}</text></g>)}
        <g opacity={just}><path d={`M196 ${Y(97)}H232`} stroke="#3E93C9" strokeWidth={6} /><text x={244} y={Y(97) + 38} fontSize={42} fill="#2F7FB3">ջրի եռալը</text></g>
      </svg>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Hook], [T.wat.start - 0.05, Cut], [T.yer.start - 0.05, Hill], [T.jum.start - 0.05, Cut], [T.mag.start - 0.05, Under], [T.curie.start - 0.05, Curie], [T.clo.start - 0.05, Closing]], "Որտեղի՞ց գիտի,|որ բրինձը պատրաստ է", "Բրնձից գլուխ չի հանում,|միայն տաքությունն է զգում", { dip: "#EEF6F2", band: "#DCEBE5" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.how + 0.75, name: "click" }, { t: T.n100, name: "ding" }, { t: T.vap, name: "whoosh" }, { t: T.n1000, name: "pop" }, { t: T.n97 - 0.3, name: "pluck2" }, { t: T.rest, name: "swish" }, { t: T.hot, name: "pluck3" }, { t: T.fer, name: "pop" }, { t: T.cur, name: "pluck1" }, { t: T.click, name: "click" }, { t: T.click + 0.12, name: "thud" }, { t: T.n770 + 0.55, name: "thud" }, { t: T.just, name: "pop" }, { t: T.hotb, name: "chime" }];
};
export const RICE_COOKER: StudioDef = { id: "RiceCooker3D", short: "rice_cooker", page: ["#DCEBE5", "#E0B98C"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
