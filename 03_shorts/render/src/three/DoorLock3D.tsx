// "How does a lock know its own key?" (door_lock): five pins, each cut in two, and the one key that puts all five cuts on the edge of the core.
// Every picture of the lock comes from parts/lock.tsx, where the pins' heights follow from the key's teeth. Colours: see there.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/door_lock.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, RBox, Seg, Studio, Tag, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook, View } from "./studio";
import { Inst, rnd } from "./parts/air";
import { ss } from "./parts/bighand";
import { EndRoom } from "./parts/endroom";
import { Call, Num } from "./parts/labels";
import { FLOOR, FREE, KEY_HI, LOWER, Low, LockCase, LockCut, LockEnd, LockFace, LockKey, MINE, NO_KEY, PINS, R, RIGHT, STEP, STOP, Spark, THEIRS, UPPER, WRONG, gapY, keyGeo, lowL, pinX, tipY } from "./parts/lock";
import type { LockS } from "./parts/lock";
import { withFont } from "./parts/paint";
import { Person } from "./parts/person";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  they: S.at("hook", "հարևանը"), wont: S.at("hook", "բացի"), two: S.at("hook", "Երկու"), q: S.at("hook", "Կողպեքը"), yours: S.at("hook", "քոնն"),
  ins: S.beat("inside"), goes: S.at("inside", "Բանալին"), round: S.at("inside", "պտտվում", 0), core: S.at("inside", "միջուկն"), cam: S.at("inside", "լեզվակ", 0), turn1: S.at("inside", "պտտվում", 1), bolt: S.at("inside", "սողնակը"), open1: S.at("inside", "բացվում"),
  blo: S.beat("blocked"), wont2: S.at("blocked", "շարժվի"), above: S.at("blocked", "Վերևից"), spring: S.at("blocked", "զսպանակ"), part: S.at("blocked", "Ձողիկի"), other: S.at("blocked", "մյուսը"), there: S.at("blocked", "Դրա"), noturn: S.at("blocked", "պտտվում"),
  spl: S.beat("split"), pieces: S.at("split", "երկու"), low: S.at("split", "ներքևինն"), up: S.at("split", "վերևինը"), if: S.at("split", "Եթե"), edge: S.at("split", "եզրին"), free: S.at("split", "պտտվելուն"),
  len: S.beat("lengths"), diff: S.at("lengths", "տարբեր"), long: S.at("lengths", "Երկարը"), short: S.at("lengths", "կարճը"), all: S.at("lengths", "բոլոր"), once: S.at("lengths", "միաժամանակ"), that: S.at("lengths", "Հենց"),
  rig: S.beat("right"), end1: S.at("right", "Բանալին"), deep: S.at("right", "Երկար"), high: S.at("right", "կարճի"), five: S.at("right", "5"), line: S.at("right", "գծի"), isfree: S.at("right", "Հիմա"), turn2: S.at("right", "Պտտում"), door2: S.at("right", "դուռը"),
  wro: S.beat("wrong"), also: S.at("wrong", "Այն"), but: S.at("wrong", "Բայց"), much: S.at("wrong", "շատ"), few: S.at("wrong", "մյուսը"), enough: S.at("wrong", "Բավական"), wrongly: S.at("wrong", "սխալ"), stop: S.at("wrong", "միջուկը"),
  cou: S.beat("count"), depths: S.at("count", "10", 0), half: S.at("count", "Մեկից"), teeth: S.at("count", "5"), makes: S.at("count", "ստացվում"), n: S.at("count", "100000"), real: S.at("count", "Իրականում"),
  stu: S.beat("stuck"), try: S.at("stuck", "Բանալին"), pull: S.at("stuck", "քաշիր"), wont3: S.at("stuck", "գա", 0), out: S.at("stuck", "Որ"), but3: S.at("stuck", "Բայց"), wall: S.at("stuck", "պատ"), back: S.at("stuck", "Հետ"), loose: S.at("stuck", "կազատվի"),
  fli: S.beat("flip"), under: S.at("flip", "ներքևից"), down: S.at("flip", "գլխիվայր"), same: S.at("flip", "Հնարքը"), old: S.at("flip", "160"), no: S.at("flip", "Ոչ"),
  clo: S.beat("closing"), just: S.at("closing", "Պարզապես"), gap5: S.at("closing", "5"), line5: S.at("closing", "գծի"), door5: S.at("closing", "դուռը"),
  end: S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };
// a core that wants to turn and cannot: a few short jerks from `a`
const jerk = (t: number, a: number, k = 0.055, n = 3) => { const u = (t - a) / 0.34; return u < 0 || u > n ? 0 : k * Math.sin(Math.PI * clamp01((u % 1) / 0.55)); };
const LIT = { keyDir: [-3.2, 6.0, 8.0] as V3, floor: false as const, light: 2.5 };
const Back: React.FC<{ z?: number }> = ({ z = -1.9 }) => <mesh position={[0, 0, z]} receiveShadow><planeGeometry args={[90, 90]} /><shadowMaterial color="#5A4C86" opacity={0.25} /></mesh>;

