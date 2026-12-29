// sewing_machine: one lockstitch, cut open along the seam (03_shorts/sewing_machine: script, FACTS.md). 3D studio (DECISIONS #77).
// Everything hangs on one number, the angle `a` of the handwheel (0 = needle lowest), after the maker's table (Union Special, 1980): the hook makes two turns a stitch (point at 30 + 2a degrees, counter-clockwise seen from the bobbin side),
// it enters the loop at 30, the loop is round the bobbin at 135 where the lever above is lowest, the lever pulls it off and tight until 235, the cloth steps to the left from 180, when the needle is out.
// The hook passes on the far side of the needle (its scarf side), one strand of the loop goes in front of the bobbin case, the other behind it; the case touches nothing.
// Colours: red = the upper thread, blue = the lower thread, steel = the hook.
import React from "react";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/sewing_machine.json";
import type { V3 } from "./kit3";
import { clamp01 } from "./kit3";
import { Ball, INKY, Lathe, RBox, Seg, Studio, Tag, Toy, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  who: S.at("hook", "ո՞վ"),
  thr: S.beat("threads"), up: S.at("threads", "վերևից"), low: S.at("threads", "Մյուսը"),
  loo: S.beat("loop"), down: S.at("loop", "վերջ"), rise: S.at("loop", "բարձրանում"), bulge: S.at("loop", "փքվում"),
  car: S.beat("carry"), enter: S.at("carry", "մտնում"), round: S.at("carry", "շուրջը"),
  sec: S.beat("secret"), loose: S.at("secret", "ազատ"), slip: S.at("secret", "սահում"),
  tig: S.beat("tighten"), pull: S.at("tighten", "քաշում"), mid: S.at("tighten", "մեջտեղում"), step: S.at("tighten", "քայլ"),
  spe: S.beat("speed"), n800: S.at("speed", "850"),
  clo: S.beat("closing"), under: S.at("closing", "տակ"),
  hookEnd: S.beat("threads").start, last: S.beat("closing").start + 0.3, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, UP = "#D7263D", LOW = "#2F6FD6";
const TOP = 1.3, BOT = 1.14, MID = 1.22, STEP = 0.26, B: [number, number] = [0, 0.62], RC = 0.22, RH = 0.31, rad = Math.PI / 180;

const Thread: React.FC<{ pts: V3[]; c: string; r?: number }> = ({ pts, c, r = 0.013 }) => { const m = gloss(c, { rough: 0.45 }); return <>{pts.slice(1).map((p, i) => <React.Fragment key={i}><Seg a={pts[i]} b={p} r={r} mat={m} shadow={false} /><Ball at={p} r={r * 1.02} mat={m} shadow={false} /></React.Fragment>)}</>; };
const bez = (a: V3, c: V3, b: V3, n = 12): V3[] => Array.from({ length: n + 1 }, (_, i): V3 => { const k = i / n, q = 1 - k; return [0, 1, 2].map((j) => q * q * a[j] + 2 * q * k * c[j] + k * k * b[j]) as V3; });
const eyeY = (a: number) => 0.87 + 0.4 * (1 - Math.cos(a * rad)); // lowest 0.87; at 75 the point leaves the cloth from below, at 100 it is out
const lever = (a: number) => { const q = ((a % 360) + 360) % 360, lo = 1.78, hi = 2.22; return q >= 135 && q < 235 ? lerp(lo, hi, smooth((q - 135) / 100)) : lerp(hi, lo, smooth((((q - 235) + 360) % 360) / 260)); };
// one moment of the machine; `n` = stitches already in the cloth
const Cut: React.FC<{ a: number; n?: number; glow?: number }> = ({ a: raw, n = 5, glow = 0 }) => {
  const a = ((raw % 360) + 360) % 360, y = eyeY(a), s = STEP * smooth((a - 180) / 150), al = (30 + 2 * a) * rad, u = (2 * a - 60) / 360, H: V3 = [-s, BOT - 0.01, 0], ly = lever(a);
  const hx = (k: number) => -k * STEP - s, P: V3 = [B[0] + RH * Math.cos(al), B[1] + RH * Math.sin(al), -0.07], gone = smooth((u - 0.76) / 0.24), T: V3 = [lerp(P[0], H[0], gone), lerp(P[1], H[1], gone), lerp(P[2], 0, gone)];
  const lock = a >= 210 ? lerp(BOT - 0.03, MID, smooth((a - 210) / 30)) : BOT; // where red and blue hold each other at the newest hole
  const c = (z: number): V3 => [-0.3 * Math.sin(2 * Math.PI * u) + H[0] * 0.5, 0.68 + 0.24 * Math.abs(Math.cos(Math.PI * u)), z * Math.pow(Math.max(0, Math.sin(Math.PI * clamp01(u))), 0.5)];
  const E: V3 = [0.05, B[1] + RC - 0.01, 0.0], inn = a < 78 || a > 285, bul = a < 30 ? 0.1 * smooth(a / 28) : 0, blue = gloss(LOW, { rough: 0.45 });
  return (
    <group>
      {/* the cloth: two layers behind the cut, the plate under it, the teeth */}
      {[0, 1].map((i) => <RBox key={i} at={[-0.35, TOP - 0.04 - i * 0.08, -0.17]} size={[2.5, 0.078, 0.34]} r={0.01} mat={clay(i ? "#F2D9A6" : "#F7E7C2", { rough: 0.95 })} />)}
      {[[-0.75, 1.35], [0.62, 1.1]].map(([x, w]) => <RBox key={x} at={[x, BOT - 0.03, -0.17]} size={[w, 0.03, 0.36]} r={0.008} mat={metal("#C3C9D2")} />)}
      {[0, 1, 2, 3].map((i) => { const on = a > 135 && a < 330 ? 1 : 0; return <Seg key={i} a={[-0.62 + i * 0.07 - s * on, BOT - 0.05, -0.1]} b={[-0.63 + i * 0.07 - s * on, BOT + (on ? 0.012 : -0.03), -0.1]} r={0.03} r2={0.004} mat={metal("#8F97A3")} />; })}
      {/* the seam: red on top, blue below, they hold each other halfway in every hole */}
      {Array.from({ length: n }, (_, i) => { const x1 = hx(i + 1), x0 = i === 0 ? hx(0) : hx(i); return <React.Fragment key={i}><Thread c={UP} pts={[[x1, MID, 0.012], [x1 + 0.012, TOP + 0.008, 0.012], [x0 - 0.012, TOP + 0.008, 0.012], ...(i === 0 ? [] : [[x0, MID, 0.012] as V3])]} />{i === 0 ? null : <Thread c={LOW} pts={[[x1, MID, 0.012], [x1 + 0.012, BOT - 0.004, 0.012], [x0 - 0.012, BOT - 0.004, 0.012], [x0, MID, 0.012]]} />}</React.Fragment>; })}
      {a >= 210 ? <><Thread c={UP} pts={[[hx(0) - 0.012, TOP + 0.008, 0.012], [hx(0), lock, 0.012], [hx(0) + 0.012, TOP + 0.008, 0.012]]} /><Thread c={LOW} pts={[[hx(1), MID, 0.012], [hx(1) + 0.012, BOT - 0.004, 0.012], [hx(0) - 0.012, BOT - 0.004, 0.012], [hx(0), lock, 0.012], [hx(0) + 0.014, BOT - 0.01, 0.012], E]} /></> : <Thread c={LOW} pts={[[hx(1), MID, 0.012], [hx(1) + 0.012, BOT - 0.012, 0.012], E]} />}
      {/* the upper thread: lever, needle, eye, and the loop under the cloth */}
      <Thread c={UP} pts={[[0.62, 2.5, -0.1], [0.3, ly, 0], [0.02, y + 1.0, 0.03], [0.012, y, 0.03]]} />
      {inn ? <Thread c={UP} pts={[[-0.012, TOP + 0.008, 0.012], ...(y < BOT ? bez([-0.012, BOT, -0.02], [-0.012, (BOT + y) / 2 - 0.05, -0.03 - 2 * bul], [0, y, -0.02], 8) : [[0, y, 0] as V3])]} /> : a < 210 ? <Thread c={UP} pts={[[0, y, 0.0], [hx(0) + 0.012, TOP + 0.008, 0.012], [hx(0) + 0.01, BOT, 0.0]]} /> : <Thread c={UP} pts={[[0, y, 0.0], [hx(0) + 0.012, TOP + 0.008, 0.012]]} />}
      {u > 0 && u < 1 ? <><Thread c={UP} pts={bez([H[0] + 0.008, H[1], 0.004], c(0.17), T, 16)} /><Thread c={UP} pts={bez([H[0] - 0.008, H[1], -0.004], c(-0.15), T, 16)} />{inn ? null : <Thread c={UP} pts={[[hx(0) - 0.012, TOP + 0.008, 0.012], [hx(0) - 0.01, BOT, 0]]} />}</> : null}
      {/* the needle: eye at the point, a hollow above it on the far side */}
      <Seg a={[0, y + 0.95, 0]} b={[0, y + 0.1, 0]} r={0.026} mat={metal("#D5DAE2")} /><Seg a={[0, y + 0.1, 0.004]} b={[0, y - 0.05, 0]} r={0.021} r2={0.004} mat={metal("#D5DAE2")} /><Ball at={[0, y, 0.016]} r={[0.008, 0.017, 0.012]} mat={clay("#2E2933")} shadow={false} /><RBox at={[0, y + 1.15, 0]} size={[0.11, 0.42, 0.11]} r={0.03} mat={metal("#AEB6C2")} />
      {/* the lever above */}
      <Seg a={[0.3, ly, 0]} b={[0.62, ly * 0.35 + 1.3, -0.12]} r={0.022} mat={metal("#AEB6C2")} /><mesh position={[0.3, ly, 0]} material={metal("#AEB6C2")}><torusGeometry args={[0.03, 0.012, 8, 20]} /></mesh>
      {/* the hook: a plate on its shaft behind, the ring with its point; the bobbin case stands free in front of the plate */}
      <mesh position={[0, B[1], -0.2]} rotation={[Math.PI / 2, 0, 0]} material={metal("#8F97A3")} castShadow><cylinderGeometry args={[0.24, 0.24, 0.03, 48]} /></mesh><Seg a={[0, B[1], -0.2]} b={[0, B[1], -0.75]} r={0.06} mat={metal("#7E8793")} />
      <group position={[0, B[1], -0.07]} rotation={[0, 0, al]}><mesh rotation={[0, 0, -4.0]} material={metal("#9AA3B0")} castShadow><torusGeometry args={[RH, 0.024, 12, 70, 3.9]} /></mesh><Seg a={[RH * Math.cos(-0.12), RH * Math.sin(-0.12), 0]} b={[RH * 0.985, 0.075, 0]} r={0.026} r2={0.004} mat={metal("#9AA3B0")} />{[-1.2, -2.4, -3.6].map((q) => <Seg key={q} a={[RH * Math.cos(q), RH * Math.sin(q), 0]} b={[0.22 * Math.cos(q), 0.22 * Math.sin(q), -0.12]} r={0.016} mat={metal("#8F97A3")} />)}</group>
      <mesh position={[0.006 * Math.sin(raw * 0.035), B[1] + 0.005 * Math.cos(raw * 0.035), 0.0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#E9ECF1", { rough: 0.35, metal: 0.3, emissive: "#FFD43B", glow: 0.35 * glow })} castShadow><cylinderGeometry args={[RC, RC, 0.13, 56]} /></mesh><mesh position={[0, B[1], 0.068]} rotation={[Math.PI / 2, 0, 0]} material={blue}><cylinderGeometry args={[0.165, 0.165, 0.012, 48]} /></mesh>{[0.075, 0.105, 0.135].map((r) => <mesh key={r} position={[0, B[1], 0.076]} material={clay("#2259B3", { rough: 0.5 })}><torusGeometry args={[r, 0.004, 6, 48]} /></mesh>)}<Ball at={[0, B[1], 0.075]} r={[0.045, 0.045, 0.012]} mat={metal("#D5DAE2")} />
      <RBox at={[RC * 0.72 + 0.02, B[1] + RC * 0.72 + 0.03, 0.03]} size={[0.05, 0.05, 0.04]} r={0.008} rot={[0, 0, -0.78]} mat={clay("#6B6474")} />
    </group>
  );
};
// which moment of the stitch the film stands at. The clear parts are slow, nothing jumps back
const angle = (t: number, T: Tm) => {
  const K: [number, number][] = [[T.thr.start, 285], [T.loo.start, 300], [T.down, 360], [T.rise, 375], [T.bulge + 0.2, 386], [T.enter, 393], [T.round + 0.2, 480], [T.sec.start + 0.3, 484], [T.sec.start + 0.6, 440], [T.loose, 440], [T.slip + 0.6, 496], [T.tig.start, 497], [T.pull + 0.4, 565], [T.mid + 0.2, 600], [T.step + 0.6, 700], [T.spe.start, 720]];
  if (t >= T.spe.start) return 720 + 360 * Math.max(0, t - T.spe.start - 1.6) * lerp(0.7, 2.6, smooth((t - T.spe.start - 1.6) / 2.5));
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [t0, x] = K[i - 1], [t1, y] = K[i]; return lerp(x, y, smooth(clamp01((t - t0) / Math.max(0.05, t1 - t0)))); }
  return 285;
};
const Inside: Shot = ({ t, T }) => {
  const a = angle(t, T), V = shotAt(t, [
    { at: 0, c: [0, 1.22, 0], h: 2.35, yaw: 0.3, pitch: 0.1 }, { at: T.thr.start, dur: 5, c: [0, 1.22, 0], h: 2.2, yaw: 0.14, pitch: 0.08 },
    { at: T.loo.start, dur: 1.4, c: [0, 0.84, 0], h: 1.0, yaw: 1.05, pitch: 0.1 }, { at: T.car.start, dur: 1.2, c: [0, 0.84, 0], h: 1.25, yaw: 0.95, pitch: 0.1 }, { at: T.enter + 0.4, dur: 1.4, c: [0, 0.84, 0], h: 1.35, yaw: 0.18, pitch: 0.06 },
    { at: T.sec.start + 0.2, dur: 1.4, c: [0, 0.76, -0.05], h: 1.2, yaw: 1.12, pitch: 0.12 }, { at: T.slip, dur: 1.6, c: [0, 0.8, 0], h: 1.3, yaw: 0.75, pitch: 0.12 },
    { at: T.tig.start, dur: 1.2, c: [-0.05, 1.25, 0], h: 2.1, yaw: 0.16, pitch: 0.06 }, { at: T.mid - 0.4, dur: 1, c: [-0.2, 0.92, 0], h: 1.0, yaw: 0.1, pitch: 0.06 }, { at: T.spe.start, dur: 1.2, c: [-0.55, 1.2, 0], h: 0.72, yaw: 0.05, pitch: 0.05 }, { at: T.spe.start + 2.0, dur: 1.6, c: [-0.05, 1.15, 0], h: 2.1, yaw: 0.15, pitch: 0.08 }]);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.2} floor={false} bg="#E3EFF8" keyDir={[-2.4, 3.4, 5]} light={2.3}><RBox at={[0, 1.2, -2.2]} size={[12, 8, 0.1]} r={0.01} mat={clay("#D2E4F1", { rough: 0.95 })} /><Cut a={a} glow={ramp(t, T.loose - 0.2, 0.4) * (1 - ramp(t, T.slip, 0.4))} /></Studio>
      <Tag p={[0.3, 1.95, 0]} view={V} dx={150} on={t < T.loo.start ? Math.min(1.05, pop(t, T.up)) : 0} bg="#F6CFCB" size={42}>վերևի թել</Tag><Tag p={[0, 0.4, 0]} view={V} dy={50} on={t < T.loo.start ? Math.min(1.05, pop(t, T.low)) : 0} bg="#D3E1F8" size={42}>ներքևի թել</Tag>
      <Tag x={540} y={250} on={t < T.car.start ? Math.min(1.05, pop(t, T.bulge)) : 0} bg="#F6CFCB" size={52}>օղակ</Tag><Tag x={540} y={250} on={t < T.sec.start ? ramp(t, T.enter - 0.2, 0.3) : 0} bg="#D9DEE6" size={52}>կեռիկ</Tag>
      <Tag x={540} y={250} on={t < T.tig.start ? Math.min(1.05, pop(t, T.loose)) : 0} bg="#FFD43B" size={50}>կոճն ամուր կապված չէ</Tag><Tag p={[0.3, 2.1, 0]} view={V} dx={130} on={t < T.mid - 0.3 ? Math.min(1.05, pop(t, T.pull)) : 0} bg="#D9DEE6" size={44}>լծակ</Tag>
      <Tag x={540} y={250} on={Math.min(1.06, pop(t, T.n800))} bg="#FFD43B" size={56}>մինչև 850 / րոպե</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the machine from outside
const Machine: React.FC<{ t: number; run: number; open: number }> = ({ t, run, open }) => {
  const nd = 0.07 * Math.sin(t * 16) * run, body = gloss("#2E2933", { rough: 0.25 }), gold = metal("#E2B12A");
  return (
    <group>
      <RBox at={[0.1, 0.06, 0]} size={[1.7, 0.12, 0.62]} r={0.04} mat={open > 0.03 ? clay("#2E2933", { opacity: 1 - 0.78 * open, rough: 0.25 }) : body} /><RBox at={[0.72, 0.48, 0]} size={[0.34, 0.8, 0.32]} r={0.09} mat={body} /><RBox at={[0.12, 0.82, 0]} size={[1.4, 0.28, 0.28]} r={0.11} mat={body} /><RBox at={[-0.48, 0.66, 0]} size={[0.26, 0.5, 0.28]} r={0.08} mat={body} />
      <mesh position={[0.98, 0.72, 0]} rotation={[0, Math.PI / 2, 0]} material={metal("#C3C9D2")} castShadow><torusGeometry args={[0.17, 0.035, 14, 44]} /></mesh><Seg a={[0.86, 0.72, 0]} b={[1.0, 0.72, 0]} r={0.05} mat={metal("#C3C9D2")} /><Seg a={[1.0, 0.72 + 0.15 * Math.sin(t * 16 * run), 0.15 * Math.cos(t * 16 * run)]} b={[1.08, 0.72 + 0.15 * Math.sin(t * 16 * run), 0.15 * Math.cos(t * 16 * run)]} r={0.022} mat={clay("#8E5F36")} />
      {[[0.12, 0.82, 0.145]].map(([x, y, z]) => <React.Fragment key={x}><mesh position={[x, y, z]} material={gold}><torusGeometry args={[0.09, 0.01, 8, 40]} /></mesh>{[-0.22, 0.22].map((d) => <Ball key={d} at={[x + d, y, z]} r={[0.05, 0.02, 0.006]} mat={gold} />)}</React.Fragment>)}
      <Lathe name="smspool" at={[0.3, 0.96, 0]} pts={[[0, 0], [0.075, 0], [0.075, 0.02], [0.06, 0.03], [0.06, 0.16], [0.075, 0.17], [0.075, 0.19], [0, 0.19]]} mat={gloss(UP)} /><Thread c={UP} r={0.006} pts={[[0.3, 1.08, 0.06], [-0.3, 1.0, 0.1], [-0.48, 0.72 + nd * 0.6, 0.16], [-0.48, 0.36 + nd, 0.02]]} />
      <Seg a={[-0.48, 0.44, 0]} b={[-0.48, 0.36 + nd, 0]} r={0.024} mat={metal("#C3C9D2")} /><Seg a={[-0.48, 0.36 + nd, 0]} b={[-0.48, 0.18 + nd, 0]} r={0.01} r2={0.003} mat={metal("#D5DAE2")} /><RBox at={[-0.48, 0.135, 0.08]} size={[0.14, 0.02, 0.2]} r={0.008} mat={metal("#C3C9D2")} /><RBox at={[-0.55, 0.125, 0.12]} size={[0.62, 0.014, 0.72]} r={0.006} mat={clay("#F7E7C2", { rough: 0.95 })} />
      {open > 0.03 ? <group position={[-0.48, -0.16, 0.12]} scale={0.8 * open}><mesh rotation={[0, 0, t * 32 * run]} material={metal("#9AA3B0")}><torusGeometry args={[0.2, 0.022, 10, 48, 4.2]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(LOW)}><cylinderGeometry args={[0.13, 0.13, 0.08, 40]} /></mesh></group> : null}
    </group>
  );
};
const Outside: Shot = ({ t, T }) => {
  const clo = t > T.spe.start, open = clo ? smooth((t - T.under + 0.6) / 0.6) : 0, V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.35, yaw: 0.2, pitch: 0.12 }, { at: 0.01, dur: 6, c: [0, 1.05, 0], h: 2.15, yaw: 0.05, pitch: 0.12 }, { at: T.clo.start - 0.2, c: [0, 1.05, 0], h: 2.4, yaw: -0.1, pitch: 0.1 }, { at: T.clo.start, dur: 5, c: [-0.1, 0.98, 0], h: 2.2, yaw: 0.05, pitch: 0.08 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#F6E4CF" keyDir={[-2.8, 5, 5]} light={2.3}><RBox at={[0, 1.8, -1.3]} size={[10, 5.6, 0.1]} r={0.01} mat={clay("#EBD3B8", { rough: 0.95 })} />
        <RBox at={[0, 0.7, 0.1]} size={[2.1, 0.06, 0.95]} r={0.02} mat={open > 0.03 ? clay("#A9785A", { opacity: 1 - 0.75 * open, rough: 0.8 }) : clay("#A9785A", { rough: 0.8 })} />{[-0.95, 0.95].map((x) => <Seg key={x} a={[x, 0.68, 0.1]} b={[x, 0, 0.1]} r={0.04} mat={clay("#8E5F36")} />)}
        {/* seen from behind (mirrored: the wheel is on our left), so the boy sits on the side where one sews */}<group position={[0, 0.73, 0.1]} scale={[-1, 1, 1]}><Machine t={t} run={1} open={open} /></group>
        <Toy at={[0.28, 0.16, -0.6]} look={HERO} pose={{ lean: 0.15, arms: [{ to: [-0.1, 0.8, 0.42] }, { to: [0.32, 0.8, 0.42] }], face: { eyes: 1, brow: 0.7, smile: 0.3, look: [0.25, -0.5] } }} /></Studio>
      <Tag p={[0.48, 0.55, 0.4]} view={V} dy={30} on={clo ? 0 : Math.min(1.08, pop(t, T.who))} bg="#FFD43B" size={70}>?</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Outside], [T.thr.start - 0.05, Inside], [T.clo.start - 0.05, Outside]], "Ասեղը լրիվ չի անցնում։|Ո՞վ է միացնում թելերը", "Գործը կտորի|տակ է արվում", { size: 76 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.who, name: "pop" }, { t: T.up, name: "pluck1" }, { t: T.low, name: "pluck2" }, { t: T.down, name: "swish" }, { t: T.bulge, name: "pop" }, { t: T.enter, name: "swish" }, { t: T.round, name: "whoosh" }, { t: T.loose, name: "ding" }, { t: T.slip, name: "swish" }, { t: T.pull, name: "whoosh" }, { t: T.mid, name: "thud" }, { t: T.n800, name: "ding" }, { t: T.under, name: "chime" }];
};
export const SEWING_MACHINE: StudioDef = { id: "SewingMachine3D", short: "sewing_machine", page: ["#F6E4CF", "#EBD3B8"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
