// waiting: why the same eight minutes feel long or short (03_shorts/waiting: script, PLAN.md with the facts). 3D studio (DECISIONS #77); replaces the Manim v4.
//   hook      a man has waited so long at the baggage belt that his beard rides away on it; along the beard to a friend who has just walked in; eight minutes as
//             eight cases; who knows the trick: an airport, a park, a shop
//   houston   the story, tagged "they tell": bearded passengers, a tower of complaints; 1 minute walked + 7 stood; the airport director pulls the corridor out like an
//             accordion, six times as long; 6 + 2; both rows are eight cases; the complaints clerk is out of work
//   honest    the story goes from ear to ear and the beard in it grows; an archive with airports and a calendar full of question marks; behind the board: science
//   empty     a waiting room: with a book and without; the clock sags like dough; "I waited THIS long"
//   rules     a bus stop without a time; cars behind a flock of sheep; one who pushes in; alone and with friends (time flies)
//   disney_*  a park of our own (no logos, no real characters): 60 minutes on the sign, a train of six ten-minute wagons, four of them really waited; a silent
//             ringmaster; joy; the line that winds out of sight; a dragon and a game with hammers on the way
//   takeaway  clock and beard; the beard as a skipping rope; "2 minutes left" and the beard rolls up
// One measure for the whole Short: the grey BEARD = how long the wait feels (never a number, tagged as a scheme). Pink = a minute one stands and waits, green = a
// minute one walks or is busy, yellow signs = what tells the time. The minutes are true to the script: 1 + 7 = 6 + 2 = 8, the corridor is drawn 6 times as long, 4 of 6 wagons are 2/3.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, gloss, joints, metal, screenOf, shotAt, walk } from "./studio";
import type { Face, StudioProps, ToyLook, ToyPose } from "./studio";
import { Painting } from "./props3";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { BLUE, EYE, aimEyes, cap, faceFor, headOf } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Copies, Folk } from "./parts/folk";
import type { Body } from "./parts/folk";
import { Stamp } from "./parts/labels";
import { BX, Built, CY, SP, build, once, painted } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Page, Words, withFont } from "./parts/paint";
import { Airplane, Clouds } from "./parts/plane";
import { crown, trunk } from "./parts/rail";
import { Chair, Clock, CoatFront, CoatSkirt, Glasses } from "./parts/things";
import { Cuff, Hand, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Ararat, Car, Sky, Street } from "./parts/winter";
import RAW from "../data/waiting.json";

const STAND = "#EE4F8B", GO = "#3DB46D", SIGN = "#FFD02E", NONE = "#C6CFDA", STANDL = "#FBC9DB", GOL = "#BFE8CB";
const INK = "#2E2933", GREY = "#F1ECE6", GREYD = "#A79D9B";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.sin((Math.PI * (t - a)) / d) : 0);
const lab = (t: number, a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.2));
const frac = (x: number) => ((x % 1) + 1) % 1;

const times = (S: Timeline) => ({
  long: S.at("hook", "երկար"), short: S.at("hook", "կարճ"), dep: S.at("hook", "Կախված"), many: S.at("hook", "քանի"), stand: S.at("hook", "կանգնած"), know: S.at("hook", "Ու"), air: S.at("hook", "օդանավակայաններում"), park: S.at("hook", "Դիսնեյում"), shop: S.at("hook", "ամեն"),
  hou: S.beat("houston"), town: S.at("houston", "Հյուսթոնի"), pass: S.at("houston", "ուղևորները"), compl: S.at("houston", "բողոքում"), from: S.at("houston", "Ինքնաթիռից"), walked: S.at("houston", "քայլում"), one: S.at("houston", "մեկ"), then: S.at("houston", "հետո"), seven: S.at("houston", "յոթ"), wait7: S.at("houston", "սպասում։"), port: S.at("houston", "Օդանավակայանն"), faster: S.at("houston", "արագ"), not: S.at("houston", "չդարձրեց"),
  it: S.at("houston", "Այն"), six: S.at("houston", "վեց"), longer: S.at("houston", "երկար", 1), made: S.at("houston", "քայլեցրեց"), andS: S.at("houston", "և"), two: S.at("houston", "երկու"), total: S.at("houston", "Ընդհանուր"), same: S.at("houston", "նույնն"), but: S.at("houston", "բայց"), compl2: S.at("houston", "բողոքները"), stop: S.at("houston", "դադարեցին"),
  hon: S.beat("honest"), every: S.at("honest", "ամենուր"), but2: S.at("honest", "բայց"), confirm: S.at("honest", "հաստատել"), which: S.at("honest", "որ"), when: S.at("honest", "երբ"), still: S.at("honest", "Սակայն"), behind: S.at("honest", "հետևում"), well: S.at("honest", "լավ"),
  emp: S.beat("empty"), busy: S.at("empty", "զբաղված"), idle: S.at("empty", "դատարկը"), nothing: S.at("empty", "Երբ"), clock: S.at("empty", "ժամացույցի"), minute: S.at("empty", "րոպե"), stretch: S.at("empty", "ձգվում"), studies: S.at("empty", "Հետազոտություններում"), over: S.at("empty", "գերագնահատում"), howMuch: S.at("empty", "որքան"),
  rul: S.beat("rules"), unk: S.at("rules", "անորոշ"), known: S.at("rules", "հայտնի"), unexp: S.at("rules", "Չբացատրված"), exp: S.at("rules", "բացատրվածը"), unf: S.at("rules", "Անարդար"), cut: S.at("rules", "մեկը"), ahead: S.at("rules", "առաջ"), cutL: S.at("rules", "ավելի", 2), alone: S.at("rules", "Իսկ"), aloneW: S.at("rules", "մենակ"), friends: S.at("rules", "քան", 2),
  dis: S.beat("disney_posted"), written: S.at("disney_posted", "գրված"), fans: S.at("disney_posted", "Երկրպագուների"), data: S.at("disney_posted", "տվյալներով"), really: S.at("disney_posted", "իրականում"), shown: S.at("disney_posted", "ցուցադրվածի"), twoT: S.at("disney_posted", "երկու"), why: S.at("disney_posted", "Թե"), notSay: S.at("disney_posted", "չի"), but3: S.at("disney_posted", "բայց"), out: S.at("disney_posted", "հերթից"), glad: S.at("disney_posted", "ուրախ"), quick: S.at("disney_posted", "արագ"),
  que: S.beat("disney_queue"), winds: S.at("disney_queue", "ոլորվում"), unseen: S.at("disney_queue", "չտեսնես"), whole: S.at("disney_queue", "ամբողջ"), deco: S.at("disney_queue", "և"), games: S.at("disney_queue", "խաղերով"), busy2: S.at("disney_queue", "զբաղված"),
  take: S.beat("takeaway"), clock2: S.at("takeaway", "ժամացույցն"), feel: S.at("takeaway", "զգացողությունը"), next: S.at("takeaway", "Հաջորդ"), fill: S.at("takeaway", "զբաղեցրու"), learn: S.at("takeaway", "և"), left: S.at("takeaway", "որքան"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ people
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" }; // no `tee`: the white beard gets lost on a white shirt (Aik, 2026-12-28)
const PAL: ToyLook = { top: "#F28C38", legs: "#3F4E7A", hair: "#8A4B2A", style: "bob", logo: false };
const OLD: ToyLook = { top: "#8A6FC2", legs: "#5A5166", hair: "#B9B2AE", style: "short", logo: false, shoes: "#6B4A3A" };
const BIZ: ToyLook = { top: "#4F74B5", legs: "#2E3654", hair: "#2C2430", style: "short", logo: false, shoes: "#3A2E33" };
const MOM: ToyLook = { top: "#D8574A", legs: "#4A3B52", hair: "#33242A", style: "bun", logo: false };
const TAN: ToyLook = { top: "#E2B33C", legs: "#5B4A3E", hair: "#1F1A20", style: "curly", logo: false, skin: "#C98F66", shoes: "#F4EFE6" };
const KID: ToyLook = { top: "#F2C230", legs: "#3F6FB0", hair: "#B98A4E", style: "short", logo: false, shoes: "#D8574A" };
const BOSS: ToyLook = { top: "#333F6E", legs: "#262C4C", hair: "#2C2430", style: "short", logo: false, shoes: "#1F1B28" };
const RING: ToyLook = { top: "#C73A49", legs: "#2B2740", hair: "#6B3A2E", style: "short", logo: false, shoes: "#1F1B28" };
// an open laughing mouth (a half moon with teeth and tongue): the kit's round one reads as shock. A face with smile 1 and open > 0 gets it by itself.
const laughGeo = () => once("wt-laugh", () => {
  const top = (x: number) => 0.012 - 0.022 * (1 - (x / 0.062) ** 2), X = Array.from({ length: 25 }, (_, i) => -0.06 + 0.005 * i), low = (x: number, d: number, w: number) => top(x) - d * Math.sqrt(Math.max(0, 1 - (x / w) ** 2));
  const area = (lo: (x: number) => number, hi: (x: number) => number, xs: number[], z: number, h: number) => new THREE.ExtrudeGeometry(new THREE.Shape([...xs.map((x) => new THREE.Vector2(x, hi(x))), ...[...xs].reverse().map((x) => new THREE.Vector2(x, lo(x)))]), { depth: h, bevelEnabled: false }).translate(0, 0, z);
  const g = build("wt-laughG", () => [{ g: area((x) => low(x, 0.062, 0.0605), top, X, -0.012, 0.014), c: "#7A2230" }, { g: area((x) => top(x) - 0.0135, top, X.filter((x) => Math.abs(x) < 0.051), 0.0, 0.004), c: "#FFFFFF" }, { g: area((x) => low(x, 0.058, 0.052), (x) => low(x, 0.058, 0.052) + 0.02 * Math.sqrt(Math.max(0, 1 - (x / 0.036) ** 2)), X.filter((x) => Math.abs(x) < 0.036), 0.0, 0.004), c: "#EF7F92" }]);
  const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) - 2.5 * P.getX(i) ** 2);
  return g;
});
const Laugh: React.FC<{ k: number }> = ({ k }) => <group position={sk(0, -0.42, 0.2045)} rotation={[0.42, 0, 0]} scale={[lerp(0.86, 1, k), lerp(0.35, 1, k), 1]}><mesh geometry={laughGeo()} material={painted(0.5)} /></group>;
// the eyes of parts/eyes.tsx for sleepy looks: there the white highlight pokes through a half-closed lid, here it slides down under its edge
const Eyes2: React.FC<EyesP & { skin?: string }> = ({ yaw = 0, pitch = 0, open = 1, skin = "#F7CBA6", each = [1, 1] }) => {
  const R = EYE.r, lid = clay(skin, { rough: 0.55 });
  return <>{[-1, 1].map((s) => { const o = clamp01(open * each[s < 0 ? 0 : 1]), edge = lerp(-0.72, 0.76, o), el = Math.min(0.34, edge - 0.2 - pitch); return (
    <group key={s} position={[s * EYE.x, EYE.y, EYE.z]}>
      <Ball at={[0, 0, 0]} r={R} mat={gloss("#FFFFFF", { rough: 0.18, coat: 1, env: 0.7 })} />
      <group rotation={[-pitch, yaw, 0, "YXZ"]}><mesh geometry={cap(R * 1.012, 0.52)} material={gloss("#1B2A44", { rough: 0.15, coat: 1 })} /><mesh geometry={cap(R * 1.02, 0.465)} material={gloss(BLUE, { rough: 0.15, coat: 1, emissive: BLUE, glow: 0.12 })} /><mesh geometry={cap(R * 1.028, 0.255)} material={gloss("#14111A", { rough: 0.08, coat: 1 })} />
        {o > 0.25 ? <Ball at={[0.017, R * Math.sin(el), R * 0.965 * Math.cos(el)]} r={0.0085} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} shadow={false} /> : null}</group>
      <group rotation={[-edge, 0, 0]}><mesh geometry={once("wt-lidU", () => new THREE.SphereGeometry(EYE.r * 1.09, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} material={lid} castShadow /><mesh rotation={[Math.PI / 2, 0, 0]} geometry={once("wt-lash", () => new THREE.TorusGeometry(EYE.r * 1.088, 0.0034, 10, 60, 2.3).rotateZ((Math.PI - 2.3) / 2))} material={gloss("#2B2530")} /></group>
      <group rotation={[0.86, 0, 0]}><mesh geometry={once("wt-lidL", () => new THREE.SphereGeometry(EYE.r * 1.08, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2))} material={lid} /></group>
    </group>
  ); })}</>;
};
type HandSpec = { i: 0 | 1; dir?: V3; up?: V3; pose?: HandPose };
type ManP = { at?: V3; yaw?: number; scale?: number; look?: ToyLook; pose?: ToyPose; eyes?: EyesP; small?: boolean; hands?: HandSpec[]; jaw?: number; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
// every arm ends in a real hand: without a spec it goes on in the forearm's direction
const Man: React.FC<ManP> = ({ look = HERO, pose: pose0 = {}, eyes, small, hands = [], jaw = 0, onHead, children, ...p }) => {
  const fc = pose0.face, ha = fc?.smile === 1 ? fc.open ?? 0 : 0, pose: ToyPose = ha > 0.03 ? { ...pose0, face: { ...fc, open: 0 } } : pose0;
  const w = wrists(pose, [0, 0, 0], 0), head = <>{ha > 0.03 ? <Laugh k={clamp01(ha)} /> : null}{jaw > 0.01 ? <Jaw k={jaw} /> : null}{onHead}</>;
  const kids = <>{([0, 1] as const).map((i) => { const h = hands.find((q) => q.i === i), d = h?.dir ?? w[i].d, s = i ? 1 : -1; return <group key={i}><Hand at={w[i].c} q={aimHand(d, h?.up ?? (Math.abs(d[1]) > 0.6 ? [s, 0, 0.25] : [0.15 * s, 1, 0]))} th={i ? -1 : 1} pose={h?.pose ?? "open"} /><Cuff at={w[i].e} dir={w[i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>; })}{children}</>;
  return small ? <Toy look={look} pose={pose} onHead={head} {...p}>{kids}</Toy> : <Toy look={look} pose={{ ...pose, face: faceFor(pose.face) }} onHead={<><Eyes2 skin={look.skin} {...eyes} />{head}</>} {...p}>{kids}</Toy>;
};
const see = (at: V3, yaw: number, pose: ToyPose, p: V3, o: EyesP = {}, scale = 1): EyesP => ({ ...aimEyes(headOf(at, yaw, pose, scale), p), ...o });
const BORED: Face = { smile: -0.5, worry: 0.5, brow: -0.2, blush: 0.2 }, CROSS: Face = { smile: -0.9, worry: -1.15, brow: -0.3, blush: 0.8 }, GLAD: Face = { smile: 1, brow: 0.5, blush: 0.6 }, WOW: Face = { open: 0.7, brow: 1, blush: 0.4 };
const HANG = { swing: 0.06, out: 0.16, bend: 0.25 };
const tap = (t: number, f = 5): [{ p: V3 }, { p: V3; pitch: number }] => [{ p: [-0.1, 0, 0] }, { p: [0.12, 0, 0.05], pitch: -0.32 * Math.max(0, Math.sin(t * f)) }];

// ================================================================ the beard: how long the wait feels
// the part on the face: a grooved shell from ear to ear under the mouth, and a moustache; k 0..1 grows out of the skin
const jawGeo = () => once("wt-jaw", () => {
  const N = 72, M = 18, pos: number[] = [], col: number[] = [], idx: number[] = [], A = new THREE.Color(GREY), B = new THREE.Color(GREYD), c = new THREE.Color();
  const top = (a: number) => { const x = Math.abs(a); return x < 0.3 ? -0.68 : x < 0.62 ? lerp(-0.68, -0.34, smooth((x - 0.3) / 0.32)) : lerp(-0.34, 0.16, smooth((x - 0.62) / 0.95)); };
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const az = lerp(-1.62, 1.62, i / N), v = j / M, el = lerp(top(az), -1.45, v), g = Math.cos(az * 26 + 3 * v), th = 0.004 + 0.05 * Math.pow(smooth(v / 0.4), 0.7) * (1 - 0.45 * Math.abs(az) / 1.62) * (1 + 0.16 * g), r = 0.2 + th;
    pos.push(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r * 1.05, Math.cos(az) * Math.cos(el) * r * 0.99);
    c.copy(B).lerp(A, clamp01(0.62 + 0.45 * g)); col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, d = a + N + 1, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const hairMat = () => once("wt-hair", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.85, envMapIntensity: 0.45, side: THREE.DoubleSide }));
const sk = (az: number, el: number, r: number): V3 => [Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r * 1.05, Math.cos(az) * Math.cos(el) * r];
const Jaw: React.FC<{ k: number }> = ({ k }) => {
  const s = lerp(0.8, 1, smooth(k)), m = clay(GREY, { rough: 0.85 });
  return <group scale={s}><mesh geometry={jawGeo()} material={hairMat()} castShadow receiveShadow />{[-1, 1].map((q) => <group key={q}><Seg a={sk(q * 0.05, -0.27, 0.214)} b={sk(q * 0.3, -0.31, 0.216)} r={0.021} r2={0.019} mat={m} /><Seg a={sk(q * 0.3, -0.31, 0.216)} b={sk(q * 0.52, -0.42, 0.214)} r={0.019} r2={0.008} mat={m} /></group>)}</group>;
};
// the hanging part: a flat grooved ribbon along `pts` (world), `L` metres of it, thin at its end. One geometry per beard, rewritten for every frame.
const NS = 90, NR = 28;
const Beard: React.FC<{ pts: V3[]; L: number; w?: number; side?: V3; t?: number }> = ({ pts, L, w = 0.128, side = [1, 0, 0], t = 0 }) => {
  const g = useMemo(() => {
    const x = new THREE.BufferGeometry(), n = (NS + 1) * (NR + 1), idx: number[] = [];
    x.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); x.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + 1, c = a + NR + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    x.setIndex(idx); return x;
  }, []);
  if (L < 0.03) return null;
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), total = curve.getLength(), l = Math.min(L, total * 0.998);
  const S = new THREE.Vector3(...side), P = g.attributes.position as THREE.BufferAttribute, C = g.attributes.color as THREE.BufferAttribute, A = new THREE.Color(GREY), B = new THREE.Color(GREYD), c = new THREE.Color();
  for (let i = 0; i <= NS; i++) {
    const s = (l * i) / NS, u = s / total, p = curve.getPointAt(u), q = curve.getTangentAt(u);
    S.addScaledVector(q, -S.dot(q)).normalize();
    const n = new THREE.Vector3().crossVectors(q, S).normalize(), tip = Math.pow(clamp01((l - s) / Math.min(0.5, l * 0.75)), 0.62), body = lerp(1.05, 0.66, smooth((s - 0.12) / 0.9)), rx = Math.max(0.0015, w * body * tip), ry = Math.max(0.0015, lerp(0.062, 0.042, smooth(s / 0.6)) * Math.pow(tip, 0.8));
    p.addScaledVector(S, 0.016 * Math.sin(s * 8 + t * 1.4) * smooth(s / 0.4) * tip);
    for (let j = 0; j <= NR; j++) {
      const a = (j / NR) * Math.PI * 2, k = Math.cos(a * 9 + 1.5 * Math.sin(s * 6)), f = 1 + 0.13 * k, v = p.clone().addScaledVector(S, Math.cos(a) * rx * f).addScaledVector(n, Math.sin(a) * ry * f);
      P.setXYZ(i * (NR + 1) + j, v.x, v.y, v.z);
      c.copy(B).lerp(A, clamp01(0.62 + 0.45 * k)); C.setXYZ(i * (NR + 1) + j, c.r, c.g, c.b);
    }
  }
  P.needsUpdate = true; C.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  return <mesh geometry={g} material={hairMat()} castShadow receiveShadow frustumCulled={false} />;
};
// where the beard starts and how it falls: from the chin over the chest, then through `then` (person's own frame) or down to the floor and along it
const fall = (at: V3, yaw: number, pose: ToyPose, then?: V3[], scale = 1): V3[] => {
  const M = headOf([0, 0, 0], 0, pose), J = joints(pose), h = (x: number, y: number, z: number): V3 => new THREE.Vector3(x, y, z).applyMatrix4(M).toArray() as V3, c = (y: number, z: number): V3 => J.T(0, y, z).toArray() as V3, H = J.hipY;
  const own: V3[] = [h(0, -0.1, 0.09), h(0, -0.2, 0.125), c(0.36, 0.205), c(0.18, 0.205), ...(then ?? [[0, H - 0.1, 0.2 + 0.4 * (pose.lean ?? 0)], [0, 0.42, 0.2], [0.01, 0.14, 0.225], [0.03, 0.05, 0.34], [0.12, 0.045, 0.52], [0.34, 0.045, 0.6], [0.6, 0.045, 0.5], [0.9, 0.045, 0.62], [1.4, 0.045, 0.56]] as V3[])];
  const Y = new THREE.Vector3(0, 1, 0);
  return own.map((p) => new THREE.Vector3(...p).multiplyScalar(scale).applyAxisAngle(Y, yaw).add(new THREE.Vector3(...at)).toArray() as V3);
};
// a person with a beard of L metres
const Waiter: React.FC<ManP & { L: number; t: number; then?: V3[]; path?: V3[] }> = ({ L, t, then, path, at = [0, 0, 0], yaw = 0, scale = 1, pose = {}, ...p }) => (
  <>
    <Man at={at} yaw={yaw} scale={scale} pose={pose} jaw={clamp01(L / 0.14)} {...p} />
    {L > 0.05 ? <Beard pts={path ?? fall(at, yaw, pose, then, scale)} L={L} t={t} w={0.128 * scale} side={[Math.cos(yaw), 0, -Math.sin(yaw)]} /> : null}
  </>
);

// ================================================================ small props
const Panel: React.FC<{ at: V3; w: number; h: number; text: string; th?: number; bg?: string; ink?: string; yaw?: number; frame?: string }> = ({ at, w, h, text, th, bg = SIGN, ink = INK, yaw = 0, frame = "#3B3642" }) => (
  <group position={at} rotation={[0, yaw, 0]}><RBox at={[0, 0, -0.03]} size={[w + 0.07, h + 0.07, 0.07]} r={0.03} mat={clay(frame, { rough: 0.5 })} /><RBox at={[0, 0, 0]} size={[w, h, 0.04]} r={0.018} mat={clay(bg, { rough: 0.5, emissive: bg, glow: 0.12 })} /><Words at={[0, 0, 0.0225]} h={th ?? h * 0.8} max={w * 1.5} color={ink}>{text}</Words></group>
);
// a case that stands for one minute, 0.42 x 0.62 m; its number on a round sticker
const caseGeo = (c: string) => build(`wt-case-${c}`, () => {
  const d = "#" + new THREE.Color(c).lerp(new THREE.Color("#2B2733"), 0.3).getHexString(), o: Part[] = [{ g: BX(0.42, 0.55, 0.21, 0.06), c, at: [0, 0.345, 0] }, { g: BX(0.426, 0.556, 0.014, 0.006), c: "#3B3642", at: [0, 0.345, 0] }, { g: BX(0.15, 0.022, 0.03, 0.01), c: "#3B3642", at: [0, 0.665, 0] }];
  for (const x of [-0.16, 0.16]) o.push({ g: BX(0.03, 0.46, 0.02, 0.009), c: d, at: [x, 0.345, 0.106] });
  for (const x of [-0.07, 0.07]) o.push({ g: BX(0.022, 0.06, 0.022), c: "#3B3642", at: [x, 0.64, 0] });
  for (const x of [-0.15, 0.15]) for (const z of [-0.06, 0.06]) o.push({ g: CY(0.034, 0.03, 16), c: "#3B3642", at: [x, 0.036, z], rot: [0, 0, Math.PI / 2] });
  return o;
});
const Case: React.FC<{ at: V3; c: string; n?: number | string; s?: number; yaw?: number; roll?: number }> = ({ at, c, n, s = 1, yaw = 0, roll = 0 }) => (
  <group position={at} rotation={[0, yaw, roll]} scale={s}>
    <Built g={caseGeo(c)} mat={painted(0.35, { coat: 0.5, env: 0.8 })} />
    {n === undefined ? null : <><mesh position={[0, 0.355, 0.11]} rotation={[Math.PI / 2, 0, 0]} material={clay("#FFFFFF", { rough: 0.6 })}><cylinderGeometry args={[0.115, 0.115, 0.012, 36]} /></mesh><Words at={[0, 0.355, 0.1185]} h={0.23} max={0.3}>{String(n)}</Words></>}
  </group>
);
const MS = 0.64, MP = 0.31; // the minute cases on the belt: their size and spacing
// eight minutes in a row; `col(i)` its colour, `flip(i)` 0..1: it hops and turns round while it takes the colour
const Minutes: React.FC<{ at: V3; col: (i: number) => string; flip?: (i: number) => number; shift?: number; num?: boolean; s?: number }> = ({ at, col, flip = () => 1, shift = 0, num = true, s = 1 }) => (
  <group position={at} scale={s}>{Array.from({ length: 8 }, (_, i) => { const f = clamp01(flip(i)), on = f > 0 && f < 1; return <Case key={i} at={[(i - 3.5) * MP + shift, on ? 0.17 * Math.sin(Math.PI * f) : 0, 0]} yaw={on ? smooth(f) * Math.PI * 2 : 0} c={col(i)} n={num ? i + 1 : undefined} s={MS} />; })}</group>
);
const Bird: React.FC<{ at: V3; t: number; awake?: number; yaw?: number }> = ({ at, t, awake = 0, yaw = 0 }) => (
  <group position={at} rotation={[0, yaw, 0]}>
    <Built g={build("wt-bird", () => [{ g: SP(1), c: "#8E97AD", at: [0, 0.075, -0.02], s: [0.075, 0.07, 0.11] }, { g: SP(1), c: "#6F7894", at: [0.055, 0.08, -0.05], s: [0.026, 0.05, 0.09] }, { g: SP(1), c: "#6F7894", at: [-0.055, 0.08, -0.05], s: [0.026, 0.05, 0.09] }, { g: BX(0.07, 0.016, 0.12, 0.006), c: "#5C6480", at: [0, 0.075, -0.15], rot: [0.25, 0, 0] }, { g: SP(1), c: "#7FA79A", at: [0, 0.115, 0.05], s: [0.05, 0.05, 0.045] }])} />
    <group position={[0, 0.145, 0.065]} rotation={[0.35 * (1 - awake), awake * 0.7 * Math.sin(t * 5), 0]}><Ball at={[0, 0.02, 0]} r={0.05} mat={clay("#8E97AD")} /><Seg a={[0, 0.015, 0.045]} b={[0, 0.006, 0.08]} r={0.013} r2={0.004} mat={clay("#F2A541")} />{[-1, 1].map((s) => awake > 0.4 ? <Ball key={s} at={[s * 0.026, 0.034, 0.036]} r={0.012} mat={gloss("#2B2530")} shadow={false} /> : <Seg key={s} a={[s * 0.02, 0.032, 0.044]} b={[s * 0.038, 0.031, 0.033]} r={0.004} mat={gloss("#2B2530")} shadow={false} />)}</group>
  </group>
);
const Cup: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="wt-cup" pts={[[0, 0], [0.034, 0], [0.044, 0.12], [0, 0.12]]} mat={clay("#FFFFFF", { rough: 0.6 })} /><Lathe at={[0, 0.03, 0]} name="wt-band" pts={[[0.0375, 0], [0.041, 0], [0.0455, 0.055], [0.0415, 0.055]]} mat={clay("#B9804F")} /><Lathe at={[0, 0.115, 0]} name="wt-lid" pts={[[0, 0], [0.048, 0], [0.048, 0.012], [0.04, 0.022], [0, 0.022]]} mat={clay("#3B3642")} /></group>;
const Cap: React.FC<{ c?: string }> = ({ c = "#2A3358" }) => <group><mesh position={[0, 0.115, -0.012]} geometry={once("wt-capG", () => new THREE.SphereGeometry(0.218, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.62, 1))} material={clay(c)} castShadow /><RBox at={[0, 0.115, 0.2]} size={[0.24, 0.018, 0.14]} r={0.008} rot={[0.2, 0, 0]} mat={clay("#1D2238")} /><Ball at={[0, 0.17, 0.195]} r={[0.03, 0.03, 0.012]} mat={gloss("#F2C230")} /></group>;
const Tie: React.FC<{ c?: string }> = ({ c = "#D7263D" }) => <><RBox at={[0, 0.36, 0.122]} size={[0.12, 0.2, 0.03]} r={0.012} mat={clay("#FFFFFF")} /><RBox at={[0, 0.33, 0.142]} size={[0.04, 0.22, 0.014]} r={0.006} mat={clay(c)} /><Ball at={[0, 0.445, 0.142]} r={[0.026, 0.02, 0.014]} mat={clay(c)} /></>;
const Tash: React.FC<{ c?: string }> = ({ c = "#2C2430" }) => <>{[-1, 1].map((q) => <group key={q}><Seg a={sk(q * 0.04, -0.26, 0.21)} b={sk(q * 0.34, -0.3, 0.212)} r={0.019} r2={0.013} mat={clay(c)} /><Seg a={sk(q * 0.34, -0.3, 0.212)} b={sk(q * 0.5, -0.2, 0.216)} r={0.013} r2={0.005} mat={clay(c)} /></group>)}</>;
const Watch: React.FC<{ pose: ToyPose; i?: 0 | 1; t: number }> = ({ pose, i = 1, t }) => {
  const w = wrists(pose, [0, 0, 0], 0)[i], q = aimHand(w.d, [0, 0.55, 1]), p: V3 = [w.e[0] - w.d[0] * 0.035, w.e[1] - w.d[1] * 0.035, w.e[2] - w.d[2] * 0.035];
  return <group position={p} quaternion={q}><mesh material={clay("#3B3642")} castShadow><torusGeometry args={[0.05, 0.011, 10, 30]} /></mesh><group position={[0, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(SIGN)} castShadow><cylinderGeometry args={[0.046, 0.046, 0.018, 32]} /></mesh><mesh position={[0, 0, 0.01]} material={clay("#FFFFFF")}><circleGeometry args={[0.037, 32]} /></mesh><Seg a={[0, 0, 0.013]} b={[0.026 * Math.sin(t), 0.026 * Math.cos(t), 0.013]} r={0.003} mat={clay(INK)} shadow={false} /><Seg a={[0, 0, 0.013]} b={[0.016, 0.01, 0.013]} r={0.003} mat={clay(INK)} shadow={false} /></group></group>;
};

// ================================================================ the airport
const FLOORT = ["#9CB3C9", "#93ABC2"];
const tilesGeo = (key: string, w: number, d: number, s: number, tone: string[]) => build(`wt-fl-${key}`, () => { const o: Part[] = [{ g: BX(w, 0.05, d), c: tone[1], at: [0, -0.032, 0] }], nx = Math.round(w / s), nz = Math.round(d / s); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) o.push({ g: BX(s - 0.012, 0.02, s - 0.012), c: tone[(i + j) % 2], at: [(i - nx / 2 + 0.5) * s, -0.01, (j - nz / 2 + 0.5) * s] }); return o; });
const HZ = -2.9; // the window wall
const hallGeo = () => build("wt-hall", () => {
  const o: Part[] = [{ g: BX(18, 1.0, 0.2), c: "#5F86B5", at: [0, 0.5, HZ] }, { g: BX(18, 0.1, 0.32, 0.03), c: "#F4F7FA", at: [0, 1.02, HZ + 0.03] }, { g: BX(18, 0.12, 0.26), c: "#4A6D99", at: [0, 0.06, HZ + 0.02] }, { g: BX(18, 1.7, 0.2), c: "#DCE9F2", at: [0, 4.75, HZ] }, { g: BX(18, 0.16, 0.3, 0.03), c: "#F4F7FA", at: [0, 3.92, HZ + 0.03] }];
  for (let i = -6; i <= 6; i++) o.push({ g: BX(0.09, 2.9, 0.14, 0.02), c: "#F4F7FA", at: [i * 1.5 + 0.75, 2.45, HZ] });
  o.push({ g: BX(18, 0.06, 0.1, 0.02), c: "#F4F7FA", at: [0, 2.72, HZ] });
  for (const x of [-5.2, 4.9]) o.push({ g: CY(0.26, 5.2, 36), c: "#F2F5F8", at: [x, 2.6, -1.9] }, { g: CY(0.31, 0.24, 36), c: "#5F86B5", at: [x, 0.12, -1.9] });
  return o;
});
const plantGeo = () => build("wt-plant", () => [{ g: CY(0.17, 0.36, 24, 0.21), c: "#F4F7FA", at: [0, 0.18, 0] }, { g: CY(0.19, 0.03, 24), c: "#6B4A3A", at: [0, 0.35, 0] }, ...Array.from({ length: 13 }, (_, i): Part => { const a = i * 2.4, k = 0.25 + 0.5 * random(`wp${i}`); return { g: SP(1), c: ["#4E9A57", "#63B067", "#3F8650"][i % 3], at: [Math.cos(a) * k * 0.3, 0.62 + 0.42 * random(`wq${i}`), Math.sin(a) * k * 0.3], s: [0.055, 0.24, 0.1], rot: [Math.sin(a) * k, a, -Math.cos(a) * k * 1.2] }; })]);
const Apron: React.FC<{ t: number; plane?: number }> = ({ t, plane = 1.3 }) => (
  <group>
    <mesh position={[0, 6, -34]} material={clay("#BFE3F6", { emissive: "#BFE3F6", glow: 0.55, rough: 1 })}><planeGeometry args={[120, 50]} /></mesh>
    <RBox at={[0, -0.7, -16]} size={[70, 0.2, 26]} mat={clay("#A9B3BF")} shadow={false} />
    {[-24, -9, 7, 20].map((x, i) => <Ball key={x} at={[x, -0.6, -29]} r={[9, 2.6 + (i % 2), 1.5]} mat={clay(i % 2 ? "#9CC08A" : "#B2CE98")} shadow={false} />)}
    <Airplane at={[plane + 0.4 * Math.sin(t * 0.35), 1.35, -8]} yaw={0.22} scale={1.5} />
    <Clouds seed="wt" n={7} box={[[-18, 6, -30], [18, 11, -27]]} t={t} v={0.5} s={1.1} />
  </group>
);
const Hall: React.FC<{ t: number; plane?: number }> = ({ t, plane }) => <><Built g={hallGeo()} /><Built g={tilesGeo("hall", 18, 11, 0.6, FLOORT)} mat={painted(0.4, { coat: 0.25, env: 0.7 })} at={[0, 0, 1.5]} /><Apron t={t} plane={plane} />{[-3.6, 3.4].map((x) => <Built key={x} g={plantGeo()} at={[x, 0, -2.4]} />)}</>;
// a straight piece of the belt in front of the people: its middle at z 0.78, its top at y BT
const BT = 0.44, BZ = 0.8;
const beltGeo = () => build("wt-belt", () => [{ g: BX(12, 0.3, 0.62, 0.03), c: "#6E86A8", at: [0, 0.2, 0] }, { g: BX(12, 0.08, 0.54), c: "#3B4460", at: [0, 0.04, 0] }, { g: BX(12, 0.05, 0.76, 0.02), c: "#2F2B38", at: [0, 0.395, 0] }, { g: BX(12, 0.07, 0.05, 0.02), c: "#E3E9F0", at: [0, 0.4, 0.4] }, { g: BX(12, 0.07, 0.05, 0.02), c: "#E3E9F0", at: [0, 0.4, -0.4] }, ...Array.from({ length: 11 }, (_, i): Part => ({ g: BX(0.02, 0.26, 0.64), c: "#5C7393", at: [(i - 5) * 1.1, 0.2, 0] }))]);
const slat = () => once("wt-slat", () => BX(0.27, 0.022, 0.7, 0.008));
const Belt: React.FC<{ run?: number; at?: V3 }> = ({ run = 0, at = [0, 0, BZ] }) => <group position={at}><Built g={beltGeo()} mat={painted(0.45, { env: 0.8 })} /><Copies geo={slat()} mat={clay("#FFFFFF", { rough: 0.7 })} items={Array.from({ length: 40 }, (_, i) => ({ p: [frac((i * 0.29 + run) / 11.6) * 11.6 - 5.8, 0.425 + 0.004 * (i % 2), 0] as V3, c: i % 2 ? "#4A4555" : "#55505F" }))} shadow={false} /></group>;
// the whole loop, for the wide views: half its straight side a, radius R of the middle line
const LA = 1.45, LR = 0.92, LW = 0.62;
const loopAt = (s: number, r = LR): { p: V3; yaw: number } => {
  const st = 2 * LA, ar = Math.PI * LR, L = 2 * (st + ar), q = frac(s / L) * L;
  if (q < st) return { p: [-LA + q, 0, r], yaw: 0 };
  if (q < st + ar) { const a = (q - st) / LR; return { p: [LA + r * Math.sin(a), 0, r * Math.cos(a)], yaw: a }; }
  if (q < 2 * st + ar) return { p: [LA - (q - st - ar), 0, -r], yaw: Math.PI };
  const a = (q - 2 * st - ar) / LR; return { p: [-LA - r * Math.sin(a), 0, -r * Math.cos(a)], yaw: Math.PI + a };
};
const LL = 2 * (2 * LA + Math.PI * LR);
const stad = (r: number, h: number, y: number, hole = 0) => { const sh = new THREE.Shape(), path = (p: THREE.Path, q: number) => { p.moveTo(-LA, -q); p.lineTo(LA, -q); p.absarc(LA, 0, q, -Math.PI / 2, Math.PI / 2, false); p.lineTo(-LA, q); p.absarc(-LA, 0, q, Math.PI / 2, Math.PI * 1.5, false); }; path(sh, r); if (hole) { const h2 = new THREE.Path(); path(h2, hole); sh.holes.push(h2); } return new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 28 }).rotateX(-Math.PI / 2).translate(0, y, 0); };
const loopGeo = () => build("wt-loop", () => [
  { g: stad(LR + LW / 2 + 0.03, 0.34, 0.05), c: "#6E86A8" }, { g: stad(LR + LW / 2 + 0.05, 0.05, 0.38, LR + LW / 2 - 0.0), c: "#E3E9F0" }, { g: stad(LR + LW / 2, 0.02, 0.385), c: "#2F2B38" },
  { g: stad(LR - LW / 2, 0.16, 0.4), c: "#E3E9F0" }, { g: BX(0.95, 0.36, 0.5, 0.05), c: "#F2F5F8", at: [0, 0.72, 0] }, { g: BX(0.76, 0.24, 0.05), c: "#2F2B38", at: [0, 0.7, 0.24] }, ...Array.from({ length: 5 }, (_, i): Part => ({ g: BX(0.14, 0.22, 0.02), c: i % 2 ? "#4A4555" : "#5B5668", at: [-0.3 + i * 0.15, 0.69, 0.275], rot: [0.06, 0, 0] })),
]);
const Loop: React.FC<{ run: number; cases?: [number, string][] }> = ({ run, cases = [] }) => (
  <group>
    <Built g={loopGeo()} mat={painted(0.45, { env: 0.8 })} />
    <Copies geo={once("wt-slat2", () => BX(0.25, 0.02, LW - 0.03, 0.008))} mat={clay("#FFFFFF", { rough: 0.7 })} items={Array.from({ length: 42 }, (_, i) => { const q = loopAt((i * LL) / 42 + run); return { p: [q.p[0], 0.42 + 0.004 * (i % 2), q.p[2]] as V3, yaw: q.yaw, c: i % 2 ? "#4A4555" : "#565160" }; })} shadow={false} />
    {cases.map(([s, c], i) => { const q = loopAt(s + run); return <Case key={i} at={[q.p[0], 0.44, q.p[2]]} yaw={q.yaw + 0.3 * (i % 3) - 0.3} c={c} s={0.8} />; })}
  </group>
);
const AIR: Partial<StudioProps> = { floor: false, bg: "#BFE3F6", at: [0, 0.9, 0], area: 3.4, ambient: 0.82, light: 2.5, keyDir: [3.4, 6.8, 5.4] };

// ---------------------------------------------------------------- the first picture: the beard rides away on the belt
const BEARDX: V3[] = [[0, 0.84, 0.23], [0, 0.68, 0.28], [0.01, 0.56, 0.42], [0.08, 0.5, 0.6], [0.3, 0.485, 0.76], [0.75, 0.485, 0.84], [1.3, 0.485, 0.78], [1.9, 0.485, 0.84], [2.5, 0.485, 0.76], [3.1, 0.485, 0.82], [4.2, 0.485, 0.8]];
const HX = -0.42;
const Stuck: React.FC<ShotP> = ({ t, T }) => {
  const at: V3 = [HX, 0, 0], sigh = Math.sin(t * 1.5), up = 1 - smooth((t - 1.1) / 0.5);
  const pose: ToyPose = { lean: 0.05 + 0.012 * sigh, head: { pitch: lerp(0.02, 0.17, up), yaw: lerp(0.12, 0.16, up), roll: -0.05 }, feet: tap(t), arms: [{ to: [-0.24, 0.93, 0.06], pole: [-1, 0.1, -0.4] }, { to: [lerp(0.3, 0.12, up), lerp(1.0, 1.24, up), 0.33], pole: [1, -0.7, 0.1] }], face: { ...BORED, smile: -0.7 } };
  const px = lerp(4.3, 2.72, smooth((t - 1.35) / 1.35)), arr = smooth((t - 2.45) / 0.35), ph = -px / 0.92;
  const wp = walk(ph), palAt: V3 = [px, 0, -0.02], palYaw = lerp(-Math.PI / 2, -0.35, arr);
  const pp: ToyPose = { ...(arr < 0.5 ? wp : {}), hip: arr < 0.5 ? wp.hip : 0.012 * Math.abs(Math.sin(t * 6)) - 0.01, arms: [{ to: [-0.12, 1.16, 0.32], pole: [-1, -0.7, 0] }, arr > 0.3 ? { to: [0.32, 1.42 + 0.03 * Math.sin(t * 13), 0.18], pole: [1, -0.7, 0] } : HANG], head: { yaw: -0.25 * arr, roll: 0.08 * arr }, face: GLAD };
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.2, 0.2], h: 1.84, yaw: 0.14, pitch: 0.15 }, { at: 0.02, dur: 1.75, c: [-0.24, 1.235, 0.2], h: 1.78, yaw: 0.05, pitch: 0.14 }, { at: T.long - 0.05, dur: 0.95, c: [2.4, 1.18, 0.2], h: 1.84, yaw: -0.06, pitch: 0.15 }, { at: 2.8, dur: 1.2, c: [2.5, 1.18, 0.2], h: 1.76, yaw: -0.14 }]);
  return (
    <Studio view={cam} {...AIR} at={[cam.look[0], 0.9, 0]} area={2.6}>
      <Hall t={t} plane={-0.4} /><Belt run={t * 0.3} />
      <Waiter at={at} pose={pose} L={2.75 + 0.3 * t} t={t} path={[...fall(at, 0, pose, []).slice(0, 4), ...BEARDX.map((p): V3 => [p[0] + HX, p[1], p[2]])]} eyes={{ open: 0.46, yaw: lerp(0.5, 0.25, up), pitch: lerp(-0.05, -0.36, up) }} hands={[{ i: 0, dir: [0.75, -0.5, 0.5], up: [-0.6, 0.2, 0.6] }, { i: 1, dir: [-0.95, 0.12, 0.2], up: [0, 0.45, 1], pose: "fist" }]} onHead={<Bird at={[0.02, 0.235, -0.02]} t={t} awake={during(t, 0.7, 1.7, 0.15)} yaw={0.5} />}><Watch pose={pose} t={t * 0.1} /></Waiter>
      <Man look={PAL} at={palAt} yaw={palYaw} pose={pp} eyes={{ open: 0.95, yaw: -0.3 * arr, pitch: 0 }} hands={[{ i: 0, dir: [0.75, 0.35, 0.5], up: [-0.5, 0.2, 0.9] }, ...(arr > 0.3 ? [{ i: 1 as const, dir: [0.1, 1, 0.1] as V3, up: [0, 0.1, -1] as V3 }] : [])]}><Cup at={[-0.055, 1.13, 0.385]} s={1.1} /></Man>
      <group position={[1.12, 1.3, -0.5]}><Seg a={[0, 0.3, 0]} b={[0, 2.6, 0]} r={0.018} mat={metal()} /><Clock at={[0, 0, 0]} r={0.3} min={8} sector /></group>
    </Studio>
  );
};
// eight minutes as eight cases: the more of them one stands, the longer the beard
const Eight: React.FC<ShotP> = ({ t, T }) => {
  const sl = -3.4 * (1 - smooth((t - T.dep + 0.12) / 1.0)), on = (i: number) => T.many + 0.02 + i * 0.185, n = Array.from({ length: 8 }, (_, i) => smooth((t - on(i)) / 0.35)).reduce((a, b) => a + b, 0) / 8;
  const cam = shotAt(t, [{ at: 0, c: [-0.55, 0.92, 0.5], h: 1.75, yaw: -0.62, pitch: 0.12 }, { at: T.dep + 0.1, dur: 1.5, c: [0, 1.02, 0.4], h: 2.5, yaw: -0.16, pitch: 0.15 }, { at: T.stand - 0.2, dur: 1.8, c: [0, 1.06, 0.4], h: 2.34, yaw: 0.14, pitch: 0.12 }]);
  const pose: ToyPose = { lean: 0.05 * n, head: { pitch: 0.12, yaw: lerp(-0.35, 0.4, clamp01((t - T.many) / 1.5)) * (t > T.many ? 1 : 0.6) }, feet: tap(t, n > 0.5 ? 5 : 0), arms: n < 0.4 ? [{ to: [-0.24, 0.93, 0.06], pole: [-1, 0.1, -0.4] }, { to: [0.24, 0.93, 0.06], pole: [1, 0.1, -0.4] }] : [HANG, HANG], face: n < 0.35 ? { smile: 0.6 } : { ...BORED, smile: -0.8 } };
  return (
    <>
      <Studio view={cam} {...AIR} area={2.4}>
        <Hall t={t} plane={2.2} /><Belt run={sl} />
        <Minutes at={[0, BT, BZ + 0.05]} shift={sl} col={(i) => (t > on(i) + 0.17 ? STAND : GO)} flip={(i) => (t - on(i)) / 0.36} />
        <Waiter at={[0, 0, -0.08]} pose={pose} L={1.03 * n} t={t} then={[[0, 0.8, 0.2], [0, 0.55, 0.21], [0, 0.3, 0.22]]} eyes={{ open: lerp(0.95, 0.45, n), yaw: 0.2 * Math.sin(t * 2), pitch: -0.3 }} hands={n < 0.4 ? [{ i: 0, dir: [0.75, -0.5, 0.5], up: [-0.6, 0.2, 0.6] }, { i: 1, dir: [-0.75, -0.5, 0.5], up: [0.6, 0.2, 0.6] }] : []} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.stand - 0.1)} size={58} bg={STANDL}>կանգնած սպասում</Tag>
    </>
  );
};

