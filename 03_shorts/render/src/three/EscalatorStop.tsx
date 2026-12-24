// stopped_escalator: why the body lurches on an escalator that stands still (03_shorts/stopped_escalator: script, FACTS.md). 3D studio (DECISIONS #77).
//   hook      a walk onto a stopped escalator, and the lurch
//   name      the metro hall: two escalators run, one stands
//   sled      the lab: a flat platform that slides under the step, again and again; then it is announced that it will not move
//   sway      the step onto the still platform: a ghost shows the normal step; two bars, under 2 cm and over 11 cm; laughter
//   why       the brain, our mascot, holds the sign "it stands"; a pair of legs has its own plan
//   suppress  braced and warned, and it happens all the same
//   place     elsewhere, or walking backwards: steady
//   closing   back in the metro
// Colours: teal = what the head knows, red = what the body does, yellow = the escalator's edges and the highlighter.
import React from "react";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { ESC, Escalator, TileFloor } from "./props3";
import { Arrow3, Ball, BrainToy, INKY, Lathe, RBox, Seg, Studio, TOY, Tag, Toy, clay, climb, gloss, metal, shotAt, walk } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/stopped_escalator.json";

const HERO: ToyLook = { top: "#F2A541", hair: "#4A3428", legs: "#3F4E7A" };
const RED = "#E3203F";
const RIGHT = Math.PI / 2;

const times = (S: Timeline) => ({
  sees: S.at("hook", "տեսնում"), step: S.at("hook", "քայլին"), why0: S.at("hook", "Ինչո՞ւ"),
  name: S.beat("name"), felt: S.at("name", "զգացել"), sci: S.at("name", "կանգնած"),
  sled: S.beat("sled"), moving: S.at("sled", "շարժվող"), stop: S.at("sled", "կանգնեցրին"), told: S.at("sled", "ասացին՝"), belief: S.at("sled", "հավատացին"),
  sway: S.beat("sway"), all: S.at("sway", "օրորվեցին"), usual: S.at("sway", "Սովորաբար"), two: S.at("sway", "2"), eleven: S.at("sway", "11"), laugh: S.at("sway", "զարմացան"),
  why: S.beat("why"), knows: S.at("why", "գիտի"), body: S.at("why", "մարմինդ"), runs: S.at("why", "փախչում"),
  sup: S.beat("suppress"), warn: S.at("suppress", "կօրորվես"), no: S.at("suppress", "Չօգնեց"),
  place: S.beat("place"), other: S.at("place", "ուրիշ"), back: S.at("place", "հետ-հետ"), gone: S.at("place", "անհետացավ"),
  close: S.beat("closing"), shame: S.at("closing", "ամաչիր"), head: S.at("closing", "Գլուխդ"),
});
type Tm = ReturnType<typeof times>;

// ---------------------------------------------------------------- the lurch: u = seconds since the first foot landed
const lurch = (u: number, k = 1): Pick<ToyPose, "lean" | "arms" | "hip"> & { amt: number } => {
  if (u <= 0) return { lean: 0.05, arms: undefined, hip: 0, amt: 0 };
  const a = k * 1.25 * Math.exp(-2.1 * u) * Math.sin(Math.min(Math.PI * 2.4, 4.6 * u));
  const f = clamp01(Math.abs(a) * 2.2);
  return {
    lean: 0.05 + 0.62 * a, hip: -0.05 * f, amt: f,
    arms: [{ swing: lerp(0.1, 1.5 * Math.sign(a), f), out: lerp(0.13, 1.0, f), bend: 0.35 }, { swing: lerp(0.1, -0.9 * Math.sign(a), f), out: lerp(0.13, 1.1, f), bend: 0.35 }],
  };
};
// walks from x0 along +x at v and stands on x1 from time `at` (seconds of the scene clock); returns place and pose
const arrive = (t: number, at: number, x1: number, v: number, k = 1): { x: number; pose: ToyPose; u: number } => {
  const u = t - at;
  if (u < 0) return { x: x1 + v * u, pose: { ...walk((v * u) / 0.92 + 0.02), lean: 0.05 }, u };
  const L = lurch(u, k);
  const push = 0.1 * k * (1 - Math.exp(-5 * u)) * Math.exp(-1.2 * u);
  return { x: x1, u, pose: { lean: L.lean, arms: L.arms, hip: -0.012 + (L.hip ?? 0), feet: [{ p: [-0.09, 0, -0.26 + 0.24 * ramp(u, 0.7, 0.5) - push] , pitch: 0.4 * (1 - ramp(u, 0.7, 0.5)) }, { p: [0.09, 0, 0.13 - push] }] } };
};

