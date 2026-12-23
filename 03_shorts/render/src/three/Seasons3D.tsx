// seasons_tilt: the seasons come from the tilt, not from the distance (03_shorts/seasons_tilt: script, FACTS.md). 3D studio (DECISIONS #77, #81).
//   hook      the Sun, the Earth in July and in January: when are we nearest?
//   answer    early January, when Yerevan has winter
//   distance  the orbit from above, nearly a circle; 147 and 152 million km as two rods, 3%
//   australia the whole globe in summer at once? no: snow in Yerevan, a beach in Australia
//   tilt      the axis leans 23.5 degrees and points the same way all year; June, December
//   yerevan   the noon Sun at 73 and at 26 degrees over one and the same square
//   spread    a one-metre beam lights 1.04 m or 2.25 m of ground; a one-metre stick and its real shadow
//   daylight  two paths of the Sun, two rods of 24 hours
//   doubt     distance +7%, tilt x2.2, as columns of light
//   takeaway  measure your shadow; the winter Sun is not far, it is low
// Colours: yellow = the Sun and its light, pink = June, blue = December. Computed, not drawn: the tilt, the orbit seen from above (e = 0.0167), the Sun's height
// (90 - 40.18 +- 23.44), the beam's footprint, every shadow (the light really comes from that height), the hours, the columns. Sizes of Sun and Earth are a scheme.
import React from "react";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, H, INKY, RBox, Seg, Studio, Swarm, Tag, Tube, W, clay, gloss, screenOf, shotAt } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { random } from "remotion";
import { Globe, Sun3, TILT, globeWorld, onGlobe } from "./parts/globe";
import { Person } from "./parts/person";
import { Call } from "./parts/labels";
import { Ararat, Flakes, Hat, Scarf, Sky, Street } from "./parts/winter";
import { once } from "./parts/merge";
import RAW from "../data/seasons_tilt.json";

const JUNE = "#EC5A92", DEC = "#2F8FD6", LIGHT = "#FFC21A", SPACE = "#1C2247";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const RAD = Math.PI / 180, LAT = 40.18, EJ = (90 - LAT + 23.44) * RAD, ED = (90 - LAT - 23.44) * RAD;
const YER: [number, number] = [40.18, 44.5], AUS: [number, number] = [-25, 134];
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };

