// A record player and what happens under its needle (`vinyl_player`): `Player` (a turntable with a record, an arm and a volume knob), `Groove` (a piece of a record cut
// open, its two walls follow any two functions), `Diamond` (the tip of the needle in that groove, resting on both walls), `Line` (a wave as a tube, new in every frame),
// `SpeakerCut` (a loudspeaker cut open), `Gramophone`. The groove is true to a stereo record: walls at 45 degrees, each one moves along its own normal, so one wall alone
// pushes the needle along the other one. The record turns clockwise from above; at the needle it comes towards the viewer, the record's middle is on the viewer's left.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, INKY, Lathe, RBox, Seg, Tube, clay, gloss, metal } from "../studio";
import { BX, Built, build, once } from "./merge";
import type { Part } from "./merge";
import { canvasMat } from "./paint";
import { SOUND } from "./sound";

export const VINYL = "#4A4159", WALL = "#8478A0", WIRE = "#FF9417", COPPER = "#D07A3E";
// the song: sideways motion of the needle against the way along the groove, about -1..1. One function for the groove, the needle, the current and the cone.
export const song = (u: number) => (0.8 + 0.2 * Math.sin(0.55 * u)) * (0.56 * Math.sin(2.0 * u) + 0.3 * Math.sin(4.3 * u + 1.1) + 0.14 * Math.sin(8.1 * u + 2.3));

