// luggage_wheels: why a load on wheels is easier than on the back (03_shorts/luggage_wheels: script, FACTS.md). 3D studio (DECISIONS #77).
//   hook      twins on two belts: 100 kg on a handcart, 20 kg on the back; the two meters stop at almost the same number
//   zero      the textbook: the load is held up and moves forward, so the work on it is zero
//   body      each step lifts the hips and the pack: a glowing wave behind the walker, ghosts of earlier steps
//   bungee    the load on rubber cords floats level while the body bobs: walking gets cheaper
//   wheels    a rolling case draws a straight line; the floor carries it; about half a kilo of pull
//   floor     on tuff paving the small wheels jolt and stop; the backpack overtakes, then takes the stairs
//   you       a balance: the case against the walker himself
//   closing   airport and Kond's steps
// Colours: pink = the load, red = force up / effort, teal = the way forward and the straight line.
import React from "react";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Backpack, CASE, Paving, Suitcase, TileFloor, paveY } from "./props3";
import { joints, Arrow3, Ball, INKY, RBox, Seg, Studio, Swarm, TOY, Tag, Toy, clay, climb, gloss, metal, shotAt, walk } from "./studio";
import type { ToyLook } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/luggage_wheels.json";

const TWIN: ToyLook = { top: "#F2A541", hair: "#4A3428", legs: "#3F4E7A" };
const TWIN2: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#3F4E7A" };
const RED = "#E3203F";
const STEP = 0.92; // stride length of the walk cycle, m
const RIGHT = Math.PI / 2;

const times = (S: Timeline) => ({
  t20: S.at("hook", "20"), meas: S.at("hook", "Սա"), what: S.at("hook", "Ի՞նչ"),
  zero: S.beat("zero"), hold: S.at("zero", "Բեռը"), work0: S.at("zero", "զրո"), up: S.at("zero", "վեր"), fwd: S.at("zero", "առաջ"), flat: S.at("zero", "Այն"),
  body: S.beat("body"), cm: S.at("body", "3-ից"), pack: S.at("body", "ուսապարկը՝"), pay: S.at("body", "վճարում"), musc: S.at("body", "մկաններդ"),
  bungee: S.beat("bungee"), hang: S.at("bungee", "կախեցին"), less: S.at("bungee", "քիչ"), easy: S.at("bungee", "հեշտացավ"),
  wheels: S.beat("wheels"), holds: S.at("wheels", "պահում"), line: S.at("wheels", "ուղիղ"), k15: S.at("wheels", "15"), half: S.at("wheels", "կես"), enough: S.at("wheels", "բավական"),
  floor: S.beat("floor"), tiny: S.at("floor", "Փոքրիկ"), wall: S.at("floor", "պատ"), stairs: S.at("floor", "աստիճաններին"), wins: S.at("floor", "հաղթում"),
  you: S.beat("you"), pct: S.at("you", "6-ից"), saved: S.at("you", "խնայեց"), because: S.at("you", "Որովհետև"), big: S.at("you", "ամենամեծ"), self: S.at("you", "ինքդ"),
  close: S.beat("closing"), air: S.at("closing", "օդանավակայանում"), kond: S.at("closing", "Կոնդի"), heavy: S.at("closing", "ամենածանր"),
});
type Tm = ReturnType<typeof times>;

