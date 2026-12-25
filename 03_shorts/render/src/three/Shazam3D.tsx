// shazam: every song is a starry sky (03_shorts/shazam: script, FACTS.md). 3D studio (DECISIONS #77, #81).
//   hook     a noisy cafe at night, a phone held up; the song is the sky above it, and one constellation is found among all
//   picture  a sound drawn: time to the right, pitch upwards, loudness = height and brightness; a duduk melody becomes a mountain range
//   stars    only the summits stay, the mountains sink: stars, "constellation map"
//   noise    talk, a cup, the phone's small microphone add grey dots and put out some stars; the others stay where they are
//   search   a sheet of glass with the clip's stars slides over the song and fits in one place; but there is a billion seconds of music
//   pairs    two stars and the time between them: three numbers, a fingerprint, filed in a catalogue: which song, which second
//   match    every fingerprint votes for a song and a second; the votes pile up; the glass goes there and the stars coincide
//   live     it knows the recording, not the song: a live duduk puts the stars elsewhere; the concert it recognised was probably a playback
//   takeaway it remembers the arrangement of the stars
// Colours: yellow = the song's stars, pink = the clip and its fingerprints, grey = noise, teal = found, violet = sound in the air.
// Computed (data/shazam_demo.json, from shazam/demo/make_demo.py, a synthetic duduk-like tune, tag `մոդելավորում`): the relief, all stars, the lost ones, the noise, the clip,
// the pairs, the votes (19 against 2), how many coincide (13 of 17, live 4 of 17). No real song or recording is shown or named.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, RBox, Seg, Studio, Swarm, Tag, clay, fade, gloss, metal, screenOf, shotAt } from "./studio";
import type { ToyLook, ToyPose } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Beam } from "./parts/eyes";
import { Folk } from "./parts/folk";
import { Cone } from "./parts/light";
import { once } from "./parts/merge";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Person } from "./parts/person";
import { Arcs } from "./parts/sound";
import { Chair, Table, Tick, seated } from "./parts/things";
import RAW from "../data/shazam.json";
import DEMO from "../data/shazam_demo.json";

const STAR = "#FFD43B", CLIP = "#FF6FA5", NOISE = "#9AA3B8", FOUND = "#1FB596", NIGHT = "#1B2150", BOARD = "#232A63";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const glow = (c: string, g = 0.9) => clay(c, { emissive: c, glow: g });
type P2 = [number, number];
const D = DEMO as unknown as { stars: P2[]; kept: P2[]; lost: P2[]; chatter: P2[]; cup: P2[]; clip: P2; clip_song: P2[]; clip_rings: P2[]; clip_grey: P2[]; clip_hit: P2[]; live_stars: P2[]; live_hit: P2[]; pairs: [number, number, number, number][]; nx: number; ny: number; relief: string; best: { votes: number }; board: Record<string, P2> };

const times = (S: Timeline) => ({
  sky: S.at("hook", "աստղային"), sec: S.at("hook", "վայրկյանում"), noisy: S.at("hook", "աղմկոտ"), finds: S.at("hook", "գտնում"), many: S.at("hook", "միլիոնավորների"),
  pic: S.beat("picture"), draw: S.at("picture", "նկարել"), timeW: S.at("picture", "Ձախից"), low: S.at("picture", "ցածր"), high: S.at("picture", "բարձրերը"), loud: S.at("picture", "ուժեղ"), bright: S.at("picture", "վառ"), duduk: S.at("picture", "դուդուկի"), name: S.at("picture", "սպեկտրոգրամ"),
  st: S.beat("stars"), only: S.at("stars", "միայն"), away: S.at("stars", "դեն"), sky2: S.at("stars", "աստղային"), author: S.at("stars", "Մեթոդի"), cmap: S.at("stars", "համաստեղությունների"),
  nz: S.beat("noise"), because: S.at("noise", "Որովհետև"), talk: S.at("noise", "խոսակցությունները"), cups: S.at("noise", "բաժակների"), mic: S.at("noise", "հեռախոսի"), extra: S.at("noise", "ավելորդ"), erase: S.at("noise", "ջնջում"), rest: S.at("noise", "մնացածներն"),
  se: S.beat("search"), sheet: S.at("search", "թափանցիկ"), slide: S.at("search", "Սահեցնում"), right: S.at("search", "ճիշտ"), fit: S.at("search", "համընկնում"), but: S.at("search", "Բայց"), billion: S.at("search", "միլիարդ"), every: S.at("search", "Ամեն"),
  pr: S.beat("pairs"), pairW: S.at("pairs", "զույգ-զույգ"), three: S.at("pairs", "երեք"), f1: S.at("pairs", "առաջին"), f2: S.at("pairs", "երկրորդինը"), dt: S.at("pairs", "միջև"), same: S.at("pairs", "Նույն"), rare: S.at("pairs", "միլիոն"), print: S.at("pairs", "մատնահետքերն"), knows: S.at("pairs", "նախապես"), song: S.at("pairs", "երգի", 1), second: S.at("pairs", "վայրկյանում"),
  mt: S.beat("match"), same2: S.at("match", "նույնպիսի"), hint: S.at("match", "հուշում", 0), this1: S.at("match", "երգի"), manyH: S.at("match", "հուշումներ"), laid: S.at("match", "դրվում"), coin: S.at("match", "համընկնում"),
  lv: S.beat("live"), no: S.at("live", "Ոչ"), rec: S.at("live", "ձայնագրությունը"), player: S.at("live", "դուդուկահարը"), other: S.at("live", "ուրիշ"), notFor: S.at("live", "չէ"), concert: S.at("live", "համերգի"), knew: S.at("live", "ճանաչեց"), author2: S.at("live", "հեղինակը"), tape: S.at("live", "ֆոնոգրամայով"),
  take: S.beat("takeaway"), remembers: S.at("takeaway", "հիշում"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the board: 18 seconds of the song wide, 2,500 Hz high
const CW = 2.5, CH = 1.42, X = (t: number) => ((t - 40) / 18 - 0.5) * CW, Y = (f: number) => (f / 2500 - 0.5) * CH;
const ry = (i: number, j: number) => parseInt(D.relief[j * D.nx + i], 16) / 15;
const STRIPS = 28;
const strip = (s: number) => once(`sz-rel${s}`, () => {
  const i0 = Math.floor((s * (D.nx - 1)) / STRIPS), i1 = Math.floor(((s + 1) * (D.nx - 1)) / STRIPS), n = i1 - i0 + 1, pos: number[] = [], col: number[] = [], idx: number[] = [], a = new THREE.Color("#20275C"), b = new THREE.Color("#27B8A6"), c = new THREE.Color("#FFD93B"), q = new THREE.Color();
  for (let j = 0; j < D.ny; j++) for (let i = i0; i <= i1; i++) { const h = Math.min(1, 1.55 * (0.5 * ry(i, j) + 0.125 * (ry(Math.max(0, i - 1), j) + ry(Math.min(D.nx - 1, i + 1), j) + ry(i, Math.max(0, j - 1)) + ry(i, Math.min(D.ny - 1, j + 1))))); pos.push((i / (D.nx - 1) - 0.5) * CW, (0.5 - j / (D.ny - 1)) * CH, h); if (h < 0.34) q.copy(a).lerp(b, h / 0.34); else q.copy(b).lerp(c, Math.min(1, (h - 0.34) / 0.4)); col.push(q.r, q.g, q.b); }
  for (let j = 0; j < D.ny - 1; j++) for (let i = 0; i < n - 1; i++) { const p = j * n + i; idx.push(p, p + n, p + 1, p + 1, p + n, p + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
});
const reliefMat = () => once("sz-relm", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, emissive: "#26304F", emissiveIntensity: 0.5, side: THREE.DoubleSide }));
const Relief: React.FC<{ k: number; upto?: number }> = ({ k, upto = 1 }) => k <= 0.01 ? null : <group position={[0, 0, 0.012 - 0.03 * (1 - k)]} scale={[1, 1, 0.3 * k]}>{Array.from({ length: STRIPS }, (_, s) => (s + 1) / STRIPS <= upto + 0.001 ? <mesh key={s} geometry={strip(s)} material={reliefMat()} castShadow receiveShadow /> : null)}</group>;
const Board: React.FC<{ at?: V3; s?: number; rot?: V3; frame?: boolean; children?: React.ReactNode }> = ({ at = [0, 0, 0], s = 1, rot = [0, 0, 0], frame = true, children }) => s <= 0.01 ? null : (
  <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, -0.03]} size={[CW + 0.1, CH + 0.1, 0.06]} r={0.03} mat={clay(BOARD, { rough: 0.7 })} />{frame ? <>{[-1, 1].map((q) => <React.Fragment key={q}><RBox at={[q * (CW / 2 + 0.07), 0, -0.01]} size={[0.06, CH + 0.2, 0.12]} r={0.02} mat={clay("#C99B6B")} /><RBox at={[0, q * (CH / 2 + 0.07), -0.01]} size={[CW + 0.2, 0.06, 0.12]} r={0.02} mat={clay("#C99B6B")} /></React.Fragment>)}</> : null}{children}</group>
);
const Stars: React.FC<{ p: P2[]; r?: number; c?: string; z?: number; on?: (i: number) => number; t?: number; g?: number }> = ({ p, r = 0.024, c = STAR, z = 0.045, on = () => 1, t = 0, g = 1.1 }) => <Swarm shadow={false} max={60} pts={p.map(([a, f], i) => ({ p: [X(a), Y(f), z] as V3, r: Math.max(0.0001, r * on(i) * (1 + 0.16 * Math.sin(t * 4 + i * 2.1))) }))} mat={glow(c, g)} />;
const ringG = () => once("sz-ring", () => new THREE.TorusGeometry(0.042, 0.0085, 10, 30));
const Rings: React.FC<{ p: P2[]; c?: string; z?: number; s?: number }> = ({ p, c = CLIP, z = 0.06, s = 1 }) => s <= 0.01 ? null : <>{p.map(([a, f], i) => <mesh key={i} geometry={ringG()} material={glow(c, 0.9)} position={[X(a), Y(f), z]} scale={s} />)}</>;
// six of the stars joined to a figure
const FIG = [3, 9, 15, 20, 27, 33, 38].filter((i) => i < D.kept.length);
const Figure: React.FC<{ k: number; z?: number; c?: string }> = ({ k, z = 0.04, c = "#FFFFFF" }) => k <= 0.01 ? null : <>{FIG.slice(1).map((n, i) => { const a = D.kept[FIG[i]], b = D.kept[n]; return <Beam key={i} a={[X(a[0]), Y(a[1]), z]} b={[X(b[0]), Y(b[1]), z]} r={0.006} k={clamp01(k * FIG.length - i)} color={c} />; })}</>;
// the clip on a sheet of glass, 5.4 seconds wide; it lies right when x = 0
const FX = (X(D.clip[0]) + X(D.clip[1])) / 2, FW = X(D.clip[1]) - X(D.clip[0]) + 0.08;
const Film: React.FC<{ at?: V3; ok?: number; s?: number }> = ({ at = [0, 0, 0], ok = 0, s = 1 }) => s <= 0.01 ? null : (
  <group position={at} scale={s}><RBox at={[FX, 0, 0.115]} size={[FW, CH + 0.06, 0.014]} r={0.006} mat={clay("#FFE3EF", { opacity: 0.22, rough: 0.05, coat: 1, env: 1.4 })} shadow={false} />{[-1, 1].map((q) => <React.Fragment key={q}><RBox at={[FX + (q * FW) / 2, 0, 0.115]} size={[0.018, CH + 0.08, 0.022]} r={0.006} mat={glow(CLIP, 0.4)} shadow={false} /><RBox at={[FX, q * (CH / 2 + 0.03), 0.115]} size={[FW, 0.018, 0.022]} r={0.006} mat={glow(CLIP, 0.4)} shadow={false} /></React.Fragment>)}
    <Rings p={D.clip_song} c={CLIP} z={0.13} /><Stars p={D.clip_grey} c={NOISE} r={0.015} z={0.13} g={0.3} />{ok > 0.02 ? <Rings p={D.clip_hit} c={FOUND} z={0.135} s={1 + 0.45 * ok} /> : null}</group>
);
const Model: React.FC<{ y?: number }> = ({ y = 1078 }) => <Tag x={860} y={y} on={1} size={30} bg="#FFF7EE">մոդելավորում</Tag>;

// ================================================================ a duduk, and who plays it
const Duduk: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); return (
  <group position={a} quaternion={q}><Lathe at={[0, 0, 0]} name="sz-dud" pts={[[0, 0], [0.018, 0], [0.021, -0.05], [0.023, -0.11], [0.029, -0.13], [0.027, -L * 0.96], [0.036, -L], [0, -L]]} mat={clay("#B9763F", { rough: 0.45, coat: 0.3 })} /><RBox at={[0, -0.02, 0]} size={[0.056, 0.1, 0.018]} r={0.008} mat={clay("#E7C48A")} />{Array.from({ length: 8 }, (_, i) => <Ball key={i} at={[0, -0.17 - i * ((L - 0.26) / 8), 0.026]} r={[0.0085, 0.0085, 0.005]} mat={gloss("#3A2314")} shadow={false} />)}</group>
); };
const Player: React.FC<{ at: V3; yaw?: number; t: number; s?: number; on?: number }> = ({ at, yaw = 0, t, s = 1, on = 1 }) => { const sw = 0.03 * Math.sin(t * 1.7), pose: ToyPose = { lean: 0.03, side: sw, arms: [{ to: [-0.045, 1.24 + 0.006 * Math.sin(t * 7), 0.29], pole: [-1, -0.7, 0] }, { to: [0.05, 1.1 + 0.006 * Math.sin(t * 6), 0.36], pole: [1, -0.7, 0] }], head: { pitch: 0.1 }, face: { eyes: 0.18, smile: 0.1, brow: 0.4, blush: 1.2 } }; return (
  <Person at={at} yaw={yaw} scale={s} look={{ top: "#7A2E3A", legs: "#2F2A38", hair: "#7C746C", style: "short", logo: false, shoes: "#2F2A38" }} pose={pose} hands={[{ i: 0, dir: [0.75, 0.2, 0.5], up: [0, 0.4, 1], pose: "flat" }, { i: 1, dir: [-0.75, 0.2, 0.5], up: [0, 0.4, 1], pose: "flat" }]} onHead={<><Seg a={[-0.075, -0.055, 0.178]} b={[-0.01, -0.045, 0.196]} r={0.019} mat={clay("#7C746C", { rough: 0.95 })} /><Seg a={[0.075, -0.055, 0.178]} b={[0.01, -0.045, 0.196]} r={0.019} mat={clay("#7C746C", { rough: 0.95 })} /></>}><Duduk a={[0, 1.455, 0.235]} b={[0.03, 0.96, 0.53]} />{on > 0.02 ? <Arcs at={[0.04, 0.9, 0.62]} dir={[0.2, -0.3, 1]} s={0.5 + 0.12 * Math.sin(t * 9)} k={on} /> : null}</Person>
); };
const PhoneB: React.FC<{ at: V3; rot?: V3; s?: number; ok?: number }> = ({ at, rot = [0, 0, 0], s = 1, ok = 0 }) => <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[0.15, 0.29, 0.024]} r={0.012} mat={gloss("#2B2F45")} /><RBox at={[0, 0, 0.012]} size={[0.13, 0.26, 0.005]} r={0.003} mat={glow(ok > 0.5 ? FOUND : "#4C8DFF", 0.7)} shadow={false} />{ok > 0.02 ? <Tick at={[0, 0, 0.02]} s={0.42 * ok} color="#FFFFFF" /> : null}</group>;
const Bubble: React.FC<{ at: V3; s?: number; flip?: boolean; t: number }> = ({ at, s = 1, flip, t }) => s <= 0.01 ? null : <group position={at} scale={s}><RBox at={[0, 0, 0]} size={[0.42, 0.24, 0.05]} r={0.024} mat={clay("#FFFFFF")} /><mesh position={[flip ? 0.12 : -0.12, -0.15, 0]} rotation={[0, 0, flip ? 2.7 : 3.6]} material={clay("#FFFFFF")}><coneGeometry args={[0.05, 0.12, 4]} /></mesh>{[-1, 0, 1].map((q) => <Ball key={q} at={[q * 0.11, 0.018 * Math.sin(t * 9 + q), 0.03]} r={[0.03, 0.03, 0.012]} mat={clay(NOISE)} shadow={false} />)}</group>;
const Cup: React.FC<{ at: V3; s?: number; tilt?: number }> = ({ at, s = 1, tilt = 0 }) => <group position={at} rotation={[0, 0, tilt]} scale={s}><Lathe at={[0, 0, 0]} name="sz-cup" pts={[[0, 0], [0.05, 0], [0.075, 0.05], [0.085, 0.12], [0.078, 0.12], [0.068, 0.055], [0, 0.02]]} mat={gloss("#FFFFFF")} /><mesh position={[0.1, 0.065, 0]} material={gloss("#FFFFFF")}><torusGeometry args={[0.032, 0.009, 10, 24]} /></mesh><mesh position={[0, 0.095, 0]} material={gloss("#5A3220")}><cylinderGeometry args={[0.075, 0.072, 0.008, 32]} /></mesh></group>;
const Two: React.FC<{ t: number; x: number; z: number; talk: number }> = ({ t, x, z, talk }) => <group position={[x, 0, z]}><Table at={[0, 0, 0]} w={0.62} d={0.5} h={0.7} color="#E9D2B4" />{([[-0.62, Math.PI / 2, "#E08A3C", "bob"], [0.62, -Math.PI / 2, "#7B68C8", "short"]] as const).map(([dx, yaw, c, st], i) => <group key={i} position={[dx, 0, 0]}><Chair at={[0, 0, 0]} yaw={yaw} color="#8C5A3C" /><Person yaw={yaw * 0.72} look={{ top: c, hair: i ? "#2F2A28" : "#9A5B34", style: st, logo: false }} pose={seated({ face: { smile: 0.8, open: talk * Math.max(0, Math.sin(t * (8 + i * 1.7) + i * 2)) * 0.8 } })} /></group>)}<Cup at={[-0.12, 0.72, 0.08]} /><Cup at={[0.14, 0.72, -0.02]} /></group>;

