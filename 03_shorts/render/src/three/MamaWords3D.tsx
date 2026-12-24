// mama_words: why "mother" sounds alike in languages that are not related (03_shorts/mama_words: script, PLAN.md, FACTS.md). 3D studio (DECISIONS #77, #81).
//   hook      three babies on one globe, at Dar es Salaam, in China and in Moscow, all say «մամա»; the thread between the languages tears
//   mouth     a man looks for the answer in dictionaries; the baby beside him has one in its mouth; the easiest move: a jaw that opens and shuts
//   sounds    the mouth cut open: lips shut + nose = «մ», open = «ա»; with a peg on the nose the same move gives «պա», «բա»
//   babble    about 7 months: the same syllable again and again; it is said to a teddy as gladly as to a duck
//   parents   the mother decides it is her name, repeats it, and wears it on her chest: now it is a word
//   nasal     why «մ» for the mother: Jakobson's guess (tagged «վարկած»): with a bottle in the mouth one can only hum
//   count     Murdock's 1072 words caught like butterflies; two walls of 100 blocks: 55 and 15 of them with «մ» or «ն»
//   georgia   next door the sign «մամա» hangs on the father, «դեդա» on the mother
//   armenian  «մայր» and «հայր» are not toy blocks but carved stone: one root, two branches, and a «պ» that turns into «հ»
//   close     «մամա» comes out of every baby's mouth anew; «մայր» is handed down from mother to mother
// Colours: blue = a sound through the nose (մ, ն), orange = a burst of the lips or the tongue (պ, բ, դ, տ), yellow = an open mouth (ա, ե), purple = mothers,
// green = fathers. Toy blocks = babble, carved stone = inherited words. Foreign words are written as in the old draft.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { PAPER, clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, H, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, W, clay, curveAt, gloss, metal, screenOf, shotAt } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Globe, globeWorld } from "./parts/globe";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Person as Person0, sit } from "./parts/person";
import type { PersonP } from "./parts/person";
import { babyAt } from "./parts/baby";
import { BX, Built, CY, SP, build, once } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Inst, Soft } from "./parts/air";
import { crown, mount, mountMat, trunk } from "./parts/rail";
import { Copies } from "./parts/folk";
import { Glasses, Table } from "./parts/things";
import { Call, Stamp } from "./parts/labels";
import { Peep } from "./parts/peep";
import RAW from "../data/mama_words.json";

const NOSE = "#2F8FD6", LIPS = "#F2801C", VOW = "#FFC93C", RED = "#D7263D", INK = "#2E2933";
const colOf = (c: string) => ("մն".includes(c) ? NOSE : "աե".includes(c) ? VOW : LIPS);
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const q10 = (x: number) => Math.round(clamp01(x) * 10) / 10;
// a mouth that opens and shuts n times from a on
const flap = (t: number, a: number, n: number, per = 0.3) => { const x = (t - a) / per; return x < 0 || x >= n ? 0 : Math.pow(Math.sin(Math.PI * (x % 1)), 0.75); };

const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const MOM: ToyLook = { top: "#8A6FC2", hair: "#5A3A2A", style: "bob", legs: "#4A5578", logo: false };
const DAD: ToyLook = { top: "#7FA95F", hair: "#3E2C26", style: "short", legs: "#5B5468", logo: false };
const MOM2: ToyLook = { top: "#A67FC9", hair: "#2A2126", style: "bun", legs: "#6A5A76", logo: false };
const DAD2: ToyLook = { top: "#8DB87C", hair: "#6B4A35", style: "curly", legs: "#4A4654", logo: false };

const times = (S: Timeline) => ({
  sw: S.at("hook", "Սուահիլիում"), ch: S.at("hook", "չինարենում"), ru: S.at("hook", "ռուսերենում"), mom: S.at("hook", "մայրիկին"), mama: S.at("hook", "մամա"), but: S.at("hook", "Բայց"), langs: S.at("hook", "լեզուներն"), kin: S.at("hook", "ազգական"), not: S.at("hook", "չեն"), how: S.at("hook", "Ինչպե՞ս"), same: S.at("hook", "նույն"), three: S.at("hook", "երեքում"),
  mouth: S.beat("mouth"), noDict: S.at("mouth", "չէ"), babyW: S.at("mouth", "երեխայի"), inMouth: S.at("mouth", "բերանում"), easy: S.at("mouth", "Ամենահեշտ"), jaw: S.at("mouth", "ծնոտը"), open: S.at("mouth", "բացել"), shut: S.at("mouth", "փակելն"),
  sounds: S.beat("sounds"), close1: S.at("sounds", "Փակիր"), lips: S.at("sounds", "շուրթերն"), air: S.at("sounds", "օդը"), nose: S.at("sounds", "քթով"), m: S.at("sounds", "մ»"), openM: S.at("sounds", "բացիր"), a: S.at("sounds", "ա»"), tog: S.at("sounds", "Միասին"), ma: S.at("sounds", "մա»"), again: S.at("sounds", "Նույն"), noNose: S.at("sounds", "առանց"), gives: S.at("sounds", "տալիս"), pa: S.at("sounds", "պա»"), or: S.at("sounds", "կամ"), ba: S.at("sounds", "բա»"),
  babble: S.beat("babble"), seven: S.at("babble", "7"), repeat: S.at("babble", "կրկնել"), baba: S.at("babble", "բաբա"), mama2: S.at("babble", "մամա"), dada: S.at("babble", "դադա"), isB: S.at("babble", "թոթովանք"), child: S.at("babble", "երեխան", 1), nothing: S.at("babble", "ոչինչ"), just: S.at("babble", "պարզապես"), tests: S.at("babble", "փորձարկում"),
  parents: S.beat("parents"), mean: S.at("parents", "իմաստը"), big: S.at("parents", "մեծերը"), says: S.at("parents", "Երեխան"), mama3: S.at("parents", "մամա"), mum: S.at("parents", "մայրիկը"), decides: S.at("parents", "որոշում"), calls: S.at("parents", "կանչում"), rep: S.at("parents", "կրկնել"), so: S.at("parents", "Այդպես"), chance: S.at("parents", "պատահական"), becomes: S.at("parents", "դառնում"), word: S.at("parents", "բառ", 1),
  nasal: S.beat("nasal"), mm: S.at("nasal", "մ»-ն"), often: S.at("nasal", "հաճախ"), toMom: S.at("nasal", "մայրիկին", 0), ling: S.at("nasal", "Լեզվաբան"), name: S.at("nasal", "Յակոբսոնը"), guess: S.at("nasal", "ենթադրել"), milk: S.at("nasal", "կաթ"), cant: S.at("nasal", "չի"), noseN: S.at("nasal", "քթով"), mmm: S.at("nasal", "մմմ"), acc: S.at("nasal", "Ըստ"), turns: S.at("nasal", "դառնում"), toMom2: S.at("nasal", "մայրիկին", 1), calling: S.at("nasal", "կանչելու"),
  count: S.beat("count"), anth: S.at("count", "Մարդաբան"), mur: S.at("count", "Մերդոքն"), world: S.at("count", "աշխարհի"), coll: S.at("count", "հավաքել"), n1072: S.at("count", "1072"), mot: S.at("count", "Մայր"), p55: S.at("count", "55%"), mL: S.at("count", "մ»"), fat: S.at("count", "հայր", 1), p15: S.at("count", "15%"), fathers: S.at("count", "Հայրերին"), pL: S.at("count", "պ»-ն"), tL: S.at("count", "տ»-ն"),
  georgia: S.beat("georgia"), nb: S.at("georgia", "հարևանների"), geo: S.at("georgia", "Վրացերենում"), mama4: S.at("georgia", "մամա"), dad: S.at("georgia", "հայրիկ"), mom4: S.at("georgia", "մայրիկը"), deda: S.at("georgia", "դեդա"), kids: S.at("georgia", "Երեխաներն"), same3: S.at("georgia", "վանկերն"), but2: S.at("georgia", "բայց"), which: S.at("georgia", "ծնողին"), dec: S.at("georgia", "որոշում"), adults: S.at("georgia", "մեծերը"),
  arm: S.beat("armenian"), mayr: S.at("armenian", "մայր»-ն"), hayr: S.at("armenian", "հայր»-ը"), bab: S.at("armenian", "թոթովանքից"), notB: S.at("armenian", "չեն"), mill: S.at("armenian", "հազարամյակների"), inh: S.at("armenian", "ժառանգություն"), mat: S.at("armenian", "մատեր"), pat: S.at("armenian", "պատեր", 0), old: S.at("armenian", "Նույն"), root: S.at("armenian", "արմատից"), lat2: S.at("armenian", "լատիներենում"), pat2: S.at("armenian", "պատեր", 1), arm2: S.at("armenian", "հայերենում"), pp: S.at("armenian", "պ»-ն"), hh: S.at("armenian", "հ»"), hayr2: S.at("armenian", "հայր", 1),
  close: S.beat("close"), notAll: S.at("close", "չէ"), kin2: S.at("close", "ազգականներ"), mama5: S.at("close", "Մամա"), sep: S.at("close", "առանձին"), mouth5: S.at("close", "բերանից"), mayr5: S.at("close", "մայր»-ը"), inh5: S.at("close", "ժառանգել"), anc: S.at("close", "նախնիներից"), end: S.beat("close").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ life and places
let NOW = 0; // the time of the frame, set once by the scene: blinking and breathing follow it
const blink = (seed: number) => { const per = 2.9 + 1.7 * random(`bl${seed}`), k = (NOW + 7 * random(`bo${seed}`)) % per; return k < 0.15 ? Math.abs(k / 0.075 - 1) : 1; };
const Person: React.FC<PersonP> = (q) => { const f = q.pose.face ?? {}, e = f.eyes ?? 1, sd = (q.at?.[0] ?? 0) * 3.1 + (q.look.top?.length ?? 0) + (q.look.style?.length ?? 0); return <Person0 {...q} pose={{ ...q.pose, hip: (q.pose.hip ?? 0) + 0.0035 * Math.sin(NOW * 2.1 + sd), face: { ...f, worry: f.worry ?? 0.28, eyes: e > 0.45 ? e * Math.max(0.06, blink(sd)) : e } }} />; };
const gradMat = (stops: [number, string][]) => once(`mw-gr|${JSON.stringify(stops)}`, () => { const c = document.createElement("canvas"); c.width = 4; c.height = 512; const g = c.getContext("2d") as CanvasRenderingContext2D, l = g.createLinearGradient(0, 0, 0, 512); for (const [k, q] of stops) l.addColorStop(k, q); g.fillStyle = l; g.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false, depthWrite: false }); });
// a painted sky far behind; the stops run from the top of the picture to its bottom
const Backdrop: React.FC<{ c: [number, string][]; y?: number; h?: number; z?: number }> = ({ c, y = 1, h = 9, z = -14 }) => <mesh position={[0, y, z]} scale={[40, h, 1]} material={gradMat(c)} renderOrder={-20}><planeGeometry args={[1, 1]} /></mesh>;
const NIGHT: [number, string][] = [[0, "#1B2358"], [0.35, "#2F3C8C"], [0.7, "#6E6CC0"], [1, "#B9A3DC"]], DAY: [number, string][] = [[0, "#7FC4E8"], [0.45, "#BFE3F3"], [0.75, "#EAF5F4"], [1, "#FFF6E4"]], EVE: [number, string][] = [[0, "#7D8FD0"], [0.3, "#E9A9A8"], [0.5, "#FBCF9C"], [0.7, "#FFE9C0"], [1, "#FFF3DC"]];
const Cloud: React.FC<{ at: V3; s?: number; c?: string; face?: boolean; id?: number }> = ({ at, s = 1, c = "#FFFFFF", face, id = 0 }) => { const m = clay(c, { rough: 0.95 }); return <group position={[at[0] + 0.05 * Math.sin(NOW * 0.6 + id), at[1] + 0.015 * Math.sin(NOW * 1.1 + id), at[2]]} scale={s}>{[[0, 0, 0, 0.3], [0.3, -0.06, 0.02, 0.22], [-0.31, -0.06, 0.02, 0.23], [0.14, 0.15, -0.04, 0.22], [-0.14, 0.13, -0.04, 0.2], [0.52, -0.12, 0, 0.13], [-0.52, -0.12, 0, 0.13]].map(([x, y, z, q], i) => <Ball key={i} at={[x, y, z]} r={[q, q * 0.86, q * 0.72]} mat={m} />)}
  {face ? <>{[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.1, 0.02, 0.21]} r={[0.022, 0.03 * Math.max(0.1, blink(id + 3)), 0.012]} mat={gloss("#2B2530")} shadow={false} /><Ball at={[q * 0.175, -0.045, 0.2]} r={[0.032, 0.02, 0.01]} mat={clay("#F4A3B4")} shadow={false} /></group>)}<Tube name="mw-clm" pts={[[-0.04, -0.04, 0.215], [0, -0.065, 0.22], [0.04, -0.04, 0.215]]} r={0.0085} mat={gloss("#2B2530")} shadow={false} /></> : null}</group>; };
