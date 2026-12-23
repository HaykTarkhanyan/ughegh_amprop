// blind_spot: a patch of the eye that senses no light, tested on the viewer's own screen (03_shorts/blind_spot: script, PLAN.md). 3D studio (DECISIONS #77);
// replaces the Manim scene of v4.
//   hook      an eyeball looks at us and turns: on its back, where the nerve leaves, the patch
//   setup     somebody holds the phone at arm's length, in Yerevan or far away; then the mirror: your right eye shut, the left one on the cross
//   notice    do not look for the dot; nearer and farther
//   anatomy   the eye opens: a wall of cells, a thread from each, one exit without cells; the dot's ray lands on it
//   filling   what one eye misses the other one sees; with one eye shut the brain paints the gap
//   line      the second test; doubt: behind the painted wall there is somebody the brain knows nothing of
// The test strip is no animation: dot and cross stand 750 px apart (x 165 and 915), the same in every frame, and are never dimmed or erased. From «Հեռախոսը» in
// `showcase` and from «մոտեցրո՛ւ» in `line_test` to the end of the pause the whole picture stands still, so that nothing pulls the eye and a paused frame is a test.
// The face is a mirror: the viewer's right eye is on the right. Colours: teal = cells that sense light, yellow = their signals, pink = the blind spot.
// The spot lies at 26 degrees in the drawn eye, wider than the real ~15, so that it can be seen (the source card says «սխեմա»).
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { PAPER, clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, H, INKY, Puff, RBox, Seg, Studio, Swarm, Tag, Tube, W, clay, curveAt, gloss, metal, screenOf, shotAt } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Beam, EyePerson, aimEyes, cap, eyeAt, headOf } from "./parts/eyes";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import { Inst, ball1, stretched } from "./parts/air";
import { Peep } from "./parts/peep";
import { Call } from "./parts/labels";
import { Plate, plate } from "./parts/rail";
import { Ararat } from "./parts/winter";
import { once } from "./parts/merge";
import RAW from "../data/blind_spot.json";

const CELL = "#1E9C8C", SIG = "#F7B500", BLIND = PAPER.pink, INK = "#2E2933", BAD = "#D7263D";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };

const times = (S: Timeline) => ({
  zero: S.at("hook", "լույս"), setup: S.beat("local_setup"), away: S.at("local_setup", "հեռու"), dot: S.at("local_setup", "Ձախում"), cross: S.at("local_setup", "աջում"), hold: S.at("local_setup", "պահի՛ր"), level: S.at("local_setup", "բարձրությամբ"), arm: S.at("local_setup", "պարզած"),
  show: S.beat("showcase"), shut: S.at("showcase", "Փակի՛ր"), left: S.at("showcase", "Ձախ"), look: S.at("showcase", "միայն"), freeze: S.at("showcase", "Հեռախոսը"),
  notice: S.beat("notice"), dont: S.at("notice", "մի՛"), keep: S.at("notice", "Շարունակի՛ր"), dist: S.at("notice", "Հեռավորությունը"), again: S.at("notice", "երևալ"), screen: S.at("notice", "էկրանից"), marks: S.at("notice", "նշանների"), you: S.at("notice", "քեզնից"),
  ana: S.beat("anatomy"), retina: S.at("anatomy", "ցանցաթաղանթն"), cells: S.at("anatomy", "բջիջներով"), signal: S.at("anatomy", "ազդանշանը"), threads: S.at("anatomy", "թելերով"), brain: S.at("anatomy", "ուղեղ"), all: S.at("anatomy", "Բոլոր"), one: S.at("anatomy", "մեկ"), out: S.at("anatomy", "դուրս"), there: S.at("anatomy", "Հենց"), none: S.at("anatomy", "չկան"), spot: S.at("anatomy", "կույր"), ifDot: S.at("anatomy", "Եթե"), falls: S.at("anatomy", "ընկնում"), unseen: S.at("anatomy", "չես"),
  fill: S.beat("filling"), hole: S.at("filling", "անցք", 0), two: S.at("filling", "Երկու"), diff: S.at("filling", "տարբեր"), missed: S.at("filling", "մեկի"), sees: S.at("filling", "տեսնում", 1), but: S.at("filling", "Բայց"), closed: S.at("filling", "փակ"), noHole: S.at("filling", "չտեսար"), paint: S.at("filling", "Ուղեղդ"), filled: S.at("filling", "լրացրեց"),
  line: S.beat("line_test"), draw: S.at("line_test", "գիծ", 0), shut2: S.at("line_test", "փակի՛ր"), look2: S.at("line_test", "նայի՛ր"), freeze2: S.at("line_test", "մոտեցրո՛ւ"),
  doubt: S.beat("doubt"), dunno: S.at("doubt", "չգիտի"), what: S.at("doubt", "իրականում"), goesOn: S.at("doubt", "շարունակում"), nosig: S.at("doubt", "ոչ"), take: S.beat("takeaway"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the test strip: flat, fixed, exact
const STRIP = { y: 470, dot: 165, cross: 915 };
const Strip: React.FC<{ line?: number }> = ({ line = 0 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <rect x={92} y={STRIP.y - 92} width={896} height={184} rx={30} fill="#5b4636" opacity={0.16} transform="translate(0 9)" />
    <rect x={92} y={STRIP.y - 92} width={896} height={184} rx={30} fill="#FFFFFF" stroke="#D9CFC4" strokeWidth={4} />
    {line > 0.001 ? <line x1={112} x2={lerp(112, 968, clamp01(line))} y1={STRIP.y} y2={STRIP.y} stroke={INK} strokeWidth={9} strokeLinecap="round" /> : null}
    <circle cx={STRIP.dot} cy={STRIP.y} r={24} fill={INK} />
    <g stroke={INK} strokeWidth={12} strokeLinecap="round"><line x1={STRIP.cross - 25} x2={STRIP.cross + 25} y1={STRIP.y} y2={STRIP.y} /><line x1={STRIP.cross} x2={STRIP.cross} y1={STRIP.y - 25} y2={STRIP.y + 25} /></g>
  </svg>
);
// under the strip the picture's middle is at y 850, 110 px lower than the camera's own
const low = (c: V3, h: number): V3 => [c[0], c[1] + (110 * h) / 800, c[2]];
const head = (x: number, h: number, z = 0): V3 => [x, 1.87 - (128 * h) / 800, z]; // the top of the hair (1.87 m) lands at y 612

// ================================================================ the whole eyeball (looks to +z), its nerve and the patch on its back
const NERVE: V3[] = [[0.3, 0.02, -0.88], [0.42, 0.03, -1.25], [0.62, 0.02, -1.6], [0.98, -0.02, -1.95]];
const Eyeball: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <group>
    <Ball at={[0, 0, 0]} r={1} mat={gloss("#FFFFFF", { rough: 0.2, coat: 1, env: 0.7 })} />
    <mesh geometry={cap(1.012, 0.53)} material={gloss("#4A2C14", { coat: 1 })} />
    <mesh geometry={cap(1.02, 0.475)} material={gloss("#A8672F", { coat: 1, emissive: "#A8672F", glow: 0.12 })} />
    <mesh geometry={cap(1.028, 0.24)} material={gloss("#14111A", { rough: 0.08, coat: 1 })} />
    <Ball at={[0.24, 0.3, 0.97]} r={0.1} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} shadow={false} />
    {Array.from({ length: 9 }, (_, i) => { const a = 0.4 + i * 0.7, b = 0.16 * Math.sin(i * 5); const p = (k: number): V3 => { const th = lerp(2.6, 1.55 + 0.3 * random(`v${i}`), k), f = a + b * Math.sin(k * 7); return [1.003 * Math.sin(th) * Math.cos(f), 1.003 * Math.sin(th) * Math.sin(f), 1.003 * Math.cos(th)]; }; return <Tube key={i} name={`bs-vein${i}`} pts={[0, 0.25, 0.5, 0.75, 1].map(p)} r={0.012} mat={clay("#E88A8A", { rough: 0.6 })} shadow={false} />; })}
    <Tube name="bs-nerve" pts={NERVE} r={0.17} mat={clay("#FFE08A", { rough: 0.5 })} />
    <mesh position={[0.285, 0.02, -0.955]} rotation={[0, 0.29, 0]} material={clay(BLIND, { rough: 0.4, emissive: BLIND, glow: Math.round(glow * 8) / 8 })}><torusGeometry args={[0.25, 0.085, 16, 48]} /></mesh>
  </group>
);
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.zero + 0.55) / 1.05), h = 3.2;
  const cam = shotAt(t, [{ at: 0, c: low([0, 0, 0], h), h, yaw: 0.12, pitch: 0.1 }]);
  return <><Studio view={cam} at={[0, 0, 0]} area={2.6} floor={false}><group rotation={[0.1 * k, 3.12 * k - 0.12 + 0.08 * Math.sin(t * 5) * (1 - k), 0]}><Eyeball glow={k * (0.7 + 0.3 * Math.sin(t * 7))} /></group></Studio><Strip /></>;
};

