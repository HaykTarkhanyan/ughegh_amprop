// more_pain: two trials with cold water, 60 and 90 seconds (03_shorts/more_pain: script, FACTS.md). 3D studio (DECISIONS #77).
// To scale: the bars (60 and 90 s, the first 60 identical), the water (14, then slowly 15 degrees), 22 and 10 people, 4.9 and 4.4 out of 10. The lamps follow the paper's figure 1 (0 to 14, read off the plot).
// Colours: blue = the short trial, orange = the long one, red = pain.
import React from "react";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/more_pain.json";
import type { V3 } from "./kit3";
import { clamp01 } from "./kit3";
import { Ball, INKY, MiniHead, RBox, Seg, Studio, Tag, Toy, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Folk } from "./parts/folk";
import { Gauge } from "./parts/things";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  ask: S.at("hook", "կարճ"), most: S.at("hook", "Մեծ"),
  sho: S.beat("short"), d14: S.at("short", "14"),
  lon: S.beat("long"), same: S.at("long", "60"), plus: S.at("long", "30"), warm: S.at("long", "ջուրը", 1), less: S.at("long", "ավելի"),
  cou: S.beat("count"), all: S.at("count", "ամբողջ"), n32: S.at("count", "32"), n22: S.at("count", "22-ն"),
  mem: S.beat("memory"), rec: S.at("memory", "երկար"), peak: S.at("memory", "ամենավատ"), fin: S.at("memory", "վերջը"),
  pat: S.beat("patients"), half: S.at("patients", "Կեսի"), ten: S.at("patients", "10"),
  lim: S.beat("limits"), joy: S.at("limits", "նվերների"),
  clo: S.beat("closing"), well: S.at("closing", "Վերջն"),
  hookEnd: S.beat("short").start, last: S.beat("closing").start + 0.15, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, SH = "#3E7BD6", LO = "#F2913A", RED = "#D7263D";
// pain on the lamps of the paper, 0 to 14, by second (figure 1 of the 1993 paper, read off)
const PAIN: [number, number][] = [[0, 0.3], [12, 4.5], [30, 7], [60, 8.4], [90, 5.7]];
const pain = (s: number) => { for (let i = 1; i < PAIN.length; i++) if (s <= PAIN[i][0]) { const [a, x] = PAIN[i - 1], [b, y] = PAIN[i]; return lerp(x, y, clamp01((s - a) / (b - a))); } return PAIN[4][1]; };