// ================================================================ hook: the cafe under the song
const Hook: React.FC<ShotP> = ({ t, T }) => {
  const w = smooth((t - T.sky + 0.5) / 1.4), ok = pop(t, T.finds - 0.05), hold = 0.012 * Math.sin(t * 2.2), many = smooth((t - T.many + 0.3) / 0.8), first = t < 0.02 ? 1 : smooth(t / 0.6 + 0.6);
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.66, 0], h: 3.6, yaw: -0.12, pitch: 0.03 }, { at: 0, dur: 6, c: [0.05, 1.64, 0], h: 3.4, yaw: 0.06 }, { at: T.noisy - 0.3, dur: 1.2, c: [0.18, 1.2, 0], h: 3.0, yaw: 0.02 }, { at: T.finds - 0.2, dur: 1.2, c: [-0.08, 1.44, 0], h: 3.35, yaw: -0.05 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={3} floor={false} bg={NIGHT} light={2.1} ambient={0.72} keyColor="#FFE2B8" keyDir={[-2.5, 5, 5]}>
        <RBox at={[0, -0.05, 5.65]} size={[9, 0.1, 16.7]} r={0.01} mat={clay("#6B4A3A", { rough: 0.85 })} />
        {/* other songs, far behind; the one that plays, in front of them */}
        <Swarm shadow={false} max={260} pts={Array.from({ length: 260 }, (_, i) => ({ p: [(random(`hx${i}`) - 0.5) * 15, 1.6 + random(`hy${i}`) * 6.4, -7] as V3, r: (0.018 + 0.026 * random(`hr${i}`)) * (0.7 + 0.5 * many) }))} mat={glow("#AEB8F2", 0.8)} />
        <group position={[0.05, 2.36, -1.1]} scale={1.16}><Stars p={D.kept} t={t} r={0.036} on={(i) => lerp(0.75, 1.25, clamp01(w * 1.6 - (X(D.kept[i][0]) / CW + 0.5) * 0.6)) * first} /><Figure k={Math.max(0.999 * (t < 0.02 ? 1 : 0), t < T.sky - 0.4 ? 1 : w)} c="#FFF3C2" />{ok > 0.3 ? <Rings p={D.clip_hit} c={FOUND} s={ok * 1.2} /> : null}</group>
        <group position={[-0.72, 0, 0.35]}><Chair at={[0, 0, 0]} yaw={0.5} color="#8C5A3C" /><Person yaw={0.5} look={HERO} pose={seated({ arms: [{ to: [-0.14, 0.76, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.32, 1.42 + hold, 0.22], pole: [1, -0.4, -0.2] }], head: { pitch: -0.2, yaw: 0.1 }, face: { smile: 0.9, look: [0.3, 0.7] } })} hands={[null, { i: 1, dir: [0.1, 1, 0.15], up: [0, 0, 1], pose: "flat" }]}><PhoneB at={[0.34, 1.58 + hold, 0.25]} rot={[-0.25, -0.35, -0.05]} s={1.1} ok={ok} /></Person></group>
        <Table at={[-0.18, 0, 0.75]} w={0.7} d={0.5} h={0.7} color="#E9D2B4" /><Cup at={[-0.28, 0.72, 0.8]} /><Two t={t} x={1.22} z={-0.35} talk={1} />
        {t > T.noisy - 0.5 && t < T.finds ? <><Bubble at={[0.72, 1.72, -0.2]} t={t} s={pop(t, T.noisy - 0.3)} /><Bubble at={[1.55, 1.78, -0.2]} t={t + 1} flip s={pop(t, T.noisy)} /></> : null}
        {[0, 1, 2].map((i) => { const u = (t * 0.6 + i / 3) % 1; return <mesh key={i} position={[-0.34, 1.75 + 0.55 * u, 0.3 - 0.9 * u]} rotation={[-0.6, 0, 0]} material={clay(CLIP, { opacity: Math.round((1 - u) * 14) / 20, emissive: CLIP, glow: 0.8 })}><torusGeometry args={[0.1 + 0.26 * u, 0.009, 8, 40]} /></mesh>; })}
      </Studio>
      <Tag x={330} y={1050} on={ok} size={46} bg="#BFEBDD">գտավ</Tag><Model />
    </>
  );
};