// ================================================================ somebody with a phone
const Phone: React.FC<{ at: V3; s?: number; yaw?: number; w?: number; h?: number }> = ({ at, s = 1, yaw = 0, w = 0.15, h = 0.3 }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    <RBox at={[0, 0, 0]} size={[w, h, 0.018]} r={0.016} mat={gloss("#2E2933")} />
    <RBox at={[0, 0, 0.0085]} size={[w - 0.026, h - 0.036, 0.004]} r={0.0015} mat={clay("#CFE3F2", { emissive: "#CFE3F2", glow: 0.3 })} shadow={false} />
    <RBox at={[0, h * 0.17, 0.0115]} size={[w - 0.036, h * 0.13, 0.002]} r={0.0008} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.4 })} shadow={false} />
    <Ball at={[-w * 0.3, h * 0.17, 0.0135]} r={[0.0075, 0.0075, 0.002]} mat={clay(INK)} shadow={false} />
    <RBox at={[w * 0.3, h * 0.17, 0.0135]} size={[0.018, 0.0048, 0.002]} r={0.0008} mat={clay(INK)} shadow={false} /><RBox at={[w * 0.3, h * 0.17, 0.0135]} size={[0.0048, 0.018, 0.002]} r={0.0008} mat={clay(INK)} shadow={false} />
  </group>
);
// the person looks to +x; reach 0 (at the chest) .. 1 (arm straight, eye height). Everything in the person's own frame, then turned
const holdPhone = (up: number, reach: number, face: ToyPose["face"]): ToyPose => ({ twist: 0.3 * up, head: { yaw: -0.3 * up, pitch: 0.25 * (1 - up) }, face, arms: [{ to: [lerp(-0.1, -0.03, up), lerp(1.02, 1.47, up), lerp(0.26, lerp(0.2, 0.5, reach), up)], pole: [-1, -0.8, -0.1] }, { swing: 0.02, bend: 0.2 }] });
const WithPhone: React.FC<{ up: number; reach: number; shut?: number; face?: ToyPose["face"]; beam?: number; beamTo?: "cross" | "dot"; yaw?: number; children?: React.ReactNode }> = ({ up, reach, shut = 0, face = { smile: 0.5 }, beam = 0, beamTo = "cross", yaw = Math.PI / 2, children }) => {
  const pose = holdPhone(up, reach, face), w = wrists(pose, [0, 0, 0], 0)[0], ph: V3 = [w.c[0] + 0.01, w.c[1] + 0.12, w.c[2] + 0.035], m = headOf([0, 0, 0], 0, pose);
  // the phone faces the person: its right (the cross) is the person's right, at x < 0
  const mark: V3 = [ph[0] + (beamTo === "cross" ? -0.045 : 0.045), ph[1] + 0.05, ph[2] - 0.012], e = aimEyes(m, up > 0.5 ? mark : [ph[0], ph[1], ph[2]]);
  return (
    <group rotation={[0, yaw, 0]}>
      <EyePerson look={HERO} pose={pose} eyes={{ ...e, cross: 0.1, each: [1 - shut, 1] }} />
      <Phone at={ph} yaw={Math.PI} />
      <Hand at={w.c} q={aimHand([0.15, 1, 0.1], [0, -0.1, 1])} pose="open" /><Cuff at={w.e} dir={w.d} color={INKY.teal} />
      {beam > 0.02 ? <Beam a={eyeAt(m, 1, 0.055)} b={mark} k={beam} r={0.0065} color={beamTo === "cross" ? SIG : BAD} /> : null}
      {children}
    </group>
  );
};
const HERE: React.FC = () => <group><Ararat at={[-0.05, -0.05, 0]} s={0.05} />{[[-1.0, 0.62, "#E6AE9E"], [-0.72, 0.5, "#DB9583"], [0.95, 0.56, "#EBBBA8"]].map(([x, h, c], i) => <group key={i} position={[x as number, 0, 0.16]}><RBox at={[0, (h as number) / 2, 0]} size={[0.26, h as number, 0.16]} r={0.012} mat={clay(c as string)} />{[0, 1, 2].map((j) => [-0.06, 0.06].map((q) => <RBox key={`${j}${q}`} at={[q, 0.12 + 0.14 * j, 0.082]} size={[0.055, 0.08, 0.006]} r={0.002} mat={clay("#FFE9B0")} shadow={false} />))}</group>)}</group>;
const FARAWAY: React.FC = () => <group><mesh position={[-0.5, 0.42, 0]} rotation={[0, Math.PI / 4, 0]} material={clay("#E8C77E")} castShadow><coneGeometry args={[0.66, 0.84, 4]} /></mesh><mesh position={[0.2, 0.26, 0.05]} rotation={[0, Math.PI / 4, 0]} material={clay("#DDB868")} castShadow><coneGeometry args={[0.42, 0.52, 4]} /></mesh><Tube name="bs-palm" pts={[[0.86, 0, 0.1], [0.9, 0.35, 0.1], [0.84, 0.72, 0.1]]} r={0.04} mat={clay("#A87B50")} />{Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return <Tube key={i} name={`bs-leaf${i}`} pts={[[0.84, 0.72, 0.1], [0.84 + 0.2 * Math.cos(a), 0.83, 0.1 + 0.2 * Math.sin(a)], [0.84 + 0.38 * Math.cos(a), 0.66, 0.1 + 0.38 * Math.sin(a)]]} r={0.028} mat={clay("#5FA04A")} />; })}</group>;
const Setup: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.hold) / 0.9), reach = lerp(0.35, 1, smooth((t - T.arm + 0.2) / 0.8)), h0 = 1.75, h1 = 1.3, turn = Math.PI * smooth((t - T.away + 0.3) / 0.7), back = 1 - smooth((t - T.dot + 0.4) / 0.6);
  const cam = shotAt(t, [{ at: 0, c: head(0.16, h0), h: h0, yaw: 0.3, pitch: 0.06 }, { at: T.dot - 0.3, dur: 3.4, c: head(0.2, h1 + 0.1), h: h1 + 0.1, yaw: 0.52 }, { at: T.hold - 0.2, dur: 4.5, c: head(0.28, h1), h: h1, yaw: 0.36 }]);
  const lab = (a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.25)), a0 = screenOf([0.24, 1.36, 0.05], cam), a1 = screenOf([0.24 + 0.33 * reach + 0.02, 1.36, 0.05], cam);
  return (
    <>
      <Studio view={cam} at={[0.1, 1, 0]} area={2.4}>
        <group position={[0.2, 0.62 - 1.4 * (1 - back), -1.0]} rotation={[0, turn, 0]} scale={1.15}>{Math.cos(turn) > 0 ? <group position={[0, 0, 0.05]}><HERE /></group> : <group rotation={[0, Math.PI, 0]} position={[0, 0, -0.05]}><FARAWAY /></group>}<mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} material={clay("#EADBC6")} castShadow><cylinderGeometry args={[0.001, 0.001, 0.01, 8]} /></mesh></group>
        {back > 0.02 ? <mesh position={[0.2, 0.58 - 1.4 * (1 - back), -1.0]} material={clay("#F0E2CC")} receiveShadow><cylinderGeometry args={[1.42, 1.42, 0.06, 64]} /></mesh> : null}
        <WithPhone up={up} reach={reach} beam={smooth((t - T.level + 0.2) / 0.6)} />
      </Studio>
      <Strip />
      <Tag x={STRIP.dot + 50} y={318} on={lab(T.dot + 0.5, T.hold - 0.2)} size={52}>կետը</Tag>
      <Tag x={STRIP.cross - 50} y={318} on={lab(T.cross + 0.3, T.hold - 0.2)} size={52}>խաչը</Tag>
      {t > T.arm - 0.2 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: ramp(t, T.arm, 0.3) }}><g stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none"><path d={`M ${a0.x} ${a0.y + 60} L ${a1.x} ${a1.y + 60} M ${a0.x + 18} ${a0.y + 42} L ${a0.x} ${a0.y + 60} L ${a0.x + 18} ${a0.y + 78} M ${a1.x - 18} ${a1.y + 42} L ${a1.x} ${a1.y + 60} L ${a1.x - 18} ${a1.y + 78}`} /></g></svg> : null}
      <Tag x={(a0.x + a1.x) / 2 + 40} y={a0.y + 140} on={pop(t, T.arm + 0.1)} size={48}>պարզած ձեռք</Tag>
    </>
  );
};

