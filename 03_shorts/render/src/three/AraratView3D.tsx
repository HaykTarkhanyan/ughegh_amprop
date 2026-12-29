// ararat_view: the ball, the mountains, the far peaks (03_shorts/ararat_view: script, FACTS.md). 3D studio (DECISIONS #77).
// The map: north is up, 256 km = 1 unit, every place at its computed distance and direction from the summit. The two sections: distances along the ground are to scale, heights are drawn larger (and the picture says so); the bulge of the
// Earth is computed with the usual bending of light (k = 0.13), the ridge that hides Elbrus stands at 171 km and is 2.6 km high. The first ball is a sketch: the mountain is far too large on it.
// Colours: yellow = the line of sight, green = seen, red = hidden.
import React from "react";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/ararat_view.json";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, Puff, RBox, Seg, Studio, Tag, Toy, clay, gloss, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Ararat, Flakes } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  far: S.at("hook", "Մինչև"),
  bal: S.beat("ball"), hor: S.at("ball", "հորիզոնը"), km: S.at("ball", "256"), h: S.at("ball", "5137"),
  cir: S.beat("circle"), tbi: S.at("circle", "Թբիլիսին"), tab: S.at("circle", "Թավրիզը"), hid: S.at("circle", "արանքում"),
  nea: S.beat("near"), yer: S.at("near", "Երևանը"), ara: S.at("near", "Արագածն"), sev: S.at("near", "Սևանի"), y29: S.at("near", "1829-ին"), spot: S.at("near", "մուգ"),
  kaz: S.beat("kazbek"), sees: S.at("kazbek", "Կազբեկը"), k333: S.at("kazbek", "333"),
  elb: S.beat("elbrus"), no: S.at("elbrus", "ոչ"), ridge: S.at("elbrus", "արանքի"),
  par: S.beat("parrot"), opens: S.at("parrot", "ամպերի"), peak: S.at("parrot", "գագաթ", 0), y18: S.at("parrot", "18", 1),
  clo: S.beat("closing"), wave: S.at("closing", "գագաթից"),
  hookEnd: S.beat("ball").start, last: S.beat("closing").start + 0.2, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, SEE = "#FFC93C", NO = "#D7263D", SNOW = "#F6F9FC";

