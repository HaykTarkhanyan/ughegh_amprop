// snow_quiet: why it is so quiet after fresh snow (03_shorts/snow_quiet: script, FACTS.md). 3D studio (DECISIONS #77). A small detective story.
//   hook      in bed, the curtain still closed; it opens on a Yerevan street in snow; the street's sounds are carried off; three suspects in a line-up
//   cars      suspect 1: an Iowa highway in a snowstorm, 14 of 48 cars go (29%); the decibel ruler sinks by 1.5 steps, nobody notices
//   brain     suspect 2: a booth in Munich, 11 listeners, the same train under a summer and a snowy tree; equal columns
//   sponge    suspect 3: inside the snow, more air than ice; the sound loses its way; 5 cm of snow beside 5 cm of studio foam
//   guns      the Alps: a shot, its echo 1.6 s later; the same in snow: the shot a little lower, the echo goes into the thief's sack
//   street    two paths of a sound, straight and off the ground; snow takes the second; 40 m away the ruler sinks by 5 to 10
//   ice       the snow melts and freezes into a glossy blue crust; the sound comes off the ground again
//   closing   fresh snow, a clap, nothing comes back; the thief tiptoes away with the echo
// Colours: violet = sound, always as a train of arcs that travels, bounces and dies out (its amount: a violet column); yellow = labels; blue gloss = ice.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, INKY, Lathe, MiniHead, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, curveAt, fade, gloss, joints, metal, screenOf, shotAt, vec } from "./studio";
import type { ToyLook, ToyPose, View } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/snow_quiet.json";

const SOUND = "#6B3FF2";
const ICE = "#8FD0F6";
const SNOW = "#F3F7FB";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A" };
const RIGHT = Math.PI / 2;

