// plane_ears: why the ears block on a plane (03_shorts/plane_ears: script, FACTS.md). 3D studio (DECISIONS #77); replaces PlaneEars.tsx (v2).
//   hook      a passenger holds an ear; no plug in it; the camera goes into the ear: the air behind the drum glows
//   pocket    the ear cut open: drum, middle ear, the tube to the throat; it opens on a swallow and on a yawn
//   cabin     the cabin's air gets thin; a slice of the plane climbs beside a mountain: about lake Sevan, up to about 2400 m
//   climb     outside air thins, the drum bends out; a bag of chips swells; the extra air leaves easily
//   descent   the other way round; a bottle crumples; the tube lets air out but squeezes shut against air that wants in; it hurts more on the way down
//   early     the longer one waits the harder it shuts; back to the start of the descent
//   fix       swallow, yawn, gum; a gentle blow; no force; a doctor; the little one's bottle
//   takeaway  the drive from Yerevan to Sevan; a pressure gauge in the head; the weight of the air above it
// Colours: blue = the air outside, orange = the air behind the drum, red = pain. The pressure story is one function of time (`pressures`); dots, drum, bones,
// arrows and tube follow from it. The number of dots is exaggerated (1 on the ground, 0.62 in the air; really about 0.8), the heights on the ruler are true.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { HeadSection } from "./anatomy";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, H, INKY, Lathe, Puff, RBox, Seg, Studio, Tag, Toy, Tube, W, clay, curveAt, gloss, metal, screenOf, shotAt } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { AIR_OUT, EarSection, PAIN, drumBend } from "./parts/ear";
import type { EarP } from "./parts/ear";
import { AirDots, Airplane, Cabin, Clouds, PASSENGER, PITCH_X, PlaneSeat } from "./parts/plane";
import { Baby } from "./parts/baby";
import { Call, Num } from "./parts/labels";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Peep } from "./parts/peep";
import { Land } from "./parts/rail";
import { Chair, CoatFront, CoatSkirt, Glasses, Stetho } from "./parts/things";
import { Car } from "./parts/winter";
import { once } from "./parts/merge";
import RAW from "../data/plane_ears.json";

const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };

