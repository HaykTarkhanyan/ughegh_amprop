// brain_freeze: why ice cream in the mouth hurts the forehead (03_shorts/brain_freeze: script, FACTS.md). 3D studio (DECISIONS #77).
//   hook      a big bite of ice cream; the forehead flares, not the mouth; the camera goes into the head (clay cross-section)
//   trigger   the ice cream slides over the palate and down the throat, both turn blue; then 77 heads, 39 of them ache
//   wires     two branches of one nerve meet at one station; the brain, our mascot, lights the wrong place
//   heart     the same mix-up doctors know: heart pain felt in the left arm
//   doubt     an artery whose blood speeds up; question marks: the cause is not known
//   pupil     the 8th-grade pupil's experiment: fast eaters 27%, slow eaters 13%
//   closing   eat slowly; the brain corrects the address
// Colours: blue = cold, red = pain, yellow = the nerve.
import React from "react";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { BROW, HeadSection, Nerve, PALATE, STATION, SWALLOW, WIRE_BROW, WIRE_PALATE, WIRE_UP } from "./anatomy";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, MiniHead, Puff, RBox, Seg, Studio, Tag, Toy, Tube, clay, curveAt, fade, gloss, joints, shotAt } from "./studio";
import type { ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/brain_freeze.json";

const ICE = "#FFF3E2";
const MINTY = "#BFE8DC";
const PAIN = "#E3203F";
const COLD = "#3FA9F5";

// a waffle cone with two scoops, its tip at the origin; bite 0..1 takes a piece off the top scoop
export const IceCream: React.FC<{ at: V3; rot?: V3; scale?: number; bite?: number; gone?: number }> = ({ at, rot = [0, 0, 0], scale = 1, bite = 0, gone = 0 }) => (
  <group position={at} rotation={rot} scale={scale}>
    <Lathe at={[0, 0, 0]} name="cone" pts={[[0.004, 0], [0.03, 0.05], [0.075, 0.17], [0.098, 0.235], [0.103, 0.25], [0.09, 0.252], [0, 0.25]]} mat={clay("#DDA15E", { rough: 0.8 })} />
    {[0.06, 0.12, 0.18].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2 + 0.18, 0, y * 9]} material={clay("#B97C3C", { rough: 0.8 })}><torusGeometry args={[0.014 + y * 0.38, 0.0045, 8, 40]} /></mesh>)}
    {gone < 0.97 ? <Ball at={[0, 0.3 - 0.05 * Math.max(0, gone * 2 - 1), 0]} r={[0.115, 0.1 * (1 - 0.8 * Math.max(0, gone * 2 - 1)), 0.115]} mat={clay("#F7A8BC", { rough: 0.5, coat: 0.25 })} /> : null}
    {gone > 0.9 ? null : [0, 1, 2, 3, 4, 5, 6].map((i) => <Ball key={i} at={[0.1 * Math.cos(i * 0.9), 0.255 - 0.012 * (i % 3), 0.1 * Math.sin(i * 0.9)]} r={0.028} mat={clay("#F7A8BC", { rough: 0.5, coat: 0.25 })} />)}
    {gone < 0.48 ? <Ball at={[0, 0.42 - 0.03 * bite - 0.14 * gone, 0]} r={[(0.1 - 0.012 * bite) * (1 - 0.6 * gone), (0.095 - 0.03 * bite) * (1 - 1.2 * gone), 0.1 * (1 - 0.6 * gone)]} mat={clay(ICE, { rough: 0.5, coat: 0.25 })} /> : null}
    {bite > 0.02 && gone < 0.05 ? <Ball at={[-0.045, 0.485 - 0.02 * bite, 0.03]} r={0.05 * bite} mat={clay("#F1DEC4", { rough: 0.9 })} shadow={false} /> : null}
  </group>
);

const times = (S: Timeline) => ({
  brow: S.at("hook", "ճակատդ"), frozen: S.at("hook", "Ուղեղդ"), mixed: S.at("hook", "հասցեն"),
  trig: S.beat("trigger"), palate: S.at("trigger", "քիմքիդ"), throat: S.at("trigger", "կոկորդիդ"), exp: S.at("trigger", "Մի"), icew: S.at("trigger", "սառցաջուր"), half: S.at("trigger", "կեսի"), sec: S.at("trigger", "Սովորաբար"),
  wires: S.beat("wires"), tri: S.at("wires", "եռորյակ"), other: S.at("wires", "մյուս"), meet: S.at("wires", "հանդիպում"), lost: S.at("wires", "չի"), put: S.at("wires", "Ցավը"),
  heart: S.beat("heart"), hw: S.at("heart", "Սրտի"), felt: S.at("heart", "երբեմն"), arm: S.at("heart", "ձախ"),
  doubt: S.beat("doubt"), noted: S.at("doubt", "Նկատել"), art: S.at("doubt", "զարկերակում"), fast: S.at("doubt", "արագանում"), unk: S.at("doubt", "Որն"),
  pupil: S.beat("pupil"), avoid: S.at("pupil", "խուսափել"), did: S.at("pupil", "Դա"), ate: S.at("pupil", "կերավ"), who: S.at("pupil", "աշակերտ"), n145: S.at("pupil", "145"), p27: S.at("pupil", "27"), p13: S.at("pupil", "13"), pub: S.at("pupil", "Հոդվածը"),
  close: S.beat("closing"), ifhurt: S.at("closing", "ճակատդ"), calm: S.at("closing", "մի՛"), slow: S.at("closing", "դանդաղ"), fine: S.at("closing", "ուղեղդ"), wrong: S.at("closing", "սխալ"),
});
type Tm = ReturnType<typeof times>;