// ranges of hills that get paler with the distance
const Ranges: React.FC<{ z: number; y: number; w?: number; tones: string[]; seed: string }> = ({ z, y, w = 12, tones, seed }) => <>{tones.map((c, j) => <Puff key={j} name={`avr${seed}${j}`} at={[0, y + j * 0.13, z - j * 0.9]} pts={[[-w / 2, -1.2], [w / 2, -1.2], ...Array.from({ length: 25 }, (_, i): [number, number] => [w / 2 - (i / 24) * w, 0.06 + rnd(`${seed}${j}${i}`, 0, 0.2)])]} depth={0.05} bevel={0.004} smooth={false} mat={clay(c, { rough: 1 })} shadow={false} />)}</>;
const Dome: React.FC = () => <><Ball at={[0, -2.55, 0]} r={[3.6, 2.6, 2.2]} mat={clay(SNOW, { rough: 0.95 })} /><Ball at={[1.9, -2.45, -0.8]} r={[2.4, 2.3, 1.8]} mat={clay("#EAF1F8", { rough: 0.95 })} /></>;
const Top: Shot = ({ t, T }) => {
  const near = t >= T.nea.start - 0.05, V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.6, yaw: 0.05, pitch: 0.03 }, { at: 0.01, dur: 6, c: [0, 1.0, 0], h: 2.35, yaw: -0.05, pitch: 0.03 }, { at: T.nea.start - 0.1, c: [0.1, 1.05, -1], h: 3.1, yaw: 0.04, pitch: 0.1 }, { at: T.nea.start, dur: 12, c: [0.1, 1.05, -1], h: 2.75, yaw: -0.03, pitch: 0.1 }]), old = near && t > T.y29 - 0.3;
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} floor={false} bg="#BFDCF0" keyDir={[-3, 5, 4]} light={2.2}><RBox at={[0, 2, -9]} size={[30, 14, 0.1]} r={0.01} mat={clay("#C9E1F2", { rough: 1 })} /><Ranges z={-5} y={0.75} tones={["#9DB7CE", "#AFC7DB", "#C0D5E6"]} seed="a" />
        {near ? <><RBox at={[0, 0.28, -3.4]} size={[14, 0.05, 3.0]} r={0.01} rot={[0.12, 0, 0]} mat={clay("#C8B596", { rough: 1 })} /><Ball at={[0, 0.62, -3.6]} r={[5, 0.16, 0.5]} mat={clay("#E9E4DA", { rough: 1, opacity: 0.55 })} shadow={false} />
          <group position={[-0.25, 0.72, -4.6]} scale={0.95}>{[[-0.34, 0.5], [-0.1, 0.64], [0.16, 0.56], [0.4, 0.44]].map(([x, h], i) => <Lathe key={i} name={`avar${i}`} at={[x, 0, -i * 0.06]} pts={[[0, h], [0.12, h - 0.13], [0.34, 0.1], [0.5, 0]]} mat={clay(i === 1 ? "#F3F7FB" : "#D9E4EE", { rough: 1 })} />)}</group>
          <Ball at={[0.42, 0.54, -3.0]} r={[0.16, 0.045, 0.08]} mat={clay("#4F4A55", { rough: 1 })} /><RBox at={[1.45, 0.83, -4.55]} size={[0.62, 0.035, 0.05]} r={0.012} mat={clay("#1F4E9E", { emissive: "#1F4E9E", glow: 0.15 })} /></> : null}
        <Dome />{old ? <><Toy at={[-0.62, 0.0, 0.3]} yaw={2.7} scale={0.62} look={{ top: "#4A4656", legs: "#5B4F44", hair: "#6B4A35", style: "short", logo: false }} pose={{ arms: [{ swing: 0.05, bend: 0.2 }, { to: [0.32, 1.2, 0.36] }] }} /><Toy at={[-0.12, 0.02, 0.42]} yaw={-2.8} scale={0.6} look={{ top: "#2E2B38", legs: "#2E2B38", hair: "#241F2A", style: "short", logo: false }} pose={{ arms: [{ swing: 0.05, bend: 0.2 }, { swing: 0.05, bend: 0.2 }] }} /><Seg a={[0.42, 0.0, 0.25]} b={[0.42, 0.62, 0.25]} r={0.02} mat={clay("#6B4A35")} /><Seg a={[0.28, 0.44, 0.25]} b={[0.56, 0.44, 0.25]} r={0.018} mat={clay("#6B4A35")} /></>
          : near ? null : <Toy at={[0, 0.03, 0.1]} yaw={0.3} look={HERO} pose={{ arms: [{ swing: 0.05, bend: 0.25 }, { to: [0.12, 1.46, 0.2], pole: [1, 0.1, 0] }], face: { eyes: 0.8, brow: 0.6, smile: 0.5, look: [0.4, 0.1] } }} />}</Studio>
      {near ? <><Tag p={[0.42, 0.56, -3.0]} view={V} dy={60} dx={20} on={Math.min(1.05, pop(t, old ? T.spot : T.yer))} bg="#D9F2E0" size={38}>Երևան</Tag><Tag p={[-0.3, 1.36, -4.6]} view={V} dy={-26} on={Math.min(1.05, pop(t, T.ara))} bg="#D9F2E0" size={38}>Արագած</Tag><Tag p={[1.45, 0.86, -4.5]} view={V} dy={-56} dx={-40} on={Math.min(1.05, pop(t, T.sev))} bg="#D3E1F8" size={38}>Սևան</Tag><Tag x={540} y={245} on={Math.min(1.05, pop(t, T.y29))} bg="#FFD43B" size={52}>1829</Tag></> : null}
    </>
  );
};

