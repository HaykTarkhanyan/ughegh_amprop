// mint_cold: why mint feels cold (03_shorts/mint_cold: script, FACTS.md). The sequel of spicy_food. 3D studio (DECISIONS #77).
//   hook      a mint leaf goes into the mouth: frost, shivers, and a thermometer that does not move
//   gate      a nerve's membrane with a gate of four parts (TRPM8): it opens when the thermometer falls to 28; the pulse reaches the
//             brain, our mascot, who puts on a hat
//   menthol   the thermometer is back up; four menthol molecules dock in four side pockets and the gate opens anyway
//   chili     two gates side by side, the hot one and the cold one; the 2021 medal
//   nose      18 heads; the thermometer stays, 16 breathe easier
//   water     the gate stands ajar after menthol: a little cool is enough
//   sport     an exercise bike in the heat: a cool feeling round the mouth, a body that heats up all the same
//   closing   the leaf presses the cold button
// Colours: blue = the feeling of cold, green = mint and menthol, red = heat. The gate is a model (four parts, four pockets: YIN18, JAN11).
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, INKY, Lathe, MiniHead, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, curveAt, gloss, metal, shotAt } from "./studio";
import type { ToyPose, View } from "./studio";
import { HeadSection, Nerve } from "./anatomy";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/mint_cold.json";

const COLD = "#3FA9F5";
const MINT = "#3DAA6B";
const HOT = "#E4502E";

// ---------------------------------------------------------------- mint leaf: a bent, veined, saw-edged leaf along +x from the origin
const leafGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const NU = 72, NV = 18;
    const pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      const tooth = 1 + 0.07 * Math.abs(((u * 13) % 1) - 0.5) * 2 * (u > 0.06 && u < 0.97 ? 1 : 0);
      const w = 0.33 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85) * tooth;
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1;
        const rib = 0.022 * Math.cos((u * 7 - Math.abs(v) * 1.3) * Math.PI * 2) * (1 - Math.abs(v)) * Math.min(1, u * 6);
        pos.push(u, 0.09 * Math.sin(u * Math.PI) - 0.12 * u * u + 0.16 * v * v * Math.sin(u * Math.PI) * 0.9 - 0.03 * Math.exp(-v * v * 60) + rib, w * v);
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j; idx.push(a, a + 1, a + NV + 1, a + 1, a + NV + 2, a + NV + 1); }
    g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
})();
export const MintLeaf: React.FC<{ at: V3; rot?: V3; s?: number; dark?: boolean }> = ({ at, rot = [0, 0, 0], s = 1, dark }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh geometry={leafGeo()} material={clay(dark ? "#2F8F58" : MINT, { side: THREE.DoubleSide, rough: 0.5, coat: 0.2 })} castShadow receiveShadow />
    <Tube name="leaf-rib" pts={[[-0.16, 0.0, 0], [0, 0.0, 0], [0.3, 0.055, 0], [0.6, 0.025, 0], [0.97, -0.115, 0]]} r={0.012} mat={clay("#9AD6A8", { rough: 0.6 })} />
  </group>
);

// ---------------------------------------------------------------- menthol: a ring of six carbons, its three side groups and one oxygen
const ATOMS: [V3, string, number][] = [
  [[0.1, 0.02, 0], "C", 1], [[0.05, -0.02, 0.087], "C", 1], [[-0.05, 0.02, 0.087], "C", 1], [[-0.1, -0.02, 0], "C", 1], [[-0.05, 0.02, -0.087], "C", 1], [[0.05, -0.02, -0.087], "C", 1],
  [[0.19, -0.02, 0], "C", 1], [[-0.19, 0.02, 0], "C", 1], [[-0.25, 0.06, 0.07], "C", 1], [[-0.25, 0.0, -0.075], "C", 1], [[-0.1, 0.06, 0.165], "O", 1],
];
const BONDS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [3, 7], [7, 8], [7, 9], [2, 10]];
const Menthol: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    {ATOMS.map(([p, a], i) => <Ball key={i} at={p} r={a === "O" ? 0.046 : 0.042} mat={gloss(a === "O" ? "#E3203F" : "#46B97A", { emissive: a === "O" ? "#E3203F" : "#2F9E63", glow: 0.18 })} />)}
    {BONDS.map(([a, b], i) => <Seg key={i} a={ATOMS[a][0]} b={ATOMS[b][0]} r={0.016} mat={clay("#E9F5EC", { rough: 0.5 })} />)}
  </group>
);