// ---------------------------------------------------------------- shots
const Bite: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  // lift, bite, freeze: the hand comes up at 0.6 s, the bite lands at 1.5 s
  const up = ramp(t, 0.35, 0.8);
  const bite = ramp(t, 1.35, 0.2);
  const down = ramp(t, T.brow - 0.9, 0.6);
  const ouch = ramp(t, T.brow - 0.25, 0.25);
  const shake = ouch * Math.sin(t * 34) * 0.012;
  const hand: V3 = [lerp(-0.34, -0.165, up) - 0.16 * down, lerp(0.92, 1.1, up) - 0.14 * down, lerp(0.34, 0.33, up) + 0.04 * down];
  const pose: ToyPose = {
    arms: [{ to: hand, pole: [-1, -0.6, -0.2] }, ouch > 0.02 ? { to: [lerp(0.3, 0.13, ouch), lerp(0.9, 1.74, ouch), lerp(0.1, 0.24, ouch)], pole: [1, -0.4, 0] } : { swing: 0.05, bend: 0.3 }],
    lean: 0.03 - 0.05 * ouch, head: { pitch: 0.1 * bite * (1 - ouch) - 0.12 * ouch, roll: shake * 3, yaw: -0.1 * up + 0.1 * ouch },
    face: { open: ouch > 0.3 ? 0.55 : Math.max(0, during(t, 0.8, 1.55, 0.25) * 0.9), eyes: ouch > 0.3 ? 0.12 : 1, worry: ouch, smile: ouch > 0.3 ? -1 : 0.9, blush: 0.4 },
  };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.45, 0], h: 1.2, yaw: 0.22 }, { at: 0.1, dur: 4.5, c: [0, 1.5, 0], h: 0.98, yaw: -0.05 }]);
  const flare = ouch * (0.75 + 0.25 * Math.sin(t * 9));
  return (
    <>
      <Studio view={cam} at={[0, 1.3, 0]} area={1.6} fog={[6, 12]}>
        <Toy look={{ top: INKY.teal, hair: "#4A3428" }} pose={pose} onHead={
          <>
            <Ball at={[0, 0.095, 0.165]} r={[0.1, 0.05, 0.045]} mat={fade("#FF3B4E", 0.75 * flare, { emissive: "#FF1F3D", glow: 1, rough: 0.4 })} shadow={false} />
            {[-1, 0, 1].map((k) => <Seg key={k} a={[k * 0.13, 0.31 + 0.02 * flare - Math.abs(k) * 0.03, 0.15]} b={[k * 0.19, 0.31 + 0.1 * flare - Math.abs(k) * 0.045, 0.17]} r={0.012 * clamp01(ouch * 2)} mat={clay(PAIN, { emissive: PAIN, glow: 0.7 })} shadow={false} />)}
          </>
        }>
          <IceCream at={[hand[0] - 0.005, hand[1] - 0.11, hand[2] + 0.035]} rot={[-0.2, 0, -0.2]} bite={bite} />
        </Toy>
      </Studio>
      <Tag p={[0.42, 1.98, 0]} view={cam} on={pop(t, T.brow)} bg={PAIN} ink="#fff" size={42}>ցավ</Tag>
    </>
  );
};