const times = (S: Timeline) => ({
  nothing: S.at("hook", "ոչինչ"), blame: S.at("hook", "Մեղավորն"), air: S.at("hook", "օդն"),
  pocket: S.beat("pocket"), small: S.at("pocket", "փոքրիկ"), middle: S.at("pocket", "միջին"), full: S.at("pocket", "օդով"), narrow: S.at("pocket", "նեղ"), throat: S.at("pocket", "կոկորդ"), shut: S.at("pocket", "փակ"), swallow: S.at("pocket", "կուլ"), yawn: S.at("pocket", "հորանջում"),
  cabin: S.beat("cabin"), thin: S.at("cabin", "նոսրանում"), hills: S.at("cabin", "ինչպես"), some: S.at("cabin", "Որոշ"), b787: S.at("cabin", "787"), sevan: S.at("cabin", "Սևանի"), others: S.at("cabin", "մյուսներում"), m2400: S.at("cabin", "2400"),
  climb: S.beat("climb"), outs: S.at("climb", "դրսի"), weak: S.at("climb", "թուլանում"), stays: S.at("climb", "մնում"), drumOut: S.at("climb", "դուրս", 0), bagCut: S.at("climb", "Նույն"), swells: S.at("climb", "ուռչում"), extra: S.at("climb", "Ավելորդ"), leaves: S.at("climb", "դուրս", 1), opens: S.at("climb", "բացվում"),
  descent: S.beat("descent"), again: S.at("descent", "Դրսի"), dense: S.at("descent", "խտանում"), drumIn: S.at("descent", "ներս", 0), botCut: S.at("descent", "Այդպես"), crump: S.at("descent", "ճմռթվում"), valve: S.at("descent", "Իսկ"), easy: S.at("descent", "հեշտ"), but: S.at("descent", "բայց"), hard: S.at("descent", "դժվարությամբ"), why: S.at("descent", "Դրա"), hurts: S.at("descent", "ցավում"), upW: S.at("descent", "բարձրանալիս"),
  early: S.beat("early"), grows: S.at("early", "մեծանում"), tight: S.at("early", "ամուր"), noSwallow: S.at("early", "կուլ"), noHelp: S.at("early", "չի"), help: S.at("early", "Դրա"), soon: S.at("early", "վաղ"),
  fix: S.beat("fix"), gulp: S.at("fix", "Կուլ"), yawn2: S.at("fix", "հորանջիր"), gum: S.at("fix", "ծամոն"), nose: S.at("fix", "քիթդ"), gentle: S.at("fix", "մեղմ"), blow: S.at("fix", "փչիր"), ifnot: S.at("fix", "Եթե"), noForce: S.at("fix", "ուժ"), strong: S.at("fix", "Ուժեղ"), doctor: S.at("fix", "բժշկի"), little: S.at("fix", "Իսկ"), bottle: S.at("fix", "շիշ"), dummy: S.at("fix", "ծծակ"),
  take: S.beat("takeaway"), yer: S.at("takeaway", "Երևանից"), m900: S.at("takeaway", "900"), inHead: S.at("takeaway", "Քո"), gauge: S.at("takeaway", "ճնշաչափ"), airToo: S.at("takeaway", "օդն"), weight: S.at("takeaway", "կշիռ"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the pressures: outside, behind the drum, and how open the tube is
const LOW = 0.62;
const blip = (t: number, a: number, d = 0.85) => clamp01((t - a) / 0.18) * clamp01((a + d - t) / 0.25);
const pressures = (t: number, T: Tm) => {
  let out = 1, inner = 1, open = 0, flow = 0, clamp = 0;
  if (t < T.pocket.start) inner = 0.74; // the hook is a landing: the drum is pressed in
  else if (t < T.climb.start) open = Math.max(blip(t, T.swallow), blip(t, T.yawn));
  else if (t < T.descent.start) {
    out = lerp(1, LOW, smooth((t - T.outs) / 3.4));
    const k = smooth((t - T.leaves + 0.35) / 1.9);
    inner = lerp(1, LOW, k); open = clamp01((t - T.leaves + 0.55) / 0.3) * clamp01((T.descent.start - 0.35 - t) / 0.4); flow = open * (k < 0.97 ? 1 : 0);
  } else if (t < T.valve) { out = lerp(LOW, 1, smooth((t - T.dense + 0.2) / 2.0)); inner = LOW; }
  else if (t < T.early.start) { const o = blip(t, T.easy - 0.15, 1.15); open = o; flow = o; out = t < T.but ? LOW : lerp(LOW, 0.9, smooth((t - T.but) / 0.8)); inner = t < T.but ? lerp(0.8, LOW, smooth((t - T.easy) / 1.0)) : LOW; clamp = smooth((t - T.but - 0.2) / 0.5); }
  else if (t < T.fix.start) { const g = smooth((t - T.grows) / 4.2); out = lerp(0.68, 1, g); inner = LOW; clamp = 0.25 + 0.75 * smooth((t - T.tight + 0.6) / 1.2); }
  else if (t < T.take.start) { out = 0.8; const k = smooth((t - T.gentle) / 1.3); inner = lerp(LOW, 0.8, k); open = clamp01((t - T.gentle) / 0.25) * clamp01((T.ifnot - 0.3 - t) / 0.3); flow = -open; }
  return { out, inner, open, flow, clamp };
};
const press = (t: number, T: Tm): EarP => { const P = pressures(t, T); return { t, ...P, pain: clamp01((drumBend(P.out, P.inner) - 0.35) * 1.6) }; };

// ================================================================ the passenger
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose } | null;
const Person: React.FC<{ at?: V3; yaw?: number; look?: ToyLook; pose: ToyPose; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode }> = ({ at = [0, 0, 0], yaw = Math.PI / 2, look = HERO, pose, hands = [], children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return (
    <Toy at={at} yaw={yaw} look={look} pose={pose} {...p}>
      {hands.map((h) => h ? <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.top ?? INKY.teal} /></group> : null)}
      {children}
    </Toy>
  );
};
const REST = { to: [0.27, 0.68, 0.24] as V3, pole: [1, -0.4, -0.3] as V3 };
const RESTR = { to: [-0.27, 0.68, 0.24] as V3, pole: [-1, -0.4, -0.3] as V3 };
const EARH = { to: [-0.262, 1.165, 0.035] as V3, pole: [-1, -0.35, 0.5] as V3 };
const holdEar = (k: number): ToyPose => ({ ...PASSENGER, arms: [{ to: [lerp(RESTR.to[0], EARH.to[0], k), lerp(RESTR.to[1], EARH.to[1], k), lerp(RESTR.to[2], EARH.to[2], k)], pole: EARH.pole }, REST] });
const HANDEAR: HandSpec = { i: 0, dir: [0.12, 1, -0.22], up: [-1, 0.1, 0.1], pose: "flat" };
const EARW: V3 = [0.012, 1.257, 0.2]; // the passenger's right ear in the cabin
const NEIGHBOURS: ToyLook[] = [{ top: "#8A78A8", hair: "#8A5A35", style: "bob", logo: false }, { top: "#F2C230", hair: "#2C2430", style: "short", logo: false }];
const Plug: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <Lathe at={at} name="pe-plug" pts={[[0, 0], [0.02, 0.004], [0.026, 0.02], [0.03, 0.05], [0.032, 0.062], [0, 0.064]]} rot={[-Math.PI / 2, 0, 0]} scale={[s, s, s]} mat={clay("#F2D13A", { rough: 0.9 })} />;

const Sore: React.FC<ShotP> = ({ t, T }) => {
  const away = smooth((t - T.nothing + 0.55) / 0.5), k = 1 - away, throb = 0.5 + 0.5 * Math.sin(t * 7);
  const pose: ToyPose = { ...holdEar(lerp(k, 0.0, 0)), head: { roll: -0.16 * k, yaw: 0.0 }, face: { eyes: k > 0.5 ? 0.55 : 1, worry: 1, smile: -0.8, brow: 0.2, blush: 0.4 } };
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.08, 0.02], h: 1.12, yaw: 0.86, pitch: 0.07 }, { at: 0, dur: 2.4, c: [0.02, 1.1, 0.02], h: 1.04, yaw: 0.72 }, { at: T.nothing - 0.4, dur: 1.0, c: [0.05, 1.245, 0.16], h: 0.5, yaw: 0.3, pitch: 0.04 }, { at: T.blame - 0.35, dur: 0.6, c: EARW, h: 0.12, yaw: 0.1 }]);
  const no = pop(t, T.nothing + 0.1), px = screenOf([0.012, 1.257, 0.24], cam), ear = screenOf([-0.04, 1.3, 0.24], cam);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg="#EFEAE0">
        <Cabin t={t} climb={0.55 - 0.05 * t} pitch={-0.14} seats={[-1, 0]}>
          <Person look={HERO} pose={pose} hands={[k > 0.02 ? HANDEAR : { i: 0, dir: [0.1, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }]} />
          <Toy at={[-PITCH_X, 0, 0]} yaw={Math.PI / 2} look={NEIGHBOURS[0]} pose={{ ...PASSENGER, arms: [RESTR, REST], face: { smile: 0.5, eyes: 0.1 } }} />
          {no > 0.02 ? <Plug at={[0.012, 1.257, 0.3]} s={1.3 * Math.min(1, no)} /> : null}
        </Cabin>
      </Studio>
      {k > 0.3 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(k * 1.5) }}><g stroke={PAIN} strokeWidth={15} strokeLinecap="round">{[-2.75, -2.3, -1.85].map((a, i) => { const r0 = 118 + 10 * throb, L = 46 + 18 * throb; return <line key={i} x1={ear.x + r0 * Math.cos(a)} y1={ear.y + r0 * Math.sin(a)} x2={ear.x + (r0 + L) * Math.cos(a)} y2={ear.y + (r0 + L) * Math.sin(a)} />; })}</g></svg> : null}
      {no > 0.3 && t < T.blame - 0.1 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><g stroke={PAIN} strokeWidth={20} strokeLinecap="round">{[[-1, 1], [1, 1]].map(([a, b], i) => { const q = smooth((t - T.nothing - 0.35 - 0.12 * i) / 0.18), L = 62; return q <= 0 ? null : <line key={i} x1={px.x - a * L} y1={px.y - b * L} x2={px.x - a * L + 2 * a * L * q} y2={px.y - b * L + 2 * b * L * q} />; })}</g></svg> : null}
    </>
  );
};
const Inside: React.FC<ShotP> = ({ t, T }) => {
  const g = ramp(t, T.air - 0.05, 0.35), cam = shotAt(t, [{ at: 0, c: [-0.9, 0, 0], h: 0.7, yaw: -0.2 }, { at: T.blame - 0.05, dur: 1.5, c: [0.12, -0.02, 0.1], h: 2.3, yaw: 0.16 }, { at: T.air + 0.8, dur: 1.4, c: [0.2, 0.0, 0.1], h: 2.05, yaw: 0.02 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.4} floor={false}><EarSection {...press(t, T)} glow={g * (0.75 + 0.25 * Math.sin(t * 6))} /></Studio>
      <Call p={[0.44, 0.16, 0.3]} view={cam} x={745} y={400} on={pop(t, T.air)} bg="#FFD9A8" size={66}>օդ</Call>
    </>
  );
};

// ================================================================ the face beside the ear
const FaceIn: React.FC<{ t: number; x: number; y: number; w?: number; on: number; swallow?: number; yawn?: number; face?: ToyPose["face"]; line?: string; over?: React.ReactNode }> = ({ t, x, y, w = 300, on, swallow = -9, yawn = -9, face = {}, line = "#2E2933", over }) => {
  const s = clamp01((t - swallow) / 0.8), g = s > 0 && s < 1 ? Math.sin(Math.PI * s) : 0, o = clamp01((t - yawn) / 0.35) * clamp01((yawn + 1.15 - t) / 0.3);
  return (
    <Peep x={x} y={y} w={w} h={w} round on={on} line={line} bg="#DDE9F2" view={{ pos: [0.55, 1.55, 2.6], look: [0, 1.5, 0.02], fov: 13.5 }} at={[0, 1.4, 0]} area={1} over={over}>
      <Toy look={HERO} pose={{ arms: [{ swing: 0 }, { swing: 0 }], head: { pitch: 0.1 * g - 0.22 * o }, face: { ...face, eyes: o > 0.3 ? 0.08 : g > 0.3 ? 0.2 : face?.eyes ?? 1, open: o, smile: g > 0.1 ? 0 : face?.smile ?? 0.4 } }} />
      <Ball at={[0, 1.375 + 0.05 * g, 0.056]} r={[0.022, 0.026, 0.02]} mat={clay("#F3BE97")} />
    </Peep>
  );
};
const Pocket: React.FC<ShotP> = ({ t, T }) => {
  const P = press(t, T), tube = during(t, T.narrow - 0.1, T.shut + 0.3, 0.3);
  const cam = shotAt(t, [{ at: 0, c: [-0.05, -0.02, 0.1], h: 2.75, yaw: -0.2 }, { at: T.pocket.start, dur: 2.2, c: [0.05, 0.0, 0.1], h: 1.9, yaw: -0.05 }, { at: T.small - 0.2, dur: 1.6, c: [0.32, 0.03, 0.1], h: 1.45, yaw: 0.12 }, { at: T.narrow - 0.5, dur: 2.6, c: [0.66, -0.52, 0.1], h: 1.6, yaw: 0.2 }, { at: T.shut - 0.3, dur: 1.6, c: [0.22, -0.2, 0.1], h: 2.35, yaw: -0.04 }]);
  const lab = (a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.25));
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.4} floor={false}>
        <EarSection {...P} glow={during(t, T.small, T.narrow - 0.4, 0.4) * 0.8} drumGlow={during(t, T.pocket.start + 0.1, T.small, 0.25)} tubeGlow={tube} tubeTo={smooth((t - T.narrow) / 2.0)} dots />
      </Studio>
      <Call p={[0.12, 0.14, 0.3]} view={cam} x={300} y={410} on={lab(T.pocket.start + 0.15, T.small - 0.1)} bg="#F9C6DA" size={50}>թմբկաթաղանթ</Call>
      <Call p={[0.45, 0.3, 0.3]} view={cam} x={720} y={400} on={lab(T.middle - 0.1, T.narrow - 0.5)} bg="#FFD9A8" size={52}>միջին ականջ</Call>
      <Call p={[1.18, -1.12, 0.3]} view={cam} x={330} y={960} on={lab(T.throat - 0.1, T.shut - 0.2)} bg="#FFFFFF" size={52}>կոկորդ</Call>
      <Tag p={[0.7, -0.62, 0.3]} view={cam} dx={-215} dy={-6} on={lab(T.shut - 0.1, T.swallow - 0.15)} size={46}>փակ</Tag>
      <Tag p={[0.7, -0.62, 0.3]} view={cam} dx={-215} dy={-6} on={P.open ?? 0} size={46} bg="#B9E8C6">բաց</Tag>
      <FaceIn t={t} x={255} y={925} on={pop(t, T.shut + 0.6)} swallow={T.swallow - 0.05} yawn={T.yawn - 0.15} />
    </>
  );
};

