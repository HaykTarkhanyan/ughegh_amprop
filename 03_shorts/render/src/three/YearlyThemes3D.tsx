// "A promise you cannot break" (yearly_themes): CGP Grey's idea of a yearly theme instead of a goal. The goal is a raised bridge of 52 boards to one flag: one board gone, and you are down.
// The theme is the open field beside it with Ararat on the horizon: you can turn to it from anywhere. Colours: red = the goal (bridge, flag), yellow = steps that go the theme's way, grey = steps the other way.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/yearly_themes.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, Lathe, Puff, RBox, Seg, Studio, Tag, Toy, clay, gloss, shotAt, walk } from "./studio";
import type { StudioProps, ToyPose, View } from "./studio";
import { Inst, Soft, keep, rnd, vapour } from "./parts/air";
import { ss } from "./parts/bighand";
import { EndRoom } from "./parts/endroom";
import { BX, Built, CY, SP, build } from "./parts/merge";
import type { Part } from "./parts/merge";
import { withFont } from "./parts/paint";
import { Ararat, Flakes, Scarf, Sky } from "./parts/winter";
import type { SkyC } from "./parts/winter";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  hook: S.beat("hook"), but: S.at("hook", "Բա"),
  bri: S.beat("bridge"),
  hal: S.beat("half"), pct: S.at("half", "55"), fell: S.at("half", "Այսինքն"),
  gre: S.beat("grey"), dir: S.beat("direction"),
  frk: S.beat("fork"), home: S.at("fork", "Ուղիղ"), tea: S.at("fork", "մի", 0), ask: S.at("fork", "Հարցդ"),
  rid: S.beat("riddle"),
  clo: S.beat("closing"), breaks: S.at("closing", "Կամուրջը"),
  end: S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

const RED = "#D7263D", RED2 = "#B51D32", GOLD = "#EE9600", FIELD = "#DDE8F5";
const DAY: SkyC = ["#FBEBDC", "#CBE4F4", "#86BEE6"], DUSK: SkyC = ["#F3B79A", "#8C86BE", "#3C4A86"];
// a camera by where the horizon lies: `y` px from the top of the page, eye `h` metres up, turned by yaw (positive looks left)
const FOV = 40, PX = 960 / Math.tan((FOV * Math.PI) / 360);
const eye = (pos: V3, horizon: number, yaw = 0): View => { const p = Math.atan((740 - horizon) / PX), d = 10; return { pos, look: [pos[0] - d * Math.sin(yaw) * Math.cos(p), pos[1] - d * Math.sin(p), pos[2] - d * Math.cos(yaw) * Math.cos(p)], fov: FOV }; };
const mixView = (a: View, b: View, k: number): View => ({ pos: a.pos.map((x, i) => lerp(x, b.pos[i], k)) as V3, look: a.look.map((x, i) => lerp(x, b.look[i], k)) as V3, fov: lerp(a.fov, b.fov, k) });

// ---------------------------------------------------------------- the winter field
const Field: React.FC<Partial<StudioProps> & { view: View; t: number; sky?: SkyC; peak?: number; ground?: string; children?: React.ReactNode }> = ({ view, t, sky = DAY, peak = 0.62, ground = FIELD, children, ...p }) => (
  <Studio view={view} at={[0, 0.6, -2]} area={9} floor={false} bg={sky[0]} keyDir={[-4.5, 6.5, 4.5]} light={2.3} fog={[14, 75]} fogColor={sky[0]} {...p}>
    <Sky c={sky} />
    <Ararat at={[view.pos[0] - 1, -1.2, view.pos[2] - 88]} s={peak} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]} receiveShadow material={clay(ground, { rough: 0.95, env: 0.4 })}><planeGeometry args={[260, 160]} /></mesh>
    {Array.from({ length: 16 }, (_, i) => { const s = i % 2 ? 1 : -1; return <Ball key={i} at={[s * rnd(`mx${i}`, 7, 24), -0.25, -rnd(`mz${i}`, 8, 50)]} r={[rnd(`mr${i}`, 2.5, 5), rnd(`mh${i}`, 0.5, 1.1), 1.8]} mat={clay(ground, { rough: 0.95, env: 0.4 })} shadow={false} />; })}
    <Flakes t={t} box={[[view.pos[0] - 6, -0.1, view.pos[2] - 24], [view.pos[0] + 6, 8, view.pos[2] - 5]]} n={90} r={0.032} v={0.55} />
    {children}
  </Studio>
);