// ================================================================ Houston, as they tell it
const Stopw: React.FC<{ at: V3; t: number; s?: number; yaw?: number; share?: number }> = ({ at, t, s = 1, yaw = 0, share }) => (
  <group position={at} rotation={[0, yaw, 0]} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#D5DAE0", { rough: 0.25 })} castShadow><cylinderGeometry args={[0.1, 0.1, 0.035, 48]} /></mesh><mesh position={[0, 0, 0.019]} material={clay("#FFFFFF")}><circleGeometry args={[0.083, 44]} /></mesh>
    {share !== undefined && share > 0.01 ? <mesh position={[0, 0, 0.0205]} material={clay(SIGN, { rough: 0.6, side: THREE.DoubleSide })}><circleGeometry args={[0.072, 44, Math.PI / 2 - share * Math.PI * 2, share * Math.PI * 2]} /></mesh> : null}
    <Seg a={[0, 0.1, 0]} b={[0, 0.125, 0]} r={0.015} mat={metal()} /><RBox at={[0, 0.137, 0]} size={[0.045, 0.022, 0.03]} r={0.008} mat={clay("#D7263D")} />
    <Seg a={[0, 0, 0.024]} b={[0.066 * Math.sin(t), 0.066 * Math.cos(t), 0.024]} r={0.0045} mat={clay("#D7263D")} shadow={false} /><Ball at={[0, 0, 0.024]} r={0.009} mat={clay("#D7263D")} shadow={false} />
  </group>
);
type Wt = { at: V3; yaw: number; look: ToyLook; L: number; s?: number; k: number; hat?: React.ReactNode };
const ROUND: Wt[] = [{ at: [-1.35, 0, -1.72], yaw: 0.25, look: OLD, L: 1.3, k: 0, hat: <Glasses /> }, { at: [-0.5, 0, -1.8], yaw: 0.1, look: MOM, L: 0.75, k: 1 }, { at: [0.42, 0, -1.76], yaw: -0.05, look: HERO, L: 1.55, k: 2 }, { at: [1.3, 0, -1.72], yaw: -0.25, look: BIZ, L: 0.95, k: 3 }, { at: [2.72, 0, -0.35], yaw: -1.25, look: TAN, L: 1.9, k: 4 }, { at: [-2.75, 0, -0.3], yaw: 1.25, look: KID, L: 1.7, s: 0.68, k: 5 }];
const Boss: React.FC<Omit<ManP, "look">> = ({ onHead, onTorso, ...p }) => <Man look={BOSS} onHead={<><Tash />{onHead}</>} onTorso={<><Tie />{onTorso}</>} {...p} />;
const Crowded: React.FC<ShotP> = ({ t, T }) => {
  const told = t > T.hou.start - 0.3, a = told ? T.hou.start : T.know, mad = told ? smooth((t - T.pass) / 0.4) : 0.35;
  const cam = told
    ? shotAt(t, [{ at: 0, c: [0.1, 2.5, -1.6], h: 2.5, yaw: 0.1, pitch: 0.02 }, { at: a + 0.75, dur: 1.5, c: [0.05, 0.92, -0.5], h: 3.75, yaw: 0.24, pitch: 0.27 }, { at: T.pass - 0.1, dur: 1.4, c: [0.05, 1.0, -0.7], h: 3.2, yaw: 0.08, pitch: 0.24 }])
    : shotAt(t, [{ at: 0, c: [0.7, 1.16, 0.9], h: 2.5, yaw: -0.36, pitch: 0.14 }, { at: a - 0.1, dur: 1.9, c: [1.08, 1.3, 1.4], h: 1.72, yaw: -0.24, pitch: 0.08 }]);
  const wk = during(t, T.air - 0.15, T.air + 0.5, 0.12), dp: ToyPose = { arms: [{ to: [-0.24, 0.94, 0.05], pole: [-1, 0.1, -0.4] }, { to: [0.23, 1.3, 0.36], pole: [1, -0.7, 0] }], head: { yaw: 0.1, roll: 0.1 * wk, pitch: 0.02 }, face: { smile: 1, brow: 0.7 * (1 - wk), blush: 0.5 }, hip: 0.006 * Math.sin(t * 6) - 0.006 };
  return (
    <Studio view={cam} {...AIR} area={4}>
      <Hall t={t} plane={told ? 1.6 : -2} /><Loop run={t * 0.35} />
      {ROUND.filter((p) => told || p.k !== 4).map((p) => {
        const f = 4.2 + p.k * 0.55, up = clamp01(mad * (0.5 + 0.9 * Math.sin(t * f + p.k * 2))), side = p.k % 2;
        const pose: ToyPose = { feet: tap(t + p.k, 5), lean: 0.06 * mad, head: { yaw: 0.22 * Math.sin(t * 1.3 + p.k * 1.7), pitch: 0.06, roll: 0.05 * Math.sin(t * 2 + p.k) }, arms: ([0, 1] as const).map((i) => i === side && told ? { to: [(i ? 1 : -1) * 0.3, lerp(1.0, 1.72, up), 0.2] as V3, pole: [i ? 1 : -1, -0.4, -0.1] as V3 } : { to: [(i ? 1 : -1) * 0.24, 0.93, 0.05] as V3, pole: [i ? 1 : -1, 0.1, -0.4] as V3 }) as ToyPose["arms"], face: mad > 0.5 ? { ...CROSS, open: 0.55 * clamp01(Math.sin(t * 7 + p.k * 2)) } : BORED };
        return <Waiter key={p.k} at={p.at} yaw={p.yaw} scale={p.s ?? 1} look={p.look} pose={pose} L={p.L + (told ? 0.05 * (t - a) : -0.35)} t={t} onHead={p.hat} eyes={{ open: mad > 0.5 ? 0.85 : 0.45, yaw: 0.3 * Math.sin(t * 1.1 + p.k), pitch: -0.2 }} hands={[{ i: side as 0 | 1, pose: told ? "fist" : "open" }]} />;
      })}
      {told ? <Panel at={[0.1, 2.62, -2.3]} w={2.5} h={0.52} bg="#2A2E45" ink={SIGN} text="Հյուսթոն" th={0.42} frame="#1D2033" /> : null}{told ? [-0.95, 1.15].map((x) => <Seg key={x} a={[x, 2.9, -2.3]} b={[x, 5, -2.3]} r={0.02} mat={metal()} />) : null}
      {told ? null : <Boss at={[1.42, 0, 1.75]} yaw={-0.32} pose={dp} eyes={{ open: 0.95, each: [1 - 0.95 * wk, 1], yaw: 0.1 }} hands={[{ i: 0, dir: [0.75, -0.5, 0.5], up: [-0.6, 0.2, 0.6] }, { i: 1, dir: [-0.35, 0.9, 0.25], up: [0.2, 0.2, 1], pose: "fist" }]}><Stopw at={[0.2, 1.43, 0.44]} t={t * 2} s={1.15} /></Boss>}
    </Studio>
  );
};
// the complaints: a tower of paper at the airport's desk, later a single sheet
const sheet = () => BX(0.3, 0.011, 0.21);
const Papers: React.FC<{ n: number; at: V3 }> = ({ n, at }) => <Copies geo={sheet()} mat={clay("#FFFFFF", { rough: 0.9 })} items={Array.from({ length: 70 }, (_, i) => ({ p: [at[0] + 0.035 * (random(`px${i}`) - 0.5) + 0.02 * Math.sin(i * 0.21), at[1] + 0.008 + i * 0.0135, at[2] + 0.03 * (random(`pz${i}`) - 0.5)] as V3, yaw: 0.7 * (random(`py${i}`) - 0.5), s: i < n ? 1 : 0.0001, c: ["#FFFFFF", "#F3EFE8", "#FFF3C9", "#E9F1FA"][i % 4] }))} />;
const DX = 0.42, DT = 1.0;
const deskGeo = () => build("wt-desk", () => [{ g: BX(0.78, 0.92, 1.25, 0.03), c: "#F4F7FA", at: [DX, 0.47, -0.1] }, { g: BX(0.9, 0.07, 1.37, 0.025), c: "#B97A4A", at: [DX, DT - 0.035, -0.1] }, { g: BX(0.8, 0.14, 1.27), c: "#4A6D99", at: [DX, 0.07, -0.1] }, { g: BX(0.02, 0.6, 1.0), c: "#5F86B5", at: [DX - 0.395, 0.52, -0.1] }]);
const ClerkDesk: React.FC<ShotP> = ({ t, T }) => {
  const late = t > T.but - 0.4, wake = late ? smooth((t - T.compl2 - 0.65) / 0.25) : 0, n = late ? (t > T.stop + 0.15 ? 0 : 0) : Math.floor(16 + 13 * (t - T.pass + 0.2));
  const cam = late ? shotAt(t, [{ at: 0, c: [0.62, 1.3, 0], h: 1.5, yaw: 0.16, pitch: 0.12 }, { at: T.but - 0.15, dur: 2.0, c: [0.22, 1.12, 0], h: 2.35, yaw: -0.12, pitch: 0.1 }, { at: T.stop + 0.5, dur: 1.6, c: [0.4, 1.32, 0], h: 1.95, yaw: 0.12 }])
    : shotAt(t, [{ at: 0, c: [-0.06, 1.2, 0], h: 2.4, yaw: 0.3, pitch: 0.12 }, { at: T.pass - 0.1, dur: 3.4, c: [0.14, 1.3, 0], h: 2.1, yaw: -0.2, pitch: 0.08 }]);
  const slam = (i: number) => { const f = frac((t * 1.5 + i * 0.37)); return f < 0.5 ? Math.sin(Math.PI * f * 2) : 0; };
  const top = DT + 0.0135 * Math.min(70, n);
  // what the clerk does: ducks behind the tower; later sleeps on the hand, then cheers at the only sheet and folds a plane of it
  const fold = late ? smooth((t - T.stop - 0.35) / 0.35) : 0, thr = late ? clamp01((t - T.stop - 0.95) / 1.25) : 0;
  const nap = late ? 1 - wake : 0, clerkAt: V3 = [1.15, 0, -0.1], cyaw = -Math.PI / 2 + 0.62;
  const cp: ToyPose = late
    ? { lean: lerp(0.03, 0.2, nap), head: { roll: 0.3 * nap, pitch: 0.24 * nap + 0.02 * Math.sin(t * 2) * nap, yaw: -0.1 * wake }, arms: [fold > 0 ? { to: [lerp(-0.16, -0.34, fold), lerp(1.15, 1.5, fold) - 0.22 * smooth(thr * 4), lerp(0.36, 0.24, fold) + 0.12 * smooth(thr * 4)], pole: [-1, -0.4, -0.1] } : { to: [lerp(-0.16, -0.05, nap), lerp(1.15, 1.285, nap), lerp(0.36, 0.33, nap)], pole: [-1, -0.6, 0] }, thr > 0.2 ? { to: [0.34, 1.62 + 0.05 * Math.sin(t * 13), 0.08], pole: [1, -0.3, 0] } : { to: [lerp(0.2, 0.18, nap), 1.03, lerp(0.34, 0.38, nap)], pole: [1, -0.6, 0] }], face: nap > 0.5 ? { smile: 0.3, brow: 0.3 } : { smile: 1, open: thr > 0 ? 0.7 : 0, brow: 1, blush: 0.7 } }
    : { lean: 0.02, hip: -0.05 - 0.05 * Math.abs(Math.sin(t * 5)), head: { pitch: -0.06, roll: 0.05 * Math.sin(t * 9) }, arms: [{ to: [-0.2, 1.42, 0.24], pole: [-1, -0.6, 0] }, { to: [0.2, 1.42, 0.24], pole: [1, -0.6, 0] }], face: { worry: 1.3, brow: 0.8, open: 0.35, blush: 0.2 } };
  const last: V3 = [lerp(-1.9, -0.32, smooth((t - T.but - 0.15) / 1.35)), 0, 0.05];
  const lp = walk(last[0] / 0.92), stood = last[0] > -0.4;
  return (
    <Studio view={cam} {...AIR} at={[0.2, 1, 0]} area={2.4}>
      <Hall t={t} plane={-1.4} /><Built g={deskGeo()} mat={painted(0.5, { coat: 0.2 })} /><Panel at={[DX, 0.6, 0.545]} w={0.7} h={0.21} text="բողոքներ" th={0.19} />
      {late ? null : <Papers n={n} at={[DX, DT, -0.05]} />}
      <Man look={{ ...BOSS, top: "#3E5FA3", hair: "#8A4B2A" }} at={clerkAt} yaw={cyaw} pose={cp} eyes={{ open: late ? lerp(0.04, 1, wake) : 1, yaw: late ? 0 : 0.35, pitch: late ? 0 : 0.1 }} onHead={<Cap c="#3E5FA3" />} onTorso={<Tie c={SIGN} />} hands={late ? [{ i: 0, dir: nap > 0.5 ? [0.2, 0.9, -0.1] : [0.1, 0.8, 0.5], up: [-0.4, 0.2, 0.8], pose: nap > 0.5 || (fold > 0 && thr <= 0) ? "fist" : "open" }, ...(thr > 0.2 ? [{ i: 1 as const, dir: [0.1, 1, 0] as V3, up: [0, 0, -1] as V3 }] : [])] : [{ i: 0, dir: [0.1, 1, 0], up: [0, 0, -1] }, { i: 1, dir: [-0.1, 1, 0], up: [0, 0, -1] }]} />
      {!late ? <>
        {([[MOM, -0.36, 0.05, 0], [TAN, -1.02, -0.35, 1], [OLD, -1.0, 0.55, 2]] as [ToyLook, number, number, number][]).map(([l, x, z, i]) => { const k = slam(i), pose: ToyPose = { lean: 0.12 + 0.05 * k, feet: tap(t + i), head: { pitch: 0.02, yaw: -0.1 }, arms: [{ to: [-0.16, lerp(1.2, 1.5, k), lerp(0.4, 0.3, k)], pole: [-1, -0.6, 0] }, { to: [0.18, lerp(1.45, 1.15, k), lerp(0.28, 0.42, k)], pole: [1, -0.6, 0] }], face: { ...CROSS, open: 0.3 + 0.5 * k } }; const ya = Math.PI / 2 - 0.5; return <Waiter key={i} look={l} at={[x, 0, z]} yaw={ya} pose={pose} L={[0.65, 1.2, 1.5][i]} t={t} eyes={{ open: 0.85 }} onHead={i === 2 ? <Glasses /> : undefined}><RBox at={[0.18, lerp(1.45, 1.15, k) + 0.02, lerp(0.28, 0.42, k) + 0.15]} size={[0.21, 0.29, 0.008]} r={0.003} rot={[-0.4, 0, 0]} mat={clay(["#FFFFFF", "#FFF3C9", "#E9F1FA"][i])} /></Waiter>; })}
        {Array.from({ length: 5 }, (_, i) => { const u = frac(t * 1.25 + i / 5), p = mix3([-0.05, 1.5 + 0.1 * (i % 3), 0.1 * (i - 2)], [DX, top, -0.05], u); return <RBox key={i} at={[p[0], p[1] + 0.42 * Math.sin(Math.PI * u), p[2]]} size={[0.29, 0.006, 0.2]} r={0.002} rot={[1.4 * (1 - u) * Math.sin(i + t * 3), 3 * u + i, 0.9 * (1 - u)]} mat={clay(["#FFFFFF", "#FFF3C9", "#F3EFE8"][i % 3])} />; })}
      </> : <>
        {/* happy people walk past with their cases; one single complaint is left */}
        {([[HERO, -2.6, -0.95, 1.45], [PAL, -3.4, -1.15, 1.45]] as [ToyLook, number, number, number][]).map(([l, x0, z, v], i) => { const x = x0 + v * (t - T.but + 0.7), w = walk(x / 0.92); return <Man key={i} look={l} at={[x, 0, z]} yaw={Math.PI / 2 - 0.25} pose={{ ...w, arms: [w.arms[0], { to: [0.33, 1.52 + 0.05 * Math.sin(t * 12), 0.12], pole: [1, -0.6, 0] }], head: { yaw: -0.35 }, face: GLAD }} hands={[{ i: 1, dir: [0.1, 1, 0], up: [0, 0, -1] }]} />; })}
        <Waiter look={OLD} at={last} yaw={Math.PI / 2 - 0.45} L={0.55} t={t} onHead={<Glasses />} eyes={{ open: 0.7 }} pose={{ ...(stood ? { feet: tap(t) } : lp), arms: [HANG, { to: [0.12, 1.2, 0.42], pole: [1, -0.6, 0] }], face: CROSS }}>{fold < 0.05 ? <RBox at={[0.1, 1.27, 0.55]} size={[0.21, 0.29, 0.008]} r={0.003} rot={[-0.4, 0, 0]} mat={clay("#F79A6B")} /> : null}</Waiter>
        {fold > 0.05 ? <Dart at={thr > 0 ? [lerp(0.66, 0.3, smooth(thr)), lerp(1.66, 2.06, smooth(thr)), lerp(-0.1, 3.7, thr)] : [0.66, 1.64, -0.14]} s={1.05 * fold} yaw={thr > 0 ? -0.35 : -1.2} pitch={thr > 0 ? -0.5 + 0.75 * thr : -0.35} /> : null}
        {nap > 0.6 ? [0, 1, 2].map((i) => { const u = frac(t * 0.45 + i / 3); return <Words key={i} at={[1.32 + 0.25 * u, 1.78 + 0.42 * u, 0.1]} h={0.1 + 0.14 * u} color="#4A6D99">z</Words>; }) : null}
      </>}
    </Studio>
  );
};
const Dart: React.FC<{ at: V3; s?: number; yaw?: number; pitch?: number }> = ({ at, s = 1, yaw = 0, pitch = 0 }) => <group position={at} rotation={[pitch, yaw, 0, "YXZ"]} scale={s}><mesh geometry={once("wt-dart", () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.2, 0.13, 0.02, -0.14, 0.012, 0.02, -0.14, 0, 0, 0.2, -0.012, 0.02, -0.14, -0.13, 0.02, -0.14, 0, 0, 0.2, 0.012, 0.02, -0.14, 0, -0.07, -0.14, 0, 0, 0.2, 0, -0.07, -0.14, -0.012, 0.02, -0.14], 3)); g.computeVertexNormals(); return g; })} material={clay("#F79A6B", { side: THREE.DoubleSide, rough: 0.8 })} castShadow /></group>;

