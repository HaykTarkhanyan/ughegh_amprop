// "Why does the arm start tapping at 110 and stop at 70?" (blood_pressure): the old cuff, dial, bulb and stethoscope, and the same arm cut open.
// All pictures of the arm come from one course of pressures (`courseOf`): the beats of the heart and the pressure of the cuff over time. The needle, the
// squeezed artery, the blood and the taps are read from it, so they always agree. A long distance between two beats is slow motion.
// Colours: navy = the cuff's push, red = blood, violet = the tap.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/blood_pressure.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, MiniHead, Puff, RBox, Seg, Studio, Tag, Tube, clay, gloss, joints, metal, shotAt } from "./studio";
import type { ToyPose, View } from "./studio";
import { HAIRS, SKINS } from "./parts/folk";
import { once } from "./parts/merge";
import { canvasMat, withFont } from "./parts/paint";
import { Person, palm, sit } from "./parts/person";
import { SOUND } from "./parts/sound";
import { Chair, CoatFront, Table } from "./parts/things";
import { AZ, AY, Arm, BLOOD, Board, Bulb, Dial, HIGH, Hose, LOW, NAVY, Shake, Stethoscope, course, flowAt, nowAt, onDial, pulse } from "./parts/pressure";
import type { Course } from "./parts/pressure";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  hook: S.beat("hook"), h110: S.at("hook", "110-ի"), h70: S.at("hook", "70-ի"), hush: S.at("hook", "լռում"), what: S.at("hook", "Ի՞նչն"),
  sq: S.beat("squeeze"), wave: S.at("squeeze", "ալիք"), wrap: S.at("squeeze", "Թևկապը"), blow: S.at("squeeze", "փչում"), press: S.at("squeeze", "զարկերակը"), stop: S.at("squeeze", "այլևս"), doc: S.at("squeeze", "Բժիշկը"), quiet: S.at("squeeze", "լռություն"),
  rel: S.beat("release"), let: S.at("release", "բաց", 0), push: S.at("release", "հրումն"), instant: S.at("release", "ակնթարթ"), shut: S.at("release", "փակվում"), shock: S.at("release", "ցնցումը"), ear: S.at("release", "ականջին"), if: S.at("release", "Եթե"), top: S.at("release", "վերին"),
  bet: S.beat("between"), push2: S.at("between", "հրում"), rest: S.at("between", "հանգստանում"), k1: S.at("between", "Թխկ"), k2: S.at("between", "թխկ,"), k3: S.at("between", "թխկ։"),
  sil: S.beat("silence"), s70: S.at("silence", "70-ի"), always: S.at("silence", "անընդհատ"), low: S.at("silence", "ստորին"),
  num: S.beat("numbers"), nHigh: S.at("numbers", "վերին"), nLow: S.at("numbers", "ստորինը"), merc: S.at("numbers", "սնդիկի", 0), mm: S.at("numbers", "110-ը"), col: S.at("numbers", "սյունը"), water: S.at("numbers", "ջուրը"),
  sur: S.beat("surgeon"), only: S.at("surgeon", "միայն"), report: S.at("surgeon", "Նրա"),
  dbt: S.beat("doubt"), flow: S.at("doubt", "հոսքն"), ultra: S.at("doubt", "գերարագ"), wall: S.at("doubt", "ցնցվում"), skin: S.at("doubt", "մաշկին"), few: S.at("doubt", "Բայց", 1), n15: S.at("doubt", "15"),
  clo: S.beat("closing"), won: S.at("closing", "թխկաց"), gave: S.at("closing", "լռեց"),
  end: S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6,
});
type Tm = ReturnType<typeof times>;

// the cuff's pressure as straight pieces between [time, pressure], and the heartbeats
const line = (keys: [number, number][]) => (t: number) => {
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const [a, p] = keys[i], n = keys[i + 1];
  return n ? lerp(p, n[1], clamp01((t - a) / Math.max(0.01, n[0] - a))) : p;
};
let C0: Course | null = null;
const courseOf = (T: Tm): Course => {
  if (C0) return C0;
  const b: number[] = [];
  const steady = (a: number, z: number, d = 0.82) => { const n = Math.max(1, Math.round((z - a) / d)); for (let i = 0; i < n; i++) b.push(a + ((z - a) * i) / n); };
  steady(-0.6, T.h110 + 0.2); steady(T.h110 + 0.2, T.wrap); steady(T.wrap, T.instant - 0.1);
  b.push(T.instant - 0.1); // slow motion: the first gulp of blood
  steady(T.shock + 0.6, T.push2 - 0.1, 0.9);
  b.push(T.push2 - 0.1); // slow motion again: it opens, it shuts
  b.push(T.k1, T.k2, T.k3); steady(T.k3 + 0.6, T.dbt.start, 0.86);
  steady(T.dbt.start, T.wall - 0.1); steady(T.wall - 0.1, T.few + 4, 2.2);
  steady(T.few + 4.5, T.won); b.push(T.won, T.won + 0.45, T.won + 0.9); steady(T.won + 1.5, T.end + 6);
  C0 = course(b.sort((x, y) => x - y), line([
    [0, 131], [T.h110 + 0.2, HIGH], [T.hush - 0.15, LOW], [T.what + 0.6, 52], [T.what + 1.3, 0], [T.blow - 0.2, 0], [T.press, 92], [T.press + 1.3, 146], [T.let, 146], [T.instant - 0.6, 111.5], [T.instant - 0.1, 108.6], [T.top + 1.6, 107.4],
    [T.push2, 100], [T.k1, 95], [T.k3 + 0.5, 80], [T.s70 + 0.75, LOW], [T.low + 1.4, 55], [T.dbt.start - 1, 55], [T.dbt.start - 0.5, 98], [T.few + 4, 97], [T.clo.start - 0.3, 128], [T.won, HIGH], [T.gave, LOW], [T.gave + 1.6, 52],
  ]));
  C0.taps = C0.taps.filter((x) => x < T.wrap || x > T.instant - 0.2); // none while the cuff is being blown up: the script has not come to the taps yet
  return C0;
};
const tapK = (C: Course, t: number, d: number) => { const a = C.taps.filter((x) => x + 0.05 <= t).pop(); return a === undefined ? -1 : (t - a - 0.05) / d; };