// ================================================================ a sound, drawn
const Picture: React.FC<ShotP> = ({ t, T }) => {
  const up = clamp01((t - T.draw + 0.2) / (T.duduk + 1.4 - T.draw)), px = lerp(-CW / 2, CW / 2, up), hot = smooth((t - T.loud + 0.2) / 0.8), B: V3 = [0.24, 1.62, -0.45], done = t > T.duduk - 0.4;
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.05, 0.1], h: 2.5, yaw: 0.22, pitch: 0.04 }, { at: T.pic.start, dur: 2.2, c: [0, 1.3, 0], h: 3.0, yaw: 0.05, pitch: 0.03 }, { at: T.loud - 0.5, dur: 1.8, c: [0.15, 1.5, 0], h: 2.35, yaw: -0.72, pitch: 0.2 }, { at: T.duduk - 0.5, dur: 1.8, c: [0, 1.28, 0], h: 2.95, yaw: 0.16, pitch: 0.05 }, { at: T.name - 0.2, dur: 1.4, c: [0.05, 1.42, 0], h: 2.7, yaw: -0.04, pitch: 0.08 }]);
  const g = (p: V3) => screenOf([B[0] + p[0], B[1] + p[1], B[2] + p[2]], cam), L0 = g([CW / 2 - 0.28, -CH / 2 + 0.14, 0.05]), L1 = g([CW / 2 - 0.28, CH / 2 - 0.14, 0.05]), TT = g([0, -CH / 2 - 0.2, 0.05]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.8} floor={false} bg="#D8E3F0" ambient={0.75} shade={0.8} keyDir={[-4.4, 5, 5]}><RBox at={[0, -0.05, 5.75]} size={[9, 0.1, 16.5]} mat={clay("#C9A882", { rough: 0.85 })} /><RBox at={[0, 1.9, -0.95]} size={[9, 4.2, 0.08]} mat={clay("#C3D3E4", { rough: 0.95 })} />
        <Board at={B}><Relief k={0.75 + 0.5 * hot} upto={up} />{up > 0.001 && up < 0.999 ? <RBox at={[px, 0, 0.14]} size={[0.018, CH, 0.02]} r={0.005} mat={glow("#FFFFFF", 0.9)} shadow={false} /> : null}</Board>
        {[-0.8, 0.8].map((x) => <Seg key={x} a={[B[0] + x, 0, -0.35]} b={[B[0] + x * 0.8, 0.86, -0.5]} r={0.03} mat={clay("#C99B6B")} />)}
        <Player at={[-1.24, 0, 0.5]} yaw={0.62} t={t} s={0.92} on={up < 0.999 || done ? 1 : 0} />
      </Studio>
      <Tag x={TT.x + 60} y={TT.y + 10} on={pop(t, T.timeW) * (1 - ramp(t, T.loud - 0.5, 0.25))} size={44}>ժամանակը →</Tag><Tag x={L1.x} y={L1.y} on={pop(t, T.high - 0.1) * (1 - ramp(t, T.loud - 0.5, 0.25))} size={42} bg="#FFE9A8">բարձր ↑</Tag><Tag x={L0.x} y={L0.y} on={pop(t, T.low - 0.1) * (1 - ramp(t, T.loud - 0.5, 0.25))} size={42} bg="#CFE6F5">ցածր ↓</Tag>
      <Tag x={540} y={236} on={pop(t, T.pic.start + 0.4) * (1 - ramp(t, T.loud - 0.4, 0.2))} size={50}>ձայնը՝ նկարված</Tag><Tag x={540} y={236} on={pop(t, T.loud) * (1 - ramp(t, T.duduk - 0.4, 0.2))} size={50} bg="#FFD43B">ուժեղ = վառ ու բարձր</Tag><Tag x={540} y={236} on={pop(t, T.duduk - 0.1)} size={54}>{t > T.name - 0.1 ? "սպեկտրոգրամ" : "դուդուկի մեղեդի"}</Tag><Model />
    </>
  );
};

// ================================================================ only the summits
const Telescope: React.FC<{ at: V3; aim: number }> = ({ at, aim }) => <group position={at}>{[0, 2.1, 4.2].map((a) => <Seg key={a} a={[0, 0.95, 0]} b={[0.26 * Math.cos(a), 0, 0.26 * Math.sin(a)]} r={0.018} mat={clay("#8C5A3C")} />)}<group position={[0, 1.0, 0]} rotation={[0, 0.25, aim]}><Seg a={[-0.32, 0, 0]} b={[0.14, 0, 0]} r={0.045} mat={metal("#D2A64C")} /><Seg a={[0.14, 0, 0]} b={[0.46, 0, 0]} r={0.062} mat={gloss("#3A3560")} /></group></group>;
const StarsShot: React.FC<ShotP> = ({ t, T }) => {
  const n = (i: number) => pop(t, T.only + 0.1 + (1.3 * i) / D.stars.length), sink = smooth((t - T.away + 0.15) / 1.1), sky = smooth((t - T.sky2 + 0.6) / 1.0), fig = clamp01((t - T.sky2 - 0.1) / 1.6), B: V3 = [0.08, 1.66, -0.5];
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.55, 0], h: 2.2, yaw: -0.5, pitch: 0.24 }, { at: T.st.start, dur: 3.4, c: [0.05, 1.56, 0], h: 2.1, yaw: -0.2, pitch: 0.2 }, { at: T.away, dur: 1.6, c: [0.05, 1.5, 0], h: 2.35, yaw: 0.02, pitch: 0.06 }, { at: T.author - 0.4, dur: 2, c: [0, 1.32, 0], h: 3.0, yaw: 0.08, pitch: 0.02 }]), bg = `#${new THREE.Color("#D8E3F0").lerp(new THREE.Color(NIGHT), Math.round(sky * 14) / 14).getHexString()}`;
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.8} floor={false} bg={bg} ambient={lerp(0.75, 0.62, sky)} shade={0.8} keyDir={[-4.4, 5, 5]} light={lerp(2.6, 1.8, sky)}><RBox at={[0, -0.05, 5.75]} size={[9, 0.1, 16.5]} mat={clay(sky > 0.5 ? "#3C3F6E" : "#C9A882", { rough: 0.85 })} />{sky < 0.5 ? <RBox at={[0, 1.9, -0.95]} size={[9, 4.2, 0.08]} mat={clay("#C3D3E4", { rough: 0.95 })} /> : null}
        <Board at={B}><Relief k={1.25 * (1 - sink)} /><Stars p={D.stars} t={t} r={0.029} z={lerp(0.4, 0.05, sink)} on={n} /><Figure k={fig} c="#FFF3C2" z={0.05} />{sink > 0.05 && sink < 0.98 ? <Swarm shadow={false} max={60} pts={Array.from({ length: 60 }, (_, i) => ({ p: [(random(`fx${i}`) - 0.5) * CW, lerp(0, -1.7, clamp01(sink * 1.3 - 0.3 * random(`fd${i}`))) + (random(`fy${i}`) - 0.5) * CH, 0.12 + 0.2 * random(`fz${i}`)] as V3, r: 0.02 * (1 - sink) }))} mat={clay("#3FC7B0")} /> : null}</Board>
        {[-0.8, 0.8].map((x) => <Seg key={x} a={[B[0] + x, 0, -0.4]} b={[B[0] + x * 0.8, 0.9, -0.55]} r={0.03} mat={clay("#C99B6B")} />)}
        {sky > 0.3 ? <group scale={smooth((sky - 0.3) / 0.5)}><Telescope at={[-0.5, 0, 0.62]} aim={0.72} /><Person at={[-0.98, 0, 0.62]} yaw={1.15} look={HERO} pose={{ lean: 0.12, arms: [{ to: [0.02, 1.0, 0.32], pole: [-1, -0.6, 0] }, { to: [0.16, 1.02, 0.32], pole: [1, -0.6, 0] }], head: { pitch: -0.32 }, face: { smile: 0.9, look: [0, 0.7], brow: 0.6 } }} /></group> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.only) * (1 - ramp(t, T.away + 0.4, 0.2))} size={52} bg="#FFD43B">միայն ամենավառ կետերը</Tag><Tag x={540} y={236} on={pop(t, T.cmap - 0.2)} size={52} bg="#FFD43B">համաստեղությունների քարտեզ</Tag><Model />
    </>
  );
};

// ================================================================ noise
const Cafe: React.FC<{ t: number }> = ({ t }) => <><RBox at={[0, 2.2, -1.15]} size={[10, 7, 0.1]} mat={clay("#3B3263", { rough: 0.95 })} /><RBox at={[0, 0.5, -1.08]} size={[10, 1.0, 0.06]} mat={clay("#5A3B4E", { rough: 0.85 })} /><RBox at={[0, 1.02, -1.05]} size={[10, 0.06, 0.1]} mat={clay("#8C5A3C")} />
  {[-1.62, 1.62].map((x, i) => { const w = 0.03 * Math.sin(t * 0.9 + i); return <group key={x} position={[x, 5, -0.35]} rotation={[0, 0, w]}><Seg a={[0, 0, 0]} b={[0, -2.0, 0]} r={0.008} mat={clay("#2A2440")} /><Lathe at={[0, -2.22, 0]} name="sz-lamp" pts={[[0.2, 0], [0.17, 0.08], [0.08, 0.17], [0.025, 0.24], [0, 0.24]]} mat={gloss("#E0654F")} /><Ball at={[0, -2.2, 0]} r={0.075} mat={glow("#FFE2A0", 1.3)} shadow={false} /></group>; })}
  {Array.from({ length: 17 }, (_, i) => { const x = (i - 8) * 0.36, y = 3.62 - 0.22 * Math.sin((i / 16) * Math.PI * 4) ** 2; return <Ball key={i} at={[x, y, -1.0]} r={0.03} mat={glow(["#FFD43B", "#FF9FC4", "#8FE3CF"][i % 3], 0.7 + 0.5 * Math.sin(t * 2 + i))} shadow={false} />; })}</>;