// ---------------------------------------------------------------- the lock on the door, two keys
const qUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), qIn = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0));
const KeyAt: React.FC<{ p: V3; k: number; turn?: number; cuts: number[]; color: string; rock?: number }> = ({ p, k, turn = 0, cuts, color, rock = 0 }) => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, turn)).multiply(qUp.clone().slerp(qIn, k)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rock, 0, 0)));
  return <group position={p} quaternion={q}><LockKey cuts={cuts} color={color} /></group>;
};
const LOCK: V3 = [0, 4.5, 0], DOORC = "#A6D2EE";
const DoorBack: React.FC = () => (
  <group>
    <RBox at={[0, 0, -0.6]} size={[60, 80, 0.8]} r={0.05} mat={clay(DOORC, { rough: 0.75 })} />
    {[[-7.6, 18], [7.6, 18], [-7.6, -14], [7.6, -14]].map(([x, y], i) => <RBox key={i} at={[x, y, -0.24]} size={[0.5, 26, 0.3]} r={0.12} mat={clay("#86BCE0", { rough: 0.7 })} />)}
  </group>
);
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const go = ss(T.they - 0.35, T.they + 0.35, t), into = ss(T.they + 0.35, T.they + 0.85, t), back = ss(T.two - 0.3, T.two + 0.25, t), k = go * (1 - back), J = jerk(t, T.wont - 0.25, 0.07, 3), side = 9 * ss(T.q - 0.45, T.q + 0.02, t);
  const cam = shotAt(t, [{ at: 0, c: [0, -0.35, 0], h: 14.6, yaw: 0, pitch: 0.02 }, { at: 0.2, dur: 2.6, c: [0, -0.15, 0], h: 13.9, yaw: 0, pitch: 0.02 }, { at: T.they - 0.3, dur: 0.9, c: [0.3, 5.0, 1.0], h: 9.4, yaw: 0.5, pitch: 0.18 }, { at: T.two - 0.25, dur: 0.6, c: [0, -6.0, 0], h: 9.6, yaw: 0, pitch: 0.02 },
    { at: T.q - 0.32, dur: 0.75, c: [0, 3.9, 0], h: 9, yaw: -0.12, pitch: 0.05 }, { at: T.yours, dur: 1.6, c: [0, 4.3, 0], h: 5.4, yaw: 0, pitch: 0 }]);
  const pose = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const dn = 2.6 * ss(T.two - 0.6, T.two, t), rest: V3 = [2.7 + side, -4.1 - dn, 1.0], out: V3 = [LOCK[0], LOCK[1], 5.9], inn: V3 = [LOCK[0], LOCK[1], 0.42];
  const lil = back > 0 ? pose(inn, rest, back) : go < 1 ? pose(rest, out, go) : pose(out, inn, into), bob = 0.09 * Math.sin(t * 1.9);
  const ring = (i: number) => pop(t, T.two + 0.35 + 0.3 * i);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={12} {...LIT}>
        <DoorBack />
        <group position={LOCK}><LockFace turn={k > 0.9 ? J : 0} /></group>
        <KeyAt p={[-2.7 - 9 * k - side, -4.1 + bob - dn, 1.0]} k={0} cuts={RIGHT} color={MINE} rock={0.12 * Math.sin(t * 1.3)} />
        <KeyAt p={[lil[0], lil[1] - (go > 0 && back < 1 ? 0 : bob), lil[2]]} k={k} turn={k > 0.9 ? J : 0} cuts={WRONG} color={THEIRS} rock={k > 0 ? 0 : -0.12 * Math.sin(t * 1.3 + 1)} />
        <Spark at={[LOCK[0], LOCK[1], 0.9]} k={during(t, T.wont - 0.25, T.two - 0.3, 0.15)} s={2.6} />
        {[1, 4].map((i, j) => [-1, 1].map((s) => { const x = s * (2.7 + side), r = 0.5 * ring(j); return r < 0.02 ? null : <mesh key={`${i}${s}`} position={[x - (KEY_HI - STEP * 5), -4.1 - dn + pinX(i) + (s < 0 ? bob : -bob), 1.35]} scale={r / 0.5} material={clay("#2E2933")}><torusGeometry args={[0.5, 0.07, 12, 48]} /></mesh>; }))}
      </Studio>
      <Tag x={255} y={655} on={pop(t, 0.35) * (1 - ramp(t, T.they - 0.4, 0.2))} bg={MINE} size={50}>քոնը</Tag>
      <Tag x={815} y={655} on={pop(t, 1.3) * (1 - ramp(t, T.they - 0.4, 0.2))} bg={THEIRS} ink="#fff" size={50}>հարևանինը</Tag>
      <Tag x={800} y={560} on={pop(t, T.q + 0.1)} bg="#FFD43B" size={110}>?</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the case: core, cam, bolt
