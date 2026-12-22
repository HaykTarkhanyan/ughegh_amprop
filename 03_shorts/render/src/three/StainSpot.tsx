// stain_spotlight: fewer people look at your stain than you think (03_shorts/stain_spotlight: script, FACTS.md). 3D studio (DECISIONS #77).
//   hook      coffee lands on a white shirt; a ring of people, every head turns
//   shirt     the experiment's room: four people at a table face the door; a student walks in with a singer's huge face on the shirt
//   guess     the student's guess as a column: 46%
//   actual    the real share beside it: 23%, half as high
//   spot      a dark stage: a spotlight on you, then one over everybody
//   wait      fifteen minutes alone with the shirt: the light dims, the guess falls from 51% to 37%
//   speech    a speaker with shaking knees; told that nerves show less than they feel, the speaker calms down
//   closing   the ring again: everybody studies a stain of their own
// Colours: brown = the stain, yellow = attention (the spotlight), pink = what you fear, teal = what is there.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, MiniHead, RBox, Seg, Studio, Swarm, Tag, Toy, clay, gloss, metal, shotAt, walk } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/stain_spotlight.json";

const COFFEE = "#6B3F22";
const FEAR = "#EC5A92";
const HERO: ToyLook = { top: "#FFFFFF", hair: "#4A3428", legs: "#3F4E7A", logo: false };
const LOOKS: ToyLook[] = [
  { top: "#F2A541", style: "bob", hair: "#2C2430" }, { top: INKY.teal, style: "short", hair: "#8A5A35" }, { top: "#8A6FC2", style: "bun", hair: "#6B3A2E" }, { top: "#5B8DEF", hair: "#B98A4E" },
  { top: "#E4738F", style: "bob", hair: "#8A5A35" }, { top: "#7FB069", style: "short", hair: "#2C2430" }, { top: "#D9775A", hair: "#4A3428" }, { top: "#6C7A9C", style: "bun", hair: "#B98A4E" }, { top: "#F2C230", style: "short", hair: "#6B3A2E" },
];

const times = (S: Timeline) => ({
  all: S.at("hook", "բոլորը"), how: S.at("hook", "քանի՞սն"),
  shirt: S.beat("shirt"), wear: S.at("shirt", "հագնել"), face: S.at("shirt", "մեծ"), singer: S.at("shirt", "Բարրի"), enter: S.at("shirt", "մտնել"),
  guess: S.beat("guess"), who: S.at("guess", "քանի՞սը"), thought: S.at("guess", "կարծում"), p46: S.at("guess", "46"),
  actual: S.beat("actual"), p23: S.at("actual", "23"), twice: S.at("actual", "երկու"),
  spot: S.beat("spot"), name: S.at("spot", "լուսարձակի", 0), you: S.at("spot", "Քեզ"), every: S.at("spot", "ամեն"),
  wait: S.beat("wait"), m15: S.at("wait", "15"), carded: S.at("wait", "կարծում"), p51: S.at("wait", "51"), p37: S.at("wait", "37"), dim: S.at("wait", "թուլանում"),
  speech: S.beat("speech"), told: S.at("speech", "ասացին"), better: S.at("speech", "լավ"),
  close: S.beat("closing"), clean: S.at("closing", "մաքրիր"), others: S.at("closing", "Մյուսները"),
});
type Tm = ReturnType<typeof times>;

