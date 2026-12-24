// mem_fair_share: ask everybody after group work how much of it they did, and the shares add up to more than 100 (03_shorts/mem_fair_share: script, FACTS.md).
// 3D studio (DECISIONS #77); replaces the Manim v2. The work is a cake on a stand: everybody gives back the slice they are sure is theirs, and the last one
// finds no room: what is counted twice lies pink on top. The cakes with a number (104, 114) are cut to scale; the others are schematic, with a surplus as small as the measured ones.
//   hook         four friends round a cake that has a slice too many; a microphone goes along the row, each shows a slice; the slices come together
//   students     a hall of Chicago's science museum; teams of 3 and 6; one minute of hand grips; three booths, "how much was yours?"; two cakes: 104 and 114
//   couples      a house with 37 windows; a fridge with 20 chores; one pan, one plate, one bag, and two people sure that it was them; 27 windows light up; 16 of 20
//   not_bragging golden statues of oneself; the list goes on: bad things too; a quarrel, and its dark cake is claimed as well; a medal explains one cake, not the other
//   why          (a possible explanation) a head opens: an archive where one's own reels come by themselves; 11 notes and 8; five others work in the dark;
//                a pop-up book: oneself as the sun; two people, two films of one evening (parts/peep), the other one at the edge of each
//   long_pointer a witness; a tape recorder under the desk and who listens in; a fish that grows with the calendar; the long video
//   takeaway     "I did it all": four times the same person, until the other three appear; the cake again, a slice for the viewer
// Colours: pink = counted twice, and nothing else. Yellow = the wife and what is hers, blue = the husband and what is his. A slice has the colour of its owner's shirt.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Tube, clay, fade, gloss, joints, metal, screenOf, shotAt, vec } from "./studio";
import type { StudioProps, ToyLook, ToyPose, View } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft, vapour } from "./parts/air";
import { EyePerson, Eyes } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { BX, Built, CY, SP, build, once, painted } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Peep } from "./parts/peep";
import { Airplane } from "./parts/plane";
import { Loco, crown, trunk } from "./parts/rail";
import { Chair, Clock, CoatFront, CoatSkirt, Glasses } from "./parts/things";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Sky } from "./parts/winter";
import RAW from "../data/mem_fair_share.json";

const PINK = "#F0487F", HERS = "#F5B52B", HIS = "#3F7FC4", GOLD = "#E9B23A", INK = "#2E2933";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const r10 = (k: number) => Math.round(k * 10) / 10;
const frac = (x: number) => ((x % 1) + 1) % 1;
const DEG = Math.PI / 180;
const blink = (t: number, s = 0) => (frac((t + s * 1.37) / 3.4) < 0.035 ? 0.05 : 1);

const times = (S: Timeline) => ({
  ask: S.at("hook", "հարցրու"), each: S.at("hook", "ամեն"), him: S.at("hook", "մեկին"), q: S.at("hook", "քանի"), you: S.at("hook", "ես"), did: S.at("hook", "արել"), ans: S.at("hook", "Պատասխանների"), sum: S.at("hook", "գումարը"), often: S.at("hook", "հաճախ"), over: S.at("hook", "100-ից"),
  stu: S.beat("students"), vis: S.at("students", "այցելուներին"), split: S.at("students", "բաժանեցին"), n3: S.at("students", "3"), n6: S.at("students", "6"), race: S.at("students", "Թիմերը"), minute: S.at("students", "րոպե"), who: S.at("students", "ով"), squeeze: S.at("students", "կսեղմի"), grip: S.at("students", "էսպանդերը"), then: S.at("students", "Հետո"), alone: S.at("students", "առանձին"), team: S.at("students", "թիմի"), share: S.at("students", "տոկոսն"), yours: S.at("students", "քոնը"), three: S.at("students", "Երեք"), sum3: S.at("students", "պատասխանների"), avg3: S.at("students", "միջինում"), v104: S.at("students", "104"), six: S.at("students", "վեց"), v114: S.at("students", "114"),
  cou: S.beat("couples"), n37: S.at("couples", "37", 0), wed: S.at("couples", "ամուսնական"), n20: S.at("couples", "20", 0), egg: S.at("couples", "ով", 0), egg2: S.at("couples", "սարքում"), dish: S.at("couples", "ով", 1), wash: S.at("couples", "լվանում"), bag: S.at("couples", "ով", 2), take: S.at("couples", "թափում"), of37: S.at("couples", "37", 1), n27: S.at("couples", "27-ը"), both: S.at("couples", "միասին"), than: S.at("couples", "քան"), extra: S.at("couples", "Ավելցուկը"), notbig: S.at("couples", "չէր"), avg: S.at("couples", "միջին"), seen: S.at("couples", "երևում"), of20: S.at("couples", "20", 1), n16: S.at("couples", "16-ում"),
  brag: S.beat("not_bragging"), praise: S.at("not_bragging", "գովում"), but: S.at("not_bragging", "Բայց"), bad: S.at("not_bragging", "վատ"), eg: S.at("not_bragging", "օրինակ"), fight: S.at("not_bragging", "վեճերը"), here: S.at("not_bragging", "Այստեղ"), avgB: S.at("not_bragging", "միջինում"), own: S.at("not_bragging", "բաժինն"), so: S.at("not_bragging", "Ուրեմն"), selfP: S.at("not_bragging", "գովելու"), thisB: S.at("not_bragging", "սա"), no: S.at("not_bragging", "չես"),
  why: S.beat("why"), one: S.at("why", "մեկը", 0), mem: S.at("why", "հիշողությունն"), mine: S.at("why", "Քո"), easy: S.at("why", "հեշտ"), others: S.at("why", "ուրիշինը"), than2: S.at("why", "քան"), when: S.at("why", "Երբ"), write: S.at("why", "գրել"), eachW: S.at("why", "ամեն"), own11: S.at("why", "արածից", 0), n11: S.at("why", "11"), partner: S.at("why", "կողակցի"), n8: S.at("why", "8"), res: S.at("why", "Հետազոտողների"), big: S.at("why", "մեծ", 0), larger: S.at("why", "ավելցուկն"), more: S.at("why", "ավելի", 2), slip: S.at("why", "աչքիցդ"), missed: S.at("why", "վրիպում"), dean: S.at("why", "Դին"), book: S.at("why", "գրքում"), ego: S.at("why", "եսակենտրոն"), bias: S.at("why", "շեղում"), said: S.at("why", "գրքի"), nolie: S.at("why", "դա"), sincere: S.at("why", "անկեղծորեն"),
  point: S.beat("long_pointer"), check: S.at("long_pointer", "ստուգեցին"), nixon: S.at("long_pointer", "Նիքսոնի"), secret: S.at("long_pointer", "գաղտնի"), tapes: S.at("long_pointer", "ձայնագրություններով"), andW: S.at("long_pointer", "և"), caught: S.at("long_pointer", "բռնածդ"), fish: S.at("long_pointer", "ձուկը"), yearly: S.at("long_pointer", "տարեցտարի"), grows: S.at("long_pointer", "մեծանում"), see: S.at("long_pointer", "տե՛ս"),
  close: S.beat("takeaway"), seems: S.at("takeaway", "թվա"), all: S.at("takeaway", "ամեն"), recall: S.at("takeaway", "հիշիր"), people: S.at("takeaway", "մարդիկ"), honest: S.at("takeaway", "անկեղծորեն"), overest: S.at("takeaway", "գերագնահատել"), maybe: S.at("takeaway", "Գուցե"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the cake
const CR = 0.5, CH = 0.2, SH = 0.158;
const sector = (deg: number, r: number, r0: number, y0: number, y1: number, bev = 0.006) => {
  const a = deg * DEG, s = new THREE.Shape(), n = Math.max(4, Math.round(deg / 5));
  if (r0 > 0) { s.absarc(0, 0, r, 0, a, false); s.absarc(0, 0, r0, a, 0, true); s.closePath(); } else { s.moveTo(0, 0); s.lineTo(r, 0); s.absarc(0, 0, r, 0, a, false); s.lineTo(0, 0); }
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelOffset: -bev, bevelThickness: bev, bevelSegments: 2, curveSegments: n }).rotateX(-Math.PI / 2).translate(0, y0 + bev, 0);
};
type Kind = "cake" | "storm";
// a slice of `deg` degrees from the +x axis on (counter-clockwise seen from above), its point at the origin, standing on y 0
const sliceGeo = (deg: number, c: string, kind: Kind) => build(`fs-sl${deg}|${c}|${kind}`, () => {
  const [sponge, cream, side, dot] = kind === "storm" ? ["#4F3A33", "#8F97AA", "#69708A", "#AEB6C8"] : ["#F1C27A", "#FFF8EA", "#FFF1DA", "#FFFFFF"];
  const o: Part[] = [{ g: sector(deg, CR - 0.018, 0, 0, 0.074), c: sponge }, { g: sector(deg, CR - 0.018, 0, 0.068, 0.096, 0.004), c: cream }, { g: sector(deg, CR - 0.018, 0, 0.09, 0.168), c: sponge }, { g: sector(deg, CR, CR - 0.03, 0, 0.172), c: side }, { g: sector(deg, CR + 0.005, 0, 0.162, CH, 0.009), c }];
  const n = Math.max(1, Math.round(deg / 12)), m = Math.max(1, Math.round(deg / 26)), at = (d: number, r: number, y: number): V3 => [Math.cos(d * DEG) * r, y, -Math.sin(d * DEG) * r];
  for (let i = 0; i < n; i++) { const d = ((i + 0.5) / n) * deg, L = 0.03 + 0.04 * random(`dr${i}${c}`); o.push({ g: SP(1), c, at: at(d, CR - 0.002, 0.172 - L * 0.4), s: [0.012, L, 0.026], rot: [0, d * DEG, 0] }); }
  for (let i = 0; i < m; i++) { const d = ((i + 0.5) / m) * deg; o.push({ g: SP(1), c: dot, at: at(d, 0.4, CH + 0.012), s: [0.038, 0.028, 0.038] }, { g: SP(1), c: dot, at: at(d, 0.4, CH + 0.038), s: [0.022, 0.022, 0.022] }); }
  return o;
});
const icing = () => painted(0.42, { coat: 0.4, env: 0.6 });
const half = (x: number) => Math.round(x * 2) / 2;
const Slice: React.FC<{ deg: number; c: string; yaw?: number; at?: V3; tilt?: V3; s?: number | V3; kind?: Kind }> = ({ deg, c, yaw = 0, at = [0, 0, 0], tilt = [0, 0, 0], s = 1, kind = "cake" }) => <group position={at} rotation={tilt} scale={s}><Built g={sliceGeo(half(deg), c, kind)} rot={[0, yaw * DEG, 0]} mat={icing()} /></group>;
// a slice to hold: its middle at the origin, the point towards -x at yaw 0
const Piece: React.FC<{ deg: number; c: string; at?: V3; rot?: V3; s?: number; kind?: Kind }> = ({ deg, c, at = [0, 0, 0], rot = [0, 0, 0], s = 1, kind = "cake" }) => s <= 0.02 ? null : <group position={at} rotation={rot} scale={s}><Built g={sliceGeo(half(deg), c, kind)} at={[-0.31, 0, 0]} rot={[0, (-deg / 2) * DEG, 0]} mat={icing()} /></group>;
const STAND: [number, number][] = [[0, 0], [0.24, 0], [0.24, 0.014], [0.1, 0.035], [0.055, 0.06], [0.055, 0.1], [0.13, 0.124], [0.55, 0.134], [0.575, 0.15], [0.55, 0.158], [0, 0.156]];
const Stand: React.FC = () => <><Lathe at={[0, 0, 0]} name="fs-stand" pts={STAND} mat={gloss("#FFFFFF")} /><mesh position={[0, 0.151, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal(GOLD, { rough: 0.25 })} castShadow><torusGeometry args={[0.572, 0.012, 12, 90]} /></mesh></>;
const fall = (k: number) => (k < 0.7 ? 1 - (k / 0.7) ** 2 : 0.1 * Math.sin((Math.PI * (k - 0.7)) / 0.3));
// the whole cake: shares in percent, k = how far each slice has fallen (0 not there yet), over = the part beyond 100 on top of the first slice
type CakeP = { at?: V3; s?: number; shares: number[]; cols: string[]; k?: number[]; over?: number; start?: number; kind?: Kind; tip?: number; stand?: boolean; high?: number };
const Cake: React.FC<CakeP> = ({ at = [0, 0, 0], s = 1, shares, cols, k, over = 1, start = -108, kind = "cake", tip = 0, stand = true, high = 0.8 }) => {
  const plus = Math.max(0, shares.reduce((a, b) => a + b, 0) - 100);
  let a = start;
  return (
    <group position={at} scale={s}>
      {stand ? <Stand /> : null}
      {shares.map((p, i) => { const d = (p - (i === shares.length - 1 ? plus : 0)) * 3.6, y0 = a, q = k ? clamp01(k[i]) : 1; a += d; return q <= 0.001 ? null : <Slice key={i} deg={d - 1} c={cols[i]} yaw={y0 + 0.5} at={[0, SH + high * fall(q), 0]} kind={kind} />; })}
      {over > 0.02 && plus > 0 ? <group position={[0, SH + CH + 0.022 + 0.5 * fall(clamp01(over)), 0]} rotation={[0, start * DEG, 0]}><group rotation={[0, 0, tip]}><Built g={sliceGeo(half(plus * 3.6), PINK, "cake")} scale={[1.02, 0.8, 1.02]} mat={painted(0.42, { coat: 0.4, env: 0.6, emissive: PINK, glow: 0.12 })} /></group></group> : null}
    </group>
  );
};

// ================================================================ people: `Man` with big eyes and real hands; `Pal`, a whole person in two draws (for teams and doubles)
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose };
type ManP = { at?: V3; yaw?: number; scale?: number; look?: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const Man: React.FC<ManP> = ({ look = HERO, pose, eyes, hands = [], onHead, children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return <EyePerson look={look} pose={pose} eyes={eyes} onHead={onHead} {...p}>{hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>)}{children}</EyePerson>;
};
type PalLook = ToyLook & { glasses?: boolean; beard?: string };
const A: ToyLook = { top: "#EE8A3C", hair: "#2C2430", style: "short", logo: false, skin: "#EDB98F" }, C: ToyLook = { top: "#8A6FC2", hair: "#8A4B2E", style: "bob", logo: false }, D: ToyLook = { top: "#6FA54E", hair: "#1F1B22", style: "bun", logo: false, skin: "#C98F66", legs: "#6B5140" };
const WIFE: ToyLook = { top: HERS, hair: "#7A3F26", style: "bob", logo: false, legs: "#7A5C8E" }, HUSB: ToyLook = { top: HIS, hair: "#2C2430", style: "short", logo: false, legs: "#6B5140", skin: "#EDB98F" };
const WHO: Record<string, PalLook> = {
  hero: HERO, a: A, c: C, d: D, wife: WIFE, husb: HUSB,
  v1: { top: "#5B8DEF", hair: "#E4E0DA", style: "short", glasses: true, beard: "#E4E0DA", legs: "#5A5361" }, v2: { top: "#E9A13B", hair: "#6B3A2E", style: "bun" }, v3: { top: "#58B7A8", hair: "#2C2430", style: "short", skin: "#9A6B4C" },
  v4: { top: "#8A6FC2", hair: "#D9B26A", style: "bob" }, v5: { top: "#D9775A", hair: "#2C2430", style: "short", skin: "#C98F66", beard: "#2C2430" }, v6: { top: "#7FB069", hair: "#8A5A35", style: "curly" }, v7: { top: "#F2C230", hair: "#2C2430", style: "bun", skin: "#9A6B4C" },
  v8: { top: "#6C7A9C", hair: "#F0EDE8", style: "bun", glasses: true }, v9: { top: "#4FA3C7", hair: "#B5562E", style: "curly" },
};
Object.values(WHO).forEach((w) => { if (w !== HERO) w.logo = false; });
const RND = (r: number, n = 24) => once(`fs-r${r}|${n}`, () => new THREE.SphereGeometry(r, n, Math.round(n * 0.75)));
const limb = (a: V3 | THREE.Vector3, b: V3 | THREE.Vector3, r: number, r2: number, c: string): Part[] => {
  const p = vec(a), q = vec(b), L = p.distanceTo(q), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()));
  return [{ g: new THREE.CylinderGeometry(r2, r, L, 16, 1, true), c, at: p.clone().add(q).multiplyScalar(0.5).toArray() as V3, rot: [e.x, e.y, e.z] }, { g: RND(r, 16), c, at: p.toArray() as V3 }, { g: RND(r2, 16), c, at: q.toArray() as V3 }];
};
const TORSO: [number, number][] = [[0, -0.05], [0.12, -0.045], [0.158, 0.0], [0.165, 0.1], [0.168, 0.24], [0.182, 0.36], [0.172, 0.44], [0.12, 0.505], [0.066, 0.53], [0, 0.535]];
const gripParts = (at: V3, q: number, k = 1): Part[] => { const th = lerp(0.42, 0.1, q), top: V3 = [at[0], at[1] + 0.1 * k, at[2]]; return [-1, 1].flatMap((s) => limb(top, [top[0] + s * Math.sin(th) * 0.2 * k, top[1] - Math.cos(th) * 0.2 * k, top[2]], 0.012 * k, 0.017 * k, s < 0 ? "#E0503F" : "#E0503F")).concat([{ g: new THREE.TorusGeometry(0.026 * k, 0.009 * k, 8, 20), c: "#D5DAE0", at: [top[0], top[1] + 0.012 * k, top[2]] }]); };
const PP: Record<string, { p: ToyPose; extra?: Part[] }> = {
  stand: { p: { arms: [{ swing: 0.05, bend: 0.3 }, { swing: -0.05, bend: 0.25 }] } },
  walk: { p: { feet: [{ p: [-0.08, 0, 0.2], pitch: -0.2 }, { p: [0.08, 0.02, -0.2], pitch: 0.4 }], arms: [{ swing: -0.5, bend: 0.4 }, { swing: 0.5, bend: 0.4 }], hip: -0.02 } },
  look: { p: { arms: [{ to: [-0.36, 1.62, 0.26], pole: [-1, -0.6, 0] }, { swing: 0, bend: 0.3 }], head: { pitch: -0.3 } } },
  hips: { p: { arms: [{ to: [-0.2, 0.98, 0.08], pole: [-1, 0, -0.5] }, { to: [0.2, 0.98, 0.08], pole: [1, 0, -0.5] }] } },
  give: { p: { lean: 0.12, arms: [{ to: [-0.14, 1.02, 0.42], pole: [-1, -0.5, -0.3] }, { to: [0.14, 1.02, 0.42], pole: [1, -0.5, -0.3] }] } },
  up: { p: { arms: [{ to: [-0.34, 1.66, 0.12], pole: [-1, 0, -0.2] }, { to: [0.34, 1.66, 0.12], pole: [1, 0, -0.2] }] } },
  chin: { p: { arms: [{ to: [-0.08, 1.05, 0.22], pole: [-1, -0.6, 0] }, { to: [0.1, 1.36, 0.24], pole: [1, -0.7, 0] }] } },
  gripA: { p: { lean: 0.06, arms: [{ swing: 0.1, bend: 0.3 }, { to: [0.16, 1.16, 0.34], pole: [1, -0.6, -0.2] }] }, extra: gripParts([0.15, 1.2, 0.41], 0) },
  gripB: { p: { lean: 0.12, hip: -0.02, side: 0.03, arms: [{ swing: 0.0, bend: 0.5 }, { to: [0.15, 1.18, 0.34], pole: [1, -0.6, -0.2] }] }, extra: gripParts([0.14, 1.22, 0.41], 1) },
  proud: { p: { lean: -0.06, arms: [{ to: [-0.2, 0.98, 0.08], pole: [-1, 0, -0.5] }, { to: [0.34, 1.62, 0.14], pole: [1, 0, -0.2] }] } },
  paint: { p: { lean: 0.1, arms: [{ swing: 0.1, bend: 0.4 }, { to: [0.16, 1.42, 0.42], pole: [1, -0.6, 0] }] } },
  sweep: { p: { lean: 0.16, twist: 0.2, arms: [{ to: [-0.06, 1.12, 0.3], pole: [-1, -0.5, 0] }, { to: [0.12, 0.86, 0.34], pole: [1, -0.4, 0] }], feet: [{ p: [-0.12, 0, 0.1] }, { p: [0.12, 0, -0.08] }] } },
  type: { p: { hip: -0.335, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], lean: 0.14, arms: [{ to: [-0.12, 0.82, 0.4], pole: [-1, -0.3, -0.3] }, { to: [0.12, 0.82, 0.4], pole: [1, -0.3, -0.3] }] } },
  carry: { p: { lean: -0.08, arms: [{ to: [-0.2, 0.98, 0.34], pole: [-1, -0.5, -0.3] }, { to: [0.2, 0.98, 0.34], pole: [1, -0.5, -0.3] }] } },
};
const palBody = (who: string, pose: string) => build(`fs-pb${who}|${pose}`, () => {
  const L = WHO[who], { p, extra = [] } = PP[pose], J = joints(p), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(J.M)), top = L.top ?? INKY.teal, legs = L.legs ?? "#4A5578", skin = L.skin ?? "#F7CBA6";
  const body = once("fs-torso", () => new THREE.LatheGeometry(new THREE.SplineCurve(TORSO.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(30).map((q) => new THREE.Vector2(Math.max(0, q.x), q.y)), 30));
  return [
    ...J.legs.flatMap((l): Part[] => [...limb(l.h, l.mid, 0.086, 0.068, legs), ...limb(l.mid, l.end, 0.068, 0.056, legs), { g: BX(0.105, 0.075, 0.215, 0.036), c: "#FFFFFF", at: [l.end.x, l.end.y - 0.03, l.end.z + 0.045], rot: [l.pitch, 0, 0] }]),
    { g: body, c: top, at: [0, J.hipY, 0], rot: [e.x, e.y, e.z] }, ...limb(J.T(0, 0.5, 0), J.T(0, 0.6, 0.01), 0.058, 0.058, skin),
    ...J.arms.flatMap((a): Part[] => [{ g: RND(0.074, 16), c: top, at: a.sh.toArray() as V3 }, ...limb(a.sh, a.mid, 0.066, 0.054, top), ...limb(a.mid, a.end, 0.054, 0.044, top), { g: RND(0.056, 16), c: skin, at: a.end.clone().add(a.end.clone().sub(a.mid).normalize().multiplyScalar(0.04)).toArray() as V3 }]), ...extra,
  ];
});
type Mood = "happy" | "laugh" | "strain" | "wow" | "hmm" | "proud" | "flat";
const CURL: V3[] = [[0, 0.2, 0.09], [0.11, 0.19, 0.08], [-0.11, 0.19, 0.08], [0.18, 0.13, 0.03], [-0.18, 0.13, 0.03], [0.2, 0.05, -0.05], [-0.2, 0.05, -0.05], [0.15, 0.12, -0.13], [-0.15, 0.12, -0.13], [0, 0.23, -0.02], [0.12, 0.21, -0.03], [-0.12, 0.21, -0.03], [0, 0.14, -0.18], [0.12, 0.0, -0.17], [-0.12, 0.0, -0.17]];
const palHead = (who: string, mood: Mood) => build(`fs-ph${who}|${mood}`, () => {
  const L = WHO[who], skin = mood === "strain" ? `#${new THREE.Color(L.skin ?? "#F7CBA6").lerp(new THREE.Color("#E8503C"), 0.34).getHexString()}` : L.skin ?? "#F7CBA6", hair = L.hair ?? "#4A3428", ink = "#2B2530", st = L.style ?? "curly";
  const o: Part[] = [{ g: RND(0.2, 34), c: skin, s: [1, 1.05, 0.98] }, ...[-1, 1].map((s): Part => ({ g: RND(1, 14), c: skin, at: [s * 0.198, -0.01, 0], s: [0.03, 0.045, 0.036] })), { g: RND(1, 14), c: skin, at: [0, -0.028, 0.208], s: [0.025, 0.022, 0.026] }];
  if (st !== "bald") o.push({ g: once("fs-hair", () => new THREE.SphereGeometry(1, 34, 18, 0, Math.PI * 2, 0, 1.45)), c: hair, at: [0, 0.006, -0.008], rot: [-0.42, 0, 0], s: [0.214, 0.224, 0.212] });
  if (st === "curly") CURL.forEach((p) => o.push({ g: RND(0.082, 14), c: hair, at: p }));
  if (st === "bun" || st === "bob") { for (const s of [-1, 1]) o.push(...limb([s * 0.185, 0.09, 0.02], st === "bob" ? [s * 0.19, -0.17, -0.03] : [s * 0.19, -0.03, -0.03], 0.055, 0.05, hair)); o.push(st === "bob" ? { g: RND(1, 20), c: hair, at: [0, -0.05, -0.1], s: [0.21, 0.19, 0.13] } : { g: RND(0.1, 18), c: hair, at: [0, 0.25, -0.07] }, ...limb([-0.12, 0.145, 0.105], [0.05, 0.19, 0.09], 0.05, 0.05, hair)); }
  if (L.beard) o.push({ g: RND(1, 20), c: L.beard, at: [0, -0.115, 0.07], s: [0.165, 0.11, 0.125] }, ...limb([-0.06, -0.058, 0.188], [0.06, -0.058, 0.188], 0.018, 0.018, L.beard));
  const shut = mood === "laugh" || mood === "proud" || mood === "strain", gz: [number, number] = mood === "hmm" ? [0.5, 0.75] : [0, 0], arc = (r: number, w: number, a: number, up: boolean) => new THREE.TorusGeometry(r, w, 7, 16, a).rotateZ((up ? 1 : -1) * Math.PI / 2 - a / 2);
  for (const s of [-1, 1]) {
    const c: V3 = [s * 0.08, 0.03, 0.142];
    if (shut) { if (mood === "strain") o.push(...limb([s * 0.105, 0.055, 0.183], [s * 0.05, 0.032, 0.2], 0.009, 0.009, ink), ...limb([s * 0.105, 0.012, 0.186], [s * 0.05, 0.03, 0.2], 0.009, 0.009, ink)); else o.push({ g: arc(0.036, 0.0085, 2.1, mood === "laugh"), c: ink, at: [s * 0.078, mood === "laugh" ? 0.02 : 0.05, 0.186], rot: [-0.1, s * 0.38, 0] }); }
    else { const w = mood === "wow" ? 1.12 : 1, d = new THREE.Vector3(gz[0], gz[1], 1.25).normalize(), at = (k: number): V3 => [c[0] + d.x * k, c[1] + d.y * k, c[2] + d.z * k]; o.push({ g: RND(0.062, 22), c: "#FFFFFF", at: c, s: [w, w, w] }, { g: RND(1, 20), c: "#3F7FC4", at: at(0.042), s: [0.041, 0.041, 0.026] }, { g: RND(1, 16), c: "#17141C", at: at(0.052), s: [0.025, 0.025, 0.021] }, { g: RND(0.0095, 10), c: "#FFFFFF", at: [at(0.066)[0] + 0.013, at(0.066)[1] + 0.017, at(0.066)[2] + 0.004] }); }
    const bt = mood === "strain" ? -0.35 : mood === "wow" ? 0.12 : mood === "hmm" ? (s > 0 ? -0.05 : 0.3) : 0.1, by = mood === "wow" || (mood === "hmm" && s > 0) ? 0.15 : mood === "strain" ? 0.095 : 0.122;
    o.push({ g: BX(0.08, 0.018, 0.018, 0.008), c: hair === "#F0EDE8" || hair === "#E4E0DA" ? "#B9B2AA" : hair, at: [s * 0.084, by, 0.186 - (by - 0.12) * 0.5], rot: [-0.25, s * 0.4, -s * bt] });
    if (mood !== "strain") o.push({ g: RND(1, 12), c: `#${new THREE.Color(skin).lerp(new THREE.Color("#F0708A"), 0.4).getHexString()}`, at: [s * 0.12, -0.05, 0.145], s: [0.034, 0.022, 0.02] });
    if (L.glasses) o.push({ g: new THREE.TorusGeometry(0.066, 0.007, 8, 26), c: ink, at: [s * 0.082, 0.03, 0.204], rot: [0, s * 0.2, 0] });
  }
  if (mood === "laugh") o.push({ g: RND(1, 20), c: "#7A2230", at: [0, -0.09, 0.166], s: [0.062, 0.045, 0.026], rot: [0.4, 0, 0] }, { g: BX(0.085, 0.02, 0.016, 0.006), c: "#FFFFFF", at: [0, -0.066, 0.186], rot: [0.35, 0, 0] });
  else if (mood === "strain") o.push({ g: BX(0.125, 0.056, 0.02, 0.016), c: "#5A1C26", at: [0, -0.092, 0.176], rot: [0.42, 0, 0] }, { g: BX(0.108, 0.038, 0.02, 0.01), c: "#FFFFFF", at: [0, -0.092, 0.18], rot: [0.42, 0, 0] }, { g: BX(0.108, 0.005, 0.022), c: "#9A8F96", at: [0, -0.092, 0.181], rot: [0.42, 0, 0] });
  else if (mood === "wow") o.push({ g: RND(1, 18), c: "#7A2230", at: [0, -0.096, 0.172], s: [0.034, 0.042, 0.018], rot: [0.42, 0, 0] });
  else if (mood === "hmm" || mood === "flat") o.push(...limb([-0.04, -0.088, 0.183], [0.035, mood === "hmm" ? -0.074 : -0.088, 0.186], 0.0085, 0.0085, ink));
  else o.push({ g: arc(0.056, 0.0088, 1.9, false), c: ink, at: [0, -0.05, 0.186], rot: [0.36, 0, 0] });
  return o;
});
type PalP = { who: string; pose?: string; mood?: Mood; at?: V3; yaw?: number; s?: number; hy?: number; hp?: number; hr?: number; roll?: number; mat?: THREE.Material; children?: React.ReactNode };
const Pal: React.FC<PalP> = ({ who, pose = "stand", mood = "happy", at = [0, 0, 0], yaw = 0, s = 1, hy = 0, hp = 0, hr = 0, roll = 0, mat = painted(0.62), children }) => {
  const J = once(`fs-pj${pose}`, () => joints(PP[pose].p)), h = PP[pose].p.head ?? {};
  return s <= 0.02 ? null : <group position={at} rotation={[0, yaw, roll]} scale={s}><Built g={palBody(who, pose)} mat={mat} /><group position={[J.head.x, J.head.y, J.head.z]} rotation={[(h.pitch ?? 0) + hp, (h.yaw ?? 0) + hy, hr, "YXZ"]}><Built g={palHead(who, mood)} mat={mat} /></group>{children}</group>;
};

