// "Can a shock wake a stopped heart?" (defibrillator): films shock a flat line; in truth the shock silences chaos, so that the heart can start by itself.
// One course of rhythm over the whole video (`courseOf`) drives the monitor, the heart, its cells and the blood; the rowing boat tells the same story: rowers = cells, drummer = the node, megaphone = the shock.
// Colours: red = the heart, its cells and its line, gold = the one who gives the rhythm, blue = the shock, green = the public device.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/defibrillator.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { INKY, RBox, Seg, Studio, Tag, Tube, clay, gloss, metal, shotAt, walk } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Aed, Boat, Cabinet, CellHeart, Clapper, Current, DARK, GOLD, HeartToy, Lake, Megaphone, Monitor, Paddle, RED, SAFE, SHOCK, Sign, Trace, nowOf, pumped } from "./parts/defib";
import type { Course, Stroke } from "./parts/defib";
import { Copies, Folk } from "./parts/folk";
import { once } from "./parts/merge";
import { withFont } from "./parts/paint";
import { Person, palm, sit } from "./parts/person";
import { Clock, Tick } from "./parts/things";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  zap1: S.at("hook", "հոսանք", 0), beat1: S.at("hook", "սիրտը", 0), films: S.at("hook", "Ֆիլմերում"), no: S.at("hook", "իրականում"), def: S.at("hook", "Դեֆիբրիլյատորը"), zap2: S.at("hook", "միացնում"), it: S.at("hook", "Այն"), zap3: S.at("hook", "լռեցնում"), but: S.at("hook", "Բայց"),
  boa: S.beat("boat"), cells: S.at("boat", "բջիջները", 0), rhythm: S.at("boat", "ռիթմ", 0), others: S.at("boat", "մյուսները"), goes: S.at("boat", "առաջ"), heart: S.at("boat", "Սրտում"), node: S.at("boat", "հանգույց"), squeeze: S.at("boat", "սեղմվում"), blood: S.at("boat", "արյունը"),
  cha: S.beat("chaos"), mixed: S.at("chaos", "խառնվում"), oars: S.at("chaos", "թիակները"), stays: S.at("chaos", "տեղից"), quiver: S.at("chaos", "Սիրտն"), noBlood: S.at("chaos", "արյուն"), man: S.at("chaos", "Մարդը"), faint: S.at("chaos", "կորցնում"), screen: S.at("chaos", "Էկրանին"), notFlat: S.at("chaos", "չկա"), waves: S.at("chaos", "խառը"),
  sho: S.beat("shock"), cur: S.at("shock", "Հոսանքն"), through: S.at("shock", "միջով"), silent: S.at("shock", "միանգամից") - 0.35, like: S.at("shock", "Ոնց"), shout: S.at("shock", "գոռա"), stop: S.at("shock", "Կանգնե"), quiet: S.at("shock", "Այդ"), node2: S.at("shock", "հանգույցը"), join: S.at("shock", "միանում"), self: S.at("shock", "սիրտն"), starts: S.at("shock", "սկսում"), always: S.at("shock", "Միշտ"), job: S.at("shock", "գործը"),
  fla: S.beat("flat"), shout2: S.at("flat", "Գոռաս"), stop2: S.at("flat", "Կանգնե"), changes: S.at("flat", "կփոխվի"), why: S.at("flat", "Դրա"), dont: S.at("flat", "չեն", 0), give: S.at("flat", "Բայց"), press: S.at("flat", "սեղմում"), adr: S.at("flat", "ադրենալին"), cause: S.at("flat", "պատճառն"),
  sur: S.beat("survey"), n170: S.at("survey", "170"), three: S.at("survey", "երեք"), asked: S.at("survey", "հարցրել"), half: S.at("survey", "Կեսից"), flatPick: S.at("survey", "ուղիղ"), more: S.at("survey", "Ու"), tv: S.at("survey", "Ու") + 0.8, often: S.at("survey", "հաճախ"),
  str: S.beat("street"), street: S.at("street", "Փողոցի"), yer: S.at("street", "Երևանի"), on: S.at("street", "Միացնում"), voice: S.at("street", "ձայնով"), reads: S.at("street", "Սրտի"), ifNot: S.at("street", "եթե"), doesnt: S.at("street", "ուղղակի"),
  hel: S.beat("help"), fallen: S.at("help", "ընկել"), breath: S.at("help", "շնչում"), n103: S.at("help", "103"), chest: S.at("help", "Սեղմիր"), two: S.at("help", "վայրկյանում"), send: S.at("help", "Մեկին"), wait: S.at("help", "բայց"), minute: S.at("help", "Ամեն"),
  clo: S.beat("closing"), silences: S.at("closing", "լռեցնում"), itself: S.at("closing", "ինքը"), begin: S.at("closing", "սկսի"),
  end: S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6,
});
type Tm = ReturnType<typeof times>;
type P = { t: number; T: Tm };
const PER = 1.3; // a stroke of the crew and a beat of the heart

const courseOf = (T: Tm): Course => once(`course${T.end}`, () => [
  { at: -9, m: "flat" }, { at: T.zap1 + 0.1, m: "zap" }, { at: T.beat1 - 0.1, m: "beat", per: 0.85 }, { at: T.no, m: "flat" }, { at: T.zap2 + 0.15, m: "zap" }, { at: T.zap2 + 0.45, m: "flat" }, { at: T.it, m: "chaos" }, { at: T.zap3 + 0.1, m: "zap" }, { at: T.zap3 + 0.4, m: "flat" },
  { at: T.boa.start - 0.05, m: "beat", per: PER }, { at: T.mixed, m: "chaos" }, { at: T.through, m: "zap" }, { at: T.through + 0.45, m: "flat" }, { at: T.node2, m: "beat", per: PER },
  { at: T.fla.start - 0.05, m: "flat" }, { at: T.street, m: "chaos" }, { at: T.ifNot - 0.2, m: "flat" }, { at: T.hel.start, m: "chaos" }, { at: T.silences + 0.1, m: "zap" }, { at: T.silences + 0.45, m: "flat" }, { at: T.itself, m: "beat", per: 0.85 },
] as Course);