const shocked = (u: number) => (u > 0.05 && u < 2.2 ? { open: 0.75, brow: 1, eyes: 1, worry: 0.3 } : { smile: 0.5, eyes: 1 });

// ---------------------------------------------------------------- the metro hall
const Hall: React.FC<{ back?: boolean }> = ({ back = true }) => (
  <group>
    <group position={[0, -0.112, 0]}><TileFloor nx={16} nz={12} size={0.8} a="#E9DDCF" b="#DCCDBB" center={[-3.5, 0.0, -1.2]} /></group>
    {back ? (
      <>
        <RBox at={[1.5, 3.0, -5.6]} size={[16, 6.6, 0.3]} r={0.05} mat={clay("#F3E3CF", { rough: 0.9 })} />
        {[-4.6, -1.8, 1.0, 3.8, 6.6].map((x) => (
          <group key={x} position={[x, 0, -5.35]}>
            <RBox at={[0, 2.6, 0]} size={[0.42, 5.4, 0.3]} r={0.06} mat={clay("#D9A491", { rough: 0.85 })} />
            <Ball at={[1.4, 4.7, 0.15]} r={0.24} mat={clay("#FFF4D6", { emissive: "#FFE3A0", glow: 0.75 })} shadow={false} />
            <Seg a={[1.4, 4.5, 0.0]} b={[1.4, 4.25, -0.1]} r={0.03} mat={metal("#C9A24A")} />
          </group>
        ))}
      </>
    ) : null}
  </group>
);
const STAND: ToyPose = { arms: [{ swing: 0.05, bend: 0.3 }, { swing: 0.05, bend: 0.3 }], face: { smile: 0.4, eyes: 1 } };
const rider = (run: number, i0: number): V3 => {
  // a rider stands on step i0 and goes up with it; it comes round again after the top
  const s = ((i0 * ESC.depth + run) % (ESC.depth * 12) + ESC.depth * 12) % (ESC.depth * 12);
  return [s + ESC.depth / 2, Math.max(0, s - ESC.flat) * (ESC.rise / ESC.depth), 0];
};

const OnStep: React.FC<{ t: number; at: number; k?: number; look?: ToyLook; face?: ToyPose["face"] }> = ({ t, at, k = 1, look = HERO, face }) => {
  const a = arrive(t, at, 0.22, 0.95, k);
  return <Toy at={[a.x, a.x < -0.05 ? 0 : 0.01, 0]} yaw={RIGHT} look={look} pose={{ ...a.pose, face: face ?? shocked(a.u), head: { yaw: a.u > 0.9 ? -0.6 * ramp(a.u, 0.9, 0.4) : -0.25, pitch: a.u < 0 ? 0.1 : 0 } }} />;
};

const Hook: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const at = Math.max(2.4, T.step - 0.15);
  const view = shotAt(t, [{ at: 0, c: [0.1, 0.9, 0], h: 2.9, yaw: -0.5, pitch: 0.3 }, { at: 0.2, dur: at - 0.2, c: [0.2, 0.9, 0], h: 2.6, yaw: -0.25, pitch: 0.32 }, { at: at + 0.05, dur: 0.7, c: [0.38, 0.92, 0], h: 2.2, yaw: -0.1, pitch: 0.34 }]);
  const u = t - at;
  return (
    <>
      <Studio view={view} at={[0.4, 1, 0]} area={3.2} floor={false} fog={[9, 18]}>
        <Hall />
        <Escalator run={0} n={12} />
        <OnStep t={t} at={at} />
        {u > 0.05 && u < 1.6 ? [0, 1, 2].map((i) => <Seg key={i} a={[-0.12 - 0.12 * i, 1.15 + 0.26 * i, 0.32]} b={[-0.12 - 0.12 * i - 0.24 * Math.sin(Math.PI * clamp01(u / 1.2)), 1.15 + 0.26 * i, 0.32]} r={0.014} mat={clay(INKY.dark)} shadow={false} />) : null}
      </Studio>
      <Tag p={[0.8, 1.98, 0.5]} view={view} on={pop(t, T.sees - 0.3) * (1 - ramp(t, at, 0.3))} bg={INKY.teal} line={INKY.teal} ink="#fff" size={42}>կանգնած է</Tag>
    </>
  );
};