const times = (S: Timeline) => ({
  july: S.at("hook", "հուլիսի՞ն"), jan: S.at("hook", "հունվարին"),
  answer: S.beat("answer"), when: S.at("answer", "Հենց"), winter: S.at("answer", "ձմեռ"), so: S.at("answer", "Ուրեմն"), not: S.at("answer", "լինելուց"),
  distance: S.beat("distance"), circle: S.at("distance", "շրջան"), n147: S.at("distance", "147"), n152: S.at("distance", "152"), diff: S.at("distance", "Տարբերությունն"), three: S.at("distance", "3"),
  aus: S.beat("australia"), all: S.at("australia", "ամբողջ"), summer: S.at("australia", "ամառ", 0), but: S.at("australia", "Մինչդեռ"), yw: S.at("australia", "Երևանում"), aw: S.at("australia", "Ավստրալիայում"),
  tilt: S.beat("tilt"), axis: S.at("tilt", "առանցքը"), n23: S.at("tilt", "23"), year: S.at("tilt", "ամբողջ"), same: S.at("tilt", "նույն"), june: S.at("tilt", "հունիսին"), north: S.at("tilt", "հյուսիսային"), dec: S.at("tilt", "դեկտեմբերին"), south: S.at("tilt", "հարավայինը"),
  yer: S.beat("yerevan"), yj: S.at("yerevan", "Հունիսի"), n73: S.at("yerevan", "73"), yd: S.at("yerevan", "դեկտեմբերին"), n26: S.at("yerevan", "26"),
  spread: S.beat("spread"), beam: S.at("spread", "ճառագայթների"), wide: S.at("spread", "փռվում"), twice: S.at("spread", "երկու"), less: S.at("spread", "կեսից"), shadow: S.at("spread", "Ստվերն"), stick: S.at("spread", "մետրանոց"), s30: S.at("spread", "30"), sdec: S.at("spread", "դեկտեմբերին"), s2: S.at("spread", "2"),
  day: S.beat("daylight"), dj: S.at("daylight", "Հունիսին"), h15: S.at("daylight", "15"), dd: S.at("daylight", "դեկտեմբերին"), h9: S.at("daylight", "9"), weak: S.at("daylight", "Ավելի"),
  doubt: S.beat("doubt"), changes: S.at("doubt", "Փոխում"), dj1: S.at("doubt", "Հունվարին"), p7: S.at("doubt", "7"), tiltW: S.at("doubt", "թեքության"), x2: S.at("doubt", "երկու"),
  take: S.beat("takeaway"), measure: S.at("takeaway", "չափիր"), juneT: S.at("takeaway", "հունիսին"), far: S.at("takeaway", "Ձմռանն"), low: S.at("takeaway", "ցածր"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ space
const Stars: React.FC = () => <Swarm shadow={false} max={150} pts={Array.from({ length: 150 }, (_, i) => { const a = random(`sa${i}`) * Math.PI * 2, e = Math.asin(2 * random(`se${i}`) - 1), R = 34; return { p: [R * Math.cos(e) * Math.cos(a), R * Math.sin(e), R * Math.cos(e) * Math.sin(a)] as V3, r: 0.05 + 0.08 * random(`sr${i}`) }; })} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1 })} />;
const Space: React.FC<{ view: React.ComponentProps<typeof Studio>["view"]; sun?: V3; children: React.ReactNode; dim?: number }> = ({ view, sun = [0, 0, 0], children, dim = 0.42 }) => (
  <Studio view={view} at={[0, 0, 0]} area={4} floor={false} bg={SPACE} light={0} ambient={dim}><pointLight position={sun} intensity={3.4} decay={0} color="#FFF0CF" /><Stars />{children}</Studio>
);
const RO = 1.42; // the drawn orbit
const orbitPts = (r: number): V3[] => Array.from({ length: 97 }, (_, i) => [r * Math.cos((i / 96) * Math.PI * 2), 0, r * Math.sin((i / 96) * Math.PI * 2)]);
const Orbit: React.FC<{ r?: number; c?: string; name?: string; at?: V3; tube?: number }> = ({ r = RO, c = "#8FA0D8", name = "o", at = [0, 0, 0], tube = 0.0085 }) => <group position={at}><Tube name={`se-orb${name}`} pts={orbitPts(r)} r={tube} mat={clay(c, { emissive: c, glow: 0.5 })} shadow={false} /></group>;
const Umbrella: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}><Seg a={[0, 0, 0]} b={[0.06, 0.92, 0]} r={0.022} mat={clay("#F4EAD8")} />
    <group position={[0.06, 0.86, 0]} rotation={[0, 0, -0.07]}>{Array.from({ length: 8 }, (_, i) => <mesh key={i} geometry={once(`se-um${i}`, () => new THREE.SphereGeometry(0.5, 10, 12, (i / 8) * Math.PI * 2, Math.PI / 4, 0, 1.12))} material={clay(i % 2 ? "#FFFFFF" : JUNE, { rough: 0.7, side: THREE.DoubleSide })} position={[0, -0.3, 0]} castShadow />)}</group>
    <RBox at={[-0.42, 0.05, 0.12]} size={[0.5, 0.05, 0.24]} r={0.02} rot={[0, 0.2, 0.08]} mat={clay("#FFD43B")} /><Ball at={[0.42, 0.09, 0.22]} r={0.095} mat={gloss("#F28A1C")} /></group>
);
const Snowman: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}><Ball at={[0, 0.2, 0]} r={[0.27, 0.23, 0.27]} mat={clay("#FFFFFF", { rough: 0.9 })} /><Ball at={[0, 0.52, 0]} r={0.19} mat={clay("#FFFFFF", { rough: 0.9 })} /><Ball at={[0, 0.78, 0]} r={0.14} mat={clay("#FFFFFF", { rough: 0.9 })} />
    {[-1, 1].map((q) => <Ball key={q} at={[q * 0.05, 0.81, 0.125]} r={0.018} mat={gloss("#2B2530")} shadow={false} />)}<mesh position={[0, 0.77, 0.19]} rotation={[Math.PI / 2, 0, 0]} material={clay("#F28A1C")}><coneGeometry args={[0.026, 0.13, 14]} /></mesh>
    {[0.48, 0.57].map((y) => <Ball key={y} at={[0, y, 0.187]} r={0.018} mat={gloss("#2B2530")} shadow={false} />)}<mesh position={[0, 0.94, 0]} material={clay("#2B2530")} castShadow><cylinderGeometry args={[0.09, 0.1, 0.13, 24]} /></mesh><mesh position={[0, 0.885, 0]} material={clay("#2B2530")}><cylinderGeometry args={[0.16, 0.16, 0.02, 28]} /></mesh>
    {[-1, 1].map((q) => <Seg key={q} a={[q * 0.16, 0.55, 0]} b={[q * 0.4, 0.68, 0.02]} r={0.014} mat={clay("#8A5F3F")} />)}<mesh position={[0, 0.665, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#D7263D", { rough: 0.95 })}><torusGeometry args={[0.13, 0.034, 12, 32]} /></mesh></group>
);
const Planted: React.FC<{ lat: number; lon: number; s: number; yaw?: number; children: React.ReactNode }> = ({ lat, lon, s, yaw = 0, children }) => { const g = onGlobe(lat, lon); return s <= 0.005 ? null : <group position={g.at} quaternion={g.q} scale={s}><group rotation={[0, yaw, 0]}>{children}</group></group>; };

const Hook: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.05, 0], h: 3.35, yaw: -0.16, pitch: 0.42, fov: 34 }, { at: 0, dur: 6, c: [0, 0.02, 0], h: 3.05, yaw: 0.14, pitch: 0.36 }]);
  const b = (a: number) => 1 + 0.16 * Math.sin(Math.PI * clamp01((t - a) / 0.5)), jl: V3 = [-RO, 0, 0], jn: V3 = [RO * 0.93, 0, 0];
  return (
    <>
      <Space view={cam}>
        <Orbit /><Sun3 r={0.3} t={t} />
        <Globe at={jl} r={0.34 * b(T.july)} lean={TILT} spin={-0.9 + 0.25 * t} rod /><Globe at={jn} r={0.34 * b(T.jan)} lean={TILT} spin={2.0 + 0.25 * t} rod />
      </Space>
      {([[jl, "հուլի՞ս", T.july, JUNE], [jn, "հունվա՞ր", T.jan, DEC]] as const).map(([p, s, a, c], i) => <Tag key={i} p={p as V3} view={cam} dy={190} on={Math.min(1.12, b(a as number) * (0.96 + 0.05 * Math.sin(t * 6 + i * 3)))} size={56} bg={c as string} ink="#FFFFFF" line="#FFFFFF">{s}</Tag>)}
    </>
  );
};
const Nearest: React.FC<ShotP> = ({ t, T }) => {
  const jn: V3 = [RO * 0.93, 0, 0], cam = shotAt(t, [{ at: 0, c: [0.35, 0.02, 0], h: 2.9, yaw: 0.14, pitch: 0.36, fov: 34 }, { at: T.answer.start - 0.1, dur: 1.7, c: [jn[0] - 0.12, 0, 0], h: 1.25, yaw: 0.5, pitch: 0.2 }]);
  return (
    <>
      <Space view={cam}><Orbit /><Sun3 r={0.3} t={t} /><Globe at={jn} r={0.34} lean={TILT} spin={2.0 + 0.25 * t} rod><Planted lat={YER[0]} lon={YER[1]} s={0.24}><Snowman /></Planted></Globe></Space>
      <Tag x={540} y={300} on={pop(t, T.answer.start + 0.05)} size={76} bg="#FFD43B">3 հունվարի</Tag>
    </>
  );
};
const Cold: React.FC<ShotP> = ({ t, T }) => {
  const sh = 0.012 * Math.sin(t * 42), no = pop(t, T.not - 0.1), th = pop(t, T.so - 0.05);
  const cam = shotAt(t, [{ at: 0, c: [-0.35, 1.7, 0], h: 4.6, yaw: 0.12, pitch: 0.04 }, { at: T.when - 0.2, dur: 5.2, c: [0.1, 1.52, 0], h: 2.6, yaw: -0.05, pitch: 0.03 }]);
  const pose: ToyPose = { arms: [{ to: [0.06, 1.13, 0.2], pole: [-1, -0.6, 0.2] }, { to: [-0.06, 1.05, 0.23], pole: [1, -0.6, 0.2] }], lean: 0.05, face: { smile: -0.6, worry: 0.7, eyes: 0.7, look: [th > 0.5 ? 0.7 : 0, th > 0.5 ? 0.7 : 0], blush: 1 } };
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={5} floor={false}>
        <Sky c={["#F3E6EE", "#CFE0F2", "#A9C6E6"]} /><Ararat at={[-7.4, 2.4, -62]} s={0.44} /><Street snow={1} lit={0.7} />
        <Person at={[-0.25 + sh, 0, 0.3]} yaw={0.2} look={{ ...HERO, top: "#5B6BB5", logo: false }} pose={pose} onHead={<Hat />} onTorso={<Scarf />} hands={[{ i: 0, dir: [1, 0.15, 0.1], up: [0, 0.3, 1], pose: "flat" }, { i: 1, dir: [-1, 0.1, 0.1], up: [0, 0.3, 1], pose: "flat" }]} />
        <Flakes t={t} box={[[-4, 0, -2.6], [4, 5.2, 3]]} n={170} r={0.026} />
        {/* the wrong idea in a bubble: a big near Sun and a beach */}
        {th > 0.02 ? <group position={[0.84, 2.32, 0.1]} scale={1.16 * th}><Ball at={[0, 0, -0.12]} r={[0.62, 0.46, 0.06]} mat={clay("#FFFFFF", { rough: 0.9 })} /><Ball at={[-0.66, -0.42, -0.05]} r={0.085} mat={clay("#FFFFFF")} /><Ball at={[-0.8, -0.58, 0]} r={0.05} mat={clay("#FFFFFF")} /><Sun3 at={[-0.25, 0.08, 0.02]} r={0.17} t={t} rays={11} /><group position={[0.24, -0.27, 0.02]} rotation={[0.1, 0, 0]}><Umbrella s={0.42} /></group>
          {no > 0.02 ? <>{[[-1, 1], [1, 1]].map(([a, b], i) => <Seg key={i} a={[-0.36 * a * no, -0.3 * b * no, 0.32]} b={[0.36 * a * no, 0.3 * b * no, 0.32]} r={0.036} mat={clay("#D7263D", { emissive: "#D7263D", glow: 0.4 })} />)}</> : null}</group> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.winter - 0.1) * (1 - ramp(t, T.so - 0.1, 0.2))} size={60} bg="#BFE0F7">Երևան՝ ձմեռ</Tag>
    </>
  );
};

