// leap_years: why Christmas is on 6 January here and on 19 January for the Armenians of Jerusalem (03_shorts/leap_years: script, PLAN.md). 3D studio (#77, #81).
//   hook       two churches, two calendars, 13 pages between them; the culprit is a small clock: 11 minutes a year
//   drift      the old year is 11 minutes too long; the minutes fill a jar, after 128 years it is a whole day; ten such days by the 16th century
//   jump       Gregory XIII; people go to bed on the 4th and wake on the 15th; ten pages are dropped, the weekdays go on
//   rule       1700, 1800 and 1900 lose their 29 February, 2000 keeps it
//   thirteen   the old calendar kept those three days: 10 + 3
//   jerusalem  1923 here, the old calendar there: on one wall it is the 6th and the 19th
//   future     26 seconds a year; 2100 adds a day to the old one: 20 January from 2101
//   closing    the small clock pushes a whole feast out of its place
// Colours: teal = the new calendar, amber = the old one, red = the error (minutes, and the days they add up to). The two churches are types of building, no portraits.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, Lathe, RBox, Seg, Studio, Swarm, Tag, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { ToyPose } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Page, Words, withFont } from "./parts/paint";
import { Person } from "./parts/person";
import { BX, Built, build } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Flakes } from "./parts/winter";
import { Tick } from "./parts/things";
import RAW from "../data/leap_years.json";

const NEW = "#1E9C8C", OLD = "#E39A2B", ERR = "#E0443E";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };

const times = (S: Timeline) => ({
  six: S.at("hook", "6-ին"), jer: S.at("hook", "Երուսաղեմի"), nineteen: S.at("hook", "19-ին"), same: S.at("hook", "Նույն"), feast: S.at("hook", "տոնը"), gap: S.at("hook", "արանքում"), thirteen0: S.at("hook", "13"), guilty: S.at("hook", "Մեղավորը"), eleven: S.at("hook", "11"),
  drift: S.beat("drift"), d365: S.at("drift", "365"), really: S.at("drift", "Իրականում"), d11: S.at("drift", "11"), trifle: S.at("drift", "Մանրուք"), n128: S.at("drift", "128"), whole: S.at("drift", "ամբողջ"), c16: S.at("drift", "16-րդ"), ten: S.at("drift", "10"),
  jump: S.beat("jump"), pope: S.at("jump", "պապ"), decided: S.at("jump", "որոշեց"), oct4: S.at("jump", "Հոկտեմբերի"), slept: S.at("jump", "քնեցին"), morning: S.at("jump", "առավոտյան"), n15: S.at("jump", "15-ն"), dropped: S.at("jump", "Նոր"), n10: S.at("jump", "10"), gone: S.at("jump", "բաց"), week: S.at("jump", "Շաբաթվա"), thu: S.at("jump", "հինգշաբթիից"), fri: S.at("jump", "ուրբաթ"),
  rule: S.beat("rule"), before: S.at("rule", "Առաջ"), fourth: S.at("rule", "չորրորդ"), now: S.at("rule", "Հիմա"), y17: S.at("rule", "1700-ը"), y18: S.at("rule", "1800-ն"), y19: S.at("rule", "1900-ը"), not: S.at("rule", "չեն"), y20: S.at("rule", "2000-ը"), hundred: S.at("rule", "հարյուրով"), n400: S.at("rule", "400-ի"),
  thirteen: S.beat("thirteen"), three: S.at("thirteen", "երեք"), each: S.at("thirteen", "մեկական"), t10: S.at("thirteen", "10-ին"), plus: S.at("thirteen", "գումարած"), t13: S.at("thirteen", "13։"), here: S.at("thirteen", "Ահա"),
  jerusalem: S.beat("jerusalem"), y1923: S.at("jerusalem", "1923-ին"), stayed: S.at("jerusalem", "Երուսաղեմի"), old: S.at("jerusalem", "հնին"), there: S.at("jerusalem", "Այնտեղ"), n6: S.at("jerusalem", "6-ին"), ours: S.at("jerusalem", "մեր"), n19: S.at("jerusalem", "19-ն"),
  future: S.beat("future"), perfect: S.at("future", "կատարյալ"), s26: S.at("future", "26"), oldOne: S.at("future", "հինը"), y2100: S.at("future", "2100-ին"), more: S.at("future", "կշեղվի"), y2101: S.at("future", "2101-ից"), n20: S.at("future", "20-ին"),
  close: S.beat("closing"), tiny: S.at("closing", "փոքր"), feastC: S.at("closing", "տոն"), moves: S.at("closing", "շարժվի"), end: S.beat("closing").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ an Armenian church as a type: gabled arms, a drum with a pointed dome
const roof = (w: number, d: number, h: number) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); };
const churchGeo = (wall: string, tile: string, trim: string) => build(`ly-ch${wall}`, () => {
  const o: Part[] = [{ g: BX(1.0, 0.06, 1.0, 0.01), c: trim, at: [0, 0.03, 0] }, { g: BX(0.46, 0.5, 0.86, 0.01), c: wall, at: [0, 0.31, 0] }, { g: BX(0.86, 0.5, 0.46, 0.01), c: wall, at: [0, 0.31, 0] },
    { g: roof(0.5, 0.9, 0.17), c: tile, at: [0, 0.56, 0] }, { g: roof(0.5, 0.9, 0.17), c: tile, at: [0, 0.56, 0], rot: [0, Math.PI / 2, 0] },
    { g: new THREE.CylinderGeometry(0.17, 0.175, 0.32, 12), c: wall, at: [0, 0.8, 0] }, { g: new THREE.CylinderGeometry(0.195, 0.195, 0.03, 12), c: trim, at: [0, 0.965, 0] }, { g: new THREE.ConeGeometry(0.2, 0.36, 12), c: tile, at: [0, 1.16, 0] },
    { g: BX(0.15, 0.24, 0.02), c: "#5A3B2A", at: [0, 0.18, 0.435] }, { g: new THREE.CylinderGeometry(0.075, 0.075, 0.02, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateZ(0), c: "#5A3B2A", at: [0, 0.3, 0.435] }];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 2; o.push({ g: BX(0.034, 0.15, 0.014), c: "#3B3642", at: [0.172 * Math.cos(a), 0.8, 0.172 * Math.sin(a)], rot: [0, Math.PI / 2 - a, 0] }); }
  for (const x of [-0.3, 0.3]) o.push({ g: BX(0.05, 0.15, 0.014), c: "#3B3642", at: [x, 0.34, 0.232] });
  for (const [x, y, z, k] of [[0, 1.4, 0, 1], [0, 0.79, 0.43, 0.6]] as const) o.push({ g: BX(0.018 * k, 0.14 * k, 0.018 * k), c: "#E0B84A", at: [x, y, z] }, { g: BX(0.085 * k, 0.018 * k, 0.018 * k), c: "#E0B84A", at: [x, y + 0.022 * k, z] });
  return o;
});
const Church: React.FC<{ at: V3; s?: number; yaw?: number; there?: boolean; snow?: boolean; lit?: number }> = ({ at, s = 1, yaw = 0, there, snow, lit = 0 }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    <Built g={there ? churchGeo("#EAD9B4", "#D8C08E", "#F4E8CC") : churchGeo("#D99C84", "#B56A55", "#EBC0AE")} />
    {snow ? <><mesh position={[0, 1.175, 0]} material={clay("#FFFFFF", { rough: 0.95 })} castShadow><coneGeometry args={[0.185, 0.34, 12, 1, true]} /></mesh><group position={[0, 0.02, 0]}><Built g={build("ly-snow", () => [{ g: roof(0.46, 0.92, 0.16), c: "#FFFFFF", at: [0, 0.565, 0] }, { g: roof(0.46, 0.92, 0.16), c: "#FFFFFF", at: [0, 0.565, 0], rot: [0, Math.PI / 2, 0] }])} /></group></> : null}
    {lit > 0.02 ? <><RBox at={[0, 0.17, 0.448]} size={[0.12, 0.2, 0.006]} r={0.002} mat={clay("#FFD98A", { emissive: "#FFC04A", glow: Math.round(lit * 8) / 6 })} shadow={false} /><pointLight position={[0, 0.25, 0.75]} intensity={0.7 * lit} distance={1.4} color="#FFC873" /></> : null}
  </group>
);
const Island: React.FC<{ at: V3; there?: boolean; children: React.ReactNode }> = ({ at, there, children }) => (
  <group position={at}><mesh position={[0, -0.09, 0]} material={clay(there ? "#E3CFA0" : "#F3F7FB", { rough: 0.95 })} castShadow receiveShadow><cylinderGeometry args={[0.72, 0.62, 0.18, 48]} /></mesh>
    {there ? [[-0.52, -0.26], [0.52, -0.32], [0.55, 0.1]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Seg a={[0, 0, 0]} b={[0, 0.34, 0]} r={0.045} r2={0.02} mat={clay("#5E8A4A")} /><mesh position={[0, 0.3, 0]} material={clay("#5E8A4A", { rough: 0.9 })} castShadow><coneGeometry args={[0.085, 0.55, 14]} /></mesh></group>)
      : [[-0.54, -0.2], [0.54, -0.3]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Seg a={[0, 0, 0]} b={[0, 0.2, 0]} r={0.02} mat={clay("#8A5F3F")} />{[0.2, 0.36].map((y, k) => <mesh key={y} position={[0, y, 0]} material={clay(k ? "#FFFFFF" : "#4F8A62")} castShadow><coneGeometry args={[0.15 - 0.045 * k, 0.24, 14]} /></mesh>)}</group>)}
    {children}</group>
);