// ---------------------------------------------------------------- the first picture: monitor, heart, two paddles
const Room: React.FC = () => <mesh position={[0, 6, -1.9]} receiveShadow material={clay("#BFDCDD", { rough: 0.9 })}><planeGeometry args={[30, 12]} /></mesh>;
const zapOf = (C: Course, t: number) => { const N = nowOf(C, t); return N.m === "zap" ? 1 : 0; };
type HeroP = { t: number; C: Course; cam: ReturnType<typeof shotAt>; away?: number; press?: number; children?: React.ReactNode };
const Hero: React.FC<HeroP> = ({ t, C, cam, away = 0, press = 0, children }) => {
  const z = zapOf(C, t), px = 1.36 + 2.2 * away - 0.2 * press;
  return (
    <Studio view={cam} at={[0, 1.4, 0]} area={4} fog={[9, 24]}>
      <Room />
      <Monitor C={C} t={t} at={[0, 2.62, -0.75]} w={3.3} h={1.32} />
      <RBox at={[0, 1.7, -1.0]} size={[0.24, 3.4, 0.16]} r={0.05} mat={clay("#DCE0E6")} />
      <HeartToy C={C} t={t} at={[0, 1.02, 0]} s={0.98} />
      <mesh position={[0, 0.06, 0]} material={clay("#FFF3DF")} castShadow receiveShadow><cylinderGeometry args={[0.62, 0.7, 0.12, 48]} /></mesh>
      {away < 0.98 ? <>{([-1, 1] as const).map((d) => <Paddle key={d} side={d} at={[d * px, 0.98, 0.15]} hot={z} />)}<Current a={[-px + 0.05, 1, 0.3]} b={[px - 0.05, 1, 0.3]} t={t} on={z} /></> : null}
      {children}
    </Studio>
  );
};
const HERO = { c: [0, 1.74, 0] as V3, h: 3.75 };
const near = (t: number, a: number) => ramp(t, a - 0.45, 0.35) * (1 - ramp(t, a + 0.4, 0.5));
const Hook: React.FC<P> = ({ t, T }) => {
  const C = courseOf(T), cam = shotAt(t, [{ at: 0, ...HERO, yaw: -0.1, pitch: 0.07 }, { at: 0.3, dur: 7, ...HERO, h: 3.6, yaw: 0.12, pitch: 0.07 }, { at: T.but, dur: 2.2, c: [0, 1.7, 0], h: 3.45, yaw: 0, pitch: 0.07 }]);
  const cl = ramp(t, T.films - 0.15, 0.35) * (1 - ramp(t, T.no + 0.9, 0.35)), clap = ramp(t, T.films + 0.5, 0.12);
  return (
    <>
      <Hero t={t} C={C} cam={cam} press={near(t, T.zap1 + 0.1) + near(t, T.zap2 + 0.15) + near(t, T.zap3 + 0.1)}>
        {cl > 0.01 ? <Clapper at={[0.05, 0.86, 1.15]} rot={[-0.05, 0.08, 0.05]} s={1.02 * cl} open={1 - clap}><group position={[0, -0.42, 0.05]} scale={0.8}>{t > T.no ? <>{[0.78, -0.78].map((a) => <RBox key={a} at={[0, 0, 0]} size={[0.62, 0.09, 0.04]} r={0.02} rot={[0, 0, a]} mat={clay("#FF4D63", { emissive: "#FF4D63", glow: 0.4 })} />)}</> : <Trace C={C} t={t} w={1.15} amp={0.3} r={0.02} color="#FFFFFF" secs={2} />}</group></Clapper> : null}
      </Hero>
      <Tag x={790} y={820} on={pop(t, T.but + 0.25)} bg="#FFD43B" size={96}>?</Tag>
    </>
  );
};
const Back: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...HERO, h: 3.6, yaw: 0.12, pitch: 0.07 }, { at: T.self, dur: 6, ...HERO, h: 3.35, yaw: -0.1, pitch: 0.07 }]);
  return <><Hero t={t} C={courseOf(T)} cam={cam} away={ramp(t, T.self + 0.1, 0.9)} /><Tag x={540} y={270} on={pop(t, T.always + 0.1)} bg="#FFFFFF" size={52}>միշտ չի ստացվում</Tag></>;
};
const NoShock: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...HERO, h: 3.6, yaw: -0.12, pitch: 0.07 }, { at: T.why, dur: 3, ...HERO, h: 3.45, yaw: 0.06, pitch: 0.07 }]);
  return <><Hero t={t} C={courseOf(T)} cam={cam} away={ramp(t, T.dont - 0.1, 0.8)} /><Tag x={540} y={270} on={pop(t, T.why + 0.5)} bg="#FFFFFF" size={52}>հոսանք չեն տալիս</Tag></>;
};
const Close: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...HERO, h: 3.6, yaw: 0.1, pitch: 0.07 }, { at: T.clo.start, dur: 5, ...HERO, yaw: -0.08, pitch: 0.07 }]);
  return <Hero t={t} C={courseOf(T)} cam={cam} press={near(t, T.silences + 0.1)} away={0.25 * ramp(t, T.silences + 0.8, 0.7)} />;
};

