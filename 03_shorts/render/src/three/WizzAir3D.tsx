// "Why is Wizz Air so cheap?" (wizz_air): the money of one average passenger as coins (1 coin = 1 euro), then the cost of one seat for one kilometre as two towers (20 cm = 1 cent).
// Everything that is a number is drawn to scale. Colours: yellow = the ticket, orange = the extras, red = what the trip costs, teal = Wizz Air, slate = the Lufthansa Group's airlines.
// The planes wear invented colours: no airline's logo or livery is copied. Numbers and sources: wizz_air/FACTS.md.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/wizz_air.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Painting, Suitcase, Backpack } from "./props3";
import { Ball, INKY, Lathe, Puff, RBox, Seg, Studio, Tag, Toy, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook, ToyPose, View } from "./studio";
import { once, ss } from "./parts/bighand";
import { Megaphone } from "./parts/defib";
import { EndRoom } from "./parts/endroom";
import { Copies } from "./parts/folk";
import { Globe } from "./parts/globe";
import { Airplane, Clouds, PASSENGER, PlaneSeat } from "./parts/plane";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Person, palm } from "./parts/person";
import { mixHex } from "./parts/toyhand";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  tick: S.at("hook", "45"), cost: S.at("hook", "հասցնելը"), n82: S.at("hook", "82"), why: S.at("hook", "Բա"),
  ext: S.beat("extras"), bag: S.at("extras", "ճամպրուկը"), seat: S.at("extras", "տեղի"), first: S.at("extras", "առաջինը"), n36: S.at("extras", "36"), you: S.at("extras", "Իսկ"), part: S.at("extras", "տոմսիդ"), next: S.at("extras", "կողքինիդ"),
  hal: S.beat("half"), one: S.at("half", "Մեկ"), wiz: S.at("half", "Վիզ"), n46: S.at("half", "4,6"), lh: S.at("half", "Լյուֆթհանզայի"), n9: S.at("half", "9"), twice: S.at("half", "Երկու"), guess: S.at("half", "Քո"), g1: S.at("half", "ինքնաթիռի"), g2: S.at("half", "վառելիքի"), g3: S.at("half", "աշխատողների"),
  pla: S.beat("plane"), same: S.at("plane", "նույնն"), model: S.at("plane", "Բայց"), n239: S.at("plane", "239"), n215: S.at("plane", "215"), full: S.at("plane", "լիքն"), n217: S.at("plane", "217"), n175: S.at("plane", "175"), fuel: S.at("plane", "Վառելիքն"), share: S.at("plane", "բաժանվում"),
  peo: S.beat("people"), four: S.at("people", "4"), few: S.at("people", "Մարդիկ"), others: S.at("people", "ուրիշ"),
  aro: S.beat("around"), half45: S.at("around", "գրեթե"), all: S.at("around", "Դա"), meal: S.at("around", "ուտելիքը"), agent: S.at("around", "գործակալների"), ad: S.at("around", "գովազդը"), office: S.at("around", "գրասենյակները"), six: S.at("around", "Այստեղ"), but: S.at("around", "Ճիշտ"), far: S.at("around", "հեռավոր"), biz: S.at("around", "բիզնես"),
  pro: S.beat("profit"), n81: S.at("profit", "81"), after: S.at("profit", "բոլոր"), n2: S.at("profit", "2"), deal: S.at("profit", "Այդքանն"), sell: S.at("profit", "վաճառում"), back: S.at("profit", "հետո", 1), rent: S.at("profit", "վարձով"),
  clo: S.beat("closing"), add: S.at("closing", "Ճամպրուկդ"), half1: S.at("closing", "Տոմսը"), half2: S.at("closing", "մյուսը"),
  end: S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

const TICKET = "#FFD43B", EXTRA = "#F28C38", COST = "#E0525E", WIZZ = "#2FA79A", LH = "#66779B", PALE = "#E4DDD4", VEST = "#7FB069";
const HERO: ToyLook = { top: "#3B4A66", tee: true, legs: "#5A6FA8", style: "curly" };
const NEXT: ToyLook = { top: "#8A6FC2", legs: "#6B5A4A", hair: "#2C2430", style: "short", logo: false };
const crewLook = (c: string, i: number): ToyLook => ({ top: c, legs: "#3B3642", shoes: "#3B3642", logo: false, style: (["short", "bun", "short", "bob"] as const)[i % 4], hair: ["#4A3428", "#8A5A35", "#2C2430", "#6B3A2E"][i % 4] });
const BLUSH = 0.35;

