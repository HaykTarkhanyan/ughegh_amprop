// sound_direction: how we know where a sound comes from, and why dogs tilt their heads (03_shorts/sound_direction: script, FACTS.md). 3D studio (DECISIONS #77);
// replaces the all-Manim draft.
//   hook      eyes shut, a friend snaps their fingers beside, on the other side, from a ladder: the finger points right at it every time; two ears, how?
//   time      the head as a room with the brain in it: the near ear starts the stopwatch, the far ear stops it; 700 microseconds; 15 of them, to scale
//   level     the head throws a sound shadow: a zurna (high) is stopped by it, a dhol (low) walks round it, and the brain leans on its stopwatch
//   cone      three friends in one plane (front, back, above): both ears at once, equally loud, the watch and the meters have nothing to say
//   pinna     the big outer ear: a reflection off a fold; a bird flies round it and the pattern changes; the brain's album of patterns; a turn of the head
//   molds     moulds in the ears: left-right right, up-down swapped; weeks; out they come, and the old ears work at once
//   dogs      a tilt; fetch the rope; 43 % and 2 % to scale; the same side whoever stands where; a word, not a direction? a hypothesis
//   takeaway  everyone's ear is different; the brain knows yours
// Colours: violet = sound, blue = time, pink = loudness, yellow = the outer ear and its colouring, orange = the moulds.
// The person faces the camera, so nothing on screen says "left" or "right" of a person; in the head-room the source is at the left of the picture and of the viewer.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { PAPER, clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, BrainToy, H, HeadMesh, INKY, Lathe, RBox, Seg, Studio, Tag, Toy, Tube, W, clay, fade, gloss, metal, screenOf, shotAt, walk } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Nerve } from "./anatomy";
import { keep } from "./parts/air";
import { EyePerson, Eyes, faceFor } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Num, Stamp } from "./parts/labels";
import { BX, Built, CY, SP, build, once, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Arcs, Dash, SOUND, Train } from "./parts/sound";
import { Chair, CoatFront, CoatSkirt, Glasses, Meter, seated } from "./parts/things";
import { Cuff, Hand, POSES, aimHand, coneD, mixHex, nets, smin, wrists } from "./parts/toyhand";
import type { Cone, HandPose } from "./parts/toyhand";
import RAW from "../data/sound_direction.json";

const TIME = "#2F8FD6", LOUD = PAPER.pink, EARC = "#FFC21A", MOULD = "#F2801C", GOOD = "#B9E8C6", BAD = "#FBE3E3", RED = "#D7263D", GREEN = "#2FA84F";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const FRIEND: ToyLook = { top: "#F2C230", hair: "#8A5A35", style: "bob", logo: false };
const FRIEND2: ToyLook = { top: "#8A78A8", hair: "#2C2430", style: "short", logo: false };
const FRIEND3: ToyLook = { top: "#7FA36B", hair: "#B4552D", style: "bun", logo: false };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const q10 = (x: number) => Math.round(clamp01(x) * 10) / 10;
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));

const times = (S: Timeline) => ({
  snap: S.at("hook", "չրխկացնի"), at1: S.at("hook", "Անմիջապես"), show: S.at("hook", "ցույց"), came: S.at("hook", "ձայնը"), above: S.at("hook", "վերևից"), but: S.at("hook", "Բայց"), two: S.at("hook", "երկու"), how: S.at("hook", "Ինչպե՞ս"),
  time: S.beat("time"), timeW: S.at("time", "ժամանակն"), if: S.at("time", "Եթե"), comes: S.at("time", "գալիս"), left: S.at("time", "ձախ", 1), sooner: S.at("time", "շուտ"), delay: S.at("time", "Ուշացումն"), us700: S.at("time", "700"), and: S.at("time", "իսկ"), us15: S.at("time", "10-20"),
  level: S.beat("level"), loud: S.at("level", "ուժգնությունն"), head: S.at("level", "Գլուխդ"), shade: S.at("level", "ստվեր"), weak: S.at("level", "թույլ"), only: S.at("level", "Բայց"), high: S.at("level", "զիլ"), low: S.at("level", "Բամբ"), round: S.at("level", "շրջանցում"), there: S.at("level", "այդտեղ"), leans: S.at("level", "հենվում"), onTime: S.at("level", "ժամանակի"),
  cone: S.beat("cone"), front: S.at("cone", "առջևից"), back: S.at("cone", "հետևից"), top: S.at("cone", "վերևից"), both: S.at("cone", "երկու"), once: S.at("cone", "միաժամանակ"), same: S.at("cone", "նույն"), silent: S.at("cone", "լռում"), what: S.at("cone", "Ի՞նչն"),
  pinna: S.beat("pinna"), shell: S.at("pinna", "խեցին"), folds: S.at("pinna", "ծալքերից"), bounce: S.at("pinna", "արտացոլվում"), freq: S.at("pinna", "հաճախություններ"), up: S.at("pinna", "ուժեղանում"), down: S.at("pinna", "թուլանում"), every: S.at("pinna", "Ամեն"), tint: S.at("pinna", "գունավորվում"), brain: S.at("pinna", "Ուղեղդ"), read: S.at("pinna", "կարդալ"), unsure: S.at("pinna", "Իսկ"), turnH: S.at("pinna", "գլուխդ"), turns: S.at("pinna", "շրջում"),
  molds: S.beat("molds"), put: S.at("molds", "կաղապարներ", 0), putIn: S.at("molds", "դրեցին"), left2: S.at("molds", "Ձախն"), right2: S.at("molds", "աջը"), up2: S.at("molds", "վերևն"), down2: S.at("molds", "ներքևը"), mixed: S.at("molds", "խառնվեցին"), weeks: S.at("molds", "քանի"), learned: S.at("molds", "սովորեց"), newE: S.at("molds", "նոր"), when: S.at("molds", "Իսկ"), out: S.at("molds", "հանեցին"), oldE: S.at("molds", "հին"), works: S.at("molds", "աշխատեցին"),
  dogs: S.beat("dogs"), tilt: S.at("dogs", "գլուխը", 0), unknown: S.at("dogs", "Հաստատ"), study: S.at("dogs", "հետազոտությունում"), owners: S.at("dogs", "տերերը"), named: S.at("dogs", "անունով"), toys: S.at("dogs", "խաղալիքներից"), one: S.at("dogs", "մեկը"), smart: S.at("dogs", "Խաղալիքների"), names: S.at("dogs", "անունները"), p43: S.at("dogs", "43%"), others: S.at("dogs", "մյուսները"), p2: S.at("dogs", "2%"), each: S.at("dogs", "Ամեն"), side: S.at("dogs", "նույն"), whoever: S.at("dogs", "կողմից"), maybe: S.at("dogs", "Ուրեմն"), dir: S.at("dogs", "ուղղությունը"), sense: S.at("dogs", "իմաստը"), still: S.at("dogs", "Բայց"), hypo: S.at("dogs", "վարկած"),
  take: S.beat("takeaway"), form: S.at("takeaway", "ձևն"), yours: S.at("takeaway", "ուղեղդ"), just: S.at("takeaway", "հենց"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the outer ear, one clay skin over its folds (a right ear seen from outside: the face is at +x, z comes out of the head)
type Knot = [number, number, number, number];
const HELIX: Knot[] = [[0.02, 0.02, 0.07, 0.036], [0.15, 0.08, 0.12, 0.046], [0.27, 0.22, 0.16, 0.056], [0.29, 0.41, 0.19, 0.063], [0.18, 0.58, 0.21, 0.07], [-0.03, 0.67, 0.22, 0.075], [-0.25, 0.6, 0.23, 0.077], [-0.39, 0.42, 0.24, 0.075], [-0.44, 0.17, 0.23, 0.07], [-0.41, -0.08, 0.21, 0.062], [-0.32, -0.3, 0.17, 0.056], [-0.2, -0.48, 0.13, 0.056]];
const ANTI: Knot[] = [[0.1, 0.44, 0.11, 0.04], [-0.03, 0.34, 0.14, 0.052], [-0.13, 0.2, 0.17, 0.06], [-0.18, 0.03, 0.18, 0.063], [-0.155, -0.14, 0.17, 0.06], [-0.08, -0.27, 0.16, 0.06], [0.05, -0.32, 0.15, 0.056]];
const ANTI2: Knot[] = [[0.2, 0.25, 0.09, 0.034], [0.06, 0.23, 0.12, 0.044], [-0.1, 0.2, 0.16, 0.052]];
const rope = (k: Knot[], n: number): Cone[] => {
  const c = new THREE.CatmullRomCurve3(k.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const r = (u: number) => { const f = u * (k.length - 1), i = Math.min(k.length - 2, Math.floor(f)); return lerp(k[i][3], k[i + 1][3], f - i); };
  return Array.from({ length: n }, (_, i) => { const a = c.getPoint(i / n), b = c.getPoint((i + 1) / n); return [a.x, a.y, a.z, b.x, b.y, b.z, r(i / n), r((i + 1) / n)]; });
};
const egg = (x: number, y: number, z: number, c: V3, r: V3) => {
  const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2];
  const k0 = Math.hypot(px, py, pz), k1 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
  return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
const earGeo = () => keep("sd-ear", () => {
  const hel = rope(HELIX, 26), ant = [...rope(ANTI, 14), ...rope(ANTI2, 5)];
  const f = (x: number, y: number, z: number) => {
    let d = egg(x, y, z + 0.13 * x, [-0.06, 0.08, 0.04], [0.37, 0.57, 0.1]);
    d = smin(d, egg(x, y, z, [-0.02, -0.52, 0.09], [0.165, 0.17, 0.08]), 0.09);
    d = smin(d, egg(x, y, z, [0.1, -0.02, -0.1], [0.24, 0.36, 0.17]), 0.1);
    const chain = (l: Cone[]) => { let m = 9; for (const c of l) m = Math.min(m, coneD(x, y, z, c)); return m; };
    d = smin(d, chain(ant), 0.05);
    d = -smin(-d, egg(x, y, z, [0.07, -0.06, 0.17], [0.175, 0.215, 0.18]), 0.05); // the bowl
    d = smin(d, chain(hel), 0.032);
    return smin(d, egg(x, y, z, [0.26, -0.09, 0.13], [0.066, 0.115, 0.075]), 0.045); // the flap in front of the canal
  };
  const g = nets(f, [-0.6, -0.78, -0.3], [0.44, 0.82, 0.38], 0.02, [0])[0], p = g.getAttribute("position"), col: number[] = [];
  for (let i = 0; i < p.count; i++) { const h = clamp01((0.215 - p.getZ(i) - 0.1 * clamp01(-p.getY(i) - 0.3)) / 0.2); col.push(1 - 0.09 * h, 1 - 0.31 * h, 1 - 0.38 * h); } // the hollows are darker and redder
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
});
type EarLook = { c?: string; k?: number; mould?: number; s?: number };
const EarMesh: React.FC<{ l?: EarLook; skin?: string }> = ({ l = {}, skin = "#F6C49D" }) => {
  const k = q10(l.k ?? 0), m = l.mould ?? 0;
  return (
    <group>
      <mesh geometry={earGeo()} material={painted(0.5, { env: 0.5, coat: 0.12, tint: k > 0 ? mixHex(skin, l.c ?? EARC, 0.85 * k) : skin, emissive: k > 0 ? l.c ?? EARC : "#000000", glow: 0.28 * k })} castShadow receiveShadow />
      <Ball at={[0.135, -0.06, -0.005]} r={[0.068, 0.085, 0.034]} mat={clay("#5E2B22", { rough: 0.9 })} shadow={false} />
      {m > 0.01 ? <Mould off={1 - m} /> : null}
    </group>
  );
};
const mouldGeo = () => keep("sd-mould", () => nets((x, y, z) => { let d = egg(x, y, z, [0.055, -0.06, 0.11], [0.165, 0.2, 0.1]); d = smin(d, egg(x, y, z, [-0.03, 0.12, 0.13], [0.1, 0.12, 0.075]), 0.12); d = smin(d, egg(x, y, z, [0.02, 0.29, 0.13], [0.13, 0.075, 0.055]), 0.1); return smin(d, egg(x, y, z, [0.1, -0.05, 0.2], [0.05, 0.06, 0.05]), 0.06); }, [-0.3, -0.36, -0.06], [0.32, 0.46, 0.34], 0.016, [0])[0]);
const Mould: React.FC<{ off?: number }> = ({ off = 0 }) => (
  <group position={[0.55 * off, 0.12 * off, 1.0 * off]} rotation={[0, 0.7 * off, 0.35 * off]}>
    <mesh geometry={mouldGeo()} material={gloss(MOULD)} castShadow receiveShadow />
  </group>
);
// two ears on the kit's head (radius 0.2); index 0 is the one at x < 0
const HeadEars: React.FC<{ l?: [EarLook, EarLook]; s?: number; skin?: string; flare?: number }> = ({ l = [{}, {}], s = 0.13, skin, flare = 0.66 }) => (
  <>{l.map((e, i) => <group key={i} scale={[i ? -1 : 1, 1, 1]}><group position={[-0.196, -0.018, -0.005]} rotation={[0, -Math.PI / 2 + flare, 0]} scale={s * (e.s ?? 1)}><EarMesh l={e} skin={skin} /></group></group>)}</>
);

// ================================================================ people
Object.assign(POSES, { // two more shapes for the kit's hand: before and after a snap of the fingers
  snapA: { curl: [0.72, 1.0, 1.02, 0.95], spread: 0.05, thumb: [-0.12, -0.55, -0.72] },
  snapB: { curl: [0.62, 1.5, 1.15, 0.95], spread: 0.07, thumb: [0.55, 0.15, -0.35] },
});
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: string };
const People: React.FC<{ at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; ears?: [EarLook, EarLook] | null; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode }> = ({ look, pose, hands = [], ears = null, onHead, children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0);
  return (
    <EyePerson look={look} pose={pose} {...p} onHead={<>{ears ? <HeadEars l={ears} skin={look.skin} /> : null}{onHead}</>}>
      {hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={(h.pose ?? "open") as HandPose} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>)}
      {children}
    </EyePerson>
  );
};
const NOEAR: [EarLook, EarLook] = [{}, {}];
const SHUT: EyesP = { open: 0, pitch: Math.PI }; // turned to the back, or the white highlight of the eye pokes through the lid
const SH = (i: 0 | 1): V3 => [i ? 0.185 : -0.185, 1.29, 0];
const unit = (d: V3): V3 => { const L = Math.hypot(...d); return [d[0] / L, d[1] / L, d[2] / L]; };
const restTo = (i: 0 | 1): V3 => [i ? 0.27 : -0.27, 0.82, 0.06];
// the arm of someone who points along d; k 0 = hanging, 1 = pointing
const pointArm = (i: 0 | 1, d: V3, k: number) => { const u = unit(d), s = SH(i), r = restTo(i); return { to: mix3(r, [s[0] + u[0] * 0.475, s[1] + u[1] * 0.475, s[2] + u[2] * 0.475], k), pole: [i ? 0.7 : -0.7, -0.7, -0.4] as V3 }; };
const pointHand = (i: 0 | 1, d: V3, k: number): HandSpec => { const up: V3 = Math.abs(unit(d)[1]) > 0.75 ? [0, 0, 1] : [0, 1, 0.1]; return { i, dir: k > 0.5 ? d : [i ? 0.1 : -0.1, -1, 0.15], up: k > 0.5 ? up : [i ? 1 : -1, 0, 0.1], pose: k > 0.5 ? "point" : "flat" }; };

// a snap: rays that fly off the fingers, and sound that leaves for the ear
const Burst: React.FC<{ at: V3; k: number; s?: number; n?: number }> = ({ at, k, s = 1, n = 8 }) => k <= 0 || k >= 1 ? null : (
  <group position={at} scale={s}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.3, r = 0.075 + 0.07 * smooth(k); return <Seg key={i} a={[r * Math.cos(a), r * Math.sin(a), 0.02]} b={[(r + 0.045) * Math.cos(a), (r + 0.045) * Math.sin(a), 0.02]} r={0.0085} mat={fade(SOUND, 1.3 - 1.3 * k, { emissive: SOUND, glow: 0.5 })} shadow={false} />; })}</group>
);
const snapPose = (t: number, list: number[]) => list.some((a) => t >= a - 0.02 && t < a + 0.42) ? "snapB" : "snapA";
const lastSnap = (t: number, list: number[]) => list.reduce((m, a) => (t >= a ? a : m), -99);
const Snaps: React.FC<{ at: V3; t: number; list: number[]; to: V3; s?: number; dur?: number }> = ({ at, t, list, to, s = 1, dur = 0.55 }) => {
  const a = lastSnap(t, list), k = (t - a) / 0.5, d: V3 = [to[0] - at[0], to[1] - at[1], to[2] - at[2]];
  return <><Burst at={at} k={k} s={s} />{[0, 0.14].map((o) => { const u = (t - a - o - 0.05) / dur; return u > 0 && u < 1 ? <Arcs key={o} at={mix3(at, to, 0.2 + 0.62 * u)} dir={d} s={0.24 * s * (0.8 + 0.5 * u)} k={clamp01((1 - u) * 4) * clamp01(u * 6)} /> : null; })}</>;
};

