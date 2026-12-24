// birthday_paradox: 23 people, and more likely than not two share a birthday (03_shorts/birthday_paradox: script, PLAN.md, FACTS.md). 3D studio (DECISIONS #77, #81).
//   hook      a party of 23, a long cake: the icing is the probability, the white ribbon its half; two guests hold up the same page of the calendar
//   yourself  one thinks of oneself: 22 threads, no match, his 6% of the cake on a plate; to pass the half it takes a theatre of 253 seats, all taken
//   pairs     the 23 ride a big wheel at a night fair; the first throws 22 threads, the second 21 ... 253 threads: as many tries as with 253 people
//   enter     they come in one by one and mark their day on a wall of 365; the blue icing (all different) shrinks to 49%
//   grows     people one by one, pairs as a tower; a class of 30, then 50, then 70
//   football  32 squads of 23 on one pitch, 16 of them with a shared day; in one they are twins
//   honest    a ward with cradles for seven days, not equally many (a scheme); under the glass the pink edge moves from 50,7% to 51,0%
//   takeaway  the party again: everybody shows a page
// Colours: pink = a match, blue = all different so far / a pair not matched, yellow = you. Nobody wears these colours but the hero's hat.
// Every number is computed below (P, pairs), except Berresford's 1977 value and the World Cup tally (FACTS.md 11-13).
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, H, INKY, Lathe, RBox, Seg, Studio, Tag, W, clay, gloss, metal, screenOf, shotAt } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Page, Words, withFont } from "./parts/paint";
import { Person as Person0 } from "./parts/person";
import type { PersonP } from "./parts/person";
import { Folk } from "./parts/folk";
import type { Body } from "./parts/folk";
import { Soft } from "./parts/air";
import { crown, trunk } from "./parts/rail";
import { BX, Built, build, once, painted } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Table } from "./parts/things";
import { Peep } from "./parts/peep";
import RAW from "../data/birthday_paradox.json";

const HIT = "#EC5A92", FREE = "#3F8FD8", YOU = "#FFC93C", GREY = "#B4AEBB", INK = "#2E2933";

// ================================================================ the numbers
const YEAR = 365, N = 23;
const differ = (n: number) => { let p = 1; const k = Math.floor(n); for (let i = 0; i < k; i++) p *= (YEAR - i) / YEAR; return p * lerp(1, (YEAR - k) / YEAR, n - k); };
const match = (n: number) => 1 - differ(n);
const pairs = (n: number) => (n * (n - 1)) / 2;
const mine = (others: number) => 1 - Math.pow((YEAR - 1) / YEAR, others); // somebody among `others` was born on my day
const NEED = (() => { let k = 1; while (mine(k) <= 0.5) k++; return k; })(); // 253
const pct = (p: number, d = 0) => `${(100 * p).toFixed(d).replace(".", ",")}%`;
const group = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
const NY77 = 0.5101; // Berresford 1980, table 1: 23 people, New York State's births of 1977
// one draw of 23 birthdays: numpy.random.default_rng(509).integers(0, 365, 23), as in the old draft; the sixth and the seventh happen to share 17 August
const DRAW = [356, 137, 187, 345, 284, 228, 228, 233, 116, 350, 255, 62, 124, 42, 24, 77, 10, 63, 278, 273, 89, 163, 104];
const MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const SQUADS = 32, SHARED = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [2, 2], [3, 2], [1, 3], [3, 3], [0, 4], [1, 4], [0, 5], [2, 5], [1, 6], [2, 7]]; // [row, group]: the 16 squads of FACTS.md 11

const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };

const times = (S: Timeline) => ({
  gather: S.at("hook", "հավաքիր"), room: S.at("hook", "սենյակում"), prob: S.at("hook", "Հավանականությունը"), two: S.at("hook", "երկուսը"), sameD: S.at("hook", "նույն"), half: S.at("hook", "կեսից"), big: S.at("hook", "մեծ"),
  you: S.beat("yourself"), because: S.at("yourself", "որովհետև"), self: S.at("yourself", "քեզ"), here: S.at("yourself", "այստեղ"), born: S.at("yourself", "ծնվել"), myDay: S.at("yourself", "իմ"), chance: S.at("yourself", "Դրա"), small: S.at("yourself", "փոքր"), six: S.at("yourself", "6"), toHalf: S.at("yourself", "Որ"), need: S.at("yourself", "պետք"), n253: S.at("yourself", "253"), people: S.at("yourself", "մարդ"),
  pairs: S.beat("pairs"), notYou: S.at("pairs", "չէր"), enough: S.at("pairs", "Բավական"), any: S.at("pairs", "ցանկացած"), day: S.at("pairs", "օրը"), count: S.at("pairs", "Հաշվենք"), first: S.at("pairs", "առաջինը"), p22: S.at("pairs", "22"), second: S.at("pairs", "երկրորդը"), p21: S.at("pairs", "21"), soOn: S.at("pairs", "այսպես"), get: S.at("pairs", "Ստացվում"), p253: S.at("pairs", "253", 0), same: S.at("pairs", "Նույն"), tries: S.at("pairs", "փորձը"), only: S.at("pairs", "ընդամենը"), p23: S.at("pairs", "23"),
  enter: S.beat("enter"), people2: S.at("enter", "Մարդիկ"), noHit: S.at("enter", "Որ"), e2: S.at("enter", "երկրորդին"), of365: S.at("enter", "365"), f364: S.at("enter", "364"), e3: S.at("enter", "երրորդին"), f363: S.at("enter", "363"), e4: S.at("enter", "չորրորդին"), f362: S.at("enter", "362"), free: S.at("enter", "Ազատ"), fewer: S.at("enter", "պակասում"), fracs: S.at("enter", "կոտորակներն"), mult: S.at("enter", "բազմապատկելիս"), fast: S.at("enter", "արագ"), e23: S.at("enter", "23"), allDiff: S.at("enter", "տարբեր"), p49: S.at("enter", "49"), rest: S.at("enter", "մնացած"), p51: S.at("enter", "51"), name: S.at("enter", "ծննդյան"), para: S.at("enter", "պարադոքս"),
  grows: S.beat("grows"), one: S.at("grows", "մեկ"), zuyg: S.at("grows", "զույգերը"), much: S.at("grows", "շատ"), quick: S.at("grows", "արագ"), c30: S.at("grows", "30"), cls: S.at("grows", "դասարանում"), n435: S.at("grows", "435"), p71: S.at("grows", "71"), c50: S.at("grows", "50"), p97: S.at("grows", "97"), c70: S.at("grows", "70"), sure: S.at("grows", "անխուսափելի"),
  foot: S.beat("football"), really: S.at("football", "իրականո՞ւմ"), russia: S.at("football", "Ռուսաստանում"), cup: S.at("football", "աշխարհի"), t32: S.at("football", "32"), each: S.at("football", "ամեն"), f23: S.at("football", "23"), born2: S.at("football", "Նույն"), exact: S.at("football", "ուղիղ"), t16: S.at("football", "16"), halfT: S.at("football", "կեսում"), true2: S.at("football", "Ճիշտ"), twins: S.at("football", "երկվորյակ"), bros: S.at("football", "եղբայրներ"),
  honest: S.beat("honest"), all: S.at("honest", "բոլոր"), equal: S.at("honest", "հավասար"), real: S.at("honest", "Իրականում"), some: S.at("honest", "որոշ"), more: S.at("honest", "շատ"), but: S.at("honest", "բայց"), little: S.at("honest", "փոքր"), more2: S.at("honest", "ավելի", 1),
  take: S.beat("takeaway"), h23: S.at("takeaway", "23"), ask: S.at("takeaway", "հարցրու"), day2: S.at("takeaway", "օրը"), coin: S.at("takeaway", "Զուգադիպությունը"), many: S.at("takeaway", "զույգերը"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ life and places
let NOW = 0; // the time of the frame, set once by the scene: blinking and breathing follow it
const blink = (seed: number) => { const per = 2.9 + 1.7 * random(`bl${seed}`), k = (NOW + 7 * random(`bo${seed}`)) % per; return k < 0.15 ? Math.abs(k / 0.075 - 1) : 1; };
const Person: React.FC<PersonP> = (q) => { const f = q.pose.face ?? {}, e = f.eyes ?? 1, sd = (q.at?.[0] ?? 0) * 3.1 + 2; return <Person0 {...q} pose={{ ...q.pose, hip: (q.pose.hip ?? 0) + 0.0035 * Math.sin(NOW * 2.1 + sd), face: { ...f, eyes: e > 0.45 ? e * Math.max(0.06, blink(sd)) : e } }} />; };
const gradMat = (stops: [number, string][]) => once(`bd-gr|${JSON.stringify(stops)}`, () => { const c = document.createElement("canvas"); c.width = 4; c.height = 512; const g = c.getContext("2d") as CanvasRenderingContext2D, l = g.createLinearGradient(0, 0, 0, 512); for (const [k, q] of stops) l.addColorStop(k, q); g.fillStyle = l; g.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false, depthWrite: false }); });
const Backdrop: React.FC<{ c: [number, string][]; y?: number; h?: number; z?: number }> = ({ c, y = 1, h = 9, z = -14 }) => <mesh position={[0, y, z]} scale={[40, h, 1]} material={gradMat(c)} renderOrder={-20}><planeGeometry args={[1, 1]} /></mesh>;
const NIGHT: [number, string][] = [[0, "#141A48"], [0.35, "#27337C"], [0.65, "#5A56AE"], [0.85, "#A184C6"], [1, "#E0A9B8"]], DAY: [number, string][] = [[0, "#7FC4E8"], [0.45, "#BFE3F3"], [0.75, "#EAF5F4"], [1, "#FFF6E4"]];
const Hills: React.FC<{ z?: number }> = ({ z = -7 }) => <>{[[-4.2, 3.2], [0.4, 3.9], [4.4, 3.1]].map(([x, q], i) => <Ball key={i} at={[x, -q * 0.62, z - (i % 2)]} r={[q * 1.5, q, q]} mat={clay(["#9CC486", "#8FBA7A", "#A9CC92"][i], { rough: 1 })} shadow={false} />)}</>;
const Tree: React.FC<{ at: V3; s?: number; p?: boolean; c?: string }> = ({ at, s = 0.6, p: tall, c = "#6FA85A" }) => <group position={at} scale={s} rotation={[0, at[0] * 2, 0.012 * Math.sin(NOW * 1.4 + at[0])]}><mesh geometry={trunk()} material={clay("#8A5F3F", { rough: 0.9 })} castShadow /><mesh geometry={crown()} scale={tall ? [0.8, 1.12, 0.8] : [1, 1, 1]} material={clay(c, { rough: 0.9 })} castShadow receiveShadow /></group>;
const Plant: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="bd-pot" pts={[[0, 0], [0.12, 0], [0.165, 0.27], [0.18, 0.27], [0.18, 0.31], [0.15, 0.31], [0, 0.28]]} mat={clay("#D98C6A", { rough: 0.8 })} />{Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, lean = 0.2 + 0.075 * i, h = 0.42 - 0.012 * i, w = 0.02 * Math.sin(NOW * 1.3 + i); return <group key={i} position={[0, 0.27, 0]} rotation={[0, a, 0]}><group rotation={[lean + w, 0, 0]}><Seg a={[0, 0, 0]} b={[0, h, 0]} r={0.0085} mat={clay("#5C8F48")} /><Ball at={[0, h + 0.09, 0.012]} r={[0.085, 0.145, 0.012]} rot={[0.35, 0, 0]} mat={clay(["#5FA04A", "#7DB862", "#4F9048"][i % 3], { rough: 0.7 })} /></group></group>; })}</group>;
const paneGeo = () => once("bd-pane", () => { const g: number[] = [], q = (x: number, y: number) => [x + 0.32 * y, y, 0]; for (const [x, y] of [[0, 0], [0.36, 0], [0, 0.4], [0.36, 0.4]]) { const a = q(x, y), b = q(x + 0.32, y), c = q(x + 0.32, y + 0.36), d = q(x, y + 0.36); g.push(...a, ...b, ...c, ...a, ...c, ...d); } const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(g, 3)); return o; });
const Sunlight: React.FC<{ at: V3; s?: number; k?: number; flat?: boolean }> = ({ at, s = 1, k = 0.3, flat }) => <mesh position={at} rotation={flat ? [-Math.PI / 2, 0, 0] : [0, 0, 0]} scale={s} geometry={paneGeo()} material={once(`bd-pn${k}`, () => new THREE.MeshBasicMaterial({ color: "#FFF1CC", transparent: true, opacity: k, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }))} />;
// a string of bulbs from a to b, hanging `sag`; they twinkle
const Bulbs: React.FC<{ a: V3; b: V3; sag?: number; n?: number; r?: number; dark?: boolean }> = ({ a, b, sag = 0.2, n = 14, r = 0.026, dark }) => { const at = (u: number): V3 => { const q = mix3(a, b, u); return [q[0], q[1] - 4 * sag * u * (1 - u), q[2]]; }; return <><Threads list={Array.from({ length: 24 }, (_, i) => ({ a: at(i / 24), b: at((i + 1) / 24), c: dark ? "#4A4F8C" : "#FFFFFF", r: 0.004 }))} max={24} /><Many geo={once("bd-bulb", () => new THREE.SphereGeometry(1, 14, 10))} mat={once("bd-bulbm", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }))} shadow={false} items={Array.from({ length: n }, (_, i) => { const q = at((i + 0.5) / n), k = 0.8 + 0.2 * Math.sin(NOW * 3 + i * 2.1); return { m: mat4([q[0], q[1] - r, q[2]], [0, 0, 0], r * k), c: ["#FFE2A0", "#FFD27A", "#FFF1CC"][i % 3] }; })} /></>; };
const Gift: React.FC<{ at: V3; s?: number; c: string; rib?: string; yaw?: number }> = ({ at, s = 0.3, c, rib = "#FFF6E8", yaw = 0 }) => <group position={at} rotation={[0, yaw, 0]} scale={s}><RBox at={[0, 0.42, 0]} size={[1, 0.84, 1]} r={0.04} mat={clay(c, { rough: 0.6 })} /><RBox at={[0, 0.9, 0]} size={[1.08, 0.2, 1.08]} r={0.04} mat={clay(c, { rough: 0.55 })} /><RBox at={[0, 0.5, 0]} size={[0.18, 1.03, 1.1]} r={0.02} mat={gloss(rib)} /><RBox at={[0, 0.5, 0]} size={[1.1, 1.025, 0.18]} r={0.02} mat={gloss(rib)} />{[-1, 1].map((q) => <mesh key={q} position={[q * 0.17, 1.12, 0]} rotation={[0, 0, q * -0.5]} scale={[1, 0.7, 0.6]} material={gloss(rib)} castShadow><torusGeometry args={[0.16, 0.055, 12, 28]} /></mesh>)}</group>;