// ---------------------------------------------------------------- the ball: R = 1.5, the mountain 0.42 high (far too large on purpose); the line touches the ball at the angle acos(R / (R + h)) from the summit
const R0 = 1.5, H0 = 0.42, A0 = Math.acos(R0 / (R0 + H0)), CO: V3 = [-0.42, -0.72, 0], on0 = (a: number, r: number): V3 => [CO[0] + r * Math.sin(a), CO[1] + r * Math.cos(a), 0.12];
const Sphere: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.75, 0], h: 2.5, yaw: 0.12, pitch: 0.05 }, { at: T.bal.start, dur: 10, c: [0, 0.75, 0], h: 2.35, yaw: -0.04, pitch: 0.05 }]), k = smooth((t - T.hor + 0.5) / 1.1), S = on0(0, R0 + H0), P = on0(A0, R0), q = smooth((t - T.km + 0.2) / 0.5), u: V3 = [Math.sin(A0), Math.cos(A0), 0], v: V3 = [Math.cos(A0), -Math.sin(A0), 0], c = 0.12;
  return (
    <>
      <Studio view={V} at={[0, 0.7, 0]} area={3} floor={false} bg="#DCEAF6" keyDir={[-2.4, 5, 5]} light={2.2}><RBox at={[0, 1, -2]} size={[14, 9, 0.1]} r={0.01} mat={clay("#CADDED", { rough: 1 })} /><Ball at={CO} r={[R0, R0, 0.1]} mat={clay("#4A9BD6", { rough: 0.35, coat: 0.4 })} /><Lathe name="avpeak" at={[CO[0], CO[1] + R0 - 0.03, 0.02]} pts={[[0, H0 + 0.03], [0.1, H0 - 0.13], [0.26, 0.08], [0.36, 0]]} mat={clay("#8E8A95", { rough: 1 })} /><Lathe name="avcap" at={[CO[0], CO[1] + R0 - 0.03, 0.03]} pts={[[0, H0 + 0.045], [0.115, H0 - 0.13], [0.09, H0 - 0.17], [0, H0 - 0.13]]} mat={clay("#FFFFFF", { rough: 1 })} />
        <Seg a={S} b={[lerp(S[0], P[0], k), lerp(S[1], P[1], k), 0.12]} r={0.014} mat={clay(SEE, { emissive: SEE, glow: 0.8 })} shadow={false} />{k > 0.95 ? <Ball at={P} r={0.045} mat={gloss(NO)} /> : null}{q > 0.02 ? <><Seg a={[CO[0], CO[1], 0.12]} b={[lerp(CO[0], P[0], q), lerp(CO[1], P[1], q), 0.12]} r={0.009} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.3 })} shadow={false} />{q > 0.95 ? <><Seg a={[P[0] - u[0] * c, P[1] - u[1] * c, 0.13]} b={[P[0] - u[0] * c - v[0] * c, P[1] - u[1] * c - v[1] * c, 0.13]} r={0.008} mat={clay("#2E2933")} /><Seg a={[P[0] - v[0] * c, P[1] - v[1] * c, 0.13]} b={[P[0] - u[0] * c - v[0] * c, P[1] - u[1] * c - v[1] * c, 0.13]} r={0.008} mat={clay("#2E2933")} /></> : null}</> : null}</Studio>
      <Tag p={[(S[0] + P[0]) / 2, (S[1] + P[1]) / 2, 0.1]} view={V} dx={90} dy={-46} on={Math.min(1.06, pop(t, T.km))} bg="#FFD43B" size={50}>256 կմ</Tag><Tag p={S} view={V} dx={-150} dy={-10} on={Math.min(1.05, pop(t, T.h))} size={42}>5137 մ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the map
