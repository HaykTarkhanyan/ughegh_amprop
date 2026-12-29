// coldest_day: it gets colder until the gain catches up with the loss (03_shorts/coldest_day: script, FACTS.md, curve.py). 3D studio (DECISIONS #77).
// The curves are the output of curve.py: Yerevan 1901 to 2000 (NOAA GHCN, 15-day mean) and the computed length of the day, every fifth day from 1 November to 31 March. All bars are to scale. In the bath the level is computed from the two streams:
// it falls as long as less comes in than goes out and is lowest when they are equal, not when the tap runs weakest.
// Colours: yellow = the Sun and daylight, orange = heat, blue = cold.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/coldest_day.json";
import type { V3 } from "./kit3";
import { clamp01 } from "./kit3";
import { Ball, INKY, Lathe, RBox, Seg, Studio, Tag, Toy, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies } from "./parts/folk";
import { Sun3 } from "./parts/globe";
import { Page } from "./parts/paint";
import { Flakes, Hat, Scarf } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const TEMP = [10.07, 8.8, 7.52, 6.46, 5.34, 4.02, 2.59, 1.44, 0.61, -0.28, -1.22, -1.85, -2.26, -2.71, -3.33, -3.77, -4.16, -4.37, -4.25, -3.56, -2.72, -1.62, -0.67, 0.36, 1.28, 2.62, 3.88, 5.03, 6.08, 7.53, 9.06], LIGHT = [10.41, 10.22, 10.05, 9.88, 9.74, 9.61, 9.5, 9.42, 9.35, 9.32, 9.31, 9.32, 9.36, 9.42, 9.5, 9.61, 9.74, 9.89, 10.05, 10.23, 10.42, 10.62, 10.83, 11.04, 11.26, 11.49, 11.71, 11.94, 12.17, 12.4, 12.63];
const times = (S: Timeline) => ({
  short: S.at("hook", "ամենակարճ"), later: S.at("hook", "մի"),
  num: S.beat("numbers"), jan: S.at("numbers", "երկրորդ"), half: S.at("numbers", "կես", 1), three: S.at("numbers", "3"),
  bat: S.beat("bath"), sun: S.at("bath", "Արևը"), lose: S.at("bath", "կորցնում"), least: S.at("bath", "ամենաքիչն"),
  sti: S.beat("still"), more: S.at("still", "ուժեղանում"), falls: S.at("still", "իջնում"), equal: S.at("still", "հավասարվում"),
  sea: S.beat("sea"), tra: S.at("sea", "Տրապիզոնում"), hel: S.at("sea", "Հելգոլանդ"),
  sum: S.beat("summer"), july: S.at("summer", "հուլիսի"), noon: S.at("summer", "Օրվա"), after: S.at("summer", "կեսօրից"),
  sin: S.beat("single"), n98: S.at("single", "98"), n3: S.at("single", "3"), n1: S.at("single", "Մեկ"),
  clo: S.beat("closing"), know: S.at("closing", "չգիտի"),
  hookEnd: S.beat("numbers").start, last: S.at("closing", "Ցուրտն") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A" }, SUNC = "#F2B22A", HEATC = "#F2913A", COLD = "#3E7BD6";

const Wall: React.FC<{ c: string }> = ({ c }) => <RBox at={[0, 1.8, -1.2]} size={[10, 5.6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} />;
const Hook: Shot = ({ t, T }) => {
  const clo = t > T.sin.start, V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.45, yaw: 0.05, pitch: 0.05 }, { at: 0.01, dur: 7, c: [0, 1.05, 0], h: 2.25, yaw: -0.04, pitch: 0.05 }, { at: T.clo.start - 0.2, c: [0, 1.1, 0], h: 2.6, yaw: -0.05, pitch: 0.05 }, { at: T.clo.start, dur: 5, c: [0, 1.1, 0], h: 2.4, yaw: 0.04, pitch: 0.05 }]), a = clo ? 0 : ramp(t, T.short, 0.3), b = clo ? 0 : ramp(t, T.later, 0.3);
  return (
    <Studio view={V} at={[0, 0.9, 0]} area={2.8} floor={false} bg="#CFE2F1" keyDir={[-3.4, 3.6, 5]} light={2.0}><RBox at={[0, 2, -2.4]} size={[14, 9, 0.1]} r={0.01} mat={clay("#BBD5E8", { rough: 1 })} /><RBox at={[0, -0.05, 0]} size={[12, 0.1, 6]} r={0.02} mat={clay("#F3F7FB", { rough: 0.95 })} /><Sun3 at={[clo ? 0.95 : -1.0, clo ? lerp(1.55, 1.8, smooth((t - T.clo.start) / 4)) : 2.05, -2.0]} r={0.2} t={t} />
      <group position={[-0.78, 1.0 + 0.05 * a, 0.12]} rotation={[0, 0.25, 0.03 * Math.sin(t * 1.7)]} scale={1 + 0.08 * a}><Page n="21" month="դեկտեմբեր" at={[0, 0, 0]} s={0.62} band="#F2A800" rings /></group><group position={[0.78, 1.0 + 0.05 * b, 0.12]} rotation={[0, -0.25, 0.03 * Math.sin(t * 1.9 + 1)]} scale={1 + 0.08 * b}><Page n="21" month="հունվար" at={[0, 0, 0]} s={0.62} band="#3E7BD6" rings />{[[-0.2, -0.3], [0.05, -0.34], [0.22, -0.28]].map(([x, y], i) => <Seg key={i} a={[x, y, 0.02]} b={[x, y - 0.13 - 0.04 * i, 0.02]} r={0.022} r2={0.004} mat={clay("#DDF4FF", { opacity: 0.8, rough: 0.05, coat: 1 })} />)}</group>
      <Toy at={[0, 0, 0]} look={HERO} pose={{ arms: [{ to: [-0.12, 1.08 + 0.01 * Math.sin(t * 21), 0.24], pole: [-1, -0.7, 0] }, { to: [0.12, 1.08 + 0.01 * Math.sin(t * 21 + 1), 0.24], pole: [1, -0.7, 0] }], face: { eyes: 1, brow: 0.7, worry: 0.3, smile: clo ? 0.5 : -0.1, look: [t > T.later && !clo ? 0.5 : -0.5, 0], blush: 0.6 } }} onHead={<Hat />} onTorso={<Scarf />} /><Flakes t={t} box={[[-1.7, 0, -1.2], [1.7, 2.8, 0.9]]} n={70} r={0.016} /></Studio>
  );
};