// ================================================================ the culprit: a clock with a red slice of 11 minutes
const slice = () => new THREE.CircleGeometry(0.2, 40, Math.PI / 2 - (11 / 60) * Math.PI * 2, (11 / 60) * Math.PI * 2);
let sliceG: THREE.BufferGeometry | null = null;
const Guy: React.FC<{ at: V3; s?: number; yaw?: number; t: number; mood?: "sheepish" | "push" | "happy"; lean?: number; walk?: number }> = ({ at, s = 1, yaw = 0, t, mood = "sheepish", lean = 0, walk = 0 }) => {
  if (s <= 0.01) return null;
  sliceG = sliceG ?? slice();
  const ink = gloss("#2B2530"), sw = Math.sin(walk * 9);
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      <group position={[0, 0.42, 0]} rotation={[0, 0, lean]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(ERR)} castShadow><cylinderGeometry args={[0.28, 0.28, 0.13, 56]} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={clay("#FFFDF6", { rough: 0.5 })} receiveShadow><cylinderGeometry args={[0.24, 0.24, 0.13, 56]} /></mesh>
        <mesh geometry={sliceG} position={[0, 0, 0.0785]} material={clay(ERR, { emissive: ERR, glow: 0.25, side: THREE.DoubleSide })} />
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <Seg key={i} a={[0.2 * Math.sin(a), 0.2 * Math.cos(a), 0.078]} b={[0.222 * Math.sin(a), 0.222 * Math.cos(a), 0.078]} r={0.006} mat={ink} shadow={false} />; })}
        {[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.07 + (mood === "push" ? 0.02 : 0), 0.02, 0.085]} r={[0.024, 0.034, 0.012]} mat={ink} shadow={false} /><Seg a={[q * 0.04, 0.085 + (mood === "sheepish" ? 0.02 : -0.008), 0.084]} b={[q * 0.11, 0.085 + (mood === "sheepish" ? -0.012 : 0.02), 0.084]} r={0.0085} mat={ink} shadow={false} />
          <Ball at={[q * 0.13, -0.05, 0.078]} r={[0.026, 0.016, 0.006]} mat={clay("#F7A8B8")} shadow={false} /></group>)}
        <Tube name={`ly-m${mood}`} pts={mood === "happy" ? [[-0.05, -0.06, 0.085], [0, -0.095, 0.088], [0.05, -0.06, 0.085]] : mood === "push" ? [[-0.045, -0.085, 0.085], [0, -0.08, 0.087], [0.045, -0.085, 0.085]] : [[-0.045, -0.085, 0.085], [-0.01, -0.07, 0.087], [0.045, -0.08, 0.085]]} r={0.0085} mat={ink} shadow={false} />
        <Ball at={[0, 0.31, 0]} r={0.035} mat={metal("#D2A64C")} />
        {mood === "push" ? [-0.06, 0.07].map((y, i) => <Seg key={i} a={[0.26, y, 0.05]} b={[0.42, y + 0.03, 0.06]} r={0.02} mat={ink} />) : [-1, 1].map((q) => <group key={q}><Seg a={[q * 0.27, 0, 0]} b={[q * 0.36, mood === "happy" ? 0.16 : -0.12, 0.05]} r={0.018} mat={ink} /><Ball at={[q * 0.36, mood === "happy" ? 0.18 : -0.14, 0.05]} r={0.036} mat={clay("#FFFFFF")} /></group>)}
      </group>
      {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.09, 0.18, 0]} b={[q * 0.1 + 0.05 * sw * q, 0.04, 0]} r={0.02} mat={ink} /><RBox at={[q * 0.1 + 0.05 * sw * q + 0.02, 0.03, 0.02]} size={[0.13, 0.06, 0.1]} r={0.028} mat={clay("#FFFFFF")} /></group>)}
      {mood === "sheepish" ? <Lathe at={[0.2, 0.62 - 0.12 * ((t * 0.7) % 1), 0.1]} name="ly-sw" pts={[[0, -0.03], [0.02, -0.018], [0.018, 0.004], [0, 0.034]]} mat={clay("#7CC8F0", { rough: 0.1 })} /> : null}
    </group>
  );
};

