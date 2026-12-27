// Props for the 3D studio (studio.tsx): things more than one Short can use. Units: metres, Y up, standing on y 0 unless said.
import React from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Ball, INKY, RBox, Seg, Tube, clay, gloss, metal, paintingMat } from "./studio";
import type { V3 } from "./kit3";

// ---------------------------------------------------------------- the painting: the ogre in a pink robe (public/brand/painting.jpg, drawn by parts/portrait.tsx), in a gold frame
// `at` is the middle of its back on the wall, `h` the height of the canvas (4:5)
export const Painting: React.FC<{ at: V3; h?: number; yaw?: number; tilt?: number }> = ({ at, h = 0.7, yaw = 0, tilt = 0 }) => {
  const w = h * 0.8, f = h * 0.1, gold = clay("#D9A441", { rough: 0.32, metal: 0.35, coat: 0.4 }), dark = clay("#A8742A", { rough: 0.4, metal: 0.3 });
  return (
    <group position={at} rotation={[0, yaw, tilt]}>
      <RBox at={[0, 0, 0.02]} size={[w + f * 2, h + f * 2, 0.04]} r={0.015} mat={dark} />
      {[-1, 1].map((s) => <React.Fragment key={s}><RBox at={[s * (w / 2 + f * 0.5), 0, 0.04]} size={[f, h + f * 2, 0.05]} r={f * 0.22} mat={gold} /><RBox at={[0, s * (h / 2 + f * 0.5), 0.04]} size={[w + f * 2, f, 0.05]} r={f * 0.22} mat={gold} /></React.Fragment>)}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <Ball key={`${a}${b}`} at={[a * (w / 2 + f * 0.5), b * (h / 2 + f * 0.5), 0.062]} r={[f * 0.62, f * 0.62, 0.018]} mat={gold} />)}
      <mesh position={[0, 0, 0.047]} material={paintingMat()} receiveShadow><planeGeometry args={[w, h]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- luggage
// A cabin case. tilt: leaned back (toward -z, its handle side) on its two rear wheels, radians. handle: 0 in, 1 out. roll: how far it has rolled (m).
export const CASE = { w: 0.42, h: 0.6, d: 0.24, wheel: 0.034, grip: 1.04 };
export const Suitcase: React.FC<{ at?: V3; yaw?: number; tilt?: number; roll?: number; handle?: number; color?: string; jolt?: number; ghost?: number }> = ({ at = [0, 0, 0], yaw = 0, tilt = 0, roll = 0, handle = 1, color = INKY.pink, jolt = 0, ghost }) => {
  const g = (m: string, o = {}) => (ghost === undefined ? gloss(m, o) : clay(m, { opacity: ghost }));
  const body = g(color);
  const trim = clay(INKY.dark, { rough: 0.45, ...(ghost === undefined ? {} : { opacity: ghost }) });
  const y0 = CASE.wheel * 2 + 0.012;
  const top = y0 + CASE.h;
  const grip = top + 0.02 + (CASE.grip - top) * handle;
  const zh = -CASE.d / 2 + 0.035; // the rods run along the back
  const spin = roll / CASE.wheel;
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      <group position={[0, CASE.wheel + jolt, -CASE.d / 2 + 0.03]} rotation={[-tilt, 0, 0]}>
        <group position={[0, -CASE.wheel, CASE.d / 2 - 0.03]}>
          <RBox at={[0, y0 + CASE.h / 2, 0]} size={[CASE.w, CASE.h, CASE.d]} r={0.055} mat={body} />
          {[-0.14, -0.07, 0, 0.07, 0.14].map((x) => (
            <React.Fragment key={x}>
              <RBox at={[x, y0 + CASE.h / 2, CASE.d / 2]} size={[0.026, CASE.h * 0.8, 0.02]} r={0.009} mat={body} />
              <RBox at={[x, y0 + CASE.h / 2, -CASE.d / 2]} size={[0.026, CASE.h * 0.8, 0.02]} r={0.009} mat={body} />
            </React.Fragment>
          ))}
          <RBox at={[0, y0 + CASE.h / 2, 0]} size={[CASE.w + 0.006, CASE.h + 0.006, 0.014]} r={0.006} mat={trim} />
          {[-1, 1].map((sx) => [-1, 1].map((sz) => (
            <group key={`${sx}${sz}`} position={[sx * (CASE.w / 2 - 0.05), 0, sz * (CASE.d / 2 - 0.045)]}>
              <RBox at={[0, y0 - 0.012, 0]} size={[0.06, 0.036, 0.06]} r={0.012} mat={trim} />
              {[-1, 1].map((q) => (
                <group key={q} position={[q * 0.016, CASE.wheel, 0]} rotation={[spin, 0, 0]}>
                  <mesh rotation={[0, 0, Math.PI / 2]} material={trim} castShadow><cylinderGeometry args={[CASE.wheel, CASE.wheel, 0.017, 28]} /></mesh>
                  <mesh rotation={[0, 0, Math.PI / 2]} material={clay("#C9CED6", { rough: 0.4 })}><cylinderGeometry args={[CASE.wheel * 0.5, CASE.wheel * 0.5, 0.019, 5]} /></mesh>
                </group>
              ))}
            </group>
          )))}
          <Seg a={[-0.07, top - 0.05, zh]} b={[-0.07, grip, zh]} r={0.0095} mat={metal(undefined, ghost === undefined ? {} : { opacity: ghost })} />
          <Seg a={[0.07, top - 0.05, zh]} b={[0.07, grip, zh]} r={0.0095} mat={metal(undefined, ghost === undefined ? {} : { opacity: ghost })} />
          <Seg a={[-0.075, grip, zh]} b={[0.075, grip, zh]} r={0.019} mat={trim} />
          <Seg a={[-0.05, top + 0.018, 0.02]} b={[0.05, top + 0.018, 0.02]} r={0.012} mat={trim} />
        </group>
      </group>
    </group>
  );
};