// ---------------------------------------------------------------- the room
const Room: React.FC<{ wall?: string; floor?: string; z?: number }> = ({ wall = "#BFDDEA", floor = "#EADBC6", z = -1.9 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={clay(floor, { rough: 0.85 })}><planeGeometry args={[40, 40]} /></mesh>
    <mesh position={[0, 5, z]} receiveShadow material={clay(wall, { rough: 0.9 })}><planeGeometry args={[40, 12]} /></mesh>
    <RBox at={[0, 0.06, z + 0.02]} size={[40, 0.12, 0.05]} r={0.015} mat={clay("#FFFFFF", { rough: 0.7 })} />
  </group>
);
// the airport: a wall with a long window, sky and a plane behind it, and the departure board
const Airport: React.FC<{ t: number; fly?: number }> = ({ t, fly = 0 }) => {
  const wall = clay("#BFDDEA", { rough: 0.9 }), Z = -1.9, y0 = 0.62, y1 = 1.72;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={clay("#EADBC6", { rough: 0.7 })}><planeGeometry args={[40, 40]} /></mesh>
      <RBox at={[0, y0 / 2, Z]} size={[30, y0, 0.12]} r={0.01} mat={wall} /><RBox at={[0, y1 + 3, Z]} size={[30, 6, 0.12]} r={0.01} mat={wall} />
      {[-3.15, -1.05, 1.05, 3.15].map((x) => <RBox key={x} at={[x, (y0 + y1) / 2, Z]} size={[0.07, y1 - y0, 0.13]} r={0.015} mat={clay("#FFFFFF", { rough: 0.6 })} />)}
      {[y0, y1].map((y) => <RBox key={y} at={[0, y, Z + 0.03]} size={[30, 0.06, 0.14]} r={0.015} mat={clay("#FFFFFF", { rough: 0.6 })} />)}
      <mesh position={[0, 2, -9]} material={clay("#8CC6EC", { emissive: "#8CC6EC", glow: 0.6, rough: 1 })}><planeGeometry args={[60, 30]} /></mesh>
      <RBox at={[0, -1.2, -7.6]} size={[50, 3.1, 0.3]} r={0.1} mat={clay("#A9C56A")} shadow={false} />
      <Clouds seed="wz" n={9} box={[[-8, 1.5, -8.2], [8, 3.1, -8]]} t={t} v={0.18} s={0.8} />
      <Airplane at={[-5.4 + 1.55 * (t + fly), 0.75 + 0.16 * (t + fly), -5.2]} pitch={0.12} scale={0.42} color={WIZZ} />
      <group position={[0, 2.13, -1.5]}>
        <RBox at={[0, 0, 0]} size={[2.02, 0.4, 0.1]} r={0.03} mat={clay("#2A3040", { rough: 0.5 })} />
        {[-0.8, 0.8].map((x) => <Seg key={x} a={[x, 0.19, 0]} b={[x, 1.6, 0]} r={0.012} mat={metal("#AEB6C2")} />)}
        <mesh position={[0, 0, 0.056]} material={canvasMat("wz-board", 1600, 290, (g) => {
          g.textBaseline = "middle";
          [["Երևան → Մեմինգեն", "նստեցում"], ["Երևան → Միլան", "սպասեք"]].forEach(([a, b], i) => {
            g.fillStyle = i ? "#39415A" : "#46506E"; g.fillRect(36, 18 + i * 135, 1528, 116);
            g.fillStyle = "#FFFFFF"; g.font = "800 80px NotoArm"; g.textAlign = "left"; g.fillText(a, 62, 79 + i * 135);
            g.fillStyle = i ? "#C5CBD6" : "#8BE0B4"; g.textAlign = "right"; g.fillText(b, 1536, 79 + i * 135);
          });
        })}><planeGeometry args={[1.94, 0.352]} /></mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- money: one coin = 1 euro, 2 cm high
const TH = 0.02, coinGeo = () => once("wz-coin", () => new THREE.CylinderGeometry(0.19, 0.19, TH * 0.86, 36));
// n coins of which k have landed; the next ones are still falling
const Stack: React.FC<{ at: V3; n: number; k?: number; color: string; from?: number; seed: string; s?: number }> = ({ at, n, k = n, color, from = 0, seed, s = 1 }) => {
  const items = Array.from({ length: n }, (_, i) => {
    const up = Math.max(0, i + 1 - k), y = (from + i + 0.5) * TH + (k >= n ? 0 : Math.min(3, up * 0.16));
    return { p: [at[0] + s * 0.012 * (random(`${seed}x${i}`) - 0.5) * 2, at[1] + y, at[2] + s * 0.012 * (random(`${seed}z${i}`) - 0.5) * 2] as V3, s: k >= n || up <= Math.min(9, Math.ceil(3 * k)) ? 1 : 0.0001, c: i % 2 ? color : mixHex(color, "#FFFFFF", 0.22) };
  });
  return <Copies geo={coinGeo()} mat={clay("#FFFFFF", { rough: 0.35, coat: 0.4 })} items={items} />;
};
const Pass: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <RBox at={[0, 0, 0]} size={[0.34, 0.17, 0.008]} r={0.003} mat={clay("#FFFFFF", { rough: 0.7 })} />
    <mesh position={[0, 0, 0.0052]} material={canvasMat("wz-pass", 680, 340, (g) => {
      g.fillStyle = TICKET; g.fillRect(0, 0, 680, 84); g.fillStyle = "#2E2933"; g.textBaseline = "middle"; g.textAlign = "left"; g.font = "850 52px NotoArm"; g.fillText("ՏՈՄՍ", 28, 45);
      g.textAlign = "center"; g.font = "850 58px NotoArm"; g.fillText("Երևան", 160, 160); g.fillText("→", 340, 160); g.fillText("Մեմինգեն", 510, 160, 300);
      for (let i = 0; i < 46; i++) if (random(`bc${i}`) > 0.35) g.fillRect(40 + i * 13, 225, 4 + 6 * random(`bw${i}`), 80);
    })}><planeGeometry args={[0.334, 0.164]} /></mesh>
  </group>
);

// ---------------------------------------------------------------- 1. the riddle
const XS = 0.78;
const holdPass: ToyPose = { feet: [{ p: [-0.11, 0, 0.02] }, { p: [0.11, 0, -0.02] }], arms: [{ swing: 0.05, out: 0.14, bend: 0.25 }, { to: [0.17, 1.12, 0.3], pole: [1, -0.6, -0.2] }] };
const Traveller: React.FC<{ at?: V3; pose?: ToyPose; pass?: boolean }> = ({ at = [0, 0, 0], pose = {}, pass = true }) => {
  const p = { ...holdPass, ...pose }, c = palm(p, 1, [-0.3, 0.5, 0.8], 0.07);
  return <Person at={at} look={HERO} pose={p} hands={pass ? [null, { i: 1, dir: [-0.3, 0.5, 0.8], up: [0.6, 0.2, 0.7], pose: "flat" }] : []} onTorso={<Backpack color="#E4738F" size={0.72} />}>{pass ? <Pass at={[c[0] - 0.05, c[1] + 0.05, c[2] + 0.04]} rot={[-0.2, -0.12, 0.05]} /> : null}</Person>;
};
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.13, 0], h: 2.62, yaw: 0.05, pitch: 0.05 }, { at: 0.2, dur: 4, c: [0, 1.15, 0], h: 2.56, yaw: -0.05, pitch: 0.05 }, { at: T.cost, dur: 1.6, c: [0.05, 1.18, 0], h: 2.5, yaw: -0.14, pitch: 0.06 }, { at: T.why, dur: 1.3, c: [0, 1.19, 0], h: 2.46, yaw: 0, pitch: 0.05 }]);
  const hop = (a: number) => 1 + 0.12 * Math.max(0, Math.sin((t - a) * 9)) * Math.exp(-Math.max(0, t - a) * 3) * (t > a ? 1 : 0), worry = ss(T.n82, T.n82 + 0.4, t);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={3} floor={false} creases={0.7}>
        <Airport t={t} />
        <group position={[-XS, 0, 0.1]} scale={[1, hop(T.tick), 1]}><Stack at={[0, 0, 0]} n={45} color={TICKET} seed="a" /></group>
        <group position={[XS, 0, 0.1]} scale={[1, hop(T.n82), 1]}><Stack at={[0, 0, 0]} n={82} color={COST} seed="b" /></group>
        <Traveller pose={{ head: { yaw: lerp(-0.45 * ss(0.4, 1, t), 0.5, ss(T.cost - 0.2, T.cost + 0.5, t)) * (1 - ss(T.why - 0.2, T.why + 0.3, t)), pitch: 0.05 }, face: { smile: 0.8 - 1.3 * worry, worry, brow: worry, blush: BLUSH } }} />
      </Studio>
      <Tag p={[-XS, 1.04, 0.1]} view={cam} on={1 + 0.12 * (hop(T.tick) - 1) * 8} bg={TICKET} size={54}>տոմս 45 €</Tag>
      <Tag p={[XS, 1.79, 0.1]} view={cam} on={1 + 0.12 * (hop(T.n82) - 1) * 8} bg={COST} ink="#fff" size={54}>ծախս 82 €</Tag>
      <Tag x={330} y={650} on={pop(t, T.why + 0.15)} bg="#FFFFFF" size={96}>?</Tag>
    </>
  );
};