// ================================================================ the living room (cool and pale, so that people and dogs stand out)
const homeGeo = () => build("sd-home", () => {
  const o: Part[] = [{ g: BX(9, 5.4, 0.1), c: "#D5E4E4", at: [0, 2.7, -1.75] }, { g: BX(9, 0.14, 0.05, 0.01), c: "#FFFFFF", at: [0, 0.07, -1.68] }, { g: BX(9, 0.1, 16.1), c: "#E6D2B8", at: [0, -0.05, 5.95] }];
  for (let i = 0; i < 8; i++) o.push({ g: BX(9, 0.004, 0.012), c: "#D2BA9B", at: [0, 0.001, -1.4 + 0.62 * i] });
  // a window, a picture, a shelf with books
  o.push({ g: BX(1.15, 1.45, 0.08, 0.02), c: "#FFFFFF", at: [1.55, 1.95, -1.68] }, { g: BX(1.0, 1.3, 0.08), c: "#BFE0F2", at: [1.55, 1.95, -1.66] }, { g: BX(0.05, 1.3, 0.1), c: "#FFFFFF", at: [1.55, 1.95, -1.65] }, { g: BX(1.0, 0.05, 0.1), c: "#FFFFFF", at: [1.55, 2.1, -1.65] }, { g: BX(1.3, 0.05, 0.22, 0.015), c: "#FFFFFF", at: [1.55, 1.2, -1.6] });
  o.push({ g: SP(1), c: "#F7FBFD", at: [1.4, 1.75, -1.615], s: [0.16, 0.07, 0.01] }, { g: SP(1), c: "#F7FBFD", at: [1.72, 2.32, -1.615], s: [0.14, 0.055, 0.01] });
  o.push({ g: BX(1.0, 0.045, 0.24, 0.01), c: "#C9A27A", at: [-1.6, 1.7, -1.58] });
  let x = -2.03; ["#9FBFC4", "#E9A08E", "#C7D3E2", "#8FB3B0", "#F0CF7E", "#A9B9C9", "#B7A2D8", "#D5E1E0", "#8FB3B0"].forEach((c, i) => { const w = 0.05 + 0.017 * (i % 3), h = 0.24 + 0.035 * ((i * 7) % 4); o.push({ g: BX(Math.round(w * 100) / 100, Math.round(h * 100) / 100, 0.17, 0.006), c, at: [x + w / 2, 1.722 + h / 2, -1.58] }); x += w + 0.008; });
  o.push({ g: CY(0.06, 0.1, 18, 0.08), c: "#C9765A", at: [-1.24, 1.775, -1.58] }, { g: SP(0.1), c: "#7DB862", at: [-1.24, 1.9, -1.58] }, { g: SP(0.075), c: "#5FA04A", at: [-1.17, 1.96, -1.56] });
  return o;
});
const Home: React.FC<{ rug?: string; rugAt?: V3 }> = ({ rug = "#A9C2CF", rugAt = [0, 0, 0.1] }) => <><Built g={homeGeo()} /><mesh position={[rugAt[0], 0.006, rugAt[2]]} scale={[1.5, 1, 0.95]} material={clay(rug, { rough: 1 })} receiveShadow><cylinderGeometry args={[1, 1, 0.012, 64]} /></mesh><mesh position={[rugAt[0], 0.009, rugAt[2]]} scale={[1.36, 1, 0.82]} material={clay("#E3ECEF", { rough: 1 })} receiveShadow><cylinderGeometry args={[1, 1, 0.012, 64]} /></mesh><mesh position={[rugAt[0], 0.012, rugAt[2]]} scale={[1.26, 1, 0.73]} material={clay(rug, { rough: 1 })} receiveShadow><cylinderGeometry args={[1, 1, 0.012, 64]} /></mesh></>;
const HOMEBG = "#D5E4E4";
const Ladder: React.FC<{ at: V3 }> = ({ at }) => <Built at={at} g={build("sd-ladder", () => { const o: Part[] = []; for (const s of [-1, 1]) o.push(stick([s * 0.26, 0, 0.3], [s * 0.19, 1.28, 0], 0.022, 0.022, "#C9A27A"), stick([s * 0.26, 0, -0.32], [s * 0.19, 1.28, -0.02], 0.018, 0.018, "#B08A60")); for (let i = 1; i < 5; i++) { const u = i / 5; o.push({ g: BX(0.44, 0.03, 0.09, 0.008), c: "#DDB98E", at: [0, 1.28 * u, 0.3 * (1 - u)] }); } o.push({ g: BX(0.44, 0.04, 0.24, 0.012), c: "#DDB98E", at: [0, 1.0, 0.09] }); return o; })} />;

// ================================================================ hook
const SNAP1 = [-0.16, 1.3, 2.52];
const Snap: React.FC<ShotP> = ({ t, T }) => {
  const list = t < T.at1 ? SNAP1.map((a, i) => (i === 2 ? T.snap + 0.15 : a)) : [];
  const cam = shotAt(t, [{ at: 0, c: [-0.27, 1.46, 0], h: 1.32, yaw: 0.1, pitch: 0.05 }, { at: 0, dur: 4, c: [-0.25, 1.47, 0], h: 1.22, yaw: -0.05 }]);
  const near = lastSnap(t, list), e = bump(t, near + 0.3, 0.5), sneak = 0.02 * Math.sin(t * 2.4);
  const fp: ToyPose = { lean: 0.1, twist: -0.1, arms: [{ to: [-0.16, 0.9, 0.24], pole: [-1, -0.5, 0] }, { to: [0.4, 1.42 + sneak, 0.3], pole: [0.5, -1, 0] }], head: { yaw: 0.35, roll: -0.08 }, face: { smile: 1, brow: 0.8, blush: 0.6 } };
  const pose: ToyPose = { arms: [{ swing: 0.02, bend: 0.2 }, { swing: 0.02, bend: 0.2 }], head: { roll: 0.05 * Math.sin(t * 1.4), pitch: -0.04 }, face: { smile: 0.35, brow: 0.35 + 0.4 * e, blush: 0.5 } };
  const hp = wrists(fp, [-0.84, 0, -0.26], 0.12)[1].c, tip: V3 = [hp[0] + 0.07, hp[1] + 0.08, hp[2] + 0.05];
  return (
    <Studio view={cam} at={[-0.2, 1.2, 0]} area={1.9} floor={false} bg={HOMEBG}>
      <Home />
      <People look={HERO} pose={pose} eyes={SHUT} ears={[{ c: SOUND, k: e, s: 1 + 0.14 * e }, {}]} />
      <People at={[-0.84, 0, -0.26]} yaw={0.12} look={FRIEND} pose={fp} eyes={{ yaw: 0.35 }} hands={[{ i: 1, dir: [0.55, 0.85, 0.12], up: [0.5, -0.2, -0.85], pose: snapPose(t, list) }]} />
      <Snaps at={tip} t={t} list={list} to={[-0.24, 1.55, 0.05]} s={1.15} />
    </Studio>
  );
};
const Point: React.FC<ShotP> = ({ t, T }) => {
  const go = T.show + 0.45, arrive = go + 0.62, s2 = arrive + 0.06, u = clamp01((t - go) / (arrive - go)), run = u > 0 && u < 1;
  const x = lerp(-1.3, 1.3, u), z = -0.35 - 0.5 * Math.sin(Math.PI * u), side = u < 0.5 ? 1 : -1, i: 0 | 1 = side > 0 ? 1 : 0;
  const s1 = T.at1 + 0.12, list = [s1, s2], cam = shotAt(t, [{ at: 0, c: [-0.32, 1.25, 0], h: 2.5, yaw: -0.05, pitch: 0.05 }, { at: T.at1 - 0.2, dur: 3.4, c: [0.12, 1.25, 0], h: 2.36, yaw: 0.06 }]);
  const w = walk(u * 3.4, 0.9), arm = { to: [side * 0.31, 1.46, 0.2] as V3, pole: [side * 0.8, -0.9, 0] as V3 }, other = { swing: 0.1, bend: 0.3 };
  const fp: ToyPose = run ? { ...w, lean: 0.2, face: { smile: 1, open: 0.4 } } : { arms: i ? [other, arm] : [arm, other], head: { yaw: 0.6 * side }, face: { smile: 1, brow: 0.6, open: bump(t, side > 0 ? s1 + 0.7 : s2 + 0.6, 0.9) * 0.5 } };
  const yaw = run ? Math.PI / 2 : 0.35 * side, hp = wrists(fp, [x, 0, z], yaw)[i].c, tip: V3 = [hp[0] + 0.07 * side, hp[1] + 0.08, hp[2] + 0.05];
  const k1 = smooth((t - T.show + 0.02) / 0.22) * (1 - smooth((t - go - 0.1) / 0.3)), k2 = smooth((t - s2 - 0.22) / 0.22);
  const d1: V3 = [tip[0] + 0.185, tip[1] - 1.29, tip[2]], d2: V3 = [tip[0] - 0.185, tip[1] - 1.29, tip[2]], L: V3 = [-1, 0.28, -0.22], R: V3 = [1, 0.28, -0.22];
  const pose: ToyPose = { arms: [pointArm(0, side > 0 ? d1 : L, k1), pointArm(1, side < 0 ? d2 : R, k2)], head: { yaw: -0.2 * k1 + 0.2 * k2 }, face: { smile: Math.max(k1, k2) > 0.6 ? 0.9 : 0.3, brow: 0.4, blush: 0.5 } };
  return (
    <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg={HOMEBG}>
      <Home />
      <People look={HERO} pose={pose} eyes={SHUT} ears={NOEAR} hands={[pointHand(0, side > 0 ? d1 : L, k1), pointHand(1, side < 0 ? d2 : R, k2)]} />
      <People at={[x, 0, z]} yaw={yaw} look={FRIEND} pose={fp} eyes={{ yaw: run ? 0 : 0.5 * side }} hands={run ? [] : [{ i, dir: [0.5 * side, 0.85, 0.12], up: [0.4 * side, -0.2, -0.85], pose: snapPose(t, list) }]} />
      {run ? null : <Snaps at={tip} t={t} list={list} to={[-side * 0.0 + (side > 0 ? -0.26 : 0.26), 1.56, 0.05]} s={1.2} dur={0.32} />}
    </Studio>
  );
};
const Above: React.FC<ShotP> = ({ t, T }) => {
  const s1 = T.above - 0.12, list = [s1, s1 + 0.75], cam = shotAt(t, [{ at: 0, c: [0.05, 1.72, 0], h: 2.75, yaw: -0.2, pitch: -0.02 }, { at: s1 - 0.7, dur: 2.2, c: [0.12, 1.92, 0], h: 2.3, yaw: 0.05, pitch: -0.04 }]);
  const FA: V3 = [-0.08, 1.36, -0.5], fp: ToyPose = { lean: 0.3, side: -0.1, arms: [{ to: [-0.24, 0.98, 0.26], pole: [-1, -0.2, 0] }, { to: [0.4, 0.98, 0.5], pole: [1, 0.2, 0.2] }], head: { pitch: 0.3, yaw: 0.3 }, face: { smile: 1, brow: 0.7, blush: 0.6 } };
  const hp = wrists(fp, FA, 0)[1].c, tip: V3 = [hp[0] + 0.02, hp[1] - 0.09, hp[2] + 0.05], k = smooth((t - s1 - 0.28) / 0.24), d: V3 = [tip[0] - 0.185, tip[1] - 1.29, tip[2]];
  const pose: ToyPose = { arms: [{ swing: 0.02, bend: 0.2 }, pointArm(1, d, k)], head: { pitch: -0.14 * k, roll: 0.06 * k }, face: { smile: 0.4 + 0.6 * k, brow: 0.5, blush: 0.5 } };
  return (
    <Studio view={cam} at={[0, 1.6, 0]} area={2.4} floor={false} bg={HOMEBG}>
      <Home />
      <group scale={[1, 1.36, 1]}><Ladder at={[-0.08, 0, -0.6]} /></group>
      <People at={FA} look={FRIEND} pose={fp} eyes={{ pitch: -0.4, yaw: 0.2 }} hands={[{ i: 1, dir: [0.1, -0.6, 0.7], up: [0.5, 0.5, 0.6], pose: snapPose(t, list) }]} />
      <People look={HERO} pose={pose} eyes={SHUT} ears={NOEAR} hands={[pointHand(1, d, k)]} />
      <Snaps at={tip} t={t} list={list} to={[0.12, 1.8, 0.05]} s={1.3} dur={0.32} />
    </Studio>
  );
};
const TwoEars: React.FC<ShotP> = ({ t, T }) => {
  const a = pop(t, T.two - 0.05), b = pop(t, T.two + 0.35), open = smooth((t - T.how + 0.05) / 0.25);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.52, 0], h: 1.05, yaw: -0.14, pitch: 0.03 }, { at: T.but, dur: 2.7, c: [0, 1.55, 0], h: 0.86, yaw: 0.1 }]);
  const wig = (o: number) => 1 + 0.22 * bump(t, o, 0.5), e = [screenOf([-0.31, 1.55, 0], cam), screenOf([0.31, 1.55, 0], cam)];
  return (
    <>
      <Studio view={cam} at={[0, 1.4, 0]} area={1.3} floor={false} bg={HOMEBG}>
        <Home />
        <People look={HERO} pose={{ arms: [{ swing: 0 }, { swing: 0 }], head: { roll: 0.09 * open }, face: { smile: open > 0.5 ? 0.1 : 0.4, brow: 0.3 + 0.9 * open, worry: 0.4 * open, blush: 0.5 } }} eyes={open > 0.04 ? { open, pitch: 0.12 } : SHUT} ears={[{ k: clamp01(a), s: wig(T.two - 0.05) }, { k: clamp01(b), s: wig(T.two + 0.35) }]} />
      </Studio>
      <Tag x={e[0].x - 45} y={e[0].y + 135} on={a} size={66} bg="#FFD43B">1</Tag>
      <Tag x={e[1].x + 45} y={e[1].y + 135} on={b} size={66} bg="#FFD43B">2</Tag>
      <Tag x={540} y={236} on={pop(t, T.how)} size={66}>ինչպե՞ս</Tag>
    </>
  );
};