const Metro: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const run = (t - T.name.start) * 0.62;
  const view = shotAt(t, [{ at: 0, c: [1.4, 1.5, -1.2], h: 5.4, yaw: -0.55, pitch: 0.2 }, { at: T.name.start, dur: 8, c: [1.5, 1.45, -1.0], h: 4.7, yaw: -0.2, pitch: 0.16 }]);
  const looks: ToyLook[] = [{ top: "#8A6FC2", style: "bob", hair: "#2C2430" }, { top: INKY.teal, style: "short", hair: "#8A5A35" }, { top: "#E4738F", style: "bun", hair: "#6B3A2E" }, { top: "#5B8DEF", hair: "#B98A4E" }];
  const at = T.felt - 0.1;
  return (
    <>
      <Studio view={view} at={[1.2, 1.2, -1]} area={4.6} floor={false} fog={[10, 20]}>
        <Hall />
        {[-1.75, -3.5].map((z, j) => (
          <group key={z} position={[0, 0, z]}>
            <Escalator run={run} n={12} />
            {[1, 5, 9].map((i) => { const p = rider(run, i + j * 2); return <Toy key={i} at={p} yaw={RIGHT} look={looks[(i + j) % 4]} pose={{ ...STAND, head: { yaw: -0.3 } }} />; })}
          </group>
        ))}
        <Escalator run={0} n={12} />
        <OnStep t={t} at={at} />
        {/* the board in front of the one that stands */}
        <group position={[-1.0, 0, 0.98]} rotation={[0, -0.25, 0]}>
          <Seg a={[-0.2, 0, 0.12]} b={[-0.12, 0.72, 0]} r={0.018} mat={metal()} />
          <Seg a={[0.2, 0, 0.12]} b={[0.12, 0.72, 0]} r={0.018} mat={metal()} />
          <Seg a={[0, 0, -0.22]} b={[0, 0.7, 0]} r={0.018} mat={metal()} />
          <RBox at={[0, 0.6, 0.05]} size={[0.62, 0.42, 0.04]} r={0.03} mat={gloss("#FFD43B")} rot={[-0.14, 0, 0]} />
        </group>
      </Studio>
      <Tag p={[-1.0, 0.6, 1.05]} view={view} on={1} bg="#FFD43B" line="#FFD43B" size={31}>չի աշխատում</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the lab
const Sled: React.FC<{ x: number; lit: boolean }> = ({ x, lit }) => (
  <group>
    {[-0.24, 0.24].map((z) => <Seg key={z} a={[-0.95, -0.17, z]} b={[2.7, -0.17, z]} r={0.022} mat={metal("#8E959F")} />)}
    {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[-0.85 + i * 0.31, -0.205, 0]} size={[0.07, 0.03, 0.74]} r={0.01} mat={clay("#A98358", { rough: 0.9 })} />)}
    <group position={[x, 0, 0]}>
      <RBox at={[0, -0.03, 0]} size={[1.5, 0.06, 0.66]} r={0.02} mat={gloss("#5B8DEF", { rough: 0.4 })} />
      <RBox at={[0, 0.0015, 0]} size={[1.36, 0.004, 0.54]} r={0.001} mat={clay("#3B4668", { rough: 0.85 })} shadow={false} />
      {[-0.55, 0.55].map((dx) => [-0.24, 0.24].map((z) => <mesh key={`${dx}${z}`} position={[dx, -0.105, z]} rotation={[Math.PI / 2, 0, 0]} material={clay(INKY.dark)} castShadow><cylinderGeometry args={[0.05, 0.05, 0.045, 24]} /></mesh>))}
      <Ball at={[0.7, 0.03, 0.26]} r={0.035} mat={clay(lit ? "#3DD67A" : "#C9C2BA", { emissive: lit ? "#3DD67A" : "#000000", glow: lit ? 0.9 : 0 })} shadow={false} />
    </group>
    {/* the fixed platform people walk on, and one hand rail behind */}
    <RBox at={[-2.25, -0.11, 0]} size={[2.96, 0.22, 1.1]} r={0.03} mat={clay("#EFE5D8", { rough: 0.7 })} />
    <RBox at={[3.4, -0.11, 0]} size={[1.3, 0.22, 1.1]} r={0.03} mat={clay("#EFE5D8", { rough: 0.7 })} />
    <Seg a={[-2.6, 0.92, -0.62]} b={[3.6, 0.92, -0.62]} r={0.024} mat={metal("#C2C8D0")} />
    {[-2.4, -0.8, 0.8, 2.4].map((px) => <Seg key={px} a={[px, -0.2, -0.62]} b={[px, 0.92, -0.62]} r={0.018} mat={metal("#C2C8D0")} />)}
  </group>
);
const Researcher: React.FC<{ at: V3; yaw: number; t: number; talk: boolean }> = ({ at, yaw, t, talk }) => {
  const coat = clay("#FFFFFF", { rough: 0.7 });
  return (
    <Toy at={at} yaw={yaw} look={{ top: "#FFFFFF", hair: "#8A5A35", style: "short", legs: "#4A5578", logo: false }} pose={{ arms: [{ to: [-0.3, 1.2 + 0.03 * Math.sin(t * 7), 0.36], pole: [-1, -0.6, 0] }, { to: [0.13, 1.03, 0.27], pole: [1, -0.4, -0.2] }], face: { open: talk ? 0.25 + 0.3 * Math.abs(Math.sin(t * 9)) : 0, smile: 0.7, eyes: 1 }, head: { yaw: -0.2 } }}
      onHead={<>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.075, 0.02, 0.193]} rotation={[0, s * 0.3, 0]} material={gloss("#2B2530")}><torusGeometry args={[0.046, 0.007, 10, 32]} /></mesh>)}<Seg a={[-0.03, 0.025, 0.204]} b={[0.03, 0.025, 0.204]} r={0.006} mat={gloss("#2B2530")} /></>}
      onTorso={<><RBox at={[0, 0.33, 0.118]} size={[0.1, 0.17, 0.03]} r={0.012} mat={clay(INKY.teal)} />{[0.18, 0.1, 0.02].map((y) => <Ball key={y} at={[0.03, y, 0.135]} r={0.011} mat={clay("#9AA3AE")} shadow={false} />)}</>}>
      <Lathe at={[0, 0.46, 0]} name="coat" pts={[[0.2, 0], [0.205, 0.02], [0.19, 0.2], [0.17, 0.42], [0.15, 0.43]]} mat={coat} />
      <Seg a={[0.02, 0.49, 0.2]} b={[0.015, 0.86, 0.17]} r={0.006} mat={clay("#C9CED6")} shadow={false} />
      <group position={[0.1, 1.06, 0.34]} rotation={[-0.7, 0.15, 0]}>
        <RBox at={[0, 0, 0]} size={[0.23, 0.31, 0.016]} r={0.008} mat={clay(INKY.wood)} />
        <RBox at={[0, -0.01, 0.011]} size={[0.2, 0.265, 0.006]} r={0.003} mat={clay("#FFFFFF")} />
      </group>
    </Toy>
  );
};
const LAB_AT = -0.02; // where the first foot lands on the sled
const Lab: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  // moving runs, one after another, from the start of the beat to «կանգնեցրին»
  const per = 2.1;
  const talk = t >= T.stop - 0.35;
  const k = (t - T.sled.start) % per;
  const land = 0.75;
  const u = k - land;
  const ride = u > 0 ? 1.55 * (1 - Math.exp(-2.6 * u)) : 0;
  const a = arrive(k, land, LAB_AT, 1.15, 0);
  const wob = u > 0 ? Math.exp(-3 * u) : 0;
  const view = shotAt(t, [{ at: 0, c: [0.3, 0.8, 0], h: 3.5, yaw: 0.45, pitch: 0.2 }, { at: T.sled.start, dur: 5, c: [0.35, 0.8, 0], h: 3.2, yaw: 0.05, pitch: 0.15 }, { at: T.stop - 0.35, c: [-0.2, 0.95, 0.2], h: 2.7, yaw: -0.25, pitch: 0.12 }, { at: T.stop - 0.2, dur: 5, c: [-0.15, 1.0, 0.2], h: 2.45, yaw: 0.12 }]);
  const ok = ramp(t, T.belief - 0.3, 0.4);
  return (
    <>
      <Studio view={view} at={[0.3, 0.7, 0]} area={3.4} fog={[9, 18]} floorY={-0.22}>
        <Sled x={0.62 + (talk ? 0 : ride)} lit={!talk} />
        {!talk ? (
          <Toy at={[a.x + ride, 0, 0]} yaw={RIGHT} look={HERO} pose={{ ...a.pose, lean: u > 0 ? 0.05 - 0.36 * wob : 0.05, arms: u > 0 ? [{ swing: 0.9 * wob, out: 0.2 + 0.7 * wob, bend: 0.4 }, { swing: -0.6 * wob, out: 0.2 + 0.8 * wob, bend: 0.4 }] : a.pose.arms, face: u > 0 && u < 0.8 ? { open: 0.5, brow: 0.8, eyes: 1 } : { smile: 0.6, eyes: 1 }, head: { yaw: -0.3 } }} />
        ) : (
          <>
            <Toy at={[-1.0, 0, 0.1]} yaw={0.7} look={HERO} pose={{ arms: [{ swing: 0.05, bend: 0.3 }, ok > 0.02 ? { to: [lerp(0.28, 0.27, ok), lerp(0.9, 1.28, ok), lerp(0.1, 0.34, ok)], pole: [1, -0.6, -0.1] } : { swing: 0.05, bend: 0.3 }], face: { smile: 0.9, eyes: 1 }, head: { yaw: 0.35, pitch: 0.12 * Math.max(0, Math.sin((t - T.belief) * 9)) * (t > T.belief - 0.3 ? 1 : 0) } }}>
              {ok > 0.5 ? <Seg a={[0.27, 1.3, 0.37]} b={[0.27, 1.42, 0.37]} r={0.024} mat={clay("#F7CBA6", { rough: 0.55 })} /> : null}
            </Toy>
            <Researcher at={[0.75, -0.2, 0.92]} yaw={-0.75} t={t} talk={t > T.told - 0.2 && t < T.belief} />
          </>
        )}
      </Studio>
      <Tag x={330} y={236} on={pop(t, T.sled.start + 0.25)} size={54}>14 հոգի</Tag>
      <Tag p={[0.9, 0.0, 0.4]} view={view} dy={96} on={talk ? 0 : pop(t, T.moving)} bg="#5B8DEF" line="#5B8DEF" ink="#fff" size={42}>շարժվում է</Tag>
      <Tag p={[0.72, 1.86, 0.92]} view={view} dy={-20} on={pop(t, T.told)} bg="#FFFFFF" size={42}>Էլ չի շարժվի</Tag>
    </>
  );
};