// ================================================================ the guests: up to a hundred people with faces in some fifteen draws
type Item = { m: THREE.Matrix4; c?: string };
const Many: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; items: Item[]; shadow?: boolean }> = ({ geo, mat, items, shadow = true }) => {
  const n = Math.max(1, items.length);
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; return m; }, [geo, mat, n]);
  const C = new THREE.Color(), Z = new THREE.Matrix4().makeScale(0, 0, 0), col = items.some((i) => i.c);
  for (let i = 0; i < n; i++) { mesh.setMatrixAt(i, items[i]?.m ?? Z); if (col) mesh.setColorAt(i, C.set(items[i]?.c ?? "#FFFFFF")); }
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  return <primitive object={mesh} />;
};
const fuse = (gs: THREE.BufferGeometry[]) => { const pos: number[] = [], nor: number[] = []; for (const g of gs) { const q = g.index ? g.toNonIndexed() : g; pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); } const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); return o; };
const ball = (x: number, y: number, z: number, rx: number, ry = rx, rz = rx, a = 20, b = 14) => new THREE.SphereGeometry(1, a, b).scale(rx, ry, rz).translate(x, y, z);
const caps = (r: number, L: number) => new THREE.CapsuleGeometry(r, L, 6, 14);
const HR = 0.235;
const onFace = (az: number, el: number, lift = 0): V3 => { const r = HR + lift; return [Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r * 1.03, Math.cos(az) * Math.cos(el) * r]; };
const G = {
  body: () => once("bd-body", () => new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0.4], [0.14, 0.41], [0.168, 0.5], [0.16, 0.75], [0.185, 0.98], [0.165, 1.12], [0.085, 1.2], [0, 1.21]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(22), 24).scale(1, 1, 0.82)),
  bust: () => once("bd-bust", () => new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0.78], [0.15, 0.79], [0.172, 0.86], [0.185, 0.98], [0.165, 1.12], [0.085, 1.2], [0, 1.21]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(18), 24).scale(1, 1, 0.82)),
  legs: () => once("bd-legs", () => fuse([-1, 1].flatMap((q) => [caps(0.066, 0.34).translate(q * 0.085, 0.28, 0), ball(q * 0.088, 0.045, 0.035, 0.066, 0.045, 0.1)]))),
  arm: () => once("bd-arm", () => caps(0.05, 0.34).translate(0, 0.17, 0)),
  hand: () => once("bd-hand", () => ball(0, 0.4, 0, 0.057)),
  head: () => once("bd-head", () => fuse([ball(0, 0, 0, HR, HR * 1.03, HR * 0.98, 30, 22), ball(-0.232, -0.01, 0, 0.034, 0.05, 0.04, 10, 8), ball(0.232, -0.01, 0, 0.034, 0.05, 0.04, 10, 8), ball(0, -0.025, 0.24, 0.026, 0.023, 0.025, 10, 8)])),
  eyes: () => once("bd-eyes", () => fuse([-1, 1].map((q) => { const p = onFace(q * 0.36, 0.1); return ball(p[0], p[1], p[2], 0.027, 0.038, 0.015, 12, 10); }))),
  shine: () => once("bd-shine", () => fuse([-1, 1].map((q) => { const p = onFace(q * 0.36, 0.1); return ball(p[0] + 0.009, p[1] + 0.014, p[2] + 0.0125, 0.0078, 0.0078, 0.005, 8, 6); }))),
  cheeks: () => once("bd-cheek", () => fuse([-1, 1].map((q) => { const p = onFace(q * 0.64, -0.2, -0.004); return ball(p[0], p[1], p[2], 0.04, 0.026, 0.02, 10, 8); }))),
  smile: () => once("bd-smile", () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.062, 0.017, -0.004), new THREE.Vector3(0, -0.04, 0.01), new THREE.Vector3(0.062, 0.017, -0.004)), 14, 0.0098, 7)),
  open: () => once("bd-open", () => ball(0, -0.004, 0, 0.044, 0.044, 0.014, 16, 12)),
  hat: () => once("bd-hat", () => fuse([new THREE.ConeGeometry(0.13, 0.27, 26).translate(0, 0.135, 0), ball(0, 0.28, 0, 0.034, 0.034, 0.034, 12, 10)])),
  cap: () => new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, 1.42).scale(HR * 1.065, HR * 1.09, HR * 1.05).rotateX(-0.44),
};
const HAIRG = [
  () => once("bd-h0", () => fuse([G.cap()])),
  () => once("bd-h1", () => fuse([G.cap(), ...[-1, 1].map((q) => caps(0.062, 0.2).translate(q * 0.2, -0.08, -0.03)), ball(0, -0.06, -0.12, 0.2, 0.2, 0.13)])),
  () => once("bd-h2", () => fuse([G.cap(), ball(0, 0.26, -0.09, 0.1), ball(-0.09, 0.2, 0.09, 0.09, 0.05, 0.08), ball(0.09, 0.2, 0.09, 0.09, 0.05, 0.08)])),
  () => once("bd-h3", () => fuse([G.cap(), ...Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, y = 0.98 - (i / 15) * 0.95, r = Math.sqrt(1 - y * y), z = r * Math.cos(a); return z > 0.55 && y < 0.6 ? ball(0, 0.2, 0, 0.05) : ball(r * Math.sin(a) * 0.225, y * 0.235, z * 0.22, 0.088, 0.088, 0.088, 12, 9); })])),
];
const HAIRC = ["#4A3428", "#2C2430", "#8A5A35", "#B98A4E", "#6B3A2E", "#3A2C2A", "#A8562F", "#8E8890"];
const SHIRT = ["#7FA95F", "#E2783A", "#8A6FC2", "#EFE6D6", "#5F6B80", "#A9B84E", "#4F7F63", "#C24B40", "#B39AD6", "#6E5A3E", "#7A4E9E"];
const SKIN = ["#F7CBA6", "#F2C097", "#FAD8BA", "#D9A376", "#F7CBA6", "#A87350", "#F3C6A0"];
const LEGC = ["#4A5578", "#4C4654", "#6A5A4A", "#3F4A5C"];
const HATC = ["#7FB069", "#E58A4E", "#8A6FC2", "#C65B4E", "#58B7A8"];
type Guest = { p: V3; id: number; s?: number; yaw?: number; hop?: number; up?: number; open?: number; frown?: boolean; turn?: number; nod?: number; lean?: number; hat?: number; shirt?: string; legs?: string; hair?: string; skin?: string; style?: number; front?: number };
const mat4 = (p: V3, r: V3 = [0, 0, 0], s: number | V3 = 1) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], "YXZ")), typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
const lookOf = (g: Guest) => ({ hair: g.hair ?? (g.id === 0 ? "#4A3428" : HAIRC[Math.floor(random(`bh${g.id}`) * 8)]), style: g.style ?? (g.id === 0 ? 3 : Math.floor(random(`bs${g.id}`) * 4)), shirt: g.shirt ?? (g.id === 0 ? INKY.teal : SHIRT[(g.id * 7) % 11]), skin: g.skin ?? (g.id === 0 ? "#F7CBA6" : SKIN[(g.id * 5) % 7]), legs: g.legs ?? LEGC[g.id % 4], hat: g.id === 0 ? YOU : HATC[g.id % 5] });
const HEADY = 1.42;
const headAt = (g: Guest, dy = 0): V3 => { const s = g.s ?? 1; return [g.p[0], g.p[1] + (g.hop ?? 0) + (HEADY + dy) * s, g.p[2]]; };
const Guests: React.FC<{ list: Guest[]; bust?: boolean }> = ({ list, bust }) => {
  const base = list.map((g) => mat4([g.p[0], g.p[1] + (g.hop ?? 0), g.p[2]], [g.lean ?? 0, g.yaw ?? 0, 0], Math.max(0.0001, g.s ?? 1))), L = list.map(lookOf);
  const heads = list.map((g, i) => base[i].clone().multiply(mat4([0, HEADY, 0.005], [g.nod ?? 0, g.turn ?? 0, 0])));
  const arms = list.flatMap((g, i) => [-1, 1].map((q) => { const u = clamp01(g.up ?? 0), f = g.front ?? 0, d = new THREE.Vector3(q * lerp(0.26, 0.42, u), lerp(-1, 1, u), lerp(0.12 + 0.9 * f, 0.2, u) + 0.95 * Math.sin(Math.PI * u)).normalize(), m = new THREE.Matrix4().compose(new THREE.Vector3(q * 0.172, 1.08, 0), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), new THREE.Vector3(1, 1, 1)); return { m: base[i].clone().multiply(m), i }; }));
  const white = clay("#FFFFFF", { rough: 0.75 }), skinM = clay("#FFFFFF", { rough: 0.55 }), ink = gloss("#2B2530"), hairM = clay("#FFFFFF", { rough: 0.8 });
  const mouth = (i: number, flip = 1) => heads[i].clone().multiply(mat4(onFace(0, -0.42, 0.003), [0.42, 0, 0], [1, flip, 1]));
  return (
    <>
      <Many geo={bust ? G.bust() : G.body()} mat={white} items={base.map((m, i) => ({ m, c: L[i].shirt }))} />
      {bust ? null : <Many geo={G.legs()} mat={white} items={base.map((m, i) => ({ m, c: L[i].legs }))} />}
      <Many geo={G.arm()} mat={white} items={arms.map((a) => ({ m: a.m, c: L[a.i].shirt }))} /><Many geo={G.hand()} mat={skinM} items={arms.map((a) => ({ m: a.m, c: L[a.i].skin }))} />
      <Many geo={G.head()} mat={skinM} items={heads.map((m, i) => ({ m, c: L[i].skin }))} />
      {[0, 1, 2, 3].map((k) => { const it = heads.map((m, i) => ({ m, c: L[i].hair, k: L[i].style })).filter((x) => x.k === k); return it.length ? <Many key={k} geo={HAIRG[k]()} mat={hairM} items={it} /> : null; })}
      <Many geo={G.eyes()} mat={ink} items={heads.map((m, i) => { const b = Math.max(0.08, blink(list[i].id + 11)); return { m: b > 0.99 ? m : m.clone().multiply(mat4([0, 0.024 * (1 - b), 0], [0, 0, 0], [1, b, 1])) }; })} shadow={false} /><Many geo={G.shine()} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} items={heads.map((m) => ({ m }))} shadow={false} />
      <Many geo={G.cheeks()} mat={clay("#F0907F", { opacity: 0.4 })} items={heads.map((m) => ({ m }))} shadow={false} />
      <Many geo={G.smile()} mat={ink} items={list.map((g, i) => ({ m: (g.open ?? 0) > 0.15 ? mat4([0, 0, 0], [0, 0, 0], 0.0001) : mouth(i, g.frown ? -1 : 1) }))} shadow={false} />
      <Many geo={G.open()} mat={gloss("#7A2230")} items={list.map((g, i) => ({ m: (g.open ?? 0) > 0.15 ? mouth(i).multiply(mat4([0, 0, 0], [0, 0, 0], [1, 0.35 + 0.75 * (g.open ?? 0), 1])) : mat4([0, 0, 0], [0, 0, 0], 0.0001) }))} shadow={false} />
      <Many geo={G.hat()} mat={white} items={heads.map((m, i) => ({ m: m.clone().multiply(mat4([0.03, 0.2, -0.01], [-0.12, 0, -0.14], Math.max(0.0001, list[i].hat ?? 0))), c: L[i].hat }))} />
    </>
  );
};

// ================================================================ threads: one instanced rod each
type Line = { a: V3; b: V3; k?: number; c: string; r?: number };
const rodG = () => once("bd-rod", () => new THREE.CylinderGeometry(1, 1, 1, 7).translate(0, 0.5, 0));
const Threads: React.FC<{ list: Line[]; max?: number; glow?: number; neon?: boolean }> = ({ list, max, glow = 0.35, neon }) => {
  const n = max ?? list.length, U = new THREE.Vector3(0, 1, 0);
  const items = Array.from({ length: n }, (_, i): Item => { const l = list[i]; if (!l) return { m: mat4([0, 0, 0], [0, 0, 0], 0.0001), c: "#FFFFFF" }; const A = new THREE.Vector3(...l.a), D = new THREE.Vector3(...l.b).sub(A), L = D.length() * clamp01(l.k ?? 1), r = l.r ?? 0.004; if (L < 1e-4) return { m: mat4([0, 0, 0], [0, 0, 0], 0.0001), c: l.c }; return { m: new THREE.Matrix4().compose(A, new THREE.Quaternion().setFromUnitVectors(U, D.normalize()), new THREE.Vector3(r, L, r)), c: l.c }; });
  return <Many geo={rodG()} mat={neon ? once("bd-neon", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false })) : clay("#FFFFFF", { rough: 0.5, emissive: "#FFFFFF", glow: glow * 0.1 })} items={items} shadow={false} />;
};
const allPairs = (n: number) => { const o: [number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) o.push([i, j]); return o; };
const PAIRS = allPairs(N);

// ================================================================ the cake: its icing is the probability, pink from the left; a little flag marks one half
const LongCake: React.FC<{ at?: V3; L?: number; p: number; t: number; candles?: number; lit?: number; flag?: boolean; glow?: number; s?: number; yaw?: number }> = ({ at = [0, 0, 0], L = 2, p: p0, t, candles = 0, lit = 1, flag = true, glow = 0, s = 1, yaw = 0 }) => {
  const p = clamp01(p0), x0 = -L / 2, n = Math.round(L * 22), top = 0.215, pinkM = gloss(HIT, { rough: 0.35, coat: 0.5, emissive: HIT, glow: Math.round(glow * 8) / 16 }), blueM = gloss(FREE, { rough: 0.35, coat: 0.5 });
  const ice = (a: number, b: number, m: THREE.Material) => b - a < 0.002 ? null : <mesh position={[(a + b) / 2, 0.198, 0]} scale={[b - a, 1, 1]} geometry={BX(1, 0.042, 0.335, 0)} material={m} castShadow receiveShadow />;
  const drips = Array.from({ length: n }, (_, i) => { const x = x0 + ((i + 0.5) / n) * L, d = 0.03 + 0.05 * random(`dr${i}`); return { m: mat4([x, 0.19 - d / 2, 0.163], [0, 0, 0], [1, 1, 1]).multiply(mat4([0, 0, 0], [0, 0, 0], [1, d / 0.05, 1])), c: x < x0 + p * L ? HIT : FREE }; });
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      <RBox at={[0, 0.008, 0]} size={[L + 0.14, 0.022, 0.44]} r={0.01} mat={gloss("#FFFFFF")} />
      <RBox at={[0, 0.062, 0]} size={[L, 0.09, 0.31]} r={0.015} mat={clay("#E2AE68", { rough: 0.95 })} /><RBox at={[0, 0.114, 0]} size={[L + 0.006, 0.024, 0.318]} r={0.01} mat={clay("#FFF6E2", { rough: 0.7 })} /><RBox at={[0, 0.152, 0]} size={[L, 0.06, 0.31]} r={0.012} mat={clay("#E2AE68", { rough: 0.95 })} />
      {p > 0.0005 ? ice(x0 - 0.01, p > 0.9995 ? -x0 + 0.01 : x0 + p * L, pinkM) : null}{p < 0.9995 ? ice(p > 0.0005 ? x0 + p * L : x0 - 0.01, -x0 + 0.01, blueM) : null}
      <Many geo={once("bd-drip", () => caps(0.0225, 0.03))} mat={clay("#FFFFFF", { rough: 0.35, coat: 0.5 })} items={drips} />
      <Many geo={once("bd-blob", () => fuse([ball(0, 0, 0, 0.028, 0.02, 0.028, 12, 9), ball(0, 0.02, 0, 0.017, 0.015, 0.017, 10, 8)]))} mat={clay("#FFFDF6", { rough: 0.6 })} items={Array.from({ length: Math.round(L * 11) }, (_, i) => ({ m: mat4([x0 + ((i + 0.5) / Math.round(L * 11)) * L, 0.228, 0.125]) }))} />
      {candles ? <><Many geo={once("bd-cand", () => new THREE.CylinderGeometry(0.0125, 0.0125, 0.13, 10).translate(0, 0.065, 0))} mat={clay("#FFFFFF", { rough: 0.5 })} items={Array.from({ length: candles }, (_, i) => ({ m: mat4([x0 + ((i + 0.5) / candles) * L, top, 0]), c: ["#FFF3D6", "#E58A4E", "#8FC48A"][i % 3] }))} />
        {lit > 0.02 ? <Many geo={once("bd-flame", () => ball(0, 0, 0, 0.0145, 0.03, 0.0145, 12, 10))} mat={clay("#FFD36B", { emissive: "#FFAE2B", glow: 1.4 })} shadow={false} items={Array.from({ length: candles }, (_, i) => ({ m: mat4([x0 + ((i + 0.5) / candles) * L, top + 0.158, 0], [0, 0, 0.14 * Math.sin(t * 9 + i * 1.9)], lit * (0.9 + 0.16 * Math.sin(t * 13 + i * 2.3))) }))} /> : null}</> : null}
      {flag ? <group><RBox at={[0, 0.2005, 0]} size={[0.016, 0.043, 0.345]} r={0.004} mat={clay("#FFFFFF", { rough: 0.5 })} /><RBox at={[0, 0.118, 0.186]} size={[0.016, 0.2, 0.012]} r={0.004} mat={clay("#FFFFFF", { rough: 0.5 })} /><RBox at={[0, 0.072, 0.232]} size={[0.185, 0.125, 0.02]} r={0.009} mat={clay(INK, { rough: 0.6 })} /><RBox at={[0, 0.072, 0.236]} size={[0.165, 0.105, 0.02]} r={0.007} mat={clay("#FFFFFF")} /><Words at={[0, 0.072, 0.2475]} h={0.108} max={0.155}>1/2</Words></group> : null}
    </group>
  );
};
const Confetti: React.FC<{ at: V3; t: number; t0: number; n?: number; s?: number; seed?: string }> = ({ at, t, t0, n = 60, s = 1, seed = "c" }) => {
  const u = t - t0; if (u <= 0 || u > 3.2) return null;
  const C = [HIT, "#F2A541", "#7FB069", "#8A6FC2", "#FFFFFF", FREE];
  return <Many geo={once("bd-conf", () => new THREE.BoxGeometry(0.034, 0.02, 0.004))} mat={clay("#FFFFFF", { rough: 0.6, side: THREE.DoubleSide })} shadow={false} items={Array.from({ length: n }, (_, i) => { const a = random(`${seed}a${i}`) * 6.28, v = 0.5 + 1.2 * random(`${seed}v${i}`), vy = 1.6 + 1.5 * random(`${seed}y${i}`), k = Math.min(u, 0.5), dr = v * (k + 0.25 * (1 - Math.exp(-2 * Math.max(0, u - 0.5)))), y = vy * Math.min(u, 0.45) - 0.55 * Math.max(0, u - 0.45); return { m: mat4([at[0] + s * dr * Math.cos(a), at[1] + s * y, at[2] + 0.4 * s * dr * Math.sin(a)], [u * 6 + i, u * 5 + i * 2, u * 3], s * clamp01((3.2 - u) * 1.5)), c: C[i % 6] }; })} />;
};