// ---------------------------------------------------------------- props
const BLOBS: [number, number, number, number][] = [[0, 0, 0.062, 0.05], [0.045, 0.02, 0.042, 0.036], [-0.042, 0.022, 0.04, 0.03], [0.012, -0.045, 0.03, 0.044], [-0.03, -0.034, 0.034, 0.028], [0.03, -0.03, 0.036, 0.03], [0.016, -0.1, 0.009, 0.034], [-0.034, -0.082, 0.007, 0.026], [0.1, 0.03, 0.011, 0.009], [-0.1, 0.045, 0.009, 0.008], [0.035, 0.078, 0.01, 0.009]];
// in the torso's frame
const Stain: React.FC<{ k?: number; x?: number; y?: number }> = ({ k = 1, x = 0.03, y = 0.26 }) => k <= 0.02 ? null : (
  <group position={[x, y, 0.13]} scale={[k, k, 1]}>
    {BLOBS.map(([a, b, rx, ry], i) => <Ball key={i} at={[a, b, -Math.abs(a) * 0.35]} r={[rx, ry, 0.008]} rot={[0, a * 3, 0]} mat={clay(COFFEE, { rough: 0.95 })} shadow={false} />)}
  </group>
);
// the embarrassing print: a singer's big face (our own cartoon)
const Singer: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <group position={[0, 0.27, 0.112]} scale={[1, 1, 0.34]}>
    <Ball at={[0, 0, 0.0]} r={[0.158, 0.158, 0.05]} mat={clay("#8A6FC2", { rough: 0.7, emissive: "#8A6FC2", glow: Math.round(glow * 10) / 30 })} shadow={false} />
    <MiniHead at={[0, -0.01, 0.07]} r={0.108} hair="#8A5A2B" mood="happy" nose />
    {[[-0.055, 0.088, 0.05], [0.0, 0.102, 0.052], [0.055, 0.09, 0.046]].map(([x, y, q], i) => <Ball key={i} at={[x, y, 0.11]} r={[q, 0.034, 0.06]} rot={[0, 0, -0.5]} mat={clay("#8A5A2B", { rough: 0.8 })} shadow={false} />)}
    <Seg a={[0.115, -0.13, 0.12]} b={[0.062, -0.072, 0.2]} r={0.013} mat={clay(INKY.dark)} shadow={false} />
    <Ball at={[0.054, -0.062, 0.21]} r={0.026} mat={metal("#B9C0C9", { rough: 0.5 })} shadow={false} />
  </group>
);
const faceTo = (x: number, z: number, tx = 0, tz = 0) => Math.atan2(tx - x, tz - z);
const Cone: React.FC<{ at: V3; r?: number; h?: number; k: number; dark?: boolean }> = ({ at, r = 0.62, h = 3.6, k, dark }) => k <= 0.02 ? null : (
  <group position={at}>
    <mesh position={[0, h / 2, 0]} material={light(dark ? 0.17 : 0.2, k, dark)}><cylinderGeometry args={[0.07, r, h, 48, 1, true]} /></mesh>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={light(dark ? 0.5 : 0.5, k, dark)}><circleGeometry args={[r, 56]} /></mesh>
    <group position={[0, h, 0]}>
      <mesh position={[0, 0.09, 0]} material={clay("#3B3642", { rough: 0.4 })}><cylinderGeometry args={[0.07, 0.12, 0.24, 28]} /></mesh>
      <Ball at={[0, -0.02, 0]} r={[0.1, 0.03, 0.1]} mat={clay("#FFF2C4", { emissive: "#FFE9A0", glow: 1.2 * Math.max(0.1, Math.round(k * 10) / 10) })} shadow={false} />
    </group>
  </group>
);
const lights = new Map<string, THREE.MeshBasicMaterial>();
const light = (o: number, k: number, add?: boolean) => {
  const a = Math.round(o * clamp01(k) * 60) / 60;
  const key = `${a}${add ? "+" : ""}`;
  if (!lights.has(key)) lights.set(key, new THREE.MeshBasicMaterial({ color: "#FFE08A", transparent: true, opacity: a, side: THREE.FrontSide, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  return lights.get(key) as THREE.MeshBasicMaterial;
};
const Chair: React.FC<{ at: V3; yaw?: number; color?: string }> = ({ at, yaw = 0, color = "#5B8DEF" }) => (
  <group position={at} rotation={[0, yaw, 0]}>
    <RBox at={[0, 0.42, 0]} size={[0.46, 0.05, 0.44]} r={0.022} mat={clay(color, { rough: 0.6 })} />
    <RBox at={[0, 0.76, -0.21]} size={[0.44, 0.36, 0.045]} r={0.022} mat={clay(color, { rough: 0.6 })} />
    {[-0.19, 0.19].map((x) => [-0.18, 0.18].map((z) => <Seg key={`${x}${z}`} a={[x, 0.02, z]} b={[x, 0.41, z]} r={0.014} mat={metal()} />))}
    {[-0.17, 0.17].map((x) => <Seg key={x} a={[x, 0.42, -0.2]} b={[x, 0.7, -0.215]} r={0.014} mat={metal()} />)}
  </group>
);
const sit = (extra: ToyPose = {}): ToyPose => ({ hip: -0.335, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: [{ to: [-0.12, 0.62, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.12, 0.62, 0.3], pole: [1, -0.4, -0.3] }], ...extra });

// ---------------------------------------------------------------- the ring of people
// nine people on an arc behind and beside the hero, who stands at the origin
const RING = [-128, -96, -64, -32, 0, 32, 64, 96, 128].map((d) => { const a = ((180 + d) * Math.PI) / 180; return [Math.sin(a) * 1.75, Math.cos(a) * 1.55] as [number, number]; });
const Ring: React.FC<{ t: number; stare: number; own: number }> = ({ t, stare, own }) => (
  <>
    {RING.map(([x, z], i) => {
      const s = clamp01(stare * 1.6 - 0.07 * i);
      const yaw = lerp(faceTo(x, z) + 1.0 * (i % 2 ? 1 : -1), faceTo(x, z), s) * (1 - own) + faceTo(x, z, x * 0.4, z + 3) * own;
      return (
        <Toy key={i} at={[x, 0, z]} yaw={yaw} look={{ ...LOOKS[i], logo: false }} pose={{
          arms: own > 0.4 ? [{ to: [-0.1, 1.12, 0.2], pole: [-1, -0.5, 0] }, { swing: 0.05, bend: 0.3 }] : s > 0.8 && i % 3 === 1 ? [{ swing: 0.05, bend: 0.3 }, { to: [0.16, 1.32, 0.42], pole: [1, -0.6, 0] }] : [{ swing: 0.04, bend: 0.3 }, { swing: 0.04, bend: 0.3 }],
          head: { pitch: 0.12 * s * (1 - own) + 0.42 * own, yaw: 0.05 * Math.sin(t * 2 + i) }, face: own > 0.4 ? { worry: 0.8, eyes: 0.8, look: [0, -1], smile: -0.3, open: i % 2 ? 0.25 : 0 } : { eyes: 1, brow: 0.7 * s, look: [0, -0.4 * s], open: s > 0.8 && i % 2 === 0 ? 0.4 : 0, smile: 0.3 },
        }} onTorso={own > 0.05 ? <Stain k={own * (0.75 + 0.35 * random(`st${i}`))} x={0.07 * (random(`sx${i}`) - 0.5)} y={0.2 + 0.12 * random(`sy${i}`)} /> : undefined} />
      );
    })}
  </>
);

// ---------------------------------------------------------------- shots
const Hook: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const HIT = 0.95;
  const splash = clamp01((t - 0.45) / (HIT - 0.45));
  const st = ramp(t, HIT - 0.03, 0.25);
  const stare = ramp(t, T.all - 0.7, 0.9);
  const spot = ramp(t, T.all + 0.1, 0.4);
  const view = shotAt(t, [{ at: 0, c: [0, 1.28, 0], h: 1.35, yaw: 0.2 }, { at: 0.9, dur: 1.4, c: [0, 1.3, 0], h: 1.2, yaw: 0.02 }, { at: T.all - 0.9, dur: 1.2, c: [0, 0.95, -0.3], h: 3.7, yaw: -0.2, pitch: 0.26 }, { at: T.all + 0.5, dur: 6, c: [0, 0.95, -0.3], h: 3.45, yaw: 0.16, pitch: 0.24 }]);
  return (
    <Studio view={view} at={[0, 0.9, -0.2]} area={3.0} fog={[9, 18]}>
      {t > T.all - 1.0 ? <Ring t={t} stare={stare} own={0} /> : null}
      <Toy look={HERO} pose={{ arms: st > 0.5 ? [{ swing: 0.1, out: 0.5, bend: 0.9 }, { swing: 0.1, out: 0.5, bend: 0.9 }] : [{ swing: 0.05, bend: 0.3 }, { to: [lerp(0.2, 0.13, splash), 1.33, 0.32], pole: [1, -0.7, 0] }], head: { pitch: 0.28 * st * (1 - 0.7 * stare), yaw: 0.35 * stare * Math.sin(t * 2.6) }, face: st > 0.5 ? { open: 0.5, worry: 1, eyes: 1, look: [stare * Math.sin(t * 2.6), -0.8 * (1 - stare)], blush: 0.4 + 0.6 * stare, sweat: stare > 0.5 ? t * 0.8 : 0 } : { smile: 0.8, eyes: 1 } }} onTorso={<Stain k={st} />}>
        {st < 0.5 ? (
          <group position={[0.13 + 0.05 * (1 - splash), 1.36, 0.4]} rotation={[0.15, 0, 0.9 * splash]}>
            <Lathe at={[0, -0.05, 0]} name="mug" pts={[[0, 0], [0.045, 0.002], [0.052, 0.03], [0.052, 0.11], [0.047, 0.11], [0.045, 0.03], [0, 0.02]]} mat={gloss(INKY.teal)} />
          </group>
        ) : null}
        {splash > 0 && t < HIT + 0.35 ? <Swarm max={22} mat={gloss(COFFEE)} pts={Array.from({ length: 22 }, (_, i) => {
          const f = clamp01(splash * 1.25 - 0.25 * random(`c${i}`));
          const after = Math.max(0, t - HIT);
          return { p: [lerp(0.1, 0.03, f) + (0.12 * (random(`cx${i}`) - 0.5)) * (0.4 + 6 * after), lerp(1.4, 1.11, f) + 0.1 * Math.sin(Math.PI * f) - 2.6 * after * after + 0.7 * after * random(`cy${i}`), lerp(0.4, 0.16, f) + after * 0.9 * random(`cz${i}`)] as V3, r: 0.008 + 0.014 * random(`cr${i}`) };
        })} /> : null}
      </Toy>
      <Cone at={[0, 0, 0]} h={2.3} k={spot * (0.85 + 0.15 * Math.sin(t * 5))} />
    </Studio>
  );
};

const Room: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const at = T.enter - 0.2;
  const open = ramp(t, at - 0.6, 0.6);
  const walkK = clamp01((t - at) / 1.5);
  const z = lerp(-2.6, -0.85, walkK);
  const stop = walkK >= 1;
  const look = ramp(t, at + 0.7, 0.4) * (1 - 0.8 * ramp(t, at + 2.6, 0.5));
  const fitting = t < at - 0.7;
  const w = walk((z + 2.6) / 0.92);
  const view = fitting
    ? shotAt(t, [{ at: 0, c: [0, 1.25, 0], h: 1.5, yaw: -0.4 }, { at: T.shirt.start, dur: 5, c: [0, 1.28, 0], h: 1.15, yaw: 0.12 }])
    : shotAt(t, [{ at: 0, c: [0, 0.95, -0.4], h: 3.5, yaw: 0.35, pitch: 0.36 }, { at: at - 0.7, dur: 4.5, c: [0, 0.95, -0.5], h: 3.05, yaw: -0.08, pitch: 0.36 }]);
  if (fitting) {
    const on = ramp(t, T.wear - 0.1, 0.35);
    return (
      <>
        <Studio view={view} at={[0, 1.1, 0]} area={1.8} fog={[7, 14]}>
          <Toy look={{ ...HERO, top: on > 0.5 ? "#FBFBFB" : "#8FA6C9", style: "short", hair: "#6B3A2E" }} pose={{ arms: [{ to: [-0.27, 1.08, 0.2], pole: [-1, -0.3, -0.2] }, { to: [0.27, 1.08, 0.2], pole: [1, -0.3, -0.2] }], head: { pitch: 0.25 * on }, face: on > 0.5 ? { worry: 1, smile: -0.8, look: [0, -1], blush: 0.9, eyes: 1 } : { smile: 0.6, eyes: 1 } }} onTorso={on > 0.02 ? <group scale={on}><Singer glow={ramp(t, T.face, 0.3)} /></group> : undefined} />
        </Studio>
        <Tag x={540} y={236} on={pop(t, T.singer)} size={46}>Բարրի Մանիլոու</Tag>
      </>
    );
  }
  return (
    <Studio view={view} at={[0, 0.8, -0.3]} area={3.0} floor={false} fog={[9, 18]}>
      <RBox at={[0, -0.05, 0]} size={[5.4, 0.1, 5.6]} r={0.02} mat={clay("#E3C39A", { rough: 0.7 })} />
      {/* back wall with a door */}
      <RBox at={[-1.62, 1.35, -2.0]} size={[2.1, 2.7, 0.12]} r={0.02} mat={clay("#DCE9E4", { rough: 0.9 })} />
      <RBox at={[1.62, 1.35, -2.0]} size={[2.1, 2.7, 0.12]} r={0.02} mat={clay("#DCE9E4", { rough: 0.9 })} />
      <RBox at={[0, 2.42, -2.0]} size={[1.2, 0.56, 0.12]} r={0.02} mat={clay("#DCE9E4", { rough: 0.9 })} />
      {[-0.6, 0.6].map((x) => <RBox key={x} at={[x, 1.07, -1.96]} size={[0.08, 2.16, 0.16]} r={0.015} mat={clay("#B98457", { rough: 0.7 })} />)}
      <RBox at={[0, 2.14, -1.96]} size={[1.28, 0.08, 0.16]} r={0.015} mat={clay("#B98457", { rough: 0.7 })} />
      <group position={[-0.56, 0, -1.94]} rotation={[0, -1.75 * open, 0]}>
        <RBox at={[0.55, 1.05, 0]} size={[1.08, 2.06, 0.055]} r={0.012} mat={clay("#C98F5E", { rough: 0.6 })} />
        <Ball at={[1.0, 1.02, 0.06]} r={0.035} mat={metal("#D9A93C")} />
      </group>
      {z > -2.55 ? <Toy at={[0, 0, z]} look={{ ...HERO, top: "#FBFBFB", style: "short", hair: "#6B3A2E" }} pose={{ ...(stop ? { arms: [{ to: [-0.1, 1.0, 0.24], pole: [-1, -0.5, 0] }, { to: [0.1, 0.97, 0.25], pole: [1, -0.5, 0] }] } : w), face: { worry: 1, smile: -0.7, eyes: 1, look: [Math.sin(t * 3), 0], blush: 1, sweat: t * 0.7 } }} onTorso={<Singer glow={0.3} />} /> : null}
      {/* the table; four people on the near side face the door */}
      <RBox at={[0, 0.7, 0.55]} size={[2.9, 0.06, 0.72]} r={0.02} mat={clay("#F7F1E8", { rough: 0.5, coat: 0.2 })} />
      {[-1.3, 1.3].map((x) => <RBox key={x} at={[x, 0.34, 0.55]} size={[0.07, 0.68, 0.5]} r={0.015} mat={clay("#B9B2BE")} />)}
      {[-1.05, -0.35, 0.35, 1.05].map((x, i) => (
        <React.Fragment key={x}>
          <Chair at={[x, 0, 1.12]} yaw={Math.PI} color={["#5B8DEF", "#F2A541", "#7FB069", "#E4738F"][i]} />
          <Toy at={[x, 0, 1.12]} yaw={Math.PI} look={{ ...LOOKS[i + 1], logo: false }} pose={sit({ arms: [{ to: [-0.13, 0.79, 0.36], pole: [-1, -0.4, -0.3] }, { to: [0.13 + 0.02 * Math.sin(t * 7 + i), 0.79, 0.36], pole: [1, -0.4, -0.3] }], head: { pitch: i === 1 || i === 2 ? lerp(0.45, -0.08, look) : lerp(0.45, 0.2, look * (i === 0 ? 1 : 0)) } })} />
          <RBox at={[x, 0.737, 0.62]} size={[0.24, 0.008, 0.32]} r={0.003} mat={clay("#FFFFFF")} rot={[0, 0.1 * (i - 1.5), 0]} />
        </React.Fragment>
      ))}
    </Studio>
  );
};

const Column: React.FC<{ at: V3; pct: number; color: string; k: number }> = ({ at, pct, color, k }) => {
  const n = Math.round((pct * k) / 2);
  return (
    <group position={at}>
      <RBox at={[0, 0.02, 0]} size={[0.78, 0.05, 0.78]} r={0.02} mat={clay("#E8DDD0", { rough: 0.6 })} />
      {Array.from({ length: n }, (_, i) => <mesh key={i} position={[0, 0.075 + i * 0.066, 0]} material={gloss(color)} castShadow receiveShadow><cylinderGeometry args={[0.3, 0.3, 0.056, 44]} /></mesh>)}
    </group>
  );
};
const Columns: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const a = ramp(t, T.thought, Math.max(0.6, T.p46 - T.thought));
  const b = ramp(t, T.p23 - 0.5, 0.7);
  const real = t > T.actual.start - 0.05;
  const relief = ramp(t, T.p23 + 0.3, 0.5);
  const view = shotAt(t, [{ at: 0, c: [0.05, 0.98, 0], h: 3.1, yaw: 0.3, pitch: 0.12 }, { at: T.guess.start, dur: 6, c: [0.1, 0.98, 0], h: 3.0, yaw: -0.05, pitch: 0.1 }, { at: T.actual.start - 0.05, dur: 3, c: [0.12, 0.98, 0], h: 3.0, yaw: -0.16, pitch: 0.12 }]);
  return (
    <>
      <Studio view={view} at={[0.1, 0.9, 0]} area={2.6} fog={[9, 18]}>
        <Toy at={[-1.02, 0, 0.1]} yaw={0.35} look={{ ...HERO, top: "#FBFBFB", style: "short", hair: "#6B3A2E" }} pose={{ arms: real ? [{ swing: 0.1, out: 0.55 * (1 - relief) + 0.2, bend: 0.8 }, { swing: 0.1, out: 0.55, bend: 0.9 }] : [{ swing: 0.05, bend: 0.3 }, { to: [0.07, 1.36, 0.23], pole: [1, -0.9, 0.1] }], head: { yaw: 0.35, roll: real ? 0 : 0.1, pitch: -0.05 }, face: real ? { brow: 1, open: 0.55 * (1 - relief), smile: 0.9, eyes: 1, look: [0.8, 0] } : { worry: 0.9, smile: -0.5, eyes: 1, look: [0.8, 0.5], blush: 0.7 } }} onTorso={<Singer />} />
        <Column at={[0.12, 0, -0.15]} pct={46} color={FEAR} k={a} />
        <Column at={[1.14, 0, -0.15]} pct={23} color={INKY.teal} k={b} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.thought - 0.2)} bg="#FFD43B" size={50}>ճանաչեցին նկարը</Tag>
      <Tag p={[0.12, 0.1 + 0.033 * 46 * a, -0.15]} view={view} dy={-52} on={pop(t, T.p46 - 0.1)} bg={FEAR} line={FEAR} ink="#fff" size={54}>46%</Tag>
      <Tag p={[1.14, 0.1 + 0.033 * 23 * b, -0.15]} view={view} dy={-52} on={pop(t, T.p23)} bg={INKY.teal} line={INKY.teal} ink="#fff" size={54}>23%</Tag>
      <Tag p={[0.12, 0, 0.35]} view={view} dy={38} on={pop(t, T.thought + 0.2)} size={31}>կարծում էին</Tag>
      <Tag p={[1.14, 0, 0.35]} view={view} dy={38} on={pop(t, T.p23 + 0.2)} size={31}>իրականում</Tag>
    </>
  );
};

