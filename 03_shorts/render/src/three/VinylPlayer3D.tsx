// "How does a needle in a groove turn into music?" (vinyl_player): a record player with its sound switched off, and the way of one shake from the groove to the ear.
// One function, `song`, is the bends of the groove, the swing of the needle, the current in the wire and the push of the speaker's cone, so all of them always agree.
//   hook     the volume at zero, an ear at the needle; into the needle          horn     a gramophone: needle, membrane, horn, no cable
//   groove   one line from the rim to the middle; a hair; 440 m of it           magnet   the needle's rod seen from above: diamond in front, magnet and coils behind
//            along Northern Avenue (a model to scale)                           speaker  a box that makes the current bigger; a loudspeaker cut open; a listener
//   wave     down into the groove; the cutter that made it; low and high        stereo   the end of the groove: each wall pushes the diamond its own way
//   needle   the diamond rides the bends, the air around it shakes a little     dust     grains in the groove: every hit is a click
// Colours: violet = sound, orange = current, teal = the left wall, pink = the right wall.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/vinyl_player.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, RBox, Seg, Studio, Tag, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { ToyPose } from "./studio";
import { Built, once } from "./parts/merge";
import { withFont } from "./parts/paint";
import { Person } from "./parts/person";
import { SOUND, Train } from "./parts/sound";
import { Table } from "./parts/things";
import { AVE, Box, C, COPPER, Coil, Diamond, GBOX, Gramophone, Groove, Line, Player, Record, SpeakerCut, Spiral, TURN, WIRE, avenueGeo, hornAt, mono, needleAt, rest, song } from "./parts/vinyl";
import type { Walls } from "./parts/vinyl";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const LEFT = "#12A594", RIGHT = "#E5487E";
const times = (S: Timeline) => ({
  hook: S.beat("hook"), ear: S.at("hook", "ականջդ"), songs: S.at("hook", "Երգը"), who: S.at("hook", "Ո՞վ"),
  gro: S.beat("groove"), one: S.at("groove", "մի", 0), rim: S.at("groove", "դրսի"), mid: S.at("groove", "կենտրոն"), hair: S.at("groove", "Մազի"), un: S.at("groove", "Եթե"), m440: S.at("groove", "440"), ave: S.at("groove", "Հյուսիսային"),
  wav: S.beat("wave"), bend: S.at("wave", "ոլորվում"), are: S.at("wave", "երգն"), cut: S.at("wave", "ձայնագրելիս"), low: S.at("wave", "Հաստ"), high: S.at("wave", "բարակը"),
  nee: S.beat("needle"), dia: S.at("needle", "ադամանդ", 0), jolt: S.at("needle", "ցնցվում"), air: S.at("needle", "Այդ"), why: S.at("needle", "ահա"),
  hor: S.beat("horn"), memb: S.at("horn", "Ասեղը"), big: S.at("horn", "մեծ"),
  mag: S.beat("magnet"), m1: S.at("magnet", "մագնիս"), coils: S.at("magnet", "լարի", 0), sway: S.at("magnet", "Մագնիսը"), cur: S.at("magnet", "հոսանք"), weak: S.at("magnet", "ընդամենը"), same: S.at("magnet", "երգի"),
  spk: S.beat("speaker"), amp: S.at("speaker", "մեծացնում"), send: S.at("speaker", "ուղարկում"), rev: S.at("speaker", "Այնտեղ"), c1: S.at("speaker", "հոսանքն"), c2: S.at("speaker", "կոճը՝"), c3: S.at("speaker", "թաղանթը՝"), you: S.at("speaker", "ակոսի") - 0.25,
  ste: S.beat("stereo"), walls: S.at("stereo", "Ակոսը"), own: S.at("stereo", "ոլորաններն"), inn: S.at("stereo", "Ներսի"), out: S.at("stereo", "դրսինը"), push: S.at("stereo", "Ամեն", 0), two: S.at("stereo", "երկու", 2),
  dus: S.beat("dust"), sits: S.at("dust", "փոշի", 0), meets: S.at("dust", "ինչ"),
  clo: S.beat("closing"), sings: S.at("closing", "Երգում"), walks: S.at("closing", "քայլում"),
  end: S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6,
});
type Tm = ReturnType<typeof times>;
type P = { t: number; T: Tm };
const lit = { floorY: -1.07, area: 5, light: 2.5, keyDir: [3.2, 6.0, 4.0] as V3 };
const V = 1.5, A = 0.24; // the groove's way per second and its sideways bend, in widths of the groove
const G = mono(A);
// small rings of sound that leave the needle
const Leak: React.FC<{ t: number; at: V3; s?: number; k?: number; per?: number; far?: number }> = ({ t, at, s = 0.5, k = 1, per = 0.55, far = 1 }) => (
  <>{[[-1, 0.62], [1, 0.62]].map(([q, u]) => <Train key={q} t={t + (q > 0 ? per / 2 : 0)} path={[at, [at[0] + q * far, at[1] + u * far, at[2] + 0.1]]} per={per} dur={1.1} s={s * 0.6} s1={s * 1.25} k={k} />)}</>
);