// ================================================================ rooms, melted into one mesh each
type Tone = { wall: string; low: string; rail: string; floor: string; line: string };
const shell = (c: Tone, H = 4.4): Part[] => {
  const o: Part[] = [{ g: BX(12, H, 0.1), c: c.wall, at: [0, H / 2, -1.75] }, { g: BX(12, 0.95, 0.05), c: c.low, at: [0, 0.475, -1.69] }, { g: BX(12, 0.06, 0.09, 0.02), c: c.rail, at: [0, 0.97, -1.67] }, { g: BX(12, 0.1, 0.07, 0.01), c: c.rail, at: [0, 0.05, -1.665] }, { g: BX(12, 0.1, 15.8), c: c.floor, at: [0, -0.05, 6.1] }];
  for (let i = 0; i < 12; i++) o.push({ g: BX(12, 0.004, 0.012), c: c.line, at: [0, 0.001, -1.5 + 0.42 * i] });
  return o;
};
const windowP = (x: number, y: number, w: number, h: number, sky = "#BFE5F7", land = "#8CC074", z = -1.68): Part[] => { const night = sky === "#27346F"; return [
  { g: BX(w + 0.16, h + 0.16, 0.06, 0.012), c: "#F8F1E3", at: [x, y, z] }, { g: BX(w, h, 0.064), c: sky, at: [x, y, z] }, { g: RND(1, 20), c: land, at: [x - w * 0.22, y - h * 0.36, z + 0.03], s: [w * 0.27, h * 0.13, 0.012] }, { g: RND(1, 20), c: night ? "#243F5C" : "#6FAA5C", at: [x + w * 0.2, y - h * 0.38, z + 0.034], s: [w * 0.28, h * 0.11, 0.012] },
  ...(night ? [] : [{ g: RND(1, 16), c: "#FFFFFF", at: [x + w * 0.14, y + h * 0.26, z + 0.032] as V3, s: [w * 0.16, h * 0.05, 0.01] as V3 }, { g: RND(1, 16), c: "#FFFFFF", at: [x + w * 0.22, y + h * 0.3, z + 0.032] as V3, s: [w * 0.09, h * 0.05, 0.01] as V3 }]),
  { g: BX(0.045, h, 0.03), c: "#F8F1E3", at: [x, y, z + 0.045] }, { g: BX(w, 0.045, 0.03), c: "#F8F1E3", at: [x, y + h * 0.12, z + 0.045] }, { g: BX(w + 0.3, 0.06, 0.2, 0.015), c: "#F8F1E3", at: [x, y - h / 2 - 0.09, z + 0.08] },
]; };
const BOOKC = ["#C9654B", "#5F93AE", "#8DAA74", "#E0B565", "#7E6BA6", "#EDE3D0", "#3E7C8A"];
const shelfP = (x: number, y: number, w: number, seed: string, z = -1.55): Part[] => {
  const o: Part[] = [{ g: BX(w, 0.045, 0.26, 0.01), c: "#A9764C", at: [x, y, z] }, ...[-1, 1].map((s): Part => ({ g: BX(0.03, 0.12, 0.2), c: "#8F5F3B", at: [x + s * (w / 2 - 0.12), y - 0.08, z] }))];
  let q = x - w / 2 + 0.05; for (let i = 0; q < x + w * 0.16; i++) { const b = 0.045 + 0.035 * random(`${seed}w${i}`), h = 0.22 + 0.12 * random(`${seed}h${i}`); o.push({ g: BX(Math.round(b * 100) / 100, Math.round(h * 50) / 50, 0.17, 0.006), c: BOOKC[Math.floor(random(`${seed}c${i}`) * 7)], at: [q + b / 2, y + 0.022 + h / 2, z], rot: [0, 0, random(`${seed}t${i}`) > 0.88 ? 0.12 : 0] }); q += b + 0.006; }
  return o;
};
const plantP = (x: number, z: number, s = 1, y = 0): Part[] => { const o: Part[] = [{ g: CY(0.13, 0.24, 22, 0.17), c: "#C46A4A", at: [x, y + 0.12 * s, z], s: [s, s, s] }]; for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.13 + 0.05 * (i % 3), hh = 0.42 + 0.075 * i * 0.6; o.push({ g: RND(0.1, 14), c: i % 3 ? "#5E9A58" : "#7DB86A", at: [x + Math.cos(a) * r * s, y + hh * s, z + Math.sin(a) * r * 0.8 * s], s: [0.7 * s, 1.5 * s, 0.5 * s], rot: [0.3 * Math.sin(a), a, 0.6 * Math.cos(a)] }); } return o; };
const frameP = (x: number, y: number, w: number, h: number, c: string, c2 = "#FFF3DC"): Part[] => [{ g: BX(w + 0.08, h + 0.08, 0.03, 0.01), c: "#FFFFFF", at: [x, y, -1.68] }, { g: BX(w, h, 0.035), c, at: [x, y, -1.68] }, { g: RND(1, 18), c: c2, at: [x + w * 0.12, y + h * 0.05, -1.66], s: [w * 0.22, w * 0.22, 0.01] }];
const tableP = (x: number, z: number, w: number, d: number, h: number, c = "#C98F5E", leg = "#A9764C"): Part[] => [{ g: BX(w, 0.06, d, 0.02), c, at: [x, h - 0.03, z] }, { g: BX(w - 0.14, 0.09, d - 0.12), c: leg, at: [x, h - 0.1, z] }, ...[-1, 1].flatMap((s) => [-1, 1].map((q): Part => ({ g: BX(0.07, h - 0.06, 0.07, 0.012), c: leg, at: [x + s * (w / 2 - 0.1), (h - 0.06) / 2, z + q * (d / 2 - 0.09)] })))];
// light from the window's side and darker corners, under the labels (after Qwerty3D)
const Grade: React.FC<{ night?: number; from?: number }> = ({ night = 0, from = 18 }) => <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1920, background: `radial-gradient(75% 52% at ${from}% 20%, rgba(255,240,196,${(0.3 * (1 - night)).toFixed(3)}) 0%, rgba(255,240,196,0) 70%), radial-gradient(80% 60% at 50% 52%, rgba(44,26,66,0) 55%, rgba(44,26,66,${lerp(0.22, 0.4, night).toFixed(3)}) 100%)` }} />;
const Stage: React.FC<StudioProps & { night?: number; from?: number }> = ({ night = 0, from, children, ...p }) => <><Studio at={[0, 1, 0]} area={2.4} floor={false} light={lerp(2.45, 0.9, night)} ambient={lerp(0.84, 0.36, night)} shade={0.78} keyDir={[-2.6, 5.4, 5.2]} {...p}>{children}</Studio><Grade night={night} from={from} /></>;

// the team's room: a paper rocket was the project
const TEAM: Tone = { wall: "#A5CBD6", low: "#82B0BF", rail: "#C6DFE5", floor: "#D8B58A", line: "#C4A075" };
const rocketP = (x: number, y: number, z: number, s: number): Part[] => {
  const L = new THREE.LatheGeometry([[0, 0], [0.13, 0], [0.17, 0.14], [0.185, 0.36], [0.16, 0.62], [0.1, 0.8]].map(([a, b]) => new THREE.Vector2(a, b)), 30), N = new THREE.LatheGeometry([[0.1, 0.8], [0.055, 0.92], [0, 1.02]].map(([a, b]) => new THREE.Vector2(a, b)), 30), f = new THREE.ExtrudeGeometry(new THREE.Shape([[0.13, 0.32], [0.3, 0.06], [0.3, -0.12], [0.15, 0]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.03, bevelEnabled: false }).translate(0, 0, -0.015);
  return [{ g: L, c: "#FFF6E6", at: [x, y, z], s: [s, s, s] }, { g: N, c: "#E0573F", at: [x, y, z], s: [s, s, s] }, ...[0, 1, 2, 3].map((i): Part => ({ g: f, c: "#E0573F", at: [x, y, z], s: [s, s, s], rot: [0, (i * Math.PI) / 2 + 0.4, 0] })), { g: RND(1, 20), c: "#3F7FC4", at: [x, y + 0.5 * s, z + 0.165 * s], s: [0.07 * s, 0.07 * s, 0.03 * s] }, { g: new THREE.TorusGeometry(0.075, 0.016, 8, 26), c: "#E9B23A", at: [x, y + 0.5 * s, z + 0.17 * s], s: [s, s, s] }];
};
const teamGeo = (table: boolean) => build(`fs-team${table}`, () => {
  const o = [...shell(TEAM), ...windowP(-1.75, 2.0, 1.15, 1.3), ...shelfP(-0.42, 1.36, 1.3, "ts"), ...shelfP(0.5, 1.36, 0.9, "tq"), ...plantP(0.92, -1.55, 0.42, 1.38), ...plantP(2.75, -1.2, 1.25)];
  // the plan of the rocket on the wall, notes round it (off the middle: the title stands there)
  const bx = 1.92, by = 2.05;
  o.push({ g: BX(1.5, 1.05, 0.03, 0.01), c: "#B98A5E", at: [bx, by, -1.69] }, { g: BX(1.42, 0.97, 0.035), c: "#E3C79C", at: [bx, by, -1.69] }, { g: BX(0.6, 0.78, 0.04), c: "#2F5F8F", at: [bx + 0.3, by, -1.685] });
  [["#F2C230", -0.52, 0.28], ["#8CC074", -0.28, 0.26], ["#EE8A3C", -0.52, 0.02], ["#FFFFFF", -0.27, 0.0], ["#8FC6E0", -0.4, -0.24]].forEach(([c, x, y], i) => o.push({ g: BX(0.17, 0.17, 0.045, 0.004), c: c as string, at: [bx + (x as number), by + (y as number), -1.68], rot: [0, 0, 0.12 * Math.sin(i * 2.3)] }));
  o.push(...rocketP(bx + 0.3, by - 0.27, -1.655, 0.52).slice(0, 2).map((p) => ({ ...p, c: "#DCEBF7", s: [0.52, 0.52, 0.02] as V3 })));
  if (table) {
    o.push(...tableP(0, 0.15, 2.5, 1.2, 0.74), { g: BX(0.3, 0.008, 0.3, 0.003), c: "#F2C230", at: [0.86, 0.744, 0.52], rot: [0, 0.4, 0] }, { g: BX(0.022, 0.012, 0.24, 0.005), c: "#C9D3DC", at: [0.84, 0.754, 0.52], rot: [0, 0.4, 0] }, { g: BX(0.05, 0.01, 0.08, 0.004), c: "#C9D3DC", at: [0.79, 0.754, 0.4], rot: [0, 0.4, 0] });
    for (let i = 0; i < 5; i++) o.push({ g: CY(0.1, 0.012, 34, 0.155), c: i % 2 ? "#CFE3EE" : "#FFFFFF", at: [-0.9, 0.748 + 0.016 * i, 0.42] });
    o.push({ g: CY(0.05, 0.12, 24, 0.06), c: "#E0573F", at: [-0.68, 0.8, 0.62] }, { g: CY(0.05, 0.006, 24), c: "#5B3A26", at: [-0.68, 0.856, 0.62] }, { g: new THREE.TorusGeometry(0.034, 0.01, 8, 20), c: "#E0573F", at: [-0.61, 0.8, 0.62] });
  }
  return o;
});
const TeamRoom: React.FC<StudioProps & { table?: boolean; rocket?: boolean }> = ({ table = true, rocket = true, children, ...p }) => <Stage bg={TEAM.wall} {...p}><Built g={teamGeo(table)} />{rocket ? <><Built g={build("fs-side", () => [...tableP(-1.95, -1.0, 0.8, 0.7, 0.7, "#EFE4D0", "#CDBFA6"), ...rocketP(-1.95, 0.8, -1.0, 1.0)])} /></> : null}{children}</Stage>;

// ================================================================ hook
const SH4 = [30, 28, 27, 27], COL4 = [A.top!, INKY.teal, C.top!, D.top!];
const X4 = [-0.73, -0.25, 0.25, 0.73], Z4 = [-0.58, -0.68, -0.7, -0.58], L4 = [A, HERO, C, D];
const hold = (y = 1.02, z = 0.38, dx = 0.15, o: ToyPose = {}): ToyPose => ({ arms: [{ to: [-dx, y, z], pole: [-1, -0.5, -0.4] }, { to: [dx, y, z], pole: [1, -0.5, -0.4] }], ...o });
const HOLD: HandSpec[] = [{ i: 0, dir: [0.35, 0.05, 1], up: [-0.25, -1, 0.05] }, { i: 1, dir: [-0.35, 0.05, 1], up: [0.25, -1, 0.05] }];
const CHEST: HandSpec = { i: 1, dir: [-0.9, 0.35, -0.12], up: [0.15, 0.2, 1], pose: "flat" };
const chest = (o: ToyPose = {}): ToyPose => ({ arms: [{ swing: 0.05, bend: 0.35 }, { to: [0.2, 1.12, 0.21], pole: [1, -0.7, -0.1] }], ...o });
// the thumbnail and the loop: the last slice finds no room
const Meet: React.FC<ShotP> = ({ t }) => {
  const push = Math.sin(t * 5.2), cam = shotAt(t, [{ at: 0, c: [0, 1.22, 0], h: 1.62, yaw: -0.05, pitch: 0.24 }, { at: 0, dur: 2.2, c: [0, 1.21, 0], h: 1.5, yaw: 0.05, pitch: 0.26 }]);
  return (
    <TeamRoom view={cam} rocket={false}>
      <Cake at={[0, 0.74, 0.22]} s={1.1} shares={SH4} cols={COL4} start={76} tip={0.1 + 0.05 * push} />
      <Man at={[X4[0], 0, Z4[0]]} look={A} yaw={0.4} pose={{ lean: 0.12, arms: [{ swing: 0.05, bend: 0.4 }, { to: [0.16, 1.32, 0.24], pole: [1, -0.8, 0] }], head: { pitch: 0.12, yaw: 0.15 }, face: { smile: -0.3, brow: 0.7, worry: 0.5 } }} eyes={{ yaw: 0.35, pitch: -0.3 }} hands={[{ i: 1, dir: [-0.35, 0.9, 0], up: [0.6, 0.2, 0.8] }]} />
      <Man at={[X4[1], 0, Z4[1]]} yaw={0.2} pose={{ lean: 0.12 + 0.02 * push, hip: 0.03, arms: [{ to: [-0.14, 1.35 - 0.02 * push, 0.44], pole: [-1, 0.1, -0.4] }, { to: [0.13, 1.4 - 0.02 * push, 0.42], pole: [1, 0.1, -0.4] }], head: { pitch: 0.06, roll: 0.06 }, face: { smile: -0.1, brow: 0.2, worry: 0.7, sweat: t * 0.7 } }} eyes={{ yaw: 0.1, pitch: -0.35 }} hands={[{ i: 0, dir: [0.15, -0.35, 1], up: [0, 1, 0.35], pose: "flat" }, { i: 1, dir: [-0.15, -0.35, 1], up: [0, 1, 0.35], pose: "flat" }]} />
      <Man at={[X4[2], 0, Z4[2]]} look={C} yaw={-0.15} pose={{ lean: 0.1, arms: [{ to: [-0.13, 1.33, 0.22], pole: [-1, -0.7, 0] }, { to: [0.13, 1.33, 0.22], pole: [1, -0.7, 0] }], head: { pitch: 0.1, roll: 0.05 * push }, face: { open: 0.55, brow: 1 } }} eyes={{ yaw: -0.25, pitch: -0.28, open: 1.05 }} hands={[{ i: 0, dir: [-0.25, 0.95, 0.05], up: [-0.6, 0, 0.8], pose: "flat" }, { i: 1, dir: [0.25, 0.95, 0.05], up: [0.6, 0, 0.8], pose: "flat" }]} />
      <Man at={[X4[3], 0, Z4[3]]} look={D} yaw={-0.45} pose={{ lean: 0.06, arms: [{ to: [-0.34, 1.12, 0.26], pole: [-1, -0.7, -0.3] }, { to: [0.34, 1.12, 0.26], pole: [1, -0.7, -0.3] }], head: { pitch: 0.06, roll: -0.08 }, face: { smile: 0.5, brow: 0.8 } }} eyes={{ yaw: -0.3, pitch: -0.25 }} hands={[{ i: 0, dir: [-0.7, 0.25, 0.7], up: [0.1, -1, 0.1] }, { i: 1, dir: [0.7, 0.25, 0.7], up: [-0.1, -1, 0.1] }]} />
    </TeamRoom>
  );
};
// a microphone goes along the row; each shows, with both hands, how much was theirs
const Ask: React.FC<ShotP> = ({ t, T }) => {
  const X = [-1.5, -0.5, 0.5, 1.5], at = [T.ask - 0.15, T.each - 0.08, T.q - 0.2, T.you - 0.1];
  const cam = shotAt(t, [{ at: 0, c: [-1.5, 1.36, 0], h: 1.3, yaw: 0.16, pitch: 0.05 }, { at: at[1] - 0.1, dur: 0.24, c: [-0.5, 1.36, 0], h: 1.18, yaw: 0.05 }, { at: at[2] - 0.1, dur: 0.24, c: [0.5, 1.36, 0], h: 1.2, yaw: -0.05 }, { at: at[3] - 0.1, dur: 0.24, c: [1.5, 1.38, 0], h: 1.18, yaw: -0.16 }, { at: T.did - 0.02, dur: 0.55, c: [0, 1.22, 0], h: 2.75, yaw: 0, pitch: 0.1 }]);
  const mx = X.reduce((v, x, i) => (i ? lerp(v, x, smooth((t - at[i] + 0.1) / 0.24)) : x), 0), out = smooth((t - T.did) / 0.4), wag = Math.sin(t * 8);
  return (
    <TeamRoom view={cam} table={false} area={3.0}>
      {X.map((x, i) => { const k = pop(t, at[i]), y = 0.98 + 0.1 * k + 0.02 * Math.sin(t * 6 + i), w = lerp(0.1, 0.2, k); return (
        <Man key={i} at={[x, 0, -0.2]} yaw={0.12 * (1.5 - i)} look={L4[i]} pose={hold(y, 0.36, w, { hip: 0.03 * bump(t, at[i], 0.35), head: { roll: [0.06, -0.05, 0.07, -0.06][i] * k, pitch: -0.05 * k }, face: { smile: k > 0.5 ? 1 : 0.2, brow: k > 0.5 ? 0.9 : 0.3, open: k > 0.5 && t < at[i] + 0.75 && Math.sin((t - at[i]) * 16) > 0 ? 0.3 : 0, blush: 0.6 } })} eyes={{ open: (i === 2 && k > 0.5 ? 0.0 : 1) * blink(t, i), pitch: k > 0.5 ? 0.05 : 0.15 }} hands={HOLD}>
          <Piece deg={[108, 101, 97, 97][i]} c={COL4[i]} at={[0, y + 0.075, 0.5]} rot={[0.32, Math.PI / 2 + 0.35, 0]} s={0.62 * k} />
        </Man>
      ); })}
      <group position={[mx + 0.33 + 0.5 * out, 1.18 - 0.5 * out + 0.01 * wag, 0.62]} rotation={[0.1, -0.3, 0.55]}>
        <Seg a={[0, -0.24, 0]} b={[0, -0.04, 0]} r={0.022} r2={0.03} mat={clay("#3B3642", { rough: 0.4 })} /><Ball at={[0, 0.03, 0]} r={[0.062, 0.07, 0.062]} mat={clay("#E0573F", { rough: 0.95 })} /><RBox at={[0, -0.07, 0]} size={[0.1, 0.055, 0.1]} r={0.012} mat={clay("#FFFFFF")} />
        <Hand at={[0.045, -0.26, -0.02]} q={aimHand([-0.6, 0.2, 0.7], [0.75, 0.2, 0.6])} th={-1} pose="fist" /><Seg a={[0.06, -0.3, -0.02]} b={[0.4, -0.75, 0.1]} r={0.05} r2={0.06} mat={clay("#4A5578", { rough: 0.8 })} />
      </group>
    </TeamRoom>
  );
};
// the slices come together, from above; the last one makes it too many
const Sum: React.FC<ShotP> = ({ t, T }) => {
  const at = [T.ans - 0.1, T.ans + 0.25, T.sum + 0.0, T.often + 0.02], k = at.map((a) => clamp01((t - a) / 0.42)), ov = clamp01((t - T.over + 0.12) / 0.5), wow = t > T.over + 0.05;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0.1], h: 1.8, yaw: 0.3, pitch: 0.92 }, { at: T.ans - 0.2, dur: 1.5, c: [0, 1.0, 0.1], h: 1.6, yaw: 0.02, pitch: 0.8 }, { at: T.over - 0.25, dur: 0.7, c: [0, 1.18, 0.05], h: 1.5, yaw: -0.08, pitch: 0.34 }]);
  return (
    <>
      <TeamRoom view={cam} rocket={false}>
        <Cake at={[0, 0.74, 0.18]} s={1.08} shares={SH4} cols={COL4} k={k} over={ov} start={-112} tip={0.05 + 0.04 * Math.sin(t * 7) * clamp01(ov)} />
        {X4.map((x, i) => { const put = bump(t, at[i] - 0.25, 0.6), j = bump(t, T.over + 0.05, 0.3); return (
          <Man key={i} at={[x, 0, Z4[i]]} yaw={-0.42 * x} look={L4[i]} pose={hold(lerp(1.0, 1.2, put), lerp(0.24, 0.44, put), wow ? 0.26 : 0.16, { hip: 0.03 * j, lean: 0.05 + 0.12 * put, head: { pitch: 0.12 }, face: wow ? { open: i % 2 ? 0.7 : 0.35, brow: 1 } : { smile: 0.8, brow: 0.4 } })} eyes={{ yaw: -0.3 * x, pitch: -0.3, open: 1 }} hands={wow ? [{ i: 0, dir: [-0.5, 0.7, 0.5], up: [0, -0.4, -1] }, { i: 1, dir: [0.5, 0.7, 0.5], up: [0, -0.4, -1] }] : HOLD} />
        ); })}
      </TeamRoom>
      <Tag x={540} y={236} on={pop(t, T.over + 0.02)} size={64} bg="#FBC3D5">100%-ից շատ</Tag>
    </>
  );
};

// ================================================================ the museum: a hall with a locomotive and an airliner under the roof (both stand in the real one)
const HALL = "#C9D2E6";
const hallGeo = () => build("fs-hall", () => {
  const o: Part[] = [{ g: BX(18, 8, 0.2), c: HALL, at: [0, 4, -5.6] }, { g: BX(18, 0.1, 20), c: "#8E9CB8", at: [0, -0.06, 4] }, { g: BX(18, 0.5, 0.3), c: "#AEBAD6", at: [0, 0.25, -5.45] }, { g: BX(18, 0.22, 1.1, 0.03), c: "#F3EEE4", at: [0, 3.7, -5.0] }, { g: BX(18, 0.05, 0.05), c: "#C9A24A", at: [0, 4.35, -4.5] }];
  for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++) o.push({ g: BX(0.97, 0.02, 0.97, 0.006), c: (i + j) % 2 ? "#EFE8DB" : "#B5C2DA", at: [-8.5 + i, 0, -4.5 + j] });
  for (let i = 0; i < 40; i++) o.push({ g: CY(0.016, 0.52, 8), c: "#C9A24A", at: [-8.6 + i * 0.44, 4.08, -4.5] });
  for (const x of [-7, -4.6, -2.2, 2.2, 4.6, 7]) o.push({ g: BX(0.72, 0.24, 0.72, 0.03), c: "#F3EEE4", at: [x, 0.12, -4.1] }, { g: CY(0.27, 3.1, 24, 0.23), c: "#F8F4EB", at: [x, 1.75, -4.1] }, { g: BX(0.7, 0.24, 0.7, 0.03), c: "#F3EEE4", at: [x, 3.46, -4.1] });
  // tall windows, and two banners: a gear, an atom
  for (const x of [-5.8, -3.4, 0, 3.4, 5.8]) o.push({ g: BX(1.3, 1.9, 0.06), c: "#F3EEE4", at: [x, 5.6, -5.48] }, { g: BX(1.14, 1.74, 0.07), c: "#D6EEF9", at: [x, 5.6, -5.47] }, { g: BX(0.05, 1.74, 0.09), c: "#F3EEE4", at: [x, 5.6, -5.46] }, { g: BX(1.14, 0.05, 0.09), c: "#F3EEE4", at: [x, 5.6, -5.46] });
  for (const [x, c] of [[-3.4, "#2F6F8F"], [3.4, "#D9803F"]] as const) o.push({ g: BX(1.1, 1.8, 0.04, 0.01), c, at: [x, 2.35, -5.42] }, { g: BX(1.2, 0.06, 0.06, 0.02), c: "#C9A24A", at: [x, 3.26, -5.4] });
  o.push({ g: new THREE.TorusGeometry(0.24, 0.075, 10, 30), c: "#FFFFFF", at: [-3.4, 2.4, -5.39] }, ...Array.from({ length: 9 }, (_, i): Part => ({ g: BX(0.11, 0.12, 0.08, 0.02), c: "#FFFFFF", at: [-3.4 + 0.34 * Math.cos((i / 9) * 6.283), 2.4 + 0.34 * Math.sin((i / 9) * 6.283), -5.39], rot: [0, 0, (i / 9) * 6.283] })));
  o.push(...[0, 1, 2].map((i): Part => ({ g: once("fs-orb", () => new THREE.TorusGeometry(0.36, 0.022, 8, 40)), c: "#FFFFFF", at: [3.4, 2.4, -5.39], s: [1, 0.36, 1], rot: [0, 0, (i * Math.PI) / 3] })), { g: RND(0.075, 14), c: "#FFFFFF", at: [3.4, 2.4, -5.38] });
  return o;
});
const Hall: React.FC<StudioProps & { night?: number; loco?: boolean; plane?: boolean }> = ({ loco = false, plane = false, children, ...p }) => (
  <Stage bg={HALL} at={[0, 1, 0]} area={3.6} keyDir={[-3.4, 6.2, 5.6]} {...p}>
    <Built g={hallGeo()} />
    {loco ? <group position={[-7.4, 1.1, -2.5]} scale={0.85}><Loco s={0.3} /></group> : null}{loco ? <RBox at={[-0.7, 0.08, -3.4]} size={[6.2, 0.26, 2.3]} r={0.04} mat={clay("#6C7A9C")} /> : null}
    {plane ? <group position={[0.9, 4.7, -2.2]}><Airplane yaw={-0.5} roll={0.12} pitch={0.05} scale={1.25} color="#D9803F" />{[-1, 1].map((s) => <Seg key={s} a={[s * 0.9, 0.3, 0.4 * s]} b={[s * 0.9, 3.4, 0.4 * s]} r={0.012} mat={clay("#6C7A9C")} />)}</group> : null}
    {children}
  </Stage>
);
const Visit: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.5, 4.4, -2.2], h: 4.6, yaw: 0.1, pitch: -0.12 }, { at: T.stu.start, dur: 2.1, c: [0, 1.55, 0], h: 3.7, yaw: -0.1, pitch: 0.08 }]), u = t - T.stu.start, st = (p: number) => 0.04 * Math.abs(Math.sin(p * 7));
  return (
    <>
      <Hall view={cam} loco plane area={5}>
        {["v5", "v2", "v6", "v8", "v7", "v3", "v2", "v5", "v9", "v4"].map((w, i) => <Pal key={i} who={w} s={w === "v9" ? 0.7 : 0.97} pose={["hips", "look", "chin", "stand", "up"][(i * 3) % 5]} mood={(["wow", "happy", "laugh"] as const)[i % 3]} at={[-3.0 + 0.66 * i + 0.2 * random(`fx${i}`), 0, -1.3 - 0.6 * random(`fz${i}`)]} yaw={i % 3 === 0 ? 2.8 : i % 2 ? 0.5 : -0.5} />)}
        <Pal who="v1" pose="look" mood="wow" at={[-1.15, 0, 0]} yaw={0.35} hy={0.2} hp={-0.1} /><Pal who="v9" pose="up" mood="laugh" at={[-0.62, st(u), 0.25]} yaw={0.2} s={0.66} hp={-0.2} />
        <Pal who="v7" pose="walk" at={[lerp(2.4, 1.2, clamp01(u / 2.6)), st(u), 0.1]} yaw={-1.1} /><Pal who="v3" pose="walk" mood="laugh" at={[lerp(2.95, 1.75, clamp01(u / 2.6)), st(u + 0.2), -0.25]} yaw={-1.2} hy={0.4} />
        <Pal who="v4" pose="chin" mood="hmm" at={[0.25, 0, -0.55]} yaw={2.7} />
      </Hall>
      <Tag x={540} y={236} on={pop(t, T.vis - 0.1)} size={58}>339 մարդ</Tag>
    </>
  );
};
const Mat3: React.FC<{ at: V3; r: number; c: string; n: string; k: number; sx: number }> = ({ at, r, c, n, k, sx }) => <group position={at}>
  <mesh position={[0, 0.02, 0]} scale={[sx * Math.max(0.01, k), 1, Math.max(0.01, k)]} material={clay(c, { rough: 0.9 })} receiveShadow><cylinderGeometry args={[r, r, 0.03, 60]} /></mesh><mesh position={[0, 0.024, 0]} scale={[sx * 0.9 * Math.max(0.01, k), 1, 0.88 * Math.max(0.01, k)]} material={clay("#FFF6E6", { rough: 0.9 })} receiveShadow><cylinderGeometry args={[r, r, 0.03, 60]} /></mesh><mesh position={[0, 0.028, 0]} scale={[sx * 0.82 * Math.max(0.01, k), 1, 0.78 * Math.max(0.01, k)]} material={clay(c, { rough: 0.9 })} receiveShadow><cylinderGeometry args={[r, r, 0.03, 60]} /></mesh>
  {k > 0.02 ? <group position={[0, 2.12 + 0.02 * Math.sin(k * 9), -0.5]} scale={Math.min(1.08, k)}><RBox at={[0, 0, 0]} size={[0.5, 0.44, 0.05]} r={0.08} mat={clay(c)} /><Words at={[0, 0, 0.03]} h={0.42} color="#FFFFFF">{n}</Words></group> : null}