// ================================================================ the party room
const WALL = "#D8D2EC";
const flagsGeo = () => build("bd-flags", () => { const o: Part[] = [], F = ["#7FB069", "#E58A4E", "#8A6FC2", "#FFFFFF", "#C65B4E"], tri = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.085, 0), new THREE.Vector2(0.085, 0), new THREE.Vector2(0, -0.17)]), { depth: 0.008, bevelEnabled: false }); for (const [y0, sag, off] of [[3.24, 0.13, 0], [3.52, 0.15, 2]] as const) { const Y = (x: number) => y0 - sag * Math.sin(Math.PI * ((((x + 2.5) % 1.25) + 1.25) % 1.25) / 1.25); for (let i = 0; i < 27; i++) { const x = -2.6 + i * 0.2; o.push({ g: tri, c: F[(i + off) % 5], at: [x, Y(x), 0.05 + off * 0.01] }); } for (let i = 0; i < 52; i++) { const x = -2.6 + i * 0.1, L = Math.hypot(0.1, Y(x + 0.1) - Y(x)); o.push({ g: BX(1, 0.012, 0.012), c: "#FFFFFF", at: [x + 0.05, (Y(x) + Y(x + 0.1)) / 2, 0.05 + off * 0.01], rot: [0, 0, Math.atan2(Y(x + 0.1) - Y(x), 0.1)], s: [L, 1, 1] }); } } return o; });
const Balloon: React.FC<{ at: V3; c: string; t: number; i: number }> = ({ at, c, t, i }) => { const y = 0.05 * Math.sin(t * 1.3 + i * 1.7), x = 0.03 * Math.sin(t * 0.9 + i); return <group position={[at[0] + x, at[1] + y, at[2]]}><Ball at={[0, 0, 0]} r={[0.15, 0.185, 0.15]} mat={gloss(c, { rough: 0.2, coat: 1 })} /><mesh position={[0, -0.195, 0]} material={gloss(c)}><coneGeometry args={[0.026, 0.035, 12]} /></mesh><Seg a={[0, -0.2, 0]} b={[-x * 2, -0.95, 0]} r={0.004} mat={clay("#FFFFFF")} shadow={false} /></group>; };
const PartyRoom: React.FC<{ t: number; z?: number }> = ({ t, z = -1.35 }) => (
  <><RBox at={[0, 2.2, z - 0.05]} size={[9, 5.4, 0.1]} r={0.01} mat={clay(WALL, { rough: 0.95 })} /><RBox at={[0, -0.05, z + 2.6]} size={[9, 0.1, 5.4]} r={0.01} mat={clay("#B98A68", { rough: 0.9 })} /><RBox at={[0, 0.06, z + 0.03]} size={[9, 0.12, 0.05]} r={0.012} mat={clay("#FFFFFF", { rough: 0.6 })} />
    <Many geo={once("bd-stripe", () => BX(0.16, 5, 0.004))} mat={clay("#C9C0E6", { rough: 0.95 })} shadow={false} items={Array.from({ length: 19 }, (_, i) => ({ m: mat4([(i - 9) * 0.36, 2.6, z + 0.002]) }))} />
    <mesh position={[0, 0.006, z + 1.9]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]} material={clay("#D98A78", { rough: 1 })} receiveShadow><circleGeometry args={[1.35, 64]} /></mesh><mesh position={[0, 0.009, z + 1.9]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]} material={clay("#F0C9A8", { rough: 1 })} receiveShadow><circleGeometry args={[1.22, 64]} /></mesh>
    <Bulbs a={[-2.6, 2.98, z + 0.12]} b={[0, 3.02, z + 0.12]} n={13} sag={0.16} /><Bulbs a={[0, 3.02, z + 0.12]} b={[2.6, 2.98, z + 0.12]} n={13} sag={0.16} />
    <Built g={flagsGeo()} at={[0, 0, z]} mat={painted(0.8)} />
    {([[-1.45, 1.75, "#E58A4E"], [-1.2, 2.1, "#7FB069"], [1.42, 1.85, "#8A6FC2"], [1.16, 2.18, "#C65B4E"], [-1.62, 2.28, "#F6E3C2"], [1.66, 2.36, "#F6E3C2"]] as const).map(([x, y, c], i) => <Balloon key={i} at={[x, y, z + 0.25 + 0.08 * (i % 3)]} c={c} t={t} i={i} />)}</>
);
const SOFT = { ambient: 0.76, shade: 0.8 };
// the group picture: 8, 8 and 7 on two steps; index 0 is the hero, in the middle of the front row
const PS = 0.63, DX = 0.292;
const SPOT: V3[] = (() => { const o: V3[] = []; for (let i = 0; i < 8; i++) o.push([(i - 3.5) * DX, 0.64, -0.86]); for (let i = 0; i < 8; i++) o.push([(i - 3.5) * DX, 0.32, -0.46]); for (let i = 0; i < 7; i++) o.push([(i - 3) * DX, 0, -0.06]); const hero = o.splice(19, 1)[0]; return [hero, ...o]; })();
const PA = 2, PB = 7; // the two in the back row who share a day
const Steps: React.FC = () => <><RBox at={[0, 0.16, -0.66]} size={[2.75, 0.32, 0.82]} r={0.02} mat={clay("#E9DCCB", { rough: 0.8 })} /><RBox at={[0, 0.48, -0.86]} size={[2.75, 0.32, 0.42]} r={0.02} mat={clay("#F3E9DB", { rough: 0.8 })} /></>;
const DATES: Record<number, [string, string]> = { [PA]: ["21", "սեպտեմբեր"], [PB]: ["21", "սեպտեմբեր"], 0: ["3", "մայիս"], 18: ["8", "մարտ"], 21: ["30", "նոյեմբեր"] };
const Party: React.FC<ShotP> = ({ t, T }) => {
  const fin = t > T.take.start - 0.2, wave = (i: number) => (fin ? T.h23 - 0.1 : 0.05) + 0.05 * i, order = (i: number) => { const p = SPOT[i]; return Math.round((p[0] + 1.1) / DX) * 1.0 + (p[2] < -0.8 ? 0 : p[2] < -0.3 ? 0.4 : 0.8); };
  const found = fin ? T.day2 - 0.1 : T.two - 0.05, on = fin ? smooth((t - found) / 0.35) : t < 1.6 ? 1 - smooth((t - 1.1) / 0.4) : smooth((t - found) / 0.35), web = fin ? smooth((t - T.many + 0.25) / 0.9) : 0, act = on;
  const p = fin ? match(N) : t < 1.6 ? lerp(match(N), 0, smooth((t - 1.1) / 0.5)) : match(N) * smooth((t - T.prob + 0.1) / (T.half - T.prob + 0.35)), over = p > 0.5 ? 1 : 0;
  const cam = fin ? shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 2.62, yaw: 0.09, pitch: 0.07 }, { at: T.take.start, dur: 6.5, c: [0, 1.16, 0], h: 2.52, yaw: -0.05, pitch: 0.08 }]) : shotAt(t, [{ at: 0, c: [0, 1.1, 0], h: 2.42, yaw: -0.05, pitch: 0.07 }, { at: 0.2, dur: 4, c: [0, 1.1, 0], h: 2.36, yaw: 0.05, pitch: 0.08 }, { at: T.half - 0.5, dur: 1.2, c: [0.0, 0.74, 0.3], h: 2.1, yaw: 0.0, pitch: 0.1 }]);
  const list: Guest[] = SPOT.map((q, i) => { const pr = i === PA || i === PB, h = 0.11 * bump(t, wave(order(i)), 0.42) + (pr ? 0.055 * act * Math.abs(Math.sin((t < 1.6 && !fin ? t + 0.22 : t - found) * 7)) * (t - found < 1.6 ? 1 : 0.3) : 0) + 0.008 * Math.sin(t * 3 + i * 1.3); const ask = fin ? smooth((t - T.ask - 0.03 * i) / 0.3) : 0; return { p: q, id: i, s: PS, hop: Math.max(0, h), up: pr ? Math.max(on, ask * 0.0) : fin && DATES[i] ? ask : 0, open: pr ? 0.9 * act : fin && i === 0 ? 0.5 * bump(t, T.ask, 1.2) : over && !fin && t > T.half ? 0.5 : 0, hat: i % 3 === 0 || i === 0 ? 1 : i % 5 === 1 ? 1 : 0, turn: pr ? (i === PA ? 0.5 : -0.5) * act : act > 0.4 ? Math.max(-0.5, Math.min(0.5, (0 - q[0]) * 0.5)) * 0.7 : 0.18 * Math.sin(t * 0.9 + i * 2.1), nod: act > 0.4 && !pr ? -0.16 : 0 }; });
  const hold = (i: number): V3 => { const q = headAt(list[i], 0.55); return [q[0], q[1], q[2] + 0.06]; }, A = hold(PA), B = hold(PB);
  const arc = Array.from({ length: 15 }, (_, i): V3 => { const u = i / 14, q = mix3(A, B, u); return [q[0], q[1] - 0.02 + 0.16 * Math.sin(Math.PI * u), q[2] - 0.02]; });
  const cake: V3 = [0, 0.46, 0.55];
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={2.3} floor={false} bg={WALL} {...SOFT}>
        <PartyRoom t={t} /><Steps />
        <Guests list={list} />
        {on > 0.02 ? <Threads max={14} glow={1.4} list={arc.slice(1).map((q, i) => ({ a: arc[i], b: q, c: HIT, r: 0.0115, k: clamp01(on * 14 - i) }))} /> : null}
        {web > 0.02 ? <Threads max={PAIRS.length} list={PAIRS.map(([i, j], k) => { const a = headAt(list[i], 0.0), b = headAt(list[j], 0.0); a[2] += 0.05; b[2] += 0.05; return { a, b, c: FREE, r: i === PA && j === PB ? 0 : 0.0036, k: clamp01(web * 1.8 - (k / 253) * 0.8) }; })} /> : null}
        {list.map((g, i) => { const d = DATES[i], k = i === PA || i === PB ? on : fin ? smooth((t - T.ask - 0.03 * i) / 0.3) : 0; if (!d || k <= 0.02) return null; const q = hold(i), pr = i === PA || i === PB; return <Page key={i} n={d[0]} month={d[1]} band={pr && act > 0.3 ? HIT : pr && !fin && t < 1.6 ? HIT : FREE} at={[q[0], q[1] + 0.02, q[2]]} s={0.27 * k * (pr ? 1 + 0.12 * act : 0.92)} rot={[0, 0, 0.05 * Math.sin(t * 4 + i)]} />; })}
        <RBox at={[0, 0.43, 0.55]} size={[2.5, 0.055, 0.62]} r={0.02} mat={clay("#FFFFFF", { rough: 0.9 })} /><RBox at={[0, 0.33, 0.84]} size={[2.5, 0.2, 0.03]} r={0.012} mat={clay("#F6D9C2", { rough: 0.95 })} />{[-1.1, 1.1].map((x) => <RBox key={x} at={[x, 0.2, 0.55]} size={[0.07, 0.4, 0.44]} r={0.015} mat={clay("#A9744F")} />)}
        <Gift at={[-1.36, 0, 0.72]} s={0.33} c="#7FB069" yaw={0.3} /><Gift at={[-1.3, 0.35, 0.72]} s={0.2} c="#F2A541" yaw={-0.2} /><Gift at={[1.4, 0, 0.66]} s={0.38} c="#8A6FC2" yaw={-0.35} rib="#FFE2B0" /><Gift at={[1.12, 0, 1.0]} s={0.2} c="#C65B4E" yaw={0.2} />
        <pointLight position={[0, 0.95, 0.75]} intensity={0.9 + 0.08 * Math.sin(t * 11)} distance={1.9} color="#FFC36B" />
        <LongCake at={cake} L={2.0} p={p} t={t} candles={N} glow={over ? 0.5 + 0.5 * Math.sin(t * 7) : 0} />
        <Confetti at={[0, 1.7, 0.2]} t={t} t0={fin ? found + 0.15 : T.half + 0.35} n={70} s={1.2} seed="pa" />
      </Studio>
      {fin ? null : list.map((g, i) => { const k = order(i), a = wave(k), s = screenOf(headAt(g, 0.36), cam), rk = SPOT.map((_, j) => j).sort((x, y) => order(x) - order(y)).indexOf(i) + 1, o = clamp01((t - a - 0.1) / 0.12) * (1 - ramp(t, T.room + 0.45, 0.3)); return o <= 0.02 ? null : <div key={i} style={{ position: "absolute", left: s.x + (i === PA ? -34 : i === PB ? 34 : 0), top: s.y + (i === PA || i === PB ? 34 : 0), transform: `translate(-50%,-50%) scale(${o})`, background: "#FFFFFF", border: `4px solid ${INK}`, borderRadius: 30, minWidth: 46, textAlign: "center", padding: "0 6px", fontFamily: "NotoArm, sans-serif", fontWeight: 900, fontSize: 32, color: INK, lineHeight: 1.25 }}>{rk}</div>; })}
      {fin ? null : <Tag p={[lerp(-1, 1, p), cake[1] + 0.2, 0.75]} view={cam} dy={172} on={pop(t, T.half + 0.05)} size={76} bg="#FBC7DB">{pct(match(N))}</Tag>}
    </>
  );
};