// ---------------------------------------------------------------- the player, an ear at the needle
const NR = 0.92, S3 = 2.75, TOP = 0.27;
const Room: React.FC<P & { loop?: boolean }> = ({ t, T, loop }) => {
  const n = needleAt(NR), sh = song(t * 9) + 0.5 * song(t * 17);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 0.9, 0], h: 4.95, yaw: 0.2, pitch: 0.34 }, { at: 0, dur: T.songs, c: [0.0, 0.88, 0], h: 4.35, yaw: 0.02, pitch: 0.36 }, { at: T.songs, dur: T.who + 0.2 - T.songs, c: [0.02, 0.86, 0], h: 3.85, yaw: 0.12, pitch: 0.38 }, { at: T.who + 0.2, dur: 1.5, c: [n[0] - 0.12, n[1] - 0.3, n[2]], h: 2.05, yaw: 0.3, pitch: 0.42 }]);
  const b = 0.05 * Math.sin(t * 3.6), k = ramp(t, T.ear - 0.2, 1.4), lst = lerp(0.35, 1, k);
  const pose: ToyPose = { hip: -0.46, lean: lerp(0.6, 0.92, k) + 0.3 * b, feet: [{ p: [-0.12, 0, -0.3] }, { p: [0.12, 0, -0.3] }], arms: [{ to: [-0.46, TOP + 0.045, 0.32], pole: [-1, 0.5, 0] }, { to: [0.46, TOP + 0.045, 0.2], pole: [1, 0.5, 0] }],
    head: { yaw: 0.0, pitch: lerp(-0.2, -0.55, k), roll: -1.12 * lst + b }, face: { eyes: t > T.songs - 0.3 && t < T.who ? 0.06 : 1, smile: 0.7, look: [0.1, -0.5], brow: t > T.who ? 1 : 0.7, worry: 0.6 } };
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} floorY={-TOP * S3} area={4.4} light={2.6}>
        <Player turn={t * TURN} r={NR} shake={sh} />
        <group position={[0, -TOP * S3, 0]} scale={S3}><Table at={[0, 0, 0]} w={1.75} d={1.15} h={TOP} color="#F7F1E8" /></group>
        <group position={[-0.55, -TOP * S3, -2.35]} scale={S3}>
          <Person look={{ top: "#12A594", hair: "#4A3428", style: "curly", logo: false }} pose={pose} hands={[{ i: 0, dir: [0.3, -0.1, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [-0.3, -0.1, 1], up: [0, 1, 0], pose: "open" }]} />
        </group>
        <Leak t={t} at={[n[0], n[1] + 0.1, n[2] + 0.12]} s={0.42} far={0.62} />
      </Studio>
      <Tag p={[1.42, 0.5, 1.3]} view={cam} dx={-40} dy={88} on={loop ? 0 : 1 - ramp(t, T.who, 0.3)} bg="#FFFFFF" size={46}>ձայնը՝ 0</Tag>
    </>
  );
};

