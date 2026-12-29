// brown_light: brown is orange next to something much brighter (03_shorts/brown_light: script, FACTS.md). 3D studio (DECISIONS #77).
// THE DISC IS ONE FLAT COLOUR, #AA5B00 (16% of white's light, white is 6.2 times brighter), drawn on the page and never lit, shaded, outlined or faded: only its surroundings change. In the black shots nothing white may
// appear: dim captions (`dimCaps`), no title, no source card. The white must touch the disc. The second disc (`ratio`) gets darker on purpose, with the number of times beside it.
import React from "react";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import RAW from "../data/brown_light.json";
import { clamp01 } from "./kit3";
import { Ball, RBox, Seg, Studio, Tag, clay, gloss, metal, shotAt } from "./studio";
import { keep, rnd, smooth } from "./parts/air";
import { film, stop } from "./parts/film";
import type { ShotOf } from "./parts/film";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  rev: S.beat("reveal"), same: S.at("reveal", "չենք"), light: S.at("reveal", "շուրջն"), brown: S.at("reveal", "շագանակագույն"),
  bac: S.beat("back"), off: S.at("back", "հանում"), on: S.at("back", "Լուսավորում"),
  why: S.beat("why"), ora: S.at("why", "նարնջագույնը"), bri: S.at("why", "պայծառ"),
  rat: S.beat("ratio"), n5: S.at("ratio", "5-ից"), n14: S.at("ratio", "14"),
  lam: S.beat("lamp"), dark: S.at("lamp", "մթության"), bow: S.at("lamp", "ծիածանի"),
  scr: S.beat("screen"), red: S.at("screen", "կարմիրը"), green: S.at("screen", "կանաչը"), none: S.at("screen", "կետ"),
  clo: S.beat("closing"), cmp: S.at("closing", "համեմատում"),
  hookEnd: S.beat("reveal").start, last: S.at("closing", "Տեսողությունդ") - 0.1, end: stop(S),
});
type Tm = ReturnType<typeof times>;
type Shot = ShotOf<Tm>;
const DISC = "#AA5B00", R = 128, CX = 540, CY = 760, DIM = "#5B5148";

const Disc: React.FC<{ c?: string }> = ({ c = DISC }) => <div style={{ position: "absolute", left: CX - R, top: CY - R, width: 2 * R, height: 2 * R, borderRadius: R, background: c }} />;
// white from the outside in: `k` 0 = black, 1 = it touches the disc (it reaches one pixel under it, so no dark ring is left)
const White: React.FC<{ k: number }> = ({ k }) => { const r = lerp(1300, R - 1, k); return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${CX}px ${CY}px, #000000 ${r}px, #FFFFFF ${r + 0.8}px)` }} />; };
const Trick: Shot = ({ t, T }) => {
  const k = t < T.bac.start ? smooth((t - T.light + 0.5) / 1.1) : 1 - smooth((t - T.off + 0.35) / 0.6) + smooth((t - T.on + 0.35) / 0.6), say = (s: string, on: number, dim: boolean) => on < 0.02 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 84, color: dim ? DIM : "#2E2933", opacity: on }}>{s}</div>;
  return <><div style={{ position: "absolute", inset: 0, background: "#000000" }} /><White k={clamp01(k)} /><Disc />{say("Ի՞նչ գույն է սա", t < T.hookEnd ? 1 : 1 - ramp(t, T.hookEnd, 0.3), true)}{say("Շրջանը նույնն է", k > 0.98 ? ramp(t, T.brown - 0.2, 0.3) : 0, false)}</>;
};

