// tattoo_ink: the ink is held by cells under the layer that is shed (03_shorts/tattoo_ink: script, FACTS.md). 3D studio (DECISIONS #77).
// The cut skin is to scale: outer layer 0.09 mm, under it 0.9 mm, ink 0.12 to 0.40 mm deep in clumps, a wavy border. In the mouse story the grains never move, only the cells come and go; the tail looks the same in every frame.
// Colours: green = the ink of the mice, dark blue = the ink of people, orange = the cells that hold it (macrophages), pink spindle = fibroblast.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/tattoo_ink.json";
import type { V3 } from "./kit3";
import { clamp01, mix3 } from "./kit3";
import { Ball, Puff, RBox, Seg, Studio, Tag, Tube, clay, gloss, shotAt } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies } from "./parts/folk";
import { Cone } from "./parts/light";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  renew: S.at("hook", "փոխվում"), stay: S.at("hook", "մնում"),
  lay: S.beat("layer"), thin: S.at("layer", "միլիմետրի"), below: S.at("layer", "ներքև"),
  cel: S.beat("cells"), eat: S.at("cells", "կուլ"), hold: S.at("cells", "պահում"),
  mic: S.beat("mice"), kill: S.at("mice", "սպանեցին"), free: S.at("mice", "ազատ"),
  aga: S.beat("again"), come: S.at("again", "նոր", 0), eat2: S.at("again", "կուլ"),
  peo: S.beat("people"), other: S.at("people", "միայն"),
  las: S.beat("laser"), crush: S.at("laser", "մանրացնում"), take: S.at("laser", "տանում"), back: S.at("laser", "նորից"), n10: S.at("laser", "10"), less: S.at("laser", "կեսից"),
  clo: S.beat("closing"), grip: S.at("closing", "բջիջներն"),
  hookEnd: S.beat("layer").start, last: S.at("closing", "Այն") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const SKIN = "#F2BE98", INK = "#2F3E6E", GREEN = "#2FA36B", MAC = "#F2A25A", FIB = "#EE9FB0";