const Sway: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const at = T.sway.start + 0.75;
  // slow motion around the lurch
  const u0 = t - at;
  const u = u0 < 0 ? u0 : u0 < 3.2 ? u0 * 0.36 : 1.15 + (u0 - 3.2);
  const a = arrive(at + u, at, LAB_AT, 1.05, 1);
  const g = arrive(at + u, at, LAB_AT, 0.9, 0.12);
  const laugh = ramp(t, T.laugh - 0.1, 0.4);
  const show = t >= T.usual - 0.45 && t < T.laugh - 0.35;
  const view = shotAt(t, [{ at: 0, c: [0.1, 0.95, 0], h: 2.7, yaw: 0.25, pitch: 0.1 }, { at: T.sway.start, dur: 2.6, c: [0.15, 0.95, 0], h: 2.25, yaw: -0.05, pitch: 0.08 }, { at: T.usual - 0.45, dur: 1.1, c: [0.06, 1.27, 0], h: 1.25, yaw: 0, pitch: 0.03 }, { at: T.laugh - 0.35, dur: 0.8, c: [0.05, 1.3, 0], h: 1.45, yaw: 0.2, pitch: 0.06 }]);
  // 1.8 and 11.4 cm at the shoulder, 0.45 m above the hip: the lean that gives them
  const two = ramp(t, T.two - 0.3, 0.4), el = ramp(t, T.eleven - 0.55, 0.45);
  const SH = 1.27, lean = (m: number) => Math.asin(m / TOY.sh);
  const still: ToyPose = { hip: -0.012, feet: [{ p: [-0.09, 0, -0.03] }, { p: [0.09, 0, 0.1] }], head: { yaw: -0.2 } };
  return (
    <>
      <Studio view={view} at={[0.2, 0.8, 0]} area={2.8} fog={[8, 16]} floorY={-0.22}>
        <Sled x={0.62} lit={false} />
        {!show && laugh < 0.5 && u0 > -0.5 ? <Toy at={[g.x, 0, -0.2]} yaw={RIGHT} look={{ ghost: 0.55 }} pose={g.pose} /> : null}
        <Toy at={[a.x, 0, 0.05]} yaw={lerp(RIGHT, 0.35, laugh)} look={HERO} pose={laugh > 0.02 ? { lean: 0.04, hip: 0.012 * Math.abs(Math.sin(t * 9)) - 0.012, arms: [{ swing: 0.1, out: 0.3, bend: 0.9 }, { to: [0.2, 1.6, -0.06], pole: [1, 0.1, -0.2] }], face: { eyes: t > T.laugh + 0.5 ? 0.1 : 1, brow: 1, smile: 1, blush: 0.9 }, head: { roll: 0.05 * Math.sin(t * 9) } }
          : show ? { ...still, lean: lean(0.018 + 0.096 * el), arms: [{ swing: -0.1 + 0.9 * el, out: 0.13 + 0.3 * el, bend: 0.3 }, { swing: 0.1 - 0.6 * el, out: 0.13 + 0.3 * el, bend: 0.3 }], face: el > 0.4 ? { open: 0.6, brow: 1, eyes: 1 } : { smile: 0.4, eyes: 1 } } : { ...a.pose, face: shocked(a.u), head: { yaw: -0.3 } }} />
        {show ? (
          <>
            {el > 0.05 ? <Toy at={[a.x, 0, 0.0]} yaw={RIGHT} look={{ ghost: 0.5 }} pose={{ ...still, lean: lean(0.018) }} /> : null}
            {/* where the shoulders rest, and how far they go */}
            <Seg a={[a.x, 1.02, 0.36]} b={[a.x, 1.43, 0.36]} r={0.006} mat={clay(INKY.dark)} shadow={false} />
            {two > 0.02 ? <RBox at={[a.x + 0.009 * two, SH + 0.1, 0.36]} size={[Math.max(0.004, 0.018 * two), 0.05, 0.02]} r={0.002} mat={gloss("#3FA9F5")} shadow={false} /> : null}
            {el > 0.02 ? <RBox at={[a.x + 0.057 * el, SH, 0.36]} size={[Math.max(0.004, 0.114 * el), 0.05, 0.02]} r={0.004} mat={gloss(RED)} shadow={false} /> : null}
          </>
        ) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.all - 0.1) * (1 - ramp(t, T.usual - 0.4, 0.3))} bg={RED} line={RED} ink="#fff" size={58}>14-ից 14-ը</Tag>
      {show ? <Tag p={[a.x, SH + 0.1, 0.36]} view={view} dx={-185} on={pop(t, T.two)} size={44} bg="#3FA9F5" line="#3FA9F5" ink="#fff">2 սմ-ից քիչ</Tag> : null}
      {show ? <Tag p={[a.x, SH, 0.36]} view={view} dx={-192} dy={14} on={pop(t, T.eleven - 0.1)} size={44} bg={RED} line={RED} ink="#fff">11 սմ-ից շատ</Tag> : null}
    </>
  );
};

