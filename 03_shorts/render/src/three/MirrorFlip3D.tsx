// mirror_flip: a mirror reverses front and back, not left and right (03_shorts/mirror_flip: script, FACTS.md). 3D studio (DECISIONS #77).
// The reflection is the real one: the same room and the same boy with only the depth turned over (scale z -1) behind a hole in the wall; the glass stands in the plane z = 0.
// Colours: red = his right hand (a wristband), so it can be followed; yellow = what the mirror turns over; violet = the man who walked round, who is only in our head.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/mirror_flip.json";
import type { V3 } from "./kit3";
import { Arrow3, Ball, INKY, RBox, Seg, Studio, Tag, Toy, clay, fade, shotAt } from "./studio";
import type { ToyLook, ToyPose, View } from "./studio";
import { keep, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { canvasMat } from "./parts/paint";
import { handGeo, wrists } from "./parts/toyhand";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  but: S.at("hook", "Բա"), head: S.at("hook", "գլուխդ"), feet: S.at("hook", "ոտքերդ"),
  tes: S.beat("test"), raise: S.at("test", "Աջ", 0), too: S.at("test", "Հայելու"), right: S.at("test", "Աջը"), up: S.at("test", "գլուխը"),
  dep: S.beat("depth"), point: S.at("depth", "մեկնիր"), back: S.at("depth", "Արտացոլանքը"), so: S.at("depth", "Ահա"),
  glo: S.beat("glove"), turn: S.at("glove", "շուռ"), left: S.at("glove", "ձախ"),
  why: S.beat("why"), man: S.at("why", "մարդ"), walk: S.at("why", "շրջվել", 0), swap: S.at("why", "Շրջվողի"), nobody: S.at("why", "Բայց"),
  let: S.beat("letters"), you: S.at("letters", "շրջում"), film: S.at("letters", "Թափանցիկ"), reads: S.at("letters", "կարդացվում"),
  clo: S.beat("closing"), does: S.at("closing", "Նա"),
  hookEnd: S.beat("test").start, last: S.beat("closing").start, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, RED = "#D7263D", VIO = "#8A5CF0", D = 0.85;

// the boy in front of the glass, looking into it; his right hand (red band) is on the right of the picture when we stand behind him
const Boy: React.FC<{ pose: ToyPose; look?: ToyLook; at?: V3; yaw?: number; band?: string }> = ({ pose, look = HERO, at = [0, 0, D], yaw = Math.PI, band = RED }) => {
  const w = wrists(pose, [0, 0, 0], 0)[0], q = keep("mfup", () => new THREE.Vector3(0, 1, 0)), e = new THREE.Quaternion().setFromUnitVectors(q, w.d instanceof THREE.Vector3 ? w.d.clone().normalize() : new THREE.Vector3(...(w.d as V3)).normalize());
  return <Toy at={at} yaw={yaw} look={look} pose={pose}><group position={w.e instanceof THREE.Vector3 ? w.e : new THREE.Vector3(...(w.e as V3))} quaternion={e}><mesh material={clay(band, { rough: 0.5, emissive: band, glow: 0.15 })} castShadow><cylinderGeometry args={[0.058, 0.058, 0.055, 24]} /></mesh></group></Toy>;
};
const W = 1.5, H0 = 0.12, H1 = 2.25, WALL = "#E7D6EA";
const Glass: React.FC<{ solo?: boolean; children: React.ReactNode; tint?: number }> = ({ solo, children, tint = 0.1 }) => (
  <>
    {children}<group scale={[1, 1, -1]}>{children}</group>
    <mesh position={[0, (H0 + H1) / 2, 0.004]} material={fade("#DDF3FF", tint, { rough: 0.02, coat: 1, env: 1.6 })}><planeGeometry args={[W, H1 - H0]} /></mesh>
    {([[0, H1 + 0.03, W + 0.16, 0.08], [0, H0 - 0.03, W + 0.16, 0.08]] as number[][]).map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.02]} size={[w, h, 0.07]} r={0.02} mat={clay("#D2A64C", { rough: 0.35, metal: 0.4 })} />)}{[-1, 1].map((q) => <RBox key={q} at={[q * (W / 2 + 0.04), (H0 + H1) / 2, 0.02]} size={[0.08, H1 - H0 + 0.1, 0.07]} r={0.02} mat={clay("#D2A64C", { rough: 0.35, metal: 0.4 })} />)}
    {solo ? null : <>{[-1, 1].map((q) => <RBox key={q} at={[q * (W / 2 + 2.04), 2, -0.03]} size={[4, 6, 0.05]} r={0.004} mat={clay(WALL, { rough: 0.95 })} />)}<RBox at={[0, H1 + 1.55, -0.03]} size={[W + 0.2, 3, 0.05]} r={0.004} mat={clay(WALL, { rough: 0.95 })} /><RBox at={[0, H0 - 0.5, -0.03]} size={[W + 0.2, 0.98, 0.05]} r={0.004} mat={clay(WALL, { rough: 0.95 })} /></>}
  </>
);
const Set: React.FC<{ V: View; children: React.ReactNode; bg?: string }> = ({ V, children, bg = "#EFE3F1" }) => <Studio view={V} at={[0, 1, 0.3]} area={3.2} floor={false} bg={bg} keyDir={[-2.6, 5, 5.6]} light={2.2} ambient={0.95}><RBox at={[0, -0.05, 0]} size={[10, 0.1, 12]} r={0.01} mat={clay("#D8B48E", { rough: 0.8 })} />{children}</Studio>;
const lamp = <><RBox at={[-0.62, 0.42, 1.75]} size={[0.5, 0.84, 0.4]} r={0.03} mat={clay("#B9824E", { rough: 0.7 })} /><Ball at={[-0.62, 1.05, 1.75]} r={[0.16, 0.2, 0.16]} mat={clay("#FFE6A8", { emissive: "#FFD27A", glow: 0.5 })} /></>;

