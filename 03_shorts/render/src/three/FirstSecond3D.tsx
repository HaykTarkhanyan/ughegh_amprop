// first_second: after an eye jump the first second looks longer (03_shorts/first_second: script, FACTS.md). 3D studio (DECISIONS #77).
// The clocks tick once a second, 6 degrees a tick, except the one that glides. In the bars the felt second and the real 0.81 s end at the same tick: the extra piece is in front. During a jump the picture smears and pales, it is never black.
// Colours: red = the second hand, violet = the jump of the eyes, orange = the piece the mind adds.
import React from "react";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/first_second.json";
import type { V3 } from "./kit3";
import { clamp01 } from "./kit3";
import { Ball, INKY, RBox, Seg, Studio, Tag, Toy, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Words } from "./parts/paint";
import { CoatSkirt, Tick } from "./parts/things";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  aside: S.at("hook", "կողմ"), jump: S.at("hook", "ժամացույցին"), stood: S.at("hook", "կանգնե՞լ"),
  tr: S.beat("try"), ticks: S.at("try", "թռչում"), glides: S.at("try", "սահում"), ten: S.at("try", "10"),
  why: S.beat("why"), just: S.at("why", "անմիջապես"),
  mea: S.beat("measure"), num: S.at("measure", "թվի", 0), full: S.at("measure", "լրիվ"), v08: S.at("measure", "0,8-ը"),
  blu: S.beat("blur"), smear: S.at("blur", "լղոզվում"), gap: S.at("blur", "բացը"),
  the: S.beat("theory"), fill: S.at("theory", "լցնում"), early: S.at("theory", "վաղ"),
  dis: S.beat("dispute"), att: S.at("dispute", "ուշադրությունն"), mem: S.at("dispute", "սխալ"),
  clo: S.beat("closing"), late: S.at("closing", "երկար"),
  hookEnd: S.beat("try").start, last: S.at("closing", "Այդ") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, RED = "#D7263D", JUMP = "#8A6FC2", ADD = "#F2913A";