// before: one minute from the plane's door to the belt, then seven minutes of standing
const DOORX = -1.62;
const gateGeo = () => build("wt-gate", () => [{ g: BX(1.5, 2.75, 0.24, 0.02), c: "#7C9FCB", at: [DOORX, 1.37, -1.35] }, { g: BX(1.02, 2.2, 0.26), c: "#2E3A5C", at: [DOORX, 1.1, -1.34] }, { g: BX(0.86, 2.05, 0.3, 0.02), c: "#C6D5E6", at: [DOORX, 1.02, -1.36] }, ...Array.from({ length: 4 }, (_, i): Part => ({ g: BX(0.86 - 0.12 * i, 2.05 - 0.2 * i, 0.02), c: i % 2 ? "#8FA6C2" : "#A9BDD4", at: [DOORX, 1.02 - 0.09 * i, -1.2 + 0.001 * i] })), { g: BX(1.5, 0.05, 0.9), c: "#E2A93A", at: [DOORX, 0.0, -0.75] }]);
const Walk1: React.FC<ShotP> = ({ t, T }) => {
  const u = smooth((t - T.from + 0.25) / (T.one + 0.35 - T.from)), p = mix3([DOORX, 0, -1.0], [0.05, 0, -0.06], u), dist = u * 1.95, st = t > T.one + 0.25;
  const on7 = (i: number) => T.then + 0.15 + i * 0.24, n = Array.from({ length: 7 }, (_, i) => smooth((t - on7(i)) / 0.3)).reduce((a, b) => a + b, 0);
  const g1 = (t - T.walked - 0.1) / 0.36, w = walk(dist / 0.92);
  const cam = shotAt(t, [{ at: 0, c: [-1.35, 0.98, -0.9], h: 1.75, yaw: 0.62, pitch: 0.1 }, { at: T.from + 0.35, dur: 2.0, c: [-0.32, 1.0, 0.1], h: 2.9, yaw: 0.1, pitch: 0.15 }, { at: T.then - 0.1, dur: 2.0, c: [0, 1.02, 0.3], h: 2.55, yaw: -0.16, pitch: 0.13 }]);
  const yaw = st ? lerp(1.0, 0, smooth((t - T.one - 0.25) / 0.35)) : 1.06, k = n / 7;
  const pose: ToyPose = st ? { lean: 0.06 * k, feet: tap(t, k > 0.3 ? 5 : 0), head: { pitch: 0.1, yaw: 0.35 * Math.sin(t * 2.2) }, arms: k > 0.5 ? [{ to: [-0.24, 0.93, 0.06], pole: [-1, 0.1, -0.4] }, { to: [0.24, 0.93, 0.06], pole: [1, 0.1, -0.4] }] : [HANG, HANG], face: k > 0.35 ? { ...(k > 0.8 ? CROSS : BORED), smile: -0.9 } : { smile: 0.5 } } : { ...w, face: { smile: 0.8, brow: 0.4 } };
  return (
    <>
      <Studio view={cam} {...AIR} area={2.6}>
        <Hall t={t} plane={-3.6} /><Built g={gateGeo()} mat={painted(0.6)} />
        <Belt run={t * 0.12} /><Minutes at={[0, BT, BZ + 0.05]} col={(i) => i === 0 ? (g1 > 0.5 ? GO : NONE) : t > on7(i - 1) + 0.15 ? STAND : NONE} flip={(i) => i === 0 ? g1 : (t - on7(i - 1)) / 0.32} />
        <Waiter at={p} yaw={yaw} pose={pose} L={0.95 * k} t={t} then={[[0, 0.8, 0.2], [0, 0.55, 0.21], [0, 0.3, 0.22]]} eyes={{ open: lerp(1, 0.5, k), pitch: -0.15, yaw: 0.2 * Math.sin(t * 2) }} hands={k > 0.5 ? [{ i: 0, dir: [0.75, -0.5, 0.5], up: [-0.6, 0.2, 0.6] }, { i: 1, dir: [-0.75, -0.5, 0.5], up: [0.6, 0.2, 0.6] }] : []} />
      </Studio>
      <Tag x={308} y={1072} on={pop(t, T.walked)} size={40} bg={GOL}>1 րոպե քայլում</Tag><Tag x={727} y={1072} on={pop(t, T.seven - 0.1)} size={40} bg={STANDL}>7 րոպե կանգնած</Tag>
    </>
  );
};

// the airport's director at a model of the airport: no rocket for the cases, he pulls the corridor out like an accordion
const officeGeo = () => build("wt-office", () => {
  const o: Part[] = [{ g: BX(12, 4.6, 0.2), c: "#F2CE93", at: [0, 2.3, -2.1] }, { g: BX(12, 0.9, 0.24), c: "#C98F56", at: [0, 0.45, -2.08] }, { g: BX(12, 0.07, 0.3, 0.02), c: "#A86F45", at: [0, 0.92, -2.06] }, { g: BX(12, 0.1, 17), c: "#A9764B", at: [0, -0.05, 5.5] }];
  for (let i = -7; i < 8; i++) o.push({ g: BX(0.76, 0.02, 9), c: i % 2 ? "#B9845A" : "#B07B51", at: [i * 0.78, 0.0, 1.5] });
  o.push({ g: BX(1.7, 1.3, 0.1, 0.02), c: "#FFFFFF", at: [-1.75, 1.95, -1.98] }, { g: BX(1.5, 1.1, 0.12), c: "#BFE3F6", at: [-1.75, 1.95, -1.97] }, { g: BX(0.06, 1.1, 0.14), c: "#FFFFFF", at: [-1.75, 1.95, -1.96] }, { g: BX(1.5, 0.3, 0.13), c: "#A9C58B", at: [-1.75, 1.56, -1.968] });
  o.push({ g: BX(1.9, 1.25, 0.05, 0.02), c: "#2F62A8", at: [1.35, 1.98, -1.97] }); // a blueprint
  for (const [x, y, w, h] of [[1.0, 2.2, 0.5, 0.36], [1.7, 1.8, 0.7, 0.3], [1.35, 1.98, 1.5, 0.02], [0.75, 1.7, 0.3, 0.2]] as const) o.push({ g: BX(w, 0.014, 0.06), c: "#DCEBFA", at: [x, y + h / 2, -1.945] }, { g: BX(w, 0.014, 0.06), c: "#DCEBFA", at: [x, y - h / 2, -1.945] }, { g: BX(0.014, h, 0.06), c: "#DCEBFA", at: [x - w / 2, y, -1.945] }, { g: BX(0.014, h, 0.06), c: "#DCEBFA", at: [x + w / 2, y, -1.945] });
  return o;
});
const MT = 0.8; // the top of the model's board
const modelGeo = () => build("wt-model", () => [{ g: BX(2.75, 0.06, 0.78, 0.02), c: "#8A5A3A", at: [0, 0.71, 0] }, { g: BX(2.68, 0.03, 0.72, 0.01), c: "#A9C58B", at: [0, MT - 0.02, 0] }, { g: BX(0.7, 0.014, 0.66), c: "#A9B3BF", at: [-0.98, MT + 0.0, 0] }, { g: BX(0.24, 0.26, 0.44, 0.02), c: "#F4F7FA", at: [-0.62, MT + 0.13, -0.08] }, { g: BX(0.246, 0.07, 0.36), c: "#5F86B5", at: [-0.62, MT + 0.16, -0.08] }, ...[[-1.2, 0.32], [-0.1, 0.3], [0.5, 0.31], [1.15, 0.3], [0.2, -0.32]].flatMap(([x, z]): Part[] => [{ g: CY(0.008, 0.07, 8), c: "#8A5F3F", at: [x, MT + 0.03, z] }, { g: SP(0.045), c: "#5FA04A", at: [x, MT + 0.09, z] }]), ...[-1.2, 1.2].flatMap((x) => [-0.28, 0.28].map((z): Part => ({ g: BX(0.09, 0.7, 0.09, 0.02), c: "#8A5A3A", at: [x, 0.35, z] })))]);
const bhGeo = () => build("wt-bh", () => [{ g: BX(0.44, 0.02, 0.46), c: "#C6D5E6", at: [0, 0.01, 0] }, { g: BX(0.44, 0.24, 0.03), c: "#F4F7FA", at: [0, 0.13, -0.215] }, { g: BX(0.03, 0.24, 0.46), c: "#F4F7FA", at: [0.205, 0.13, 0] }, { g: BX(0.47, 0.03, 0.3, 0.01), c: "#5F86B5", at: [0, 0.26, -0.09] }, { g: BX(0.3, 0.05, 0.16, 0.02), c: "#2F2B38", at: [0, 0.045, 0.06] }, { g: BX(0.05, 0.06, 0.03, 0.008), c: "#8C93AB", at: [-0.08, 0.1, 0.06] }, { g: BX(0.05, 0.06, 0.03, 0.008), c: "#E2B33C", at: [0.02, 0.1, 0.06] }]);
const UNIT = 0.205, X0 = -0.5;
const Office: React.FC<ShotP> = ({ t, T }) => {
  const pull = smooth((t - T.it - 0.05) / (T.six + 0.4 - T.it)), len = UNIT * lerp(1, 6, pull), xb = X0 + len + 0.2, no = t < T.it - 0.1;
  const cam = shotAt(t, [{ at: 0, c: [-0.42, 1.34, -0.3], h: 1.75, yaw: -0.18, pitch: 0.1 }, { at: T.port - 0.1, dur: 2.6, c: [-0.36, 1.36, -0.3], h: 1.6, yaw: 0.06 }, { at: T.it - 0.12, c: [0.02, 1.12, -0.1], h: 2.35, yaw: -0.2, pitch: 0.24 }, { at: T.it, dur: 2.0, c: [0.16, 1.08, -0.05], h: 2.5, yaw: 0.12, pitch: 0.26 }]);
  const shake = no ? 0.32 * Math.sin((t - T.port - 0.5) * 9) * during(t, T.port + 0.7, T.it, 0.25) : 0, bx = no ? 0.12 : xb - 0.02, tug = 0.02 * Math.sin(t * 22) * during(t, T.it, T.six + 0.4, 0.1);
  const bp: ToyPose = no ? { arms: [{ to: [-0.26, lerp(0.95, 1.36, smooth((t - T.port - 0.5) / 0.3)), 0.32], pole: [-1, -0.6, 0] }, { to: [0.24, 0.94, 0.05], pole: [1, 0.1, -0.4] }], head: { yaw: -0.3 + shake }, face: { smile: -0.4, worry: -0.9, brow: 0.2 } }
    : { lean: 0.3, twist: 0, hip: -0.02, head: { yaw: -0.25 * (1 - pull), pitch: 0.12 }, arms: [{ to: [-0.24, 1.0, 0.4 + tug], pole: [-1, 0.2, -0.3] }, { to: [0.28, 1.0, 0.4 - tug], pole: [1, 0.2, -0.3] }], face: pull > 0.95 ? { smile: 1, brow: 0.8 } : { smile: 0.5, worry: -0.9, blush: 0.4 + 0.5 * pull } };
  const ribs = 31, flame = 0.8 + 0.3 * Math.sin(t * 31);
  return (
    <>
      <Studio view={cam} floor={false} bg="#F2CE93" at={[0, 0.9, 0]} area={2.6} ambient={0.75} light={2.5} keyDir={[2.6, 6, 5]}>
        <Built g={officeGeo()} mat={painted(0.8)} /><Painting at={[-0.42, 1.86, -2.0]} h={0.6} /><Built g={plantGeo()} at={[2.3, 0, -1.5]} /><Built g={modelGeo()} />
        <Airplane at={[-1.02, MT + 0.085, 0.05]} yaw={0} scale={0.125} />
        <Copies geo={once("wt-rib", () => BX(0.03, 0.17, 0.19, 0.01))} mat={clay("#FFFFFF", { rough: 0.7 })} items={Array.from({ length: ribs }, (_, i) => ({ p: [X0 + (len * i) / (ribs - 1), MT + 0.095, 0.0] as V3, s: (i % 2 ? [1, 1, 1] : [Math.max(1, (len / (ribs - 1)) * 28), 0.86, 0.86]) as V3, c: i % 2 ? GO : "#8FD6AA" }))} />
        <group position={[xb, MT, 0]}><Built g={bhGeo()} /></group>
        <Boss at={[bx, 0, no ? -0.72 : -0.62]} yaw={no ? -0.2 : 0} pose={bp} eyes={no ? { open: 0.75, yaw: -0.4 } : { open: 0.85, yaw: -0.1, pitch: -0.35 }} hands={no ? [{ i: 0, dir: [-0.05, 1, 0.1], up: [0, 0.1, -1], pose: "flat" }, { i: 1, dir: [-0.75, -0.5, 0.5], up: [0.6, 0.2, 0.6] }] : [{ i: 0, dir: [0.35, -0.55, 0.7], up: [-0.7, 0.5, 0.2] }, { i: 1, dir: [-0.35, -0.55, 0.7], up: [0.7, 0.5, 0.2] }]} />
        {/* his engineer wanted a rocket */}
        <Man look={{ ...TAN, top: "#E8743B", style: "short" }} at={[-1.08, 0, -0.62]} yaw={0.62} pose={{ arms: [{ to: [-0.12, 1.14, 0.36], pole: [-1, -0.5, 0] }, { to: [0.16, 1.14, 0.36], pole: [1, -0.5, 0] }], head: { yaw: no ? 0.25 : 0.4, pitch: no ? 0 : 0.2 }, face: no ? (t > T.port + 1.1 ? { smile: -0.7, worry: 1.1 } : GLAD) : { open: 0.5 * pull, brow: 1, smile: 0.4 } }} eyes={{ open: 1, yaw: 0.3 }} onHead={<><mesh position={[0, 0.1, 0]} geometry={once("wt-helm", () => new THREE.SphereGeometry(0.235, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.75, 1))} material={gloss(SIGN)} castShadow /><mesh position={[0, 0.105, 0.03]} material={gloss(SIGN)}><cylinderGeometry args={[0.27, 0.27, 0.018, 40]} /></mesh></>}>
          <group position={[0.02, 1.2, 0.44]} rotation={[0, 0.0, -0.12 + 0.03 * Math.sin(t * 17)]}><Case at={[0, 0, 0]} c="#7F8FB0" s={0.62} />{[-1, 1].map((s) => <group key={s} position={[s * 0.175, 0.2, 0]}><Seg a={[0, -0.12, 0]} b={[0, 0.1, 0]} r={0.045} mat={gloss("#D7263D")} /><mesh position={[0, 0.19, 0]} material={gloss("#FFFFFF")} castShadow><coneGeometry args={[0.046, 0.12, 24]} /></mesh>{no ? <><mesh position={[0, -0.22 - 0.04 * flame, 0]} rotation={[Math.PI, 0, 0]} scale={[1, flame, 1]} material={clay("#FF9A1F", { emissive: "#FF7A00", glow: 1 })}><coneGeometry args={[0.038, 0.17, 18]} /></mesh></> : null}</group>)}</group>
        </Man>
        {no ? null : Array.from({ length: 6 }, (_, i) => { const on = clamp01((len - UNIT * (i + 0.55)) / 0.06), k = i === 0 ? 1 : smooth(on); return k < 0.02 ? null : <Case key={i} at={[X0 + UNIT * (i + 0.5), MT + 0.2 + 0.1 * Math.sin(Math.PI * k) * (i ? 1 : 0), 0.0]} c={GO} n={i + 1} s={0.36 * k} />; })}
      </Studio>
      <Tag x={540} y={312} on={pop(t, T.six - 0.05) * (no ? 0 : 1)} size={56} bg={GOL}>6 անգամ երկար</Tag>
    </>
  );
};
// the long corridor: company, windows, something to see
const corrGeo = () => build("wt-corr", () => {
  const o: Part[] = [{ g: BX(36, 0.85, 0.2), c: "#F08F6A", at: [0, 0.42, -1.3] }, { g: BX(36, 0.08, 0.32, 0.02), c: "#FFFFFF", at: [0, 0.88, -1.27] }, { g: BX(36, 1.6, 0.2), c: "#FCE3CF", at: [0, 3.75, -1.3] }, { g: BX(36, 0.12, 0.3, 0.02), c: "#FFFFFF", at: [0, 2.94, -1.27] }, { g: BX(36, 0.05, 15.9), c: "#8FA9C6", at: [0, -0.03, 6.05] }, { g: BX(36, 0.012, 0.5), c: GO, at: [0, 0.0, -0.02] }];
  for (let i = -9; i <= 9; i++) { o.push({ g: BX(0.1, 2.1, 0.16, 0.02), c: "#FFFFFF", at: [i * 2, 1.9, -1.3] }, { g: BX(0.3, 0.014, 0.08), c: "#FFFFFF", at: [i * 2 + 0.2, 0.004, -0.02], rot: [0, 0.6, 0] }, { g: BX(0.3, 0.014, 0.08), c: "#FFFFFF", at: [i * 2 + 0.2, 0.004, -0.15], rot: [0, -0.6, 0] }); if (i % 2 === 0) o.push(...([{ g: BX(0.9, 0.08, 0.36, 0.02), c: "#5F86B5", at: [i * 2 + 1, 0.42, -0.98] }, { g: BX(0.06, 0.4, 0.3), c: "#4A6D99", at: [i * 2 + 0.68, 0.2, -0.98] }, { g: BX(0.06, 0.4, 0.3), c: "#4A6D99", at: [i * 2 + 1.32, 0.2, -0.98] }] as Part[])); }
  return o;
});
const Corridor: React.FC<ShotP> = ({ t, T }) => {
  const k = t - T.longer, d = 1.5 * k, w = walk(d / 0.92), n = Math.round(lerp(1, 6, clamp01((t - T.longer - 0.2) / (T.andS - T.longer - 0.25))));
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 1.2, -0.2], h: 2.3, yaw: 1.12, pitch: 0.09 }, { at: T.longer, dur: 1.7, c: [-0.1, 1.22, -0.2], h: 2.0, yaw: 0.82, pitch: 0.06 }]);
  return (
    <>
      <Studio view={cam} {...AIR} area={2.6} keyDir={[-2.4, 6.5, 3.6]}>
        <group position={[-frac(d / 4) * 4, 0, 0]}><Built g={corrGeo()} mat={painted(0.55, { coat: 0.15 })} /></group>
        <group position={[-d * 0.35, 0, 0]}><Apron t={t} plane={0.4} /><Airplane at={[6.4, 1.35, -8]} yaw={0.22} scale={1.5} color="#E0604F" /></group>
        <Man at={[0, 0, 0]} yaw={Math.PI / 2 - 0.12} pose={{ ...w, head: { yaw: 0.3 * Math.sin(k * 2.2) }, face: GLAD }} eyes={{ open: 1, yaw: 0.3 * Math.sin(k * 2.2) }} />
        <Man look={PAL} at={[-0.42 + 0.1 * k, 0, -0.62]} yaw={Math.PI / 2 - 0.12} pose={{ ...walk(d / 0.92 + 0.4), arms: [walk(d / 0.92 + 0.4).arms[0], { to: [0.26, 1.34, 0.33], pole: [1, -0.6, 0] }], head: { yaw: 0.35 }, face: { smile: 1, open: 0.4 * clamp01(Math.sin(t * 11)) } }} />
        <Man look={BIZ} at={[-1.35 + 0.1 * k, 0, 0.1]} yaw={Math.PI / 2} pose={{ ...walk(d / 0.92 + 0.7), face: { smile: 0.6 } }} />
      </Studio>
      <Tag x={540} y={312} on={1} size={56} bg={GOL}>{n} րոպե քայլում</Tag>
    </>
  );
};
// after: six walked, two stood, and the case is already there
const Walk6: React.FC<ShotP> = ({ t, T }) => {
  const u = smooth((t - T.andS - 0.05) / 0.7), x = lerp(-1.5, 0, u), st = u > 0.985, w = walk(x / 0.92), on = (i: number) => T.two - 0.25 + 0.3 * i, take = smooth((t - T.two - 0.45) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.0, 0.3], h: 2.9, yaw: 0.46, pitch: 0.24 }, { at: T.andS - 0.1, dur: 2.5, c: [0.02, 1.08, 0.3], h: 2.4, yaw: -0.14, pitch: 0.12 }]);
  const pose: ToyPose = st ? { hip: -0.012 + 0.03 * Math.abs(Math.sin(t * 8)) * take, head: { yaw: 0.1, roll: 0.06 * take }, arms: [take > 0.02 ? { to: [-0.3, lerp(0.9, 1.6, take), 0.2], pole: [-1, -0.4, 0] } : { to: [-0.05 - 0.02 * Math.sin(t * 13), 1.12, 0.3], pole: [-1, -0.6, 0] }, take > 0.02 ? { to: [0.24, lerp(0.86, 1.4, take), 0.3], pole: [1, -0.6, 0] } : { to: [0.05 + 0.02 * Math.sin(t * 13), 1.12, 0.3], pole: [1, -0.6, 0] }], face: take > 0.3 ? GLAD : { smile: 0.5 } } : { ...w, face: GLAD };
  return (
    <>
      <Studio view={cam} {...AIR} area={2.4}>
        <Hall t={t} plane={0.8} /><Belt run={t * 0.3} />
        <Minutes at={[0, BT, BZ + 0.05]} col={(i) => i < 6 ? GO : t > on(i - 6) + 0.17 ? STAND : NONE} flip={(i) => i < 6 ? 1 : (t - on(i - 6)) / 0.34} />
        <Waiter at={[x, 0, -0.08]} yaw={st ? 0 : lerp(1.4, 0.2, smooth((u - 0.6) / 0.4))} pose={pose} L={0.1 * smooth((t - T.two) / 0.6)} t={t} eyes={{ open: 1, pitch: -0.1 }} hands={take > 0.02 ? [{ i: 0, dir: [-0.1, 1, 0], up: [0, 0, -1] }, { i: 1, dir: [0, 0.9, 0.3], up: [0, -0.3, 1], pose: "fist" }] : []}>{take > 0.02 ? <Case at={[0.26, lerp(0.42, 0.98, take), 0.36]} c="#4F74B5" s={0.72} roll={0.12 * Math.sin(t * 6)} /> : null}</Waiter>
      </Studio>
      <Tag x={308} y={1072} on={pop(t, T.andS)} size={40} bg={GOL}>6 րոպե քայլում</Tag><Tag x={727} y={1072} on={pop(t, T.two - 0.15)} size={40} bg={STANDL}>2 րոպե կանգնած</Tag>
    </>
  );
};
const deckGeo = () => build("wt-deck", () => [{ g: BX(3.1, 0.05, 0.34, 0.015), c: "#F4F7FA", at: [0, 0.945, 0.36] }, ...[-1.45, 1.45].map((x): Part => ({ g: BX(0.07, 0.95, 0.26, 0.02), c: "#5F86B5", at: [x, 0.47, 0.36] }))]);
const TwoRows: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.15, 1.12, 0.3], h: 2.95, yaw: -0.2, pitch: 0.12 }, { at: T.total - 0.1, dur: 2.2, c: [0, 1.1, 0.3], h: 2.75, yaw: 0.12, pitch: 0.1 }]), b = (i: number) => bump(t, T.total + 0.3 + i * 0.06, 0.3);
  return (
    <>
      <Studio view={cam} {...AIR} area={2.5}>
        <Hall t={t} plane={0.8} /><Belt run={0.1} /><Built g={deckGeo()} mat={painted(0.5)} />{[-1, 1].map((q) => { const k = pop(t, T.same - 0.1); return k < 0.02 ? null : <group key={q}><RBox at={[q * 1.33, 0.44 + 0.52 * k, 0.66]} size={[0.035, 1.04 * k, 0.035]} r={0.012} mat={clay(SIGN, { emissive: SIGN, glow: 0.3 })} /><Ball at={[q * 1.33, 0.46 + 1.04 * k, 0.66]} r={0.045} mat={clay(SIGN, { emissive: SIGN, glow: 0.3 })} /></group>; })}
        <Minutes at={[0, 0.97, 0.36]} col={(i) => (i < 1 ? GO : STAND)} flip={(i) => b(i) > 0 ? 0.5 * b(i) : 1} />
        <Minutes at={[0, BT, BZ + 0.05]} col={(i) => (i < 6 ? GO : STAND)} flip={(i) => b(i) > 0 ? 0.5 * b(i) : 1} />
        {([[HERO, -0.0, 0.0], [PAL, -0.78, 1], [BIZ, 0.78, 2]] as [ToyLook, number, number][]).map(([l, x, i]) => { const pose: ToyPose = { hip: 0.03 * Math.abs(Math.sin(t * 5 + i)) - 0.02, head: { pitch: 0.12, yaw: 0.35 * Math.sin(t * 2.4 + i * 0.4), roll: 0.06 * Math.sin(t * 3 + i) }, arms: [HANG, HANG], face: { smile: 0.8, brow: 0.6 } }; return <Man key={i} look={l} at={[x, 0, -0.12]} pose={pose} eyes={{ open: 1, pitch: -0.4, yaw: 0.3 * Math.sin(t * 2.4 + i * 0.4) }} />; })}
      </Studio>
      <Tag x={540} y={1066} on={pop(t, T.total + 0.1)} size={58}><span style={{ color: "#23864A" }}>1</span> + <span style={{ color: "#D32A6C" }}>7</span> = <span style={{ color: "#23864A" }}>6</span> + <span style={{ color: "#D32A6C" }}>2</span> = 8 րոպե</Tag>
    </>
  );
};