// ---------------------------------------------------------------- the boat
const LAKE = { bg: undefined, fog: [9, 26] as [number, number], fogColor: "#DDF0F4" };
const runOf = (C: Course, t: number, t0: number) => { let lin = 0; C.forEach((c, i) => { if (c.m === "beat") lin += Math.max(0, Math.min(t, C[i + 1]?.at ?? 1e9) - Math.max(c.at, t0)) / (c.per ?? 1); }); return 1.5 * (0.5 * lin + 0.5 * (pumped(C, t) - pumped(C, t0))); };
const BoatIn: React.FC<P> = ({ t, T }) => {
  const C = courseOf(T), N = nowOf(C, t);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.7, 0], h: 5.4, yaw: -0.75, pitch: 0.24 }, { at: T.boa.start, dur: 5, c: [-0.1, 0.72, 0], h: 4.7, yaw: -0.55, pitch: 0.20 }, { at: T.rhythm - 0.6, dur: 1.4, c: [-1.0, 0.7, 0], h: 3.2, yaw: -0.3, pitch: 0.14 }, { at: T.others, dur: 1.6, c: [0, 0.7, 0], h: 4.9, yaw: -0.6, pitch: 0.22 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={4.2} floor={false} {...LAKE}><Lake t={t} run={runOf(C, t, T.boa.start)} /><Boat t={t} drum={N.u} crew={() => ({ u: N.u })} /></Studio>
      <Tag p={[-1.98, 1.2, 0]} view={cam} dy={-60} on={pop(t, T.rhythm) * (1 - ramp(t, T.others + 0.2, 0.25))} bg={GOLD} size={54}>ռիթմ</Tag>
      <Tag x={540} y={270} on={pop(t, T.cells) * (1 - ramp(t, T.rhythm - 0.5, 0.2))} bg="#FFFFFF" size={52}>թիավարող = բջիջ</Tag>
    </>
  );
};
const wildU = (t: number, i: number) => { const x = t * (0.62 + 0.17 * i) + 0.31 * i + 0.12 * Math.sin(t * 2.3 + i * 2); return x - Math.floor(x); };
const BoatWild: React.FC<P> = ({ t, T }) => {
  const C = courseOf(T), N = nowOf(C, t), k = t >= T.mixed;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.7, 0], h: 4.9, yaw: -0.6, pitch: 0.22 }, { at: T.cha.start, dur: 3, c: [0.1, 0.72, 0], h: 4.7, yaw: -0.35, pitch: 0.26 }, { at: T.oars - 0.5, dur: 1.2, c: [0.5, 0.65, 0.2], h: 3.3, yaw: -0.2, pitch: 0.32 }, { at: T.stays - 0.4, dur: 1.4, c: [0, 0.7, 0], h: 5.0, yaw: -0.6, pitch: 0.24 }]);
  return (
    <Studio view={cam} at={[0, 0.5, 0]} area={4.2} floor={false} {...LAKE}>
      <Lake t={t} run={runOf(C, t, T.cha.start)} />
      <Boat t={t} drum={k ? wildU(t, 5) : N.u} roll={k ? 0.09 * Math.sin(t * 5.3) * ramp(t, T.mixed, 0.8) : 0} yaw={k ? 0.05 * Math.sin(t * 2.1) : 0} look={k ? 0.5 * Math.sin(t * 4) : 0} crew={(i): Stroke => k ? { u: wildU(t, i), worry: 1 } : { u: N.u }} />
    </Studio>
  );
};
const BoatShout: React.FC<P> = ({ t, T }) => {
  const C = courseOf(T), N = nowOf(C, t), hush = T.stop + 0.1, wake = T.node2;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 5.4, yaw: -0.5, pitch: 0.20 }, { at: T.quiet, dur: 2.2, c: [-0.8, 0.75, 0], h: 3.8, yaw: -0.35, pitch: 0.16 }, { at: T.join - 0.3, dur: 1.6, c: [0, 0.75, 0], h: 4.8, yaw: -0.6, pitch: 0.22 }]);
  const crew = (i: number): Stroke => { if (t < hush) return { u: wildU(t, i), worry: 1 }; const go = T.join + 0.35 * i - 0.2; return t < go ? { up: ramp(t, hush, 0.25) * (1 - ramp(t, go - 0.4, 0.4)) } : { u: N.u }; };
  const mg = ramp(t, T.like, 0.5) * (1 - ramp(t, T.quiet + 0.2, 0.5));
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={4.2} floor={false} {...LAKE}>
        <Lake t={t} run={runOf(C, t, wake)} />
        <Boat t={t} drum={t < hush ? wildU(t, 5) : t < wake ? undefined : N.u} roll={t < hush ? 0.08 * Math.sin(t * 5.3) : 0.08 * Math.sin(t * 4) * Math.exp(-(t - hush) * 2)} crew={crew} />
        {mg > 0.01 ? <Megaphone at={[-2.35 - 1.6 * (1 - mg), 2.35, -0.2]} rot={[0, 0, -0.42]} s={1.15} loud={t - T.stop} /> : null}
      </Studio>
      <Tag x={620} y={440} on={pop(t, T.stop) * (1 - ramp(t, T.quiet, 0.25))} bg={SHOCK} line={SHOCK} ink="#fff" size={72}>Կանգնե՛ք</Tag>
      <Tag p={[-1.98, 1.2, 0]} view={cam} dy={-60} on={pop(t, T.node2 + 0.1) * (1 - ramp(t, T.join + 1.2, 0.25))} bg={GOLD} size={54}>ռիթմ</Tag>
    </>
  );
};
const BoatFlat: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.75, 0], h: 4.9, yaw: -0.55, pitch: 0.22 }, { at: T.fla.start, dur: 3.4, c: [0, 0.7, 0], h: 4.3, yaw: -0.35, pitch: 0.18 }, { at: T.shout2 - 0.3, dur: 1, c: [0, 0.95, 0], h: 5.2, yaw: -0.5, pitch: 0.20 }]);
  const mg = ramp(t, T.shout2 - 0.1, 0.5);
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={4.2} floor={false} {...LAKE}>
        <Lake t={t} run={0} /><Boat t={t} asleep={1} crew={() => ({ slump: 1 })} />
        {mg > 0.01 ? <Megaphone at={[-2.35 - 1.6 * (1 - mg), 2.35, -0.2]} rot={[0, 0, -0.42]} s={1.15} loud={t - T.stop2} /> : null}
      </Studio>
      <Tag x={620} y={440} on={pop(t, T.stop2) * (1 - ramp(t, T.changes - 0.1, 0.25))} bg={SHOCK} line={SHOCK} ink="#fff" size={72}>Կանգնե՛ք</Tag>
      <Tag x={640} y={440} on={pop(t, T.changes + 0.15)} bg="#FFFFFF" size={96}>?</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the same heart, made of cells
