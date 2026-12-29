// celsius_flip: only the numbers were reversed (03_shorts/celsius_flip: script, FACTS.md). 3D studio (DECISIONS #77).
// The thermometer of 1742, to scale: 0 near the top (water boils), 100 (water freezes) two thirds of the way down, 150 above the long pointed bulb; silver mercury that rises with warmth, always. In the flip the glass and the mercury stay still, only
// the numbers change places. The three pots stand at true relative heights (0, 1000, 4090 m).
// Colours: red = boiling, blue = freezing.
import React from "react";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/celsius_flip.json";
import type { V3 } from "./kit3";

import { Ball, INKY, Lathe, RBox, Seg, Studio, Tag, Toy, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Words } from "./parts/paint";
import { CoatSkirt } from "./parts/things";
import { Flakes } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  boil: S.at("hook", "եռում"), freeze: S.at("hook", "սառչում"), right: S.at("hook", "Սխալ"),
  sca: S.beat("scale"), down: S.at("scale", "վերևից"), cold: S.at("scale", "ցուրտ"),
  why: S.beat("why"), del: S.at("why", "ջերմաչափին"),
  tes: S.beat("test"), tea: S.at("test", "թեյնիկի"), baro: S.at("test", "ճնշմանը"),
  pre: S.beat("pressure"), yer: S.at("pressure", "Երևանում"), ara: S.at("pressure", "Արագածի"),
  fli: S.beat("flip"), died: S.at("flip", "1744-ին"), turned: S.at("flip", "շրջված"), who: S.at("flip", "առաջինը"),
  lyo: S.beat("lyon"), y43: S.at("lyon", "1743-ին"), y48: S.at("lyon", "1948-ին"),
  clo: S.beat("closing"), now: S.at("closing", "դրսում"),
  hookEnd: S.beat("scale").start, last: S.at("closing", "100-ից") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, HOT = "#D7263D", ICE = "#2F6FD6";