const at = (km: number, deg: number): [number, number] => [(km / 256) * Math.sin((deg * Math.PI) / 180), -(km / 256) * Math.cos((deg * Math.PI) / 180)];
const HILLS = Array.from({ length: 64 }, (_, i) => { const a = rnd(`ha${i}`, 0, 360), d = rnd(`hd${i}`, 70, 300), [x, z] = at(d, a); return { x, z, s: rnd(`hs${i}`, 0.05, 0.11), keep: Math.hypot(x - at(56, 19)[0], z - at(56, 19)[1]) > 0.2 && !(a > 330 && d < 80) }; }).filter((h) => h.keep);
const MapShot: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0, -0.05], h: 2.7, yaw: 0.05, pitch: 1.0 }, { at: T.cir.start, dur: 9, c: [0, 0, -0.05], h: 2.4, yaw: -0.03, pitch: 0.94 }]), k = smooth((t - T.cir.start - 0.2) / 0.9), hid = ramp(t, T.hid, 0.4), P: [string, number, number, number][] = [["Թբիլիսի", 228, 11, T.tbi], ["Թավրիզ", 250, 136, T.tab]];
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={3} floor={false} bg="#DDE7DC" keyDir={[-3, 5, 2.6]} light={2.3}><RBox at={[0, -0.05, 0]} size={[8, 0.1, 9]} r={0.02} mat={clay("#D9CFA9", { rough: 1 })} /><mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay(SEE, { emissive: SEE, glow: 0.6 })}><torusGeometry args={[1, 0.014, 10, 120, Math.PI * 2 * k]} /></mesh>
        {HILLS.map((h, i) => <Lathe key={i} name="avhill" at={[h.x, 0, h.z]} scale={[h.s * 1.25, h.s * (1.1 + 0.8 * hid), h.s * 1.25]} pts={[[0, 1.15], [0.35, 0.7], [1, 0]]} mat={clay(i % 3 ? "#B49C74" : "#A58D68", { rough: 1 })} />)}<Lathe name="avmain" at={[0, 0, 0]} pts={[[0, 0.3], [0.05, 0.22], [0.2, 0]]} mat={clay("#8E8A95", { rough: 1 })} /><Lathe name="avmcap" at={[0, 0.005, 0]} pts={[[0, 0.3], [0.056, 0.215], [0, 0.2]]} mat={clay("#FFFFFF", { rough: 1 })} /><Ball at={[at(140, 58)[0], 0.0, at(140, 58)[1]]} r={[0.09, 0.012, 0.15]} mat={gloss("#2F6FD6")} /><Ball at={[at(156, 211)[0] - 0.1, 0.0, at(156, 211)[1]]} r={[0.2, 0.012, 0.12]} mat={gloss("#2F6FD6")} />
        {P.map(([n, d, a, t0], i) => { const [x, z] = at(d, a), q = smooth((t - t0 + 0.2) / 0.4); return q < 0.02 ? null : <group key={n}><Ball at={[x, 0.04, z]} r={0.045 * q} mat={gloss(hid > 0.5 ? NO : "#2E2933")} />{hid > 0.05 ? <><Seg a={[0, 0.31, 0]} b={[lerp(0, x * 0.55, hid), lerp(0.31, 0.17, hid), lerp(0, z * 0.55, hid)]} r={0.01} mat={clay(SEE, { emissive: SEE, glow: 0.8 })} shadow={false} /><Lathe name="avblock" at={[x * 0.6, 0, z * 0.6]} scale={[1, hid, 1]} rot={[0, i, 0]} pts={[[0, 0.26], [0.07, 0.17], [0.19, 0]]} mat={clay("#9A7F5C", { rough: 1 })} /></> : null}</group>; })}</Studio>
      {P.map(([n, d, a, t0]) => { const [x, z] = at(d, a); return <Tag key={n} p={[x, 0.05, z]} view={V} dy={-44} dx={n === "Թավրիզ" ? -20 : 0} on={Math.min(1.05, pop(t, t0))} bg={hid > 0.5 ? "#F6CFCB" : "#FFFFFF"} size={40}>{n}</Tag>; })}<Tag p={[-0.72, 0.02, -0.7]} view={V} dx={-30} dy={-30} on={k > 0.9 ? 1 : 0} bg="#FFE9A8" size={38}>256 կմ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the two sections. x along the ground in km, heights in km drawn with one larger scale; `bulge` = how high the round Earth stands above the straight line between the two feet