const Asked: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [-0.32, 0.98, -0.2], h: 3.6, yaw: 0.35, pitch: 0.16 }, { at: T.guess.start, dur: 5, c: [-0.32, 0.98, -0.2], h: 3.4, yaw: -0.05, pitch: 0.12 }]);
  const X = [-1.05, -0.35, 0.35, 1.05];
  return (
    <>
      <Studio view={view} at={[0, 0.8, -0.3]} area={2.8} fog={[9, 18]}>
        <RBox at={[0, 0.7, 0]} size={[2.9, 0.06, 0.72]} r={0.02} mat={clay("#F7F1E8", { rough: 0.5, coat: 0.2 })} />
        {[-1.3, 1.3].map((x) => <RBox key={x} at={[x, 0.34, 0]} size={[0.07, 0.68, 0.5]} r={0.015} mat={clay("#B9B2BE")} />)}
        <Toy at={[-1.72, 0, 0.15]} yaw={0.55} look={{ ...HERO, top: "#FBFBFB", style: "short", hair: "#6B3A2E" }} pose={{ arms: [{ swing: 0.05, bend: 0.3 }, { to: [0.07, 1.36, 0.23], pole: [1, -0.9, 0.1] }], head: { yaw: 0.3, roll: 0.08, pitch: -0.04 }, face: { worry: 0.8, smile: -0.4, eyes: 1, look: [0.9, 0.2 + 0.2 * Math.sin(t * 2)], blush: 0.8 } }} onTorso={<Singer />} />
        {X.map((x, i) => {
          const q = ramp(t, T.who - 0.2 + 0.16 * i, 0.3);
          return (
            <React.Fragment key={x}>
              <Chair at={[x, 0, -0.57]} color={["#5B8DEF", "#F2A541", "#7FB069", "#E4738F"][i]} />
              <Toy at={[x, 0, -0.57]} look={{ ...LOOKS[i + 1], logo: false }} pose={sit({ arms: [{ to: [-0.13, 0.79, 0.36], pole: [-1, -0.4, -0.3] }, q > 0.05 && i % 2 === 0 ? { to: [lerp(0.13, 0.07, q), lerp(0.79, 1.03, q), lerp(0.36, 0.23, q)], pole: [1, -0.9, 0.1] } : { to: [0.13, 0.79, 0.36], pole: [1, -0.4, -0.3] }], head: { roll: 0.12 * q * (i % 2 ? 1 : -1), pitch: lerp(0.3, -0.06, q), yaw: 0.12 * Math.sin(t * 1.4 + i) }, face: { eyes: 1, look: [q * (i % 2 ? 0.7 : -0.7), 0.9 * q], brow: 0.7 * q, smile: 0.1 } })} />
              <RBox at={[x, 0.737, -0.07]} size={[0.24, 0.008, 0.32]} r={0.003} mat={clay("#FFFFFF")} rot={[0, 0.1 * (i - 1.5), 0]} />
            </React.Fragment>
          );
        })}
      </Studio>
      {X.map((x, i) => <Tag key={x} p={[x, 1.6, -0.5]} view={view} dy={-34} on={pop(t, T.who + 0.75 + 0.14 * i)} bg="#FFD43B" size={50}>?</Tag>)}
      <Tag p={[-1.72, 1.86, 0.2]} view={view} dx={10} dy={-92} on={pop(t, T.who - 0.1)} size={44}>քանի՞սը</Tag>
    </>
  );
};