const Why: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const know = ramp(t, T.knows - 0.3, 0.4);
  const go = ramp(t, T.body - 0.1, 0.5);
  const eager = ramp(t, T.runs - 0.2, 0.5);
  const view = shotAt(t, [{ at: 0, c: [0, 0.75, 0], h: 3.1, yaw: -0.3, pitch: 0.12 }, { at: T.why.start, dur: 9, c: [0, 0.8, 0], h: 2.8, yaw: 0.18, pitch: 0.1 }]);
  const w = walk(t * 1.6, 0.6, 0.03, 0.14);
  return (
    <>
      <Studio view={view} at={[0, 0.8, 0]} area={2.6} fog={[8, 16]}>
        {/* the head: calm, with its sign */}
        <group position={[-0.82, 0, 0]}>
          <BrainToy at={[0, 0, 0]} scale={1.25} yaw={0.2} pose={{ hop: 0.012 * Math.sin(t * 2.2), arms: [[-0.48, -0.12, 0.1], [0.36, lerp(-0.12, 0.12, know), 0.3]], face: { smile: 0.9, eyes: 1, look: [0.6, go > 0.3 ? -0.3 : 0], brow: go > 0.5 ? 0.6 : 0 } }}>
            <group position={[0.36, 0.12, 0.3]} scale={Math.max(0.001, know)}>
              <Seg a={[0, 0, 0]} b={[0, 0.42, 0]} r={0.016} mat={clay(INKY.wood)} />
              <RBox at={[0, 0.58, 0]} size={[0.67, 0.26, 0.03]} r={0.03} mat={gloss(INKY.teal)} />
            </group>
          </BrainToy>
        </group>
        {/* the body: a pair of legs with a plan of its own, on the escalator it remembers */}
        <group position={[0.42, 0, 0]} scale={0.8}>
          <Escalator run={0.35 * Math.max(0, t - T.body + 0.3) + 0.5 * eager * Math.max(0, t - T.runs)} n={5} bare />
          <Toy at={[0.42, 0.01, 0]} yaw={RIGHT * 0.8} look={{ ...HERO, only: "legs" }} pose={go > 0.4 ? { feet: w.feet, hip: w.hip - 0.02, lean: 0.12 + 0.12 * eager } : { hip: 0.004 * Math.sin(t * 2) }}>
            <Ball at={[0, 0.9, 0]} r={[0.155, 0.05, 0.12]} mat={clay("#3F4E7A", { rough: 0.8 })} />
          </Toy>
        </group>
        {eager > 0.02 ? <Arrow3 a={[0.55, 1.12, 0.1]} d={[0.62, 0, 0]} k={eager} color={RED} r={0.035} /> : null}
      </Studio>
      <Tag p={[-0.82 + 0.52, 1.52, 0.4]} view={view} dy={-6} on={know > 0.9 ? 1 : 0} bg="transparent" line="transparent" ink="#fff" size={34}>կանգնած է</Tag>
      <Tag p={[0.82, 1.36, 0.1]} view={view} on={pop(t, T.runs)} bg={RED} line={RED} ink="#fff" size={38}>հիմա կփախչի</Tag>
      <Tag p={[-0.82, 0, 0.3]} view={view} dy={46} on={pop(t, T.why.start + 0.7)} size={40}>գլուխ</Tag>
      <Tag p={[0.72, 0, 0.45]} view={view} dy={52} on={pop(t, T.why.start + 1.0)} size={40}>մարմին</Tag>
    </>
  );
};