// ---------------------------------------------------------------- the gate in its membrane
const MEMB = (() => {
  const out: { p: V3; r: number }[] = [];
  for (let i = -15; i <= 15; i++)
    for (let j = -5; j <= 5; j++) {
      const x = i * 0.2 + (j % 2 ? 0.1 : 0), z = j * 0.18;
      if (Math.hypot(x, z) < 0.78) continue;
      for (const y of [0.42, -0.42]) out.push({ p: [x + 0.03 * (random(`mx${i}${j}${y}`) - 0.5), y + 0.05 * (random(`my${i}${j}${y}`) - 0.5), z], r: 0.105 });
    }
  return out;
})();
const TAILS = MEMB.filter((_, i) => i % 2 === 0).map(({ p }) => p);
// open 0..1: the four parts turn and move apart. dock 0..1: how far the four menthols are in. tint: the gate's colour.
export const Gate: React.FC<{ open: number; dock?: number; t: number; tint?: string; membrane?: boolean; flow?: number }> = ({ open, dock = 0, t, tint = COLD, membrane = true, flow = open }) => {
  const body = gloss(tint, { rough: 0.38, coat: 0.35 });
  const light = clay(`#${new THREE.Color(tint).lerp(new THREE.Color("#FFFFFF"), 0.45).getHexString()}`, { rough: 0.45, coat: 0.2 });
  const spread = 0.13 * open;
  const ions = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ k: random(`ik${i}`), a: random(`ia${i}`) * Math.PI * 2, r: random(`ir${i}`), sp: 0.5 + 0.5 * random(`is${i}`) })), []);
  return (
    <group>
      {membrane ? (
        <>
          <Swarm pts={MEMB} mat={clay("#F3C26B", { rough: 0.55 })} />
          {TAILS.filter(([, , z]) => z > 0.7 || z < -0.7 || true).filter((_, i) => i % 3 === 0).map((p, i) => <Seg key={i} a={[p[0], p[1] * 0.8, p[2]]} b={[p[0] + 0.03, 0.03 * Math.sign(p[1]), p[2]]} r={0.022} mat={clay("#F8E3B8", { rough: 0.8 })} shadow={false} />)}
        </>
      ) : null}
      {[0, 1, 2, 3].map((q) => {
        const a = (q * Math.PI) / 2 + Math.PI / 4;
        return (
          <group key={q} rotation={[0, a + 0.32 * open, 0]}>
            <group position={[0.27 + spread, 0, 0]} rotation={[0, 0, -0.1 * open]}>
              {/* the pore side: a thick pillar with a rounded top and a lobe inside the cell */}
              <Seg a={[0, 0.52, 0]} b={[0, -0.5, 0]} r={0.235} mat={body} />
              <Ball at={[0.03, 0.66, 0]} r={[0.27, 0.2, 0.27]} mat={body} />
              <Ball at={[0.08, -0.82, 0]} r={[0.33, 0.3, 0.34]} mat={body} />
              {/* the side bundle of four rods, with the pocket for menthol in its middle */}
              {[[0.36, 0.13], [0.36, -0.13], [0.52, 0.1], [0.52, -0.1]].map(([x, z], i) => <Seg key={i} a={[x, 0.42, z]} b={[x, -0.4, z]} r={0.075} mat={light} />)}
              <Ball at={[0.44, -0.44, 0]} r={[0.17, 0.09, 0.18]} mat={light} />
              {dock > 0 ? <Menthol at={[lerp(1.6 + 0.3 * q, 0.44, dock), lerp(1.5 + 0.35 * ((q * 7) % 3), 0.5, dock), lerp(0.7, 0, dock)]} rot={[t * 1.5 * (1 - dock) + q, q + 2 * (1 - dock), 0.4 + t * (1 - dock)]} s={1.45} /> : null}
            </group>
          </group>
        );
      })}
      {/* ions wait above and pour through when it is open */}
      <Swarm max={26} shadow={false} mat={gloss("#FFD43B", { emissive: "#F7B500", glow: 0.45 })} pts={ions.map((n, i) => {
        const run = (n.k + t * 0.55 * n.sp) % 1;
        if (i < 26 * clamp01(flow * 1.2) && flow > 0.12) {
          const y = lerp(1.75, -1.7, run);
          const wide = Math.max(0, Math.abs(y) - 0.7) * 0.75;
          return { p: [Math.cos(n.a) * (0.05 + wide * n.r), y, Math.sin(n.a) * (0.05 + wide * n.r)] as V3, r: 0.052 };
        }
        return { p: [Math.cos(n.a + t * 0.2) * (0.4 + 1.5 * n.r), 1.15 + 0.5 * n.k + 0.05 * Math.sin(t * 2 + i), Math.sin(n.a + t * 0.2) * 0.8 * n.r] as V3, r: 0.052 };
      })} />
    </group>
  );
};

// ---------------------------------------------------------------- a thermometer: level 0..1, standing on `at`, h metres high
export const Thermo: React.FC<{ at: V3; level: number; h?: number; color?: string; rot?: V3 }> = ({ at, level, h = 1.6, color = "#E3203F", rot }) => {
  const L = h - 0.42;
  return (
    <group position={at} rotation={rot}>
      <Seg a={[0, 0.2, 0]} b={[0, h - 0.1, 0]} r={0.105} mat={clay("#FFFFFF", { opacity: 0.42, rough: 0.08, coat: 1, env: 1.3 })} />
      <Ball at={[0, 0.16, 0]} r={0.175} mat={gloss(color)} />
      <Seg a={[0, 0.2, 0]} b={[0, 0.28 + L * clamp01(level), 0]} r={0.05} mat={gloss(color)} />
      {Array.from({ length: 9 }, (_, i) => <RBox key={i} at={[0.125, 0.34 + (L * i) / 9, 0.03]} size={[i % 4 ? 0.06 : 0.1, 0.014, 0.014]} r={0.005} mat={clay(INKY.dark)} shadow={false} />)}
    </group>
  );
};

const times = (S: Timeline) => ({
  leaf: S.at("hook", "սառը"), mouth: S.at("hook", "Բերանդ"), sure: S.at("hook", "վստահ"), cold: S.at("hook", "ցուրտ"), how: S.at("hook", "Ինչպե՞ս"),
  gate: S.beat("gate"), doors: S.at("gate", "դարպասներ"), falls: S.at("gate", "իջնում"), n28: S.at("gate", "28"), opens: S.at("gate", "բացվում"), news: S.at("gate", "լուր՝"), says: S.at("gate", "Ցուրտ"),
  men: S.beat("menthol"), mol: S.at("menthol", "մենթոլը"), docks: S.at("menthol", "կպնում"), mopen: S.at("menthol", "բացում"), same: S.at("menthol", "Ջերմաստիճանը"), msays: S.at("menthol", "Ցուրտ"),
  chili: S.beat("chili"), pep: S.at("chili", "պղպեղը։"), hot: S.at("chili", "տաքի"), minty: S.at("chili", "անանուխը՝"), icy: S.at("chili", "ցրտինը"), nob: S.at("chili", "Նոբելյան"),
  nose: S.beat("nose"), n18: S.at("nose", "18"), inNose: S.at("nose", "Քթի"), keep: S.at("nose", "չփոխվեց"), n16: S.at("nose", "16-ն"), easy: S.at("nose", "հեշտացավ"),
  water: S.beat("water"), after: S.at("water", "անանուխից"), sip: S.at("water", "ջուրն"), ajar: S.at("water", "դարպասն"), little: S.at("water", "զովն"),
  sport: S.beat("sport"), deg: S.at("sport", "34"), rinse: S.at("sport", "մենթոլով"), body: S.at("sport", "մարմինը"), feel: S.at("sport", "Զովը"), longer: S.at("sport", "երկար"), heats: S.at("sport", "տաքանում"), only: S.at("sport", "միայն"),
  close: S.beat("closing"), press: S.at("closing", "սեղմում"), end: S.beat("closing").end,
});
type Tm = ReturnType<typeof times>;
const snow = (n: number, seed: string, box: V3, t: number, fall = 0.25): { p: V3; r: number }[] => Array.from({ length: n }, (_, i) => {
  const y = ((random(`${seed}y${i}`) - t * fall * (0.6 + 0.6 * random(`${seed}v${i}`))) % 1 + 1) % 1;
  return { p: [(random(`${seed}x${i}`) - 0.5) * box[0] + 0.05 * Math.sin(t * 1.5 + i), y * box[1], (random(`${seed}z${i}`) - 0.5) * box[2]], r: 0.009 + 0.013 * random(`${seed}r${i}`) };
});