const TX = 0.66;
const Noise: React.FC<ShotP> = ({ t, T }) => {
  const B: V3 = [0, 1.95, -0.7], tk = t > T.talk - 0.2, all = [...D.chatter, ...D.cup], at = (i: number) => (i < D.chatter.length ? T.talk + 0.1 + (2.6 * i) / D.chatter.length : T.cups + 0.1 + 0.18 * (i - D.chatter.length)), shake = t > T.mic && t < T.extra ? 0.012 * Math.sin(t * 40) : 0, gone = (i: number) => 1 - smooth((t - T.erase + 1.1 - 0.09 * i) / 0.3), pulse = t > T.rest - 0.1 ? 0.45 * Math.max(0, Math.sin((t - T.rest) * 5)) : 0, cl = t > T.cups - 0.1 && t < T.cups + 1.4 ? Math.abs(Math.sin((t - T.cups) * 6)) : 0;
  const src = (i: number): V3 => (i < D.chatter.length ? [TX + (i % 2 ? 0.92 : -0.91), 1.35, 0.5] : [TX, 0.95, 0.7]);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.62, 0], h: 2.6, yaw: 0.1, pitch: 0.02 }, { at: T.nz.start, dur: 3.4, c: [0, 1.5, 0], h: 2.85, yaw: -0.04 }, { at: T.talk - 0.7, dur: 1.0, c: [0.3, 1.34, 0], h: 2.75, yaw: 0.1 }, { at: T.mic - 0.4, dur: 0.9, c: [-0.22, 1.4, 0], h: 2.75, yaw: -0.12 }, { at: T.erase - 0.8, dur: 1.2, c: [0, 1.46, 0], h: 2.95, yaw: 0.02 }, { at: T.rest - 0.3, dur: 1.5, c: [0, 1.52, 0], h: 2.85, yaw: -0.05 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={3} floor={false} bg={NIGHT} light={2.1} ambient={0.75} keyColor="#FFE2B8" keyDir={[-2.5, 5, 5]}><RBox at={[0, -0.05, 5.65]} size={[9, 0.1, 16.7]} mat={clay("#6B4A3A", { rough: 0.85 })} /><Cafe t={t} />
        <Board at={[B[0] + shake, B[1], B[2]]} s={1.06}><Stars p={D.kept} t={t} r={0.029} on={() => 1 + pulse} /><Stars p={D.lost} t={t} r={0.029} on={gone} />{t > T.erase - 0.9 ? D.lost.map((p, i) => gone(i) < 0.6 ? <mesh key={i} geometry={ringG()} position={[X(p[0]), Y(p[1]), 0.03]} scale={0.55} material={clay("#6A74A8")} /> : null) : null}<Figure k={t > T.rest - 0.1 ? clamp01((t - T.rest + 0.1) / 1.2) : 0} c="#FFF3C2" />
          <Swarm shadow={false} max={40} pts={all.map((p, i) => ({ p: [X(p[0]), Y(p[1]), 0.04] as V3, r: 0.03 * smooth((t - at(i) - 0.55) / 0.15) + 0.0001 }))} mat={clay("#C6CDE2", { emissive: "#C6CDE2", glow: 0.35 })} /></Board>
        <Swarm shadow={false} max={40} pts={all.map((p, i) => { const u = clamp01((t - at(i)) / 0.65), a = src(i), b: V3 = [B[0] + X(p[0]) * 1.06, B[1] + Y(p[1]) * 1.06, B[2] + 0.05]; return { p: [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 0.25 * Math.sin(Math.PI * u), lerp(a[2], b[2], u)] as V3, r: u > 0 && u < 1 ? 0.04 : 0.0001 }; })} mat={clay("#C6CDE2", { emissive: "#C6CDE2", glow: 0.45 })} />
        <Two t={t} x={TX} z={0.45} talk={tk && t < T.cups ? 1 : 0.15} />{cl > 0 ? <><Cup at={[TX - 0.09 + 0.035 * cl, 0.95, 0.7]} s={1.25} tilt={-0.35 * cl} /><Cup at={[TX + 0.14 - 0.035 * cl, 0.95, 0.7]} s={1.25} tilt={0.35 * cl} /></> : null}
        {tk && t < T.mic ? <><Bubble at={[TX - 0.72, 1.7, 0.55]} t={t} s={pop(t, T.talk - 0.1) * 1.1} /><Bubble at={[TX + 0.7, 1.72, 0.55]} t={t + 1} flip s={pop(t, T.talk + 0.25) * 1.1} /></> : null}
        <group position={[-1.28, 0, 0.45]}><Chair at={[0, 0, 0]} yaw={0.5} color="#8C5A3C" /><Person yaw={0.5} look={HERO} pose={seated({ arms: [{ to: [-0.12, 0.62, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.27, 1.06 + 0.01 * Math.sin(t * 2), 0.32], pole: [1, -0.5, -0.2] }], head: { pitch: t > T.rest ? -0.22 : 0.02, yaw: t > T.talk && t < T.mic ? 0.5 : 0.15 }, face: { smile: t > T.rest - 0.1 ? 1 : -0.35, brow: t > T.rest ? 0.7 : -0.3, look: [0.5, t > T.rest ? 0.7 : 0] } })} hands={[null, { i: 1, dir: [0.1, 1, 0.15], up: [0, 0, 1], pose: "flat" }]}><PhoneB at={[0.29, 1.24 + 0.01 * Math.sin(t * 2), 0.35]} rot={[-0.2, -0.3, -0.05 + shake * 5]} s={1.15 + 0.75 * pop(t, T.mic - 0.2) * (1 - ramp(t, T.erase - 0.6, 0.4))} /></Person></group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.nz.start + 0.3) * (1 - ramp(t, T.talk - 0.6, 0.2))} size={50}>ինչո՞ւ ամենավառերը</Tag><Tag x={540} y={236} on={pop(t, T.talk - 0.2) * (1 - ramp(t, T.rest - 0.3, 0.2))} size={50} bg="#E2E6EF">{t > T.erase - 0.9 ? `մարեց ${D.lost.length}-ը ${D.stars.length}-ից` : "աղմուկ"}</Tag><Tag x={540} y={236} on={pop(t, T.rest - 0.05)} size={45} bg="#FFD43B">մնացածներն իրենց տեղում են</Tag><Model />
    </>
  );
};

// ================================================================ the sheet of glass; and a billion seconds
const slidePos = (t: number, T: Tm) => { const u = clamp01((t - T.slide) / (T.fit - T.slide - 0.1)), l = X(40) - X(D.clip[0]) - 0.02, r = X(58) - X(D.clip[1]) + 0.02; return u < 0.45 ? lerp(l, r, smooth(u / 0.45)) : u < 0.8 ? lerp(r, -0.12, smooth((u - 0.45) / 0.35)) : lerp(-0.12, 0, smooth((u - 0.8) / 0.2)); };
const Search: React.FC<ShotP> = ({ t, T }) => {
  const B: V3 = [0, 1.55, -0.4], lift = smooth((t - T.sheet + 0.8) / 0.8), x = slidePos(t, T), ok = pop(t, T.fit - 0.05), fl: V3 = lift < 1 ? [lerp(-0.75 - FX, X(40) - X(D.clip[0]) - 0.02, lift), lerp(-0.72, 0, lift), lerp(0.75, 0, lift)] : [x, 0, 0];
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.2, 0], h: 2.9, yaw: 0.14, pitch: 0.04 }, { at: T.se.start, dur: 3, c: [0, 1.28, 0], h: 2.75, yaw: 0.02 }, { at: T.slide - 0.2, dur: 1.4, c: [0, 1.48, 0], h: 2.4, yaw: -0.08, pitch: 0.06 }, { at: T.right, dur: 1.4, c: [0.08, 1.52, 0], h: 2.05, yaw: 0.04 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.6} floor={false} bg="#C9D6EC" ambient={0.8} shade={0.8} keyDir={[-3.4, 5, 6]}><RBox at={[0, -0.05, 5.75]} size={[9, 0.1, 16.5]} mat={clay("#C9A882", { rough: 0.85 })} />
        <Board at={B}><Stars p={D.stars} t={t} r={0.029} /><Film at={fl} ok={ok} s={smooth((t - T.se.start - 0.2) / 0.5)} /></Board>{[-0.8, 0.8].map((q) => <Seg key={q} a={[q, 0, -0.3]} b={[q * 0.8, 0.8, -0.45]} r={0.03} mat={clay("#C99B6B")} />)}
        <Person at={[-1.12, 0, 0.55]} yaw={0.95} scale={0.86} look={HERO} pose={{ arms: [{ swing: 0, bend: 0.2 }, { to: [0.12, 1.25, 0.42], pole: [1, -0.6, 0] }], head: { pitch: -0.12 }, face: { smile: ok > 0.5 ? 1 : 0.4, look: [0.3, 0.3], brow: 0.4 } }} hands={[null, { i: 1, dir: [0, 0.2, 1], up: [-1, 0, 0], pose: "flat" }]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.sheet - 0.5) * (1 - ramp(t, T.fit - 0.2, 0.2))} size={50} bg="#FFD3E3">{t > T.slide ? "սահեցնում ենք երգի վրայով" : "քո մի քանի վայրկյանը"}</Tag><Tag x={540} y={236} on={ok} size={56} bg="#BFEBDD">համընկավ {D.clip_hit.length}-ը {D.clip_song.length}-ից</Tag><Model />
    </>
  );
};
const cardsMat = (s: string) => canvasMat(`sz-cards${s}`, 2048, 1024, (g) => { g.fillStyle = "#4A3350"; g.fillRect(0, 0, 2048, 1024); for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) { const x = 10 + i * 127.5, y = 8 + j * 101.5; g.fillStyle = "#232A63"; g.beginPath(); g.roundRect(x, y, 112, 84, 8); g.fill(); g.strokeStyle = "#C99B6B"; g.lineWidth = 5; g.stroke(); g.fillStyle = "#FFD43B"; for (let k = 0; k < 15; k++) { g.beginPath(); g.arc(x + 10 + random(`${s}${i}${j}a${k}`) * 92, y + 9 + random(`${s}${i}${j}b${k}`) * 66, 1.6 + 1.7 * random(`${s}${i}${j}c${k}`), 0, 7); g.fill(); } } });
const Library: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.but, n = Math.round(1e9 * smooth((t - T.billion + 0.9) / 1.6)), ph = u * 1.15, e = smooth((t - T.every + 0.1) / 0.45), look = Math.sin(u * 2.1), step = 1 - e;
  const pose: ToyPose = { lean: 0.05 - 0.08 * e, feet: [{ p: [-0.1, 0.06 * step * Math.max(0, Math.sin(ph * 5)), 0.16 * step * Math.cos(ph * 5)] }, { p: [0.1, 0.06 * step * Math.max(0, -Math.sin(ph * 5)), -0.16 * step * Math.cos(ph * 5)] }],
    arms: [{ to: [lerp(-0.2, -0.17, e), lerp(1.05, 1.5, e), lerp(0.34, 0.16, e)], pole: [-1, -0.6, 0] }, { to: [lerp(0.2, 0.17, e), lerp(1.05, 1.5, e), lerp(0.34, 0.16, e)], pole: [1, -0.6, 0] }],
    head: { yaw: 0.4 * look * step, pitch: -0.12 * step + 0.05 * e }, face: { smile: -0.4 - 0.4 * e, worry: 0.8, brow: 0.6 * e, open: 0.5 * e, eyes: 1 + 0.25 * e, look: [0.7 * look * step, 0.5 * step] } };
  const cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0.4], h: 2.3, yaw: 0.12, pitch: 0.0, fov: 40 }, { at: T.but - 0.2, dur: 4.4, c: [0, 1.75, 0], h: 3.9, yaw: -0.06, pitch: 0.06 }, { at: T.every - 0.45, dur: 1.0, c: [0, 1.34, 0.35], h: 1.75, yaw: 0.1, pitch: 0.02 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.5, -1]} area={5} floor={false} bg={NIGHT} light={1.9} ambient={1} fog={[2.5, 19]} fogColor={NIGHT} keyDir={[1, 6, 6]}><RBox at={[0, -0.05, -4.5]} size={[6, 0.1, 37]} mat={clay("#6B4A5A", { rough: 0.6 })} /><RBox at={[0, 0.006, -10]} size={[1.5, 0.02, 26]} r={0.005} mat={clay("#A8324A", { rough: 0.95 })} />
        {[-1, 1].map((q) => [0, 1, 2].map((k) => <mesh key={`${q}${k}`} position={[q * 2.05, 2.6, 0.5 - k * 7.4 - 2.6]} rotation={[0, -q * Math.PI * 0.5, 0]} material={cardsMat(q < 0 ? "l" : "r")}><planeGeometry args={[7.3, 5.2]} /></mesh>))}
        {[-1, 1].map((q) => Array.from({ length: 8 }, (_, k) => <group key={`l${q}${k}`} position={[q * 1.86, 2.95, 0.6 - k * 2.2]}><Lathe at={[0, 0, 0]} name="sz-lamp" pts={[[0.2, 0], [0.17, 0.08], [0.08, 0.17], [0.025, 0.24], [0, 0.24]]} mat={gloss("#D2A64C")} /><Ball at={[0, 0, 0]} r={0.085} mat={glow("#FFE2A0", 1.4)} shadow={false} /></group>))}
        {/* songs fly out of the shelves and past him: too many to try */}
        {Array.from({ length: 18 }, (_, i) => { const w = (random(`ly${i}`) * 17 + u * (2.2 + 1.6 * random(`lv${i}`))) % 17, z = -14 + w, q = i % 2 ? 1 : -1, x = q * (0.75 + 0.85 * random(`lx${i}`)), y = 0.9 + 2.3 * random(`lh${i}`) + 0.08 * Math.sin(u * 2 + i); return z > 1.5 ? null : <group key={i} position={[x, y, z]} rotation={[0.2 * Math.sin(u * 1.7 + i), q * -0.5 + 0.3 * Math.sin(u * 1.3 + i * 2), 0.25 * Math.sin(u * 1.1 + i)]}><RBox at={[0, 0, 0]} size={[0.44, 0.27, 0.02]} r={0.008} mat={clay("#C99B6B")} /><RBox at={[0, 0, 0.006]} size={[0.4, 0.23, 0.02]} r={0.006} mat={clay(BOARD)} shadow={false} />{[0, 1, 2, 3].map((k) => <Ball key={k} at={[-0.13 + 0.09 * k, 0.07 * Math.sin(i * 2 + k * 2.4), 0.02]} r={0.014} mat={glow(STAR, 1)} shadow={false} />)}</group>; })}
        <Person at={[0, 0, 0.35]} yaw={0.25 * step} look={HERO} pose={pose} hands={[{ i: 0, dir: [0.4 * step + 0.15 * e, 0.2 + 0.8 * e, step], up: [0, step, e], pose: "flat" }, { i: 1, dir: [-0.4 * step - 0.15 * e, 0.2 + 0.8 * e, step], up: [0, step, e], pose: "flat" }]} />
        <group position={[0.1, lerp(1.12, 0.05, smooth((t - T.every) / 0.7)), 0.8]} rotation={[lerp(-0.15, -1.45, smooth((t - T.every) / 0.7)), 0.2, 0.3 * e]}><RBox at={[0, 0, 0]} size={[0.5, 0.42, 0.014]} r={0.006} mat={clay("#FFE3EF", { opacity: 0.35, coat: 1 })} />{D.clip_song.slice(0, 9).map((p, i) => <mesh key={i} geometry={ringG()} position={[-0.2 + (i % 3) * 0.2 + 0.05 * Math.sin(i * 3), -0.14 + Math.floor(i / 3) * 0.13, 0.02]} scale={0.55} material={glow(CLIP, 0.8)} />)}</group>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.billion - 1.1)} size={50} bg="#FFD43B">մոտ {n.toLocaleString("en-US").replace(/,/g, " ")} վայրկյան</Tag>
    </>
  );
};