const Wall: React.FC<{ c: string }> = ({ c }) => <RBox at={[0, 1.8, -1.2]} size={[10, 5.6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} />;
const Tub: React.FC<{ at: V3; t: number }> = ({ at, t }) => (
  <group position={at}>{([[[0, 0.02, 0], [0.42, 0.04, 0.42]], [[-0.2, 0.13, 0], [0.025, 0.24, 0.42]], [[0.2, 0.13, 0], [0.025, 0.24, 0.42]], [[0, 0.13, -0.2], [0.42, 0.24, 0.025]]] as [V3, V3][]).map(([p, s], i) => <RBox key={i} at={p} size={s} r={0.01} mat={clay("#F4F1EC", { rough: 0.5 })} />)}
    <RBox at={[0, 0.13, 0.2]} size={[0.42, 0.24, 0.02]} r={0.008} mat={clay("#DDF0FA", { opacity: 0.45, rough: 0.05, coat: 1 })} shadow={false} /><RBox at={[0, 0.11 + 0.002 * Math.sin(t * 3), 0]} size={[0.38, 0.16, 0.37]} r={0.008} mat={clay("#6FBDEB", { opacity: 0.62, rough: 0.05, coat: 1, env: 1.3 })} shadow={false} /></group>
);
// the bar of seconds, drawn on the page: `s` seconds so far; the part after 60 is paler
const Bar: React.FC<{ y: number; s: number; n: string; c: string; on: number; label?: boolean }> = ({ y, s, n, c, on, label = true }) => on < 0.02 ? null : (
  <div style={{ position: "absolute", left: 120, top: y, width: 840, fontFamily: FONT, fontWeight: 850, color: "#2E2933", opacity: clamp01(on) }}>
    <div style={{ fontSize: 36, marginBottom: 6 }}>{n}</div>
    <div style={{ display: "flex", height: 58 }}><div style={{ width: `${(Math.min(60, s) / 90) * 100}%`, background: RED, borderRadius: s > 60 ? "14px 0 0 14px" : 14, border: "4px solid #2E2933", boxSizing: "border-box", color: "#FFFFFF", fontSize: 36, lineHeight: "48px", textAlign: "center", overflow: "hidden", whiteSpace: "nowrap" }}>{label && s >= 14 ? `${Math.round(Math.min(60, s))} վրկ` : ""}</div>
      {s > 60 ? <div style={{ width: `${((s - 60) / 90) * 100}%`, background: "#F2A39B", borderRadius: "0 14px 14px 0", border: "4px solid #2E2933", borderLeft: 0, boxSizing: "border-box", fontSize: 36, lineHeight: "48px", textAlign: "center", overflow: "hidden", whiteSpace: "nowrap" }}>{label && s > 72 ? `+${Math.round(s - 60)}` : ""}</div> : null}</div>
    <div style={{ position: "absolute", left: -34, top: 52, width: 20, height: 50, borderRadius: 8, background: c }} />
  </div>
);
const Lab: Shot = ({ t, T }) => {
  const lon = t >= T.lon.start - 0.05 && t < T.cou.start, sho = t >= T.sho.start - 0.05 && !lon && t < T.cou.start, clo = t >= T.lim.start, s = sho ? 60 * clamp01((t - T.sho.start - 0.6) / Math.max(1, T.lon.start - T.sho.start - 1.2)) : lon ? (t < T.plus ? 60 * clamp01((t - T.lon.start - 0.5) / Math.max(0.8, T.plus - T.lon.start - 0.7)) : 60 + 30 * clamp01((t - T.plus) / Math.max(1, T.less - T.plus))) : 0;
  const p = sho || lon ? pain(s) : 0, on = Math.round(p), deg = 14 + clamp01((s - 60) / 30), L = sho ? 1 : 0, R = lon ? 1 : 0;
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.4, yaw: 0, pitch: 0.16 }, { at: 0.01, dur: 6, c: [0, 1.02, 0], h: 2.2, yaw: 0.05, pitch: 0.16 }, { at: T.sho.start, dur: 1.2, c: [-0.12, 1.0, 0], h: 2.25, yaw: -0.08, pitch: 0.18 }, { at: T.lon.start, dur: 1.2, c: [0.12, 1.0, 0], h: 2.25, yaw: 0.08, pitch: 0.18 }, { at: T.lim.start, c: [0, 1.12, 0], h: 2.6, yaw: 0, pitch: 0.12 }]);
  const hover = 1.02 + 0.015 * Math.sin(t * 2.3), arm = (x: number, inn: number): V3 => [x, lerp(hover, 0.79, inn) + 0.17, 0.29]; // in the boy's own measure; the water line is 0.87 in the room
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#D2E4F1" />
        <RBox at={[0, 0.34, 0.3]} size={[1.9, 0.68, 0.64]} r={0.04} mat={clay("#E8C79A", { rough: 0.8 })} /><Tub at={[0, 0.68, 0.2]} t={t} />
        <Toy at={[0, -0.17, -0.12]} look={HERO} pose={{ lean: 0.2, arms: [{ to: lon ? [-0.36, 1.05, 0.26] : arm(-0.07, sho ? L : 1), pole: [-1, -0.2, -0.3] }, { to: lon ? arm(0.07, R) : [0.36, 1.05, 0.26], pole: [1, -0.2, -0.3] }], face: { eyes: 1 - 0.35 * (p / 14), brow: p > 5 ? -0.5 : 0.6, worry: clamp01(p / 9), smile: p > 4 ? -0.6 : 0, look: [sho ? -0.4 : lon ? 0.4 : 0.3 * Math.sin(t * 1.6), -0.5], blush: 0.5 * clamp01(p / 9) } }} />
        {Array.from({ length: 15 }, (_, i) => <Ball key={i} at={[-0.42 + i * 0.06, 0.52, 0.635]} r={0.021} mat={i === 0 ? clay("#3FBF6B", { emissive: "#3FBF6B", glow: 0.6 }) : i <= on ? clay(RED, { emissive: "#FF3B4E", glow: 0.8 }) : clay("#7E6A5B", { rough: 0.6 })} shadow={false} />)}
        {sho || lon ? <Gauge at={[sho ? -0.78 : 0.78, 0.7, 0.2]} lo={10} hi={20} v={deg} h={0.42} step={1} s={0.8} color={SH} /> : null}
      </Studio>
      {!clo ? <>{sho || lon ? <Bar y={250} s={s} n={sho ? "կարճ փորձ" : "երկար փորձ"} c={sho ? SH : LO} on={1} /> : null}</> : null}
      {sho || lon ? <Tag p={[sho ? -0.78 : 0.78, 1.3, 0.2]} view={V} dx={sho ? 30 : -30} on={Math.min(1.05, pop(t, sho ? T.d14 : T.lon.start + 0.4))} bg="#D3E1F8" size={42}>{deg < 14.5 ? "14°" : "15°"}</Tag> : null}
      {t < T.sho.start ? <><Tag x={255} y={985} on={Math.min(1.05, pop(t, T.ask))} bg="#D3E1F8" size={46}>60 վայրկյան</Tag><Tag x={800} y={985} on={Math.min(1.05, pop(t, T.ask + 0.5)) * (1 + 0.12 * ramp(t, T.most, 0.3))} bg="#FBDDB8" size={46}>90 վայրկյան</Tag></> : null}
    </>
  );
};