const DARK = "#2A2533";
const STAGE: [number, number][] = [[-1.35, -0.7], [1.35, -0.7], [-0.7, -1.7], [0.7, -1.7], [-2.05, -1.7], [2.05, -1.7], [0, -2.7], [-1.4, -2.7], [1.4, -2.7]];
const Stage: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const mine = ramp(t, T.name - 0.4, 0.35);
  const far = ramp(t, T.every - 0.9, 0.5);
  const view = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 2.6, yaw: 0.3, pitch: 0.06 }, { at: T.spot.start, dur: 4.5, c: [0, 1.15, 0], h: 2.3, yaw: 0, pitch: 0.06 }, { at: T.every - 1.1, dur: 1.8, c: [0, 0.95, -1.0], h: 4.4, yaw: -0.1, pitch: 0.3 }, { at: T.every + 0.7, dur: 5, c: [0, 0.95, -1.0], h: 4.2, yaw: 0.12, pitch: 0.28 }]);
  let on = 0;
  const people = STAGE.map(([x, z], i) => { const k = ramp(t, T.every - 0.25 + 0.11 * i, 0.22); on += k; return { x, z, k, i }; });
  return (
    <>
      <Studio view={view} at={[0, 1, -0.8]} area={3.6} floor={false} bg={DARK} fog={[4, 11]} fogColor={DARK} light={0.35 + 1.5 * mine + 0.08 * on} ambient={0.24 + 0.22 * mine + 0.03 * on} keyDir={[0.8, 5, 4]} keyColor="#ffe7b0">
        <RBox at={[0, -0.06, -1]} size={[12, 0.12, 9]} r={0.02} mat={clay("#3B3446", { rough: 0.6, coat: 0.2 })} />
        {far > 0.01 ? people.map(({ x, z, k, i }) => (
          <React.Fragment key={i}>
            <Toy at={[x, 0, z]} yaw={-x * 0.12} look={{ ...LOOKS[i], logo: false }} pose={{ arms: k > 0.5 ? (i % 2 ? [{ to: [-0.1, 1.1, 0.2], pole: [-1, -0.5, 0] }, { swing: 0.05, bend: 0.3 }] : [{ swing: 0.1, out: 0.3, bend: 1.2 }, { swing: 0.1, out: 0.3, bend: 1.2 }]) : undefined, head: { pitch: 0.38 * k }, face: { eyes: 1, worry: 0.9 * k, look: [0, -1], smile: -0.2 } }} />
            <Cone at={[x, 0, z]} k={k} r={0.5} h={3.3} dark />
          </React.Fragment>
        )) : null}
        <Toy look={HERO} pose={{ arms: [{ swing: 0.1, out: 0.28, bend: 0.9 }, { swing: 0.1, out: 0.28, bend: 0.9 }], face: far > 0.5 ? { brow: 1, open: 0.35, eyes: 1, look: [Math.sin(t * 1.8), 0.1] } : { worry: 1, smile: -0.8, eyes: 0.85, blush: 1, sweat: t * 0.7 }, head: { yaw: far > 0.5 ? 0.5 * Math.sin(t * 1.8) : 0.05 * Math.sin(t * 3) } }} onTorso={<Stain />} />
        <Cone at={[0, 0, 0]} k={mine} r={0.66} dark />
      </Studio>
    </>
  );
};