// ---------------------------------------------------------------- shots
const Hook: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const put = ramp(t, 0.5, 0.9);
  const away = ramp(t, 1.7, 0.6);
  const cold = ramp(t, T.sure - 0.3, 1.0);
  const sh = cold * Math.sin(t * 42) * 0.008;
  const hand: V3 = [lerp(lerp(-0.42, -0.16, put), -0.36, away), lerp(lerp(1.15, 1.42, put), 1.0, away), lerp(0.36, 0.34, put)];
  const hug = ramp(t, T.cold - 0.2, 0.5);
  const pose: ToyPose = {
    arms: hug > 0.01 ? [{ to: [lerp(hand[0], 0.13, hug), lerp(hand[1], 1.12, hug), 0.24], pole: [-1, -0.6, 0.4] }, { to: [lerp(0.3, -0.13, hug), lerp(0.9, 1.2, hug), lerp(0.1, 0.26, hug)], pole: [1, -0.6, 0.4] }] : [{ to: hand, pole: [-1, -0.7, -0.1] }, { swing: 0.05, bend: 0.3 }],
    head: { yaw: sh * 4, roll: sh * 2, pitch: 0.04 }, side: sh, face: { open: t < 1.75 ? during(t, 0.7, 1.75, 0.25) * 0.9 : cold > 0.3 ? 0.45 : 0, eyes: cold > 0.5 ? 0.9 : 1, smile: cold > 0.2 ? -0.6 : 0.9, worry: cold, blush: 0.35 * (1 - cold) },
  };
  const view = shotAt(t, [{ at: 0, c: [0.1, 1.48, 0], h: 1.22, yaw: 0.25 }, { at: 0.2, dur: 6, c: [0.13, 1.5, 0], h: 1.12, yaw: -0.1 }]);
  const blue = Math.round(cold * 10) / 10;
  return (
    <>
      <Studio view={view} at={[0, 1.3, 0]} area={1.7} fog={[6, 12]} keyColor={cold > 0.5 ? "#e4f1ff" : "#fff4e6"}>
        <Toy look={{ top: "#8A6FC2", hair: "#2C2430", style: "bob", skin: `#${new THREE.Color("#F7CBA6").lerp(new THREE.Color("#BFD9EE"), 0.45 * blue).getHexString()}` }} pose={pose}
          onHead={cold > 0.02 ? <Swarm shadow={false} mat={clay("#FFFFFF", { rough: 0.6, emissive: "#DDF3FF", glow: 0.3 })} pts={Array.from({ length: 60 }, (_, i) => {
            const a = random(`fa${i}`) * Math.PI * 2, e = 0.55 + 0.9 * random(`fe${i}`);
            return { p: [Math.sin(a) * Math.cos(e) * 0.245, Math.sin(e) * 0.262, Math.cos(a) * Math.cos(e) * 0.24 - 0.01] as V3, r: 0.02 * cold * (0.5 + random(`fr${i}`)) };
          })} /> : undefined}>
          {away < 0.6 ? <MintLeaf at={[hand[0] + 0.0, hand[1] + 0.03, hand[2] + 0.02]} rot={[0.4, -0.5 + 0.2 * put, 0.35]} s={0.3 * (1 - ramp(t, 1.55, 0.3))} /> : null}
          {cold > 0.05 ? <Swarm shadow={false} mat={clay("#FFFFFF", { opacity: 0.55, emissive: "#CFEBFF", glow: 0.4 })} max={16} pts={Array.from({ length: 16 }, (_, i) => {
            const k = (t * 0.55 + i / 16) % 1;
            return { p: [0.02 + 0.1 * k * Math.sin(i * 2.1), 1.5 + 0.05 * k * Math.cos(i), 0.22 + 0.5 * k] as V3, r: 0.042 * cold * Math.sin(Math.PI * k) };
          })} /> : null}
        </Toy>
        {cold > 0.02 ? <group position={[0, 0.85, 0.1]}><Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#E6F5FF", glow: 0.5 })} pts={snow(70, "h", [1.9, 1.5, 0.9], t).map((q) => ({ ...q, r: q.r * cold }))} /></group> : null}
        <Thermo at={[0.56, 0.92, 0.15]} level={0.72} h={1.0} />
      </Studio>
      <Tag p={[0.56, 2.02, 0.15]} view={view} dx={-6} on={pop(t, T.mouth)} size={40} line="#E3203F">36,6°</Tag>
    </>
  );
};