// ---------------------------------------------------------------- 32 students choose
const Vote: Shot = ({ t, T }) => {
  const k = smooth((t - T.n22 + 0.5) / 1.1), V = shotAt(t, [{ at: 0, c: [0, 0.62, 0], h: 2.7, yaw: 0.05, pitch: 0.42 }, { at: T.cou.start, dur: 9, c: [0, 0.62, 0], h: 2.5, yaw: -0.04, pitch: 0.42 }]);
  const people = Array.from({ length: 32 }, (_, i) => { const long = i % 16 < 11, j = long ? Math.floor(i / 16) * 11 + (i % 16) : Math.floor(i / 16) * 5 + (i % 16) - 11; const a: V3 = [((i % 8) - 3.5) * 0.2, 0, (Math.floor(i / 8) - 1.5) * 0.24], b: V3 = long ? [0.26 + (j % 5) * 0.17, 0, (Math.floor(j / 5) - 2) * 0.24] : [-0.9 + (j % 4) * 0.17, 0, (Math.floor(j / 4) - 1) * 0.24]; return { x: lerp(a[0], b[0], k), z: lerp(a[2], b[2], k) + 0.25, s: 0.24, id: i, long }; });
  return (
    <>
      <Studio view={V} at={[0, 0.4, 0]} area={3} floor={false} bg="#F6ECDD" keyDir={[-2.8, 6, 4]} light={2.3}><RBox at={[0, -0.06, 0.5]} size={[9, 0.1, 9]} r={0.02} mat={clay("#EADBC4", { rough: 0.95 })} />{k > 0.05 ? <><RBox at={[-0.64, 0, 0.25]} size={[0.86 * k, 0.02, 1.4]} r={0.01} mat={clay("#C9DAF3", { rough: 0.9 })} /><RBox at={[0.62, 0, 0.25]} size={[1.02 * k, 0.02, 1.4]} r={0.01} mat={clay("#F7C99A", { rough: 0.9 })} /></> : null}
        {t > T.cou.start + 0.6 ? <group scale={[1, smooth((t - T.cou.start - 0.6) / 0.4), 1]} position={[0, 0.01, 0]}><Folk people={people} shirt={(i) => (k > 0.6 ? (people[i].long ? LO : SH) : "#9AA3B2")} hop={(i) => 0.03 * Math.abs(Math.sin(t * 7 + i)) * (k > 0.05 && k < 0.95 ? 1 : 0)} /></group> : null}</Studio>
      <Bar y={215} s={60} n="կարճ" c={SH} on={1} /><Bar y={335} s={t > T.all - 1 ? 90 : 60 + 30 * ramp(t, T.cou.start, 0.6)} n="երկար" c={LO} on={1} />
      <Tag p={[-0.64, 0, 0.98]} view={V} dy={36} on={Math.min(1.06, pop(t, T.n22 + 0.4))} bg="#D3E1F8" size={54}>10</Tag><Tag p={[0.62, 0, 0.98]} view={V} dy={36} on={Math.min(1.08, pop(t, T.n22))} bg="#FBDDB8" size={62}>22</Tag>
    </>
  );
};