const Brace: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const at = T.no - 0.12;
  const u = t - at;
  const a = arrive(t, at, LAB_AT, 0.36, 0.95);
  const view = shotAt(t, [{ at: 0, c: [-0.2, 0.95, 0.2], h: 2.7, yaw: 0.45, pitch: 0.12 }, { at: T.sup.start, dur: 3.4, c: [0.0, 0.95, 0.2], h: 2.5, yaw: 0.12, pitch: 0.1 }, { at: at - 0.1, dur: 0.6, c: [0.1, 1.0, 0], h: 2.1, yaw: -0.05, pitch: 0.08 }]);
  const tense: ToyPose = u < 0 ? { ...a.pose, arms: [{ swing: 0.25, out: 0.3, bend: 1.5 }, { swing: 0.25, out: 0.3, bend: 1.5 }] } : a.pose;
  return (
    <>
      <Studio view={view} at={[0.2, 0.8, 0]} area={2.9} fog={[9, 18]} floorY={-0.22}>
        <Sled x={0.62} lit={false} />
        <Toy at={[a.x, 0, 0.05]} yaw={RIGHT} look={HERO} pose={{ ...tense, face: u < 0 ? { eyes: 0.6, worry: -0.9, smile: -0.5 } : shocked(u), head: { yaw: -0.2 } }} />
        <Researcher at={[0.98, -0.2, 0.85]} yaw={-0.95} t={t} talk={t > T.warn - 0.5 && t < T.no - 0.5} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.warn - 0.1) * (1 - ramp(t, at, 0.25))} bg="#FFD43B" size={52}>զսպիր քեզ</Tag>
      <Tag x={540} y={236} on={pop(t, T.no + 0.05)} bg={RED} line={RED} ink="#fff" size={56}>չօգնեց</Tag>
    </>
  );
};