// ================================================================ honest: from ear to ear, then the archive
const SKY: [string, string, string] = ["#FFF1E0", "#CFE8F6", "#8FCBEE"];
const Trees: React.FC<{ at: [number, number, number][] }> = ({ at }) => <><Copies geo={trunk()} mat={clay("#FFFFFF", { rough: 0.9 })} items={at.map(([x, z, s]) => ({ p: [x, 0, z] as V3, s, c: "#8A5F3F" }))} /><Copies geo={crown()} mat={clay("#FFFFFF", { rough: 0.9 })} items={at.map(([x, z, s], i) => ({ p: [x, 0, z] as V3, s, yaw: i * 1.7, c: ["#6FB054", "#83B84E", "#5FA04A"][i % 3] }))} /></>;
const Bubble: React.FC<{ at: V3; s: number; L: number; t: number }> = ({ at, s, L, t }) => s < 0.02 ? null : (
  <group position={at} scale={s}>
    <Ball at={[0, 0, -0.05]} r={[0.72, 0.58, 0.05]} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.15 })} />
    <group position={[-0.3, -0.44, 0.08]} scale={0.53}><Toy look={HERO} pose={{ arms: [HANG, HANG], face: { ...BORED, eyes: 0.5 } }} onHead={<Jaw k={1} />} /><Beard pts={fall([0, 0, 0], 0, {}, [[0, 0.75, 0.23], [0.02, 0.58, 0.27], [0.08, 0.5, 0.36], [0.3, 0.485, 0.42], [0.8, 0.485, 0.42], [1.6, 0.485, 0.42]])} L={L} t={t} /><RBox at={[0.4, 0.22, 0.42]} size={[2.0, 0.42, 0.34]} r={0.04} mat={clay("#6E86A8")} /><RBox at={[0.4, 0.43, 0.42]} size={[1.96, 0.02, 0.3]} r={0.008} mat={clay("#4A4555")} /></group>
  </group>
);
const EARS: ToyLook[] = [PAL, OLD, TAN, MOM, BIZ];
const Gossip: React.FC<ShotP> = ({ t, T }) => {
  const s = clamp01((t - T.hon.start - 0.02) / (T.but2 - T.hon.start - 0.1)) * 4, i0 = Math.min(3, Math.floor(s)), k = s - i0, bx = (-2 + i0 + 0.5 + smooth((k - 0.55) / 0.45)) * 0.78;
  const cam = shotAt(t, [{ at: 0, c: [-0.95, 1.5, 0.3], h: 2.25, yaw: 0.2, pitch: 0.06 }, { at: T.hon.start, dur: 2.2, c: [0.75, 1.5, 0.3], h: 2.25, yaw: -0.18, pitch: 0.06 }]);
  return (
    <Studio view={cam} floor={false} at={[0, 1, 0]} area={4} ambient={0.85} light={2.5} bg="#CFE8F6">
      <Sky c={SKY} /><Ararat at={[-6, 1.4, -62]} s={0.36} /><group position={[1.4, -0.02, -1.2]}><Street snow={0} lit={0} parked={false} /></group><Trees at={[[-3.4, -2.3, 0.9], [2.9, -2.2, 1.0]]} />
      {EARS.map((l, i) => {
        const say = clamp01(1 - Math.abs(s - i - 0.4) / 0.62), hear = clamp01(1 - Math.abs(s - i + 0.6) / 0.62), told = smooth((s - i - 0.95) / 0.3), x = (i - 2) * 0.78;
        const pose: ToyPose = { side: -0.16 * say + 0.12 * hear, twist: 0.5 * say, head: { yaw: 0.55 * say - 0.25 * hear, roll: 0.14 * hear }, arms: [hear > 0.25 ? { to: [-0.3, 1.47, 0.0], pole: [-1, -0.4, -0.1] } : told > 0.3 ? { to: [-0.24 - 0.16 * told, 1.2 + 0.12 * told, 0.24], pole: [-0.6, -1, 0] } : { to: [-0.24, 0.93, 0.06], pole: [-1, 0.1, -0.4] }, say > 0.25 ? { to: [0.2, 1.36, 0.29], pole: [1, -0.6, 0.2] } : told > 0.3 ? { to: [0.24 + 0.16 * told, 1.2 + 0.12 * told, 0.24], pole: [0.6, -1, 0] } : { to: [0.24, 0.93, 0.06], pole: [1, 0.1, -0.4] }], hip: 0.03 * told * Math.abs(Math.sin(t * 9 + i)), face: hear > 0.3 ? { open: 0.6 * hear, brow: 1, smile: 0.5 } : say > 0.25 ? { smile: 0.7, open: 0.4 * clamp01(Math.sin(t * 17)) } : told > 0.3 ? { smile: 1, open: 0.7 * clamp01(0.5 + Math.sin(t * 11 + i)), brow: 1, blush: 0.7 } : { smile: 0.4, brow: 0.3 } };
        return <Man key={i} look={l} at={[x, 0, 0.1]} yaw={0.05} pose={pose} eyes={{ open: 0.95, yaw: 0.45 * say - 0.4 * hear }} onHead={i === 1 ? <Glasses /> : undefined} hands={[...(hear > 0.25 ? [{ i: 0 as const, dir: [0.05, 1, 0.1] as V3, up: [-0.5, 0, -1] as V3 }] : []), ...(say > 0.25 ? [{ i: 1 as const, dir: [-0.1, 1, 0.1] as V3, up: [1, 0, 0.6] as V3, pose: "flat" as const }] : []), ...(told > 0.3 ? [{ i: 0 as const, dir: [-0.5, 0.5, 0.6] as V3, up: [-0.4, -1, 0.2] as V3 }, { i: 1 as const, dir: [0.5, 0.5, 0.6] as V3, up: [0.4, -1, 0.2] as V3 }] : say < 0.25 && hear < 0.25 ? [{ i: 0 as const, dir: [0.75, -0.5, 0.5] as V3, up: [-0.6, 0.2, 0.6] as V3 }, { i: 1 as const, dir: [-0.75, -0.5, 0.5] as V3, up: [0.6, 0.2, 0.6] as V3 }] : [])]} />;
      })}
      <Bubble at={[bx, 2.34 + 0.03 * Math.sin(t * 5), 0.1]} s={0.78 * pop(t, T.hon.start - 0.05)} L={0.55 + 0.62 * s} t={t} />
    </Studio>
  );
};
const shelfWall = (name: string, w: number, h: number, tones: string[], x0 = 0, back = "#8C6B52", board = "#A9805F", seed = "a") => build(`wt-sh-${name}`, () => {
  const o: Part[] = [{ g: BX(w, h, 0.06), c: back, at: [x0, h / 2, -0.2] }], rows = Math.floor(h / 0.44);
  for (let r = 0; r <= rows; r++) o.push({ g: BX(w, 0.04, 0.4, 0.008), c: board, at: [x0, r * 0.44 + 0.04, 0] });
  for (const s of [-1, 1]) o.push({ g: BX(0.05, h, 0.4), c: board, at: [x0 + (s * w) / 2, h / 2, 0] });
  for (let r = 0; r < rows; r++) { let x = x0 - w / 2 + 0.05; for (let i = 0; x < x0 + w / 2 - 0.12; i++) { const bw = 0.05 + 0.05 * random(`${seed}w${r}${i}`), bh = 0.27 + 0.09 * random(`${seed}h${r}${i}`), tl = random(`${seed}t${r}${i}`) > 0.93 ? 0.16 : 0; if (random(`${seed}g${r}${i}`) > 0.06) o.push({ g: BX(Math.round(bw * 100) / 100, Math.round(bh * 50) / 50, 0.27, 0.007), c: tones[Math.floor(random(`${seed}c${r}${i}`) * tones.length)], at: [x + bw / 2, r * 0.44 + 0.06 + bh / 2, 0.02], rot: [0, 0, tl] }); x += bw + 0.008 + (tl ? 0.05 : 0); } }
  return o;
});
const DUST = ["#B9A07E", "#C9B18C", "#A98F70", "#D6C3A2", "#98806A", "#BFAE96"], BRIGHT = ["#E0604F", "#2FA39A", "#F2C230", "#4F74B5", "#8A6FC2", "#F28C38", "#F3EDE2"];
const boardGeo = () => build("wt-board", () => {
  const o: Part[] = [{ g: BX(2.5, 1.75, 0.07, 0.02), c: "#7E5638", at: [0, 0, 0] }, { g: BX(2.36, 1.61, 0.08, 0.01), c: "#D8A874", at: [0, 0, 0.008] }];
  for (let i = 0; i < 6; i++) { const x = -0.86 + (i % 3) * 0.52, y = i < 3 ? 0.38 : -0.36, r = 0.06 * (random(`bd${i}`) - 0.5); o.push({ g: BX(0.46, 0.5, 0.012), c: "#FFFFFF", at: [x, y, 0.056], rot: [0, 0, r] }, { g: BX(0.4, 0.34, 0.014), c: ["#BFE3F6", "#F6D9B8", "#CFE3C4", "#D9CDEB", "#F7CFCB", "#BFE3F6"][i], at: [x, y + 0.05, 0.058], rot: [0, 0, r] }, { g: BX(0.4, 0.06, 0.016), c: "#8FA08A", at: [x, y - 0.09, 0.059] }, { g: BX(0.045, 0.2, 0.02), c: "#6E7FA5", at: [x + 0.1, y + 0.03, 0.06] }, { g: BX(0.1, 0.05, 0.024), c: "#3F5480", at: [x + 0.1, y + 0.14, 0.06] }, { g: BX(0.2, 0.07, 0.02), c: "#F4F7FA", at: [x - 0.06, y - 0.03, 0.06] }, { g: SP(0.022), c: "#D7263D", at: [x, y + 0.23, 0.075] }); }
  return o;
});
const Archive: React.FC<ShotP> = ({ t, T }) => {
  const open = smooth((t - T.still - 0.28) / 0.85), inn = smooth((t - T.behind + 0.1) / 1.3), sh = clamp01((t - T.but2 - 0.05) / 0.35);
  const cam = shotAt(t, [{ at: 0, c: [-0.42, 1.28, -0.4], h: 1.9, yaw: -0.3, pitch: 0.1 }, { at: T.but2 - 0.1, dur: 1.9, c: [-0.4, 1.32, -0.4], h: 1.7, yaw: -0.12, pitch: 0.08 }, { at: T.which - 0.3, dur: 0.65, c: [-0.3, 1.52, -1], h: 1.6, yaw: 0.12, pitch: 0.02 }, { at: T.when - 0.2, dur: 0.6, c: [0.62, 1.52, -1], h: 1.4, yaw: -0.1, pitch: 0.02 }, { at: T.still - 0.05, dur: 0.6, c: [0.1, 1.3, -1.2], h: 2.6, yaw: -0.06, pitch: 0.08 }, { at: T.behind - 0.2, dur: 1.9, c: [0.05, 1.2, -3.2], h: 2.35, yaw: 0.05, pitch: 0.08 }]);
  const q = (i: number) => pop(t, T.which - 0.12 + i * 0.09), sci = t > T.still + 0.2, shake = sh > 0 && t < T.confirm ? 0.16 * Math.sin(t * 19) : 0;
  const rp: ToyPose = open > 0.03 ? { arms: [HANG, HANG], face: WOW } : { lean: -0.03, head: { pitch: 0.04, yaw: t > T.which - 0.3 ? 0.5 : 0.1, roll: 0.05 }, arms: [{ to: [-0.21, 1.3 + 0.05 * shake, 0.3], pole: [-1, -0.6, 0] }, { to: [0.21, 1.3 + 0.05 * shake, 0.3], pole: [1, -0.6, 0] }], face: { smile: -0.7, worry: 1, brow: 0.5 } };
  const meas = 0.5 + 0.5 * Math.sin(t * 2.4);
  return (
    <>
      <Studio view={cam} floor={false} bg="#6E5646" at={[0, 1.1, lerp(-0.6, -2.8, inn)]} area={2.8} ambient={0.8} light={2.5} keyDir={[2.4, 5.5, 5.5]}>
        <RBox at={[0, -0.05, 4.75]} size={[9, 0.1, 18.5]} r={0.02} mat={clay("#9C6F4E")} /><RBox at={[0, 3.35, -1.62]} size={[9, 1.4, 0.3]} r={0.02} mat={clay("#A88468")} />
        <Built g={shelfWall("dustL", 2.6, 2.65, DUST, -2.42)} at={[0, 0, -1.6]} /><Built g={shelfWall("dustR", 2.6, 2.65, DUST, 2.42, "#8C6B52", "#A9805F", "b")} at={[0, 0, -1.6]} />
        <group position={[2.62 * open, 1.5, -1.34]}><Built g={boardGeo()} />{Array.from({ length: 6 }, (_, i) => q(i) > 0.02 && t < T.still + 1.4 ? <group key={i} position={[-0.86 + (i % 3) * 0.52, i < 3 ? 0.42 : -0.32, 0.1]} scale={Math.min(1.1, q(i))}><Words h={0.36} color="#D7263D">?</Words></group> : null)}
          <group position={[0.84, 0.02, 0.09]}><Page n="?" month="" s={0.62 * (0.94 + 0.06 * Math.min(1, pop(t, T.when - 0.1)))} rot={[0, 0, 0.03 * Math.sin(t * 12) * during(t, T.when - 0.1, T.when + 0.7)]} rings ink="#D7263D" /></group></group>
        {/* what the board hid: the science of waiting, at work */}
        {sci ? <>
          <Built g={shelfWall("bright", 5.4, 3.5, BRIGHT, 0, "#EAD8BC", "#F6EBD8", "c")} at={[0, 0, -5.1]} /><RBox at={[0, -0.02, -3.6]} size={[5.6, 0.1, 3.6]} r={0.02} mat={clay("#D9A877")} /><Built g={plantGeo()} at={[-1.25, 0, -4.4]} />
          <RBox at={[0, 0.16, -3.45]} size={[0.8, 0.26, 0.6]} r={0.04} mat={clay("#4F74B5")} />
          <Waiter at={[0, 0.29, -3.5]} pose={{ arms: [{ to: [-0.24, 0.93, 0.06], pole: [-1, 0.1, -0.4] }, { to: [0.24, 0.93, 0.06], pole: [1, 0.1, -0.4] }], head: { roll: 0.05 * Math.sin(t * 2) }, face: { smile: 0.6, brow: 0.6 } }} eyes={{ open: 0.9, yaw: 0.45 * Math.sin(t * 1.8), pitch: -0.2 }} L={1.2} t={t} then={[[0, 0.75, 0.22], [0, 0.45, 0.24], [0, 0.1, 0.36], [0, -0.14, 0.5]]} hands={[{ i: 0, dir: [0.75, -0.5, 0.5], up: [-0.6, 0.2, 0.6] }, { i: 1, dir: [-0.75, -0.5, 0.5], up: [0.6, 0.2, 0.6] }]} />
          <RBox at={[0.19, 1.13, -3.18]} size={[0.045, 1.05, 0.006]} r={0.002} mat={clay(SIGN)} />{Array.from({ length: 17 }, (_, i) => <RBox key={i} at={[0.2, 0.63 + i * 0.0625, -3.176]} size={[i % 4 ? 0.02 : 0.034, 0.006, 0.004]} r={0.001} mat={clay(INK)} shadow={false} />)}
          <Man look={{ top: "#FFFFFF", legs: "#5A5166", hair: "#6B3A2E", style: "bun", logo: false }} at={[0.74, 0, -3.12]} yaw={-1.05} pose={{ lean: 0.1, arms: [{ to: [-0.1, 1.45, 0.42], pole: [-1, -0.5, 0] }, { to: [0.18, 1.0 + 0.1 * meas, 0.4], pole: [1, -0.5, 0] }], head: { pitch: 0.05 }, face: { smile: 0.7, brow: 0.5 } }} eyes={{ open: 0.95, yaw: 0.1, pitch: -0.1 }} onHead={<Glasses />} onTorso={<CoatFront shirt="#2FA39A" />}><CoatSkirt /></Man>
          <Man look={{ top: "#FFFFFF", legs: "#3F4E7A", hair: "#2C2430", style: "short", logo: false, skin: "#C98F66" }} at={[-0.82, 0, -3.15]} yaw={0.85} pose={{ arms: [{ to: [-0.12, 1.12, 0.33], pole: [-1, -0.6, 0] }, { to: [0.1 + 0.03 * Math.sin(t * 14), 1.2 + 0.02 * Math.cos(t * 11), 0.34], pole: [1, -0.6, 0] }], head: { pitch: 0.1 }, face: { smile: 0.5 } }} eyes={{ open: 0.9, pitch: -0.2 }} onHead={<Glasses />} onTorso={<CoatFront shirt="#F2C230" />}><CoatSkirt /><RBox at={[-0.02, 1.16, 0.44]} size={[0.28, 0.36, 0.015]} r={0.005} rot={[-0.7, 0, 0]} mat={clay("#B9804F")} /><RBox at={[-0.02, 1.166, 0.452]} size={[0.24, 0.31, 0.008]} r={0.003} rot={[-0.7, 0, 0]} mat={clay("#FFFFFF")} /></Man>
          {[[-1.55, -3.0], [1.62, -3.6], [1.5, -2.9]].map(([x, z], j) => Array.from({ length: 6 + j }, (_, i) => <RBox key={`${j}${i}`} at={[x + 0.03 * Math.sin(i * 2 + j), 0.09 + i * 0.09, z]} size={[0.42, 0.08, 0.3]} r={0.012} rot={[0, 0.5 * (random(`st${j}${i}`) - 0.5), 0]} mat={clay(BRIGHT[(i + j * 2) % 7])} />))}
        </> : null}
        {/* the archivist: the box is empty but for a moth */}
        <Man look={{ top: "#7A8C5A", legs: "#5A4A42", hair: "#B9B2AE", style: "bun", logo: false, shoes: "#6B4A3A" }} at={[lerp(-0.72, -1.5, smooth((t - T.which + 0.35) / 0.5)), 0, -0.55]} yaw={0.22} pose={rp} eyes={{ open: 0.9, pitch: 0.05, yaw: 0.2 }} onHead={<Glasses />} hands={open > 0.03 ? [] : [{ i: 0, dir: [0.35, 0.5, 0.6], up: [-0.8, 0.3, 0.2] }, { i: 1, dir: [-0.35, 0.5, 0.6], up: [0.8, 0.3, 0.2] }]}>
          {open > 0.03 ? null : <group position={[0, 1.3 + 0.05 * shake, 0.42]} rotation={[Math.PI - 0.45 + 0.1 * shake, 0, shake * 0.4]}><Built g={build("wt-box", () => [{ g: BX(0.42, 0.02, 0.3), c: "#C8935E", at: [0, -0.13, 0] }, { g: BX(0.42, 0.26, 0.02), c: "#D9A871", at: [0, 0, 0.14] }, { g: BX(0.42, 0.26, 0.02), c: "#D9A871", at: [0, 0, -0.14] }, { g: BX(0.02, 0.26, 0.3), c: "#CD9C66", at: [0.2, 0, 0] }, { g: BX(0.02, 0.26, 0.3), c: "#CD9C66", at: [-0.2, 0, 0] }, { g: BX(0.42, 0.02, 0.16), c: "#E2B581", at: [0, 0.15, 0.21], rot: [0.5, 0, 0] }])} /></group>}
        </Man>
        {t > T.but2 + 0.3 && t < T.which + 0.3 ? <Moth t={t} at={[-0.62 + 0.42 * smooth((t - T.but2 - 0.3) / 1.4) + 0.05 * Math.sin(t * 6), 1.0 + 0.72 * smooth((t - T.but2 - 0.5) / 1.3) + 0.05 * Math.sin(t * 9), 0.0]} /> : null}
      </Studio>
      <Stamp x={555} y={985} on={clamp01((t - T.confirm) / 0.16) * (1 - ramp(t, T.still - 0.1, 0.2))} color="#D7263D" size={56}>չստուգված պատմություն</Stamp>
      <Tag x={540} y={236} on={lab(t, T.which - 0.15, T.when - 0.12)} size={52}>ո՞ր օդանավակայանն էր</Tag><Tag x={540} y={236} on={lab(t, T.when - 0.05, T.still)} size={60}>ե՞րբ</Tag><Tag x={540} y={236} on={pop(t, T.well - 0.1)} size={52} bg={GOL}>լավ ուսումնասիրված</Tag>
    </>
  );
};
const Moth: React.FC<{ at: V3; t: number }> = ({ at, t }) => <group position={at} rotation={[0.5, 0.4 * Math.sin(t * 3), 0]} scale={1.5}><Seg a={[0, -0.03, 0]} b={[0, 0.03, 0]} r={0.011} mat={clay("#7A6452")} />{[-1, 1].map((s) => <group key={s} rotation={[0, s * (0.5 + 0.7 * Math.sin(t * 34)), 0]}><Ball at={[s * 0.045, 0.014, 0]} r={[0.045, 0.034, 0.004]} mat={clay("#E9DBC2", { emissive: "#E9DBC2", glow: 0.2 })} /><Ball at={[s * 0.034, -0.022, 0]} r={[0.03, 0.024, 0.004]} mat={clay("#D3BF9F")} /></group>)}</group>;

// ================================================================ empty and busy: a waiting room
// a clock of dough: `sag` lets its lower half run down like gum, `wide` pulls it apart sideways; its outline, its marks and its hands follow
const doughBase = () => once("wt-dough", () => {
  const disc = new THREE.RingGeometry(0.001, 1.0, 64, 16).translate(0, 0, 0.07), rim = new THREE.TorusGeometry(1.03, 0.115, 14, 80), back = new THREE.RingGeometry(0.001, 1.0, 48, 6).rotateY(Math.PI).translate(0, 0, -0.05);
  const g = build("wt-doughG", () => [{ g: rim, c: INKY.teal }, { g: disc, c: "#FFFFFF" }, { g: back, c: INKY.teal }, ...Array.from({ length: 12 }, (_, i): Part => { const a = (i * Math.PI) / 6; return { g: BX(i % 3 ? 0.05 : 0.085, i % 3 ? 0.11 : 0.18, 0.02), c: INK, at: [0.82 * Math.sin(a), 0.82 * Math.cos(a), 0.082], rot: [0, 0, -a] }; })]);
  return { g, p: (g.attributes.position.array as Float32Array).slice() };
});
const dough = (x: number, y: number, z: number, sag: number, wide: number): V3 => {
  const u = clamp01((0.4 - y) / 1.55), n = Math.pow(Math.sin(Math.PI * u), 1.4);
  return [x * (1 + 1.3 * wide) * (1 - 0.4 * sag * n), (y - sag * 2.1 * Math.pow(u, 1.7)) / (1 + 0.5 * wide), z + 0.25 * sag * u * u];
};
const Dough: React.FC<{ at: V3; r: number; yaw?: number; sag?: number; wide?: number; min?: number; hour?: number }> = ({ at, r, yaw = 0, sag = 0, wide = 0, min = 0, hour = 1.1 }) => {
  const B = doughBase();
  const g = useMemo(() => { const x = new THREE.BufferGeometry(); x.setAttribute("position", new THREE.BufferAttribute(B.p.slice(), 3)); x.setAttribute("normal", B.g.attributes.normal); x.setAttribute("color", B.g.attributes.color); return x; }, [B]);
  const P = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < P.count; i++) { const q = dough(B.p[i * 3], B.p[i * 3 + 1], B.p[i * 3 + 2], sag, wide); P.setXYZ(i, q[0], q[1], q[2]); }
  P.needsUpdate = true; g.computeBoundingSphere();
  const hand = (a: number, L: number, w: number, c: string, z: number) => { const q = [0, 0.5, 1].map((k) => dough(Math.sin(a) * L * k, Math.cos(a) * L * k, z, sag, wide)); return <><Seg a={q[0]} b={q[1]} r={w} mat={clay(c)} shadow={false} /><Seg a={q[1]} b={q[2]} r={w} mat={clay(c)} shadow={false} /></>; };
  return <group position={at} rotation={[0, yaw, 0]} scale={r}><mesh geometry={g} material={painted(0.35, { coat: 0.4 })} castShadow receiveShadow frustumCulled={false} />{hand(hour, 0.42, 0.045, INK, 0.1)}{hand(min, 0.7, 0.034, "#D7263D", 0.125)}<Ball at={dough(0, 0, 0.13, sag, wide)} r={0.065} mat={clay("#D7263D")} shadow={false} /></group>;
};
const roomGeo = () => build("wt-room", () => {
  const o: Part[] = [{ g: BX(12, 4.6, 0.2), c: "#B8B0DE", at: [0, 2.3, -1.3] }, { g: BX(12, 1.05, 0.24), c: "#8C82BE", at: [0, 0.52, -1.28] }, { g: BX(12, 0.07, 0.3, 0.02), c: "#F3EFFB", at: [0, 1.07, -1.26] }, { g: BX(12, 0.1, 16.2), c: "#B07B51", at: [0, -0.06, 5.9] }];
  for (let i = -7; i < 8; i++) o.push({ g: BX(0.76, 0.02, 8), c: i % 2 ? "#C48F62" : "#BB8658", at: [i * 0.78, 0.0, 1.8] });
  o.push({ g: BX(1.34, 1.34, 0.08, 0.02), c: "#FFFFFF", at: [-1.95, 1.95, -1.18] }, { g: BX(1.18, 1.18, 0.09), c: "#BFE3F6", at: [-1.95, 1.95, -1.175] }, { g: BX(1.18, 0.34, 0.1), c: "#A9C58B", at: [-1.95, 1.53, -1.174] }, { g: BX(0.06, 1.18, 0.11), c: "#FFFFFF", at: [-1.95, 1.95, -1.17] }, { g: BX(1.5, 0.07, 0.2, 0.02), c: "#FFFFFF", at: [-1.95, 1.27, -1.12] });
  return o;
});
const CH = "#E9785C";
const Room: React.FC<{ children?: React.ReactNode }> = ({ children }) => <><Built g={roomGeo()} mat={painted(0.75)} /><Built g={plantGeo()} at={[1.75, 0, -0.85]} /><Painting at={[-0.14, 1.8, -1.2]} h={0.6} />{children}</>;
const Book3: React.FC<{ at: V3; t: number }> = ({ at, t }) => { const f = smooth(clamp01(frac(t / 1.7) * 2.4)); return <group position={at} rotation={[-0.75, 0, 0]}>{[-1, 1].map((s) => <group key={s} rotation={[0, s * -0.22, 0]}><RBox at={[s * 0.115, 0, 0]} size={[0.23, 0.31, 0.018]} r={0.006} mat={clay("#D8574A")} /><RBox at={[s * 0.108, 0, 0.018]} size={[0.205, 0.285, 0.022]} r={0.006} mat={clay("#FFFDF6")} />{[0.09, 0.05, 0.01, -0.03, -0.07].map((y) => <RBox key={y} at={[s * 0.108, y, 0.03]} size={[0.15, 0.009, 0.003]} r={0.001} mat={clay("#B9B2BE")} shadow={false} />)}</group>)}<group rotation={[0, -Math.PI * f, 0]} position={[0, 0, 0.032]}><RBox at={[0.1, 0, 0]} size={[0.2, 0.28, 0.003]} r={0.001} mat={clay("#FFFFFF")} /></group></group>; };
const SITF: [{ p: V3 }, { p: V3 }] = [{ p: [-0.1, 0, 0.4] }, { p: [0.1, 0, 0.4] }];
const LAP: V3[] = [[0, 0.7, 0.23], [0, 0.625, 0.38], [0, 0.52, 0.53], [0.0, 0.26, 0.58], [0.02, 0.06, 0.66], [0.06, 0.045, 0.84], [-0.1, 0.045, 1.02], [-0.4, 0.045, 1.05], [-0.75, 0.045, 0.9]];
const TwoChairs: React.FC<ShotP> = ({ t, T }) => {
  const a = T.emp.start, k = smooth((t - a) / (T.idle - a + 0.7)), look = Math.sin(t * 0.9);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.75, yaw: -0.16, pitch: 0.14 }, { at: a, dur: 2.2, c: [0.1, 1.08, 0], h: 2.5, yaw: 0.0 }, { at: T.busy - 0.25, dur: 0.8, c: [0.56, 1.06, 0.1], h: 1.62, yaw: 0.26, pitch: 0.1 }, { at: T.idle - 0.4, dur: 0.75, c: [-0.52, 0.86, 0.25], h: 1.92, yaw: -0.2, pitch: 0.16 }]);
  const hp: ToyPose = { hip: -0.335, feet: [SITF[0], { p: SITF[1].p, pitch: -0.3 * Math.max(0, Math.sin(t * 6)) } as { p: V3 }], lean: 0.1, head: { pitch: 0.02, yaw: 0.35 * look, roll: 0.16 }, arms: [{ to: [-0.17, 1.02, 0.31], pole: [-1, -0.7, 0.2] }, { to: [0.2, 0.62, 0.3], pole: [1, -0.4, -0.3] }], face: { ...BORED, smile: -0.8 } };
  const rp: ToyPose = { hip: -0.335, feet: SITF, lean: 0.03, head: { pitch: 0.26, yaw: 0.05 * Math.sin(t) }, arms: [{ to: [-0.17, 0.88, 0.32], pole: [-1, -0.5, 0] }, { to: [0.17, 0.88, 0.32], pole: [1, -0.5, 0] }], face: { smile: 1, brow: 0.6 + 0.4 * Math.sin(t * 2), blush: 0.6 } };
  return (
    <>
      <Studio view={cam} floor={false} bg="#B8B0DE" at={[0, 0.9, 0.2]} area={2.3} ambient={0.75} light={2.5} keyDir={[-2.6, 5.2, 5]}>
        <Room /><Clock at={[1.2, 1.84, -1.12]} r={0.21} min={8 + (t - a) * 0.5} />{[-0.58, 0.58].map((x) => <Chair key={x} at={[x, 0, -0.08]} color={CH} />)}
        <Waiter at={[-0.58, 0, 0]} pose={hp} L={0.35 + 1.75 * k} t={t} then={LAP} eyes={{ open: 0.42, yaw: 0.45 * look, pitch: 0.1 }} hands={[{ i: 0, dir: [0.45, 0.85, -0.05], up: [-0.6, 0.2, 0.7], pose: "fist" }, { i: 1, dir: [-0.2, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }]} />
        <Man look={PAL} at={[0.58, 0, 0]} pose={rp} eyes={{ open: 0.8, yaw: 0.25 * Math.sin(t * 3.4), pitch: -0.4 }} hands={[{ i: 0, dir: [0.35, 0.3, 0.7], up: [-0.8, 0.1, 0.3] }, { i: 1, dir: [-0.35, 0.3, 0.7], up: [0.8, 0.1, 0.3] }]}><Book3 at={[0, 0.94, 0.42]} t={t} /></Man>
      </Studio>
      <Tag x={540} y={236} on={lab(t, a + 0.1, T.busy - 0.1)} size={52}>Դեյվիդ Մայստեր, 1985</Tag>
      <Tag x={Math.max(260, Math.min(790, screenOf([0.58, 1.5, 0], cam).x + 90))} y={368} on={lab(t, T.busy - 0.05, T.idle - 0.4)} size={54} bg={GOL}>զբաղված</Tag><Tag x={Math.max(260, Math.min(800, screenOf([-0.58, 1.5, 0], cam).x - 165))} y={368} on={pop(t, T.idle - 0.1)} size={54} bg={STANDL}>դատարկ</Tag>
    </>
  );
};
const Sagging: React.FC<ShotP> = ({ t, T }) => {
  const s = smooth((t - T.minute + 0.75) / 1.45), sag = s + 0.05 * Math.sin(t * 5) * s, at: V3 = [-0.7, 0, -0.3], yaw = 0.62, tw = t * 7, slow = t < T.minute ? (t - T.nothing) * 0.5 : (T.minute - T.nothing) * 0.5 + 0.12 * Math.sin((t - T.minute) * 9) * (1 - s * 0.6), low = 1.52 - 0.75 * sag;
  const cam = shotAt(t, [{ at: 0, c: [-0.56, 1.02, 0], h: 1.42, yaw: 0.52, pitch: 0.1 }, { at: T.nothing - 0.1, dur: 1.6, c: [-0.52, 1.1, 0], h: 1.3, yaw: 0.34 }, { at: T.clock - 0.6, dur: 0.9, c: [0.02, 1.2, 0], h: 1.86, yaw: 0.12, pitch: 0.06 }, { at: T.minute - 0.3, dur: 1.4, c: [0.05, 1.06, 0], h: 2.1, yaw: 0.0, pitch: 0.08 }]);
  const pose: ToyPose = { hip: -0.335, feet: [SITF[0], SITF[1]], lean: 0.16, head: { pitch: -0.02 + 0.14 * s, roll: 0.05 * Math.sin(t * 2), yaw: 0.42 }, arms: [{ to: [-0.08, lerp(0.8 + 0.035 * Math.sin(tw), 1.0, s), 0.36 + 0.03 * Math.cos(tw) * (1 - s)], pole: [-1, -0.5, -0.1] }, { to: [0.08, lerp(0.8 - 0.035 * Math.sin(tw), 1.0, s), 0.36 - 0.03 * Math.cos(tw) * (1 - s)], pole: [1, -0.5, -0.1] }], face: { smile: -0.6, open: 0.45 * s, brow: lerp(0, 1.2, s), worry: 1 } };
  return (
    <>
    <Studio view={cam} floor={false} bg="#B8B0DE" at={[0, 0.9, 0.2]} area={2.3} ambient={0.72} light={2.5} keyDir={[-2.2, 5.4, 5]}>
      <Room /><Chair at={[at[0] - 0.05, 0, at[2] - 0.07]} yaw={yaw} color={CH} />
      <RBox at={[0.75, 2, -0.45]} size={[1.18, 4, 0.5]} r={0.03} mat={clay("#F0C27A")} /><RBox at={[0.75, 0.26, -0.06]} size={[1.0, 0.07, 0.42]} r={0.02} mat={clay("#8A5A3A")} />
      <Dough at={[0.72, 1.62, -0.13]} r={0.42} yaw={-0.12} sag={sag} min={slow} hour={-1.0} />
      <Waiter at={at} yaw={yaw} pose={pose} L={0.8 + 0.12 * (t - T.nothing) + 0.8 * s} t={t} then={LAP} eyes={see(at, yaw, pose, [0.72, low + 0.1, 0.1], { open: lerp(0.62, 1, s) })} hands={[s > 0.5 ? { i: 0, dir: [-0.1, 1, 0.1], up: [0, 0.1, -1] } : { i: 0, dir: [0.9, 0.1, 0.3], up: [0, 0.6, 1], pose: "fist" }, s > 0.5 ? { i: 1, dir: [0.1, 1, 0.1], up: [0, 0.1, -1] } : { i: 1, dir: [-0.9, 0.1, 0.3], up: [0, 0.6, 1], pose: "fist" }]} />
    </Studio>
    <Tag x={540} y={1070} on={lab(t, T.nothing + 0.15, T.clock + 0.1)} size={42}>մորուքը՝ թվացող ժամանակ</Tag>
    </>
  );
};
const labGeo = () => build("wt-lab", () => {
  const o: Part[] = [{ g: BX(12, 4.6, 0.2), c: "#A9D3D2", at: [0, 2.3, -1.5] }, { g: BX(12, 0.1, 16.4), c: "#7E99A8", at: [0, -0.06, 5.8] }, { g: BX(12, 0.16, 0.26), c: "#7FB3B4", at: [0, 0.08, -1.46] }, { g: BX(2.6, 0.06, 0.34, 0.01), c: "#FFFFFF", at: [-0.9, 2.12, -1.25] }, { g: BX(2.3, 1.3, 0.06, 0.02), c: "#FFFFFF", at: [1.6, 1.75, -1.38] }, { g: BX(2.16, 1.16, 0.07), c: "#F4FAFA", at: [1.6, 1.75, -1.377] }];
  for (let i = 0; i < 6; i++) { const x = -1.95 + i * 0.42, c = ["#F2C230", "#D8574A", "#8A6FC2", "#4F74B5", "#F28C38", "#2FA39A"][i], h = 0.22 + 0.1 * (i % 3); if (i % 2) o.push({ g: CY(0.1, h * 0.8, 24, 0.03), c, at: [x, 2.15 + h * 0.4, -1.25] }, { g: CY(0.03, 0.14, 16), c: "#E6F3F5", at: [x, 2.15 + h * 0.8 + 0.06, -1.25] }); else o.push({ g: CY(0.075, h, 24), c, at: [x, 2.15 + h / 2, -1.25] }, { g: CY(0.08, 0.03, 24), c: "#F4F7FA", at: [x, 2.165 + h, -1.25] }); }
  for (let i = 0; i < 5; i++) o.push({ g: SP(0.05), c: "#4F74B5", at: [0.85 + i * 0.36, 1.45 + 0.13 * i, -1.33], s: [1, 1, 0.3] }, { g: SP(0.05), c: "#EE4F8B", at: [0.85 + i * 0.36, 1.55 + 0.19 * i, -1.33], s: [1, 1, 0.3] });
  o.push({ g: BX(1.9, 0.02, 0.02), c: INK, at: [1.6, 1.3, -1.33] }, { g: BX(0.02, 0.9, 0.02), c: INK, at: [0.66, 1.75, -1.33] });
  for (let i = -9; i < 10; i++) for (let j = 0; j < 8; j++) o.push({ g: BX(0.62, 0.02, 0.62), c: (i + j) % 2 ? "#8FAAB8" : "#87A2B1", at: [i * 0.63, 0, -1.2 + j * 0.63] });
  return o;
});
// "I waited THIS long": everybody pulls the clock wider than it was, as anglers do with their fish
const Anglers: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.2, 1.24, 0], h: 2.35, yaw: 0.4, pitch: 0.1 }, { at: T.studies, dur: 1.9, c: [0.02, 1.2, 0], h: 2.62, yaw: 0.08, pitch: 0.12 }, { at: T.over + 0.3, dur: 1.9, c: [0.0, 1.16, 0], h: 2.55, yaw: -0.2, pitch: 0.09 }]);
  const who: [ToyLook, number, number, number][] = [[HERO, -1.24, 0.95, 0], [MOM, -0.33, 0.75, 1], [OLD, 0.56, 1.12, 2]];
  return (
    <>
      <Studio view={cam} floor={false} bg="#A9D3D2" at={[0, 0.9, 0]} area={2.8} ambient={0.75} light={2.5} keyDir={[2.6, 5.6, 5]}>
        <Built g={labGeo()} mat={painted(0.6)} />
        {who.map(([l, x, w, i]) => { const k = smooth((t - T.over + 0.15 - i * 0.24) / 0.55) + 0.05 * bump(t, T.over + 0.45 + i * 0.24, 0.4), wide = 0.12 + w * 0.82 * k, r = 0.165, hx = r * 1.05 * (1 + 1.3 * wide) + 0.02, pose: ToyPose = { hip: 0.02 * k * Math.abs(Math.sin(t * 6 + i)) - 0.01, lean: -0.03 * k, head: { yaw: 0.12 * Math.sin(t * 3 + i), roll: 0.08 * Math.sin(t * 4 + i) }, arms: [{ to: [-hx, 1.14 + 0.05 * k, 0.27], pole: [-1, -0.7, 0] }, { to: [hx, 1.14 + 0.05 * k, 0.27], pole: [1, -0.7, 0] }], face: k > 0.4 ? { smile: i === 1 ? 0 : 1, open: 0.5 + 0.35 * Math.sin(t * 13 + i * 2), brow: 1, worry: i === 1 ? 1 : 0, blush: 0.6 } : { smile: -0.3, worry: 0.6 } };
          return <Man key={i} look={l} at={[x, 0, 0]} pose={pose} onHead={i === 2 ? <Glasses /> : undefined} eyes={{ open: 1, yaw: 0.15 * Math.sin(t * 2 + i) }} hands={[{ i: 0, dir: [0.25, 0.1, 0.9], up: [-1, 0.2, 0.2] }, { i: 1, dir: [-0.25, 0.1, 0.9], up: [1, 0.2, 0.2] }]}><Dough at={[0, 1.17 + 0.05 * k, 0.4]} r={r} wide={wide} min={1.1 + i} /></Man>; })}
        <Man look={{ top: "#FFFFFF", legs: "#5A5166", hair: "#2C2430", style: "short", logo: false, skin: "#C98F66" }} at={[1.33, 0, 0.12]} yaw={-0.42} pose={{ arms: [{ to: [-0.1, 1.16, 0.34], pole: [-1, -0.6, 0] }, { to: [0.2, 0.96, 0.2], pole: [1, 0, -0.4] }], head: { yaw: -0.32 + 0.2 * Math.sin(t * 2.4), roll: -0.08 }, face: t > T.over + 0.5 ? { smile: 0.2, brow: 1, worry: 0.4 } : { smile: 0.5 } }} eyes={{ open: 0.9, yaw: -0.4 }} onHead={<Glasses />} onTorso={<CoatFront shirt="#2FA39A" />} hands={[{ i: 0, dir: [0.2, 0.7, 0.6], up: [-0.3, -0.5, 0.8], pose: "fist" }]}><CoatSkirt /><Dough at={[-0.06, 1.36, 0.42]} r={0.125} min={1.4} yaw={0.3} /></Man>
      </Studio>
      <Tag x={400} y={380} on={pop(t, T.over)} size={50} bg={STANDL}>թվացող</Tag><Tag x={815} y={380} on={pop(t, T.studies + 0.5)} size={50} bg={GOL}>իրական</Tag><Tag x={850} y={1075} on={pop(t, T.over)} size={32}>սխեմա</Tag>
    </>
  );
};

