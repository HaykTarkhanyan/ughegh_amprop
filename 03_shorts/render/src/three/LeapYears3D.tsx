// leap_years: why Christmas is on 6 January here and on 19 January for the Armenians of Jerusalem (03_shorts/leap_years: script, PLAN.md). 3D studio (#77, #81).
//   hook       snow and evening gold side by side: the same feast, a child here with the 6th, a child there with the 19th; the church inside is one and the same;
//              the pages between them fly out from behind the back of a small clock. The culprit: 11 minutes a year
//   drift      the Earth goes round once, the calendar of the Romans still runs for 11 minutes; three monks grow old while the clock fills its jar;
//              by the 16th century it has pushed the calendar's spring ten days away from the tree
//   jump       Gregory XIII signs; a family goes to bed on the 4th and wakes on the 15th; in a print shop ten days fall out of October 1582, the weekdays go on
//   rule       years march past, every fourth has a 29 February; then 1700, 1800, 1900 and 2000 in person, each on its own number of 400s, to scale
//   thirteen   the clock gives the three their day back; it carries 10 + 3
//   jerusalem  1923 here, and the clock moves out with its bundle; there the old calendar: on the wall it is the 6th, on the guest's phone the 19th
//   future     674 seconds beside 26, bead by bead; 2100 adds a day: 20 January from 2101
//   closing    the small clock pushes a whole feast, table and family, from one church to the other
// Colours: teal = the new calendar, amber = the old one, red = the error (minutes, and the days they add up to). The two churches are types of building, no portraits.
// To scale: the slabs under the four years (year / 400), the two heaps of seconds (674 = 0.0078 day, 26 = 0.0003 day), October 1582. Not to scale: the end of the orbit («սխեմա»).
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, Lathe, RBox, Seg, Studio, Swarm, Tag, Tube, clay, gloss, metal, shotAt } from "./studio";
import type { Face, ToyLook, ToyPose } from "./studio";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Inst, Soft } from "./parts/air";
import { Eyes, faceFor } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Globe, Sun3, TILT } from "./parts/globe";
import { Cone } from "./parts/light";
import { Page, Words, withFont } from "./parts/paint";
import { Person, palm } from "./parts/person";
import type { HandSpec, PersonP } from "./parts/person";
import { ARCH, BX, Built, CY, SP, build, hexMix, once, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Ararat, Flakes, Scarf } from "./parts/winter";
import RAW from "../data/leap_years.json";

const NEW = "#1E9C8C", OLD = "#E39A2B", ERR = "#E0443E", INK = "#2B2530", GOLD = "#E0B84A";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const r1 = (x: number) => Math.round(x * 10) / 10;
const mix = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const bump = (t: number, a: number, d = 0.5) => Math.sin(Math.PI * clamp01((t - a) / d));

