// armenia_internet: how one cable, and people say one spade, cut most of Armenia off the internet in 2011 (03_shorts/armenia_internet: script, FACTS.md). 3D studio (DECISIONS #77).
// The map is drawn from real borders (Natural Earth, 1:110m). What is only said stays marked as said: the woman's scenes carry «նկարազարդում» on the source line, the two counts stand side by side.
// Colours: turquoise = connected (screens, the light in the cable), dark grey = cut off, orange = the cable's road, violet = the second road.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/armenia_internet.json";
import { mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, Lathe, Puff, RBox, Seg, Studio, Tag, Toy, Tube, clay, curveAt, fade, gloss, metal, shotAt } from "./studio";
import type { View } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies } from "./parts/folk";
import { Chair, seated } from "./parts/things";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  off: S.at("hook", "անջատվեց"), hacker: S.at("hook", "հաքեր"), spade: S.at("hook", "բահ"),
  sto: S.beat("story"), digs: S.at("story", "հողի"), hit: S.at("story", "բահով"),
  cab: S.beat("cable"), glass: S.at("cable", "ապակե"), light: S.at("cable", "լույս", 0), letter: S.at("cable", "նամակը"),
  map: S.beat("map"), poti: S.at("map", "Փոթի"), rail: S.at("map", "երկաթուղու"), n90: S.at("map", "90"),
  dar: S.beat("dark"), d90: S.at("dark", "90"), less: S.at("dark", "Հայկական"), half: S.at("dark", "կեսը"),
  den: S.beat("deny"), wood: S.at("deny", "ցախ"), how: S.at("deny", "Մալուխի"),
  sec: S.beat("second"), iran: S.at("second", "Իրանով"), works: S.at("second", "շարունակեց"), two: S.at("second", "երկրորդ"),
  clo: S.beat("closing"), one: S.at("closing", "բահն"), pics: S.at("closing", "նկարները"), where: S.at("closing", "տեղ"),
  hookEnd: S.beat("story").start, last: S.at("closing", "մեկն") - 0.2, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;