// ---------------------------------------------------------------- the set on its board, the arm closed or open
const D: V3 = [-1.05, 2.05, 0.05];
const lit = { keyDir: [2.6, 4.4, 6.2] as V3, floor: false as const, area: 5, light: 2.5 };
const Set: React.FC<{ C: Course; t: number; cut: number; pins?: [number, number]; run?: number; push?: number; bell?: number; tap?: number; children?: React.ReactNode }> = ({ C, t, cut, pins, run = 0, push, bell = 1, tap, children }) => {
  const N = nowAt(C, t), k = tap ?? tapK(C, t, 0.6);
  const tw = N.cuff > 60 && N.cuff < 118 ? 1.6 * pulse(N.ph) : 0;
  return (
    <>
      <Board />
      <Arm N={N} run={run} cut={cut} push={push} />
      <Dial at={D} p={N.cuff} pins={pins} twitch={tw} />
      <Hose name="bph1" pts={[[-1.3, 0.72, -0.1], [-1.34, 0.8, -0.14], [-1.2, 0.8, -0.1], [-1.05, 0.74, 0.02]]} />
      <Hose name="bph2" pts={[[-1.0, -0.6, -0.2], [-0.95, -1.05, -0.3], [-0.5, -1.42, -0.3], [0.2, -1.5, -0.3], [0.62, -1.42, -0.25]]} />
      <Bulb at={[1.35, -1.42, -0.2]} rot={[0, 0, Math.PI / 2]} s={0.85} />
      <Stethoscope k={k < 0.24 ? -1 : (k - 0.24) * 1.45} bell={bell} />
      <Shake k={k * 2.4} />
      {children}
    </>
  );
};
// «թխկ» at the ears of the stethoscope with every tap
const Knock: React.FC<{ C: Course; t: number; view: View; p?: V3; size?: number; on?: number }> = ({ C, t, view, p = [1.76, 2.62, 0.1], size = 54, on = 1 }) => {
  const i = C.taps.filter((x) => x + 0.05 <= t).length - 1;
  if (i < 0 || on <= 0) return null;
  const a = t - C.taps[i] - 0.05, k = Math.min(1.1, a / 0.1) * clamp01((0.62 - a) / 0.15) * on;
  return <Tag p={p} view={view} dx={i % 2 ? 8 : -8} dy={-26 * clamp01(a / 0.5)} on={k} bg={SOUND} line={SOUND} ink="#fff" size={size}>թխկ</Tag>;
};
const Pins: React.FC<{ view: View; hi: number; lo: number; words?: boolean }> = ({ view, hi, lo, words }) => (
  <>
    <Tag p={onDial(D, 1, HIGH, 1.18)} view={view} dx={words ? -40 : -14} dy={-26} on={hi} bg={SOUND} line={SOUND} ink="#fff" size={46}>{words ? "վերին 110" : "110"}</Tag>
    <Tag p={onDial(D, 1, LOW, 1.18)} view={view} dx={words ? 40 : -30} dy={words ? 196 : 6} on={lo} bg="#FFFFFF" size={46}>{words ? "ստորին 70" : "70"}</Tag>
  </>
);

const Kit: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const C = courseOf(T), cut = ramp(t, T.what - 0.15, 0.9);
  const cam = shotAt(t, [{ at: 0, c: [0.1, 0.78, 0], h: 5.5, yaw: -0.16, pitch: 0.05 }, { at: 0, dur: T.what, c: [0.05, 0.8, 0], h: 5.2, yaw: 0.06, pitch: 0.07 }, { at: T.what - 0.1, dur: 1.5, c: [-0.62, 0.95, 0], h: 4.15, yaw: 0.02, pitch: 0.05 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} {...lit}>
        <Set C={C} t={t} cut={cut} pins={[pop(t, T.h110 + 0.3), pop(t, T.hush)]} run={flowAt(C, T.what - 1, t)} />
      </Studio>
      <Pins view={cam} hi={pop(t, T.h110 + 0.3)} lo={pop(t, T.hush)} />
      <Knock C={C} t={t} view={cam} size={62} />
      <Tag p={[-0.3, 0.13, 0.4]} view={cam} on={pop(t, T.what + 0.75)} bg={SOUND} line={SOUND} ink="#fff" size={64}>?</Tag>
    </>
  );
};