// ================================================================ the head as a room: the brain at work between the two ears (head radius 1)
const OPEN = 0.92;
const shell = (r: number) => keep(`sd-shell${r}`, () => new THREE.SphereGeometry(r, 72, 48, 0, Math.PI * 2, OPEN, Math.PI - OPEN).rotateX(Math.PI / 2));
const MOP: [number, number, number][] = [ // angle round the opening, how far behind its edge, radius
  ...[22, 45, 68, 90, 112, 135, 158].map((a) => [a, 0.24, 0.2] as [number, number, number]), ...[12, 34, 56, 79, 101, 124, 146, 168].map((a) => [a, 0.62, 0.27] as [number, number, number]), ...[25, 60, 90, 120, 155].map((a) => [a, 1.1, 0.34] as [number, number, number]),
];
const EARX = 1.0;
const HeadRoom: React.FC<{ ears: [EarLook, EarLook]; children: React.ReactNode }> = ({ ears, children }) => (
  <group>
    <group scale={[1, 1.05, 1]}>
      <mesh geometry={shell(1)} material={clay(PAPER.skin, { rough: 0.55 })} castShadow receiveShadow />
      <mesh geometry={shell(0.945)} material={clay("#C9DEE2", { rough: 0.9, side: THREE.BackSide })} receiveShadow />
      <mesh position={[0, 0, 0.973 * Math.cos(OPEN)]} material={clay("#EDB48C", { rough: 0.5 })} castShadow><torusGeometry args={[0.973 * Math.sin(OPEN), 0.042, 18, 90]} /></mesh>
    </group>
    <mesh position={[0, -0.64, 0]} material={clay("#EBD7BE", { rough: 0.9 })} receiveShadow><cylinderGeometry args={[0.69, 0.66, 0.04, 56]} /></mesh>
    {MOP.map(([a, d, r], i) => { const b = OPEN + d, x = (a * Math.PI) / 180; return <Ball key={i} at={[Math.cos(x) * Math.sin(b) * (0.96 + 0.96 * r), Math.sin(x) * Math.sin(b) * (0.99 + 0.96 * r), Math.cos(b) * (0.96 + 0.96 * r)]} r={r} mat={clay("#4A3428", { rough: 0.75 })} />; })}
    {ears.map((e, i) => <group key={i} scale={[i ? -1 : 1, 1, 1]}><group position={[-EARX, -0.06, -0.02]} rotation={[0, -Math.PI / 2 + 0.8, 0]} scale={0.68 * (e.s ?? 1)}><EarMesh l={e} /></group></group>)}
    <Seg a={[0, -0.9, -0.12]} b={[0, -1.4, -0.12]} r={0.3} mat={clay(PAPER.skin, { rough: 0.55 })} />
    <Ball at={[0, -2.02, -0.12]} r={[1.2, 0.72, 0.6]} mat={clay(INKY.teal, { rough: 0.8 })} />
    {children}
  </group>
);
// a stopwatch: k = how much of its face the hand has swept
const StopW: React.FC<{ at: V3; s?: number; k?: number; rot?: V3; live?: number }> = ({ at, s = 1, k = 0, rot, live = 0 }) => {
  const a = Math.max(0, k) * Math.PI * 2;
  return s <= 0.02 ? null : (
    <group position={at} rotation={rot} scale={s}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(TIME)} castShadow><cylinderGeometry args={[1, 1, 0.28, 64]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.84, 0.84, 0.28, 64]} /></mesh>
      {k > 0.005 ? <mesh position={[0, 0, 0.175]} material={clay("#9CCBF0", { rough: 0.6, side: THREE.DoubleSide })}><circleGeometry args={[0.76, 60, Math.PI / 2 - a, a]} /></mesh> : null}
      {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.7 * Math.sin((i * Math.PI) / 6), 0.7 * Math.cos((i * Math.PI) / 6), 0.18]} size={i % 3 ? [0.035, 0.1, 0.02] : [0.06, 0.18, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay(INKY.dark)} shadow={false} />)}
      <Seg a={[0, 0, 0.22]} b={[0.62 * Math.sin(a), 0.62 * Math.cos(a), 0.22]} r={0.045} mat={clay(live > 0.5 ? RED : INKY.dark)} shadow={false} />
      <Ball at={[0, 0, 0.22]} r={0.09} mat={clay(INKY.dark)} shadow={false} />
      <mesh position={[0, 1.12 - 0.08 * live, 0]} material={metal()} castShadow><cylinderGeometry args={[0.13, 0.13, 0.3, 24]} /></mesh>
      {[-0.7, 0.7].map((q) => <group key={q} rotation={[0, 0, q]}><mesh position={[0, 1.07, 0]} material={metal()} castShadow><cylinderGeometry args={[0.09, 0.09, 0.2, 20]} /></mesh></group>)}
    </group>
  );
};
// one wave front that spreads from o: an arc from a0 to a1 (angles in the picture's plane), radius r
const Front: React.FC<{ o: V3; r: number; a0: number; a1: number; w: number; k: number }> = ({ o, r, a0, a1, w, k }) => {
  if (r < 0.05 || k <= 0.03 || a1 - a0 < 0.02) return null;
  const q = Math.max(0.05, Math.round(r / 0.05) * 0.05), g = once(`sd-f${q.toFixed(2)}|${a0.toFixed(2)}|${a1.toFixed(2)}|${w}`, () => new THREE.TorusGeometry(q, w, 10, Math.max(8, Math.ceil((a1 - a0) * q * 26)), a1 - a0).rotateZ(a0));
  return <mesh position={o} scale={[r / q, r / q, 1]} geometry={g} material={k > 0.95 ? clay(SOUND, { rough: 0.35, emissive: SOUND, glow: 0.55 }) : fade(SOUND, k, { rough: 0.35, emissive: SOUND, glow: 0.55 })} />;
};
const HAND_S = 4.0;
const SRC: V3 = [-1.72, 0.12, 0.1]; // the friend's fingers beside the head
const FriendHand: React.FC<{ t: number; list: number[] }> = ({ t, list }) => (
  <group>
    <Hand at={[SRC[0] - 0.3, SRC[1] - 0.42, SRC[2] - 0.05]} q={aimHand([0.42, 0.9, 0.08], [0.45, -0.2, -0.85])} th={-1} pose={snapPose(t, list) as HandPose} scale={HAND_S} />
    <Seg a={[SRC[0] - 0.4, SRC[1] - 0.63, SRC[2] - 0.05]} b={[SRC[0] - 0.75, SRC[1] - 2.4, SRC[2] - 0.3]} r={0.24} r2={0.3} mat={clay("#F2C230", { rough: 0.8 })} />
  </group>
);
const WIRE = (s: 1 | -1): V3[] => [[s * 0.93, -0.1, 0.12], [s * 0.7, -0.16, 0.3], [s * 0.5, -0.36, 0.42], [s * 0.3, -0.44, 0.5]];
const LEFTX = 0.64, RIGHTX = 2.78; // from the source to the two ears
// what the brain does in the head-room: loud = the two pink meters, watch = the stopwatch in its hands
const Room: React.FC<{ t: number; watch?: number; sweep?: number; live?: number; loud?: [number, number]; loudOn?: number; face?: React.ComponentProps<typeof BrainToy>["pose"]; pulse?: [number, number]; ears?: [EarLook, EarLook]; lean?: number; dim?: boolean; children?: React.ReactNode }> = ({ t, watch = 0, sweep = 0, live = 0, loud = [0, 0], loudOn = 0, face = {}, pulse = [-1, -1], ears = NOEAR, lean = 0, children }) => (
  <HeadRoom ears={ears}>
    <group position={[0.1 * lean, 0, 0]}><BrainToy at={[-0.26 * lean, -0.62, 0.08]} scale={1.16} yaw={0.15 * lean} pose={face} /></group>
    {[-1, 1].map((s) => <Nerve key={s} name={`sd-w${s}`} pts={WIRE(s as 1 | -1)} pulse={pulse[s < 0 ? 0 : 1]} color={TIME} on={watch > 0.05 ? 1 : 0} r={0.018} />)}
    {watch > 0.02 ? <StopW at={[0.44 * lean, lerp(-0.44, -0.28, lean), 0.62]} s={lerp(0.225, 0.34, lean) * watch} k={sweep} live={live} rot={[0, 0, -0.06 * lean + 0.02 * Math.sin(t * 9) * live]} /> : null}
    {loudOn > 0.02 ? [-1, 1].map((s) => <group key={s} position={[s * 0.6, -0.6, 0.3]} scale={0.72 * loudOn}><Meter at={[0, 0, 0]} k={Math.round(loud[s < 0 ? 0 : 1] * 50) / 50} color={LOUD} h={1.15} /></group>) : null}
    {children}
  </HeadRoom>
);
const holdWatch = (g = 0): [V3, V3] => [[-0.25, -0.27 + 0.02 * g, 0.42], [0.25, -0.27 + 0.02 * g, 0.42]];

// ================================================================ time
const Time: React.FC<ShotP> = ({ t, T }) => {
  const w = pop(t, T.timeW - 0.25), again = t > T.delay - 0.1;
  const s1 = T.comes - 0.05, hitL = T.left + 0.4, hitR = T.sooner + 0.12, v = (RIGHTX - LEFTX) / (hitR - hitL), r1 = LEFTX + (t - hitL) * v; // slowed down
  const s2 = T.delay + 0.25, h2 = s2 + 0.35, h3 = T.us700 - 0.15, v2 = (RIGHTX - LEFTX) / (h3 - h2), r2 = LEFTX + (t - h2) * v2;
  const list = [s1 - 0.1, s2 - 0.05], r = again ? r2 : r1, hl = again ? h2 : hitL, hr = again ? h3 : hitR;
  const sweep = clamp01((t - hl) / (hr - hl)) * 0.7, live = t > hl && t < hr ? 1 : 0, eL = clamp01((t - hl) / 0.08) * (1 - smooth((t - hr - 0.5) / 0.5)), eR = clamp01((t - hr) / 0.08) * (1 - smooth((t - hr - 0.5) / 0.5));
  const cam = shotAt(t, [{ at: 0, c: [0, -0.1, 0], h: 3.3, yaw: 0.16, pitch: 0.05 }, { at: T.time.start, dur: 1.8, c: [0, -0.08, 0], h: 2.7, yaw: 0.02 }, { at: T.if - 0.2, dur: 1.2, c: [-0.18, -0.08, 0], h: 4.0, yaw: -0.05 }, { at: T.left, dur: 3, c: [-0.14, -0.06, 0], h: 3.85, yaw: 0.04 }, { at: T.us700 - 0.5, dur: 1.4, c: [0, 0.0, 0.3], h: 2.75, yaw: 0.0 }]);
  const show = t > T.if - 0.35, L = screenOf([-1.2, -0.62, 0.2], cam), R = screenOf([1.2, -0.62, 0.2], cam), near = T.us700 - 0.4;
  return (
    <>
      <Studio view={cam} at={[0, -0.2, 0]} area={3.2} floor={false} bg="#FFF7EE">
        <Room t={t} watch={w} sweep={t < hl ? 0 : sweep} live={live} ears={[{ c: TIME, k: eL, s: 1 + 0.12 * bump(t, hl, 0.4) }, { c: TIME, k: eR, s: 1 + 0.12 * bump(t, hr, 0.4) }]} pulse={[(t - hl) / 0.3, (t - hr) / 0.3]}
          face={{ arms: w > 0.1 ? holdWatch(live) : undefined, hop: 0.02 * bump(t, hl, 0.3) + 0.03 * bump(t, hr, 0.35), face: { smile: t > hr ? 1 : 0.5, look: show && !live && t < hl ? [-1.2, 0.1] : live ? [lerp(-1.2, 1.2, clamp01((t - hl) / (hr - hl))), 0.1] : [0, -0.6], brow: live ? 0.8 : 0.3, open: bump(t, hl, 0.5) * 0.35 } }} />
        {show ? <FriendHand t={t} list={list} /> : null}
        {show ? <Burst at={[SRC[0], SRC[1], 0.3]} k={(t - lastSnap(t, list)) / 0.6} s={3.6} /> : null}
        {show ? [0, 0.16, 0.32].map((o, i) => { const q = r - o; return q < 0.05 || t < (again ? s2 : s1) ? null : <Front key={i} o={[SRC[0], SRC[1], 1.22]} r={q} a0={-0.62} a1={0.62} w={0.034 - 0.009 * i} k={(0.94 - 0.3 * i) * clamp01((3.35 - r) / 0.35)} />; }) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.timeW - 0.1) * (1 - ramp(t, T.us700 - 0.35, 0.25))} size={56} bg="#BFE0F7">1. ժամանակ</Tag>
      {show && t < near ? <><Tag x={L.x} y={L.y} on={pop(t, T.if)} size={48} bg={t > hl ? TIME : "#FFFFFF"} ink={t > hl ? "#FFFFFF" : undefined}>ձախ</Tag><Tag x={R.x} y={R.y} on={pop(t, T.if + 0.15)} size={48} bg={t > hr ? TIME : "#FFFFFF"} ink={t > hr ? "#FFFFFF" : undefined}>աջ</Tag></> : null}
      <Tag x={540} y={236} on={pop(t, T.us700 - 0.1)} size={56} bg="#BFE0F7">մոտ 700 միկրովայրկյան</Tag>
      <Tag x={540} y={338} on={pop(t, T.us700 + 0.7)} size={44}>= 0,0007 վայրկյան</Tag>
    </>
  );
};
// 700 and 15 microseconds as two bars of one scale
const Tiny: React.FC<ShotP> = ({ t, T }) => {
  const L = 2.36, x0 = -1.18, k = smooth((t - T.and + 0.1) / 0.7), g = pop(t, T.us15 - 0.75), tiny = (L * 15) / 700, look = smooth((t - T.us15 + 0.8) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.9, yaw: 0.12, pitch: 0.06 }, { at: T.and, dur: 3.6, c: [-0.06, 0.9, 0], h: 2.62, yaw: -0.06 }]);
  const lens: V3 = [x0 + 0.03, 0.92, 0.42], b: V3 = [-0.45, 0, 0.15];
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.1}>
        <RBox at={[0, 1.5, -0.16]} size={[2.75, 1.5, 0.05]} r={0.02} mat={clay("#E3EEF3", { rough: 0.8 })} />
        {[-1.2, 1.2].map((x) => <Seg key={x} a={[x, 0.02, -0.2]} b={[x, 2.2, -0.2]} r={0.03} mat={clay("#C9A27A")} />)}
        <RBox at={[x0 + (L * k) / 2, 1.78, -0.08]} size={[Math.max(0.05, Math.round(L * k * 50) / 50), 0.24, 0.1]} r={0.02} mat={gloss(TIME)} />
        {g > 0.05 ? <RBox at={[x0 + tiny / 2, 1.1, -0.08]} size={[tiny, 0.24, 0.1]} r={0.008} mat={gloss(TIME)} /> : null}
        <Seg a={[x0 - 0.02, 0.9, -0.12]} b={[x0 - 0.02, 2.02, -0.12]} r={0.009} mat={clay(INKY.dark)} />
        <BrainToy at={b} scale={0.82} yaw={-0.32} pose={{ hop: 0.03 * Math.abs(Math.sin(t * 5)) * clamp01(g), arms: [[-0.52 - 0.12 * look, lerp(0.05, 0.42, look), 0.3], [0.46, 0.12 + 0.2 * clamp01(g), 0.15]], face: { smile: 1, look: [-0.9, 0.6], brow: 0.7 } }} />
        <group position={[lerp(-0.95, lens[0], look), lerp(0.5, 1.1, look), lens[2]]}>
          <mesh material={metal("#D2A64C")} castShadow><torusGeometry args={[0.21, 0.026, 16, 56]} /></mesh>
          <mesh position={[0, 0, -0.005]} material={clay("#E8F4FA", { opacity: 0.55, rough: 0.05, coat: 1 })}><circleGeometry args={[0.2, 48]} /></mesh>
          {g > 0.3 && look > 0.8 ? <RBox at={[0.0, 0, 0.004]} size={[0.11, 0.26, 0.006]} r={0.002} mat={gloss(TIME)} shadow={false} /> : null}
          <Seg a={[0.15, -0.15, 0]} b={[0.27, -0.29, 0]} r={0.027} mat={clay("#8A4B2A")} />
        </group>
      </Studio>
      <Tag p={[0.55, 1.78, 0]} view={cam} dy={-92} on={pop(t, T.and + 0.2)} size={48}>700 միկրովայրկյան</Tag>
      <Tag p={[0.42, 1.12, 0]} view={cam} on={pop(t, T.us15 - 0.05)} size={52} bg="#FFD43B">10-20 միկրովայրկյան</Tag>
    </>
  );
};