const Wait: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const run = clamp01((t - T.m15 + 0.4) / Math.max(1, T.p51 - T.m15 + 0.3));
  const dim = lerp(1, 0.45, ramp(t, T.p37 - 0.4, 0.8)) * lerp(1, 0.75, ramp(t, T.dim - 0.2, 0.6));
  const view = shotAt(t, [{ at: 0, c: [0.2, 1.15, 0], h: 2.9, yaw: 0.35, pitch: 0.1 }, { at: T.wait.start, dur: 4, c: [0.2, 1.15, 0], h: 2.7, yaw: 0.05, pitch: 0.08 }, { at: T.carded - 0.4, dur: 1.2, c: [-0.02, 1.15, 0], h: 3.15, yaw: -0.05, pitch: 0.1 }]);
  const calm = ramp(t, T.p37 - 0.6, 0.8);
  const two = ramp(t, T.carded - 0.2, 0.6);
  const M = -run * Math.PI / 2; // fifteen minutes: a quarter turn of the minute hand
  const CL: V3 = [0.78, 1.95, -0.55];
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={2.5} fog={[8, 16]}>
        <Chair at={[-0.2, 0, 0]} yaw={0.1} color="#F2A541" />
        <Toy at={[-0.2, 0, 0]} yaw={0.1} look={{ ...HERO, top: "#FBFBFB", style: "short", hair: "#6B3A2E" }} pose={sit({ lean: 0.1 * (1 - calm), feet: [{ p: [-0.1, 0.03 * (1 - calm) * Math.abs(Math.sin(t * 11)), 0.4] }, { p: [0.1, 0, 0.4] }], head: { pitch: 0.12 * (1 - calm), yaw: 0.25 * Math.sin(t * 0.9) }, face: calm > 0.5 ? { smile: 0.5, eyes: 1 } : { worry: 0.9, smile: -0.6, eyes: 1, look: [0.5, 0.3], blush: 0.8 } })} onTorso={<Singer />} />
        <Cone at={[-0.2, 0, 0.12]} k={dim} r={0.62} h={2.55} />
        {two > 0.02 ? (
          <group position={[-1.18, -2.6 * (1 - two), 0.1]}>
            <Toy yaw={0.2} look={{ ...HERO, top: "#FBFBFB", hair: "#B98A4E" }} pose={{ arms: [{ swing: 0.1, out: 0.3, bend: 0.9 }, { swing: 0.1, out: 0.3, bend: 0.9 }], face: { worry: 1, smile: -0.8, eyes: 1, look: [Math.sin(t * 2.4), 0], blush: 1, sweat: t * 0.7 } }} onTorso={<Singer />} />
            <Cone at={[0, 0, 0]} k={two} r={0.5} h={2.55} />
          </group>
        ) : null}
        <group position={CL} rotation={[0, -0.12, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { rough: 0.4, coat: 0.5 })} castShadow><cylinderGeometry args={[0.37, 0.37, 0.06, 56]} /></mesh>
          <mesh material={gloss(INKY.dark)} castShadow><torusGeometry args={[0.375, 0.035, 16, 64]} /></mesh>
          {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.3 * Math.sin((i * Math.PI) / 6), 0.3 * Math.cos((i * Math.PI) / 6), 0.036]} size={[i % 3 ? 0.014 : 0.024, i % 3 ? 0.04 : 0.065, 0.008]} rot={[0, 0, (-i * Math.PI) / 6]} r={0.004} mat={clay(INKY.dark)} shadow={false} />)}
          {run > 0.01 ? <mesh position={[0, 0, 0.034]} material={clay("#FFD43B", { opacity: 0.75, emissive: "#FFD43B", glow: 0.2 })}><circleGeometry args={[0.27, 40, Math.PI / 2 + M, -M]} /></mesh> : null}
          <Seg a={[0, 0, 0.045]} b={[0.27 * Math.sin(-M), 0.27 * Math.cos(-M), 0.045]} r={0.013} mat={clay(INKY.dark)} shadow={false} />
          <Seg a={[0, 0, 0.045]} b={[-0.12, 0.13, 0.045]} r={0.017} mat={clay(INKY.red)} shadow={false} />
        </group>
      </Studio>
      <Tag p={[CL[0], CL[1] - 0.52, CL[2]]} view={view} on={pop(t, T.m15)} bg="#FFD43B" size={42}>15 րոպե</Tag>
      <Tag x={540} y={236} on={pop(t, T.carded)} bg="#FFD43B" size={46}>կարծում էին՝ կնկատի</Tag>
      <Tag p={[-1.18, 2.0, 0.1]} view={view} dy={-10} on={pop(t, T.p51)} bg={FEAR} line={FEAR} ink="#fff" size={54}>51%</Tag>
      <Tag p={[-0.2, 1.7, 0.1]} view={view} dy={-10} on={pop(t, T.p37)} bg={FEAR} line={FEAR} ink="#fff" size={54}>37%</Tag>
      <Tag p={[-1.18, 0, 0.5]} view={view} dy={18} on={pop(t, T.p51 - 0.1)} size={32}>անմիջապես</Tag>
    </>
  );
};