// ---------------------------------------------------------------- the bridge of 52 Sundays
const N = 52, STEP = 0.44, TOP = 1.1;
const boardM = (i: number, drop = 0) => new THREE.Matrix4().compose(new THREE.Vector3(0, TOP - 0.035 - drop, -i * STEP), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd(`by${i}`, -0.03, 0.03), 0)), new THREE.Vector3(1, 1, 1));
const legsGeo = () => build("ytlegs", () => {
  const p: Part[] = [];
  for (let i = 0; i <= N; i += 4) for (const s of [-1, 1]) p.push({ g: CY(0.045, TOP - 0.1, 10), c: RED2, at: [s * 0.27, (TOP - 0.1) / 2, -i * STEP + 0.02] });
  for (const s of [-1, 1]) p.push({ g: BX(0.07, 0.07, N * STEP), c: RED2, at: [s * 0.27, TOP - 0.12, (-(N - 1) * STEP) / 2] });
  p.push({ g: BX(0.95, 0.1, 0.9, 0.03), c: RED, at: [0, TOP - 0.05, 0.75] }, { g: BX(1.2, 0.1, 1.2, 0.03), c: RED, at: [0, TOP - 0.05, -N * STEP - 0.3] });
  for (const z of [0.4, 1.1, -N * STEP - 0.8]) for (const s of [-1, 1]) p.push({ g: CY(0.055, TOP - 0.1, 10), c: RED2, at: [s * 0.38, (TOP - 0.1) / 2, z] });
  return p;
});
const Flag: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => (
  <group position={at} scale={s}>
    <Seg a={[0, 0, 0]} b={[0, 2.5, 0]} r={0.05} mat={gloss("#F4EFE6")} />
    <Ball at={[0, 2.55, 0]} r={0.09} mat={gloss("#F4EFE6")} />
    <group position={[0.05, 2.0, 0]} rotation={[0, 0.16 * Math.sin(t * 2.2), 0]}><Puff name="ytflag" pts={[[0, 0.46], [1.25, 0.04], [0, -0.38]]} smooth={false} depth={0.05} bevel={0.03} mat={clay(RED, { rough: 0.7 })} /></group>
  </group>
);
// k: how far board 3 has broken (0 whole, 1 its halves lie in the snow)
const GAP = 2;
const Bridge: React.FC<{ at?: V3; t: number; k?: number }> = ({ at = [0, 0, 0], t, k = 0 }) => {
  const y = TOP - 0.035, fall = k * k, half = (s: number) => ({ p: [s * lerp(0.18, 0.62, k), lerp(y, 0.06, fall), -GAP * STEP + 0.25 * k] as V3, r: [0, s * 0.9 * k, -s * lerp(0, 0.35, k)] as V3 });
  return (
    <group position={at}>
      <Inst geo={BX(0.74, 0.07, 0.36, 0.02)} mat={clay(RED, { rough: 0.75 })} ms={Array.from({ length: N }, (_, i) => i).filter((i) => i !== GAP).map((i) => boardM(i))} shadow />
      {[-1, 1].map((s) => <RBox key={s} at={half(s).p} size={[0.36, 0.07, 0.36]} r={0.02} rot={half(s).r} mat={clay(RED, { rough: 0.75 })} />)}
      <Built g={legsGeo()} />
      <Flag at={[0, TOP, -N * STEP - 0.4]} t={t} s={1.25} />
    </group>
  );
};