const Wall: React.FC<{ c: string }> = ({ c }) => <RBox at={[0, 1.8, -1.2]} size={[14, 5.6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} />;
const snap = (s: number) => Math.floor(s) + smooth((s % 1) / 0.09); // the hand is still, then jumps in under a tenth of a second
const Dial: React.FC<{ at: V3; r?: number; s: number; face?: boolean; yaw?: number; look?: [number, number] }> = ({ at, r = 0.5, s, face, yaw = 0, look = [0, 0] }) => {
  const a = -(s / 60) * Math.PI * 2, hand = (q: number, l: number, w: number, c: string, z: number) => <group rotation={[0, 0, q]}><RBox at={[0, l / 2 - 0.06, z]} size={[w, l + 0.12, 0.02]} r={0.008} mat={gloss(c)} /></group>;
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={r / 0.5}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { rough: 0.6 })} castShadow receiveShadow><cylinderGeometry args={[0.5, 0.5, 0.07, 64]} /></mesh><mesh material={gloss("#3E7BD6")} castShadow><torusGeometry args={[0.5, 0.045, 16, 72]} /></mesh>
      {Array.from({ length: 60 }, (_, i) => { const q = (i / 60) * Math.PI * 2, b = i % 5 === 0; return <group key={i} rotation={[0, 0, -q]}><RBox at={[0, 0.425, 0.04]} size={[b ? 0.018 : 0.007, b ? 0.06 : 0.03, 0.008]} r={0.003} mat={clay("#2E2933")} shadow={false} /></group>; })}
      {face ? [-0.13, 0.13].map((x) => <React.Fragment key={x}><Ball at={[x, 0.1, 0.045]} r={[0.07, 0.08, 0.02]} mat={clay("#F3F6FA")} shadow={false} /><Ball at={[x + 0.025 * look[0], 0.1 + 0.025 * look[1], 0.064]} r={[0.03, 0.035, 0.012]} mat={clay("#2B2530")} shadow={false} /></React.Fragment>) : null}
      {hand(-0.9, 0.22, 0.036, "#2E2933", 0.05)}{hand(0.75, 0.32, 0.026, "#2E2933", 0.06)}{hand(a, 0.38, 0.016, RED, 0.085)}<Ball at={[0, 0, 0.09]} r={0.03} mat={gloss(RED)} /></group>
  );
};
const Window: React.FC<{ at: V3 }> = ({ at }) => <group position={at}><RBox at={[0, 0, 0]} size={[0.86, 1.06, 0.06]} r={0.02} mat={clay("#FFFFFF", { rough: 0.6 })} /><RBox at={[0, 0, 0.02]} size={[0.74, 0.94, 0.05]} r={0.01} mat={clay("#A9D8F2", { emissive: "#A9D8F2", glow: 0.3 })} /><Ball at={[-0.12, -0.36, 0.045]} r={[0.36, 0.18, 0.02]} mat={clay("#8DBB6A")} shadow={false} /><Ball at={[0.2, 0.24, 0.05]} r={[0.13, 0.05, 0.01]} mat={clay("#FFFFFF")} shadow={false} /><RBox at={[0, 0, 0.055]} size={[0.035, 0.94, 0.02]} r={0.005} mat={clay("#FFFFFF")} /><RBox at={[0, 0, 0.055]} size={[0.74, 0.035, 0.02]} r={0.005} mat={clay("#FFFFFF")} /></group>;
const Room: Shot = ({ t, T }) => {
  const clo = t > T.dis.start, j = clo ? T.late : T.jump, k = clo ? ramp(t, T.clo.start + 0.5, 0.08) : 0; // in the closing the eyes go to the window once more and come back
  const lk = clo ? lerp(1, lerp(-1, 1, ramp(t, j - 0.1, 0.08)), k) : t < T.aside ? 1 : lerp(-1, 1, ramp(t, j + 0.1, 0.08)); // -1 the window, 1 the clock
  const V = shotAt(t, [{ at: 0, c: [0.05, 1.1, 0], h: 2.5, yaw: 0, pitch: 0.06 }, { at: 0.01, dur: 7, c: [0.05, 1.1, 0], h: 2.3, yaw: 0, pitch: 0.06 }, { at: T.clo.start - 0.2, c: [0.05, 1.12, 0], h: 2.55, yaw: 0, pitch: 0.06 }, { at: T.clo.start, dur: 5, c: [0.05, 1.12, 0], h: 2.4, yaw: 0, pitch: 0.06 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#F6E4CF" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#EBD3B8" /><Window at={[-0.72, 1.5, -1.12]} /><Dial at={[0.62, 1.42, -0.5]} r={0.42} s={snap(t + 11)} face look={[-0.6, -0.4]} />
        <Toy at={[-0.12, 0, 0.1]} yaw={0.12} look={HERO} pose={{ arms: [{ swing: 0.03, bend: 0.15 }, { swing: 0.03, bend: 0.15 }], face: { eyes: 1.25, brow: t > T.stood && !clo ? 1 : 0.4, smile: clo ? 0.6 : 0, look: [0.62 * lk, 0.24] } }} /></Studio>
      <Tag p={[0.62, 0.92, -0.5]} view={V} dy={20} on={clo ? 0 : Math.min(1.08, pop(t, T.stood))} bg="#FFD43B" size={70}>?</Tag>
    </>
  );
};
const Two: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.35, yaw: 0.08, pitch: 0.04 }, { at: T.tr.start, dur: 8, c: [0, 1.05, 0], h: 2.2, yaw: -0.05, pitch: 0.04 }]), a = clamp01(pop(t, T.ticks)), b = clamp01(pop(t, T.glides));
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#D2E4F1" /><Dial at={[-0.52, 1.25, 0]} r={0.42} s={snap(t)} /><Dial at={[0.52, 1.25, 0]} r={0.42} s={t} /><Tick at={[-0.52, 0.52, 0.1]} s={1.3 * a} />
        {b > 0.02 ? <group position={[0.52, 0.55, 0.1]} scale={b}><Seg a={[-0.1, -0.1, 0]} b={[0.1, 0.1, 0]} r={0.028} mat={gloss(RED)} /><Seg a={[-0.1, 0.1, 0]} b={[0.1, -0.1, 0]} r={0.028} mat={gloss(RED)} /></group> : null}</Studio>
      <Tag p={[-0.52, 1.8, 0]} view={V} dy={-10} on={Math.min(1.05, pop(t, T.ticks))} bg="#D9F2E0" size={44}>թռչում է</Tag><Tag p={[0.52, 1.8, 0]} view={V} dy={-10} on={Math.min(1.05, pop(t, T.glides))} bg="#F6CFCB" size={44}>սահում է</Tag><Tag x={540} y={1090} on={Math.min(1.06, pop(t, T.ten))} bg="#FFD43B" size={52}>× 10</Tag>
    </>
  );
};