const Speech: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const calm = ramp(t, T.told + 0.9, 0.9);
  const note = during(t, T.told - 0.4, T.told + 1.9, 0.35);
  const sh = (1 - calm) * Math.sin(t * 38);
  const good = ramp(t, T.better - 0.4, 0.5);
  const view = shotAt(t, [{ at: 0, c: [0, 0.8, 0], h: 2.8, yaw: -0.35, pitch: 0.14 }, { at: T.speech.start, dur: 4, c: [0, 0.8, 0.1], h: 2.5, yaw: 0.05, pitch: 0.12 }, { at: T.better - 1.0, dur: 1.6, c: [0, 0.72, 0.3], h: 2.9, yaw: 0.2, pitch: 0.2 }]);
  const beat = 1 + (0.22 - 0.16 * calm) * Math.pow(Math.abs(Math.sin(t * lerp(6.5, 2.6, calm))), 5);
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0.3]} area={2.7} fog={[8, 16]}>
        <RBox at={[0, 0.06, -0.15]} size={[2.3, 0.12, 1.3]} r={0.03} mat={clay("#C98F5E", { rough: 0.6 })} />
        <Toy at={[-0.36, 0.12, -0.1]} yaw={0.12} look={{ top: "#5B8DEF", hair: "#2C2430", style: "bob", legs: "#3B3642", logo: false }} pose={{ hip: -0.05 * (1 - calm), feet: [{ p: [-0.1 + 0.012 * sh, 0, 0] }, { p: [0.1 - 0.012 * sh, 0, 0] }], side: 0.008 * sh,
          arms: good > 0.3 ? [{ to: [-0.42, 1.25 + 0.08 * Math.sin(t * 3), 0.28], pole: [-1, -0.4, 0] }, { to: [0.4, 1.3 + 0.08 * Math.cos(t * 3.4), 0.28], pole: [1, -0.4, 0] }] : [{ to: [-0.14, 1.0, 0.26 + 0.008 * sh], pole: [-1, -0.3, 0] }, { to: [0.16, 1.02, 0.27 - 0.008 * sh], pole: [1, -0.3, 0] }],
          face: calm > 0.5 ? { smile: 1, open: good > 0.3 ? 0.3 + 0.35 * Math.abs(Math.sin(t * 8)) : 0, eyes: 1, blush: 0.4 } : { worry: 1, smile: -0.9, open: 0.18 + 0.12 * Math.abs(Math.sin(t * 20)), eyes: 1, blush: 1, sweat: t }, head: { yaw: good * 0.35 * Math.sin(t * 1.6), pitch: note > 0.5 ? 0.25 : 0, roll: 0.01 * sh } }}>
          <group position={[0.06, 1.16, 0.15]} scale={0.052 * beat}><HeartBall color={calm > 0.5 ? INKY.teal : "#E3203F"} /></group>
        </Toy>
        {/* the lectern stands beside the speaker, so the shaking knees show */}
        <group position={[0.5, 0.12, 0.05]} rotation={[0, -0.45, 0]}>
          <Seg a={[0, 0, 0]} b={[0, 0.92, 0]} r={0.045} mat={clay("#8A5A35", { rough: 0.6 })} />
          <RBox at={[0, 0.02, 0]} size={[0.42, 0.05, 0.36]} r={0.02} mat={clay("#8A5A35", { rough: 0.6 })} />
          <RBox at={[0, 0.97, 0]} size={[0.52, 0.05, 0.38]} r={0.02} rot={[0.35, 0, 0]} mat={clay("#A8713F", { rough: 0.6 })} />
          <Seg a={[0.12, 0.98, -0.12]} b={[0.02, 1.22, -0.02]} r={0.01} mat={metal(INKY.dark)} />
          <Ball at={[0.01, 1.24, -0.01]} r={[0.034, 0.045, 0.034]} mat={clay(INKY.dark, { rough: 0.9 })} />
          <group position={[0, lerp(1.7, 1.03, note), 0.03]} rotation={[-1.1, 0, 0.1]} scale={Math.max(0.001, note)}><RBox at={[0, 0, 0]} size={[0.3, 0.22, 0.008]} r={0.003} mat={clay("#FFF6CF")} /></group>
        </group>
        {/* the audience, seen from behind */}
        {Array.from({ length: 9 }, (_, i) => {
          const row = i < 4 ? 0 : 1;
          const x = row ? (i - 6) * 0.5 : (i - 1.5) * 0.52;
          const clap = good * Math.abs(Math.sin(t * 9 + i));
          return (
            <group key={i} position={[x, 0.22 + 0.05 * clap, 1.05 + 0.5 * row]}>
              <MiniHead at={[0, 0.12, 0]} r={0.17} hair={["#4A3428", "#8A5A35", "#2C2430", "#B98A4E"][i % 4]} look={Math.PI} />
              <Ball at={[0, 0.105, 0.035]} r={[0.172, 0.165, 0.15]} mat={clay(["#4A3428", "#8A5A35", "#2C2430", "#B98A4E"][i % 4], { rough: 0.85 })} />
              <Seg a={[-0.15, -0.12, 0]} b={[0.15, -0.12, 0]} r={0.085} mat={clay(LOOKS[i].top ?? "#888888", { rough: 0.8 })} />
              <Ball at={[0, -0.26, 0]} r={[0.19, 0.24, 0.13]} mat={clay(LOOKS[i].top ?? "#888888", { rough: 0.8 })} />
              {good > 0.3 ? [-1, 1].map((s) => { const h: V3 = [s * lerp(0.15, 0.035, clap), 0.4, -0.12]; return <React.Fragment key={s}><Seg a={[s * 0.2, -0.12, 0]} b={[s * 0.27, 0.12, -0.05]} r={0.05} mat={clay(LOOKS[i].top ?? "#888888", { rough: 0.8 })} /><Seg a={[s * 0.27, 0.12, -0.05]} b={h} r={0.042} mat={clay(LOOKS[i].top ?? "#888888", { rough: 0.8 })} /><Ball at={h} r={0.05} mat={clay("#F7CBA6")} /></React.Fragment>; }) : null}
            </group>
          );
        })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.told + 0.1) * (1 - ramp(t, T.better + 1.4, 0.3))} bg="#FFD43B" size={42}>հուզմունքդ քիչ է երևում</Tag>
    </>
  );
};
const HeartBall: React.FC<{ color: string }> = ({ color }) => {
  const m = gloss(color, { emissive: color, glow: 0.3 });
  return (
    <group>
      {[-1, 1].map((s) => <Seg key={s} a={[s * 0.5, 0.35, 0]} b={[0, -0.65, 0]} r={0.62} r2={0.16} mat={m} shadow={false} />)}
    </group>
  );
};

