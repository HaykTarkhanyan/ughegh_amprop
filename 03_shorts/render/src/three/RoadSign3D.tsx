// road_sign: the light goes back to where it came from (03_shorts/road_sign: script, FACTS.md). 3D studio (DECISIONS #77).
// The rays are computed: in the ball a ray enters above the middle, bends to the mirror layer at the back and leaves as far below the middle, parallel; in the corner it touches each of the three walls once and leaves opposite to its first direction.
// The columns are to scale (1, 157, 565: white, classes 1 and 2 of EN 12899-1 at 0.33 degrees, divided by a perfect white surface). The sign has no light of its own: without the headlights it is dark red.
// Colours: yellow = light, blue = the ball, red = the sign.
import React from "react";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/road_sign.json";
import type { V3 } from "./kit3";
import { clamp01, mix3 } from "./kit3";
import { Ball, INKY, Puff, RBox, Seg, Studio, Tag, Toy, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Globe } from "./parts/globe";
import { Words } from "./parts/paint";
import { Car } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  self: S.at("hook", "վառվում"), lamp: S.at("hook", "լամպ"), where: S.at("hook", "Որտեղի՞ց"),
  wal: S.beat("wall"), fan: S.at("wall", "ցրում"), back: S.at("wall", "հետ"),
  bal: S.beat("ball"), balls: S.at("ball", "գնդիկներն"), bend: S.at("ball", "թեքում"), out: S.at("ball", "դուրս"),
  cor: S.beat("corner"), three: S.at("corner", "երեք"), ret: S.at("corner", "վերադառնում"),
  dri: S.beat("driver"), narrow: S.at("driver", "նեղ"), eyes: S.at("driver", "աչքերը"), side: S.at("driver", "կանգնածը"),
  tim: S.beat("times"), n150: S.at("times", "150-ից"), n550: S.at("times", "550"),
  moo: S.beat("moon"), n100: S.at("moon", "100"), laser: S.at("moon", "լազեր"),
  clo: S.beat("closing"), hold: S.at("closing", "պահիր"), away: S.at("closing", "տար"),
  hookEnd: S.beat("wall").start, last: S.beat("closing").start + 0.2, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, RAY = "#FFC93C", NIGHT = "#171B2E";

// an eight-sided stop sign with its white border; `on` = how strongly it sends the light back
const oct = (r: number): [number, number][] => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4; return [r * Math.cos(a), r * Math.sin(a)]; });
const Sign: React.FC<{ at: V3; s?: number; on: number; pole?: number; yaw?: number }> = ({ at, s = 1, on, pole = 1.5, yaw = 0 }) => { const g = Math.round(on * 10) / 10; return (
  <group position={at} scale={s} rotation={[0, yaw, 0]}>{pole > 0 ? <Seg a={[0, 0, -0.05]} b={[0, -pole, -0.05]} r={0.035} mat={metal("#7E8793")} /> : null}<Puff name="rsa" pts={oct(0.5)} at={[0, 0, -0.03]} depth={0.02} bevel={0.006} smooth={false} mat={clay(g > 0.4 ? "#FFFFFF" : "#8A8790", { emissive: "#FFFFFF", glow: 0.9 * g, rough: 0.6 })} /><Puff name="rsb" pts={oct(0.45)} at={[0, 0, 0.0]} depth={0.012} bevel={0.004} smooth={false} mat={clay(g > 0.4 ? "#E0252F" : "#5A2126", { emissive: "#FF2A36", glow: 0.75 * g, rough: 0.6 })} /><group position={[0, 0, 0.035]}><Words at={[0, 0, 0]} h={0.3} color={g > 0.4 ? "#FFFFFF" : "#8A8790"}>STOP</Words></group></group>
); };
const Ray: React.FC<{ pts: V3[]; k: number; r?: number; tip?: boolean }> = ({ pts, k, r = 0.013, tip = true }) => {
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2])), tot = L.reduce((a, b) => a + b, 0); let left = tot * clamp01(k); const m = clay(RAY, { emissive: RAY, glow: 0.9, rough: 0.4 }), out: React.ReactNode[] = []; let end: V3 = pts[0];
  for (let i = 0; i < L.length && left > 1e-4; i++) { const q = Math.min(1, left / L[i]), e = mix3(pts[i], pts[i + 1], q); out.push(<Seg key={i} a={pts[i]} b={e} r={r} mat={m} shadow={false} />); end = e; left -= L[i]; }
  return <>{out}{tip && k > 0.01 && k < 1 ? <Ball at={end} r={r * 2.2} mat={m} shadow={false} /> : null}</>;
};
const Beam: React.FC<{ a: V3; b: V3; r: number; o: number }> = ({ a, b, r, o }) => o < 0.03 ? null : <Seg a={a} b={b} r={0.03} r2={r} mat={clay("#FFE9A8", { opacity: Math.round(o * 20) / 20, emissive: "#FFE08A", glow: 0.5, rough: 1 })} shadow={false} />;

