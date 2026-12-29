// headphone_knots: the loose end ties the knot (03_shorts/headphone_knots: script, FACTS.md). 3D studio (DECISIONS #77).
// The curve is the paper's own fit, P = 0.55 / (1 + (L / 1.04 m)^-2.9), zero below 46 cm; the knot is a true trefoil (3 crossings, over and under in turn); the box turns about a level axis, one turn a second.
// Colours: white = the string, red = its loose end, orange = what the study counted.
import React from "react";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/headphone_knots.json";
import type { V3 } from "./kit3";
import { clamp01 } from "./kit3";
import { Ball, INKY, RBox, Seg, Studio, Tag, Toy, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  pull: S.at("hook", "հանում"), who: S.at("hook", "Ո՞վ"),
  box: S.beat("box"), drop: S.at("box", "գցեցին"), spin: S.at("box", "պտտեցին"), n: S.at("box", "3415"),
  cur: S.beat("curve"), s46: S.at("curve", "46"), s15: S.at("curve", "մեկուկես"), half: S.at("curve", "կես"),
  how: S.beat("how"), under: S.at("how", "տակով"), over: S.at("how", "վրայով"), knot: S.at("how", "հանգույց"),
  end0: S.beat("end").start, self: S.at("end", "անցնել"), tip: S.at("end", "ծայրից"),
  chg: S.beat("change"), soft: S.at("change", "Բարակ"), stiff: S.at("change", "հաստ"), long: S.at("change", "Երկար"),
  hel: S.beat("help"), join: S.at("help", "միացրեց"), two: S.at("help", "երկու", 1),
  clo: S.beat("closing"), clip: S.at("closing", "Ծայրերն"),
  hookEnd: S.beat("box").start, last: S.beat("closing").start + 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#44507A", tee: true }, ROPE = "#F7F3EA", TIP = "#D7263D", CNT = "#F2913A";
const P = (L: number) => (L < 0.46 ? 0 : 0.55 / (1 + Math.pow(L / 1.04, -2.9)));

const Wall: React.FC<{ c: string }> = ({ c }) => <RBox at={[0, 1.8, -1.2]} size={[10, 5.6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} />;
// wired headphones: a plug, a fork, two earpieces. `mess` = the ball of cable
const Bud: React.FC<{ at: V3; rot?: V3 }> = ({ at, rot }) => <group position={at} rotation={rot}><Ball at={[0, 0, 0]} r={[0.034, 0.034, 0.024]} mat={gloss("#F4F1EC")} /><Ball at={[0, 0, 0.022]} r={0.02} mat={clay("#3B3642")} /><Seg a={[0, -0.02, 0]} b={[0, -0.09, 0]} r={0.011} mat={gloss("#F4F1EC")} /></group>;
const Plug: React.FC<{ at: V3; rot?: V3 }> = ({ at, rot }) => <group position={at} rotation={rot}><Seg a={[0, 0.06, 0]} b={[0, 0, 0]} r={0.016} mat={gloss("#F4F1EC")} /><Seg a={[0, 0, 0]} b={[0, -0.06, 0]} r={0.008} mat={metal("#E2B12A")} /></group>;
const MESS = Array.from({ length: 34 }, (_, i): V3 => { const a = i * 2.39, r = 0.055 + 0.075 * Math.abs(Math.sin(i * 1.7)); return [Math.cos(a) * r * 1.25, Math.sin(a * 1.31) * r, Math.sin(a) * r * 0.75]; });
const Tangle: React.FC<{ at: V3; s?: number; sway: number }> = ({ at, s = 1, sway }) => (
  <group position={at} scale={s} rotation={[0, 0.3, sway]}><Tube name="hkmess" pts={MESS} r={0.0105} mat={gloss("#F4F1EC")} />
    <Tube name="hkm1" pts={[MESS[3], [0.06, -0.16, 0.06], [0.1, -0.3, 0.05]]} r={0.0085} mat={gloss("#F4F1EC")} /><Tube name="hkm2" pts={[MESS[8], [-0.06, -0.14, 0.07], [-0.09, -0.22, 0.06]]} r={0.0085} mat={gloss("#F4F1EC")} /><Tube name="hkm3" pts={[MESS[14], [0.0, -0.2, 0.09], [0.01, -0.4, 0.07]]} r={0.0095} mat={gloss("#F4F1EC")} />
    <Bud at={[0.1, -0.29, 0.05]} rot={[0.3, 0.4, 2.9]} /><Bud at={[-0.09, -0.21, 0.06]} rot={[0.3, -0.4, -2.9]} /><Plug at={[0.01, -0.45, 0.07]} /></group>
);
const Boy: Shot = ({ t, T }) => {
  const c = t > T.hel.start, k = c ? smooth((t - T.clip) / 0.8) : 0, V = shotAt(t, [{ at: 0, c: [0, 1.06, 0], h: 2.2, yaw: 0.05, pitch: 0.05 }, { at: 0.01, dur: 5, c: [0, 1.08, 0], h: 2.1, yaw: -0.05, pitch: 0.05 }, { at: T.clo.start - 0.2, c: [0, 1.05, 0], h: 2.35, yaw: -0.06, pitch: 0.05 }, { at: T.clo.start, dur: 7, c: [0, 1.05, 0], h: 2.2, yaw: 0.06, pitch: 0.05 }]);
  const y = 0.98 + 0.02 * Math.sin(t * 2.4), hy = lerp(y + 0.12, 0.95, k);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.6} bg="#DDEBE3" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#C9DFD3" />
        <Toy at={[0, 0, 0]} yaw={0} look={HERO} pose={{ lean: 0.06, arms: [{ to: c ? [lerp(-0.2, -0.05, k), hy, 0.36] : [-0.3, 0.66, 0.16], pole: [-1, -0.6, 0] }, { to: [c ? lerp(0.24, 0.05, k) : 0.08, hy, 0.38], pole: [1, -0.6, 0] }], face: { eyes: 1.1, brow: c ? 0.4 : 0.9, smile: c ? 0.7 : -0.3, look: [0.1, -0.5] } }} />
        {!c ? <Tangle at={[0.06, y - 0.04, 0.5]} s={1.75} sway={0.12 * Math.sin(t * 2.1)} /> : <><Tube name="hkloop" pts={[[-0.05, 0.93, 0.42], [-0.22, 0.72, 0.42], [-0.14, 0.5, 0.42], [0.1, 0.5, 0.43], [0.2, 0.72, 0.42], [0.05, 0.93, 0.42]]} r={0.01} mat={gloss("#F4F1EC", { })} />
          <Bud at={[lerp(-0.2, -0.06, k), hy + 0.05, 0.43]} /><Bud at={[lerp(-0.14, -0.01, k), hy + 0.05, 0.45]} /><Plug at={[lerp(0.24, 0.05, k), hy + 0.05, 0.43]} rot={[0, 0, Math.PI * k]} />{k > 0.8 ? <RBox at={[0.01, hy + 0.02, 0.47]} size={[0.16, 0.05, 0.04]} r={0.018} mat={gloss(TIP)} /> : null}</>}
      </Studio>
      <Tag p={[0.1, 1.5, 0]} view={V} dx={250} on={c ? 0 : 1 * ramp(t, T.who, 0.25)} bg="#FFD43B" size={80}>?</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the box and the string in it
const COIL = (n: number, R: number, sd: string): V3[] => Array.from({ length: n * 10 + 1 }, (_, i): V3 => { const a = (i / 10) * Math.PI * 2, r = R * (0.86 + rnd(`${sd}${i}`, -0.1, 0.1)); return [Math.cos(a) * r, 0.02 + (i / (n * 10)) * 0.17 + 0.02 * Math.sin(i * 1.3), Math.sin(a) * r * 0.9]; });
const Cube: React.FC<{ at: V3; w?: number; turn: number; loops?: number; id: string; soft?: number; pour?: number; thick?: number }> = ({ at, w = 0.9, turn, loops = 6, id, soft = 0.5, pour = 1, thick = 0.0105 }) => {
  const h = w / 2, tilt = 0.45 * Math.min(1, turn) + 0.28 * soft * Math.sin(turn * Math.PI * 2 + 0.6);
  return (
    <group position={at}>
      <group rotation={[0, 0, -turn * Math.PI * 2]}>
        <RBox at={[0, 0, 0]} size={[w, w, w]} r={0.012} mat={clay("#CFEAFB", { opacity: 0.2, rough: 0.04, coat: 1 })} shadow={false} />
        {[-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [<Seg key={`x${a}${b}`} a={[-h, a * h, b * h]} b={[h, a * h, b * h]} r={0.009} mat={gloss("#8FC4E3")} />, <Seg key={`y${a}${b}`} a={[a * h, -h, b * h]} b={[a * h, h, b * h]} r={0.009} mat={gloss("#8FC4E3")} />, <Seg key={`z${a}${b}`} a={[a * h, b * h, -h]} b={[a * h, b * h, h]} r={0.009} mat={gloss("#8FC4E3")} />]))}
      </group>
      <group rotation={[0, 0, -tilt]} scale={w / 0.9}><group position={[0, lerp(0.75, -0.4, pour), 0]} scale={[1, lerp(3.2, 1, pour), 1]}><Tube name={`hkcoil${id}`} pts={COIL(loops, 0.35, id)} r={thick} mat={clay(ROPE, { rough: 0.7 })} /><Ball at={COIL(loops, 0.35, id)[loops * 10]} r={thick * 2} mat={gloss(TIP)} /></group></group>
    </group>
  );
};
const Box: Shot = ({ t, T }) => {
  const turn = Math.max(0, t - T.drop - 0.7), n = Math.min(3415, Math.round(3415 * Math.pow(clamp01((t - T.spin) / Math.max(0.6, T.n - T.spin + 0.3)), 2.2))), V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.1, yaw: 0.36, pitch: 0.16 }, { at: T.box.start, dur: 8, c: [0, 1.0, 0], h: 1.95, yaw: 0.16, pitch: 0.12 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.6} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#D2E4F1" />
        <Cube at={[0, 1.0, 0]} turn={turn} id="a" pour={smooth((t - T.drop + 0.1) / 0.5)} /><Seg a={[0, 1.0, -0.46]} b={[0, 1.0, -0.9]} r={0.04} mat={metal()} /><RBox at={[0, 0.5, -0.98]} size={[0.44, 1.2, 0.3]} r={0.04} mat={clay("#5B6B8C", { rough: 0.6 })} /></Studio>
      <Tag x={540} y={250} on={ramp(t, T.spin, 0.3)} bg="#FBDDB8" size={56}>{n} փորձ</Tag>
    </>
  );
};
const X = (L: number) => -0.98 + L * 0.33, Y = (p: number) => 0.42 + p * 1.5;
const Curve: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.6, yaw: 0.12, pitch: 0.05 }, { at: T.cur.start, dur: 9, c: [0, 1.0, 0], h: 2.45, yaw: -0.05, pitch: 0.05 }]), g = t < T.s15 ? 0.077 * smooth((t - T.s46) / 0.8) : 0.077 + 0.923 * smooth((t - T.s15) / Math.max(0.8, T.half - T.s15 + 0.4));
  const pts = keep("hkpts", () => Array.from({ length: 79 }, (_, i): V3 => { const L = 6 * (i / 78); return [X(L), Y(P(L)), 0.05]; }));
  // the tube grows by length along the curve: near enough to length of string for a picture; the marks are placed exactly
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#F6ECDD" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#EADBC4" />
        <RBox at={[0, 1.02, -0.06]} size={[2.24, 1.66, 0.06]} r={0.04} mat={clay("#FFFFFF", { rough: 0.8 })} />
        <Seg a={[X(0), Y(0), 0]} b={[X(6), Y(0), 0]} r={0.009} mat={clay("#6B6474")} /><Seg a={[X(0), Y(0), 0]} b={[X(0), Y(0.8), 0]} r={0.009} mat={clay("#6B6474")} />
        {Array.from({ length: 22 }, (_, i) => <Seg key={i} a={[X(i * 0.27), Y(0.5), -0.02]} b={[X(i * 0.27 + 0.14), Y(0.5), -0.02]} r={0.005} mat={clay("#B9B1C2")} shadow={false} />)}
        <Tube name="hkcurve" pts={pts} r={0.02} to={g} mat={gloss(CNT)} />
        <Seg a={[X(0.46), Y(-0.04), 0]} b={[X(0.46), Y(0.04), 0]} r={0.009} mat={clay(TIP)} /><Seg a={[X(1.5), Y(-0.04), 0]} b={[X(1.5), Y(0.04), 0]} r={0.009} mat={clay(TIP)} />
      </Studio>
      <Tag p={[X(0.46), Y(0), 0]} view={V} dy={44} on={Math.min(1.05, pop(t, T.s46))} size={34}>46 սմ</Tag><Tag p={[X(1.5), Y(0), 0]} view={V} dy={44} dx={20} on={Math.min(1.05, pop(t, T.s15))} size={34}>1,5 մ</Tag><Tag p={[X(6), Y(0), 0]} view={V} dy={44} dx={-20} on={ramp(t, T.s15 + 0.8, 0.3)} size={34}>6 մ</Tag>
      <Tag p={[X(4.2), Y(0.5), 0]} view={V} dy={-66} on={Math.min(1.06, pop(t, T.half))} bg="#FBDDB8" size={48}>մոտ կեսը</Tag><Tag p={[X(0), Y(0.8), 0]} view={V} dx={190} dy={-16} on={ramp(t, T.cur.start + 0.3, 0.3)} size={32}>հանգույցի հավանականությունը</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the end weaves; then the same thing pulled out as a trefoil