// ================================================================ distance: the orbit from above, the Sun 1.67% off its middle
const Above: React.FC<ShotP> = ({ t, T }) => {
  const R = 1.18, ex = 0.0167 * R, bars = smooth((t - T.diff + 0.3) / 0.8), jn: V3 = [ex + R - ex, 0, 0], sun: V3 = [ex, 0, 0], jl: V3 = [-R, 0, 0];
  const cam = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 3.1, yaw: 0.14, pitch: 0.5 }, { at: T.distance.start, dur: 1.7, c: [0, 0, 0.0], h: 2.95, yaw: 0, pitch: 1.5 }, { at: T.diff - 0.4, dur: 1.0, c: [0, 0, 0.42], h: 3.5, yaw: 0, pitch: 1.5 }]);
  const Lm = 0.0118, a147 = 147.1 * Lm, a152 = 152.1 * Lm, g1 = smooth((t - T.n147 + 0.1) / 0.6), g2 = smooth((t - T.n152 + 0.1) / 0.6), z1 = 1.5, z2 = 1.72, x0 = -a152 / 2;
  return (
    <>
      <Space view={cam} sun={[ex, 0.25, 0]} dim={0.6}>
        <Orbit r={R} name="t" at={[0, 0, 0]} />
        {/* a perfect circle round the Sun, dashed, to compare with */}
        {Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * Math.PI * 2, k = smooth((t - T.circle + 0.3 - i * 0.008) / 0.3), p = (o: number): V3 => [ex + R * Math.cos(a + o), 0.0, R * Math.sin(a + o)]; return k > 0.02 ? <Seg key={i} a={p(0)} b={p(0.075 * k)} r={0.0085} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.7 })} shadow={false} /> : null; })}
        <group rotation={[-Math.PI / 2, 0, 0]} position={sun}><Sun3 r={0.17} t={t} /></group>
        <Globe at={jn} r={0.13} spin={2 + 0.3 * t} lean={TILT} /><Globe at={jl} r={0.13} spin={-1 + 0.3 * t} lean={TILT} />
        <Seg a={[sun[0] + 0.2, 0.02, 0]} b={[lerp(sun[0] + 0.2, jn[0] - 0.15, g1) + 0.001, 0.02, 0]} r={0.017} mat={clay(DEC, { emissive: DEC, glow: 0.7 })} /><Seg a={[sun[0] - 0.2, 0.02, 0]} b={[lerp(sun[0] - 0.2, jl[0] + 0.15, g2) - 0.001, 0.02, 0]} r={0.017} mat={clay(JUNE, { emissive: JUNE, glow: 0.7 })} />
        {bars > 0.02 ? <group><RBox at={[x0 + (a147 * bars) / 2, 0, z1]} size={[a147 * bars, 0.1, 0.14]} r={0.03} mat={clay(DEC, { emissive: DEC, glow: 0.4 })} /><RBox at={[x0 + (a152 * bars) / 2, 0, z2]} size={[a152 * bars, 0.1, 0.14]} r={0.03} mat={clay(JUNE, { emissive: JUNE, glow: 0.4 })} />
          <RBox at={[x0 + a147 + (a152 - a147) / 2, 0.03, z1]} size={[(a152 - a147) * smooth((t - T.three + 0.5) / 0.4) + 0.001, 0.1, 0.14]} r={0.004} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.8 })} /></group> : null}
      </Space>
      <Tag p={[0.72, 0, 0]} view={cam} dy={-88} on={g1 * (1 - bars)} size={44} bg="#BFE0F7">147 մլն կմ</Tag><Tag p={[-0.68, 0, 0]} view={cam} dy={-88} on={g2 * (1 - bars)} size={44} bg="#F9C6DA">152 մլն կմ</Tag>
      <Tag p={jn} view={cam} dy={66} dx={-26} on={pop(t, T.n147 - 0.6)} size={38}>հունվար</Tag><Tag p={jl} view={cam} dy={66} dx={26} on={pop(t, T.n152 - 0.5)} size={38}>հուլիս</Tag>
      <Tag x={540} y={236} on={pop(t, T.circle - 0.05) * (1 - ramp(t, T.n147 - 0.3, 0.25))} size={56}>գրեթե շրջան</Tag>
      <Tag x={540} y={236} on={pop(t, T.diff + 0.35)} size={64} bg="#FFD43B">տարբերությունը՝ մոտ 3%</Tag>
    </>
  );
};