// the nerve: the gate below, the wire up, the brain on top
const WIRE: V3[] = [[0, -1.15, 0.1], [-0.6, -1.45, 0.2], [-1.75, -1.0, 0.2], [-1.95, 0.4, 0.1], [-1.6, 1.7, 0], [-0.75, 2.05, 0]];
const GateShot: React.FC<{ t: number; view: View; open: number; dock: number; level: number; pulse: number; told: number; temp: string; tempOn: number; hotNow?: boolean; says: number; mood?: "calm" | "wonder"; chillGlow?: number; children?: React.ReactNode; tags?: React.ReactNode }> = ({ children, tags, t, view, open, dock, level, pulse, told, temp, tempOn, hotNow, says, mood = "calm", chillGlow = 0 }) => (
  <>
    <Studio view={view} at={[0, 0.4, 0]} area={3.4} floor={false} keyDir={[-2.6, 5, 5]}>
      <Gate open={open} dock={dock} t={t} />
      <Tube name="mint-wire" pts={WIRE} r={0.05} mat={clay("#FFE08A", { rough: 0.4, emissive: "#F7B500", glow: 0.12 })} />
      {pulse > 0 && pulse < 1.3 ? <Tube name="mint-wire-p" pts={WIRE} r={0.078} from={Math.max(0, pulse - 0.28)} to={Math.min(1, pulse)} mat={clay(COLD, { emissive: COLD, glow: 1.1 })} shadow={false} /> : null}
      <BrainToy at={[0.12, 1.42, 0]} scale={1.35} yaw={0.05} pose={{ cold: told, hop: 0.03 * Math.abs(Math.sin(t * (told > 0.5 ? 22 : 2))) * (told > 0.5 ? 0.6 : 1), roll: told > 0.5 ? 0.02 * Math.sin(t * 40) : 0.03 * Math.sin(t * 1.4),
        arms: told > 0.5 ? [[-0.2, -0.1, 0.32], [0.2, -0.08, 0.32]] : mood === "wonder" ? [[-0.5, 0.2, 0.15], [0.5, 0.2, 0.15]] : undefined,
        face: told > 0.5 ? { worry: 1, open: 0.5, eyes: 1 } : { smile: 0.8, look: [0.2, -0.6] } }} />
      <Thermo at={[1.5, -0.6, 1.35]} level={level} h={2.1} color={hotNow ? "#E3203F" : COLD} />
      {chillGlow > 0.02 ? <Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#E6F5FF", glow: 0.5 })} pts={snow(80, "g", [4, 3.4, 1.6], t, 0.2).map((q) => ({ p: [q.p[0], q.p[1] - 0.6, q.p[2] + 0.4] as V3, r: q.r * 2 * chillGlow }))} /> : null}
      {children}
    </Studio>
    {tags}
    <Tag p={[1.5, 1.6, 1.35]} view={view} dx={temp.length > 7 ? -70 : 0} on={tempOn} size={46} line={hotNow ? "#E3203F" : COLD}>{temp}</Tag>
    <Tag p={[1.2, 2.72, 0]} view={view} on={says} bg={COLD} line={COLD} ink="#fff" size={44}>Ցուրտ է</Tag>
  </>
);
const GateBeats: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const m = t >= T.men.start - 0.05;
  const w = t >= T.water.start - 0.05;
  const loop = (t0: number, per = 1.5) => (t < t0 ? -1 : ((t - t0) % per) / per * 1.35);
  if (w) {
    const o = 0.32 * ramp(t, T.ajar, 0.4) + 0.68 * ramp(t, T.little - 0.1, 0.4);
    const view = shotAt(t, [{ at: 0, c: [0, 0.62, 0], h: 4.4, yaw: 0.3, pitch: 0.3 }, { at: T.ajar - 0.6, dur: 4, c: [0, 0.6, 0], h: 4.2, yaw: -0.08, pitch: 0.34 }]);
    const lv = lerp(0.82, 0.62, ramp(t, T.little - 0.5, 0.5));
    return <GateShot t={t} view={view} open={o} dock={1} level={lv} pulse={loop(T.little + 0.1)} told={ramp(t, T.little + 0.45, 0.25)} temp="մի քիչ զով" tempOn={pop(t, T.little - 0.1)} hotNow={lv > 0.7} says={pop(t, T.little + 0.55)} />;
  }
  if (!m) {
    const fall = ramp(t, T.falls - 0.2, 1.3);
    const o = ramp(t, T.opens - 0.15, 0.6);
    const view = shotAt(t, [{ at: 0, c: [0.05, 0.25, 0], h: 2.6, yaw: 0.45, pitch: 0.5 }, { at: T.doors - 0.35, dur: 1.6, c: [0.1, 0.35, 0], h: 3.8, yaw: 0.2, pitch: 0.42 }, { at: T.falls - 0.6, dur: 1.4, c: [0, 0.62, 0], h: 4.4, yaw: -0.05, pitch: 0.3 }, { at: T.opens - 0.3, dur: 4, c: [0, 0.62, 0], h: 4.3, yaw: 0.16, pitch: 0.36 }]);
    return <GateShot t={t} view={view} open={o} dock={0} level={lerp(0.82, 0.42, fall)} pulse={loop(T.opens + 0.35)} told={ramp(t, T.opens + 1.35, 0.35)} temp="28°" tempOn={pop(t, T.n28)} hotNow={fall < 0.5} says={pop(t, T.says)} chillGlow={ramp(t, T.says, 0.4)}
      tags={<Tag p={[-0.75, 0.55, 0.6]} view={view} dx={-120} on={pop(t, T.doors + 0.1) * (1 - ramp(t, T.falls - 0.3, 0.3))} bg={COLD} line={COLD} ink="#fff" size={44}>դարպաս</Tag>} />;
  }
  const dock = ramp(t, T.mol - 0.1, T.docks - T.mol + 0.5);
  const o = ramp(t, T.mopen - 0.1, 0.6);
  const view = shotAt(t, [{ at: 0, c: [0, 0.4, 0], h: 3.6, yaw: -0.35, pitch: 0.5 }, { at: T.men.start, dur: 3.6, c: [0, 0.15, 0], h: 3.3, yaw: 0.25, pitch: 0.6 }, { at: T.mopen + 0.5, dur: 1.4, c: [0, 0.62, 0], h: 4.4, yaw: 0.05, pitch: 0.3 }]);
  return <GateShot t={t} view={view} open={o} dock={Math.max(0.001, dock)} level={0.82} pulse={loop(T.mopen + 0.4)} told={ramp(t, T.same - 0.1, 0.35)} temp="նույնը" tempOn={pop(t, T.same)} hotNow says={pop(t, T.msays)}
      tags={<Tag p={[1.05, 2.42, 0.8]} view={view} dy={-46} on={pop(t, T.mol - 0.1) * (1 - ramp(t, T.mopen - 0.2, 0.3))} bg={MINT} line={MINT} ink="#fff" size={44}>մենթոլ</Tag>}>
      {/* the leaf the molecules come from */}
      {t < T.mopen + 0.2 ? <MintLeaf at={[1.55, 2.05, 0.8]} rot={[0.7, Math.PI - 0.25, 0.15 + 0.05 * Math.sin(t * 2)]} s={0.95 * ramp(t, T.men.start, 0.35) * (1 - ramp(t, T.mopen - 0.2, 0.35))} /> : null}
    </GateShot>;
};