// ================================================================ pairs, fingerprints, a catalogue
const PA = D.pairs.map((p) => ({ a: [p[3], p[0]] as P2, b: [p[3] + p[2], p[1]] as P2 }));
const ONE = PA.filter((p) => p.b[0] - p.a[0] > 0.85 && p.b[1] - p.a[1] > 450 && p.a[0] > 44 && p.a[0] < 54).sort((x, y) => Math.abs(x.a[0] - 49) - Math.abs(y.a[0] - 49))[0] ?? PA[20];
const printMat = () => canvasMat("sz-print", 256, 256, (g) => { g.strokeStyle = "#D93F7C"; g.lineWidth = 13; g.lineCap = "round"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(128, 142, 22 + i * 21, 30 + i * 23, 0, Math.PI * (1.02 - 0.03 * i), Math.PI * (2.02 + 0.05 * i)); g.stroke(); g.beginPath(); g.moveTo(128 - 22 - i * 21, 142); g.lineTo(128 - 20 - i * 18, 190 + (i % 2) * 20); g.stroke(); } });
const PrintCard: React.FC<{ at: V3; s?: number; rot?: V3 }> = ({ at, s = 1, rot = [0, 0, 0] }) => s <= 0.01 ? null : <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[0.3, 0.3, 0.03]} r={0.014} mat={clay("#FFF3F8")} /><RBox at={[0, 0, -0.006]} size={[0.33, 0.33, 0.026]} r={0.013} mat={clay(CLIP)} /><mesh position={[0, 0, 0.0165]} material={printMat()}><planeGeometry args={[0.27, 0.27]} /></mesh></group>;
const Pairs: React.FC<ShotP> = ({ t, T }) => {
  const B: V3 = [0, 1.5, -0.3], all = clamp01((t - T.pairW + 0.3) / 1.1), foc = smooth((t - T.three + 0.6) / 0.7), a: V3 = [X(ONE.a[0]), Y(ONE.a[1]), 0.06], b: V3 = [X(ONE.b[0]), Y(ONE.b[1]), 0.06], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l1 = smooth((t - T.f1 + 0.2) / 0.4), l2 = smooth((t - T.f2 + 0.2) / 0.4), l3 = smooth((t - T.dt + 0.2) / 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 2.5, yaw: 0.1, pitch: 0.05 }, { at: T.pr.start, dur: 2.6, c: [0, 1.5, 0], h: 2.35, yaw: -0.04 }, { at: T.three - 0.6, dur: 1.4, c: [B[0] + mid[0], B[1] + mid[1] - 0.12, 0], h: 1.12, yaw: 0.02, pitch: 0.02 }]), S = (p: V3) => screenOf([B[0] + p[0], B[1] + p[1], B[2] + p[2]], cam), sa = S(a), sb = S(b);
  return (
    <>
      <Studio view={cam} at={[0, 1.4, 0]} area={2.2} floor={false} bg="#C9D6EC" ambient={0.8} keyDir={[-3.4, 5, 6]}><RBox at={[0, 1.6, -0.55]} size={[9, 6, 0.1]} mat={clay("#B4C4E0", { rough: 0.95 })} />
        {foc < 0.98 ? <Person at={[-0.98, -0.66, 0.62]} yaw={0.7} look={HERO} pose={{ arms: [{ swing: 0.05, bend: 0.3 }, { to: [0.3, 1.52 + 0.05 * Math.sin(t * 3), 0.24], pole: [1, -0.6, 0] }], head: { pitch: -0.24, yaw: 0.25 }, face: { smile: 0.9, open: 0.25 * Math.max(0, Math.sin(t * 9)), look: [0.4, 0.7], brow: 0.6 } }} hands={[null, { i: 1, dir: [0.35, 1, 0.1], up: [0, 0, 1], pose: "flat" }]} /> : null}
        <Board at={B}><Stars p={D.stars} t={t} r={lerp(0.029, 0.02, foc)} />
          {foc < 0.99 ? PA.map((p, i) => <Beam key={i} a={[X(p.a[0]), Y(p.a[1]), 0.05]} b={[X(p.b[0]), Y(p.b[1]), 0.05]} r={0.0045 * (1 - foc)} k={clamp01(all * 3 - (i / PA.length) * 2)} color={CLIP} />) : null}
          {foc > 0.02 ? <><Beam a={a} b={b} r={0.0075} k={foc} color={CLIP} /><Ball at={a} r={0.032} mat={glow(STAR, 1.2)} shadow={false} /><Ball at={b} r={0.032} mat={glow(STAR, 1.2)} shadow={false} /><Beam a={[a[0], a[1] - 0.045, 0.05]} b={[a[0], lerp(a[1] - 0.045, a[1] - 0.3, l3), 0.05]} r={0.004} color="#FFFFFF" /><Beam a={[b[0], b[1] - 0.045, 0.05]} b={[b[0], lerp(b[1] - 0.045, a[1] - 0.3, l3), 0.05]} r={0.004} color="#FFFFFF" /><Beam a={[a[0], a[1] - 0.24, 0.055]} b={[b[0], a[1] - 0.24, 0.055]} r={0.008} k={l3} color="#8FD8FF" />
            <Beam a={[a[0] - 0.05, a[1], 0.05]} b={[a[0] - 0.3, a[1], 0.05]} r={0.006} k={l1} color="#FFE9A8" /><Beam a={[b[0] + 0.05, b[1], 0.05]} b={[b[0] + 0.3, b[1], 0.05]} r={0.006} k={l2} color="#FFE9A8" /></> : null}</Board>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.pairW - 0.1) * (1 - ramp(t, T.three - 0.3, 0.2))} size={54} bg="#FFD3E3">զույգ-զույգ</Tag><Tag x={540} y={236} on={pop(t, T.three - 0.1)} size={56} bg="#FFD43B">զույգը = 3 թիվ</Tag>
      <Tag x={Math.max(215, sa.x - 210)} y={sa.y - 62} on={pop(t, T.f1 - 0.05)} size={42} bg="#FFE9A8">1. բարձրություն</Tag><Tag x={Math.min(860, sb.x + 150)} y={sb.y - 66} on={pop(t, T.f2 - 0.05)} size={42} bg="#FFE9A8">2. բարձրություն</Tag><Tag x={(sa.x + sb.x) / 2} y={Math.min(1010, S([a[0], a[1] - 0.24, 0.05]).y + 62)} on={pop(t, T.dt - 0.05)} size={42} bg="#CFEBFA">3. ժամանակը միջև</Tag><Model />
    </>
  );
};
const Rare: React.FC<ShotP> = ({ t, T }) => {
  const r = smooth((t - T.rare + 1.2) / 0.8), cam = shotAt(t, [{ at: 0, c: [0, 1.4, 0], h: 3.2, yaw: -0.24, pitch: 0.04 }, { at: T.same - 0.2, dur: 4.2, c: [0, 1.5, 0], h: 2.95, yaw: 0.06 }, { at: T.rare - 1.2, dur: 1.3, c: [0.02, 1.86, 0], h: 1.75, yaw: 0.02, pitch: 0.03 }]), P: V3[] = Array.from({ length: 15 }, (_, i) => [((i % 5) - 2) * 0.66, 2.56 - Math.floor(i / 5) * 0.47, 0]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.2} floor={false} bg="#C9D6EC" ambient={0.8} shade={0.8} keyDir={[-3.4, 5, 6]}><RBox at={[0, 2.2, -0.12]} size={[10, 7, 0.1]} mat={clay("#A9BBDD", { rough: 0.95 })} /><RBox at={[0, -0.05, 6.8]} size={[10, 0.1, 14.4]} mat={clay("#A9744F", { rough: 0.7 })} /><RBox at={[0, 0.09, -0.04]} size={[10, 0.18, 0.06]} mat={clay("#F4F0FA")} />
        {[-1.75, 0, 1.75].map((x) => <group key={x} position={[x, 0, 0.42]}><Seg a={[0, 0, 0]} b={[0, 0.82, 0]} r={0.022} mat={metal("#D2A64C")} /><Ball at={[0, 0.86, 0]} r={0.045} mat={metal("#D2A64C")} /><Lathe at={[0, 0, 0]} name="sz-post" pts={[[0.13, 0], [0.13, 0.02], [0.03, 0.05], [0, 0.05]]} mat={metal("#D2A64C")} /></group>)}
        {[-1, 1].map((q) => Array.from({ length: 8 }, (_, i) => { const y = (u: number) => 0.76 - 0.24 * Math.sin(Math.PI * u); return <Seg key={`${q}${i}`} a={[q * 1.75 * (i / 8), y(i / 8), 0.42]} b={[q * 1.75 * ((i + 1) / 8), y((i + 1) / 8), 0.42]} r={0.022} mat={clay("#C73E5A")} />; }))}
        <Person at={[-0.98, 0, 1.0]} yaw={Math.PI - 0.55} look={HERO} pose={{ arms: [{ swing: 0.05, bend: 0.3 }, { to: [0.2, lerp(1.0, 1.62, r), 0.36], pole: [1, -0.6, 0] }], head: { pitch: -0.28, yaw: -0.2 }, face: { smile: 0.9, look: [0, 0.7] } }} hands={[null, { i: 1, dir: [0, 1, 0.5], up: [0, 0, 1], pose: "flat" }]} />
        <Person at={[1.02, 0, 0.95]} yaw={Math.PI + 0.75} look={{ top: "#E08A3C", hair: "#9A5B34", style: "bob", logo: false }} pose={{ arms: [{ to: [-0.05, 1.12, 0.24], pole: [-1, -0.6, 0] }, { to: [0.16, 0.98, 0.22], pole: [1, -0.8, 0] }], head: { pitch: -0.25, roll: 0.1 }, face: { smile: 0.5, look: [0, 0.7], brow: 0.6 } }} />
        {P.map((p, i) => { const keep = i === 7; return <group key={i} position={p} scale={0.205 * (keep ? 1 + 0.3 * r : 1)}><Board>{Array.from({ length: 11 }, (_, k) => <Ball key={k} at={[(random(`rx${i}${k}`) - 0.5) * CW * 0.9, (random(`rz${i}${k}`) - 0.5) * CH * 0.86, 0.05]} r={0.045} mat={fade(STAR, keep ? 1 : 1 - 0.6 * r, { emissive: STAR, glow: 0.8 })} shadow={false} />)}<Ball at={[-0.3, 0.12, 0.07]} r={0.001 + 0.12 * pop(t, T.same - 0.1 + 0.05 * i)} mat={fade(CLIP, keep ? 1 : lerp(1, 0.35, r), { emissive: CLIP, glow: 1 })} shadow={false} />{keep ? <><Beam a={[-0.3, 0.12, 0.07]} b={[0.45, 0.42, 0.07]} r={0.03} k={r} color={CLIP} /><Ball at={[0.45, 0.42, 0.07]} r={0.1 * r + 0.001} mat={glow(CLIP, 1)} shadow={false} /></> : null}</Board></group>; })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.same) * (1 - ramp(t, T.rare - 1.2, 0.2))} size={39}>մեկ աստղը՝ հազարավոր երգերում</Tag><Tag x={540} y={236} on={pop(t, T.rare - 0.9)} size={42} bg="#FFD3E3">մոտ 1 000 000 անգամ հազվադեպ</Tag><Tag x={870} y={1078} on={1} size={30} bg="#FFF7EE">սխեմա</Tag>
    </>
  );
};
const Catalogue: React.FC<ShotP> = ({ t, T }) => {
  const open = smooth((t - T.knows + 0.2) / 0.8), up = smooth((t - T.song + 0.3) / 0.6), cam = shotAt(t, [{ at: 0, c: [-0.2, 1.08, 0], h: 2.5, yaw: -0.3, pitch: 0.08 }, { at: T.print - 1.4, dur: 3.4, c: [-0.16, 1.06, 0], h: 2.35, yaw: -0.1 }, { at: T.knows, dur: 1.6, c: [0.12, 1.22, 0.2], h: 1.9, yaw: -0.24, pitch: 0.2 }]), fly = smooth((t - T.print - 0.4) / 0.9);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.4} floor={false} bg="#E6D8C6" ambient={0.75} shade={0.85} keyDir={[-3.4, 5, 6]}><RBox at={[0, -0.05, 5.75]} size={[8, 0.1, 16.5]} mat={clay("#B98F6C", { rough: 0.8 })} /><RBox at={[0, 1.8, -0.75]} size={[9, 4, 0.1]} mat={clay("#DCCBB4", { rough: 0.95 })} />
        <RBox at={[0.1, 0.95, -0.35]} size={[1.9, 1.9, 0.62]} r={0.03} mat={clay("#A86B3F", { rough: 0.6 })} />
        {Array.from({ length: 30 }, (_, i) => { const c = i % 6, r = Math.floor(i / 6), me = c === 3 && r === 1, z = me ? 0.42 * open : 0; return <group key={i} position={[0.1 + (c - 2.5) * 0.3, 1.66 - r * 0.35, z]}><RBox at={[0, 0, -0.03]} size={[0.275, 0.31, 0.05]} r={0.012} mat={clay(me ? "#D99A63" : "#C4844F", { rough: 0.55 })} /><Ball at={[0, -0.05, 0.012]} r={0.022} mat={metal("#D2A64C")} /><RBox at={[0, 0.07, -0.002]} size={[0.15, 0.07, 0.01]} r={0.003} mat={clay("#FFF7EE")} shadow={false} />{me && open > 0.02 ? <RBox at={[0, -0.02, -0.24]} size={[0.25, 0.24, 0.4]} r={0.01} mat={clay("#8C5630")} /> : null}</group>; })}
        <Person at={[-1.08, 0, 0.42]} yaw={lerp(0.35, 1.0, smooth((t - T.print - 0.2) / 0.6))} look={{ top: "#7B68C8", hair: "#8A8078", style: "short", logo: false }} pose={{ lean: 0.05, arms: fly < 0.05 ? [{ to: [-0.16, 1.16, 0.3], pole: [-1, -0.6, 0] }, { to: [0.16, 1.16, 0.3], pole: [1, -0.6, 0] }] : [{ swing: 0.05, bend: 0.3 }, { to: [0.22, lerp(1.2, 1.45, clamp01(fly * 2)), 0.32], pole: [1, -0.6, 0] }], head: { pitch: fly < 0.05 ? 0.16 : -0.04, yaw: 0.1 }, face: { smile: t > T.song - 0.3 ? 1 : 0.4, brow: t > T.knows ? 0.7 : 0.1, look: [0.3, fly < 0.05 ? -0.4 : 0.1] } }} />
        {up > 0.02 ? <group position={[0.25, lerp(1.3, 1.72, up), 0.22]} rotation={[-0.12, -0.15, 0]} scale={0.6 + 0.4 * up}><RBox at={[0, 0, 0]} size={[0.62, 0.36, 0.02]} r={0.01} mat={clay("#FFFDF4")} /><Words at={[0, 0.075, 0.014]} h={0.15}>երգ Բ</Words>{t > T.second - 0.3 ? <Words at={[0, -0.08, 0.014]} h={0.17} color="#D93F7C">0:47</Words> : null}</group> : null}
        <PrintCard at={[lerp(-0.96, 0.25, fly), lerp(1.24, 1.44, fly) + 0.35 * Math.sin(Math.PI * fly), lerp(0.8, 0.1, fly)]} s={1.15 * (1 - 0.9 * smooth((fly - 0.75) / 0.25))} rot={[-0.15, 0.3, 0.05 * Math.sin(t * 2)]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.print - 0.7) * (1 - ramp(t, T.knows + 0.2, 0.2))} size={54} bg="#FFD3E3">երգի մատնահետքերը</Tag><Tag x={540} y={236} on={pop(t, T.song - 0.2)} size={50} bg="#FFD43B">որ երգի որ վայրկյանում է</Tag><Tag x={870} y={1078} on={1} size={30} bg="#FFF7EE">սխեմա</Tag>
    </>
  );
};