// ================================================================ loudness: a zurna and a dhol
const Hatp: React.FC = () => <><Lathe at={[0, 0.1, -0.02]} name="sd-papakh" pts={[[0, 0], [0.222, 0], [0.235, 0.05], [0.225, 0.19], [0.18, 0.225], [0, 0.23]]} mat={clay("#2E2830", { rough: 1 })} /></>;
const Mous: React.FC = () => <>{[-1, 1].map((s) => <Seg key={s} a={[s * 0.008, -0.052, 0.205]} b={[s * 0.085, -0.075, 0.185]} r={0.02} r2={0.009} mat={clay("#2E2830", { rough: 0.9 })} />)}</>;
const Vest: React.FC = () => <>{[-1, 1].map((s) => <Seg key={s} a={[s * 0.1, 0.06, 0.112]} b={[s * 0.115, 0.42, 0.105]} r={0.045} mat={clay("#2E2830", { rough: 0.8 })} />)}<RBox at={[0, 0.0, 0]} size={[0.34, 0.07, 0.262]} r={0.03} mat={clay("#F2C230")} /></>;
const MUSIC: ToyLook = { top: "#C23B3B", hair: "#2E2830", style: "short", logo: false, legs: "#3B3642" };
const PLAYX = -1.24;
const Zurna: React.FC<{ t: number; on: boolean }> = ({ t, on }) => {
  const b = on ? Math.sin(t * 13) : 0, pose: ToyPose = { lean: -0.05, arms: [{ to: [-0.045, 1.395 + 0.004 * b, 0.42], pole: [-1, -0.8, 0.2] }, { to: [0.045, 1.41, 0.32], pole: [1, -0.8, 0.2] }], head: { pitch: -0.05 }, face: { eyes: 0, smile: 0, blush: 1, brow: 0.6 } };
  return (
    <group position={[PLAYX, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <People look={MUSIC} pose={pose} eyes={{ open: 0.75 }} onHead={<><Hatp /><Mous />{[-1, 1].map((s) => <Ball key={s} at={[s * 0.125, -0.075, 0.13]} r={0.056 + 0.006 * b} mat={clay("#F2A78C", { rough: 0.55 })} shadow={false} />)}</>} onTorso={<Vest />} hands={[{ i: 0, dir: [0.7, 0.3, 0.5], up: [-0.3, 0.9, 0.2], pose: "open" }, { i: 1, dir: [-0.7, 0.3, 0.5], up: [0.3, 0.9, 0.2], pose: "open" }]} />
      <group position={[0, 1.482, 0.2]} rotation={[Math.PI / 2 - 0.05, 0, 0]}>
        <Lathe at={[0, 0, 0]} name="sd-zurna" pts={[[0, 0], [0.007, 0], [0.007, 0.05], [0.022, 0.056], [0.021, 0.24], [0.027, 0.32], [0.05, 0.385], [0.078, 0.42], [0.066, 0.418], [0.03, 0.34], [0, 0.32]]} mat={gloss("#A85A2A")} />
        {[0.1, 0.14, 0.18, 0.22].map((y) => <Ball key={y} at={[0, y, -0.021]} r={[0.006, 0.006, 0.003]} mat={clay("#3A1E12")} shadow={false} />)}
        <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal("#E3BE63")}><torusGeometry args={[0.027, 0.005, 10, 30]} /></mesh>
      </group>
    </group>
  );
};
const dholGeo = () => build("sd-dhol", () => {
  const o: Part[] = [{ g: once("sd-dc", () => new THREE.CylinderGeometry(0.215, 0.215, 0.36, 44).rotateZ(Math.PI / 2)), c: "#B5652B" }];
  for (const s of [-1, 1]) o.push({ g: once("sd-dt", () => new THREE.TorusGeometry(0.217, 0.018, 12, 44).rotateY(Math.PI / 2)), c: "#8A4B2A", at: [s * 0.165, 0, 0] }, { g: once("sd-dm", () => new THREE.CylinderGeometry(0.205, 0.205, 0.012, 44).rotateZ(Math.PI / 2)), c: "#F7E9D0", at: [s * 0.182, 0, 0] });
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, b = ((i + 0.5) / 14) * Math.PI * 2, c = ((i + 1) / 14) * Math.PI * 2, R = 0.221; o.push(stick([-0.16, R * Math.cos(a), R * Math.sin(a)], [0.16, R * Math.cos(b), R * Math.sin(b)], 0.005, 0.005, "#FFFFFF"), stick([0.16, R * Math.cos(b), R * Math.sin(b)], [-0.16, R * Math.cos(c), R * Math.sin(c)], 0.005, 0.005, "#FFFFFF")); }
  return o;
});
const BEAT = 0.62;
const Dhol: React.FC<{ t: number }> = ({ t }) => {
  const p = ((t % BEAT) + BEAT) % BEAT / BEAT, hit = Math.pow(Math.max(0, 1 - p * 2.2), 2), up = Math.sin(Math.PI * p);
  const pose: ToyPose = { side: 0.02 * Math.sin(t * 5), arms: [{ to: [-0.33, 1.02 + 0.1 * up, 0.24], pole: [-1, -0.4, -0.2] }, { to: [0.35 + 0.05 * up, 1.0 + 0.16 * up, 0.25], pole: [1, -0.3, -0.2] }], head: { roll: 0.07 * Math.sin(t * 5), yaw: 0.35 }, face: { smile: 1, brow: 0.4, blush: 0.7 } };
  return (
    <group position={[PLAYX + 0.1, 0, -0.1]} rotation={[0, 0.3, 0]}>
      <People look={{ ...MUSIC, top: "#C23B3B" }} pose={pose} eyes={{ yaw: 0.35 }} onHead={<><Hatp /><Mous /></>} onTorso={<Vest />} hands={[{ i: 0, dir: [0.75, -0.3, 0.3], up: [-0.2, 0.9, 0.2], pose: "flat" }, { i: 1, dir: [-0.75, -0.35, 0.2], up: [0.3, 0.9, 0.1], pose: "flat" }]} />
      <group position={[0, 0.98, 0.31]} scale={[1, 1 + 0.03 * hit, 1 + 0.03 * hit]}><Built g={dholGeo()} mat={undefined} /></group>
      <Tube name="sd-strap" pts={[[-0.14, 1.12, 0.27], [-0.17, 1.33, 0.09], [0, 1.42, -0.02], [0.17, 1.33, 0.09], [0.14, 1.12, 0.27]]} r={0.014} mat={clay("#2E2830")} />
    </group>
  );
};
const HC: V3 = [0, 1.577, 0];
// the shadow of the head: a flat wedge from x0 to x1 that fades out with distance and at its sides
const wedge = (half: number, x0: number, x1: number) => once(`sd-w${half.toFixed(3)}|${x0.toFixed(2)}`, () => {
  const n = 24, m = 20, pos: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color("#3A3346");
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, v = -1 + (2 * j) / m, x = lerp(x0, x1, u); pos.push(x, Math.tan(half) * x * v * 1.02, 0); col.push(c.r, c.g, c.b, 0.62 * Math.pow(1 - u, 0.9) * (1 - Math.pow(Math.abs(v), 6))); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + 1, d = a + m + 1; idx.push(a, d, b, b, d, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); return g;
});
const shadeMat = (k: number) => once(`sd-shade${q10(k)}`, () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: q10(k), depthWrite: false, side: THREE.DoubleSide }));
const Level: React.FC<ShotP> = ({ t, T }) => {
  const low = t > T.low - 0.2, o: V3 = low ? [-0.82, 1.08, 0.0] : [PLAYX + 0.66, 1.51, 0], dist = Math.hypot(HC[0] - o[0], HC[1] - o[1]), dir = Math.atan2(HC[1] - o[1], HC[0] - o[0]), half = Math.asin(0.235 / dist);
  const shade = low ? 0 : smooth((t - T.shade + 0.1) / 0.5) * (t < T.only - 0.2 ? 1 : lerp(1, 0.8, 0.5 + 0.5 * Math.sin(t * 2)));
  const v = low ? 1.0 : 0.85, step = low ? 0.4 : 0.115, n = low ? 6 : 18, a = low ? T.low - 0.15 : T.head - 0.7, rMax = low ? 2.15 : 1.9, span = low ? 0.85 : 0.92;
  const far = low ? lerp(0.1, 0.8, smooth((t - T.round) / 0.9)) : lerp(0.12, 0.26, 0.5 + 0.5 * Math.sin(t * 9) * 0.5) * clamp01((t - a - 1) / 0.5), nearK = (low ? 0.88 : 0.9) * clamp01((t - a - 0.5) / 0.4) + 0.03 * Math.sin(t * 11);
  const cam = shotAt(t, [{ at: 0, c: [-0.26, 1.36, 0], h: 2.16, yaw: low ? 0.1 : -0.12, pitch: 0.05 }, { at: a, dur: low ? 3.6 : 7, c: [-0.22, 1.38, 0], h: 1.98, yaw: low ? -0.05 : 0.07 }]);
  const pose: ToyPose = { arms: [{ swing: 0.02, bend: 0.2 }, { swing: 0.02, bend: 0.2 }], head: { roll: low ? 0.06 * Math.sin((t / BEAT) * Math.PI) : -0.07 - 0.01 * Math.sin(t * 20) }, face: { eyes: 1, smile: low ? 0.8 : -0.5, worry: low ? 0 : 0.8, blush: 0.5 } };
  const M = [screenOf([-0.475, 0.7, 0.3], cam), screenOf([0.475, 0.7, 0.3], cam)];
  return (
    <>
      <Studio view={cam} at={[-0.1, 1.1, 0]} area={2.1}>
        {low ? <Dhol t={t - T.low} /> : <Zurna t={t} on={t > a} />}
        <People look={HERO} pose={pose} eyes={{ open: low ? 1 : 0.55, yaw: -0.35 }} ears={[{ c: LOUD, k: 0.5 + 0.3 * Math.sin(t * 9), s: low ? 1 : 1 + 0.04 * Math.sin(t * 30) }, { c: LOUD, k: low ? far * 0.7 : 0 }]} />
        {Array.from({ length: n }, (_, i) => {
          const r = (((t - a) * v - i * step) % (n * step) + n * step) % (n * step);
          if ((t - a) * v < i * step && (t - a) * v - i * step < 0) return null;
          if (r > rMax) return null;
          const k = clamp01((r - 0.05) / 0.1) * clamp01((rMax - r) / 0.5), w = low ? 0.019 : 0.0085, cut = !low && r > dist - 0.05;
          return cut ? <React.Fragment key={i}><Front o={[o[0], o[1], -0.05]} r={r} a0={dir - span} a1={dir - half} w={w} k={k} /><Front o={[o[0], o[1], -0.05]} r={r} a0={dir + half} a1={dir + span} w={w} k={k} /></React.Fragment> : <Front key={i} o={[o[0], o[1], -0.05]} r={r} a0={dir - span} a1={dir + span} w={w} k={k} />;
        })}
        {shade > 0.02 ? <mesh position={[o[0], o[1], -0.07]} rotation={[0, 0, dir]} geometry={wedge(half, dist + 0.08, dist + 1.25)} material={shadeMat(shade)} /> : null}
        {[-0.36, 0.36].map((x, i) => <group key={x} position={[x * 1.32, 0.8, 0.3]} scale={0.56 * pop(t, (low ? T.low - 0.1 : T.head + 0.1) + 0.15 * i)}><Meter at={[0, 0, 0]} k={Math.round(clamp01(i ? far : nearK) * 50) / 50} color={LOUD} h={1.1} /></group>)}
      </Studio>
      {low ? <Tag x={540} y={236} on={pop(t, T.low - 0.05)} size={60}>բամբ ձայն</Tag> : <>
        <Tag x={540} y={236} on={pop(t, T.shade - 0.05) * (1 - ramp(t, T.only - 0.25, 0.2))} size={60} bg="#D9D3DC">ձայնի ստվեր</Tag>
        <Tag x={540} y={236} on={pop(t, T.high - 0.1)} size={60}>զիլ ձայն</Tag>
        <Tag x={M[0].x} y={M[0].y} on={pop(t, T.weak - 0.6)} size={42} bg="#F9C6DA">ուժեղ</Tag><Tag x={M[1].x} y={M[1].y} on={pop(t, T.weak - 0.1)} size={42} bg="#F9C6DA">թույլ</Tag></>}
      {low ? <Tag x={M[1].x + 40} y={M[1].y} on={pop(t, T.round + 0.6)} size={42} bg="#F9C6DA">գրեթե նույնը</Tag> : null}
    </>
  );
};
// the brain with its two pink meters; later it leans on the stopwatch
const Meters: React.FC<ShotP> = ({ t, T }) => {
  const late = t > T.there - 0.5, a = late ? T.there - 0.3 : T.level.start, lean = late ? smooth((t - T.leans + 0.25) / 0.6) : 0, b = 0.05 * Math.sin(t * 8);
  const cam = shotAt(t, [{ at: 0, c: [0, -0.12, 0], h: 3.0, yaw: late ? -0.12 : 0.14, pitch: 0.05 }, { at: a, dur: 2.6, c: [0, -0.12, 0], h: late ? 2.35 : 2.55, yaw: late ? 0.06 : -0.04 }]);
  const on = pop(t, late ? a - 1 : T.loud - 0.35), l: [number, number] = late ? [0.62 + b, 0.6 - b] : [clamp01((t - T.loud) / 0.5) * (0.85 + b), clamp01((t - T.loud) / 0.5) * (0.3 - b * 0.5)];
  return (
    <>
      <Studio view={cam} at={[0, -0.2, 0]} area={2.6} floor={false}>
        <Room t={t} watch={late ? pop(t, T.leans - 0.55) : 0} sweep={0.55} lean={lean} loud={l} loudOn={late ? on * (1 - 0.0 * lean) : on} ears={late ? NOEAR : [{ c: LOUD, k: clamp01((t - T.loud) / 0.3) }, { c: LOUD, k: 0.3 * clamp01((t - T.loud) / 0.3) }]}
          face={late ? { roll: 0.16 * lean, arms: lean > 0.3 ? [[-0.44, -0.12, 0.2], [0.52, 0.16, 0.42]] : [[-0.58, 0.16, 0.2], [0.58, 0.16, 0.2]], face: { smile: lean > 0.4 ? 1 : -0.2, look: lean > 0.4 ? [0.7, -0.5] : [Math.sin(t * 7) > 0 ? 1 : -1, 0], brow: 0.6, worry: lean > 0.4 ? 0 : 0.8 } }
            : { arms: on > 0.2 ? [[-0.52, 0.05 + b, 0.25], [0.52, -0.05, 0.25]] : undefined, face: { smile: 0.8, look: [t < T.loud + 0.5 ? -0.9 : 0.9, 0], brow: 0.5 } }} />
      </Studio>
      <Tag x={540} y={236} on={late ? 0 : pop(t, T.loud - 0.1)} size={56} bg="#F9C6DA">2. ուժգնություն</Tag>
      <Tag x={540} y={236} on={late ? pop(t, T.onTime - 0.05) : 0} size={56} bg="#BFE0F7">ժամանակ</Tag>
    </>
  );
};

// ================================================================ the gap: front, back, above
const Three: React.FC<ShotP> = ({ t, T }) => {
  const s1 = T.front - 0.05, s2 = T.back - 0.05, s3 = T.top - 0.05;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 1.6, yaw: 0.3, pitch: 0.04 }, { at: T.cone.start, dur: 2.0, c: [0, 1.36, 0], h: 2.95, yaw: 0.06 }, { at: T.top - 0.7, dur: 1.4, c: [0, 1.6, 0], h: 3.15, yaw: -0.05 }]);
  const arm = (y: number, z: number) => ({ to: [0.06, y, z] as V3, pole: [0.8, -0.9, 0] as V3 }), idle = { swing: 0.03, bend: 0.25 };
  const fp = (a: number): ToyPose => ({ hip: 0.026, arms: [idle, arm(1.5, 0.34)], face: { smile: 1, brow: 0.5, open: 0.3 * bump(t, a + 0.1, 0.6) } });
  const lp: ToyPose = { lean: 0.5, arms: [{ to: [-0.24, 0.98, 0.32], pole: [-1, -0.2, 0] }, { to: [0.06, 1.12, 0.55], pole: [0.8, -0.3, 0.4] }], head: { pitch: 0.4 }, face: { smile: 1 } };
  const A: V3 = [1.12, 0, 0], B: V3 = [-1.12, 0, 0], C: V3 = [0.0, 1.02, -0.55], hp = [wrists(fp(s1), A, -Math.PI / 2)[1].c, wrists(fp(s2), B, Math.PI / 2)[1].c, wrists(lp, C, 0)[1].c];
  const tips: V3[] = [[hp[0][0] - 0.08, hp[0][1] + 0.08, hp[0][2]], [hp[1][0] + 0.08, hp[1][1] + 0.08, hp[1][2]], [hp[2][0] - 0.02, hp[2][1] - 0.09, hp[2][2] + 0.04]], to: V3[] = [[0.27, 1.55, 0.06], [-0.27, 1.55, 0.06], [0, 1.84, 0.06]];
  const p = [pop(t, s1 - 0.4), pop(t, s2 - 0.4), pop(t, s3 - 0.4)];
  const last = Math.max(...[s1, s2, s3].filter((a) => t > a), -9), lost = bump(t, last + 0.3, 1.2);
  return (
    <Studio view={cam} at={[0, 1.2, 0]} area={2.6} floor={false} bg={HOMEBG}>
      <Home />
      <People look={HERO} yaw={Math.PI / 2} pose={{ hip: 0.026, arms: [idle, idle], head: { yaw: -0.25 + 0.12 * Math.sin(t * 5) * lost, roll: 0.05 * lost }, face: { smile: 0.1, worry: 0.7, brow: 0.7 } }} eyes={SHUT} ears={[{ s: 1.5 + 0.18 * lost, k: 0 }, { s: 1.5 }]} />
      {p[0] > 0.02 ? <People at={A} yaw={-Math.PI / 2} scale={Math.min(1, p[0])} look={FRIEND} pose={fp(s1)} eyes={{}} hands={[{ i: 1, dir: [0, 0.85, 0.5], up: [1, 0.1, 0], pose: snapPose(t, [s1, s1 + 1.6]) }]} /> : null}
      {p[1] > 0.02 ? <People at={B} yaw={Math.PI / 2} scale={Math.min(1, p[1])} look={FRIEND2} pose={fp(s2)} eyes={{}} hands={[{ i: 1, dir: [0, 0.85, 0.5], up: [1, 0.1, 0], pose: snapPose(t, [s2, s2 + 1.2]) }]} /> : null}
      {p[2] > 0.02 ? <><group scale={[1, Math.min(1, p[2]), 1]}><Ladder at={[0, 0, -0.65]} /></group><People at={C} scale={Math.min(1, p[2])} look={FRIEND3} pose={lp} eyes={{ pitch: -0.4 }} hands={[{ i: 1, dir: [-0.1, -0.75, 0.6], up: [0.1, 0.5, 0.9], pose: snapPose(t, [s3]) }]} /></> : null}
      {[[s1, s1 + 1.6], [s2, s2 + 1.2], [s3]].map((l, i) => <Snaps key={i} at={tips[i]} t={t} list={l} to={to[i]} s={1.35} dur={0.4} />)}
    </Studio>
  );
};
const Equal: React.FC<ShotP> = ({ t, T }) => {
  const s1 = T.both - 0.35, hit = T.once - 0.05, r = lerp(0.35, 1.72, clamp01((t - s1) / (hit - s1))) + Math.max(0, t - hit) * 1.2, e = clamp01((t - hit) / 0.08) * (1 - smooth((t - T.silent) / 0.5)), loud = clamp01((t - T.same) / 0.4), mute = smooth((t - T.silent + 0.1) / 0.5), ask = smooth((t - T.what + 0.1) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.2, 0], h: 3.7, yaw: 0.14, pitch: 0.05 }, { at: s1, dur: 3.4, c: [0, 0.05, 0], h: 3.15, yaw: -0.04 }, { at: T.what - 0.3, dur: 1.2, c: [0, -0.05, 0], h: 2.7, yaw: 0.05 }]);
  const g = 0.05 * Math.sin(t * 9) * (1 - mute), S0: V3 = [0, 1.62, 1.22];
  return (
    <>
      <Studio view={cam} at={[0, -0.1, 0]} area={3} floor={false}>
        <Room t={t} watch={1} sweep={0} loud={[loud * (0.62 + g) * (1 - 0.0 * mute), loud * (0.62 + g)]} loudOn={pop(t, T.same - 0.3)} ears={[{ c: ask > 0.1 ? EARC : TIME, k: Math.max(e, ask), s: 1 + 0.12 * bump(t, hit, 0.4) + 0.12 * bump(t, T.what + 0.5, 0.5) }, { c: ask > 0.1 ? EARC : TIME, k: Math.max(e, ask), s: 1 + 0.12 * bump(t, hit, 0.4) + 0.12 * bump(t, T.what + 0.5, 0.5) }]} pulse={[(t - hit) / 0.3, (t - hit) / 0.3]}
          face={{ arms: mute > 0.3 ? [[-0.6, 0.18, 0.22], [0.6, 0.18, 0.22]] : holdWatch(), roll: 0.05 * mute * Math.sin(t * 3), face: { smile: mute > 0.3 ? -0.6 : 0.2, worry: mute, brow: 0.4 + 0.4 * ask, look: ask > 0.2 ? [1.0, 0.5] : [0, -0.6], open: 0 } }} />
        {[0, 0.16, 0.32].map((o, i) => r - o > 0.1 ? <Front key={i} o={S0} r={r - o} a0={-Math.PI / 2 - 0.95} a1={-Math.PI / 2 + 0.95} w={0.034 - 0.009 * i} k={(0.94 - 0.3 * i) * clamp01((2.5 - r) / 0.5) * clamp01((t - s1) / 0.2)} /> : null)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.once - 0.1) * (1 - ramp(t, T.silent - 0.3, 0.2))} size={54} bg="#BFE0F7">միաժամանակ</Tag>
      <Tag x={540} y={338} on={pop(t, T.same) * (1 - ramp(t, T.silent - 0.3, 0.2))} size={50} bg="#F9C6DA">նույն ուժգնությամբ</Tag>
      <Tag x={540} y={270} on={pop(t, T.silent - 0.05) * (1 - ramp(t, T.what - 0.15, 0.15))} size={60} bg="#D9D3DC">լռում են</Tag>
    </>
  );
};