</group>;
const T3 = ["v1", "v2", "v3"], T6 = ["v4", "v5", "v6", "v7", "v8", "v9"];
// visitors hop from one crowd onto two carpets: three here, six there
const Split: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.15, 0], h: 2.7, yaw: 0.2, pitch: 0.16 }, { at: T.split - 0.2, dur: 1.4, c: [0, 1.2, 0], h: 2.95, yaw: -0.03, pitch: 0.22 }]);
  const spot3: V3[] = [[-1.62, 0, 0.28], [-1.12, 0, -0.12], [-0.72, 0, 0.3]], spot6: V3[] = [[0.42, 0, -0.32], [0.94, 0, -0.4], [1.44, 0, -0.3], [0.32, 0, 0.32], [0.86, 0, 0.38], [1.4, 0, 0.34]];
  const from: V3[] = [[-0.9, 0, 0.3], [0.35, 0, -0.35], [0.75, 0, 0.3], [-0.55, 0, -0.35], [-0.05, 0, 0.42], [-1.0, 0, -0.35], [0.8, 0, -0.35], [-0.45, 0, 0.42], [0.38, 0, 0.42]];
  const go = (i: number, a: number, to: V3, who: string, s = 1) => { const u = clamp01((t - a) / 0.55), e = smooth(u), wv = 0.03 * Math.abs(Math.sin(t * 5 + i)); return <Pal key={who} who={who} s={s} pose={u > 0.05 && u < 0.98 ? "walk" : u >= 0.98 ? (i % 3 === 0 ? "up" : "hips") : i % 2 ? "stand" : "chin"} mood={u >= 0.98 ? "laugh" : u > 0.05 ? "wow" : i % 2 ? "happy" : "hmm"} at={[lerp(from[i][0], to[0], e), 0.03 + 0.32 * Math.sin(Math.PI * u) + (u >= 1 ? wv : 0), lerp(from[i][2], to[2], e)]} yaw={u > 0.05 && u < 0.98 ? Math.atan2(to[0] - from[i][0], to[2] - from[i][2]) : -0.2 * to[0]} />; };
  return (
    <Hall view={cam} area={3.4}>
      <Mat3 at={[-1.16, 0, 0.1]} r={0.62} sx={1.35} c="#2F8F88" n="3" k={pop(t, T.n3 - 0.1)} /><Mat3 at={[0.92, 0, 0.0]} r={0.78} sx={1.4} c="#6B5AA8" n="6" k={pop(t, T.n6 - 0.1)} />
      {T3.map((w, i) => go(i, T.n3 - 0.15 + 0.12 * i, spot3[i], w))}{T6.map((w, i) => go(i + 3, T.n6 - 0.2 + 0.1 * i, spot6[i], w, w === "v9" ? 0.72 : 1))}
    </Hall>
  );
};
const Row: React.FC<ShotP> = ({ t, T }) => {
  const k = clamp01((t - T.race) / 3.4), cam = shotAt(t, [{ at: 0, c: [-0.6, 1.25, 0], h: 2.5, yaw: 0.5, pitch: 0.1 }, { at: T.race, dur: 1.8, c: [0.1, 1.35, 0], h: 2.7, yaw: 0.15 }]);
  return (
    <>
      <Hall view={cam} area={3}>
        <group position={[0.1, 2.52, -1.2]}><Clock at={[0, 0, 0]} r={0.4} min={k * 60} sector /></group><Seg a={[0.1, 0, -1.3]} b={[0.1, 2.2, -1.3]} r={0.03} mat={metal()} />
        {T6.map((w, i) => { const q = Math.sin(t * (7 + 1.3 * (i % 3)) + i * 1.7) > 0; return <Pal key={w} who={w} s={w === "v9" ? 0.72 : 1} pose={q ? "gripB" : "gripA"} mood={i % 3 === 2 ? "laugh" : "strain"} at={[-1.55 + 0.62 * i, 0, 0]} yaw={0.1} hr={q ? 0.05 : -0.03} />; })}
      </Hall>
      <Tag x={300} y={300} on={pop(t, T.minute - 0.25)} size={56}>1 րոպե</Tag>
    </>
  );
};
// a hand grip: two handles on a coil; q = how far it is squeezed; its middle at the origin
const Grip: React.FC<{ at: V3; q: number; s?: number; rot?: V3 }> = ({ at, q, s = 1, rot }) => { const th = lerp(0.46, 0.13, q); return (
  <group position={at} rotation={rot} scale={s}>{[-1, 1].map((e) => { const p = (k: number): V3 => [e * Math.sin(th) * k, 0.1 - Math.cos(th) * k, 0]; return <React.Fragment key={e}><Seg a={p(0)} b={p(0.09)} r={0.007} mat={metal("#C9CED6")} /><Seg a={p(0.075)} b={p(0.23)} r={0.0165} mat={clay("#E0503F", { rough: 0.7 })} />{[0.1, 0.13, 0.16, 0.19].map((k) => <mesh key={k} position={p(k)} rotation={[Math.PI / 2, e * -th, 0]} material={clay("#B93A2C")}><torusGeometry args={[0.0165, 0.003, 8, 20]} /></mesh>)}</React.Fragment>; })}
    {[-0.012, 0, 0.012].map((z) => <mesh key={z} position={[0, 0.118, z]} material={metal("#D5DAE0")} castShadow><torusGeometry args={[0.022, 0.0065, 10, 28]} /></mesh>)}</group>
); };
const GRIPH: HandSpec = { i: 1, dir: [-0.55, 0.05, 0.85], up: [0.75, 0.1, 0.55], pose: "fist" };
// the strong man sweats; granny squeezes on, much faster
const Squeeze: React.FC<ShotP> = ({ t, T }) => {
  const q1 = 0.5 + 0.5 * Math.sin(t * 6), q2 = 0.5 + 0.5 * Math.sin(t * 19), cam = shotAt(t, [{ at: 0, c: [-0.42, 1.42, 0], h: 1.2, yaw: 0.2, pitch: 0.05 }, { at: T.who, dur: 0.7, c: [-0.4, 1.43, 0], h: 1.08, yaw: 0.1 }, { at: T.squeeze - 0.25, dur: 0.55, c: [0.44, 1.35, 0], h: 1.05, yaw: -0.16 }, { at: T.grip - 0.35, dur: 1.0, c: [0.5, 1.2, 0.3], h: 0.72, yaw: -0.3, pitch: 0.1 }]);
  const arm = (q: number, y = 1.2): ToyPose["arms"] => [{ to: [-0.24, 1.0 + 0.02 * q, 0.16], pole: [-1, -0.2, -0.6] }, { to: [0.17, y, 0.33], pole: [1, -0.7, -0.2] }], pos = (p: ToyPose): V3 => { const c = wrists(p, [0, 0, 0], 0)[1].c; return [c[0] - 0.045, c[1] - 0.01, c[2] + 0.06]; };
  const big: ToyPose = { lean: 0.08 + 0.05 * q1, side: 0.04 * Math.sin(t * 13), hip: -0.02 * q1, arms: arm(q1), head: { pitch: 0.1, roll: 0.06 * Math.sin(t * 11) }, face: { smile: -1, brow: -0.6, worry: -0.6, sweat: t * 1.3, blush: 1 } }, gran: ToyPose = { arms: arm(q2, 1.18), head: { roll: 0.08 * Math.sin(t * 3), yaw: -0.15 }, face: { smile: 1, brow: 0.5, blush: 0.6 } };
  return (
    <Hall view={cam} area={1.9}>
      {["v4", "v7", "v1", "v3", "v6", "v2"].map((w, i) => <Pal key={w} who={w} pose={Math.sin(t * 5 + i * 1.9) > 0 ? "up" : "chin"} mood={i % 2 ? "laugh" : "wow"} at={[-1.75 + 0.7 * i, 0.06 * Math.abs(Math.sin(t * 6 + i)), -1.5 - 0.3 * (i % 2)]} />)}
      <Man at={[-0.42, 0, 0]} yaw={0.12} scale={1.06} look={{ top: "#D9775A", hair: "#2C2430", style: "short", logo: false, skin: "#EDA583" }} pose={big} eyes={{ open: 0.42 + 0.3 * (1 - q1), yaw: 0.1, pitch: -0.1 }} hands={[GRIPH, { i: 0, dir: [0.2, -0.5, 0.5], up: [-1, 0.2, 0.2], pose: "fist" }]}><Grip at={pos(big)} q={q1} s={1.2} /></Man>
      <Man at={[0.45, 0, 0.02]} yaw={-0.12} scale={0.96} look={{ top: "#6C7A9C", hair: "#EFEBE5", style: "bun", logo: false }} pose={gran} eyes={{ yaw: -0.35, open: blink(t) }} onHead={<Glasses />} hands={[GRIPH, { i: 0, dir: [0.2, -0.5, 0.5], up: [-1, 0.2, 0.2] }]}><Grip at={pos(gran)} q={q2} s={1.2} /></Man>
    </Hall>
  );
};
// everybody alone in a booth: how much of the team's result was yours?
const BOOTH = ["#7FB5AE", "#A79BD0", "#8FB6DA"];
const boothGeo = () => build("fs-booth", () => { const o: Part[] = [{ g: BX(3.9, 0.12, 1.3, 0.02), c: "#6C7A9C", at: [0, 0.06, -0.1] }]; BOOTH.forEach((c, i) => { const x = -1.24 + 1.24 * i; o.push({ g: BX(1.16, 2.66, 0.06), c, at: [x, 1.45, -0.66] }, { g: BX(1.16, 0.26, 0.1, 0.02), c: "#F8F1E3", at: [x, 2.72, 0.42] }); for (let j = 0; j < 5; j++) o.push({ g: CY(0.035, 2.44, 12), c, at: [x - 0.56 + 0.035 * j, 1.4, 0.4 + 0.02 * (j % 2)] }, { g: CY(0.035, 2.44, 12), c, at: [x + 0.56 - 0.035 * j, 1.4, 0.4 + 0.02 * (j % 2)] }); }); for (const x of [-1.86, -0.62, 0.62, 1.86]) o.push({ g: BX(0.08, 2.76, 1.14, 0.02), c: "#F8F1E3", at: [x, 1.48, -0.1] }); return o; });
const Bubble: React.FC<{ at: V3; s: number; children?: React.ReactNode }> = ({ at, s, children }) => s <= 0.02 ? null : <group position={at} scale={s}>{[[-0.1, -0.3, 0.045], [-0.13, -0.39, 0.026]].map(([x, y, r]) => <Ball key={r} at={[x, y, 0]} r={r} mat={clay("#FFFFFF", { rough: 0.9, emissive: "#FFFFFF", glow: 0.15 })} />)}{([[0, 0, 0.25], [-0.2, -0.03, 0.17], [0.21, -0.02, 0.17], [-0.08, 0.11, 0.17], [0.12, 0.1, 0.16], [0.02, -0.1, 0.17]] as V3[]).map(([x, y, r], i) => <Ball key={i} at={[x, y, 0]} r={[r, r * 0.9, r * 0.4]} mat={clay("#FFFFFF", { rough: 0.9, emissive: "#FFFFFF", glow: 0.15 })} />)}<group position={[0, 0, 0.12]}>{children}</group></group>;
const Alone: React.FC<ShotP> = ({ t, T }) => {
  const X = [-1.24, 0, 1.24], L: ToyLook[] = [WHO.v2, { ...WHO.v5 }, WHO.v4], at = [T.alone - 0.1, T.team - 0.05, T.share - 0.2], deg = [140, 126, 133];
  const cam = shotAt(t, [{ at: 0, c: [-1.0, 1.6, 0], h: 2.0, yaw: 0.35, pitch: 0.05 }, { at: T.then, dur: 0.9, c: [-1.24, 1.64, 0], h: 1.36, yaw: 0.1 }, { at: at[1] - 0.45, dur: 0.5, c: [0, 1.64, 0], h: 1.34, yaw: -0.04 }, { at: at[2] - 0.4, dur: 0.5, c: [1.24, 1.64, 0], h: 1.36, yaw: -0.12 }, { at: T.yours - 0.25, dur: 0.7, c: [0, 1.5, 0], h: 2.8, yaw: 0.0, pitch: 0.1 }]);
  return (
    <Hall view={cam} area={2.6}>
      <Built g={boothGeo()} />
      {X.map((x, i) => { const k = pop(t, at[i]), th = Math.sin(t * 2.4 + i); return (
        <Man key={i} at={[x, 0.12, -0.16]} scale={0.94} look={L[i]} pose={k < 0.5 ? { arms: [{ to: [-0.1, 1.02, 0.26], pole: [-1, -0.6, -0.2] }, { to: [0.11, 1.32, 0.23], pole: [1, -0.8, 0] }], head: { pitch: -0.1, roll: 0.06 * th }, face: { smile: -0.1, brow: 0.7 } } : chest({ head: { pitch: -0.06, roll: 0.05 * th }, face: { smile: 1, brow: 0.6, blush: 0.7 } })} eyes={{ pitch: k < 0.5 ? 0.35 : 0.22, yaw: k < 0.5 ? 0.35 * th : 0.12, open: blink(t, i) }} hands={k < 0.5 ? [{ i: 1, dir: [-0.35, 0.9, 0], up: [0.5, 0.2, 0.8] }] : [CHEST]}>
          <Bubble at={[0.12, 2.24, 0.08]} s={0.95 * pop(t, i ? at[i] - 0.5 : T.then - 0.05)}>{k < 0.05 ? [-1, 0, 1].map((j) => <Ball key={j} at={[0.1 * j, 0.02 * Math.sin(t * 7 - j), 0]} r={0.032} mat={clay("#8E9BB5")} shadow={false} />) : null}<Piece deg={deg[i]} c={L[i].top!} rot={[0.62, Math.PI / 2 + 0.25, 0]} s={0.46 * k} /></Bubble>
        </Man>
      ); })}
      {X.map((x, i) => <Words key={i} at={[x, 2.72, 0.475]} h={0.2} color={INK}>{["1", "2", "3"][i]}</Words>)}
    </Hall>
  );
};
const S3 = [36, 35, 33], S6 = [20, 21, 18, 19, 17, 19];
const Cakes: React.FC<ShotP> = ({ t, T }) => {
  const k3 = [T.three + 0.05, T.three + 0.5, T.sum3 + 0.1].map((a) => clamp01((t - a) / 0.42)), k6 = T6.map((_, i) => clamp01((t - (T.six - 0.05 + 0.17 * i)) / 0.38)), o3 = clamp01((t - T.v104 + 0.35) / 0.5), o6 = clamp01((t - T.v114 + 0.45) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [-0.98, 1.12, 0.1], h: 2.0, yaw: 0.25, pitch: 0.5 }, { at: T.three, dur: 1.8, c: [-0.98, 1.14, 0.1], h: 1.7, yaw: 0.05, pitch: 0.44 }, { at: T.six - 0.3, dur: 0.7, c: [0.98, 1.18, 0.05], h: 1.85, yaw: -0.05, pitch: 0.42 }, { at: T.v114 + 0.6, dur: 0.8, c: [0, 1.12, 0.05], h: 2.95, yaw: 0, pitch: 0.34 }]);
  const L3 = screenOf([-0.98, 0.6, 0.86], cam), L6 = screenOf([0.98, 0.6, 0.86], cam), col = (n: string[]) => n.map((w) => WHO[w].top!), y = 0.74, wow3 = o3 > 0.4, wow6 = o6 > 0.4;
  return (
    <>
      <Hall view={cam} area={2.8}>
        <Built g={build("fs-long", () => tableP(0, 0.2, 4.1, 1.24, 0.74, "#5F7FA8", "#4C6788"))} />
        <Cake at={[-0.98, y, 0.22]} shares={S3} cols={col(T3)} k={k3} over={o3} start={-100} tip={0.03} /><Cake at={[0.98, y, 0.22]} shares={S6} cols={col(T6)} k={k6} over={o6} start={-118} tip={0.03} />
        {T3.map((w, i) => <Pal key={w} who={w} pose={k3[i] <= 0 ? "carry" : k3[i] < 1 ? "give" : wow3 ? "chin" : "hips"} mood={wow3 ? (i === 1 ? "wow" : "hmm") : "happy"} at={[-1.5 + 0.52 * i, 0.02 * Math.abs(Math.sin(t * 4 + i)), -0.68]} yaw={0.35 - 0.35 * i} hp={0.12} />)}
        {T6.map((w, i) => { const back = i % 2 === 0, x = 0.98 + (i - 2.5) * 0.37; return <Pal key={w} who={w} s={w === "v9" ? 0.9 : 1} pose={k6[i] <= 0 ? "carry" : k6[i] < 1 ? "give" : wow6 ? (i % 2 ? "chin" : "up") : "hips"} mood={wow6 ? (i % 2 ? "wow" : i % 4 ? "laugh" : "hmm") : "happy"} at={[x, (back ? 0.09 : 0) + 0.02 * Math.abs(Math.sin(t * 4 + i)), back ? -0.98 : -0.68]} yaw={-0.4 * (x - 0.98)} hp={0.12} />; })}
      </Hall>
      <Tag x={540} y={236} on={pop(t, T.sum3 - 0.1)} size={52}>գումարը՝ միջինում</Tag>
      <Tag x={L3.x} y={Math.min(1058, L3.y + 46)} on={pop(t, T.v104 - 0.05)} size={70} bg="#FBC3D5">104%</Tag>
      <Tag x={L6.x} y={Math.min(1058, L6.y + 46)} on={pop(t, T.v114 - 0.3)} size={70} bg="#FBC3D5">մոտ 114%</Tag>
    </>
  );
};

// ================================================================ the house of the 37 couples (married students in their residence), at dusk
type Win = { x: number; y: number };
const WINS: Win[] = [...Array.from({ length: 36 }, (_, i) => ({ x: ((i % 6) - 2.5) * 1.14, y: 1.55 + Math.floor(i / 6) * 1.16 })), { x: 0, y: 8.75 }];
const DARKW = [2, 6, 9, 13, 16, 20, 23, 27, 30, 35]; // ten of the 37 did not claim more than there was
const PINKW = WINS.map((_, i) => i).filter((i) => !DARKW.includes(i));
const blockGeo = () => build("fs-block", () => {
  const W = "#C7715A", o: Part[] = [{ g: BX(7.5, 8.1, 1.2), c: W, at: [0, 4.05, -0.7] }, { g: BX(7.7, 0.2, 1.36, 0.02), c: "#F1DCC6", at: [0, 0.7, -0.68] }, { g: BX(7.8, 0.22, 1.4, 0.02), c: "#F1DCC6", at: [0, 8.08, -0.68] }, { g: new THREE.ExtrudeGeometry(new THREE.Shape([[-3.9, 0], [3.9, 0], [1.1, 1.75], [-1.1, 1.75]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 1.1, bevelEnabled: false }), c: "#5D5570", at: [0, 8.18, -1.3] }];
  for (let r = 0; r < 26; r++) for (let i = 0; i < 14; i++) if (random(`bk${r}|${i}`) > 0.62) o.push({ g: BX(0.24, 0.085, 0.02), c: random(`bq${r}|${i}`) > 0.5 ? "#B5614B" : "#D3836B", at: [-3.55 + 0.54 * i + (r % 2) * 0.2, 0.95 + r * 0.27, -0.095] });
  WINS.forEach((w, i) => { if (i === 36) o.push({ g: BX(1.16, 1.2, 0.5, 0.02), c: "#F1DCC6", at: [0, 8.78, -0.2] }, { g: new THREE.ConeGeometry(0.95, 0.5, 4).rotateY(Math.PI / 4), c: "#4B4460", at: [0, 9.6, -0.2] }); o.push({ g: BX(0.9, 0.96, 0.1, 0.015), c: "#F6E8D6", at: [w.x, w.y, i === 36 ? 0.03 : -0.08] }, { g: BX(1.0, 0.07, 0.2, 0.015), c: "#F6E8D6", at: [w.x, w.y - 0.5, i === 36 ? 0.1 : -0.02] }); });
  // the door, steps, a path, a hedge
  o.push({ g: BX(16, 0.1, 16), c: "#7E9A7A", at: [0, -0.06, 6] }, { g: BX(2.0, 0.03, 5), c: "#D9CDBE", at: [0, 0.01, 2.6] }, { g: BX(1.7, 0.14, 0.7, 0.02), c: "#D9CDBE", at: [0, 0.07, 0.25] }, { g: BX(0.86, 0.6, 0.06), c: "#2E6B66", at: [0, 0.42, -0.06] });
  for (let i = 0; i < 8; i++) if (i < 3 || i > 4) o.push({ g: RND(1, 14), c: i % 2 ? "#5B8A5E" : "#6A9A66", at: [-3.4 + i * 0.97, 0.26, 0.35], s: [0.58, 0.36, 0.3] });
  return o;
});
const PAIRC: [string, string, string, string][] = [["#7A3F26", "#2C2430", "#F7CBA6", "#EDB98F"], ["#2C2430", "#8A5A35", "#EDB98F", "#F7CBA6"], ["#D9B26A", "#4A3428", "#FAD8BA", "#F7CBA6"], ["#1F1B22", "#1F1B22", "#9A6B4C", "#C98F66"], ["#B5562E", "#6B3A2E", "#F7CBA6", "#EDB98F"]];
const TOPS = ["#F5B52B", "#3F7FC4", "#8A6FC2", "#6FA54E", "#EE8A3C", "#58B7A8"];
const pairsGeo = () => build("fs-pairs", () => WINS.flatMap((w, i): Part[] => { const p = PAIRC[Math.floor(random(`pc${i}`) * 5)], z = i === 36 ? 0.16 : 0.03, sw = random(`ps${i}`) > 0.5 ? 1 : -1; return [-1, 1].flatMap((s, j): Part[] => { const x = w.x + s * 0.19, y = w.y - 0.06 + (s === sw ? 0.05 : 0), h = p[j]; return [
  { g: RND(1, 12), c: TOPS[Math.floor(random(`pt${i}${j}`) * 6)], at: [x, y - 0.3, z], s: [0.17, 0.18, 0.05] }, { g: RND(1, 16), c: p[2 + j], at: [x, y, z + 0.02], s: [0.155, 0.16, 0.08] }, { g: once("fs-ch", () => new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, 1.4)), c: h, at: [x, y + 0.01, z + 0.012], s: [0.168, 0.172, 0.09], rot: [-0.3, 0, 0] },
  ...(s < 0 ? [{ g: RND(1, 10), c: h, at: [x - 0.13, y - 0.07, z] as V3, s: [0.05, 0.13, 0.05] as V3 }, { g: RND(1, 10), c: h, at: [x + 0.13, y - 0.07, z] as V3, s: [0.05, 0.13, 0.05] as V3 }] : []), ...[-1, 1].map((e): Part => ({ g: RND(1, 8), c: "#2B2530", at: [x + e * 0.055, y + 0.015, z + 0.092], s: [0.017, 0.024, 0.012] })), { g: BX(0.06, 0.012, 0.012), c: "#8A3A3A", at: [x, y - 0.062, z + 0.092] }]; }); }));
const panesGeo = (lit: number[]) => build(`fs-panes${lit.length}`, () => lit.map((i): Part => ({ g: BX(0.78, 0.84, 0.03), c: "#FFE3A6", at: [WINS[i].x, WINS[i].y, i === 36 ? 0.08 : -0.03] })));
const overGeo = () => build("fs-wover", () => [{ g: BX(1.04, 0.14, 0.12, 0.03), c: PINK, at: [0, 0.48, 0.04] }, { g: BX(1.04, 0.14, 0.12, 0.03), c: PINK, at: [0, -0.48, 0.04] }, { g: BX(0.14, 1.06, 0.12, 0.03), c: PINK, at: [-0.46, 0, 0.04] }, { g: BX(0.14, 1.06, 0.12, 0.03), c: PINK, at: [0.46, 0, 0.04] }]);
const DUSK: [string, string, string] = ["#F6B98F", "#A98BC0", "#4C4E8F"];
const House: React.FC<{ view: View; lit: number; pink: number; t: number }> = ({ view, lit, pink, t }) => {
  const order = once("fs-order", () => PINKW.slice().sort((a, b) => random(`po${a}`) - random(`po${b}`))), all = once("fs-all", () => WINS.map((_, i) => i));
  return (
    <Stage view={view} at={[0, 4, 0]} area={7} bg="#8E7FB4" night={0.35} keyColor="#FFD9C0" keyDir={[-5, 7, 9]} ambient={0.62} light={1.5}>
      <Sky c={DUSK} /><Built g={blockGeo()} />
      <Built g={panesGeo(all)} mat={painted(0.9, { emissive: "#FFC868", glow: r10(0.62 * lit) })} shadow={false} /><Built g={pairsGeo()} mat={painted(0.7, { emissive: "#6A4326", glow: 0.35 })} shadow={false} />
      {order.map((i, j) => { const k = clamp01(pink * order.length - j); return k <= 0 ? null : <Built key={i} g={overGeo()} at={[WINS[i].x, WINS[i].y, i === 36 ? 0.1 : 0]} scale={0.7 + 0.3 * k + 0.12 * Math.sin(Math.PI * k)} mat={painted(0.45, { emissive: PINK, glow: 0.6 })} />; })}
      {[[-4.7, 1.6, 1.25], [4.9, 1.2, 1.4]].map(([x, z, s], i) => <group key={i} position={[x, 0, z]} scale={s} rotation={[0, i, 0.012 * Math.sin(t * 1.2 + i)]}><mesh geometry={trunk()} material={clay("#7A5238")} castShadow /><mesh geometry={crown()} material={clay(i ? "#5B8A5E" : "#6A9A66", { rough: 0.9 })} castShadow receiveShadow /></group>)}
      <Ball at={[-9, 14.5, -22]} r={1.1} mat={clay("#FFF3D0", { emissive: "#FFF0C8", glow: 0.9 })} shadow={false} /><Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={Array.from({ length: 26 }, (_, i) => ({ p: [-16 + 32 * random(`sx${i}`), 10 + 12 * random(`sy${i}`), -24] as V3, r: 0.05 + 0.04 * Math.abs(Math.sin(t + i)) }))} />
    </Stage>
  );
};
const Couples37: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.57, 5.03, 0], h: 1.75, yaw: 0.12, pitch: 0.02 }, { at: T.cou.start + 0.35, dur: 2.0, c: [0, 4.75, 0], h: 10.2, yaw: 0.22, pitch: 0.0 }]);
  return <><House view={cam} lit={1} pink={0} t={t} /><Tag x={540} y={236} on={pop(t, T.n37 - 0.1)} size={64}>37 զույգ</Tag></>;
};
const Lit27: React.FC<ShotP> = ({ t, T }) => {
  const p = clamp01((t - T.n27 + 0.1) / 1.25), n = Math.min(27, Math.floor(p * 27 + 0.001)), cam = shotAt(t, [{ at: 0, c: [0.4, 4.4, 0], h: 8.6, yaw: -0.42, pitch: -0.05 }, { at: T.of37, dur: 3.0, c: [0.1, 4.6, 0], h: 9.4, yaw: -0.2, pitch: -0.02 }]);
  return <><House view={cam} lit={1} pink={p} t={t} /><Tag x={540} y={236} on={pop(t, T.n27 - 0.15)} size={70} bg="#FBC3D5">{n === 27 ? "27-ը 37-ից" : `${n}`}</Tag></>;
};