const RE = 6371 / (1 - 0.13), bulge = (x: number, D: number) => (x * (D - x)) / (2 * RE);
type Cut = { D: number; top: number; name: string; peaks: [number, number, number][] }; // peaks: [km from Ararat, height in km, half width in km]
const KAZ: Cut = { D: 333, top: 5.054, name: "Կազբեկ", peaks: [[60, 1.9, 20], [114, 2.83, 26], [175, 2.1, 24], [262, 2.5, 22]] }, ELB: Cut = { D: 434, top: 5.642, name: "Էլբրուս", peaks: [[90, 2.3, 26], [171, 2.6, 24], [238, 2.0, 26], [310, 1.9, 26], [372, 2.7, 22]] };
const Section: React.FC<{ c: Cut; t: number; from: number; seen: boolean; blockAt: number }> = ({ c, t, from, seen, blockAt }) => {
  const W = 2.2, X = (x: number) => -W / 2 + (x / c.D) * W, Y = (h: number) => 0.3 + h * 0.15, land = (x: number) => { let h = 0.85; for (const [m, q, w] of c.peaks) h = Math.max(h, 0.85 + (q - 0.85) * Math.max(0, 1 - Math.abs(x - m) / w)); h = Math.max(h, 0.85 + (5.137 - 0.85) * Math.max(0, 1 - x / 30)); return Math.max(h, 0.85 + (c.top - 0.85) * Math.max(0, 1 - (c.D - x) / 26)); };
  const pts = keep(`avsec${c.name}`, () => { const N = 217, up = Array.from({ length: N + 1 }, (_, i): [number, number] => { const x = (i / N) * c.D; return [X(x), Y(bulge(x, c.D) + land(x))]; }); return [[X(c.D), 0.05], [X(0), 0.05], ...up] as [number, number][]; }), sea = keep(`avsea${c.name}`, () => { const up = Array.from({ length: 61 }, (_, i): [number, number] => { const x = (i / 60) * c.D; return [X(x), Y(bulge(x, c.D))]; }); return [[X(c.D), 0.05], [X(0), 0.05], ...up] as [number, number][]; });
  const lim = seen ? 1 : 163 / c.D, k = smooth((t - from) / 1.4) * lim, y0 = Y(5.137 + 0.03), y1 = Y(c.top), red = !seen && t > blockAt;
  return <group><Puff name={`avland${c.name}`} pts={pts} at={[0, 0, -0.05]} depth={0.16} bevel={0.002} smooth={false} mat={clay("#B8A27A", { rough: 1 })} /><Puff name={`avwater${c.name}`} pts={sea} at={[0, 0, 0.0]} depth={0.14} bevel={0.002} smooth={false} mat={clay("#6FA8CF", { rough: 0.8 })} />{[[0, 5.137], [c.D, c.top]].map(([x, h]) => <Ball key={x} at={[X(x) + (x === 0 ? 0.012 : -0.012), Y(h) - 0.03, 0.05]} r={[0.05, 0.05, 0.09]} mat={clay("#FFFFFF", { rough: 1 })} />)}<Seg a={[X(0), y0, 0.13]} b={[X(0) + W * k, lerp(y0, y1, k), 0.13]} r={0.011} mat={clay(SEE, { emissive: SEE, glow: 0.9 })} shadow={false} />{red ? <><Ball at={[X(171), Y(bulge(171, c.D) + 2.6) - 0.02, 0.12]} r={0.05 * (1 + 0.15 * Math.sin(t * 6))} mat={gloss(NO, { emissive: NO, glow: 0.3 })} /></> : null}</group>;
};
const Cuts: Shot = ({ t, T }) => {
  const e = t >= T.elb.start - 0.05, c = e ? ELB : KAZ, V = shotAt(t, [{ at: 0, c: [0, 0.92, 0], h: 2.35, yaw: 0.14, pitch: 0.08 }, { at: T.kaz.start, dur: 9, c: [0, 0.92, 0], h: 2.2, yaw: -0.04, pitch: 0.08 }, { at: T.elb.start - 0.05, c: [0, 0.98, 0], h: 2.35, yaw: 0.1, pitch: 0.08 }, { at: T.elb.start, dur: 8, c: [0, 0.98, 0], h: 2.2, yaw: -0.04, pitch: 0.08 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.8, 0]} area={2.8} floor={false} bg="#DCEAF6" keyDir={[-2.4, 5, 5]} light={2.2}><RBox at={[0, 1, -1.4]} size={[14, 9, 0.1]} r={0.01} mat={clay("#CADDED", { rough: 1 })} /><Section c={c} t={t} from={e ? T.elb.start + 0.5 : T.sees - 0.9} seen={!e} blockAt={T.ridge} /></Studio>
      <Tag p={[-1.08, 1.12, 0]} view={V} dy={-52} dx={46} on={1} size={38}>Արարատ</Tag><Tag p={[1.08, 1.12, 0]} view={V} dy={-56} dx={-44} on={Math.min(1.05, pop(t, e ? T.elb.start + 0.1 : T.sees))} bg={e ? "#F6CFCB" : "#D9F2E0"} size={42}>{c.name}</Tag>
      {!e ? <Tag x={540} y={250} on={Math.min(1.06, pop(t, T.k333))} bg="#FFD43B" size={54}>333 կմ</Tag> : <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.ridge))} bg="#F6CFCB" size={46}>լեռները ծածկում են</Tag>}<Tag x={540} y={1130} on={1} size={30}>բարձրությունը մեծացված է</Tag>
    </>
  );
};
// ---------------------------------------------------------------- 1811, on the slope of Kazbek
const Storm: Shot = ({ t, T }) => {
  const o = smooth((t - T.opens + 0.2) / 1.0), V = shotAt(t, [{ at: 0, c: [0, 1.1, 0], h: 2.8, yaw: -0.08, pitch: 0.04 }, { at: T.par.start, dur: 11, c: [0.1, 1.1, 0], h: 2.55, yaw: 0.04, pitch: 0.04 }]), cl = (x: number, y: number, s: number, d: number, i: number) => <Ball key={i} at={[x + d * 1.5 * o, y + 0.03 * Math.sin(t + i), -2.6 + 0.1 * (i % 3)]} r={[s * 1.4, s * 0.75, 0.4]} mat={clay(i % 2 ? "#C4CFDC" : "#D6DEE8", { rough: 1 })} shadow={false} />;
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} floor={false} bg="#AFC0D3" keyDir={[-3, 5, 4]} light={1.9}><RBox at={[0, 2, -8]} size={[26, 14, 0.1]} r={0.01} mat={clay("#BCD3E8", { rough: 1 })} /><Ararat at={[0.75, 1.02, -6]} s={0.03} k={1} />{Array.from({ length: 15 }, (_, i) => cl(-1.9 + (i % 5) * 1.0 + rnd(`clx${i}`, -0.2, 0.2), 0.95 + Math.floor(i / 5) * 0.52, rnd(`cls${i}`, 0.5, 0.72), i % 5 < 3 ? -1 : 1, i))}<Puff name="avslope" pts={[[-3, -1.6], [3.4, -1.6], [3.4, -0.7], [0.4, 0.0], [-0.9, 0.32], [-3, 1.0]]} at={[0, 0, -0.7]} depth={1.5} bevel={0.05} mat={clay(SNOW, { rough: 0.95 })} />
        <Toy at={[-0.42, 0.14, 0.2]} yaw={0.8} look={{ top: "#5B4A5E", sleeve: "#5B4A5E", legs: "#4A4656", hair: "#8A5A35", style: "short", logo: false }} pose={{ lean: 0.08, arms: [{ to: [-0.24, 0.95, 0.3] }, { to: [0.2, 1.42, 0.24], pole: [1, 0, 0] }], face: { eyes: 0.9 + 0.3 * o, brow: 0.8 * o, open: 0.3 * o, look: [0.3, 0] } }} /><Seg a={[-0.76, 1.12, 0.5]} b={[-0.86, 0.14, 0.62]} r={0.018} mat={clay("#6B4A35")} /><Flakes t={t * 1.6} box={[[-1.9, 0, -1.2], [1.9, 2.8, 1.0]]} n={150} v={1.1} wind={0.5} r={0.018} k={1 - 0.45 * o} /></Studio>
      <Tag x={540} y={245} on={ramp(t, T.par.start + 0.2, 0.3) * (1 - ramp(t, T.y18 - 0.3, 0.2))} size={48}>Կազբեկ, 1811</Tag><Tag x={540} y={245} on={Math.min(1.05, pop(t, T.y18))} bg="#FFD43B" size={48}>18 տարի անց՝ գագաթին</Tag><Tag p={[0.75, 1.75, -6]} view={V} dy={-40} on={o > 0.8 ? Math.min(1.05, pop(t, T.peak)) : 0} bg="#FFFFFF" size={46}>?</Tag>
    </>
  );
};
const Balcony: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.15, 0], h: 2.8, yaw: 0.08, pitch: 0.03 }, { at: T.clo.start, dur: 6, c: [0, 1.15, 0], h: 2.6, yaw: -0.04, pitch: 0.03 }]), w = 0.12 * Math.sin(t * 7), g = smooth((t - T.wave + 0.2) / 0.4);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} floor={false} bg="#F6D9BE" keyDir={[-3.4, 4, 4]} light={2.2} keyColor="#FFE3C2"><RBox at={[0, 2, -9]} size={[30, 14, 0.1]} r={0.01} mat={clay("#F9DDC4", { rough: 1 })} /><Ararat at={[0.35, 0.92, -7]} s={0.062} k={1} />{Array.from({ length: 24 }, (_, i) => <RBox key={i} at={[-3.4 + i * 0.3, 0.35 + rnd(`bh${i}`, 0, 0.25), -3 - (i % 3) * 0.5]} size={[0.27, 0.9 + 2 * rnd(`bh${i}`, 0, 0.25), 0.3]} r={0.01} mat={clay(["#DDA794", "#E6B7A5", "#CF9686"][i % 3], { rough: 0.95 })} />)}
        <RBox at={[0, 0.02, 0]} size={[2.8, 0.08, 1.2]} r={0.02} mat={clay("#C9A98E")} /><RBox at={[0, 0.86, -0.5]} size={[2.8, 0.05, 0.08]} r={0.02} mat={clay("#6B5A58")} />{Array.from({ length: 15 }, (_, i) => <Seg key={i} a={[-1.33 + i * 0.19, 0.06, -0.5]} b={[-1.33 + i * 0.19, 0.86, -0.5]} r={0.012} mat={clay("#6B5A58")} />)}<Toy at={[-0.55, 0.06, -0.1]} yaw={2.5} look={HERO} pose={{ arms: [{ swing: 0.05, bend: 0.2 }, { to: [0.34 + w, 1.55, 0.05], pole: [1, 0, 0] }], face: { eyes: 1, smile: 1 } }} />{g > 0.02 ? <Seg a={[0.846, 2.47, -6.9]} b={[lerp(0.846, -0.42, g), lerp(2.47, 1.5, g), lerp(-6.9, -0.35, g)]} r={0.03} r2={lerp(0.03, 0.007, g)} mat={clay(SEE, { emissive: SEE, glow: 0.9 })} shadow={false} /> : null}</Studio>
      
    </>
  );
};