const times = (S: Timeline) => ({
  know: S.at("hook", "գիտես՝"), snow0: S.at("hook", "ձյուն"), out0: S.at("hook", "Դրսում"), who: S.at("hook", "Ո՞վ"), sound0: S.at("hook", "փողոցի"),
  cars: S.beat("cars"), yes: S.at("cars", "Այո"), third: S.at("cars", "գրեթե"), but: S.at("cars", "Բայց"), db: S.at("cars", "մեկուկես"), ear: S.at("cars", "ականջը"), no: S.at("cars", "նկատում"),
  brain: S.beat("brain"), q2: S.at("brain", "ուղե՞ղդ"), mun: S.at("brain", "Մյունխենում"), p11: S.at("brain", "11"), train: S.at("brain", "գնացքները"), summer: S.at("brain", "ամառային"), winter: S.at("brain", "ձյունոտ"), diff: S.at("brain", "Տարբերություն"),
  sponge: S.beat("sponge"), q3: S.at("sponge", "ձյունը", 0), fresh: S.at("sponge", "Թարմ"), p90: S.at("sponge", "90"), enter: S.at("sponge", "ձայնը"), die: S.at("sponge", "մարում"), some: S.at("sponge", "Որոշ"), swallow: S.at("sponge", "կլանում"), foam: S.at("sponge", "ստուդիայի"),
  guns: S.beat("guns"), fire: S.at("guns", "կրակեցին"), then: S.at("guns", "հետո՝"), white: S.at("guns", "ձյունով"), weak: S.at("guns", "Կրակոցը"), bit: S.at("guns", "քիչ"), echo: S.at("guns", "արձագանքն"), gone: S.at("guns", "անհետացավ"),
  street: S.beat("street"), two: S.at("street", "երկու"), direct: S.at("street", "ուղիղ"), ground: S.at("street", "գետնից"), snows: S.at("street", "Ձյունը"), mute: S.at("street", "խլացնում"), calc: S.at("street", "Հաշվել"), m40: S.at("street", "40"), five: S.at("street", "5-ից"), wall: S.at("street", "արանքում"),
  ice: S.beat("ice"), melt: S.at("ice", "հալչում"), freeze: S.at("ice", "սառչում"), flat: S.at("ice", "հարթ"), again: S.at("ice", "ձայնը"), back: S.at("ice", "անդրադառնում"),
  close: S.beat("closing"), fresh2: S.at("closing", "թարմ"), step: S.at("closing", "դուրս"), clap: S.at("closing", "ծափ"), hear: S.at("closing", "լսիր"), stole: S.at("closing", "Ձյունը"),
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ---------------------------------------------------------------- one mesh out of many coloured parts, so a street costs a few draws
type Part = { g: THREE.BufferGeometry; c: string; at?: V3; rot?: V3; s?: V3 };
const memo = new Map<string, unknown>();
const once = <A,>(key: string, make: () => A): A => { if (!memo.has(key)) memo.set(key, make()); return memo.get(key) as A; };
const BX = (w: number, h: number, d: number, r = 0): THREE.BufferGeometry => once(`bx${w}|${h}|${d}|${r}`, () => (r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)) : new THREE.BoxGeometry(w, h, d)));
const CY = (r: number, h: number, n = 18, r2 = r): THREE.BufferGeometry => once(`cy${r}|${h}|${n}|${r2}`, () => new THREE.CylinderGeometry(r2, r, h, n));
const SP = (r = 1): THREE.BufferGeometry => once(`sp${r}`, () => new THREE.SphereGeometry(r, 16, 12));
// the upper half of a disc that faces +z: the top of an arched window
const ARCH = (r: number, d: number): THREE.BufferGeometry => once(`ar${r}|${d}`, () => new THREE.CylinderGeometry(r, r, d, 20, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2));
// melt: a second shape in which every part has sunk to its own base, for snow that lies down and goes (morph influence 1 = gone)
const build = (name: string, make: () => Part[], melt = false): THREE.BufferGeometry =>
  once(`g|${name}`, () => {
    const pos: number[] = [], nor: number[] = [], col: number[] = [], low: number[] = [];
    const M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3(), c = new THREE.Color();
    for (const p of make()) {
      const g = p.g.index ? p.g.toNonIndexed() : p.g;
      M.compose(new THREE.Vector3(...(p.at ?? [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(p.rot ?? [0, 0, 0]))), new THREE.Vector3(...(p.s ?? [1, 1, 1])));
      N.getNormalMatrix(M);
      c.set(p.c);
      const P = g.attributes.position, Q = g.attributes.normal;
      const from = pos.length;
      let base = Infinity;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(M);
        pos.push(v.x, v.y, v.z);
        base = Math.min(base, v.y);
        v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize();
        nor.push(v.x, v.y, v.z);
        col.push(c.r, c.g, c.b);
      }
      if (melt) for (let i = from; i < pos.length; i += 3) low.push(pos[i], base - 0.03 + (pos[i + 1] - base) * 0.02, pos[i + 2]);
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    out.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    if (melt) out.morphAttributes.position = [new THREE.Float32BufferAttribute(low, 3)];
    out.computeBoundingSphere();
    return out;
  });
const painted = (rough = 0.85, o: { env?: number; coat?: number; emissive?: string; glow?: number; tint?: string } = {}) =>
  once(`pm|${rough}|${JSON.stringify(o)}`, () => new THREE.MeshPhysicalMaterial({ vertexColors: true, color: o.tint ?? "#ffffff", roughness: rough, envMapIntensity: o.env ?? 0.45, clearcoat: o.coat ?? 0, clearcoatRoughness: 0.2, emissive: o.emissive ?? "#000000", emissiveIntensity: o.glow ?? 0 }));
const Built: React.FC<{ g: THREE.BufferGeometry; mat?: THREE.Material; at?: V3; rot?: V3; scale?: number | V3; gone?: number; shadow?: boolean }> = ({ g, mat = painted(), at, rot, scale = 1, gone, shadow = true }) => (
  <mesh geometry={g} material={mat} position={at} rotation={rot} scale={scale} castShadow={shadow} receiveShadow {...(gone === undefined ? {} : { morphTargetInfluences: [Math.round(gone * 50) / 50] })} />
);
const hexMix = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.round(clamp01(k) * 10) / 10).getHexString()}`;
const r10 = (k: number) => Math.round(k * 10) / 10;

// ---------------------------------------------------------------- sky, flakes, sound
type SkyC = [string, string, string]; // low, middle, high
const DAY: SkyC = ["#FBF1E6", "#CFE5F4", "#9CCBEA"];
const SNOWY: SkyC = ["#F4EEF0", "#DCE6F1", "#BDCFE4"];
const DUSK: SkyC = ["#FFE6D2", "#F5D6DC", "#CFC4EA"];
const NIGHT: SkyC = ["#6A6AA8", "#38427F", "#1D2551"];
const Sky: React.FC<{ c: SkyC; to?: SkyC; k?: number }> = ({ c, to, k = 0 }) => {
  const q = c.map((x, i) => (to ? hexMix(x, to[i], k) : x));
  const g = once(`sky|${q.join()}`, () => {
    const s = new THREE.SphereGeometry(110, 24, 80);
    const P = s.attributes.position, cols: number[] = [], w = new THREE.Color(), A = q.map((x) => new THREE.Color(x));
    for (let i = 0; i < P.count; i++) {
      const e = clamp01((P.getY(i) / 110 + 0.02) / 0.26);
      if (e < 0.4) w.copy(A[0]).lerp(A[1], e / 0.4); else w.copy(A[1]).lerp(A[2], (e - 0.4) / 0.6);
      cols.push(w.r, w.g, w.b);
    }
    s.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return s;
  });
  return <mesh geometry={g} material={once("skym", () => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false }))} renderOrder={-10} />;
};
// falling snow in a box; wind slants it (m per m of fall)
const Flakes: React.FC<{ t: number; box: [V3, V3]; n?: number; v?: number; wind?: number; r?: number; k?: number }> = ({ t, box: [a, b], n = 130, v = 0.75, wind = 0.08, r = 0.03, k = 1 }) => (
  <Swarm max={n} shadow={false} mat={clay("#FFFFFF", { rough: 0.9, emissive: "#FFFFFF", glow: 0.35 })} pts={Array.from({ length: Math.round(n * clamp01(k)) }, (_, i) => {
    const h = b[1] - a[1], w = b[0] - a[0];
    const f = (random(`fy${i}`) * h + (t + 20) * v * (0.75 + 0.5 * random(`fv${i}`))) % h;
    const x = (random(`fx${i}`) * w + wind * f * 1 + 0.14 * Math.sin(t * 1.3 + i) + (t + 20) * v * wind) % w;
    return { p: [a[0] + x, b[1] - f, lerp(a[2], b[2], random(`fz${i}`))] as V3, r: r * (0.6 + 0.8 * random(`fr${i}`)) };
  })} />
);
// the one look of sound: three arcs, like the sign for it, moving along `dir`; `face`: where the camera is, so the arcs turn to it
const arcGeo = (i: number) => once(`arc${i}`, () => new THREE.TorusGeometry([0.2, 0.36, 0.52][i], 0.05, 10, 26, 1.7).rotateZ(-0.85).translate(-0.3, 0, 0));
const Arcs: React.FC<{ at: V3 | THREE.Vector3; dir: V3 | THREE.Vector3; s?: number; k?: number; face?: V3; n?: number }> = ({ at, dir, s = 1, k = 1, face = [0, 0.1, 1], n = 3 }) => {
  if (k <= 0.03 || s <= 0.01) return null;
  const x = vec(dir).normalize(), f = vec(face);
  const z = f.sub(x.clone().multiplyScalar(f.dot(x))).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z));
  const m = k > 0.95 ? clay(SOUND, { rough: 0.35, emissive: SOUND, glow: 0.55 }) : fade(SOUND, k, { rough: 0.35, emissive: SOUND, glow: 0.55 });
  return <group position={vec(at)} quaternion={q} scale={s}>{[2, 1, 0].slice(0, n).map((i) => <mesh key={i} geometry={arcGeo(i)} material={m} />)}</group>;
};
// arcs on their way along a path of straight pieces; k: 0 at its start, 1 at its end
const onPath = (pts: V3[], k: number): { p: V3; d: V3 } => {
  const L = pts.slice(1).map((p, i) => vec(p).distanceTo(vec(pts[i])));
  let s = clamp01(k) * L.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) {
    if (s <= L[i] || i === L.length - 1) return { p: mix3(pts[i], pts[i + 1], Math.min(1, s / L[i])), d: vec(pts[i + 1]).sub(vec(pts[i])).toArray() as V3 };
    s -= L[i];
  }
  return { p: pts[0], d: [1, 0, 0] };
};
const Train: React.FC<{ t: number; path: V3[]; per?: number; dur?: number; s?: number; s1?: number; k?: number; until?: number; face?: V3; from?: number }> = ({ t, path, per = 0.7, dur = 1.5, s = 0.8, s1, k = 1, until = 1, face, from = -99 }) => (
  <>
    {Array.from({ length: Math.ceil(dur / per) + 1 }, (_, i) => {
      const n = Math.floor(t / per) - i;
      if (n * per < from) return null;
      const u = (t - n * per) / dur;
      if (u < 0 || u >= until) return null;
      const { p, d } = onPath(path, u);
      return <Arcs key={n} at={p} dir={d} s={lerp(s, s1 ?? s, u)} face={face} k={k * clamp01(u / 0.1) * clamp01((until - u) / 0.12)} />;
    })}
  </>
);
const Dash: React.FC<{ path: V3[]; k: number; on?: number; color?: string; r?: number }> = ({ path, k, on = 1, color = SOUND, r = 0.032 }) => {
  if (on <= 0.02) return null;
  const n = 22;
  return <Swarm max={n + 1} r={r} shadow={false} mat={fade(color, on * 0.85, { emissive: color, glow: 0.3 })} pts={Array.from({ length: n + 1 }, (_, i) => ({ p: onPath(path, i / n).p, r: i / n <= k ? r : 0 }))} />;
};

// ---------------------------------------------------------------- the street: pink tuff houses, a road, parked cars
const TUFFS = ["#E6AE9E", "#DB9583", "#EBBBA8", "#D28D86"];
const TRIM = "#F8E9DB";
type House = { x: number; w: number; floors: number; c: number; arch: boolean; shop?: boolean };
const HOUSES: House[] = [{ x: -9.9, w: 6.2, floors: 3, c: 0, arch: true }, { x: -3.9, w: 5.4, floors: 2, c: 1, arch: false, shop: true }, { x: 2.6, w: 7.0, floors: 3, c: 2, arch: true }, { x: 9.55, w: 6.5, floors: 2, c: 3, arch: true }];
const FL = 2.15, BASE = 0.42, FRONT = -3.5;
const cells = (h: House) => { const n = Math.round(h.w / 1.6); return Array.from({ length: h.floors * n }, (_, i) => ({ f: Math.floor(i / n), j: i % n, x: h.x + ((i % n) - (n - 1) / 2) * (h.w / n), y: BASE + Math.floor(i / n) * FL + 1.06, door: Math.floor(i / n) === 0 && i % n === Math.floor(n / 2) })); };
const housesGeo = () => build("houses", () => HOUSES.flatMap((h, hi) => {
  const H = BASE + h.floors * FL + 0.25, col = TUFFS[h.c];
  const p: Part[] = [{ g: BX(h.w, H, 3.6, 0.05), c: col, at: [h.x, H / 2, FRONT - 1.8] }, { g: BX(h.w + 0.06, BASE, 3.7), c: "#8D7C7A", at: [h.x, BASE / 2, FRONT - 1.8] }, { g: BX(h.w + 0.36, 0.2, 3.96, 0.06), c: TRIM, at: [h.x, H, FRONT - 1.8] }, { g: BX(h.w + 0.16, 0.12, 3.8), c: TRIM, at: [h.x, H - 0.24, FRONT - 1.8] }];
  // single stones of another shade: tuff is never one colour
  for (let i = 0; i < 34; i++) p.push({ g: BX(0.52, 0.26, 0.03), c: hexMix(col, i % 2 ? "#C77F72" : "#F6D3C4", 0.3 + 0.4 * random(`ts${hi}${i}`)), at: [h.x + (random(`tx${hi}${i}`) - 0.5) * (h.w - 0.6), BASE + 0.15 + Math.floor(random(`ty${hi}${i}`) * ((H - BASE - 0.6) / 0.27)) * 0.27, FRONT + 0.002] });
  for (let f = 1; f < h.floors; f++) p.push({ g: BX(h.w + 0.1, 0.1, 0.16), c: TRIM, at: [h.x, BASE + f * FL + 0.05, FRONT + 0.02] });
  for (const w of cells(h)) {
    const W = w.door ? 1.0 : 0.86, Y = w.door ? BASE + 0.78 : w.y, Hh = w.door ? 1.56 : 1.0, top = Y + Hh / 2;
    p.push({ g: BX(W + 0.2, Hh + (h.arch ? 0 : 0.2), 0.12), c: TRIM, at: [w.x, Y + (h.arch ? 0 : 0.03), FRONT + 0.03] });
    if (h.arch) p.push({ g: ARCH((W + 0.2) / 2, 0.12), c: TRIM, at: [w.x, top, FRONT + 0.03] });
    if (w.door) p.push({ g: BX(W, Hh, 0.1), c: "#7C4B33", at: [w.x, Y, FRONT + 0.06] }, { g: SP(0.045), c: "#E3B34C", at: [w.x + 0.32, Y, FRONT + 0.14] }, { g: BX(1.5, 0.16, 0.7), c: "#9B8A86", at: [w.x, 0.2, FRONT + 0.35] }, { g: BX(1.5, 0.16, 0.4), c: "#A79793", at: [w.x, 0.36, FRONT + 0.2] });
    else {
      p.push({ g: BX(W + 0.34, 0.09, 0.24), c: TRIM, at: [w.x, Y - Hh / 2 - 0.08, FRONT + 0.1] }, { g: BX(0.05, Hh, 0.05), c: "#FFFFFF", at: [w.x, Y, FRONT + 0.11] }, { g: BX(W, 0.05, 0.05), c: "#FFFFFF", at: [w.x, Y + 0.18, FRONT + 0.11] });
      if (h.arch && w.f === 1 && w.j % 2 === 1) {
        p.push({ g: BX(1.42, 0.12, 0.62, 0.03), c: TRIM, at: [w.x, Y - Hh / 2 - 0.12, FRONT + 0.32] }, { g: BX(1.42, 0.08, 0.08), c: TRIM, at: [w.x, Y - Hh / 2 + 0.5, FRONT + 0.6] });
        for (let b = 0; b < 7; b++) p.push({ g: CY(0.04, 0.5, 8), c: TRIM, at: [w.x - 0.63 + b * 0.21, Y - Hh / 2 + 0.2, FRONT + 0.6] });
      }
    }
  }
  if (h.shop) for (let i = 0; i < 6; i++) p.push({ g: BX(0.4, 0.05, 0.95), c: i % 2 ? "#FFFFFF" : "#D9534F", at: [h.x - 1.75 + 0.4 * (i - 2.5), 2.12, FRONT + 0.48], rot: [0.42, 0, 0] });
  // the old wooden balcony of Yerevan
  if (!h.arch) {
    p.push({ g: BX(3.0, 0.12, 0.95, 0.03), c: "#8A5A3A", at: [h.x + 0.9, BASE + FL + 0.18, FRONT + 0.5] }, { g: BX(3.0, 0.09, 0.09), c: "#A06B45", at: [h.x + 0.9, BASE + FL + 0.95, FRONT + 0.92] }, { g: BX(3.1, 0.1, 1.05), c: "#8A5A3A", at: [h.x + 0.9, BASE + 2 * FL + 0.05, FRONT + 0.5] });
    for (let b = 0; b < 13; b++) p.push({ g: BX(0.05, 0.72, 0.05), c: "#A06B45", at: [h.x + 0.9 - 1.44 + b * 0.24, BASE + FL + 0.58, FRONT + 0.92] });
    for (const s of [-1, 0, 1]) p.push({ g: BX(0.1, 2.0, 0.1), c: "#8A5A3A", at: [h.x + 0.9 + s * 1.42, BASE + 1.5 * FL + 0.1, FRONT + 0.92] });
  }
  p.push({ g: BX(0.5, 1.1, 0.5), c: "#B9776A", at: [h.x + h.w * 0.28, H + 0.55, FRONT - 1.6] }, { g: BX(0.62, 0.12, 0.62), c: TRIM, at: [h.x + h.w * 0.28, H + 1.1, FRONT - 1.6] });
  return p;
}));
const glassGeo = (lit: boolean) => build(`glass${lit}`, () => HOUSES.flatMap((h, hi) => cells(h).flatMap((w): Part[] => {
  if (w.door || (random(`wl${hi}${w.f}${w.j}`) < 0.55) !== lit) return [];
  const c = "#FFFFFF";
  return [{ g: BX(0.86, 1.0, 0.05), c, at: [w.x, w.y, FRONT + 0.08] }, ...(h.arch ? [{ g: ARCH(0.43, 0.05), c, at: [w.x, w.y + 0.5, FRONT + 0.08] as V3 }] : [])];
})));
const capsGeo = () => build("caps", () => HOUSES.flatMap((h) => {
  const H = BASE + h.floors * FL + 0.25;
  const p: Part[] = [{ g: BX(h.w + 0.44, 0.42, 4.0, 0.19), c: SNOW, at: [h.x, H + 0.26, FRONT - 1.78] }, { g: BX(0.72, 0.24, 0.72, 0.11), c: SNOW, at: [h.x + h.w * 0.28, H + 1.25, FRONT - 1.6] }];
  for (let i = 0; i < Math.round(h.w / 0.8); i++) p.push({ g: SP(1), c: SNOW, at: [h.x - h.w / 2 + 0.4 + i * 0.8, H + 0.2, FRONT + 0.14], s: [0.5, 0.17 + 0.12 * random(`cb${h.x}${i}`), 0.16] });
  for (const w of cells(h)) if (!w.door) p.push({ g: BX(1.14, 0.15, 0.27, 0.07), c: SNOW, at: [w.x, w.y - 0.5 + 0.02, FRONT + 0.13] }); else p.push({ g: BX(1.5, 0.13, 0.34, 0.06), c: SNOW, at: [w.x, 0.33, FRONT + 0.52] });
  for (const w of cells(h)) if (h.arch && w.f === 1 && w.j % 2 === 1) p.push({ g: BX(1.42, 0.14, 0.17, 0.06), c: SNOW, at: [w.x, w.y - 0.5 + 0.6, FRONT + 0.6] });
  for (let f = 1; f < h.floors; f++) p.push({ g: BX(h.w + 0.05, 0.09, 0.16, 0.04), c: SNOW, at: [h.x, BASE + f * FL + 0.13, FRONT + 0.04] });
  if (h.shop) p.push({ g: BX(2.44, 0.17, 0.95, 0.08), c: SNOW, at: [h.x - 1.75, 2.22, FRONT + 0.48], rot: [0.42, 0, 0] });
  if (!h.arch) p.push({ g: BX(3.0, 0.15, 0.17, 0.07), c: SNOW, at: [h.x + 0.9, BASE + FL + 1.05, FRONT + 0.92] }, { g: BX(3.2, 0.22, 1.12, 0.1), c: SNOW, at: [h.x + 0.9, BASE + 2 * FL + 0.18, FRONT + 0.52] });
  return p;
}), true);
const roadGeo = () => build("road", () => {
  const p: Part[] = [{ g: BX(28, 0.2, 4.4), c: "#6E6A78", at: [0, -0.1, 0.85] }, { g: BX(28, 0.32, 2.2), c: "#C9B4AC", at: [0, -0.02, FRONT + 1.1] }, { g: BX(28, 0.32, 0.18), c: "#E5D9D2", at: [0, 0.0, -1.32] }, { g: BX(28, 0.32, 4), c: "#C9B4AC", at: [0, -0.02, 5.05] }, { g: BX(28, 0.32, 0.18), c: "#E5D9D2", at: [0, 0.0, 3.05] }];
  for (let i = 0; i < 12; i++) p.push({ g: BX(1.2, 0.02, 0.12), c: "#F5EFE6", at: [-13 + i * 2.36, 0.005, 0.85] });
  return p;
});
const TREES: [number, number, number][] = [[-7.0, -1.75, 1], [6.3, -1.75, 1.1], [12.6, -1.75, 0.95]];
const LAMPS = [-0.65, 9.4, -12.2];
const branch = (x: number, z: number, s: number, i: number) => { const a = i * 2.4, u = 1.35 + 0.17 * i, L = (0.95 - 0.055 * i) * s; return { a: [x, u * s, z] as V3, b: [x + Math.cos(a) * L * 0.75, (u + 0.62) * s, z + Math.sin(a) * L * 0.6] as V3 }; };
const stick = (a: V3, b: V3, r: number, r2: number, c: string): Part => {
  const A = vec(a), B = vec(b), L = A.distanceTo(B);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
  return { g: CY(r, Math.round(L * 50) / 50, 9, r2), c, at: A.add(B).multiplyScalar(0.5).toArray() as V3, rot: [e.x, e.y, e.z] };
};
const furnitureGeo = () => build("furniture", () => [
  ...TREES.flatMap(([x, z, s]) => [stick([x, 0, z], [x, 2.6 * s, z], 0.11, 0.05, "#6B5147"), ...Array.from({ length: 9 }, (_, i) => { const b = branch(x, z, s, i); return stick(b.a, b.b, 0.045, 0.018, "#6B5147"); })]),
  ...LAMPS.flatMap((x): Part[] => [{ g: CY(0.05, 3.1, 12), c: "#3B4452", at: [x, 1.55, -1.6] }, { g: CY(0.12, 0.35, 12, 0.07), c: "#3B4452", at: [x, 0.2, -1.6] }, { g: BX(0.62, 0.05, 0.05), c: "#3B4452", at: [x + 0.26, 3.08, -1.6] }, { g: CY(0.17, 0.12, 16, 0.06), c: "#3B4452", at: [x + 0.52, 3.0, -1.6] }]),
]);
const furnCapsGeo = () => build("furncaps", () => [
  ...TREES.flatMap(([x, z, s]) => Array.from({ length: 9 }, (_, i): Part => { const b = branch(x, z, s, i); const p = stick([b.a[0], b.a[1] + 0.05, b.a[2]], [b.b[0], b.b[1] + 0.05, b.b[2]], 0.055, 0.035, SNOW); return p; })),
  ...LAMPS.map((x): Part => ({ g: SP(1), c: SNOW, at: [x + 0.4, 3.1, -1.6], s: [0.32, 0.1, 0.13] })),
], true);
// a boxy little car, nose to +x, its wheels on y 0; the body white where an instance colour paints it
const carParts = (body: string): Part[] => [
  { g: BX(2.7, 0.5, 1.28, 0.16), c: body, at: [0, 0.56, 0] }, { g: BX(1.42, 0.5, 1.1, 0.17), c: body, at: [-0.12, 0.99, 0] },
  { g: BX(1.5, 0.29, 0.92, 0.06), c: "#3C4E63", at: [-0.12, 0.99, 0] }, { g: BX(1.16, 0.28, 1.16, 0.05), c: "#3C4E63", at: [-0.12, 0.99, 0] }, { g: BX(0.07, 0.34, 1.18), c: body, at: [-0.1, 0.98, 0] },
  { g: BX(0.12, 0.14, 1.2, 0.05), c: "#C9CED6", at: [1.35, 0.4, 0] }, { g: BX(0.12, 0.14, 1.2, 0.05), c: "#C9CED6", at: [-1.35, 0.4, 0] }, { g: BX(0.05, 0.18, 0.5), c: "#4A4F5A", at: [1.345, 0.6, 0] },
  ...[-1, 1].flatMap((s): Part[] => [{ g: SP(1), c: "#FFF4C9", at: [1.33, 0.62, s * 0.44], s: [0.07, 0.115, 0.115] }, { g: BX(0.05, 0.14, 0.2), c: "#D7263D", at: [-1.345, 0.62, s * 0.48] },
    ...[-0.84, 0.84].flatMap((x): Part[] => [{ g: CY(0.29, 0.2, 20), c: "#2F2C36", at: [x, 0.29, s * 0.56], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.15, 0.22, 14), c: "#C9CED6", at: [x, 0.29, s * 0.56], rot: [Math.PI / 2, 0, 0] }])]),
];
const carGeo = (c: string) => build(`car${c}`, () => carParts(c));
const carCap = () => build("carcap", () => [{ g: BX(1.5, 0.3, 1.14, 0.14), c: SNOW, at: [-0.12, 1.33, 0] }, { g: BX(0.66, 0.2, 1.16, 0.09), c: SNOW, at: [0.92, 0.88, 0] }, { g: BX(0.4, 0.18, 1.16, 0.08), c: SNOW, at: [-1.1, 0.87, 0] }], true);
const Car: React.FC<{ at: V3; yaw?: number; color: string; snow?: number; mat?: THREE.Material; scale?: number }> = ({ at, yaw = 0, color, snow = 0, mat, scale = 1 }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={scale}>
    <Built g={carGeo(color)} mat={painted(0.35, { env: 0.8, coat: 0.5 })} />
    {snow > 0.02 ? <Built g={carCap()} gone={1 - snow} mat={mat ?? painted(0.95)} /> : null}
  </group>
);
// snow on the ground: soft hills; as a crust it lies flatter, glossy and blue
const groundGeo = (w: number, d: number, bump: number, name: string) => once(`gr|${name}`, () => {
  const g = new THREE.PlaneGeometry(w, d, Math.round(w * 4), Math.round(d * 4)).rotateX(-Math.PI / 2);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, bump * (0.5 * Math.sin(x * 0.9 + 1.3 * Math.sin(z * 0.7)) + 0.32 * Math.sin(x * 2.1 - z * 1.7) + 0.25 * Math.sin(z * 2.9 + x * 0.6) + 0.12 * Math.sin(x * 5.3 + z * 4.1))); }
  g.computeVertexNormals();
  return g;
});
const snowMat = (crust: number, wet: number) => clay(hexMix(hexMix(SNOW, "#B9CFDF", wet), "#6FB2DC", crust), { rough: r10(0.95 - 0.6 * wet * (1 - crust) - 0.87 * crust), coat: r10(Math.max(crust, wet * 0.5)), env: 0.4 + r10(0.5 * wet + 1.0 * crust) });
const capMat = (crust: number, wet: number) => painted(r10(0.95 - 0.4 * wet - 0.8 * crust), { coat: r10(crust), env: 0.4 + r10(0.9 * crust), tint: hexMix("#FFFFFF", "#B4DDF5", crust) });
type StreetP = { snow?: number; crust?: number; wet?: number; lit?: number; rows?: number[]; opposite?: boolean; parked?: boolean };
const Street: React.FC<StreetP> = ({ snow = 1, crust = 0, wet = 0, lit = 0.3, rows = [0], opposite, parked = true }) => {
  const cm = capMat(crust, wet), g = r10(lit);
  const row = (
    <>
      <Built g={housesGeo()} />
      <Built g={glassGeo(true)} mat={painted(0.2, { tint: hexMix("#9FC2D6", "#FFC46B", g), emissive: "#FFB84D", glow: g * 1.1, env: 0.9 })} shadow={false} />
      <Built g={glassGeo(false)} mat={painted(0.15, { tint: hexMix("#A9C9DA", "#39466E", g), env: 1 })} shadow={false} />
      {snow > 0.02 ? <Built g={capsGeo()} gone={1 - snow} mat={cm} /> : null}
    </>
  );
  return (
    <group>
      {rows.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {row}
          <Built g={roadGeo()} shadow={false} />
          <Built g={furnitureGeo()} />
          {snow > 0.02 ? <Built g={furnCapsGeo()} gone={1 - snow} mat={cm} /> : null}
          {LAMPS.map((lx) => <Ball key={lx} at={[lx + 0.52, 2.92, -1.6]} r={[0.12, 0.07, 0.12]} mat={clay("#FFF3D0", { emissive: "#FFD98A", glow: 0.3 + g * 1.3 })} shadow={false} />)}
          {snow > 0.02 ? <mesh geometry={groundGeo(28, 11, 0.05, "street")} material={snowMat(crust, wet)} position={[0, lerp(-0.12, 0.225, snow) - 0.02 * crust, 1.95]} scale={[1, 1 - 0.75 * crust, 1]} receiveShadow /> : null}
          {opposite ? <group position={[0, 0, 5.6]} rotation={[0, Math.PI, 0]}>{row}</group> : null}
        </group>
      ))}
      {parked ? (
        <>
          <Car at={[-5.4, 0.02, -0.55]} yaw={Math.PI} color="#5B8DBE" snow={snow} mat={cm} />
          <Car at={[8.2, 0.02, -0.55]} color="#E9C46A" snow={snow} mat={cm} />
        </>
      ) : null}
    </group>
  );
};
// light lying on the ice: soft streaks under the lit windows
const streakGeo = () => once("streak", () => {
  const g = new THREE.PlaneGeometry(1, 1, 24, 36).rotateX(-Math.PI / 2), P = g.attributes.position, c: number[] = [];
  for (let i = 0; i < P.count; i++) { const u = Math.abs(P.getX(i) * 2), v = P.getZ(i) + 0.5, k = (Math.exp(-u * u * 4.5) - Math.exp(-4.5)) * Math.pow(Math.sin(Math.PI * Math.pow(clamp01(v), 0.55)), 1.6); c.push(k, k, k); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
  return g;
});
const Streak: React.FC<{ at: V3; w: number; d: number; color: string; k: number }> = ({ at, w, d, color, k }) => k <= 0.02 ? null : (
  <mesh geometry={streakGeo()} position={at} scale={[w, 1, d]} renderOrder={4} material={once(`stm${color}${r10(k)}`, () => new THREE.MeshBasicMaterial({ vertexColors: true, color, transparent: true, opacity: r10(k), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }))} />
);
const LIT = HOUSES.flatMap((h, hi) => cells(h).filter((w) => !w.door && w.f < 2 && random(`wl${hi}${w.f}${w.j}`) < 0.55).map((w) => ({ x: w.x, f: w.f })));

// Ararat over the roofs as Yerevan sees it: Sis on the left, Masis on the right, white tops
const araratGeo = () => once("ararat", () => {
  const top = (x: number) => Math.max(25 * Math.exp(-Math.pow(Math.abs(x - 8) / 13.5, 1.3)), 17 * Math.exp(-Math.pow(Math.abs(x + 15) / 8.5, 1.25))) + 0.3 * Math.sin(x * 1.7) + 0.15 * Math.sin(x * 4.1);
  const line = (x: number) => (x < -5 ? 11.4 : 13.5) + 1.5 * Math.sin(x * 1.15) + 1.0 * Math.sin(x * 2.9 + 1);
  const pos: number[] = [], cols: number[] = [], n = 260, c = (h: string) => new THREE.Color(h);
  const quad = (x0: number, x1: number, a0: number, a1: number, b0: number, b1: number, lo: THREE.Color, hi: THREE.Color, z: number) => {
    pos.push(x0, a0, z, x1, a1, z, x1, b1, z, x0, a0, z, x1, b1, z, x0, b0, z);
    for (const q of [lo, lo, hi, lo, hi, hi]) cols.push(q.r, q.g, q.b);
  };
  for (let i = 0; i < n; i++) {
    const x0 = -50 + (100 * i) / n, x1 = -50 + (100 * (i + 1)) / n, t0 = top(x0), t1 = top(x1), m0 = Math.min(6, t0), m1 = Math.min(6, t1);
    quad(x0, x1, -4, -4, m0, m1, c("#E3E6F3"), c("#BFC8E6"), 0);
    quad(x0, x1, m0, m1, t0, t1, c("#BFC8E6"), c("#98A6D6"), 0);
    const l0 = Math.min(t0, line(x0)), l1 = Math.min(t1, line(x1));
    if (t0 > l0 || t1 > l1) quad(x0, x1, l0, l1, t0, t1, c("#F4F7FC"), c("#FFFFFF"), 0.2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  return g;
});
const Ararat: React.FC<{ at: V3; s: number; k?: number; yaw?: number }> = ({ at, s, k = 1, yaw = 0 }) => <mesh geometry={araratGeo()} position={at} rotation={[0, yaw, 0]} scale={s} material={once(`arm${r10(k)}`, () => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false, transparent: true, opacity: r10(k) }))} renderOrder={-5} />;

// ---------------------------------------------------------------- people and the thief
const Hat: React.FC<{ c?: string }> = ({ c = "#D7263D" }) => (
  <group position={[0, 0.045, -0.012]} rotation={[-0.14, 0, 0]}>
    <mesh geometry={once("hat", () => new THREE.SphereGeometry(0.248, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay(c, { rough: 0.95 })} position={[0, 0.03, 0]} castShadow />
    <mesh geometry={once("hatb", () => new THREE.TorusGeometry(0.236, 0.042, 12, 40).rotateX(Math.PI / 2))} material={clay("#A81C30", { rough: 0.95 })} position={[0, 0.035, 0]} castShadow />
    <Ball at={[0, 0.3, 0]} r={0.07} mat={clay("#FFFFFF", { rough: 0.95 })} />
  </group>
);
const Scarf: React.FC<{ c?: string }> = ({ c = "#D7263D" }) => (
  <>
    <mesh geometry={once("scarf", () => new THREE.TorusGeometry(0.1, 0.045, 12, 32).rotateX(Math.PI / 2))} material={clay(c, { rough: 0.95 })} position={[0, 0.515, 0.01]} castShadow />
    <Seg a={[0.07, 0.48, 0.11]} b={[0.09, 0.3, 0.155]} r={0.036} mat={clay(c, { rough: 0.95 })} />
  </>
);
// where a hand cupped behind the ear goes, for this pose; side 1: the arm at x > 0
const atEar = (pose: ToyPose, side: 1 | -1): V3 => {
  const J = joints({ ...pose, arms: undefined }), h = pose.head ?? {};
  const q = new THREE.Quaternion().setFromRotationMatrix(J.M).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(h.pitch ?? 0, h.yaw ?? 0, h.roll ?? 0, "YXZ")));
  return new THREE.Vector3(side * 0.262, -0.03, 0.03).applyQuaternion(q).add(J.head).toArray() as V3;
};
const listening = (pose: ToyPose, side: 1 | -1 = 1): ToyPose => {
  const arm = { to: atEar(pose, side), pole: [side, -0.7, 0.1] as V3 };
  const other = { swing: 0.05, bend: 0.3 };
  return { ...pose, arms: side === 1 ? [pose.arms?.[0] ?? other, arm] : [arm, pose.arms?.[1] ?? other] };
};

const flakeGeo = () => build("flake", () => {
  const p: Part[] = [{ g: CY(0.2, 0.13, 6), c: "#FFFFFF", rot: [Math.PI / 2, 0, 0] }];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3, X = Math.cos(a), Y = Math.sin(a);
    p.push(stick([X * 0.1, Y * 0.1, 0], [X * 0.46, Y * 0.46, 0], 0.05, 0.05, "#FFFFFF"), { g: SP(0.062), c: "#FFFFFF", at: [X * 0.47, Y * 0.47, 0] });
    for (const [d, L] of [[0.24, 0.15], [0.35, 0.12]]) for (const s of [-1, 1]) {
      const e: V3 = [X * d + Math.cos(a + s * 0.95) * L, Y * d + Math.sin(a + s * 0.95) * L, 0];
      p.push(stick([X * d, Y * d, 0], e, 0.036, 0.036, "#FFFFFF"), { g: SP(0.038), c: "#FFFFFF", at: e });
    }
  }
  return p;
});
// the thief: a snowflake with a mask, thin legs and a sack; about 1.1 high, its feet on y 0. loot 0..1: arcs of sound looking out of the sack
type ThiefP = { at: V3; yaw?: number; scale?: number; step?: number; loot?: number; grin?: number; look?: [number, number]; sack?: "back" | "open" | "none"; spin?: number; wig?: number };
const Thief: React.FC<ThiefP> = ({ at, yaw = 0, scale = 1, step = 0, loot = 0, grin = 1, look = [0, 0], sack = "back", spin = 0, wig = 0 }) => {
  const ink = gloss("#2B2530");
  const cy = 0.66 + 0.025 * Math.abs(Math.sin(step * Math.PI));
  const body = painted(0.22, { tint: ICE, coat: 0.7, env: 0.9, emissive: ICE, glow: 0.12 });
  const jute = clay("#BE8F5C", { rough: 0.95 });
  const hold: V3 = sack === "open" ? [-0.5, -0.12, 0.2] : [-0.2, 0.26, 0.1];
  const free: V3 = sack === "open" ? [-0.2, -0.05, 0.3] : [0.47, 0.02 + 0.06 * Math.sin(step * Math.PI), 0.16];
  const sp: V3 = sack === "open" ? [-0.72, 0.02, 0.16] : [-0.42, cy - 0.28 + 0.02 * Math.sin(step * 6), -0.24];
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={scale} dispose={null}>
      {[-1, 1].map((s) => {
        const q = step === 0 ? 0 : Math.sin(step * Math.PI + (s > 0 ? Math.PI : 0));
        const f: V3 = [s * 0.14 + 0.14 * q, 0.035 + 0.07 * Math.max(0, Math.cos(step * Math.PI + (s > 0 ? Math.PI : 0))) * (step === 0 ? 0 : 1), 0.03];
        return <React.Fragment key={s}><Seg a={[s * 0.12, cy - 0.22, 0]} b={[f[0], f[1] + 0.03, 0]} r={0.024} mat={ink} /><RBox at={[f[0] + 0.02, f[1], f[2]]} size={[0.13, 0.07, 0.18]} r={0.034} mat={clay("#FFFFFF", { rough: 0.5 })} /></React.Fragment>;
      })}
      <group position={[0, cy, 0]} rotation={[0, 0, wig]}>
        <group rotation={[0, 0, spin]}><Built g={flakeGeo()} mat={body} /></group>
        <Ball at={[0, 0, 0.03]} r={[0.19, 0.185, 0.13]} mat={gloss(ICE, { emissive: ICE, glow: 0.12 })} />
        {/* the mask */}
        <Ball at={[0, 0.045, 0.095]} r={[0.172, 0.062, 0.082]} mat={clay("#2B2530", { rough: 0.7 })} shadow={false} />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.066, 0.045, 0.166]}>
            <Ball at={[0, 0, 0]} r={[0.036, 0.04, 0.016]} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.45 })} shadow={false} />
            <Ball at={[0.014 * look[0], 0.012 * look[1], 0.013]} r={[0.018, 0.022, 0.008]} mat={ink} shadow={false} />
          </group>
        ))}
        <Tube name={`grin${Math.round(grin * 2)}`} pts={[[-0.055, -0.062 + 0.018 * grin, 0.148], [0, -0.07 - 0.02 * grin, 0.158], [0.055, -0.062 + 0.018 * grin, 0.148]]} r={0.0095} mat={ink} shadow={false} />
        {([[-1, hold], [1, free]] as [number, V3][]).map(([s, h]) => {
          const from: V3 = [s * 0.16, -0.05, 0.06], mid: V3 = [(from[0] + h[0]) / 2 + s * 0.05, (from[1] + h[1]) / 2 - 0.06, (from[2] + h[2]) / 2 + 0.05];
          return <React.Fragment key={s}><Seg a={from} b={mid} r={0.022} mat={ink} /><Seg a={mid} b={h} r={0.022} mat={ink} /><Ball at={h} r={0.05} mat={clay("#FFFFFF", { rough: 0.5 })} /></React.Fragment>;
        })}
      </group>
      {sack === "none" ? null : (
        <group position={sp} rotation={[0, 0, sack === "open" ? 0 : -0.25]} scale={1.06 + 0.18 * loot}>
          {sack === "open"
            ? <Lathe at={[0, 0, 0]} name="sackopen" pts={[[0, 0], [0.18, 0.012], [0.26, 0.12], [0.24, 0.3], [0.2, 0.42], [0.235, 0.5], [0.215, 0.5], [0.18, 0.42], [0.2, 0.2], [0, 0.06]]} mat={jute} />
            : <Lathe at={[0, 0, 0]} name="sackshut" pts={[[0, 0], [0.18, 0.012], [0.27, 0.12], [0.245, 0.28], [0.12, 0.4], [0.055, 0.43], [0.1, 0.5], [0.085, 0.51], [0, 0.46]]} mat={jute} />}
          <RBox at={[0.06, 0.16, 0.245]} size={[0.13, 0.12, 0.03]} r={0.012} rot={[-0.1, 0.2, 0.15]} mat={clay("#D9B07C", { rough: 0.95 })} shadow={false} />
          {loot > 0.05 ? [0, 1, 2].map((i) => <Arcs key={i} at={[(i - 1) * 0.11, 0.5 + 0.05 * Math.sin(i * 2 + loot * 9), 0.02 * i]} dir={[(i - 1) * 0.6, 1, 0]} s={0.42 * loot} n={2} />) : null}
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- the decibel ruler: 12 steps, one a decibel; lost = how many are gone
const STEP = 0.17, R0 = 0.3, R1 = R0 + 12 * STEP;
const Ruler: React.FC<{ at: V3; yaw?: number; lost: number; band?: number; mark?: number }> = ({ at, yaw = 0, lost, band = 0, mark = 0 }) => {
  const top = R1 - lost * STEP;
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      <RBox at={[0, 0.04, 0]} size={[0.95, 0.1, 0.5]} r={0.04} mat={clay("#8A5A3A", { rough: 0.7 })} />
      <RBox at={[0, 1.33, -0.03]} size={[0.8, 2.5, 0.08]} r={0.05} mat={clay("#FFFDF8", { rough: 0.6 })} />
      <RBox at={[0, 1.33, -0.05]} size={[0.88, 2.58, 0.06]} r={0.05} mat={clay("#C98F54", { rough: 0.7 })} />
      {Array.from({ length: 13 }, (_, i) => <RBox key={i} at={[0.1 + (i % 5 === 0 ? 0.0 : -0.04), R1 - i * STEP, 0.014]} size={[i % 5 === 0 ? 0.22 : 0.13, 0.017, 0.012]} r={0.004} mat={clay("#3B3642")} shadow={false} />)}
      {/* what was there before, and the column of sound */}
      <RBox at={[-0.19, (R0 + R1) / 2 - 0.02, 0.012]} size={[0.24, R1 - R0 + 0.06, 0.02]} r={0.008} mat={clay("#DCD3F7", { rough: 0.7 })} shadow={false} />
      <mesh position={[-0.19, (R0 - 0.04 + top) / 2, 0.035]} scale={[0.2, top - R0 + 0.04, 0.09]} geometry={BX(1, 1, 1)} material={clay(SOUND, { rough: 0.3, coat: 0.6, emissive: SOUND, glow: 0.3 })} castShadow />
      {band > 0.02 ? <RBox at={[0.0, R1 - 7.5 * STEP, 0.02]} size={[0.72 * band, 5 * STEP, 0.012]} r={0.005} mat={fade("#FFD43B", 0.55, { rough: 0.7 })} shadow={false} /> : null}
      {mark > 0.02 ? <RBox at={[0.0, R1 - 1.5 * STEP, 0.05]} size={[0.74 * mark, 0.03, 0.05]} r={0.01} mat={clay("#8B8494")} shadow={false} /> : null}
      {/* the needle */}
      <mesh position={[-0.36, top, 0.08]} rotation={[0, 0, -Math.PI / 2]} material={gloss("#2B2530")} castShadow><coneGeometry args={[0.075, 0.16, 20]} /></mesh>
      <RBox at={[-0.12, top, 0.09]} size={[0.38, 0.022, 0.02]} r={0.008} mat={gloss("#2B2530")} shadow={false} />
    </group>
  );
};
// plain figures on the ruler, no frame
const Num: React.FC<{ p: V3; view: View; on: number; size?: number; children: React.ReactNode; color?: string }> = ({ p, view, on, size = 34, children, color = "#2E2933" }) => {
  if (on <= 0.02) return null;
  const s = screenOf(p, view);
  return <div style={{ position: "absolute", left: s.x, top: s.y, transform: "translate(-50%,-50%)", opacity: clamp01(on), fontFamily: FONT, fontWeight: 850, fontSize: size, color, whiteSpace: "nowrap" }}>{children}</div>;
};
const Stamp: React.FC<{ x: number; y: number; on: number; color: string; size?: number; rot?: number; children: React.ReactNode }> = ({ x, y, on, color, size = 62, rot = -11, children }) => {
  if (on <= 0.01) return null;
  const k = clamp01(on);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(2.1, 1, k)})`, opacity: clamp01(k * 1.6), fontFamily: FONT, fontWeight: 900, fontSize: size, color, border: `8px solid ${color}`, borderRadius: 16, padding: "4px 24px 8px", background: "#FFFFFFD9", whiteSpace: "nowrap", letterSpacing: 1 }}>{children}</div>;
};