// ================================================================ their kitchen, 1979: green tiles, a round fridge, an island one works behind
const KIT: Tone = { wall: "#BFDDD6", low: "#9CC7BF", rail: "#E8F3EF", floor: "#E6D3B4", line: "#D2BC98" };
const kitGeo = () => build("fs-kit", () => {
  const o = [...shell(KIT), ...windowP(0, 2.1, 1.3, 1.1)];
  for (let i = 0; i < 26; i++) for (let j = 0; j < 4; j++) o.push({ g: BX(0.215, 0.115, 0.02, 0.004), c: (i * 7 + j * 3) % 5 ? "#F1F7F3" : "#E9B87E", at: [-2.9 + i * 0.226 + (j % 2) * 0.1, 1.04 + j * 0.125, -1.68] });
  o.push({ g: BX(4.6, 0.86, 0.6, 0.015), c: "#E7A25E", at: [-0.9, 0.43, -1.38] }, { g: BX(4.66, 0.06, 0.66, 0.015), c: "#F8F1E3", at: [-0.9, 0.89, -1.36] });
  for (let i = 0; i < 7; i++) o.push({ g: BX(0.56, 0.62, 0.02, 0.01), c: "#F0B576", at: [-2.86 + 0.65 * i, 0.42, -1.075] }, { g: BX(0.16, 0.025, 0.03, 0.01), c: "#8A6A45", at: [-2.86 + 0.65 * i, 0.68, -1.06] });
  for (const [x, w] of [[-1.95, 1.8]] as const) { o.push({ g: BX(w, 0.72, 0.36, 0.015), c: "#E7A25E", at: [x, 2.2, -1.52] }); for (let i = 0; i < 3; i++) o.push({ g: BX(w / 3 - 0.06, 0.62, 0.02, 0.01), c: "#F0B576", at: [x + (i - 1) * (w / 3), 2.2, -1.335] }, { g: SP(0.022), c: "#8A6A45", at: [x + (i - 1) * (w / 3) + 0.18, 1.98, -1.31] }); }
  // pots and jars on the counter
  [["#C9503F", -2.6, 0.1], ["#E9B23A", -2.35, 0.075], ["#5F93AE", -2.14, 0.09]].forEach(([c, x, r]) => o.push({ g: CY(r as number, 0.24, 20), c: c as string, at: [x as number, 1.04, -1.42] }, { g: CY((r as number) * 1.05, 0.03, 20), c: "#FFFFFF", at: [x as number, 1.17, -1.42] }));
  o.push(...plantP(-0.42, -1.44, 0.5, 0.92), { g: new THREE.LatheGeometry([[0, 0], [0.12, 0], [0.14, 0.06], [0.1, 0.18], [0.03, 0.21], [0, 0.23]].map(([a, b]) => new THREE.Vector2(a, b)), 24), c: "#E0573F", at: [0.95, 0.92, -1.4] }, ...limb([1.06, 1.02, -1.4], [1.18, 1.1, -1.4], 0.018, 0.012, "#E0573F"));
  return o;
});
// the front of the fridge is z 0; its door shows the chores
const FR = { w: 1.12, h: 2.0 };
const Fridge: React.FC<{ at: V3; yaw?: number; children?: React.ReactNode }> = ({ at, yaw = 0, children }) => <group position={at} rotation={[0, yaw, 0]}><RBox at={[0, FR.h / 2 + 0.06, -0.36]} size={[FR.w, FR.h, 0.72]} r={0.13} mat={gloss("#4F9C97")} /><RBox at={[0, 0.05, -0.36]} size={[FR.w - 0.1, 0.1, 0.6]} r={0.02} mat={clay("#3B3642")} /><RBox at={[0, 0.42, 0.0]} size={[FR.w - 0.06, 0.02, 0.03]} r={0.005} mat={clay("#2F6F6B")} /><Seg a={[-0.46, 0.95, 0.05]} b={[-0.46, 1.35, 0.05]} r={0.018} mat={metal("#E6EAEE")} />{children}</group>;
type Ink = (string | number)[];
const drawInk = (g: CanvasRenderingContext2D, ops: Ink[]) => ops.forEach((q) => {
  const n = q.filter((x): x is number => typeof x === "number"), s = q.filter((x): x is string => typeof x === "string"), c = s[1];
  g.fillStyle = c; g.strokeStyle = c; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath();
  if (s[0] === "c") { g.arc(n[0], n[1], n[2], 0, 7); g.fill(); } else if (s[0] === "r") { g.roundRect(n[0], n[1], n[2], n[3], n[4]); g.fill(); } else if (s[0] === "p") { for (let i = 0; i < n.length; i += 2) if (i) g.lineTo(n[i], n[i + 1]); else g.moveTo(n[i], n[i + 1]); g.closePath(); g.fill(); }
  else if (s[0] === "l") { g.lineWidth = n[0]; for (let i = 1; i < n.length; i += 2) if (i > 1) g.lineTo(n[i], n[i + 1]); else g.moveTo(n[i], n[i + 1]); g.stroke(); } else { g.lineWidth = n[0]; g.arc(n[1], n[2], n[3], n[4], n[5]); g.stroke(); }
});
const DK = "#3B3642";
const ICONS: Ink[][] = [
  [["c", DK, 54, 66, 36], ["r", DK, 84, 60, 36, 13, 6], ["c", "#FFFFFF", 52, 66, 24], ["c", "#FFB020", 55, 63, 10]], [["c", "#8FBEDD", 62, 68, 36], ["c", "#FFFFFF", 62, 68, 26], ["c", "#9AD8FA", 100, 36, 9], ["c", "#9AD8FA", 112, 54, 5]],
  [["c", "#46605A", 64, 76, 32], ["p", "#46605A", 46, 54, 82, 54, 74, 34, 54, 34], ["l", "#F2C230", 6, 50, 50, 78, 50]], [["p", "#D98A4F", 28, 54, 100, 54, 90, 98, 38, 98], ["a", "#8A5A35", 7, 64, 54, 26, 3.3, 6.1], ["c", "#6FA54E", 50, 48, 11], ["c", "#E0573F", 72, 46, 11]],
  [["r", "#C9D3DC", 32, 26, 64, 76, 8], ["c", "#5F93B8", 64, 70, 23], ["c", "#D6EEF9", 64, 70, 15], ["c", "#E0573F", 44, 38, 5]], [["l", "#A9764C", 8, 90, 24, 62, 74], ["p", "#F2C230", 44, 70, 76, 84, 60, 108, 26, 96]],
  [["p", "#3F7FC4", 40, 32, 88, 32, 108, 54, 94, 66, 90, 60, 90, 100, 38, 100, 38, 60, 34, 66, 20, 54]], [["r", "#8A5A35", 22, 40, 10, 58, 3], ["r", "#7FB5AE", 28, 64, 74, 22, 6], ["r", "#FFFFFF", 34, 54, 24, 14, 5], ["r", "#8A5A35", 98, 60, 8, 38, 3]],
  [["p", "#C46A4A", 44, 74, 84, 74, 78, 104, 50, 104], ["c", "#6FA54E", 64, 44, 17], ["c", "#5E9A58", 46, 56, 14], ["c", "#7DB86A", 82, 56, 14]], [["c", "#F2C230", 64, 54, 26], ["r", "#9AA5B1", 54, 80, 20, 16, 4]],
  [["r", "#CFE8F3", 50, 48, 28, 56, 9], ["r", "#3F7FC4", 48, 42, 32, 11, 4], ["c", "#D98A4F", 64, 32, 9], ["l", "#3F7FC4", 4, 56, 66, 66, 66], ["l", "#3F7FC4", 4, 56, 80, 66, 80]], [["r", "#7FB069", 24, 42, 80, 48, 7], ["c", "#DDF0CF", 64, 66, 14], ["c", "#DDF0CF", 34, 52, 4], ["c", "#DDF0CF", 94, 80, 4]],
  [["r", "#E0573F", 22, 60, 84, 24, 9], ["p", "#E0573F", 38, 62, 48, 42, 82, 42, 92, 62], ["p", "#CFE8F3", 48, 58, 54, 47, 76, 47, 82, 58], ["c", DK, 42, 86, 11], ["c", DK, 86, 86, 11]], [["r", "#F0DDB4", 22, 40, 84, 54, 6], ["l", "#C08F56", 5, 25, 45, 64, 74, 103, 45], ["c", "#E0573F", 64, 72, 8]],
  [["r", "#D9803F", 32, 54, 64, 40, 9], ["r", "#B5642C", 28, 48, 72, 10, 5], ["c", "#B5642C", 64, 42, 6], ["l", "#C9D3DC", 6, 50, 30, 54, 20], ["l", "#C9D3DC", 6, 76, 32, 80, 20]], [["l", "#C98A54", 14, 40, 76, 88, 52], ["c", "#C98A54", 34, 70, 11], ["c", "#C98A54", 42, 86, 11], ["c", "#C98A54", 86, 42, 11], ["c", "#C98A54", 94, 58, 11]],
  [["r", "#FFFFFF", 20, 32, 46, 34, 10], ["p", "#FFFFFF", 30, 62, 44, 62, 28, 80], ["r", "#8F97AA", 62, 50, 46, 34, 10], ["p", "#8F97AA", 84, 80, 98, 80, 100, 98], ["p", "#FFC72E", 70, 22, 54, 58, 64, 58, 56, 94, 82, 50, 70, 50, 82, 22]], [["p", "#D98A4F", 48, 24, 74, 24, 74, 72, 100, 82, 100, 100, 62, 100, 48, 84], ["r", "#FFFFFF", 46, 22, 30, 10, 3], ["l", "#8A5A35", 4, 88, 84, 98, 86]],
  [["c", "#E0573F", 64, 70, 34], ["c", "#FFFFFF", 64, 70, 25], ["c", "#E0573F", 38, 36, 12], ["c", "#E0573F", 90, 36, 12], ["l", DK, 6, 64, 54, 64, 70, 76, 76]], [["c", "#F2C230", 64, 66, 36], ["c", DK, 51, 60, 5], ["c", DK, 77, 60, 5], ["l", DK, 6, 42, 46, 56, 51], ["l", DK, 6, 86, 46, 72, 51], ["a", DK, 6, 64, 92, 16, 3.7, 5.7]],
];
const magnetMat = (i: number, dark = false) => canvasMat(`fs-ic${i}${dark}`, 128, 128, (g) => { g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fillStyle = dark ? "#453E58" : "#FFFDF7"; g.fill(); drawInk(g, ICONS[i]); });
const unit = () => once("fs-plane", () => new THREE.PlaneGeometry(1, 1));
const Magnet: React.FC<{ i: number; at: V3; r?: number; s: number; roll?: number; dark?: boolean; flip?: number; back?: "pink" | "plain" }> = ({ i, at, r = 0.105, s, roll = 0, dark, flip = 0, back }) => s <= 0.02 ? null : (
  <group position={at} rotation={[0, flip * Math.PI, roll]} scale={s}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay(dark ? "#453E58" : "#FFFDF7", { rough: 0.5 })} castShadow receiveShadow><cylinderGeometry args={[r, r, 0.024, 40]} /></mesh><mesh position={[0, 0, 0.0135]} scale={r * 1.9} geometry={unit()} material={magnetMat(i, dark)} />
    {back ? <group position={[0, 0, -0.013]} rotation={[0, Math.PI, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.004]} material={clay("#F1C27A")} castShadow><cylinderGeometry args={[r * 0.8, r * 0.8, 0.02, 36]} /></mesh>{back === "pink" ? <group position={[0, -0.0, 0.014]} rotation={[Math.PI / 2, 0, 0]}><Built g={sliceGeo(74, PINK, "cake")} at={[0, 0, r * 0.35]} scale={[r * 2.3, 0.16, r * 2.3]} rot={[0, 53 * DEG, 0]} mat={painted(0.42, { coat: 0.4, emissive: PINK, glow: 0.25 })} /></group> : null}</group> : null}
  </group>
);
const magAt = (i: number): V3 => [-0.27 + 0.235 * (i % 4) - 0.02, 1.86 - 0.262 * Math.floor(i / 4), 0.02];
const Kitchen: React.FC<StudioProps & { night?: number }> = ({ children, ...p }) => <Stage bg={KIT.wall} {...p}><Built g={kitGeo()} />{children}</Stage>;
const Clip: React.FC<{ at: V3; rot?: V3 }> = ({ at, rot }) => <group position={at} rotation={rot}><RBox at={[0, 0, 0]} size={[0.24, 0.32, 0.014]} r={0.006} mat={clay("#A9764C")} /><RBox at={[0, -0.01, 0.009]} size={[0.21, 0.27, 0.006]} r={0.002} mat={clay("#FFFFFF")} /><RBox at={[0, 0.145, 0.012]} size={[0.09, 0.03, 0.016]} r={0.006} mat={metal()} />{[0, 1, 2, 3, 4].map((i) => <RBox key={i} at={[-0.02 * (i % 2), 0.075 - 0.045 * i, 0.0125]} size={[0.15 - 0.03 * (i % 2), 0.008, 0.002]} r={0.001} mat={clay("#9AA5B1")} shadow={false} />)}</group>;
const CLIPH: HandSpec[] = [{ i: 0, dir: [0.8, 0.15, 0.5], up: [-0.1, -0.5, 0.8] }, { i: 1, dir: [-0.35, -0.1, 0.9], up: [0.6, 0.7, 0.2], pose: "fist" }];
// twenty chores on the door; the two answer separately, back to back
const Twenty: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.4, 0], h: 2.35, yaw: 0.3, pitch: 0.06 }, { at: T.n20 - 0.4, dur: 2.2, c: [0, 1.42, 0], h: 2.05, yaw: -0.04 }]), wr = Math.sin(t * 13);
  const pose = (s: number): ToyPose => ({ arms: [{ to: [-0.12, 1.08, 0.3], pole: [-1, -0.6, -0.1] }, { to: [0.1 + 0.012 * wr, 1.14 + 0.012 * wr, 0.36], pole: [1, -0.6, 0] }], head: { yaw: 0.15 * s, pitch: 0.16 }, face: { smile: 0.7, brow: 0.5 } });
  return (
    <>
      <Kitchen view={cam}>
        <Fridge at={[0, 0, -0.55]}>{ICONS.map((_, i) => <Magnet key={i} i={i} at={magAt(i)} s={pop(t, T.n20 - 0.45 + 0.055 * i)} roll={0.14 * Math.sin(i * 2.4)} />)}</Fridge>
        <Man at={[-0.94, 0, 0.0]} yaw={-0.62} look={WIFE} pose={pose(1)} eyes={{ pitch: -0.3, yaw: 0.05, open: blink(t) }} hands={CLIPH}><Clip at={[0.02, 1.16, 0.42]} rot={[-0.75, 0, 0]} /></Man>
        <Man at={[0.94, 0, 0.0]} yaw={0.62} look={HUSB} pose={pose(-1)} eyes={{ pitch: -0.3, yaw: -0.05, open: blink(t, 1) }} hands={CLIPH}><Clip at={[0.02, 1.16, 0.42]} rot={[-0.75, 0, 0]} /></Man>
      </Kitchen>
      <Tag x={540} y={236} on={pop(t, T.n20 - 0.1)} size={60}>20 համատեղ գործ</Tag>
    </>
  );
};
// ---- one thing, two owners: the pan, the plate, the bag
const islandGeo = () => build("fs-isl", () => { const o: Part[] = [{ g: BX(2.5, 0.84, 0.78, 0.02), c: "#E7A25E", at: [0, 0.42, 0.3] }, { g: BX(2.66, 0.07, 0.92, 0.02), c: "#F8F1E3", at: [0, 0.875, 0.3] }]; for (let i = 0; i < 4; i++) o.push({ g: BX(0.54, 0.62, 0.02, 0.012), c: "#F0B576", at: [-0.9 + 0.6 * i, 0.44, 0.7] }, { g: BX(0.18, 0.028, 0.035, 0.01), c: "#8A6A45", at: [-0.9 + 0.6 * i, 0.68, 0.72] }); return o; });
const TOPI = 0.91;
// where the wrist must be (in the person's own frame) so that the palm lands on a point of the world
const wristTo = (at: V3, yaw: number, p: V3, dir: V3): V3 => { const dx = p[0] - at[0], dz = p[2] - at[2], n = 0.085 / Math.hypot(...dir), c = Math.cos(yaw), q = Math.sin(yaw); return [dx * c - dz * q - dir[0] * n, p[1] - at[1] - dir[1] * n, dx * q + dz * c - dir[2] * n]; };
// one hand on the thing (the inner one), the other on one's own chest: "me"
const claim = (side: -1 | 1, thing: V3, me: number, o: ToyPose = {}): ToyPose => { const inner = side < 0 ? 1 : 0, a: ToyPose["arms"] = [{ swing: 0, bend: 0.3 }, { swing: 0, bend: 0.3 }]; a[inner] = { to: thing, pole: [side < 0 ? 1 : -1, -0.6, -0.2] }; const x = side < 0 ? -0.2 : 0.2; a[1 - inner] = { to: [lerp(x * 1.5, x, me), lerp(0.95, 1.13, me), 0.21], pole: [side, -0.7, -0.1] }; return { arms: a, ...o }; };
const claimHands = (side: -1 | 1, dir: V3, up: V3, pose: HandPose = "fist"): HandSpec[] => { const inner = (side < 0 ? 1 : 0) as 0 | 1; return [{ i: inner, dir, up, pose }, { i: (1 - inner) as 0 | 1, dir: [-side * 0.92, 0.3, -0.1], up: [side * 0.1, 0.2, 1], pose: "flat" }]; };
const Egg: React.FC<ShotP> = ({ t, T }) => {
  const me = smooth((t - T.egg - 0.05) / 0.3), hopE = Math.abs(Math.sin((t - T.egg) * 4.2)), cam = shotAt(t, [{ at: 0, c: [0, 1.32, 0], h: 1.75, yaw: 0.22, pitch: 0.18 }, { at: T.egg - 0.1, dur: 1.4, c: [0, 1.33, 0], h: 1.42, yaw: 0.02, pitch: 0.2 }]), pan: V3 = [0, 1.02 + 0.02 * hopE, 0.12], tl = 0.05 * Math.sin(t * 5), hold1 = (s: -1 | 1) => wristTo([s * 0.58, 0, -0.24], -s * 0.22, [s * 0.38, pan[1] + 0.08, 0.12], [-s * 0.55, -0.1, 0.6]);
  return (
    <Kitchen view={cam}>
      <Built g={islandGeo()} />
      <Man at={[-0.58, 0, -0.24]} yaw={0.22} look={WIFE} pose={claim(-1, hold1(-1), me, { head: { roll: -0.06 + tl, yaw: -0.1 }, face: { smile: 1, brow: 0.7, blush: 0.8 } })} eyes={{ yaw: -0.05, open: blink(t) }} hands={claimHands(-1, [0.55, -0.1, 0.6], [0.1, 1, 0.1])} />
      <Man at={[0.58, 0, -0.24]} yaw={-0.22} look={HUSB} pose={claim(1, hold1(1), me, { head: { roll: 0.06 - tl, yaw: 0.1 }, face: { smile: 1, brow: 0.7, blush: 0.8 } })} eyes={{ yaw: 0.05, open: blink(t, 2) }} hands={claimHands(1, [-0.55, -0.1, 0.6], [-0.1, 1, 0.1])} />
      <group position={pan} rotation={[0.2, 0, 0.5 * tl]} scale={1.2}>
        <Lathe at={[0, 0, 0]} name="fs-pan" pts={[[0, 0], [0.19, 0], [0.225, 0.05], [0.235, 0.052], [0.2, 0.012], [0, 0.012]]} mat={clay("#3B3642", { rough: 0.35, coat: 0.4 })} />{[-1, 1].map((s) => <Seg key={s} a={[s * 0.22, 0.04, 0]} b={[s * 0.38, 0.07, 0]} r={0.02} mat={clay("#A9552F")} />)}
        <group position={[0, 0.03 + 0.16 * hopE, 0]}><Ball at={[0, 0, 0]} r={[0.15, 0.016, 0.13]} mat={gloss("#FFFFFF")} /><Ball at={[-0.09, 0, 0.06]} r={[0.07, 0.014, 0.06]} mat={gloss("#FFFFFF")} /><Ball at={[0.01, 0.018, 0]} r={[0.05, 0.034, 0.05]} mat={gloss("#FFB020")} /></group>
      </group>
      <Soft color="#FFFFFF" pts={vapour(t, 9, "eg", [0, 1.15, 0.12], [0.25, 0.04, 0.1], 0.5, 0.07, 0.6)} />
      <group position={[-1.0, TOPI, 0.36]}><RBox at={[0, 0.05, 0]} size={[0.3, 0.1, 0.2]} r={0.02} mat={clay("#C9D3DC")} />{[0, 1, 2].map((i) => <Ball key={i} at={[-0.09 + 0.09 * i, 0.12, 0]} r={[0.038, 0.05, 0.038]} mat={clay("#F3D9BE")} />)}</group><group position={[0.98, TOPI, 0.4]}><RBox at={[0, 0.1, 0]} size={[0.24, 0.2, 0.14]} r={0.04} mat={gloss("#C9503F")} />{[-0.05, 0.05].map((x) => <RBox key={x} at={[x, 0.22, 0]} size={[0.07, 0.12, 0.1]} r={0.02} mat={clay("#D9A05A")} />)}</group>
    </Kitchen>
  );
};
const foamPts = (t: number) => Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, r = 0.36 * Math.sqrt((i + 0.5) / 46); return { p: [Math.cos(a) * r * 1.35, 0.0 + 0.035 * random(`fm${i}`) + 0.006 * Math.sin(t * 3 + i), Math.sin(a) * r * 0.72] as V3, r: 0.05 + 0.03 * random(`fn${i}`) }; });
const Dish: React.FC<ShotP> = ({ t, T }) => {
  const me = smooth((t - T.dish - 0.05) / 0.25), rub = Math.sin(t * 9), cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0], h: 1.5, yaw: -0.4, pitch: 0.26 }, { at: T.dish - 0.1, dur: 1.2, c: [0, 1.32, 0], h: 1.36, yaw: -0.26, pitch: 0.24 }]), pl: V3 = [0.02 * rub, 1.17, 0.12], hold2 = (s: -1 | 1) => wristTo([s * 0.52, 0, -0.22], -s * 0.25, [s * 0.2 + pl[0], 1.2, 0.14], [-s * 0.5, 0.35, 0.6]);
  return (
    <Kitchen view={cam}>
      <Built g={islandGeo()} /><RBox at={[0, TOPI, 0.3]} size={[1.16, 0.04, 0.72]} r={0.02} mat={metal("#DCE2E8", { rough: 0.25 })} />
      <group position={[0, TOPI + 0.03, 0.3]}><Swarm pts={foamPts(t)} mat={clay("#FFFFFF", { rough: 0.35, coat: 0.5 })} /></group><Swarm shadow={false} mat={gloss("#CFEFFB", { opacity: 0.7 })} pts={Array.from({ length: 14 }, (_, i) => { const u = frac(t * 0.4 + random(`bb${i}`)); return { p: [(random(`bx${i}`) - 0.5) * 1.3 + 0.05 * Math.sin(t * 2 + i), 1.0 + 1.1 * u, 0.4 + 0.3 * (random(`bz${i}`) - 0.5)] as V3, r: (0.018 + 0.026 * random(`br${i}`)) * Math.sin(Math.PI * u) }; })} />
      <Man at={[-0.52, 0, -0.22]} yaw={0.25} look={WIFE} pose={claim(-1, hold2(-1), me, { head: { roll: 0.08, yaw: -0.35 }, face: { smile: 0.9, brow: 0.5, blush: 0.8 } })} eyes={{ yaw: -0.3, open: 0 }} hands={claimHands(-1, [0.5, 0.35, 0.6], [-0.5, 0.2, 0.6], "open")} />
      <Man at={[0.52, 0, -0.22]} yaw={-0.25} look={HUSB} pose={claim(1, hold2(1), me, { head: { roll: -0.08, yaw: 0.35 }, face: { smile: 0.9, brow: 0.5, blush: 0.8 } })} eyes={{ yaw: 0.3, open: 0 }} hands={claimHands(1, [-0.5, 0.35, 0.6], [0.5, 0.2, 0.6], "open")} />
      <group position={[pl[0], pl[1] + 0.04, pl[2] + 0.02]} rotation={[1.2, 0, 0.1 * rub]}><Lathe at={[0, 0, 0]} name="fs-plate" pts={[[0, 0], [0.12, 0], [0.21, 0.03], [0.22, 0.038], [0.12, 0.012], [0, 0.012]]} mat={gloss("#FFFFFF")} /><mesh position={[0, 0.024, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#6FA9CF")}><torusGeometry args={[0.18, 0.006, 8, 50]} /></mesh></group>
      <group position={[0.55, TOPI, 0.08]}><Seg a={[0, 0, 0]} b={[0, 0.34, 0]} r={0.022} mat={metal()} /><Tube name="fs-tap" pts={[[0, 0.33, 0], [0, 0.42, 0.04], [0, 0.42, 0.14], [0, 0.35, 0.2]]} r={0.022} mat={metal()} /></group>
    </Kitchen>
  );
};
const Bag: React.FC<{ at: V3; roll?: number; s?: number; tie?: string }> = ({ at, roll = 0, s = 1, tie = "#F2C230" }) => <group position={at} rotation={[0, 0, roll]} scale={s}><Lathe at={[0, -0.52, 0]} name="fs-bag" pts={[[0, 0], [0.14, 0.005], [0.22, 0.1], [0.235, 0.22], [0.18, 0.36], [0.07, 0.45], [0.035, 0.49], [0.05, 0.53], [0.09, 0.585], [0, 0.56]]} mat={gloss("#46605A", { rough: 0.35 })} /><mesh position={[0, -0.035, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay(tie)}><torusGeometry args={[0.042, 0.014, 10, 28]} /></mesh></group>;
const yardGeo = () => build("fs-yard", () => {
  const o: Part[] = [{ g: BX(12, 5, 0.2), c: "#C7715A", at: [0, 2.5, -1.7] }, { g: BX(12, 0.1, 15.8), c: "#A9B4A2", at: [0, -0.05, 6.1] }, { g: BX(12, 0.24, 0.3, 0.02), c: "#F1DCC6", at: [0, 0.5, -1.6] }];
  for (let r = 0; r < 24; r++) for (let i = 0; i < 20; i++) if (random(`yk${r}|${i}`) > 0.55) o.push({ g: BX(0.26, 0.1, 0.02), c: random(`yq${r}|${i}`) > 0.5 ? "#B5614B" : "#D3836B", at: [-4.2 + 0.42 * i + (r % 2) * 0.2, 0.75 + r * 0.16, -1.595] });
  for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) o.push({ g: BX(0.76, 0.02, 0.6, 0.01), c: ["#C9C2B4", "#BDB6A8", "#D3CCBE"][(i * 3 + j) % 3], at: [-5.1 + 0.78 * i + (j % 2) * 0.3, 0, -1.3 + 0.62 * j] });
  o.push(...windowP(-1.5, 2.3, 1.0, 1.1, "#FFE3A6", "#F2C978", -1.55), { g: BX(1.1, 2.3, 0.1, 0.02), c: "#F1DCC6", at: [1.55, 1.15, -1.58] }, { g: BX(0.92, 2.14, 0.12, 0.02), c: "#2E6B66", at: [1.55, 1.1, -1.56] }, { g: SP(0.035), c: "#E9B23A", at: [1.22, 1.08, -1.48] }, { g: BX(0.3, 0.4, 0.2, 0.05), c: "#FFE7B0", at: [0.65, 2.3, -1.5] }, { g: BX(0.36, 0.06, 0.26, 0.02), c: "#3B3642", at: [0.65, 2.54, -1.5] });
  return o;
});
const Trash: React.FC<ShotP> = ({ t, T }) => {
  const me = smooth((t - T.bag - 0.02) / 0.25), gl = smooth((t - T.take - 0.25) / 0.3), sw = Math.sin(t * 6), hold3 = (s: -1 | 1) => wristTo([s * 0.5, 0, 0], -s * 0.2, [s * 0.05, 1.02, 0.24], [-s * 0.6, -0.35, 0.35]), cam = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.35, yaw: 0.45, pitch: 0.08 }, { at: T.bag - 0.1, dur: 1.4, c: [0, 1.15, 0], h: 2.05, yaw: 0.24, pitch: 0.1 }]);
  return (
    <Stage view={cam} bg="#C7715A" from={80} keyDir={[2.8, 5.6, 5.4]}>
      <Built g={yardGeo()} />
      <group position={[1.42, 0, 0.35]}><RBox at={[0, 0.5, 0]} size={[0.7, 0.92, 0.62]} r={0.06} mat={clay("#4E8F6A", { rough: 0.5 })} /><group position={[0, 0.98, -0.3]} rotation={[-0.95, 0, 0]}><RBox at={[0, 0, 0.32]} size={[0.76, 0.07, 0.68]} r={0.03} mat={clay("#3E7A58", { rough: 0.5 })} /></group>{[-0.24, 0.24].map((x) => <mesh key={x} position={[x, 0.09, 0.3]} material={clay("#3B3642")} castShadow><torusGeometry args={[0.06, 0.03, 10, 24]} /></mesh>)}</group>
      <Man at={[-0.5, 0, 0]} yaw={0.2} look={WIFE} pose={claim(-1, hold3(-1), me, { side: -0.06, head: { yaw: lerp(-0.12, 0.62, gl), roll: 0.05 * sw }, face: { smile: lerp(1, -0.1, gl), brow: lerp(0.7, 1, gl), blush: 0.7 } })} eyes={{ yaw: lerp(-0.1, 0.4, gl) }} hands={claimHands(-1, [0.6, -0.35, 0.35], [0.4, 0.8, 0.3])} />
      <Man at={[0.5, 0, 0]} yaw={-0.2} look={HUSB} pose={claim(1, hold3(1), me, { side: 0.06, head: { yaw: lerp(0.12, -0.62, gl), roll: -0.05 * sw }, face: { smile: lerp(1, -0.1, gl), brow: lerp(0.7, 1, gl), blush: 0.7 } })} eyes={{ yaw: lerp(0.1, -0.4, gl) }} hands={claimHands(1, [-0.6, -0.35, 0.35], [-0.4, 0.8, 0.3])} />
      <Bag at={[0, 1.0, 0.24]} roll={0.05 * sw} s={1.18} />
      {[0, 1].map((i) => { const u = t * 1.6 + i * 2.1; return <Ball key={i} at={[0.1 + 0.24 * Math.cos(u * 2), 1.12 + 0.1 * Math.sin(u * 3), 0.3 + 0.2 * Math.sin(u * 2)]} r={0.012} mat={clay("#2B2530")} />; })}
    </Stage>
  );
};
// a cat (after Qwerty3D), sitting; look turns its head, up lifts it
const Cat: React.FC<{ at: V3; t: number; yaw?: number; s?: number; look?: number; up?: number; c?: string }> = ({ at, t, yaw = 0, s = 1, look = 0, up = 0, c = "#8E95A6" }) => {
  const f = clay(c, { rough: 0.9 }), w = clay("#FFF6EA", { rough: 0.9 }), ink = gloss("#2B2530"), bl = blink(t, 3) < 0.5, tail = Math.floor(frac(t * 0.8) * 6);
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      <Ball at={[0, 0.13, -0.02]} r={[0.105, 0.14, 0.115]} mat={f} /><Ball at={[0, 0.2, 0.02]} r={[0.078, 0.1, 0.075]} mat={f} /><Ball at={[0, 0.16, 0.075]} r={[0.055, 0.085, 0.03]} mat={w} />{[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.04, 0.14, 0.07]} b={[q * 0.045, 0.02, 0.09]} r={0.022} mat={f} /><Ball at={[q * 0.045, 0.018, 0.105]} r={[0.026, 0.018, 0.034]} mat={w} /><Ball at={[q * 0.085, 0.05, 0.02]} r={[0.045, 0.055, 0.075]} mat={f} /></group>)}
      <Tube name={`fs-tail${tail}`} pts={[[0.06, 0.03, -0.1], [0.17, 0.03, -0.1], [0.23, 0.07 + 0.03 * (tail % 3), -0.04], [0.21, 0.13 + 0.02 * (tail % 3), 0.02]]} r={0.021} mat={f} />
      <group position={[0, 0.315, 0.035]} rotation={[-up, look, 0.05 * Math.sin(t * 1.3)]}><Ball at={[0, 0, 0]} r={[0.098, 0.086, 0.084]} mat={f} /><Ball at={[0, -0.026, 0.062]} r={[0.047, 0.033, 0.033]} mat={w} /><Ball at={[0, -0.01, 0.096]} r={[0.012, 0.009, 0.008]} mat={gloss("#D98A8A")} />
        {[-1, 1].map((e) => <group key={e}><mesh position={[e * 0.058, 0.083, 0]} rotation={[0, 0, -e * 0.3]} material={f} castShadow><coneGeometry args={[0.035, 0.075, 16]} /></mesh>{bl ? <Seg a={[e * 0.022, 0.016, 0.082]} b={[e * 0.056, 0.016, 0.073]} r={0.005} mat={ink} shadow={false} /> : <><Ball at={[e * 0.037, 0.018, 0.07]} r={0.024} mat={clay("#D9F28A", { emissive: "#B9DA5A", glow: 0.25 })} shadow={false} /><Ball at={[e * 0.037, 0.018, 0.086]} r={[0.012, 0.017, 0.01]} mat={ink} shadow={false} /></>}</group>)}</group>
    </group>
  );
};
// the couple's cake: his half, her half, and a thin sliver too much; the cat is interested
const PUSH: HandSpec[] = [{ i: 0, dir: [0.25, -0.1, 1], up: [-0.8, 0.5, 0.2], pose: "flat" }, { i: 1, dir: [-0.25, -0.1, 1], up: [0.8, 0.5, 0.2], pose: "flat" }];
const Halves: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.both - 0.35) / 1.0), ov = clamp01((t - T.than + 0.05) / 0.5), near = smooth((t - T.extra + 0.1) / 1.0), S = 1.08, y = TOPI, plus = 5, d1 = 52 * 3.6, d2 = (53 - plus) * 3.6, sl = lerp(0.3, 0, k), up = 0.1 * (1 - smooth((k - 0.55) / 0.45)), at0 = (q: -1 | 1): V3 => [q * 0.72, 0, -0.42], dirs: [V3, V3] = [[0.25, -0.1, 1], [-0.25, -0.1, 1]];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.32, 0.1], h: 1.95, yaw: -0.15, pitch: 0.42 }, { at: T.both - 0.2, dur: 2.0, c: [0, 1.32, 0.1], h: 1.72, yaw: 0.05, pitch: 0.4 }, { at: T.extra - 0.15, dur: 1.0, c: [0.16, 1.24, 0.42], h: 0.92, yaw: 0.28, pitch: 0.36 }]);
  const man = (s: -1 | 1): ToyPose => ({ lean: 0.14 + 0.06 * k, arms: ([0, 1] as const).map((i) => { const outer = (s < 0) === (i === 0); return { to: wristTo(at0(s), -s * 0.4, [s * ((outer ? 0.53 : 0.2) + sl * S), 1.12 + up, outer ? 0.1 : -0.16], dirs[i]), pole: [i ? 1 : -1, -0.4, -0.4] as V3 }; }) as ToyPose["arms"], head: { pitch: 0.12, yaw: 0.1 * s }, face: ov > 0.4 ? { open: s < 0 ? 0.6 : 0.4, brow: 1 } : { smile: 0.9, brow: 0.4 } });
  return (
    <Kitchen view={cam}>
      <Built g={islandGeo()} />
      <Man at={at0(-1)} yaw={0.4} look={WIFE} pose={man(-1)} eyes={{ yaw: 0.2, pitch: -0.32 }} hands={PUSH} /><Man at={at0(1)} yaw={-0.4} look={HUSB} pose={man(1)} eyes={{ yaw: -0.2, pitch: -0.32 }} hands={PUSH} />
      <group position={[0, y, 0.3]} scale={S}><Stand />
        <Slice deg={d1 - 1} c={HIS} yaw={-96.5} at={[sl, SH + up, 0]} /><Slice deg={d2 - 1} c={HERS} yaw={-96.5 + d1} at={[-sl, SH + up, 0]} />
        {ov > 0.02 ? <group position={[0, SH + CH + 0.024 + 0.45 * fall(ov), 0]} rotation={[0, -97 * DEG, 0]}><Built g={sliceGeo(18, PINK, "cake")} scale={[1.02, 0.8, 1.02]} mat={painted(0.42, { coat: 0.4, env: 0.6, emissive: PINK, glow: 0.15 })} /></group> : null}</group>
      <Cat at={[lerp(1.05, 0.72, near), y, 0.58]} t={t} s={1.25} yaw={lerp(-0.4, -1.15, near)} look={-0.1} up={0.15 * near} />
    </Kitchen>
  );
};
// the averages: the twenty magnets turn round; sixteen carry a pink sliver
const PLAIN = [3, 8, 14, 17];
const Sixteen: React.FC<ShotP> = ({ t, T }) => {
  let j = -1; const f = ICONS.map((_, i) => { const a = PLAIN.includes(i) ? T.avg - 0.1 + 0.05 * i : T.avg + 0.1 + 0.05 * i; j += PLAIN.includes(i) ? 0 : 1; return smooth((t - a) / 0.35); }), n = ICONS.filter((_, i) => !PLAIN.includes(i) && f[i] > 0.5).length;
  const cam = shotAt(t, [{ at: 0, c: [0.02, 1.4, -0.5], h: 1.95, yaw: -0.4, pitch: 0.08 }, { at: T.avg - 0.3, dur: 2.6, c: [0.02, 1.38, -0.5], h: 1.7, yaw: 0.06, pitch: 0.03 }]), pk = smooth((t - T.avg) / 0.5);
  return (
    <>
      <Kitchen view={cam}>
        <Fridge at={[0, 0, -0.55]}>{ICONS.map((_, i) => <Magnet key={i} i={i} at={magAt(i)} s={1 + 0.12 * Math.sin(Math.PI * f[i])} flip={f[i]} back={PLAIN.includes(i) ? "plain" : "pink"} />)}</Fridge>
        <Man at={[lerp(-1.3, -0.83, pk), 0, -0.55]} yaw={0.62} look={WIFE} pose={{ lean: 0.16, side: -0.1, arms: [{ swing: 0, bend: 0.4 }, { to: [0.12, 1.34, 0.23], pole: [1, -0.7, 0] }], head: { yaw: 0.3, roll: -0.12 }, face: { open: 0.4, brow: 1 } }} eyes={{ yaw: 0.45, pitch: -0.05 }} hands={[{ i: 1, dir: [-0.4, 0.85, 0.1], up: [0.5, 0.2, 0.8] }]} />
        <Man at={[lerp(1.35, 0.85, pk), 0, -0.55]} yaw={-0.62} look={HUSB} pose={{ lean: 0.16, side: 0.1, arms: [{ to: [-0.12, 1.34, 0.23], pole: [-1, -0.7, 0] }, { swing: 0, bend: 0.4 }], head: { yaw: -0.3, roll: 0.12 }, face: { smile: -0.3, brow: 0.9, worry: 0.3 } }} eyes={{ yaw: -0.45, pitch: 0.0 }} hands={[{ i: 0, dir: [0.4, 0.85, 0.1], up: [-0.5, 0.2, 0.8] }]} />
      </Kitchen>
      <Tag x={540} y={236} on={pop(t, T.avg - 0.05)} size={62} bg="#FBC3D5">{t < T.of20 ? "միջինում" : n >= 16 ? "միջինում՝ 16-ը 20-ից" : "միջինում՝ 20 գործից"}</Tag>
    </>
  );
};