// ================================================================ the other rules
const shelterGeo = () => build("wt-shelter", () => [...[[-1.35, -0.62], [1.35, -0.62], [-1.35, 0.32], [1.35, 0.32]].map(([x, z]): Part => ({ g: CY(0.04, 2.35, 16), c: "#3E5FA3", at: [x, 1.17, z] })), { g: BX(3.0, 0.1, 1.25, 0.04), c: "#3E5FA3", at: [0, 2.38, -0.14] }, { g: BX(3.06, 0.12, 0.05), c: "#2F4A82", at: [0, 2.36, 0.5] }, { g: BX(2.0, 0.07, 0.36, 0.02), c: "#B97A4A", at: [0.1, 0.46, -0.42] }, { g: BX(2.0, 0.07, 0.05, 0.02), c: "#B97A4A", at: [0.1, 0.78, -0.58] }, ...[-0.7, 0.9].map((x): Part => ({ g: BX(0.06, 0.44, 0.3), c: "#3B4452", at: [x, 0.22, -0.42] }))]);
const BusStop: React.FC<ShotP> = ({ t, T }) => {
  const a = T.rul.start, fl = clamp01((t - T.known + 0.12) / 0.3), known = fl > 0.5, z = smooth((t - T.known - 0.1) / 0.32), L = lerp(0.9 + 0.32 * (t - a), 0.07, z), peer = t < T.unk ? 1 : 0.4 + 0.6 * clamp01(Math.sin((t - T.unk) * 2.2));
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.25, 0], h: 3.3, yaw: -0.36, pitch: 0.09 }, { at: a, dur: 1.9, c: [-0.15, 1.22, 0], h: 2.75, yaw: -0.14 }, { at: T.known - 0.35, dur: 0.8, c: [-0.32, 1.32, 0], h: 2.3, yaw: 0.16, pitch: 0.06 }]);
  const hp: ToyPose = { feet: known ? tap(t, 0) : tap(t, 6), hip: known ? 0.03 * Math.abs(Math.sin(t * 7)) - 0.02 : 0, side: known ? 0 : 0.06, head: { yaw: known ? -0.42 : 0.75 * peer, pitch: known ? -0.1 : 0.05 }, arms: [known ? { to: [-0.3, 1.5, 0.22], pole: [-1, -0.5, 0] } : { to: [-0.24, 0.93, 0.06], pole: [-1, 0.1, -0.4] }, known || peer < 0.5 ? HANG : { to: [0.16, 1.67, 0.2], pole: [1, 0.1, 0.1] }], face: known ? (z < 1 ? WOW : GLAD) : { ...BORED, worry: 1 } };
  const op: ToyPose = { hip: -0.335, feet: SITF, lean: known ? 0 : 0.12, head: { yaw: known ? -0.5 : 0.3 * Math.sin(t * 1.4), pitch: known ? -0.15 : 0.1 }, arms: [{ to: [-0.12, 0.64, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.12, 0.64, 0.3], pole: [1, -0.4, -0.3] }], face: known ? GLAD : BORED };
  return (
    <>
      <Studio view={cam} floor={false} bg="#CFE8F6" at={[0, 1, 0]} area={3.6} ambient={0.8} light={2.5}>
        <Sky c={SKY} /><group position={[-2.5, -0.14, 2.5]}><Street snow={0} lit={0} parked={false} /></group><Built g={shelterGeo()} mat={painted(0.4, { coat: 0.4 })} at={[0, 0, -0.28]} /><Trees at={[[2.75, 0.1, 0.85]]} />
        <group position={[-0.98, 0, 0.28]}><Seg a={[0, 0, 0]} b={[0, 1.7, 0]} r={0.032} mat={clay("#3B4452")} /><group position={[0, 1.92, 0]} rotation={[fl * Math.PI * 2, 0, 0]}><Panel at={[0, 0, 0]} w={0.82} h={0.36} text={known ? "5 րոպե" : "? րոպե"} th={0.28} /></group></group>
        <Waiter at={[0.02, 0, 0.22]} yaw={-0.08} pose={hp} L={L} t={t} eyes={{ open: known ? 1 : 0.6, yaw: known ? -0.4 : 0.5 * peer }} hands={[known ? { i: 0, dir: [-0.1, 1, 0], up: [0, 0, -1] } : { i: 0, dir: [0.75, -0.5, 0.5], up: [-0.6, 0.2, 0.6] }, ...(known || peer < 0.5 ? [] : [{ i: 1 as const, dir: [-0.9, 0.12, 0.3] as V3, up: [0, 1, 0.3] as V3, pose: "flat" as const }])]} />
        <Waiter look={OLD} at={[0.78, 0.045, -0.58]} yaw={-0.05} pose={op} L={L * 0.8} t={t} then={LAP} eyes={{ open: known ? 0.95 : 0.4, yaw: known ? -0.4 : 0 }} onHead={<Glasses />} hands={[{ i: 0, dir: [0.2, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }, { i: 1, dir: [-0.2, -0.3, 1], up: [0, 1, 0.3], pose: "flat" }]} />
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.unk - 0.1, T.known - 0.15)} size={56} bg={STANDL}>անորոշ</Tag><Tag x={540} y={236} on={pop(t, T.known)} size={56} bg={GOL}>հայտնի</Tag>
    </>
  );
};
const sheepBody = (c: string) => build(`wt-sheep-${c}`, () => { const o: Part[] = [{ g: SP(1), c, at: [0, 0.52, -0.02], s: [0.25, 0.23, 0.36] }]; for (let i = 0; i < 26; i++) { const a = random(`sa${i}`) * 6.28, b = random(`sb${i}`) * 2 - 1; o.push({ g: SP(1), c: i % 3 ? c : "#FFFDF8", at: [0.23 * Math.cos(a) * Math.sqrt(1 - b * b * 0.6), 0.54 + 0.2 * Math.sin(a) * Math.sqrt(1 - b * b * 0.6), -0.02 + 0.34 * b], s: [0.1, 0.095, 0.1] }); } for (const x of [-0.12, 0.12]) for (const z of [-0.2, 0.18]) o.push({ g: CY(0.034, 0.32, 10), c: "#3E343A", at: [x, 0.16, z] }); return o; });
const sheepHead = () => build("wt-sheepH", () => [{ g: SP(1), c: "#4A3E45", at: [0, 0, 0.06], s: [0.1, 0.105, 0.15], rot: [0.35, 0, 0] }, { g: SP(1), c: "#F4EEE2", at: [0, 0.1, -0.01], s: [0.11, 0.075, 0.09] }, ...[-1, 1].flatMap((s): Part[] => [{ g: SP(1), c: "#4A3E45", at: [s * 0.15, 0.03, -0.01], s: [0.08, 0.026, 0.04], rot: [0, 0, -s * 0.35] }, { g: SP(1), c: "#FFFFFF", at: [s * 0.052, 0.045, 0.145], s: [0.03, 0.034, 0.02] }, { g: SP(1), c: "#17141C", at: [s * 0.052, 0.043, 0.163], s: [0.014, 0.018, 0.01] }])]);
const Sheep: React.FC<{ at: V3; yaw?: number; t: number; i: number; s?: number }> = ({ at, yaw = 0, t, i, s = 1 }) => <group position={[at[0], at[1] + 0.035 * Math.abs(Math.sin(t * 7 + i * 1.3)), at[2]]} rotation={[0.05 * Math.sin(t * 7 + i * 1.3), yaw, 0]} scale={s}><Built g={sheepBody(i % 4 === 2 ? "#CDB79B" : "#F2EADB")} mat={painted(0.95)} /><group position={[0, 0.72, 0.36]} rotation={[0.08 * Math.sin(t * 5 + i), 0.5 * Math.sin(t * 1.7 + i * 2.1), 0]}><Built g={sheepHead()} mat={painted(0.8)} /></group></group>;
const truckGeo = () => build("wt-truck", () => [{ g: BX(2.5, 1.75, 1.36, 0.05), c: "#4F74B5", at: [-0.6, 1.36, 0] }, ...Array.from({ length: 6 }, (_, i): Part => ({ g: BX(0.05, 1.6, 1.4), c: "#45679F", at: [-1.6 + i * 0.4, 1.36, 0] })), { g: BX(0.9, 1.3, 1.26, 0.12), c: "#E8743B", at: [1.2, 1.05, 0] }, { g: BX(0.5, 0.42, 1.3, 0.06), c: "#3C4E63", at: [1.35, 1.35, 0] }, { g: BX(3.6, 0.16, 1.2), c: "#3B4452", at: [-0.1, 0.42, 0] }, ...[-1.4, -0.6, 1.2].flatMap((x) => [-0.6, 0.6].map((z): Part => ({ g: CY(0.34, 0.22, 26), c: "#2F2C36", at: [x, 0.34, z], rot: [Math.PI / 2, 0, 0] }))), ...[-1.4, -0.6, 1.2].flatMap((x) => [-0.6, 0.6].flatMap((z): Part[] => [{ g: CY(0.19, 0.24, 20), c: "#E3E9F0", at: [x, 0.34, z], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.07, 0.26, 14), c: "#8C93AB", at: [x, 0.34, z], rot: [Math.PI / 2, 0, 0] }]))]);
const fieldGeo = () => build("wt-field", () => { const o: Part[] = [{ g: BX(60, 0.1, 44), c: "#9CC06C", at: [0, -0.09, -8] }, { g: BX(60, 0.06, 3.0), c: "#77737F", at: [0, -0.03, 0] }]; for (let i = -10; i < 11; i++) o.push({ g: BX(1.3, 0.012, 0.1), c: "#F5EFE6", at: [i * 2.7, 0.004, 1.0] }); for (const [x, z, a, b] of [[-14, -20, 10, 2.4], [3, -25, 13, 1.7], [18, -19, 9, 2.4]]) o.push({ g: SP(1), c: x > 0 ? "#8DB55E" : "#A9C97A", at: [x, -0.4, z], s: [a, b, 5] }); return o; });
const Flock: React.FC<ShotP> = ({ t, T }) => {
  const see2 = t > T.exp - 0.2, z = smooth((t - T.exp - 0.1) / 0.35);
  const cam = see2 ? shotAt(t, [{ at: 0, c: [3.0, 1.0, 0.2], h: 2.95, yaw: -0.3, pitch: 0.16 }, { at: T.exp - 0.2, dur: 1.7, c: [3.15, 0.95, 0.3], h: 2.7, yaw: -0.08, pitch: 0.15 }]) : shotAt(t, [{ at: 0, c: [-1.0, 1.05, 0.4], h: 2.9, yaw: 0.36, pitch: 0.1 }, { at: T.rul.start, c: [-1.0, 1.05, 0.4], h: 2.9 }, { at: T.unexp - 0.1, dur: 2.0, c: [-0.8, 1.05, 0.4], h: 2.55, yaw: 0.12 }]);
  const hat: V3 = see2 ? [1.93, 0, 0.98] : [-0.75, 0, 1.02], up = smooth((t - T.exp - 0.15) / 0.3);
  const pose: ToyPose = see2 ? { side: -0.14, lean: 0.06, head: { yaw: 0.35, roll: -0.12 }, arms: [HANG, { to: [0.27, lerp(1.1, 1.62, up), 0.2], pole: [1, -0.5, 0] }], face: z < 0.6 ? WOW : { ...GLAD, open: 0.35 * clamp01(Math.sin(t * 9)) } } : { feet: tap(t, 6), hip: 0.03 * Math.max(0, Math.sin(t * 3)), side: 0.05 * Math.sin(t * 3), head: { yaw: 0.7 + 0.15 * Math.sin(t * 3), pitch: -0.05 }, arms: [{ to: [-0.24, 0.93, 0.06], pole: [-1, 0.1, -0.4] }, { to: [0.34, 1.1, 0.24], pole: [1, -0.6, 0] }], face: { ...BORED, worry: 1.1, brow: 0.5 } };
  return (
    <>
      <Studio view={cam} floor={false} bg="#CFE8F6" at={[see2 ? 3 : -0.8, 0.9, 0.3]} area={3.8} ambient={0.8} light={2.6}>
        <Sky c={SKY} /><Ararat at={[1.5, 1.2, -60]} s={0.42} /><Built g={fieldGeo()} mat={painted(0.95)} /><Trees at={[[-3.6, -4.2, 0.95], [1.9, -5.2, 0.9], [6.6, -5.0, 1.0], [9, -6, 1.3]]} />
        <Built g={truckGeo()} mat={painted(0.35, { coat: 0.5, env: 0.8 })} at={[0.05, 0, -0.35]} scale={0.98} /><Car at={[-2.95, 0, -0.35]} color="#F2C230" /><Car at={[-6.0, 0, -0.35]} color="#D8574A" />
        <Waiter at={hat} yaw={see2 ? 0.75 : 0.42} pose={pose} L={see2 ? lerp(2.0, 0.07, z) : 1.0 + 0.45 * (t - T.unexp)} t={t} eyes={{ open: see2 ? 1 : 0.65, yaw: 0.4 }} hands={see2 ? [{ i: 1, dir: [0.1, 1, 0], up: [0, 0, -1] }] : [{ i: 0, dir: [0.75, -0.5, 0.5], up: [-0.6, 0.2, 0.6] }, { i: 1, dir: [0.7, 0.25, 0.6], up: [-0.3, -1, 0.2] }]} />
        {see2 ? <>{Array.from({ length: 9 }, (_, i) => <Sheep key={i} at={[3.05 + (i % 3) * 0.72 + 0.18 * Math.sin(i * 2.3), 0, -2.6 + Math.floor(i / 3) * 1.15 + 0.35 * (i % 2) + 0.75 * (t - T.exp)]} yaw={0.1 * Math.sin(i * 1.7)} t={t} i={i} s={0.95} />)}
          <Man look={{ top: "#7A5A3E", legs: "#4A4038", hair: "#B9B2AE", style: "short", logo: false, shoes: "#3A2E33" }} at={[4.95, 0, -0.9 + 0.55 * (t - T.exp)]} yaw={-0.25} pose={{ ...walk((t - T.exp) * 0.6), arms: [{ to: [-0.33, 1.1, 0.26], pole: [-1, -0.5, 0] }, { to: [0.3, 1.56 + 0.04 * Math.sin(t * 11), 0.16], pole: [1, -0.5, 0] }], face: { smile: 0.9, brow: 0.4 } }} hands={[{ i: 0, dir: [0.2, 0.3, 0.9], up: [-0.8, 0.4, 0], pose: "fist" }, { i: 1, dir: [0.1, 1, 0], up: [0, 0, -1] }]} onHead={<><Tash c="#B9B2AE" /><mesh position={[0, 0.13, -0.01]} geometry={once("wt-papakh", () => new THREE.CylinderGeometry(0.17, 0.225, 0.2, 36))} material={clay("#4A3E45", { rough: 1 })} castShadow /></>}><Seg a={[-0.33, 0, 0.36]} b={[-0.33, 1.75, 0.34]} r={0.018} mat={clay("#A06B45")} /></Man></> : null}
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.unexp, T.exp - 0.25)} size={56} bg={STANDL}>չբացատրված</Tag><Tag x={540} y={236} on={pop(t, T.exp - 0.1)} size={56} bg={GOL}>բացատրված</Tag>
    </>
  );
};
// the shop: a queue, a till, and one who only needs a minute
const shopGeo = () => build("wt-shop", () => {
  const o: Part[] = [{ g: BX(12, 4.4, 0.2), c: "#F6D9A8", at: [0, 2.2, -1.75] }, { g: BX(12, 0.1, 16.4), c: "#7E93A6", at: [0, -0.06, 5.8] }, { g: BX(12, 0.5, 0.3), c: "#D8574A", at: [0, 2.95, -1.6] }];
  for (let i = -9; i < 10; i++) for (let j = 0; j < 8; j++) o.push({ g: BX(0.62, 0.02, 0.62), c: (i + j) % 2 ? "#8EA3B5" : "#97ACBD", at: [i * 0.63, 0, -1.4 + j * 0.63] });
  for (let r = 0; r < 5; r++) { const y = 0.12 + r * 0.52; o.push({ g: BX(8.4, 0.05, 0.42, 0.01), c: "#FFFFFF", at: [-0.6, y, -1.42] }); let x = -4.7; for (let i = 0; x < 3.4; i++) { const w = 0.1 + 0.12 * random(`gw${r}${i}`), h = 0.18 + 0.2 * random(`gh${r}${i}`), c = BRIGHT[Math.floor(random(`gc${r}${i}`) * 7)], k = Math.floor(random(`gk${r}${i}`) * 3); if (k === 0) o.push({ g: BX(Math.round(w * 50) / 50, Math.round(h * 50) / 50, 0.24, 0.01), c, at: [x + w / 2, y + 0.03 + h / 2, -1.4] }); else if (k === 1) o.push({ g: CY(0.055, 0.2, 14), c, at: [x + w / 2, y + 0.13, -1.38] }, { g: CY(0.022, 0.1, 10), c: "#F4F7FA", at: [x + w / 2, y + 0.28, -1.38] }); else o.push({ g: CY(0.075, 0.17, 16), c, at: [x + w / 2, y + 0.11, -1.38] }, { g: CY(0.077, 0.05, 16), c: "#FFFFFF", at: [x + w / 2, y + 0.11, -1.38] }); x += w + 0.035; } }
  o.push({ g: BX(1.5, 0.86, 0.72, 0.03), c: "#2FA39A", at: [1.75, 0.43, 0.25] }, { g: BX(1.6, 0.06, 0.82, 0.02), c: "#F4F7FA", at: [1.75, 0.89, 0.25] }, { g: BX(0.95, 0.03, 0.42), c: "#3B4460", at: [1.5, 0.92, 0.25] }, { g: BX(0.3, 0.26, 0.24, 0.03), c: "#3B4452", at: [2.3, 1.06, 0.2] }, { g: BX(0.24, 0.15, 0.02), c: "#BFE3F6", at: [2.2, 1.24, 0.22], rot: [0, -0.9, 0] });
  for (const [x, c, h] of [[1.2, "#F2C230", 0.2], [1.4, "#D8574A", 0.14], [1.62, "#8A6FC2", 0.24]] as const) o.push({ g: BX(0.13, h, 0.12, 0.02), c, at: [x, 0.935 + h / 2, 0.25] });
  return o;
});
const melon = () => build("wt-melon", () => [{ g: new THREE.SphereGeometry(1, 40, 28), c: "#3E8E4C", s: [0.16, 0.145, 0.15] }, ...Array.from({ length: 8 }, (_, i): Part => ({ g: new THREE.TorusGeometry(0.152, 0.008, 8, 40), c: "#1F5C34", s: [1, 0.93, 1], rot: [0, (i * Math.PI) / 8, 0] }))]);
const Basket: React.FC<{ at: V3; c?: string }> = ({ at, c = "#D8574A" }) => <group position={at}><RBox at={[0, -0.2, 0]} size={[0.34, 0.18, 0.24]} r={0.03} mat={clay(c)} /><Ball at={[-0.08, -0.09, 0]} r={0.065} mat={clay("#F28C38")} /><Ball at={[0.06, -0.09, 0.03]} r={0.06} mat={clay("#7FB069")} /><Seg a={[-0.15, -0.12, 0]} b={[-0.05, 0.0, 0]} r={0.01} mat={clay("#3B4452")} /><Seg a={[0.15, -0.12, 0]} b={[0.05, 0.0, 0]} r={0.01} mat={clay("#3B4452")} /><Seg a={[-0.05, 0, 0]} b={[0.05, 0, 0]} r={0.013} mat={clay("#3B4452")} /></group>;
const Shop: React.FC<ShotP> = ({ t, T }) => {
  const rule = t > T.rul.start, a = rule ? T.unf : T.shop, inn = rule ? smooth((t - T.cut + 0.25) / 0.95) : 0, mad = rule ? smooth((t - T.ahead - 0.1) / 0.35) : 0, grow = rule ? smooth((t - T.cutL + 0.45) / 0.9) : 0.75, wk = rule ? 0 : during(t, T.shop + 0.55, T.shop + 1.3, 0.12);
  const cam = rule ? shotAt(t, [{ at: 0, c: [-0.35, 1.05, 0], h: 2.75, yaw: 0.62, pitch: 0.12 }, { at: a - 0.1, dur: 1.4, c: [-0.15, 1.05, 0], h: 2.7, yaw: 0.44 }, { at: T.cut - 0.2, dur: 1.1, c: [0.16, 1.16, 0.2], h: 2.15, yaw: 0.26, pitch: 0.1 }, { at: T.cutL - 0.3, dur: 1.0, c: [-0.25, 1.0, 0.1], h: 2.85, yaw: 0.5, pitch: 0.14 }])
    : shotAt(t, [{ at: 0, c: [-0.25, 0.98, 0], h: 2.5, yaw: 0.78, pitch: 0.12 }, { at: a - 0.1, dur: 1.9, c: [0.4, 1.02, 0], h: 2.85, yaw: 0.36, pitch: 0.12 }]);
  const Q: [ToyLook, number, number, number, number][] = [[TAN, 0.86, 1, 0.35, 0], [HERO, 0.0, 1, 1.35, 1], [MOM, -0.82, 1, 1.1, 2], [KID, -1.42, 0.66, 1.0, 3], [OLD, -2.1, 1, 1.3, 4]];
  const px = lerp(1.9, 0.44, inn), pz = lerp(1.6, 0.34, inn), bw = walk(inn * 1.9);
  return (
    <>
      <Studio view={cam} floor={false} bg="#F6D9A8" at={[0, 0.9, 0.2]} area={3} ambient={0.78} light={2.5} keyDir={[3.2, 6, 5]}>
        <Built g={shopGeo()} mat={painted(0.55, { coat: 0.15 })} />
        <Man look={{ top: "#2FA39A", legs: "#3F4E7A", hair: "#6B3A2E", style: "bun", logo: false }} at={[1.72, 0, -0.5]} yaw={-0.35} pose={{ arms: [{ to: [-0.2, 1.06, 0.36], pole: [-1, -0.5, 0] }, { to: [0.2, 1.06 + 0.03 * Math.sin(t * 9), 0.36], pole: [1, -0.5, 0] }], head: { yaw: wk > 0 ? 0.3 : -0.1, roll: 0.1 * wk }, face: mad > 0.5 ? { open: 0.4, brow: 1 } : { smile: 1, brow: 0.5 } }} eyes={{ open: 0.95, each: [1, 1 - 0.95 * wk], yaw: wk > 0 ? 0.3 : -0.2 }} onTorso={<RBox at={[0, 0.2, 0.1]} size={[0.26, 0.4, 0.09]} r={0.03} mat={clay("#FFFFFF")} />} />
        {Q.map(([l, x0, s, L0, i]) => { const x = x0 - (i > 0 ? 0.12 * inn : 0), yaw = Math.PI / 2 - 0.62, f = clamp01(Math.sin(t * (6 + i) + i * 1.9)), arm = i % 2 ? 0 : 1, pose: ToyPose = { feet: tap(t + i * 0.7, 5), lean: 0.1 * mad * (i === 1 ? 1 : 0.6), head: { yaw: rule && mad > 0.3 ? 0.12 : 0.25 * Math.sin(t * 1.2 + i), pitch: 0.02, roll: 0.06 * Math.sin(t * 2 + i) }, arms: ([0, 1] as const).map((k) => k === arm && mad > 0.3 && i > 0 ? { to: [(k ? 1 : -1) * 0.3, lerp(1.1, 1.72, f), 0.26] as V3, pole: [k ? 1 : -1, -0.5, 0] as V3 } : k !== arm && i > 0 && i < 3 ? { to: [(k ? 1 : -1) * 0.25, 0.84, 0.16] as V3, pole: [k ? 1 : -1, -0.2, -0.5] as V3 } : HANG) as ToyPose["arms"], face: mad > 0.3 && i > 0 ? { ...CROSS, open: 0.75 * f } : i === 0 ? { smile: 0.3 } : BORED };
          return <Waiter key={i} look={l} at={[x, 0, 0]} yaw={yaw} scale={s} pose={pose} L={(L0 * 0.45 + (rule ? 1.35 : 0.9) * grow * (i ? 1 : 0.1)) * (s < 1 ? 1.0 : 1)} t={t} eyes={{ open: mad > 0.3 ? 1 : 0.5, yaw: rule && inn > 0.2 && i ? 0.35 : 0.1 * Math.sin(t + i) }} hands={[...(mad > 0.3 && i > 0 ? [{ i: arm as 0 | 1, dir: [0, 1, 0.1] as V3, up: [0, 0.1, -1] as V3, pose: i === 1 ? "open" as const : "fist" as const }] : []), ...(i > 0 && i < 3 ? [{ i: (1 - arm) as 0 | 1, pose: "fist" as const, dir: [0, -0.4, 1] as V3 }] : [])]} onHead={i === 4 ? <Glasses /> : undefined}>{i > 0 && i < 3 ? <Basket at={[(arm ? -1 : 1) * 0.25, 0.8, 0.24]} c={i === 1 ? "#4F74B5" : "#8A6FC2"} /> : null}</Waiter>; })}
        {rule ? <Man look={{ ...BIZ, top: "#5B5470", hair: "#1F1A20" }} at={[px, 0, pz]} yaw={lerp(-1.9, Math.PI / 2 - 0.62, smooth((inn - 0.45) / 0.55))} pose={{ ...(inn > 0.02 && inn < 0.98 ? { feet: bw.feet, hip: bw.hip } : { hip: 0.02 * Math.sin(t * 5) }), arms: [{ to: [-0.13, 1.06, 0.33], pole: [-1, -0.5, 0] }, { to: [0.13, 1.06, 0.33], pole: [1, -0.5, 0] }], head: { yaw: 0.25 * Math.sin(t * 2.2), pitch: -0.12, roll: 0.1 }, face: { smile: 1, brow: 0.8, blush: 0.5 } }} eyes={{ open: 0.5, yaw: 0.4 }} hands={[{ i: 0, dir: [0.55, 0.1, 0.8], up: [-0.7, -0.6, 0.3] }, { i: 1, dir: [-0.55, 0.1, 0.8], up: [0.7, -0.6, 0.3] }]} onHead={<>{[-1, 1].map((s) => <Ball key={s} at={[s * 0.082, 0.035, 0.196]} r={[0.068, 0.05, 0.022]} rot={[0, s * 0.32, 0]} mat={gloss("#1D1820")} />)}<Seg a={[-0.03, 0.05, 0.212]} b={[0.03, 0.05, 0.212]} r={0.008} mat={gloss("#1D1820")} /></>}><Built g={melon()} mat={painted(0.35, { coat: 0.5 })} at={[0, 1.12, 0.45]} rot={[0.3, 0, 0.5]} /></Man> : null}
      </Studio>
      {rule ? <Tag x={540} y={236} on={pop(t, T.unf)} size={56} bg={STANDL}>անարդար</Tag> : null}
    </>
  );
};
// alone under a lamp, and with friends: there time has wings
const kioskGeo = () => build("wt-kiosk", () => { const o: Part[] = [{ g: BX(1.7, 1.05, 1.1, 0.04), c: "#D8574A", at: [0, 0.52, 0] }, { g: BX(1.82, 0.07, 1.25, 0.02), c: "#F8E9DB", at: [0, 1.07, 0.03] }, { g: BX(1.66, 1.1, 0.06), c: "#FFD58A", at: [0, 1.62, -0.45] }, { g: BX(0.09, 1.2, 0.09), c: "#8A3A34", at: [-0.8, 1.6, 0.5] }, { g: BX(0.09, 1.2, 0.09), c: "#8A3A34", at: [0.8, 1.6, 0.5] }, { g: BX(1.9, 0.14, 1.3, 0.04), c: "#8A3A34", at: [0, 2.24, 0] }]; for (let i = 0; i < 7; i++) o.push({ g: BX(0.27, 0.05, 0.62), c: i % 2 ? "#FFFFFF" : "#D8574A", at: [(i - 3) * 0.272, 2.02, 0.82], rot: [0.5, 0, 0] }); return o; });
const Scoop: React.FC<{ at: V3; c: string; rot?: V3 }> = ({ at, c, rot }) => <group position={at} rotation={rot}><mesh position={[0, -0.075, 0]} rotation={[Math.PI, 0, 0]} material={clay("#D9A35B")} castShadow><coneGeometry args={[0.045, 0.16, 20]} /></mesh><Ball at={[0, 0.03, 0]} r={0.058} mat={clay(c)} /><Ball at={[0.01, 0.1, 0]} r={0.045} mat={clay("#FFF6E4")} /></group>;
const Winged: React.FC<{ at: V3; t: number; r?: number; yaw?: number; roll?: number }> = ({ at, t, r = 0.24, yaw = 0, roll = 0 }) => <group position={at} rotation={[0, yaw, roll]}><Clock at={[0, 0, 0]} r={r} min={frac(t * 0.9) * 60} />{[-1, 1].map((s) => <group key={s} position={[s * r * 1.02, 0.06, -0.02]} rotation={[0, 0, s * (0.25 + 0.55 * Math.sin(t * 19))]}>{[[0.16, 0.05, 0.17, 0.062, 0.25], [0.21, -0.02, 0.15, 0.05, 0.02], [0.15, -0.07, 0.11, 0.04, -0.22]].map(([x, y, a, b, q], i) => <Ball key={i} at={[s * x, y, 0]} r={[a, b, 0.022]} rot={[0, 0, s * q]} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.25 })} />)}</group>)}</group>;
const Night: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-1.5, 1.1, -0.6], h: 2.6, yaw: 0.3, pitch: 0.08 }, { at: T.alone - 0.1, dur: 1.6, c: [-1.5, 1.06, -0.6], h: 2.15, yaw: 0.14 }, { at: T.friends - 0.25, dur: 0.9, c: [1.05, 1.24, -0.6], h: 2.15, yaw: -0.14, pitch: 0.05 }, { at: T.rul.end + 0.1, dur: 1.4, c: [-0.15, 1.3, -0.6], h: 3.9, yaw: 0.04, pitch: 0.09 }]);
  const lo: ToyPose = { feet: [{ p: [-0.1, 0, 0] }, { p: [0.1, 0.02 + 0.05 * clamp01(Math.sin(t * 2.6)), 0.05 + 0.16 * clamp01(Math.sin(t * 2.6))], }], lean: 0.1, head: { pitch: 0.24, roll: 0.12 }, arms: [{ to: [-0.17, 0.9, 0.16], pole: [-1, 0, -0.4] }, { to: [0.17, 0.9, 0.16], pole: [1, 0, -0.4] }], face: { ...BORED, smile: -0.9, worry: 1.2 } };
  const g = T.friends, u = (t - g + 0.3) * 1.5, L = (i: number) => clamp01(Math.sin(t * 12 + i * 2));
  const fr = (i: number, face: Face): ToyPose => ({ hip: 0.035 * Math.abs(Math.sin(t * 6 + i)) - 0.02, side: 0.07 * Math.sin(t * 3 + i * 2), head: { roll: 0.13 * Math.sin(t * 3.4 + i), pitch: -0.08, yaw: i === 0 ? 0.25 : i === 2 ? -0.25 : 0 }, face });
  return (
    <>
      <Studio view={cam} floor={false} bg="#2A3570" at={[cam.look[0], 1, -0.6]} area={3} ambient={0.5} light={1.25} keyColor="#C9D3FF" keyDir={[-2.5, 6, 4.5]} creases={0.9}>
        <Sky c={["#8A79B8", "#46509A", "#222C66"]} /><Swarm pts={Array.from({ length: 46 }, (_, i) => ({ p: [-26 + 52 * random(`nx${i}`), 7 + 15 * random(`ny${i}`), -40] as V3, r: 0.07 + 0.07 * random(`nr${i}`) }))} mat={clay("#FFF6D8", { emissive: "#FFF6D8", glow: 1 })} shadow={false} />
        <group position={[-1.35, -0.14, 1.6]}><Street snow={0} lit={1} parked={false} /></group>
        <pointLight position={[-1.45, 2.65, -0.1]} intensity={5.5} distance={5.5} color="#FFD795" /><pointLight position={[1.4, 2.1, 0.5]} intensity={6} distance={5} color="#FFC98A" />
        <Waiter at={[-1.5, 0, -0.62]} yaw={0.12} pose={lo} L={1.55 + 0.25 * (t - T.alone)} t={t} eyes={{ open: 0.4, pitch: -0.35 }} />
        <Built g={kioskGeo()} mat={painted(0.6)} at={[2.75, 0, -1.0]} rot={[0, -0.35, 0]} /><Tube name="wt-string" pts={[[-0.2, 2.6, -1.1], [0.7, 2.28, -1.0], [1.5, 2.36, -0.9], [2.1, 2.5, -0.8]]} r={0.008} mat={clay("#3B3642")} /><Swarm pts={Array.from({ length: 9 }, (_, i) => { const q = i / 8; return { p: [-0.15 + 2.2 * q, 2.52 - 0.3 * Math.sin(Math.PI * Math.min(1, q * 1.05)), -1.08 + 0.26 * q] as V3, r: 0.045 }; })} mat={clay("#FFE3A0", { emissive: "#FFC95A", glow: 1.1 })} shadow={false} />
        <Man look={HERO} at={[1.05, 0, -0.62]} yaw={0.05} pose={{ ...fr(1, { smile: 1, open: 0.7 * L(1), blush: 0.8, brow: 0.6 }), arms: [{ to: [-0.34, 1.26, 0.14], pole: [-0.6, -1, -0.2] }, { to: [0.2, 1.2, 0.3], pole: [1, -0.6, 0] }] }} eyes={{ open: 0.28 + 0.6 * (1 - L(1)) }} hands={[{ i: 1, dir: [-0.2, 0.8, 0.5], up: [0.4, -0.3, 1], pose: "fist" }]}><Scoop at={[0.17, 1.4, 0.4]} c="#F59DB8" /></Man>
        <Man look={PAL} at={[0.42, 0, -0.68]} yaw={0.35} pose={{ ...fr(0, { smile: 1, open: 0.8 * L(0), blush: 0.8, brow: 0.8 }), arms: [{ to: [-0.12, 1.18, 0.31], pole: [-1, -0.6, 0] }, { to: [0.3, 1.5 + 0.05 * Math.sin(t * 9), 0.2], pole: [1, -0.6, 0] }] }} eyes={{ open: 0.9 }} hands={[{ i: 0, dir: [0.3, 0.8, 0.4], up: [-0.4, -0.3, 1], pose: "fist" }, { i: 1, dir: [0.1, 1, 0], up: [0, 0, -1] }]}><Scoop at={[-0.08, 1.38, 0.41]} c="#7CC4A0" /></Man>
        <Man look={TAN} at={[1.68, 0, -0.66]} yaw={-0.35} pose={{ ...fr(2, { smile: 1, open: 0.6 * L(2.6), blush: 0.5, brow: 0.7 }), arms: [{ to: [-0.1, 1.05, 0.26], pole: [-1, -0.4, 0] }, { to: [0.13, 1.08, 0.26], pole: [1, -0.4, 0] }] }} eyes={{ open: 0.35 + 0.5 * L(1) }} />
        {t > g - 0.35 ? <Winged at={[lerp(-0.5, 2.2, frac(u * 0.5)), 2.16 + 0.12 * Math.sin(u * 5), -0.2 + 0.35 * Math.sin(u * 2)]} t={t} roll={-0.25} yaw={0.1} r={0.2} /> : null}
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.aloneW - 0.1, T.friends - 0.15)} size={56} bg={STANDL}>մենակ</Tag><Tag x={540} y={236} on={pop(t, T.friends + 0.05) * (1 - ramp(t, T.rul.end + 0.4, 0.3))} size={56} bg={GOL}>ընկերների հետ</Tag>
      <Tag p={[-1.5, 2.12, -0.62]} view={cam} on={pop(t, T.rul.end + 1.0)} size={44} bg={STANDL}>մենակ</Tag><Tag p={[1.05, 2.72, -0.62]} view={cam} on={pop(t, T.rul.end + 1.1)} size={44} bg={GOL}>ընկերների հետ</Tag>
    </>
  );
};