// ---------------------------------------------------------------- props of this Short
const Cart: React.FC<{ at: V3; roll: number; empty?: boolean }> = ({ at, roll, empty }) => {
  const R = 0.3;
  const wood = clay("#C98F54", { rough: 0.8 });
  const box = (x: number, y: number, w: number, h: number, c: string, k: string) => (
    <group key={k} position={[x, y, 0]}>
      <RBox at={[0, h / 2, 0]} size={[w, h, 0.62]} r={0.025} mat={clay(c, { rough: 0.85 })} />
      <RBox at={[0, h / 2, 0.313]} size={[w * 0.16, h * 0.98, 0.006]} r={0.003} mat={clay("#E9D3AE", { rough: 0.6 })} shadow={false} />
    </group>
  );
  return (
    <group position={at}>
      <RBox at={[0, R + 0.06, 0]} size={[1.12, 0.05, 0.7]} r={0.014} mat={wood} />
      {[-0.54, 0.54].map((x) => <RBox key={x} at={[x, R + 0.13, 0]} size={[0.035, 0.12, 0.7]} r={0.01} mat={wood} />)}
      {empty ? null : (
        <>
          {box(-0.24, R + 0.085, 0.52, 0.42, "#B9854E", "a")}
          {box(0.27, R + 0.085, 0.42, 0.5, "#D9A466", "b")}
          {box(-0.2, R + 0.51, 0.46, 0.32, "#E0B27A", "c")}
          {box(0.24, R + 0.59, 0.34, 0.26, "#C08A50", "d")}
        </>
      )}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, R, s * 0.42]} rotation={[0, 0, -roll / R]}>
          <mesh material={clay("#2E2933", { rough: 0.7 })} castShadow><torusGeometry args={[R - 0.035, 0.036, 16, 56]} /></mesh>
          {[0, 1, 2, 3, 4].map((i) => <Seg key={i} a={[(R - 0.05) * Math.cos((i * Math.PI) / 5), (R - 0.05) * Math.sin((i * Math.PI) / 5), 0]} b={[-(R - 0.05) * Math.cos((i * Math.PI) / 5), -(R - 0.05) * Math.sin((i * Math.PI) / 5), 0]} r={0.011} mat={metal()} />)}
          <Ball at={[0, 0, 0]} r={[0.05, 0.05, 0.045]} mat={gloss(RED)} />
        </group>
      ))}
      <Seg a={[0.52, R + 0.08, -0.22]} b={[1.12, 0.93, -0.16]} r={0.018} mat={wood} />
      <Seg a={[0.52, R + 0.08, 0.22]} b={[1.12, 0.93, 0.16]} r={0.018} mat={wood} />
      <Seg a={[1.12, 0.93, -0.2]} b={[1.12, 0.93, 0.2]} r={0.022} mat={clay(INKY.dark)} />
    </group>
  );
};
const Belt: React.FC<{ z: number; shift: number; w?: number; len?: number }> = ({ z, shift, w = 1.2, len = 3.9 }) => (
  <group position={[0, 0, z]}>
    <RBox at={[0, -0.075, 0]} size={[len, 0.11, w]} r={0.05} mat={clay("#E8DDD0", { rough: 0.5, coat: 0.2 })} />
    <RBox at={[0, -0.02, 0]} size={[len - 0.14, 0.03, w - 0.16]} r={0.012} mat={clay("#4B4553", { rough: 0.8 })} />
    {Array.from({ length: 14 }, (_, i) => {
      const x = ((((i * 0.28 - shift) % (len - 0.3)) + (len - 0.3)) % (len - 0.3)) - (len - 0.3) / 2;
      return <RBox key={i} at={[x, -0.0035, 0]} size={[0.026, 0.003, w - 0.2]} r={0.001} mat={clay("#6E6776", { rough: 0.8 })} shadow={false} />;
    })}
  </group>
);
const Stairs: React.FC<{ n: number; rise: number; depth: number; w?: number }> = ({ n, rise, depth, w = 1.5 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => <RBox key={i} at={[(i + 0.5) * depth + ((n - i - 1) * depth) / 2, (i + 0.5) * rise, 0]} size={[(n - i) * depth, rise - 0.004, w]} r={0.02} mat={clay(["#D9A491", "#CF9583", "#E2B4A2"][i % 3], { rough: 0.95, env: 0.35 })} />)}
  </group>
);
// a load that hangs in a frame on rubber cords (Rome et al., 2006). dy: how far the load sits from its rest place in the frame
const BungeePack: React.FC<{ dy: number; free: number }> = ({ dy, free }) => {
  const rod = metal("#8E959F", { rough: 0.4 });
  const y = 0.25 + dy * free;
  return (
    <group position={[0, 0, -0.33]}>
      {[-0.21, 0.21].map((x) => <Seg key={x} a={[x, -0.12, 0]} b={[x, 0.66, 0]} r={0.017} mat={rod} />)}
      {[-0.12, 0.66].map((h) => <Seg key={h} a={[-0.21, h, 0]} b={[0.21, h, 0]} r={0.017} mat={rod} />)}
      {[0.0, 0.5].map((h) => <Seg key={h} a={[0, h, 0]} b={[0, h, 0.2]} r={0.02} mat={rod} />)}
      <RBox at={[0, y, 0]} size={[0.33, 0.34, 0.24]} r={0.05} mat={clay(INKY.pink, { rough: 0.7 })} />
      {[-0.12, 0, 0.12].map((x) => (
        <React.Fragment key={x}>
          <Seg a={[x, 0.655, 0]} b={[x, y + 0.165, 0]} r={0.021} mat={gloss("#FFC21A")} />
          <Seg a={[x, -0.115, 0]} b={[x, y - 0.165, 0]} r={0.021} mat={gloss("#FFC21A")} />
        </React.Fragment>
      ))}
    </group>
  );
};
// a line of glowing dots behind a walker who stays in place: y(t') of the last seconds
const Trail: React.FC<{ t: number; speed: number; y: (t: number) => number; z?: number; x0?: number; len?: number; color: string; on?: number }> = ({ t, speed, y, z = 0, x0 = 0, len = 2.4, color, on = 1 }) => (
  <Swarm shadow={false} max={96} mat={clay(color, { emissive: color, glow: 0.85, rough: 0.4 })} pts={Array.from({ length: Math.round(96 * clamp01(on)) }, (_, i) => {
    const d = (i / 96) * len;
    return { p: [x0 - d, y(t - d / speed), z] as V3, r: 0.026 * (1 - 0.6 * (i / 96)) };
  })} />
);
const Meter: React.FC<{ at: V3; k: number; color: string; h?: number; cap?: string; mark?: number }> = ({ at, k, color, h = 1.3, cap = INKY.dark, mark }) => (
  <group position={at}>
    <RBox at={[0, h / 2, 0]} size={[0.2, h, 0.2]} r={0.09} mat={clay("#FFFFFF", { opacity: 0.4, rough: 0.1, coat: 1, env: 1.2 })} />
    <RBox at={[0, 0.03 + (k * (h - 0.06)) / 2, 0]} size={[0.13, Math.max(0.03, k * (h - 0.06)), 0.13]} r={0.05} mat={gloss(color, { emissive: color, glow: 0.2 })} />
    <RBox at={[0, 0.0, 0]} size={[0.28, 0.06, 0.28]} r={0.025} mat={clay(cap)} />
    {mark ? <RBox at={[0, 0.03 + mark * (h - 0.06), 0]} size={[0.3, 0.018, 0.24]} r={0.006} mat={clay(INKY.dark)} /> : null}
  </group>
);