// ---------------------------------------------------------------- one line from the rim to the middle
const OneLine: React.FC<P> = ({ t, T }) => {
  const k = clamp01((t - T.rim + 0.1) / (T.mid + 0.3 - T.rim)), turn = t * TURN;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.35, 0], h: 4.3, yaw: 0.2, pitch: 0.75 }, { at: T.gro.start, dur: T.hair - T.gro.start, c: [0.03, 0.4, 0.05], h: 3.65, yaw: 0.0, pitch: 1.18 }]);
  return (
    <Studio view={cam} at={[0, 0.4, 0]} area={3.4} light={2.6}>
      <Player turn={turn} r={0.98} lift={0.12} />
      <Spiral at={C} k={k} turn={turn} r={0.015} />
    </Studio>
  );
};
// a hair next to the groove
const Hair: React.FC<P> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.25, -0.3, -0.45], h: 5.0, yaw: 0.5, pitch: 0.55 }, { at: T.hair, dur: 1.8, c: [0.25, -0.3, -0.45], h: 4.7, yaw: 0.36, pitch: 0.6 }]);
  const x = lerp(3.6, 1.45, ramp(t, T.hair - 0.05, 0.6)), sc = clay("#5E3F2B", { rough: 0.5, coat: 0.3 }), li = clay("#7A5438", { rough: 0.5, coat: 0.3 });
  return (
    <>
      <Studio view={cam} {...lit} at={[0, 0, -0.5]}>
        <Groove g={G} s={3} x0={-1.3} W={2.3} />
        <group position={[x, 0.45, 0]}>{Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[0, 0, 1.95 - i * 0.5]} rotation={[-Math.PI / 2, 0, 0]} material={i % 2 ? sc : li} castShadow><cylinderGeometry args={[0.45, 0.415, 0.52, 40]} /></mesh>)}</group>
      </Studio>
      <Tag p={[-0.05, 0.05, 1.1]} view={cam} dx={-40} dy={-150} on={pop(t, T.gro.start)} bg={SOUND} line={SOUND} ink="#fff" size={50}>ակոս</Tag>
      <Tag p={[x, 0.9, 0.2]} view={cam} dy={-60} on={pop(t, T.hair + 0.15)} bg="#FFFFFF" size={50}>մազ</Tag>
    </>
  );
};
// the groove pulled out of the record along a model of Northern Avenue
const Avenue: React.FC<P> = ({ t, T }) => {
  const m = 440 * ramp(t, T.un + 0.15, T.m440 + 1.1 - T.un), tip = -m * AVE, y = 0.07;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.2, 0], h: 3.0, yaw: 0.05, pitch: 0.5 }, { at: T.un, dur: T.m440 + 0.9 - T.un, c: [0, -0.05, -2.5], h: 5.4, yaw: 0.02, pitch: 0.55 }, { at: T.m440 + 1.2, dur: 4, c: [0, -0.05, -2.5], h: 5.2, yaw: -0.08, pitch: 0.5 }]);
  const wob = (z: number) => 0.045 * song(-z * 7);
  return (
    <>
      <Studio view={cam} at={[0, 0, -4]} floorY={-0.08} area={7} light={2.6}>
        <Built g={avenueGeo()} />
        <group position={[0, 0.3, 0.85]} rotation={[0.35, 0, 0]}><Record turn={t * TURN * 1.5} s={0.72} /><group scale={0.72}><Spiral k={1} from={0.97 * clamp01(m / 440)} turn={t * TURN * 1.5} r={0.026} turns={6} /></group></group>
        <Seg a={[0, 0.05, 1.5]} b={[0, y, 0.15]} r={0.03} mat={clay(SOUND, { emissive: SOUND, glow: 0.6 })} />
        <group rotation={[0, Math.PI / 2, 0]}><Line f={once("avef", () => (x: number) => y)} x0={-0.15} x1={Math.max(-0.1, -tip)} r={0.055} glow={0.6} /></group>
        <Ball at={[0, y + 0.02, tip]} r={0.085} mat={gloss(SOUND, { emissive: SOUND, glow: 0.6 })} />
      </Studio>
      <Tag p={[wob(0), 0.1, tip]} view={cam} dx={-225} dy={50} on={pop(t, T.un + 0.3)} bg={SOUND} line={SOUND} ink="#fff" size={54}>{`${Math.round(m / 10) * 10} մ`}</Tag>
      <Tag x={540} y={236} on={pop(t, T.ave - 0.1)} bg="#FFFFFF" size={46}>Հյուսիսային պողոտա՝ 450 մ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- inside the groove
const Canyon: React.FC<P> = ({ t, T }) => {
  const s = t * V;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.2, -0.8], h: 5, yaw: 0.3, pitch: 0.9 }, { at: T.wav.start - 0.1, dur: 1.9, c: [0, -0.35, -0.6], h: 2.9, yaw: 0.0, pitch: 0.42 }, { at: T.bend, dur: 3.2, c: [0, -0.35, -0.6], h: 3.2, yaw: -0.06, pitch: 0.52 }]);
  return (
    <>
      <Studio view={cam} {...lit} at={[0, 0, -0.5]}>
        <Groove g={G} s={s} z0={-8} z1={0.75} H={0.9} n={300} W={2.0} glow={0.75 * ramp(t, T.are - 0.35, 0.5)} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.are - 0.1)} bg={SOUND} line={SOUND} ink="#fff" size={56}>սա երգն է</Tag>
    </>
  );
};
// the cutter: a singer on the bank, the blade swings with the voice, the groove runs away under it
const Cutter: React.FC<P> = ({ t, T }) => {
  const s = t * V, x = rest(G, -s).x;
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 0.35, 0.55], h: 5.2, yaw: -0.36, pitch: 0.5 }, { at: T.cut - 0.2, dur: 5, c: [-0.05, 0.35, 0.6], h: 4.9, yaw: -0.14, pitch: 0.54 }]);
  const cut = React.useCallback((z: number) => clamp01((z + 0.12) / 0.14), []);
  const op = 0.45 + 0.45 * Math.abs(song(-s * 1.4));
  return (
    <>
      <Studio view={cam} {...lit} at={[0, 0, -0.3]}>
        <Groove g={G} s={s} W={2.1} cut={cut} z0={-1.7} z1={2.9} H={0.85} glow={0.5} />
        <group position={[-1.35, 0, -0.75]} scale={1.28}>
          <Person yaw={0.75} look={{ top: "#F2A541", hair: "#3A2A24", style: "bob", logo: false }} pose={{ arms: [{ to: [-0.28, 1.05, 0.3], pole: [-1, -0.4, 0] }, { to: [0.36, 1.22, 0.32], pole: [1, -0.5, 0] }], head: { yaw: 0.15, pitch: -0.12, roll: 0.05 * Math.sin(t * 3) }, face: { open: op, smile: 0.6, eyes: (t % 3) < 0.12 ? 0.1 : 1 } }} hands={[{ i: 0, dir: [0, 0.4, 1], up: [0, 1, -0.4], pose: "open" }, { i: 1, dir: [0.4, 0.5, 1], up: [0, 1, -0.4], pose: "open" }]} />
        </group>
        <Train t={t} path={[[-0.82, 1.92, -0.45], [0.05, 1.75, -0.1]]} per={0.42} dur={0.8} s={0.42} s1={0.5} />
        <group position={[x, 0, 0]}>
          <RBox at={[0.02, 1.75, -0.08]} size={[0.62, 0.62, 0.5]} r={0.08} mat={clay("#4676D8", { rough: 0.4, coat: 0.4 })} />
          <Seg a={[0.02, 1.46, -0.08]} b={[0, 0.6, -0.04]} r={0.12} mat={metal("#C8CED8")} />
          <mesh geometry={once("vcutter", () => { const g = new THREE.CylinderGeometry(0.52, 0.02, 1.02, 4, 1).rotateY(0).toNonIndexed(); g.computeVertexNormals(); return g; })} position={[0, 0.02, -0.03]} scale={[1, 1, 0.32]} material={gloss("#F04D5E", { emissive: "#F04D5E", glow: 0.2 })} castShadow />
        </group>
        <Tube name="vcurl" pts={[[0.45, 0.05, 0.05], [0.75, 0.35, 0.2], [0.95, 0.25, 0.1], [1.0, 0.05, 0.25], [1.2, 0.02, 0.4], [1.35, 0.25, 0.3], [1.55, 0.1, 0.5]]} r={0.035} mat={clay("#6B5F80", { rough: 0.4 })} />
      </Studio>
      <Tag p={[0.4, 1.75, 0]} view={cam} dx={150} dy={-70} on={pop(t, T.cut + 0.9)} bg="#FFFFFF" size={46}>կտրիչ</Tag>
    </>
  );
};
const LOW = mono(0.3, (u) => Math.sin(u * 1.35)), HIGH = mono(0.1, (u) => Math.sin(u * 7.2));
const LowHigh: React.FC<P> = ({ t, T }) => {
  const s = t * V * 0.7;
  const cam = shotAt(t, [{ at: 0, c: [0, -0.3, -0.85], h: 5.3, yaw: 0.14, pitch: 0.82 }, { at: T.low - 0.1, dur: 4.5, c: [0, -0.3, -0.85], h: 5.1, yaw: -0.08, pitch: 0.9 }]);
  const a = ramp(t, T.low + 0.2, 0.4), b = ramp(t, T.high, 0.4);
  return (
    <>
      <Studio view={cam} {...lit} at={[0, 0, -0.9]}>
        <group position={[-1.12, 0, 0]}><Groove g={LOW} s={s} W={1.0} z0={-4} z1={1.5} n={260} glow={0.7 * a} /></group>
        <group position={[1.12, 0, 0]}><Groove g={HIGH} s={s} W={1.0} z0={-4} z1={1.5} n={420} glow={0.7 * b} /></group>
      </Studio>
      <Tag p={[-1.12, 0, -4]} view={cam} dy={-64} dx={-34} on={pop(t, T.low + 0.1)} bg={SOUND} line={SOUND} ink="#fff" size={46}>հաստ ձայն</Tag>
      <Tag p={[1.12, 0, -4]} view={cam} dy={-64} dx={34} on={pop(t, T.high)} bg={SOUND} line={SOUND} ink="#fff" size={46}>բարակ ձայն</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the diamond in the groove, on its rod under the needle's red head
const Rider: React.FC<{ p: V3 }> = ({ p }) => (
  <>
    <Diamond p={p} back={[0, 1.5, -2.3]} />
    <RBox at={[0, 1.72, -2.95]} size={[1.25, 0.85, 1.5]} r={0.1} mat={clay("#F04D5E", { rough: 0.4, coat: 0.4 })} /><RBox at={[0, 2.2, -2.95]} size={[0.95, 0.16, 1.7]} r={0.05} mat={clay("#39323F")} />
  </>
);
const Ride: React.FC<P> = ({ t, T }) => {
  const s = t * V, q = rest(G, -s);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.5, -0.2], h: 4.7, yaw: 0.5, pitch: 0.42 }, { at: T.nee.start, dur: 2.4, c: [0, 0.25, 0.1], h: 3.3, yaw: 0.28, pitch: 0.36 }, { at: T.dia + 1.1, dur: 4.5, c: [0, 0.25, -0.1], h: 4.2, yaw: -0.2, pitch: 0.55 }, { at: T.air - 0.1, dur: 1.4, c: [0, 0.5, -0.1], h: 4.4, yaw: 0.12, pitch: 0.36 }, { at: T.why, dur: 3.5, c: [0, 0.5, -0.1], h: 4.2, yaw: 0.3, pitch: 0.34 }]);
  return (
    <>
      <Studio view={cam} {...lit} at={[0, 0.2, -0.4]}>
        <Groove g={G} s={s} W={1.9} z1={1.15} H={0.85} glow={0.2} />
        <Rider p={[q.x, q.y, 0]} />
        <Leak t={t} at={[q.x, 0.7, 0.1]} s={0.95} far={1.35} per={0.5} k={ramp(t, T.air, 0.4)} />
      </Studio>
      <Tag p={[q.x, 0.35, 0.2]} view={cam} dx={-250} on={during(t, T.dia, T.air - 0.3)} bg="#FFFFFF" size={50}>ադամանդ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the gramophone
const Horn: React.FC<P> = ({ t, T }) => {
  const m = song(t * 7), n: V3 = [GBOX[0], GBOX[1], GBOX[2]];
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.6, 0], h: 4.5, yaw: 0.05, pitch: 0.2 }, { at: T.hor.start, dur: T.memb - T.hor.start - 0.3, c: [-0.05, 1.6, 0], h: 4.0, yaw: 0.25, pitch: 0.2 }, { at: T.memb - 0.3, dur: 1.1, c: [n[0] - 0.1, n[1] - 0.12, n[2]], h: 2.35, yaw: 0.12, pitch: 0.16 }, { at: T.big - 0.4, dur: 1.2, c: [-0.45, 1.85, 0], h: 4.6, yaw: 0.1, pitch: 0.16 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={3.6} light={2.6}>
        <Gramophone turn={t * TURN * 1.6} m={m} crank={0} />
        {t > T.big - 0.5 ? <Train t={t} path={[hornAt(1.5), hornAt(3.5)]} per={0.5} dur={1.3} s={0.7} s1={1.9} from={T.big - 0.3} /> : null}
      </Studio>
      <Tag p={[n[0] - 0.02, n[1] + 0.3, n[2] + 0.1]} view={cam} dy={-90} on={during(t, T.memb + 0.6, T.big - 0.3)} bg="#FFFFFF" size={50}>բարակ թաղանթ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the rod from above: the diamond in front, the magnet behind it between two coils
const Magnet: React.FC<P> = ({ t, T }) => {
  const s = t * V, q = rest(G, -s), dz = 1.25, back = -1.75, piv = -0.35, mx = (-q.x * (piv - back)) / (dz - piv) * 1.25;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.3, -0.1], h: 4.8, yaw: 0.4, pitch: 0.55 }, { at: T.mag.start, dur: 3.2, c: [0, 0.4, -0.05], h: 5.0, yaw: 0.0, pitch: 0.86 }, { at: T.cur - 0.4, dur: 1.4, c: [0, 0.4, -0.4], h: 5.8, yaw: 0.0, pitch: 0.84 }, { at: T.weak, dur: 4, c: [0, 0.4, -0.4], h: 5.7, yaw: 0.12, pitch: 0.8 }]);
  const on = ramp(t, T.cur - 0.2, 0.5), a = Math.abs(mx) * 3 * on, w0 = -1.75, w1 = lerp(w0, 1.75, on);
  const f = (x: number) => 0.34 * song(-s + (x - 1.75) * 2.1);
  const k = clamp01(pop(t, T.coils - 0.1));
  return (
    <>
      <Studio view={cam} {...lit} at={[0, 0.3, -0.8]}>
        <group position={[0, 0, dz]}><Groove g={G} s={s} W={1.5} z0={-1.0} z1={0.55} n={90} H={0.8} /></group>
        <Diamond p={[q.x, q.y, dz]} back={null} />
        <Seg a={[q.x, q.y + 0.95, dz]} b={[mx, 1.25, back]} r={0.1} mat={metal("#C8CED8")} />
        <mesh position={[0, 0.98, piv]} material={clay("#39323F", { rough: 0.8 })} castShadow><torusGeometry args={[0.2, 0.09, 14, 36]} /></mesh>
        <group position={[mx, 1.25, back]} scale={Math.max(0.001, clamp01(pop(t, T.m1 - 0.25)))}>
          <RBox at={[-0.27, 0, 0]} size={[0.54, 0.36, 0.36]} r={0.04} mat={gloss("#D7263D")} /><RBox at={[0.27, 0, 0]} size={[0.54, 0.36, 0.36]} r={0.04} mat={gloss("#3E63DD")} />
        </group>
        {k > 0.02 ? [-1, 1].map((e) => <group key={e} position={[e * (1.02 + 1.2 * (1 - k)), 1.25, back]}><Coil at={[0, 0, 0]} glow={a} /><Tube name={`vw${e}`} pts={[[e * 0.36, 0.42, 0], [e * 0.5, 0.62, -0.2], [e * 0.6, 0.55, -0.8], [e * 0.73, 0.5, -1.15]]} r={0.045} mat={gloss(COPPER, { emissive: WIRE, glow: Math.round(Math.min(1, a) * 10) / 10 })} /></group>) : null}
        {on > 0.02 ? <group position={[0, 1.8, -2.95]} rotation={[-0.84, 0, 0]}><Line f={f} x0={w0} x1={w1} r={0.07} color={WIRE} glow={0.45} /></group> : null}
      </Studio>
      <Tag p={[0, 1.25, back]} view={cam} dy={-92} on={during(t, T.m1, T.cur - 0.4)} bg="#FFFFFF" size={46}>մագնիս</Tag>
      <Tag p={[1.05, 1.25, back]} view={cam} dy={-108} dx={14} on={during(t, T.coils + 0.4, T.cur - 0.4)} bg={COPPER} line={COPPER} ink="#fff" size={46}>կոճ</Tag>
      <Tag p={[0, 1.8, -2.95]} view={cam} dy={-118} on={pop(t, T.weak)} bg={WIRE} line={WIRE} ink="#2E2933" size={50}>մոտ 0,004 վոլտ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the box that makes it bigger, the loudspeaker, the listener
const Amp: React.FC<P> = ({ t, T }) => {
  const s = t * V, big = ramp(t, T.amp - 0.3, 0.7), out = lerp(0.62, 2.25, big);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.6, 0], h: 4.0, yaw: -0.22, pitch: 0.14 }, { at: T.spk.start, dur: 4, c: [0, 0.6, 0], h: 3.8, yaw: 0.1, pitch: 0.14 }]);
  const f1 = (x: number) => 0.11 * song(-s + x * 2.1), f2 = (x: number) => 0.72 * song(-s + x * 2.1);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} floorY={-0.42} area={3.6} light={2.6}>
        <Line f={f1} x0={-2.25} x1={-0.6} at={[0, 0.55, 0]} r={0.05} color={WIRE} glow={0.45} />
        {big > 0.02 ? <Line f={f2} x0={0.62} x1={out} at={[0, 0.55, 0]} r={0.085} color={WIRE} glow={0.45} n={200} /> : null}
        <RBox at={[0, 0.55, 0]} size={[1.5, 1.6, 1.1]} r={0.1} mat={clay("#F3E3CB", { rough: 0.5, coat: 0.3 })} />
        <RBox at={[0, 0.55, 0.52]} size={[1.24, 1.32, 0.08]} r={0.05} mat={clay("#39323F", { rough: 0.5 })} />
        {[-0.32, 0.32].map((x) => <group key={x} position={[x, 0.24, 0.58]}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#D9DEE6")} castShadow><cylinderGeometry args={[0.17, 0.19, 0.14, 40]} /></mesh><group rotation={[0, 0, 0.9 - 1.9 * big]}><RBox at={[0, 0.09, 0.08]} size={[0.035, 0.13, 0.03]} r={0.01} mat={clay("#39323F")} /></group></group>)}
        <group position={[0, 0.86, 0.57]}>{Array.from({ length: 9 }, (_, i) => <RBox key={i} at={[-0.44 + i * 0.11, 0, 0]} size={[0.07, 0.3, 0.03]} r={0.012} mat={clay(i / 9 < 0.12 + big * 0.55 * (0.7 + 0.5 * Math.abs(song(-s))) ? WIRE : "#5A506C", i / 9 < 0.12 + big * 0.55 * (0.7 + 0.5 * Math.abs(song(-s))) ? { emissive: WIRE, glow: 0.6 } : {})} />)}</group>
      </Studio>
      <Tag p={[0, 1.42, 0.3]} view={cam} dy={-62} on={pop(t, T.spk.start + 0.15)} bg="#FFFFFF" size={48}>ուժեղացուցիչ</Tag>
    </>
  );
};
const Speaker: React.FC<P> = ({ t, T }) => {
  const s = t * V * 1.15, d = 0.17 * song(-s), v = Math.abs(song(-s)), arcs = t > T.c3 - 0.1;
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 0, 0], h: 4.6, yaw: -0.3, pitch: 0.12 }, { at: T.send, dur: 2.6, c: [-0.3, 0, 0], h: 4.1, yaw: 0.16, pitch: 0.1 }, { at: T.c1 - 0.2, dur: 1.4, c: [-0.3, 0, 0], h: 3.9, yaw: 0.22, pitch: 0.08 }, { at: T.c3 - 0.7, dur: 1.2, c: [0.25, 0, 0], h: 4.5, yaw: 0.02, pitch: 0.08 }]);
  const f = (x: number) => 0.16 * song(-s + (x + 1.15) * 2.4);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} floorY={-1.75} area={4} light={2.6}>
        <SpeakerCut d={d} on={0.2 + 0.7 * v} />
        <group position={[-1.15, 0, 0.32]}><Line f={f} x0={-1.6} x1={0} at={[0, 0.42, 0]} r={0.05} color={WIRE} glow={0.5} /></group>
        <Tube name="vlead" pts={[[-1.15, 0.42, 0.32], [-1.0, 0.44, 0.2], [-0.92, 0.42, 0.06]]} r={0.05} mat={gloss(WIRE, { emissive: WIRE, glow: 0.5 })} />
        {arcs ? <Train t={t} path={[[0.75, 0, 0.2], [2.5, 0, 0.2]]} per={0.45} dur={1.2} s={0.8} s1={1.5} from={T.c3 - 0.1} /> : null}
        <RBox at={[-1.0, -1.38, -0.3]} size={[1.0, 0.72, 0.7]} r={0.08} mat={clay("#D9A066")} />
      </Studio>
      <Tag p={[-0.68, 0.45, 0.1]} view={cam} dy={-250} dx={20} on={during(t, T.c1 + 0.3, T.c3 - 0.5)} bg={COPPER} line={COPPER} ink="#fff" size={46}>կոճ</Tag>
      <Tag p={[-1.05, -0.8, 0.1]} view={cam} dy={60} dx={-60} on={during(t, T.rev + 0.2, T.c3 - 0.5)} bg="#D7263D" line="#D7263D" ink="#fff" size={46}>մագնիս</Tag>
      <Tag p={[0.2, 1.0, 0.1]} view={cam} dy={-190} dx={-30} on={during(t, T.c2 + 0.3, T.you + 0.1)} bg="#FFFFFF" size={46}>թաղանթ</Tag>
    </>
  );
};
const Listener: React.FC<P> = ({ t, T }) => {
  const s = t * V, cam = shotAt(t, [{ at: 0, c: [0, 0.78, 0], h: 2.3, yaw: -0.12, pitch: 0.08 }, { at: T.you, dur: 3, c: [0, 0.8, 0], h: 2.1, yaw: 0.08, pitch: 0.08 }]);
  const nod = Math.sin(t * 5.2);
  return (
    <Studio view={cam} at={[0, 0.8, 0]} area={2} fog={[6, 14]}>
      <Box at={[-0.68, 0.36, 0]} yaw={0.75} d={song(-s * 2)} s={0.52} />
      <Train t={t} path={[[-0.46, 0.68, 0.22], [0.08, 1.36, 0.1]]} per={0.42} dur={1.0} s={0.26} s1={0.34} />
      <Person at={[0.44, 0.02 * Math.abs(nod), 0]} yaw={-0.55} look={{ top: "#12A594", hair: "#4A3428", style: "curly" }} pose={{ side: 0.03 * nod, arms: [{ to: [-0.3, 0.86 + 0.03 * nod, 0.26], pole: [-1, -0.4, -0.6] }, { to: [0.3, 0.86 - 0.03 * nod, 0.26], pole: [1, -0.4, -0.6] }], head: { yaw: -0.2, roll: 0.09 * nod, pitch: 0.03 }, face: { smile: 1, open: 0.12, eyes: 0.08, blush: 0.6 } }} hands={[{ i: 0, dir: [0.2, 0.3, 1], up: [0, 1, 0], pose: "fist" }, { i: 1, dir: [-0.2, 0.3, 1], up: [0, 1, 0], pose: "fist" }]} />
    </Studio>
  );
};