const times = (S: Timeline) => ({
  six: S.at("hook", "6-ին"), jer: S.at("hook", "Երուսաղեմի"), nineteen: S.at("hook", "19-ին"), same: S.at("hook", "Նույն"), same2: S.at("hook", "նույն"), gap: S.at("hook", "արանքում"), thirteen0: S.at("hook", "13"), guilty: S.at("hook", "Մեղավորը"), eleven: S.at("hook", "11"),
  drift: S.beat("drift"), hours: S.at("drift", "ժամ"), really: S.at("drift", "Իրականում"), d11: S.at("drift", "11"), trifle: S.at("drift", "Մանրուք"), n128: S.at("drift", "128"), whole: S.at("drift", "ամբողջ"), c16: S.at("drift", "16-րդ"), ten: S.at("drift", "10"),
  jump: S.beat("jump"), pope: S.at("jump", "պապ"), decided: S.at("jump", "որոշեց"), oct4: S.at("jump", "Հոկտեմբերի"), morning: S.at("jump", "առավոտյան"), n15: S.at("jump", "15-ն"), dropped: S.at("jump", "Նոր"), n10: S.at("jump", "10"), gone: S.at("jump", "բաց"), week: S.at("jump", "Շաբաթվա"), thu: S.at("jump", "հինգշաբթիից"), fri: S.at("jump", "ուրբաթ"),
  rule: S.beat("rule"), changed: S.at("rule", "փոխեցին"), before: S.at("rule", "Առաջ"), fourth: S.at("rule", "չորրորդ"), now: S.at("rule", "Հիմա"), y17: S.at("rule", "1700-ը"), y18: S.at("rule", "1800-ն"), y19: S.at("rule", "1900-ը"), not: S.at("rule", "չեն"), y20: S.at("rule", "2000-ը"), hundred: S.at("rule", "հարյուրով"), n400: S.at("rule", "400-ի"),
  thirteen: S.beat("thirteen"), three: S.at("thirteen", "երեք"), t10: S.at("thirteen", "10-ին"), plus: S.at("thirteen", "գումարած"), t13: S.at("thirteen", "13։"), here: S.at("thirteen", "Ահա"),
  jerusalem: S.beat("jerusalem"), y1923: S.at("jerusalem", "1923-ին"), stayed: S.at("jerusalem", "Երուսաղեմի"), old: S.at("jerusalem", "հնին"), there: S.at("jerusalem", "Այնտեղ"), n6: S.at("jerusalem", "6-ին"), simply: S.at("jerusalem", "Պարզապես"), ours: S.at("jerusalem", "մեր"), n19: S.at("jerusalem", "19-ն"),
  future: S.beat("future"), perfect: S.at("future", "կատարյալ"), s26: S.at("future", "26"), oldOne: S.at("future", "հինը"), more: S.at("future", "կշեղվի"), ifs: S.at("future", "Եթե"), y2101: S.at("future", "2101-ից"), n20: S.at("future", "20-ին"),
  close: S.beat("closing"), tiny: S.at("closing", "փոքր"), feastC: S.at("closing", "տոն"), moves: S.at("closing", "շարժվի"), end: S.beat("closing").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ painted backdrops: skies, windows (unlit, so they keep their colour by night)
const flat = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => once(`ly-flat|${key}`, () => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d") as CanvasRenderingContext2D);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false });
});
const grad = (g: CanvasRenderingContext2D, w: number, h: number, stops: string[]) => { const q = g.createLinearGradient(0, 0, 0, h); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, w, h); };
const NIGHT = ["#141C4A", "#26357A", "#5570B8"], DUSK = ["#6B4A86", "#E8835E", "#FBC374"], DAWN = ["#8FB6E0", "#C9DDF0", "#F9DCC9"], SPRING = ["#7DB9E8", "#B9DDF3", "#EAF4EC"], LATER = ["#3A3F8F", "#8E6FC0", "#F2A7B5"];
const SkyWall: React.FC<{ stops: string[]; at: V3; w: number; h?: number; stars?: number; moon?: [number, number]; sun?: [number, number] }> = ({ stops, at, w, h = 7, stars = 0, moon, sun }) => (
  <mesh position={at} material={flat(`sky${stops.join()}${stars}${moon ?? ""}${sun ?? ""}${w}|${h}`, 1024, Math.round((1024 * h) / w), (g) => {
    const H = Math.round((1024 * h) / w); grad(g, 1024, H, stops);
    for (let i = 0; i < stars; i++) { g.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * random(`lsa${i}`)})`; g.beginPath(); g.arc(random(`lsx${i}`) * 1024, random(`lsy${i}`) * H * 0.7, (0.6 + 1.1 * random(`lsr${i}`)) * (12 / w), 0, 7); g.fill(); }
    for (const [q, c] of [[moon, "#FFF3C4"], [sun, "#FFE39A"]] as const) if (q) { const u = g.createRadialGradient(q[0], q[1], 8, q[0], q[1], 70); u.addColorStop(0, `${c}CC`); u.addColorStop(1, `${c}00`); g.fillStyle = u; g.fillRect(0, 0, 1024, H); g.fillStyle = c; g.beginPath(); if (q === moon) { g.arc(q[0], q[1], 19, 0.7, 5.0); g.arc(q[0] + 9, q[1] - 6, 15.5, 4.72, 0.98, true); } else g.arc(q[0], q[1], 24, 0, 7); g.fill(); }
  })}><planeGeometry args={[w, h]} /></mesh>
);
type View4 = "snow" | "spring" | "summer" | "autumn" | "gold" | "moon" | "day" | "rome";
const outside = (k: View4) => flat(`win${k}`, 256, 512, (g) => {
  const S: Record<View4, string[]> = { snow: ["#1B2660", "#3D549F", "#8FA9DC"], spring: ["#9AD0F0", "#DDF1F5", "#BFE3A0"], summer: ["#5FB3EC", "#BFE6F7", "#7DBB5B"], autumn: ["#B9C9DD", "#F0DDB8", "#D98A3D"], gold: ["#5D4285", "#E8835E", "#FBC374"], moon: ["#141C4A", "#26357A", "#4A62A8"], day: ["#8CCBF2", "#D3ECF7", "#FCE9C6"], rome: ["#7FB7E3", "#F6D9B0", "#F3B98A"] };
  grad(g, 256, 512, S[k]);
  const hill = (c: string, y: number, a: number) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + a * Math.sin(x / 38 + a)); g.lineTo(256, 512); g.fill(); };
  const disc = (x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  if (k === "snow") { hill("#E8F0FC", 400, 14); for (let i = 0; i < 60; i++) disc(random(`wx${i}`) * 256, random(`wy${i}`) * 512, 3 + 3 * random(`wr${i}`), "#FFFFFF"); }
  if (k === "spring") { hill("#8CC06A", 390, 12); disc(120, 300, 70, "#F9C9DA"); disc(170, 330, 50, "#F6B3CB"); disc(80, 335, 45, "#FBDCE7"); }
  if (k === "summer") { hill("#5E9E48", 390, 12); disc(130, 300, 78, "#4F8F3E"); disc(180, 90, 30, "#FFE27A"); }
  if (k === "autumn") { hill("#B9803F", 390, 12); disc(120, 300, 70, "#E08A2E"); disc(170, 330, 48, "#C8562B"); }
  if (k === "gold" || k === "moon") { for (let i = 0; i < 26; i++) disc(random(`gx${i}`) * 256, random(`gy${i}`) * 260, 1.6, "#FFFFFF"); if (k === "gold") { hill("#C98F55", 430, 8); for (const x of [60, 190]) { g.fillStyle = "#3F5E3A"; g.beginPath(); g.ellipse(x, 370, 20, 100, 0, 0, 7); g.fill(); } } else { disc(150, 150, 34, "#FFF3C4"); hill("#22305F", 420, 10); } }
  if (k === "day") { disc(150, 190, 34, "#FFE27A"); hill("#9CC47A", 420, 10); }
  if (k === "rome") { g.fillStyle = "#D9A077"; g.fillRect(0, 400, 256, 112); for (const [x, r, y] of [[70, 44, 392], [178, 30, 404]] as const) { g.fillStyle = "#C98B63"; g.fillRect(x - r, y, 2 * r, 60); g.fillStyle = "#8FA7B8"; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.fill(); g.fillRect(x - 5, y - r - 20, 10, 24); } for (const x of [124, 226]) { g.strokeStyle = "#6B4A34"; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 470); g.lineTo(x, 380); g.stroke(); g.fillStyle = "#4F7F4A"; g.beginPath(); g.ellipse(x, 372, 32, 14, 0, 0, 7); g.fill(); } }
});
// an arched window in a wall that stands at the plane z of `at`; what is outside is painted
const Pane: React.FC<{ at: V3; w?: number; h?: number; k: View4; frame?: string }> = ({ at, w = 0.5, h = 0.8, k, frame = "#7A5236" }) => (
  <group position={at}>
    <mesh position={[0, 0, 0.012]} material={outside(k)}><planeGeometry args={[w, h]} /></mesh>
    <Built g={build(`ly-pane${w}|${h}|${frame}`, () => [{ g: BX(w + 0.12, 0.06, 0.07), c: frame, at: [0, h / 2 + 0.02, 0.03] }, { g: BX(w + 0.2, 0.06, 0.14), c: frame, at: [0, -h / 2 - 0.02, 0.05] }, { g: BX(0.06, h + 0.06, 0.07), c: frame, at: [-w / 2 - 0.02, 0, 0.03] }, { g: BX(0.06, h + 0.06, 0.07), c: frame, at: [w / 2 + 0.02, 0, 0.03] }, { g: BX(0.026, h, 0.04), c: frame, at: [0, 0, 0.03] }, { g: BX(w, 0.026, 0.04), c: frame, at: [0, h * 0.12, 0.03] }])} />
  </group>
);

// a page that is turned: it swings towards us from its rings
const Turn: React.FC<{ at: V3; rot?: V3; k: number; s: number; children: React.ReactNode }> = ({ at, rot = [0, 0, 0], k, s, children }) => <group position={[at[0], at[1] + 0.52 * s, at[2]]} rotation={[rot[0] - 1.15 * Math.sin(Math.PI * clamp01(k)), rot[1], rot[2]]}><group position={[0, -0.52 * s, 0]}>{children}</group></group>;

// ================================================================ light one can hold
const Flames: React.FC<{ pts: V3[]; t: number; s?: number; glow?: number }> = ({ pts, t, s = 1, glow = 0.17 }) => (
  <>
    <Inst geo={once("ly-drop", () => new THREE.LatheGeometry(new THREE.SplineCurve([[0, -1], [0.62, -0.72], [0.9, -0.2], [0.62, 0.42], [0.22, 1.05], [0, 1.5]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(18), 14))} mat={clay("#FFC02E", { emissive: "#FF8A00", glow: 0.6, rough: 0.9, env: 0.2 })} ms={pts.map((p, i) => { const f = 1 + 0.14 * Math.sin(t * 11 + i * 2.1) + 0.07 * Math.sin(t * 23 + i); return new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1] + 0.03 * s * f, p[2]), new THREE.Quaternion(), new THREE.Vector3(0.0155 * s, 0.036 * s * f, 0.0155 * s)); })} />
    <Soft color="#FFD084" pts={pts.map((p, i) => ({ p: [p[0], p[1] + 0.03 * s, p[2] - 0.03 * s] as V3, r: glow * s * (1 + 0.08 * Math.sin(t * 9 + i * 1.7)), a: 0.42 }))} />
  </>
);
const Candle: React.FC<{ at: V3; t: number; h?: number; s?: number; glow?: number; id?: number; held?: boolean }> = ({ at, t, h = 0.24, s = 1, glow = 0.22, id = 0, held }) => (
  <group position={at}>{held ? null : <Lathe at={[0, 0, 0]} name="ly-holder" pts={[[0, 0], [0.075, 0], [0.085, 0.014], [0.03, 0.024], [0.022, 0.05], [0.034, 0.07], [0.034, 0.085], [0, 0.086]]} scale={[s * 0.8, 1, s * 0.8]} mat={metal(GOLD)} />}<mesh position={[0, h / 2, 0]} material={clay("#FFF3D6", { rough: 0.5 })} castShadow><cylinderGeometry args={[0.013 * s, 0.016 * s, h, 14]} /></mesh><mesh position={[0, h + 0.008, 0]} material={clay(INK)}><cylinderGeometry args={[0.003, 0.003, 0.03, 6]} /></mesh><Flames pts={[[0, h, 0]]} t={t + id} s={1.25 * s} glow={glow} /></group>
);

// ================================================================ an Armenian church as a type: a cross of gabled arms, a drum with a pointed dome
const gable = (w: number, d: number, h: number) => once(`ly-gab${w}|${d}|${h}`, () => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2) as THREE.BufferGeometry; });
const slit = (x: number, y: number, z: number, w: number, h: number, c: string, d = 0.02): Part[] => [{ g: BX(w, h, d), c, at: [x, y, z] }, { g: ARCH(w / 2, d), c, at: [x, y + h / 2, z] }];
const churchGeo = (wall: string, tile: string, trim: string) => build(`ly-ch2${wall}`, () => {
  const o: Part[] = [{ g: BX(1.2, 0.05, 1.2, 0.01), c: trim, at: [0, 0.025, 0] }, { g: BX(1.08, 0.05, 1.08, 0.01), c: trim, at: [0, 0.075, 0] },
    { g: BX(0.5, 0.6, 0.92), c: wall, at: [0, 0.4, 0] }, { g: BX(0.92, 0.6, 0.5), c: wall, at: [0, 0.4, 0] }, { g: BX(0.76, 0.42, 0.76), c: wall, at: [0, 0.31, 0] },
    { g: gable(0.58, 1.0, 0.2), c: tile, at: [0, 0.7, 0] }, { g: gable(0.58, 1.0, 0.2), c: tile, at: [0, 0.7, 0], rot: [0, Math.PI / 2, 0] },
    { g: gable(0.5, 0.94, 0.17), c: wall, at: [0, 0.69, 0] }, { g: BX(0.54, 0.03, 0.96), c: trim, at: [0, 0.695, 0] }, { g: BX(0.96, 0.03, 0.54), c: trim, at: [0, 0.695, 0] },
    { g: CY(0.19, 0.36, 12), c: wall, at: [0, 0.98, 0] }, { g: CY(0.215, 0.035, 12), c: trim, at: [0, 1.165, 0] }, { g: CY(0.205, 0.025, 12), c: trim, at: [0, 0.83, 0] }, { g: CY(0.225, 0.42, 12, 0.004), c: tile, at: [0, 1.39, 0] }];
  // the portal and the windows
  o.push(...slit(0, 0.24, 0.466, 0.25, 0.28, trim, 0.03), ...slit(0, 0.23, 0.48, 0.17, 0.26, "#5A3B2A", 0.02), ...slit(0, 0.57, 0.464, 0.075, 0.1, trim));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + Math.PI / 12; o.push({ g: BX(0.014, 0.3, 0.014), c: trim, at: [0.19 * Math.cos(a), 0.99, 0.19 * Math.sin(a)] }); }
  for (const x of [-0.355, 0.355]) o.push(...slit(x, 0.4, 0.254, 0.09, 0.2, trim));
  // single stones of another shade
  for (let i = 0; i < 64; i++) { const c = hexMix(wall, i % 2 ? "#8A4B3C" : "#FFF3E4", 0.2 + 0.2 * random(`lcs${i}`)), row = Math.floor(random(`lcy${i}`) * 11), y = 0.13 + row * 0.05, u = random(`lcx${i}`) - 0.5; if (i % 2) { const x = u * 0.42; if (Math.abs(x) < 0.17 && y < 0.55) continue; o.push({ g: BX(0.075, 0.042, 0.008), c, at: [x, y, 0.4605] }); } else { const x = (u > 0 ? 1 : -1) * (0.3 + 0.12 * Math.abs(2 * u)); if (y > 0.27 && y < 0.56) continue; o.push({ g: BX(0.07, 0.042, 0.008), c, at: [x, y, 0.2505] }, { g: BX(0.008, 0.042, 0.075), c, at: [u > 0 ? 0.4605 : -0.4605, y, u * 0.36] }); } }
  for (const [x, y, z, k] of [[0, 1.65, 0, 1], [0, 0.945, 0.49, 0.6]] as const) o.push({ g: BX(0.018 * k, 0.15 * k, 0.018 * k), c: GOLD, at: [x, y, z] }, { g: BX(0.09 * k, 0.018 * k, 0.018 * k), c: GOLD, at: [x, y + 0.025 * k, z] });
  return o;
});
const churchLight = () => build("ly-chl", () => { const o: Part[] = [...slit(0, 0.57, 0.472, 0.045, 0.09, "#FFFFFF"), ...slit(0, 0.23, 0.484, 0.12, 0.24, "#FFFFFF", 0.018)]; for (const x of [-0.355, 0.355]) o.push(...slit(x, 0.4, 0.262, 0.055, 0.19, "#FFFFFF")); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 2; o.push({ g: BX(0.04, 0.18, 0.016), c: "#FFFFFF", at: [0.187 * Math.cos(a), 0.99, 0.187 * Math.sin(a)], rot: [0, Math.PI / 2 - a, 0] }); } return o; });
const Church: React.FC<{ at: V3; s?: number; yaw?: number; there?: boolean; snow?: boolean; lit?: number }> = ({ at, s = 1, yaw = 0, there, snow, lit = 1 }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    <Built g={there ? churchGeo("#E6CB96", "#B4884F", "#F8ECCF") : churchGeo("#D2907A", "#A85F4E", "#EDC4B2")} />
    <Built g={churchLight()} mat={painted(0.5, { tint: hexMix("#4A3A44", "#FFD98A", lit), emissive: "#FFB03A", glow: r1(lit * 1.1) })} shadow={false} />
    {snow ? <Built g={build("ly-snow2", () => [{ g: gable(0.56, 1.02, 0.2), c: "#F7FAFF", at: [0, 0.722, 0] }, { g: gable(0.56, 1.02, 0.2), c: "#F7FAFF", at: [0, 0.722, 0], rot: [0, Math.PI / 2, 0] }, { g: CY(0.2, 0.37, 12, 0.004), c: "#F7FAFF", at: [0, 1.435, 0] }, { g: BX(1.22, 0.03, 0.16, 0.014), c: "#F7FAFF", at: [0, 0.06, 0.54] }])} mat={painted(0.95)} /> : null}
  </group>
);
const Fir: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <Built at={at} scale={s} g={build("ly-fir", () => [{ g: CY(0.04, 0.24, 10), c: "#7A5236", at: [0, 0.1, 0] }, ...[0.3, 0.52, 0.72].flatMap((y, k): Part[] => [{ g: CY(0.26 - 0.06 * k, 0.32, 14, 0.01), c: "#2F6B55", at: [0, y, 0] }, { g: CY(0.2 - 0.05 * k, 0.24, 14, 0.008), c: "#EEF4FF", at: [0, y + 0.055, 0.004] }])])} />;
const Cypress: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <Built at={at} scale={s} g={build("ly-cyp", () => [{ g: CY(0.03, 0.2, 10), c: "#7A5236", at: [0, 0.1, 0] }, { g: once("ly-cypg", () => new THREE.LatheGeometry([[0, 0.12], [0.1, 0.2], [0.13, 0.42], [0.1, 0.8], [0.04, 1.12], [0, 1.2]].map(([x, y]) => new THREE.Vector2(x, y)), 14)), c: "#4E7A45" }])} />;

// ================================================================ people
const Who: React.FC<PersonP & { eyes?: EyesP }> = ({ eyes = {}, pose, onHead, look, ...p }) => <Person {...p} look={look} pose={{ ...pose, face: faceFor(pose.face) }} onHead={<><Eyes skin={look.skin} iris="#7A5230" {...eyes} />{onHead}</>} />;
const fist = (i: 0 | 1): HandSpec => ({ i, dir: [i ? -0.2 : 0.2, 0.1, 1], up: [i ? 1 : -1, 0.1, 0.1], pose: "fist" });
const LG = (name: string, pts: [number, number][], n = 22) => once(`ly-lg${name}`, () => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(26).map((q) => new THREE.Vector2(Math.max(0, q.x), q.y)), n) as THREE.BufferGeometry);
const Robe: React.FC<{ c: string; rough?: number }> = ({ c, rough = 0.88 }) => <Lathe at={[0, 0, 0]} name="ly-robe" pts={[[0, 0.03], [0.27, 0.03], [0.275, 0.07], [0.215, 0.55], [0.185, 0.88], [0.172, 1.0], [0, 1.02]]} scale={[1, 1, 0.84]} mat={clay(c, { rough })} />;
const Dress: React.FC<{ c: string }> = ({ c }) => <Lathe at={[0, 0, 0]} name="ly-dress" pts={[[0, 0.22], [0.26, 0.22], [0.27, 0.26], [0.22, 0.6], [0.175, 0.86], [0, 0.88]]} scale={[1, 1, 0.88]} mat={clay(c, { rough: 0.88 })} />;
const Beard: React.FC<{ c?: string; L?: number; tash?: boolean }> = ({ c = "#EDE8DF", L = 0.03, tash = true }) => (
  <>
    <Swarm mat={clay(c, { rough: 0.95 })} pts={Array.from({ length: 30 }, (_, i) => { const row = Math.floor(i / 15), a = ((i % 15) - 7) * 0.2, f = Math.max(0, Math.cos(a * 1.05)), el = -lerp(0.12, 0.72, f); return { p: [0.188 * Math.sin(a) * Math.cos(el) * (1 - 0.25 * row), 0.198 * Math.sin(el) - 0.012 - row * (0.035 + L * f), 0.182 * Math.cos(a) * Math.cos(el) + 0.012 * f] as V3, r: 0.044 - 0.006 * row }; })} />
    {tash ? [-1, 1].map((s) => <Seg key={s} a={[s * 0.012, -0.052, 0.206]} b={[s * 0.082, -0.075, 0.18]} r={0.019} r2={0.01} mat={clay(c, { rough: 0.95 })} />) : null}
  </>
);
const Hood: React.FC<{ c: string; point?: boolean; knot?: boolean }> = ({ c, point, knot }) => { const m = clay(c, { rough: 0.95 }); return (
  <group>
    <Ball at={[0, 0.03, -0.045]} r={[0.232, 0.236, 0.212]} mat={m} /><Ball at={[0, -0.17, -0.075]} r={[0.2, 0.2, 0.13]} mat={m} />
    {point ? <Lathe at={[0, 0.14, -0.04]} name="ly-vegh" pts={[[0.222, 0], [0.205, 0.07], [0.14, 0.17], [0.055, 0.25], [0, 0.29]]} mat={m} /> : null}
    {knot ? <><Ball at={[0, -0.215, 0.12]} r={[0.05, 0.034, 0.034]} mat={m} /><Seg a={[0.01, -0.22, 0.13]} b={[0.06, -0.31, 0.15]} r={0.024} mat={m} /><Seg a={[-0.01, -0.22, 0.13]} b={[-0.05, -0.31, 0.15]} r={0.024} mat={m} /></> : null}
  </group>); };
const Fur: React.FC<{ c?: string }> = ({ c = "#4A3A36" }) => <Lathe at={[0, 0.09, -0.02]} name="ly-fur" pts={[[0, 0], [0.214, 0], [0.226, 0.03], [0.216, 0.14], [0.17, 0.175], [0, 0.18]]} mat={clay(c, { rough: 1 })} />;
const Cap3: React.FC<{ c?: string }> = ({ c = "#3B3642" }) => <Lathe at={[0, 0.11, -0.01]} name="ly-cap3" pts={[[0, 0], [0.206, 0], [0.225, 0.03], [0.2, 0.09], [0, 0.11]]} mat={clay(c, { rough: 0.9 })} />;
const Gem: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}><RBox at={[0, 0, 0]} size={[0.022, 0.13, 0.014]} r={0.005} mat={metal(GOLD)} /><RBox at={[0, 0.022, 0]} size={[0.085, 0.022, 0.014]} r={0.005} mat={metal(GOLD)} /></group>;
const CLERK: ToyLook = { top: "#33303D", legs: "#33303D", hair: "#4A3428", style: "short", logo: false, shoes: "#26232E" };

// crowds of the same clay: one draw each, with a hat of their time and a candle in both hands (1 high)
type Hat = "hood" | "veil" | "scarf" | "fur" | "cap" | "hair" | "bob" | "wide" | "dome";
type Soul = { x: number; z: number; y?: number; s?: number; yaw?: number; robe: string; hat: Hat; hc: string; skin?: string; candle?: boolean };
const soulGeo = (robe: string, hat: Hat, hc: string, skin: string, candle: boolean) => build(`ly-soul|${robe}|${hat}|${hc}|${skin}|${candle}`, () => {
  const o: Part[] = [{ g: LG("soul", [[0, 0], [0.165, 0], [0.172, 0.03], [0.14, 0.32], [0.128, 0.54], [0.07, 0.635], [0, 0.65]]), c: robe }, { g: SP(0.135), c: skin, at: [0, 0.77, 0] }, { g: SP(0.016), c: skin, at: [0, 0.755, 0.136] }];
  for (const q of [-1, 1]) { o.push({ g: SP(1), c: INK, at: [q * 0.047, 0.785, 0.123], s: [0.013, 0.018, 0.008] }, { g: SP(1), c: "#F0A08A", at: [q * 0.078, 0.74, 0.106], s: [0.02, 0.012, 0.006] }, stick([q * 0.12, 0.55, 0], [q * 0.13, 0.4, 0.09], 0.046, 0.04, robe), { g: SP(0.04), c: robe, at: [q * 0.13, 0.4, 0.09] }, { g: SP(0.046), c: robe, at: [q * 0.12, 0.55, 0] }, stick([q * 0.13, 0.4, 0.09], [q * 0.03 + 0.03, 0.395, 0.2], 0.04, 0.032, robe), { g: SP(0.036), c: skin, at: [q * 0.022 + 0.035, 0.4, 0.215] }); }
  o.push({ g: once("ly-smile", () => new THREE.TorusGeometry(0.031, 0.0048, 6, 14, Math.PI * 0.8).rotateZ(Math.PI * 1.1) as THREE.BufferGeometry), c: INK, at: [0, 0.742, 0.129], rot: [0.12, 0, 0] });
  if (candle) o.push({ g: CY(0.012, 0.17, 10), c: "#FFF3D6", at: [0.035, 0.475, 0.232] });
  if (hat === "hood" || hat === "veil" || hat === "scarf") o.push({ g: SP(1), c: hc, at: [0, 0.795, -0.034], s: [0.156, 0.158, 0.142] }, { g: SP(1), c: hc, at: [0, 0.66, -0.05], s: [0.13, 0.12, 0.09] });
  if (hat === "hood") o.push({ g: LG("vegh", [[0, 0], [0.15, 0], [0.14, 0.05], [0.095, 0.12], [0.036, 0.175], [0, 0.2]]), c: hc, at: [0, 0.86, -0.03] });
  if (hat === "scarf") o.push({ g: SP(1), c: hc, at: [0, 0.63, 0.09], s: [0.04, 0.026, 0.026] });
  if (hat === "fur") o.push({ g: CY(0.142, 0.13, 18, 0.13), c: hc, at: [0, 0.9, -0.012] });
  if (hat === "cap") o.push({ g: CY(0.15, 0.055, 18, 0.13), c: hc, at: [0, 0.885, 0] }, { g: BX(0.16, 0.014, 0.09, 0.006), c: hc, at: [0, 0.862, 0.14] }, { g: SP(1), c: "#4A3428", at: [0, 0.79, -0.022], s: [0.142, 0.13, 0.13] });
  if (hat === "hair" || hat === "bob") o.push({ g: SP(1), c: hc, at: [0, 0.805, -0.026], s: [0.147, 0.135, 0.135] }); if (hat === "bob") o.push({ g: SP(1), c: hc, at: [0, 0.72, -0.05], s: [0.15, 0.14, 0.1] });
  if (hat === "wide") o.push({ g: CY(0.235, 0.022, 24), c: hc, at: [0, 0.87, 0] }, { g: CY(0.13, 0.11, 18, 0.105), c: hc, at: [0, 0.93, 0] }, { g: SP(1), c: "#6B3A2E", at: [0, 0.78, -0.03], s: [0.146, 0.13, 0.13] });
  if (hat === "dome") o.push({ g: SP(1), c: hc, at: [0, 0.82, -0.02], s: [0.15, 0.13, 0.14] }, { g: CY(0.006, 0.12, 8), c: "#8FA3C8", at: [0.08, 0.98, 0] }, { g: SP(0.022), c: "#5FE0D0", at: [0.08, 1.05, 0] });
  return o;
});
const Souls: React.FC<{ list: Soul[]; t: number; hop?: number; glow?: number }> = ({ list, t, hop = 0, glow = 0.13 }) => {
  const y = (p: Soul, i: number) => (p.y ?? 0) + hop * Math.abs(Math.sin(t * 5 + i * 1.3)), lit = list.filter((p) => p.candle !== false);
  return (
    <>
      {list.map((p, i) => <Built key={i} g={soulGeo(p.robe, p.hat, p.hc, p.skin ?? "#F7CBA6", p.candle !== false)} at={[p.x, y(p, i), p.z]} rot={[0, (p.yaw ?? 0) + 0.05 * Math.sin(t * 1.3 + i * 2), 0.018 * Math.sin(t * 1.6 + i)]} scale={p.s ?? 1} mat={painted(0.8)} />)}
      {lit.length ? <Flames t={t} s={0.85} glow={glow} pts={lit.map((p) => { const i = list.indexOf(p), s = p.s ?? 1, w = p.yaw ?? 0; return [p.x + (Math.sin(w) * 0.232 + Math.cos(w) * 0.035) * s, y(p, i) + 0.56 * s, p.z + (Math.cos(w) * 0.232 - Math.sin(w) * 0.035) * s] as V3; })} /> : null}
    </>
  );
};

// ================================================================ the culprit: an alarm clock with a red slice of 11 minutes
type Mood = "calm" | "sly" | "shock" | "sad" | "glad" | "push" | "sleep";
const unitC = () => once("ly-unitc", () => new THREE.CylinderGeometry(1, 1, 1, 14));
const Limb: React.FC<{ a: V3; b: V3; r: number; mat: THREE.Material }> = ({ a, b, r, mat }) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(); return L < 1e-4 ? null : <><mesh position={A.addScaledVector(D, 0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.clone().normalize())} scale={[r, L, r]} geometry={unitC()} material={mat} castShadow /><Ball at={b} r={r} mat={mat} /></>; };
const BROW: Record<Mood, [number, number]> = { calm: [0.105, 0.105], sly: [0.1, 0.13], shock: [0.142, 0.14], sad: [0.132, 0.096], glad: [0.12, 0.118], push: [0.09, 0.122], sleep: [0.095, 0.09] };
const MOUTH: Partial<Record<Mood, V3[]>> = { calm: [[-0.035, -0.082, 0.085], [0, -0.09, 0.087], [0.035, -0.082, 0.085]], sly: [[-0.05, -0.088, 0.085], [0, -0.094, 0.087], [0.06, -0.066, 0.085]], sad: [[-0.045, -0.105, 0.085], [0, -0.08, 0.087], [0.045, -0.105, 0.085]], glad: [[-0.062, -0.062, 0.085], [0, -0.112, 0.088], [0.062, -0.062, 0.085]], push: [[-0.05, -0.095, 0.085], [-0.02, -0.08, 0.087], [0.015, -0.096, 0.087], [0.05, -0.082, 0.085]], sleep: [[-0.02, -0.085, 0.085], [0, -0.09, 0.087], [0.02, -0.085, 0.085]] };
const ARMS: Record<Mood, [V3, V3]> = { calm: [[-0.35, -0.12, 0.06], [0.35, -0.12, 0.06]], sly: [[-0.17, -0.18, -0.17], [0.17, -0.18, -0.17]], shock: [[-0.42, 0.24, 0.06], [0.42, 0.24, 0.06]], sad: [[-0.33, -0.17, 0.06], [0.33, -0.17, 0.06]], glad: [[-0.42, 0.2, 0.06], [0.42, 0.2, 0.06]], push: [[0.45, 0.03, 0.13], [0.45, -0.07, -0.08]], sleep: [[-0.3, -0.19, 0.06], [0.3, -0.19, 0.06]] };
type GuyP = { at: V3; s?: number; yaw?: number; t: number; mood?: Mood; lean?: number; walk?: number; look?: [number, number]; hands?: [V3 | null, V3 | null]; hop?: number; baby?: boolean; glow?: number; sit?: boolean; children?: React.ReactNode };
const Guy: React.FC<GuyP> = ({ at, s = 1, yaw = 0, t, mood = "calm", lean = 0, walk = 0, look = [0, 0], hands = [null, null], hop = 0, baby, glow = 0.25, sit, children }) => {
  if (s <= 0.01) return null;
  const ink = gloss(INK), c = baby ? NEW : ERR, w = walk > 0 ? Math.sin(walk * 11) : 0, shut = mood === "sleep" || ((t + 0.7) % 3.3) < 0.11, cy = sit ? 0.29 : 0.42;
  const pie = once("ly-pie", () => new THREE.CircleGeometry(0.205, 40, Math.PI / 2 - (11 / 60) * Math.PI * 2, (11 / 60) * Math.PI * 2)), sec = t * 0.9;
  return (
    <group position={[at[0], at[1] + hop, at[2]]} rotation={[0, yaw, 0]} scale={s}>
      <group position={[0, cy + (walk > 0 ? 0.015 * Math.abs(w) : 0.004 * Math.sin(t * 3)), 0]} rotation={[0, 0, lean]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(c)} castShadow receiveShadow><cylinderGeometry args={[0.28, 0.28, 0.14, 56]} /></mesh>
        <mesh position={[0, 0, 0.066]} material={gloss(baby ? "#177A6E" : "#C93630")} castShadow><torusGeometry args={[0.26, 0.022, 12, 56]} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={clay("#FFFDF6", { rough: 0.5 })} receiveShadow><cylinderGeometry args={[0.24, 0.24, 0.14, 56]} /></mesh>
        {baby ? <Limb a={[0, 0, 0.086]} b={[0.19 * Math.sin(sec), 0.19 * Math.cos(sec), 0.086]} r={0.006} mat={clay(NEW)} /> : <mesh geometry={pie} position={[0, 0, 0.0835]} material={clay(ERR, { emissive: ERR, glow: r1(glow), side: THREE.DoubleSide })} />}
        <Built g={build("ly-marks", () => Array.from({ length: 12 }, (_, i): Part => { const a = (i / 12) * Math.PI * 2; return { g: BX(0.012, i % 3 ? 0.022 : 0.034, 0.006), c: INK, at: [0.217 * Math.sin(a), 0.217 * Math.cos(a), 0.084], rot: [0, 0, -a] }; }))} shadow={false} />
        {/* big eyes that show where it looks */}
        {[-1, 1].map((q) => <group key={q} position={[q * 0.074, 0.028, 0.08]}>
          <Ball at={[0, 0, 0]} r={[0.05, shut ? 0.007 : 0.06, 0.02]} mat={shut ? ink : gloss("#FFFFFF")} shadow={false} />
          {shut ? null : <><Ball at={[0.02 * look[0], 0.024 * look[1], 0.015]} r={mood === "shock" ? [0.017, 0.02, 0.01] : [0.025, 0.031, 0.011]} mat={ink} shadow={false} /><Ball at={[0.02 * look[0] + 0.009, 0.024 * look[1] + 0.013, 0.0265]} r={0.0065} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} /></>}
        </group>)}
        <Seg a={[-0.04, BROW[mood][0], 0.09]} b={[-0.112, BROW[mood][1], 0.085]} r={0.0095} mat={ink} shadow={false} /><Seg a={[0.04, BROW[mood][0], 0.09]} b={[0.112, BROW[mood][1] - (mood === "sly" ? 0.035 : 0), 0.085]} r={0.0095} mat={ink} shadow={false} />
        {[-1, 1].map((q) => <Ball key={q} at={[q * 0.142, -0.052, 0.08]} r={[0.028, 0.017, 0.006]} mat={clay("#F7A8B8")} shadow={false} />)}
        {mood === "shock" ? <Ball at={[0, -0.1, 0.084]} r={[0.03, 0.038, 0.01]} mat={gloss("#7A2230")} shadow={false} /> : <Tube name={`ly-mo${mood}`} pts={MOUTH[mood] as V3[]} r={0.0092} mat={ink} shadow={false} />}
        {/* the bells of an alarm clock */}
        {[-1, 1].map((q) => <group key={q} position={[q * 0.15, 0.275, 0]} rotation={[0, 0, -q * 0.5]}><mesh material={metal(GOLD)} castShadow><sphereGeometry args={[0.082, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh><Ball at={[0, 0.088, 0]} r={0.016} mat={metal(GOLD)} /></group>)}
        <Limb a={[0, 0.27, 0]} b={[0.02 * (mood === "shock" ? Math.sin(t * 45) : 0), 0.345, 0]} r={0.012} mat={ink} />
        {[-1, 1].map((q) => { const h = hands[q < 0 ? 0 : 1] ?? ARMS[mood][q < 0 ? 0 : 1], sh: V3 = mood === "push" ? [0.25, h[1], h[2]] : [q * 0.265, -0.02, 0], el: V3 = mood === "push" ? [0.35, h[1] - 0.05, h[2]] : [(sh[0] + h[0]) / 2 + q * 0.075, (sh[1] + h[1]) / 2 - 0.035, (sh[2] + h[2]) / 2]; return <group key={q}><Limb a={sh} b={el} r={0.0175} mat={ink} /><Limb a={el} b={h} r={0.0175} mat={ink} /><Ball at={h} r={0.044} mat={clay("#FFFFFF", { rough: 0.6 })} /></group>; })}
        {mood === "sad" || mood === "shock" ? [0, 0.5].map((o) => { const u = (t * 0.8 + o) % 1; return <Ball key={o} at={[(o ? -1 : 1) * 0.2, 0.17 - 0.16 * u, 0.1]} r={[0.014, 0.022, 0.012]} mat={clay("#7CC8F0", { rough: 0.1 })} shadow={false} />; }) : null}
        {children}
      </group>
      {[-1, 1].map((q) => { const f: V3 = sit ? [q * 0.13, 0.035, 0.24] : [q * 0.1 + (walk > 0 ? 0.075 * w * q : 0), 0.032 + (walk > 0 ? 0.035 * Math.max(0, -w * q) : 0), 0.025]; return <group key={q}><Limb a={[q * 0.09, cy - 0.24, 0]} b={[f[0] - 0.01, f[1] + 0.02, f[2] - 0.02]} r={0.019} mat={ink} /><RBox at={f} size={[0.12, 0.065, 0.13]} r={0.03} mat={clay("#FFFFFF")} /></group>; })}
    </group>
  );
};

// the title on a coloured sky: a white first line with a dark edge, the channel's highlighter under the second
const EDGE = [...Array.from({ length: 16 }, (_, i) => `${(5.5 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(5.5 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 #2B2A5A`), "0 6px 18px #1E205890"].join(", ");
const NTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 76 }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 60, width: 960, top: 168, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
    {text.split("|").map((l, i, L) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1190 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 22px 4px", borderRadius: 14, whiteSpace: "nowrap", color: i === L.length - 1 ? "#2E2933" : "#FFFFFF", textShadow: i === L.length - 1 ? "none" : EDGE,
      background: i === L.length - 1 ? `linear-gradient(90deg, #FFD43B ${100 * clamp01(on * 1.3)}%, transparent ${100 * clamp01(on * 1.3)}%)` : "transparent" }}>{l}</span></div>)}
  </div>
);

// ================================================================ the stage of the hook: winter night here, evening gold there, one ground
const town = () => build("ly-town", () => Array.from({ length: 11 }, (_, i): Part[] => { const x = 0.3 + i * 0.42, w = 0.44 + 0.14 * random(`tw${i}`), h = 0.5 + 0.42 * random(`th${i}`), c = ["#D9B983", "#E6CB98", "#CFA873"][i % 3], z = -0.3 * (i % 2); return [{ g: BX(w, h, 0.5), c, at: [x, h / 2, z] }, ...(i % 3 === 1 ? [{ g: SP(1), c: "#EAD6A8", at: [x, h, z], s: [w * 0.4, w * 0.36, 0.2] } as Part] : [{ g: BX(w + 0.05, 0.05, 0.54), c: "#F0DDB2", at: [x, h, z] } as Part]), ...slit(x - w * 0.18, h * 0.6, z + 0.252, 0.07, 0.12, "#7A4A3A"), ...slit(x + w * 0.2, h * 0.6, z + 0.252, 0.07, 0.12, i % 2 ? "#FFD27A" : "#7A4A3A")]; }).flat());
const Stage: React.FC<{ t: number; sep?: number; lit?: number; back?: number; wide?: number }> = ({ t, sep = 0.82, lit = 1, back = -1.25, wide = 1.12 }) => (
  <group>
    <SkyWall stops={NIGHT} stars={150} moon={[990, 380]} at={[-6, 2.6, back - 1.5]} w={12} /><SkyWall stops={DUSK} sun={[34, 392]} at={[6, 2.6, back - 1.5]} w={12} />
    <Ararat at={[-1.6 * sep, -0.05, back - 1.35]} s={0.036} />
    <Built g={town()} at={[0, -0.02, back - 0.85]} />
    <RBox at={[-6, -0.06, 5]} size={[12, 0.12, 18]} r={0.01} mat={clay("#A9BCE4", { rough: 0.95 })} /><RBox at={[6, -0.06, 5]} size={[12, 0.12, 18]} r={0.01} mat={clay("#E2B57C", { rough: 0.9 })} />
    {[[-0.35, 0.9], [-1.1, 1.2], [-1.9, 0.8]].map(([x, r], i) => <Ball key={i} at={[x * sep - 0.3, -0.08, back - 0.35]} r={[r * 0.7, 0.17, 0.35]} mat={clay("#C3D2F0", { rough: 0.95 })} />)}
    <Church at={[-sep, 0, back]} s={wide} yaw={0.22} snow lit={lit} /><Church at={[sep, 0, back]} s={wide} yaw={-0.22} there lit={lit} />
    <Fir at={[-sep - 0.72, 0, back + 0.1]} s={0.95} /><Fir at={[-0.2, 0, back - 0.15]} s={0.7} /><Cypress at={[sep + 0.72, 0, back + 0.1]} s={0.95} /><Cypress at={[0.2, 0, back - 0.15]} s={0.75} />
    {[[-sep, "#FFC873"], [sep, "#FFC873"]].map(([x, c]) => <pointLight key={String(x)} position={[x as number, 0.5, back + 0.95]} intensity={1.1 * lit} distance={2.4} color={c as string} />)}
    <Flakes t={t} box={[[-3.2, 0, back - 0.4], [-0.06, 2.9, 1.1]]} n={90} r={0.014} v={0.34} wind={0} />
  </group>
);
const LIT = { light: 1.9, ambient: 0.74, shade: 0.7, keyDir: [1.6, 5, 5.5] as V3, keyColor: "#FFE6C8" };
// a child behind a calendar page almost as big as it is
const PageKid: React.FC<{ at: V3; s: number; yaw: number; n: string; k?: number; t: number; look: ToyLook; hat?: React.ReactNode; torso?: React.ReactNode; gaze?: EyesP; face?: Face; month?: string; hop?: number }> = ({ at, s, yaw, n, k = 1, t, look, hat, torso, gaze, face = {}, month = "հունվար", hop = 0 }) => (
  <Who at={[at[0], at[1] + hop, at[2]]} scale={s} yaw={yaw} look={look} onHead={hat} onTorso={torso} eyes={gaze} pose={{ arms: [{ to: [-0.46, 0.93, 0.22], pole: [-1, -0.6, -0.4] }, { to: [0.46, 0.93, 0.22], pole: [1, -0.6, -0.4] }], head: { roll: 0.07 * Math.sin(t * 1.5 + at[0] * 3), pitch: 0.06 }, face: { smile: 1, blush: 0.7, ...face } }} hands={[fist(0), fist(1)]}>
    <Page n={n} month={month} band={NEW} rings at={[0, 0.7, 0.27]} rot={[-0.06, 0, 0.02 * Math.sin(t * 1.5)]} s={0.98 * k} />
  </Who>
);
const BOY: ToyLook = { top: "#4A78C4", legs: "#4A5578", hair: "#6B3A2E", style: "short", logo: false }, GIRL: ToyLook = { top: "#F2C230", legs: "#8A6FC2", hair: "#2C2430", style: "bob", logo: false };
const GRAN: ToyLook = { top: "#7C5AA6", hair: "#DCD6D0", style: "bun", legs: "#5B4A66", shoes: "#5A4038", logo: false }, GRANDPA: ToyLook = { top: "#8FA37A", hair: "#DCD6D0", style: "short", legs: "#6B5A46", shoes: "#5A4038", logo: false };
const holdC = (i: 0 | 1, t: number, id = 0, h = 0.22): { arm: { to: V3; pole: V3 }; el: (p: ToyPose) => React.ReactNode } => { const q = i ? 1 : -1; return { arm: { to: [q * 0.21, 1.0 + 0.012 * Math.sin(t * 1.7 + id), 0.34], pole: [q, -0.7, 0] }, el: (p) => { const c = palm(p, i, [0, 0.1, 1], 0.05); return <Candle at={[c[0] - q * 0.012, c[1] - 0.09, c[2]]} h={h} t={t} id={id} s={1.25} glow={0.13} held />; } }; };
const Elder: React.FC<{ at: V3; s: number; yaw: number; t: number; look: ToyLook; i: 0 | 1; hat?: React.ReactNode; robe?: string; beard?: boolean; hop?: number }> = ({ at, s, yaw, t, look, i, hat, robe, beard, hop = 0 }) => {
  const H = holdC(i, t, at[0]), rest = { to: [i ? 0.04 : -0.04, 0.96, 0.33] as V3, pole: [i ? -1 : 1, -0.7, 0] as V3 };
  const pose: ToyPose = { arms: i ? [rest, H.arm] : [H.arm, rest], head: { yaw: (i ? 0.12 : -0.12), pitch: 0.08, roll: 0.03 * Math.sin(t * 1.2 + at[0]) }, face: { smile: 1, blush: 0.6 } };
  return <Who at={[at[0], at[1] + hop, at[2]]} scale={s} yaw={yaw} look={look} pose={pose} hands={[fist(0), fist(1)]} onHead={<>{beard ? <Beard L={0.015} /> : null}{hat}</>}>{robe ? <Dress c={robe} /> : null}{H.el(pose)}</Who>;
};
const Families: React.FC<{ t: number; T: Tm; joy?: number; gaze?: number; quiet?: boolean }> = ({ t, T, joy = 0, gaze = 0, quiet }) => {
  const h6 = quiet ? 0 : 0.09 * bump(t, T.six - 0.05, 0.55), h19 = quiet ? 0 : 0.09 * bump(t, T.nineteen - 0.05, 0.55), j = (i: number) => joy * 0.07 * Math.abs(Math.sin(t * 6 + i));
  return (
    <>
      <Elder at={[-1.17, 0, 0.12]} s={0.63} yaw={0.3} t={t} look={GRAN} i={0} robe="#7C5AA6" hat={<Hood c="#D9CBE8" knot />} hop={h6 * 0.5 + j(0)} />
      <PageKid at={[-0.62, 0, 0.5]} s={0.52} yaw={0.12} n="6" k={1 + h6} hop={h6 + j(1)} t={t} look={BOY} hat={<Fur c="#7A5236" />} torso={<Scarf c="#F2A541" />} gaze={{ yaw: 0.35 * gaze, pitch: -0.12 * gaze }} face={{ smile: gaze > 0.5 ? 0.2 : 1 }} />
      <Elder at={[1.17, 0, 0.12]} s={0.65} yaw={-0.3} t={t + 1} look={GRANDPA} i={1} beard hat={<Cap3 c="#6B5A46" />} hop={h19 * 0.5 + j(2)} />
      <PageKid at={[0.62, 0, 0.5]} s={0.52} yaw={-0.12} n="19" k={1 + h19} hop={h19 + j(3)} t={t + 0.8} look={GIRL} gaze={{ yaw: -0.35 * gaze, pitch: -0.12 * gaze }} face={{ smile: gaze > 0.5 ? 0.2 : 1 }} />
    </>
  );
};
// a place on the arc between the two pages, u 0..1
const arc = (u: number, y0 = 0.98, up = 0.62): V3 => [lerp(-0.98, 0.98, u), y0 + up * Math.sin(Math.PI * u), 0.72];
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const g = t > T.gap - 0.4, sh = g ? smooth((t - T.gap - 0.1) / 0.3) : 0;
  const cam = shotAt(t, [{ at: 0, c: [-0.02, 0.92, 0], h: 2.2, yaw: -0.05, pitch: 0.1 }, { at: 0.2, dur: 2.6, c: [-0.14, 0.9, 0], h: 2.06, yaw: -0.09 }, { at: T.jer - 0.25, dur: 1.6, c: [0.14, 0.9, 0], h: 2.06, yaw: 0.09 }, { at: T.gap - 0.4, c: [0, 0.96, 0], h: 2.35, yaw: 0.04 }, { at: T.gap - 0.3, dur: 2.2, c: [0, 0.97, 0], h: 2.2, yaw: -0.03 }]);
  const peek = Math.sin(t * 1.9);
  return (
    <>
      <Studio view={cam} at={[0, 0.7, -0.2]} area={2.6} floor={false} bg="#26357A" {...LIT}>
        <Stage t={t} />
        <Families t={t} T={T} gaze={sh} />
        <Guy at={[0, 0, 0.72]} s={0.82} t={t} yaw={0.1 * peek} mood={sh > 0.3 ? "shock" : "sly"} look={sh > 0.3 ? [0, 0.9] : [peek > 0 ? 1 : -1, 0.1]} hop={0.07 * bump(t, T.gap, 0.4)}>
          {/* the loot behind its back */}
          {g ? null : [0, 1, 2, 3].map((i) => <group key={i} position={[0.03 * (i - 1.5), -0.02 + 0.012 * i, -0.14 - 0.022 * i]} rotation={[0, 0, 0.55 - 0.36 * i]}><RBox at={[0, 0.17, 0]} size={[0.3, 0.52, 0.014]} r={0.006} mat={clay("#FFFFFF", { rough: 0.9 })} /><RBox at={[0, 0.375, 0.001]} size={[0.302, 0.12, 0.018]} r={0.006} mat={clay(ERR, { rough: 0.7 })} /></group>)}
        </Guy>
        {/* the days between them, 7 to 18, fly out into a garland */}
        {g ? Array.from({ length: 12 }, (_, i) => { const k = smooth((t - T.gap + 0.12 - i * 0.055) / 0.55), u = (i + 1) / 13, p = mix([0.05 * (i % 3 - 1), 0.45, 0.6], arc(u), k); return k > 0.02 ? <Page key={i} n={String(7 + i)} month="" band={ERR} at={[p[0], p[1] + 0.35 * Math.sin(Math.PI * k) + 0.012 * Math.sin(t * 3 + i), p[2]]} rot={[0, 0, 0.34 * Math.cos(Math.PI * u) * k + (1 - k) * 5 * (random(`fl${i}`) - 0.5)]} s={0.178 * Math.min(1, 0.4 + 0.6 * k)} /> : null; }) : null}
      </Studio>
      <Tag x={540} y={236} on={g ? pop(t, T.thirteen0 - 0.1) : 0} size={78} bg="#FBD5D2">13 օր</Tag>
    </>
  );
};

// ================================================================ the church inside: one altar, two windows
const naveWall = () => once("ly-navew", () => {
  const s = new THREE.Shape([new THREE.Vector2(-3.4, -0.1), new THREE.Vector2(3.4, -0.1), new THREE.Vector2(3.4, 5), new THREE.Vector2(-3.4, 5)]);
  const hole = (x: number, w: number, y0: number, y1: number) => { const h = new THREE.Path(); h.moveTo(x - w, y0); h.lineTo(x - w, y1); h.absarc(x, y1, w, Math.PI, 0, true); h.lineTo(x + w, y0); h.lineTo(x - w, y0); s.holes.push(h); };
  hole(0, 0.98, 0, 1.85); hole(-1.52, 0.2, 1.62, 2.3); hole(1.52, 0.2, 1.62, 2.3);
  return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false, curveSegments: 24 }) as THREE.BufferGeometry;
});
const naveTrim = () => build("ly-navet", () => {
  const o: Part[] = [{ g: BX(2.7, 0.36, 1.5), c: "#F3E3CC", at: [0, 0.18, -2.35] }, { g: BX(2.8, 0.05, 1.56, 0.01), c: "#FFF6E6", at: [0, 0.37, -2.33] }, { g: BX(6, 0.08, 0.1), c: "#FFF6E6", at: [0, 3.1, -1.98] }];
  for (let i = 0; i < 9; i++) o.push(...slit(-1.16 + i * 0.29, 0.13, -1.595, 0.17, 0.12, "#B98F6E", 0.02));
  for (const q of [-1, 1]) { for (const x of [1.08, 1.98]) o.push({ g: CY(0.075, 1.8, 16), c: "#FFF1DD", at: [q * x, 0.95, -1.97] }, { g: BX(0.22, 0.12, 0.2, 0.02), c: "#FFF6E6", at: [q * x, 1.88, -1.96] }, { g: BX(0.22, 0.1, 0.2, 0.02), c: "#FFF6E6", at: [q * x, 0.05, -1.96] }); for (let i = 0; i < 3; i++) o.push({ g: BX(0.36, 0.12 * (3 - i), 0.18), c: "#FFF1DD", at: [q * 1.62, 0.06 * (3 - i), -1.62 + 0.0 + i * 0.18 - 0.2] }); }
  for (let i = 0; i <= 14; i++) { const a = Math.PI * (i / 14); o.push({ g: BX(0.15, 0.2, 0.07), c: i % 2 ? "#FFF6E6" : "#E9C9AE", at: [1.08 * Math.cos(a), 1.92 + 1.08 * Math.sin(a), -1.97], rot: [0, 0, a - Math.PI / 2] }); }
  // the altar with its cross
  o.push({ g: BX(1.0, 0.5, 0.4, 0.01), c: "#FFFBF0", at: [0, 0.63, -2.75] }, { g: BX(1.02, 0.07, 0.42, 0.01), c: GOLD, at: [0, 0.86, -2.75] }, { g: BX(0.7, 0.3, 0.2, 0.01), c: "#F0D9B5", at: [0, 1.02, -2.84] }, { g: BX(0.055, 0.5, 0.04, 0.01), c: GOLD, at: [0, 2.3, -2.82] }, { g: BX(0.36, 0.055, 0.04, 0.01), c: GOLD, at: [0, 2.38, -2.82] });
  for (const [x, y] of [[0, 2.57], [-0.19, 2.38], [0.19, 2.38], [0, 2.05]]) o.push({ g: SP(0.04), c: GOLD, at: [x, y, -2.82] });
  for (const x of [-0.42, -0.28, 0.28, 0.42]) o.push({ g: CY(0.02, 0.24, 10), c: "#FFF3D6", at: [x, 1.0, -2.7] }, { g: CY(0.035, 0.02, 12), c: GOLD, at: [x, 0.885, -2.7] });
  return o;
});
const curtain = () => build("ly-curt", () => [-1, 1].flatMap((q) => Array.from({ length: 6 }, (_, i): Part[] => [{ g: CY(0.05, 1.5, 12, 0.036), c: i % 2 ? "#8E3550" : "#A5425F", at: [q * (0.94 - i * 0.062 + 0.02), 1.65, -2.02 - 0.03 * (i % 2)], rot: [0, 0, q * 0.05] }, { g: CY(0.05, 0.55, 12, 0.066), c: i % 2 ? "#8E3550" : "#A5425F", at: [q * (0.97 - i * 0.05), 0.66, -2.02 - 0.03 * (i % 2)] }]).flat().concat([{ g: BX(0.4, 0.07, 0.16, 0.02), c: GOLD, at: [q * 0.84, 0.92, -2.02] }])));
const TRAY: V3[] = Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = 0.2 * Math.sqrt((i + 0.5) / 22); return [r * Math.cos(a), 0.92 + 0.07 * random(`tr${i}`), 0.62 * r * Math.sin(a)]; });
const tray = () => build("ly-tray", () => [{ g: BX(0.52, 0.12, 0.36, 0.02), c: "#8A6A3F", at: [0, 0.7, 0] }, { g: BX(0.46, 0.02, 0.3), c: "#E9D3A0", at: [0, 0.765, 0] }, ...[-1, 1].flatMap((x) => [-1, 1].map((z): Part => ({ g: CY(0.02, 0.66, 8), c: "#6B5030", at: [x * 0.21, 0.33, z * 0.13] }))), ...TRAY.map(([x, y, z]): Part => ({ g: CY(0.0085, y - 0.76, 8), c: "#FFF3D6", at: [x, (y + 0.76) / 2, z] }))]);
const Chandelier: React.FC<{ t: number }> = ({ t }) => <group position={[0, 2.62, -0.9]}><mesh rotation={[Math.PI / 2, 0, 0]} material={metal(GOLD)} castShadow><torusGeometry args={[0.42, 0.022, 12, 56]} /></mesh>{[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2; return <Seg key={i} a={[0.42 * Math.cos(a), 0, 0.42 * Math.sin(a)]} b={[0, 0.8, 0]} r={0.007} mat={metal(GOLD)} />; })}<Flames t={t} s={1.1} glow={0.2} pts={Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2 + 0.2; return [0.42 * Math.cos(a), 0.06, 0.42 * Math.sin(a)] as V3; })} /></group>;
const PRIEST: ToyLook = { top: "#F2E3BF", legs: "#F2E3BF", hair: "#3A2C28", style: "short", logo: false, shoes: "#3B3642" };
const Priest: React.FC<{ at: V3; s: number; t: number; yaw?: number; up?: number }> = ({ at, s, t, yaw = 0, up = 0 }) => {
  const pose: ToyPose = { arms: [{ to: [lerp(-0.1, -0.34, up), lerp(1.02, 1.42, up), 0.3], pole: [-1, -0.6, 0] }, { to: [lerp(0.1, 0.34, up), lerp(1.02, 1.42, up), 0.3], pole: [1, -0.6, 0] }], head: { pitch: 0.04 }, face: { smile: 0.4 } };
  return (
    <Who at={at} scale={s} yaw={yaw} look={PRIEST} pose={pose} eyes={{ open: 0.85 }} hands={[{ i: 0, dir: [0.35 * (1 - up), lerp(0.25, 0.9, up), 0.7], up: [-0.6, 0, -0.5], pose: "flat" }, { i: 1, dir: [-0.35 * (1 - up), lerp(0.25, 0.9, up), 0.7], up: [0.6, 0, -0.5], pose: "flat" }]}
      onHead={<><Beard c="#3A2C28" L={0.05} /><Lathe at={[0, 0.1, -0.01]} name="ly-crown" pts={[[0, 0], [0.2, 0], [0.216, 0.04], [0.222, 0.12], [0.18, 0.2], [0.07, 0.255], [0, 0.26]]} mat={clay("#E9C25A", { rough: 0.45, coat: 0.3 })} /><Swarm pts={Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return { p: [0.222 * Math.sin(a), 0.15, 0.222 * Math.cos(a) - 0.01] as V3 }; })} r={0.014} mat={gloss("#1E9C8C")} /></>}>
      <Robe c="#FBF1D8" />
      {/* the cope: open in front, gold borders, a high collar */}
      <mesh geometry={once("ly-cope", () => new THREE.LatheGeometry(new THREE.SplineCurve([[0.34, 0.05], [0.33, 0.3], [0.27, 0.75], [0.25, 1.1], [0.23, 1.28], [0.12, 1.37]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(24), 40, 0.42, Math.PI * 2 - 0.84))} scale={[1, 1, 0.86]} material={clay("#DDA73A", { rough: 0.55, coat: 0.2, side: THREE.DoubleSide })} castShadow />
      <Lathe at={[0, 1.33, -0.01]} name="ly-coll" pts={[[0.13, 0], [0.165, 0.05], [0.175, 0.11], [0.165, 0.11], [0.12, 0.02]]} mat={clay("#F6E3A8", { rough: 0.5, side: THREE.DoubleSide })} />
      <Built g={build("ly-stole", () => [{ g: BX(0.13, 0.84, 0.02, 0.006), c: "#B8862B", at: [0, 0.6, 0.2], rot: [-0.05, 0, 0] }, ...[0.3, 0.5, 0.7, 0.9].flatMap((y): Part[] => [{ g: BX(0.018, 0.09, 0.02), c: "#FFF1C9", at: [0, y, 0.218 - 0.05 * (y - 0.6)] }, { g: BX(0.06, 0.018, 0.02), c: "#FFF1C9", at: [0, y + 0.014, 0.218 - 0.05 * (y - 0.6)] }])])} />
    </Who>
  );
};
const FLOCK: Soul[] = [
  { x: -1.35, z: 0.1, yaw: 2.2, s: 1.02, robe: "#4A5A8C", hat: "fur", hc: "#3B3036" }, { x: -0.95, z: 0.55, yaw: 2.7, s: 0.95, robe: "#7C5AA6", hat: "scarf", hc: "#E9DDEE" }, { x: -0.48, z: 0.9, yaw: 3.0, s: 1.0, robe: "#5F7F5A", hat: "hair", hc: "#4A3428" }, { x: -0.02, z: 0.72, yaw: 3.14, s: 0.7, robe: "#E3A33C", hat: "bob", hc: "#6B3A2E" },
  { x: 0.46, z: 0.9, yaw: -3.0, s: 0.98, robe: "#8C5A46", hat: "scarf", hc: "#F2E3C8" }, { x: 0.95, z: 0.55, yaw: -2.7, s: 1.04, robe: "#3F5E7C", hat: "hair", hc: "#2C2430" }, { x: 1.36, z: 0.1, yaw: -2.2, s: 0.96, robe: "#A06A8C", hat: "scarf", hc: "#D8E3F2" },
];
const Nave: React.FC<{ t: number; there: number; w: View4; up?: number; children?: React.ReactNode }> = ({ t, there, w, up = 0, children }) => (
  <group>
    <mesh geometry={naveWall()} position={[0, 0, -2.2]} material={clay(hexMix("#C07F6A", "#D9B77E", there), { rough: 0.95 })} receiveShadow castShadow />
    {[-1.52, 1.52].map((x) => <mesh key={x} position={[x, 2.05, -2.24]} material={outside(w)}><planeGeometry args={[0.5, 1.1]} /></mesh>)}
    <Built g={naveTrim()} /><Built g={curtain()} mat={painted(0.9)} />
    <mesh position={[0, 0.95, -2.2]} material={clay("#EBD9BC", { rough: 0.95, side: THREE.BackSide })} receiveShadow><cylinderGeometry args={[0.98, 0.98, 1.95, 40, 1, true, Math.PI / 2, Math.PI]} /></mesh>
    <mesh position={[0, 1.85, -2.2]} material={clay("#2E4A86", { rough: 0.9, side: THREE.BackSide })} receiveShadow><sphereGeometry args={[0.985, 40, 20, Math.PI, Math.PI, 0, Math.PI / 2]} /></mesh>
    <Swarm shadow={false} mat={clay(GOLD, { emissive: "#FFC94A", glow: 0.6 })} r={0.016} pts={Array.from({ length: 34 }, (_, i) => { const a = Math.PI * (1.06 + 0.88 * random(`apa${i}`)), e = 0.12 + 1.1 * random(`ape${i}`), R = 0.96; return { p: [-R * Math.cos(a) * Math.cos(e), 1.85 + R * Math.sin(e), -2.2 + R * Math.sin(a) * Math.cos(e)] as V3 }; })} />
    <RBox at={[0, -0.06, 5.25]} size={[7, 0.12, 17.5]} r={0.01} mat={clay("#A9805F", { rough: 0.7, coat: 0.15 })} /><Built shadow={false} g={build("ly-carpet", () => [{ g: BX(0.9, 0.012, 3.6), c: "#8E3550", at: [0, 0.008, 0.1] }, { g: BX(0.78, 0.014, 3.5), c: "#E9D3A8", at: [0, 0.009, 0.1] }, { g: BX(0.72, 0.016, 3.44), c: "#7A2C45", at: [0, 0.01, 0.1] }])} />
    <Flames t={t} s={0.9} glow={0.16} pts={[-0.42, -0.28, 0.28, 0.42].map((x) => [x, 1.12, -2.7] as V3)} />
    {[-1.72, 1.5].map((x) => <group key={x} position={[x, 0, -1.0]}><Built g={tray()} /><Flames t={t + x} s={0.6} glow={0.09} pts={TRAY} /><pointLight position={[0, 1.2, 0.2]} intensity={0.9} distance={2.4} color="#FFB45E" /></group>)}
    <Chandelier t={t} /><pointLight position={[0, 2.3, -0.7]} intensity={2.4} distance={4.5} color="#FFC27A" />
    <Priest at={[0, 0.38, -1.95]} s={0.76} t={t} up={up} />
    <Souls list={FLOCK} t={t} />
    {children}
  </group>
);
const DIM = { light: 1.15, ambient: 0.62, shade: 0.6, keyDir: [1.2, 4.6, 4.2] as V3, keyColor: "#FFD9A6", bg: "#2B1D26" };
const Inside: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.same2 + 0.18) / 0.4), cam = shotAt(t, [{ at: 0, c: [-0.12, 1.42, -1.2], h: 2.75, yaw: -0.14, pitch: 0.06 }, { at: T.same - 0.35, dur: 3, c: [0.05, 1.42, -1.2], h: 2.4, yaw: 0.1 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, -0.9]} area={2.8} floor={false} {...DIM}>
        <Nave t={t} there={k} w={k > 0.5 ? "gold" : "snow"}>
          <Turn at={[-1.27, 1.34, -1.82]} rot={[0, 0.08, 0]} k={k} s={0.62}><Page n={k > 0.5 ? "19" : "6"} month="հունվար" band={NEW} rings s={0.62} /></Turn>
        </Nave>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.same + 0.05)} size={54}>{t > T.same2 - 0.02 ? "նույն եկեղեցին, նույն տոնը" : "նույն եկեղեցին"}</Tag>
    </>
  );
};
// caught in the lamp
const Caught: React.FC<ShotP> = ({ t, T }) => {
  const on = smooth((t - T.guilty) / 0.12), e = pop(t, T.eleven - 0.1), cam = shotAt(t, [{ at: 0, c: [0, 0.62, 0], h: 1.75, yaw: -0.16, pitch: 0.06 }, { at: T.guilty - 0.1, dur: 1.5, c: [0, 0.66, 0], h: 1.42, yaw: 0.06 }, { at: T.eleven - 0.3, dur: 0.7, c: [0, 0.7, 0], h: 1.18, yaw: 0.02 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={1.7} floor={false} bg="#1C1836" light={lerp(0.35, 2.3, on)} ambient={lerp(0.3, 0.5, on)} shade={0.9} keyDir={[1.7, 1.5, 4.6]}>
        <RBox at={[0, 2, -1.05]} size={[9, 5, 0.1]} r={0.01} mat={clay("#574F94", { rough: 0.95 })} /><RBox at={[0, -0.05, 6.25]} size={[9, 0.1, 15.5]} r={0.01} mat={clay("#6A62A8", { rough: 0.9 })} />
        <Built g={build("ly-bricks", () => Array.from({ length: 90 }, (_, i): Part => { const r = Math.floor(i / 10); return { g: BX(0.4, 0.15, 0.03, 0.01), c: hexMix("#574F94", i % 3 ? "#6A62AA" : "#4A437F", 0.7), at: [-2.05 + (i % 10) * 0.45 + (r % 2 ? 0.22 : 0), 0.12 + r * 0.2, -1.0] }; }))} />
        <Cone at={[0, 0, 0]} r={0.75} h={2.6} k={on} dark />
        <Guy at={[0, 0, 0]} s={1.42} t={t} mood="shock" look={[0.15 * Math.sin(t * 9), 0.1]} yaw={0.05 * Math.sin(t * 13)} glow={0.3 + 0.9 * e * (0.6 + 0.4 * Math.sin(t * 8))} hands={[[-0.4, 0.27, 0.08], [0.4, 0.27, 0.08]]} />
        {Array.from({ length: 9 }, (_, i) => { const u = ((t - T.guilty + 0.35) * (0.42 + 0.14 * random(`cv${i}`)) + 0.13 * i) % 1.25, q = i % 2 ? 1 : -1, y = Math.max(0.012 + 0.004 * i, 1.75 - 1.75 * u), lie = y < 0.05; return t < T.guilty - 0.35 ? null : <Page key={i} n={String(7 + i)} month="" band={ERR} at={[q * (0.42 + 0.42 * random(`cx${i}`)) + 0.08 * Math.sin(u * 8 + i), y, 0.25 + 0.4 * random(`cz${i}`)]} rot={lie ? [-Math.PI / 2, 0, i] : [0.8 * Math.sin(u * 7 + i), 0.5 * Math.cos(u * 6 + i), 0.9 * Math.sin(u * 5 + i * 2)]} s={0.2} />; })}
      </Studio>
      <Tag x={540} y={270} on={e} size={74} bg="#FBD5D2">տարեկան 11 րոպե</Tag>
    </>
  );
};

// ================================================================ the year: once round the Sun, and the calendar that stops too late
const DEL = 0.6, ringR = (f: number) => 1.02 + (0.17 * f) / (2 * Math.PI), onRing = (f: number, y = 0): V3 => [ringR(f) * Math.sin(f), y, ringR(f) * Math.cos(f)];
const Orbit: React.FC<ShotP> = ({ t, T }) => {
  const go = smooth((t - T.drift.start - 0.25) / (T.hours - T.drift.start + 0.05)), f = go * (2 * Math.PI + DEL), cut = smooth((t - T.really + 0.1) / 0.6), days = Math.min(365, Math.floor((365.2422 * f) / (2 * Math.PI))), E = onRing(f, 0);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.02, 0.05], h: 2.75, yaw: -0.2, pitch: 0.5, fov: 34 }, { at: T.drift.start, dur: 5, c: [0, 0.02, 0.08], h: 2.6, yaw: 0.05, pitch: 0.56 }, { at: T.really - 0.15, dur: 1.2, c: [0.3, 0.12, 1.0], h: 1.5, yaw: 0.02, pitch: 0.36 }, { at: T.d11 + 0.6, dur: 1.6, c: [0.26, 0.17, 1.0], h: 1.3, yaw: 0.08 }]);
  const pose: ToyPose = { arms: [{ to: [-0.36, lerp(1.45, 1.1, cut), 0.22], pole: [-1, -0.4, 0] }, { to: [0.34, lerp(1.0, 1.1, cut), 0.26], pole: [1, -0.6, 0] }], face: { smile: cut > 0.5 ? -0.2 : 0.8, brow: cut }, head: { roll: 0.14 * cut, yaw: -0.3 * cut } };
  return (
    <>
      <Studio view={cam} at={[0, 0, 0.3]} area={1.9} floor={false} bg="#141B40" light={2.3} ambient={0.62} keyDir={[-1.2, 5, 3.6]}>
        <Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} pts={Array.from({ length: 170 }, (_, i) => ({ p: [(random(`ox${i}`) - 0.5) * 11, (random(`oy${i}`) - 0.62) * 8, -2.6 - 2.5 * random(`oz${i}`)] as V3, r: 0.009 + 0.016 * random(`or${i}`) }))} />
        {/* the table of the year: a dark disc with the four seasons on its rim */}
        <mesh position={[0, -0.09, 0]} material={clay("#24305F", { rough: 0.7, opacity: 0.97 })} receiveShadow><cylinderGeometry args={[1.42, 1.42, 0.06, 90]} /></mesh>
        {["#F6B3CB", "#7DBB5B", "#E08A2E", "#E8F0FC"].map((c, i) => <mesh key={c} position={[0, -0.052, 0]} rotation={[-Math.PI / 2, 0, 0]} material={clay(c, { rough: 0.8, side: THREE.DoubleSide })} receiveShadow><ringGeometry args={[1.31, 1.4, 40, 1, -Math.PI / 2 + (i * Math.PI) / 2 + 0.02, Math.PI / 2 - 0.04]} /></mesh>)}
        <Sun3 at={[0, 0.14, 0]} r={0.23} t={t} /><pointLight position={[0, 0.3, 0]} intensity={1.6} distance={2.6} color="#FFD27A" />
        <Tube name="ly-year" pts={Array.from({ length: 61 }, (_, i) => onRing((i / 60) * 2 * Math.PI, -0.03))} r={0.03} to={clamp01(f / (2 * Math.PI))} mat={clay(OLD, { rough: 0.45, coat: 0.3, emissive: OLD, glow: 0.15 })} />
        <Tube name="ly-over" pts={Array.from({ length: 16 }, (_, i) => onRing(2 * Math.PI + (i / 15) * DEL, -0.03))} r={0.036} to={clamp01((f - 2 * Math.PI) / DEL)} mat={clay(cut > 0.3 ? ERR : OLD, { rough: 0.45, coat: 0.3, emissive: cut > 0.3 ? ERR : OLD, glow: 0.35 })} />
        {/* where a year begins and ends: the same place, spring again */}
        <RBox at={[0, -0.045, 1.1]} size={[0.022, 0.02, 0.44]} r={0.006} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} />
        <Blossom at={[-0.2, -0.06, 0.72]} t={t} s={0.34} />
        <Globe at={[E[0], 0.13, E[2]]} r={0.17} spin={t * 2.2} lean={TILT} />
        <Who at={[E[0], 0.3, E[2]]} scale={0.27} yaw={lerp(0.25, -0.35, cut)} look={{ top: "#FFFDF6", legs: "#FFFDF6", hair: "#6B4A34", style: "short", logo: false, shoes: "#9A6B45", sleeve: "#F7CBA6" }} pose={pose} eyes={{ yaw: -0.5 * cut, pitch: -0.3 * cut }} hands={[{ i: 0, dir: [-0.2, 1, 0.2], up: [0, 0, -1], pose: "flat" }, fist(1)]}
          onHead={<Swarm mat={clay("#5E9A48", { rough: 0.7 })} pts={Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return { p: [0.212 * Math.sin(a), 0.125 + 0.02 * (i % 2) - 0.03 * Math.cos(a), 0.206 * Math.cos(a)] as V3, r: 0.03 }; })} />}>
          <Dress c="#FFFDF6" /><Seg a={[-0.13, 1.34, 0.1]} b={[0.17, 0.92, 0.16]} r={0.052} mat={clay(OLD, { rough: 0.8 })} /><Seg a={[0.17, 0.92, 0.16]} b={[0.24, 0.35, 0.18]} r={0.05} r2={0.035} mat={clay(OLD, { rough: 0.8 })} />
          <group position={[0.36, 1.2, 0.36]}><Page n="1" month="" band={OLD} s={0.4} /></group>
        </Who>
        <Guy at={onRing(2 * Math.PI + 0.2, 0.0)} s={0.5 * pop(t, T.d11 - 0.25)} t={t} yaw={0.1} mood="sly" look={[-0.9, 0.2]} sit hands={[[-0.36, 0.02, 0.1], [0.3, -0.24, 0.05]]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.drift.start + 0.3)} size={50} bg={t > T.d11 - 0.1 ? "#FBD5D2" : "#FFE3B8"}>{t > T.d11 - 0.1 ? "մոտ 11 րոպեով կարճ է" : "հին՝ հուլյան օրացույց"}</Tag>
      <Tag x={540} y={336} on={pop(t, T.drift.start + 0.5) * (1 - ramp(t, T.d11 - 0.35, 0.2))} size={56}>{t > T.hours - 0.45 ? "365 օր 6 ժամ" : `${days} օր`}</Tag>
      <Tag p={[-0.02, -0.05, 1.42]} view={cam} dx={-60} dy={52} on={pop(t, T.really + 0.25)} size={46} bg="#FFFFFF">իրական տարին</Tag>
      <Tag x={860} y={1070} on={1} size={30} bg="#FFF7EE">սխեմա</Tag>
    </>
  );
};

