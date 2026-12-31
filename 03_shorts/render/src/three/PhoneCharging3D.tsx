// phone_charging: why the last 20 percent takes so long (03_shorts/phone_charging: script, FACTS.md). 3D studio (DECISIONS #77).
// One set for the whole film: the phone lies open on an embroidered tablecloth and shows both sides of its battery. Above: a car park (the graphite). Below, behind a wall with a gate: the
// side the lithium comes from, a garage. The cars never leave the phone: the charging cable only brings energy (light runs along it), and that drives them from one side to the other.
// 40 places, one = 2.5%. A place is a ring of six carbon atoms, a car (a Zhiguli with a plus on the roof) is a lithium ion. The near places fill first.
// Colours: orange = lithium ion, green ring = free place, grey metal = lithium that is stuck, red = heat.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/phone_charging.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Arrow3, Ball, INKY, RBox, Seg, Studio, Tag, Toy, clay, gloss, metal, shotAt } from "./studio";
import type { StudioProps, ToyPose, View } from "./studio";
import { FONT } from "../theme";
import { HEAT, keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies } from "./parts/folk";
import { BX, Built, CY, SP, build, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat } from "./parts/paint";
import { Clock, Gauge } from "./parts/things";
import { Flakes } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  hook: S.beat("hook"), m44: S.at("hook", "44"), rest: S.at("hook", "Մնացած"), hour: S.at("hook", "ժամ"), why: S.at("hook", "Ինչո"),
  par: S.beat("parking"), lot: S.at("parking", "կայանատեղի"), cars: S.at("parking", "մեքենաները"), cab: S.at("parking", "Մալուխով"), drive: S.at("parking", "լիցքավորիչը"), over: S.at("parking", "մյուսը"), free: S.at("parking", "ազատ"),
  emp: S.beat("empty"), in1: S.at("empty", "Մտնում"), fifty: S.at("empty", "50"), m19: S.at("empty", "19"),
  cro: S.beat("crowd"), shop: S.at("crowd", "սուպերմարկետի"), there: S.at("crowd", "Ազատ"), round: S.at("crowd", "պտտվում"), queue: S.at("crowd", "հերթ"),
  ion: S.beat("ions"), wheel: S.at("ions", "ղեկ"), volt: S.at("ions", "Լարումը"), slow: S.at("ions", "դանդաղ"), edge: S.at("ions", "մուտքն"),
  gua: S.beat("guard"), strict: S.at("guard", "խիստ"), fuller: S.at("guard", "Ինչքան"), fewer: S.at("guard", "քիչ", 0), from: S.at("guard", "սկսում"), not80: S.at("guard", "80"), m23: S.at("guard", "50-ից"),
  pla: S.beat("plating"), jam: S.at("plating", "կխցանվեր"), met: S.at("plating", "մետաղ"), part: S.at("plating", "Այդ"), less: S.at("plating", "տարողությունը"),
  per: S.beat("percent"), no1: S.at("percent", "Մեկ"), full: S.at("percent", "Լրիվ", 0), none: S.at("percent", "լրիվ"), store: S.at("percent", "Երկար"), half: S.at("percent", "50"),
  tes: S.beat("test"), n500: S.at("test", "500"), a5: S.at("test", "5-ից"), lost12: S.at("test", "12"), a30: S.at("test", "30-ից"), lost8: S.at("test", "8-ը"),
  cat: S.beat("catch"), cond: S.at("catch", "Դրա"), four: S.at("catch", "4"), but: S.at("catch", "Իսկ"), twenty: S.at("catch", "20"), near: S.at("catch", "Եթե", 0), set80: S.at("catch", "դիր"), else2: S.at("catch", "Եթե", 1), to100: S.at("catch", "հանգիստ"),
  nig: S.beat("night"), stops: S.at("night", "կանգնում"), many: S.at("night", "սովորում"), wake: S.at("night", "լցվել"),
  hea: S.beat("heat"), d35: S.at("heat", "35"), harm: S.at("heat", "անդառնալի"), pillow: S.at("heat", "Բարձի"),
  clo: S.beat("closing"), pull: S.at("closing", "Անջատիր"), long: S.at("closing", "Վերջին"),
  hookEnd: S.at("hook", "Մնացած"), last: S.at("closing", "Շտապո"), end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;

const ORANGE = "#FF8A1F", FREE = "#6BEBA4", RIM = "#23A092", ASPH = "#4B4A5C", GREY = "#AEB6C2";
const r10 = (k: number) => Math.round(clamp01(k) * 10) / 10;

// ================================================================ the car: a closed Zhiguli, nose to +x, wheels on y 0, 3.1 long; the plus on the roof says that the ion is positive
const lada = (c: string) => build(`pc-lada${c}`, (): Part[] => [
  { g: BX(3.0, 0.42, 1.36, 0.1), c, at: [0, 0.64, 0] }, { g: BX(1.0, 0.1, 1.26, 0.045), c, at: [0.98, 0.87, 0] }, { g: BX(0.62, 0.1, 1.26, 0.045), c, at: [-1.17, 0.87, 0] },
  { g: BX(1.5, 0.46, 1.14, 0.12), c: "#2F3A4D", at: [-0.16, 1.06, 0] }, { g: BX(1.24, 0.12, 1.12, 0.055), c, at: [-0.18, 1.31, 0] },
  ...[-1, 1].flatMap((s): Part[] => [
    ...[-0.82, -0.14, 0.5].map((x): Part => stick([x + (x > 0.4 ? 0.12 : x < -0.5 ? -0.08 : 0), 0.86, s * 0.575], [x + (x > 0.4 ? -0.08 : 0), 1.28, s * 0.535], 0.045, 0.045, c)),
    { g: BX(2.92, 0.035, 0.02), c: "#F2F4F7", at: [0, 0.73, s * 0.685] },
    { g: CY(0.11, 0.06, 16), c: "#FFF3C9", at: [1.5, 0.68, s * 0.5], rot: [0, 0, Math.PI / 2] }, { g: CY(0.08, 0.06, 16), c: "#FFF3C9", at: [1.5, 0.68, s * 0.27], rot: [0, 0, Math.PI / 2] }, { g: BX(0.05, 0.16, 0.24, 0.015), c: "#B3141F", at: [-1.49, 0.7, s * 0.5] },
    ...[-0.95, 0.95].flatMap((x): Part[] => [{ g: CY(0.3, 0.22, 20), c: "#2F2C36", at: [x, 0.3, s * 0.6], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.17, 0.235, 16), c: "#DDE2E8", at: [x, 0.3, s * 0.6], rot: [Math.PI / 2, 0, 0] }]),
  ]),
  { g: BX(0.03, 0.2, 0.86, 0.01), c: "#2F2C36", at: [1.5, 0.68, 0] }, ...[-1.53, 1.53].map((x): Part => ({ g: BX(0.1, 0.11, 1.42, 0.045), c: "#DDE2E8", at: [x, 0.46, 0] })),
  { g: BX(0.7, 0.05, 0.2, 0.02), c: "#FFFFFF", at: [-0.18, 1.385, 0] }, { g: BX(0.2, 0.05, 0.7, 0.02), c: "#FFFFFF", at: [-0.18, 1.385, 0] },
]);
const CARMAT = () => painted(0.34, { env: 0.8, coat: 0.55 });
const CS = 0.6; // the car in the car park
// a fir tree lying on the roof, its tip to the front
const firGeo = () => build("pc-fir", () => [{ g: CY(0.07, 0.5, 8), c: "#7A5236", at: [-1.35, 1.6, 0], rot: [0, 0, Math.PI / 2] }, ...[0, 1, 2, 3].map((i): Part => ({ g: CY(0.62 - 0.12 * i, 0.85, 12, 0.05), c: i % 2 ? "#2F8F5B" : "#267A4D", at: [-0.85 + 0.52 * i, 1.72, 0], rot: [0, 0, -Math.PI / 2], s: [0.6, 1, 1] }))]);

// ================================================================ the car park
const ROWS = 10, DZ = 1.75, Z0 = 7.9, LANE = 2.68, FRONTZ = 9.45, BACKZ = -9.45, GATE = 10.9;
export type Bay = { x: number; z: number };
const BAYS: Bay[] = Array.from({ length: ROWS * 4 }, (_, i) => ({ x: [-1.0, 1.0, -4.36, 4.36][i % 4], z: Z0 - Math.floor(i / 4) * DZ }));
const HX = 5.95, HZF = GATE, HZB = -10.35;
const roundPath = (hx: number, zf: number, zb: number, r: number, gap: number): [number, number][] => { // from the right of the gate round the back to the left of the gate, as (x, z)
  const P: [number, number][] = [[gap, zf]], arc = (cx: number, cz: number, a0: number, a1: number) => { for (let i = 0; i <= 10; i++) { const a = lerp(a0, a1, i / 10); P.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); } };
  arc(hx - r, zf - r, Math.PI / 2, 0); arc(hx - r, zb + r, 0, -Math.PI / 2); arc(-hx + r, zb + r, -Math.PI / 2, -Math.PI); arc(-hx + r, zf - r, Math.PI, Math.PI / 2); P.push([-gap, zf]);
  return P;
};
const shapeOf = (p: [number, number][]) => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
const YF = 21.6, YARD = 18.6; // the lower edge of the phone; the garage begins at YARD
const phoneGeo = () => keep("pc-phone", () => new THREE.ExtrudeGeometry(shapeOf([...roundPath(HX, YF, HZB, 1.7, 0.02), ...roundPath(HX - 0.45, YF - 0.45, HZB + 0.45, 1.25, 0.02).reverse()]), { depth: 0.75, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelOffset: -0.1, bevelSegments: 4 }).rotateX(-Math.PI / 2));
// the ground of the whole phone in two pieces that meet under the wall: one lying over the other flickers at this distance
const half = (park: boolean) => shapeOf(roundPath(HX - 0.2, YF - 0.2, HZB + 0.2, 1.45, 0.02).map(([x, z]): [number, number] => [x, park ? Math.min(z, GATE - 0.1) : Math.max(z, GATE - 0.1)]));
const deckGeo = () => keep("pc-deck", () => new THREE.ShapeGeometry(half(false)).rotateX(-Math.PI / 2)), parkGeo = () => keep("pc-park", () => new THREE.ShapeGeometry(half(true)).rotateX(-Math.PI / 2));
const rimGeo = () => keep("pc-rim", () => new THREE.ExtrudeGeometry(shapeOf([...roundPath(HX, HZF, HZB, 1.7, 1.75), ...roundPath(HX - 0.45, HZF - 0.45, HZB + 0.45, 1.25, 1.75).reverse()]), { depth: 0.75, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelOffset: -0.1, bevelSegments: 4 }).rotateX(-Math.PI / 2));
const floorGeo = () => keep("pc-floor", () => new THREE.ShapeGeometry(shapeOf(roundPath(HX - 0.2, HZF, HZB + 0.2, 1.45, 1.7))).rotateX(-Math.PI / 2));
const lidGeo = () => keep("pc-lid", () => new THREE.ExtrudeGeometry(shapeOf(roundPath(HX - 0.12, YF - 0.12, HZB + 0.12, 1.55, 0.01)), { depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelOffset: -0.05, bevelSegments: 3 }).rotateX(-Math.PI / 2));
const HEXR = 0.99, hexPt = (i: number, r = HEXR): V3 => [r * Math.cos((i * Math.PI) / 3), 0, r * Math.sin((i * Math.PI) / 3)];
const hexLine = () => build("pc-hexline", () => Array.from({ length: 6 }, (_, i): Part => { const a = hexPt(i, 0.95), b = hexPt(i + 1, 0.95); return { g: BX(0.96, 0.02, 0.085), c: "#FFFFFF", at: [(a[0] + b[0]) / 2, 0.07, (a[2] + b[2]) / 2], rot: [0, -Math.atan2(b[2] - a[2], b[0] - a[0]), 0] }; }));
const hexAtoms = () => build("pc-hexatoms", () => Array.from({ length: 6 }, (_, i): Part => { const a = hexPt(i, 0.95); return { g: SP(1), c: "#23212C", at: [a[0], 0.1, a[2]], s: [0.105, 0.105, 0.105] }; }));
const laneGeo = () => build("pc-lanes", () => [-1, 1].flatMap((s) => Array.from({ length: 11 }, (_, i): Part => ({ g: BX(0.07, 0.015, 0.7), c: "#8C8A9C", at: [s * LANE, 0.065, 8.2 - i * 1.65] }))));

