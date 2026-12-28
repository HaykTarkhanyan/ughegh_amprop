// "Why do pirates wear an eye patch?" (pirate_patch): the famous explanation is right about eyes, but nobody has found a pirate who did it.
//   hook    the captain lifts his patch, a healthy eye; the crew     idea   sunny deck, black hold, the patch goes up        eye     a doorway in the rock, a clock; a face half in light
//   test    the same dark room twice                                 record old portraits, a magnifier, a stamp              lost    eye, finger, arm and their silver (one disc = ten coins)
//   origin  three frames: caricature, book, cinema                   closing a kitchen at night, then the captain again
// Colours: yellow = light, dark blue = the dark, green = an eye that is ready for the dark, red = pirates. Numbers and sources: pirate_patch/FACTS.md.
import React from "react";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/pirate_patch.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, RBox, Seg, Studio, Tag, clay, gloss, metal, shotAt, walk } from "./studio";
import type { ToyLook, ToyPose, View } from "./studio";
import { ss } from "./parts/bighand";
import { EndRoom } from "./parts/endroom";
import { EyePerson } from "./parts/eyes";
import { Stamp } from "./parts/labels";
import { BX, Built, CY, build } from "./parts/merge";
import type { Part } from "./parts/merge";
import { canvasMat, withFont } from "./parts/paint";
import { Person } from "./parts/person";
import { COAT, Coins, Deck, Hold, Patch, Pirate, Portrait } from "./parts/pirates";
import type { Crew } from "./parts/pirates";
import { Table, Tick } from "./parts/things";
import { Hand, aimHand } from "./parts/toyhand";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  crew: S.at("hook", "Հո"),
  ide: S.beat("idea"), sun: S.at("idea", "Տախտակամածին"), ship: S.at("idea", "նավի"), run: S.at("idea", "Վազում"), under: S.at("idea", "Իսկ"), used: S.at("idea", "արդեն"), lift: S.at("idea", "բարձրացնում"),
  eye: S.beat("eye"), day: S.at("eye", "Արևոտ"), begin: S.at("eye", "սկզբում"), m10: S.at("eye", "10"), full: S.at("eye", "լրիվ"), half: S.at("eye", "կես"), each: S.at("eye", "Ու"), one: S.at("eye", "մեկը"), other: S.at("eye", "մյուսը"),
  tes: S.beat("test"), dark: S.at("test", "Լույսից"), n5: S.at("test", "5"), then: S.at("test", "Հետո"), enter: S.at("test", "նույնքան"), quick: S.at("test", "արագ"),
  rec: S.beat("record"), none: S.at("record", "Ոչ"), seek: S.at("record", "Հետազոտողները"), n300: S.at("record", "300"), zero: S.at("record", "աչքին"),
  los: S.beat("lost"), lostEye: S.at("lost", "Կորցրած"), n100: S.at("lost", "100"), finger: S.at("lost", "մատի"), arm: S.at("lost", "աջ"), n600: S.at("lost", "600"),
  ori: S.beat("origin"), carica: S.at("origin", "ծաղրանկարներից"), leg: S.at("origin", "փայտե"), tied: S.at("origin", "կապած"), books: S.at("origin", "գրողներն"), film: S.at("origin", "կինոն"),
  clo: S.beat("closing"), night: S.at("closing", "Գիշերը"), shut: S.at("closing", "աչքդ"), off: S.at("closing", "անջատելուց"), open: S.at("closing", "բացիր"), sees: S.at("closing", "կտեսնի"), last: S.at("closing", "Կապը"), works: S.at("closing", "աշխատում"),
  end: S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };
const NIGHT = "#141B33", SKY = "#BFE4F2", READY = "#37A862", SUN = "#FFC93C";
const YOU: ToyLook = { top: "#2C62C8", tee: true, legs: "#3F4C70", style: "curly" };
const blink = (t: number, at = 2.3) => { const u = ((t + 10) % at) / 0.16; return u < 1 ? 1 - Math.sin(Math.PI * u) : 1; };

// ---------------------------------------------------------------- the captain
const lifted = (k: number): { pose: ToyPose; hands: { i: 1; dir: V3; up: V3; pose: "point" }[] } => {
  const pose: ToyPose = { arms: [{ swing: 0.05, out: 0.25, bend: 0.5 }, { to: [lerp(0.3, 0.2, k), lerp(1.36, 1.56, k), lerp(0.34, 0.31, k)], pole: [1, -0.7, -0.1] }] };
  return { pose, hands: [{ i: 1, dir: [-0.62, 0.75, -0.12], up: [0.3, 0.3, 0.9], pose: "point" }] };
};
const Captain: React.FC<{ t: number; k: number; wink?: number; view: View; smile?: number }> = ({ t, k, wink = 0, view, smile = 0.7 }) => {
  const L = lifted(k);
  return (
    <Studio view={view} at={[0, 1.3, 0]} area={3.4} floor={false} bg={SKY} creases={0.7}>
      <Deck t={t} />
      <Pirate at={[0, 0, 0]} pose={{ ...L.pose, lean: 0.03, head: { yaw: 0.1 * Math.sin(t * 1.1) - 0.05, roll: -0.05 * k, pitch: 0.02 }, face: { smile, brow: 0.5 * k, blush: 0.4 } }} hands={L.hands} eyes={{ yaw: 0.05, open: 0.95, each: [blink(t), blink(t + 0.02) * (1 - wink)] }} crew={{ patch: k }} />
    </Studio>
  );
};
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.6, 0.1], h: 0.99, yaw: 0.12, pitch: 0.03 }, { at: 0.2, dur: 2.2, c: [0.01, 1.64, 0.1], h: 0.81, yaw: -0.08, pitch: 0.02 }]);
  return <Captain t={t} view={cam} k={ss(0.75, 1.15, t) * (1 - ss(T.crew + 1, T.crew + 1.2, t))} />;
};
const CREW: { x: number; z: number; look: ToyLook; crew: Crew; yaw: number }[] = [
  { x: 0, z: 0, look: COAT, crew: {}, yaw: 0 },
  { x: -0.66, z: -0.42, look: { top: "#E9E1D0", legs: "#5B4B6B", shoes: "#3A2C28", hair: "#B0652E", style: "short", logo: false }, crew: { hat: "bandana", beard: "#B0652E", side: -1 }, yaw: 0.12 },
  { x: 0.62, z: -0.4, look: { top: "#3E7C86", legs: "#4A3B34", hair: "#24202B", style: "short", shoes: "#3A2C28", logo: false, skin: "#D9A273" }, crew: { hat: "bandana", hatColor: "#F2A800", beard: "none" }, yaw: -0.12 },
  { x: -0.28, z: -1.05, look: { top: "#7B5EA7", legs: "#4A3B34", shoes: "#24202B", hair: "#8A8088", style: "bob", logo: false }, crew: { hatColor: "#4A3322", beard: "#8A8088", side: -1 }, yaw: 0.05 },
  { x: 0.4, z: -1.1, look: { top: "#4F8A4B", legs: "#3B3652", shoes: "#3A2C28", style: "bald", logo: false, skin: "#C98F63" }, crew: { hat: "none", beard: "#2C2430" }, yaw: -0.05 },
];
const CrewShot: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.crew, cam = shotAt(t, [{ at: 0, c: [0, 1.32, -0.3], h: 1.80, yaw: 0.16, pitch: 0.08 }, { at: T.crew, dur: 2.2, c: [0, 1.34, -0.3], h: 1.62, yaw: -0.05, pitch: 0.08 }]);
  return (
    <Studio view={cam} at={[0, 1.1, -0.3]} area={3.6} floor={false} bg={SKY} creases={0.7}>
      <Deck t={t} />
      {CREW.map((c, i) => <Pirate key={i} at={[c.x, 0.05 * Math.abs(Math.sin(u * 4 + i)) * clamp01(1.4 - u), c.z]} yaw={c.yaw} look={c.look} crew={c.crew} pose={{ arms: [{ swing: 0.05, out: 0.2, bend: 0.4 + 0.1 * i }, { swing: -0.05, out: 0.2, bend: 0.5 }], head: { yaw: 0.35 * Math.sin(t * 1.6 + i * 1.7), roll: 0.05 * Math.sin(t * 2 + i) }, face: { smile: i % 2 ? 0.2 : 0.8, brow: i % 2 ? -0.5 : 0.3 } }} eyes={{ yaw: 0.3 * Math.sin(t * 1.6 + i * 1.7), each: [blink(t + i * 0.7), blink(t + i * 0.7)], iris: ["#4B7A5A", "#6A4A2C", "#3F6FA8"][i % 3] }} />)}
    </Studio>
  );
};