// ================================================================ not only pride
const grass = () => build("fs-park", () => [{ g: BX(30, 0.1, 22), c: "#8DBB74", at: [0, -0.06, 3] }, { g: BX(4.4, 0.03, 3.4, 0.01), c: "#E4D8C4", at: [0, 0, 0.4] }, { g: BX(1.6, 0.03, 8), c: "#E4D8C4", at: [0, 0.002, -4.5] }, ...Array.from({ length: 9 }, (_, i): Part => ({ g: RND(1, 14), c: i % 2 ? "#5E9A58" : "#74AE68", at: [-4.6 + 1.15 * i, 0.32, -2.3], s: [0.72, 0.46, 0.4] })), ...[-1.9, 1.9].flatMap((x): Part[] => [0, 1, 2, 3, 4, 5].map((i) => ({ g: RND(0.09, 12), c: ["#E0573F", "#F2C230", "#FFFFFF", "#8A6FC2"][(i + (x > 0 ? 1 : 0)) % 4], at: [x + 0.16 * (i - 2.5), 0.16 + 0.05 * (i % 2), 1.5] })))]);
const plinth = () => build("fs-plinth", () => [{ g: BX(0.8, 0.12, 0.8, 0.02), c: "#D9CFC2", at: [0, 0.06, 0] }, { g: BX(0.62, 0.62, 0.62, 0.02), c: "#F3ECE0", at: [0, 0.42, 0] }, { g: BX(0.74, 0.1, 0.74, 0.02), c: "#D9CFC2", at: [0, 0.76, 0] }, { g: BX(0.44, 0.26, 0.03, 0.01), c: "#C9A24A", at: [0, 0.44, 0.32] }]);
const GoldPan: React.FC<{ mat: THREE.Material }> = ({ mat }) => <group position={[0.36, 1.76, 0.16]} rotation={[0.5, 0, 0.2]}><Lathe at={[0, 0, 0]} name="fs-pan" pts={[[0, 0], [0.19, 0], [0.225, 0.05], [0.235, 0.052], [0.2, 0.012], [0, 0.012]]} mat={mat} /><Seg a={[-0.03, 0, 0.18]} b={[-0.05, -0.02, 0.4]} r={0.02} mat={mat} /></group>;
const Spark: React.FC<{ at: V3; k: number }> = ({ at, k }) => k <= 0.03 ? null : <group position={at} scale={k} rotation={[0, 0, k * 0.8]}>{[0, 1].map((i) => <Ball key={i} at={[0, 0, 0]} r={i ? [0.018, 0.12, 0.01] : [0.12, 0.018, 0.01]} mat={clay("#FFFDF0", { emissive: "#FFF6C8", glow: 1 })} shadow={false} />)}</group>;
const Pigeon: React.FC<{ at: V3; t: number; yaw?: number }> = ({ at, t, yaw = 0 }) => { const nod = 0.06 * Math.max(0, Math.sin(t * 7)), g = clay("#8E99AE", { rough: 0.8 }); return <group position={at} rotation={[0, yaw, 0]}><Ball at={[0, 0.085, -0.01]} r={[0.062, 0.062, 0.1]} rot={[-0.35, 0, 0]} mat={g} /><Ball at={[0, 0.075, -0.12]} r={[0.035, 0.014, 0.07]} rot={[0.25, 0, 0]} mat={clay("#6C778D")} /><Ball at={[0, 0.14, 0.055 + nod * 0.6]} r={[0.036, 0.055, 0.036]} mat={clay("#6FA59A", { rough: 0.5 })} /><Ball at={[0, 0.19, 0.075 + nod]} r={0.036} mat={g} /><Seg a={[0, 0.186, 0.105 + nod]} b={[0, 0.18, 0.135 + nod]} r={0.007} mat={clay("#E9A13B")} />{[-1, 1].map((e) => <React.Fragment key={e}><Ball at={[e * 0.03, 0.197, 0.09 + nod]} r={0.009} mat={gloss("#E0573F")} shadow={false} /><Seg a={[e * 0.022, 0.035, 0]} b={[e * 0.022, 0.0, 0.01]} r={0.006} mat={clay("#E0573F")} /></React.Fragment>)}</group>; };
// two people and their monuments to themselves
const Statues: React.FC<ShotP> = ({ t, T }) => {
  const rub = Math.sin(t * 8), cam = shotAt(t, [{ at: 0, c: [0, 1.8, 0], h: 2.4, yaw: -0.36, pitch: -0.04 }, { at: T.brag.start, dur: 2.6, c: [0, 1.6, 0], h: 2.75, yaw: 0.06, pitch: 0.02 }]), gold = clay("#F7C948", { rough: 0.26, metal: 0.42, env: 1.5, coat: 0.6, emissive: "#C98A10", glow: 0.18 });
  return (
    <Stage view={cam} bg="#BFE2F2" area={3.2}>
      <Sky c={["#E4F3F6", "#BFE2F2", "#86BFE4"]} /><Built g={grass()} /><group position={[-7.5, 0, -16]} rotation={[0, 0.35, 0]}><Built g={blockGeo()} /><Built g={build("fs-dayp", () => WINS.map((w, i): Part => ({ g: BX(0.78, 0.84, 0.03), c: i % 3 ? "#A9D3EA" : "#8FC0DE", at: [w.x, w.y, i === 36 ? 0.08 : -0.03] })))} shadow={false} /></group>
      {[[-2.5, -3.4, 0.9], [2.6, -3.2, 1.0], [-3.6, -5.6, 1.1], [4.2, -5.8, 1.2]].map(([x, z, s], i) => <group key={i} position={[x, 0, z]} scale={s} rotation={[0, i, 0.01 * Math.sin(t * 1.4 + i)]}><mesh geometry={trunk()} material={clay("#7A5238")} castShadow /><mesh geometry={crown()} material={clay(["#5E9A58", "#74AE68", "#83B84E", "#5FA04A"][i], { rough: 0.9 })} castShadow receiveShadow /></group>)}
      {[-1, 1].map((s) => <group key={s} position={[s * 0.8, 0, -0.55]}><Built g={plinth()} /><Words at={[0, 0.44, 0.34]} h={0.25} color="#FFFFFF">ԵՍ</Words><Pal who={s < 0 ? "wife" : "husb"} pose="proud" mood="proud" at={[0, 0.81, 0]} yaw={-s * 0.12} mat={gold}>{s < 0 ? <GoldPan mat={gold} /> : <group position={[0.37, 1.7, 0.16]}><Lathe at={[0, -0.5, 0]} name="fs-bag" pts={[[0, 0], [0.14, 0.005], [0.22, 0.1], [0.235, 0.22], [0.18, 0.36], [0.07, 0.45], [0.035, 0.49], [0.05, 0.53], [0.09, 0.585], [0, 0.56]]} mat={gold} scale={[0.8, 0.8, 0.8]} /></group>}</Pal>{s > 0 ? <Pigeon at={[0, 2.59, -0.02]} t={t} yaw={-0.7} /> : null}<Spark at={[s * 0.2, 2.62, 0.25]} k={Math.max(0, Math.sin(t * 3 + s))} /><Spark at={[-s * 0.24, 1.7, 0.35]} k={Math.max(0, Math.sin(t * 3.4 + 2 + s))} /></group>)}
      <Man at={[-1.44, 0, -0.3]} yaw={1.2} look={WIFE} pose={{ lean: 0.06, side: 0.03 * rub, arms: [{ swing: 0, bend: 0.5 }, { to: wristTo([-1.44, 0, -0.3], 1.2, [-0.97 + 0.02 * rub, 1.3 + 0.05 * rub, -0.42], [0, 0.5, 0.85]), pole: [1, -0.5, 0] }], head: { pitch: -0.28, yaw: -0.2 }, face: { smile: 1, brow: 0.7, blush: 0.9 } }} eyes={{ pitch: 0.3, yaw: -0.1 }} hands={[{ i: 1, dir: [0, 0.5, 0.85], up: [0, 0.85, -0.5], pose: "flat" }]} /><RBox at={[-0.93 + 0.02 * rub, 1.3 + 0.05 * rub, -0.42]} size={[0.05, 0.2, 0.17]} r={0.02} rot={[0.2 * rub, 0, 0]} mat={clay("#FFFFFF")} />
      <Man at={[1.46, 0, 0.0]} yaw={-1.0} look={HUSB} pose={{ lean: -0.04, arms: [{ to: [-0.14, 1.2, 0.26], pole: [-1, -0.6, 0] }, { to: [0.14, 1.2, 0.26], pole: [1, -0.6, 0] }], head: { pitch: -0.28, yaw: 0.2, roll: 0.06 * Math.sin(t * 2) }, face: { smile: 1, brow: 0.7, blush: 0.9 } }} eyes={{ pitch: 0.3, yaw: 0.1 }} hands={[{ i: 0, dir: [0.6, 0.7, 0.2], up: [-0.8, 0.4, 0.4], pose: "flat" }, { i: 1, dir: [-0.6, 0.7, 0.2], up: [0.8, 0.4, 0.4], pose: "flat" }]} />
    </Stage>
  );
};
const LIVR: Tone = { wall: "#B7C6E2", low: "#93A8D0", rail: "#DCE4F2", floor: "#D9B98F", line: "#C5A277" };
const sofaP = (x: number, z: number, w = 1.9, c = "#7A6BB0", d = "#6A5B9E"): Part[] => [{ g: BX(w, 0.24, 0.8, 0.09), c, at: [x, 0.36, z] }, { g: BX(w, 0.64, 0.24, 0.1), c: d, at: [x, 0.7, z - 0.34] }, { g: BX(0.22, 0.5, 0.82, 0.09), c: d, at: [x - w / 2 - 0.04, 0.46, z] }, { g: BX(0.22, 0.5, 0.82, 0.09), c: d, at: [x + w / 2 + 0.04, 0.46, z] }, { g: BX(w - 0.1, 0.2, 0.66), c: "#54487F", at: [x, 0.16, z] }];
type RoomKind = "day" | "eve" | "lab" | "entry";
const RTONE: Record<RoomKind, Tone> = { day: LIVR, eve: { wall: "#7873B8", low: "#625DA0", rail: "#A6A1D6", floor: "#BE9470", line: "#A98160" }, lab: { wall: "#D3E3DA", low: "#B78A60", rail: "#E9DDC6", floor: "#A7BAB8", line: "#95A9A7" }, entry: { wall: "#BDD4B3", low: "#9DBB93", rail: "#E2EEDC", floor: "#D9B98F", line: "#C5A277" } };
const rugP = (c: string, c2 = "#F1E6D2"): Part[] => [{ g: BX(3.6, 0.016, 2.0, 0.006), c: c2, at: [0, 0.008, 0.3] }, { g: BX(3.3, 0.018, 1.7, 0.006), c, at: [0, 0.01, 0.3] }, { g: BX(2.9, 0.02, 1.3, 0.006), c: c2, at: [0, 0.011, 0.3] }];
const coatP = (x: number, c: string, h = 0.95): Part[] => [{ g: BX(0.34, h, 0.14, 0.06), c, at: [x, 1.92 - h / 2, -1.52] }, { g: BX(0.11, h * 0.7, 0.12, 0.05), c, at: [x - 0.2, 1.84 - h * 0.35, -1.5], rot: [0, 0, -0.1] }, { g: BX(0.11, h * 0.7, 0.12, 0.05), c, at: [x + 0.2, 1.84 - h * 0.35, -1.5], rot: [0, 0, 0.1] }, { g: SP(0.03), c: "#8F5F3B", at: [x, 1.98, -1.56] }];
const livGeo = (kind: RoomKind, sofa: boolean) => build(`fs-liv${kind}${sofa}`, () => {
  const o = shell(RTONE[kind]);
  if (kind === "day") o.push(...windowP(-1.7, 2.05, 1.1, 1.25), ...frameP(0.2, 2.25, 0.62, 0.48, "#E9B98A"), ...frameP(1.0, 2.1, 0.42, 0.56, "#6E9CB8"), ...shelfP(2.15, 2.15, 1.1, "lv"), ...plantP(2.35, -1.2, 1.2), ...rugP("#C9788A"));
  if (kind === "eve") o.push(...windowP(-0.95, 2.1, 1.2, 1.3, "#27346F", "#2E4A6B"), { g: RND(0.13, 18), c: "#FFF3CF", at: [-0.68, 2.42, -1.64], s: [1, 1, 0.2] }, ...frameP(0.55, 2.3, 0.5, 0.62, "#D9A05A", "#FFF3DC"), ...shelfP(-2.4, 1.9, 1.0, "le"), ...shelfP(1.75, 2.3, 1.2, "lf"), { g: CY(0.16, 0.03, 26), c: "#4B4460", at: [1.75, 0.015, -1.1] }, { g: CY(0.018, 1.5, 10), c: "#4B4460", at: [1.75, 0.78, -1.1] }, ...rugP("#D9775A", "#F3DDBB"));
  if (kind === "lab") {
    o.push(...windowP(-1.95, 2.1, 1.0, 1.2), ...shelfP(2.05, 2.2, 1.1, "la"), ...shelfP(2.05, 1.66, 1.1, "lb"), { g: BX(0.62, 1.32, 0.5, 0.02), c: "#8FA3A8", at: [2.35, 0.66, -1.36] }, { g: BX(0.92, 0.68, 0.04, 0.01), c: "#FFFFFF", at: [0.15, 2.3, -1.68] });
    for (let i = 0; i < 4; i++) o.push({ g: BX(0.54, 0.27, 0.03, 0.01), c: "#A3B5BA", at: [2.35, 0.2 + 0.31 * i, -1.1] }, { g: BX(0.16, 0.025, 0.03, 0.008), c: "#5A6A70", at: [2.35, 0.24 + 0.31 * i, -1.085] }, { g: BX(0.1, 0.12 + 0.11 * i, 0.05), c: ["#F5B52B", "#3F7FC4", "#8FB7A6", "#E0573F"][i], at: [-0.12 + 0.17 * i, 2.05 + 0.055 * i, -1.66] });
    for (let i = 0; i < 14; i++) o.push({ g: BX(0.02, 0.9, 0.06), c: "#A0774F", at: [-3.9 + 0.6 * i, 0.48, -1.68] });
  }
  if (kind === "entry") o.push({ g: BX(1.16, 2.36, 0.08, 0.02), c: "#F6EEDC", at: [-1.9, 1.18, -1.67] }, { g: BX(0.98, 2.24, 0.1, 0.02), c: "#B5533F", at: [-1.9, 1.12, -1.66] }, { g: BX(0.7, 0.8, 0.12, 0.02), c: "#C9654B", at: [-1.9, 1.62, -1.65] }, { g: BX(0.7, 0.7, 0.12, 0.02), c: "#C9654B", at: [-1.9, 0.62, -1.65] }, { g: SP(0.04), c: "#E9B23A", at: [-1.52, 1.1, -1.57] }, { g: BX(2.0, 0.12, 0.05, 0.015), c: "#A9764C", at: [0.75, 2.02, -1.67] }, ...coatP(0.1, "#F5B52B", 0.9), ...coatP(0.72, "#3F7FC4", 1.05), ...coatP(1.32, "#8A7450", 0.8), ...plantP(2.4, -1.2, 1.2), ...[0, 1, 2, 3].map((i): Part => ({ g: BX(0.12, 0.1, 0.27, 0.045), c: ["#F5B52B", "#F5B52B", "#5A4238", "#5A4238"][i], at: [0.2 + 0.16 * i + (i > 1 ? 0.14 : 0), 0.05, -1.4] })), ...rugP("#7FA9A0"));
  if (sofa) o.push(...(kind === "eve" ? sofaP(0.1, -1.05, 2.0, "#D9775A", "#C4644A") : sofaP(0, -1.1)));
  return o;
});
const Living: React.FC<StudioProps & { night?: number; sofa?: boolean; kind?: RoomKind }> = ({ children, sofa = true, kind = "day", ...p }) => { const eve = kind === "eve"; return (
  <Stage bg={RTONE[kind].wall} night={eve ? 0.42 : 0} light={eve ? 1.75 : undefined} ambient={eve ? 0.62 : undefined} from={eve ? 82 : 18} keyColor={eve ? "#FFE1BC" : undefined} {...p}><Built g={livGeo(kind, sofa)} />
    {eve ? <><mesh position={[1.75, 1.62, -1.1]} material={clay("#FFE3AE", { emissive: "#FFC766", glow: 0.9, side: THREE.DoubleSide })}><cylinderGeometry args={[0.14, 0.27, 0.3, 40, 1, true]} /></mesh><pointLight position={[1.75, 1.6, -0.85]} intensity={2.6} distance={4.2} decay={1.6} color="#FFC981" /></> : null}{children}</Stage>
); };
// the list of chores unrolls further than expected: at its end the bad things
const List: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.but - 0.15) / 0.9), dark = smooth((t - T.bad + 0.3) / 0.35), top = 1.7, L = lerp(0.8, 1.56, k), cam = shotAt(t, [{ at: 0, c: [0, 1.42, 0], h: 1.75, yaw: -0.2, pitch: 0.05 }, { at: T.but, dur: 1.4, c: [0, 1.06, 0], h: 2.0, yaw: 0.05, pitch: 0.08 }]), rod = (s: -1 | 1) => wristTo([s * 0.88, 0, 0], -s * 0.2, [s * 0.52, 1.7, 0.3], [-s * 0.1, 0.8, 0.4]), good = [0, 1, 2, 4, 5, 6], sway = 0.02 * Math.sin(t * 2.2);
  const face = (s: number): ToyPose => ({ arms: s < 0 ? [{ swing: 0.05, bend: 0.4 }, { to: rod(-1), pole: [1, -0.7, -0.2] }] : [{ to: rod(1), pole: [-1, -0.7, -0.2] }, { swing: 0.05, bend: 0.4 }], head: { yaw: -s * 0.35, pitch: lerp(0, 0.24, k) }, face: { smile: lerp(0.9, -0.7, dark), brow: lerp(0.5, 0.9, dark), worry: 0.6 * dark, blush: 0.5 + 0.5 * dark } });
  return (
    <Living view={cam} kind="entry" sofa={false}>
      <Man at={[-0.88, 0, 0.0]} yaw={0.2} look={WIFE} pose={face(-1)} eyes={{ yaw: 0.35, pitch: lerp(0.05, -0.38, k), open: blink(t) }} hands={[{ i: 1, dir: [0.1, 0.8, 0.4], up: [0.3, 0.3, -0.8], pose: "fist" }]} /><Man at={[0.88, 0, 0.0]} yaw={-0.2} look={HUSB} pose={face(1)} eyes={{ yaw: -0.35, pitch: lerp(0.05, -0.38, k), open: blink(t, 2) }} hands={[{ i: 0, dir: [-0.1, 0.8, 0.4], up: [-0.3, 0.3, -0.8], pose: "fist" }]} />
      <group position={[0, top, 0.3]} rotation={[sway, 0, 0]}>
        <Seg a={[-0.56, 0, 0]} b={[0.56, 0, 0]} r={0.032} mat={clay("#A9764C")} /><RBox at={[0, -L / 2, 0]} size={[0.92, L, 0.014]} r={0.004} mat={clay("#FFFDF5", { rough: 0.9 })} />
        {good.map((i, j) => <Magnet key={i} i={i} at={[(j % 3 - 1) * 0.28, -0.19 - 0.27 * Math.floor(j / 3), 0.012]} r={0.12} s={1} />)}
        {k > 0.5 ? <><RBox at={[0, -1.12, 0.004]} size={[0.92, 0.78 * dark + 0.01, 0.016]} r={0.004} mat={clay("#5B5273", { rough: 0.9 })} />{[16, 17, 18, 19].map((i, j) => <Magnet key={i} i={i} dark at={[(j % 2 - 0.5) * 0.42, -0.94 - 0.35 * Math.floor(j / 2), 0.022]} r={0.155} s={pop(t, T.bad - 0.15 + 0.09 * j)} roll={0.06 * Math.sin(t * 5 + j)} />)}</> : null}
        <Seg a={[-0.5, -L, 0.02]} b={[0.5, -L, 0.02]} r={0.05} mat={clay("#F3EBD9")} />
      </group>
    </Living>
  );
};
const BOLT: [number, number][] = [[0.03, 0], [-0.08, -0.2], [0.0, -0.2], [-0.06, -0.44], [0.13, -0.15], [0.05, -0.15], [0.12, 0]];
const Bolt: React.FC<{ at: V3; s: number; roll?: number }> = ({ at, s, roll = 0 }) => s <= 0.03 ? null : <group position={at} rotation={[0, 0, roll]} scale={s}><Puff name="fs-bolt" pts={BOLT} depth={0.025} bevel={0.012} smooth={false} mat={clay("#FFD02E", { emissive: "#FFC400", glow: 0.9 })} /></group>;
const Storm: React.FC<{ at: V3; s?: number; t: number; bolts?: number }> = ({ at, s = 1, t, bolts = 1 }) => <group position={at} scale={s}>{([[0, 0, 0, 0.26], [-0.3, -0.03, 0.02, 0.2], [0.3, -0.04, 0.02, 0.21], [-0.15, 0.14, -0.03, 0.2], [0.14, 0.16, -0.03, 0.22], [-0.48, -0.08, 0, 0.13], [0.49, -0.09, 0, 0.14], [0.05, -0.06, 0.14, 0.2]] as [number, number, number, number][]).map(([x, y, z, r], i) => <Ball key={i} at={[x + 0.012 * Math.sin(t * 6 + i), y + 0.01 * Math.cos(t * 5 + i * 2), z]} r={r} mat={clay(["#5D6379", "#6E758D", "#50566B"][i % 3], { rough: 0.95 })} />)}{bolts > 0 ? <><Bolt at={[-0.2, -0.16, 0.16]} s={bolts * (Math.sin(t * 17) > 0 ? 1 : 0.6)} roll={0.2} /><Bolt at={[0.24, -0.18, 0.14]} s={bolts * (Math.sin(t * 13 + 1) > 0 ? 0.6 : 0.95)} roll={-0.25} /></> : null}</group>;
// who starts the quarrels? nose to nose under a private storm
const Quarrel: React.FC<ShotP> = ({ t, T }) => {
  const j = Math.sin(t * 21), k = pop(t, T.eg + 0.25), cam = shotAt(t, [{ at: 0, c: [0, 1.4, 0], h: 2.2, yaw: 0.2, pitch: 0.05 }, { at: T.eg, dur: 1.7, c: [0, 1.55, 0], h: 1.75, yaw: -0.06, pitch: 0.03 }]);
  const man = (s: 1 | -1): ToyPose => ({ lean: 0.2 + 0.02 * j * s, arms: [{ to: [-0.28, 1.22 + 0.05 * Math.sin(t * 9 + s), 0.3], pole: [-1, -0.5, -0.2] }, { to: [0.28, 1.22 - 0.05 * Math.sin(t * 9 + s), 0.3], pole: [1, -0.5, -0.2] }], head: { pitch: -0.12, yaw: 0.28 * s, roll: 0.05 * j }, face: { open: Math.sin(t * 9) * s > 0 ? 0.8 : 0.25, brow: -0.7, worry: -0.9, blush: 1 } });
  return (
    <Living view={cam} kind="eve">
      <Man at={[-0.52, 0, 0.1]} yaw={Math.PI / 2} look={{ ...WIFE, skin: "#F5AF92" }} pose={man(-1)} eyes={{ open: 0.72, yaw: 0.05 }} hands={[{ i: 0, dir: [-0.3, 0.4, 0.9], up: [0, 1, -0.4] }, { i: 1, dir: [0.3, 0.4, 0.9], up: [0, 1, -0.4] }]} /><Man at={[0.52, 0, 0.1]} yaw={-Math.PI / 2} look={{ ...HUSB, skin: "#EE9F80" }} pose={man(1)} eyes={{ open: 0.72, yaw: -0.05 }} hands={[{ i: 0, dir: [-0.3, 0.4, 0.9], up: [0, 1, -0.4] }, { i: 1, dir: [0.3, 0.4, 0.9], up: [0, 1, -0.4] }]} />
      <Storm at={[0, 2.16, 0.1]} s={0.95 * k} t={t} bolts={k} />
      <Cat at={[1.0, 0.48, -1.0]} t={t} s={1.3} yaw={-0.4} look={0.2} up={0.25} />
    </Living>
  );
};
const Shared: React.FC<{ at: V3; s?: number; kind: Kind; ov: number; gap?: number; shares?: [number, number]; t: number }> = ({ at, s = 1, kind, ov, gap = 0, shares = [53, 54], t }) => { const p = shares[0] + shares[1] - 100, d1 = shares[0] * 3.6, d2 = (shares[1] - p) * 3.6; return <group position={at} scale={s}><Stand /><Slice deg={d1 - 1} c={kind === "storm" ? "#4E6388" : HIS} kind={kind} yaw={-104.5} at={[gap, SH, 0]} /><Slice deg={d2 - 1} c={kind === "storm" ? "#8A7450" : HERS} kind={kind} yaw={-104.5 + d1} at={[-gap, SH, 0]} />{ov > 0.02 ? <group position={[0, SH + CH + 0.024 + 0.45 * fall(clamp01(ov)), 0]} rotation={[0, -105 * DEG, 0]}><Built g={sliceGeo(half(p * 3.6), PINK, "cake")} scale={[1.02, 0.8, 1.02]} mat={painted(0.42, { coat: 0.4, env: 0.6, emissive: PINK, glow: 0.15 })} /></group> : null}{kind === "storm" ? <><Bolt at={[-0.3, 0.52, 0.2]} s={0.4 + 0.1 * Math.sin(t * 15)} roll={0.3} /><Bolt at={[0.3, 0.56, 0.1]} s={0.42 + 0.1 * Math.sin(t * 12 + 2)} roll={-0.3} /></> : null}</group>; };
const livTable = () => build("fs-ltab", () => tableP(0, 0.25, 2.7, 1.1, 0.74, "#EFE4D0", "#CDBFA6"));
// the storm lands on the stand as a cake; and here, too, both take the larger half: "it was me"
const Blame: React.FC<ShotP> = ({ t, T }) => {
  const land = smooth((t - T.here + 0.05) / 0.55), me = smooth((t - T.avgB + 0.5) / 0.35), ov = clamp01((t - T.own + 0.1) / 0.5), cam = shotAt(t, [{ at: 0, c: [0, 1.42, 0], h: 2.1, yaw: 0.12, pitch: 0.16 }, { at: T.here, dur: 3.2, c: [0, 1.26, 0], h: 1.72, yaw: -0.08, pitch: 0.3 }]), nod = Math.sin(t * 5);
  const man = (s: -1 | 1): ToyPose => ({ ...claim(s, [-s * 0.3, 1.0, 0.36], me, { lean: 0.05, head: { pitch: 0.2 + 0.03 * nod, yaw: -s * 0.18, roll: s * 0.1 }, face: { smile: lerp(-0.5, 0.15, ov), brow: 0.6, worry: 0.8, blush: 1 } }) });
  return (
    <>
      <Living view={cam} kind="eve" sofa={false}>
        <Built g={livTable()} />
        <Man at={[-0.72, 0, -0.5]} yaw={0.3} look={WIFE} pose={man(-1)} eyes={{ pitch: ov > 0.5 ? 0.0 : -0.32, yaw: ov > 0.5 ? 0.45 : 0.05, open: 0.8 * blink(t) }} hands={claimHands(-1, [0.1, -0.2, 1], [0, 1, 0.2], "open")} /><Man at={[0.72, 0, -0.5]} yaw={-0.3} look={HUSB} pose={man(1)} eyes={{ pitch: ov > 0.5 ? 0.0 : -0.32, yaw: ov > 0.5 ? -0.45 : -0.05, open: 0.8 * blink(t, 2) }} hands={claimHands(1, [-0.1, -0.2, 1], [0, 1, 0.2], "open")} />
        {land < 0.98 ? <Storm at={[0, lerp(2.1, 1.05, land), lerp(0, 0.25, land)]} s={lerp(0.95, 0.75, land)} t={t} bolts={1 - land} /> : null}
        <group position={[0, 0, 0]}>{land > 0.84 ? <Shared at={[0, 0.74, 0.25]} s={1.05 * (0.55 + 0.45 * smooth((land - 0.84) / 0.16))} kind="storm" ov={ov} t={t} /> : <group position={[0, 0.74, 0.25]} scale={1.05}><Stand /></group>}</group>
      </Living>
      <Tag x={540} y={236} on={pop(t, T.avgB - 0.1)} size={56}>միջինում</Tag>
    </>
  );
};
const Medal: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot, s = 1 }) => <group position={at} rotation={rot} scale={s}>{[-1, 1].map((q) => <RBox key={q} at={[q * 0.035, 0.13, 0]} size={[0.05, 0.2, 0.012]} r={0.004} rot={[0, 0, q * 0.32]} mat={clay(q < 0 ? "#D7443E" : "#F8F1E3")} />)}<mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#F7C948", { rough: 0.26, metal: 0.42, env: 1.5, coat: 0.6 })} castShadow><cylinderGeometry args={[0.1, 0.1, 0.026, 44]} /></mesh><mesh position={[0, 0, 0.013]} material={metal("#C98F22")}><torusGeometry args={[0.078, 0.008, 8, 40]} /></mesh><mesh position={[0, 0, 0.014]} rotation={[0, 0, 0]} material={metal("#FFE08A")} castShadow><cylinderGeometry args={[0.001, 0.045, 0.012, 5]} /></mesh></group>;
// a medal holds on the good cake and slides off the bad one
const Medals: React.FC<ShotP> = ({ t, T }) => {
  const a = smooth((t - T.so - 0.15) / 0.45), b = smooth((t - T.selfP + 0.1) / 0.4), off = clamp01((t - T.thisB + 0.1) / 0.75), shr = smooth((t - T.no + 0.15) / 0.3);
  const cam = shotAt(t, [{ at: 0, c: [-0.62, 1.2, 0.1], h: 1.62, yaw: 0.2, pitch: 0.22 }, { at: T.so + 0.75, dur: 1.0, c: [0.6, 1.2, 0.1], h: 1.6, yaw: -0.1, pitch: 0.2 }, { at: T.thisB, dur: 0.9, c: [0.0, 1.22, 0.05], h: 2.25, yaw: 0.0, pitch: 0.16 }]);
  const XC = 0.72, zf = 0.06, y0 = 0.74 + 0.9 * 0.358 + 0.13, reach = (s: -1 | 1, y: number): V3 => wristTo([s * 0.66, 0, -0.47], -s * 0.12, [s < 0 ? -XC : XC - 0.2, y + 0.2, 0.02], [0, -0.35, 0.95]), shrug = (o: ToyPose): ToyPose => ({ ...o, arms: [{ to: [-0.34, 1.12, 0.24], pole: [-1, -0.7, -0.3] }, { to: [0.34, 1.12, 0.24], pole: [1, -0.7, -0.3] }] }), SHR: HandSpec[] = [{ i: 0, dir: [-0.7, 0.3, 0.65], up: [0.1, -1, 0.1] }, { i: 1, dir: [0.7, 0.3, 0.65], up: [-0.1, -1, 0.1] }];
  const wp: ToyPose = { lean: 0.2 * (1 - shr), arms: [{ to: [-0.12, 1.02, 0.36], pole: [-1, -0.5, -0.3] }, { to: reach(-1, lerp(1.4, y0, a)), pole: [1, -0.2, -0.2] }], head: { pitch: 0.12 * (1 - shr), roll: 0.06 }, face: { smile: lerp(1, 0.2, shr), brow: lerp(0.4, 0.9, shr), blush: 0.7 } }, hp: ToyPose = { lean: 0.2 * (1 - shr), arms: [{ to: reach(1, lerp(1.4, y0, b)), pole: [-1, -0.2, -0.2] }, { to: [0.14, 1.04, 0.34], pole: [1, -0.5, -0.3] }], head: { pitch: 0.12 * (1 - shr), roll: -0.06 }, face: { smile: off > 0.3 ? -0.3 : 0.8, brow: off > 0.3 ? 1 : 0.4, worry: off > 0.3 ? 0.4 : 0 } };
  const sl = smooth(off / 0.55), dr = clamp01((off - 0.5) / 0.4), m2: V3 = [XC - 0.2 + 0.03 * sl, lerp(lerp(1.4, y0, b), 1.17, sl) - (1.17 - 0.775) * dr * dr, zf + 0.62 * sl + 0.05 * dr];
  return (
    <>
      <Living view={cam} sofa={false}>
        <Built g={livTable()} />
        <Cake at={[-XC, 0.74, 0.25]} s={0.9} shares={[52, 48]} cols={[HIS, HERS]} /><Shared at={[XC, 0.74, 0.25]} s={0.9} kind="storm" ov={1} t={t} />
        <Man at={[-0.66, 0, -0.47]} yaw={0.12} look={WIFE} pose={shr > 0.3 ? shrug(wp) : wp} eyes={{ pitch: shr > 0.3 ? 0.02 : -0.3, yaw: shr > 0.3 ? 0 : -0.1, open: blink(t) }} hands={shr > 0.3 ? SHR : [{ i: 1, dir: [0, -0.35, 0.95], up: [0, 0.95, 0.35], pose: "fist" }]} /><Man at={[0.66, 0, -0.47]} yaw={-0.12} look={HUSB} pose={shr > 0.3 ? shrug(hp) : hp} eyes={{ pitch: shr > 0.3 ? 0.02 : -0.3, yaw: shr > 0.3 ? 0 : 0.1, open: blink(t, 2) }} hands={shr > 0.3 ? SHR : [{ i: 0, dir: [0, -0.35, 0.95], up: [0, 0.95, 0.35], pose: "fist" }]} />
        <Medal at={[-XC, lerp(1.4, y0, a), zf]} rot={[-0.12, 0, 0.1 * Math.sin(t * 6) * (1 - a)]} s={1.3} /><Medal at={m2} rot={[-0.12 + 0.6 * sl - (0.48 + Math.PI / 2) * dr, 0, 0.1 * Math.sin(t * 6) * (1 - b) + 0.5 * sl]} s={1.3} />
      </Living>
      <Tag x={540} y={236} on={pop(t, T.no - 0.15)} size={60}>միայն դա չէ</Tag>
    </>
  );
};