// a way in for the car of bay `b`; s = metres after the gate (negative: still on its own side, before the gate). Corners are rounded by averaging over 0.9 m
const wayOf = (b: number): V3[] => { const B = BAYS[b], l = Math.sign(B.x) * LANE; return [[0, 0, 60], [0, 0, FRONTZ], [l, 0, FRONTZ], [l, 0, B.z], [B.x, 0, B.z]]; };
// the driver who looks for a place on December 31: down the left lane, round the front, up the right one, and into the free place at the far end
const SEEK: V3[] = [[-LANE, 0, -4], [-LANE, 0, FRONTZ], [LANE, 0, FRONTZ], [LANE, 0, BACKZ], [-LANE, 0, BACKZ], [-LANE, 0, BAYS[38].z], [BAYS[38].x, 0, BAYS[38].z]];
const lenOf = (w: V3[]) => w.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - w[i][0], p[2] - w[i][2]), 0) - (60 - GATE);
const along = (w: V3[], s0: number): V3 => {
  let s = s0 + (60 - GATE);
  if (s <= 0) return [w[0][0], 0, w[0][2] - s];
  for (let i = 1; i < w.length; i++) { const a = w[i - 1], b = w[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (s <= L) return [lerp(a[0], b[0], s / L), 0, lerp(a[2], b[2], s / L)]; s -= L; }
  return w[w.length - 1];
};
type Placed = { p: V3; yaw: number };
const carOn = (w: V3[], s: number): Placed => {
  const q = [-0.45, -0.22, 0, 0.22, 0.45].map((d) => along(w, s + d)), a = along(w, s - 0.6), b = along(w, s + 0.6);
  return { p: [q.reduce((m, x) => m + x[0], 0) / 5, 0.05, q.reduce((m, x) => m + x[2], 0) / 5], yaw: Math.atan2(-(b[2] - a[2]), b[0] - a[0]) };
};
const parked = (b: number): Placed => { const B = BAYS[b], out = Math.sign(B.x) * (Math.abs(B.x) > 2 ? 1 : -1); return { p: [B.x, 0.05, B.z], yaw: out > 0 ? 0 : Math.PI }; };
const GAP = 2.35;
// `gates[i]`: when the i-th waiting car passes the barrier; it goes to bay first + i. Those behind move up
const traffic = (t: number, first: number, gates: number[], waiting = 7, v = 7): Placed[] => {
  const R = (x: number) => gates.reduce((a, g) => a + smooth((x - g) / 0.45), 0), out: Placed[] = [];
  for (let i = 0; i < gates.length + waiting; i++) {
    const g = gates[i] ?? 1e9, w = wayOf(Math.min(BAYS.length - 1, first + i)), hold = -2.6 - GAP * Math.max(0, i - R(Math.min(t, g))), s = t < g ? hold : hold + v * (t - g), L = lenOf(w);
    if (hold > -34) out.push(s >= L ? parked(first + i) : carOn(w, Math.min(s, L)));
  }
  return out;
};
const inNow = (t: number, gates: number[], first: number, v = 7) => gates.reduce((a, g, i) => a + (t - g > (lenOf(wayOf(Math.min(39, first + i))) + 2.6) / v ? 1 : 0), 0);

const Cars: React.FC<{ at: Placed[]; mat?: THREE.Material; c?: string }> = ({ at, mat, c = ORANGE }) => at.length ? <Copies key={at.length} geo={lada(c)} mat={mat ?? CARMAT()} items={at.map((a) => ({ p: a.p, yaw: a.yaw, s: CS }))} /> : null;
const Firs: React.FC<{ at: Placed[] }> = ({ at }) => at.length ? <Copies key={at.length} geo={firGeo()} mat={painted(0.9)} items={at.map((a) => ({ p: a.p, yaw: a.yaw, s: CS }))} /> : null;

// the LED board over the gate
const Board: React.FC<{ a: string; b?: string; at?: V3; w?: number; tilt?: number; color?: string }> = ({ a, b, at = [-3.65, 1.75, 12.4], w = 3.4, tilt = -0.6, color = "#FFB347" }) => {
  const h = w * (b ? 0.52 : 0.4), two = !!b;
  return (
    <>
      {[-1, 1].map((s) => <Seg key={s} a={[at[0] + s * w * 0.42, 0.3, at[2]]} b={[at[0] + s * w * 0.42, at[1], at[2]]} r={0.09} mat={metal("#C6CCD6")} />)}
      <group position={at} rotation={[tilt, 0, 0]}>
        <RBox at={[0, 0, -0.1]} size={[w + 0.24, h + 0.24, 0.2]} r={0.09} mat={gloss("#F7F3EA")} /><RBox at={[0, 0, -0.03]} size={[w, h, 0.12]} r={0.05} mat={clay("#1C1A24", { rough: 0.4 })} />
        <mesh position={[0, 0, 0.04]} material={keep(`led|${a}|${b}|${color}`, () => { const src = canvasMat(`ledc|${a}|${b}|${color}`, 640, two ? 333 : 256, (g) => { g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color; g.font = `900 ${two ? 190 : 200}px NotoArm`; g.fillText(a, 320, two ? 112 : 136, 600); if (b) { g.fillStyle = "#FFFFFF"; g.font = "850 96px NotoArm"; g.fillText(b, 320, 268, 600); } }); return new THREE.MeshBasicMaterial({ map: src.map, transparent: true, toneMapped: false, fog: false }); })}><planeGeometry args={[w, h]} /></mesh>
      </group>
    </>
  );
};
const Barrier: React.FC<{ up: number; gone?: number }> = ({ up, gone = 0 }) => (
  <>
    <RBox at={[1.95, 0.55, 13.0]} size={[0.42, 1.1, 0.42]} r={0.07} mat={gloss("#F2C230")} />
    <group position={[1.95 + 3 * gone, 0.98 + 4 * gone * (1 - gone) - 0.8 * gone, 13.0 + 2 * gone]} rotation={[0.8 * gone, 2.2 * gone, -1.35 * up]}><Built g={build("pc-arm", () => Array.from({ length: 8 }, (_, i): Part => ({ g: BX(0.46, 0.17, 0.12, 0.03), c: i % 2 ? "#FFFFFF" : "#D7263D", at: [-0.25 - i * 0.45, 0, 0] })))} mat={painted(0.5)} /></group>
  </>
);
// the guard: a cap with a peak, a dark uniform
const Guard: React.FC<{ pose: ToyPose; at?: V3; yaw?: number; s?: number }> = ({ pose, at = [2.75, 0, 13.7], yaw = -0.35, s = 1.25 }) => (
  <Toy at={at} yaw={yaw} scale={s} look={{ top: "#34406B", legs: "#262C46", hair: "#4A3428", style: "short", sleeve: "#34406B", logo: false }} pose={pose}
    onHead={<group position={[0, 0.09, 0]} rotation={[-0.08, 0, 0]}><mesh material={clay("#34406B", { rough: 0.7 })} position={[0, 0.07, 0]} castShadow><cylinderGeometry args={[0.265, 0.21, 0.13, 32]} /></mesh><mesh material={clay("#D7263D")} position={[0, -0.005, 0]}><cylinderGeometry args={[0.213, 0.213, 0.05, 32]} /></mesh><RBox at={[0, -0.02, 0.2]} size={[0.28, 0.025, 0.16]} r={0.012} rot={[0.25, 0, 0]} mat={gloss("#1C1A24")} /><Ball at={[0, 0.07, 0.235]} r={0.032} mat={gloss("#F2C230")} /></group>} />
);
const boothGeo = () => build("pc-booth", (): Part[] => [
  { g: BX(1.9, 1.05, 1.7, 0.06), c: "#F7F3EA", at: [0, 0.53, 0] }, { g: BX(1.94, 0.16, 1.74, 0.03), c: "#D7263D", at: [0, 0.95, 0] }, { g: BX(1.7, 1.0, 1.5, 0.03), c: "#9CCBE4", at: [0, 1.5, 0] }, ...[-1, 1].flatMap((x) => [-1, 1].map((z): Part => ({ g: BX(0.13, 1.1, 0.13, 0.03), c: "#F7F3EA", at: [x * 0.87, 1.5, z * 0.77] }))), { g: BX(2.3, 0.18, 2.1, 0.07), c: "#D7263D", at: [0, 2.1, 0] },
]);
// the other side of the battery: a ground of its own, the wall with the gate, the garage the cars come out of (the queue behind its door is not drawn), a few cars on its roof
const yardGeo = () => build("pc-yard", (): Part[] => [
  ...[-1, 1].map((s): Part => ({ g: BX(HX - 1.9, 0.72, 0.42, 0.1), c: "#F7F3EA", at: [s * (1.75 + (HX - 1.9) / 2 - 0.05), 0.36, GATE - 0.1] })), ...[-1, 1].flatMap((s) => Array.from({ length: 6 }, (_, i): Part => ({ g: BX(0.3, 0.12, 0.44, 0.03), c: RIM, at: [s * (2.25 + i * 0.6), 0.68, GATE - 0.1] }))),
  { g: BX(2.3, 0.03, 8.4), c: "#5D5B6E", at: [0, 0.075, 15.0] }, ...Array.from({ length: 5 }, (_, i): Part[] => [-1, 1].map((s): Part => ({ g: BX(0.07, 0.01, 0.95), c: "#F2C230", at: [s * 1.02, 0.095, 11.9 + i * 1.5] }))).flat(),
  { g: BX(10.7, 0.16, 2.5, 0.06), c: "#5B73B5", at: [0, 1.12, YARD + 1.3] }, ...[-1, 1].map((s): Part => ({ g: BX(4.1, 1.05, 2.4, 0.05), c: "#7F97D6", at: [s * 3.25, 0.55, YARD + 1.3] })), ...[-1, 1].map((s): Part => ({ g: BX(0.22, 1.1, 0.24, 0.04), c: "#F2C230", at: [s * 1.25, 0.58, YARD + 0.1] })),
  { g: BX(10.7, 0.22, 0.16, 0.05), c: "#F7F3EA", at: [0, 1.26, YARD + 0.12] }, { g: BX(10.7, 0.22, 0.16, 0.05), c: "#F7F3EA", at: [0, 1.26, YARD + 2.48] }, { g: BX(10.6, 1.1, 0.14, 0.04), c: "#7F97D6", at: [0, 0.58, YARD + 2.5] },
]);
const ROOF: Placed[] = [-4.3, -2.2, 2.2, 4.3].map((x) => ({ p: [x, 1.2, YARD + 1.3], yaw: x < 0 ? 0 : Math.PI }));
// the charging cable: a plug and a thin cord, no road. `off` pulls it out; light runs up the cord while it is in
const cordX = (z: number) => 1.6 * smooth((z - YF - 4) / 9);
const plugGeo = () => build("pc-plug", (): Part[] => [
  { g: BX(2.0, 0.34, 1.5, 0.12), c: "#C9CFD8", at: [0, 0.3, YF + 0.35] }, { g: BX(2.6, 0.62, 2.3, 0.24), c: "#FFFFFF", at: [0, 0.3, YF + 1.9] }, { g: CY(0.36, 1.0, 16, 0.24), c: "#E6EAF0", at: [0, 0.3, YF + 3.4], rot: [-Math.PI / 2, 0, 0] },
  ...Array.from({ length: 24 }, (_, i): Part => { const a = YF + 3.6 + i * 1.1, b = a + 1.16; return stick([cordX(a), 0.3, a], [cordX(b), 0.3, b], 0.24, 0.24, "#FFFFFF"); }),
]);
const Plug: React.FC<{ off: number; t: number; live: number }> = ({ off, t, live }) => (
  <group position={[0, 0, off]}><Built g={plugGeo()} mat={painted(0.5)} />
    {live > 0.05 ? <Copies geo={keep("pc-spark", () => new THREE.SphereGeometry(1, 14, 10))} mat={keep("pc-sparkm", () => new THREE.MeshBasicMaterial({ color: "#FFC400", toneMapped: false }))} shadow={false} items={Array.from({ length: 9 }, (_, i) => { const z = YF + 3.2 + ((((i * 2 - t * 5) % 18) + 18) % 18); return { p: [cordX(z), 0.46, z] as V3, s: [0.2 * live, 0.16 * live, 0.55 * live] as V3 }; })} /> : null}
    <group position={[0, 0.63, YF + 1.9]} scale={0.85 + 0.12 * live * Math.sin(t * 6)}><Built g={build("pc-bolt", (): Part[] => [stick([0.28, 0, -0.7], [-0.22, 0, 0.08], 0.13, 0.13, "#F2A800"), stick([-0.22, 0, 0.08], [0.24, 0, -0.06], 0.12, 0.12, "#F2A800"), stick([0.24, 0, -0.06], [-0.26, 0, 0.72], 0.13, 0.07, "#F2A800")])} mat={painted(0.4)} shadow={false} /></group>
  </group>
);
// the tablecloth: cream linen with a cross-stitched border of diamonds
const cloth = () => keep("pc-cloth", () => {
  const m = canvasMat("pc-clothc", 1024, 1024, (g) => {
    g.fillStyle = "#F6ECDA"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 1024; i += 8) { g.fillStyle = "rgba(150,120,80,0.05)"; g.fillRect(i, 0, 2, 1024); g.fillRect(0, i, 1024, 2); }
    const px = 16, X = (x: number, y: number, c: string) => { g.strokeStyle = c; g.lineWidth = 4.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x + 3, y + 3); g.lineTo(x + px - 3, y + px - 3); g.moveTo(x + px - 3, y + 3); g.lineTo(x + 3, y + px - 3); g.stroke(); };
    for (const [cx, cy, R, a, b] of [[256, 256, 9, "#D9694A", "#2E8F86"], [768, 768, 9, "#D9694A", "#2E8F86"], [768, 256, 5, "#2E8F86", "#E0A33A"], [256, 768, 5, "#2E8F86", "#E0A33A"]] as [number, number, number, string, string][])
      for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const d = Math.abs(i) + Math.abs(j); if (d === R || d === R - 3 || d < 2 || (R > 6 && d === R - 1 && i * j === 0)) X(cx + i * px - 8, cy + j * px - 8, d === R ? a : b); }
  });
  const t = (m.map as THREE.Texture).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 12); t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, envMapIntensity: 0.3 });
});
const Cloth: React.FC<{ tint?: string }> = ({ tint = "#FFFFFF" }) => { const m = keep(`pc-cl${tint}`, () => { const x = cloth().clone(); x.color.set(tint); return x; }); return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 6]} material={m} receiveShadow><planeGeometry args={[110, 110]} /></mesh>; };

