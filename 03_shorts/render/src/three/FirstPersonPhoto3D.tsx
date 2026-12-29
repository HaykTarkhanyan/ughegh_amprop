// first_person_photo: the street was full, only the man who stood still is left (03_shorts/first_person_photo: script, FACTS.md). 3D studio (DECISIONS #77).
// The photograph is the real one (src/data/boulevard_photo.json, the copy of 1936/37), a mirror image as it is usually printed; the model shows the street as it was, so there the man stands on the right. Walkers fade because they move: they turn to glass
// where they walk, nobody runs away, and the street stays bright. The bootblack's arms are smeared. The model is a reconstruction and says so.
import React from "react";
import * as THREE from "three";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/first_person_photo.json";
import PHOTO from "../data/boulevard_photo.json";
import type { V3 } from "./kit3";
import { clamp01 } from "./kit3";
import { Ball, Lathe, RBox, Seg, Studio, Tag, Toy, clay, gloss, metal, shotAt } from "./studio";
import type { ToyLook } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { Copies } from "./parts/folk";
import { Clock, CoatSkirt } from "./parts/things";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  nobody: S.at("hook", "լուսանկարում"), almost: S.at("hook", "Համարյա"),
  whe: S.beat("when"), street: S.at("when", "բարձր"),
  slo: S.beat("slow"), gone: S.at("slow", "հետք"), carts: S.at("slow", "Կառքերն"),
  man: S.beat("man"), corner: S.at("man", "անկյունում"), oldest: S.at("man", "ամենահին"),
  boy: S.beat("boy"), blur: S.at("boy", "քսված"), names: S.at("boy", "անունն"),
  mir: S.beat("mirror"), turn: S.at("mirror", "հայելային"), other: S.at("mirror", "աջ"),
  pla: S.beat("plate"), fade: S.at("plate", "գրեթե"), war: S.at("plate", "աշխարհամարտի"), rest: S.at("plate", "1970-ականներին"), copy: S.at("plate", "պատճենին"),
  clo: S.beat("closing"), stays: S.at("closing", "Մնացին"),
  hookEnd: S.beat("when").start, last: S.at("closing", "Մնացին") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const MX = 0.211, MY = 0.775, AR = PHOTO.w / PHOTO.h;
const GENT: ToyLook = { top: "#33313F", sleeve: "#33313F", legs: "#4A4656", shoes: "#1E1C26", hair: "#4A3428", style: "short", logo: false }, LAD: ToyLook = { top: "#8A7256", sleeve: "#8A7256", legs: "#5B4F44", shoes: "#3B332C", hair: "#6B4A35", style: "short", logo: false };

