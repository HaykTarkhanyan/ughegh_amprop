// Things and clothes for everyday scenes and laboratories: a thermometer with a scale (`Gauge`, `gaugeY`), fan, spoon, spray bottle, hair dryer, tiled wall,
// glasses, white coat and stethoscope, a sitting pose; a chair; a meter with a mark, stairs, a treadmill; a clock with a sector, table, bowl, tick.
// First used in hand_dryer, stain_spotlight, luggage_wheels and wrinkled_fingers.
import React from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "../kit3";
import { Ball, INKY, Lathe, RBox, Seg, Tube, clay, gloss, metal } from "../studio";
import type { ToyPose } from "../studio";
import { HEAT, keep, Inst, YUP } from "./air";
import { BLOOD } from "./bighand";


// ---------------------------------------------------------------- things
// a teaspoon of the real size (bowl 31 x 45 mm, 5.5 ml): fill = share of its water by volume; below 0.05 the water is four drops of 0.05 ml
export const SP = { a: 0.0155, b: 0.0225, c: 0.0078 };
export const Spoon: React.FC<{ at: V3; rot?: V3; fill: number; scale?: number }> = ({ at, rot = [0, 0, 0], fill, scale = 1 }) => {
  let h = 0;
  for (let i = 0, lo = 0, hi = 1; i < 18; i++) { h = (lo + hi) / 2; if ((3 * h * h - h * h * h) / 2 < fill) lo = h; else hi = h; }
  const rf = Math.sqrt(Math.max(0, 1 - (1 - h) * (1 - h)));
  const steel = metal("#CDD3DA", { rough: 0.2, side: THREE.DoubleSide });
  return (
    <group position={at} rotation={rot} scale={scale}>
      <mesh scale={[SP.a, SP.c, SP.b]} geometry={keep("spoonbowl", () => new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2))} material={steel} castShadow receiveShadow />
      <mesh scale={[SP.a, 0.6, SP.b]} rotation={[0, 0, 0]} geometry={keep("spoonrim", () => new THREE.TorusGeometry(1, 0.035, 10, 60).rotateX(Math.PI / 2).scale(1, 0.05, 1))} material={steel} />
      <Tube name="spoon-handle" pts={[[0, -0.001, -SP.b + 0.001], [0, 0.002, -0.034], [0, 0.006, -0.055], [0, 0.007, -0.085], [0, 0.004, -0.112]]} r={0.0026} mat={steel} />
      <Ball at={[0, 0.0035, -0.112]} r={[0.006, 0.0022, 0.014]} mat={steel} />
      {fill > 0.05 ? <Ball at={[0, -SP.c + SP.c * h, 0]} r={[SP.a * rf * 0.99, 0.0016, SP.b * rf * 0.99]} mat={clay("#7CCBF7", { opacity: 0.86, rough: 0.02, coat: 1, env: 1.7 })} shadow={false} />
        : fill > 0.001 ? [[-0.002, 0.0115], [-0.0088, 0.002], [0.003, 0.001], [-0.004, -0.009]].map(([x, z], i) => <Ball key={i} at={[x, -SP.c * Math.sqrt(1 - (x / SP.a) ** 2 - (z / SP.b) ** 2) + 0.0006, z]} r={[0.0036, 0.0019, 0.0036]} rot={[-z * 22, 0, x * 32]} mat={clay("#2F9BEF", { opacity: 0.92, rough: 0.02, coat: 1, env: 1.6 })} shadow={false} />) : null}
    </group>
  );
};

// tiles as one piece of geometry in the xy plane, centred at the origin, facing +z
export const tileGeo = (w: number, h: number, s: number, seed: string, tone: [string, string]) => keep(`tile|${w}|${h}|${s}|${seed}`, () => {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
  const nx = Math.round(w / s), ny = Math.round(h / s);
  const c = new THREE.Color();
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const b = new THREE.BoxGeometry(s - 0.007, s - 0.007, 0.014).translate((i - nx / 2 + 0.5) * s, (j - ny / 2 + 0.5) * s, 0.007);
    const n0 = pos.length / 3;
    pos.push(...Array.from(b.attributes.position.array));
    nor.push(...Array.from(b.attributes.normal.array));
    c.set(tone[0]).lerp(new THREE.Color(tone[1]), random(`${seed}${i}|${j}`));
    for (let k = 0; k < b.attributes.position.count; k++) col.push(c.r, c.g, c.b);
    idx.push(...Array.from((b.index as THREE.BufferAttribute).array).map((x) => x + n0));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
});
export const Tiles: React.FC<{ at: V3; w: number; h: number; s?: number; floor?: boolean; tone?: [string, string]; grout?: string; seed?: string }> = ({ at, w, h, s = 0.2, floor, tone = ["#D6EADF", "#C4DDD0"], grout = "#F4FAF6", seed = "w" }) => (
  <group position={at} rotation={floor ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}>
    <mesh geometry={tileGeo(w, h, s, `${seed}${tone[0]}`, tone)} material={keep("tilemat", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.2, envMapIntensity: 0.6 }))} receiveShadow />
    <mesh position={[0, 0, 0.001]} material={clay(grout, { rough: 0.9 })} receiveShadow><planeGeometry args={[w, h]} /></mesh>
  </group>
);