const lumps = Array.from({ length: 7 }, (_, i) => ({ d: i * 0.035, o: [0, random(`lx${i}`) - 0.5, random(`lz${i}`) - 0.5] as V3, r: 0.055 + 0.03 * random(`lr${i}`) }));
const Section: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const hook = t < T.trig.start;
  const inD = t >= T.doubt.start - 0.05 && t < T.noted;
  const inW = (t >= T.wires.start - 0.05 && t < T.heart.start) || inD;
  const hit = inW && !inD ? ramp(t, T.put + 0.25, 0.25) : 0;
  const beatK = hit * (0.7 + 0.3 * Math.sin(t * 9));
  const inC = t >= T.close.start;
  const slide = hook ? ramp(t, T.frozen, 2.4) * 0.45 : inC ? 0 : clamp01((t - T.trig.start - 0.1) / 3.6);
  const cold = hook ? 0.6 * ramp(t, T.frozen + 0.8, 0.8) : inW ? 0.9 : inC ? 0.25 : ramp(t, T.palate, 0.5);
  const coldT = hook || inC ? 0 : inW ? 0.35 : ramp(t, T.throat, 0.5);
  const ache = hook ? 0.8 : inD ? 0.35 : inW ? Math.max(0.05, 1.15 * ramp(t, T.put, 0.4)) : inC ? 1 - ramp(t, T.wrong - 0.3, 0.6) : 0.35 + 0.5 * ramp(t, T.throat + 0.4, 0.6);
  // pulses: from the palate to the station again and again; the second branch glows when it is named; then up to the brain
  const loop = (t0: number, per = 1.25) => (t < t0 ? -1 : (((t - t0) % per) / per) * 1.35);
  const pPal = inW ? loop(T.tri - 0.1) : -1;
  const pBrow = inW ? during(t, T.other, T.meet + 1.2) * 1.0 > 0 ? loop(T.other) : -1 : -1;
  const pUp = inW ? loop(T.meet + 0.3) : -1;
  const wireOn = inW ? ramp(t, T.wires.start + 0.2, 1.0) : inC ? 1 : 0;
  const wire2 = inW ? ramp(t, T.other - 0.2, 0.8) : inC ? 1 : 0;
  const puzzled = inW && (inD || (t > T.lost - 0.2 && t < T.put));
  const cam = shotAt(t, [
    { at: 0, c: [0.02, -0.12, 0.1], h: 2.75, yaw: 0.35, pitch: 0.06 },
    { at: T.frozen, dur: 3.2, c: [0.02, -0.1, 0.1], h: 2.55, yaw: -0.08 },
    { at: T.trig.start - 0.05, c: [0.3, -0.62, 0.1], h: 1.55, yaw: 0.4, pitch: -0.02 },
    { at: T.trig.start + 0.1, dur: 4, c: [0.24, -0.72, 0.1], h: 1.5, yaw: -0.12 },
    { at: T.wires.start - 0.05, c: [0.12, 0.02, 0.1], h: 2.2, yaw: 0.35, pitch: 0.05 },
    { at: T.wires.start + 0.3, dur: 7, c: [0.12, 0.05, 0.1], h: 2.05, yaw: -0.2 },
    { at: T.put - 0.15, dur: 0.8, c: [0.5, 0.5, 0.1], h: 1.5, yaw: 0.16 },
    { at: T.doubt.start - 0.05, c: [0.05, 0.0, 0.1], h: 2.15, yaw: -0.25 },
    { at: T.doubt.start, dur: 2.2, c: [0.05, 0.02, 0.1], h: 2.0, yaw: 0.05 },
    { at: T.close.start - 0.05, c: [0.02, -0.12, 0], h: 2.6, yaw: 0.25 },
    { at: T.close.start + 0.1, dur: 6, c: [0.02, -0.1, 0], h: 2.5, yaw: -0.1 },
  ]);
  const mouthful = curveAt(SWALLOW, slide);
  const bf = inC ? { eyes: 1, smile: t > T.wrong ? 1 : -0.4, look: [t > T.wrong ? 0.8 : 1, t > T.wrong ? -1 : 0.6] as [number, number] } : puzzled ? { eyes: 1, look: [Math.sin(t * 7), -0.4] as [number, number], smile: -0.6, brow: 1 }
    : inW && t > T.put ? { eyes: 1, look: [1, 0.7] as [number, number], open: 0.6, brow: 0.6 } : hook ? { eyes: 1, smile: 0.4, look: [0.6, -0.5] as [number, number] } : { eyes: 1, look: [0.8, -1] as [number, number], smile: -0.2 };
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.2} floor={false} keyDir={[-2.4, 3.6, 5.2]} light={2.3}>
        <HeadSection open cold={cold} coldThroat={coldT} ache={ache * (0.8 + 0.2 * Math.sin(t * 8))} brainFace={bf} tongueUp={during(t, T.trig.start, T.exp) * (0.5 + 0.5 * Math.sin(t * 4))}>
          {slide > 0 && slide < 0.985 ? lumps.map((l, i) => {
            const p = curveAt(SWALLOW, Math.max(0, slide - l.d));
            return <Ball key={i} at={[p.x + l.o[0] * 0.05, p.y + l.o[1] * 0.05, p.z + l.o[2] * 0.06]} r={l.r * (slide > 0.55 ? 0.75 : 1)} mat={clay(i % 2 ? ICE : "#FBC3D0", { rough: 0.45, coat: 0.3 })} />;
          }) : null}
          {cold > 0.3 && !inC ? Array.from({ length: 9 }, (_, i) => {
            const k = (t * 0.5 + i / 9) % 1;
            const p = curveAt(PALATE, random(`cx${i}`));
            return <Ball key={i} at={[p.x + 0.02 * Math.sin(t * 3 + i), p.y - 0.03 - 0.16 * k, 0.36 + 0.12 * k]} r={0.022 * (1 - k)} mat={clay("#DDF3FF", { emissive: COLD, glow: 0.5 })} shadow={false} />;
          }) : null}
          <Nerve name="pal" pts={WIRE_PALATE} on={wireOn} pulse={pPal} />
          <Nerve name="brow" pts={WIRE_BROW} on={wire2} pulse={pBrow} color="#F2A541" />
          <Nerve name="up" pts={WIRE_UP} on={wire2} pulse={pUp} color={PAIN} />
          {wireOn > 0.9 ? <Ball at={STATION} r={0.075 + 0.02 * during(t, T.meet, T.meet + 1.2) * Math.abs(Math.sin(t * 6))} mat={gloss("#F7B500", { emissive: "#F7B500", glow: 0.35 })} /> : null}
          {wireOn > 0.5 ? <Ball at={WIRE_PALATE[0]} r={0.045} mat={gloss(COLD, { emissive: COLD, glow: 0.4 })} /> : null}
          {wire2 > 0.1 ? <Ball at={BROW} r={0.05} mat={gloss(inW && t > T.put ? PAIN : "#F2A541", { emissive: inW && t > T.put ? PAIN : "#F2A541", glow: 0.4 })} /> : null}
          {hit > 0.02 ? [-0.35, 0.1, 0.55, 1.0].map((a, i) => <Seg key={i} a={[BROW[0] + 0.02 + Math.cos(a) * 0.17, BROW[1] + 0.03 + Math.sin(a) * 0.17, 0.3]} b={[BROW[0] + 0.02 + Math.cos(a) * (0.19 + 0.17 * beatK), BROW[1] + 0.03 + Math.sin(a) * (0.19 + 0.17 * beatK), 0.3]} r={0.026} mat={clay(PAIN, { emissive: PAIN, glow: 0.7 })} shadow={false} />) : null}
          <group visible={mouthful.x > 9} />
        </HeadSection>
      </Studio>
      {hook ? <Tag p={[-0.1, 1.42, 0.3]} view={cam} on={pop(t, T.mixed)} bg="#FFD43B" size={40}>հասցեն՝ ճակա՞տ</Tag> : null}
      {!hook && !inW && !inC ? (
        <>
          <Tag p={[0.42, -0.36, 0.3]} view={cam} dy={-64} on={pop(t, T.palate) * during(t, T.palate, T.exp)} bg={COLD} ink="#fff" size={40}>քիմք</Tag>
          <Tag p={[-0.09, -0.74, 0.3]} view={cam} dx={-135} on={pop(t, T.throat) * during(t, T.throat, T.exp)} bg={COLD} ink="#fff" size={40}>կոկորդ</Tag>
        </>
      ) : null}
      {inW ? (
        <>
          <Tag p={WIRE_PALATE[0]} view={cam} dy={78} on={pop(t, T.wires.start + 0.5) * (1 - hit)} bg={COLD} ink="#fff" size={38}>քիմք</Tag>
          <Tag p={BROW} view={cam} dy={-84 - 150 * hit} dx={20 - 60 * hit} on={inD ? 1 : pop(t, T.other + 0.2)} bg={t > T.put && !inD ? PAIN : "#FFFFFF"} ink={t > T.put && !inD ? "#fff" : "#2E2933"} size={38 + 12 * hit}>ճակատ</Tag>
          <Tag p={STATION} view={cam} dx={-150} dy={70} on={pop(t, T.meet) * (1 - hit)} bg="#FFD43B" size={38}>կայարան</Tag>
          {puzzled && !inD ? <Tag p={[0.05, 1.12, 0.4]} view={cam} on={pop(t, T.lost - 0.15)} size={64} line="#E3203F" ink={PAIN}>?</Tag> : null}
          {inD ? <Tag p={STATION} view={cam} dy={-88} on={pop(t, T.doubt.start + 0.25)} size={84} line="#E3203F" ink={PAIN}>?</Tag> : null}
          {inD ? <Tag x={540} y={236} on={pop(t, T.doubt.start + 0.45)} bg="#FFD43B" size={50}>դեռ վարկած է</Tag> : null}
        </>
      ) : null}
      {inC && t > T.fine ? (() => {
        const m = ramp(t, T.wrong - 0.1, 0.8), ok = m > 0.55;
        return <Tag p={[lerp(0.75, 0.42, m) - 0.35 * Math.sin(Math.PI * m), lerp(0.6, -0.36, m), 0.3]} view={cam} dy={lerp(-90, 92, m)} on={pop(t, T.fine) * (1 + 0.12 * during(t, T.wrong + 0.45, T.wrong + 0.8, 0.12))} bg={ok ? COLD : PAIN} ink="#fff" size={46}>{ok ? "քիմք" : "ճակա՞տ"}</Tag>;
      })() : null}
    </>
  );
};