// ---------------------------------------------------------------- deck and hold
const DeckWalk: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.ide.start) / (T.ship + 0.7 - T.ide.start)), x = lerp(-1.55, 0.05, u), down = ss(T.ship - 0.1, T.ship + 0.9, t), stop = clamp01((1 - u) * 14);
  const cam = shotAt(t, [{ at: 0, c: [-0.75, 1.25, 0], h: 2.51, yaw: 0.28, pitch: 0.16 }, { at: T.ide.start, dur: T.ship - T.ide.start, c: [0.35, 1.05, 0], h: 2.13, yaw: 0.05, pitch: 0.24 }, { at: T.ship, dur: 1.2, c: [0.75, 0.7, 0], h: 1.82, yaw: 0, pitch: 0.36 }]);
  const w = walk((x * 1) / 0.9);
  return (
    <Studio view={cam} at={[0.2, 1, 0]} area={3.6} floor={false} bg={SKY} creases={0.7} light={3}>
      <Deck t={t} hatch={[1.25, 0, 0.1]} />
      <Pirate at={[x + 0.12 * down, 0, 0.1]} yaw={Math.PI / 2 - 0.35} pose={{ ...(stop > 0.02 && u > 0 ? w : {}), lean: 0.04 + 0.28 * down, head: { yaw: -0.3 * (1 - down), pitch: 0.35 * down }, face: { smile: 0.5 } }} eyes={{ each: [blink(t), 1], pitch: -0.3 * down }} />
    </Studio>
  );
};
// the hold at brightness k: 0 what an eye from the sun sees, 1 what an eye used to the dark sees (cool, no colours of the day)
const Dark: React.FC<{ view: View; k: number; children: React.ReactNode; at?: V3 }> = ({ view, k, children, at = [0, 1, 0] }) => (
  <Studio view={view} at={at} area={3.6} floor={false} bg="#07080F" creases={0} light={lerp(0.1, 1.5, k)} ambient={lerp(0.07, 0.62, k)} keyColor="#B9CCF2">{children}</Studio>
);
const HoldShot: React.FC<ShotP> = ({ t, T }) => {
  const k = ss(T.lift - 0.1, T.lift + 0.7, t), u = t - T.run, g = 1 - k;
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.15, 0], h: 2.00, yaw: -0.2, pitch: 0.06 }, { at: T.run, dur: 3.2, c: [0.05, 1.3, 0.2], h: 1.63, yaw: 0.05, pitch: 0.05 }, { at: T.under - 0.1, dur: 1.6, c: [0.02, 1.58, 0.45], h: 0.85, yaw: 0.1, pitch: 0.02 }, { at: T.lift - 0.2, dur: 1.5, c: [0.05, 1.2, 0], h: 1.92, yaw: -0.06, pitch: 0.08 }]);
  const L = lifted(k), hold = ss(T.used, T.lift, t);
  const grope: ToyPose = { arms: [{ to: [-0.26 + 0.14 * Math.sin(u * 2.6), 1.12 + 0.1 * Math.sin(u * 3.1), 0.42], pole: [-1, -0.5, 0] }, { to: [0.26 + 0.14 * Math.sin(u * 2.2 + 1), 1.14 + 0.1 * Math.cos(u * 2.7), 0.42], pole: [1, -0.5, 0] }] };
  return (
    <Dark view={cam} k={lerp(0.13 + 0.12 * ss(T.under - 0.1, T.under + 1, t), 1, k)}>
      <Hold />
      <Pirate at={[-0.12, 0, 0.42]} yaw={0.12 * Math.sin(u * 0.9) * g} pose={{ ...(hold > 0.3 ? L.pose : grope), head: { yaw: 0.3 * Math.sin(u * 1.4) * g }, face: { smile: lerp(-0.4, 1, k), worry: 0.8 * g, brow: 0.4 } }} hands={hold > 0.3 ? L.hands : undefined} eyes={{ yaw: 0.3 * Math.sin(u * 1.4) * g, open: 1, each: [blink(t), 1] }} crew={{ patch: k }} />
    </Dark>
  );
};