const Place: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const w = walk(t * 0.95);
  const x1 = lerp(-1.6, 1.5, clamp01((t - T.place.start) / 5.2));
  // backwards onto the sled: the same walk run in reverse, the person facing the other way
  const kb = clamp01((t - T.back + 0.9) / 2.4);
  const x2 = lerp(-1.75, 0.25, kb);
  const wb = kb < 1 ? walk(-t * 0.8) : { feet: undefined, hip: 0, arms: undefined, twist: 0 };
  const view = shotAt(t, [{ at: 0, c: [0, 0.42, 0], h: 3.7, yaw: 0.25, pitch: 0.34 }, { at: T.place.start, dur: 8, c: [0, 0.42, 0], h: 3.5, yaw: -0.12, pitch: 0.3 }]);
  const on2 = ramp(t, T.back - 1.0, 0.3);
  return (
    <>
      <Studio view={view} at={[0, 0.6, 0]} area={3.4} fog={[9, 18]} floorY={-0.22}>
        <group position={[0, 0, 1.15]}>
          <RBox at={[0, -0.11, 0]} size={[3.9, 0.22, 0.95]} r={0.04} mat={clay("#BFDCC8", { rough: 0.8 })} />
          <Toy at={[x1, 0, 0]} yaw={RIGHT} look={HERO} pose={{ ...w, lean: 0.04, face: { smile: 0.9, eyes: 1 }, head: { yaw: -0.35 } }} />
        </group>
        <group position={[0.1, 0, -1.1]}>
          <Sled x={0.62} lit={false} />
          {on2 > 0.05 ? <Toy at={[x2, 0, 0.05]} yaw={-RIGHT} look={{ top: "#5B8DEF", hair: "#6B3A2E", style: "bun" }} pose={{ ...wb, lean: 0.02, face: { smile: 0.8, eyes: 1 }, head: { yaw: 0.45 } }} /> : null}
        </group>
      </Studio>
      <Tag p={[-1.2, 0, 1.75]} view={view} dy={30} on={pop(t, T.other)} size={38}>ուրիշ տեղ</Tag>
      <Tag p={[lerp(-1.75, 0.25, kb) + 0.1, 1.78, -1.05]} view={view} dy={-24} on={pop(t, T.back)} size={38}>հետ-հետ</Tag>
      <Tag x={540} y={236} on={pop(t, T.gone)} bg={INKY.teal} line={INKY.teal} ink="#fff" size={54}>չեն օրորվում</Tag>
    </>
  );
};