// ---------------------------------------------------------------- shots
const curtainGeo = () => once("curtain", () => {
  const g = new THREE.PlaneGeometry(1, 1, 90, 1), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setX(i, x + 0.5); P.setZ(i, 0.045 * Math.sin(x * 44) + 0.012 * Math.sin(x * 17)); }
  g.computeVertexNormals();
  return g;
});
const WIN = { x: 0.56, y: 1.55, w: 1.66, h: 1.38, z: -1.05 };
const Bed: React.FC<ShotP> = ({ t, T }) => {
  const open = ramp(t, T.know - 0.1, 0.75);
  const cam = shotAt(t, [{ at: 0, c: [0.12, 1.27, 0], h: 2.42, yaw: 0.16, pitch: 0.09 }, { at: 0.05, dur: 3.2, c: [0.14, 1.3, 0], h: 2.24, yaw: 0.02, pitch: 0.08 }, { at: T.snow0 - 0.1, dur: 1.1, c: [WIN.x, WIN.y - 0.04, WIN.z], h: 1.5, yaw: 0.0, pitch: 0.03 }]);
  const wake = ramp(t, T.know, 0.4);
  const base: ToyPose = { hip: -0.335, twist: -0.72, lean: -0.05, side: 0, feet: [{ p: [-0.1, 0.4, 0.72] }, { p: [0.1, 0.4, 0.72] }], arms: [{ swing: 0.6, bend: 0.5, out: 0.12 }, {}], head: { yaw: -0.42 + 0.55 * wake, pitch: -0.02, roll: 0.09 * (1 - wake) },
    face: { eyes: 1, brow: 0.6, look: [lerp(0.9, 0.7, wake), 0.35], smile: lerp(0.1, 1, wake), open: 0.3 * wake, blush: 0.5 } };
  const pose = listening(base, -1);
  const wall = clay("#C9C3E6", { rough: 0.95 });
  const { x, y, w, h, z } = WIN;
  const half = (w + 0.36) / 2;
  const ghost = clamp01(1 - open * 2.2);
  const gx = lerp(-0.2, 0.3, clamp01(t / 3)), hop = 0.02 * Math.abs(Math.sin(t * 6));
  // flat and opaque, so its parts melt into one shadow
  const shade = once(`shade${r10(ghost)}`, () => new THREE.MeshBasicMaterial({ color: "#7F93C6", toneMapped: false, transparent: ghost < 0.97, opacity: r10(ghost) }));
  const st = Math.sin(t * 5), S2 = (a: [number, number], b: [number, number], q: number) => <Seg a={[a[0], a[1], 0]} b={[b[0], b[1], 0]} r={q} mat={shade} shadow={false} />;
  return (
    <Studio view={cam} at={[0, 1.1, 0]} area={2.6} floor={false} light={1.55} ambient={0.82} keyDir={[-2.6, 4.6, 5.4]} keyColor="#ffe3bd">
      {/* the street outside, small and close, so the window shows a lot of it */}
      <group position={[x + 0.4, y - 2.0, z - 2.0]} scale={0.36}><Street snow={1} lit={0.5} rows={[0]} parked={false} /></group>
      <Sky c={SNOWY} />
      {open > 0.1 ? <Flakes t={t} box={[[x - 1.2, y - 1.1, z - 1.6], [x + 1.2, y + 1.2, z - 0.15]]} n={80} v={0.32} r={0.014} /> : null}
      {/* the wall round the window */}
      <RBox at={[x - w / 2 - 1.5, 1.5, z]} size={[3, 4.4, 0.12]} r={0.0015} mat={wall} /><RBox at={[x + w / 2 + 1.5, 1.5, z]} size={[3, 4.4, 0.12]} r={0.0015} mat={wall} />
      <RBox at={[x, y + h / 2 + 0.75, z]} size={[w + 0.02, 1.5, 0.12]} r={0.0015} mat={wall} /><RBox at={[x, y - h / 2 - 0.75, z]} size={[w + 0.02, 1.5, 0.12]} r={0.0015} mat={wall} />
      {[[0, h / 2, w + 0.16, 0.09], [0, -h / 2, w + 0.16, 0.09]].map(([dx, dy, a, b], i) => <RBox key={i} at={[x + dx, y + dy, z + 0.05]} size={[a, b, 0.14]} r={0.02} mat={clay("#FFFFFF", { rough: 0.5 })} />)}
      {[-w / 2, 0, w / 2].map((dx) => <RBox key={dx} at={[x + dx, y, z + 0.04]} size={[dx ? 0.09 : 0.055, h, 0.11]} r={0.02} mat={clay("#FFFFFF", { rough: 0.5 })} />)}
      <RBox at={[x, y - h / 2 - 0.06, z + 0.16]} size={[w + 0.34, 0.06, 0.3]} r={0.02} mat={clay("#FFFFFF", { rough: 0.5 })} />
      <RBox at={[x, y - h / 2 + 0.07, z - 0.09]} size={[w, 0.1, 0.12]} r={0.045} mat={clay(SNOW, { rough: 0.95 })} />
      {/* curtains, lit from outside, and somebody's shadow on them */}
      <Seg a={[x - half - 0.12, y + h / 2 + 0.17, z + 0.2]} b={[x + half + 0.12, y + h / 2 + 0.17, z + 0.2]} r={0.022} mat={metal("#D9A93C")} />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={curtainGeo()} position={[x + s * half, y - 0.02, z + 0.2]} scale={[-s * half * lerp(1.02, 0.24, open), h + 0.36, lerp(1, 1.5, open)]} material={clay("#EAF1FF", { rough: 0.95, side: THREE.DoubleSide, emissive: "#CFE2FF", glow: r10(0.45 * (1 - 0.6 * open)) })} castShadow receiveShadow />
      ))}
      {ghost > 0.03 ? (
        <group position={[x + gx, y - 0.63 + hop, z + 0.275]} scale={[1.02, 1.02, 0.02]}>
          {/* a burglar on tiptoe, seen from the side: cap, big sack over the shoulder, a hand feeling ahead */}
          <Ball at={[0.15, 0.98, 0]} r={[0.125, 0.135, 0.1]} mat={shade} shadow={false} /><Ball at={[0.275, 0.965, 0]} r={[0.04, 0.03, 0.1]} mat={shade} shadow={false} />
          <Ball at={[0.12, 1.06, 0]} r={[0.15, 0.085, 0.1]} mat={shade} shadow={false} /><RBox at={[0.27, 1.06, 0]} size={[0.19, 0.035, 0.1]} r={0.016} rot={[0, 0, -0.12]} mat={shade} shadow={false} />
          {S2([-0.02, 0.5], [0.09, 0.8], 0.135)}
          <Ball at={[-0.36, 0.74, 0]} r={[0.27, 0.31, 0.1]} mat={shade} shadow={false} />{S2([-0.24, 0.95], [-0.02, 0.92], 0.065)}
          {S2([0.12, 0.8], [0.3, 0.66], 0.043)}{S2([0.3, 0.66], [0.43, 0.82 + 0.02 * st], 0.038)}<Ball at={[0.45, 0.86 + 0.02 * st, 0]} r={0.05} mat={shade} shadow={false} />
          {S2([0.0, 0.48], [0.25, 0.36 + 0.03 * st], 0.068)}{S2([0.25, 0.36 + 0.03 * st], [0.21, 0.1 + 0.03 * st], 0.055)}{S2([0.21, 0.06 + 0.03 * st], [0.35, 0.05 + 0.03 * st], 0.045)}
          {S2([-0.06, 0.46], [-0.13, 0.25], 0.068)}{S2([-0.13, 0.25], [-0.32, 0.12], 0.052)}{S2([-0.33, 0.1], [-0.27, 0.02], 0.043)}
        </group>
      ) : null}
      {ghost > 0.03 ? [0, 1, 2].map((i) => <Arcs key={i} at={[x + gx - 0.37 + (i - 1) * 0.17, y - 0.63 + hop + 1.13 + (i === 1 ? 0.09 : 0), z + 0.3]} dir={[(i - 1) * 0.55, 1, 0]} s={0.26} k={ghost} n={2} />) : null}
      {/* the bed, along x */}
      <RBox at={[0.1, 0.3, 0.05]} size={[2.5, 0.34, 1.1]} r={0.06} mat={clay("#B9774C", { rough: 0.6 })} />
      <RBox at={[0.1, 0.5, 0.05]} size={[2.4, 0.22, 1.02]} r={0.09} mat={clay("#FFFFFF", { rough: 0.9 })} />
      <RBox at={[-1.17, 0.78, 0.05]} size={[0.13, 1.25, 1.14]} r={0.06} mat={clay("#A5673F", { rough: 0.6 })} />
      <RBox at={[-1.0, 0.86, 0.05]} size={[0.2, 0.5, 0.8]} r={0.09} rot={[0, 0, 0.12]} mat={clay("#FDFBFF", { rough: 0.95 })} />
      <RBox at={[0.42, 0.66, 0.05]} size={[1.74, 0.3, 1.1]} r={0.14} mat={clay("#F2A541", { rough: 0.95 })} />
      <RBox at={[-0.38, 0.72, 0.05]} size={[0.3, 0.27, 1.13]} r={0.12} mat={clay("#FFF3DC", { rough: 0.95 })} />
      {[-0.1, 0.28, 0.66, 1.04].map((q) => <RBox key={q} at={[q, 0.662, 0.05]} size={[0.035, 0.31, 1.108]} r={0.015} mat={clay("#E08E2B", { rough: 0.95 })} shadow={false} />)}
      <Toy at={[-0.72, 0.13, 0.05]} yaw={RIGHT} look={{ ...HERO, legs: "#7FA6E0" }} pose={pose} />
      {/* a night table with an alarm clock */}
      <RBox at={[1.62, 0.36, 0.1]} size={[0.5, 0.72, 0.5]} r={0.03} mat={clay("#A5673F", { rough: 0.6 })} />
      <mesh position={[1.6, 0.86, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#1E9C8C")} castShadow><cylinderGeometry args={[0.12, 0.12, 0.08, 32]} /></mesh>
      <mesh position={[1.6, 0.86, 0.246]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF")}><cylinderGeometry args={[0.098, 0.098, 0.01, 32]} /></mesh>
      <Seg a={[1.6, 0.86, 0.256]} b={[1.6, 0.93, 0.256]} r={0.006} mat={clay("#2B2530")} /><Seg a={[1.6, 0.86, 0.256]} b={[1.56, 0.84, 0.256]} r={0.008} mat={clay("#2B2530")} />
    </Studio>
  );
};

// the street in snow: whatever made a sound is still there, but its sound is pulled away over the roofs
const Quiet: React.FC<ShotP> = ({ t, T }) => {
  const a = T.out0 - 0.2;
  const cam = shotAt(t, [{ at: 0, c: [-2.1, 2.7, -1], h: 6.5, yaw: -0.12, pitch: 0.09 }, { at: a, dur: 3.2, c: [-2.1, 2.75, -1], h: 6.0, yaw: 0.06, pitch: 0.09 }]);
  const src: V3[] = [[-4.3, 1.75, 0.4], [-1.25, 1.35, 0.5], [0.75, 1.7, 0.2], [-3.0, 3.7, -2.7]];
  return (
    <Studio view={cam} at={[-2, 1.5, -1]} area={8.5} floor={false} light={1.8} ambient={0.85} keyDir={[7, 15, 11]} keyColor="#fff1e2" fog={[14, 80]} fogColor="#E6ECF4">
      <Sky c={DAY} to={SNOWY} k={0.5} />
      <Ararat at={[-7.4, 2.4, -62]} s={0.44} />
      <Street snow={1} lit={0.7} rows={[0]} parked={false} />
      <Car at={[-4.7, 0.12, 0.3]} color="#D9534F" snow={1} />
      <Car at={[1.3, 0.12, -0.35]} yaw={Math.PI} color="#5B8DBE" snow={1} />
      <Dog at={[-1.75, 0.2, 0.6]} bark={0.5 + 0.5 * Math.sin(t * 9)} />
      <Flakes t={t} box={[[-8, 0, -3], [4, 7.8, 4.5]]} n={190} r={0.04} />
      {src.map((p, i) => {
        const k = ramp(t, a + 0.45 + 0.13 * i, 1.0, (x) => x * x), end: V3 = [2.6, 7.6, -1];
        const q = curveAt([p, [p[0] + 0.3, p[1] + 1.2, p[2]], [0.6, 5.6, -0.6], end], k);
        return <Arcs key={i} at={q} dir={k < 0.05 ? [i % 2 ? 1 : -1, 0.7, 0] : [0.7, 0.8, 0]} s={(1.0 + 0.1 * Math.sin(t * 10 + i)) * (1 - 0.35 * k)} k={clamp01((1 - k) * 4)} />;
      })}
    </Studio>
  );
};
const Dog: React.FC<{ at: V3; bark: number }> = ({ at, bark }) => {
  const f = clay("#C98A54", { rough: 0.9 }), d = clay("#8A5A35", { rough: 0.9 });
  return (
    <group position={at} rotation={[0, 0.5, 0]} scale={1.15}>
      <RBox at={[0, 0.36, 0]} size={[0.56, 0.26, 0.24]} r={0.12} mat={f} />
      {[-0.19, 0.19].map((x) => [-0.07, 0.07].map((z) => <Seg key={`${x}${z}`} a={[x, 0.3, z]} b={[x, 0.05, z]} r={0.042} mat={f} />))}
      <Seg a={[-0.26, 0.42, 0]} b={[-0.42, 0.62, 0]} r={0.032} mat={d} />
      <group position={[0.32, 0.6, 0]} rotation={[0, 0, 0.18 + 0.1 * bark]}>
        <Ball at={[0, 0, 0]} r={[0.17, 0.155, 0.155]} mat={f} /><RBox at={[0.16, -0.015, 0]} size={[0.2, 0.09, 0.13]} r={0.04} mat={f} /><RBox at={[0.14, -0.1 - 0.03 * bark, 0]} size={[0.17, 0.045, 0.11]} r={0.02} rot={[0, 0, -0.3 * bark]} mat={d} />
        <Ball at={[0.265, 0.02, 0]} r={0.032} mat={gloss("#2B2530")} />
        {[-1, 1].map((s) => <React.Fragment key={s}><Ball at={[0.1, 0.06, s * 0.105]} r={0.022} mat={gloss("#2B2530")} shadow={false} /><Seg a={[-0.02, 0.12, s * 0.12]} b={[-0.07, -0.06, s * 0.17]} r={0.045} mat={d} /></React.Fragment>)}
      </group>
    </group>
  );
};

// the line-up: a lit wall with height lines, three suspects in front of it; one lamp picks them out. lamp 0 nobody, 1 car, 2 brain, 3 snowflake
const SX = [-1.0, 0.06, 1.16];
const Lineup: React.FC<ShotP> = ({ t, T }) => {
  const ph = t < T.cars.start - 0.2 ? 0 : t < T.brain.start - 0.3 ? 1 : t < T.sponge.start - 0.3 ? 2 : 3;
  const t0 = [T.who, T.cars.start, T.brain.start, T.sponge.start][ph] - 0.25;
  const turn = [T.cars.start - 0.1, T.q2 - 0.15, T.q3 - 0.15];
  const on = SX.map((_, i) => (ph === i + 1 ? ramp(t, turn[i], 0.18) : ph === i + 2 && i < 2 ? 1 - ramp(t, turn[i + 1] - 0.05, 0.2) : 0));
  const zoom = ph === 0 ? 0 : 1;
  const px = ph === 0 ? 0 : SX[ph - 1];
  const cam = shotAt(t, [{ at: 0, c: [0.02, 0.9, 0], h: 3.5, yaw: 0.1, pitch: 0.05 }, { at: t0, dur: 2.4, c: [0.02 + px * 0.06 * zoom, 0.9, 0], h: 3.4 - 0.12 * zoom, yaw: -0.05, pitch: 0.05 }]);
  const dim = ph === 0 ? 0 : ph === 1 ? ramp(t, turn[0], 0.25) : 1;
  const wall = clay(hexMix("#FFE6BE", "#8FA0CF", dim), { rough: 0.9, emissive: hexMix("#FFDDA6", "#40548F", dim), glow: r10(0.6 - 0.2 * dim) });
  const st1 = ph === 2 ? ramp(t, T.brain.start + 0.06, 0.16) : ph === 3 ? 1 : 0;
  const st2 = ph === 3 ? ramp(t, T.sponge.start + 0.05, 0.16) : 0;
  const s1 = screenOf([SX[0], 0.62, 0.4], cam), s2 = screenOf([SX[1], 0.62, 0.4], cam);
  const nerv = Math.sin(t * 22) * 0.006;
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.8} floor={false} light={0.02} ambient={0.05} bg="#2E2B3D">
        <mesh position={[0, 1.6, -0.75]} material={wall}><planeGeometry args={[12, 7]} /></mesh>
        <RBox at={[0, -1.5, 0.6]} size={[12, 3, 2.8]} r={0.02} mat={clay("#5E5570", { rough: 0.6, emissive: "#5E5570", glow: 0.22 })} />
        {[0.4, 0.8, 1.2, 1.6].map((y) => <RBox key={y} at={[0, y, -0.735]} size={[7, 0.014, 0.012]} r={0.004} mat={clay("#B98F5E", { emissive: "#B98F5E", glow: 0.35 })} shadow={false} />)}
        {/* the lamp on its cord swings over the one who is questioned */}
        {dim > 0.02 ? (() => {
          const lx = ph === 1 ? SX[0] : ph === 2 ? lerp(SX[0], SX[1], ramp(t, turn[1] - 0.1, 0.35)) : lerp(SX[1], SX[2], ramp(t, turn[2] - 0.1, 0.35)), y = 2.35, k = r10(dim);
          return (
            <group position={[lx, 0, 0.1]}>
              <Seg a={[0, y + 0.1, 0]} b={[0, y + 3, 0]} r={0.012} mat={clay("#1E1B28", { emissive: "#3A3548", glow: 0.5 })} shadow={false} />
              <mesh position={[0, y, 0]} material={clay("#1E9C8C", { emissive: "#1E9C8C", glow: 0.35 })}><cylinderGeometry args={[0.05, 0.22, 0.2, 28]} /></mesh>
              <Ball at={[0, y - 0.1, 0]} r={[0.12, 0.07, 0.12]} mat={clay("#FFF6D8", { emissive: "#FFEBAE", glow: 1.2 })} shadow={false} />
              <mesh position={[0, (y - 0.1) / 2, 0]} renderOrder={5} material={once(`cone${k}`, () => new THREE.MeshBasicMaterial({ color: "#FFE3A0", transparent: true, opacity: 0.2 * k, blending: THREE.AdditiveBlending, depthWrite: false }))}><cylinderGeometry args={[0.16, 0.74, y - 0.1, 44, 1, true]} /></mesh>
              <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={once(`pool${k}`, () => new THREE.MeshBasicMaterial({ color: "#FFE3A0", transparent: true, opacity: 0.34 * k, depthWrite: false }))}><circleGeometry args={[0.74, 48]} /></mesh>
            </group>
          );
        })() : null}
        {SX.map((x, i) => on[i] > 0.02 ? (
          <React.Fragment key={x}>
            <pointLight position={[x + 0.25, 1.55, 1.7]} intensity={9 * on[i]} distance={3.4} decay={1.3} color="#fff3df" />
            <pointLight position={[x - 0.5, 0.7, 1.2]} intensity={2.4 * on[i]} distance={2} decay={1.2} color="#dfeaff" />
          </React.Fragment>
        ) : null)}
        <group position={[SX[0], 0 + (ph === 1 ? 0.02 * Math.abs(Math.sin(t * 8)) : 0), 0]} rotation={[0, -0.75, 0]}><Car at={[0, 0, 0]} color="#D9534F" scale={0.52} snow={0} /></group>
        <BrainToy at={[SX[1] + (ph === 2 ? nerv : 0), 0, 0]} scale={1.1} pose={ph === 3 ? { face: { eyes: t > T.sponge.start ? 1 : 0.4, smile: 1, look: [0.8, 0] }, arms: [[-0.52, 0.22, 0.14], [0.52, 0.22, 0.14]], hop: 0.05 * Math.abs(Math.sin(t * 7)) } : { face: { eyes: 1, worry: 1, smile: ph === 2 ? -0.7 : 0, look: [ph === 2 ? Math.sin(t * 5) : 0, 0] }, arms: ph === 2 ? [[-0.2, -0.16, 0.34], [0.2, -0.16, 0.34]] : undefined }} />
        <Thief scale={1.08} at={[SX[2] + (ph === 3 ? nerv : 0), 0, 0]} yaw={ph === 3 ? -0.12 : 0} look={ph === 3 ? [Math.sin(t * 4) * 0.9, 0] : [0, 0]} grin={ph === 3 ? 0.4 : 1} loot={ph === 3 ? 0.55 * ramp(t, T.q3 + 0.15, 0.4) : 0} />
      </Studio>
      {ph === 0 ? SX.map((x, i) => <Tag key={x} p={[x, 1.42, 0]} view={cam} on={pop(t, T.who + 0.1 + 0.16 * i)} bg="#FFD43B" size={60}>?</Tag>) : null}
      <Stamp x={s1.x} y={s1.y} on={st1} color="#C2283C" size={ph === 3 ? 50 : 60}>քիչ է</Stamp>
      <Stamp x={s2.x} y={s2.y + 90} on={st2} color="#177A6D" size={54} rot={-8}>անմեղ է</Stamp>
    </>
  );
};