// a straight thermometer with a linear scale: lo..hi over h metres, standing on `at` (its bulb below the scale)
export const Gauge: React.FC<{ at: V3; lo: number; hi: number; v: number; h: number; step?: number; color?: string; s?: number }> = ({ at, lo, hi, v, h, step = 1, color = HEAT, s = 1 }) => {
  const y = (x: number) => 0.13 * s + ((x - lo) / (hi - lo)) * h;
  const n = Math.round((hi - lo) / step);
  return (
    <group position={at}>
      <RBox at={[0.01 * s, (y(hi) + 0.02) / 2, -0.045 * s]} size={[0.27 * s, y(hi) + 0.17 * s, 0.03 * s]} r={0.014 * s} mat={clay(INKY.dark, { rough: 0.5 })} />
      <RBox at={[0.01 * s, (y(hi) + 0.02) / 2, -0.03 * s]} size={[0.24 * s, y(hi) + 0.14 * s, 0.03 * s]} r={0.014 * s} mat={clay("#FFFFFF", { rough: 0.5 })} />
      <Seg a={[-0.03 * s, 0.05 * s, 0]} b={[-0.03 * s, y(hi) + 0.01 * s, 0]} r={0.03 * s} mat={clay("#D9E2E8", { rough: 0.3 })} />
      <Ball at={[-0.03 * s, 0.035 * s, 0.004 * s]} r={0.05 * s} mat={gloss(color)} />
      <Seg a={[-0.03 * s, 0.04 * s, 0.004 * s]} b={[-0.03 * s, Math.max(0.06 * s, y(v) - 0.02 * s), 0.004 * s]} r={0.031 * s} mat={gloss(color, { emissive: color, glow: 0.3 })} />
      <Inst geo={keep("tick", () => new THREE.BoxGeometry(1, 1, 1))} mat={clay(INKY.dark)} ms={Array.from({ length: n + 1 }, (_, i) => {
        const big = i % 5 === 0;
        return new THREE.Matrix4().compose(new THREE.Vector3((big ? 0.04 : 0.032) * s, y(lo + i * step), -0.012 * s), new THREE.Quaternion(), new THREE.Vector3((big ? 0.055 : 0.034) * s, 0.006 * s, 0.006 * s));
      })} />
    </group>
  );
};
export const gaugeY = (at: V3, lo: number, hi: number, h: number, v: number, s = 1) => at[1] + 0.13 * s + ((v - lo) / (hi - lo)) * h;
// a standing fan that blows along +x; hub at y h
export const Fan: React.FC<{ at: V3; h?: number; t: number; s?: number; yaw?: number; color?: string }> = ({ at, h = 0.95, t, s = 1, yaw = Math.PI / 2, color = "#F4EFE6" }) => (
  <group position={at} rotation={[0, yaw, 0]}>
    <Lathe at={[0, 0, -0.06]} name="fanbase" pts={[[0, 0.05], [0.05, 0.05], [0.13, 0.035], [0.19, 0.012], [0.19, 0], [0, 0]]} mat={gloss(color)} />
    <Seg a={[0, 0.03, -0.06]} b={[0, h, -0.06]} r={0.018} mat={metal("#C2C8D0")} />
    <group position={[0, h, 0]} scale={s}>
      <Seg a={[0, 0, -0.14]} b={[0, 0, -0.03]} r={0.06} mat={gloss(color)} />
      <group rotation={[0, 0, t * 17]}>
        {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, 0, (i * Math.PI) / 2]}><Ball at={[0.02, 0.115, 0.03]} r={[0.062, 0.1, 0.008]} rot={[0, 0.45, 0.25]} mat={clay("#7FBFB4", { rough: 0.35, coat: 0.4 })} /></group>)}
        <Ball at={[0, 0, 0.04]} r={[0.04, 0.04, 0.03]} mat={gloss("#7FBFB4")} />
      </group>
      {[[0.255, 0.012, 0.0], [0.24, 0.006, 0.07], [0.16, 0.005, 0.082], [0.08, 0.005, 0.086]].map(([R, r, z], i) => <mesh key={i} position={[0, 0, z]} material={metal("#D5DAE0", { rough: 0.25 })} castShadow><torusGeometry args={[R, r, 10, 56]} /></mesh>)}
      <Inst geo={keep("wire", () => new THREE.CylinderGeometry(0.0032, 0.0032, 1, 8))} mat={metal("#D5DAE0", { rough: 0.25 })} ms={Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        const p = (r: number, z: number) => new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z);
        const A = p(0.04, 0.086), B = p(0.24, 0.07);
        return new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(YUP, B.clone().sub(A).normalize()), new THREE.Vector3(1, A.distanceTo(B), 1));
      })} />
    </group>
  </group>
);
export const Glasses: React.FC = () => <>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.075, 0.02, 0.193]} rotation={[0, s * 0.3, 0]} material={gloss("#2B2530")}><torusGeometry args={[0.046, 0.007, 10, 32]} /></mesh>)}<Seg a={[-0.03, 0.025, 0.204]} b={[0.03, 0.025, 0.204]} r={0.006} mat={gloss("#2B2530")} /></>;
export const CoatSkirt: React.FC<{ color?: string }> = ({ color = "#FFFFFF" }) => (
  <>
    <Lathe at={[0, 0.46, 0]} name="hd-coat" pts={[[0.2, 0], [0.205, 0.02], [0.19, 0.2], [0.17, 0.42], [0.15, 0.43]]} mat={clay(color, { rough: 0.7, side: THREE.DoubleSide })} />
    <Seg a={[0.02, 0.49, 0.2]} b={[0.015, 0.86, 0.17]} r={0.006} mat={clay("#C9CED6")} shadow={false} />
  </>
);
export const CoatFront: React.FC<{ shirt: string }> = ({ shirt }) => <><RBox at={[0, 0.33, 0.118]} size={[0.1, 0.17, 0.03]} r={0.012} mat={clay(shirt)} />{[0.18, 0.1, 0.02].map((y) => <Ball key={y} at={[0.03, y, 0.135]} r={0.011} mat={clay("#9AA3AE")} shadow={false} />)}</>;
export const SprayBottle: React.FC<{ at: V3; rot?: V3 }> = ({ at, rot }) => (
  <group position={at} rotation={rot}>
    <Lathe at={[0, -0.15, 0]} name="spray" pts={[[0, 0], [0.036, 0.002], [0.042, 0.015], [0.042, 0.09], [0.034, 0.118], [0.016, 0.135], [0.015, 0.15], [0, 0.15]]} mat={clay("#8FD3F7", { opacity: 0.8, rough: 0.08, coat: 1, env: 1.3 })} />
    <RBox at={[0.012, 0.018, 0]} size={[0.075, 0.036, 0.032]} r={0.012} mat={gloss("#FFFFFF")} />
    <Seg a={[0.05, 0.02, 0]} b={[0.066, 0.02, 0]} r={0.009} mat={gloss("#D8DEE5")} />
    <Seg a={[0.032, 0.004, 0]} b={[0.026, -0.038, 0]} r={0.0065} mat={gloss("#D8DEE5")} />
  </group>
);
export const seated = (extra: ToyPose = {}): ToyPose => ({ hip: -0.335, feet: [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }], arms: [{ to: [-0.12, 0.62, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.12, 0.62, 0.3], pole: [1, -0.4, -0.3] }], ...extra });