const ON = "#25C7B7", OFF = "#4A4553", ROAD = "#FF8A2A", ALT = "#8A5CF0";
// ---------------------------------------------------------------- the map: longitude, latitude -> metres on the table, north away from us
const K = 0.62, pr = (lon: number, lat: number): [number, number] => [(lon - 44.3) * 0.75 * K, (lat - 40.6) * K], on3 = (lon: number, lat: number, y = 0): V3 => { const [x, z] = pr(lon, lat); return [x, y, -z]; };
const ARM: [number, number][] = [[43.58, 41.09], [44.97, 41.25], [45.18, 40.99], [45.56, 40.81], [45.36, 40.56], [45.89, 40.22], [45.61, 39.9], [46.03, 39.63], [46.48, 39.46], [46.51, 38.77], [46.14, 38.74], [45.74, 39.32], [45.74, 39.47], [45.3, 39.47], [45.0, 39.74], [44.79, 39.71], [44.4, 40.01], [43.66, 40.25], [43.75, 40.74]];
const GEO: [number, number][] = [[41.55, 41.54], [41.7, 41.96], [41.45, 42.65], [40.88, 43.01], [40.32, 43.13], [39.96, 43.43], [40.08, 43.55], [40.92, 43.38], [42.39, 43.22], [43.76, 42.74], [43.93, 42.55], [44.54, 42.71], [45.47, 42.5], [45.78, 42.09], [46.4, 41.86], [46.15, 41.72], [46.64, 41.18], [46.5, 41.06], [45.96, 41.12], [45.22, 41.41], [44.97, 41.25], [43.58, 41.09], [42.62, 41.58]];
// the mainland round the Black Sea: the Turkish coast, Georgia's, the Russian one, then far away
const MAIN: [number, number][] = [[33, 41.95], [35, 42.0], [36.2, 41.3], [38.0, 40.98], [39.6, 41.03], [40.6, 41.1], [41.55, 41.54], [41.7, 41.96], [41.45, 42.65], [40.88, 43.01], [40.0, 43.4], [39.0, 44.05], [37.8, 44.65], [36.6, 45.2], [36.6, 50], [58, 50], [58, 31], [33, 31]];
const POTI: [number, number] = [41.67, 42.15], KSANI: [number, number] = [44.45, 41.86];
const LAND = 0.075, NORTH = [on3(37.2, 42.9, 0.03), on3(39.4, 42.75, 0.03), on3(...POTI, 0.11), on3(42.7, 42.2, 0.11), on3(43.6, 42.02, 0.11), on3(...KSANI, 0.11), on3(44.82, 41.68, 0.11), on3(44.78, 41.25, 0.11), on3(44.5, 40.85, 0.11), on3(44.5, 40.2, 0.11)], SOUTH = [on3(46.6, 37.3, 0.07), on3(46.3, 38.35, 0.09), on3(46.3, 38.95, 0.11), on3(45.7, 39.6, 0.11), on3(45.0, 39.95, 0.11), on3(44.5, 40.2, 0.11)];
const inside = (x: number, y: number, p: [number, number][]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const SPOTS = keep("aispots", () => { const o: [number, number][] = []; for (let i = 0; o.length < 40 && i < 9000; i++) { const x = rnd(`ax${i}`, 43.6, 46.5), y = rnd(`ay${i}`, 38.8, 41.2); if (inside(x, y, ARM) && inside(x + 0.09, y, ARM) && inside(x - 0.09, y, ARM) && o.every(([a, b]) => Math.hypot((a - x) * 0.75, b - y) > 0.2)) o.push([x, y]); } return o; });
// little screens standing on Armenia: `dead(i)` 0 connected .. 1 cut off
const Screens: React.FC<{ dead: (i: number) => number; t: number; s?: number }> = ({ dead, t, s = 1 }) => {
  const g = keep("aiph", () => new THREE.BoxGeometry(0.075, 0.135, 0.018).translate(0, 0.0675, 0)), sc = keep("aisc", () => new THREE.PlaneGeometry(0.06, 0.112).translate(0, 0.0685, 0.0101)), m = keep("aiscm", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }));
  const it = SPOTS.map(([a, b], i) => { const p = on3(a, b, LAND), d = dead(i); return { p, d, i }; });
  return <><Copies geo={g} mat={clay("#FFFFFF", { rough: 0.4 })} items={it.map((q) => ({ p: q.p, s, c: "#2F2B38" }))} /><Copies shadow={false} geo={sc} mat={m} items={it.map((q) => ({ p: q.p, s, c: q.d > 0.5 ? OFF : Math.sin(t * 3 + q.i * 1.7) > 0.7 ? "#7DEBDD" : ON }))} /></>;
};
const flat = (p: [number, number][]) => p.map(([a, b]) => pr(a, b));
const Map3: React.FC<{ V: View; t: number; dead: (i: number) => number; north: number; cut?: boolean; south?: number; nPulse?: number; children?: React.ReactNode; size?: number }> = ({ V, t, dead, north, cut, south = 0, nPulse = 1, children, size = 1 }) => (
  <Studio view={V} at={[0, 0, 0]} area={3.6} floor={false} bg="#A9D3E8" keyDir={[-3.2, 6, 3]} light={2.3} ambient={0.85} creases={0.6}>
    <RBox at={[0, -0.14, 0]} size={[16, 0.2, 14]} r={0.02} mat={clay("#A9D3E8", { rough: 0.35, coat: 0.3 })} />
    <group rotation={[-Math.PI / 2, 0, 0]}><Puff name="aimain" pts={flat(MAIN)} at={[0, 0, -0.05]} depth={0.04} bevel={0.012} smooth={false} mat={clay("#EADFC9", { rough: 0.95 })} /><Puff name="aigeo" pts={flat(GEO)} at={[0, 0, 0.0]} depth={0.03} bevel={0.012} smooth={false} mat={clay("#F6DFA0", { rough: 0.95 })} /><Puff name="aiarm" pts={flat(ARM)} at={[0, 0, 0.0]} depth={0.05} bevel={0.014} smooth={false} mat={clay("#F2A98F", { rough: 0.9 })} /></group>
    {[...NORTH.slice(2, 9)].flatMap((p, i, a) => i ? Array.from({ length: 7 }, (_, k) => { const q = mix3(a[i - 1], p, k / 7), d = Math.atan2(p[0] - a[i - 1][0], p[2] - a[i - 1][2]); return <RBox key={`${i}|${k}`} at={[q[0], 0.062, q[2]]} size={[0.11, 0.012, 0.022]} r={0.004} rot={[0, d, 0]} mat={clay("#B49A7C", { rough: 0.9 })} shadow={false} />; }) : [])}
    <Tube name="ainorth" pts={NORTH} r={0.021} to={north} mat={clay(cut ? "#6C6675" : ROAD, { emissive: cut ? "#000000" : ROAD, glow: cut ? 0 : 0.35 })} />
    {south > 0.02 ? <Tube name="aisouth" pts={SOUTH} r={0.014} to={south} mat={clay(ALT, { emissive: ALT, glow: 0.35 })} /> : null}
    {[...(north > 0.98 && !cut ? Array.from({ length: 9 * nPulse }, (_, i) => curveAt(NORTH, (t * 0.22 + i / (9 * nPulse)) % 1)) : []), ...(south > 0.95 ? Array.from({ length: 4 }, (_, i) => curveAt(SOUTH, (t * 0.3 + i / 4) % 1)) : [])].map((p, i) => <Ball key={i} at={[p.x, p.y + 0.012, p.z]} r={0.036} mat={clay("#FFFFFF", { emissive: "#D8FFF9", glow: 1.1 })} shadow={false} />)}
    {cut ? [-1, 1].map((q) => <Seg key={q} a={on3(KSANI[0] - 0.1, KSANI[1] - 0.16 * q, 0.16)} b={on3(KSANI[0] + 0.1, KSANI[1] + 0.16 * q, 0.16)} r={0.018} mat={clay("#D7263D", { emissive: "#D7263D", glow: 0.4 })} />) : null}
    <Screens dead={dead} t={t} s={size} />{children}
  </Studio>
);
const Spade: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}><Seg a={[0, 0.3, 0]} b={[0, 1.15, 0]} r={0.024} mat={clay("#B9824E", { rough: 0.7 })} /><Seg a={[-0.09, 1.17, 0]} b={[0.09, 1.17, 0]} r={0.024} mat={clay("#8E5F36", { rough: 0.7 })} /><Seg a={[0, 0.24, 0]} b={[0, 0.42, 0]} r={0.034} mat={metal("#8B94A3")} /><Puff name="aiblade" pts={[[-0.115, 0.3], [0.115, 0.3], [0.12, 0.12], [0.06, 0.02], [0, 0], [-0.06, 0.02], [-0.12, 0.12]]} at={[0, 0, -0.012]} depth={0.012} bevel={0.006} mat={metal("#A7B0BD")} /></group>
);