// ---------------------------------------------------------------- the rock church and the clock
const ROCK = ["#C9B08A", "#BFA57E", "#D3BC97"];
const Rock: React.FC = () => (
  <group>
    <Built g={build("prock", () => {
      const p: Part[] = [];
      for (let i = 0; i < 46; i++) { const x = -3.4 + ((i * 0.777) % 6.8), y = ((i * 1.37) % 5.6); if (Math.abs(x) < 1.12 && y < 2.75) continue; p.push({ g: BX(1.5, 1.2, 0.9, 0.22), c: ROCK[i % 3], at: [x, y, -1.15 - 0.25 * ((i * 3) % 4) / 2], rot: [0.08 * ((i % 5) - 2), 0.12 * ((i % 7) - 3), 0.07 * ((i % 4) - 1.5)] }); }
      for (const s of [-1, 1]) p.push({ g: BX(0.28, 2.1, 0.5, 0.04), c: "#E2CFAC", at: [s * 0.66, 1.05, -0.72] }, { g: BX(0.36, 0.14, 0.58, 0.03), c: "#D3BC97", at: [s * 0.66, 2.08, -0.7] });
      for (let i = 0; i < 9; i++) { const a = (Math.PI * (i + 0.5)) / 9; p.push({ g: BX(0.28, 0.27, 0.5, 0.03), c: i % 2 ? "#E2CFAC" : "#D9C39D", at: [0.66 * Math.cos(a), 2.14 + 0.66 * Math.sin(a), -0.72], rot: [0, 0, a] }); }
      for (const s of [-1, 1]) p.push({ g: BX(3, 7, 0.3), c: "#BFA57E", at: [s * 2.2, 3, -1.3] }); p.push({ g: BX(3, 4, 0.3), c: "#C9B08A", at: [0, 4.9, -1.3] });
      for (let i = 0; i < 7; i++) p.push({ g: BX(9, 0.1, 1.6), c: ["#D8C5A0", "#CDB88F"][i % 2], at: [0, -0.05, -0.5 + i * 1.55] });
      return p;
    })} />
    <mesh position={[0, 1.35, -0.86]} material={clay("#0B0A12", { rough: 1, env: 0 })}><planeGeometry args={[1.3, 2.9]} /></mesh>
  </group>
);
const DRAWN = <Tag x={250} y={236} on={1} bg="#FFFDF7" size={38}>նկարազարդում</Tag>; // not a copy of the real place
const Door: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.day + 0.1) / (T.begin - T.day + 0.35)), z = lerp(1.5, -0.62, u);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.6, -0.4], h: 3.11, yaw: 0.25, pitch: 0.06 }, { at: T.day, dur: T.begin - T.day + 0.3, c: [0, 1.4, -0.5], h: 2.29, yaw: 0.06, pitch: 0.05 }]);
  return <><Studio view={cam} at={[0, 1.2, 0]} area={4.2} floor={false} bg="#BFE4F2" creases={0.7} light={3.1}><Rock /><Person at={[0, 0, z]} yaw={Math.PI} look={YOU} pose={{ ...walk((1.5 - z) / 0.9) }} /></Studio>{DRAWN}</>;
};
const cross = () => build("pcross", () => {
  const S = "#C98B66", L = "#E3AD88", p: Part[] = [{ g: BX(1.2, 2, 0.24, 0.05), c: S, at: [0, 1.15, 0] }, { g: BX(1.34, 0.2, 0.34, 0.03), c: "#B87A57", at: [0, 0.1, 0] }, { g: BX(0.13, 1.02, 0.08, 0.02), c: L, at: [0, 1.36, 0.14] }, { g: BX(0.78, 0.13, 0.08, 0.02), c: L, at: [0, 1.52, 0.14] }];
  for (const [x, y] of [[0, 1.89], [0.41, 1.52], [-0.41, 1.52], [0, 0.86]]) for (const [a, b] of [[0.06, 0.03], [-0.06, 0.03], [0, -0.05]]) p.push({ g: CY(0.045, 0.08, 16), c: L, at: [x + a, y + b, 0.14], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; p.push({ g: CY(0.036, 0.07, 14), c: L, at: [0.24 * Math.cos(a), 0.58 + 0.24 * Math.sin(a), 0.14], rot: [Math.PI / 2, 0, 0] }); }
  p.push({ g: CY(0.12, 0.08, 24), c: L, at: [0, 0.58, 0.13], rot: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) p.push({ g: BX(0.075, 0.075, 0.05, 0.01), c: i % 2 ? L : "#D79C77", at: [s * 0.53, 0.35 + i * 0.165, 0.12], rot: [0, 0, Math.PI / 4] });
  return p;
});
const Inside: React.FC<ShotP> = ({ t, T }) => {
  const min = lerp(0, 10, ss(T.begin + 0.5, T.m10 + 0.3, t)) + 20 * ss(T.full, T.half + 0.4, t), k = 0.05 + 0.5 * ss(0, 10, min) + 0.45 * ss(10, 30, min);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0], h: 2.66, yaw: -0.16, pitch: 0.05 }, { at: T.begin + 0.3, dur: T.each - T.begin - 0.3, c: [0, 1.32, 0], h: 2.28, yaw: 0.1, pitch: 0.05 }]);
  return (
    <Dark view={cam} k={k} at={[0, 1.2, 0]}>
      <Built g={build("pcave", () => { const p: Part[] = []; for (let i = 0; i < 40; i++) p.push({ g: BX(1.3, 1.1, 0.7, 0.2), c: ["#8F7D66", "#85745E", "#9A876E"][i % 3], at: [-3 + ((i * 0.777) % 6), ((i * 1.37) % 4.6), -1.1 - 0.12 * ((i * 3) % 4)], rot: [0.06 * ((i % 5) - 2), 0.1 * ((i % 7) - 3), 0.06 * ((i % 4) - 1.5)] }); p.push({ g: BX(9, 7, 0.2), c: "#7A6A55", at: [0, 3, -1.75] }, { g: BX(9, 0.1, 12), c: "#7C6B57", at: [0, -0.05, 4.5] }); return p; })} />
      <Built g={cross()} at={[-0.34, 0, -0.45]} rot={[0, 0.1, 0]} />
      <Person at={[0.62, 0, 0.3]} yaw={Math.PI + 0.55} look={YOU} pose={{ head: { yaw: 0.25 * Math.sin(t * 1.3) }, arms: min < 6 ? [{ to: [-0.26, 1.1 + 0.08 * Math.sin(t * 3), 0.4], pole: [-1, -0.5, 0] }, { to: [0.26, 1.1 + 0.08 * Math.cos(t * 2.7), 0.4], pole: [1, -0.5, 0] }] : [{ swing: 0.1, bend: 0.2 }, { swing: -0.1, bend: 0.2 }] }} />
    </Dark>
  );
};
// a clock on the page (it stays bright when the picture is black)
const Dial: React.FC<{ x: number; y: number; r?: number; min: number; label: string; on?: number }> = ({ x, y, r = 92, min, label, on = 1 }) => {
  const a = (min / 60) * Math.PI * 2, big = a > Math.PI ? 1 : 0;
  return on <= 0.02 ? null : (
    <div style={{ position: "absolute", left: x - r - 10, top: y - r - 10, opacity: clamp01(on), width: 2 * r + 20 }}>
      <svg width={2 * r + 20} height={2 * r + 20} viewBox={`${-r - 10} ${-r - 10} ${2 * r + 20} ${2 * r + 20}`}>
        <circle r={r} fill="#FFFDF7" stroke="#2E2933" strokeWidth={9} />
        {min > 0.2 ? <path d={`M0 0 L0 ${-r * 0.82} A${r * 0.82} ${r * 0.82} 0 ${big} 1 ${r * 0.82 * Math.sin(a)} ${-r * 0.82 * Math.cos(a)} Z`} fill={SUN} /> : null}
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} x2={0} y1={-r * 0.92} y2={-r * (i % 3 ? 0.8 : 0.7)} stroke="#2E2933" strokeWidth={i % 3 ? 4 : 7} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={r * 0.74 * Math.sin(a)} y2={-r * 0.74 * Math.cos(a)} stroke="#D7263D" strokeWidth={9} strokeLinecap="round" /><circle r={9} fill="#D7263D" />
      </svg>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, textAlign: "center", color: "#FFFFFF", WebkitTextStroke: "10px #2E2933", paintOrder: "stroke", marginTop: -6, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};