// ================================================================ why: memory (tagged as a possible explanation)
const Opened: React.FC<{ look: ToyLook; k: number; t: number; rise: number; eyes?: EyesP; smile?: number }> = ({ look, k, t, rise, eyes, smile = 0.6 }) => {
  const skin = clay(look.skin ?? "#F7CBA6", { rough: 0.55 }), hair = clay(look.hair ?? "#4A3428", { rough: 0.75 }), CUT = 0.74, ry = 0.2 * Math.cos(CUT) * 1.05, rr = 0.2 * Math.sin(CUT), ink = gloss("#2B2530");
  const g = (r: number, a: number, b: number, p0 = 0, pl = Math.PI * 2) => once(`fs-op${r}|${a}|${b}|${p0}`, () => new THREE.SphereGeometry(r, 48, 28, p0, pl, a, b));
  return (
    <group>
      <mesh geometry={g(0.2, CUT, Math.PI - CUT)} scale={[1, 1.05, 0.98]} material={skin} castShadow receiveShadow /><mesh geometry={g(0.192, CUT, Math.PI - CUT)} scale={[1, 1.05, 0.98]} material={clay("#B9606A", { side: THREE.BackSide, rough: 0.8 })} receiveShadow />
      <mesh position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.98, 1]} material={skin}><torusGeometry args={[rr - 0.002, 0.0075, 12, 60]} /></mesh>
      {[-1, 1].map((s) => <React.Fragment key={s}><Ball at={[s * 0.198, -0.01, 0]} r={[0.03, 0.045, 0.036]} mat={skin} /><Seg a={[s * 0.052, 0.122, 0.19]} b={[s * 0.118, 0.122, 0.166]} r={0.0085} mat={hair} shadow={false} /><Ball at={[s * 0.12, -0.05, 0.148]} r={[0.032, 0.02, 0.014]} mat={fade("#F0708A", 0.4)} shadow={false} /><Seg a={[s * 0.186, 0.1, -0.01]} b={[s * 0.186, -0.15, -0.05]} r={0.045} mat={hair} /></React.Fragment>)}
      <Ball at={[0, -0.028, 0.208]} r={[0.025, 0.022, 0.025]} mat={skin} /><mesh geometry={g(0.213, CUT + 0.02, 0.95, Math.PI - 0.3, Math.PI + 0.6)} material={clay(look.hair ?? "#4A3428", { rough: 0.75, side: THREE.DoubleSide })} castShadow /><Ball at={[0, -0.05, -0.1]} r={[0.21, 0.19, 0.13]} mat={hair} />
      <Tube name={`fs-opm${r10(smile)}`} pts={[-1, -0.6, -0.2, 0.2, 0.6, 1].map((q) => [q * 0.055, -0.104 + 0.026 * r10(smile) * q * q, 0.186 - 0.012 * q * q] as V3)} r={0.0085} mat={ink} />
      <Eyes skin={look.skin} {...eyes} />
      <group position={[0, ry, -rr]} rotation={[-2.0 * k, 0, 0]}><group position={[0, -ry, rr]}><mesh geometry={g(0.2, 0, CUT)} scale={[1, 1.05, 0.98]} material={clay("#E9A98A", { side: THREE.DoubleSide })} /><mesh geometry={g(0.216, 0, 0.92)} material={clay(look.hair ?? "#4A3428", { rough: 0.75, side: THREE.DoubleSide })} castShadow /><Seg a={[-0.13, 0.13, 0.115]} b={[0.05, 0.178, 0.11]} r={0.042} mat={hair} /></group></group>
      <group position={[0, lerp(-0.12, 0.085, rise), 0.0]}><BrainToy scale={0.235} pose={{ hop: 0.03 * Math.abs(Math.sin(t * 5)) * rise, arms: rise > 0.8 ? [[-0.52, 0.02, 0.2], [0.5, 0.48 + 0.07 * Math.sin(t * 9), 0.12]] : undefined, face: { smile: 1, brow: 0.6 } }} /></group>
    </group>
  );
};
const townGeo = () => build("fs-town", () => { const o: Part[] = [{ g: BX(40, 0.1, 30), c: "#9CC07F", at: [0, -6, -16] }]; for (let i = 0; i < 26; i++) { const x = -9 + 0.74 * i, z = -8 - 5 * random(`tz${i}`), h = 3.4 + 2.6 * random(`th${i}`), w = 1.3 + 0.7 * random(`tw${i}`), c = ["#E6AE9E", "#DB9583", "#EBBBA8", "#EAD2B4", "#C9D3DC"][i % 5]; o.push({ g: BX(w, h, 1.2), c, at: [x, h / 2 - 6, z] }, { g: BX(w + 0.12, 0.12, 1.3), c: "#B4604E", at: [x, h - 5.94, z] }); for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) o.push({ g: BX(0.2, 0.3, 0.05), c: "#6F93AE", at: [x - 0.42 + 0.42 * a, h - 6.5 - 0.62 * b, z + 0.6] }); }
  o.push({ g: BX(6, 0.09, 0.12, 0.03), c: "#F8F1E3", at: [0, 1.06, -0.75] }, { g: BX(6, 0.06, 0.1, 0.02), c: "#F8F1E3", at: [0, 0.16, -0.75] }, { g: BX(6, 0.1, 2.4), c: "#D9C3A5", at: [0, -0.06, 0.3] }); for (let i = 0; i < 30; i++) o.push({ g: CY(0.022, 0.86, 10), c: "#F8F1E3", at: [-2.9 + 0.2 * i, 0.6, -0.75] }); for (const x of [-1.05, 1.0]) { o.push({ g: BX(0.6, 0.2, 0.22, 0.03), c: "#C46A4A", at: [x, 1.2, -0.75] }); for (let i = 0; i < 9; i++) o.push({ g: RND(0.075, 12), c: i % 3 ? "#6FA54E" : ["#F2C230", "#FFFFFF", "#8A6FC2"][Math.floor(i / 3)], at: [x - 0.24 + 0.06 * i, 1.36 + 0.05 * (i % 2), -0.75 + 0.05 * (i % 3 - 1)] }); } return o; });