const Inside: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const C = courseOf(T), N = nowAt(C, t);
  const wide = { c: [-0.62, 0.95, 0] as V3, h: 4.15 }, near = { c: [-0.72, 0.55, 0] as V3, h: 3.3 };
  const cam = shotAt(t, [{ at: 0, ...wide, yaw: 0.02, pitch: 0.05 }, { at: T.sq.start, dur: 6, c: [-0.66, 0.9, 0], h: 4.0, yaw: -0.12, pitch: 0.05 },
    { at: T.press - 0.7, ...wide, yaw: -0.1, pitch: 0.05 }, { at: T.press - 0.6, dur: 3.4, ...wide, h: 3.95, yaw: 0.08, pitch: 0.05 },
    { at: T.rel.start - 0.05, ...wide, yaw: 0.1, pitch: 0.05 }, { at: T.rel.start, dur: T.push - T.rel.start, ...wide, h: 4.0, yaw: -0.02 }, { at: T.push, dur: 2.4, ...near, yaw: -0.08, pitch: 0.06 }, { at: T.shut, dur: 1.4, c: [-0.1, 1.0, 0], h: 4.65, yaw: -0.04 }, { at: T.if - 0.2, dur: 1.4, ...wide, yaw: 0.06, pitch: 0.05 },
    { at: T.bet.start, dur: 2.6, ...near, yaw: 0.08 }, { at: T.k1 - 1.2, dur: 1.2, ...wide, yaw: 0.02 }, { at: T.sil.start + 1.6, dur: 3, c: [-0.62, 0.9, 0], h: 4.0, yaw: -0.06, pitch: 0.05 }, { at: T.always - 2.8, dur: 1.5, ...near, h: 3.2, yaw: 0.02 }, { at: T.always - 1.3, dur: 3.6, ...near, h: 3.1, yaw: 0.12 }, { at: T.always + 2.5, dur: 1.4, c: [-0.62, 0.92, 0], h: 4.0, yaw: -0.06, pitch: 0.05 }]);
  const from = t < T.wrap ? T.sq.start - 3 : t < T.rel.start - 0.05 ? T.press - 3 : T.rel.start - 1;
  // the first tap travels slowly from the wall to the ears
  const slow = t > T.instant && t < T.if - 0.5 ? clamp01((t - T.shock) / (T.if - 0.7 - T.shock)) : undefined;
  const slow2 = t > T.push2 - 0.1 && t < T.rest ? clamp01((t - T.push2 - 0.25) / 1.5) : undefined;
  const closed = during(t, T.stop - 0.1, T.doc - 0.05), hi = t > T.top ? 1 : 0;
  return (
    <>
      <Studio view={cam} at={[-0.4, 0.6, 0]} {...lit}>
        <Set C={C} t={t} cut={1} run={flowAt(C, from, t)} push={clamp01((N.cuff - 25) / 30)} pins={[pop(t, T.top), t > T.sil.start ? pop(t, T.s70 + 0.7) : 0]} tap={slow ?? slow2}>
          <Heart at={[-2.32, 0.92, 0.05]} s={2.1 * ramp(t, T.sq.start + 1.6, 0.5)} beat={pulse(N.ph)} />
        </Set>
      </Studio>
      <Tag p={[0.42, AY - 0.02, 0.3]} view={cam} on={pop(t, T.sq.start + 1.2) * (1 - ramp(t, T.wrap - 0.4, 0.3))} bg={BLOOD} line={BLOOD} ink="#fff" size={46}>զարկերակ</Tag>
      <Tag p={[-1.2, -0.25, 0.3]} view={cam} on={closed} bg="#FFFFFF" size={46}>սեղմված է</Tag>
      <Tag p={[0.1, -0.78, 0.3]} view={cam} on={during(t, T.press + 0.2, T.doc - 0.05) + pop(t, T.push) * (1 - ramp(t, T.shut, 0.3)) + pop(t, T.rest + 0.3) * (1 - ramp(t, T.k1 - 0.3, 0.3)) + pop(t, T.sil.start + 1.4) * (1 - ramp(t, T.always - 0.2, 0.3))} bg={NAVY} line={NAVY} ink="#fff" size={44}>{t > T.sil.start ? "թևկապը թուլացել է" : "թևկապը սեղմում է"}</Tag>
      <Tag p={[-1.66, -0.25, 0.3]} view={cam} on={pop(t, T.push + 0.2) * (1 - ramp(t, T.shut - 0.2, 0.3)) + pop(t, T.push2) * (1 - ramp(t, T.rest, 0.3))} bg={BLOOD} line={BLOOD} ink="#fff" size={44}>սիրտը հրում է</Tag>
      <Tag p={[0.1, -0.35, 0.3]} view={cam} on={pop(t, T.always + 0.1)} bg={BLOOD} line={BLOOD} ink="#fff" size={46}>միշտ բաց է</Tag>
      {t > T.bet.start || t > T.if - 0.4 ? <Knock C={C} t={t} view={cam} p={[0.45, 1.78, 0.2]} on={slow2 === undefined ? 1 : 0} /> : null}
      <Tag p={t < T.if ? [1.76, 2.62, 0.1] : [0.45, 1.78, 0.2]} view={cam} on={pop(t, T.ear + 0.7) * (1 - ramp(t, T.if - 0.5, 0.25)) + pop(t, T.push2 + 0.5) * (1 - ramp(t, T.push2 + 1.6, 0.25))} bg={SOUND} line={SOUND} ink="#fff" size={62}>թխկ</Tag>
      <Pins view={cam} hi={hi * pop(t, T.top)} lo={t > T.sil.start ? pop(t, T.s70 + 0.7) : 0} words={t > T.low - 0.1 || (t > T.top - 0.1 && t < T.bet.start + 1)} />
    </>
  );
};