// 77 people drank ice water fast; 39 got the headache
const N = 77;
const ACHE = new Set(Array.from({ length: N }, (_, i) => i).sort((a, b) => random(`o${a}`) - random(`o${b}`)).slice(0, 39));
const HAIRS = ["#4A3428", "#2C2430", "#8A5A35", "#B98A4E", "#6B3A2E"];
const Crowd: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.1, 0], h: 4.4, yaw: 0.28, pitch: 0.62 }, { at: T.exp - 0.3, dur: 7, c: [0, 0.1, 0], h: 4.2, yaw: -0.12, pitch: 0.55 }]);
  let shown = 0;
  const items = Array.from({ length: N }, (_, i) => {
    const row = Math.floor(i / 9);
    const inRow = row === 8 ? 5 : 9;
    const x = ((i % 9) - (inRow - 1) / 2) * 0.46;
    const z = (row - 4) * 0.52;
    const k = pop(t, T.exp - 0.3 + 0.012 * i);
    const hurts = ACHE.has(i);
    const h = hurts ? ramp(t, T.half - 0.35 + 0.02 * (i % 20), 0.3) : 0;
    if (h > 0.5) shown += 1;
    // it passes in under half a minute
    return { i, x, z, k, h: h * (1 - ramp(t, T.sec + 0.7 + 0.03 * (i % 17), 0.7)) };
  });
  const clock = ramp(t, T.sec, 0.3);
  const glass = pop(t, T.icew - 0.45) * (1 - ramp(t, T.half - 0.3, 0.3));
  const drunk = ramp(t, T.icew + 0.3, 1.0);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={3.4} fog={[9, 17]}>
        {items.map(({ i, x, z, k, h }) => k <= 0.01 ? null : (
          <group key={i} position={[x, 0.2 * k + 0.05 * h * Math.abs(Math.sin(t * 9 + i)), z]} scale={Math.max(0.01, k)}>
            <MiniHead at={[0, 0, 0]} r={0.185} hair={HAIRS[i % 5]} mood={h > 0.5 ? "ouch" : "ok"} glow={h * 0.55} color={h > 0.5 ? "#F2A08F" : ["#F7CBA6", "#EDB98F", "#FAD8BA"][i % 3]} look={0.25 * Math.sin(i)} tip={-0.5} />
          </group>
        ))}
        {glass > 0.02 ? (
          <group position={[0, 0.5, 1.7]} rotation={[0.18, 0.3, 0]} scale={2.1 * glass}>
            <Lathe at={[0, 0, 0]} name="bigglass" pts={[[0, 0], [0.17, 0.002], [0.185, 0.02], [0.225, 0.5], [0.213, 0.5], [0.175, 0.03], [0, 0.028]]} mat={clay("#E8F6FC", { opacity: 0.4, rough: 0.05, coat: 1, env: 1.4 })} />
            <mesh position={[0, 0.035 + 0.19 * (1 - 0.85 * drunk), 0]} scale={[1, Math.max(0.05, 1 - 0.85 * drunk), 1]} material={clay("#5BB8F0", { opacity: 0.75, rough: 0.05, coat: 0.6 })}><cylinderGeometry args={[0.205, 0.172, 0.38, 40]} /></mesh>
            {[[-0.07, 0.4, 0.06, 0.4], [0.08, 0.39, -0.02, 1.1], [0.0, 0.31, 0.09, 0.8], [-0.03, 0.43, -0.09, 2.0]].map(([x, y, z, a], i) => <RBox key={i} at={[x, y - 0.29 * drunk + 0.01 * Math.sin(t * 4 + i), z]} size={[0.1, 0.1, 0.1]} r={0.02} rot={[a, a * 2 + t * 0.4, 0.3]} mat={clay("#F2FBFF", { opacity: 0.85, rough: 0.08, coat: 1, env: 1.3 })} />)}
          </group>
        ) : null}
      </Studio>
      <Tag x={350} y={236} on={pop(t, T.exp + 0.1)} size={54}>77 հոգի</Tag>
      <Tag x={745} y={236} on={pop(t, T.half - 0.2)} bg={PAIN} ink="#fff" size={54}>{shown}</Tag>
      <Tag x={540} y={1052} on={pop(t, T.sec) * clock} bg="#FFD43B" size={46}>կես րոպեից պակաս</Tag>
    </>
  );
};