// ================================================================ three monks grow old, and one jar fills
const JAR: [number, number][] = [[0, 0], [0.25, 0], [0.28, 0.03], [0.28, 0.6], [0.22, 0.68], [0.22, 0.74], [0.245, 0.76], [0.245, 0.79], [0.205, 0.79], [0.205, 0.67], [0.26, 0.59], [0.26, 0.03], [0, 0.02]];
const shelf = () => build("ly-shelf", () => { const o: Part[] = []; for (let r = 0; r < 3; r++) { o.push({ g: BX(1.7, 0.05, 0.26, 0.01), c: "#7A5236", at: [0, r * 0.44, 0] }); let x = -0.8; for (let i = 0; x < 0.78; i++) { const w = 0.05 + 0.05 * random(`sb${r}${i}`), h = 0.24 + 0.11 * random(`sh${r}${i}`), c = ["#8C5A3C", "#5F7A6A", "#B98A4E", "#4E5F86", "#8E6A8A", "#C9A46A"][Math.floor(random(`sc${r}${i}`) * 6)]; if (random(`sg${r}${i}`) > 0.1) o.push({ g: BX(w - 0.006, h, 0.2, 0.006), c, at: [x + w / 2, r * 0.44 + 0.03 + h / 2, 0.01], rot: [0, 0, random(`sl${r}${i}`) > 0.88 ? 0.12 : 0] }, { g: BX(w - 0.004, 0.018, 0.204), c: "#E9D3A8", at: [x + w / 2, r * 0.44 + 0.03 + h * 0.8, 0.01] }); x += w; } } for (const q of [-1, 1]) o.push({ g: BX(0.06, 1.5, 0.28, 0.01), c: "#6B4630", at: [q * 0.88, 0.6, 0] }); return o; });
const Monk: React.FC<{ at: V3; age: number; robe: string; t: number; wow?: number }> = ({ at, age, robe, t, wow = 0 }) => {
  const c = hexMix("#4A3428", "#F1EDE6", age), w = 0.03 * Math.sin(t * 15) * (1 - wow);
  const pose: ToyPose = { hip: -0.14, lean: 0.14 * (1 - wow) + 0.05 * age, arms: [{ to: [-0.12 + w, 0.86 + 0.25 * wow, 0.36], pole: [-1, -0.2, 0] }, { to: [0.24, 0.84 + 0.35 * wow, 0.3], pole: [1, -0.2, 0] }], head: { pitch: 0.24 * (1 - wow), yaw: 0.35 * wow }, face: { smile: 0.4, open: 0.7 * wow, brow: wow } };
  const h = palm(pose, 0, [0.3, -0.2, 1], 0.07);
  return (
    <Who at={at} look={{ top: robe, legs: robe, hair: c, style: "bald", logo: false }} pose={pose} eyes={{ pitch: -0.35 * (1 - wow), yaw: 0.5 * wow, open: 0.9 }} hands={[{ i: 0, dir: [0.35, -0.25, 1], up: [-0.5, 1, 0], pose: "fist" }, { i: 1, dir: [-0.3, -0.05 + 0.8 * wow, 1], up: [0.2, 1, -0.3], pose: "flat" }]}
      onHead={<><Beard c={c} L={0.012 + 0.09 * r1(age)} /><Hood c={robe} /></>}>
      <Robe c={robe} /><group position={h} rotation={[0.35, 0, 0.45 + 2 * w]}><mesh material={clay("#FFFFFF", { rough: 0.9 })} castShadow scale={[1, 1, 0.25]} position={[0, 0.2, 0]}><coneGeometry args={[0.045, 0.36, 14]} /></mesh><Seg a={[0, -0.12, 0]} b={[0, 0.08, 0]} r={0.006} mat={clay("#F4EBDD")} /></group>
    </Who>
  );
};
const Desk: React.FC<{ t: number; win: View4; children?: React.ReactNode }> = ({ t, win, children }) => (
  <group>
    <RBox at={[0, 1.7, -1.0]} size={[7, 4.4, 0.1]} r={0.01} mat={clay("#C9A98A", { rough: 0.95 })} />
    <Built g={build("ly-cell", () => [...Array.from({ length: 46 }, (_, i): Part => { const r = Math.floor(i / 7); return { g: BX(0.52, 0.26, 0.03, 0.012), c: hexMix("#C9A98A", i % 2 ? "#DDC2A4" : "#B08F72", 0.6), at: [-1.8 + (i % 7) * 0.58 + (r % 2 ? 0.28 : 0), 0.5 + r * 0.32, -0.95] }; }), { g: BX(7, 0.16, 0.2), c: "#6B4630", at: [0, 2.72, -0.86] }])} />
    <Pane at={[-0.72, 1.92, -0.93]} w={0.52} h={0.78} k={win} />
    <Built g={shelf()} at={[0.92, 1.42, -0.8]} scale={0.9} />
    <Built g={build("ly-desk", () => [{ g: BX(3.2, 0.07, 0.9, 0.012), c: "#9A6B45", at: [0, 0.705, 0.1] }, { g: BX(3.0, 0.6, 0.06), c: "#7F5637", at: [0, 0.36, 0.42] }, ...[-0.9, 0, 0.9].map((x): Part => ({ g: BX(0.78, 0.4, 0.02, 0.01), c: "#8E6341", at: [x, 0.37, 0.455] }))])} />
    {/* the open book on its slope, the ink */}
    <group position={[-0.5, 0.77, 0.12]} rotation={[0.3, 0, 0]}><Built g={build("ly-book", () => [{ g: BX(0.64, 0.03, 0.42, 0.01), c: "#8C4A3A", at: [0, 0, 0] }, { g: BX(0.3, 0.045, 0.38, 0.012), c: "#FFF6E0", at: [-0.152, 0.03, 0], rot: [0, 0, 0.05] }, { g: BX(0.3, 0.045, 0.38, 0.012), c: "#FFF6E0", at: [0.152, 0.03, 0], rot: [0, 0, -0.05] }, ...Array.from({ length: 14 }, (_, i): Part => ({ g: BX(i % 7 === 6 ? 0.12 : 0.22, 0.004, 0.012), c: i % 7 === 0 ? "#B8452F" : "#6B5A50", at: [i < 7 ? -0.155 : 0.155, 0.056, -0.13 + (i % 7) * 0.043] }))])} /></group>
    <Lathe at={[-0.05, 0.74, 0.06]} name="ly-ink" pts={[[0, 0], [0.05, 0], [0.056, 0.02], [0.05, 0.06], [0.03, 0.075], [0.032, 0.09], [0, 0.09]]} mat={gloss("#3E4C7C")} />
    <Candle at={[-1.0, 0.74, 0.12]} h={0.3} s={1.6} t={t} glow={0.3} /><pointLight position={[-0.9, 1.2, 0.3]} intensity={0.8} distance={2.2} color="#FFB45E" />
    {children}
  </group>
);
const BASE: V3 = [0.36, 0.74, 0.16], JS = 0.74;
const Beads: React.FC<{ run: number; hand: V3 }> = ({ run, hand }) => <Swarm mat={clay(ERR, { rough: 0.35, coat: 0.4 })} pts={Array.from({ length: 128 }, (_, i) => { const L = Math.floor(i / 16), a = (i % 16) * 2.4 + L * 0.9, r = 0.215 * Math.sqrt(((i % 16) + 0.5) / 16), y = 0.055 + L * 0.068, f = clamp01((run - i) / 7), up = clamp01(f / 0.35), dn = clamp01((f - 0.35) / 0.65); return { p: [lerp(lerp(hand[0], 0.03, up), r * Math.cos(a), dn), f < 0.35 ? lerp(hand[1], 0.95, up) + 0.06 * Math.sin(Math.PI * up) : lerp(0.95, y, dn * dn), lerp(hand[2] * (1 - up), r * Math.sin(a), dn)] as V3, r: 0.041 * smooth((run - i) / 1.2) }; })} />;
const Glassjar: React.FC = () => <Lathe at={[0, 0, 0]} name="ly-jar" pts={JAR} mat={clay("#D9EEF6", { opacity: 0.32, rough: 0.04, coat: 1, env: 1.5 })} />;
const pile = () => build("ly-pile", () => [["#5F7A6A", 0.4], ["#B98A4E", 0.36], ["#4E5F86", 0.42], ["#8C5A3C", 0.38]].map(([c, w], i): Part[] => [{ g: BX(w as number, 0.07, 0.3, 0.01), c: c as string, at: [0.01 * i, 0.035 + i * 0.072, 0], rot: [0, 0.12 * (i - 1.5), 0] }, { g: BX((w as number) - 0.02, 0.045, 0.302), c: "#FFF1D6", at: [0.01 * i, 0.035 + i * 0.072, 0.004], rot: [0, 0.12 * (i - 1.5), 0] }]).flat());
const SEASON: View4[] = ["snow", "spring", "summer", "autumn"];
const Cell: React.FC<ShotP> = ({ t, T }) => {
  const late = t > T.rule.start - 0.2, run = late ? 140 : 140 * smooth((t - T.trifle + 0.1) / (T.n128 - T.trifle + 0.75)), yrs = Math.min(128, Math.round(run)), full = late ? 0 : pop(t, T.whole + 0.12), g = Math.min(2.999, (yrs / 128) * 3), lid = late ? smooth((t - T.rule.start - 0.32) / 0.22) : 0;
  const cam = late ? shotAt(t, [{ at: 0, c: [0.5, 1.12, 0.1], h: 1.2, yaw: -0.16, pitch: 0.12 }, { at: T.rule.start, dur: 1.6, c: [0.5, 1.12, 0.1], h: 1.08, yaw: 0.02 }]) : shotAt(t, [{ at: 0, c: [0.02, 1.14, 0], h: 1.72, yaw: -0.16, pitch: 0.13 }, { at: T.trifle - 0.2, dur: 3.9, c: [0.08, 1.12, 0], h: 1.56, yaw: 0.08 }]);
  const toss = Math.sin(t * 16), hand: V3 = late ? [-0.37, 0.24 + 0.12 * lid, 0.08] : [-0.36, 0.2 + 0.05 * toss * (yrs < 128 ? 1 : 0), 0.08];
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={1.7} floor={false} light={2.0} ambient={0.74} shade={0.8} keyDir={[2.2, 4.2, 4.6]} keyColor="#FFE9CC">
        <Desk t={t} win={late ? "spring" : SEASON[Math.floor(yrs / 18) % 4]}>
          <Monk at={[-0.5, 0, -0.32]} age={g % 1} robe={["#3E3A48", "#5A4636", "#3D4A5E"][Math.floor(g)]} t={t} wow={late ? 0 : smooth((t - T.whole - 0.1) / 0.3)} />
          <group position={BASE} scale={JS}><Beads run={run} hand={[0.42, 1.0, 0.0]} /><Glassjar />
            {late ? <group position={[0, lerp(1.9, 0.8, lid * lid), 0]}><Lathe at={[0, 0, 0]} name="ly-lid" pts={[[0, 0], [0.235, 0], [0.265, 0.02], [0.265, 0.07], [0.22, 0.1], [0, 0.11]]} mat={clay(NEW, { rough: 0.5, coat: 0.2 })} /><Ball at={[0, 0.14, 0]} r={0.05} mat={metal(GOLD)} /><group position={[0, -0.08, 0.285]}><RBox at={[0, 0, 0]} size={[0.16, 0.13, 0.05]} r={0.02} mat={metal(GOLD)} /><mesh position={[0, 0.075, 0]} material={metal("#C9CFD6")}><torusGeometry args={[0.048, 0.014, 10, 24, Math.PI]} /></mesh><Ball at={[0, 0, 0.026]} r={[0.016, 0.022, 0.006]} mat={clay(INK)} shadow={false} /></group></group> : null}
          </group>
          <Built g={pile()} at={[0.9, 0.74, 0.12]} />
          <Guy at={[0.88, 1.03, 0.12]} s={0.62} t={t} mood={late ? (lid > 0.7 ? "shock" : "sly") : full > 0.2 ? "glad" : "sly"} look={[-1, late ? 0 : -0.3]} yaw={-0.2} lean={0.1} hop={late ? 0.05 * bump(t, T.rule.start + 0.5, 0.35) : full > 0.2 ? 0.05 * Math.abs(Math.sin(t * 7)) : 0} hands={full > 0.2 ? [null, null] : [hand, null]} />
          {late ? <Ball at={mix([0.6, 1.42, 0.17], [0.05, 0.98, 0.62], smooth((t - T.rule.start - 0.5) / 0.5))} r={0.032} mat={clay(ERR, { rough: 0.35, coat: 0.4 })} /> : null}
          <Page n="1" month="" foot="օր" band={ERR} at={[0.36, 1.03 + 0.03 * Math.sin(t * 3), 0.5]} rot={[-0.05, 0, 0.03 * Math.sin(t * 4)]} s={0.42 * full} />
        </Desk>
      </Studio>
      {late ? null : <Tag x={540} y={236} on={pop(t, T.trifle - 0.1)} size={70} bg={yrs >= 128 ? "#FBD5D2" : "#FFFFFF"}>{yrs} տարի</Tag>}
      {late ? null : <Tag p={[0.62, 1.44, 0.2]} view={cam} dx={-40} dy={-66} on={pop(t, T.trifle - 0.05) * (1 - ramp(t, T.n128 + 0.1, 0.2))} size={40} bg="#FBD5D2">11 րոպե</Tag>}
    </>
  );
};