// an elderly woman's headscarf, tied under the chin, with grey hair in front
const Kerchief: React.FC = () => {
  const m = clay("#D9775A", { rough: 0.95 }), g = clay("#D8D4DA", { rough: 0.9 });
  return (
    <>
      <Ball at={[0, 0.05, -0.043]} r={[0.238, 0.22, 0.215]} mat={m} />{[-1, 1].map((q) => <React.Fragment key={q}><Seg a={[q * 0.2, 0.02, 0.03]} b={[q * 0.06, -0.205, 0.1]} r={0.043} mat={m} /><Seg a={[q * 0.015, -0.225, 0.13]} b={[q * 0.065, -0.33, 0.165]} r={0.024} r2={0.034} mat={m} /><Ball at={[q * 0.062, 0.148, 0.148]} r={[0.075, 0.03, 0.036]} rot={[0, 0, -q * 0.35]} mat={g} /><Ball at={[q * 0.17, 0.05, 0.105]} r={[0.022, 0.06, 0.03]} mat={g} /></React.Fragment>)}
      <Ball at={[0, -0.215, 0.125]} r={0.042} mat={m} />{Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, h = 0.25 + 0.7 * ((i * 0.37) % 1), r = Math.sqrt(1 - h * h); return <Ball key={i} at={[0.238 * r * Math.cos(a), 0.05 + 0.22 * h, -0.043 + 0.215 * r * Math.sin(a)]} r={0.014} mat={clay("#FFF1D6")} shadow={false} />; })}
    </>
  );
};