// ================================================================ the mirror: your right eye is on the right
const Mirror: React.FC<{ t: number; shut: number; look: number; stop: number }> = ({ t: now, shut, look, stop }) => {
  const t = Math.min(now, stop); // the whole picture stands still while the viewer tests
  const k = smooth((t - shut) / 0.55), g = smooth((t - look + 0.1) / 0.45), h = 1.3;
  const cam = shotAt(t, [{ at: 0, c: low([0, 1.505, 0], h), h, yaw: -0.08, pitch: 0.03 }, { at: shut - 0.6, dur: Math.max(0.5, stop - shut + 0.5), c: low([0, 1.505, 0], h - 0.04), h: h - 0.04, yaw: 0.02 }]);
  const pose: ToyPose = { arms: [{ swing: 0, bend: 0.2 }, { to: [lerp(0.3, 0.165, k), lerp(0.95, 1.4, k), lerp(0.1, 0.27, k)], pole: [1, -0.9, -0.2] }], face: { smile: 0.4, brow: 0.2 } };
  const w = wrists(pose, [0, 0, 0], 0)[1];
  return (
    <>
      <Studio view={cam} at={[0, 1.4, 0]} area={1.3} floor={false}>
        <mesh position={[0, 1.52, -0.32]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#CFE6F2", { rough: 0.12, coat: 1 })} receiveShadow><cylinderGeometry args={[0.43, 0.43, 0.02, 72]} /></mesh>
        <mesh position={[0, 1.52, -0.3]} material={metal("#D2A64C")} castShadow><torusGeometry args={[0.45, 0.034, 18, 90]} /></mesh>
        <EyePerson look={HERO} pose={pose} eyes={{ each: [1, 1 - ramp(t, shut + 0.05, 0.25)], yaw: 0.46 * g, pitch: 0.36 * g }} />
        <Hand at={w.c} q={aimHand([lerp(0.3, -0.42, k), 1, lerp(0.5, -0.05, k)], [0.15, 0.1, 1])} th={-1} pose="flat" /><Cuff at={w.e} dir={w.d} color={INKY.teal} />
      </Studio>
      <Tag x={800} y={1062} on={pop(t, shut + 0.35)} size={50} bg="#F9C6DA">աջը՝ փակ</Tag>
      <Tag x={275} y={1062} on={pop(t, look - 0.1)} size={50} bg="#FFE9A8">ձախով՝ խաչին</Tag>
    </>
  );
};
const Show: React.FC<ShotP> = ({ t, T }) => <><Mirror t={t} shut={T.shut + 0.25} look={T.look} stop={T.freeze - 0.05} /><Strip /></>;
const LineTest: React.FC<ShotP> = ({ t, T }) => <><Mirror t={t} shut={T.shut2 + 0.1} look={T.look2} stop={T.freeze2 - 0.05} /><Strip line={smooth((t - T.draw + 0.15) / 0.9)} /></>;

// ================================================================ if the dot is gone
const Notice: React.FC<ShotP> = ({ t, T }) => {
  const peek = during(t, T.dont - 0.1, T.keep - 0.15, 0.2), go = t > T.dist - 0.1 ? 0.5 + 0.5 * Math.cos(((t - T.dist + 0.1) / 1.35) * Math.PI) : 1, dep = t > T.screen - 0.4, h = 1.22;
  const reach = dep ? 0.75 : lerp(0.0, 1, go), dev = pop(t, T.screen - 0.1), you = pop(t, T.you - 0.05);
  const cam = shotAt(t, [{ at: 0, c: head(0.28, h), h, yaw: 0.62, pitch: 0.1 }, { at: T.notice.start, dur: 5, c: head(0.28, h - 0.06), h: h - 0.06, yaw: 0.42 }, { at: T.screen - 0.7, dur: 1.2, c: head(0.5, h + 0.34), h: h + 0.34, yaw: 0.3 }]);
  const q = screenOf([0.36, 1.6, -0.04], cam);
  return (
    <>
      <Studio view={cam} at={[0.2, 1, 0]} area={2.2}>
        <WithPhone up={1} reach={reach} shut={1} beam={1} beamTo={peek > 0.5 ? "dot" : "cross"} face={you > 0.4 ? { smile: 1, blush: 0.7 } : { smile: 0.4 }} />
        <Phone at={[0.84, 1.28, 0.1]} yaw={0.1} s={1.1 * dev} /><Phone at={[1.16, 1.36, -0.02]} yaw={0.05} s={1.1 * pop(t, T.screen + 0.15)} w={0.34} h={0.46} />
      </Studio>
      <Strip />
      {peek > 0.3 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(peek) }}><g stroke={BAD} strokeWidth={17} strokeLinecap="round"><line x1={q.x - 42} y1={q.y - 42} x2={q.x + 42} y2={q.y + 42} /><line x1={q.x + 42} y1={q.y - 42} x2={q.x - 42} y2={q.y + 42} /></g></svg> : null}
      <Tag x={540} y={1066} on={clamp01(peek)} size={52} bg="#FBE3E3" line={BAD}>մի՛ փնտրիր կետը</Tag>
      <Tag x={540} y={1066} on={pop(t, T.keep) * (1 - ramp(t, T.dist - 0.2, 0.2))} size={52} bg="#FFE9A8">նայի՛ր խաչին</Tag>
      <Tag x={540} y={1066} on={pop(t, T.dist + 0.1) * (1 - ramp(t, T.screen - 0.5, 0.2))} size={52}>մոտ, հեռու, նորից մոտ</Tag>
      {t > T.marks - 0.1 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: ramp(t, T.marks - 0.05, 0.25) }}><path d={`M ${STRIP.dot} 604 L ${STRIP.cross} 604 M ${STRIP.dot + 24} 582 L ${STRIP.dot} 604 L ${STRIP.dot + 24} 626 M ${STRIP.cross - 24} 582 L ${STRIP.cross} 604 L ${STRIP.cross - 24} 626`} stroke="#FF9A1F" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg> : null}
    </>
  );
};