// ---------------------------------------------------------------- the treatment room
export const Stetho: React.FC = () => (
  <>
    <Tube name="stetho" r={0.011} mat={clay("#3B3642", { rough: 0.4 })} pts={[[-0.075, 0.49, 0.02], [-0.085, 0.42, 0.115], [-0.045, 0.3, 0.15], [0, 0.26, 0.153], [0.045, 0.3, 0.15], [0.085, 0.42, 0.115], [0.075, 0.49, 0.02]]} />
    <Seg a={[0, 0.26, 0.153]} b={[0, 0.17, 0.15]} r={0.01} mat={clay("#3B3642", { rough: 0.4 })} />
    <Ball at={[0, 0.155, 0.155]} r={[0.028, 0.028, 0.012]} mat={metal("#D5DAE0", { rough: 0.2 })} />
  </>
);

// ---------------------------------------------------------------- at home
export const HairDryer: React.FC<{ at: V3; q: THREE.Quaternion; k: number }> = ({ at, q, k }) => (
  <group position={at} quaternion={q}>
    {/* blows along +z; the grip goes down */}
    <Seg a={[0, 0, -0.045]} b={[0, 0, 0.03]} r={0.048} mat={gloss("#8A6FC2")} />
    <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#8A6FC2")} castShadow><cylinderGeometry args={[0.032, 0.045, 0.12, 36]} /></mesh>
    <mesh position={[0, 0, 0.162]} material={clay(INKY.dark)} castShadow><torusGeometry args={[0.031, 0.006, 10, 32]} /></mesh>
    <mesh position={[0, 0, 0.158]} material={clay("#4A2B1C", { emissive: HEAT, glow: 0.8 * k })}><circleGeometry args={[0.029, 28]} /></mesh>
    <Seg a={[0, -0.03, -0.012]} b={[0, -0.16, -0.035]} r={0.02} mat={gloss("#6E55A3")} />
    <RBox at={[0, -0.065, 0.008]} size={[0.014, 0.03, 0.01]} r={0.004} mat={clay("#FFFFFF")} />
  </group>
);