const HEART_L: [number, number][] = [[0, -0.1], [0.055, -0.05], [0.09, 0.0], [0.092, 0.045], [0.06, 0.075], [0.025, 0.068], [0, 0.04], [-0.025, 0.068], [-0.06, 0.075], [-0.092, 0.045], [-0.09, 0.0], [-0.055, -0.05]];
const HeartShot: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const beat = 1 + 0.12 * Math.pow(Math.abs(Math.sin((t - T.hw) * 4.2)), 6);
  const k = ramp(t, T.felt, 1.0);
  const cam = shotAt(t, [{ at: 0, c: [0.03, 1.22, 0], h: 1.6, yaw: -0.3 }, { at: T.heart.start, dur: 5, c: [0.05, 1.24, 0], h: 1.42, yaw: 0.22 }]);
  const pose: ToyPose = { arms: [{ swing: 0.03, out: 0.13, bend: 0.25 }, { swing: 0.12, out: 0.4 + 0.04 * k * Math.sin(t * 5), bend: 0.45 }], face: { worry: 0.9, smile: -0.7, eyes: 1, look: [0.7, -0.8] }, head: { yaw: 0.32 * k, pitch: 0.16 * k } };
  // the pain runs from the heart to the shoulder and down the arm; the arm glows
  const J = joints(pose).arms[1];
  const pul = 0.45 + 0.08 * Math.round(2 * Math.abs(Math.sin(t * 4)));
  const red = clay("#FF3B4E", { opacity: pul, emissive: "#FF1F3D", glow: 0.75 });
  const up = clamp01(k * 2 - 0.5), lo = clamp01(k * 2 - 1.1);
  const v = (q: { x: number; y: number; z: number }): V3 => [q.x, q.y, q.z];
  const line: V3[] = [[0.05, 1.12, 0.17], [0.1, 1.2, 0.165], [0.16, 1.26, 0.12], [J.sh.x + 0.01, J.sh.y - 0.01, 0.085]];
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={1.7} fog={[6, 12]}>
        <Toy look={{ top: "#8FC9BE", hair: "#8D8D95", style: "short", logo: false }} pose={pose}>
          <group position={[0.045, 1.12, 0.165]} scale={1.05 * beat}><Lump /></group>
          <Tube name="heart-arm" pts={line} r={0.02} to={clamp01(k * 2)} mat={clay(PAIN, { emissive: PAIN, glow: 0.8, rough: 0.35 })} shadow={false} />
          {up > 0.02 ? <Seg a={v(J.sh)} b={v(J.sh.clone().lerp(J.mid, up))} r={0.083} mat={red} shadow={false} /> : null}
          {lo > 0.02 ? <Seg a={v(J.mid)} b={v(J.mid.clone().lerp(J.end, lo))} r={0.077} mat={red} shadow={false} /> : null}
        </Toy>
      </Studio>
      <Tag p={[-0.32, 1.32, 0.2]} view={cam} on={pop(t, T.hw)} bg={PAIN} ink="#fff" size={42}>սիրտ</Tag>
      <Tag p={[0.5, 0.84, 0.1]} view={cam} dx={40} on={pop(t, T.arm - 0.35)} bg="#FFFFFF" size={42}>ձախ ձեռք</Tag>
    </>
  );
};
const Lump: React.FC = () => <Puff name="heart" pts={HEART_L} depth={0.03} bevel={0.028} mat={gloss("#D7263D", { emissive: "#D7263D", glow: 0.25 })} />;