const Inside: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.7, 0.4, 0], h: 11.6, yaw: 0.42, pitch: 0.16 }, { at: T.ins.start, dur: 3.2, c: [0.7, 0.4, 0], h: 10.6, yaw: 0.32, pitch: 0.12 }, { at: T.goes + 0.2, dur: 1.4, c: [0.6, 0.2, -0.4], h: 10.0, yaw: 0.02, pitch: 0.03 }]);
  const turn = 0.85 * ss(T.round - 0.1, T.round + 1.0, t) + (Math.PI * 2 - 0.85) * ss(T.turn1 - 0.05, T.open1 + 0.2, t), kin = ss(T.goes - 0.1, T.goes + 0.7, t);
  return (
    <>
      <Studio view={cam} at={[0.6, 0.4, -0.6]} area={7.5} {...LIT}><Back z={-2.4} /><LockCase turn={turn} keyIn={kin} /></Studio>
      <Call p={[0.75, -0.75, -0.1]} view={cam} x={250} y={1130} on={pop(t, T.core) * (1 - ramp(t, T.turn1 + 0.5, 0.3))} bg="#BDE6D7" size={52}>միջուկ</Call>
      <Call p={[2.0 * Math.sin(Math.PI - turn), 2.0 * Math.cos(Math.PI - turn), -0.55]} view={cam} x={650} y={1130} on={pop(t, T.cam) * (1 - ramp(t, T.bolt + 0.3, 0.3))} bg="#F6A565" size={52}>լեզվակ</Call>
      <Call p={[2.9, 2.5, -0.5]} view={cam} x={620} y={400} on={pop(t, T.bolt)} bg="#C5CEDB" size={52}>սողնակ</Call>
    </>
  );
};