export const Chair: React.FC<{ at: V3; yaw?: number; color?: string }> = ({ at, yaw = 0, color = "#5B8DEF" }) => (
  <group position={at} rotation={[0, yaw, 0]}>
    <RBox at={[0, 0.42, 0]} size={[0.46, 0.05, 0.44]} r={0.022} mat={clay(color, { rough: 0.6 })} />
    <RBox at={[0, 0.76, -0.21]} size={[0.44, 0.36, 0.045]} r={0.022} mat={clay(color, { rough: 0.6 })} />
    {[-0.19, 0.19].map((x) => [-0.18, 0.18].map((z) => <Seg key={`${x}${z}`} a={[x, 0.02, z]} b={[x, 0.41, z]} r={0.014} mat={metal()} />))}
    {[-0.17, 0.17].map((x) => <Seg key={x} a={[x, 0.42, -0.2]} b={[x, 0.7, -0.215]} r={0.014} mat={metal()} />)}
  </group>
);

export const Belt: React.FC<{ z: number; shift: number; w?: number; len?: number }> = ({ z, shift, w = 1.2, len = 3.9 }) => (
  <group position={[0, 0, z]}>
    <RBox at={[0, -0.075, 0]} size={[len, 0.11, w]} r={0.05} mat={clay("#E8DDD0", { rough: 0.5, coat: 0.2 })} />
    <RBox at={[0, -0.02, 0]} size={[len - 0.14, 0.03, w - 0.16]} r={0.012} mat={clay("#4B4553", { rough: 0.8 })} />
    {Array.from({ length: 14 }, (_, i) => {
      const x = ((((i * 0.28 - shift) % (len - 0.3)) + (len - 0.3)) % (len - 0.3)) - (len - 0.3) / 2;
      return <RBox key={i} at={[x, -0.0035, 0]} size={[0.026, 0.003, w - 0.2]} r={0.001} mat={clay("#6E6776", { rough: 0.8 })} shadow={false} />;
    })}
  </group>
);
export const Stairs: React.FC<{ n: number; rise: number; depth: number; w?: number }> = ({ n, rise, depth, w = 1.5 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => <RBox key={i} at={[(i + 0.5) * depth + ((n - i - 1) * depth) / 2, (i + 0.5) * rise, 0]} size={[(n - i) * depth, rise - 0.004, w]} r={0.02} mat={clay(["#D9A491", "#CF9583", "#E2B4A2"][i % 3], { rough: 0.95, env: 0.35 })} />)}
  </group>
);
export const Meter: React.FC<{ at: V3; k: number; color: string; h?: number; cap?: string; mark?: number }> = ({ at, k, color, h = 1.3, cap = INKY.dark, mark }) => (
  <group position={at}>
    <RBox at={[0, h / 2, 0]} size={[0.2, h, 0.2]} r={0.09} mat={clay("#FFFFFF", { opacity: 0.4, rough: 0.1, coat: 1, env: 1.2 })} />
    <RBox at={[0, 0.03 + (k * (h - 0.06)) / 2, 0]} size={[0.13, Math.max(0.03, k * (h - 0.06)), 0.13]} r={0.05} mat={gloss(color, { emissive: color, glow: 0.2 })} />
    <RBox at={[0, 0.0, 0]} size={[0.28, 0.06, 0.28]} r={0.025} mat={clay(cap)} />
    {mark ? <RBox at={[0, 0.03 + mark * (h - 0.06), 0]} size={[0.3, 0.018, 0.24]} r={0.006} mat={clay(INKY.dark)} /> : null}
  </group>
);