const Close: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const at = T.close.start + 0.9;
  const upAt = T.head + 0.2;
  const p = Math.max(0, (t - upAt) * 1.7);
  const view = shotAt(t, [{ at: 0, c: [0.3, 0.92, 0], h: 2.6, yaw: -0.35, pitch: 0.3 }, { at: T.close.start, dur: 3, c: [0.4, 0.95, 0], h: 2.35, yaw: -0.1, pitch: 0.32 }, { at: upAt, dur: 2.2, c: [1.3, 1.45, 0], h: 2.9, yaw: -0.12, pitch: 0.28 }]);
  const a = arrive(t, at, 0.22, 0.95, 0.9);
  const laugh = ramp(t, T.shame - 0.2, 0.4);
  // on foot up the steps from the second one (they start to rise after the flat part)
  const c = climb(p, ESC.rise, ESC.depth);
  const flat = 0.22 + Math.min(1, p) * 0.38;
  const climbing = p > 1;
  const q = climb(p - 1, ESC.rise, ESC.depth);
  return (
    <Studio view={view} at={[0.8, 1.1, 0]} area={3.2} floor={false} fog={[9, 18]}>
      <Hall />
      <Escalator run={0} n={12} />
      {climbing ? (
        <Toy at={[ESC.flat - 0.2 + q.at[0], q.at[1] + 0.01, 0]} yaw={RIGHT} look={HERO} pose={{ ...q.pose, face: { smile: 1, eyes: 1 }, head: { yaw: -0.4 } }} />
      ) : p > 0 ? (
        <Toy at={[flat, 0.01, 0]} yaw={RIGHT} look={HERO} pose={{ ...walk(p * 0.42 + 0.02), lean: 0.05, face: { smile: 1, eyes: 1 }, head: { yaw: -0.4 } }} />
      ) : (
        <Toy at={[a.x, a.x < -0.05 ? 0 : 0.01, 0]} yaw={RIGHT} look={HERO} pose={{ ...a.pose, face: laugh > 0.3 ? { eyes: 0.1, open: 0.6 + 0.2 * Math.sin(t * 15), smile: 1, blush: 0.9 } : shocked(a.u), head: { yaw: -0.5 * laugh - 0.2 } }} />
      )}
      <group visible={c.at[0] < -1} />
    </Studio>
  );
};

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6;
  const cuts = [T.name.start - 0.05, T.sled.start - 0.05, T.sway.start - 0.05, T.why.start - 0.05, T.sup.start - 0.05, T.place.start - 0.05, T.close.start - 0.05, end + 0.25];
  const dip = Math.max(...cuts.map((c) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shots = [Hook, Metro, Lab, Sway, Why, Brace, Place, Close];
  const Sh = shots[cuts.filter((c) => t >= c).length];
  const first = (on: number) => <Title text="Կանգնած է, բայց|դու օրորվում ես" on={on} size={74} />;
  return (
    <>
      {Sh ? <Sh t={t} T={T} /> : <Hook t={Math.min(0.3, t - end - 0.25)} T={T} />}
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.name.start ? first(1 - ramp(t, T.name.start - 0.35, 0.3)) : null}
      {t > T.head - 0.1 ? <Title text="Գլուխդ կանգնել է,|մարմինդ՝ դեռ ոչ" on={ramp(t, T.head - 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={70} /> : null}
      {t > end + 0.3 ? first(ramp(t, end + 0.3, 0.4)) : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: Math.max(2.4, T.step - 0.15) + 0.05, name: "thud" }, { t: T.name.start - 0.35, name: "whoosh" }, { t: T.felt, name: "thud" }, { t: T.sled.start - 0.35, name: "whoosh" }, { t: T.stop - 0.2, name: "click" }, { t: T.belief, name: "ding" },
    { t: T.two, name: "pluck1" }, { t: T.eleven, name: "pluck3" }, { t: T.knows, name: "pop" }, { t: T.runs, name: "pluck2" }, { t: T.no, name: "thud" }, { t: T.gone, name: "ding" }, { t: T.head, name: "chime" },
  ];
};
export const ESCALATOR: StudioDef = { id: "StoppedEscalator", short: "stopped_escalator", page: ["#EFF3F8", "#BCCBE0"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