// ---------------------------------------------------------------- when the eyes land: a line with ticks, six landings, only one right after a tick
const LAND = [0.62, 1.43, 2.78, 3.09, 4.55, 5.34];
const Line: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 1.95, yaw: 0.1, pitch: 0.1 }, { at: T.why.start, dur: 7, c: [0, 0.95, 0], h: 1.8, yaw: -0.03, pitch: 0.1 }]), X = (s: number) => -1.0 + s * 0.3333, g = ramp(t, T.just, 0.3);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#ECE6F3" keyDir={[-2.8, 5, 5]} light={2.2}><Wall c="#DFD6EA" /><RBox at={[0, 0.72, 0]} size={[2.16, 0.06, 0.12]} r={0.02} mat={clay("#6B6474")} />
        {Array.from({ length: 7 }, (_, i) => <React.Fragment key={i}><RBox at={[X(i), 0.8, 0]} size={[0.022, 0.22, 0.13]} r={0.008} mat={clay("#2E2933")} />{i < 6 ? <RBox at={[X(i) + 0.0267, 0.76, 0.01]} size={[0.0533, 0.03, 0.13]} r={0.004} mat={clay(ADD, { emissive: ADD, glow: 0.4 * g })} /> : null}</React.Fragment>)}
        {LAND.map((s, i) => { const k = smooth((t - T.why.start - 0.3 - i * 0.28) / 0.35), hit = i === 3; return k < 0.02 ? null : <group key={i} position={[X(s), 1.02 + 0.8 * (1 - k), 0.05]} scale={hit ? 1 + 0.45 * g : 1}><Ball at={[0, 0.06, 0]} r={0.075} mat={gloss("#FFFFFF")} /><Ball at={[0, 0.035, 0.05]} r={0.036} mat={gloss(hit ? "#3FA45B" : "#2F8FD6")} /><Ball at={[0, 0.026, 0.078]} r={0.018} mat={gloss("#2B2530")} /><Seg a={[0, -0.03, 0]} b={[0, -0.17, 0]} r={0.008} mat={clay(JUMP)} /></group>; })}</Studio>
      <Tag p={[X(3), 0.66, 0.1]} view={V} dy={56} on={Math.min(1.06, pop(t, T.just))} bg="#FBDDB8" size={44}>թռիչքից անմիջապես հետո</Tag><Tag p={[X(3.09), 1.36, 0]} view={V} on={g} bg="#D9F2E0" size={42}>ստացվեց</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the experiment
const Measure: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.6, yaw: -0.5, pitch: 0.14 }, { at: T.mea.start, dur: 11, c: [0, 0.95, 0], h: 2.4, yaw: -0.38, pitch: 0.12 }]), jumped = t > T.num, dig = !jumped ? "0" : String(1 + Math.min(3, Math.floor((t - T.num) / 1.0))), f = clamp01((t - T.full + 0.2) / 0.5), r = clamp01((t - T.v08 + 0.6) / 0.5);
  const bar = (y: number, w: number, k: number, c: string, s: string, extra?: boolean) => k < 0.02 ? null : <div style={{ position: "absolute", left: 150 + (780 - w), top: y, width: w * k, height: 66, borderRadius: 16, border: "5px solid #2E2933", boxSizing: "border-box", overflow: "hidden", background: c, fontFamily: FONT, fontWeight: 850, fontSize: 38, lineHeight: "56px", color: "#FFFFFF", textAlign: "center", whiteSpace: "nowrap" }}>{extra ? <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 148, background: ADD }} /> : null}<span style={{ position: "relative" }}>{s}</span></div>;
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#DCEAF2" keyDir={[-3.4, 5, 3]} light={2.3}><Wall c="#C9DDE9" /><RBox at={[0.45, 0.34, 0]} size={[1.5, 0.68, 0.9]} r={0.04} mat={clay("#E8C79A", { rough: 0.8 })} />
        <group position={[0.62, 1.06, 0]} rotation={[0, -1.15, 0]}><RBox at={[0, 0, 0]} size={[0.86, 0.62, 0.1]} r={0.03} mat={clay("#3B3642", { rough: 0.5 })} /><RBox at={[0, 0, 0.045]} size={[0.76, 0.52, 0.03]} r={0.01} mat={clay("#F3F6FA", { emissive: "#F3F6FA", glow: 0.25 })} /><Words at={[-0.26, 0, 0.064]} h={0.13} color="#7D7482">+</Words><Words at={[0.24, 0, 0.064]} h={0.22}>{dig}</Words><RBox at={[0, -0.35, 0]} size={[0.12, 0.12, 0.1]} r={0.02} mat={clay("#3B3642")} /></group>
        <Seg a={[-0.18, 0.66, 0]} b={[-0.18, 1.12, 0]} r={0.025} mat={metal()} /><RBox at={[-0.2, 1.135, 0]} size={[0.16, 0.035, 0.16]} r={0.015} mat={clay("#5B8DEF")} />
        <Toy at={[-0.42, -0.02, 0]} yaw={Math.PI / 2 - 0.3} look={{ top: "#7FB069", hair: "#2C2430", legs: "#44507A" }} pose={{ lean: 0.12, arms: [{ to: [-0.2, 0.8, 0.36] }, { to: [0.2, 0.8, 0.36] }], face: { eyes: 1.1, brow: 0.3, look: [lerp(-0.45, 0.45, ramp(t, T.num - 0.05, 0.08)), 0] } }} /></Studio>
      {bar(225, 780, f, "#3E7BD6", "թվում էր՝ 1 վրկ", true)}{bar(312, 632, r, "#3FA45B", "նայել էին՝ 0,81 վրկ")}
    </>
  );
};