// ================================================================ the park (our own: a coral castle, a wheel, a coaster)
const tower = (x: number, z: number, r: number, h: number, wall: string, roof: string): Part[] => [
  { g: CY(r, h, 28), c: wall, at: [x, h / 2, z] }, { g: CY(r * 1.18, 0.22, 28), c: "#FFF3DC", at: [x, h, z] }, { g: CY(r * 1.3, r * 3.1, 28, 0.02), c: roof, at: [x, h + 0.1 + r * 1.55, z] }, { g: CY(0.018, 0.7, 8), c: "#8A5A3A", at: [x, h + r * 3.1 + 0.4, z] }, { g: BX(0.42, 0.22, 0.02), c: roof === "#8A6FC2" ? "#F2C230" : "#8A6FC2", at: [x + 0.22, h + r * 3.1 + 0.62, z] },
  ...[0.45, 0.72].map((k): Part => ({ g: BX(r * 0.42, r * 0.75, 0.06, 0.02), c: "#5B4A7A", at: [x, h * k, z + r] })), { g: SP(0.07), c: "#F2C230", at: [x, h + r * 3.1 + 0.08, z] },
];
const castleGeo = () => build("wt-castle", () => {
  const A = "#F7B79A", B = "#F4C9A8", C = "#EFA58C", o: Part[] = [{ g: BX(5.4, 2.3, 1.2, 0.06), c: B, at: [0, 1.15, 0] }, { g: BX(3.0, 3.5, 1.5, 0.06), c: A, at: [0, 1.75, -0.1] }];
  for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 2) o.push({ g: BX(0.36, 0.34, 1.24, 0.03), c: "#FFF3DC", at: [-2.4 + i * 0.6, 2.42, 0] });
  for (let i = 0; i < 6; i++) o.push({ g: BX(0.3, 0.32, 1.54, 0.03), c: "#FFF3DC", at: [-1.25 + i * 0.5, 3.6, -0.1] });
  o.push(...tower(-2.75, 0.1, 0.55, 3.3, C, "#8A6FC2"), ...tower(2.75, 0.1, 0.55, 3.3, C, "#2FA39A"), ...tower(-1.5, -0.4, 0.5, 4.9, A, "#D8574A"), ...tower(1.5, -0.4, 0.5, 4.6, A, "#8A6FC2"), ...tower(0, -0.6, 0.72, 5.8, B, "#2FA39A"));
  return o;
});
const gateGeo2 = () => build("wt-gate2", () => [{ g: BX(1.5, 1.7, 0.1, 0.02), c: "#FFF3DC", at: [0, 0.85, 0.66] }, { g: new THREE.CylinderGeometry(0.75, 0.75, 0.1, 40).rotateX(Math.PI / 2), c: "#FFF3DC", at: [0, 1.7, 0.66] }, { g: BX(1.2, 1.7, 0.12), c: "#7E5638", at: [0, 0.85, 0.67] }, { g: new THREE.CylinderGeometry(0.6, 0.6, 0.12, 40).rotateX(Math.PI / 2), c: "#7E5638", at: [0, 1.7, 0.67] }, ...[-0.4, -0.2, 0, 0.2, 0.4].map((x): Part => ({ g: BX(0.02, 1.9, 0.02), c: "#5F3F28", at: [x, 0.95, 0.735] })), ...[-0.09, 0.09].map((x): Part => ({ g: SP(0.05), c: "#F2C230", at: [x, 0.95, 0.76] }))]);
const wheelGeo = () => build("wt-wheel", () => [{ g: new THREE.TorusGeometry(2.3, 0.06, 10, 80), c: "#F4F7FA", at: [0, 0, 0.18] }, { g: new THREE.TorusGeometry(2.3, 0.06, 10, 80), c: "#F4F7FA", at: [0, 0, -0.18] }, { g: new THREE.TorusGeometry(1.2, 0.035, 8, 60), c: "#F2C230", at: [0, 0, 0] }, { g: CY(0.24, 0.6, 24), c: "#D8574A", rot: [Math.PI / 2, 0, 0] }, ...Array.from({ length: 10 }, (_, i): Part => { const a = (i * Math.PI) / 5; return { g: BX(0.05, 2.2, 0.05), c: i % 2 ? "#F4F7FA" : "#F7B79A", at: [1.15 * Math.sin(a), 1.15 * Math.cos(a), 0], rot: [0, 0, -a] }; })]);
const cabin = () => once("wt-cabin", () => { const g = new THREE.CylinderGeometry(0.3, 0.24, 0.34, 20); return g; });
const Wheel: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => { const w = t * 0.22; return <group position={at} scale={s}><Seg a={[-0.95, 0, 0.45]} b={[0, 2.8, 0.3]} r={0.07} mat={clay("#8A6FC2")} /><Seg a={[0.95, 0, 0.45]} b={[0, 2.8, 0.3]} r={0.07} mat={clay("#8A6FC2")} /><group position={[0, 2.8, 0]} rotation={[0, 0, -w]}><Built g={wheelGeo()} /></group><Copies geo={cabin()} mat={clay("#FFFFFF")} items={Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 + w; return { p: [2.3 * Math.sin(a), 2.8 + 2.3 * Math.cos(a) - 0.28, 0] as V3, c: ["#D8574A", "#F2C230", "#2FA39A", "#8A6FC2", "#F28C38"][i % 5] }; })} /></group>; };
const TRK: V3[] = [[2.6, 0.5, -7.5], [3.8, 1.0, -7.5], [5.2, 4.2, -7.6], [6.4, 4.4, -7.7], [7.6, 1.2, -7.6], [9.0, 0.8, -7.4], [10.5, 3.4, -7.4], [12.5, 3.6, -7.6]];
const PARKG = () => build("wt-parkG", () => { const o: Part[] = [{ g: BX(80, 0.1, 50), c: "#9CCB74", at: [0, -0.07, -14] }, { g: BX(9, 0.04, 16), c: "#F0CFA0", at: [0, -0.02, 0] }, { g: BX(4, 0.045, 8), c: "#F0CFA0", at: [0, -0.02, -7] }]; for (const [x, z, a, b] of [[-15, -24, 10, 3.4], [2, -28, 14, 4], [17, -23, 11, 3]]) o.push({ g: SP(1), c: x ? "#8DBE68" : "#A9D080", at: [x, -0.4, z], s: [a, b, 5] }); for (let i = 0; i < 16; i++) o.push({ g: SP(0.17), c: i % 2 ? "#7DB35A" : "#6FA64E", at: [(i % 2 ? -1 : 1) * 4.7, 0.08, -7 + i * 0.75] }, { g: SP(0.05), c: ["#EF6F6C", "#F2C230", "#FFFFFF", "#8A6FC2"][i % 4], at: [(i % 2 ? -1 : 1) * 4.62, 0.24, -6.95 + i * 0.75] }); return o; });
const FairSky: React.FC<{ t: number }> = ({ t }) => <><Sky c={["#FFF3E0", "#D2ECF8", "#86CBF0"]} /><Clouds seed="pk" n={7} box={[[-16, 7, -30], [16, 13, -27]]} t={t} v={0.4} s={1.0} /></>;
const Bunting: React.FC<{ a: V3; b: V3; n?: number; dip?: number; name: string }> = ({ a, b, n = 15, dip = 0.4, name }) => { const p = (k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - dip * 4 * k * (1 - k), lerp(a[2], b[2], k)]; return <><Tube name={`wt-bt${name}`} pts={[0, 0.25, 0.5, 0.75, 1].map(p)} r={0.01} mat={clay("#FFFFFF")} />{Array.from({ length: n }, (_, i) => { const q = p((i + 0.5) / n); return <mesh key={i} position={[q[0], q[1] - 0.12, q[2]]} rotation={[0, 0, Math.PI]} scale={[1, 1, 0.15]} material={clay(["#D8574A", "#F2C230", "#2FA39A", "#8A6FC2"][i % 4])} castShadow><coneGeometry args={[0.1, 0.24, 3]} /></mesh>; })}</>; };
const Fair: React.FC<{ t: number; castle?: V3 }> = ({ t, castle = [0, 0, -9] }) => <><FairSky t={t} /><Built g={PARKG()} mat={painted(0.95)} /><group position={castle}><Built g={castleGeo()} mat={painted(0.7)} /><Built g={gateGeo2()} mat={painted(0.7)} /></group><Wheel at={[-6.2, 0, -9.5]} t={t} s={1.15} />{[-0.12, 0.12].map((z) => <Tube key={z} name={`wt-trk${z}`} pts={TRK.map((p): V3 => [p[0], p[1], p[2] + z])} r={0.05} mat={clay("#D8574A")} />)}{TRK.slice(1).map((p, i) => <Seg key={i} a={[p[0], 0, p[2]]} b={[p[0], p[1], p[2]]} r={0.05} mat={clay("#F4F7FA")} />)}<Trees at={[[-3.6, -6.2, 1.0], [3.7, -5.4, 0.9], [-9, -7, 1.3], [9.5, -11, 1.4], [-5.2, -4.4, 0.8]]} /></>;
const FAIR: Partial<StudioProps> = { floor: false, bg: "#BFE3F6", area: 3.6, ambient: 0.82, light: 2.6, keyDir: [3.4, 6.4, 5] };
// the ringmaster who does not tell
const TopHat: React.FC = () => <group position={[0, 0.15, -0.01]} rotation={[-0.08, 0, 0]}><mesh material={gloss("#2B2740")} castShadow><cylinderGeometry args={[0.31, 0.31, 0.022, 44]} /></mesh><mesh position={[0, 0.15, 0]} material={gloss("#2B2740")} castShadow><cylinderGeometry args={[0.215, 0.19, 0.29, 44]} /></mesh><mesh position={[0, 0.05, 0]} material={clay(SIGN)}><cylinderGeometry args={[0.198, 0.197, 0.055, 44]} /></mesh></group>;
const Ringman: React.FC<Omit<ManP, "look">> = ({ onHead, onTorso, ...p }) => <Man look={RING} onHead={<><Tash c="#6B3A2E" /><TopHat />{onHead}</>} onTorso={<><RBox at={[0, 0.3, 0.115]} size={[0.13, 0.3, 0.05]} r={0.02} mat={clay("#FFF3DC")} />{[0.4, 0.3, 0.2].map((y) => <Ball key={y} at={[0, y, 0.145]} r={0.013} mat={gloss("#F2C230")} />)}<Ball at={[-0.045, 0.45, 0.13]} r={[0.05, 0.032, 0.02]} rot={[0, 0, 0.3]} mat={clay("#8A6FC2")} /><Ball at={[0.045, 0.45, 0.13]} r={[0.05, 0.032, 0.02]} rot={[0, 0, -0.3]} mat={clay("#8A6FC2")} />{onTorso}</>} {...p} />;
const Post: React.FC<{ x: number; z: number }> = ({ x, z }) => <group position={[x, 0, z]}><Lathe at={[0, 0, 0]} name="wt-post" pts={[[0, 0], [0.15, 0.005], [0.15, 0.03], [0.04, 0.06], [0.025, 0.12], [0.025, 0.86], [0.045, 0.9], [0.04, 0.95], [0, 0.97]]} mat={metal("#E3B34C", { rough: 0.25 })} /></group>;
const Rope: React.FC<{ a: V3; b: V3; name: string }> = ({ a, b, name }) => <Tube name={`wt-rope${name}`} pts={[a, [(a[0] * 3 + b[0]) / 4, a[1] - 0.11, (a[2] * 3 + b[2]) / 4], [(a[0] + b[0]) / 2, a[1] - 0.15, (a[2] + b[2]) / 2], [(a[0] + b[0] * 3) / 4, a[1] - 0.11, (a[2] + b[2] * 3) / 4], b]} r={0.022} mat={clay("#B8344A", { rough: 0.8 })} />;
const Sign60: React.FC<{ at: V3; k: number; t: number; yaw?: number }> = ({ at, k, t, yaw = 0 }) => (
  <group position={at} rotation={[0, yaw, 0]}>
    {[-0.5, 0.5].map((x) => <Seg key={x} a={[x, 0, 0]} b={[x, 1.75, 0]} r={0.042} mat={clay("#8A6FC2")} />)}
    <group position={[0, 1.72, 0.02]}><RBox at={[0, 0, -0.04]} size={[1.44, 0.98, 0.1]} r={0.09} mat={clay("#8A6FC2")} /><group rotation={[(1 - smooth(k)) * Math.PI, 0, 0]}><RBox at={[0, 0, 0]} size={[1.26, 0.8, 0.07]} r={0.05} mat={clay(SIGN, { emissive: SIGN, glow: 0.12 })} />{k > 0.5 ? <><Words at={[0, 0.2, 0.037]} h={0.25} max={1.8}>սպասում</Words><Words at={[0, -0.13, 0.037]} h={0.42} max={1.95}>60 րոպե</Words></> : null}</group>
      {Array.from({ length: 22 }, (_, i) => { const q = i / 22 * 4.44, w = 1.35, h = 0.89, p = q < w ? [-w / 2 + q, h / 2] : q < w + h ? [w / 2, h / 2 - (q - w)] : q < 2 * w + h ? [w / 2 - (q - w - h), -h / 2] : [-w / 2, -h / 2 + (q - 2 * w - h)], on = (i + Math.floor(Math.max(0, t) * 5)) % 2; return <Ball key={i} at={[p[0], p[1], 0.03]} r={0.03} mat={clay("#FFF3C4", { emissive: "#FFD970", glow: on ? 1.1 : 0.2 })} shadow={false} />; })}</group>
  </group>
);
const LINE: Body[] = Array.from({ length: 34 }, (_, i) => { const r = Math.floor(i / 12), j = i % 12; return { x: (r % 2 ? 1 : -1) * (-2.9 + j * 0.53), z: -2.5 - r * 0.95, yaw: r % 2 ? Math.PI / 2 : -Math.PI / 2, id: i, s: 0.9 + 0.1 * random(`ls${i}`) }; });
const Entrance: React.FC<ShotP> = ({ t, T }) => {
  const hook = t < T.hou.start - 0.5, k = hook ? 1 : clamp01((t - T.written + 0.3) / 0.45), see60 = hook ? 0 : smooth((t - T.written - 0.1) / 0.25), oh = see60 * (1 - smooth((t - T.fans + 0.95) / 0.3)), wk = hook ? during(t, T.park + 0.25, T.park + 0.85, 0.1) : 0;
  const cam = hook ? shotAt(t, [{ at: 0, c: [0.2, 1.6, -1], h: 3.7, yaw: 0.3, pitch: 0.06 }, { at: T.park - 0.15, dur: 1.4, c: [0.15, 1.5, -0.6], h: 3.0, yaw: 0.08, pitch: 0.05 }])
    : shotAt(t, [{ at: 0, c: [0.1, 1.75, -1], h: 4.3, yaw: -0.24, pitch: 0.04 }, { at: T.dis.start, dur: 1.5, c: [0.1, 1.36, -0.3], h: 3.05, yaw: -0.06, pitch: 0.06 }, { at: T.written + 0.3, dur: 1.6, c: [-0.34, 1.36, 0], h: 2.62, yaw: 0.08, pitch: 0.05 }]);
  const hAt: V3 = [-0.92, 0, 0.25], hy = 0.75, sp: V3 = [0.75, 1.72, 0];
  const hp: ToyPose = { side: 0.05 * oh, head: { yaw: 0.2, pitch: -0.08 }, arms: [HANG, oh > 0.05 ? { to: [0.17, lerp(1.0, 1.5, oh), 0.24], pole: [1, -0.4, 0] } : HANG], feet: tap(t, 0), face: oh > 0.3 ? { open: 0.85, brow: 1.2 } : t > T.fans - 1 ? { smile: -0.5, worry: 1 } : GLAD };
  const pp: ToyPose = { hip: 0.02 * Math.abs(Math.sin(t * 6)) * (1 - see60), head: { yaw: oh > 0.3 ? 0.2 : -0.1, pitch: -0.08 }, arms: [oh > 0.05 ? { to: [-0.18, lerp(1.0, 1.5, oh), 0.22], pole: [-1, -0.4, 0] } : { to: [-0.3, 1.5, 0.2], pole: [-1, -0.5, 0] }, HANG], face: oh > 0.3 ? { open: 0.6, brow: 1.2, worry: 0.6 } : GLAD };
  return (
    <>
      <Studio view={cam} {...FAIR} at={[0, 1, -0.6]}>
        <Fair t={t} /><Folk people={LINE} hop={(i) => 0.03 * Math.abs(Math.sin(t * 5 + i * 1.7))} /><Sign60 at={[0.85, 0, -0.3]} k={k} t={t} yaw={-0.18} />
        <Bunting name="a" a={[-3.2, 3.3, -1.8]} b={[3.2, 3.3, -1.8]} n={19} />{[-2.1, -0.1, 1.9].map((x) => <Post key={x} x={x} z={-1.55} />)}<Rope name="1" a={[-2.1, 0.88, -1.55]} b={[-0.1, 0.88, -1.55]} /><Rope name="2" a={[-0.1, 0.88, -1.55]} b={[1.9, 0.88, -1.55]} />
        {hook ? <Ringman at={[-0.75, 0, 0.2]} yaw={0.2} pose={{ arms: [{ to: [-0.24, 0.93, 0.06], pole: [-1, 0.1, -0.4] }, { to: [0.46, 1.42, 0.12], pole: [0.4, -1, 0] }], head: { roll: 0.1 * wk, yaw: 0.05 }, face: { smile: 1, brow: 0.7 } }} eyes={{ open: 0.95, each: [1, 1 - 0.95 * wk] }} hands={[{ i: 0, dir: [0.75, -0.5, 0.5], up: [-0.6, 0.2, 0.6] }, { i: 1, dir: [0.9, 0.4, 0.1], up: [-0.3, 0.4, -1], pose: "flat" }]} /> : <>
          <Man at={hAt} yaw={hy} pose={hp} eyes={see(hAt, hy, hp, sp, { open: 1 })} hands={oh > 0.05 ? [{ i: 1, dir: [-0.3, 1, 0.1], up: [0.6, 0, 0.8], pose: "flat" }] : []} />
          <Man look={PAL} at={[-1.6, 0, 0.0]} yaw={0.6} pose={pp} eyes={see([-1.6, 0, 0], 0.6, pp, sp, { open: 1 })} hands={[{ i: 0, dir: oh > 0.05 ? [0.3, 1, 0.1] : [-0.1, 1, 0], up: oh > 0.05 ? [-0.6, 0, 0.8] : [0, 0, -1], pose: "flat" }]} />
          <group position={[-1.98, 0, -0.45]}><Seg a={[0, 1.2, 0]} b={[0.05, 2.3, 0]} r={0.004} mat={clay("#FFFFFF")} /><Ball at={[0.05, 2.5, 0]} r={[0.19, 0.23, 0.19]} mat={gloss("#D8574A")} /></group></>}
      </Studio>
      {hook ? null : <Tag x={745} y={372} on={pop(t, T.written + 0.15)} size={34}>օրինակ</Tag>}
    </>
  );
};
// the fans in the bush keep count; then sixty minutes as a train of six wagons, four of them really waited
const bush = () => build("wt-bush", () => Array.from({ length: 170 }, (_, i): Part => { const x = -1.62 + 3.24 * ((i + random(`bx${i}`)) / 170), top = 0.8 * Math.sqrt(Math.max(0.04, 1 - (x / 1.72) ** 2)) + 0.07 * Math.sin(x * 9), v = random(`bs${i}`), front = random(`bf${i}`), q = 0.13 + 0.06 * random(`br${i}`); return { g: SP(1), c: ["#5FA04A", "#6FB054", "#4F9048", "#83B84E"][Math.floor(random(`bc${i}`) * 4)], at: [x, Math.max(0.06, top * Math.pow(v, 0.6)), 0.02 + (0.2 + 0.32 * front) * (1 - 0.6 * v)], s: [q, q * 0.92, q], rot: [front, v, 0] }; }).concat([{ g: SP(1), c: "#4F9048", at: [0, 0.18, 0.1], s: [1.55, 0.5, 0.26] }]));
const Binoc: React.FC = () => <group position={[0, 0.03, 0.27]}>{[-1, 1].map((s) => <group key={s} position={[s * 0.062, 0, 0]}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#3B3642")} castShadow><cylinderGeometry args={[0.056, 0.043, 0.17, 30]} /></mesh><mesh position={[0, 0, 0.086]} material={gloss("#8FD3F7")}><circleGeometry args={[0.046, 30]} /></mesh></group>)}<RBox at={[0, 0, -0.01]} size={[0.06, 0.03, 0.08]} r={0.01} mat={gloss("#3B3642")} /></group>;
const Fans: React.FC<ShotP> = ({ t, T }) => {
  const up = (i: number) => smooth((t - T.fans + 0.1 - i * 0.22) / 0.35), sw = 0.32 * Math.sin((t - T.fans) * 2.4), note = clamp01(Math.sin(t * 5));
  const cam = shotAt(t, [{ at: 0, c: [0, 1.05, 0], h: 2.5, yaw: -0.24, pitch: 0.07 }, { at: T.fans - 0.1, dur: 2.0, c: [0.02, 1.08, 0], h: 2.1, yaw: 0.14, pitch: 0.05 }]);
  const leaf = (n: number) => <>{[[-0.1, 0.2, 0.3], [0.09, 0.22, -0.4], [0.0, 0.24, 0.9]].map(([x, y, r], i) => <Ball key={i} at={[x, y, 0.02]} r={[0.03, 0.09, 0.05]} rot={[0.4 * (i - 1), 0, r + n]} mat={clay(["#5FA04A", "#83B84E"][i % 2])} />)}</>;
  return (
    <Studio view={cam} {...FAIR} at={[0, 1, 0]} area={2.6}>
      <Fair t={t} castle={[1.6, 0, -9]} /><Built g={bush()} mat={painted(0.95)} at={[0, 0, 0.32]} />
      <Man look={{ ...BIZ, top: "#7A9A4E" }} at={[-0.78, -0.75 * (1 - up(0)) - 0.12, 0]} yaw={0.1 + sw} pose={{ arms: [{ to: [-0.12, 1.55, 0.34], pole: [-1, -0.6, 0] }, { to: [0.12, 1.55, 0.34], pole: [1, -0.6, 0] }], head: { pitch: -0.05 }, face: { open: 0.35, brow: 1 } }} hands={[{ i: 0, dir: [0.35, 0.8, 0.1], up: [-0.8, 0.2, -0.3] }, { i: 1, dir: [-0.35, 0.8, 0.1], up: [0.8, 0.2, -0.3] }]} onHead={<><Binoc />{leaf(0)}</>} />
      <Man look={{ ...MOM, top: "#7A9A4E" }} at={[0.05, -0.75 * (1 - up(1)) - 0.08, -0.05]} yaw={0.05} pose={{ arms: [{ to: [-0.14, 1.2, 0.33], pole: [-1, -0.6, 0] }, { to: [0.1 + 0.05 * note, 1.27 + 0.03 * Math.sin(t * 23), 0.36], pole: [1, -0.6, 0] }], head: { pitch: 0.2 * note, yaw: 0.3 * (1 - note) }, face: { smile: 0.6, brow: 0.5 } }} eyes={{ open: 0.9, pitch: -0.35 * note, yaw: 0.35 * (1 - note) }} onHead={leaf(1)} hands={[{ i: 0, dir: [0.6, 0.3, 0.7], up: [-0.5, -0.4, 0.7] }, { i: 1, dir: [-0.5, -0.3, 0.8], up: [0.6, 0.6, 0.2], pose: "fist" }]}><group position={[-0.02, 1.27, 0.46]} rotation={[-0.75, 0, 0]}><RBox at={[0, 0, 0]} size={[0.3, 0.38, 0.016]} r={0.006} mat={clay("#B9804F")} /><RBox at={[0, -0.01, 0.01]} size={[0.26, 0.33, 0.008]} r={0.003} mat={clay("#FFFFFF")} /></group></Man>
      <Man look={{ ...TAN, top: "#7A9A4E" }} at={[0.86, -0.75 * (1 - up(2)) - 0.12, 0]} yaw={-0.15} pose={{ arms: [HANG, { to: [0.05, 1.36, 0.36], pole: [1, -0.6, 0] }], head: { roll: -0.06, yaw: 0.05 }, face: { smile: 1, open: 0.3 * clamp01(Math.sin(t * 9)), brow: 0.6 } }} eyes={{ open: 0.95, yaw: -0.15, pitch: -0.12 }} onHead={leaf(2)} hands={[{ i: 1, dir: [-0.3, 0.9, 0.3], up: [0.3, 0, 1], pose: "fist" }]}><Stopw at={[0.0, 1.5, 0.45]} t={t * 6} s={1.2} /></Man>
    </Studio>
  );
};
const wagon = (c: string) => build(`wt-wag-${c}`, () => { const d = "#" + new THREE.Color(c).lerp(new THREE.Color("#2B2733"), 0.25).getHexString(); return [{ g: BX(0.52, 0.34, 0.5, 0.07), c, at: [0, 0.32, 0] }, { g: BX(0.54, 0.06, 0.52, 0.02), c: "#FFF3DC", at: [0, 0.49, 0] }, { g: BX(0.44, 0.02, 0.4), c: d, at: [0, 0.515, 0] }, { g: BX(0.62, 0.05, 0.1), c: "#3B3642", at: [0, 0.15, 0] }, ...[-0.15, 0.15].flatMap((x) => [-0.22, 0.22].map((z): Part => ({ g: CY(0.085, 0.05, 20), c: "#3B3642", at: [x, 0.095, z], rot: [Math.PI / 2, 0, 0] })))] as Part[]; });
const railGeo = () => build("wt-rails", () => [...[-0.22, 0.22].map((z): Part => ({ g: BX(16, 0.03, 0.04), c: "#8C93AB", at: [0, 0.015, z] })), ...Array.from({ length: 40 }, (_, i): Part => ({ g: BX(0.12, 0.02, 0.66), c: "#A06B45", at: [-7.8 + i * 0.4, 0.0, 0] }))]);
const WP = 0.6;
const Train: React.FC<ShotP> = ({ t, T }) => {
  const roll = smooth((t - T.really + 0.75) / 1.25), sh = -5.2 * (1 - roll), on = (i: number) => T.shown + 0.15 + i * 0.26, off = smooth((t - T.twoT - 0.1) / 1.5), x = (i: number) => (i - 2.5) * WP + sh;
  const cam = shotAt(t, [{ at: 0, c: [-0.3, 0.95, 0], h: 3.3, yaw: 0.42, pitch: 0.14 }, { at: T.really - 0.6, dur: 1.9, c: [0.22, 1.0, 0], h: 3.9, yaw: 0.06, pitch: 0.13 }, { at: T.twoT, dur: 1.4, c: [0.2, 1.16, 0], h: 3.85, yaw: -0.1, pitch: 0.12 }]);
  const looks = [OLD, HERO, MOM, TAN, PAL, BIZ];
  return (
    <>
      <Studio view={cam} {...FAIR} at={[0, 1, 0]} area={3.2}>
        <Fair t={t} castle={[-1.2, 0, -8.5]} /><Built g={railGeo()} at={[0, 0, 0]} />
        <group position={[x(6) + 0.08, 0, 0]}><Built g={build("wt-loko", () => [{ g: BX(0.62, 0.3, 0.46, 0.06), c: "#8A6FC2", at: [0.05, 0.32, 0] }, { g: new THREE.CylinderGeometry(0.17, 0.17, 0.5, 28).rotateZ(Math.PI / 2), c: "#8A6FC2", at: [0.12, 0.54, 0] }, { g: BX(0.26, 0.5, 0.46, 0.04), c: "#2FA39A", at: [-0.17, 0.62, 0] }, { g: BX(0.36, 0.05, 0.54, 0.02), c: "#F2C230", at: [-0.17, 0.89, 0] }, { g: CY(0.05, 0.24, 18, 0.08), c: "#3B3642", at: [0.25, 0.8, 0] }, { g: SP(0.05), c: "#FFF3C4", at: [0.39, 0.54, 0] }, { g: BX(0.1, 0.16, 0.44), c: "#D8574A", at: [0.4, 0.16, 0] }, ...[-0.17, 0.05, 0.27].flatMap((q) => [-0.23, 0.23].map((z): Part => ({ g: CY(0.1, 0.05, 22), c: "#D8574A", at: [q, 0.11, z], rot: [Math.PI / 2, 0, 0] })))])} mat={painted(0.35, { coat: 0.5 })} />{[0, 1, 2, 3].map((i) => { const u = frac(t * 0.7 + i / 4); return <Ball key={i} at={[0.25 - 0.5 * u * (1 - 0.6 * roll), 0.98 + 0.7 * u, 0]} r={0.06 + 0.1 * u} mat={clay("#FFFFFF", { opacity: Math.round((1 - u) * 8) / 10 })} shadow={false} />; })}</group>
        {Array.from({ length: 6 }, (_, i) => { const free = i >= 4, f = clamp01((t - on(i)) / 0.3), pink = !free && f > 0.5, y = free ? 2.05 * off * (1 + 0.1 * (i - 4)) : 0.12 * Math.sin(Math.PI * f), sway = free ? 0.08 * Math.sin(t * 2.4 + i) * off : 0;
          return <group key={i} position={[x(i) + sway + (free ? 0.28 * (i - 4.5) * off : 0), y + 0.02, 0]} rotation={[0, 0, sway * 0.7]}><Built g={wagon(pink ? STAND : SIGN)} mat={painted(0.35, { coat: 0.5 })} /><Words at={[0, 0.32, 0.256]} h={0.28} max={0.6} color={pink ? "#FFFFFF" : INK}>10</Words>
            {free ? <>{[-0.14, 0, 0.14].map((q, j) => <group key={j} scale={[1, Math.max(0.01, smooth((t - T.twoT + 0.35) / 0.4)), 1]}><Seg a={[q * 0.8, 0.5, 0]} b={[q * 2, 1.25 + 0.12 * (j % 2), 0]} r={0.006} mat={clay("#FFFFFF")} /><Ball at={[q * 2, 1.4 + 0.12 * (j % 2), 0]} r={[0.16, 0.19, 0.16]} mat={gloss(["#D8574A", "#F2C230", "#8A6FC2"][(i + j) % 3])} /></group>)}</>
              : <group position={[0, 0.02, -0.02]} scale={0.5}><Toy look={looks[i]} at={[0, 0.28, 0]} pose={{ hip: -0.1, arms: [{ to: [-0.24, 1.0, 0.25] }, { to: [0.24, 1.0, 0.25] }], head: { yaw: 0.3 * Math.sin(t * 1.5 + i), roll: 0.08 * Math.sin(t * 2 + i) }, face: pink ? { ...BORED, eyes: 0.5 } : { smile: 0.7 } }} onHead={pink ? <Jaw k={smooth((t - on(i)) / 0.5)} /> : undefined} /></group>}</group>; })}
      </Studio>
      <Tag p={[0.0, 0, 0.3]} view={cam} dy={62} on={lab(t, T.really + 0.3, T.twoT - 0.1)} size={46} bg={SIGN}>գրված՝ 60 րոպե</Tag>
      <Tag p={[x(1.5), 0, 0.3]} view={cam} dy={62} on={pop(t, T.twoT)} size={54} bg={STANDL}>մոտ 2/3</Tag><Tag x={540} y={236} on={pop(t, T.shown)} size={42}>միջին ցուցանիշ</Tag>
    </>
  );
};
const Silent: React.FC<ShotP> = ({ t, T }) => {
  const z = clamp01((t - T.why - 0.25) / 0.65), done = smooth((t - T.notSay + 0.1) / 0.25);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.36, 0], h: 1.75, yaw: 0.2, pitch: 0.04 }, { at: T.why - 0.1, dur: 1.9, c: [0, 1.4, 0], h: 1.35, yaw: -0.08, pitch: 0.03 }]);
  const hx = lerp(-0.1, 0.13, z);
  const pose: ToyPose = { hip: 0.03 * done * (0.6 + 0.4 * Math.sin(t * 5)), arms: [done > 0.05 ? { to: [-0.4, lerp(1.0, 1.32, done), 0.2], pole: [-0.5, -1, 0] } : { to: [-0.24, 0.93, 0.06], pole: [-1, 0.1, -0.4] }, done > 0.05 ? { to: [lerp(hx, 0.4, done), lerp(1.45, 1.32, done), lerp(0.33, 0.2, done)], pole: [0.8, -1, 0] } : { to: [hx, 1.45, 0.32], pole: [1, -0.6, 0.2] }], head: { roll: 0.12 * Math.sin(t * 3) * done, yaw: 0.06 }, face: { brow: 0.8 + 0.4 * done, smile: 0, blush: 0.5 } };
  return (
    <Studio view={cam} {...FAIR} at={[0, 1.2, 0]} area={2.2}>
      <Fair t={t} castle={[0, 0, -5.6]} /><Bunting name="b" a={[-2.6, 3.0, -2]} b={[2.6, 3.0, -2]} n={15} />
      <Ringman at={[0, 0, 0]} pose={pose} eyes={{ open: 1, yaw: done > 0.4 ? 0.45 * Math.sin(t * 5) : lerp(-0.2, 0.2, z), pitch: done > 0.4 ? 0.12 : -0.2 }} hands={done > 0.05 ? [{ i: 0, dir: [-0.75, 0.3, 0.5], up: [-0.2, -1, 0.2], pose: "open" }, { i: 1, dir: [0.75, 0.3, 0.5], up: [0.2, -1, 0.2], pose: "open" }] : [{ i: 1, dir: [-0.8, 0.35, -0.1], up: [0.3, 0.6, 1], pose: "fist" }]} onHead={<group position={[0, 0, 0.004]}>{Array.from({ length: 13 }, (_, i) => { const u = i / 12, az = lerp(-0.42, 0.42, u); return u > z ? null : <group key={i} position={sk(az, -0.43, 0.207)} rotation={[0.42, az, 0]}><RBox at={[0, 0, 0]} size={[0.0115, i % 2 ? 0.056 : 0.044, 0.014]} r={0.003} mat={metal("#E9C04E", { rough: 0.2 })} /></group>; })}<group position={sk(lerp(-0.42, 0.45, z), -0.43, 0.214)} rotation={[0.42, 0, 0]}><RBox at={[0, 0, 0]} size={[0.026, 0.05, 0.018]} r={0.006} mat={metal("#C9CED6")} /><RBox at={[0.004, -0.045, 0.004]} size={[0.018, 0.055, 0.01]} r={0.004} mat={metal("#C9CED6")} /></group></group>} />
      <Folk people={[[-1.7, -2.6, 0.2], [1.8, -2.4, -0.3], [2.4, -3, 0], [-2.4, -3.1, 0.4], [1.2, -3.4, 0]].map(([x, zz, y], i) => ({ x, z: zz, yaw: y, id: 60 + i }))} hop={(i) => 0.04 * Math.abs(Math.sin(t * 5 + i))} />
    </Studio>
  );
};
// out of the line sooner than the sign said, and into the ride
const carG = () => build("wt-ride", () => [{ g: BX(1.0, 0.42, 1.0, 0.12), c: "#D8574A", at: [0, 0.3, 0.2] }, { g: BX(1.0, 0.5, 0.95, 0.12), c: "#D8574A", at: [0, 0.34, -0.85] }, { g: BX(0.9, 0.26, 0.5, 0.12), c: "#F2C230", at: [0, 0.32, 0.72] }, { g: BX(1.04, 0.05, 1.9, 0.02), c: "#FFF3DC", at: [0, 0.55, -0.28] }, { g: BX(0.86, 0.6, 0.12, 0.05), c: "#8A6FC2", at: [0, 0.72, -0.28] }, { g: BX(0.86, 0.6, 0.12, 0.05), c: "#8A6FC2", at: [0, 0.76, -1.28] }, ...[-0.28, 0.28].map((x): Part => ({ g: SP(0.09), c: "#FFF3C4", at: [x, 0.36, 0.95] })), { g: BX(0.94, 0.06, 0.06, 0.02), c: "#3B3642", at: [0, 0.68, 0.34] }]);
const trackG = () => build("wt-track", () => [...[-0.42, 0.42].map((x): Part => ({ g: new THREE.CylinderGeometry(0.05, 0.05, 40, 14).rotateX(Math.PI / 2), c: "#F4F7FA", at: [x, 0, -10] })), ...Array.from({ length: 50 }, (_, i): Part => ({ g: BX(1.0, 0.06, 0.12), c: "#8A6FC2", at: [0, -0.06, 9.6 - i * 0.8] })), { g: new THREE.CylinderGeometry(0.09, 0.09, 40, 16).rotateX(Math.PI / 2), c: "#8A6FC2", at: [0, -0.2, -10] }]);
const Joy: React.FC<ShotP> = ({ t, T }) => {
  if (t > T.quick - 0.55) {
    const k = t - T.quick + 0.55, tilt = 0.1 + 0.2 * Math.sin(k * 1.7 + 0.2), bank = 0.17 * Math.sin(k * 2.3), w = (i: number) => 1.74 + 0.05 * Math.sin(t * 13 + i * 2);
    const cam = shotAt(t, [{ at: 0, c: [0, 0.95, 0], h: 2.45, yaw: 0.6, pitch: 0.12 }, { at: T.quick - 0.6, dur: 2.7, c: [0, 1.0, -0.1], h: 2.2, yaw: 0.2, pitch: 0.2 }]);
    const rid = (i: number): ToyPose => ({ hip: -0.4, feet: [{ p: [-0.1, 0.1, 0.3] }, { p: [0.1, 0.1, 0.3] }], lean: -0.12, side: 0.12 * Math.sin(t * 5 + i), arms: [{ to: [-0.3, w(i) - 0.4, 0.1], pole: [-1, 0, 0] }, { to: [0.3, w(i + 1) - 0.4, 0.1], pole: [1, 0, 0] }], head: { pitch: -0.16, roll: 0.1 * Math.sin(t * 6 + i) }, face: i === 1 ? { smile: 1, open: 0.9, brow: 1.2, blush: 0.8 } : { smile: 1, open: 0.75 + 0.25 * Math.sin(t * 8 + i), brow: 1, blush: 0.8 } });
    return (
      <Studio view={cam} {...FAIR} at={[0, 1, 0]} area={2.8}>
        <Sky c={["#CDEAF9", "#9BD4F3", "#62B6E8"]} /><Clouds seed="rd" n={9} box={[[-14, 3, -26], [14, 13, -22]]} t={t} v={1.6} s={0.9} />
        <group rotation={[tilt, 0, bank]} position={[0, 0, 0]}><group position={[0, -6.2, -16 + frac(k * 0.12) * 5]} rotation={[0, 0, 0]}><Built g={PARKG()} mat={painted(0.95)} /><group position={[-4.4, 0, -4]}><Built g={castleGeo()} mat={painted(0.7)} /><Built g={gateGeo2()} mat={painted(0.7)} /></group><Wheel at={[6.4, 0, -4]} t={t} s={1.3} /><Trees at={[[-9, 0, 1.4], [3, 1, 1.2], [9, -1, 1.5], [-1.5, 2, 1.1], [-6, 3, 1.2]]} /></group></group>
        <group rotation={[tilt * 0.45, 0, -bank]} position={[0, 0.02 * Math.sin(t * 27), 0]}>
          <group position={[0, 0, frac(k * 6.5) * 0.8]}><Built g={trackG()} mat={painted(0.4)} /></group><Built g={carG()} mat={painted(0.35, { coat: 0.6, env: 0.9 })} />
          <Man look={HERO} at={[0.02, -0.06, 0.06]} pose={rid(0)} eyes={{ open: 1 }} hands={[{ i: 0, dir: [-0.2, 1, 0], up: [0, 0, -1] }, { i: 1, dir: [0.2, 1, 0], up: [0, 0, -1] }]} /><Man look={PAL} at={[-0.25, 0.12, -0.94]} pose={rid(1)} eyes={{ open: 0.08 }} hands={[{ i: 0, dir: [-0.2, 1, 0], up: [0, 0, -1] }, { i: 1, dir: [0.2, 1, 0], up: [0, 0, -1] }]} /><Man look={KID} scale={0.82} at={[0.27, 0.3, -0.92]} pose={rid(2)} eyes={{ open: 1 }} hands={[{ i: 0, dir: [-0.2, 1, 0], up: [0, 0, -1] }, { i: 1, dir: [0.2, 1, 0], up: [0, 0, -1] }]} />
        </group>
        <Copies geo={SP(1)} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} items={Array.from({ length: 22 }, (_, i) => { const u = frac(random(`cz${i}`) + k * 1.1); return { p: [(i % 2 ? 1 : -1) * (0.9 + 1.6 * random(`cx${i}`)), -0.2 + 3.0 * random(`cy${i}`), lerp(-6, 3, u)] as V3, s: [0.009, 0.009, 0.2 + 0.25 * random(`cr${i}`)] as V3 }; })} shadow={false} />
      </Studio>
    );
  }
  const k = smooth((t - T.but3 + 0.05) / 0.9), hop = (i: number) => 0.24 * Math.abs(Math.sin((t - T.out) * 5.6 + i * 0.7)) * smooth((t - T.out) / 0.3);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.3, -0.8], h: 3.3, yaw: -0.3, pitch: 0.08 }, { at: T.but3 - 0.1, dur: 1.9, c: [-0.02, 1.34, 0], h: 2.7, yaw: 0.04, pitch: 0.06 }, { at: T.glad - 0.2, dur: 1.0, c: [-0.05, 1.42, 0.3], h: 2.35, yaw: 0.16, pitch: 0.05 }]);
  const cheer = (i: number, x0: number): ToyPose => { const w = walk((t - T.but3) * 1.6 + i * 0.4), run = t < T.out; return { ...(run ? w : { feet: [{ p: [-0.13, 0, 0] }, { p: [0.13, 0, 0] }] as ToyPose["feet"] }), arms: [{ to: [-0.33, 1.72 + 0.04 * Math.sin(t * 13 + i), 0.12], pole: [-1, 0, 0] }, { to: [0.3, 1.66, 0.22], pole: [1, -0.2, 0] }], side: 0.06 * Math.sin(t * 7 + x0), head: { roll: 0.1 * Math.sin(t * 7 + i), pitch: -0.1 }, face: { smile: 1, open: i ? 0.8 : 0.5 + 0.3 * Math.sin(t * 11), brow: 1, blush: 0.8 } }; };
  const z = lerp(-2.6, 0.3, k), UPH: HandSpec[] = [{ i: 0, dir: [-0.2, 1, 0], up: [0, 0, -1] }, { i: 1, dir: [0.1, 1, 0.1], up: [0, 0, -1] }];
  return (
    <>
      <Studio view={cam} {...FAIR} at={[0, 1, -0.2]}>
        <Fair t={t} castle={[0.6, 0, -9.5]} /><Sign60 at={[1.42, 0, -1.7]} k={1} t={t} yaw={-0.25} />
        <Built g={build("wt-exit", () => [{ g: BX(0.2, 2.5, 0.24, 0.04), c: "#8A6FC2", at: [-1.3, 1.25, 0] }, { g: BX(0.2, 2.5, 0.24, 0.04), c: "#8A6FC2", at: [0.5, 1.25, 0] }, { g: BX(2.3, 0.4, 0.28, 0.06), c: "#D8574A", at: [-0.4, 2.55, 0] }, ...Array.from({ length: 7 }, (_, i): Part => ({ g: SP(0.065), c: "#FFF3C4", at: [-1.35 + i * 0.317, 2.55, 0.15] }))])} mat={painted(0.5)} at={[0, 0, -1.6]} />
        <Man look={HERO} at={[-0.38, hop(0), z]} yaw={0.08} pose={cheer(0, 0)} eyes={{ open: 0.9 }} hands={[UPH[0], { i: 1, dir: [0, 0.9, 0.3], up: [0.2, -0.2, 1], pose: "fist" }]}><Stopw at={[0.3, 1.86, 0.29]} t={(40 / 60) * Math.PI * 2} share={40 / 60} s={1.55} /></Man>
        <Man look={PAL} at={[-1.12, hop(1), z - 0.35]} yaw={0.2} pose={cheer(1, 1)} eyes={{ open: 0.08 }} hands={UPH} /><Man look={KID} scale={0.68} at={[0.42, hop(2) * 1.3, z - 0.15]} yaw={-0.1} pose={cheer(2, 2)} eyes={{ open: 1 }} hands={UPH} />
        <Folk people={LINE.slice(0, 12).map((p) => ({ ...p, z: p.z - 1.5 }))} />
      </Studio>
      <Tag p={[-0.08, 2.08 + hop(0), z + 0.3]} view={cam} dx={150} dy={-20} on={pop(t, T.glad - 0.15)} size={40} bg={SIGN}>մոտ 40 րոպե</Tag><Tag x={830} y={1075} on={pop(t, T.out)} size={34}>օրինակ</Tag>
    </>
  );
};

