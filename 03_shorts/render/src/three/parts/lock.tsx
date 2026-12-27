// A pin tumbler lock cut open, and its keys. Everything is drawn from one state (`LockS`): the height of every pin follows from the key's teeth under it, so key, pins, springs
// and the edge of the core can never disagree. `LockCut` is cut along its length (the key comes from the left), `LockEnd` across one pin, `LockCase` is the case without its cover
// with the cam and the bolt. First used in door_lock.
// One colour, one meaning: yellow = your key, lilac = the neighbour's, pink = the lower piece of a pin, blue = the upper piece, green = the line where the core is free, red = blocked.
// 1 unit = 5 mm (pins 4 mm apart, core 12 mm across); the steps of the teeth are drawn at 0.5 mm, a little more than the real 0.38 mm.
import React from "react";
import * as THREE from "three";
import { lerp } from "../../theme";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { RBox, Seg, clay, fade, gloss, metal } from "../studio";
import { once } from "./merge";

export const LOWER = "#E5417F", UPPER = "#2F7FE6", MINE = "#F6B91A", THEIRS = "#9A6CE0", FREE = "#17A862", STOP = "#E23A3A", CORE = "#BDE6D7", CORE_IN = "#84C4B0", HULL = "#B4BADA", HULL_IN = "#8189B4", HULL_CUT = "#B9C1E6";
type P2 = [number, number];

// ---------------------------------------------------------------- the numbers
export const R = 1.2, PINS = 5, LEN = 5.1, PR = 0.27, HR = 0.31, UP_L = 1.3, CAP = 4.05, FLOOR = -0.45, UP_Y = CAP - UP_L - 0.18, KEY_LO = -0.9, KEY_HI = 0.55, STEP = 0.1, KEY_L = 4.9, KEY_W = 0.3;
export const pinX = (i: number) => 1.0 + 0.8 * i;
export const RIGHT = [3, 7, 2, 8, 5], WRONG = [3, 3, 2, 8, 9]; // depths 0-9; the neighbour's key differs in the second and the last tooth
const cutTop = (d: number) => KEY_HI - STEP * d;
export const lowL = (i: number) => R - cutTop(RIGHT[i]); // the lower pieces are made for the right key
// the upper edge of the blade, s from the shoulder to the tip
export const edge = (cuts: number[], s: number) => {
  let y = Math.min(KEY_HI, FLOOR + (KEY_L - s) * 1.6);
  cuts.forEach((d, i) => { y = Math.min(y, cutTop(d) + Math.max(0, Math.abs(s - pinX(i)) - 0.15) * 1.15); });
  return y;
};
// ins: how far the key still has to go (0 = in, > 0 = that many units to the left); null: no key
export type LockS = { cuts: number[] | null; out: number; turn: number };
export const NO_KEY: LockS = { cuts: null, out: 9, turn: 0 };
// the lower tip of pin i: it stands on the key's edge, or on the floor of its hole
export const tipY = (l: LockS, i: number) => {
  if (!l.cuts) return FLOOR;
  let y = FLOOR;
  for (let j = -6; j <= 6; j++) { const u = (j / 6) * PR, s = pinX(i) + l.out + u; if (s < KEY_L) y = Math.max(y, edge(l.cuts, Math.max(s, 0)) - Math.max(0, Math.abs(u) - 0.07) * 1.25); }
  return y;
};
export const gapY = (l: LockS, i: number) => tipY(l, i) + lowL(i); // where the cut between the two pieces stands; R = on the edge
export const allFree = (l: LockS) => Array.from({ length: PINS }, (_, i) => Math.abs(gapY(l, i) - R) < 0.012).every(Boolean);

// ---------------------------------------------------------------- shapes
const shapeOf = (pts: P2[]) => new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
const ext = (key: string, make: () => THREE.Shape, d: number, bevel = 0.02) => once(`lk|${key}|${d}`, () => new THREE.ExtrudeGeometry(make(), { depth: d - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 40 }).translate(0, 0, bevel));
const Ext: React.FC<{ g: THREE.BufferGeometry; z?: number; mat: THREE.Material; shadow?: boolean }> = ({ g, z = 0, mat, shadow = true }) => <mesh geometry={g} position={[0, 0, z]} material={mat} castShadow={shadow} receiveShadow />;
const cyl = (r: number, h: number, r2 = r, n = 36) => once(`lkc|${r}|${r2}|${h.toFixed(3)}|${n}`, () => new THREE.CylinderGeometry(r2, r, h, n));
const coil = () => once("lkcoil", () => { const n = 7, pts = Array.from({ length: 160 }, (_, i) => { const u = i / 159, a = u * n * Math.PI * 2; return new THREE.Vector3(0.2 * Math.cos(a), u * 1.6, 0.2 * Math.sin(a)); }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 420, 0.045, 8, false); });
export const Coil: React.FC<{ x?: number; y0: number; y1: number }> = ({ x = 0, y0, y1 }) => <mesh geometry={coil()} position={[x, y0, 0]} scale={[1, Math.max(0.05, y1 - y0) / 1.6, 1]} material={metal("#8D95A6")} castShadow />;