// ---------------------------------------------------------------- the two curves
const X = (i: number) => -1.0 + (i / 30) * 2.0, YT = (v: number) => 0.62 + v * 0.062, YL = (h: number) => 1.42 + (h - 9.31) * 0.115;
const Curves: Shot = ({ t, T }) => {
  const g = clamp01((t - T.num.start - 0.2) / 2.4), V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.45, yaw: 0.1, pitch: 0.04 }, { at: T.num.start, dur: 9, c: [0, 1.05, 0], h: 2.3, yaw: -0.04, pitch: 0.04 }]), tp = keep("cdt", () => TEMP.map((v, i): V3 => [X(i), YT(v), 0.04])), lp = keep("cdl", () => LIGHT.map((v, i): V3 => [X(i), YL(v), 0.04]));
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.8} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#D2E4F1" /><RBox at={[0, 1.08, -0.05]} size={[2.24, 1.62, 0.05]} r={0.04} mat={clay("#FFFFFF", { rough: 0.85 })} /><Seg a={[X(0), YT(0), 0]} b={[X(30), YT(0), 0]} r={0.005} mat={clay("#9AA3B2")} />
        <Tube name="cdlight" pts={lp} r={0.018} to={g} mat={gloss(SUNC)} /><Tube name="cdtemp" pts={tp} r={0.018} to={g} mat={gloss(COLD)} />{g > 0.4 ? <><Seg a={[X(10), 0.3, 0.01]} b={[X(10), 1.8, 0.01]} r={0.005} mat={clay(SUNC)} /><Ball at={[X(10), YL(9.31), 0.05]} r={0.035} mat={gloss(SUNC)} /></> : null}{t > T.jan - 0.2 ? <><RBox at={[X(16.7), 1.05, 0.0]} size={[X(18.2) - X(15.2), 1.5, 0.01]} r={0.003} mat={clay("#C9DAF3", { opacity: 0.7 })} shadow={false} /></> : null}{t > T.three - 0.2 ? <><Ball at={[X(10), YT(-1.22), 0.05]} r={0.03} mat={gloss(COLD)} /><Seg a={[X(10), YT(-1.22), 0.05]} b={[X(16.2), YT(-1.22), 0.05]} r={0.005} mat={clay(COLD)} /><Seg a={[X(16.2), YT(-1.22), 0.05]} b={[X(16.2), YT(-4.24), 0.05]} r={0.008} mat={clay("#D7263D")} /></> : null}</Studio>
      <Tag p={[X(3), YL(9.9), 0]} view={V} dy={-52} dx={30} on={ramp(t, T.num.start + 0.6, 0.3)} bg="#FBE7B0" size={36}>օրվա երկարությունը</Tag><Tag p={[X(3.4), YT(6.4), 0]} view={V} dy={36} dx={96} on={ramp(t, T.num.start + 1.0, 0.3)} bg="#D3E1F8" size={36}>ջերմաստիճանը</Tag>
      <Tag p={[X(10), 0.27, 0]} view={V} dy={52} dx={-70} on={ramp(t, T.num.start + 1.2, 0.3)} bg="#FBE7B0" size={36}>21 դեկտ.</Tag><Tag p={[X(16.6), 0.27, 0]} view={V} dy={52} dx={96} on={Math.min(1.05, pop(t, T.jan))} bg="#D3E1F8" size={34}>հունվարի 2-րդ կես</Tag><Tag p={[X(16.2), YT(-2.6), 0]} view={V} dx={84} on={Math.min(1.05, pop(t, T.three))} bg="#F6CFCB" size={40}>-3°</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the bath. day d after 21 December: the tap grows, the drain slows a little as the level falls; equal at day 33