// ================================================================ one season for the whole planet?
const HOT = { land: "#F4B33F", edge: "#C98A2C", sea: "#53C2DD" }, SPLIT = { land: "#8FC06A", north: "#F6FAFF", south: "#F4B33F", edge: "#8FA0B4" };
const BEACH: [number, number][] = [[40, 44], [-25, 134], [22, 79], [55, 95], [5, 20], [-8, 112], [35, 110], [25, 45]];
const Both: React.FC<ShotP> = ({ t, T }) => {
  const hyp = smooth((t - T.all + 0.2) / 0.6) * (t < T.but ? 1 : 0), real = smooth((t - T.but) / 0.7), y = pop(t, T.yw - 0.05), a = pop(t, T.aw - 0.05), spin = (-88 + 270) * RAD + 0.05 * Math.sin(t * 0.7);
  const cam = shotAt(t, [{ at: 0, c: [0, 0, 0], h: 3.1, yaw: -0.2, pitch: 0.12 }, { at: T.aus.start, dur: 5.5, c: [0, 0, 0], h: 2.65, yaw: 0.05, pitch: 0.14 }, { at: T.but, dur: 4.5, c: [0, 0.02, 0], h: 2.6, yaw: -0.08, pitch: 0.12 }]);
  const Y = globeWorld(YER[0], YER[1], [0, 0, 0], 1, spin), A = globeWorld(AUS[0], AUS[1], [0, 0, 0], 1, spin);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.2} floor={false} bg="#E9F3FA" keyDir={[1.5, 3.4, 6]}>
        <Globe r={1} spin={spin} ink={real > 0.02 ? SPLIT : undefined} over={real > 0.02 ? { ink: HOT, k: 1 - real } : { ink: HOT, k: hyp }}>
          {BEACH.map(([la, lo], i) => <Planted key={i} lat={la} lon={lo} s={0.34 * pop(t, T.all + 0.1 + 0.12 * i) * (1 - smooth((t - T.but + 0.1) / 0.3))} yaw={0.4 * i}><Umbrella /></Planted>)}
          <Planted lat={YER[0]} lon={YER[1]} s={0.46 * y}><Snowman /></Planted><Planted lat={AUS[0]} lon={AUS[1]} s={0.46 * a} yaw={0.3}><Umbrella /></Planted>
        </Globe>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.summer - 0.1) * (1 - ramp(t, T.but - 0.1, 0.2))} size={58} bg="#FFD9A8">ամենուր ամա՞ռ</Tag>
      <Call p={Y} view={cam} x={300} y={330} on={y} bg="#BFE0F7" size={48}>Երևան՝ ձմեռ</Call><Call p={A} view={cam} x={690} y={1056} on={a} bg="#FFD9A8" size={48}>Ավստրալիա՝ ամառ</Call>
    </>
  );
};

// ================================================================ the tilt
const Lean: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.axis + 0.2) / 1.0), arc = smooth((t - T.n23 + 0.2) / 0.6), a = TILT * k;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.12, 0], h: 3.5, yaw: -0.3, pitch: 0.08 }, { at: T.tilt.start, dur: 6, c: [0.05, 0.14, 0], h: 3.3, yaw: 0.0, pitch: 0.06 }]);
  const top = (an: number, r: number): V3 => [r * Math.sin(an), r * Math.cos(an), 0], m = screenOf(top(TILT / 2, 1.62), cam);
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={2.4} floor={false} bg="#E9F3FA" keyDir={[-5, 3.4, 5]}>
        <Globe r={0.98} lean={a} spin={1.2 + 0.5 * t} rod />
        {Array.from({ length: 16 }, (_, i) => <Seg key={i} a={[0, -1.65 + i * 0.22, 0]} b={[0, -1.65 + i * 0.22 + 0.12, 0]} r={0.009} mat={clay("#8C93AB")} shadow={false} />)}
        {arc > 0.02 ? Array.from({ length: 12 }, (_, i) => <Seg key={i} a={top((TILT * arc * i) / 12, 1.45)} b={top((TILT * arc * (i + 1)) / 12, 1.45)} r={0.018} mat={clay("#F28A1C", { emissive: "#F28A1C", glow: 0.4 })} shadow={false} />) : null}
      </Studio>
      <Tag x={m.x + 110} y={m.y - 20} on={pop(t, T.n23)} size={62} bg="#FFD9A8">մոտ 23,5°</Tag>
      <Tag x={540} y={236} on={pop(t, T.tilt.start + 1.2) * (1 - ramp(t, T.n23 - 0.2, 0.2))} size={64} bg="#FFD43B">թեքությունը</Tag>
    </>
  );
};
const Lap: React.FC<ShotP> = ({ t, T }) => {
  // the Earth goes once round between "the whole year" and "in June"; June is on the left, where the north leans to the Sun
  const an = t < T.june - 0.3 ? Math.PI - Math.PI * 2 * (1 - smooth((t - T.year + 0.3) / (T.june - T.year - 0.2))) : Math.PI - Math.PI * smooth((t - T.dec + 0.25) / 0.95);
  const at: V3 = [RO * Math.cos(an), 0, -RO * Math.sin(an) * 0.92], jun = t > T.june - 0.2 && t < T.dec - 0.2, dec = t > T.south - 0.6;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.05, 0], h: 3.4, yaw: 0.1, pitch: 0.4, fov: 34 }, { at: T.year, dur: 3, c: [0, 0.05, 0], h: 3.25, yaw: -0.06, pitch: 0.36 }, { at: T.june - 0.2, dur: 1.0, c: [-0.7, 0.05, 0], h: 2.05, yaw: 0.04, pitch: 0.16 }, { at: T.dec - 0.1, dur: 1.0, c: [0.7, 0.05, 0], h: 2.05, yaw: -0.04, pitch: 0.16 }]);
  return (
    <>
      <Space view={cam}>
        <Orbit /><Sun3 r={0.3} t={t} />
        {/* the axis on eight days of the year: always the same direction */}
        {Array.from({ length: 8 }, (_, i) => { const b = Math.PI - (i / 8) * Math.PI * 2 - 0.0001, on = smooth((t - T.year - 0.05 - i * 0.26) / 0.3) * (1 - smooth((t - T.june + 0.1) / 0.3)); return on > 0.02 ? <group key={i} position={[RO * Math.cos(b), 0, -RO * Math.sin(b) * 0.92]} rotation={[0, 0, -TILT]}><Seg a={[0, -0.4 * on, 0]} b={[0, 0.42 * on, 0]} r={0.014} mat={clay("#FFD9A8", { emissive: "#F28A1C", glow: 0.5 })} shadow={false} /><mesh position={[0, 0.46 * on, 0]} material={clay("#FFD9A8", { emissive: "#F28A1C", glow: 0.5 })}><coneGeometry args={[0.04, 0.09, 16]} /></mesh></group> : null; })}
        <Globe at={at} r={0.42} lean={TILT} spin={t * 1.6} rod />
        {/* sunlight on the half that leans to it */}
        {jun || dec ? [0, 1, 2, 3].map((i) => { const y = (dec ? -1 : 1) * (0.08 + 0.09 * i), s = Math.sign(at[0]), u = (t * 1.1 + i * 0.25) % 1; return <Seg key={i} a={[s * lerp(0.42, 0.95, u), y * 0.8, 0.06]} b={[s * (lerp(0.42, 0.95, u) + 0.17), y * 0.8, 0.06]} r={0.012} mat={clay(LIGHT, { emissive: LIGHT, glow: 1 })} shadow={false} />; }) : null}
      </Space>
      <Tag x={540} y={236} on={pop(t, T.same - 0.1) * (1 - ramp(t, T.june - 0.2, 0.2))} size={56} bg="#FFD9A8">միշտ նույն կողմ</Tag>
      <Tag x={540} y={236} on={jun ? pop(t, T.june) : 0} size={64} bg={JUNE} ink="#FFFFFF" line="#FFFFFF">հունիս</Tag><Tag x={540} y={236} on={t > T.dec - 0.1 ? pop(t, T.dec) : 0} size={64} bg={DEC} ink="#FFFFFF" line="#FFFFFF">դեկտեմբեր</Tag>
      <Tag x={540} y={1035} on={jun ? pop(t, T.north) : 0} size={50} bg="#F9C6DA">հյուսիսը՝ դեպի Արև</Tag><Tag x={540} y={1035} on={dec ? pop(t, T.south) : 0} size={50} bg="#BFE0F7">հարավը՝ դեպի Արև</Tag>
    </>
  );
};