// ---------------------------------------------------------------- two walls, two sounds
const songR = (u: number) => 0.62 * Math.sin(3.1 * u + 0.6) + 0.38 * Math.sin(6.3 * u + 2);
const Stereo: React.FC<P> = ({ t, T }) => {
  const s = t * V * 0.95, both = t < T.inn - 0.15 || t > T.two - 0.2;
  const kl = both ? 1 : t < T.out - 0.15 ? 1 : t < T.push - 0.1 ? 0 : t < (T.push + T.two) / 2 ? 1 : 0, kr = both ? 1 : 1 - kl;
  const eL = clamp01(kl), eR = clamp01(kr), a = 0.2;
  // the wall that rests is drawn straight, so one sees which one works
  const g: Walls = { w: 1.06, L: (u) => a * eL * song(u * 1.25), R: (u) => a * eR * songR(u) };
  const q = rest(g, 1.0 - s), show = ramp(t, T.walls - 0.2, 0.4), dl = song((1.0 - s) * 1.25) * eL, dr = songR(1.0 - s) * eR;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.55, 0], h: 4.5, yaw: 0.3, pitch: 0.3 }, { at: T.ste.start, dur: 3.6, c: [0, 0.62, 0.4], h: 4.4, yaw: 0.0, pitch: 0.24 }, { at: T.walls, dur: 1.4, c: [0, 0.5, 0.6], h: 3.9, yaw: 0.05, pitch: 0.22 }, { at: T.inn - 0.4, dur: 8, c: [0, 0.52, 0.6], h: 3.75, yaw: -0.05, pitch: 0.2 }]);
  const tag = (k: number) => (k > 0.5 ? 1 : 0.0);
  return (
    <>
      <Studio view={cam} {...lit} at={[0, 0.3, 0.4]}>
        <Groove g={g} s={s} W={1.75} z0={-3} z1={1.15} H={0.95} colors={[LEFT, RIGHT]} />
        <Diamond p={[q.x, q.y, 1.0]} back={[0, 1.9, -2.6]} />
        <Box at={[-0.98, 1.72, -0.5]} yaw={0.1} s={0.72} color={LEFT} d={dl * 1.3} /><Box at={[0.98, 1.72, -0.5]} yaw={-0.1} s={0.72} color={RIGHT} d={dr * 1.3} />
        {[-1, 1].map((e) => <Train key={e} t={t} path={[[e * 1.38, 1.72, -0.2], [e * 1.95, 1.72, -0.2]]} per={0.42} dur={0.85} s={0.32} s1={0.6} k={e < 0 ? eL : eR} />)}
        {show > 0.5 && t > T.push ? <><Arrow3 a={[q.x - 0.62, q.y - 0.62, 1.3]} d={[0.42, 0.42, 0]} color="#FFFFFF" k={eL} r={0.06} /><Arrow3 a={[q.x + 0.62, q.y - 0.62, 1.3]} d={[-0.42, 0.42, 0]} color="#FFFFFF" k={eR} r={0.06} /></> : null}
      </Studio>
      <Tag p={[-1.18, -0.12, 1.15]} view={cam} on={tag(eL) * pop(t, T.inn + 0.1)} bg={LEFT} line={LEFT} ink="#fff" size={44}>ներսի պատ</Tag>
      <Tag p={[1.18, -0.12, 1.15]} view={cam} on={tag(eR) * pop(t, T.out)} bg={RIGHT} line={RIGHT} ink="#fff" size={44}>դրսի պատ</Tag>
      <Tag p={[-0.98, 2.25, -0.5]} view={cam} dy={-50} on={pop(t, T.inn + 0.7)} bg={LEFT} line={LEFT} ink="#fff" size={44}>ձախ</Tag>
      <Tag p={[0.98, 2.25, -0.5]} view={cam} dy={-50} on={pop(t, T.out + 0.6)} bg={RIGHT} line={RIGHT} ink="#fff" size={44}>աջ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- dust in the groove
const hitsOf = (T: Tm) => [T.dus.start + 1.5, T.dus.start + 2.35, T.meets - 1.0, T.meets + 0.35, T.meets + 0.95, T.meets + 1.9];
const jump = (t: number, hs: number[]) => hs.reduce((m, h) => { const a = t - h; return Math.max(m, a < -0.09 || a > 0.42 ? 0 : a < 0.03 ? (a + 0.09) / 0.12 : 1 - (a - 0.03) / 0.39); }, 0);
const grain = () => once("vgrain", () => { const g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i), k = 1 + 0.16 * Math.sin(5 * x + 3 * y) + 0.13 * Math.cos(4 * z - 2 * y); Q.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; });
const Dust: React.FC<P> = ({ t, T }) => {
  const v = 1.9, s = (t - T.dus.start) * v, hs = hitsOf(T), q = rest(G, -s), j = jump(t, hs), h2 = j * j * (3 - 2 * j);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.75, -0.3], h: 4.9, yaw: 0.35, pitch: 0.42 }, { at: T.dus.start, dur: 3.4, c: [0, 0.7, -0.3], h: 4.7, yaw: 0.16, pitch: 0.45 }, { at: T.dus.start + 3.5, dur: 5, c: [0, 0.7, -0.3], h: 4.6, yaw: -0.14, pitch: 0.42 }]);
  const f = (x: number) => { const τ = t - (1.9 - x) / 1.5; return 0.2 * song(τ * 5) + 0.62 * hs.reduce((m, h) => { const a = (τ - h) / 0.05; return m + (Math.abs(a) < 3 ? Math.exp(-a * a) * (1 - 0.0) - 0.55 * Math.exp(-(a - 1.7) * (a - 1.7)) : 0); }, 0); };
  return (
    <>
      <Studio view={cam} {...lit} at={[0, 0.2, -0.4]}>
        <Groove g={G} s={s} W={1.9} z1={1.2} H={0.85} glow={0.15} />
        {hs.map((h, i) => { const z = s - (h - T.dus.start) * v, r = 0.2 + 0.05 * ((i * 7) % 3), c = rest(G, z - s); return z > 1.05 || z < -4.3 ? null : <mesh key={i} position={[c.x, c.y + r * 0.5, z]} rotation={[i, i * 2.1, i * 0.7]} scale={r} geometry={grain()} material={clay("#D8C7A6", { rough: 0.95 })} castShadow receiveShadow />; })}
        {Array.from({ length: 22 }, (_, i) => { const z = ((((i * 0.77 + s) % 5.8) + 5.8) % 5.8) - 4.65, x = (i % 2 ? 1 : -1) * (0.95 + ((i * 37) % 10) * 0.085); return <mesh key={i} position={[x, 0.04, z]} rotation={[i, i, 0]} scale={0.05 + 0.02 * (i % 4)} geometry={grain()} material={clay("#D8C7A6", { rough: 0.95 })} castShadow />; })}
        <Rider p={[q.x, q.y + 0.42 * h2, 0]} />
        <group position={[0, 3.5, -1.6]} rotation={[-0.3, 0, 0]}><Line f={f} x0={-1.9} x1={1.9} r={0.055} n={330} /></group>
      </Studio>
      <Tag p={[q.x, 0.9, 0.2]} view={cam} dx={-235} dy={-20} on={hs.reduce((m, h) => Math.max(m, clamp01((t - h) / 0.06) * clamp01((h + 0.42 - t) / 0.12)), 0)} bg="#2E2933" ink="#fff" size={62}>չխկ</Tag>
    </>
  );
};