// ---------------------------------------------------------------- the photograph on the page. `z` = how many times it is enlarged, (fx, fy) = the point of the picture that stands in the middle, `turn` = the page turned round (0 to 1)
const Picture: React.FC<{ z: number; fx: number; fy: number; turn?: number; h?: number; cy?: number; children?: React.ReactNode }> = ({ z, fx, fy, turn = 0, h = 900, cy = 800, children }) => {
  const w = h * AR, q = Math.cos(turn * Math.PI);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: cy - h / 2, height: h, overflow: "hidden", background: "#2E2933", boxShadow: "0 18px 60px rgba(46,41,51,0.45)" }}>
      <div style={{ position: "absolute", left: 540, top: h / 2, width: w * z, height: h * z, transform: `scaleX(${q}) translate(${-fx * 100}%, ${-fy * 100}%)`, transformOrigin: "0 0" }}><img src={PHOTO.src} style={{ width: "100%", height: "100%", display: "block", filter: "sepia(0.18) contrast(1.02)" }} />{children}</div>
    </div>
  );
};
const Page: React.FC = () => <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #EFE8DC 0%, #E2D8C7 100%)" }} />;
const Mark: React.FC<{ on: number; z: number }> = ({ on, z }) => on < 0.02 ? null : <div style={{ position: "absolute", left: `${MX * 100}%`, top: `${MY * 100}%`, width: 118 * z * 0.62, height: 118 * z * 0.62, transform: `translate(-50%,-50%) scale(${lerp(1.7, 1, on)})`, borderRadius: "50%", border: `${Math.max(5, 2 * z)}px solid #D7263D`, opacity: on, boxSizing: "border-box" }} />;
const Hook: Shot = ({ t }) => <><Page /><Picture z={1.04} fx={lerp(0.5, 0.37, smooth(t / 7))} fy={0.5} /></>;
const Man: Shot = ({ t, T }) => { const k = smooth((t - T.corner + 0.6) / 2.6), z = 1.04 * Math.pow(6.2, k); return <><Page /><Picture z={z} fx={lerp(0.37, MX + 0.012, smooth(k * 1.6))} fy={lerp(0.5, MY, smooth(k * 1.6))}><Mark on={ramp(t, T.corner, 0.4) * (1 - ramp(t, T.corner + 2.2, 0.4))} z={z} /></Picture><Tag x={540} y={275} on={Math.min(1.05, pop(t, T.oldest))} bg="#FFD43B" size={48}>մեզ հայտնի ամենահինը</Tag></>; };
const Mirror: Shot = ({ t, T }) => { const k = smooth((t - T.turn + 0.2) / 1.1); return <><Page /><Picture z={1.0} fx={lerp(0.44, 0.44, k)} fy={0.5} turn={k}><Mark on={1} z={1.25} /></Picture><Tag x={540} y={275} on={ramp(t, T.other - 0.2, 0.3)} size={46}>իրականում՝ այսպես</Tag></>; };
const Plate: Shot = ({ t, T }) => {
  const f = clamp01(0.35 * ramp(t, T.war - 0.2, 0.7) + 0.62 * ramp(t, T.rest, 1.4)), c = smooth((t - T.copy + 1.1) / 0.7), w = 760, h = w / AR;
  return (
    <><Page />
      <div style={{ position: "absolute", left: 540, top: lerp(780, 560, c), width: w + 90, height: h + 90, transform: `translate(-50%,-50%) scale(${lerp(1, 0.74, c)})`, background: "linear-gradient(135deg, #8E6B3E, #C79A55 45%, #7A5A33)", borderRadius: 14, boxShadow: "0 22px 60px rgba(46,41,51,0.5)" }}>
        <div style={{ position: "absolute", left: 45, top: 45, width: w, height: h, background: "linear-gradient(120deg, #9DA6B0, #E3E8EC 38%, #A8B1BA 60%, #D5DBE0)", overflow: "hidden" }}><img src={PHOTO.src} style={{ width: "100%", height: "100%", opacity: 1 - 0.95 * f }} />
          <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, opacity: f }}>{Array.from({ length: 46 }, (_, i) => <ellipse key={i} cx={rnd(`ex${i}`, 0, w)} cy={rnd(`ey${i}`, 0, h)} rx={rnd(`er${i}`, 5, 30)} ry={rnd(`es${i}`, 5, 22)} fill={i % 3 ? "#8C95A0" : "#F3F6F8"} opacity={0.55} />)}{Array.from({ length: 24 }, (_, i) => <line key={i} x1={rnd(`lx${i}`, 0, w)} y1={rnd(`ly${i}`, 0, h)} x2={rnd(`lx${i}`, 0, w) + rnd(`lz${i}`, -190, 190)} y2={rnd(`ly${i}`, 0, h) + rnd(`lw${i}`, 30, 170)} stroke={i % 2 ? "#6F7883" : "#FFFFFF"} strokeWidth={2.4} opacity={0.6} />)}</svg></div>
      </div>
      {c > 0.02 ? <div style={{ position: "absolute", left: 540, top: 960, width: 640, transform: `translate(-50%,-50%) rotate(-3deg) scale(${c})`, background: "#FFFFFF", padding: 20, boxShadow: "0 16px 44px rgba(46,41,51,0.45)" }}><img src={PHOTO.src} style={{ width: "100%", display: "block" }} /></div> : null}
      <Tag x={540} y={270} on={ramp(t, T.pla.start + 0.3, 0.3)} size={44}>Մյունխեն, բուն թիթեղը</Tag><Tag x={840} y={1160} on={c > 0.9 ? 1 : 0} bg="#FFD43B" size={42}>պատճեն</Tag></>
  );
};

