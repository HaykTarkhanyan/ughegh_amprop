// depth_two_eyes: how two eyes give depth (03_shorts/depth_two_eyes: script, FACTS.md). 3D studio (DECISIONS #77); replaces DepthTwoEyes.tsx (v2).
//   hook      a face with a finger in front of it, and what each eye sees (two real cameras, one in each eye); then the viewer's own try: the finger jumps
//   angle     a ruler between the pupils; two lines of sight; the two pictures again
//   brain     the mascot lays the pictures on each other: the gap; from above: near = big angle, far = small, nearer still = bigger
//   stereo    two flat drawings, one per eye, become a solid cube; 3D cinema; a headset
//   far       Ararat: both eyes get the same picture; size, overlap and haze take over
//   one_eye   is the room flat with one eye? it folds flat and springs back; the second eye helps where the hands work
//   pens      two pen tips: a miss with one eye, a touch with two
//   takeaway  two flat pictures, and depth grows out of them
// Colours: pink = the left eye, blue = the right eye, orange = the difference between them (angle, gap). True to scale: the toy's eyes are 16 cm apart, so
// 1 m here is 38.75 cm of real life; every angle on screen is computed from the drawing.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { PAPER, clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, H, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Toy, W, clay, fade, gloss, metal, screenOf, shotAt } from "./studio";
import type { ToyLook, ToyPose, View } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Beam, EYE, EyePerson, GAZE, aimEyes, eyeAt, headOf } from "./parts/eyes";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import { Peep, eyeCam } from "./parts/peep";
import { BX, Built, build } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Call } from "./parts/labels";
import { Chair, Table } from "./parts/things";
import { Land, crown, trunk } from "./parts/rail";
import RAW from "../data/depth_two_eyes.json";

const LEFT = PAPER.pink, RIGHT = "#2F8FD6";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const SIDE = [RIGHT, LEFT]; // index 0 is the eye at x < 0: the person's right one

const times = (S: Timeline) => ({
  hold: S.at("hook", "Մատդ"), closeL: S.at("hook", "փակիր"), closeR: S.at("hook", "մյուսը"), jumpW: S.at("hook", "Մատը"), jump: S.at("hook", "ցատկում"),
  angle: S.beat("angle"), six: S.at("angle", "6"), each: S.at("angle", "ամեն"), picL: S.at("angle", "Ձախ"), picR: S.at("angle", "աջինում"),
  brain: S.beat("brain"), two: S.at("brain", "երկու", 0), diff: S.at("brain", "տարբերությունից"), how: S.at("brain", "որքան"), near: S.at("brain", "Մոտ"), big: S.at("brain", "մեծ"), farW: S.at("brain", "հեռուի"), small: S.at("brain", "փոքր"), nearer: S.at("brain", "մոտեցրու"), grows: S.at("brain", "ցատկը"),
  stereo: S.beat("stereo"), show: S.at("stereo", "ցույց"), flat: S.at("stereo", "հարթ"), brainW: S.at("stereo", "ուղեղը"), depth: S.at("stereo", "խորություն"), so: S.at("stereo", "Այդպես"), vr: S.at("stereo", "վիրտուալ"),
  far: S.beat("far"), ararat: S.at("far", "Արարատին"), pics: S.at("far", "երկու"), same: S.at("far", "գրեթե"), other: S.at("far", "ուղեղն"), size: S.at("far", "չափը"), over: S.at("far", "ինչն"), haze: S.at("far", "մշուշը"),
  one: S.beat("one_eye"), flatQ: S.at("one_eye", "հա՞րթ"), no: S.at("one_eye", "Ոչ"), signs: S.at("one_eye", "նշանները"), room: S.at("one_eye", "սենյակը"), second: S.at("one_eye", "Երկրորդ"), closeBy: S.at("one_eye", "մոտիկում"), hands: S.at("one_eye", "ձեռքերդ"),
  pens: S.beat("pens"), shut: S.at("pens", "փակիր"), tryIt: S.at("pens", "փորձիր"), touch: S.at("pens", "հպել"), harder: S.at("pens", "Ավելի"), now: S.at("pens", "Հիմա"), both: S.at("pens", "երկու", 1),
  take: S.beat("takeaway"), view2: S.at("takeaway", "տեսանկյուն"), brain2: S.at("takeaway", "ուղեղդ"), third: S.at("takeaway", "երրորդ"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the person with a finger up, and what the eyes see
const TW = 0.45; // the shoulder comes forward, so the finger gets further from the face
const holdPose = (z = 0.5, up = 1, face: ToyPose["face"] = { smile: 0.4 }): ToyPose => ({
  twist: TW * up, head: { yaw: -TW * up }, face,
  arms: [{ to: [lerp(-0.22, 0.036, up), lerp(0.86, 1.42, up), lerp(0.16, z, up)], pole: [-1, -0.9, -0.1] }, { swing: 0.02, out: 0.14, bend: 0.22 }],
});
const UPQ = aimHand([0, 1, 0], [0, 0, 1]);
const handOf = (pose: ToyPose) => wrists(pose, [0, 0, 0], 0)[0];
const tipOf = (pose: ToyPose): V3 => { const c = handOf(pose).c; return [c[0] - 0.0395, c[1] + 0.158, c[2]]; };
const HEAD = headOf([0, 0, 0], 0, {});
const eyeP = (i: 0 | 1): V3 => { const s = i ? 1 : -1; const p = new THREE.Vector3(s * EYE.x, EYE.y, EYE.z).applyMatrix4(HEAD); return [p.x, p.y, p.z]; };
const EYES: [V3, V3] = [eyeP(0), eyeP(1)];
const MID: V3 = [0, EYES[0][1], EYES[0][2]];
const distTo = (p: V3) => Math.hypot(p[0] - MID[0], p[1] - MID[1], p[2] - MID[2]);
const degAt = (d: number) => (2 * Math.atan(EYE.x / d) * 180) / Math.PI;
const CM = 6.2 / (2 * EYE.x);

const RightHand: React.FC<{ pose: ToyPose; up?: number }> = ({ pose, up = 1 }) => {
  const w = handOf(pose);
  const q = aimHand(w.d, [0, 0, 1]).slerp(UPQ, smooth(up));
  return <><Hand at={w.c} q={q} pose="point" /><Cuff at={w.e} dir={w.d} color={INKY.teal} /></>;
};
const Holder: React.FC<{ pose: ToyPose; up?: number; each?: [number, number]; target?: V3; look?: ToyLook }> = ({ pose, up = 1, each, target, look = HERO }) => {
  const p = target ?? tipOf(pose);
  const e = aimEyes(HEAD, p);
  return <><EyePerson look={look} pose={pose} eyes={{ ...e, cross: Math.min(0.5, Math.atan(EYE.x / Math.max(0.12, distTo(p)))) * smooth(up), each }} /><RightHand pose={pose} up={up} /></>;
};

// a wall of books 2.6 m in front of the person: many edges to see the finger jump against
const SPINES = ["#B9CFD0", "#9FBFC4", "#D5E1E0", "#AFC3D6", "#C7D3E2", "#8FB3B0", "#E6EDEA", "#A9B9C9"]; // cool and pale, so the warm finger stands out
const shelfGeo = () => build("2e-shelf", () => {
  const out: Part[] = [{ g: BX(4.4, 3.2, 0.05), c: "#DDE7E5", at: [0, 1.6, 0.16] }];
  for (let r = 0; r < 6; r++) {
    const y = 0.12 + r * 0.52;
    out.push({ g: BX(4.4, 0.05, 0.34, 0.01), c: "#F6F8F5", at: [0, y, 0] });
    let x = -2.12;
    for (let i = 0; x < 2.05; i++) {
      const w = 0.055 + 0.05 * random(`bw${r}${i}`), h = 0.3 + 0.13 * random(`bh${r}${i}`), tilt = random(`bt${r}${i}`) > 0.9 ? 0.14 : 0;
      if (random(`bg${r}${i}`) > 0.08) out.push({ g: BX(Math.round(w * 100) / 100, Math.round(h * 50) / 50, 0.22, 0.008), c: SPINES[Math.floor(random(`bc${r}${i}`) * SPINES.length)], at: [x + w / 2, y + 0.025 + h / 2, -0.03], rot: [0, 0, tilt] });
      x += w + 0.008 + (tilt ? 0.05 : 0);
    }
  }
  return out;
});
const Shelf: React.FC<{ at: V3; yaw?: number; scale?: V3 }> = ({ at, yaw = 0, scale }) => <Built g={shelfGeo()} at={at} rot={[0, yaw, 0]} scale={scale} />;
const Seen: React.FC<{ pose: ToyPose }> = ({ pose }) => {
  const w = handOf(pose);
  return <><Shelf at={[0, 0, 2.6]} /><RBox at={[0, -0.03, 7]} size={[6, 0.06, 14]} mat={clay("#EAD9C4")} /><Seg a={w.m} b={w.e} r={0.054} r2={0.044} mat={clay(INKY.teal, { rough: 0.8 })} /><RightHand pose={pose} /></>;
};
const POVLIGHT: V3 = [1.8, 4.6, -4.2];
const NAME = ["աջ աչք", "ձախ աչք"];
const CardName: React.FC<{ i: 0 | 1 }> = ({ i }) => <div style={{ position: "absolute", left: 14, top: 10, background: SIDE[i], color: "#fff", fontFamily: "NotoArm, sans-serif", fontWeight: 850, fontSize: 38, borderRadius: 14, padding: "3px 16px 5px" }}>{NAME[i]}</div>;
const CARD = { w: 410, h: 300, fov: 52 };
const camOf = (i: 0 | 1, dy = -0.13): View => eyeCam(EYES[i], [0, dy, 1], CARD.fov);
const EyeCard: React.FC<{ i: 0 | 1; x: number; y: number; on?: number; pose: ToyPose; s?: number; children?: React.ReactNode }> = ({ i, x, y, on = 1, pose, s = 1, children }) => (
  <Peep x={x} y={y} w={Math.round(CARD.w * s)} h={Math.round(CARD.h * s)} view={camOf(i)} on={on} line={SIDE[i]} bg="#E4ECEA" at={[0, 1.4, 1.2]} area={2.6} keyDir={POVLIGHT} over={<CardName i={i} />}>{children ?? <Seen pose={pose} />}</Peep>
);
// where a point lands on an eye's card (px from its middle)
const onCard = (p: V3, i: 0 | 1, w: number, h: number) => {
  const c = new THREE.PerspectiveCamera(CARD.fov, w / h, 0.02, 300), v = camOf(i);
  c.position.set(...v.pos); c.lookAt(...v.look); c.updateMatrixWorld();
  const q = new THREE.Vector3(...p).project(c);
  return { x: (q.x * w) / 2, y: (-q.y * h) / 2 };
};
// a double arrow on the page
const Gap: React.FC<{ x0: number; x1: number; y: number; on: number; w?: number }> = ({ x0, x1, y, on, w = 11 }) => {
  if (on <= 0.02) return null;
  const m = (x0 + x1) / 2, a = lerp(m, x0, clamp01(on)), b = lerp(m, x1, clamp01(on)), d = Math.sign(x1 - x0), k = w * 2.1;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <g stroke="#FFFFFF" strokeWidth={w + 9} strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={`M ${a} ${y} L ${b} ${y} M ${a + d * k} ${y - k} L ${a} ${y} L ${a + d * k} ${y + k} M ${b - d * k} ${y - k} L ${b} ${y} L ${b - d * k} ${y + k}`} /></g>
      <g stroke={GAZE} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={`M ${a} ${y} L ${b} ${y} M ${a + d * k} ${y - k} L ${a} ${y} L ${a + d * k} ${y + k} M ${b - d * k} ${y - k} L ${b} ${y} L ${b - d * k} ${y + k}`} /></g>
    </svg>
  );
};
// both cards laid on each other: two half-transparent pictures, and the gap between the two fingers
const Both: React.FC<{ x: number; y: number; pose: ToyPose; s?: number; dx?: number; on?: number; gap?: number }> = ({ x, y, pose, s = 1, dx = 0, on = 1, gap = 0 }) => {
  const w = Math.round(CARD.w * s), h = Math.round(CARD.h * s), tip = tipOf(pose);
  const p = onCard(tip, 1, w, h), q = onCard(tip, 0, w, h);
  const card = (i: 0 | 1, sx: number, o: number) => <Peep x={x + sx * dx} y={y} w={w} h={h} view={camOf(i)} on={on} line={SIDE[i]} bg="#E4ECEA" at={[0, 1.4, 1.2]} area={2.6} keyDir={POVLIGHT} opacity={o} over={dx > 40 ? <CardName i={i} /> : undefined}><Seen pose={pose} /></Peep>;
  return <>{card(1, -1, 1)}{card(0, 1, dx > w ? 1 : lerp(0.5, 1, clamp01((dx - 90) / 100)))}<Gap x0={x + q.x} x1={x + p.x} y={y + p.y - 26 * s} on={gap} /></>;
};
// the angle between two lines of sight, drawn at the point they meet
const Sector: React.FC<{ apex: V3; view: View; r: number; on: number }> = ({ apex, view, r, on }) => {
  if (on <= 0.02) return null;
  const A = new THREE.Vector3(...apex), u = EYES.map((e) => new THREE.Vector3(...e).sub(A).normalize());
  const pts = Array.from({ length: 13 }, (_, i) => { const d = u[0].clone().lerp(u[1], i / 12).normalize().multiplyScalar(r).add(A); const s = screenOf(d, view); return `${s.x.toFixed(1)},${s.y.toFixed(1)}`; });
  const c = screenOf(apex, view);
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(on) }}><polygon points={`${c.x},${c.y} ${pts.join(" ")}`} fill={GAZE} fillOpacity={0.45} /><polyline points={pts.join(" ")} fill="none" stroke={GAZE} strokeWidth={10} strokeLinecap="round" /></svg>;
};
const Lines: React.FC<{ to: V3; k?: [number, number]; r?: number }> = ({ to, k = [1, 1], r = 0.0065 }) => <>{([0, 1] as const).map((i) => <Beam key={i} a={eyeAt(HEAD, i ? 1 : -1, 0.055)} b={to} r={r} k={k[i]} color={SIDE[i]} />)}</>;