const InsideD: React.FC<ShotP> = ({ t, T }) => {
  const min = lerp(0, 10, ss(T.begin + 0.5, T.m10 + 0.3, t)) + 20 * ss(T.full, T.half + 0.4, t);
  return <><Inside t={t} T={T} />{DRAWN}<Dial x={800} y={440} min={min} label={`${Math.round(min)} րոպե`} on={ramp(t, T.begin + 0.2, 0.3)} /></>;
};
const Gauge: React.FC<{ x: number; k: number; color: string; on: number }> = ({ x, k, color, on }) => (
  <div style={{ position: "absolute", left: x - 165, top: 1080, width: 330, height: 46, borderRadius: 23, background: "#FFFDF7", border: "7px solid #2E2933", opacity: clamp01(on), overflow: "hidden", boxSizing: "border-box" }}><div style={{ width: `${100 * clamp01(k)}%`, height: "100%", background: color }} /></div>
);
const HalfFace: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.6, 0.1], h: 0.74, yaw: 0, pitch: 0 }, { at: T.each, dur: T.eye.end - T.each, c: [0, 1.6, 0.1], h: 0.62, yaw: 0, pitch: 0 }]);
  const fill = ss(T.one + 0.8, T.other + 1.6, t);
  return (
    <>
      <Studio view={cam} at={[0, 1.5, 0]} area={1.6} floor={false} bg="#FFE9A8" creases={0.7}><EyePerson at={[0, 0, 0]} look={YOU} pose={{ face: { smile: 0.8, brow: 0.3 } }} eyes={{ each: [blink(t, 2.7), blink(t, 2.7)], open: 1 }} /></Studio>
      <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: 1920, background: "#46528C", mixBlendMode: "multiply" }} /><div style={{ position: "absolute", left: 536, top: 0, width: 8, height: 1920, background: "#FFFDF7" }} />
      <Tag x={300} y={410} on={pop(t, T.one)} bg={SUN} size={50}>լույսի մեջ</Tag><Tag x={770} y={410} on={pop(t, T.other)} bg={READY} ink="#FFFFFF" size={50}>պատրաստ</Tag>
      <Gauge x={300} k={0.06} color={SUN} on={ramp(t, T.one, 0.3)} /><Gauge x={780} k={lerp(0.06, 1, fill)} color={READY} on={ramp(t, T.one, 0.3)} />
    </>
  );
};

// ---------------------------------------------------------------- the test room
const THINGS: { x: number; z: number; d: React.ReactNode }[] = [
  { x: -0.55, z: 0.12, d: <Ball at={[0, 0.09, 0]} r={0.09} mat={gloss("#E4572E")} /> },
  { x: -0.18, z: 0.2, d: <><mesh position={[0, 0.075, 0]} geometry={CY(0.06, 0.15, 28)} material={gloss("#3FA79A")} castShadow /><mesh position={[0.075, 0.08, 0]} material={gloss("#3FA79A")}><torusGeometry args={[0.035, 0.011, 10, 24]} /></mesh></> },
  { x: 0.2, z: 0.14, d: <RBox at={[0, 0.075, 0]} size={[0.15, 0.15, 0.15]} r={0.02} mat={gloss("#F2C14E")} /> },
  { x: 0.56, z: 0.2, d: <><mesh position={[0, 0.1, 0]} rotation={[0, 0, 0]} geometry={CY(0.085, 0.2, 28, 0.01)} material={gloss("#8A5BC0")} castShadow /></> },
];
const Room: React.FC<{ t: number; view: View; k: number; got: number[]; pose: ToyPose; eyes?: React.ComponentProps<typeof EyePerson>["eyes"]; patch?: number; dark?: boolean }> = ({ t, view, k, got, pose, eyes, patch, dark = true }) => {
  const inner = (
    <>
      <Built g={build("proom", () => { const p: Part[] = [{ g: BX(9, 5, 0.1), c: "#C9D3E6", at: [0, 2.5, -1.1] }, { g: BX(9, 0.18, 0.06), c: "#F4F6FA", at: [0, 0.09, -1.03] }]; for (let i = 0; i < 16; i++) p.push({ g: BX(0.5, 0.06, 8), c: i % 2 ? "#B79C80" : "#C1A78B", at: [-3.75 + i * 0.5, -0.03, 2.5] }); for (const y of [1.25, 1.9]) p.push({ g: BX(1.3, 0.05, 0.3), c: "#8F7358", at: [-1.35, y, -0.9] }); for (let i = 0; i < 7; i++) p.push({ g: BX(0.09, 0.3 + 0.03 * (i % 3), 0.2), c: ["#B5524B", "#4F7CAC", "#7FB069"][i % 3], at: [-1.8 + i * 0.12, 1.43, -0.9] }); return p; })} />
      <Table at={[0, 0, 0.42]} w={1.6} d={0.75} h={0.86} color="#E8D9C4" />
      <group position={[0, 0.86, 0.68]}><RBox at={[0, 0.035, 0]} size={[1.0, 0.07, 0.2]} r={0.02} mat={clay("#6B7690")} /></group>
      {THINGS.map((o, i) => { const g = clamp01(got[i]), e = g * g * (3 - 2 * g); return <group key={i} position={[lerp(o.x, -0.36 + 0.24 * i, e), 0.86 + 0.07 * e + 0.35 * Math.sin(Math.PI * e), lerp(0.42 + o.z - 0.1, 0.68, e)]} scale={0.95}>{o.d}{g >= 1 ? <Tick at={[0, 0.32, 0]} s={0.8 * pop(got[i], 1)} /> : null}</group>; })}
      <EyePerson at={[0, 0, -0.25]} look={YOU} pose={pose} eyes={eyes} onHead={patch === undefined ? null : <Patch k={patch} />} />
    </>
  );
  return dark ? <Dark view={view} k={k} at={[0, 1, 0]}>{inner}</Dark> : <Studio view={view} at={[0, 1, 0]} area={3} floor={false} bg="#DCE6F4" creases={0.7}>{inner}</Studio>;
};
const rest: ToyPose = { arms: [{ to: [-0.3, 0.95, 0.36], pole: [-1, -0.4, -0.2] }, { to: [0.3, 0.95, 0.36], pole: [1, -0.4, -0.2] }], face: { smile: 0.6 } };
const TestLit: React.FC<ShotP> = ({ t, T }) => {
  const second = t > T.then - 0.3, cam = shotAt(t, second ? [{ at: 0, c: [0, 1.4, 0], h: 1.56, yaw: -0.12, pitch: 0.06 }, { at: T.then - 0.2, dur: 1.8, c: [0, 1.5, 0], h: 1.25, yaw: 0.05, pitch: 0.05 }] : [{ at: 0, c: [0, 1.2, 0], h: 2.11, yaw: 0.16, pitch: 0.12 }, { at: T.tes.start, dur: 2.6, c: [0, 1.25, 0], h: 1.79, yaw: -0.04, pitch: 0.1 }]);
  const min = 30 * ss(T.then + 0.3, T.then + 1.6, t);
  return <><Room t={t} view={cam} k={1} dark={false} got={[0, 0, 0, 0]} pose={{ ...rest, head: { yaw: 0.2 * Math.sin(t * 1.5) } }} eyes={{ each: [blink(t), 1] }} patch={second ? 0 : undefined} />{second ? <Dial x={790} y={440} min={min} label={`${Math.round(min)} րոպե`} on={pop(t, T.then + 0.1)} /> : null}</>;
};
const Run1: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.dark, cam = shotAt(t, [{ at: 0, c: [0, 1.15, 0.1], h: 1.87, yaw: 0.12, pitch: 0.14 }, { at: T.dark, dur: 4.2, c: [0, 1.15, 0.1], h: 1.64, yaw: -0.08, pitch: 0.14 }]);
  const min = 5 * ss(T.dark + 0.8, T.n5 + 0.3, t), fin = [0.9, 2.1, 3.0, 3.7].map((d) => clamp01((u - d) / 0.4));
  const pose: ToyPose = { arms: [{ to: [-0.35 + 0.25 * Math.sin(u * 2.3), 0.98 + 0.05 * Math.sin(u * 5), 0.44], pole: [-1, -0.4, -0.2] }, { to: [0.35 + 0.25 * Math.sin(u * 2.9 + 2), 0.98 + 0.05 * Math.cos(u * 4.3), 0.44], pole: [1, -0.4, -0.2] }], head: { yaw: 0.4 * Math.sin(u * 1.7), pitch: 0.12 }, face: { worry: 1, smile: -0.6, sweat: 1 } };
  return <><Room t={t} view={cam} k={0.2} got={fin} pose={pose} eyes={{ yaw: 0.35 * Math.sin(u * 2.6), pitch: -0.2 }} /><Dial x={790} y={440} min={min} label={`${Math.round(min)} րոպե`} /></>;
};
const Run2: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.enter + 0.2, cam = shotAt(t, [{ at: 0, c: [0, 1.15, 0.1], h: 1.87, yaw: -0.1, pitch: 0.14 }, { at: T.enter - 0.2, dur: 3.4, c: [0, 1.2, 0.1], h: 1.60, yaw: 0.08, pitch: 0.14 }]);
  const got = [0.75, 1.1, 1.45, 1.8].map((d) => clamp01((u - d) / 0.32)), a = got.findIndex((g) => g < 1), done = a < 0, h: V3 = done ? [0.34, 1.45, 0.25] : [THINGS[a].x, 1.0, 0.45];
  const pose: ToyPose = { arms: [done ? { to: [-0.34, 1.45, 0.25], pole: [-1, -0.4, 0] } : { to: a < 2 ? h : [-0.3, 0.97, 0.36], pole: [-1, -0.4, -0.2] }, done ? { to: h, pole: [1, -0.4, 0] } : { to: a >= 2 ? h : [0.3, 0.97, 0.36], pole: [1, -0.4, -0.2] }], head: { pitch: done ? 0 : 0.14, yaw: done ? 0 : 0.25 * (a - 1.5) }, face: { smile: 1, open: done ? 0.4 : 0 } };
  return <><Room t={t} view={cam} k={lerp(0.2, 0.62, ss(0.25, 0.7, u))} got={got} pose={pose} eyes={{ pitch: done ? 0 : -0.25 }} patch={ss(0.2, 0.5, u)} /><Tag x={610} y={400} on={pop(t, T.quick - 0.1)} bg={READY} ink="#FFFFFF" size={56}>շատ ավելի արագ</Tag></>;
};