// ---------------------------------------------------------------- prints in the snow
const printGeo = () => build("ytprint", () => [{ g: SP(1), c: "#FFFFFF", at: [0, 0, -0.07], s: [0.085, 0.02, 0.13] }, { g: SP(1), c: "#FFFFFF", at: [0, 0, 0.13], s: [0.065, 0.02, 0.075] }]);
const printM = (x: number, z: number, a: number, side: number, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x + side * 0.13 * Math.cos(a) * s, 0.012, z - side * 0.13 * Math.sin(a) * s), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), new THREE.Vector3(s, s, s));
// prints along a path, `every` metres; path(u) in metres of the ground, u 0..1
const along = (path: (u: number) => [number, number], len: number, k = 1, every = 0.52, s = 1.15) => {
  const n = Math.floor(len / every), out: THREE.Matrix4[] = [];
  for (let i = 0; i < n * k; i++) { const u = i / n, [x, z] = path(u), [x2, z2] = path(u + 0.01); out.push(printM(x, z, Math.atan2(-(x2 - x), -(z2 - z)), i % 2 ? 1 : -1, s)); }
  return out;
};
const Prints: React.FC<{ ms: THREE.Matrix4[]; c?: string }> = ({ ms, c = GOLD }) => <Inst geo={printGeo()} mat={clay(c, { rough: 0.7, emissive: c, glow: c === GOLD ? 0.12 : 0 })} ms={ms} />;
const PEAK: [number, number] = [2.6, -58];
const toPeak = (x0: number, z0: number, w: number, seed: string) => (u: number): [number, number] => [lerp(x0, PEAK[0], u) + w * Math.sin(u * 9 + rnd(seed, 0, 6)) * (1 - u), lerp(z0, PEAK[1], u)];

const hero = { hair: "#3A2A22", style: "short" as const, legs: "#4A5578" };
const Hero: React.FC<{ at: V3; yaw?: number; pose: ToyPose; scale?: number }> = (p) => <Toy {...p} look={hero} onTorso={<Scarf c="#3D6FD0" />} />;

// ---------------------------------------------------------------- hook: board 3 gives way
const HOOKV = eye([2.05, 3.0, 7.6], 575, 0.17), SNOWV = eye([3.0, 1.8, 8.5], 585, 0.17);
const Hook: React.FC<ShotP> = ({ t, T }) => {
  // the board cracks under him, he tips over the near edge and sits down in the snow
  const g = 0.55, k = Math.max(0.14, clamp01((t - g) / 0.5)), f = clamp01((t - g) / 0.62), x = 1.35 * f, y = lerp(TOP, 0, f * f) + 0.25 * Math.sin(Math.PI * f), down = ss(g + 0.42, g + 0.72, t), wob = 0.12 * Math.sin(t * 9) * (1 - down), up = ss(T.but, T.but + 0.6, t);
  const pose: ToyPose = {
    hip: -0.66 * down, side: lerp(0.16 - 0.75 * Math.sin(Math.PI * f), 0, down) + wob, lean: -0.1 - 0.1 * down, feet: down > 0.35 ? [{ p: [-0.15, 0, 0.62], pitch: -0.7 }, { p: [0.2, 0, 0.56], pitch: -0.7 }] : [{ p: [-0.1, 0, 0] }, { p: [0.26, 0.24, 0.12], pitch: 0.3 }],
    arms: down > 0.35 ? [{ to: [-0.34, 0.1, -0.2] }, { to: [0.34, 0.1, -0.2] }] : [{ out: 1.75 + wob, bend: 0.1 }, { out: 1.35 - wob, bend: 0.1 }], head: { pitch: 0.22 * (1 - down) - 0.2 * up, yaw: 0.1 - 0.75 * up, roll: 0.1 * down * (1 - up) }, face: { eyes: 1.2, open: 0.75 * (1 - down), brow: 0.6, worry: 0.8, smile: -0.4 * down },
  };
  return (
    <Field view={mixView(HOOKV, SNOWV, ss(g + 0.1, g + 1.1, t))} t={t}>
      <Bridge t={t} k={k} />
      <Hero at={[x, y, -GAP * STEP + 0.05 + 0.5 * f]} yaw={0.55} pose={pose} scale={1.12} />
      {down > 0 ? <Soft pts={vapour(t - g, 14, "ytpuff", [1.35, 0.1, -0.2], [1.3, 0.2, 0.8], 0.7, 0.34, 1 - ss(g + 0.9, g + 1.8, t), 0.5)} color="#FFFFFF" /> : null}
    </Field>
  );
};

