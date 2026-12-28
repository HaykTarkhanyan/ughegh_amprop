// "Why do rivals open side by side?" (rival_shops): two coffee carts on Northern Avenue, as a model in a small town (1 unit = 100 m, one person = 10 m) and close up.
//   street  each cart in the middle of its half        guess   the blue one floats, where to?          jump   right beside the rival
//   leap    they hop over each other to the middle     cost    the average walk as bars, 56 and 112 m   price  prices go down in turns; petrol stations keep apart
//   real    a grocer's sales (1 crate = 2%) when a cheap-goods shop opens far away, then wall to wall
// Colours: blue = you, red = the rival, orange = how far people walk, green = the grocer, purple = the new shop. Numbers and sources: rival_shops/FACTS.md.
import React from "react";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import RAW from "../data/rival_shops.json";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, RBox, Seg, Studio, Tag, Toy, clay, gloss, shotAt, walk } from "./studio";
import type { ToyLook, ToyPose, View } from "./studio";
import { ss } from "./parts/bighand";
import { EndRoom } from "./parts/endroom";
import { Copies, Folk } from "./parts/folk";
import { BX, CY } from "./parts/merge";
import { withFont } from "./parts/paint";
import { Cart, FuelStop, HALF, Palm, Promenade, SIDE, Shop, Strip, TownModel, serve } from "./parts/shops";
import type { Market } from "./parts/shops";
import { Car } from "./parts/winter";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";

const times = (S: Timeline) => ({
  pharm: S.at("hook", "Դեղատունը"), cafe: S.at("hook", "սրճարանը"),
  str: S.beat("street"), m450: S.at("street", "450"), mine: S.at("street", "մեկը"), his: S.at("street", "մյուսը"), same: S.at("street", "Նույն"), price: S.at("street", "գինը"), so: S.at("street", "ուրեմն"), both: S.at("street", "Երկուսդ"), half: S.at("street", "կես-կես"), far: S.at("street", "ամենահեռվից"), n110: S.at("street", "110"),
  gue: S.beat("guess"), move: S.at("guess", "տեղափոխել"), stays: S.at("guess", "մրցակիցդ"), where: S.at("guess", "Որտե"),
  jum: S.beat("jump"), beside: S.at("jump", "կողքին"), left: S.at("jump", "Նրան"), rest: S.at("jump", "մնացածը"), n34: S.at("jump", "քառորդը"), taste: S.at("jump", "Սուրճդ"), place: S.at("jump", "տեղդ"),
  lea: S.beat("leap"), hop1: S.at("leap", "ցատկում"), hop2: S.at("leap", "դու"), hop3: S.at("leap", "մինչև"), mid: S.at("leap", "մեջտեղը"), stop: S.at("leap", "կանգ"), goes: S.at("leap", "հեռանա"), lose: S.at("leap", "կկորցնի"),
  cos: S.beat("cost"), none: S.at("cost", "Ոչինչ"), again: S.at("cost", "կես-կես"), but: S.at("cost", "Փոխարենը"), n56: S.at("cost", "56"), n112: S.at("cost", "112"), smart: S.at("cost", "Երկուսդ"), worse: S.at("cost", "վատն"),
  pri: S.beat("price"), cut: S.at("price", "Եթե"), lower: S.at("price", "իջեցնել"), risk: S.at("price", "վտանգավոր"), cheap: S.at("price", "սուրճը"), profit: S.at("price", "շահույթ"), la: S.at("price", "Լոս"), rivalry: S.at("price", "մրցակցությունն"), apart: S.at("price", "իրարից"),
  rea: S.beat("real"), brings: S.at("real", "հարևանը"), nor: S.at("real", "Նորվեգիայում"), grocer: S.at("real", "մթերային", 0), opens: S.at("real", "էժան"), part: S.at("real", "Ապրանքների"), away: S.at("real", "Երբ"), km: S.at("real", "2-ից"), n8: S.at("real", "8"), near: S.at("real", "Իսկ"), n10: S.at("real", "10"), one: S.at("real", "մեկ"), two: S.at("real", "երկուսն"),
  clo: S.beat("closing"), last: S.at("closing", "Մրցակիցը"), bring: S.at("closing", "բերել"),
  end: S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };
const YOU = SIDE.you.main, RIVAL = SIDE.rival.main, WALK = "#F2A800", GROCER = "#3E9B57", NEWSHOP = "#8A5BC0";

// ---------------------------------------------------------------- close up: the two carts on the empty avenue
const X = 0.62;
type PairP = { t: number; view: View; rp?: ToyPose; yp?: ToyPose; prices?: [string, string]; swap?: boolean; children?: React.ReactNode; dy?: number; gap?: number };
const Pair: React.FC<PairP> = ({ view, rp, yp, prices, swap, children, dy = 0, gap = X }) => (
  <Studio view={view} at={[0, 0.9, 0]} area={4.2} floor={false} creases={0.7}>
    <Promenade />
    <Cart who="rival" at={[swap ? gap : -gap, 0, 0]} pose={rp} price={prices?.[0]} />
    <Cart who="you" at={[swap ? -gap : gap, dy, 0]} pose={yp} price={prices?.[1]} />
    {children}
  </Studio>
);
const glance = (dir: number, k: number, o: ToyPose["face"] = {}): ToyPose => serve({ head: { yaw: 0.75 * dir * k, pitch: 0.04 }, face: { smile: 0.35 - 0.7 * k, brow: 0.5 * k, look: [0.9 * dir * k, 0], blush: 0.4, ...o } });
const Hook: React.FC<ShotP> = ({ t }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0], h: 3.25, yaw: 0.1, pitch: 0.07 }, { at: 0.3, dur: 3.9, c: [0, 1.62, -0.6], h: 6.4, yaw: -0.1, pitch: 0.1 }]);
  const k = 0.55 + 0.45 * Math.cos(t * 1.7);
  return <Pair t={t} view={cam} rp={glance(1, k)} yp={glance(-1, 0.55 + 0.45 * Math.cos(t * 1.7 + 0.5))} />;
};
const PEOPLE: ToyLook[] = [{ top: "#7FB069", legs: "#5B4B6B", hair: "#8A5A35", style: "bun", logo: false }, { top: "#E4A13A", legs: "#4A5578", hair: "#2C2430", style: "short", logo: false }, { top: "#58B7A8", legs: "#6B5A4A", hair: "#B98A4E", style: "bob", logo: false }];
const Row: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}>
    <Shop at={[-4.3, 0, -1.2]} sign="ԴԵՂԱՏՈՒՆ" color="#1F9D61" cross /><Shop at={[-2.18, 0, -1.2]} sign="ԴԵՂԱՏՈՒՆ" color="#2F8FB5" wall="#E7D3C4" cross />
    <Shop at={[2.18, 0, -1.2]} sign="ՍՐՃԱՐԱՆ" color="#A9653A" wall="#F3DCB8" /><Shop at={[4.3, 0, -1.2]} sign="ՍՐՃԱՐԱՆ" color="#C24B6E" wall="#EBC9B4" />
  </group>
);
const Shops: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-3.24, 1.6, -1], h: 4.7, yaw: 0.12, pitch: 0.06 }, { at: T.pharm, dur: 1.6, c: [-3.24, 1.6, -1], h: 4.4, yaw: 0.02, pitch: 0.06 }, { at: T.cafe - 0.35, dur: 0.8, c: [3.24, 1.6, -1], h: 4.4, yaw: 0.06, pitch: 0.06 }, { at: T.cafe + 0.5, dur: 1.5, c: [3.24, 1.6, -1], h: 4.2, yaw: -0.05, pitch: 0.06 }]);
  const u = (t - T.pharm) * 0.95;
  return (
    <Studio view={cam} at={[cam.look[0], 0.9, -0.5]} area={4.6} floor={false} creases={0.7}>
      <Promenade /><Row />
      <Toy at={[-5.2 + u, 0, 0.1]} yaw={Math.PI / 2} look={PEOPLE[0]} pose={{ ...walk(u / 0.92), head: { yaw: -0.5 } }} /><Toy at={[5.6 - u, 0, 0.0]} yaw={-Math.PI / 2} look={PEOPLE[1]} pose={{ ...walk(u / 0.92 + 0.3), head: { yaw: 0.5 } }} />
    </Studio>
  );
};

