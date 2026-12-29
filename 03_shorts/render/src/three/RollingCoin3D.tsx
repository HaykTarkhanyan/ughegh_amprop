// rolling_coin: a coin rolled round an identical one turns twice (03_shorts/rolling_coin: script, FACTS.md). 3D studio (DECISIONS #77).
// Every coin is placed by the formula of rolling without slipping: on a line of curvature q, after s metres, it has turned by s / r + q * s. The first part is the rolling, the second the way
// round. In `Why` the still coin's edge is bent open (q -> 0) and closed again, so both parts are seen one by one.
// Colours: brass = the coin that moves, silver = the one that lies still, red = the arrow that shows the turn, violet = the turn that comes from going round.
import React from "react";
import type { Cue } from "../series/sfx";
import { FONT } from "../theme";
import RAW from "../data/rolling_coin.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, BrainToy, RBox, Seg, Studio, Swarm, Tag, Toy, clay, fade, metal, shotAt } from "./studio";
import type { BrainPose, View } from "./studio";
import { rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Globe, Sun3 } from "./parts/globe";
import { Words } from "./parts/paint";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  roll: S.at("hook", "գլորում"), ask: S.at("hook", "Քանի՞"),
  gue: S.beat("guess"), one0: S.at("guess", "մեկ"), eq: S.at("guess", "շրջագծերը"),
  loo: S.beat("look"), half: S.at("look", "Կես"), up: S.at("look", "վերև"), was1: S.at("look", "մեկ"), when: S.at("look", "երբ"), two: S.at("look", "երկու"),
  why: S.beat("why"), open: S.at("why", "բացես"), line: S.at("why", "ուղիղ"), one: S.at("why", "մեկ", 0), but: S.at("why", "Բայց"), close: S.at("why", "փակում"), full: S.at("why", "լրիվ"), m1: S.at("why", "Մեկը"), m2: S.at("why", "մեկը"),
  exa: S.beat("exam"), big: S.at("exam", "մեծ", 1), four: S.at("exam", "4", 0), none: S.at("exam", "4", 1), makers: S.at("exam", "Սխալվել"),
  stu: S.beat("students"), papers: S.at("students", "300"), again: S.at("students", "նորից"),
  ear: S.beat("earth"), d365: S.at("earth", "365"), t366: S.at("earth", "366"), lost: S.at("earth", "կորում"),
  clo: S.beat("closing"), check: S.at("closing", "ստուգիր"),
  hookEnd: S.beat("guess").start, last: S.at("closing", "Մեկ") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;