// ================================================================ the ear, close (10 times the kit's head)
const EARHAIR: [number, number, number][] = [[-0.95, 0.35, 0.36], [-0.82, 0.78, 0.4], [-0.45, 1.08, 0.42], [0.02, 1.16, 0.4], [0.48, 1.0, 0.38], [-1.35, 0.0, 0.42], [-1.3, 0.62, 0.46], [-0.85, 1.35, 0.46], [-0.2, 1.62, 0.46], [0.5, 1.5, 0.44], [0.98, 1.24, 0.38], [-1.15, -0.5, 0.36], [-0.98, -0.12, 0.3], [-1.75, 0.3, 0.45], [-1.7, -0.5, 0.42], [1.1, 1.75, 0.45], [1.5, 1.4, 0.36]];
const EarHead: React.FC<{ l?: EarLook; s?: number }> = ({ l, s = 1 }) => (
  <group>
    <Ball at={[0.12, 0.12, -2.07]} r={[2.0, 2.1, 2.0]} mat={clay(PAPER.skin, { rough: 0.55 })} /><Ball at={[2.16, -0.1, -2.0]} r={[0.26, 0.22, 0.24]} mat={clay(PAPER.skin, { rough: 0.55 })} />
    {EARHAIR.map(([x, y, r], i) => <Ball key={i} at={[x, y, -0.02 - 0.24 * Math.hypot(x, y - 0.1) * Math.hypot(x, y - 0.1) * 0.75]} r={r} mat={clay("#4A3428", { rough: 0.75 })} />)}
    <Seg a={[-0.35, -1.5, -2.0]} b={[-0.35, -3.2, -2.0]} r={0.62} mat={clay(PAPER.skin, { rough: 0.55 })} />
    <group scale={[s, s, 1.35 * s]} rotation={[0, -0.24, 0]}><EarMesh l={l} /></group>
  </group>
);
const CANAL: V3 = [0.12, -0.06, 0.24], FOLD: V3 = [-0.26, 0.1, 0.42];
const ShellShot: React.FC<ShotP> = ({ t, T }) => {
  const g = during(t, T.shell - 0.2, T.folds, 0.35), a = T.folds - 0.1, come = smooth((t - T.folds + 0.55) / 0.6), b: V3 = [lerp(2.1, 1.02, come), lerp(1.5, 0.82, come) + 0.02 * Math.sin(t * 7), 0.75], beak: V3 = [b[0] - 0.3, b[1] - 0.02, 0.75];
  const cam = shotAt(t, [{ at: 0, c: [0.2, 0.3, -0.4], h: 4.3, yaw: 0.35, pitch: 0.04 }, { at: T.pinna.start - 0.1, dur: 1.9, c: [-0.02, 0.03, 0.1], h: 2.05, yaw: 0.1 }, { at: T.folds - 0.3, dur: 2.6, c: [0.24, 0.14, 0.1], h: 2.2, yaw: -0.1, pitch: 0.05 }]);
  const run = (o: number) => (((t - a - o) % 1.2) + 1.2) % 1.2 / 1.2, k1 = smooth((t - a) / 0.5), k2 = smooth((t - a - 0.35) / 0.5), k3 = smooth((t - T.bounce + 0.15) / 0.4), P2: V3[] = [[beak[0], beak[1] + 0.05, beak[2]], FOLD, CANAL], u = run(0.5);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.2} floor={false} keyDir={[4.2, 5.4, 4.4]}>
        <EarHead l={{ k: g * (0.7 + 0.3 * Math.sin(t * 7)) }} s={1 + 0.05 * bump(t, T.shell, 0.5)} />
        {come > 0.02 ? <Bird at={b} t={t} sing={0.5 + 0.5 * Math.sin(t * 16)} s={1.05} roll={0.1} /> : null}
        {t > a ? <>
          <Dash path={[beak, CANAL]} k={k1} r={0.017} /><Dash path={P2} k={Math.max(0.62 * k2, k3)} r={0.017} />
          {k1 >= 1 ? <Arcs at={mix3(beak, CANAL, run(0))} dir={[CANAL[0] - beak[0], CANAL[1] - beak[1], CANAL[2] - beak[2]]} s={0.42} k={clamp01(Math.sin(Math.PI * run(0)) * 2)} /> : null}
          {k3 >= 1 ? <Arcs at={u < 0.62 ? mix3(P2[0], FOLD, u / 0.62) : mix3(FOLD, CANAL, (u - 0.62) / 0.38)} dir={u < 0.62 ? [FOLD[0] - beak[0], FOLD[1] - beak[1], FOLD[2] - beak[2]] : [CANAL[0] - FOLD[0], CANAL[1] - FOLD[1], CANAL[2] - FOLD[2]]} s={u < 0.62 ? 0.42 : 0.3} k={clamp01(Math.sin(Math.PI * u) * 2)} /> : null}
          {k3 > 0.02 ? <Ball at={FOLD} r={0.052 + 0.02 * Math.sin(t * 9)} mat={gloss(EARC, { emissive: EARC, glow: 0.8 })} shadow={false} /> : null}
        </> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.shell - 0.15)} size={62} bg="#FFD43B">ականջի խեցի</Tag>
    </>
  );
};
// a pattern of loudness over pitch: what the folds make of a sound from elevation e (-1 below, 0 in front, 1 above). The dip moves with e; the shape is schematic
const NB = 11;
const tone = (i: number, e: number) => { const g = (c: number, w: number) => Math.exp(-(((i - c) / w) ** 2)); return clamp01(0.52 + 0.3 * g(3.0 + 0.6 * e, 1.5) - 0.46 * g(6.6 + 2.6 * e, 1.0) + 0.2 * g(9.4 - 3.0 * Math.max(0, e), 1.1)); };
const Eq: React.FC<{ e: number; k?: number; t?: number; plain?: boolean }> = ({ e, k = 1, t = 0, plain }) => (
  <group>
    {plain ? null : <RBox at={[0, 0.25, -0.07]} size={[2.24, 1.14, 0.09]} r={0.04} mat={clay("#FFFFFF", { rough: 0.6 })} />}
    {plain ? null : <RBox at={[0, 0.42, -0.015]} size={[2.06, 0.012, 0.012]} r={0.004} mat={clay("#B9B2BE")} shadow={false} />}
    {Array.from({ length: NB }, (_, i) => { const v = lerp(0.52, tone(i, e), k) + (t ? 0.012 * Math.sin(t * 13 + i * 2) : 0), h = Math.round(0.8 * v * 100) / 100; return <RBox key={i} at={[-0.94 + 0.188 * i, h / 2, 0.03]} size={[0.13, Math.max(0.03, h), 0.1]} r={0.02} mat={gloss(Math.abs(v - 0.52) * k > 0.09 ? EARC : "#C9BCF3")} />; })}
  </group>
);
const Bird: React.FC<{ at: V3; t: number; face?: 1 | -1; s?: number; sing?: number; roll?: number }> = ({ at, t, face = -1, s = 1, sing = 0, roll = 0 }) => { const w = Math.sin(t * 22), g = clay("#7DB862", { rough: 0.7 }), d = clay("#4F9048", { rough: 0.7 }); return (
  <group position={at} scale={[s * face, s, s]} rotation={[0, 0, roll]}>
    <Ball at={[0, 0, 0]} r={[0.2, 0.15, 0.14]} rot={[0, 0, 0.3]} mat={g} /><Ball at={[0.16, 0.13, 0]} r={0.115} mat={g} /><Ball at={[0.06, -0.05, 0.03]} r={[0.13, 0.1, 0.12]} mat={clay("#F3EDC4", { rough: 0.7 })} />
    {[1, -1].map((q) => <group key={q} position={[-0.02, 0.06, q * 0.1]} rotation={[q * (0.3 + 0.9 * w), 0, 0.2]}><Ball at={[-0.05, 0, q * 0.13]} r={[0.1, 0.025, 0.15]} mat={d} /></group>)}
    <Seg a={[-0.17, -0.04, 0]} b={[-0.36, -0.1, 0]} r={0.05} r2={0.03} mat={d} />
    <group position={[0.265, 0.13, 0]}>{[1, -1].map((q) => <mesh key={q} position={[0.03, q * 0.012, 0]} rotation={[0, 0, -Math.PI / 2 + q * 0.32 * sing]} material={gloss("#F28A1C")}><coneGeometry args={[0.032, 0.09, 16]} /></mesh>)}</group>
    {[1, -1].map((q) => <Ball key={q} at={[0.205, 0.165, q * 0.08]} r={0.024} mat={gloss("#17141C")} shadow={false} />)}
  </group>
); };
const Colour: React.FC<ShotP> = ({ t, T }) => {
  // above, in front, below: the bird stops at each
  const e = t < T.every - 0.1 ? 0 : lerp(lerp(lerp(0, 1, smooth((t - T.every + 0.1) / 0.6)), 0, smooth((t - T.every - 1.0) / 0.55)), -1, smooth((t - T.tint + 0.1) / 0.6));
  const k = lerp(0, 1, smooth((t - T.up + 0.15) / 0.5)), a = e * 1.15 + 0.12, R = 1.12, b: V3 = [-0.06 + R * 1.1 * Math.cos(a), 0.1 + R * Math.sin(a) * (e < 0 ? 0.76 : 0.86), 0.55], bird: V3 = [b[0], b[1] + 0.02 * Math.sin(t * 7), b[2]];
  const cam = shotAt(t, [{ at: 0, c: [0.12, -0.36, 0.1], h: 3.15, yaw: -0.14, pitch: 0.05 }, { at: T.freq - 0.6, dur: 7, c: [0.12, -0.36, 0.1], h: 3.0, yaw: 0.1 }]);
  const eq = pop(t, T.freq - 0.35);
  return (
    <>
      <Studio view={cam} at={[0, -0.2, 0]} area={2.6} floor={false} keyDir={[4.2, 5.4, 4.4]}>
        <EarHead l={{ k: 0.35 + 0.25 * Math.sin(t * 6) }} />
        <Bird at={bird} t={t} sing={0.5 + 0.5 * Math.sin(t * 16)} roll={-0.35 * e} />
        <Train t={t} path={[[bird[0] - 0.36 * Math.cos(a), bird[1] - 0.3 * Math.sin(a) + 0.08, 0.6], CANAL]} per={0.3} dur={0.7} s={0.34} s1={0.2} />
        {eq > 0.02 ? <group position={[0.12, -1.56, 1.0]} scale={0.88 * eq}><Eq e={e} k={k} t={t} /></group> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.freq - 0.2) * (1 - ramp(t, T.every, 0.2))} size={50}>հաճախություններ</Tag>
      <Tag x={540} y={236} on={pop(t, T.every + 0.1)} size={50} bg="#FFD43B">{e > 0.5 ? "վերևից" : e > -0.5 ? "առջևից" : "ներքևից"}</Tag>
      <Num p={[-0.58, -1.67, 1.05]} view={cam} on={eq} size={36}>բամբ</Num><Num p={[0.88, -1.67, 1.05]} view={cam} on={eq} size={36}>զիլ</Num>
      <Tag x={888} y={990} on={eq} size={30}>սխեմա</Tag>
    </>
  );
};
// the brain's album: patterns, each with its direction
const DIRS: { e: number; p: V3 }[] = [{ e: 1, p: [0.12, 0.36, 0.1] }, { e: 0, p: [0.42, 0.02, 0.1] }, { e: -1, p: [0.16, -0.36, 0.1] }];
const Album: React.FC<ShotP> = ({ t, T }) => {
  const scan = clamp01((t - T.read + 0.6) / 1.3), pick = t > T.read + 0.75 ? 1 : 0, cur = pick ? 0 : Math.min(2, Math.floor((1 - scan) * 3)), hit = pop(t, T.read + 0.75);
  const cam = shotAt(t, [{ at: 0, c: [-0.08, 1.06, 0], h: 2.9, yaw: -0.16, pitch: 0.07 }, { at: T.brain - 0.1, dur: 3.6, c: [-0.08, 1.08, 0], h: 2.68, yaw: 0.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.1}>
        <RBox at={[0.2, 1.36, -0.3]} size={[2.3, 1.8, 0.06]} r={0.03} mat={clay("#CFDFE8", { rough: 0.7 })} />
        {[-0.8, 1.2].map((x) => <Seg key={x} a={[x, 0.02, -0.34]} b={[x, 2.16, -0.34]} r={0.03} mat={clay("#C9A27A")} />)}
        {DIRS.map((d, i) => { const y = 1.93 - 0.57 * i, on = cur === i ? 1 : 0; return (
          <group key={i} position={[0, y, -0.24]} scale={1 + 0.05 * on * hit}>
            <RBox at={[0.2, 0, -0.01]} size={[2.0, 0.5, 0.03]} r={0.03} mat={clay(on ? (pick ? "#FFE07A" : "#FFF0BF") : "#FFFFFF", { rough: 0.8 })} />
            <group position={[-0.5, -0.0, 0.03]} scale={0.27}><EarMesh /></group>
            <Ball at={[-0.5 + d.p[0] * 0.62, d.p[1] * 0.52, 0.12]} r={0.042} mat={gloss(SOUND, { emissive: SOUND, glow: 0.4 })} />
            <group position={[0.5, -0.17, 0.05]} scale={[0.6, 0.44, 0.6]}><Eq e={d.e} plain /></group>
          </group>
        ); })}
        <BrainToy at={[-1.02, 0, 0.45]} scale={0.84} yaw={0.6} pose={{ hop: 0.04 * hit * Math.abs(Math.sin(t * 5)), arms: [[-0.46, -0.05, 0.25], [0.5, 0.22 + 0.3 * (pick ? 1 : 1 - cur / 2), 0.05]], face: { smile: pick ? 1 : 0.4, look: [0.7, pick ? 0.9 : 1 - cur * 0.6], brow: 0.5 } }}><group position={[0, 0.045, 0.02]} scale={1.42}><Glasses /></group></BrainToy>
      </Studio>
      <Tag x={690} y={1050} on={hit} size={56} bg="#FFD43B">վերևից</Tag>
    </>
  );
};
const Turn: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.turnH + 0.15) / 0.45), yaw = 0.62 * k * Math.sin((t - T.turnH + 0.1) * 3.6), l = clamp01(-yaw * 3), r = clamp01(yaw * 3), a = T.unsure - 0.1;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 1.3, yaw: 0.12, pitch: 0.12 }, { at: a, dur: 3, c: [0, 1.52, 0], h: 1.12, yaw: -0.04, pitch: 0.16 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.3, 0]} area={1.5} floor={false} bg={HOMEBG}>
        <Home />
        <People look={HERO} pose={{ twist: yaw * 0.12, arms: [{ swing: 0 }, { swing: 0 }], head: { yaw, roll: -0.12 * yaw }, face: { smile: k > 0.5 ? 0.5 : -0.2, worry: 1 - k, brow: 0.6 } }} eyes={{ open: 1, yaw: k > 0.4 ? -yaw * 0.5 : 0.4 * Math.sin(t * 6), pitch: 0.1 }} ears={[{ c: TIME, k: r, s: 1.1 + 0.1 * r }, { c: TIME, k: l, s: 1.1 + 0.1 * l }]} />
        {k > 0.5 ? <Arrow3 a={[yaw > 0 ? -0.18 : 0.18, 1.93, 0.05]} d={[(yaw > 0 ? 1 : -1) * 0.36, 0, 0]} color={INKY.dark} k={clamp01(Math.abs(yaw) * 3)} r={0.014} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.unsure) * (1 - ramp(t, T.turnH - 0.1, 0.2))} size={62}>որտեղի՞ց</Tag>
    </>
  );
};