// ================================================================ props
export const Tick: React.FC<{ at: V3; s?: number; color?: string }> = ({ at, s = 1, color = "#2FA84F" }) => s <= 0.02 ? null : (
  <group position={at} scale={s}>
    <Seg a={[-0.11, 0.01, 0]} b={[-0.03, -0.08, 0]} r={0.032} mat={gloss(color)} />
    <Seg a={[-0.03, -0.08, 0]} b={[0.13, 0.12, 0]} r={0.032} mat={gloss(color)} />
  </group>
);
export const Clock: React.FC<{ at: V3; r?: number; min: number; sector?: boolean; yaw?: number }> = ({ at, r = 0.3, min, sector, yaw = 0 }) => {
  const a = (min / 60) * Math.PI * 2;
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={r}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(INKY.teal)} castShadow><cylinderGeometry args={[1.12, 1.12, 0.2, 60]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={clay("#FFFFFF", { rough: 0.5 })}><cylinderGeometry args={[0.98, 0.98, 0.2, 60]} /></mesh>
      {sector && min > 0.3 ? <mesh position={[0, 0, 0.136]} material={clay("#FFD43B", { rough: 0.6, side: THREE.DoubleSide })}><circleGeometry args={[0.8, 60, Math.PI / 2 - a, a]} /></mesh> : null}
      {Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[0.84 * Math.sin((i * Math.PI) / 6), 0.84 * Math.cos((i * Math.PI) / 6), 0.14]} size={i % 3 ? [0.04, 0.09, 0.02] : [0.07, 0.16, 0.02]} r={0.008} rot={[0, 0, (-i * Math.PI) / 6]} mat={clay(INKY.dark)} shadow={false} />)}
      <Seg a={[0, 0, 0.17]} b={[0.42 * Math.sin(-1.0 + a / 12), 0.42 * Math.cos(-1.0 + a / 12), 0.17]} r={0.045} mat={clay(INKY.dark)} shadow={false} />
      <Seg a={[0, 0, 0.2]} b={[0.7 * Math.sin(a), 0.7 * Math.cos(a), 0.2]} r={0.035} mat={clay(BLOOD)} shadow={false} />
      <Ball at={[0, 0, 0.2]} r={0.07} mat={clay(BLOOD)} shadow={false} />
    </group>
  );
};
export const Table: React.FC<{ at: V3; w: number; d?: number; h?: number; color?: string }> = ({ at, w, d = 0.7, h = 0.74, color = "#F7F1E8" }) => (
  <group position={at}>
    <RBox at={[0, h - 0.03, 0]} size={[w, 0.06, d]} r={0.02} mat={clay(color, { rough: 0.5, coat: 0.2 })} />
    {[-1, 1].map((s) => <RBox key={s} at={[s * (w / 2 - 0.12), (h - 0.06) / 2, 0]} size={[0.07, h - 0.06, d - 0.16]} r={0.015} mat={clay("#B9B2BE")} />)}
  </group>
);
export const BOWL: [number, number][] = [[0, 0], [0.09, 0.004], [0.16, 0.05], [0.2, 0.13], [0.208, 0.14], [0.194, 0.138], [0.15, 0.06], [0, 0.03]];
export const Bowl: React.FC<{ at: V3; s?: number; color?: string }> = ({ at, s = 1, color = "#FFFFFF" }) => (
  <group position={at} scale={s}>
    <Lathe at={[0, 0, 0]} name="bowl" pts={BOWL} mat={gloss(color)} />
    <mesh position={[0, 0.112, 0]} material={gloss("#6CC4EE", { rough: 0.08 })}><cylinderGeometry args={[0.18, 0.17, 0.012, 40]} /></mesh>
  </group>
);
