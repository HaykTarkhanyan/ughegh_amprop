// Selling things: a coffee cart with its seller (`Cart`), a shop front with a sign (`Shop`), a petrol station (`FuelStop`), a palm, and a pedestrian street as a model in a
// small town (`TownModel`, `Strip`: 1 unit = 100 m) whose ground and people take the colour of the nearer cart. First used in rival_shops.
import React from "react";
import { random } from "remotion";
import type { V3 } from "../kit3";
import { RBox, Toy, clay } from "../studio";
import type { ToyLook, ToyPose } from "../studio";
import { Folk } from "./folk";
import type { Body } from "./folk";
import { ARCH, BX, Built, CY, SP, build, stick } from "./merge";
import type { Part } from "./merge";
import { Words } from "./paint";

export type Side = "you" | "rival";
export const SIDE = {
  you: { main: "#2C62C8", light: "#DCE8FB", ground: "#8FB4F0", shirt: "#2C62C8" },
  rival: { main: "#D7323C", light: "#FBE0DC", ground: "#F19C96", shirt: "#D7323C" },
};
const LOOKS: Record<Side, ToyLook> = {
  you: { top: "#2C62C8", tee: true, legs: "#3F4C70", style: "curly" },
  rival: { top: "#D7323C", legs: "#4B3A44", hair: "#2A2230", style: "short", logo: false },
};
const cartGeo = (k: Side) => build(`cart-${k}`, () => {
  const c = SIDE[k].main, p: Part[] = [
    { g: BX(1.1, 0.6, 0.6, 0.05), c, at: [0, 0.69, 0] }, { g: BX(0.96, 0.4, 0.03, 0.01), c: SIDE[k].light, at: [0, 0.7, 0.3] }, { g: BX(1.2, 0.06, 0.72, 0.02), c: "#B97B48", at: [0, 1.01, 0] },
    { g: BX(0.34, 0.34, 0.32, 0.03), c: "#BFC6D0", at: [-0.34, 1.21, -0.04] }, { g: BX(0.24, 0.13, 0.03), c: "#3B3642", at: [-0.34, 1.2, 0.115] }, { g: BX(0.36, 0.05, 0.34, 0.01), c: "#6D7482", at: [-0.34, 1.4, -0.04] },
  ];
  for (const x of [-0.36, 0.36]) for (const z of [-0.32, 0.32]) p.push({ g: CY(0.27, 0.06, 28), c: "#3B3642", at: [x, 0.27, z], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.19, 0.075, 28), c: "#E8C27A", at: [x, 0.27, z], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.05, 0.09, 14), c: "#3B3642", at: [x, 0.27, z], rot: [Math.PI / 2, 0, 0] });
  for (const x of [-0.53, 0.53]) for (const z of [-0.28, 0.28]) p.push({ g: CY(0.018, 1.25, 10), c: "#8C5A34", at: [x, 1.64, z] });
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.2, q = i % 2 ? "#FFF3E2" : c; p.push({ g: BX(0.2, 0.04, 0.98), c: q, at: [x, 2.3, 0.05], rot: [0.24, 0, 0] }, { g: ARCH(0.1, 0.035), c: q, at: [x, 2.19, 0.525], rot: [0, 0, Math.PI] }); }
  for (let i = 0; i < 4; i++) p.push({ g: CY(0.036, 0.075, 14, 0.046), c: i % 2 ? c : "#F3E2CC", at: [0.42, 1.08 + 0.045 * i, 0.12] });
  return p;
});
// arms on the counter; `pose` changes what is needed
export const serve = (o: ToyPose = {}): ToyPose => ({ arms: [{ to: [-0.2, 1.1, 0.33], pole: [-1, -0.5, -0.2] }, { to: [0.2, 1.1, 0.33], pole: [1, -0.5, -0.2] }], face: { smile: 0.7, blush: 0.4 }, ...o });
export const Cart: React.FC<{ who: Side; at: V3; s?: number; yaw?: number; tilt?: number; pose?: ToyPose; price?: string; sign?: boolean; seller?: boolean }> = ({ who, at, s = 1, yaw = 0, tilt = 0, pose = serve(), price, sign = true, seller = true }) => s <= 0.01 ? null : (
  <group position={at} rotation={[0, yaw, tilt]} scale={s}>
    <Built g={cartGeo(who)} />
    {sign ? <Words at={[0, 0.7, 0.32]} h={0.3} max={0.86} color={SIDE[who].main}>ՍՈՒՐՃ</Words> : null}
    {price ? <group position={[0, 2.62, 0.05]}><RBox at={[0, 0, 0]} size={[0.92, 0.36, 0.06]} r={0.03} mat={clay("#FFF3E2", { rough: 0.7 })} /><RBox at={[0, 0, -0.01]} size={[0.99, 0.43, 0.05]} r={0.03} mat={clay(SIDE[who].main)} /><Words at={[0, 0, 0.034]} h={0.3} max={0.84}>{price}</Words></group> : null}
    {seller ? <Toy at={[0.12, 0, -0.52]} look={LOOKS[who]} pose={pose} /> : null}
  </group>
);