const Close: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const own = ramp(t, T.others - 0.3, 0.8);
  const wipe = clamp01((t - T.clean + 0.3) / 2.0);
  const view = shotAt(t, [{ at: 0, c: [0, 1.25, 0], h: 1.35, yaw: 0.25 }, { at: T.close.start, dur: 2.4, c: [0, 1.28, 0], h: 1.2, yaw: 0.02 }, { at: T.others - 0.6, dur: 1.4, c: [0, 0.95, -0.3], h: 3.7, yaw: -0.15, pitch: 0.26 }, { at: T.others + 0.8, dur: 6, c: [0, 0.95, -0.3], h: 3.5, yaw: 0.12, pitch: 0.24 }]);
  const wx = 0.07 + 0.11 * Math.sin(t * 7), wy = 1.1 + 0.03 * Math.cos(t * 9);
  return (
    <Studio view={view} at={[0, 0.9, -0.2]} area={3.0} fog={[9, 18]}>
      {t > T.others - 0.7 ? <Ring t={t} stare={1 - own} own={own} /> : null}
      <Toy look={HERO} pose={{ arms: [{ swing: 0.05, bend: 0.3 }, wipe < 1 ? { to: [wx, wy, 0.21], pole: [1, -0.6, 0] } : { swing: 0.1, out: 0.3, bend: 0.8 }], head: { pitch: wipe < 1 ? 0.3 : 0, yaw: wipe >= 1 ? 0.45 * Math.sin(t * 1.9) : 0 }, face: wipe < 1 ? { smile: 0.4, eyes: 1, look: [0, -1] } : { smile: 1, eyes: 1, brow: 0.6, look: [Math.sin(t * 1.9), 0] } }} onTorso={<Stain k={1 - 0.72 * wipe} />}>
        {wipe < 1 ? <RBox at={[wx, wy + 0.01, 0.19]} size={[0.12, 0.1, 0.03]} r={0.014} rot={[0, 0, 0.3 * Math.sin(t * 11)]} mat={clay("#CFE8F3", { rough: 0.9 })} /> : null}
      </Toy>
    </Studio>
  );
};

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6;
  const cuts = [T.shirt.start - 0.05, T.enter - 0.9, T.guess.start - 0.05, T.thought - 0.55, T.spot.start - 0.05, T.wait.start - 0.05, T.speech.start - 0.05, T.close.start - 0.05, end + 0.25];
  const dip = Math.max(...cuts.map((c) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shots = [Hook, Room, Room, Asked, Columns, Stage, Wait, Speech, Close];
  const Sh = shots[cuts.filter((c) => t >= c).length];
  const first = (on: number) => <Title text="Բոլորը նայո՞ւմ են|շապիկիդ" on={on} size={74} />;
  return (
    <>
      {Sh ? <Sh t={t} T={T} /> : <Hook t={Math.min(0.3, t - end - 0.25)} T={T} />}
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.shirt.start ? first(1 - ramp(t, T.shirt.start - 0.35, 0.3)) : null}
      {t > T.others - 0.1 ? <Title text="Մյուսները երևի|իրենց հետքն են նայում" on={ramp(t, T.others - 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={62} /> : null}
      {t > end + 0.3 ? first(ramp(t, end + 0.3, 0.4)) : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: 0.93, name: "pop" }, { t: T.all, name: "thud" }, { t: T.shirt.start - 0.35, name: "whoosh" }, { t: T.enter + 0.2, name: "swish" }, { t: T.p46, name: "pluck1" }, { t: T.p23, name: "pluck3" }, { t: T.spot.start - 0.35, name: "whoosh" },
    { t: T.name - 0.4, name: "click" }, { t: T.every, name: "click" }, { t: T.every + 0.45, name: "click" }, { t: T.m15, name: "tick" }, { t: T.p37, name: "ding" }, { t: T.better, name: "ding" }, { t: T.others, name: "chime" },
  ];
};
export const STAIN: StudioDef = { id: "StainSpotlight", short: "stain_spotlight", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