// ================================================================ the calendar's spring and the real one
const hut = (x: number, z: number, w: number, h: number, c: string, roof: string, yaw = 0): Part[] => { const R = (p: V3): V3 => [x + p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw), p[1], z - p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw)], r: V3 = [0, yaw, 0]; const o: Part[] = [{ g: BX(w, h, 0.9), c, at: R([0, h / 2, 0]), rot: r }, { g: gable(1.06, w + 0.16, 0.42), c: roof, at: R([0, h, 0]), rot: [0, yaw + Math.PI / 2, 0] }, { g: BX(0.2, 0.4, 0.04), c: "#6B4630", at: R([-w * 0.22, 0.2, 0.46]), rot: r }, { g: BX(0.13, 0.36, 0.13), c: "#B08870", at: R([w * 0.26, h + 0.36, -0.1]), rot: r }]; for (const q of [-0.05, 0.28]) o.push({ g: BX(0.2, 0.2, 0.03), c: "#F6EAD2", at: R([w * q + 0.1, h * 0.62, 0.455]), rot: r }, { g: BX(0.15, 0.15, 0.036), c: "#5B7A94", at: R([w * q + 0.1, h * 0.62, 0.46]), rot: r }); for (const q of [-0.49, 0, 0.49]) o.push({ g: BX(0.05, h, 0.03), c: "#8A6243", at: R([w * q, h / 2, 0.455]), rot: r }); return o; };
const village = () => build("ly-vil", () => [...hut(-2.5, -2.9, 1.2, 0.8, "#F1DFC2", "#B8664A", 0.2), ...hut(-0.95, -3.4, 1.1, 0.95, "#E9D2B0", "#A6573E", -0.1), ...hut(0.55, -3.1, 1.3, 0.8, "#F4E5CC", "#BF7050", 0.1), ...hut(2.2, -3.0, 1.2, 1.0, "#EBD6B4", "#A6573E", -0.25)]);
const CROWN: { p: V3; r: number }[] = Array.from({ length: 58 }, (_, i) => { const a = i * 2.4, e = 1 - (2 * (i + 0.5)) / 58, q = Math.sqrt(1 - e * e); return { p: [0.5 * q * Math.cos(a), 0.4 * e, 0.42 * q * Math.sin(a)], r: 0.13 + 0.05 * random(`cr${i}`) }; });
const Blossom: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => (
  <group position={at} scale={s}>
    <Built g={build("ly-trunk", () => [stick([0, 0, 0], [0.03, 0.62, 0], 0.085, 0.058, "#7A5644"), stick([0.03, 0.6, 0], [-0.22, 1.12, 0.03], 0.05, 0.024, "#7A5644"), stick([0.03, 0.6, 0], [0.26, 1.14, 0], 0.048, 0.022, "#7A5644"), stick([0.03, 0.6, 0], [0.04, 1.3, -0.05], 0.05, 0.022, "#7A5644")])} />
    <group position={[0.02, 1.32, 0]} rotation={[0, 0, 0.012 * Math.sin(t * 1.5)]}><Swarm mat={clay("#F8C2D4", { rough: 0.95 })} pts={CROWN.filter((_, i) => i % 3 !== 0)} /><Swarm mat={clay("#FDE6EC", { rough: 0.95 })} pts={CROWN.filter((_, i) => i % 3 === 0)} /></group>
  </group>
);
const FARMER: ToyLook = { top: "#F1E6D2", legs: "#7A6148", hair: "#8A5A35", style: "short", logo: false, shoes: "#5A4038" };
const Late: React.FC<ShotP> = ({ t, T }) => {
  const x = lerp(-0.62, 1.04, smooth((t - T.c16 - 0.05) / (T.ten - T.c16 + 0.35))), aside = smooth((t - T.ten - 0.4) / 0.35), mv = t > T.c16 && t < T.ten + 0.35, sc = smooth((t - T.ten - 0.2) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [-0.25, 0.86, 0], h: 2.0, yaw: -0.2, pitch: 0.1 }, { at: T.c16 - 0.1, dur: 2.7, c: [0.02, 0.92, 0], h: 2.22, yaw: 0.04 }, { at: T.ten + 0.5, dur: 1.9, c: [0.02, 0.96, 0], h: 2.12, yaw: 0.12 }]);
  const pose: ToyPose = { arms: [{ to: [-0.42, 0.98, 0.16], pole: [-1, -0.4, -0.2] }, { to: [lerp(0.26, 0.2, sc), lerp(0.95, 1.62, sc), lerp(0.2, 0.06, sc)], pole: [1, 0.2, -0.1] }], head: { yaw: lerp(0.35, -0.4 + 0.75 * (0.5 + 0.5 * Math.sin((t - T.ten) * 3.2)), sc), roll: 0.12 * sc }, face: { smile: -0.3, worry: 0.7, brow: 0.6 } };
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={2.4} floor={false} bg="#B9DDF3" shade={0.75}>
        <SkyWall stops={SPRING} at={[0, 2.6, -6]} w={16} h={8} />
        {[[-2.6, 2.3, 1.1], [0.4, 2.9, 0.95], [3.0, 2.2, 1.25]].map(([hx, w, h], i) => <Ball key={i} at={[hx, -0.1, -4.8]} r={[w, h, 0.9]} mat={clay(["#9CC57E", "#8AB86E", "#A8CC86"][i], { rough: 1 })} shadow={false} />)}
        <RBox at={[0, -0.06, 4.6]} size={[14, 0.12, 18.8]} r={0.01} mat={clay("#A5C97C", { rough: 1 })} /><RBox at={[0, -0.045, 0.2]} size={[14, 0.1, 0.95]} r={0.01} mat={clay("#DCC198", { rough: 1 })} />
        <Built g={village()} />
        <Built g={build("ly-fence", () => Array.from({ length: 22 }, (_, i): Part[] => [{ g: BX(0.045, 0.34, 0.03, 0.008), c: "#B58F68", at: [-3.0 + i * 0.28, 0.17, -1.5] }, ...(i % 2 ? [] : [{ g: BX(0.6, 0.035, 0.02), c: "#A67F59", at: [-2.9 + i * 0.28, 0.24, -1.49] as V3 }])]).flat())} />
        <Swarm mat={clay("#FFFFFF", { rough: 0.9 })} r={0.02} pts={Array.from({ length: 40 }, (_, i) => ({ p: [(random(`dx${i}`) - 0.5) * 5, 0.02, -1.2 + 0.6 * random(`dz${i}`)] as V3 }))} />
        <Blossom at={[-1.18, 0, -0.35]} t={t} s={0.98} /><Flakes t={t} box={[[-1.7, 0, -0.6], [-0.5, 1.4, 0.5]]} n={14} r={0.02} v={0.25} wind={0.4} />
        {/* ten days, one after another, between the tree and the page */}
        {Array.from({ length: 10 }, (_, i) => { const bx = -0.74 + i * 0.156, k = smooth((x - 0.25 - bx) / 0.12); return k > 0.03 ? <group key={i} position={[bx, 0, 0.12]} scale={[1, k * (1 + 0.12 * bump(t, T.ten + i * 0.03, 0.4)), 1]}><RBox at={[0, 0.2, 0]} size={[0.142, 0.4, 0.13]} r={0.025} mat={clay(ERR, { rough: 0.55 })} /><Words at={[0, 0.27, 0.0665]} h={0.13} max={0.13} color="#FFFFFF">{String(i + 1)}</Words></group> : null; })}
        <group position={[x, 0, 0.12]} rotation={[0, 0, mv ? -0.03 + 0.012 * Math.sin(t * 30) : 0]}><RBox at={[0, 0.03, 0]} size={[0.4, 0.06, 0.34]} r={0.02} mat={clay("#8A6243")} /><RBox at={[0, 0.5, -0.03]} size={[0.07, 1.0, 0.05]} r={0.015} mat={clay("#9A6F4A")} /><Page n="գարուն" month="օրացույց" band={OLD} rings at={[0, 1.12, 0.03]} s={0.62} /></group>
        <Guy at={[x - 0.33 + 0.36 * aside, 0, 0.46]} s={0.74} hop={0.1 * Math.sin(Math.PI * aside)} t={t} mood={mv || t < T.c16 ? "push" : "glad"} lean={mv ? -0.24 : 0} walk={mv ? t : 0} look={mv ? [1, 0] : [-0.6, 0.2]} />
        <Who at={[-0.12, 0, -0.62]} scale={0.84} look={FARMER} pose={pose} eyes={{ yaw: 0.4 * Math.sin((t - T.ten) * 3.2) }} hands={[fist(0), { i: 1, dir: [-0.4, 0.8, -0.1], up: [1, 0.2, 0.2], pose: "open" }]} onHead={<><Lathe at={[0, 0.115, -0.01]} name="ly-straw" pts={[[0, 0], [0.36, -0.02], [0.365, 0.0], [0.22, 0.03], [0.2, 0.11], [0.14, 0.15], [0, 0.155]]} mat={clay("#E8C46E", { rough: 0.95 })} /></>} onTorso={<RBox at={[0, 0.2, 0.115]} size={[0.25, 0.38, 0.05]} r={0.02} mat={clay("#6E8A5A", { rough: 0.9 })} />}>
          <Built g={build("ly-hoe", () => [stick([-0.45, 0, 0.24], [-0.45, 1.5, 0.24], 0.018, 0.018, "#A67F59"), { g: BX(0.2, 0.09, 0.02), c: "#8C93A0", at: [-0.38, 1.46, 0.3], rot: [0.5, 0, 0] }])} />
        </Who>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.c16)} size={56} bg="#FBD5D2">16-րդ դար՝ մոտ 10 օր</Tag>
    </>
  );
};