const CELL = { c: [0.15, 0.6, 0] as V3, h: 4.15 };
const CellRoom: React.FC<{ t: number; C: Course; cam: ReturnType<typeof shotAt>; vessel?: boolean; children?: React.ReactNode }> = ({ t, C, cam, vessel = true, children }) => (
  <Studio view={cam} at={[0, 0.4, 0]} area={4} floorY={-2.2} fog={[9, 24]}>
    <mesh position={[0, 5.8, -1.6]} receiveShadow material={clay("#F6DCD6", { rough: 0.9 })}><planeGeometry args={[30, 16]} /></mesh>
    <CellHeart C={C} t={t} at={[-0.05, 1.05, 0]} s={1.05} vessel={vessel} />
    <Monitor C={C} t={t} at={[0, -0.78, 0.1]} w={3.2} h={0.7} amp={0.75} y={-0.08} />
    {children}
  </Studio>
);
const CellsBeat: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...CELL, yaw: 0.2, pitch: 0.05 }, { at: T.heart, dur: 3, c: [0.02, 0.62, 0], h: 3.85, yaw: 0.08, pitch: 0.05 }, { at: T.squeeze, dur: 3, ...CELL, yaw: -0.15, pitch: 0.05 }]);
  return <><CellRoom t={t} C={courseOf(T)} cam={cam} /><Tag p={[-0.7, 1.7, 0.5]} view={cam} dx={-30} dy={-90} on={pop(t, T.node) * (1 - ramp(t, T.squeeze + 0.5, 0.25))} bg={GOLD} size={54}>հանգույց</Tag></>;
};
const CellsWild: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...CELL, yaw: -0.15, pitch: 0.05 }, { at: T.quiver, dur: 4, ...CELL, h: 4.05, yaw: 0.15, pitch: 0.05 }]);
  return <><CellRoom t={t} C={courseOf(T)} cam={cam} /><Tag x={540} y={270} on={pop(t, T.noBlood)} bg="#FFFFFF" size={52}>արյունը կանգնած է</Tag></>;
};
const CellsShock: React.FC<P> = ({ t, T }) => {
  const C = courseOf(T), z = zapOf(C, t), inn = ramp(t, T.sho.start + 0.6, 1.1), px = 1.62 + 1.8 * (1 - inn);
  const cam = shotAt(t, [{ at: 0, ...CELL, yaw: 0.12, pitch: 0.05 }, { at: T.sho.start, dur: 5, ...CELL, yaw: -0.08, pitch: 0.05 }]);
  return (
    <>
      <CellRoom t={t} C={C} cam={cam} vessel={false}>
        {([-1, 1] as const).map((d) => <Paddle key={d} side={d} at={[d * px - 0.05, 0.95, 0.1]} hot={z} />)}
        <Current a={[-px, 0.95, 0.75]} b={[px - 0.1, 0.95, 0.75]} t={t} on={z} n={4} r={0.026} />
      </CellRoom>
      <Tag x={540} y={270} on={pop(t, T.silent)} bg="#FFFFFF" size={56}>լռություն</Tag>
    </>
  );
};

