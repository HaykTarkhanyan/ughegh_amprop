// bank_card: the terminal feeds the card through the air (03_shorts/bank_card: script, FACTS.md). 3D studio (DECISIONS #77).
// Colours: turquoise lines = the terminal's field, yellow sparks = the current it makes, copper = the coil, violet = the card's answer. The terminal and the card are invented, no bank's logo.
import React from "react";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/bank_card.json";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Puff, RBox, Seg, Studio, Tag, Toy, Tube, clay, fade, gloss, metal, shotAt } from "./studio";
import type { View } from "./studio";
import { smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Words } from "./parts/paint";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  who: S.at("hook", "Բա"), near0: S.at("hook", "մոտեցնում"),
  ins: S.beat("inside"), wire: S.at("inside", "մետաղալար"), turns: S.at("inside", "մի", 0), chip: S.at("inside", "Չիպը"),
  fie: S.beat("field"), n13: S.at("field", "13"), cur: S.at("field", "հոսանք"), wake: S.at("field", "արթնանում"),
  ans: S.beat("answer"), strong: S.at("answer", "ուժեղ"), feels: S.at("answer", "զգում"),
  nea: S.beat("near"), weak: S.at("near", "թուլանում"), cm: S.at("near", "սանտիմետր"),
  cod: S.beat("code"), fresh: S.at("code", "նոր"), old: S.at("code", "Նույն"),
  eag: S.beat("eagle"), gift: S.at("eagle", "զինանշան"), bug: S.at("eagle", "գաղտնալսող"), radio: S.at("eagle", "ռադիոալիքով"), seven: S.at("eagle", "յոթ"),
  clo: S.beat("closing"), wakes: S.at("closing", "Արթնանում"),
  hookEnd: S.beat("inside").start, last: S.beat("closing").start, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const FIELD = "#2CC9BC", COP = "#D98A4E", SPARK = "#FFE14A", ANS = "#8A5CF0", CW = 0.86, CH = 0.54;