// one pin: the lower piece with its blunt tip at y (0 = the tip), the upper piece
export const Low: React.FC<{ x?: number; y: number; L: number; glow?: number }> = ({ x = 0, y, L, glow = 0 }) => {
  const m = gloss(LOWER, glow > 0 ? { emissive: LOWER, glow: Math.round(glow * 5) / 10 } : {});
  return <group position={[x, y, 0]}><mesh geometry={cyl(0.08, 0.24, PR)} position={[0, 0.12, 0]} material={m} castShadow receiveShadow /><mesh geometry={cyl(PR, L - 0.24 - 0.02)} position={[0, 0.24 + (L - 0.26) / 2, 0]} material={m} castShadow receiveShadow /></group>;
};
export const Upp: React.FC<{ x?: number; y: number; glow?: number }> = ({ x = 0, y, glow = 0 }) => <mesh geometry={cyl(PR, UP_L - 0.02)} position={[x, y + 0.02 + (UP_L - 0.02) / 2, 0]} material={gloss(UPPER, glow > 0 ? { emissive: UPPER, glow: Math.round(glow * 5) / 10 } : {})} castShadow receiveShadow />;

// many keys at once: one shape in one colour
export const keyGeo = (cuts: number[]) => once(`lkone|${cuts.join("")}`, () => { const a = ext(`blade|${cuts.join("")}`, bladeShape(cuts), KEY_W, 0.03).clone().translate(0, 0, -KEY_W / 2), b = ext("head", headShape, 0.5, 0.09).clone().translate(0, 0, -0.25), A = a.index ? a.toNonIndexed() : a, B = b.index ? b.toNonIndexed() : b, g = new THREE.BufferGeometry();
  for (const n of ["position", "normal"]) { const x = A.attributes[n].array as Float32Array, y = B.attributes[n].array as Float32Array, z = new Float32Array(x.length + y.length); z.set(x); z.set(y, x.length); g.setAttribute(n, new THREE.BufferAttribute(z, 3)); }
  return g; });
// ---------------------------------------------------------------- the key: its shoulder at x 0, the blade to +x, the head to -x; flat in the xy plane
const bladeShape = (cuts: number[]) => () => {
  const p: P2[] = [[-0.6, KEY_LO], [KEY_L - 0.35, KEY_LO], [KEY_L, FLOOR - 0.1]];
  for (let s = KEY_L; s >= 0; s -= 0.02) p.push([s, edge(cuts, s)]);
  p.push([0, KEY_HI], [0, 0.85], [-0.6, 0.85]);
  return shapeOf(p);
};
const headShape = () => { const s = new THREE.Shape(), c: P2 = [-1.75, 0], w = 1.3; s.absellipse(c[0], c[1], w, w, 0, Math.PI * 2, false, 0); const h = new THREE.Path(); h.absellipse(c[0] - 0.62, c[1], 0.3, 0.3, 0, Math.PI * 2, true, 0); s.holes.push(h); return s; };
export const LockKey: React.FC<{ cuts: number[]; color: string }> = ({ cuts, color }) => (
  <group>
    <Ext g={ext(`blade|${cuts.join("")}`, bladeShape(cuts), KEY_W, 0.03)} z={-KEY_W / 2} mat={clay(color, { rough: 0.3, metal: 0.25, env: 1 })} />
    <Seg a={[-0.3, -0.52, KEY_W / 2]} b={[4.35, -0.52, KEY_W / 2]} r={0.045} mat={clay(color, { rough: 0.5, metal: 0.2, env: 0.5 })} shadow={false} />
    <Ext g={ext("head", headShape, 0.5, 0.09)} z={-0.25} mat={gloss(color)} />
  </group>
);