// ---------------------------------------------------------------- people
const MAN: ToyLook = { top: "#3E8E9E", legs: "#4A5578", hair: "#3B2C28", style: "short", logo: false };
const HELPER: ToyLook = { top: "#E98A3A", legs: "#3E4A66", hair: "#5A3A2A", style: "bun", logo: false };
const CALLER: ToyLook = { top: "#8E5BC0", legs: "#4A5578", hair: "#2C2430", style: "short", logo: false };
const LIE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
const out = (o: ToyPose = {}): ToyPose => ({ feet: [{ p: [-0.13, 0.02, 0.02], pitch: 0 }, { p: [0.13, 0.02, 0.02], pitch: 0 }], arms: [{ to: [-0.36, 0.78, 0.02], pole: [-1, 0, -0.4] }, { to: [0.36, 0.78, 0.02], pole: [1, 0, -0.4] }], head: { roll: 0.12 }, face: { eyes: 0, smile: 0 }, ...o });
/** on the back along x, the head at +x; `x` is where the feet are */
const Lying: React.FC<{ x: number; z?: number; push?: number }> = ({ x, z = 0, push = 0 }) => <group position={[x, 0.135 - 0.02 * push, z]} quaternion={LIE}><Person at={[0, 0, 0]} yaw={0} look={MAN} pose={out()} /></group>;
const pressing = (k: number): ToyPose => ({ hip: -0.42, lean: 0.62 + 0.05 * k, feet: [{ p: [-0.12, 0.05, -0.3], pitch: 0.9 }, { p: [0.12, 0.05, -0.3], pitch: 0.9 }], arms: [{ to: [-0.025, 0.36 - 0.05 * k, 0.4], pole: [-1, 0, 0.2] }, { to: [0.025, 0.385 - 0.05 * k, 0.4], pole: [1, 0, 0.2] }], head: { pitch: -0.1 }, face: { brow: 0, worry: 0.3, open: 0.3, eyes: 1 } });
const pushAt = (t: number) => Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.83), 1.5); // 110 a minute
const Ground: React.FC<{ color?: string }> = ({ color = "#CFE3E0" }) => <mesh position={[0, 6, -3]} material={clay(color, { rough: 0.9 })} receiveShadow><planeGeometry args={[30, 12]} /></mesh>;
const Faint: React.FC<P> = ({ t, T }) => {
  const a = ramp(t, T.man + 0.3, 1.0), f = clamp01((t - T.faint) / 0.85), k = f * f, b = Math.max(0, t - T.faint - 0.85), q = new THREE.Quaternion().slerp(LIE, k * (1 - (b > 0 ? 0.05 * Math.exp(-b * 6) * Math.abs(Math.sin(b * 14)) : 0)));
  const cam = shotAt(t, [{ at: 0, c: [0.1, 0.9, 0], h: 2.6, yaw: 0.05, pitch: 0.12 }, { at: T.faint, dur: 1.1, c: [0.68, 0.42, 0], h: 2.1, yaw: 0, pitch: 0.24 }]);
  const sway = 0.06 * a * Math.sin(t * 4) * (1 - f);
  const pose: ToyPose = f > 0 ? out({ arms: [{ to: [-0.3, 0.85, 0.12], pole: [-1, 0, -0.4] }, { to: [0.3, 0.8, 0.12], pole: [1, 0, -0.4] }], face: { eyes: f > 0.3 ? 0 : 0.4, smile: -0.1 } }) : { side: sway, arms: [{ to: [0.03, 1.12, 0.2], pole: [-1, -0.4, 0] }, { to: [0.32, 0.95, 0.15], pole: [1, -0.4, 0] }], head: { roll: 0.2 * a, pitch: 0.15 * a }, face: { worry: 1, smile: -0.3, eyes: 1 - 0.55 * a } };
  return <Studio view={cam} at={[0.4, 0.5, 0]} area={3} fog={[8, 20]}><Ground color="#D9E6DF" /><group position={[-0.1, 0.13 * k, 0]} quaternion={q}><group rotation={[0, 0.35 * (1 - k), 0]}><Person at={[0, 0, 0]} yaw={0} look={MAN} pose={pose} /></group></group></Studio>;
};
const FLATC: Course = [{ at: -99, m: "flat" }], WILDC: Course = [{ at: -99, m: "chaos" }], NORMC: Course = [{ at: -99, m: "beat", per: 1 }];
const Cross: React.FC<{ at: V3; s: number }> = ({ at, s }) => s <= 0.02 ? null : <group position={at} scale={s}>{[0.785, -0.785].map((a) => <RBox key={a} at={[0, 0, 0]} size={[0.52, 0.1, 0.07]} r={0.03} rot={[0, 0, a]} mat={gloss("#8E8A99")} />)}</group>;
const Screens: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.75, 0], h: 3.9, yaw: -0.14, pitch: 0.05 }, { at: T.screen, dur: 5, c: [0, 1.75, 0], h: 3.7, yaw: 0.1, pitch: 0.05 }]);
  const no = pop(t, T.notFlat), w = pop(t, T.waves - 0.15);
  return (
    <Studio view={cam} at={[0, 1.6, 0]} area={4} fog={[9, 24]}><Room />
      <RBox at={[0, 1.7, -0.5]} size={[0.24, 3.4, 0.16]} r={0.05} mat={clay("#DCE0E6")} />
      <Monitor C={FLATC} t={t} at={[0, 2.62, 0]} w={3.1} h={1.15} /><Cross at={[1.62, 3.2, 0.2]} s={1.2 * no} />
      <group scale={[1, 1, 1]} position={[0, 1.1, 0.02]}>{w > 0.02 ? <group scale={Math.min(1.05, w)}><Monitor C={WILDC} t={t} w={3.1} h={1.15} /></group> : null}</group><Tick at={[1.62, 1.68, 0.25]} s={2.2 * pop(t, T.waves + 0.35)} />
    </Studio>
  );
};
const Syringe: React.FC<{ at: V3; s: number; k: number }> = ({ at, s, k }) => s <= 0.02 ? null : (
  <group position={at} scale={s} rotation={[0, 0, 0.7]}>
    <Seg a={[0, -0.3, 0]} b={[0, 0.24, 0]} r={0.085} mat={clay("#DDEFF5", { opacity: 0.55, rough: 0.1 })} /><Seg a={[0, -0.28, 0]} b={[0, lerp(0.16, -0.16, k), 0]} r={0.065} mat={gloss(GOLD)} />
    <Seg a={[0, lerp(0.18, -0.14, k), 0]} b={[0, lerp(0.5, 0.3, k), 0]} r={0.025} mat={clay("#FFFFFF")} /><RBox at={[0, lerp(0.5, 0.3, k), 0]} size={[0.2, 0.035, 0.1]} r={0.012} mat={clay("#FFFFFF")} /><RBox at={[0, 0.26, 0]} size={[0.3, 0.035, 0.1]} r={0.012} mat={clay("#FFFFFF")} /><Seg a={[0, -0.36, 0]} b={[0, -0.72, 0]} r={0.012} mat={metal()} />
  </group>
);
const Lens: React.FC<{ at: V3; s: number }> = ({ at, s }) => s <= 0.02 ? null : (
  <group position={at} scale={s} rotation={[0, 0, 0.6]}><mesh material={metal("#C9A24B")} castShadow><torusGeometry args={[0.24, 0.035, 14, 44]} /></mesh><mesh material={clay("#DDF3FA", { opacity: 0.45, rough: 0.05, coat: 1 })}><circleGeometry args={[0.24, 40]} /></mesh><Seg a={[0, -0.27, 0]} b={[0, -0.62, 0]} r={0.045} mat={clay(INKY.dark)} /></group>
);
const NotGiveUp: React.FC<P> = ({ t, T }) => {
  const k = pushAt(t), cam = shotAt(t, [{ at: 0, c: [0, 0.75, 0], h: 2.7, yaw: 0.12, pitch: 0.2 }, { at: T.give, dur: 6, c: [0, 0.85, 0], h: 2.6, yaw: -0.08, pitch: 0.16 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={3} fog={[8, 20]}><Ground /><Lying x={-1.12} push={k} /><Person at={[0.02, 0, -0.42]} yaw={0} look={{ top: "#2FA39A", legs: "#2FA39A", hair: "#3B2C28", style: "short", logo: false }} pose={pressing(k)} />
        <Syringe at={[-0.85, 1.42, 0]} s={pop(t, T.adr)} k={ramp(t, T.adr + 0.5, 0.9)} /><Lens at={[0.8 + 0.05 * Math.sin(t * 3), 1.5 + 0.03 * Math.cos(t * 3), 0]} s={1.1 * pop(t, T.cause)} />
      </Studio>
      <Tag p={[-0.85, 1.42, 0]} view={cam} dy={-150} on={pop(t, T.adr + 0.1)} bg="#FFFFFF" size={48}>ադրենալին</Tag>
      <Tag p={[0.8, 1.5, 0]} view={cam} dy={-130} on={pop(t, T.cause + 0.1)} bg="#FFFFFF" size={48}>պատճառը</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the survey: 170 people, three cards
const crowd = once("dcrowd", () => Array.from({ length: 170 }, (_, i) => { const row = Math.floor(i / 17), c = i % 17; return { x: (c - 8) * 0.44 + (row % 2 ? 0.2 : 0) + 0.1 * (random(`qx${i}`) - 0.5), z: 0.9 - row * 0.5 + 0.1 * (random(`qz${i}`) - 0.5), s: 0.72, yaw: Math.PI + 0.3 * (random(`qy${i}`) - 0.5), id: 700 + i }; }));
const Survey: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.7, -2], h: 6.6, yaw: 0.05, pitch: 0.36 }, { at: T.sur.start, dur: 6, c: [0, 1.95, -2.4], h: 5.9, yaw: -0.05, pitch: 0.3 }]);
  const cards: [Course, number, number][] = [[NORMC, -1.85, 0], [WILDC, 0, 0.35], [FLATC, 1.85, 0.7]];
  const pick = (i: number) => random(`pick${i}`) < 0.56, hop = (i: number) => t < T.half || !pick(i) ? 0 : 0.42 * Math.max(0, Math.sin((t - T.half - 0.5 * random(`hp${i}`)) * 6)) * (1 - ramp(t, T.flatPick + 1.3, 0.8));
  const sel = pop(t, T.flatPick - 0.1);
  return (
    <>
      <Studio view={cam} at={[0, 1, -2]} area={7} fog={[14, 36]}>
        <mesh position={[0, 9, -6.2]} receiveShadow material={clay("#C9D5EE", { rough: 0.9 })}><planeGeometry args={[40, 18]} /></mesh>
        <Folk people={crowd} hop={hop} />
        {cards.map(([C, x, d], i) => { const k = pop(t, T.three + d - 0.2); return k <= 0.02 ? null : <group key={i} position={[x, 3.25, -4.6]} scale={Math.min(1.08, k) * (i === 2 ? 1 + 0.12 * Math.min(1, sel) : 1)}><Monitor C={C} t={t} w={1.55} h={1.15} secs={2.2} amp={0.6} />{i === 2 && sel > 0.02 ? <RBox at={[0, 0, -0.16]} size={[1.95, 1.55, 0.14]} r={0.07} mat={clay(SHOCK, { emissive: SHOCK, glow: 0.3 })} /> : null}</group>; })}
        <Cross at={[1.85, 3.25, -4.45]} s={2 * pop(t, T.flatPick + 0.4)} /><Tick at={[0, 3.98, -4.4]} s={3.4 * pop(t, T.flatPick + 0.6)} />
      </Studio>
      <Tag x={540} y={270} on={pop(t, T.n170) * (1 - ramp(t, T.asked - 0.3, 0.2))} bg="#FFFFFF" size={56}>170 ուսանող</Tag>
      <Tag x={540} y={270} on={pop(t, T.asked) * (1 - ramp(t, T.half - 0.2, 0.2))} bg="#FFFFFF" size={56}>որի՞ն է հոսանք պետք</Tag>
      <Tag x={760} y={300} on={pop(t, T.half + 0.1)} bg={SHOCK} line={SHOCK} ink="#fff" size={56}>կեսից ավելին</Tag>
    </>
  );
};
const Tv: React.FC<P> = ({ t, T }) => {
  const u = ((t - T.tv + 0.4) % 2.3 + 2.3) % 2.3, n = Math.floor((t - T.tv + 0.4) / 2.3), base = T.tv - 0.4 + n * 2.3;
  const C: Course = [{ at: -99, m: "flat" }, { at: base + 0.9, m: "zap" }, { at: base + 1.2, m: "beat", per: 0.55 }];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.25, 0], h: 3.2, yaw: 0.16, pitch: 0.12 }, { at: T.tv, dur: 6, c: [0, 1.25, 0], h: 2.9, yaw: -0.1, pitch: 0.12 }]);
  const z = u > 0.9 && u < 1.2 ? 1 : 0, pose = sit({ arms: [{ to: [-0.1, 0.75, 0.32], pole: [-1, -0.4, 0] }, { to: [0.12, 0.72 + 0.25 * during(t % 2.3, 0.2, 0.9, 0.25), 0.28], pole: [1, -0.3, 0] }], head: { pitch: -0.12 } });
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={3.4} fog={[8, 20]}>
        <mesh position={[0, 6, -1.7]} receiveShadow material={clay("#D8CFEA", { rough: 0.9 })}><planeGeometry args={[30, 12]} /></mesh>
        <RBox at={[0, 0.3, -1.2]} size={[2.7, 0.6, 0.5]} r={0.05} mat={clay("#B98352")} />
        <RBox at={[0, 1.55, -1.2]} size={[2.8, 1.7, 0.16]} r={0.07} mat={gloss("#2B2730")} /><RBox at={[0, 1.55, -1.115]} size={[2.6, 1.5, 0.02]} r={0.02} mat={clay("#CFE6EE", { emissive: "#CFE6EE", glow: 0.25 })} />
        <group position={[0, 1.55, -1.05]} scale={[1, 1, 0.35]}><Trace C={C} t={t} w={2.3} amp={0.26} at={[0, 0.42, 0]} r={0.022} secs={1.9} /><HeartToy C={C} t={t} at={[0, -0.32, 0.1]} s={0.42} />{([-1, 1] as const).map((d) => <group key={d} position={[d * (0.62 - 0.12 * z), -0.3, 0.1]} scale={0.42}><Paddle side={d} at={[0, 0, 0]} hot={z} /></group>)}<Current a={[-0.45, -0.3, 0.4]} b={[0.45, -0.3, 0.4]} t={t} on={z} r={0.012} /></group>
        <group position={[-0.72, 0, 0]}><RBox at={[0, 0.27, 0.62]} size={[1.6, 0.42, 0.7]} r={0.1} mat={clay("#E98A3A", { rough: 0.8 })} /><RBox at={[0, 0.5, 0.98]} size={[1.6, 0.6, 0.18]} r={0.08} mat={clay("#E07C2C", { rough: 0.8 })} />
        <Person at={[0, 0, 0.62]} yaw={Math.PI} look={HELPER} pose={pose} /></group>
      </Studio>
      <Tag x={540} y={270} on={pop(t, T.often)} bg="#FFFFFF" size={50}>շատ սերիալ՝ հաճախ սխալ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the public device