// ---------------------------------------------------------------- 2. the extras
const Extras: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.36, yaw: 0.1, pitch: 0.09 }, { at: T.ext.start, dur: 5, c: [0, 0.98, 0], h: 2.24, yaw: -0.06, pitch: 0.09 }]);
  const k = 36 * ss(T.bag, T.n36 + 0.1, t), drop = (a: number) => { const u = clamp01((t - a + 0.25) / 0.35); return t < a - 0.25 ? 9 : 1.6 * (1 - u * u) + 0.05 * Math.max(0, Math.sin((t - a - 0.1) * 14)) * Math.exp(-Math.max(0, t - a - 0.1) * 7); }, eq = pop(t, T.n36 + 0.35), gap = ss(T.ext.start + 0.2, T.ext.start + 0.8, t) * (1 - ss(T.bag - 0.1, T.bag + 0.35, t));
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={3} floor={false} creases={0.7}>
        <Room />
        <Stack at={[-XS, 0, 0.1]} n={45} color={TICKET} seed="a" /><Stack at={[-XS, 0, 0.1]} n={36} k={k} from={45} color={EXTRA} seed="c" />
        <Stack at={[XS, 0, 0.1]} n={82} color={COST} seed="b" />
        {gap > 0.01 ? <mesh position={[-XS, 0.9 + 0.37 * gap, 0.1]} scale={[1, Math.max(0.01, gap), 1]} material={clay(COST, { opacity: 0.32 })} geometry={once("wz-gap", () => new THREE.CylinderGeometry(0.185, 0.185, 0.74, 48))} /> : null}
        <Person at={[0.02, 0, -0.75]} look={HERO} pose={{ ...stand(0, t), head: { yaw: lerp(-0.45, 0, ss(T.bag - 0.3, T.bag, t)), pitch: 0.1 }, face: { smile: lerp(-0.2, 0.7, ss(T.first, T.n36 + 0.4, t)), blush: BLUSH } }} onTorso={<Backpack color="#E4738F" size={0.72} />} />
        <Suitcase at={[-0.33, drop(T.bag), 0.25]} yaw={0.25} handle={0.2} color={EXTRA} />
        <group position={[0.1, drop(T.seat), -0.05]} rotation={[0, -Math.PI / 2 + 0.1, 0]} scale={0.72}><PlaneSeat at={[0, 0, 0]} color={EXTRA} /></group>
        <group position={[0.42, drop(T.first), 0.4]}>
          <Seg a={[0, 0.02, 0]} b={[0, 0.62, 0]} r={0.016} mat={metal("#AEB6C2")} /><RBox at={[0, 0.015, 0]} size={[0.2, 0.03, 0.2]} r={0.012} mat={clay(INKY.dark)} />
          <RBox at={[0, 0.72, 0]} size={[0.26, 0.26, 0.04]} r={0.03} mat={clay(EXTRA)} /><Words at={[0, 0.72, 0.024]} h={0.24} max={0.24} color="#FFFFFF">1</Words>
        </group>
      </Studio>
      <Tag p={[-XS, 0.45, 0.32]} view={cam} on={1} bg="#FFFFFF" size={46}>45 €</Tag>
      <Tag p={[-XS, 1.26, 0.32]} view={cam} on={pop(t, T.n36)} bg="#FFFFFF" size={46}>+36 €</Tag>
      <Tag p={[-XS, 1.24, 0.32]} view={cam} on={gap > 0.6 ? 1 : gap} bg={COST} ink="#fff" size={46}>? €</Tag>
      <Tag p={[XS, 0.82, 0.32]} view={cam} on={1} bg="#FFFFFF" size={46}>82 €</Tag>
      <Tag x={540} y={405} on={eq} bg="#FFFFFF" size={50}>45,3 + 36,3 = 81,6 €</Tag>
    </>
  );
};
// two seats side by side, seen from the front
const SeatF: React.FC<{ x: number; z?: number; color?: string }> = ({ x, z = 0, color }) => <group position={[x, 0, z]} rotation={[0, -Math.PI / 2, 0]}><PlaneSeat at={[0, 0, 0]} color={color} /></group>;
const CabinF: React.FC<{ seats: number[]; t: number }> = ({ seats, t }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={clay("#8C93AB", { rough: 0.9 })}><planeGeometry args={[20, 20]} /></mesh>
    <RBox at={[0, 1.9, -1.35]} size={[12, 4.4, 0.1]} r={0.02} mat={clay("#F1EDE4", { rough: 0.8 })} />
    <RBox at={[0, 2.12, -0.95]} size={[12, 0.36, 0.7]} r={0.12} mat={clay("#FFFFFF", { rough: 0.5 })} />
    {[-1.5, -0.5, 0.5, 1.5].map((x) => <RBox key={x} at={[x, 2.1, -0.59]} size={[0.012, 0.28, 0.02]} r={0.004} mat={clay("#CFC9C0")} shadow={false} />)}
    {[-1.35, 1.35].map((x) => <group key={x}><RBox at={[x, 1.42, -1.29]} size={[0.36, 0.5, 0.03]} r={0.014} mat={clay("#FFFFFF")} /><RBox at={[x, 1.42, -1.275]} size={[0.28, 0.41, 0.03]} r={0.014} mat={clay("#8CC6EC", { emissive: "#8CC6EC", glow: 0.5 })} /><Ball at={[x - 0.09 + 0.18 * ((t * 0.12 + (x > 0 ? 0.4 : 0)) % 1), 1.38, -1.258]} r={[0.07, 0.03, 0.006]} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.4 })} shadow={false} /></group>)}
    {seats.map((x) => <SeatF key={x} x={x} color="#5A6FA8" />)}
  </group>
);
const Neighbour: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0.2], h: 2.1, yaw: -0.16, pitch: 0.1 }, { at: T.you, dur: 6, c: [0, 0.96, 0.2], h: 1.95, yaw: 0.12, pitch: 0.1 }]);
  const a = T.next - 0.6, coins = Array.from({ length: 5 }, (_, i) => clamp01((t - a - i * 0.28) / 0.75)), arrived = clamp01((t - a - 0.75) / 0.4);
  const P0: V3 = [0.42, 0.72, 0.86], P1: V3 = [-0.42, 0.86, 0.48];
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.6} floor={false} creases={0.7}>
        <CabinF seats={[-1.26, -0.42, 0.42, 1.26]} t={t} />
        <Toy at={[-0.42, 0, 0]} look={HERO} pose={{ ...PASSENGER, arms: [{ to: [-0.2, 0.66, 0.32], pole: [-1, -0.4, -0.3] }, { to: [0.2, 0.66, 0.32], pole: [1, -0.4, -0.3] }], head: { yaw: 0.35 * ss(T.next - 0.5, T.next, t), pitch: 0.05 }, face: { smile: 0.5 + 0.5 * arrived, look: [0.4 * ss(T.next - 0.5, T.next, t), 0], blush: BLUSH } }} />
        <group position={[-0.42, 0.56, 0.32]}><RBox at={[0, 0.11, 0]} size={[0.27, 0.23, 0.15]} r={0.06} mat={clay("#E4738F", { rough: 0.7 })} /><RBox at={[0, 0.08, 0.08]} size={[0.18, 0.11, 0.03]} r={0.014} mat={clay("#C95A78", { rough: 0.7 })} /><Pass at={[0, 0.31, 0.06]} rot={[-0.25, 0, 0]} s={0.95} /></group>
        <Toy at={[0.42, 0, 0]} look={NEXT} pose={{ ...PASSENGER, arms: [{ to: [-0.16, 0.72, 0.36], pole: [-1, -0.4, -0.3] }, { to: [0.16, 0.72, 0.36], pole: [1, -0.4, -0.3] }], head: { yaw: -0.15, pitch: 0.12 }, face: { smile: 0.2, blush: BLUSH } }} />
        <Suitcase at={[0.42, 0, 0.72]} yaw={-0.12} handle={0.25} color={EXTRA} />
        {coins.map((u, i) => u <= 0 || u >= 1 ? null : <mesh key={i} geometry={coinGeo()} material={gloss(EXTRA)} position={[lerp(P0[0], P1[0], u), lerp(P0[1], P1[1], u) + 0.62 * 4 * u * (1 - u) * 0.6, lerp(P0[2], P1[2], u)]} rotation={[1.2 + u * 5, 0, 0.3]} scale={0.42} castShadow />)}
      </Studio>
      <Tag p={[-0.42, 1.72, 0]} view={cam} on={pop(t, T.part - 1.4)} bg={TICKET} size={48}>դու</Tag>
    </>
  );
};