// ================================================================ the line that winds
const LN = 9, LW2 = 7.6, LG = 1.25;
const mazeWalls = () => build("wt-maze", () => {
  const o: Part[] = [{ g: BX(LW2 + 3.4, 0.06, LN * LG + 1.6), c: "#E9BE8C", at: [0, -0.02, -((LN - 1) * LG) / 2] }];
  for (let i = 0; i < LN; i++) { const z = -i * LG - LG / 2, d = i % 2 ? -1 : 1, W0 = i === LN - 1 ? LW2 + 2.6 : LW2 + 0.9, x = i === LN - 1 ? 0 : d * -0.85, c = ["#58A06A", "#4C9160"][i % 2]; o.push({ g: BX(W0, 1.75, 0.3, 0.08), c, at: [x, 0.87, z] }); for (let j = 0; j < 17; j++) o.push({ g: SP(1), c: ["#63B067", "#77BE6C", "#4F9A5A"][(i + j) % 3], at: [x - W0 / 2 + 0.25 + (j * (W0 - 0.5)) / 16, 1.74, z], s: [0.32, 0.22, 0.24] }, ...((i + j) % 4 === 0 ? [{ g: SP(0.05), c: ["#EF6F6C", "#F2C230", "#FFFFFF"][j % 3], at: [x - W0 / 2 + 0.3 + (j * (W0 - 0.5)) / 16, 1.0 + 0.3 * (j % 2), z + 0.16] as V3 } as Part] : [])); }
  for (let j = 0; j < 150; j++) o.push({ g: SP(1), c: ["#63B067", "#58A06A", "#6DBA6A", "#4F9A5A"][j % 4], at: [-5 + 8.2 * random(`lx${j}`), 0.1 + 1.55 * random(`ly${j}`), -LG / 2 + 0.13], s: [0.17, 0.13, 0.07], rot: [0, 0, random(`lz${j}`) * 3] });
  for (const s of [-1, 1]) o.push({ g: BX(0.3, 1.75, LN * LG + 0.2, 0.08), c: "#4C9160", at: [s * (LW2 / 2 + 1.35), 0.87, -((LN - 1) * LG) / 2 - 0.3] });
  return o;
});
// a place on the winding path: s metres from the front end (lane 0 is the nearest to us)
const lane = (s: number): { x: number; z: number; yaw: number } => {
  const L = LW2 + 0.9 + LG, i = Math.max(0, Math.min(LN - 1, Math.floor(s / L))), q = s - i * L, d = i % 2 ? -1 : 1, run = LW2 + 0.9;
  if (q < run) return { x: d * (-run / 2 + q), z: -i * LG, yaw: (d * Math.PI) / 2 };
  return { x: (d * run) / 2, z: -i * LG - (q - run), yaw: Math.PI };
};
const Maze: React.FC<ShotP> = ({ t, T }) => {
  const up = smooth((t - T.winds + 0.1) / 2.3), mv = (t - T.que.start) * 0.22, start = 4.0;
  const cam = shotAt(t, [{ at: 0, c: [0.2, 1.3, 0], h: 2.5, yaw: 0.34, pitch: 0.05 }, { at: T.que.start - 0.05, dur: 0.95, c: [0.15, 1.3, 0], h: 2.3, yaw: 0.24, pitch: 0.06 }, { at: T.winds - 0.15, dur: 2.5, c: [0, 0.6, -4.4], h: 11.0, yaw: 0.0, pitch: 1.02 }, { at: T.deco - 1.0, dur: 1.3, c: [0, 0.8, -4.8], h: 11.8, yaw: -0.16, pitch: 0.86 }]);
  const people: Body[] = Array.from({ length: 142 }, (_, i) => { const s = 0.3 + i * 0.6 + mv, q = lane(s); return { x: q.x, z: q.z, yaw: q.yaw, id: 200 + i, s: 0.86 + 0.14 * random(`mz${i}`) }; }).filter((_, i) => up > 0.06 ? i < 5 || i > 8 : i < 3 || i > 10);
  const h = lane(start + mv), y = h.yaw - 0.75, pose = (i: number): ToyPose => ({ feet: tap(t + i, 5), head: { yaw: i === 0 ? 0.35 * Math.sin(t * 2.6) : 0.2 * Math.sin(t * 1.5 + i), roll: 0.05 * Math.sin(t * 2 + i) }, arms: [{ to: [-0.24, 0.93, 0.06], pole: [-1, 0.1, -0.4] }, i === 0 ? { to: [0.15, 1.66, 0.2], pole: [1, 0.1, 0.1] } : HANG], face: i === 0 ? { smile: 0.9, brow: 0.8 } : { smile: 0.5 } });
  const you = up < 0.5 ? undefined : [h.x, 2.0, h.z] as V3;
  return (
    <>
      <Studio view={cam} {...FAIR} at={[0, 0.5, lerp(0, -4.4, up)]} area={up > 0.05 ? 8.5 : 3.4} creases={1}>
        <FairSky t={t} /><RBox at={[0, -0.1, -10]} size={[80, 0.1, 60]} mat={clay("#9CCB74", { rough: 1 })} /><Built g={mazeWalls()} mat={painted(0.95)} />
        <group position={[2.9, 0, -13.6]}><Built g={castleGeo()} mat={painted(0.7)} /><Built g={gateGeo2()} mat={painted(0.7)} /></group><Wheel at={[-5.0, 0, -14.4]} t={t} s={1.1} /><Trees at={[[-8, -3, 1.2], [8, -2, 1.2], [-8.6, -8, 1.4], [8.4, -7.5, 1.3], [7.4, -11, 1.1], [-7.5, -12, 1.2]]} />
        <Folk people={people} hop={(i) => 0.03 * Math.abs(Math.sin(t * 5 + i * 1.7))} />
        <Man at={[h.x, 0, h.z]} yaw={y} pose={pose(0)} eyes={{ open: 0.95, yaw: 0.3 * Math.sin(t * 2.6) }} hands={[{ i: 0, dir: [0.75, -0.5, 0.5], up: [-0.6, 0.2, 0.6] }, { i: 1, dir: [-0.9, 0.12, 0.3], up: [0, 1, 0.3], pose: "flat" }]} />
        {([[OLD, 0.95, 1], [PAL, -0.85, 2]] as [ToyLook, number, number][]).map(([l, d, i]) => { const q = lane(start + mv + d); return <Man key={i} look={l} at={[q.x, 0, q.z]} yaw={y} pose={pose(i)} onHead={i === 1 ? <Glasses /> : undefined} />; })}
        {you ? <group position={[h.x, 2.35 + 0.18 * Math.abs(Math.sin(t * 4)), h.z]} scale={2.2}><mesh rotation={[Math.PI, 0, 0]} position={[0, 0.12, 0]} material={gloss(STAND, { emissive: STAND, glow: 0.35 })} castShadow><coneGeometry args={[0.14, 0.26, 32]} /></mesh></group> : null}
      </Studio>
      {you ? <Tag p={[h.x, 3.3, h.z]} view={cam} dy={-34} on={pop(t, T.unseen - 0.1)} size={48} bg={STAND} ink="#FFFFFF">դու</Tag> : null}
    </>
  );
};
// inside: a glowing cave, a dragon, buttons to hit
const caveGeo = () => build("wt-cave", () => {
  const o: Part[] = [{ g: BX(14, 0.1, 18.5), c: "#4A3F78", at: [0, -0.05, 4.75] }, { g: BX(14, 5, 0.3), c: "#54488C", at: [0, 2.5, -2.4] }];
  for (let i = 0; i < 34; i++) { const x = -6 + (i % 17) * 0.75, y = i < 17 ? 0.35 : 3.6 + 0.35 * random(`cv${i}`); o.push({ g: SP(1), c: ["#5F529C", "#6A5CAA", "#4E4384"][i % 3], at: [x, y, -2.1 + 0.2 * random(`cw${i}`)], s: [0.62, 0.45 + 0.4 * random(`cu${i}`), 0.45] }); }
  for (let i = 0; i < 9; i++) o.push({ g: CY(0.02, 0.5 + 0.5 * random(`st${i}`), 14, 0.17), c: "#6A5CAA", at: [-4 + i * 1.0, 3.35, -1.7] });
  for (let i = 0; i < 9; i++) o.push({ g: BX(1.4, 0.02, 0.62), c: i % 2 ? "#7B6CBC" : "#8474C6", at: [-5.6 + i * 1.42, 0.005, 0.1] });
  return o;
});
const Shroom: React.FC<{ at: V3; s: number; c: string; k: number }> = ({ at, s, c, k }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="wt-stem" pts={[[0, 0], [0.1, 0], [0.07, 0.2], [0.06, 0.42], [0, 0.44]]} mat={clay("#F3EAD9")} /><Lathe at={[0, 0.36, 0]} name="wt-hatM" pts={[[0, 0.02], [0.2, 0], [0.27, 0.04], [0.24, 0.14], [0.13, 0.23], [0, 0.26]]} mat={clay(c, { emissive: c, glow: Math.round((0.35 + 0.5 * k) * 10) / 10 })} />{[[0.1, 0.55, 0.15], [-0.12, 0.53, 0.14], [0.0, 0.59, 0.08], [0.18, 0.48, 0.1]].map(([x, y, z], i) => <Ball key={i} at={[x, y, z]} r={0.03} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} />)}</group>;
const dragonG = () => build("wt-dragon", () => { const G = "#3FAE8C", D = "#2C8A6E", o: Part[] = [{ g: SP(1), c: G, at: [0, 0, 0], s: [0.42, 0.4, 0.44] }, { g: SP(1), c: G, at: [0, -0.1, 0.42], s: [0.3, 0.2, 0.34] }, { g: SP(1), c: "#BDE5C8", at: [0, -0.2, 0.4], s: [0.26, 0.14, 0.32] }]; for (const s of [-1, 1]) o.push({ g: SP(0.13), c: "#FFFFFF", at: [s * 0.2, 0.26, 0.26] }, { g: SP(0.065), c: "#17141C", at: [s * 0.2, 0.27, 0.36] }, { g: SP(0.05), c: D, at: [s * 0.11, 0.02, 0.7] }, { g: CY(0.075, 0.34, 16, 0.01), c: "#F7E2B0", at: [s * 0.2, 0.5, -0.05], rot: [-0.4, 0, -s * 0.35] }, { g: SP(1), c: D, at: [s * 0.45, 0.12, -0.08], s: [0.18, 0.1, 0.05], rot: [0, 0, s * 0.5] }); for (let i = 0; i < 4; i++) o.push({ g: CY(0.09, 0.22, 4, 0.005), c: "#F28C38", at: [0, 0.42 - 0.14 * i, -0.18 - 0.16 * i], rot: [-0.5 - 0.35 * i, 0, 0] }); for (let i = 0; i < 7; i++) o.push({ g: SP(1), c: i % 2 ? G : "#46B896", at: [0.05 * i, -0.25 - 0.18 * i, -0.3 - 0.06 * i], s: [0.3, 0.26, 0.3] }); return o; });
// a table of holes in front of the queue: little ones look out, soft hammers come down
const HOLE: V3[] = Array.from({ length: 8 }, (_, i) => [-1.02 + (i % 4) * 0.44, 0.86, i < 4 ? -0.1 : 0.16]);
const consoleGeo = () => build("wt-console", () => [{ g: BX(2.0, 0.74, 0.66, 0.06), c: "#F28C38", at: [-0.36, 0.4, 0.04] }, { g: BX(2.12, 0.1, 0.76, 0.04), c: "#FFE2A8", at: [-0.36, 0.81, 0.04] }, { g: BX(1.8, 0.4, 0.04, 0.03), c: "#D8574A", at: [-0.36, 0.4, 0.38] }, ...Array.from({ length: 9 }, (_, i): Part => ({ g: SP(0.05), c: ["#FFF3C4", "#7FE0C4"][i % 2], at: [-1.16 + i * 0.2, 0.4, 0.41] })), ...HOLE.map((h): Part => ({ g: CY(0.125, 0.012, 32), c: "#3B2A3E", at: [h[0], 0.864, h[2]] }))]);
const moleGeo = () => build("wt-mole", () => [{ g: SP(1), c: "#8A6FC2", at: [0, -0.02, 0], s: [0.1, 0.15, 0.1] }, { g: SP(1), c: "#C9B8EE", at: [0, -0.05, 0.05], s: [0.065, 0.09, 0.06] }, { g: SP(0.022), c: "#EE8FA8", at: [0, 0.055, 0.1] }, ...[-1, 1].flatMap((q): Part[] => [{ g: SP(0.027), c: "#FFFFFF", at: [q * 0.036, 0.09, 0.074] }, { g: SP(0.014), c: "#17141C", at: [q * 0.034, 0.09, 0.096] }, { g: SP(1), c: "#8A6FC2", at: [q * 0.07, 0.13, 0], s: [0.03, 0.05, 0.02] }])]);
const Hammer: React.FC<{ at: V3; d: number; c: string }> = ({ at, d, c }) => <group position={at} rotation={[lerp(-0.35, 1.62, d), 0, 0]}><Seg a={[0, -0.05, 0]} b={[0, 0.3, 0]} r={0.017} mat={clay("#FFE2A8")} /><mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss(c)} castShadow><cylinderGeometry args={[0.078, 0.078, 0.2, 30]} /></mesh></group>;
const Cave: React.FC<ShotP> = ({ t, T }) => {
  const a = T.deco, beat = Math.max(0, t - a) * 2.3, n = Math.floor(beat), f = beat - n, A = [1, 4, 0, 5, 1, 0, 4, 1, 5, 0, 1, 4, 0][n % 13], B = [3, 6, 7, 2, 3, 6, 2, 7, 3, 6, 2, 3, 7][n % 13], C = [6, 2, 5, 7, 4, 3, 1, 4, 0, 2, 5, 0, 6][n % 13], puff = frac((t - a) * 0.55);
  const pk = smooth(f / 0.22) * (1 - smooth((f - 0.6) / 0.1)), d = f < 0.42 ? smooth(1 - f / 0.25) : Math.pow(clamp01((f - 0.42) / 0.2), 2), up = (i: number) => (i === A || i === B ? pk : i === C ? Math.sin(Math.PI * clamp01(f)) * 0.75 : 0);
  const cam = shotAt(t, [{ at: 0, c: [1.05, 1.42, -0.5], h: 3.2, yaw: -0.36, pitch: 0.08 }, { at: a - 0.1, dur: 1.5, c: [0.8, 1.38, -0.4], h: 2.9, yaw: -0.16, pitch: 0.1 }, { at: T.games - 0.65, dur: 1.0, c: [-0.36, 1.18, -0.2], h: 2.3, yaw: 0.2, pitch: 0.16 }, { at: T.busy2 - 0.2, dur: 1.6, c: [-0.28, 1.2, -0.2], h: 2.5, yaw: -0.04, pitch: 0.13 }]);
  const L = 1.05 * (1 - smooth((t - T.games - 0.1) / 1.3)), hAt: V3 = [-0.84, 0, -0.62], kAt: V3 = [0.08, 0.16, -0.58];
  const hand = (i: number, at: V3, s: number): V3 => { const x = (HOLE[i][0] - at[0]) / s, z = (HOLE[i][2] - at[2]) / s; return mix3([0.47, 1.4, 0.12], [x, (0.98 - at[1]) / s, z - 0.3], d); };
  const hh = hand(A, hAt, 1), kh = hand(B, kAt, 0.7);
  const hp: ToyPose = { lean: 0.1 + 0.16 * d, hip: -0.03 * d, head: { pitch: 0.12, roll: 0.06 * Math.sin(t * 6), yaw: 0.1 }, arms: [{ to: [-0.26, 1.02, 0.3], pole: [-1, -0.5, 0] }, { to: hh, pole: [1, -0.3, 0] }], face: { smile: 1, open: 0.75 * clamp01(1 - f * 1.5), brow: 0.5 + 0.6 * (1 - d), blush: 0.7 } };
  const kp: ToyPose = { lean: 0.08 + 0.16 * d, hip: 0.03 * (1 - d), head: { pitch: 0.1, roll: -0.06 * Math.sin(t * 7) }, arms: [{ to: [-0.3, 1.5 - 0.3 * d, 0.2], pole: [-1, -0.3, 0] }, { to: kh, pole: [1, -0.3, 0] }], face: { smile: 1, open: 0.8 * (1 - d) + 0.2, brow: 1, blush: 0.8 } };
  return (
    <Studio view={cam} floor={false} bg="#3B3266" at={[cam.look[0], 1.1, -0.4]} area={3} ambient={0.62} light={1.6} keyColor="#FFE6C8" keyDir={[2.2, 5.6, 5.4]} shade={0.7}>
      <Built g={caveGeo()} mat={painted(0.9)} /><pointLight position={[-0.4, 1.6, 0.9]} intensity={1.6} distance={4} color="#FFD27A" /><pointLight position={[2.2, 1.6, 0.6]} intensity={3} distance={5} color="#8FE3FF" />
      {([[-2.2, -1.5, 1.9, "#4FD0E0"], [-1.75, -1.0, 1.0, "#F28C38"], [-0.4, -1.8, 1.7, "#F2C230"], [0.7, -1.6, 1.2, "#4FD0E0"], [2.95, -1.5, 2.1, "#F28C38"], [3.4, -0.9, 1.1, "#4FD0E0"]] as [number, number, number, string][]).map(([x, z, s, c], i) => <Shroom key={i} at={[x, 0, z]} s={s} c={c} k={0.5 + 0.5 * Math.sin(t * 3 + i * 1.6)} />)}
      {Array.from({ length: 8 }, (_, i) => <group key={i} position={[-3 + i * 0.95, 2.62 + 0.14 * Math.sin(i * 2), -0.9]}><Seg a={[0, 0.12, 0]} b={[0, 1.2, 0]} r={0.008} mat={clay("#2B2733")} /><Ball at={[0, 0, 0]} r={[0.11, 0.14, 0.11]} mat={clay(["#FFC95A", "#EF6F6C", "#7FE0C4"][i % 3], { emissive: ["#FFB02E", "#EF6F6C", "#4FD0A8"][i % 3], glow: 0.9 })} shadow={false} /></group>)}
      <Built g={consoleGeo()} mat={painted(0.4, { coat: 0.4 })} />{HOLE.map((h, i) => { const k = up(i); return k < 0.03 ? null : <group key={i} position={[h[0], 0.8 + 0.15 * k, h[2]]} scale={[1, lerp(0.5, 1, k), 1]}><Built g={moleGeo()} mat={painted(0.6)} /></group>; })}
      <Waiter at={hAt} pose={hp} L={L} t={t} then={[[0, 0.74, 0.24], [0, 0.5, 0.25], [0, 0.2, 0.26]]} eyes={{ open: 1, yaw: 0.25 * ((A % 4) - 0.5), pitch: -0.42 }} hands={[{ i: 0, dir: [0.2, -0.3, 0.9], up: [0, 1, 0.3], pose: "flat" }, { i: 1, dir: [-0.8, 0.1, 0.4], up: [0, 0.4, 1], pose: "fist" }]}><Hammer at={[hh[0] - 0.05, hh[1] + 0.02, hh[2] + 0.07]} d={d} c="#D8574A" /></Waiter>
      <RBox at={[0.08, 0.08, -0.58]} size={[0.6, 0.16, 0.42]} r={0.03} mat={clay("#8A6FC2")} /><Man look={KID} at={kAt} scale={0.7} pose={kp} eyes={{ open: 1, pitch: -0.3, yaw: 0.2 }} hands={[{ i: 0, dir: [-0.1, 1, 0], up: [0, 0, -1] }, { i: 1, dir: [-0.8, 0.1, 0.4], up: [0, 0.4, 1], pose: "fist" }]}><Hammer at={[kh[0] - 0.05, kh[1] + 0.02, kh[2] + 0.07]} d={d} c="#4FD0E0" /></Man>
      <Man look={PAL} at={[1.02, 0, -0.5]} yaw={0.6} pose={{ hip: 0.03 * Math.abs(Math.sin(t * 6)), lean: -0.1, arms: [{ to: [-0.12, 1.34, 0.26], pole: [-1, -0.5, 0] }, { to: [0.34, 1.28, 0.26], pole: [1, -0.6, 0] }], head: { yaw: 0.25, pitch: -0.1 }, face: { smile: 1, open: 0.65, brow: 1.1 } }} eyes={{ open: 1, yaw: 0.35, pitch: 0.12 }} hands={[{ i: 0, dir: [0, 1, 0.1], up: [0, 0, -1] }, { i: 1, dir: [0, 1, 0.1], up: [0, 0, -1] }]} />
      <group position={[2.08, 1.55 + 0.06 * Math.sin(t * 2), -0.9]} rotation={[0.1 * Math.sin(t * 2.3), -0.7 + 0.2 * Math.sin(t * 1.4), 0.05 * Math.sin(t * 3)]} scale={1.15}><Built g={dragonG()} mat={painted(0.6, { coat: 0.2 })} />{Array.from({ length: 5 }, (_, i) => { const u = clamp01(puff * 1.5 - i * 0.1); return u <= 0 || u >= 1 ? null : <Ball key={i} at={[(i % 2 ? 0.12 : -0.12) * (1 + u), 0.05 + 0.35 * u, 0.75 + 0.7 * u]} r={0.05 + 0.13 * u} mat={clay("#FFFFFF", { opacity: Math.round((1 - u) * 8) / 10 })} shadow={false} />; })}</group>
    </Studio>
  );
};