const stones = once("dtuff", () => { const a: { p: V3; s: V3; c: string }[] = []; for (let r = 0; r < 9; r++) for (let c = -7; c < 8; c++) a.push({ p: [c * 0.82 + (r % 2 ? 0.41 : 0), 0.24 + r * 0.46, -0.5], s: [0.8, 0.44, 0.16], c: ["#E3B59C", "#DDA98F", "#E8C0A9", "#D79F86"][Math.floor(random(`tf${r}|${c}`) * 4)] }); return a; });
const box = () => once("dbox", () => new THREE.BoxGeometry(1, 1, 1));
const Street: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.15, 0], h: 2.9, yaw: 0.25, pitch: 0.06 }, { at: T.str.start, dur: 4, c: [0.15, 1.2, 0], h: 2.6, yaw: 0.05, pitch: 0.06 }, { at: T.street, dur: 3, c: [0.22, 1.12, 0], h: 2.4, yaw: -0.12, pitch: 0.06 }]);
  const k = ramp(t, T.str.start - 0.1, 2.2, (x) => x), stop = k >= 1, x = lerp(-2.4, -0.16, k), W = walk(k * 2.6);
  const pose: ToyPose = stop ? { arms: [{ to: [-0.22, 0.78, 0.06], pole: [-1, 0, -0.6] }, { to: [lerp(0.24, 0.2, ramp(t, T.street, 0.5)), lerp(0.8, 1.22, ramp(t, T.street, 0.5)), lerp(0.05, 0.4, ramp(t, T.street, 0.5))], pole: [1, -0.5, 0] }], head: { pitch: -0.05 }, face: { smile: 0.6, eyes: (t % 3) < 0.12 ? 0.1 : 1 } } : { ...W, face: { smile: 0.5 } };
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={3} fog={[8, 20]}>
        <Copies geo={box()} mat={clay("#FFFFFF", { rough: 0.9 })} items={stones} /><RBox at={[0, 0.05, -0.36]} size={[13, 0.1, 0.16]} r={0.02} mat={clay("#B9B2A8")} />
        <Cabinet at={[0.55, 1.18, -0.34]} C={FLATC} t={t} door={0} /><Sign at={[0.55, 1.82, -0.38]} s={1.05} />
        <Person at={[x, 0, 0.1]} yaw={stop ? lerp(1.57, 1.9, ramp(t, T.str.start + 2.1, 0.4)) : 1.57} look={HELPER} pose={pose} />
        {t > T.yer - 0.3 ? <Person at={[lerp(2.8, 1.5, ramp(t, T.yer - 0.3, 1.4, (q) => q)), 0, 0.35]} yaw={-1.57} look={CALLER} pose={t < T.yer + 1.1 ? { ...walk((t - T.yer) * 1.1), face: { smile: 0.4 } } : { face: { smile: 0.5 } }} /> : null}
      </Studio>
      <Tag x={540} y={270} on={pop(t, T.street + 0.2)} bg="#FFFFFF" size={56}>բոլորի համար</Tag>
    </>
  );
};
const Device: React.FC<P> = ({ t, T }) => {
  const C = courseOf(T), chaos = t < T.ifNot - 0.2, read = t > T.reads;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.7, yaw: 0.3, pitch: 0.1 }, { at: T.on, dur: 2, c: [0, 0.95, 0], h: 2.45, yaw: 0.12, pitch: 0.08 }, { at: T.reads - 0.2, dur: 6, c: [0, 0.98, 0], h: 2.2, yaw: -0.1, pitch: 0.06 }]);
  const lamp = read && chaos ? ramp(t, T.reads + 0.45, 0.2) * (0.7 + 0.3 * Math.sin(t * 9)) : 0;
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={3} fog={[8, 20]}>
        <Copies geo={box()} mat={clay("#FFFFFF", { rough: 0.9 })} items={stones.map((s) => ({ ...s, p: [s.p[0], s.p[1], -1.3] as V3 }))} />
        <RBox at={[0, 0.12, 0]} size={[2.6, 0.24, 1.2]} r={0.05} mat={clay("#E8DCCB", { rough: 0.8 })} />
        <Aed C={C} t={t} at={[0, 0.95, 0]} rot={[-0.12, 0, 0]} s={1.05} lamp={lamp} screen={read} say={t > T.voice - 0.2 && t < T.reads ? t - T.voice + 0.2 : -1} />
        {/* the leads run out of the picture, to the person */}
        {[0, 1].map((d) => <Tube key={d} name={`dlead${d}`} pts={[[0.55 + 0.1 * d, 0.4, 0.05], [0.72 + 0.1 * d, 0.3, 0.3], [1.05, 0.262, 0.32 + 0.16 * d], [1.34, 0.24, 0.36 + 0.14 * d], [1.7, 0.05, 0.4 + 0.12 * d], [2.6, 0.02, 0.45 + 0.1 * d]]} r={0.016} mat={clay(d ? "#FFFFFF" : RED)} />)}
      </Studio>
      <Tag x={400} y={300} on={pop(t, T.voice) * (1 - ramp(t, T.reads - 0.1, 0.2))} bg={SAFE} line={SAFE} ink="#fff" size={50}>Հեռացե՛ք մարդուց</Tag>
      <Tag x={540} y={270} on={pop(t, T.reads + 0.5) * (1 - ramp(t, T.ifNot - 0.2, 0.2))} bg={SHOCK} line={SHOCK} ink="#fff" size={54}>հոսանք պետք է</Tag>
      <Tag x={540} y={270} on={pop(t, T.ifNot + 0.2)} bg="#FFFFFF" size={54}>հոսանք պետք չէ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- what to do