// ---------------------------------------------------------------- the archive
const SPOTS: V3[] = [[-0.62, 2.12, 0], [0.62, 2.12, 0], [-0.62, 0.86, 0], [0.62, 0.86, 0], [0, 1.5, 0.02]];
const Archive: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.45, 0], h: 2.66, yaw: 0.18, pitch: 0.02 }, { at: T.rec.start, dur: 3.6, c: [0, 1.4, 0], h: 2.32, yaw: -0.05, pitch: 0.02 }, { at: T.seek, dur: 6.5, c: [0, 1.4, 0], h: 2.09, yaw: 0.07, pitch: 0.02 }]);
  const stops = [T.seek, T.seek + 1.4, T.n300 + 0.6, T.n300 + 1.9, T.zero + 0.6], order = [0, 1, 3, 2, 4];
  let p: V3 = [1.7, 0.3, 0.35];
  stops.forEach((s, i) => { const k = ss(s - 0.35, s + 0.25, t), q = SPOTS[order[i]]; p = [lerp(p[0], q[0], k), lerp(p[1], q[1] + 0.03, k), 0.35]; });
  return (
    <Studio view={cam} at={[0, 1.4, 0]} area={3.2} floor={false} bg="#5E7F78" creases={0.7}>
      <Built g={build("pwall", () => { const q: Part[] = [{ g: BX(9, 7, 0.1), c: "#6E938A", at: [0, 1.5, -0.12] }]; for (let i = 0; i < 18; i++) q.push({ g: BX(0.04, 7, 0.03), c: "#66897F", at: [-3.8 + i * 0.45, 1.5, -0.06] }); return q; })} />
      {SPOTS.slice(0, 4).map((s, i) => <Portrait key={i} at={s} v={[0, 1, 2, 3][i]} w={0.82} rot={[0, 0, [0.03, -0.03, -0.02, 0.025][i]]} frame={["#8A5230", "#B98A3E", "#6A4430", "#8A5230"][i]} />)}
      <group position={p} rotation={[0, 0, -0.5]}><mesh material={metal("#E3B23C")} castShadow><torusGeometry args={[0.27, 0.032, 16, 56]} /></mesh><mesh material={clay("#DFF4FF", { opacity: 0.2, rough: 0.05, coat: 1, env: 1.4 })}><circleGeometry args={[0.26, 48]} /></mesh><Seg a={[0, -0.29, 0]} b={[0, -0.72, 0]} r={0.036} r2={0.044} mat={clay("#3A2C28", { rough: 0.4, coat: 0.6 })} /></group>
    </Studio>
  );
};
const ArchiveD: React.FC<ShotP> = ({ t, T }) => <><Archive t={t} T={T} /><Stamp x={520} y={740} on={ramp(t, T.none + 0.35, 0.18) * (1 - ramp(t, T.seek - 0.35, 0.25))} color="#C8202E" size={74}>գրառում չկա</Stamp><Tag x={520} y={236} on={pop(t, T.n300)} bg="#FFFDF7" size={50}>մոտ 300 տարի առաջ</Tag><Stamp x={520} y={740} on={ramp(t, T.zero + 1.15, 0.18)} color="#C8202E" size={74}>ոչ մի աչքի կապ</Stamp></>;