// ================================================================ the cabin's air, and how high that feels
const Thin: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.cabin.start - 0.2) / 2.3), cam = shotAt(t, [{ at: 0, c: [0.0, 1.05, 0], h: 1.75, yaw: 0.55, pitch: 0.06 }, { at: T.cabin.start, dur: 3, c: [0.02, 1.08, 0], h: 1.55, yaw: 0.32 }]);
  return (
    <Studio view={cam} at={[0, 1, 0]} area={2.6} floor={false} bg="#EFEAE0">
      <Cabin t={t} climb={k} pitch={0.13 * (1 - smooth((t - T.thin) / 1.4))} seats={[-1, 0, 1]}>
        <Person pose={{ ...PASSENGER, arms: [RESTR, REST], face: { smile: 0.5, look: [0.4, 0.1] } }} hands={[{ i: 0, dir: [0.1, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }]} />
        <Toy at={[-PITCH_X, 0, 0]} yaw={Math.PI / 2} look={NEIGHBOURS[0]} pose={{ ...PASSENGER, arms: [RESTR, REST], face: { smile: 0.6 } }} />
        <AirDots seed="th" n={96} p={lerp(1, LOW, smooth((t - T.thin + 0.8) / 2.2))} box={[[-1.3, 0.75, 0.28], [1.0, 1.85, 0.62]]} t={t} r={0.0235} color={AIR_OUT} />
      </Cabin>
    </Studio>
  );
};
const yOf = (m: number) => (m * 1.9) / 3000;
const prof = (x: number) => x < 0.0 ? yOf(930) + 0.012 * Math.sin(x * 14) : x < 0.7 ? lerp(yOf(930), yOf(1900) + 0.035, smooth(x / 0.7)) : x < 1.2 ? yOf(1900) + 0.035 : lerp(yOf(1900) + 0.035, yOf(2750), smooth((x - 1.2) / 0.2));
const XS = Array.from({ length: 60 }, (_, i) => -0.3 + (i / 59) * 1.82);
const Massif: React.FC<{ road?: number }> = ({ road = 0 }) => (
  <group>
    <Puff name="pe-mass" pts={[...XS.map((x) => [x, prof(x)] as [number, number]), [1.52, 0], [-0.3, 0]]} at={[0, 0, -0.45]} depth={0.62} bevel={0.03} smooth={false} mat={clay("#9CC46A", { rough: 0.95 })} />
    <Puff name="pe-mass2" pts={[...XS.map((x) => [x, prof(x) - 0.1] as [number, number]), [1.52, 0], [-0.3, 0]]} at={[0, 0, -0.42]} depth={0.6} bevel={0.036} smooth={false} mat={clay("#C9A27A", { rough: 0.95 })} />
    <RBox at={[0.95, yOf(1900) + 0.036, -0.09]} size={[0.44, 0.05, 0.44]} r={0.02} mat={gloss("#3FA0D8", { rough: 0.1, coat: 1 })} />
    {[[0.12, -0.3, 0.8], [0.33, -0.25, 0.7], [0.5, -0.32, 0.6], [-0.15, -0.33, 0.6]].map(([x, z, s], i) => <group key={i} position={[x, prof(x), z]} scale={s}><Seg a={[0, 0, 0]} b={[0, 0.08, 0]} r={0.014} mat={clay("#8A5F3F")} /><Ball at={[0, 0.14, 0]} r={[0.055, 0.075, 0.055]} mat={clay(["#5FA04A", "#83B84E"][i % 2])} /></group>)}
    <mesh position={[1.36, yOf(2750) - 0.06, -0.12]} material={clay("#FFFFFF", { rough: 0.9 })} castShadow><coneGeometry args={[0.12, 0.13, 24]} /></mesh>
    {[[-0.22, 0.13, "#E6AE9E"], [-0.12, 0.09, "#F8E9DB"], [-0.18, 0.17, "#DB9583"]].map(([x, h, c], i) => <RBox key={i} at={[x as number, prof(x as number) + (h as number) / 2, -0.02 - 0.12 * i]} size={[0.075, h as number, 0.075]} r={0.006} mat={clay(c as string)} />)}
    {road > 0.01 ? <Tube name="pe-road" pts={XS.filter((x) => x > -0.12 && x < 0.76).map((x) => [x, prof(x) + 0.012, 0.115])} r={0.028} to={road} mat={clay("#6B6470", { rough: 0.95 })} /> : null}
  </group>
);
const Ruler: React.FC = () => (
  <group>
    <RBox at={[-1.16, yOf(1500), 0]} size={[0.075, 1.94, 0.05]} r={0.012} mat={clay("#FFE08A", { rough: 0.5 })} />
    {Array.from({ length: 13 }, (_, i) => i * 250).map((m) => <RBox key={m} at={[-1.14 + (m % 1000 ? 0.01 : 0), yOf(m), 0.027]} size={[m % 1000 ? 0.03 : 0.055, 0.008, 0.006]} r={0.002} mat={clay("#2E2933")} shadow={false} />)}
  </group>
);
const ring = () => once("pe-ring", () => new THREE.TorusGeometry(0.36, 0.028, 18, 72));
const Height: React.FC<ShotP> = ({ t, T }) => {
  const m = lerp(lerp(865, 1830, smooth((t - T.some + 0.2) / (T.sevan - T.some))), 2400, smooth((t - T.others) / (T.m2400 - T.others - 0.1)));
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 0.92, 0], h: 2.35, yaw: -0.24, pitch: 0.12 }, { at: T.hills, dur: T.sevan - T.hills, c: [-0.1, 1.02, 0], h: 2.25, yaw: 0.1, pitch: 0.1 }, { at: T.others, dur: 3, c: [-0.1, 1.1, 0], h: 2.35, yaw: -0.08, pitch: 0.06 }]);
  const y = yOf(m), p = lerp(0.98, LOW, clamp01((m - 865) / 1535)), at: V3 = [-0.66, y + 0.0, 0.12], lvl = ramp(t, T.sevan - 0.3, 0.45) * (1 - ramp(t, T.others, 0.3));
  return (
    <>
      <Studio view={cam} at={[0.1, 0.8, 0]} area={2.0} bg="#E4F1F7" floor={false}>
        <RBox at={[0.1, -0.05, 0]} size={[3.6, 0.1, 1.7]} r={0.03} mat={clay("#E6D6BF")} />
        <Massif /><Ruler />
        {/* a slice of the plane; its floor is at the height the cabin's air feels like */}
        <group position={at}>
          <mesh position={[0, 0.27, 0]} geometry={ring()} material={gloss("#FFFFFF")} castShadow />
          <mesh position={[0, 0.27, -0.12]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { opacity: 0.35 })}><cylinderGeometry args={[0.355, 0.355, 0.25, 48, 1, true]} /></mesh>
          <RBox at={[0, -0.01, -0.06]} size={[0.5, 0.022, 0.3]} r={0.008} mat={clay("#8C93AB")} />
          <group position={[0, 0, -0.06]} scale={0.31}><group rotation={[0, -Math.PI / 2, 0]}><PlaneSeat at={[0, 0, 0]} /></group><Toy look={HERO} pose={{ ...PASSENGER, arms: [RESTR, REST], face: { smile: 0.4, look: [0, 0.3] } }} /></group>
          <AirDots seed="ri" n={44} p={p} box={[[-0.26, 0.05, 0.06], [0.26, 0.52, 0.12]]} t={t} r={0.0125} color={AIR_OUT} inside={(q) => Math.hypot(q[0], q[1] - 0.27) < 0.31} />
        </group>
        <RBox at={[-1.075, y, 0.03]} size={[0.13, 0.02, 0.02]} r={0.006} mat={clay(PAIN)} />
        {lvl > 0.02 ? <RBox at={[-0.28 + 0.55 * lvl, yOf(1830), 0.21]} size={[1.1 * lvl + 0.01, 0.012, 0.012]} r={0.004} mat={clay(PAIN, { emissive: PAIN, glow: 0.4 })} shadow={false} /> : null}
        <Clouds seed="he" n={4} box={[[-1.8, 1.75, -1.4], [2, 2.1, -1.0]]} t={t} v={0.05} s={0.22} />
      </Studio>
      {[1000, 2000, 3000].map((v) => <Num key={v} p={[-1.3, yOf(v), 0.03]} view={cam} on={1} size={34}>{v}</Num>)}
      <Call p={[0.95, yOf(1900) + 0.07, 0.05]} view={cam} x={735} y={410} on={pop(t, T.sevan - 0.1)} bg="#BFE4F7" size={50}>Սևան՝ 1900 մ</Call>
      <Tag x={540} y={236} on={pop(t, T.b787 - 0.1) * (1 - ramp(t, T.others - 0.1, 0.25))} size={50}>Բոինգ 787՝ մոտ 1800 մ</Tag>
      <Tag x={540} y={236} on={pop(t, T.m2400 - 0.1)} size={54} bg="#FFD43B">սրահում՝ մինչև մոտ 2400 մ</Tag>
    </>
  );
};