// a coloured wall close behind white pages, and a floor; SOFT keeps the light low enough for shadows to show
const SOFT = { ambient: 0.68, shade: 0.85, keyDir: [2.6, 4.6, 6] as V3 };
const Room: React.FC<{ c?: string; f?: string; z?: number }> = ({ c = "#BCD2E1", f = "#D9C3A0", z = -0.2 }) => <><RBox at={[0, 2, z - 0.05]} size={[9, 6, 0.1]} r={0.01} mat={clay(c, { rough: 0.95 })} /><RBox at={[0, -0.05, 1.8 + z]} size={[9, 0.1, 3.6]} r={0.01} mat={clay(f, { rough: 0.9 })} /></>;

// ================================================================ hook
const Two: React.FC<{ t: number; a6: number; a19: number; lit: number; pages: number }> = ({ t, a6, a19, lit, pages }) => (
  <group>
    <Island at={[-0.95, 0, 0]}><Church at={[0, 0, -0.06]} s={0.92} yaw={0.25} snow lit={lit} /><Flakes t={t} box={[[-0.7, 0, -0.5], [0.7, 1.7, 0.6]]} n={34} r={0.013} v={0.3} /></Island>
    <Island at={[0.95, 0, 0]} there><Church at={[0, 0, -0.06]} s={0.92} yaw={-0.25} there lit={lit} /></Island>
    <Page n="6" month="հունվար" band={NEW} rings at={[-0.95, 1.72 + 0.02 * Math.sin(t * 2), 0.1]} s={0.5 * a6} /><Page n="19" month="հունվար" band={NEW} rings at={[0.95, 1.72 + 0.02 * Math.sin(t * 2 + 1), 0.1]} s={0.5 * a19} />
    {/* the days between them, as stepping pages */}
    {Array.from({ length: 12 }, (_, i) => { const k = smooth((pages * 1.4 - (i / 12) * 0.4 - 0.0) / 0.35 - i * 0.12), u = (i + 1) / 13; return k > 0.02 ? <Page key={i} n={String(7 + i)} month="" band={ERR} at={[lerp(-0.78, 0.78, u), 0.42 + 0.62 * Math.sin(Math.PI * u), 0.55]} rot={[0, 0, 0.12 * Math.cos(Math.PI * u)]} s={0.155 * k} /> : null; })}
  </group>
);
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const b = (a: number) => 1 + 0.12 * Math.sin(Math.PI * clamp01((t - a) / 0.5)), g = smooth((t - T.guilty + 0.3) / 0.6);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.86, 0], h: 2.75, yaw: -0.2, pitch: 0.14 }, { at: 0, dur: 6.4, c: [0, 0.86, 0], h: 2.55, yaw: 0.08 }, { at: T.same, dur: 4.6, c: [0, 0.86, 0], h: 2.6, yaw: -0.08 }, { at: T.guilty - 0.35, dur: 0.9, c: [0, 0.5, 0.9], h: 1.35, yaw: 0.05, pitch: 0.1 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2.3} bg="#E6F0F7" floor={false}>
        <Two t={t} a6={b(T.six)} a19={b(T.nineteen)} lit={smooth((t - T.same) / 0.6)} pages={clamp01((t - T.gap + 0.3) / 1.6)} />
        <Guy at={[0, 0.0 - 0.5 * (1 - g), 1.0]} s={1.05 * g} t={t} yaw={0.12 * Math.sin(t * 2)} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.same + 0.1) * (1 - ramp(t, T.gap - 0.1, 0.2))} size={54}>նույն եկեղեցին, նույն տոնը</Tag>
      <Tag x={540} y={236} on={pop(t, T.thirteen0 - 0.1) * (1 - ramp(t, T.guilty - 0.1, 0.2))} size={70} bg="#FBD5D2">13 օր</Tag>
      <Tag x={540} y={300} on={pop(t, T.eleven - 0.1)} size={70} bg="#FBD5D2">տարեկան 11 րոպե</Tag>
    </>
  );
};

// ================================================================ the minutes add up
const Rod: React.FC<ShotP> = ({ t, T }) => {
  const g = smooth((t - T.drift.start - 0.2) / 1.2), cut = smooth((t - T.really + 0.1) / 0.8), L = 2.0, e = 0.2;
  const cam = shotAt(t, [{ at: 0, c: [-0.05, 0.78, 0], h: 2.1, yaw: -0.22, pitch: 0.1 }, { at: T.drift.start, dur: 5, c: [-0.05, 0.78, 0], h: 1.95, yaw: 0.06 }, { at: T.d11 - 0.4, dur: 1.0, c: [0.55, 0.8, 0], h: 1.45, yaw: 0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={2.4} floor={false} {...SOFT}>
        <Room />
        <group position={[-L / 2, 0.98, 0]}><RBox at={[(L * g) / 2, 0, 0]} size={[L * g + 0.001, 0.2, 0.2]} r={0.05} mat={clay(OLD, { rough: 0.5, coat: 0.2 })} />{g > 0.95 ? <RBox at={[L - e / 2 + 0.002, 0, 0]} size={[e, 0.204, 0.204]} r={0.05} mat={clay(cut > 0.3 ? ERR : OLD, { rough: 0.45, coat: 0.3 })} /> : null}</group>
        <group position={[-L / 2, 0.55, 0]}>{cut > 0.02 ? <RBox at={[((L - e) * cut) / 2, 0, 0]} size={[(L - e) * cut, 0.2, 0.2]} r={0.05} mat={clay("#FFD43B", { emissive: "#FFC21A", glow: 0.25, rough: 0.5 })} /> : null}</group>
        <group position={[-L / 2 - 0.05, 0.55, 0.1]} scale={cut}><Ball at={[0, 0, 0]} r={0.13} mat={clay("#FFD43B", { emissive: "#FFC21A", glow: 0.9 })} />{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + t * 0.4; return <Seg key={i} a={[0.17 * Math.cos(a), 0.17 * Math.sin(a), 0]} b={[0.225 * Math.cos(a), 0.225 * Math.sin(a), 0]} r={0.013} mat={clay("#FFD43B", { emissive: "#FFC21A", glow: 0.9 })} shadow={false} />; })}</group>
        <group position={[-L / 2 - 0.05, 0.98, 0.1]}><Page n="1" month="" band={OLD} s={0.27} /></group>
        <Guy at={[L / 2 - e / 2, 1.08, 0]} s={0.55 * pop(t, T.d11 - 0.2)} t={t} />
      </Studio>
      <Tag p={[0.1, 1.22, 0]} view={cam} dy={-30} dx={-40} on={pop(t, T.d365 - 0.1)} size={48} bg="#FFE3B8">365 օր 6 ժամ</Tag>
      <Tag p={[-0.05, 0.36, 0]} view={cam} dy={30} on={pop(t, T.really + 0.4)} size={42} bg="#FFF1B8">իրական տարին</Tag>
      <Tag x={540} y={236} on={pop(t, T.drift.start + 0.3)} size={48}>{t > T.d11 - 0.1 ? "մոտ 11 րոպեով կարճ է" : "հին՝ հուլյան օրացույց"}</Tag>
      <Tag x={870} y={1070} on={1} size={30} bg="#FFF7EE">սխեմա</Tag>
    </>
  );
};
const JAR: [number, number][] = [[0, 0], [0.25, 0], [0.28, 0.03], [0.28, 0.6], [0.22, 0.68], [0.22, 0.74], [0.245, 0.76], [0.245, 0.79], [0.205, 0.79], [0.205, 0.67], [0.26, 0.59], [0.26, 0.03], [0, 0.02]];
const Jar: React.FC<ShotP> = ({ t, T }) => {
  const u = clamp01((t - T.trifle) / (T.n128 - T.trifle + 0.35)), run = 133 * smooth(u), yrs = Math.min(128, Math.round(run)), full = pop(t, T.whole + 0.25), ten = t > T.c16 - 0.2, n = ten ? 1 + Math.floor(clamp01((t - T.c16 - 0.1) / (T.ten - T.c16)) * 9.001) : 1;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.56, 0], h: 1.6, yaw: -0.24, pitch: 0.12 }, { at: T.trifle - 0.2, dur: 3.6, c: [0, 0.56, 0], h: 1.42, yaw: 0.1 }, { at: T.c16 - 0.3, dur: 1.2, c: [0, 0.74, 0], h: 2.05, yaw: -0.05, pitch: 0.12 }]);
  const beads = Array.from({ length: 128 }, (_, i) => { const L = Math.floor(i / 16), a = (i % 16) * 2.4 + L * 0.9, r = 0.215 * Math.sqrt(((i % 16) + 0.5) / 16), y = 0.055 + L * 0.068, on = smooth((run - i) / 2), f = clamp01((run - i) / 5); return { p: [r * Math.cos(a), lerp(1.15, y, f * f), r * Math.sin(a)] as V3, r: 0.041 * on }; });
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2.4} floor={false} {...SOFT}>
        <Room z={-0.45} />
        <group position={[ten ? -0.78 * smooth((t - T.c16 + 0.2) / 0.7) : 0, 0, 0]} scale={ten ? lerp(1, 0.72, smooth((t - T.c16 + 0.2) / 0.7)) : 1}>
          <Swarm pts={beads} mat={clay(ERR, { rough: 0.35, coat: 0.4 })} /><Lathe at={[0, 0, 0]} name="ly-jar" pts={JAR} mat={clay("#D9EEF6", { opacity: 0.32, rough: 0.04, coat: 1, env: 1.5 })} />
        </group>
        {ten ? Array.from({ length: 10 }, (_, i) => <Page key={i} n="1" foot="օր" month="" band={ERR} at={[-0.2 + (i % 5) * 0.29, 1.05 - Math.floor(i / 5) * 0.42, 0.0]} rot={[0, -0.06, 0]} s={0.265 * (i < n ? pop(t, T.c16 + 0.0 + i * ((T.ten - T.c16) / 9)) : 0)} />) : <Page n="1" month="" foot="օր" band={ERR} at={[0, 0.42, 0.42]} s={0.42 * full} />}
      </Studio>
      <Tag x={540} y={236} on={1 - ramp(t, T.c16 - 0.2, 0.2)} size={66} bg={yrs >= 128 ? "#FBD5D2" : "#FFFFFF"}>{yrs} տարի</Tag>
      <Tag x={540} y={236} on={pop(t, T.c16)} size={56} bg="#FBD5D2">16-րդ դար՝ մոտ 10 օր</Tag>
    </>
  );
};