// ---------------------------------------------------------------- the price of an eye
const OneEyed: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 1.25, yaw: -0.2, pitch: 0.04 }, { at: T.los.start, dur: 2.8, c: [0, 1.58, 0.1], h: 0.92, yaw: 0.04, pitch: 0.02 }]);
  return <Studio view={cam} at={[0, 1.3, 0]} area={3.2} floor={false} bg={SKY} creases={0.7}><Deck t={t} /><Pirate look={CREW[1].look} crew={{ hat: "bandana", beard: "#B0652E", patch: null, scar: true }} pose={{ arms: [{ to: [-0.2, 1.06, 0.2], pole: [-1, -0.3, 0] }, { to: [0.2, 1.04, 0.2], pole: [1, -0.3, 0] }], head: { yaw: 0.15 * Math.sin(t * 1.4) }, face: { smile: 0.5, brow: 0.4 } }} eyes={{ each: [blink(t), 0], yaw: 0.2 * Math.sin(t * 1.4) }} /></Studio>;
};
const Prices: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.2, 0.1], h: 1.19, yaw: 0.1, pitch: 0.26 }, { at: T.lostEye, dur: 3, c: [-0.3, 1.2, 0.1], h: 1.04, yaw: 0, pitch: 0.24 }, { at: T.arm - 0.5, dur: 1.2, c: [0.1, 1.22, 0.1], h: 1.56, yaw: 0, pitch: 0.24 }]);
  const n = (a: number, k: number, d = 0.7) => Math.round(k * clamp01((t - a) / d)), B = 0.9, e = pop(t, T.lostEye + 0.15), f = pop(t, T.finger - 0.3), h = pop(t, T.arm - 0.1);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.4} floor={false} bg="#3C4A63" creases={0.7}>
        <Built g={build("pcabin", () => { const p: Part[] = []; for (let i = 0; i < 16; i++) p.push({ g: BX(8, 0.29, 0.08, 0.01), c: ["#A87B4F", "#9E7247", "#B28456"][i % 3], at: [0, 0.15 + i * 0.3, -0.95] }); for (let i = 0; i < 9; i++) p.push({ g: BX(3.6, 0.1, 0.2, 0.012), c: ["#7A4A2C", "#83512F", "#704327"][i % 3], at: [0, B - 0.05, -0.55 + i * 0.205] }); p.push({ g: BX(3.6, 3, 0.1), c: "#5E3A24", at: [0, B - 1.6, 1.1] }); return p; })} />
        <group position={[-0.5, B, -0.1]} scale={Math.max(0.001, e)}><mesh position={[0, 0.08, 0]} geometry={CY(0.12, 0.16, 32, 0.09)} material={metal("#E3B23C")} castShadow /><group position={[0, 0.28, 0]} rotation={[-0.22, 0, 0]}><Ball at={[0, 0, 0]} r={0.14} mat={gloss("#FFFFFF", { rough: 0.16 })} /><Ball at={[0, 0, 0.062]} r={[0.082, 0.082, 0.083]} mat={gloss("#3F8FC4")} /><Ball at={[0, 0, 0.092]} r={[0.043, 0.043, 0.058]} mat={gloss("#14111A")} /></group></group>
        <group position={[-0.02, B, -0.1]} scale={Math.max(0.001, f)}><mesh position={[0, 0.08, 0]} geometry={CY(0.12, 0.16, 32, 0.08)} material={metal("#E3B23C")} castShadow /><group position={[0, 0.08, 0]} scale={1.2}><Seg a={[0, 0.08, 0]} b={[0, 0.26, 0.015]} r={0.052} r2={0.045} mat={clay("#F7CBA6", { rough: 0.55 })} /><Ball at={[0, 0.285, 0.05]} r={[0.03, 0.036, 0.016]} mat={gloss("#FBE3D2")} /></group></group>
        <group position={[0.53, B, -0.25]} scale={Math.max(0.001, h)}><mesh position={[0, 0.03, 0]} geometry={CY(0.13, 0.06, 32)} material={metal("#E3B23C")} castShadow /><Seg a={[0, 0.1, 0]} b={[0, 0.5, 0]} r={0.09} r2={0.07} mat={clay("#B5262F", { rough: 0.8 })} /><Seg a={[0, 0.5, 0]} b={[0, 0.56, 0]} r={0.05} mat={clay("#F7CBA6", { rough: 0.55 })} /><Hand at={[0, 0.66, 0]} q={aimHand([0, 1, 0], [0, 0, -1])} scale={1.25} pose="open" /></group>
        <Coins at={[-0.5, B, 0.55]} n={n(T.n100 - 0.1, 10)} /><Coins at={[-0.02, B, 0.55]} n={n(T.finger - 0.1, 10)} />
        {[0, 1, 2, 3, 4, 5].map((i) => <Coins key={i} at={[0.37 + (i % 3) * 0.165, B, 0.38 + Math.floor(i / 3) * 0.18]} n={n(T.n600 - 0.3 + 0.09 * i, 10, 0.35)} />)}
      </Studio>
      <Tag p={[-0.5, B + 0.56, 0]} view={cam} on={pop(t, T.n100)} bg="#FFFDF7" size={56}>100</Tag><Tag p={[-0.02, B + 0.6, 0]} view={cam} on={pop(t, T.finger + 0.2)} bg="#FFFDF7" size={56}>100</Tag><Tag p={[0.53, B + 1.12, -0.2]} view={cam} on={pop(t, T.n600)} bg="#FFD43B" size={64}>600</Tag><Tag x={330} y={236} on={pop(t, T.n100 + 0.2)} bg="#FFFDF7" size={40}>1 սկավառակ = 10 դրամ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- caricature, book, cinema