const Chili: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    {Array.from({ length: 26 }, (_, i) => {
      const k = i / 25;
      const p = curveAt([[0, 0, 0], [0.25, 0.04, 0], [0.55, -0.02, 0], [0.8, -0.2, 0]], k);
      return <Ball key={i} at={p} r={0.115 * Math.pow(1 - k, 0.6) + 0.012} mat={gloss("#D7263D")} />;
    })}
    <Ball at={[-0.03, 0.005, 0]} r={[0.06, 0.105, 0.105]} mat={clay("#3E8E41")} />
    <Tube name="chili-stem" pts={[[-0.05, 0, 0], [-0.17, 0.03, 0], [-0.24, 0.11, 0]]} r={0.024} mat={clay("#3E8E41")} />
  </group>
);
const TwoGates: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const a = ramp(t, T.hot - 0.5, 0.7), b = ramp(t, T.icy - 0.6, 0.7);
  const medal = ramp(t, T.nob - 0.3, 0.7);
  const view = shotAt(t, [{ at: 0, c: [0, 0.35, 0], h: 4.5, yaw: -0.3, pitch: 0.36 }, { at: T.chili.start, dur: 8, c: [0, 0.35, 0], h: 4.2, yaw: 0.22, pitch: 0.42 }]);
  const key = (k: number, x: number): V3 => [x, lerp(2.4, 1.18, k), lerp(0.9, 0.1, k)];
  return (
    <>
      <Studio view={view} at={[0, 0.3, 0]} area={3.2} floorY={-1.16} fog={[14, 26]}>
        <group position={[-1.12, 0, 0]} scale={0.98}><Gate open={a} t={t} tint={HOT} membrane={false} flow={a} /></group>
        <group position={[1.12, 0, 0]} scale={0.98}><Gate open={b} t={t + 3} tint={COLD} membrane={false} flow={b} /></group>
        {ramp(t, T.pep - 0.3, 0.3) > 0 ? <Chili at={[key(a, -1.42)[0], key(a, 0)[1], key(a, 0)[2]]} rot={[0.3, 0.3 + 2 * (1 - a), -0.25]} s={1.35 * pop(t, T.pep - 0.2)} /> : null}
        {t > T.minty - 0.3 ? <MintLeaf at={[key(b, 0.66)[0], key(b, 0)[1] + 0.05, key(b, 0)[2]]} rot={[0.5, 0.2 + 2 * (1 - b), 0]} s={1.25 * pop(t, T.minty - 0.25)} /> : null}
        {medal > 0.01 ? (
          <group position={[0, lerp(3.6, 0.35, medal), 1.25]} rotation={[0, (1 - medal) * 9 + 0.35 * Math.sin(t * 1.6), 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#F2C230", { rough: 0.25, metal: 0.85 })} castShadow><cylinderGeometry args={[0.42, 0.42, 0.07, 56]} /></mesh>
            <mesh material={metal("#D9A514", { rough: 0.35, metal: 0.8 })}><torusGeometry args={[0.4, 0.035, 14, 60]} /></mesh>
            <mesh material={metal("#D9A514", { rough: 0.4, metal: 0.8 })} position={[0, 0, 0.03]}><torusGeometry args={[0.3, 0.012, 10, 60]} /></mesh>
            {[-1, 1].map((s) => <Seg key={s} a={[s * 0.1, 0.44, 0]} b={[s * 0.24, 0.95, -0.05]} r={0.05} mat={clay(s < 0 ? "#1E5AA8" : "#D7263D", { rough: 0.8 })} />)}
          </group>
        ) : null}
      </Studio>
      <Tag p={[-1.12, -1.1, 0.7]} view={view} on={pop(t, T.hot)} bg={HOT} line={HOT} ink="#fff" size={46}>տաք</Tag>
      <Tag p={[1.12, -1.1, 0.7]} view={view} on={pop(t, T.icy)} bg={COLD} line={COLD} ink="#fff" size={46}>ցուրտ</Tag>
      <Tag p={[0, 0.35, 1.36]} view={view} on={medal > 0.96 ? 1 : 0} bg="#F2C230" line="#B98A0E" size={38}>2021</Tag>
    </>
  );
};

const NOT_EASIER = new Set([4, 13]);
const HAIRS = ["#4A3428", "#2C2430", "#8A5A35", "#B98A4E", "#6B3A2E"];
const Noses: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0, 0.75, 0], h: 3.7, yaw: 0.2, pitch: 0.3 }, { at: T.nose.start, dur: 9, c: [0, 0.75, 0], h: 3.5, yaw: -0.14, pitch: 0.26 }]);
  let n = 0;
  return (
    <>
      <Studio view={view} at={[0, 0.4, 0]} area={3} fog={[12, 22]}>
        {Array.from({ length: 18 }, (_, i) => {
          const x = ((i % 6) - 2.5) * 0.56, row = Math.floor(i / 6), z = (row - 1) * 0.75, y = 0.24 + (2 - row) * 0.42 - 0.1;
          const k = pop(t, T.n18 - 0.35 + 0.025 * i);
          const e = NOT_EASIER.has(i) ? 0 : ramp(t, T.n16 - 0.2 + 0.035 * i, 0.3);
          if (e > 0.5) n += 1;
          const br = (t * 0.6 + i * 0.13) % 1;
          return k <= 0.01 ? null : (
            <group key={i} position={[x, y, z]} scale={Math.max(0.01, k)}>
              <MiniHead at={[0, 0.02 * Math.sin(t * 2.4 + i), 0]} r={0.23} hair={HAIRS[(i * 3) % 5]} nose color={NOT_EASIER.has(i) && t > T.n16 + 0.5 ? "#D3CCC6" : undefined} mood={e > 0.5 ? "happy" : "ok"} tip={-0.12} look={0.12 * Math.sin(i * 2)} />
              {e > 0.2 ? [0, 1, 2, 3].map((q) => { const kk = (br + q / 4) % 1, sd = q % 2 ? 1 : -1; return <Ball key={q} at={[sd * 0.27 * (1 - kk) + sd * 0.015, 0.02 - 0.03 * kk + 0.05 * Math.sin(Math.PI * kk), 0.27 + 0.09 * Math.sin(Math.PI * kk)]} r={0.036 * e * Math.min(1, 3 * kk, 4 * (1 - kk))} mat={clay("#9CD9FF", { opacity: 0.6, emissive: COLD, glow: 0.35 })} shadow={false} />; }) : null}
            </group>
          );
        })}
        <Thermo at={[-0.75, 1.55, -1.0]} level={0.7} h={1.5} rot={[0, 0, -Math.PI / 2]} />
      </Studio>
      <Tag x={330} y={232} on={pop(t, T.n18)} size={54}>18 հոգի</Tag>
      <Tag x={735} y={232} on={pop(t, T.n16 - 0.1)} bg={COLD} line={COLD} ink="#fff" size={54}>{n}</Tag>
      <Tag p={[-0.62, 1.55, -0.9]} view={view} dx={-95} on={pop(t, T.inNose)} size={40}>քիթ</Tag>
      <Tag p={[0, 1.87, -0.95]} view={view} on={pop(t, T.keep)} size={38} line="#E3203F">չփոխվեց</Tag>
    </>
  );
};