const Wall: React.FC<{ c: string }> = ({ c }) => <RBox at={[0, 1.8, -1.2]} size={[10, 5.6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} />;
// `c` = the temperature in today's degrees; labels: [today's degrees, text, how visible]; `flip` 0 = Celsius's numbers, 1 = today's, each number travels to its new place round the outside
const LEN = 1.5, yOf = (c: number) => 0.36 + ((c + 50) / 150) * LEN;
const Glass: React.FC<{ at: V3; s?: number; c: number; flip?: number; show?: (old: number) => number; names?: (old: number) => string; board?: string }> = ({ at, s = 1, c, flip = 0, show = () => 1, names = (o) => String(o), board = "#D9B48A" }) => (
  <group position={at} scale={s}><RBox at={[0.06, 1.0, -0.05]} size={[0.56, 2.16, 0.05]} r={0.03} mat={clay(board, { rough: 0.8 })} /><RBox at={[0.14, 1.12, -0.018]} size={[0.34, 1.72, 0.012]} r={0.01} mat={clay("#F7EBCB", { rough: 0.95 })} />
    <Seg a={[-0.09, 0.3, 0.02]} b={[-0.09, 1.96, 0.02]} r={0.034} mat={clay("#E3F1F8", { opacity: 0.45, rough: 0.03, coat: 1 })} shadow={false} /><Seg a={[-0.09, 0.1, 0.02]} b={[-0.09, 0.32, 0.02]} r={0.05} mat={metal("#D5DAE2", { rough: 0.12 })} /><Seg a={[-0.09, 0.1, 0.02]} b={[-0.09, 0.02, 0.02]} r={0.05} r2={0.008} mat={metal("#D5DAE2", { rough: 0.12 })} /><Seg a={[-0.09, 0.3, 0.02]} b={[-0.09, yOf(c), 0.02]} r={0.02} mat={metal("#D5DAE2", { rough: 0.12 })} />
    {Array.from({ length: 31 }, (_, i) => { const big = i % 5 === 0; return <RBox key={i} at={[0.01 + (big ? 0.02 : 0), yOf(-50 + i * 5), 0.0]} size={[big ? 0.09 : 0.05, 0.007, 0.006]} r={0.002} mat={clay("#4A3B2E")} shadow={false} />; })}
    {[0, 25, 50, 75, 100, 125, 150].map((o) => { const k = show(o), a = 100 - o, y = lerp(yOf(a), yOf(o), flip), out = o > 100 ? 1 - flip : 1; return k * out < 0.03 ? null : <Words key={o} at={[0.19 + 0.2 * Math.sin(flip * Math.PI) * (o < 50 ? 1 : o > 50 ? -0.35 : 0), y, 0.0 + 0.12 * Math.sin(flip * Math.PI)]} h={0.115 * k * out} color={o === 0 ? (flip > 0.5 ? ICE : HOT) : o === 100 ? (flip > 0.5 ? HOT : ICE) : "#4A3B2E"}>{names(o)}</Words>; })}</group>
);
const Teapot: React.FC<{ at: V3; s?: number; t: number }> = ({ at, s = 1, t }) => (
  <group position={at} scale={s}><Lathe name="cfpot" at={[0, 0, 0]} pts={[[0, 0], [0.13, 0], [0.2, 0.08], [0.21, 0.17], [0.15, 0.27], [0.08, 0.29], [0, 0.3]]} mat={metal("#C98A4A")} /><Ball at={[0, 0.32, 0]} r={0.028} mat={metal("#8E5F36")} /><Seg a={[0.17, 0.12, 0]} b={[0.33, 0.26, 0]} r={0.035} r2={0.02} mat={metal("#C98A4A")} /><mesh position={[-0.21, 0.16, 0]} material={metal("#8E5F36")}><torusGeometry args={[0.08, 0.014, 8, 28]} /></mesh>
    {[0, 1, 2].map((i) => { const q = (t * 0.6 + i / 3) % 1; return <Tube key={i} name={`cfst${i}`} pts={[[0.34, 0.3, 0], [0.4 + i * 0.03, 0.42, 0], [0.34 + i * 0.05, 0.56, 0], [0.42 + i * 0.04, 0.72, 0]]} from={Math.max(0, q - 0.4)} to={Math.min(1, q + 0.25)} r={0.022} mat={clay("#FFFFFF", { opacity: 0.6, rough: 1 })} shadow={false} />; })}</group>
);
const Kettle: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}><Lathe name="cfket" at={[0, 0, 0]} pts={[[0, 0], [0.15, 0], [0.2, 0.05], [0.21, 0.2], [0.19, 0.2], [0.18, 0.06], [0, 0.03]]} mat={metal("#7E8793")} />{Array.from({ length: 12 }, (_, i) => <Ball key={i} at={[0.11 * Math.cos(i * 2.4) * (0.4 + (i % 3) * 0.3), 0.2 + 0.03 * (i % 3), 0.11 * Math.sin(i * 2.4) * (0.4 + (i % 3) * 0.3)]} r={0.075} mat={clay("#F3F7FB", { rough: 1 })} />)}</group>;