const VESSEL: V3[] = [[-2.6, -0.5, 0], [-1.2, -0.1, 0.2], [0, 0.15, 0.1], [1.2, 0.0, -0.2], [2.6, 0.5, 0]];
const Artery: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  // distance run by the cells: the speed grows on «արագանում»
  const dt = Math.max(0, t - T.fast);
  const run = (t - T.noted) * 0.13 + 0.2 * Math.min(1.2, dt) * dt * 0.5 + (dt > 1.2 ? 0.24 * (dt - 1.2) * 0.5 : 0);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.02, 0], h: 2.9, yaw: -0.35, pitch: 0.16 }, { at: T.noted, dur: 7, c: [0, 0.02, 0], h: 2.6, yaw: 0.25, pitch: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.6} floorY={-0.95} fog={[7, 14]}>
        <Tube name="vessel" pts={VESSEL} r={0.52} mat={clay("#E98A8F", { opacity: 0.35, rough: 0.2, coat: 0.6 })} />
        <Tube name="vessel-w" pts={VESSEL.map(([x, y, z]) => [x, y - 0.02, z - 0.03] as V3)} r={0.55} mat={clay("#C9505E", { side: 1, rough: 0.7 })} shadow={false} />
        {Array.from({ length: 46 }, (_, i) => {
          const k = (random(`vk${i}`) + run) % 1;
          const p = curveAt(VESSEL, k);
          const a = random(`va${i}`) * Math.PI * 2;
          const q = 0.36 * Math.sqrt(random(`vr${i}`));
          return (
            <group key={i} position={[p.x, p.y + q * Math.sin(a), p.z + q * Math.cos(a)]} rotation={[a + t * 1.3, a * 2 + t, 0]}>
              <mesh material={gloss("#D7263D")} castShadow scale={[1, 1, 0.75]}><torusGeometry args={[0.075, 0.05, 14, 28]} /></mesh>
              <Ball at={[0, 0, 0]} r={[0.07, 0.07, 0.022]} mat={gloss("#B71C30")} shadow={false} />
            </group>
          );
        })}
      </Studio>
      <Tag x={540} y={330} on={pop(t, T.noted + 0.5)} size={46}>ուղեղի զարկերակ</Tag>
      {[[250, 520], [835, 470], [560, 985]].map(([x, y], i) => <Tag key={i} x={x} y={y} on={pop(t, T.unk + 0.14 * i)} size={74 - 8 * i} line={PAIN} ink={PAIN}>?</Tag>)}
    </>
  );
};