// ================================================================ votes
const NB = D.board["Բ"][1], NA = D.board["Ա"][1];
const Votes: React.FC<ShotP> = ({ t, T }) => {
  const N = NA + NB, order = Array.from({ length: N }, (_, i) => (i === 3 || i === 11 ? "a" : "b")), at = (i: number) => (i < 4 ? T.hint - 0.4 + i * 0.85 : lerp(T.this1 + 1.0, T.manyH + 1.6, (i - 4) / (N - 5))), slot = (i: number) => order.slice(0, i).filter((q) => q === order[i]).length, clerk = 0.5 + 0.5 * Math.sin(t * 5.2);
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 0.95, 0], h: 2.5, yaw: 0.2, pitch: 0.06 }, { at: T.mt.start, dur: 3, c: [0, 0.72, 0], h: 2.6, yaw: 0.02, pitch: 0.1 }, { at: T.manyH, dur: 3, c: [0.16, 0.8, 0], h: 2.4, yaw: -0.1, pitch: 0.12 }]), cnt = (q: string) => order.filter((o, i) => o === q && t > at(i) + 0.6).length;
  return (
    <>
      <Studio view={cam} at={[0, 0.9, 0]} area={2.4} floor={false} bg="#DCE6F5" ambient={0.78} shade={0.85} keyDir={[-3, 5, 5]}><RBox at={[0, -0.05, 0.1]} size={[3.5, 0.1, 1.15]} r={0.03} mat={clay("#C98F5F", { rough: 0.6 })} /><RBox at={[0, -0.42, 0.62]} size={[3.3, 0.66, 0.06]} mat={clay("#A86B3F", { rough: 0.7 })} /><RBox at={[0, 1.2, -1.75]} size={[10, 6, 0.1]} mat={clay("#DCCBB4", { rough: 0.95 })} /><RBox at={[0, -0.8, 6]} size={[10, 0.1, 17]} mat={clay("#8F6A50", { rough: 0.85 })} />
        <RBox at={[0, 0.72, -1.45]} size={[3.7, 2.5, 0.5]} r={0.03} mat={clay("#A86B3F", { rough: 0.6 })} />{Array.from({ length: 48 }, (_, i) => <group key={i} position={[((i % 8) - 3.5) * 0.44, 1.76 - Math.floor(i / 8) * 0.4, -1.19]}><RBox at={[0, 0, 0]} size={[0.4, 0.35, 0.05]} r={0.012} mat={clay("#C4844F", { rough: 0.55 })} /><RBox at={[0, 0.07, 0.028]} size={[0.2, 0.08, 0.01]} r={0.003} mat={clay("#FFF7EE")} shadow={false} /><Ball at={[0, -0.06, 0.035]} r={0.025} mat={metal("#D2A64C")} /></group>)}
        <Person at={[0.49, -0.76, -0.6]} yaw={-0.06} look={{ top: "#7B68C8", hair: "#8A8078", style: "short", logo: false }} pose={{ lean: 0.08, arms: [{ to: [lerp(-0.2, -0.34, clerk), lerp(0.9, 1.06, clerk), 0.36], pole: [-1, -0.5, 0] }, { to: [lerp(0.2, 0.34, 1 - clerk), lerp(0.9, 1.06, 1 - clerk), 0.36], pole: [1, -0.5, 0] }], head: { yaw: t > T.manyH - 0.3 ? 0.35 : -0.35 + 0.5 * (1 - clerk), pitch: t > T.manyH + 0.8 ? -0.18 : 0.14 }, face: t > T.manyH - 0.2 ? { eyes: 1.25, open: 0.55, brow: 0.9, look: [0.5, 0.3], smile: 0.5 } : { smile: 0.2, brow: -0.1, look: [-0.4, -0.2] } }} />
        <Seg a={[-1.12, 0, 0.0]} b={[-1.05, 0.62, 0.2]} r={0.03} mat={metal()} /><PhoneB at={[-1.0, 0.53, 0.3]} rot={[-0.12, 0.45, 0]} s={3.6} /><group position={[-1.0, 0.53, 0.3]} rotation={[-0.12, 0.45, 0]} scale={3.6}><RBox at={[0, 0, 0.017]} size={[0.112, 0.112, 0.004]} r={0.002} mat={clay("#FFF3F8")} shadow={false} /><mesh position={[0, 0, 0.0205]} material={printMat()}><planeGeometry args={[0.1, 0.1]} /></mesh></group>
        {[["Ա", 0.12], ["Բ", 0.86]].map(([n, x]) => <group key={n as string} position={[x as number, 0, 0]}><RBox at={[0, 0.06, 0]} size={[0.5, 0.12, 0.42]} r={0.03} mat={clay(n === "Բ" ? "#8FD9C5" : "#EFE3CF")} /><Words at={[0, 0.06, 0.215]} h={0.12}>{`երգ ${n}`}</Words></group>)}
        {order.map((q, i) => { const u = clamp01((t - at(i)) / 0.6), e = smooth(u), y = 0.15 + slot(i) * 0.062, x1 = q === "a" ? 0.12 : 0.86; return u <= 0 ? null : <group key={i} position={[lerp(-0.85, x1, e), lerp(0.62, y, e) + 0.85 * Math.sin(Math.PI * e) * (1 - 0.4 * e), lerp(0.42, 0, e)]} rotation={[lerp(0, -Math.PI / 2, e), 0, (1 - e) * 2]}><RBox at={[0, 0, 0]} size={[0.38, 0.3, 0.052]} r={0.014} mat={clay(i % 2 ? "#FF8FB9" : CLIP, { rough: 0.6 })} />{u < 0.9 ? <mesh position={[0, 0, 0.028]} material={printMat()}><planeGeometry args={[0.26, 0.26]} /></mesh> : null}</group>; })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.same2 - 0.2) * (1 - ramp(t, T.hint - 0.3, 0.2))} size={50} bg="#FFD3E3">նույնպիսի մատնահետքեր</Tag><Tag x={540} y={236} on={pop(t, T.hint - 0.1) * (1 - ramp(t, T.manyH - 0.2, 0.2))} size={41}>փորձիր այս երգի այս վայրկյանը</Tag>
      <Tag x={540} y={236} on={pop(t, T.manyH)} size={52} bg="#BFEBDD">երգ Բ, 0:47</Tag><Tag p={[0.12, 0.15 + cnt("a") * 0.062, 0]} view={cam} dy={-60} on={cnt("a") ? 1 : 0} size={46}>{cnt("a")}</Tag><Tag p={[0.86, 0.15 + cnt("b") * 0.062, 0]} view={cam} dy={-60} on={cnt("b") ? 1 : 0} size={52} bg="#FFD43B">{cnt("b")}</Tag><Model />
    </>
  );
};
const Landing: React.FC<ShotP> = ({ t, T }) => {
  const B: V3 = [0, 1.72, -0.3], fly = smooth((t - T.laid + 0.7) / 1.1), ok = pop(t, T.coin - 0.05), cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0], h: 3.0, yaw: 0.2, pitch: 0.05 }, { at: T.laid - 0.6, dur: 1.4, c: [0, 1.34, 0], h: 2.8, yaw: 0 }, { at: T.coin - 0.4, dur: 1.2, c: [0.04, 1.46, 0], h: 2.5, yaw: -0.08, pitch: 0.03 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.6} floor={false} bg="#E6D8C6" ambient={0.78} shade={0.8} keyDir={[-3.4, 5, 6]}><RBox at={[0, -0.05, 5.75]} size={[10, 0.1, 16.5]} mat={clay("#B98F6C", { rough: 0.85 })} /><RBox at={[0, 2, -1.3]} size={[10, 5, 0.1]} mat={clay("#DCCBB4", { rough: 0.95 })} />
        {[-1.95, 1.95].map((x) => <group key={x} position={[x, 0, -0.95]}><RBox at={[0, 1.15, 0]} size={[1.3, 2.3, 0.45]} r={0.03} mat={clay("#A86B3F", { rough: 0.6 })} />{Array.from({ length: 15 }, (_, i) => <group key={i} position={[((i % 3) - 1) * 0.4, 2.02 - Math.floor(i / 3) * 0.43, 0.23]}><RBox at={[0, 0, 0]} size={[0.36, 0.38, 0.05]} r={0.012} mat={clay("#C4844F", { rough: 0.55 })} /><RBox at={[0, 0.08, 0.028]} size={[0.19, 0.08, 0.01]} r={0.003} mat={clay("#FFF7EE")} shadow={false} /><Ball at={[0, -0.06, 0.035]} r={0.025} mat={metal("#D2A64C")} /></group>)}</group>)}
        {[-0.8, 0.8].map((x) => <Seg key={x} a={[x, 0, -0.1]} b={[x * 0.85, 1.0, -0.35]} r={0.03} mat={clay("#C99B6B")} />)}
        <Person at={[-1.34, 0.12 * ok * Math.abs(Math.sin((t - T.coin) * 7)) * (t < T.coin + 1.4 ? 1 : 0), 0.55]} yaw={0.6} look={HERO} pose={{ arms: ok > 0.1 ? [{ to: [-0.3, 1.72, 0.1], pole: [-1, 0, -0.3] }, { to: [0.3, 1.74, 0.1], pole: [1, 0, -0.3] }] : [{ swing: 0.05, bend: 0.3 }, { to: [0.24, lerp(1.45, 1.2, fly), 0.34], pole: [1, -0.6, 0] }], head: { pitch: -0.14, yaw: 0.2 }, face: ok > 0.1 ? { smile: 1.2, open: 0.5, brow: 0.8, eyes: 1.15 } : { smile: 0.3, look: [0.6, lerp(0.7, 0.2, fly)] } }} />
        <Person at={[1.36, 0, 0.5]} yaw={-0.6} look={{ top: "#7B68C8", hair: "#8A8078", style: "short", logo: false }} pose={{ arms: ok > 0.1 ? [{ to: [-0.05, 1.2, 0.3], pole: [-1, -0.6, 0] }, { to: [0.06, 1.2, 0.3], pole: [1, -0.6, 0] }] : [{ to: [-0.12, 0.95, 0.24], pole: [-1, -0.8, 0] }, { swing: 0.03, bend: 0.3 }], head: { pitch: -0.1, yaw: -0.2 }, face: ok > 0.1 ? { smile: 1, brow: 0.6 } : { smile: 0, brow: 0.3, look: [-0.6, 0.3] } }} />
        <Board at={B}><Stars p={D.stars} t={t} r={0.029} /><RBox at={[X(47), -CH / 2 - 0.02, 0.09]} size={[0.02, 0.16, 0.03]} r={0.005} mat={glow(FOUND, 0.8)} /><Film at={[lerp(-1.1, 0, fly), lerp(0.9, 0, fly) * (1 - fly), lerp(0.9, 0, fly)]} ok={ok} />{ok > 0.02 ? <Figure k={0} /> : null}</Board>
        {ok > 0.1 ? Array.from({ length: 22 }, (_, i) => { const u = clamp01((t - T.coin) / 1.5), a = random(`cf${i}`) * 6.28, r = 0.3 + 0.9 * u * random(`cr${i}`); return u >= 1 ? null : <RBox key={i} at={[B[0] + FX + r * Math.cos(a), B[1] + r * Math.sin(a) + 0.4 * u - 0.9 * u * u, 0.1 + 0.4 * u]} rot={[u * 9 + i, u * 7, i]} size={[0.045, 0.03, 0.006]} r={0.002} mat={clay([FOUND, STAR, CLIP][i % 3])} shadow={false} />; }) : null}
      </Studio>
      <Tag x={screenOf([B[0] + X(47), B[1] - CH / 2 - 0.16, B[2] + 0.1], cam).x} y={screenOf([B[0], B[1] - CH / 2 - 0.2, B[2] + 0.1], cam).y + 26} on={t < T.coin - 0.3 ? 1 : 0} size={42} bg="#BFEBDD">0:47</Tag><Tag x={540} y={236} on={ok} size={56} bg="#BFEBDD">համընկավ {D.clip_hit.length}-ը {D.clip_song.length}-ից</Tag><Model />
    </>
  );
};