// ---------------------------------------------------------------- the model
const Town: React.FC<{ view: View; m: Market; t: number; people?: number; children?: React.ReactNode }> = ({ view, m, t, people = 1, children }) => (
  <Studio view={view} at={[0, 0, -0.6]} area={5} floor={false} creases={0.6} light={2.7}><TownModel /><Strip m={m} t={t} people={people} />{children}</Studio>
);
const land = (t: number, a: number, h = 1.3) => { const u = clamp01((t - a) / 0.35); return t < a ? h : h * (1 - u * u); };
const Q = 1.125, W_ = 0.3214; // the middle of a half; how far two carts stand from each other wheel to wheel (3 hops take them from the quarter to the middle)
const label = (x: number, y = 0.86): V3 => [x, y, -0.17];
const Street: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.4, -0.5], h: 7.2, yaw: 0.5, pitch: 0.72 }, { at: T.str.start, dur: 2.6, c: [0, 0.32, -0.05], h: 4.95, yaw: 0.0, pitch: 0.55 }, { at: T.mine - 0.3, dur: 1.2, c: [0, 0.35, 0], h: 3.6, yaw: 0.14, pitch: 0.42 }, { at: T.both - 0.2, dur: 1.4, c: [0, 0.32, -0.05], h: 4.95, yaw: 0, pitch: 0.55 }, { at: T.far, dur: 3, c: [0, 0.32, -0.02], h: 4.85, yaw: -0.05, pitch: 0.52 }]);
  const k = ss(T.both, T.both + 1.1, t), x = lerp(0.45, Q, k), line = ramp(t, T.m450 - 0.2, 0.9) * (1 - ramp(t, T.mine - 0.3, 0.3)), w = ss(T.far, T.n110 + 0.7, t), wx = lerp(HALF, Q, w);
  const m: Market = { r: -x, b: x, ry: land(t, T.his), by: land(t, T.mine), rs: t < T.his - 0.02 ? 0 : 1, bs: t < T.mine - 0.02 ? 0 : 1, on: ss(T.both - 0.1, T.both + 0.9, t) };
  return (
    <>
      <Town view={cam} m={m} t={t}>
        {line > 0.02 ? <group><Seg a={[-HALF * line, 0.04, 0.6]} b={[HALF * line, 0.04, 0.6]} r={0.02} mat={clay("#2E2933")} />{[-1, 1].map((s) => <RBox key={s} at={[s * HALF * line, 0.04, 0.6]} size={[0.04, 0.05, 0.22]} r={0.01} mat={clay("#2E2933")} />)}</group> : null}
        {t > T.far - 0.1 ? [-1, 1].map((s) => <group key={s}>{HALF - wx > 0.02 ? <Seg a={[s * HALF, 0.07, 0.6]} b={[s * wx, 0.07, 0.6]} r={0.055} mat={clay(WALK, { emissive: WALK, glow: 0.35 })} /> : null}<Toy at={[s * wx, 0.01, 0.6]} yaw={(-s * Math.PI) / 2} scale={0.3} look={PEOPLE[s > 0 ? 0 : 1]} pose={w > 0 && w < 1 ? walk((t - T.far) * 1.4) : {}} /></group>) : null}
      </Town>
      <Tag p={[0, 0.04, 0.6]} view={cam} dy={62} on={pop(t, T.m450 + 0.1) * (1 - ramp(t, T.mine - 0.35, 0.25))} bg="#FFFFFF" size={60}>450 մ</Tag>
      <Tag x={540} y={400} on={pop(t, T.str.start + 0.7) * (1 - ramp(t, T.mine - 0.35, 0.25))} bg="#FFFFFF" size={46}>Հյուսիսային պողոտա</Tag>
      <Tag p={label(x)} view={cam} on={pop(t, T.mine + 0.3)} bg={YOU} line={YOU} ink="#fff" size={44}>դու</Tag>
      <Tag p={label(-x)} view={cam} on={pop(t, T.his + 0.3)} bg={RIVAL} line={RIVAL} ink="#fff" size={44}>մրցակիցդ</Tag>
      {[-1, 1].map((s) => <Tag key={s} p={[s * Q, 0.0, 0.42]} view={cam} dy={90} on={pop(t, T.half) * (1 - ramp(t, T.far - 0.1, 0.2))} bg="#FFFFFF" line={s > 0 ? YOU : RIVAL} ink={s > 0 ? YOU : RIVAL} size={58}>50 %</Tag>)}
      <Tag p={[1.68, 0.02, 0.5]} view={cam} dy={96} on={pop(t, T.n110 - 0.1)} bg={WALK} size={52}>մոտ 110 մ</Tag>
    </>
  );
};
// close up: same coffee, same price, so whoever is nearer gets the customer
const Near: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0.2], h: 4.6, yaw: -0.14, pitch: 0.09 }, { at: T.same, dur: 4.6, c: [0.05, 1.22, 0.2], h: 4.25, yaw: 0.12, pitch: 0.09 }]);
  const go = ss(T.so + 0.9, T.so + 2.5, t), x = lerp(0.3, 0.84, go), think = 1 - ss(T.so + 0.6, T.so + 0.9, t), a = Math.sin((t - T.same) * 2.3), wait = { face: { smile: 0.7 } };
  return (
    <>
      <Pair t={t} view={cam} gap={1.55} prices={["700 ֏", "700 ֏"]} rp={serve({ head: { yaw: 0.45 }, face: { smile: 0.6 - 1.2 * go, look: [0.6, 0], worry: 0.6 * go } })} yp={serve({ head: { yaw: -0.45 + 0.3 * go }, face: { smile: 0.6 + 0.4 * go, look: [-0.6, 0] } })}>
        <Toy at={[x, 0, 0.75]} yaw={go > 0 && go < 1 ? Math.PI / 2 - 0.2 : go >= 1 ? Math.PI - 0.5 : 0} look={PEOPLE[0]} pose={go > 0 && go < 1 ? walk((t - T.so) * 1.3) : { head: { yaw: 0.8 * a * think }, ...wait }} />
      </Pair>
      <Tag x={540} y={236} on={pop(t, T.same)} bg="#FFFFFF" size={50}>{t < T.price - 0.15 ? "նույն սուրճը" : "նույն սուրճը, նույն գինը"}</Tag>
    </>
  );
};
const float = (t: number, T: Tm) => { const k = ss(T.move - 0.3, T.move + 0.4, t), a = t - T.move; return { x: lerp(Q, 0.65 + 1.25 * Math.cos(a * 1.05) * (1 - 0), k), y: k * (0.42 + 0.05 * Math.sin(t * 3)) }; };
const Guess: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.34, -0.05], h: 4.85, yaw: -0.05, pitch: 0.52 }, { at: T.move - 0.4, dur: 1.6, c: [0, 0.42, -0.05], h: 4.5, yaw: 0.3, pitch: 0.36 }, { at: T.move + 1.4, dur: 8, c: [0, 0.42, -0.05], h: 4.5, yaw: -0.22, pitch: 0.36 }]), f = float(t, T);
  const m: Market = { r: -Q, b: f.x, by: f.y, on: 1 - ss(T.move - 0.4, T.move + 0.2, t) };
  const hold = clamp01((t - T.gue.end - 0.05) / 1.9);
  return (
    <>
      <Town view={cam} m={m} t={t}>{t > T.where - 0.2 ? <mesh position={[f.x, 0.02, -0.12]} geometry={CY(0.2, 0.012, 32)} material={clay(YOU, { opacity: 0.45 })} /> : null}</Town>
      <Tag p={label(-Q)} view={cam} on={1 + 0.15 * Math.max(0, Math.sin((t - T.stays) * 7)) * (t > T.stays && t < T.stays + 0.9 ? 1 : 0)} bg={RIVAL} line={RIVAL} ink="#fff" size={44}>չի շարժվում</Tag>
      <Tag p={label(f.x, 0.9 + f.y)} view={cam} on={pop(t, T.where)} bg="#FFFFFF" line={YOU} ink={YOU} size={84}>?</Tag>
      <Tag x={540} y={236} on={pop(t, T.where + 0.2)} bg="#FFFFFF" size={54}>Որտե՞ղ կանգնես</Tag>
      {hold > 0 && hold < 1 ? <div style={{ position: "absolute", left: 290, top: 318, width: 500, height: 22, borderRadius: 11, background: "#FFFFFF", border: "4px solid #2E2933", overflow: "hidden" }}><div style={{ width: `${100 * (1 - hold)}%`, height: "100%", background: YOU }} /></div> : null}
    </>
  );
};
const Jump: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.42, -0.05], h: 4.5, yaw: -0.22, pitch: 0.36 }, { at: T.jum.start, dur: 0.9, c: [-0.5, 0.34, 0], h: 3.5, yaw: 0.12, pitch: 0.42 }, { at: T.left, dur: 1.6, c: [0, 0.32, -0.05], h: 4.85, yaw: -0.04, pitch: 0.55 }]);
  const f = float(T.jum.start, T), a = T.jum.start - 0.05, u = ss(a, a + 0.75, t), x = lerp(f.x, -Q + W_, u), down = t > a + 0.75 ? 0 : lerp(f.y, 0, u * u) + 0.5 * Math.sin(Math.PI * u);
  return (
    <>
      <Town view={cam} m={{ r: -Q, b: x, by: down, on: ss(T.left - 0.2, T.n34, t) }} t={t} />
      <Tag p={label(-Q)} view={cam} dx={-46} on={1} bg={RIVAL} line={RIVAL} ink="#fff" size={40}>նա</Tag><Tag p={label(x, 0.86 + down)} view={cam} dx={46} on={1} bg={YOU} line={YOU} ink="#fff" size={40}>դու</Tag>
      <Tag p={[0.64, 0, 0.42]} view={cam} dy={100} on={pop(t, T.n34 - 0.1)} bg={YOU} line={YOU} ink="#fff" size={66}>գրեթե 3/4</Tag>
    </>
  );
};
const Smug: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.3, 0], h: 2.95, yaw: 0.12, pitch: 0.06 }, { at: T.taste, dur: 5.6, c: [-0.05, 1.3, 0], h: 2.85, yaw: -0.12, pitch: 0.06 }]);
  const turn = ss(T.lea.start - 0.1, T.lea.start + 0.6, t), idea = pop(t, T.lea.start + 1.1);
  return (
    <>
      <Pair t={t} view={cam} prices={["700 ֏", "700 ֏"]} rp={turn < 0.5 ? glance(1, 1, { smile: -0.7, brow: 0.9, eyes: 1 }) : serve({ head: { yaw: 0.25, roll: 0.12, pitch: -0.1 }, arms: [{ to: [-0.2, 1.1, 0.33], pole: [-1, -0.5, -0.2] }, { to: [0.09, 1.38, 0.24], pole: [1, -0.6, 0.1] }], face: { smile: 0.8, look: [0.5, 0.7], brow: 0.6 } })}
        yp={serve({ head: { yaw: -0.3 * (1 - turn), pitch: -0.05, roll: 0.05 * Math.sin(t * 3) }, face: { smile: 1, eyes: 0.75, blush: 0.6 } })} />
      <Tag x={540} y={236} on={pop(t, T.taste) * (1 - ramp(t, T.place - 0.25, 0.2))} bg="#FFFFFF" size={50}>նույն սուրճը, նույն գինը</Tag>
      <Tag x={540} y={236} on={pop(t, T.place) * (1 - ramp(t, T.lea.start - 0.1, 0.2))} bg={YOU} line={YOU} ink="#fff" size={56}>միայն տեղն է ուրիշ</Tag>
      <Tag p={[-X + 0.1, 2.75, 0]} view={cam} on={idea} dy={-60} bg="#FFFFFF" line={RIVAL} ink={RIVAL} size={76}>!</Tag>
    </>
  );
};
// the leapfrog: red over blue, blue over red, red over blue, and they stand on both sides of the middle
const hops = (t: number, T: Tm) => {
  const D = 0.62, one = (a: number, x0: number, x1: number): [number, number] => { const u = clamp01((t - a) / D); return [lerp(x0, x1, u * u * (3 - 2 * u)), u > 0 && u < 1 ? 0.62 * Math.sin(Math.PI * u) : 0]; };
  const r1 = one(T.hop1, -Q, -Q + 2 * W_), b1 = one(T.hop2 - 0.1, -Q + W_, -Q + 3 * W_), r2 = one(T.hop3, -Q + 2 * W_, W_ / 2);
  const away = ss(T.goes - 0.3, T.goes + 0.45, t) * (1 - ss(T.lose + 0.35, T.lose + 0.8, t));
  return { r: t < T.hop3 ? r1[0] : r2[0], ry: r1[1] + r2[1], b: b1[0] - 1.35 * away, by: b1[1], away };
};
const Leap: React.FC<ShotP> = ({ t, T }) => {
  const h = hops(t, T), cam = shotAt(t, [{ at: 0, c: [-0.25, 0.4, -0.05], h: 4.3, yaw: 0.16, pitch: 0.46 }, { at: T.hop1, dur: 4.4, c: [0, 0.36, -0.05], h: 4.75, yaw: -0.06, pitch: 0.5 }]);
  const apart = 48 * Math.sign(h.b - h.r || 1) * (1 - ss(0.45, 0.8, Math.abs(h.b - h.r)));
  const mid = pop(t, T.mid) * (1 - ramp(t, T.goes - 0.4, 0.2)), share = Math.round((100 * ((h.r + h.b) / 2 + HALF)) / (2 * HALF));
  return (
    <>
      <Town view={cam} m={h} t={t}><RBox at={[0, 0.03, 0.55]} size={[0.035, 0.05, 0.2]} r={0.01} mat={clay("#2E2933")} /></Town>
      <Tag p={[0, 0.03, 0.55]} view={cam} dy={72} on={mid} bg="#FFFFFF" size={50}>մեջտեղը</Tag>
      <Tag p={label(h.b, 0.86 + h.by)} view={cam} on={1} dx={apart} bg={YOU} line={YOU} ink="#fff" size={40}>դու</Tag>
      <Tag p={label(h.r, 0.86 + h.ry)} view={cam} on={1} dx={-apart} bg={RIVAL} line={RIVAL} ink="#fff" size={40}>նա</Tag>
      <Tag p={[(-HALF + (h.r + h.b) / 2) / 2, 0, 0.42]} view={cam} dy={100} on={pop(t, T.goes + 0.3)} bg="#FFFFFF" line={YOU} ink={YOU} size={62}>{`${share} %`}</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the walk: the same street twice
const ZB = -2.0, ZF = 0.55;
const HOUSES = [-3.35, -3.95, 2.05, 2.65].flatMap((z, k) => Array.from({ length: 12 }, (_, i) => ({ p: [(i - 5.5) * 0.62 + 0.12 * (k % 2), 0.16, z] as V3, c: ["#F1C3A5", "#EBB79C", "#F5D3B4"][(i + k) % 3], tree: (i * 5 + k * 3) % 7 === 2 })));
const Blocks: React.FC = () => (
  <group>
    <Copies geo={BX(0.42, 0.36, 0.34, 0.015)} mat={clay("#FFFFFF", { rough: 0.85 })} items={HOUSES.filter((h) => !h.tree).map(({ p, c }) => ({ p, c }))} />
    <Copies geo={BX(0.47, 0.06, 0.39, 0.012)} mat={clay("#FFFFFF", { rough: 0.85 })} items={HOUSES.filter((h) => !h.tree).map(({ p }) => ({ p: [p[0], 0.37, p[2]] as V3, c: "#E08A66" }))} />
    {HOUSES.filter((h) => h.tree).map(({ p }, i) => <Ball key={i} at={[p[0], 0.2, p[2]]} r={[0.17, 0.2, 0.17]} mat={clay("#7DBB57")} />)}
  </group>
);
const Cost: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.1, -0.5], h: 5.1, yaw: 0, pitch: 0.92, fov: 14 }, { at: T.but, dur: 6, c: [0, 0.1, -0.5], h: 4.95, yaw: 0.05, pitch: 0.86, fov: 14 }]);
  const go = T.but + 1, a = ss(go, T.n56 + 0.2, t), b = ss(go, T.n112 + 0.1, t), X0 = -HALF;
  const bar = (z: number, len: number, k: number, i: number) => k <= 0.01 ? null : <group><RBox at={[X0 + (len * k) / 2, 0.07, z + 0.72]} size={[Math.max(0.05, Math.round(len * k * 50) / 50), 0.14, 0.26]} r={0.02} mat={clay(WALK, { emissive: WALK, glow: 0.3 })} /><Toy at={[X0 + len * k - 0.08, 0.14, z + 0.72]} yaw={Math.PI / 2 - 0.4} scale={0.34} look={PEOPLE[i]} pose={k < 1 ? walk((t - T.but) * 1.1) : { face: i ? { smile: -0.8, worry: 0.8, sweat: (t * 0.5) % 1 } : { smile: 0.9 } }} /></group>;
  const half = pop(t, T.again) * (1 - ramp(t, T.but, 0.25));
  return (
    <>
      <Studio view={cam} at={[0, 0, -0.5]} area={4.4} floor={false} creases={0.6} light={2.7}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} receiveShadow material={clay("#D9DFC0", { rough: 0.95 })}><planeGeometry args={[60, 60]} /></mesh>
        <Blocks /><Strip m={{ r: -Q, b: Q }} t={t} z={ZB} seed="bb" /><Strip m={{ b: -W_ / 2, r: W_ / 2 }} t={t} z={ZF} seed="f" />
        {bar(ZB, Q / 2, a, 0)}{bar(ZF, Q, b, 1)}
      </Studio>
      <Tag x={540} y={400} on={pop(t, T.none) * (1 - ramp(t, T.again - 0.2, 0.2))} bg="#FFFFFF" size={60}>ոչինչ</Tag>
      {[ZB, ZF].map((z, i) => <React.Fragment key={z}><Tag p={[-Q, 0, z + 0.42]} view={cam} dy={70} on={half} bg="#FFFFFF" line={i ? YOU : RIVAL} ink={i ? YOU : RIVAL} size={48}>50 %</Tag><Tag p={[Q, 0, z + 0.42]} view={cam} dy={70} on={half} bg="#FFFFFF" line={i ? RIVAL : YOU} ink={i ? RIVAL : YOU} size={48}>50 %</Tag></React.Fragment>)}
      <Tag p={[X0 + Q / 2, 0.1, ZB + 0.72]} view={cam} dx={150} dy={6} on={pop(t, T.n56)} bg={WALK} size={58}>56 մ</Tag><Tag p={[X0 + Q, 0.1, ZF + 0.72]} view={cam} dx={165} dy={6} on={pop(t, T.n112)} bg={WALK} size={70}>112 մ</Tag>
      <Tag x={540} y={236} on={pop(t, T.but + 1.2)} bg="#FFFFFF" size={46}>միջինը քանի՞ մետր է քայլում մարդը</Tag>
    </>
  );
};
const Tired: React.FC<ShotP> = ({ t, T }) => {
  const u = Math.max(0, t - T.smart) * 0.42, x = Math.min(-1.62, -3.0 + u), stop = x >= -1.62;
  const cam = shotAt(t, [{ at: 0, c: [-0.45, 1.25, 0.2], h: 3.9, yaw: 0.05, pitch: 0.09 }, { at: T.smart, dur: 4.8, c: [-0.45, 1.2, 0.3], h: 3.7, yaw: -0.06, pitch: 0.09 }]);
  const sad = ss(T.worse - 1.6, T.worse - 0.8, t), body = walk(u / 0.5);
  return (
    <Pair t={t} view={cam} swap rp={serve({ head: { yaw: -0.5 }, face: { smile: 0.7 - 1.3 * sad, worry: sad, look: [-0.5, -0.2] } })} yp={serve({ head: { yaw: -0.65 }, face: { smile: 0.7 - 1.3 * sad, worry: sad, look: [-0.5, -0.2] } })}>
      <Toy at={[x, 0, 0.75]} yaw={stop ? 2.6 : Math.PI / 2 - 0.25} look={PEOPLE[2]} pose={{ ...(stop ? {} : body), lean: 0.24, head: { pitch: 0.15, yaw: -0.5 }, face: { smile: -0.9, open: 0.4 + 0.3 * Math.sin(t * 7), worry: 1, sweat: (t * 0.7) % 1, eyes: 0.6 } }} />
    </Pair>
  );
};