// ================================================================ the plane outside
const Fly: React.FC<ShotP> = ({ t, T }) => {
  const down = t > T.descent.start - 0.2, a = down ? T.descent.start : T.climb.start, k = t - a, p = down ? -0.2 : 0.24;
  const cam = shotAt(t, [{ at: 0, c: [0.2, 3.0, 3], h: 3.6, yaw: Math.PI - 0.1, pitch: 0.06, fov: 36 }, { at: a, dur: 2.6, c: [0, 3.15, 3], h: 3.3, yaw: Math.PI + 0.12 }]);
  return (
    <Studio view={cam} at={[0, 1.4, 3]} area={7} floor={false} bg="#CFE8F3" keyDir={[-4, 7, -5]}>
      <Land s={k * 3.2} peak="ararat" poles={false} front={60} half={12} />
      <Airplane at={[down ? 0.3 : -0.3, (down ? 3.5 - 0.32 * k : 2.55 + 0.42 * k), 2.6]} yaw={Math.PI} pitch={p} scale={0.56} />
      <Clouds seed="fl" n={6} box={[[-7, 4.4, 7], [7, 6.2, 9]]} t={k} v={1.6} s={0.6} />
    </Studio>
  );
};

// ================================================================ the ear on the way up and down
const EarShot: React.FC<ShotP> = ({ t, T }) => {
  const P = press(t, T), dn = t > T.descent.start, late = t > T.early.start - 0.1, ex = !dn && t > T.extra - 0.3;
  const s0 = late ? T.early.start : dn ? T.again : ex ? T.extra : T.outs;
  const cam = shotAt(t, [{ at: 0, c: [0.05, -0.02, 0.1], h: 2.6, yaw: dn ? 0.16 : -0.16 }, { at: s0 - 0.2, dur: 3.6, c: [ex || late ? 0.22 : 0.02, ex || late ? -0.22 : 0.0, 0.1], h: ex || late ? 2.25 : 2.0, yaw: dn ? -0.08 : 0.1 }]);
  const lab = (a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.25));
  const popR = clamp01((t - T.opens) / 0.6), dp = screenOf([0.12, 0, 0.3], cam);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.4} floor={false}><EarSection {...P} /></Studio>
      {!dn && !ex ? <>
        <Tag x={300} y={400} on={pop(t, T.outs + 0.05)} size={50} bg="#BFE0F7">դրսում</Tag>
        <Tag x={725} y={400} on={pop(t, T.stays - 0.9)} size={50} bg="#FFD9A8">ականջում</Tag>
        <Tag x={540} y={1010} on={pop(t, T.drumOut - 0.1)} size={54} bg="#F9C6DA">դուրս</Tag></> : null}
      {ex ? <><Tag x={540} y={236} on={pop(t, T.leaves - 0.15)} size={54} bg="#B9E8C6">օդը հեշտ դուրս է գալիս</Tag>
        {popR > 0 && popR < 1 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><circle cx={dp.x} cy={dp.y} r={60 + 190 * popR} fill="none" stroke="#FFD43B" strokeWidth={22 * (1 - popR) + 2} opacity={1 - popR} /></svg> : null}
        <FaceIn t={t} x={255} y={925} on={pop(t, T.extra + 0.3)} face={{ smile: t > T.opens - 0.1 ? 1 : -0.4, brow: t > T.opens ? 0.7 : 0, worry: t > T.opens ? 0 : 0.8 }} /></> : null}
      {dn && !late ? <><Tag x={300} y={400} on={pop(t, T.again + 0.1)} size={50} bg="#BFE0F7">դրսում</Tag><Tag x={725} y={400} on={pop(t, T.again + 0.4)} size={50} bg="#FFD9A8">ականջում</Tag><Tag x={540} y={1010} on={pop(t, T.drumIn - 0.1)} size={54} bg="#F9C6DA">ներս</Tag></> : null}
      {late ? <><Tag x={540} y={236} on={lab(T.tight - 0.1, T.noSwallow - 0.3)} size={50} bg="#FBE3E3" line={PAIN}>ավելի ամուր է սեղմվում</Tag>
        <FaceIn t={t} x={255} y={925} on={pop(t, T.noSwallow - 0.45)} swallow={T.noSwallow} face={{ smile: -0.8, worry: 1, sweat: t * 0.8 }} line={t > T.noHelp ? PAIN : "#2E2933"} over={t > T.noHelp ? <svg width={300} height={300} style={{ position: "absolute", inset: 0 }}><g stroke={PAIN} strokeWidth={18} strokeLinecap="round" opacity={ramp(t, T.noHelp, 0.2)}><line x1={80} y1={80} x2={220} y2={220} /><line x1={220} y1={80} x2={80} y2={220} /></g></svg> : undefined} /></> : null}
    </>
  );
};
// the tube as a valve: out it opens, in it shuts
const Valve: React.FC<ShotP> = ({ t, T }) => {
  const P = press(t, T), cam = shotAt(t, [{ at: 0, c: [0.3, -0.2, 0.1], h: 2.3, yaw: -0.1 }, { at: T.valve - 0.1, dur: 1.8, c: [0.68, -0.56, 0.1], h: 1.5, yaw: 0.14 }, { at: T.but, dur: 1.8, c: [0.72, -0.58, 0.1], h: 1.42, yaw: -0.06 }]);
  const knock = t > T.but ? Math.abs(Math.sin((t - T.but) * 5)) : 0;
  return (
    <>
      <Studio view={cam} at={[0.4, -0.3, 0]} area={2} floor={false}>
        <EarSection {...P} push={false} />
        {/* air that comes up from the throat and cannot get in */}
        {t > T.but - 0.1 ? Array.from({ length: 7 }, (_, i) => { const p = curveAt([[1.2, -1.24, 0.34], [1.1, -1.08, 0.34], [0.95, -0.9, 0.34]], clamp01(0.75 - 0.12 * i + 0.22 * knock)); return <Ball key={i} at={[p.x + 0.055 * ((i % 3) - 1), p.y + 0.04 * ((i % 2) - 0.5), 0.36]} r={0.03 * ramp(t, T.but - 0.1, 0.3)} mat={clay(AIR_OUT, { emissive: AIR_OUT, glow: 0.35 })} shadow={false} />; }) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.easy - 0.1) * (1 - ramp(t, T.but, 0.2))} size={56} bg="#B9E8C6">դուրս՝ հեշտ</Tag>
      <Tag x={540} y={236} on={pop(t, T.but + 0.2)} size={56} bg="#FBE3E3" line={PAIN}>ներս՝ դժվար</Tag>
      <Tag p={[0.7, -0.62, 0.3]} view={cam} dx={-250} dy={70} on={pop(t, T.hard - 0.1)} size={50}>սեղմված է</Tag>
    </>
  );
};