// ================================================================ 1582
const Pope: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.decided + 0.2) / 0.5), cam = shotAt(t, [{ at: 0, c: [0.22, 1.1, 0], h: 2.35, yaw: -0.3, pitch: 0.06 }, { at: T.jump.start, dur: 5, c: [0.22, 1.12, 0], h: 2.1, yaw: 0.1 }]);
  return (
    <>
      <Studio view={cam} at={[0.2, 0.9, 0]} area={2.2} floor={false} bg="#EFE3D6">
        <RBox at={[0, -0.05, 0]} size={[6, 0.1, 4]} mat={clay("#C9A98A")} /><RBox at={[0, 1.8, -1.3]} size={[7, 4, 0.1]} mat={clay("#E9D8C6")} />
        {[-1.35, 1.5].map((x) => <group key={x}><mesh position={[x, 1.4, -1.05]} material={clay("#FFFDF6", { rough: 0.6 })} castShadow receiveShadow><cylinderGeometry args={[0.16, 0.18, 2.8, 28]} /></mesh><RBox at={[x, 0.08, -1.05]} size={[0.5, 0.16, 0.5]} r={0.02} mat={clay("#F4ECDC")} /></group>)}
        <RBox at={[0.05, 1.0, -1.2]} size={[2.1, 2.4, 0.04]} r={0.02} mat={clay("#A3303E", { rough: 0.95 })} />
        <Person at={[-0.4, 0, 0]} yaw={0.42} look={{ top: "#FFFFFF", legs: "#FFFFFF", hair: "#E6E2DC", style: "bald", logo: false, shoes: "#A3303E" }} pose={{ arms: [{ to: [-0.24, 1.0, 0.24], pole: [-1, -0.6, 0] }, { to: [lerp(0.2, 0.36, k), lerp(1.0, 1.42, k), lerp(0.25, 0.28, k)], pole: [1, -0.6, 0] }], face: { smile: 0.5, brow: 0.5 * k, look: [0.6, 0] } }} hands={[{ i: 0, dir: [0.4, 0.2, 1], up: [0, 1, 0], pose: "flat" }, k > 0.3 ? { i: 1, dir: [0.6, 0.35, 0.5], up: [0, 1, -0.2], pose: "point" } : null]}
          onHead={<group><mesh position={[0, 0.17, -0.02]} rotation={[-0.2, 0, 0]} material={clay("#A3303E", { rough: 0.8 })} castShadow><sphereGeometry args={[0.185, 32, 16, 0, Math.PI * 2, 0, 1.25]} /></mesh>{Array.from({ length: 13 }, (_, i) => <Ball key={i} at={[0.105 * Math.sin((i - 6) * 0.17), -0.14 - 0.035 * Math.cos((i - 6) * 0.26), 0.155]} r={0.036} mat={clay("#F1EDE6", { rough: 0.95 })} />)}</group>}>
          <Lathe at={[0, 0, 0]} name="ly-cass" pts={[[0, 0.04], [0.28, 0.04], [0.27, 0.1], [0.2, 0.62], [0.17, 0.95], [0, 0.97]]} scale={[1, 1, 0.8]} mat={clay("#FFFFFF", { rough: 0.85 })} /><Lathe at={[0, 0, 0]} name="ly-moz" pts={[[0, 1.02], [0.27, 1.02], [0.265, 1.1], [0.2, 1.3], [0.08, 1.4], [0, 1.4]]} scale={[1, 1, 0.82]} mat={clay("#A3303E", { rough: 0.85 })} />
          <Seg a={[0, 1.3, 0.17]} b={[0, 1.06, 0.225]} r={0.007} mat={metal("#E0B84A")} /><RBox at={[0, 1.02, 0.235]} size={[0.02, 0.12, 0.014]} r={0.004} mat={metal("#E0B84A")} /><RBox at={[0, 1.04, 0.235]} size={[0.08, 0.02, 0.014]} r={0.004} mat={metal("#E0B84A")} />
        </Person>
        <group position={[0.72, 1.12, -0.35]} rotation={[0, -0.25, 0]}><Page n="1582" month="օրացույց" band={k > 0.5 ? NEW : OLD} rings s={0.78 * (1 + 0.06 * Math.sin(Math.PI * k))} /></group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.pope - 0.1)} size={54}>Գրիգոր 13-րդ</Tag>
    </>
  );
};
const Sleep: React.FC<ShotP> = ({ t, T }) => {
  const m = smooth((t - T.morning + 0.3) / 0.6), wake = smooth((t - T.n15 + 0.35) / 0.35), flip = smooth((t - T.n15 + 0.3) / 0.35), br = 0.012 * Math.sin(t * 2.2);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.05, 0], h: 2.2, yaw: -0.24, pitch: 0.12 }, { at: T.oct4 - 0.2, dur: 5, c: [0.05, 1.08, 0], h: 2.05, yaw: 0.1 }]);
  const pose: ToyPose = { hip: -0.32, lean: lerp(-1.25, 0.05, wake), feet: [{ p: [-0.1, 0.42, 0.72], pitch: -1.4 }, { p: [0.1, 0.42, 0.72], pitch: -1.4 }], arms: [{ to: [-0.24, lerp(0.75, 1.0, wake), lerp(-0.1, 0.3, wake)], pole: [-1, -0.4, 0] }, { to: [0.24, lerp(0.75, 1.0, wake), lerp(-0.1, 0.3, wake)], pole: [1, -0.4, 0] }], face: wake > 0.5 ? { eyes: 1, open: 0.7, brow: 1 } : { eyes: 0.02, smile: 0.4 } };
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.2} floor={false} bg={m > 0.5 ? "#F4E6D2" : "#3E4676"} light={lerp(1.5, 2.6, m)} ambient={lerp(0.6, 1, m)}>
        <RBox at={[0, -0.05, 0]} size={[6, 0.1, 4]} mat={clay("#B98F6C")} /><RBox at={[0, 1.8, -1.2]} size={[7, 4, 0.1]} mat={clay(m > 0.5 ? "#F0DFC6" : "#4A5388")} />
        <group position={[-0.78, 1.55, -1.12]}><RBox at={[0, 0, 0]} size={[0.62, 0.74, 0.03]} r={0.01} mat={clay(m > 0.5 ? "#BFE3F5" : "#1F2750", { emissive: m > 0.5 ? "#BFE3F5" : "#1F2750", glow: 0.4 })} /><Ball at={[0.1, 0.12, 0.02]} r={[0.09, 0.09, 0.02]} mat={clay(m > 0.5 ? "#FFD43B" : "#FFF3C4", { emissive: m > 0.5 ? "#FFD43B" : "#FFF3C4", glow: 0.9 })} />{[[0, 0.39, 0.74, 0.06], [0, -0.39, 0.78, 0.07], [-0.33, 0, 0.06, 0.8], [0.33, 0, 0.06, 0.8], [0, 0, 0.03, 0.74]].map(([x, y, w, h], i) => <RBox key={i} at={[x, y, 0.03]} size={[w, h, 0.05]} r={0.01} mat={clay("#8A5F3F")} />)}</group>
        {/* a bed seen from its side, the head on the left */}
        <group position={[-0.1, 0, 0]}><RBox at={[0.1, 0.26, 0]} size={[1.75, 0.2, 0.8]} r={0.03} mat={clay("#8A5F3F")} /><RBox at={[0.1, 0.42, 0]} size={[1.66, 0.16, 0.74]} r={0.06} mat={clay("#FFFFFF", { rough: 0.95 })} /><RBox at={[-0.8, 0.52, 0]} size={[0.08, 0.86, 0.82]} r={0.03} mat={clay("#7A5236")} /><RBox at={[0.98, 0.36, 0]} size={[0.07, 0.5, 0.82]} r={0.03} mat={clay("#7A5236")} />
          <Ball at={[-0.56, 0.58, 0]} r={[0.2, 0.1, 0.3]} mat={clay("#FFFFFF", { rough: 0.95 })} />
          <group position={[-0.12, 0, 0]}><Person yaw={Math.PI / 2} look={{ top: "#F4EDE0", legs: "#F4EDE0", hair: "#6B3A2E", style: "short", logo: false }} pose={pose} onHead={<group position={[0, 0.16, -0.03]} rotation={[-0.35, 0, 0.25]}><mesh material={clay("#5B8DEF")} castShadow position={[0, 0.1, 0]}><coneGeometry args={[0.19, 0.34, 28]} /></mesh><Ball at={[0, 0.29, 0]} r={0.045} mat={clay("#FFFFFF", { rough: 1 })} /></group>} /></group>
          <RBox at={[0.36, 0.56 + br * (1 - wake), 0]} size={[1.12, 0.17, 0.8]} r={0.08} mat={clay("#C9553F", { rough: 0.95 })} />{[0.1, 0.36, 0.62].map((x) => <RBox key={x} at={[x, 0.565 + br * (1 - wake), 0]} size={[0.06, 0.172, 0.803]} r={0.01} mat={clay("#F2C230", { rough: 0.95 })} shadow={false} />)}
        </group>
        <group position={[0.75, 1.55, -0.95]} rotation={[0.5 * Math.sin(Math.PI * flip), -0.12, 0]}><Page n={flip > 0.5 ? "15" : "4"} month="հոկտեմբեր" foot={flip > 0.5 ? "ուրբաթ" : "հինգշաբթի"} band={flip > 0.5 ? NEW : OLD} rings s={0.72} /></group>
        {wake < 0.3 && m < 0.6 ? [0, 1, 2].map((i) => { const u = (t * 0.5 + i / 3) % 1; return <Words key={i} at={[-0.42 + 0.2 * u, 0.95 + 0.5 * u, 0.2]} h={0.1 + 0.1 * u} color="#FFFFFF">z</Words>; }) : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n15 - 0.05)} size={76} bg="#FFD43B">4 → 15</Tag>
    </>
  );
};
const Dropped: React.FC<ShotP> = ({ t, T }) => {
  const wk = t > T.week - 0.2, cam = shotAt(t, [{ at: 0, c: [0, 0.82, 0], h: 2.2, yaw: -0.2, pitch: 0.1 }, { at: T.dropped - 0.2, dur: 4.6, c: [0, 0.82, 0], h: 2.05, yaw: 0.08 }, { at: T.week - 0.2, dur: 3.6, c: [0, 0.95, 0], h: 1.8, yaw: -0.06 }]);
  const X = (i: number) => ((i % 6) - 2.5) * 0.35, Y = (i: number) => (i < 6 ? 1.3 : 0.84), close = smooth((t - T.gone + 0.1) / 0.8);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.4} floor={false} {...SOFT}>
        <Room />
        {wk ? <>
          <Page n="4" month="հոկտեմբեր" foot="հինգշաբթի" band={OLD} rings at={[-0.5, 0.95, 0]} s={0.78 * (1 + 0.07 * Math.sin(Math.PI * clamp01((t - T.thu) / 0.5)))} rot={[0, 0.12, 0]} /><Page n="15" month="հոկտեմբեր" foot="ուրբաթ" band={NEW} rings at={[0.5, 0.95, 0]} s={0.78 * (1 + 0.07 * Math.sin(Math.PI * clamp01((t - T.fri) / 0.5)))} rot={[0, -0.12, 0]} />
        </> : <>
          <Page n="4" month="հոկ." band={OLD} at={[lerp(X(0), -0.33, close), lerp(Y(0), 1.08, close), 0]} s={lerp(0.32, 0.6, close)} /><Page n="15" month="հոկ." band={NEW} at={[lerp(X(11), 0.33, close), lerp(Y(11), 1.08, close), 0]} s={lerp(0.32, 0.6, close)} />
          {Array.from({ length: 10 }, (_, i) => { const f = clamp01((t - T.n10 - 0.1 - i * 0.11) / 0.9), y = Y(i + 1) - (Y(i + 1) - 0.12) * f * f; return <Page key={i} n={String(5 + i)} month="" band={ERR} cross={t > T.n10 - 0.05 + i * 0.05} at={[lerp(X(i + 1), 0.0 + 0.03 * (i - 5), smooth(f)), y, 0.02 + 0.43 * smooth(f)]} rot={[-1.2 * smooth(f), 0, 2.4 * f * (random(`dr${i}`) - 0.5)]} s={0.32 * (1 - 0.35 * smooth(f)) * (1 - smooth((f - 0.75) / 0.25) * 0.99)} />; })}
          <group position={[0, 0, 0.42]}><Lathe at={[0, 0, 0]} name="ly-bin" pts={[[0, 0], [0.19, 0], [0.25, 0.36], [0.235, 0.36], [0.18, 0.02], [0, 0.02]]} mat={clay("#8C93AB", { rough: 0.6 })} /></group></>}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n10 - 0.05) * (wk ? 0 : 1)} size={60} bg="#FBD5D2">10 ամսաթիվ՝ բաց</Tag>
      <Tag x={540} y={236} on={wk ? pop(t, T.week) : 0} size={50}>շաբաթվա օրերը՝ հերթով</Tag>
    </>
  );
};