type LotP = { cars: Placed[]; free?: (i: number) => number; dark?: number[]; board?: [string, string?] | null; up?: number; gone?: number; off?: number; whole?: boolean; booth?: boolean; hot?: number; t?: number; live?: number; rise?: number; firs?: Placed[]; led?: string; rim?: string; children?: React.ReactNode };
// free(i): 0 = the ring of place i is white (taken), 1 = green (free). hot: the asphalt glows. whole: the whole phone with both sides and the plug (t, live: the light in the cord), otherwise the car park alone
const Lot: React.FC<LotP> = ({ cars, free = () => 0, dark = [], board, up = 0, gone = 0, off = 0, whole = true, booth = true, hot = 0, t = 0, live = 1, rise = 1, firs = [], led, rim = RIM, children }) => {
  const seen = (a: Placed) => a.p[2] < YARD + 1.2 || a.p[1] > 1; // behind the garage door
  return (
    <group>
      <mesh geometry={whole ? phoneGeo() : rimGeo()} material={gloss(rim)} castShadow receiveShadow />
      {whole ? <mesh geometry={deckGeo()} position={[0, 0.045, 0]} material={clay("#A9BBE6", { rough: 0.9 })} receiveShadow /> : null}
      <mesh geometry={whole ? parkGeo() : floorGeo()} position={[0, 0.045, 0]} material={clay(`#${new THREE.Color(ASPH).lerp(new THREE.Color("#C2391A"), Math.round(10 * hot) / 14).getHexString()}`, { rough: 0.92, emissive: "#FF4A00", glow: Math.round(9 * hot) / 20 })} receiveShadow />
      <Built g={laneGeo()} mat={painted(0.9)} shadow={false} />
      <Copies geo={hexLine()} mat={painted(0.7, { emissive: "#000000" })} shadow={false} items={BAYS.map((b, i) => ({ p: [b.x, 0, b.z] as V3, c: dark.includes(i) ? "#D7263D" : `#${new THREE.Color("#C9C7D6").lerp(new THREE.Color(FREE), clamp01(free(i))).getHexString()}` }))} />
      <Copies geo={hexAtoms()} mat={painted(0.35, { env: 0.8 })} shadow={false} items={BAYS.map((b) => ({ p: [b.x, 0, b.z] as V3 }))} />
      <RBox at={[HX - 0.02, 0.4, -5.5]} size={[0.2, 0.3, 2.2]} r={0.09} mat={gloss("#F2C230")} /><RBox at={[-HX + 0.02, 0.4, -6.4]} size={[0.2, 0.3, 1.3]} r={0.09} mat={gloss("#F7F3EA")} /><RBox at={[-HX + 0.02, 0.4, -4.4]} size={[0.2, 0.3, 1.3]} r={0.09} mat={gloss("#F7F3EA")} />
      {whole ? <Plug off={off} t={t} live={live} /> : null}
      <group scale={[1, Math.max(0.03, rise), 1]}>
      <Cars at={[...cars, ...(whole ? ROOF : [])].filter(seen)} /><Firs at={firs.filter(seen)} />{whole ? <Built g={yardGeo()} mat={painted(0.7)} /> : null}
      {board ? <Board a={board[0]} b={board[1]} color={led} /> : null}
      {booth ? <><Barrier up={up} gone={gone} /><Built g={boothGeo()} mat={painted(0.5)} at={[4.7, 0, 13.0]} rot={[0, -0.25, 0]} /></> : null}
      </group>
      {children}
    </group>
  );
};
const Table: React.FC<Partial<StudioProps> & { view: View; tint?: string }> = ({ view, children, tint, ...p }) => (
  <Studio view={view} at={[0, 0, 3]} area={15} floor={false} keyDir={[-9, 20, 9]} bg="#F6ECDA" light={2.5} fog={[14, 70]} fogColor="#F6ECDA" shade={0.7} {...p}><Cloth tint={tint} />{children}</Studio>
);
const first = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => parked(i));
const freeFrom = (n: number) => (i: number) => (i >= n ? 1 : 0);
const blink = (t: number) => 0.75 + 0.25 * Math.sin(t * 5);
const openOf = (t: number, gates: number[], d = 0.55) => Math.min(1, gates.reduce((a, g) => Math.max(a, smooth((t - g + 0.35) / 0.3) * (1 - smooth((t - g - d) / 0.35))), 0));
const spread = (a: number, b: number, n: number, e = 1) => Array.from({ length: n }, (_, i) => lerp(a, b, Math.pow(i / Math.max(1, n - 1), e)));
const STAND: ToyPose = { arms: [{ swing: 0.05, out: 0.12 }, { swing: 0.05, out: 0.12 }], face: { smile: 0.1, brow: -0.35 } };
const HALT = (k: number): ToyPose => ({ arms: [{ to: [-0.34, 0.5 + 0.22 * k, 0.26], pole: [-1, -0.6, 0] }, { swing: 0.05, out: 0.12 }], face: { smile: 0, brow: -0.6 }, head: { yaw: -0.35 } });
const WIDE = { yaw: 0.0, pitch: 0.86, fov: 24 } as const;