// ---------------------------------------------------------------- when the price can move
const Price: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.22, 0], h: 3.75, yaw: -0.12, pitch: 0.07 }, { at: T.pri.start, dur: 9.5, c: [0, 1.22, 0], h: 3.6, yaw: 0.12, pitch: 0.07 }]);
  const steps = [T.lower, T.lower + 0.75, T.risk, T.risk + 0.75, T.cheap + 0.2, T.cheap + 0.9, T.profit - 0.4, T.profit + 0.1], n = steps.filter((a) => t >= a).length, red = 700 - 150 * Math.ceil(n / 2), blue = 700 - 150 * Math.floor(n / 2);
  const coins = (p: number, x: number) => { const k = Math.max(1, Math.round((p - 70) / 45)); return Array.from({ length: k }, (_, i) => ({ p: [x + 0.012 * Math.sin(i * 4), 0.035 + 0.066 * i, 0.55 + 0.012 * Math.cos(i * 5)] as V3, c: i % 2 ? "#F2C230" : "#FFDE6B" })); };
  const worry = clamp01(n / 6), all = [...coins(red, -1.5), ...coins(blue, 1.5)], shake = (a: number[]) => Math.max(0, ...a.map((q) => (t >= q ? 0.14 * Math.exp(-(t - q) * 6) : 0)));
  const face = (dir: number): ToyPose => serve({ head: { yaw: 0.55 * dir }, face: { smile: 0.6 - 1.5 * worry, worry, brow: 0.6 * worry, look: [0.8 * dir, 0.2], sweat: n > 4 ? (t * 0.7) % 1 : 0 } });
  return (
    <>
      <Pair t={t} view={cam} prices={[`${red} ֏`, `${blue} ֏`]} rp={face(1)} yp={face(-1)}><Copies geo={CY(0.21, 0.062, 34)} mat={clay("#FFFFFF", { rough: 0.35, coat: 0.4 })} items={all} /></Pair>
      <Tag x={540} y={236} on={pop(t, T.pri.start + 0.5) * (1 - ramp(t, T.cut - 0.1, 0.2))} bg="#FFFFFF" size={50}>պարզ մոդել. նույն գինը</Tag>
      <Tag x={540} y={236} on={(pop(t, T.lower) + shake(steps)) * (1 - ramp(t, T.la - 0.3, 0.2))} bg="#FFFFFF" size={56}>գինն իջնում է</Tag>
      {[-1.5, 1.5].map((x) => <Tag key={x} p={[x, 0, 0.55]} view={cam} dy={50} on={pop(t, T.pri.start + 0.9)} bg="#FFDE6B" size={42}>շահույթ</Tag>)}
    </>
  );
};
const Fuel: React.FC<ShotP> = ({ t, T }) => {
  const k = ss(T.rivalry + 0.7, T.apart + 0.6, t), x = lerp(1.15, 2.9, k), cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 5.2, yaw: 0.2, pitch: 0.26 }, { at: T.la, dur: 2, c: [0, 1.0, 0], h: 5.0, yaw: 0.08, pitch: 0.24 }, { at: T.rivalry + 0.4, dur: 2.8, c: [0, 1.15, 0], h: 8.6, yaw: -0.06, pitch: 0.28 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={6} floor={false} creases={0.7}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={clay("#EBD9AE", { rough: 0.95 })}><planeGeometry args={[80, 80]} /></mesh>
        <RBox at={[0, 0.005, 1.9]} size={[40, 0.03, 1.7]} r={0.01} mat={clay("#8E8A92", { rough: 0.9 })} />{Array.from({ length: 21 }, (_, i) => <RBox key={i} at={[(i - 10) * 1.1, 0.024, 1.9]} size={[0.5, 0.012, 0.07]} r={0.004} mat={clay("#FFF3E2")} shadow={false} />)}
        <Ball at={[-4.5, -1.5, -13]} r={[9, 4.2, 4]} mat={clay("#C9B06F", { rough: 1 })} /><Ball at={[7, -1.5, -14]} r={[10, 5, 4]} mat={clay("#BFA564", { rough: 1 })} />
        {[-4.6, -2.7, -0.4, 1.9, 4.2].map((p, i) => <Palm key={p} at={[p, 0, -2.2 - 0.5 * (i % 2)]} s={1.05 + 0.12 * (i % 3)} />)}
        <FuelStop at={[-x, 0, 0]} color="#D9653A" s={0.95} /><FuelStop at={[x, 0, 0]} color="#2C9A94" s={0.95} />
        <Car at={[-6 + ((t - T.la) * 1.5), 0.02, 2.25]} yaw={0} color="#E4738F" scale={0.62} />
        {k > 0.05 ? <group><Seg a={[-x + 1.1, 0.12, 0.7]} b={[x - 1.1, 0.12, 0.7]} r={0.05} mat={clay("#2E2933")} /></group> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.la + 0.1)} bg="#FFFFFF" size={52}>Լոս Անջելես</Tag>
      <Tag x={540} y={400} on={pop(t, T.rivalry) * (1 - ramp(t, T.apart - 0.15, 0.2))} bg="#FFFFFF" size={46}>ուժեղ մրցակցություն</Tag>
      <Tag p={[0, 0.12, 0.7]} view={cam} dy={-62} on={pop(t, T.apart)} bg="#FFFFFF" size={54}>ավելի հեռու</Tag>
    </>
  );
};