// ---------------------------------------------------------------- a model of the street, the right way round
const TREES: V3[] = Array.from({ length: 13 }, (_, i): V3 => [(i % 2 ? 0.95 : -0.55) - Math.floor(i / 2) * 0.14, 0, 1.0 - Math.floor(i / 2) * 1.0]);
const WALK = Array.from({ length: 74 }, (_, i) => ({ x: rnd(`wx${i}`, -0.4, 1.7), z: rnd(`wz${i}`, -5, 1.6), v: rnd(`wv${i}`, 0.25, 0.5) * (i % 2 ? 1 : -1), c: ["#3B3A4A", "#5B4A5E", "#7A5B4A", "#46566B", "#8A5E6B"][i % 5], lady: i % 3 === 0 }));
const MAN: V3 = [1.02, 0, 1.55];
const Street: React.FC<{ t: number; ghost: number }> = ({ t, ghost }) => {
  const op = ghost > 0.02 ? 1 - 0.9 * ghost : undefined, W = WALK.map((w) => ({ ...w, zz: ((w.z + 5 + w.v * t + 70) % 6.6) - 5 - 0 })), cone = keep("fpcone", () => new THREE.CylinderGeometry(0.45, 1, 1, 12)), sph = keep("fpsph", () => new THREE.SphereGeometry(1, 12, 9)), cyl = keep("fpcyl", () => new THREE.CylinderGeometry(1, 1, 1, 14));
  const xs = (z: number) => -0.14 * (1.0 - z) * 0.9;
  return (
    <group>
      <RBox at={[0, -0.06, -2]} size={[14, 0.1, 14]} r={0.01} mat={clay("#CFC3AC", { rough: 1 })} />
      {Array.from({ length: 7 }, (_, i) => <RBox key={i} at={[2.35 + xs(1.4 - i * 1.15) + 0.25, 0.75 + rnd(`fh${i}`, 0, 0.35), 1.4 - i * 1.15]} size={[1.0, 1.5 + 2 * rnd(`fh${i}`, 0, 0.35), 1.05]} r={0.02} mat={clay(["#D9CDB9", "#C9BBA5", "#E3D8C5"][i % 3], { rough: 0.95 })} />)}{Array.from({ length: 28 }, (_, i) => { const z = 1.4 - Math.floor(i / 4) * 1.15; return <RBox key={`w${i}`} at={[1.845 + xs(z) + 0.25, 0.4 + (i % 2) * 0.55, z + (i % 4 < 2 ? -0.24 : 0.24)]} size={[0.02, 0.32, 0.2]} r={0.004} mat={clay("#6B6474")} shadow={false} />; })}{Array.from({ length: 5 }, (_, i) => { const z = 1.4 - i * 1.15; return <RBox key={`a${i}`} at={[1.72 + xs(z) + 0.25, 0.42, z]} size={[0.26, 0.02, 0.7]} r={0.006} rot={[0, 0, -0.35]} mat={clay("#F3EDE0")} />; })}
      <RBox at={[-1.9, 0.75, 0.6]} size={[1.5, 1.5, 1.6]} r={0.02} mat={clay("#EFE6D6", { rough: 0.95 })} /><mesh position={[-1.9, 1.71, 0.6]} rotation={[0, Math.PI / 4, 0]} material={clay("#8C8794", { rough: 0.9 })} castShadow><coneGeometry args={[1.2, 0.42, 4]} /></mesh>{Array.from({ length: 6 }, (_, i) => <RBox key={i} at={[-2.35 + (i % 3) * 0.45, 0.5 + Math.floor(i / 3) * 0.55, 1.405]} size={[0.2, 0.32, 0.02]} r={0.004} mat={clay("#6B6474")} shadow={false} />)}
      {TREES.map((p, i) => <group key={i} position={p}><Seg a={[0, 0, 0]} b={[0, 0.42, 0]} r={0.016} mat={clay("#5B4A3B")} /><Ball at={[0, 0.55, 0]} r={[0.17, 0.2, 0.17]} mat={clay(i % 2 ? "#8FAF6E" : "#A3C07E", { rough: 1 })} /></group>)}
      <Copies geo={cone} mat={clay("#FFFFFF", { rough: 0.9, opacity: op })} shadow={ghost < 0.3} items={W.map((w) => ({ p: [w.x + xs(w.zz) - 0.05, 0.085, w.zz] as V3, s: [w.lady ? 0.062 : 0.036, 0.17, w.lady ? 0.062 : 0.036] as V3, c: w.c }))} /><Copies geo={sph} mat={clay("#FFFFFF", { rough: 0.7, opacity: op })} shadow={false} items={W.map((w) => ({ p: [w.x + xs(w.zz) - 0.05, 0.198, w.zz] as V3, s: 0.026, c: "#F0C5A2" }))} /><Copies geo={cyl} mat={clay("#FFFFFF", { rough: 0.8, opacity: op })} shadow={false} items={W.map((w) => ({ p: [w.x + xs(w.zz) - 0.05, w.lady ? 0.22 : 0.24, w.zz] as V3, s: (w.lady ? [0.034, 0.014, 0.034] : [0.022, 0.044, 0.022]) as V3, c: w.lady ? "#E8D3C0" : "#26242E" }))} />
      {[0, 1, 2].map((i) => { const z = ((i * 2.3 + t * (i % 2 ? 0.75 : -0.65) + 60) % 7) - 5.2, m = (c: string) => clay(c, { opacity: op, rough: 0.8 }), x = 0.25 + xs(z) + i * 0.24; return <group key={i} position={[x, 0, z]}><RBox at={[0, 0.17, 0]} size={[0.2, 0.17, 0.32]} r={0.03} mat={m("#4A3B4E")} />{[-1, 1].flatMap((a) => [-0.12, 0.12].map((b) => <mesh key={`${a}${b}`} position={[a * 0.11, 0.075, b]} rotation={[0, Math.PI / 2, 0]} material={m("#8E5F36")}><torusGeometry args={[0.07, 0.01, 6, 22]} /></mesh>))}<Ball at={[0, 0.16, (i % 2 ? 1 : -1) * 0.32]} r={[0.05, 0.065, 0.12]} mat={m("#7A5A40")} /></group>; })}
      <group position={MAN} scale={0.155}><Pair t={t} /></group>
    </group>
  );
};
// the man with one foot on the box, and the bootblack whose arms never rest
const Pair: React.FC<{ t: number }> = ({ t }) => (
  <group><Toy at={[0.34, 0, 0]} yaw={-1.25} look={GENT} pose={{ lean: 0.02, feet: [{ p: [-0.09, 0, -0.04] }, { p: [0.1, 0.24, 0.42], pitch: 0.05 }], arms: [{ swing: 0.05, bend: 0.25 }, { to: [0.16, 0.95, 0.24], pole: [1, -0.4, -0.3] }], face: { eyes: 1, smile: 0.1, brow: 0.2 } }} onHead={<Lathe name="fphat" at={[0, 0.16, -0.01]} pts={[[0, 0.3], [0.155, 0.3], [0.15, 0.02], [0.27, 0.0], [0.27, -0.02], [0, -0.02]]} mat={gloss("#1E1C26", { rough: 0.4 })} />}><CoatSkirt color="#33313F" /></Toy>
    <RBox at={[-0.1, 0.11, 0.13]} size={[0.24, 0.22, 0.32]} r={0.02} mat={clay("#6B4A35", { rough: 0.8 })} />
    <Toy at={[-0.62, -0.28, 0.24]} yaw={1.35} look={LAD} pose={{ hip: -0.24, lean: 0.55, feet: [{ p: [-0.12, 0.28, 0.02] }, { p: [0.14, 0.28, 0.28] }], arms: [{ to: [-0.1, 0.62 + 0.05 * Math.sin(t * 17), 0.5] }, { to: [0.12, 0.66 - 0.05 * Math.sin(t * 17), 0.5] }], face: { eyes: 0.8, smile: 0.2, look: [0, -0.4] } }} />
    {[-1, 1].map((s) => <React.Fragment key={s}><Toy at={[-0.62 + s * 0.055, -0.28 + 0.02 * s, 0.24]} yaw={1.35 + 0.05 * s} look={{ ...LAD, ghost: 0.3 }} pose={{ hip: -0.24, lean: 0.55 + 0.07 * s, feet: [{ p: [-0.12, 0.28, 0.02] }, { p: [0.14, 0.28, 0.28] }], arms: [{ to: [-0.1, 0.62 - 0.05 * s, 0.5] }, { to: [0.12, 0.66 + 0.05 * s, 0.5] }], face: { eyes: 0.8 } }} /><Ball at={[0.33 + s * 0.05, 1.55, 0.01]} r={[0.2, 0.21, 0.2]} mat={clay("#6B5A58", { opacity: 0.22, rough: 1 })} shadow={false} /></React.Fragment>)}
    {Array.from({ length: 6 }, (_, i) => <Seg key={i} a={[-0.42, 0.62, 0.2]} b={[-0.12, 0.34 + 0.09 * Math.sin(i * 1.05 + 0.4), 0.12 + 0.05 * i - 0.12]} r={0.036} mat={clay("#8A7256", { opacity: 0.22, rough: 1 })} shadow={false} />)}</group>
);
const Attic: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 1.08, 0], h: 2.4, yaw: 0.35, pitch: 0.08 }, { at: T.whe.start, dur: 6, c: [0, 1.08, 0], h: 2.2, yaw: 0.16, pitch: 0.08 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.6} bg="#E9DCC8" keyDir={[3.4, 4, -1.5]} light={2.3}><RBox at={[0, 1.8, -1.2]} size={[10, 5.6, 0.1]} r={0.01} mat={clay("#D9C6A8", { rough: 0.95 })} /><RBox at={[0.45, 1.62, -1.12]} size={[1.0, 1.4, 0.06]} r={0.02} mat={clay("#FFFFFF")} /><RBox at={[0.45, 1.62, -1.1]} size={[0.88, 1.28, 0.05]} r={0.01} mat={clay("#DCEBF3", { emissive: "#EAF4FA", glow: 0.55 })} /><RBox at={[0.45, 1.62, -1.06]} size={[0.04, 1.28, 0.03]} r={0.006} mat={clay("#FFFFFF")} />{[[0.2, 1.1, 0.3], [0.62, 1.14, 0.36], [0.76, 1.08, 0.24]].map(([x, y, h], i) => <RBox key={i} at={[x, y, -1.075]} size={[0.2, h, 0.01]} r={0.004} mat={clay("#B7C2CC")} shadow={false} />)}
        <Clock at={[-0.75, 1.9, -1.1]} r={0.26} min={480} /><RBox at={[0.35, 0.5, -0.35]} size={[0.9, 0.06, 0.6]} r={0.015} mat={clay("#8E5F36")} />{[[-0.03, -0.6], [0.73, -0.6], [-0.03, -0.12], [0.73, -0.12]].map(([x, z]) => <Seg key={`${x}${z}`} a={[x, 0.5, z]} b={[x, 0, z]} r={0.03} mat={clay("#8E5F36")} />)}
        <group position={[0.35, 0.76, -0.35]}><RBox at={[0, 0, 0.06]} size={[0.44, 0.46, 0.34]} r={0.015} mat={clay("#A9713F", { rough: 0.6 })} /><RBox at={[0, 0, -0.18]} size={[0.38, 0.4, 0.2]} r={0.015} mat={clay("#8E5A30", { rough: 0.6 })} /><mesh position={[0, 0, -0.33]} rotation={[Math.PI / 2, 0, 0]} material={metal("#E2B12A")} castShadow><cylinderGeometry args={[0.1, 0.12, 0.14, 40]} /></mesh></group>
        <Toy at={[-0.42, 0, 0.0]} yaw={1.9} look={GENT} pose={{ lean: 0.08, arms: [{ to: [-0.2, 0.9, 0.3] }, { to: [0.16, 1.0, 0.44] }], face: { eyes: 1, brow: 0.4, smile: 0.3 } }}><CoatSkirt color="#33313F" /></Toy></Studio>
      <Tag x={540} y={260} on={ramp(t, T.whe.start + 0.3, 0.3)} size={48}>1838, առավոտյան 8-ը</Tag>
    </>
  );
};
const Model: Shot = ({ t, T }) => {
  const clo = t > T.pla.start, slow = t >= T.slo.start - 0.05 && !clo, g = clo ? smooth((t - T.clo.start - 0.4) / 1.3) : slow ? smooth((t - T.gone + 1.3) / 1.8) : 0, V = shotAt(t, [{ at: 0, c: [0.2, 0.1, 0.0], h: 4.1, yaw: -0.05, pitch: 0.62 }, { at: T.whe.start, dur: 6, c: [0.2, 0.1, 0.2], h: 3.8, yaw: -0.05, pitch: 0.6 }, { at: T.slo.start, dur: 9, c: [0.35, 0.1, 0.5], h: 3.3, yaw: 0.0, pitch: 0.58 }, { at: T.clo.start - 0.2, c: [0.4, 0.1, 0.4], h: 3.4, yaw: 0.02, pitch: 0.55 }, { at: T.clo.start, dur: 5, c: [0.9, 0.12, 1.3], h: 1.5, yaw: 0.1, pitch: 0.42 }]);
  return (
    <>
      <Studio view={V} at={[0.3, 0.2, 0]} area={4.2} floor={false} bg="#E4DCCD" keyDir={[-4.4, 4.2, 1.2]} light={2.3} fog={[9, 20]} fogColor="#E9E2D5"><Street t={t} ghost={g} /></Studio>
      {slow ? <Tag x={540} y={260} on={ramp(t, T.slo.start + 0.3, 0.3)} bg="#FFD43B" size={50}>մի քանի րոպե լույս</Tag> : null}
    </>
  );
};
const Close: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [-0.1, 0.82, 0.1], h: 2.35, yaw: 0.1, pitch: 0.1 }, { at: T.boy.start, dur: 8, c: [-0.1, 0.82, 0.1], h: 2.1, yaw: -0.08, pitch: 0.1 }]);
  return (
    <>
      <Studio view={V} at={[0, 0.8, 0]} area={2.6} bg="#E9DFCF" keyDir={[-3, 5, 4]} light={2.3}><RBox at={[0, 1.8, -1.6]} size={[10, 5.6, 0.1]} r={0.01} mat={clay("#DCCFB9", { rough: 0.95 })} />{[-1.35, 1.4].map((x) => <group key={x} position={[x, 0, -1.0]}><Seg a={[0, 0, 0]} b={[0, 1.5, 0]} r={0.05} mat={clay("#5B4A3B")} /><Ball at={[0, 2.0, 0]} r={[0.6, 0.62, 0.4]} mat={clay("#A3C07E", { rough: 1 })} /></group>)}<Pair t={t} /></Studio>
      <Tag p={[-0.6, 1.0, 0.3]} view={V} dx={-30} dy={-60} on={Math.min(1.05, pop(t, T.blur))} bg="#D9D5DE" size={44}>շարժվում է</Tag><Tag p={[0.34, 2.0, 0]} view={V} dy={-86} on={Math.min(1.05, pop(t, T.names))} bg="#FFD43B" size={60}>?</Tag>
    </>
  );
};

const Scene = film(times, (T) => [[-1, Hook], [T.whe.start - 0.05, Attic], [T.street - 0.3, Model], [T.man.start - 0.05, Man], [T.boy.start - 0.05, Close], [T.mir.start - 0.05, Mirror], [T.pla.start - 0.05, Plate], [T.clo.start - 0.05, Model]], "Ո՞ւր են բոլորը", "Մնացին նրանք,|ովքեր կանգ առան", { size: 92, dip: "#EFE8DC" });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.almost, name: "pop" }, { t: T.whe.start + 0.4, name: "pluck1" }, { t: T.street, name: "whoosh" }, { t: T.gone, name: "swish" }, { t: T.carts, name: "swish" }, { t: T.corner, name: "whoosh" }, { t: T.oldest, name: "ding" }, { t: T.blur, name: "swish" }, { t: T.names, name: "pop" }, { t: T.turn, name: "whoosh" }, { t: T.war, name: "thud" }, { t: T.rest, name: "swish" }, { t: T.copy, name: "pop" }, { t: T.stays, name: "chime" }];
};
export const FIRST_PERSON_PHOTO: StudioDef = { id: "FirstPersonPhoto3D", short: "first_person_photo", page: ["#EFE8DC", "#E2D8C7"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