// ================================================================ you
const PartyHat: React.FC<{ s?: number; at?: V3 }> = ({ s = 1, at = [0.03, 0.2, -0.02] }) => <group position={at} rotation={[-0.14, 0, -0.16]} scale={s}><mesh position={[0, 0.13, 0]} material={gloss(YOU)} castShadow><coneGeometry args={[0.115, 0.28, 32]} /></mesh>{[0.06, 0.13].map((y, i) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF")}><torusGeometry args={[0.092 - 0.03 * i, 0.009, 8, 32]} /></mesh>)}<Ball at={[0, 0.285, 0]} r={0.035} mat={clay("#FFFFFF", { rough: 1 })} /></group>;
const others = (t: number, o: Partial<Guest> = {}): Guest[] => SPOT.slice(1).map((q, k) => ({ p: [q[0] * 1.12, q[1], q[2] - 0.35], id: k + 1, s: PS, hop: 0.01 + 0.01 * Math.sin(t * 3 + k), hat: (k + 1) % 3 === 0 ? 1 : 0, turn: 0.2 * Math.sin(t * 0.8 + k * 2), ...o }));
const Doubt: React.FC<ShotP> = ({ t, T }) => {
  const self = smooth((t - T.self + 0.2) / 0.4), no = 0.22 * Math.sin((t - T.you.start) * 9) * (1 - ramp(t, T.because - 0.1, 0.3));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.32, 0.5], h: 1.5, yaw: -0.16, pitch: 0.05 }, { at: T.you.start - 0.05, dur: 3.3, c: [0, 1.44, 0.5], h: 1.2, yaw: 0.08, pitch: 0.04 }]);
  const pose: ToyPose = { arms: [{ to: [lerp(-0.12, -0.02, self), lerp(1.02, 1.17, self), lerp(0.24, 0.2, self)], pole: [-1, -0.5, 0] }, { to: [lerp(0.05, 0.24, self), lerp(1.33, 1.02, self), lerp(0.25, 0.24, self)], pole: [1, -0.7, 0.1] }], head: { yaw: no, roll: 0.09 - 0.12 * self, pitch: 0.02 }, face: { smile: self > 0.5 ? 0.5 : -0.5, worry: self > 0.5 ? 0 : 0.8, brow: 0.4 + 0.5 * self, look: [self > 0.5 ? 0 : 0.5, self > 0.5 ? 0 : 0.4] } };
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0.4]} area={1.9} floor={false} bg={WALL} {...SOFT}>
        <PartyRoom t={t} z={-1.6} /><group position={[0, 0, -0.4]}><Steps /></group><Guests list={others(t)} />
        <Person at={[0, 0, 0.6]} look={HERO} pose={pose} hands={[{ i: 0, dir: [0.9, 0.35, 0.1], up: [-0.1, 0.1, 1], pose: "flat" }, { i: 1, dir: self > 0.5 ? [-0.3, 0.75, 0.5] : [-0.55, 0.8, 0.1], up: self > 0.5 ? [0, -0.4, 1] : [0.4, 0.2, 0.9], pose: "open" }]} onHead={<PartyHat />} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.self - 0.1)} size={84} bg={YOU}>դու</Tag>
    </>
  );
};
const MYDAY: [string, string] = ["3", "մայիս"];
const Fan: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.here - 0.3, list = others(t, {}), hp: V3 = [0, 1.36, 0.97];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0.1], h: 2.6, yaw: 0.12, pitch: 0.12 }, { at: s0, dur: 3.6, c: [0, 1.0, 0.1], h: 2.5, yaw: -0.05, pitch: 0.14 }]);
  const th = list.map((g, i) => { const a = s0 + 0.3 + 0.075 * i, k = smooth((t - a) / 0.4), no = t > a + 0.55; return { g: { ...g, frown: no, hop: 0.07 * bump(t, a + 0.35, 0.35), turn: no ? 0.3 * Math.sin((t - a) * 11) * Math.max(0, 1 - (t - a - 0.55) * 1.2) : 0, open: 0 }, l: { a: hp, b: mix3(headAt(g), hp, 0.06), k, c: no ? GREY : YOU, r: no ? 0.0045 : 0.0095 } }; });
  const pose: ToyPose = { arms: [{ to: [-0.12, 1.47, 0.33], pole: [-1, -0.6, 0] }, { to: [0.12, 1.47, 0.33], pole: [1, -0.6, 0] }], head: { pitch: -0.05, yaw: 0.35 * Math.sin((t - s0) * 2.1) }, face: { look: [0.8 * Math.sin((t - s0) * 2.1), 0.2], brow: 0.7, smile: t > T.myDay ? -0.3 : 0.3, worry: t > T.myDay ? 0.6 : 0 } };
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0.1]} area={2.3} floor={false} bg={WALL} {...SOFT}>
        <PartyRoom t={t} z={-1.6} /><group position={[0, 0, -0.35]}><Steps /></group>
        <Guests list={th.map((x) => x.g)} /><Threads max={22} glow={1} list={th.map((x) => x.l)} />
        <Person at={[0, 0, 0.92]} scale={0.66} look={HERO} pose={{ ...pose, arms: [{ to: [-0.15, 1.78, 0.12], pole: [-1, -0.2, 0.2] }, { to: [0.15, 1.78, 0.12], pole: [1, -0.2, 0.2] }] }} hands={[{ i: 0, dir: [0.25, 1, 0.1], up: [-1, 0.2, 0.2], pose: "open" }, { i: 1, dir: [-0.25, 1, 0.1], up: [1, 0.2, 0.2], pose: "open" }]}><Page n={MYDAY[0]} month={MYDAY[1]} band={YOU} ink={INK} at={[0, 2.06, 0.13]} s={0.42} rot={[-0.05, 0, 0]} /></Person>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.myDay - 0.4)} size={60} bg={YOU}>հենց իմ օրը</Tag>
    </>
  );
};
const Slice: React.FC<ShotP> = ({ t, T }) => {
  const q = mine(N - 1), k = smooth((t - T.chance - 0.35) / 0.7), cut = t > T.six - 0.55, fly = smooth((t - T.six + 0.5) / 0.75), sad = smooth((t - T.six + 0.1) / 0.4), L = 1.7, y = 0.74;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.12, 0], h: 1.95, yaw: 0.14, pitch: 0.14 }, { at: T.chance - 0.1, dur: 1.9, c: [-0.1, 1.08, 0], h: 1.75, yaw: 0, pitch: 0.16 }, { at: T.six - 0.7, dur: 1.0, c: [-0.14, 1.22, 0.05], h: 1.18, yaw: 0.12, pitch: 0.1 }]);
  const plate: V3 = [-0.27, 1.06, 0.13], home: V3 = [-L / 2 + (q * L) / 2, y, 0.34], sl = mix3(home, plate, fly); sl[1] += 0.2 * Math.sin(Math.PI * fly);
  const pose: ToyPose = { lean: 0.1 * k * (1 - fly), arms: [{ to: [lerp(-0.26, -0.2, fly), lerp(0.84, 1.03, fly), lerp(0.36, 0.36, fly)], pole: [-1, -0.7, -0.1] }, { to: [lerp(0.26, 0.2, fly), 0.86, 0.36], pole: [1, -0.4, -0.2] }], head: { pitch: 0.16, yaw: lerp(-0.42 * k, -0.4, fly), roll: 0.1 * sad }, face: { look: [-0.6, -0.8], smile: lerp(0.7, -0.8, sad), worry: sad, brow: lerp(0.6, 0.2, sad), eyes: 1 } };
  return (
    <>
      <Studio view={cam} at={[0, 1.0, 0]} area={1.8} floor={false} bg={WALL} {...SOFT}>
        <PartyRoom t={t} z={-1.3} /><Table at={[0, 0, 0.28]} w={2.2} d={0.6} color="#D9A77C" />
        <Gift at={[0.82, 0.74, 0.12]} s={0.16} c="#7FB069" yaw={0.4} />
        <Person at={[0, 0, -0.33]} look={HERO} pose={pose} hands={[fly > 0.4 ? { i: 0, dir: [-0.15, 0.05, 1], up: [0, -1, 0], pose: "open" } : { i: 0, dir: [0.1, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }, { i: 1, dir: [-0.1, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }]} onHead={<PartyHat />} />
        {cut ? <><LongCake at={[(q * L) / 2, y, 0.34]} L={L * (1 - q)} p={0} t={t} flag={false} /><LongCake at={sl} L={q * L} s={lerp(1, 1.15, fly)} p={1} t={t} flag={false} /></> : <LongCake at={[0, y, 0.34]} L={L} p={q * k} t={t} glow={0.4 * k} />}
      </Studio>
      <Tag x={300} y={430} on={pop(t, T.six - 0.05)} size={96} bg="#FBC7DB">{pct(q)}</Tag>
    </>
  );
};
const ROW = 11, COL = 23; // 11 x 23 = 253 seats, just as many as are needed
const seatAt = (r: number, c: number): V3 => { const x = (c - 11) * 0.205; return [x, 0.12 + r * 0.165, -0.55 - r * 0.42 + 0.028 * x * x]; };
const ORDER = Array.from({ length: ROW * COL }, (_, i) => i).sort((a, b) => Math.floor(a / COL) * 0.05 + random(`od${a}`) - Math.floor(b / COL) * 0.05 - random(`od${b}`));
const Theatre: React.FC<{ guests: Guest[] }> = ({ guests }) => (
  <>
    <RBox at={[0, 2.6, -5.6]} size={[9, 6, 0.1]} r={0.01} mat={clay("#3C3670", { rough: 0.95 })} />
    <Many geo={once("bd-panel", () => BX(0.36, 1.5, 0.06, 0.03))} mat={clay("#4B4488", { rough: 0.9 })} shadow={false} items={Array.from({ length: 13 }, (_, i) => ({ m: mat4([(i - 6) * 0.5, 3.0, -5.52]) }))} />
    {Array.from({ length: ROW }, (_, r) => <RBox key={r} at={[0, r * 0.165 - 0.45, -0.62 - r * 0.42]} size={[6.4, 1.0, 0.44]} r={0.01} mat={clay(r % 2 ? "#5B3F63" : "#634669", { rough: 0.95 })} />)}
    <RBox at={[0, 0.14, -0.22]} size={[5.4, 0.34, 0.06]} r={0.02} mat={clay("#6E4E3A", { rough: 0.5, coat: 0.3 })} /><RBox at={[0, 0.32, -0.22]} size={[5.45, 0.035, 0.09]} r={0.014} mat={metal("#D2A64C")} />
    <Many geo={once("bd-seat", () => fuse([BX(0.175, 0.3, 0.045, 0.03).clone().translate(0, 0.24, -0.1), BX(0.17, 0.05, 0.2, 0.02).clone().translate(0, 0.12, 0.0)]))} mat={clay("#B8574A", { rough: 0.85 })} items={Array.from({ length: ROW * COL }, (_, i) => { const q = seatAt(Math.floor(i / COL), i % COL); return { m: mat4([q[0], q[1], q[2]]) }; })} />
    <Guests bust list={guests} />
    {[-1, 1].map((q) => <group key={q}>{Array.from({ length: 6 }, (_, i) => <Ball key={i} at={[q * (2.62 + 0.13 * i), 1.6, 0.25 + 0.07 * (i % 2)]} r={[0.1, 2.6, 0.12]} mat={clay(i % 2 ? "#3F6E86" : "#4B7E97", { rough: 0.9 })} />)}<Soft pts={[{ p: [q * 2.2, 2.35, -2.6], r: 0.8, a: 0.7 }]} color="#FFD08A" /></group>)}
    <RBox at={[0, -0.05, 6.925]} size={[10, 0.1, 14.15]} r={0.01} mat={clay("#A8754A", { rough: 0.7 })} /><Many geo={once("bd-plank", () => BX(10, 0.004, 0.016))} mat={clay("#8A5C38")} shadow={false} items={Array.from({ length: 12 }, (_, i) => ({ m: mat4([0, 0.001, 0.05 + i * 0.3]) }))} />
    <Bulbs a={[-2.6, 3.1, -0.4]} b={[2.6, 3.1, -0.4]} n={26} sag={0.12} r={0.03} />
  </>
);
const Flood: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.toHalf - 0.1, k = (N - 1) + (NEED - N + 1) * smooth((t - s0 - 0.35) / (T.people - s0 - 0.35)), done = t > T.people;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0.9], h: 2.0, yaw: 0.16, pitch: 0.1 }, { at: s0, dur: 3.3, c: [0, 1.0, -0.4], h: 4.0, yaw: -0.03, pitch: 0.13 }]);
  const crowd: Guest[] = ORDER.map((i, n) => { const u = clamp01((k - n) / 7), q = seatAt(Math.floor(i / COL), i % COL); return { p: [q[0], q[1] - 0.16, q[2]] as V3, id: n + 30, s: 0.43 * Math.min(1, u * 1.4), hop: 0.4 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0) + (done ? 0.035 * Math.abs(Math.sin(t * 6 + q[0] * 2)) : 0), turn: 0.2 * Math.sin(t * 0.7 + n * 1.9), up: done ? 0.85 * bump(t, T.people + 0.05 * Math.abs(q[0]), 0.9) : 0 }; });
  const wow = smooth((t - T.need + 0.4) / 0.5), sc = 0.78;
  const pose: ToyPose = { arms: [{ to: [-0.24, lerp(1.0, 1.4, wow), 0.17], pole: [-1, -0.4, 0] }, { to: [0.24, lerp(1.0, 1.4, wow), 0.17], pole: [1, -0.4, 0] }], head: { yaw: 0.6 * Math.sin((t - s0) * 2.2) }, face: { brow: 1, open: 0.75 * wow, smile: 0, look: [0.8 * Math.sin((t - s0) * 2.2), 0] } };
  return (
    <>
      <Studio view={cam} at={[0, 0.6, -0.8]} area={3.4} floor={false} bg="#2C2757" ambient={0.66} shade={0.72} light={2.4} keyColor="#FFE6C2" keyDir={[1.8, 5, 6]}>
        <Theatre guests={crowd} />
        <Person at={[0, 0, 0.75]} scale={sc} look={HERO} pose={pose} hands={wow > 0.3 ? [{ i: 0, dir: [0.35, 0.9, 0], up: [-1, 0.3, 0.3], pose: "open" }, { i: 1, dir: [-0.35, 0.9, 0], up: [1, 0.3, 0.3], pose: "open" }] : [{ i: 0, dir: [0.2, 0.2, 1], up: [-0.6, 0.8, 0], pose: "open" }, { i: 1, dir: [-0.2, 0.2, 1], up: [0.6, 0.8, 0], pose: "open" }]} onHead={<PartyHat />} />
        <RBox at={[0, 0.2, 1.22]} size={[2.5, 0.05, 0.5]} r={0.015} mat={clay("#E8D3B8", { rough: 0.7 })} />{[-1.1, 1.1].map((x) => <RBox key={x} at={[x, 0.09, 1.22]} size={[0.07, 0.18, 0.36]} r={0.015} mat={clay("#8A5C38")} />)}
        <LongCake at={[0, 0.225, 1.22]} L={2.2} p={mine(k)} t={t} glow={done ? 0.5 + 0.5 * Math.sin(t * 7) : 0} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, s0 + 0.2)} size={78} bg={done ? YOU : "#FFFFFF"}>ևս {Math.round(k)} մարդ</Tag>
    </>
  );
};

