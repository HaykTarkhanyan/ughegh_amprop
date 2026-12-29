// small_places: few people, wild numbers (03_shorts/small_places: script, FACTS.md). 3D studio (DECISIONS #77).
// The hundred places are the real output of 03_shorts/small_places/places.py (seed 509): the same risk of 30% everywhere, 20 people in a small one, 2,000 in a large one. The school columns are to scale.
// Colours: orange = small places, blue = large ones, everywhere; red = the one case.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/small_places.json";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, Puff, RBox, Seg, Studio, Tag, Toy, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies, Folk } from "./parts/folk";
import { Words } from "./parts/paint";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const SMALL = [0.25, 0.45, 0.35, 0.35, 0.5, 0.2, 0.2, 0.2, 0.2, 0.35, 0.3, 0.25, 0.35, 0.35, 0.4, 0.3, 0.2, 0.4, 0.45, 0.2, 0.45, 0.4, 0.25, 0.25, 0.2, 0.4, 0.25, 0.45, 0.55, 0.35, 0.15, 0.4, 0.3, 0.15, 0.15, 0.15, 0.2, 0.3, 0.3, 0.25, 0.3, 0.35, 0.4, 0.3, 0.3, 0.25, 0.25, 0.35, 0.45, 0.25];
const LARGE = [0.294, 0.301, 0.3025, 0.2985, 0.2885, 0.297, 0.302, 0.296, 0.3055, 0.317, 0.3005, 0.285, 0.3085, 0.33, 0.314, 0.29, 0.3145, 0.2845, 0.303, 0.313, 0.309, 0.2945, 0.28, 0.298, 0.2955, 0.293, 0.3175, 0.288, 0.314, 0.2885, 0.3035, 0.3, 0.309, 0.2985, 0.3075, 0.311, 0.2805, 0.308, 0.288, 0.2825, 0.3, 0.29, 0.2815, 0.287, 0.3155, 0.2965, 0.293, 0.295, 0.2795, 0.293];
const times = (S: Timeline) => ({
  least: S.at("hook", "ամենացածր"), small1: S.at("hook", "փոքր"), clean: S.at("hook", "Մաքուր"),
  twi: S.beat("twist"), most: S.at("twist", "Ամենաբարձր"), again: S.at("twist", "էլի"),
  coi: S.beat("coin"), ten: S.at("coin", "10", 0), eight: S.at("coin", "8", 0), thou: S.at("coin", "1000"), n800: S.at("coin", "800"),
  vil: S.beat("village"), few: S.at("village", "քիչ"), one: S.at("village", "մեկ"), zero: S.at("village", "ոչ"),
  sim: S.beat("sim"), same: S.at("sim", "Բոլորի"), best: S.at("sim", "Լավագույն"), worst: S.at("sim", "Վատագույն"),
  sch: S.beat("schools"), p3: S.at("schools", "3"), p12: S.at("schools", "12"), p18: S.at("schools", "18"),
  clo: S.beat("closing"), ask: S.at("closing", "քանի՞"),
  hookEnd: S.beat("twist").start, last: S.at("closing", "Նախ") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, SM = "#F2913A", LG = "#3E7BD6", RED = "#D7263D";

const House: React.FC<{ at: V3; s?: number; c?: string; roof?: string; yaw?: number }> = ({ at, s = 1, c = "#F3DFC6", roof = "#C9604A", yaw = 0 }) => <group position={at} scale={s} rotation={[0, yaw, 0]}><RBox at={[0, 0.13, 0]} size={[0.32, 0.26, 0.28]} r={0.012} mat={clay(c, { rough: 0.9 })} /><group position={[0, 0.26, -0.16]}><Puff name="sproof" pts={[[-0.2, 0], [0.2, 0], [0, 0.17]]} at={[0, 0, 0]} depth={0.3} bevel={0.01} smooth={false} mat={clay(roof, { rough: 0.8 })} /></group><RBox at={[0.07, 0.08, 0.142]} size={[0.075, 0.15, 0.01]} r={0.003} mat={clay("#8E5F36")} shadow={false} /><RBox at={[-0.07, 0.15, 0.142]} size={[0.075, 0.075, 0.01]} r={0.003} mat={clay("#FFF2C0", { emissive: "#FFE08A", glow: 0.3 })} shadow={false} /></group>;
const Village: React.FC<{ at: V3; seed: string; dark?: boolean }> = ({ at, seed, dark }) => (
  <group position={at}><Ball at={[0, -0.32, 0]} r={[0.95, 0.5, 0.75]} mat={clay(dark ? "#9FAF7C" : "#A9CB74", { rough: 1 })} />
    {([[-0.42, 0.1, 0.18, 0.3], [0.02, 0.165, -0.08, -0.1], [0.42, 0.1, 0.16, -0.35], [-0.08, 0.1, 0.42, 0.1]] as number[][]).map(([x, y, z, w], i) => <House key={i} at={[x, y - 0.01, z]} s={0.86} yaw={w} c={["#F3DFC6", "#F7E7D2", "#EFD3B4", "#F9EBDA"][i]} roof={["#C9604A", "#B9574A", "#D0744E", "#C26A52"][i]} />)}
    {[[-0.7, 0.02, -0.05], [0.72, 0.0, -0.12], [0.24, 0.12, 0.42]].map(([x, y, z], i) => <group key={i} position={[x, y, z]}><Seg a={[0, 0, 0]} b={[0, 0.14, 0]} r={0.018} mat={clay("#7B5A40")} /><Ball at={[0, 0.25, 0]} r={[0.11, 0.14, 0.11]} mat={clay(i % 2 ? "#6FA24E" : "#7FB35A", { rough: 1 })} /></group>)}
    <Folk people={Array.from({ length: 6 }, (_, i) => ({ x: rnd(`v${seed}${i}`, -0.6, 0.6), z: rnd(`w${seed}${i}`, 0.42, 0.62), y: 0.03, s: 0.14, id: i + (dark ? 30 : 0) }))} /></group>
);
const Podium: React.FC<{ x: number; n: string; c: string; h: number }> = ({ x, n, c, h }) => <group position={[x, 0, 0]}><RBox at={[0, h / 2, 0]} size={[2.0, h, 1.5]} r={0.05} mat={clay(c, { rough: 0.6 })} /><Words at={[0, h * 0.52, 0.765]} h={0.34} color="#FFFFFF">{n}</Words></group>;
const Cup: React.FC<{ at: V3 }> = ({ at }) => <group position={at}><Lathe name="spcup" at={[0, 0, 0]} pts={[[0, 0], [0.09, 0], [0.09, 0.03], [0.03, 0.05], [0.025, 0.12], [0.1, 0.18], [0.13, 0.32], [0.115, 0.32], [0.085, 0.19], [0, 0.15]]} mat={metal("#E2B12A")} />{[-1, 1].map((q) => <mesh key={q} position={[q * 0.14, 0.25, 0]} material={metal("#E2B12A")}><torusGeometry args={[0.05, 0.012, 10, 24]} /></mesh>)}</group>;
const Lists: Shot = ({ t, T }) => {
  const k = smooth((t - T.twi.start - 0.2) / 1.2), V = shotAt(t, [{ at: 0, c: [-1.5, 1.05, 0], h: 2.9, yaw: 0.12, pitch: 0.14 }, { at: 0.01, dur: 7, c: [-1.5, 1.05, 0], h: 2.65, yaw: 0, pitch: 0.14 }, { at: T.twi.start, dur: 1.5, c: [1.5, 1.05, 0], h: 2.7, yaw: 0.04, pitch: 0.14 }, { at: T.twi.start + 1.6, dur: 3, c: [0.0, 1.05, 0], h: 5.3, yaw: 0, pitch: 0.16 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={5} floor={false} bg="#D3E8F4" keyDir={[-3.4, 6, 5]} light={2.4} fog={[12, 40]} fogColor="#DDECF4">
        <RBox at={[0, -0.05, 0]} size={[30, 0.1, 16]} r={0.01} mat={clay("#E6DEC9", { rough: 0.95 })} />{Array.from({ length: 22 }, (_, i) => <RBox key={i} at={[-7 + i * 0.66, rnd(`th${i}`, 0.5, 1.5), -4.5 - rnd(`tz${i}`, 0, 1.2)]} size={[0.5, rnd(`th${i}`, 0.5, 1.5) * 2, 0.5]} r={0.02} mat={clay(["#AEBACB", "#BCC6D4", "#A2AFC2"][i % 3], { rough: 0.95 })} />)}
        <Podium x={-1.5} n="ամենացածր" c="#3FA45B" h={0.5} /><Village at={[-1.5, 0.66, 0]} seed="a" /><Cup at={[-0.72, 0.5, 0.55]} />
        <Podium x={1.5} n="ամենաբարձր" c="#B4434A" h={0.5} />{k > 0.02 ? <group position={[0, 1.6 * (1 - ramp(t, T.again - 0.3, 0.4)), 0]}><Village at={[1.5, 0.66, 0]} seed="b" dark /></group> : null}
      </Studio>
      {t < T.twi.start ? <Tag p={[-1.5, 1.75, 0]} view={V} on={Math.min(1.08, pop(t, T.clean))} bg="#D9F2E0" size={52}>մաքո՞ւր օդ</Tag> : <Tag x={540} y={250} on={Math.min(1.08, pop(t, T.again))} bg="#FFD43B" size={56}>էլի փոքրերը</Tag>}
    </>
  );
};

// ---------------------------------------------------------------- ten tosses, a thousand tosses
const Coins: Shot = ({ t, T }) => {
  const big = t >= T.thou - 0.4, V = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 2.2, yaw: 0, pitch: 1.0 }, { at: T.coi.start, dur: 5, c: [0, 0, 0], h: 2.05, yaw: 0.04, pitch: 1.05 }, { at: T.thou - 0.4, c: [0, 0, 0.02], h: 2.7, yaw: 0, pitch: 1.12 }, { at: T.thou, dur: 5, c: [0, 0, 0.02], h: 2.55, yaw: -0.03, pitch: 1.12 }]);
  const up = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1], cy = keep("spcoin", () => new THREE.CylinderGeometry(1, 1, 0.22, 28));
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={3} floor={false} bg="#DCE9DF" keyDir={[-3, 6, 1.6]} light={2.4}><RBox at={[0, -0.1, 0.4]} size={[9, 0.18, 9]} r={0.02} mat={clay("#8FB89A", { rough: 0.95 })} />
        {!big ? up.map((u, i) => { const k = smooth((t - T.ten + 0.3 - 0.07 * i) / 0.5), x = ((i % 5) - 2) * 0.42, z = (Math.floor(i / 5) - 0.5) * 0.46; return k < 0.02 ? null : <group key={i} position={[x, 1.6 * (1 - k) + 0.03, z]} rotation={[(1 - k) * 9, 0, 0]}><mesh geometry={cy} scale={[0.17, 0.17, 0.17]} material={metal(u ? "#E2B13C" : "#C5CBD6", { metal: 0.4 })} castShadow />{k > 0.98 ? <Words at={[0, 0.022, 0]} rot={[-Math.PI / 2, 0, 0]} h={0.13} max={0.28} color={u ? "#7A5710" : "#5D6675"}>{u ? "գիր" : "ղուշ"}</Words> : null}</group>; })
          : <Copies geo={cy} mat={metal("#FFFFFF", { metal: 0.25, rough: 0.45 })} items={keep("spth", () => Array.from({ length: 1000 }, (_, i) => ({ p: [((i % 40) - 19.5) * 0.06, 0.01, (Math.floor(i / 40) - 12) * 0.06] as V3, s: 0.027, c: rnd(`th${i}x`) < 0.5 ? "#E2B13C" : "#C5CBD6" }))).filter((_, i) => i < 1000 * smooth((t - T.thou + 0.4) / 0.8))} />}
      </Studio>
      <Tag x={540} y={250} on={big ? 0 : Math.min(1.06, pop(t, T.eight))} bg="#FFE9A8" size={52}>10-ից 8 գիր՝ պատահում է</Tag><Tag x={540} y={250} on={big ? Math.min(1.06, pop(t, T.n800)) : 0} bg="#D9D5DE" size={52}>1000-ից 800՝ գրեթե անհնար</Tag>
    </>
  );
};