// a geometry made in this frame and thrown away with it
const useOwn = (make: () => THREE.BufferGeometry, deps: unknown[]) => {
  const g = useMemo(make, deps);
  useEffect(() => () => g.dispose(), [g]);
  return g;
};
const strip = (rows: [V3, V3][]) => {
  const pos: number[] = [], idx: number[] = [];
  rows.forEach(([a, b], i) => { pos.push(...a, ...b); if (i) { const k = 2 * i; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};

// ---------------------------------------------------------------- the groove
// the cross-section at u: `L`, `R` how far each wall has moved along its normal (away from the groove's middle line = plus x for both, so L = R is a plain sideways bend)
export type Walls = { w: number; L: (u: number) => number; R: (u: number) => number };
export const mono = (a: number, f = song, w = 1): Walls => ({ w, L: (u) => a * f(u), R: (u) => a * f(u) });
export const cross = (g: Walls, u: number, k = 1) => { const l = -g.w / 2 + g.L(u), r = g.w / 2 + g.R(u), m = (l + r) / 2; return { l: m + (l - m) * k, r: m + (r - m) * k, x: m, y: -((r - l) / 2) * k }; };
export type GrooveP = { g: Walls; s: number; z0?: number; z1?: number; W?: number; H?: number; x0?: number; cut?: (z: number) => number; glow?: number; colors?: [string, string]; n?: number };
export const Groove: React.FC<GrooveP> = ({ g, s, z0 = -4.4, z1 = 1.7, W = 1.7, H = 1.05, x0 = -W, cut, glow = 0, colors = [WALL, WALL], n = 210 }) => {
  const rows = Array.from({ length: n + 1 }, (_, i) => { const z = z0 + ((z1 - z0) * i) / n; return { z, ...cross(g, z - s, cut ? cut(z) : 1) }; });
  const key = [s, z0, z1, W, H, g, cut];
  const dbl = { side: THREE.DoubleSide };
  const land1 = useOwn(() => strip(rows.map((q) => [[x0, 0, q.z], [q.l, 0, q.z]])), key), land2 = useOwn(() => strip(rows.map((q) => [[q.r, 0, q.z], [W, 0, q.z]])), key);
  const w1 = useOwn(() => strip(rows.map((q) => [[q.l, 0, q.z], [q.x, q.y, q.z]])), key), w2 = useOwn(() => strip(rows.map((q) => [[q.x, q.y, q.z], [q.r, 0, q.z]])), key);
  const e = rows[n];
  const face = useOwn(() => new THREE.ShapeGeometry(new THREE.Shape([[x0, 0], [x0, -H], [W, -H], [W, 0], [e.r, 0], [e.x, e.y], [e.l, 0]].map(([x, y]) => new THREE.Vector2(x, y)))), key);
  const land = clay(VINYL, { rough: 0.4, coat: 0.35, env: 0.7, ...dbl }), side = clay("#5A506C", { rough: 0.7, ...dbl });
  return (
    <group>
      {[land1, land2].map((q, i) => <mesh key={i} geometry={q} material={land} receiveShadow castShadow />)}
      {[w1, w2].map((q, i) => <mesh key={i} geometry={q} material={clay(colors[i], { rough: 0.5, env: 0.5, ...dbl, emissive: glow > 0 ? SOUND : colors[i], glow: glow > 0 ? Math.round(glow * 10) / 10 : 0.12 })} receiveShadow />)}
      <mesh geometry={face} position={[0, 0, z1]} material={side} />
      {[x0, W].map((x) => <mesh key={x} position={[x, -H / 2, (z0 + z1) / 2]} rotation={[0, Math.PI / 2, 0]} scale={[z1 - z0, H, 1]} material={side}><planeGeometry args={[1, 1]} /></mesh>)}
    </group>
  );
};
// where the ball of the tip rests: it touches both walls
export const RS = 0.2;
export const rest = (g: Walls, u: number) => { const c = cross(g, u); return { x: c.x, y: c.y + RS * Math.SQRT2 }; };
const DIA = "#BFE9FF";
// `p`: the middle of the tip's ball; `back`: where the rod goes (null: no rod)
export const Diamond: React.FC<{ p: V3; back?: V3 | null; s?: number }> = ({ p, back = [0, 1.75, -3.6], s = 1 }) => {
  const d = gloss(DIA, { rough: 0.05, env: 1.7, coat: 1, emissive: "#8FD6FF", glow: 0.22 });
  const cone = once("vdia", () => new THREE.CylinderGeometry(0.33, 0.17, 0.62, 8).toNonIndexed());
  cone.computeVertexNormals();
  return (
    <group position={p} scale={s}>
      <Ball at={[0, 0, 0]} r={RS} mat={d} />
      <mesh geometry={cone} material={d} position={[0, 0.36, 0]} castShadow />
      <mesh material={metal("#D5DAE0")} position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.3, 0.33, 0.28, 32]} /></mesh>
      {back ? <Seg a={[0, 0.95, 0]} b={[(back[0] - p[0]) / s, (back[1] - p[1]) / s, (back[2] - p[2]) / s]} r={0.15} mat={metal("#C8CED8")} /> : null}
    </group>
  );
};

// ---------------------------------------------------------------- a wave as a line: y = f(x) between x0 and x1
export const Line: React.FC<{ f: (x: number) => number; x0: number; x1: number; at?: V3; r?: number; color?: string; n?: number; glow?: number }> = ({ f, x0, x1, at = [0, 0, 0], r = 0.055, color = SOUND, n = 150, glow = 0.3 }) => {
  const g = useOwn(() => {
    const c = new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return new THREE.Vector3(x, f(x), 0); }));
    c.getPointAt = c.getPoint; c.getTangentAt = c.getTangent;
    return new THREE.TubeGeometry(c, n * 2, r, 10, false);
  }, [f, x0, x1, r, n]);
  if (x1 - x0 < 0.02) return null;
  const m = gloss(color, { emissive: color, glow });
  return <group position={at}><mesh geometry={g} material={m} castShadow /><Ball at={[x0, f(x0), 0]} r={r} mat={m} /><Ball at={[x1, f(x1), 0]} r={r} mat={m} /></group>;
};