// ================================================================ 1582: the study of the pope
const scroll = (k: number) => flat(`scroll${k}`, 512, 420, (g) => {
  g.fillStyle = "#FBF0D4"; g.fillRect(0, 0, 512, 420); g.fillStyle = "#6B5444"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 120px NotoArm"; g.fillText("1582", 256, 92);
  for (let i = 0; i < 6; i++) g.fillRect(56, 178 + i * 32, i === 5 ? 210 : 400 - 26 * random(`sq${i}`), 8);
  if (k) { g.strokeStyle = "#2B3A67"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(290, 352); for (let i = 1; i <= 26 * k; i++) g.lineTo(290 + i * 6.4, 350 + 24 * Math.sin(i * 1.25) * (1 - i / 40)); g.stroke(); }
});
const Sphere3: React.FC<{ at: V3; s: number; t: number }> = ({ at, s, t }) => <group position={at} scale={s}>{[[0, 0], [Math.PI / 2, 0], [0.42, 0.3], [Math.PI / 2, 1.1]].map(([a, b], i) => <mesh key={i} rotation={[a, b + (i > 1 ? t * 0.5 : 0), 0]} material={metal(i === 2 ? "#C98F3A" : GOLD)} castShadow><torusGeometry args={[0.2, i === 2 ? 0.02 : 0.011, 10, 44]} /></mesh>)}<Ball at={[0, 0, 0]} r={0.055} mat={gloss("#4FA6D8")} /><Seg a={[0, -0.2, 0]} b={[0, -0.36, 0]} r={0.014} mat={metal(GOLD)} /></group>;
const Pope: React.FC<ShotP> = ({ t, T }) => {
  const d = T.decided, sg = clamp01((t - d + 0.15) / 0.7), lift = smooth((t - d - 0.7) / 0.4), k = smooth((t - d - 0.35) / 0.4), wx = sg > 0 && sg < 1 ? 0.09 * sg + 0.02 * Math.sin(t * 34) : sg >= 1 ? 0.09 : 0.012 * Math.sin(t * 6);
  const cam = shotAt(t, [{ at: 0, c: [0.08, 1.12, 0], h: 2.3, yaw: -0.22, pitch: 0.09 }, { at: T.jump.start, dur: 3.4, c: [0.05, 1.12, 0], h: 2.1, yaw: 0.05 }, { at: d - 0.4, dur: 1.1, c: [-0.03, 1.08, 0.1], h: 1.94, yaw: 0.02 }]);
  const pose: ToyPose = { hip: -0.05, lean: 0.12 * (1 - lift), arms: [{ to: [-0.13 + wx, lerp(0.97, 1.36, lift), lerp(0.42, 0.3, lift)], pole: [-1, -0.3, 0] }, { to: [0.25, 0.95, 0.36], pole: [1, -0.3, 0] }], head: { pitch: 0.16 * (1 - lift), yaw: 0.1 * lift }, face: { smile: 0.5 + 0.3 * lift, brow: 0.5 * lift } };
  const hq = palm(pose, 0, [0.3, -0.1, 1], 0.07), pose2: ToyPose = { arms: [{ to: [-0.26, 1.22, 0.3], pole: [-1, -0.5, 0] }, { to: [0.3, 0.98, 0.24], pole: [1, -0.6, 0] }], head: { yaw: -0.5 - 0.2 * lift, pitch: 0.12 }, face: { smile: 0.4 + 0.5 * lift, brow: 0.4 } };
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.1} floor={false} bg="#EFE3D6" shade={0.8} keyDir={[2.2, 4.6, 5]}>
        <RBox at={[0, 1.8, -1.35]} size={[8, 5, 0.1]} mat={clay("#D8BF9C", { rough: 0.95 })} />
        <Built g={build("ly-hall", () => [...Array.from({ length: 24 }, (_, i): Part => ({ g: BX(0.5, 0.02, 0.5), c: (i + Math.floor(i / 8)) % 2 ? "#F1E4D0" : "#B98A72", at: [-1.75 + (i % 8) * 0.5, 0.0, -0.9 + Math.floor(i / 8) * 0.5] })), { g: BX(8, 0.1, 15.9), c: "#B98A72", at: [0, -0.062, 6.05] }, { g: BX(8, 0.14, 0.05), c: "#8A5F48", at: [0, 0.07, -1.28] }, { g: BX(8, 0.08, 0.06), c: "#F1E1C2", at: [0, 2.75, -1.28] }, ...[-1.62, 1.68].flatMap((x): Part[] => [{ g: CY(0.15, 2.5, 22), c: "#F6EBD8", at: [x, 1.35, -1.05] }, { g: BX(0.44, 0.14, 0.44, 0.02), c: "#EAD9BC", at: [x, 0.07, -1.05] }, { g: BX(0.42, 0.12, 0.42, 0.02), c: "#EAD9BC", at: [x, 2.66, -1.05] }])])} />
        <group position={[0.42, 1.72, -1.29]}><Pane at={[0, 0, 0]} w={0.86} h={1.1} k="rome" frame="#EAD9BC" /></group>
        {/* the drape, and who hides behind it */}
        <Built g={build("ly-drape", () => Array.from({ length: 13 }, (_, i): Part => ({ g: CY(0.075, 2.5, 12, 0.055), c: i % 2 ? "#7E2F49" : "#94405B", at: [-1.24 + i * 0.09, 1.62, -1.12 + 0.04 * (i % 2)] })).concat([{ g: BX(1.4, 0.1, 0.16, 0.03), c: GOLD, at: [-0.72, 2.72, -1.08] }]))} />
        <Guy at={[-0.98, 0.0, 0.62]} s={0.78} yaw={0.3} t={t} mood={k > 0.4 ? "shock" : "sly"} look={[1, 0.4]} hop={0.08 * bump(t, d + 0.5, 0.4)} hands={k > 0.4 ? [null, null] : [null, [0.24, 0.05, 0.2]]} />
        {/* the high chair, the pope, the desk */}
        <Built g={build("ly-throne", () => [{ g: BX(0.72, 1.62, 0.08, 0.03), c: "#7A5236", at: [0, 0.84, 0] }, { g: BX(0.56, 0.86, 0.03, 0.02), c: "#8E3550", at: [0, 1.12, 0.045] }, ...[-0.33, 0.33].map((x): Part => ({ g: SP(0.055), c: GOLD, at: [x, 1.7, 0] })), { g: BX(0.16, 0.16, 0.05), c: GOLD, at: [0, 1.72, 0], rot: [0, 0, Math.PI / 4] }])} at={[-0.3, 0, -0.62]} />
        <Who at={[-0.3, 0, -0.32]} look={{ top: "#FFFDF8", legs: "#FFFFFF", hair: "#E6E2DC", style: "bald", logo: false }} pose={pose} eyes={{ pitch: -0.32 * (1 - lift), open: 0.92 }} hands={[{ i: 0, dir: [0.3, -0.2, 1], up: [-0.5, 1, 0], pose: "fist" }, { i: 1, dir: [-0.35, -0.1, 1], up: [0.15, 1, 0], pose: "flat" }]}
          onHead={<><Beard c="#F1EDE6" L={0.06} /><mesh position={[0, 0.045, -0.035]} rotation={[-0.3, 0, 0]} material={clay("#A3405A", { rough: 0.8 })} castShadow><sphereGeometry args={[0.208, 32, 16, 0, Math.PI * 2, 0, 1.28]} /></mesh><Lathe at={[0, 0.075, -0.045]} name="ly-camau" pts={[[0.17, 0], [0.206, 0.0], [0.214, 0.025], [0.2, 0.05], [0.16, 0.05]]} rot={[-0.3, 0, 0]} mat={clay("#FFFFFF", { rough: 1 })} /></>}>
          <Robe c="#FFFDF8" /><Lathe at={[0, 0, 0.0]} name="ly-moz2" pts={[[0, 0.99], [0.272, 0.99], [0.268, 1.07], [0.21, 1.26], [0.09, 1.37], [0, 1.37]]} scale={[1, 1, 0.86]} mat={clay("#A3405A", { rough: 0.85 })} /><Seg a={[0, 1.27, 0.185]} b={[0, 1.07, 0.235]} r={0.007} mat={metal(GOLD)} /><Gem at={[0, 1.04, 0.25]} />
          <group position={hq} rotation={[0.3, 0, 0.5 + 3 * wx]}><mesh material={clay("#FFFFFF", { rough: 0.9 })} castShadow scale={[1, 1, 0.25]} position={[0, 0.22, 0]}><coneGeometry args={[0.05, 0.42, 14]} /></mesh><Seg a={[0, -0.12, 0]} b={[0, 0.08, 0]} r={0.006} mat={clay("#F4EBDD")} /></group>
        </Who>
        <Built g={build("ly-pdesk", () => [{ g: BX(1.7, 0.07, 0.66, 0.015), c: "#7A5236", at: [0, 0.82, 0] }, { g: BX(1.58, 0.78, 0.5, 0.01), c: "#8E6341", at: [0, 0.4, 0] }, ...[-0.53, 0.53].flatMap((x): Part[] => [{ g: BX(0.4, 0.56, 0.02, 0.01), c: "#7A5236", at: [x, 0.42, 0.255] }, { g: BX(0.14, 0.14, 0.02), c: GOLD, at: [x, 0.42, 0.268], rot: [0, 0, Math.PI / 4] }]), { g: BX(0.24, 0.06, 0.3, 0.01), c: "#4E5F86", at: [0.6, 0.885, 0.02], rot: [0, 0.3, 0] }, { g: BX(0.22, 0.05, 0.28, 0.01), c: "#5F7A6A", at: [0.6, 0.94, 0.02], rot: [0, -0.1, 0] }])} at={[-0.25, 0, 0.22]} />
        {/* the decree hangs over the front of the desk */}
        <group position={[-0.3, 0, 0.22]}><RBox at={[0, 0.862, 0.12]} size={[0.62, 0.012, 0.5]} r={0.004} mat={clay("#FBF0D4", { rough: 0.9 })} /><group position={[0, 0.6, 0.362]} rotation={[-0.06, 0, 0]}><RBox at={[0, 0, 0]} size={[0.62, 0.53, 0.012]} r={0.004} mat={clay("#FBF0D4", { rough: 0.9 })} /><mesh position={[0, 0, 0.0075]} material={scroll(Math.round(sg * 10) / 10)}><planeGeometry args={[0.6, 0.5]} /></mesh></group><Seg a={[-0.31, 0.33, 0.385]} b={[0.31, 0.33, 0.385]} r={0.026} mat={clay("#F1E0B8", { rough: 0.8 })} /></group>
        <Candle at={[-0.92, 0.855, 0.2]} h={0.28} s={1.5} t={t} glow={0.2} />
        {/* the astronomer with his rings, and the calendar that changes colour */}
        <Who at={[0.42, 0, -0.6]} yaw={-0.1} scale={1.02} look={{ ...CLERK, hair: "#6B4A34" }} pose={pose2} eyes={{ yaw: -0.3 }} hands={[{ i: 0, dir: [0.4, 0.5, 1], up: [-0.4, -1, 0.4], pose: "open" }, fist(1)]} onHead={<><Beard c="#6B4A34" L={0.03} /><Cap3 c="#26232E" /></>}><Robe c="#33303D" /><Lathe at={[0, 1.32, 0]} name="ly-ruff" pts={[[0.08, 0], [0.17, 0.015], [0.185, 0.035], [0.17, 0.055], [0.08, 0.06]]} mat={clay("#FFFFFF", { rough: 0.9 })} /><Sphere3 at={[-0.24, 1.66, 0.42]} s={0.85} t={t} /></Who>
        <group position={[0.9, 0, 0.14]} rotation={[0, -0.24, 0]}><Built g={build("ly-easel", () => [stick([-0.3, 0, 0.1], [-0.06, 1.75, -0.04], 0.022, 0.018, "#9A6F4A"), stick([0.3, 0, 0.1], [0.06, 1.75, -0.04], 0.022, 0.018, "#9A6F4A"), stick([0, 0, -0.35], [0, 1.6, -0.05], 0.02, 0.016, "#8A6243"), { g: BX(0.72, 0.04, 0.12, 0.01), c: "#9A6F4A", at: [0, 0.7, 0.1] }])} /><group position={[0, 1.08, 0.1]} rotation={[-0.08, Math.PI * (k < 0.5 ? k : k - 1), 0]}><Page n="1582" month="օրացույց" band={k > 0.5 ? NEW : OLD} s={0.62} /></group></group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.pope - 0.1)} size={54}>Գրիգոր 13-րդ</Tag>
    </>
  );
};

// ================================================================ one bed, three heads, and ten days gone in a night
const quilt = () => build("ly-quilt", () => { const C = ["#C9803A", "#3E7C86", "#F1E2C4", "#8A5B8F", "#E2B04E", "#5F8A5E"], o: Part[] = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) o.push({ g: BX(0.246, 0.11, 0.246, 0.045), c: C[(i * 2 + j * 5) % 6], at: [(i - 4) * 0.236, 0.02 * Math.sin(i * 1.1 + j) + (Math.abs(((i - 1) % 3)) < 0.5 ? 0.045 : 0), (j - 2.5) * 0.236] }); return o; });
const Bed: React.FC<ShotP> = ({ t, T }) => {
  const m = smooth((t - T.morning + 0.15) / 0.5), wk = (i: number) => smooth((t - T.n15 + 0.3 - 0.07 * i) / 0.25), flip = smooth((t - T.n15 + 0.42) / 0.35), ring = t > T.n15 - 0.45, day = m > 0.5;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.24, 0], h: 2.4, yaw: -0.16, pitch: 0.3 }, { at: T.oct4 - 0.2, dur: 3.2, c: [0.06, 1.32, 0], h: 2.2, yaw: 0.03 }, { at: T.n15 - 0.3, dur: 0.5, c: [0.08, 1.42, 0], h: 2.12, yaw: 0.05, pitch: 0.26 }]);
  const P: { x: number; s: number; look: ToyLook; hat: React.ReactNode; roll: number }[] = [
    { x: -0.62, s: 0.98, look: { top: "#F4EDE0", hair: "#6B3A2E", style: "short", logo: false }, hat: <><group position={[0, 0.13, -0.03]} rotation={[-0.3, 0, 0.3]}><mesh material={clay("#5B8DEF")} castShadow position={[0, 0.13, 0]}><coneGeometry args={[0.2, 0.38, 28]} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} material={clay("#FFFFFF", { rough: 1 })}><torusGeometry args={[0.196, 0.036, 12, 36]} /></mesh><Ball at={[0, 0.33, 0]} r={0.052} mat={clay("#FFFFFF", { rough: 1 })} /></group>{[-1, 1].map((s) => <Seg key={s} a={[s * 0.012, -0.052, 0.206]} b={[s * 0.1, -0.062, 0.18]} r={0.022} r2={0.01} mat={clay("#6B3A2E", { rough: 0.9 })} />)}</>, roll: 0.16 },
    { x: 0.02, s: 0.68, look: { top: "#FBE3B0", hair: "#8A5A35", style: "curly", logo: false }, hat: null, roll: -0.2 },
    { x: 0.62, s: 0.95, look: { top: "#F6E8F0", hair: "#4A3428", style: "bob", logo: false }, hat: <><Lathe at={[0, 0.115, -0.035]} name="ly-bonnet" pts={[[0, 0], [0.25, 0], [0.27, 0.025], [0.246, 0.05], [0.24, 0.1], [0.17, 0.18], [0, 0.2]]} rot={[-0.3, 0, 0]} mat={clay("#FFFFFF", { rough: 0.95 })} /></>, roll: -0.14 },
  ];
  return (
    <>
      <Studio view={cam} at={[0, 0.9, -0.2]} area={2.1} floor={false} bg={day ? "#F4E6D2" : "#2D3566"} light={lerp(1.0, 2.5, m)} ambient={lerp(0.52, 0.95, m)} keyColor={day ? "#FFEBCB" : "#A9BCFF"} shade={0.8} keyDir={[2.6, 4.4, 4.6]}>
        <RBox at={[0, -0.05, 5.5]} size={[7, 0.1, 17]} mat={clay("#9A7253", { rough: 0.8 })} /><RBox at={[0, 1.9, -1.35]} size={[8, 5, 0.1]} mat={clay("#EBD9BC", { rough: 0.95 })} />
        <Built g={build("ly-beams", () => [...[-1.75, 1.75].map((x): Part => ({ g: BX(0.15, 4, 0.1, 0.02), c: "#7A5236", at: [x, 1.9, -1.28] })), { g: BX(8, 0.15, 0.1, 0.02), c: "#7A5236", at: [0, 2.72, -1.28] }, { g: BX(8, 0.14, 0.1, 0.02), c: "#7A5236", at: [0, 0.75, -1.28] }, stick([-1.75, 0.8, -1.28], [-1.2, 2.7, -1.28], 0.06, 0.06, "#7A5236"), stick([1.75, 0.8, -1.28], [1.3, 2.7, -1.28], 0.06, 0.06, "#7A5236")])} />
        <Pane at={[0.92, 1.98, -1.29]} w={0.6} h={0.7} k={day ? "day" : "moon"} />
        <Turn at={[-0.42, 1.9, -1.22]} rot={[0, 0.04, 0]} k={flip} s={0.68}><Page n={flip > 0.5 ? "15" : "4"} month="հոկտեմբեր" foot={flip > 0.5 ? "ուրբաթ" : "հինգշաբթի"} band={flip > 0.5 ? NEW : OLD} rings s={0.68} /></Turn>
        {/* the pages of the night, gone before anybody woke */}
        {Array.from({ length: 10 }, (_, i) => { const u = clamp01((t - T.morning + 0.62 - i * 0.115) / 0.8); return u > 0 && u < 1 ? <Page key={i} n={String(5 + i)} month="" band={ERR} at={[-0.42 + 1.34 * u + 0.1 * Math.sin(u * 7 + i), 1.98 + 0.5 * Math.sin(Math.PI * u) * (0.4 + 0.6 * random(`np${i}`)), -1.1 + 0.55 * Math.sin(Math.PI * u)]} rot={[0.6 * Math.sin(u * 8 + i), 0.8 * Math.sin(u * 6), u * 4 * (i % 2 ? 1 : -1)]} s={0.3 * (1 - 0.55 * u)} /> : null; })}
        <Built g={build("ly-bed", () => [{ g: BX(2.24, 1.3, 0.09, 0.04), c: "#8A5F3F", at: [0, 0.66, -1.12] }, { g: BX(2.0, 0.5, 0.03, 0.03), c: "#9C7050", at: [0, 0.98, -1.07] }, ...[-1.12, 1.12].flatMap((x): Part[] => [{ g: CY(0.06, 1.46, 14), c: "#7A5236", at: [x, 0.73, -1.12] }, { g: SP(0.085), c: "#9C7050", at: [x, 1.5, -1.12] }, { g: CY(0.055, 0.78, 14), c: "#7A5236", at: [x, 0.39, 0.86] }, { g: SP(0.075), c: "#9C7050", at: [x, 0.82, 0.86] }]), { g: BX(2.24, 0.42, 0.08, 0.03), c: "#8A5F3F", at: [0, 0.42, 0.86] }, { g: BX(2.12, 0.2, 1.9, 0.05), c: "#FFFBF2", at: [0, 0.44, -0.14] }])} />
        {P.map((p) => <Ball key={p.x} at={[p.x, 0.86, -0.92]} r={[0.31, 0.21, 0.15]} rot={[-0.35, 0, 0]} mat={clay("#FFFFFF", { rough: 0.95 })} />)}
        {P.map((p, i) => { const w = wk(i), br = 0.012 * Math.sin(t * 2.2 + i); return (
          <Who key={i} at={[p.x, 0.62 - 0.6 * p.s, -0.34 - 0.12 * (1 - p.s) * 2]} scale={p.s} look={{ legs: "#F4EDE0", ...p.look }} onHead={p.hat} eyes={{ open: w > 0.5 ? 1.15 : 0.02, pitch: 0.1, yaw: w > 0.5 ? (i === 0 ? 0.35 : i === 2 ? -0.35 : 0) * smooth((t - T.n15 - 0.25) / 0.3) : 0 }}
            pose={{ hip: -0.24, lean: lerp(-0.72 + br, 0.02, w), feet: [{ p: [-0.1, 0.46, 0.7], pitch: -1.4 }, { p: [0.1, 0.46, 0.7], pitch: -1.4 }], arms: [{ to: [-0.2, lerp(0.92, i === 1 ? 1.62 : 1.0, w), lerp(0.16, i === 1 ? 0.1 : 0.34, w)], pole: [-1, -0.3, 0.2] }, { to: [0.2, lerp(0.92, i === 1 ? 1.62 : 1.0, w), lerp(0.16, i === 1 ? 0.1 : 0.34, w)], pole: [1, -0.3, 0.2] }], head: { pitch: lerp(0.62, 0.0, w), roll: p.roll * (1 - w), yaw: w * (i === 0 ? 0.25 : i === 2 ? -0.25 : 0) }, face: w > 0.5 ? { open: 0.85, brow: 1 } : { smile: 0.5, blush: 0.5 } }} hands={[{ i: 0, dir: i === 1 ? [0.3, 1, 0.2] : [0.3, -0.1, 1], up: i === 1 ? [0, 0.1, -1] : [0, 1, 0], pose: "flat" }, { i: 1, dir: i === 1 ? [-0.3, 1, 0.2] : [-0.3, -0.1, 1], up: i === 1 ? [0, 0.1, -1] : [0, 1, 0], pose: "flat" }]} />); })}
        <Built g={quilt()} at={[0, 0.72 + 0.008 * Math.sin(t * 2.2) * (1 - m), 0.24]} rot={[0.12, 0, 0]} mat={painted(0.95)} />
        <Built g={build("ly-sheet", () => [{ g: BX(2.14, 0.1, 0.2, 0.045), c: "#FFFFFF", at: [0, 0, 0] }])} at={[0, 0.83, -0.42]} />
        {/* the culprit is the alarm clock on the night table */}
        <Built g={build("ly-night", () => [{ g: BX(0.5, 0.05, 0.46, 0.015), c: "#8A5F3F", at: [0, 0.72, 0] }, { g: BX(0.44, 0.68, 0.4, 0.015), c: "#9C7050", at: [0, 0.35, 0] }, { g: BX(0.36, 0.2, 0.02, 0.01), c: "#7A5236", at: [0, 0.54, 0.205] }, { g: SP(0.024), c: GOLD, at: [0, 0.54, 0.225] }])} at={[1.4, 0, -0.72]} />
        <Guy at={[1.36, 0.745, -0.62]} s={0.66} yaw={-0.25} t={t} mood={ring ? "glad" : "sleep"} hop={ring ? 0.05 * Math.abs(Math.sin(t * 16)) : 0} lean={ring ? 0.09 * Math.sin(t * 38) : 0.08} look={[-0.8, 0]} />
        {day ? null : [0, 1, 2].map((i) => { const u = (((t * 0.45 + i / 3) % 1) + 1) % 1; return <Words key={i} at={[-0.4 + 0.22 * u, 1.32 + 0.34 * u, -0.4]} h={0.1 + 0.1 * u} color="#FFFFFF">զ</Words>; })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n15 - 0.05)} size={80} bg="#FFD43B">4 → 15</Tag>
    </>
  );
};

// ================================================================ the print shop: October 1582 with ten days missing. 1 October 1582 was a Monday in the old calendar.
const CW = 0.268, CH = 0.232, WK = ["Երկ", "Երք", "Չրք", "Հնգ", "Ուրբ", "Շբթ", "Կիր"];
const cellAt = (i: number): V3 => [(i % 7 - 3) * CW, 0.34 - Math.floor(i / 7) * CH, 0.03];
const press = () => build("ly-press", () => { const w = "#7A5236", w2 = "#8E6341"; return [...[-0.4, 0.4].map((x): Part => ({ g: BX(0.14, 1.95, 0.2, 0.02), c: w, at: [x, 0.97, 0] })), { g: BX(1.1, 0.2, 0.26, 0.02), c: w2, at: [0, 1.9, 0] }, { g: BX(1.0, 0.14, 0.24, 0.02), c: w2, at: [0, 1.42, 0] }, { g: CY(0.06, 0.6, 16), c: "#A9804F", at: [0, 1.32, 0] }, { g: BX(0.5, 0.09, 0.36, 0.01), c: "#5A3F2C", at: [0, 0.98, 0.05] }, stick([0, 1.24, 0.05], [0.52, 1.2, 0.36], 0.025, 0.02, "#A9804F"), { g: BX(0.84, 0.1, 0.8, 0.015), c: w2, at: [0, 0.74, 0.12] }, { g: BX(0.56, 0.03, 0.44), c: "#FFFBF0", at: [0, 0.805, 0.2] }, { g: BX(0.76, 0.66, 0.5, 0.02), c: w, at: [0, 0.34, 0.06] }]; });
const PRINTER: ToyLook = { top: "#E9DDC4", legs: "#5A5068", hair: "#8A4A2A", style: "short", logo: false, shoes: "#4A3A36" };
const Shop: React.FC<ShotP> = ({ t, T }) => {
  const wk = smooth((t - T.week + 0.1) / 0.6), B: V3 = [0.3, 1.3, -0.42], hit = (i: number) => T.gone - 0.62 + i * 0.075, slide = (d: number) => smooth((t - T.gone - 0.5 - (d - 15) * 0.022) / 0.45);
  const cam = shotAt(t, [{ at: 0, c: [0.06, 1.12, 0], h: 2.42, yaw: -0.24, pitch: 0.07 }, { at: T.dropped - 0.2, dur: 3.6, c: [0.03, 1.12, 0], h: 2.26, yaw: 0.02 }, { at: T.week - 0.3, dur: 1.1, c: [0.24, 1.46, -0.2], h: 1.62, yaw: -0.02, pitch: 0.03 }, { at: T.thu - 0.1, dur: 1.8, c: [0.26, 1.5, -0.2], h: 1.46, yaw: 0.04 }]);
  const act = smooth((t - T.n10 + 0.1) / 0.3), back = smooth((t - T.gone - 0.4) / 0.4), show = smooth((t - T.week) / 0.5), sw = act * (1 - back) * Math.sin(t * 9);
  const pose: ToyPose = { arms: [{ to: [-0.3, 0.98, 0.22], pole: [-1, -0.5, -0.2] }, { to: [lerp(lerp(0.3, 0.36, act), 0.5, show), lerp(lerp(1.0, 1.4 + 0.1 * sw, act), 1.58 + 0.02 * Math.sin(t * 4), show), lerp(0.22, 0.12, show)], pole: [1, -0.4, 0.2] }], lean: 0.05, head: { yaw: 0.5 - 0.3 * back - 0.1 * show }, face: { smile: 0.8 + 0.2 * show, brow: 0.3 + 0.4 * show } };
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2} floor={false} creases={0.6} bg="#E9D7BB" shade={0.8} keyDir={[1.8, 4.6, 5.2]}>
        <RBox at={[0, 1.9, -1.35]} size={[8, 5, 0.1]} mat={clay("#B7C2B4", { rough: 0.95 })} /><RBox at={[0, -0.05, 5.5]} size={[8, 0.1, 17]} mat={clay("#A97F5C", { rough: 0.8 })} />
        <Built g={build("ly-shopb", () => [...[-1.9, 1.9].map((x): Part => ({ g: BX(0.16, 4.4, 0.12, 0.02), c: "#7A5236", at: [x, 1.9, -1.26] })), { g: BX(8, 0.16, 0.14, 0.02), c: "#7A5236", at: [0, 2.8, -1.26] }, ...Array.from({ length: 15 }, (_, i): Part => ({ g: BX(8, 0.012, 0.03), c: "#8E6848", at: [0, 0.004, -1.2 + i * 0.26] })), ...Array.from({ length: 9 }, (_, i): Part => ({ g: BX(0.3, 0.38, 0.01), c: i % 2 ? "#FFF6E2" : "#FBEBCB", at: [-1.65 + i * 0.41, 2.5, -1.05], rot: [0.05, 0, 0.05 * (i % 3 - 1)] })), ...Array.from({ length: 9 }, (_, i): Part => ({ g: BX(0.2, 0.02, 0.012), c: "#A89880", at: [-1.65 + i * 0.41, 2.54, -1.04], rot: [0.05, 0, 0.05 * (i % 3 - 1)] })), { g: BX(8, 0.012, 0.012), c: "#6B5030", at: [0, 2.7, -1.05] }])} />
        <Built g={press()} at={[-1.35, 0, -0.72]} rot={[0, 0.4, 0]} />
        {/* the month on its board */}
        <group position={B}>
          <Built g={build("ly-board", () => [{ g: BX(7 * CW + 0.16, 1.72, 0.05, 0.02), c: "#8A5F3F", at: [0, 0.02, -0.04] }, { g: BX(7 * CW + 0.04, 1.6, 0.03, 0.01), c: "#EFE2C8", at: [0, 0.02, -0.018] }, { g: BX(7 * CW + 0.04, 0.2, 0.04, 0.01), c: OLD, at: [0, 0.71, -0.012] }, ...[-0.8, 0.8].map((x): Part => ({ g: BX(0.08, 1.3, 0.08, 0.02), c: "#7A5236", at: [x, -0.7, -0.08] }))])} />
          <Words at={[0, 0.712, 0.0105]} h={0.17} color="#FFFFFF">հոկտեմբեր 1582</Words>
          {WK.map((w, i) => <Words key={w} at={[(i - 3) * CW, 0.535, 0.002]} h={0.1} max={0.27} color={i > 4 ? "#B8452F" : "#6B5A50"}>{w}</Words>)}
          {Array.from({ length: 31 }, (_, i) => {
            const d = i + 1, out = d >= 5 && d <= 14, f = out ? clamp01((t - hit(d - 5)) / 0.85) : 0, a = cellAt(i), p = d >= 15 ? mix(a, cellAt(4 + d - 15), slide(d)) : a, red = out && t > T.n10 - 0.15 + (d - 5) * 0.05, hot = d === 4 ? wk : d === 15 ? wk : 0, big = 1 + 0.16 * hot + (d === 4 ? 0.12 * bump(t, T.thu, 0.5) : d === 15 ? 0.12 * bump(t, T.fri, 0.5) : 0);
            const goal: V3 = [0.12 + 0.035 * (d - 9.5), -0.98, 0.92], q: V3 = f > 0 ? [lerp(p[0], goal[0], f), p[1] + (goal[1] - p[1]) * f * f + 0.18 * Math.sin(Math.PI * Math.min(1, f * 1.6)) * (1 - f), lerp(p[2], goal[2], smooth(f * 1.3))] : [p[0], p[1], p[2] + 0.03 * hot + (d >= 15 ? (0.05 + 0.006 * (d - 15)) * Math.sin(Math.PI * slide(d)) : 0)];
            return f >= 1 ? null : <group key={d} position={q} rotation={[-1.3 * f, 0, 3 * f * (random(`dq${d}`) - 0.5)]} scale={big}><RBox at={[0, 0, 0]} size={[CW - 0.026, CH - 0.024, 0.03]} r={0.012} mat={clay(red ? ERR : hot > 0.4 ? (d === 4 ? OLD : NEW) : "#FFFFFF", { rough: 0.75 })} /><Words at={[0, 0, 0.0165]} h={0.19} max={0.2} color={red || hot > 0.4 ? "#FFFFFF" : "#2E2933"}>{String(d)}</Words></group>;
          })}
        </group>
        {/* the printer throws them out; the clock would like to keep them */}
        <Who at={[lerp(-1.06, -0.52, show), 0.02 * Math.abs(Math.sin(show * 12)), 0.1]} scale={0.94} yaw={lerp(0.42, 0.12, show)} look={PRINTER} pose={pose} eyes={{ yaw: lerp(0.25 * (1 - back), 0.4, show) * (1 - 0.8 * bump(t, T.fri + 0.1, 1.2)), pitch: 0.1 * show }} hands={[fist(0), { i: 1, dir: [0.4, 0.5, 0.6], up: [0.2, 0.6, -0.8], pose: "open" }]} onHead={<><Beard c="#8A4A2A" L={0.02} /><Lathe at={[0, 0.1, -0.015]} name="ly-pcap" pts={[[0, 0], [0.21, 0], [0.222, 0.03], [0.27, 0.07], [0.2, 0.13], [0, 0.14]]} mat={clay("#4E6E8C", { rough: 0.95 })} /></>} onTorso={<RBox at={[0, 0.2, 0.128]} size={[0.27, 0.4, 0.03]} r={0.012} mat={clay("#6B5444", { rough: 0.9 })} />}><Lathe at={[0, 0.42, 0]} name="ly-apron" pts={[[0.19, 0], [0.2, 0.02], [0.18, 0.44], [0.165, 0.46]]} scale={[1, 1, 0.9]} mat={clay("#6B5444", { rough: 0.9, side: THREE.DoubleSide })} /></Who>
        <Lathe at={[0.36, 0, 0.5]} name="ly-bask" pts={[[0, 0], [0.24, 0], [0.3, 0.36], [0.315, 0.38], [0.29, 0.38], [0.23, 0.03], [0, 0.03]]} mat={clay("#B98A4E", { rough: 0.95 })} />{[0.1, 0.2, 0.3].map((y) => <mesh key={y} position={[0.36, y, 0.5]} rotation={[Math.PI / 2, 0, 0]} material={clay("#96703C", { rough: 0.95 })}><torusGeometry args={[0.243 + 0.17 * y, 0.013, 8, 44]} /></mesh>)}
        {t > hit(9) + 0.7 ? <Built at={[0.36, 0.33, 0.5]} g={build("ly-binned", () => Array.from({ length: 7 }, (_, i): Part[] => [{ g: BX(0.24, 0.2, 0.012), c: "#FFFFFF", at: [0.1 * Math.cos(i * 2.2), 0.03 + 0.01 * i, 0.1 * Math.sin(i * 2.2)], rot: [-0.7 + 0.2 * i, i, 0.3] }, { g: BX(0.24, 0.06, 0.016), c: ERR, at: [0.1 * Math.cos(i * 2.2), 0.09 + 0.01 * i, 0.1 * Math.sin(i * 2.2) - 0.04], rot: [-0.7 + 0.2 * i, i, 0.3] }]).flat())} /> : null}
        <Guy at={[1.02, 0, 0.55]} s={0.86} yaw={-0.4} t={t} mood={t > T.gone - 0.6 ? "sad" : "sly"} look={[-0.9, t > T.gone ? -0.5 : 0.6]} hands={t > T.gone - 0.6 ? [[-0.42, 0.02 + 0.05 * Math.sin(t * 12), 0.14], [-0.3, -0.12, 0.2]] : [null, null]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n10 - 0.05) * (1 - ramp(t, T.week - 0.25, 0.2))} size={60} bg="#FBD5D2">10 ամսաթիվ՝ բաց</Tag>
      <Tag x={540} y={236} on={pop(t, T.week)} size={50}>շաբաթվա օրերը՝ հերթով</Tag>
      <Tag p={[B[0], B[1] + 0.34, B[2]]} view={cam} dx={-112} dy={104} on={pop(t, T.thu - 0.05)} size={46} bg="#FFE3B8">հինգշաբթի</Tag><Tag p={[B[0] + CW, B[1] + 0.34, B[2]]} view={cam} dx={132} dy={104} on={pop(t, T.fri - 0.05)} size={46} bg="#C8EBE2">ուրբաթ</Tag>
    </>
  );
};

