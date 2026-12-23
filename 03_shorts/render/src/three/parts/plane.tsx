// An airliner: `Airplane` from outside (nose to +x, 5 m long as drawn), `Cabin` from inside (the window wall at z = WALL, seats facing +x), what is outside
// its windows (`climb` 0 on the ground .. 1 above the clouds, `pitch` the plane's tilt), and `AirDots`: air as dots in a box, as many as its pressure.
// First used in plane_ears.
import React from "react";
import { random } from "remotion";
import { lerp } from "../../theme";
import { clamp01 } from "../kit3";
import type { V3 } from "../kit3";
import { Ball, INKY, Lathe, Puff, RBox, Swarm, clay, gloss, metal } from "../studio";
import { Plate, plate } from "./rail";
import type { R4 } from "./rail";

const FUSE: [number, number][] = [[0, -2.5], [0.09, -2.42], [0.2, -1.9], [0.36, -1.1], [0.42, -0.4], [0.42, 1.4], [0.4, 1.85], [0.29, 2.2], [0.13, 2.42], [0, 2.47]];
const WING: [number, number][] = [[0.55, 0], [-0.55, 0], [-1.25, 2.55], [-0.95, 2.6], [0.1, 0.9]];
const FINP: [number, number][] = [[-1.72, 0.2], [-2.5, 0.2], [-2.72, 1.15], [-2.38, 1.15]];
export const Airplane: React.FC<{ at?: V3; pitch?: number; yaw?: number; roll?: number; scale?: number; color?: string }> = ({ at = [0, 0, 0], pitch = 0, yaw = 0, roll = 0, scale = 1, color = INKY.teal }) => {
  const white = gloss("#FFFFFF", { rough: 0.35 }), c = gloss(color);
  return (
    <group position={at} rotation={[roll, yaw, pitch, "YZX"]} scale={scale}>
      <Lathe at={[0, 0, 0]} name="ap-fuse" pts={FUSE} rot={[0, 0, -Math.PI / 2]} mat={white} />
      <Lathe at={[-0.004, 0, 0]} name="ap-tail" pts={[[0, -2.52], [0.1, -2.43], [0.21, -1.9], [0.3, -1.45], [0.27, -1.44], [0, -1.44]]} rot={[0, 0, -Math.PI / 2]} mat={c} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <group rotation={[s * Math.PI / 2, 0, 0]} position={[0.2, -0.14, s * 0.25]} scale={[1, 1, 1]}><Puff name="ap-wing" pts={WING} at={[0, 0, -0.035]} depth={0.03} bevel={0.028} smooth={false} mat={clay("#E9EDF2")} /></group>
          <group rotation={[s * Math.PI / 2, 0, 0]} position={[-2.05, 0.08, s * 0.08]} scale={0.36}><Puff name="ap-wing" pts={WING} at={[0, 0, -0.035]} depth={0.03} bevel={0.028} smooth={false} mat={clay("#E9EDF2")} /></group>
          <Lathe at={[0.2, -0.36, s * 1.05]} name="ap-eng" pts={[[0, -0.3], [0.1, -0.3], [0.17, 0.05], [0.18, 0.32], [0.15, 0.34], [0, 0.26]]} rot={[0, 0, -Math.PI / 2]} mat={c} />
          <Swarm pts={Array.from({ length: 15 }, (_, i) => ({ p: [1.45 - i * 0.2, 0.1, s * 0.405] as V3, r: 0.036 }))} mat={gloss("#3B4A66")} shadow={false} />
          <Ball at={[2.06, 0.17, s * 0.2]} r={[0.13, 0.07, 0.09]} rot={[0, s * 0.45, -0.35]} mat={gloss("#3B4A66")} shadow={false} />
        </group>
      ))}
      <Puff name="ap-fin" pts={FINP} at={[0, 0, -0.04]} depth={0.035} bevel={0.025} smooth={false} mat={c} />
    </group>
  );
};