const HEART: [number, number][] = [[0, -0.1], [0.055, -0.05], [0.09, 0.0], [0.092, 0.045], [0.06, 0.075], [0.025, 0.068], [0, 0.04], [-0.025, 0.068], [-0.06, 0.075], [-0.092, 0.045], [-0.09, 0.0], [-0.055, -0.05]];
const Heart: React.FC<{ at: V3; s: number; beat: number }> = ({ at, s, beat }) => s < 0.02 ? null : <group position={at} scale={s * (1 - 0.15 * beat)}><Puff name="heart" pts={HEART} depth={0.03} bevel={0.028} mat={gloss(BLOOD, { emissive: BLOOD, glow: 0.25 })} /></group>;

// ---------------------------------------------------------------- the doctor's room
const v = (q: { x: number; y: number; z: number }): V3 => [q.x, q.y, q.z];
const Room: React.FC<{ t: number; T: Tm; old?: boolean }> = ({ t, T, old }) => {
  const C = courseOf(T), P = old ? 100 : C.cuff(t), infl = clamp01(P / 120);
  const sq = !old && t > T.blow - 0.75 && t < T.press + 1.4 ? Math.max(0, Math.sin((t - T.blow + 0.75) * 9)) : 0;
  const listen = old || t > T.doc - 0.2;
  const b = 0.02 * Math.sin(t * 1.7);
  const cam = old
    ? shotAt(t, [{ at: 0, c: [0, 0.86, 0], h: 1.75, yaw: -0.18, pitch: 0.14 }, { at: T.sur.start, dur: 9, c: [0.02, 0.9, 0], h: 1.6, yaw: 0.1, pitch: 0.12 }])
    : shotAt(t, [{ at: 0, c: [0, 0.86, 0], h: 1.75, yaw: 0.16, pitch: 0.12 }, { at: T.wrap - 0.1, dur: 3.4, c: [0, 0.9, 0], h: 1.6, yaw: -0.05, pitch: 0.12 }, { at: T.doc - 0.2, c: [0.0, 0.92, 0], h: 1.45, yaw: 0.12, pitch: 0.12 }, { at: T.doc - 0.1, dur: 4, c: [0.0, 0.94, 0], h: 1.32, yaw: -0.02, pitch: 0.12 }]);
  // patient on the left, the arm on the table towards the doctor
  const pat: ToyPose = sit({ arms: [{ to: [-0.12, 0.7, 0.44], pole: [-0.7, -0.6, 0] }, { to: [0.16, 0.6, 0.26], pole: [1, -0.4, -0.3] }], head: { yaw: -0.25, pitch: 0.08 + b }, face: { smile: 0.5, look: [0.4, -0.3], eyes: (t % 3.1) < 0.12 ? 0.1 : 1 } });
  const A = joints(pat).arms[0], up = A.mid.clone().sub(A.sh), c0 = A.sh.clone().add(up.clone().multiplyScalar(0.34)), c1 = A.sh.clone().add(up.clone().multiplyScalar(0.8));
  const py = 0.95, dy = -0.95, pa: V3 = [-0.42, 0, 0], da: V3 = [0.42, 0, 0.05];
  // the bell sits in the bend of the patient's elbow, on the side of the camera; the doctor's near hand holds it there
  const Y = new THREE.Vector3(0, 1, 0), W = (p: THREE.Vector3, a: V3, y: number): V3 => v(p.clone().applyAxisAngle(Y, y).add(new THREE.Vector3(...a)));
  const bend = A.mid.clone().lerp(A.end, 0.22), elbow = W(bend.clone().add(new THREE.Vector3(0.0, 0.055, 0.03)), pa, py);
  const lean = listen ? 0.24 : 0.12, inDoc = new THREE.Vector3(...elbow).sub(new THREE.Vector3(...da)).applyAxisAngle(Y, -dy), sh = joints(sit({ lean })).arms[1].sh;
  const reach = inDoc.clone().sub(sh), bellTo: V3 = listen ? v(sh.clone().add(reach.clone().setLength(Math.min(0.485, reach.length() - 0.05)))) : [0.12, 0.72, 0.4];
  const doc: ToyPose = sit({ lean, arms: [{ to: [-0.2, 0.68, 0.36], pole: [-1, -0.4, 0] }, { to: bellTo, pole: [1, -0.4, 0] }], head: { yaw: 0.2, pitch: 0.2 - b }, face: { smile: 0.4, look: [0.1, -0.6], eyes: ((t + 1.4) % 3.7) < 0.12 ? 0.1 : 1 } });
  const bulb = palm(doc, 0, [0.3, 0.1, 1], 0.07);
  const hd = joints(doc).head, tube = gloss(old ? "#2A272E" : "#2F6FE0"), turn = new THREE.Euler(0.2 + lean, 0.2, 0, "YXZ");
  const Hd = (x: number, y: number, z: number): V3 => v(new THREE.Vector3(x, y, z).applyEuler(turn).add(hd));
  const cw = W(c0.clone().lerp(c1, 0.6), pa, py), bw = W(new THREE.Vector3(...bulb), da, dy);
  const beard = clay("#5B4032", { rough: 0.85 });
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0.1]} area={2} fog={[6, 14]}>
        <Table at={[0.02, 0, 0.42]} w={0.78} d={0.46} h={0.62} color={old ? "#B98A5E" : "#EFE3D2"} />
        <Chair at={pa} yaw={py} color={old ? "#8A5F3C" : "#7FB9AE"} />
        <Chair at={da} yaw={dy} color={old ? "#8A5F3C" : "#7FB9AE"} />
        <Person at={pa} yaw={py} look={old ? { top: "#EFE6D6", hair: "#2C2430", style: "short", logo: false, legs: "#5A5146" } : { top: "#F2A541", hair: "#D9D5D0", style: "bun", logo: false, sleeve: SKINS[0] }} pose={pat} hands={[{ i: 0, dir: [0.2, 0, 1], up: [0, -1, 0.1], pose: "open" }]}>
          <Seg a={c0} b={c1} r={0.074 + 0.022 * infl} mat={clay(NAVY, { rough: 0.75 })} />
        </Person>
        <Person at={da} yaw={dy} look={old ? { top: "#3F5A4A", hair: "#5B4032", style: "short", logo: false, legs: "#33404F" } : { top: "#FFFFFF", hair: "#4A3428", style: "bob", logo: false, legs: "#4A5578" }} pose={doc} hands={[{ i: 0, dir: [0.3, 0.1, 1], up: [-0.6, 0.6, 0], pose: "fist" }, { i: 1, dir: [-0.1, -0.35, 1], up: [0, 1, 0.2], pose: "point" }]}
          onTorso={old ? <>{[0.42, 0.33, 0.24, 0.15].map((y) => <Ball key={y} at={[0, y, 0.135]} r={0.013} mat={metal("#E5C15A")} shadow={false} />)}</> : <CoatFront shirt="#BFE0EA" />}
          onHead={old ? <><Ball at={[0, -0.155, 0.095]} r={[0.12, 0.085, 0.1]} mat={beard} /><Seg a={[-0.055, -0.066, 0.2]} b={[0.055, -0.066, 0.2]} r={0.016} mat={beard} /></> : undefined}>
          <Ball at={bulb} r={[0.05 - 0.014 * sq, 0.066, 0.05 - 0.014 * sq]} mat={gloss("#2A272E")} />
          {listen ? (
            <>
              <Tube name={`rs${old ? 1 : 0}`} pts={[v(inDoc), [inDoc.x + 0.03, inDoc.y + 0.07, inDoc.z - 0.02], Hd(0.02, -0.42, 0.2), Hd(0, -0.31, 0.15)]} r={0.011} mat={tube} />
              {[-1, 1].map((q) => <Tube key={q} name={`re${old ? 1 : 0}${q}`} pts={[Hd(0, -0.31, 0.15), Hd(q * 0.1, -0.25, 0.14), Hd(q * 0.215, -0.12, 0.05), Hd(q * 0.2, -0.01, -0.01)]} r={0.01} mat={tube} />)}
            </>
          ) : null}
        </Person>
        <Tube name={`rh${old ? 1 : 0}`} pts={[cw, [cw[0] + 0.1, cw[1] - 0.12, cw[2] + 0.12], [0, 0.66, 0.6], [bw[0] - 0.08, bw[1] - 0.05, bw[2] + 0.02], bw]} r={0.011} mat={gloss("#2A272E")} />
        {listen ? <Ball at={elbow} r={[0.042, 0.018, 0.042]} mat={metal("#D5DAE0", { rough: 0.2 })} /> : null}
        <group position={[0.06, 0.74, 0.56]} scale={0.085}><Dial at={[0, 0.1, 0]} p={P} /></group>
      </Studio>
      {old ? (
        <>
          <Tag x={350} y={400} on={pop(t, T.only)} bg={NAVY} line={NAVY} ink="#fff" size={52}>վերին՝ 110</Tag>
          <Tag x={735} y={400} on={pop(t, T.only + 0.9)} bg="#FFFFFF" size={52}>ստորին՝ ?</Tag>
        </>
      ) : (
        <Tag x={540} y={330} on={pop(t, T.quiet)} bg="#FFFFFF" size={60}>լռություն</Tag>
      )}
    </>
  );
};
const RoomOld: React.FC<{ t: number; T: Tm }> = (p) => <Room {...p} old />;