const FR = 3.1;
const Sailor: React.FC<{ t: number }> = ({ t }) => (
  <Pirate at={[0, 0.0, 0.1]} yaw={0.32} look={{ top: "#33538C", legs: "#E9E1D0", shoes: "#3A2C28", hair: "#8A8088", style: "bob", logo: false }} crew={{ hatColor: "#3A3A48", beard: "none" }}
    pose={{ side: 0.05 * Math.sin(t * 2.2), feet: [{ p: [-0.12, 0.42, -0.36], pitch: 1.2 }, { p: [0.11, 0, 0.04] }], arms: [{ to: [-0.4, 0.92, 0.16], pole: [-1, 0, -0.3] }, { to: [0.32, 1.52 + 0.05 * Math.sin(t * 4), 0.28], pole: [1, -0.5, 0] }], face: { smile: 0.9, blush: 1 } }} eyes={{ each: [blink(t), 1] }}>
    <Seg a={[-0.12, 0.47, 0.02]} b={[-0.12, 0.03, 0.02]} r={0.062} r2={0.036} mat={clay("#A8703F", { rough: 0.7 })} /><Seg a={[-0.42, 1.0, 0.16]} b={[-0.5, 0.0, 0.2]} r={0.022} mat={clay("#7A4A2C")} />
  </Pirate>
);
const Frame: React.FC<{ x: number; w: number; h: number; back: string; color?: string; children?: React.ReactNode }> = ({ x, w, h, back, color = "#B98A3E", children }) => (
  <group position={[x, 0, 0]}>
    <RBox at={[0, h / 2, -0.55]} size={[w, h, 0.04]} r={0.01} mat={clay(back, { rough: 0.95 })} />
    {[-1, 1].map((s) => <RBox key={s} at={[s * (w / 2 + 0.06), h / 2, -0.1]} size={[0.14, h + 0.26, 0.95]} r={0.03} mat={gloss(color)} />)}{[0, 1].map((s) => <RBox key={s} at={[0, s ? h + 0.06 : -0.06, -0.1]} size={[w + 0.26, 0.14, 0.95]} r={0.03} mat={gloss(color)} />)}
    {children}
  </group>
);
const bookPage = (side: number) => canvasMat(`pbook${side}`, 500, 700, (g) => {
  g.fillStyle = "#FBF1DA"; g.fillRect(0, 0, 500, 700); g.fillStyle = "#6E5A48";
  if (side > 0) { for (let i = 0; i < 17; i++) g.fillRect(60, 70 + i * 34, i % 5 === 4 ? 210 : 380, 9); return; }
  for (let i = 0; i < 4; i++) g.fillRect(60, 560 + i * 32, i === 3 ? 200 : 380, 9);
});
const Origin: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 2.66, yaw: 0.16, pitch: 0.05 }, { at: T.ori.start, dur: 3.2, c: [0, 1.2, 0], h: 2.20, yaw: 0.03, pitch: 0.04 }, { at: T.leg - 0.25, dur: 0.8, c: [-0.02, 0.8, 0.1], h: 1.5, yaw: -0.05, pitch: 0.04 }, { at: T.tied - 0.2, dur: 0.7, c: [0.02, 1.45, 0.1], h: 1.29, yaw: 0.05, pitch: 0.03 }, { at: T.books - 0.85, dur: 0.65, c: [FR, 1.2, 0], h: 2.05, yaw: 0.05, pitch: 0.05 }, { at: T.film - 0.15, dur: 0.6, c: [2 * FR, 1.35, 0], h: 2.43, yaw: 0.02, pitch: 0.03 }, { at: T.film + 0.55, dur: 2.2, c: [2 * FR, 1.35, 0], h: 2.20, yaw: -0.05, pitch: 0.03 }]);
  const u = t - T.film;
  return (
    <Studio view={cam} at={[cam.look[0], 1.2, 0]} area={3.4} floor={false} bg="#8E3B46" creases={0.7}>
      <Built g={build("pgallery", () => { const p: Part[] = [{ g: BX(16, 8, 0.1), c: "#A24551", at: [FR, 2, -0.64] }, { g: BX(16, 0.1, 6), c: "#C99A66", at: [FR, -0.72, 2.4] }, { g: BX(16, 0.3, 0.1), c: "#F3E6D0", at: [FR, -0.52, -0.56] }]; for (let i = 0; i < 26; i++) p.push({ g: BX(0.22, 8, 0.02), c: "#AC4E5A", at: [FR - 7.6 + i * 0.6, 2, -0.585] }); return p; })} />
      <Frame x={0} w={1.55} h={2.3} back="#F0E0BE"><Sailor t={t} /></Frame>
      <group position={[FR, 0.2, 0]}>
        {[-1, 1].map((s) => <group key={s} position={[s * 0.02, 0.98, -0.1]} rotation={[0, -s * 0.24, 0]}><RBox at={[s * 0.41, 0, -0.05]} size={[0.86, 1.2, 0.03]} r={0.012} mat={clay("#7E2B34")} /><RBox at={[s * 0.4, 0, -0.012]} size={[0.8, 1.12, 0.05]} r={0.01} mat={clay("#F3E6CB")} /><mesh position={[s * 0.4, 0, 0.0145]} material={bookPage(s)}><planeGeometry args={[0.79, 1.11]} /></mesh>{s < 0 ? <group position={[-0.4, 0.14, 0.0]}><Portrait at={[0, 0, 0]} v={1} patch w={0.56} frame="#C9A77A" /></group> : null}</group>)}
        <RBox at={[0, 0.3, 0]} size={[1.5, 0.12, 0.5]} r={0.03} mat={clay("#6A4430")} /><Seg a={[0, 0.25, 0]} b={[0, -0.9, 0]} r={0.07} mat={clay("#6A4430")} />
      </group>
      <group position={[2 * FR, 0, 0]}>
        <RBox at={[0, 1.45, -0.55]} size={[2.1, 2.1, 0.05]} r={0.02} mat={clay("#FFF3CE", { emissive: "#FFE9A8", glow: 0.35 })} />{[-1, 1].map((s) => <group key={s}>{[0, 1, 2].map((i) => <Seg key={i} a={[s * (1.02 + i * 0.12), 2.7, -0.42 + 0.05 * (i % 2)]} b={[s * (1.02 + i * 0.12), -0.6, -0.42 + 0.05 * (i % 2)]} r={0.075} mat={clay("#C8202E", { rough: 0.7 })} />)}</group>)}<RBox at={[0, 2.66, -0.4]} size={[2.9, 0.36, 0.2]} r={0.06} mat={clay("#A81B28")} />
        <Pirate at={[0.02, 0.42, -0.12]} scale={0.92} yaw={0.1 * Math.sin(u * 2)} pose={{ arms: [{ to: [-0.24, 0.98, 0.2], pole: [-1, 0, -0.2] }, { to: [0.36, 1.42 + 0.06 * Math.sin(u * 6), 0.3], pole: [1, -0.4, 0] }], face: { smile: 1, open: 0.4 }, lean: 0.03 }} eyes={{ each: [blink(t), 1] }}><Seg a={[0.4, 1.5 + 0.06 * Math.sin(u * 6), 0.36]} b={[0.62, 2.02 + 0.1 * Math.sin(u * 6), 0.4]} r={0.022} r2={0.008} mat={metal("#DCE3EA")} /></Pirate>
        {[-0.72, 0, 0.72].map((x, i) => <group key={x} position={[x, -0.62, 0.95]}><Ball at={[0, 0.72, 0]} r={0.19} mat={clay(["#3A2C28", "#6A4A2C", "#24202B"][i])} /><RBox at={[0, 0.26, 0.04]} size={[0.56, 0.62, 0.2]} r={0.09} mat={clay("#5B1F2A")} /></group>)}
      </group>
    </Studio>
  );
};