// ================================================================ hook
const Meet: React.FC<ShotP> = ({ t }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.03, 1.415, 0.2], h: 1.0, yaw: 0.66, pitch: 0.08 }, { at: 0, dur: 4, c: [0.03, 1.415, 0.2], h: 0.97, yaw: 0.44 }]);
  const pose = holdPose(0.5 + 0.012 * Math.sin(t * 2), 1, { smile: 0.3, brow: 0.2 });
  const beat = (a: number) => 1 + 0.07 * Math.sin(Math.PI * clamp01((t - a) / 0.45));
  return (
    <>
      <Studio view={cam} at={[0, 1.4, 0]} area={1.5}><Holder pose={pose} /><Lines to={tipOf(pose)} /></Studio>
      <EyeCard i={0} x={305} y={945} pose={pose} on={beat(1.75)} />
      <EyeCard i={1} x={775} y={945} pose={pose} on={beat(1.3)} />
    </>
  );
};
const Lift: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.hold + 0.1) / 0.75), shut = ramp(t, T.closeL + 0.05, 0.15);
  const pose = holdPose(0.5, up, { smile: 0.5 });
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.36, 0.15], h: 1.35, yaw: 0.85, pitch: 0.1 }, { at: T.hold - 0.4, dur: 2.6, c: [0.02, 1.48, 0.2], h: 1.0, yaw: 0.6 }]);
  const tip = tipOf(pose);
  return <Studio view={cam} at={[0, 1.3, 0]} area={1.6}><Holder pose={pose} up={up} each={[1, 1 - shut]} target={up > 0.4 ? tip : [0.3, 1.5, 2]} />{up > 0.9 ? <Lines to={tip} k={[smooth((t - T.hold - 0.6) / 0.4), smooth((t - T.hold - 0.6) / 0.4) * (1 - shut)]} /> : null}</Studio>;
};
// which eye looks (0 right, 1 left) in the viewer's own try
const lookNow = (t: number, T: Tm): 0 | 1 => {
  if (t < T.closeR) return 0;
  if (t < T.jump) return 1;
  if (t < T.jump + 0.75) return 0;
  return (Math.floor((t - T.jump - 0.75) / 0.5) % 2 === 0 ? 1 : 0);
};
const Pov: React.FC<ShotP> = ({ t, T }) => {
  const i = lookNow(t, T), pose = holdPose(0.5);
  const v = (k: 0 | 1): View => ({ pos: EYES[k], look: [EYES[k][0], EYES[k][1] - 0.06, EYES[k][2] + 5], fov: 74 });
  const tip = tipOf(pose), p = [screenOf(tip, v(0)), screenOf(tip, v(1))];
  const g = pop(t, T.jumpW + 0.1), since = Math.min(1, Math.max(0, t - T.closeR) / 0.25);
  const y = p[0].y - 52;
  return (
    <>
      <Studio view={v(i)} at={[0, 1.4, 1.2]} area={2.8} floor={false} bg="#E4ECEA" keyDir={POVLIGHT}><Seen pose={pose} /></Studio>
      {since > 0 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: since }}>{([0, 1] as const).map((k) => <line key={k} x1={p[k].x} x2={p[k].x} y1={y - 90} y2={y + 34} stroke={SIDE[k]} strokeWidth={9} strokeDasharray="4 20" strokeLinecap="round" />)}</svg> : null}
      <Gap x0={p[0].x} x1={p[1].x} y={y - 60} on={g} w={14} />
      <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 0 16px ${SIDE[i]}, inset 0 0 90px ${SIDE[i]}80` }} />
      <Tag x={540} y={236} on={1} bg={SIDE[i]} ink="#FFFFFF" size={58} line="#FFFFFF">{NAME[i]}</Tag>
      <Peep x={540} y={985} w={236} h={236} round line={SIDE[i]} view={{ pos: [0, 1.6, 2.6], look: [0, 1.6, 0], fov: 11.5 }} at={[0, 1.4, 0]} area={1}>
        <EyePerson look={HERO} pose={{ face: { smile: 0.5 } }} eyes={{ each: i ? [0, 1] : [1, 0] }} />
      </Peep>
    </>
  );
};

// ================================================================ angle
const Ruler: React.FC<{ on: number }> = ({ on }) => on <= 0.02 ? null : (
  <group position={[0, MID[1] - 0.092, MID[2] + 0.125]} scale={[on, on, on]}>
    <RBox at={[0, 0, 0]} size={[0.285, 0.052, 0.01]} r={0.006} mat={clay("#FFE08A", { rough: 0.5, coat: 0.3 })} />
    {Array.from({ length: 21 }, (_, k) => (k - 10) / 2).map((c) => <RBox key={c} at={[c / CM, 0.026 - (c % 1 ? 0.007 : 0.012), 0.0058]} size={[0.0022, c % 1 ? 0.013 : 0.023, 0.001]} r={0.0004} mat={clay("#2E2933")} shadow={false} />)}
  </group>
);
const Apart: React.FC<ShotP> = ({ t, T }) => {
  const on = pop(t, T.angle.start + 0.35), k = smooth((t - T.six + 0.25) / 0.45);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.585, 0.15], h: 0.66, yaw: -0.16, pitch: 0.04 }, { at: T.angle.start, dur: 3.2, c: [0, 1.575, 0.15], h: 0.52, yaw: 0.06 }]);
  const y = MID[1] - 0.075, z = MID[2] + 0.135;
  const a = screenOf([-3.1 / CM, y - 0.055, z], cam), b = screenOf([3.1 / CM, y - 0.055, z], cam);
  return (
    <>
      <Studio view={cam} at={[0, 1.5, 0]} area={1}>
        <EyePerson look={HERO} pose={{ face: { smile: 0.7, brow: 0.3 } }} eyes={{ yaw: 0.1 * Math.sin(t * 1.3) * (1 - k) }} />
        <Ruler on={on} />
        {[-1, 1].map((s) => <Beam key={s} a={[s * EYE.x, EYES[0][1], MID[2] + 0.075]} b={[s * EYE.x, y, z]} k={k} r={0.0035} color={SIDE[s < 0 ? 0 : 1]} />)}
      </Studio>
      <Gap x0={a.x} x1={b.x} y={(a.y + b.y) / 2 + 20} on={k} w={13} />
      <Tag x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 + 118} on={pop(t, T.six - 0.05)} size={74} bg="#FFD43B">մոտ 6 սմ</Tag>
    </>
  );
};
// each eye looks from its own place: from above, two lines of sight past the finger; then the two pictures
const TwoViews: React.FC<ShotP> = ({ t, T }) => {
  const pose = holdPose(0.5, 1, { smile: 0.5 }), tip = tipOf(pose);
  const L = ramp(t, T.each, 0.6), low = smooth((t - T.picL + 0.45) / 0.7);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0.5], h: 1.35, yaw: 0.75, pitch: 0.6 }, { at: T.each - 0.4, dur: 2.4, c: [0, 1.5, 0.5], h: 1.3, yaw: 0.2, pitch: 0.78 }, { at: T.picL - 1.0, dur: 1.4, c: [0, 1.55, -0.1], h: 1.38, yaw: Math.PI, pitch: 1.02 }]);
  const past = (i: 0 | 1): V3 => { const e = EYES[i]; const k = 2.6; return [e[0] + (tip[0] - e[0]) * k, e[1] + (tip[1] - e[1]) * k, e[2] + (tip[2] - e[2]) * k]; };
  const mark = (i: 0 | 1, x: number, on: number) => { const p = onCard(tip, i, CARD.w, CARD.h); return on <= 0.05 ? null : <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(on) }}><line x1={x + p.x} x2={x + p.x} y1={945 + p.y - 14} y2={945 - 142} stroke={SIDE[i]} strokeWidth={9} strokeDasharray="4 18" strokeLinecap="round" /></svg>; };
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0.3]} area={1.8}><Holder pose={pose} />{([0, 1] as const).map((i) => <Beam key={i} a={eyeAt(HEAD, i ? 1 : -1, 0.055)} b={past(i)} r={0.0075} k={L} color={SIDE[i]} />)}</Studio>
      <EyeCard i={1} x={305} y={945} pose={pose} on={low > 0.3 ? pop(t, T.picL - 0.1) : 0} />
      <EyeCard i={0} x={775} y={945} pose={pose} on={pop(t, T.picR - 0.1)} />
      {mark(1, 305, ramp(t, T.picL + 0.9, 0.3))}{mark(0, 775, ramp(t, T.picR + 0.6, 0.3))}
    </>
  );
};

// ================================================================ brain
const Compare: React.FC<ShotP> = ({ t, T }) => {
  const pose = holdPose(0.5), k = smooth((t - T.two) / 1.0), hit = Math.sin(Math.PI * clamp01((t - T.two - 0.95) / 0.35));
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.0, yaw: -0.08 }, { at: T.brain.start, dur: 5.6, c: [0, 0.98, 0], h: 1.9, yaw: 0.08 }]);
  const cm = Math.round(distTo(tipOf(pose)) * CM), done = pop(t, T.how - 0.05), hx = lerp(0.62, 0.36, k);
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={1.6}>
        <BrainToy pose={{ hop: 0.03 * hit + 0.02 * Math.abs(Math.sin(t * 3)) * clamp01(done), arms: [[-hx, 0.42 - 0.02 * k, 0.1], [hx, 0.42 - 0.02 * k, 0.1]], face: { smile: done > 0.5 ? 1 : 0.4, look: [0.7 * Math.sin(t * 2.4) * (1 - k), 1.1], brow: 0.4 } }} />
      </Studio>
      <Both x={540} y={505} pose={pose} s={1.02} dx={lerp(245, 0, k)} gap={pop(t, T.diff - 0.05)} />
      <Tag x={540} y={300} on={pop(t, T.diff + 0.05)} size={50} bg="#FFD9A8">տարբերություն</Tag>
      <Tag x={820} y={985} on={done} size={60} bg="#FFD43B">մոտ {cm} սմ</Tag>
    </>
  );
};
const FRIEND: V3 = [0, 0, 2.05];
const Angle: React.FC<ShotP> = ({ t, T }) => {
  const near = smooth((t - T.nearer + 0.1) / 1.3), out = smooth((t - T.farW + 0.25) / 0.7), back = smooth((t - T.small - 0.65) / 0.55), far = out * (1 - back);
  const pose = holdPose(lerp(0.5, 0.325, near), 1, { smile: near > 0.5 ? 0.9 : 0.4, brow: near > 0.5 ? 0.6 : 0.1 }), tip = tipOf(pose);
  const face: V3 = [0, 1.6, FRIEND[2] - 0.2], to: V3 = [lerp(tip[0], face[0], far), lerp(tip[1], face[1], far), lerp(tip[2], face[2], far)];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.66, 0.4], h: 1.0, yaw: 0.45, pitch: 0.8 }, { at: T.near - 0.1, dur: 2.4, c: [0, 1.68, 0.4], h: 0.86, yaw: 0.0, pitch: 0.95 }, { at: T.farW - 0.3, dur: 0.9, c: [0, 1.5, 1.0], h: 2.45, yaw: 0.12, pitch: 0.9 }, { at: T.small + 0.62, dur: 0.7, c: [0, 1.61, 0.34], h: 0.92, yaw: 0, pitch: 0.9 }]);
  const deg = degAt(distTo(to)), s = screenOf(to, cam);
  const show = pop(t, T.big + 0.1), g = pop(t, T.grows - 0.1);
  return (
    <>
      <Studio view={cam} at={[0, 1.0, 0.7]} area={2.6} floor={false}>
        {/* the finger goes down while the eyes look past it */}
        <Holder pose={far > 0.5 ? holdPose(0.5, 1 - smooth((far - 0.5) * 2) * 0.999, { smile: 0.5 }) : pose} up={far > 0.5 ? 1 - smooth((far - 0.5) * 2) : 1} target={to} />
        <Toy at={FRIEND} yaw={Math.PI} look={{ top: "#8A78A8", hair: "#8A5A35", style: "bun", logo: false }} pose={{ face: { smile: 0.8 }, arms: [{ swing: 0, bend: 0.2 }, { to: [0.36, 1.55 + 0.05 * Math.sin(t * 9), 0.12], pole: [1, -0.6, 0] }] }} />
        <Lines to={to} k={[smooth((t - T.near) / 0.7), smooth((t - T.near) / 0.7)]} r={lerp(0.0065, 0.011, far)} />
      </Studio>
      <Sector apex={to} view={cam} r={lerp(0.17, 0.75, far)} on={ramp(t, T.big - 0.3, 0.4)} />
      <Tag x={540} y={236} on={pop(t, T.near + 0.2)} size={50}>{far > 0.5 ? "հեռու = փոքր անկյուն" : "մոտ = մեծ անկյուն"}</Tag>
      <Tag x={s.x + lerp(190, 185, far)} y={s.y - lerp(20, 95, far)} on={show} size={62} bg="#FFD9A8">{Math.round(deg)}°</Tag>
      <Both x={540} y={960} pose={pose} s={0.82} on={g} gap={ramp(t, T.grows + 0.2, 0.3)} />
    </>
  );
};

// ================================================================ stereo
// a cube 0.8 m before the eyes and its two honest drawings: every visible edge projected from that eye on a flat card (Wheatstone 1838)
const CUBE = { d: 1.35, s: 0.42 };
const cubeQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.42, 0.62, 0.0));
const drawing = (ex: number): [V3, V3][] => {
  const eye = new THREE.Vector3(ex, 0, CUBE.d), out: [V3, V3][] = [];
  const at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).multiplyScalar(CUBE.s / 2).applyQuaternion(cubeQ);
  const axis = (i: number, s: number): [number, number, number] => { const a: [number, number, number] = [0, 0, 0]; a[i] = s; return a; };
  const seen = (i: number, s: number) => new THREE.Vector3(...axis(i, s)).applyQuaternion(cubeQ).dot(eye.clone().sub(at(...axis(i, s)))) > 0;
  const flat = (p: THREE.Vector3): V3 => { const k = eye.z / (eye.z - p.z); return [eye.x + (p.x - eye.x) * k, p.y * k, 0]; };
  for (const i of [0, 1, 2]) for (const u of [-1, 1]) for (const v of [-1, 1]) {
    const j = (i + 1) % 3, k = (i + 2) % 3;
    if (!seen(j, u) && !seen(k, v)) continue;
    const e = (s: number) => { const a = axis(i, s); a[j] = u; a[k] = v; return flat(at(...a)); };
    out.push([e(-1), e(1)]);
  }
  return out;
};
const DRAWN = [drawing(-0.16), drawing(0.16)]; // the right eye's, the left eye's (x here is the viewer's own right, so the left eye is at -x)
const FlatCard: React.FC<{ i: 0 | 1; at: V3; yaw: number; s: number; ink?: number }> = ({ i, at, yaw, s, ink = 1 }) => s <= 0.02 ? null : (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    <RBox at={[0, 0, -0.014]} size={[0.84, 0.84, 0.02]} r={0.009} mat={clay(SIDE[i], { rough: 0.6 })} />
    <RBox at={[0, 0, 0]} size={[0.77, 0.77, 0.012]} r={0.005} mat={clay("#FFFFFF", { rough: 0.8 })} />
    {ink > 0.03 ? DRAWN[1 - i].map(([a, b], k) => <Beam key={k} a={[a[0], a[1], 0.008]} b={[b[0], b[1], 0.008]} r={0.0085} k={ink} color={SIDE[i]} />) : null}
  </group>
);
const Cards: React.FC<ShotP> = ({ t, T }) => {
  const spin = (a: number) => Math.PI * 2 * smooth((t - a) / 1.15);
  const k = smooth((t - T.brainW - 0.1) / 0.8), out = smooth((t - T.depth) / 0.7), gone = 1 - smooth((t - T.depth - 0.1) / 0.45);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.15, yaw: -0.12 }, { at: T.stereo.start, dur: 6, c: [0, 1.0, 0], h: 2.05, yaw: 0.1 }, { at: T.depth - 0.1, dur: 1.6, c: [0, 1.0, 0.1], h: 1.95, yaw: 0.42, pitch: 0.16 }]);
  const y = 1.5, x = lerp(0.52, 0, k), say = t < T.show;
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={1.8}>
        <BrainToy at={[0, 0, 0.1]} scale={0.92} pose={{ hop: 0.05 * out * Math.abs(Math.sin(t * 4)), roll: say ? 0.05 * Math.sin(t * 3) : 0, arms: out > 0.1 ? [[-0.5, 0.42, 0.1], [0.5, 0.42, 0.1]] : [[-lerp(0.6, 0.3, k), 0.38, 0.1], [lerp(0.6, 0.3, k), 0.38, 0.1]], face: { smile: out > 0.3 ? 1 : 0.5, open: out > 0.3 ? 0.4 : 0, look: [0.9 * Math.sin(t * 2.2) * (1 - k), 1], brow: say ? 0.9 : 0.3 } }} />
        <FlatCard i={1} at={[-x, y, 0]} yaw={spin(T.flat - 0.35)} s={pop(t, T.stereo.start + 0.25) * gone} ink={ramp(t, T.show - 0.5, 0.7)} />
        <FlatCard i={0} at={[x, y, 0.012]} yaw={spin(T.flat - 0.2)} s={pop(t, T.stereo.start + 0.45) * gone} ink={ramp(t, T.show - 0.2, 0.7)} />
        {out > 0.02 ? (
          <group position={[0, y + 0.03 * Math.sin(t * 2), 0.35 * out]} scale={[1.35, 1.35, 1.35 * Math.max(0.03, out)]}>
            <group quaternion={new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 1.1 * Math.max(0, t - T.depth - 0.5)).multiply(cubeQ)}><RBox at={[0, 0, 0]} size={[CUBE.s, CUBE.s, CUBE.s]} r={0.03} mat={gloss("#FFC94D")} /></group>
          </group>
        ) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.show) * (1 - ramp(t, T.brainW, 0.25))} size={50}>ամեն աչքին՝ իր նկարը</Tag>
      <Tag x={540} y={236} on={pop(t, T.depth + 0.2)} size={56} bg="#FFD43B">խորություն</Tag>
    </>
  );
};
const Specs: React.FC = () => (
  <group position={[0, 0.03, 0.2]}>
    {[-1, 1].map((s) => <group key={s}><RBox at={[s * 0.083, 0, 0]} size={[0.15, 0.11, 0.022]} r={0.03} mat={gloss("#FFFFFF")} /><RBox at={[s * 0.083, 0, 0.008]} size={[0.118, 0.078, 0.02]} r={0.022} mat={gloss(s < 0 ? RIGHT : LEFT, { emissive: s < 0 ? RIGHT : LEFT, glow: 0.35 })} /><Seg a={[s * 0.16, 0.01, 0]} b={[s * 0.2, 0.01, -0.17]} r={0.009} mat={gloss("#FFFFFF")} /></group>)}
    <RBox at={[0, 0.012, 0]} size={[0.05, 0.03, 0.02]} r={0.009} mat={gloss("#FFFFFF")} />
  </group>
);
const FIN: [number, number][] = [[0, 0], [-0.16, 0.15], [-0.21, 0.12], [-0.15, 0], [-0.21, -0.12], [-0.16, -0.15]];
const Fish: React.FC<{ at: V3; yaw?: number; t: number; s?: number; tilt?: number }> = ({ at, yaw = 0, t, s = 1, tilt = 0 }) => (
  <group position={at} rotation={[0, yaw + 0.12 * Math.sin(t * 6), tilt]} scale={s}>
    <Ball at={[0, 0, 0]} r={[0.32, 0.21, 0.13]} mat={gloss("#FFC22E")} />
    {[-0.06, 0.1].map((x, i) => <Ball key={x} at={[x, 0, 0]} r={[0.035, 0.212 - 0.012 * i, 0.137 - 0.005 * i]} mat={gloss("#FFFFFF")} />)}
    <group position={[-0.27, 0, 0]} rotation={[0, 0.5 * Math.sin(t * 6 + 1), 0]}><Puff name="2e-tail" pts={FIN} at={[0, 0, -0.02]} depth={0.012} bevel={0.014} mat={gloss("#F28A1C")} /></group>
    <group position={[0.0, 0.18, 0]} rotation={[0, 0, -0.5]}><Puff name="2e-fin" pts={[[0.1, 0], [-0.02, 0.13], [-0.16, 0.12], [-0.13, 0]]} at={[0, 0, -0.018]} depth={0.01} bevel={0.012} mat={gloss("#F28A1C")} /></group>
    {[-1, 1].map((q) => <group key={q}><Ball at={[0.2, 0.05, q * 0.093]} r={0.042} mat={gloss("#FFFFFF")} /><Ball at={[0.215, 0.05, q * 0.122]} r={0.022} mat={gloss("#17141C")} /></group>)}
    <Seg a={[0.29, -0.06, 0.03]} b={[0.24, -0.09, 0.075]} r={0.01} mat={gloss("#A85A12")} shadow={false} />
  </group>
);
const bubbles = (t: number, o: V3, n = 16) => Array.from({ length: n }, (_, i) => { const u = (t * 0.45 + random(`bu${i}`)) % 1; return { p: [o[0] + (random(`bx${i}`) - 0.5) * 0.9, o[1] - 0.45 + 1.2 * u, o[2] + (random(`bz${i}`) - 0.5) * 0.5] as V3, r: 0.012 + 0.024 * random(`br${i}`) * Math.sin(Math.PI * u) }; });
const Cinema: React.FC<ShotP> = ({ t, T }) => {
  const u = smooth((t - T.so + 0.1) / 1.5);
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.02, -0.6], h: 3.0, yaw: 0.45, pitch: 0.12 }, { at: T.so - 0.2, dur: 1.2, c: [-0.05, 1.05, -0.6], h: 2.85, yaw: 0.3, pitch: 0.1 }, { at: T.so + 0.95, dur: 1.35, c: [0.55, 1.08, -0.6], h: 2.3, yaw: -1.12, pitch: 0.06 }]), seen = cam.pos[0] > -1.8;
  const seat = (z: number, i: number) => (
    <group key={i} position={[1.05, 0, z]} rotation={[0, -Math.PI / 2, 0]}>
      <RBox at={[0, 0.36, 0]} size={[0.56, 0.16, 0.5]} r={0.07} mat={clay("#A33B4B")} /><RBox at={[0, 0.72, -0.27]} size={[0.56, 0.78, 0.14]} r={0.07} mat={clay("#A33B4B")} /><RBox at={[0, 0.14, 0]} size={[0.46, 0.3, 0.42]} r={0.03} mat={clay("#3B3642")} />
      <Toy look={[HERO, { top: "#F2C230", hair: "#8A5A35", style: "bob", logo: false } as ToyLook, { top: "#7FA36B", hair: "#2C2430", style: "short", logo: false } as ToyLook][i]} onHead={<Specs />}
        pose={{ hip: -0.335, lean: -0.06 - 0.06 * u, feet: [{ p: [-0.1, 0, 0.42] }, { p: [0.1, 0, 0.42] }], arms: i === 0 ? [{ to: [-0.1, 0.78, 0.33], pole: [-1, -0.5, 0] }, { to: [0.16, lerp(0.75, 1.15, u), 0.4], pole: [1, -0.6, 0] }] : [{ to: [-0.13, 0.6, 0.3], pole: [-1, -0.4, 0] }, { to: [0.13, 0.6, 0.3], pole: [1, -0.4, 0] }], face: { smile: 1, open: 0.55 * u, eyes: 0 } }} />
      {i === 0 ? <group position={[-0.08, 0.72, 0.4]}><Lathe at={[0, 0, 0]} name="2e-pop" pts={[[0, 0], [0.06, 0], [0.085, 0.17], [0, 0.17]]} mat={clay("#FFFFFF")} /><Swarm pts={Array.from({ length: 14 }, (_, k) => ({ p: [0.06 * Math.cos(k * 2.4) * (k / 14), 0.18 + 0.018 * (k % 3), 0.06 * Math.sin(k * 2.4) * (k / 14)] as V3, r: 0.02 }))} mat={clay("#FFF0C2")} /></group> : null}
    </group>
  );
  const fish: V3 = [lerp(-1.75, -0.12, u), lerp(1.38, 1.74, u) + 0.06 * Math.sin(t * 2.5), lerp(-0.8, 0.28, u)];
  return (
    <Studio view={cam} at={[0, 0.8, -0.6]} area={3} floor={false} bg="#3A3558" light={2.2} ambient={0.75}>
      <RBox at={[0, -0.05, 4.85]} size={[9, 0.1, 18.3]} mat={clay("#544D78")} />
      {seen ? <><RBox at={[-1.95, 1.45, -0.7]} size={[0.08, 2.2, 3.3]} r={0.03} mat={clay("#22203A")} />
      <RBox at={[-1.9, 1.45, -0.7]} size={[0.04, 2.0, 3.1]} r={0.015} mat={clay("#6CC6E8", { emissive: "#4FB4E0", glow: 0.75 })} /></> : null}
      {(seen ? [0, 1, 2, 3] : []).map((k) => <Ball key={k} at={[-1.87, 0.55, -1.9 + k * 0.8]} r={[0.03, 0.22 + 0.1 * (k % 2), 0.18]} mat={clay("#3E9FC4", { emissive: "#2F86B0", glow: 0.5 })} shadow={false} />)}
      <Swarm pts={bubbles(t, [lerp(-1.3, -0.5, u), 1.35, -0.6])} mat={gloss("#CDEFFB", { opacity: 0.75 })} shadow={false} />
      <Fish at={fish} t={t} s={1.3} yaw={-0.25} />
      {[0.25, -0.6, -1.45].map(seat)}
    </Studio>
  );
};
const Headset: React.FC<ShotP> = ({ t, T }) => {
  const u = smooth((t - T.vr + 0.1) / 0.9);
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.28, 0.35], h: 1.75, yaw: 1.05, pitch: 0.1 }, { at: T.vr - 0.3, dur: 2.6, c: [0.05, 1.32, 0.38], h: 1.55, yaw: 0.72, pitch: 0.12 }]);
  const f: V3 = [0.0, 1.36 + 0.03 * Math.sin(t * 3), 0.92];
  const pose: ToyPose = { arms: [{ to: [-0.19, lerp(1.0, 1.34, u), 0.42], pole: [-1, -0.7, 0] }, { to: [0.19, lerp(1.0, 1.34, u), 0.42], pole: [1, -0.7, 0] }], head: { pitch: 0.02, roll: 0.05 * Math.sin(t * 2) }, face: { eyes: 0, smile: 1, open: 0.5 * u } };
  return (
    <Studio view={cam} at={[0, 1.1, 0]} area={1.9}>
      <Toy look={HERO} pose={pose} onHead={<group><RBox at={[0, 0.03, 0.205]} size={[0.36, 0.18, 0.15]} r={0.06} mat={gloss("#FFFFFF")} /><RBox at={[0, 0.03, 0.272]} size={[0.3, 0.12, 0.03]} r={0.014} mat={gloss("#2B2530")} />{[-1, 1].map((s) => <Ball key={s} at={[s * 0.07, 0.03, 0.285]} r={[0.022, 0.022, 0.01]} mat={clay(s < 0 ? RIGHT : LEFT, { emissive: s < 0 ? RIGHT : LEFT, glow: 1 })} shadow={false} />)}<mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} material={clay("#3B3642")}><torusGeometry args={[0.218, 0.02, 12, 48]} /></mesh></group>} />
      {wrists(pose, [0, 0, 0], 0).map((w, i) => <group key={i}><Hand at={w.c} q={aimHand([i ? -0.35 : 0.35, 0.35, 1], [i ? 0.9 : -0.9, 0.25, 0.1])} th={i ? -1 : 1} pose="open" /><Cuff at={w.e} dir={w.d} color={INKY.teal} /></group>)}
      <Fish at={f} t={t} s={0.62 * pop(t, T.vr - 0.1)} yaw={0.3 + 0.4 * Math.sin(t * 1.4)} />
      <Swarm pts={bubbles(t, [0, 1.45, 0.95], 12)} mat={gloss("#CDEFFB", { opacity: 0.75 })} shadow={false} />
    </Studio>
  );
};

// ================================================================ far: Ararat
const PEAK: V3 = [-4, 15.2, 98];
const HILL: V3 = [0.35, 1.25, 1.3];
const YELLOW: [V3, V3] = [[2.75, -1, 8.6], [2.6, -1, 36]]; // two trees of the same size
const View0: React.FC = () => (
  <><Land s={0} peak="ararat" poles={false} front={60} half={12} />
    {YELLOW.map((q, i) => <group key={i} position={q} scale={1.3}><mesh geometry={trunk()} material={clay("#8A5F3F", { rough: 0.9 })} castShadow /><mesh geometry={crown()} material={clay("#F0B92E", { rough: 0.85 })} castShadow receiveShadow /></group>)}
    <group position={[-2.6, -1, 11]}><RBox at={[0, 0.75, 0]} size={[2.2, 1.5, 1.6]} r={0.05} mat={clay("#E6AE9E")} /><mesh position={[0, 1.95, 0]} rotation={[0, Math.PI / 4, 0]} material={clay("#B4604E")} castShadow><coneGeometry args={[1.75, 0.95, 4]} /></mesh>{[-0.55, 0.55].map((x) => <RBox key={x} at={[x, 0.85, -0.81]} size={[0.42, 0.5, 0.04]} r={0.015} mat={clay("#7FB4D6")} />)}</group></>
);
const Far: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.3, 2.75, 1.4], h: 2.7, yaw: Math.PI + 0.14, pitch: 0.05, fov: 40 }, { at: T.far.start, dur: 5.5, c: [0.1, 3.0, 1.4], h: 3.2, yaw: Math.PI - 0.03 }, { at: T.other, dur: 1.6, c: [0.3, 2.9, 1.4], h: 3.9, yaw: Math.PI - 0.06, pitch: 0.09 }]);
  const m = headOf(HILL, 0, {}), k = smooth((t - T.ararat) / 1.4) * (1 - ramp(t, T.other, 0.4)), haze = smooth((t - T.haze + 0.4) / 0.6);
  const cards = ramp(t, T.pics - 0.1, 0.35) * (1 - ramp(t, T.other - 0.1, 0.3));
  const eye = (i: 0 | 1): View => { const e = eyeAt(m, i ? 1 : -1, 0); return { pos: e, look: [e[0] - 0.045, e[1] + 0.05, e[2] + 1], fov: 24 }; };
  const nearT: V3 = [YELLOW[0][0], 2.25, YELLOW[0][2]], farT: V3 = [YELLOW[1][0], 1.6, YELLOW[1][2]];
  return (
    <>
      <Studio view={cam} at={[0, 0, 5]} area={11} floor={false} bg="#D6ECF5" keyDir={[-5, 7, -5]} fog={[60 * Math.pow(0.06, haze), 700 * Math.pow(0.17, haze)]} fogColor="#E9F1EE">
        <View0 />
        <Ball at={[HILL[0], HILL[1] - 3.0, HILL[2] - 0.2]} r={[3.4, 3.0, 2.1]} mat={clay("#A3C264", { rough: 0.95 })} />
        <EyePerson at={HILL} look={HERO} pose={{ arms: [{ swing: 0, bend: 0.2 }, { swing: 0, bend: 0.2 }] }} />
        {([0, 1] as const).map((i) => { const a = eyeAt(m, i ? 1 : -1, 0.05); return <Beam key={i} a={a} b={[a[0] + (PEAK[0] - HILL[0]), PEAK[1], PEAK[2]]} k={k} r={0.013} color={SIDE[i]} />; })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.ararat + 1.0) * (1 - ramp(t, T.pics - 0.3, 0.25))} size={60} bg="#FFD9A8">անկյունը՝ մոտ 0°</Tag>
      <Tag x={540} y={236} on={pop(t, T.same - 0.1) * (1 - ramp(t, T.other, 0.3))} size={50}>հեռու = գրեթե նույն նկար</Tag>
      {([1, 0] as const).map((i) => <Peep key={i} x={i ? 305 : 775} y={940} w={CARD.w} h={CARD.h} view={eye(i)} on={cards * (i ? pop(t, T.pics - 0.1) : pop(t, T.pics + 0.15))} line={SIDE[i]} bg="#D6ECF5" at={[0, 0, 8]} area={12} keyDir={[-5, 7, -5]} over={<CardName i={i} />}><View0 /></Peep>)}
      <Tag x={540} y={940} on={cards * pop(t, T.same)} size={76} bg="#FFD43B">≈</Tag>
      <Call p={nearT} view={cam} x={300} y={400} on={pop(t, T.size - 0.1) * (1 - ramp(t, T.over - 0.1, 0.25))} bg="#FFFFFF" size={54}>չափ</Call>
      {(() => { const on = pop(t, T.size + 0.15) * (1 - ramp(t, T.over - 0.1, 0.25)); if (on < 0.05) return null; const q = screenOf(farT, cam); return <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(on) }}><line x1={300} y1={435} x2={q.x} y2={q.y} stroke="#2E2933" strokeWidth={6} strokeLinecap="round" /><circle cx={q.x} cy={q.y} r={11} fill="#2E2933" /></svg>; })()}
      <Call p={[-2.7, 0.9, 10]} view={cam} x={780} y={420} on={pop(t, T.over - 0.1) * (1 - ramp(t, T.haze - 0.15, 0.2))} bg="#FFFFFF" size={54}>ծածկում</Call>
      <Tag x={540} y={300} on={pop(t, T.haze)} size={58}>մշուշ</Tag>
    </>
  );
};

// ================================================================ one eye
const MUG: [number, number][] = [[0, 0], [0.05, 0], [0.055, 0.01], [0.055, 0.11], [0.048, 0.112], [0.046, 0.02], [0, 0.02]];
const Mug: React.FC<{ at: V3; c: string; s?: number }> = ({ at, c, s = 1 }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="2e-mug" pts={MUG} mat={gloss(c)} /><mesh position={[0.062, 0.058, 0]} material={gloss(c)}><torusGeometry args={[0.03, 0.009, 10, 24]} /></mesh></group>;
const TABLE_Y = 0.74;
const SITZ = -0.58;
const Corner: React.FC = () => (
  <>
    <Shelf at={[0, 0, -1.75]} yaw={Math.PI} scale={[0.59, 0.67, 0.8]} />
    <Chair at={[0, 0, SITZ]} color="#8A78A8" />
    <Table at={[0, 0, 0.02]} w={1.7} d={0.8} />
    <Mug at={[-0.52, TABLE_Y, 0.2]} c="#7FA36B" s={1.35} />
    <Mug at={[-0.7, TABLE_Y, -0.24]} c="#F2C230" s={1.35} />
    <group position={[1.15, 0, -1.1]}><Lathe at={[0, 0, 0]} name="2e-pot" pts={[[0, 0], [0.13, 0], [0.18, 0.3], [0.16, 0.3], [0, 0.27]]} mat={clay("#C9765A")} />{Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.12 + 0.03 * (i % 3); return <Seg key={i} a={[0, 0.27, 0]} b={[Math.cos(a) * r * 1.9, 0.75 + 0.08 * (i % 4), Math.sin(a) * r * 1.9]} r={0.012} r2={0.05} mat={clay(i % 2 ? "#5FA04A" : "#7DB862")} />; })}</group>
  </>
);
const SITPOSE = (l: V3, r: V3, face: ToyPose["face"], lean = 0.08): ToyPose => ({ hip: -0.335, lean, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: l, pole: [-1, -0.3, -0.4] }, { to: r, pole: [1, -0.3, -0.4] }], head: { pitch: 0.12 }, face });
const Room: React.FC<ShotP> = ({ t, T }) => {
  const f = smooth((t - T.flatQ + 0.15) / 0.4), b0 = clamp01((t - T.no) / 0.7);
  const back = b0 <= 0 ? 0 : 1 - Math.exp(-6 * b0) * Math.cos(9 * b0); // springs back
  const z = Math.max(0.012, lerp(lerp(1, 0.012, f), 1, clamp01(back * 1.0) + (back > 1 ? (back - 1) * 0.6 : 0)));
  const shut = ramp(t, T.one.start + 0.35, 0.2), q = f * (1 - clamp01(b0 * 5));
  const pose = SITPOSE([-0.2, 0.83, 0.32], [0.2, 0.83, 0.32], { smile: q > 0.5 ? -0.5 : 0.7, brow: q > 0.5 ? 0.7 : 0.2 });
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, -0.2], h: 2.35, yaw: 0.5, pitch: 0.16 }, { at: T.one.start, dur: 3.2, c: [0, 0.98, -0.2], h: 2.25, yaw: 0.78 }, { at: T.no, dur: 7, c: [0, 1.0, -0.2], h: 2.15, yaw: 0.05, pitch: 0.2 }]);
  const sign = (a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.25));
  return (
    <>
      <Studio view={cam} at={[0, 0.8, -0.3]} area={2.6} bg="#FBEFDF">
        <group scale={[1, 1, z]} position={[0, 0, 0]}>
          <Corner />
          <EyePerson at={[0, 0, SITZ]} look={HERO} pose={pose} eyes={{ each: [1, 1 - shut], pitch: -0.05, yaw: 0.25 * Math.sin(t * 1.5) }} />
        </group>
        {q > 0.05 ? <group position={[0, 1.05, 0.01]} scale={q}>{[[0, 1.12, 2.7, 0.09], [0, -1.12, 2.7, 0.09], [-1.32, 0, 0.09, 2.3], [1.32, 0, 0.09, 2.3]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0]} size={[w, h, 0.06]} r={0.02} mat={metal("#D2A64C")} />)}</group> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.flatQ) * (1 - ramp(t, T.no, 0.15))} size={66}>հա՞րթ է</Tag>
      <Tag x={540} y={236} on={pop(t, T.no) * (1 - ramp(t, T.signs - 0.2, 0.25))} size={66} bg="#FFD43B">ոչ</Tag>
      <Call p={[-0.7, 0.86, -0.24]} view={cam} x={230} y={560} on={sign(T.signs, T.second - 0.5)} bg="#FFFFFF" size={48}>չափ</Call>
      <Call p={[0.12, 0.72, 0.42]} view={cam} x={760} y={1040} on={sign(T.signs + 0.35, T.second - 0.5)} bg="#FFFFFF" size={48}>ծածկում</Call>
    </>
  );
};
const BLOCKS = ["#F2C230", "#8A78A8", "#7FA36B", "#C9765A"];
const Precise: React.FC<ShotP> = ({ t, T }) => {
  const open = ramp(t, T.second, 0.25), k = smooth((t - T.closeBy + 0.2) / (T.hands - T.closeBy + 0.1)), s = 0.092, top: V3 = [0.02, TABLE_Y + 3.5 * s, 0.02];
  const held: V3 = [lerp(-0.24, top[0], smooth(k * 1.6)), lerp(TABLE_Y + 0.42, top[1], k), lerp(0.12, top[2], k)];
  const away = smooth((t - T.hands - 0.5) / 0.5);
  const hp: V3 = [held[0] - 0.115 - 0.12 * away, held[1] + 0.085 + 0.05 * away, held[2] - SITZ - 0.05];
  const pose = SITPOSE([hp[0] - 0.02, hp[1] + 0.02, hp[2] - 0.03], [0.26, 0.82, 0.42], { smile: away > 0.3 ? 1 : 0.35, brow: 0.2 }, 0.16);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.16, -0.2], h: 1.5, yaw: 0.35, pitch: 0.2 }, { at: T.second, dur: 5, c: [0.0, 1.08, -0.1], h: 1.22, yaw: -0.3, pitch: 0.26 }]);
  const m = headOf([0, 0, SITZ], 0, pose), w = wrists(pose, [0, 0, SITZ], 0), l = smooth((t - T.second - 0.3) / 0.6);
  const e = aimEyes(m, held);
  return (
    <Studio view={cam} at={[0, 0.9, -0.1]} area={1.7} bg="#FBEFDF">
      <Corner />
      <mesh position={[0, TABLE_Y + 0.004, 0.05]} rotation={[-Math.PI / 2, 0, 0]} material={fade("#FFD43B", 0.55 * ramp(t, T.closeBy, 0.5), { rough: 1 })} scale={ramp(t, T.closeBy, 0.6)}><circleGeometry args={[0.36, 56]} /></mesh>
      <EyePerson at={[0, 0, SITZ]} look={HERO} pose={pose} eyes={{ ...e, cross: 0.13, each: [1, open] }} />
      {[0, 1, 2].map((i) => <RBox key={i} at={[0.02 + 0.006 * (i % 2), TABLE_Y + s * (i + 0.5), 0.02]} size={[s, s, s]} r={0.012} rot={[0, 0.12 * (i - 1), 0]} mat={clay(BLOCKS[i])} />)}
      <RBox at={held} size={[s, s, s]} r={0.012} mat={clay(BLOCKS[3])} />
      {w.map((q, i) => <group key={i}><Hand at={q.c} q={i ? aimHand([-0.3, -0.15, 1], [0.1, 1, 0.2]) : aimHand([0.75, -0.55, 0.35], [-0.35, 0.8, 0.1])} th={i ? -1 : 1} pose={i ? "flat" : "open"} /><Cuff at={q.e} dir={q.d} color={INKY.teal} /></group>)}
      {([0, 1] as const).map((i) => <Beam key={i} a={eyeAt(m, i ? 1 : -1, 0.055)} b={held} k={i ? l : 1} r={0.0065} color={SIDE[i]} />)}
    </Studio>
  );
};

// ================================================================ pens
const PEN: [number, number][] = [[0, 0], [0.0035, 0.006], [0.0125, 0.042], [0.014, 0.05], [0.0145, 0.2], [0.0125, 0.225], [0, 0.23]];
const Pen: React.FC<{ tip: V3; dir: 1 | -1; c: string }> = ({ tip, dir, c }) => (
  <group position={tip} rotation={[0, 0, dir > 0 ? Math.PI / 2 : -Math.PI / 2]} scale={[1.45, 1.06, 1.45]}>
    <Lathe at={[0, 0, 0]} name="2e-pen" pts={PEN} mat={gloss(c)} />
    <Lathe at={[0, -0.0004, 0]} name="2e-nib" pts={[[0, 0], [0.0042, 0.006], [0.0128, 0.041], [0, 0.042]]} mat={gloss("#2B2530")} />
    <mesh position={[0, 0.058, 0]} material={metal("#E8D9A8")} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.0142, 0.0028, 8, 24]} /></mesh>
    <RBox at={[0, 0.185, 0.019]} size={[0.008, 0.07, 0.004]} r={0.0018} mat={metal("#E8D9A8")} />
  </group>
);
const Pens: React.FC<ShotP> = ({ t, T }) => {
  const shut = ramp(t, T.shut, 0.2) * (1 - ramp(t, T.now + 0.35, 0.2));
  // two misses with one eye, then one touch with two; g is each tip's distance from the middle, m how far they miss in depth
  const dart = (a: number, d = 0.42) => { const x = (t - a) / d; return x < 0 || x > 2.4 ? 0 : x < 1 ? smooth(x) : x < 1.5 ? 1 : 1 - smooth((x - 1.5) / 0.9); };
  const m1 = T.touch - 0.1, m2 = T.touch + 1.25, hit = T.both + 0.1, h = smooth((t - hit) / 0.4);
  const d = t < hit ? Math.max(dart(m1), dart(m2)) : h, miss = t < hit ? 0.046 : 0;
  const g = t < hit ? lerp(0.13, -0.02, d) : lerp(0.13, 0, h), y = 1.38, z = 0.4;
  const near = t > (m1 + m2) / 2 ? -1 : 1; // the second try misses the other way
  const tips: [V3, V3] = [[-g, y + 0.006, z + miss * near], [g, y - 0.006 * (t < hit ? 1 : -1), z - miss * near]];
  const met = pop(t, hit + 0.38), says = pop(t, m1 + 0.4) * (1 - ramp(t, m1 + 1.15, 0.2)) + pop(t, m2 + 0.4) * (1 - ramp(t, T.now - 0.1, 0.2));
  const pose: ToyPose = { arms: [{ to: [tips[0][0] - 0.245, y - 0.02, tips[0][2] - 0.02], pole: [-1, -0.9, -0.2] }, { to: [tips[1][0] + 0.245, y - 0.02, tips[1][2] - 0.02], pole: [1, -0.9, -0.2] }], head: { pitch: 0.12 },
    face: { smile: met > 0.5 ? 1 : says > 0.5 ? -0.6 : 0.3, brow: says > 0.5 ? 0.8 : 0.2 } };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.42, 0.2], h: 1.15, yaw: 0.25, pitch: 0.14 }, { at: T.pens.start + 0.4, dur: 1.9, c: [0, 1.45, 0.26], h: 0.84, yaw: 0.72, pitch: 0.42 }, { at: T.now, dur: 1.5, c: [0, 1.46, 0.26], h: 0.82, yaw: 0.3, pitch: 0.3 }]);
  const mt = headOf([0, 0, 0], 0, pose), w = wrists(pose, [0, 0, 0], 0), c: V3 = [0, y, z];
  const e = aimEyes(mt, c), sp = screenOf(c, cam), side = screenOf([0.0, y + 0.05, z], cam);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0.1]} area={1.4}>
        <EyePerson look={HERO} pose={pose} eyes={{ ...e, cross: 0.24, each: [1, 1 - shut] }} />
        {w.map((q, i) => <group key={i}><Hand at={q.c} q={aimHand([i ? -1 : 1, 0.05, 0.12], [0, 1, 0.25])} th={i ? -1 : 1} pose="point" /><Cuff at={q.e} dir={q.d} color={INKY.teal} /></group>)}
        <Pen tip={tips[0]} dir={1} c="#F2C230" /><Pen tip={tips[1]} dir={-1} c="#8A78A8" />
      </Studio>
      {met > 0.02 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(met) * (1 - ramp(t, hit + 1.5, 0.4) * 0.4) }}>{Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.2, r = 42 + 26 * Math.min(1, met); return <line key={i} x1={sp.x + Math.cos(a) * r} y1={sp.y + Math.sin(a) * r} x2={sp.x + Math.cos(a) * (r + 34)} y2={sp.y + Math.sin(a) * (r + 34)} stroke={GAZE} strokeWidth={10} strokeLinecap="round" />; })}</svg> : null}
      <Tag x={side.x} y={side.y + 190} on={clamp01(says)} size={50} bg="#FBE3E3" line="#D7263D">օրինակ՝ վրիպում</Tag>
      <Tag x={sp.x} y={sp.y + 180} on={met} size={62} bg="#FFD43B">դիպավ</Tag>
      <Tag x={540} y={236} on={pop(t, T.harder) * (1 - ramp(t, T.now, 0.25))} size={52}>մի աչքով՝ ավելի դժվար է</Tag>
    </>
  );
};

// ================================================================ takeaway: a picture that gets its third dimension
const Little: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <RBox at={[0, -0.43, 0]} size={[1.16, 0.12, 0.9]} r={0.03} mat={clay("#9CC46A")} />
    <mesh position={[0.16, -0.04, -0.3]} material={clay("#8FA6C0")} castShadow receiveShadow><coneGeometry args={[0.42, 0.72, 40]} /></mesh>
    <mesh position={[0.16, 0.212, -0.3]} material={clay("#FFFFFF")}><coneGeometry args={[0.137, 0.226, 40]} /></mesh>
    <mesh position={[-0.32, -0.17, -0.27]} material={clay("#A3B4C8")} castShadow receiveShadow><coneGeometry args={[0.25, 0.44, 40]} /></mesh>
    <mesh position={[-0.32, -0.01, -0.27]} material={clay("#FFFFFF")}><coneGeometry args={[0.077, 0.128, 40]} /></mesh>
    <group position={[-0.3, -0.37, 0.12]}><RBox at={[0, 0.09, 0]} size={[0.24, 0.18, 0.2]} r={0.01} mat={clay("#E6AE9E")} /><mesh position={[0, 0.235, 0]} rotation={[0, Math.PI / 4, 0]} material={clay("#B4604E")} castShadow><coneGeometry args={[0.2, 0.13, 4]} /></mesh></group>
    {[[0.42, 0.22, 1], [0.3, 0.3, 0.8], [-0.02, 0.0, 0.7]].map(([x, z, s], i) => <group key={i} position={[x, -0.37, z]} scale={s}><Seg a={[0, 0, 0]} b={[0, 0.12, 0]} r={0.018} mat={clay("#8A5F3F")} /><Ball at={[0, 0.2, 0]} r={[0.085, 0.11, 0.085]} mat={clay(["#5FA04A", "#83B84E", "#4F9048"][i])} /></group>)}
    <Ball at={[-0.38, 0.3, -0.36]} r={0.07} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.5 })} shadow={false} />
    {[0, 1].map((i) => <group key={i} position={[0.3 - 0.5 * i + 0.04 * Math.sin(t + i), 0.34 - 0.03 * i, -0.05 - 0.2 * i]}><Ball at={[0, 0, 0]} r={[0.09, 0.04, 0.045]} mat={clay("#FFFFFF")} shadow={false} /><Ball at={[0.06, -0.008, 0]} r={[0.055, 0.03, 0.035]} mat={clay("#FFFFFF")} shadow={false} /></group>)}
  </group>
);
const FrameP: React.FC<{ c: string }> = ({ c }) => <><RBox at={[0, 0, -0.03]} size={[1.24, 1.08, 0.03]} r={0.012} mat={clay("#CFE8F3")} />{[[0, 0.53, 1.28, 0.05], [0, -0.53, 1.28, 0.05], [-0.62, 0, 0.05, 1.1], [0.62, 0, 0.05, 1.1]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, -0.01]} size={[w, h, 0.06]} r={0.016} mat={clay(c)} />)}</>;
const Depth: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.brain2) / 0.9), out = smooth((t - T.third) / 1.5), y = 1.42, x = lerp(0.62, 0, k), s = lerp(0.88, 1.35, k), z = Math.max(0.014, out);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.6, yaw: -0.1 }, { at: T.take.start, dur: 2.6, c: [0, 1.02, 0], h: 2.5, yaw: 0.06 }, { at: T.third - 0.2, dur: 2.2, c: [0, 1.05, 0.1], h: 2.35, yaw: 0.62, pitch: 0.24 }]);
  const pic = (sx: 1 | -1, i: 0 | 1) => (
    <group position={[sx * x, y + 0.02 * k, sx * 0.01]} scale={s}><FrameP c={SIDE[i]} /><group scale={[1, 1, z]} position={[0, 0, 0.45 * z]}><Little t={t} /></group></group>
  );
  return (
    <Studio view={cam} at={[0, 0.9, 0]} area={2.2}>
      <BrainToy at={[lerp(0, -0.05, k), 0, lerp(0.35, 0.62, k)]} scale={lerp(0.8, 0.62, k)} yaw={0.4 * out} pose={{ hop: 0.05 * out * Math.abs(Math.sin(t * 4)), arms: [[-lerp(0.55, 0.42, k), 0.4, 0.1], [lerp(0.55, 0.42, k), 0.4, 0.1]], face: { smile: 1, open: out > 0.4 ? 0.35 : 0, look: [0, 1], brow: 0.4 } }} />
      {pic(-1, 1)}{k < 0.98 ? pic(1, 0) : null}
    </Studio>
  );
};

const HOOK = "Երկու աչք՝|երկու տարբեր նկար", CLOSE = "Երկու նկարից՝|խորություն";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Meet], [T.hold - 0.4, Lift], [T.closeL + 0.75, Pov], [T.angle.start - 0.08, Apart], [T.each - 0.35, TwoViews], [T.brain.start - 0.05, Compare], [T.near - 0.15, Angle], [T.stereo.start - 0.05, Cards], [T.so - 0.12, Cinema], [T.vr - 0.12, Headset],
    [T.far.start - 0.05, Far], [T.one.start - 0.05, Room], [T.second - 0.2, Precise], [T.pens.start - 0.05, Pens], [T.take.start - 0.05, Depth], [end + 0.25, Meet]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.hold ? <Title text={HOOK} on={1 - ramp(t, T.hold - 0.7, 0.35)} size={72} /> : null}
      {t > T.third ? <Title text={CLOSE} on={ramp(t, T.third + 0.4, 0.4) * (1 - ramp(t, end, 0.25))} size={76} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={72} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.closeR, name: "pop" }, { t: T.jump, name: "pop" }, { t: T.six, name: "tick" }, { t: T.picL, name: "pluck1" }, { t: T.picR, name: "pluck2" }, { t: T.two + 0.9, name: "click" }, { t: T.how, name: "ding" }, { t: T.nearer + 0.2, name: "swish" },
    { t: T.depth + 0.1, name: "chime" }, { t: T.haze - 0.2, name: "whoosh" }, { t: T.flatQ - 0.05, name: "thud" }, { t: T.no, name: "pop" }, { t: T.hands + 0.2, name: "click" }, { t: T.both + 0.5, name: "ding" }, { t: T.third + 0.5, name: "chime" },
  ];
};
export const TWO_EYES: StudioDef = { id: "TwoEyes3D", short: "depth_two_eyes", page: ["#F4EFFB", "#CDBFEA"], raw: RAW, Scene, cues, ownTitle: ["hook", "angle", "brain", "stereo", "far", "one_eye", "pens", "takeaway"] };