// ---------------------------------------------------------------- one case in a village, one case in a city
const One: Shot = ({ t, T }) => {
  const none = t >= T.zero - 0.2, k = none ? 1 - ramp(t, T.zero - 0.2, 0.4) : ramp(t, T.one - 0.1, 0.4), V = shotAt(t, [{ at: 0, c: [0, 0.35, 0.2], h: 2.7, yaw: 0.06, pitch: 0.5 }, { at: T.vil.start, dur: 8, c: [0, 0.35, 0.2], h: 2.5, yaw: -0.05, pitch: 0.5 }]);
  const few = keep("spfew", () => Array.from({ length: 20 }, (_, i) => ({ x: -0.78 + ((i % 5) - 2) * 0.21 + rnd(`fx${i}`, -0.03, 0.03), z: (Math.floor(i / 5) - 1.5) * 0.27, s: 0.27, id: i }))), city = keep("spcit", () => Array.from({ length: 2000 }, (_, i) => ({ p: [0.78 + ((i % 40) - 19.5) * 0.029, 0.03, (Math.floor(i / 40) - 24.5) * 0.029] as V3, s: [0.011, 0.028, 0.011] as V3, c: i === 1020 ? RED : ["#6C8FC9", "#8FAEDB", "#5478B8"][i % 3] })));
  const bar = (x: number, v: number, s: string, c: string) => <div style={{ position: "absolute", left: x, top: 250, width: 400, fontFamily: FONT, fontWeight: 850, color: "#2E2933" }}><div style={{ height: 62, borderRadius: 18, border: "5px solid #2E2933", background: "#FFFFFF", overflow: "hidden", boxSizing: "border-box" }}><div style={{ width: `${v * 18}%`, height: "100%", background: c }} /></div><div style={{ fontSize: 40, textAlign: "center", marginTop: 8 }}>{s}</div></div>;
  return (
    <>
      <Studio view={V} at={[0, 0.2, 0.2]} area={3} floor={false} bg="#E9E2D2" keyDir={[-3, 6, 3.4]} light={2.3}><RBox at={[0, -0.06, 0.6]} size={[9, 0.1, 8]} r={0.02} mat={clay("#D9CDB3", { rough: 0.95 })} /><RBox at={[-0.78, 0, 0]} size={[1.25, 0.05, 1.4]} r={0.05} mat={clay("#F7C99A", { rough: 0.9 })} /><RBox at={[0.78, 0, 0]} size={[1.25, 0.05, 1.52]} r={0.05} mat={clay("#C9DAF3", { rough: 0.9 })} />
        <group position={[0, 0.025, 0]}><Folk people={few} shirt={(i) => (i === 7 && k > 0.5 ? RED : "#F2A95E")} hop={(i) => (i === 7 ? 0.06 * k * Math.abs(Math.sin(t * 6)) : 0)} /></group><Copies geo={keep("spdot", () => new THREE.SphereGeometry(1, 8, 6))} mat={clay("#FFFFFF", { rough: 0.8 })} items={city.map((q, i) => (i === 1020 ? { ...q, s: (k > 0.5 ? [0.03, 0.06, 0.03] : [0.011, 0.028, 0.011]) as V3, c: k > 0.5 ? RED : "#6C8FC9" } : q))} />
      </Studio>
      {bar(110, 5 * k, k > 0.5 ? "20-ից 1 = 5%" : "20-ից 0 = 0%", SM)}{bar(570, 0.05 * k, k > 0.5 ? "2000-ից 1 = 0,05%" : "2000-ից 0 = 0%", LG)}
      <Tag p={[-0.78, 0, 0.78]} view={V} dy={36} on={1} bg="#FBDDB8" size={38}>գյուղ</Tag><Tag p={[0.78, 0, 0.84]} view={V} dy={36} on={1} bg="#D3E1F8" size={38}>քաղաք</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the hundred places
const PX = (v: number) => (v - 0.35) * 4.6;
const DOTS = (() => { const bins = new Map<number, number>(), o: { x: number; y: number; small: boolean; i: number }[] = []; [...SMALL.map((v, i) => ({ v, small: true, i })), ...LARGE.map((v, i) => ({ v, small: false, i: i + 50 }))].sort((a, b) => a.v - b.v || Number(b.small) - Number(a.small)).forEach(({ v, small, i }) => { const b = Math.round(PX(v) / 0.066), n = bins.get(b) ?? 0; bins.set(b, n + 1); o.push({ x: b * 0.066, y: 0.035 + n * 0.064, small, i }); }); return o; })();
const Sim: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.6, yaw: 0.1, pitch: 0.06 }, { at: T.sim.start, dur: 9, c: [0, 0.95, 0], h: 2.4, yaw: -0.05, pitch: 0.06 }]), b = ramp(t, T.best - 0.1, 0.4), w = ramp(t, T.worst - 0.1, 0.4);
  const it = DOTS.map((d, n) => { const k = smooth((t - T.sim.start - 0.3 - 0.018 * ((d.i * 37) % 100)) / 0.55), end = n < 10 ? b : n >= 90 ? w : 0; return { p: [d.x, 0.35 + d.y + 2.6 * (1 - k), 0.05 + 0.1 * end] as V3, s: k < 0.02 ? 0.001 : 0.0315 * (1 + 0.3 * end * (1 + 0.3 * Math.sin(t * 7 + n))), c: d.small ? SM : LG }; });
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#ECE6F3" keyDir={[-2.8, 5, 5]} light={2.2}><RBox at={[0, 1.6, -0.5]} size={[9, 5.4, 0.1]} r={0.01} mat={clay("#DFD6EA", { rough: 0.95 })} /><RBox at={[0, 0.31, 0]} size={[2.5, 0.06, 0.34]} r={0.02} mat={clay("#5B5563", { rough: 0.7 })} />
        <Copies geo={keep("spb", () => new THREE.SphereGeometry(1, 18, 14))} mat={clay("#FFFFFF", { rough: 0.4, coat: 0.3 })} items={it} /></Studio>
      <Tag x={300} y={250} on={ramp(t, T.sim.start + 0.6, 0.3)} bg="#FBDDB8" size={42}>50 փոքր</Tag><Tag x={780} y={250} on={ramp(t, T.sim.start + 0.9, 0.3)} bg="#D3E1F8" size={42}>50 մեծ</Tag>
      <Tag p={[-0.7, 0.2, 0.2]} view={V} dy={30} on={Math.min(1.06, pop(t, T.best))} bg="#D9F2E0" size={38}>լավագույն 10</Tag><Tag p={[0.72, 0.2, 0.2]} view={V} dy={30} on={Math.min(1.06, pop(t, T.worst))} bg="#F6CFCB" size={38}>վատագույն 10</Tag>
      <Tag x={540} y={360} on={ramp(t, T.same, 0.3) * (1 - ramp(t, T.best - 0.3, 0.2))} size={42}>ռիսկը բոլորի մոտ նույնն է</Tag>
    </>
  );
};
const Schools: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.6, yaw: 0.14, pitch: 0.1 }, { at: T.sch.start, dur: 8, c: [0, 0.95, 0], h: 2.4, yaw: -0.05, pitch: 0.1 }]), U = 0.068;
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#DCEAF2" keyDir={[-2.8, 5, 5]} light={2.3}><RBox at={[0, 1.8, -1]} size={[9, 5.4, 0.1]} r={0.01} mat={clay("#C9DDE9", { rough: 0.95 })} />
        {([[-0.8, 3, "#9AA3B2", T.p3], [0, 12, "#3FA45B", T.p12], [0.8, 18, "#B4434A", T.p18]] as [number, number, string, number][]).map(([x, v, c, at]) => { const h = Math.max(0.01, v * U * smooth((t - at + 0.3) / 0.6)); return <group key={x} position={[x, 0, 0]}><RBox at={[0, h / 2, 0]} size={[0.52, h, 0.46]} r={Math.min(0.03, h / 3)} mat={clay(c, { rough: 0.55 })} /><group position={[0, h, 0]}><House at={[0, 0, 0]} s={0.92} c="#FBEBD6" roof="#C9604A" /><Seg a={[0, 0.38, -0.02]} b={[0, 0.58, -0.02]} r={0.008} mat={metal()} /><RBox at={[0.07, 0.54, -0.02]} size={[0.13, 0.08, 0.008]} r={0.002} mat={clay("#F2A800")} /></group></group>; })}</Studio>
      {([[-0.8, 3, "բոլորի մեջ", T.p3], [0, 12, "բարձր 50", T.p12], [0.8, 18, "ցածր 50", T.p18]] as [number, number, string, number][]).map(([x, v, s, at]) => <React.Fragment key={x}><Tag p={[x, v * U + 0.62, 0]} view={V} on={Math.min(1.06, pop(t, at))} bg="#FFD43B" size={56}>{v}%</Tag><Tag p={[x, 0, 0.3]} view={V} dy={34} on={Math.min(1.03, pop(t, at - 0.2))} size={30}>{s}</Tag></React.Fragment>)}
      <Tag x={540} y={250} on={ramp(t, T.sch.start + 0.4, 0.3)} size={44}>ամենափոքր դպրոցների բաժինը</Tag>
    </>
  );
};
const Ask: Shot = ({ t, T }) => {
  const k = smooth((t - T.ask + 0.5) / 0.7), V = shotAt(t, [{ at: 0, c: [0.05, 1.12, 0], h: 2.5, yaw: 0.14, pitch: 0.05 }, { at: T.clo.start, dur: 7, c: [0.05, 1.12, 0], h: 2.3, yaw: -0.02, pitch: 0.05 }]), rows: [string, string][] = [["1", "20"], ["2", "24"], ["3", "19"], ["...", ""], ["99", "21"], ["100", "18"]];
  const g: V3 = [lerp(0.95, 0.72, k), lerp(0.95, 1.52, k), 0.25];
  return (
    <Studio view={V} at={[0, 1, 0]} area={3} bg="#F3E7D6" keyDir={[-2.8, 5, 5]} light={2.3}><RBox at={[0, 1.8, -1]} size={[9, 5.4, 0.1]} r={0.01} mat={clay("#E8D6BD", { rough: 0.95 })} />
      <RBox at={[0.42, 1.16, -0.2]} size={[1.22, 1.5, 0.06]} r={0.03} mat={clay("#FFFFFF", { rough: 0.8 })} /><RBox at={[0.42, 1.8, -0.165]} size={[1.22, 0.2, 0.03]} r={0.02} mat={clay("#5B5563")} /><Words at={[0.12, 1.8, -0.145]} h={0.12} color="#FFFFFF">տեղ</Words><Words at={[0.72, 1.8, -0.145]} h={0.12} color="#FFFFFF">մարդ</Words>
      {rows.map(([a, b], i) => <React.Fragment key={i}><RBox at={[0.42, 1.6 - i * 0.205, -0.167]} size={[1.12, 0.17, 0.01]} r={0.01} mat={clay(i < 3 ? "#DDF0E1" : i === 3 ? "#FFFFFF" : "#F6DAD7")} shadow={false} /><Words at={[0.12, 1.6 - i * 0.205, -0.155]} h={0.15}>{a}</Words>{b ? <Words at={[0.72, 1.6 - i * 0.205, -0.155]} h={lerp(0.15, 0.19, k)} color={k > 0.5 ? "#D7263D" : "#2E2933"}>{b}</Words> : null}</React.Fragment>)}
      {[-0.1, 0.94].map((x) => <Seg key={x} a={[x, 0.45, -0.22]} b={[x + (x < 0.3 ? -0.08 : 0.08), 0, 0.05]} r={0.02} mat={clay("#8E5F36")} />)}
      <Toy at={[-0.62, 0, 0.1]} yaw={0.75} look={HERO} pose={{ lean: 0.08, arms: [{ swing: 0.1, bend: 0.4 }, { to: [0.18, lerp(1.0, 1.4, k), 0.46], pole: [1, -0.8, 0] }], face: { eyes: 1, brow: 0.7, smile: 0.4, look: [0.5, 0.1] } }} />
      <group position={g}><mesh material={gloss("#3B3642")} castShadow><torusGeometry args={[0.18, 0.022, 14, 44]} /></mesh><mesh material={clay("#CFEAFB", { opacity: 0.35, rough: 0.02, coat: 1 })}><circleGeometry args={[0.17, 40]} /></mesh><Seg a={[-0.13, -0.13, 0]} b={[-0.4, -0.34, 0.06]} r={0.026} mat={clay("#8E5F36")} /></group>
    </Studio>
  );
};

const Scene = film(times, (T) => [[-1, Lists], [T.coi.start - 0.05, Coins], [T.vil.start - 0.05, One], [T.sim.start - 0.05, Sim], [T.sch.start - 0.05, Schools], [T.clo.start - 0.05, Ask]], "Մաքուր օդի՞ց էր", "Նախ հարցրու՝|քանի՞ հոգի են", { dip: "#EAF2F6", size: 92 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.least, name: "pop" }, { t: T.clean, name: "pluck1" }, { t: T.twi.start + 0.2, name: "whoosh" }, { t: T.again, name: "thud" }, { t: T.ten, name: "swish" }, { t: T.eight, name: "pluck2" }, { t: T.thou, name: "whoosh" }, { t: T.one, name: "pop" }, { t: T.zero, name: "swish" }, { t: T.sim.start + 0.4, name: "whoosh" }, { t: T.best, name: "ding" }, { t: T.worst, name: "ding" }, { t: T.p12, name: "pluck1" }, { t: T.p18, name: "pluck3" }, { t: T.ask, name: "chime" }];
};
export const SMALL_PLACES: StudioDef = { id: "SmallPlaces3D", short: "small_places", page: ["#D3E8F4", "#E6DEC9"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