// ================================================================ the rule: years on the march, every fourth with a 29 February
const March: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.84, 0], h: 1.95, yaw: -0.38, pitch: 0.12 }, { at: T.changed - 0.3, dur: 4.6, c: [0, 0.82, 0], h: 1.78, yaw: -0.04, pitch: 0.1 }]);
  const Q = 0.37, step = (t - T.changed) * 1.55, list = Array.from({ length: 19 }, (_, i) => 1564 + i);
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2.0} floor={false} bg="#F6D9B0" shade={0.75}>
        <SkyWall stops={["#8FB9DE", "#F3DDBE", "#F7C99A"]} at={[0, 2.4, -5]} w={14} />
        <RBox at={[0, -0.06, 4.75]} size={[12, 0.12, 18.5]} r={0.01} mat={clay("#CDB493", { rough: 0.95 })} />
        <Built shadow={false} g={build("ly-cobble", () => Array.from({ length: 150 }, (_, i): Part => { const r = Math.floor(i / 18); return { g: SP(1), c: ["#BFA482", "#D6BE9C", "#B4997A"][i % 3], at: [-2.1 + (i % 18) * 0.25 + (r % 2 ? 0.12 : 0), 0.0, -0.65 + r * 0.2], s: [0.11, 0.022, 0.085] }; }))} />
        <Built g={build("ly-row", () => [...hut(-1.75, -1.75, 1.05, 1.05, "#F1DFC2", "#B8664A"), ...hut(-0.62, -1.9, 1.0, 1.25, "#E6C9A2", "#A6573E"), ...hut(0.5, -1.75, 1.08, 1.0, "#F4E5CC", "#BF7050"), ...hut(1.65, -1.85, 1.0, 1.2, "#EBD0A8", "#A6573E")])} scale={1.05} />
        <Built g={build("ly-flags", () => Array.from({ length: 19 }, (_, i): Part => { const u = i / 18, x = lerp(-1.9, 1.9, u); return { g: CY(0.075, 0.15, 3, 0.002), c: ["#E39A2B", "#FFF6E2", "#4E86B8"][i % 3], at: [x, 1.74 - 0.2 * Math.sin(Math.PI * ((u * 2) % 1)), -1.0], rot: [Math.PI, 0.5, 0] }; }))} />
        {list.map((y, i) => {
          const x = (y - 1574) * Q - (t - T.fourth - 0.3) * 0.33, leap = y % 4 === 0, k = leap ? pop(t, T.fourth - 0.4 + 0.2 * (y > 1574 ? 1 : 0)) : 0, hp = 0.055 * Math.abs(Math.sin(step * Math.PI + i * 0.5)) + (leap ? 0.13 * k * Math.abs(Math.sin((t - T.fourth) * 6)) : 0);
          return Math.abs(x) > 1.75 ? null : (
            <group key={y} position={[x, hp, leap ? 0.12 : 0]} rotation={[0, -0.22, 0.05 * Math.sin(step * Math.PI + i * 0.5)]} scale={0.9}>
              <Built g={soulGeo(leap && t > T.before - 0.1 ? OLD : ["#7E93B8", "#A8B48A", "#C7A58C"][i % 3], (["wide", "hair", "cap", "bob"] as Hat[])[i % 4], ["#4A3A36", "#8A5A35", "#5B6B4A", "#2C2430"][i % 4], "#F7CBA6", false)} mat={painted(0.8)} />
              <RBox at={[0, 0.36, 0.24]} size={[0.37, 0.24, 0.05]} r={0.015} mat={clay("#FFFBF0", { rough: 0.8 })} /><Words at={[0, 0.36, 0.267]} h={0.17} max={0.34}>{String(y)}</Words>
              {leap ? <Page n="29" month="փետրվար" band={OLD} at={[0, 1.3, 0.08]} rot={[0, 0.1, 0.06 * Math.sin(t * 6 + i)]} s={0.5 * k} /> : null}
            </group>);
        })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.before)} size={54} bg="#FFE3B8">ամեն 4-րդը՝ նահանջ</Tag>
    </>
  );
};

// ================================================================ four years in person; each stands on its own number of 400s (slab = 400 years, to scale)
const YEARS = [1700, 1800, 1900, 2000], SL = 0.13, X4 = (i: number) => (i - 1.5) * 0.7, topOf = (y: number) => (y / 400) * SL;
const Slabs: React.FC<{ y: number; hot: number }> = ({ y, hot }) => { const n = Math.floor(y / 400), rest = y / 400 - n; return <>{Array.from({ length: n }, (_, j) => <RBox key={j} at={[0, (j + 0.5) * SL, 0]} size={[0.58, SL - 0.012, 0.5]} r={0.018} mat={clay(rest === 0 && hot > 0.3 ? "#6CC4B0" : j % 2 ? "#F4E6CC" : "#E7D3B0", { rough: 0.75 })} />)}{rest > 0 ? <RBox at={[0, (n + rest / 2) * SL, 0]} size={[0.58, rest * SL - 0.008, 0.5]} r={0.01} mat={clay(hot > 0.3 ? ERR : "#F4E6CC", { rough: 0.7, emissive: hot > 0.3 ? ERR : "#000000", glow: hot > 0.3 ? 0.25 : 0 })} /> : null}</>; };
const YearMan: React.FC<{ i: number; t: number; sad: number; joy: number; reach: number }> = ({ i, t, sad, joy, reach }) => {
  const L: ToyLook = [{ top: "#3E5BA9", legs: "#F0E6D2", hair: "#EFEAE0", style: "bald" as const, shoes: "#3B3642" }, { top: "#EBD3E6", legs: "#EBD3E6", hair: "#6B3A2E", style: "bun" as const, shoes: "#8A6FC2" }, { top: "#6E5140", legs: "#5B4638", hair: "#2C2430", style: "short" as const, shoes: "#2B2530" }, { top: "#8A6FC2", legs: "#5B8DEF", hair: "#2C2430", style: "bob" as const, shoes: "#FFFFFF" }][i];
  const up = Math.max(reach, joy), wob = joy * 0.06 * Math.sin(t * 9 + i), pose: ToyPose = { arms: [{ to: [lerp(-0.27, -0.25, up), lerp(0.98, 1.68 + wob, up), lerp(0.3, 0.2, up)], pole: [-1, -0.4, 0] }, { to: [lerp(0.27, 0.25, up), lerp(0.98, 1.68 + wob, up), lerp(0.3, 0.2, up)], pole: [1, -0.4, 0] }], head: { pitch: 0.16 * sad - 0.2 * reach, roll: 0.12 * sad * (i % 2 ? 1 : -1) }, face: { smile: lerp(0.8, -0.9, sad), worry: sad, brow: 0.4 * joy, open: reach * 0.6, blush: 0.6 } };
  const cloth: React.ReactNode[] = [
    <React.Fragment key="a"><Lathe at={[0, 0, 0]} name="ly-just" pts={[[0, 0.48], [0.285, 0.48], [0.28, 0.53], [0.2, 0.86], [0.175, 0.98], [0, 1.0]]} scale={[1, 1, 0.86]} mat={clay("#3E5BA9", { rough: 0.8 })} /><Built g={build("ly-gilt", () => [0.58, 0.68, 0.78, 0.88].flatMap((y) => [-1, 1].map((q): Part => ({ g: SP(0.014), c: GOLD, at: [q * 0.06, y, 0.262 - 0.115 * ((y - 0.5) / 0.45)] }))))} /></React.Fragment>,
    <React.Fragment key="b"><Lathe at={[0, 0, 0]} name="ly-emp" pts={[[0, 0.03], [0.31, 0.03], [0.3, 0.09], [0.2, 0.7], [0.178, 1.02], [0, 1.04]]} scale={[1, 1, 0.88]} mat={clay("#EBD3E6", { rough: 0.8 })} /><mesh position={[0, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]} material={clay("#8A6FC2")}><torusGeometry args={[0.168, 0.02, 10, 40]} /></mesh></React.Fragment>, null, null];
  const torso: React.ReactNode[] = [
    <Swarm key="a" mat={clay("#FFFFFF", { rough: 0.95 })} pts={[0.45, 0.4, 0.35, 0.3].flatMap((y, j) => [-0.03, 0, 0.03].map((x) => ({ p: [x * (1 + j * 0.3), y, 0.135] as V3, r: 0.026 })))} />, null,
    <React.Fragment key="c"><RBox at={[0, 0.4, 0.135]} size={[0.1, 0.18, 0.03]} r={0.014} rot={[-0.12, 0, 0]} mat={clay("#FFFFFF")} /><Seg a={[0, 0.47, 0.152]} b={[0, 0.34, 0.16]} r={0.014} r2={0.02} mat={clay("#2F6F8F")} />{[-1, 1].map((q) => <Seg key={q} a={[q * 0.05, 0.49, 0.13]} b={[q * 0.035, 0.32, 0.155]} r={0.02} mat={clay("#5F4536")} />)}</React.Fragment>,
    <React.Fragment key="d"><Seg a={[-0.05, 0.47, 0.12]} b={[-0.05, 0.33, 0.15]} r={0.008} mat={clay("#FFFFFF")} /><Seg a={[0.05, 0.47, 0.12]} b={[0.05, 0.33, 0.15]} r={0.008} mat={clay("#FFFFFF")} /><RBox at={[0, 0.12, 0.13]} size={[0.2, 0.1, 0.03]} r={0.014} mat={clay("#775DB0")} /></React.Fragment>];
  const hat: React.ReactNode[] = [
    <Swarm key="a" mat={clay("#F3EFE6", { rough: 0.95 })} pts={[...[-1, 1].flatMap((q) => Array.from({ length: 8 }, (_, j) => ({ p: [q * (0.2 + 0.035 * Math.sin(j * 0.7)), 0.14 - 0.062 * j, -0.03 + 0.03 * (j % 2)] as V3, r: 0.072 }))), ...Array.from({ length: 11 }, (_, j) => { const a = (j / 10 - 0.5) * 2.9; return { p: [0.17 * Math.sin(a), 0.215 - 0.03 * Math.abs(a), 0.05 - 0.05 * Math.abs(a)] as V3, r: 0.075 }; }), ...Array.from({ length: 12 }, (_, j) => ({ p: [(j % 4 - 1.5) * 0.1, 0.1 - Math.floor(j / 4) * 0.13, -0.16] as V3, r: 0.09 }))]} />,
    <group key="b"><Ball at={[0, 0.06, -0.07]} r={[0.225, 0.225, 0.19]} mat={clay("#E8C98A", { rough: 0.95 })} /><mesh position={[0, 0.07, 0.03]} rotation={[Math.PI / 2 - 0.15, 0, 0]} material={clay("#F0D79E", { rough: 0.95, side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.285, 0.215, 0.15, 36, 1, true, Math.PI * 0.42, Math.PI * 1.16]} /></mesh><Ball at={[0.19, 0.2, 0.02]} r={0.05} mat={clay("#8A6FC2")} /></group>,
    <group key="c"><Lathe at={[0, 0.12, -0.01]} name="ly-bowl" pts={[[0, 0], [0.27, 0], [0.29, 0.02], [0.27, 0.03], [0.205, 0.035], [0.2, 0.12], [0.13, 0.19], [0, 0.205]]} mat={clay("#3A2E2C", { rough: 0.7 })} />{[-1, 1].map((s) => <Seg key={s} a={[s * 0.012, -0.052, 0.206]} b={[s * 0.11, -0.03, 0.178]} r={0.022} r2={0.008} mat={clay("#2C2430", { rough: 0.9 })} />)}</group>,
    <group key="d"><mesh position={[0, 0.02, 0]} material={gloss("#2E2933")} castShadow><torusGeometry args={[0.236, 0.018, 12, 44, Math.PI]} /></mesh>{[-1, 1].map((q) => <Ball key={q} at={[q * 0.232, 0.0, 0]} r={[0.045, 0.08, 0.075]} mat={gloss("#F2C230")} />)}</group>];
  return <Who at={[X4(i), topOf(YEARS[i]), 0]} scale={0.8} yaw={-0.1 * (i - 1.5)} look={{ logo: false, ...L }} pose={pose} onHead={hat[i]} onTorso={torso[i]} eyes={{ pitch: 0.4 * reach - 0.28 * sad, yaw: 0.2 * sad * (1.5 - i) }} hands={up > 0.5 ? [{ i: 0, dir: [0.1, 1, 0.3], up: [-0.2, 0.2, -1], pose: "open" }, { i: 1, dir: [-0.1, 1, 0.3], up: [0.2, 0.2, -1], pose: "open" }] : [fist(0), fist(1)]}>{cloth[i]}</Who>;
};
const drapes = () => build("ly-stage", () => Array.from({ length: 30 }, (_, i): Part => ({ g: CY(0.13, 4.2, 12), c: i % 2 ? "#FFFFFF" : "#E9E9E9", at: [-3.0 + i * 0.205, 2.0, -1.2 + 0.05 * (i % 2)] })));
const Ages: React.FC<ShotP> = ({ t, T }) => {
  const at = [T.y17, T.y18, T.y19, T.y20], back = t > T.thirteen.start - 0.05, amb = smooth((t - T.thirteen.start + 0.1) / 0.4), off = (i: number) => clamp01((t - T.not + 0.35 - 0.12 * i) / 0.75), hot = smooth((t - T.n400 + 0.35) / 0.3), give = (i: number) => smooth((t - T.three + 0.1 - 0.42 * i) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [-0.35, 0.98, 0], h: 2.2, yaw: -0.2, pitch: 0.06 }, { at: T.now - 0.2, dur: 3.6, c: [0.05, 0.99, 0], h: 2.26, yaw: 0.02 }, { at: T.y20 - 0.3, dur: 1.0, c: [0.16, 1.02, 0], h: 2.12, yaw: 0.07 }, { at: T.hundred - 0.3, dur: 1.0, c: [0, 0.96, 0], h: 2.16, yaw: 0, pitch: 0.1 }, { at: T.n400 + 0.2, dur: 1.6, c: [0, 0.94, 0], h: 2.08, yaw: 0.05 }, { at: T.thirteen.start - 0.05, dur: 1.1, c: [-0.08, 1.12, 0], h: 2.34, yaw: -0.08, pitch: 0.07 }, { at: T.three + 0.8, dur: 1.8, c: [-0.06, 1.14, 0], h: 2.26, yaw: 0.03 }]);
  const chest = (i: number, k = 0): V3 => [X4(i), topOf(YEARS[i]) + lerp(0.98, 1.97, k) * 0.8, lerp(0.36, 0.27, k) * 0.8], gx = -1.24, src: V3 = [gx + 0.2, 0.55, 0.85];
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.3} floor={false} creases={0.7} bg={back ? "#C98A2E" : "#2E8E82"} shade={0.8} keyDir={[2, 4.6, 5]}>
        <Built g={drapes()} mat={painted(0.95, { tint: hexMix("#3FA596", "#E5AA4C", amb) })} />
        <RBox at={[0, -0.06, 5.95]} size={[8, 0.12, 16.1]} r={0.01} mat={clay("#C99A68", { rough: 0.7, coat: 0.2 })} /><Built shadow={false} g={build("ly-boards", () => Array.from({ length: 22 }, (_, i): Part => ({ g: BX(0.012, 0.01, 4.6), c: "#A97B4E", at: [-2.4 + i * 0.23, 0.002, 0.5] })))} />
        <Swarm shadow={false} mat={clay("#FFE6A0", { emissive: "#FFC94A", glow: 1.1 })} pts={Array.from({ length: 23 }, (_, i) => { const u = i / 22; return { p: [lerp(-1.9, 1.9, u), 2.5 - 0.22 * Math.sin(Math.PI * ((u * 3) % 1)), -0.9] as V3, r: 0.034 + 0.006 * Math.sin(t * 5 + i * 2) }; })} />
        {YEARS.map((y, i) => <group key={y} position={[X4(i), 0, 0]}><Slabs y={y} hot={back ? 0 : hot} /><group position={[0, 0.1, 0.38]} rotation={[-0.16, 0, 0]}><RBox at={[0, 0, 0]} size={[0.5, 0.22, 0.04]} r={0.02} mat={clay("#FFFFFF", { rough: 0.7 })} /><Words at={[0, 0, 0.0215]} h={0.2} max={0.46}>{String(y)}</Words></group></group>)}
        {YEARS.map((y, i) => <YearMan key={y} i={i} t={t} sad={i < 3 ? smooth((off(i) - 0.5) / 0.4) * (1 - smooth((give(i) - 0.7) / 0.3)) : 0} reach={i < 3 ? Math.sin(Math.PI * clamp01(off(i) * 1.1)) * 0.95 : 0} joy={i === 3 ? (back ? 0 : smooth((t - T.y20 - 0.35) / 0.3) * (1 - smooth((t - T.hundred + 0.2) / 0.4))) : smooth((give(i) - 0.75) / 0.25)} />)}
        {YEARS.map((y, i) => {
          const o = i < 3 ? off(i) : 0, k = pop(t, at[i] - 0.12), c = chest(i, i === 3 && !back ? smooth((t - T.y20 - 0.35) / 0.3) * (1 - smooth((t - T.hundred + 0.2) / 0.4)) : 0), g = i < 3 ? give(i) : 0;
          return <React.Fragment key={y}>{o < 1 ? <Page n="29" month="փետր." band={NEW} at={[c[0] + 0.5 * o * (i - 1), c[1] + 0.05 * bump(t, at[i], 0.4) + 1.5 * o * o + 0.3 * o, c[2] + 0.3 * o]} rot={[-0.5 * o, 1.2 * o, 1.3 * o * (i - 1.2)]} s={0.4 * k * (1 - 0.4 * o)} /> : null}
            {back && i < 3 && g > 0.01 ? <Page n="29" month="փետր." band={OLD} at={[lerp(src[0], c[0], g), lerp(src[1], chest(i, 1)[1], g) + 0.45 * Math.sin(Math.PI * g), lerp(src[2], c[2] + 0.02, g)]} rot={[0, 0, (1 - g) * 5]} s={0.4 * Math.min(1, 0.4 + g)} /> : null}</React.Fragment>; })}
        {back ? <Guy at={[gx, 0, 0.72]} s={0.8 * smooth((t - T.thirteen.start - 0.02) / 0.3)} yaw={0.35} t={t} mood="glad" look={[1, 0.5]} hop={0.04 * Math.abs(Math.sin(t * 7))} hands={[null, [0.4, 0.05 + 0.24 * Math.abs(Math.sin((t - T.three) * 3.7)), 0.12]]} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.not - 0.2) * (1 - ramp(t, T.y20 - 0.2, 0.2))} size={56} bg="#FBD5D2">նահանջ չեն</Tag><Tag x={540} y={236} on={pop(t, T.y20) * (1 - ramp(t, T.hundred - 0.1, 0.2))} size={56} bg="#B9E8C6">2000՝ նահանջ</Tag>
      <Tag x={540} y={236} on={pop(t, T.hundred) * (back ? 0 : 1)} size={62} bg="#FFD43B">{t > T.n400 - 0.25 ? "÷ 400" : "÷ 100"}</Tag>
      {back ? null : YEARS.map((y, i) => <Tag key={y} p={[X4(i), topOf(y) - 0.22, 0.27]} view={cam} on={pop(t, T.n400 - 0.3 + 0.08 * i)} size={50} bg={i < 3 ? "#FBD5D2" : "#B9E8C6"}>{(y / 400).toString().replace(".", ",")}</Tag>)}
      <Tag x={540} y={236} on={back ? pop(t, T.three - 0.1) : 0} size={54} bg="#FFE3B8">հինը՝ + 1, + 1, + 1 օր</Tag>
    </>
  );
};
// ten red days on its hands, three amber ones on top; then the thirteen make the bridge between the two pages
const Sum: React.FC<ShotP> = ({ t, T }) => {
  const go = (i: number) => smooth((t - T.here + 0.15 - i * 0.035) / 0.6), n = t > T.plus ? 13 : 10, sway = 0.05 * Math.sin(t * 3.1) + 0.02 * Math.sin(t * 7), S = 0.92, base = 0.42 * S + 0.38 * S;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.3, yaw: -0.12, pitch: 0.07 }, { at: T.t10 - 0.2, dur: 2.4, c: [0, 0.98, 0], h: 2.04, yaw: 0.04 }, { at: T.here - 0.3, dur: 0.9, c: [0, 0.88, 0], h: 2.24, yaw: 0, pitch: 0.09 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.7, -0.2]} area={2.6} floor={false} bg="#26357A" {...LIT}>
        <Stage t={t} /><Families t={t} T={T} quiet gaze={1 - smooth((t - T.here) / 0.4)} joy={smooth((t - T.here - 0.4) / 0.3)} />
        <Guy at={[0, 0, 0.74]} s={S} t={t} mood={t > T.here ? "glad" : t > T.plus + 0.2 ? "shock" : "calm"} look={[0, t > T.here ? 0.7 : 1]} lean={-0.3 * sway} hands={t > T.here + 0.3 ? [null, null] : [[-0.2, 0.36, 0.04], [0.2, 0.36, 0.04]]} />
        {Array.from({ length: n }, (_, i) => { const drop = i < 10 ? smooth((t - T.t10 + 0.35 - i * 0.03) / 0.25) : clamp01((t - T.plus - 0.12 - (i - 10) * 0.13) / 0.28), k = go(i), y = base + 0.035 + i * 0.062, p: V3 = [sway * (i * i) * 0.012, y + (i < 10 ? 0.5 : 0.9) * (1 - drop * drop), 0.74], u = (i + 0.5) / 13, q = arc(u, 0.96, 0.56), w = mix(p, q, k), slope = 0.5 * Math.cos(Math.PI * u); return drop <= 0.01 ? null : <RBox key={i} at={[w[0], w[1] + 0.25 * Math.sin(Math.PI * k), w[2]]} size={[lerp(0.46, 0.17, k), lerp(0.056, 0.1, k), lerp(0.36, 0.17, k)].map((z) => Math.round(z * 40) / 40) as V3} r={0.014} rot={[0, 0.06 * Math.sin(i * 7) * (1 - k), -0.4 * sway * (1 - k) * (i / 6) + slope * k]} mat={clay(i < 10 ? (i % 2 ? "#EF8078" : ERR) : i % 2 ? OLD : "#F3BE62", { rough: 0.6 })} />; })}
      </Studio>
      <Tag x={540} y={240} on={pop(t, T.t10 - 0.1)} size={92} bg={t > T.t13 - 0.1 ? "#FFD43B" : "#FFFFFF"}>{t > T.t13 - 0.1 ? "10 + 3 = 13" : t > T.plus ? "10 + 3" : "10"}</Tag>
    </>
  );
};