// ================================================================ the same push on things: a bag of chips, a bottle
const bagT = (u: number, v: number, k: number) => k * 0.092 * Math.pow(Math.max(0, 1 - u * u), 0.55) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v) / 0.93, 2.4)), 0.6);
const bagGeo = (k: number) => once(`pe-bag${k}`, () => {
  const nu = 26, nv = 34, pos: number[] = [], idx: number[] = [], col: number[] = [], A = new THREE.Color("#3E9B63"), B = new THREE.Color("#2C7A4B");
  for (const s of [1, -1]) { const o = pos.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = -1 + (2 * i) / nu, v = -1 + (2 * j) / nv, w = (1 - k) * 0.006 * Math.sin(8 * u + 5 * v) * (1 - u * u) + 0.003 * Math.sin(26 * u) * Math.pow(Math.abs(v), 6);
      pos.push(u * (0.125 - 0.012 * k * (1 - v * v)), v * (0.165 - 0.012 * k * (1 - u * u)), s * bagT(u, v, k) + w); const c = Math.abs(v) > 0.9 ? B : A; col.push(c.r, c.g, c.b); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (s > 0) idx.push(a, b, d, a, d, c); else idx.push(a, d, b, a, c, d); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const foil = () => once("pe-foil", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 1, side: THREE.DoubleSide }));
const Bag: React.FC<{ at: V3; k: number; rot?: V3; s?: number }> = ({ at, k, rot, s = 1 }) => {
  const q = Math.round(clamp01(k) * 24) / 24, z = bagT(0, 0, q);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh geometry={bagGeo(q)} material={foil()} castShadow receiveShadow />
      <Ball at={[0, 0.02, z - 0.008]} r={[0.072, 0.055, 0.014]} mat={clay("#FFF3CF")} shadow={false} />
      {[[-0.022, 0.03, 0.5], [0.026, 0.024, -0.6], [0.002, -0.002, 0.1]].map(([x, y, a], i) => <Ball key={i} at={[x, y, z + 0.008 + 0.002 * i]} r={[0.03, 0.021, 0.006]} rot={[0.2, 0.2, a]} mat={clay(["#F2B233", "#F7C552", "#E9A021"][i])} shadow={false} />)}
    </group>
  );
};
const bottleGeo = (k: number) => once(`pe-bot${k}`, () => {
  const n = 56, m = 48, pos: number[] = [], idx: number[] = [];
  const R = (y: number) => y < 0.03 ? 0.034 + 0.4 * y : y < 0.68 ? 0.046 : y < 0.88 ? lerp(0.046, 0.0155, smooth((y - 0.68) / 0.2)) : 0.0155;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const y = j / m, a = (i / n) * Math.PI * 2, band = smooth(y / 0.12) * smooth((0.8 - y) / 0.16);
    const r = R(y) * (1 - k * band * (0.3 + 0.27 * Math.sin(2 * a + 9 * y) + 0.15 * Math.sin(5 * a - 15 * y))) * (1 + 0.012 * Math.sin(y * 70) * (y < 0.62 ? 1 : 0));
    pos.push(r * Math.cos(a) + 0.012 * k * band * Math.sin(7 * y), y * 0.25 * (1 - 0.07 * k), r * Math.sin(a));
  }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, c, d, a, d, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const Bottle: React.FC<{ at: V3; k: number; s?: number }> = ({ at, k, s = 1 }) => { const q = Math.round(clamp01(k) * 24) / 24; return (
  <group position={at} scale={s}><mesh geometry={bottleGeo(q)} material={clay("#6DB9EA", { opacity: 0.65, rough: 0.08, coat: 1, env: 1.6, side: THREE.DoubleSide })} castShadow /><Lathe at={[0, 0.25 * (1 - 0.07 * q) - 0.004, 0]} name="pe-cap" pts={[[0, 0], [0.019, 0], [0.019, 0.022], [0.016, 0.026], [0, 0.026]]} mat={clay("#2B5FA8")} /></group>
); };
const Tray: React.FC<ShotP> = ({ t, T }) => {
  const dn = t > T.descent.start, k = dn ? smooth((t - T.crump + 0.1) / 2.0) : smooth((t - T.bagCut - 0.5) / (T.swells - T.bagCut)), a = dn ? T.botCut : T.bagCut;
  const cam = shotAt(t, [{ at: 0, c: [0.2, 1.04, 0.02], h: 1.1, yaw: 0.16, pitch: 0.14 }, { at: a - 0.1, dur: 3.4, c: [0.26, 0.97, 0.02], h: 0.86, yaw: -0.16, pitch: 0.12 }]);
  const wow = k > 0.6, sh = (dn && k > 0.02 && k < 0.98 ? 0.004 : 0) * Math.sin(t * 60);
  return (
    <Studio view={cam} at={[0.2, 0.9, 0]} area={2.2} floor={false} bg="#EFEAE0">
      <Cabin t={t} climb={dn ? 0.62 - 0.12 * (t - a) : 1} pitch={dn ? -0.13 : 0.1} seats={[-1, 0, 1]} tray={[1]}>
        <Person pose={{ ...PASSENGER, lean: 0.06, arms: [{ to: [-0.24, 0.74, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.24, 0.74, 0.3], pole: [1, -0.4, -0.3] }], head: { pitch: 0.18, yaw: -0.12 }, face: { look: [-0.3, -0.7], brow: wow ? 1 : 0.2, open: wow ? 0.45 : 0, smile: 0.3 } }} hands={[{ i: 0, dir: [0.1, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }]} />
        {dn ? <Bottle at={[0.43 + sh, 0.735, 0.1]} k={k} s={1.5} /> : <Bag at={[0.42, 0.735 + 0.215 + 0.006 * k, 0.12]} k={0.18 + 0.82 * k} rot={[-0.06, -0.12 + 0.72 * (0.4 + 0.6 * k), 0]} s={1.3} />}
      </Cabin>
    </Studio>
  );
};

// ================================================================ the flight as a line: up, along, down
const WAY: V3[] = [[-1.32, 0.16, 0], [-1.05, 0.32, 0], [-0.72, 0.98, 0], [-0.38, 1.26, 0], [0, 1.3, 0], [0.38, 1.26, 0], [0.72, 0.98, 0], [1.05, 0.32, 0], [1.32, 0.16, 0]];
const TOP_OF_DESCENT = 0.6;
const Route: React.FC<ShotP> = ({ t, T }) => {
  const e = t > T.early.start;
  const u = e ? lerp(0.83, TOP_OF_DESCENT, smooth((t - T.help - 0.3) / (T.soon - T.help - 0.4))) : lerp(0.52, 0.86, smooth((t - T.why) / 2.4));
  const p = curveAt(WAY, u), q = curveAt(WAY, u + 0.012), hurt = e ? 1 - smooth((t - T.help - 0.3) / 1.0) : pop(t, T.hurts - 0.2), fine = e ? 0 : pop(t, T.upW - 0.2);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.82, 0], h: 2.1, yaw: -0.18, pitch: 0.12 }, { at: e ? T.help - 0.2 : T.why - 0.2, dur: 3.6, c: [0, 0.84, 0], h: 2.0, yaw: 0.14, pitch: 0.1 }]);
  const fl = pop(t, T.soon - 0.1), F = curveAt(WAY, TOP_OF_DESCENT);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2.2} bg="#E4F1F7" floor={false}>
        <RBox at={[0, -0.05, 0]} size={[3.6, 0.1, 1.5]} r={0.03} mat={clay("#A9C56A")} />
        {[-1.32, 1.32].map((x) => <RBox key={x} at={[x, 0.006, 0]} size={[0.62, 0.02, 0.24]} r={0.006} mat={clay("#7A7482")} />)}
        {[[-0.5, -0.35], [-0.2, 0.3], [0.25, -0.4], [0.55, 0.28], [0.1, 0.42]].map(([x, z], i) => <group key={i} position={[x, 0, z]} scale={0.9}><Seg a={[0, 0, 0]} b={[0, 0.08, 0]} r={0.014} mat={clay("#8A5F3F")} /><Ball at={[0, 0.14, 0]} r={[0.06, 0.08, 0.06]} mat={clay(["#5FA04A", "#83B84E"][i % 2])} /></group>)}
        <Tube name="pe-wayU" pts={WAY} r={0.018} to={0.4} mat={clay(AIR_OUT, { rough: 0.5 })} />
        <Tube name="pe-wayM" pts={WAY} r={0.018} from={0.4} to={TOP_OF_DESCENT} mat={clay("#B9B2BE", { rough: 0.5 })} />
        <Tube name="pe-wayD" pts={WAY} r={0.018} from={TOP_OF_DESCENT} mat={clay(PAIN, { rough: 0.5 })} />
        <Airplane at={[p.x, p.y + 0.1, 0.04]} pitch={Math.atan2(q.y - p.y, q.x - p.x)} scale={0.115} />
        {!e && fine > 0.03 ? <Toy at={[-0.5, 0, 0.3]} yaw={0.1} scale={0.4 * fine} look={HERO} pose={{ arms: [{ swing: 0, bend: 0.2 }, { to: [0.42, 1.5 + 0.06 * Math.sin(t * 10), 0.1], pole: [1, -0.5, 0] }], face: { smile: 1, blush: 0.6 } }} /> : null}
        {hurt > 0.03 ? <Toy at={[0.5, 0, 0.3]} yaw={-0.1} scale={0.4 * hurt} look={HERO} pose={{ arms: [{ to: [-0.25, 1.56, 0.03], pole: [-1, -0.3, 0.3] }, { to: [0.25, 1.56, 0.03], pole: [1, -0.3, 0.3] }], head: { roll: 0.05 * Math.sin(t * 7) }, face: { eyes: 0.1, worry: 1, smile: -1, blush: 0.6 } }} /> : null}
        {hurt > 0.5 ? [-1, 1].map((s) => [0, 1].map((i) => <Seg key={`${s}${i}`} a={[0.5 + s * (0.17 + 0.02 * i), 0.62 + 0.08 * i, 0.3]} b={[0.5 + s * (0.23 + 0.04 * i + 0.012 * Math.sin(t * 9)), 0.64 + 0.13 * i, 0.3]} r={0.012} mat={clay(PAIN, { emissive: PAIN, glow: 0.6 })} shadow={false} />)) : null}
        {fl > 0.02 ? <group position={[F.x + 0.05, F.y - 0.03, 0.05]} scale={fl}><Seg a={[0, 0, 0]} b={[0, 0.46, 0]} r={0.011} mat={metal()} /><group position={[0, 0.39, 0]} rotation={[0, 0.25 * Math.sin(t * 4), 0]}><Puff name="pe-flag" pts={[[0, 0.075], [0.26, 0], [0, -0.075]]} at={[0, 0, -0.008]} depth={0.006} bevel={0.006} smooth={false} mat={clay("#2FA84F")} /></group></group> : null}
      </Studio>
      {e ? <Tag p={[F.x + 0.18, F.y + 0.58, 0.05]} view={cam} on={fl} size={66} bg="#B9E8C6">վաղ</Tag> : <>
        <Tag p={[-0.5, 0.7, 0.3]} view={cam} dy={-62} on={fine} size={44}>բարձրանալիս</Tag>
        <Tag p={[0.5, 0.7, 0.3]} view={cam} dy={-88} on={hurt} size={44} bg="#FBE3E3" line={PAIN}>իջնելիս</Tag></>}
    </>
  );
};