// two stretches of time, drawn to scale
const Strip: React.FC<{ on: number; k: number; k2: number }> = ({ on, k, k2 }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 100, top: 180, width: 880, opacity: clamp01(on * 1.5), fontFamily: FONT, fontWeight: 900, color: INKY.ink }}>
    {([["80%-ը", "44 րոպե", 44, k, "#FFC27A"], ["վերջին 20%-ը", "58 րոպե", 58, k2, ORANGE]] as [string, string, number, number, string][]).map(([a, b, m, q, c], i) => (
      <div key={i} style={{ position: "relative", height: 84, marginBottom: 12, opacity: q > 0.01 ? 1 : 0 }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 74, width: (m / 58) * 880 * q, background: c, border: `5px solid ${INKY.ink}`, borderRadius: 18, boxSizing: "border-box" }} />
        <div style={{ position: "absolute", left: 26, top: 12, fontSize: 40, whiteSpace: "nowrap", opacity: clamp01(q * 3 - 1) }}>{a}: {b}</div>
      </div>
    ))}
  </div>
);

// ================================================================ the shots
const HGATE = (T: Tm) => spread(T.rest + 0.1, T.why - 1.3, 8, 1.1);
const Hook: Shot = ({ t, T }) => {
  const g = [-1.9, -1.2, -0.5, 0.2, ...HGATE(T)], n = 28 + inNow(t, g, 28, 10), min = n < 32 ? Math.round(19 + 25 * Math.pow((n - 20) / 12, 1.15)) : t < T.rest ? 44 : Math.round(lerp(44, 102, clamp01((t - T.rest) / (T.why - 1.3 - T.rest)))), pct = t < T.rest ? n * 2.5 : 80 + 2.5 * HGATE(T).filter((x) => t >= x).length, V = shotAt(t, [{ at: 0, c: [0, 0, 4.5], h: 14.4, ...WIDE }, { at: 0, dur: T.hook.end, c: [0, 0, 4.7], h: 13.6, ...WIDE, yaw: 0.07 }]);
  return (
    <>
      <Table view={V}><Lot t={t} cars={[...first(28), ...traffic(t, 28, g, 8, 10)]} free={(i) => (i >= n ? blink(t) : 0)} board={[`${Math.round(pct)}%`, min < 60 ? `${min} րոպե` : `1 ժ ${min - 60} ր`]} up={openOf(t, g)} /><Guard pose={HALT(1 - openOf(t, g))} /></Table>
      <Strip on={ramp(t, T.rest + 0.1, 0.4)} k={smooth((t - T.rest - 0.1) / 0.5)} k2={smooth((t - T.rest - 0.5) / (T.hour - T.rest))} />
    </>
  );
};
const Lid: React.FC<{ k: number; t: number }> = ({ k, t }) => k >= 1 ? null : (
  <group position={[-15 * smooth((k - 0.35) / 0.65), 0.86 + 8 * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * (k > 0 ? 1 : 0), -3 * k]} rotation={[-0.14 * k, 0, 0.9 * k]}>
    <mesh geometry={lidGeo()} material={gloss("#2B2550")} castShadow receiveShadow />
    <mesh position={[0, 0.17, (YF + HZB) / 2]} rotation={[-Math.PI / 2, 0, 0]} material={canvasMat("pc-screen", 640, 1815, (g) => {
      const G = g.createLinearGradient(0, 0, 640, 1815); G.addColorStop(0, "#F7A24B"); G.addColorStop(0.5, "#D9577C"); G.addColorStop(1, "#4B3C8F"); g.fillStyle = G; g.beginPath(); g.roundRect(8, 8, 624, 1799, 90); g.fill();
      g.fillStyle = "#1C1A24"; g.beginPath(); g.roundRect(220, 36, 200, 50, 25); g.fill(); g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.font = "900 170px NotoArm"; g.fillText("23:15", 320, 330); g.font = "850 50px NotoArm"; g.fillText("31 դեկտեմբերի", 320, 160);
      g.lineWidth = 16; g.strokeStyle = "#FFFFFF"; g.beginPath(); g.roundRect(150, 620, 320, 170, 36); g.stroke(); g.beginPath(); g.roundRect(482, 670, 24, 70, 10); g.fill(); g.fillStyle = "#6BEBA4"; g.beginPath(); g.roundRect(172, 642, 60, 126, 18); g.fill(); g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(330, 635); g.lineTo(270, 715); g.lineTo(312, 715); g.lineTo(296, 775); g.lineTo(360, 692); g.lineTo(318, 692); g.closePath(); g.fill();
    })} receiveShadow><planeGeometry args={[11.1, 31.3]} /></mesh>
    <Ball at={[4.5, 0.05, -9.2]} r={0.001 + 0 * t} mat={clay("#000000")} shadow={false} />
  </group>
);
const Parking: Shot = ({ t, T }) => {
  const k = clamp01((t - T.lot + 0.55) / 1.1), in0 = T.drive - 0.2, plug = 6 * (1 - smooth((t - T.par.start - 0.1) / 0.8)), g = [in0, in0 + 1.1, in0 + 2.0, in0 + 2.7], near = smooth((t - T.free + 0.9) / 1.2);
  const V = shotAt(t, [{ at: 0, c: [0, 0, 8.4], h: 24, ...WIDE }, { at: T.par.start, dur: T.cab - T.par.start - 0.2, c: [0, 0, 8.0], h: 22.5, ...WIDE, yaw: -0.06 }, { at: T.cab - 0.2, dur: 1.3, c: [0.3, 0, 22.0], h: 11.5, yaw: 0.12, pitch: 0.72, fov: 24 }, { at: T.drive - 0.5, dur: 1.3, c: [0, 0, 12.4], h: 14.5, yaw: 0.1, pitch: 0.78, fov: 24 }, { at: T.free - 0.9, dur: 1.7, c: [-1.2, 0.2, 7.5], h: 4.4, yaw: 0.36, pitch: 0.68, fov: 24 }]);
  return (
    <>
      <Table view={V}><Lot t={t} live={smooth((t - T.par.start - 0.9) / 0.3)} cars={traffic(t, 0, g, 6, 5.5)} free={(i) => blink(t) * (i < 4 && t > g[i] + 2.2 ? 0 : 1)} up={openOf(t, g, 0.9)} off={plug} rise={smooth((k - 0.1) / 0.45)} /><Lid k={k} t={t} /></Table>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.lot)) * (1 - ramp(t, T.cars - 0.3, 0.2))} bg="#CDEDE6" size={56}>մարտկոց = կայանատեղի</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.cars)) * (1 - ramp(t, T.cab - 0.3, 0.2))} bg="#FFD9B0" size={56}>մեքենա = լիթիումի իոն</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.cab)) * (1 - ramp(t, T.drive - 0.3, 0.2))} bg="#FFF0B8" size={56}>մալուխով՝ միայն էներգիա</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.over - 0.6)) * (1 - ramp(t, T.free - 0.35, 0.2))} bg="#CDD9F7" size={56}>մի կողմից՝ մյուսը</Tag>
      <Tag x={540} y={250} on={near > 0.3 ? Math.min(1.05, pop(t, T.free)) : 0} bg="#C9F5DB" size={56}>1 իոն՝ 6 ածխածին</Tag>
    </>
  );
};
const Empty: Shot = ({ t, T }) => {
  const g = spread(T.emp.start - 0.7, T.m19 - 1.3, 20, 0.95), n = Math.min(20, inNow(t, g, 0, 9)), done = t > T.m19 + 0.1, N = done ? 20 : Math.min(19, n), min = done ? 19 : Math.round((N / 20) * 18);
  const V = shotAt(t, [{ at: 0, c: [-0.9, 0, 6.6], h: 11.0, yaw: 0.2, pitch: 0.7, fov: 26 }, { at: T.emp.start, dur: 6.4, c: [-0.4, 0, 4.9], h: 12.2, yaw: 0.03, pitch: 0.8, fov: 26 }]);
  return <><Table view={V}><Lot t={t} cars={traffic(t, 0, g, 7, 9)} free={freeFrom(N)} board={[`${Math.round(N * 2.5)}%`, `${min} րոպե`]} up={1} /><Guard pose={{ arms: [{ swing: 0.05, out: 0.12 }, { to: [0.42, 0.75 + 0.08 * Math.sin(t * 9), 0.12], pole: [1, -0.5, 0] }], face: { smile: 0.9, brow: 0.3 } }} /></Table></>;
};
const shopGeo = () => build("pc-shop", (): Part[] => [
  { g: BX(13, 3.6, 2.4, 0.15), c: "#E9B8A6", at: [0, 1.8, 0] }, { g: BX(13.5, 0.4, 2.9, 0.12), c: "#FFFFFF", at: [0, 3.7, 0] }, { g: BX(10.4, 1.5, 0.3, 0.1), c: "#D7263D", at: [0, 4.5, 0.9] },
  ...[-4.6, -2.3, 2.3, 4.6].map((x): Part => ({ g: BX(1.9, 1.9, 0.1, 0.03), c: "#FFE9A8", at: [x, 1.6, 1.22] })), { g: BX(2.0, 2.6, 0.12, 0.03), c: "#BFE4F5", at: [0, 1.3, 1.22] }, { g: BX(0.06, 2.6, 0.16), c: "#FFFFFF", at: [0, 1.3, 1.22] },
]);
const GARL = Array.from({ length: 4 }, (_, r) => Array.from({ length: 23 }, (_, i): V3 => { const x = -5.7 + (11.4 * i) / 22; return [x, 3.0 - 0.75 * (1 - Math.pow(x / 5.7, 2)), 7.2 - r * 5.2]; })).flat();
const Crowd: Shot = ({ t, T }) => {
  const taken = BAYS.map((_, i) => i).filter((i) => i !== 38 && i !== 34), sk = lenOf(SEEK) + (60 - GATE), s = sk * clamp01((t - T.cro.start + 0.2) / (T.queue - 2.3 - T.cro.start)), found = s >= sk, me = found ? parked(38) : carOn(SEEK, s - (60 - GATE)), here = taken.map(parked), q = traffic(t, 0, [], 9);
  const V = shotAt(t, [{ at: 0, c: [-0.2, 0.6, 2.4], h: 12.6, yaw: 0.0, pitch: 0.52, fov: 30 }, { at: T.cro.start, dur: T.there - T.cro.start, c: [-0.4, 0.4, -0.2], h: 12.0, yaw: 0.06, pitch: 0.5, fov: 30 }, { at: T.there - 0.05, dur: 1.4, c: [-1.2, 0.6, -5.6], h: 8.6, yaw: 0.2, pitch: 0.6, fov: 30 }, { at: T.queue - 2.0, dur: 1.5, c: [-0.4, 0.4, 11.4], h: 9.6, yaw: 0.22, pitch: 0.62, fov: 30 }]);
  const all = [...here, me, ...q];
  return (
    <>
      <Table view={V} tint="#C9D6EE" bg="#5F74A8" fogColor="#5F74A8" fog={[10, 44]} light={1.9} keyColor="#DDE6FF" ambient={0.85}>
        <Lot t={t} cars={all} firs={all.filter((_, i) => i === 38 || rnd(`fir${i}`) < 0.36)} free={(i) => ((i === 38 && !found) || i === 34 ? blink(t * 1.4) : 0)} board={[found ? "98%" : "95%"]} up={0} />
        <Guard pose={HALT(1)} />
        <Built g={shopGeo()} mat={painted(0.7)} at={[0, 0, -13.2]} /><Words at={[0, 4.5, -12.13]} h={1.15} max={9.8} color="#FFFFFF">ՍՈՒՊԵՐՄԱՐԿԵՏ</Words>
        {[0, 1, 2, 3].flatMap((r) => [-5.7, 5.7].map((x) => <Seg key={`${r}${x}`} a={[x, 0.6, 7.2 - r * 5.2]} b={[x, 3.05, 7.2 - r * 5.2]} r={0.06} mat={clay("#3B4452")} />))}
        <Copies geo={keep("pc-bulb", () => new THREE.SphereGeometry(0.12, 12, 8))} mat={keep("pc-bulbm", () => new THREE.MeshBasicMaterial({ toneMapped: false }))} shadow={false} items={GARL.map((p, i) => ({ p, s: 0.8 + 0.35 * Math.sin(t * 4 + i), c: ["#FFD76A", "#FF7A6A", "#7FE0A8", "#8EC5FF"][i % 4] }))} />
        <Flakes t={t} box={[[-9, 0, -12], [9, 11, 15]]} n={260} r={0.06} v={1.6} wind={0.15} />
      </Table>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.there)) * (1 - ramp(t, T.queue - 0.9, 0.2))} bg="#C9F5DB" size={56}>ազատ տեղ դեռ կա</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.queue))} bg="#FFD9B0" size={56}>մուտքի մոտ՝ հերթ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the ions as they are: graphite sheets seen from the side, strongly enlarged. The edge is on the left