const V = 0.95; // strides a second

// ---------------------------------------------------------------- shots
const ORANGE = "#F2A541";
const Pair: React.FC<{ t: number; T: Tm; mode: "hook" | "zero" | "save" }> = ({ t, T, mode }) => {
  const ph = t * V;
  const a = walk(ph), b = walk(ph + 0.23);
  const save = mode === "save";
  const k = mode === "zero" ? 0 : save ? ramp(t, T.you.start + 0.5, 0.9) : ramp(t, T.meas - 0.2, 0.9);
  const t0 = mode === "hook" ? 0.2 : save ? T.you.start : T.zero.start;
  const dim = mode === "zero" ? 0.0 : 0.34; // room for the meters on the right
  const view = shotAt(t, [{ at: 0, c: [dim, 0.5, 0], h: 3.95, yaw: 0.26, pitch: 0.5 }, { at: t0, dur: 7, c: [dim, 0.62, 0], h: 3.8, yaw: -0.08, pitch: 0.46 }]);
  const cart = save ? 391 : 425, pack = 418;
  const W = (w: number) => (w / 510) * k;
  return (
    <>
      <Studio view={view} at={[0, 0.6, 0]} area={3.2} fog={[8, 18]} floorY={-0.13}>
        <Belt z={1.4} shift={ph * STEP} w={1.1} />
        <Belt z={-1.4} shift={ph * STEP} w={1.1} />
        <Toy at={[0.72, 0, 1.4]} yaw={RIGHT} look={TWIN2} pose={{ ...a, lean: 0.12, arms: [{ to: [-0.17, 0.9, -0.16], pole: [-1, 0, -0.6] }, { to: [0.17, 0.9, -0.16], pole: [1, 0, -0.6] }], face: { smile: 0.8, eyes: 1 }, head: { yaw: -0.35 } }} />
        <Cart at={[-0.58, 0, 1.4]} roll={ph * STEP} empty={save} />
        <Toy at={[0.1, 0, -1.4]} yaw={RIGHT} look={TWIN} pose={{ ...b, lean: 0.17, face: { smile: -0.4, worry: 0.7, sweat: t * 0.7, eyes: 1 }, head: { yaw: -0.35 } }} onTorso={<Backpack bounce={-0.012 * Math.cos((ph + 0.23) * Math.PI * 4)} />} />
        {k > 0.01 ? (
          <>
            <Meter at={[1.46, 0, 0]} k={W(cart)} color={RED} cap={INKY.teal} />
            <Meter at={[2.02, 0, 0]} k={W(pack)} color={RED} cap={ORANGE} />
          </>
        ) : null}
      </Studio>
      <Tag p={[-0.58, save ? 0.62 : 1.42, 1.4]} view={view} on={1} bg="#FFFFFF" size={46}>{save ? "20 կգ" : "100 կգ"}</Tag>
      <Tag p={[-0.32, 1.62, -1.4]} view={view} dx={-60} on={mode === "hook" ? pop(t, T.t20 - 0.1) : 1} bg="#FFFFFF" size={46}>20 կգ</Tag>
      {mode === "zero" ? (
        <>
          <Tag p={[-0.58, 1.42, 1.4]} view={view} dx={185} on={pop(t, T.work0)} bg="#FFD43B" size={50}>= 0</Tag>
          <Tag p={[-0.32, 1.62, -1.4]} view={view} dx={-60} dy={-92} on={pop(t, T.work0 + 0.15)} bg="#FFD43B" size={50}>= 0</Tag>
        </>
      ) : (
        <>
          <Tag p={[1.7, 1.72, 0]} view={view} on={pop(t, (save ? T.you.start + 0.9 : T.meas) + 0.1)} bg="#FFFFFF" size={34}>էներգիա, Վտ</Tag>
          <Tag p={[1.46, 0, 0]} view={view} dy={44} on={pop(t, save ? T.saved - 0.2 : T.meas + 0.6)} bg={INKY.teal} line={INKY.teal} ink="#fff" size={36}>{cart}</Tag>
          <Tag p={[2.02, 0, 0]} view={view} dy={44} on={pop(t, save ? T.saved : T.meas + 0.75)} bg={ORANGE} line={ORANGE} size={36}>{pack}</Tag>
        </>
      )}
      {save ? <Tag x={540} y={236} on={pop(t, T.pct)} bg="#FFD43B" size={60}>միայն 6-9%</Tag> : null}
    </>
  );
};
const Twins: React.FC<{ t: number; T: Tm }> = (p) => <Pair {...p} mode="hook" />;
const TwinsZero: React.FC<{ t: number; T: Tm }> = (p) => <Pair {...p} mode="zero" />;
const TwinsSave: React.FC<{ t: number; T: Tm }> = (p) => <Pair {...p} mode="save" />;