// ---------------------------------------------------------------- cut along its length: the back half, the cut at z 0
const HULL_TOP = 4.45, HULL_LO = -1.72, Z0 = -1.7;
const upperHull = () => { const p: P2[] = [[0, R]]; for (let i = 0; i < PINS; i++) p.push([pinX(i) - HR, R], [pinX(i) - HR, CAP], [pinX(i) + HR, CAP], [pinX(i) + HR, R]); p.push([LEN + 0.05, R], [LEN + 0.05, HULL_LO + 0.52], [LEN + 0.55, HULL_LO + 0.52], [LEN + 0.55, HULL_TOP], [0, HULL_TOP]); return shapeOf(p); };
const lowerHull = () => shapeOf([[0, HULL_LO], [LEN + 0.55, HULL_LO], [LEN + 0.55, -R], [0, -R]]);
const corePieces = (): P2[][] => { const xs = [0, ...Array.from({ length: PINS }, (_, i) => [pinX(i) - HR, pinX(i) + HR]).flat(), LEN]; return Array.from({ length: PINS + 1 }, (_, i): P2[] => [[xs[2 * i], 0.62], [xs[2 * i + 1], 0.62], [xs[2 * i + 1], R - 0.012], [xs[2 * i], R - 0.012]]); };
const halfDisc = (front: boolean) => once(`lkhalf|${front}`, () => { const s = new THREE.Shape(); s.absarc(0, 0, R - 0.012, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2, false); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: LEN, bevelEnabled: false, curveSegments: 48 }).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))); });
const chamber = () => once("lkcham", () => new THREE.CylinderGeometry(HR, HR, CAP - R, 24, 1, true, Math.PI / 2, Math.PI));

export type CutP = { l: LockS; keyColor?: string; line?: number; lineColor?: string; shut?: number; glow?: number[]; drop?: number[] };
// shut: 0-1 the front half of the core is back in its place (needed before it turns). drop: how far each pin is still up in its shaft (0 = down where it belongs, 1 = all the way up)
export const LockCut: React.FC<CutP> = ({ l, keyColor = MINE, line = 0, lineColor = FREE, shut = 0, glow = [], drop = [] }) => {
  const turned = Math.abs(l.turn) > 0.0005, S = Math.round(clamp01(shut) * 20) / 20;
  const cut = clay(HULL_CUT, { rough: 0.7 }), coreM = clay(CORE, { rough: 0.6 });
  return (
    <group>
      {/* the hull: the faces of the cut, the shafts, the bottom */}
      <Ext g={ext("uh", upperHull, 1.7, 0.012)} z={Z0} mat={cut} />
      <Ext g={ext("lh", lowerHull, 1.7, 0.012)} z={Z0} mat={cut} />
      {Array.from({ length: PINS }, (_, i) => <mesh key={i} geometry={chamber()} position={[pinX(i), (R + CAP) / 2, 0]} material={clay(HULL_IN, { side: THREE.DoubleSide, rough: 0.8 })} receiveShadow />)}
      <RBox at={[-0.16, 1.35, -0.7]} size={[0.3, 6.5, 2.0]} r={0.1} mat={clay(HULL, { rough: 0.45 })} />
      {/* the core and what turns with it */}
      <group rotation={[l.turn, 0, 0]}>
        <mesh geometry={halfDisc(false)} position={[0, 0, -0.17]} material={clay(CORE_IN, { rough: 0.75 })} receiveShadow />
        {turned ? <mesh geometry={halfDisc(false)} material={coreM} receiveShadow castShadow /> : (
          <>
            {corePieces().map((p, i) => <Ext key={i} g={ext(`cp${i}`, () => shapeOf(p), 0.18, 0.006)} z={-0.18} mat={coreM} />)}
            <Ext g={ext("cl", () => shapeOf([[0, -R + 0.03], [LEN, -R + 0.03], [LEN, -0.95], [0, -0.95]]), 0.18, 0.006)} z={-0.18} mat={coreM} />
          </>
        )}
        {S > 0 ? <mesh geometry={halfDisc(true)} material={S >= 1 ? coreM : fade(CORE, S, { rough: 0.6 })} castShadow={S >= 1} receiveShadow /> : null}
        {S > 0 ? Array.from({ length: PINS }, (_, i) => Math.abs(gapY(l, i) - R) < 0.05 ? <mesh key={i} geometry={cyl(PR, 0.04)} position={[pinX(i), R - 0.012, 0]} material={gloss(LOWER, glow[i] ? { emissive: LOWER, glow: 0.3 } : {})} receiveShadow /> : null) : null}
        {l.cuts ? <group position={[-l.out, 0, 0]}><LockKey cuts={l.cuts} color={keyColor} /></group> : null}
        {Array.from({ length: PINS }, (_, i) => <Low key={i} x={pinX(i)} y={tipY(l, i) + clamp01(drop[i] ?? 0) * (UP_Y - gapY(l, i))} L={lowL(i)} glow={glow[i] ?? 0} />)}
      </group>
      {Array.from({ length: PINS }, (_, i) => { const y = lerp(turned && l.cuts && allFree(l) ? R : gapY(l, i), UP_Y, clamp01(drop[i] ?? 0)); return <React.Fragment key={i}><Upp x={pinX(i)} y={y} glow={glow[i] ?? 0} /><Coil x={pinX(i)} y0={y + UP_L} y1={CAP} /></React.Fragment>; })}
      {line > 0.02 ? <Seg a={[0.08, R, 0.34]} b={[lerp(0.1, LEN - 0.05, clamp01(line)), R, 0.34]} r={0.045} mat={clay(lineColor, { emissive: lineColor, glow: 0.7 })} shadow={false} /> : null}
    </group>
  );
};