const A0 = 0.42, NX = 9, NZ = 3, LAYERS = 5, LY = 0.72, GX = A0 * Math.sqrt(3);
const sheetGeo = () => build("pc-sheet", () => {
  const P: Part[] = [], seen = new Set<string>(), node = new Set<string>();
  for (let i = 0; i < NX; i++) for (let j = -1; j < NZ; j++) {
    const cx = i * GX + (j % 2 ? GX / 2 : 0), cz = -j * 1.5 * A0, pt = (k: number): V3 => [cx + A0 * Math.sin((k * Math.PI) / 3), 0, cz + A0 * Math.cos((k * Math.PI) / 3)];
    for (let k = 0; k < 6; k++) { const a = pt(k), b = pt(k + 1), id = `${((a[0] + b[0]) / 2).toFixed(2)}|${((a[2] + b[2]) / 2).toFixed(2)}`, na = `${a[0].toFixed(2)}|${a[2].toFixed(2)}`; if (!seen.has(id)) { seen.add(id); P.push(stick(a, b, 0.032, 0.032, "#6E6B80")); } if (!node.has(na)) { node.add(na); P.push({ g: SP(1), c: "#35323F", at: a, s: [0.082, 0.082, 0.082] }); } }
  }
  return P;
});
const Ions: Shot = ({ t, T }) => {
  if (t < T.volt - 0.12) {
    const V = shotAt(t, [{ at: 0, c: [0, 1.6, 0], h: 5.4, yaw: 0.65, pitch: 0.42, fov: 26 }, { at: T.ion.start, dur: 3.4, c: [0, 1.75, 0], h: 5.0, yaw: 0.45, pitch: 0.42, fov: 26 }]), k = smooth((t - T.wheel + 0.25) / 0.5), up = smooth((t - T.ion.start - 0.2) / 0.7);
    return (
      <Table view={V} at={[0, 0.5, 0]} area={5} fog={[8, 40]}>
        <group position={[0.2, 0, 0]} scale={1.15}><Built g={lada(ORANGE)} mat={CARMAT()} /></group>
        <group position={[0, 2.0 + 1.25 * up + 1.2 * k * (1 - k), 0.2]} rotation={[0.1, 0.45, 0.4 * Math.sin(t * 3) * (1 - k)]} scale={0.55 + 0.45 * up}><mesh material={gloss("#2F2C36")} castShadow><torusGeometry args={[0.72, 0.085, 16, 48]} /></mesh><Seg a={[-0.7, 0.08, 0]} b={[0.7, 0.08, 0]} r={0.06} mat={gloss("#2F2C36")} /><Seg a={[0, 0, 0]} b={[0, -0.68, 0]} r={0.06} mat={gloss("#2F2C36")} /><Ball at={[0, 0.03, 0.02]} r={[0.2, 0.2, 0.09]} mat={gloss("#DDE2E8")} />
          {k > 0.02 ? <group scale={k}><Seg a={[-0.95, -0.95, 0.2]} b={[0.95, 0.95, 0.2]} r={0.085} mat={gloss("#D7263D")} /><Seg a={[-0.95, 0.95, 0.2]} b={[0.95, -0.95, 0.2]} r={0.085} mat={gloss("#D7263D")} /></group> : null}</group>
      </Table>
    );
  }
  const V = shotAt(t, [{ at: 0, c: [1.7, 1.35, 0], h: 6.8, yaw: 0.3, pitch: 0.3, fov: 26 }, { at: T.volt - 0.1, dur: T.edge - T.volt, c: [1.8, 1.4, 0], h: 6.4, yaw: 0.05, pitch: 0.24, fov: 26 }, { at: T.edge - 0.1, dur: 2.2, c: [0.9, 1.4, 0], h: 4.3, yaw: 0.0, pitch: 0.2, fov: 26 }]);
  // place c in a gap fills when the front has come that far; the front runs as the root of time (it spreads, nobody drives)
  const u = Math.max(0, t - T.volt), front = 2.05 * Math.sqrt(u), pts: { p: V3; r: number }[] = [];
  for (let g = 0; g < LAYERS - 1; g++) for (let j = 0; j < 2; j++) for (let i = 0; i < NX; i++) {
    const x = i * GX + (j % 2 ? GX / 2 : 0), need = x * 1.0 + 0.55 * rnd(`nd${g}${j}${i}`) + (x > 3.6 ? 1.2 : 0), q = clamp01((front - need) / 0.7); if (q <= 0) continue;
    const y = (g + 0.5) * LY; pts.push({ p: [lerp(x - 1.0, x, smooth(q)) + 0.03 * Math.sin(t * 7 + i * 3 + g), y + 0.03 * Math.sin(t * 9 + i + j), -j * 1.5 * A0 + A0 * 0.2], r: 0.15 });
  }
  for (let i = 0; i < 26; i++) pts.push({ p: [-0.75 - 1.5 * rnd(`wx${i}`) + 0.16 * Math.sin(t * 5 + i * 2), -0.1 + (LAYERS - 1) * LY * rnd(`wy${i}`) + 0.08 * Math.cos(t * 6 + i), rnd(`wz${i}`, -0.9, 0.3)], r: 0.15 });
  return (
    <>
      <Studio view={V} at={[2, 1.4, 0]} area={5} floor={false} bg="#EFE6F7" keyDir={[-4, 8, 7]} light={2.4}>
        <RBox at={[2.5, 1.4, -4.2]} size={[40, 40, 0.1]} r={0.01} mat={clay("#E5DAF2", { rough: 1 })} />
        {Array.from({ length: LAYERS }, (_, i) => <Built key={i} g={sheetGeo()} mat={painted(0.4, { env: 0.8 })} at={[0, i * LY, 0]} />)}
        <Copies key={60} geo={keep("pc-ion", () => new THREE.SphereGeometry(1, 20, 14))} mat={clay("#FFFFFF", { rough: 0.3, coat: 0.6, emissive: "#FF6A00", glow: 0.3 })} items={Array.from({ length: 110 }, (_, i) => ({ p: pts[i]?.p ?? [0, -50, 0], s: pts[i]?.r ?? 0.001, c: ORANGE }))} />
        {[0, 1, 2, 3].map((g) => <Arrow3 key={g} a={[-1.5 + 0.12 * Math.sin(t * 5), (g + 0.5) * LY, 0.75]} d={[1.0, 0, 0]} color="#2E6FD0" k={smooth((t - T.volt - 0.1 * g) / 0.4)} r={0.06} />)}
      </Studio>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.volt + 0.2)) * (1 - ramp(t, T.edge - 0.25, 0.2))} bg="#FFFFFF" size={46}>գրաֆիտի շերտեր · շատ մեծացված</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.edge))} bg="#FFD9B0" size={56}>մուտքը լցվում է առաջինը</Tag>
    </>
  );
};

// ChargerLAB's own numbers for the 40 W charger: 28 W up to minute 11, 27 W up to minute 23, then down in steps (their watts are not given) to 8 W at minute 57
const WATT: [string, string][] = [["28 Վտ", "11 րոպե"], ["27 Վտ", "23 րոպե"], ["8 Վտ", "57 րոպե"]], WN = [20, 23, 34];
const GuardS: Shot = ({ t, T }) => {
  const g = [0.1, 0.8, 1.6, 2.7, 4.3, 6.2, 8.6].map((x) => T.gua.start + x), i = t < T.fuller + 0.2 ? 0 : t < T.fewer - 0.2 ? 1 : 2, op = openOf(t, g, 0.5), n = Math.max(WN[i], 20 + inNow(t, g, WN[i]));
  const V = shotAt(t, [{ at: 0, c: [-1.2, 1.0, 12.4], h: 9.2, yaw: 0.14, pitch: 0.4, fov: 28 }, { at: T.gua.start, dur: 5.5, c: [-1.1, 1.1, 12.2], h: 8.3, yaw: 0.05, pitch: 0.36, fov: 28 }, { at: T.from - 0.1, dur: 4, c: [-1.1, 1.3, 11.8], h: 8.4, yaw: -0.05, pitch: 0.44, fov: 28 }]), nod = Math.sin(t * 2.2);
  return (
    <>
      <Table view={V} at={[0, 0, 10]} area={11}><Lot t={t} cars={[...first(WN[i]), ...traffic(t, WN[i], g, 8, 6)]} free={freeFrom(n)} board={WATT[t < T.from - 0.1 ? i : 1]} up={op} /><Guard pose={{ ...HALT(1 - op), head: { yaw: -0.35 + 0.1 * nod, pitch: 0.06 }, twist: 0.05 * nod }} s={1.45} at={[2.7, 0, 13.9]} /></Table>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.fuller)) * (1 - ramp(t, T.from - 0.3, 0.2))} bg="#FFD9B0" size={52}>ավելի լիքը՝ ավելի դանդաղ</Tag>
      <TimeLine on={ramp(t, T.from - 0.1, 0.35)} a={pop(t, T.not80)} b={pop(t, T.m23)} k={smooth((t - T.from) / 1.2)} />
    </>
  );
};
// the first 80 percent on a line: where the power really starts to fall
const TimeLine: React.FC<{ on: number; a: number; b: number; k: number }> = ({ on, a, b, k }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 100, top: 170, width: 880, height: 190, opacity: clamp01(on * 1.5), fontFamily: FONT, fontWeight: 900, color: INKY.ink, background: "#FFFDF8", border: `5px solid ${INKY.ink}`, borderRadius: 28, boxSizing: "border-box" }}>
    <div style={{ position: "absolute", left: 50, top: 98, height: 26, width: 770 * k, borderRadius: 13, background: `linear-gradient(90deg, ${ORANGE} 0px, ${ORANGE} 400px, #FFC27A 406px, #FFE6C9 770px)` }} />
    {([[23 / 44, "23 րոպե", b, "#D7263D"], [1, "80%", a, INKY.ink]] as [number, string, number, string][]).map(([x, s, o, c]) => o <= 0.01 ? null : (
      <React.Fragment key={s}><div style={{ position: "absolute", left: 50 + 770 * x - 5, top: 78, width: 10, height: 66, borderRadius: 5, background: c }} /><div style={{ position: "absolute", left: 50 + 770 * x, top: 14, transform: `translateX(${x === 1 ? "-78%" : "-50%"}) scale(${Math.min(1.05, o)})`, fontSize: 44, whiteSpace: "nowrap", color: c }}>{s}</div></React.Fragment>
    ))}
    <div style={{ position: "absolute", left: 50, top: 134, fontSize: 32, color: "#6E6676" }}>0</div>
  </div>
);