// ---------------------------------------------------------------- shots
const Hook: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0.12, 0.05, -0.12], h: 2.45, yaw: 0, pitch: 0.92 }, { at: 0.01, dur: 9, c: [0.12, 0.05, -0.12], h: 2.25, yaw: 0.05, pitch: 0.95 }]);
  const k = smooth((t - T.spade + 0.35) / 0.35), b = on3(KSANI[0], KSANI[1], 0.1 + 1.3 * (1 - k)), sh = t > T.spade && t < T.spade + 0.35 ? 0.012 * Math.sin(t * 70) : 0;
  return (
    <Map3 V={V} t={t} north={1} cut={t > T.off} dead={(i) => (i % 10 !== 3 && t > T.off + 0.1 * rnd(`df${i}`) ? 1 : 0)} size={1.15}>
      {t > T.spade - 0.45 ? <Spade at={[b[0] + sh, b[1], b[2]]} rot={[0.25, 0.35, -0.28]} s={1.05} /> : null}
    </Map3>
  );
};
const Field: Shot = ({ t, T }) => {
  const d = Math.max(0, t - T.digs + 0.2), hit = t > T.hit, u = hit ? 1 : 0.5 + 0.5 * Math.sin(d * 5), dep = hit ? 1 : 0.35 + 0.3 * u, V = shotAt(t, [{ at: 0, c: [0.1, 0.72, 0], h: 2.55, yaw: 0.22, pitch: 0.08 }, { at: T.sto.start, dur: 5, c: [0.12, 0.55, 0], h: 2.4, yaw: 0.05, pitch: 0.08 }, { at: T.hit - 0.4, dur: 1.2, c: [0.2, 0.42, 0], h: 2.15, yaw: 0, pitch: 0.06 }]);
  const lean = 0.34 + 0.14 * u, sx = 0.47, sy = -0.52 * dep + 0.06;
  return (
    <Studio view={V} at={[0.1, 0.5, 0]} area={3} floor={false} bg="#CFE6F2" keyDir={[-3, 5, 4.6]} light={2.4} fog={[9, 40]} fogColor="#DCECF3">
      <Ball at={[-3.5, -1.6, -8]} r={[6, 3, 3]} mat={clay("#A9BF7E", { rough: 1 })} /><Ball at={[4.6, -1.9, -9]} r={[7, 3.6, 3]} mat={clay("#BCCB8D", { rough: 1 })} />
      {/* the ground, cut open in front: grass, soil, the cable in it */}
      <RBox at={[0, -0.08, -1.9]} size={[12, 0.16, 4.1]} r={0.03} mat={clay("#9DB86B", { rough: 1 })} /><RBox at={[0, -0.95, -1.95]} size={[12, 1.62, 4.0]} r={0.02} mat={clay("#A87B52", { rough: 1 })} /><RBox at={[0, -2.6, -1.9]} size={[12, 1.8, 4.05]} r={0.02} mat={clay("#8A6241", { rough: 1 })} />
      {Array.from({ length: 34 }, (_, i) => <Ball key={i} at={[rnd(`st${i}`, -2.4, 2.4), rnd(`su${i}`, -2.6, -0.28), 0.052]} r={[rnd(`sv${i}`, 0.02, 0.07), rnd(`sw${i}`, 0.02, 0.045), 0.03]} mat={clay(i % 3 ? "#C79C70" : "#7A5538", { rough: 1 })} shadow={false} />)}
      <Seg a={[-4, -0.5, 0.075]} b={[4, -0.5, 0.075]} r={0.045} mat={clay("#2F2B38", { rough: 0.5 })} /><Seg a={[-4, -0.5, 0.105]} b={[hit ? sx - 0.05 : 4, -0.5, 0.105]} r={0.012} mat={clay(ROAD, { emissive: ROAD, glow: 0.6 })} shadow={false} />{hit ? null : <Ball at={[((t * 1.6) % 4) - 2, -0.5, 0.12]} r={0.03} mat={clay("#FFFFFF", { emissive: "#D8FFF9", glow: 1.1 })} shadow={false} />}
      {/* rails behind her */}
      {[-1.7, -2.25].map((z) => <Seg key={z} a={[-6, 0.07, z]} b={[6, 0.07, z]} r={0.025} mat={metal("#8B94A3")} />)}{Array.from({ length: 19 }, (_, i) => <RBox key={i} at={[-4.5 + i * 0.5, 0.02, -1.97]} size={[0.13, 0.05, 0.95]} r={0.01} mat={clay("#7B5A40", { rough: 1 })} />)}
      <Toy at={[-0.12, 0, -0.18]} yaw={0.95} scale={0.95} look={{ top: "#7B5EA7", legs: "#5C4A7E", hair: "#D8D4DA", skin: "#EDB98F", style: "bald", logo: false, shoes: "#3B3642" }} onTorso={<><Lathe name="aiskirt" at={[0, 0, 0]} scale={[1, 1, 1.22]} rot={[-0.3, 0, 0]} pts={[[0.3, -0.6], [0.285, -0.35], [0.2, -0.04], [0.16, 0.07]]} mat={clay("#5C4A7E", { rough: 0.95, side: THREE.DoubleSide })} /></>} onHead={<Kerchief />}
        pose={{ lean, hip: -0.05 - 0.03 * u, feet: [{ p: [-0.12, 0, 0.02] }, { p: [0.12, 0, 0.2] }], arms: [{ to: [-0.02, 1.06 - 0.1 * u, 0.5], pole: [-1, -0.4, 0] }, { to: [0.1, 0.82 - 0.1 * u, 0.52], pole: [1, -0.4, 0] }], face: { eyes: 0.85, smile: 0, look: [0, -0.7] } }} />
      <Spade at={[sx, sy, 0.13]} rot={[0.05, 0.5, 0.34]} s={1.0} />
      {hit ? Array.from({ length: 7 }, (_, i) => { const q = Math.min(1, (t - T.hit) / 0.7), a = (i / 7) * 6.28; return q < 1 ? <Ball key={i} at={[sx + 0.02 + 0.3 * q * Math.cos(a), -0.48 + 0.3 * q * Math.sin(a), 0.16]} r={0.02 * (1 - q)} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 1 })} shadow={false} /> : null; }) : null}
    </Studio>
  );
};
const FIB = ["#2F6FE0", "#F2A541", "#3FA45B", "#8E5F36", "#8B94A3", "#F6F4F2", "#D7263D"];
const Cable: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [-0.35, 0.9, 0], h: 2.1, yaw: 0.5, pitch: 0.16 }, { at: T.cab.start, dur: 3.2, c: [0.5, 0.9, 0], h: 1.75, yaw: 0.3, pitch: 0.14 }, { at: T.glass, dur: 2.6, c: [1.1, 0.9, 0], h: 1.3, yaw: 0.16, pitch: 0.12 }]), lit = ramp(t, T.light - 0.2, 0.4);
  const L: [number, number, string, number][] = [[-3.2, -0.35, "#2F2B38", 0.4], [-3.2, 0.0, "#9AA3B2", 0.33], [-3.2, 0.28, "#F1ECE2", 0.25]];
  return (
    <>
      <Studio view={V} at={[0.2, 0.9, 0]} area={2.6} floor={false} bg="#D9E9EC" keyDir={[-2.6, 4.4, 4.4]} light={2.3}>
        <RBox at={[0, -0.02, 0]} size={[12, 0.1, 9]} r={0.02} mat={clay("#C5DADF", { rough: 0.9 })} />
        {L.map(([a, b, c, r], i) => <mesh key={i} position={[(a + b) / 2, 0.9, 0]} rotation={[0, 0, Math.PI / 2]} material={i === 1 ? metal(c) : clay(c, { rough: 0.55 })} castShadow><cylinderGeometry args={[r, r, b - a, 48]} /></mesh>)}
        {Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283; return <Seg key={i} a={[-0.35, 0.9 + 0.335 * Math.cos(a), 0.335 * Math.sin(a)]} b={[0.0, 0.9 + 0.335 * Math.cos(a), 0.335 * Math.sin(a)]} r={0.024} mat={metal("#7D8794")} shadow={false} />; })}
        {/* each fibre: a coloured coating, then the bare glass; the light runs inside the glass */}
        {FIB.map((c, i) => { const a = (i / 7) * 6.283 + 0.4, s = (x: number): V3 => { const k = 0.13 + 0.17 * smooth((x - 0.25) / 1.2); return [x, 0.9 + k * Math.cos(a), k * Math.sin(a)]; }; const P = [0.2, 0.45, 0.7, 0.95].map(s), G = [0.95, 1.2, 1.5, 1.9].map(s); return (
          <React.Fragment key={i}><Tube name={`aif${i}`} pts={P} r={0.034} mat={clay(c, { rough: 0.4 })} /><Tube name={`aig${i}`} pts={G} r={0.021} mat={fade("#DDF7FF", 0.62, { rough: 0.05, coat: 1 })} />
            {lit > 0.05 ? [0, 1, 2].map((j) => { const p = curveAt(G, (t * 1.1 + j / 3 + i * 0.13) % 1); return <Ball key={j} at={[p.x, p.y, p.z]} r={[0.075, 0.026 * lit, 0.026 * lit]} mat={clay("#FFFFFF", { emissive: "#7DF5E8", glow: 1.3 })} shadow={false} />; }) : null}</React.Fragment>); })}
      </Studio>
      <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.cab.start + 0.4)) * (1 - ramp(t, T.glass - 0.2, 0.2))} size={48}>օպտիկական մալուխ</Tag>
      <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.glass)) * (1 - ramp(t, T.letter - 0.3, 0.2))} size={48}>ապակե թելեր</Tag>
      <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.letter - 0.1))} bg="#BFF3EC" size={48}>քո նամակը՝ լույսով</Tag>
    </>
  );
};
const Road: Shot = ({ t, T }) => {
  const sec = t >= T.sec.start - 0.1, go = sec ? 1 : 0.22 * smooth((t - T.map.start - 0.1) / Math.max(0.5, T.poti - T.map.start)) + 0.78 * smooth((t - T.poti - 0.2) / Math.max(1, T.n90 - T.poti - 0.6)), s = sec ? smooth((t - T.iran + 0.5) / 1.3) : 0;
  const V = sec ? shotAt(t, [{ at: 0, c: [0.35, 0, 0.45], h: 2.75, yaw: 0.05, pitch: 0.95 }, { at: T.sec.start, dur: 7, c: [0.4, 0, 0.5], h: 2.6, yaw: -0.05, pitch: 0.98 }]) : shotAt(t, [{ at: 0, c: [-1.35, 0, -0.9], h: 2.7, yaw: -0.04, pitch: 0.95 }, { at: T.poti, dur: 3, c: [-0.35, 0, -0.45], h: 2.95, yaw: 0.02, pitch: 0.95 }]);
  return (
    <>
      <Map3 V={V} t={t} north={go} cut={sec} south={s} dead={(i) => (sec ? (i % 10 === 3 || (i % 3 === 0 && t > T.works - 0.3 + 0.03 * i) ? 0 : 1) : go > 0.97 ? 0 : 1)} size={1.1} />
      {!sec ? <><Tag p={on3(38.9, 42.2)} view={V} on={ramp(t, T.map.start + 0.3, 0.3)} size={38} bg="#D8EEF8">Սև ծով</Tag><Tag p={on3(POTI[0], POTI[1], 0.12)} view={V} dy={-58} on={Math.min(1.06, pop(t, T.poti))} size={40}>Փոթի</Tag><Tag p={on3(43.3, 42.45, 0.1)} view={V} dy={-40} on={ramp(t, T.rail, 0.3)} size={34} bg="#FBEFC9">Վրաստան</Tag><Tag x={540} y={236} on={Math.min(1.08, pop(t, T.n90))} bg="#FFD43B" size={60}>մոտ 90%</Tag></> : <Tag p={on3(46.3, 38.35, 0.1)} view={V} dx={-150} dy={22} on={Math.min(1.06, pop(t, T.iran))} line={ALT} size={42}>Իրանով</Tag>}
      {go > 0.9 || sec ? <Tag p={on3(44.6, 40.35, 0.1)} view={V} dy={sec ? -120 : -96} dx={sec ? -150 : 120} on={1} size={38}>Հայաստան</Tag> : null}
      {sec ? <Tag x={540} y={236} on={Math.min(1.08, pop(t, T.two))} bg="#DCCBFB" size={54}>երկրորդ ճանապարհ</Tag> : null}
    </>
  );
};
const Boards: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.3, yaw: 0.08, pitch: 0.05 }, { at: T.dar.start, dur: 8, c: [0, 1.02, 0], h: 2.18, yaw: -0.06, pitch: 0.05 }]);
  const g = keep("aibx", () => new THREE.BoxGeometry(0.078, 0.078, 0.03)), order = keep("aiord", () => { const o = Array.from({ length: 100 }, (_, i) => i); for (let i = 99; i > 0; i--) { const j = Math.floor(rnd(`ao${i}`) * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; });
  const board = (x: number, n: number, at: number) => <React.Fragment key={x}><RBox at={[x, 1.12, -0.05]} size={[1.06, 1.06, 0.08]} r={0.03} mat={clay("#F7F2EA", { rough: 0.8 })} /><Copies geo={g} mat={clay("#FFFFFF", { rough: 0.35 })} items={order.map((r, i) => ({ p: [x + ((i % 10) - 4.5) * 0.097, 1.12 + (4.5 - Math.floor(i / 10)) * 0.097, 0.0] as V3, c: r < n && t > at + r * 0.008 ? OFF : ON }))} /></React.Fragment>;
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#E3DCEB" keyDir={[-2.6, 4.6, 4.8]} light={2.2}><RBox at={[0, 1.8, -0.75]} size={[9, 5.4, 0.1]} r={0.01} mat={clay("#D3C9DF", { rough: 0.95 })} />{board(-0.6, 90, T.d90 - 0.3)}{board(0.6, 50, T.half - 0.3)}{[-0.6, 0.6].map((x) => <React.Fragment key={x}><Seg a={[x - 0.35, 0.6, -0.08]} b={[x - 0.45, 0, 0.1]} r={0.02} mat={clay("#8E5F36")} /><Seg a={[x + 0.35, 0.6, -0.08]} b={[x + 0.45, 0, 0.1]} r={0.02} mat={clay("#8E5F36")} /></React.Fragment>)}</Studio>
      <Tag p={[-0.6, 1.78, 0]} view={V} on={ramp(t, T.dar.start + 0.2, 0.3)} size={36}>մալուխի տերը</Tag><Tag p={[0.6, 1.78, 0]} view={V} on={Math.min(1.05, pop(t, T.less))} size={36}>մեր ընկերությունները</Tag>
      <Tag p={[-0.6, 0.44, 0.1]} view={V} on={Math.min(1.06, pop(t, T.d90))} bg="#FFD43B" size={40}>90%, գրեթե 12 ժամ</Tag><Tag p={[0.6, 0.44, 0.1]} view={V} on={Math.min(1.06, pop(t, T.half))} bg="#FFD43B" size={40}>կեսը, մի քանի ժամ</Tag>
    </>
  );
};
const Deny: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0.05, 0.85, 0], h: 2.1, yaw: 0.16, pitch: 0.07 }, { at: T.den.start, dur: 8, c: [0.05, 0.85, 0], h: 1.9, yaw: -0.04, pitch: 0.07 }]), sob = 0.012 * Math.sin(t * 7) * (1 - ramp(t, T.how, 0.4)), w = ramp(t, T.wood - 0.2, 0.4);
  return (
    <>
      <Studio view={V} at={[0, 0.8, 0]} area={2.6} bg="#EADFCF" keyDir={[-2.8, 4.6, 4.4]} light={2.2}>
        <RBox at={[0, 1.8, -1.2]} size={[9, 5, 0.1]} r={0.01} mat={clay("#DCC9AE", { rough: 0.95 })} /><RBox at={[0.95, 1.55, -1.13]} size={[0.78, 0.9, 0.06]} r={0.03} mat={clay("#FFFFFF", { rough: 0.6 })} /><RBox at={[0.95, 1.55, -1.1]} size={[0.66, 0.78, 0.04]} r={0.01} mat={clay("#BFE0EE", { emissive: "#BFE0EE", glow: 0.35 })} />
        <Chair at={[-0.32, 0, -0.1]} color="#A97B4F" />
        <Toy at={[-0.32, 0.0, -0.1]} scale={1} yaw={0.18} look={{ top: "#7B5EA7", legs: "#5C4A7E", hair: "#D8D4DA", skin: "#EDB98F", style: "bald", logo: false, shoes: "#3B3642" }} onHead={<><Kerchief />{[-1, 1].map((q) => { const u = (t * 0.55 + (q > 0 ? 0.5 : 0)) % 1; return t < T.how ? <Ball key={q} at={[q * 0.075, -0.02 - 0.12 * u, 0.2]} r={[0.011, 0.016, 0.008]} mat={clay("#7FC4F2", { rough: 0.05, coat: 1 })} shadow={false} /> : null; })}</>}
          pose={{ ...seated(), lean: 0.12 + sob, head: { pitch: 0.18, roll: 0.05 * Math.sin(t * 1.4) }, face: { eyes: 0.7, brow: 0.2, worry: 1, smile: -0.7, look: [0.3, -0.2] } }}><RBox at={[0, 0.51, 0.2]} size={[0.44, 0.17, 0.52]} r={0.07} mat={clay("#5C4A7E", { rough: 0.95 })} /><RBox at={[0, 0.33, 0.43]} size={[0.44, 0.44, 0.13]} r={0.05} mat={clay("#5C4A7E", { rough: 0.95 })} /></Toy>
        {/* the firewood she says she was gathering */}
        <group position={[0.62, 0, 0.1]} scale={0.35 + 0.65 * w}>{[[0, 0.07, 0], [0.13, 0.07, 0.03], [-0.13, 0.07, -0.02], [0.065, 0.18, 0.01], [-0.065, 0.18, 0], [0, 0.29, 0.01]].map(([x, y, z], i) => <React.Fragment key={i}><Seg a={[x, y, z - 0.33]} b={[x + 0.02, y + 0.01, z + 0.33]} r={0.058} mat={clay(i % 2 ? "#8E5F36" : "#A97B4F", { rough: 1 })} /><mesh position={[x + 0.02, y + 0.01, z + 0.388]} material={clay("#E3C08F")}><circleGeometry args={[0.042, 18]} /></mesh></React.Fragment>)}<Tube name="airope" pts={[[-0.22, 0.05, 0.12], [-0.17, 0.27, 0.12], [0, 0.38, 0.12], [0.17, 0.27, 0.12], [0.22, 0.05, 0.12]]} r={0.014} mat={clay("#E9DDC6")} /></group>
        <Spade at={[1.18, 0.0, -0.85]} rot={[-0.14, 0, 0.1]} s={1.15} />
      </Studio>
      <Tag p={[0.62, 0.5, 0.1]} view={V} dy={-26} on={Math.min(1.06, pop(t, T.wood))} size={42}>ցախ</Tag>
      <Tag p={[1.12, 1.42, -0.85]} view={V} on={Math.min(1.1, pop(t, T.how))} bg="#FFD43B" size={64}>?</Tag>
    </>
  );
};
const Phone: Shot = ({ t, T }) => {
  const two = smooth((t - T.where + 0.4) / 0.8), sw = 0.09 * Math.sin(t * 2.1) * (1 - 0.8 * two), V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.2, yaw: 0.1, pitch: 0.04 }, { at: T.clo.start, dur: 7, c: [0, 0.95, 0], h: 2.05, yaw: -0.05, pitch: 0.04 }]);
  const PIC = ["#F2A541", "#5B8DEF", "#7FB069", "#E4738F", "#8A6FC2", "#F2C230", "#58B7A8", "#D9775A", "#6C7A9C"];
  return (
    <Studio view={V} at={[0, 0.9, 0]} area={2.6} floor={false} bg="#CDE8E6" keyDir={[-2.8, 4.6, 4.6]} light={2.3}>
      <RBox at={[0, 1.6, -1.4]} size={[9, 8, 0.1]} r={0.01} mat={clay("#BADDDA", { rough: 0.95 })} />
      <group position={[0, 2.9, 0]} rotation={[0, 0, sw]}>
        <Seg a={[-0.3 * two, 0, 0]} b={[-0.3 * two, -1.33, 0]} r={0.013} mat={clay(ROAD, { emissive: ROAD, glow: 0.3 })} />{two > 0.03 ? <Seg a={[0.3, 0, 0]} b={[0.3, -1.33 * two, 0]} r={0.013} mat={clay(ALT, { emissive: ALT, glow: 0.3 })} /> : null}
        <RBox at={[0, -2.0, 0]} size={[0.76, 1.4, 0.09]} r={0.07} mat={gloss("#2F2B38")} /><RBox at={[0, -2.0, 0.045]} size={[0.68, 1.28, 0.02]} r={0.02} mat={clay("#FFFFFF", { rough: 0.3 })} />
        {PIC.map((c, i) => { const p: V3 = [((i % 3) - 1) * 0.215, -1.62 - Math.floor(i / 3) * 0.3, 0.06], up = 0.04 * ramp(t, T.pics + 0.05 * i, 0.3); return <group key={i} position={[p[0], p[1], p[2] + up]}><RBox at={[0, 0, 0]} size={[0.195, 0.27, 0.014]} r={0.012} mat={clay(c, { rough: 0.6 })} />{i % 2 ? <><Ball at={[0, 0.03, 0.012]} r={[0.045, 0.045, 0.012]} mat={clay("#F7CBA6")} shadow={false} /><Ball at={[0, -0.075, 0.01]} r={[0.07, 0.055, 0.012]} mat={clay("#FFFFFF")} shadow={false} /></> : <><Ball at={[0.045, 0.07, 0.01]} r={[0.025, 0.025, 0.01]} mat={clay("#FFF3B0")} shadow={false} /><Puff name="aimt" pts={[[-0.085, -0.11], [0.085, -0.11], [0.02, 0.02], [-0.02, -0.03], [-0.045, 0.0]]} at={[0, 0, 0.007]} depth={0.004} bevel={0.002} smooth={false} mat={clay("#FFFFFF")} shadow={false} /></>}</group>; })}
      </group>
      {t > T.one - 0.5 && two < 0.2 ? <Spade at={[lerp(1.5, 0.62, smooth((t - T.one + 0.5) / 0.5)), 2.12, 0.1]} rot={[0, 0, 1.45]} s={0.75} /> : null}
    </Studio>
  );
};