// ================================================================ the rule
const Fourth: React.FC<ShotP> = ({ t, T }) => {
  const sh = Math.max(0, t - T.rule.start) * 0.34, cam = shotAt(t, [{ at: 0, c: [0, 0.5, 0], h: 1.75, yaw: -0.3, pitch: 0.16 }, { at: T.rule.start, dur: 7, c: [0, 0.52, 0], h: 1.55, yaw: 0.05 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={2.2} bg="#F3E4C8">
        <RBox at={[0, 0.2, 0]} size={[4.4, 0.1, 0.55]} r={0.04} mat={clay("#6B6470")} />
        {Array.from({ length: 14 }, (_, i) => { const x = -1.5 + i * 0.42 - sh, y = 1573 + i, leap = y % 4 === 0, k = leap ? pop(t, T.fourth - 0.35 + 0.16 * ((i - 3) / 4)) : 0; return Math.abs(x) > 1.9 ? null : <group key={i} position={[x, 0.25, 0]}><RBox at={[0, 0.17, 0]} size={[0.36, 0.34, 0.36]} r={0.04} mat={clay(leap && t > T.before ? OLD : "#EFE3CF", { rough: 0.6 })} /><Words at={[0, 0.17, 0.182]} h={0.13} max={0.33}>{String(y)}</Words>{leap ? <Page n="29" month="փետրվար" band={OLD} at={[0, 0.56 + 0.02 * Math.sin(t * 5 + i), 0]} s={0.33 * k} /> : null}</group>; })}
        {[-1.4, -0.7, 0, 0.7, 1.4].map((x) => <mesh key={x} position={[x, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal()}><cylinderGeometry args={[0.075, 0.075, 0.58, 24]} /></mesh>)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.before) * 1} size={54} bg="#FFE3B8">ամեն 4-րդը՝ նահանջ</Tag>
    </>
  );
};
const YEARS = [1700, 1800, 1900, 2000];
const Centuries: React.FC<ShotP> = ({ t, T }) => {
  const at = [T.y17, T.y18, T.y19, T.y20], back = t > T.thirteen.start - 0.1, off = (i: number) => smooth((t - T.not + 0.45 - 0.14 * i) / 0.6), old = smooth((t - T.each + 0.3) / 0.7);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.72, 0], h: 2.3, yaw: -0.22, pitch: 0.1 }, { at: T.now - 0.3, dur: 6, c: [0, 0.74, 0], h: 2.1, yaw: 0.08 }, { at: T.hundred - 0.2, dur: 3.4, c: [0.06, 0.76, 0], h: 2.05, yaw: -0.06 }, { at: T.thirteen.start - 0.1, dur: 3, c: [0, 0.76, 0], h: 2.1, yaw: 0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2.2} bg={back ? "#F3E4C8" : "#DCE9F2"}>
        {YEARS.map((y, i) => { const x = (i - 1.5) * 0.62, k = pop(t, at[i] - 0.1), st = smooth((t - T.now + 0.3 - 0.07 * i) / 0.35), gone = i < 3 && !back ? off(i) : 0, h = 0.62; return (
          <group key={y} position={[x, 0, 0]}>
            <mesh position={[0, (h * st) / 2, 0]} scale={[1, Math.max(0.01, st), 1]} material={clay(i < 3 ? "#EFE3CF" : "#CFE9DF", { rough: 0.7 })} castShadow receiveShadow><cylinderGeometry args={[0.24, 0.26, h, 40]} /></mesh>
            {st > 0.6 ? <Words at={[0, 0.34, 0.255]} h={0.17} max={0.44}>{String(y)}</Words> : null}
            {!back || i < 3 ? <group position={[0.5 * gone * (i - 1), h + 0.36 + 0.5 * gone, 0.6 * gone]} rotation={[0.8 * gone, 0, 0.7 * gone * (i - 1.2)]}><Page n="29" month="փետր." band={back ? OLD : i < 3 ? ERR : NEW} s={0.44 * (back ? old * (1 + 0.1 * Math.sin(Math.PI * clamp01((t - T.each - 0.15 * i) / 0.5))) : k * (1 - gone))} /></group> : null}
          </group>); })}
        {!back ? <Tick at={[0.93 + 0.27, 1.3, 0.15]} s={1.0 * pop(t, T.y20 + 0.6) + 0.0001} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.not - 0.2) * (1 - ramp(t, T.y20 - 0.2, 0.2))} size={56} bg="#FBD5D2">նահանջ չեն</Tag><Tag x={540} y={236} on={pop(t, T.y20) * (1 - ramp(t, T.hundred - 0.1, 0.2))} size={56} bg="#B9E8C6">2000՝ նահանջ</Tag>
      <Tag x={540} y={236} on={pop(t, T.hundred) * (back ? 0 : 1)} size={60} bg="#FFD43B">{t > T.n400 - 0.2 ? "÷ 100 → նաև ÷ 400" : "÷ 100"}</Tag>
      <Tag x={540} y={236} on={back ? pop(t, T.three - 0.1) : 0} size={54} bg="#FFE3B8">հինը՝ + 1, + 1, + 1 օր</Tag>
    </>
  );
};
const Sum: React.FC<ShotP> = ({ t, T }) => {
  const j = smooth((t - T.t13 + 0.5) / 0.5), cam = shotAt(t, [{ at: 0, c: [0, 0.6, 0], h: 1.75, yaw: -0.2, pitch: 0.12 }, { at: T.t10 - 0.2, dur: 4, c: [0, 0.6, 0], h: 1.6, yaw: 0.1 }]);
  const stack = (n: number, x: number, k: (i: number) => number, c: string, c2: string) => Array.from({ length: n }, (_, i) => <RBox key={`${x}${i}`} at={[x + 0.012 * Math.sin(i * 4), 0.04 + i * 0.075, 0]} size={[0.52, 0.068 * Math.min(1, k(i)) + 0.001, 0.4]} r={0.012} rot={[0, 0.05 * Math.sin(i * 7), 0]} mat={clay(i % 2 ? c2 : c, { rough: 0.6 })} />);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2} bg="#DCE9F2">
        {stack(10, lerp(-0.55, 0, j), (i) => pop(t, T.t10 - 0.2 + 0.03 * i), ERR, "#F59A92")}
        <group position={[0, lerp(0, 0.75, j), 0]}>{stack(3, lerp(0.55, 0, j), (i) => pop(t, T.plus + 0.2 + 0.09 * i), OLD, "#F6CC86")}</group>
      </Studio>
      <Tag x={540} y={270} on={pop(t, T.t10 - 0.1)} size={92} bg={t > T.t13 - 0.1 ? "#FFD43B" : "#FFFFFF"}>{t > T.t13 - 0.1 ? "10 + 3 = 13" : t > T.plus ? "10 + 3" : "10"}</Tag>
    </>
  );
};