const coil = (gap = 1): V3[] => { const p: V3[] = []; for (let k = 0; k < 4; k++) { const w = CW / 2 - 0.045 - k * 0.022 * gap, h = CH / 2 - 0.045 - k * 0.022 * gap, w2 = w - 0.022 * gap, h2 = h - 0.0; p.push([-w, -h, 0], [w, -h, 0], [w, h2, 0], [-w2, h2, 0]); } return p; };
const COIL = coil(), alongCoil = (u: number): V3 => { const n = COIL.length - 1, q = (((u % 1) + 1) % 1) * n, i = Math.floor(q); return mix3(COIL[i], COIL[Math.min(n, i + 1)], q - i); };
// the card, its middle at the origin, facing +z; awake 0..1 opens the eyes; `clear` shows the coil through the plastic
const Card: React.FC<{ t: number; awake: number; clear?: number; flow?: number; col?: string }> = ({ t, awake, clear = 0, flow = 0, col = "#4F6FE0" }) => (
  <group>
    <RBox at={[0, 0, 0]} size={[CW, CH, 0.022]} r={0.01} mat={clear > 0.05 ? fade(col, 1 - 0.72 * clear, { rough: 0.3, coat: 0.5 }) : gloss(col)} />
    {clear > 0.05 ? <>{COIL.slice(1).map((p, i) => <Seg key={i} a={COIL[i]} b={p} r={0.0062} mat={metal(COP, { emissive: COP, glow: 0.15 })} shadow={false} />)}{flow > 0.03 ? Array.from({ length: 12 }, (_, i) => <Ball key={i} at={alongCoil(i / 12 + 0.02 * Math.sin(t * 9) + t * 0.12)} r={0.017 * flow} mat={clay(SPARK, { emissive: SPARK, glow: 1.4 })} shadow={false} />) : null}</> : null}
    <group position={[-0.2, 0.02, 0.016]}><RBox at={[0, 0, 0]} size={[0.17, 0.14, 0.014]} r={0.02} mat={metal("#E2B84A")} />{[-0.035, 0.035].map((y) => <RBox key={y} at={[0, y, 0.008]} size={[0.16, 0.005, 0.003]} r={0.001} mat={clay("#9C7A22")} shadow={false} />)}<RBox at={[0, 0, 0.008]} size={[0.005, 0.13, 0.003]} r={0.001} mat={clay("#9C7A22")} shadow={false} /></group>
    {[0.1, 0.27].map((x) => awake > 0.15 ? <React.Fragment key={x}><Ball at={[x, 0.05, 0.012]} r={[0.047, 0.056 * awake, 0.02]} mat={clay("#FFFFFF", { rough: 0.3 })} shadow={false} /><Ball at={[x, 0.05, 0.03]} r={[0.023, 0.029 * awake, 0.009]} mat={clay("#1F1B26")} shadow={false} /></React.Fragment> : <Tube key={x} name="bclid" pts={[[-0.042, 0.052, 0.015], [0, 0.034, 0.017], [0.042, 0.052, 0.015]]} r={0.007} mat={clay("#1F1B26")} shadow={false} />).map((e, i) => <group key={i} position={awake > 0.15 ? [0, 0, 0] : [[0.1, 0.27][i], 0, 0]}>{e}</group>)}
    <Tube name={awake > 0.4 ? "bcsm" : "bcfl"} pts={awake > 0.4 ? [[0.13, -0.06, 0.014], [0.185, -0.085, 0.016], [0.24, -0.06, 0.014]] : [[0.16, -0.07, 0.014], [0.185, -0.068, 0.015], [0.21, -0.07, 0.014]]} r={0.007} mat={clay("#1F1B26")} shadow={false} />
    <group position={[-0.3, -0.18, 0.013]}>{[0, 1, 2, 3].map((g) => <RBox key={g} at={[g * 0.13, 0, 0]} size={[0.1, 0.022, 0.003]} r={0.001} mat={clay("#DCE4FF")} shadow={false} />)}</group>
  </group>
);
// the field that links the two coils: closed lines through both, pulsing in place and changing direction (the colour), not waves that fly off
const Rings: React.FC<{ t: number; k: number; pull?: number }> = ({ t, k, pull = 0 }) => {
  const s = Math.sin(t * 5.2), a = k * (0.25 + 0.6 * Math.abs(s)) * (1 - 0.45 * pull), c = s > 0 ? FIELD : "#8FF0C8";
  return k < 0.03 ? null : <>{Array.from({ length: 10 }, (_, i) => <group key={i} rotation={[0, (i / 10) * Math.PI * 2, 0]}>{[[0.2, 0.17, 1.5], [0.3, 0.27, 1.45]].map(([x, r, h], j) => <mesh key={j} position={[x, 0.2, 0]} scale={[1, h, 1]} material={fade(c, a * (j ? 0.6 : 0.95), { emissive: c, glow: 0.6 })}><torusGeometry args={[r, 0.0075, 8, 48]} /></mesh>)}</group>)}</>;
};
const Terminal: React.FC<{ screen: string; ok?: number; needle?: number }> = ({ screen, ok = 0, needle }) => (
  <group><RBox at={[0, 0.11, 0]} size={[0.92, 0.22, 1.2]} r={0.07} mat={clay("#3B3F5C", { rough: 0.45 })} /><RBox at={[0, 0.226, -0.22]} size={[0.74, 0.02, 0.56]} r={0.02} mat={clay(ok > 0.5 ? "#7FE0A0" : "#CFF3EE", { emissive: ok > 0.5 ? "#4FD07F" : "#9FE8DF", glow: 0.35 })} />
    {needle === undefined ? <Words at={[0, 0.24, -0.22]} rot={[-Math.PI / 2, 0, 0]} h={0.17} max={0.68}>{screen}</Words> : <Seg a={[0, 0.245, -0.04]} b={[0.24 * Math.sin(needle), 0.245, -0.04 - 0.24 * Math.cos(needle)]} r={0.014} mat={clay("#D7263D")} shadow={false} />}
    {Array.from({ length: 9 }, (_, i) => <RBox key={i} at={[-0.2 + 0.2 * (i % 3), 0.232, 0.2 + 0.125 * Math.floor(i / 3)]} size={[0.15, 0.03, 0.09]} r={0.015} mat={clay("#F4F1EC", { rough: 0.6 })} />)}</group>
);
const Shop: React.FC<{ V: View; children: React.ReactNode; bg?: string }> = ({ V, children, bg = "#F6E3CC" }) => <Studio view={V} at={[0, 0.5, 0]} area={2.6} floor={false} bg={bg} keyDir={[-2.4, 5, 3.8]} light={2.3} ambient={0.9}><RBox at={[0, -0.08, 0.8]} size={[8, 0.16, 5]} r={0.02} mat={clay("#C99A68", { rough: 0.7 })} /><RBox at={[0, 1.8, -1.7]} size={[9, 5, 0.1]} r={0.01} mat={clay("#EFD2AE", { rough: 0.95 })} />{children}</Studio>;