// ================================================================ takeaway: clock and feeling
const Halves: React.FC<ShotP> = ({ t, T }) => {
  const lift = smooth((t - T.feel + 0.75) / 0.5), at: V3 = [0.42, 0, 0];
  const cam = shotAt(t, [{ at: 0, c: [-0.15, 1.12, 0.1], h: 2.4, yaw: -0.22, pitch: 0.1 }, { at: T.take.start, dur: 1.6, c: [-0.18, 1.16, 0.1], h: 2.15, yaw: -0.06 }, { at: T.feel - 0.8, dur: 1.3, c: [0.0, 1.14, 0.1], h: 1.98, yaw: 0.12, pitch: 0.08 }]);
  const pose: ToyPose = { feet: tap(t, 0), side: 0.05 * Math.sin(t * 2), head: { yaw: lerp(-0.5, 0.1, lift), pitch: lerp(-0.08, 0.16, lift), roll: 0.08 * lift * Math.sin(t * 4) }, arms: [{ to: lift > 0.02 ? [lerp(-0.24, -0.13, lift), lerp(0.93, 1.06, lift), lerp(0.06, 0.32, lift)] : [-0.24, 0.93, 0.06], pole: [-1, -0.2, -0.3] }, { to: [lerp(0.24, 0.15, lift), lerp(0.93, 1.12, lift), lerp(0.06, 0.32, lift)], pole: [1, -0.2, -0.3] }], face: lift > 0.5 ? { smile: 0.8, brow: 0.9, blush: 0.6 } : { smile: -0.2, worry: 0.6 } };
  return (
    <Studio view={cam} {...AIR} area={2.5}>
      <Hall t={t} plane={-3.2} /><Belt run={t * 0.3} />
      <group position={[-0.72, 0, -0.1]}><Seg a={[0, 0, 0]} b={[0, 1.2, 0]} r={0.05} mat={metal("#8C93AB")} /><RBox at={[0, 0.03, 0]} size={[0.5, 0.06, 0.4]} r={0.02} mat={metal("#8C93AB")} /></group><Clock at={[-0.72, 1.52, -0.02]} r={0.4 + 0.012 * bump(t, T.clock2, 0.4)} min={8 + (t - T.take.start) * 2.5} yaw={0.12} />
      <Waiter at={at} pose={pose} L={2.5} t={t} path={[...fall(at, 0, pose, []).slice(0, 4), ...([[0, 0.84, 0.23 + 0.16 * lift], [0, 0.68, 0.3 + 0.08 * lift], [0.01, 0.56, 0.42]] as V3[]).concat(BEARDX.slice(3)).map((p): V3 => [p[0] + at[0], p[1], p[2]])]} eyes={{ open: lerp(0.7, 1, lift), yaw: lerp(-0.35, 0, lift), pitch: lerp(0.05, -0.35, lift) }} hands={[lift > 0.1 ? { i: 0, dir: [0.8, 0.1, 0.5], up: [-0.4, -0.6, 0.7] } : { i: 0, dir: [0.75, -0.5, 0.5], up: [-0.6, 0.2, 0.6] }, lift > 0.1 ? { i: 1, dir: [-0.8, 0.1, 0.5], up: [0.4, -0.6, 0.7] } : { i: 1, dir: [-0.75, -0.5, 0.5], up: [0.6, 0.2, 0.6] }]} />
    </Studio>
  );
};
// fill your time: the beard makes a good skipping rope
const Skip: React.FC<ShotP> = ({ t, T }) => {
  const ph = (t - T.next) * 7.2, sw = smooth((t - T.next) / 0.5), A = lerp(0.3, 0.98, sw), hA: V3 = [-1.18, 0, 0], pA: V3 = [1.2, 0, 0], bot = 0.5 - 0.5 * Math.cos(ph), jump = 0.34 * Math.pow(Math.max(0, Math.cos(ph)), 1.2) * sw;
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.05, 0], h: 2.9, yaw: 0.36, pitch: 0.12 }, { at: T.next - 0.1, dur: 2.3, c: [0, 1.06, 0], h: 2.6, yaw: -0.1, pitch: 0.09 }]);
  const hp: ToyPose = { hip: -0.03 * bot, lean: -0.05, head: { roll: 0.05 * Math.sin(ph), pitch: 0.03 }, arms: [HANG, { to: [0.3, 1.5 + 0.06 * Math.sin(ph), 0.12], pole: [1, -0.5, 0] }], face: { smile: 1, brow: 0.8, blush: 0.7 } }, pw: ToyPose = { hip: -0.03 * bot, arms: [{ to: [-0.1 + 0.07 * Math.sin(ph), 1.14 - 0.08 * Math.cos(ph), 0.4], pole: [-1, -0.5, 0] }, { to: [0.28, 0.95, 0.05], pole: [1, 0, -0.4] }], face: { smile: 1, open: 0.5, brow: 0.8 } };
  const pend: V3 = [pA[0] - 0.42, 1.14 - 0.08 * Math.cos(ph), 0.12], p0 = fall(hA, 1.2, hp, []).slice(0, 2), s: V3 = [hA[0] + 0.3, 1.33, 0.12];
  const rope: V3[] = [...p0, s, ...Array.from({ length: 9 }, (_, i): V3 => { const u = (i + 1) / 10, e = Math.pow(Math.sin(Math.PI * u), 0.75) * A; return [lerp(s[0], pend[0], u), lerp(s[1], pend[1], u) - e * Math.cos(ph) * (Math.cos(ph) > 0 ? 1.1 : 0.95), lerp(s[2], pend[2], u) + e * Math.sin(ph) * 0.8]; }), pend, [pend[0] + 0.1, pend[1] - 0.12, pend[2] + 0.03], [pend[0] + 0.12, pend[1] - 0.3, pend[2] + 0.04]];
  return (
    <>
      <Studio view={cam} {...AIR} area={2.9}>
        <Hall t={t} plane={-1.5} /><group position={[0, 0, -1.85]}><Belt run={t * 0.3} at={[0, 0, 0]} />{[-1.7, 0.4, 2.2].map((x, i) => <Case key={i} at={[frac((x + 4 + t * 0.3) / 8) * 8 - 4, BT, 0]} c={["#4F74B5", "#E2B33C", "#8A6FC2"][i]} s={0.8} yaw={0.2 * i} />)}</group>
        <Man at={hA} yaw={1.2} pose={hp} jaw={1} eyes={{ open: 0.95 }} hands={[{ i: 1, dir: [0.1, 1, 0], up: [0, 0, -1] }]} /><Beard pts={rope} L={20} t={0} w={0.085} side={[0, 0.2, 1]} />
        <Man look={PAL} at={pA} yaw={-1.2} pose={pw} eyes={{ open: 0.9 }} hands={[{ i: 0, dir: [0.1, 0.1, 1], up: [-1, 0.2, 0], pose: "fist" }]} />
        <Man look={KID} at={[0.02, jump, 0.12]} yaw={0.12} scale={0.7} pose={{ feet: [{ p: [-0.1, 0.06 + 0.35 * jump, -0.08 * (jump > 0.05 ? 1 : 0)], pitch: 0.5 * clamp01(jump * 6) }, { p: [0.1, 0.06 + 0.35 * jump, -0.08 * (jump > 0.05 ? 1 : 0)], pitch: 0.5 * clamp01(jump * 6) }], arms: [{ to: [-0.42, 1.25 + 0.6 * jump, 0.1], pole: [-0.5, -1, 0] }, { to: [0.42, 1.25 + 0.6 * jump, 0.1], pole: [0.5, -1, 0] }], face: { smile: 1, open: 0.8, brow: 1.2, blush: 0.9 } }} eyes={{ open: 1 }} hands={[{ i: 0, dir: [-0.8, 0.6, 0], up: [0, 0, -1] }, { i: 1, dir: [0.8, 0.6, 0], up: [0, 0, -1] }]} />
        <Man look={OLD} at={[-0.55, 0, -0.95]} yaw={0.15} pose={{ hip: 0.02 * Math.abs(Math.sin(ph)), arms: [{ to: [-0.08 - 0.06 * Math.abs(Math.sin(ph)), 1.24, 0.32], pole: [-1, -0.5, 0] }, { to: [0.08 + 0.06 * Math.abs(Math.sin(ph)), 1.24, 0.32], pole: [1, -0.5, 0] }], face: GLAD }} onHead={<Glasses />} hands={[{ i: 0, dir: [0.1, 1, 0.2], up: [-1, 0, 0], pose: "flat" }, { i: 1, dir: [-0.1, 1, 0.2], up: [1, 0, 0], pose: "flat" }]} /><Man look={MOM} at={[0.68, 0, -0.95]} yaw={-0.1} pose={{ hip: 0.02 * Math.abs(Math.sin(ph + 1)), arms: [{ to: [-0.07 - 0.06 * Math.abs(Math.sin(ph)), 1.22, 0.32], pole: [-1, -0.5, 0] }, { to: [0.07 + 0.06 * Math.abs(Math.sin(ph)), 1.22, 0.32], pole: [1, -0.5, 0] }], face: { smile: 1, open: 0.4 } }} hands={[{ i: 0, dir: [0.1, 1, 0.2], up: [-1, 0, 0], pose: "flat" }, { i: 1, dir: [-0.1, 1, 0.2], up: [1, 0, 0], pose: "flat" }]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.fill - 0.1)} size={54} bg={GOL}>զբաղեցրու ժամանակդ</Tag>
    </>
  );
};
// and find out how much is left: the board turns, the beard rolls up, the case is here
const Left: React.FC<ShotP> = ({ t, T }) => {
  const fl = clamp01((t - T.learn - 0.02) / 0.35), kn = fl > 0.5, z = smooth((t - T.left + 0.25) / 0.4), at: V3 = [-0.22, 0, -0.06], take = smooth((t - T.end - 0.05) / 0.35);
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.5, 0], h: 2.55, yaw: 0.2, pitch: 0.03 }, { at: T.learn - 0.1, dur: 1.0, c: [0.08, 1.42, 0], h: 2.4, yaw: 0.1, pitch: 0.06 }, { at: T.left - 0.1, dur: 1.4, c: [-0.02, 1.32, 0.1], h: 2.2, yaw: -0.1, pitch: 0.08 }]);
  const cx = lerp(-2.6, 0.2, smooth((t - T.learn) / (T.end - T.learn + 0.1)));
  const pose: ToyPose = { hip: 0.03 * Math.abs(Math.sin(t * 8)) * z, head: { pitch: lerp(-0.16, 0.0, z), yaw: lerp(0.28, 0.05, z), roll: 0.07 * z * Math.sin(t * 5) }, arms: [HANG, z > 0.5 ? { to: [0.32, 1.6 + 0.04 * Math.sin(t * 12), 0.16], pole: [1, -0.4, 0] } : HANG], face: kn ? (z < 0.7 ? WOW : GLAD) : { smile: -0.4, worry: 0.8 } };
  return (
    <>
      <Studio view={cam} {...AIR} area={2.5}>
        <Hall t={t} plane={0.2} /><Belt run={t * 0.8} /><Case at={[cx, BT + 0.5 * take, BZ - 0.1 * take]} c="#4F74B5" s={0.95} yaw={0.15} />
        <group position={[0.5, 2.15, -0.35]}>{[-0.5, 0.5].map((x) => <Seg key={x} a={[x, 0.2, 0]} b={[x, 2, 0]} r={0.016} mat={metal()} />)}<group rotation={[fl * Math.PI * 2, 0, 0]}><Panel at={[0, 0, 0]} w={1.3} h={0.5} text={kn ? "2 րոպե" : "? րոպե"} th={0.42} /></group></group>
        <Waiter at={at} pose={pose} L={lerp(1.5, 0.0, z)} t={t} path={[...fall(at, 0, pose, []).slice(0, 4), ...([[0, 0.84, 0.23], [0, 0.68, 0.28], [0.01, 0.56, 0.42]] as V3[]).concat(BEARDX.slice(3)).map((p): V3 => [p[0] + at[0], p[1], p[2]])]} eyes={see(at, 0, pose, z > 0.6 ? [0.1, 1.5, 6] : [0.5, 2.15, 0.3], { open: kn ? 1 : 0.6 })} hands={z > 0.5 ? [{ i: 1, dir: [0.1, 1, 0], up: [0, 0, -1] }] : []} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.learn + 0.05)} size={50} bg={SIGN}>իմացիր՝ որքան է մնացել</Tag>
    </>
  );
};

// ================================================================ the plan
const HOOK = "Նույն 8 րոպեն՝|երկար կամ կարճ", CLOSE = "Մասամբ՝ ժամացույց,|մասամբ՝ զգացողություն";
const Scene: React.FC<{ S: Timeline }> = withFont(({ S }) => {
  const t = useT(), T = times(S), end = T.end + 0.55;
  const plan: [number, React.FC<ShotP>][] = [[-1, Stuck], [T.dep - 0.12, Eight], [T.know - 0.1, Crowded], [T.park - 0.12, Entrance], [T.shop - 0.2, Shop], [T.hou.start - 0.05, Crowded], [T.pass + 0.02, ClerkDesk], [T.from - 0.1, Walk1], [T.port - 0.08, Office], [T.longer + 0.12, Corridor], [T.andS + 0.22, Walk6], [T.total - 0.08, TwoRows], [T.but - 0.08, ClerkDesk], [T.hon.start - 0.05, Gossip], [T.but2 - 0.08, Archive],
    [T.emp.start - 0.05, TwoChairs], [T.nothing - 0.08, Sagging], [T.studies - 0.08, Anglers], [T.rul.start - 0.05, BusStop], [T.unexp - 0.08, Flock], [T.unf - 0.08, Shop], [T.alone - 0.08, Night], [T.dis.start - 0.05, Entrance], [T.fans - 0.1, Fans], [T.really - 0.45, Train], [T.why - 0.1, Silent], [T.but3 - 0.1, Joy], [T.quick - 0.55, Joy], [T.que.start - 0.05, Maze], [T.deco - 0.05, Cave], [T.take.start - 0.05, Halves], [T.next - 0.1, Skip], [T.learn - 0.08, Left], [end + 0.25, Stuck]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.12))), shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1], loop = shot === plan.length - 1;
  const told = t > T.hou.start + 0.05 && t < T.hon.start - 0.1;
  return (
    <>
      <Sh t={loop ? Math.min(0.9, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.long + 0.5 || loop ? <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 480, background: "linear-gradient(180deg, #FFF7EEE6 0px, #FFF7EEB0 300px, #FFF7EE00 480px)", opacity: loop ? 1 : 1 - ramp(t, T.dep - 0.5, 0.3) }} /> : null}
      {t < T.dep ? <Title text={HOOK} on={1 - ramp(t, T.dep - 0.5, 0.3)} size={80} /> : null}{loop ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.35)} size={80} /> : null}
      {told ? <Tag x={540} y={206} on={pop(t, T.hou.start + 0.05) * (1 - ramp(t, T.hon.start - 0.35, 0.2))} size={44} bg="#FFFFFF">պատմում են</Tag> : null}
      {t > T.take.start && t < T.next ? <Title text={CLOSE} on={ramp(t, T.clock2 - 0.3, 0.35) * (1 - ramp(t, T.next - 0.35, 0.2))} size={74} /> : null}
    </>
  );
});
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.long, name: "swish" }, { t: T.stand, name: "pluck1" }, { t: T.compl + 0.2, name: "thud" }, { t: T.one, name: "pop" }, { t: T.seven + 0.4, name: "pluck2" }, { t: T.six - 0.2, name: "whoosh" }, { t: T.same, name: "ding" }, { t: T.stop + 1.0, name: "swish" }, { t: T.confirm + 0.05, name: "thud" }, { t: T.stretch, name: "pluck3" },
    { t: T.known, name: "ding" }, { t: T.ahead, name: "thud" }, { t: T.written, name: "click" }, { t: T.twoT, name: "ding" }, { t: T.winds - 0.1, name: "whoosh" }, { t: T.games, name: "pop" }, { t: T.left, name: "chime" },
  ];
};
export const WAITING: StudioDef = { id: "Waiting3D", short: "waiting", raw: RAW, Scene, cues, ownTitle: ["hook", "houston", "honest", "empty", "rules", "disney_posted", "disney_queue", "takeaway"] };