// ---------------------------------------------------------------- the two numbers: the pressure in the artery as a wave, a beating heart
const PER = 1.15, SP = 1.5; // seconds of a beat, metres a second of the paper
const waveGeo = () => once("bpwave", () => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 900; i++) { const u = (i / 900) * 14; pts.push(new THREE.Vector3(u * SP * PER, 1.5 * pulse(u % 1), 0)); }
  const c = new THREE.CatmullRomCurve3(pts);
  c.getPointAt = c.getPoint; c.getTangentAt = c.getTangent; // even in time, not in length: the pen has to sit at the end of the line
  return new THREE.TubeGeometry(c, 1800, 0.06, 10, false);
});
const Wave: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const t0 = T.num.start - 6.2, u = (t - t0) / PER, pen = 1.55;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.35, 0], h: 4.7, yaw: -0.14, pitch: 0.06 }, { at: T.num.start, dur: 6, c: [0, 0.35, 0], h: 4.5, yaw: 0.1, pitch: 0.06 }]);
  const g = waveGeo(), n = g.index?.count ?? 0, k0 = clamp01((u - 3.4) / 14), k1 = clamp01(u / 14);
  g.setDrawRange(Math.floor((k0 * n) / 60) * 60, Math.floor(((k1 - k0) * n) / 60) * 60);
  const beat = pulse(u % 1), hi = pop(t, T.nHigh), lo = pop(t, T.nLow), y = -0.35;
  return (
    <>
      <Studio view={cam} at={[0, 0.3, 0]} {...lit} area={4}>
        <mesh position={[0, 0, -0.5]} receiveShadow><planeGeometry args={[40, 40]} /><shadowMaterial color="#3E4A55" opacity={0.3} /></mesh>
        <group position={[pen - u * SP * PER, y, 0]}><mesh geometry={g} material={gloss(BLOOD, { emissive: BLOOD, glow: 0.2 })} castShadow /></group>
        <Ball at={[pen, y + 1.5 * beat, 0]} r={0.14} mat={gloss(BLOOD, { emissive: BLOOD, glow: 0.35 })} />
        <Seg a={[-2.45, y + 1.5, -0.12]} b={[lerp(-2.4, 2.3, clamp01(hi)), y + 1.5, -0.12]} r={0.028} mat={clay(SOUND, { emissive: SOUND, glow: 0.3 })} />
        <Seg a={[-2.45, y, -0.12]} b={[lerp(-2.4, 2.3, clamp01(lo)), y, -0.12]} r={0.028} mat={clay("#8E8A99")} />
        <Heart at={[0, 2.5, 0.1]} s={6} beat={beat} />
      </Studio>
      <Tag p={[-0.6, y + 1.5, 0]} view={cam} dy={-58} on={hi} bg={SOUND} line={SOUND} ink="#fff" size={46}>110՝ սիրտը հրում է</Tag>
      <Tag p={[-0.3, y, 0]} view={cam} dy={68} on={lo} bg="#FFFFFF" size={46}>70՝ սիրտը հանգստանում է</Tag>
    </>
  );
};