const Zero: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const ph = t * V;
  const w = walk(ph, STEP, 0.006);
  const view = shotAt(t, [{ at: 0, c: [0.25, 1.05, 0], h: 2.6, yaw: 0.28, pitch: 0.1 }, { at: T.hold - 0.2, dur: 4.5, c: [0.3, 1.1, 0], h: 2.4, yaw: -0.05, pitch: 0.06 }]);
  const up = ramp(t, T.up - 0.2, 0.5), fw = ramp(t, T.fwd - 0.2, 0.5);
  const y = TOY.hip + 0.27;
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={2.4} fog={[8, 16]} floorY={-0.13}>
        <Belt z={0} shift={ph * STEP} len={3.2} />
        <Toy at={[0.1, 0, 0]} yaw={RIGHT} look={TWIN} pose={{ ...w, lean: 0.14, face: { smile: 0.2, eyes: 1 } }} onTorso={<Backpack />} />
        <Arrow3 a={[-0.24, y + 0.32, 0.2]} d={[0, 0.5, 0]} k={up} color={RED} r={0.035} />
        <Arrow3 a={[0.42, y - 0.02, 0.25]} d={[0.85, 0, 0]} k={fw} color={INKY.teal} r={0.035} />
        {t > T.flat - 0.2 ? <Trail t={t} speed={V * STEP} x0={-0.45} len={1.0} y={() => y + 0.02} z={0.1} color={INKY.teal} on={ramp(t, T.flat - 0.1, 0.9)} /> : null}
      </Studio>
      <Tag p={[-0.2, y + 0.95, 0.2]} view={view} on={pop(t, T.up)} bg={RED} line={RED} ink="#fff" size={40}>ուժը՝ վեր</Tag>
      <Tag p={[0.86, y - 0.02, 0.25]} view={view} dy={-58} dx={-10} on={pop(t, T.fwd)} bg={INKY.teal} line={INKY.teal} ink="#fff" size={33}>ճանապարհը՝ առաջ</Tag>
      <Tag x={540} y={236} on={1} bg="#FFD43B" size={60}>աշխատանքը = 0</Tag>
    </>
  );
};

const Wave: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const ph = t * V;
  const B = 0.032;
  const w = walk(ph, STEP, B);
  const hipY = (tt: number) => TOY.hip - 0.034 + B * Math.cos((tt * V - 0.3) * Math.PI * 4);
  const view = shotAt(t, [{ at: 0, c: [-0.1, 0.95, 0], h: 2.6, yaw: -0.3, pitch: 0.1 }, { at: T.body.start, dur: 8, c: [-0.18, 0.98, 0], h: 2.35, yaw: 0.2, pitch: 0.08 }]);
  const speed = V * STEP;
  const pay = ramp(t, T.musc - 0.25, 0.3);
  // two steps a cycle: the meter takes a gulp at each
  const steps = Math.max(0, (t - T.musc + 0.1) * V * 2);
  const fill = Math.min(0.92, 0.13 * (Math.floor(steps) + ramp(steps % 1, 0, 0.45)));
  const X = 0.28;
  const L = joints({ ...w, lean: 0.17 }).legs;
  const pulse = Math.pow(Math.max(0, Math.sin((ph - 0.05) * Math.PI * 4)), 2);
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={2.6} fog={[8, 16]} floorY={-0.13}>
        <Belt z={0} shift={ph * STEP} len={3.4} />
        {[1, 2].map((i) => { const dt = i * 0.62; return <Toy key={i} at={[X - dt * speed, 0, -0.02 * i]} yaw={RIGHT} look={{ ghost: 0.34 - 0.12 * i }} pose={{ ...walk((t - dt) * V, STEP, B), lean: 0.17 }} />; })}
        <Toy at={[X, 0, 0]} yaw={RIGHT} look={TWIN} pose={{ ...w, lean: 0.17, face: { smile: -0.3, worry: 0.6, sweat: t * 0.8, eyes: 1 } }} onTorso={<Backpack bounce={0} />}>
          {pay > 0.05 ? L.map((q, n) => {
            const m = clay("#FF3B4E", { opacity: Math.round(10 * pay * (0.25 + 0.55 * pulse)) / 14 + 0.05, emissive: "#FF1F3D", glow: 0.9 });
            return <React.Fragment key={n}><Ball at={q.mid} r={0.112} mat={m} shadow={false} /><Seg a={q.mid} b={q.mid.clone().lerp(q.end, 0.8)} r={0.092} mat={m} shadow={false} /></React.Fragment>;
          }) : null}
        </Toy>
        <Trail t={t} speed={speed} x0={X - 0.13} len={2.05} y={(tt) => hipY(tt) + 0.02} z={0.24} color={INKY.pink} on={ramp(t, T.body.start + 0.6, 1.4)} />
        <Trail t={t} speed={speed} x0={X - 0.45} len={1.7} y={(tt) => hipY(tt) + 0.36} z={0.1} color={RED} on={ramp(t, T.pack - 0.2, 1.0)} />
        {ramp(t, T.cm - 0.2, 0.3) > 0.5 ? [1, -1].map((s) => <Seg key={s} a={[-1.3, TOY.hip - 0.014 + s * B, 0.24]} b={[-0.98, TOY.hip - 0.014 + s * B, 0.24]} r={0.012} mat={clay(INKY.dark)} />) : null}
        {pay > 0.02 ? <Meter at={[0.88, -1.8 * (1 - pay), 0.35]} k={fill} color={RED} h={1.45} /> : null}
      </Studio>
      <Tag p={[0.88, 1.96, 0.35]} view={view} on={pop(t, T.musc)} size={38}>էներգիա</Tag>
      <Tag p={[-1.12, TOY.hip, 0.24]} view={view} dy={92} on={pop(t, T.cm)} bg="#FFD43B" size={46}>3-5 սմ</Tag>
    </>
  );
};