// ---------------------------------------------------------------- 3. one seat, one kilometre; the two towers
const Kilometre: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.8, 0], h: 2.9, yaw: 0.16, pitch: 0.1 }, { at: T.hal.start, dur: 5.5, c: [0, 0.8, 0], h: 2.7, yaw: -0.08, pitch: 0.08 }]);
  const u = ss(T.one - 0.1, T.wiz - 0.1, t), x = lerp(-1.05, 1.05, u), early = 1 - ramp(t, T.one - 0.25, 0.2);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={3.2} floor={false}>
        <mesh position={[0, 2, -7]} material={clay("#A9D6F1", { emissive: "#A9D6F1", glow: 0.45, rough: 1 })}><planeGeometry args={[60, 40]} /></mesh>
        <Clouds seed="km" n={12} box={[[-7, -3.6, -4.5], [7, 3.4, -4]]} t={t} v={0.8} />
        <RBox at={[0, -0.06, 0]} size={[2.9, 0.12, 0.8]} r={0.05} mat={clay("#FFFFFF", { rough: 0.7 })} />
        {Array.from({ length: 11 }, (_, i) => <RBox key={i} at={[-1.25 + i * 0.25, 0.003, 0.33]} size={[0.02, 0.012, i % 5 ? 0.09 : 0.18]} r={0.004} mat={clay(INKY.dark)} shadow={false} />)}
        <RBox at={[-1.25 + 1.25 * u, 0.004, 0.18]} size={[0.02 + 2.5 * u, 0.014, 0.05]} r={0.006} mat={clay(COST)} shadow={false} />
        <group position={[x, 0.02 * Math.sin(t * 5), -0.05]} rotation={[0, 0, 0.05 * Math.sin(Math.PI * u)]}><PlaneSeat at={[0, 0, 0]} /><Toy at={[0, 0, 0]} yaw={Math.PI / 2} look={HERO} pose={{ ...PASSENGER, arms: [{ to: [-0.29, 0.66, 0.22], pole: [-1, -0.4, -0.3] }, { to: [0.29, 0.66, 0.22], pole: [1, -0.4, -0.3] }], head: { yaw: -0.5 }, face: { smile: 0.9, blush: BLUSH } }} /></group>
      </Studio>
      <Tag x={540} y={420} on={early > 0.01 && t < T.one - 0.05 ? early : 0} bg={COST} ink="#fff" size={70}>82 €</Tag>
      <Tag p={[1.25, -0.27, 0.4]} view={cam} on={pop(t, T.one + 0.9)} bg="#FFFFFF" size={50}>1 կմ</Tag>
      <Tag x={540} y={420} on={pop(t, T.one + 0.15)} bg="#FFFFFF" size={58}>1 տեղ, 1 կիլոմետր</Tag>
    </>
  );
};
// the parts of the cost in euro cents per seat and kilometre, from the bottom up: [name, Wizz Air F26, Lufthansa Group Passenger Airlines 2025]
const PARTS = [["plane", 1.24, 1.22], ["airport", 1.16, 1.52], ["fuel", 1.34, 2.04], ["staff", 0.5, 1.9], ["around", 0.37, 2.38]] as const, U = 0.2, TX = 0.52, TW = 0.56;
type Part = (typeof PARTS)[number][0];
const Tower: React.FC<{ who: 0 | 1; grow?: number; out?: Partial<Record<Part, number>>; pick?: number }> = ({ who, grow = 1, out = {}, pick = 0 }) => {
  const col = who ? LH : WIZZ, total = PARTS.reduce((s, p) => s + p[who + 1 as 1 | 2], 0) * U;
  let y = 0;
  return <>{PARTS.map(([name, a, b]) => {
    const h0 = (who ? b : a) * U, from = y; y += h0;
    const h = Math.min(h0, Math.max(0, grow * total - from)), o = out[name] ?? 0;
    return h < 0.012 ? null : <group key={name} position={[(who ? TX : -TX) + (who ? 1 : -1) * 0.02 * o, from + h / 2, 0.3 * o]} scale={[1 + 0.06 * o, 1, 1]}><mesh scale={[TW, h - 0.009, 0.42]} castShadow receiveShadow geometry={once("wz-box", () => new THREE.BoxGeometry(1, 1, 1))} material={clay(mixHex(col, PALE, Math.round(pick * (1 - o) * 10) / 10 * 0.82), { rough: 0.5, coat: 0.25 })} /></group>;
  })}</>;
};
const midY = (who: 0 | 1, part: Part) => { let y = 0; for (const p of PARTS) { const h = p[who + 1 as 1 | 2] * U; if (p[0] === part) return y + h / 2; y += h; } return y; };
const Names: React.FC<{ cam: View; on?: number; on2?: number }> = ({ cam, on = 1, on2 = 1 }) => <><Tag p={[-TX, -0.13, 0.25]} view={cam} on={on} bg={WIZZ} ink="#fff" size={42}>Wizz Air</Tag><Tag p={[TX, -0.13, 0.25]} view={cam} on={on2} bg={LH} ink="#fff" size={42}>Lufthansa-ի խումբ</Tag></>;
const TowerRoom: React.FC<{ cam: View; children: React.ReactNode }> = ({ cam, children }) => <Studio view={cam} at={[0, 0.9, 0]} area={2.8} floor={false} creases={0.7}><Room wall="#F3E3CF" floor="#E6CFB2" z={-1.5} />{children}</Studio>;
const TCAM = { c: [0, 0.76, 0] as V3, h: 2.4 };
const Towers: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, ...TCAM, yaw: 0.22, pitch: 0.1 }, { at: T.wiz, dur: 6, ...TCAM, h: 2.3, yaw: -0.1, pitch: 0.08 }]);
  const a = ss(T.wiz, T.n46 + 0.1, t), b = ss(T.lh + 0.2, T.n9 + 0.1, t);
  return (
    <>
      <TowerRoom cam={cam}><Tower who={0} grow={a} /><Tower who={1} grow={b} />
        {t > T.twice ? <RBox at={[-TX, 0.925 + 0.465 * ss(T.twice, T.twice + 0.6, t), 0]} size={[TW, 0.93 * ss(T.twice, T.twice + 0.6, t) + 0.01, 0.42]} r={0.01} mat={clay(WIZZ, { opacity: 0.35 })} shadow={false} /> : null}
      </TowerRoom>
      <Names cam={cam} on2={pop(t, T.lh)} />
      <Tag p={[-TX, 0.46, 0.25]} view={cam} on={pop(t, T.n46)} bg="#FFFFFF" size={54}>4,6 ցենտ</Tag>
      <Tag p={[TX, 0.9, 0.25]} view={cam} on={pop(t, T.n9)} bg="#FFFFFF" size={54}>9,1 ցենտ</Tag>
      <Tag p={[-TX, 1.39, 0.25]} view={cam} on={pop(t, T.twice + 0.35)} bg="#FFD43B" size={60}>× 2</Tag>
      <Tag x={540} y={250} on={1} bg="#FFFFFF" size={44}>1 տեղ, 1 կիլոմետր</Tag>
    </>
  );
};
const Can: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <RBox at={[0, 0.24, 0]} size={[0.4, 0.48, 0.2]} r={0.045} mat={gloss("#D9775A")} />
    <Seg a={[-0.12, 0.33, 0.105]} b={[0.12, 0.13, 0.105]} r={0.018} mat={clay("#B85A40")} /><Seg a={[0.12, 0.33, 0.105]} b={[-0.12, 0.13, 0.105]} r={0.018} mat={clay("#B85A40")} />
    <Seg a={[-0.12, 0.54, 0]} b={[0.06, 0.54, 0]} r={0.022} mat={clay("#B85A40")} />{[-0.12, 0.06].map((x) => <Seg key={x} a={[x, 0.46, 0]} b={[x, 0.54, 0]} r={0.02} mat={clay("#B85A40")} />)}
    <Seg a={[0.14, 0.46, 0]} b={[0.24, 0.6, 0]} r={0.026} mat={clay(INKY.dark)} />
  </group>
);
const Cap: React.FC<{ color?: string }> = ({ color = "#3B4A66" }) => (
  <group position={[0, 0.17, 0]} rotation={[-0.1, 0, 0]}>
    <Lathe at={[0, 0, 0]} name="wz-cap" pts={[[0, 0.13], [0.2, 0.12], [0.25, 0.07], [0.205, 0.02], [0.2, -0.03], [0, -0.03]]} mat={clay(color, { rough: 0.7 })} /><Ball at={[0, -0.005, 0.17]} r={[0.13, 0.014, 0.09]} mat={gloss("#2B2530")} /><Ball at={[0, 0.045, 0.215]} r={[0.03, 0.03, 0.012]} mat={metal("#E8C04A")} />
  </group>
);
const stand = (i: number, t: number): ToyPose => ({ feet: [{ p: [-0.1, 0, 0] }, { p: [0.1, 0, 0] }], arms: [{ swing: 0.04 * Math.sin(t * 1.6 + i), out: 0.14, bend: 0.2 }, { swing: 0.04 * Math.sin(t * 1.6 + i + 1), out: 0.14, bend: 0.2 }], head: { yaw: 0.12 * Math.sin(t * 0.9 + i * 2), pitch: 0.02 }, face: { smile: 0.7, blush: BLUSH } });
const Guess: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.78, 0], h: 2.5, yaw: 0.08, pitch: 0.12 }, { at: T.guess, dur: 7, c: [0, 0.76, 0], h: 2.3, yaw: -0.08, pitch: 0.12 }]);
  const at = [T.g1, T.g2, T.g3], X = [-0.72, 0, 0.72];
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={2.6} floor={false} creases={0.7}>
        <Room wall="#CDE6D6" floor="#E9DCC7" z={-1.5} />
        {X.map((x, i) => <group key={x} position={[x, 0, 0]}><mesh position={[0, 0.17, 0]} material={clay("#FFFFFF", { rough: 0.6 })} castShadow receiveShadow geometry={once("wz-pod", () => new THREE.CylinderGeometry(0.31, 0.33, 0.34, 48))} />
          <group position={[0, 0.34, 0]} scale={Math.max(0.001, pop(t, at[i] - 0.15))}>
            {i === 0 ? <Airplane at={[0.0, 0.34 + 0.03 * Math.sin(t * 2.4), 0]} yaw={0.55} pitch={0.14} scale={0.15} color={INKY.teal} /> : i === 1 ? <Can at={[0, 0, 0]} s={1.02} /> : <Toy look={{ top: "#FFFFFF", legs: "#3B4A66", shoes: "#3B3642", logo: false, style: "short" }} scale={0.46} pose={stand(2, t)} onHead={<Cap />} onTorso={<RBox at={[0, 0.3, 0.17]} size={[0.05, 0.26, 0.02]} r={0.008} mat={clay("#2B2530")} />} />}
          </group></group>)}
      </Studio>
      {X.map((x, i) => <Tag key={x} p={[x, 1.42 + 0.03 * Math.sin(t * 3 + i), 0]} view={cam} on={pop(t, at[i] + 0.25)} bg="#FFD43B" size={78}>?</Tag>)}
      {["ինքնաթիռ", "վառելիք", "աշխատող"].map((w, i) => <Tag key={w} p={[X[i], 0.15, 0.36]} view={cam} on={pop(t, at[i])} bg="#FFFFFF" size={40}>{w}</Tag>)}
    </>
  );
};