const Sniff: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const up = ramp(t, T.nose.start - 0.1, 0.55);
  const hand: V3 = [lerp(-0.3, -0.05, up), lerp(1.02, 1.29, up), lerp(0.32, 0.36, up)];
  const view = shotAt(t, [{ at: 0, c: [0, 1.46, 0], h: 1.15, yaw: 0.35 }, { at: T.nose.start, dur: 2.2, c: [0, 1.5, 0], h: 0.92, yaw: 0.05 }]);
  return (
    <Studio view={view} at={[0, 1.3, 0]} area={1.7} fog={[6, 12]}>
      <Toy look={{ top: "#5B8DEF", hair: "#6B3A2E", style: "short", logo: false }} pose={{ arms: [{ to: hand, pole: [-1, -0.6, -0.1] }, { swing: 0.05, bend: 0.3 }], head: { pitch: 0.06 - 0.12 * up * Math.max(0, Math.sin((t - T.nose.start) * 3)) }, face: { eyes: up > 0.8 ? 0.12 : 1, smile: 0.9, brow: 0.6 * up } }}>
        <group position={[hand[0] + 0.03, hand[1] + 0.02, hand[2] + 0.06]}>
          <Lathe at={[0, -0.06, 0]} name="balm" pts={[[0, 0], [0.062, 0.002], [0.07, 0.015], [0.07, 0.075], [0.06, 0.085], [0.05, 0.08], [0, 0.076]]} mat={gloss(MINT)} />
          <MintLeaf at={[-0.05, 0.045, 0.03]} rot={[0.9, 0.2, 0.2]} s={0.13} />
        </group>
        <Swarm shadow={false} max={16} mat={clay("#A9E8C4", { opacity: 0.75, emissive: MINT, glow: 0.35 })} pts={Array.from({ length: 16 }, (_, i) => {
          const k = (t * 0.8 + i / 16) % 1, sd = i % 2 ? 1 : -1;
          return { p: [lerp(hand[0] + 0.03, sd * 0.015, k) + 0.045 * sd * Math.sin(Math.PI * k), lerp(hand[1] + 0.05, 1.475, k), lerp(hand[2] + 0.07, 0.235, k) + 0.05 * Math.sin(Math.PI * k)] as V3, r: 0.017 * up * Math.min(1, 4 * k, 5 * (1 - k)) };
        })} />
      </Toy>
    </Studio>
  );
};

const Drink: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  // first the leaf, then the same water as always
  const put = ramp(t, T.water.start - 0.05, 0.5);
  const gone = ramp(t, T.after + 0.05, 0.25);
  const up = ramp(t, T.sip - 0.5, 0.5);
  const sip = ramp(t, T.sip + 0.05, 0.25);
  const ch = ramp(t, T.sip + 0.65, 0.35);
  const leaf: V3 = [lerp(lerp(-0.4, -0.15, put), -0.34, gone), lerp(lerp(1.12, 1.41, put), 1.0, gone), lerp(0.36, 0.34, put)];
  const hand: V3 = [lerp(0.36, 0.12, up), lerp(1.0, 1.38, up), lerp(0.32, 0.37, up)];
  const view = shotAt(t, [{ at: 0, c: [0, 1.46, 0], h: 1.2, yaw: -0.25 }, { at: T.water.start, dur: 4, c: [0, 1.5, 0], h: 1.08, yaw: 0.1 }]);
  return (
    <>
      <Studio view={view} at={[0, 1.3, 0]} area={1.7} fog={[6, 12]}>
        <Toy look={{ top: "#8A6FC2", hair: "#2C2430", style: "bob" }} pose={{ arms: [ch > 0.1 ? { swing: 0.5, out: 0.6 + 0.05 * Math.sin(t * 30), bend: 1.4 } : { to: leaf, pole: [-1, -0.7, -0.1] }, { to: hand, pole: [1, -0.6, -0.1] }], head: { pitch: -0.12 * sip * (1 - ch), roll: ch * 0.02 * Math.sin(t * 40) }, face: { open: ch > 0.4 ? 0.8 : Math.max(during(t, T.water.start + 0.2, T.after + 0.2, 0.15) * 0.8, sip * 0.35), eyes: ch > 0.5 ? 0.1 : 1, worry: ch, brow: ch, smile: 0.6, blush: 0.4 } }}>
          {gone < 0.95 ? <MintLeaf at={[leaf[0], leaf[1] + 0.03, leaf[2] + 0.02]} rot={[0.4, -0.3, 0.35]} s={0.3 * (1 - gone)} /> : null}
          <group position={[hand[0] - 0.03, hand[1] + 0.03, hand[2] + 0.06]} rotation={[0.75 * up * sip * (1 - 0.8 * ch), 0, 0.12]}>
            <Lathe at={[0, -0.09, 0]} name="tumbler" pts={[[0, 0], [0.05, 0.002], [0.056, 0.02], [0.066, 0.12], [0.072, 0.2], [0.068, 0.2], [0.06, 0.12], [0.05, 0.02], [0, 0.014]]} mat={clay("#E8F6FC", { opacity: 0.45, rough: 0.05, coat: 1, env: 1.4 })} />
            <mesh position={[0, -0.018 - 0.02 * sip, 0]} material={clay("#7CC8F0", { opacity: 0.8, rough: 0.05, coat: 0.6 })}><cylinderGeometry args={[0.063, 0.052, 0.13 - 0.04 * sip, 32]} /></mesh>
          </group>
          {ch > 0.05 ? <group position={[0, 1.2, 0.1]}><Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#BFE4FF", glow: 0.7 })} pts={snow(40, "d", [1.2, 0.9, 0.7], t).map((q) => ({ ...q, r: q.r * 1.3 * ch }))} /></group> : null}
        </Toy>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.sip - 0.3)} bg={COLD} line={COLD} ink="#fff" size={50}>ջուրը նույնն է</Tag>
    </>
  );
};