const Bungee: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const ph = t * V;
  const B = 0.034;
  const w = walk(ph, STEP, B);
  const free = ramp(t, T.hang - 0.1, 0.7);
  const bob = B * Math.cos((ph - 0.3) * Math.PI * 4);
  const view = shotAt(t, [{ at: 0, c: [-0.05, 1.05, 0], h: 2.1, yaw: -0.75, pitch: 0.14 }, { at: T.hang - 0.5, dur: 1.2, c: [-0.12, 1.14, 0], h: 1.35, yaw: -1.05, pitch: 0.12 }, { at: T.less - 0.2, dur: 1.4, c: [-0.12, 1.02, 0], h: 2.05, yaw: -0.2, pitch: 0.1 }]);
  const eff = 0.9 * lerp(1, 600 / 640, ramp(t, T.easy - 0.6, 0.8));
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={2.3} fog={[8, 16]} floorY={-0.13}>
        <Belt z={0} shift={ph * STEP} len={3.0} />
        <Toy at={[0.2, 0, 0]} yaw={RIGHT} look={TWIN} pose={{ ...w, lean: 0.1, face: { smile: t > T.easy ? 0.9 : 0, worry: t > T.easy ? 0 : 0.4, eyes: 1, brow: 0.2 } }} onTorso={<BungeePack dy={-bob * 1.05} free={free} />} />
        <Trail t={t} speed={V * STEP} x0={-0.38} len={1.15} y={(tt) => TOY.hip + 0.22 + (1 - 0.9 * free) * B * Math.cos((tt * V - 0.3) * Math.PI * 4)} z={0.15} color={free > 0.5 ? INKY.teal : RED} on={ramp(t, T.bungee.start + 0.4, 0.8)} />
        <Meter at={[0.86, 0, 0.3]} k={eff} color={t > T.easy ? INKY.teal : RED} h={1.5} mark={t > T.easy - 0.6 ? 0.9 : undefined} />
      </Studio>
      <Tag x={330} y={236} on={pop(t, T.bungee.start + 0.6)} size={50}>27 կգ</Tag>
      <Tag p={[0.82, 1.98, 0.3]} view={view} dx={-90} on={pop(t, T.easy - 0.3)} bg={INKY.teal} line={INKY.teal} ink="#fff" size={40}>640-ից 600 Վտ</Tag>
    </>
  );
};