// ---------------------------------------------------------------- memory as a strip of film. `joy`: small pleasures, no frame stands out
const Strip: Shot = ({ t, T }) => {
  const joy = t >= T.lim.start - 0.1, V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.2, yaw: 0.16, pitch: 0.06 }, { at: T.mem.start, dur: 9, c: [0, 1.0, 0], h: 2.05, yaw: -0.06, pitch: 0.06 }, { at: T.lim.start, dur: 6, c: [0, 0.98, 0], h: 2.15, yaw: 0.08, pitch: 0.06 }]);
  const dim = 0; // no frame is forgotten: two of them weigh more
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3} bg={joy ? "#F9E7EC" : "#ECE6F3"} keyDir={[-2.8, 5, 5]} light={2.2}><Wall c={joy ? "#F3D5DE" : "#DFD6EA"} />
        <group position={[0, 1.05, 0]}><RBox at={[0, 0, -0.03]} size={[2.3, 0.62, 0.03]} r={0.01} mat={clay("#3B3642", { rough: 0.6 })} />{Array.from({ length: 22 }, (_, i) => [-0.27, 0.27].map((y) => <RBox key={`${i}${y}`} at={[-1.09 + i * 0.104, y, -0.012]} size={[0.05, 0.035, 0.008]} r={0.003} mat={clay("#F4F1EC")} shadow={false} />))}
          {Array.from({ length: 9 }, (_, i) => { const s = (i + 1) * 10, p = joy ? 0 : pain(s), pk = i === 5, ls = i === 8, lit = joy ? 1 : pk ? 1 + 0.35 * ramp(t, T.peak, 0.3) : ls ? 1 + 0.35 * ramp(t, T.fin, 0.3) : 1 - 0.8 * dim, up = !joy && ((pk && t > T.peak) || (ls && t > T.fin)); return <group key={i} position={[-0.98 + i * 0.245, 0, up ? 0.07 : 0]} scale={up ? 1.22 : 1}><RBox at={[0, 0, 0]} size={[0.215, 0.42, 0.012]} r={0.01} mat={clay(lit < 0.6 ? "#6E6878" : "#FFF6E6", { rough: 0.8 })} /><MiniHead at={[0, 0.07, 0.05]} r={0.075} mood={joy ? "happy" : p > 5 ? "ouch" : "ok"} glow={joy ? 0 : (p / 14) * clamp01(lit)} color={lit < 0.6 ? "#8F8896" : undefined} hair={lit < 0.6 ? "#5A5463" : undefined} />{joy ? <Ball at={[0, -0.12, 0.03]} r={0.035} mat={gloss(["#E4738F", "#F2C230", "#7FB069"][i % 3])} /> : <RBox at={[0, -0.19 + (p / 14) * 0.08, 0.02]} size={[0.13, (p / 14) * 0.16, 0.02]} r={0.006} mat={clay(lit < 0.6 ? "#8F8896" : RED)} />}</group>; })}</group>
        {joy ? <group position={[0, 0, 0.35]}><RBox at={[0, 0.3, 0]} size={[0.9, 0.04, 0.4]} r={0.02} mat={gloss("#FFFFFF")} />{Array.from({ length: 9 }, (_, i) => <Ball key={i} at={[-0.32 + (i % 5) * 0.16, 0.37 + 0.06 * Math.floor(i / 5), i < 5 ? 0.06 : -0.03]} r={0.055} mat={gloss(["#E4738F", "#F2C230", "#7FB069", "#8A6FC2"][i % 4])} />)}</group> : null}
      </Studio>
      <Tag p={[0.245, 1.4, 0.1]} view={V} dy={-40} on={joy ? 0 : Math.min(1.06, pop(t, T.peak))} bg="#F6CFCB" size={42}>ամենավատը</Tag><Tag p={[0.98, 0.72, 0.1]} view={V} dy={44} dx={-50} on={joy ? 0 : Math.min(1.06, pop(t, T.fin))} bg="#F6CFCB" size={42}>վերջը</Tag>
      <Tag x={540} y={270} on={joy ? Math.min(1.06, pop(t, T.joy)) : 0} bg="#FFFFFF" size={46}>այստեղ չգտան</Tag>
    </>
  );
};
const Hospital: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.6, yaw: 0.1, pitch: 0.06 }, { at: T.pat.start, dur: 11, c: [0, 1.0, 0], h: 2.45, yaw: -0.05, pitch: 0.06 }]), g = clamp01((t - T.pat.start - 0.4) / 2), tail = clamp01((t - T.half - 0.4) / 1.6), m = smooth((t - T.ten + 0.6) / 0.7);
  const cv = (x0: number, w: number, ex: boolean) => keep(`mpcv${x0}${ex}`, () => { const o: V3[] = []; for (let i = 0; i <= 26; i++) { const u = i / 26; o.push([x0 + w * u, 1.35 + 0.34 * (0.35 + 0.65 * u) * (0.75 + 0.25 * Math.sin(u * 19)), 0]); } if (ex) for (let i = 1; i <= 8; i++) o.push([x0 + w + 0.028 * i, 1.35 + (i < 3 ? 0.2 - 0.05 * i : 0.075), 0]); return o; });
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3} bg="#DCEAF2" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#C9DDE9" />
        {([[-0.52, false], [0.52, true]] as [number, boolean][]).map(([x, ex]) => <group key={x}><RBox at={[x, 1.52, -0.06]} size={[0.96, 0.56, 0.05]} r={0.03} mat={clay("#FFFFFF", { rough: 0.8 })} /><Seg a={[x - 0.42, 1.31, -0.02]} b={[x + 0.42, 1.31, -0.02]} r={0.006} mat={clay("#6B6474")} /><Tube name={`mpc${x}`} pts={cv(x - 0.4, 0.56, ex)} r={0.013} to={ex ? 0.72 * g + 0.28 * tail : g} mat={gloss(ex ? LO : SH)} /></group>)}
        {([[-0.52, 4.9, SH], [0.52, 4.4, LO]] as [number, number, string][]).map(([x, v, c]) => <group key={x}><RBox at={[x, 0.55, 0]} size={[0.3, 1.1, 0.02]} r={0.02} mat={clay("#FFFFFF", { opacity: 0.4 })} shadow={false} /><RBox at={[x, (v * 0.11 * m) / 2 + 0.002, 0.03]} size={[0.3, v * 0.11 * m + 0.004, 0.2]} r={0.02} mat={clay(c, { rough: 0.55 })} /></group>)}
      </Studio>
      <Tag p={[0.52, 1.82, 0]} view={V} dy={-20} on={Math.min(1.05, pop(t, T.half + 0.6))} bg="#FBDDB8" size={40}>մեղմ վերջ</Tag><Tag p={[-0.52, 1.82, 0]} view={V} dy={-20} on={Math.min(1.05, pop(t, T.half))} bg="#D3E1F8" size={40}>սովորական</Tag>
      <Tag p={[-0.52, 0.27, 0.2]} view={V} on={m > 0.7 ? 1 : 0} size={46}>4,9</Tag><Tag p={[0.52, 0.24, 0.2]} view={V} on={m > 0.7 ? 1 : 0} size={46}>4,4</Tag><Tag p={[0, 1.16, 0.3]} view={V} on={ramp(t, T.ten - 0.4, 0.3)} size={34}>ինչքան տհաճ հիշեցին, 10-ից</Tag>
    </>
  );
};
// a pair of scales: the ninety seconds on one side, the last moment on the other
const Close: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.5, yaw: 0.12, pitch: 0.06 }, { at: T.clo.start, dur: 6, c: [0, 1.05, 0], h: 2.35, yaw: -0.04, pitch: 0.06 }]), k = smooth((t - T.well + 0.2) / 0.7), a = 0.3 * k + 0.015 * Math.sin(t * 2.2), L: V3 = [-0.72 * Math.cos(a), 1.72 + 0.72 * Math.sin(a), 0], R: V3 = [0.72 * Math.cos(a), 1.72 - 0.72 * Math.sin(a), 0];
  const pan = (p: V3) => <group position={p}>{[-0.2, 0.2].map((x) => <Seg key={x} a={[0, 0, 0]} b={[x, -0.5, 0]} r={0.006} mat={metal("#C98A4A")} />)}<mesh position={[0, -0.52, 0]} material={metal("#E2B12A")} castShadow><cylinderGeometry args={[0.27, 0.2, 0.05, 40]} /></mesh></group>;
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3} bg="#F3E7D6" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#E8D6BD" /><Seg a={[0, 0.08, 0]} b={[0, 1.76, 0]} r={0.035} mat={metal("#E2B12A")} /><RBox at={[0, 0.05, 0]} size={[0.6, 0.1, 0.4]} r={0.03} mat={clay("#8E5F36")} /><Ball at={[0, 1.78, 0]} r={0.06} mat={metal("#E2B12A")} /><Seg a={L} b={R} r={0.022} mat={metal("#E2B12A")} />{pan(L)}{pan(R)}
        {Array.from({ length: 9 }, (_, i) => <Ball key={i} at={[L[0] - 0.14 + (i % 3) * 0.14, L[1] - 0.44 + Math.floor(i / 3) * 0.09, 0.04 * ((i % 2) - 0.5)]} r={0.05} mat={clay("#F2A39B", { rough: 0.6 })} />)}{k > 0.03 ? <Ball at={[R[0], R[1] - 0.33 + 0.9 * (1 - k), 0]} r={0.16} mat={gloss(RED)} /> : null}</Studio>
      <Tag p={[L[0], L[1] - 0.5, 0]} view={V} dy={62} on={1} bg="#F6CFCB" size={40}>90 վայրկյան</Tag><Tag p={[R[0], R[1] - 0.5, 0]} view={V} dy={62} on={Math.min(1.06, pop(t, T.well + 0.3))} bg="#FFD43B" size={44}>վերջը</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Lab], [T.cou.start - 0.05, Vote], [T.mem.start - 0.05, Strip], [T.pat.start - 0.05, Hospital], [T.lim.start - 0.05, Strip], [T.clo.start - 0.05, Close]], "Ո՞րն ես կրկնում,|կա՞րճը, թե՞ երկարը", "Ցավը վայրկյանով|չենք չափում", { size: 72 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.ask + 0.8, name: "pop" }, { t: T.ask + 1.4, name: "pop" }, { t: T.sho.start + 0.5, name: "swish" }, { t: T.d14, name: "pluck1" }, { t: T.lon.start + 0.4, name: "swish" }, { t: T.plus, name: "whoosh" }, { t: T.n32, name: "pop" }, { t: T.n22, name: "ding" }, { t: T.rec, name: "swish" }, { t: T.peak, name: "thud" }, { t: T.fin, name: "thud" }, { t: T.ten, name: "ding" }, { t: T.joy, name: "pop" }, { t: T.well, name: "chime" }];
};
export const MORE_PAIN: StudioDef = { id: "MorePain3D", short: "more_pain", page: ["#E3EFF8", "#F6E9D9"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