const R = 0.56, TH = 0.09, RED = "#D7263D", VIO = "#7A5AE0", WOOD = "#D9A978";
const Table: React.FC<{ c?: string }> = ({ c = WOOD }) => (
  <><RBox at={[0, -0.16, 0.6]} size={[9, 0.3, 11]} r={0.02} mat={clay(c, { rough: 0.75 })} />
    {Array.from({ length: 11 }, (_, i) => <RBox key={i} at={[-4 + i * 0.8, -0.008, 0.6]} size={[0.012, 0.012, 11]} r={0.004} mat={clay("#BE8C5B", { rough: 0.9 })} shadow={false} />)}</>
);
// a coin lying on the table, turned clockwise (seen from above) by `turn` radians; its arrow points up the picture at 0
const Coin: React.FC<{ at: V3; r?: number; turn?: number; brass?: boolean; ghost?: number; bare?: boolean }> = ({ at, r = R, turn = 0, brass, ghost, bare }) => {
  const c = brass ? "#E2B13C" : "#C5CBD6", rim = brass ? "#B98A22" : "#9AA3B2", m = ghost === undefined ? metal(c, { rough: 0.38, metal: 0.45 }) : fade(c, ghost), k = r / R;
  return (
    <group position={[at[0], at[1] + (TH * k) / 2, at[2]]} rotation={[0, -turn, 0]} scale={k}>
      <mesh material={m} castShadow={ghost === undefined} receiveShadow><cylinderGeometry args={[R, R, TH, 72]} /></mesh>
      {ghost === undefined ? <><mesh position={[0, TH / 2, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal(rim, { rough: 0.4, metal: 0.45 })}><torusGeometry args={[R - 0.028, 0.02, 10, 72]} /></mesh>
        {bare ? null : <Words at={[0, TH / 2 + 0.006, 0.17]} rot={[-Math.PI / 2, 0, 0]} h={0.21} color={brass ? "#7A5710" : "#5D6675"}>100</Words>}</> : null}
      {brass ? <Arrow3 a={[0, TH / 2 + 0.04, 0.02]} d={[0, 0, -0.33]} color={RED} r={0.03} /> : null}
    </group>
  );
};
const rollAt = (phi: number, R1 = R, r = R): { at: V3; turn: number } => ({ at: [(R1 + r) * Math.sin(phi), 0, -(R1 + r) * Math.cos(phi)], turn: (R1 / r + 1) * phi });
const Buddy: React.FC<{ t: number; look: [number, number]; pose?: BrainPose; at?: V3 }> = ({ t, look, pose, at = [1.56, 0.05, 1.7] }) => <group position={at} rotation={[-0.85, 0, 0]}><BrainToy yaw={-0.35} scale={0.54} pose={{ hop: 0.02 * Math.abs(Math.sin(t * 3)), face: { eyes: 1, look, smile: 0.7 }, ...pose }} /></group>;
const CAM = { c: [0, 0, 0.0] as V3, h: 3.35, pitch: 1.12 };
const Room: React.FC<{ V: View; children: React.ReactNode; c?: string }> = ({ V, children, c }) => <Studio view={V} at={[0, 0, 0]} area={3.4} floor={false} bg="#F3D9B8" keyDir={[-3.4, 6, 1.5]} light={2.5} ambient={0.85}><Table c={c} />{children}</Studio>;

// ---------------------------------------------------------------- the question, the guess, the look
const phiHook = (t: number, T: Tm) => 0.95 * smooth((t - T.roll) / 1.1) * (1 - smooth((t - T.ask + 0.2) / 0.9));
const phiLook = (t: number, T: Tm) => Math.PI * smooth((t - T.loo.start - 0.3) / (T.up - T.loo.start - 0.1)) + Math.PI * smooth((t - T.when + 0.1) / (T.two - T.when + 0.15));
const HALF = ["0", "½", "1", "1½", "2"];
const Play: Shot = ({ t, T }) => {
  const look = t >= T.loo.start - 0.05 && t < T.clo.start - 0.5, clo = t >= T.clo.start - 0.5, gue = t >= T.gue.start && !look && !clo;
  const phi = look ? phiLook(t, T) : clo ? 2 * Math.PI * smooth((t - T.clo.start - 0.4) / Math.max(1, T.last - T.clo.start - 0.4)) : gue ? 0 : phiHook(t, T), c = rollAt(phi);
  const V = shotAt(t, [{ at: 0, ...CAM, yaw: 0 }, { at: 0.01, dur: 8, ...CAM, h: 3.25, yaw: 0.05 }, { at: T.loo.start, dur: 6, ...CAM, h: 3.3, yaw: -0.03 }]);
  const n = Math.min(4, Math.floor((phi / (Math.PI / 2)) + 0.03)), eq = gue ? ramp(t, T.eq, 0.7) : 0;
  return (
    <>
      <Room V={V}>
        <Coin at={[0, 0, 0]} />
        <Coin at={c.at} turn={c.turn} brass />
        {look ? [0, 1, 2, 3].filter((i) => phi > (i * Math.PI) / 2 + 0.55).map((i) => { const g = rollAt((i * Math.PI) / 2); return <group key={i} position={g.at} rotation={[0, -g.turn, 0]}><Seg a={[0, 0.012, 0.14]} b={[0, 0.012, -0.12]} r={0.018} mat={clay("#E88B95")} shadow={false} /><Seg a={[-0.09, 0.012, -0.05]} b={[0, 0.012, -0.15]} r={0.018} mat={clay("#E88B95")} shadow={false} /><Seg a={[0.09, 0.012, -0.05]} b={[0, 0.012, -0.15]} r={0.018} mat={clay("#E88B95")} shadow={false} /></group>; }) : null}
        {eq > 0.02 ? [[0, 0, 0], [0, 0, -2 * R]].map((p, i) => <mesh key={i} position={[p[0], TH + 0.012, p[2]]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} material={clay(RED, { emissive: RED, glow: 0.4 })}><torusGeometry args={[R, 0.022, 10, 90, Math.max(0.02, 2 * Math.PI * eq)]} /></mesh>) : null}
        <Buddy t={t} look={[clamp01(-c.at[0]) * -1 - 0.4, 0.8]} pose={gue ? { face: { eyes: 1, look: [-0.6, 0.5], smile: 1 }, arms: [[-0.55, 0.75, 0.2], [0.5, 0.2, 0.2]] } : undefined} />
      </Room>
      {!look && !clo && !gue ? <Tag p={[0, 0.1, 0]} view={V} on={Math.min(1.12, pop(t, T.ask))} bg="#FFD43B" size={92}>?</Tag> : null}
      {gue ? <Tag p={[1.12, 0.6, 1.2]} view={V} on={Math.min(1.1, pop(t, T.one0))} size={70}>1</Tag> : null}
      {gue ? <div style={{ position: "absolute", left: 110, top: 1090, width: 600, opacity: ramp(t, T.eq + 0.2, 0.3) }}>{["#E2B13C", "#C5CBD6"].map((k) => <div key={k} style={{ height: 34, marginBottom: 16, width: `${100 * smooth((t - T.eq - 0.2) / 0.9)}%`, background: k, border: "5px solid #2E2933", borderRadius: 18, boxSizing: "border-box" }} />)}</div> : null}
      {look ? <Tag x={540} y={246} on={1 + 0.1 * Math.max(0, 1 - Math.abs(phi - (n * Math.PI) / 2) * 5)} bg={n === 4 ? "#FFD43B" : "#FFFFFF"} size={72}>{`${HALF[n]} պտույտ`}</Tag> : null}
    </>
  );
};

// ---------------------------------------------------------------- why: the edge is opened, rolled along, and closed again
const L = 2 * Math.PI * R;
const strip = (s: number, q: number): { p: V3; n: V3 } => { const a = q * s; return { p: Math.abs(q) < 1e-4 ? [s, 0, 0] : [Math.sin(a) / q, 0, (1 - Math.cos(a)) / q], n: [Math.sin(a), 0, -Math.cos(a)] }; };
const Why: Shot = ({ t, T }) => {
  const open = smooth((t - T.open + 0.1) / 1.0), shut = smooth((t - T.close + 0.2) / Math.max(0.8, T.full - T.close + 0.7)), q = Math.max(0.0002, (1 - open + shut) / R);
  const s = L * smooth((t - T.line - 0.35) / Math.max(1, T.but - T.line - 0.9)), box = Array.from({ length: 41 }, (_, i) => strip((L * i) / 40, q).p), mid = (j: 0 | 2) => (Math.max(...box.map((b) => b[j])) + Math.min(...box.map((b) => b[j]))) / 2, off: V3 = [-mid(0), 0, -mid(2)]; // the bent edge stays in the middle of the picture
  const c = strip(s, q), at: V3 = [c.p[0] + c.n[0] * R + off[0], 0, c.p[2] + c.n[2] * R + off[2]], turn = s / R + q * s;
  const V = shotAt(t, [{ at: 0, ...CAM }, { at: T.open, dur: 1.1, c: [0, 0, 0.0], h: 4.3, pitch: 1.12 }, { at: T.close, dur: 1.8, c: [0, 0, 0.0], h: 3.6, pitch: 1.12 }]);
  const N = 60, pts = Array.from({ length: N + 1 }, (_, i) => { const w = strip((L * i) / N, q).p; return [w[0] + off[0], 0.05, w[2] + off[2]] as V3; });
  return (
    <>
      <Room V={V}>
        {open < 0.03 ? <Coin at={[0, 0, 0]} /> : <group position={[0, -0.02, 0]}><Coin at={[0, 0, 0]} ghost={0.35 * Math.max(1 - open * 1.6, shut * 2 - 1)} bare /></group>}
        {pts.slice(1).map((p, i) => <Seg key={i} a={pts[i]} b={p} r={0.035} mat={clay(shut > 0.02 ? VIO : "#8F98A8", { rough: 0.4 })} />)}
        <Coin at={at} turn={turn} brass />
      </Room>
      <Tag x={540} y={246} on={Math.min(1.08, pop(t, T.one)) * (1 - ramp(t, T.but, 0.25))} size={64}>ուղիղ գծով՝ 1</Tag>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", justifyContent: "center", gap: 18, fontFamily: FONT, fontWeight: 850, fontSize: 50, color: "#2E2933" }}>
        {([["1", "գլորվելուց", "#F1D58A", T.m1], ["+ 1", "շրջանցելուց", "#CFC2F7", T.m2]] as [string, string, string, number][]).map(([a, b, c0, at0]) => <div key={b} style={{ transform: `scale(${Math.min(1.06, pop(t, at0))})`, opacity: ramp(t, at0, 0.15), background: c0, border: "5px solid #2E2933", borderRadius: 26, padding: "10px 24px", textAlign: "center", lineHeight: 1.15 }}>{a}<div style={{ fontSize: 34 }}>{b}</div></div>)}
      </div>
      <Tag p={[0, 0.1, 0]} view={V} on={Math.min(1.1, pop(t, T.m2 + 0.6))} bg="#FFD43B" size={70}>2</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the exam of 1982
const OPT = ["3/2", "3", "6", "9/2", "9"];
const Exam: Shot = ({ t, T }) => {
  const R1 = 0.6, r = 0.2, phi = 2 * Math.PI * smooth((t - T.big + 0.2) / Math.max(1.4, T.four - T.big)), c = rollAt(phi, R1, r), four = Math.min(1.1, pop(t, T.four)), no = ramp(t, T.none, 0.3), bad = ramp(t, T.makers, 0.3);
  const V = shotAt(t, [{ at: 0, c: [0, 0, 0.45], h: 3.0, yaw: 0.04, pitch: 1.18 }, { at: T.exa.start, dur: 8, c: [0, 0, 0.45], h: 2.8, yaw: -0.04, pitch: 1.18 }]);
  return (
    <>
      <Room V={V} c="#7C8FA6">
        <RBox at={[0, 0.0, 0.5]} size={[2.55, 0.03, 3.5]} r={0.012} mat={clay("#FFFDF6", { rough: 0.95 })} />
        <group position={[0, 0.02, 0]}><Coin at={[0, 0, 0]} r={R1} bare /><Coin at={c.at} r={r} turn={c.turn} brass bare /></group>
        <Seg a={[1.62, 0.06, 0.2]} b={[1.42, 0.06, 1.5]} r={0.045} mat={clay("#F2C230")} /><Seg a={[1.42, 0.06, 1.5]} b={[1.395, 0.06, 1.66]} r={0.04} r2={0.008} mat={clay("#E9C9A0")} />
      </Room>
      <Tag p={[0, 0.05, 0]} view={V} on={four} bg="#FFD43B" size={64}>3 + 1 = 4</Tag>
      <div style={{ position: "absolute", left: 130, width: 820, top: 1080, display: "flex", justifyContent: "space-between", fontFamily: FONT, fontWeight: 850, fontSize: 46, color: "#2E2933" }}>
        {OPT.map((o, i) => <div key={o} style={{ width: 138, textAlign: "center", background: "#FFFFFF", border: `5px solid ${no > 0.5 ? "#B9B2BC" : "#2E2933"}`, color: no > 0.5 ? "#8B8490" : "#2E2933", borderRadius: 22, padding: "12px 0", transform: `translateY(${-10 * Math.max(0, Math.sin((t - T.none) * 9 - i * 0.8)) * no * (1 - bad)}px)` }}>{o}</div>)}
      </div>
      <Tag x={540} y={246} on={Math.min(1.06, pop(t, T.none)) * (1 - bad)} size={52}>իսկ որտե՞ղ է 4-ը</Tag>
      <Tag x={540} y={246} on={Math.min(1.06, pop(t, T.makers))} bg="#F3A3A0" size={52}>սխալը հարցի մեջ էր</Tag>
    </>
  );
};
const Students: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0.15, 1.0, 0], h: 2.9, yaw: 0.16, pitch: 0.08 }, { at: T.stu.start, dur: 6, c: [0.25, 1.05, 0], h: 2.75, yaw: 0.02, pitch: 0.08 }]);
  const n = Math.round(26 * smooth((t - T.papers + 0.3) / 1.6)), back = ramp(t, T.again, 1.2);
  return (
    <>
      <Studio view={V} at={[0.2, 1, 0]} area={3} bg="#DDEBDD" keyDir={[-3, 5.5, 5]} light={2.4}>
        <RBox at={[0, 1.7, -1.7]} size={[9, 4.4, 0.1]} r={0.01} mat={clay("#CFE2D2", { rough: 0.95 })} /><RBox at={[-0.5, 1.95, -1.6]} size={[2.6, 1.3, 0.06]} r={0.02} mat={clay("#3E6B57", { rough: 0.95 })} /><RBox at={[-0.5, 1.27, -1.55]} size={[2.7, 0.06, 0.12]} r={0.02} mat={clay("#B9875A")} />
        <Words at={[-0.5, 1.98, -1.56]} h={0.34} color="#FFFFFF">3 + 1 = 4</Words>
        {[-1.12, -0.5, 0.12].map((x, i) => <Toy key={i} at={[x, 0, 0.1 * (i === 1 ? 1.6 : 0)]} yaw={0.25 - 0.18 * i} scale={0.9} look={{ top: ["#5B8DEF", "#E4738F", "#F2A541"][i], hair: ["#2C2430", "#8A5A35", "#4A3428"][i], style: (["short", "bob", "curly"] as const)[i], legs: "#44507A", logo: false, skin: ["#EDB98F", "#F7CBA6", "#FAD8BA"][i] }}
          pose={{ hip: 0.012 * Math.sin(t * 4 + i * 2), arms: i === 1 ? [{ to: [-0.16, 1.12, 0.34], pole: [-1, -0.6, 0] }, { to: [0.16, 1.12, 0.34], pole: [1, -0.6, 0] }] : [{ swing: 0.1, bend: 0.3 }, { swing: 0.1, bend: 0.3 }], face: { eyes: 1, smile: 0.8, look: [0.4, 0] } }} />)}
        <RBox at={[-0.46, 1.03, 0.5]} size={[0.36, 0.25, 0.02]} r={0.006} rot={[-0.25, 0.07, 0]} mat={clay("#FFFFFF")} />{[0, 1, 2].map((i) => <RBox key={i} at={[-0.46, 1.09 - i * 0.055, 0.518 - i * 0.012]} size={[0.25 - 0.05 * i, 0.014, 0.004]} r={0.001} rot={[-0.25, 0.07, 0]} mat={clay("#7D7482")} shadow={false} />)}
        <RBox at={[1.32, 0.3, -0.1]} size={[1.0, 0.6, 0.8]} r={0.04} mat={clay("#B9875A", { rough: 0.7 })} />
        {Array.from({ length: n }, (_, i) => <RBox key={i} at={[1.32 + 0.04 * Math.sin(i * 2.3), 0.635 + 0.055 * i, -0.1 + 0.03 * Math.cos(i * 1.7)]} size={[0.62, 0.05, 0.46]} r={0.006} rot={[0, 0.12 * Math.sin(i * 1.9), 0]} mat={clay(i / 26 < back ? "#BFE3C4" : i % 2 ? "#FFFFFF" : "#F1ECE2")} />)}
      </Studio>
      <Tag p={[1.32, 0.75 + 0.055 * n, -0.1]} view={V} dy={-60} dx={-20} on={Math.min(1.06, pop(t, T.papers))} size={42}>մոտ 300 000</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the Earth does the same
const Year: Shot = ({ t, T }) => {
  const u = smooth((t - T.ear.start - 0.4) / Math.max(1, T.t366 - T.ear.start + 0.6)), phi = 2 * Math.PI * u, O = 1.12, p: V3 = [O * Math.sin(phi), 0, -O * Math.cos(phi)];
  const V = shotAt(t, [{ at: 0, c: [0, 0, 0.3], h: 3.5, yaw: 0, pitch: 1.0 }, { at: T.ear.start, dur: 8, c: [0, 0, 0.3], h: 3.3, yaw: 0.05, pitch: 1.04 }]);
  const box = (k: string, v: number, sub: string, bg: string, on: number) => <div style={{ width: 380, textAlign: "center", background: bg, border: "5px solid #2E2933", borderRadius: 28, padding: "10px 0 14px", opacity: on, lineHeight: 1.1 }}><div style={{ fontSize: 84 }}>{v}</div><div style={{ fontSize: 36 }}>{sub}</div>{k}</div>;
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={3.2} floor={false} bg="#CFC9F3" keyDir={[-3, 7, 3]} light={2.2} creases={0.4}>
        <Swarm max={70} shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} pts={Array.from({ length: 70 }, (_, i) => ({ p: [rnd(`yx${i}`, -4, 4), -1.4, rnd(`yz${i}`, -4, 5)] as V3, r: rnd(`yr${i}`, 0.012, 0.03) }))} />
        <mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { rough: 0.8 })}><torusGeometry args={[O, 0.009, 8, 140]} /></mesh>
        <group rotation={[-Math.PI / 2 + 0.55, 0, 0]}><Sun3 r={0.3} t={t} /></group>
        <group position={p}><Globe r={0.27} spin={-(366 / 24) * phi} /><Seg a={[0, 0.2, 0]} b={[0.42 * Math.cos((366 / 24) * phi), 0.24, 0.42 * Math.sin((366 / 24) * phi)]} r={0.022} mat={clay(RED)} /><Ball at={[0.42 * Math.cos((366 / 24) * phi), 0.24, 0.42 * Math.sin((366 / 24) * phi)]} r={0.05} mat={clay(RED)} /></group>
      </Studio>
      <div style={{ position: "absolute", left: 0, right: 0, top: 178, display: "flex", justifyContent: "center", gap: 28, fontFamily: FONT, fontWeight: 900, color: "#2E2933" }}>
        {box("", Math.round(365 * u), "օր", "#FFFFFF", ramp(t, T.ear.start + 0.2, 0.3))}{box("", Math.round(366 * u), "պտույտ", "#FFD43B", ramp(t, T.ear.start + 0.5, 0.3))}
      </div>
      <Tag x={540} y={1160} on={Math.min(1.06, pop(t, T.lost))} bg="#CFC2F7" size={46}>+ 1՝ Արեգակի շուրջը</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Play], [T.why.start - 0.05, Why], [T.exa.start - 0.05, Exam], [T.stu.start - 0.05, Students], [T.ear.start - 0.05, Year], [T.clo.start - 0.05, Play]], "Քանի՞ պտույտ|կանի", "Մեկ պտույտը|թաքնված է ճանապարհում", { dip: "#F8E8D2", size: 84 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.roll, name: "swish" }, { t: T.ask, name: "pop" }, { t: T.one0, name: "pluck1" }, { t: T.eq, name: "swish" }, { t: T.up, name: "ding" }, { t: T.two + 0.1, name: "ding" }, { t: T.open, name: "swish" }, { t: T.one, name: "pluck2" }, { t: T.m1, name: "pluck1" }, { t: T.m2, name: "pluck3" },
    { t: T.four, name: "pop" }, { t: T.makers, name: "thud" }, { t: T.papers, name: "whoosh" }, { t: T.lost, name: "chime" }];
};
export const ROLLING_COIN: StudioDef = { id: "RollingCoin3D", short: "rolling_coin", page: ["#F3D9B8", "#D9A978"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