// ================================================================ the hoop: 23 seats on a ring, threads across it
const SEAT = Array.from({ length: N }, (_, i): V3 => { const a = Math.PI / 2 - (i / N) * Math.PI * 2; return [Math.cos(a), Math.sin(a), 0]; });
const HOLE = SEAT.map((p): V3 => [p[0] * 0.9, p[1] * 0.9 - 0.0, 0.02]);
const BS = 0.3; // busts
const HEROSEAT = 12, seatId = (i: number) => (i === HEROSEAT ? 0 : i === 0 ? HEROSEAT : i); // the hero sits near the bottom
const cupG = () => build("bd-cup", () => [{ g: new THREE.LatheGeometry([[0, -0.075], [0.045, -0.07], [0.075, -0.03], [0.085, 0.03], [0.079, 0.032], [0.066, -0.02], [0, -0.03]].map(([x, y]) => new THREE.Vector2(x, y)), 26), c: "#FFFFFF" }]);
const NEON = "#8CCBFF"; // FREE, as light
const turned = (p: V3, a: number): V3 => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2]];
const Hoop: React.FC<{ guests: Guest[]; lines: Line[]; s?: number; at?: V3; rot?: number }> = ({ guests, lines, s = 1, at = [0, 0, 0], rot = 0 }) => (
  <group position={at} scale={s}>
    <mesh material={gloss("#F6EFE6", { rough: 0.35 })} castShadow receiveShadow><torusGeometry args={[0.915, 0.026, 16, 120]} /></mesh><mesh position={[0, 0, -0.16]} material={gloss("#D9A7B8", { rough: 0.4 })}><torusGeometry args={[0.915, 0.02, 14, 120]} /></mesh>
    <Many geo={once("bd-bulb", () => new THREE.SphereGeometry(1, 14, 10))} mat={once("bd-bulbm", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }))} shadow={false} items={Array.from({ length: 69 }, (_, i) => { const a = (i / 69) * Math.PI * 2 + rot, on = 0.75 + 0.25 * Math.sin(NOW * 5 - i * 0.55); return { m: mat4([0.945 * Math.cos(a), 0.945 * Math.sin(a), 0.03], [0, 0, 0], 0.0135 * on), c: i % 3 === 0 ? "#FFB7D2" : "#FFE3A0" }; })} />
    <Many geo={once("bd-peg", () => ball(0, 0, 0, 0.015, 0.015, 0.02, 10, 8))} mat={metal("#D2A64C")} items={HOLE.map((q) => turned(q, rot)).map((p) => ({ m: mat4([p[0], p[1], 0.03]) }))} />
    <Many geo={cupG()} mat={clay("#FFFFFF", { rough: 0.5 })} items={SEAT.map((q) => turned(q, rot)).map((p, i) => ({ m: mat4([p[0], p[1] - 0.012, 0.03]), c: ["#F28F6B", "#F4E3C8", "#8FCBB0"][i % 3] }))} />
    <Guests bust list={guests} /><Threads neon max={Math.max(PAIRS.length, lines.length)} list={lines} />
  </group>
);
const sit23 = (t: number, rot: number, f: (i: number) => Partial<Guest> = () => ({})): Guest[] => SEAT.map((q) => turned(q, rot)).map((p, i) => ({ p: [p[0], p[1] - 0.262 + 0.03, 0.03], id: seatId(i), s: BS, turn: 0.35 * Math.sin(t * 0.9 + i * 1.9), hop: 0.006 * Math.sin(t * 3 + i), ...f(i) }));
const FLASH: [number, number][] = [[3, 15], [8, 20], [1, 10], [5, 17], [13, 22], [2, 9]];
// the fair at night: tents, a fence of lights, the frame the wheel hangs in
const tentG = (c: string) => build(`bd-tent${c}`, () => { const o: Part[] = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, q = new THREE.CylinderGeometry(0.42, 0.42, 0.42, 3, 1, true, a, Math.PI / 6), k = new THREE.CylinderGeometry(0.02, 0.5, 0.42, 3, 1, true, a, Math.PI / 6); o.push({ g: q, c: i % 2 ? c : "#FFF6E8", at: [0, 0.21, 0] }, { g: k, c: i % 2 ? "#FFF6E8" : c, at: [0, 0.63, 0] }); } o.push({ g: new THREE.SphereGeometry(0.035, 12, 10), c: "#FFD27A", at: [0, 0.87, 0] }); return o; });
const Fair: React.FC = () => (
  <><Backdrop c={NIGHT} y={0.3} h={8} z={-5} />
    <Many geo={once("bd-bulb", () => new THREE.SphereGeometry(1, 14, 10))} mat={once("bd-bulbm", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }))} shadow={false} items={Array.from({ length: 80 }, (_, i) => ({ m: mat4([(random(`sx${i}`) - 0.5) * 7, -0.6 + 4.6 * random(`sy${i}`), -4.6], [0, 0, 0], (0.008 + 0.014 * random(`sr${i}`)) * (0.7 + 0.3 * Math.sin(NOW * (1 + 2 * random(`sw${i}`)) + i))), c: "#FFFFFF" }))} />
    <Soft pts={[{ p: [0, 0, -1.4], r: 1.9, a: 0.42 }, { p: [0, -1.7, -1.2], r: 1.9, a: 0.5 }]} color="#C48BD8" />
    {[[-1.75, -1.6, 1.15, "#C65B4E"], [1.7, -1.8, 1.3, "#7E5AB0"], [-0.7, -2.6, 1.0, "#4F9C7C"], [0.8, -2.8, 1.05, "#E58A4E"]].map(([x, z, q, c], i) => <Built key={i} g={tentG(c as string)} at={[x as number, -1.88, z as number]} scale={q as number} mat={once("bd-tentm", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.85, envMapIntensity: 0.4, side: THREE.DoubleSide, emissive: "#FFB36B", emissiveIntensity: 0.12 }))} />)}
    {[-1, 1].map((q) => <Seg key={q} a={[0, 0, -0.34]} b={[q * 0.72, -1.9, -0.42]} r={0.035} r2={0.05} mat={clay("#6C6AB8", { rough: 0.5 })} />)}<Ball at={[0, 0, -0.3]} r={0.07} mat={gloss("#F6EFE6")} />
    <Bulbs dark a={[-2.4, -0.75, -0.9]} b={[-0.9, -1.15, -0.9]} n={11} sag={0.13} r={0.022} /><Bulbs dark a={[0.9, -1.15, -0.9]} b={[2.4, -0.7, -0.9]} n={11} sag={0.13} r={0.022} />
    <RBox at={[0, -1.93, 1.2]} size={[12, 0.1, 9]} r={0.01} mat={clay("#6B5A8E", { rough: 0.95 })} /></>
);
const Ring: React.FC<ShotP> = ({ t, T }) => {
  const rot = 0.017 * Math.max(0, t - T.notYou), HOLES = HOLE.map((q) => turned(q, rot));
  const leave = smooth((t - T.notYou + 0.1) / 0.5), sweep0 = T.soOn - 0.05, sweep = T.get + 0.45 - sweep0;
  const start = (i: number, j: number) => i === 0 ? T.first + 0.35 + 0.045 * j : i === 1 ? T.second + 0.3 + 0.04 * j : sweep0 + ((i - 2) / 20) * sweep * 0.86 + 0.012 * (j - i);
  const lines: Line[] = PAIRS.map(([i, j]) => { const a = start(i, j), fresh = Math.max(0, 1 - (t - a - 0.2) / 0.8); return { a: HOLES[i], b: HOLES[j], k: smooth((t - a) / 0.32), c: fresh > 0.5 && t > a ? "#FFFFFF" : NEON, r: 0.0026 + 0.0045 * fresh * (t > a ? 1 : 0) }; });
  const drawn = PAIRS.filter(([i, j]) => t > start(i, j) + 0.16).length, full = drawn >= PAIRS.length;
  const mineL: Line[] = t < T.count ? SEAT.map((_, i) => i).filter((i) => i !== HEROSEAT).map((i) => ({ a: HOLES[HEROSEAT], b: HOLES[i], c: "#9A9CC8", r: 0.004, k: 1 - leave })) : [];
  const fl = FLASH.map(([a, b], i) => { const s = T.any - 0.15 + 0.42 * i; return { a, b, k: smooth((t - s) / 0.18) * (1 - ramp(t, s + 0.62, 0.2)) }; });
  const lit = new Set(fl.filter((f) => f.k > 0.3).flatMap((f) => [f.a, f.b]));
  const thrower = t < T.first - 0.1 ? -1 : t < T.second - 0.1 ? 0 : t < sweep0 ? 1 : Math.min(22, 2 + Math.floor(((t - sweep0) / (sweep * 0.86)) * 20)), run = t < T.get + 0.6 ? thrower : -1;
  const cmp = smooth((t - T.same + 0.3) / 0.8), out = smooth((t - T.only + 0.1) / 0.9), low = cmp * (1 - out);
  const guests = sit23(t, rot, (i) => ({ hat: i === HEROSEAT ? 1 - leave : 0, up: i === run ? 0.9 : lit.has(i) ? 0.8 : full && t > T.p253 && t < T.p253 + 0.9 ? 0.8 : 0, open: i === run ? 0.7 : lit.has(i) ? 0.9 : 0, hop: (i === run ? 0.03 : 0) + 0.035 * bump(t, i === 0 ? T.first : i === 1 ? T.second : -9, 0.4) + (full ? 0.03 * bump(t, T.p253 + 0.02 * i, 0.4) : 0) }));
  const cam = shotAt(t, [{ at: 0, c: [SEAT[HEROSEAT][0], SEAT[HEROSEAT][1] + 0.16, 0], h: 0.95, yaw: 0, pitch: 0.03 }, { at: T.pairs.start, dur: 1.0, c: [SEAT[HEROSEAT][0], SEAT[HEROSEAT][1] + 0.2, 0], h: 0.86, yaw: 0.05, pitch: 0.03 }, { at: T.notYou - 0.05, dur: 1.1, c: [0, 0.05, 0], h: 2.5, yaw: 0.06, pitch: 0.03 }, { at: T.first, dur: 6, c: [0, 0.05, 0], h: 2.4, yaw: -0.1, pitch: 0.03 }, { at: T.get, dur: 2.6, c: [0, 0.04, 0], h: 2.42, yaw: 0.05, pitch: 0.03 }, { at: T.same - 0.3, dur: 1.0, c: [0, -0.42, 0.3], h: 3.35, yaw: 0.04, pitch: 0.12 }, { at: T.only - 0.1, dur: 1.2, c: [0, 0.03, 0], h: 2.45, yaw: 0.02, pitch: 0.04 }, { at: T.p23 + 0.6, dur: 1.6, c: [0, 0.03, 0], h: 2.35, yaw: -0.07, pitch: 0.04 }]);
  const crowd: Guest[] = low > 0.01 ? Array.from({ length: NEED }, (_, i) => { const r = Math.floor(i / 23), c = i % 23, u = clamp01(cmp * 1.6 - (c / 23) * 0.6) * (1 - clamp01(out * 1.6 - (c / 23) * 0.6)); return { p: [(c - 11) * 0.112 + (r % 2 ? 0.03 : -0.03), -1.88 + r * 0.08, 1.75 - r * 0.17] as V3, hop: 0.12 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0) + 0.02 * Math.abs(Math.sin(t * 5 + c * 0.6)), s: 0.27 * u, id: i + 30, up: 0.8 * bump(t, T.tries + 0.03 * c, 0.9) }; }) : [];
  const txt = t < T.p21 - 0.15 ? `${N - 1}` : t < sweep0 + 0.15 ? `${N - 1} + ${N - 2}` : `${drawn} զույգ`;
  return (
    <>
      <Studio view={cam} at={[0, -0.2, 0.2]} area={2.5} floor={false} bg="#27337C" ambient={0.72} light={2.2} shade={0.7} keyColor="#FFE3C0" keyDir={[1.6, 3.2, 6]}>
        <Fair />
        <Hoop rot={rot} guests={guests} lines={t < T.count ? [...mineL, ...fl.map((f) => ({ a: HOLES[f.a], b: HOLES[f.b], k: f.k, c: "#FF7FB4", r: 0.014 }))] : lines} />
        {low > 0.01 ? <Guests list={crowd} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.enough + 0.2) * (1 - ramp(t, T.count - 0.2, 0.2))} size={60} bg="#FBC7DB">ցանկացած երկուսը</Tag>
      <Tag x={540} y={236} on={pop(t, T.p22 - 0.1) * (1 - ramp(t, T.same - 0.35, 0.2))} size={full ? 84 : 72} bg={full ? "#BFDCF6" : "#FFFFFF"}>{txt}</Tag>
      <Tag x={540} y={236} on={pop(t, T.same) * (1 - ramp(t, T.only - 0.1, 0.2))} size={58}>{NEED} մարդ = {pairs(N)} զույգ</Tag>
      <Tag x={540} y={236} on={pop(t, T.p23 - 0.45)} size={66} bg="#BFDCF6">{N} մարդ՝ {pairs(N)} զույգ</Tag>
    </>
  );
};