// A loaded backpack in the torso's frame (Toy onTorso). bounce: a small lag behind the body's bob (m).
export const Backpack: React.FC<{ color?: string; bounce?: number; size?: number }> = ({ color = INKY.pink, bounce = 0, size = 1 }) => {
  const m = clay(color, { rough: 0.7 });
  const d = clay(INKY.dark, { rough: 0.6 });
  return (
    <group>
      <group position={[0, 0.25 + bounce, -0.135 - 0.12 * size]} scale={size}>
        <RBox at={[0, 0, 0]} size={[0.34, 0.5, 0.22]} r={0.085} mat={m} />
        <RBox at={[0, 0.2, 0.01]} size={[0.32, 0.16, 0.235]} r={0.075} mat={m} />
        <RBox at={[0, -0.1, -0.115]} size={[0.25, 0.22, 0.08]} r={0.036} mat={m} />
        <RBox at={[0, -0.02, -0.152]} size={[0.2, 0.014, 0.014]} r={0.005} mat={d} />
        <RBox at={[0, 0.1, -0.116]} size={[0.27, 0.012, 0.016]} r={0.005} mat={d} />
        {[-1, 1].map((s) => <RBox key={s} at={[s * 0.178, -0.1, 0]} size={[0.05, 0.2, 0.13]} r={0.022} mat={m} />)}
        <Tube name="bp-loop" pts={[[-0.05, 0.27, 0.02], [-0.03, 0.33, 0.02], [0.03, 0.33, 0.02], [0.05, 0.27, 0.02]]} r={0.011} mat={d} />
      </group>
      {[-1, 1].map((s) => (
        <Tube key={s} name={`bp-strap${s}`} r={0.021} mat={d} pts={[[s * 0.095, 0.4, -0.17], [s * 0.105, 0.505, -0.075], [s * 0.112, 0.505, 0.055], [s * 0.118, 0.4, 0.135], [s * 0.125, 0.25, 0.142], [s * 0.15, 0.12, 0.09], [s * 0.165, 0.07, -0.04], [s * 0.14, 0.05, -0.15]]} />
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- floors
// Square tiles that slide under a walker who stays in place: shift = metres walked. axis: the way the walker faces.
export const TileFloor: React.FC<{ shift?: number; axis?: "x" | "z"; size?: number; nx?: number; nz?: number; a?: string; b?: string; center?: V3; gloss?: boolean }> = ({
  shift = 0, axis = "x", size = 0.6, nx = 18, nz = 12, a = "#F3E8DA", b = "#EADCCB", center = [0, 0, 0], gloss: shiny = true,
}) => {
  const k = Math.floor(shift / size);
  const off = shift - k * size;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const id = axis === "x" ? i + k + j : i + j + k;
      out.push(
        <mesh key={`${i}|${j}`} receiveShadow position={[center[0] + (i - nx / 2 + 0.5) * size - (axis === "x" ? off : 0), center[1] - 0.01, center[2] + (j - nz / 2 + 0.5) * size - (axis === "z" ? off : 0)]}
          material={clay(((id % 2) + 2) % 2 ? a : b, { rough: shiny ? 0.35 : 0.85, env: shiny ? 0.7 : 0.4, coat: shiny ? 0.25 : 0 })}>
          <boxGeometry args={[size - 0.008, 0.02, size - 0.008]} />
        </mesh>,
      );
    }
  return <group>{out}</group>;
};

// Uneven tuff paving (the pink-grey stone of Yerevan), sliding along x under a walker. Heights come from paveY.
const TUFF = ["#D9A491", "#CF9583", "#E2B4A2", "#C98C7C", "#DDAA98", "#BF8577"];
const PAVE = 0.235;
export const paveY = (x: number) => { const i = Math.floor(x / PAVE); return 0.036 * random(`pv${i}|0`) - 0.018 - (Math.abs(x / PAVE - i - 0.5) > 0.42 ? 0.022 : 0); };
export const Paving: React.FC<{ shift: number; from?: number; to?: number; nz?: number; x0?: number; x1?: number }> = ({ shift, from = -4, to = 4, nz = 9, x0 = -1e9, x1 = 1e9 }) => {
  const out: React.ReactNode[] = [];
  for (let i = Math.floor((from + shift) / PAVE); i <= Math.ceil((to + shift) / PAVE); i++) {
    if (i * PAVE < x0 || i * PAVE > x1) continue;
    for (let j = 0; j < nz; j++) {
      const h = 0.036 * random(`pv${i}|${j === Math.floor(nz / 2) ? 0 : j + 1}`) - 0.018;
      const z = (j - (nz - 1) / 2) * 0.25 + (i % 2 ? 0.06 : -0.06);
      out.push(<RBox key={`${i}|${j}`} at={[(i + 0.5) * PAVE - shift, h - 0.06, z]} size={[PAVE - 0.018, 0.12, 0.235]} r={0.03} rot={[0.05 * (random(`pa${i}|${j}`) - 0.5), 0, 0.07 * (random(`pb${i}|${j}`) - 0.5)]} mat={clay(TUFF[Math.floor(random(`pc${i}|${j}`) * TUFF.length)], { rough: 0.95, env: 0.35 })} />);
    }
  }
  return <group>{out}</group>;
};

// ---------------------------------------------------------------- an escalator going up along +x
// It starts at x 0 (the comb plate), runs flat for FLAT, then climbs at 30 degrees. run: how far the steps have moved (m).
export const ESC = { depth: 0.4, rise: 0.2309, flat: 0.8, n: 15, width: 0.84 };
export const escPath = (s: number): [number, number] => { // a step's front edge at path position s (measured along x)
  const y = Math.max(0, s - ESC.flat) * (ESC.rise / ESC.depth);
  return [s, Math.min(y, (ESC.n - 3) * ESC.rise)];
};
// bare: only the steps and the plate, no glass, rails or skirts
export const Escalator: React.FC<{ run?: number; glow?: boolean; n?: number; bare?: boolean }> = ({ run = 0, n = ESC.n, bare }) => {
  const st = metal("#A9B0BA", { rough: 0.42, metal: 0.55 });
  const groove = metal("#7E8590", { rough: 0.5 });
  const edge = clay("#F2C230", { rough: 0.6 });
  const L = n * ESC.depth;
  const off = ((run % ESC.depth) + ESC.depth) % ESC.depth;
  const top = escPath(L)[1];
  const rail: V3[] = [[-0.62, 0.62, 0], [-0.66, 0.84, 0], [-0.5, 0.98, 0], [0.1, 1.0, 0], [ESC.flat, 1.0, 0], [ESC.flat + 0.6, 1.0 + 0.6 * 0.5774, 0], [L * 0.6, 1.0 + (L * 0.6 - ESC.flat) * 0.5774, 0], [L, 1.0 + (L - ESC.flat) * 0.5774, 0]];
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const x = i * ESC.depth + off;
        const [, y] = escPath(x + 0.001);
        return (
          <group key={i} position={[x + ESC.depth / 2, y, 0]}>
            <RBox at={[0, -0.13, 0]} size={[ESC.depth - 0.006, 0.26, ESC.width]} r={0.012} mat={st} />
            <mesh geometry={grooves()} material={groove} receiveShadow />
            <RBox at={[-ESC.depth / 2 + 0.014, 0.002, 0]} size={[0.022, 0.012, ESC.width]} r={0.004} mat={edge} shadow={false} />
          </group>
        );
      })}
      {/* landing plate with the comb */}
      <RBox at={[-0.62, -0.055, 0]} size={[1.24, 0.11, 1.3]} r={0.015} mat={metal("#8E959F", { rough: 0.5 })} />
      <RBox at={[-0.03, 0.004, 0]} size={[0.07, 0.014, ESC.width]} r={0.004} mat={edge} />
      {bare ? null : [-1, 1].map((s) => (
        <group key={s} position={[0, 0, s * (ESC.width / 2 + 0.09)]}>
          <mesh material={clay("#BFE3EA", { opacity: s > 0 ? 0.12 : 0.34, rough: 0.08, env: 1.2, side: THREE.DoubleSide })} position={[0, 0, 0]} geometry={glassPanel(L)} />
          <Tube name={`esc-rail${n}`} pts={rail} r={0.042} mat={clay("#26232B", { rough: 0.35, coat: 0.4 })} />
          <mesh material={metal("#C2C8D0", { rough: 0.35 })} geometry={skirt(L)} castShadow receiveShadow />
        </group>
      ))}
      <group visible={top > 0} />
    </group>
  );
};
const shapes = new Map<string, THREE.BufferGeometry>();
// the 13 ribs of a step as one plain shape: as rounded boxes of their own they took most of the time of a frame with three escalators
const grooves = () => {
  if (!shapes.has("grooves")) {
    const pos: number[] = [], nor: number[] = [], idx: number[] = [];
    for (let k = 0; k < 13; k++) {
      const b = new THREE.BoxGeometry(ESC.depth - 0.03, 0.008, 0.03).translate(0, 0.001, (k - 6) * 0.062);
      const n0 = pos.length / 3;
      pos.push(...Array.from(b.attributes.position.array));
      nor.push(...Array.from(b.attributes.normal.array));
      idx.push(...Array.from((b.index as THREE.BufferAttribute).array).map((i) => i + n0));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    shapes.set("grooves", g);
  }
  return shapes.get("grooves") as THREE.BufferGeometry;
};
const extrude = (key: string, pts: [number, number][], depth: number) => {
  if (!shapes.has(key)) {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2);
    shapes.set(key, g);
  }
  return shapes.get(key) as THREE.BufferGeometry;
};
const slope = (x: number) => Math.max(0, x - ESC.flat) * (ESC.rise / ESC.depth);
const glassPanel = (L: number) => extrude(`glass${L}`, [[-0.55, 0.1], [-0.6, 0.6], [-0.5, 0.93], [ESC.flat, 0.96], [L, 0.96 + slope(L)], [L, 0.1 + slope(L)], [ESC.flat, 0.1]], 0.016);
const skirt = (L: number) => extrude(`skirt${L}`, [[-0.7, -0.1], [-0.7, 0.12], [ESC.flat, 0.13], [L, 0.13 + slope(L)], [L, -0.35 + slope(L)], [ESC.flat + 0.3, -0.35], [ESC.flat, -0.1]], 0.11);

export const Dot3: React.FC<{ at: V3; r?: number; color: string; glow?: number }> = ({ at, r = 0.045, color, glow = 0.35 }) => <Ball at={at} r={r} mat={clay(color, { rough: 0.35, emissive: color, glow })} />;