// ================================================================ the moulds
const COAT: ToyLook = { top: "#FFFFFF", hair: "#6B3A2E", style: "bun", logo: false };
const foamGeo = () => build("sd-foam", () => {
  const o: Part[] = [{ g: BX(7, 5, 0.1), c: "#5F6E84", at: [0, 2.2, -1.5] }, { g: BX(7, 0.1, 15.7), c: "#8C99AB", at: [0, -0.05, 6.15] }], c4 = once("sd-pyr", () => new THREE.ConeGeometry(0.2, 0.26, 4).rotateY(Math.PI / 4).rotateX(Math.PI / 2));
  for (let i = 0; i < 24; i++) for (let j = 0; j < 17; j++) o.push({ g: c4, c: (i + j) % 2 ? "#74849B" : "#69798F", at: [-3.25 + i * 0.285, 0.14 + j * 0.285, -1.33] });
  return o;
});
const LABBG = "#5F6E84";
const PutIn: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.molds.start - 0.5) / 1.6), cam = shotAt(t, [{ at: 0, c: [-0.26, 1.0, 0], h: 1.9, yaw: 0.32, pitch: 0.06 }, { at: T.molds.start, dur: 2.8, c: [-0.28, 1.17, 0.02], h: 1.3, yaw: 0.06 }]);
  const dp: ToyPose = { lean: 0.12 * k, feet: [{ p: [-0.1, 0, 0] }, { p: [0.1, 0, 0.12] }], arms: [{ to: [-0.1, lerp(1.0, 1.245, k), lerp(0.3, 0.42, k)], pole: [-1, -0.7, 0] }, { to: [0.2, 0.98, 0.3], pole: [1, -0.6, 0] }], face: { smile: 0.5, look: [0.1, -0.4] } };
  const A: V3 = [-0.92, 0, 0.02], w = wrists(dp, A, Math.PI / 2)[0];
  return (
    <Studio view={cam} at={[-0.2, 0.9, 0]} area={2} floor={false} bg={LABBG}>
      <Built g={foamGeo()} />
      <Chair at={[0, 0, 0]} yaw={0.15} color="#C9D3DE" />
      <People yaw={0.15} look={HERO} pose={seated({ head: { roll: -0.05 }, face: { smile: 0.2, worry: 0.6, blush: 0.5 } })} eyes={{ yaw: -0.45, pitch: 0.05 }} ears={[{ s: 1.15 }, { s: 1.15 }]} hands={[{ i: 0, dir: [0.2, -0.3, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.2, -0.3, 1], up: [0, 1, 0.2], pose: "flat" }]} />
      <Toy at={A} yaw={Math.PI / 2} look={COAT} pose={dp} onHead={<Glasses />} onTorso={<CoatFront shirt="#8A78A8" />}><CoatSkirt /></Toy>
      <Hand at={w.c} q={aimHand([0.9, 0.12, 0.05], [-0.1, 0.9, 0.3])} th={1} pose={"snapA" as HandPose} /><Cuff at={w.e} dir={w.d} color="#FFFFFF" />
      <group position={[w.c[0] + 0.115, w.c[1] - 0.03, w.c[2] + 0.02]} rotation={[0, -0.5, 0.2]} scale={0.135}><group position={[-0.05, 0.05, -0.1]}><Mould /></group></group>
    </Studio>
  );
};
const MouldIn: React.FC<ShotP> = ({ t, T }) => {
  const out = t > T.when - 0.2, m = out ? 1 - smooth((t - T.out + 0.25) / 0.75) : smooth((t - T.put - 0.1) / 0.85), a = out ? T.when : T.put;
  const cam = shotAt(t, [{ at: 0, c: [0.1, 0.04, 0.1], h: 2.35, yaw: out ? -0.12 : 0.3, pitch: 0.05 }, { at: a - 0.3, dur: 2.3, c: [0.06, 0.04, 0.1], h: 1.85, yaw: out ? 0.24 : 0.04 }]);
  const click = bump(t, out ? T.out + 0.45 : T.put + 0.9, 0.35);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.2} floor={false} keyDir={[4.2, 5.4, 4.4]}>
        <EarHead l={{ mould: Math.max(0.011, m), k: out ? 0.6 * smooth((t - T.out - 0.3) / 0.4) : 0 }} s={1 + 0.03 * click} />
      </Studio>
      <Tag x={540} y={236} on={out ? 0 : pop(t, T.put)} size={60} bg="#FFD9A8">կաղապար</Tag>
    </>
  );
};
type Dir = "L" | "R" | "U" | "D";
const RING: Record<Dir, V3> = { L: [-1.12, 1.5, 0.2], R: [1.12, 1.5, 0.2], U: [0, 2.62, 0.2], D: [0, 0.38, 0.35] };
const AIM: Record<Dir, V3> = { L: [-1, 0.12, 0.3], R: [1, 0.12, 0.3], U: [0.2, 1, 0.12], D: [0.62, -0.86, 0.3] };
type Try = { a: number; s: Dir; p: Dir };
const Speaker: React.FC<{ at: V3; d: Dir; k: number }> = ({ at, d, k }) => (
  <group position={at} rotation={[d === "U" ? 0.5 : d === "D" ? -0.5 : 0, d === "L" ? 0.75 : d === "R" ? -0.75 : 0, 0]}>
    <RBox at={[0, 0, 0]} size={[0.24, 0.3, 0.18]} r={0.03} mat={clay(k > 0.1 ? "#4B3F8F" : "#2F2B38", { rough: 0.5 })} />
    {[[0.045, 0.078], [-0.085, 0.045]].map(([y, r], i) => <group key={i} position={[0, y, 0.092]}><mesh material={metal("#C9CED6")}><torusGeometry args={[r, 0.008, 10, 36]} /></mesh><Ball at={[0, 0, 0.004 + 0.012 * k]} r={[r * 0.9, r * 0.9, 0.02]} mat={clay(k > 0.1 ? SOUND : "#57525F", { emissive: SOUND, glow: Math.round(k * 5) / 6 })} shadow={false} /></group>)}
  </group>
);
const Mk: React.FC<{ ok: boolean; s?: number }> = ({ ok, s = 44 }) => <svg width={s} height={s} viewBox="0 0 40 40" style={{ verticalAlign: "-0.16em", marginLeft: 14 }}><path d={ok ? "M 6 21 L 16 31 L 34 9" : "M 8 8 L 32 32 M 32 8 L 8 32"} fill="none" stroke={ok ? GREEN : RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Tries: React.FC<ShotP> = ({ t, T }) => {
  const after = t > T.out, list: Try[] = after ? [{ a: T.oldE - 0.05, s: "U", p: "U" }, { a: T.oldE + 0.8, s: "D", p: "D" }, { a: T.oldE + 1.6, s: "U", p: "U" }]
    : [{ a: T.left2 - 0.2, s: "L", p: "L" }, { a: T.right2 + 0.35, s: "R", p: "R" }, { a: T.up2 - 0.15, s: "U", p: "D" }, { a: T.mixed - 0.1, s: "D", p: "U" }];
  const n = Math.max(0, list.filter((q) => t >= q.a).length - 1), c = list[n], u = t - c.a, go = smooth((u - 0.16) / 0.2), prev = n > 0 ? list[n - 1] : null, ok = c.s === c.p, hand = (d: Dir): 0 | 1 => (d === "L" ? 0 : 1), h = hand(c.p);
  const d: V3 = prev && hand(prev.p) === h ? mix3(AIM[prev.p], AIM[c.p], go) : AIM[c.p], k = prev && hand(prev.p) === h ? 1 : go, kp = prev && hand(prev.p) !== h ? 1 - go : 0;
  const arms: [ToyPose["arms"], HandSpec[]] = h === 0 ? [[pointArm(0, d, k), pointArm(1, prev ? AIM[prev.p] : AIM.R, kp)], [pointHand(0, d, k), pointHand(1, prev ? AIM[prev.p] : AIM.R, kp)]] : [[pointArm(0, prev && hand(prev.p) === 0 ? AIM[prev.p] : AIM.L, kp), pointArm(1, d, k)], [pointHand(0, prev && hand(prev.p) === 0 ? AIM[prev.p] : AIM.L, kp), pointHand(1, d, k)]];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.42, 0], h: 2.95, yaw: after ? 0.12 : -0.12, pitch: 0.04 }, { at: list[0].a, dur: after ? 2.4 : 5, c: [0, 1.44, 0], h: 2.78, yaw: after ? -0.05 : 0.08 }]);
  const S = RING[c.s], mark = pop(t, c.a + 0.36), tip = screenOf([SH(h)[0] + unit(AIM[c.p])[0] * 0.8, 1.29 + unit(AIM[c.p])[1] * 0.8, unit(AIM[c.p])[2] * 0.7], cam), lr = after || t > list[1].a + 0.4, udBad = !after && t > list[2].a + 0.4;
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={2.6} floor={false} bg={LABBG}>
        <Built g={foamGeo()} />
        <mesh position={[0, 1.5, 0.12]} material={metal("#D5DAE0")} castShadow><torusGeometry args={[1.13, 0.02, 14, 96]} /></mesh>
        {(["L", "R", "U", "D"] as Dir[]).map((q) => <Speaker key={q} at={RING[q]} d={q} k={q === c.s ? clamp01(1.2 - u * 1.5) * clamp01(u * 12) : 0} />)}
        <People look={HERO} pose={{ arms: arms[0], face: { smile: 0.8, brow: 0.5, open: after && ok ? 0.5 * clamp01(mark) : 0, blush: 0.5 } }} eyes={SHUT} ears={[{ s: 1.12, mould: after ? 0 : 1 }, { s: 1.12, mould: after ? 0 : 1 }]} hands={arms[1]} />
        {[0, 0.12, 0.24].map((o) => { const v = (u - o) / 0.42; return v > 0 && v < 1 ? <Arcs key={o} at={mix3([S[0] * 0.86, 1.5 + (S[1] - 1.5) * 0.86, 0.36], [0.24 * Math.sign(S[0]), 1.57 + 0.27 * Math.sign(S[1] - 1.5), 0.36], v)} dir={[-S[0], 1.57 - S[1], 0]} s={0.34} k={clamp01(Math.sin(Math.PI * v) * 3)} /> : null; })}
      </Studio>
      {mark > 0.05 ? <Tag x={Math.min(900, Math.max(180, tip.x))} y={c.p === "U" ? tip.y + 40 : tip.y} dx={c.p === "U" ? 120 : c.p === "D" ? 95 : 0} dy={c.p === "L" || c.p === "R" ? 120 : 0} on={mark} size={44} bg={ok ? GOOD : BAD} line={ok ? GREEN : RED}><span style={{ marginLeft: -14 }}><Mk ok={ok} s={50} /></span></Tag> : null}
      <Tag x={262} y={236} on={lr ? pop(t, after ? list[0].a - 0.2 : list[1].a + 0.4) : 0} size={46} bg={GOOD}>ձախ-աջ<Mk ok /></Tag>
      <Tag x={705} y={236} on={udBad ? pop(t, list[2].a + 0.4) : after ? pop(t, list[0].a + 0.4) : 0} size={46} bg={after ? GOOD : BAD}>վերև-ներքև<Mk ok={after} /></Tag>
    </>
  );
};
// weeks: the brain, wearing the changed ears, learns their patterns while the pages fly off
const Weeks: React.FC<ShotP> = ({ t, T }) => {
  const a = T.weeks - 0.15, per = 0.72, f = Math.max(0, (t - a) / per), n = Math.min(3, Math.floor(f)), u = clamp01(f - n), done = smooth((t - T.newE) / 0.35), x = -0.72;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.65, yaw: 0.14, pitch: 0.06 }, { at: a, dur: 3.4, c: [0, 1.0, 0], h: 2.45, yaw: -0.08 }]);
  const c = screenOf([x, 1.2, 0.02], cam), page = (key: number, p: V3, r: V3, o = 1) => <group key={key} position={p} rotation={r}><RBox at={[0, 0, 0]} size={[0.82, 0.92, 0.012]} r={0.005} mat={fade("#FFFFFF", o, { rough: 0.8 })} />{Array.from({ length: 21 }, (_, i) => <RBox key={i} at={[-0.3 + 0.1 * (i % 7), -0.18 - 0.1 * Math.floor(i / 7), 0.008]} size={[0.06, 0.06, 0.004]} r={0.001} mat={fade("#D9D3DC", o)} shadow={false} />)}</group>;
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.1}>
        <RBox at={[x, 1.12, -0.05]} size={[0.98, 1.24, 0.05]} r={0.025} mat={clay(RED, { rough: 0.6 })} />
        {[-0.25, 0.25].map((q) => <mesh key={q} position={[x + q, 1.7, 0]} rotation={[0, Math.PI / 2, 0]} material={metal()}><torusGeometry args={[0.06, 0.014, 10, 28]} /></mesh>)}
        {[-0.35, 0.35].map((q) => <Seg key={q} a={[x + q, 0.02, -0.12]} b={[x + q * 0.8, 1.0, -0.09]} r={0.022} mat={clay("#C9A27A")} />)}
        {page(0, [x, 1.05, 0], [0, 0, 0])}
        {n < 3 && u > 0.35 ? (() => { const q = smooth((u - 0.35) / 0.65); return page(1, [x - 0.5 * q, 1.05 + 0.75 * q - 0.5 * q * q, 0.05 + 0.5 * q], [-1.2 * q, 0.5 * q, 0.7 * q], 1 - 0.9 * q * q); })() : null}
        <BrainToy at={[0.62, 0, 0.1]} scale={1.22} yaw={-0.22} pose={{ roll: (1 - done) * 0.09 * Math.sin(t * 8), hop: 0.08 * done * Math.abs(Math.sin(t * 6)), arms: done > 0.4 ? [[-0.52, 0.42, 0.1], [0.52, 0.42, 0.1]] : [[-0.5, 0.2 + 0.08 * Math.sin(t * 9), 0.25], [0.5, 0.22 - 0.08 * Math.sin(t * 9), 0.25]], face: { smile: lerp(-0.4, 1, clamp01(done + f * 0.18)), worry: 1 - clamp01(done + f * 0.25), brow: 0.3, look: [-0.8 * (1 - done), 0.3] } }}>
          {[1, -1].map((s) => <group key={s} scale={[s, 1, 1]}><group position={[-0.42, 0.06, 0.02]} rotation={[0, -Math.PI / 2 + 0.95, 0]} scale={0.34 * (1 + 0.12 * bump(t, T.newE, 0.5))}><EarMesh l={{ mould: 1 }} /></group></group>)}
        </BrainToy>
      </Studio>
      <div style={{ position: "absolute", left: c.x, top: c.y - 26, transform: "translate(-50%,-50%)", fontFamily: FONT, fontWeight: 900, fontSize: 104, color: RED, opacity: 1 }}>{n + 1}</div>
      <div style={{ position: "absolute", left: c.x, top: c.y + 46, transform: "translate(-50%,-50%)", fontFamily: FONT, fontWeight: 850, fontSize: 38, color: "#2E2933" }}>շաբաթ</div>
      <Tag x={540} y={236} on={pop(t, T.newE - 0.05)} size={58} bg="#FFD9A8">նոր ականջներ<Mk ok s={52} /></Tag>
    </>
  );
};