const Rolling: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const ph = t * V;
  const B = 0.032;
  const w = walk(ph, STEP, B);
  const s = ph * STEP;
  const hold = ramp(t, T.holds - 0.3, 0.5);
  const small = ramp(t, T.enough - 0.1, 0.4);
  const view = shotAt(t, [
    { at: 0, c: [-0.25, 0.95, 0], h: 2.5, yaw: 0.4, pitch: 0.1 }, { at: T.wheels.start, dur: 2.0, c: [-0.25, 0.92, 0], h: 2.25, yaw: 0.1, pitch: 0.08 },
    { at: T.holds - 0.7, dur: 0.9, c: [-0.35, 0.32, 0.1], h: 1.15, yaw: 0.3, pitch: 0.08 }, { at: T.line - 0.8, dur: 1.0, c: [-0.2, 0.92, 0], h: 2.25, yaw: -0.05, pitch: 0.1 }, { at: T.k15 - 0.3, dur: 1.6, c: [-0.1, 0.8, 0], h: 1.95, yaw: 0.15, pitch: 0.1 },
  ]);
  const cx = -0.36;
  return (
    <>
      <Studio view={view} at={[0, 0.7, 0]} area={2.3} fog={[7, 16]}>
        <TileFloor shift={s} nx={14} nz={9} size={0.6} />
        <Toy at={[0.22, 0, -0.12]} yaw={RIGHT} look={TWIN2} pose={{ ...w, lean: 0.03, arms: [w.arms[0], { to: [0.2, 1.02, -0.45], pole: [0.6, -0.8, -0.6] }], face: { smile: 0.9, eyes: 1 } }} />
        <Suitcase at={[cx, 0, -0.32]} yaw={-RIGHT} roll={-s} color={INKY.pink} />
        {hold > 0.01 ? [-0.12, 0.12].map((x) => <Arrow3 key={x} a={[cx + x, 0.02, -0.02]} d={[0, 0.5, 0]} k={hold * (1 - ramp(t, T.k15 - 0.5, 0.3))} color={INKY.teal} r={0.026} />) : null}
        <Trail t={t} speed={V * STEP} x0={cx - 0.26} len={1.6} y={() => 0.42} z={-0.18} color={INKY.teal} on={ramp(t, T.wheels.start + 0.9, 1.0)} />
        <Trail t={t} speed={V * STEP} x0={0.06} len={1.95} y={(tt) => TOY.hip + 0.32 + B * Math.cos((tt * V - 0.3) * Math.PI * 4)} z={-0.42} color={RED} on={ramp(t, T.wheels.start, 1.0) * (1 - ramp(t, T.k15 - 0.6, 0.4))} />
        {small > 0.01 ? <Arrow3 a={[cx + 0.1, 1.09, 0.12]} d={[0.42, 0, 0]} k={small} color={RED} r={0.03} /> : null}
        {small > 0.01 ? (
          <group position={[-0.98, 0, 0.3]} scale={1.25 * pop(t, T.enough)}>
            <mesh position={[0, 0.09, 0]} material={metal("#C9A24A", { rough: 0.3 })} castShadow><cylinderGeometry args={[0.085, 0.1, 0.17, 36]} /></mesh>
            <Ball at={[0, 0.21, 0]} r={0.042} mat={metal("#C9A24A", { rough: 0.3 })} />
          </group>
        ) : null}
      </Studio>
      <Tag p={[cx, 0.4, 0]} view={view} on={pop(t, T.k15) } size={42}>15 կգ</Tag>
      <Tag p={[-0.98, 0.42, 0.3]} view={view} dy={-20} on={pop(t, T.enough + 0.1)} bg="#FFD43B" size={42}>0,5 կգ</Tag>
    </>
  );
};