const Scene = film(times, (T) => [[-1, Hook], [T.sto.start - 0.05, Field], [T.cab.start - 0.05, Cable], [T.map.start - 0.05, Road], [T.dar.start - 0.05, Boards], [T.den.start - 0.05, Deny], [T.sec.start - 0.05, Road], [T.clo.start - 0.05, Phone]], "Ո՞վ անջատեց|Հայաստանի ինտերնետը", "Երբ ճանապարհը մեկն է,|մի բահն էլ է հերիք", { dip: "#E3F0F4", band: "#CDE8E6" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: 0.1, name: "pop" }, { t: T.off, name: "thud" }, { t: T.spade, name: "thud" }, { t: T.hit, name: "thud" }, { t: T.glass, name: "chime" }, { t: T.light, name: "swish" }, { t: T.poti, name: "pop" }, { t: T.n90, name: "ding" }, { t: T.d90, name: "pluck1" }, { t: T.half, name: "pluck2" }, { t: T.wood, name: "pop" }, { t: T.how, name: "pluck3" }, { t: T.iran, name: "whoosh" }, { t: T.works, name: "chime" }, { t: T.where, name: "ding" }];
};
export const ARMENIA_INTERNET: StudioDef = { id: "ArmeniaInternet3D", short: "armenia_internet", page: ["#A9D3E8", "#E9DDC6"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