// ---------------------------------------------------------------- half: 20 people, 9 fall
const DOWN = new Set([1, 3, 6, 8, 10, 13, 14, 17, 19]);
const COATS = ["#3D6FD0", "#1E9C8C", "#8E6BBF", "#5C6B8A", "#4AA3C7"];
const pegGeo = (i: number) => build(`ytpeg${i % 5}`, () => [{ g: CY(0.25, 0.62, 20, 0.15), c: COATS[i % 5], at: [0, 0.31, 0] }, { g: SP(1), c: COATS[i % 5], at: [0, 0.6, 0], s: [0.16, 0.12, 0.16] }, { g: SP(1), c: "#F7CBA6", at: [0, 0.83, 0], s: [0.2, 0.2, 0.2] }, { g: SP(1), c: ["#3A2A22", "#6B4630", "#2B2530"][i % 3], at: [0, 0.9, -0.045], s: [0.205, 0.165, 0.19] },
  { g: SP(1), c: "#2B2530", at: [-0.07, 0.83, 0.185], s: [0.024, 0.03, 0.02] }, { g: SP(1), c: "#2B2530", at: [0.07, 0.83, 0.185], s: [0.024, 0.03, 0.02] }]);
const miniLegs = () => build("ytmini", () => [-1, 1].flatMap((s): Part[] => [{ g: BX(0.16, 0.62, 0.5, 0.04), c: RED2, at: [s * 0.72, 0.31, 0] }]));
const Half: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.2, -3.45], h: 10.7, yaw: -0.05, pitch: 0.74, fov: 26 }, { at: T.hal.start, dur: T.hal.end - T.hal.start, c: [0, 0.2, -3.45], h: 10.3, yaw: 0.06, pitch: 0.72, fov: 26 }]);
  let n = 0;
  return (
    <>
      <Field view={cam} t={t} area={8} at={[0, 0, -2.5]}>
        {Array.from({ length: 20 }, (_, i) => {
          const c = i % 4, r = Math.floor(i / 4), x = (c - 1.5) * 2.05, z = 1.6 - r * 2.6, f = DOWN.has(i), k = f ? clamp01((t - T.pct - 0.3 - 0.16 * n++) / 0.45) : 0, e = k * k, s = i % 2 ? 1 : -1;
          return (
            <group key={i} position={[x, 0, z]}>
              <Built g={miniLegs()} />
              {[-1, 1].map((q) => <RBox key={q} at={[q * lerp(0.4, 0.46, e), lerp(0.66, 0.4, e), 0]} size={[0.8, 0.09, 0.5]} r={0.03} rot={[0, 0, q * 0.72 * e]} mat={clay(RED, { rough: 0.75 })} />)}
              <Built g={pegGeo(i)} at={[s * 0.1 * e, lerp(0.71, 0.2, e), 0.42 * e]} rot={[1.05 * e, s * 0.5 * e, s * 0.35 * e]} />
            </group>
          );
        })}
      </Field>
      <Tag x={540} y={250} on={pop(t, T.pct)} size={64}>55% պահել է</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the one image: a bridge with one way through, a field with all of them
const KEYV = eye([0, 4.3, 17.4], 600, 0), KEYV2 = eye([0, 4.5, 16.8], 600, 0);
const TRACKS = (): THREE.Matrix4[] => keep("yttracks", () => [[-9.5, -9], [-5.2, 9.5], [6.4, -6], [7.5, 3.5], [3.6, 10.5], [-3.6, -9]].flatMap(([x, z], i) => along(toPeak(x, z, 0.55, `tr${i}`), Math.hypot(x - PEAK[0], z - PEAK[1]), 1, 0.6, 1.5)));
const Key: React.FC<ShotP & { from: number }> = ({ t, from }) => {
  const u = lerp(0.09, 0.15, clamp01((t - from) / 7)), path = toPeak(0.55, 6.2, 0.4, "her"), len = 64, [x, z] = path(u), [x2, z2] = path(u + 0.01), w = walk((u * len) / 1.3);
  const back = ss(from + 1.0, from + 1.5, t) * (1 - ss(from + 3.6, from + 4.1, t));
  return (
    <Field view={mixView(KEYV, KEYV2, ss(from, from + 7, t))} t={t} peak={0.52}>
      <Bridge at={[-1.9, 0, 1.6]} t={t} k={1} />
      <Prints ms={TRACKS()} />
      <Prints ms={along(path, len, u - 0.002, 0.6, 1.5)} />
      <Hero at={[x, 0, z]} yaw={Math.atan2(x2 - x, z2 - z)} pose={{ ...w, head: { yaw: -1.25 * back }, twist: w.twist - 0.45 * back, face: { smile: 0.9 } }} scale={1.42} />
    </Field>
  );
};
const Direction: React.FC<ShotP> = ({ t, T }) => <Key t={t} T={T} from={T.dir.start} />;
const Closing: React.FC<ShotP> = ({ t, T }) => <Key t={t} T={T} from={T.clo.start} />;

// ---------------------------------------------------------------- the fork: home, or a glass of tea two stops away
const houseGeo = (tuff: string, trim: string) => build(`ythouse${tuff}`, () => [
  { g: BX(3.0, 3.1, 2.0, 0.05), c: tuff, at: [0, 1.55, 0] }, { g: BX(3.3, 0.22, 2.3, 0.05), c: trim, at: [0, 3.15, 0] }, { g: BX(3.36, 0.3, 2.36, 0.14), c: "#FFFFFF", at: [0, 3.36, 0] },
  { g: BX(1.16, 2.02, 0.12, 0.03), c: trim, at: [-0.7, 1.01, 1.0] }, { g: BX(1.06, 1.16, 0.12, 0.03), c: trim, at: [0.75, 1.65, 1.0] }, { g: BX(1.2, 0.1, 0.3, 0.04), c: "#FFFFFF", at: [0.75, 1.08, 1.08] }, { g: BX(1.4, 0.14, 0.8, 0.04), c: trim, at: [-0.7, 0.07, 1.35] },
]);
const HouseBox: React.FC<{ at: V3; yaw: number; lit: number; open?: boolean; tuff: string; children?: React.ReactNode }> = ({ at, yaw, lit, open, tuff, children }) => {
  const glass = lit > 0 ? clay("#FFD98A", { emissive: "#FFB84D", glow: 0.9 * lit, rough: 0.5 }) : gloss("#3F4B6E");
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      <Built g={houseGeo(tuff, "#F8E9DB")} />
      <RBox at={[0.75, 1.65, 1.05]} size={[0.86, 0.96, 0.06]} r={0.02} mat={glass} />
      <RBox at={[0.75, 1.65, 1.09]} size={[0.05, 0.96, 0.05]} r={0.01} mat={clay("#F8E9DB")} />
      <RBox at={[-0.7, 0.98, 1.05]} size={[0.96, 1.8, 0.06]} r={0.02} mat={open ? glass : clay("#6A4A3A")} />
      {children}
    </group>
  );
};
const TEA: [number, number][] = [[0, 0], [0.05, 0.004], [0.062, 0.05], [0.044, 0.1], [0.06, 0.16], [0.056, 0.16], [0.04, 0.1], [0, 0.012]];
const HOME: V3 = [-2.5, 0, -7.2], PAL: V3 = [2.45, 0, -7.0];
const forkPath = (u: number): [number, number] => [lerp(0, 1.75, ss(0.3, 1, u)), lerp(3.6, -5.0, u)];
const homePath = (u: number): [number, number] => [lerp(0, -2.85, ss(0.3, 1, u)), lerp(3.6, -5.4, u)];
const pathMs = (p: (u: number) => [number, number]) => Array.from({ length: 140 }, (_, i) => { const [x, z] = p(i / 139); return new THREE.Matrix4().compose(new THREE.Vector3(x, 0.004, z), new THREE.Quaternion(), new THREE.Vector3(0.62, 0.03, 0.4)); });
const Fork: React.FC<ShotP> = ({ t, T }) => {
  const k = ss(T.ask, T.ask + 2.6, t), look = lerp(0.42, -0.42, ss(T.tea - 0.2, T.tea + 0.3, t)) * (t < T.home ? 0 : 1), wave = 0.25 * Math.sin(t * 6);
  return (
    <>
      <Field view={mixView(eye([0, 3.2, 11.4], 590, 0), eye([0, 3.1, 10.8], 590, 0), ss(T.frk.start, T.frk.end, t))} t={t} sky={DUSK} ground="#DCE3F4" peak={0.5} light={1.5} ambient={0.75} keyColor="#ffd9c0">
        <Inst geo={SP(1)} mat={clay("#B9C3DE", { rough: 0.95 })} ms={[...pathMs(forkPath), ...pathMs(homePath)]} />
        <HouseBox at={HOME} yaw={0.32} lit={0} tuff="#B98A86" />
        <HouseBox at={PAL} yaw={-0.32} lit={1} open tuff="#E6AE9E" />
        <pointLight position={[1.7, 1.5, -4.6]} intensity={9} distance={7} color="#FFB45A" />
        <Prints ms={along(forkPath, 9, 0.9 * k, 0.5, 1.35).slice(5)} />
        <Toy at={[1.72, 0.14, -5.2]} yaw={-0.25} scale={1.22} look={{ top: "#8E6BBF", hair: "#2B2530", style: "curly", logo: false }} pose={{ arms: [{ out: 2.2 + wave, bend: 0.5 }, { to: [0.4, 0.98, 0.3] }], face: { smile: 1 } }}>
          <group position={[0.44, 1.02, 0.36]} scale={2.0}><Lathe at={[0, -0.02, 0]} name="ytsaucer" pts={[[0, 0], [0.09, 0.012], [0.095, 0.02], [0, 0.012]]} mat={gloss("#FFFFFF")} /><Lathe at={[0, 0, 0]} name="yttea" pts={TEA} mat={gloss("#C8541C", { emissive: "#C8541C", glow: 0.35 })} /></group>
        </Toy>
        <Soft pts={vapour(t, 10, "yttea", [2.15, 1.85, -4.8], [0.1, 0.05, 0.1], 0.55, 0.09, 0.8, 0.5)} color="#FFFFFF" />
        <Hero at={[0, 0, -0.4]} yaw={Math.PI} pose={{ head: { yaw: look }, arms: [{ out: 0.16, bend: 0.2 }, { out: 0.16, bend: 0.2 }] }} />
      </Field>
      <Tag x={235} y={440} on={pop(t, T.home)} size={50}>տուն</Tag>
      <Tag x={775} y={440} on={pop(t, T.tea)} size={46} bg="#FFD43B">թեյ ընկերոջ մոտ</Tag>
    </>
  );
};