const Stones: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  // the case slows to a stop at a stone's edge on «պատ»; the paving slides under it until then
  const t0 = T.floor.start;
  const go = 1 - ramp(t, T.wall - 0.5, 0.6);
  const tt = Math.min(t, T.wall - 0.2);
  const s = 0.62 * (tt - t0) + 0.62 * 0.3 * (1 - go);
  const ph = s / STEP;
  const w = walk(ph, STEP, 0.02);
  const jolt = go > 0.05 ? Math.max(0, paveY(s - 0.42) + 0.02) * 1.4 + 0.01 * Math.sin(t * 47) : 0.012;
  const b = walk((t * 1.3) / STEP + 0.4);
  const pass = -0.95 + 1.3 * (t - T.wall - 0.3);
  // the stone that stops the wheel comes in with the paving
  const sEnd = 0.62 * (T.wall - 0.2 - t0) + 0.62 * 0.3;
  const xs = -0.42 + CASE.d / 2 - 0.045 + CASE.wheel * 0.8 + (sEnd - s);
  const near = ramp(t, T.wall - 0.75, 0.3) * (1 - ramp(t, T.wall + 0.3, 0.25));
  const view = shotAt(t, [{ at: 0, c: [-0.25, 0.8, 0], h: 2.4, yaw: 0.3, pitch: 0.16 }, { at: T.tiny - 0.3, dur: 1.1, c: [-0.36, 0.13, 0.2], h: 0.62, yaw: 0.3, pitch: 0.14 }, { at: T.wall - 0.9, dur: 0.7, c: [-0.31, 0.09, 0.3], h: 0.42, yaw: 0.12, pitch: 0.12 }, { at: T.wall + 0.35, dur: 0.8, c: [0.1, 0.85, 0.2], h: 2.75, yaw: -0.05, pitch: 0.18 }]);
  const stuck = ramp(t, T.wall - 0.1, 0.25);
  return (
    <>
      <Studio view={view} at={[0, 0.6, 0]} area={2.6} fog={[8, 16]} floorY={-0.13}>
        <Paving shift={s} from={-2.6} to={2.6} nz={10} />
        {xs < 2.4 ? <RBox at={[xs + 0.11, -0.022, 0.25]} size={[0.22, 0.12, 0.5]} r={0.012} mat={clay("#A9604F", { rough: 0.85 })} /> : null}
        {near > 0.02 ? <Arrow3 a={[xs + 0.03, 0.2, 0.47]} d={[0, -0.145, 0]} k={near} color={RED} r={0.009} /> : null}
        <Toy at={[0.3, 0.0, 0.25]} yaw={RIGHT} look={TWIN2} pose={{ ...w, lean: lerp(0.08, 0.3, stuck), arms: [{ swing: 0.3, bend: 0.6 }, { to: [0.02, lerp(0.98, 0.86, stuck), -0.42], pole: [0.6, -0.6, -0.7] }], face: { smile: stuck > 0.5 ? -0.8 : 0.1, worry: stuck, open: stuck > 0.5 ? 0.35 : 0, eyes: 1 }, head: { yaw: stuck * 0.7 } }} />
        <Suitcase at={[-0.42, 0.01, 0.23]} yaw={-RIGHT} tilt={0.42 + 0.05 * Math.sin(t * 19) * go} roll={-s} jolt={jolt} color={INKY.pink} />
        {t > T.wall - 0.4 ? <Toy at={[pass, 0.0, 1.05]} yaw={RIGHT} look={TWIN} pose={{ ...b, lean: 0.12, face: { smile: 1, eyes: 1 }, head: { yaw: -0.4 } }} onTorso={<Backpack />} /> : null}
      </Studio>
      <Tag p={[xs + 0.03, 0.2, 0.47]} view={view} dx={70} dy={-34} on={near} bg="#FFD43B" size={52}>1 սմ</Tag>
    </>
  );
};
const RISE = 0.17, DEPTH = 0.31;
const Steps: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const p = Math.min(6.98, 0.6 + (t - T.stairs + 0.25) * 2.1);
  const c = climb(p, RISE, DEPTH);
  const view = shotAt(t, [{ at: 0, c: [0.75, 0.95, 0], h: 2.9, yaw: 0.35, pitch: 0.14 }, { at: T.stairs, dur: 3.2, c: [1.0, 1.15, 0], h: 2.9, yaw: 0.05, pitch: 0.1 }]);
  return (
    <Studio view={view} at={[1, 0.9, 0]} area={3} fog={[9, 18]}>
      <Stairs n={8} rise={RISE} depth={DEPTH} />
      <Toy at={[c.at[0] - DEPTH / 2, c.at[1], 0.05]} yaw={RIGHT} look={TWIN} pose={{ ...c.pose, face: { smile: 1, eyes: 1 }, head: { yaw: -0.3 } }} onTorso={<Backpack />} />
      <Toy at={[-0.55, 0, 0.35]} yaw={RIGHT} look={TWIN2} pose={{ lean: 0.32, hip: -0.08, feet: [{ p: [-0.1, 0, 0.2] }, { p: [0.1, 0, -0.16], pitch: 0.2 }], arms: [{ to: [-0.12, 0.7, 0.32], pole: [-1, -0.2, -0.3] }, { to: [0.12, 0.7, 0.32], pole: [1, -0.2, -0.3] }], face: { eyes: 0.5, worry: 1, open: 0.4, sweat: t }, head: { pitch: -0.2 } }}>
        <group position={[0, 0.06 + 0.02 * Math.sin(t * 9), 0.36]} rotation={[-0.12, 0, 0]}><Suitcase handle={0} color={INKY.pink} /></group>
      </Toy>
    </Studio>
  );
};

const Balance: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const k = 1;
  const u = Math.max(0, t - T.because + 0.15);
  const a = 0.3 - 0.3 * Math.exp(-3.2 * u) * Math.cos(u * 5.5);
  const L = 1.12;
  const PY = 2.36;
  const end = (s: number): V3 => [s * L * Math.cos(a), PY + s * L * Math.sin(a), 0];
  const view = shotAt(t, [{ at: 0, c: [0, 1.25, 0], h: 3.7, yaw: -0.3, pitch: 0.12 }, { at: T.because - 0.1, dur: 3.5, c: [0, 1.25, 0], h: 3.4, yaw: 0.12, pitch: 0.1 }]);
  const brass = metal("#D9A93C", { rough: 0.3, metal: 0.7 });
  const pan = (s: number, child: React.ReactNode) => {
    const e = end(s);
    const drop = 1.8;
    return (
      <group position={e}>
        {[[-0.4, 0], [0.4, 0], [0, 0.4], [0, -0.4]].map(([x, z], i) => <Seg key={i} a={[0, 0, 0]} b={[x, -drop, z]} r={0.007} mat={brass} />)}
        <mesh position={[0, -drop - 0.02, 0]} material={brass} castShadow receiveShadow><cylinderGeometry args={[0.47, 0.4, 0.05, 48]} /></mesh>
        <group position={[0, -drop + 0.006, 0]}>{child}</group>
      </group>
    );
  };
  return (
    <>
      <Studio view={view} at={[0, 1, 0]} area={2.8} fog={[9, 18]}>
        <mesh position={[0, 0.04, 0]} material={brass} castShadow receiveShadow><cylinderGeometry args={[0.36, 0.46, 0.09, 48]} /></mesh>
        <Seg a={[0, 0.05, 0]} b={[0, PY, 0]} r={0.045} mat={brass} />
        <Ball at={[0, PY + 0.05, 0]} r={0.09} mat={brass} />
        <Seg a={end(-1)} b={end(1)} r={0.035} mat={brass} />
        {pan(1, <Suitcase yaw={-0.4} color={INKY.pink} handle={0} />)}
        {pan(-1, <Toy scale={0.86} yaw={0.25} look={TWIN2} pose={{ arms: [{ swing: 0, out: 0.35 + 0.05 * Math.sin(t * 5), bend: 0.4 }, t > T.self - 0.3 ? { to: [0.32, 1.72 + 0.05 * Math.sin(t * 11), 0.12], pole: [1, -0.3, 0] } : { swing: 0, out: 0.35, bend: 0.4 }], face: { smile: 1, open: t > T.self ? 0.6 : 0, eyes: 1, brow: k } }} />)}
      </Studio>
      <Tag p={[end(1)[0], end(1)[1] - 0.5, 0.3]} view={view} on={1} size={42}>20 կգ</Tag>
    </>
  );
};