// ---------------------------------------------------------------- the record and its player: units of its own (the record's radius is 1.15), the feet at y 0
export const R0 = 1.15, C: V3 = [-0.28, 0.5, 0.06], PIV: V3 = [1.42, 0.5, -0.82], TURN = (2 * Math.PI) / 1.8;
const ARM = 1.98;
// the needle at radius r of the record, on its right
export const needleAt = (r: number): V3 => {
  const dx = C[0] - PIV[0], dz = C[2] - PIV[2], d = Math.hypot(dx, dz), a = Math.acos(Math.min(1, (d * d + ARM * ARM - r * r) / (2 * d * ARM))), b = Math.atan2(dz, dx);
  return [PIV[0] + ARM * Math.cos(b - a), C[1] + 0.02, PIV[2] + ARM * Math.sin(b - a)];
};
const disc = () => canvasMat("vrec", 1400, 1400, (g) => {
  const m = 700;
  g.fillStyle = "#38313F"; g.beginPath(); g.arc(m, m, 698, 0, 7); g.fill();
  for (let i = 0; i < 150; i++) { const r = 262 + i * 2.75; g.strokeStyle = i % 25 === 0 ? "#2A2431" : i % 2 ? "#4B4256" : "#332C3A"; g.lineWidth = i % 25 === 0 ? 5 : 1.5; g.beginPath(); g.arc(m, m, r, 0, 7); g.stroke(); }
  g.fillStyle = "#F2A541"; g.beginPath(); g.arc(m, m, 232, 0, 7); g.fill();
  g.fillStyle = "#FFF1D6"; g.beginPath(); g.arc(m, m, 232, Math.PI * 0.08, Math.PI * 0.92); g.fill();
  g.fillStyle = "#2E2933"; g.font = "900 62px NotoArm"; g.textAlign = "center"; g.fillText("ՈՒՂԵՂ", m, m - 100); g.font = "800 46px NotoArm"; g.fillText("ԱՄՊՐՈՊ", m, m + 130);
});
// the shine stays where the light is while the record turns under it
const shine = () => canvasMat("vshine", 700, 700, (g) => {
  const c = g.createConicGradient(-0.9, 350, 350);
  for (const [a, o] of [[0, 0], [0.05, 0.34], [0.1, 0], [0.46, 0], [0.52, 0.22], [0.58, 0], [1, 0]]) c.addColorStop(a, `rgba(236,226,255,${o})`);
  g.fillStyle = c; g.beginPath(); g.arc(350, 350, 345, 0, 7); g.arc(350, 350, 122, 0, 7, true); g.fill();
});
export const Record: React.FC<{ at?: V3; turn: number; s?: number }> = ({ at = [0, 0, 0], turn, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh material={clay("#2B2533", { rough: 0.35, coat: 0.5 })} castShadow receiveShadow><cylinderGeometry args={[R0, R0, 0.035, 96]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, -turn]} position={[0, 0.019, 0]} material={disc()} receiveShadow><circleGeometry args={[R0 * 0.995, 96]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0215, 0]} material={shine()}><circleGeometry args={[R0 * 0.99, 96]} /></mesh>
  </group>
);
export const Player: React.FC<{ turn: number; r?: number; shake?: number; vol?: number; body?: string; bare?: boolean; lift?: number }> = ({ turn, r = 0.95, shake = 0, vol = 0, body = "#D9A066", bare, lift = 0 }) => {
  const n = needleAt(r), steel = metal("#D9DEE6", { rough: 0.2 }), dark = clay("#39323F", { rough: 0.45 });
  const yaw = Math.atan2(n[0] - PIV[0], n[2] - PIV[2]), y = 0.3 + lift; // the arm lies y above the record
  const back: V3 = [PIV[0] - Math.sin(yaw) * 0.42, PIV[1] + 0.3, PIV[2] - Math.cos(yaw) * 0.42];
  return (
    <group>
      {bare ? null : <>
        <RBox at={[0.02, 0.21, 0]} size={[3.9, 0.36, 2.86]} r={0.09} mat={clay(body, { rough: 0.5, coat: 0.3 })} />
        <RBox at={[0.02, 0.4, 0]} size={[3.78, 0.03, 2.74]} r={0.012} mat={clay("#F3E3CB", { rough: 0.5 })} />
        {[[-1.6, 1.1], [1.65, 1.1], [-1.6, -1.1], [1.65, -1.1]].map(([x, z]) => <Ball key={`${x}${z}`} at={[x, 0.03, z]} r={[0.17, 0.07, 0.17]} mat={dark} />)}
      </>}
      <mesh position={[C[0], 0.445, C[2]]} material={steel} castShadow receiveShadow><cylinderGeometry args={[1.21, 1.21, 0.07, 80]} /></mesh>
      <Record at={C} turn={turn} />
      <mesh position={[C[0], 0.57, C[2]]} material={steel} castShadow><cylinderGeometry args={[0.03, 0.035, 0.12, 20]} /></mesh>
      <mesh position={[PIV[0], 0.6, PIV[2]]} material={dark} castShadow><cylinderGeometry args={[0.17, 0.2, 0.4, 36]} /></mesh>
      <Seg a={back} b={[n[0], n[1] + y - 0.05, n[2]]} r={0.038} mat={steel} />
      <group position={back} rotation={[0, yaw, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} material={dark} castShadow><cylinderGeometry args={[0.13, 0.13, 0.2, 32]} /></mesh></group>
      <group position={[n[0] + 0.012 * shake, n[1] + lift, n[2]]} rotation={[0, yaw, 0]}>
        <RBox at={[0, 0.2, -0.06]} size={[0.19, 0.13, 0.36]} r={0.03} mat={gloss("#E4483F")} />
        <Seg a={[0, 0.13, 0.02]} b={[0, 0.03, 0.08]} r={0.014} mat={steel} />
        <Ball at={[0, 0.012, 0.085]} r={0.026} mat={gloss(DIA, { emissive: "#8FD6FF", glow: 0.7 })} />
      </group>
      {bare ? null : <group position={[1.42, 0.44, 0.96]}>
        <mesh material={clay("#FFFFFF")} receiveShadow><cylinderGeometry args={[0.31, 0.31, 0.03, 44]} /></mesh>
        <mesh position={[0, 0.1, 0]} material={dark} castShadow><cylinderGeometry args={[0.19, 0.21, 0.2, 40]} /></mesh>
        <group rotation={[0, 2.4 - 4.8 * vol, 0]}><RBox at={[0, 0.205, -0.1]} size={[0.045, 0.03, 0.17]} r={0.01} mat={clay("#FFFFFF")} /></group>
      </group>}
    </group>
  );
};
// one spiral, far fewer turns than a real side has, so that one sees it is one line; k 0..1 from the rim inwards
export const Spiral: React.FC<{ at?: V3; k: number; from?: number; turns?: number; r?: number; turn?: number }> = ({ at = [0, 0, 0], k, from = 0, turns = 9, r = 0.017, turn = 0 }) => {
  const N = turns * 80, base = once(`vspiral${turns}|${r}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: turns * 20 + 1 }, (_, i) => { const u = i / (turns * 20), a = u * turns * 2 * Math.PI, q = 1.1 - 0.62 * u; return new THREE.Vector3(q * Math.cos(a), 0.035, -q * Math.sin(a)); })), N, r, 8, false));
  const g = useMemo(() => { const x = new THREE.BufferGeometry(); x.index = base.index; x.attributes = base.attributes; return x; }, [base]);
  const a = Math.round(clamp01(from) * N) * 48, b = Math.round(clamp01(k) * N) * 48;
  g.setDrawRange(a, Math.max(0, b - a));
  return b <= a ? null : <group position={at} rotation={[0, -turn, 0]}><mesh geometry={g} material={clay(SOUND, { emissive: SOUND, glow: 0.7 })} /></group>;
};

// ---------------------------------------------------------------- a loudspeaker cut open, its axis along x, sound leaves to the right; d: how far coil and cone have moved
const half = (name: string, pts: [number, number][], close = true) => once(`half${name}`, () => {
  const p = pts.map(([x, r]) => new THREE.Vector2(r, x));
  if (close) p.push(p[0].clone());
  return toCreasedNormals(new THREE.LatheGeometry(p, 64, Math.PI / 2, Math.PI), 0.6);
});
const Half: React.FC<{ name: string; pts: [number, number][]; mat: THREE.Material; face: THREE.Material }> = ({ name, pts, mat, face }) => {
  const cap = (q: number) => once(`cap${name}${q}`, () => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, r]) => new THREE.Vector2(x, q * r)))));
  return <><mesh geometry={half(name, pts)} rotation={[0, 0, -Math.PI / 2]} material={mat} castShadow receiveShadow />{[1, -1].map((q) => <mesh key={q} geometry={cap(q)} material={face} receiveShadow />)}</>;
};
export const SpeakerCut: React.FC<{ d: number; on?: number }> = ({ d, on = 0.4 }) => {
  const s = { side: THREE.DoubleSide }, iron = metal("#A9B2BF", s), ironF = clay("#8C96A5", s), red = clay("#D7263D", { rough: 0.45, ...s }), paper = clay("#F6EEDF", { rough: 0.8, ...s }), frame = clay("#4A4654", { rough: 0.5, ...s });
  const cu = gloss(COPPER, { emissive: WIRE, glow: Math.round(on * 10) / 10 });
  return (
    <group>
      <Half name="pole" pts={[[-1.55, 0], [-1.55, 0.95], [-1.35, 0.95], [-1.35, 0.3], [-0.5, 0.3], [-0.5, 0]]} mat={iron} face={ironF} />
      <Half name="mag" pts={[[-1.35, 0.52], [-1.35, 0.95], [-0.72, 0.95], [-0.72, 0.52]]} mat={red} face={red} />
      <Half name="plate" pts={[[-0.72, 0.46], [-0.72, 0.95], [-0.52, 0.95], [-0.52, 0.46]]} mat={iron} face={ironF} />
      <Half name="basket" pts={[[-0.52, 0.85], [-0.52, 0.95], [0.5, 1.66], [0.66, 1.66], [0.66, 1.52], [0.52, 1.52]]} mat={frame} face={frame} />
      <group position={[d, 0, 0]}>
        <Half name="former" pts={[[-0.98, 0.345], [-0.98, 0.375], [-0.28, 0.375], [-0.28, 0.345]]} mat={paper} face={paper} />
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-0.92 + i * 0.066, 0, 0]} rotation={[0, Math.PI / 2, 0]} geometry={once("vring", () => new THREE.TorusGeometry(0.405, 0.033, 10, 40, Math.PI).rotateZ(Math.PI / 2))} material={cu} castShadow />)}
        {Array.from({ length: 16 }, (_, i) => <Ball key={i} at={[-0.92 + (i % 8) * 0.066, i < 8 ? 0.405 : -0.405, 0.004]} r={0.034} mat={cu} shadow={false} />)}
        <Half name="cone" pts={[[-0.32, 0.36], [-0.28, 0.43], [0.52, 1.4], [0.58, 1.38], [-0.18, 0.4]]} mat={paper} face={clay("#E2D5BE", s)} />
        <Half name="cap" pts={[[-0.16, 0.43], [0.0, 0.36], [0.1, 0.2], [0.13, 0], [0.09, 0], [0.06, 0.19], [-0.03, 0.33], [-0.2, 0.4]]} mat={clay("#5B8DEF", s)} face={clay("#4676D8", s)} />
      </group>
      {/* the soft rim between cone and frame follows half way */}
      {[1, -1].map((q) => <Seg key={q} a={[0.55 + d, q * 1.4, 0]} b={[0.6, q * 1.56, 0]} r={0.05} mat={clay("#2F2C36", { rough: 0.8 })} />)}
    </group>
  );
};
// a small closed box with one cone, for the shots in which only the side matters
export const Box: React.FC<{ at: V3; yaw?: number; d?: number; s?: number; color?: string; cone?: string }> = ({ at, yaw = 0, d = 0, s = 1, color = "#8A5F3C", cone = "#F6EEDF" }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    <RBox at={[0, 0, 0]} size={[1.0, 1.36, 0.7]} r={0.07} mat={clay(color, { rough: 0.55, coat: 0.2 })} />
    <mesh position={[0, -0.16, 0.355]} rotation={[Math.PI / 2, 0, 0]} material={clay("#39323F")}><cylinderGeometry args={[0.41, 0.41, 0.03, 44]} /></mesh>
    <group position={[0, -0.16, 0.42 + 0.05 * d]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay(cone, { rough: 0.7 })}><cylinderGeometry args={[0.35, 0.3, 0.11, 44]} /></mesh><Ball at={[0, 0, 0.055]} r={[0.13, 0.13, 0.07]} mat={clay("#39323F")} /></group>
    <mesh position={[0, 0.44, 0.355]} rotation={[Math.PI / 2, 0, 0]} material={clay("#39323F")}><cylinderGeometry args={[0.14, 0.14, 0.03, 32]} /></mesh>
    <Ball at={[0, 0.44, 0.365]} r={[0.07, 0.07, 0.04]} mat={clay(cone)} shadow={false} />
  </group>
);

// ---------------------------------------------------------------- the gramophone: about 1.8 wide, 3.4 high; the sound box with its membrane at GBOX
export const GBOX: V3 = [0.4, 1.2, 0.42], HORN0: V3 = [0.74, 1.86, -0.6], HORND: V3 = [-0.62, 0.56, 0.52];
export const Gramophone: React.FC<{ turn: number; m: number; crank: number }> = ({ turn, m, crank }) => {
  const brass = metal("#E3B04B", { rough: 0.22, side: THREE.DoubleSide }), wood = clay("#8A4F2E", { rough: 0.45, coat: 0.4 });
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...HORND).normalize());
  return (
    <group>
      <RBox at={[0, 0.36, 0]} size={[1.9, 0.66, 1.6]} r={0.05} mat={wood} />
      <RBox at={[0, 0.06, 0]} size={[2.06, 0.13, 1.76]} r={0.04} mat={clay("#6E3C22", { rough: 0.45 })} />
      <RBox at={[0, 0.72, 0]} size={[2.0, 0.09, 1.7]} r={0.03} mat={clay("#6E3C22", { rough: 0.45 })} />
      <Built g={build("gramtrim", (): Part[] => [{ g: BX(1.3, 0.3, 0.03, 0.01), c: "#B4713F", at: [0, 0.38, 0.81] }, { g: BX(0.5, 0.06, 0.03), c: "#E3B04B", at: [0, 0.38, 0.83] }])} />
      <Record at={[-0.12, 0.83, 0.05]} turn={turn} s={0.66} />
      <group position={[1.0, 0.4, 0.2]} rotation={[-crank, 0, 0]}><Seg a={[0, 0, 0]} b={[0.16, 0, 0]} r={0.03} mat={brass} /><Seg a={[0.16, 0, 0]} b={[0.16, 0.34, 0]} r={0.03} mat={brass} /><Seg a={[0.16, 0.34, 0]} b={[0.36, 0.34, 0]} r={0.05} mat={wood} /></group>
      {/* the sound box: a drum with a thin membrane, the needle's rod shakes it */}
      <group position={GBOX}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={brass} castShadow><cylinderGeometry args={[0.29, 0.29, 0.12, 48, 1, true]} /></mesh>
        <mesh position={[0, 0, 0.06]} material={brass} castShadow><torusGeometry args={[0.29, 0.028, 12, 48]} /></mesh>
        <Ball at={[0, 0, 0.035 + 0.035 * m]} r={[0.27, 0.27, 0.03 + 0.025 * Math.abs(m)]} mat={clay("#FFF6E4", { rough: 0.5, emissive: SOUND, glow: Math.round(Math.abs(m) * 4) / 10 })} />
        <Seg a={[0.012 * m, -0.375, 0.02]} b={[0, 0, 0.09 + 0.05 * m]} r={0.02} mat={metal("#8E98A6")} />
        <Ball at={[0, 0, 0.1 + 0.05 * m]} r={0.035} mat={metal("#8E98A6")} />
      </group>
      <Tube name="gramarm" pts={[[0.4, 1.2, 0.36], [0.5, 1.22, 0.1], [0.72, 1.2, -0.32], [0.8, 1.26, -0.6], [0.8, 1.55, -0.68], [0.74, 1.86, -0.6], [0.7, 1.9, -0.565]]} r={0.075} mat={brass} />
      <group position={HORN0} quaternion={q}><Lathe at={[0, 0, 0]} name="horn" pts={[[0.07, -0.02], [0.1, 0.4], [0.17, 0.85], [0.32, 1.25], [0.6, 1.58], [0.95, 1.76], [1.04, 1.79]]} mat={brass} /><mesh position={[0, 1.79, 0]} rotation={[Math.PI / 2, 0, 0]} material={brass} castShadow><torusGeometry args={[1.04, 0.03, 12, 64]} /></mesh></group>
      <Seg a={[0.8, 0.75, -0.66]} b={[0.8, 1.35, -0.66]} r={0.05} mat={metal(INKY.steel)} />
    </group>
  );
};
export const hornAt = (k: number): V3 => { const L = Math.hypot(...HORND); return [0, 1, 2].map((i) => HORN0[i] + (HORND[i] / L) * k) as V3; };

// ---------------------------------------------------------------- a coil of wire along x
export const Coil: React.FC<{ at: V3; n?: number; r?: number; len?: number; glow?: number }> = ({ at, n = 9, r = 0.42, len = 0.72, glow = 0 }) => {
  const m = gloss(COPPER, { emissive: WIRE, glow: Math.round(clamp01(glow) * 10) / 10 });
  return <group position={at}>{Array.from({ length: n }, (_, i) => <mesh key={i} position={[(i / (n - 1) - 0.5) * len, 0, 0]} rotation={[0, Math.PI / 2, 0]} geometry={once(`coil${r}`, () => new THREE.TorusGeometry(r, 0.046, 12, 40))} material={m} castShadow receiveShadow />)}</group>;
};

// ---------------------------------------------------------------- Northern Avenue as a model, to scale: 450 m long and 27 m wide, U units = 1 m, from z 0 away from the viewer
export const AVE = 0.02;
export const avenueGeo = () => build("northernave", () => {
  const p: Part[] = [{ g: BX(27 * AVE, 0.04, 450 * AVE), c: "#F7E7DA", at: [0, -0.02, -225 * AVE] }, { g: BX(150 * AVE, 0.04, 470 * AVE), c: "#E3D2C6", at: [0, -0.05, -225 * AVE] }];
  const tone = ["#E7B99C", "#DDA58A", "#EBC7AC", "#D89C86"];
  for (const q of [-1, 1]) for (let i = 0; i < 9; i++) {
    const len = 42 * AVE, z = -(i * 50 + 25) * AVE, hh = (30 + ((i * 7 + (q > 0 ? 3 : 0)) % 4) * 4) * AVE, x = q * (13.5 + 11) * AVE, c = tone[(i + (q > 0 ? 2 : 0)) % 4];
    p.push({ g: BX(22 * AVE, Math.round(hh * 100) / 100, len, 0.015), c, at: [x, hh / 2, z] }, { g: BX(23.5 * AVE, 0.03, len + 0.03), c: "#B9785F", at: [x, hh, z] });
    const fl = Math.floor(hh / 0.085);
    for (let f = 0; f < fl; f++) for (let j = 0; j < 7; j++) {
      p.push({ g: BX(0.012, f ? 0.045 : 0.06, 0.05), c: f ? "#6F8FA6" : "#7C4B33", at: [q * 13.4 * AVE, 0.05 + f * 0.085, z + (j - 3) * 0.115] });
    }
    for (let f = 0; f < fl; f++) for (let j = 0; j < 3; j++) p.push({ g: BX(0.06, 0.045, 0.012), c: "#6F8FA6", at: [x + (j - 1) * 0.12, 0.05 + f * 0.085, z + len / 2 + 0.002] });
  }
  return p;
});