// ---------------------------------------------------------------- 4. not the plane, but how many share it
const PlaneBlocks: React.FC<ShotP> = ({ t, T }) => {
  const o = ss(T.pla.start + 0.2, T.pla.start + 0.9, t), cam = shotAt(t, [{ at: 0, ...TCAM, yaw: 0.16, pitch: 0.1 }, { at: T.pla.start + 0.5, dur: 1.6, c: [0, 0.52, 0.1], h: 1.75, yaw: 0.05, pitch: 0.12 }, { at: T.same, dur: 3, c: [0, 0.5, 0.1], h: 1.68, yaw: -0.06, pitch: 0.12 }]);
  return (
    <>
      <TowerRoom cam={cam}><Tower who={0} out={{ plane: o }} pick={o} /><Tower who={1} out={{ plane: o }} pick={o} />
        <group position={[0, 1.18, 0.5]} scale={Math.max(0.001, pop(t, T.pla.start + 0.5))}><Airplane at={[0, 0.02 * Math.sin(t * 2.2), 0]} yaw={0.35} pitch={0.08} scale={0.14} /></group>
      </TowerRoom>
      <Names cam={cam} />
      <Tag p={[-TX, midY(0, "plane"), 0.56]} view={cam} on={pop(t, T.pla.start + 1.3)} bg="#FFFFFF" size={56}>1,2 ցենտ</Tag><Tag p={[TX, midY(1, "plane"), 0.56]} view={cam} on={pop(t, T.pla.start + 1.7)} bg="#FFFFFF" size={56}>1,2 ցենտ</Tag>
      <Tag x={540} y={640} on={pop(t, T.same)} bg="#FFD43B" size={84}>=</Tag>
    </>
  );
};
const HULL: [number, number][] = [[0, 2.42], [0.3, 2.28], [0.52, 1.95], [0.6, 1.5], [0.6, 0], [0.6, -1.6], [0.5, -2.1], [0.24, -2.45], [0, -2.5], [-0.24, -2.45], [-0.5, -2.1], [-0.6, -1.6], [-0.6, 0], [-0.6, 1.5], [-0.52, 1.95], [-0.3, 2.28]];
const WINGS: [number, number][] = [[0, 0.75], [0.55, 0.45], [1.38, -0.62], [1.38, -0.9], [0.55, -0.35], [0, -0.35], [-0.55, -0.35], [-1.38, -0.9], [-1.38, -0.62], [-0.55, 0.45]];
const seatsOf = (n: number) => { const rows = Math.ceil(n / 6); return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / 6), c = i % 6; return [(c < 3 ? -0.46 + c * 0.145 : -0.12 + (c - 2) * 0.145 + 0.0) + (c < 3 ? 0 : 0.0), 1.72 - (3.62 * (r + 0.5)) / rows] as [number, number]; }); };
const orderOf = (n: number, seed: string) => Array.from({ length: n }, (_, i) => i).sort((a, b) => random(`${seed}${a}`) - random(`${seed}${b}`));
const SEATS = [seatsOf(239), seatsOf(215)], ORDER = [orderOf(239, "509w"), orderOf(215, "509l")], RANK = ORDER.map((o) => { const r: number[] = []; o.forEach((s, i) => { r[s] = i; }); return r; }), MANY = [217, 175];
const Deck: React.FC<{ who: 0 | 1; x: number; k: number }> = ({ who, x, k }) => {
  const seats = SEATS[who], n = MANY[who] * k;
  return (
    <group position={[x, 0, 0]}>
      <Puff name="wz-wings" pts={WINGS} at={[0, 0, -0.18]} depth={0.05} bevel={0.03} smooth={false} mat={clay("#DDE3EA")} />
      <group position={[0, -2.02, 0]} scale={[0.62, 0.62, 1]}><Puff name="wz-wings" pts={WINGS} at={[0, 0, -0.18]} depth={0.05} bevel={0.03} smooth={false} mat={clay("#DDE3EA")} /></group>
      {[-1, 1].map((s) => <group key={s}><Ball at={[s * 0.92, 0.12, -0.2]} r={[0.13, 0.27, 0.13]} mat={clay(who ? LH : WIZZ)} /><Ball at={[s * 0.13, 2.17, 0.0]} r={[0.11, 0.05, 0.05]} rot={[0, 0, -s * 0.3]} mat={gloss("#3B4A66")} shadow={false} /></group>)}
      <Puff name="wz-hull" pts={HULL} at={[0, 0, -0.1]} depth={0.05} bevel={0.05} mat={clay("#FFFFFF", { rough: 0.6 })} />
      <Copies geo={once("wz-seat", () => new THREE.BoxGeometry(0.112, 0.052, 0.05))} mat={clay("#FFFFFF", { rough: 0.6 })} items={seats.map(([a, b]) => ({ p: [a, b, 0.07] as V3, c: "#7F8BA0" }))} />
      <Copies geo={once("wz-pas", () => new THREE.SphereGeometry(0.043, 14, 10))} mat={clay("#FFFFFF", { rough: 0.5 })} items={seats.map(([a, b], i) => { const s = clamp01(n - RANK[who][i]); return { p: [a, b, 0.12 + 0.5 * (1 - s)] as V3, s: Math.max(0.0001, s), c: who ? LH : WIZZ }; })} />
    </group>
  );
};
const Decks: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, -0.2, 0], h: 5.9, yaw: 0.12, pitch: -0.12 }, { at: T.model, dur: 6, c: [0, -0.16, 0], h: 5.7, yaw: -0.04, pitch: -0.08 }, { at: T.n217, dur: 6, c: [0, -0.12, 0], h: 5.6, yaw: 0.05, pitch: -0.05 }]);
  const k = ss(T.full - 0.5, T.n217 + 0.2, t), k2 = ss(T.full - 0.5, T.n175 + 0.1, t), f = pop(t, T.fuel);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={4.2} floor={false} keyDir={[-2.6, 3.6, 7]} light={2.4} creases={0.6}>
        <mesh position={[0, 0, -0.35]} receiveShadow material={clay("#8DBFDD", { rough: 0.95 })}><planeGeometry args={[60, 60]} /></mesh>
        <Clouds seed="dk" n={9} box={[[-4, 3.2, -0.3], [4, 5.4, -0.2]]} t={t} v={0.1} s={0.8} /><Clouds seed="dl" n={9} box={[[-4, -6.6, -0.3], [4, -4.2, -0.2]]} t={t} v={0.1} s={0.8} />
        <Deck who={0} x={-1.42} k={k} /><Deck who={1} x={1.42} k={k2} />
      </Studio>
      <Tag x={540} y={196} on={pop(t, T.model + 0.2)} bg="#FFFFFF" size={42}>Airbus A321neo</Tag>
      <Tag p={[-1.42, 2.95, 0]} view={cam} on={pop(t, T.n239)} bg="#FFFFFF" size={50}>239 տեղ</Tag><Tag p={[1.42, 2.95, 0]} view={cam} on={pop(t, T.n215)} bg="#FFFFFF" size={50}>215 տեղ</Tag>
      <Tag p={[-1.42, -0.32, 0.2]} view={cam} on={pop(t, T.n217)} bg={WIZZ} ink="#fff" size={54}>{f > 0.02 ? "÷ 217" : "217 մարդ"}</Tag>
      <Tag p={[1.42, -0.32, 0.2]} view={cam} on={pop(t, T.n175)} bg={LH} ink="#fff" size={54}>{f > 0.02 ? "÷ 175" : "175 մարդ"}</Tag>
      <Tag x={540} y={470} on={f} bg="#FFD43B" size={44}>վառելիք</Tag>
      <Tag p={[-1.42, -2.58, 0]} view={cam} on={1} bg={WIZZ} ink="#fff" size={40}>Wizz Air</Tag><Tag p={[1.42, -2.58, 0]} view={cam} on={1} bg={LH} ink="#fff" size={40}>Lufthansa</Tag>
    </>
  );
};