// ---------------------------------------------------------------- the kitchen at night
const Kitchen: React.FC<ShotP> = ({ t, T }) => {
  const on = ss(T.shut + 0.7, T.shut + 0.8, t) * (1 - ss(T.off + 0.35, T.off + 0.45, t)), see = ss(T.open + 0.2, T.open + 0.8, t), eye = 1 - ss(T.shut, T.shut + 0.2, t) * (1 - ss(T.open, T.open + 0.25, t));
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.25, 0], h: 2.15, yaw: 0.16, pitch: 0.06 }, { at: T.clo.start, dur: T.shut - T.clo.start - 0.3, c: [0, 1.45, 0], h: 1.48, yaw: -0.02, pitch: 0.05 }, { at: T.shut - 0.2, dur: 0.8, c: [0, 1.6, 0.1], h: 1.00, yaw: 0.04, pitch: 0.03 }, { at: T.off + 0.6, dur: 1.6, c: [0, 1.55, 0.1], h: 1.11, yaw: -0.06, pitch: 0.03 }, { at: T.open + 0.3, dur: 1.9, c: [0.05, 1.25, 0], h: 2.00, yaw: 0.08, pitch: 0.06 }]);
  const k = Math.max(0.24, 0.6 * see), press = Math.max(ss(T.shut + 0.35, T.shut + 0.7, t) * (1 - ss(T.shut + 1, T.shut + 1.3, t)), ss(T.off, T.off + 0.35, t) * (1 - ss(T.off + 0.6, T.off + 0.9, t)));
  return (
    <Studio view={cam} at={[0, 1.2, 0]} area={3} floor={false} bg={on > 0.5 ? "#F6E3B8" : "#0A0E1D"} creases={on > 0.5 ? 0.7 : 0} light={lerp(1.4 * k, 2.8, on)} ambient={lerp(0.55 * k, 1, on)} keyColor={on > 0.5 ? undefined : "#A9BEF0"}>
      <Built g={build("pkitchen", () => {
        const p: Part[] = [{ g: BX(9, 6, 0.1), c: "#F3E3C8", at: [0, 2.5, -1.2] }, { g: BX(1.9, 0.86, 0.62, 0.02), c: "#5F9E94", at: [-1.35, 0.43, -0.85] }, { g: BX(2, 0.06, 0.68, 0.015), c: "#FBF7F0", at: [-1.35, 0.89, -0.84] }, { g: BX(1.9, 0.72, 0.36, 0.02), c: "#5F9E94", at: [-1.35, 2.15, -0.98] }, { g: BX(0.86, 1.95, 0.7, 0.06), c: "#F7F9FB", at: [1.12, 0.98, -0.8] }, { g: BX(0.87, 0.025, 0.71), c: "#B9C0C9", at: [1.12, 1.28, -0.79] }, { g: BX(0.035, 0.32, 0.05, 0.01), c: "#8E96A1", at: [0.78, 1.52, -0.42] }, { g: BX(0.035, 0.42, 0.05, 0.01), c: "#8E96A1", at: [0.78, 0.92, -0.42] }];
        for (const x of [-2.0, -1.38, -0.76]) p.push({ g: BX(0.03, 0.14, 0.03, 0.01), c: "#FBF7F0", at: [x + 0.2, 0.66, -0.52] }, { g: BX(0.03, 0.14, 0.03, 0.01), c: "#FBF7F0", at: [x + 0.2, 1.92, -0.78] });
        for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) p.push({ g: BX(0.79, 0.05, 0.79), c: (i + j) % 2 ? "#E6D3B2" : "#D8BE97", at: [-3.2 + i * 0.8, -0.03, -1 + j * 0.8] });
        p.push({ g: BX(0.12, 0.18, 0.03, 0.01), c: "#FFFFFF", at: [0.45, 1.3, -1.13] }, { g: CY(0.07, 0.2, 20), c: "#D7263D", at: [-0.95, 1.02, -0.85] }, { g: CY(0.1, 0.12, 20), c: "#F2A800", at: [-1.5, 0.98, -0.85] });
        return p;
      })} />
      <Built g={build("pchair", () => { const p: Part[] = [{ g: BX(0.42, 0.05, 0.42, 0.015), c: "#C98B4F", at: [0, 0.46, 0] }, { g: BX(0.42, 0.42, 0.04, 0.015), c: "#C98B4F", at: [0, 0.78, -0.19] }]; for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) p.push({ g: CY(0.022, 0.46, 12), c: "#A8703F", at: [x, 0.23, z] }); return p; })} at={[-0.95, 0, 0.3]} rot={[0, 0.6, 0]} />
      <Seg a={[0.1, 4, -0.2]} b={[0.1, 2.36, -0.2]} r={0.012} mat={clay("#3B3642")} /><mesh position={[0.1, 2.3, -0.2]} geometry={CY(0.2, 0.18, 32, 0.06)} material={clay("#D7263D", { rough: 0.5 })} /><Ball at={[0.1, 2.2, -0.2]} r={0.075} mat={on > 0.5 ? clay("#FFF2C4", { emissive: "#FFE9A0", glow: 1.4 }) : clay("#8890A5")} shadow={false} />
      <EyePerson at={[0.05, 0, 0]} yaw={0.05} look={{ top: "#7E8FC9", legs: "#7E8FC9", shoes: "#F2A800", style: "curly", logo: false }} pose={{ arms: [{ swing: 0.05, bend: 0.25 }, { to: [lerp(0.27, 0.42, press), lerp(0.86, 1.34, press), lerp(0.1, 0.12, press)], pole: [1, -0.5, -0.3] }], head: { yaw: 0.25 * see * Math.sin((t - T.open) * 2.2) }, face: { smile: 0.4 + 0.6 * see, brow: 0.4, blush: 0.5 } }} eyes={{ each: [blink(t, 3.1), eye], yaw: 0.3 * see * Math.sin((t - T.open) * 2.2) }} />
    </Studio>
  );
};
const KitchenD: React.FC<ShotP> = ({ t, T }) => <><Kitchen t={t} T={T} /><Tag x={540} y={236} on={pop(t, T.shut - 0.05) * (1 - ramp(t, T.off - 0.1, 0.2))} bg="#FFFDF7" size={52}>1. մի աչքը փակիր</Tag><Tag x={540} y={236} on={pop(t, T.open) * (1 - ramp(t, T.last - 0.3, 0.2))} bg={READY} ink="#FFFFFF" size={52}>2. լույսն անջատիր ու բացիր</Tag></>;
const Final: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.6, 0.1], h: 1.01, yaw: -0.14, pitch: 0.03 }, { at: T.last, dur: 3, c: [0, 1.6, 0.1], h: 0.87, yaw: 0.06, pitch: 0.03 }]);
  const wink = ss(T.works, T.works + 0.12, t) * (1 - ss(T.works + 0.4, T.works + 0.55, t));
  return <Captain t={t} view={cam} k={ss(T.last + 0.5, T.last + 0.95, t)} wink={wink} smile={1} />;
};

const HOOK = "Ինչո՞ւ են ծովահենները|մի աչքը կապում", LAST = "Կապը կինոյից է,|իսկ հնարքն աշխատում է";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.crew - 0.08, CrewShot], [T.ide.start - 0.05, DeckWalk], [T.run - 0.08, HoldShot], [T.eye.start - 0.05, Door], [T.begin - 0.05, InsideD], [T.each - 0.08, HalfFace], [T.tes.start - 0.05, TestLit], [T.dark - 0.05, Run1], [T.then - 0.08, TestLit], [T.enter - 0.25, Run2],
    [T.rec.start - 0.05, ArchiveD], [T.los.start - 0.05, OneEyed], [T.lostEye - 0.08, Prices], [T.ori.start - 0.05, Origin], [T.clo.start - 0.05, KitchenD], [T.last - 0.08, Final], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.12)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1], night = [3, 5, 8, 10].some((i) => shot === i || shot === i - 1);
  return (
    <>
      <Sh key={shot} t={shot === plan.length - 1 ? 0 : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: night ? NIGHT : "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.ide.start ? <Title text={HOOK} on={1 - ramp(t, T.ide.start - 0.4, 0.3)} size={76} /> : null}
      {t > T.last - 0.1 && t < end + 0.3 ? <Title text={LAST} on={ramp(t, T.last, 0.4) * (1 - ramp(t, end, 0.25))} size={70} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={76} /> : null}
      <EndRoom t={t} from={end} />
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: 0.8, name: "swish" }, { t: 1.1, name: "pop" }, { t: T.crew + 0.05, name: "thud" }, { t: T.ide.start + 0.1, name: "whoosh" }, { t: T.run, name: "thud" }, { t: T.lift, name: "swish" }, { t: T.lift + 0.5, name: "chime" },
    { t: T.begin, name: "whoosh" }, { t: T.m10 + 0.2, name: "ding" }, { t: T.half + 0.4, name: "ding" }, { t: T.one, name: "pop" }, { t: T.other, name: "pop" }, { t: T.dark, name: "click" }, { t: T.n5 + 0.2, name: "ding" }, { t: T.then + 0.1, name: "swish" }, { t: T.enter - 0.2, name: "click" },
    ...[0.87, 1.22, 1.57, 1.92].map((d, i): Cue => ({ t: T.enter + d, name: (["pluck1", "pluck2", "pluck3", "pluck4"] as const)[i] })), { t: T.none + 0.4, name: "thud" }, { t: T.seek, name: "swish" }, { t: T.zero + 1.2, name: "thud" }, { t: T.lostEye + 0.15, name: "pop" }, { t: T.n100, name: "click" }, { t: T.finger, name: "click" }, { t: T.n600, name: "chime" },
    { t: T.leg, name: "pop" }, { t: T.tied, name: "pop" }, { t: T.books - 0.4, name: "whoosh" }, { t: T.film - 0.2, name: "whoosh" }, { t: T.shut + 0.7, name: "click" }, { t: T.off + 0.4, name: "click" }, { t: T.open + 0.2, name: "chime" }, { t: T.last + 0.6, name: "swish" }, { t: T.works, name: "ding" },
  ];
};
export const PIRATE_PATCH: StudioDef = { id: "PiratePatch3D", short: "pirate_patch", page: [SKY, "#EFDCC4"], raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