const ZZ = (x: number) => 0.055 * Math.cos((x / 0.3) * Math.PI); // over at x = 0, ±0.6, under at ±0.3
// the trefoil is cut open at its outermost loop (a = pi), so all three crossings stay; cut near a = 0 only one would be left and the "knot" would fall open
const TREF = (() => { const o: V3[] = []; for (let i = 0; i <= 90; i++) { const a = Math.PI + 0.45 + (i / 90) * (Math.PI * 2 - 0.9); o.push([(Math.sin(a) + 2 * Math.sin(2 * a)) * 0.17, (Math.cos(a) - 2 * Math.cos(2 * a)) * 0.17, -Math.sin(3 * a) * 0.075]); } const a = o[0], b = o[90]; return [[a[0] + 0.16, a[1] - 0.5, a[2]] as V3, [a[0] + 0.06, a[1] - 0.24, a[2]] as V3, ...o, [b[0] - 0.06, b[1] - 0.24, b[2]] as V3, [b[0] - 0.16, b[1] - 0.5, b[2]] as V3]; })();
const Weave: Shot = ({ t, T }) => {
  const kn = smooth((t - T.knot + 0.35) / 0.5), V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 1.9, yaw: 0.3, pitch: 0.22 }, { at: T.how.start, dur: 9, c: [0, 1.0, 0], h: 1.75, yaw: -0.18, pitch: 0.16 }]);
  const g = clamp01((t - T.how.start - 1.6) / Math.max(1, T.over - T.how.start - 1.0)), pts = keep("hkweave", () => Array.from({ length: 61 }, (_, i): V3 => { const x = -0.95 + i * 0.0317; return [x, 1.0 + 0.05 * Math.sin(x * 3), Math.abs(x) > 0.75 ? 0.055 : ZZ(x)]; })), x = pts[Math.min(60, Math.round(g * 60))];
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.4} floor={false} bg="#E9E3F2" keyDir={[-2.4, 4, 5]} light={2.3}>
        {kn < 0.98 ? <group scale={1 - 0.98 * kn} position={[0, 1.0 * 0.98 * kn, 0]}>{[-0.6, -0.3, 0, 0.3, 0.6].map((s, i) => <Tube key={s} name={`hks${i}`} pts={[[s - 0.05, 0.1, 0], [s + 0.02, 0.6, 0], [s, 1.0, 0], [s - 0.02, 1.4, 0], [s + 0.05, 1.9, 0]]} r={0.042} mat={clay(ROPE, { rough: 0.7 })} />)}
          <Tube name="hkw" pts={pts} r={0.036} to={Math.max(0.02, g)} mat={clay("#F3B6AE", { rough: 0.6 })} /><Ball at={x} r={0.058} mat={gloss(TIP)} /></group> : null}
        {kn > 0.02 ? <group position={[0, 1.12, 0]} scale={kn} rotation={[0, 0.25 * Math.sin(t * 1.4), 0]}><Tube name="hktref" pts={TREF} r={0.042} mat={clay(ROPE, { rough: 0.7 })} /><Ball at={TREF[TREF.length - 1]} r={0.055} mat={gloss(TIP)} /></group> : null}
      </Studio>
      <Tag x={540} y={250} on={kn > 0.5 ? 0 : t > T.over - 0.1 ? 1 : ramp(t, T.under - 0.1, 0.25)} bg="#F6CFCB" size={52}>{t > T.over - 0.1 ? "մյուսի վրայով" : "մեկի տակով"}</Tag><Tag x={540} y={250} on={Math.min(1.06, pop(t, T.knot))} bg="#FFD43B" size={56}>հանգույց</Tag>
    </>
  );
};
const Press: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 1.8, yaw: 0.3, pitch: 0.1 }, { at: T.end0, dur: 6, c: [0, 1.0, 0], h: 1.65, yaw: 0.1, pitch: 0.1 }]), hit = 0.085 + 0.16 * Math.abs(Math.cos((t - T.end0) * 2.6)) * (1 - ramp(t, T.tip - 0.2, 0.3)), e = ramp(t, T.tip - 0.1, 0.35);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2.4} floor={false} bg="#E9E3F2" keyDir={[-2.4, 4, 5]} light={2.3}>
        <Seg a={[-0.95, 0.92, 0]} b={[0.95, 1.08, 0]} r={0.045} mat={clay(ROPE, { rough: 0.7 })} /><Seg a={[-0.1, 0.15, hit]} b={[0.1, 1.6, hit]} r={0.045} mat={clay("#DCE7F3", { rough: 0.7 })} />
        <Ball at={[0.1, 1.6, hit]} r={0.052 + 0.045 * e * (1 + 0.15 * Math.sin(t * 7))} mat={gloss(TIP, { emissive: TIP, glow: 0.3 * e })} />
      </Studio>
      <Tag p={[0, 1.0, 0.1]} view={V} dx={230} dy={90} on={Math.min(1.05, pop(t, T.self)) * (1 - ramp(t, T.tip - 0.3, 0.2))} bg="#D9D5DE" size={46}>միջով չի անցնի</Tag><Tag p={[0.1, 1.6, 0]} view={V} dx={210} on={Math.min(1.06, pop(t, T.tip))} bg="#F6CFCB" size={50}>ծայրը</Tag>
    </>
  );
};