// ---------------------------------------------------------------- the long cut
const WIDE = { c: [1.35, 1.3, 0] as V3, h: 8.9 }, TIGHT = { c: [2.65, 1.45, 0] as V3, h: 6.7 };
const Cut: React.FC<{ view: View; children?: React.ReactNode }> = ({ view, children }) => <Studio view={view} at={[2, 1, 0]} area={7.4} {...LIT}><Back />{children}</Studio>;
const Blocked: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...TIGHT, h: 7.4, yaw: -0.3, pitch: 0.12 }, { at: T.blo.start, dur: 3.5, ...TIGHT, yaw: -0.12, pitch: 0.08 }, { at: T.spring - 0.1, dur: 2.0, c: [2.65, 2.0, 0], h: 5.9, yaw: 0.1, pitch: 0.06 }]);
  const drop = Array.from({ length: PINS }, (_, i) => { const a = T.above + 0.75 + 0.3 * i, u = clamp01((t - a) / 0.22); return ss(T.above - 0.1, T.above + 0.4, t) * (1 - u * u) + (u >= 1 ? 0.06 * Math.max(0, Math.sin((t - a - 0.22) * 16)) * Math.exp(-(t - a - 0.22) * 7) : 0); });
  const J = jerk(t, T.wont2 - 0.35, 0.05, 2);
  return (
    <>
      <Cut view={cam}><LockCut l={{ ...NO_KEY, turn: 0 }} drop={drop} line={ramp(t, T.wont2 - 0.4, 0.4) * (1 - ramp(t, T.above, 0.3))} lineColor={STOP} />
        {J > 0.001 ? <Spark at={[pinX(2), R, 0.5]} k={J / 0.05} s={1.1} /> : null}</Cut>
      <Call p={[0.25, -0.6, 0]} view={cam} x={250} y={1130} on={pop(t, T.blo.start + 0.5) * (1 - ramp(t, T.above, 0.25))} bg="#BDE6D7" size={52}>միջուկ</Call>
      <Call p={[pinX(3), 2.2, 0.25]} view={cam} x={760} y={1130} on={pop(t, T.above + 1.0) * (1 - ramp(t, T.part - 0.4, 0.25))} bg="#FFFFFF" size={52}>ձողիկ</Call>
      <Call p={[pinX(1), 3.4, 0.2]} view={cam} x={270} y={1130} on={pop(t, T.spring)} bg="#C5CEDB" size={52}>զսպանակ</Call>
    </>
  );
};
const ENDC = { c: [0, 0.75, 0] as V3, h: 6.8 };
const Across: React.FC<{ view: View; children?: React.ReactNode }> = ({ view, children }) => <Studio view={view} at={[0, 1, 0]} area={5.4} {...LIT}><Back z={-1.6} />{children}</Studio>;
const HalfIn: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...ENDC, yaw: 0.34, pitch: 0.1 }, { at: T.part - 0.1, dur: 3.4, ...ENDC, h: 5.9, c: [0, 0.7, 0], yaw: -0.05, pitch: 0.04 }]), J = jerk(t, T.there, 0.055, 4);
  return (
    <>
      <Across view={cam}><LockEnd tip={FLOOR} turn={J} ring={STOP} glow={0} />{J > 0.001 ? <Spark at={[0, R, 0.4]} k={J / 0.05} s={1.1} /> : null}</Across>
      <Call p={[0.1, 1.02, 0]} view={cam} x={230} y={900} on={pop(t, T.part + 0.3)} bg="#BDE6D7" size={52}>ներսում</Call>
      <Call p={[0.1, 1.95, 0]} view={cam} x={810} y={560} on={pop(t, T.other)} bg="#CDD2EA" size={52}>դրսում</Call>
    </>
  );
};
const Split: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...ENDC, h: 5.9, c: [0, 0.7, 0], yaw: -0.05, pitch: 0.04 }, { at: T.spl.start, dur: 3, ...ENDC, h: 5.5, c: [0, 0.7, 0], yaw: -0.2, pitch: 0.06 }, { at: T.if, dur: 2.2, ...ENDC, h: 5.7, c: [0, 0.7, 0], yaw: 0.1, pitch: 0.04 }]);
  const tip = lerp(FLOOR, R - lowL(1), ss(T.if + 0.1, T.edge + 0.1, t)), ok = t > T.edge + 0.1, turn = 0.95 * ss(T.free - 0.55, T.free + 1.3, t), g = during(t, T.pieces - 0.3, T.if, 0.3);
  return (
    <>
      <Across view={cam}><LockEnd tip={tip} turn={turn} ring={ok ? FREE : STOP} glow={g} /></Across>
      <Call p={[0.12, tip + 0.6, 0]} view={cam} x={250} y={1050} on={pop(t, T.low) * (1 - ramp(t, T.free - 0.6, 0.2))} bg={LOWER} ink="#fff" size={50}>ներքևինը</Call>
      <Call p={[0.12, tip + lowL(1) + 0.7, 0]} view={cam} x={800} y={520} on={pop(t, T.up)} bg={UPPER} ink="#fff" size={50}>վերևինը</Call>
    </>
  );
};
const Lengths: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.4, 0], h: 5.4, yaw: -0.3, pitch: 0.12 }, { at: T.len.start, dur: 4, c: [0, 0.35, 0], h: 4.7, yaw: 0.1, pitch: 0.06 }, { at: T.that - 0.5, dur: 1.2, c: [-0.5, 0.3, 0], h: 6.6, yaw: 0, pitch: 0.06 }]);
  const lift = (i: number) => { const need = R - lowL(i) - FLOOR; return need * (i === 3 ? ss(T.long + 0.3, T.long + 1.1, t) : i === 2 ? ss(T.short + 0.1, T.short + 0.9, t) : ss(T.all, T.once + 0.4, t)); };
  const kx = lerp(-7.5, 0, ss(T.that - 0.5, T.that + 0.9, t)), done = t > T.once + 0.4, X = (i: number) => pinX(i) - 2.6;
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={5} {...LIT}><Back />
        <RBox at={[0, FLOOR - 0.62, -0.75]} size={[4.3, 0.3, 1.6]} r={0.08} mat={clay("#CDD2EA")} />
        {done ? null : Array.from({ length: PINS }, (_, i) => <Seg key={i} a={[X(i), FLOOR - 0.5, -0.0]} b={[X(i), FLOOR + lift(i) - 0.02, 0]} r={0.09} mat={clay("#CDD2EA")} />)}
        {Array.from({ length: PINS }, (_, i) => <Low key={i} x={X(i)} y={FLOOR + lift(i)} L={lowL(i)} glow={(i === 3 && during(t, T.long - 0.1, T.short - 0.1) > 0.1) || (i === 2 && during(t, T.short, T.all) > 0.1) ? 0.6 : 0} />)}
        {t < T.that - 0.6 ? null : <group position={[kx - 2.6, 0, 0]}><LockKey cuts={RIGHT} color={MINE} /></group>}
        <Seg a={[-2.5, R, 0.3]} b={[2.5, R, 0.3]} r={0.045} mat={clay(FREE, { emissive: FREE, glow: 0.6 })} shadow={false} />
        {Array.from({ length: PINS }, (_, i) => { const y = FLOOR + lift(i) + lowL(i); return R - y < 0.12 ? null : <Arrow3 key={i} a={[X(i), y + 0.02, 0.3]} d={[0, R - y - 0.04, 0]} color={FREE} k={pop(t, T.diff + 0.12 * i)} r={0.04} />; })}
      </Studio>
      <Tag p={[X(3) + 0.42, 1.6, 0]} view={cam} on={pop(t, T.long + 0.4) * (1 - ramp(t, T.that - 0.3, 0.3))} size={50}>քիչ</Tag>
      <Tag p={[X(2) - 0.36, 1.6, 0]} view={cam} on={pop(t, T.short + 0.3) * (1 - ramp(t, T.that - 0.3, 0.3))} size={50}>շատ</Tag>
    </>
  );
};
const Slide: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.rig.start - 0.1) / Math.max(1.5, T.end1 + 0.7 - T.rig.start)), out = 5.7 * (1 - (0.35 * u + 0.65 * u * u * (3 - 2 * u))), l: LockS = { cuts: RIGHT, out, turn: 1.45 * ss(T.turn2 - 0.1, T.turn2 + 1.0, t) };
  const cam = shotAt(t, [{ at: 0, ...WIDE, yaw: -0.2, pitch: 0.1 }, { at: T.rig.start, dur: 3.5, ...WIDE, c: [1.6, 1.3, 0], h: 8.4, yaw: 0.02, pitch: 0.06 }, { at: T.deep - 0.2, dur: 1.4, c: [2.7, 0.9, 0], h: 5.7, yaw: 0.06, pitch: 0.08 }, { at: T.isfree - 0.2, dur: 1.4, ...WIDE, c: [1.7, 1.1, 0], h: 8.2, yaw: -0.18, pitch: 0.12 }]);
  return (
    <>
      <Cut view={cam}><LockCut l={l} line={ramp(t, T.five, Math.max(0.5, T.line - T.five + 0.3))} shut={ramp(t, T.isfree - 0.1, 0.6)} glow={[0, 0, during(t, T.high, T.five), during(t, T.deep, T.high), 0]} /></Cut>
      <Call p={[pinX(3), tipY(l, 3) - 0.05, 0.2]} view={cam} x={760} y={1130} on={pop(t, T.deep + 0.7) * (1 - ramp(t, T.isfree - 0.4, 0.25))} bg={MINE} size={50}>խոր փոս</Call>
      <Call p={[pinX(2), tipY(l, 2) - 0.05, 0.2]} view={cam} x={310} y={1130} on={pop(t, T.high + 0.5) * (1 - ramp(t, T.isfree - 0.4, 0.25))} bg={MINE} size={50}>բարձր ատամ</Call>
    </>
  );
};
const Wrong: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.wro.start - 0.2) / Math.max(1.5, T.but - T.wro.start - 0.5)), l: LockS = { cuts: WRONG, out: 5.7 * (1 - u * u * (3 - 2 * u)), turn: 0 }, J = jerk(t, T.stop - 0.1, 0.05, 4), A = jerk(t, T.wrongly, 0.05, 1);
  const cam = shotAt(t, [{ at: 0, ...WIDE, yaw: 0.14, pitch: 0.08 }, { at: T.wro.start, dur: 3.5, ...WIDE, c: [1.6, 1.3, 0], h: 8.4, yaw: 0, pitch: 0.06 }, { at: T.but - 0.1, dur: 1.2, c: [2.65, 0.95, 0], h: 5.7, yaw: -0.05, pitch: 0.07 }]);
  return (
    <>
      <Cut view={cam}><LockCut l={l} keyColor={THEIRS} line={ramp(t, T.but - 0.2, 0.5)} lineColor={STOP} glow={[0, during(t, T.much - 0.4, T.few), 0, 0, during(t, T.few, T.enough)]} />
        {[1, 4].map((i) => J + A > 0.001 ? <Spark key={i} at={[pinX(i), R, 0.5]} k={(J + A) / 0.05} s={0.9} /> : null)}</Cut>
      <Call p={[pinX(1), gapY(l, 1) - 0.1, 0.25]} view={cam} x={270} y={1130} on={pop(t, T.much)} bg={LOWER} ink="#fff" size={52}>շատ</Call>
      <Call p={[pinX(4), gapY(l, 4) + 0.15, 0.25]} view={cam} x={780} y={1130} on={pop(t, T.few + 0.3)} bg={UPPER} ink="#fff" size={52}>քիչ</Call>
    </>
  );
};