// ================================================================ 1923, here: the priest turns the page, and the clock moves out
const VEGH: ToyLook = { top: "#3B3749", legs: "#3B3749", hair: "#3A2C28", style: "bald", logo: false, shoes: "#1F1C26" };
const Switch: React.FC<ShotP> = ({ t, T }) => {
  const sw = smooth((t - T.y1923 + 0.1) / 0.55), out = smooth((t - T.y1923 - 0.55) / 1.5), sad = t > T.y1923 + 0.1;
  const cam = shotAt(t, [{ at: 0, c: [-0.02, 1.02, 0], h: 2.42, yaw: -0.2, pitch: 0.08 }, { at: T.jerusalem.start, dur: 3.2, c: [0.02, 0.94, 0], h: 2.24, yaw: 0.0 }, { at: T.y1923 + 0.5, dur: 1.6, c: [0.14, 0.92, 0], h: 2.2, yaw: 0.07 }]);
  const reach = Math.max(1 - smooth(Math.abs(t - T.y1923 - 0.1) / 0.7), 0), pose: ToyPose = { arms: [{ to: [-0.12, 1.02, 0.3], pole: [-1, -0.6, 0] }, { to: [lerp(0.22, 0.4, reach), lerp(1.05, 1.42, reach), 0.24], pole: [1, -0.5, 0] }], head: { yaw: 0.35 * reach }, face: { smile: 0.8 } };
  const crowd: Soul[] = [{ x: -1.28, z: 0.35, yaw: 0.75, robe: "#4A5A8C", hat: "cap", hc: "#5B5048" }, { x: -0.98, z: 0.72, yaw: 0.7, s: 0.92, robe: "#8C5A7A", hat: "scarf", hc: "#E9DDEE" }, { x: -0.7, z: 0.2, yaw: 0.6, s: 1.05, robe: "#5F6B52", hat: "fur", hc: "#3B3036" }, { x: -0.62, z: 0.78, yaw: 0.8, s: 0.66, robe: "#E3A33C", hat: "bob", hc: "#6B3A2E" }];
  return (
    <>
      <Studio view={cam} at={[0, 0.8, -0.2]} area={2.4} floor={false} bg="#C9DDF0" light={2.3} ambient={0.85} shade={0.75} keyDir={[2.4, 4.4, 5]}>
        <SkyWall stops={DAWN} at={[0, 2.6, -4]} w={14} /><Ararat at={[1.1, -0.1, -3.8]} s={0.052} />
        <RBox at={[0, -0.06, 5]} size={[12, 0.12, 18]} r={0.01} mat={clay("#D8E3F3", { rough: 0.95 })} />{[[-2.2, 1.1], [2.2, 1.3], [0.9, 0.8]].map(([x, r], i) => <Ball key={i} at={[x, -0.08, -1.9]} r={[r, 0.24, 0.5]} mat={clay("#E9F0FA", { rough: 0.95 })} />)}
        <Church at={[-0.62, 0, -1.15]} s={1.36} yaw={0.26} snow lit={0.9} /><Fir at={[-1.72, 0, -0.9]} s={1.1} /><Fir at={[0.55, 0, -1.7]} s={1.0} /><Fir at={[1.75, 0, -1.3]} s={1.25} />
        <Souls list={crowd} t={t} hop={sw > 0.6 ? 0.045 : 0} />
        <Who at={[0.06, 0, 0.22]} scale={0.8} yaw={0.12} look={VEGH} pose={pose} eyes={{ yaw: 0.35 * reach }} hands={[{ i: 0, dir: [0.4, 0.3, 0.8], up: [-0.5, 0.2, 0.7], pose: "flat" }, { i: 1, dir: [0.5, 0.5, 0.6], up: [0.4, 0.4, -0.7], pose: reach > 0.4 ? "open" : "flat" }]} onHead={<><Beard c="#3A2C28" L={0.06} /><Hood c="#322E3F" point /></>}><Robe c="#3B3749" /><Seg a={[0, 1.2, 0.155]} b={[0, 0.96, 0.2]} r={0.006} mat={metal(GOLD)} /><Gem at={[0, 0.93, 0.215]} /></Who>
        <Built g={build("ly-stand", () => [stick([-0.28, 0, 0.08], [-0.2, 1.9, -0.05], 0.03, 0.026, "#8A6243"), stick([0.28, 0, 0.08], [0.2, 1.9, -0.05], 0.03, 0.026, "#8A6243"), { g: BX(0.86, 0.06, 0.1, 0.02), c: "#8A6243", at: [0, 1.74, 0] }, { g: BX(1.0, 0.05, 0.22, 0.02), c: "#F4F8FF", at: [0, 1.8, 0] }])} at={[0.82, 0, -0.02]} rot={[0, -0.16, 0]} />
        <Turn at={[0.8, 1.26, 0.09]} rot={[0, -0.16, 0]} k={sw} s={0.76}><Page n={sw > 0.5 ? "1923" : "1922"} month="օրացույց" foot={sw > 0.5 ? "նոր" : "հին"} band={sw > 0.5 ? NEW : OLD} rings s={0.76} /></Turn>
        {/* the error packs its things: from now on it lives with the old calendar */}
        <Guy at={[lerp(0.62, 1.75, out), 0, 0.72]} s={0.72} yaw={lerp(-0.1, 0.75, smooth((t - T.y1923 - 0.35) / 0.3))} t={t} mood={sad ? "sad" : "sly"} look={sad ? [0.5, -0.5] : [0.2, 0.9]} walk={out > 0 && out < 1 ? t : 0} hands={[null, sad ? [0.27, 0.12, 0.13] : null]}>
          {sad ? <group rotation={[0, 0, 0]}><Seg a={[0.34, 0.02, 0.12]} b={[-0.42, 0.42, -0.14]} r={0.013} mat={clay("#8A6243")} /><Ball at={[-0.42, 0.32, -0.14]} r={[0.13, 0.12, 0.12]} mat={clay(OLD, { rough: 0.95 })} /><Ball at={[-0.42, 0.43, -0.14]} r={[0.045, 0.045, 0.045]} mat={clay(OLD, { rough: 0.95 })} /></group> : null}
        </Guy>
        <Flakes t={t} box={[[-1.9, 0, -1.4], [1.9, 2.9, 1.1]]} n={80} r={0.016} v={0.38} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.jerusalem.start + 0.3)} size={54}>Հայաստան</Tag>
    </>
  );
};

// ================================================================ there: a court of warm stone; nobody turned the page
const arcade = () => build("ly-arcade", () => {
  const o: Part[] = [], c = "#C99F68";
  for (let k = 0; k < 5; k++) { const x = -2.0 + k * 1.0; o.push({ g: BX(0.26, 1.15, 0.3, 0.02), c: "#E9D2A2", at: [x, 0.57, 0] }, { g: BX(0.34, 0.08, 0.36, 0.01), c: "#F6E7C4", at: [x, 1.15, 0] }); if (k < 4) for (let i = 0; i <= 10; i++) { const a = Math.PI * (i / 10); o.push({ g: BX(0.13, 0.17, 0.3), c: i % 2 ? "#F1DDB2" : "#D9BA84", at: [x + 0.5 + 0.44 * Math.cos(a), 1.2 + 0.44 * Math.sin(a), 0], rot: [0, 0, a - Math.PI / 2] }); } }
  o.push({ g: BX(4.6, 0.62, 0.3), c, at: [0, 1.98, 0] }, { g: BX(4.7, 0.08, 0.4, 0.02), c: "#F6E7C4", at: [0, 2.3, 0] });
  for (let i = 0; i < 26; i++) o.push({ g: BX(0.26, 0.12, 0.02, 0.006), c: hexMix(c, i % 2 ? "#E9CB96" : "#A67F4C", 0.4), at: [-2.05 + (i % 13) * 0.34 + (i > 12 ? 0.16 : 0), i > 12 ? 2.14 : 1.86, 0.15] });
  for (let i = 0; i < 9; i++) o.push({ g: BX(0.2, 0.16, 0.3, 0.02), c: "#E9D2A2", at: [-2.0 + i * 0.5, 2.42, 0] });
  return o;
});
const Lantern: React.FC<{ at: V3; t: number }> = ({ at, t }) => <group position={at}><Seg a={[0, 0.1, 0]} b={[0, 0.42, 0]} r={0.006} mat={metal("#8A6A3F")} /><Built g={build("ly-lant", () => [{ g: CY(0.09, 0.06, 6, 0.02), c: "#7A5A34", at: [0, 0.1, 0] }, { g: CY(0.08, 0.02, 6), c: "#7A5A34", at: [0, -0.11, 0] }, ...Array.from({ length: 6 }, (_, i): Part => { const a = (i / 6) * Math.PI * 2; return { g: BX(0.01, 0.18, 0.01), c: "#7A5A34", at: [0.072 * Math.cos(a), 0, 0.072 * Math.sin(a)] }; })])} /><Flames pts={[[0, -0.05, 0]]} t={t} s={1.5} glow={0.24} /></group>;
const Court: React.FC<{ t: number; later?: boolean; church?: V3; children?: React.ReactNode }> = ({ t, later, church = [0.62, 0, -1.15], children }) => (
  <group>
    <SkyWall stops={later ? LATER : DUSK} stars={later ? 60 : 0} at={[0, 2.8, -4.4]} w={14} h={8} />
    <RBox at={[0, -0.06, 4.75]} size={[12, 0.12, 18.5]} r={0.01} mat={clay("#D9B67E", { rough: 0.9 })} />
    <Built shadow={false} g={build("ly-pave", () => Array.from({ length: 84 }, (_, i): Part => { const r = Math.floor(i / 12); return { g: BX(0.36, 0.02, 0.27, 0.008), c: hexMix("#D9B67E", i % 3 ? "#EBD0A0" : "#C39C63", 0.7), at: [-2.1 + (i % 12) * 0.38 + (r % 2 ? 0.19 : 0), 0.0, -0.95 + r * 0.29] }; }))} />
    <Built g={arcade()} at={[0, 0, -2.0]} /><RBox at={[0, 0.9, -2.35]} size={[4.6, 1.8, 0.1]} r={0.01} mat={clay("#7A5240", { rough: 0.95 })} />
    <Church at={church} s={1.36} yaw={church[0] > 0 ? -0.26 : 0.26} there lit={1} />
    <Cypress at={[-1.75, 0, -1.4]} s={1.55} /><Cypress at={[1.72, 0, -1.55]} s={1.4} />
    {[-1.5, -0.5].map((x) => <Lantern key={x} at={[x, 1.22, -1.95]} t={t + x} />)}
    <pointLight position={[church[0], 0.6, 0]} intensity={1.0} distance={2.6} color="#FFC070" />
    {children}
  </group>
);
const EVE = { light: 2.0, ambient: 0.78, shade: 0.75, keyDir: [-2.4, 3.6, 4.6] as V3, keyColor: "#FFDDB0" };
const There: React.FC<ShotP> = ({ t, T }) => {
  const u = (t - T.stayed + 0.35) / (T.there - T.stayed + 0.1), cam = shotAt(t, [{ at: 0, c: [0.06, 1.0, 0], h: 2.5, yaw: 0.24, pitch: 0.09 }, { at: T.stayed - 0.35, dur: 3.4, c: [0.0, 0.98, 0], h: 2.16, yaw: -0.04 }]);
  const line: Soul[] = Array.from({ length: 6 }, (_, i) => ({ x: lerp(-0.6, 0.35, u) - 1.35 + i * 0.44, z: 0.62 - 0.05 * i, yaw: 0.85, s: 0.98 + 0.05 * (i % 2), y: 0.018 * Math.abs(Math.sin(t * 6 + i * 1.6)), robe: "#3B3749", hat: "hood" as Hat, hc: "#322E3F" }));
  return (
    <>
      <Studio view={cam} at={[0, 0.8, -0.2]} area={2.4} floor={false} bg="#E8835E" {...EVE}>
        <Court t={t}><Souls list={line} t={t} glow={0.17} />
          <Built g={build("ly-post", () => [{ g: BX(0.09, 1.7, 0.09, 0.02), c: "#8A6243", at: [0, 0.85, 0] }, { g: BX(0.62, 0.07, 0.1, 0.02), c: "#8A6243", at: [0, 1.66, 0.01] }])} at={[-0.92, 0.12, -0.42]} />
          <group position={[-0.92, 1.38, -0.34]} rotation={[0.05 * Math.sin(t * 1.4), 0.12, 0]}><Page n="հին" month="օրացույց" band={OLD} rings s={0.7 * (1 + 0.14 * bump(t, T.old - 0.05, 0.5))} /></group>
          {/* the lodger has moved in */}
          <Guy at={[-0.93, 1.81, -0.4]} s={0.46} t={t} yaw={0.15} sit mood={t > T.old - 0.1 ? "glad" : "calm"} look={[0.7, -0.4]} hands={t > T.old - 0.1 ? [null, null] : [[-0.24, -0.23, 0.12], [0.24, -0.23, 0.12]]} />
        </Court>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.stayed)} size={52} bg="#FFE3B8">Երուսաղեմ՝ հին օրացույցով</Tag>
    </>
  );
};
const InsideThere: React.FC<ShotP> = ({ t, T }) => {
  const f = smooth((t - T.n6 + 0.28) / 0.4), cam = shotAt(t, [{ at: 0, c: [0.2, 1.36, -1.1], h: 2.55, yaw: 0.34, pitch: 0.05 }, { at: T.there - 0.25, dur: 2.9, c: [0.02, 1.38, -1.1], h: 2.22, yaw: 0.16 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, -0.9]} area={2.8} floor={false} {...DIM}>
        <Nave t={t} there={1} w="gold" up={smooth((t - T.n6 + 0.3) / 0.7)}><Turn at={[-1.27, 1.34, -1.82]} rot={[0, 0.2, 0]} k={f} s={0.66}><Page n={f > 0.5 ? "6" : "5"} month="հունվար" foot="հին" band={OLD} rings s={0.66 * (1 + 0.1 * bump(t, T.n6, 0.5))} /></Turn></Nave>
      </Studio>
      <Tag x={540} y={236} on={1} size={52} bg="#FFE3B8">Երուսաղեմ՝ հին օրացույցով</Tag>
    </>
  );
};
// one wall, one day: the old page says 6, the guest's phone says 19
const Phone: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.ours + 0.45) / 0.45), on = pop(t, T.ours - 0.05), laugh = smooth((t - T.n19 - 0.55) / 0.35), look = Math.sin((t - T.ours) * 3.4);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.24, 0], h: 2.02, yaw: -0.12, pitch: 0.04 }, { at: T.simply - 0.25, dur: 2.2, c: [0.0, 1.28, 0], h: 1.8, yaw: 0.04 }, { at: T.n19 - 0.2, dur: 1.5, c: [0.03, 1.34, 0.05], h: 1.66, yaw: 0.0 }]);
  const hero: ToyPose = { arms: [{ to: [lerp(-0.2, -0.3, up), lerp(0.98, 1.37, up), lerp(0.2, 0.32, up)], pole: [-1, -0.5, 0.1] }, { to: [lerp(0.24, 0.24, laugh), lerp(0.95, 1.02, laugh), 0.24], pole: [1, -0.5, -0.2] }], head: { yaw: -0.35 * (1 - laugh) - 0.1, roll: -0.06, pitch: -0.12 * laugh }, face: { smile: lerp(0.2, 1, laugh), brow: 0.7 * (1 - laugh), blush: 0.6 } };
  const monk: ToyPose = { arms: [{ to: [-0.14, 1.0, 0.28], pole: [-1, -0.5, 0] }, { to: [lerp(0.14, 0.26, 1 - laugh), lerp(1.0, 1.2, 1 - laugh), 0.3], pole: [1, -0.6, 0] }], head: { yaw: 0.35 * (1 - laugh) + 0.1, roll: 0.06, pitch: -0.1 * laugh }, face: { smile: lerp(0.3, 1, laugh), brow: 0.6 * (1 - laugh), blush: 0.5 } };
  const pc = palm(hero, 0, [0, 1, 0.2], 0.06);
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0]} area={1.8} floor={false} bg="#E3C48F" light={2.4} ambient={0.85} shade={0.8} keyDir={[2.2, 3.8, 5]} keyColor="#FFEBCB">
        <RBox at={[0, 1.8, -0.75]} size={[8, 5, 0.1]} r={0.01} mat={clay("#DDBF8A", { rough: 0.95 })} /><RBox at={[0, -0.05, 6]} size={[8, 0.1, 16]} mat={clay("#C9A46C", { rough: 0.9 })} />
        <Built g={build("ly-ashlar", () => Array.from({ length: 70 }, (_, i): Part => { const r = Math.floor(i / 7); return { g: BX(0.58, 0.27, 0.05, 0.02), c: hexMix("#DDBF8A", i % 3 === 0 ? "#C9A46C" : i % 3 === 1 ? "#F0DAAE" : "#D9B57C", 0.6), at: [-1.86 + (i % 7) * 0.62 + (r % 2 ? 0.3 : 0), 0.16 + r * 0.31, -0.7] }; }))} />
        <Lantern at={[1.02, 2.1, -0.4]} t={t} /><Lantern at={[-1.08, 2.1, -0.4]} t={t + 1} />
        <group position={[-0.1, 1.84, -0.62]} rotation={[0.03 * Math.sin(t * 1.5), 0, 0]}><Page n="6" month="հունվար" foot="հին" band={OLD} rings s={0.62} /></group>
        <Who at={[-0.62, 0, 0]} yaw={0.14} look={{ ...VEGH, style: "bald" }} pose={monk} eyes={{ yaw: laugh > 0.4 ? 0.1 : 0.45 + 0.1 * look, pitch: laugh > 0.4 ? 0 : -0.05, open: 1 - 0.45 * laugh }} hands={[{ i: 0, dir: [0.4, 0.2, 0.9], up: [-0.5, 0.6, 0.4], pose: "flat" }, { i: 1, dir: [0.5, 0.6, 0.6], up: [-0.3, -0.8, 0.5], pose: "open" }]} onHead={<><Beard c="#3A2C28" L={0.05} /><Hood c="#322E3F" point /></>}><Robe c="#3B3749" /><Seg a={[0, 1.2, 0.155]} b={[0, 0.96, 0.2]} r={0.006} mat={metal(GOLD)} /><Gem at={[0, 0.93, 0.215]} /></Who>
        <Who at={[0.72, 0, 0]} yaw={-0.12} look={{ hair: "#4A3428" }} pose={hero} eyes={{ yaw: laugh > 0.4 ? -0.1 : -0.45 + 0.1 * look, pitch: laugh > 0.4 ? 0 : -0.02, open: 1 - 0.45 * laugh }} hands={[{ i: 0, dir: [0.05, 1, 0.2], up: [-0.1, 0.2, -1], pose: "open" }, fist(1)]} onTorso={<Scarf c="#F2A541" />}>
          <group position={[pc[0] - 0.02, pc[1] + 0.12, pc[2] + 0.05]} rotation={[lerp(-0.9, -0.05, up), 0.12, 0.05]}><RBox at={[0, 0, 0]} size={[0.33, 0.52, 0.03]} r={0.014} mat={gloss("#26232E")} /><RBox at={[0, 0, 0.012]} size={[0.3, 0.48, 0.014]} r={0.006} mat={clay("#EAF6F3", { emissive: "#EAF6F3", glow: 0.35 })} /><group position={[0, 0.005, 0.052]}><Page n="19" month="հունվար" foot="մեր" band={NEW} s={0.285 * on} /></group></group>
        </Who>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n19 - 0.05)} size={66} bg="#FFD43B">նույն օրն է</Tag>
    </>
  );
};