// ---------------------------------------------------------------- 5. the people
const Crew: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.05, 0.92, 0], h: 2.75, yaw: 0.14, pitch: 0.07 }, { at: T.peo.start, dur: 6, c: [0, 0.92, 0], h: 2.6, yaw: -0.08, pitch: 0.07 }]);
  const come = ss(T.others - 0.9, T.others + 0.5, t), hx = lerp(-2.6, -1.0, come), moving = come > 0.01 && come < 0.99, ph = t * 7;
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={3} floor={false} creases={0.7}>
        <Room />
        <Toy at={[-0.42, 0, 0]} look={crewLook(WIZZ, 0)} pose={stand(0, t)} onHead={<Cap color="#1F7E74" />} />
        {[0, 1, 2, 3].map((i) => <group key={i} scale={Math.max(0.001, pop(t, T.peo.start + 0.5 + i * 0.22))}><Toy at={[[0.34, 0.72, 1.1, 0.88][i], 0, [0.12, -0.35, 0.12, 0.5][i]]} yaw={-0.12} look={crewLook(LH, i)} pose={stand(i + 1, t)} onHead={i % 2 ? undefined : <Cap color="#475777" />} /></group>)}
        <Toy at={[hx, 0, 0.35]} yaw={moving ? 1.2 : 0.35} look={{ top: VEST, legs: "#5B5147", logo: false, style: "short", hair: "#2C2430" }} pose={moving ? { hip: 0.012 * Math.sin(ph * 2), feet: [{ p: [-0.09, 0.05 * Math.max(0, Math.sin(ph)), 0.2 * Math.cos(ph)] }, { p: [0.09, 0.05 * Math.max(0, -Math.sin(ph)), -0.2 * Math.cos(ph)] }], arms: [{ swing: -0.3 * Math.cos(ph) }, { swing: 0.3 * Math.cos(ph) }], face: { smile: 0.6, blush: BLUSH } } : stand(4, t)} />
        <Suitcase at={[hx + 0.3, 0, 0.62]} yaw={0.2} handle={0.22} color={EXTRA} />
      </Studio>
      <Tag p={[-0.42, 2.27, 0]} view={cam} on={1} bg={WIZZ} ink="#fff" size={38}>Wizz Air</Tag><Tag p={[0.74, 2.27, 0.1]} view={cam} on={1} bg={LH} ink="#fff" size={38}>Lufthansa-ի խումբ</Tag>
      <Tag p={[-0.42, 2.02, 0]} view={cam} on={pop(t, T.peo.start + 0.4)} bg="#FFFFFF" size={52}>0,5 ցենտ</Tag>
      <Tag p={[0.74, 2.02, 0.1]} view={cam} on={pop(t, T.four)} bg="#FFFFFF" size={52}>1,9 ցենտ</Tag>
      <Tag p={[-0.9, 0.0, 0.7]} view={cam} dx={40} on={pop(t, T.others + 0.3)} bg={VEST} size={36}>ուրիշ ընկերություն</Tag>
    </>
  );
};

// ---------------------------------------------------------------- 6. everything round the flight
const Biggest: React.FC<ShotP & { late?: boolean }> = ({ t, T, late }) => {
  const a = late ? T.six - 9 : T.aro.start, o = ss(a + 0.2, a + 0.9, t), at = late ? T.six : T.aro.start;
  const cam = shotAt(t, [{ at: 0, ...TCAM, yaw: 0.18, pitch: 0.1 }, { at, dur: 5, ...TCAM, h: 2.3, yaw: -0.1, pitch: 0.08 }]);
  return (
    <>
      <TowerRoom cam={cam}><Tower who={0} out={{ around: o }} pick={o} /><Tower who={1} out={{ around: o }} pick={o} /></TowerRoom>
      <Names cam={cam} />
      <Tag p={[-TX, late ? 1.12 : 1.12, 0.3]} view={cam} on={pop(t, a + 1.0)} bg="#FFFFFF" size={52}>0,4 ցենտ</Tag><Tag p={[TX, midY(1, "around"), 0.56]} view={cam} on={pop(t, a + 1.3)} bg="#FFFFFF" size={52}>2,4 ցենտ</Tag>
      {late ? <Tag p={[-TX, 1.42, 0.3]} view={cam} on={pop(t, T.six + 0.7)} bg="#FFD43B" size={48}>6 անգամ քիչ</Tag> : <Tag x={540} y={262} on={pop(t, T.half45)} bg="#FFD43B" size={42}>(2,38 − 0,38) ÷ 4,45 ≈ 45%</Tag>}
    </>
  );
};
const MealTray: React.FC = () => (
  <group>
    <RBox at={[0, 0.02, 0]} size={[0.62, 0.035, 0.42]} r={0.015} mat={clay("#8FA3C4")} />
    <Lathe at={[-0.12, 0.04, 0.02]} name="wz-plate" pts={[[0, 0.005], [0.1, 0.007], [0.16, 0.03], [0.165, 0.034], [0.1, 0.014], [0, 0.012]]} mat={clay("#FFFFFF", { rough: 0.35 })} />
    <Ball at={[-0.17, 0.085, 0.02]} r={[0.07, 0.045, 0.055]} mat={clay("#B9743F")} /><Ball at={[-0.06, 0.075, 0.05]} r={0.034} mat={clay("#7FB069")} /><Ball at={[-0.07, 0.075, -0.03]} r={0.034} mat={clay("#F2A541")} />
    <Lathe at={[0.2, 0.04, -0.07]} name="wz-cup" pts={[[0, 0.0], [0.045, 0.002], [0.062, 0.13], [0.056, 0.13], [0.04, 0.012], [0, 0.012]]} mat={clay("#FFFFFF", { rough: 0.3 })} /><RBox at={[0.2, 0.065, 0.11]} size={[0.15, 0.05, 0.1]} r={0.02} mat={clay("#F2C230")} />
  </group>
);
const Office: React.FC = () => (
  <group>
    <RBox at={[0, 0.36, 0]} size={[0.46, 0.72, 0.3]} r={0.02} mat={clay("#D9B48A")} /><RBox at={[0, 0.735, 0]} size={[0.5, 0.04, 0.34]} r={0.012} mat={clay("#A9804F")} />
    <Copies geo={once("wz-win", () => new THREE.BoxGeometry(0.075, 0.085, 0.012))} mat={clay("#FFFFFF", { rough: 0.25 })} items={Array.from({ length: 16 }, (_, i) => ({ p: [-0.16 + (i % 4) * 0.107, 0.22 + Math.floor(i / 4) * 0.13, 0.152] as V3, c: random(`w${i}`) > 0.4 ? "#FFE28A" : "#7FA8C9" }))} />
    <RBox at={[0, 0.07, 0.15]} size={[0.11, 0.14, 0.02]} r={0.006} mat={clay("#6B4A2E")} />
  </group>
);
const Around: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.9, 0], h: 2.5, yaw: 0.1, pitch: 0.1 }, { at: T.all, dur: 7, c: [0, 0.9, 0], h: 2.35, yaw: -0.08, pitch: 0.1 }]);
  const cells: [number, number, number, string, React.ReactNode][] = [
    [T.meal, -0.52, 1.06, "ուտելիք", <group key="m" rotation={[0.5, 0, 0]} position={[0, 0.12, 0]}><MealTray /></group>],
    [T.agent, 0.52, 1.06, "միջնորդավճար", <group key="a"><Pass at={[-0.1, 0.3, 0.05]} rot={[-0.12, 0.2, 0.12]} s={1.25} /><Stack at={[0.24, 0, 0.12]} n={7} color="#E8C04A" seed="ag" s={0.8} /></group>],
    [T.ad, -0.52, 0.1, "գովազդ", <Megaphone key="g" at={[-0.12, 0.3, 0]} rot={[0.1, 0.5, 0.2]} s={0.4} loud={t > T.ad ? (t - T.ad) * 1.2 : -1} />],
    [T.office, 0.52, 0.1, "գրասենյակ", <group key="o" scale={0.68}><Office /></group>],
  ];
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.6} floor={false} creases={0.7}>
        <Room wall="#F3E3CF" floor="#E6CFB2" z={-1.5} />
        <RBox at={[0, 0.98, -0.34]} size={[2.12, 1.98, 0.06]} r={0.02} mat={clay(LH, { rough: 0.6 })} />
        {[0.05, 1.0, 1.95].map((y) => <RBox key={y} at={[0, y, 0]} size={[2.12, 0.07, 0.72]} r={0.02} mat={clay("#7F8FB0", { rough: 0.55 })} />)}
        {[-1.05, 0, 1.05].map((x) => <RBox key={x} at={[x, 1.0, 0]} size={[0.07, 1.97, 0.72]} r={0.02} mat={clay("#7F8FB0", { rough: 0.55 })} />)}
        {cells.map(([a, x, y, , node], i) => <group key={i} position={[x, y - 0.02, 0.08]} scale={Math.max(0.001, 1.28 * pop(t, a - 0.1))}>{node}</group>)}
      </Studio>
      {cells.map(([a, x, y, w]) => <Tag key={w} p={[x, y - 0.06, 0.4]} view={cam} on={pop(t, a + 0.1)} bg="#FFFFFF" size={38}>{w}</Tag>)}
    </>
  );
};
const Other: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.7, yaw: -0.08, pitch: 0.1 }, { at: T.but, dur: 6, c: [0, 0.95, 0], h: 2.5, yaw: 0.08, pitch: 0.1 }]), a = -2.2 + (t - T.but) * 0.75, lie = pop(t, T.but + 0.35);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={3} floor={false} creases={0.7}>
        <Room wall="#CBD8EA" floor="#E3DAD0" />
        <mesh position={[-0.5, 0.2, -0.1]} material={clay("#FFFFFF")} castShadow receiveShadow geometry={once("wz-gl", () => new THREE.CylinderGeometry(0.3, 0.36, 0.4, 48))} />
        <Globe at={[-0.5, 1.06, -0.1]} r={0.62} spin={-0.6 + 0.12 * (t - T.but)} lean={0.3} />
        <group position={[-0.5, 1.06, -0.1]} rotation={[0.32, a, -0.2]}><Airplane at={[0, 0, 0.82]} scale={0.085} color={LH} /></group>
        <group position={[0.68, 0, 0.35]} scale={Math.max(0.001, lie)} rotation={[0, -0.35, 0]}>
          <RBox at={[0, 0.2, 0.05]} size={[0.78, 0.4, 1.0]} r={0.08} mat={clay("#51618A")} /><RBox at={[0, 0.43, 0.08]} size={[0.62, 0.12, 0.94]} r={0.055} mat={clay("#F0E6D8")} />
          <group rotation={[-0.5, 0, 0]} position={[0, 0.44, -0.36]}><RBox at={[0, 0.34, 0]} size={[0.62, 0.72, 0.14]} r={0.06} mat={clay("#F0E6D8")} /><RBox at={[0, 0.58, 0.07]} size={[0.4, 0.2, 0.1]} r={0.045} mat={clay("#FFFFFF")} /></group>
          <Toy at={[0, 0.12, -0.12]} look={{ top: "#B98A4E", legs: "#4A5578", style: "short", logo: false, hair: "#8A5A35" }} pose={{ hip: -0.42, lean: -0.42, feet: [{ p: [-0.1, 0.36, 0.66], pitch: -1.2 }, { p: [0.1, 0.36, 0.66], pitch: -1.2 }], arms: [{ to: [-0.1, 0.52, 0.2], pole: [-1, -1, -0.4] }, { to: [0.1, 0.52, 0.2], pole: [1, -1, -0.4] }], face: { eyes: 0.05, smile: 0.8, blush: BLUSH } }} />
        </group>
      </Studio>
      <Tag p={[-0.5, 1.95, 0]} view={cam} on={pop(t, T.far)} bg="#FFFFFF" size={44}>հեռու թռիչքներ</Tag>
      <Tag p={[0.66, 1.78, 0.3]} view={cam} on={pop(t, T.biz)} bg="#FFFFFF" size={44}>բիզնես դաս</Tag>
    </>
  );
};