// ---------------------------------------------------------------- how many keys
const Count: React.FC<ShotP> = ({ t, T }) => {
  const many = t > T.teeth - 0.05, d = Math.min(9, Math.max(0, Math.floor((t - T.depths) / 0.2))), cuts = [4, d, 8, 3, 5];
  if (!many) {
    const cam = shotAt(t, [{ at: 0, c: [1.7, 0.1, 0], h: 5.2, yaw: -0.15, pitch: 0.06 }, { at: T.cou.start, dur: 2, c: [1.9, 0.15, 0], h: 3.0, yaw: 0, pitch: 0.02 }, { at: T.half - 0.1, dur: 1.2, c: [1.9, 0.1, 0], h: 2.4, yaw: 0, pitch: 0.02 }]);
    return (
      <>
        <Studio view={cam} at={[1.5, 0, 0]} area={5} {...LIT}><Back z={-0.8} />
          <LockKey cuts={cuts} color={MINE} />
          {Array.from({ length: 10 }, (_, j) => t < T.depths + 0.2 * j ? null : <Seg key={j} a={[pinX(1) - 0.14, KEY_HI - STEP * j, 0.2]} b={[2.45, KEY_HI - STEP * j, 0.2]} r={j === d ? 0.017 : 0.008} mat={clay(j === d ? LOWER : "#2E2933")} shadow={false} />)}
        </Studio>
        {Array.from({ length: 10 }, (_, j) => <Num key={j} p={[2.55, KEY_HI - STEP * j, 0.2]} view={cam} on={ramp(t, T.depths + 0.2 * j, 0.1)} size={30} color={j === d ? LOWER : "#2E2933"}>{j + 1}</Num>)}
        <Tag x={400} y={440} on={pop(t, T.half + 0.4)} size={50}>1 քայլը ≈ 0.4 մմ</Tag>
      </>
    );
  }
  const k = clamp01((t - T.teeth) / Math.max(0.6, T.n + 1.2 - T.teeth)), cam = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 15, yaw: 0, pitch: 0.5 }, { at: T.teeth, dur: T.real - T.teeth + 3, c: [0, 0, -4], h: 24, yaw: 0.12, pitch: 0.62 }]);
  const groups = Array.from({ length: 6 }, (_, g) => Array.from({ length: 18 * 26 }, (_, i) => i).filter((i) => i % 6 === g));
  const q = new THREE.Quaternion(), M = (i: number) => { const c = i % 18, r = Math.floor(i / 18), at: V3 = [(c - 8.5) * 3.4, 0, 9 - r * 9.2], far = Math.hypot(at[0], at[2]) / 80, s = clamp01((k - far * 0.9) / 0.1); q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, Math.PI / 2, "YXZ")); return new THREE.Matrix4().compose(new THREE.Vector3(...at), q, new THREE.Vector3(s, s, s).addScalar(1e-4)); };
  return (
    <>
      <Studio view={cam} at={[0, 0, -2]} area={18} floor={false} light={2.4} keyDir={[-6, 14, 8]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.27, 0]} receiveShadow><planeGeometry args={[600, 600]} /><meshStandardMaterial color="#EFE4F4" roughness={0.9} /></mesh>
        {groups.map((g, j) => <Inst key={j} geo={keyGeo(Array.from({ length: 5 }, (_, i) => Math.floor(rnd(`509|${j}|${i}`, 0, 8))))} mat={gloss([MINE, "#F48FB4", "#7FB4F2", "#8ED3BD", "#F5A56B", "#B79AEA"][j])} ms={g.map(M)} shadow />)}
      </Studio>
      <Tag x={540} y={268} on={pop(t, T.teeth + 0.1)} size={50}>{["10", "10 × 10", "10 × 10 × 10", "10 × 10 × 10 × 10", "10 × 10 × 10 × 10 × 10"][Math.min(4, Math.max(0, Math.floor((t - T.teeth - 0.1) / Math.max(0.12, (T.makes - T.teeth) / 5))))]}</Tag>
      <Tag x={540} y={398} on={pop(t, T.n)} bg="#FFD43B" size={76}>= 100 000</Tag>
    </>
  );
};