// ---------------------------------------------------------------- real shops
const Neighbours: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [3.24, 1.5, -0.8], h: 5.0, yaw: -0.12, pitch: 0.08 }, { at: T.rea.start, dur: 5.6, c: [3.24, 1.45, -0.8], h: 4.6, yaw: 0.1, pitch: 0.1 }]);
  const n = Math.round(14 * ramp(t, T.brings - 0.3, 1.2)), folk = Array.from({ length: n }, (_, i) => { const u = (0.09 * (t - T.brings) + i * 0.37) % 1, d = i % 2 ? 1 : -1; return { x: 3.24 + d * (3.6 - 2.6 * ss(0, 1, (u + 1) % 1)), z: 0.35 + 0.42 * (i % 4), id: i + 3, s: 0.92, yaw: (-d * Math.PI) / 2 }; });
  return (
    <>
      <Studio view={cam} at={[3.24, 0.9, -0.4]} area={4.6} floor={false} creases={0.7}><Promenade /><Row />{n ? <Folk people={folk} hop={(i) => 0.05 * Math.abs(Math.sin(t * 6 + i))} /> : null}</Studio>
      <Tag x={540} y={236} on={pop(t, T.brings)} bg="#FFFFFF" size={54}>հարևանը մարդ է բերում</Tag>
    </>
  );
};
const CR = 0.055, GX = -0.35, NX = 1.77; // a crate's height; where the two shops stand
const goods = (own: boolean, t: number, a: number): React.ReactNode => {
  const w = (i: number) => (i < 2 ? 1 + 0.16 * Math.max(0, Math.sin((t - a) * 6)) * (t > a + 0.4 ? 1 : 0) : 1);
  const same = [<group key="s" scale={w(0)}><RBox at={[0, 0, 0]} size={[0.3, 0.17, 0.2]} r={0.07} mat={gloss("#7CC8E8")} /><Ball at={[0.12, 0.13, 0]} r={0.05} mat={gloss("#E8F6FC")} /></group>, <group key="c" scale={w(1)} rotation={[-0.3, 0, 0.1]}><RBox at={[0, 0, 0]} size={[0.32, 0.2, 0.06]} r={0.015} mat={clay("#6B3A22", { rough: 0.4 })} /><RBox at={[-0.08, 0, 0.002]} size={[0.18, 0.215, 0.07]} r={0.012} mat={clay("#D7323C")} /></group>];
  const rest = own ? [<group key="b"><Ball at={[0, 0, 0]} r={[0.2, 0.11, 0.12]} mat={clay("#C98443")} /></group>, <group key="m"><RBox at={[0, 0.02, 0]} size={[0.16, 0.3, 0.16]} r={0.02} mat={clay("#DCEBF7")} /><RBox at={[0, 0.02, 0.005]} size={[0.165, 0.1, 0.16]} r={0.01} mat={clay(GROCER)} /></group>] : [<group key="l"><Ball at={[0, 0.06, 0]} r={0.12} mat={gloss("#FFDE6B", { emissive: "#FFDE6B", glow: 0.4 })} /><mesh position={[0, -0.09, 0]} geometry={CY(0.055, 0.1, 18)} material={clay("#8E8A92")} /></group>, <group key="k"><mesh geometry={CY(0.11, 0.2, 24)} material={clay(NEWSHOP)} /><Ball at={[0.14, 0, 0]} r={[0.05, 0.07, 0.03]} mat={clay(NEWSHOP)} /></group>];
  return (own ? [...rest, ...same] : [...same, ...rest]).map((g, i) => <group key={i} scale={1.45} position={[(i - 1.5) * 0.5, 3.45 + 0.04 * Math.sin(t * 2.4 + i), 0]}>{g}</group>);
};
const Norway: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.9, 1.6, 0], h: 5.0, yaw: 0.1, pitch: 0.12 }, { at: T.opens - 0.5, dur: 1.4, c: [0.1, 1.95, 0], h: 5.7, yaw: 0, pitch: 0.12 }, { at: T.away - 0.1, dur: 1.4, c: [0.05, 1.6, -0.5], h: 6.1, yaw: -0.06, pitch: 0.24 }, { at: T.near, dur: 1.3, c: [0.0, 1.55, 0], h: 5.8, yaw: 0.05, pitch: 0.16 }]);
  const there = pop(t, T.opens), out = ss(T.away - 0.1, T.away + 0.9, t) * (1 - ss(T.near, T.near + 0.8, t)), nx = lerp(NX, 3.0, out), nz = lerp(0, -11, out);
  const n = 50 - 4 * ss(T.n8 - 0.7, T.n8 + 0.3, t) * (1 - ss(T.near + 0.1, T.near + 0.7, t)) + 5 * ss(T.n10 - 0.6, T.n10 + 0.4, t), whole = Math.round(n), top = whole * CR, items = Array.from({ length: whole }, (_, i) => ({ p: [-2.25, CR * (i + 0.5), 0.35] as V3, c: i >= 50 ? "#F2C230" : i % 2 ? GROCER : "#6DBB80" })), show = ramp(t, T.part - 0.1, 0.35) * (1 - ramp(t, T.away - 0.4, 0.3));
  const car = (i: number) => { const u = ss(T.n10 - 0.2 + 0.45 * i, T.n10 + 1.1 + 0.45 * i, t); return u <= 0 ? null : <Car key={i} at={[lerp(7, -0.35 + 2.1 * i, u), 0.02, 2.05]} yaw={Math.PI} color={["#E4738F", "#5B8DEF", "#E4A13A"][i]} scale={0.55} />; };
  const m = t < T.one ? 0 : 9, folk = Array.from({ length: m }, (_, i) => { const u = clamp01((t - T.one - 0.12 * i) / 2.2), side = i % 2 ? 0.64 + NX : GX + 0.64; return { x: lerp(0.1 + 0.32 * (i % 5), side, ss(0, 1, u)), z: lerp(1.45, 0.25, u), id: i + 20, s: 0.78, yaw: Math.PI - 0.3 }; });
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={5} floor={false} creases={0.7}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={clay("#B9D39A", { rough: 0.95 })}><planeGeometry args={[90, 90]} /></mesh>
        <RBox at={[0.4, 0.004, 1.35]} size={[8, 0.03, 2.7]} r={0.02} mat={clay("#CFC9C4", { rough: 0.95 })} />
        <mesh position={[3.35, 0.012, -9]} rotation={[-Math.PI / 2, 0, 0]} material={clay("#CFC9C4", { rough: 0.95 })} receiveShadow><planeGeometry args={[0.9, 20]} /></mesh>
        {[[-7, 6.4], [-1.5, 5.2], [4.5, 7.4], [10, 5.8]].map(([x, h], i) => <group key={i} position={[x, 0, -24]}><mesh position={[0, h / 2 - 0.3, 0]} geometry={CY(4.2, 1, 7, 0)} scale={[1, h, 1]} material={clay(i % 2 ? "#7F95A8" : "#8FA3B3", { rough: 1 })} /><mesh position={[0, h * 0.83 - 0.3, 0]} geometry={CY(1.52, 1, 7, 0)} scale={[1, h * 0.345, 1]} material={clay("#EEF4F8", { rough: 1 })} /></group>)}
        {[-4.2, -3.2, 4.6, 5.6, -5.2].map((x, i) => <group key={x} position={[x, 0, -3 - (i % 2)]}><mesh position={[0, 0.2, 0]} geometry={CY(0.09, 0.4, 10)} material={clay("#7A5236")} />{[0, 1, 2].map((q) => <mesh key={q} position={[0, 0.75 + 0.55 * q, 0]} geometry={CY(0.75 - 0.18 * q, 0.9, 12, 0)} material={clay(q % 2 ? "#4F8A4B" : "#457C43", { rough: 0.95 })} castShadow />)}</group>)}
        <Shop at={[GX, 0, 0]} sign="ՄԹԵՐՔ" color={GROCER} wall="#F3DFC2" />
        <Shop at={[nx, 0, nz]} sign="ԷԺԱՆ" color={NEWSHOP} wall="#E9DCEB" s={there * (1 - 0.35 * out)} />
        <Copies geo={BX(0.62, CR * 0.86, 0.5, 0.012)} mat={clay("#FFFFFF", { rough: 0.7 })} items={items} />
        <RBox at={[-2.25, 50 * CR, 0.35]} size={[0.92, 0.022, 0.74]} r={0.008} mat={clay("#2E2933")} /><RBox at={[-2.7, 25 * CR, 0.02]} size={[0.045, 50 * CR, 0.045]} r={0.01} mat={clay("#2E2933")} />
        {show > 0.02 ? <><group position={[GX, 0, 0]} scale={[1, 1, 1]}>{goods(true, t, T.part)}</group><group position={[NX, 0, 0]}>{goods(false, t, T.part)}</group></> : null}
        {[0, 1].map(car)}{m ? <Folk people={folk} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.nor + 0.1)} bg="#FFFFFF" size={52}>Նորվեգիա</Tag>
      <Tag p={[-2.25, 0, 0.6]} view={cam} dy={60} on={pop(t, T.grocer + 0.2)} bg={GROCER} line={GROCER} ink="#fff" size={40}>վաճառք</Tag>
      <Tag p={[0.72, 3.95, 0]} view={cam} on={pop(t, T.part + 0.3) * (1 - ramp(t, T.away - 0.4, 0.2))} dy={-40} bg="#FFFFFF" size={44}>մի մասը նույնն է</Tag>
      <Tag p={[3.35, 0.05, -5]} view={cam} dx={-150} on={pop(t, T.km) * (1 - ramp(t, T.near - 0.1, 0.2))} bg="#FFFFFF" size={46}>2-5 կմ</Tag>
      <Tag p={[-2.25, top, 0.35]} view={cam} dy={-58} dx={20} on={pop(t, T.n8) * (1 - ramp(t, T.near - 0.05, 0.2))} bg={RIVAL} line={RIVAL} ink="#fff" size={64}>−8 %</Tag>
      <Tag p={[-2.25, top, 0.35]} view={cam} dy={-58} dx={20} on={pop(t, T.n10)} bg="#F2C230" size={64}>+10 %</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the end