// ---------------------------------------------------------------- the jam: cars pile up in the gate, turn to metal; some come loose, most stay
const PILE = Array.from({ length: 13 }, (_, i) => ({ p: [rnd(`px${i}`, -1.25, 1.25), 0.32 + 0.62 * Math.floor(i / 4) + 0.12 * rnd(`py${i}`), 11.2 + rnd(`pz${i}`, -1.6, 1.5) * (1 - 0.12 * Math.floor(i / 4))] as V3, r: [rnd(`ra${i}`, -0.5, 0.5) + (i % 5 === 3 ? Math.PI : 0), rnd(`rb${i}`, 0, 6.28), rnd(`rc${i}`, -0.45, 0.45)] as V3, loose: i > 8 }));
const Plating: Shot = ({ t, T }) => {
  const t0 = T.pla.start, br = clamp01((t - t0 - 0.25) / 0.9), inside = BAYS.map((_, i) => i).filter((i) => i < 26), kx = ramp(t, T.less - 0.6, 0.4);
  const V = shotAt(t, [{ at: 0, c: [0.4, 0.9, 12.2], h: 7.2, yaw: -0.3, pitch: 0.42, fov: 28 }, { at: t0, dur: 5.6, c: [0, 1.0, 11.6], h: 5.4, yaw: 0.1, pitch: 0.46, fov: 28 }, { at: T.part - 0.1, dur: 2.2, c: [0, 0.6, 7.6], h: 10.4, yaw: 0.05, pitch: 0.7, fov: 28 }, { at: T.less - 0.4, dur: 2.4, c: [0, 0.4, 3.6], h: 13.2, yaw: 0, pitch: 0.8, fov: 28 }]);
  return (
    <>
      <Table view={V} at={[0, 0, 8]} area={12}>
        <Lot t={t} cars={[...inside.map(parked), ...traffic(t, 0, [], 9)].map((a) => (a.p[2] > 13 && a.p[1] < 1 ? { ...a, p: [a.p[0], a.p[1], a.p[2] + 1.2] as V3 } : a))} free={(i) => (i >= 26 ? 0.8 + 0.2 * kx * Math.sin(t * 6) : 0)} gone={br} />
        {PILE.map((c, i) => {
          const a = t0 + 0.5 + i * 0.17, q = smooth((t - a) / 0.4), m = T.met - 0.5 + 0.09 * i, grey = t > m, go = c.loose ? Math.max(0, t - T.part - 0.25 - 0.32 * (i - 9)) : 0;
          if (q <= 0) return null;
          if (go > 0) { const w = carOn(wayOf(28 + (i - 9)), Math.min(5.5 * go - 0.6, lenOf(wayOf(28 + (i - 9))))); const e = smooth(go / 0.5); return <group key={i} position={[lerp(c.p[0], w.p[0], e), lerp(c.p[1], w.p[1], e), lerp(c.p[2], w.p[2], e)]} rotation={[c.r[0] * (1 - e), lerp(c.r[1] % 6.28, w.yaw, e), c.r[2] * (1 - e)]} scale={CS}><Built g={lada(ORANGE)} mat={CARMAT()} /></group>; }
          return <group key={i} position={[c.p[0], c.p[1] + 1.4 * (1 - q) * (i > 3 ? 1 : 0), c.p[2] + 5 * (1 - q)]} rotation={[c.r[0] * q, lerp(Math.PI / 2, c.r[1], q), c.r[2] * q]} scale={CS * (1 + 0.12 * Math.max(0, 1 - Math.abs(t - m) / 0.15))}><Built g={lada(grey ? GREY : ORANGE)} mat={grey ? keep("pc-dead", () => new THREE.MeshPhysicalMaterial({ color: "#B9C2CE", metalness: 0.85, roughness: 0.3, envMapIntensity: 1.3 })) : CARMAT()} /></group>;
        })}
        <Guard pose={{ arms: [{ to: [-0.24, 0.98, 0.1], pole: [-1, 0, 0] }, { to: [0.24, 0.98, 0.1], pole: [1, 0, 0] }], face: { worry: 0.9, open: 0.6, brow: 0.6 } }} at={[4.1, 0, 14.4]} yaw={-0.7} />
      </Table>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.met)) * (1 - ramp(t, T.less - 0.5, 0.2))} bg="#DDE3EB" size={54}>մետաղական լիթիում</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.less))} bg="#F9C9CE" size={54}>տեղ կա, մեքենա չկա</Tag>
    </>
  );
};

// ---------------------------------------------------------------- three phones: full, empty, half
const weedGeo = () => build("pc-weed", () => Array.from({ length: 9 }, (_, i): Part => { const a = i * 2.4, r = 0.25 + 0.2 * rnd(`we${i}`); return stick([0, 0, 0], [r * Math.cos(a), 0.6 + 0.5 * rnd(`wh${i}`), r * Math.sin(a)], 0.07, 0.015, i % 2 ? "#6FA24B" : "#8CBB58"); }));
const Three: Shot = ({ t, T }) => {
  const st = T.store - 0.15, k = smooth((t - st) / 0.9), dr = smooth((t - st - 0.7) / 1.1), away = 12 * k, S3 = 0.36;
  const V = shotAt(t, [{ at: 0, c: [0, 0, 1.0], h: 13.4, yaw: 0.1, pitch: 0.86, fov: 24 }, { at: T.per.start, dur: 1.6, c: [0, 0, 0.9], h: 12.2, yaw: 0, pitch: 0.82, fov: 24 }, { at: T.full - 0.5, dur: 1.0, c: [-3.4, 0, 0.5], h: 9.2, yaw: 0.06, pitch: 0.8, fov: 24 }, { at: T.none - 0.5, dur: 1.0, c: [3.4, 0, 0.5], h: 9.2, yaw: -0.06, pitch: 0.8, fov: 24 }, { at: st, dur: 1.8, c: [0, 0, 1.2], h: 11.2, yaw: 0.04, pitch: 0.8, fov: 24 }]);
  const bump = (a: number, b: number) => ramp(t, a, 0.3) * (1 - ramp(t, b, 0.3)), f = bump(T.full, T.none), e = bump(T.none, T.store - 0.2);
  return (
    <>
      <Table view={V} area={11} keyDir={[-7, 18, 7]}>
        <group position={[-4.75 - away, 0.25 * f, 0]} scale={S3 * (1 + 0.06 * f)} rotation={[0, 0.02 * Math.sin(t * 40) * f, 0]}><Lot cars={first(40)} whole={false} booth={false} hot={0.55 * f} rim="#E4586A" /></group>
        <group position={[4.75 + away, 0.25 * e, 0]} scale={S3 * (1 + 0.06 * e)}><Lot cars={[]} whole={false} booth={false} rim="#8C93A6" />{[3, 9, 14, 21, 26, 34, 37].map((b, i) => <Built key={b} g={weedGeo()} mat={painted(0.9)} at={[BAYS[b].x, 0.05, BAYS[b].z]} scale={2.6 * smooth((t - T.none - 0.12 * i) / 0.6)} />)}</group>
        <group position={[0, 0.35 + 1.6 * k * (1 - dr) , 0.0 + 0.5 * k]} scale={S3 * (1 + 0.3 * k)}><Lot cars={first(20)} whole={false} booth={false} free={freeFrom(20)} /></group>
        {k > 0.01 ? <group position={[0, 0, 0.5 + 9 * (1 - k)]}><Built g={build("pc-drawer", (): Part[] => [{ g: BX(8.4, 0.3, 11.6), c: "#C79A6B", at: [0, 0.1, 0] }, ...[-1, 1].map((s): Part => ({ g: BX(0.35, 1.5, 11.6, 0.05), c: "#B78656", at: [s * 4.2, 0.75, 0] })), { g: BX(8.7, 1.5, 0.35, 0.05), c: "#B78656", at: [0, 0.75, -5.8] }, { g: BX(9.6, 2.1, 0.45, 0.12), c: "#A87544", at: [0, 0.95, 5.95] }, { g: SP(1), c: "#F2C230", at: [0, 1.0, 6.45], s: [0.4, 0.4, 0.35] }])} mat={painted(0.7)} /></group> : null}
      </Table>
      {[[-1, "100%", "#F9C9CE", f], [0, "50%", "#C9F5DB", 0], [1, "0%", "#DDE3EB", e]].map(([s, x, c, o]) => { const on = (1 - k) * Math.min(1, pop(t, T.per.start + 0.5 + 0.25 * ((s as number) + 1))); return <Tag key={x as string} p={[(s as number) * 4.75, 0.3, 5.15]} view={V} on={on * (1 + 0.12 * (o as number))} bg={c as string} size={54}>{x as string}</Tag>; })}
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.no1)) * (1 - ramp(t, T.full - 0.2, 0.2))} bg="#FFF0B8" size={62}>մեկ թիվ չկա</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.full + 0.3)) * (1 - ramp(t, T.none - 0.3, 0.2))} bg="#F9C9CE" size={54}>ավելի արագ է մաշվում</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.none + 0.3)) * (1 - ramp(t, T.store - 0.3, 0.2))} bg="#DDE3EB" size={54}>կարող է լիցք չպահել</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.half))} bg="#C9F5DB" size={58}>պահելու համար՝ մոտ 50%</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the bloggers' test: two phones of 100 places; the level goes up and down between two marks
const prism = () => keep("pc-prism", () => new THREE.CylinderGeometry(0.16, 0.16, 0.12, 6).rotateX(Math.PI / 2));
const LOST = keep("pc-lost", () => { const f = (seed: string, n: number) => Array.from({ length: 100 }, (_, i) => i).sort((a, b) => rnd(`${seed}${a}`) - rnd(`${seed}${b}`)).slice(0, n); return [f("la", 12), f("lb", 8)]; });
const TestS: Shot = ({ t, T }) => {
  const UP = 1.15, L8 = T.lost8 - 1, A30 = Math.min(T.a30, T.a5 + 0.9); // the result shows a second before it is said, or the cut comes before it can be read
  const V = shotAt(t, [{ at: 0, c: [0, 2.6, 0], h: 7.6, yaw: 0.2, pitch: 0.12, fov: 26 }, { at: T.tes.start, dur: 10.4, c: [0, 2.75, 0], h: 7.0, yaw: -0.16, pitch: 0.1, fov: 26 }]), run = clamp01((t - T.tes.start - 0.2) / (T.lost12 - T.tes.start - 1.2)), cyc = run * 6, rate = [1, 1.9];
  const tri = (x: number) => { const f = x % 1; return f < 0.6 ? f / 0.6 : 1 - (f - 0.6) / 0.4; }, n500 = Math.round(500 * run), lv = [lerp(5, 100, run >= 1 ? 1 : tri(cyc)), lerp(30, 80, run >= 1 ? 1 : tri(cyc * 1.9))];
  const inn = (p: number) => { const f = (cyc * rate[p]) % 1; return run >= 1 || run <= 0 ? 1 : f < 0.6 ? smooth(f / 0.09) : 1 - smooth((f - 0.6) / 0.09); }; // the plug: in while the level climbs, out while it falls
  return (
    <>
      <Table view={V} at={[0, 2, 0]} area={5} keyDir={[-4, 9, 8]} fog={[8, 40]}>
        {[0, 1].map((p) => { const x = p ? 1.55 : -1.55, dead = LOST[p], t1 = p ? L8 : T.lost12, on = ramp(t, (p ? A30 : T.a5) - 0.1, 0.3);
          return (
            <React.Fragment key={p}>
            <group position={[x, UP - 0.62 + 0.52 * inn(p), 0]}>
              <RBox at={[0, 0.02, -0.02]} size={[0.62, 0.3, 0.16]} r={0.04} mat={clay("#C9CFD8")} /><RBox at={[0, -0.32, -0.02]} size={[0.86, 0.56, 0.34]} r={0.12} mat={gloss("#FFFFFF")} />
              {(() => { const lo = 0.1 - (UP - 0.62 + 0.52 * inn(p)), q = Array.from({ length: 9 }, (_, i): V3 => { const u = i / 8, v = 1 - u, sx = p ? 1 : -1; return [3 * v * u * u * 0.1 * sx + u * u * u * 0.9 * sx, v * v * v * -0.5 + 3 * v * v * u * lo + (3 * v * u * u + u * u * u) * lo, 3 * v * v * u * 0.1 + 3 * v * u * u * 1.2 + u * u * u * 5]; }); return q.slice(1).map((b, i) => <Seg key={i} a={q[i]} b={b} r={0.1} mat={gloss("#FFFFFF")} shadow={false} />); })()}
            </group>
            <group position={[x, UP + 0.07 * inn(p), 0]} rotation={[0, 0, (p ? -1 : 1) * 0.022 * inn(p)]}>
              <RBox at={[0, 2.35, -0.12]} size={[2.75, 4.7, 0.3]} r={0.14} mat={gloss(p ? RIM : "#E4586A")} /><RBox at={[0, 2.35, 0.02]} size={[2.5, 4.4, 0.08]} r={0.03} mat={clay(ASPH, { rough: 0.9 })} />
              <Copies geo={prism()} mat={clay("#FFFFFF", { rough: 0.4, coat: 0.3 })} shadow={false} items={Array.from({ length: 100 }, (_, i) => { const r = Math.floor(i / 7), c = i % 7, d = dead.indexOf(i), gone = d >= 0 ? smooth((t - t1 - 0.05 * d) / 0.25) : 0, full = i < lv[p]; return { p: [(c - 3 + (r % 2 ? 0.25 : -0.25)) * 0.335, 0.42 + r * 0.279, 0.1 + 0.05 * (1 - gone)] as V3, c: gone > 0.5 ? "#15131B" : full ? ORANGE : "#77758A" }; })} />
              {on > 0.05 ? <group scale={[1, 1, 1]}>{(p ? [30, 80] : [5, 100]).map((q) => <Seg key={q} a={[-1.32, 0.3 + (q / 7) * 0.279, 0.2]} b={[-1.32 + 2.64 * on, 0.3 + (q / 7) * 0.279, 0.2]} r={0.022} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} />)}</group> : null}
            </group></React.Fragment>
          ); })}
      </Table>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.tes.start + 0.4))} bg="#FFF0B8" size={60}>{n500} լրիվ լիցքի չափ</Tag>
      <Tag x={312} y={400} on={Math.min(1.05, pop(t, T.a5)) * (1 - ramp(t, T.lost12 - 0.25, 0.2))} bg="#FFFFFF" size={54}>5-100%</Tag><Tag x={768} y={400} on={Math.min(1.05, pop(t, A30)) * (1 - ramp(t, L8 - 0.25, 0.2))} bg="#FFFFFF" size={54}>30-80%</Tag>
      <Tag x={312} y={400} on={Math.min(1.08, pop(t, T.lost12))} bg="#F9C9CE" size={62}>-12%</Tag><Tag x={768} y={400} on={Math.min(1.08, pop(t, L8))} bg="#C9F5DB" size={62}>-8%</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the price: a seesaw with 4 cars against 20, then the limit in the phone