// ---------------------------------------------------------------- 110 mm of mercury and the water it equals, next to a person, to scale
const Columns: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  // a little mercury from the start, up to the mark while the voice says what 110 means
  const hg = 0.02 * ramp(t, T.merc - 0.4, 0.7) + 0.09 * ramp(t, T.mm - 0.1, T.col - T.mm + 0.3), read = Math.round(hg * 100) * 10, far = t > T.water - 0.6;
  const w = 1.496 * ramp(t, T.water - 0.1, 1.3);
  const cam = shotAt(t, [{ at: 0, c: [0.17, 0.17, 0.28], h: 0.5, yaw: 0.16, pitch: 0.1 }, { at: T.merc - 0.7, dur: T.water - T.merc, c: [0.17, 0.16, 0.28], h: 0.42, yaw: -0.04, pitch: 0.1 }, { at: T.water - 0.7, dur: 1.3, c: [0, 0.93, 0], h: 2.15, yaw: -0.06, pitch: 0.08 }, { at: T.water + 0.7, dur: 4, c: [0, 0.94, 0], h: 2.05, yaw: 0.06 }]);
  const glass = clay("#CFE4EC", { opacity: 0.32, rough: 0.05, coat: 1, env: 1.4 });
  const Col: React.FC<{ x: number; H: number; h: number; r: number; mat: THREE.Material }> = ({ x, H, h, r, mat }) => (
    <group position={[x, 0, 0.28]}>
      <RBox at={[0, 0.03, 0]} size={[r * 5, 0.06, r * 5]} r={0.02} mat={clay(INKY.dark, { rough: 0.5 })} />
      {h > 0.004 ? <mesh position={[0, 0.06 + h / 2, 0]} scale={[r * 0.82, h, r * 0.82]} material={mat} castShadow><cylinderGeometry args={[1, 1, 1, 36]} /></mesh> : null}
      <mesh position={[0, 0.06 + H / 2, 0]} scale={[r, H, r]} material={glass}><cylinderGeometry args={[1, 1, 1, 36, 1, true]} /></mesh>
    </group>
  );
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.2} fog={[6, 14]}>
        <Person at={[-0.42, 0, 0]} yaw={0.35} look={{ top: INKY.teal, hair: "#4A3428" }} pose={{ arms: [{ swing: 0.05, bend: 0.3 }, t > T.water ? { to: [0.36, 1.2, 0.26], pole: [1, -0.5, 0] } : { swing: 0.05, bend: 0.3 }], head: { yaw: 0.35, pitch: t > T.water ? -0.12 : 0.25 }, face: { look: [0.6, t > T.water ? 0.3 : -0.6], smile: 0.6, open: t > T.water + 0.5 ? 0.35 : 0, eyes: (t % 2.9) < 0.12 ? 0.1 : 1, brow: t > T.water ? 0.8 : 0 } }} hands={[null, { i: 1, dir: [0.8, 0.2, 0.6], up: [0, 1, 0], pose: "open" }]} />
        <Col x={0.12} H={0.2} h={hg} r={0.035} mat={metal("#B4BBC6", { rough: 0.12 })} />
        <group position={[0.225, 0.06, 0.28]}>
          <RBox at={[0, 0.095, 0]} size={[0.05, 0.19, 0.008]} r={0.004} mat={clay("#F2C879", { rough: 0.6 })} />
          {Array.from({ length: 18 }, (_, i) => <RBox key={i} at={[i % 5 ? -0.018 : -0.013, i * 0.01, 0.0045]} size={[i % 5 ? 0.012 : 0.022, 0.0014, 0.001]} r={0.0004} mat={clay("#4A3428")} />)}
        </group>
        <Col x={0.62} H={1.65} h={w} r={0.035} mat={gloss("#3FA9F5", { emissive: "#3FA9F5", glow: 0.15 })} />
      </Studio>
      <Tag p={[0.12, 0.29, 0.28]} view={cam} dx={30 - 40 * ramp(t, T.water - 0.7, 1.3)} dy={-46} on={pop(t, T.merc + 0.1)} bg="#FFFFFF" size={46}>{far ? "սնդիկ՝ 11 սմ" : t > T.col + 0.5 ? "110 մմ = 11 սմ" : `${read} մմ`}</Tag>
      <Tag p={[0.62, 1.72, 0.28]} view={cam} dx={-50} dy={-44} on={pop(t, T.water + 0.6)} bg="#3FA9F5" line="#1F6FB5" ink="#fff" size={50}>ջուր՝ 1,5 մ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the report that did not fill a page