// ================================================================ what helps
const Tips: React.FC<ShotP> = ({ t, T }) => {
  const sip = smooth((t - T.gulp + 0.1) / 0.25) * (1 - ramp(t, T.yawn2 - 0.25, 0.2)), yawn = smooth((t - T.yawn2 + 0.1) / 0.3) * (1 - ramp(t, T.gum - 0.3, 0.25)), chew = clamp01((t - T.gum) / 0.2) * (1 - ramp(t, T.nose - 0.3, 0.2)), bub = smooth((t - T.gum - 0.45) / 0.6) * (t < T.nose - 0.35 ? 1 : 0);
  const pinch = smooth((t - T.nose + 0.25) / 0.35) * (1 - ramp(t, T.noForce + 0.15, 0.3)), puff = smooth((t - T.gentle) / 0.5) * (1 - ramp(t, T.ifnot - 0.3, 0.3)), hard = smooth((t - T.ifnot) / 0.7) * (1 - ramp(t, T.noForce + 0.1, 0.25)), stop = pop(t, T.noForce);
  const up = Math.max(sip, pinch), ho = clamp01(yawn), to: V3 = up > 0.01 || ho < 0.01 ? [lerp(-0.27, sip > pinch ? -0.125 : -0.03, up), lerp(0.7, sip > pinch ? 0.99 : 1.07, up), lerp(0.24, sip > pinch ? 0.27 : 0.3, up)] : [lerp(-0.27, -0.05, ho), lerp(0.7, 1.02, ho), lerp(0.24, 0.33, ho)];
  const pose: ToyPose = { ...PASSENGER, arms: [{ to, pole: [-1, -0.7, 0] }, stop > 0.1 ? { to: [0.3, lerp(0.7, 1.08, clamp01(stop)), 0.3], pole: [1, -0.6, 0] } : REST], head: { pitch: -0.16 * sip - 0.16 * yawn + 0.04 * chew * Math.sin(t * 15), yaw: stop > 0.1 ? 0.22 * Math.sin((t - T.noForce) * 9) * (1 - ramp(t, T.noForce + 0.9, 0.2)) : -0.05 },
    face: { eyes: yawn > 0.3 ? 0.06 : hard > 0.3 ? 0.08 : puff > 0.3 ? 0.6 : 1, open: 0.95 * yawn, smile: hard > 0.3 ? -0.6 : stop > 0.3 ? 0.1 : 0.6, blush: 0.4 + 0.6 * hard, worry: hard, brow: yawn > 0.3 ? 0.8 : 0.1, look: [0, 0] } };
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.13, 0], h: 0.98, yaw: 1.25, pitch: 0.05 }, { at: T.fix.start, dur: 7, c: [0.05, 1.12, 0], h: 0.9, yaw: 0.98, pitch: 0.06 }, { at: T.ifnot, dur: 2.2, c: [0.05, 1.12, 0], h: 1.0, yaw: 1.2 }]);
  const lab = (a: number, b: number, s: string, bg?: string) => <Tag x={540} y={236} on={pop(t, a) * (1 - ramp(t, b - 0.12, 0.12))} size={60} bg={bg}>{s}</Tag>;
  const P = press(t, T);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2} floor={false} bg="#EFEAE0">
        <Cabin t={t} climb={0.95 - 0.02 * (t - T.fix.start)} pitch={-0.1} seats={[-1, 0]}>
          <Person pose={pose} hands={[sip > 0.4 ? { i: 0, dir: [0.75, 0.6, 0.1], up: [-0.5, 0.2, 0.9], pose: "open" } : pinch > 0.25 ? { i: 0, dir: [0.12, 1, -0.55], up: [-0.1, 0.5, 1], pose: "fist" } : ho > 0.25 ? { i: 0, dir: [0.35, 1, -0.2], up: [-0.1, 0.1, 1], pose: "flat" } : { i: 0, dir: [0.1, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }, stop > 0.1 ? { i: 1, dir: [0.05, 1, 0.1], up: [0, 0.1, -1], pose: "open" } : null]}>
            {sip > 0.4 ? <group position={[0.0, 1.06, 0.29]} rotation={[-0.7, 0, 0]} scale={1.45}><Lathe at={[0, 0, 0]} name="pe-glass" pts={[[0, 0], [0.028, 0], [0.036, 0.095], [0.033, 0.095], [0.026, 0.006], [0, 0.006]]} mat={clay("#CFE9F7", { opacity: 0.6, rough: 0.05, coat: 1 })} /><Lathe at={[0, 0.006, 0]} name="pe-water" pts={[[0, 0], [0.026, 0], [0.031, 0.05], [0, 0.05]]} mat={clay("#7CC4EE", { opacity: 0.7, rough: 0.05 })} /></group> : null}
            {bub > 0.02 ? <Ball at={[0, 1.18, 0.205 + 0.085 * bub]} r={0.09 * bub} mat={gloss("#F59DB8", { opacity: 0.85 })} /> : null}
            {[-1, 1].map((s) => { const k = Math.max(0.55 * puff, hard, 0.45 * chew * (s > 0 ? 0.5 + 0.5 * Math.sin(t * 15) : 0)); return k > 0.03 ? <Ball key={s} at={[s * 0.115, 1.19, 0.125]} r={0.03 + 0.045 * k} mat={clay(hard > 0.3 ? "#F2A08C" : "#F7CBA6", { rough: 0.55 })} shadow={false} /> : null; })}
            {hard > 0.3 ? [-1, 1].map((s) => [0, 1].map((i) => <Seg key={`${s}${i}`} a={[s * (0.27 + 0.02 * i), 1.3 + 0.08 * i, 0.05]} b={[s * (0.33 + 0.03 * i), 1.33 + 0.12 * i, 0.05]} r={0.01} mat={clay(PAIN, { emissive: PAIN, glow: 0.6 })} shadow={false} />)) : null}
          </Person>
          <Toy at={[-PITCH_X, 0, 0]} yaw={Math.PI / 2} look={NEIGHBOURS[1]} pose={{ ...PASSENGER, arms: [RESTR, REST], face: { smile: 0.5 } }} />
        </Cabin>
      </Studio>
      {lab(T.gulp, T.yawn2 - 0.1, "կուլ տուր")}{lab(T.yawn2, T.gum - 0.1, "հորանջիր")}{lab(T.gum, T.nose - 0.3, "ծամոն ծամիր")}{lab(T.gentle, T.ifnot - 0.1, "շատ մեղմ", "#B9E8C6")}
      <Tag x={540} y={236} on={stop} size={66} bg="#FBE3E3" line={PAIN}>ուժ մի՛ տուր</Tag>
      {/* what the gentle blow does inside */}
      <Peep x={815} y={960} w={290} h={290} round line="#2E2933" on={pop(t, T.gentle - 0.1) * (1 - ramp(t, T.ifnot - 0.3, 0.25))} bg="#FFF7EE" view={{ pos: [0.32, -0.2, 6], look: [0.32, -0.2, 0], fov: 19 }} at={[0, 0, 0]} area={2.2}><EarSection {...P} push={false} /></Peep>
    </>
  );
};
const Doctor: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.strong - 0.6) / 1.6), cam = shotAt(t, [{ at: 0, c: [-0.22, 1.02, 0], h: 1.95, yaw: 0.35, pitch: 0.08 }, { at: T.strong, dur: 4.4, c: [-0.2, 1.18, 0.02], h: 1.4, yaw: 0.05 }]);
  const dp: ToyPose = { lean: 0.12 * k, feet: [{ p: [-0.1, 0, 0] }, { p: [0.1, 0, 0.12] }], arms: [{ to: [-0.12, lerp(1.0, 1.29, k), lerp(0.3, 0.44, k)], pole: [-1, -0.7, 0] }, { to: [0.18, 0.98, 0.32], pole: [1, -0.6, 0] }], face: { smile: 0.5, look: [0.1, -0.5] } };
  const w = wrists(dp, [-0.86, 0, 0.0], Math.PI / 2)[0];
  return (
    <Studio view={cam} at={[-0.2, 0.9, 0]} area={2} bg="#EAF3F1">
      <Chair at={[0, 0, 0]} yaw={0.2} />
      <Toy yaw={0.2} look={HERO} pose={{ hip: -0.335, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: [{ to: [-0.12, 0.62, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.12, 0.62, 0.3], pole: [1, -0.4, -0.3] }], head: { roll: -0.06 }, face: { smile: t > T.doctor ? 0.5 : -0.6, worry: t > T.doctor ? 0.2 : 0.9, look: [-0.7, 0.1] } }} />
      <Toy at={[-0.86, 0, 0]} yaw={Math.PI / 2} look={{ top: "#FFFFFF", hair: "#6B3A2E", style: "bun", logo: false }} pose={dp} onHead={<Glasses />} onTorso={<><CoatFront shirt="#8A78A8" /><Stetho /></>}><CoatSkirt /></Toy>
      <Hand at={w.c} q={aimHand([0.8, 0.45, -0.2], [-0.3, 0.6, 0.7])} pose="open" /><Cuff at={w.e} dir={w.d} color="#FFFFFF" />
      {/* the otoscope: a handle, a lens head and a small cone into the ear */}
      <group position={[w.c[0] + 0.1, w.c[1] + 0.05, w.c[2] - 0.01]}><Seg a={[0, -0.13, 0.0]} b={[0, 0.0, 0]} r={0.017} mat={metal()} /><Ball at={[0, 0.03, 0]} r={[0.026, 0.032, 0.026]} mat={gloss("#2B2530")} /><Lathe at={[0.015, 0.03, 0]} name="pe-oto" pts={[[0, 0], [0.021, 0], [0.007, 0.05], [0, 0.05]]} rot={[0, 0, -Math.PI / 2]} mat={gloss("#2B2530")} /><Ball at={[0.068, 0.03, 0]} r={0.009} mat={clay("#FFF6C8", { emissive: "#FFE98A", glow: 1.5 })} shadow={false} /></group>
    </Studio>
  );
};
const Little: React.FC<ShotP> = ({ t, T }) => {
  const b = pop(t, T.bottle - 0.25) * (1 - ramp(t, T.dummy - 0.12, 0.12)), d = pop(t, T.dummy), suck = Math.sin(t * 9);
  const cam = shotAt(t, [{ at: 0, c: [0.12, 0.98, 0], h: 1.3, yaw: 0.92, pitch: 0.1 }, { at: T.little, dur: 3, c: [0.16, 0.95, 0.03], h: 0.95, yaw: 0.7, pitch: 0.14 }]);
  const pose: ToyPose = { ...PASSENGER, arms: [{ to: [-0.2, 0.74, 0.27], pole: [-1, -0.4, -0.2] }, { to: [0.05, 0.86, 0.33], pole: [1, -0.6, 0] }], head: { pitch: 0.26, yaw: -0.12 }, face: { smile: 0.8, look: [-0.3, -0.8], eyes: 1 } };
  const cry = t < T.bottle - 0.25;
  return (
    <Studio view={cam} at={[0.1, 0.9, 0]} area={2} floor={false} bg="#EFEAE0">
      <Cabin t={t} climb={0.4} pitch={-0.1} seats={[-1, 0]}>
        <Person look={{ top: "#8A78A8", hair: "#6B3A2E", style: "bob", logo: false }} pose={pose} hands={[{ i: 1, dir: [-0.7, 0.35, 0.2], up: [0.2, 0.5, 0.9], pose: "open" }]}>
          <Seg a={[-0.12, 0.8, 0.24]} b={[0.17, 0.72, 0.25]} r={0.098} r2={0.075} mat={clay("#FFE7BE", { rough: 0.95 })} />
          <group position={[-0.2, 0.915, 0.27]} rotation={[-0.35, -0.35, 0.35]} scale={0.6}>
            <Baby mouth={cry ? 0.7 + 0.3 * Math.sin(t * 12) : 0} smile={cry ? -1 : 0.6} up={0.4} />
            {b > 0.03 ? <group position={[0, -0.084, 0.2 + 0.006 * suck]} rotation={[Math.PI / 2 - 0.25, 0, -0.3]} scale={b}><Lathe at={[0, 0, 0]} name="pe-teat" pts={[[0, -0.01], [0.012, 0], [0.014, 0.02], [0.036, 0.035], [0.036, 0.045], [0, 0.045]]} mat={clay("#F2C9A0")} /><Lathe at={[0, 0.045, 0]} name="pe-bott" pts={[[0, 0], [0.045, 0], [0.047, 0.02], [0.05, 0.05], [0.05, 0.21], [0.04, 0.225], [0, 0.225]]} mat={gloss("#FFFFFF")} />{[0.09, 0.13, 0.17].map((y) => <RBox key={y} at={[0, y, 0.051]} size={[0.03, 0.005, 0.004]} r={0.001} mat={clay("#5B8DEF")} shadow={false} />)}<mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#5B8DEF")}><torusGeometry args={[0.047, 0.01, 12, 36]} /></mesh></group> : null}
            {d > 0.03 ? <group position={[0, -0.084, 0.196 + 0.006 * suck]} scale={d}><Ball at={[0, 0, 0]} r={[0.055, 0.038, 0.012]} mat={gloss("#5B8DEF")} /><mesh position={[0, -0.012, 0.022]} material={gloss("#F2C230")}><torusGeometry args={[0.028, 0.007, 10, 30]} /></mesh></group> : null}
          </group>
        </Person>
      </Cabin>
    </Studio>
  );
};

// ================================================================ takeaway
const Drive: React.FC<ShotP> = ({ t, T }) => {
  const u = smooth((t - T.yer + 0.1) / (T.inHead - T.yer - 0.6)), x = lerp(-0.08, 0.72, u), y = prof(x) + 0.03, a = Math.atan2(prof(x + 0.02) - prof(x - 0.02), 0.04), h = clamp01((y - 0.03 - prof(-0.08)) / (prof(0.72) - prof(-0.08)));
  const cam = shotAt(t, [{ at: 0, c: [0.12, 0.95, 0], h: 2.15, yaw: -0.28, pitch: 0.16 }, { at: T.take.start, dur: 6, c: [0.12, 1.0, 0], h: 2.05, yaw: 0.12, pitch: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0.1, 0.8, 0]} area={2.0} bg="#E4F1F7" floor={false}>
        <RBox at={[0.1, -0.05, 0]} size={[3.6, 0.1, 1.7]} r={0.03} mat={clay("#E6D6BF")} />
        <Massif road={1} />
        <group position={[-0.52, 0, 0.05]}>{[990, 1900].map((v) => <RBox key={v} at={[0, yOf(v), 0]} size={[0.2, 0.014, 0.04]} r={0.005} mat={clay("#2E2933")} />)}<RBox at={[0, yOf(990) + (yOf(910) * h) / 2, 0]} size={[0.075, Math.max(0.01, yOf(910) * h), 0.05]} r={0.004} mat={clay("#F2C230", { rough: 0.5 })} /></group>
        <group position={[x, y, 0.115]} rotation={[0, 0, a]} scale={0.075}><Car at={[0, 0, 0]} color="#8A78A8" /></group>
        <Clouds seed="dr" n={3} box={[[-1.8, 1.8, -1.4], [2, 2.1, -1.0]]} t={t} v={0.05} s={0.2} />
      </Studio>
      <Call p={[-0.17, prof(-0.17) + 0.17, 0]} view={cam} x={420} y={1000} on={pop(t, T.yer - 0.1)} bg="#FFFFFF" size={46}>Երևան՝ մոտ 990 մ</Call>
      <Call p={[0.95, yOf(1900) + 0.07, 0.05]} view={cam} x={735} y={410} on={pop(t, T.yer + 0.4)} bg="#BFE4F7" size={48}>Սևան՝ 1900 մ</Call>
      <Tag p={[-0.52, yOf(1900), 0.05]} view={cam} dx={20} dy={-72} on={pop(t, T.m900 - 0.1)} size={58} bg="#FFD43B">+ մոտ 900 մ</Tag>
    </>
  );
};
const Gauged: React.FC<ShotP> = ({ t, T }) => {
  const g = pop(t, T.gauge - 0.15), col = smooth((t - T.airToo + 0.2) / 0.9), needle = lerp(0.9, -0.95, smooth((t - T.gauge) / 1.2)) + 0.06 * Math.sin(t * 9);
  const cam = shotAt(t, [{ at: 0, c: [0, -0.1, 0.1], h: 2.95, yaw: -0.22 }, { at: T.inHead, dur: 3, c: [-0.05, -0.1, 0.1], h: 2.6, yaw: 0.1 }, { at: T.airToo - 0.3, dur: 1.5, c: [0, 1.02, 0.1], h: 4.3, yaw: 0.16 }]);
  const D: V3 = [-0.34, -0.26, 0.5];
  return (
    <Studio view={cam} at={[0, 0, 0]} area={3} floor={false}>
      <HeadSection open brainFace={{ eyes: 1, smile: 0.8, look: [-0.4, -0.7 + 1.6 * col], brow: col }} />
      <group position={D} scale={g}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#D2A64C")} castShadow><cylinderGeometry args={[0.34, 0.34, 0.08, 56]} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={clay("#FFFFFF", { rough: 0.4 })}><cylinderGeometry args={[0.3, 0.3, 0.08, 56]} /></mesh>
        {Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.22 - (i / 10) * 1.44); return <Seg key={i} a={[0.225 * Math.cos(a), 0.225 * Math.sin(a), 0.056]} b={[0.27 * Math.cos(a), 0.27 * Math.sin(a), 0.056]} r={0.007} mat={clay(i > 7 ? PAIN : "#2E2933")} shadow={false} />; })}
        <group position={[0, 0, 0.07]} rotation={[0, 0, needle]}><Seg a={[0, -0.05, 0]} b={[0, 0.2, 0]} r={0.013} r2={0.006} mat={clay(PAIN)} /><Ball at={[0, 0, 0]} r={0.028} mat={gloss("#2B2530")} /></group>
      </group>
      {/* the column of air that stands on the head */}
      {col > 0.02 ? <group><mesh position={[-0.05, 1.18 + 1.6 * col, 0]} scale={[1, col, 1]} material={clay(AIR_OUT, { opacity: 0.17, rough: 0.3 })}><cylinderGeometry args={[0.72, 0.72, 3.2, 48]} /></mesh>
        <AirDots seed="co" n={130} p={col} box={[[-0.62, 1.3, -0.4], [0.52, 1.35 + 3.0 * col, 0.6]]} t={t} r={0.036} color={AIR_OUT} />
        <Arrow3 a={[1.0, 2.85, 0.2]} d={[0, -1.35, 0]} color={AIR_OUT} k={smooth((t - T.airToo - 0.2) / 0.5)} r={0.055} /></group> : null}
    </Studio>
  );
};