// ---------------------------------------------------------------- Iowa: four lanes in a snowstorm
const NC = 48, LEN = 12 * 5.6; // 14 of 48 cars leave: 29%
const LEAVE = new Set(Array.from({ length: NC }, (_, i) => i).sort((a, b) => random(`cl${a}`) - random(`cl${b}`)).slice(0, 14));
const PAINT = ["#D9534F", "#5B8DBE", "#F2C14E", "#F4F1EC", "#7FB069", "#8A6FC2", "#E98A5B", "#5A6472"];
const LANES = [-6.1, -2.7, 2.7, 6.1];
const Fleet: React.FC<{ t: number; left: (i: number) => number; v?: number }> = ({ t, left, v = 7 }) => {
  const mesh = once("fleet", () => {
    const m = new THREE.InstancedMesh(carGeo("#FFFFFF"), painted(0.4, { env: 0.8, coat: 0.4 }), NC);
    m.frustumCulled = false;
    for (let i = 0; i < NC; i++) m.setColorAt(i, new THREE.Color(PAINT[Math.floor(random(`cp${i}`) * PAINT.length)]));
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  });
  const M = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < NC; i++) {
    const lane = i % 4, dir = lane < 2 ? 1 : -1, off = Math.floor(i / 4) * 5.6 + (lane % 2) * 2.6 + 1.2 * (random(`cj${i}`) - 0.5);
    const u = (((off + t * v) % LEN) + LEN) % LEN, z = dir * (u - LEN / 2), k = left(i) * clamp01(Math.min(u, LEN - u) / 2.5) * 1.35;
    q.setFromEuler(new THREE.Euler(0, dir > 0 ? -RIGHT : RIGHT, 0));
    M.compose(new THREE.Vector3(LANES[lane], 0.02 + (1 - left(i)) * 1.4, z), q, new THREE.Vector3(k, k, k));
    mesh.setMatrixAt(i, M);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} dispose={null} />;
};
const iowaGeo = () => build("iowa", () => {
  const p: Part[] = [-4.4, 4.4].map((x): Part => ({ g: BX(7.8, 0.1, 100), c: "#77747F", at: [x, -0.04, 0] }));
  for (const x of [-4.4, 4.4]) for (let i = 0; i < 24; i++) p.push({ g: BX(0.16, 0.02, 1.7), c: "#F5F1EA", at: [x, 0.02, -48 + i * 4] });
  for (const x of [-8.1, -0.7, 0.7, 8.1]) p.push({ g: BX(0.14, 0.02, 100), c: x * x < 1 ? "#F2C14E" : "#F5F1EA", at: [x, 0.02, 0] });
  // a farm: a red barn with a white roof, a silo; fences
  p.push({ g: BX(6.4, 4.2, 8), c: "#B5392F", at: [-17, 2.1, -13] }, { g: BX(1.9, 2.8, 0.2), c: "#F3ECE2", at: [-17, 1.4, -8.95] }, { g: BX(1.5, 2.5, 0.24), c: "#8E2C25", at: [-17, 1.3, -8.93] }, { g: CY(1.7, 8, 24), c: "#C9CED6", at: [-22, 4, -15] }, { g: SP(1.72), c: "#AEB6C1", at: [-22, 8, -15] });
  const gable = once("gable", () => new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-3.2, 0), new THREE.Vector2(3.2, 0), new THREE.Vector2(0, 2.3)]), { depth: 8, bevelEnabled: false }));
  p.push({ g: gable, c: "#B5392F", at: [-17, 4.2, -17] });
  for (const s of [-1, 1]) p.push({ g: BX(4.5, 0.16, 8.9), c: "#6E4A46", at: [-17 + s * 1.78, 5.42, -13], rot: [0, 0, -s * 0.624] }, { g: BX(4.4, 0.3, 8.7, 0.12), c: SNOW, at: [-17 + s * 1.84, 5.62, -13], rot: [0, 0, -s * 0.624] });
  for (const x of [-11.2, 11.2]) for (let i = 0; i < 20; i++) p.push({ g: BX(0.16, 1.3, 0.16), c: "#8A6A52", at: [x, 0.6, -46 + i * 4.8] });
  for (const x of [-11.2, 11.2]) for (const y of [0.6, 1.05]) p.push({ g: BX(0.08, 0.1, 96), c: "#8A6A52", at: [x, y, 0] });
  return p;
});
const Iowa: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-1.5, 0, 3], h: 27, yaw: 0.5, pitch: 0.62 }, { at: T.yes - 0.2, dur: 4.4, c: [-1, 0, 1], h: 31, yaw: 0.26, pitch: 0.82 }]);
  const order = Array.from(LEAVE);
  let gone = 0;
  const left = (i: number) => { const j = order.indexOf(i); if (j < 0) return 1; const k = ramp(t, T.third - 0.05 + 0.055 * j, 0.35); return 1 - k; };
  for (const i of order) if (left(i) < 0.5) gone += 1;
  return (
    <>
      <Studio view={cam} at={[-1, 0, 0]} area={26} floor={false} light={1.6} ambient={0.95} keyDir={[10, 22, 12]} fog={[-12, 75]} fogColor="#E4EAF1" bg="#E4EAF1">
        <Built g={iowaGeo()} />
        {[-1, 1].map((s) => <mesh key={s} geometry={groundGeo(60, 100, 0.35, "field")} material={clay(SNOW, { rough: 0.95, env: 0.4 })} position={[s * 39.2, 0.12, 0]} receiveShadow />)}
        <mesh geometry={BX(1.3, 0.3, 100, 0.1)} material={clay(SNOW, { rough: 0.95 })} position={[0, 0.05, 0]} receiveShadow />
        <Fleet t={t} left={left} />
        <Flakes t={t} box={[[-26, 0, -20], [24, 24, 26]]} n={330} v={9} wind={0.55} r={0.17} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.yes + 0.35)} bg="#FFD43B" size={54}>Այովա</Tag>
      <Tag x={540} y={400} on={pop(t, T.third + 0.55)} size={76}>{`−${Math.round((gone / NC) * 100)}%`}</Tag>
    </>
  );
};
// by the road: the ruler loses 1.5 steps, the listener hears no difference
const Roadside: React.FC<ShotP> = ({ t, T }) => {
  const lost = 1.5 * ramp(t, T.db - 0.15, 0.7);
  const shrug = ramp(t, T.ear + 0.35, 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0.12, 1.28, 0], h: 2.95, yaw: 0.22, pitch: 0.06 }, { at: T.but - 0.2, dur: 5.5, c: [0.12, 1.3, 0], h: 2.6, yaw: -0.06, pitch: 0.05 }]);
  const base: ToyPose = { head: { yaw: 0.3 * (1 - shrug), roll: 0.12 - 0.26 * shrug + 0.03 * Math.sin(t * 3), pitch: 0 }, face: { eyes: 1, look: [-0.8 * (1 - shrug), 0.3], brow: 0.8 * shrug, smile: lerp(0.1, -0.15, shrug), worry: 0.3 * shrug } };
  const up = 0.05 * shrug;
  const pose: ToyPose = shrug > 0.4 ? { ...base, hip: up * 0.3, arms: [{ to: [-0.44, 1.2 + up, 0.24], pole: [-0.6, -1, -0.3] }, { to: [0.44, 1.2 + up, 0.24], pole: [0.6, -1, -0.3] }] } : listening(base, -1);
  const R: V3 = [0.86, 0.1, 0];
  const n = (i: number): V3 => [R[0] + 0.3, R[1] + R1 - i * STEP, 0.08];
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={3.6} floor={false} light={1.7} ambient={0.92} keyDir={[-4, 9, 8]} fog={[9, 46]} fogColor="#E4EAF1" bg="#E4EAF1">
        <Sky c={SNOWY} />
        <mesh geometry={groundGeo(60, 100, 0.35, "field")} material={clay(SNOW, { rough: 0.95, env: 0.4 })} position={[3, 0.02, -46]} scale={[1, 0.3, 1]} receiveShadow />
        <group position={[0, 0.02, -16]} rotation={[0, RIGHT, 0]}><Fleet t={t} left={(i) => (LEAVE.has(i) ? 0 : 1)} v={6} /></group>
        <RBox at={[0, 0.0, -16]} size={[90, 0.1, 17]} r={0.02} mat={clay("#8B8894", { rough: 0.9 })} />
        <RBox at={[0, -0.02, 0.6]} size={[60, 0.24, 8.5]} r={0.1} mat={clay(SNOW, { rough: 0.95, env: 0.4 })} />
        <Train t={t} path={[[-1.75, 2.25, 0.1], [-0.98, 1.72, 0.1]]} per={0.55} dur={1.0} s={0.62} s1={0.36} from={T.but - 1} />
        <Toy at={[-0.62, 0.1, 0]} yaw={0.12} scale={1.05} look={HERO} pose={pose} onHead={<Hat />} onTorso={<Scarf />} />
        <Ruler at={R} yaw={-0.12} lost={lost} />
        <Flakes t={t} box={[[-3, 0, -3], [3, 4, 1.6]]} n={120} v={1.6} wind={0.45} r={0.022} />
      </Studio>
      {[0, 5, 10].map((i) => <Num key={i} p={n(i)} view={cam} on={1}>{i === 0 ? "0" : `−${i}`}</Num>)}
      <Tag p={[R[0], R[1] + R1 + 0.36, 0]} view={cam} on={pop(t, T.but + 0.2)} size={42}>դեցիբել</Tag>
      <Tag p={[R[0] + 0.0, R[1] + R1 - 1.5 * STEP, 0.1]} view={cam} dx={-205} dy={8} on={pop(t, T.db + 0.45)} bg={SOUND} line={SOUND} ink="#fff" size={54}>−1,5</Tag>
    </>
  );
};