// ---------------------------------------------------------------- bars
const Col: React.FC<{ x: number; v: number; k: number; c: string }> = ({ x, v, k, c }) => { const h = Math.max(0.01, v * 0.0135 * k); return <RBox at={[x, h / 2, 0.1]} size={[0.4, h, 0.34]} r={Math.min(0.03, h / 3)} mat={clay(c, { rough: 0.55 })} />; };
const Three: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.7, yaw: 0.1, pitch: 0.08 }, { at: T.chg.start, dur: 8, c: [0, 0.98, 0], h: 2.5, yaw: -0.05, pitch: 0.08 }]), D: [number, number, string, string, number, number][] = [[-0.75, 65, "բարակ, փափուկ", "#F2913A", T.soft, 1], [0, 50, "սովորական", "#F2B66A", T.soft + 0.5, 0.5], [0.75, 20, "հաստ, կոշտ", "#C98A4A", T.stiff, 0.1]];
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#D2E4F1" />{D.map(([x, v, , c, at, s], i) => <React.Fragment key={x}><Col x={x} v={v} k={smooth((t - at) / 0.6)} c={c} /><Cube at={[x, v * 0.0135 * smooth((t - at) / 0.6) + 0.42, 0.1]} w={0.4} turn={Math.max(0, t - T.chg.start)} id={`t${i}`} loops={[7, 6, 4][i]} soft={s} thick={[0.0056, 0.0105, 0.0262][i]} /></React.Fragment>)}</Studio>
      {D.map(([x, v, s, , at]) => <React.Fragment key={x}><Tag p={[x, v * 0.0068, 0.3]} view={V} on={Math.min(1.06, pop(t, at + 0.2))} bg="#FFFFFF" size={46}>{v}%</Tag><Tag p={[x, 0, 0.3]} view={V} dy={42} on={1} size={28}>{s}</Tag></React.Fragment>)}
    </>
  );
};
const Loop: Shot = ({ t, T }) => {
  const j = smooth((t - T.join + 0.2) / 0.5), V = shotAt(t, [{ at: 0, c: [0, 0.82, 0], h: 2.6, yaw: -0.1, pitch: 0.08 }, { at: T.hel.start, dur: 8, c: [0, 0.78, 0], h: 2.4, yaw: 0.05, pitch: 0.08 }]);
  const open: V3[] = [[-0.3, 0, 0], [-0.1, 0.22, 0], [0.12, -0.04, 0.02], [0.3, 0.16, 0]], ring = (n: number): V3[] => Array.from({ length: 25 }, (_, i): V3 => { const a = -1.4 + (i / 24) * n; return [0.27 * Math.cos(a), 0.12 + 0.2 * Math.sin(a), 0]; });
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={3} bg="#F6ECDD" keyDir={[-2.8, 5, 5]} light={2.3}><Wall c="#EADBC4" /><Col x={-0.5} v={79} k={smooth((t - T.join) / 0.6)} c={CNT} /><Col x={0.5} v={35} k={smooth((t - T.join - 0.2) / 0.6)} c="#3FA45B" />
        <group position={[-0.5, 1.22 * smooth((t - T.join) / 0.6) + 0.1, 0.1]}><Tube name="hkopen" pts={open} r={0.02} mat={clay(ROPE, { rough: 0.7 })} /><Ball at={open[0]} r={0.032} mat={gloss(TIP)} /><Ball at={open[3]} r={0.032} mat={gloss(TIP)} /></group>
        <group position={[0.5, 0.62 * smooth((t - T.join) / 0.6) + 0.1, 0.1]}><Tube name="hkring" pts={ring(6.2)} r={0.02} mat={clay(ROPE, { rough: 0.7 })} />{j > 0.05 ? <RBox at={[0.045, -0.08, 0.01]} size={[0.13 * j, 0.07 * j, 0.07 * j]} r={0.015} mat={gloss(TIP)} /> : null}</group></Studio>
      <Tag p={[-0.5, 0.5, 0.3]} view={V} on={Math.min(1.06, pop(t, T.join + 0.3))} bg="#FFFFFF" size={46}>≈ 79%</Tag><Tag p={[0.5, 0.22, 0.3]} view={V} on={Math.min(1.06, pop(t, T.two))} bg="#FFFFFF" size={46}>≈ 35%</Tag>
      <Tag p={[-0.5, 0, 0.3]} view={V} dy={42} on={1} size={34}>ազատ ծայրեր</Tag><Tag p={[0.5, 0, 0.3]} view={V} dy={42} on={1} size={34}>միացված</Tag><Tag x={540} y={250} on={ramp(t, T.join + 0.4, 0.3)} size={38}>2 մետրանոց պարան</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Boy], [T.box.start - 0.05, Box], [T.cur.start - 0.05, Curve], [T.how.start - 0.05, Weave], [T.end0 - 0.05, Press], [T.chg.start - 0.05, Three], [T.hel.start - 0.05, Loop], [T.clo.start - 0.05, Boy]], "Ո՞վ է կապում|ականջակալներդ", "Ոչ ոք չի կապում,|ծայրն է հյուսում");
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.pull, name: "swish" }, { t: T.who, name: "pop" }, { t: T.drop, name: "thud" }, { t: T.n, name: "ding" }, { t: T.s46, name: "pluck1" }, { t: T.half, name: "ding" }, { t: T.under, name: "swish" }, { t: T.over, name: "swish" }, { t: T.knot, name: "chime" }, { t: T.self, name: "thud" }, { t: T.tip, name: "pop" }, { t: T.soft + 0.2, name: "pluck1" }, { t: T.stiff + 0.2, name: "pluck2" }, { t: T.join, name: "pop" }, { t: T.clip + 0.6, name: "ding" }];
};
export const HEADPHONE_KNOTS: StudioDef = { id: "HeadphoneKnots3D", short: "headphone_knots", page: ["#DDEBE3", "#F6E9D9"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
