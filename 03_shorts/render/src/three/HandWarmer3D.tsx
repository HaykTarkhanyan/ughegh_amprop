// hand_warmer: turning solid gives the heat back (03_shorts/hand_warmer: script, FACTS.md). 3D studio (DECISIONS #77).
// The white front always starts at the metal disc and runs outwards; the thermometer goes from 20 to 54 degrees and stays there, never above the mark at 58; the liquid is a jumble, the solid a lattice (no snow crystals: it is a salt).
// Colours: clear blue = liquid, white = solid, orange = heat.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/hand_warmer.json";
import type { V3 } from "./kit3";
import { clamp01, mix3 } from "./kit3";
import { Ball, INKY, Lathe, RBox, Seg, Studio, Tag, Toy, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies } from "./parts/folk";
import { Gauge, gaugeY } from "./parts/things";
import { Flakes, Hat, Scarf } from "./parts/winter";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  click0: S.at("hook", "Չխկացնում"), solid: S.at("hook", "պնդանում"), warm: S.at("hook", "տաքանում"),
  ins: S.beat("inside"), d58: S.at("inside", "58"), liq: S.at("inside", "հեղուկ"),
  wai: S.beat("wait"), first: S.at("wait", "առաջին"), none: S.at("wait", "չկա"), two: S.at("wait", "երկու"),
  cli: S.beat("click"), hid: S.at("click", "սկավառակի"), out: S.at("click", "դուրս"), all: S.at("click", "ամբողջ"),
  hea: S.beat("heat"), took: S.at("heat", "վերցրել"), gives: S.at("heat", "հետ", 0), d50: S.at("heat", "50"),
  aga: S.beat("again"), pan: S.at("again", "եռման", 0), clear: S.at("again", "թափանցիկ"),
  orc: S.beat("orchard"), spray: S.at("orchard", "ցողում"), give2: S.at("orchard", "ջերմություն"),
  clo: S.beat("closing"), last0: S.at("closing", "բյուրեղանալիս"),
  hookEnd: S.beat("inside").start, last: S.at("closing", "Հեղուկը") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A" }, HEATC = "#F2913A", DISC0: V3 = [-0.36, -0.17, 0];