// ================================================================ the wall of 365 days
const CELL = 0.0685;
const dayXY = (d: number): [number, number] => { let m = 0, k = d; while (k >= MONTHS[m]) { k -= MONTHS[m]; m++; } return [-1.045 + (k + 0.5) * CELL, 0.42 - (m + 0.5) * CELL]; };
const DAYS = Array.from({ length: YEAR }, (_, d) => dayXY(d));
const cellG = () => once("bd-cell", () => BX(1, 1, 1, 0.14));
const YearWall: React.FC<{ at: V3; look: (d: number) => { c: string; z?: number; h?: number }; s?: number }> = ({ at, look, s = 1 }) => (
  <group position={at} scale={s}>
    <RBox at={[0.017, 0.0, -0.045]} size={[2.24, 0.93, 0.05]} r={0.025} mat={clay("#8E7BB0", { rough: 0.8 })} />
    <RBox at={[0.017, 0.535, -0.03]} size={[2.24, 0.15, 0.07]} r={0.025} mat={clay("#6E5A9C", { rough: 0.7 })} /><Words at={[0.017, 0.535, 0.0075]} h={0.125} max={1.2} color="#FFFFFF">365 օր</Words>
    {[-0.75, -0.25, 0.29, 0.79].map((x) => <mesh key={x} position={[x, 0.62, -0.02]} rotation={[0, Math.PI / 2, 0]} material={metal()} castShadow><torusGeometry args={[0.04, 0.009, 10, 26]} /></mesh>)}
    <Many geo={cellG()} mat={clay("#FFFFFF", { rough: 0.7 })} items={DAYS.map(([x, y], d) => { const q = look(d), h = q.h ?? 0.024; return { m: mat4([x, y, h / 2 - 0.02 + (q.z ?? 0)], [0, 0, 0], [CELL * 0.88, CELL * 0.88, h]), c: q.c }; })} />
  </group>
);
const LASTN = N - 1;
const arrive = (i: number, T: Tm) => i === 0 ? T.people2 + 0.25 : i === 1 ? T.e2 - 0.1 : i === 2 ? T.e3 - 0.1 : i === 3 ? T.e4 - 0.1 : i === LASTN ? T.e23 - 0.05 : T.free + 0.15 + ((i - 4) / 17) * (T.fast + 0.35 - T.free);
const Enter: React.FC<ShotP> = ({ t, T }) => {
  const WY = 1.93, CY0 = 0.87, slow = (i: number) => (i < 4 || i === LASTN ? 0.95 : 0.5), fly = (i: number) => (i < 4 || i === LASTN ? 0.5 : 0.34);
  const land = (i: number) => arrive(i, T) + slow(i) + fly(i);
  const spot = (i: number): V3 => { const r = i < 12 ? 0 : 1, k = r ? i - 12 : i, w = r ? 11 : 12; return [((w - 1) / 2 - k) * 0.178, 0, r ? 0.72 : 0.42]; };
  const list: Guest[] = SPOT.map((_, i) => { const a = arrive(i, T), u = clamp01((t - a) / slow(i)), q = spot(i), p = mix3([-1.42, 0, 0.1], q, smooth(u)), hit = i === 6 || i === 5, hh = hit ? bump(t, land(6), 0.9) : 0; return { p, hat: i % 3 === 0 || i === LASTN ? 1 : 0, id: (i + 1) % N, s: t < a - 0.02 ? 0 : 0.43, hop: 0.05 * Math.abs(Math.sin(u * slow(i) * 11)) * (u < 1 ? 1 : 0) + 0.12 * hh + 0.04 * bump(t, T.p51 + 0.015 * i, 0.4), up: Math.max(i === 0 || i === LASTN ? 0.9 * bump(t, a + 0.1, 0.9) : 0, u >= 1 ? bump(t, a + slow(i) - 0.1, 0.5) : 0, hh, t > T.name ? 0.7 * bump(t, T.name + 0.03 * i, 1.0) : 0), open: hit ? 0.9 * clamp01(hh * 1.5) : (i === 0 || i === LASTN) && u < 1 ? 0.6 : t > T.p51 && t < T.p51 + 1.6 ? 0.6 : 0, yaw: u < 1 ? 1.0 * (1 - u) : 0, turn: u >= 1 ? 0.2 * Math.sin(t * 0.8 + i * 2) : 0, nod: t > land(i) - 0.5 && t < land(i) + 0.3 ? -0.25 : 0 }; });
  const taken = new Map<number, number>(); DRAW.forEach((d, i) => { if (t > land(i)) taken.set(d, (taken.get(d) ?? 0) + 1); });
  const n = Array.from({ length: N }, (_, i) => clamp01((t - land(i) + 0.15) / 0.3)).reduce((a, b) => a + b, 0), all = differ(Math.max(1, n)), inside = DRAW.filter((_, i) => t > land(i)).length;
  const wide = { c: [0, 1.15, 0] as V3, h: 2.5, pitch: 0.05 };
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 2.0, 0], h: 1.35, yaw: 0.3, pitch: 0.05 }, { at: T.enter.start - 0.1, dur: 1.7, c: [0, 1.95, 0], h: 2.0, yaw: 0.05, pitch: 0.03 }, { at: T.people2 - 0.1, dur: 0.75, c: [-0.95, 0.55, 0.2], h: 1.12, yaw: 0.22, pitch: 0.08 }, { at: T.people2 + 0.95, dur: 0.95, ...wide, yaw: 0.06 }, { at: T.e2 + 0.75, dur: 0.8, c: [0.14, 1.88, 0], h: 1.42, yaw: -0.12, pitch: 0.02 }, { at: T.e3 - 0.25, dur: 0.8, c: [0.12, 0.62, 0.3], h: 1.35, yaw: 0.1, pitch: 0.08 }, { at: T.e3 + 0.75, dur: 0.8, ...wide, yaw: -0.04 }, { at: T.e4 + 0.2, dur: 2.0, c: [0, 1.32, 0], h: 2.1, yaw: 0.06, pitch: 0.04 }, { at: T.free - 0.1, dur: 0.8, ...wide, yaw: -0.05 }, { at: T.mult - 0.1, dur: 1.7, c: [-0.04, 1.12, 0.1], h: 2.36, yaw: 0.14, pitch: 0.06 }, { at: T.e23 - 0.35, dur: 0.6, c: [-0.85, 0.6, 0.3], h: 1.2, yaw: 0.2, pitch: 0.08 }, { at: T.e23 + 0.95, dur: 0.9, ...wide, yaw: 0.0 }, { at: T.p49 - 0.7, dur: 1.4, c: [0, 1.06, 0.1], h: 1.9, yaw: -0.08, pitch: 0.12 }, { at: T.p51 + 0.4, dur: 2.0, c: [0, 1.08, 0.1], h: 2.05, yaw: 0.06, pitch: 0.1 }, { at: T.name - 0.4, dur: 1.3, c: [0, 1.36, 0], h: 2.98, yaw: 0.03, pitch: 0.05 }]);
  const seen = (q: V3) => { const e = screenOf(q, cam); return clamp01((e.y - 320) / 40) * clamp01((1090 - e.y) / 40) * clamp01((e.x - 200) / 60) * clamp01((960 - e.x) / 60); };
  const fr = (k: number) => `${YEAR - k}/${YEAR}`, f = (k: number, a: number, x: number) => <Tag key={k} x={x} y={236} on={pop(t, a - 0.1) * (1 - ramp(t, T.free - 0.15, 0.2))} size={44} bg="#FFFFFF">{fr(k)}</Tag>, times2 = (a: number, x: number) => { const o = pop(t, a - 0.1) * (1 - ramp(t, T.free - 0.15, 0.2)); return o <= 0.02 ? null : <div style={{ position: "absolute", left: x, top: 236, transform: "translate(-50%,-50%)", fontFamily: "NotoArm, sans-serif", fontWeight: 900, fontSize: 54, color: INK, opacity: clamp01(o) }}>×</div>; };
  const sweepC = (d: number) => { const u = (t - T.enter.start - 0.05) * 420; return d > u ? 0 : 1; }, last = DRAW.map((_, i) => i).filter((i) => t > land(i) - fly(i) && t < land(i)), tri = t > T.name - 0.15;
  return (
    <>
      <Studio view={cam} at={[0, 1.1, 0.2]} area={2.4} floor={false} bg={WALL} {...SOFT}>
        <RBox at={[0, 2.2, -0.35]} size={[9, 6, 0.1]} r={0.01} mat={clay("#E9DCF0", { rough: 0.95 })} /><Many geo={once("bd-stripe2", () => BX(0.13, 6, 0.004))} mat={clay("#DDCDEA", { rough: 0.95 })} shadow={false} items={Array.from({ length: 17 }, (_, i) => ({ m: mat4([(i - 8) * 0.3, 2.6, -0.298]) }))} /><RBox at={[0, 0.05, -0.28]} size={[9, 0.1, 0.05]} r={0.012} mat={clay("#FFFFFF")} /><Plant at={[1.42, 0, -0.02]} s={0.85} /><Bulbs a={[-1.7, 2.75, -0.2]} b={[1.7, 2.75, -0.2]} n={20} sag={0.07} r={0.022} /><Sunlight at={[0.35, 0.18, -0.29]} s={0.8} k={0.4} /><RBox at={[0, -0.05, 6.8]} size={[9, 0.1, 14.4]} r={0.01} mat={clay("#B98A68", { rough: 0.9 })} />
        {/* the door they come through */}
        <group position={[-1.36, 0, -0.27]}><RBox at={[0, 0.42, 0]} size={[0.5, 0.86, 0.04]} r={0.015} mat={clay("#FFFFFF")} /><RBox at={[0, 0.4, 0.015]} size={[0.4, 0.8, 0.03]} r={0.01} mat={clay("#6E5A8C")} /><group position={[-0.2, 0.4, 0.035]} rotation={[0, -1.15, 0]}><RBox at={[0.2, 0, 0]} size={[0.4, 0.8, 0.03]} r={0.01} mat={clay("#C98B5E")} /><Ball at={[0.35, 0, 0.03]} r={0.02} mat={metal("#D2A64C")} /></group></group>
        <YearWall at={[0, WY, -0.2]} look={(d) => { const q = taken.get(d) ?? 0, a = DRAW.indexOf(d), k = q ? bump(t, land(a), 0.4) : 0; return { c: sweepC(d) ? (q > 1 ? HIT : q ? FREE : "#FFFDF6") : "#A999C6", h: q ? 0.05 + 0.05 * k + (q > 1 ? 0.035 : 0) : 0.024 + [T.f364, T.f363, T.f362].reduce((m, x) => m + 0.05 * Math.max(0, 1 - Math.abs((t - x) * 260 - (d % 31) * 4 - Math.floor(d / 31) * 5) / 26), 0) }; }} />
        {last.map((i) => { const u = clamp01((t - land(i) + fly(i)) / fly(i)), a = headAt({ ...list[i], hop: 0 }, 0.5), [x, y] = DAYS[DRAW[i]], b: V3 = [x, WY + y, -0.17], m = mix3(a, b, smooth(u)); return <Ball key={i} at={[m[0], m[1] + 0.14 * Math.sin(Math.PI * u), m[2] + 0.1 * Math.sin(Math.PI * u)]} r={0.034} mat={gloss(DRAW.indexOf(DRAW[i]) < i ? HIT : FREE)} />; })}
        <RBox at={[0, CY0 - 0.03, 0.0]} size={[2.3, 0.05, 0.5]} r={0.015} mat={clay("#FFFFFF", { rough: 0.7 })} />{[-0.95, 0.95].map((x) => <Seg key={x} a={[x, CY0 - 0.05, 0.12]} b={[x, CY0 - 0.24, -0.28]} r={0.014} mat={metal()} />)}
        <LongCake at={[0, CY0, 0.02]} L={2.0} p={1 - all} t={t} glow={t > T.rest ? 0.5 + 0.5 * Math.sin(t * 6) : 0} />
        <Guests list={list} />
        <Confetti at={[0, 1.7, 0.4]} t={t} t0={T.name - 0.05} n={80} s={1.3} seed="en" />
      </Studio>
      {f(1, T.f364, 250)}{times2(T.f363, 395)}{f(2, T.f363, 540)}{times2(T.f362, 685)}{f(3, T.f362, 830)}
      <Tag x={540} y={236} on={pop(t, T.free) * (1 - ramp(t, T.fracs - 0.25, 0.2))} size={56}>ազատ է {YEAR - new Set(DRAW.slice(0, inside)).size} օր</Tag>
      <Tag x={540} y={236} on={pop(t, T.fracs - 0.05) * (1 - ramp(t, T.e23 + 0.2, 0.2))} size={42}>{fr(1)} × {fr(2)} × … × {fr(Math.max(3, Math.min(LASTN, inside - 1)))}</Tag>
      <Tag x={540} y={236} on={pop(t, T.e23 + 0.35) * (1 - ramp(t, T.p49 - 0.75, 0.2))} size={56}>{N} մարդ</Tag>
      {tri ? null : <Tag p={[lerp(0, 0.78, ramp(t, T.rest - 0.15, 0.35)), CY0 + 0.25, 0.1]} view={cam} dy={-34} on={seen([lerp(0, 0.78, ramp(t, T.rest - 0.15, 0.35)), CY0 + 0.32, 0.1]) * pop(t, T.people2) * (1 + 0.12 * bump(t, T.p49, 0.5))} size={t > T.rest ? 54 : 46} bg="#BFDCF6">{t > T.rest ? pct(all) : `բոլորը տարբեր՝ ${pct(all)}`}</Tag>}
      {tri || t < T.rest - 0.1 ? null : <Tag p={[-0.33, CY0 + 0.25, 0.1]} view={cam} dy={-34} on={pop(t, T.rest + 0.05) * (1 + 0.1 * bump(t, T.p51, 0.5))} size={44} bg="#FBC7DB">կա համընկնում՝ {pct(1 - all)}</Tag>}
    </>
  );
};

// ================================================================ more people, many more pairs
const AirBalloon: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s} rotation={[0, NOW * 0.3, 0.03 * Math.sin(NOW)]}><Built g={build("bd-air", () => { const o: Part[] = []; for (let i = 0; i < 12; i++) o.push({ g: new THREE.SphereGeometry(0.5, 4, 22, (i / 12) * Math.PI * 2, Math.PI / 6, 0, 2.55), c: i % 2 ? "#E2783A" : "#FFF3DC" }); o.push({ g: BX(0.2, 0.16, 0.2, 0.03), c: "#A9744F", at: [0, -0.76, 0] }); for (const x of [-0.08, 0.08]) for (const z of [-0.08, 0.08]) o.push({ g: new THREE.CylinderGeometry(0.006, 0.006, 0.32, 6), c: "#8A5F3F", at: [x * 1.5, -0.55, z * 1.5], rot: [z * 2, 0, -x * 2] }); return o; })} mat={once("bd-airm", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide, envMapIntensity: 0.5 }))} /></group>;
const Tower: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.grows.start - 0.2, n = Math.min(30, 2 + Math.floor(28 * clamp01((t - s0 - 0.2) / (T.quick + 0.45 - s0)))), nf = Math.min(30, 2 + 28 * clamp01((t - s0 - 0.2) / (T.quick + 0.45 - s0))), u = 0.0062, hp = pairs(nf) * u, hn = nf * u;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.86, 0], h: 2.35, yaw: 0.1, pitch: 0.09 }, { at: s0 + 0.4, dur: 3.3, c: [0, 1.42, 0], h: 3.9, yaw: -0.04, pitch: 0.03 }]);
  const list: Guest[] = Array.from({ length: 30 }, (_, i) => { const k = i < n ? clamp01((nf - i) * 1.4) : 0; return { p: [-0.82 + ((i % 6) - 2.5) * 0.155, hn, 0.35 - Math.floor(i / 6) * 0.19] as V3, id: i + 1, s: 0.38 * Math.min(1, k * 1.2), hop: 0.14 * Math.sin(Math.PI * Math.min(1, k)) * (k < 1 ? 1 : 0) }; });
  const slab = Math.floor(pairs(n) / 9);
  const pose: ToyPose = { arms: [{ to: [-0.42, 1.42 + 0.05 * Math.sin(t * 13), 0.05], pole: [-1, -0.4, 0] }, { to: [0.42, 1.42 + 0.05 * Math.cos(t * 13), 0.05], pole: [1, -0.4, 0] }], face: { open: 0.8, brow: 1, smile: 0, look: [-0.4, -0.8] }, lean: 0.04 * Math.sin(t * 9), side: 0.06 * Math.sin(t * 7) };
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={3.2} floor={false} bg="#BFE3F3" {...SOFT}>
        <Backdrop c={DAY} y={2.2} h={9} /><Hills z={-6} /><Tree at={[-2.2, 0, -2.4]} s={0.75} /><Tree at={[2.3, 0, -2.2]} s={0.8} c="#5E9A50" /><Tree at={[-0.9, 0, -3.4]} s={0.62} p c="#7FB866" /><Tree at={[1.6, 0, -3.6]} s={0.66} p /><AirBalloon at={[-1.15 + 0.12 * (t - s0), 2.35 + 0.16 * (t - s0), -2.2]} s={0.62} />
        <RBox at={[0, -0.06, 5.5]} size={[14, 0.12, 17]} r={0.02} mat={clay("#A9C98A", { rough: 0.95 })} />
        <RBox at={[-0.82, hn / 2, 0]} size={[1.02, Math.max(0.02, Math.round(hn * 100) / 100), 1.1]} r={0.008} mat={clay("#F3E9DB", { rough: 0.7 })} />
        <Guests list={list} />
        <Many geo={once("bd-slab", () => BX(0.62, 9 * 0.0062 * 0.86, 0.62, 0.014))} mat={clay("#FFFFFF", { rough: 0.5, coat: 0.2 })} items={Array.from({ length: 50 }, (_, i) => ({ m: i <= slab ? mat4([0.8 + 0.012 * Math.sin(i * 2.3), (Math.min(i + 0.5, pairs(nf) / 9 - 0.5)) * 9 * u, 0], [0, 0.05 * Math.sin(i * 1.7), 0]) : mat4([0, 0, 0], [0, 0, 0], 0.0001), c: i % 2 ? FREE : "#5FA5E4" }))} />
        <Person at={[0.8, hp + 0.005, 0]} scale={0.5} look={HERO} pose={pose} />
        {[[-1.3, 2.7, -2], [1.6, 3.1, -2.4], [0.2, 3.5, -2.2]].map(([x, y, z], i) => <group key={i} position={[x + 0.08 * Math.sin(t * 0.7 + i), y, z]}>{[[0, 0, 0.26], [0.26, -0.05, 0.2], [-0.26, -0.05, 0.19], [0.08, 0.13, 0.18]].map(([a, b, r], k) => <Ball key={k} at={[a, b, 0]} r={[r, r * 0.8, r * 0.7]} mat={clay("#FFFFFF", { rough: 0.95 })} shadow={false} />)}</group>)}
      </Studio>
      <Tag p={[-0.84, 0, 0.6]} view={cam} dy={12} on={pop(t, T.grows.start)} size={50}>{n} մարդ</Tag>
      <Tag p={[0.82, 0, 0.6]} view={cam} dy={12} on={pop(t, T.grows.start + 0.3)} size={50} bg="#BFDCF6">{pairs(n)} զույգ</Tag>
    </>
  );
};
const ROWS = 7, PER = 10;
const Hall: React.FC<ShotP> = ({ t, T }) => {
  const k50 = smooth((t - T.c50 + 0.25) / 0.7), k70 = smooth((t - T.c70 + 0.25) / 0.7), count = 30 + 20 * k50 + 20 * k70, p = match(count) * smooth((t - T.c30 - 0.3) / (T.p71 - T.c30 + 0.1)), CKY = 1.78;
  const list: Guest[] = Array.from({ length: ROWS * PER }, (_, i) => { const r = Math.floor(i / PER), c = i % PER, k = r < 3 ? 1 : r < 5 ? clamp01(k50 * 1.8 - (c / PER) * 0.5 - (r - 3) * 0.25) : clamp01(k70 * 1.8 - (c / PER) * 0.5 - (r - 5) * 0.25); return { p: [(c - 4.5) * 0.222 + (r % 2 ? 0.05 : -0.05), 0.62 - r * 0.27, -0.6 + r * 0.32] as V3, id: i + 1, s: 0.5 * k, hop: 0.2 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0) + 0.05 * bump(t, (r < 3 ? T.p71 : r < 5 ? T.p97 : T.sure) + 0.02 * c, 0.4), up: 0.8 * bump(t, (r < 3 ? T.p71 : r < 5 ? T.p97 : T.sure) + 0.02 * c, 0.7), turn: 0.2 * Math.sin(t * 0.8 + i * 1.9) }; });
  const cam = shotAt(t, [{ at: 0, c: [0, 1.42, 0], h: 2.75, yaw: 0.12, pitch: 0.05 }, { at: T.c30 - 0.2, dur: 4.6, c: [0, 1.42, 0], h: 2.6, yaw: -0.04, pitch: 0.06 }, { at: T.c50 - 0.3, dur: 1.0, c: [0, 1.18, 0], h: 3.05, yaw: 0.04, pitch: 0.08 }, { at: T.c70 - 0.3, dur: 1.0, c: [0, 0.92, 0], h: 3.5, yaw: -0.03, pitch: 0.1 }]);
  const web = smooth((t - T.n435 + 0.2) / 0.9) * (1 - ramp(t, T.p71 - 0.3, 0.4)), P30 = allPairs(30), shown = t > T.c70 - 0.1 ? 70 : t > T.c50 - 0.1 ? 50 : 30, big = t > T.c70 ? T.sure - 0.75 : t > T.c50 ? T.p97 : T.p71;
  return (
    <>
      <Studio view={cam} at={[0, 0.6, 0]} area={2.9} floor={false} bg="#BFD9CE" {...SOFT}>
        <RBox at={[0, 1.8, -1.35]} size={[10, 7, 0.1]} r={0.01} mat={clay("#BFD9CE", { rough: 0.95 })} />{[-1.72, 1.72].map((x) => <group key={x} position={[x, 2.4, -1.28]}><RBox at={[0, 0, 0]} size={[0.72, 0.96, 0.03]} r={0.01} mat={clay("#CDEBFA", { emissive: "#CDEBFA", glow: 0.4 })} />{[[0, 0.48, 0.84, 0.07], [0, -0.49, 0.9, 0.08], [-0.36, 0, 0.07, 0.96], [0.36, 0, 0.07, 0.96], [0, 0, 0.035, 0.96], [0, 0.1, 0.72, 0.035]].map(([a, b, c, d], i) => <RBox key={i} at={[a, b, 0.045]} size={[c, d, 0.05]} r={0.012} mat={clay("#FFFFFF")} />)}</group>)}<Sunlight at={[-1.62, 0.75, -1.29]} s={1.3} k={0.42} /><Sunlight at={[1.0, 0.7, -1.29]} s={1.3} k={0.42} />
        <RBox at={[0, 2.42, -1.27]} size={[2.35, 0.85, 0.05]} r={0.02} mat={clay("#B98556")} /><RBox at={[0, 2.42, -1.245]} size={[2.23, 0.73, 0.05]} r={0.01} mat={clay("#3F7A62", { rough: 0.95 })} />
        <Words at={[0, 2.44, -1.212]} h={0.62} max={2.7} color="#F6FBF4">{`${group(pairs(shown))} զույգ`}</Words>
        <RBox at={[0, CKY - 0.03, -1.05]} size={[2.4, 0.05, 0.5]} r={0.015} mat={clay("#FFFFFF")} />
        <LongCake at={[0, CKY, -1.03]} L={2.1} p={p} t={t} glow={0.6 * bump(t, big, 1.0)} />
        {Array.from({ length: ROWS }, (_, r) => <RBox key={r} at={[0, 0.62 - r * 0.27 - 0.5, -0.6 + r * 0.32]} size={[r < 3 ? 2.6 : 2.6 * (r < 5 ? Math.max(0.01, Math.round(k50 * 20) / 20) : Math.max(0.01, Math.round(k70 * 20) / 20)), 1.0, 0.33]} r={0.004} mat={clay(r % 2 ? "#D9B48A" : "#E3C29C", { rough: 0.9 })} />)}
        <Guests list={list} />
        <Person at={[-1.42, 0.75 - 0.35 * k50 - 0.3 * k70, -0.72]} yaw={0.5} scale={0.62} look={{ top: "#C65B4E", legs: "#4C4654", hair: "#4A3428", style: "bun", logo: false }} pose={{ arms: [{ to: [-0.24, 1.0, 0.2], pole: [-1, -0.5, 0] }, { to: [0.36, 1.46 + 0.05 * Math.sin(t * 5), 0.16], pole: [1, -0.4, 0] }], head: { yaw: 0.25, roll: 0.05 * Math.sin(t * 2) }, face: { smile: 1, open: 0.5 * Math.abs(Math.sin(t * 7)) * (t < T.c50 ? 1 : 0), brow: 0.6, look: [0.6, 0.3] } }} hands={[{ i: 1, dir: [0.7, 0.7, 0.1], up: [0, -0.3, -1], pose: "point" }]} />
        <RBox at={[-1.42, 0.75 - 0.35 * k50 - 0.3 * k70 - 0.5, -0.72]} size={[0.5, 1.0, 0.4]} r={0.02} mat={clay("#D9B48A", { rough: 0.9 })} />
        {web > 0.02 ? <Threads max={P30.length} list={P30.map(([i, j], k) => { const a = headAt(list[i]), b = headAt(list[j]); a[2] += 0.04; b[2] += 0.04; return { a, b, c: FREE, r: 0.0034, k: clamp01(web * 1.7 - (k / P30.length) * 0.7) }; })} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.c30 - 0.05)} size={64}>{shown} մարդ</Tag>
      <Tag p={[-0.62, CKY + 0.05, -0.8]} view={cam} dy={4} on={pop(t, big - 0.1)} size={70} bg="#FBC7DB">{pct(match(shown), shown === 70 ? 1 : 0)}</Tag>
    </>
  );
};