// ---------------------------------------------------------------- shop fronts, 2.1 m wide, the door and the window look at +z
const shopGeo = (c: string, wall: string, cross: boolean) => build(`shop${c}${wall}${cross}`, () => {
  const p: Part[] = [
    { g: BX(2.08, 2.9, 1.6, 0.03), c: wall, at: [0, 1.45, -0.8] }, { g: BX(2.2, 0.12, 1.74, 0.03), c: "#B9785F", at: [0, 2.94, -0.8] }, { g: BX(2.08, 0.18, 0.05), c: "#8F7B70", at: [0, 0.09, 0.01] },
    { g: BX(1.18, 1.2, 0.05, 0.02), c: "#FFFFFF", at: [-0.36, 1.08, 0.01] }, { g: BX(1.06, 1.08, 0.05), c: "#8EC3D8", at: [-0.36, 1.08, 0.02] }, { g: BX(0.62, 1.72, 0.05, 0.02), c: "#FFFFFF", at: [0.64, 0.86, 0.01] }, { g: BX(0.5, 1.6, 0.05), c, at: [0.64, 0.82, 0.02] },
    { g: BX(0.34, 0.8, 0.05), c: "#BFE0EC", at: [0.64, 1.08, 0.03] }, { g: SP(0.035), c: "#F2C230", at: [0.46, 0.8, 0.07] }, { g: BX(1.9, 0.44, 0.08, 0.03), c, at: [0, 2.46, 0.03] },
  ];
  for (let i = 0; i < 7; i++) p.push({ g: BX(0.28, 0.03, 0.55), c: i % 2 ? "#FFF3E2" : c, at: [(i - 3) * 0.28, 2.0, 0.26], rot: [0.42, 0, 0] });
  for (let i = 0; i < 3; i++) p.push({ g: BX(0.24, 0.2 + 0.09 * (i % 2), 0.05), c: ["#F2C230", "#E4738F", "#7FB069"][i], at: [-0.68 + 0.32 * i, 0.66, 0.045] });
  if (cross) p.push({ g: BX(0.15, 0.46, 0.08, 0.02), c: "#1F9D61", at: [0.82, 3.3, -0.1] }, { g: BX(0.46, 0.15, 0.08, 0.02), c: "#1F9D61", at: [0.82, 3.3, -0.1] });
  return p;
});
export const Shop: React.FC<{ at: V3; sign: string; color: string; wall?: string; cross?: boolean; s?: number }> = ({ at, sign, color, wall = "#F0CDB2", cross = false, s = 1 }) => s <= 0.01 ? null : (
  <group position={at} scale={s}><Built g={shopGeo(color, wall, cross)} /><Words at={[0, 2.46, 0.075]} h={0.34} max={1.76} color="#FFFFFF">{sign}</Words></group>
);