// ================================================================ the recording and the live tune; a concert
const Live: React.FC<ShotP> = ({ t, T }) => {
  const right = t > T.player - 0.6, r = smooth((t - T.player + 0.6) / 0.7), ok = pop(t, T.rec - 0.1), hop = smooth((t - T.other + 0.3) / 0.9), bad = pop(t, T.notFor - 0.5), sc = 0.56, sad = smooth((t - T.notFor + 0.6) / 0.4), bl: V3 = [-0.78, 1.98, -0.3], br: V3 = [0.78, 1.98, -0.3];
  const cam = shotAt(t, [{ at: 0, c: [-0.42, 1.2, 0], h: 2.45, yaw: 0.18, pitch: 0.03 }, { at: T.lv.start, dur: 3.5, c: [-0.42, 1.22, 0], h: 2.2, yaw: 0.02 }, { at: T.player - 0.6, dur: 1.2, c: [0.02, 1.2, 0], h: 2.62, yaw: -0.05 }, { at: T.notFor - 0.8, dur: 1.4, c: [0.3, 1.32, 0], h: 2.2, yaw: -0.12 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1, 0]} area={2.8} floor={false} bg="#D8E3F0" ambient={0.75} shade={0.8} keyDir={[-3.4, 5, 6]}><RBox at={[0, -0.05, 5.75]} size={[9, 0.1, 16.5]} mat={clay("#C9A882", { rough: 0.85 })} /><RBox at={[0, 1.9, -0.7]} size={[9, 4.4, 0.08]} mat={clay("#A9C4C9", { rough: 0.95 })} /><RBox at={[0, 0.45, -0.65]} size={[9, 0.9, 0.05]} mat={clay("#7C9CA6", { rough: 0.9 })} /><RBox at={[0, 0.92, -0.62]} size={[9, 0.05, 0.08]} mat={clay("#F4F0E6")} />
        <RBox at={[0, 0.008, 0.35]} size={[3.1, 0.016, 1.15]} r={0.007} mat={clay("#B5433E", { rough: 0.95 })} /><RBox at={[0, 0.012, 0.35]} size={[2.85, 0.018, 0.92]} r={0.007} mat={clay("#E8C9A0", { rough: 0.95 })} /><RBox at={[0, 0.016, 0.35]} size={[2.7, 0.02, 0.78]} r={0.007} mat={clay("#A33A3C", { rough: 0.95 })} />
        <Person at={[0.02, 0, 0.5]} yaw={lerp(-0.45, 0.4, r)} look={HERO} pose={{ arms: [sad > 0.4 ? { to: [-0.34, 1.08, 0.22], pole: [-1, -0.8, 0] } : { swing: 0.05, bend: 0.3 }, { to: [0.27, lerp(0.98, 1.14, r) + 0.01 * Math.sin(t * 2), 0.3], pole: [1, -0.5, -0.2] }], head: { yaw: lerp(-0.2, 0.2, r), roll: 0.14 * sad, pitch: -0.04 }, face: sad > 0.3 ? { smile: -0.4, brow: 0.7, look: [0.5, 0.1], eyes: 1.1 } : { smile: ok > 0.3 && r < 0.5 ? 1 : 0.5, brow: 0.2, look: [lerp(-0.5, 0.5, r), 0.2] } }} hands={[null, { i: 1, dir: [0.1, 1, 0.15], up: [0, 0, 1], pose: "flat" }]}><PhoneB at={[0.29, lerp(1.16, 1.32, r) + 0.01 * Math.sin(t * 2), 0.33]} rot={[-0.2, -0.3, -0.05]} s={1.15} ok={ok * (1 - r)} /></Person>
        <Board at={bl} s={sc}><Stars p={D.stars} t={t} r={0.036} />{hop < 0.5 ? <Film at={[0, 0, 0.3 * hop]} ok={ok} s={smooth((t - T.lv.start) / 0.5)} /> : null}</Board>
        <group position={[-0.86, -0.15, 0.1]}><RBox at={[0, 0.62, 0]} size={[0.62, 0.9, 0.4]} r={0.05} mat={clay("#3A3346")} />{[[0, 0.82, 0.16], [0, 0.42, 0.21]].map(([x, y, q], i) => <group key={i} position={[x, y, 0.2]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#1F1B28")}><cylinderGeometry args={[q, q, 0.03, 44]} /></mesh><mesh position={[0, 0, 0.02]} material={gloss("#8C93AB")} scale={[1, 1, 0.5]}><sphereGeometry args={[q * (0.5 + 0.05 * Math.sin(t * 22)), 24, 16]} /></mesh></group>)}<Arcs at={[0.12, 0.7, 0.35]} dir={[0.4, 0.3, 1]} s={0.6 + 0.1 * Math.sin(t * 9)} /></group>
        {r > 0.02 ? <><Board at={br} s={sc * r}><Stars p={D.live_stars} t={t} r={0.036} c="#FFB26B" />{hop > 0.5 ? <><Film at={[0, 0, 0.3 * (1 - hop)]} />{t > T.other + 0.7 ? <Rings p={D.live_hit} c={FOUND} s={1.4} z={0.135} /> : null}</> : null}</Board><group scale={r}><Player at={[0.92, 0, 0.22]} yaw={-0.3} t={t} s={0.9} /></group></> : null}
      </Studio>
      <Tag p={[bl[0], bl[1] + 0.56, bl[2]]} view={cam} on={pop(t, T.rec - 0.2)} size={42} bg="#BFEBDD">ձայնագրությունը</Tag><Tag p={[br[0], br[1] + 0.56, br[2]]} view={cam} on={right ? pop(t, T.player) : 0} size={42} bg="#FFE0C4">կենդանի</Tag>
      <Tag x={540} y={236} on={pop(t, T.lv.start + 0.3) * (1 - ramp(t, T.no - 0.1, 0.2))} size={52}>գիտի՞ այդ երգը</Tag><Tag x={540} y={236} on={pop(t, T.no) * (1 - ramp(t, T.rec - 0.2, 0.2))} size={60} bg="#FFD0D0">ոչ</Tag><Tag x={540} y={236} on={bad} size={52} bg="#FFD0D0">այստեղ՝ միայն {D.live_hit.length}-ը {D.clip_song.length}-ից</Tag><Model />
    </>
  );
};
const Concert: React.FC<ShotP> = ({ t, T }) => {
  const know = pop(t, T.knew - 0.1), rev = smooth((t - T.tape + 0.7) / 0.9), mouth = Math.max(0, Math.sin(t * 7)) * 0.9;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.35, 0], h: 3.6, yaw: -0.16, pitch: 0.04 }, { at: T.concert - 1.5, dur: 4, c: [0, 1.32, 0], h: 3.3, yaw: 0.06 }, { at: T.tape - 0.8, dur: 1.4, c: [0.28, 1.4, 0], h: 2.8, yaw: -0.08, pitch: 0.06 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={3} floor={false} bg="#2A1B3D" light={2.0} ambient={0.62} keyDir={[-2, 5, 6]}><RBox at={[0, 0.2, -0.4]} size={[4.6, 0.4, 2.0]} r={0.02} mat={clay("#7A4B34", { rough: 0.6 })} />
        {Array.from({ length: 22 }, (_, i) => { const x = -2.1 + i * 0.2, slide = i > 12 && i < 20 ? 0.62 * rev * (i < 16.5 ? -1 : 1) * (1 - Math.abs(i - 16.5) / 6) : 0; return <Seg key={i} a={[x + slide, 0.4, -0.95]} b={[x + slide, 3.4, -0.95]} r={0.115} mat={clay(i % 2 ? "#8E2440" : "#A62B4B", { rough: 0.9 })} />; })}
        <Cone at={[-0.25, 0.41, 0]} h={3.0} r={0.75} k={0.8} />
        <Person at={[-0.25, 0.4, 0]} yaw={0.12} look={{ top: "#D6A93A", legs: "#D6A93A", hair: "#3A2318", style: "bob", logo: false, shoes: "#8E2440" }} pose={{ side: 0.05 * Math.sin(t * 3), arms: [{ to: [-0.5, 1.45 + 0.05 * Math.sin(t * 3), 0.12], pole: [-1, -0.4, 0] }, { to: [0.07, 1.3, 0.24], pole: [1, -0.7, 0] }], face: { smile: 0.7, open: mouth, eyes: rev > 0.6 ? 1 : 0.4, look: rev > 0.6 ? [0.9, 0] : [0, 0], blush: 0.8, worry: rev > 0.6 ? 0.8 : 0 } }} hands={[{ i: 0, dir: [-0.6, 0.6, 0.2], up: [0, 0, 1], pose: "open" }, { i: 1, dir: [-0.2, 0.7, 0.4], up: [0, 0, 1], pose: "fist" }]}><Lathe at={[0, 0, 0]} name="sz-dress" pts={[[0, 0.06], [0.33, 0.06], [0.24, 0.5], [0.175, 0.92], [0, 0.94]]} scale={[1, 1, 0.85]} mat={clay("#D6A93A", { rough: 0.5, coat: 0.3 })} /><Seg a={[0.05, 1.3, 0.27]} b={[0.03, 1.42, 0.27]} r={0.018} mat={gloss("#2B2530")} /><Ball at={[0.027, 1.455, 0.27]} r={0.034} mat={metal()} /></Person>
        {/* the tape recorder behind the curtain */}
        <group position={[1.2, 0.4, -0.72]} scale={0.6 + 0.4 * rev}><RBox at={[0, 0.5, 0]} size={[0.92, 0.95, 0.3]} r={0.04} mat={clay("#C9CDD6", { metal: 0.3, rough: 0.4 })} />{[-0.22, 0.22].map((x) => <group key={x} position={[x, 0.65, 0.17]} rotation={[0, 0, -t * 3]}><mesh rotation={[Math.PI / 2, 0, 0]} material={clay("#5A3A2A")}><cylinderGeometry args={[0.19, 0.19, 0.02, 44]} /></mesh>{[0, 1, 2].map((k) => <RBox key={k} at={[0.1 * Math.cos(k * 2.09), 0.1 * Math.sin(k * 2.09), 0.014]} rot={[0, 0, k * 2.09]} size={[0.13, 0.05, 0.008]} r={0.003} mat={metal()} />)}<Ball at={[0, 0, 0.015]} r={0.045} mat={metal()} /></group>)}<RBox at={[0, 0.25, 0.16]} size={[0.6, 0.12, 0.02]} r={0.006} mat={clay("#3A3346")} /></group>
        {rev > 0.5 ? <Arcs at={[0.95, 1.05, -0.4]} dir={[-1, 0.2, 0.6]} s={0.8 + 0.1 * Math.sin(t * 10)} k={smooth((rev - 0.5) * 2)} /> : null}
        <Folk people={Array.from({ length: 15 }, (_, i) => ({ x: -2 + (i % 8) * 0.57 + (i > 7 ? 0.28 : 0), z: i > 7 ? 1.75 : 1.3, y: -0.72, s: 0.95, yaw: Math.PI, id: i }))} hop={(i) => 0.03 * Math.abs(Math.sin(t * 5 + i))} />
        <PhoneB at={[0.36, 1.02, 1.5]} rot={[0.1, Math.PI, 0]} s={1} /><PhoneB at={[-0.95, 1.05, 1.45]} rot={[0, 0.1, 0]} s={1.15} ok={know} />
      </Studio>
      <Tag x={245} y={870} on={know} size={42} bg="#BFEBDD">ճանաչեց</Tag><Tag x={540} y={236} on={pop(t, T.author2) * (1 - ramp(t, T.tape - 0.5, 0.2))} size={48}>ավելի հավանական է…</Tag><Tag x={540} y={236} on={pop(t, T.tape - 0.2)} size={58} bg="#FFD43B">ֆոնոգրամա</Tag><Tag x={870} y={1078} on={1} size={28} bg="#FFF7EE">նկարազարդում</Tag>
    </>
  );
};
const Close: React.FC<ShotP> = ({ t, T }) => {
  const k = clamp01((t - T.remembers + 0.4) / 1.6), cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 3.5, yaw: 0.12, pitch: 0.02 }, { at: T.take.start, dur: 5, c: [0, 1.5, 0], h: 3.25, yaw: -0.05 }]);
  return (
    <Studio view={cam} at={[0, 1, 0]} area={3} floor={false} bg={NIGHT} light={2.1} ambient={0.72} keyColor="#FFE2B8" keyDir={[-2.5, 5, 5]}><RBox at={[0, -0.05, 5.65]} size={[9, 0.1, 16.7]} mat={clay("#3C3F6E", { rough: 0.85 })} />
      <Swarm shadow={false} max={200} pts={Array.from({ length: 200 }, (_, i) => ({ p: [(random(`cx${i}`) - 0.5) * 15, 1.4 + random(`cy${i}`) * 6.4, -7] as V3, r: 0.018 + 0.024 * random(`cz${i}`) }))} mat={glow("#AEB8F2", 0.8)} />
      <group position={[0, 1.98, -0.9]} scale={1.12}><Stars p={D.kept} t={t} r={0.036} /><Figure k={k} c="#FFF3C2" /></group>
      <Person at={[-0.55, 0, 0.35]} yaw={0.5} look={HERO} pose={{ arms: [{ swing: 0.05, bend: 0.2 }, { to: [0.26, 1.2, 0.3], pole: [1, -0.6, 0] }], head: { pitch: -0.3, yaw: 0.1 }, face: { smile: 0.9, look: [0.3, 0.8], blush: 0.6 } }} hands={[null, { i: 1, dir: [0, 1, 0.2], up: [0, 0, 1], pose: "flat" }]}><PhoneB at={[0.27, 1.36, 0.33]} rot={[-0.2, -0.3, 0]} ok={1} /></Person>
      <group position={[0.62, 0, 0.3]}><Telescope at={[0, 0, 0]} aim={2.3} /></group>
    </Studio>
  );
};