const IN = (d: number) => 0.62 + 0.0072 * d, OUT = (d: number) => 0.976 - 0.0036 * d, EQ = (0.976 - 0.62) / 0.0108; // equal on day 33: 23 January
const LEVEL = (d: number) => 0.86 + (((IN(0) - OUT(0)) * d + (0.0108 / 2) * d * d) / 100) * 7.2;
const Bath: Shot = ({ t, T }) => {
  const d = t < T.more ? 0 : EQ * clamp01((t - T.more) / Math.max(1.5, T.equal - T.more + 0.3)), y = 0.42 + 0.72 * LEVEL(d), i = IN(d), o = OUT(d), V = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.7, yaw: 0.16, pitch: 0.14 }, { at: T.bat.start, dur: 9, c: [0, 1.02, 0], h: 2.5, yaw: 0.02, pitch: 0.12 }, { at: T.sti.start, dur: 9, c: [0, 1.02, 0], h: 2.45, yaw: -0.05, pitch: 0.12 }]), f = ramp(t, T.sun, 0.4), g = ramp(t, T.lose - 0.4, 0.4), day = Math.round(d);
  const date = day <= 10 ? `${21 + day} դեկտեմբեր` : `${day - 10} հունվար`;
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#E6EEF5" keyDir={[-2.8, 5, 5]} light={2.2}><Wall c="#D5E2EC" /><RBox at={[0, 0.8, -0.32]} size={[1.9, 0.86, 0.05]} r={0.03} mat={gloss("#F7F5F0")} /><RBox at={[0, 0.39, 0]} size={[1.9, 0.06, 0.68]} r={0.03} mat={gloss("#F7F5F0")} />{[-0.95, 0.95].map((x) => <RBox key={x} at={[x, 0.8, 0]} size={[0.06, 0.9, 0.68]} r={0.03} mat={gloss("#F7F5F0")} />)}<RBox at={[0, 0.8, 0.33]} size={[1.9, 0.86, 0.02]} r={0.01} mat={clay("#E9F4FA", { opacity: 0.22, rough: 0.04, coat: 1 })} shadow={false} />{[-0.8, 0.8].map((x) => <Ball key={x} at={[x, 0.3, 0.2]} r={[0.07, 0.09, 0.07]} mat={metal("#E2B12A")} />)}
        <RBox at={[0, (0.42 + y) / 2, 0]} size={[1.82, y - 0.42, 0.6]} r={0.012} mat={clay(HEATC, { opacity: 0.78, rough: 0.12, coat: 0.8, emissive: HEATC, glow: 0.12 })} />{Array.from({ length: 12 }, (_, k) => <Ball key={k} at={[-0.8 + k * 0.145, y + 0.006 * Math.sin(t * 3 + k), 0.29]} r={0.012} mat={clay("#FFD9AE")} shadow={false} />)}
        <group position={[-0.62, 1.78, 0]}><Sun3 at={[0, 0, 0]} r={0.17} t={t} /></group><Seg a={[-0.62, 1.58, 0]} b={[-0.62, 1.46, 0]} r={0.05} mat={metal("#E2B12A")} />{f > 0.05 ? <Seg a={[-0.62, 1.46, 0]} b={[-0.62, y, 0]} r={0.075 * i * f} mat={clay(HEATC, { emissive: HEATC, glow: 0.35, rough: 0.2, opacity: 0.9 })} shadow={false} /> : null}
        <mesh position={[0.6, 0.41, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal("#7E8793")}><torusGeometry args={[0.09, 0.016, 8, 32]} /></mesh>{g > 0.05 ? <Seg a={[0.6, 0.4, 0]} b={[0.6, 0.02, 0]} r={0.075 * o * g} mat={clay(HEATC, { emissive: HEATC, glow: 0.3, rough: 0.2, opacity: 0.9 })} shadow={false} /> : null}<RBox at={[0.985, 0.42 + 0.72 * LEVEL(EQ), 0.3]} size={[0.1, 0.012, 0.05]} r={0.003} mat={clay("#D7263D")} /></Studio>
      <Tag p={[-0.62, 1.78, 0]} view={V} dx={190} on={t < T.sti.start ? ramp(t, T.sun, 0.3) : ramp(t, T.more, 0.3)} bg="#FBE7B0" size={40}>{t < T.least - 0.2 ? "արև" : t < T.more ? "ամենաքիչը" : "շատանում է"}</Tag><Tag p={[0.6, 0.16, 0.2]} view={V} dx={-170} on={g * (t < T.equal - 0.2 ? 1 : 0)} bg="#D3E1F8" size={38}>կորուստ</Tag>
      <Tag x={540} y={245} on={t > T.least - 0.3 ? 1 : 0} bg={t > T.equal ? "#FFD43B" : "#FFFFFF"} size={48}>{date}</Tag><Tag x={540} y={345} on={Math.min(1.05, pop(t, T.equal))} bg="#FFD43B" size={44}>մուտք = ելք</Tag>
    </>
  );
};
const G3: [string, number[], string][] = [["Երևան", [0.2, -2.4, 0.5], COLD], ["Տրապիզոն", [9.5, 7.6, 7.7], "#1E9C8C"], ["Հելգոլանդ", [5.3, 3.8, 3.3], "#6C7A9C"]];
const Sea: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.6, yaw: 0.12, pitch: 0.06 }, { at: T.sea.start, dur: 10, c: [0, 1.0, 0], h: 2.45, yaw: -0.05, pitch: 0.06 }]), U = 0.098, Y0 = 0.62, at = [T.sea.start + 0.3, T.tra, T.hel];
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#DCEEF6" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#C9E2EF" /><RBox at={[0, 0.06, 0.05]} size={[2.7, 0.12, 0.7]} r={0.03} mat={gloss("#4A9BD6", { rough: 0.15 })} /><Seg a={[-1.25, Y0, 0]} b={[1.25, Y0, 0]} r={0.007} mat={clay("#6B6474")} />{G3.map(([n, v, c], j) => v.map((q, i) => { const k = smooth((t - at[j] - i * 0.12 + 0.2) / 0.5), h = q * U * k, low = q === Math.min(...v); return <RBox key={`${n}${i}`} at={[(j - 1) * 0.86 + (i - 1) * 0.235, Y0 + h / 2, 0.05]} size={[0.2, Math.max(0.012, Math.abs(h)), 0.24]} r={0.012} mat={clay(low ? "#D7263D" : c, { rough: 0.55 })} />; }))}</Studio>
      {G3.map(([n, v], j) => <React.Fragment key={n}><Tag p={[(j - 1) * 0.86, 0.2, 0.3]} view={V} dy={20} on={Math.min(1.03, pop(t, at[j]))} size={36}>{n}</Tag>{v.map((q, i) => <Tag key={i} p={[(j - 1) * 0.86 + (i - 1) * 0.235, Y0 + (q > 0 ? q * U : 0), 0.1]} view={V} dy={q > 0 ? -24 : q < 0 ? 62 : 0} on={ramp(t, at[j] + 0.4 + i * 0.1, 0.2)} size={25}>{q.toFixed(1).replace(".", ",")}</Tag>)}</React.Fragment>)}
      <Tag x={540} y={250} on={ramp(t, T.sea.start + 0.2, 0.3)} size={38}>դեկտեմբեր, հունվար, փետրվար</Tag>
    </>
  );
};
// Yerevan airport in July, average readings at 7, 13, 16 and 22 h; the picture names the time of the day only, because the readings come every three hours
const HRS: [number, number, string][] = [[7, 21.6, "առավոտ"], [13, 32.0, "կեսօր"], [16, 34.7, "կեսօրից հետո"], [22, 27.8, "երեկո"]];
const Summer: Shot = ({ t, T }) => {
  const day = t > T.noon - 0.3, V = shotAt(t, [{ at: 0, c: [0, 0.96, 0], h: 2.5, yaw: 0.1, pitch: 0.06 }, { at: T.sum.start, dur: 10, c: [0, 0.96, 0], h: 2.4, yaw: -0.05, pitch: 0.06 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#FBEBCB" keyDir={[-2.8, 5, 5]} light={2.5}><Wall c="#F7DFAE" />{!day ? <><Toy at={[-0.45, 0, 0]} yaw={0.35} look={{ top: "#F2A541", hair: "#4A3428", legs: "#5B8DEF" }} pose={{ lean: -0.05, arms: [{ to: [-0.1, 1.2, 0.36] }, { to: [0.14, 1.2, 0.36] }], face: { eyes: 0.7, brow: 0.2, smile: 0.4, sweat: 1, blush: 0.8 } }} /><group position={[-0.3, 1.2, 0.4]} rotation={[0, 0.35, 0]}><mesh material={gloss("#3FA45B")} castShadow><torusGeometry args={[0.2, 0.03, 10, 30, Math.PI]} /></mesh><mesh position={[0, 0, -0.02]} material={gloss("#E8443A")} geometry={keep("cdmelon", () => new THREE.CylinderGeometry(0.19, 0.19, 0.045, 30, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2))} castShadow /></group><group position={[0.62, 1.25, 0]} rotation={[0, -0.2, 0.03 * Math.sin(t * 2)]}><Page n="26" month="հուլիս" at={[0, 0, 0]} s={0.78} band="#D7263D" rings /></group><Sun3 at={[0.3, 2.15, -0.9]} r={0.2} t={t} /></>
        : <>{HRS.map(([h, v], i) => { const k = smooth((t - T.noon - i * 0.12) / 0.5), y = (v - 15) * 0.052 * k; return <RBox key={h} at={[-0.87 + i * 0.58, 0.12 + y / 2, 0]} size={[0.38, Math.max(0.01, y), 0.3]} r={0.02} mat={clay(h === 16 ? "#D7263D" : HEATC, { rough: 0.55 })} />; })}<Tube name="cdarc" pts={[-0.95, -0.6, -0.29, 0.1, 0.55, 0.95].map((x): V3 => [x, 1.92 - 0.42 * (x + 0.29) * (x + 0.29), -0.3])} r={0.008} mat={clay("#E2B12A")} /><Sun3 at={[-0.29, 1.92, -0.3]} r={0.14} t={t} /></>}</Studio>
      {day ? <>{HRS.map(([h, , s], i) => <Tag key={h} p={[-0.87 + i * 0.58, 0.06, 0.2]} view={V} dy={30} on={1} size={28}>{s}</Tag>)}<Tag p={[-0.87 + 2 * 0.58, 0.12 + 19.7 * 0.052, 0]} view={V} dy={-40} dx={0} on={Math.min(1.05, pop(t, T.after))} bg="#F6CFCB" size={42}>ամենատաքը</Tag></> : <Tag x={540} y={245} on={Math.min(1.05, pop(t, T.july))} bg="#F6CFCB" size={46}>մոտ մեկ ամիս ուշ</Tag>}
    </>
  );
};
const Jars: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.86, 0], h: 2.45, yaw: 0.12, pitch: 0.1 }, { at: T.sin.start, dur: 10, c: [0, 0.86, 0], h: 2.35, yaw: -0.04, pitch: 0.1 }]), J: [number, number, number, number][] = [[-0.82, 0.24, 3, T.n3], [-0.2, 0.24, 1, T.n1], [0.62, 0.42, 98, T.n98]];
  const it = J.flatMap(([x, r, n, at], j) => Array.from({ length: n }, (_, i) => { const lay = j === 2 ? Math.floor(i / 14) : 0, a = i * 2.4, q = (r - 0.09) * Math.sqrt(((i % 14) + 0.5) / 14), k = smooth((t - at + 0.7 - i * (j === 2 ? 0.012 : 0.1)) / 0.5); return { p: [x + (j === 2 ? Math.cos(a) * q : (i - (n - 1) / 2) * 0.13), lerp(2.6, 0.2 + lay * 0.125 + rnd(`jy${j}${i}`, 0, 0.03), k), j === 2 ? Math.sin(a) * q : 0.02] as V3, s: k < 0.02 ? 0.001 : 0.058, c: j === 0 ? "#F2B22A" : j === 1 ? "#D7263D" : "#6FA8E8" }; }));
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#ECE6F3" keyDir={[-2.8, 5, 5]} light={2.2}><Wall c="#DFD6EA" /><RBox at={[0, 0.06, 0]} size={[2.6, 0.12, 0.95]} r={0.03} mat={clay("#B59A7A", { rough: 0.8 })} /><Copies geo={keep("cdflake", () => new THREE.IcosahedronGeometry(1, 0))} mat={clay("#FFFFFF", { rough: 0.35, coat: 0.5 })} items={it} />{J.map(([x, r], j) => <Lathe key={x} name={`cdjar${j}`} at={[x, 0.12, 0]} pts={[[0, 0], [r, 0], [r, j === 2 ? 1.15 : 0.62], [r + 0.02, j === 2 ? 1.17 : 0.64], [r - 0.015, j === 2 ? 1.17 : 0.64], [r - 0.015, 0.02], [0, 0.02]]} mat={clay("#DDF1FB", { opacity: 0.26, rough: 0.03, coat: 1, env: 1.6 })} shadow={false} />)}</Studio>
      {([[0, "3", "շուտ"], [1, "1", "հավասար"], [2, "98", "ավելի ուշ"]] as [number, string, string][]).map(([j, n, s]) => <React.Fragment key={j}><Tag p={[J[j][0], j === 2 ? 1.4 : 0.86, 0]} view={V} dy={-20} on={Math.min(1.06, pop(t, J[j][3]))} bg="#FFD43B" size={j === 2 ? 64 : 52}>{n}</Tag><Tag p={[J[j][0], 0.05, 0.4]} view={V} dy={34} on={1} size={34}>{s}</Tag></React.Fragment>)}<Tag x={540} y={245} on={ramp(t, T.sin.start + 0.4, 0.3)} size={48}>102 ձմեռ</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Hook], [T.num.start - 0.05, Curves], [T.bat.start - 0.05, Bath], [T.sea.start - 0.05, Sea], [T.sum.start - 0.05, Summer], [T.sin.start - 0.05, Jars], [T.clo.start - 0.05, Hook]], "Ամենակարճ օրն|ամենացո՞ւրտն է", "Ցուրտը դեռ|չգիտի", { size: 84, dip: "#E6F0F7" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.short, name: "pop" }, { t: T.later, name: "pluck1" }, { t: T.jan, name: "ding" }, { t: T.half, name: "pluck2" }, { t: T.three, name: "thud" }, { t: T.sun, name: "swish" }, { t: T.lose, name: "swish" }, { t: T.least, name: "pop" }, { t: T.falls, name: "whoosh" }, { t: T.equal, name: "chime" }, { t: T.tra, name: "pluck1" }, { t: T.hel, name: "pluck2" }, { t: T.july, name: "pop" }, { t: T.after, name: "ding" }, { t: T.n98, name: "whoosh" }, { t: T.n3, name: "pop" }, { t: T.n1, name: "pop" }, { t: T.know, name: "chime" }];
};
export const COLDEST_DAY: StudioDef = { id: "ColdestDay3D", short: "coldest_day", page: ["#CFE2F1", "#F3F7FB"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