// ================================================================ here and there
const Wall: React.FC<ShotP> = ({ t, T }) => {
  const sw = smooth((t - T.y1923 + 0.15) / 0.6), right = t > T.stayed - 0.35;
  const cam = right ? shotAt(t, [{ at: 0, c: [0.12, 1.02, 0], h: 2.3, yaw: 0.26, pitch: 0.08 }, { at: T.stayed - 0.35, dur: 9, c: [0.1, 1.04, 0], h: 2.05, yaw: -0.06 }]) : shotAt(t, [{ at: 0, c: [-0.05, 0.98, 0], h: 2.3, yaw: -0.26, pitch: 0.08 }, { at: T.jerusalem.start, dur: 5, c: [-0.05, 1.0, 0], h: 2.1, yaw: 0.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.2} floor={false} bg={right ? "#FBEFD6" : "#E6F0F7"}>
        <RBox at={[0, -0.05, 0]} size={[7, 0.1, 5]} mat={clay(right ? "#E3CFA0" : "#F3F7FB", { rough: 0.95 })} />
        <Church at={[right ? -0.62 : -0.6, 0, -0.35]} s={1.18} yaw={right ? 0.3 : 0.3} there={right} snow={!right} lit={1} />
        {right ? <>
          {/* the old calendar on their wall, ours beside it: one and the same day */}
          <Page n="6" month="հունվար" foot="հին" band={OLD} rings at={[0.32, 1.38, 0.1]} rot={[0, -0.12, 0]} s={0.6 * pop(t, T.old - 0.3)} /><Page n="19" month="հունվար" foot="մեր" band={NEW} rings at={[1.0, 1.38, 0.1]} rot={[0, -0.12, 0]} s={0.6 * pop(t, T.ours - 0.1)} />
          <Person at={[0.68, 0, 0.35]} yaw={-0.35} scale={0.52} look={{ top: "#3B3642", legs: "#3B3642", hair: "#4A3428", style: "short", logo: false, shoes: "#3B3642" }} pose={{ arms: [{ to: [-0.08, 1.15, 0.3], pole: [-1, -0.6, 0] }, { to: [0.08, 1.12, 0.3], pole: [1, -0.6, 0] }], face: { smile: 0.8 } }}><Lathe at={[0, 0, 0]} name="ly-rob" pts={[[0, 0.03], [0.27, 0.03], [0.2, 0.6], [0.175, 0.98], [0, 1.0]]} scale={[1, 1, 0.82]} mat={clay("#3B3642", { rough: 0.9 })} /><Lathe at={[0, 1.13, 0.34]} name="ly-can" pts={[[0, 0], [0.022, 0], [0.022, 0.24], [0, 0.245]]} mat={clay("#FFF6E0")} /><Ball at={[0, 1.42, 0.34]} r={[0.022, 0.042 + 0.006 * Math.sin(t * 12), 0.022]} mat={clay("#FFC04A", { emissive: "#FFA51A", glow: 1.6 })} shadow={false} /></Person>
        </> : <>
          <group position={[0.62, 1.2, 0.05]} rotation={[0.9 * Math.sin(Math.PI * sw), -0.15, 0]}><Page n={sw > 0.5 ? "1923" : "1922"} month="օրացույց" foot={sw > 0.5 ? "նոր" : "հին"} band={sw > 0.5 ? NEW : OLD} rings s={0.82} /></group>
          <Flakes t={t} box={[[-1.6, 0, -0.8], [1.6, 2.6, 1]]} n={70} r={0.016} v={0.4} /></>}
      </Studio>
      <Tag x={540} y={236} on={right ? 0 : pop(t, T.jerusalem.start + 0.3)} size={52}>Հայաստան</Tag><Tag x={540} y={236} on={right ? pop(t, T.stayed) * (1 - ramp(t, T.n19 - 0.25, 0.2)) : 0} size={52} bg="#FFE3B8">Երուսաղեմ՝ հին օրացույցով</Tag>
      <Tag x={540} y={236} on={right ? pop(t, T.n19 - 0.05) : 0} size={64} bg="#FFD43B">նույն օրն է</Tag>
    </>
  );
};

// ================================================================ the future
const Watches: React.FC<ShotP> = ({ t, T }) => {
  const a = pop(t, T.s26 - 0.2), cam = shotAt(t, [{ at: 0, c: [0, 0.72, 0], h: 2.0, yaw: -0.24, pitch: 0.1 }, { at: T.future.start, dur: 5.4, c: [0, 0.74, 0], h: 1.8, yaw: 0.1 }]), an = -((t * 1.2) % (Math.PI * 2));
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={1.8} bg="#DCE9F2">
        <Guy at={[-0.5, 0, 0]} s={1.35} t={t} yaw={0.25} />
        <group position={[0.52, 0.34, 0]} scale={0.62 * (0.5 + 0.5 * a)}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(NEW)} castShadow><cylinderGeometry args={[0.3, 0.3, 0.13, 56]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={clay("#FFFDF6")}><cylinderGeometry args={[0.255, 0.255, 0.13, 56]} /></mesh><RBox at={[0, 0.36, 0]} size={[0.09, 0.12, 0.08]} r={0.02} mat={metal()} />
          {[-1, 1].map((q) => <Ball key={q} at={[q * 0.075, 0.03, 0.085]} r={[0.024, 0.034, 0.012]} mat={gloss("#2B2530")} shadow={false} />)}<Tube name="ly-hm" pts={[[-0.05, -0.06, 0.085], [0, -0.095, 0.088], [0.05, -0.06, 0.085]]} r={0.0085} mat={gloss("#2B2530")} shadow={false} /><Seg a={[0, 0, 0.09]} b={[0.19 * Math.sin(-an), 0.19 * Math.cos(-an), 0.09]} r={0.008} mat={clay(ERR)} shadow={false} /></group>
      </Studio>
      <Tag x={305} y={400} on={1} size={48} bg="#FFE3B8">հին՝ 11 րոպե</Tag><Tag x={655} y={505} on={a} size={46} bg="#C8EBE2">նոր՝ մոտ 26 վայրկյան</Tag>
      <Tag x={540} y={236} on={pop(t, T.perfect - 0.1)} size={50}>տարեկան սխալը</Tag>
    </>
  );
};
const Twenty: React.FC<ShotP> = ({ t, T }) => {
  const add = pop(t, T.more - 0.5), f = smooth((t - T.n20 + 0.4) / 0.5), late = t > T.y2101 - 0.35;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.2, yaw: 0.2, pitch: 0.1 }, { at: T.oldOne - 0.2, dur: 4, c: [0, 0.96, 0], h: 2.0, yaw: -0.05 }, { at: T.y2101 - 0.35, dur: 4.5, c: [0, 1.02, 0], h: 2.1, yaw: 0.1 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.1} floor={!late} bg={late ? "#FBEFD6" : "#F3E4C8"}>
        {late ? <><RBox at={[0, -0.05, 0]} size={[7, 0.1, 5]} mat={clay("#E3CFA0", { rough: 0.95 })} /><Church at={[-0.55, 0, -0.2]} s={1.18} yaw={0.3} there lit={1} /><group position={[0.6, 1.15, 0.1]} rotation={[0.9 * Math.sin(Math.PI * f), -0.15, 0]}><Page n={f > 0.5 ? "20" : "19"} month="հունվար" foot="2101" band={f > 0.5 ? ERR : NEW} rings s={0.86} /></group></>
          : <><mesh position={[0, 0.31, 0]} material={clay("#EFE3CF", { rough: 0.7 })} castShadow receiveShadow><cylinderGeometry args={[0.42, 0.45, 0.62, 48]} /></mesh><Words at={[0, 0.34, 0.445]} h={0.27} max={0.78}>2100</Words><Page n="29" month="փետրվար" band={OLD} at={[0, 1.12 + 0.02 * Math.sin(t * 3), 0]} s={0.72 * add} /></>}
      </Studio>
      <Tag x={540} y={236} on={late ? 0 : pop(t, T.more - 0.2)} size={58} bg="#FFE3B8">հինը՝ + 1 օր</Tag><Tag x={540} y={236} on={late ? pop(t, T.y2101) : 0} size={52}>եթե ոչինչ չփոխվի</Tag>
    </>
  );
};
const Push: React.FC<ShotP> = ({ t, T }) => {
  const u = smooth((t - T.close.start - 0.7) / (T.moves - T.close.start + 0.2)), x = lerp(-0.28, 0.32, u), sh = 0.006 * Math.sin(t * 40) * (u > 0 && u < 1 ? 1 : 0);
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.1, 0], h: 2.5, yaw: -0.24, pitch: 0.1 }, { at: T.close.start, dur: 6, c: [0.02, 1.16, 0], h: 2.4, yaw: 0.08 }]);
  return (
    <Studio view={cam} at={[0, 0.7, 0]} area={2.2} bg="#EEF3F6">
      <group position={[x + sh, 0, 0]}><RBox at={[0.32, 0.05, 0]} size={[1.15, 0.1, 0.7]} r={0.03} mat={clay("#C9A27A")} /><Church at={[0.32, 0.1, 0]} s={1.0} yaw={-0.2} lit={1} /><Page n={u < 0.25 ? "6" : String(Math.min(19, 6 + Math.round(13 * smooth((u - 0.2) / 0.75))))} month="հունվար" band={u > 0.9 ? ERR : NEW} rings at={[0.32, 1.72, 0.05]} s={0.5} /></group>
      <Guy at={[x - 0.62, 0, 0.12]} s={0.95} t={t} mood="push" lean={-0.22} walk={u > 0 && u < 1 ? t : 0} />
      {Array.from({ length: 14 }, (_, i) => <RBox key={i} at={[-0.9 + i * 0.16, 0.004, 0.5]} size={[0.012, 0.006, i % 2 ? 0.07 : 0.12]} r={0.002} mat={clay("#2E2933")} shadow={false} />)}
    </Studio>
  );
};