const Wall: React.FC<{ c: string }> = ({ c }) => <RBox at={[0, 1.8, -1.3]} size={[10, 5.6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} />;
// the pad, 1.1 wide; `k` = how far the white front has run from the disc (0 to 1), `melt` = how far it has gone back (from the edges in, the disc last)
const GRID = keep("hwgrid", () => Array.from({ length: 900 }, (_, i) => { const x = rnd(`gx${i}`, -0.5, 0.5), y = rnd(`gy${i}`, -0.31, 0.31), d = Math.hypot(x - DISC0[0], y - DISC0[1]); return { x, y, z: rnd(`gz${i}`, -0.03, 0.035), d: d / 0.99, a: Math.atan2(y - DISC0[1], x - DISC0[0]) }; }));
// white needles, each lying along its way out from the disc; those the front has not reached have no size
const Needles: React.FC<{ k: number; warm: number }> = ({ k, warm }) => {
  const mat = clay("#FFFFFF", { rough: 0.7, emissive: HEATC, glow: Math.round(1.6 * warm) / 10 }), geo = keep("hwneedle", () => new THREE.CylinderGeometry(0.35, 1, 1, 5).rotateZ(-Math.PI / 2)), mesh = useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, GRID.length); m.frustumCulled = false; return m; }, [geo, mat]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
  GRID.forEach((g, n) => mesh.setMatrixAt(n, M.compose(new THREE.Vector3(g.x, g.y, g.z), Q.setFromAxisAngle(Z, g.a), g.d < k ? new THREE.Vector3(0.13, 0.017, 0.012) : new THREE.Vector3(1e-5, 1e-5, 1e-5))));
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};
const Pad: React.FC<{ at: V3; s?: number; k: number; warm?: number; bend?: number; rot?: V3 }> = ({ at, s = 1, k, warm = 0, bend = 0, rot }) => (
  <group position={at} scale={s} rotation={rot}>
    <RBox at={[0, 0, 0]} size={[1.1, 0.72, 0.13]} r={0.06} mat={clay("#A9DDF5", { opacity: 0.42, rough: 0.05, coat: 1, env: 1.4 })} />{([[0, 0.375, 1.16, 0.05], [0, -0.375, 1.16, 0.05]] as number[][]).map(([x, y, w, h]) => <RBox key={y} at={[x, y, 0]} size={[w, h, 0.03]} r={0.012} mat={clay("#D5EEF9", { opacity: 0.8, rough: 0.2 })} />)}{[-0.565, 0.565].map((x) => <RBox key={x} at={[x, 0, 0]} size={[0.05, 0.78, 0.03]} r={0.012} mat={clay("#D5EEF9", { opacity: 0.8, rough: 0.2 })} />)}
    {k > 0.01 ? <Needles k={k} warm={warm} /> : null}
    <group position={[DISC0[0], DISC0[1], 0.045]} rotation={[0, 0.3 * bend, 0]}><mesh rotation={[Math.PI / 2 + 0.25 * bend, 0, 0]} material={clay("#8A93A1", { metal: 0.35, rough: 0.35 })} castShadow><cylinderGeometry args={[0.095, 0.095, 0.014, 36]} /></mesh>{Array.from({ length: 9 }, (_, i) => <Seg key={i} a={[0.052 * Math.cos(i * 0.7), 0.052 * Math.sin(i * 0.7), 0.008]} b={[0.072 * Math.cos(i * 0.7 + 0.2), 0.072 * Math.sin(i * 0.7 + 0.2), 0.008]} r={0.003} mat={clay("#6B6474")} shadow={false} />)}</group>
  </group>
);
const Kid: React.FC<{ t: number; k: number; warm: number; smile: number }> = ({ t, k, warm, smile }) => (
  <group><Toy at={[0, 0, 0]} look={HERO} pose={{ arms: [{ to: [-0.3, 1.02, 0.34], pole: [-1, -0.7, 0] }, { to: [0.3, 1.02, 0.34], pole: [1, -0.7, 0] }], face: { eyes: 1, brow: 0.7, smile, look: [0, -0.55], blush: 0.6 } }} onHead={<Hat />} onTorso={<Scarf />} />
    <Pad at={[0, 1.05, 0.44]} s={0.62} k={k} warm={warm} rot={[-0.25, 0, 0]} />{[-0.35, 0.35].map((x) => <Ball key={x} at={[x, 1.02, 0.46]} r={[0.075, 0.085, 0.07]} mat={clay("#D7263D", { rough: 0.95 })} />)}
    {warm > 0.05 ? [0, 1, 2].map((i) => { const q = (t * 0.5 + i / 3) % 1; return <Tube key={i} name={`hwst${i}`} pts={[[-0.16 + i * 0.16, 1.24, 0.5], [-0.12 + i * 0.16, 1.34, 0.5], [-0.2 + i * 0.16, 1.44, 0.5], [-0.16 + i * 0.16, 1.54, 0.5]]} from={Math.max(0, q - 0.35)} to={Math.min(1, q + 0.2)} r={0.012} mat={clay(HEATC, { emissive: HEATC, glow: 0.5, opacity: 0.8 })} shadow={false} />; }) : null}</group>
);
const Yard: Shot = ({ t, T }) => {
  const clo = t > T.orc.start, k = clo ? 1.1 : t < T.click0 ? 0.09 : lerp(0.09, 1.1, smooth((t - T.solid + 0.4) / 1.4)), w = clo ? 1 : ramp(t, T.warm - 0.2, 0.5), V = shotAt(t, [{ at: 0, c: [0, 1.24, 0], h: 2.05, yaw: 0.06, pitch: 0.08 }, { at: 0.01, dur: 7, c: [0, 1.24, 0], h: 1.9, yaw: -0.05, pitch: 0.08 }, { at: T.clo.start - 0.2, c: [0, 1.2, 0], h: 1.95, yaw: -0.06, pitch: 0.06 }, { at: T.clo.start, dur: 6, c: [0, 1.2, 0], h: 1.8, yaw: 0.05, pitch: 0.06 }]);
  return (
    <Studio view={V} at={[0, 0.9, 0]} area={2.6} floor={false} bg="#CFE2F1" keyDir={[-2.8, 5, 5]} light={2.1}><Wall c="#BBD5E8" /><RBox at={[0, -0.05, 0]} size={[12, 0.1, 6]} r={0.02} mat={clay("#F3F7FB", { rough: 0.95 })} />{[-1.3, 1.35].map((x) => <group key={x} position={[x, 0, -0.9]}><Seg a={[0, 0, 0]} b={[0, 0.4, 0]} r={0.06} mat={clay("#7B5A40")} />{[0, 1, 2].map((i) => <Lathe key={i} name="hwfir" at={[0, 0.3 + i * 0.42, 0]} scale={[1 - i * 0.22, 1, 1 - i * 0.22]} pts={[[0, 0.62], [0.52, 0], [0, 0.05]]} mat={clay(i % 2 ? "#6E9E86" : "#5F9079", { rough: 1 })} />)}</group>)}
      <Kid t={t} k={k} warm={w} smile={clo ? 0.9 : lerp(0.1, 0.9, w)} /><Flakes t={t} box={[[-1.6, 0, -0.8], [1.6, 2.6, 0.9]]} n={70} r={0.016} /></Studio>
  );
};