// ================================================================ the eye cut open. Its middle is the origin, radius 1; light comes from the left (-x), the exit is at angle TH on the back
const TH = (26 * Math.PI) / 180, LENS: V3 = [-0.55, 0, 0];
const at = (a: number, r: number, z = 0): V3 => [r * Math.cos(a), r * Math.sin(a), z];
const ANG = Array.from({ length: 50 }, (_, i) => lerp(-1.5, 1.62, i / 49)).filter((a) => Math.abs(a - TH) > 0.15);
const BOWL = Array.from({ length: 620 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 620, r = Math.sqrt(1 - y * y), f = i * 2.39996; return [Math.cos(f) * r, y, Math.sin(f) * r] as V3; }).filter((p) => p[2] < -0.09 && p[0] > -0.42 && Math.acos(Math.min(1, p[0] * Math.cos(TH) + p[1] * Math.sin(TH))) > 0.19);
const THREADS = ANG.filter((_, i) => i % 2 === 0).map((a, i) => {
  const n = 7, r = 0.835 - 0.006 * (i % 5);
  return { a, pts: [at(a, 0.89, 0.03), ...Array.from({ length: n }, (_, k) => at(lerp(a, TH + 0.035 * Math.sign(a - TH), (k + 1) / n), r, 0.04 + 0.004 * (i % 4))), at(TH, 0.93, 0.03), at(TH, 1.12, 0.0)] };
});
const CABLE: V3[] = [at(TH, 0.86), at(TH, 1.1), at(TH + 0.03, 1.32), [1.42, 0.86, 0], [1.4, 1.1, 0]];
const lip = (r: number, tube: number, a: number, b: number) => once(`bs-lip${r}|${tube}|${a.toFixed(3)}`, () => new THREE.TorusGeometry(r, tube, 16, 110, b - a).rotateZ(a));
const bowlGeo = (r: number) => once(`bs-bowl${r}`, () => new THREE.SphereGeometry(r, 72, 44, Math.PI, Math.PI));
const irisGeo = () => once("bs-iris", () => new THREE.TorusGeometry(0.42, 0.075, 14, 60, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2));
const pulse = (i: number, t: number, t0: number, d = 1.1) => clamp01((t - t0 - 0.35 * random(`pu${i}`)) / d);
const CutEye: React.FC<{ t: number; wall?: number; cells?: number; threads?: number; sig?: number; cable?: number; spot?: number; dark?: number; front?: boolean }> = ({ front = true, t, wall = 1, cells = 1, threads = 1, sig = -1, cable = 1, spot = 0, dark = 0 }) => {
  const white = clay("#FFFFFF", { rough: 0.4, coat: 0.4 }), q8 = (x: number) => Math.round(clamp01(x) * 8) / 8;
  const grow = (a: number) => clamp01(cells * 1.6 - 0.6 * (Math.abs(a) / 1.6));
  return (
    <group>
      <mesh geometry={bowlGeo(1.09)} material={white} castShadow />
      <mesh geometry={bowlGeo(0.985)} material={clay("#F6B79C", { rough: 0.75, side: THREE.BackSide, emissive: "#F28A6A", glow: q8(wall * 0.35) })} receiveShadow />
      {[[TH + 0.1, Math.PI - 0.5], [Math.PI + 0.5, Math.PI * 2 + TH - 0.1]].map(([a, b], i) => <group key={i}><mesh geometry={lip(1.045, 0.058, a, b)} material={white} castShadow receiveShadow /><mesh geometry={lip(0.975, 0.026, a, b)} material={clay("#C4574A", { rough: 0.6 })} /></group>)}
      {/* cornea, iris, lens */}
      {front ? <><mesh geometry={lip(0.56, 0.036, Math.PI - 1.02, Math.PI + 1.02)} position={[-0.585, 0, 0]} material={clay("#BFE2F2", { rough: 0.1, coat: 1, opacity: 0.8 })} />
      <mesh geometry={irisGeo()} position={[-0.79, 0, 0]} material={gloss("#A8672F")} castShadow />
      {[-1, 1].map((s) => <Seg key={s} a={[-0.84, s * 0.5, 0.0]} b={[-0.78, s * 0.2, 0.0]} r={0.05} r2={0.03} mat={gloss("#A8672F")} />)}
      <Ball at={[LENS[0], 0, -0.02]} r={[0.135, 0.3, 0.27]} mat={clay("#DFF3FB", { opacity: 0.8, rough: 0.05, coat: 1, env: 1.3 })} /></> : null}
      {/* the cells that sense light: along the cut edge and over the bowl; none at the exit */}
      {cells > 0.01 ? <>
        <Inst geo={ball1()} mat={clay(CELL, { rough: 0.45 })} ms={ANG.filter((_, i) => i % 3 !== 1).map((a) => stretched(at(a, 0.965, 0.01), at(a, 0.965 - 0.1 * grow(a) - 0.001, 0.01), 0.021 * grow(a) + 1e-4))} shadow />
        <Inst geo={ball1()} mat={clay("#5BC2B2", { rough: 0.45 })} ms={ANG.filter((_, i) => i % 3 === 1).map((a) => stretched(at(a, 0.965, 0.01), at(a, 0.965 - 0.075 * grow(a) - 0.001, 0.01), 0.028 * grow(a) + 1e-4))} shadow />
        <Inst geo={ball1()} mat={clay("#3BAA9A", { rough: 0.6 })} ms={BOWL.map((p) => { const k = clamp01(cells * 1.5 - 0.5 * (1 - p[0])); return stretched([p[0] * 0.98, p[1] * 0.98, p[2] * 0.98], [p[0] * (0.98 - 0.05 * k) - 1e-4, p[1] * (0.98 - 0.05 * k), p[2] * (0.98 - 0.05 * k)], 0.019 * k + 1e-4); })} />
      </> : null}
      {threads > 0.01 ? THREADS.map((h, i) => <Tube key={i} name={`bs-thr${i}`} pts={h.pts} r={0.0085} to={threads} mat={clay("#F4D67A", { rough: 0.5 })} shadow={false} />) : null}
      {sig > 0 ? THREADS.map((h, i) => { const u = pulse(i, t, sig); return u > 0 && u < 1 ? <Ball key={i} at={curveAt(h.pts, u)} r={0.026} mat={clay(SIG, { emissive: SIG, glow: 1.1 })} shadow={false} /> : null; }) : null}
      {cable > 0.01 ? <Tube name="bs-cable" pts={CABLE} r={0.075} to={cable} mat={clay("#FFE08A", { rough: 0.5 })} /> : null}
      {sig > 0 ? [0, 1, 2].map((i) => { const u = clamp01((t - sig - 1.05 - 0.22 * i) / 0.8); return u > 0 && u < 1 ? <Ball key={i} at={curveAt(CABLE, u)} r={0.1} mat={clay(SIG, { emissive: SIG, glow: 1, opacity: 0.85 })} shadow={false} /> : null; }) : null}
      {spot > 0.01 ? <mesh position={at(TH, 0.93, 0.0)} rotation={[0, 0, TH]} scale={spot}><group rotation={[0, Math.PI / 2, 0]}><mesh material={clay(BLIND, { rough: 0.4, emissive: BLIND, glow: q8(0.6 - dark * 0.6) })}><torusGeometry args={[0.125, 0.03, 14, 48]} /></mesh></group></mesh> : null}
    </group>
  );
};
const EYE0: V3 = [0.3, -0.12, 0], RS = 0.86;
const hitOf = (dotY: number, x: number): V3 => { // where the ray from the mark at (x, dotY) through the lens meets the wall (eye units)
  const d = new THREE.Vector2(LENS[0] - x, -dotY).normalize(), b = LENS[0] * d.x, c = LENS[0] * LENS[0] - 0.88 * 0.88, s = -b + Math.sqrt(b * b - c);
  return [LENS[0] + d.x * s, d.y * s, 0.02];
};
const MARK = 0.33; // dot and cross, in eye units
const Anatomy: React.FC<ShotP> = ({ t, T }) => {
  const open = smooth((t - T.ana.start - 0.35) / 0.9), late = t > T.ifDot - 0.35, px = lerp(-2.12, -1.68, smooth((t - T.ifDot - 0.3) / (T.falls - T.ifDot + 0.1))), P = hitOf(-MARK, px), F = hitOf(0, px), onSpot = Math.abs(Math.atan2(P[1], P[0]) - TH) < 0.06, dark = late && onSpot ? 1 : 0;
  const cam = shotAt(t, [{ at: 0, c: [0.3, -0.05, 0], h: 2.55, yaw: -0.95, pitch: 0.12 }, { at: T.ana.start + 0.1, dur: 1.7, c: [0.34, 0.05, 0], h: 2.45, yaw: 0.0, pitch: 0.06 }, { at: T.retina, dur: 4.4, c: [0.5, 0.05, 0], h: 2.2, yaw: 0.2 }, { at: T.signal, dur: 2.4, c: [0.5, 0.2, 0], h: 2.6, yaw: -0.06 }, { at: T.all, dur: 3.2, c: [0.8, 0.22, 0], h: 1.5, yaw: 0.12 }, { at: T.there - 0.3, dur: 1.7, c: [0.98, 0.24, 0], h: 0.72, yaw: -0.16, pitch: 0.1 }, { at: T.ifDot - 0.4, dur: 1.1, c: [-0.02, 0.06, 0], h: 2.75, yaw: 0.0, pitch: 0.05 }, { at: T.falls + 0.2, dur: 2.5, c: [0.05, 0.06, 0], h: 2.6, yaw: 0.08 }]);
  const w = (p: V3): V3 => [EYE0[0] + p[0] * RS, EYE0[1] + p[1] * RS, p[2] * RS], lab = (a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.25));
  return (
    <>
      <Studio view={cam} at={[0.3, 0, 0]} area={2.4} floor={false}>
        <group position={EYE0} scale={RS}>
          <CutEye t={t} front={open > 0.3} wall={during(t, T.retina - 0.1, T.cells + 0.6, 0.35)} cells={smooth((t - T.cells + 0.4) / 1.3)} threads={smooth((t - T.signal - 0.2) / 1.5)} cable={smooth((t - T.threads - 0.1) / 0.9)} sig={t > T.all - 0.2 && !late ? T.all : t > T.threads ? T.threads - 0.1 : -1} spot={pop(t, T.none - 0.5)} dark={dark} />
          {/* the lid of the box: the front half goes away to the viewer */}
          {open < 0.98 ? <group position={[0, -0.6 * open, 2.4 * open]} rotation={[0.9 * open, 0, 0]} scale={1 - 0.35 * open}>
            <mesh geometry={once("bs-front", () => new THREE.SphereGeometry(1.1, 64, 40, 0, Math.PI))} material={clay("#FFFFFF", { rough: 0.3, coat: 0.6, opacity: Math.round((1 - smooth(open * 1.4 - 0.3)) * 20) / 20 })} castShadow={false} />
            {open < 0.45 ? <group rotation={[0, -Math.PI / 2, 0]} scale={1.1}><mesh geometry={cap(1.012, 0.53)} material={gloss("#4A2C14", { coat: 1 })} /><mesh geometry={cap(1.02, 0.475)} material={gloss("#A8672F", { coat: 1, emissive: "#A8672F", glow: 0.12 })} /><mesh geometry={cap(1.028, 0.24)} material={gloss("#14111A", { rough: 0.08, coat: 1 })} /></group> : null}</group> : null}
          {late ? <group>
            <RBox at={[px - 0.06, -MARK / 2, 0]} size={[0.09, 0.95, 0.5]} r={0.04} mat={gloss("#2E2933")} /><RBox at={[px - 0.012, -MARK / 2, 0]} size={[0.02, 0.86, 0.42]} r={0.008} mat={clay("#FFF7EE", { emissive: "#FFF7EE", glow: 0.3 })} />
            <Ball at={[px + 0.01, -MARK, 0.05]} r={[0.03, 0.062, 0.062]} mat={clay(INK)} /><RBox at={[px + 0.01, 0, 0.05]} size={[0.03, 0.13, 0.034]} r={0.01} mat={clay(INK)} /><RBox at={[px + 0.01, 0, 0.05]} size={[0.03, 0.034, 0.13]} r={0.01} mat={clay(INK)} />
            <Beam a={[px, 0, 0.05]} b={F} k={smooth((t - T.ifDot + 0.1) / 0.5)} r={0.011} color="#8C93AB" />
            <Beam a={[px, -MARK, 0.05]} b={P} k={smooth((t - T.ifDot - 0.1) / 0.5)} r={0.017} color={dark ? BLIND : SIG} />
            {!dark && t > T.ifDot + 0.4 ? <Ball at={P} r={0.055} mat={clay(SIG, { emissive: SIG, glow: 1 })} shadow={false} /> : null}
          </group> : null}
        </group>
        <BrainToy at={[1.5, 0.78, -0.1]} scale={0.62 * smooth((t - T.threads + 0.3) / 0.5)} yaw={-0.35} pose={{ hop: 0.05 * during(t, T.brain, T.all, 0.2) * Math.abs(Math.sin(t * 7)), face: late && dark ? { smile: -0.2, look: [-0.8, -0.3], brow: 0.9, worry: 0.4 } : { smile: 0.8, look: [-0.8, -0.4] } }} />
      </Studio>
      <Call p={w(at(-0.35, 0.93, 0.05))} view={cam} x={760} y={1010} on={lab(T.retina - 0.05, T.signal - 0.2)} bg="#F9D2C2" size={50}>ցանցաթաղանթ</Call>
      <Tag x={540} y={236} on={lab(T.none - 0.1, T.spot - 0.15)} size={56}>այստեղ բջիջ չկա</Tag>
      <Call p={w(at(TH, 0.93, 0.0))} view={cam} x={400} y={420} on={lab(T.spot - 0.05, T.ifDot - 0.2)} bg="#F9C6DA" size={72}>կույր բիծ</Call>
      <Tag x={540} y={236} on={pop(t, T.unseen - 0.1)} size={62} bg="#F9C6DA">կետը չես տեսնում</Tag>
    </>
  );
};