const Eater: React.FC<{ x: number; z: number; t: number; fast: boolean; hurt: number; i: number; gone: number }> = ({ x, z, t, fast, hurt, i, gone }) => {
  const f = fast ? 3.4 : 0.75;
  const c = 0.5 - 0.5 * Math.cos((t * f + i * 0.37) * Math.PI * 2);
  const hy = gone > 0.97 ? 0.92 : lerp(0.95, 1.1, c) - 0.06 * hurt;
  return (
    <Toy at={[x, 0, z]} yaw={x > 0 ? -0.22 : 0.22} scale={0.8} look={{ top: fast ? "#F2A541" : INKY.teal, hair: HAIRS[(i * 2 + (fast ? 1 : 0)) % 5], style: (["curly", "bob", "short", "bun"] as const)[(i + (fast ? 2 : 0)) % 4], legs: "#4A5578" }}
      pose={{ arms: [{ to: [-0.165, hy, 0.33], pole: [-1, -0.6, -0.2] }, hurt > 0.3 ? { to: [0.13, 1.72, 0.22], pole: [1, -0.4, 0] } : { swing: 0, bend: 0.4 }], head: { pitch: 0.1 * c }, face: hurt > 0.3 ? { eyes: 0.1, worry: 1, open: 0.5 } : { open: c > 0.7 ? 0.6 : 0, smile: 0.8, eyes: 1 } }}
      onHead={hurt > 0.05 ? <Ball at={[0, 0.095, 0.165]} r={[0.1, 0.05, 0.045]} mat={fade("#FF3B4E", 0.75 * hurt, { emissive: "#FF1F3D", glow: 1 })} shadow={false} /> : undefined}>
      <IceCream at={[-0.17, hy - 0.11, 0.365]} rot={[-0.2, 0, -0.2]} scale={0.95} gone={gone} />
    </Toy>
  );
};
const Pupil: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const bars = ramp(t, T.p27 - 0.5, 0.6);
  const cam = shotAt(t, [
    { at: 0, c: [0, 1.0, 1.0], h: 1.45, yaw: 0.3 }, { at: T.did - 0.2, dur: 3.2, c: [0, 1.02, 1.0], h: 1.25, yaw: -0.05 },
    { at: T.n145 - 0.5, dur: 1.1, c: [0, 0.95, -0.2], h: 3.75, yaw: -0.06, pitch: 0.12 }, { at: T.n145 + 0.8, dur: 6, c: [0, 1.0, -0.2], h: 3.75, yaw: 0.12 },
    { at: T.pub - 0.3, dur: 0.9, c: [0.42, 1.0, 0.7], h: 2.0, yaw: -0.1, pitch: 0.06 },
  ]);
  const h27 = 0.27 * 7.6 * bars;
  const h13 = 0.13 * 7.6 * ramp(t, T.p13 - 0.4, 0.5);
  const eaters = ramp(t, T.n145 - 0.4, 0.6) * (1 - ramp(t, T.pub - 0.3, 0.4));
  const note = ramp(t, T.pub, 0.5);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={3.4} fog={[10, 18]}>
        <Toy at={[0, 0, 1.2 - 0.3 * ramp(t, T.n145 - 0.5, 1)]} scale={0.74} look={{ top: "#7FB7E6", hair: "#6B3A2E", style: "short", legs: "#3B4668" }}
          pose={{ arms: [{ to: [-0.08, 1.12, 0.3], pole: [-1, -1, 0] }, { to: [0.12, 1.16 + 0.03 * Math.sin(t * 8), 0.31], pole: [1, -1, 0] }], face: { smile: note > 0.5 ? 1 : 0.7, open: note > 0.5 ? 0.5 : 0, eyes: 1, look: [0, note > 0.5 ? 0 : -0.8] }, head: { pitch: note > 0.5 ? -0.05 : 0.18 } }}
          onHead={<>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.075, 0.02, 0.193]} rotation={[0, s * 0.3, 0]} material={gloss("#2B2530")}><torusGeometry args={[0.046, 0.007, 10, 32]} /></mesh>)}<Seg a={[-0.03, 0.025, 0.204]} b={[0.03, 0.025, 0.204]} r={0.006} mat={gloss("#2B2530")} /></>}>
          <group position={[0.02, 1.13, 0.35]} rotation={[-0.75, 0, 0]}>
            <RBox at={[0, 0, 0]} size={[0.27, 0.35, 0.016]} r={0.008} mat={clay(INKY.wood)} />
            <RBox at={[0, -0.01, 0.011]} size={[0.235, 0.3, 0.006]} r={0.003} mat={clay("#FFFFFF")} />
            {[0, 1, 2, 3].map((i) => <RBox key={i} at={[-0.01, 0.09 - i * 0.055, 0.016]} size={[0.16 - 0.03 * (i % 2), 0.011, 0.003]} r={0.001} mat={clay("#B9B2BE")} shadow={false} />)}
            <RBox at={[0, 0.172, 0.014]} size={[0.09, 0.03, 0.02]} r={0.006} mat={clay(INKY.dark)} />
          </group>
        </Toy>
        {eaters > 0.02 ? (
          <group scale={[1, 1, 1]} position={[0, -2.2 * (1 - eaters), -0.9]}>
            {[0, 1].map((i) => <Eater key={`f${i}`} x={-1.5 + i * 0.68} z={0.12 * i} t={t} fast hurt={i === 0 ? ramp(t, T.p27, 0.3) : 0} i={i} gone={ramp(t, T.ate - 0.6 + 0.15 * i, 1.5)} />)}
            {[0, 1].map((i) => <Eater key={`s${i}`} x={0.82 + i * 0.68} z={0.12 * (1 - i)} t={t} fast={false} hurt={0} i={i + 3} gone={0.42 * clamp01((t - T.ate + 0.6) / 7)} />)}
          </group>
        ) : null}
        {eaters > 0.02 && bars > 0.01 ? (
          <group position={[0, -2.6 * (1 - eaters), -1.75]}>
            <RBox at={[-1.2, h27 / 2, 0]} size={[1.25, Math.max(0.02, h27), 0.4]} r={0.05} mat={gloss(PAIN)} />
            {h13 > 0.02 ? <RBox at={[1.2, h13 / 2, 0]} size={[1.25, h13, 0.4]} r={0.05} mat={gloss(INKY.teal)} /> : null}
          </group>
        ) : null}
        {note > 0.01 ? (
          <group position={[0.95, lerp(2.8, 1.02, note), 0.8]} rotation={[-0.1, -0.35 + 0.05 * Math.sin(t * 2), 0.06]}>
            <RBox at={[0, 0, 0]} size={[0.74, 1.0, 0.045]} r={0.02} mat={clay("#FFFFFF", { rough: 0.4, coat: 0.4 })} />
            <RBox at={[0, 0.36, 0.024]} size={[0.66, 0.2, 0.008]} r={0.004} mat={clay("#1E5AA8")} shadow={false} />
            {[0, 1, 2, 3, 4, 5].map((i) => <RBox key={i} at={[i % 2 ? 0.17 : -0.17, 0.16 - Math.floor(i / 2) * 0.2, 0.024]} size={[0.28, 0.13, 0.004]} r={0.002} mat={clay("#D9DCE3")} shadow={false} />)}
          </group>
        ) : null}
      </Studio>
      <Tag x={540} y={250} on={pop(t, T.who) * (1 - ramp(t, T.n145 - 0.4, 0.3))} bg="#FFD43B" size={52}>8-րդ դասարան</Tag>
      <Tag x={540} y={236} on={pop(t, T.n145) * eaters} size={52}>145 դպրոցական</Tag>
      <Tag p={[-1.2, h27, -1.55]} view={cam} dy={-52} on={pop(t, T.p27) * eaters} bg={PAIN} ink="#fff" size={54}>27%</Tag>
      <Tag p={[1.2, Math.max(h13, 1.5), -1.55]} view={cam} dy={-40} on={pop(t, T.p13) * eaters} bg={INKY.teal} ink="#fff" size={54}>13%</Tag>
      <Tag p={[-1.16, 0, 0.4]} view={cam} dy={30} on={pop(t, T.ate - 0.5) * eaters} size={34}>արագ՝ 5 վրկ</Tag>
      <Tag p={[1.16, 0, 0.4]} view={cam} dy={30} on={pop(t, T.ate - 0.2) * eaters} size={34}>դանդաղ՝ 30 վրկ</Tag>
      <Tag p={[0.96, 1.39, 0.86]} view={cam} on={note > 0.9 ? 1 : 0} bg="#1E5AA8" line="#1E5AA8" ink="#fff" size={44}>BMJ</Tag>
    </>
  );
};