// an exercise bike; the rider's feet stay on the pedals
const Sport: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const w = t * 5.2;
  const HUB: V3 = [0, 0.36, 0.2];
  const R = 0.135;
  const ped = (s: number): V3 => [s * 0.12, HUB[1] + R * Math.cos(w + (s > 0 ? Math.PI : 0)), HUB[2] + R * Math.sin(w + (s > 0 ? Math.PI : 0))];
  const cool = ramp(t, T.rinse, 0.6);
  const heat = lerp(0.35, 0.92, ramp(t, T.sport.start + 1, T.heats - T.sport.start));
  const view = shotAt(t, [{ at: 0, c: [0.1, 1.0, 0.15], h: 2.35, yaw: 0.85, pitch: 0.1 }, { at: T.sport.start, dur: 7, c: [0.1, 1.05, 0.15], h: 2.15, yaw: 0.5 }, { at: T.body - 0.4, dur: 1.6, c: [0.36, 1.05, 0.15], h: 2.15, yaw: 0.6 }]);
  const cup = ramp(t, T.rinse - 0.5, 0.5) * (1 - ramp(t, T.rinse + 1.6, 0.5));
  const both = ramp(t, T.body - 0.2, 0.5);
  const pose: ToyPose = {
    hip: 0.13, lean: 0.42, feet: [{ p: [ped(-1)[0], ped(-1)[1] - 0.02, ped(-1)[2]], pitch: 0.15 * Math.sin(w) }, { p: [ped(1)[0], ped(1)[1] - 0.02, ped(1)[2]], pitch: -0.15 * Math.sin(w) }],
    arms: [{ to: [lerp(-0.16, -0.1, cup), lerp(1.2, 1.5, cup), lerp(0.56, 0.68, cup)], pole: [-1, -0.5, -0.4] }, { to: [0.16, 1.2, 0.56], pole: [1, -0.5, -0.4] }], side: 0.03 * Math.sin(w), head: { pitch: -0.3 },
    face: { open: cup > 0.5 ? 0.6 : 0.35, sweat: t * 0.9, smile: 0.8, eyes: 1, blush: 0.9, brow: 0.3 },
  };
  const frame = gloss("#3B3642"), acc = gloss("#F2A541");
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0.1]} area={2.2} fog={[8, 16]} keyColor="#ffe2b8" light={3.1}>
        <Toy look={{ top: "#F2A541", sleeve: "#F7CBA6", hair: "#4A3428", style: "short", legs: "#2E3A5C" }} pose={pose} onHead={cool > 0.02 ? (
          <>
            <Swarm shadow={false} max={12} mat={clay("#6FC3FF", { opacity: 0.85, emissive: COLD, glow: 0.6 })} pts={Array.from({ length: 12 }, (_, i) => { const k = (t * 0.6 + i / 12) % 1; return { p: [0.05 * Math.sin(i * 2.4) * (1 + 1.6 * k), -0.09 + 0.05 * Math.cos(i * 1.7) * (1 + k), 0.25 + 0.34 * k] as V3, r: 0.021 * cool * Math.min(1, 5 * k) * (1 - k) }; })} />
          </>
        ) : undefined}>
          {cup > 0.02 ? (
            <group position={[lerp(-0.16, -0.08, cup), lerp(1.2, 1.55, cup), lerp(0.62, 0.72, cup)]} rotation={[-0.5 * cup, 0, 0]} scale={cup}>
              <Lathe at={[0, -0.06, 0]} name="cup" pts={[[0, 0], [0.04, 0.002], [0.045, 0.02], [0.056, 0.12], [0.051, 0.12], [0.04, 0.02], [0, 0.014]]} mat={gloss(MINT)} />
              <MintLeaf at={[0.02, 0.06, 0]} rot={[0, 0.4, 0.8]} s={0.12} />
            </group>
          ) : null}
        </Toy>
        {/* the bike */}
        <Seg a={[0, 0.07, -0.42]} b={[0, 0.07, 0.72]} r={0.045} mat={frame} />
        {[-0.42, 0.72].map((z) => <Seg key={z} a={[-0.26, 0.05, z]} b={[0.26, 0.05, z]} r={0.045} mat={frame} />)}
        <Seg a={[0, 0.1, 0.2]} b={[0, 0.84, -0.09]} r={0.042} mat={acc} />
        <RBox at={[0, 0.875, -0.08]} size={[0.2, 0.07, 0.28]} r={0.034} mat={clay(INKY.dark)} />
        <Seg a={[0, 0.1, 0.55]} b={[0, 1.12, 0.52]} r={0.042} mat={acc} />
        <Seg a={[-0.2, 1.17, 0.55]} b={[0.2, 1.17, 0.55]} r={0.025} mat={clay(INKY.dark)} />
        <mesh position={[0, 0.4, 0.56]} rotation={[0, Math.PI / 2, 0]} material={metal("#8E959F")} castShadow><torusGeometry args={[0.26, 0.04, 16, 56]} /></mesh>
        {[0, 1, 2, 3].map((i) => <Seg key={i} a={[0, 0.4 + 0.25 * Math.cos(w * 2 + (i * Math.PI) / 4), 0.56 + 0.25 * Math.sin(w * 2 + (i * Math.PI) / 4)]} b={[0, 0.4 - 0.25 * Math.cos(w * 2 + (i * Math.PI) / 4), 0.56 - 0.25 * Math.sin(w * 2 + (i * Math.PI) / 4)]} r={0.012} mat={metal()} />)}
        <mesh position={[0.05, HUB[1], HUB[2]]} rotation={[0, 0, Math.PI / 2]} material={metal("#C2C8D0")} castShadow><cylinderGeometry args={[0.085, 0.085, 0.02, 32]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Seg a={[s * 0.055, HUB[1], HUB[2]]} b={[s * 0.06, ped(s)[1], ped(s)[2]]} r={0.02} mat={metal()} />
            <RBox at={[s * 0.12, ped(s)[1] - 0.01, ped(s)[2] + 0.03]} size={[0.11, 0.026, 0.1]} r={0.01} mat={clay(INKY.dark)} />
          </group>
        ))}
        <Thermo at={[0.72, 0.35, 0.5]} level={heat} h={1.45} />
        {both > 0.02 ? <group position={[1.2, 0.35 - 1.8 * (1 - both), 0.18]}><Thermo at={[0, 0, 0]} level={heat} h={1.45} /></group> : null}
        {/* the hot sun behind */}
        <Ball at={[-1.05, 2.0, -0.9]} r={0.3} mat={clay("#FFC23B", { emissive: "#FF9D1F", glow: 0.75 })} shadow={false} />
        {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + t * 0.3; return <Seg key={i} a={[-1.05 + 0.39 * Math.cos(a), 2.0 + 0.39 * Math.sin(a), -0.9]} b={[-1.05 + 0.5 * Math.cos(a), 2.0 + 0.5 * Math.sin(a), -0.9]} r={0.03} mat={clay("#FFC23B", { emissive: "#FF9D1F", glow: 0.7 })} shadow={false} />; })}
      </Studio>
      <Tag p={[-0.62, 2.0, -0.9]} view={view} dx={90} on={pop(t, T.deg) * (1 - ramp(t, T.body - 0.5, 0.3))} bg="#FFC23B" size={50}>34°</Tag>
      <Tag x={400} y={236} on={pop(t, T.longer - 0.6) * (1 - ramp(t, T.body - 0.4, 0.3))} bg={COLD} line={COLD} ink="#fff" size={54}>9-ից 8-ը</Tag>
      <Tag p={[0.96, 1.92, 0.34]} view={view} on={pop(t, T.body)} bg="#E3203F" line="#E3203F" ink="#fff" size={42}>մարմին</Tag>
      <Tag p={[0.72, 0.35, 0.5]} view={view} dy={36} dx={-30} on={pop(t, T.body + 0.3)} size={30}>մենթոլով</Tag>
      <Tag p={[1.2, 0.35, 0.18]} view={view} dy={52} dx={22} on={pop(t, T.body + 0.45)} size={30}>առանց</Tag>
      <Tag x={540} y={236} on={pop(t, T.feel)} bg={COLD} line={COLD} ink="#fff" size={46}>զովը՝ միայն զգացողություն</Tag>
    </>
  );
};