const hoverY = (d: number) => 0.42 + d;
const Tap: Shot = ({ t, T }) => {
  const fie = t >= T.fie.start - 0.1 && t < T.ans.start, ans = t >= T.ans.start - 0.05 && t < T.nea.start, nea = t >= T.nea.start - 0.05 && t < T.cod.start, clo = t >= T.clo.start - 0.5, hook = !fie && !ans && !nea && !clo;
  const d = hook ? lerp(0.75, 0.1, smooth((t - T.near0 + 0.3) / 0.9)) + 0.02 * Math.sin(t * 2) : fie ? lerp(0.5, 0.08, smooth((t - T.fie.start) / 1.4)) : ans ? 0.08 : nea ? lerp(0.08, 0.85, smooth((t - T.weak + 0.6) / 1.1)) - 0.72 * smooth((t - T.cm + 0.3) / 0.7) : lerp(0.85, 0.08, smooth((t - T.wakes + 0.2) / 0.7));
  const fk = hook ? 0.7 * ramp(t, T.near0, 0.5) : 1, reach = Math.pow(clamp01((0.62 - d) / 0.5), 1.5), awake = hook ? 0 : fie ? ramp(t, T.wake - 0.1, 0.35) : ans ? 1 : clo ? ramp(t, T.wakes + 0.35, 0.3) : clamp01(reach * 1.6), flow = fie ? ramp(t, T.cur - 0.2, 0.4) : hook ? 0 : reach;
  const beat = ans ? [1, 0, 1, 1, 0, 1, 0, 0, 1, 0][Math.floor(Math.max(0, t - T.ans.start) * 2.6) % 10] : 0, pull = ans && t > T.strong - 0.6 ? beat : 0;
  const V = shotAt(t, [{ at: 0, c: [0, 0.62, 0], h: 2.05, yaw: 0.35, pitch: 0.3 }, { at: 0.01, dur: 7, c: [0, 0.6, 0], h: 1.85, yaw: 0.2, pitch: 0.28 }, { at: T.fie.start - 0.1, c: [0, 0.55, 0], h: 1.75, yaw: -0.25, pitch: 0.2 }, { at: T.fie.start, dur: 9, c: [0, 0.55, 0], h: 1.55, yaw: 0.1, pitch: 0.2 }, { at: T.ans.start, dur: 3, c: [0, 0.48, 0], h: 1.6, yaw: 0.25, pitch: 0.34 }, { at: T.nea.start, dur: 2, c: [0, 0.68, 0], h: 2.0, yaw: 0.1, pitch: 0.16 }, { at: T.clo.start - 0.5, c: [0, 0.68, 0], h: 2.05, yaw: -0.2, pitch: 0.24 }, { at: T.clo.start, dur: 6, c: [0, 0.64, 0], h: 1.85, yaw: 0.05, pitch: 0.24 }]);
  const tilt = hook || clo ? -0.75 : -1.12;
  return (
    <>
      <Shop V={V}><Terminal screen="1 500 դր" needle={ans ? lerp(-0.7, 0.7, 0.5 + 0.5 * Math.sin(t * 0.01) * 0 + (pull ? 0.42 : -0.42)) : undefined} /><group position={[0, 0.2, -0.1]}><Rings t={t} k={fk} pull={pull} /></group>
        <group position={[0, hoverY(d) + 0.1, -0.02]} rotation={[tilt, 0, 0.03 * Math.sin(t * 1.7)]}><Card t={t} awake={awake} clear={hook || clo ? 0 : 1} flow={flow} />
          {hook || clo ? <><RBox at={[0.36, -0.3, -0.03]} size={[0.24, 0.34, 0.09]} r={0.04} rot={[0.1, 0, 0.25]} mat={clay("#F7CBA6", { rough: 0.6 })} /><RBox at={[0.3, -0.17, 0.035]} size={[0.1, 0.2, 0.06]} r={0.03} rot={[0, 0, 0.5]} mat={clay("#F7CBA6", { rough: 0.6 })} /><Seg a={[0.44, -0.44, -0.04]} b={[0.78, -1.1, -0.2]} r={0.13} mat={clay(INKY.teal, { rough: 0.7 })} /></> : null}</group>
        {ans && pull ? <mesh position={[0, 0.5, -0.05]} rotation={[Math.PI / 2, 0, 0]} material={clay(ANS, { emissive: ANS, glow: 0.7 })}><torusGeometry args={[0.52, 0.018, 10, 60]} /></mesh> : null}
      </Shop>
      {hook ? <Tag x={235} y={1010} on={Math.min(1.1, pop(t, T.who))} bg="#FFD43B" size={48}>0 մարտկոց</Tag> : null}
      {fie ? <><Tag x={540} y={236} on={Math.min(1.06, pop(t, T.n13)) * (1 - ramp(t, T.cur - 0.2, 0.2))} line={FIELD} size={48}>13,56 մլն անգամ վայրկյանում</Tag><Tag x={540} y={236} on={Math.min(1.06, pop(t, T.cur))} bg="#FFF0A0" size={50}>լարի մեջ հոսանք կա</Tag></> : null}
      {ans ? <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.strong))} line={ANS} size={48}>{pull ? "ուժեղ է քաշում" : "թույլ է քաշում"}</Tag> : null}
      {nea ? <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.cm))} bg="#FFD43B" size={52}>մի քանի սմ</Tag> : null}
    </>
  );
};
const Open: Shot = ({ t, T }) => {
  const k = smooth((t - T.ins.start - 0.2) / 1.1), V = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 1.35, yaw: 0.5, pitch: 0.2 }, { at: T.ins.start, dur: 5.5, c: [0, 0.95, 0], h: 1.2, yaw: 0.72, pitch: 0.16 }]);
  return (
    <>
      <Studio view={V} at={[0, 1, 0]} area={2} floor={false} bg="#DFE6FA" keyDir={[-2.2, 4, 4]} light={2.3}><RBox at={[0, 1, -1.5]} size={[8, 8, 0.1]} r={0.01} mat={clay("#CDD8F5", { rough: 0.95 })} />
        <group position={[0, 0.95, 0]}><RBox at={[0, 0, 0.36 * k]} size={[CW, CH, 0.012]} r={0.005} mat={fade("#4F6FE0", lerp(1, 0.45, k), { rough: 0.3, coat: 0.5 })} /><RBox at={[0, 0, -0.36 * k]} size={[CW, CH, 0.012]} r={0.005} mat={gloss("#3E59BE")} />
          <group>{COIL.slice(1).map((p, i) => i / COIL.length < ramp(t, T.wire - 0.2, 0.9) ? <Seg key={i} a={COIL[i]} b={p} r={0.0085} mat={metal(COP, { emissive: COP, glow: 0.12 })} /> : null)}
            <group position={[-0.2, 0.02, 0]} scale={1 + 0.12 * Math.max(0, Math.sin((t - T.chip) * 8)) * ramp(t, T.chip, 0.2) * (1 - ramp(t, T.chip + 0.8, 0.3))}><RBox at={[0, 0, 0]} size={[0.17, 0.14, 0.02]} r={0.02} mat={metal("#E2B84A")} /></group><Seg a={[-0.285, 0.0, 0]} b={COIL[COIL.length - 1]} r={0.008} mat={metal(COP)} /><Seg a={[-0.285, 0.03, 0]} b={COIL[0]} r={0.008} mat={metal(COP)} /></group></group>
      </Studio>
      <Tag x={540} y={250} on={Math.min(1.06, pop(t, T.wire)) * (1 - ramp(t, T.chip - 0.1, 0.2))} line={COP} size={50}>մետաղալար</Tag><Tag x={540} y={250} on={Math.min(1.06, pop(t, T.chip))} line="#C99B2A" size={50}>չիպ</Tag>
    </>
  );
};
const Code: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.92, 0], h: 2.3, yaw: 0.12, pitch: 0.12 }, { at: T.cod.start, dur: 7, c: [0, 0.92, 0], h: 2.1, yaw: -0.05, pitch: 0.12 }]), out = smooth((t - T.fresh + 0.3) / 0.8), th = ramp(t, T.old - 0.2, 0.6);
  const slip = (x: number, y: number, z: number, s: string, c: string, r: number) => <group position={[x, y, z]} rotation={[-0.1, 0, r]}><RBox at={[0, 0, 0]} size={[0.6, 0.24, 0.012]} r={0.01} mat={clay(c, { rough: 0.9 })} /><Words at={[0, 0, 0.012]} h={0.15} max={0.52}>{s}</Words></group>;
  return (
    <>
      <Shop V={V}><group position={[-0.42, 1.12, 0]} rotation={[0, 0.18, 0.02 * Math.sin(t * 2)]} scale={1.15}><Card t={t} awake={1} /></group>
        {out > 0.02 ? slip(lerp(-0.6, 0.2, out), lerp(1.14, 0.62, out), lerp(0.02, 0.4, out), "7K3 912", "#EAF9E8", -0.05) : null}
        {th > 0.02 ? <group position={[lerp(2.2, 0.78, th), 0, -0.35]}><Toy at={[0, -0.42, 0]} yaw={-0.35} scale={0.98} look={{ top: "#3B3642", legs: "#3B3642", hair: "#2C2430", style: "short", logo: false }} pose={{ lean: 0.1, arms: [{ to: [-0.24, 1.12, 0.38], pole: [-1, -0.6, 0] }, { to: [0.1, 1.05, 0.38], pole: [1, -0.6, 0] }], face: { eyes: 1, smile: t > T.old + 1.4 ? -0.6 : 0.4, worry: t > T.old + 1.4 ? 1 : 0, look: [-0.5, -0.5] } }} onHead={<><RBox at={[0, 0.03, 0.17]} size={[0.38, 0.1, 0.09]} r={0.03} mat={clay("#1F1B26")} />{[-0.07, 0.07].map((x) => <Ball key={x} at={[x, 0.03, 0.215]} r={[0.03, 0.026, 0.01]} mat={clay("#FFFFFF")} shadow={false} />)}</>} />{slip(-0.2, 0.72, 0.52, "4F8 026", "#E9E4EA", 0.12)}</group> : null}</Shop>
      <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.fresh)) * (1 - ramp(t, T.old - 0.2, 0.2))} bg="#CFF1C9" size={50}>նոր կոդ</Tag><Tag x={540} y={236} on={Math.min(1.06, pop(t, T.old + 1.0))} bg="#F3A3A0" size={50}>երկրորդ անգամ չի անցնի</Tag>
    </>
  );
};
const WING: [number, number][] = [[0, 0.16], [0.1, 0.3], [0.28, 0.42], [0.5, 0.42], [0.46, 0.3], [0.5, 0.22], [0.4, 0.14], [0.42, 0.04], [0.3, 0], [0.28, -0.1], [0.16, -0.1], [0.08, -0.04]];
const Eagle: Shot = ({ t, T }) => {
  const op = smooth((t - T.bug + 0.3) / 0.8), rad = ramp(t, T.radio - 0.2, 0.4), V = shotAt(t, [{ at: 0, c: [0, 1.15, 0], h: 2.4, yaw: 0.14, pitch: 0.04 }, { at: T.eag.start, dur: 4, c: [0, 1.2, 0], h: 2.1, yaw: 0.02, pitch: 0.04 }, { at: T.bug, dur: 2.4, c: [0.05, 1.35, 0], h: 1.7, yaw: -0.08, pitch: 0.04 }]), wood = clay("#A56B3C", { rough: 0.7 }), wood2 = clay("#8A5630", { rough: 0.75 });
  return (
    <>
      <Studio view={V} at={[0, 1.1, 0]} area={2.8} bg="#DAD3C3" keyDir={[-2.8, 4.8, 4.6]} light={2.1} ambient={0.85}>
        <RBox at={[0, 2, -0.6]} size={[9, 5.6, 0.1]} r={0.01} mat={clay("#7F9A8A", { rough: 0.95 })} /><RBox at={[0, 0.36, -0.2]} size={[1.9, 0.72, 0.6]} r={0.03} mat={clay("#8E5F36", { rough: 0.6 })} /><RBox at={[0, 0.74, -0.2]} size={[2.1, 0.06, 0.76]} r={0.02} mat={clay("#A97B4F", { rough: 0.5 })} /><RBox at={[-0.55, 0.82, -0.1]} size={[0.34, 0.09, 0.2]} r={0.03} mat={clay("#2B2530")} /><Seg a={[-0.7, 0.91, -0.1]} b={[-0.4, 0.91, -0.1]} r={0.03} mat={clay("#2B2530")} />
        <group position={[0, 1.52, -0.5]}><mesh rotation={[Math.PI / 2, 0, 0]} material={wood2} castShadow><cylinderGeometry args={[0.52, 0.52, 0.06, 56]} /></mesh>
          {/* what is inside: a small can, its membrane and a rod, no battery and no wires */}
          <group position={[0, 0, 0.04]}><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.06, 0.02]} material={metal("#C9D0DA")}><cylinderGeometry args={[0.085, 0.085, 0.05, 36]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.06, 0.048]} material={metal("#EDF1F5")} scale={[1 + 0.03 * rad * Math.sin(t * 30), 1, 1]}><cylinderGeometry args={[0.07, 0.07, 0.004, 36]} /></mesh><Seg a={[0.08, 0.06, 0.02]} b={[0.42, 0.1, 0.02]} r={0.008} mat={metal("#D2A64C")} /></group>
          <group position={[-0.5 * op, 0, 0.09 + 0.02 * op]} rotation={[0, -1.9 * op, 0]}><group position={[0.5 * op, 0, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} material={wood} castShadow><cylinderGeometry args={[0.5, 0.5, 0.05, 56]} /></mesh>{[-1, 1].map((q) => <group key={q} scale={[q * 0.86, 0.9, 1]} position={[0, 0, 0.03]}><Puff name="bcwing" pts={WING} at={[0, 0, 0]} depth={0.02} bevel={0.012} smooth={false} mat={wood2} /></group>)}<Ball at={[0, 0.02, 0.05]} r={[0.1, 0.2, 0.045]} mat={wood2} /><Ball at={[0, 0.25, 0.06]} r={0.07} mat={clay("#C08A58", { rough: 0.7 })} /><Seg a={[0.03, 0.25, 0.1]} b={[0.1, 0.23, 0.11]} r={0.02} r2={0.006} mat={clay("#E2B84A")} /></group></group>
        </group>
        {rad > 0.03 ? Array.from({ length: 5 }, (_, i) => { const u = (t * 0.6 + i / 5) % 1; return <mesh key={i} position={[lerp(1.5, 0.35, u), 1.62, -0.1]} rotation={[0, Math.PI / 2, 0]} material={fade(FIELD, 0.8 * rad * Math.sin(Math.PI * u), { emissive: FIELD, glow: 0.6 })}><torusGeometry args={[0.16 + 0.1 * (1 - u), 0.012, 10, 40]} /></mesh>; }) : null}
      </Studio>
      <Tag x={540} y={236} on={Math.min(1.06, pop(t, T.gift)) * (1 - ramp(t, T.bug - 0.2, 0.2))} size={50}>1945, նվեր դեսպանին</Tag><Tag x={540} y={236} on={Math.min(1.06, pop(t, T.bug)) * (1 - ramp(t, T.seven - 0.4, 0.2))} bg="#F3A3A0" size={50}>առանց մարտկոցի</Tag><Tag x={540} y={236} on={Math.min(1.08, pop(t, T.seven))} bg="#FFD43B" size={56}>1952-ին գտան</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Tap], [T.ins.start - 0.05, Open], [T.fie.start - 0.05, Tap], [T.cod.start - 0.05, Code], [T.eag.start - 0.05, Eagle], [T.clo.start - 0.05, Tap]], "Քարտը մարտկոց չունի։|Ո՞վ է հոսանք տալիս", "Քարտը քնած է,|մինչև մոտեցնես", { dip: "#FBF0E1" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: 0.1, name: "pop" }, { t: T.who, name: "pluck1" }, { t: T.ins.start + 0.2, name: "swish" }, { t: T.chip, name: "pop" }, { t: T.n13, name: "whoosh" }, { t: T.cur, name: "pluck3" }, { t: T.wake, name: "chime" }, { t: T.strong, name: "pluck2" }, { t: T.weak, name: "swish" }, { t: T.fresh, name: "pop" }, { t: T.old + 1.0, name: "thud" }, { t: T.bug, name: "click" }, { t: T.radio, name: "whoosh" }, { t: T.seven, name: "ding" }, { t: T.wakes + 0.35, name: "chime" }];
};
export const BANK_CARD: StudioDef = { id: "BankCard3D", short: "bank_card", page: ["#F6E3CC", "#C99A68"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