// ---------------------------------------------------------------- cut across pin i, seen from the key's side
// up: the height of the blade under the pin (the same `tipY`), turn: clockwise; press: 0-1 the pin pushed out against the wall
const endHull = () => { const s = new THREE.Shape(), a = Math.asin(0.95 / 1.85); s.absarc(0, 0, 1.85, Math.PI / 2 + a, Math.PI / 2 - a + Math.PI * 2, false); s.lineTo(0.95, 4.45); s.lineTo(-0.95, 4.45); s.closePath(); const h = new THREE.Path(), b = Math.asin(HR / R); h.absarc(0, 0, R + 0.01, Math.PI / 2 - b, Math.PI / 2 + b - Math.PI * 2, true); h.lineTo(-HR, CAP); h.lineTo(HR, CAP); h.closePath(); s.holes.push(h); return s; };
const endCore = () => { const s = new THREE.Shape(), b = Math.asin(HR / (R - 0.02)), w = KEY_W / 2 + 0.03; s.absarc(0, 0, R - 0.02, Math.PI / 2 + b, Math.PI / 2 - b + Math.PI * 2, false); [[HR, FLOOR + 0.18], [w, FLOOR], [w, -0.95], [-w, -0.95], [-w, FLOOR], [-HR, FLOOR + 0.18]].forEach(([x, y]) => s.lineTo(x, y)); s.closePath(); return s; };
export const LockEnd: React.FC<{ i?: number; tip: number; blade?: number | null; turn?: number; keyColor?: string; ring?: string | null; glow?: number }> = ({ i = 1, tip, blade = null, turn = 0, keyColor = MINE, ring = null, glow = 0 }) => {
  const free = Math.abs(turn) > 0.06, y = free ? R : tip + lowL(i);
  return (
    <group>
      <Ext g={ext("eh", endHull, 1.2, 0.03)} z={-1.2} mat={clay(HULL_CUT, { rough: 0.65 })} />
      <RBox at={[0, 1.3, -1.35]} size={[2.0, 5.8, 0.2]} r={0.05} mat={clay(HULL_IN)} />
      <group rotation={[0, 0, -turn]}>
        <Ext g={ext("ec", endCore, 1.1, 0.03)} z={-1.12} mat={clay(CORE, { rough: 0.6 })} />
        <RBox at={[0, 0, -1.16]} size={[0.7, 2.1, 0.1]} r={0.02} mat={clay(CORE_IN)} />
        {blade !== null ? <RBox at={[0, (KEY_LO + blade) / 2, -0.45]} size={[KEY_W, blade - KEY_LO, 0.96]} r={0.03} mat={clay(keyColor, { rough: 0.35, metal: 0.2, env: 1 })} /> : null}
        <group position={[0, 0, -0.27]}><Low y={tip} L={lowL(i)} glow={glow} /></group>
      </group>
      <group position={[0, 0, -0.27]}><Upp y={y} glow={glow} /><Coil y0={y + UP_L} y1={CAP} /></group>
      {ring ? <mesh position={[0, 0, 0.05]} material={clay(ring, { emissive: ring, glow: 0.7 })}><torusGeometry args={[R, 0.045, 12, 90]} /></mesh> : null}
    </group>
  );
};