const Button: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const fall = clamp01((t - T.close.start) / Math.max(0.2, T.press + 0.25 - T.close.start));
  const down = ramp(t, T.press + 0.2, 0.18);
  const burst = Math.max(0, t - T.press - 0.3);
  const view = shotAt(t, [{ at: 0, c: [0, 0.72, 0], h: 2.7, yaw: -0.3, pitch: 0.36 }, { at: T.close.start, dur: 5, c: [0, 0.72, 0], h: 2.45, yaw: 0.2, pitch: 0.42 }]);
  const y = lerp(2.15, 0.63 - 0.11 * down, fall * fall);
  const sway = (1 - fall) * Math.sin(t * 3.2);
  const cy = 0.42 - 0.11 * down;
  return (
    <Studio view={view} at={[0, 0.5, 0]} area={2.2} fog={[9, 18]}>
      <Lathe at={[0, 0, 0]} name="btnbase" pts={[[0, 0], [0.92, 0], [0.96, 0.05], [0.93, 0.2], [0.84, 0.27], [0.7, 0.28], [0, 0.28]]} mat={clay("#F4F1EA", { rough: 0.35, coat: 0.5 })} />
      <Lathe at={[0, cy - 0.3, 0]} name="btncap" pts={[[0, 0], [0.62, 0], [0.64, 0.05], [0.63, 0.22], [0.52, 0.31], [0.25, 0.35], [0, 0.36]]} mat={gloss(COLD, { emissive: COLD, glow: 0.15 + (down > 0.5 ? 0.35 : 0) })} />
      <group position={[0, cy + 0.052, 0]} rotation={[0, 0.2, 0]}>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI) / 3, 0]}>
            <Seg a={[-0.36, 0, 0]} b={[0.36, 0, 0]} r={0.026} mat={clay("#FFFFFF", { rough: 0.4, emissive: "#FFFFFF", glow: 0.2 })} />
            {[-1, 1].map((s) => [-1, 1].map((q) => <Seg key={`${s}${q}`} a={[s * 0.22, 0, 0]} b={[s * 0.31, 0, q * 0.085]} r={0.02} mat={clay("#FFFFFF", { rough: 0.4, emissive: "#FFFFFF", glow: 0.2 })} />))}
          </group>
        ))}
      </group>
      <MintLeaf at={[-0.42 + 0.5 * sway, y, 0.05 + 0.2 * sway]} rot={[0.5 * sway, 0.5 * sway + 0.15, 0.35 * sway]} s={0.95} />
      {burst > 0 ? <Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#D6EFFF", glow: 0.6 })} pts={Array.from({ length: 90 }, (_, i) => {
        const a = random(`ba${i}`) * Math.PI * 2, v = 0.7 + 1.5 * random(`bv${i}`), up = 1.5 + 2.0 * random(`bu${i}`), b = Math.min(burst, 1.6);
        const drag = (1 - Math.exp(-2.2 * b)) / 2.2;
        return { p: [Math.cos(a) * v * drag * 1.6, Math.max(0.02, 0.45 + up * drag - 0.55 * b * b * 0.5), Math.sin(a) * v * drag * 1.1] as V3, r: 0.016 + 0.024 * random(`br${i}`) };
      })} /> : null}
    </Studio>
  );
};

const MWIRE: V3[] = [[0.44, -0.62, 0.33], [0.26, -0.74, 0.35], [0.02, -0.66, 0.37], [-0.14, -0.3, 0.38], [-0.2, 0.05, 0.38], [-0.14, 0.26, 0.4]];
const PushIn: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const t0 = T.gate.start - 0.05;
  const view = shotAt(t, [{ at: 0, c: [0.05, -0.12, 0.1], h: 2.6, yaw: 0.1 }, { at: t0 + 0.25, dur: 1.15, c: [0.42, -0.6, 0.3], h: 0.42, yaw: -0.1 }]);
  return (
    <>
      <Studio view={view} at={[0, 0, 0]} area={2.2} floor={false} keyDir={[-2.4, 3.6, 5.2]} light={2.3}>
        <HeadSection open brainFace={{ eyes: 1, smile: 0.5, look: [0.6, -0.8] }}>
          <Nerve name="mint-in" pts={MWIRE} pulse={-1} r={0.022} />
          <Ball at={MWIRE[0]} r={0.05} mat={gloss(COLD, { emissive: COLD, glow: 0.4 })} />
        </HeadSection>
      </Studio>
      <Tag p={[0.0, -0.66, 0.4]} view={view} dx={-150} dy={40} on={pop(t, t0 + 0.12) * (1 - ramp(t, t0 + 0.6, 0.25))} bg="#FFD43B" size={42}>նյարդ</Tag>
    </>
  );
};

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6;
  // [from, picture]
  const plan: [number, React.FC<{ t: number; T: Tm }>][] = [[-1, Hook], [T.gate.start - 0.05, PushIn], [T.doors - 0.35, GateBeats], [T.men.start - 0.05, GateBeats], [T.chili.start - 0.05, TwoGates], [T.nose.start - 0.05, Sniff], [T.n18 - 0.45, Noses],
    [T.water.start - 0.05, Drink], [T.ajar - 0.65, GateBeats], [T.sport.start - 0.05, Sport], [T.close.start - 0.05, Button], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const first = (on: number) => <Title text="Անանուխը|սառը չէ" on={on} size={84} />;
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.gate.start ? first(1 - ramp(t, T.gate.start - 0.35, 0.3)) : null}
      {t > T.press - 0.2 ? <Title text="Տերևը սեղմում է|ցրտի կոճակը" on={ramp(t, T.press - 0.2, 0.4) * (1 - ramp(t, end, 0.25))} size={72} /> : null}
      {t > end + 0.3 ? first(ramp(t, end + 0.3, 0.4)) : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: 1.6, name: "pop" }, { t: T.cold, name: "pluck1" }, { t: T.gate.start - 0.35, name: "whoosh" }, { t: T.opens, name: "thud" }, { t: T.says + 0.45, name: "ding" }, { t: T.docks + 0.2, name: "click" }, { t: T.mopen + 0.1, name: "thud" },
    { t: T.hot, name: "pluck1" }, { t: T.icy, name: "pluck2" }, { t: T.nob + 0.3, name: "ding" }, { t: T.n16 + 0.5, name: "pluck3" }, { t: T.little, name: "thud" }, { t: T.sport.start - 0.35, name: "whoosh" }, { t: T.heats, name: "pluck1" }, { t: T.press + 0.28, name: "chime" },
  ];
};
export const MINT_COLD: StudioDef = { id: "MintCold", short: "mint_cold", page: ["#EAF7F0", "#ACDCC6"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