// ---------------------------------------------------------------- what the eyes see: the view jumps from the window to the clock and smears on the way
const Blur: Shot = ({ t, T }) => {
  const per = 2.3, u = (t - T.smear + 0.35 + per * 9) % per, m = u < 0.7 ? Math.sin((u / 0.7) * Math.PI) : 0, side = u < 0.35 ? 0 : 1, n = Math.floor((t - T.smear + 0.35 + per * 9) / per) % 2, at = (n + side) % 2, x = lerp(at ? 1.0 : -1.0, 0, m * 0.9);
  const V = shotAt(0, [{ at: 0, c: [x, 1.3, -0.6], h: 1.7, yaw: 0, pitch: 0.02 }]), g = ramp(t, T.gap - 0.2, 0.3);
  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id="fsblur" x="-20%" width="140%"><feGaussianBlur stdDeviation={`${Math.round(95 * m)} 0`} /></filter></svg>
      <div style={{ position: "absolute", inset: 0, filter: m > 0.03 ? `url(#fsblur) saturate(${1 - 0.55 * m}) brightness(${1 + 0.12 * m})` : undefined }}>
        <Studio view={V} at={[x, 1.2, -0.6]} area={3} floor={false} bg="#EBD3B8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#EBD3B8" /><Window at={[-1.0, 1.4, -1.1]} /><Dial at={[1.0, 1.4, -1.05]} r={0.42} s={snap(t + 4)} /><RBox at={[0.05, 1.45, -1.12]} size={[0.5, 0.66, 0.05]} r={0.01} mat={clay("#C9604A")} /><Ball at={[0.05, 0.5, -0.9]} r={[0.2, 0.26, 0.2]} mat={clay("#6FA24E", { rough: 1 })} /></Studio>
      </div>
      <Tag x={540} y={245} on={m > 0.25 ? 1 : 0} bg="#E3DAF4" size={44}>պատկերն աչքի ցանցաթաղանթին</Tag><Tag x={540} y={1090} on={g} size={46}>սովորաբար չես նկատում</Tag>
    </>
  );
};
const Strip: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.2, yaw: 0.14, pitch: 0.05 }, { at: T.the.start, dur: 9, c: [0, 1.05, 0], h: 2.05, yaw: -0.05, pitch: 0.05 }]), k = smooth((t - T.fill + 0.2) / 0.7), W = 0.44;
  const pic = (kind: number, s: number) => kind === 0 ? <group scale={0.36}><Window at={[0, 0, 0.02]} /></group> : kind === 1 ? <>{Array.from({ length: 7 }, (_, i) => <RBox key={i} at={[0, -0.15 + i * 0.05, 0.03]} size={[0.37, 0.03, 0.006]} r={0.002} mat={clay(["#D9CBB8", "#B8D2E2", "#E7D9C6", "#C9BFD0", "#DCCFBE", "#BFD3C4", "#E3D6C5"][i], { rough: 0.9 })} shadow={false} />)}</> : <Dial at={[0, 0, 0.03]} r={0.15} s={s} />;
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={3} bg="#ECE6F3" keyDir={[-2.8, 5, 5]} light={2.2}><Wall c="#DFD6EA" />
        <group position={[0, 1.1, 0]}><RBox at={[0, 0, -0.03]} size={[5 * W + 0.1, 0.64, 0.03]} r={0.01} mat={clay("#3B3642", { rough: 0.6 })} />{Array.from({ length: 5 }, (_, i) => { const kind = [0, 1, 1, 2, 2][i], x = (i - 2) * W; return <group key={i} position={[x, 0, 0]}><RBox at={[0, 0, 0]} size={[W - 0.04, 0.5, 0.012]} r={0.01} mat={clay("#FFF6E6", { rough: 0.8 })} />{pic(kind, 20)}</group>; })}
          {k > 0.01 ? [1, 2].map((i) => { const x0 = 1 * W, x1 = (i - 2) * W, q = clamp01(k * 1.25 - (2 - i) * 0.2); return <group key={i} position={[lerp(x0, x1, q), 0.32 * Math.sin(q * Math.PI), 0.05 + 0.12 * Math.sin(q * Math.PI)]}><RBox at={[0, 0, 0]} size={[W - 0.03, 0.51, 0.014]} r={0.01} mat={clay("#FBDDB8", { rough: 0.8 })} />{pic(2, 20)}</group>; }) : null}</group></Studio>
      <Tag p={[-2 * W, 1.42, 0]} view={V} dy={-40} on={1} size={34}>առաջ</Tag><Tag p={[-0.5 * W, 1.42, 0]} view={V} dy={-40} on={1 - k} bg="#E3DAF4" size={34}>թռիչք</Tag><Tag p={[-0.5 * W, 1.42, 0]} view={V} dy={-40} on={k > 0.9 ? 1 : 0} bg="#FBDDB8" size={34}>լցված</Tag><Tag p={[1.5 * W, 1.42, 0]} view={V} dy={-40} on={1} size={34}>հետո</Tag>
      <Tag x={540} y={1090} on={Math.min(1.05, pop(t, T.early))} bg="#FFD43B" size={46}>կարծես ավելի վաղ</Tag>
    </>
  );
};
const Dispute: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.75, yaw: 0.12, pitch: 0.08 }, { at: T.dis.start, dur: 9, c: [0, 1.05, 0], h: 2.6, yaw: -0.05, pitch: 0.08 }]);
  const P: [number, string, number, number][] = [[-0.82, "#2C2430", 0.35, 0], [0, "#B98A4E", 0, 1], [0.82, "#8A5A35", -0.35, 2]];
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3.2} bg="#F3E7D6" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#E8D6BD" />{P.map(([x, h, y, i]) => <Toy key={i} at={[x, 0, i === 1 ? -0.25 : 0.1]} yaw={y} look={{ top: "#FFFFFF", hair: h, legs: "#5B6B8C", style: i === 2 ? "bob" : "short" }} pose={{ arms: [{ to: [-0.22, 1.05 + 0.12 * Math.sin(t * 3 + i * 2), 0.36] }, { swing: 0.1, bend: 0.5 }], face: { eyes: 1, brow: 0.6 * Math.sin(t * 1.7 + i), open: 0.35 * Math.abs(Math.sin(t * 6 + i * 2)), look: [-0.4 * Math.sign(x), -0.1] } }}><CoatSkirt /></Toy>)}<Dial at={[0, 0.42, 0.5]} r={0.24} s={snap(t)} face look={[Math.sin(t * 1.2), 0]} /></Studio>
      <Tag p={[-0.82, 1.62, 0.1]} view={V} dy={-112} dx={-10} on={Math.min(1.05, pop(t, T.dis.start + 0.3))} bg="#FBDDB8" size={36}>ուղեղը լցնում է</Tag><Tag p={[0, 1.62, -0.2]} view={V} dy={-196} on={Math.min(1.05, pop(t, T.att))} bg="#D3E1F8" size={38}>ուշադրություն</Tag><Tag p={[0.82, 1.62, 0.1]} view={V} dy={-112} dx={10} on={Math.min(1.05, pop(t, T.mem))} bg="#D9F2E0" size={38}>հիշողություն</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Room], [T.tr.start - 0.05, Two], [T.why.start - 0.05, Line], [T.mea.start - 0.05, Measure], [T.blu.start - 0.05, Blur], [T.the.start - 0.05, Strip], [T.dis.start - 0.05, Dispute], [T.clo.start - 0.05, Room]], "Ժամացույցը|կանգնե՞լ էր", "Միայն քեզ|երկար թվաց", { size: 88 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.jump + 0.1, name: "swish" }, { t: T.stood, name: "pop" }, { t: T.ticks, name: "ding" }, { t: T.glides, name: "thud" }, { t: T.ten, name: "pop" }, { t: T.just, name: "chime" }, { t: T.num, name: "swish" }, { t: T.full, name: "pluck1" }, { t: T.v08, name: "pluck2" }, { t: T.smear, name: "whoosh" }, { t: T.fill, name: "swish" }, { t: T.early, name: "ding" }, { t: T.att, name: "pop" }, { t: T.mem, name: "pop" }, { t: T.late, name: "chime" }];
};
export const FIRST_SECOND: StudioDef = { id: "FirstSecond3D", short: "first_second", page: ["#F6E4CF", "#EBD3B8"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