const Call: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.8, 0], h: 2.8, yaw: -0.1, pitch: 0.18 }, { at: T.hel.start, dur: 5, c: [0, 0.85, 0], h: 2.55, yaw: 0.1, pitch: 0.16 }]);
  const ph = ramp(t, T.breath + 0.2, 0.5), look = ramp(t, T.hel.start + 0.3, 0.5);
  const kneel: ToyPose = { hip: -0.42, lean: lerp(0.3, 0.12, ph), feet: [{ p: [-0.12, 0.05, -0.3], pitch: 0.9 }, { p: [0.12, 0.05, -0.3], pitch: 0.9 }], arms: [{ to: [-0.12 + 0.05 * Math.sin(t * 8) * (1 - ph), 0.42, 0.4], pole: [-1, 0, 0.2] }, { to: [lerp(0.14, 0.24, ph), lerp(0.42, 1.0, ph), lerp(0.4, 0.07, ph)], pole: [1, -0.5, 0.2] }], head: { pitch: lerp(0.3 * look, 0.0, ph), yaw: lerp(0.35, 0, ph) }, face: { worry: 0.7, open: 0.3 * ph * (0.5 + 0.5 * Math.sin(t * 11)), eyes: 1 } };
  const h = palm(kneel, 1, [0, 0.3, 1], 0.06);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={3} fog={[8, 20]}><Ground color="#E3DCCB" /><Lying x={-1.12} />
        <Person at={[0.05, 0, -0.5]} yaw={0} look={HELPER} pose={kneel}>{ph > 0.5 ? <RBox at={[h[0], h[1] + 0.02, h[2]]} size={[0.08, 0.17, 0.025]} r={0.012} mat={gloss(DARK)} /> : null}</Person>
      </Studio>
      <Tag x={540} y={290} on={pop(t, T.n103)} bg={RED} line={RED} ink="#fff" size={110}>103</Tag>
    </>
  );
};
const Cpr: React.FC<P> = ({ t, T }) => {
  const k = pushAt(t), cam = shotAt(t, [{ at: 0, c: [0.02, 0.62, 0], h: 1.9, yaw: -0.12, pitch: 0.16 }, { at: T.chest, dur: 3.6, c: [0.02, 0.62, 0], h: 1.75, yaw: 0.08, pitch: 0.16 }, { at: T.send - 0.3, dur: 1.2, c: [0.1, 0.85, 0], h: 2.8, yaw: 0.05, pitch: 0.18 }]);
  const r = clamp01((t - T.send - 0.2) / 4.6), x = lerp(1.0, 2.9, clamp01(r * 2.2)), back = clamp01((r - 0.5) * 2.2), going = r < 0.5, X = going ? x : lerp(2.9, 1.25, back), ph = (t - T.send) * 1.7;
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={3} fog={[8, 20]}><Ground color="#E3DCCB" /><Lying x={-1.12} push={k} /><Person at={[0.02, 0, -0.42]} yaw={0} look={HELPER} pose={pressing(k)} />
        {t > T.send - 0.3 ? <Person at={[X, 0, -1.25]} yaw={going ? 1.57 : -1.57} look={CALLER} pose={back >= 1 ? { arms: [{ to: [-0.14, 0.9, 0.3], pole: [-1, -0.4, 0] }, { to: [0.14, 0.9, 0.3], pole: [1, -0.4, 0] }] } : { ...walk(ph, 1.15), arms: going ? walk(ph, 1.15).arms : [{ to: [-0.14, 0.9, 0.3], pole: [-1, -0.4, 0] }, { to: [0.14, 0.9, 0.3], pole: [1, -0.4, 0] }], lean: 0.14 }}>{going ? null : <group position={[0, 0.95, 0.38]} rotation={[0, 1.1, 0]}><Aed C={FLATC} t={0} s={0.3} screen={false} /></group>}</Person> : null}
        {t > T.minute - 0.2 ? <Clock at={[-0.75, 1.55, -0.6]} r={0.27 * Math.min(1.05, pop(t, T.minute))} min={(t - T.minute) * 14} /> : null}
      </Studio>
      <Tag x={540} y={290} on={pop(t, T.two) * (1 - ramp(t, T.send - 0.3, 0.2))} bg="#FFFFFF" size={56}>վայրկյանում մոտ 2</Tag>
      <Tag x={540} y={290} on={pop(t, T.wait) * (1 - ramp(t, T.minute - 0.3, 0.2))} bg="#FFFFFF" size={56}>շարունակի՛ր սեղմել</Tag>
    </>
  );
};