// ================================================================ the ground in Yerevan: one square, two noons
const sunAt = (e: number, r: number, x = 0): V3 => [x + r * Math.cos(e), r * Math.sin(e), 0];
const keyOf = (e: number): V3 => [9 * Math.cos(e), 9 * Math.sin(e), 0.0001];
const DAYLIGHT = { ambient: 0.52, shade: 0.9, keyColor: "#FFF1D6" };
const Square: React.FC<{ snow: number; tiles?: boolean; bare?: boolean; cool?: boolean }> = ({ snow, tiles, bare, cool }) => (
  <group>
    <Sky c={["#FFF4E4", "#D6EAF6", "#A8D2EE"]} to={["#F3EAF0", "#D3E2F2", "#B4CDE8"]} k={snow} />
    {bare ? null : <Ararat at={[-3.5, 0.6, -46]} s={0.3} />}
    <RBox at={[0, -0.1, -4]} size={[60, 0.2, 14]} r={0.02} mat={clay(snow > 0.5 ? "#DCE4EE" : cool ? "#7F8FAE" : "#BFA57C", { rough: 0.95 })} />
    {bare ? null : <group position={[0, 0, -9.5]} scale={0.42}><Street snow={snow > 0.5 ? 1 : 0} lit={0.2} parked={false} /></group>}
    {tiles ? Array.from({ length: 9 }, (_, i) => [0, 1].map((j) => <RBox key={`${i}${j}`} at={[i - 4.5, 0.004, 0.5 - j]} size={[0.97, 0.02, 0.97]} r={0.008} mat={clay(snow > 0.5 ? ((i + j) % 2 ? "#E3EAF3" : "#D6DFEB") : cool ? ((i + j) % 2 ? "#8E9EBD" : "#8494B4") : (i + j) % 2 ? "#CDB48B" : "#BFA57C", { rough: 0.95 })} />)) : null}
  </group>
);
const Heights: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.yd + 0.2) / 1.3), e = lerp(EJ, ED, k), R = 2.75, snow = k > 0.5 ? 1 : 0;
  const cam = shotAt(t, [{ at: 0, c: [0.7, 1.5, 0], h: 4.4, yaw: -0.16, pitch: 0.05 }, { at: T.yer.start, dur: 5, c: [0.75, 1.45, 0], h: 4.1, yaw: 0.08, pitch: 0.05 }, { at: T.yd, dur: 3, c: [0.85, 1.4, 0], h: 4.1, yaw: -0.04 }]);
  const pose: ToyPose = { arms: [{ swing: 0, bend: 0.2 }, { to: [0.13, 1.72, 0.27], pole: [1, -0.3, 0.2] }], head: { pitch: -0.45 * Math.sin(e) }, face: { eyes: 0.6, smile: 0.6 } };
  const n = Math.round(e / RAD), arcP = (a: number, r: number): V3 => [r * Math.cos(a), r * Math.sin(a) + 0.02, -0.05], lb = screenOf(arcP(e / 2, 1.5), cam);
  return (
    <>
      <Studio view={cam} at={[0.6, 0.6, 0]} area={4.4} floor={false} keyDir={keyOf(e)} {...DAYLIGHT} light={3.2}>
        <Square snow={snow} />
        <Person at={[0, 0, 0]} yaw={Math.PI / 2 - 0.35} look={snow ? { ...HERO, top: "#5B6BB5", logo: false } : HERO} pose={pose} hands={[null, { i: 1, dir: [-0.8, 0.3, 0.1], up: [0, 1, 0.3], pose: "flat" }]} onHead={snow ? <Hat /> : undefined} onTorso={snow ? <Scarf /> : undefined} />
        <Sun3 at={sunAt(e, R)} r={0.24} t={t} />
        <Seg a={[0.12, 0.02, -0.05]} b={[R + 0.25, 0.02, -0.05]} r={0.012} mat={clay("#8C93AB")} shadow={false} /><Seg a={[0.05, 0.05, -0.05]} b={sunAt(e, R - 0.4)} r={0.012} mat={clay(LIGHT, { emissive: LIGHT, glow: 0.8 })} shadow={false} />
        {Array.from({ length: 20 }, (_, i) => <Seg key={i} a={arcP((e * i) / 20, 1.15)} b={arcP((e * (i + 1)) / 20, 1.15)} r={0.022} mat={clay(k > 0.5 ? DEC : JUNE, { emissive: k > 0.5 ? DEC : JUNE, glow: 0.4 })} shadow={false} />)}
        {/* where the June Sun stood */}
        {k > 0.3 ? <Ball at={sunAt(EJ, R)} r={0.2} mat={clay("#FFE27A", { opacity: 0.35 })} shadow={false} /> : null}
        {snow ? <Flakes t={t} box={[[-3, 0, -2], [4, 4.6, 2]]} n={90} r={0.022} /> : null}
      </Studio>
      <Tag x={lb.x + 40} y={lb.y} on={pop(t, T.n73 - 0.3)} size={76} bg={k > 0.5 ? "#BFE0F7" : "#F9C6DA"}>{n}°</Tag>
      <Tag x={540} y={236} on={pop(t, T.yj)} size={56} bg={k > 0.5 ? DEC : JUNE} ink="#FFFFFF" line="#FFFFFF">{k > 0.5 ? "դեկտեմբեր, կեսօր" : "հունիս, կեսօր"}</Tag>
    </>
  );
};
const Beam: React.FC<{ e: number; w?: number; L?: number; o?: number }> = ({ e, w = 1, L = 7, o = 0.5 }) => <mesh position={[(L / 2) * Math.cos(e), (L / 2) * Math.sin(e), 0]} rotation={[0, 0, e]} material={once(`se-beam${o}`, () => new THREE.MeshBasicMaterial({ color: "#FFDF5E", transparent: true, opacity: o, depthWrite: false, toneMapped: false }))}><boxGeometry args={[L, w, 0.9]} /></mesh>;
const Spread: React.FC<ShotP> = ({ t, T }) => {
  const k = t < T.beam ? smooth((t - T.spread.start - 0.2) / 1.0) : lerp(1 - smooth((t - T.beam + 0.1) / 0.5), 1, smooth((t - T.wide + 0.15) / 1.0)), e = lerp(EJ, ED, k), foot = 1 / Math.sin(e), dim = Math.sin(e) / Math.sin(EJ), half2 = t > T.less - 0.5;
  const cam = shotAt(t, [{ at: 0, c: [0.4, 0.85, 0], h: 3.5, yaw: -0.24, pitch: 0.3 }, { at: T.spread.start, dur: 5, c: [0.35, 0.8, 0], h: 3.2, yaw: 0.06, pitch: 0.32 }, { at: T.less - 1.5, dur: 3, c: [0.15, 0.6, 0], h: 2.9, yaw: -0.1, pitch: 0.42 }]);
  const f0 = screenOf([-foot / 2, 0.02, 0.62], cam), f1 = screenOf([foot / 2, 0.02, 0.62], cam);
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0]} area={3.6} floor={false} keyDir={keyOf(e)} {...DAYLIGHT} light={2.2}>
        <Square snow={0} tiles bare cool />
        <Beam e={e} />
        {[-0.5, -0.25, 0, 0.25, 0.5].map((o) => { const s = (t * 1.6 + o * 2 + 1) % 1, d = lerp(4.4, 0.3, s), p = (q: number): V3 => [q * Math.cos(e) - o * Math.sin(e), q * Math.sin(e) + o * Math.cos(e), 0.46]; const a = p(d), b = p(d + 0.42); return b[1] > 0.02 ? <Seg key={o} a={[a[0], Math.max(0.02, a[1]), a[2]]} b={b} r={0.017} mat={clay("#FFE27A", { emissive: LIGHT, glow: 1 })} shadow={false} /> : null; })}
        {/* the ground it lights: the same light on 1.04 m or on 2.25 m */}
        <RBox at={[0, 0.02, 0]} size={[foot, 0.016, 0.9]} r={0.004} mat={clay(`#${new THREE.Color("#FFF0C8").lerp(new THREE.Color("#FFB90A"), Math.round(clamp01((dim - 0.35) / 0.65) * 12) / 12).getHexString()}`, { emissive: LIGHT, glow: Math.round(dim * 8) / 16 })} shadow={false} />
        <Person at={[-1.42, 0, -0.95]} yaw={0.75} look={HERO} pose={{ arms: [{ swing: 0, bend: 0.2 }, { to: [0.34, 1.12, 0.3], pole: [1, -0.6, 0] }], face: { smile: 0.6, look: [0.6, -0.6] } }} hands={[null, { i: 1, dir: [0.7, -0.4, 0.6], up: [0, 1, 0.2], pose: "point" }]} />
        {half2 ? <group position={[0, 0.05, 0]}><RBox at={[0, 0, 0]} size={[1.0, 0.03, 0.03]} r={0.01} mat={clay("#2E2933")} />{[-0.5, 0.5].map((x) => <RBox key={x} at={[x, 0, 0]} size={[0.03, 0.03, 0.94]} r={0.01} mat={clay("#2E2933")} />)}</group> : null}
      </Studio>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d={`M ${f0.x} ${f0.y + 34} L ${f1.x} ${f1.y + 34} M ${f0.x} ${f0.y + 16} L ${f0.x} ${f0.y + 52} M ${f1.x} ${f1.y + 16} L ${f1.x} ${f1.y + 52}`} stroke="#2E2933" strokeWidth={9} strokeLinecap="round" fill="none" /></svg>
      <Tag x={(f0.x + f1.x) / 2} y={Math.max(f0.y, f1.y) + 100} on={1} size={54}>{foot.toFixed(2).replace(".", ",")} մ</Tag>
      <Tag x={540} y={236} on={pop(t, T.twice) * (1 - ramp(t, T.less - 0.3, 0.2))} size={62} bg="#FFD43B">մակերեսը՝ × 2,2</Tag>
      <Tag x={540} y={236} on={pop(t, T.less - 0.05)} size={56} bg="#FFE9A8">1 մ²-ին՝ կեսից քիչ լույս</Tag>
    </>
  );
};
const Stick: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.sdec + 0.15) / 1.1), e = lerp(EJ, ED, k), L = 1 / Math.tan(e), cam = shotAt(t, [{ at: 0, c: [-0.12, 0.5, 0], h: 2.2, yaw: 0.2, pitch: 0.46 }, { at: T.shadow - 0.1, dur: 4, c: [-0.14, 0.48, 0], h: 1.95, yaw: -0.05, pitch: 0.5 }, { at: T.sdec - 0.1, dur: 1.4, c: [-0.72, 0.46, 0], h: 2.85, yaw: 0.02, pitch: 0.5 }]);
  const a = screenOf([0, 0.02, 0.24], cam), b = screenOf([-L, 0.02, 0.24], cam);
  return (
    <>
      <Studio view={cam} at={[-0.7, 0.4, 0]} area={2.4} floor={false} keyDir={keyOf(e)} {...DAYLIGHT} light={lerp(3, 4.6, k)}>
        <Square snow={k > 0.5 ? 1 : 0} tiles bare />
        <Seg a={[0, 0, 0]} b={[0, 0.96, 0]} r={0.042} mat={clay("#D7263D")} />
        <RBox at={[-L / 2, 0.016, 0]} size={[L, 0.006, 0.084]} r={0.002} mat={clay(k > 0.5 ? "#76869F" : "#6E5A3C", { rough: 0.95, env: 0.2 })} shadow={false} />{[0.2, 0.4, 0.6, 0.8].map((y, i) => <mesh key={y} position={[0, y + 0.0, 0]} material={clay("#FFFFFF")} castShadow><cylinderGeometry args={[0.0435, 0.0435, 0.1, 28]} /></mesh>)}
        <Seg a={[1.4 * Math.cos(e), 1.4 * Math.sin(e) + 0.985, 0]} b={[-L, 0.02, 0]} r={0.008} mat={clay(LIGHT, { emissive: LIGHT, glow: 0.8 })} shadow={false} />
      </Studio>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} M ${a.x} ${a.y - 18} L ${a.x} ${a.y + 18} M ${b.x} ${b.y - 18} L ${b.x} ${b.y + 18}`} stroke={k > 0.5 ? DEC : JUNE} strokeWidth={12} strokeLinecap="round" fill="none" /></svg>
      <Tag x={(a.x + b.x) / 2} y={a.y + 80} on={pop(t, T.s30 - 0.4)} size={66} bg={k > 0.5 ? "#BFE0F7" : "#F9C6DA"}>{L < 0.95 ? `${Math.round(L * 100)} սմ` : `${(Math.round(L * 10) / 10).toString().replace(".", ",")} մ`}</Tag>
      <Tag p={[0, 0.6, 0]} view={cam} dx={92} on={pop(t, T.stick - 0.2)} size={50}>1 մ</Tag>
      <Tag x={540} y={236} on={pop(t, T.shadow + 0.2)} size={56} bg={k > 0.5 ? DEC : JUNE} ink="#FFFFFF" line="#FFFFFF">{k > 0.5 ? "դեկտեմբերի ստվերը" : "հունիսի ստվերը"}</Tag>
    </>
  );
};

// ================================================================ the length of the day
const HOURS = { j: [5.533, 20.567], d: [8.333, 17.633] };
const Days: React.FC<ShotP> = ({ t, T }) => {
  const kj = clamp01((t - T.dj + 0.1) / 2.6), kd = clamp01((t - T.dd + 0.1) / 2.6), dec = t > T.dd - 0.25, X = (h: number) => (h - 13) * 0.158, path = (e: number, [a, b]: number[], u: number): V3 => { const h = lerp(a, b, u); return [X(h), 0.42 + 2.05 * Math.sin(e) * Math.sin(Math.PI * u) * 0.86, -0.3]; };
  const cam = shotAt(t, [{ at: 0, c: [0, 0.92, 0], h: 3.6, yaw: -0.14, pitch: 0.1 }, { at: T.day.start, dur: 6, c: [0, 0.9, 0], h: 3.35, yaw: 0.08, pitch: 0.1 }, { at: T.dd, dur: 5, c: [0, 0.9, 0], h: 3.35, yaw: -0.06 }]);
  const S = dec ? path(ED, HOURS.d, kd) : path(EJ, HOURS.j, kj), w = kj > 0 && kj < 1 || kd > 0 && kd < 1;
  const rod = (y: number, [a, b]: number[], c: string, u: number) => <group position={[0, y, 0.32]}><Seg a={[X(1), 0, 0]} b={[X(25), 0, 0]} r={0.062} mat={clay("#2B3560", { rough: 0.5 })} />{u > 0.01 ? <Seg a={[X(a), 0, 0]} b={[X(lerp(a, b, u)), 0, 0]} r={0.074} mat={clay(LIGHT, { emissive: LIGHT, glow: 0.4, rough: 0.5 })} /> : null}<Ball at={[X(1) - 0.02, 0, 0.0]} r={0.085} mat={clay(c)} /></group>;
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.8} floor={false} bg="#DCEBF6" keyDir={[S[0] * 2 + 0.5, Math.max(1.5, S[1] * 3), 4]}>
        <RBox at={[0, 0.2, -0.5]} size={[4.3, 0.42, 1.1]} r={0.04} mat={clay(dec ? "#E4EAF2" : "#8CA85A", { rough: 0.95 })} />
        <group position={[0, 0.41, -0.45]} scale={0.085}><Street snow={dec ? 1 : 0} lit={0.4} parked={false} /></group>
        {([[EJ, HOURS.j, JUNE, "j"], [ED, HOURS.d, DEC, "d"]] as const).map(([e, h, c, n]) => <Tube key={n} name={`se-day${n}`} pts={Array.from({ length: 25 }, (_, i) => path(e, h as unknown as number[], i / 24))} r={0.014} to={n === "j" ? Math.max(0.001, kj) : Math.max(0.001, kd)} mat={clay(c, { emissive: c, glow: 0.3 })} shadow={false} />)}
        {w || kj > 0 ? <Sun3 at={S} r={0.15} t={t} rays={12} /> : null}
        {rod(-0.1, HOURS.j, JUNE, kj)}{rod(-0.44, HOURS.d, DEC, kd)}
      </Studio>
      <Tag p={[X(13), -0.1, 0.42]} view={cam} on={pop(t, T.h15 - 0.1)} size={40} bg="#F9C6DA">15 ժամ</Tag><Tag p={[X(13), -0.44, 0.42]} view={cam} on={pop(t, T.h9 - 0.1)} size={40} bg="#BFE0F7">9 ժ 18 ր</Tag>
      <Tag x={540} y={236} on={pop(t, T.day.start + 0.3) * (1 - ramp(t, T.dj - 0.25, 0.2))} size={56} bg="#FFE9A8">ցերեկվա տևողությունը</Tag>
      <Tag x={540} y={236} on={pop(t, T.dj) * (t < T.weak - 0.2 ? 1 : 0)} size={58} bg={dec ? DEC : JUNE} ink="#FFFFFF" line="#FFFFFF">{dec ? "դեկտեմբեր" : "հունիս"}</Tag>
      <Tag x={540} y={236} on={pop(t, T.weak)} size={52} bg="#FFE9A8">ավելի թույլ + ավելի քիչ ժամ</Tag>
    </>
  );
};

// ================================================================ how much each of the two changes: columns of light, true to scale
const Columns: React.FC<ShotP> = ({ t, T }) => {
  const g1 = smooth((t - T.doubt.start - 0.1) / 0.8), g2 = smooth((t - T.doubt.start - 0.5) / 0.8), plus = smooth((t - T.dj1 + 0.1) / 0.9), g3 = smooth((t - T.tiltW + 0.3) / 0.9), g4 = smooth((t - T.x2 + 1.6) / 1.4), B = 0.62;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.72, 0], h: 2.7, yaw: -0.26, pitch: 0.12 }, { at: T.doubt.start, dur: 9, c: [0, 0.74, 0], h: 2.45, yaw: 0.12, pitch: 0.12 }, { at: T.tiltW, dur: 5, c: [0.02, 0.76, 0], h: 2.45, yaw: -0.08 }]);
  const col = (x: number, h: number, k: number, c: string) => <group position={[x, 0, 0]}><mesh position={[0, 0.03, 0]} material={clay(c)} castShadow receiveShadow><cylinderGeometry args={[0.21, 0.23, 0.06, 40]} /></mesh>{k > 0.01 ? <mesh position={[0, 0.06 + (h * k) / 2, 0]} scale={[1, h * k, 1]} material={clay("#FFCE2E", { emissive: LIGHT, glow: 0.55, rough: 0.4, coat: 0.3 })} castShadow><cylinderGeometry args={[0.165, 0.165, 1, 40]} /></mesh> : null}</group>;
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2.1} bg="#F2F6FB">
        {col(-1.08, B, g1, JUNE)}{col(-0.4, B * lerp(1, 1.069, plus), g2, DEC)}{col(0.4, B, g3, DEC)}{col(1.08, B * 2.155, g4, JUNE)}
        {[[-1.08, -0.2, B], [0.4, 1.28, B]].map(([a, b, y], i) => { const k = i ? g4 : plus; return k > 0.3 ? Array.from({ length: 12 }, (_, j) => <Seg key={`${i}${j}`} a={[lerp(a, b, j / 12), 0.06 + y, 0.19]} b={[lerp(a, b, (j + 0.55) / 12), 0.06 + y, 0.19]} r={0.008} mat={clay("#2E2933")} shadow={false} />) : null; })}
      </Studio>
      {([[-1.08, "հուլիս", g1], [-0.4, "հունվար", g2], [0.4, "դեկտ.", g3], [1.08, "հունիս", g4]] as const).map(([x, s, k], i) => <Tag key={i} p={[x, 0, 0.25]} view={cam} dy={52} on={k} size={34}>{s}</Tag>)}
      <Tag x={305} y={350} on={pop(t, T.p7 - 0.1)} size={64} bg="#FFE9A8">+ 7%</Tag><Tag x={775} y={350} on={pop(t, T.x2 + 0.1)} size={64} bg="#FFD43B">× 2,2</Tag>
      <Tag x={305} y={350} on={pop(t, T.doubt.start + 1.0) * (1 - ramp(t, T.changes - 0.1, 0.2))} size={64}>?</Tag><Tag x={305} y={236} on={pop(t, T.doubt.start + 0.3)} size={42}>հեռավորություն</Tag><Tag x={775} y={236} on={pop(t, T.tiltW - 0.05)} size={42}>թեքություն</Tag>
    </>
  );
};
const Measure: React.FC<ShotP> = ({ t, T }) => {
  const j = during(t, T.juneT - 0.15, T.far - 0.25, 0.35), e = lerp(ED, EJ, j), L = 1.78 / Math.tan(ED), tape = smooth((t - T.measure + 0.2) / 0.9);
  const cam = shotAt(t, [{ at: 0, c: [-0.82, 0.8, 0], h: 4.9, yaw: -0.12, pitch: 0.2 }, { at: T.take.start, dur: 4, c: [-0.82, 0.85, 0], h: 4.75, yaw: 0.04, pitch: 0.22 }, { at: T.far - 0.3, dur: 2.6, c: [-0.58, 1.35, 0], h: 5.0, yaw: 0.0, pitch: 0.18 }]);
  return (
    <Studio view={cam} at={[-0.9, 0.7, 0]} area={4.6} floor={false} keyDir={keyOf(e)} {...DAYLIGHT} light={lerp(4.4, 3.2, j)}>
      <Square snow={j > 0.5 ? 0 : 1} />
      <Person at={[0, 0, 0]} yaw={j > 0.5 ? 0.3 : -0.35} look={j > 0.5 ? HERO : { ...HERO, top: "#5B6BB5", logo: false }} pose={{ arms: [{ to: [-0.36, 0.98, 0.26], pole: [-1, -0.6, 0] }, { swing: 0.05, bend: 0.25 }], head: { pitch: t > T.far - 0.2 ? -0.05 : 0.2 }, face: { smile: 0.9, look: t > T.far ? [0.8, 0.2] : [-0.7, -0.6], blush: 0.7 } }} hands={[{ i: 0, dir: [-0.6, -0.5, 0.5], up: [0, 1, 0.3], pose: "point" }, null]} onHead={j > 0.5 ? undefined : <Hat />} onTorso={j > 0.5 ? undefined : <Scarf />} />
      {/* a tape along the winter shadow */}
      <RBox at={[-(L * tape) / 2, 0.012, 0.42]} size={[L * tape + 0.001, 0.012, 0.1]} r={0.003} mat={clay("#FFD43B")} shadow={false} />{Array.from({ length: Math.floor(L * tape * 4) }, (_, i) => <RBox key={i} at={[-(i + 1) * 0.25, 0.02, 0.42 - (i % 4 === 3 ? 0 : 0.022)]} size={[0.012, 0.004, i % 4 === 3 ? 0.09 : 0.045]} r={0.001} mat={clay("#2E2933")} shadow={false} />)}
      <Sun3 at={sunAt(e, 2.25)} r={0.24} t={t} />
      {j < 0.5 ? <Flakes t={t} box={[[-4, 0, -2], [4, 5, 2]]} n={90} r={0.022} /> : null}
    </Studio>
  );
};

const HOOK = "Ե՞րբ ենք Արեգակին|ամենամոտը", CLOSE = "Ձմռանն Արեգակը հեռու չէ։|Այն ցածր է";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.answer.start - 0.15, Nearest], [T.when - 0.15, Cold], [T.distance.start - 0.05, Above], [T.aus.start - 0.05, Both], [T.tilt.start - 0.1, Lean], [T.year - 0.35, Lap], [T.yer.start - 0.05, Heights], [T.spread.start - 0.1, Spread], [T.shadow - 0.2, Stick], [T.day.start - 0.1, Days], [T.doubt.start - 0.05, Columns], [T.take.start - 0.1, Measure], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1], back = shot === plan.length - 1, veil = back ? ramp(t, end + 0.3, 0.4) : t < T.answer.start + 0.2 ? 1 - ramp(t, T.answer.start - 0.3, 0.3) : ramp(t, T.far - 0.1, 0.4) * (1 - ramp(t, end, 0.25));
  return (
    <>
      <Sh t={back ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {veil > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 480, background: "linear-gradient(180deg, #FFF7EE 0px, #FFF7EEF2 330px, #FFF7EE00 480px)", opacity: veil }} /> : null}
      {t < T.answer.start + 0.2 ? <Title text={HOOK} on={1 - ramp(t, T.answer.start - 0.3, 0.3)} size={78} /> : null}
      {t > T.far - 0.2 ? <Title text={CLOSE} on={ramp(t, T.far - 0.1, 0.4) * (1 - ramp(t, end, 0.25))} size={66} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={78} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.answer.start + 0.1, name: "ding" }, { t: T.when - 0.2, name: "whoosh" }, { t: T.not, name: "thud" }, { t: T.three, name: "ding" }, { t: T.aus.start, name: "whoosh" }, { t: T.aw, name: "pop" }, { t: T.n23, name: "tick" }, { t: T.year - 0.2, name: "whoosh" },
    { t: T.n73 + 0.3, name: "ding" }, { t: T.twice + 0.2, name: "ding" }, { t: T.s30, name: "pluck1" }, { t: T.s2, name: "pluck2" }, { t: T.x2 + 0.2, name: "chime" }, { t: T.low, name: "tick" },
  ];
};
export const SEASONS: StudioDef = { id: "Seasons3D", short: "seasons_tilt", raw: RAW, Scene, cues, ownTitle: ["hook", "answer", "distance", "australia", "tilt", "yerevan", "spread", "daylight", "doubt", "takeaway"] };