// ---------------------------------------------------------------- a petrol station and a palm
const fuelGeo = (c: string) => build(`fuel${c}`, () => [
  { g: BX(2.0, 0.24, 1.2, 0.05), c, at: [0, 1.75, 0] }, { g: BX(2.04, 0.08, 1.24, 0.02), c: "#FFF3E2", at: [0, 1.62, 0] }, ...[-0.7, 0.7].map((x): Part => ({ g: CY(0.055, 1.6, 16), c: "#C9CED6", at: [x, 0.8, 0] })),
  { g: BX(2.0, 0.06, 1.0, 0.02), c: "#B8B2B0", at: [0, 0.03, 0] }, ...[-0.32, 0.32].flatMap((x): Part[] => [{ g: BX(0.32, 0.8, 0.26, 0.05), c, at: [x, 0.46, 0] }, { g: BX(0.22, 0.2, 0.03, 0.01), c: "#2A3040", at: [x, 0.68, 0.13] }, { g: BX(0.22, 0.24, 0.03, 0.01), c: "#FFF3E2", at: [x, 0.38, 0.13] }]),
]);
export const FuelStop: React.FC<{ at: V3; color: string; s?: number }> = ({ at, color, s = 1 }) => <Built g={fuelGeo(color)} at={at} scale={s} />;
const palmGeo = () => build("palmtree", () => {
  const p: Part[] = [];
  for (let i = 0; i < 7; i++) p.push({ g: CY(0.075 - 0.004 * i, 0.4, 10), c: i % 2 ? "#A9774B" : "#B98656", at: [0.02 * i * i * 0.3, 0.2 + 0.38 * i, 0] });
  for (let i = 0; i < 9; i++) { const a = i * 0.7, o: V3 = [0.3, 2.75, 0]; p.push(stick(o, [0.3 + Math.cos(a) * 0.62, 2.92, Math.sin(a) * 0.62], 0.09, 0.07, "#5FA04A"), stick([0.3 + Math.cos(a) * 0.6, 2.92, Math.sin(a) * 0.6], [0.3 + Math.cos(a) * 1.0, 2.5, Math.sin(a) * 1.0], 0.07, 0.015, "#7DB862")); }
  return p;
});
export const Palm: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <Built g={palmGeo()} at={at} scale={s} />;

// ---------------------------------------------------------------- the street close up: stone houses along an empty promenade
const promGeo = () => build("promenade", () => {
  const p: Part[] = [], tone = ["#E9B596", "#DDA083", "#EFC6A6", "#D6937A"];
  for (let i = -6; i <= 6; i++) {
    const x = i * 2.7, c = tone[(i + 12) % 4];
    p.push({ g: BX(2.7, 4.7 + 0.5 * ((i + 12) % 3), 1), c, at: [x, 2.35 + 0.25 * ((i + 12) % 3), -6] }, { g: BX(2.74, 0.14, 1.2), c: "#B9785F", at: [x, 4.75 + 0.5 * ((i + 12) % 3), -6] }, { g: BX(2.7, 0.1, 1.1), c: "#C48A6E", at: [x, 2.02, -5.95] });
    for (const q of [-0.66, 0.66]) {
      p.push({ g: BX(0.86, 1.2, 0.1), c: "#7FA9BC", at: [x + q, 0.62, -5.49] }, { g: ARCH(0.43, 0.1), c: "#7FA9BC", at: [x + q, 1.22, -5.49] });
      for (const y of [2.75, 3.85]) p.push({ g: BX(0.62, 0.82, 0.08), c: "#FBE9D6", at: [x + q, y, -5.5] }, { g: BX(0.48, 0.68, 0.1), c: "#8FB3C4", at: [x + q, y, -5.49] });
    }
  }
  for (let i = -9; i <= 9; i++) p.push({ g: BX(0.03, 0.01, 12), c: "#DCC3A8", at: [i * 1.5, 0.006, -1] });
  for (let i = 0; i < 7; i++) p.push({ g: BX(30, 0.01, 0.03), c: "#DCC3A8", at: [0, 0.006, -5 + i * 1.5] });
  for (const x of [-6.2, -3.4, 3.4, 6.2]) p.push({ g: BX(0.8, 0.42, 0.8, 0.04), c: "#A8745A", at: [x, 0.21, -4.2] }, { g: CY(0.06, 1.1, 10), c: "#8C5A34", at: [x, 0.95, -4.2] }, { g: SP(0.62), c: "#6FAE57", at: [x, 1.85, -4.2] }, { g: SP(0.42), c: "#82BD68", at: [x + 0.35, 2.2, -4.05] }, { g: SP(0.4), c: "#5F9C4A", at: [x - 0.36, 2.1, -4.1] });
  return p;
});
export const Promenade: React.FC = () => (
  <group><mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={clay("#EFDCC4", { rough: 0.9 })}><planeGeometry args={[60, 40]} /></mesh><Built g={promGeo()} /></group>
);