// ================================================================ dogs
type DogLook = { fur: string; dark: string; light: string };
const BROWN: DogLook = { fur: "#C98A54", dark: "#7E4F2E", light: "#FBEBD3" };
const BLACK: DogLook = { fur: "#4B4553", dark: "#322D3A", light: "#FFFFFF" };
type PupP = { at?: V3; yaw?: number; s?: number; look?: DogLook; t: number; tilt?: number; turn?: number; nod?: number; gaze?: [number, number]; perk?: number; mouth?: number; wag?: number; brow?: number; children?: React.ReactNode };
// a sitting dog, 1.1 high, facing +z; tilt rolls the head, the ears keep hanging down
const Pup: React.FC<PupP> = ({ at = [0, 0, 0], yaw = 0, s = 1, look = BROWN, t, tilt = 0, turn = 0, nod = 0, gaze = [0, 0], perk = 0, mouth = 0, wag = 0, brow = 0, children }) => {
  const f = clay(look.fur, { rough: 0.9 }), d = clay(look.dark, { rough: 0.9 }), l = clay(look.light, { rough: 0.9 }), ink = gloss("#1D1820"), br = 0.006 * Math.sin(t * 3), w = 0.55 * wag * Math.sin(t * 15);
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
      <Ball at={[0, 0.36, -0.03]} r={[0.215 + br, 0.32, 0.215 + br]} rot={[-0.16, 0, 0]} mat={f} />
      <Ball at={[0, 0.5, 0.1]} r={[0.15, 0.2, 0.125 + br]} mat={l} />
      {[-0.08, 0, 0.08].map((x, i) => <Ball key={x} at={[x, 0.39 - 0.03 * (i === 1 ? 1 : 0), 0.175]} r={[0.055, 0.085, 0.045]} mat={l} />)}
      {[-1, 1].map((q) => (
        <group key={q}>
          <Ball at={[q * 0.175, 0.17, -0.03]} r={[0.115, 0.165, 0.2]} mat={f} />
          <Ball at={[q * 0.215, 0.045, 0.15]} r={[0.066, 0.048, 0.115]} mat={l} />
          <Seg a={[q * 0.1, 0.45, 0.12]} b={[q * 0.088, 0.075, 0.19]} r={0.06} r2={0.052} mat={f} />
          <Ball at={[q * 0.088, 0.045, 0.225]} r={[0.062, 0.047, 0.085]} mat={l} />
          {[-0.02, 0.02].map((x) => <Seg key={x} a={[q * 0.088 + x, 0.045, 0.302]} b={[q * 0.088 + x, 0.07, 0.29]} r={0.005} mat={clay(look.dark)} shadow={false} />)}
        </group>
      ))}
      <group position={[0, 0.12, -0.2]} rotation={[0, 0, w]}><Seg a={[0, 0, 0]} b={[0, 0.16, -0.16]} r={0.055} r2={0.05} mat={f} /><Seg a={[0, 0.16, -0.16]} b={[0, 0.36, -0.17]} r={0.052} r2={0.028} mat={l} /></group>
      <Seg a={[0, 0.58, 0.02]} b={[0, 0.76, 0.05]} r={0.135} r2={0.125} mat={f} />
      <mesh position={[0, 0.665, 0.045]} rotation={[Math.PI / 2 + 0.2, 0, 0]} material={clay(RED, { rough: 0.5 })} castShadow><torusGeometry args={[0.137, 0.022, 14, 44]} /></mesh>
      <Ball at={[0, 0.61, 0.185]} r={[0.036, 0.036, 0.012]} mat={metal("#E3BE63")} />
      <group position={[0, 0.86, 0.07]} rotation={[nod, turn, tilt, "YXZ"]}>
        <Ball at={[0, 0.03, 0]} r={[0.2, 0.185, 0.185]} mat={f} />
        {[-1, 1].map((q) => <Ball key={q} at={[q * 0.1, -0.055, 0.065]} r={[0.105, 0.09, 0.115]} mat={f} />)}
        <Ball at={[0, 0.1, 0.095]} r={[0.042, 0.125, 0.1]} mat={l} />
        <Ball at={[0, -0.045, 0.185]} r={[0.092, 0.07, 0.115]} mat={l} />
        {[-1, 1].map((q) => <Ball key={q} at={[q * 0.04, -0.07, 0.23]} r={[0.055, 0.045, 0.066]} mat={l} />)}
        {mouth > 0.05 ? <><Ball at={[0, -0.112, 0.19]} r={[0.058, 0.03 + 0.03 * mouth, 0.07]} mat={clay("#7A2230")} /><Ball at={[0.008, -0.13 - 0.035 * mouth, 0.225]} r={[0.036, 0.05 * mouth + 0.012, 0.018]} mat={gloss("#EF7F92")} /></> : null}
        <Ball at={[0, -0.008, 0.297]} r={[0.043, 0.031, 0.027]} mat={ink} />
        <Seg a={[0, -0.03, 0.302]} b={[0, -0.066, 0.293]} r={0.0055} mat={ink} shadow={false} />
        {[-1, 1].map((q) => <Seg key={q} a={[0, -0.068, 0.292]} b={[q * 0.05, -0.083, 0.262]} r={0.0055} mat={ink} shadow={false} />)}
        {[-1, 1].map((q) => (
          <group key={q}>
            <group position={[q * 0.088 + 0.008 * gaze[0], 0.055 + 0.008 * gaze[1], 0.158]}>
              <Ball at={[0, 0, 0]} r={[0.041, 0.045, 0.026]} mat={ink} shadow={false} />
              <Ball at={[0.012, 0.016, 0.022]} r={0.0115} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} />
              <Ball at={[-0.012, -0.013, 0.022]} r={0.0055} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} />
            </group>
            <Ball at={[q * 0.085, 0.13 + 0.016 * brow, 0.142]} r={[0.035, 0.017, 0.02]} rot={[-0.4, 0, -q * 0.25 - q * 0.25 * brow]} mat={look === BLACK ? clay("#C98A54", { rough: 0.9 }) : l} shadow={false} />
            <group position={[q * 0.14, 0.15, -0.01]} rotation={[0.1, 0, q * (0.42 + 0.75 * perk) - 0.55 * tilt]}>
              <Ball at={[0, -0.02, 0]} r={[0.055, 0.06, 0.07]} mat={d} /><Ball at={[q * 0.012, -0.12, 0.012]} r={[0.043, 0.135, 0.083]} mat={d} />
            </group>
          </group>
        ))}
        {[[-0.04, 0.2, 0.02], [0.035, 0.21, 0.0], [0.0, 0.2, 0.055]].map((p, i) => <Ball key={i} at={p as V3} r={[0.036, 0.045, 0.036]} mat={f} />)}
        {children}
      </group>
    </group>
  );
};
// the same side every time: this dog's own habit
const SIDE = -0.42;
const nudge = (t: number, a: number, d = 1.1) => { const x = (t - a) / 0.3, y = (a + d - t) / 0.35; return x <= 0 || y <= 0 ? 0 : Math.min(1 - Math.exp(-5 * x) * Math.cos(7 * x), smooth(y)); };
const Rope: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot, s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <Built g={build("sd-rope", () => { const o: Part[] = [], n = 44, P = (u: number, k: number): V3 => { const x = -0.2 + 0.4 * u, a = u * 26 + k * Math.PI; return [x, 0.03 * Math.sin(u * Math.PI) + 0.019 * Math.cos(a), 0.019 * Math.sin(a)]; }; for (const k of [0, 1]) for (let i = 0; i < n; i++) o.push(stick(P(i / n, k), P((i + 1.25) / n, k), 0.02, 0.02, k ? "#E5484D" : "#FFF6E4")); for (const s of [-1, 1]) { o.push({ g: SP(0.056), c: "#E5484D", at: [s * 0.2, 0, 0] }, { g: SP(0.05), c: "#FFF6E4", at: [s * 0.225, 0.012, 0.012] }); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; o.push(stick([s * 0.23, 0, 0], [s * 0.36, 0.045 * Math.cos(a), 0.045 * Math.sin(a)], 0.013, 0.008, i % 2 ? "#E5484D" : "#FFF6E4")); } } return o; })} />
  </group>
);
const Duck: React.FC<{ at: V3; s?: number; yaw?: number }> = ({ at, s = 1, yaw = 0 }) => <group position={at} scale={s} rotation={[0, yaw, 0]}><Ball at={[0, 0.09, 0]} r={[0.15, 0.09, 0.105]} mat={gloss("#FFC22E")} /><Seg a={[-0.09, 0.11, 0]} b={[-0.16, 0.16, 0]} r={0.04} r2={0.015} mat={gloss("#FFC22E")} /><Ball at={[0.09, 0.21, 0]} r={0.08} mat={gloss("#FFC22E")} /><Ball at={[0.17, 0.195, 0]} r={[0.045, 0.015, 0.036]} mat={gloss("#F28A1C")} />{[-1, 1].map((q) => <Ball key={q} at={[0.13, 0.235, q * 0.056]} r={0.014} mat={gloss("#17141C")} shadow={false} />)}</group>;
const Bally: React.FC<{ at: V3; s?: number; t?: number }> = ({ at, s = 1, t = 0 }) => <group position={at} scale={s} rotation={[0.3, 0, t]}><Ball at={[0, 0, 0]} r={0.12} mat={gloss("#3E9FC4")} /><mesh rotation={[0.5, 0.4, 0]} material={gloss("#FFFFFF")}><torusGeometry args={[0.112, 0.018, 12, 44]} /></mesh></group>;
const Bone: React.FC<{ at: V3; s?: number; rot?: V3 }> = ({ at, s = 1, rot }) => <group position={at} scale={s} rotation={rot}><Seg a={[-0.12, 0, 0]} b={[0.12, 0, 0]} r={0.036} mat={gloss("#F6E7CF")} />{[-1, 1].map((q) => [-1, 1].map((w) => <Ball key={`${q}${w}`} at={[q * 0.145, 0, w * 0.035]} r={0.047} mat={gloss("#F6E7CF")} />))}</group>;
const Say: React.FC<{ x: number; y: number; to: { x: number; y: number }; on: number; size?: number; children: React.ReactNode }> = ({ x, y, to, on, size = 50, children }) => {
  if (on <= 0.02) return null;
  const dx = to.x - x, dy = to.y - y, L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * 26, ny = (dx / L) * 26, k = clamp01(on);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: k }}><path d={`M ${x + nx} ${y + ny} L ${x + dx * k} ${y + dy * k} L ${x - nx} ${y - ny} Z`} fill="#FFFFFF" stroke="#2E2933" strokeWidth={5} strokeLinejoin="round" /></svg>
      <Tag x={x} y={y} on={on} size={size}>{children}</Tag>
    </>
  );
};
const TiltShot: React.FC<ShotP> = ({ t, T }) => {
  const k = Math.max(nudge(t, T.tilt + 0.1, 1.5), nudge(t, T.unknown + 0.75, 2.5)), cam = shotAt(t, [{ at: 0, c: [0, 0.62, 0.1], h: 1.55, yaw: 0.16, pitch: 0.06 }, { at: T.dogs.start - 0.1, dur: 4, c: [0, 0.76, 0.1], h: 1.06, yaw: -0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={1.6} floor={false} bg={HOMEBG}>
        <Home rugAt={[0, 0, 0.3]} />
        <Pup t={t} tilt={SIDE * k} perk={0.5 * k} brow={k} gaze={[0, 0.4]} wag={t < T.tilt ? 1 : 0.3} mouth={t < T.tilt - 0.1 ? 0.8 : 0} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.unknown)} size={56}>հաստատ հայտնի չէ</Tag>
    </>
  );
};
const OWNER: ToyLook = { top: "#7FA36B", hair: "#6B3A2E", style: "bob", logo: false, legs: "#4A5578" };
const Fetch: React.FC<ShotP> = ({ t, T }) => {
  const talk = t > T.named - 0.6 && t < T.toys + 0.1, k = nudge(t, T.named + 0.35, 1.5), hop = (a: number) => 0.13 * Math.abs(Math.sin(Math.PI * clamp01((t - a) / 0.4))), pick = pop(t, T.one - 0.1);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.5, yaw: -0.14, pitch: 0.09 }, { at: T.study - 0.2, dur: 5, c: [0, 0.9, 0.05], h: 2.22, yaw: 0.06, pitch: 0.12 }]);
  const pose: ToyPose = { hip: 0.02, lean: 0.14, arms: [{ to: [-0.2, 0.86, 0.22], pole: [-1, -0.4, -0.2] }, { to: [0.16, 1.2 + 0.03 * Math.sin(t * 8), 0.4], pole: [1, -0.6, 0] }], head: { pitch: 0.22 }, face: { smile: 0.8, open: talk ? 0.35 + 0.3 * Math.sin(t * 17) : 0, brow: 0.5 } };
  const A: V3 = [-0.72, 0, -0.2], m = screenOf([-0.52, 1.46, 0.0], cam);
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={2.2} floor={false} bg={HOMEBG}>
        <Home rugAt={[0, 0, 0.25]} />
        <People at={A} yaw={1.0} look={OWNER} pose={pose} eyes={{ pitch: -0.3 }} hands={[{ i: 1, dir: [0.1, 0.45, 1], up: [0.2, 1, -0.3], pose: "open" }]} />
        <Pup at={[0.62, 0, -0.1]} yaw={-0.55} s={0.92} t={t} tilt={SIDE * k} perk={0.55 * clamp01((t - T.owners) / 0.2)} brow={k} gaze={[-0.6, 0.8]} wag={1 - k} mouth={k > 0.1 ? 0 : 0.7} />
        <Bally at={[-0.44, 0.12 + hop(T.toys), 0.72]} /><Duck at={[0.16, 0.012 + hop(T.toys + 0.12), 0.8]} yaw={0.3} s={0.9} /><Bone at={[0.92, 0.06 + hop(T.toys + 0.24), 0.62]} rot={[0, 0.5, 0]} />
        <Rope at={[-0.86, 0.06 + hop(T.toys + 0.36) + 0.12 * pick, 0.42]} rot={[0, -0.3, 0.12 * pick * Math.sin(t * 9)]} s={0.95 + 0.25 * pick} />
      </Studio>
      <Say x={620} y={350} to={{ x: m.x + 62, y: m.y + 4 }} on={pop(t, T.named - 0.55)} size={54}>Բե՛ր պարանը</Say>
    </>
  );
};
const PCT = 0.0245; // metres of column for one per cent
const Bars: React.FC<ShotP> = ({ t, T }) => {
  const a = smooth((t - T.p43 + 0.05) / 1.1), b = smooth((t - T.p2 + 0.05) / 0.4), ha = Math.max(0.02, 43 * PCT * a), hb = Math.max(0.02, 2 * PCT * b), k = t < T.p43 ? nudge(t, T.smart + 1.6, 1.2) : nudge(((t - T.p43 - 0.5) % 2.0 + 2.0) % 2.0, 0, 1.4) * (t > T.p43 + 0.5 ? 1 : 0);
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 0.62, 0], h: 2.5, yaw: -0.12, pitch: 0.08 }, { at: T.smart - 0.1, dur: 3.2, c: [-0.06, 0.52, 0], h: 2.32, yaw: 0.02 }, { at: T.p43 - 0.2, dur: 1.4, c: [0, 1.08, 0], h: 2.85, yaw: 0.05, pitch: 0.04 }]);
  const X = 0.64, col = (x: number, h: number, on: number) => <RBox at={[x, h / 2, 0]} size={[0.72, Math.round(h * 200) / 200, 0.62]} r={0.02} mat={clay(on > 0.02 ? EARC : "#E8DDD0", { rough: 0.5 })} />;
  const toy = (i: number) => pop(t, T.names - 0.35 + 0.28 * i);
  const nm = (p: V3, s: string, i: number) => <Tag p={p} view={cam} dy={i === 1 ? 66 : 0} on={toy(i) * (1 - ramp(t, T.p43 - 0.3, 0.2))} size={36}>{s}</Tag>;
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.3}>
        {col(-X, ha, a)}{col(X, hb, b)}
        <Pup at={[-X, ha, 0]} s={1.12} look={BLACK} t={t} yaw={0.12} tilt={SIDE * k} perk={0.6 * k} brow={k} wag={1 - k} mouth={k > 0.1 ? 0 : 0.7} gaze={[0, 0.2]} />
        <Pup at={[X, hb, 0]} s={1.12} t={t} yaw={-0.12} tilt={0} perk={0} wag={0.4} mouth={0.8} gaze={[0.5 * Math.sin(t * 1.1), 0.3]} />
        <group position={[-X, 0, 0]}>
          <Rope at={[-0.4, 0.06, 0.62]} s={0.6 * toy(0)} rot={[0, 0.25, 0]} /><Bally at={[0.08, 0.1, 0.66]} s={0.85 * toy(1)} /><Duck at={[0.54, 0.0, 0.62]} s={0.8 * toy(2)} yaw={0.4} />
        </group>
      </Studio>
      {nm([-X - 0.4, -0.13, 0.62], "պարան", 0)}{nm([-X + 0.08, -0.13, 0.62], "գնդակ", 1)}{nm([-X + 0.56, -0.13, 0.62], "բադիկ", 2)}
      <Tag p={[-X, Math.max(0.34, ha - 0.24), 0.32]} view={cam} on={pop(t, T.p43)} size={82} bg="#FFD43B">43%</Tag>
      <Tag p={[X, hb + 1.24, 0.1]} view={cam} dy={-78} on={pop(t, T.p2)} size={82} bg="#FFD43B">2%</Tag>
      <Tag x={318} y={226} on={pop(t, T.p43 + 0.35)} size={38}><span style={{ display: "block", textAlign: "center" }}>անունները<br />հեշտ սովորողներ</span></Tag>
      <Tag x={760} y={226} on={pop(t, T.others - 0.05)} size={44}>մյուսները</Tag>
    </>
  );
};
const Same: React.FC<ShotP> = ({ t, T }) => {
  const sw = T.whoever - 0.3, r = t > sw, x = r ? 0.98 : -0.98, on = r ? pop(t, sw) : 1 - ramp(t, sw - 0.15, 0.12), say = r ? sw + 0.35 : T.each + 0.15, talk = t > say && t < say + 0.95, k = Math.max(nudge(t, T.each + 0.6, 1.45), nudge(t, sw + 0.75, 2.2));
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.7, yaw: 0.1, pitch: 0.06 }, { at: T.each - 0.1, dur: 4.4, c: [0, 0.96, 0], h: 2.45, yaw: -0.05 }]);
  const pose: ToyPose = { hip: 0.022, lean: 0.12, arms: [{ to: [-0.2, 0.86, 0.2], pole: [-1, -0.4, -0.2] }, { to: [0.2, 0.86, 0.2], pole: [1, -0.4, -0.2] }], head: { pitch: 0.2 }, face: { smile: 0.8, open: talk ? 0.35 + 0.3 * Math.sin(t * 17) : 0, brow: 0.5 } };
  const n = screenOf([0, 0.98, 0.2], cam), A = 1.15;
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={2.2} floor={false} bg={HOMEBG}>
        <Home rugAt={[0, 0, 0.25]} />
        {on > 0.02 ? <People at={[x, 0, -0.1]} yaw={r ? -1.05 : 1.05} scale={Math.min(1, on)} look={OWNER} pose={pose} eyes={{ pitch: -0.3 }} /> : null}
        <Pup at={[0, 0, 0.25]} s={1.05} t={t} tilt={SIDE * k} perk={0.6 * k} brow={k} gaze={[r ? 0.8 : -0.8, 0.7]} turn={(r ? 0.16 : -0.16) * clamp01(k + 0.2)} wag={1 - k} mouth={k > 0.1 ? 0 : 0.6} />
        {talk ? <Train t={t} path={[[x * 0.76, 1.5, 0.2], [x * 0.3, 1.1, 0.3]]} per={0.24} dur={0.5} s={0.4} s1={0.3} from={say} /> : null}
      </Studio>
      {k > 0.3 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(k * 1.5) }}><g fill="none" stroke="#FFFFFF" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round"><path d={`M ${n.x - 40} ${n.y - 195} A 195 195 0 0 1 ${n.x + 168} ${n.y - 98} m -58 -8 l 58 8 l 14 -58`} /></g><g fill="none" stroke="#2E2933" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round"><path d={`M ${n.x - 40} ${n.y - 195} A 195 195 0 0 1 ${n.x + 168} ${n.y - 98} m -58 -8 l 58 8 l 14 -58`} /></g></svg> : null}
      <Tag x={540} y={236} on={pop(t, T.side - 0.05)} size={A * 50} bg="#FFD43B">միշտ նույն կողմը</Tag>
    </>
  );
};
const Maybe: React.FC<ShotP> = ({ t, T }) => {
  const word = smooth((t - T.dir - 0.55) / 0.4), b = pop(t, T.maybe + 0.2), glow = pop(t, T.sense - 0.15), k = nudge(t, T.maybe + 0.1, 5.4);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 2.45, yaw: 0.1, pitch: 0.03 }, { at: T.maybe - 0.1, dur: 5.4, c: [0, 1.1, 0], h: 2.2, yaw: -0.05 }]);
  const C: V3 = [0.12, 1.72, -0.1];
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.1} floor={false} bg={HOMEBG}>
        <Home rugAt={[0, 0, 0.3]} />
        <Pup at={[-0.12, 0, 0.3]} s={0.98} t={t} tilt={SIDE * k} perk={0.6 * k} brow={k} gaze={[0.4, 1]} wag={glow > 0.5 ? 1 : 0.2} mouth={glow > 0.5 ? 0.7 : 0} />
        <group position={C} scale={b}>
          {[[0, 0, 0.56, 0.36], [-0.42, -0.05, 0.27, 0.25], [0.43, 0.0, 0.29, 0.26], [-0.2, 0.2, 0.3, 0.24], [0.2, 0.22, 0.31, 0.23], [0.18, -0.2, 0.3, 0.2], [-0.2, -0.2, 0.28, 0.19]].map(([x, y, rx, ry], i) => <Ball key={i} at={[x, y, 0]} r={[rx, ry, 0.13]} mat={clay("#FFFFFF", { rough: 0.8 })} />)}
          {word < 0.48 ? <group position={[0, 0, 0.17]} scale={1 - 2 * word}>
            <Arcs at={[0.14, 0.02, 0]} dir={[1, 0, 0]} s={0.42} />
            <Arrow3 a={[-0.14, 0, 0]} d={[-0.3, 0, 0]} color={INKY.dark} r={0.022} /><Arrow3 a={[0.24, 0, 0]} d={[0.27, 0, 0]} color={INKY.dark} r={0.022} />
          </group> : null}
          {word > 0.52 ? <Rope at={[0, 0, 0.2]} rot={[0.1, 0.1, 0.12 * Math.sin(t * 5)]} s={(1.15 + 0.25 * glow) * (2 * word - 1)} /> : null}
        </group>
        <Ball at={[0.02, 1.27, -0.02]} r={[0.075 * b, 0.06 * b, 0.05]} mat={clay("#FFFFFF")} /><Ball at={[-0.04, 1.15, 0.02]} r={[0.045 * b, 0.036 * b, 0.03]} mat={clay("#FFFFFF")} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.dir - 0.1) * (1 - ramp(t, T.sense - 0.75, 0.2))} size={54}>ձայնի ուղղությո՞ւնը</Tag>
      <Tag x={540} y={236} on={pop(t, T.sense - 0.5)} size={54} bg="#FFD43B">բառի իմա՞ստը</Tag>
      <Stamp x={752} y={1010} on={ramp(t, T.hypo - 0.1, 0.22)} color={RED} size={68}>վարկած</Stamp>
    </>
  );
};