const Saw: Shot = ({ t, T }) => {
  if (t >= T.near - 0.1) return <Limit t={t} T={T} />;
  const V = shotAt(t, [{ at: 0, c: [0, 1.9, 0], h: 8.6, yaw: 0.2, pitch: 0.2, fov: 26 }, { at: T.cat.start, dur: 6.5, c: [0, 2.0, 0], h: 7.9, yaw: -0.08, pitch: 0.17, fov: 26 }]);
  const load = (i: number) => smooth((t - T.but - 0.5 - 0.085 * i) / 0.35), w = Array.from({ length: 20 }, (_, i) => load(i)).reduce((a, b) => a + b, 0) / 20, a4 = smooth((t - T.cat.start - 0.1) / 0.5), tilt = 0.2 * a4 - 0.42 * smooth(w * 1.6);
  return (
    <>
      <Table view={V} at={[0, 1, 0]} area={6} keyDir={[-4, 10, 7]} fog={[8, 40]}>
        <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss(RIM)} castShadow><cylinderGeometry args={[0.72, 0.72, 1.7, 3]} /></mesh>
        <group position={[0, 1.36, 0]} rotation={[0, 0, tilt]}>
          <RBox at={[0, 0, 0]} size={[8.6, 0.2, 2.1]} r={0.08} mat={gloss("#F2C230")} />
          {[0, 1, 2, 3].map((i) => <group key={i} position={[-3.4 + (i % 2) * 1.5, 0.1 + 0.62 * Math.floor(i / 2) + 3 * (1 - smooth((t - T.cat.start - 0.12 * i) / 0.4)), 0]} rotation={[0, 0, 0]} scale={0.45}><Built g={lada(ORANGE)} mat={CARMAT()} /></group>)}
          {Array.from({ length: 20 }, (_, i) => { const q = load(i); return q <= 0 ? null : <group key={i} position={[1.2 + (i % 2) * 1.42, 0.1 + 0.62 * Math.floor(i / 4) + 3.2 * (1 - q), Math.floor(i / 2) % 2 ? 0.5 : -0.5]} scale={0.45}><Built g={lada(ORANGE)} mat={CARMAT()} /></group>; })}
        </group>
      </Table>
      <Tag x={300} y={1175} on={Math.min(1.05, pop(t, T.four))} bg="#C9F5DB" size={40}>+4 կետ՝ 1,5 տարի հետո</Tag>
      <Tag x={800} y={1175} on={Math.min(1.05, pop(t, T.twenty))} bg="#F9C9CE" size={40}>-20%՝ այսօրվանից</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.cond)) * (1 - ramp(t, T.but - 0.1, 0.2))} bg="#FFF0B8" size={54}>պայմանը՝ 30%-ից չիջնել</Tag>
    </>
  );
};
const Limit: Shot = ({ t, T }) => {
  const g = spread(T.else2 - 0.35, T.else2 + 0.3, 8), rope = 1 - smooth((t - T.else2 + 0.5) / 0.4), n = 32 + inNow(t, g, 32, 13);
  const V = shotAt(t, [{ at: 0, c: [0, 0, 3.6], h: 14.8, ...WIDE, yaw: 0.1 }, { at: T.near - 0.1, dur: 7, c: [0, 0, 4.0], h: 14.0, ...WIDE, yaw: -0.05 }]);
  return (
    <>
      <Table view={V}><Lot t={t} cars={[...first(32), ...traffic(t, 32, g, 8, 13)]} free={(i) => (i >= n ? 0.25 + 0.75 * (1 - rope) : 0)} board={[`${Math.min(100, Math.round(n * 2.5))}%`]} up={rope > 0.5 ? 0 : 1}>
        {rope > 0.02 ? <group position={[0, 0.75, -5.25]}>{[-5.3, -2, 2, 5.3].map((x) => <Seg key={x} a={[x, -0.7, 0]} b={[x, 0.25 * rope, 0]} r={0.1} mat={gloss("#F7F3EA")} />)}<group scale={[rope, 1, 1]} position={[-5.3 * (1 - rope), 0, 0]}><Built g={build("pc-tape", () => Array.from({ length: 16 }, (_, i): Part => ({ g: BX(0.67, 0.3, 0.05), c: i % 2 ? "#FFFFFF" : "#D7263D", at: [-5.0 + i * 0.667, 0, 0] })))} mat={painted(0.6)} /></group></group> : null}
      </Lot><Guard pose={rope > 0.5 ? HALT(1) : STAND} /></Table>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.near + 0.2)) * (1 - ramp(t, T.else2 - 0.25, 0.2))} bg="#FFF0B8" size={50}>լիցքավորիչը մոտ է՝ 80%</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.else2 + 0.1))} bg="#C9F5DB" size={50}>մոտ չէ՝ մինչև 100%</Tag>
    </>
  );
};