// ================================================================ what is seen: two views, each with its gap; masks let the one show through the other
const VIEW = { w: 440, h: 400, y: 640, r: 58, dx: 112, dy: -34 };
const FLOWER = ["#F2C230", "#E4738F", "#8A6FC2"];
const Meadow: React.FC<{ star?: boolean; t: number }> = ({ star, t }) => (
  <group>
    <RBox at={[0, 0, -0.2]} size={[6, 5, 0.1]} mat={clay("#BFE0F0")} />
    {[-2, -1, 0, 1, 2].map((r) => [-3, -2, -1, 0, 1, 2, 3].map((c) => { const x = c * 0.52 + (r % 2 ? 0.26 : 0), y = r * 0.48; return <group key={`${r}${c}`} position={[x, y, 0]} rotation={[0, 0, 0.08 * Math.sin(t * 1.6 + c + r)]}>{Array.from({ length: 6 }, (_, i) => <Ball key={i} at={[0.082 * Math.cos((i * Math.PI) / 3), 0.082 * Math.sin((i * Math.PI) / 3), 0]} r={[0.058, 0.058, 0.03]} mat={clay(FLOWER[(((r + c) % 3) + 3) % 3])} />)}<Ball at={[0, 0, 0.02]} r={0.05} mat={clay("#FFF3CF")} /></group>; }))}
    {star ? <group position={[-0.61, 0.185, 0.12]}><Star s={0.26} /></group> : null}
  </group>
);
const STARP: [number, number][] = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.48 : 1; return [r * Math.cos(a), r * Math.sin(a)]; });
const Star: React.FC<{ s: number; face?: boolean; wink?: number }> = ({ s, face, wink = 0 }) => (
  <group scale={s}>
    <Puff name="bs-star" pts={STARP} at={[0, 0, -0.12]} depth={0.12} bevel={0.1} smooth={false} mat={gloss("#FFC22E", { emissive: "#FFB000", glow: 0.15 })} />
    {face ? <>{[-1, 1].map((q) => <Ball key={q} at={[q * 0.2, 0.08, 0.2]} r={[0.07, q > 0 && wink > 0.5 ? 0.012 : 0.1, 0.03]} mat={gloss("#2B2530")} shadow={false} />)}<Tube name="bs-smile" pts={[[-0.17, -0.16, 0.2], [0, -0.25, 0.21], [0.17, -0.16, 0.2]]} r={0.028} mat={gloss("#2B2530")} shadow={false} /></> : null}
  </group>
);
const holeMask = (x: number, y: number, r: number): React.CSSProperties => { const g = `radial-gradient(circle at ${x}px ${y}px, transparent ${Math.max(0, r - 1)}px, #000 ${r + 1}px)`; return { position: "absolute", inset: 0, WebkitMaskImage: g, maskImage: g }; };
const Window: React.FC<{ t: number; x: number; line: string; star?: boolean; on?: number }> = ({ t, x, line, star, on = 1 }) => <Peep x={x} y={VIEW.y} w={VIEW.w} h={VIEW.h} on={on} line={line} bg="#BFE0F0" view={{ pos: [0, 0, 4], look: [0, 0, 0], fov: 30 }} at={[0, 0, 0]} area={2.4} keyDir={[1.5, 2.5, 5]}><Meadow star={star} t={t} /></Peep>;
const Gapped: React.FC<{ x: number; side: -1 | 1; r?: number; label?: number; blank?: boolean; children: React.ReactNode }> = ({ x, side, r = VIEW.r, blank, children }) => {
  const hx = x + side * VIEW.dx, hy = VIEW.y + VIEW.dy;
  return <>{blank && r > 2 ? <div style={{ position: "absolute", left: hx - r - 6, top: hy - r - 6, width: 2 * r + 12, height: 2 * r + 12, borderRadius: "50%", background: "repeating-linear-gradient(45deg, #EC5A92 0 9px, #F9C6DA 9px 22px)" }} /> : null}<div style={holeMask(hx, hy, r)}>{children}</div></>;
};
const Views: React.FC<ShotP> = ({ t, T }) => {
  const apart = smooth((t - T.two + 0.15) / 0.7), k = smooth((t - T.missed + 0.1) / 1.1), sh = smooth((t - T.closed + 0.15) / 0.5), xl = lerp(540, lerp(300, 540, k), apart), xr = lerp(540, lerp(780, 540, k), apart) + 700 * smooth((t - T.closed - 0.1) / 0.6), both = t > T.sees - 0.2 && t < T.closed;
  const p = smooth((t - T.filled + 0.35) / 1.5), brain = t > T.paint - 0.35, h = 1.5, hB = 2.5, full = pop(t, T.sees);
  const cam = brain ? shotAt(t, [{ at: 0, c: [0, 0.97 + 0.1525 * hB, 0], h: hB, yaw: 0 }]) : shotAt(t, [{ at: 0, c: [0, 1.87 + 0.1525 * h, 0], h, yaw: -0.06, pitch: 0.02 }, { at: T.fill.start, dur: 8, c: [0, 1.87 + 0.1525 * h, 0], h, yaw: 0.06 }]);
  const gap = VIEW.r * smooth((t - T.two - 0.55) / 0.45), hx = xl - VIEW.dx, hy = VIEW.y + VIEW.dy, tip = p > 0.02 && p < 0.98 ? { x: hx + VIEW.r * 0.8 * Math.sin(p * 24), y: hy - VIEW.r + 2 * VIEW.r * p } : { x: hx + 90, y: hy + 120 };
  return (
    <>
      <Studio view={cam} at={[0, brain ? 0.4 : 1.4, 0]} area={1.6} floor={false}>
        {brain ? <BrainToy at={[0.05, 0, 0]} pose={{ hop: 0.03 * Math.abs(Math.sin(t * 6)) * (p > 0 && p < 1 ? 1 : 0), arms: [[-0.42, 0.42, 0.15], [0.5, -0.08, 0.1]], face: { smile: 0.8, look: [-0.6, 1], brow: 0.3 } }} />
          : <EyePerson look={HERO} pose={{ face: { smile: 0.5, brow: sh > 0.5 ? 0.4 : 0.1 } }} eyes={{ each: [1 - sh, 1], pitch: 0.25, yaw: 0.12 * Math.sin(t * 1.5) * (1 - k) }} />}
      </Studio>
      {/* the right eye's view lies under the left one's: through the left gap one sees what the right eye sees */}
      {!brain ? <Gapped x={xr} side={1} r={gap} blank><Window t={t} x={xr} line="#2F8FD6" star /></Gapped> : null}
      {brain ? <div style={{ position: "absolute", inset: 0 }}><div style={{ position: "absolute", left: hx - VIEW.r - 6, top: hy - VIEW.r - 6, width: 2 * VIEW.r + 12, height: 2 * VIEW.r + 12, borderRadius: "50%", background: "repeating-linear-gradient(45deg, #EC5A92 0 9px, #F9C6DA 9px 22px)" }} /><div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${Math.max(0, H - (hy - VIEW.r + 2 * VIEW.r * p))}px 0)` }}><Window t={t} x={xl} line="#EC5A92" /></div></div> : null}
      <Gapped x={xl} side={-1} r={gap} blank={!brain && (k < 0.5 || t > T.closed + 0.3)}><Window t={t} x={xl} line={apart < 0.05 ? INK : "#EC5A92"} star /></Gapped>
      {brain ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><g transform={`translate(${tip.x} ${tip.y}) rotate(28)`}><rect x={-20} y={-14} width={40} height={42} rx={9} fill="#F2C230" stroke={INK} strokeWidth={5} /><rect x={-16} y={26} width={32} height={20} fill="#B9C0C9" stroke={INK} strokeWidth={5} /><rect x={-9} y={44} width={18} height={150} rx={9} fill="#A87B50" stroke={INK} strokeWidth={5} /></g></svg> : null}
      <Tag x={xl} y={398} on={pop(t, T.two + 0.45) * (1 - k)} size={40} bg="#F9C6DA">ձախ աչք</Tag><Tag x={xr} y={398} on={pop(t, T.two + 0.6) * (1 - k)} size={40} bg="#BFE0F7">աջ աչք</Tag>
      <Tag x={540} y={236} on={pop(t, T.hole - 0.1) * (1 - ramp(t, T.two - 0.15, 0.2))} size={60} bg="#F9C6DA">ո՞ւր է անցքը</Tag>
      <Tag x={540} y={236} on={(both ? full : 0)} size={56} bg="#B9E8C6">անցք չկա</Tag>
      <Tag x={540} y={236} on={pop(t, T.closed) * (1 - ramp(t, T.paint - 0.35, 0.2))} size={56}>մի աչքով</Tag>
      <Tag x={540} y={236} on={pop(t, T.filled + 0.5)} size={56} bg="#FFD43B">ուղեղը լրացրեց</Tag>
    </>
  );
};

// ================================================================ doubt: the painted wall and who is behind it
const WALLH = { x: -0.32, y: 0.86, r: 0.3 }, SW = 0.17;
const STR = Array.from({ length: 12 }, (_, i) => -1.02 + i * SW * 1.09);
const Painted: React.FC<{ k: number }> = ({ k }) => (
  <group>
    <Plate geo={plate("bs-wall", [-1.15, 0.05, 1.15, 1.72, 0.05], [[WALLH.x - WALLH.r, WALLH.y - WALLH.r, WALLH.x + WALLH.r, WALLH.y + WALLH.r, WALLH.r]], 0.05)} mat={clay("#FFF3DC", { rough: 0.9 })} />
    {STR.filter((_, i) => i % 2 === 0).map((x, i) => {
      const d = x - WALLH.x, c = Math.abs(d) < WALLH.r + SW / 2 ? Math.sqrt(Math.max(0, WALLH.r ** 2 - Math.max(0, Math.abs(d) - SW / 2) ** 2)) : 0, m = clay("#1E9C8C", { rough: 0.8 }), z = 0.082, y0 = 0.1, y1 = 1.67;
      return c > 0.01 ? <group key={i}><RBox at={[x, (y0 + WALLH.y - c) / 2, z]} size={[SW, WALLH.y - c - y0, 0.012]} r={0.004} mat={m} /><RBox at={[x, (y1 + WALLH.y + c) / 2, z]} size={[SW, y1 - WALLH.y - c, 0.012]} r={0.004} mat={m} />{k > 0.02 ? <RBox at={[x, WALLH.y + c - c * k, z - 0.002]} size={[SW, Math.max(0.01, 2 * c * k), 0.012]} r={0.004} mat={clay("#27AD9B", { rough: 0.7 })} /> : null}</group> : <RBox key={i} at={[x, (y0 + y1) / 2, z]} size={[SW, y1 - y0, 0.012]} r={0.004} mat={m} />;
    })}
    {k > 0.02 ? <mesh position={[WALLH.x, WALLH.y, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFF3DC", { rough: 0.9 })}><cylinderGeometry args={[WALLH.r * 0.99, WALLH.r * 0.99, 0.03, 48]} /></mesh> : null}
    {k < 0.98 ? <mesh position={[WALLH.x, WALLH.y, 0.012]} rotation={[Math.PI / 2, 0, 0]} material={clay("#F9C6DA", { rough: 0.9 })}><cylinderGeometry args={[WALLH.r * 1.04, WALLH.r * 1.04, 0.014, 48]} /></mesh> : null}
    {[-0.9, 0.9].map((x) => <Seg key={x} a={[x, 0.9, -0.04]} b={[x, 0.02, -0.5]} r={0.028} mat={clay("#A87B50")} />)}
  </group>
);
const Doubt: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.goesOn + 0.1) / 1.7), sees = during(t, T.what - 0.5, T.goesOn - 0.35, 0.45);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 0.86, 0], h: 2.05, yaw: -0.12, pitch: 0.08 }, { at: T.what - 0.75, dur: 1.15, c: [-0.15, 0.84, -0.1], h: 1.75, yaw: -2.55, pitch: 0.12 }, { at: T.goesOn - 0.55, dur: 0.95, c: [0.05, 0.86, 0], h: 1.95, yaw: 0.05, pitch: 0.08 }, { at: T.nosig + 0.1, dur: 1.5, c: [-0.05, 0.84, -0.1], h: 1.9, yaw: -1.2, pitch: 0.3 }]);
  const b: V3 = [0.62, 0, 0.62], hand: V3 = k > 0.01 && k < 0.99 ? [-0.62 - 0.12 * Math.sin(t * 13), 0.66 - 0.42 * k, -0.2] : [-0.55, 0.1, 0.15];
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={2.2}>
        <Painted k={k} />
        <group position={[WALLH.x, WALLH.y - 0.02 + 0.03 * Math.sin(t * 3), -0.24]} rotation={[0, Math.PI + 0.35 * Math.sin(t * 2.2), 0.14 * Math.sin(t * 5)]}><Star s={0.27} face wink={Math.sin(t * 2.7) > 0.8 ? 1 : 0} /></group>
        <BrainToy at={b} scale={0.86} yaw={k > 0.01 && k < 1 ? -0.9 : -0.35} pose={{ arms: [hand, t < T.goesOn - 0.3 && t > T.dunno - 0.2 ? [0.52, 0.3, 0.2] : [0.5, -0.1, 0.12]], face: { smile: k > 0.9 ? 1 : 0.2, look: [-0.7, 0.3], brow: t < T.goesOn ? 0.9 : 0.2, worry: t < T.goesOn - 0.3 ? 0.6 : 0 } }}>
          <group position={[hand[0], hand[1], hand[2] + 0.02]} rotation={[0.5, 0, 0.9]}><Seg a={[0, -0.1, 0]} b={[0, 0.2, 0]} r={0.02} mat={clay("#A87B50")} /><RBox at={[0, 0.25, 0]} size={[0.11, 0.1, 0.05]} r={0.012} mat={clay("#27AD9B")} /></group>
        </BrainToy>
        <Swarm pts={k > 0.02 && k < 0.98 ? [0, 1, 2].map((i) => ({ p: [WALLH.x + 0.2 * Math.sin(i * 3), WALLH.y - 0.2 - ((t * 0.9 + i * 0.33) % 1) * 0.6, 0.16] as V3, r: 0.014 })) : []} max={3} mat={clay("#27AD9B")} shadow={false} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.dunno - 0.05) * (1 - ramp(t, T.what - 0.6, 0.2))} size={60}>չգիտի</Tag>
      <Tag x={540} y={236} on={clamp01(sees)} size={56} bg="#FFD43B">իսկ այնտեղ՝</Tag>
      <Tag x={540} y={236} on={pop(t, T.nosig - 0.05)} size={56} bg="#F9C6DA">ոչ մի ազդանշան</Tag>
    </>
  );
};

const Closing: React.FC<ShotP> = ({ t, T }) => {
  const h = 2.0, cam = shotAt(t, [{ at: 0, c: low([0.05, 0.62, 0], h), h, yaw: -0.14, pitch: 0.08 }, { at: T.take.start, dur: 3.4, c: low([0.05, 0.62, 0], h - 0.12), h: h - 0.12, yaw: 0.1 }]);
  const s = Math.sin(t * 9);
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={1.9}>
        <group position={[-0.5, 0.5, 0]} rotation={[0, 0.5 + 0.1 * Math.sin(t * 2), 0]} scale={0.42}><Eyeball /></group>
        <BrainToy at={[0.5, 0, 0.12]} scale={1.0} yaw={-0.5} pose={{ hop: 0.02 * Math.abs(s), arms: [[-0.6, 0.24 + 0.05 * s, 0.2], [0.5, -0.1, 0.12]], face: { smile: 1, look: [-0.7, 0.1], brow: 0.3 } }}>
          <group position={[-0.6, 0.24 + 0.05 * s, 0.22]} rotation={[0.3, 0, 0.8]}><Seg a={[0, -0.1, 0]} b={[0, 0.2, 0]} r={0.02} mat={clay("#A87B50")} /><RBox at={[0, 0.25, 0]} size={[0.11, 0.1, 0.05]} r={0.012} mat={clay(SIG)} /></group>
        </BrainToy>
      </Studio>
      <Strip />
    </>
  );
};

const HOOK = "Աչքիդ մի հատվածը|լույս չի զգում", CLOSE = "Տեսածդ նաև|ուղեղիդ լրացրածն է";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.setup.start - 0.02, Setup], [T.show.start - 0.05, Show], [T.notice.start - 0.05, Notice], [T.ana.start - 0.05, Anatomy], [T.fill.start - 0.05, Views], [T.line.start - 0.05, LineTest], [T.doubt.start - 0.05, Doubt], [T.take.start - 0.05, Closing], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1, strip = [0, 1, 2, 3].includes(shot);
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      {/* between shots with the strip the cut's soft dip stays under it */}
      <div style={{ position: "absolute", left: 0, right: 0, top: strip && t < T.ana.start - 0.3 ? 570 : 0, bottom: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.setup.start + 0.4 ? <Title text={HOOK} on={1 - ramp(t, T.setup.start - 0.1, 0.35)} size={74} y={138} /> : null}
      {t > T.take.start ? <Title text={CLOSE} on={ramp(t, T.take.start + 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={74} y={138} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={74} y={138} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.zero - 0.3, name: "swish" }, { t: T.dot + 0.5, name: "tick" }, { t: T.cross + 0.3, name: "tick" }, { t: T.shut + 0.6, name: "pop" }, { t: T.dont, name: "thud" }, { t: T.ana.start + 0.4, name: "whoosh" }, { t: T.cells, name: "pluck1" }, { t: T.brain, name: "ding" },
    { t: T.spot, name: "pluck3" }, { t: T.falls, name: "thud" }, { t: T.sees, name: "chime" }, { t: T.draw, name: "swish" }, { t: T.what + 0.1, name: "pop" }, { t: T.goesOn + 1.4, name: "ding" },
  ];
};
export const BLIND_SPOT: StudioDef = { id: "BlindSpot3D", short: "blind_spot", raw: RAW, Scene, cues, ownTitle: ["hook", "local_setup", "showcase", "notice", "anatomy", "filling", "line_test", "doubt", "takeaway"] };