const HOOK = "Ուղիղ գծին|հոսանք չեն տալիս", LAST = "Լռեցնում է քաոսը,|որ սիրտն ինքը սկսի";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end;
  const plan: [number, React.FC<P>][] = [[-1, Hook], [T.boa.start - 0.05, BoatIn], [T.heart - 0.1, CellsBeat], [T.cha.start - 0.05, BoatWild], [T.quiver - 0.1, CellsWild], [T.man - 0.1, Faint], [T.screen - 0.1, Screens], [T.sho.start - 0.05, CellsShock], [T.like - 0.1, BoatShout], [T.self - 0.1, Back],
    [T.fla.start - 0.05, BoatFlat], [T.why - 0.1, NoShock], [T.give - 0.1, NotGiveUp], [T.sur.start - 0.05, Survey], [T.tv - 0.1, Tv], [T.str.start - 0.05, Street], [T.on - 0.1, Device], [T.hel.start - 0.05, Call], [T.chest - 0.1, Cpr], [T.clo.start - 0.05, Close], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#EEF6F4", opacity: clamp01(dip) }} />
      {t < T.boa.start ? <Title text={HOOK} on={1 - ramp(t, T.boa.start - 0.35, 0.3)} /> : null}
      {t > T.clo.start && t < end + 0.3 ? <Title text={LAST} on={ramp(t, T.silences - 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.films + 0.6, name: "click", gain: 0.6 }, { t: T.zap3 + 0.1, name: "whoosh", gain: 0.5 }, { t: T.but + 0.25, name: "pop" }, { t: T.rhythm, name: "pluck1" }, { t: T.node, name: "pluck2" }, { t: T.faint + 0.85, name: "thud" }, { t: T.waves, name: "swish" },
    { t: T.through, name: "whoosh", gain: 0.5 }, { t: T.stop, name: "pop" }, { t: T.node2, name: "pluck3" }, { t: T.changes + 0.15, name: "pop" }, { t: T.half + 0.1, name: "ding", gain: 0.6 }, { t: T.on, name: "click", gain: 0.5 }, { t: T.n103, name: "ding" }, { t: T.silences + 0.1, name: "whoosh", gain: 0.5 }, { t: T.begin, name: "chime" },
  ];
};
export const DEFIBRILLATOR: StudioDef = { id: "Defibrillator3D", short: "defibrillator", page: ["#EEF6F4", "#C4DBDC"], raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