const Ask: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.82, 0], h: 2.1, yaw: 0.3, pitch: 0.14 }, { at: T.pupil.start, dur: 2.4, c: [0, 0.82, 0], h: 1.9, yaw: -0.1, pitch: 0.1 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={1.8} fog={[7, 14]}>
        <IceCream at={[0, 0.1 + 0.03 * Math.sin(t * 2.6), 0]} rot={[0, t * 1.1, 0.06 * Math.sin(t * 1.8)]} scale={2.7} />
      </Studio>
      {[[255, 560], [835, 480], [815, 800]].map(([x, y], i) => <Tag key={i} x={x} y={y} on={pop(t, T.avoid - 0.15 + 0.16 * i)} size={84 - 10 * i} bg="#FFD43B">?</Tag>)}
    </>
  );
};

const Slow: React.FC<{ t: number; T: Tm }> = ({ t, T }) => {
  const c = 0.5 - 0.5 * Math.cos((t - T.close.start) * 2.2);
  const ache = ramp(t, T.ifhurt + 0.1, 0.25) * (1 - ramp(t, T.calm + 0.15, 0.4));
  const flare = ache * (0.75 + 0.25 * Math.sin(t * 9));
  const hy = lerp(0.98, 1.09, c * (1 - ache));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.46, 0], h: 1.15, yaw: -0.3 }, { at: T.close.start, dur: 5, c: [0, 1.5, 0], h: 1.0, yaw: 0.02 }]);
  return (
    <Studio view={cam} at={[0, 1.3, 0]} area={1.6} fog={[6, 12]}>
      <Toy look={{ top: INKY.teal, hair: "#4A3428" }} pose={{ arms: [{ to: [-0.165 - 0.12 * ache, hy, 0.33], pole: [-1, -0.6, -0.2] }, ache > 0.02 ? { to: [lerp(0.3, 0.13, ache), lerp(0.9, 1.74, ache), lerp(0.1, 0.24, ache)], pole: [1, -0.4, 0] } : { swing: 0.05, bend: 0.3 }], head: { yaw: -0.1, pitch: 0.06 * c - 0.1 * ache, roll: 0.05 * Math.sin(t * 1.5) },
        face: ache > 0.4 ? { eyes: 0.12, worry: 1, smile: -1, open: 0.5, blush: 0.5 } : { smile: 1, eyes: c > 0.6 && t < T.ifhurt ? 0.12 : 1, open: c > 0.85 && t < T.ifhurt ? 0.2 : 0, blush: 0.7 } }}
        onHead={ache > 0.02 ? (
          <>
            <Ball at={[0, 0.095, 0.165]} r={[0.1, 0.05, 0.045]} mat={fade("#FF3B4E", 0.75 * flare, { emissive: "#FF1F3D", glow: 1, rough: 0.4 })} shadow={false} />
            {[-1, 0, 1].map((k) => <Seg key={k} a={[k * 0.13, 0.31 + 0.02 * flare - Math.abs(k) * 0.03, 0.15]} b={[k * 0.19, 0.31 + 0.1 * flare - Math.abs(k) * 0.045, 0.17]} r={0.012 * clamp01(ache * 2)} mat={clay(PAIN, { emissive: PAIN, glow: 0.7 })} shadow={false} />)}
          </>
        ) : undefined}>
        <IceCream at={[-0.17 - 0.12 * ache, hy - 0.11, 0.365]} rot={[-0.2, 0, -0.2]} bite={0.4} />
      </Toy>
    </Studio>
  );
};

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6;
  // [from, picture], with a short cream dip between them
  const plan: [number, React.FC<{ t: number; T: Tm }>][] = [[-1, Bite], [T.frozen - 0.15, Section], [T.trig.start - 0.05, Section], [T.exp - 0.35, Crowd], [T.wires.start - 0.05, Section], [T.heart.start - 0.05, HeartShot], [T.doubt.start - 0.05, Section],
    [T.noted - 0.05, Artery], [T.pupil.start - 0.05, Ask], [T.did - 0.2, Pupil], [T.close.start - 0.05, Slow], [T.fine - 0.3, Section], [end + 0.25, Bite]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.frozen + 1.2 ? <Title text="Պաղպաղակը բերանումդ է,|ցավում է ճակատդ" on={1 - ramp(t, T.frozen + 0.6, 0.4)} size={66} /> : null}
      {t > T.wrong ? <Title text="Ուղեղդ չի սառել,|հասցեն է շփոթել" on={ramp(t, T.wrong, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {t > end + 0.3 ? <Title text="Պաղպաղակը բերանումդ է,|ցավում է ճակատդ" on={ramp(t, end + 0.3, 0.4)} size={66} /> : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: 1.4, name: "pop" }, { t: T.brow, name: "thud" }, { t: T.frozen - 0.45, name: "whoosh" }, { t: T.palate, name: "pluck1" }, { t: T.throat, name: "pluck2" }, { t: T.half, name: "ding" },
    { t: T.meet, name: "pluck3" }, { t: T.put, name: "thud" }, { t: T.arm, name: "ding" }, { t: T.pupil.start - 0.35, name: "whoosh" }, { t: T.p27, name: "pluck1" }, { t: T.p13, name: "pluck2" }, { t: T.pub + 0.35, name: "thud" }, { t: T.wrong + 0.35, name: "chime" },
  ];
};
export const BRAIN_FREEZE: StudioDef = { id: "BrainFreeze", short: "brain_freeze", page: ["#EAF4FA", "#B5D6E8"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
export { MINTY };