// ---------------------------------------------------------------- people at the door (metres)
const HOST: ToyLook = { top: "#1E9C8C", legs: "#4A5578", shoes: "#FFFFFF", hair: "#4A3428", style: "curly", logo: true }, NEIGH: ToyLook = { skin: "#EDB98F", top: THEIRS, legs: "#5B5570", shoes: "#FFFFFF", hair: "#6B4A34", style: "bob", logo: false };
const AtDoor: React.FC<{ t: number; view: View; who?: "me" | "neighbour"; open?: number; jig?: number; pull?: number; face?: object }> = ({ t, view, who = "me", open = 0, jig = 0, pull = 0, face = { smile: 0.7 } }) => {
  const px = 0.2, pz = 0.62, hx = 0.36, hz = 0.19 + 0.02 * jig + 0.03 * pull, step = 0.55 * ss(0.35, 1, open), P: V3 = [px - 0.1 * step, 0, pz - step];
  const hand: V3 = [-(hx - px) - 0.01, 1.0 + 0.012 * jig, pz - hz - 0.05];
  return (
    <Studio view={view} at={[0, 0.9, 0.2]} area={2.6} keyDir={[3.4, 5.5, 4.6]}>
      <RBox at={[-2.0, 1.4, -0.06]} size={[3.0, 3.4, 0.12]} r={0.01} mat={clay("#F8EBDB", { rough: 0.9 })} />
      <RBox at={[2.0, 1.4, -0.06]} size={[3.0, 3.4, 0.12]} r={0.01} mat={clay("#F8EBDB", { rough: 0.9 })} />
      <RBox at={[0, 2.65, -0.06]} size={[1.1, 0.95, 0.12]} r={0.01} mat={clay("#F8EBDB", { rough: 0.9 })} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#DDBF9C" roughness={0.9} /></mesh>
      <RBox at={[0, 1.2, -1.6]} size={[4, 3, 0.1]} r={0.02} mat={clay("#FFE3A3", { emissive: "#FFD98A", glow: 0.35 })} />
      {[[-0.5, 1.06, 0.08, 2.14], [0.5, 1.06, 0.08, 2.14], [0, 2.13, 1.08, 0.08]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, -0.02]} size={[w, h, 0.2]} r={0.015} mat={clay("#FFFFFF", { rough: 0.6 })} />)}
      <group position={[-0.455, 0.02, 0]} rotation={[0, 1.25 * open, 0]}>
        <RBox at={[0.455, 1.02, 0]} size={[0.9, 2.04, 0.07]} r={0.012} mat={clay(DOORC, { rough: 0.7 })} />
        {[0.55, 1.5].map((y) => <RBox key={y} at={[0.4, y, 0.036]} size={[0.56, y > 1 ? 0.75 : 0.62, 0.02]} r={0.01} mat={clay("#86BCE0", { rough: 0.7 })} />)}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0.815, 0.98, 0.045]} material={metal("#C9CEDA")}><cylinderGeometry args={[0.036, 0.04, 0.02, 32]} /></mesh>
        <Seg a={[0.815, 1.12, 0.07]} b={[0.68, 1.12, 0.08]} r={0.013} mat={metal("#C9CEDA")} /><Seg a={[0.815, 1.12, 0.03]} b={[0.815, 1.12, 0.07]} r={0.013} mat={metal("#C9CEDA")} />
        <group position={[0.815, 0.98, 0.06 + 0.03 * pull * 0.2]} rotation={[0, 0, 0.12 * jig + 0.5 * pull]}><group rotation={[0, Math.PI / 2, 0]} scale={0.022}><LockKey cuts={RIGHT} color={who === "me" ? MINE : THEIRS} /></group></group>
      </group>
      <Person at={P} yaw={Math.PI} look={who === "me" ? HOST : NEIGH}
        pose={{ lean: 0.05 - 0.12 * pull, feet: [{ p: [-0.1, 0, 0.03] }, { p: [0.1, 0, -0.08] }], arms: [open > 0.3 ? { swing: 0.5, bend: 0.3, out: 0.1 } : { to: hand, pole: [-1, -0.6, -0.2] }, { swing: 0.1 * Math.sin(t * 2), bend: 0.35, out: 0.14 }], head: { yaw: -0.55 + 0.05 * jig, pitch: 0.06 }, face }}
        hands={[open > 0.3 ? null : { i: 0, dir: [0, -0.1, 1], up: [-1, 0.3, 0], pose: "open" }]} />
    </Studio>
  );
};
const HOME: { c: V3; h: number; yaw: number; pitch: number } = { c: [0.15, 1.0, 0.25], h: 2.6, yaw: 0.8, pitch: 0.1 };
const OpenDoor: React.FC<{ t: number; a: number; from: number; h?: number }> = ({ t, a, from, h = 2.45 }) => { const cam = shotAt(t, [{ at: 0, ...HOME, h: h + 0.12 }, { at: from, dur: 3, ...HOME, h, yaw: 0.68 }]); return <AtDoor t={t} view={cam} open={ss(a, a + 0.9, t)} face={{ smile: 0.95 }} />; };
const RightDoor: React.FC<ShotP> = ({ t, T }) => <OpenDoor t={t} a={T.door2} from={T.door2 - 0.2} h={2.1} />;
const LastDoor: React.FC<ShotP> = ({ t, T }) => <OpenDoor t={t} a={T.door5} from={T.door5 - 0.2} />;
const Neighbour: React.FC<ShotP> = ({ t, T }) => { const cam = shotAt(t, [{ at: 0, ...HOME, h: 2.3 }, { at: T.stop - 0.3, dur: 3, ...HOME, h: 2.15, yaw: 0.72 }]); return <AtDoor t={t} view={cam} who="neighbour" jig={Math.sin(t * 22) * during(t, T.stop, T.wro.end + 0.6, 0.15)} face={{ smile: -0.6, worry: 0.8, sweat: t * 0.7 }} />; };
const Pull: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...HOME, h: 2.5, yaw: 0.9 }, { at: T.stu.start, dur: 4.5, ...HOME, c: [0.22, 1.02, 0.25], h: 1.9, yaw: 0.74 }]), p = ramp(t, T.try + 0.2, 0.5), tug = Math.max(0, Math.sin((t - T.pull) * 9)) * during(t, T.pull, T.out, 0.15);
  return <AtDoor t={t} view={cam} pull={0.25 * p + 0.75 * tug} face={{ smile: 0.3 - 0.8 * tug, worry: tug, open: 0.2 * tug }} />;
};
// ---------------------------------------------------------------- the turned key stays
const Held: React.FC<ShotP> = ({ t, T }) => {
  const tug = Math.max(0, Math.sin((t - T.out) * 8)), cam = shotAt(t, [{ at: 0, ...WIDE, h: 8.6, yaw: -0.3, pitch: 0.16 }, { at: T.out, dur: 3, ...WIDE, h: 8.2, c: [1.6, 1.1, 0], yaw: -0.16, pitch: 0.12 }]);
  return <><Cut view={cam}><LockCut l={{ cuts: RIGHT, out: 0.05 * tug, turn: 0.95 }} shut={1} glow={[1, 1, 1, 1, 1].map(() => 0.5 * tug)} /><Arrow3 a={[-0.9, -1.55, 0.6]} d={[-1.4, 0, 0]} color={STOP} k={0.7 + 0.3 * tug} r={0.1} /></Cut></>;
};
const Wall: React.FC<ShotP> = ({ t, T }) => {
  const back = ss(T.back - 0.05, T.back + 0.7, t), turn = 0.95 * (1 - back), tug = Math.max(0, Math.sin((t - T.but3) * 8)) * (1 - ramp(t, T.back - 0.2, 0.15)), base = R - lowL(1);
  const cam = shotAt(t, [{ at: 0, ...ENDC, h: 5.8, c: [0, 0.7, 0], yaw: 0.12, pitch: 0.05 }, { at: T.but3, dur: 2.5, ...ENDC, h: 5.5, c: [0.1, 0.7, 0], yaw: -0.02, pitch: 0.03 }]);
  const hit: V3 = [R * Math.sin(turn), R * Math.cos(turn), 0.1];
  return (
    <>
      <Across view={cam}><LockEnd tip={base + 0.03 * tug} blade={base + 0.03 * tug} turn={turn} ring={turn < 0.05 ? FREE : null} />{tug > 0.1 && turn > 0.1 ? <Spark at={hit} k={tug} s={0.7} /> : null}</Across>
      <Call p={[1.5 * Math.sin(0.95), 1.5 * Math.cos(0.95), 0.05]} view={cam} x={800} y={520} on={pop(t, T.wall - 0.15) * (1 - ramp(t, T.back, 0.2))} bg="#CDD2EA" size={54}>պատ</Call>
    </>
  );
};
const ComesOut: React.FC<ShotP> = ({ t, T }) => {
  const a = T.loose - 0.55, u = clamp01((t - a) / 1.7), cam = shotAt(t, [{ at: 0, ...WIDE, c: [1.6, 1.3, 0], h: 8.4, yaw: 0, pitch: 0.06 }, { at: a, dur: 2, ...WIDE, c: [1.2, 1.3, 0], h: 8.8, yaw: -0.1, pitch: 0.08 }]);
  return <Cut view={cam}><LockCut l={{ cuts: RIGHT, out: 5.9 * u * u * (3 - 2 * u), turn: 0 }} line={1 - ramp(t, a, 0.3)} /></Cut>;
};
const Flip: React.FC<ShotP> = ({ t, T }) => {
  const k = ss(T.under - 0.6, T.under + 1.1, t), cam = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 9.4, yaw: 0.06, pitch: 0.05 }, { at: T.same, dur: 4, c: [0, 0, 0], h: 8.7, yaw: -0.14, pitch: 0.06 }]);
  const turnK = ss(T.no - 0.1, T.no + 1.6, t);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={7} {...LIT}><Back />
        <group rotation={[0, 0, -Math.PI * k]}><group position={[-1.3, -1.35, 0]}><LockCut l={{ cuts: RIGHT, out: 0, turn: 1.45 * turnK }} line={1} shut={ramp(t, T.no - 0.6, 0.5)} /></group></group>
      </Studio>
      <Tag x={540} y={268} on={pop(t, T.old)} bg="#FFD43B" size={64}>1861 թ.</Tag>
    </>
  );
};
const Close: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.clo.start) / Math.max(1.2, T.gap5 - T.clo.start - 0.1)), cam = shotAt(t, [{ at: 0, ...WIDE, c: [1.6, 1.3, 0], h: 8.4, yaw: 0.1, pitch: 0.07 }, { at: T.gap5 - 0.4, dur: 1.6, c: [1.75, 1.45, 0], h: 7.6, yaw: 0, pitch: 0.05 }]);
  return <Cut view={cam}><LockCut l={{ cuts: RIGHT, out: 5.7 * (1 - u * u * (3 - 2 * u)), turn: 0 }} line={ramp(t, T.gap5, Math.max(0.5, T.line5 - T.gap5 + 0.2))} glow={Array(5).fill(during(t, T.gap5, T.door5, 0.3) * 0.5)} /></Cut>;
};