// ---------------------------------------------------------------- lamps in the dark: every colour can glow, brown cannot
const Lamp: React.FC<{ x: number; c: string; k: number }> = ({ x, c, k }) => <group position={[x, 0, 0]}><Ball at={[0, 1.12, 0]} r={0.17} mat={clay(c, { emissive: c, glow: 1.1 * k, rough: 0.25 })} shadow={false} /><RBox at={[0, 0.9, 0]} size={[0.15, 0.14, 0.15]} r={0.03} mat={metal("#8A8F9A")} /><Seg a={[0, 0.84, 0]} b={[0, 0.3, 0]} r={0.022} mat={metal("#6B6474")} /><RBox at={[0, 0.27, 0]} size={[0.26, 0.05, 0.26]} r={0.02} mat={clay("#3A3646")} /></group>;
const Lamps: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.9, 0], h: 2.3, yaw: 0.14, pitch: 0.08 }, { at: T.why.start, dur: 8, c: [0, 0.9, 0], h: 2.15, yaw: -0.05, pitch: 0.08 }]), d = lerp(1, 0.04, smooth((t - T.ora) / Math.max(1, T.bri - T.ora + 0.3)));
  return (
    <>
      <Studio view={V} at={[0, 0.8, 0]} area={2.6} floor={false} bg="#0B0A10" light={0.35} ambient={0.35} keyDir={[-2.8, 5, 5]} fog={[5, 14]} fogColor="#0B0A10"><RBox at={[0, 0.2, 0]} size={[8, 0.1, 5]} r={0.02} mat={clay("#17151F", { rough: 0.9 })} />
        <Lamp x={0} c={d > 0.12 ? "#FF8C00" : "#3A2A1C"} k={d} /></Studio>
      <Tag x={540} y={1050} on={Math.min(1.05, pop(t, T.ora)) * smooth((d - 0.1) / 0.12)} bg="#5A4632" ink="#D8B58C" size={40}>մթության մեջ՝ նարնջագույն</Tag>
    </>
  );
};
// ---------------------------------------------------------------- how many times brighter: nine people, the disc on white gets darker by the number shown
const lin = (v: number) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
const shade = (n: number) => { const s = 1 / (0.4 * n); return `rgb(${lin(Math.min(1, s))},${lin(Math.min(1, 0.262 * s))},0)`; }; // #FF8C00 has 40% of white's light: turned down until white is n times brighter
const Ratio: Shot = ({ t, T }) => {
  const n = t < T.n5 ? lerp(2.5, 5, smooth((t - T.rat.start - 0.8) / Math.max(0.8, T.n5 - T.rat.start - 0.8))) : lerp(5, 14, smooth((t - T.n5 - 0.2) / Math.max(1, T.n14 - T.n5 + 1.2))), px = (v: number) => 150 + ((v - 1) / 15) * 780, b = ramp(t, T.n5 - 0.3, 0.4);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF" }} /><Disc c={shade(n)} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "#2E2933" }}>{n.toFixed(n < 10 ? 1 : 0).replace(".", ",")} անգամ</div>
      <div style={{ position: "absolute", left: 150, top: 1010, width: 780, height: 34, borderRadius: 17, background: "#E6E2EC" }} /><div style={{ position: "absolute", left: px(5), top: 1010, width: (px(14) - px(5)) * b, height: 34, borderRadius: 17, background: "#C98A4A" }} /><div style={{ position: "absolute", left: px(n) - 11, top: 992, width: 22, height: 70, borderRadius: 11, background: "#2E2933" }} />{[1, 5, 14].map((v) => <div key={v} style={{ position: "absolute", left: px(v) - 60, width: 120, top: 1072, textAlign: "center", fontFamily: FONT, fontWeight: 850, fontSize: 40, color: "#2E2933" }}>{v}</div>)}
    </>
  );
};
const Night: Shot = ({ t, T }) => {
  const bow = t >= T.bow - 0.35, V = shotAt(t, [{ at: 0, c: [0, 1.35, 0], h: 2.7, yaw: 0.16, pitch: 0.02 }, { at: T.lam.start, dur: 7, c: [0, 1.35, 0], h: 2.5, yaw: -0.05, pitch: 0.02 }]), W = shotAt(t, [{ at: 0, c: [0, 1.1, 0], h: 3.1, yaw: 0, pitch: 0.03 }, { at: T.bow - 0.35, dur: 5, c: [0, 1.1, 0], h: 2.9, yaw: 0, pitch: 0.03 }]), g = 0.75 + 0.1 * Math.sin(t * 3);
  return bow ? (
    <Studio view={W} at={[0, 1, 0]} area={4} floor={false} bg="#A9C6DA" keyDir={[-2.8, 5, 5]} light={2.2}><RBox at={[0, 2, -4]} size={[16, 9, 0.1]} r={0.01} mat={clay("#9DBBD0", { rough: 1 })} />
      {["#E8443A", "#F28A2E", "#F7D23E", "#5DBB63", "#4A90E2", "#5B5BD6", "#8E5BD0"].map((c, i) => <mesh key={c} position={[0, 0.15, -1.5]} material={clay(c, { rough: 0.6, emissive: c, glow: 0.45, opacity: 0.85 })}><torusGeometry args={[1.62 - i * 0.082, 0.042, 10, 90, Math.PI * clamp01((t - T.bow + 0.35) / 0.9)]} /></mesh>)}
      <Ball at={[-1.3, -0.75, -0.4]} r={[2.1, 1.2, 1]} mat={clay("#8DBB6A", { rough: 1 })} /><Ball at={[1.5, -0.85, 0]} r={[2.2, 1.2, 1]} mat={clay("#7FAE5C", { rough: 1 })} /></Studio>
  ) : (
    <>
      <Studio view={V} at={[0, 1.2, 0]} area={3} floor={false} bg="#171A2B" light={0.6} ambient={0.5} keyDir={[-2.8, 5, 5]} fog={[6, 18]} fogColor="#171A2B">{Array.from({ length: 14 }, (_, i) => <RBox key={i} at={[-4 + i * 0.62, rnd(`nb${i}`, 0.6, 1.5), -3.4]} size={[0.5, rnd(`nb${i}`, 0.6, 1.5) * 2, 0.5]} r={0.02} mat={clay("#232740", { rough: 0.95 })} />)}
        <Seg a={[0, -0.6, 0]} b={[0, 0.75, 0]} r={0.05} mat={metal("#5B6070")} /><RBox at={[0, 1.42, 0]} size={[0.56, 1.42, 0.34]} r={0.08} mat={clay("#2C2F3E", { rough: 0.5 })} />{([[1.86, "#5A2A2E", 0], [1.42, "#FF8C00", g], [0.98, "#23463A", 0]] as [number, string, number][]).map(([y, c, k]) => <React.Fragment key={y}><Ball at={[0, y, 0.15]} r={[0.17, 0.17, 0.07]} mat={clay(c, { emissive: k ? c : "#000000", glow: k, rough: 0.3 })} shadow={false} /><mesh position={[0, y + 0.02, 0.2]} rotation={[0.15, 0, 0]} material={clay("#1E212E")}><torusGeometry args={[0.195, 0.022, 8, 40, Math.PI]} /></mesh></React.Fragment>)}</Studio>
      <Tag p={[0.2, 1.42, 0.2]} view={V} dx={230} on={Math.min(1.05, pop(t, T.dark))} bg="#F9D7AE" size={40}>էլի նարնջագույն</Tag>
    </>
  );
};
const Phone: Shot = ({ t, T }) => {
  const V = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.35, yaw: 0.16, pitch: 0.06 }, { at: T.scr.start, dur: 9, c: [0, 0.98, 0], h: 2.2, yaw: -0.05, pitch: 0.06 }]), z = smooth((t - T.red + 0.9) / 0.7), r = ramp(t, T.red - 0.1, 0.3), g = ramp(t, T.green - 0.1, 0.3), no = ramp(t, T.none - 0.2, 0.3);
  return (
    <>
      <Studio view={V} at={[0, 0.9, 0]} area={2.8} bg="#E3EFF8" keyDir={[-2.8, 5, 5]} light={2.2}><RBox at={[0, 1.8, -1.2]} size={[10, 5.6, 0.1]} r={0.01} mat={clay("#D2E4F1", { rough: 0.95 })} />
        <group position={[-0.25, 1.0, 0]} rotation={[0, 0.12, 0]}><RBox at={[0, 0, 0]} size={[0.82, 1.6, 0.07]} r={0.07} mat={gloss("#2E2933")} /><RBox at={[0, 0, 0.035]} size={[0.74, 1.5, 0.012]} r={0.03} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.35 })} />{Array.from({ length: 12 }, (_, i) => <RBox key={i} at={[((i % 3) - 1) * 0.185, 0.33 - Math.floor(i / 3) * 0.215, 0.06]} size={[0.17, 0.2, 0.05]} r={0.018} mat={clay("#6B3E22", { rough: 0.45, coat: 0.4 })} />)}</group>
        {z > 0.02 ? <group position={[0.42, 1.12, 0.45]} scale={z}><mesh material={gloss("#3B3642")} castShadow><torusGeometry args={[0.4, 0.04, 16, 60]} /></mesh><mesh position={[0, 0, -0.01]} material={clay("#0E0D12", { rough: 0.6 })}><circleGeometry args={[0.39, 60]} /></mesh><Seg a={[0.28, -0.28, 0]} b={[0.56, -0.6, 0.05]} r={0.04} mat={clay("#8E5F36")} />
          {[-0.15, 0.15].flatMap((y) => [-1, 0, 1].map((i) => { const c = i < 0 ? `rgb(${Math.round(170 * r)},0,0)` : i === 0 ? `rgb(0,${Math.round(91 * g)},0)` : "#050508"; return <RBox key={`${i}${y}`} at={[i * 0.19, y, 0.012]} size={[0.14, 0.24, 0.012]} r={0.02} mat={keep(`blpx${c}`, () => clay(i > 0 ? "#050508" : "#000000", { emissive: i > 0 ? "#000000" : c, glow: i > 0 ? 0 : 1, rough: 1 }))} shadow={false} />; }))}</group> : null}</Studio>
      <Tag p={[0.23, 0.78, 0.45]} view={V} dy={130} dx={-30} on={r} bg="#F6CFCB" size={36}>կարմիր</Tag><Tag p={[0.42, 0.78, 0.45]} view={V} dy={196} dx={40} on={g} bg="#D9F2E0" size={36}>մի քիչ կանաչ</Tag><Tag x={540} y={250} on={no} bg="#E9CDB4" size={44}>շագանակագույն կետ չկա</Tag>
    </>
  );
};
const Still: Shot = () => <><div style={{ position: "absolute", inset: 0, background: "#FFFFFF" }} /><Disc /></>;

const Scene = film(times, (T) => [[-1, Trick], [T.why.start - 0.05, Lamps], [T.rat.start - 0.05, Ratio], [T.lam.start - 0.05, Night], [T.scr.start - 0.05, Phone], [T.clo.start - 0.05, Still]], "", "Տեսողությունդ|համեմատում է", { dip: "#1A1920", size: 84 });
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [{ t: T.light - 0.3, name: "whoosh" }, { t: T.brown, name: "ding" }, { t: T.off, name: "swish" }, { t: T.on, name: "whoosh" }, { t: T.ora, name: "pluck1" }, { t: T.n5, name: "pop" }, { t: T.n14 + 0.6, name: "ding" }, { t: T.dark, name: "pop" }, { t: T.bow - 0.2, name: "chime" }, { t: T.red, name: "pluck1" }, { t: T.green, name: "pluck2" }, { t: T.none, name: "thud" }, { t: T.cmp, name: "swish" }];
};
export const BROWN_LIGHT: StudioDef = { id: "BrownLight3D", short: "brown_light", page: ["#000000", "#000000"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"], dimCaps: (S) => { const T = times(S); return [[-1, T.light + 0.2], [T.off - 0.3, T.on - 0.1], [T.end + 0.1, 1e9]]; } };