// ---------------------------------------------------------------- the case without its cover, seen from outside: key and core turn anticlockwise, the cam pulls the bolt to the left
const CAM = 2.1;
export const camPhi = (turn: number) => Math.PI - turn; // 0 = up, positive = to the right
export const boltX = (turn: number) => { const f = camPhi(turn), x = CAM * Math.sin(f); if (f > 0.75) return 0; if (f < -0.7) return CAM * Math.sin(-0.7) - 0.24 - 1.0; return Math.min(0, x - 0.24 - 1.0); };
const boltShape = () => shapeOf([[-2.6, 1.72], [1.0, 1.72], [1.0, 2.42], [1.85, 2.42], [1.85, 1.72], [5.5, 1.72], [5.5, 2.95], [-2.6, 2.95]]);
export const LockCase: React.FC<{ turn: number; keyIn?: number; cuts?: number[]; keyColor?: string }> = ({ turn, keyIn = 1, cuts = RIGHT, keyColor = MINE }) => (
  <group>
    <RBox at={[-0.2, 0.3, -1.35]} size={[8.6, 7.4, 0.3]} r={0.14} mat={clay("#D9DDEE", { rough: 0.6 })} />
    {[[-0.2, 3.9, 8.6, 0.3], [-0.2, -3.3, 8.6, 0.3], [-4.4, 0.3, 0.3, 7.4], [4.0, -0.95, 0.3, 4.9], [4.0, 3.6, 0.3, 0.9]].map(([x, y, w, h], j) => <RBox key={j} at={[x, y, -0.8]} size={[w, h, 1.2]} r={0.1} mat={clay(HULL, { rough: 0.5 })} />)}
    {/* the door frame with the hole for the bolt */}
    <RBox at={[6.1, 0.3 - 2.2, -0.8]} size={[2.8, 7.0, 1.5]} r={0.06} mat={clay("#E9C79C", { rough: 0.8 })} />
    <RBox at={[6.1, 6.3, -0.8]} size={[2.8, 6.6, 1.5]} r={0.06} mat={clay("#E9C79C", { rough: 0.8 })} />
    <RBox at={[6.6, 2.3, -1.2]} size={[1.8, 1.8, 0.6]} r={0.04} mat={clay("#A9793F")} />
    <group position={[boltX(turn), 0, 0]}><Ext g={ext("bolt", boltShape, 0.62, 0.05)} z={-1.1} mat={metal("#9AA6B8", { rough: 0.4 })} /></group>
    {[-3.2, 3.1].map((x) => <RBox key={x} at={[x, 3.15, -0.8]} size={[0.7, 0.22, 0.9]} r={0.08} mat={clay(HULL_IN)} />)}
    <group rotation={[0, 0, -camPhi(turn)]}><Seg a={[0, 0, -0.75]} b={[0, CAM, -0.75]} r={0.62} r2={0.24} mat={clay("#F08A3C", { rough: 0.45 })} /></group>
    <mesh geometry={cyl(1.42, 0.5, 1.42, 60)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.5]} material={clay(HULL, { rough: 0.45 })} castShadow receiveShadow />
    <group rotation={[0, 0, turn]}>
      <mesh geometry={cyl(R, 0.5, R, 60)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.42]} material={clay(CORE, { rough: 0.55 })} castShadow receiveShadow />
      <RBox at={[0, -0.16, -0.165]} size={[0.36, 1.5, 0.02]} r={0.008} mat={clay("#3E5B55")} shadow={false} />
      {keyIn > 0.01 ? <group position={[0, 0, lerp(5.6, -0.1, clamp01(keyIn))]} rotation={[0, Math.PI / 2, 0]}><LockKey cuts={cuts} color={keyColor} /></group> : null}
    </group>
  </group>
);

// the lock as it looks on the door: a plate with the core and its slot, middle at the origin, facing +z
export const LockFace: React.FC<{ turn?: number; children?: React.ReactNode }> = ({ turn = 0, children }) => (
  <group>
    <mesh geometry={cyl(2.15, 0.35, 1.95, 72)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]} material={metal("#C9CEDA", { rough: 0.3 })} castShadow receiveShadow />
    <group rotation={[0, 0, turn]}>
      <mesh geometry={cyl(R, 0.4, R, 60)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.16]} material={clay(CORE, { rough: 0.45 })} castShadow receiveShadow />
      <RBox at={[0, -0.16, 0.365]} size={[0.38, 1.55, 0.02]} r={0.008} mat={clay("#2F4540")} shadow={false} />
      {children}
    </group>
  </group>
);
export const Spark: React.FC<{ at: V3; k: number; s?: number }> = ({ at, k, s = 1 }) => k <= 0.02 ? null : <group position={at}>{Array.from({ length: 8 }, (_, j) => { const a = (j / 8) * Math.PI * 2, q = clamp01(k), r0 = s * (0.35 + 0.25 * (1 - q)), r1 = r0 + 0.3 * s * q; return <Seg key={j} a={[Math.cos(a) * r0, Math.sin(a) * r0, 0]} b={[Math.cos(a) * r1, Math.sin(a) * r1, 0]} r={0.05 * s} mat={clay(STOP, { emissive: STOP, glow: 0.5 })} shadow={false} />; })}</group>;