const Main: Shot = ({ t, T }) => {
  const tes = t >= T.tes.start - 0.1 && t < T.dep.start, clo = t >= T.clo.start - 0.5, r = tes ? smooth((t - T.raise) / 0.6) : clo ? 1 : 0, wv = 0.05 * Math.sin(t * 6) * r;
  const V = shotAt(t, [{ at: 0, c: [0.08, 1.12, 0], h: 2.75, yaw: 0.34, pitch: 0.07 }, { at: 0.01, dur: 8, c: [0.06, 1.12, 0], h: 2.55, yaw: 0.26, pitch: 0.07 }, { at: T.tes.start, dur: 1.6, c: [0.05, 1.2, 0], h: 2.5, yaw: -0.42, pitch: 0.1 }, { at: T.clo.start - 0.5, c: [0.05, 1.12, 0], h: 2.6, yaw: 0.42, pitch: 0.07 }, { at: T.clo.start, dur: 6, c: [0.05, 1.12, 0], h: 2.4, yaw: 0.3, pitch: 0.07 }]);
  const pose: ToyPose = clo ? { arms: [{ to: [-0.24, 1.36, 0.46], pole: [-1, -0.7, 0] }, { swing: 0.05, bend: 0.25 }], face: { eyes: 1, smile: 0.9 } } : { arms: [r > 0.02 ? { to: [lerp(-0.3, -0.36, r) + wv, lerp(0.8, 1.72, r), lerp(0.1, 0.12, r)], pole: [-1, -0.2, 0] } : { swing: 0.05, bend: 0.25 }, { swing: 0.05, bend: 0.25 }], head: { roll: tes || clo ? 0 : 0.08 * Math.sin(t * 2) }, face: { eyes: 1, smile: 0.5, brow: tes ? 0.3 : 0.8 } };
  const w = wrists(pose, [0, 0, 0], 0)[0].c, hand: V3 = [-(w[0]), w[1], D - w[2]], line = (y: number, x: number, c: string, k: number) => k > 0.02 ? <Seg a={[x, y, 0.62]} b={[x, y, lerp(0.62, -0.62, k)]} r={0.012} mat={clay(c, { emissive: c, glow: 0.5 })} shadow={false} /> : null;
  return (
    <>
      <Set V={V}><Glass><Boy pose={pose} at={[0, 0, clo ? 0.52 : D]} />{tes ? null : lamp}</Glass>{tes ? <>{line(hand[1] + 0.02, hand[0], RED, ramp(t, T.right - 0.3, 0.5))}{line(1.93, 0, "#F2C230", ramp(t, T.up, 0.5))}</> : null}</Set>
      {!tes && !clo ? <><Tag p={[0, 1.6, -D]} view={V} dx={150} on={Math.min(1.06, pop(t, T.head))} bg="#FFD43B" size={48}>գլուխը՝ վերև</Tag><Tag p={[0, 0.3, -D]} view={V} dx={150} on={Math.min(1.06, pop(t, T.feet))} bg="#FFD43B" size={48}>ոտքերը՝ ներքև</Tag></> : null}
      {tes ? <Tag p={[hand[0], hand[1], 0]} view={V} dx={70} dy={-150} on={Math.min(1.06, pop(t, T.right))} line={RED} size={46}>աջ՝ աջ կողմում</Tag> : null}
    </>
  );
};
const Side: Shot = ({ t, T }) => {
  const r = smooth((t - T.point + 0.2) / 0.7), V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.6, yaw: 1.05, pitch: 0.12 }, { at: T.dep.start, dur: 1.6, c: [0, 1.05, 0], h: 2.45, yaw: 1.45, pitch: 0.1 }, { at: T.so, dur: 4, c: [0, 1.08, 0], h: 2.2, yaw: 1.5, pitch: 0.1 }]);
  const pose: ToyPose = { arms: [{ to: [-0.17, lerp(0.95, 1.29, r), lerp(0.2, 0.47, r)], pole: [-0.4, -1, 0] }, { swing: 0.05, bend: 0.25 }], face: { eyes: 1, smile: 0.4 } }, a = ramp(t, T.point + 0.3, 0.5), b = ramp(t, T.back + 0.2, 0.5), y = 1.62;
  return (
    <>
      <Set V={V} bg="#EADFF0"><Glass solo tint={0.22}><Boy pose={pose} at={[0, 0, D]} /></Glass>{a > 0.03 ? <Arrow3 a={[0.2, y, 0.62]} d={[0, 0, -0.5]} color="#F2A541" k={a} r={0.032} /> : null}{b > 0.03 ? <Arrow3 a={[0.2, y, -0.62]} d={[0, 0, 0.5]} color="#F2A541" k={b} r={0.032} /> : null}</Set>
      <Tag x={540} y={236} on={Math.min(1.08, pop(t, T.so))} bg="#FFD43B" size={52}>առաջ ↔ հետ</Tag>
      <Tag p={[0, 0.02, D]} view={V} dy={-20} on={1} size={34}>դու</Tag><Tag p={[0, 0.02, -D]} view={V} dy={-20} on={1} size={34}>արտացոլանքը</Tag>
    </>
  );
};
// a rubber glove turned inside out: it goes flat and comes out as the other hand's, its lining outside
const Glove: Shot = ({ t, T }) => {
  const k = lerp(1, -1, smooth((t - T.turn) / Math.max(0.9, T.left - T.turn))), V = shotAt(t, [{ at: 0, c: [0, 1, 0], h: 1.0, yaw: 0.12, pitch: 0.04 }, { at: T.glo.start, dur: 5, c: [0, 1, 0], h: 0.92, yaw: -0.08, pitch: 0.04 }]), s = Math.abs(k) < 0.04 ? 0.04 * (k < 0 ? -1 : 1) : k;
  const q = keep("mfgq", () => new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)));
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={1.6} floor={false} bg="#E3EEDD" keyDir={[-1.6, 3, 4]} light={2.3}><RBox at={[0, 1, -0.6]} size={[6, 6, 0.1]} r={0.01} mat={clay("#D3E3CB", { rough: 0.95 })} />
        <group position={[0, 0.96, 0]} scale={[2.7 * s, 2.7, 2.7]}><mesh geometry={handGeo("open", 1)[0]} quaternion={q} material={clay(k > 0 ? "#F2A541" : "#5B8DEF", { rough: 0.55, coat: 0.3, side: THREE.DoubleSide })} castShadow /><mesh position={[0, -0.105, 0]} material={clay(k > 0 ? "#F2A541" : "#5B8DEF", { rough: 0.8 })} castShadow><cylinderGeometry args={[0.052, 0.062, 0.075, 32]} /></mesh></group>
      </Studio>
      <Tag x={540} y={250} on={1} bg={k > 0 ? "#FBDDB0" : "#CFDFFB"} size={56}>{k > 0 ? "աջ ձեռնոց" : "ձախ ձեռնոց"}</Tag>
    </>
  );
};
const Why: Shot = ({ t, T }) => {
  const g = Math.PI * smooth((t - T.man + 0.1) / Math.max(1.4, T.swap - T.man)), V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 3.3, yaw: 0.5, pitch: 0.36 }, { at: T.why.start, dur: 9, c: [0, 0.95, 0], h: 3.05, yaw: 0.3, pitch: 0.3 }]), on = ramp(t, T.man - 0.4, 0.3), no = ramp(t, T.nobody, 0.5);
  const pose: ToyPose = { arms: [{ to: [-0.36, 1.72, 0.12], pole: [-1, -0.2, 0] }, { swing: 0.05, bend: 0.25 }], face: { eyes: 1, smile: 0.5 } }, st = Math.sin(t * 9) * (g > 0.05 && g < 3.1 ? 1 : 0), R0 = 1.25, A = Math.PI / 2 - g;
  return (
    <>
      <Set V={V}><Glass solo tint={0.2}><Boy pose={pose} /></Glass>
        {on > 0.05 && no < 0.98 ? <group position={[R0 * Math.cos(A) * Math.min(1, g * 3) + 0.66 * smooth((g - 1.5) / 1.6), 0, lerp(D, R0 * Math.sin(A), Math.min(1, g * 3))]} rotation={[0, -g, 0]}><Boy at={[0, 0, 0]} band={RED} look={{ ...HERO, tee: false, logo: false, top: VIO, hair: "#8D7AA8", ...(no > 0.02 ? { ghost: 1 - no } : {}) }} pose={{ ...pose, feet: [{ p: [-0.09, 0.05 * Math.max(0, st), 0.13 * st] }, { p: [0.09, 0.05 * Math.max(0, -st), -0.13 * st] }] }} /></group> : null}
      </Set>
      <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.swap)) * (1 - ramp(t, T.nobody - 0.1, 0.2))} bg="#DCCBFB" size={48}>շրջվողի աջը մյուս կողմում է</Tag><Tag x={540} y={236} on={Math.min(1.06, pop(t, T.nobody + 0.2))} bg="#FFD43B" size={48}>ոչ ոք չի շրջվել</Tag>
    </>
  );
};
const WORD = "ՀԱՅԵԼԻ";
const wordMat = () => keep("mfword", () => { const m = canvasMat("mfword", 700, 190, (g) => { g.font = "850 150px NotoArm"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2E2933"; g.fillText(WORD, 350, 100, 690); }).clone(); m.side = THREE.DoubleSide; return m; });
const Letters: Shot = ({ t, T }) => {
  const clear = t >= T.film - 0.1, turn = clear ? 0 : Math.PI * smooth((t - T.you + 0.6) / 1.0), V = shotAt(t, [{ at: 0, c: [0.0, 1.05, 0], h: 2.05, yaw: 0.14, pitch: 0.44 }, { at: T.let.start, dur: 5, c: [0.0, 1.05, 0], h: 1.85, yaw: 0.06, pitch: 0.46 }, { at: T.film - 0.1, dur: 3, c: [0.0, 1.05, 0], h: 1.75, yaw: 0.04, pitch: 0.46 }]);
  const y = clear ? 1.02 : 1.0;
  return (
    <>
      <Set V={V}><Glass>
        <group position={[-0.02, y, 0.55]} rotation={[0, turn, 0]}>{clear ? <><mesh material={fade("#BFE6FF", 0.32, { rough: 0.03, coat: 1, side: THREE.DoubleSide })}><planeGeometry args={[0.98, 0.42]} /></mesh>{[[0, 0.21, 0.98, 0.012], [0, -0.21, 0.98, 0.012], [-0.49, 0, 0.012, 0.42], [0.49, 0, 0.012, 0.42]].map(([x, h, a, b], i) => <RBox key={i} at={[x, h, 0]} size={[a, b, 0.012]} r={0.003} mat={clay("#5AA9DC")} />)}</> : <RBox at={[0, 0, -0.008]} size={[0.98, 0.42, 0.012]} r={0.004} mat={clay("#FFFFFF", { rough: 0.9 })} />}<mesh material={wordMat()} position={[0, 0, 0.004]}><planeGeometry args={[0.86, 0.233]} /></mesh></group>
        <Seg a={[0.62, 0.55, 0.62]} b={[0.42, y - 0.1, 0.56]} r={0.05} mat={clay(INKY.teal)} /><Ball at={[0.42, y - 0.08, 0.56]} r={0.065} mat={clay("#F7CBA6")} />
      </Glass></Set>
      <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.you)) * (1 - ramp(t, T.film - 0.3, 0.2))} size={48}>շրջեցիր դու</Tag><Tag x={540} y={236} on={Math.min(1.06, pop(t, T.reads))} bg="#FFD43B" size={48}>առանց շրջելու՝ նույնը</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Main], [T.dep.start - 0.05, Side], [T.glo.start - 0.05, Glove], [T.why.start - 0.05, Why], [T.let.start - 0.05, Letters], [T.clo.start - 0.05, Main]], "Ինչո՞ւ հայելին գլխիվայր|չի շրջում", "Աջն ու ձախը չէ,|առաջն ու հետևը", { dip: "#F6EEF7" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: 0.1, name: "pop" }, { t: T.head, name: "pluck1" }, { t: T.feet, name: "pluck2" }, { t: T.raise, name: "swish" }, { t: T.right, name: "ding" }, { t: T.point, name: "swish" }, { t: T.so, name: "chime" }, { t: T.turn, name: "whoosh" }, { t: T.left, name: "pop" }, { t: T.man, name: "whoosh" }, { t: T.swap, name: "pluck3" }, { t: T.nobody + 0.2, name: "thud" }, { t: T.you, name: "swish" }, { t: T.reads, name: "ding" }, { t: T.does, name: "pop" }];
};
export const MIRROR_FLIP: StudioDef = { id: "MirrorFlip3D", short: "mirror_flip", page: ["#EFE3F1", "#D8B48E"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