const Close: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const s = (t - T.close.start) * V * STEP * 0.9;
  const w = walk((t - T.close.start) * V * 0.9);
  const view = shotAt(t, [{ at: 0, c: [-0.65, 0.9, 0.4], h: 2.5, yaw: 0.2, pitch: 0.12 }, { at: T.kond - 0.4, dur: 1.2, c: [0.6, 1.32, -0.6], h: 3.1, yaw: 0.02, pitch: 0.12 }, { at: T.heavy - 1.0, dur: 0.9, c: [0.15, 1.5, -0.2], h: 3.95, yaw: -0.05, pitch: 0.16 }]);
  const wave = (k: number) => ({ to: [0.36, 1.78 + 0.06 * Math.sin(t * 10 + k), 0.1] as V3, pole: [1, -0.3, 0] as V3 });
  const x = lerp(-1.35, -0.5, clamp01(s / 2.4));
  const moving = s < 2.4;
  return (
    <Studio view={view} at={[0, 0.9, 0]} area={3.4} fog={[10, 20]}>
      <TileFloor nx={12} nz={8} size={0.6} center={[-0.6, 0, 0.6]} />
      <group position={[0.1, 0, -1.45]}><Stairs n={7} rise={RISE} depth={DEPTH * 0.8} w={1.5} /></group>
      <Toy at={[1.45, 6 * RISE + RISE, -1.45]} yaw={2.05} look={TWIN} pose={{ arms: [{ to: [-0.4, 1.76 + 0.06 * Math.sin(t * 10 + 1), 0.05], pole: [-1, -0.3, 0] }, { swing: 0.05, bend: 0.3 }], face: { smile: 1, eyes: 1, open: 0.4 }, head: { yaw: -1.15 } }} onTorso={<Backpack />} />
      <Toy at={[x, 0, 0.75]} yaw={moving ? RIGHT : 0.2} look={TWIN2} pose={moving ? { ...w, arms: [w.arms[0], { to: [0.2, 1.02, -0.42], pole: [0.6, -0.8, -0.6] }], face: { smile: 1, eyes: 1 } } : { arms: [{ to: [-0.42, 1.0, 0.02], pole: [-1, -0.4, -0.4] }, wave(0)], face: { smile: 1, eyes: 1, open: 0.4 } }} />
      <Suitcase at={moving ? [x - 0.55, 0, 0.55] : [x - 0.48, 0, 0.72]} yaw={moving ? -RIGHT : 0.2} roll={-s} color={INKY.pink} />
    </Studio>
  );
};

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6;
  // [from, picture]
  const plan: [number, React.FC<{ t: number; T: Tm }>][] = [[-1, Twins], [T.zero.start - 0.05, TwinsZero], [T.hold - 0.2, Zero], [T.body.start - 0.05, Wave], [T.bungee.start - 0.05, Bungee], [T.wheels.start - 0.05, Rolling], [T.floor.start - 0.05, Stones], [T.stairs - 0.25, Steps],
    [T.you.start - 0.05, TwinsSave], [T.because - 0.15, Balance], [T.close.start - 0.05, Close], [end + 0.25, Twins]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const first = (on: number) => <Title text="100 կգ՝ անիվների վրա,|20 կգ՝ մեջքին" on={on} size={68} />;
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.zero.start ? first(1 - ramp(t, T.zero.start - 0.35, 0.3)) : null}
      {t > T.heavy - 0.1 ? <Title text="Ամենածանր բեռը|դու ինքդ ես" on={ramp(t, T.heavy - 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={74} /> : null}
      {t > end + 0.3 ? first(ramp(t, end + 0.3, 0.4)) : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.meas + 0.5, name: "ding" }, { t: T.zero.start - 0.35, name: "whoosh" }, { t: T.up, name: "pluck1" }, { t: T.fwd, name: "pluck2" }, { t: T.cm, name: "pop" }, { t: T.pay, name: "pluck3" }, { t: T.easy, name: "ding" },
    { t: T.wheels.start - 0.35, name: "whoosh" }, { t: T.half, name: "ding" }, { t: T.wall - 0.05, name: "thud" }, { t: T.stairs - 0.5, name: "whoosh" }, { t: T.because + 0.2, name: "thud" }, { t: T.heavy, name: "chime" },
  ];
};
export const LUGGAGE: StudioDef = { id: "Luggage3D", short: "luggage_wheels", raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
export { CASE, during };