const Road: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0.1, 1.05, 0], h: 2.7, yaw: 0.12, pitch: 0.1 }, { at: 0.01, dur: 6, c: [0.15, 1.1, 0], h: 2.45, yaw: 0.02, pitch: 0.1 }]), on = 0.9 + 0.1 * Math.sin(t * 3);
  return (
    <>
      <Studio view={V} at={[0, 0.8, 0]} area={3.2} floor={false} bg={NIGHT} light={0.75} ambient={0.5} keyColor="#BFD0FF" keyDir={[-3, 5, 4]} fog={[6, 16]} fogColor={NIGHT}><RBox at={[0, -0.05, -3]} size={[16, 0.1, 16]} r={0.01} mat={clay("#26304A", { rough: 1 })} /><RBox at={[-0.35, 0.0, -3]} size={[1.9, 0.02, 16]} r={0.005} mat={clay("#2E3244", { rough: 0.9 })} />{Array.from({ length: 8 }, (_, i) => <RBox key={i} at={[-0.35, 0.015, 1.4 - i * 1.0]} size={[0.06, 0.01, 0.5]} r={0.003} mat={clay("#D9DCE6", { emissive: "#FFFFFF", glow: i < 5 ? 0.3 : 0.05 })} shadow={false} />)}
        {Array.from({ length: 11 }, (_, i) => <Ball key={i} at={[-2.6 + i * 0.55 + (i > 4 ? 0.6 : 0), 0.35, -3.6 - (i % 3) * 0.5]} r={[0.36, 0.7, 0.36]} mat={clay("#1E2740", { rough: 1 })} />)}
        <Car at={[-0.72, 0, 1.0]} yaw={Math.PI / 2} color="#3E7BD6" scale={0.5} /><Beam a={[-0.94, 0.33, 0.25]} b={[0.75, 1.15, -1.5]} r={0.55} o={0.16} /><Beam a={[-0.5, 0.33, 0.25]} b={[0.85, 1.15, -1.5]} r={0.55} o={0.16} /><Sign at={[0.88, 1.42, -1.4]} s={0.95} on={on} /></Studio>
      <Tag p={[0.88, 1.95, -1.4]} view={V} dy={-20} on={Math.min(1.06, pop(t, T.where))} bg="#FFD43B" size={64}>?</Tag>
    </>
  );
};
// ---------------------------------------------------------------- white paint and the sign, the same ray
const Boards: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.35, yaw: 0.1, pitch: 0.06 }, { at: T.wal.start, dur: 9, c: [0, 1.05, 0], h: 2.2, yaw: -0.04, pitch: 0.06 }]), a = clamp01((t - T.wal.start - 0.4) / Math.max(0.6, T.fan - T.wal.start - 0.4)), f = clamp01((t - T.fan) / 0.8), b = clamp01((t - T.back + 0.9) / 0.8), c = clamp01((t - T.back) / 0.9), H1: V3 = [0.72, 1.55, 0], H2: V3 = [0.72, 0.58, 0], lamp = (y: number) => <group position={[-0.98, y, 0]}><Ball at={[0, 0, 0]} r={[0.07, 0.1, 0.1]} mat={gloss("#FFF4C9", { emissive: "#FFE08A", glow: 0.8 })} /><RBox at={[-0.1, 0, 0]} size={[0.16, 0.24, 0.24]} r={0.05} mat={clay("#3E7BD6")} /></group>;
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.6} floor={false} bg="#2A3150" light={1.5} ambient={0.8} keyDir={[-2.8, 5, 5]}><RBox at={[0, 1, -1]} size={[12, 8, 0.1]} r={0.01} mat={clay("#343C60", { rough: 1 })} />{lamp(1.55)}{lamp(0.58)}<RBox at={[0.78, 1.55, 0]} size={[0.08, 0.78, 0.7]} r={0.02} mat={clay("#F4F1EC", { rough: 0.95 })} /><RBox at={[0.78, 0.58, 0]} size={[0.08, 0.78, 0.7]} r={0.02} mat={clay("#E0252F", { rough: 0.4, coat: 0.5, emissive: "#FF2A36", glow: 0.4 * c })} />
        <Ray pts={[[-0.9, 1.55, 0], H1]} k={a} />{Array.from({ length: 11 }, (_, i) => { const g = Math.PI / 2 + ((i + 0.5) / 11) * Math.PI; return <Ray key={i} pts={[H1, [H1[0] + 0.62 * Math.cos(g), H1[1] + 0.62 * Math.sin(g) * 0.75, (i % 3 - 1) * 0.12]]} k={f} r={0.007} />; })}
        <Ray pts={[[-0.9, 0.61, 0], [H2[0], 0.61, 0]]} k={b} />{[-1, 0, 1].map((i) => <Ray key={i} pts={[[H2[0], 0.57, 0], [-0.88, 0.55 + i * 0.045, 0]]} k={c} r={0.011} />)}</Studio>
      <Tag p={[0.72, 1.98, 0]} view={V} dy={-30} dx={-20} on={ramp(t, T.wal.start + 0.3, 0.3)} size={40}>սպիտակ ներկ</Tag><Tag p={[0.72, 0.16, 0]} view={V} dy={26} dx={-20} on={ramp(t, T.back - 1.0, 0.3)} bg="#F6CFCB" size={40}>նշան</Tag>
    </>
  );
};
// ---------------------------------------------------------------- the ball. A ray at height y meets the front at -sqrt(R² - y²), goes to the back point, leaves at -y
const BR = 0.56, BC: V3 = [0.2, 1.05, 0], Through = (y: number, z = 0): V3[] => { const x = Math.sqrt(BR * BR - y * y - z * z); return [[-1.15, BC[1] + y, z], [BC[0] - x, BC[1] + y, z], [BC[0] + BR, BC[1], 0], [BC[0] - x, BC[1] - y, -z], [-1.15, BC[1] - y, -z]]; };
const Bead: Shot = ({ t, T }) => {
  const many = t < T.bend - 0.5, V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 1.9, yaw: 0.35, pitch: 0.12 }, { at: T.bal.start, dur: 5, c: [0, 1.05, 0], h: 1.75, yaw: 0.2, pitch: 0.1 }]), W = shotAt(t, [{ at: 0, c: [-0.08, 1.05, 0], h: 1.75, yaw: 0.1, pitch: 0.05 }, { at: T.bend - 0.5, dur: 5, c: [-0.08, 1.05, 0], h: 1.6, yaw: -0.05, pitch: 0.05 }]), k = clamp01((t - T.bend + 0.4) / Math.max(1.4, T.out - T.bend + 0.9));
  return (
    <>
      <Studio view={many ? V : W} at={[0, 1, 0]} area={2.4} floor={false} bg="#2A3150" light={1.7} ambient={0.85} keyDir={[-2.4, 4, 5]}><RBox at={[0, 1, -1.2]} size={[12, 8, 0.1]} r={0.01} mat={clay("#343C60", { rough: 1 })} />
        {many ? <><RBox at={[0, 1.05, -0.16]} size={[2.3, 1.5, 0.06]} r={0.02} mat={clay("#E0252F", { rough: 0.5 })} />{Array.from({ length: 11 * 8 }, (_, i) => { const r = Math.floor(i / 11), q = smooth((t - T.bal.start - 0.3 - (i % 11) * 0.05) / 0.4); return q < 0.03 ? null : <Ball key={i} at={[-1.02 + (i % 11) * 0.2 + (r % 2) * 0.1 - 0.05, 0.43 + r * 0.178, -0.05]} r={0.088 * q} mat={gloss("#BFE3F4", { opacity: 0.62, rough: 0.03, env: 1.9 })} shadow={false} />; })}</>
          : <><Ball at={BC} r={BR} mat={clay("#A9DDF5", { opacity: 0.32, rough: 0.02, coat: 1, env: 1.8 })} shadow={false} /><mesh position={BC} rotation={[0, 0, -1.05]} material={metal("#E9ECF1", { rough: 0.1 })}><torusGeometry args={[BR + 0.02, 0.022, 12, 60, 2.1]} /></mesh><Ray pts={Through(0.3)} k={k} r={0.016} /><Ray pts={Through(0.17)} k={k} r={0.012} /></>}</Studio>
      <Tag x={540} y={250} on={many ? Math.min(1.05, pop(t, T.balls)) : 0} bg="#D3E9F6" size={48}>ապակե գնդիկներ</Tag>{many ? null : <><Tag p={[BC[0] + BR, BC[1], 0]} view={W} dy={-150} dx={-110} on={ramp(t, T.bend, 0.3)} bg="#E9ECF1" size={40}>հայելի</Tag><Tag p={[-0.95, BC[1] - 0.3, 0]} view={W} dy={56} dx={170} on={Math.min(1.05, pop(t, T.out))} bg="#FFD43B" size={42}>նույն կողմը</Tag></>}
    </>
  );
};
// ---------------------------------------------------------------- the corner: three walls x = 0, y = 0, z = 0; the ray starts along (-0.6, -0.5, -0.35)
const Cpts: V3[] = [[0.84, 1.25, 0.84], [0, 0.55, 0.35], [0.6, 0.05, 0], [0.66, 0, 0.035], [1.5, 0.7, 0.525]];
const Corner: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0.42, 0.42, 0.3], h: 2.2, yaw: 0.85, pitch: 0.5 }, { at: T.cor.start, dur: 8, c: [0.42, 0.42, 0.3], h: 2.0, yaw: 0.62, pitch: 0.46 }]), k = clamp01((t - T.three + 1.6) / Math.max(1.8, T.ret - T.three + 2.2)), wall = (c: string) => clay(c, { opacity: 0.55, rough: 0.05, coat: 1, env: 1.4 }), hit = (i: number) => { const n = [0.3, 0.62, 0.68][i]; return k > n ? 1 : 0; };
  return (
    <>
      <Studio view={V} at={[0.4, 0.4, 0.3]} area={2.4} floor={false} bg="#2A3150" light={1.7} ambient={0.85} keyDir={[3.4, 5, 3.4]}><RBox at={[-0.012, 0.5, 0.5]} size={[0.024, 1.0, 1.0]} r={0.004} mat={wall("#F2A95E")} /><RBox at={[0.5, 0.5, -0.012]} size={[1.0, 1.0, 0.024]} r={0.004} mat={wall("#7FC4EA")} /><RBox at={[0.5, -0.012, 0.5]} size={[1.0, 0.024, 1.0]} r={0.004} mat={wall("#8FD6A6")} /><Ray pts={Cpts} k={k} r={0.015} />{[1, 2, 3].map((i) => hit(i - 1) ? <Ball key={i} at={Cpts[i]} r={0.034} mat={gloss("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} /> : null)}</Studio>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.three))} bg="#FFFFFF" size={50}>3 պատ</Tag><Tag x={540} y={350} on={Math.min(1.05, pop(t, T.ret))} bg="#FFD43B" size={44}>հետ՝ նույն կողմը</Tag>
    </>
  );
};
// ---------------------------------------------------------------- from above: who stands in the narrow bundle
const Above: Shot = ({ t, T }) => {
  const top = t > T.side - 0.9, V = top ? shotAt(t, [{ at: 0, c: [0, 0, 0], h: 2.95, yaw: 0, pitch: 1.12 }, { at: T.side - 0.9, dur: 4, c: [0, 0, 0], h: 2.8, yaw: 0, pitch: 1.1 }]) : shotAt(t, [{ at: 0, c: [0, 0.55, 0.1], h: 2.4, yaw: -1.35, pitch: 0.1 }, { at: T.dri.start, dur: 7, c: [0, 0.55, 0.1], h: 2.2, yaw: -1.25, pitch: 0.1 }]), n = smooth((t - T.narrow + 0.3) / 0.7), e = ramp(t, T.eyes, 0.3), s = ramp(t, T.side, 0.3);
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={3.2} floor={false} bg={NIGHT} light={1.5} ambient={0.75} keyDir={[-2.4, 6, 2.4]}><RBox at={[0, -0.06, 0]} size={[12, 0.1, 12]} r={0.01} mat={clay("#2B3654", { rough: 1 })} /><RBox at={[-0.15, 0, 0]} size={[1.3, 0.02, 12]} r={0.005} mat={clay("#363B50", { rough: 0.9 })} /><group position={[0.35, 0, -1.25]}><RBox at={[0, top ? 0.35 : 0.62, 0]} size={[0.6, 0.6, 0.06]} r={0.02} rot={[top ? -0.5 : 0, 0, 0]} mat={clay("#E0252F", { emissive: "#FF2A36", glow: 0.7 })} />{top ? null : <Seg a={[0, 0, -0.04]} b={[0, 0.4, -0.04]} r={0.02} mat={metal("#9AA3B2")} />}</group>
        {n > 0.03 && !top ? <Seg a={[0.35, 0.6, -1.2]} b={[-0.16, 0.5, 0.75]} r={0.03} r2={0.36} mat={clay("#FFE08A", { opacity: Math.round(n * 7) / 20, emissive: "#FFD45A", glow: 0.6 })} shadow={false} /> : null}{n > 0.03 && top ? <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}><Puff name="rscone" pts={[[0.32, 1.2], [0.38, 1.2], [0.3, -1.0], [-0.5, -1.0]]} depth={0.01} bevel={0.002} smooth={false} mat={clay("#FFE08A", { opacity: Math.round(n * 9) / 20, emissive: "#FFD45A", glow: 0.6 })} shadow={false} /></group> : null}
        <Car at={[-0.12, 0, 0.95]} yaw={Math.PI / 2} color="#3E7BD6" scale={0.4} />{e > 0.03 ? <group position={[-0.26, 0.66, 0.85]} scale={e}><Ball at={[0, 0, 0]} r={0.1} mat={clay("#F7CBA6")} /><Ball at={[0, 0.05, 0.02]} r={0.1} mat={clay("#4A3428")} />{[-0.04, 0.04].map((x) => <Ball key={x} at={[x, 0.04, -0.09]} r={0.024} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} />)}</group> : null}
        {top ? <group position={[1.02, 0, -0.75]}><Toy at={[0, 0, 0]} yaw={-2.2} scale={0.42} look={{ top: "#7FB069", hair: "#6B3A2E" }} pose={{ face: { eyes: 1 } }} /></group> : null}</Studio>
      <Tag p={[-0.26, 0.6, 0.85]} view={V} dx={top ? -190 : 0} dy={top ? 0 : -110} on={e} bg="#D9F2E0" size={42}>տեսնում է</Tag><Tag p={[1.02, 0.3, -0.75]} view={V} dy={120} dx={-120} on={s} bg="#D9D5DE" size={38}>սովորական տախտակ</Tag><Tag x={540} y={250} on={ramp(t, T.narrow, 0.3)} bg="#FFE9A8" size={44}>նեղ փունջ</Tag>
    </>
  );
};
const Cols: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.74, 0], h: 2.6, yaw: 0.12, pitch: 0.06 }, { at: T.tim.start, dur: 8, c: [0, 0.72, 0], h: 2.4, yaw: -0.05, pitch: 0.06 }]), D: [number, number, string, string, number][] = [[-0.75, 1, "1", "սպիտակ ներկ", T.tim.start + 0.3], [0, 157, "≈ 150", "դաս 1", T.n150], [0.75, 565, "≈ 550", "դաս 2", T.n550]];
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} floor={false} bg="#2A3150" light={1.6} ambient={0.85} keyDir={[-2.8, 5, 5]}><RBox at={[0, 1, -1.2]} size={[12, 8, 0.1]} r={0.01} mat={clay("#343C60", { rough: 1 })} /><RBox at={[0, -0.05, 0]} size={[12, 0.1, 5]} r={0.01} mat={clay("#3D466E", { rough: 1 })} />{D.map(([x, v, , , at]) => { const h = Math.max(0.004, (v / 565) * 1.62 * smooth((t - at + 0.3) / 0.6)); return <RBox key={x} at={[x, h / 2, 0]} size={[0.42, h, 0.36]} r={Math.min(0.03, h / 3)} mat={clay(RAY, { emissive: RAY, glow: 0.55, rough: 0.5 })} />; })}</Studio>
      {D.map(([x, v, n, s, at]) => <React.Fragment key={x}><Tag p={[x, (v / 565) * 1.62, 0]} view={V} dy={-42} on={Math.min(1.05, pop(t, at))} size={44}>{n}</Tag><Tag p={[x, 0, 0.2]} view={V} dy={38} on={Math.min(1.02, pop(t, at - 0.2))} size={30}>{s}</Tag></React.Fragment>)}
    </>
  );
};
const Moon: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.7, yaw: 0.25, pitch: 0.12 }, { at: T.moo.start, dur: 9, c: [0, 0.95, 0], h: 2.4, yaw: 0.0, pitch: 0.1 }]), n = Math.floor(100 * clamp01((t - T.n100 + 0.7) / 1.0)), fl = Math.max(0, Math.sin((t - T.laser) * 3)) * ramp(t, T.laser, 0.2);
  return (
    <>
      <Studio view={V} at={[0, 0.7, 0]} area={3} floor={false} bg="#0B0C14" light={2.3} ambient={0.5} keyDir={[-4, 3, 4]}><RBox at={[0, -0.1, -2]} size={[14, 0.2, 10]} r={0.02} mat={clay("#8E8C92", { rough: 1 })} />{Array.from({ length: 9 }, (_, i) => <Ball key={i} at={[rnd(`mx${i}`, -2.2, 2.2), -0.08, rnd(`mz${i}`, -3.5, 0.6)]} r={[rnd(`mr${i}`, 0.15, 0.5), 0.13, rnd(`ms${i}`, 0.15, 0.4)]} mat={clay("#9A989E", { rough: 1 })} />)}{Array.from({ length: 40 }, (_, i) => <Ball key={`s${i}`} at={[rnd(`sx${i}`, -4, 4), rnd(`sy${i}`, 0.8, 4), -5]} r={0.013} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} shadow={false} />)}<Globe at={[0.75, 1.95, -2.6]} r={0.42} spin={0.6} />
        {[0, 1, 2, 3, 4].map((i) => <group key={i} position={[-0.95 + i * 0.16, 0.004, 0.95 - i * 0.12 + (i % 2) * 0.13]} rotation={[0, -0.5, 0]}><RBox at={[0, 0, 0]} size={[0.09, 0.012, 0.19]} r={0.004} mat={clay("#6B6970", { rough: 1 })} shadow={false} />{[-0.06, -0.02, 0.02, 0.06].map((z) => <RBox key={z} at={[0, 0.006, z]} size={[0.08, 0.008, 0.014]} r={0.002} mat={clay("#8E8C92")} shadow={false} />)}</group>)}
        <group position={[0, 0.72, 0.05]} rotation={[-0.62, 0.14, 0]}><RBox at={[0, 0, -0.05]} size={[1.24, 1.24, 0.1]} r={0.02} mat={metal("#C3C9D2")} />{Array.from({ length: 100 }, (_, i) => i < n ? <Ball key={i} at={[-0.52 + (i % 10) * 0.1155, 0.52 - Math.floor(i / 10) * 0.1155, 0.012]} r={[0.047, 0.047, 0.02]} mat={gloss("#BFE3F4", { rough: 0.03, env: 1.9, emissive: "#8FF0C8", glow: Math.round(fl * 6) / 10 })} shadow={false} /> : null)}</group><Seg a={[-0.35, 0, -0.35]} b={[-0.35, 0.85, -0.42]} r={0.025} mat={metal()} /><Seg a={[0.35, 0, -0.35]} b={[0.35, 0.85, -0.42]} r={0.025} mat={metal()} /></Studio>
      <Tag x={330} y={250} on={Math.min(1.05, pop(t, T.n100))} bg="#D3E9F6" size={50}>{n} անկյուն</Tag>
    </>
  );
};
const Try: Shot = ({ t, T }) => {
  const k = smooth((t - T.away + 0.2) / 0.9), on = 1 - 0.92 * k, V = shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 2.6, yaw: -0.1, pitch: 0.06 }, { at: T.clo.start, dur: 9, c: [0, 1.12, 0], h: 2.45, yaw: 0.04, pitch: 0.06 }]), ph: V3 = [lerp(-0.3, -0.98, k), lerp(1.45, 1.25, k), 0.3];
  return (
    <Studio view={V} at={[0, 0.9, 0]} area={3} floor={false} bg={NIGHT} light={1.1} ambient={0.62} keyColor="#CFE0FF" keyDir={[-2.8, 5, 5]}><RBox at={[0, -0.05, 0]} size={[14, 0.1, 9]} r={0.01} mat={clay("#2B3654", { rough: 1 })} /><RBox at={[0, 2, -3.4]} size={[16, 9, 0.1]} r={0.01} mat={clay("#1E2540", { rough: 1 })} />
      <Sign at={[0.82, 1.45, -1.5]} s={0.86} on={on} yaw={-0.3} /><Beam a={ph} b={[0.7, 1.45, -1.4]} r={0.45} o={0.15} /><Toy at={[-0.5, 0, 0.1]} yaw={0.55} look={HERO} pose={{ arms: [{ to: [lerp(0.02, -0.42, k), lerp(1.36, 1.18, k), lerp(0.3, 0.12, k)], pole: [-1, -0.5, 0] }, { swing: 0.05, bend: 0.2 }], face: { eyes: 1.1, brow: 0.6, smile: 0.5, look: [0.5, 0] } }} /><group position={ph} rotation={[0, 0.7, 0]}><RBox at={[0, 0, 0]} size={[0.11, 0.22, 0.025]} r={0.012} mat={gloss("#2E2933")} /><Ball at={[0, 0.06, -0.02]} r={0.024} mat={clay("#FFF4C9", { emissive: "#FFE08A", glow: 1.2 })} shadow={false} /></group></Studio>
  );
};