const HOOK = "Ամեն երգ|աստղային երկինք է", CLOSE = "Շազամը հիշում է|աստղերի դասավորությունը";
const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = T.end + 0.6;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.pic.start - 0.05, Picture], [T.st.start - 0.05, StarsShot], [T.nz.start - 0.05, Noise], [T.se.start - 0.05, Search], [T.but - 0.15, Library], [T.pr.start - 0.05, Pairs], [T.same - 0.2, Rare], [T.print - 1.4, Catalogue], [T.mt.start - 0.05, Votes], [T.laid - 0.9, Landing], [T.lv.start - 0.1, Live], [T.concert - 1.4, Concert], [T.take.start - 0.08, Close], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.14)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1], back = shot === plan.length - 1, veil = back ? ramp(t, end + 0.3, 0.4) : shot === 0 ? 1 - ramp(t, T.noisy - 0.5, 0.35) : shot === plan.length - 2 ? ramp(t, T.remembers - 0.4, 0.4) * (1 - ramp(t, end, 0.25)) : 0;
  return (
    <>
      <Sh t={back ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {veil > 0.01 ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 470, background: "linear-gradient(180deg, #FFF7EE 0px, #FFF7EEF2 330px, #FFF7EE00 470px)", opacity: veil }} /> : null}
      {shot === 0 ? <Title text={HOOK} on={1 - ramp(t, T.noisy - 0.5, 0.35)} size={86} /> : null}
      {shot === plan.length - 2 ? <Title text={CLOSE} on={ramp(t, T.remembers - 0.4, 0.4) * (1 - ramp(t, end, 0.25))} size={68} /> : null}
      {back ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={86} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.finds, name: "ding" }, { t: T.draw, name: "whoosh" }, { t: T.only + 0.2, name: "pluck1" }, { t: T.away, name: "swish" }, { t: T.cups + 0.1, name: "tick" }, { t: T.erase - 0.7, name: "pop" }, { t: T.fit, name: "chime" }, { t: T.but, name: "whoosh" }, { t: T.f1, name: "pluck1" }, { t: T.f2, name: "pluck2" }, { t: T.dt, name: "pluck3" },
    { t: T.knows, name: "swish" }, { t: T.coin, name: "chime" }, { t: T.notFor - 0.4, name: "thud" }, { t: T.tape - 0.4, name: "whoosh" }, { t: T.remembers, name: "tick" },
  ];
};
export const SHAZAM: StudioDef = { id: "Shazam3D", short: "shazam", raw: RAW, Scene: withFont(Scene), cues, ownTitle: ["hook", "picture", "stars", "noise", "search", "pairs", "match", "live", "takeaway"] };