// ---------------------------------------------------------------- the street as a model: x from -2.25 to 2.25 is 450 m
export const HALF = 2.25;
const townGeo = () => build("rivaltown", () => {
  const p: Part[] = [], tone = ["#E7B99C", "#DDA58A", "#EBC7AC", "#D89C86", "#E9D2BC", "#CFA58F"];
  const house = (x: number, z: number, w: number, h: number, d: number, i: number) => {
    p.push({ g: BX(w, h, d, 0.012), c: tone[i % 6], at: [x, h / 2, z] }, { g: BX(w + 0.03, 0.025, d + 0.03), c: "#B9785F", at: [x, h, z] });
    const fl = Math.floor((h - 0.03) / 0.11), n = Math.floor((w - 0.04) / 0.1);
    for (let f = 0; f < fl; f++) for (let j = 0; j < n; j++) p.push({ g: BX(0.045, 0.06, 0.01), c: "#6F8FA6", at: [x + (j - (n - 1) / 2) * 0.1, 0.07 + f * 0.11, z + d / 2 + 0.003] });
  };
  for (let i = 0; i < 9; i++) house(-2 + i * 0.5, -0.78, 0.46, 0.44 + 0.055 * ((i * 7) % 4), 0.46, i);
  const tree = (x: number, z: number, s: number, q: number) => p.push({ g: CY(0.012, 0.09), c: "#8C5A34", at: [x, 0.045, z] }, { g: SP(1), c: q % 2 ? "#7DB862" : "#68A652", at: [x, 0.13 * s + 0.02, z], s: [0.075 * s, 0.085 * s, 0.075 * s] });
  for (let r = 0; r < 7; r++) for (let i = -9; i <= 9; i++) { const k = `${r}${i}`; if (random(`tn${k}`) > 0.14) house(i * 0.62 + 0.1 * (r % 2), -1.6 - r * 0.78, 0.4 + 0.08 * random(`tw${k}`), 0.22 + 0.38 * random(`th${k}`), 0.36 + 0.1 * random(`td${k}`), i + r + 20); else for (let j = 0; j < 4; j++) tree(i * 0.62 + 0.24 * (j % 2) - 0.12, -1.7 - r * 0.78 + 0.2 * (j > 1 ? 1 : 0), 1, j); }
  for (let r = 0; r < 4; r++) for (let i = -6; i <= 6; i++) { const k = `f${r}${i}`; if (random(`tn${k}`) > 0.35) house(i * 0.62 + 0.12 * (r % 2), 1.35 + r * 0.72, 0.38 + 0.1 * random(`tw${k}`), 0.13 + 0.12 * random(`th${k}`), 0.36, i + r + 20); else for (let j = 0; j < 4; j++) tree(i * 0.62 + 0.22 * (j % 2) - 0.1, 1.25 + r * 0.72 + 0.2 * (j > 1 ? 1 : 0), 0.9, j); }
  // the round opera house at one end
  p.push({ g: CY(0.44, 0.34, 40), c: "#C9B8AC", at: [-3.0, 0.17, -0.2] }, { g: CY(0.36, 0.5, 40), c: "#B7A79C", at: [-3.0, 0.25, -0.2] }, { g: CY(0.4, 0.06, 40, 0.3), c: "#9C8C82", at: [-3.0, 0.53, -0.2] });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; p.push({ g: CY(0.022, 0.32, 10), c: "#EADFD3", at: [-3.0 + 0.46 * Math.cos(a), 0.16, -0.2 + 0.46 * Math.sin(a)] }); }
  return p;
});
export const TownModel: React.FC = () => (
  <group><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} receiveShadow material={clay("#D9DFC0", { rough: 0.95 })}><planeGeometry args={[60, 60]} /></mesh><Built g={townGeo()} /></group>
);
export type Market = { r: number; b: number; ry?: number; by?: number; on?: number; rs?: number; bs?: number };
// who gets the person who stands at x
export const nearer = (m: Market, x: number): Side => (Math.abs(x - m.r) <= Math.abs(x - m.b) ? "rival" : "you");
// the street with its two carts and 45 people, one for every 10 m. `on`: the colours have spread that far from the border of the two halves (0 = nobody has chosen yet)
export const Strip: React.FC<{ m: Market; t: number; z?: number; k?: number; people?: number; seed?: string }> = ({ m, t, z = 0, k = 0.28, people = 1, seed = "s" }) => {
  const { r, b, ry = 0, by = 0, on = 1, rs = 1, bs = 1 } = m, mid = (r + b) / 2, L: Side = r < b ? "rival" : "you", R: Side = r < b ? "you" : "rival", a = (mid + HALF) * on, c = (HALF - mid) * on;
  const reach = (x: number) => (x < mid ? mid - x < a : x - mid < c);
  const folk: Body[] = Array.from({ length: 45 }, (_, i) => { const x = -HALF + 0.1 * (i + 0.5), to = nearer(m, x) === "rival" ? r : b; return { x, z: z + [0.1, 0.34, 0.22][i % 3], s: 0.2 * people, id: i, yaw: on > 0 && reach(x) ? Math.sign(to - x) * 1.15 : 0.5 * Math.sin(i * 2.4) }; });
  return (
    <group>
      <RBox at={[0, -0.012, z]} size={[2 * HALF + 0.06, 0.03, 0.92]} r={0.01} mat={clay("#F6E7D2", { rough: 0.9 })} />
      {a > 0.01 ? <mesh position={[mid - a / 2, 0.006, z]} scale={[a, 1, 1]} geometry={BX(1, 0.012, 0.86)} material={clay(SIDE[L].ground, { rough: 0.85 })} receiveShadow /> : null}
      {c > 0.01 ? <mesh position={[mid + c / 2, 0.006, z]} scale={[c, 1, 1]} geometry={BX(1, 0.012, 0.86)} material={clay(SIDE[R].ground, { rough: 0.85 })} receiveShadow /> : null}
      {people > 0.02 ? <Folk people={folk} shirt={(i) => (on > 0 && reach(folk[i].x) ? SIDE[nearer(m, folk[i].x)].shirt : "#B9AFA6")} hop={(i) => 0.03 * Math.max(0, Math.sin(t * 5 + i * 1.7 + seed.length)) * (on > 0 && reach(folk[i].x) ? 1 : 0.3)} /> : null}
      <Cart who="rival" at={[r, 0.012 + ry, z - 0.17]} s={k * rs} sign={false} tilt={ry > 0.01 ? -0.08 : 0} />
      <Cart who="you" at={[b, 0.012 + by, z - 0.17]} s={k * bs} sign={false} tilt={by > 0.01 ? 0.08 : 0} />
    </group>
  );
};