const Night: Shot = ({ t, T }) => {
  // two nights: the lot fills and the gate stays shut; then the clock runs back, and the second phone waits at 80 until the morning
  const S0 = T.nig.start, B = T.many - 0.3, two = t >= B, W = T.wake, back = clamp01((t - B) / 0.4), dawn = smooth((t - W + 0.75) / 1.1);
  const ga = spread(S0 - 1.6, S0 + 0.1, 8), gb = spread(W - 0.9, W + 0.1, 8, 0.9), g = two ? gb : ga, n = 32 + inNow(t, g, 32, 17);
  const late = !two ? 210 * clamp01((t - S0) / (B - S0)) : back < 1 ? 210 * (1 - back) : t < W - 0.7 ? 360 * clamp01((t - B - 0.4) / (W - 0.7 - B - 0.4)) : 360 + 90 * clamp01((t - W + 0.7) / 1.9);
  const min = Math.round((23.5 * 60 + late) / 5) * 5, h24 = Math.floor(min / 60) % 24, sleep = Math.min(smooth((t - S0 - 1.2) / 0.4), 1 - smooth((t - W + 0.75) / 0.4));
  const leave: Placed[] = two && back < 1 ? [32, 33, 34, 35, 36, 37, 38, 39].map((i) => { const a = parked(i); return { p: [a.p[0], a.p[1] + 5 * back, a.p[2] - 16 * back * back] as V3, yaw: a.yaw }; }) : [];
  const V = shotAt(t, [{ at: 0, c: [-0.4, 0.5, 7.6], h: 12.4, yaw: 0.22, pitch: 0.62, fov: 26 }, { at: T.nig.start, dur: W - S0 - 0.75, c: [-0.4, 0.8, 9.6], h: 10.8, yaw: 0.1, pitch: 0.52, fov: 26 }, { at: W - 0.75, dur: 1.8, c: [0, 0.2, 4.4], h: 12.8, yaw: 0, pitch: 0.74, fov: 26 }]), D = r10(dawn), mixc = (a: string, b: string) => `#${new THREE.Color(a).lerp(new THREE.Color(b), D).getHexString()}`;
  return (
    <>
      <Table view={V} tint={mixc("#6E7FB8", "#FFE9CF")} bg={mixc("#222C58", "#F9D9B5")} fogColor={mixc("#222C58", "#F9D9B5")} light={lerp(1.05, 2.4, D)} ambient={lerp(0.5, 0.95, D)} keyColor={mixc("#A9C0FF", "#FFE0B8")}>
        <Lot t={t} cars={[...first(32), ...leave, ...traffic(t, 32, g, 7, 17)]} free={(i) => (i >= n ? 1 : 0)} board={[`${Math.round(n * 2.5)}%`, `${h24}:${String(min % 60).padStart(2, "0")}`]} up={openOf(t, g, 1.2)} />
        <Guard pose={t < S0 + 1.4 ? HALT(1 - openOf(t, g, 1.2)) : sleep > 0.4 ? { hip: -0.02, lean: 0.1, head: { pitch: 0.42 + 0.05 * Math.sin(t * 1.6), roll: 0.16 }, arms: [{ to: [-0.08, 0.3, 0.2], pole: [-1, -0.4, 0] }, { to: [0.08, 0.28, 0.2], pole: [1, -0.4, 0] }], face: { eyes: 0, smile: 0.3 } } : { arms: [{ to: [-0.4, 0.85, 0.1], pole: [-1, 0, 0] }, { to: [0.4, 0.85, 0.1], pole: [1, 0, 0] }], face: { open: 0.4, smile: 0.7, brow: 0.6 } }} s={1.4} />
        <group rotation={[0, 0, (t > W - 0.75 && dawn < 0.8 ? 0.12 : 0) * Math.sin(t * 50)]} position={[4.7, 2.75, 13.0]}><Clock at={[0, 0, 0]} r={0.55} min={((min % 720) / 720) * 60 * 12} /></group>
        {sleep > 0.4 ? [0, 1, 2].map((i) => { const q = (t * 0.45 + i / 3) % 1; return <Words key={i} at={[2.4 - 0.7 * q, 2.6 + 1.5 * q, 13.9]} rot={[-0.5, 0.14, 0.2 * Math.sin(q * 6)]} h={0.5 + 0.7 * q} color="#FFFFFF">Խռ</Words>; }) : null}
      </Table>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.stops - 0.45)) * (1 - ramp(t, B - 0.1, 0.15))} bg="#C9F5DB" size={54}>100%՝ ինքն է կանգնում</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.many)) * (1 - ramp(t, T.wake - 0.25, 0.2))} bg="#FFF0B8" size={44}>սովորելուց հետո՝ 80%-ին սպասում է</Tag>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.wake + 0.2))} bg="#C9F5DB" size={54}>լցվում է առավոտյան</Tag>
    </>
  );
};

const pillowGeo = () => keep("pc-pillow", () => { // a cushion: a plate whose middle swells and whose corners stay thin and pointed
  const g = new THREE.BoxGeometry(2, 2, 2, 40, 2, 40), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), e = Math.pow(Math.max(0, 1 - x * x) * Math.max(0, 1 - z * z), 0.42), q = 1 - 0.09 * (Math.pow(1 - Math.abs(x), 1) * z * z + Math.pow(1 - Math.abs(z), 1) * x * x); P.setXYZ(i, x * q, P.getY(i) * (0.06 + 0.94 * e) + 0.03 * Math.sin(x * 9 + z * 4) * e, z * q); }
  g.computeVertexNormals(); return g;
});
const pillowMat = () => keep("pc-pillowm", () => { const s = canvasMat("pc-pillowc", 512, 512, (g) => { g.fillStyle = "#FBF7F0"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = "#8FB8DE"; g.fillRect(i * 64 + 14, 0, 16, 512); g.fillStyle = "#D7E6F4"; g.fillRect(i * 64 + 40, 0, 6, 512); } }); return new THREE.MeshStandardMaterial({ map: s.map, roughness: 0.95 }); });
const Heat: Shot = ({ t, T }) => {
  const t0 = T.hea.start, dgr = lerp(24, 41, smooth((t - t0 - 0.2) / (T.d35 + 1.3 - t0))), hot = clamp01((dgr - 28) / 12), fall = clamp01((t - T.pillow + 0.35) / 0.5), y = lerp(15, 2.2, fall * fall) + 0.35 * Math.sin(Math.min(1, Math.max(0, t - T.pillow - 0.15) / 0.35) * Math.PI);
  const V = shotAt(t, [{ at: 0, c: [-1.0, 0.4, 6.4], h: 11.4, yaw: 0.18, pitch: 0.58, fov: 28 }, { at: t0, dur: T.pillow - t0, c: [-0.8, 0.3, 6.6], h: 10.0, yaw: 0.06, pitch: 0.5, fov: 28 }, { at: T.pillow - 0.5, dur: 0.7, c: [0, 1.0, 3.2], h: 14.4, yaw: 0.2, pitch: 0.5, fov: 28 }, { at: T.pillow + 0.3, dur: 2.5, c: [0, 1.0, 3.0], h: 13.6, yaw: 0.05, pitch: 0.5, fov: 28 }]);
  return (
    <>
      <Table view={V} tint={`#${new THREE.Color("#FFFFFF").lerp(new THREE.Color("#FFC9A8"), r10(hot)).getHexString()}`}>
        <Lot t={t} cars={[...first(36), ...traffic(t, 36, [], 7)]} free={freeFrom(36)} hot={hot} />
        <Gauge at={[-3.6, 0.1, 13.0]} lo={15} hi={45} v={dgr} h={3.0} step={5} s={2.4} color={dgr > 35 ? "#D7263D" : HEAT} />
        <Words at={[-2.55, 0.1 + 0.13 * 2.4 + (20 / 30) * 3.0, 13.2]} h={0.8} color="#FFFFFF">35°</Words>
        <Guard pose={{ arms: [{ to: [-0.1, 0.72, 0.24], pole: [-1, -0.2, 0] }, { swing: 0.05, out: 0.12 }], face: { worry: 0.8, sweat: 1, open: 0.3 } }} />
        {fall > 0 ? <mesh geometry={pillowGeo()} material={pillowMat()} position={[0, y - 0.75, -3.6]} scale={[8.3, 1.55, 6.2]} rotation={[0.03, 0.08, 0]} castShadow receiveShadow /> : null}
      </Table>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.d35)) * (1 - ramp(t, T.pillow - 0.3, 0.2))} bg="#F9C9CE" size={58}>35°-ից տաք օդ՝ վնաս</Tag>
    </>
  );
};
const Unplug: Shot = ({ t, T }) => {
  const k = smooth((t - T.pull + 0.15) / 0.7), V = shotAt(t, [{ at: 0, c: [0, 0, 9.2], h: 11.4, ...WIDE, yaw: 0.14 }, { at: T.clo.start, dur: T.long - T.clo.start, c: [0, 0, 8.4], h: 11.0, ...WIDE, yaw: 0.06 }, { at: T.long, dur: T.end - T.long - 0.3, c: [0, 0, 4.5], h: 14.4, ...WIDE }]);
  return <Table view={V}><Lot t={t} cars={[...first(32), ...traffic(t, 32, [], 8)]} free={(i) => (i >= 32 ? blink(t) : 0)} board={["80%"]} up={0} live={1 - k} off={3.4 * k} led={k > 0.5 ? FREE : undefined} /><Guard pose={k > 0.4 ? { arms: [{ to: [-0.4, 0.85 + 0.07 * Math.sin(t * 9), 0.12], pole: [-1, -0.5, 0] }, { swing: 0.05, out: 0.12 }], face: { smile: 0.9, brow: 0.4 } } : HALT(1)} /></Table>;
};

const Scene = film(times, (T) => [[-1, Hook], [T.par.start - 0.05, Parking], [T.emp.start - 0.05, Empty], [T.cro.start - 0.05, Crowd], [T.ion.start - 0.05, Ions], [T.gua.start - 0.05, GuardS], [T.pla.start - 0.05, Plating], [T.per.start - 0.05, Three], [T.tes.start - 0.05, TestS], [T.cat.start - 0.05, Saw], [T.nig.start - 0.05, Night], [T.hea.start - 0.05, Heat], [T.clo.start - 0.05, Unplug]], "Վերջին 20 տոկոսը՝|մոտ մեկ ժամ", "Շտապո՞ւմ ես։|Անջատիր 80-ի վրա", { size: 84, dip: "#F6ECDA", band: "#F6ECDA" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.rest, name: "pop" }, { t: T.hour, name: "ding" }, { t: T.lot - 0.4, name: "swish" }, { t: T.cars, name: "pluck1" }, { t: T.free, name: "pluck2" }, { t: T.m19, name: "ding" }, { t: T.there, name: "pluck3" }, { t: T.queue, name: "pop" }, { t: T.wheel, name: "thud" }, { t: T.volt, name: "swish" }, { t: T.strict, name: "click" }, { t: T.m23, name: "pluck4" }, { t: T.pla.start + 0.4, name: "whoosh" }, { t: T.met, name: "thud" }, { t: T.no1, name: "pop" }, { t: T.half, name: "chime" }, { t: T.lost12, name: "thud" }, { t: T.lost8 - 1, name: "pluck2" }, { t: T.twenty, name: "thud" }, { t: T.set80, name: "click" }, { t: T.many - 0.3, name: "swish" }, { t: T.wake, name: "chime" }, { t: T.d35, name: "tick" }, { t: T.pillow, name: "whoosh" }, { t: T.pull, name: "click" }];
};
export const PHONE_CHARGING: StudioDef = { id: "PhoneCharging3D", short: "phone_charging", page: ["#F6ECDA", "#F1E2C8"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