const HOOK = "Ականջը փակվում է|առանց խցանի", CLOSE = "Օդն էլ|կշիռ ունի";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Sore], [T.blame + 0.05, Inside], [T.pocket.start - 0.05, Pocket], [T.cabin.start - 0.05, Thin], [T.hills - 0.15, Height], [T.climb.start - 0.05, Fly], [T.outs - 0.2, EarShot], [T.bagCut - 0.2, Tray], [T.extra - 0.25, EarShot], [T.descent.start - 0.05, Fly], [T.again - 0.2, EarShot], [T.botCut - 0.2, Tray],
    [T.valve - 0.2, Valve], [T.why - 0.2, Route], [T.early.start - 0.05, EarShot], [T.help - 0.2, Route], [T.fix.start - 0.05, Tips], [T.strong - 0.2, Doctor], [T.little - 0.2, Little], [T.take.start - 0.05, Drive], [T.inHead - 0.2, Gauged], [end + 0.25, Sore]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.nothing + 0.6 || t > end + 0.3 ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 520, background: "linear-gradient(180deg, #FFF7EE 0px, #FFF7EEF2 330px, #FFF7EE00 520px)", opacity: t < T.nothing + 0.6 ? 1 - ramp(t, T.nothing - 0.3, 0.35) : 1 }} /> : null}
      {t < T.nothing + 0.6 ? <Title text={HOOK} on={1 - ramp(t, T.nothing - 0.3, 0.35)} size={74} /> : null}
      {t > T.airToo ? <Title text={CLOSE} on={ramp(t, T.airToo + 0.2, 0.4) * (1 - ramp(t, end, 0.25))} size={80} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={74} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.nothing + 0.35, name: "pop" }, { t: T.blame - 0.3, name: "whoosh" }, { t: T.air, name: "ding" }, { t: T.swallow, name: "pluck1" }, { t: T.yawn, name: "pluck2" }, { t: T.m2400, name: "ding" }, { t: T.drumOut, name: "pluck3" }, { t: T.swells - 0.2, name: "swish" }, { t: T.opens, name: "pop" },
    { t: T.drumIn, name: "thud" }, { t: T.hard, name: "thud" }, { t: T.soon, name: "ding" }, { t: T.noForce, name: "thud" }, { t: T.bottle - 0.1, name: "pop" }, { t: T.weight, name: "chime" },
  ];
};
export const PLANE_EARS: StudioDef = { id: "PlaneEars3D", short: "plane_ears", page: ["#EDF5FB", "#B8D3EA"], raw: RAW, Scene, cues, ownTitle: ["hook", "pocket", "cabin", "climb", "descent", "early", "fix", "takeaway"] };