const Scene = film(times, (T) => [[-1, Top], [T.bal.start - 0.05, Sphere], [T.cir.start - 0.05, MapShot], [T.nea.start - 0.05, Top], [T.kaz.start - 0.05, Cuts], [T.par.start - 0.05, Storm], [T.clo.start - 0.05, Balcony]], "Մինչև ո՞ւր է երևում|Արարատից", "Գագաթից ուղիղ գիծ կա|մինչև քո պատուհանը", { size: 78, dip: "#E6F0F7" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.far, name: "pop" }, { t: T.hor, name: "swish" }, { t: T.km, name: "ding" }, { t: T.h, name: "pluck1" }, { t: T.tbi, name: "pluck1" }, { t: T.tab, name: "pluck2" }, { t: T.hid, name: "thud" }, { t: T.yer, name: "pop" }, { t: T.ara, name: "pop" }, { t: T.sev, name: "pop" }, { t: T.y29, name: "ding" }, { t: T.sees, name: "swish" }, { t: T.k333, name: "chime" }, { t: T.no, name: "thud" }, { t: T.ridge, name: "thud" }, { t: T.opens, name: "whoosh" }, { t: T.y18, name: "ding" }, { t: T.wave, name: "chime" }];
};
export const ARARAT_VIEW: StudioDef = { id: "AraratView3D", short: "ararat_view", page: ["#BFDCF0", "#F6F9FC"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