// ---------------------------------------------------------------- Munich: a listening booth
const treeGeo = (snow: boolean) => build(`tree${snow}`, () => [
  stick([0, 0, 0], [0, 0.55, 0], 0.045, 0.03, "#7A5542"),
  ...Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, y = 0.26 + i * 0.03, L = 0.3 - 0.012 * i; return stick([0, y, 0], [Math.cos(a) * L, y + 0.24, Math.sin(a) * L * 0.4], 0.017, 0.007, "#7A5542"); }),
  ...(snow
    ? Array.from({ length: 13 }, (_, i): Part => { const a = i * 2.4, y = 0.29 + i * 0.03, L = 0.3 - 0.012 * i; return stick([Math.cos(a) * L * 0.25, y + 0.05, Math.sin(a) * L * 0.1], [Math.cos(a) * L, y + 0.25, Math.sin(a) * L * 0.4], 0.018, 0.015, "#FFFFFF"); })
    : Array.from({ length: 26 }, (_, i): Part => ({ g: SP(1), c: ["#5FA854", "#7BC063", "#4C9148"][i % 3], at: [(random(`lx${i}`) - 0.5) * 0.52, 0.5 + 0.34 * random(`ly${i}`), (random(`lz${i}`) - 0.5) * 0.16], s: [0.13, 0.11, 0.1] }))),
]);
const foamGeo = () => build("boothfoam", () => Array.from({ length: 8 * 9 }, (_, i): Part => ({ g: CY(0.135, 0.12, 4, 0.004), c: i % 2 ? "#5E5A73" : "#6A6680", at: [((i % 8) - 3.5) * 0.19, 0.24 + Math.floor(i / 8) * 0.2, 0], rot: [Math.PI / 2, Math.PI / 4, 0] })));
const queueGeo = () => build("queue", () => Array.from({ length: 10 }, (_, i): Part => ({ g: SP(1), c: PAINT[(i * 3 + 1) % 8], at: [(i - 4.5) * 0.37, 0.02, 0], s: [0.175, 0.27, 0.15] })));
const Munich: React.FC<ShotP> = ({ t, T }) => {
  const pics = [pop(t, T.summer - 0.45), pop(t, T.winter - 0.5)];
  const cols = [ramp(t, T.summer + 0.05, 0.6), ramp(t, T.winter + 0.05, 0.6)];
  const now = t < T.summer - 0.45 ? 2 : t < T.winter - 0.5 ? 0 : t < T.diff - 0.4 ? 1 : 2; // which picture the goggles show
  const run = (t - T.train + 0.45) / 1.7;
  const beat = (t * 1.6) % 1;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.22, 0.1], h: 2.7, yaw: 0.36, pitch: 0.1 }, { at: T.mun, dur: 1.5, c: [0, 1.26, 0.2], h: 3.3, yaw: 0.12, pitch: 0.1 }, { at: T.summer - 0.75, dur: 0.9, c: [0, 1.74, 0.1], h: 3.95, yaw: 0.05, pitch: 0.05 }, { at: T.winter, dur: 3.2, c: [0, 1.74, 0.1], h: 3.82, yaw: -0.06, pitch: 0.05 }]);
  const PX = 0.79, PY = 2.93, CXX = 1.28, HT = 1.05;
  const wood = clay("#C98F54", { rough: 0.7 });
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={3.6} floor={false} fog={[7, 16]} light={2.0} ambient={0.9} bg="#E3DDF0">
        <RBox at={[0, -0.05, 0.6]} size={[14, 0.1, 8]} r={0.02} mat={clay("#CDB7A6", { rough: 0.7 })} />
        <RBox at={[0, 3.4, -1.75]} size={[14, 7.2, 0.1]} r={0.02} mat={clay("#DDD5EC", { rough: 0.95 })} />
        <RBox at={[0, 0.12, -1.68]} size={[14, 0.24, 0.06]} r={0.02} mat={clay("#F7F3FB", { rough: 0.8 })} />
        {/* the booth: a box lined with foam, open to us */}
        <group position={[0, 0, -0.4]} scale={0.9}>
          <RBox at={[0, 1.14, -0.72]} size={[1.76, 2.28, 0.1]} r={0.03} mat={wood} /><RBox at={[-0.86, 1.14, -0.1]} size={[0.1, 2.28, 1.3]} r={0.03} mat={wood} /><RBox at={[0.86, 1.14, -0.1]} size={[0.1, 2.28, 1.3]} r={0.03} mat={wood} />
          <RBox at={[0, 2.3, -0.1]} size={[1.84, 0.12, 1.36]} r={0.04} mat={wood} /><RBox at={[0, 0.05, -0.1]} size={[1.76, 0.12, 1.3]} r={0.03} mat={wood} />
          <RBox at={[0, 1.14, -0.655]} size={[1.62, 2.16, 0.03]} r={0.01} mat={clay("#4E4A62", { rough: 0.95 })} />
          <Built g={foamGeo()} at={[0, 0.12, -0.6]} mat={painted(0.95)} />
          <RBox at={[0, 0.38, -0.14]} size={[0.44, 0.54, 0.38]} r={0.05} mat={clay("#5B8DBE", { rough: 0.8 })} />
          <Toy at={[0, 0.16, -0.12]} scale={1.1} look={{ top: "#F2A541", hair: "#6B3A2E", style: "short", legs: "#4A5578", logo: false }} pose={{ hip: -0.335, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: [{ to: [-0.12, 0.62, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.12, 0.62, 0.3], pole: [1, -0.4, -0.3] }], head: { yaw: now === 0 ? -0.22 * pics[0] : now === 1 ? 0.22 : 0, pitch: -0.05 }, face: { smile: 0.5 } }} onHead={
            <>
              <RBox at={[0, 0.035, 0.185]} size={[0.31, 0.14, 0.11]} r={0.05} mat={gloss("#2B2530")} /><RBox at={[0, 0.035, 0.243]} size={[0.24, 0.075, 0.01]} r={0.02} mat={clay(["#8FD07A", "#E4F2FD", "#55506A"][now], { emissive: ["#8FD07A", "#DCEFFC", "#000000"][now], glow: now === 2 ? 0 : 0.8 })} shadow={false} />
              <mesh position={[0, 0.02, 0]} material={gloss("#3B3642")} castShadow><torusGeometry args={[0.235, 0.022, 12, 40, Math.PI]} /></mesh>
              {[-1, 1].map((q) => <Ball key={q} at={[q * 0.225, 0.0, 0]} r={[0.05, 0.085, 0.075]} mat={gloss(SOUND)} />)}
              {t > T.train && t < T.diff - 0.3 ? [-1, 1].map((q) => <Arcs key={q} at={[q * (0.38 + 0.08 * beat), 0.0, 0.05]} dir={[q, 0, 0]} s={0.42} k={1 - 0.6 * beat} />) : null}
            </>
          } />
        </group>
        {/* what the goggles show, big: summer on the left, then winter on the right */}
        {[0, 1].map((w) => pics[w] <= 0.02 ? null : (
          <group key={w} position={[(w ? 1 : -1) * PX, PY, -0.7]} scale={1.0 * pics[w] * (now === w ? 1.05 : 1)}>
            <RBox at={[0, 0, 0]} size={[1.3, 1.3, 0.08]} r={0.05} mat={clay(now === w ? "#FFD43B" : "#3B3642", { rough: 0.5 })} />
            <RBox at={[0, 0.03, 0.045]} size={[1.16, 1.1, 0.01]} r={0.004} mat={clay(w ? "#B7D3EA" : "#9FD8F5", { rough: 0.9 })} shadow={false} /><RBox at={[0, -0.41, 0.06]} size={[1.16, 0.34, 0.05]} r={0.02} mat={clay(w ? "#FFFFFF" : "#8CCB6B", { rough: 0.9 })} shadow={false} />
            <Built g={treeGeo(w === 1)} at={[0, -0.36, 0.13]} scale={[1.02, 0.98, 0.7]} mat={painted(0.9)} />
          </group>
        ))}
        {/* how loud they said it was: two equal columns */}
        {[0, 1].map((w) => (
          <group key={w} position={[(w ? 1 : -1) * CXX, 0, -0.35]}>
            <RBox at={[0, 0.12, 0]} size={[0.62, 0.24, 0.5]} r={0.05} mat={clay("#FFFFFF", { rough: 0.6 })} />
            {cols[w] > 0.01 ? <mesh position={[0, 0.24 + (HT * cols[w]) / 2, 0]} scale={[0.4, HT * cols[w], 0.32]} geometry={BX(1, 1, 1)} material={clay(SOUND, { rough: 0.3, coat: 0.6, emissive: SOUND, glow: 0.25 })} castShadow /> : null}
          </group>
        ))}
        {/* the train they all heard */}
        {run > -0.05 && run < 1.1 ? (
          <group position={[lerp(-4.4, 5.6, run), 0.02, 0.8]} scale={0.8}>
            {[0, 1, 2].map((i) => (
              <group key={i} position={[-i * 1.56, 0, 0]}>
                <RBox at={[0, 0.42, 0]} size={[1.5, 0.58, 0.5]} r={i ? 0.09 : 0.2} mat={gloss("#FFFFFF")} /><RBox at={[i ? 0 : -0.14, 0.32, 0]} size={[i ? 1.51 : 1.24, 0.07, 0.515]} r={0.01} mat={clay("#D7263D")} shadow={false} /><RBox at={[i ? 0 : -0.14, 0.53, 0]} size={[i ? 1.4 : 1.06, 0.15, 0.512]} r={0.03} mat={gloss("#2F3A4C")} shadow={false} />
              </group>
            ))}
            <Arcs at={[1.25, 0.65, 0]} dir={[1, 0.25, 0]} s={0.8} /><Arcs at={[-1.2, 1.15, 0]} dir={[0, 1, 0]} s={0.7} /><Arcs at={[-2.9, 1.1, 0]} dir={[-0.3, 1, 0]} s={0.6} />
          </group>
        ) : null}
        {/* ten more wait for their turn */}
        <group position={[0, -0.26 + 0.02 * Math.abs(Math.sin(t * 2.2)), 1.9]}>
          <Built g={queueGeo()} mat={painted(0.8)} />
          {Array.from({ length: 10 }, (_, i) => <MiniHead key={i} at={[(i - 4.5) * 0.37, 0.4, 0]} r={0.155} hair={["#4A3428", "#2C2430", "#8A5A35", "#B98A4E", "#6B3A2E"][i % 5]} color={["#F7CBA6", "#EDB98F", "#FAD8BA"][i % 3]} look={Math.PI + 0.35 * Math.sin(t * 0.9 + i * 1.7)} />)}
        </group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.p11 - 0.05) * (1 - ramp(t, T.diff - 0.35, 0.2))} bg="#FFD43B" size={54}>11 հոգի</Tag>
      <Tag p={[-PX, PY - 0.62, -0.5]} view={cam} on={pop(t, T.summer)} size={36}>ամառ</Tag>
      <Tag p={[PX, PY - 0.62, -0.5]} view={cam} on={pop(t, T.winter + 0.05)} size={36}>ձմեռ</Tag>
      <Tag p={[0, PY + 0.05, -0.4]} view={cam} on={pop(t, T.diff + 0.05)} bg="#FFD43B" size={60}>=</Tag>
      <Tag x={540} y={236} on={pop(t, T.diff - 0.05)} bg="#FFD43B" size={48}>տարբերություն չգտնվեց</Tag>
    </>
  );
};