const Close: React.FC<P> = ({ t, T }) => {
  const s = t * V, q = rest(G, -s), g = ramp(t, T.sings - 0.1, 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.8, -0.2], h: 5.3, yaw: -0.3, pitch: 0.4 }, { at: T.clo.start, dur: 6, c: [0, 0.85, -0.2], h: 5.3, yaw: 0.16, pitch: 0.3 }]);
  return (
    <Studio view={cam} {...lit} at={[0, 0.2, -0.4]}>
      <Groove g={G} s={s} W={1.9} z1={1.2} H={0.85} glow={0.9 * g} />
      <Rider p={[q.x, q.y, 0]} />
      <Leak t={t} at={[rest(G, 0.7 - s).x, 0.15, 0.7]} s={0.85} far={1.3} k={g} />
    </Studio>
  );
};

const HOOK = "Ձայնն անջատած է,|բայց երգը հնչում է", LAST = "Երգում է ակոսը,|ասեղը քայլում է վրայով";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end;
  const plan: [number, React.FC<P & { loop?: boolean }>][] = [[-1, Room], [T.gro.start - 0.05, OneLine], [T.hair - 0.12, Hair], [T.un - 0.1, Avenue], [T.wav.start - 0.05, Canyon], [T.cut - 0.12, Cutter], [T.low - 0.12, LowHigh], [T.nee.start - 0.05, Ride], [T.hor.start - 0.05, Horn], [T.mag.start - 0.05, Magnet],
    [T.spk.start - 0.05, Amp], [T.send - 0.1, Speaker], [T.you - 0.1, Listener], [T.ste.start - 0.05, Stereo], [T.dus.start - 0.05, Dust], [T.clo.start - 0.05, Close], [end + 0.25, Room]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1];
  return (
    <>
      <Sh key={shot} t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} loop={shot === plan.length - 1} />
      <div style={{ position: "absolute", inset: 0, background: "#EEF0FA", opacity: clamp01(dip) }} />
      {t < T.who + 0.5 ? <Title text={HOOK} on={1 - ramp(t, T.who + 0.1, 0.35)} /> : null}
      {t > T.sings - 0.4 && t < end + 0.3 ? <Title text={LAST} on={ramp(t, T.sings - 0.2, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.who + 0.4, name: "whoosh" }, { t: T.hair + 0.15, name: "pop" }, { t: T.m440 + 1.1, name: "ding" }, { t: T.are, name: "chime" }, { t: T.low + 0.1, name: "pluck1" }, { t: T.high, name: "pluck4" }, { t: T.dia, name: "ding" },
    { t: T.big - 0.2, name: "whoosh" }, { t: T.m1, name: "pop" }, { t: T.coils + 0.1, name: "pop" }, { t: T.amp - 0.2, name: "swish" }, { t: T.inn + 0.1, name: "pluck2" }, { t: T.out, name: "pluck3" },
    ...hitsOf(T).map((h): Cue => ({ t: h, name: "tick" })), { t: T.walks, name: "chime" },
  ];
};
export const VINYL_PLAYER: StudioDef = { id: "VinylPlayer3D", short: "vinyl_player", page: ["#F6F5FD", "#C4CCEB"], raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