const TwoPharm: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-3.24, 1.55, -1], h: 4.6, yaw: -0.1, pitch: 0.07 }, { at: T.clo.start, dur: 5.4, c: [-3.24, 1.5, -0.8], h: 4.2, yaw: 0.08, pitch: 0.07 }]);
  const look = Math.sin((t - T.clo.start) * 1.8);
  return <Studio view={cam} at={[-3.24, 0.9, -0.5]} area={4.6} floor={false} creases={0.7}><Promenade /><Row /><Toy at={[-3.24, 0, 0.7]} yaw={Math.PI} look={{ top: "#2C62C8", tee: true, legs: "#3F4C70", style: "curly" }} pose={{ head: { yaw: 0.6 * look }, arms: [{ swing: 0.05, bend: 0.3 }, { to: [0.1, 1.42, 0.16], pole: [1, -0.6, 0] }] }} /></Studio>;
};
const Close: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0.2], h: 3.6, yaw: 0.14, pitch: 0.1 }, { at: T.last, dur: 4.2, c: [0, 1.32, 0.2], h: 4.4, yaw: -0.08, pitch: 0.12 }]);
  const come = Array.from({ length: 10 }, (_, i) => { const d = i % 2 ? 1 : -1, u = ss(T.last + 0.12 * i, T.last + 1.8 + 0.12 * i, t); return { x: lerp(d * 4.2, d * (1.55 + 0.42 * (Math.floor(i / 2) % 3)), u), z: 0.35 + 0.36 * Math.floor(i / 2) - 0.3 * (Math.floor(i / 2) % 3), id: i + 40, s: 0.95, yaw: -d * 1.35 }; });
  return <Pair t={t} view={cam} rp={serve({ head: { yaw: -0.25 + 0.2 * Math.sin(t * 2) }, face: { smile: 1, open: 0.25 + 0.2 * Math.sin(t * 6), blush: 0.6 } })} yp={serve({ head: { yaw: 0.25 + 0.2 * Math.sin(t * 2.2) }, face: { smile: 1, blush: 0.6 } })}><Folk people={come} hop={(i) => (t < T.last + 1.8 + 0.12 * i ? 0.06 * Math.abs(Math.sin(t * 7 + i)) : 0)} /></Pair>;
};