const Wall: React.FC<{ c: string }> = ({ c }) => <RBox at={[0, 1.8, -1.4]} size={[10, 5.6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} />;
// the tattoo: the outline of a small brain with a smile, laid on the round forearm
const AR = 0.4; // radius of the forearm
const onArm = (u: number, v: number, lift = 0.006): V3 => { const a = v / AR; return [u, (AR + lift) * Math.sin(a), (AR + lift) * Math.cos(a)]; };
const CLOUD = Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2, r = 0.245 + 0.028 * Math.abs(Math.sin(a * 4)); return [Math.cos(a) * r * 1.18, Math.sin(a) * r * 0.92] as [number, number]; });
const DRAW: [number, number][][] = [[...CLOUD, CLOUD[0]], [[0, 0.22], [0.02, 0.12], [-0.03, 0.05], [0.01, -0.01]], [[-0.2, 0.08], [-0.12, 0.11], [-0.09, 0.04]], [[0.2, 0.08], [0.12, 0.11], [0.09, 0.04]], [[-0.07, -0.09], [0, -0.13], [0.07, -0.09]]];
const Arm: React.FC<{ beads: number }> = ({ beads }) => (
  <group>
    <mesh rotation={[0, 0, Math.PI / 2]} material={clay(SKIN, { rough: 0.6, opacity: beads > 0.05 ? 1 - 0.0 * beads : undefined })} castShadow receiveShadow geometry={keep("tiarm", () => new THREE.CylinderGeometry(AR * 0.93, AR * 1.04, 3.4, 64, 1))} />
    {beads < 0.98 ? DRAW.map((d, i) => <Tube key={i} name={`tid${i}`} pts={d.map(([u, v]) => onArm(u, v))} r={0.013} mat={clay(INK, { rough: 0.7 })} shadow={false} />) : null}
    {[-0.09, 0.09].map((u) => <Ball key={u} at={onArm(u, -0.02, 0.008)} r={0.018} mat={clay(INK, { rough: 0.7 })} shadow={false} />)}
    {beads > 0.02 ? DRAW.flatMap((d, i) => d.filter((_, j) => i > 0 || j % 3 === 0).map(([u, v], j) => <group key={`${i}${j}`} position={onArm(u, v, 0.012)} scale={beads}><Ball at={[0, 0, 0]} r={0.034} mat={gloss(MAC)} /><Ball at={[0.004, 0.004, 0.024]} r={0.017} mat={clay(INK)} shadow={false} /></group>)) : null}
  </group>
);
const ArmShot: Shot = ({ t, T }) => {
  const clo = t > T.las.start, V = shotAt(t, [{ at: 0, c: [0, 0.08, 0], h: 1.75, yaw: 0.12, pitch: 0.1 }, { at: 0.01, dur: 6, c: [0, 0.08, 0], h: 1.55, yaw: -0.06, pitch: 0.1 }, { at: T.clo.start - 0.2, c: [0, 0.1, 0], h: 1.75, yaw: -0.08, pitch: 0.1 }, { at: T.clo.start, dur: 6, c: [0, 0.1, 0], h: 1.45, yaw: 0.05, pitch: 0.1 }]), b = clo ? smooth((t - T.grip + 0.5) / 0.7) : 0;
  const fl = keep("tifl", () => Array.from({ length: 70 }, (_, i) => ({ u: rnd(`fu${i}`, -0.8, 0.8), a: rnd(`fa${i}`, -0.7, 1.1), d: rnd(`fd${i}`, 0, 3), v: rnd(`fv${i}`, 0.25, 0.5) })));
  return (
    <Studio view={V} at={[0, 0, 0]} area={2} floor={false} bg="#DDEBE3" keyDir={[-2.4, 4, 5]} light={2.2}><RBox at={[0, 0.8, -1.4]} size={[10, 7, 0.1]} r={0.01} mat={clay("#C9DFD3", { rough: 0.95 })} />
      <group rotation={[0, 0, 0.12]}><Arm beads={b} /></group>
      <Copies geo={keep("tidisc", () => new THREE.CylinderGeometry(1, 1, 0.14, 7))} mat={clay("#FFFFFF", { rough: 0.85 })} shadow={false} items={fl.map((f, i) => { const q = ((t + f.d) % 3) / 3, p = onArm(f.u, f.a * AR, 0.01 + 0.25 * q); return { p: [p[0] + 0.05 * Math.sin(t * 2 + i), p[1] - 1.1 * q * q * f.v * 2, p[2] + 0.12 * q] as V3, s: [0.02 * (1 - 0.5 * q), 0.02, 0.016] as V3, yaw: i + t, c: "#F9D9C2" }; })} />
    </Studio>
  );
};