// ---------------------------------------------------------------- on the table: pad and thermometer
const LO = 0, HI = 70, GH = 1.15, GAT: V3 = [0.72, 0.42, 0.05];
const Bench: Shot = ({ t, T }) => {
  const hot = t >= T.hea.start - 0.1, k = hot ? 1.1 : 0, V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.35, yaw: 0.14, pitch: 0.08 }, { at: T.ins.start, dur: 8, c: [0, 1.0, 0], h: 2.2, yaw: -0.04, pitch: 0.08 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.6} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#D2E4F1" /><RBox at={[0, 0.2, 0.05]} size={[2.2, 0.4, 0.8]} r={0.04} mat={clay("#D9B48A", { rough: 0.8 })} /><Pad at={[-0.3, 0.98, 0.05]} s={1.05} k={k} rot={[-0.1, 0.1, 0]} /><Gauge at={GAT} lo={LO} hi={HI} v={20} h={GH} step={10} s={1.1} color={HEATC} />
        <RBox at={[GAT[0] - 0.02, gaugeY(GAT, LO, HI, GH, 58, 1.1), 0.09]} size={[0.3, 0.014, 0.02]} r={0.004} mat={clay("#D7263D")} /></Studio>
      <Tag p={[GAT[0], gaugeY(GAT, LO, HI, GH, 58, 1.1), 0.1]} view={V} dx={-128} on={Math.min(1.05, pop(t, T.d58))} bg="#F6CFCB" size={40}>58°</Tag><Tag p={[GAT[0], gaugeY(GAT, LO, HI, GH, 20, 1.1), 0.1]} view={V} dx={-128} on={ramp(t, T.d58 + 1, 0.3)} size={40}>20°</Tag><Tag p={[-0.3, 1.45, 0]} view={V} dy={-20} on={Math.min(1.05, pop(t, T.liq))} bg="#D3E9F6" size={44}>դեռ հեղուկ է</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the particles: a jumble, one place empty; later the lattice, each piece giving off its heat