// ================================================================ the World Cup of 2018: 32 squads of 23
const KITS = ["#D94F4F", "#4E9A5E", "#E9E4DA", "#F0A83C", "#7A5AA8", "#2F6F8F", "#C97A3F", "#8FB56A", "#B0413E", "#5A6B8C"];
const PITCHX = 0.46, PITCHZ = 0.62;
const cellP = (r: number, c: number): [number, number] => [(c - 3.5) * PITCHX, (r - 1.5) * PITCHZ];
const isShared = (r: number, c: number) => SHARED.findIndex(([a, b]) => a === r && b === c);
const pitchG = () => build("bd-pitch", () => { const o: Part[] = []; for (let i = 0; i < 10; i++) o.push({ g: BX(0.62, 0.06, 4.4), c: i % 2 ? "#6DAE5B" : "#79BB66", at: [-2.79 + i * 0.62, -0.03, 0] }); const w = "#F4FAF0"; o.push({ g: BX(0.03, 0.01, 3.6), c: w, at: [0, 0.004, 0] }, { g: BX(5.6, 0.01, 0.03), c: w, at: [0, 0.004, 1.8] }, { g: BX(5.6, 0.01, 0.03), c: w, at: [0, 0.004, -1.8] }, { g: BX(0.03, 0.01, 3.63), c: w, at: [-2.8, 0.004, 0] }, { g: BX(0.03, 0.01, 3.63), c: w, at: [2.8, 0.004, 0] }, { g: new THREE.TorusGeometry(0.55, 0.014, 6, 60).rotateX(Math.PI / 2), c: w, at: [0, 0.0, 0] }); return o; });
const Football: React.FC<{ at: V3; r: number; rot?: V3 }> = ({ at, r, rot }) => <group position={at} rotation={rot} scale={r}><Ball at={[0, 0, 0]} r={1} mat={gloss("#FFFFFF")} /><Many geo={once("bd-pent", () => new THREE.CylinderGeometry(0.33, 0.36, 0.1, 5))} mat={gloss("#2B2530")} items={(() => { const f = (1 + Math.sqrt(5)) / 2, v: V3[] = []; for (const a of [-1, 1]) for (const b of [-f, f]) v.push([0, a, b], [a, b, 0], [b, 0, a]); return v.map((p) => { const d = new THREE.Vector3(...p).normalize(); return { m: new THREE.Matrix4().compose(d.clone().multiplyScalar(0.965), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), new THREE.Vector3(1, 1, 1)) }; }); })()} /></group>;
const FANS: Body[] = Array.from({ length: 5 * 26 }, (_, i) => { const q = Math.floor(i / 26); return { x: ((i % 26) - 12.5) * 0.27 + (q % 2 ? 0.1 : 0), z: -2.62 - 0.4 * q, y: 0.4 + 0.44 * q, s: 0.3, id: i + 900 }; });
const Cup: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.foot.start, zoom = during2(t, T.each - 0.1, T.born2 - 0.2, 0.7), split = smooth((t - T.t16 - 0.62) / 0.75);
  const cam = shotAt(t, [{ at: 0, c: [0.2, 0.35, 1.2], h: 1.5, yaw: 0.25, pitch: 0.2 }, { at: s0, dur: 1.3, c: [0, 0.25, 0.9], h: 1.7, yaw: 0.1, pitch: 0.25 }, { at: T.russia - 0.2, dur: 1.8, c: [0, 0.0, 0.05], h: 4.3, yaw: 0.05, pitch: 0.72 }, { at: T.t32, dur: 1.6, c: [0, 0.0, 0.0], h: 4.15, yaw: 0, pitch: 0.75 }, { at: T.each - 0.15, dur: 0.8, c: [cellP(3, 3)[0], 0.135, cellP(3, 3)[1]], h: 0.6, yaw: 0.06, pitch: 0.24 }, { at: T.born2 - 0.35, dur: 0.9, c: [0, 0.0, 0.0], h: 4.15, yaw: 0, pitch: 0.75 }]);
  const inAt = (r: number, c: number) => T.russia + 0.55 + (c * 0.24 + r * 0.1), hitAt = (k: number) => T.born2 + 0.35 + (k / 16) * (T.t16 + 0.1 - T.born2 - 0.35);
  const target = (r: number, c: number): [number, number] => { const k = isShared(r, c), home = cellP(r, c); let i = k; if (k < 0) { i = 0; for (let cc = 0; cc < 8; cc++) for (let rr = 0; rr < 4; rr++) { if (cc === c && rr === r) { const q = cellP(i % 4, 4 + Math.floor(i / 4)); return [lerp(home[0], q[0] + 0.16, split), lerp(home[1], q[1], split)]; } if (isShared(rr, cc) < 0) i++; } } const q = cellP(i % 4, Math.floor(i / 4)); return [lerp(home[0], q[0] - 0.16, split), lerp(home[1], q[1], split)]; };
  const teams = Array.from({ length: SQUADS }, (_, q) => { const r = q % 4, c = Math.floor(q / 4), k = isShared(r, c), [x, z] = target(r, c), a = pop(t, inAt(r, c)), hit = k >= 0 ? smooth((t - hitAt(k)) / 0.2) : 0; return { q, r, c, k, x, z, a, hit }; });
  const nHit = teams.filter((x) => x.hit > 0.5).length, tiny = zoom < 0.5;
  const members: Guest[] = teams.flatMap(({ q, x, z, a, hit, k }) => Array.from({ length: N }, (_, i) => { const r = i < 8 ? 0 : i < 16 ? 1 : 2, w = r === 2 ? 7 : 8, c = r === 2 ? i - 16 : i % 8; const pr = hit > 0.5 && (i === 3 || i === 12); return { p: [x + (c - (w - 1) / 2) * 0.05, 0.02 + (2 - r) * 0.045, z - 0.07 + r * 0.07] as V3, id: q * 23 + i + 1, s: 0.115 * Math.min(1.05, a), shirt: KITS[(q * 3 + (q >> 3)) % 10], legs: q % 2 ? "#FFFFFF" : "#3F4A5C", style: [0, 0, 3, 2][(q + i * 5) % 4] === 2 ? 0 : [0, 0, 3, 0][(q + i * 5) % 4], hop: pr ? 0.05 * Math.abs(Math.sin((t - hitAt(k)) * 7)) : 0.012 * bump(t, T.f23 + 0.02 * i, 0.4), up: pr ? 1 : 0 }; }));
  return (
    <>
      <Studio view={cam} at={[0, 0, 0]} area={tiny ? 3.3 : 1.2} floor={false} bg="#79BB66" {...SOFT}>
        <Built g={pitchG()} mat={painted(0.95)} />{tiny ? <><RBox at={[0, 0.12, -2.25]} size={[6.4, 0.3, 0.06]} r={0.01} mat={clay("#3F6FB0")} />{[0, 1, 2, 3, 4].map((q) => <RBox key={q} at={[0, 0.14 + 0.22 * q, -2.65 - 0.4 * q]} size={[7.4, 0.5 + 0.44 * q, 0.42]} r={0.01} mat={clay(q % 2 ? "#8E9CC0" : "#A5B2D2")} />)}<Folk people={FANS} hop={(i) => 0.07 * Math.max(0, Math.sin(t * 5 + FANS[i].x * 1.6))} /></> : null}<RBox at={[0, -0.09, 3.5]} size={[16, 0.05, 21]} r={0.01} mat={clay("#79BB66", { rough: 1 })} />
        {t < T.russia + 1.2 ? <Football at={[lerp(-1.4, 0.95, smooth((t - s0 + 0.1) / 1.5)), 0.17 + 0.25 * Math.abs(Math.sin((t - s0) * 4.2)) * Math.max(0, 1 - (t - s0) / 1.5), 1.3]} r={0.17 * (1 - smooth((t - T.russia - 0.3) / 0.7))} rot={[0, 0, -(t - s0) * 7]} /> : null}
        <Many geo={once("bd-mat", () => BX(0.445, 0.03, 0.54, 0.012))} mat={clay("#FFFFFF", { rough: 0.8 })} items={teams.map(({ x, z, a, hit }) => ({ m: mat4([x, 0.008, z + 0.05], [0, 0, 0], [a, 1, a]), c: hit > 0.5 ? HIT : "#F7F1E4" }))} />
        <Many geo={once("bd-riser", () => fuse([BX(0.41, 0.045, 0.14, 0).clone().translate(0, 0.045, -0.035), BX(0.41, 0.045, 0.07, 0).clone().translate(0, 0.09, -0.07)]))} mat={clay("#FFFFFF", { rough: 0.8 })} items={teams.map(({ x, z, a, hit }) => ({ m: mat4([x, 0, z], [0, 0, 0], a), c: hit > 0.5 ? "#F7A6C4" : "#E6DDCB" }))} />
        <Guests list={members} />
        <Many geo={once("bd-bal", () => fuse([ball(0, 0.36, 0, 0.082, 0.1, 0.082, 20, 14), new THREE.CylinderGeometry(0.004, 0.004, 0.24, 6).translate(0, 0.14, 0)]))} mat={gloss(HIT, { rough: 0.2, coat: 1 })} items={teams.filter((q) => q.k >= 0).map(({ x, z, hit, k }) => ({ m: mat4([x + 0.012 * Math.sin(t * 2 + k), 0.04, z - 0.1], [0, 0, 0.06 * Math.sin(t * 2.3 + k)], Math.max(0.0001, hit * (1 + 0.25 * bump(t, hitAt(k) + 0.1, 0.35)))) }))} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.russia) * (1 - ramp(t, T.t32 - 0.2, 0.2))} size={50}>աշխարհի առաջնություն, 2018</Tag>
      <Tag x={540} y={236} on={pop(t, T.t32 - 0.05) * (1 - ramp(t, T.each - 0.15, 0.2))} size={66}>{SQUADS} հավաքական</Tag>
      <Tag x={540} y={236} on={pop(t, T.f23 - 0.15) * (1 - ramp(t, T.born2 - 0.3, 0.2))} size={66}>{N} ֆուտբոլիստ</Tag>
      <Tag x={540} y={236} on={pop(t, T.born2 + 0.1)} size={80} bg="#FBC7DB">{nHit} / {SQUADS}</Tag>
    </>
  );
};
const during2 = (t: number, a: number, b: number, e: number) => clamp01((t - a) / e) * clamp01((b - t) / e);
const Twins: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.true2 + 0.1, look = smooth((t - T.twins + 0.1) / 0.4), hug = smooth((t - T.bros + 0.1) / 0.5), X = lerp(0.33, 0.235, hug);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.4, yaw: -0.16, pitch: 0.06 }, { at: s0, dur: 3.8, c: [0, 0.98, 0], h: 2.0, yaw: 0.06, pitch: 0.05 }]);
  const lk: ToyLook = { top: "#D94F4F", legs: "#F4EFE6", hair: "#8A5A35", style: "short", logo: false, shoes: "#3B3642" };
  const pose = (q: 1 | -1): ToyPose => ({ side: -q * 0.05 * hug, arms: q < 0 ? [{ to: [-0.3, 1.0 + 0.25 * hug, 0.2], pole: [-1, -0.5, 0] }, hug > 0.05 ? { to: [lerp(0.25, 0.5, hug), lerp(0.85, 1.32, hug), lerp(0.05, -0.12, hug)], pole: [0.3, -0.3, -1] } : { swing: 0.05, bend: 0.2 }] : [hug > 0.05 ? { to: [lerp(-0.25, -0.5, hug), lerp(0.85, 1.24, hug), lerp(0.05, -0.14, hug)], pole: [-0.3, -0.5, -1] } : { swing: 0.05, bend: 0.2 }, { to: [0.3, 1.0 + 0.25 * hug, 0.2], pole: [1, -0.5, 0] }], head: { yaw: -q * 0.62 * look * (1 - hug * 0.75), roll: q * 0.06 * hug }, face: { smile: 1, open: look > 0.3 && hug < 0.4 ? 0.5 : 0, brow: 0.7 * look, look: [-q * 0.6 * look * (1 - hug), 0] } });
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.0} floor={false} bg="#BFE0F2" {...SOFT}>
        <RBox at={[0, -0.05, 5.25]} size={[12, 0.1, 17.5]} r={0.01} mat={clay("#79BB66", { rough: 1 })} />
        <RBox at={[0, 0.95, -2.4]} size={[9, 1.0, 0.3]} r={0.02} mat={clay("#7E93B8")} />{[0, 1, 2].map((r) => <group key={r} position={[0, 1.1 + 0.42 * r, -2.7 - 0.5 * r]}><Folk people={Array.from({ length: 21 }, (_, i) => ({ x: (i - 10) * 0.36 + 0.1 * (r % 2), z: 0, y: 0.03 * Math.abs(Math.sin(t * 5 + i * 1.3 + r)), s: 0.62, id: i + r * 21 + 700 }))} /></group>)}
        {([-1, 1] as const).map((q) => <Person key={q} at={[q * X, 0, 0]} yaw={-q * 0.12} look={lk} pose={pose(q)} hands={q < 0 ? [{ i: 0, dir: [-0.2, 0.9, 0.4], up: [0, 0.3, -1], pose: "open" }] : [{ i: 1, dir: [0.2, 0.9, 0.4], up: [0, 0.3, -1], pose: "open" }]} />)}
        <Football at={[0.0, 0.13, 0.42]} r={0.13} rot={[0.4, t, 0]} />
        {[-1, 1].map((q) => <Page key={q} n="17" month="հոկտեմբեր" band={HIT} at={[q * (X + 0.33), 1.44 + 0.25 * hug, 0.28]} s={0.32 * pop(t, T.twins - 0.35)} rot={[0, -q * 0.15, q * -0.06 + 0.04 * Math.sin(t * 4)]} />)}
        <Confetti at={[0, 1.6, 0.4]} t={t} t0={T.bros} n={60} s={1.1} seed="tw" />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.twins - 0.05)} size={66} bg="#FBC7DB">երկվորյակներ</Tag>
    </>
  );
};