const HOOK = "Կա՞ խոստում, որը|հնարավոր չէ խախտել", LAST = "Կամուրջը կկոտրվի,|ուղղությունը՝ ոչ";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end;
  // first pictures only (part 1): the beats without a shot of their own show the field for now
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.hal.start - 0.05, Half], [T.gre.start - 0.05, Direction], [T.frk.start - 0.05, Fork], [T.rid.start - 0.05, Closing], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1];
  return (
    <>
      <Sh key={shot} t={shot === plan.length - 1 ? 0 : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#F3F7FB", opacity: clamp01(dip) }} />
      {t < T.bri.start ? <Title text={HOOK} on={1 - ramp(t, T.bri.start - 0.35, 0.3)} size={76} /> : null}
      {t > T.clo.start && t < end + 0.3 ? <Title text={LAST} on={ramp(t, T.breaks, 0.4) * (1 - ramp(t, end, 0.25))} size={76} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={76} /> : null}
      <EndRoom t={t} from={end} />
    </>
  );
};
const cues = (S: Timeline): Cue[] => { const T = times(S); return [{ t: 0.55, name: "click" }, { t: 1.1, name: "thud" }, { t: T.pct, name: "pop" }, { t: T.tea, name: "ding" }, { t: T.breaks, name: "chime" }]; };
export const YEARLY_THEMES: StudioDef = { id: "YearlyThemes3D", short: "yearly_themes", page: ["#86BEE6", "#F3F7FB"], raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