const Report: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.05, 0], h: 3.0, yaw: 0.22, pitch: 0.12 }, { at: T.report - 0.1, dur: 4, c: [0, 0.05, 0], h: 2.75, yaw: -0.08, pitch: 0.06 }]);
  const page = canvasMat("bpreport", 700, 960, (g) => {
    g.fillStyle = "#FFFDF6"; g.fillRect(0, 0, 700, 960); g.fillStyle = "#4A4450";
    g.fillRect(190, 78, 320, 18); g.fillRect(240, 116, 220, 12);
    for (let i = 0; i < 17; i++) { const last = i % 6 === 5 || i === 16; g.fillRect(i % 6 === 0 ? 116 : 80, 176 + i * 30, last ? 300 : i % 6 === 0 ? 504 : 540, 9); }
  });
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} {...lit} area={3}>
        <mesh position={[0, 0, -0.2]} receiveShadow><planeGeometry args={[40, 40]} /><shadowMaterial color="#3E4A55" opacity={0.36} /></mesh>
        <group rotation={[0, 0, -0.05]}>
          <RBox at={[0, 0, -0.03]} size={[1.9, 2.6, 0.04]} r={0.015} mat={clay("#FFFDF6", { rough: 0.9 })} />
          <mesh material={page} receiveShadow><planeGeometry args={[1.86, 2.55]} /></mesh>
        </group>
        <group position={[1.15, -0.95, 0.1]} rotation={[0, 0, 0.5]}><Seg a={[0, -0.55, 0]} b={[0, 0.5, 0]} r={0.045} r2={0.035} mat={gloss("#7A2E2E")} /><Seg a={[0, 0.5, 0]} b={[0, 0.72, 0]} r={0.035} r2={0.006} mat={metal("#D9B65A")} /></group>
      </Studio>
      <Tag x={540} y={1010} on={pop(t, T.report + 0.7)} bg={SOUND} line={SOUND} ink="#fff" size={58}>281 բառ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- where the sound comes from
const PROBE: V3 = [-0.12, 0.6, 0.12];
const Doubt: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const C = courseOf(T), us = ramp(t, T.ultra - 0.2, 0.6);
  const cam = shotAt(t, [{ at: 0, c: [-0.5, 0.75, 0], h: 3.7, yaw: 0.1, pitch: 0.05 }, { at: T.dbt.start, dur: T.ultra - T.dbt.start, c: [-0.5, 0.65, 0], h: 3.3, yaw: -0.08, pitch: 0.05 }, { at: T.ultra, dur: 1.6, c: [-0.3, 0.55, 0], h: 3.3, yaw: 0.0, pitch: 0.05 }, { at: T.ultra + 1.7, dur: 6, c: [-0.3, 0.52, 0], h: 3.15, yaw: 0.12, pitch: 0.05 }]);
  const a = t > T.wall - 0.1 ? tapK(C, t, 1.9) : -1;
  return (
    <>
      <Studio view={cam} at={[-0.4, 0.6, 0]} {...lit}>
        <Set C={C} t={t} cut={1} run={flowAt(C, T.dbt.start - 2, t)} pins={[1, 1]} bell={us > 0.3 ? 0 : 1} tap={us > 0.3 ? -1 : undefined}>
          {us > 0.02 ? (
            <group position={[PROBE[0], PROBE[1] + 1.4 * (1 - us), PROBE[2]]}>
              <RBox at={[0, 0.09, 0]} size={[0.62, 0.2, 0.3]} r={0.06} mat={clay("#3C4657", { rough: 0.5 })} />
              <RBox at={[0, 0.42, 0]} size={[0.42, 0.56, 0.26]} r={0.1} mat={gloss("#F2F5F8")} />
              <Tube name="bpprobe" pts={[[0, 0.68, 0], [0.02, 0.95, 0], [0.3, 1.3, -0.1], [0.5, 2.2, -0.2], [0.55, 4.6, -0.3]]} r={0.05} mat={clay("#3C4657")} />
            </group>
          ) : null}
          {us > 0.9 ? <mesh position={[PROBE[0], 0.2, 0.3]} material={clay("#7FD0FF", { opacity: 0.2, emissive: "#7FD0FF", glow: 0.5 })}><planeGeometry args={[0.6, 0.76]} /></mesh> : null}
          {[-0.36, -0.12, 0.12].map((x, i) => <Shake key={x} k={(a - i * 0.05) * 1.25} x={x} to={[x, 0.66, 0.16]} s={0.4} />)}
        </Set>
      </Studio>
      <Tag p={[0.3, AY, AZ]} view={cam} on={pop(t, T.dbt.start + 1.0) * (1 - ramp(t, T.flow - 0.35, 0.2))} bg={SOUND} line={SOUND} ink="#fff" size={70}>?</Tag>
      <Tag p={[0.12, -0.28, 0.3]} view={cam} on={pop(t, T.flow - 0.15) * (1 - ramp(t, T.ultra - 0.2, 0.25))} bg={BLOOD} line={BLOOD} ink="#fff" size={46}>արյան հո՞սքը</Tag>
      <Tag p={[PROBE[0], PROBE[1] + 0.45, 0.3]} view={cam} dx={268} on={pop(t, T.ultra + 0.9)} bg="#FFFFFF" size={40}>ուլտրաձայն</Tag>
      <Tag p={[-0.3, -0.3, 0.3]} view={cam} on={pop(t, T.wall + 0.2)} bg={SOUND} line={SOUND} ink="#fff" size={46}>պատը ցնցվում է</Tag>
    </>
  );
};
const Few: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 3.5, yaw: -0.12, pitch: 0.12 }, { at: T.few, dur: 5, c: [0, 0.95, 0], h: 3.02, yaw: 0.1, pitch: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={3} fog={[7, 15]}>
        {Array.from({ length: 15 }, (_, i) => {
          const r = Math.floor(i / 5), x = (i % 5 - 2) * 0.62 + (r % 2 ? 0.0 : 0), k = clamp01(pop(t, T.few + 0.15 + i * 0.07));
          const y = 0.62 + r * 0.62 + 0.03 * Math.sin(t * 3 + i), z = -r * 0.5;
          return k <= 0.01 ? null : (
            <group key={i} scale={[1, k, 1]}>
              <Lathe at={[x, y - 0.62, z]} name="fewb" pts={[[0, 0], [0.2, 0.01], [0.23, 0.1], [0.2, 0.32], [0.09, 0.42], [0, 0.43]]} mat={clay(["#58A79B", "#F2A541", "#5B8DEF"][i % 3], { rough: 0.8 })} />
              <MiniHead at={[x, y, z]} r={0.21} color={SKINS[i % 5]} hair={HAIRS[(i * 2) % 6]} look={0.2 * Math.sin(t + i)} />
            </group>
          );
        })}
      </Studio>
      <Tag x={540} y={300} on={pop(t, T.n15)} bg="#FFFFFF" size={64}>ընդամենը 15 մարդ</Tag>
    </>
  );
};