// ================================================================ the watchmaker's bench: 674 red seconds and 26 green ones, one bead a second
const heap = (n: number, r: number): V3[] => once(`ly-heap${n}`, () => {
  const d = 2 * r, dy = d * 0.8; let best: V3[] = [];
  for (let R = d; best.length < n; R += r * 0.25) { best = []; const hgt = R * 0.62; for (let k = 0; k * dy < hgt; k++) { const Rk = R * (1 - (k * dy) / hgt); for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) { const x = (i + (j % 2 ? 0.5 : 0) + (k % 2 ? 0.25 : 0)) * d, z = j * d * 0.87 + (k % 2 ? 0.3 * d : 0); if (Math.hypot(x, z) <= Rk) best.push([x, r + k * dy, z]); } } }
  const s = best.map((p) => ({ p, k: p[1] * 100 + Math.hypot(p[0], p[2]) })).sort((a, b) => a.k - b.k).slice(0, n);
  return s.map(({ p }, i) => [p[0] + r * 0.25 * (random(`hx${i}`) - 0.5), p[1], p[2] + r * 0.25 * (random(`hz${i}`) - 0.5)] as V3);
});
const dials = () => build("ly-dials", () => [[-1.35, 2.0, 0.2, "#8A5F3F"], [-0.86, 2.36, 0.15, "#4E6E8C"], [-0.8, 1.86, 0.12, "#C9803A"], [0.86, 2.3, 0.17, "#7A5236"], [1.3, 1.92, 0.21, "#5F7A6A"], [0.82, 1.86, 0.11, "#8E6A8A"], [-1.42, 1.45, 0.13, "#7A5236"], [1.4, 1.42, 0.12, "#C9803A"]].flatMap(([x, y, r, c], k): Part[] => { const X = x as number, Y = y as number, R = r as number; return [{ g: new THREE.CylinderGeometry(R * 1.16, R * 1.16, 0.07, 36).rotateX(Math.PI / 2), c: c as string, at: [X, Y, 0] }, { g: new THREE.CylinderGeometry(R, R, 0.074, 36).rotateX(Math.PI / 2), c: "#FFFBF0", at: [X, Y, 0.004] }, ...Array.from({ length: 12 }, (_, i): Part => { const a = (i / 12) * Math.PI * 2; return { g: BX(0.008, 0.02, 0.01), c: INK, at: [X + 0.85 * R * Math.sin(a), Y + 0.85 * R * Math.cos(a), 0.044], rot: [0, 0, -a] }; }), ...([[0.5, k * 1.3], [0.74, k * 2.1 + 1]] as const).map(([L, a]): Part => ({ g: BX(0.014, L * R, 0.012), c: INK, at: [X + 0.5 * L * R * Math.sin(a), Y + 0.5 * L * R * Math.cos(a), 0.048], rot: [0, 0, -a] }))]; }));
const Bench: React.FC<ShotP> = ({ t, T }) => {
  const a = pop(t, T.s26 - 0.25), look2 = smooth((t - T.s26 + 0.5) / 0.4), Y = 0.74, big = heap(674, 0.021), small = heap(26, 0.021);
  const cam = shotAt(t, [{ at: 0, c: [-0.04, 1.12, 0.1], h: 1.8, yaw: -0.2, pitch: 0.14 }, { at: T.future.start, dur: 3.2, c: [0, 1.1, 0.1], h: 1.62, yaw: 0.04 }, { at: T.s26 - 0.5, dur: 1.6, c: [0.08, 1.06, 0.1], h: 1.5, yaw: 0.12 }]);
  const pose: ToyPose = { lean: 0.16, hip: -0.05, arms: [{ to: [-0.3, 0.86, 0.36], pole: [-1, -0.2, 0] }, { to: [0.3, 0.86, 0.38], pole: [1, -0.2, 0] }], head: { yaw: lerp(-0.4, 0.42, look2), pitch: 0.12 }, face: { smile: lerp(-0.2, 0.9, look2), brow: 0.5 } };
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={1.7} floor={false} bg="#3E5A66" light={2.4} ambient={0.78} shade={0.82} keyDir={[2.4, 4.0, 4.6]} keyColor="#FFEBCB">
        <RBox at={[0, 1.9, -1.0]} size={[7, 5, 0.1]} r={0.01} mat={clay("#6F93A0", { rough: 0.95 })} /><Built g={build("ly-panel", () => Array.from({ length: 18 }, (_, i): Part => ({ g: BX(0.02, 5, 0.02), c: "#5F8290", at: [-2.5 + i * 0.3, 1.9, -0.945] })))} />
        <Built g={dials()} at={[0, 0, -0.9]} />
        <Built g={build("ly-bench", () => [{ g: BX(3.4, 0.08, 1.05, 0.015), c: "#A9764C", at: [0, 0.7, 0.12] }, { g: BX(3.2, 0.62, 0.06), c: "#8A5D3B", at: [0, 0.35, 0.5] }, ...[-0.95, 0, 0.95].flatMap((x): Part[] => [{ g: BX(0.84, 0.26, 0.03, 0.01), c: "#9A6B45", at: [x, 0.5, 0.535] }, { g: SP(0.03), c: GOLD, at: [x, 0.5, 0.56] }]), ...Array.from({ length: 5 }, (_, i): Part => ({ g: CY(0.05 + 0.02 * (i % 2), 0.012, 14), c: i % 2 ? "#D2A64C" : "#B9C0C9", at: [0.92 + 0.11 * (i % 3), 0.747, 0.0 + 0.13 * (i % 2)] }))])} />
        <Who at={[0.1, 0, -0.52]} look={{ top: "#F4EBDD", legs: "#4A5578", hair: "#DCD6D0", style: "short", logo: false }} pose={pose} eyes={{ yaw: lerp(-0.3, 0.3, look2), pitch: -0.35 }} hands={[{ i: 0, dir: [-0.2, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [0.1, 0, 1], up: [0, 1, 0], pose: "flat" }]}
          onHead={<><Beard c="#DCD6D0" L={0.0} /><mesh position={[0.082, 0.034, 0.235]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#3B3642", { side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.066, 0.05, 0.08, 28, 1, true]} /></mesh><mesh position={[0, 0.06, 0]} rotation={[1.45, 0, 0]} material={clay("#3B3642")}><torusGeometry args={[0.212, 0.008, 8, 44]} /></mesh></>} onTorso={<RBox at={[0, 0.24, 0.12]} size={[0.26, 0.34, 0.04]} r={0.015} mat={clay("#3F6B57", { rough: 0.9 })} />} />
        <group position={[-0.52, Y, 0.2]}><Swarm pts={big.map((p) => ({ p }))} r={0.021} mat={clay(ERR, { rough: 0.4, coat: 0.3 })} /></group>
        <group position={[0.33, Y, 0.34]} scale={clamp01(a)}><Swarm pts={small.map((p) => ({ p }))} r={0.021} mat={clay(NEW, { rough: 0.4, coat: 0.3 })} /></group>
        <Guy at={[-0.52, Y + 0.19, 0.12]} s={0.78} yaw={0.15} t={t} mood={t > T.s26 - 0.3 ? "sad" : "sly"} look={t > T.s26 - 0.3 ? [1, -0.4] : [0.3, 0.4]} />
        <Guy at={[0.62, Y, 0.2]} s={0.46 * Math.min(1, 0.7 + 0.3 * a)} yaw={-0.25} t={t} baby mood={t > T.s26 - 0.3 ? "glad" : "calm"} look={[-0.6, 0.6]} hop={t > T.s26 ? 0.05 * Math.abs(Math.sin(t * 6)) : 0} />
        <Lathe at={[1.12, Y, -0.22]} name="ly-lampb" pts={[[0, 0], [0.12, 0], [0.12, 0.02], [0.03, 0.04], [0.02, 0.45], [0, 0.45]]} mat={metal(GOLD)} /><Lathe at={[1.12, Y + 0.4, -0.22]} name="ly-lamps" pts={[[0.17, 0], [0.16, 0.06], [0.09, 0.17], [0.03, 0.19]]} mat={clay("#3F8F74", { rough: 0.4, coat: 0.5, side: THREE.DoubleSide })} /><Soft color="#FFD58A" pts={[{ p: [1.1, Y + 0.36, 0], r: 0.45, a: 0.35 }]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.perfect - 0.1)} size={52}>տարեկան սխալը</Tag>
      <Tag x={288} y={352} on={pop(t, T.future.start + 0.3)} size={46} bg="#FFE3B8">հին՝ 11 րոպե</Tag><Tag x={668} y={690} on={a} size={43} bg="#C8EBE2">նոր՝ մոտ 26 վայրկյան</Tag>
    </>
  );
};

// ================================================================ 2100: the old calendar adds one more; from 2101 it is the 20th
const skyline = () => build("ly-2100", () => { const o: Part[] = []; for (let i = 0; i < 13; i++) { const x = -3.0 + i * 0.5, h = 1.2 + 1.3 * random(`fh${i}`), w = 0.17 + 0.07 * random(`fw${i}`), z = -0.5 * (i % 2), c = ["#8FA0D8", "#B2A3DE", "#7FB4CC", "#C9B2E2"][i % 4]; o.push({ g: CY(w, h, 20, w * 0.72), c, at: [x, h / 2, z] }, { g: SP(1), c: "#E9E4F6", at: [x, h, z], s: [w * 0.78, w * 0.7, w * 0.78] }); for (let k = 1; k * 0.3 < h - 0.1; k++) o.push({ g: CY(w * 1.05, 0.035, 20), c: "#FFF1C4", at: [x, k * 0.3, z], s: [1 - 0.24 * ((k * 0.3) / h), 1, 1 - 0.24 * ((k * 0.3) / h)] }); if (i % 3 === 1) o.push({ g: CY(w * 2.2, 0.05, 24), c: "#EDEBFA", at: [x, h * 0.72, z] }); } return o; });
const Pod: React.FC<{ at: V3; yaw?: number; c: string; s?: number }> = ({ at, yaw = 0, c, s = 1 }) => <group position={at} rotation={[0, yaw, 0]} scale={s}><Ball at={[0, 0, 0]} r={[0.32, 0.12, 0.17]} mat={gloss(c)} /><Ball at={[0.02, 0.09, 0]} r={[0.16, 0.11, 0.12]} mat={clay("#CFEFFA", { rough: 0.08, coat: 1, env: 1.3 })} /><Soft color="#7FE3F2" pts={[{ p: [-0.36, 0, 0], r: 0.14, a: 0.7 }]} /></group>;
const Y2100: React.FC<ShotP> = ({ t, T }) => {
  const fly = smooth((t - T.more + 0.55) / 0.6), land = t > T.more + 0.03, sh = smooth((t - T.ifs - 0.1) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0.02, 0.98, 0], h: 2.35, yaw: 0.2, pitch: 0.08 }, { at: T.oldOne - 0.25, dur: 2.6, c: [0, 0.96, 0], h: 2.1, yaw: 0.0 }, { at: T.ifs, dur: 1.6, c: [-0.06, 0.94, 0], h: 1.98, yaw: -0.08 }]);
  const kid: ToyPose = { arms: [{ to: [-0.34, lerp(1.1, 1.0, sh), 0.24], pole: [-1, -0.6, 0] }, { to: [0.36, lerp(1.05, 1.0, sh), 0.24], pole: [1, -0.6, 0] }], head: { yaw: lerp(0.4, -0.5, fly), pitch: 0.05, roll: 0.1 * sh }, face: { smile: 0.3, brow: 0.9, open: land && !sh ? 0.5 : 0 } };
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.2} floor={false} bg="#8E6FC0" shade={0.75} light={2.4} ambient={0.85}>
        <SkyWall stops={LATER} stars={70} at={[0, 2.8, -4.6]} w={15} h={8} /><Built g={skyline()} at={[0, -0.1, -2.6]} mat={painted(0.5, { env: 0.8, coat: 0.3 })} />
        <RBox at={[0, -0.06, 4.75]} size={[12, 0.12, 18.5]} r={0.01} mat={clay("#B9A8DC", { rough: 0.5, coat: 0.3 })} /><Built shadow={false} g={build("ly-neon", () => Array.from({ length: 7 }, (_, i): Part => ({ g: BX(12, 0.012, 0.03), c: "#E6DDFA", at: [0, 0.004, -1.4 + i * 0.42] })))} />
        <Pod at={[lerp(-2.4, 1.9, ((t - T.oldOne + 1) * 0.24) % 1), 2.0, -1.6]} c="#F2A541" /><Pod at={[lerp(2.2, -2.2, ((t - T.oldOne + 2.2) * 0.2) % 1), 1.62, -1.3]} yaw={Math.PI} c="#5FBFD0" s={0.8} />
        {/* thirteen days so far, and one more */}
        <group position={[-0.72, 0, 0.15]}><RBox at={[0, 0.05, 0]} size={[0.72, 0.1, 0.6]} r={0.03} mat={clay("#F3EEFF", { rough: 0.5 })} />
          {Array.from({ length: 13 }, (_, i) => <RBox key={i} at={[0.01 * Math.sin(i * 4), 0.13 + i * 0.068, 0]} size={[0.5, 0.062, 0.4]} r={0.014} rot={[0, 0.05 * Math.sin(i * 7), 0]} mat={clay(i < 10 ? (i % 2 ? "#EF8078" : ERR) : i % 2 ? OLD : "#F3BE62", { rough: 0.6 })} />)}
          {land ? <RBox at={[0, 0.13 + 13 * 0.068 + 0.05 * bump(t, T.more + 0.03, 0.3), 0]} size={[0.5, 0.062, 0.4]} r={0.014} mat={clay("#FFC44D", { rough: 0.5, emissive: "#FFA92B", glow: r1(0.6 * (1 - smooth((t - T.more - 0.4) / 0.8))) })} /> : null}</group>
        {land ? null : <Page n="29" month="փետրվար" band={OLD} at={mix([0.72, 0.86 + 0.02 * Math.sin(t * 4), 0.72], [-0.72, 1.3, 0.2], fly).map((v, j) => (j === 1 ? v + 0.45 * Math.sin(Math.PI * fly) : v)) as V3} rot={[-1.4 * smooth((fly - 0.6) / 0.4), 0, 6.28 * fly]} s={0.5 * (1 - 0.1 * fly)} />}
        <group position={[0.2, 0, -0.25]}><Slabs y={2100} hot={0} /></group><group position={[0.2, 0.1, 0.14]} rotation={[-0.16, 0, 0]}><RBox at={[0, 0, 0]} size={[0.5, 0.22, 0.04]} r={0.02} mat={clay("#FFFFFF", { rough: 0.6 })} /><Words at={[0, 0, 0.0215]} h={0.2} max={0.46}>2100</Words></group>
        <Who at={[0.2, topOf(2100), -0.25]} scale={0.66} look={{ top: "#E9ECF7", legs: "#C9CFEA", hair: "#6B3A2E", style: "short", logo: false, shoes: "#5FBFD0" }} pose={kid} eyes={{ yaw: lerp(0.4, -0.5, fly), pitch: land ? 0 : 0.2 }} hands={[{ i: 0, dir: [-0.4, 0.3, 0.8], up: [0.2, -0.9, 0.3], pose: "open" }, { i: 1, dir: [0.4, 0.3, 0.8], up: [-0.2, -0.9, 0.3], pose: "open" }]} onHead={<><Ball at={[0, 0.02, 0]} r={0.31} mat={clay("#D9F1FA", { opacity: 0.22, rough: 0.03, coat: 1, env: 1.6 })} shadow={false} /><mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal("#C9CFEA")}><torusGeometry args={[0.2, 0.035, 12, 40]} /></mesh></>} onTorso={<><RBox at={[0, 0.28, 0.13]} size={[0.16, 0.12, 0.03]} r={0.012} mat={gloss("#5FBFD0")} /><Ball at={[0.04, 0.28, 0.148]} r={0.014} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.8 })} /></>} />
        <Guy at={[0.88, 0, 0.55]} s={0.86} yaw={-0.35} t={t} mood={land && !sh ? "glad" : "sly"} look={[-0.9, 0.4]} hop={land && !sh ? 0.05 * Math.abs(Math.sin(t * 7)) : 0} hands={land ? (sh ? [[-0.36, 0.04, 0.14], [0.36, 0.04, 0.14]] : [null, null]) : [[lerp(-0.16, -0.4, fly), 0.2, 0.2], [lerp(0.02, 0.3, fly), 0.2, 0.2]]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.more - 0.2) * (1 - ramp(t, T.ifs - 0.1, 0.2))} size={58} bg="#FFE3B8">հինը՝ + 1 օր</Tag><Tag x={540} y={236} on={pop(t, T.ifs + 0.1)} size={54}>եթե ոչինչ չփոխվի</Tag>
    </>
  );
};
const Y2101: React.FC<ShotP> = ({ t, T }) => {
  const f = smooth((t - T.n20 + 0.4) / 0.5), joy = t > T.n20, cam = shotAt(t, [{ at: 0, c: [0.0, 1.0, 0], h: 2.45, yaw: -0.2, pitch: 0.08 }, { at: T.y2101 - 0.3, dur: 3.8, c: [0.02, 0.98, 0], h: 2.12, yaw: 0.05 }]);
  const crowd: Soul[] = [{ x: -1.25, z: 0.42, yaw: 0.5, robe: "#C9CFEA", hat: "dome", hc: "#5FBFD0" }, { x: -0.9, z: 0.75, yaw: 0.4, s: 0.72, robe: "#F2A7C4", hat: "dome", hc: "#F2C230" }, { x: -0.52, z: 0.45, yaw: 0.25, s: 1.02, robe: "#3B3749", hat: "hood", hc: "#322E3F" }, { x: -0.1, z: 0.72, yaw: 0.2, s: 0.96, robe: "#A9E0D6", hat: "scarf", hc: "#F4F0FF" }, { x: 0.28, z: 0.42, yaw: 0.2, s: 0.7, robe: "#FFD98A", hat: "dome", hc: "#8A6FC2" }];
  return (
    <>
      <Studio view={cam} at={[0, 0.8, -0.2]} area={2.4} floor={false} bg="#8E6FC0" {...EVE}>
        <Court t={t} later church={[-0.6, 0, -1.15]}><Souls list={crowd} t={t} hop={joy ? 0.05 : 0} glow={0.17} />
          <Pod at={[lerp(2.4, -2.4, ((t - T.y2101 + 1) * 0.2) % 1), 2.55, -2.6]} yaw={Math.PI} c="#5FBFD0" s={0.8} />
          {/* a page that floats on two small engines */}
          <group position={[0.86, 1.32 + 0.025 * Math.sin(t * 2.2), 0.1]} rotation={[0, -0.16, 0]}><Turn at={[0, 0, 0]} k={f} s={0.84}><Page n={f > 0.5 ? "20" : "19"} month="հունվար" foot="2101" band={f > 0.5 ? ERR : NEW} s={0.84 * (1 + 0.1 * bump(t, T.n20, 0.5))} /></Turn>{[-0.36, 0.36].map((x) => <group key={x} position={[x, -0.52, 0]}><RBox at={[0, 0, 0]} size={[0.12, 0.09, 0.12]} r={0.03} mat={metal("#C9CFEA")} /><Soft color="#7FE3F2" pts={[{ p: [0, -0.1, 0], r: 0.12, a: 0.7 }]} /></group>)}</group>
          <Guy at={[0.92, 0, 0.66]} s={0.66} yaw={-0.3} t={t} mood={joy ? "glad" : "sly"} look={[-0.2, 1]} hop={joy ? 0.04 * Math.abs(Math.sin(t * 7)) : 0} />
        </Court>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.y2101 - 0.2)} size={54}>եթե ոչինչ չփոխվի</Tag>
    </>
  );
};

// ================================================================ the closing: 11 minutes push a whole feast from one church to the other
const feast = () => build("ly-feast", () => {
  const o: Part[] = [], P = (x: number, z: number, r: number, c = "#FFFFFF"): Part => ({ g: CY(r, 0.016, 24, r * 1.1), c, at: [x, 0.008, z] });
  // a whole fish, rice with raisins, greens, bread, fruit
  o.push({ ...P(0, 0.06, 0.25, "#F3F8FA"), s: [1, 1, 0.55] }, { g: SP(1), c: "#D98F6A", at: [0, 0.05, 0.06], s: [0.17, 0.045, 0.062] }, { g: CY(0.06, 0.09, 4, 0.004), c: "#C27650", at: [-0.2, 0.05, 0.06], rot: [0, 0, -Math.PI / 2], s: [1, 1, 0.35] }, { g: SP(0.012), c: INK, at: [0.125, 0.074, 0.1] }, { g: SP(1), c: "#F4D04A", at: [0.06, 0.03, 0.17], s: [0.032, 0.012, 0.032] }, { g: SP(1), c: "#F4D04A", at: [-0.05, 0.03, 0.17], s: [0.032, 0.012, 0.032] });
  for (let i = 0; i < 6; i++) o.push({ g: SP(1), c: "#5FA341", at: [-0.15 + i * 0.06, 0.026, -0.04], s: [0.04, 0.016, 0.024], rot: [0, i, 0] });
  o.push(P(-0.46, 0.02, 0.13), { g: SP(1), c: "#FFF6DC", at: [-0.46, 0.03, 0.02], s: [0.11, 0.075, 0.11] }); for (let i = 0; i < 9; i++) o.push({ g: SP(0.013), c: i % 3 ? "#7A3B2A" : "#E8A33C", at: [-0.46 + 0.07 * Math.cos(i * 2.4), 0.085 - 0.012 * (i % 3), 0.02 + 0.07 * Math.sin(i * 2.4)] });
  o.push(P(0.46, 0.02, 0.13)); for (let i = 0; i < 6; i++) o.push({ g: SP(0.045), c: i % 2 ? "#C2354A" : "#F2A25C", at: [0.46 + (i < 5 ? 0.065 * Math.cos(i * 1.26) : 0), 0.05 + (i === 5 ? 0.06 : 0), 0.02 + (i < 5 ? 0.065 * Math.sin(i * 1.26) : 0)] });
  for (const q of [-1, 1]) o.push({ g: CY(0.03, 0.005, 14), c: "#E4EEF2", at: [q * 0.28, 0.004, -0.16] }, { g: CY(0.006, 0.06, 8), c: "#E4EEF2", at: [q * 0.28, 0.034, -0.16] }, { g: CY(0.02, 0.07, 14, 0.035), c: "#8E2F4A", at: [q * 0.28, 0.1, -0.16] });
  o.push({ g: BX(0.26, 0.05, 0.14, 0.024), c: "#D9954C", at: [0.24, 0.03, 0.2], rot: [0, 0.3, 0] }, { g: CY(0.035, 0.05, 14), c: GOLD, at: [0, 0.025, -0.14] });
  return o;
});
const Push: React.FC<ShotP> = ({ t, T }) => {
  const t0 = T.close.start + 0.55, t1 = T.moves + 0.1, w = clamp01((t - t0) / (t1 - t0)), u = w * w * (3 - 2 * w) * 0.5 + w * 0.5, x = lerp(-1.42, 1.42, u), mv = w > 0 && w < 1, sh = mv ? 0.006 * Math.sin(t * 40) : 0, jolt = mv ? 0.04 * Math.sin(t * 6.5) : 0.1 * Math.exp(-3 * Math.max(0, t - t1)) * Math.sin((t - t1) * 16) * (t > t1 ? 1 : 0), day = Math.min(19, 6 + Math.round(13 * u));
  const cx = lerp(-1.42, 1.34, u), cam = shotAt(t, [{ at: 0, c: [cx - 0.2, 0.9, 0], h: 2.02, yaw: -0.12, pitch: 0.12 }, { at: T.close.start, dur: 5.5, c: [cx - 0.2, 0.96, 0], h: 2.2, yaw: 0.06 }]);
  const Sit = (p: { x: number; z: number; s: number; yaw: number; look: ToyLook; hat?: React.ReactNode; robe?: string; i: number; cup?: boolean }) => {
    const j = jolt * (1 + 0.2 * p.i), ps: ToyPose = { hip: -0.335, side: -j * 0.9, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [-0.24, 0.92 + 0.3 * (p.cup ? 1 : 0), 0.32], pole: [-1, -0.2, -0.2] }, { to: [0.24, 0.92, 0.32], pole: [1, -0.2, -0.2] }], head: { roll: j * 1.4, yaw: mv ? -0.3 * Math.cos(p.yaw) : 0.1 }, face: { smile: mv ? 0.3 : 1, brow: mv ? 0.9 : 0.3, open: mv ? 0.55 : 0, blush: 0.6 } };
    const h = palm(ps, 0, [0, 0.1, 1], 0.05);
    return <group position={[p.x, 0.12, p.z]}><Built g={build("ly-stool", () => [{ g: BX(0.36, 0.05, 0.34, 0.02), c: "#9A6B45", at: [0, 0.42, 0] }, { g: BX(0.36, 0.42, 0.04, 0.02), c: "#8A5F3F", at: [0, 0.66, -0.17] }, ...[-0.15, 0.15].flatMap((a) => [-0.14, 0.14].map((b): Part => ({ g: CY(0.02, 0.42, 8), c: "#8A5F3F", at: [a, 0.21, b] })))])} rot={[0, p.yaw, 0]} scale={p.s} />
      <Who yaw={p.yaw} scale={p.s} look={p.look} pose={ps} onHead={p.hat} eyes={{ yaw: mv ? -0.35 : 0 }} hands={[p.cup ? fist(0) : { i: 0, dir: [0.2, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.2, -0.1, 1], up: [0, 1, 0], pose: "flat" }]}>{p.cup ? <Built g={build("ly-cup", () => [{ g: CY(0.035, 0.006, 14), c: "#E4EEF2", at: [0, -0.05, 0] }, { g: CY(0.008, 0.08, 8), c: "#E4EEF2", at: [0, 0, 0] }, { g: CY(0.026, 0.09, 14, 0.044), c: "#8E2F4A", at: [0, 0.08, 0] }])} at={[h[0], h[1] + 0.04, h[2]]} /> : null}</Who></group>;
  };
  return (
    <Studio view={cam} at={[cx, 0.7, 0]} area={2.4} floor={false} bg="#26357A" {...LIT}>
      <Stage t={t} sep={1.55} wide={1.3} back={-1.7} />
      {/* the days on the ground, 6 to 19 */}
      {Array.from({ length: 14 }, (_, i) => { const px = -1.42 + (2.84 * i) / 13; return <group key={i} position={[px, 0.004, 0.86]} rotation={[-0.95, 0, 0]}><RBox at={[0, 0.03, 0]} size={[0.185, 0.2, 0.02]} r={0.01} mat={clay(6 + i === day ? "#FFD43B" : i === 0 || i === 13 ? "#FFFFFF" : ERR, { rough: 0.7 })} /><Words at={[0, 0.03, 0.0112]} h={0.15} max={0.16} color={6 + i === day || i === 0 || i === 13 ? "#2E2933" : "#FFFFFF"}>{String(6 + i)}</Words></group>; })}
      <group position={[x + sh, 0, -0.12]}>
        <RBox at={[0, 0.07, 0]} size={[1.9, 0.1, 1.16]} r={0.03} mat={clay("#9A6B45")} /><Built g={build("ly-rug2", () => [{ g: BX(1.78, 0.012, 1.06), c: "#7E3350", at: [0, 0.126, 0] }, { g: BX(1.68, 0.013, 0.96), c: "#E9D3A8", at: [0, 0.127, 0] }, { g: BX(1.6, 0.014, 0.88), c: "#3B5488", at: [0, 0.128, 0] }, ...Array.from({ length: 9 }, (_, i): Part => ({ g: BX(0.11, 0.015, 0.11), c: i % 2 ? "#E39A2B" : "#E9D3A8", at: [-0.68 + i * 0.17, 0.129, 0.37], rot: [0, Math.PI / 4, 0] }))])} />
        {[-0.7, 0.7].flatMap((a) => [-0.42, 0.52].map((b) => <mesh key={`${a}${b}`} position={[a, 0.045, b]} rotation={[Math.PI / 2, 0, 0]} material={clay("#5A3F2C")} castShadow><cylinderGeometry args={[0.06, 0.06, 0.08, 20]} /></mesh>))}
        <Sit x={-0.34} z={-0.3} s={0.62} yaw={0.06} look={GRAN} robe="#7C5AA6" hat={<Hood c="#D9CBE8" knot />} i={0} /><Sit x={0.36} z={-0.3} s={0.65} yaw={-0.06} look={GRANDPA} hat={<><Beard L={0.015} /><Cap3 c="#6B5A46" /></>} i={1} cup />
        <Sit x={-0.74} z={0.08} s={0.52} yaw={0.95} look={BOY} i={2} /><Sit x={0.76} z={0.08} s={0.52} yaw={-0.95} look={GIRL} i={3} />
        <group position={[0, 0.12, 0.14]} rotation={[0, 0, -jolt * 0.12]}><RBox at={[0, 0.47, 0]} size={[1.2, 0.035, 0.5]} r={0.014} mat={clay("#FFFDF6", { rough: 0.9 })} /><RBox at={[0, 0.36, 0.25]} size={[1.2, 0.22, 0.016]} r={0.006} mat={clay("#FFFDF6", { rough: 0.9 })} /><RBox at={[0, 0.285, 0.254]} size={[1.2, 0.03, 0.016]} r={0.005} mat={clay(OLD, { rough: 0.9 })} />{[-0.54, 0.54].map((a) => <RBox key={a} at={[a, 0.17, 0.18]} size={[0.05, 0.34, 0.05]} r={0.01} mat={clay("#8A5F3F")} />)}
          <Built g={feast()} at={[0, 0.49 + (mv ? 0.006 * Math.abs(Math.sin(t * 13)) : 0.05 * bump(t, t1, 0.35)), 0]} /><Candle at={[0.0, 0.535, -0.14]} h={0.26} s={1.2} t={t} glow={0.24} /></group>
        <Built g={build("ly-mast", () => [stick([0, 0.1, -0.52], [0, 1.7, -0.52], 0.028, 0.024, "#8A6243")])} /><group position={[0, 1.52, -0.46]} rotation={[0, 0, -jolt * 0.7]}><Page n={String(day)} month="հունվար" band={u > 0.97 ? ERR : NEW} rings s={0.56} /></group>
      </group>
      <Guy at={[x - 1.24, 0, 0.12]} s={0.92} t={t} mood={t > t1 + 0.15 ? "glad" : "push"} lean={mv ? -0.3 : t > t1 ? 0 : -0.16} walk={mv ? t : 0} look={[1, 0.1]} hop={t > t1 + 0.15 ? 0.05 * Math.abs(Math.sin((t - t1) * 7)) : 0} />
    </Studio>
  );
};

const HOOK = "Նույն տոնը՝|13 օր տարբերությամբ", CLOSE = "11 րոպեն տոն է|տեղից շարժել";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.same - 0.3, Inside], [T.gap - 0.4, Hook], [T.guilty - 0.2, Caught], [T.drift.start - 0.05, Orbit], [T.trifle - 0.25, Cell], [T.c16 - 0.25, Late], [T.jump.start - 0.05, Pope], [T.oct4 - 0.2, Bed], [T.dropped - 0.2, Shop], [T.rule.start - 0.05, Cell], [T.changed - 0.2, March], [T.now - 0.3, Ages], [T.t10 - 0.3, Sum], [T.jerusalem.start - 0.05, Switch], [T.stayed - 0.35, There], [T.there - 0.2, InsideThere], [T.simply - 0.2, Phone], [T.future.start - 0.05, Bench], [T.oldOne - 0.25, Y2100], [T.y2101 - 0.35, Y2101], [T.close.start - 0.05, Push], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.12)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1], back = shot === plan.length - 1;
  return (
    <>
      <Sh t={back ? Math.min(2.2, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.same ? <NTitle text={HOOK} on={1 - ramp(t, T.same - 0.6, 0.3)} /> : null}
      {t > T.tiny ? <NTitle text={CLOSE} on={ramp(t, T.feastC - 0.3, 0.4) * (1 - ramp(t, end, 0.25))} size={78} /> : null}
      {t > end + 0.3 ? <NTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.six, name: "pluck1" }, { t: T.nineteen, name: "pluck2" }, { t: T.gap, name: "swish" }, { t: T.guilty, name: "click" }, { t: T.whole + 0.2, name: "ding" }, { t: T.n15 - 0.05, name: "pop" }, { t: T.gone, name: "whoosh" },
    { t: T.rule.start + 0.52, name: "thud" }, { t: T.fourth, name: "pluck3" }, { t: T.not - 0.1, name: "swish" }, { t: T.t13, name: "chime" }, { t: T.y1923, name: "swish" }, { t: T.n19, name: "ding" }, { t: T.n20, name: "pluck4" }, { t: T.moves + 0.1, name: "thud" },
  ];
};
export const LEAP_YEARS: StudioDef = { id: "LeapYears3D", short: "leap_years", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "drift", "jump", "rule", "thirteen", "jerusalem", "future", "closing"], card: "over" };