const HOOK = "Նույն տոնը՝|13 օր տարբերությամբ", CLOSE = "11 րոպեն տոն է|տեղից շարժել";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.drift.start - 0.05, Rod], [T.trifle - 0.25, Jar], [T.jump.start - 0.05, Pope], [T.oct4 - 0.2, Sleep], [T.dropped - 0.2, Dropped], [T.rule.start - 0.05, Fourth], [T.now - 0.3, Centuries], [T.t10 - 0.3, Sum], [T.jerusalem.start - 0.05, Wall], [T.stayed - 0.35, Wall], [T.future.start - 0.05, Watches], [T.oldOne - 0.25, Twenty], [T.y2101 - 0.35, Twenty], [T.close.start - 0.05, Push], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1], back = shot === plan.length - 1;
  return (
    <>
      <Sh t={back ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.same ? <Title text={HOOK} on={1 - ramp(t, T.same - 0.5, 0.35)} size={76} /> : null}
      {t > T.tiny ? <Title text={CLOSE} on={ramp(t, T.feastC - 0.3, 0.4) * (1 - ramp(t, end, 0.25))} size={78} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={76} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.six, name: "pluck1" }, { t: T.nineteen, name: "pluck2" }, { t: T.guilty, name: "pop" }, { t: T.whole + 0.3, name: "ding" }, { t: T.ten, name: "tick" }, { t: T.n15 - 0.05, name: "pop" }, { t: T.gone - 0.3, name: "swish" }, { t: T.fourth, name: "pluck3" },
    { t: T.not - 0.1, name: "whoosh" }, { t: T.y20 + 0.6, name: "ding" }, { t: T.t13, name: "chime" }, { t: T.y1923, name: "swish" }, { t: T.n19, name: "ding" }, { t: T.n20, name: "thud" }, { t: T.moves, name: "thud" },
  ];
};
export const LEAP_YEARS: StudioDef = { id: "LeapYears3D", short: "leap_years", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "drift", "jump", "rule", "thirteen", "jerusalem", "future", "closing"] };