// ================================================================ honest: the days are not equal, and it hardly matters
// a scheme: seven days of a week, a row of cradles for each; in 1977 New York the Sundays had the fewest births (FACTS.md 13)
const EVEN = 3, REAL = [4, 5, 4, 5, 4, 3, 2];
const Ward: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.honest.start, k = (i: number) => smooth((t - T.real - 0.15 - 0.13 * i) / 0.7), cam = shotAt(t, [{ at: 0, c: [-0.2, 0.62, 0], h: 2.0, yaw: 0.3, pitch: 0.3 }, { at: s0 - 0.1, dur: 3.8, c: [0, 0.62, -0.1], h: 2.62, yaw: 0.04, pitch: 0.36 }, { at: T.real - 0.1, dur: 3.4, c: [0.05, 0.66, -0.15], h: 2.5, yaw: -0.16, pitch: 0.4 }]);
  const cots = Array.from({ length: 7 }, (_, i) => i).flatMap((i) => Array.from({ length: 5 }, (_, j) => { const n = lerp(EVEN, REAL[i], k(i)), on = j < EVEN && t < T.real ? pop(t, s0 - 0.35 + 0.05 * (i + j)) : clamp01(n - j), x = (i - 3) * 0.335, z = 0.78 - j * 0.42, roll = j >= EVEN ? (1 - on) * -0.7 : 0; return { x, z: z + roll, on: Math.min(1, on), id: i * 5 + j, hop: 0.03 * bump(t, T.equal + 0.05 * i, 0.4) + (j >= EVEN ? 0.04 * bump(t, T.real + 0.5 + 0.13 * i, 0.5) : 0) }; }));
  const M = (q: typeof cots[number], at: V3, rot: V3 = [0, 0, 0], sc: number | V3 = 1) => mat4([q.x, q.hop, q.z], [0, 0, 0], Math.max(0.0001, q.on)).multiply(mat4(at, rot, sc)), BLANKET = ["#8FCBB0", "#F2B27C", "#B9A4DE", "#F3E3B8", "#9DBFA3"];
  const hd = (q: typeof cots[number]) => M(q, [0.012 * Math.sin(t * 1.7 + q.id * 2), 0.475, -0.075], [-0.62, 0.35 * Math.sin(t * 0.9 + q.id * 1.7), 0.12 * Math.sin(t * 1.3 + q.id)]), bl = (id: number) => Math.max(0.1, blink(id + 50)), cry = (id: number) => id % 4 === 1;
  const busy = smooth((t - T.some) / 0.5), nurse: ToyPose = { lean: 0.12, arms: [{ to: [-0.17, 1.0, 0.4], pole: [-1, -0.5, 0] }, { to: [0.17, 1.0, 0.4], pole: [1, -0.5, 0] }], head: { yaw: 0.35 * Math.sin(t * 1.6), pitch: 0.12 }, face: { smile: busy > 0.5 ? 0 : 0.9, open: 0.6 * busy, brow: 0.4 + 0.6 * busy, sweat: busy > 0.5 ? t * 0.9 : 0, look: [0.5 * Math.sin(t * 1.6), -0.6] } };
  return (
    <>
      <Studio view={cam} at={[0, 0.5, -0.2]} area={2.4} floor={false} bg="#A9CFCF" {...SOFT}>
        <RBox at={[0, 1.8, -1.7]} size={[10, 5, 0.1]} r={0.01} mat={clay("#A9CFCF", { rough: 0.95 })} /><RBox at={[0, 0.36, -1.63]} size={[10, 0.74, 0.04]} r={0.01} mat={clay("#DDEBE4", { rough: 0.9 })} /><RBox at={[0, 0.75, -1.61]} size={[10, 0.05, 0.06]} r={0.014} mat={clay("#FFFFFF")} />
        <RBox at={[0, -0.05, 6.15]} size={[10, 0.1, 15.7]} r={0.01} mat={clay("#D7B48C", { rough: 0.8 })} /><Many geo={once("bd-tile", () => BX(0.012, 0.004, 5))} mat={clay("#C29C74")} shadow={false} items={Array.from({ length: 17 }, (_, i) => ({ m: mat4([(i - 8) * 0.335 + 0.1675, 0.001, 0.8]) }))} />
        {[-1.95, 1.95].map((x) => <group key={x} position={[x, 1.65, -1.63]}><RBox at={[0, 0, 0]} size={[0.8, 1.1, 0.03]} r={0.01} mat={clay("#CDEBFA", { emissive: "#CDEBFA", glow: 0.4 })} />{[[0, 0.55, 0.92, 0.07], [0, -0.56, 0.98, 0.08], [-0.4, 0, 0.07, 1.1], [0.4, 0, 0.07, 1.1], [0, 0, 0.035, 1.1], [0, 0.12, 0.8, 0.035]].map(([a, b, c, d], i) => <RBox key={i} at={[a, b, 0.045]} size={[c, d, 0.05]} r={0.012} mat={clay("#FFFFFF")} />)}</group>)}<Sunlight at={[-1.5, 0.012, -0.9]} s={1.9} k={0.3} flat /><Plant at={[-1.65, 0, -1.2]} s={1.25} />
        {Array.from({ length: 7 }, (_, i) => <Page key={i} n={String(i + 1)} band={i === 6 ? "#E58A4E" : "#7E6BB5"} rings at={[(i - 3) * 0.375, 1.4 + 0.03 * bump(t, T.equal + 0.05 * i, 0.4), -1.52]} s={0.3} />)}
        <Many geo={once("bd-tub", () => fuse([BX(0.27, 0.1, 0.36, 0.035), BX(0.02, 0.3, 0.02).clone().translate(0.11, -0.2, 0.14), BX(0.02, 0.3, 0.02).clone().translate(-0.11, -0.2, 0.14), BX(0.02, 0.3, 0.02).clone().translate(0.11, -0.2, -0.14), BX(0.02, 0.3, 0.02).clone().translate(-0.11, -0.2, -0.14)]))} mat={clay("#FFFFFF", { rough: 0.45, coat: 0.3 })} items={cots.map((q) => ({ m: M(q, [0, 0.36, 0]) }))} />
        <Many geo={once("bd-pil", () => ball(0, 0, 0, 0.105, 0.04, 0.07))} mat={clay("#FFFFFF", { rough: 0.95 })} items={cots.map((q) => ({ m: M(q, [0, 0.425, -0.1]) }))} />
        <Many geo={once("bd-blk", () => fuse([ball(0, 0, 0, 0.098, 0.058, 0.13), ball(0, -0.012, 0.02, 0.12, 0.045, 0.145)]))} mat={clay("#FFFFFF", { rough: 0.95 })} items={cots.map((q) => ({ m: M(q, [0, 0.42 + 0.004 * Math.sin(t * 2.4 + q.id), 0.05]), c: BLANKET[q.id % 5] }))} />
        <Many geo={once("bd-bh", () => fuse([ball(0, 0, 0, 0.088, 0.082, 0.08, 26, 18), ball(-0.087, -0.005, 0, 0.013, 0.018, 0.014, 8, 6), ball(0.087, -0.005, 0, 0.013, 0.018, 0.014, 8, 6), ball(0, -0.012, 0.081, 0.009, 0.008, 0.008, 8, 6)]))} mat={clay("#FFFFFF", { rough: 0.55 })} items={cots.map((q) => ({ m: hd(q), c: ["#FAD2B8", "#F3C09A", "#FCDCC8", "#A87350", "#F6CBA8"][(q.id * 3) % 5] }))} />
        <Many geo={once("bd-be", () => fuse([-1, 1].map((q) => ball(q * 0.032, 0.006, 0.0735, 0.0125, 0.015, 0.007, 10, 8))))} mat={gloss("#2B2530")} shadow={false} items={cots.map((q) => ({ m: hd(q).multiply(mat4([0, 0, 0], [0, 0, 0], [1, cry(q.id) && busy > 0.3 ? 0.18 : bl(q.id), 1])) }))} />
        <Many geo={once("bd-bc", () => fuse([-1, 1].map((q) => ball(q * 0.052, -0.022, 0.06, 0.018, 0.013, 0.01, 8, 6))))} mat={clay("#F0907F", { opacity: 0.5 })} shadow={false} items={cots.map((q) => ({ m: hd(q) }))} />
        <Many geo={once("bd-bm", () => ball(0, -0.034, 0.072, 0.012, 0.008, 0.006, 10, 8))} mat={gloss("#A83B4B")} shadow={false} items={cots.map((q) => ({ m: hd(q).multiply(mat4([0, cry(q.id) ? 0.034 * busy * 0.6 : 0, 0], [0, 0, 0], [1 + (cry(q.id) ? 0.5 * busy : 0), 1 + (cry(q.id) ? (0.8 + 0.5 * Math.sin(t * 14 + q.id)) * busy : 0), 1])) }))} />
        <Many geo={once("bd-bt", () => fuse([ball(0, 0.082, 0.01, 0.03, 0.014, 0.03, 10, 8), ball(0.012, 0.094, 0.018, 0.012, 0.012, 0.012, 8, 6)]))} mat={clay("#FFFFFF", { rough: 0.8 })} items={cots.map((q) => ({ m: hd(q), c: HAIRC[q.id % 8] }))} />
        <Person at={[1.32, 0, lerp(-0.6, -0.95, busy)]} yaw={-0.75} scale={0.72} look={{ top: "#6FB3A5", legs: "#6FB3A5", hair: "#6B3A2E", style: "bun", logo: false }} pose={nurse} hands={[{ i: 0, dir: [0.1, 0, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [-0.1, 0, 1], up: [0, 1, 0], pose: "open" }]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.all - 0.05) * (1 - ramp(t, T.real - 0.2, 0.2))} size={58}>բոլոր օրերը հավասար</Tag>
      <Tag x={540} y={236} on={pop(t, T.some - 0.05)} size={58} bg="#FFE2C4">որոշ օրերին՝ ավելի շատ</Tag>
      <Tag x={860} y={1060} on={pop(t, T.real + 0.2)} size={36} bg="#FFF7EE">սխեմա</Tag>
    </>
  );
};
const Loupe: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.little + 0.1) / 0.9), p = lerp(match(N), NY77, k), L = 2.0, at: V3 = [0, 0.74, 0.32], ex = (q: number) => at[0] - L / 2 + q * L;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.14, 0], h: 2.2, yaw: 0.1, pitch: 0.12 }, { at: T.but - 0.1, dur: 1.4, c: [0, 1.12, 0], h: 1.95, yaw: 0, pitch: 0.14 }, { at: T.little - 0.3, dur: 2.6, c: [0.02, 1.1, 0], h: 1.85, yaw: -0.04, pitch: 0.14 }]);
  const near = smooth((t - T.but - 0.2) / 0.6), e = screenOf([ex(match(N)), at[1] + 0.2, at[2] + 0.17], cam), lx = lerp(980, e.x + 6, near), ly = lerp(700, 935, near), R = 320;
  const pose: ToyPose = { lean: 0.2 * near, arms: [{ to: [-0.25, 0.86, 0.36], pole: [-1, -0.4, -0.2] }, { to: [lerp(0.28, 0.4, near), lerp(0.86, 1.03, near), 0.36], pole: [1, -0.5, -0.1] }], head: { pitch: 0.22, yaw: 0.05 }, face: { worry: 0.4, look: [0, -0.9], brow: 0.8 * near, smile: 0.3, open: 0.4 * k } };
  const edge = (q: number, c: string, r: number) => <Seg a={[ex(q), at[1] + 0.225, at[2] - 0.17]} b={[ex(q), at[1] + 0.225, at[2] + 0.17]} r={r} mat={clay(c, { emissive: c, glow: 0.3 })} shadow={false} />;
  return (
    <>
      <Studio view={cam} at={[0, 1.0, 0]} area={1.9} floor={false} bg={WALL} {...SOFT}>
        <PartyRoom t={t} z={-1.3} /><Table at={[0, 0, 0.28]} w={2.4} d={0.6} color="#FFF6EC" />
        <Person at={[0, 0, -0.33]} look={HERO} pose={pose} hands={[{ i: 0, dir: [0.1, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }, { i: 1, dir: [-0.2, -0.2, 1], up: [0.3, 1, 0.2], pose: "fist" }]} />
        <LongCake at={at} L={L} p={p} t={t} />
      </Studio>
      {near > 0.02 ? (() => { const h = screenOf([0.41, 1.06, 0.08], cam), d = Math.hypot(h.x - lx, h.y - ly) || 1, ux = (h.x - lx) / d, uy = (h.y - ly) / d, q = R / 2 + 8; return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><line x1={lx + ux * q} y1={ly + uy * q} x2={h.x} y2={h.y} stroke="#8A5F3F" strokeWidth={34} strokeLinecap="round" /><line x1={lx + ux * q} y1={ly + uy * q} x2={lx + ux * (q + 34)} y2={ly + uy * (q + 34)} stroke="#B98A34" strokeWidth={26} strokeLinecap="round" /></svg>; })() : null}
      <Peep x={lx} y={ly} w={R} h={R} round on={near} line="#D2A64C" border={16} bg="#FBEFE4" view={{ pos: [ex(match(N)) + 0.004, at[1] + 1.1, at[2] + 1.35], look: [ex(match(N)) + 0.004, at[1] + 0.2, at[2] + 0.02], fov: 2.7 }} at={[0, 0.9, 0.3]} area={0.8}>
        <LongCake at={at} L={L} p={p} t={t} flag={false} />{edge(match(N), "#FFFFFF", 0.0011)}{k > 0.05 ? edge(p, "#8E1F52", 0.0011) : null}
      </Peep>
      <Tag x={540} y={236} on={pop(t, T.but + 0.1)} size={66} bg="#FBC7DB">{k < 0.05 ? pct(match(N), 1) : `${pct(match(N), 1)} → ${pct(NY77, 1)}`}</Tag>
    </>
  );
};

const HOOK = "23 մարդ,|նույն ծննդյան օ՞րը", NAME = "Ծննդյան օրերի|պարադոքս", CLOSE = "Զուգադիպությունը|հազվադեպ չէ,|երբ զույգերը շատ են";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  NOW = t;
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Party], [T.you.start - 0.06, Doubt], [T.here - 0.35, Fan], [T.chance - 0.15, Slice], [T.toHalf - 0.15, Flood], [T.pairs.start - 0.06, Ring], [T.enter.start - 0.3, Enter], [T.grows.start - 0.3, Tower], [T.c30 - 0.15, Hall], [T.foot.start - 0.06, Cup], [T.true2 + 0.12, Twins], [T.honest.start - 0.3, Ward], [T.but - 0.15, Loupe], [T.take.start - 0.06, Party], [end + 0.25, Party]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const h0 = t < T.half ? 1 - ramp(t, T.half - 0.4, 0.3) : 0;
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.02, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {h0 > 0 ? <Title text={HOOK} on={h0} size={92} /> : null}
      {t > T.name - 0.2 && t < T.grows.start ? <Title text={NAME} on={ramp(t, T.name - 0.15, 0.35) * (1 - ramp(t, T.grows.start - 0.5, 0.2))} size={84} /> : null}
      {t > T.coin - 0.1 && t < end + 0.3 ? <Title text={CLOSE} on={ramp(t, T.coin, 0.4) * (1 - ramp(t, end, 0.25))} size={62} y={150} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={92} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.two, name: "ding" }, { t: T.half + 0.1, name: "pop" }, { t: T.six, name: "ding" }, { t: T.toHalf + 0.1, name: "whoosh" }, { t: T.first + 0.35, name: "pluck1" }, { t: T.second + 0.3, name: "pluck2" }, { t: T.soOn, name: "swish" }, { t: T.p253, name: "ding" },
    { t: T.f364, name: "pluck1" }, { t: T.f363, name: "pluck2" }, { t: T.f362, name: "pluck3" }, { t: T.p51, name: "chime" }, { t: T.sure - 0.7, name: "ding" }, { t: T.t16 + 0.3, name: "ding" }, { t: T.day2 - 0.1, name: "pop" },
  ];
};
export const BIRTHDAY_PARADOX: StudioDef = { id: "BirthdayParadox3D", short: "birthday_paradox", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "yourself", "pairs", "enter", "grows", "football", "honest", "takeaway"] };