// ---------------------------------------------------------------- the skin cut open, to scale: 1 unit = 1 mm
const wave = (x: number) => 0.028 * Math.sin(x * 11) + 0.012 * Math.sin(x * 23 + 1);
const XS = Array.from({ length: 81 }, (_, i) => -1.25 + i * 0.03125);
const EP: [number, number][] = [...XS.map((x): [number, number] => [x, 0.09]), ...[...XS].reverse().map((x): [number, number] => [x, wave(x)])], DE: [number, number][] = [...XS.map((x): [number, number] => [x, wave(x)]), [1.25, -0.9], [-1.25, -0.9]], FA: [number, number][] = [[-1.25, -0.9], [1.25, -0.9], [1.25, -1.35], [-1.25, -1.35]];
const CLUMPS = Array.from({ length: 13 }, (_, i): V3 => [-1.08 + i * 0.18 + rnd(`cx${i}`, -0.05, 0.05), -rnd(`cy${i}`, 0.12, 0.38), 0.2]);
const Skin: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, -0.3, 0.2], h: 2.2, yaw: 0.25, pitch: 0.2 }, { at: T.lay.start, dur: 9, c: [0, -0.3, 0.2], h: 1.95, yaw: 0.08, pitch: 0.14 }]);
  const fl = Array.from({ length: 34 }, (_, i) => { const q = ((t * 0.35 + i * 0.137) % 1), x = rnd(`sx${i}`, -1.15, 1.15); return { p: [x + 0.15 * q, 0.1 + 0.55 * q * (1 - 0.3 * q), 0.05 + rnd(`sz${i}`, -0.3, 0.15)] as V3, s: [0.045 * (1 - 0.6 * q), 0.012, 0.035] as V3, yaw: i, c: "#F9D9C2" }; });
  return (
    <>
      <Studio view={V} at={[0, -0.3, 0]} area={2.4} floor={false} bg="#E3EFF8" keyDir={[-2.4, 4.5, 5]} light={2.2}><RBox at={[0, 0.5, -1.6]} size={[10, 7, 0.1]} r={0.01} mat={clay("#D2E4F1", { rough: 0.95 })} />
        <Puff name="tiep" pts={EP} at={[0, 0, -0.45]} depth={0.6} bevel={0.004} smooth={false} mat={clay("#EFA98A", { rough: 0.7 })} /><Puff name="tide" pts={DE} at={[0, 0, -0.45]} depth={0.595} bevel={0.004} smooth={false} mat={clay("#F9D3C0", { rough: 0.8 })} /><Puff name="tifa" pts={FA} at={[0, 0, -0.45]} depth={0.59} bevel={0.004} smooth={false} mat={clay("#F7DD8E", { rough: 0.8 })} />
        {[-0.75, 0.55].map((x) => <React.Fragment key={x}><Seg a={[x, -0.62, 0.14]} b={[x + 0.12, 0.5, 0.14]} r={0.016} r2={0.008} mat={clay("#5A3E2B")} /><Ball at={[x, -0.64, 0.14]} r={0.045} mat={clay("#E58F7A")} /></React.Fragment>)}
        <Tube name="tives" pts={[[-1.25, -0.6, 0.16], [-0.5, -0.5, 0.16], [0.3, -0.62, 0.16], [1.25, -0.48, 0.16]]} r={0.024} mat={gloss("#D7263D")} />
        {CLUMPS.flatMap((c, i) => Array.from({ length: 6 }, (_, j) => <Ball key={`${i}${j}`} at={[c[0] + rnd(`k${i}${j}`, -0.045, 0.045), c[1] + rnd(`l${i}${j}`, -0.03, 0.03), 0.155]} r={rnd(`m${i}${j}`, 0.013, 0.024)} mat={clay(INK, { rough: 0.6 })} shadow={false} />))}
        <Copies geo={keep("tidisc", () => new THREE.CylinderGeometry(1, 1, 0.14, 7))} mat={clay("#FFFFFF", { rough: 0.85 })} shadow={false} items={fl} /></Studio>
      <Tag p={[0.72, 0.05, 0.2]} view={V} dy={-86} on={Math.min(1.05, pop(t, T.thin))} bg="#F6CFC0" size={40}>0,1 մմ-ից քիչ</Tag><Tag p={[-0.35, -0.25, 0.2]} view={V} dy={130} on={Math.min(1.05, pop(t, T.below))} bg="#D5DBEF" size={44}>թանաքն այստեղ է</Tag>
    </>
  );
};