// ---------------------------------------------------------------- 7. what is left
const Left: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.27, 0], h: 2.5, yaw: 0.14, pitch: 0.1 }, { at: T.pro.start, dur: 4, c: [0, 1.27, 0], h: 2.4, yaw: -0.05, pitch: 0.1 }, { at: T.after + 0.4, dur: 1.5, c: [0.24, 1.1, 0], h: 1.3, yaw: 0.05, pitch: 0.24 }]);
  const sink = ss(T.after - 0.2, T.after + 1.1, t), dy = -1.72 * sink, sad = ss(T.after + 0.5, T.after + 1.2, t);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={2.8} floor={false} creases={0.7}>
        <Room wall="#E9D3DA" floor="#E6CFB2" z={-1.5} />
        <Painting at={[-0.86, 1.95, -1.46]} h={0.62} tilt={0.03} />
        <RBox at={[0, 0.4, 0]} size={[1.9, 0.8, 0.8]} r={0.04} mat={clay("#B98A5C", { rough: 0.6 })} /><RBox at={[0, 0.81, 0]} size={[2.02, 0.06, 0.9]} r={0.025} mat={clay("#D9B48A", { rough: 0.5 })} />
        <mesh position={[0, 0.8405, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#5A3E28")} geometry={once("wz-hole", () => new THREE.CircleGeometry(0.215, 48))} receiveShadow />
        {sink < 1 ? <><group position={[0, 0.845 + dy, 0]}><SinkStack cut={-dy} /></group></> : null}
        <Toy at={[0.72, 0, -0.75]} yaw={-0.25} look={crewLook(WIZZ, 0)} pose={{ ...stand(1, t), head: { yaw: -0.3, pitch: 0.25 * sad }, face: { smile: 0.6 - 1.0 * sad, worry: 0.7 * sad, blush: BLUSH } }} onHead={<Cap color="#1F7E74" />} />
        {[0, 1].map((i) => <mesh key={i} position={[-0.085 + i * 0.17, 0.848 + (1 - ss(T.after + 0.2, T.after + 0.6, t)) * 0.02, 0.325 - i * 0.02]} material={metal("#C8743C", { rough: 0.3 })} geometry={once("wz-cent", () => new THREE.CylinderGeometry(0.072, 0.072, 0.015, 48))} castShadow receiveShadow />)}
      </Studio>
      <Tag p={[0, 2.62, 0]} view={cam} on={pop(t, T.n81) * (1 - ramp(t, T.after - 0.2, 0.25))} bg="#FFFFFF" size={60}>81 € 60 ցենտ</Tag>
      <Tag p={[0.0, 0.86, 0.28]} dy={-150} view={cam} on={pop(t, T.n2)} bg="#FFD43B" size={86}>2 ցենտ</Tag>
    </>
  );
};
// the coins of one passenger (45 + 36) that sink through the counter: what is under its top is not drawn
const SinkStack: React.FC<{ cut: number }> = ({ cut }) => <Copies geo={coinGeo()} mat={clay("#FFFFFF", { rough: 0.35, coat: 0.4 })} items={Array.from({ length: 81 }, (_, i) => ({ p: [0.01 * (random(`sx${i}`) - 0.5), (i + 0.5) * TH, 0.01 * (random(`sz${i}`) - 0.5)] as V3, s: (i + 0.5) * TH < cut ? 0.0001 : 1, c: i % 2 ? (i < 45 ? TICKET : EXTRA) : mixHex(i < 45 ? TICKET : EXTRA, "#FFFFFF", 0.22) }))} />;
const Sack: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="wz-sack" pts={[[0, 0], [0.17, 0.01], [0.24, 0.12], [0.22, 0.28], [0.1, 0.4], [0.075, 0.44], [0.13, 0.52], [0, 0.5]]} mat={clay("#C9A26B", { rough: 0.9 })} /><mesh position={[0, 0.435, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#7A5530")}><torusGeometry args={[0.082, 0.016, 10, 32]} /></mesh><Words at={[0, 0.2, 0.245]} h={0.22} max={0.24}>€</Words></group>;
const Sale: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.75, yaw: 0.1, pitch: 0.09 }, { at: T.deal, dur: 8, c: [0, 1.0, 0], h: 2.6, yaw: -0.08, pitch: 0.09 }]);
  const go = ss(T.sell - 0.5, T.sell + 0.5, t), back = ss(T.back + 0.1, T.back + 1.2, t), px = lerp(lerp(-0.52, 0.55, go), -0.52, back), arc = Math.sin(Math.PI * go) * 0.12 + Math.sin(Math.PI * back) * 0.12, sx = lerp(0.42, -0.42, go);
  const rents = Array.from({ length: 6 }, (_, i) => { const u = (t - T.rent + 0.2 - i * 0.35) / 1.1; return u < 0 || u > 1 ? null : u; });
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={3} floor={false} creases={0.7}>
        <Room />
        <Toy at={[-0.86, 0, 0]} yaw={0.45} look={crewLook(WIZZ, 0)} pose={{ ...stand(0, t), face: { smile: 0.5 + 0.4 * go, blush: BLUSH } }} onHead={<Cap color="#1F7E74" />} />
        <Toy at={[0.86, 0, 0]} yaw={-0.45} look={{ top: "#4B4452", legs: "#4B4452", shoes: "#2B2530", logo: false, style: "bald" }} pose={{ ...stand(3, t), face: { smile: 0.6, blush: BLUSH } }} onTorso={<><RBox at={[0, 0.34, 0.155]} size={[0.13, 0.24, 0.04]} r={0.015} mat={clay("#FFFFFF")} /><RBox at={[0, 0.31, 0.18]} size={[0.045, 0.24, 0.02]} r={0.008} mat={clay(COST)} /></>} />
        <Sack at={[sx, 0.09 * Math.sin(Math.PI * go), 0.62]} s={0.95} />
        <Airplane at={[px, 2.12 + arc, 0]} yaw={back > 0 ? lerp(0.3, 0.3 + Math.PI, ss(T.back - 0.1, T.back + 0.3, t)) - Math.PI * ss(T.back + 1.1, T.back + 1.6, t) : 0.3} pitch={0.06} scale={0.25} color={WIZZ} />
        {rents.map((u, i) => u === null ? null : <mesh key={i} geometry={coinGeo()} material={gloss("#E8C04A")} position={[lerp(-0.6, 0.62, u), 1.15 + 0.5 * 4 * u * (1 - u) * 0.6, 0.3]} rotation={[1.2 + u * 6, 0, 0.3]} scale={0.4} castShadow />)}
      </Studio>
      <Tag p={[lerp(0.42, -0.42, go), 0.72, 0.62]} view={cam} on={pop(t, T.sell - 0.4) * (1 - ramp(t, T.back, 0.3))} bg="#FFFFFF" size={46}>վաճառք</Tag>
      <Tag x={540} y={214} on={pop(t, T.sell + 0.5)} bg="#FFFFFF" size={42}>գործարքից շահույթ՝ 256 մլն €</Tag>
      <Tag p={[px, 2.12 + arc, 0]} dy={105} view={cam} on={pop(t, T.rent)} bg="#FFD43B" size={50}>վարձով</Tag>
    </>
  );
};