// ================================================================ the cabin
export const WALL = -0.66;
export const PITCH_X = 1.05; // from seat to seat
const WINX = [-3, -2, -1, 0, 1, 2, 3].map((i) => i * PITCH_X + 0.18);
const holes: R4[] = WINX.map((x) => [x - 0.17, 1.02, x + 0.17, 1.52, 0.15]);
export const PlaneSeat: React.FC<{ at: V3; color?: string; tray?: number }> = ({ at, color = "#5A6FA8", tray = 0 }) => (
  <group position={at} rotation={[0, Math.PI / 2, 0]}>
    <RBox at={[0, 0.38, 0.02]} size={[0.52, 0.17, 0.5]} r={0.07} mat={clay(color)} />
    <group position={[0, 0.44, -0.26]} rotation={[-0.13, 0, 0]}><RBox at={[0, 0.42, 0]} size={[0.52, 0.92, 0.15]} r={0.07} mat={clay(color)} /><RBox at={[0, 0.76, 0.03]} size={[0.38, 0.24, 0.13]} r={0.05} mat={clay("#FFFFFF")} /></group>
    {[-1, 1].map((s) => <group key={s}><RBox at={[s * 0.29, 0.6, 0.02]} size={[0.07, 0.05, 0.42]} r={0.022} mat={clay("#E3E6EC")} /><RBox at={[s * 0.29, 0.42, -0.05]} size={[0.04, 0.34, 0.2]} r={0.015} mat={clay("#C5CBD6")} /></group>)}
    <RBox at={[0, 0.15, 0]} size={[0.4, 0.28, 0.3]} r={0.03} mat={metal("#AEB6C2")} />
    {tray > 0.01 ? <group position={[0, 0.72, -0.37]} rotation={[-(1 - tray) * 1.45, 0, 0]}><RBox at={[0, 0, -0.2]} size={[0.46, 0.024, 0.36]} r={0.01} mat={clay("#F2F3F5", { rough: 0.45 })} /></group> : null}
  </group>
);
const puffs = (seed: string, n: number, box: [V3, V3], t: number, v: number) => Array.from({ length: n }, (_, i) => {
  const L = box[1][0] - box[0][0], x = (((random(`${seed}x${i}`) * L - t * v) % L) + L) % L;
  return { c: [box[0][0] + x, lerp(box[0][1], box[1][1], random(`${seed}y${i}`)), lerp(box[0][2], box[1][2], random(`${seed}z${i}`))] as V3, s: 0.6 + random(`${seed}s${i}`) };
});
export const Clouds: React.FC<{ seed: string; n: number; box: [V3, V3]; t: number; v?: number; s?: number; opacity?: number }> = ({ seed, n, box, t, v = 1, s = 1, opacity = 1 }) => (
  <Swarm shadow={false} mat={clay("#FFFFFF", { rough: 1, env: 0.7, emissive: "#FFFFFF", glow: 0.18, opacity: Math.round(opacity * 10) / 10 })} pts={puffs(seed, n, box, t, v).flatMap(({ c, s: k }, i) => [0, 1, 2, 3, 4].map((j) => ({ p: [c[0] + (j - 2) * 0.55 * k * s, c[1] + (j % 2) * 0.2 * k * s, c[2] + 0.2 * random(`${seed}${i}${j}`)] as V3, r: (0.62 - 0.12 * Math.abs(j - 2)) * k * s })))} />
);
// what one sees through the windows: land that sinks away, clouds that come down past, blue above them
const Outside: React.FC<{ climb: number; pitch: number; t: number }> = ({ climb, pitch, t }) => {
  const k = clamp01(climb), y = lerp(0.2, -7.5, k);
  return (
    <group position={[0, 1.2, -9]} rotation={[0, 0, -pitch]}>
      <mesh position={[0, 0, -9]} material={clay(k > 0.7 ? "#8CC6EC" : "#B9DFF3", { emissive: k > 0.7 ? "#8CC6EC" : "#B9DFF3", glow: 0.55, rough: 1 })}><planeGeometry args={[90, 60]} /></mesh>
      <RBox at={[0, y - 6, -5]} size={[80, 10, 0.4]} r={0.1} mat={clay("#A9C56A")} shadow={false} />
      {[-9, -3.5, 2, 7.5, 13].map((x, i) => <Ball key={x} at={[x, y - 1.4, -4.4]} r={[3.6, 1.2 + 0.4 * (i % 2), 0.6]} mat={clay(i % 2 ? "#93B65F" : "#B8CC78")} shadow={false} />)}
      <Clouds seed="cab" n={14} box={[[-15, lerp(5, -4.4, k), -2], [15, lerp(9, -2.6, k), 0]]} t={t} v={2.2} />
    </group>
  );
};
export const Cabin: React.FC<{ t: number; climb?: number; pitch?: number; seats?: number[]; tray?: number[]; children?: React.ReactNode }> = ({ t, climb = 1, pitch = 0, seats = [-1, 0, 1], tray = [], children }) => (
  <group>
    <Outside climb={climb} pitch={pitch} t={t} />
    <Plate geo={plate("pl-wall", [-5, 0, 5, 1.98, 0.02], holes, 0.09)} mat={clay("#F4F1EA", { rough: 0.7 })} at={[0, 0, WALL - 0.12]} />
    {WINX.map((x) => <mesh key={x} position={[x, 1.27, WALL - 0.005]} scale={[1, 1.42, 1]} material={clay("#FFFFFF", { rough: 0.4 })} receiveShadow><torusGeometry args={[0.185, 0.02, 12, 48]} /></mesh>)}
    <RBox at={[0, 0.62, WALL + 0.0]} size={[10, 0.06, 0.05]} r={0.02} mat={clay("#DAD4CA")} />
    <RBox at={[0, -0.03, 0.6]} size={[10, 0.06, 2.8]} r={0.01} mat={clay("#8C93AB")} />
    <group rotation={[0.0, 0, 0]}><RBox at={[0, 2.12, WALL + 0.2]} size={[10, 0.42, 0.62]} r={0.14} mat={clay("#FFFFFF", { rough: 0.5 })} />{WINX.map((x) => <RBox key={x} at={[x + 0.5, 2.12, WALL + 0.505]} size={[0.012, 0.32, 0.02]} r={0.004} mat={clay("#D5D0C8")} shadow={false} />)}</group>
    <RBox at={[0, 3.3, WALL + 0.15]} size={[10, 2.0, 0.7]} r={0.1} mat={clay("#F7F4EE", { rough: 0.8 })} />
    <RBox at={[0, 1.95, WALL + 0.12]} size={[10, 0.03, 0.2]} r={0.012} mat={clay("#FFE9B8", { emissive: "#FFD98A", glow: 0.7 })} shadow={false} />
    {seats.map((i) => <PlaneSeat key={i} at={[i * PITCH_X, 0, 0]} tray={tray.includes(i) ? 1 : 0} />)}
    {children}
  </group>
);
// how a passenger sits in PlaneSeat (at = the seat, yaw PI/2)
export const PASSENGER = { hip: -0.31, feet: [{ p: [-0.1, 0, 0.42] as V3 }, { p: [0.1, 0, 0.42] as V3 }] as [{ p: V3 }, { p: V3 }] };

// air: n dots at pressure 1 in a box, wandering about; fewer when the pressure p falls (the last ones shrink away)
export const AirDots: React.FC<{ seed: string; n: number; p: number; box: [V3, V3]; t: number; r?: number; color: string; inside?: (q: V3) => boolean }> = ({ seed, n, p, box: [a, b], t, r = 0.026, color, inside }) => (
  <Swarm max={n} shadow={false} mat={clay(color, { rough: 0.35, emissive: color, glow: 0.35 })} pts={Array.from({ length: n }, (_, i) => {
    const w = (k: number, f: number) => 0.045 * Math.sin(t * f + i * 1.9 + k * 2.1);
    const q: V3 = [lerp(a[0], b[0], random(`${seed}a${i}`)) + w(0, 1.7), lerp(a[1], b[1], random(`${seed}b${i}`)) + w(1, 2.1), lerp(a[2], b[2], random(`${seed}c${i}`)) + w(2, 1.3)];
    return { p: q, r: inside && !inside(q) ? 0 : r * clamp01(p * n - i) };
  })} />
);