const Desk: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.08, 0], h: 2.5, yaw: 0.06, pitch: 0.07 }, { at: 0.01, dur: 7, c: [0, 1.08, 0], h: 2.3, yaw: -0.05, pitch: 0.07 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.6} bg="#F3E3CB" keyDir={[-2.8, 5, 5]} light={2.2}><Wall c="#E6CFAE" /><RBox at={[0, 0.06, 0.05]} size={[2.4, 0.12, 0.9]} r={0.03} mat={clay("#8E5F36", { rough: 0.8 })} /><Glass at={[0, 0.12, 0]} s={0.95} c={20} /><group position={[-0.72, 0, 0.1]}><Seg a={[0, 0.1, 0]} b={[0, 1.42, -0.06]} r={0.02} mat={clay("#6B4A35")} /><RBox at={[0, 1.42, 0]} size={[0.5, 0.04, 0.4]} r={0.01} mat={clay("#8E5F36")} /><Teapot at={[-0.02, 1.44, 0]} s={0.82} t={t} /></group><Kettle at={[0.7, 0.12, 0.2]} s={1.15} /></Studio>
      <Tag p={[0.14, 0.12 + 0.95 * yOf(100), 0]} view={V} dx={210} on={Math.min(1.05, pop(t, T.boil))} bg="#F6CFCB" size={42}>0՝ եռում է</Tag><Tag p={[0.14, 0.12 + 0.95 * yOf(0), 0]} view={V} dx={225} on={Math.min(1.05, pop(t, T.freeze))} bg="#D3E1F8" size={42}>100՝ սառչում</Tag>
    </>
  );
};
const Big: Shot = ({ t, T }) => {
  const fl = t >= T.fli.start - 0.05, k = fl ? smooth((t - T.turned + 1.0) / 1.3) : 0, V = shotAt(t, [{ at: 0, c: [0.05, 1.05, 0], h: 2.4, yaw: 0.14, pitch: 0.04 }, { at: T.sca.start, dur: 9, c: [0.05, 1.05, 0], h: 2.2, yaw: -0.04, pitch: 0.04 }, { at: T.fli.start - 0.1, c: [0.05, 1.05, 0], h: 2.45, yaw: 0.08, pitch: 0.04 }, { at: T.fli.start, dur: 8, c: [0.05, 1.05, 0], h: 2.3, yaw: -0.05, pitch: 0.04 }]);
  const c = fl ? 20 : lerp(80, -20, smooth((t - T.cold + 0.6) / 2.2));
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.6} bg={fl ? "#ECE6F3" : "#E3EFF8"} keyDir={[-2.8, 5, 5]} light={2.3}><Wall c={fl ? "#DFD6EA" : "#D2E4F1"} /><Glass at={[fl ? -0.35 : 0, 0.05, 0]} s={1.02} c={c} flip={k} show={fl ? undefined : (o) => smooth((t - T.down + 1.2 - (o / 25) * 0.28) / 0.3)} />
        {fl ? [0, 1, 2].map((i) => { const q = smooth((t - T.who + 0.4 - i * 0.18) / 0.4); return q < 0.02 ? null : <group key={i} position={[0.68, 1.62 - i * 0.44, 0.05]} scale={q}><RBox at={[0, 0, 0]} size={[0.66, 0.32, 0.04]} r={0.05} mat={metal("#E2B12A")} /><RBox at={[0, 0, 0.02]} size={[0.6, 0.26, 0.03]} r={0.04} mat={clay("#FFF6E6")} /><Words at={[0, 0, 0.04]} h={0.18}>?</Words></group>; }) : null}</Studio>
      {fl ? <Tag x={540} y={245} on={ramp(t, T.died, 0.3) * (1 - ramp(t, T.turned - 1.0, 0.3))} size={48}>1701 - 1744</Tag> : <Tag x={540} y={245} on={Math.min(1.05, pop(t, T.cold))} bg="#D3E1F8" size={46}>ցուրտ = մեծ թիվ</Tag>}
    </>
  );
};
const Two: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.5, yaw: -0.1, pitch: 0.05 }, { at: T.why.start, dur: 9, c: [0, 1.05, 0], h: 2.35, yaw: 0.05, pitch: 0.05 }]), g = ramp(t, T.del - 0.3, 0.4);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.6} bg="#F6ECDD" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#EADBC4" /><Glass at={[-0.52, 0.05, 0]} s={0.98} c={20} board="#B8895A" show={(o) => (o === 0 || o === 100 ? 1 : 0)} names={(o) => (o === 100 ? "150" : String(o))} /><Glass at={[0.52, 0.05, 0]} s={0.98} c={20} show={(o) => (o === 0 || o === 100 ? 1 : 0)} />{g > 0.03 ? <Seg a={[-0.1, 1.95, 0.05]} b={[lerp(-0.1, 0.28, g), 1.95, 0.05]} r={0.012} r2={0.012} mat={clay("#6B6474")} /> : null}</Studio>
      <Tag p={[-0.48, 2.18, 0]} view={V} dy={-20} on={g} bg="#E9CDB4" size={42}>Դելիլ</Tag><Tag p={[0.56, 2.18, 0]} view={V} dy={-20} on={1} bg="#D3E1F8" size={42}>Ցելսիուս</Tag>
    </>
  );
};
const Lab: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.75, yaw: 0.14, pitch: 0.08 }, { at: T.tes.start, dur: 9, c: [0, 1.0, 0], h: 2.55, yaw: -0.05, pitch: 0.08 }]), pf = 0.5 + 0.5 * Math.sin(t * 4.2), coat: ToyLook = { top: "#5B6B8C", sleeve: "#5B6B8C", legs: "#D9CDB9", shoes: "#2E2933", hair: "#F1ECE4", style: "curly", logo: false };
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#E9D9BF" keyDir={[-2.8, 5, 5]} light={2.1}><Wall c="#D9C3A0" /><RBox at={[-0.95, 1.62, -1.12]} size={[0.62, 0.86, 0.06]} r={0.02} mat={clay("#8E5F36")} /><RBox at={[-0.95, 1.62, -1.09]} size={[0.52, 0.76, 0.05]} r={0.01} mat={clay("#B7D2E8", { emissive: "#B7D2E8", glow: 0.35 })} /><RBox at={[-0.95, 1.62, -1.05]} size={[0.03, 0.76, 0.02]} r={0.004} mat={clay("#8E5F36")} /><RBox at={[-0.95, 1.62, -1.05]} size={[0.52, 0.03, 0.02]} r={0.004} mat={clay("#8E5F36")} />
        <group position={[0.98, 1.05, -1.1]}><RBox at={[0, 0.42, 0]} size={[0.18, 1.1, 0.05]} r={0.02} mat={clay("#6B4A35")} /><Seg a={[0, 0, 0.04]} b={[0, 0.9, 0.04]} r={0.018} mat={clay("#E3F1F8", { opacity: 0.5 })} /><Seg a={[0, 0, 0.04]} b={[0, 0.68 + 0.012 * Math.sin(t), 0.04]} r={0.012} mat={metal("#D5DAE2")} /><Ball at={[0, -0.03, 0.04]} r={0.05} mat={metal("#D5DAE2")} /></group>
        <RBox at={[0.05, 0.2, 0.32]} size={[0.62, 0.4, 0.5]} r={0.04} mat={clay("#7E748F", { rough: 0.9 })} />{Array.from({ length: 14 }, (_, i) => <Ball key={i} at={[0.05 + rnd(`cc${i}`, -0.2, 0.2), 0.43, 0.32 + rnd(`cd${i}`, -0.15, 0.15)]} r={0.06} mat={clay(i % 3 ? "#4A3B3A" : "#D9532E", { emissive: "#FF6A2E", glow: i % 3 ? 0.15 : 0.5 + 0.35 * pf, rough: 0.9 })} />)}<Teapot at={[0.05, 0.47, 0.32]} s={1.05} t={t} />
        <Toy at={[-0.62, 0, 0]} yaw={0.6} look={coat} pose={{ lean: 0.12, arms: [{ swing: 0.1, bend: 0.4 }, { to: [0.18, 1.02, 0.42], pole: [1, -0.5, 0] }], face: { eyes: 1, brow: 0.4, smile: 0.2, look: [0.2, -0.4] } }}><CoatSkirt color="#5B6B8C" /></Toy><Glass at={[-0.24, 0.72, 0.42]} s={0.24} c={98} />
        <Toy at={[0.86, 0, 0.1]} yaw={-0.8} look={{ top: "#A8705E", sleeve: "#F3EDE0", legs: "#6B5A4A", hair: "#8A5A35", style: "short", logo: false }} pose={{ lean: 0.3, arms: [{ to: [-0.1 - 0.05 * pf, 0.72, 0.4] }, { to: [0.1 + 0.05 * pf, 0.72, 0.4] }], face: { eyes: 1, smile: 0.2, look: [0, -0.4] } }} /><group position={[0.56, 0.58, 0.42]} rotation={[0, 0, 0.35]}><RBox at={[0, 0.05 + 0.03 * pf, 0]} size={[0.26, 0.02, 0.18]} r={0.01} mat={clay("#6B4A35")} /><RBox at={[0, -0.04, 0]} size={[0.26, 0.02, 0.18]} r={0.01} mat={clay("#6B4A35")} /><RBox at={[0, 0.005 + 0.015 * pf, 0]} size={[0.22, 0.06 + 0.04 * pf, 0.15]} r={0.015} mat={clay("#B4434A")} /><Seg a={[-0.13, -0.02, 0]} b={[-0.28, -0.06, 0]} r={0.02} r2={0.01} mat={metal("#C98A4A")} /></group><Kettle at={[-0.18, 0, 0.72]} s={0.95} /></Studio>
      <Tag p={[0.98, 1.9, -1.1]} view={V} dy={-26} dx={-30} on={Math.min(1.05, pop(t, T.baro))} bg="#FFD43B" size={40}>օդի ճնշում</Tag><Tag x={540} y={250} on={ramp(t, T.tes.start + 0.3, 0.3) * (1 - ramp(t, T.baro - 0.3, 0.2))} size={44}>Ուփսալա, նկարազարդում</Tag>
    </>
  );
};
const HY = (m: number) => 0.32 + (m / 4090) * 1.15;
const Heights: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.6, yaw: 0.12, pitch: 0.06 }, { at: T.pre.start, dur: 9, c: [0, 1.0, 0], h: 2.45, yaw: -0.05, pitch: 0.06 }]), P: [number, number, string, string, number][] = [[-0.88, 0, "100°", "ծով", T.pre.start + 0.4], [-0.05, 1000, "≈ 97°", "Երևան", T.yer], [0.82, 4090, "≈ 86°", "Արագած", T.ara]];
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} floor={false} bg="#CFE4F3" keyDir={[-2.8, 5, 5]} light={2.2}><RBox at={[0, 2, -3]} size={[14, 9, 0.1]} r={0.01} mat={clay("#BCD8EC", { rough: 1 })} /><RBox at={[-1.6, 0.1, 0]} size={[2.4, 0.4, 1.6]} r={0.02} mat={gloss("#4A9BD6", { rough: 0.15 })} /><RBox at={[0.6, 0.05, -0.1]} size={[3.4, 0.42, 1.8]} r={0.04} mat={clay("#C9B98E", { rough: 1 })} /><Lathe name="cfhill" at={[-0.05, 0.1, -0.2]} pts={[[0, HY(1000) - 0.1], [0.32, HY(1000) - 0.1], [0.62, 0.12], [0.8, 0]]} mat={clay("#B5A56F", { rough: 1 })} /><Lathe name="cfmt" at={[0.86, 0.1, -0.4]} pts={[[0, HY(4090) - 0.1], [0.24, HY(4090) - 0.12], [0.42, 0.9], [0.7, 0.35], [1.0, 0]]} mat={clay("#8F8A7E", { rough: 1 })} /><Lathe name="cfsnow" at={[0.86, 0.1, -0.4]} pts={[[0, HY(4090) - 0.09], [0.245, HY(4090) - 0.11], [0.36, 1.05], [0.3, 1.0], [0, 1.0]]} mat={clay("#F3F7FB", { rough: 1 })} />
        {P.map(([x, m, , , at], i) => <group key={x} position={[x, HY(m) + (i === 0 ? 0.0 : 0.01), i === 0 ? 0.1 : i === 1 ? -0.1 : -0.35]}><Lathe name="cfsp" at={[0, 0, 0]} pts={[[0, 0], [0.13, 0], [0.15, 0.02], [0.15, 0.17], [0.135, 0.17], [0.13, 0.03], [0, 0.03]]} mat={metal("#C3C9D2")} />{Array.from({ length: 9 }, (_, j) => <Ball key={j} at={[0.1 * Math.cos(j * 2.4), 0.16 + 0.02 * Math.abs(Math.sin(t * 7 + j)), 0.1 * Math.sin(j * 2.4)]} r={0.028} mat={clay("#DDF1FB", { opacity: 0.85, rough: 0.05 })} shadow={false} />)}{t > at ? <Tube name="cfpst" pts={[[0, 0.22, 0], [0.05, 0.32, 0], [-0.03, 0.44, 0], [0.04, 0.56, 0]]} from={Math.max(0, ((t * 0.5) % 1) - 0.3)} to={Math.min(1, ((t * 0.5) % 1) + 0.3)} r={0.02} mat={clay("#FFFFFF", { opacity: 0.7 })} shadow={false} /> : null}</group>)}</Studio>
      {P.map(([x, m, d, n, at], i) => <React.Fragment key={x}><Tag p={[x, HY(m) + 0.5, 0]} view={V} dy={-30} on={Math.min(1.06, pop(t, at))} bg="#F6CFCB" size={50}>{d}</Tag><Tag p={[x, i === 0 ? 0.3 : HY(m), 0.2]} view={V} dy={i === 2 ? 70 : 66} on={Math.min(1.03, pop(t, at - 0.1))} size={34}>{n}</Tag></React.Fragment>)}
    </>
  );
};
const Lyon: Shot = ({ t, T }) => {
  const y = t > T.y48 - 0.9, k = smooth((t - T.y48 + 0.9) / 0.5), V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.4, yaw: 0.1, pitch: 0.06 }, { at: T.lyo.start, dur: 9, c: [0, 1.05, 0], h: 2.25, yaw: -0.05, pitch: 0.06 }]);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.6} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#D2E4F1" />{!y ? <><RBox at={[0, 1.05, -0.5]} size={[2.3, 1.9, 0.05]} r={0.03} mat={clay("#F3E7CF", { rough: 0.95 })} /><Tube name="cfway" pts={[[0.5, 1.55, -0.44], [0.2, 1.3, -0.44], [-0.1, 1.05, -0.44], [-0.45, 0.62, -0.44]]} r={0.012} mat={clay("#B4434A")} />{([[0.5, 1.55], [-0.45, 0.62]] as [number, number][]).map(([a, b]) => <Ball key={a} at={[a, b, -0.42]} r={0.05} mat={gloss(HOT)} />)}<Glass at={[0.86, 0.72, 0]} s={0.52} c={20} show={(o) => (o === 0 || o === 100 ? 1.7 : 0)} /><Glass at={[-0.84, 0.35, 0]} s={0.52} c={20} flip={1} show={(o) => (o === 0 || o === 100 ? 1.7 : 0)} board="#B8895A" /></>
        : <group position={[0, 1.08, 0]} scale={lerp(0.7, 1, k)}><RBox at={[0, 0, 0]} size={[1.25, 1.5, 0.04]} r={0.02} mat={clay("#FFFFFF", { rough: 0.9 })} /><Words at={[0, 0.22, 0.026]} h={0.62} color={HOT}>°C</Words><Words at={[0, -0.28, 0.026]} h={0.2}>1948</Words>{[-0.5, -0.58].map((q) => <RBox key={q} at={[0, q, 0.022]} size={[0.8, 0.02, 0.004]} r={0.001} mat={clay("#B9B1C2")} shadow={false} />)}</group>}</Studio>
      {!y ? <><Tag p={[0.5, 1.55, -0.4]} view={V} dy={-52} on={1} size={38}>Ուփսալա</Tag><Tag p={[-0.45, 0.62, -0.4]} view={V} dy={56} dx={30} on={Math.min(1.05, pop(t, T.lyo.start + 0.3))} size={38}>Լիոն</Tag><Tag p={[-0.8, 1.55, 0]} view={V} on={Math.min(1.05, pop(t, T.y43))} bg="#FFD43B" size={46}>1743</Tag></> : null}
    </>
  );
};
const Window: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0.05, 1.12, 0], h: 2.6, yaw: -0.08, pitch: 0.05 }, { at: T.clo.start, dur: 7, c: [0.05, 1.12, 0], h: 2.4, yaw: 0.05, pitch: 0.05 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#F3E3CB" keyDir={[-2.8, 5, 5]} light={2.2}><RBox at={[0, 1.6, -1.6]} size={[8, 6, 0.05]} r={0.01} mat={clay("#A9C6DE", { rough: 1 })} /><Flakes t={t} box={[[-0.5, 0.6, -1.3], [1.4, 2.4, -0.8]]} n={60} r={0.02} />{([[-2.0, 1.0, 2.6, 7.2], [2.75, 1.0, 2.7, 7.2], [0.45, -0.7, 2.4, 3.0], [0.45, 3.3, 2.4, 1.9]] as number[][]).map(([x, y, w, h], i) => <RBox key={i} at={[x + (i === 0 ? 0.1 : 0), y, -0.7]} size={[w, h, 0.12]} r={0.01} mat={clay("#E6CFAE", { rough: 0.95 })} />)}{[[0.42, 0.82, 2.0, 0.08], [0.42, 2.34, 2.0, 0.08]].map(([x, y, w, h]) => <RBox key={y} at={[x, y, -0.62]} size={[w, h, 0.12]} r={0.015} mat={clay("#FFFFFF")} />)}{[-0.6, 1.42].map((x) => <RBox key={x} at={[x, 1.58, -0.62]} size={[0.08, 1.56, 0.12]} r={0.015} mat={clay("#FFFFFF")} />)}
        <Glass at={[0.72, 0.9, -0.78]} s={0.66} c={-5} show={(o) => (o === 0 || o === 50 || o === 100 ? 1.25 : 0)} /><Toy at={[-0.42, 0, 0]} yaw={0.55} look={HERO} pose={{ arms: [{ swing: 0.05, bend: 0.2 }, { to: [0.3, 1.25, 0.32], pole: [1, -0.5, 0] }], face: { eyes: 1, brow: 0.8, smile: 0.5, look: [0.4, 0.1] } }} /></Studio>
      <Tag p={[0.72, 0.9 + 0.66 * yOf(-5), -0.7]} view={V} dx={-150} on={Math.min(1.05, pop(t, T.now + 0.5))} bg="#D3E1F8" size={40}>հնով՝ 105</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Desk], [T.sca.start - 0.05, Big], [T.why.start - 0.05, Two], [T.tes.start - 0.05, Lab], [T.pre.start - 0.05, Heights], [T.fli.start - 0.05, Big], [T.lyo.start - 0.05, Lyon], [T.clo.start - 0.05, Window]], "0՝ եռում է,|100՝ սառչում", "100-ից հանիր|այսօրվա աստիճանը", { size: 88 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.boil, name: "pop" }, { t: T.freeze, name: "pop" }, { t: T.right, name: "pluck1" }, { t: T.down, name: "swish" }, { t: T.cold, name: "whoosh" }, { t: T.del, name: "pluck2" }, { t: T.tea, name: "pluck1" }, { t: T.baro, name: "ding" }, { t: T.yer, name: "pluck1" }, { t: T.ara, name: "pluck3" }, { t: T.turned - 0.8, name: "whoosh" }, { t: T.who, name: "pop" }, { t: T.y43, name: "ding" }, { t: T.y48, name: "thud" }, { t: T.now + 0.5, name: "chime" }];
};
export const CELSIUS_FLIP: StudioDef = { id: "CelsiusFlip3D", short: "celsius_flip", page: ["#F3E3CB", "#E6CFAE"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