// ---------------------------------------------------------------- inside the snow
// chains of joined ice grains in a 2 x 2 x 2 cube: about 8% of its volume, the rest is air
const GRAINS = once("grains", () => {
  const out: { p: V3; r: number }[] = [];
  for (let c = 0; c < 15; c++) {
    let p = new THREE.Vector3(...[0, 1, 2].map((i) => (random(`gs${c}|${i}`) - 0.5) * 1.7) as V3);
    let d = new THREE.Vector3(...[0, 1, 2].map((i) => random(`gd${c}|${i}`) - 0.5) as V3).normalize();
    for (let j = 0; j < 14; j++) {
      const r = 0.072 + 0.045 * random(`gr${c}|${j}`);
      if (Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) < 1) out.push({ p: p.toArray() as V3, r });
      d = d.add(new THREE.Vector3(...[0, 1, 2].map((i) => (random(`gt${c}|${j}|${i}`) - 0.5) * 1.1) as V3)).normalize();
      p = p.clone().add(d.clone().multiplyScalar(r * 1.75));
    }
  }
  return out;
});
const MAZE: V3[] = [[-0.15, 1.75, 0.35], [-0.1, 1.05, 0.35], [-0.5, 0.62, 0.45], [-0.05, 0.3, 0.6], [0.5, 0.42, 0.45], [0.55, -0.05, 0.6], [0.05, -0.2, 0.7], [-0.35, -0.45, 0.6], [0.05, -0.72, 0.6]];
const Pores: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.1, 0], h: 3.6, yaw: 0.75, pitch: 0.26 }, { at: T.fresh - 0.3, dur: 3.4, c: [0, 0.02, 0], h: 2.7, yaw: 0.18, pitch: 0.12 }, { at: T.enter - 0.1, dur: 2.6, c: [0, 0.0, 0.3], h: 2.1, yaw: -0.12, pitch: 0.08 }]);
  const shake = (p: V3, i: number): V3 => {
    const k = clamp01((t - T.enter) / Math.max(0.6, T.die - T.enter + 0.4));
    if (k <= 0 || k >= 1) return p;
    const w = curveAt(MAZE, k), d = Math.hypot(w.x - p[0], w.y - p[1], w.z - p[2]);
    const a = 0.02 * Math.exp(-d * d * 5) * (1 - k);
    return [p[0] + a * Math.sin(t * 60 + i), p[1] + a * Math.cos(t * 55 + i), p[2]];
  };
  const span = Math.max(1.0, T.die - T.enter + 0.35);
  const heat = during(t, T.die - 0.1, T.some + 0.1, 0.4);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.2} floor={false} light={2.3} ambient={0.75} bg="#7FB0DC" keyDir={[3, 6, 5]}>
        <Sky c={["#A9CDEB", "#7FB0DC", "#5B93C9"]} />
        <Swarm pts={GRAINS.map((g, i) => ({ p: shake(g.p, i), r: g.r }))} mat={gloss("#FFFFFF", { rough: 0.15, emissive: "#BFE3FA", glow: 0.18 })} />
        {/* the edges of the cube */}
        {[-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [[[a, b, -1], [a, b, 1]], [[a, -1, b], [a, 1, b]], [[-1, a, b], [1, a, b]]] as [V3, V3][])).map(([p, q], i) => <Seg key={i} a={p} b={q} r={0.009} mat={clay("#E9F4FD", { rough: 0.5 })} shadow={false} />)}
        {[0, 1, 2].map((i) => {
          const u = (t - T.enter + 0.45 - i * 0.42) / span;
          if (u <= 0 || u >= 1) return null;
          const p = curveAt(MAZE, u), q = curveAt(MAZE, Math.min(1, u + 0.03));
          return <Arcs key={i} at={p} dir={q.sub(p)} s={lerp(0.85, 0.14, u)} k={clamp01((1 - u) * 1.6)} />;
        })}
        {heat > 0.02 ? <Ball at={[0.05, -0.72, 0.6]} r={0.2 + 0.05 * Math.sin(t * 5)} mat={fade("#FFB35C", 0.5 * heat, { emissive: "#FF9A3D", glow: 0.9 })} shadow={false} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.p90 - 0.05) * (1 - ramp(t, T.enter - 0.1, 0.25))} bg="#FFD43B" size={54}>օդ՝ 90%-ից շատ</Tag>
      <Tag p={[0.72, 0.72, 0.7]} view={cam} on={pop(t, T.fresh + 0.4) * (1 - ramp(t, T.enter, 0.25))} size={38}>սառույց</Tag>
    </>
  );
};
const spikesGeo = () => build("spikes", () => [{ g: BX(1.3, 0.2, 1.0, 0.02), c: "#5B5670", at: [0, 0.1, 0] }, ...Array.from({ length: 7 * 5 }, (_, i): Part => ({ g: CY(0.13, 0.2, 4, 0.006), c: i % 2 ? "#68637F" : "#5B5670", at: [((i % 7) - 3) * 0.183, 0.29, (Math.floor(i / 7) - 2) * 0.19], rot: [0, Math.PI / 4, 0] }))]);
// 5 cm of snow and 5 cm of studio foam: the same sound goes into both and stays there
const Slabs: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.7, 0.78, 0], h: 2.7, yaw: 0.3, pitch: 0.22 }, { at: T.some, dur: 2.0, c: [-0.62, 0.72, 0], h: 2.5, yaw: 0.12, pitch: 0.2 }, { at: T.foam - 0.75, dur: 1.0, c: [0.06, 0.8, 0], h: 3.75, yaw: 0.02, pitch: 0.19 }, { at: T.foam + 0.3, dur: 2.2, c: [0.06, 0.78, 0], h: 3.42, yaw: -0.08, pitch: 0.17 }]);
  const rain = (x: number, t0: number) => (
    <>
      {[0, 1, 2, 3].map((i) => {
        const per = 1.05, n = Math.floor((t - t0) / per) - i;
        if (n < 0) return null;
        const u = (t - t0 - n * per) / 0.95;
        if (u < 0 || u > 1.5) return null;
        if (u <= 1) return <Arcs key={n} at={[x, lerp(2.15, 0.62, u), 0.1]} dir={[0, -1, 0]} s={0.95} k={clamp01(u * 5) * clamp01((1 - u) * 6)} />;
        return <Arcs key={n} at={[x + 0.1, lerp(0.7, 1.05, (u - 1) / 0.5), 0.1]} dir={[0.2, 1, 0]} s={0.15} k={clamp01((1.5 - u) * 3)} />;
      })}
    </>
  );
  const foamIn = pop(t, T.foam - 0.35);
  const lumps = Array.from({ length: 34 }, (_, i) => ({ p: [(random(`sx${i}`) - 0.5) * 1.2, 0.36 + 0.03 * random(`sy${i}`), (random(`sz${i}`) - 0.5) * 0.9] as V3, r: 0.05 + 0.05 * random(`sr${i}`) }));
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={2.4} floor={false} light={2.5} ambient={0.66} bg="#8DB6DA" keyDir={[-3.4, 5.6, 3.6]}>
        <Sky c={["#B4D2EA", "#8DB6DA", "#6C9CCB"]} />
        <RBox at={[0, -0.42, 0]} size={[9, 0.6, 4]} r={0.05} mat={clay("#5F86AE", { rough: 0.8 })} />
        <RBox at={[0, -0.06, 0]} size={[3.5, 0.12, 1.5]} r={0.04} mat={clay("#C98F54", { rough: 0.6 })} />
        <group position={[-0.8, 0, 0]}>
          <RBox at={[0, 0.2, 0]} size={[1.3, 0.38, 1.0]} r={0.07} mat={clay("#FBFDFF", { rough: 0.95 })} />
          <Swarm pts={lumps} mat={clay("#FBFDFF", { rough: 0.95 })} />
        </group>
        {rain(-0.8, T.some - 0.9)}
        {foamIn > 0.02 ? (
          <group position={[0.8, 0, 0]} scale={foamIn}>
            <Built g={spikesGeo()} mat={painted(0.95)} />
          </group>
        ) : null}
        {foamIn > 0.6 ? rain(0.8, T.some - 0.9 + 1.05 * Math.ceil((T.foam - 0.3 - T.some + 0.9) / 1.05)) : null}
        {/* the thickness */}
        <Seg a={[-1.56, 0.02, 0.5]} b={[-1.56, 0.39, 0.5]} r={0.014} mat={clay("#2B2530")} />
        {[0.02, 0.39].map((y) => <Seg key={y} a={[-1.62, y, 0.5]} b={[-1.5, y, 0.5]} r={0.014} mat={clay("#2B2530")} />)}
        {/* a studio microphone */}
        {foamIn > 0.02 ? (
          <group position={[1.62, 0, 0.1]} scale={foamIn}>
            <Seg a={[0, 0, 0]} b={[0, 0.85, 0]} r={0.018} mat={metal("#7D838D")} /><Seg a={[0, 0.98, 0]} b={[0, 1.2, 0]} r={0.085} mat={metal("#B9C0C9", { rough: 0.45 })} /><RBox at={[0, 0.96, 0]} size={[0.19, 0.12, 0.19]} r={0.05} mat={clay("#2B2530")} />
          </group>
        ) : null}
      </Studio>
      <Tag p={[-1.56, 0.39, 0.5]} view={cam} dx={10} dy={-58} on={pop(t, T.some + 0.75)} size={42}>5 սմ</Tag>
      <Tag p={[-0.7, 0.0, 0.8]} view={cam} dy={40} on={pop(t, T.some + 0.3)} bg="#FFD43B" size={46}>ձյուն</Tag>
      <Tag p={[0.85, 0.0, 0.8]} view={cam} dy={40} on={pop(t, T.foam)} bg="#FFD43B" size={46}>սպունգ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the Alps