// ---------------------------------------------------------------- cells and grains. The grains have fixed places; `hold` = how far each cell has swallowed them
const HOMES: V3[] = [[-0.5, 0.18, 0], [0.42, 0.28, 0.02], [-0.02, -0.26, 0.04], [0.68, -0.3, 0], [-0.7, -0.38, 0.02]];
const GRAINS = HOMES.flatMap((h, i) => Array.from({ length: 11 }, (_, j): { p: V3; i: number } => { const a = j * 2.4, r = 0.03 + 0.034 * Math.sqrt(j); return { p: [h[0] + Math.cos(a) * r, h[1] + Math.sin(a) * r * 0.85, h[2] + 0.11], i }; }));
const Mac: React.FC<{ at: V3; k: number; t: number; id: number; o?: number; reach?: number; c?: string }> = ({ at, k, t, id, o = 1, reach = 0, c = MAC }) => k < 0.03 || o < 0.04 ? null : (
  <group position={at} scale={k}>{Array.from({ length: 8 }, (_, i) => { const a = i * 0.785 + id, r = 0.16 + 0.03 * Math.sin(t * 2.2 + i * 1.7 + id) + 0.09 * reach * (i % 2); return <Seg key={i} a={[0, 0, 0]} b={[Math.cos(a) * r, Math.sin(a) * r * 0.9, 0]} r={0.075} r2={0.04} mat={clay(c, { rough: 0.45, coat: 0.4, opacity: o < 1 ? o : undefined })} />; })}<Ball at={[0, 0, 0]} r={[0.165, 0.15, 0.1]} mat={clay(c, { rough: 0.45, coat: 0.4, opacity: o < 1 ? o : undefined })} />
    {[-0.045, 0.045].map((x) => <React.Fragment key={x}><Ball at={[x, 0.075, 0.115]} r={[0.026, 0.028, 0.012]} mat={clay("#FFFFFF", { opacity: o < 1 ? o : undefined })} shadow={false} /><Ball at={[x + 0.006 * Math.sin(t * 1.4 + id), 0.073, 0.126]} r={[0.013, 0.015, 0.008]} mat={clay("#2B2530", { opacity: o < 1 ? o : undefined })} shadow={false} /></React.Fragment>)}</group>
);
const Grains: React.FC<{ c: string; split?: number; gone?: number }> = ({ c, split = 0, gone = 0 }) => <>{GRAINS.map((g, j) => { const lost = j % 3 === 0 && gone > 0, away: V3 = [g.p[0] + 1.6 * gone, g.p[1] - 0.25 * gone + 0.1 * Math.sin(gone * 6 + j), g.p[2]]; const p = lost ? away : g.p, r = 0.026; return split > 0.3 ? <React.Fragment key={j}>{[-1, 1].map((s) => <Ball key={s} at={[p[0] + s * 0.02 * split, p[1] + s * 0.012 * split, p[2]]} r={r * 0.6} mat={clay(c, { rough: 0.5 })} shadow={false} />)}</React.Fragment> : <Ball key={j} at={p} r={r} mat={clay(c, { rough: 0.5 })} shadow={false} />; })}</>;
const Bed: React.FC<{ w?: number; h?: number }> = ({ w = 2.4, h = 1.25 }) => <RBox at={[0, 0, -0.12]} size={[w, h, 0.1]} r={0.05} mat={clay("#F9D3C0", { rough: 0.85 })} />;
const Cells: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 1.8, yaw: 0.12, pitch: 0.06 }, { at: T.cel.start, dur: 7, c: [0, 0, 0], h: 1.6, yaw: -0.06, pitch: 0.06 }]), k = smooth((t - T.eat + 0.35) / 0.8);
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={2} floor={false} bg="#F6DCCB" keyDir={[-2.2, 3.4, 5]} light={2.2}><Bed w={6} h={5} />{HOMES.map((h, i) => <Mac key={i} id={i} t={t} at={mix3([h[0] + (i % 2 ? 0.6 : -0.6), h[1] + 0.5, 0], h, k)} k={1.18 * lerp(0.9, 1 + 0.05 * Math.sin(t * 5 + i), k)} reach={1 - k} />)}<Grains c={INK} /></Studio>
      <Tag x={540} y={250} on={ramp(t, T.eat, 0.3)} bg="#FBDDB8" size={52}>մակրոֆագ</Tag>
    </>
  );
};
// a mouse on the table with its tattooed tail, below it a look into the tail
const Mouse: React.FC<{ t: number }> = ({ t }) => (
  <group><Ball at={[-0.42, 0.15, 0]} r={[0.25, 0.165, 0.17]} mat={clay("#E9E3DC", { rough: 0.9 })} /><Ball at={[-0.7, 0.17, 0.03]} r={[0.13, 0.105, 0.105]} mat={clay("#E9E3DC", { rough: 0.9 })} /><Ball at={[-0.83, 0.155, 0.04]} r={0.02} mat={gloss("#E4738F")} />
    {[-1, 1].map((s) => <React.Fragment key={s}><Ball at={[-0.65, 0.28, 0.03 + s * 0.075]} r={[0.03, 0.07, 0.06]} mat={clay("#F3B6B0", { rough: 0.8 })} /></React.Fragment>)}<Ball at={[-0.76, 0.2, 0.115]} r={0.017} mat={gloss("#2B2530")} /><Ball at={[-0.33, 0.035, 0.12]} r={[0.07, 0.03, 0.035]} mat={clay("#F3B6B0")} /><Ball at={[-0.62, 0.03, 0.1]} r={[0.05, 0.025, 0.03]} mat={clay("#F3B6B0")} />
    <Tube name="timtail" pts={[[-0.2, 0.1, 0], [0.05, 0.05, 0.04], [0.4, 0.06, 0.08], [0.75, 0.05, 0.04], [1.0, 0.08, 0]]} r={0.034} mat={clay("#F0B7AC", { rough: 0.7 })} />
    {[0.2, 0.32, 0.44, 0.56].map((x, i) => <Seg key={x} a={[x - 0.022, 0.057, [0.06, 0.073, 0.077, 0.066][i]]} b={[x + 0.022, 0.057, [0.062, 0.075, 0.076, 0.063][i]]} r={0.0375} mat={clay(GREEN, { rough: 0.7 })} />)}<Ball at={[-0.42, 0.16 + 0.006 * Math.sin(t * 5), 0.02]} r={[0.24, 0.16, 0.165]} mat={clay("#E9E3DC", { rough: 0.9 })} /></group>
);
const Lab: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.9, 0], h: 2.35, yaw: 0.06, pitch: 0.07 }, { at: T.mic.start, dur: 9, c: [0, 0.9, 0], h: 2.2, yaw: -0.04, pitch: 0.07 }]), dead = smooth((t - T.kill + 0.2) / 0.9), born = smooth((t - T.come) / 0.9), eat = smooth((t - T.eat2 + 0.4) / 0.6);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.6} floor={false} bg="#E3EFF8" keyDir={[-2.4, 4, 5]} light={2.2}><Wall c="#D2E4F1" />
        <RBox at={[0, 1.42, 0]} size={[2.3, 0.06, 0.6]} r={0.02} mat={clay("#D9B48A", { rough: 0.8 })} /><group position={[-0.05, 1.45, 0.05]}><Mouse t={t} /></group><Seg a={[0.33, 1.44, 0.2]} b={[0.2, 1.24, 0.2]} r={0.008} mat={clay("#6B6474")} />
        <group position={[0, 0.58, 0.1]}><RBox at={[0, 0, -0.14]} size={[2.12, 1.24, 0.1]} r={0.1} mat={clay("#6B6474", { rough: 0.7 })} /><Bed w={2.02} h={1.14} /><Tube name="tiv2" pts={[[-1.0, -0.5, -0.03], [-0.3, -0.52, -0.03], [0.3, -0.5, -0.03], [1.0, -0.53, -0.03]]} r={0.04} mat={gloss("#D7263D")} />
          {HOMES.map((h, i) => <React.Fragment key={i}><Mac id={i} t={dead > 0 ? T.kill : t} at={h} k={0.98} o={1 - dead} c={dead > 0.1 ? "#C9B9AC" : MAC} />{t > T.come - 0.1 ? <Mac id={i + 9} t={t} at={mix3([h[0] * 0.8, -0.46, 0], h, lerp(0.55 * born, 1, eat))} k={0.98 * born} reach={1 - eat} /> : null}</React.Fragment>)}<Grains c={GREEN} /></group></Studio>
      <Tag x={540} y={245} on={t < T.aga.start ? ramp(t, T.mic.start + 0.3, 0.3) : 0} size={42}>{t > T.kill ? "2 օր անց" : "մուկ, կանաչ թանաք"}</Tag><Tag x={540} y={245} on={t >= T.aga.start ? 1 : 0} size={42}>{t > T.eat2 + 0.6 ? "90-րդ օր" : "ավելի ուշ"}</Tag>
    </>
  );
};
const People: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 1.8, yaw: -0.1, pitch: 0.06 }, { at: T.peo.start, dur: 9, c: [0, 0, 0], h: 1.62, yaw: 0.06, pitch: 0.06 }]), f = smooth((t - T.other + 0.4) / 0.6);
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={2} floor={false} bg="#F6DCCB" keyDir={[-2.2, 3.4, 5]} light={2.2}><Bed w={6} h={5} />{HOMES.slice(0, 2).map((h, i) => <Mac key={i} id={i} t={t} at={h} k={1.12} />)}
        {f > 0.02 ? HOMES.slice(2).map((h, i) => <group key={i} position={h} rotation={[0, 0, [0.35, -0.6, 0.8][i]]} scale={[f, 1, 1]}><Seg a={[0, 0, 0]} b={[0.42, 0.03, 0]} r={0.075} r2={0.012} mat={clay(FIB, { rough: 0.5 })} /><Seg a={[0, 0, 0]} b={[-0.42, -0.03, 0]} r={0.075} r2={0.012} mat={clay(FIB, { rough: 0.5 })} /></group>) : null}
        {GRAINS.filter((g, j) => g.i < 2 || j % 3 === 0).map((g, j) => <Ball key={j} at={g.p} r={0.026} mat={clay(INK, { rough: 0.5 })} shadow={false} />)}</Studio>
      <Tag x={540} y={245} on={ramp(t, T.peo.start + 0.3, 0.3)} size={46}>մարդու մաշկ</Tag><Tag p={[-0.02, -0.26, 0.1]} view={V} dy={110} on={Math.min(1.05, pop(t, T.other + 0.2))} bg="#F9D3DC" size={40}>ուրիշ բջիջ</Tag>
    </>
  );
};
const Laser: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.05, 0], h: 1.85, yaw: 0.1, pitch: 0.06 }, { at: T.las.start, dur: 11, c: [0, 0.05, 0], h: 1.7, yaw: -0.05, pitch: 0.06 }]), fl = Math.exp(-Math.max(0, t - T.crush + 0.15) * 5) * (t > T.crush - 0.15 ? 1 : 0), sp = ramp(t, T.crush - 0.1, 0.15), gone = smooth((t - T.take + 0.3) / 1.6), back = smooth((t - T.back) / 0.8), n = Math.floor(clamp01((t - T.n10 + 0.5) / 0.9) * 10), k = smooth((t - T.less + 0.2) / 0.6);
  return (
    <>
      <Studio view={V} at={[0, 0, 0]} area={2} floor={false} bg="#F6DCCB" keyDir={[-2.2, 3.4, 5]} light={2.2}><Bed w={6} h={5} /><Tube name="tilym" pts={[[-1.4, -0.56, -0.04], [0, -0.5, -0.04], [1.4, -0.6, -0.04]]} r={0.05} mat={clay("#F3E3A8", { rough: 0.5 })} />
        {HOMES.map((h, i) => <React.Fragment key={i}><Mac id={i} t={t} at={h} k={1.08} o={1 - sp} />{t > T.back - 0.1 ? <Mac id={i + 5} t={t} at={h} k={1.08 * back} /> : null}</React.Fragment>)}<Grains c={INK} split={sp} gone={gone} /><Cone at={[0, 0, 0.1]} r={0.9} h={2.4} k={fl} /></Studio>
      {fl > 0.03 ? <div style={{ position: "absolute", inset: 0, background: "#FFF7D6", opacity: 0.8 * fl }} /> : null}
      {n > 0 ? <div style={{ position: "absolute", left: 140, right: 140, top: 215, fontFamily: FONT, fontWeight: 850, color: "#2E2933" }}><div style={{ display: "flex", justifyContent: "space-between" }}>{Array.from({ length: 10 }, (_, i) => <div key={i} style={{ width: 62, height: 62, borderRadius: 31, border: "5px solid #2E2933", background: i < n ? "#FFD43B" : "#FFFFFF", boxSizing: "border-box" }} />)}</div>
        <div style={{ height: 64, borderRadius: 18, border: "5px solid #2E2933", background: "#FFFFFF", overflow: "hidden", boxSizing: "border-box", marginTop: 22, opacity: k > 0.02 ? 1 : 0, position: "relative" }}><div style={{ width: `${47 * k}%`, height: "100%", background: "#3FA45B" }} /><div style={{ position: "absolute", left: 24, top: 0, lineHeight: "54px", fontSize: 36, color: "#FFFFFF" }}>մարդկանց 47%-ը</div></div></div> : null}
    </>
  );
};

const Scene = film(times, (T) => [[-1, ArmShot], [T.lay.start - 0.05, Skin], [T.cel.start - 0.05, Cells], [T.mic.start - 0.05, Lab], [T.aga.start - 0.05, Lab], [T.peo.start - 0.05, People], [T.las.start - 0.05, Laser], [T.clo.start - 0.05, ArmShot]], "Ինչո՞ւ է|դաջվածքը մնում", "Այն մաշկի մեջ է,|բջիջներն են պահում", { size: 84 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.renew, name: "swish" }, { t: T.stay, name: "pop" }, { t: T.thin, name: "pluck1" }, { t: T.below, name: "pluck2" }, { t: T.eat, name: "pop" }, { t: T.hold, name: "thud" }, { t: T.kill, name: "swish" }, { t: T.free, name: "pluck1" }, { t: T.come, name: "whoosh" }, { t: T.eat2, name: "pop" }, { t: T.other, name: "pluck2" }, { t: T.crush, name: "thud" }, { t: T.take, name: "swish" }, { t: T.less, name: "ding" }, { t: T.grip, name: "chime" }];
};
export const TATTOO_INK: StudioDef = { id: "TattooInk3D", short: "tattoo_ink", page: ["#DDEBE3", "#C9DFD3"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