const HOOK = "Ինչո՞ւ են մրցակիցները|կողք կողքի", LAST = "Մրցակիցը հաճախորդ է տանում,|բայց կարող է նաև բերել";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = times(S), end = T.end;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.pharm - 0.1, Shops], [T.str.start - 0.05, Street], [T.same - 0.08, Near], [T.both - 0.12, Street], [T.gue.start - 0.05, Guess], [T.jum.start - 0.05, Jump], [T.taste - 0.08, Smug], [T.hop1 - 0.35, Leap], [T.cos.start - 0.05, Cost], [T.smart - 0.05, Tired],
    [T.pri.start - 0.05, Price], [T.la - 0.05, Fuel], [T.rea.start - 0.05, Neighbours], [T.nor - 0.05, Norway], [T.clo.start - 0.05, TwoPharm], [T.last - 0.05, Close], [end + 0.25, Hook]];
  // the brush from guess to jump is one movement: no dip there
  const dip = Math.max(...plan.slice(1).filter(([, s]) => s !== Jump).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1];
  return (
    <>
      <Sh key={shot} t={shot === plan.length - 1 ? 0 : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.pharm ? <Title text={HOOK} on={1 - ramp(t, T.pharm - 0.35, 0.3)} size={76} /> : null}
      {t > T.last - 0.1 && t < end + 0.3 ? <Title text={LAST} on={ramp(t, T.last, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={76} /> : null}
      <EndRoom t={t} from={end} />
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: 0.35, name: "whoosh" }, { t: T.pharm + 0.1, name: "pop" }, { t: T.cafe - 0.3, name: "swish" }, { t: T.m450 + 0.1, name: "ding" }, { t: T.mine + 0.3, name: "thud" }, { t: T.his + 0.3, name: "thud" }, { t: T.same, name: "pop" }, { t: T.so + 2.4, name: "ding" }, { t: T.both + 0.1, name: "swish" }, { t: T.half, name: "pop" }, { t: T.n110, name: "ding" },
    { t: T.move - 0.2, name: "swish" }, { t: T.where, name: "pop" }, ...[0, 0.5, 1, 1.5].map((d): Cue => ({ t: T.gue.end + 0.1 + d, name: "tick" })), { t: T.jum.start + 0.65, name: "thud" }, { t: T.n34, name: "ding" }, { t: T.place, name: "pop" }, { t: T.lea.start + 1.1, name: "pluck1" },
    { t: T.hop1 + 0.55, name: "pluck2" }, { t: T.hop2 + 0.45, name: "pluck3" }, { t: T.hop3 + 0.55, name: "pluck4" }, { t: T.mid + 0.1, name: "chime" }, { t: T.goes - 0.2, name: "swish" }, { t: T.none, name: "thud" }, { t: T.again, name: "pop" }, { t: T.n56, name: "pluck2" }, { t: T.n112, name: "pluck4" },
    ...[T.lower, T.risk, T.cheap + 0.2, T.profit].map((t): Cue => ({ t, name: "click" })), { t: T.apart - 0.5, name: "whoosh" }, { t: T.brings, name: "chime" }, { t: T.opens, name: "pop" }, { t: T.away + 0.1, name: "whoosh" }, { t: T.n8, name: "thud" }, { t: T.near + 0.6, name: "pop" }, { t: T.n10, name: "ding" }, { t: T.two, name: "chime" }, { t: T.last + 0.2, name: "swish" }, { t: T.bring, name: "chime" },
  ];
};
export const RIVAL_SHOPS: StudioDef = { id: "RivalShops3D", short: "rival_shops", page: ["#D6EBF5", "#EFDCC4"], raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "closing"] };