const hillY = (x: number, z: number) => {
  const far = clamp01((x - 3.2) / 6), back = clamp01((-z - 4.5) / 9), left = clamp01((-x - 5) / 6);
  const s = (k: number) => k * k * (3 - 2 * k);
  return 6.6 * s(far) * (1 - 0.25 * Math.sin(z * 0.3)) * (1 - 0.9 * s(clamp01((z - 1) / 6))) + 6.2 * s(back) * (0.75 + 0.3 * Math.sin(x * 0.42 + 1)) + 4.5 * s(left) + 0.06 * Math.sin(x * 1.7 + z) + 0.05 * Math.sin(z * 2.3 - x * 0.8);
};
const alpGeo = (snow: boolean) => once(`alp${snow}`, () => {
  const g = new THREE.PlaneGeometry(56, 44, 168, 132).rotateX(-Math.PI / 2).translate(2, 0, 0);
  const P = g.attributes.position, cols: number[] = [], w = new THREE.Color();
  const A = new THREE.Color(snow ? "#F6FAFD" : "#8DC465"), B = new THREE.Color(snow ? "#E3EDF6" : "#6FAE57"), R = new THREE.Color(snow ? "#D5E2EF" : "#A9A39A");
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), y = hillY(x, z);
    P.setY(i, y);
    w.copy(A).lerp(B, 0.5 + 0.5 * Math.sin(x * 1.1 + 2 * Math.sin(z * 0.8)));
    if (y > 5.4 + 0.5 * Math.sin(x * 2)) w.lerp(R, clamp01((y - 5) / 1.5));
    cols.push(w.r, w.g, w.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
});
const FIRS = once("firs", () => Array.from({ length: 190 }, (_, i) => ({ x: -9 + 24 * random(`ax${i}`), z: -15 + 17.5 * random(`az${i}`), s: 0.75 + 0.6 * random(`as${i}`), i })).filter(({ x, z }) => { const y = hillY(x, z); return y > 0.75 && y < 6.2 && !(x > 3.3 && x < 6.3 && z > -2.6) && z < 2; }));
const firsGeo = () => build("firs", () => FIRS.flatMap(({ x, z, s, i }): Part[] => { const y = hillY(x, z), c = ["#2F6B46", "#3B7D4F", "#28603F"][i % 3]; return [{ g: CY(0.42, 0.8, 8, 0.12), c, at: [x, y + 0.5 * s, z], s: [s, s, s] }, { g: CY(0.32, 0.8, 8, 0.01), c, at: [x, y + 1.0 * s, z], s: [s, s, s] }]; }));
const firCaps = () => build("fircaps", () => FIRS.flatMap(({ x, z, s }): Part[] => { const y = hillY(x, z); return [{ g: CY(0.36, 0.5, 8, 0.1), c: SNOW, at: [x, y + 0.7 * s, z], s: [s, s, s] }, { g: CY(0.27, 0.62, 8, 0.01), c: SNOW, at: [x, y + 1.14 * s, z], s: [s, s, s] }]; }), true);
const Rifleman: React.FC<{ at: V3; t: number; fire: number; i: number; cold: number }> = ({ at, t, fire, i, cold }) => {
  const kick = Math.exp(-Math.max(0, t - fire) * 7) * (t > fire ? 1 : 0);
  const green = clay(["#4F7350", "#6B5B4A", "#44657A"][i], { rough: 0.9 });
  // the old gun points at the sky, away from everybody
  const A: V3 = [0.1, 1.12 - 0.02 * kick, 0.2], d: V3 = [0.16, 0.86, 0.5];
  const P = (k: number): V3 => [A[0] + d[0] * k, A[1] + d[1] * k, A[2] + d[2] * k - 0.06 * kick];
  return (
    <Toy at={at} yaw={0.95 + 0.12 * i} look={{ top: "#F7F3EA", legs: "#8A6242", shoes: "#4A3A32", hair: "#D9D9DE", style: "short", logo: false }}
      pose={{ lean: -0.03 - 0.08 * kick, side: 0.02 * Math.sin(t * 1.5 + i), arms: [{ to: P(0.4), pole: [-1, -0.6, 0.2] }, { to: P(0.03), pole: [1, -0.8, -0.2] }], head: { pitch: -0.12, yaw: 0.1 }, face: { eyes: t > fire - 0.1 && t < fire + 0.35 ? 0.1 : 1, smile: 0.5, look: [0.3, 0.5], blush: 0.6 + 0.3 * cold } }}
      onTorso={<group scale={[1.045, 1, 0.82]}><mesh geometry={once("vest", () => new THREE.CylinderGeometry(0.178, 0.168, 0.4, 28, 1, true, 0.42, Math.PI * 2 - 0.84))} material={green} position={[0, 0.24, 0]} castShadow /></group>}
      onHead={
        <>
          <mesh position={[0, 0.115, -0.01]} rotation={[-0.1, 0, 0]} material={clay("#3E5B40", { rough: 0.95 })} castShadow><cylinderGeometry args={[0.29, 0.3, 0.025, 32]} /></mesh>
          <Lathe at={[0, 0.12, -0.012]} name="alphat" pts={[[0.215, 0], [0.205, 0.08], [0.17, 0.17], [0.1, 0.195], [0, 0.185]]} mat={clay("#3E5B40", { rough: 0.95 })} />
          <mesh position={[0, 0.145, -0.012]} rotation={[Math.PI / 2, 0, 0]} material={clay("#C9A24A", { rough: 0.7 })}><torusGeometry args={[0.212, 0.012, 8, 36]} /></mesh>
          <Seg a={[0.2, 0.16, -0.04]} b={[0.27, 0.42, -0.12]} r={0.022} mat={clay("#FFFFFF", { rough: 0.95 })} />
          {[-1, 1].map((s) => <Seg key={s} a={[s * 0.012, -0.05, 0.208]} b={[s * 0.09, -0.075, 0.178]} r={0.02} mat={clay("#EDEDF0", { rough: 0.95 })} shadow={false} />)}
        </>
      }>
      <Seg a={P(-0.28)} b={P(0.42)} r={0.036} mat={clay("#7A4A2C", { rough: 0.5, coat: 0.4 })} /><Seg a={P(0.1)} b={P(1.0)} r={0.017} mat={metal("#6B727D")} /><Ball at={P(0.1)} r={0.035} mat={metal("#C9A24A")} />
      {t > fire && t < fire + 0.9 ? (() => { const k = (t - fire) / 0.9; return <>{[0, 1, 2].map((q) => <Ball key={q} at={[P(1.05 + 0.25 * k)[0] + 0.1 * (q - 1) * k, P(1.05 + 0.3 * k)[1] + 0.12 * k + 0.05 * q * k, P(1.05)[2] + 0.1 * k]} r={0.05 + 0.13 * k} mat={fade("#F4F1EC", 0.8 * (1 - k), { rough: 1 })} shadow={false} />)}</>; })() : null}
    </Toy>
  );
};
// how the level at the microphone falls after the shot (dB above the calm), shaped after figure 4 of the paper
const heard = (dt: number, snow: boolean) => (dt < 0 ? 0 : (snow ? 45 : 47) * Math.exp(-dt / (snow ? 0.5 : 0.62)) + (snow ? 0 : 11.5 * Math.exp(-Math.pow((dt - 1.6) / 0.2, 2))));
const TW = 330, TH = 170;
const curve = (snow: boolean, upto: number) => { let s = ""; for (let i = 0; i <= 90; i++) { const dt = -0.35 + (i / 90) * 3.2; if (dt > upto) break; s += `${i ? "L" : "M"}${((dt + 0.35) / 3.2) * TW},${TH - 14 - (heard(dt, snow) / 50) * (TH - 34)}`; } return s; };
const Trace: React.FC<{ x: number; y: number; on: number; title: string; snow: boolean; dt: number; ghost: number; hi?: number }> = ({ x, y, on, title, snow, dt, ghost, hi = 0 }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x, top: y, width: TW + 36, transform: `translate(-50%,0) scale(${Math.min(1, on)})`, transformOrigin: "50% 0", background: "#FFFFFFF2", border: "5px solid #2E2933", borderRadius: 24, padding: "8px 13px 10px", boxSizing: "border-box", height: TH + 74 }}>
    <div style={{ fontFamily: FONT, fontWeight: 850, fontSize: 32, color: "#2E2933", textAlign: "center", lineHeight: 1.25 }}>{title}</div>
    <svg width={TW} height={TH} style={{ display: "block", overflow: "visible" }}>
      <line x1={0} x2={TW} y1={TH - 13} y2={TH - 13} stroke="#CFC7D6" strokeWidth={4} />
      {snow ? <line x1={0} x2={TW} y1={TH - 14 - (47 / 50) * (TH - 34)} y2={TH - 14 - (47 / 50) * (TH - 34)} stroke="#8B8494" strokeWidth={3.5} strokeDasharray="9 8" opacity={hi} /> : null}
      {ghost > 0.01 ? <ellipse cx={((1.6 + 0.35) / 3.2) * TW} cy={TH - 34} rx={42} ry={33} fill={snow ? "none" : "#FFD43B"} fillOpacity={0.55} stroke={snow ? "#C2283C" : "#E0AE00"} strokeWidth={5} strokeDasharray={snow ? "10 8" : "0"} opacity={ghost} /> : null}
      <path d={curve(snow, dt)} fill="none" stroke={SOUND} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  </div>
);
const Alps: React.FC<ShotP> = ({ t, T }) => {
  const F1 = Math.min(T.fire, T.then - 1.75), F2 = T.white + 0.12;
  const snow = ramp(t, T.then - 0.05, 0.7, (x) => x * x * (3 - 2 * x));
  const S: V3 = [-0.55, 2.35, 0.55], W: V3 = [4.2, 2.2, -0.5];
  const fly = (F: number, back: boolean) => [0, 0.16].map((o, i) => {
    const u = (t - F - o) / 0.8;
    if (u < 0 || u > 2 || (!back && u > 1)) return null;
    const out = u <= 1, p = mix3(S, W, out ? u : 2 - u), d = vec(W).sub(vec(S)).multiplyScalar(out ? 1 : -1);
    return <Arcs key={i} at={p} dir={d} s={out ? 1.35 - 0.25 * u : 1.1 - 0.35 * (u - 1)} k={(i ? 0.6 : 1) * clamp01(u * 8) * clamp01((2 - u) * 8)} />;
  });
  const thief = pop(t, F2 + 0.25), got = ramp(t, F2 + 0.72, 0.35);
  const cam = shotAt(t, [{ at: 0, c: [0.8, 2.15, 0], h: 7.1, yaw: 0.2, pitch: 0.09 }, { at: T.guns.start - 0.1, dur: 4.2, c: [0.95, 2.1, 0], h: 6.65, yaw: 0.02, pitch: 0.09 }, { at: Math.max(T.echo - 0.35, F2 + 1.2), dur: 0.9, c: [3.95, 2.45, -0.3], h: 4.2, yaw: 0.06, pitch: 0.09 }, { at: T.gone + 0.6, dur: 3, c: [4.0, 2.4, -0.3], h: 3.8, yaw: 0.0, pitch: 0.09 }]);
  return (
    <>
      <Studio view={cam} at={[1.5, 1, -1]} area={8} floor={false} light={2.0} ambient={0.92} keyDir={[-7, 14, 12]} fog={[12, 46]} fogColor={snow > 0.5 ? "#E4ECF5" : "#DCEBF5"}>
        <Sky c={DAY} to={SNOWY} k={snow} />
        {snow < 0.99 ? <mesh geometry={alpGeo(false)} material={painted(0.95)} receiveShadow /> : null}
        {snow > 0.01 ? <mesh geometry={alpGeo(true)} material={painted(0.95, { env: 0.4 })} position={[0, lerp(-0.5, 0.07, snow), 0]} receiveShadow castShadow /> : null}
        <Built g={firsGeo()} />
        {snow > 0.02 ? <Built g={firCaps()} gone={1 - snow} mat={painted(0.95)} /> : null}
        {[0, 1, 2].map((i) => <Rifleman key={i} i={i} t={t} at={[-2.5 + 0.92 * i, 0.06 + 0.06 * snow, 0.55 - 0.32 * (i % 2)]} fire={(t < T.then ? F1 : F2) + 0.05 * i} cold={snow} />)}
        {/* the microphone */}
        <group position={[1.15, 0.02, 0.75]}>
          {[0, 2.1, 4.2].map((a) => <Seg key={a} a={[0, 0.5, 0]} b={[0.32 * Math.cos(a), 0.05, 0.32 * Math.sin(a)]} r={0.016} mat={clay("#2B2530")} />)}
          <Seg a={[0, 0.45, 0]} b={[0, 1.35, 0]} r={0.018} mat={metal("#7D838D")} /><Ball at={[0, 1.47, 0]} r={0.12} mat={clay("#3B3642", { rough: 0.95 })} />
        </group>
        {t < T.then + 0.3 ? fly(F1, true) : fly(F2, false)}
        {snow > 0.9 && thief > 0.02 ? <Thief at={[4.3, hillY(4.3, -0.3) - 1.5 * (1 - Math.min(1, thief)), -0.3]} yaw={-0.25} scale={1.55} sack={got > 0.5 ? "back" : "open"} loot={got} grin={1} look={[-0.8, 0]} wig={0.05 * Math.sin(t * 6)} /> : null}
        {snow > 0.3 ? <Flakes t={t} box={[[-4, 0, -4], [8, 7, 3]]} n={110} r={0.034} k={snow} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.guns.start + 0.15)} bg="#FFD43B" size={50}>Ալպեր</Tag>
      <Trace x={315} y={318} on={pop(t, F1 - 0.3)} title="առանց ձյան" snow={false} dt={t - F1} ghost={ramp(t, F1 + 1.5, 0.3)} />
      <Trace x={765} y={318} on={pop(t, T.then - 0.05)} title="ձյունով" snow dt={t - F2} ghost={ramp(t, T.echo, 0.3)} hi={ramp(t, T.weak, 0.3)} />
      <Tag x={315} y={575} on={pop(t, F1 + 1.55) * (1 - ramp(t, T.weak, 0.2)) + pop(t, T.echo - 0.1)} size={34}>արձագանք</Tag>
      <Tag x={700} y={575} on={pop(t, T.bit - 0.1) * (1 - ramp(t, T.echo - 0.15, 0.2))} bg={SOUND} line={SOUND} ink="#fff" size={40}>−2 դԲ</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the street again: two ways to the ear
const GX = -1.72; // where the second way touches the ground
const EAR: V3 = [0.46, 1.86, 0.3], ENG: V3 = [-2.72, 0.95, 0.3], HERO_X = 0.78, CAR_X = -4.15;
const MOUNT = { at: [-9.0, 6.2, -62] as V3, s: 0.3 };
const heroOut = (pose: ToyPose, extra: { at?: V3; yaw?: number; scale?: number } = {}) => <Toy at={extra.at ?? [HERO_X, 0.14, 0.3]} yaw={extra.yaw ?? -0.55} scale={extra.scale ?? 1.12} look={HERO} pose={pose} onHead={<Hat />} onTorso={<Scarf />} />;
const TwoWays: React.FC<ShotP> = ({ t, T }) => {
  const snow = ramp(t, T.snows - 0.25, 1.0, (x) => x * x * (3 - 2 * x));
  const muted = ramp(t, T.mute - 0.35, 0.5);
  const cam = shotAt(t, [{ at: 0, c: [-1.9, 1.75, 0], h: 5.9, yaw: 0.16, pitch: 0.08 }, { at: T.street.start - 0.1, dur: 6.5, c: [-1.85, 1.42, 0], h: 5.1, yaw: -0.04, pitch: 0.07 }]);
  const y0 = lerp(0.03, 0.26, snow);
  const way2: V3[] = [ENG, [GX, y0, 0.3], EAR];
  const base: ToyPose = { head: { yaw: -0.3, roll: 0.1 }, face: { eyes: 1, look: [-0.6, 0], smile: muted > 0.5 ? 0.8 : 0.4, brow: 0.5 } };
  return (
    <>
      <Studio view={cam} at={[-2, 1.2, -1]} area={7} floor={false} light={1.95} ambient={0.92} keyDir={[7, 15, 11]} fog={[14, 80]} fogColor="#E9EDF3">
        <Sky c={DAY} to={SNOWY} k={snow} />
        <Ararat {...MOUNT} />
        <Street snow={snow} lit={0.25} parked={false} />
        <Car at={[CAR_X, 0.02 + 0.1 * snow, 0.3]} color="#D9534F" snow={snow} />
        <Dash path={[ENG, EAR]} k={ramp(t, T.two, 0.6)} />
        <Dash path={way2} k={ramp(t, T.two + 0.3, 0.8)} on={1 - 0.75 * muted} color={muted > 0.5 ? "#8B8494" : SOUND} />
        <Train t={t} path={[ENG, EAR]} from={T.two - 0.2} per={0.75} dur={1.35} s={0.78} s1={0.62} />
        <Train t={t} path={way2} from={T.ground - 0.35} per={0.75} dur={1.5} s={0.78} s1={0.55} until={muted > 0.3 ? 0.42 : 1} />
        {muted > 0.3 ? [0, 1, 2, 3, 4].map((i) => { const u = (t * 1.33 + i * 0.2) % 1; return <Ball key={i} at={[GX + (i - 2) * 0.14 * (0.4 + u), y0 + 0.05 + 0.4 * u * (1 - u) * 2, 0.32]} r={0.05 * (1 - u)} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.3 })} shadow={false} />; }) : null}
        {heroOut(listening(base, 1), { at: [HERO_X, 0.02 + 0.16 * snow, 0.3] })}
        <Flakes t={t} box={[[-7, 0, -3], [3, 6.6, 3.6]]} n={170} v={1.0} r={0.036} k={snow * 1.3} />
      </Studio>
      <Tag p={mix3(ENG, EAR, 0.42)} view={cam} dy={-78} on={pop(t, T.direct - 0.05)} bg="#FFD43B" size={46}>ուղիղ</Tag>
      <Tag p={[GX + 0.1, 0.05, 0.3]} view={cam} dy={72} on={pop(t, T.ground - 0.05) * (1 - muted)} bg="#FFD43B" size={46}>գետնից</Tag>
      <Stamp x={screenOf([GX + 0.1, 0.05, 0.3], cam).x} y={screenOf([GX + 0.1, 0.05, 0.3], cam).y + 72} on={ramp(t, T.mute + 0.05, 0.18)} color="#C2283C" size={46} rot={-6}>խլացված է</Stamp>
    </>
  );
};
// down the street: the car is 40 m away (to scale); the ruler sinks by 5 to 10 steps; then a wall stands between them
const Forty: React.FC<ShotP> = ({ t, T }) => {
  const HX = 22, CX = HX - 40, CZ = 0.5;
  const lost = t < T.five - 0.2 ? 0 : 7.5 * ramp(t, T.five - 0.2, 0.8) + 2.4 * Math.sin((t - T.five) * 2.4) * ramp(t, T.five + 0.4, 0.6);
  const wall = ramp(t, T.wall - 0.25, 0.6);
  const cam = shotAt(t, [{ at: 0, c: [HX, 1.7, 0.5], h: 4.1, yaw: 1.63, pitch: 0.1, fov: 36 }, { at: T.calc - 0.1, dur: 6, c: [HX, 1.6, 0.5], h: 3.6, yaw: 1.575, pitch: 0.085, fov: 36 }]);
  const base: ToyPose = { head: { yaw: 0.3, roll: 0.08 }, face: { eyes: 1, look: [0.7, 0.1], smile: 0.6, brow: 0.6 } };
  const R: V3 = [HX, 0.2, 1.68];
  const n = (i: number): V3 => [R[0] + 0.1, R[1] + R1 - i * STEP, R[2] - 0.3];
  const run = ramp(t, T.m40 - 0.35, 0.8, (x) => x);
  return (
    <>
      <Studio view={cam} at={[HX - 4, 1.2, 0]} area={10} floor={false} light={1.8} ambient={0.88} keyDir={[9, 15, 9]} fog={[10, 110]} fogColor="#E1E9F3">
        <Sky c={DAY} to={SNOWY} k={0.5} />
        <Ararat at={[-78, 0.6, 9.5]} s={0.5} yaw={RIGHT} />
        <Street snow={1} lit={0.7} rows={[0, -28]} parked={false} opposite />
        <group position={[20.4, 0, 0]}><Built g={housesGeo()} at={[0, 0, 0]} /><Built g={capsGeo()} gone={0} mat={painted(0.95)} /><Built g={glassGeo(true)} mat={painted(0.2, { tint: "#FFC46B", emissive: "#FFB84D", glow: 0.8 })} /><Built g={glassGeo(false)} mat={painted(0.15, { tint: "#8AA5BC", env: 1 })} /></group>
        <mesh geometry={groundGeo(28, 11, 0.05, "street")} material={snowMat(0, 0)} position={[28, 0.225, 1.95]} receiveShadow />
        <Car at={[CX, 0.14, CZ]} color="#D9534F" snow={1} scale={1.35} />
        <Car at={[7, 0.12, -1.0]} color="#5B8DBE" snow={1} />
        {/* the 40 metres, measured on the snow */}
        <Swarm max={41} shadow={false} mat={clay("#6B6577", { rough: 0.8 })} pts={Array.from({ length: 41 }, (_, i) => ({ p: [CX + 2.2 + (HX - CX - 2.6) * (i / 40), 0.3, CZ] as V3, r: i / 40 <= run ? 0.045 : 0 }))} />
        {/* the sound comes up the street; its arcs are turned to us, or they would be seen edge on */}
        {[0, 1, 2, 3].map((i) => {
          const per = 0.8, k = Math.floor(t / per) - i, u = (t - k * per) / 2.2;
          if (u < 0 || u >= (wall > 0.5 ? 0.45 : 1)) return null;
          const e = 1 - Math.pow(1 - u, 1.6);
          return <Arcs key={k} at={[lerp(CX + 5, HX - 0.6, e), lerp(1.35, 1.72, e), lerp(CZ - 1.5, 0.02, e)]} dir={[0, lerp(0.5, 0.02, e), -1]} face={[1, 0.08, 0]} s={lerp(2.0, 0.6, e)} k={clamp01(u * 8) * clamp01(((wall > 0.5 ? 0.45 : 1) - u) * 8)} />;
        })}
        {wall > 0.02 ? (
          <group position={[HX - 18, lerp(-4.6, 0, wall), 1.0]}>
            {[-3, -2, -1, 0, 1, 2, 3].map((i) => <RBox key={i} at={[0, 1.95, i * 1.32]} size={[0.24, 3.9, 1.26]} r={0.05} mat={clay(i % 2 ? "#6E98A8" : "#86AFBD", { opacity: 0.86, rough: 0.5 })} />)}
            {[-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((i) => <RBox key={i} at={[0.06, 2.0, i * 1.32]} size={[0.3, 4.0, 0.12]} r={0.03} mat={clay("#4F7482", { rough: 0.6 })} />)}
            <RBox at={[0, 4.05, 0]} size={[0.44, 0.22, 9.5]} r={0.09} mat={clay(SNOW, { rough: 0.95 })} />
          </group>
        ) : null}
        {heroOut(listening(base, 1), { at: [HX, 0.2, -0.62], yaw: 1.25, scale: 1.08 })}
        <Ruler at={R} yaw={1.5} lost={lost} band={ramp(t, T.five - 0.1, 0.4)} mark={ramp(t, T.five + 0.8, 0.3)} />
        <Flakes t={t} box={[[HX - 12, 0, -3], [HX + 5, 5, 4]]} n={150} v={0.8} r={0.024} />
      </Studio>
      {[0, 5, 10].map((i) => <Num key={i} p={n(i)} view={cam} on={1} size={36}>{i === 0 ? "0" : `−${i}`}</Num>)}
      <Tag p={[CX, 1.95, CZ]} view={cam} dy={-58} on={pop(t, T.m40 - 0.05) * (1 - wall)} bg="#FFD43B" size={50}>40 մ</Tag>
      <Tag p={[R[0], R[1] + R1 + 0.3, R[2]]} view={cam} on={pop(t, T.calc)} size={38}>դեցիբել</Tag>
      <Tag x={540} y={236} on={pop(t, T.five)} bg={SOUND} line={SOUND} ink="#fff" size={48}>5-ից 10 դեցիբելով ցածր</Tag>
    </>
  );
};

// the same street: sun, night, a blue crust; the second way opens again
const Crust: React.FC<ShotP> = ({ t, T }) => {
  const wet = ramp(t, T.melt - 0.8, 0.8), night = ramp(t, T.freeze - 0.75, 0.8), crust = ramp(t, T.freeze - 0.1, 0.8);
  const back = t > T.again - 0.35;
  const cam = shotAt(t, [{ at: 0, c: [-1.85, 1.7, 0], h: 5.5, yaw: -0.16, pitch: 0.15 }, { at: T.ice.start, dur: 3.4, c: [-1.85, 1.4, 0], h: 5.1, yaw: 0.03, pitch: 0.2 }, { at: T.flat - 0.2, dur: 3.6, c: [-1.8, 1.3, 0], h: 4.9, yaw: 0.1, pitch: 0.23 }]);
  const way2: V3[] = [ENG, [GX, 0.22, 0.3], EAR];
  const slip = back ? 0 : during(t, T.flat - 0.35, T.again - 0.25, 0.25);
  const w = Math.sin(t * 11) * slip;
  const base: ToyPose = { side: 0.2 * w, lean: 0.12 * Math.cos(t * 9) * slip, hip: -0.06 * slip, feet: slip > 0.05 ? [{ p: [-0.12 - 0.1 * w, 0, 0.12 * w] }, { p: [0.12 - 0.1 * w, 0.02, -0.16 * w] }] : undefined, head: { yaw: -0.3 * (1 - slip), roll: 0.08 },
    face: slip > 0.3 ? { eyes: 1, open: 0.7, worry: 1, brow: 1, smile: -1 } : { eyes: 1, look: [-0.6, 0], worry: back ? 0.5 : 0, smile: back ? -0.4 : 0.6, brow: 0.4 } };
  const pose: ToyPose = slip > 0.05 ? { ...base, arms: [{ to: [-0.5, 1.35 + 0.18 * w, 0.1], pole: [-0.3, -1, 0] }, { to: [0.5, 1.35 - 0.18 * w, 0.1], pole: [0.3, -1, 0] }] } : listening(base, 1);
  const sun = 1 - night;
  return (
    <>
      <Studio view={cam} at={[-2, 1.2, -1]} area={7} floor={false} light={lerp(2.3, 0.75, night)} ambient={lerp(0.95, 0.5, night)} keyDir={[7 - 12 * wet * sun, 15, 9]} keyColor={night > 0.5 ? "#a9c1ff" : "#fff0cf"} fog={[14, 80]} fogColor={hexMix("#EAF0F6", "#5A5F98", night)}>
        <Sky c={DAY} to={NIGHT} k={night} />
        <Ararat {...MOUNT} k={1 - 0.75 * night} />
        <Street snow={1} wet={wet * (1 - crust)} crust={crust} lit={0.2 + 0.8 * night} parked={false} />
        <Car at={[CAR_X, 0.1, 0.3]} color="#D9534F" snow={1} mat={capMat(crust, wet * (1 - crust))} />
        {/* the sun goes over, the moon comes */}
        <Ball at={[lerp(-4.6, 6.8, clamp01((t - T.ice.start) / Math.max(1, T.freeze - 0.4 - T.ice.start))), lerp(6.2, 5.6, night) - 3.4 * night, -9]} r={0.62} mat={clay("#FFD43B", { emissive: "#FFC21A", glow: 1 })} shadow={false} />
        {night > 0.05 ? <Ball at={[3.9, lerp(3.4, 6.15, night), -9]} r={0.5} mat={clay("#FFF6DC", { emissive: "#FFF1C9", glow: 0.9 })} shadow={false} /> : null}
        {night > 0.3 ? <><pointLight position={[-0.1, 2.7, -1.0]} intensity={7 * night} distance={7} decay={1.4} color="#ffd9a0" /><pointLight position={[-1.7, 3.0, 4.2]} intensity={5 * night} distance={9} decay={1.2} color="#cfe0ff" /></> : null}
        {/* the ice carries the light of windows, lamp and moon; fresh snow never does */}
        {LIT.filter((q) => q.x > -9 && q.x < 5).map((q, i) => <Streak key={i} at={[q.x, 0.31 + 0.002 * i, q.f ? 1.9 : 0.35]} w={q.f ? 0.95 : 1.15} d={q.f ? 3.4 : 3.2} color="#FF9A3C" k={0.7 * crust * night} />)}
        <Streak at={[-0.1, 0.33, 0.9]} w={0.7} d={4.6} color="#FFE2A6" k={0.8 * crust * night} />
        <Streak at={[-3.4, 0.335, 1.6]} w={1.5} d={5} color="#9CCBF2" k={0.6 * crust} />
        <Streak at={[-1.2, 0.325, 1.6]} w={5} d={5} color="#FFF1CF" k={0.3 * wet * (1 - night)} />
        {crust > 0.3 ? <Swarm max={16} shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} pts={Array.from({ length: 16 }, (_, i) => ({ p: [-5.5 + 7.6 * random(`gx${i}`), 0.3, -1 + 4 * random(`gz${i}`)] as V3, r: 0.034 * crust * Math.pow(Math.max(0, Math.sin(t * 2.6 + i * 2.1)), 6) }))} /> : null}
        {/* drops from the balcony while it melts */}
        {wet > 0.2 && night < 0.6 ? Array.from({ length: 16 }, (_, i) => { const u = (t * 1.2 + random(`dr${i}`)) % 1; return <Ball key={i} at={[-6.4 + 9 * random(`dx${i}`), 4.8 * (1 - u * u) + 0.2, -3.0]} r={[0.03, 0.055, 0.03]} mat={gloss("#7CC8F0")} shadow={false} />; }) : null}
        {back ? <><Dash path={[ENG, EAR]} k={1} /><Dash path={way2} k={ramp(t, T.again - 0.3, 0.6)} /><Train t={t} path={[ENG, EAR]} from={T.again - 0.4} per={0.75} dur={1.35} s={0.78} s1={0.62} /><Train t={t} path={way2} from={T.again - 0.2} per={0.75} dur={1.4} s={0.85} s1={0.7} /></> : null}
        {heroOut(pose, { at: [HERO_X + 0.06 * w, 0.17, 0.3] })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.freeze + 0.25) * (1 - ramp(t, T.again - 0.3, 0.2))} bg="#FFD43B" size={52}>սառույց</Tag>
      <Tag p={[GX + 0.1, 0.2, 0.3]} view={cam} dy={74} on={pop(t, T.back - 0.15)} bg="#FFD43B" size={46}>նորից գետնից</Tag>
    </>
  );
};