const Scene = film(times, (T) => [[-1, Road], [T.wal.start - 0.05, Boards], [T.bal.start - 0.05, Bead], [T.cor.start - 0.05, Corner], [T.dri.start - 0.05, Above], [T.tim.start - 0.05, Cols], [T.moo.start - 0.05, Moon], [T.clo.start - 0.05, Try]], "Նշանը լամպ չունի։|Որտեղի՞ց է լույսը", "Լույսը պահիր|աչքիդ կողքին", { size: 78, dip: "#1B2036", band: "#F4F1EC" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.self, name: "chime" }, { t: T.where, name: "pop" }, { t: T.fan, name: "swish" }, { t: T.back, name: "whoosh" }, { t: T.balls, name: "pop" }, { t: T.bend, name: "swish" }, { t: T.out, name: "ding" }, { t: T.three, name: "pluck1" }, { t: T.ret, name: "ding" }, { t: T.narrow, name: "swish" }, { t: T.eyes, name: "pop" }, { t: T.side, name: "thud" }, { t: T.n150, name: "pluck1" }, { t: T.n550, name: "pluck3" }, { t: T.n100, name: "pop" }, { t: T.laser, name: "chime" }, { t: T.hold, name: "pop" }, { t: T.away, name: "swish" }];
};
export const ROAD_SIGN: StudioDef = { id: "RoadSign3D", short: "road_sign", page: ["#171B2E", "#26304A"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