const HOOK = "Կողպեքը որտեղի՞ց գիտի,|որ բանալին քոնն է", LAST = "5 արանք,|մի գիծ";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.ins.start - 0.05, Inside], [T.blo.start - 0.05, Blocked], [T.part - 0.1, HalfIn], [T.spl.start - 0.05, Split], [T.len.start - 0.05, Lengths], [T.rig.start - 0.05, Slide], [T.door2 - 0.2, RightDoor],
    [T.wro.start - 0.05, Wrong], [T.stop + 0.35, Neighbour], [T.cou.start - 0.05, Count], [T.teeth - 0.05, Count], [T.stu.start - 0.05, Pull], [T.out - 0.1, Held], [T.but3 - 0.1, Wall], [T.loose - 0.55, ComesOut], [T.fli.start - 0.05, Flip], [T.clo.start - 0.05, Close], [T.door5 - 0.2, LastDoor], [end + 0.25, Hook]];
  const smoothCut = [T.spl.start - 0.05]; // the same picture goes on
  const dip = Math.max(...plan.slice(1).filter(([c]) => !smoothCut.includes(c)).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1];
  return (
    <>
      <Sh key={shot} t={shot === plan.length - 1 ? 0 : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#F3EEFA", opacity: clamp01(dip) }} />
      {t < T.ins.start ? <Title text={HOOK} on={1 - ramp(t, T.ins.start - 0.35, 0.3)} size={68} /> : null}
      {t > T.gap5 - 0.1 && t < end + 0.3 ? <Title text={LAST} on={ramp(t, T.gap5, 0.4) * (1 - ramp(t, end, 0.25))} size={84} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={68} /> : null}
      <EndRoom t={t} from={end} />
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.they, name: "swish" }, { t: T.wont - 0.2, name: "thud" }, { t: T.two + 0.35, name: "pop" }, { t: T.goes + 0.3, name: "swish" }, { t: T.cam, name: "pop" }, { t: T.open1, name: "click", gain: 0.5 },
    ...Array.from({ length: PINS }, (_, i): Cue => ({ t: T.above + 0.95 + 0.3 * i, name: "tick" })), { t: T.there, name: "thud" }, { t: T.edge + 0.1, name: "ding" }, { t: T.long + 0.3, name: "pluck1" }, { t: T.short + 0.1, name: "pluck2" }, { t: T.once + 0.3, name: "pluck3" },
    { t: T.rig.start + 0.3, name: "swish" }, { t: T.line, name: "ding" }, { t: T.door2, name: "click", gain: 0.5 }, { t: T.much, name: "pop" }, { t: T.few + 0.3, name: "pop" }, { t: T.stop, name: "thud" },
    { t: T.half + 0.4, name: "tick" }, { t: T.teeth, name: "whoosh" }, { t: T.n, name: "chime" }, { t: T.pull, name: "thud" }, { t: T.wall, name: "thud" }, { t: T.back + 0.6, name: "click", gain: 0.5 }, { t: T.under, name: "whoosh" }, { t: T.line5, name: "ding" }, { t: T.door5, name: "click", gain: 0.5 },
  ];
};
export const DOOR_LOCK: StudioDef = { id: "DoorLock3D", short: "door_lock", page: ["#F6F2FC", "#CFC4E6"], raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