// ================================================================ takeaway: everyone's ear is different
const EARS: { look: ToyLook; iris: string; s: V3; flare: number; r: number; smile: number }[] = [
  { look: { skin: "#B97A4F", hair: "#2C2430", style: "short", top: "#F2C230" }, iris: "#6B4A2E", s: [0.8, 1.5, 1.2], flare: 0.75, r: 0.1, smile: 0.9 }, { look: { skin: "#F2BE98", hair: "#E4DEE6", style: "short", top: "#8FA8BC" }, iris: "#5B8DEF", s: [1.6, 1.75, 1.6], flare: 0.62, r: 0, smile: 0.7 }, { look: { skin: "#F9D6BC", hair: "#B4552D", style: "bun", top: "#7FA36B" }, iris: "#3F9B63", s: [0.75, 0.72, 0.8], flare: 0.5, r: 0, smile: 1 },
  { look: { skin: "#E3AC80", hair: "#6B3A2E", style: "bun", top: "#C9765A" }, iris: "#6B4A2E", s: [1.05, 1.0, 1], flare: 0.55, r: -0.1, smile: 0.8 }, { look: { skin: "#F7CBA6", hair: "#4A3428", style: "curly", top: INKY.teal }, iris: "#2F8FD6", s: [1.25, 1.25, 1.2], flare: 0.78, r: 0, smile: 0.8 }, { look: { skin: "#8A5A3C", hair: "#1F1A22", style: "short", top: "#D9A0B4" }, iris: "#4A2F1E", s: [1.5, 1.0, 1.6], flare: 1.0, r: 0.5, smile: 1 },
];
const Bust: React.FC<{ e: (typeof EARS)[number]; w: number; look: number; glow: number; hop: number }> = ({ e, w, look, glow, hop }) => (
  <group position={[0, hop, 0]}>
    <Lathe at={[0, -0.62, 0]} name="sd-bust" pts={[[0, 0], [0.19, 0], [0.2, 0.16], [0.19, 0.26], [0.13, 0.35], [0.066, 0.38], [0, 0.385]]} scale={[1, 1, 0.76]} mat={clay(e.look.top ?? INKY.teal, { rough: 0.8 })} /><Seg a={[0, -0.27, 0]} b={[0, -0.16, 0]} r={0.056} mat={clay(e.look.skin ?? PAPER.skin, { rough: 0.55 })} />
    <group rotation={[0, 0.12 * look, 0.05 * look]}>
      <HeadMesh look={e.look} f={faceFor({ smile: e.smile, blush: 0.5, brow: 0.2 + glow * 0.6 })} /><Eyes skin={e.look.skin} iris={e.iris} yaw={0.4 * look} />
      {[0, 1].map((i) => <group key={i} scale={[i ? -1 : 1, 1, 1]}><group position={[-0.196, -0.018, -0.005]} rotation={[0, -Math.PI / 2 + e.flare, 0]}><group rotation={[0, 0, e.r]} scale={[0.13 * e.s[0] * w, 0.13 * e.s[1] * w, 0.13 * e.s[2]]}><EarMesh skin={mixHex(e.look.skin ?? PAPER.skin, "#E88F6E", 0.12)} l={{ k: 0.7 * glow }} /></group></group></group>)}
    </group>
  </group>
);
const Gallery: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.03, 0], h: 1.75, yaw: 0.16, pitch: 0.05 }, { at: T.take.start - 0.1, dur: 2.6, c: [0, 0.05, 0], h: 1.62, yaw: -0.08 }]);
  return (
    <Studio view={cam} at={[0, 0, 0]} area={1.4} floor={false} bg={HOMEBG}>
      {EARS.map((e, i) => { const k = pop(t, T.take.start - 0.35 + 0.08 * i), g = bump(t, T.form - 0.35 + 0.1 * i, 0.6), back = i < 3; return (
        <group key={i} position={[-0.56 + 0.56 * (i % 3), back ? 0.4 : -0.2, back ? -0.3 : 0.12]} scale={k}><Bust e={e} w={1 + 0.2 * g} look={Math.sin(t * 2.2 + i * 1.7)} glow={g} hop={0.03 * g} /></group>
      ); })}
    </Studio>
  );
};
const Yours: React.FC<ShotP> = ({ t, T }) => {
  const g = smooth((t - T.just + 0.2) / 0.4), per = 0.5, u = (((t / per) % 1) + 1) % 1, n = Math.floor(t / per);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.12, 0], h: 3.7, yaw: -0.16, pitch: 0.04 }, { at: T.yours - 0.1, dur: 3.2, c: [0, 0.14, 0], h: 3.3, yaw: 0.06 }]);
  const a = [2.6, 1.2, 0.35, 1.75, 2.9, 0.75][((n % 6) + 6) % 6], from: V3 = [2.3 * Math.cos(a), 2.0 * Math.sin(a), 0.4], ear: V3 = Math.cos(a) < 0 ? [-1.25, 0.05, 0.4] : [1.25, 0.05, 0.4];
  return (
    <Studio view={cam} at={[0, -0.1, 0]} area={3} floor={false}>
      <Room t={t} ears={[{ k: 0.35 + 0.5 * g, s: 1 + 0.08 * Math.abs(Math.sin(t * 5)) * g }, { k: 0.35 + 0.5 * g, s: 1 + 0.08 * Math.abs(Math.sin(t * 5 + 1)) * g }]}
        face={{ hop: 0.05 * g * Math.abs(Math.sin(t * 5)), arms: g > 0.3 ? [[-0.6, 0.3, 0.2], [0.6, 0.3, 0.2]] : [[-0.5, 0, 0.2], [0.5, 0, 0.2]], face: { smile: 1, look: [Math.cos(a) * 1.0, 0.5], brow: 0.5 } }} />
      <Arcs at={mix3(from, ear, u)} dir={[ear[0] - from[0], ear[1] - from[1], 0]} s={0.5} k={clamp01(Math.sin(Math.PI * u) * 2.5)} />
    </Studio>
  );
};

const HOOK = "Ինչպե՞ս ենք գտնում|ձայնի ուղղությունը", CLOSE = "Ուղեղդ սովորել է|հենց քո ականջները";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.4;
  const plan: [number, React.FC<ShotP>][] = [[-1, Snap], [T.at1 - 0.2, Point], [T.above - 0.75, Above], [T.but - 0.1, TwoEars], [T.time.start - 0.02, Time], [T.and - 0.12, Tiny], [T.level.start - 0.02, Meters], [T.head - 0.15, Level], [T.low - 0.18, Level], [T.there - 0.12, Meters],
    [T.cone.start - 0.05, Three], [T.both - 0.5, Equal], [T.pinna.start - 0.02, ShellShot], [T.freq - 0.75, Colour], [T.brain - 0.15, Album], [T.unsure - 0.15, Turn], [T.molds.start - 0.02, PutIn], [T.put - 0.25, MouldIn], [T.left2 - 0.3, Tries], [T.weeks - 0.25, Weeks],
    [T.when - 0.15, MouldIn], [T.oldE - 0.25, Tries], [T.dogs.start - 0.05, TiltShot], [T.study - 0.25, Fetch], [T.smart - 0.12, Bars], [T.each - 0.12, Same], [T.maybe - 0.15, Maybe], [T.take.start - 0.05, Gallery], [T.yours - 0.12, Yours], [end + 0.25, Snap]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.13)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const veil = t < T.at1 - 0.2 ? 1 - ramp(t, T.at1 - 0.6, 0.3) : t > end + 0.3 ? 1 : 0;
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {veil > 0 ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 500, background: "linear-gradient(180deg, #FFF7EE 0px, #FFF7EEF2 330px, #FFF7EE00 500px)", opacity: veil }} /> : null}
      {t < T.at1 ? <Title text={HOOK} on={1 - ramp(t, T.at1 - 0.6, 0.3)} size={74} /> : null}
      {t > T.yours ? <Title text={CLOSE} on={ramp(t, T.yours + 0.3, 0.4) * (1 - ramp(t, end, 0.25))} size={76} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={74} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.snap + 0.15, name: "click" }, { t: T.above - 0.12, name: "click" }, { t: T.two, name: "pop" }, { t: T.left + 0.4, name: "tick" }, { t: T.sooner + 0.12, name: "tick" }, { t: T.us15, name: "ding" }, { t: T.shade - 0.1, name: "whoosh" }, { t: T.silent, name: "thud" },
    { t: T.shell - 0.1, name: "ding" }, { t: T.put + 0.9, name: "pop" }, { t: T.works, name: "chime" }, { t: T.p43, name: "pluck3" }, { t: T.hypo, name: "thud" }, { t: T.just, name: "chime" },
  ];
};
export const SOUND_SIDE: StudioDef = { id: "SoundDirection3D", short: "sound_direction", page: ["#FBF1E6", "#EBCBA9"], raw: RAW, Scene, cues, ownTitle: ["hook", "time", "level", "cone", "pinna", "molds", "dogs", "takeaway"] };