const Close: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const C = courseOf(T);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 0.78, 0], h: 5.4, yaw: 0.14, pitch: 0.05 }, { at: T.clo.start, dur: 6, c: [0.1, 0.78, 0], h: 5.2, yaw: -0.1, pitch: 0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} {...lit}><Set C={C} t={t} cut={0} pins={[pop(t, T.won), pop(t, T.gave)]} /></Studio>
      <Pins view={cam} hi={pop(t, T.won)} lo={pop(t, T.gave)} />
      <Knock C={C} t={t} view={cam} size={62} />
    </>
  );
};

const HOOK = "110-ում թխկում է,|70-ում՝ լռում", LAST = "Թխկաց՝ սիրտդ հաղթեց,|լռեց՝ թևկապը հանձնվեց";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end;
  // [from, picture], with a short dip between them; Kit runs into Inside without one (the same picture)
  const plan: [number, React.FC<{ t: number; T: Tm }>][] = [[-1, Kit], [T.sq.start, Inside], [T.wrap - 0.1, Room], [T.press - 0.65, Inside], [T.doc - 0.2, Room], [T.rel.start - 0.05, Inside], [T.num.start - 0.05, Wave], [T.merc - 0.75, Columns],
    [T.sur.start - 0.05, RoomOld], [T.report - 0.1, Report], [T.dbt.start - 0.05, Doubt], [T.few - 0.05, Few], [T.clo.start - 0.05, Close], [end + 0.25, Kit]];
  const dip = Math.max(...plan.slice(2).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#EEF6F4", opacity: clamp01(dip) }} />
      {t < T.what + 1 ? <Title text={HOOK} on={1 - ramp(t, T.what - 0.3, 0.4)} /> : null}
      {t > T.won - 0.3 && t < end + 0.3 ? <Title text={LAST} on={ramp(t, T.won - 0.2, 0.4) * (1 - ramp(t, end, 0.25))} size={64} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S), C = courseOf(T);
  // the taps are the subject of this Short: one soft thud each, not only the usual 8-14 reveals; none under the doubt beat
  const taps = C.taps.filter((x) => x > 0 && x < T.dbt.start || x > T.clo.start && x < T.end).map((x): Cue => ({ t: x + 0.05, name: "thud", gain: 0.13 }));
  return [
    ...taps, { t: T.what - 0.2, name: "swish" }, { t: T.blow, name: "whoosh" }, { t: T.top, name: "ding" }, { t: T.low, name: "ding" }, { t: T.nHigh, name: "pluck2" }, { t: T.nLow, name: "pluck1" }, { t: T.water, name: "whoosh" },
    { t: T.report + 0.7, name: "pop" }, { t: T.ultra, name: "swish" }, { t: T.n15, name: "pop" }, { t: T.gave + 0.6, name: "chime" },
  ];
};
export const BLOOD_PRESSURE: StudioDef = { id: "BloodPressure3D", short: "blood_pressure", page: ["#F1F8F6", "#A9D2C9"], raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