// ---------------------------------------------------------------- 8. the ticket and the suitcase
const Close: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.14, 0], h: 2.6, yaw: -0.08, pitch: 0.06 }, { at: T.clo.start, dur: 5, c: [0, 1.15, 0], h: 2.55, yaw: 0.06, pitch: 0.06 }, { at: T.half1, dur: 2.5, c: [0, 1.16, 0], h: 2.5, yaw: 0, pitch: 0.06 }]);
  const k = 36 * ss(T.add - 0.2, T.add + 0.8, t), u = clamp01((t - T.add - 0.75) / 0.35), cy = lerp(2.4, 36 * TH, u * u), look = lerp(-0.45, 0.5, ss(T.add - 0.2, T.add + 0.3, t)) * (1 - ss(T.half1 - 0.1, T.half1 + 0.4, t));
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={3} floor={false} creases={0.7}>
        <Airport t={t - T.clo.start} fly={0.6} />
        <Stack at={[-XS, 0, 0.1]} n={45} color={TICKET} seed="a" /><Pass at={[-XS, 45 * TH + 0.17, 0.12]} rot={[-0.1, 0.12, 0]} s={1.5} />
        <Stack at={[XS, 0, 0.1]} n={36} k={k} color={EXTRA} seed="d" />
        {t > T.add + 0.7 ? <group position={[XS, cy, 0.1]} scale={0.66}><Suitcase yaw={-0.25} handle={0.1} color={EXTRA} /></group> : null}
        <Traveller pass={false} pose={{ arms: [{ swing: 0.05, out: 0.14, bend: 0.25 }, { swing: 0.05, out: 0.14, bend: 0.25 }], head: { yaw: look, pitch: 0.06 }, face: { smile: 0.8, blush: BLUSH } }} />
      </Studio>
      <Tag p={[-XS, 0.45, 0.32]} view={cam} on={1} bg="#FFFFFF" size={48}>45 €</Tag><Tag p={[XS, 0.36, 0.32]} view={cam} on={pop(t, T.add + 0.8)} bg="#FFFFFF" size={48}>36 €</Tag>
    </>
  );
};

const HOOK = "Ինչո՞ւ է Wizz Air-ն|այսքան էժան", LAST = "Տոմսը գնի մի կեսն է,|ճամպրուկը՝ մյուսը";
const SixLate: React.FC<ShotP> = (p) => <Biggest {...p} late />;
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.ext.start - 0.05, Extras], [T.you - 0.05, Neighbour], [T.hal.start - 0.05, Kilometre], [T.wiz - 0.05, Towers], [T.guess - 0.05, Guess], [T.pla.start - 0.05, PlaneBlocks], [T.model - 0.05, Decks],
    [T.peo.start - 0.05, Crew], [T.aro.start - 0.05, Biggest], [T.all - 0.05, Around], [T.six - 0.05, SixLate], [T.but - 0.05, Other], [T.pro.start - 0.05, Left], [T.deal - 0.05, Sale], [T.clo.start - 0.05, Close], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1];
  return (
    <>
      <Sh key={shot} t={shot === plan.length - 1 ? 0 : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.ext.start ? <Title text={HOOK} on={1 - ramp(t, T.ext.start - 0.35, 0.3)} size={76} /> : null}
      {t > T.half1 - 0.1 && t < end + 0.3 ? <Title text={LAST} on={ramp(t, T.half1, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={76} /> : null}
      <EndRoom t={t} from={end} />
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.tick, name: "pluck1" }, { t: T.n82, name: "thud" }, { t: T.why + 0.15, name: "pop" }, { t: T.bag, name: "thud" }, { t: T.seat, name: "thud" }, { t: T.first, name: "thud" }, { t: T.n36 + 0.35, name: "ding" }, { t: T.next, name: "swish" },
    { t: T.one, name: "whoosh" }, { t: T.n46, name: "pluck2" }, { t: T.n9, name: "pluck4" }, { t: T.twice + 0.3, name: "pop" }, { t: T.g1, name: "pop" }, { t: T.g2, name: "pop" }, { t: T.g3, name: "pop" },
    { t: T.same, name: "ding" }, { t: T.n239, name: "pop" }, { t: T.n215, name: "pop" }, { t: T.full - 0.3, name: "swish" }, { t: T.four, name: "pluck3" }, { t: T.half45, name: "chime" },
    { t: T.meal, name: "pop" }, { t: T.agent, name: "pop" }, { t: T.ad, name: "pop" }, { t: T.office, name: "pop" }, { t: T.but, name: "swish" }, { t: T.after, name: "whoosh" }, { t: T.n2, name: "tick" }, { t: T.sell, name: "swish" }, { t: T.rent, name: "click" }, { t: T.add + 1.1, name: "thud" }, { t: T.half2, name: "chime" },
  ];
};
export const WIZZ_AIR: StudioDef = { id: "WizzAir3D", short: "wizz_air", page: ["#EAF5FA", "#D9C7AE"], raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