const NX = 9, NY = 7, LAT = Array.from({ length: NX * NY }, (_, i) => ({ g: [((i % NX) - 4) * 0.24, (Math.floor(i / NX) - 3) * 0.2, 0] as V3, r: [rnd(`px${i}`, -1.0, 1.0), rnd(`py${i}`, -0.66, 0.66), rnd(`pz${i}`, -0.12, 0.16)] as V3, d: Math.hypot((i % NX) - 4, Math.floor(i / NX) - 3) }));
const Parts: Shot = ({ t, T }) => {
  const hot = t >= T.hea.start - 0.1, wave = hot ? (t - T.gives + 0.6) * 2.6 : -1, V = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.2, yaw: 0.16, pitch: 0.06 }, { at: T.wai.start, dur: 9, c: [0, 1.05, 0], h: 2.05, yaw: -0.05, pitch: 0.06 }, { at: T.hea.start, dur: 10, c: [0, 1.0, 0], h: 2.3, yaw: 0.06, pitch: 0.06 }]), th = hot ? lerp(20, 54, smooth((t - T.gives) / Math.max(1.2, T.d50 - T.gives + 0.4))) - 9 * smooth((t - T.d50 - 1.3) / 2.5) : 20; // up, a flat stretch, then slowly down
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.4} floor={false} bg={hot ? "#FBEBDD" : "#DDEFF8"} keyDir={[-2.4, 4, 5]} light={2.2}><RBox at={[0, 1, -1]} size={[12, 8, 0.1]} r={0.01} mat={clay(hot ? "#F5DCC6" : "#CBE4F1", { rough: 0.95 })} />
        <group position={[hot ? -0.18 : 0, 1.05, 0]}>{LAT.map((p, i) => { const k = hot ? smooth((wave - p.d) / 0.7) : 0, j = 1 - k, q: V3 = [p.r[0] + 0.05 * Math.sin(t * 3.1 + i), p.r[1] + 0.05 * Math.cos(t * 2.7 + i * 2), p.r[2]], at = mix3(q, p.g, k), fl = hot ? clamp01(1 - Math.abs(wave - p.d - 0.9) / 0.8) : 0; return i === 31 && !hot ? null : <group key={i} position={at} rotation={[0, 0, j * (i + t * 0.8)]}><RBox at={[0, 0, 0]} size={[0.13, 0.11, 0.11]} r={0.03} mat={gloss(k > 0.5 ? "#FFFFFF" : "#7CC3E8", { emissive: HEATC, glow: Math.round(fl * 8) / 10 })} /><Ball at={[0.085, 0.03, 0]} r={0.034} mat={gloss("#3E7BD6")} />{fl > 0.1 ? [0, 1, 2].map((m) => <Ball key={m} at={[(0.12 + 0.3 * (wave - p.d - 0.4)) * Math.cos(m * 2.1 + i), (0.12 + 0.3 * (wave - p.d - 0.4)) * Math.sin(m * 2.1 + i), 0.1]} r={0.022 * fl} mat={clay(HEATC, { emissive: HEATC, glow: 0.9 })} shadow={false} />) : null}</group>; })}
          {!hot && t > T.first - 0.2 ? <group>{Array.from({ length: 12 }, (_, i) => <Ball key={i} at={[0.17 * Math.cos(i * 0.5236 + t * 0.5), 0.17 * Math.sin(i * 0.5236 + t * 0.5), 0.25]} r={0.017} mat={clay("#D7263D", { emissive: "#D7263D", glow: 0.5 })} shadow={false} />)}</group> : null}</group>
        {hot ? <Gauge at={[1.04, 0.42, 0.1]} lo={LO} hi={HI} v={th} h={GH} step={10} s={1.0} color={HEATC} /> : null}</Studio>
      <Tag x={540} y={250} on={hot ? 0 : Math.min(1.05, pop(t, T.none)) * (1 - ramp(t, T.two - 0.4, 0.2))} bg="#F6CFCB" size={48}>առաջինը չկա</Tag><Tag x={540} y={250} on={hot ? 0 : Math.min(1.05, pop(t, T.two))} bg="#FFD43B" size={52}>2 տարուց ավելի</Tag>
      <Tag x={540} y={250} on={hot ? Math.min(1.05, pop(t, T.d50)) : 0} bg="#FBDDB8" size={52}>50°-ից մի քիչ ավելի</Tag><Tag x={440} y={250} on={hot ? ramp(t, T.gives, 0.3) * (1 - ramp(t, T.d50 - 0.4, 0.2)) : 0} bg="#FBDDB8" size={48}>հետ է տալիս</Tag>
    </>
  );
};
const Click: Shot = ({ t, T }) => {
  const big = t < T.all - 0.3, b = Math.sin(clamp01((t - T.out + 0.5) / 0.3) * Math.PI / 2), V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 1.9, yaw: 0.12, pitch: 0.1 }, { at: T.cli.start, dur: 9, c: [0, 1.0, 0], h: 1.75, yaw: -0.05, pitch: 0.1 }]), z = smooth((t - T.hid + 0.5) / 0.6), n = clamp01((t - T.out + 0.3) / 1.2);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.4} floor={false} bg="#E9E3F2" keyDir={[-2.4, 4, 5]} light={2.3}><RBox at={[0, 1, -1]} size={[12, 8, 0.1]} r={0.01} mat={clay("#DAD0E8", { rough: 0.95 })} />
        {big ? <><group position={[-0.32, 1.02, 0]} rotation={[0.2, 0.25, 0]}><Lathe name={`hwdome${b > 0.5 ? 1 : 0}`} at={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} pts={b > 0.5 ? [[0, -0.07], [0.25, -0.045], [0.46, 0], [0.47, 0.02], [0.25, -0.025], [0, -0.05]] : [[0, 0.07], [0.25, 0.045], [0.46, 0], [0.47, 0.02], [0.25, 0.065], [0, 0.09]]} mat={metal("#C3C9D2")} />{Array.from({ length: 14 }, (_, i) => { const a = i * 0.4488; return <Seg key={i} a={[0.32 * Math.cos(a), 0.32 * Math.sin(a), b > 0.5 ? -0.01 : 0.06]} b={[0.42 * Math.cos(a + 0.12), 0.42 * Math.sin(a + 0.12), b > 0.5 ? 0.02 : 0.045]} r={0.009} mat={clay("#4A4452")} shadow={false} />; })}</group>
          {z > 0.02 ? <group position={[0.42, 1.12, 0.5]} scale={z}><mesh material={gloss("#3B3642")}><torusGeometry args={[0.42, 0.035, 14, 60]} /></mesh><mesh position={[0, 0, -0.03]} material={clay("#BFE3F4", { rough: 0.6 })}><circleGeometry args={[0.41, 56]} /></mesh>{[-1, 1].map((s) => <RBox key={s} at={[s * (0.19 + 0.05 * b), 0, 0]} size={[0.3, 0.5, 0.05]} r={0.03} rot={[0, 0, s * 0.06 * b]} mat={metal("#AEB6C2")} />)}{Array.from({ length: 9 }, (_, i) => { const o = smooth((n - i * 0.06) / 0.5); return <RBox key={i} at={[rnd(`cx${i}`, -0.02, 0.02) + o * rnd(`ox${i}`, -0.25, 0.25), -0.2 + i * 0.05 + o * rnd(`oy${i}`, 0.05, 0.3), 0.01 + 0.08 * o]} size={[0.035, 0.035, 0.03]} r={0.006} rot={[0, 0, i + o * 2]} mat={gloss("#FFFFFF", { emissive: "#FFFFFF", glow: 0.25 })} />; })}</group> : null}</> : <Pad at={[0, 1.02, 0.05]} s={1.35} k={lerp(0.05, 1.1, clamp01((t - T.all + 0.3) / 2.2))} bend={1} rot={[-0.08, 0.06, 0]} />}</Studio>
      <Tag x={862} y={1010} on={big && z > 0.8 ? 1 : 0} size={34}>շատ մեծացված</Tag><Tag x={540} y={250} on={big ? Math.min(1.05, pop(t, T.out)) : 0} bg="#FFFFFF" size={50}>բյուրեղիկներ</Tag>
    </>
  );
};
const Pan: Shot = ({ t, T }) => {
  const m = smooth((t - T.pan - 0.6) / Math.max(1.4, T.clear - T.pan)), V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.2, yaw: 0.14, pitch: 0.72 }, { at: T.aga.start, dur: 8, c: [0, 0.9, 0], h: 2.05, yaw: -0.05, pitch: 0.7 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.6} bg="#F6E4CF" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#EBD3B8" /><RBox at={[0, 0.2, 0]} size={[2.2, 0.4, 1.3]} r={0.04} mat={clay("#6B6474", { rough: 0.5 })} />{Array.from({ length: 16 }, (_, i) => <Ball key={i} at={[0.42 * Math.cos(i * 0.3927), 0.43, 0.42 * Math.sin(i * 0.3927)]} r={[0.035, 0.05 + 0.012 * Math.sin(t * 14 + i), 0.035]} mat={clay("#4A90E2", { emissive: "#3E7BFF", glow: 0.9, opacity: 0.8 })} shadow={false} />)}
        <Lathe name="hwpan" at={[0, 0.5, 0]} pts={[[0, 0], [0.78, 0], [0.8, 0.02], [0.8, 0.22], [0.77, 0.22], [0.77, 0.03], [0, 0.03]]} mat={metal("#9AA3B0")} /><Seg a={[0.78, 0.68, 0]} b={[1.3, 0.74, 0.1]} r={0.045} mat={clay("#3B3642")} /><mesh position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#8FD0F0", { opacity: 0.5, rough: 0.05, coat: 1 })}><circleGeometry args={[0.77, 60]} /></mesh>
        <RBox at={[0, 0.545, 0]} size={[1.0, 0.02, 0.8]} r={0.008} mat={clay("#F4D7D7", { rough: 0.95 })} /><Pad at={[0, 0.61, 0.02]} s={0.92} k={1.1 * (1 - m)} rot={[-Math.PI / 2, 0, 0]} />
        {Array.from({ length: 34 }, (_, i) => { const q = (t * 1.3 + rnd(`bq${i}`)) % 1; return <Ball key={i} at={[rnd(`bx${i}`, -0.62, 0.62), 0.56 + 0.13 * q, rnd(`bz${i}`, -0.42, 0.5)]} r={0.012 + 0.026 * q} mat={clay("#FFFFFF", { opacity: 0.6, rough: 0.1 })} shadow={false} />; })}{[0, 1, 2, 3].map((i) => { const q = (t * 0.4 + i / 4) % 1; return <Tube key={i} name={`hwv${i}`} pts={[[-0.45 + i * 0.3, 0.75, 0], [-0.38 + i * 0.3, 0.98, 0], [-0.5 + i * 0.3, 1.2, 0], [-0.42 + i * 0.3, 1.45, 0]]} from={Math.max(0, q - 0.4)} to={Math.min(1, q + 0.25)} r={0.028} mat={clay("#FFFFFF", { opacity: 0.45, rough: 1 })} shadow={false} />; })}</Studio>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.clear))} bg="#D3E9F6" size={50}>լրիվ թափանցիկ</Tag>
    </>
  );
};
const TWIG: V3[] = [[-1.3, 0.75, 0], [-0.6, 0.95, 0.05], [0.1, 0.98, 0], [0.7, 1.16, 0.05], [1.3, 1.2, 0]];
const Orchard: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.1, yaw: 0.14, pitch: 0.04 }, { at: T.orc.start, dur: 11, c: [0, 1.0, 0], h: 1.9, yaw: -0.06, pitch: 0.04 }]), sp = ramp(t, T.spray - 0.4, 0.6), ice = smooth((t - T.spray) / 2.2), g = ramp(t, T.give2, 0.6), F: V3[] = [[-0.75, 1.06, 0.1], [-0.2, 1.12, 0.12], [0.32, 1.16, 0.1], [0.86, 1.32, 0.1], [0.05, 0.84, 0.1], [-0.5, 0.78, 0.12]];
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.6} floor={false} bg="#1D2747" light={1.5} ambient={0.75} keyColor="#CFE0FF" keyDir={[-2.4, 4, 4]} fog={[5, 14]} fogColor="#1D2747"><RBox at={[0, 1, -3]} size={[16, 9, 0.1]} r={0.01} mat={clay("#24305A", { rough: 1 })} />{Array.from({ length: 26 }, (_, i) => <Ball key={i} at={[rnd(`st${i}`, -3, 3), rnd(`su${i}`, 1.4, 3.4), -2.9]} r={0.014} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} />)}
        <Tube name="hwtwig" pts={TWIG} r={0.05} mat={clay("#6B4A35", { rough: 0.9 })} />{F.map((p, i) => <React.Fragment key={i}><Seg a={[p[0], p[1] + (i > 3 ? 0.12 : -0.1), p[2] - 0.08]} b={p} r={0.014} mat={clay("#6B4A35")} /><group position={p} scale={1.1}>{[0, 1, 2, 3, 4].map((j) => <Ball key={j} at={[0.075 * Math.cos(j * 1.2566 + i), 0.075 * Math.sin(j * 1.2566 + i), 0.01]} r={[0.058, 0.058, 0.02]} mat={clay("#FBD9E4", { rough: 0.7, emissive: "#F2A25A", glow: 0.25 * g })} />)}<Ball at={[0, 0, 0.03]} r={0.03} mat={clay("#F2C230")} /></group>
          {ice > 0.03 ? <><Ball at={p} r={[0.19 * ice, 0.18 * ice, 0.13 * ice]} mat={clay("#CFEFFF", { opacity: 0.32, rough: 0.03, coat: 1, env: 1.8 })} shadow={false} /><Seg a={[p[0], p[1] - 0.14, p[2]]} b={[p[0], p[1] - 0.14 - 0.2 * ice, p[2]]} r={0.03} r2={0.005} mat={clay("#DDF4FF", { opacity: 0.6, rough: 0.03, coat: 1 })} />{((t * 0.9 + i * 0.3) % 1) < 0.8 ? <Ball at={[p[0], p[1] - 0.36 - 0.9 * Math.pow((t * 0.9 + i * 0.3) % 1, 2), p[2]]} r={0.016} mat={gloss("#9AD8FA")} shadow={false} /> : null}</> : null}</React.Fragment>)}
        {sp > 0.05 ? <Copies geo={keep("hwdrop", () => new THREE.SphereGeometry(1, 8, 6))} mat={clay("#BFE8FF", { rough: 0.1, emissive: "#9AD8FA", glow: 0.35 })} shadow={false} items={Array.from({ length: 170 }, (_, i) => { const q = (t * 1.1 + rnd(`dq${i}`)) % 1, x = rnd(`dx${i}`, -1.5, 1.5); return { p: [x + 0.25 * q, 2.2 - 2.2 * q * q - 0.1 * q, rnd(`dz${i}`, -0.6, 0.6)] as V3, s: [0.008, 0.02, 0.008].map((v) => v * sp) as V3, c: "#BFE8FF" }; })} /> : null}</Studio>
      <Tag x={540} y={250} on={Math.min(1.05, pop(t, T.give2))} bg="#FBDDB8" size={46}>սառչելիս տաքություն է տալիս</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Yard], [T.ins.start - 0.05, Bench], [T.wai.start - 0.05, Parts], [T.cli.start - 0.05, Click], [T.hea.start - 0.05, Parts], [T.aga.start - 0.05, Pan], [T.orc.start - 0.05, Orchard], [T.clo.start - 0.05, Yard]], "Պնդանում է|ու տաքանում", "Բյուրեղանալիս|ջերմություն է տալիս", { size: 84, dip: "#E6F0F7" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.click0, name: "pop" }, { t: T.solid, name: "swish" }, { t: T.warm, name: "chime" }, { t: T.d58, name: "pluck1" }, { t: T.liq, name: "pluck2" }, { t: T.none, name: "thud" }, { t: T.two, name: "pop" }, { t: T.out, name: "pop" }, { t: T.all, name: "whoosh" }, { t: T.gives, name: "swish" }, { t: T.d50, name: "ding" }, { t: T.clear, name: "pluck3" }, { t: T.spray, name: "swish" }, { t: T.give2, name: "pop" }, { t: T.last0, name: "chime" }];
};
export const HAND_WARMER: StudioDef = { id: "HandWarmer3D", short: "hand_warmer", page: ["#CFE2F1", "#F3F7FB"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