const HeadOpen: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.why.start - 0.35) / 0.6), rise = smooth((t - T.mem + 0.35) / 0.5), J = once("fs-wj", () => joints(PP.hips.p)), cam = shotAt(t, [{ at: 0, c: [0, 1.55, 0], h: 1.35, yaw: -0.35, pitch: 0.08 }, { at: T.why.start, dur: 1.6, c: [0, 1.66, 0], h: 0.86, yaw: 0.12, pitch: 0.26 }, { at: T.mem - 0.2, dur: 1.0, c: [0, 1.72, 0], h: 0.74, yaw: 0.02, pitch: 0.22 }]);
  return (
    <>
      <Stage view={cam} bg="#BFE2F2" area={1.4} at={[0, 1.5, 0]}><Sky c={["#E9F5F6", "#BFE2F2", "#7DB8E2"]} /><Built g={townGeo()} />
        <Built g={palBody("wife", "hips")} mat={painted(0.7)} /><group position={[J.head.x, J.head.y, J.head.z]}><Opened look={WIFE} k={k * (1 + 0.04 * Math.sin(t * 7))} t={t} rise={rise} eyes={{ pitch: 0.38 * k, yaw: 0.12 * Math.sin(t * 2), open: blink(t) }} smile={0.4 + 0.6 * rise} /></group>
      </Stage>
      <Tag x={540} y={236} on={pop(t, T.one - 0.2)} size={46}>հնարավոր բացատրություն</Tag>
    </>
  );
};
const Reel: React.FC<{ at: V3; c: string; s?: number; rot?: V3 }> = ({ at, c, s = 1, rot = [0, 0, 0] }) => s <= 0.02 ? null : <group position={at} rotation={rot} scale={s}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(c)} castShadow receiveShadow><cylinderGeometry args={[0.15, 0.15, 0.045, 44]} /></mesh>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.085 * Math.cos(i * 1.2566), 0.085 * Math.sin(i * 1.2566), 0]} rotation={[Math.PI / 2, 0, 0]} material={clay(INK)}><cylinderGeometry args={[0.032, 0.032, 0.048, 22]} /></mesh>)}<Ball at={[0, 0, 0.02]} r={[0.022, 0.022, 0.012]} mat={metal()} /></group>;
const ARCHW: Tone = { wall: "#5A4F86", low: "#4A4072", rail: "#7A6DB0", floor: "#8F74A8", line: "#7D6396" };
const archGeo = () => build("fs-arch", () => {
  const o = [...shell(ARCHW, 6)];
  for (const [x0, w] of [[-1.55, 2.3], [2.0, 1.7]] as const) { for (let r = 0; r < 9; r++) { const y = 0.12 + 0.52 * r; o.push({ g: BX(w, 0.05, 0.42, 0.01), c: "#A9764C", at: [x0, y, -1.42] }); if (x0 > 0 && r === 4) continue; for (let i = 0; i < w / 0.2 - 1; i++) if (random(`ar${x0}${r}${i}`) > 0.3) o.push({ g: CY(0.16, 0.045, 26), c: ["#8D84B8", "#A69ECB", "#776DA5", "#B9B2D8"][Math.floor(random(`ac${x0}${r}${i}`) * 4)], at: [x0 - w / 2 + 0.17 + i * 0.2, y + 0.19, -1.38], rot: [0, 0.0, Math.PI / 2 + 0.12] }); } for (const q of [-1, 1]) o.push({ g: BX(0.06, 4.7, 0.44, 0.01), c: "#8F5F3B", at: [x0 + (q * w) / 2, 2.35, -1.42] }); }
  o.push(...tableP(-0.62, 0.1, 1.7, 0.7, 0.5, "#C98F5E", "#A9764C"));
  return o;
});
const boxP = (c: string, w: number, h: number, d: number): Part[] => [{ g: BX(w, 0.03, d), c, at: [0, 0.015, 0] }, { g: BX(0.03, h, d, 0.008), c, at: [-w / 2, h / 2, 0] }, { g: BX(0.03, h, d, 0.008), c, at: [w / 2, h / 2, 0] }, { g: BX(w, h, 0.03, 0.008), c, at: [0, h / 2, d / 2] }, { g: BX(w, h, 0.03, 0.008), c, at: [0, h / 2, -d / 2] }];
// one's own reels jump out of the box by themselves; for the other's one has to climb
const Archive: React.FC<ShotP> = ({ t, T }) => {
  const go = smooth((t - T.than2 + 0.2) / 0.5), up = go > 0.5, cam = shotAt(t, [{ at: 0, c: [-0.55, 1.0, 0], h: 2.3, yaw: 0.25, pitch: 0.12 }, { at: T.mine, dur: 1.6, c: [-0.55, 0.98, 0], h: 2.0, yaw: 0.05, pitch: 0.1 }, { at: T.than2 - 0.15, dur: 0.6, c: [1.55, 2.05, -0.6], h: 2.2, yaw: -0.25, pitch: 0.02 }]);
  const bx: V3 = [-1.05, 0.5, 0.18], reach = Math.sin(t * 6), shelfY = 0.12 + 0.52 * 4;
  return (
    <>
      <Stage view={cam} bg={ARCHW.wall} from={50} ambient={0.78} light={2.3} area={3} at={[0.4, 1.2, -0.3]} keyDir={[-1.6, 4.6, 5.6]}>
        <Built g={archGeo()} />
        <group position={bx}><Built g={build("fs-ybox", () => boxP(HERS, 0.72, 0.3, 0.44))} /><Words at={[0, 0.15, 0.24]} h={0.2} max={1.02} color={INK}>իմ արածը</Words>{[-0.22, -0.1, 0.02, 0.14, 0.24].map((x, i) => <Reel key={i} at={[x, 0.3, -0.05]} c={HERS} rot={[0, 1.2, 0]} />)}</group>
        {[0, 1, 2, 3, 4].map((i) => { const a = T.mine + 0.1 + 0.36 * i, u = clamp01((t - a) / 0.62); if (u <= 0) return null; const e: V3 = [-0.44 + 0.03 * (i % 2), 0.7 + 0.055 * i, 0.3]; return u >= 1 && i < 5 ? (go < 0.4 ? <Reel key={i} at={[-0.46 + 0.02 * (i % 2), 0.53 + 0.05 * i, 0.3]} c={HERS} rot={[Math.PI / 2, 0, i]} s={1} /> : <Reel key={i} at={[-0.46 + 0.02 * (i % 2), 0.53 + 0.05 * i, 0.3]} c={HERS} rot={[Math.PI / 2, 0, i]} s={1} />) : <Reel key={i} at={[lerp(bx[0], e[0], u), lerp(0.95, e[1], u) + 0.75 * Math.sin(Math.PI * u), lerp(0.2, 0.3, u)]} c={HERS} rot={[u * 5, 0.6, u * 7]} s={1.05} />; })}
        {/* the ladder and the high shelf */}
        {[-0.2, 0.2].map((x) => <Seg key={x} a={[1.42 + x, 0, -0.52]} b={[1.42 + x, 2.5, -1.14]} r={0.026} mat={clay("#D8A76C")} />)}{Array.from({ length: 8 }, (_, i) => <Seg key={i} a={[1.22, 0.24 + 0.29 * i, -0.58 - 0.072 * i]} b={[1.62, 0.24 + 0.29 * i, -0.58 - 0.072 * i]} r={0.018} mat={clay("#C08F56")} />)}
        <group position={[2.18, shelfY + 0.03, -1.34]}><Built g={build("fs-bbox", () => boxP("#69A8E6", 0.78, 0.3, 0.38))} /><Words at={[0, 0.15, 0.205]} h={0.2} max={1.06} color={INK}>նրա արածը</Words><Reel at={[-0.12, 0.27, 0]} c="#69A8E6" rot={[0, 1.2, 0]} /><Reel at={[0.16, 0.26, 0]} c="#69A8E6" rot={[0, 1.2, 0.1]} />{[[-0.4, 0.42, -0.4, 0.16], [-0.4, 0.42, -0.12, 0.42], [-0.4, 0.42, -0.24, 0.27]].map(([a, b, c, d], i) => <Seg key={i} a={[a, b, 0.2]} b={[c, d, 0.2]} r={0.0035} mat={clay("#E9E6F5", { opacity: 0.7 })} shadow={false} />)}</group>
        <BrainToy at={up ? [1.42, lerp(0.6, 1.5, smooth((t - T.than2 - 0.05) / 0.5)) + 0.02 * reach, -0.62] : [0.02 + 0.5 * go, 0, 0.72]} yaw={up ? 0.5 : 0.05} scale={up ? 0.82 : 0.86} pose={up ? { roll: -0.14 + 0.04 * reach, arms: [[-0.42, -0.1, 0.2], [0.72 + 0.04 * reach, 0.4, 0.0]], face: { smile: -0.5, look: [0.9, 0.6], brow: 0.8, worry: 0.6 } } : { hop: 0.05 * Math.abs(Math.sin(t * 6)), arms: [[-0.52, 0.34 + 0.06 * reach, 0.2], [0.5, 0.34 - 0.06 * reach, 0.2]], face: { smile: 1, look: [-0.9, 0.5], brow: 0.6 } }} />
      </Stage>
      <Tag x={540} y={236} on={1} size={46}>հնարավոր բացատրություն</Tag>
    </>
  );
};
const PEN = (at: V3, tip: V3, c: string) => <Seg a={at} b={tip} r={0.011} r2={0.006} mat={clay(c)} />;
const Paper: React.FC<{ at: V3; n: number; c: string }> = ({ at, n, c }) => <group position={at} rotation={[-0.0, 0, 0]}><RBox at={[0, 0.006, 0]} size={[0.36, 0.012, 0.46]} r={0.003} mat={clay("#FFFFFF")} />{Array.from({ length: 7 }, (_, i) => i < n ? <RBox key={i} at={[0.02, 0.0135, -0.17 + 0.052 * i]} size={[0.25 - 0.05 * (i % 2), 0.003, 0.016]} r={0.001} mat={clay(c)} shadow={false} /> : null)}</group>;
// each writes down examples, a screen between them
const Write: React.FC<ShotP> = ({ t, T }) => {
  const wr = Math.sin(t * 15), n = (t - T.when) * 2.4, cam = shotAt(t, [{ at: 0, c: [0, 1.3, -0.1], h: 1.95, yaw: -0.38, pitch: 0.2 }, { at: T.when, dur: 2.6, c: [0, 1.32, -0.1], h: 1.62, yaw: 0.04, pitch: 0.2 }]), up = Math.sin(t * 2.1) > 0.1;
  const man = (s: number): ToyPose => { const th = s < 0 ? up : !up; return { hip: -0.335, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], lean: 0.16, arms: [{ to: [-0.18, 0.86, 0.38], pole: [-1, -0.3, -0.3] }, { to: th ? [0.12, 1.12, 0.26] : [0.1 + 0.02 * wr, 0.87, 0.42], pole: [1, -0.4, -0.2] }], head: { pitch: th ? -0.14 : 0.26, roll: th ? 0.12 * s : 0 }, face: { smile: th ? 0.2 : 0.6, brow: th ? 0.9 : 0.3 } }; };
  return (
    <Living view={cam} kind="lab" sofa={false}>
      {[-1, 1].map((s) => { const th = s < 0 ? up : !up, p = man(s); return <group key={s}><Chair at={[s * 0.66, 0, -0.52]} color="#8E7FB4" /><Man at={[s * 0.66, 0, -0.5]} look={s < 0 ? WIFE : HUSB} pose={p} eyes={{ pitch: th ? 0.38 : -0.34, yaw: th ? 0.3 * s : 0.05, open: blink(t, s) }} hands={[{ i: 0, dir: [0.2, -0.05, 1], up: [0, 1, 0], pose: "flat" }, th ? { i: 1, dir: [-0.4, 0.8, 0.1], up: [0.5, 0.3, 0.8], pose: "fist" } : { i: 1, dir: [-0.15, -0.25, 1], up: [0.3, 1, 0.2], pose: "fist" }]} />
        <Bubble at={[s * 0.62, 1.98, -0.45]} s={0.74 * (th ? 1 : 0)}><Magnet i={s < 0 ? [1, 0, 3][Math.floor(Math.max(0, t) * 0.33) % 3] : [2, 5, 14][Math.floor(Math.max(0, t) * 0.33) % 3]} at={[0, 0, 0]} s={1} r={0.17} /></Bubble></group>; })}
      <Built g={livTable()} />
      <RBox at={[0, 1.0, 0.2]} size={[0.05, 0.54, 0.86]} r={0.015} mat={clay("#A9764C")} />
      <Paper at={[-0.6, 0.74, 0.18]} n={n} c={HERS} /><Paper at={[0.72, 0.74, 0.18]} n={n - 0.4} c={HIS} />
      {[-1, 1].map((s) => ((s < 0 ? up : !up) ? <group key={s}>{PEN([s * 0.66 + 0.1, 1.12, -0.2], [s * 0.66 + 0.2, 1.3, -0.17], "#E0573F")}</group> : <group key={s}>{PEN([s * 0.66 + 0.1 + 0.02 * wr, 0.98, 0.1], [s * 0.66 + 0.05 + 0.02 * wr, 0.77, 0.16], "#E0573F")}</group>))}
      <Cat at={[-1.12, 0.74, 0.42]} t={t} s={1.05} yaw={0.7} look={-0.2} />
    </Living>
  );
};
const NOTE = { w: 0.42, h: 0.168 };
const noteMat = (i: number, c: string) => canvasMat(`fs-nt${i}${c}`, 256, 102, (g) => { g.fillStyle = c; g.beginPath(); g.roundRect(0, 0, 256, 102, 8); g.fill(); g.save(); g.translate(8, 5); g.scale(0.72, 0.72); g.fillStyle = "#FFFFFFB0"; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); drawInk(g, ICONS[i]); g.restore(); g.fillStyle = "#2E293399"; g.beginPath(); g.roundRect(112, 34, 118, 10, 5); g.roundRect(112, 58, 80, 10, 5); g.fill(); });
// the notes as two columns: 11 of one's own, 8 of the other's
const Notes: React.FC<ShotP> = ({ t, T }) => {
  const own = [1, 0, 3, 4, 7, 14, 8, 5, 6, 10, 12], his = [2, 12, 9, 5, 15, 13, 1, 11], Y0 = 0.76, a1 = (i: number) => lerp(T.eachW + 0.05, T.n11 + 0.1, i / 10), a2 = (i: number) => lerp(T.partner - 0.1, T.n8 - 0.05, i / 7);
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.5, 0], h: 2.3, yaw: 0.3, pitch: 0.04 }, { at: T.eachW, dur: 2.4, c: [-0.1, 1.54, 0], h: 2.45, yaw: 0.05, pitch: 0.03 }, { at: T.partner - 0.4, dur: 1.4, c: [0.24, 1.54, 0], h: 2.45, yaw: -0.12, pitch: 0.03 }]);
  const i1 = Math.max(0, Math.min(10, own.filter((_, i) => t > a1(i)).length)), i2 = his.filter((_, i) => t > a2(i)).length, second = t > T.partner - 0.35, n = second ? i2 : i1, ty = Y0 + NOTE.h * Math.min(second ? 7.5 : 10.5, n + 0.2), hand = Math.min(1.62, Math.max(0.98, ty)), wx = second ? lerp(-0.8, 1.24, smooth((t - T.partner + 0.35) / 0.4)) : -0.8, at0: V3 = [wx, 0, 0.0], yw = second ? -0.5 : 0.5, dirN: V3 = [second ? -0.95 : 0.95, 0.25, -0.1], wr: V3 = wristTo(at0, yw, [second ? 0.78 : -0.36, hand, -0.28], dirN);
  const note = (i: number, ic: number, x: number, a: number, c: string) => { const u = clamp01((t - a) / 0.22); return u <= 0 ? null : <group key={`${x}${i}`} position={[x, Y0 + NOTE.h * (i + 0.5), -0.33 + 0.5 * (1 - u)]} rotation={[0, 0, 0.03 * Math.sin(i * 3.1) + 0.6 * (1 - u)]}><RBox at={[0, 0, 0]} size={[NOTE.w, NOTE.h - 0.016, 0.012]} r={0.003} mat={clay(c)} /><mesh position={[0, 0, 0.0075]} scale={[NOTE.w, NOTE.h - 0.016, 1]} geometry={unit()} material={noteMat(ic, c)} /></group>; };
  const pose: ToyPose = { arms: [{ swing: 0.05, bend: 0.4 }, { to: wr, pole: [0.3, -1, 0.1] }], head: { yaw: 0.1, pitch: -0.25 * ((hand - 1.3) / 0.5) }, face: { smile: second ? 0.1 : 0.9, brow: second ? 0.7 : 0.4, worry: second ? 0.35 : 0 } };
  return (
    <>
      <Living view={cam} kind="lab" sofa={false}>
        <RBox at={[0.2, 1.6, -0.4]} size={[1.86, 2.44, 0.07]} r={0.03} mat={clay("#A9764C")} /><RBox at={[0.2, 1.6, -0.37]} size={[1.72, 2.3, 0.04]} r={0.01} mat={clay("#F3EBDA", { rough: 0.95 })} />{[-0.6, 1.0].map((x) => <Seg key={x} a={[x, 0.5, -0.45]} b={[x - 0.02, 0, -0.35]} r={0.03} mat={clay("#8F5F3B")} />)}
        <RBox at={[0.2, Y0 - 0.02, -0.34]} size={[1.6, 0.025, 0.03]} r={0.008} mat={clay(INK)} />
        <Built g={palHead("wife", "happy")} mat={painted(0.62)} at={[-0.18, Y0 - 0.17, -0.3]} scale={[0.62, 0.62, 0.4]} /><Built g={palHead("husb", second ? "wow" : "happy")} mat={painted(0.62)} at={[0.6, Y0 - 0.17, -0.3]} scale={[0.62, 0.62, 0.4]} />
        {own.map((ic, i) => note(i, ic, -0.18, a1(i), HERS))}{his.map((ic, i) => note(i, ic, 0.6, a2(i), "#6FA5DD"))}
        <Man at={at0} yaw={yw} look={WIFE} pose={second ? { ...pose, arms: [{ to: wr, pole: [-0.3, -1, 0.1] }, { to: [0.12, 1.38, 0.23], pole: [1, -0.7, 0] }] } : pose} eyes={{ yaw: second ? -0.35 : 0.35, pitch: 0.1, open: blink(t) }} hands={second ? [{ i: 0, dir: dirN, up: [0, 0.2, 1], pose: "flat" }, { i: 1, dir: [-0.4, 0.85, 0.1], up: [0.5, 0.2, 0.8] }] : [{ i: 1, dir: dirN, up: [0, 0.2, 1], pose: "flat" }]} />
      </Living>
      <Tag x={540} y={236} on={pop(t, T.own11 - 0.3) * (1 - ramp(t, T.partner - 0.25, 0.15))} size={56} bg="#FFE08A">իր արածից՝ մոտ 11</Tag>
      <Tag x={540} y={236} on={pop(t, T.partner - 0.05)} size={56} bg="#BFD9F5">կողակցի արածից՝ մոտ 8</Tag>
    </>
  );
};
// two researchers over the two cakes of the museum, with the teams as small figures round them
const RESA: ToyLook = { top: "#FFFFFF", legs: "#4A5578", hair: "#5A3A2A", style: "bun", logo: false }, RESB: ToyLook = { top: "#FFFFFF", legs: "#4A5578", hair: "#C9C3BC", style: "short", logo: false, skin: "#EDB98F" };
const figs = (n: string[], cx: number, r: number, t: number, wow: boolean) => n.map((w, i) => { const a = Math.PI * (1.12 + (0.76 * i) / Math.max(1, n.length - 1)); return <Pal key={w} who={w} s={0.25} pose={i % 2 ? "hips" : "proud"} mood={wow ? "laugh" : "happy"} at={[cx + Math.cos(a) * r, 0.775 + 0.012 * Math.abs(Math.sin(t * 5 + i)), 0.16 - Math.sin(a) * -r * 0.72]} yaw={0} />; });
const Why6: React.FC<ShotP> = ({ t, T }) => {
  const R = smooth((t - T.big + 0.25) / 0.5), cam = shotAt(t, [{ at: 0, c: [-0.3, 1.3, 0], h: 2.1, yaw: 0.25, pitch: 0.16 }, { at: T.res, dur: 1.8, c: [-0.15, 1.24, 0], h: 1.95, yaw: 0.05, pitch: 0.2 }, { at: T.big - 0.3, dur: 1.0, c: [0.42, 1.16, 0.1], h: 1.62, yaw: -0.14, pitch: 0.26 }]), nod = Math.sin(t * 4), LA = screenOf([-0.58, 0.72, 0.8], cam), LB = screenOf([0.76, 0.72, 0.8], cam);
  const pa: ToyPose = { lean: 0.1, arms: [{ to: [-0.14, 1.08, 0.28], pole: [-1, -0.6, -0.2] }, { to: [0.12, lerp(1.28, 1.36, R), 0.38], pole: [1, -0.6, 0] }], head: { pitch: 0.14, yaw: 0.3 * R, roll: 0.03 * nod }, face: { smile: 0.5, brow: 0.6, open: R < 0.5 && Math.sin(t * 11) > 0 ? 0.35 : 0 } }, pb: ToyPose = { lean: 0.16, arms: [{ to: [-0.26, 1.2 + 0.02 * nod, 0.36], pole: [-1, -0.5, 0] }, { to: [0.18, 0.98, 0.32], pole: [1, -0.5, -0.2] }], head: { pitch: 0.2, yaw: -0.15 }, face: { smile: 0.4, brow: 0.8, open: R > 0.5 && Math.sin(t * 11) > 0 ? 0.4 : 0 } };
  return (
    <>
      <Hall view={cam} area={2.4}>
        <Built g={build("fs-long2", () => tableP(0.1, 0.2, 3.0, 1.2, 0.74, "#5F7FA8", "#4C6788"))} /><RBox at={[0.1, 0.758, 0.2]} size={[2.7, 0.034, 1.02]} r={0.012} mat={clay("#F3EEE4")} />
        <Man at={[-0.52, 0, -0.66]} yaw={0.1} look={RESA} pose={pa} eyes={{ pitch: -0.3, yaw: 0.15, open: blink(t) }} onHead={<Glasses />} onTorso={<CoatFront shirt="#8FB7A6" />} hands={[{ i: 1, dir: [-0.05, -0.5, 0.9], up: [0, 0.9, 0.4], pose: "point" }]}><CoatSkirt /></Man>
        <Man at={[0.86, 0, -0.66]} yaw={-0.1} look={RESB} pose={pb} eyes={{ pitch: -0.32, yaw: -0.15, open: blink(t, 2) }} onHead={<Glasses />} onTorso={<CoatFront shirt="#5F8FC2" />} hands={[{ i: 0, dir: [0.1, -0.5, 0.9], up: [0, 0.9, 0.4], pose: "point" }]}><CoatSkirt /></Man>
        <Cake at={[-0.58, 0.775, 0.22]} s={0.56 * (1 + 0.04 * bump(t, T.res + 0.2, 0.5))} shares={S3} cols={T3.map((w) => WHO[w].top!)} start={-100} /><Cake at={[0.76, 0.775, 0.22]} s={0.56 * (1 + 0.14 * R)} shares={S6} cols={T6.map((w) => WHO[w].top!)} start={-118} />
        {figs(T3, -0.58, 0.5, t, false)}{figs(T6, 0.76, 0.55, t, true)}
      </Hall>
      <Tag x={540} y={236} on={pop(t, T.res + 0.05)} size={41}>հետազոտողների բացատրությամբ</Tag>
      <Tag x={LA.x} y={Math.min(1030, LA.y + 34)} on={pop(t, T.res + 0.5) * (1 - R)} size={46} bg="#FBC3D5">104%</Tag><Tag x={LB.x} y={Math.min(1036, LB.y + 36)} on={pop(t, T.larger - 0.2)} size={54} bg="#FBC3D5">մոտ 114%</Tag>
    </>
  );
};
const beamM = (c: string, o: number) => once(`fs-bm${c}|${o}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
// one's own headlamp lights one's own hand; five others work as hard in the dark
const InDark: React.FC<ShotP> = ({ t, T }) => {
  const q = 0.5 + 0.5 * Math.sin(t * 7), seen = smooth((t - T.more + 0.05) / 1.1), cam = shotAt(t, [{ at: 0, c: [0, 1.4, 0], h: 1.35, yaw: 0.45, pitch: 0.06 }, { at: T.more - 0.05, dur: 1.5, c: [0, 1.3, 0], h: 2.75, yaw: 0.12, pitch: 0.12 }]);
  const p: ToyPose = { lean: 0.08, hip: -0.02 * q, arms: [{ to: [-0.24, 1.0, 0.16], pole: [-1, -0.2, -0.6] }, { to: [0.14, 1.12, 0.36], pole: [1, -0.7, -0.2] }], head: { pitch: 0.34 }, face: { smile: 0.8, brow: 0.5, blush: 0.8 } }, c = wrists(p, [0, 0, 0], 0)[1].c, at: V3 = [c[0] - 0.045, c[1], c[2] + 0.06], hp: V3 = [0, 1.7, 0.24], d = new THREE.Vector3(at[0] - hp[0], at[1] - hp[1] - 0.05, at[2] - hp[2] + 0.05), L = d.length() * 1.35, qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
  const X: [number, number, string][] = [[-1.42, -0.2, "v5"], [-0.78, -0.62, "v8"], [0.02, -1.0, "v3"], [0.8, -0.6, "v7"], [1.44, -0.15, "v1"]];
  return (
    <>
      <Stage view={cam} bg="#1B1E3C" night={1} light={lerp(0.12, 0.36, seen)} ambient={lerp(0.12, 0.26, seen)} keyColor="#8FA6FF" area={3}>
        <Built g={hallGeo()} />
        <Man at={[0, 0, 0.1]} look={HERO} pose={p} eyes={{ pitch: -0.4, open: 0.9 * blink(t) }} hands={[GRIPH, { i: 0, dir: [0.2, -0.5, 0.5], up: [-1, 0.2, 0.2] }]} onHead={<><mesh rotation={[Math.PI / 2 - 0.12, 0, 0]} position={[0, 0.12, 0]} material={clay("#E0503F")}><torusGeometry args={[0.2, 0.018, 10, 44]} /></mesh><RBox at={[0, 0.135, 0.21]} size={[0.08, 0.06, 0.05]} r={0.014} mat={clay("#3B3642")} /><Ball at={[0, 0.135, 0.24]} r={[0.027, 0.027, 0.012]} mat={clay("#FFFBE6", { emissive: "#FFF3C0", glow: 2 })} shadow={false} /></>}>
          <Grip at={at} q={q} /><mesh position={[hp[0] + (d.x / d.length()) * L * 0.5, hp[1] + 0.04 + (d.y / d.length()) * L * 0.5, hp[2] + (d.z / d.length()) * L * 0.5]} quaternion={qq} scale={[1, L, 1]} material={beamM("#FFE9A8", 0.2)}><cylinderGeometry args={[0.03, 0.2, 1, 40, 1, true]} /></mesh>
        </Man>
        <pointLight position={[0.06, 1.32, 0.92]} intensity={0.85} distance={1.3} decay={1.4} color="#FFE3A0" />
        {X.map(([x, z, w], i) => { const g = Math.sin(t * (8 + i) + i * 2) > 0, wave = t > T.missed - 0.1 && i % 2 === 0; return <Pal key={w} who={w} pose={wave ? "up" : g ? "gripB" : "gripA"} mood={wave ? "wow" : "strain"} at={[x, wave ? 0.05 * Math.abs(Math.sin(t * 8 + i)) : 0, z]} yaw={-0.22 * x} hr={g ? 0.05 : -0.04} />; })}
      </Stage>
      <Tag x={540} y={236} on={pop(t, T.more + 0.1)} size={56}>ուրիշների արածը</Tag>
    </>
  );
};
// the book opens, and a system of one sun pops up: me
const Ego: React.FC<ShotP> = ({ t, T }) => {
  const op = smooth((t - T.book - 0.25) / 0.8), up = pop(t, T.ego - 0.35), g = smooth((t - T.ego + 0.35) / 0.7), cam = shotAt(t, [{ at: 0, c: [0.22, 0.74, 0], h: 2.05, yaw: -0.25, pitch: 0.7 }, { at: T.dean, dur: 1.2, c: [0.24, 0.74, 0], h: 1.8, yaw: -0.06, pitch: 0.62 }, { at: T.book + 0.1, dur: 1.4, c: [0, 1.36, 0], h: 2.35, yaw: 0.05, pitch: 0.3 }]);
  const W2 = 0.86, H2 = 1.16, orb = (r: number, sp: number, ph: number): V3 => { const a = t * sp + ph; return [Math.cos(a) * r, 0.05 * Math.sin(a * 2), Math.sin(a) * r * 0.86]; };
  const page = (x: number) => <group position={[x, 0.75, 0]}><RBox at={[0, 0, 0]} size={[W2 - 0.04, 0.06, H2 - 0.06]} r={0.02} mat={clay("#FFF8EA", { rough: 0.9 })} />{Array.from({ length: 9 }, (_, i) => <RBox key={i} at={[0, 0.0315, -0.44 + 0.1 * i]} size={[0.6 - 0.12 * ((i * 3) % 4 === 0 ? 1 : 0), 0.002, 0.018]} r={0.0008} mat={clay("#CFC6BC")} shadow={false} />)}</group>;
  const items: [number, number, number, React.ReactNode][] = [
    [0.62, 1.3, 0, <group key="a" scale={0.8} rotation={[0.5, t, 0]}><Lathe at={[0, 0, 0]} name="fs-pan" pts={[[0, 0], [0.19, 0], [0.225, 0.05], [0.235, 0.052], [0.2, 0.012], [0, 0.012]]} mat={clay("#3B3642")} /><Ball at={[0, 0.03, 0]} r={[0.13, 0.016, 0.12]} mat={gloss("#FFFFFF")} /><Ball at={[0, 0.045, 0]} r={[0.05, 0.03, 0.05]} mat={gloss("#FFB020")} /></group>],
    [0.62, 1.3, 3.2, <Bag key="b" at={[0, 0.12, 0]} s={0.62} roll={0.2 * Math.sin(t * 2)} />],
    [0.92, 0.85, 1.4, <Pal key="c" who="husb" pose="up" mood="wow" s={0.36} at={[0, -0.3, 0]} />], [0.92, 0.85, 3.5, <Pal key="d" who="c" pose="up" mood="laugh" s={0.36} at={[0, -0.3, 0]} />], [0.92, 0.85, 5.5, <Pal key="e" who="v1" pose="look" mood="wow" s={0.36} at={[0, -0.3, 0]} />],
    [1.2, 0.6, 0.6, <group key="f" scale={0.7} rotation={[1.0, t * 1.3, 0]}><Lathe at={[0, 0, 0]} name="fs-plate" pts={[[0, 0], [0.12, 0], [0.21, 0.03], [0.22, 0.038], [0.12, 0.012], [0, 0.012]]} mat={gloss("#FFFFFF")} /></group>], [1.2, 0.6, 3.6, <Cat key="g" at={[0, -0.14, 0]} t={t} s={0.95} />],
  ];
  return (
    <>
      <Stage view={cam} bg="#2C2F5E" night={0.55} light={1.75} ambient={0.62} area={2.6} at={[0, 0.9, 0]} keyColor="#FFE8C8">
        <RBox at={[0, 3, -2.6]} size={[14, 9, 0.1]} r={0.02} mat={clay("#34386E", { rough: 0.95 })} /><RBox at={[0, 0.66, 0]} size={[5, 0.08, 2.6]} r={0.03} mat={clay("#8F5F3B", { rough: 0.5, coat: 0.3 })} />
        <Swarm shadow={false} mat={clay("#FFF6D6", { emissive: "#FFF0C0", glow: 1 })} pts={Array.from({ length: 46 }, (_, i) => ({ p: [-3.6 + 7.2 * random(`ex${i}`), 1.2 + 3.6 * random(`ey${i}`), -2.5] as V3, r: g * (0.012 + 0.014 * Math.abs(Math.sin(t * 1.6 + i * 2))) }))} />
        <BrainToy at={[1.12, 0.7, 0.4]} yaw={-0.55} scale={0.52} pose={{ hop: 0.04 * Math.abs(Math.sin(t * 5)) * (op > 0.5 ? 1 : 0.3), arms: [[-0.6, lerp(-0.05, 0.55, op), 0.2], [0.5, lerp(-0.1, 0.5, op), 0.16]], face: { smile: 1, look: [-0.8, lerp(-0.4, 0.9, op)], brow: 0.8 } }} />
        <group position={[-1.22, 0.7, 0.5]}><mesh position={[0, 0.09, 0]} material={gloss("#3F7FC4")} castShadow><cylinderGeometry args={[0.085, 0.07, 0.18, 36]} /></mesh><mesh position={[0, 0.176, 0]} material={clay("#5B3A26")}><cylinderGeometry args={[0.074, 0.074, 0.01, 30]} /></mesh><mesh position={[0.1, 0.09, 0]} material={gloss("#3F7FC4")}><torusGeometry args={[0.05, 0.014, 10, 26]} /></mesh></group><Soft color="#FFFFFF" pts={vapour(t, 6, "eg2", [-1.22, 0.94, 0.5], [0.06, 0.02, 0.05], 0.35, 0.05, 0.4)} />
        <group position={[lerp(-W2 / 2, 0, op), 0, 0.05]}>
          <RBox at={[W2 / 2, 0.715, 0]} size={[W2, 0.03, H2]} r={0.01} mat={clay("#E2703A", { rough: 0.5 })} />{page(W2 / 2 - 0.01)}
          <group position={[0, 0.79 - 0.06 * op, 0]} rotation={[0, 0, Math.PI * op]}><group position={[W2 / 2, 0, 0]}><RBox at={[0, 0, 0]} size={[W2, 0.03, H2]} r={0.01} mat={clay("#E2703A", { rough: 0.5 })} />
            {op < 0.5 ? <><Words at={[0, 0.0165, -0.36]} rot={[-Math.PI / 2, 0, 0]} h={0.15} max={0.74} color="#FFFFFF">Դին Բըրնեթ</Words><Words at={[0, 0.0165, 0.28]} rot={[-Math.PI / 2, 0, 0]} h={0.2} max={0.72} color="#FFE9B0">Ապուշ</Words><Words at={[0, 0.0165, 0.43]} rot={[-Math.PI / 2, 0, 0]} h={0.2} max={0.72} color="#FFE9B0">ուղեղը</Words><group position={[0, 0.03, -0.04]} rotation={[-Math.PI / 2, 0, 0]} scale={0.5}>{([[-0.2, 0.02, 0.15], [0.2, 0.02, 0.15], [0, 0.12, 0.19], [-0.12, -0.08, 0.15], [0.12, -0.08, 0.15], [-0.13, 0.14, 0.14], [0.13, 0.14, 0.14]] as V3[]).map(([x, y, r], i) => <Ball key={i} at={[x, y, 0]} r={[r, r, 0.05]} mat={clay("#F59DB8", { rough: 0.5 })} />)}</group></> : <group position={[-0.01, -0.045, 0]}><RBox at={[0, 0, 0]} size={[W2 - 0.04, 0.06, H2 - 0.06]} r={0.02} mat={clay("#FFF8EA", { rough: 0.9 })} /></group>}</group></group>
        </group>
        {up > 0.02 ? <group position={[0, 0.78 + 0.62 * g, 0]} scale={1.12 * Math.min(1.06, up)}>
          {[0.62, 0.92, 1.2].map((r) => <mesh key={r} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.86, 1]} material={clay("#FFE9A8", { emissive: "#FFDE80", glow: 0.5 })}><torusGeometry args={[r, 0.0065, 8, 110]} /></mesh>)}
          <group rotation={[0, 0, 0.12 * Math.sin(t)]}>{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + t * 0.4; return <Seg key={i} a={[Math.cos(a) * 0.4, 0.28 + Math.sin(a) * 0.4, -0.12]} b={[Math.cos(a) * (0.5 + 0.05 * (i % 2)), 0.28 + Math.sin(a) * (0.5 + 0.05 * (i % 2)), -0.12]} r={0.022} mat={clay("#FFC72E", { emissive: "#FFB300", glow: 0.7 })} />; })}<mesh position={[0, 0.28, -0.14]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFD54A", { emissive: "#FFB300", glow: 0.55 })}><cylinderGeometry args={[0.36, 0.36, 0.03, 60]} /></mesh></group>
          <Pal who="hero" pose="hips" mood="proud" s={0.5} at={[0, -0.24, 0]} />
          {items.map(([r, sp, ph, el], i) => <group key={i} position={orb(r, sp, ph)}>{el}</group>)}
        </group> : null}
      </Stage>
      <Tag x={540} y={228} on={pop(t, T.ego - 0.1)} size={62} bg="#FFD43B">եսակենտրոն շեղում</Tag>
      <Tag x={540} y={338} on={pop(t, T.bias)} size={38}>egocentric bias</Tag>
    </>
  );
};
// one evening, two films: what each saw from where they stood
const FilmHers: React.FC<{ t: number }> = ({ t }) => { const rub = Math.sin(t * 7); return (
  <><Built g={kitGeo()} />
    <group position={[0, 0, -0.95]} scale={[1, 1, 1]}><RBox at={[0, 0.9, 0.1]} size={[1.3, 0.05, 0.7]} r={0.02} mat={metal("#DCE2E8")} /><group position={[0, 0.94, 0.06]}><Swarm pts={foamPts(t)} mat={clay("#FFFFFF", { rough: 0.35, coat: 0.5 })} /></group>
      <group position={[0.02 * rub, 1.16, 0.16]} rotation={[1.0, 0, 0.1 * rub]}><Lathe at={[0, 0, 0]} name="fs-plate" pts={[[0, 0], [0.12, 0], [0.21, 0.03], [0.22, 0.038], [0.12, 0.012], [0, 0.012]]} mat={gloss("#FFFFFF")} /><mesh position={[0, 0.024, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#6FA9CF")}><torusGeometry args={[0.18, 0.006, 8, 50]} /></mesh></group>
      {[-1, 1].map((s) => { const w: V3 = [s * 0.27 + 0.02 * rub, 1.08, 0.34]; return <group key={s}><Seg a={[s * 0.5, 0.86, 0.95]} b={w} r={0.07} r2={0.052} mat={clay(HERS, { rough: 0.8 })} /><Hand at={w} q={aimHand([-s * 0.55, 0.35, -0.75], [s * 0.2, 0.8, 0.5])} th={s < 0 ? -1 : 1} pose="open" scale={1.25} /></group>; })}</group>
    {/* he passes at the edge of her picture, with a bag */}<group position={[0.64 - 0.1 * Math.sin(t * 0.9), 0.03 * Math.abs(Math.sin(t * 5)), -0.86]}><Pal who="husb" pose="walk" mood="flat" yaw={-1.5} s={0.98}><Bag at={[-0.2, 1.0, 0.3]} s={0.7} /></Pal></group></>
); };
const FilmHis: React.FC<{ t: number }> = ({ t }) => { const sw = Math.sin(t * 5); return (
  <><Built g={yardGeo()} />
    <group position={[0.25, 0, -0.55]}><RBox at={[0, 0.5, 0]} size={[0.84, 0.92, 0.62]} r={0.06} mat={clay("#4E8F6A", { rough: 0.5 })} /><RBox at={[0, 0.97, 0]} size={[0.74, 0.02, 0.5]} r={0.005} mat={clay("#2B3A33")} /><group position={[0, 0.98, -0.3]} rotation={[-1.15, 0, 0]}><RBox at={[0, 0, 0.32]} size={[0.88, 0.07, 0.68]} r={0.03} mat={clay("#3E7A58")} /></group></group>
    <Bag at={[0.2, 1.36 + 0.03 * sw, -0.18]} s={0.92} roll={0.08 * sw} />
    {[-1, 1].map((s) => { const w: V3 = [0.2 + s * 0.13, 1.3 + 0.03 * sw, 0.0]; return <group key={s}><Seg a={[s * 0.5 + 0.1, 0.98, 0.7]} b={w} r={0.07} r2={0.052} mat={clay(HIS, { rough: 0.8 })} /><Hand at={w} q={aimHand([-s * 0.4, 0.25, -0.9], [s * 0.3, 0.9, 0.3])} th={s < 0 ? -1 : 1} pose="fist" scale={1.25} /></group>; })}
    {/* she, behind the kitchen window */}<group position={[-1.32, 2.12, -1.46]}><Built g={palHead("wife", "happy")} mat={painted(0.62)} scale={[1.05, 1.05, 0.5]} rot={[0, 0.5, 0]} /><RBox at={[0, -0.32, -0.02]} size={[0.44, 0.24, 0.1]} r={0.05} mat={clay(HERS)} /></group></>
); };
const Films: React.FC<ShotP> = ({ t, T }) => {
  const hand = smooth((t - T.nolie - 0.0) / 0.4), look = smooth((t - T.sincere + 0.1) / 0.4), cam = shotAt(t, [{ at: 0, c: [0, 1.56, -0.7], h: 2.2, yaw: 0.14, pitch: 0.05 }, { at: T.said - 0.2, dur: 3.6, c: [0, 1.5, -0.7], h: 1.85, yaw: -0.05, pitch: 0.04 }]), br = Math.sin(t * 2.4);
  const man = (s: number): ToyPose => ({ hip: -0.4, feet: [{ p: [-0.12, 0, 0.42] }, { p: [0.12, 0, 0.42] }], lean: -0.04, arms: [{ to: [-0.16, 0.6, 0.3], pole: [-1, -0.4, -0.3] }, { to: [lerp(0.16, 0.2, hand), lerp(0.6, 0.72, hand) + 0.0, lerp(0.3, 0.2, hand)], pole: [1, -0.6, -0.1] }], head: { roll: s * 0.05 + 0.02 * br, pitch: -0.08, yaw: -s * 0.1 * look }, face: { smile: 0.9, brow: 0.5, blush: 0.8 } });
  return (
    <>
      <Living view={cam} area={2.2}>
        <Man at={[-0.52, 0, -1.0]} look={WIFE} pose={man(-1)} eyes={{ pitch: lerp(0.35, 0.02, look), yaw: lerp(-0.1, 0, look), open: blink(t) }} hands={[{ i: 0, dir: [0.3, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }, hand > 0.5 ? CHEST : { i: 1, dir: [-0.3, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }]} />
        <Man at={[0.52, 0, -1.0]} look={HUSB} pose={man(1)} eyes={{ pitch: lerp(0.35, 0.02, look), yaw: lerp(0.1, 0, look), open: blink(t, 2) }} hands={[{ i: 0, dir: [0.3, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }, hand > 0.5 ? CHEST : { i: 1, dir: [-0.3, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }]} />
      </Living>
      {([[HERS, 296, 1], [HIS, 784, -1]] as const).map(([c, x, s], i) => { const k = pop(t, T.said - 0.1 + 0.3 * i); return <React.Fragment key={i}>{[[0, 726, 15], [s * 6, 682, 23]].map(([dx, y, r], j) => <div key={j} style={{ position: "absolute", left: x + dx - r + s * 40, top: y + 8 - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "#FFFFFF", border: `5px solid ${c}`, opacity: clamp01(k) }} />)}
        <Peep x={x} y={424} w={452} h={384} on={k} line={c} border={12} bg={i ? "#C7715A" : KIT.wall} view={i ? { pos: [-0.12, 1.78, 1.25], look: [-0.3, 1.34, -0.6], fov: 56 } : { pos: [0, 1.62, 0.32], look: [0.12, 1.2, -1.1], fov: 54 }} at={[0, 1, -0.6]} area={2} light={2.1}>{i ? <FilmHis t={t} /> : <FilmHers t={t} />}</Peep></React.Fragment>; })}
    </>
  );
};

// ================================================================ pointer: a witness and the tapes, a fish that grows, the long video
const HEAR: Tone = { wall: "#8E6B4E", low: "#77563C", rail: "#A9845F", floor: "#7C8A78", line: "#6F7D6C" };
const hearGeo = () => build("fs-hear", () => { const o = shell(HEAR, 5); for (let i = 0; i < 11; i++) o.push({ g: BX(0.94, 1.7, 0.04, 0.01), c: "#9A7656", at: [-5 + i, 2.0, -1.69] }, { g: BX(0.76, 1.5, 0.05, 0.01), c: "#85634A", at: [-5 + i, 2.0, -1.68] }); o.push({ g: BX(3.0, 0.68, 0.9, 0.02), c: "#2E6B52", at: [0, 0.36, 0.3] }, { g: BX(3.1, 0.06, 1.0, 0.02), c: "#3B7F62", at: [0, 0.73, 0.3] }); for (const x of [-2.2, 2.2]) o.push({ g: CY(0.2, 3.6, 24, 0.17), c: "#EFE6D6", at: [x, 1.8, -1.4] }, { g: BX(0.52, 0.2, 0.52, 0.02), c: "#EFE6D6", at: [x, 0.1, -1.4] }, { g: BX(0.52, 0.2, 0.52, 0.02), c: "#EFE6D6", at: [x, 3.6, -1.4] }); return o; });
const Mic: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => <group position={at} rotation={[0, yaw, 0]}><mesh position={[0, 0.012, 0]} material={clay(INK)} castShadow><cylinderGeometry args={[0.07, 0.08, 0.025, 30]} /></mesh><Tube name="fs-mic" pts={[[0, 0.02, 0], [0, 0.16, 0.01], [0, 0.28, -0.05], [0, 0.34, -0.12]]} r={0.009} mat={metal()} /><Seg a={[0, 0.335, -0.11]} b={[0, 0.365, -0.17]} r={0.03} mat={clay("#2B2530", { rough: 0.9 })} /></group>;
const SUIT: ToyLook = { top: "#3F4A6B", legs: "#343B55", hair: "#8A5A35", style: "short", logo: false, shoes: "#2B2530" };
const Witness: React.FC<ShotP> = ({ t, T }) => {
  const talk = Math.sin(t * 13) > -0.2 && t > T.check, cam = shotAt(t, [{ at: 0, c: [0, 1.35, 0], h: 2.35, yaw: -0.3, pitch: 0.06 }, { at: T.point.start, dur: 2.9, c: [0, 1.4, 0], h: 1.7, yaw: 0.05, pitch: 0.08 }]), h = 0.02 * Math.sin(t * 3);
  return (
    <>
      <Stage view={cam} bg={HEAR.wall} from={70} light={2.3}>
        <Built g={hearGeo()} />
        <Man at={[0, 0, -0.42]} look={SUIT} pose={{ arms: [{ to: [-0.34, 1.46 + h, 0.12], pole: [-1, -0.8, -0.1] }, { to: [0.16, 0.86, 0.36], pole: [1, -0.4, -0.2] }], head: { roll: 0.03 * Math.sin(t * 2), pitch: 0.02 }, face: { smile: 0.3, open: talk ? 0.5 : 0, brow: 0.5 } }} eyes={{ yaw: 0.25 * Math.sin(t * 1.4), open: blink(t) }} onHead={<Glasses />} onTorso={<><RBox at={[0, 0.34, 0.145]} size={[0.12, 0.26, 0.05]} r={0.015} rot={[-0.05, 0, 0]} mat={clay("#FFFFFF")} /><RBox at={[0, 0.3, 0.172]} size={[0.042, 0.22, 0.02]} r={0.008} rot={[-0.05, 0, 0]} mat={clay("#C9503F")} />{[-1, 1].map((s) => <RBox key={s} at={[s * 0.075, 0.33, 0.16]} size={[0.055, 0.28, 0.03]} r={0.01} rot={[-0.05, 0, s * 0.2]} mat={clay("#34405F")} />)}</>} hands={[{ i: 0, dir: [-0.05, 1, 0.05], up: [0, 0.05, -1], pose: "flat" }, { i: 1, dir: [-0.3, -0.2, 1], up: [0, 1, 0.2], pose: "flat" }]} />
        {["v5", "v8", "v6", "v4"].map((w, i) => <Pal key={w} who={w} at={[-1.25 + 0.82 * i, -0.86, 1.9 + 0.2 * (i % 2)]} yaw={Math.PI + 0.25 * (1.5 - i) * -0.4} hr={0.05 * Math.sin(t * 1.3 + i * 2)} />)}
        <Bubble at={[0.66, 1.98, -0.5]} s={0.9 * pop(t, T.secret - 0.85)}><Pal who="v1" pose="give" at={[-0.14, -0.17, 0]} s={0.17} yaw={1.4} /><Pal who="v3" pose="give" at={[0.14, -0.17, 0]} s={0.17} yaw={-1.4} mood="laugh" /></Bubble>
        <Mic at={[-0.2, 0.76, 0.32]} yaw={0.35} /><Mic at={[0.02, 0.76, 0.36]} /><Mic at={[0.24, 0.76, 0.32]} yaw={-0.35} />
        <RBox at={[-1.12, 0.785, 0.2]} size={[0.32, 0.05, 0.42]} r={0.01} rot={[0, 0.2, 0]} mat={clay("#FFFFFF")} /><group position={[0.68, 0.76, 0.36]}><Lathe at={[0, 0, 0]} name="fs-glass" pts={[[0, 0], [0.045, 0], [0.052, 0.13], [0.046, 0.13], [0.04, 0.012], [0, 0.012]]} mat={clay("#D6EEF9", { opacity: 0.55, rough: 0.05, coat: 1 })} /></group>
      </Stage>
      <Tag x={540} y={236} on={pop(t, T.nixon - 0.1)} size={48}>նկարազարդում</Tag>
    </>
  );
};
// under the desk a tape recorder turns
const Tapes: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.25, 0.3], h: 1.7, yaw: 0.1, pitch: 0.12 }, { at: T.secret - 0.25, dur: 0.7, c: [0, 0.42, 0.3], h: 1.25, yaw: -0.12, pitch: 0.02 }, { at: T.tapes, dur: 1.4, c: [0.08, 0.4, 0.3], h: 1.18, yaw: 0.06, pitch: 0.05 }]), sp = t * 4.2, lev = (i: number) => 0.4 + 0.6 * Math.abs(Math.sin(t * (7 + i) + i));
  const wheel = (x: number, r: number) => <group position={[x, 0.17, 0.02]} rotation={[0, 0, -sp]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#6B4A35", { rough: 0.4 })} castShadow><cylinderGeometry args={[r, r, 0.03, 48]} /></mesh><mesh position={[0, 0, 0.018]} material={metal("#DDE3E9", { rough: 0.25 })}><torusGeometry args={[r * 0.93, 0.008, 8, 50]} /></mesh>{[0, 1, 2].map((i) => <RBox key={i} at={[0.075 * Math.cos(i * 2.094), 0.075 * Math.sin(i * 2.094), 0.022]} size={[0.15, 0.05, 0.012]} r={0.005} rot={[0, 0, i * 2.094]} mat={metal("#DDE3E9", { rough: 0.25 })} />)}<Ball at={[0, 0, 0.028]} r={[0.03, 0.03, 0.014]} mat={clay("#E0503F")} /></group>;
  return (
    <Stage view={cam} bg="#5E4634" night={0.5} light={2.1} ambient={0.66} from={50} area={1.8}><pointLight position={[-0.1, 0.62, 0.9]} intensity={0.7} distance={1.8} decay={1.5} color="#FFC98A" />
      <Built g={hearGeo2()} />
      <group position={[-0.24, 0.3, 0.18]}><RBox at={[0, 0.02, -0.06]} size={[0.98, 0.62, 0.24]} r={0.03} mat={clay("#C9D3DC", { rough: 0.35, coat: 0.3 })} /><RBox at={[0, 0.02, 0.0]} size={[0.92, 0.56, 0.14]} r={0.02} mat={clay("#3B3F57", { rough: 0.5 })} /><group position={[0, 0, 0.08]}>{wheel(-0.24, 0.17)}{wheel(0.24, 0.14)}<Tube name="fs-tape" pts={[[-0.38, 0.1, 0.02], [-0.3, -0.06, 0.02], [0, -0.08, 0.02], [0.3, -0.06, 0.02], [0.38, 0.1, 0.02]]} r={0.006} mat={clay("#8A5A35")} />
        <RBox at={[-0.24, -0.17, 0]} size={[0.26, 0.11, 0.02]} r={0.01} mat={clay("#FFF3D0", { emissive: "#FFE0A0", glow: 0.4 })} /><Seg a={[-0.24, -0.215, 0.014]} b={[-0.24 + 0.09 * (lev(0) - 0.6), -0.14, 0.014]} r={0.004} mat={clay("#D7263D")} />{[0, 1, 2, 3].map((i) => <RBox key={i} at={[0.08 + 0.09 * i, -0.17, 0]} size={[0.065, 0.07, 0.03]} r={0.01} mat={gloss(i === 0 ? "#E0503F" : "#FFFFFF")} />)}<Ball at={[0, -0.17, 0.01]} r={0.02 + 0.006 * Math.sin(t * 8)} mat={clay("#FF4A3A", { emissive: "#FF2A1A", glow: 1.4 })} shadow={false} /></group></group>
      <BrainToy at={[0.5, 0.02, 0.6]} yaw={-0.2} scale={0.5} pose={{ hop: 0.03 * Math.abs(Math.sin(t * 5)), roll: 0.06 * Math.sin(t * 5), arms: [[-0.56, 0.02, 0.24], [0.56, 0.02, 0.24]], face: { smile: 1, look: [-0.7, 0.1], brow: 0.8, eyes: blink(t) } }}><mesh position={[0, 0.04, 0]} material={clay("#3B3642", { rough: 0.4 })} castShadow><torusGeometry args={[0.51, 0.04, 12, 48, Math.PI]} /></mesh>{[-1, 1].map((e) => <RBox key={e} at={[e * 0.5, 0.0, 0.06]} size={[0.15, 0.3, 0.26]} r={0.06} mat={gloss("#E0503F")} />)}</BrainToy>
      {[0, 1, 2].map((i) => { const u = frac(t * 0.9 + i / 3); return <group key={i} position={[lerp(0.1, 0.0, u) + 0.1 * Math.sin(u * 6 + i), lerp(1.0, 0.5, u), 0.36]} scale={Math.sin(Math.PI * u)}><Ball at={[0, 0, 0]} r={[0.026, 0.02, 0.014]} rot={[0, 0, 0.4]} mat={gloss("#F2C230")} /><Seg a={[0.022, 0.006, 0]} b={[0.022, 0.09, 0]} r={0.006} mat={gloss("#F2C230")} /></group>; })}
    </Stage>
  );
};
const hearGeo2 = () => build("fs-hear2", () => { const o = shell(HEAR, 5); for (let i = 0; i < 11; i++) o.push({ g: BX(0.94, 1.7, 0.04, 0.01), c: "#9A7656", at: [-5 + i, 2.0, -1.69] }, { g: BX(0.76, 1.5, 0.05, 0.01), c: "#85634A", at: [-5 + i, 2.0, -1.68] }); o.push({ g: BX(2.6, 0.08, 1.0, 0.02), c: "#8F5F3B", at: [0, 0.78, 0.3] }, { g: BX(2.4, 0.12, 0.8), c: "#7A4C2B", at: [0, 0.7, 0.28] }, { g: BX(0.5, 0.64, 0.8, 0.02), c: "#7A4C2B", at: [-1.0, 0.34, 0.3] }, { g: BX(0.5, 0.64, 0.8, 0.02), c: "#7A4C2B", at: [1.0, 0.34, 0.3] }, { g: BX(2.4, 0.6, 0.05), c: "#5E3A20", at: [0, 0.36, -0.08] }); for (const x of [-1, 1]) for (const y of [0.18, 0.42]) o.push({ g: BX(0.42, 0.2, 0.03, 0.01), c: "#93623B", at: [x, y, 0.71] }, { g: BX(0.12, 0.02, 0.03, 0.008), c: "#E9B23A", at: [x, y, 0.735] }); o.push({ g: BX(0.5, 0.02, 0.34, 0.005), c: "#FFFFFF", at: [-0.3, 0.83, 0.35], rot: [0, 0.2, 0] }, { g: CY(0.12, 0.03, 26), c: "#C9A24A", at: [0.75, 0.835, 0.2] }, { g: CY(0.018, 0.42, 12), c: "#C9A24A", at: [0.75, 1.04, 0.2] }, { g: new THREE.CylinderGeometry(0.08, 0.2, 0.18, 28), c: "#2E8A66", at: [0.75, 1.3, 0.2] }); return o; });
const FINT: [number, number][] = [[0, 0], [-0.17, 0.17], [-0.24, 0.15], [-0.17, 0], [-0.24, -0.15], [-0.17, -0.17]];
// a Sevan trout, about 1 long at s 1, swimming towards +x
const Trout: React.FC<{ at: V3; s?: number | V3; rot?: V3; t: number; proud?: boolean }> = ({ at, s = 1, rot = [0, 0, 0], t }) => <group position={at} rotation={rot} scale={s}>
  <Ball at={[0, 0, 0]} r={[0.42, 0.155, 0.1]} mat={gloss("#8FB0A6")} /><Ball at={[0.02, -0.035, 0]} r={[0.38, 0.12, 0.096]} mat={gloss("#F3E9D2")} /><Ball at={[0.02, 0.012, 0]} r={[0.4, 0.05, 0.104]} mat={gloss("#E8A08A")} /><Swarm shadow={false} mat={gloss("#C4503A")} pts={Array.from({ length: 22 }, (_, i) => { const x = -0.26 + 0.44 * random(`tx${i}`), y = 0.05 + 0.06 * random(`ty${i}`), z = 0.1 * Math.sqrt(Math.max(0, 1 - (x / 0.42) ** 2 - (y / 0.155) ** 2)); return { p: [x, y, i % 2 ? z : -z] as V3, r: 0.011 }; })} />
  <group position={[-0.36, 0, 0]} rotation={[0, 0.4 * Math.sin(t * 9), 0]}><Puff name="fs-fint" pts={FINT} at={[0, 0, -0.02]} depth={0.014} bevel={0.013} mat={gloss("#D98A5A")} /></group><group position={[-0.17, 0.115, 0]}><Puff name="fs-find" pts={[[0.12, 0], [0, 0.11], [-0.13, 0.09], [-0.14, 0]]} at={[0, 0, -0.018]} depth={0.01} bevel={0.012} mat={gloss("#D98A5A")} /></group>{[-1, 1].map((q) => <React.Fragment key={q}><Ball at={[0.29, 0.03, q * 0.07]} r={0.03} mat={gloss("#FFFFFF")} /><Ball at={[0.3, 0.03, q * 0.092]} r={0.017} mat={gloss("#17141C")} /><Ball at={[0.12, -0.05, q * 0.1]} r={[0.07, 0.03, 0.012]} rot={[0, 0, 0.5]} mat={gloss("#D98A5A")} /></React.Fragment>)}<Ball at={[0.41, -0.015, 0]} r={[0.02, 0.026, 0.03]} mat={gloss("#B5705A")} />
</group>;
const lakeGeo = () => build("fs-lake", () => { const o: Part[] = [{ g: BX(60, 0.1, 52), c: "#3F8FB8", at: [0, -0.35, -12] }, { g: BX(2.8, 0.08, 1.5, 0.01), c: "#B98A5E", at: [0, -0.04, 0.2] }]; for (let i = 0; i < 9; i++) o.push({ g: BX(0.29, 0.03, 1.56, 0.008), c: ["#C99A6B", "#BB8B5D", "#D3A678"][i % 3], at: [-1.24 + 0.31 * i, 0.0, 0.2] }); for (const [x, z] of [[-1.2, -0.4], [1.2, -0.4], [-1.2, 0.8], [1.2, 0.8]]) o.push({ g: CY(0.07, 1.0, 14), c: "#8F6A46", at: [x, -0.2, z] });
  for (const [x, z, s, h, c] of [[-14, -34, 9, 5.5, "#8E9CC8"], [-4, -36, 10, 7.5, "#9AA8D2"], [8, -35, 11, 6.2, "#8593C2"], [17, -34, 8, 5.0, "#9AA8D2"]] as const) o.push({ g: new THREE.ConeGeometry(s, h, 7), c, at: [x, h / 2 - 1.2, z], rot: [0, s, 0] }, { g: new THREE.ConeGeometry(s * 0.27, h * 0.27, 7), c: "#FFFFFF", at: [x, h - 1.2 - h * 0.13, z], rot: [0, s, 0] });
  // the peninsula with a small church
  o.push({ g: RND(1, 26), c: "#9DB37A", at: [3.4, -0.6, -13], s: [3.4, 1.35, 1.8] }, { g: BX(0.9, 0.7, 0.7), c: "#6E5A52", at: [2.7, 1.0, -12.4] }, { g: new THREE.CylinderGeometry(0.26, 0.26, 0.55, 8), c: "#6E5A52", at: [2.7, 1.6, -12.4] }, { g: new THREE.ConeGeometry(0.33, 0.55, 8), c: "#57463F", at: [2.7, 2.14, -12.4] }); return o; });
// every page of the calendar, a bigger fish
const Fish: React.FC<ShotP> = ({ t, T }) => {
  const st = [T.fish - 0.1, T.yearly - 0.05, T.yearly + 0.42, T.grows + 0.05], n = st.filter((a) => t > a).length, S = [0.42, 0.62, 0.95, 1.45, 2.0], kk = n ? pop(t, st[n - 1]) : 1, s = lerp(S[Math.max(0, n - 1)], S[n], kk) * 1.0;
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.25, 0], h: 1.85, yaw: 0.22, pitch: 0.03 }, { at: T.yearly - 0.1, dur: 1.7, c: [0, 1.38, 0], h: 2.95, yaw: -0.05, pitch: 0.03 }]), w = Math.min(0.42, 0.14 + 0.14 * s), hv = Math.min(1, s / 1.6), y = lerp(1.16, 0.74, hv);
  const pg = (i: number, u: number) => <group key={i} position={[0, 0.06, 0.012 + 0.004 * i]} rotation={[-2.6 * u, 0, 0]}><group position={[0, -0.24, 0]}><RBox at={[0, 0, 0]} size={[0.5, 0.48, 0.008]} r={0.004} mat={clay("#FFFFFF")} />{[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <RBox key={`${r}${c}`} at={[-0.165 + 0.11 * c, 0.1 - 0.12 * r, 0.006]} size={[0.075, 0.075, 0.004]} r={0.002} mat={clay((r * 4 + c) % 5 === i ? "#E0573F" : "#D9E2EC")} shadow={false} />))}</group></group>;
  return (
    <Stage view={cam} bg="#BFE2F2" from={25} area={3} keyDir={[-3, 5, 5.5]}>
      <Sky c={["#FBE3CB", "#BFE2F2", "#7DB8E2"]} /><Built g={lakeGeo()} />
      <Swarm shadow={false} mat={clay("#DFF3FB", { emissive: "#DFF3FB", glow: 0.5 })} pts={Array.from({ length: 40 }, (_, i) => ({ p: [-9 + 18 * random(`lx${i}`) + 0.2 * Math.sin(t + i), -0.29, -2 - 12 * random(`lz${i}`)] as V3, r: 0.02 + 0.03 * Math.abs(Math.sin(t * 1.5 + i * 3)) }))} />
      <Man at={[0, 0.02, 0]} look={HERO} pose={{ lean: -0.08 * hv, hip: -0.05 * hv, feet: [{ p: [-0.12 - 0.06 * hv, 0, 0.03] }, { p: [0.12 + 0.06 * hv, 0, 0.03] }], arms: [{ to: [-w, y, 0.34], pole: [-1, -0.7, -0.3] }, { to: [w, y, 0.34], pole: [1, -0.7, -0.3] }], head: { pitch: -0.06, roll: 0.05 * Math.sin(t * 4) }, face: { smile: 1, brow: 0.9, open: n > 2 ? 0.5 : 0, blush: 0.8, sweat: n > 3 ? t : 0 } }} eyes={{ open: blink(t), yaw: 0 }} hands={[{ i: 0, dir: [0.3, 0.05, 1], up: [-0.3, -1, 0], pose: "open" }, { i: 1, dir: [-0.3, 0.05, 1], up: [0.3, -1, 0], pose: "open" }]} onHead={<group position={[0, 0.1, 0]} rotation={[-0.08, 0, 0]}><Lathe at={[0, 0, 0]} name="fs-hat" pts={[[0.36, -0.03], [0.34, 0.005], [0.22, 0.02], [0.212, 0.1], [0.17, 0.16], [0, 0.175]]} mat={clay("#E3C27E", { rough: 0.9, side: THREE.DoubleSide })} /><mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#E0573F")}><torusGeometry args={[0.213, 0.018, 10, 44]} /></mesh></group>} />
      <Trout at={[0.02, y + 0.045 + 0.15 * s, 0.47]} s={[s, s, Math.min(1.3, s)]} rot={[0, 0, 0.05 * Math.sin(t * 9)]} t={t} />
      <group position={[-0.98, 1.9, -0.45]} rotation={[0, 0.2, 0]}><RBox at={[0, -0.18, -0.01]} size={[0.54, 0.58, 0.03]} r={0.012} mat={clay("#F3EEE4")} /><RBox at={[0, 0.1, 0.012]} size={[0.54, 0.12, 0.05]} r={0.015} mat={clay("#E0573F")} />{pg(0, 0)}{[1, 2, 3, 4].map((i) => { const u = clamp01((t - st[4 - i]) / 0.35); return u >= 1 ? null : pg(i, smooth(u)); })}<Seg a={[0, -0.46, -0.03]} b={[0, -1.9, -0.03]} r={0.03} mat={clay("#8F6A46")} /></group>
      <Seg a={[0.98, 0.0, -0.2]} b={[1.3, 2.5, -0.5]} r={0.02} r2={0.008} mat={clay("#A9764C")} /><group position={[0.86, 0.02, 0.45]}><Lathe at={[0, 0, 0]} name="fs-pail" pts={[[0, 0], [0.13, 0], [0.17, 0.3], [0.18, 0.31], [0.165, 0.29], [0.125, 0.02], [0, 0.02]]} mat={metal("#9FB3C4")} /></group>
    </Stage>
  );
};
const LongVideo: React.FC<ShotP> = ({ t, T }) => {
  const k = pop(t, T.see - 0.05), cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 2.3, yaw: 0.25, pitch: 0.06 }, { at: T.see - 0.2, dur: 2.4, c: [0, 1.14, 0], h: 1.85, yaw: -0.04, pitch: 0.05 }]), wig = 0.05 * Math.sin(t * 7), sp = t * 3;
  return (
    <>
      <Living view={cam} kind="eve" sofa={false}>
        <Built g={build("fs-tvt", () => [...tableP(0, -0.55, 2.0, 0.62, 0.42, "#A9764C", "#8F5F3B"), { g: BX(1.5, 1.08, 0.5, 0.09), c: "#C98544", at: [0, 1.0, -0.6] }, { g: BX(1.16, 0.86, 0.06, 0.06), c: "#3B3642", at: [-0.1, 1.02, -0.35] }, { g: CY(0.055, 0.05, 20), c: "#F3E3C4", at: [0.61, 1.26, -0.34], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.055, 0.05, 20), c: "#F3E3C4", at: [0.61, 1.08, -0.34], rot: [Math.PI / 2, 0, 0] }, ...[0, 1, 2, 3].map((i): Part => ({ g: BX(0.14, 0.02, 0.02, 0.006), c: "#8A5A35", at: [0.61, 0.88 - 0.05 * i, -0.345] })), ...limb([0, 1.52, -0.6], [-0.42, 2.02, -0.66], 0.012, 0.01, "#C9D3DC"), ...limb([0, 1.52, -0.6], [0.42, 2.02, -0.66], 0.012, 0.01, "#C9D3DC")])} />
        <RBox at={[-0.1, 1.02, -0.315]} size={[1.06, 0.76, 0.03]} r={0.014} mat={clay("#8FD0E8", { emissive: "#5FB4DA", glow: 0.55 + 0.05 * Math.sin(t * 11) })} />
        {/* the fish does not fit on the screen */}
        <Trout at={[-0.02 + 0.03 * wig, 1.12, -0.22]} s={[1.72, 1.45, 1.2]} rot={[0, -0.12, 0.06 + wig * 0.5]} t={t} />
        <group position={[-0.1, 0.98, 0.02]} scale={k * (1 + 0.03 * Math.sin(t * 5))}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#FFFFFF")} castShadow><cylinderGeometry args={[0.24, 0.24, 0.05, 60]} /></mesh><Puff name="fs-play" pts={[[-0.08, 0.12], [0.13, 0], [-0.08, -0.12]]} at={[0, 0, 0.02]} depth={0.02} bevel={0.016} smooth={false} mat={gloss("#E0503F")} /></group>
        <group position={[0.94, 0.42, -0.42]} scale={0.7}><RBox at={[0, 0.2, 0]} size={[0.5, 0.4, 0.2]} r={0.03} mat={clay("#3B3F57")} />{[-0.12, 0.12].map((x) => <group key={x} position={[x, 0.24, 0.11]} rotation={[0, 0, -sp]}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#DDE3E9")}><cylinderGeometry args={[0.095, 0.095, 0.02, 36]} /></mesh>{[0, 1, 2].map((i) => <Ball key={i} at={[0.055 * Math.cos(i * 2.094), 0.055 * Math.sin(i * 2.094), 0.01]} r={[0.022, 0.022, 0.006]} mat={clay("#3B3F57")} shadow={false} />)}</group>)}</group>
        <Cat at={[-1.0, 0.0, 0.25]} t={t} s={1.6} yaw={2.5} look={0.2} up={0.4} />
      </Living>
      <Tag x={540} y={236} on={k} size={66} bg="#FFD43B">երկար տեսանյութ</Tag>
    </>
  );
};

// ================================================================ takeaway: "I did it all", until the others appear
const SPOTS: { p: V3; yaw: number; pose: string; who: string; mood: Mood }[] = [{ p: [-0.5, 0, -0.86], yaw: -0.95, pose: "paint", who: "a", mood: "happy" }, { p: [-1.12, 0, -0.42], yaw: 0.5, pose: "type", who: "c", mood: "hmm" }, { p: [0.95, 0, 0.1], yaw: -0.5, pose: "sweep", who: "d", mood: "laugh" }];
const Everyone: React.FC<ShotP> = ({ t, T }) => {
  const f = SPOTS.map((_, i) => smooth((t - T.recall - 0.05 - 0.16 * i) / 0.42)), cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0], h: 2.1, yaw: 0.2, pitch: 0.1 }, { at: T.close.start, dur: 2.6, c: [0, 1.2, 0], h: 2.6, yaw: -0.05, pitch: 0.12 }]), all = f[2], show = pop(t, T.all - 0.1);
  return (
    <TeamRoom view={cam} table={false} rocket={false} area={2.8}>
      <Built g={build("fs-ext", () => [...rocketP(-1.2, 0.42, -1.1, 1.55), { g: BX(0.7, 0.42, 0.6, 0.02), c: "#EFE4D0", at: [-1.2, 0.21, -1.1] }, ...tableP(-1.02, 0.12, 0.95, 0.55, 0.72, "#EFE4D0", "#CDBFA6"), { g: BX(0.36, 0.02, 0.24, 0.006), c: "#3B3F57", at: [-0.92, 0.735, 0.06], rot: [0, 0.5, 0] }, { g: BX(0.36, 0.25, 0.015, 0.006), c: "#3B3F57", at: [-0.85, 0.86, 0.2], rot: [0.25, 0.5, 0] }])} />
      <Chair at={[-1.12, 0, -0.46]} yaw={0.5} color="#8E7FB4" />
      {[-0.62, 0.98].map((x, i) => <group key={x} position={[x, 4.4, -0.2]} rotation={[0, 0, 0.02 * Math.sin(t * 1.3 + i)]}><Seg a={[0, 0, 0]} b={[0, -1.36, 0]} r={0.01} mat={clay("#3B3642")} /><mesh position={[0, -1.46, 0]} material={clay("#EE8A3C", { rough: 0.4, coat: 0.5, side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.07, 0.3, 0.24, 44, 1, true]} /></mesh><Ball at={[0, -1.52, 0]} r={0.075} mat={clay("#FFF6DC", { emissive: "#FFE2A0", glow: 1.1 })} shadow={false} /></group>)}
      {SPOTS.map((q, i) => { const u = f[i], w = Math.sin(t * (4 + i) + i), real = u > 0.5, puffy = Math.sin(Math.PI * clamp01(u)); return (
        <React.Fragment key={i}><Pal who={real ? q.who : "hero"} pose={q.pose} mood={real ? "laugh" : q.mood} at={[q.p[0], q.p[1] + 0.22 * puffy + 0.012 * Math.abs(w), q.p[2]]} yaw={q.yaw + Math.PI * 2 * u + (i === 2 ? 0.12 * w : 0)} roll={0.02 * w} hy={real ? -q.yaw * 0.6 : 0}>
          {i === 0 ? <><Seg a={[0.16, 1.44, 0.5]} b={[0.2 + 0.03 * w, 1.6 + 0.04 * w, 0.64]} r={0.012} mat={clay("#A9764C")} /><Seg a={[0.2 + 0.03 * w, 1.6 + 0.04 * w, 0.64]} b={[0.22 + 0.03 * w, 1.67 + 0.04 * w, 0.68]} r={0.024} mat={clay("#E0573F")} /></> : i === 2 ? <><Seg a={[-0.1, 1.24, 0.3]} b={[0.24, 0.22, 0.52]} r={0.015} mat={clay("#A9764C")} /><RBox at={[0.27, 0.12, 0.54]} size={[0.3, 0.2, 0.08]} r={0.03} rot={[0.1, 0.2, 0.3]} mat={clay("#F2C230", { rough: 0.95 })} /></> : null}
        </Pal>{puffy > 0.05 ? <Soft color="#FFFFFF" pts={Array.from({ length: 9 }, (_, j) => ({ p: [q.p[0] + 0.4 * Math.cos(j * 0.7), 0.3 + 0.18 * j, q.p[2] + 0.3 * Math.sin(j * 0.7)] as V3, r: 0.2 + 0.14 * u, a: 0.75 * puffy }))} /> : null}</React.Fragment>
      ); })}
      <Man at={[0.14, 0, 0.3]} yaw={0.0} pose={all < 0.4 ? { lean: -0.06, arms: [{ to: [-0.2, 0.98, 0.08], pole: [-1, 0, -0.5] }, { to: [0.2, 0.98, 0.08], pole: [1, 0, -0.5] }], head: { pitch: -0.12, roll: 0.04 * Math.sin(t * 3) }, face: { smile: 1, brow: 0.7, blush: 0.7 } } : { arms: [{ to: [-0.12, 1.34, 0.22], pole: [-1, -0.7, 0] }, { to: [0.34, 1.05, 0.24], pole: [1, -0.7, -0.3] }], head: { yaw: 0.35 * Math.sin((t - T.recall) * 2.6), pitch: 0.02 }, face: { open: 0.5, brow: 1, blush: 1 } }} eyes={{ yaw: all < 0.4 ? 0 : 0.5 * Math.sin((t - T.recall) * 2.6), open: all < 0.4 ? 0.0 + 1.0 * (1 - show * 0.999) : 1.05 }} hands={all < 0.4 ? [] : [{ i: 0, dir: [0.35, 0.9, 0], up: [-0.6, 0.2, 0.8] }, { i: 1, dir: [0.7, 0.25, 0.7], up: [-0.1, -1, 0.1] }]} />
    </TeamRoom>
  );
};
// the cake again; the surplus goes to the viewer
const You: React.FC<ShotP> = ({ t, T }) => {
  const g = smooth((t - T.maybe + 0.15) / 0.6), cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 1.95, yaw: 0.35, pitch: 0.3 }, { at: T.people - 0.1, dur: 3.0, c: [0, 1.22, 0], h: 1.6, yaw: 0.0, pitch: 0.26 }, { at: T.maybe - 0.1, dur: 0.9, c: [0, 1.24, 0.1], h: 1.45, yaw: 0, pitch: 0.2 }]), j = Math.sin(t * 5);
  return (
    <TeamRoom view={cam} rocket={false}>
      <Cake at={[0, 0.74, 0.22]} s={1.08} shares={SH4} cols={COL4} start={-112} over={g > 0.02 ? 0 : 1} tip={0.04 + 0.03 * j} />
      {X4.map((x, i) => { const me = i === 1; return (
        <Man key={i} at={[x, 0, Z4[i]]} yaw={-0.4 * x * (1 - 0.7 * g)} look={L4[i]} pose={me ? { lean: 0.1 + 0.14 * g, arms: [{ to: [lerp(-0.14, 0.0, g), lerp(1.12, 1.3, g), lerp(0.34, 0.46, g)], pole: [-1, -0.4, -0.3] }, { to: [lerp(0.14, 0.26, g), lerp(1.12, 1.3, g), lerp(0.34, 0.46, g)], pole: [1, -0.4, -0.3] }], head: { pitch: 0.1 - 0.12 * g }, face: { smile: 1, brow: lerp(0.4, 1, g), blush: 0.9 } } : { arms: i === 0 ? [{ swing: 0, bend: 0.4 }, { to: [0.2, 1.12, 0.21], pole: [1, -0.7, -0.1] }] : [{ to: [-0.13, 1.1, 0.24], pole: [-1, -0.6, 0] }, { to: [0.13, 1.1 + 0.03 * j, 0.24], pole: [1, -0.6, 0] }], head: { roll: [0.1, 0, -0.08, 0.1][i] + 0.03 * j, pitch: lerp(0.08, -0.02, g) }, face: { smile: 1, brow: 0.5, blush: 1 } }} eyes={{ yaw: -0.3 * x * (1 - g), pitch: lerp(-0.28, 0.02, g), open: i !== 1 && g < 0.5 && Math.sin(t * 1.7 + i * 2) > -0.3 ? 0 : blink(t, i) }} hands={me ? HOLD : i === 0 ? [CHEST] : [{ i: 0, dir: [0.7, 0.3, 0.3], up: [-0.2, 0.2, 1] }, { i: 1, dir: [-0.7, 0.3, 0.3], up: [0.2, 0.2, 1] }]} />
      ); })}
      {g > 0.02 ? <Piece deg={43} c={PINK} at={[lerp(0.1, 0.0, g), lerp(1.2, 1.3, g), lerp(0.5, 0.1, g)]} rot={[0.45, Math.PI / 2 + 0.3, 0]} s={0.95} /> : null}
    </TeamRoom>
  );
};

const HOOK = "Բոլորի բաժինները միասին|հաճախ 100%-ից շատ են", CLOSE = "Մարդիկ կարող են|գերագնահատել իրենց բաժինը", CLOSE2 = "Գուցե նաև դու";
const SceneRaw: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Meet], [T.ask - 0.2, Ask], [T.ans - 0.22, Sum], [T.stu.start - 0.05, Visit], [T.split - 0.15, Split], [T.race - 0.1, Row], [T.who - 0.1, Squeeze], [T.then - 0.1, Alone], [T.three - 0.15, Cakes],
    [T.cou.start - 0.05, Couples37], [T.n20 - 0.5, Twenty], [T.egg - 0.12, Egg], [T.dish - 0.1, Dish], [T.bag - 0.1, Trash], [T.of37 - 0.15, Lit27], [T.both - 0.05, Halves], [T.avg - 0.35, Sixteen],
    [T.brag.start - 0.05, Statues], [T.but - 0.1, List], [T.eg - 0.12, Quarrel], [T.here - 0.12, Blame], [T.so - 0.12, Medals],
    [T.why.start - 0.05, HeadOpen], [T.mine - 0.12, Archive], [T.when - 0.12, Write], [T.eachW - 0.12, Notes], [T.res - 0.12, Why6], [T.more - 0.15, InDark], [T.dean - 0.12, Ego], [T.said - 0.3, Films],
    [T.point.start - 0.05, Witness], [T.secret - 0.15, Tapes], [T.andW - 0.1, Fish], [T.see - 0.12, LongVideo], [T.close.start - 0.05, Everyone], [T.honest - 0.15, You], [end + 0.25, Meet]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.12)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.ans ? <Title text={HOOK} on={1 - ramp(t, T.ans - 0.45, 0.3)} size={74} /> : null}
      {t > T.honest && t < T.maybe ? <Title text={CLOSE} on={ramp(t, T.honest + 0.2, 0.4) * (1 - ramp(t, T.maybe - 0.3, 0.2))} size={70} /> : null}
      {t > T.maybe - 0.1 ? <Title text={CLOSE2} on={ramp(t, T.maybe - 0.05, 0.3) * (1 - ramp(t, end, 0.25))} size={96} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={74} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.over - 0.02, name: "pop" }, { t: T.stu.start + 0.1, name: "whoosh" }, { t: T.v104 - 0.05, name: "ding" }, { t: T.v114 - 0.2, name: "chime" }, { t: T.n27 + 1.1, name: "ding" }, { t: T.than + 0.3, name: "pop" }, { t: T.bad - 0.1, name: "swish" }, { t: T.fight - 0.1, name: "thud" }, { t: T.thisB + 0.35, name: "click" },
    { t: T.mem - 0.2, name: "pop" }, { t: T.n11, name: "tick" }, { t: T.n8, name: "tick" }, { t: T.ego - 0.2, name: "chime" }, { t: T.recall + 0.1, name: "swish" },
  ];
};
export const MEM_FAIR_SHARE: StudioDef = { id: "MemFairShare3D", short: "mem_fair_share", raw: RAW, Scene: withFont(SceneRaw), cues, ownTitle: ["hook", "students", "couples", "not_bragging", "why", "long_pointer", "takeaway"] };