// fresh snow at dusk: out of the door, one clap, nothing comes back; the thief slips away behind
// the echo that does not come: the arcs' dotted outline, red as in the graph of the Alps
const NoEcho: React.FC<{ p: V3; view: View; on: number; side: 1 | -1; drift: number }> = ({ p, view, on, side, drift }) => {
  if (on <= 0.02) return null;
  const q = screenOf(p, view);
  return (
    <svg width={170} height={190} viewBox="-85 -95 170 190" style={{ position: "absolute", left: q.x - 85 - side * 26 * drift, top: q.y - 95, opacity: clamp01(on), transform: `scaleX(${side})`, overflow: "visible" }}>
      {["#FFFFFF", "#D01F38"].map((c, j) => [40, 74, 108].map((R) => <path key={`${c}${R}`} d={`M ${74 - R * Math.cos(0.8)} ${-R * Math.sin(0.8)} A ${R} ${R} 0 0 0 ${74 - R * Math.cos(0.8)} ${R * Math.sin(0.8)}`} fill="none" stroke={c} strokeWidth={j ? 10 : 22} strokeLinecap="round" strokeDasharray={j ? "1 19" : undefined} strokeOpacity={j ? 1 : 0.85} />))}
    </svg>
  );
};
const Clap: React.FC<ShotP> = ({ t, T }) => {
  const X = -3.9;
  const outK = clamp01((t - T.step + 0.3) / 0.95), z = lerp(-2.7, 0.7, outK * outK * (3 - 2 * outK));
  const C = T.clap + 0.18, near = ramp(t, C - 0.3, 0.3), after = t - C;
  const ear = ramp(t, T.hear - 0.12, 0.3);
  const gap = after < 0 ? 0.32 * (1 - near) + 0.035 : 0.035 + 0.1 * clamp01(after * 4);
  const walking = outK > 0 && outK < 1;
  const w = Math.sin(outK * Math.PI * 6);
  const base: ToyPose = walking ? { hip: -0.02, feet: [{ p: [-0.09, 0.05 * Math.max(0, w), 0.16 * w] }, { p: [0.09, 0.05 * Math.max(0, -w), -0.16 * w] }], arms: [{ swing: -0.4 * w, bend: 0.4 }, { swing: 0.4 * w, bend: 0.4 }], face: { smile: 1, eyes: 1 } }
    : { head: { roll: -0.12 * ear, yaw: -0.3 * ear }, face: { smile: ear > 0.5 ? 0.9 : 0.8, eyes: 1, brow: 0.7 * ear, look: [-0.7 * ear, 0.2 * ear] } };
  const pose: ToyPose = walking || outK <= 0 ? base : ear > 0.3 ? listening(base, 1) : { ...base, arms: [{ to: [-gap, 1.16, 0.37], pole: [-1, -0.6, 0] }, { to: [gap, 1.16, 0.37], pole: [1, -0.6, 0] }] };
  // where the echo should come back from there is only its dotted outline; then the thief pops out of the snow with the sack and tiptoes off
  const s0 = T.stole - 0.25, up = Math.min(1.05, pop(t, s0)), sneak = clamp01((t - s0 - 0.35) / 2.6);
  const none = during(t, T.hear - 0.15, s0 + 0.2, 0.2);
  const cam = shotAt(t, [{ at: 0, c: [X, 2.35, -0.5], h: 6.1, yaw: 0.14, pitch: 0.09 }, { at: T.close.start - 0.1, dur: 1.9, c: [X, 1.6, 0], h: 4.3, yaw: 0.05, pitch: 0.09 }, { at: T.hear + 0.05, dur: 1.5, c: [X + 0.25, 2.5, -0.5], h: 6.1, yaw: -0.04, pitch: 0.09 }, { at: T.hear + 1.6, dur: 3, c: [X + 0.4, 2.5, -0.5], h: 5.9, yaw: -0.09, pitch: 0.09 }]);
  const u = after > 0 && after < 1.15 ? after / 1.15 : -1;
  return (
    <>
    <Studio view={cam} at={[X, 1.1, -0.6]} area={7} floor={false} light={1.55} ambient={0.86} keyDir={[-7, 12, 11]} keyColor="#ffd9c4" fog={[14, 80]} fogColor="#F1DEE2">
      <Sky c={DUSK} />
      <Ararat at={[-2.6, 3.4, -62]} s={0.34} />
      <Street snow={1} lit={1} parked={false} rows={[0]} />
      <Car at={[-7.6, 0.13, -0.5]} color="#5B8DBE" snow={1} /><Car at={[0.7, 0.13, -0.7]} yaw={Math.PI} color="#D9534F" snow={1} />
      <pointLight position={[X, 1.9, -2.6]} intensity={3.5} distance={4} decay={1.4} color="#ffcf8a" />
      {outK > 0.02 ? <Toy at={[X, 0.21, z]} scale={1.12} look={{ ...HERO, legs: "#7FA6E0" }} pose={pose} onHead={<Hat />} onTorso={<Scarf />} /> : null}
      {/* footprints from the door */}
      {outK > 0.1 ? <Swarm max={8} shadow={false} mat={clay("#BCCDE1", { rough: 1 })} pts={Array.from({ length: 8 }, (_, i) => { const q = i / 7; return { p: [X + (i % 2 ? 0.11 : -0.11), 0.19, lerp(-2.3, 0.35, q)] as V3, r: q < outK ? 0.08 : 0 }; })} /> : null}
      {/* the clap: arcs run out on all sides over the snow and die there */}
      {u >= 0 ? [Math.PI * 1.03, Math.PI * 0.8, Math.PI * 0.2, -Math.PI * 0.03].map((a, i) => <Arcs key={i} at={[X + Math.cos(a) * (0.45 + 1.7 * u), 1.4 + Math.sin(a) * (0.45 + 1.5 * u) - 0.55 * u * u, z + 0.35]} dir={[Math.cos(a), Math.sin(a) - 0.5 * u, 0]} s={0.6 + 0.35 * u} k={(1 - u) * 1.4} />) : null}
      {t > s0 ? <Thief at={[lerp(X + 1.45, X + 2.55, sneak), 0.2 - 1.6 * (1 - up), 0.5]} yaw={0.4} scale={1.4} step={sneak * 7} loot={0.8} grin={1} look={[t % 1.5 > 0.8 ? -0.9 : 0.9, 0]} /> : null}
      <Flakes t={t} box={[[X - 5, 0, -3], [X + 5, 7.4, 3.4]]} n={200} v={0.7} r={0.036} />
    </Studio>
    {[-1, 1].map((q) => <NoEcho key={q} p={[X + q * 1.6, 1.75, 0.5]} view={cam} on={none} side={q as 1 | -1} drift={clamp01((t - T.hear) / 1.6)} />)}
    </>
  );
};

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Bed], [T.out0 - 0.15, Quiet], [T.who - 0.15, Lineup], [T.cars.start - 0.2, Lineup], [T.yes - 0.15, Iowa], [T.but - 0.15, Roadside], [T.brain.start - 0.15, Lineup], [T.mun - 0.15, Munich], [T.sponge.start - 0.12, Lineup],
    [T.fresh - 0.15, Pores], [T.some - 0.15, Slabs], [T.guns.start - 0.1, Alps], [T.street.start - 0.1, TwoWays], [T.calc - 0.15, Forty], [T.ice.start - 0.1, Crust], [T.close.start - 0.1, Clap], [end + 0.25, Bed]];
  const quiet = T.cars.start - 0.2; // the line-up goes on over this one: no dip
  const dip = Math.max(...plan.slice(1).map(([c]) => (c === quiet ? 0 : 1 - Math.min(1, Math.abs(t - c) / 0.16))));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const title = "Ո՞վ գողացավ|փողոցի ձայնը";
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.out0 ? <Title text={title} on={1 - ramp(t, T.snow0 - 0.1, 0.35)} /> : null}
      {t > T.stole - 0.1 ? <Title text="Ձյունը գողացել է|արձագանքը" on={ramp(t, T.stole, 0.4) * (1 - ramp(t, end, 0.25))} /> : null}
      {t > end + 0.3 ? <Title text={title} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.know, name: "swish" }, { t: T.out0 + 0.5, name: "whoosh" }, { t: T.who + 0.1, name: "pluck1" }, { t: T.third + 0.55, name: "pop" }, { t: T.db + 0.45, name: "pluck2" }, { t: T.brain.start + 0.1, name: "thud" },
    { t: T.diff + 0.1, name: "ding" }, { t: T.sponge.start + 0.1, name: "thud" }, { t: Math.min(T.fire, T.then - 1.75), name: "thud" }, { t: T.white + 0.12, name: "thud", gain: 0.16 }, { t: T.mute + 0.05, name: "thud" }, { t: T.five, name: "pluck3" }, { t: T.clap + 0.18, name: "click" }, { t: T.stole + 0.3, name: "chime" },
  ];
};
export const SNOW_QUIET: StudioDef = { id: "SnowQuiet", short: "snow_quiet", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