const TREES: { at: V3; s: number; p?: boolean; c: string }[] = [{ at: [-2.3, 0, -3.2], s: 0.62, c: "#6FA85A" }, { at: [2.2, 0, -3.0], s: 0.66, c: "#5E9A50" }, { at: [-1.15, 0, -4.6], s: 0.6, p: true, c: "#7FB866" }, { at: [1.1, 0, -4.8], s: 0.62, p: true, c: "#6FA85A" }, { at: [-3.2, 0, -4.4], s: 0.8, c: "#7FB866" }, { at: [3.3, 0, -4.6], s: 0.8, c: "#7FB866" }];
const Trees: React.FC<{ list?: typeof TREES; at?: V3 }> = ({ list = TREES, at = [0, 0, 0] }) => <group position={at}>{list.map((q, i) => <group key={i} position={q.at} scale={q.s} rotation={[0, i * 1.7, 0.012 * Math.sin(NOW * 1.4 + i)]}><mesh geometry={trunk()} material={clay("#8A5F3F", { rough: 0.9 })} castShadow /><mesh geometry={crown()} scale={q.p ? [0.8, 1.12, 0.8] : [1, 1, 1]} material={clay(q.c, { rough: 0.9 })} castShadow receiveShadow /></group>)}</group>;
const Hills: React.FC<{ c?: [string, string, string]; z?: number }> = ({ c = ["#9CC486", "#8FBA7A", "#A9CC92"], z = -7 }) => <>{[[-4.2, 3.2], [0.4, 3.9], [4.4, 3.1]].map(([x, q], i) => <Ball key={i} at={[x, -q * 0.62, z - (i % 2)]} r={[q * 1.5, q, q]} mat={clay(c[i], { rough: 1 })} shadow={false} />)}</>;
const Plant: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="mw-pot" pts={[[0, 0], [0.12, 0], [0.165, 0.27], [0.18, 0.27], [0.18, 0.31], [0.15, 0.31], [0, 0.28]]} mat={clay("#D98C6A", { rough: 0.8 })} />{Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, lean = 0.2 + 0.075 * i, h = 0.42 - 0.012 * i, w = 0.02 * Math.sin(NOW * 1.3 + i); return <group key={i} position={[0, 0.27, 0]} rotation={[0, a, 0]}><group rotation={[lean + w, 0, 0]}><Seg a={[0, 0, 0]} b={[0, h, 0]} r={0.0085} mat={clay("#5C8F48")} /><Ball at={[0, h + 0.09, 0.012]} r={[0.085, 0.145, 0.012]} rot={[0.35, 0, 0]} mat={clay(["#5FA04A", "#7DB862", "#4F9048"][i % 3], { rough: 0.7 })} /></group></group>; })}</group>;
const Frame: React.FC<{ at: V3; w?: number; h?: number; c?: string; kind?: "hill" | "heart" | "sun" }> = ({ at, w = 0.42, h = 0.34, c = "#C99767", kind = "hill" }) => <group position={at}><RBox at={[0, 0, 0]} size={[w, h, 0.03]} r={0.008} mat={clay(c, { rough: 0.6 })} /><RBox at={[0, 0, 0.012]} size={[w - 0.06, h - 0.06, 0.02]} r={0.005} mat={clay("#FFF8EA")} />{kind === "heart" ? <Love at={[0, 0, 0.03]} s={h * 0.45} /> : kind === "sun" ? <Ball at={[0, 0, 0.024]} r={[h * 0.22, h * 0.22, 0.01]} mat={clay("#F5C76B")} shadow={false} /> : <><Ball at={[-w * 0.12, -h * 0.2, 0.022]} r={[w * 0.22, h * 0.2, 0.01]} mat={clay("#8FBA7A")} shadow={false} /><Ball at={[w * 0.16, -h * 0.22, 0.022]} r={[w * 0.18, h * 0.15, 0.012]} mat={clay("#6FA85A")} shadow={false} /><Ball at={[w * 0.16, h * 0.16, 0.022]} r={[h * 0.09, h * 0.09, 0.008]} mat={clay("#F5C76B")} shadow={false} /></>}</group>;
// the light of a window, lying on a wall: four slanted panes
const paneGeo = () => once("mw-pane", () => { const g: number[] = [], q = (x: number, y: number) => [x + 0.32 * y, y, 0]; for (const [x, y] of [[0, 0], [0.36, 0], [0, 0.4], [0.36, 0.4]]) { const a = q(x, y), b = q(x + 0.32, y), c = q(x + 0.32, y + 0.36), d = q(x, y + 0.36); g.push(...a, ...b, ...c, ...a, ...c, ...d); } const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(g, 3)); return o; });
const Sunlight: React.FC<{ at: V3; s?: number; k?: number; c?: string; flat?: boolean }> = ({ at, s = 1, k = 0.3, c = "#FFF1CC", flat }) => <mesh position={at} rotation={flat ? [-Math.PI / 2, 0, 0] : [0, 0, 0]} scale={s} geometry={paneGeo()} material={once(`mw-pn${c}${k}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: k, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }))} />;

// ================================================================ letters: toy blocks, stone blocks, signs, bubbles
const faceGeo = () => once("mw-faces", () => {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [], k = 0.39, e = 0.507;
  const put = (o: V3, x: V3, y: V3, n: V3) => { const b = pos.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(o[0] * e + k * (i * x[0] + j * y[0]), o[1] * e + k * (i * x[1] + j * y[1]), o[2] * e + k * (i * x[2] + j * y[2])); nor.push(...n); uv.push((i + 1) / 2, (j + 1) / 2); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  put([0, 0, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]); put([0, 0, -1], [-1, 0, 0], [0, 1, 0], [0, 0, -1]); put([1, 0, 0], [0, 0, -1], [0, 1, 0], [1, 0, 0]); put([-1, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]); put([0, 1, 0], [1, 0, 0], [0, 0, -1], [0, 1, 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
});
const faceMat = (ch: string) => canvasMat(`mw|${ch}`, 256, 256, (g) => { g.fillStyle = "#FFFDF6"; g.beginPath(); g.roundRect(4, 4, 248, 248, 44); g.fill(); g.fillStyle = INK; g.font = "900 178px NotoArm"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 128, 132); });
const Blk: React.FC<{ ch: string; at: V3; s?: number; rot?: V3; c?: string }> = ({ ch, at, s = 0.14, rot, c }) => s <= 0.003 ? null : (
  <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[1, 1, 1]} r={0.13} mat={gloss(c ?? colOf(ch), { rough: 0.4, coat: 0.3 })} /><mesh geometry={faceGeo()} material={faceMat(ch)} receiveShadow /></group>
);
const wordAt = (w: string, c: V3, s: number, gap = 1.06) => [...w].map((_, i): V3 => [c[0] + (i - (w.length - 1) / 2) * s * gap, c[1], c[2]]);
// blocks that hop out of a mouth and land in a row (or lie about: mess)
const Hop: React.FC<{ w: string; from: V3; to: V3; t: number; t0: number; s?: number; syl?: number; mess?: number; gap?: number }> = ({ w, from, to, t, t0, s = 0.125, syl = 0.3, mess = 0, gap = 1.06 }) => (
  <>{wordAt(w, to, s, gap).map((p, i) => {
    const k = clamp01((t - t0 - syl * Math.floor(i / 2) - 0.06 * (i % 2)) / 0.6);
    if (k <= 0) return null;
    const q: V3 = [p[0] + mess * (random(`hx${w}${i}`) - 0.5) * 0.16, p[1] + (k >= 1 ? 0 : 0), p[2] + mess * (random(`hz${w}${i}`) - 0.5) * 0.3], m = mix3(from, q, k), b = k >= 1 ? 0.03 * Math.abs(Math.sin((t - t0 - 0.6 - syl * Math.floor(i / 2)) * 12)) * Math.max(0, 1 - (t - t0 - 0.6 - syl * Math.floor(i / 2)) * 3) : 0;
    return <Blk key={i} ch={w[i]} at={[m[0], m[1] + 0.34 * Math.sin(Math.PI * k) + b, m[2]]} s={s * Math.min(1, 0.35 + k * 1.6)} rot={[(1 - k) * 3.1, mess * 1.5 * (random(`hr${w}${i}`) - 0.5) + (1 - k) * 2, mess > 0.5 && i % 3 === 1 ? 1.57 * mess : 0]} />;
  })}</>
);
// the word on a string round a neck (goes into `onTorso`), or free
const Sign: React.FC<{ w: string; at?: V3; rot?: V3; s?: number; str?: boolean }> = ({ w, at = [0, 0.27, 0.172], rot, s = 1, str = true }) => {
  if (s <= 0.01) return null;
  const L = w.length * 0.104, x = L / 2 - 0.01;
  return (
    <group position={at} rotation={rot} scale={s}>
      <RBox at={[0, 0, -0.012]} size={[L + 0.04, 0.142, 0.022]} r={0.01} mat={clay("#B98556", { rough: 0.7 })} />
      {[...w].map((c, i) => <Blk key={i} ch={c} at={[(i - (w.length - 1) / 2) * 0.104, 0, 0.0]} s={0.099} />)}
      {str ? [-1, 1].map((q) => <Seg key={q} a={[q * x, 0.066, -0.012]} b={[q * 0.075, 0.232, -0.115]} r={0.006} mat={clay("#8A5F3F")} />) : null}
    </group>
  );
};
// carved stone; `back` is what its other side says
const glyphGeo = () => once("mw-gl", () => new THREE.PlaneGeometry(0.9, 0.9));
const glyphMat = (ch: string, c: string) => canvasMat(`mwg|${ch}|${c}`, 256, 256, (g) => { g.fillStyle = "#FFFFFF66"; g.font = "900 205px NotoArm"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 131, 136); g.fillStyle = c; g.fillText(ch, 128, 132); });
const TUFF = "#D99C84", MARB = "#EDEAE2";
const Stone: React.FC<{ ch: string; at: V3; s: number; c?: string; ink?: string; back?: string; turn?: number; glow?: number; rot?: V3 }> = ({ ch, at, s, c = TUFF, ink = "#4A2A22", back, turn = 0, glow = 0, rot }) => s <= 0.003 ? null : (
  <group position={at} rotation={rot ?? [0, turn, 0]} scale={s}>
    <RBox at={[0, 0, 0]} size={[0.99, 1.06, 0.6]} r={0.055} mat={clay(c, { rough: 0.92, emissive: glow > 0.05 ? "#FFB93C" : "#000000", glow: q10(glow) * 0.55 })} />
    <mesh position={[0, 0.0, 0.303]} geometry={glyphGeo()} material={glyphMat(ch, ink)} />
    {back ? <mesh position={[0, 0.0, -0.303]} rotation={[0, Math.PI, 0]} geometry={glyphGeo()} material={glyphMat(back, "#1E7A6D")} /> : null}
  </group>
);
const StoneWord: React.FC<{ w: string; at: V3; s: number; c?: string; ink?: string; hi?: number; glow?: number }> = ({ w, at, s, c, ink, hi = -1, glow = 0 }) => <>{wordAt(w, at, s, 1.0).map((p, i) => <Stone key={i} ch={w[i]} at={p} s={s} c={c} ink={i === hi ? "#D9600A" : ink} glow={glow} />)}</>;

// a speech bubble on the page, its letters are the blocks
const Say: React.FC<{ w: string; x: number; y: number; tip?: [number, number]; on: number; size?: number; ghost?: boolean; q?: boolean }> = ({ w, x, y, tip, on, size = 50, ghost, q }) => {
  if (on <= 0.02) return null;
  const n = [...w].length + (q ? 1 : 0), bw = n * size * 1.1 + size * 0.62, bh = size * 1.62, k = Math.min(on, 1.1);
  const tail = (inset: number) => { if (!tip) return ""; const L0 = Math.hypot(tip[0] - x, tip[1] - y) || 1, cut = Math.max(0.5, 1 - 40 / L0), dx = (tip[0] - x) * cut, dy = (tip[1] - y) * cut, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, b = size * 0.36 - inset, e = 1 - inset * 0.05; return `${x + nx * b},${y + ny * b} ${x + dx * e},${y + dy * e} ${x - nx * b},${y - ny * b}`; };
  return (
    <div style={{ position: "absolute", inset: 0, transformOrigin: `${tip ? tip[0] : x}px ${tip ? tip[1] : y}px`, transform: `scale(${k})`, opacity: clamp01(on * 2) * (ghost ? 0.9 : 1) }}>
      {tip ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><polygon points={tail(0)} fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></svg> : null}
      <div style={{ position: "absolute", left: x - bw / 2, top: y - bh / 2, width: bw, height: bh, background: "#FFFFFF", border: `5px solid ${INK}`, borderRadius: size * 0.6, boxSizing: "border-box" }} />
      {tip ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><polygon points={tail(3.4)} fill="#FFFFFF" /></svg> : null}
      <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", display: "flex", gap: size * 0.07, fontFamily: FONT }}>
        {[...w].map((c, i) => <div key={i} style={{ width: size * 1.03, height: size * 1.12, borderRadius: size * 0.22, background: colOf(c), color: colOf(c) === VOW ? INK : "#FFFFFF", fontWeight: 900, fontSize: size * 0.86, display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>{c}</div>)}
        {q ? <div style={{ width: size * 0.8, fontWeight: 900, fontSize: size * 1.05, color: "#8B8391", textAlign: "center", lineHeight: 1.1 }}>?</div> : null}
      </div>
    </div>
  );
};
const Cross: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 42 }) => k <= 0 ? null : (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{[["#FFFFFF", 30], [RED, 19]].map(([c, w]) => <g key={c} stroke={c as string} strokeWidth={w as number} strokeLinecap="round">{[1, -1].map((q, i) => { const u = smooth(k * 2 - i * 0.7); return u <= 0 ? null : <line key={q} x1={x - q * r} y1={y - r} x2={x - q * r + 2 * q * r * u} y2={y - r + 2 * r * u} />; })}</g>)}</svg>
);
const HEARTP: [number, number][] = [[0, -0.5], [0.42, -0.08], [0.5, 0.22], [0.3, 0.46], [0.07, 0.36], [0, 0.22], [-0.07, 0.36], [-0.3, 0.46], [-0.5, 0.22], [-0.42, -0.08]];
const Love: React.FC<{ at: V3; s: number; rot?: V3 }> = ({ at, s, rot }) => s <= 0.004 ? null : <group position={at} rotation={rot} scale={s}><Puff name="mw-heart" pts={HEARTP} at={[0, 0, -0.1]} depth={0.08} bevel={0.09} mat={gloss("#F0698C", { emissive: "#F0698C", glow: 0.2 })} /></group>;

// ================================================================ the babies
type Who = { skin: string; cheek: string; lip: string; hair: string; cut: "curls" | "coils" | "straight" | "fair"; suit: string; trim: string };
const OUR: Who = { skin: "#FAD2B8", cheek: "#F8B9A8", lip: "#E07F7C", hair: "#4A3428", cut: "curls", suit: "#8FD3C4", trim: "#FFFFFF" };
const TZA: Who = { skin: "#93613F", cheek: "#A3664A", lip: "#7A3F38", hair: "#241C20", cut: "coils", suit: "#FBF3E2", trim: "#F2B9A0" };
const CHN: Who = { skin: "#F6D3A8", cheek: "#F3B196", lip: "#D97A72", hair: "#26202A", cut: "straight", suit: "#F4A9B8", trim: "#FFFFFF" };
const RUS: Who = { skin: "#FCDCC8", cheek: "#FBBDB0", lip: "#E58B86", hair: "#D9A860", cut: "fair", suit: "#D9D6EC", trim: "#FFFFFF" };
const GEO: Who = { ...OUR, skin: "#F8CDAF", hair: "#2E2228", cut: "straight", suit: "#F6E0A8" };
const coils = (who: Who) => once(`mw-hair${who.cut}`, () => {
  const out: { p: V3; r: number }[] = [], n = who.cut === "coils" ? 95 : 44;
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / n) * (who.cut === "coils" ? 1.0 : 1.05), a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)), v: V3 = [r * Math.sin(a), y, r * Math.cos(a)];
    if (v[2] > 0.35 && y < 0.72 + 0.1 * Math.cos(v[0] * 3)) continue;
    if (y < 0.12) continue;
    const L = who.cut === "coils" ? 1.0 : 0.97;
    out.push({ p: [v[0] * 0.226 * L, v[1] * 0.206 * L, v[2] * 0.2 * L], r: who.cut === "coils" ? 0.03 : 0.047 + 0.012 * random(`cu${i}`) });
  }
  return out;
});
type TotFace = { mouth?: number; press?: number; smile?: number; look?: V3 | [number, number]; eyes?: number; brow?: number; tongue?: number; puff?: number };
const TotHead: React.FC<TotFace & { who?: Who; children?: React.ReactNode }> = ({ who = OUR, mouth = 0, press = 0, smile = 0.6, look = [0, 0], eyes: eyes0 = 1, brow = 0, tongue = 0, puff = 0, children }) => {
  const bk = eyes0 > 0.6 ? blink(who.suit.charCodeAt(1) + who.suit.charCodeAt(3) * 2) : 1, eyes = eyes0 > 0.6 ? Math.max(0.36, eyes0 * bk) : eyes0;
  const skin = clay(who.skin, { rough: 0.55 }), ink = gloss("#2B2530", { rough: 0.15 }), hair = clay(who.hair, { rough: 0.75 }), lip = clay(who.lip, { rough: 0.5 }), m = clamp01(mouth), el = -0.42 - 0.05 * m;
  return (
    <group>
      <Ball at={[0, 0, 0]} r={[0.226, 0.206, 0.2]} mat={skin} />
      <Ball at={[0, -0.085 - 0.05 * m, 0.043]} r={[0.158, 0.112, 0.133]} mat={skin} />
      {[-1, 1].map((q) => <Ball key={q} at={[q * 0.222, -0.015, 0]} r={[0.03, 0.042, 0.032]} mat={skin} />)}
      {[-1, 1].map((q) => <Ball key={`c${q}`} at={babyAt(q * 0.62, -0.36, -0.038)} r={[0.07 + 0.022 * puff, 0.058 + 0.02 * puff, 0.05 + 0.026 * puff]} mat={clay(who.cheek, { rough: 0.6 })} />)}
      <Ball at={babyAt(0, -0.16, 0.002)} r={[0.0175, 0.014, 0.015]} mat={skin} />
      {[-1, 1].map((q) => {
        const az = q * 0.42 + 0.2 * look[0], e = 0.06 + 0.16 * look[1], p = babyAt(az, e, 0.001);
        return (
          <group key={`e${q}`}>
            {eyes > 0.35 ? <><Ball at={p} r={[0.034, 0.041 * clamp01(eyes), 0.014]} rot={[-e, az, 0]} mat={ink} shadow={false} />
              <Ball at={babyAt(az + 0.05, e + 0.085 * eyes, 0.014)} r={0.0115} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.8 })} shadow={false} /><Ball at={babyAt(az - 0.055, e - 0.07 * eyes, 0.013)} r={0.0055} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} /></>
              : <Tube name={`mw-ey${q}${eyes < 0 ? "s" : "h"}`} pts={[[-0.15, eyes < 0 ? 0.03 : -0.03], [0, eyes < 0 ? -0.03 : 0.06], [0.15, eyes < 0 ? 0.03 : -0.03]].map(([a, b]) => babyAt(q * 0.42 + a, 0.05 + b, 0.004))} r={0.0072} mat={ink} shadow={false} />}
            <Seg a={babyAt(q * 0.3, 0.45 + 0.11 * brow, 0.003)} b={babyAt(q * 0.52, 0.435 + 0.085 * brow, 0.003)} r={0.006} mat={hair} shadow={false} />
          </group>
        );
      })}
      <group position={babyAt(0, el, -0.001)} rotation={[-el, 0, 0]}>
        {m > 0.05 ? <>
          <Ball at={[0, 0, 0]} r={[0.052 + 0.012 * m, 0.017 + 0.048 * m, 0.012]} mat={lip} shadow={false} />
          <Ball at={[0, 0, 0.0032]} r={[0.041 + 0.012 * m, 0.008 + 0.042 * m, 0.0125]} mat={clay("#6E1F30", { rough: 0.5 })} shadow={false} />
          <Ball at={[0, -0.006 - 0.02 * m, 0.0085]} r={[0.031, 0.009 + 0.018 * m, 0.0105]} mat={clay("#EE7F90", { rough: 0.4 })} shadow={false} />
          {m > 0.45 ? [-1, 1].map((q) => <RBox key={q} at={[q * 0.0115, -0.008 - 0.037 * m, 0.0145]} size={[0.02, 0.019, 0.009]} r={0.004} mat={gloss("#FFFFFF")} shadow={false} />) : null}</>
          : press > 0.3 ? <><Ball at={[0, 0.0095, 0]} r={[0.045, 0.0125, 0.012]} mat={lip} shadow={false} /><Ball at={[0, -0.0095, 0]} r={[0.042, 0.0125, 0.012]} mat={lip} shadow={false} /><Seg a={[-0.042, 0, 0.0085]} b={[0.042, 0, 0.0085]} r={0.0035} mat={clay("#7A2D38")} shadow={false} /></>
          : <Tube name={`mw-sm${Math.round(smile * 4)}`} pts={[[-0.04, 0.014 * (Math.round(smile * 4) / 4), 0], [0, -0.014 * (Math.round(smile * 4) / 4), 0.006], [0.04, 0.014 * (Math.round(smile * 4) / 4), 0]]} r={0.0068} mat={clay("#A2424E")} shadow={false} />}
        {tongue > 0.05 ? <Ball at={[0, -0.014 - 0.022 * tongue, 0.012]} r={[0.026, 0.026 * tongue, 0.011]} mat={clay("#EE7F90", { rough: 0.4 })} shadow={false} /> : null}
      </group>
      {who.cut === "curls" || who.cut === "coils" ? <Swarm pts={coils(who)} mat={hair} /> : null}
      {who.cut === "straight" ? <><mesh geometry={once("mw-cap", () => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, 1.28))} material={hair} scale={[0.233, 0.214, 0.207]} rotation={[-0.42, 0, 0]} castShadow />{[[-0.5, 0.78], [-0.17, 0.72], [0.16, 0.72], [0.48, 0.78]].map(([a, e], i) => <Seg key={i} a={babyAt(a * 0.8, 1.15, -0.006)} b={babyAt(a, e - 0.12, 0.0)} r={0.024} r2={0.012} mat={hair} />)}</> : null}
      {who.cut === "fair" ? <><Tube name="babycurl" pts={[[-0.05, 0.185, 0.06], [0.0, 0.225, 0.075], [0.045, 0.215, 0.085], [0.04, 0.18, 0.105], [0.008, 0.183, 0.112], [0.012, 0.2, 0.105]]} r={0.013} mat={hair} /><mesh geometry={once("mw-down", () => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, 0.98))} material={hair} scale={[0.231, 0.211, 0.205]} rotation={[-0.42, 0, 0]} /></> : null}
      {children}
    </group>
  );
};
type TotP = TotFace & { at?: V3; yaw?: number; s?: number; who?: Who; roll?: number; nod?: number; turn?: number; arms?: [V3, V3]; kick?: number; tilt?: number; onHead?: React.ReactNode; children?: React.ReactNode };
const TOTH = 0.565; // the middle of its head when it sits
const Tot: React.FC<TotP> = ({ at = [0, 0, 0], yaw = 0, s = 1, who = OUR, roll = 0, nod = 0, turn = 0, arms = [[-0.2, 0.13, 0.25], [0.2, 0.13, 0.25]], kick = 0, tilt = 0, onHead, children, ...f }) => {
  const suit = clay(who.suit, { rough: 0.9 }), skin = clay(who.skin, { rough: 0.55 });
  return (
    <group position={at} rotation={[0, yaw, tilt]} scale={s} dispose={null}>
      <Lathe at={[0, 0, 0]} name="mw-tot" pts={[[0, 0], [0.13, 0.004], [0.175, 0.07], [0.172, 0.18], [0.14, 0.3], [0.085, 0.38], [0.05, 0.41], [0, 0.412]]} scale={[1, 1, 0.88]} mat={suit} />
      <mesh position={[0, 0.372, 0.012]} rotation={[Math.PI / 2 + 0.12, 0, 0]} material={clay(who.trim, { rough: 0.9 })} castShadow><torusGeometry args={[0.092, 0.022, 12, 40]} /></mesh>
      {[0.27, 0.19].map((y) => <Ball key={y} at={[0, y, 0.132 + (0.27 - y) * 0.12]} r={0.0135} mat={gloss(who.trim)} shadow={false} />)}
      {[-1, 1].map((q, i) => { const k = kick * Math.sin(i * 2.2 + kick * 9), knee: V3 = [q * 0.185, 0.115 + 0.03 * k, 0.17], foot: V3 = [q * 0.145, 0.07 + 0.05 * k, 0.335]; return <group key={q}><Seg a={[q * 0.09, 0.08, 0.04]} b={knee} r={0.068} mat={suit} /><Seg a={knee} b={foot} r={0.056} mat={suit} /><Ball at={[foot[0], foot[1] + 0.022, foot[2] + 0.04]} r={[0.05, 0.075, 0.046]} rot={[-0.25, q * 0.25, 0]} mat={clay(who.trim, { rough: 0.9 })} /></group>; })}
      {arms.map((p, i) => { const q = i ? 1 : -1, sh: V3 = [q * 0.125, 0.31, 0.015], L = Math.hypot(p[0] - sh[0], p[1] - sh[1], p[2] - sh[2]), b = 0.085 * clamp01(1.25 - L / 0.34), mid: V3 = [(sh[0] + p[0]) / 2 + q * b, (sh[1] + p[1]) / 2 - b * 0.5, (sh[2] + p[2]) / 2 - b * 0.2]; return <group key={i}><Seg a={sh} b={mid} r={0.05} mat={suit} /><Seg a={mid} b={p} r={0.042} mat={suit} /><Ball at={mix3(mid, p, 1.32)} r={0.046} mat={skin} /></group>; })}
      <group position={[0, TOTH, 0.012]} rotation={[nod, turn, roll, "YXZ"]}><TotHead who={who} {...f}>{onHead}</TotHead></group>
      {children}
    </group>
  );
};
const totMouth = (at: V3, s: number, yaw = 0): V3 => { const z = 0.21, y = TOTH - 0.09; return [at[0] + Math.sin(yaw) * z * s, at[1] + y * s, at[2] + Math.cos(yaw) * z * s]; };
const UPARMS: [V3, V3] = [[-0.27, 0.5, 0.12], [0.27, 0.5, 0.12]];
// a light figure of a mother: dress, head, arms round what stands before her (for the globe and the line of ancestors)
const Mum: React.FC<{ at: V3; s?: number; yaw?: number; skin: string; hair: string; dress: string; cut?: "bun" | "long" | "scarf" | "braids"; arms?: [V3, V3]; eyes?: number; scarf?: string; roll?: number; nod?: number }> = ({ at, s = 1, yaw = 0, skin, hair, dress, cut = "bun", arms = [[-0.2, 0.62, 0.3], [0.2, 0.62, 0.3]], eyes = 1, scarf = "#F1E6D6", roll = 0, nod = 0 }) => s <= 0.01 ? null : (
  <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
    <Lathe at={[0, 0, 0]} name="mw-mum" pts={[[0, 0], [0.29, 0], [0.3, 0.03], [0.24, 0.35], [0.165, 0.72], [0.15, 0.86], [0.185, 1.08], [0.15, 1.25], [0.07, 1.33], [0, 1.335]]} scale={[1, 1, 0.82]} mat={clay(dress, { rough: 0.88 })} />
    <Seg a={[0, 1.3, 0]} b={[0, 1.4, 0]} r={0.055} mat={clay(skin, { rough: 0.55 })} />
    {arms.map((p, i) => { const q = i ? 1 : -1, sh: V3 = [q * 0.17, 1.18, 0], mid: V3 = [(sh[0] + p[0]) / 2 + q * 0.09, (sh[1] + p[1]) / 2 - 0.05, (sh[2] + p[2]) / 2 - 0.05]; return <group key={i}><Seg a={sh} b={mid} r={0.055} mat={clay(dress, { rough: 0.88 })} /><Seg a={mid} b={p} r={0.047} mat={clay(dress, { rough: 0.88 })} /><Ball at={mix3(mid, p, 1.2)} r={0.052} mat={clay(skin, { rough: 0.55 })} /></group>; })}
    <group position={[0, 1.56, 0.01]} rotation={[nod, 0, roll]}>
      <Ball at={[0, 0, 0]} r={[0.2, 0.21, 0.196]} mat={clay(skin, { rough: 0.55 })} /><Ball at={[0, -0.02, 0.2]} r={0.022} mat={clay(skin, { rough: 0.55 })} />
      <mesh geometry={once("mw-mcap", () => new THREE.SphereGeometry(1, 36, 20, 0, Math.PI * 2, 0, 1.42))} material={clay(cut === "scarf" ? scarf : hair, { rough: 0.8 })} scale={cut === "scarf" ? [0.23, 0.24, 0.226] : [0.214, 0.224, 0.212]} rotation={[-0.45, 0, 0]} castShadow />
      {cut === "bun" ? <Ball at={[0, 0.22, -0.08]} r={0.09} mat={clay(hair, { rough: 0.8 })} /> : cut === "long" ? [-1, 1].map((q) => <Seg key={q} a={[q * 0.17, 0.06, -0.04]} b={[q * 0.19, -0.27, -0.03]} r={0.065} mat={clay(hair, { rough: 0.8 })} />) : cut === "braids" ? [-1, 1].map((q) => <Seg key={q} a={[q * 0.18, -0.02, 0.0]} b={[q * 0.15, -0.42, 0.13]} r={0.045} r2={0.028} mat={clay(hair, { rough: 0.8 })} />) : <Lathe at={[0, -0.4, -0.02]} name="mw-scarf" pts={[[0, 0], [0.26, 0], [0.24, 0.12], [0.19, 0.26], [0, 0.27]]} scale={[1, 1, 0.85]} mat={clay(scarf, { rough: 0.9 })} />}
      {[-1, 1].map((q) => eyes > 0.5 ? <Ball key={q} at={[q * 0.072, 0.02, 0.186]} r={[0.021, 0.028, 0.012]} mat={gloss("#2B2530")} shadow={false} /> : <Tube key={q} name={`mw-me${q}`} pts={[[q * 0.072 - 0.03, 0.01, 0.188], [q * 0.072, 0.03, 0.194], [q * 0.072 + 0.03, 0.01, 0.188]]} r={0.0065} mat={gloss("#2B2530")} shadow={false} />)}
      <Tube name="mw-mm" pts={[[-0.05, -0.07, 0.185], [0, -0.092, 0.19], [0.05, -0.07, 0.185]]} r={0.0075} mat={clay("#9A3E48")} shadow={false} />
    </group>
  </group>
);
const Whiskers: React.FC<{ c: string; beard?: boolean }> = ({ c, beard }) => (
  <><Seg a={[-0.058, -0.062, 0.18]} b={[-0.006, -0.05, 0.196]} r={0.012} r2={0.018} mat={clay(c, { rough: 0.8 })} shadow={false} /><Seg a={[0.058, -0.062, 0.18]} b={[0.006, -0.05, 0.196]} r={0.012} r2={0.018} mat={clay(c, { rough: 0.8 })} shadow={false} />
    {beard ? Array.from({ length: 13 }, (_, i) => { const a = (i - 6) * 0.19; return <Ball key={i} at={[0.19 * Math.sin(a), -0.155 + 0.07 * Math.abs(a), 0.15 * Math.cos(a)]} r={0.05 - 0.008 * Math.abs(a)} mat={clay(c, { rough: 0.85 })} />; }) : null}</>
);

// ================================================================ rooms
const Walls: React.FC<{ wall: string; floor: string; z?: number; w?: number; skirt?: string; panel?: string }> = ({ wall, floor, z = -1.1, w = 9, skirt = "#FFFFFF", panel }) => (
  <><RBox at={[0, 2.2, z - 0.05]} size={[w, 5, 0.1]} r={0.01} mat={clay(wall, { rough: 0.95 })} /><RBox at={[0, -0.05, z + 2.4]} size={[w, 0.1, 5]} r={0.01} mat={clay(floor, { rough: 0.9 })} />
    {panel ? <RBox at={[0, 0.36, z + 0.012]} size={[w, 0.72, 0.03]} r={0.008} mat={clay(panel, { rough: 0.9 })} /> : null}<RBox at={[0, panel ? 0.73 : 0.05, z + 0.03]} size={[w, panel ? 0.05 : 0.1, 0.05]} r={0.012} mat={clay(skirt, { rough: 0.6 })} /></>
);
const nurseryGeo = () => build("mw-nursery", () => {
  const o: Part[] = [];
  // a shelf with toys, flags on a string, two pictures
  o.push({ g: BX(1.0, 0.05, 0.22, 0.01), c: "#F7EFE2", at: [-1.05, 1.42, 0.12] });
  [["#E58B86", 0.16], ["#8FB3D9", 0.2], ["#F5D58A", 0.13], ["#9CCB8E", 0.18]].forEach(([c, h], i) => o.push({ g: BX(0.07, h as number, 0.15, 0.008), c: c as string, at: [-1.48 + i * 0.078, 1.445 + (h as number) / 2, 0.12] }));
  o.push({ g: SP(0.085), c: "#F5D58A", at: [-0.98, 1.53, 0.12] }, { g: SP(0.06), c: "#FFF6E8", at: [-0.82, 1.505, 0.14] }, { g: CY(0.055, 0.16, 18, 0.02), c: "#9CCB8E", at: [-0.68, 1.525, 0.12] });
  const F = ["#F7A8B8", "#FFF6E8", "#9CCB8E", "#8FB3D9", "#F5D58A"], tri = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.085, 0), new THREE.Vector2(0.085, 0), new THREE.Vector2(0, -0.16)]), { depth: 0.008, bevelEnabled: false }), Y = (x: number) => 2.16 - 0.12 * Math.sin(Math.PI * (((x + 5) % 1.25) / 1.25));
  for (let i = 0; i < 26; i++) o.push({ g: tri, c: F[i % 5], at: [-2.5 + i * 0.2, Y(-2.5 + i * 0.2), 0.05] });
  for (let i = 0; i < 50; i++) { const x = -2.5 + i * 0.1, d = Y(x + 0.1) - Y(x); o.push({ g: BX(1, 0.011, 0.011), c: "#FFFFFF", at: [x + 0.05, Y(x) + d / 2, 0.05], rot: [0, 0, Math.atan2(d, 0.1)], s: [Math.hypot(0.1, d), 1, 1] }); }
  return o;
});
const Window: React.FC<{ at: V3; w?: number; h?: number; peaks?: boolean; night?: boolean }> = ({ at, w = 0.72, h = 0.86, peaks, night }) => (
  <group position={at}><RBox at={[0, 0, 0]} size={[w, h, 0.03]} r={0.01} mat={clay(night ? "#27336F" : "#CDEBFA", { emissive: night ? "#27336F" : "#CDEBFA", glow: night ? 0.6 : 0.35 })} />{night ? <><Ball at={[0.14, 0.16, 0.022]} r={[0.085, 0.085, 0.012]} mat={clay("#FFF3C4", { emissive: "#FFF3C4", glow: 1 })} shadow={false} /><Ball at={[0.18, 0.185, 0.03]} r={[0.072, 0.072, 0.012]} mat={clay("#27336F", { emissive: "#27336F", glow: 0.6 })} shadow={false} />{[[-0.2, 0.24], [-0.1, -0.14], [-0.24, -0.02], [0.2, -0.22]].map(([x, y], i) => <Ball key={i} at={[x, y, 0.02]} r={0.009} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1.2 })} shadow={false} />)}</> : null}
    {peaks ? <group position={[0, -h / 2, 0.02]}><Puff name="mw-pk1" pts={[[-0.36, 0.02], [-0.2, 0.3], [-0.1, 0.22], [0.08, 0.5], [0.22, 0.26], [0.36, 0.1], [0.36, 0.02]]} depth={0.004} bevel={0.006} smooth={false} mat={clay("#8FA6C4")} shadow={false} /><Puff name="mw-pk2" pts={[[0.005, 0.38], [0.08, 0.5], [0.15, 0.38], [0.1, 0.4], [0.07, 0.36], [0.04, 0.4]]} at={[0, 0, 0.012]} depth={0.004} bevel={0.004} smooth={false} mat={clay("#FFFFFF")} shadow={false} /><Puff name="mw-pk3" pts={[[-0.36, 0.02], [-0.36, 0.14], [-0.1, 0.09], [0.12, 0.15], [0.36, 0.08], [0.36, 0.02]]} at={[0, 0, 0.018]} depth={0.004} bevel={0.006} smooth={false} mat={clay("#7FAE72")} shadow={false} /></group> : null}
    {[[0, h / 2, w + 0.12, 0.07], [0, -h / 2 - 0.01, w + 0.18, 0.08], [-w / 2, 0, 0.07, h], [w / 2, 0, 0.07, h], [0, 0, 0.035, h], [0, 0.08, w, 0.035]].map(([x, y, a, b], i) => <RBox key={i} at={[x, y, 0.045]} size={[a, b, 0.05]} r={0.012} mat={clay("#FFFFFF", { rough: 0.5 })} />)}</group>
);
const Rug: React.FC<{ at?: V3; r?: number; c?: string; c2?: string }> = ({ at = [0, 0, 0], r = 1, c = "#F6DDBB", c2 = "#E98F7E" }) => <group position={at}>{[[1, c2, 0.012], [0.9, c, 0.018], [0.42, c2, 0.022], [0.34, c, 0.026]].map(([k, q, y], i) => <mesh key={i} position={[0, (y as number) / 2, 0]} material={clay(q as string, { rough: 1 })} receiveShadow><cylinderGeometry args={[r * (k as number), r * (k as number), y as number, 64]} /></mesh>)}</group>;
const Nursery: React.FC<{ z?: number; wall?: string; panel?: string; floor?: string; extra?: boolean }> = ({ z = -1.1, wall = "#8FC2C9", panel = "#E9F3F0", floor = "#D3AC80", extra = true }) => <><Walls wall={wall} floor={floor} z={z} panel={panel} /><Built g={nurseryGeo()} at={[0, 0, z]} /><Window at={[1.0, 1.5, z + 0.02]} />{extra ? <><Sunlight at={[-0.75, 0.95, z + 0.006]} s={1.05} /><Sunlight at={[0.1, 0.004, z + 0.75]} s={1.15} k={0.26} flat /><Plant at={[1.72, 0, z + 0.35]} s={1.15} /><Frame at={[0.08, 1.52, z + 0.02]} kind="heart" /></> : null}</>;
const SOFT = { ambient: 0.8, shade: 0.8 };
const Teddy: React.FC<{ at: V3; yaw?: number; s?: number }> = ({ at, yaw = 0, s = 1 }) => { const f = clay("#B9804F", { rough: 1 }), g = clay("#E9CFA8", { rough: 1 }), k = gloss("#2B2530"); return (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    <Ball at={[0, 0.2, 0]} r={[0.17, 0.2, 0.15]} mat={f} /><Ball at={[0, 0.2, 0.06]} r={[0.11, 0.14, 0.11]} mat={g} /><Ball at={[0, 0.5, 0]} r={[0.17, 0.155, 0.15]} mat={f} /><Ball at={[0, 0.46, 0.11]} r={[0.075, 0.06, 0.065]} mat={g} /><Ball at={[0, 0.485, 0.172]} r={[0.026, 0.019, 0.014]} mat={k} shadow={false} />
    {[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.13, 0.63, -0.01]} r={[0.062, 0.062, 0.04]} mat={f} /><Ball at={[q * 0.13, 0.63, 0.022]} r={[0.036, 0.036, 0.022]} mat={g} /><Ball at={[q * 0.065, 0.54, 0.135]} r={0.0175} mat={k} shadow={false} /><Seg a={[q * 0.14, 0.31, 0.03]} b={[q * 0.24, 0.17, 0.12]} r={0.055} mat={f} /><Seg a={[q * 0.1, 0.07, 0.05]} b={[q * 0.16, 0.07, 0.24]} r={0.066} mat={f} /><Ball at={[q * 0.165, 0.075, 0.3]} r={[0.045, 0.05, 0.018]} mat={g} /></group>)}
  </group>
); };
const Duck: React.FC<{ at: V3; yaw?: number; s?: number }> = ({ at, yaw = 0, s = 1 }) => { const y = gloss("#F7DC6F", { rough: 0.35 }), k = gloss("#2B2530"); return (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    <Ball at={[0, 0.13, 0]} r={[0.15, 0.13, 0.2]} mat={y} /><Ball at={[0, 0.2, -0.17]} r={[0.06, 0.05, 0.08]} rot={[0.7, 0, 0]} mat={y} /><Ball at={[0, 0.34, 0.09]} r={0.115} mat={y} /><Ball at={[0, 0.315, 0.205]} r={[0.055, 0.021, 0.055]} mat={gloss("#E86F4A")} />
    {[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.055, 0.375, 0.182]} r={[0.016, 0.02, 0.012]} mat={k} shadow={false} /><Ball at={[q * 0.14, 0.15, -0.02]} r={[0.035, 0.07, 0.11]} mat={y} /></group>)}
  </group>
); };

// ================================================================ the globe with three babies: Dar es Salaam, central China, Moscow
const SPIN = -Math.PI / 2 - (70 * Math.PI) / 180;
const PLACES = [{ lat: -6.8, lon: 39.3, who: TZA, name: "Սուահիլի", skin: "#8A5A3B", hair: "#241C20", dress: "#8A6FC2", cut: "bun" as const }, { lat: 34, lon: 108, who: CHN, name: "Չինարեն", skin: "#F3CFA4", hair: "#26202A", dress: "#A67FC9", cut: "long" as const }, { lat: 55.8, lon: 37.6, who: RUS, name: "Ռուսերեն", skin: "#FAD9C4", hair: "#B98A4E", dress: "#7A64B5", cut: "braids" as const }];
const LEDGE = PLACES.map((p) => { const g = globeWorld(p.lat, p.lon, [0, 0, 0], 1, SPIN); return { pin: g, at: [g[0] * 1.17, g[1] * 1.1 + 0.02, g[2] * 1.17] as V3 }; });
const KS = 0.86; // the babies' size on the globe
const FACEY = [0.34, -0.34, 0.2];
type KidS = { mouth: number; hop?: number; eyes?: number; look?: [number, number]; roll?: number; brow?: number; arms?: [V3, V3]; smile?: number };
const World: React.FC<{ t: number; kid: (i: number) => KidS; mums?: number; wave?: number; thread?: number; torn?: number; children?: React.ReactNode }> = ({ t, kid, mums = 0, wave = 0, thread = 0, torn = 0, children }) => (
  <group>
    <Globe r={1} spin={SPIN} />
    {LEDGE.map((L, i) => { const p = PLACES[i], k = kid(i); return (
      <group key={i}>
        <Seg a={L.pin} b={[L.at[0], L.at[1] - 0.03, L.at[2]]} r={0.022} mat={metal("#D2A64C")} /><Ball at={L.pin} r={0.04} mat={gloss(RED)} />
        <mesh position={[L.at[0], L.at[1] - 0.025, L.at[2]]} material={clay("#FFF6E8", { rough: 0.7 })} castShadow receiveShadow><cylinderGeometry args={[0.33, 0.29, 0.05, 48]} /></mesh>
        <Tot at={[L.at[0], L.at[1] + (k.hop ?? 0), L.at[2] + 0.03]} s={KS} yaw={FACEY[i] * 0.6} who={p.who} mouth={k.mouth} eyes={k.eyes} look={k.look} roll={k.roll} brow={k.brow} smile={k.smile ?? 0.8} arms={k.arms ?? UPARMS} kick={0.5 + 0.3 * Math.sin(t * 3 + i)} />
        <Mum at={[L.at[0] + [-0.23, 0.26, 0.27][i], L.at[1] - 0.72 + 0.52 * smooth(mums) + 0.09 * wave, L.at[2] - 0.2]} s={0.62 * clamp01(mums * 3)} yaw={FACEY[i] * 0.6} skin={p.skin} hair={p.hair} dress={p.dress} cut={p.cut} eyes={0} nod={0.12} roll={0.06 * Math.sin(t * 2 + i)} arms={[[-0.33, 0.95, 0.3], [0.33, 0.95, 0.3]]} />
      </group>
    ); })}
    {thread > 0.01 ? THREADS.map((pts, i) => { const g = 0.5 * smooth(torn) + 0.0; return torn > 0.01 ? <group key={i}><Tube name={`mw-th${i}`} pts={pts} r={0.021} to={0.5 - g * 0.86} mat={clay("#FF8F7C", { emissive: "#FF6A55", glow: 0.35 })} /><Tube name={`mw-th${i}`} pts={pts} r={0.021} from={0.5 + g * 0.86} mat={clay("#FF8F7C", { emissive: "#FF6A55", glow: 0.35 })} /></group> : <Tube key={i} name={`mw-th${i}`} pts={pts} r={0.021} to={smooth(thread * 1.6 - i * 0.3)} mat={clay("#FF8F7C", { emissive: "#FF6A55", glow: 0.35 })} />; }) : null}
    {children}
  </group>
);
const link = (a: number, b: number, bow: V3): V3[] => { const A = LEDGE[a].at, B = LEDGE[b].at, p: V3 = [A[0], A[1] - 0.02, A[2] + 0.33], q: V3 = [B[0], B[1] - 0.02, B[2] + 0.33], m = mix3(p, q, 0.5); return [p, [lerp(p[0], m[0], 0.5) + bow[0] * 0.7, lerp(p[1], m[1], 0.5) + bow[1] * 0.7, lerp(p[2], m[2], 0.5) + bow[2] * 0.8], [m[0] + bow[0], m[1] + bow[1], m[2] + bow[2]], [lerp(q[0], m[0], 0.5) + bow[0] * 0.7, lerp(q[1], m[1], 0.5) + bow[1] * 0.7, lerp(q[2], m[2], 0.5) + bow[2] * 0.8], q]; };
const THREADS = [link(2, 0, [0.42, -0.1, 0.12]), link(0, 1, [0.12, -0.3, 0.2]), link(2, 1, [0.08, 0.1, 0.24])];
const STAR: [number, number][] = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.5 : 1; return [q * Math.cos(a), q * Math.sin(a)]; });
const MOONP: [number, number][] = [...Array.from({ length: 30 }, (_, i): [number, number] => { const a = ((51.5 + (i / 29) * 257) * Math.PI) / 180; return [Math.cos(a), Math.sin(a)]; }), ...Array.from({ length: 20 }, (_, i): [number, number] => { const a = ((282 - ((i + 0.5) / 20) * 204) * Math.PI) / 180; return [0.45 + 0.8 * Math.cos(a), 0.8 * Math.sin(a)]; })];
// a baby's mobile: felt stars, a moon and small clouds on threads
const Mobile: React.FC = () => <>{([[-1.32, 1.75, -0.7, 0.13, 0], [-0.98, 0.72, -1.0, 0.08, 1], [1.33, 1.95, -0.8, 0.2, 2], [1.5, 0.85, -0.7, 0.1, 0], [-1.52, 1.12, -0.4, 0.09, 0], [0.42, 1.98, -0.9, 0.09, 1], [-0.62, 2.12, -0.9, 0.08, 0], [1.02, 1.3, -1.1, 0.07, 1]] as const).map(([x, y, z, q, k], i) => { const a = 0.09 * Math.sin(NOW * 1.1 + i * 1.7); return <group key={i} position={[x, y + 4, z]} rotation={[0, 0, a * 0.35]}><Seg a={[0, 0, 0]} b={[0, -4 + q * 0.8, 0]} r={0.0045} mat={clay("#C9CBEF")} shadow={false} /><group position={[0, -4, 0]} rotation={[0, 0.5 * Math.sin(NOW * 0.8 + i), a * 2]} scale={q}><Puff name={k === 2 ? "mw-moon" : "mw-star"} pts={k === 2 ? MOONP : STAR} at={[0, 0, -0.18]} depth={0.12} bevel={0.13} smooth={false} mat={clay(k === 1 ? "#F7B7C6" : "#FFF0CC", { rough: 0.85, emissive: "#FFE9B8", glow: k === 1 ? 0.05 : 0.22 })} /></group></group>; })}</>;
const Space: React.FC = () => <><Backdrop c={NIGHT} y={0.3} h={11} z={-6} /><Soft pts={[{ p: [0, 0.1, -1.3], r: 2.5, a: 0.55 }]} color="#A9B8FF" /><Swarm shadow={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 1.3 })} pts={Array.from({ length: 70 }, (_, i) => ({ p: [(random(`sx${i}`) - 0.5) * 7, 0.2 + 5.2 * random(`sy${i}`), -5] as V3, r: 0.012 + 0.02 * random(`sr${i}`) * (0.6 + 0.4 * Math.sin(NOW * (1.5 + 2 * random(`sw${i}`)) + i)) }))} /><Mobile /></>;
const mouthPx = (i: number, cam: ReturnType<typeof shotAt>): [number, number] => { const L = LEDGE[i].at, p = screenOf(totMouth([L[0], L[1], L[2] + 0.03], KS, FACEY[i] * 0.6), cam); return [p.x, p.y]; };
const NAMEP = LEDGE.map((L): V3 => [L.at[0], L.at[1] - 0.1, L.at[2] + 0.33]);
const Names: React.FC<{ cam: ReturnType<typeof shotAt>; on: number }> = ({ cam, on }) => <>{PLACES.map((p, i) => <Tag key={i} p={NAMEP[i]} view={cam} dy={22} on={on} size={38}>{p.name}</Tag>)}</>;
const BUB: [number, number][] = [[250, 60], [-52, -212], [-205, -80]]; // the bubbles, from the mouths

const TIPS = (px: [number, number][], i: number): [number, number] => (i === 1 ? [px[1][0] - 6, px[1][1] - 74] : px[i]);

const Hook: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.03, 0.62, 0], h: 2.66, yaw: -0.05, pitch: 0.2 }, { at: 0, dur: 4.4, c: [0.03, 0.62, 0], h: 2.56, yaw: 0.05, pitch: 0.2 }, { at: T.but, dur: 2.2, c: [0.0, 0.5, 0], h: 2.6, yaw: -0.04, pitch: 0.24 }, { at: T.how - 0.2, dur: 2.2, c: [0, 0.75, 0], h: 2.75, yaw: 0.03, pitch: 0.14 }]);
  const starts = [T.sw, T.ch, T.ru], fly = smooth((t - T.how + 0.1) / 1.0), q = t > T.how - 0.2, thread = clamp01((t - T.langs + 0.2) / 1.0), torn = clamp01((t - T.not + 0.05) / 0.4);
  const kid = (i: number): KidS => { const shout = Math.max(flap(t, starts[i] - 0.06, 2, 0.24), flap(t, T.mama - 0.05, 2, 0.27), t < 0.05 ? 0.9 : 0, t < 0.6 && i ? 0.75 * (1 - t / 0.6) : 0); return { mouth: shout, hop: 0.05 * bump(t, starts[i] - 0.05, 0.4) + 0.04 * bump(t, T.mama, 0.5), eyes: torn > 0 && torn < 0.9 ? 1 : 1, brow: q || torn > 0 ? 1 : 0.3, look: q ? [[0.5, -0.7, 0.6][i], [1, 0.7, 0.3][i]] : t > T.but ? [[0.4, -0.8, 0.5][i], [0.4, -0.3, -0.8][i]] : [0, 0], smile: torn > 0.2 ? -0.4 : 0.8, roll: 0.06 * Math.sin(t * 2.2 + i * 2), arms: q ? [[-0.29, 0.3, 0.2], [0.29, 0.3, 0.2]] : UPARMS }; };
  const px = [0, 1, 2].map((i) => mouthPx(i, cam));
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0.3]} area={2.2} bg="#2F3C8C" floor={false} ambient={0.85} shade={0.75}>
        <Space />
        <World t={t} kid={kid} mums={1} wave={bump(t, T.mom - 0.05, 0.7)} thread={thread * (torn < 0.98 ? 1 : 0)} torn={torn} />
      </Studio>
      <Names cam={cam} on={1 - ramp(t, T.how - 0.1, 0.3)} />
      {torn > 0 && torn < 1.01 && t < T.how - 0.1 ? THREADS.map((p, i) => { const s = screenOf(p[2], cam); return <Cross key={i} x={s.x} y={s.y} k={clamp01((t - T.not - 0.05 * i) / 0.3)} r={34} />; }) : null}
      {fly < 0.98 ? [0, 1, 2].map((i) => { const b: [number, number] = [px[i][0] + BUB[i][0], px[i][1] + BUB[i][1]], e: [number, number] = [540, 400]; return <Say key={i} w="մամա" x={lerp(b[0], e[0], fly)} y={lerp(b[1], e[1], fly)} tip={fly < 0.05 ? TIPS(px, i) : undefined} on={1 + 0.09 * (bump(t, starts[i] - 0.05, 0.4) + bump(t, T.mama + 0.05 * i, 0.45))} size={48} />; }) : null}
      {fly >= 0.98 ? <Say w="մամա" x={540} y={400} on={1 + 0.12 * bump(t, T.how + 0.88, 0.4) + 0.06 * bump(t, T.three, 0.5)} size={48 + 30 * smooth((t - T.how - 0.85) / 0.3)} q /> : null}
    </>
  );
};
// georgia, close: every baby lets the same blocks out of its own mouth
const Born: React.FC<ShotP> = ({ t, T }) => {
  const g = t < T.arm.start, t0 = g ? T.kids : T.mama5, each = g ? [0.1, 0.25, 0.4] : [0.15, 0.95, 1.75], cam = shotAt(t, [{ at: 0, c: [0.03, 0.55, 0], h: 2.75, yaw: -0.09, pitch: 0.2 }, { at: t0 - 0.1, dur: 4.2, c: [0.03, 0.55, 0], h: 2.6, yaw: 0.07, pitch: 0.2 }]);
  const words = g ? ["մամա", "բաբա", "դադա"] : ["մամա"], per = 0.85, k = Math.floor(Math.max(0, t - t0 - 0.1) / per) % words.length, px = [0, 1, 2].map((i) => mouthPx(i, cam));
  const kid = (i: number): KidS => ({ mouth: g ? flap(t, t0 + 0.1 + per * Math.floor(Math.max(0, t - t0 - 0.1) / per), 2, 0.26) : Math.max(flap(t, t0 + each[i], 3, 0.27), flap(t, T.mouth5 - 0.05, 3, 0.25)), hop: 0.05 * bump(t, t0 + each[i], 0.4), roll: 0.06 * Math.sin(t * 2.5 + i), brow: 0.3 });
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0.3]} area={2.2} bg="#2F3C8C" floor={false} ambient={0.85} shade={0.75}>
        <Space />
        <World t={t} kid={kid}>
          {g ? null : [0, 1, 2].map((i) => { const L = LEDGE[i].at, from = totMouth([L[0], L[1], L[2] + 0.03], KS, FACEY[i] * 0.6); return <Hop key={i} w="մամա" from={from} to={[L[0] + (i === 1 ? 0.02 : 0), L[1] - 0.1, L[2] + 0.42]} t={t} t0={t0 + each[i] + 0.1} s={0.165} />; })}
        </World>
      </Studio>
      {g ? [0, 1, 2].map((i) => <Say key={i} w={words[k]} x={px[i][0] + BUB[i][0]} y={px[i][1] + BUB[i][1]} tip={TIPS(px, i)} on={pop(t, t0 + 0.1 + 0.05 * i) * (1 + 0.08 * bump(t, t0 + 0.1 + per * Math.floor(Math.max(0, t - t0 - 0.1) / per), 0.35))} size={48} />) : null}
      <Tag x={540} y={236} on={g ? pop(t, T.same3 - 0.6) : pop(t, T.sep - 0.1)} size={54}>{g ? "նույն վանկերը" : "ամեն տեղ՝ առանձին"}</Tag>
    </>
  );
};

// ================================================================ dictionaries, and a baby that eats one
const SPINES = ["#B9CFD0", "#9FBFC4", "#D5E1E0", "#8FA9C4", "#C7D3E2", "#7FA6A3", "#E6EDEA", "#A9B9C9"];
const booksGeo = () => build("mw-books", () => {
  const o: Part[] = [{ g: BX(5.2, 3.4, 0.05), c: "#4F6F78", at: [0, 1.7, -0.16] }];
  for (let r = 0; r < 7; r++) { const y = 0.1 + r * 0.46; o.push({ g: BX(5.2, 0.045, 0.32, 0.01), c: "#6D8C93", at: [0, y, 0] }); let x = -2.55; for (let i = 0; x < 2.5; i++) { const w = 0.05 + 0.05 * random(`w${r}${i}`), h = 0.26 + 0.12 * random(`h${r}${i}`); if (random(`g${r}${i}`) > 0.07) o.push({ g: BX(Math.round(w * 100) / 100, Math.round(h * 50) / 50, 0.22, 0.008), c: SPINES[Math.floor(random(`c${r}${i}`) * SPINES.length)], at: [x + w / 2, y + 0.022 + h / 2, -0.02] }); x += w + 0.007; } }
  return o;
});
const Tome: React.FC<{ at: V3; rot?: V3; size: V3; c: string; word?: string; k?: number }> = ({ at, rot, size: [w, h, d], c, word }) => (
  <group position={at} rotation={rot}><RBox at={[0, 0, d / 2 - 0.008]} size={[w, h, 0.016]} r={0.006} mat={clay(c, { rough: 0.6 })} /><RBox at={[0, 0, -d / 2 + 0.008]} size={[w, h, 0.016]} r={0.006} mat={clay(c, { rough: 0.6 })} /><RBox at={[-w / 2 + 0.008, 0, 0]} size={[0.016, h, d]} r={0.006} mat={clay(c, { rough: 0.6 })} /><RBox at={[0.006, 0, 0]} size={[w - 0.03, h - 0.025, d - 0.028]} r={0.004} mat={clay("#FFF8E8", { rough: 0.9 })} />{word ? <Words at={[0.005, h * 0.18, d / 2 + 0.002]} h={h * 0.24} max={w * 0.86} color="#FFF3D0">{word}</Words> : null}</group>
);
const Search: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.mouth.start, no = smooth((t - T.noDict + 0.1) / 0.3), pan = smooth((t - T.babyW + 0.35) / 0.8), out = smooth((t - T.inMouth + 0.05) / 0.35), BX0 = 0.72, by = 0.74;
  const cam = shotAt(t, [{ at: 0, c: [-0.36, 1.14, 0], h: 1.55, yaw: 0.2, pitch: 0.1 }, { at: s0, dur: 1.9, c: [-0.3, 1.16, 0], h: 1.4, yaw: 0.08, pitch: 0.1 }, { at: T.babyW - 0.4, dur: 0.9, c: [BX0 - 0.02, 1.12, 0.1], h: 0.92, yaw: 0.0, pitch: 0.08 }, { at: T.inMouth - 0.1, dur: 0.95, c: [BX0, 1.13, 0.2], h: 0.56, yaw: -0.05, pitch: 0.03 }]);
  const shake = 0.32 * Math.sin((t - T.noDict) * 13) * no * (1 - ramp(t, T.noDict + 0.55, 0.2)), bk = lerp(1.06, 0.93, no), hp: ToyPose = { arms: [{ to: [-0.19, bk, 0.33], pole: [-1, -0.7, -0.2] }, { to: [0.19, bk, 0.33], pole: [1, -0.7, -0.2] }], head: { pitch: 0.2 * (1 - no), yaw: shake }, face: { look: [0.5 * Math.sin(t * 5) * (1 - no), -0.9 * (1 - no)], smile: no > 0.5 ? -0.6 : 0, worry: no > 0.5 ? 0.8 : 0.3, brow: 0.2 } };
  const chew = 0.25 + 0.22 * Math.sin(t * 11), page = ((t * 1.9) % 1) * (1 - no);
  return (
    <Studio view={cam} at={[0.1, 0.9, 0]} area={2.2} floor={false} bg="#4F6F78" {...SOFT}>
      <Built g={booksGeo()} at={[0, 0, -1.25]} /><RBox at={[0, -0.05, 6.05]} size={[7, 0.1, 15.9]} mat={clay("#8A6A50")} />
      <Table at={[0.1, 0, 0]} w={2.6} d={0.85} color="#C99767" />
      {[["#C65B4E", 0.07], ["#4E7FA8", 0.055], ["#5E9A72", 0.08], ["#D9A24A", 0.06], ["#8A5F7A", 0.07]].reduce<{ y: number; el: React.ReactNode[] }>((a, [c, d], i) => ({ y: a.y + (d as number), el: [...a.el, <Tome key={i} at={[-1.0 + 0.02 * (i % 2), a.y + (d as number) / 2, 0.02]} rot={[-Math.PI / 2, 0, 0.12 * (i % 3) - 0.1]} size={[0.36, 0.27, d as number]} c={c as string} />] }), { y: 0.74, el: [] }).el}
      {[["#5E9A72", 0.07], ["#C65B4E", 0.06]].map(([c, d], i) => <Tome key={i} at={[0.2, 0.775 + i * 0.065, 0.06]} rot={[-Math.PI / 2, 0, 0.3 - 0.4 * i]} size={[0.34, 0.25, d as number]} c={c as string} />)}
      <Person at={[-0.4, 0, -0.52]} look={{ ...HERO }} pose={hp} hands={[{ i: 0, dir: [0.55, 0.6, 0.5], up: [-0.7, 0.2, 0.6], pose: "open" }, { i: 1, dir: [-0.55, 0.6, 0.5], up: [0.7, 0.2, 0.6], pose: "open" }]}>
        {/* the open dictionary: we see its cover, he reads the inside */}
        <group position={[0, bk + 0.09, 0.4]} rotation={[-0.25 - 0.5 * no, 0, 0]}>
          {[-1, 1].map((q) => <group key={q} rotation={[0, q * 0.32, 0]}><RBox at={[q * 0.115, 0, 0]} size={[0.23, 0.32, 0.018]} r={0.006} mat={clay("#B8483E", { rough: 0.6 })} /><RBox at={[q * 0.11, 0, -0.026]} size={[0.2, 0.29, 0.034]} r={0.006} mat={clay("#FFF8E8")} /></group>)}
          <group rotation={[0, -Math.PI * page + Math.PI / 2, 0]}><RBox at={[0.1, 0.01, -0.03]} size={[0.19, 0.28, 0.003]} r={0.001} mat={clay("#FFFDF4", { side: THREE.DoubleSide })} /></group>
          <group rotation={[0, 0.32, 0]}><Words at={[0.115, 0.05, 0.0105]} h={0.075} max={0.2} color="#FFE9B8">բառարան</Words></group>
        </group>
      </Person>
      <Tot at={[BX0, by, 0.05]} s={0.8} yaw={-0.05} mouth={lerp(chew, 1, out)} smile={0.8} eyes={1} brow={out} nod={lerp(0.12, -0.06, out)} roll={0.05 * Math.sin(t * 5.5) * (1 - out)} look={[lerp(-0.6 * (1 - pan), 0, out), 0]} arms={out > 0.5 ? [[-0.24, 0.2, 0.22], [0.24, 0.2, 0.22]] : [[-0.13, 0.4, 0.27], [0.13, 0.36, 0.27]]}
        onHead={out < 0.6 ? <Tome at={[0.01, -0.165 - 0.1 * out, 0.285]} rot={[-0.35, 0.25, 0.72]} size={[0.24, 0.17, 0.05]} c="#B8483E" word="բառարան" /> : null}>
        {out >= 0.6 ? <Tome at={[0.05, 0.13, 0.29]} rot={[-0.9, 0.1, 0.2]} size={[0.24, 0.17, 0.05]} c="#B8483E" word="բառարան" /> : null}
      </Tot>
    </Studio>
  );
};
// the wind-up toy: two rows of teeth on a hinge
const Teeth: React.FC<{ at: V3; s?: number; yaw?: number; open: number; t: number }> = ({ at, s = 1, yaw = 0, open, t }) => {
  const gum = gloss("#E4566B"), w = gloss("#FFFFFF"), row = (y: number) => [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => <RBox key={i} at={[i * 0.05, y, 0.135 - 0.006 * i * i]} size={[0.047, 0.066, 0.045]} r={0.014} rot={[0, i * 0.12, 0]} mat={w} />);
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      {[-1, 1].map((q) => <group key={q}><RBox at={[q * 0.09, 0.022, 0.05]} size={[0.105, 0.045, 0.17]} r={0.02} mat={gloss("#3D7FC0")} /><Seg a={[q * 0.09, 0.04, 0.0]} b={[q * 0.09, 0.09, 0.0]} r={0.018} mat={metal()} /></group>)}
      <RBox at={[0, 0.125, 0.0]} size={[0.33, 0.075, 0.26]} r={0.035} mat={gum} />{row(0.18)}
      <group position={[0, 0.17, -0.12]} rotation={[-0.75 * open, 0, 0]}><group position={[0, -0.17, 0.12]}><RBox at={[0, 0.305, 0.0]} size={[0.33, 0.075, 0.26]} r={0.035} mat={gum} />{row(0.248)}</group></group>
      <group position={[0.2, 0.16, -0.05]} rotation={[t * 5, 0, 0]}><Seg a={[-0.05, 0, 0]} b={[0.05, 0, 0]} r={0.011} mat={metal("#D2A64C")} />{[-1, 1].map((q) => <mesh key={q} position={[0.06, q * 0.032, 0]} rotation={[0, Math.PI / 2, 0]} material={metal("#D2A64C")} castShadow><torusGeometry args={[0.028, 0.01, 10, 24]} /></mesh>)}</group>
    </group>
  );
};
const jawAt = (t: number, T: Tm) => {
  if (t < T.jaw - 0.2) return 0.55 * flap(t, T.easy + 0.15, 4, 0.62);
  if (t < T.shut) return smooth((t - T.open + 0.12) / 0.3);
  const k = 1 - smooth((t - T.shut) / 0.28);
  return Math.max(k, flap(t, T.shut + 0.34, 2, 0.3));
};
const Jaw: React.FC<ShotP> = ({ t, T }) => {
  const m = jawAt(t, T), cam = shotAt(t, [{ at: 0, c: [0.08, 0.5, 0.1], h: 0.98, yaw: 0.16, pitch: 0.05 }, { at: T.easy - 0.1, dur: 4.4, c: [0.07, 0.5, 0.12], h: 0.86, yaw: -0.1, pitch: 0.04 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0]} area={1.3} floor={false} bg="#8FC2C9" {...SOFT}>
        <Nursery z={-1.3} /><Rug r={1.3} />
        <Tot at={[-0.1, 0, 0]} s={1} yaw={0.1} mouth={m} press={t > T.shut ? 1 : 0} smile={0.7} eyes={1} brow={0.3 + 0.6 * m} look={[t < T.jaw - 0.3 ? 0.9 : 0.0, t < T.jaw - 0.3 ? -0.5 : 0]} nod={-0.07 * m} arms={[[-0.22, 0.16, 0.25], [0.2, 0.2 + 0.05 * m, 0.27]]} />
        <RBox at={[0.36, 0.09, 0.26]} size={[0.44, 0.18, 0.34]} r={0.03} mat={clay("#F5D58A", { rough: 0.7 })} />
        <Teeth at={[0.36 + 0.004 * Math.sin(t * 40) * (m > 0.05 ? 1 : 0), 0.18, 0.27]} s={0.92} yaw={-0.35} open={m} t={t} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.easy) * (1 - ramp(t, T.open - 0.35, 0.2))} size={56}>ամենահեշտ շարժումը</Tag>
      <Tag x={540} y={236} on={pop(t, T.open - 0.1)} size={64} bg="#FFD43B">{t < T.shut - 0.08 ? "բացել" : "բացել ու փակել"}</Tag>
    </>
  );
};

// ================================================================ the mouth cut open: the jaw a (0 shut, 1 open), the soft palate v (0 hangs: the nose is open, 1 up: the nose is shut)
const JH: [number, number] = [-0.02, -0.42];
const jw = (p: [number, number], a: number, w = 1): [number, number] => { const th = -0.27 * a * w, x = p[0] - JH[0], y = p[1] - JH[1]; return [JH[0] + x * Math.cos(th) - y * Math.sin(th), JH[1] + x * Math.sin(th) + y * Math.cos(th)]; };
const FACE = (a: number): [number, number][] => [[-0.52, -1.75], [-0.55, -1.2], [-0.74, -0.75], [-1.02, -0.3], [-1.08, 0.25], [-0.92, 0.78], [-0.45, 1.12], [0.15, 1.16], [0.62, 0.92], [0.84, 0.52], [0.85, 0.22], [0.8, 0.06], [0.96, -0.16], [1.1, -0.33], [1.02, -0.43], [0.9, -0.45], [0.965, -0.53], [0.935, -0.6],
  [lerp(0.9, 0.78, a), -0.622 - 0.12 * a], jw([0.935, -0.645], a), jw([0.96, -0.72], a), jw([0.87, -0.81], a), jw([0.89, -0.99], a), jw([0.78, -1.16], a), jw([0.5, -1.2], a, 0.75), jw([0.2, -1.24], a, 0.3), [0.14, -1.45], [0.16, -1.75]];
const CAVE = (a: number): [number, number][] => [[lerp(0.8, 0.9, a), -0.59], [0.7, -0.5], [0.42, -0.4], [0.12, -0.42], [-0.04, -0.56], [-0.1, -0.9], [-0.08, -1.7], [0.06, -1.7], [0.08, -1.15], jw([0.24, -1.06], a, 0.4), jw([0.62, -1.02], a, 0.95), jw([0.77, -0.84], a), jw([lerp(0.8, 0.88, a), -0.655], a)];
const NASAL: [number, number][] = [[0.98, -0.3], [0.8, -0.05], [0.5, 0.02], [0.18, -0.04], [-0.02, -0.18], [-0.12, -0.42], [-0.12, -0.78], [0.02, -0.78], [0.03, -0.46], [0.16, -0.32], [0.5, -0.31], [0.84, -0.36]];
const TONG = (a: number): [number, number][] => [[0.06, -1.1], [0.02, -0.88], [0.16, -0.7], [0.42, -0.62], [0.66, -0.65], [0.76, -0.74], [0.68, -0.86], [0.56, -1.0], [0.3, -1.08]].map((p) => jw(p as [number, number], a, 0.35 + 0.6 * clamp01(p[0] / 0.7)));
const BRN: [number, number][] = [[-0.86, 0.12], [-0.92, 0.45], [-0.72, 0.8], [-0.3, 0.98], [0.15, 0.98], [0.5, 0.78], [0.66, 0.46], [0.58, 0.2], [0.28, 0.14], [0.08, 0.02], [-0.2, 0.02], [-0.5, 0.06]];
const CRB: [number, number][] = [[-0.82, -0.02], [-0.86, -0.24], [-0.66, -0.42], [-0.42, -0.36], [-0.36, -0.12], [-0.5, 0.02]];
const STM: [number, number][] = [[-0.34, 0.12], [-0.08, 0.1], [-0.12, -0.2], [-0.24, -0.5], [-0.3, -1.7], [-0.44, -1.7], [-0.44, -0.6], [-0.38, -0.2]];
const FLD: V3[][] = [[[-0.7, 0.2, 0], [-0.76, 0.42, 0], [-0.6, 0.56, 0], [-0.52, 0.4, 0]], [[-0.62, 0.74, 0], [-0.4, 0.8, 0], [-0.34, 0.62, 0], [-0.18, 0.66, 0]], [[-0.12, 0.88, 0], [0.04, 0.78, 0], [0.0, 0.64, 0], [0.16, 0.6, 0]], [[0.2, 0.86, 0], [0.34, 0.74, 0], [0.3, 0.6, 0]], [[0.5, 0.62, 0], [0.42, 0.46, 0], [0.54, 0.34, 0]], [[-0.34, 0.16, 0], [-0.46, 0.28, 0], [-0.32, 0.38, 0]]];
const NOSEPATH: V3[] = [[-0.03, -1.75, 0.32], [-0.03, -1.2, 0.32], [-0.045, -0.75, 0.32], [-0.045, -0.42, 0.32], [0.1, -0.2, 0.32], [0.4, -0.13, 0.32], [0.72, -0.19, 0.32], [0.93, -0.32, 0.32], [1.04, -0.5, 0.34], [1.3, -0.66, 0.36], [1.85, -0.72, 0.36]];
const MOUTHPATH: V3[] = [[-0.03, -1.75, 0.32], [-0.03, -1.2, 0.32], [-0.02, -0.8, 0.32], [0.12, -0.56, 0.32], [0.42, -0.51, 0.34], [0.72, -0.62, 0.36], [0.95, -0.76, 0.36], [1.3, -0.84, 0.36], [1.9, -0.86, 0.36]];
const Talk: React.FC<{ a: number; v: number; peg?: number; press?: number; face?: { look?: [number, number]; brow?: number; open?: number; smile?: number }; children?: React.ReactNode }> = ({ a: a0, v: v0, peg = 0, press = 0, face: f = {}, children }) => {
  const a = q10(a0), v = Math.round(clamp01(v0) * 6) / 6, ink = gloss("#2B2530"), lipC = clay("#E58F80", { rough: 0.5, emissive: press > 0.05 ? "#FF7A5C" : "#000000", glow: q10(press) * 0.35 });
  const low = jw([0.925, -0.7], a);
  return (
    <group>
      <Puff name={`mw-f${a}`} pts={FACE(a)} at={[0, 0, -0.55]} depth={0.36} bevel={0.13} mat={clay(PAPER.skin, { rough: 0.6 })} />
      <Puff name={`mw-g${a}`} pts={FACE(a).map(([x, y]) => [x * 0.93 - 0.01, y < -1.5 ? y : y * 0.945] as [number, number])} at={[0, 0, 0.06]} depth={0.012} bevel={0.03} mat={clay("#F6D9C4", { rough: 0.8 })} shadow={false} />
      <Puff name="mw-nas" pts={NASAL} at={[0, 0, 0.074]} depth={0.02} bevel={0.035} mat={clay("#E79A93", { rough: 0.7 })} />
      <Puff name={`mw-c${a}`} pts={CAVE(a)} at={[0, 0, 0.076]} depth={0.02} bevel={0.035} mat={clay("#A63B48", { rough: 0.7 })} />
      <Puff name={`mw-t${a}`} pts={TONG(a)} at={[0, 0, 0.11]} depth={0.05} bevel={0.075} mat={clay("#E8707C", { rough: 0.45, coat: 0.3 })} />
      <Tube name="mw-hard" pts={[[0.84, -0.54, 0.22], [0.66, -0.44, 0.22], [0.42, -0.36, 0.22], [0.2, -0.355, 0.22]]} r={0.05} mat={clay("#F4E7D3", { rough: 0.45 })} />
      <Tube name={`mw-soft${v}`} pts={[[0.22, -0.355, 0.22], [lerp(0.1, 0.06, v), lerp(-0.42, -0.35, v), 0.22], [lerp(0.045, -0.1, v), lerp(-0.6, -0.42, v), 0.22]]} r={0.052} mat={clay("#D9606E", { rough: 0.45 })} />
      <Ball at={[lerp(0.045, -0.1, v), lerp(-0.6, -0.42, v), 0.22]} r={0.052} mat={clay("#D9606E", { rough: 0.45 })} />
      <Seg a={[0.79, -0.52, 0.22]} b={[0.785, -0.59, 0.22]} r={0.034} mat={gloss("#FFFFFF")} />
      <group position={[...jw([0.775, -0.73], a), 0.22]}><Seg a={[0, 0.035, 0]} b={[-0.005, -0.035, 0]} r={0.032} mat={gloss("#FFFFFF")} /></group>
      <Ball at={[0.925, -0.565, 0.02]} r={[0.062, 0.05, 0.13]} mat={lipC} /><Ball at={[low[0], low[1], 0.02]} r={[0.062, 0.052, 0.13]} mat={lipC} />
      <Puff name="mw-stm" pts={STM} at={[0, 0, 0.09]} depth={0.05} bevel={0.06} mat={clay("#F2B8A8", { rough: 0.55 })} />
      <Puff name="mw-crb" pts={CRB} at={[0, 0, 0.1]} depth={0.06} bevel={0.09} mat={clay("#E98FA6", { rough: 0.5 })} />
      <Puff name="mw-brn" pts={BRN} at={[0, 0, 0.1]} depth={0.1} bevel={0.13} mat={clay("#F59DB8", { rough: 0.48, coat: 0.15 })} />
      {FLD.map((q, i) => <Tube key={i} name={`mw-fo${i}`} pts={q.map(([x, y]) => [x, y, 0.452] as V3)} r={0.017} mat={clay("#D9668C", { rough: 0.6 })} shadow={false} />)}
      <group position={[0.05, 0.42, 0.47]}>
        {[-1, 1].map((s) => <group key={s} position={[s * 0.13 + 0.03 * (f.look?.[0] ?? 0), 0.03 + 0.03 * (f.look?.[1] ?? 0), 0]}><Ball at={[0, 0, 0]} r={[0.038, 0.055, 0.02]} mat={ink} shadow={false} /><Ball at={[0.012, 0.02, 0.018]} r={0.011} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} /><Seg a={[-s * 0.04, 0.1 + 0.05 * (f.brow ?? 0), 0]} b={[s * 0.05, 0.1 + 0.03 * (f.brow ?? 0), 0]} r={0.011} mat={ink} shadow={false} /></group>)}
        {(f.open ?? 0) > 0.05 ? <Ball at={[0, -0.11, 0]} r={[0.05, 0.012 + 0.045 * (f.open ?? 0), 0.02]} mat={gloss("#7A2230")} shadow={false} /> : <Tube name="mw-bm" pts={[[-0.07, -0.085, 0], [0, -0.125, 0], [0.07, -0.085, 0]]} r={0.012} mat={ink} shadow={false} />}
      </group>
      {peg > 0.02 ? <group position={[1.06 + 0.5 * (1 - peg), -0.18 + 0.35 * (1 - peg), 0.3]} rotation={[0, 0, 1.25]}><Peg s={1.0} /></group> : null}
      {children}
    </group>
  );
};
// a wooden clothes peg, its jaws point to -x
const Peg: React.FC<{ s?: number }> = ({ s = 1 }) => { const w = clay("#E3B778", { rough: 0.6 }); return (
  <group scale={s}>{[-1, 1].map((q) => <group key={q} position={[0.12, 0, q * 0.035]} rotation={[0, q * 0.13, 0]}><RBox at={[0, 0, 0]} size={[0.44, 0.1, 0.045]} r={0.014} mat={w} /></group>)}
    <mesh position={[0.1, 0, 0]} material={metal()} castShadow><torusGeometry args={[0.062, 0.017, 10, 30]} /></mesh></group>
); };
// air as dots that run along a path up to `front`
const Flow: React.FC<{ path: V3[]; t: number; k: number; front?: number; color: string; n?: number; sp?: number; r?: number; amp?: number }> = ({ path, t, k, front = 1, color, n = 34, sp = 0.42, r = 0.034, amp = 0.028 }) => k <= 0.02 ? null : (
  <Swarm max={n} shadow={false} mat={clay(color, { emissive: color, glow: 0.35, rough: 0.35 })} pts={Array.from({ length: n }, (_, i) => { const u = (i / n + t * sp) % 1, p = curveAt(path, u), out = clamp01((u - 0.68) / 0.3); return { p: [p.x + amp * Math.sin(i * 2.1 + t * 3), p.y + (amp + 0.08 * out) * Math.sin(i * 4.7 + t * 2), p.z] as V3, r: u > front ? 0 : r * k * clamp01(u / 0.06) * (1 - 0.8 * clamp01((u - 0.8) / 0.2)) }; })} />
);
const ringG = () => once("mw-ring", () => new THREE.RingGeometry(0.93, 1, 96));
const Waves: React.FC<{ t: number; c: string; k: number }> = ({ t, c, k }) => <>{Array.from({ length: 7 }, (_, i) => { const u = (i / 7 + t * (0.05 + 0.16 * k)) % 1, a = Math.round(12 * (1 - u) * (0.2 + 0.8 * k)) / 24; return a <= 0 ? null : <mesh key={i} position={[0.95, -0.6, -0.62]} scale={0.25 + 3.1 * u} geometry={ringG()} material={once(`mw-rg${c}${a}`, () => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, toneMapped: false }))} />; })}</>;
const TryIt: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.sounds.start + 0.1) / 0.4), cam = shotAt(t, [{ at: 0, c: [0.02, 1.42, 0.05], h: 1.1, yaw: -0.15, pitch: 0.04 }, { at: T.sounds.start - 0.1, dur: 1.3, c: [0.02, 1.46, 0.05], h: 0.9, yaw: 0.06, pitch: 0.03 }]);
  const pose: ToyPose = { arms: [{ to: [-0.24, 1.05, 0.2], pole: [-1, -0.6, 0] }, { to: [lerp(0.25, 0.27, k), lerp(0.85, 1.2, k), lerp(0.2, 0.38, k)], pole: [1, -0.6, 0] }], head: { pitch: -0.03, roll: 0.05 * Math.sin(t * 3) }, face: { smile: 0.9, brow: 0.9 * k, open: 0.35 * flap(t, T.sounds.start, 2, 0.35) } };
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={2.0} floor={false} bg="#E9B98C" {...SOFT}>
        <Walls wall="#E8B48C" floor="#B98A68" z={-1.0} panel="#F6E0C8" /><Window at={[-0.95, 1.62, -0.98]} /><Sunlight at={[0.25, 1.0, -0.99]} s={1.25} k={0.35} /><Plant at={[0.92, 0.38, -0.55]} s={1.25} /><RBox at={[0.92, 0.19, -0.55]} size={[0.5, 0.38, 0.4]} r={0.02} mat={clay("#A9744F")} /><Frame at={[0.72, 1.86, -0.97]} w={0.46} h={0.36} /><Plant at={[-0.82, 0.62, 0.55]} s={0.8} />
        <Person look={HERO} pose={pose} hands={[{ i: 0, dir: [0.7, 0.4, 0.4], up: [0, 0.3, 1], pose: "flat" }, { i: 1, dir: [0.35, 0.35, 0.8], up: [0, -1, 0.35], pose: "open" }]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.sounds.start)} size={74} bg="#FFD43B">փորձիր</Tag>
    </>
  );
};
const talk = (t: number, T: Tm) => {
  const mm = T.ma - 0.32; let a: number, v: number;
  if (t < T.openM - 0.05) { a = 0.55 * (1 - smooth((t - T.close1 - 0.1) / 0.45)); v = 0; }
  else if (t < mm) { a = smooth((t - T.openM - 0.05) / 0.4); v = smooth((t - T.openM - 0.05) / 0.3); }
  else if (t < T.again) { a = t < T.ma ? 1 - smooth((t - mm) / 0.18) : smooth((t - T.ma - 0.02) / 0.2); v = t < T.ma ? 0 : a; }
  else if (t < T.pa - 0.04) { a = 1 - smooth((t - T.again) / 0.35); v = smooth((t - T.noNose + 0.1) / 0.35); if (t < T.noNose - 0.1) v = 0; }
  else if (t < T.or) { a = smooth((t - T.pa + 0.04) / 0.09); v = 1; }
  else if (t < T.ba - 0.04) { a = 1 - smooth((t - T.or) / 0.25); v = 1; }
  else { a = smooth((t - T.ba + 0.04) / 0.09); v = 1; }
  return { a, v, peg: smooth((t - T.noNose + 0.12) / 0.35) };
};
const burst = (t: number, a: number) => Array.from({ length: 26 }, (_, i) => { const k = clamp01((t - a - 0.012 * (i % 4)) / 0.75), d = 1 - (1 - k) * (1 - k), an = (random(`bu${i}`) - 0.5) * 1.1, L = 0.35 + 0.65 * random(`bl${i}`); return { p: [0.98 + d * L * Math.cos(an), -0.66 + d * L * 0.75 * Math.sin(an), 0.34] as V3, r: k <= 0 || k >= 1 ? 0 : 0.05 * (1 - k) + 0.014 }; });
const Speak: React.FC<ShotP> = ({ t, T }) => {
  const S = talk(t, T), nasal = Math.max(clamp01((t - T.air) / 0.2) * (1 - ramp(t, T.openM - 0.05, 0.25)), ramp(t, T.tog + 0.55, 0.15) * (1 - ramp(t, T.ma, 0.15))), oral = Math.max(ramp(t, T.openM + 0.15, 0.2) * (1 - ramp(t, T.tog + 0.6, 0.2)), ramp(t, T.ma, 0.12) * (1 - ramp(t, T.again, 0.25)));
  const cam = shotAt(t, [{ at: 0, c: [0.32, -0.3, 0], h: 2.95, yaw: -0.2, pitch: 0.02 }, { at: T.close1 - 0.1, dur: 1.4, c: [0.6, -0.27, 0], h: 2.5, yaw: -0.06, pitch: 0.02 }, { at: T.openM, dur: 4.5, c: [0.6, -0.27, 0], h: 2.5, yaw: 0.07, pitch: 0.02 }, { at: T.again, dur: 3.4, c: [0.62, -0.28, 0], h: 2.45, yaw: -0.05, pitch: 0.02 }]);
  const j = smooth((t - T.tog) / (T.ma - T.tog - 0.35)), gone = 1 - smooth((t - T.again) / 0.35), bs = 0.35, fm: V3 = [1.1, -0.45, 0.45], fa: V3 = [1.05, -0.8, 0.45];
  const mk = pop(t, T.m - 0.1), ak = pop(t, T.a - 0.1), hop = 0.09 * bump(t, T.ma, 0.45), hum = nasal > 0.5 && t > T.m ? 0.012 * Math.sin(t * 55) : 0;
  const mP: V3 = [lerp(1.52, 1.4, j) + hum, lerp(-0.12, -0.12, j) + hop, 0.45], aP: V3 = [lerp(1.52, 1.4 + bs * 1.02, j), lerp(-1.18, -0.12, j) + hop, 0.45];
  const pair = (c: string, a: number, y: number) => { const k = pop(t, a - 0.02), b = 0.06 * bump(t, a + 0.05, 0.4); return <><Blk ch={c} at={mix3([1.05, -0.68, 0.45], [1.4, y + b, 0.45], clamp01(k))} s={bs * k} /><Blk ch="ա" at={mix3([1.05, -0.68, 0.45], [1.4 + bs * 1.02, y + b, 0.45], clamp01(k))} s={bs * k} /></>; };
  const charge = t > T.noNose && t < T.pa ? smooth((t - T.noNose - 0.1) / 0.5) : t > T.or + 0.2 && t < T.ba ? smooth((t - T.or - 0.2) / 0.3) : 0;
  return (
    <>
      <Studio view={cam} at={[0.3, -0.3, 0]} area={2.4} floor={false} bg="#A9D6D3" ambient={0.9} shade={0.75}>
        <Backdrop c={[[0, "#6FB3BA"], [0.5, "#A5D5D2"], [1, "#D8EEE6"]]} y={-0.3} h={7} z={-0.75} /><Waves t={t} k={Math.max(nasal, oral, bump(t, T.pa, 0.9), bump(t, T.ba, 0.9))} c={t > T.noNose ? LIPS : oral > nasal ? "#FFE08A" : nasal > 0.05 ? NOSE : "#FFFFFF"} />
        <Talk a={S.a} v={S.v} peg={S.peg} press={bump(t, T.lips - 0.1, 0.9) + charge * 0.8} face={{ look: [0.7, -0.8], brow: 0.3 + 0.6 * clamp01(mk) * (1 - j), open: 0.6 * bump(t, T.ma, 0.6) + 0.5 * bump(t, T.pa, 0.5) + 0.5 * bump(t, T.ba, 0.5) }}>
          <Flow path={NOSEPATH} t={t} k={nasal} front={clamp01((t - T.air) / 1.0)} color={NOSE} />
          <Flow path={MOUTHPATH} t={t} k={oral} front={t > T.ma - 0.4 ? 1 : clamp01((t - T.openM - 0.1) / 0.7) } color="#F5B81E" />
          {charge > 0.02 ? <Swarm max={20} shadow={false} mat={clay(LIPS, { emissive: LIPS, glow: 0.35 })} pts={Array.from({ length: 20 }, (_, i) => { const u = random(`ch${i}`); return { p: [0.1 + 0.68 * u + 0.015 * Math.sin(t * 22 + i), -0.53 - 0.03 * Math.sin(i * 3 + t * 17) + (u > 0.75 ? -0.06 * (u - 0.75) * 4 : 0), 0.34] as V3, r: 0.036 * charge }; })} /> : null}
          {t > T.pa - 0.05 ? <Swarm max={26} shadow={false} mat={clay(LIPS, { emissive: LIPS, glow: 0.35 })} pts={burst(t, t > T.ba - 0.05 ? T.ba - 0.02 : T.pa - 0.02)} /> : null}
        </Talk>
        {gone > 0.02 ? <><Blk ch="մ" at={mix3(fm, mP, clamp01(mk))} s={bs * mk * gone} rot={[0, 0.0, 0.08 * Math.sin(t * 3) * (1 - j)]} /><Blk ch="ա" at={mix3(fa, aP, clamp01(ak))} s={bs * ak * gone} rot={[0, 0.0, 0.08 * Math.sin(t * 3 + 2) * (1 - j)]} /></> : null}
        {t > T.pa - 0.1 ? pair("պ", T.pa, -0.12) : null}{t > T.ba - 0.1 ? pair("բ", T.ba, -1.16) : null}
      </Studio>
      <Peep x={812} y={455} w={250} h={250} round on={pop(t, T.close1 + 0.1)} bg="#F3D3B4" view={{ pos: [0.25, 1.6, 2.6], look: [0, 1.585, 0.02], fov: 11.5 }} at={[0, 1.4, 0]} area={1}>
        <Toy look={HERO} pose={{ face: { smile: 0, open: S.a > 0.2 ? S.a * 0.95 : 0, brow: 0.3 + 0.5 * S.a, blush: 0.4 + 0.5 * charge } }} onHead={<>{S.peg > 0.05 ? <group position={[0, -0.03, 0.225 + 0.2 * (1 - S.peg)]} rotation={[Math.PI / 2, -Math.PI / 2, 0]}><Peg s={0.42} /></group> : null}{charge > 0.05 ? [-1, 1].map((s) => <Ball key={s} at={[s * 0.115, -0.09, 0.125]} r={0.03 + 0.035 * charge} mat={clay(PAPER.skin, { rough: 0.55 })} shadow={false} />) : null}</>} />
      </Peep>
      <Tag x={540} y={236} on={pop(t, T.lips - 0.05) * (1 - ramp(t, T.nose - 0.25, 0.2))} size={54}>շուրթերը՝ փակ</Tag>
      <Tag x={540} y={236} on={pop(t, T.nose - 0.05) * (1 - ramp(t, T.openM - 0.1, 0.2))} size={54} bg="#BFDDF5">օդը՝ քթով</Tag>
      <Tag x={540} y={236} on={pop(t, T.openM + 0.15) * (1 - ramp(t, T.tog - 0.1, 0.2))} size={54} bg="#FFE9A8">բերանը՝ բաց</Tag>
      <Tag x={540} y={236} on={pop(t, T.noNose - 0.05)} size={54} bg="#FFD9B8">առանց քթի</Tag>
    </>
  );
};

// ================================================================ babble
const BX3 = [-0.68, 0, 0.68], BAND: [Who, string][] = [[TZA, "բաբա"], [OUR, "մամա"], [CHN, "դադա"]];
const Band: React.FC<ShotP> = ({ t, T }) => {
  const at = [T.baba, T.mama2, T.dada], cam = shotAt(t, [{ at: 0, c: [0, 0.5, 0], h: 2.35, yaw: 0.16, pitch: 0.14 }, { at: T.babble.start - 0.1, dur: 3.6, c: [0, 0.42, 0], h: 2.0, yaw: 0.02, pitch: 0.14 }, { at: T.baba - 0.2, dur: 3.4, c: [0, 0.4, 0.1], h: 1.98, yaw: -0.07, pitch: 0.16 }]);
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0]} area={2.0} floor={false} bg="#8FC2C9" {...SOFT}>
        <Nursery /><Rug r={1.55} at={[0, 0, 0.1]} />
        {BAND.map(([who, w], i) => { const idle = 0.45 * flap(t, T.repeat - 0.5 + 0.15 * i, 3, 0.3), sp = Math.max(flap(t, at[i] - 0.06, 2, 0.3), t > at[i] + 0.7 ? 0.7 * flap(t, at[i] + 0.75, 6, 0.3) : 0); return (
          <group key={i}><Tot at={[BX3[i], 0.025, 0]} s={0.98} who={who} yaw={-0.22 * BX3[i]} mouth={Math.max(idle, sp)} smile={0.8} eyes={i === 1 && sp > 0.4 ? 1 : 1} brow={0.2 + 0.7 * sp} look={t < T.repeat - 0.4 ? [[0.8, -0.8, -0.7][i], 0.1] : [0, -0.2 * sp]} turn={t < T.repeat - 0.4 ? 0.25 * Math.sin(t * 1.7 + i * 2) : 0} roll={0.07 * Math.sin(t * 2.4 + i * 1.7)} kick={0.6 + 0.4 * Math.sin(t * 5 + i)} arms={sp > 0.05 ? [[-0.25, 0.34 + 0.1 * sp, 0.18], [0.25, 0.34 + 0.1 * sp, 0.18]] : [[-0.21, 0.15 + 0.06 * Math.abs(Math.sin(t * 6 + i)), 0.25], [0.21, 0.15 + 0.06 * Math.abs(Math.cos(t * 6 + i)), 0.25]]} />
            <Hop w={w} from={totMouth([BX3[i], 0.025, 0], 0.98)} to={[BX3[i] * 0.95, 0.09, 0.6]} t={t} t0={at[i]} s={0.143} /></group>
        ); })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.seven - 0.1)} size={62} bg="#FFD43B">մոտ 7 ամսական</Tag>
    </>
  );
};
const Idle: React.FC<ShotP> = ({ t, T }) => {
  const toT = smooth((t - T.child + 0.25) / 0.4) * (1 - smooth((t - T.nothing - 0.15) / 0.4)), toD = smooth((t - T.nothing - 0.2) / 0.4) * (1 - smooth((t - T.just + 0.2) / 0.35)), tr = 0.75 * toT - 0.75 * toD, test = smooth((t - T.just + 0.1) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.48, 0.05], h: 1.75, yaw: -0.12, pitch: 0.12 }, { at: T.isB - 0.3, dur: 2.8, c: [0, 0.48, 0.05], h: 1.62, yaw: 0.06, pitch: 0.12 }, { at: T.just - 0.1, dur: 0.9, c: [0, 0.53, 0.1], h: 0.62, yaw: 0.0, pitch: 0.03 }]);
  const x = t - T.just, say1 = flap(t, T.child - 0.05, 3, 0.27), say2 = flap(t, T.nothing + 0.25, 3, 0.27), m = t < T.isB + 0.9 ? flap(t, T.isB - 0.1, 4, 0.26) : t < T.just - 0.05 ? Math.max(say1, say2) : x < 0.55 ? smooth(x / 0.25) : x < 1.0 ? 1 - smooth((x - 0.55) / 0.2) : x < 1.35 ? 0 : Math.max(0, Math.sin((x - 1.35) * 11)) * 0.9, lick = t > T.just + 0.85 && t < T.just + 1.45 ? bump(t, T.just + 0.85, 0.6) : 0;
  const px = screenOf(totMouth([0, 0.025, 0], 1), cam), q1 = pop(t, T.child + 0.05) * (1 - ramp(t, T.nothing + 0.1, 0.2)), q2 = pop(t, T.nothing + 0.35) * (1 - ramp(t, T.just - 0.15, 0.2));
  return (
    <>
      <Studio view={cam} at={[0, 0.4, 0]} area={1.6} floor={false} bg="#8FC2C9" {...SOFT}>
        <Nursery /><Rug r={1.4} />
        <Tot at={[0, 0.025, 0]} s={1} mouth={m} press={x > 0.85 && x < 1.35 ? 1 : 0} tongue={lick} smile={0.7} brow={0.4 + 0.5 * m} turn={tr} yaw={tr * 0.35} look={[tr * 0.6, test > 0.5 ? -0.3 : 0]} roll={0.05 * Math.sin(t * 3)} arms={tr > 0.2 ? [[-0.2, 0.2, 0.25], [0.3, 0.36, 0.2]] : tr < -0.2 ? [[-0.3, 0.36, 0.2], [0.2, 0.2, 0.25]] : test > 0.5 ? [[-0.2, 0.3, 0.24], [0.2, 0.3, 0.24]] : [[-0.24, 0.35, 0.18], [0.24, 0.35, 0.18]]} kick={0.5} />
        <Teddy at={[0.62, 0.02, 0.12]} yaw={-0.75} s={0.92} /><Duck at={[-0.58, 0.02, 0.16]} yaw={0.85} s={1.05} />
        {lick > 0.05 ? <Swarm max={7} shadow={false} mat={gloss("#DFF3FC", { opacity: 0.8 })} pts={Array.from({ length: 7 }, (_, i) => { const u = (x * 2 + i / 7) % 1; return { p: [(random(`sp${i}`) - 0.5) * 0.16 * (0.4 + u), 0.44 - 0.02 * i * 0.4 + 0.08 * u, 0.24 + 0.06 * u] as V3, r: 0.012 * Math.sin(Math.PI * u) }; })} /> : null}
      </Studio>
      <Say w="մամա" x={px.x + 205} y={px.y - 262} tip={[px.x + 112, px.y + 14]} on={q1} size={52} q /><Say w="մամա" x={px.x - 205} y={px.y - 262} tip={[px.x - 112, px.y + 14]} on={q2} size={52} q />
      <Tag x={540} y={236} on={pop(t, T.isB - 0.05)} size={66}>թոթովանք</Tag>
    </>
  );
};

// ================================================================ the parents give the meaning
const Sofa: React.FC<{ at?: V3; w?: number; c?: string; c2?: string }> = ({ at = [0, 0, 0], w = 2.1, c = "#E9A892", c2 = "#F3C3B0" }) => { const m = clay(c, { rough: 0.95 }), n = clay(c2, { rough: 0.95 }); return (
  <group position={at}><RBox at={[0, 0.22, 0.02]} size={[w, 0.28, 0.78]} r={0.06} mat={m} />{[-1, 0, 1].map((i) => <RBox key={i} at={[(i * (w - 0.34)) / 3, 0.375, 0.05]} size={[(w - 0.36) / 3, 0.13, 0.7]} r={0.05} mat={n} />)}<RBox at={[0, 0.66, -0.35]} size={[w, 0.72, 0.2]} r={0.09} mat={m} />{[-1, 1].map((q) => <RBox key={q} at={[q * (w / 2 - 0.05), 0.42, 0.02]} size={[0.2, 0.46, 0.8]} r={0.09} mat={m} />)}</group>
); };
const LAP = (i: 0 | 1): { to: V3; pole: V3 } => ({ to: [i ? 0.16 : -0.16, 0.64, 0.28], pole: [i ? 1 : -1, -0.4, -0.3] });
const Give: React.FC<ShotP> = ({ t, T }) => {
  const X = 0.52, hear = smooth((t - T.mama3 + 0.1) / 0.35), melt = smooth((t - T.decides + 0.15) / 0.4), rep = t > T.rep - 0.5 && t < T.so ? 1 : 0, wear = smooth((t - T.becomes - 0.25) / 0.5), lean = smooth((t - T.big + 0.6) / 0.6);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.86, 0], h: 2.05, yaw: 0.14, pitch: 0.1 }, { at: T.parents.start - 0.1, dur: 2.6, c: [0, 0.86, 0], h: 1.86, yaw: 0, pitch: 0.1 }, { at: T.mum - 0.25, dur: 0.9, c: [-0.27, 0.84, 0], h: 1.38, yaw: 0.1, pitch: 0.07 }, { at: T.so - 0.2, dur: 1.0, c: [-0.08, 0.78, 0.1], h: 1.62, yaw: -0.02, pitch: 0.14 }]);
  const by: V3 = [0, 0.44, 0.02], bs = 0.64, bm = totMouth(by, bs), m = Math.max(flap(t, T.mama3 - 0.08, 2, 0.3), t > T.so && t < T.becomes ? 0.6 * flap(t, T.so + 0.1, 5, 0.3) : 0), tap = 0.03 * Math.sin(t * 9) * rep;
  const mum: ToyPose = sit({ lean: 0.1 * lean * (1 - melt), side: -0.1 * lean, arms: [melt > 0.1 && wear < 0.3 ? { to: [lerp(-0.16, 0.0, melt), lerp(0.64, 0.83 + tap, melt), lerp(0.28, 0.2, melt)], pole: [-1, -0.7, 0.1] } : LAP(0), LAP(1)], head: { yaw: 0.42 * lean * (1 - 0.55 * melt), roll: -0.1 * lean - 0.08 * melt, pitch: 0.12 * lean }, face: { worry: 0.3, smile: 1, open: hear > 0.4 && melt < 0.6 ? 0.6 : 0.5 * flap(t, T.rep - 0.35, 5, 0.3) * rep, brow: hear, blush: 0.4 + 0.5 * melt, eyes: melt > 0.9 && t < T.rep - 0.4 ? 0.06 : 1, look: [0.7 * lean, -0.5 * lean] } });
  const sad = smooth((t - T.decides) / 0.5), dad: ToyPose = sit({ lean: 0.12 * lean * (1 - sad), side: 0.1 * lean * (1 - sad), arms: [LAP(0), LAP(1)], head: { yaw: -0.42 * lean, roll: 0.1 * lean, pitch: 0.12 * lean + 0.06 * sad }, face: { smile: sad > 0.5 ? (t > T.so ? 0.6 : -0.5) : 0.9, worry: sad > 0.5 && t < T.so ? 0.9 : 0.22, brow: hear * (1 - sad), look: [-0.7 * lean, -0.4 * lean] } });
  const gather = smooth((t - T.becomes + 0.15) / 0.45), tb: V3 = [0, 0.475, 0.72], s = 0.13;
  const chest: V3 = [-X + 0.03, 0.8, 0.13];
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={1.9} floor={false} bg="#8FC2C9" {...SOFT}>
        <Nursery /><Sofa /><Rug at={[0, 0, 0.7]} r={1.1} />
        <group position={[0, 0, 0.72]}><RBox at={[0, 0.385, 0]} size={[1.05, 0.05, 0.44]} r={0.02} mat={clay("#C99767", { rough: 0.6 })} />{[-0.44, 0.44].map((x) => <RBox key={x} at={[x, 0.18, 0]} size={[0.06, 0.36, 0.36]} r={0.015} mat={clay("#B07F52")} />)}</group>
        <Person at={[-X, 0, -0.06]} look={MOM} pose={mum} hands={[melt > 0.1 && wear < 0.3 ? { i: 0, dir: [0.95, 0.4, 0.1], up: [-0.1, 0.1, 1], pose: "flat" } : { i: 0, dir: [0.2, -0.15, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.2, -0.15, 1], up: [0, 1, 0.2], pose: "flat" }]} onTorso={wear >= 1 ? <Sign w="մամա" at={[0, 0.25, 0.178]} s={1} /> : undefined} />
        <Person at={[X, 0, -0.06]} look={DAD} pose={dad} hands={[{ i: 0, dir: [0.2, -0.15, 1], up: [0, 1, 0.2], pose: "flat" }, { i: 1, dir: [-0.2, -0.15, 1], up: [0, 1, 0.2], pose: "flat" }]} onHead={<Whiskers c={DAD.hair ?? "#2C2430"} />} />
        <Tot at={by} s={bs} mouth={m} smile={0.7} turn={0.2 * Math.sin(t * 1.3)} look={[0.3 * Math.sin(t * 1.1), t > T.so ? -0.7 : 0]} brow={0.3} kick={0.6} roll={0.05 * Math.sin(t * 2.3)} arms={[[-0.23, 0.25 + 0.1 * m, 0.22], [0.23, 0.25 + 0.1 * m, 0.22]]} />
        {gather <= 0 ? <Hop w="մամա" from={bm} to={tb} t={t} t0={T.mama3} s={s} mess={1} /> : wear < 1 ? <Sign w="մամա" str={wear > 0.5} at={mix3([0, 0.475 + 0.13 * Math.sin((Math.PI / 2) * gather), 0.78], [chest[0], chest[1], chest[2] + 0.0], wear)} s={lerp(1.15, 1, wear) * (0.6 + 0.4 * gather)} /> : null}
        {[0, 1, 2].map((i) => { const u = clamp01((t - T.decides - 0.1 - 0.22 * i) / 1.6); return u > 0 && u < 1 ? <Love key={i} at={[-X + 0.24 * (i - 1) + 0.04 * Math.sin(t * 4 + i), 1.38 + 0.42 * u, 0.12]} s={0.17 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05))} rot={[0, 0, 0.25 * (1 - i)]} /> : null; })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.mean - 0.05) * (1 - ramp(t, T.mama3 - 0.2, 0.2))} size={54}>իմաստը տալիս են մեծերը</Tag>
      <Say w="մամա" x={600} y={385} tip={[548, 535]} on={(pop(t, T.rep - 0.35) + 0.1 * bump(t, T.rep + 0.3, 0.4)) * (1 - ramp(t, T.so - 0.15, 0.2))} size={56} />
      <Stamp x={540} y={262} on={clamp01((t - T.becomes - 0.55) / 0.22)} color="#1E9C8C" size={92}>բառ</Stamp>
    </>
  );
};

// ================================================================ why «մ» for the mother: a guess
const Basket: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="mw-bask" pts={[[0, 0], [0.16, 0], [0.235, 0.17], [0.245, 0.2], [0.23, 0.205], [0.15, 0.02], [0, 0.02]]} mat={clay("#D9A866", { rough: 0.9, side: THREE.DoubleSide })} />{[0.045, 0.1, 0.155].map((y, i) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay(i % 2 ? "#C08A4C" : "#E8C088", { rough: 0.9 })}><torusGeometry args={[0.181 + (y - 0.045) * 0.44, 0.013, 8, 48]} /></mesh>)}</group>;
const PILE: V3[] = [[-0.09, 0.14, 0.06], [0.06, 0.13, 0.08], [0.0, 0.14, -0.08], [0.12, 0.15, -0.04], [-0.12, 0.17, -0.05], [-0.03, 0.25, 0.07], [0.09, 0.26, 0.05], [0.02, 0.27, -0.06], [-0.1, 0.28, 0.01], [0.02, 0.37, 0.02]];
const Park: React.FC = () => <><Backdrop c={DAY} y={1.4} h={8} /><Hills /><Trees /><RBox at={[0, -0.06, 3.5]} size={[18, 0.1, 21]} r={0.01} mat={clay("#A5CB84", { rough: 1 })} /><Swarm mat={clay("#FFFFFF", { rough: 0.9 })} shadow={false} pts={Array.from({ length: 34 }, (_, i) => ({ p: [(random(`fx${i}`) - 0.5) * 5, 0.012, -2.4 + 3.6 * random(`fz${i}`)] as V3, r: 0.018 + 0.012 * random(`fr${i}`) }))} /><Cloud at={[-1.9, 2.75, -6]} s={1.1} id={7} /><Cloud at={[2.0, 3.0, -6.5]} s={1.3} id={9} /></>;
const Rain: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.nasal.start, X = 0.5, land = (i: number) => s0 + 0.35 + i * ((T.toMom + 0.25 - s0 - 0.35) / 9), one = T.often + 0.1, full = pop(t, T.toMom);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.08, 0], h: 2.4, yaw: 0.12, pitch: 0.04 }, { at: s0 - 0.1, dur: 3.8, c: [0, 1.1, 0], h: 2.16, yaw: -0.06, pitch: 0.05 }]);
  const hold = (k: number): ToyPose => ({ arms: [{ to: [-0.215, 0.93 - 0.03 * k, 0.3], pole: [-1, -0.5, -0.3] }, { to: [0.215, 0.93 - 0.03 * k, 0.3], pole: [1, -0.5, -0.3] }] });
  const fall = (a: number, home: V3, x: number, i: number) => { const u = clamp01((t - a + 0.75) / 0.75); if (u <= 0) return null; const y = lerp(1.95, home[1], u * u); return <Blk key={i} ch="մ" at={[x + home[0], y + (u >= 1 ? 0.03 * Math.abs(Math.sin((t - a) * 14)) * Math.max(0, 1 - (t - a) * 4) : 0), home[2]]} s={0.145 * Math.min(1, u * 5)} rot={[(1 - u) * 5 + random(`rx${i}`) * 0.5, random(`ry${i}`) * 1.2 - 0.6, (1 - u) * 3 + random(`rz${i}`) * 0.6 - 0.3]} />; };
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.2} floor={false} bg="#BFE3F3" {...SOFT}>
        <Park /><Cloud at={[-X, 2.03, 0.1]} s={0.72} c="#9DBBE6" face id={1} /><Cloud at={[X, 1.99, 0.1]} s={0.36} face id={4} />
        <Person at={[-X, 0, 0]} yaw={0.12} look={MOM} pose={{ ...hold(clamp01(full)), head: { pitch: 0.1 - 0.15 * (1 - clamp01(full)) }, face: { smile: 1, open: 0.55 * clamp01(full), brow: 0.7, look: [0, 0.6 - 1.3 * clamp01(full)] } }} hands={[{ i: 0, dir: [0.5, -0.1, 0.8], up: [-1, 0.2, 0.4], pose: "open" }, { i: 1, dir: [-0.5, -0.1, 0.8], up: [1, 0.2, 0.4], pose: "open" }]}><Basket at={[0, 0.84 - 0.03 * clamp01(full), 0.36]} /></Person>
        <Person at={[X, 0, 0]} yaw={-0.12} look={DAD} pose={{ ...hold(0), head: { yaw: t > one ? -0.45 * smooth((t - one - 0.3) / 0.4) : 0, pitch: t > one ? 0.12 : -0.05 }, face: { smile: t > one ? -0.7 : 0.5, worry: t > one ? 1 : 0, look: t > one ? [-0.8, 0] : [0, 0.8] } }} hands={[{ i: 0, dir: [0.5, -0.1, 0.8], up: [-1, 0.2, 0.4], pose: "open" }, { i: 1, dir: [-0.5, -0.1, 0.8], up: [1, 0.2, 0.4], pose: "open" }]} onHead={<Whiskers c={DAD.hair ?? "#2C2430"} />}><Basket at={[0, 0.84, 0.36]} /></Person>
        {PILE.map((p, i) => fall(land(i), [p[0], p[1] + 0.84, p[2] + 0.36], -X + 0.045, i))}{fall(one, [0.02, 0.97, 0.36], X - 0.045, 20)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, s0 + 0.2)} size={60} bg="#BFDDF5">ինչո՞ւ մայրիկին</Tag>
    </>
  );
};
const Bottle: React.FC<{ s?: number; milk?: number }> = ({ s = 1, milk = 0.8 }) => ( // along +y, the teat at the origin
  <group scale={s}><Lathe at={[0, 0, 0]} name="mw-teat" pts={[[0, -0.01], [0.012, 0], [0.014, 0.02], [0.036, 0.035], [0.036, 0.045], [0, 0.045]]} mat={clay("#F2C9A0")} /><mesh position={[0, 0.052, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#F4A9B8")}><torusGeometry args={[0.042, 0.014, 12, 36]} /></mesh>
    <Lathe at={[0, 0.055, 0]} name={`mw-mlk${Math.round(milk * 10)}`} pts={[[0, 0], [0.04, 0], [0.043, 0.02], [0.043, 0.17 * milk], [0, 0.17 * milk]]} mat={clay("#FFFFFF", { rough: 0.4 })} /><Lathe at={[0, 0.05, 0]} name="mw-bot" pts={[[0, 0], [0.045, 0], [0.049, 0.02], [0.05, 0.19], [0.04, 0.21], [0, 0.212]]} mat={clay("#DDF0F8", { opacity: 0.45, rough: 0.05, coat: 1 })} />{[0.09, 0.125, 0.16, 0.195].map((y) => <RBox key={y} at={[0, y, 0.051]} size={[0.026, 0.005, 0.004]} r={0.001} mat={clay("#8B7FA8")} shadow={false} />)}</group>
);
const Linguist: React.FC<ShotP> = ({ t, T }) => {
  const k = pop(t, T.guess - 0.05), type = Math.sin(t * 16), cam = shotAt(t, [{ at: 0, c: [0.15, 1.08, 0], h: 2.05, yaw: -0.22, pitch: 0.1 }, { at: T.ling - 0.1, dur: 2.6, c: [0.12, 1.14, 0], h: 1.8, yaw: 0.05, pitch: 0.08 }]);
  const up = smooth((t - T.guess + 0.25) / 0.4), pose: ToyPose = sit({ hip: -0.3, lean: 0.12 * (1 - up), arms: [{ to: [-0.12, 0.86 + 0.015 * type, 0.36], pole: [-1, -0.5, -0.2] }, up > 0.05 ? { to: [lerp(0.12, 0.1, up), lerp(0.86, 1.06, up), lerp(0.36, 0.27, up)], pole: [1, -0.6, 0.1] } : { to: [0.12, 0.86 - 0.015 * type, 0.36], pole: [1, -0.5, -0.2] }], head: { pitch: 0.14 * (1 - up) - 0.08 * up, yaw: 0.3 * up }, face: { look: [0.6 * up, -0.6 + 1.4 * up], smile: 0.5, brow: 0.8 * up } });
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.0} floor={false} bg="#4F6F78" {...SOFT}>
        <Built g={booksGeo()} at={[0, 0, -1.35]} /><RBox at={[0, -0.05, 6.05]} size={[7, 0.1, 15.9]} mat={clay("#8A6A50")} />
        <Table at={[0, 0, 0.08]} w={1.8} d={0.8} color="#A8754A" />
        <Person at={[-0.2, 0, -0.5]} look={{ top: "#6E7486", legs: "#4C4A58", hair: "#A8A29B", style: "short", logo: false }} pose={pose} hands={[{ i: 0, dir: [0.1, -0.35, 1], up: [0, 1, 0.3], pose: "open" }, up > 0.3 ? { i: 1, dir: [-0.35, 0.9, 0.1], up: [0.3, 0.1, 1], pose: "open" } : { i: 1, dir: [-0.1, -0.35, 1], up: [0, 1, 0.3], pose: "open" }]} onHead={<Glasses />} onTorso={<><RBox at={[0, 0.36, 0.115]} size={[0.11, 0.18, 0.03]} r={0.012} mat={clay("#FFFFFF")} /><RBox at={[0, 0.35, 0.132]} size={[0.035, 0.17, 0.014]} r={0.006} mat={clay("#8A3B46")} /></>} />
        {/* a typewriter */}
        <group position={[-0.2, 0.74, -0.02]}><RBox at={[0, 0.045, 0.02]} size={[0.36, 0.09, 0.3]} r={0.03} mat={gloss("#3B5B58")} /><RBox at={[0, 0.11, -0.07]} size={[0.34, 0.07, 0.12]} r={0.03} mat={gloss("#3B5B58")} /><Seg a={[-0.2, 0.15, -0.09]} b={[0.2, 0.15, -0.09]} r={0.024} mat={gloss("#2B2530")} /><RBox at={[0, 0.25, -0.115]} size={[0.24, 0.24, 0.004]} r={0.001} rot={[-0.15, 0, 0]} mat={clay("#FFFDF6")} />{[0, 1, 2].map((r) => [-3, -2, -1, 0, 1, 2, 3].map((i) => <Ball key={`${r}${i}`} at={[i * 0.042 + 0.012 * r, 0.093 - 0.008 * r, 0.05 + r * 0.04]} r={[0.015, 0.009, 0.015]} mat={clay("#FFF6E8")} shadow={false} />))}</group>
        <group position={[0.62, 0.74, 0.02]}><Tome at={[0, 0.03, 0]} rot={[-Math.PI / 2, 0, 0.2]} size={[0.34, 0.25, 0.06]} c="#B8483E" /><Tome at={[0.01, 0.085, 0.0]} rot={[-Math.PI / 2, 0, -0.1]} size={[0.31, 0.23, 0.05]} c="#D9A24A" /></group>
        {/* his idea */}
        <group position={[0.52, 1.62, -0.15]} scale={k}>{[[0, 0, 0, 0.27], [0.27, -0.04, 0.0, 0.2], [-0.27, -0.03, 0.0, 0.2], [0.13, 0.13, -0.02, 0.2], [-0.13, 0.14, -0.02, 0.2]].map(([x, y, z, r], i) => <Ball key={i} at={[x, y, z]} r={[r, r * 0.86, r * 0.45]} mat={clay("#FFFFFF", { rough: 0.9 })} shadow={false} />)}<Ball at={[-0.38, -0.2, 0.0]} r={0.055} mat={clay("#FFFFFF")} shadow={false} /><Ball at={[-0.47, -0.27, 0.0]} r={0.032} mat={clay("#FFFFFF")} shadow={false} />
          <group position={[-0.17, -0.09, 0.2]} rotation={[0, 0, -0.35]}><Bottle s={1.0} /></group><Blk ch="մ" at={[0.15, 0.02, 0.24]} s={0.19} rot={[0, -0.1, 0.06 * Math.sin(t * 4)]} /></group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.name - 0.35)} size={56}>Ռոման Յակոբսոն</Tag>
      <Stamp x={640} y={985} on={clamp01((t - T.guess - 0.1) / 0.22)} color={RED} size={76}>վարկած</Stamp>
    </>
  );
};
const LAMPY: V3 = [0.95, 0, -0.55];
const Lamp: React.FC<{ at: V3 }> = ({ at }) => <group position={at}><Lathe at={[0, 0, 0]} name="mw-lb" pts={[[0, 0], [0.15, 0], [0.15, 0.02], [0.02, 0.05], [0.016, 1.3], [0, 1.3]]} mat={clay("#B98556")} /><Lathe at={[0, 1.24, 0]} name="mw-ls" pts={[[0.2, 0], [0.13, 0.28], [0.125, 0.28], [0.195, 0]]} mat={clay("#FFE9BE", { emissive: "#FFD98A", glow: 0.7, side: THREE.DoubleSide })} shadow={false} /></group>;
const Feed: React.FC<ShotP> = ({ t, T }) => {
  const suck = Math.sin(t * 8), hum = smooth((t - T.noseN + 0.1) / 0.3), cant = pop(t, T.cant - 0.1) * (1 - ramp(t, T.noseN - 0.15, 0.2));
  const cam = shotAt(t, [{ at: 0, c: [0.02, 0.98, 0], h: 1.75, yaw: 0.35, pitch: 0.1 }, { at: T.milk - 0.15, dur: 1.5, c: [0.0, 0.92, 0.1], h: 1.2, yaw: 0.2, pitch: 0.12 }, { at: T.cant - 0.6, dur: 1.1, c: [-0.13, 1.0, 0.26], h: 0.58, yaw: 0.08, pitch: 0.08 }, { at: T.noseN, dur: 2.2, c: [-0.13, 1.04, 0.26], h: 0.62, yaw: -0.04, pitch: 0.08 }]);
  const pose: ToyPose = sit({ arms: [{ to: [-0.27, 0.84, 0.24], pole: [-1, -0.5, -0.1] }, { to: [0.13, 0.92, 0.42], pole: [1, -0.5, 0] }], head: { pitch: 0.3, yaw: -0.22, roll: 0.06 }, face: { smile: 1, eyes: 0.95, worry: 0.55, brow: 0.35, blush: 0.75, look: [-0.7, -1.1] } });
  const hd: V3 = [-0.2, 0.96, 0.24], hq: V3 = [-0.42, 0.12, 0.3];
  // the nose of the tilted head, for what comes out of it
  const M = new THREE.Matrix4().compose(new THREE.Vector3(...hd), new THREE.Quaternion().setFromEuler(new THREE.Euler(...hq)), new THREE.Vector3(0.62, 0.62, 0.62)), at = (p: V3): V3 => { const v = new THREE.Vector3(...p).applyMatrix4(M); return [v.x, v.y, v.z]; };
  const n0 = at([0.03, -0.03, 0.235]), path: V3[] = [n0, [n0[0] - 0.012, n0[1] + 0.055, n0[2] + 0.06], [n0[0] - 0.045, n0[1] + 0.125, n0[2] + 0.06], [n0[0] - 0.1, n0[1] + 0.185, n0[2] + 0.04], [n0[0] - 0.15, n0[1] + 0.225, n0[2] + 0.02]];
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={1.7} floor={false} bg="#4A6B86" light={1.75} ambient={0.62} shade={0.8} keyColor="#FFDFB0" keyDir={[3.4, 4.6, 3.6]}>
        <Walls wall="#5B83A0" floor="#9A7458" z={-1.0} panel="#7FA3B8" skirt="#DCE8EE" /><Lamp at={LAMPY} /><pointLight position={[0.95, 1.35, -0.35]} intensity={2.2} distance={3.4} color="#FFC673" /><Soft pts={[{ p: [0.95, 1.38, -0.75], r: 0.75, a: 0.6 }]} color="#FFD898" /><Window at={[-0.95, 1.55, -0.98]} night /><Frame at={[0.1, 1.72, -0.97]} kind="heart" /><Plant at={[-0.95, 0, -0.55]} s={1.05} />
        <group position={[0, 0, -0.06]}><RBox at={[0, 0.24, 0.02]} size={[0.86, 0.3, 0.76]} r={0.07} mat={clay("#E3B15E", { rough: 0.95 })} /><RBox at={[0, 0.72, -0.34]} size={[0.9, 0.86, 0.2]} r={0.1} mat={clay("#E3B15E", { rough: 0.95 })} />{[-1, 1].map((q) => <RBox key={q} at={[q * 0.44, 0.44, 0.02]} size={[0.18, 0.44, 0.78]} r={0.08} mat={clay("#D9A24A", { rough: 0.95 })} />)}</group>
        <Person at={[0, 0, -0.06]} look={MOM} pose={pose} hands={[{ i: 0, dir: [0.75, 0.25, 0.5], up: [-0.4, -0.6, 0.6], pose: "open" }, { i: 1, dir: [-0.75, 0.1, -0.1], up: [0.1, 0.4, 0.9], pose: "open" }]}>
          <Seg a={[-0.1, 0.82, 0.26]} b={[0.2, 0.72, 0.3]} r={0.105} r2={0.08} mat={clay("#FFE7BE", { rough: 0.95 })} />
          <group position={[hd[0], hd[1], hd[2] + 0.0]} rotation={hq} scale={0.62}>
            <TotHead who={OUR} press={1} eyes={t > T.mmm - 0.2 ? -1 : 0.75} smile={0} puff={0.35 + 0.35 * suck} look={[0.3, 0.3]} brow={0.2} />
            <group position={[0.004, -0.092, 0.212 + 0.004 * suck]} rotation={[Math.PI / 2 + 0.12, 0, -0.62]}><Bottle s={1.12} milk={1.0} /></group>
          </group>
        </Person>
        <group position={[0, 0, -0.06]}><Flow path={path} t={t} k={hum} front={smooth((t - T.noseN + 0.05) / 0.7)} color={NOSE} n={22} sp={0.55} r={0.0085} amp={0.009} />
          {[0, 1, 2].map((i) => { const k = pop(t, T.mmm - 0.05 + 0.16 * i); return <Blk key={i} ch="մ" at={[-0.39 + 0.085 * i, 1.255 + 0.012 * Math.sin(t * 5 + i), 0.3]} s={0.078 * k} rot={[-0.05, 0.05, 0.08 * Math.sin(t * 5 + i)]} />; })}</group>
      </Studio>
      <Tag x={540} y={236} on={cant} size={54} bg="#FBE3E3">բերանը չի կարող բացել</Tag>
      <Tag x={540} y={236} on={pop(t, T.noseN)} size={60} bg="#BFDDF5">քթով՝ «մմմ»</Tag>
      <Stamp x={800} y={1010} on={1} color={RED} size={48}>վարկած</Stamp>
    </>
  );
};
const cribGeo = () => build("mw-crib", () => { const o: Part[] = [], w = "#FFFDF6"; for (const z of [-0.32, 0.32]) { o.push({ g: BX(1.0, 0.06, 0.05, 0.012), c: w, at: [0, 0.72, z] }, { g: BX(1.0, 0.06, 0.05, 0.012), c: w, at: [0, 0.22, z] }); for (let i = 0; i < 9; i++) o.push({ g: CY(0.013, 0.46, 10), c: w, at: [-0.4 + i * 0.1, 0.47, z] }); } for (const x of [-0.5, 0.5]) { for (const z of [-0.32, 0.32]) o.push({ g: BX(0.06, 0.86, 0.06, 0.012), c: "#E9B98C", at: [x, 0.43, z] }, { g: SP(0.042), c: "#E9B98C", at: [x, 0.88, z] }); o.push({ g: BX(0.045, 0.06, 0.62, 0.012), c: w, at: [x, 0.72, 0] }, { g: BX(0.045, 0.06, 0.62, 0.012), c: w, at: [x, 0.22, 0] }); } o.push({ g: BX(0.94, 0.12, 0.58, 0.03), c: "#CFE3EE", at: [0, 0.3, 0] }); return o; });
const Crib: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.acc, turn = smooth((t - T.turns - 0.1) / 0.6), come = smooth((t - T.toMom2) / 0.8), cam = shotAt(t, [{ at: 0, c: [0.02, 0.92, 0], h: 2.15, yaw: 0.2, pitch: 0.1 }, { at: s0 - 0.1, dur: 3.4, c: [0.02, 0.92, 0], h: 1.85, yaw: -0.03, pitch: 0.1 }]);
  const by: V3 = [-0.42, 0.36, 0.02], bs = 0.74, m = t < T.turns - 0.05 ? 0 : flap(t, T.turns, 7, 0.27), px = screenOf(totMouth(by, bs), cam), mama = t > T.turns - 0.05;
  const mp: ToyPose = { lean: 0.22 * come, arms: turn < 0.5 ? [{ to: [-0.15, 1.0, 0.34], pole: [-1, -0.5, 0] }, { to: [0.15, 1.0, 0.34], pole: [1, -0.5, 0] }] : [{ to: [-0.17, lerp(1.0, 1.02, come), lerp(0.34, 0.46, come)], pole: [-1, -0.5, 0] }, { to: [0.17, lerp(1.0, 1.02, come), lerp(0.34, 0.46, come)], pole: [1, -0.5, 0] }], head: { pitch: 0.12 * come }, face: { smile: 1, open: 0.5 * come, brow: 0.8 * turn, look: [0, -0.4] } };
  return (
    <>
      <Studio view={cam} at={[0, 0.8, 0]} area={1.9} floor={false} bg="#9DBFA3" {...SOFT}>
        <Walls wall="#8DB8C9" floor="#B98F6C" z={-1.0} panel="#DCEAEE" /><Window at={[-0.75, 1.6, -0.98]} /><Sunlight at={[-0.15, 0.95, -0.965]} s={1.2} k={0.4} /><Lamp at={[1.12, 0, -0.75]} /><Frame at={[0.28, 1.68, -0.97]} kind="heart" /><Rug at={[-0.2, 0, 0.1]} r={1.15} />
        <Built g={cribGeo()} at={[-0.42, 0, 0.0]} mat={undefined} />
        <Tot at={by} s={bs} yaw={0.55} mouth={m} press={mama ? 0 : 1} look={[0.6, 0.5]} brow={0.6} eyes={1} arms={mama ? [[-0.2, 0.52, 0.24], [0.26, 0.55, 0.2]] : [[-0.2, 0.42, 0.25], [0.2, 0.42, 0.25]]} roll={0.05 * Math.sin(t * 3)} />
        <Person at={[lerp(0.68, 0.5, come), 0, -0.02]} yaw={lerp(2.5, -1.15, turn)} look={MOM} pose={mp} hands={[{ i: 0, dir: [0.1, 0.25, 1], up: [-0.4, 0.8, 0], pose: "open" }, { i: 1, dir: [-0.1, 0.25, 1], up: [0.4, 0.8, 0], pose: "open" }]}>{turn < 0.4 ? <RBox at={[0, 1.02, 0.42]} size={[0.36, 0.09, 0.26]} r={0.03} mat={clay("#F4A9B8", { rough: 0.95 })} /> : null}</Person>
      </Studio>
      <Say w={mama ? "մամա" : "մմմ"} x={px.x + 60} y={px.y - 240} tip={[px.x + 14, px.y - 14]} on={(mama ? 1 + 0.16 * bump(t, T.turns, 0.45) + 0.06 * bump(t, T.calling, 0.4) : pop(t, s0 - 0.1))} size={58} />
      <Tag x={540} y={236} on={pop(t, s0)} size={56}>ըստ Յակոբսոնի</Tag>
      <Stamp x={800} y={1010} on={1} color={RED} size={48}>վարկած</Stamp>
    </>
  );
};

// ================================================================ the words of the world, caught and counted
const wingGeo = () => once("mw-wing", () => new THREE.BoxGeometry(1, 0.03, 0.72).translate(0.5, 0, 0));
const inkGeo = () => once("mw-wink", () => { const g = [-0.18, 0, 0.18].map((z, i) => new THREE.BoxGeometry([0.6, 0.66, 0.44][i], 0.034, 0.06).translate(0.52, 0.002, z)); const pos: number[] = [], nor: number[] = []; for (const x of g) { const n = x.toNonIndexed(); pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); } const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); return o; });
// word cards that fly like butterflies: two wings each
const Flutter: React.FC<{ list: { p: V3; yaw: number; s: number; f: number }[]; color: string }> = ({ list, color }) => {
  const ms = list.flatMap(({ p, yaw, s, f }) => [0, 1].map((q) => { const m = new THREE.Matrix4().makeTranslation(...p); m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.55, yaw, 0, "YXZ"))); m.multiply(new THREE.Matrix4().makeRotationZ((q ? 1 : -1) * 0 + (q ? Math.PI - 0.2 - f : 0.2 + f))); return m.multiply(new THREE.Matrix4().makeScale(s, s * (q ? -1 : 1), s)); }));
  return <><Inst geo={wingGeo()} mat={clay(color, { rough: 0.7, side: THREE.DoubleSide, emissive: color, glow: 0.45 })} ms={ms} shadow /><Inst geo={inkGeo()} mat={clay("#FFFFFF", { rough: 0.7, side: THREE.DoubleSide, emissive: "#FFFFFF", glow: 0.5 })} ms={ms} /></>;
};
const MOMC = "#9A7DD0", DADC = "#7FB262";
const NETP: [number, number][] = [[0.21, 0], [0.205, 0.16], [0.17, 0.36], [0.09, 0.54], [0.02, 0.6]];
const Net: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.count.start, G: V3 = [0.45, 0.76, -0.4], R = 0.64, go = T.mur, sw = t > go ? Math.sin((t - go) * 3.4) : 0.2 * Math.sin(t * 2), n = 40;
  const cam = shotAt(t, [{ at: 0, c: [0.1, 0.98, 0], h: 2.6, yaw: 0.2, pitch: 0.1 }, { at: s0 - 0.1, dur: 3, c: [0.05, 0.98, 0], h: 2.3, yaw: 0.05, pitch: 0.1 }, { at: T.world, dur: 4.6, c: [0.05, 1.0, 0], h: 2.15, yaw: -0.08, pitch: 0.12 }]);
  const mouthN: V3 = [0.17 + 0.16 * sw, 1.84 + 0.1 * Math.cos((t - go) * 6.8) * (t > go ? 1 : 0), 0.42];
  const count = Math.round(1072 * smooth((t - T.coll + 0.2) / (T.n1072 + 0.35 - T.coll)));
  const list = Array.from({ length: n }, (_, i) => {
    const a = go + 0.3 + (i / n) * (T.n1072 + 0.6 - go), born = s0 - 0.6 + random(`b${i}`) * 1.4, u = clamp01((t - a + 1.1) / 1.1), th = random(`th${i}`) * 6.28, ph = 0.15 + random(`ph${i}`) * 1.2, r = R + 0.12 + 0.5 * smooth((t - born) / 1.5) * (0.35 + 0.65 * random(`r${i}`));
    const w = th + t * (0.5 + 0.4 * random(`sp${i}`)), home: V3 = [G[0] + r * Math.cos(ph) * Math.cos(w), G[1] + r * Math.sin(ph) + 0.08 * Math.sin(t * 5 + i), G[2] + 0.25 + r * Math.cos(ph) * Math.sin(w) * 0.8];
    const p = mix3(home, [mouthN[0], mouthN[1] - 0.05, mouthN[2]], smooth(u)); p[1] += 0.18 * Math.sin(Math.PI * u);
    return { p, yaw: w + 1.2, s: (t > a ? 0 : 0.15) * clamp01((t - born) / 0.4) * (1 - 0.35 * u), f: 0.55 + 0.5 * Math.sin(t * 17 + i * 1.7), m: i % 2 };
  });
  const pose: ToyPose = { twist: 0.25 * sw, side: -0.06 * sw, arms: [{ to: [0.0 + 0.1 * sw, 1.06, 0.36], pole: [-1, -0.6, 0] }, { to: [0.24 + 0.14 * sw, 1.3, 0.36], pole: [1, -0.6, 0] }], head: { yaw: 0.4 + 0.2 * sw, pitch: -0.2 }, face: { smile: 1, open: t > go ? 0.35 : 0, brow: 0.6, look: [0.6, 0.5] } };
  const px = -0.62, h1: V3 = [px + 0.0 + 0.1 * sw, 1.06, 0.42], ax = new THREE.Vector3(mouthN[0], mouthN[1], mouthN[2]).sub(new THREE.Vector3(...h1)).normalize(), ringQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0.8, 0.72 + 0.15 * sw, 0.42).normalize());
  const rim: V3 = [mouthN[0] - ax.x * 0.2, mouthN[1] - ax.y * 0.2, mouthN[2] - ax.z * 0.2];
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.3} floor={false} bg="#CFE4F2" {...SOFT}>
        <Park />
        <Globe at={G} r={R} spin={-1.1 - t * 0.28} lean={0.41} />
        <Lathe at={[G[0], -0.0, G[2]]} name="mw-gst" pts={[[0, 0], [0.36, 0], [0.34, 0.05], [0.1, 0.09], [0.06, 0.16], [0, 0.16]]} mat={clay("#B98556")} />
        <Person at={[px, 0, 0.06]} look={{ top: "#D8C3A0", legs: "#5C5648", hair: "#6B4A35", style: "short", logo: false }} pose={pose} hands={[{ i: 0, dir: [0.75, 0.5, 0.4], up: [-0.3, 0.3, 0.9], pose: "fist" }, { i: 1, dir: [0.3, 0.7, 0.5], up: [0.6, -0.1, 0.8], pose: "fist" }]} onHead={<Glasses />} onTorso={<RBox at={[0, 0.36, 0.115]} size={[0.1, 0.17, 0.03]} r={0.012} mat={clay("#FFFFFF")} />} />
        {/* the net: a stick, a ring, a bag of gauze */}
        <Seg a={[h1[0] - ax.x * 0.25, h1[1] - ax.y * 0.25, h1[2] - ax.z * 0.25]} b={rim} r={0.016} mat={clay("#B98556")} />
        <group position={mouthN} quaternion={ringQ}><group><mesh material={clay("#C65B4E", { rough: 0.5 })} castShadow><torusGeometry args={[0.21, 0.014, 10, 44]} /></mesh>
          <group rotation={[-Math.PI / 2 - 0.12 * Math.sin(t * 6), 0, 0]}><Lathe at={[0, 0, 0]} name="mw-net" pts={NETP} mat={clay("#FFFFFF", { opacity: 0.32, side: THREE.DoubleSide, rough: 0.9 })} /><mesh geometry={once("mw-netw", () => new THREE.LatheGeometry(new THREE.SplineCurve(NETP.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(11), 20))} material={once("mw-netm", () => new THREE.MeshBasicMaterial({ color: "#FFFFFF", wireframe: true }))} /></group></group></group>
        <Flutter color={MOMC} list={list.filter((b) => b.m === 0)} /><Flutter color={DADC} list={list.filter((b) => b.m === 1)} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.anth) * (1 - ramp(t, T.coll - 0.3, 0.2))} size={56}>Ջորջ Մերդոք</Tag>
      <Tag x={540} y={236} on={pop(t, T.coll - 0.1)} size={74} bg={t > T.n1072 + 0.3 ? "#FFD43B" : "#FFFFFF"}>{String(count)} բառ</Tag>
      <Tag x={300} y={1040} on={pop(t, T.coll + 0.55)} size={46} bg="#DCD0F2">մայր</Tag><Tag x={780} y={1040} on={pop(t, T.coll + 1.2)} size={46} bg="#D5E8C6">հայր</Tag>
    </>
  );
};
// 100 blocks for each: the share of Murdock's words with «մ» or «ն» (531 words for the mother, 541 for the father)
const SHARE = { mom: 55, dad: 15 };
const CS = 0.078;
const Hundred: React.FC<{ at: V3; n: number; k: number; built: number; hot: string }> = ({ at, n, k, built, hot }) => {
  const lit = k * n, cell = (i: number): V3 => [at[0] + ((i % 10) - 4.5) * CS, at[1] + (Math.floor(i / 10) + 0.5) * CS, at[2]];
  const drop = (i: number) => { const u = clamp01(built * 1.9 - (i / 100) * 0.9); return { y: 0.9 * (1 - u) * (1 - u), s: u > 0.02 ? 1 : 0 }; };
  const box = () => once("mw-cell", () => { const g = BX(1, 1, 1, 0.12); return g; });
  return (
    <>
      <Copies geo={box()} mat={clay("#FFFFFF", { rough: 0.55, coat: 0.2 })} items={Array.from({ length: 100 }, (_, i) => { const p = cell(i), d = drop(i), on = i < lit, b = on ? 0.03 * Math.max(0, 1 - Math.abs(lit - i) / 5) : 0; return { p: [p[0], p[1] + d.y, p[2] + b] as V3, s: d.s * CS * 0.94, c: on ? hot : (i + Math.floor(i / 10)) % 2 ? "#F6E3C6" : "#EAD0AC" }; })} />
      {["մ", "ն"].map((ch, q) => <Copies key={ch} geo={once("mw-cf", () => new THREE.PlaneGeometry(0.8, 0.8))} mat={glyphMat(ch, "#FFFFFF")} shadow={false} items={Array.from({ length: 50 }, (_, j) => { const i = j * 2 + q, p = cell(i), on = i < lit, b = on ? 0.03 * Math.max(0, 1 - Math.abs(lit - i) / 5) : 0; return { p: [p[0], p[1], p[2] + CS * 0.475 + b] as V3, s: on ? CS : 0, c: "#FFFFFF" }; })} />)}
    </>
  );
};
const Share: React.FC<ShotP> = ({ t, T }) => {
  const X = 0.45, WH = 10 * CS, k1 = smooth((t - T.p55 + 0.1) / 1.0), k2 = smooth((t - T.p15 + 0.15) / 0.5), b1 = clamp01((t - T.mot + 0.15) / 0.8), b2 = clamp01((t - T.fat + 0.1) / 0.8), gift = t > T.fathers - 0.2, g = smooth((t - T.fathers) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [-0.06, 0.62, 0], h: 2.0, yaw: 0.12, pitch: 0.07 }, { at: T.mot - 0.1, dur: 3.5, c: [0, 0.6, 0], h: 1.84, yaw: 0.02, pitch: 0.07 }, { at: T.fathers - 0.2, dur: 1.2, c: [0.3, 0.92, 0], h: 1.3, yaw: -0.06, pitch: 0.05 }]);
  const sitTop = (o: ToyPose): ToyPose => ({ hip: -0.39, feet: [{ p: [-0.1, 0.02, 0.3], pitch: 0.4 }, { p: [0.1, 0.02 + 0.03 * Math.sin(t * 4), 0.3], pitch: 0.4 }], ...o });
  const PS = 0.6, top = WH - (0.842 - 0.39 - 0.1) * PS;
  const drops: [string, number][] = [["պ", T.pL], ["տ", T.tL], ["պ", T.pL - 0.55], ["տ", T.pL - 0.3]];
  const arms: ToyPose["arms"] = g > 0.05 ? [{ to: [-0.16, lerp(0.6, 0.72, g), 0.36], pole: [-1, -0.4, 0] }, { to: [0.16, lerp(0.6, 0.72, g), 0.36], pole: [1, -0.4, 0] }] : [{ to: [-0.19, 0.6, 0.2], pole: [-1, -0.3, -0.4] }, { to: [0.19, 0.6, 0.2], pole: [1, -0.3, -0.4] }];
  return (
    <>
      <Studio view={cam} at={[0, 0.7, 0]} area={2.0} floor={false} bg="#F0C9A6" {...SOFT}>
        <Nursery z={-1.0} wall="#EDBE97" panel="#FBE8D2" floor="#C58E68" /><Rug at={[0, 0, 0.15]} r={1.25} c="#F9E3C4" c2="#D9826C" />
        <Hundred at={[-X, 0, 0]} n={SHARE.mom} k={k1} built={b1} hot={NOSE} /><Hundred at={[X, 0, 0]} n={SHARE.dad} k={k2} built={b2} hot={NOSE} />
        <Person at={[-X, top + 0.22 * (1 - pop(t, T.mot + 0.35)) , -0.09]} scale={PS} look={MOM} pose={sitTop({ arms: [{ to: [-0.19, 0.6, 0.2], pole: [-1, -0.3, -0.4] }, k1 > 0.5 && !gift ? { to: [0.34, 1.35 + 0.05 * Math.sin(t * 8), 0.1], pole: [1, -0.4, 0] } : { to: [0.19, 0.6, 0.2], pole: [1, -0.3, -0.4] }], head: { yaw: gift ? 0.5 : 0, pitch: 0.05 }, face: { smile: 1, open: k1 > 0.5 && !gift ? 0.45 : 0, look: gift ? [0.6, 0] : [0, k1 > 0.2 ? -0.6 : 0], brow: 0.5 } })} />
        {b2 > 0.4 ? <Person at={[X, top + 0.22 * (1 - pop(t, T.fat + 0.4)), -0.09]} scale={PS} look={DAD} pose={sitTop({ arms, head: { yaw: 0, pitch: gift && t < T.tL ? -0.15 : 0.1 }, face: { smile: gift ? 1 : k2 > 0.5 ? -0.5 : 0.5, open: gift ? 0.4 : 0, worry: k2 > 0.5 && !gift ? 0.8 : 0, look: gift && t < T.tL ? [0, 0.7] : [0, -0.6], brow: gift ? 0.7 : 0 } })} onHead={<Whiskers c={DAD.hair ?? "#2C2430"} />} /> : null}
        {drops.map(([ch, a], i) => { const u = clamp01((t - a + 0.35) / 0.4); return u <= 0 ? null : <Blk key={i} ch={ch} at={[X + [-0.075, 0.075, -0.07, 0.08][i], lerp(1.9, top + PS * 0.68 + (i < 2 ? 0.115 : 0.0), u * u), 0.13 + (i < 2 ? 0.0 : 0.0)]} s={0.118} rot={[(1 - u) * 3, 0.12 * (i % 2 ? 1 : -1), 0]} />; })}
      </Studio>
      <Tag p={[-X, WH * 0.27, 0.06]} view={cam} dx={0} dy={0} on={pop(t, T.p55 + 0.15) * (1 - ramp(t, T.fathers - 0.2, 0.2))} size={74} bg="#BFDDF5">55%</Tag>
      <Tag p={[X, WH * 0.15, 0.06]} view={cam} dx={0} dy={-42} on={pop(t, T.p15) * (1 - ramp(t, T.fathers - 0.2, 0.2))} size={74} bg="#BFDDF5">15%</Tag>
      <Tag p={[-X, 0, 0.1]} view={cam} dy={44} on={pop(t, T.mot) * (1 - ramp(t, T.fathers - 0.2, 0.2))} size={50} bg="#DCD0F2">մայր</Tag><Tag p={[X, 0, 0.1]} view={cam} dy={44} on={pop(t, T.fat) * (1 - ramp(t, T.fathers - 0.2, 0.2))} size={50} bg="#D5E8C6">հայր</Tag>
      <Tag x={540} y={236} on={pop(t, T.mL - 0.05) * (1 - ramp(t, T.fathers - 0.15, 0.2))} size={56} bg="#BFDDF5">«մ» կամ «ն» տիպի ձայն</Tag>
      <Tag x={540} y={236} on={pop(t, T.fathers + 0.05)} size={56} bg="#FFD9B8">հայրերին՝ «պ», «տ»</Tag>
    </>
  );
};

// ================================================================ next door
const RX = 2.35; // the neighbours' room is this far to the right
const Room2: React.FC<{ x: number; wall: string; floor: string; sofa: [string, string]; children: React.ReactNode; peaks?: boolean }> = ({ x, wall, floor, sofa, children, peaks }) => (
  <group position={[x, 0, 0]}><RBox at={[0, 1.15, -0.85]} size={[2.2, 2.3, 0.08]} r={0.01} mat={clay(wall, { rough: 0.95 })} /><RBox at={[0, -0.05, 0.1]} size={[2.2, 0.1, 1.9]} r={0.01} mat={clay(floor, { rough: 0.9 })} /><Window at={[0.0, 1.62, -0.79]} w={0.62} h={0.62} peaks={peaks} />{[-0.94, -0.7, 0.7, 0.94].map((q) => <RBox key={q} at={[q, 1.15, -0.808]} size={[0.09, 2.3, 0.006]} r={0.002} mat={clay("#FFFFFF", { opacity: 0.22 })} shadow={false} />)}<Frame at={[-0.72, 1.7, -0.79]} w={0.36} h={0.3} kind={peaks ? "sun" : "heart"} /><Frame at={[0.72, 1.7, -0.79]} w={0.36} h={0.3} /><Sunlight at={[-0.55, 0.85, -0.8]} s={0.75} k={0.3} /><group position={[0, 0, -0.22]}><Sofa w={1.9} c={sofa[0]} c2={sofa[1]} /></group>{children}</group>
);
const Shell: React.FC = () => <>{[-1.17, 1.17, RX + 1.17].map((x) => <RBox key={x} at={[x, 1.12, 0.08]} size={[0.13, 2.5, 1.95]} r={0.02} mat={clay("#FFF3E2", { rough: 0.8 })} />)}<RBox at={[RX / 2, 2.38, 0.08]} size={[RX + 2.6, 0.13, 2.05]} r={0.02} mat={clay("#C0634F", { rough: 0.8 })} /><RBox at={[RX / 2, -0.14, 0.08]} size={[RX + 2.6, 0.12, 2.05]} r={0.02} mat={clay("#FFF3E2", { rough: 0.8 })} /></>;
const NextDoor: React.FC<ShotP> = ({ t, T }) => {
  const ours = t < T.nb + 1.5, theirs = t > T.nb - 0.4, dec = t > T.but2 - 0.1, X = 0.5;
  const cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.3, yaw: 0.05, pitch: 0.06 }, { at: T.georgia.start, dur: 1.4, c: [0, 0.98, 0], h: 2.2, yaw: 0.03, pitch: 0.06 }, { at: T.nb - 0.15, dur: 1.4, c: [RX, 0.95, 0], h: 2.1, yaw: -0.02, pitch: 0.06 }, { at: T.geo, dur: 4.5, c: [RX, 0.9, 0], h: 1.8, yaw: 0.02, pitch: 0.07 }, { at: T.but2 - 0.05, dur: 3.6, c: [RX, 0.92, 0], h: 1.86, yaw: -0.05, pitch: 0.07 }]);
  // where the two signs are: a = «մամա» (0 on her, 1 on him), b = «դեդա»
  const fly = smooth((t - T.dad + 0.15) / 0.5), hang = smooth((t - T.deda + 0.3) / 0.4);
  const sw = dec ? 0.5 - 0.5 * Math.cos(Math.PI * 2 * clamp01((t - T.but2) / (T.dec - T.but2 + 0.2))) : 0, lift = dec ? Math.sin(Math.PI * clamp01((t - T.but2 + 0.1) / (T.adults - T.but2 + 0.25))) : 0;
  const mamaAt: V3 = dec ? [RX + X * Math.cos(Math.PI * sw * 1.0), lerp(0.77, 1.7, smooth(lift * 1.6)) - 0.1 * Math.sin(Math.PI * sw), 0.05 + 0.18 * Math.sin(Math.PI * sw)] : [RX + lerp(-X * 0.55, X, fly), lerp(1.72, 0.77, fly) + 0.12 * Math.sin(Math.PI * fly), lerp(0.25, 0.05, fly)];
  const dedaAt: V3 = dec ? [RX - X * Math.cos(Math.PI * sw), lerp(0.77, 1.7, smooth(lift * 1.6)) + 0.12 * Math.sin(Math.PI * sw), 0.05 - 0.05 * Math.sin(Math.PI * sw)] : [RX - X, lerp(2.2, 0.77, hang * hang), 0.05];
  const worn = dec ? lift < 0.08 : fly >= 1, worn2 = dec ? lift < 0.08 : hang >= 1, reach = dec ? smooth(lift * 2) : smooth((t - T.mama4) / 0.3) * (1 - fly), won = dec ? smooth((t - T.adults) / 0.3) : 0;
  const m = Math.max(flap(t, T.mama4 - 0.05, 2, 0.27), dec ? 0.5 * flap(t, T.which, 4, 0.3) : 0);
  const armUp = (i: 0 | 1, k: number) => k > 0.05 ? { to: [(i ? 1 : -1) * lerp(0.16, 0.33, k), lerp(0.64, 1.36, k), lerp(0.28, 0.2, k)] as V3, pole: [i ? 1 : -1, -0.5, 0] as V3 } : LAP(i);
  const mumP: ToyPose = sit({ arms: [armUp(0, reach), armUp(1, reach)], head: { yaw: dec ? 0.3 * Math.sin(t * 2) * lift : fly > 0.2 && hang < 0.5 ? 0.6 : 0.1, pitch: -0.1 * lift, roll: 0 }, face: { smile: !dec && fly > 0.2 && hang < 0.6 ? -0.2 : 1, open: !dec && fly > 0.2 && hang < 0.6 ? 0.7 : won > 0.3 ? 0.4 : 0, brow: 0.7, look: dec ? [0, 0.6 * lift] : fly > 0.2 && hang < 0.5 ? [0.7, 0] : [0.2, 0] } });
  const dadP: ToyPose = sit({ arms: [armUp(0, dec ? reach : 0), armUp(1, dec ? reach : 0)], head: { yaw: dec ? -0.3 * Math.sin(t * 2) * lift : -0.1, pitch: fly > 0.8 && !dec ? 0.1 : -0.1 * lift }, face: { smile: 1, open: (fly > 0.6 && !dec && t < T.mom4) || won > 0.3 ? 0.5 : 0, brow: 0.6, look: [0, dec ? 0.6 * lift : fly > 0.8 ? -0.6 : 0] } });
  const hs = [{ i: 0 as const, dir: [0.2, -0.15, 1] as V3, up: [0, 1, 0.2] as V3, pose: "flat" as const }, { i: 1 as const, dir: [-0.2, -0.15, 1] as V3, up: [0, 1, 0.2] as V3, pose: "flat" as const }], hu = [{ i: 0 as const, dir: [0.15, 1, 0.3] as V3, up: [0, 0.2, -1] as V3, pose: "open" as const }, { i: 1 as const, dir: [-0.15, 1, 0.3] as V3, up: [0, 0.2, -1] as V3, pose: "open" as const }];
  return (
    <>
      <Studio view={cam} at={[theirs && !ours ? RX : RX / 2, 0.8, 0]} area={ours && theirs ? 2.9 : 2.1} floor={false} bg="#BFDDEE" {...SOFT}>
        <Backdrop c={DAY} y={1.2} h={9} /><group position={[RX / 2, -0.17, 0]}><Hills /><Trees at={[0, 0, 0.4]} /></group><Cloud at={[-0.6, 2.95, -4]} s={1} id={2} /><Cloud at={[2.9, 3.05, -4.4]} s={1.2} id={5} />
        <Shell />
        <RBox at={[RX / 2, -0.32, 3]} size={[24, 0.3, 22]} r={0.02} mat={clay("#A5CB84", { rough: 1 })} />
        <Room2 x={0} wall="#8FC2C9" floor="#D3AC80" sofa={["#E9A892", "#F3C3B0"]}>{ours ? <>
          <Person at={[-0.42, 0, -0.28]} look={MOM} pose={sit({ arms: [LAP(0), LAP(1)], head: { yaw: 0.3 }, face: { smile: 1, look: [0.5, -0.4] } })} onTorso={<Sign w="մամա" at={[0, 0.25, 0.178]} />} />
          <Tot at={[0.14, 0.44, -0.2]} s={0.64} yaw={-0.3} mouth={0.8 * flap(t, T.georgia.start + 0.2, 6, 0.3)} kick={0.6} arms={[[-0.25, 0.4, 0.2], [0.23, 0.25, 0.22]]} look={[-0.5, 0.3]} /></> : null}</Room2>
        <Room2 x={RX} wall="#E8B65F" floor="#A9785A" sofa={["#5F93A8", "#83B1C2"]} peaks>{theirs ? <>
          <Person at={[-X, 0, -0.28]} look={MOM2} pose={mumP} hands={reach > 0.3 ? hu : hs} onTorso={worn2 ? <Sign w="դեդա" at={[0, 0.25, 0.178]} /> : undefined} />
          <Person at={[X, 0, -0.28]} look={DAD2} pose={dadP} hands={dec && reach > 0.3 ? hu : hs} onTorso={worn ? <Sign w="մամա" at={[0, 0.25, 0.178]} /> : undefined} onHead={<Whiskers c={DAD2.hair ?? "#6B4A35"} beard />} />
          <Tot at={[0, 0.44, -0.2]} s={0.64} who={GEO} mouth={m} brow={0.4} turn={dec ? 0.75 * Math.cos(Math.PI * sw) * lift : t < T.dad ? 0 : t < T.mom4 ? 0.7 : -0.6 * hang} nod={dec ? -0.2 * lift : 0} look={[0, dec ? 0.7 * lift : 0.2]} arms={m > 0.1 ? [[-0.24, 0.42, 0.2], [0.24, 0.42, 0.2]] : [[-0.22, 0.22, 0.23], [0.22, 0.22, 0.23]]} kick={0.6} /></> : null}</Room2>
        {theirs && t > T.mama4 - 0.1 && !worn ? <Sign w="մամա" at={mamaAt} s={dec ? 1.05 : lerp(1.25, 1, fly) * pop(t, T.mama4 - 0.05)} str={!dec && fly > 0.6} rot={[0, 0, dec ? 0.12 * Math.sin(t * 5) * lift : 0.4 * Math.sin(Math.PI * fly)]} /> : null}
        {theirs && t > T.deda - 0.35 && !worn2 ? <Sign w="դեդա" at={dedaAt} s={1.05} str={!dec} rot={[0, 0, dec ? -0.12 * Math.sin(t * 5) * lift : 0]} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.geo - 0.05) * (1 - ramp(t, T.kids - 0.3, 0.2))} size={64} bg="#FFD43B">վրացերեն</Tag>
      <Tag p={[RX + X, 0.2, 0.2]} view={cam} dy={6} on={dec ? 0 : pop(t, T.dad)} size={50} bg="#D5E8C6">հայրիկ</Tag><Tag p={[RX - X, 0.2, 0.2]} view={cam} dy={6} on={dec ? 0 : pop(t, T.mom4)} size={50} bg="#DCD0F2">մայրիկ</Tag>
      <Tag x={540} y={236} on={pop(t, T.dec - 0.1)} size={62}>որոշում են մեծերը</Tag>
    </>
  );
};

// ================================================================ the Armenian words: carved, inherited
const Dust: React.FC<{ at: V3; t: number; t0: number; n?: number; r?: number }> = ({ at, t, t0, n = 14, r = 0.5 }) => { const k = clamp01((t - t0) / 0.9); return k <= 0 || k >= 1 ? null : <Soft color="#F3DCC8" pts={Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.28, d = (0.3 + r * (1 - (1 - k) * (1 - k))) * (0.8 + 0.4 * random(`du${i}`)); return { p: [at[0] + d * Math.cos(a), at[1] + 0.06 + 0.14 * k, at[2] + d * 0.5 * Math.sin(a)] as V3, r: 0.14 + 0.16 * k, a: 0.7 * (1 - k) }; })} />; };
const Carved: React.FC<ShotP> = ({ t, T }) => {
  const f = (a: number) => { const u = clamp01((t - a + 0.4) / 0.42); return 2.3 * (1 - u * u); }, s = 0.3, hit = Math.max(bump(t, T.mayr, 0.4), bump(t, T.hayr, 0.4)), sh = 0.012 * hit * Math.sin(t * 70);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 0.5, 0], h: 1.9, yaw: 0.14, pitch: 0.14 }, { at: T.arm.start, dur: 2.6, c: [0.02, 0.5 + sh, 0], h: 1.78, yaw: -0.05, pitch: 0.12 }]);
  const no = clamp01((t - T.notB + 0.05) / 0.35), by: V3 = [-0.6, 0.025, 0.3];
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={1.9} floor={false} bg="#8FC2C9" {...SOFT}>
        <Nursery /><Rug r={1.6} />
        <Tot at={by} s={0.86} yaw={0.55} mouth={0.75 * hit + 0.4 * bump(t, T.bab, 0.9)} brow={1} look={[0.6, 0.4]} smile={no > 0.5 ? 0 : 0.6} turn={0.2} nod={-0.1} arms={[[-0.2, 0.2 + 0.2 * hit, 0.25], [0.22, 0.25 + 0.2 * hit, 0.24]]} />
        <group position={[0.36, 0, -0.1]} rotation={[0, -0.14, 0]}>
          <RBox at={[0, 0.045, 0]} size={[1.32, 0.09, 0.42]} r={0.02} mat={clay("#B77F6A", { rough: 0.95 })} />
          <group position={[0, f(T.hayr), 0]}><StoneWord w="հայր" at={[0, 0.09 + s * 0.53, 0]} s={s} /></group>
          <group position={[0, f(T.mayr), 0]}><StoneWord w="մայր" at={[0, t > T.hayr - 0.4 ? 0.09 + s * 1.6 : 0.09 + s * 1.6, 0]} s={s} /></group>
        </group>
        <Dust at={[0.36, 0.0, 0.1]} t={t} t0={T.mayr} r={0.7} /><Dust at={[0.36, 0.0, 0.1]} t={t} t0={T.hayr} r={0.8} />
        {[..."բաբա"].map((c, i) => <Blk key={i} ch={c} at={[[-0.2, -0.05, 0.42, 0.62][i], 0.095 + 0.16 * bump(t, T.mayr + 0.02 * i, 0.32) + 0.2 * bump(t, T.hayr + 0.02 * i, 0.36), [0.66, 0.52, 0.55, 0.64][i]]} s={0.14} rot={[0, [0.3, -0.4, 0.5, -0.2][i] + hit * 0.3, 0]} />)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.bab - 0.05)} size={64}>թոթովանք</Tag>
      <Cross x={540} y={236} k={no} r={44} />
    </>
  );
};
const BRS = [-1, 1];
const RISE = (q: number): V3[] => [[0, -0.78, 0.5], [0.02, -0.5, 0.5], [0, -0.12, 0.5], [0, 0.18, 0.2], [q * 0.06, 0.5, 0.17], [q * 0.32, 0.72, 0.17], [q * 0.62, 0.86, 0.2]];
const crownGeo = (q: number) => build(`mw-crown${q}`, () => Array.from({ length: 13 }, (_, i): Part => { const a = i * 2.4, r = 0.17 + 0.32 * Math.sqrt(i / 13); return { g: SP(Math.round((0.27 - 0.006 * i) * 50) / 50), c: ["#6FA85A", "#7FB866", "#5E9A50"][i % 3], at: [q * 0.68 + r * Math.cos(a) * 1.15, 1.36 + r * Math.sin(a) * 0.95, -0.2 + 0.1 * random(`cz${i}`)] }; }));
const rootsGeo = () => build("mw-roots", () => { const o: Part[] = []; const sg = (a: V3, b: V3, r: number, r2: number) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); o.push({ g: new THREE.CylinderGeometry(r2, r, L, 14), c: "#8A5F3F", at: A.add(B).multiplyScalar(0.5).toArray() as V3, rot: [e.x, e.y, e.z] }, { g: SP(Math.round(r * 500) / 500), c: "#8A5F3F", at: a }); };
  sg([0, 0.02, 0.1], [0, -0.3, 0.44], 0.12, 0.095); sg([0, -0.3, 0.44], [0, -0.78, 0.45], 0.095, 0.055);
  for (const q of [-1, 1]) { sg([q * 0.03, -0.12, 0.42], [q * 0.4, -0.34, 0.45], 0.065, 0.035); sg([q * 0.4, -0.34, 0.45], [q * 0.72, -0.62, 0.45], 0.035, 0.012); sg([q * 0.02, -0.4, 0.45], [q * 0.3, -0.72, 0.45], 0.045, 0.014); }
  return o; });
const Tree: React.FC<{ grow?: number }> = ({ grow = 1 }) => {
  const g = Math.max(0.02, grow), wood = clay("#8A5F3F", { rough: 0.9 });
  return (
    <group>
      {/* the ground, cut open */}
      <RBox at={[0, -0.56, -0.05]} size={[6, 1.08, 0.94]} r={0.02} mat={clay("#A9785A", { rough: 1 })} /><RBox at={[0, -0.03, -0.05]} size={[6, 0.1, 0.98]} r={0.03} mat={clay("#8DB868", { rough: 1 })} />
      {[[-0.38, "#93654A"], [-0.72, "#7F553D"]].map(([y, c]) => <RBox key={y as number} at={[0, y as number, 0.41]} size={[6, 0.05, 0.03]} r={0.01} mat={clay(c as string, { rough: 1 })} shadow={false} />)}
      <Swarm pts={Array.from({ length: 26 }, (_, i) => ({ p: [(random(`px${i}`) - 0.5) * 3, -0.2 - 0.75 * random(`py${i}`), 0.415] as V3, r: 0.014 + 0.03 * random(`pr${i}`) }))} mat={clay("#C9A183", { rough: 1 })} shadow={false} />
      <Built g={rootsGeo()} />
      <group scale={[g, g, g]}>
        <Seg a={[0, 0, 0]} b={[0, 0.46, 0]} r={0.135} r2={0.105} mat={wood} />
        {BRS.map((q) => <group key={q}><Seg a={[0, 0.42, 0]} b={[q * 0.32, 0.72, 0.0]} r={0.1} r2={0.075} mat={wood} /><Seg a={[q * 0.32, 0.72, 0]} b={[q * 0.66, 1.0, -0.04]} r={0.075} r2={0.055} mat={wood} /><Built g={crownGeo(q)} /></group>)}
      </group>
    </group>
  );
};
// what grows and lies on the cut ground: grass and flowers above; an old jug, a wheel and shells below
const Meadow: React.FC = () => (
  <group>
    {Array.from({ length: 16 }, (_, i) => { const x = -2.1 + i * 0.28 + 0.1 * random(`gx${i}`), z = 0.18 + 0.2 * random(`gz${i}`); if (Math.abs(x) < 0.2) return null; const w = 0.02 * Math.sin(NOW * 2 + i); return <group key={i} position={[x, 0.02, z]}>{[-1, 0, 1].map((q) => <Seg key={q} a={[q * 0.012, 0, 0]} b={[q * 0.035 + w, 0.075 + 0.02 * (q === 0 ? 1 : 0), 0]} r={0.009} r2={0.003} mat={clay("#6FA85A")} />)}{i % 3 === 0 ? <><Seg a={[0.02, 0, 0]} b={[0.02 + w, 0.13, 0]} r={0.004} mat={clay("#6FA85A")} /><Ball at={[0.02 + w, 0.14, 0]} r={0.026} mat={clay(["#F7A8B8", "#FFFFFF", "#C9A7E8"][(i / 3) % 3 | 0])} /></> : null}</group>; })}
    <group position={[-0.98, -0.82, 0.43]} rotation={[0, 0, 0.45]}><Lathe at={[0, 0, 0]} name="mw-jug" pts={[[0, 0], [0.05, 0.005], [0.115, 0.1], [0.12, 0.17], [0.06, 0.26], [0.05, 0.31], [0.07, 0.335], [0, 0.335]]} scale={[1, 1, 0.5]} mat={clay("#D08A5E", { rough: 0.8 })} />{[0.13, 0.165].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.5, 1]} material={clay("#7A3F2C")}><torusGeometry args={[0.121, 0.006, 8, 40]} /></mesh>)}</group>
    <group position={[1.16, -0.4, 0.43]}><mesh material={clay("#C7A98B", { rough: 0.9 })}><torusGeometry args={[0.13, 0.024, 12, 40]} /></mesh>{[0, 1, 2].map((i) => <Seg key={i} a={[-0.12 * Math.cos((i * Math.PI) / 3), -0.12 * Math.sin((i * Math.PI) / 3), 0]} b={[0.12 * Math.cos((i * Math.PI) / 3), 0.12 * Math.sin((i * Math.PI) / 3), 0]} r={0.013} mat={clay("#C7A98B", { rough: 0.9 })} />)}</group>
  </group>
);
const Root: React.FC<ShotP> = ({ t, T }) => {
  const grow = 0.12 + 0.88 * smooth((t - T.mill + 0.25) / 1.9), years = smooth((t - T.mill + 0.2) / 1.7);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.55, 0], h: 2.5, yaw: 0.16, pitch: 0.06 }, { at: T.mill - 0.4, dur: 3, c: [0, 0.75, 0], h: 2.35, yaw: 0.02, pitch: 0.05 }, { at: T.old - 0.1, dur: 1.0, c: [0, -0.05, 0.2], h: 2.1, yaw: 0, pitch: 0.03 }, { at: T.lat2 + 0.1, dur: 1.2, c: [-0.1, 0.76, 0.1], h: 2.3, yaw: 0.05, pitch: 0.05 }, { at: T.arm2 - 0.1, dur: 1.2, c: [0.12, 0.8, 0.1], h: 2.2, yaw: -0.05, pitch: 0.05 }]);
  const glow = smooth((t - T.old) / 0.5), rise = (q: number, a: number, d: number) => clamp01((t - a) / d), L = rise(-1, T.root + 0.25, T.pat2 - T.root - 0.15), R = rise(1, T.arm2 - 0.25, T.pp + 0.15 - T.arm2 + 0.1);
  const flip = smooth((t - T.pp - 0.25) / (T.hh - T.pp)), dock = smooth((t - T.hh - 0.2) / 0.4);
  const sL = 0.165, sR = 0.205, yM = 1.47, yP = 1.13, put = (a: number) => { const k = pop(t, a - 0.1); return k; };
  const hy = wordAt("հայր", [0.68, yP, 0.2], sR, 1.0), pr = curveAt(RISE(1), Math.min(R, 0.999)), rideTo: V3 = [hy[0][0], hy[0][1] + 0.0, hy[0][2] + 0.0];
  const up = R < 1 ? ([pr.x, pr.y, pr.z] as V3) : mix3([0.62, 0.86, 0.2], [rideTo[0], rideTo[1], rideTo[2]], smooth((t - T.pp - 0.0) / 0.35));
  const sun = 0.5 + 6 * years;
  return (
    <>
      <Studio view={cam} at={[0, 0.5, 0]} area={2.4} floor={false} bg="#BFE3F3" ambient={0.85} shade={0.78}>
        <Backdrop c={DAY} y={1.5} h={7} /><group position={[0, 0.02, 0]}><Hills /></group><Cloud at={[-1.7 + 0.25 * years, 2.35, -4]} s={1} id={2} /><Cloud at={[1.5 + 0.3 * years, 2.6, -4.5]} s={1.2} id={5} /><Meadow />
        <Tree grow={grow} />
        {years < 1 ? <Ball at={[1.35 * Math.cos(sun * 3.14), 0.75 + 1.05 * Math.sin(sun * 3.14), -1.2]} r={0.13} mat={clay("#FFD43B", { emissive: "#FFC21A", glow: 1 })} shadow={false} /> : null}
        <Soft pts={[{ p: [0, -0.78, 0.62], r: 0.42 + 0.05 * Math.sin(t * 5), a: 0.85 * glow }]} color="#FFE08A" />
        <Ball at={[0, -0.78, 0.47]} r={[0.12 + 0.015 * Math.sin(t * 5) * glow, 0.12, 0.07]} mat={clay("#FFC85A", { emissive: "#FFB02E", glow: Math.round(glow * 10) / 9 })} shadow={false} />
        {L > 0.01 ? <Tube name="mw-riL" pts={RISE(-1)} r={0.03} to={L} mat={clay("#FFC85A", { emissive: "#FFB02E", glow: 0.9 })} shadow={false} /> : null}
        {R > 0.01 ? <Tube name="mw-riR" pts={RISE(1)} r={0.03} to={R} mat={clay("#FFC85A", { emissive: "#FFB02E", glow: 0.9 })} shadow={false} /> : null}
        {grow > 0.9 ? <>
          {put(T.mat) > 0.02 ? <group scale={1}><StoneWord w="mater" at={[-0.68, yM + 0.4 * (1 - Math.min(1, put(T.mat))), 0.2]} s={sL * Math.min(1.06, put(T.mat))} c={MARB} ink="#4B4653" /></group> : null}
          {put(T.pat) > 0.02 ? <StoneWord w="pater" at={[-0.68, yP + 0.4 * (1 - Math.min(1, put(T.pat))), 0.2]} s={sL * Math.min(1.06, put(T.pat)) * (1 + 0.1 * bump(t, T.pat2, 0.5))} c={MARB} ink="#4B4653" hi={t > T.old ? 0 : -1} glow={L >= 1 ? 0.6 * (1 - ramp(t, T.arm2, 0.6)) : 0} /> : null}
          <StoneWord w="մայր" at={[0.68, yM, 0.2]} s={sR * Math.min(1.06, put(T.inh + 0.25))} />
          {hy.map((p, i) => i === 0 && t > T.arm2 - 0.3 ? null : <Stone key={i} ch={"հայր"[i]} at={p} s={sR * Math.min(1.06, put(T.inh + 0.5)) * (1 + 0.08 * bump(t, T.hayr2, 0.5))} />)}
          {t > T.arm2 - 0.3 && R > 0.01 ? <Stone ch="պ" back="հ" at={[up[0], up[1] + 0.07 * Math.sin(Math.PI * flip), up[2] + 0.1 * (1 - dock) + 0.02]} s={sR * lerp(1.35, 1, dock) * (1 + 0.08 * bump(t, T.hayr2, 0.5))} turn={Math.PI * flip} ink="#D9600A" /> : null}</> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.inh - 0.1) * (1 - ramp(t, T.mat - 0.55, 0.2))} size={62} bg="#FFD43B">ժառանգություն</Tag>
      <Tag x={300} y={236} on={pop(t, T.mat - 0.45) * (t < T.old - 0.1 ? 1 : ramp(t, T.lat2 + 0.95, 0.3))} size={46}>լատիներեն</Tag><Tag x={760} y={236} on={pop(t, T.mat - 0.3) * (t < T.old - 0.1 ? 1 : ramp(t, T.lat2 + 0.95, 0.3))} size={46}>հայերեն</Tag>
      <Call p={[0, -0.66, 0.6]} view={cam} x={540} y={640} on={pop(t, T.old + 0.3) * (1 - ramp(t, T.lat2 + 0.05, 0.2))} bg="#FFE3A8" size={54}>նույն հին արմատը</Call>
      <Tag x={540} y={1020} on={pop(t, T.pp + 0.05)} size={80} bg="#FFE3A8"><span style={{ color: "#D9600A" }}>պ</span> → <span style={{ color: "#1E7A6D", opacity: t > T.hh - 0.05 ? 1 : 0.15 }}>հ</span></Tag>
    </>
  );
};

// ================================================================ close
const Alike: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.close.start, th = smooth((t - s0 - 0.3) / 0.7), torn = clamp01((t - T.kin2 - 0.05) / 0.35), g = 0.5 * smooth(torn), cam = shotAt(t, [{ at: 0, c: [0, 1.08, 0], h: 1.75, yaw: -0.12, pitch: 0.1 }, { at: s0, dur: 3, c: [0, 1.1, 0], h: 1.6, yaw: 0.05, pitch: 0.1 }]);
  const X = 0.48, y = 0.84, pts: V3[] = [[-X, y + 0.06, 0.3], [-0.42, y + 0.55, 0.25], [0, y + 0.8, 0.2], [0.42, y + 0.55, 0.25], [X, y + 0.06, 0.3]], look = Math.sin((t - s0) * 3.2), shr = smooth((t - T.kin2 - 0.1) / 0.35);
  const pose: ToyPose = { hip: -0.33, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [lerp(-0.11, -0.36, shr), lerp(0.84, 1.08, shr), lerp(0.36, 0.28, shr)], pole: [-1, -0.6, -0.2] }, { to: [lerp(0.11, 0.36, shr), lerp(0.84, 1.08, shr), lerp(0.36, 0.28, shr)], pole: [1, -0.6, -0.2] }], head: { roll: -0.12 * shr, yaw: 0.62 * look * (1 - torn), pitch: 0.12 }, face: { look: [0.6 * look * (1 - torn), -0.7 * (1 - torn)], brow: 0.5 + 0.5 * torn, smile: torn > 0.3 ? 0 : 0.4, open: 0.4 * bump(t, T.kin2 + 0.05, 0.8) } };
  const p = screenOf(pts[2], cam);
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={1.8} floor={false} bg="#7FB7B9" {...SOFT}>
        <Built g={booksGeo()} at={[0, 0, -1.15]} /><RBox at={[0, -0.05, 6.05]} size={[7, 0.1, 15.9]} mat={clay("#8A6A50")} /><Soft pts={[{ p: [0, 1.75, -0.8], r: 1.0, a: 0.4 }]} color="#FFE3AE" /><Table at={[0, 0, 0.25]} w={1.9} d={0.6} color="#E2BC8E" />
        <Person at={[0, 0, -0.35]} look={HERO} pose={pose} hands={shr > 0.4 ? [{ i: 0, dir: [-0.6, 0.35, 0.7], up: [0, -1, 0.4], pose: "open" }, { i: 1, dir: [0.6, 0.35, 0.7], up: [0, -1, 0.4], pose: "open" }] : [{ i: 0, dir: [0.9, -0.1, 0.35], up: [0, 1, 0.3], pose: "flat" }, { i: 1, dir: [-0.9, -0.1, 0.35], up: [0, 1, 0.3], pose: "flat" }]} />
        {wordAt("մամա", [-X, 0.74 + 0.075, 0.3], 0.15).map((q, i) => <Blk key={i} ch={"մամա"[i]} at={q} s={0.15 * pop(t, s0 + 0.05 * i - 0.1)} />)}
        <StoneWord w="մայր" at={[X, 0.74 + 0.085, 0.3]} s={0.16} />
        {torn > 0 ? torn < 1 ? <><Tube name="mw-kin" pts={pts} r={0.012} to={0.5 - g * 0.95} mat={clay("#FF8F7C", { emissive: "#FF6A55", glow: 0.35 })} /><Tube name="mw-kin" pts={pts} r={0.012} from={0.5 + g * 0.95} mat={clay("#FF8F7C", { emissive: "#FF6A55", glow: 0.35 })} /></> : null : <Tube name="mw-kin" pts={pts} r={0.012} to={th} mat={clay("#FF8F7C", { emissive: "#FF6A55", glow: 0.35 })} />}
      </Studio>
      <Cross x={p.x} y={p.y} k={clamp01((t - T.kin2) / 0.3)} r={44} />
      <Tag x={540} y={236} on={pop(t, T.notAll - 0.1)} size={54}>միշտ չէ, որ ազգականներ են</Tag>
    </>
  );
};
// mothers back through time; the stone goes from hand to hand to the one with the baby
const LINE: { p: V3; s: number; dress: string; cut: "scarf" | "braids" | "bun" | "long"; hair: string; scarf?: string }[] = [
  { p: [-1.75, 0, -3.6], s: 0.98, dress: "#8C7BA6", cut: "scarf", hair: "#4A3428", scarf: "#EADFCB" }, { p: [-1.28, 0, -2.65], s: 1, dress: "#7A64B5", cut: "braids", hair: "#2C2430" }, { p: [-0.84, 0, -1.75], s: 1, dress: "#A67FC9", cut: "scarf", hair: "#4A3428", scarf: "#F3C9BE" }, { p: [-0.42, 0, -0.9], s: 1.02, dress: "#6F5AA8", cut: "bun", hair: "#8C8791" }];
const LINEYAW = 0.42;
const Wheat: React.FC = () => <Inst geo={once("mw-wheat", () => new THREE.ConeGeometry(0.012, 0.3, 5).translate(0, 0.15, 0))} mat={clay("#E3B65A", { rough: 0.9 })} ms={Array.from({ length: 420 }, (_, i) => { const x = -4 + 8 * random(`wx${i}`), z = -9 + 8.6 * random(`wz${i}`), on = Math.abs(x - z * 0.48) > 0.55 && Math.hypot(x, z) > 1.1; return new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1 * Math.sin(i), 0, 0.12 * Math.sin(NOW * 1.6 + x * 1.3))), new THREE.Vector3(1, on ? 0.7 + 0.8 * random(`wh${i}`) : 0.0001, 1)); })} />;
const Heirs: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.mayr5, HOPS = 4, u = clamp01((t - s0 - 0.05) / (T.anc + 0.35 - s0)) * HOPS, i = Math.min(HOPS - 1, Math.floor(u)), f = smooth((u - i) * 1.25), done = u >= HOPS - 0.01;
  const hand = (k: number): V3 => k < 4 ? [LINE[k].p[0] + 0.03, 1.0, LINE[k].p[2] + 0.42] : [0.03, 1.02, 0.4], at = mix3(hand(i), hand(i + 1), f); at[1] += 0.12 * Math.sin(Math.PI * f);
  const cam = shotAt(t, [{ at: 0, c: [-0.95, 1.0, -1.8], h: 3.1, yaw: 0.02, pitch: 0.1 }, { at: s0 - 0.1, dur: 2.7, c: [0.1, 0.94, -0.3], h: 2.15, yaw: -0.12, pitch: 0.1 }]);
  const st = lerp(0.115, 0.13, u / HOPS), k = clamp01(u - 3.2);
  return (
    <Studio view={cam} at={[-0.3, 0.8, -0.8]} area={3.4} floor={false} bg="#FBCF9C" ambient={0.78} shade={0.8} keyColor="#FFE2B4" keyDir={[-3.4, 5, 4.2]}>
      <Backdrop c={EVE} y={2.4} h={11} z={-30} /><mesh geometry={mount("ararat")} material={mountMat()} position={[2.2, -1.2, -26]} rotation={[0, Math.PI, 0]} scale={0.3} /><Soft pts={[{ p: [-4.2, 1.5, -24], r: 4.2, a: 0.8 }]} color="#FFE7A8" /><Ball at={[-4.1, 1.45, -23]} r={0.8} mat={clay("#FFD977", { emissive: "#FFC94A", glow: 1.2 })} shadow={false} />
      <Trees list={[{ at: [2.7, 0, -5.5], s: 0.5, c: "#8FA65A" }, { at: [3.6, 0, -8], s: 0.5, p: true, c: "#7E9A52" }, { at: [-3.9, 0, -8.5], s: 0.55, p: true, c: "#8FA65A" }, { at: [2.9, 0, -9], s: 0.45, p: true, c: "#8FA65A" }]} /><Wheat />
      <RBox at={[0, -0.06, 1]} size={[24, 0.1, 26]} r={0.01} mat={clay("#B9BE7A", { rough: 1 })} />
      {[[-3.6, -7.5, 2.6], [0.4, -8.6, 3.2], [3.8, -7.4, 2.5]].map(([x, z, r], q) => <Ball key={q} at={[x, -r * 0.74, z]} r={[r * 1.5, r, r]} mat={clay(["#A6B06C", "#98A766", "#ADB673"][q], { rough: 1 })} shadow={false} />)}
      {LINE.map((m, q) => { const near = Math.max(0, 1 - Math.abs(u - q) * 1.2), nod = 0.16 * near; return <Mum key={q} at={m.p} s={m.s} yaw={LINEYAW} skin="#F2C49E" hair={m.hair} dress={m.dress} cut={m.cut} scarf={m.scarf} eyes={q === i ? 0 : 1} nod={nod} arms={[[-0.17, lerp(0.72, 0.9, near), 0.3 + 0.08 * near], [0.17, lerp(0.72, 0.9, near), 0.3 + 0.08 * near]]} />; })}
      <Person at={[0, 0, 0]} yaw={0.12} look={MOM} pose={{ arms: [{ to: [-0.2, lerp(0.86, 0.93, k), 0.3], pole: [-1, -0.5, -0.1] }, { to: [0.2, lerp(0.86, 0.93, k), 0.3], pole: [1, -0.5, -0.1] }], head: { pitch: 0.1, yaw: lerp(-0.7, 0.25, k) }, face: { smile: 1, look: [lerp(-0.6, 0.4, k), -0.3], brow: 0.5, blush: 0.6 } }} hands={[{ i: 0, dir: [0.35, 0.1, 1], up: [-0.6, 0.7, 0], pose: "open" }, { i: 1, dir: [-0.35, 0.1, 1], up: [0.6, 0.7, 0], pose: "open" }]} />
      <Tot at={[0.62, 0.0, 0.3]} s={0.82} yaw={-0.45} mouth={done ? 0.7 * flap(t, T.anc + 0.35, 4, 0.3) : 0} look={[-0.5, 0.7]} nod={-0.2} arms={[[-0.26, 0.48, 0.16], [0.24, 0.42, 0.16]]} brow={0.6} kick={0.5} smile={0.9} />
      <group position={at} rotation={[0, lerp(LINEYAW, 0.12, u / HOPS), 0]}><StoneWord w="մայր" at={[0, 0, 0]} s={st} /></group>
    </Studio>
  );
};

const NTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 80 }) => on <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 60, width: 960, top: 164, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>{text.split("|").map((l, i, a) => <div key={i} style={{ marginTop: i ? 12 : 0 }}><span style={{ fontFamily: FONT, fontSize: size, fontWeight: 900, lineHeight: 1.22, padding: "2px 24px 4px", borderRadius: 16, whiteSpace: "nowrap", color: i === a.length - 1 ? INK : "#FFFFFF", background: i === a.length - 1 ? "#FFD43B" : "transparent", textShadow: i === a.length - 1 ? "none" : "0 4px 18px #141A4A" }}>{l}</span></div>)}</div>
);
const HOOK = "Ինչո՞ւ է «մամա»-ն|ամենուր նույնը", CLOSE = "«Մամա»՝ բերանից,|«մայր»՝ նախնիներից";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  NOW = t;
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.mouth.start - 0.06, Search], [T.easy - 0.15, Jaw], [T.sounds.start - 0.08, TryIt], [T.close1 - 0.15, Speak], [T.babble.start - 0.15, Band], [T.isB - 0.3, Idle], [T.parents.start - 0.06, Give], [T.nasal.start - 0.06, Rain], [T.ling - 0.15, Linguist], [T.milk - 0.15, Feed], [T.acc - 0.15, Crib],
    [T.count.start - 0.06, Net], [T.mot - 0.15, Share], [T.georgia.start - 0.06, NextDoor], [T.kids - 0.15, Born], [T.but2 - 0.12, NextDoor], [T.arm.start - 0.06, Carved], [T.mill - 0.3, Root], [T.close.start - 0.06, Alike], [T.mama5 - 0.15, Born], [T.mayr5 - 0.3, Heirs], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const h0 = t < T.but + 0.4 ? 1 - ramp(t, T.but - 0.15, 0.3) : 0;
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.02, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {h0 > 0 ? <NTitle text={HOOK} on={h0} /> : null}
      {t > T.mayr5 ? <Title text={CLOSE} on={ramp(t, T.mayr5 + 0.05, 0.4) * (1 - ramp(t, end, 0.25))} size={78} /> : null}
      {t > end + 0.3 ? <NTitle text={HOOK} on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.not, name: "thud" }, { t: T.how + 0.9, name: "pop" }, { t: T.open, name: "click" }, { t: T.m, name: "pluck1" }, { t: T.a, name: "pluck2" }, { t: T.ma, name: "ding" }, { t: T.pa, name: "pop" }, { t: T.baba, name: "pluck1" }, { t: T.mama2, name: "pluck2" }, { t: T.dada, name: "pluck3" },
    { t: T.becomes + 0.65, name: "thud" }, { t: T.n1072 + 0.35, name: "ding" }, { t: T.dad, name: "swish" }, { t: T.mayr, name: "thud" }, { t: T.hh, name: "chime" }, { t: T.anc + 0.3, name: "chime" },
  ];
};
export const MAMA_WORDS: StudioDef = { id: "MamaWords3D", short: "mama_words", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "mouth", "sounds", "babble", "parents", "nasal", "count", "georgia", "armenian", "close"] };
