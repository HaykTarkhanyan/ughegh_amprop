// earworm: why a piece of a song keeps going round in the head (03_shorts/earworm: script, FACTS.md). 3D studio (DECISIONS #77); replaces the all-Manim draft.
// The idea: the hair is the lid of a music box. Under it a record turns, and on the record lives the earworm, a cheerful tenant who will not move out.
//   hook      three at night, the radio sleeps, the worm sings; the same under the shower and in the bus; a scratch in the record
//   name      a scientist loads the long Latin-looking name on it, board by board; it prefers the short one and looks out of an ear
//   (survey)  12,519 people in the Finnish snow; a sauna: nine lids of ten are open; one day of the week is enough
//   gap       a silent library with a party in one head; two songs as bridges of piano keys with a gap: the brain lays the missing keys itself, or stands at the edge
//   chorus    a song as a toy train, the choruses green; the worm takes one car; it runs round the head like the brim of a hat
//   trigger   the worm asleep; a loudspeaker in the shop, again and again; a word, a person, a place in the street
//   sticky    notes that stick; a show of earworms: speed, and a course of notes that goes up and down, with a leap and with the same note three times
//   gum       pulling does not help; gum against tapping fingers; one chair at the desk that moves the mouth
//   finish    the song train reaches its last station and the worm gets off; the brain adds the missing car; a whole and a half song get the same number of worms; why it helps is open
//   task      backgammon in the yard; a sudoku that is too hard and a whole choir
//   takeaway  the brain fell asleep next to the stop button
// Colours: green = the song in the head (the worm, its notes, its car, the keys the brain adds), violet = sound that is really there, blue = the gum.
// Tagged on screen: the brain picture («սխեմա»), the melody («հորինված մեղեդի»), the shared desk («հնարավոր բացատրություն»), backgammon («օրինակ»).
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { FONT, lerp } from "../theme";
import { PAPER, clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Tube, clay, fade, gloss, metal, shotAt, walk } from "./studio";
import type { BrainPose, StudioProps, ToyLook, ToyPose, View } from "./studio";
import { pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { EYE, EyePerson, aimEyes, headOf } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { BX, Built, CY, build, hexMix, once, painted, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Copies, Folk } from "./parts/folk";
import type { Body } from "./parts/folk";
import { Cuff, Hand, aimHand, coneD, nets, smin, wrists } from "./parts/toyhand";
import type { Cone, HandPose } from "./parts/toyhand";
import { Soft, Streaks, vapour } from "./parts/air";
import { Arcs, SOUND } from "./parts/sound";
import { CoatFront, CoatSkirt, Tiles } from "./parts/things";
import { Hat, Scarf, Sky, Street, housesGeo, glassGeo } from "./parts/winter";
import { crown, trunk } from "./parts/rail";
import { Words, canvasMat, withFont } from "./parts/paint";
import { Peep } from "./parts/peep";
import { Num } from "./parts/labels";
import RAW from "../data/earworm.json";

const WC = "#A8DC3C", WD = "#84C02C", GEAR = "#F2664B", GUM = "#4FC3EA", LINING = "#C4304C", GOLD = "#E3B34C", INK = "#2B2530", LAV = "#CDBDF7";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", tee: true };
const PJ: ToyLook = { top: "#9CC3F0", hair: "#4A3428", logo: false };
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const r10 = (x: number) => Math.round(x * 10) / 10;
const lab = (t: number, a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.2));
const SP2 = () => once("ew-sp", () => new THREE.SphereGeometry(1, 26, 18));

const times = (S: Timeline) => ({
  over: S.at("hook", "վերջացել"), inHead: S.at("hook", "գլխումդ"), sameP: S.at("hook", "Նույն"), again: S.at("hook", "նորից", 0), again2: S.at("hook", "նորից", 1), why: S.at("hook", "Ինչո՞ւ"),
  name: S.beat("name"), n1: S.at("name", "ակամա"), n2: S.at("name", "երաժշտական"), n3: S.at("name", "պատկերացում"), known: S.at("name", "իսկ"), ear: S.at("name", "ականջի"), fin: S.at("name", "Ֆինլանդիայում"), n12: S.at("name", "12"), ten: S.at("name", "ու"), nine: S.at("name", "9-ն"), self: S.at("name", "սա"), least: S.at("name", "գոնե"),
  gap: S.beat("gap"), play: S.at("gap", "նվագել"), mute: S.at("gap", "առանց"), study: S.at("gap", "Մի"), fam: S.at("gap", "ծանոթ"), unf: S.at("gap", "անծանոթ"), sil: S.at("gap", "լռություն"), fam2: S.at("gap", "Ծանոթ"), people: S.at("gap", "մարդիկ"), cont: S.at("gap", "շարունակությունը"), cortex: S.at("gap", "ու", 1), aud: S.at("gap", "լսողական"), more: S.at("gap", "ավելի"), unf2: S.at("gap", "Անծանոթների"), none: S.at("gap", "ոչինչ"),
  chorus: S.beat("chorus"), whole: S.at("chorus", "ամբողջ"), short: S.at("chorus", "այլ"), often: S.at("chorus", "ամենից", 0), chW: S.at("chorus", "կրկներգը"), times3: S.at("chorus", "Կրկներգը"), several: S.at("chorus", "մի", 1), mem: S.at("chorus", "ու", 0), best: S.at("chorus", "լավ"), ends: S.at("chorus", "Կտորը"), brainR: S.at("chorus", "ուղեղը"), fromStart: S.at("chorus", "սկզբից"),
  trig: S.beat("trigger"), turnsOn: S.at("trigger", "միացնում"), most: S.at("trigger", "Ամենից"), recent: S.at("trigger", "վերջերս"), many: S.at("trigger", "շատ"), some: S.at("trigger", "Երբեմն"), word: S.at("trigger", "բառ"), man: S.at("trigger", "մարդ"), place: S.at("trigger", "վայր"), itself: S.at("trigger", "ինքն"),
  sticky: S.beat("sticky"), sticks: S.at("sticky", "կպչում"), st3: S.at("sticky", "Մի"), n3000: S.at("sticky", "3000"), those: S.at("sticky", "Այդ"), fast: S.at("sticky", "արագ"), melody: S.at("sticky", "մեղեդին"), form: S.at("sticky", "ծանոթ"), rises: S.at("sticky", "բարձրանում"), falls: S.at("sticky", "իջնում"), but: S.at("sticky", "բայց"), leap: S.at("sticky", "անսովոր"), rep: S.at("sticky", "կրկնվող"),
  gum: S.beat("gum"), rid: S.at("gum", "ազատվել"), gst: S.at("gum", "Մի"), gumW: S.at("gum", "մաստակ"), less: S.at("gum", "քիչ"), tap: S.at("gum", "մատներով"), noHelp: S.at("gum", "չէր"), asif: S.at("gum", "Կարծես"), system: S.at("gum", "համակարգից"), plans: S.at("gum", "պլանավորում"), chew: S.at("gum", "ծամելն"), busy: S.at("gum", "զբաղեցնում"),
  finish: S.beat("finish"), toEnd: S.at("finish", "վերջ"), helps: S.at("finish", "օգնում"), maybe: S.at("finish", "Գուցե"), half: S.at("finish", "կիսատ", 0), tested: S.at("finish", "Բայց"), half2: S.at("finish", "կիսատ", 1), notMore: S.at("finish", "կպչում"), soTry: S.at("finish", "Ուրեմն"), reason: S.at("finish", "պատճառը"),
  task: S.beat("task"), absorb: S.at("task", "կլանող"), notHard: S.at("task", "բայց"), tooHard: S.at("task", "Չափից"), contrary: S.at("task", "ընդհակառակը"), moreW: S.at("task", "շատ", 1), worms: S.at("task", "ականջի"),
  take: S.beat("takeaway"), silent: S.at("takeaway", "առանց"), just: S.at("takeaway", "Ուղղակի"), forgets: S.at("takeaway", "մոռանում"), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

// ================================================================ the earworm: a chubby tenant with headphones. About 1 high; stands on `at`, or crawls along +x (`crawl` = strides)
const smileGeo = (k: number) => once(`ew-sm${k.toFixed(1)}`, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.075, k * 0.025, -0.006), new THREE.Vector3(0, -k * 0.05, 0.014), new THREE.Vector3(0.075, k * 0.025, -0.006)), 16, 0.0115, 8, false));
const happyGeo = () => once("ew-happy", () => new THREE.TorusGeometry(0.048, 0.0125, 10, 22, Math.PI * 0.9).rotateZ(Math.PI * 0.05));
type WormP = { at?: V3; yaw?: number; s?: number; t: number; sing?: number; eyes?: number; look?: [number, number]; brow?: number; smile?: number; hands?: [V3, V3]; mic?: 0 | 1; dance?: number; beat?: number; squash?: number; stretch?: number; pull?: V3; roll?: number; crawl?: number; face?: number; wear?: string; c?: [string, string]; children?: React.ReactNode };
const Worm: React.FC<WormP> = ({ at = [0, 0, 0], yaw = 0, s = 1, t, sing = 0, eyes = 1, look = [0, 0], brow = 0, smile = 0.8, hands, mic, dance = 1, beat = 2.1, squash = 0, stretch = 0, pull = [0, 0, 0], roll = 0, crawl, face, wear = "phones", c = [WC, WD], children }) => {
  if (s <= 0.01) return null;
  const ph = t * Math.PI * beat, sw = 0.06 * dance * Math.sin(ph), bob = 0.03 * dance * Math.abs(Math.cos(ph)), k = (1 - 0.5 * squash) * (1 + stretch), fat = 1 + 0.3 * squash - 0.16 * Math.min(1, stretch);
  const h = crawl === undefined ? 0 : 0.5 - 0.5 * Math.cos(crawl * Math.PI * 2), L = lerp(0.68, 0.42, h), up = crawl === undefined;
  const raw: [number, number, number, number][] = up
    ? [[-0.34, 0.06, -0.02, 0.06], [-0.2, 0.095, 0.02, 0.1], [-0.03, 0.135, 0.02, 0.138], [0.035 + sw * 0.4, 0.28 * k + bob * 0.4, 0, 0.145], [0.02 + sw * 0.8, 0.42 * k + bob * 0.7, 0, 0.146], [sw * 1.2, 0.555 * k + bob, 0, 0.138]]
    : [0, 1, 2, 3, 4, 5].map((i) => [-L * (1 - i / 5), 0.12 + 0.3 * h * Math.sin((Math.PI * i) / 5), 0, [0.078, 0.112, 0.13, 0.136, 0.136, 0.13][i]]);
  const H0: V3 = up ? [sw * 1.5, 0.755 * k + 0.02 + bob * 1.2, 0.03] : [0.12, 0.34 + 0.05 * h, 0], far = Math.hypot(...pull);
  const P = raw.map(([x, y, z, r], i) => { const u = Math.pow(i / 6, 1.4); return [x + pull[0] * u, y + pull[1] * u, z + pull[2] * u, r] as [number, number, number, number]; });
  const H: V3 = [H0[0] + pull[0], H0[1] + pull[1], H0[2] + pull[2]];
  if (far > 0.3) for (let i = 5; i > 0; i--) { const a = P[i - 1], b = P[i], n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.13); for (let q = n; q > 0; q--) { const u = q / (n + 1); P.splice(i, 0, [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u) * 0.86]); } }
  if (far > 0.3) { const a = P[P.length - 1], n = Math.floor(Math.hypot(H[0] - a[0], H[1] - a[1], H[2] - a[2]) / 0.13); for (let q = 1; q <= n; q++) { const u = q / (n + 1); P.push([lerp(a[0], H[0], u), lerp(a[1], H[1], u), lerp(a[2], H[2], u), 0.105]); } }
  const m = c.map((x) => clay(x, { rough: 0.42, coat: 0.35 })), ink = gloss(INK), white = clay("#FFFFFF", { rough: 0.5 }), gear = gloss(GEAR), top = P[P.length - 1];
  const open = sing * (0.35 + 0.65 * Math.abs(Math.sin(t * 8.3))), hd: [V3, V3] = hands ?? [[-0.34, 0.5 + 1.1 * sw, 0.16], [0.34, 0.5 - 1.1 * sw, 0.16]], has = (w: string) => wear.includes(w);
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s} dispose={null}>
      {P.map(([x, y, z, r], i) => <Ball key={i} at={[x, y, z]} r={[r * fat, r * (1 - 0.25 * squash), r * fat]} mat={m[i % 2]} />)}
      {up ? [[-0.2, 0.12], [-0.06, 0.15], [0.1, 0.13]].map(([x, z], i) => <Ball key={i} at={[x, 0.03, z]} r={[0.05, 0.034, 0.055]} mat={gear} />) : P.map(([x, y], i) => i % 2 ? [-1, 1].map((q) => <Ball key={`${i}${q}`} at={[x, Math.max(0.03, y - 0.12), q * 0.07]} r={[0.05, 0.034, 0.04]} mat={gear} />) : null)}
      {/* arms */}
      {up || hands ? [0, 1].map((i) => { const q = i ? 1 : -1, a: V3 = [top[0] + q * 0.115, top[1] + 0.01, top[2] + 0.05], b = hd[i], mid: V3 = [(a[0] + b[0]) / 2 + q * 0.05, (a[1] + b[1]) / 2 - 0.045, (a[2] + b[2]) / 2]; return <group key={i}><Seg a={a} b={mid} r={0.019} mat={ink} /><Seg a={mid} b={b} r={0.019} mat={ink} /><Ball at={b} r={0.052} mat={white} />{mic === i ? <group position={b}><Seg a={[0, -0.06, 0.01]} b={[-q * 0.02, 0.1, 0.03]} r={0.022} mat={gear} /><Ball at={[-q * 0.025, 0.14, 0.035]} r={0.052} mat={metal("#8E95A3", { rough: 0.5 })} /></group> : null}</group>; }) : null}
      {has("bow") ? <group position={[top[0], top[1] + 0.035, top[2] + 0.14]}>{[-1, 1].map((q) => <Ball key={q} at={[q * 0.055, 0, 0]} r={[0.055, 0.042, 0.025]} rot={[0, 0, q * 0.3]} mat={gear} />)}<Ball at={[0, 0, 0.012]} r={0.024} mat={gear} /></group> : null}
      {/* the head */}
      <group position={H} rotation={[0, face ?? (up ? 0 : 0.95), roll + sw * 1.4, "YXZ"]}>
        <Ball at={[0, 0, 0]} r={[0.205 * (1 + 0.12 * squash), 0.198 * (1 - 0.16 * squash), 0.19]} mat={m[0]} />
        {[-1, 1].map((q) => (
          <group key={q}>
            {eyes > 0.3 ? <><Ball at={[q * 0.078, 0.045, 0.142]} r={[0.07, 0.076 * Math.min(1, eyes), 0.055]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[q * 0.074 + 0.02 * look[0], 0.045 + 0.02 * look[1], 0.183]} r={[0.036, 0.04 * Math.min(1, eyes), 0.024]} mat={ink} shadow={false} /><Ball at={[q * 0.074 + 0.02 * look[0] + 0.012, 0.062 + 0.02 * look[1], 0.206]} r={0.0105} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.7 })} shadow={false} /></>
              : <mesh position={[q * 0.078, 0.028, 0.176]} rotation={[-0.1, q * 0.38, eyes < 0.12 ? 0 : Math.PI]} geometry={happyGeo()} material={ink} />}
            <Seg a={[q * 0.035, 0.137 + 0.035 * brow, 0.158]} b={[q * 0.115, 0.137 + (brow > 0 ? 0.012 * brow : -0.015 * brow), 0.132]} r={0.0115} mat={clay("#4F7A17")} shadow={false} />
            <Ball at={[q * 0.142, -0.035, 0.125]} r={[0.034, 0.024, 0.014]} rot={[0, q * 0.8, 0]} mat={clay("#F58A8A", { opacity: 0.7 })} shadow={false} />
            {has("cap") ? null : <><Seg a={[q * 0.05, 0.18, 0.02]} b={[q * 0.1, 0.32, 0.03]} r={0.0115} mat={m[1]} /><Ball at={[q * 0.103, 0.335, 0.03]} r={0.03} mat={m[1]} /></>}
            {has("phones") ? <group position={[q * 0.205, 0.005, 0]}><Ball at={[0, 0, 0]} r={[0.045, 0.085, 0.085]} mat={gear} /><Ball at={[q * 0.028, 0, 0]} r={[0.03, 0.055, 0.055]} mat={white} shadow={false} /></group> : null}
          </group>
        ))}
        {has("phones") ? <mesh geometry={once("ew-band", () => new THREE.TorusGeometry(0.218, 0.021, 12, 40, Math.PI))} material={gear} castShadow /> : null}
        {has("cap") ? <group position={[0, 0.1, -0.02]} rotation={[-0.15, 0, 0.12]}><Lathe at={[0, 0, 0]} name="ew-ncap" pts={[[0.2, 0], [0.19, 0.07], [0.11, 0.2], [0.02, 0.3], [0, 0.31]]} mat={clay("#6FA6E8", { rough: 0.9 })} /><mesh rotation={[Math.PI / 2, 0, 0]} material={white}><torusGeometry args={[0.195, 0.032, 12, 36]} /></mesh><Seg a={[0, 0.29, 0]} b={[0.16, 0.2, 0.06]} r={0.022} mat={clay("#6FA6E8", { rough: 0.9 })} /><Ball at={[0.18, 0.17, 0.07]} r={0.045} mat={white} /></group> : null}
        {has("band") ? <mesh rotation={[Math.PI / 2 - 0.1, 0, 0]} position={[0, 0.1, 0]} material={clay("#FFFFFF", { rough: 0.9 })} castShadow><torusGeometry args={[0.176, 0.028, 12, 40]} /></mesh> : null}
        {open > 0.05 ? <><Ball at={[0, -0.075, 0.166]} r={[0.05 + 0.014 * open, 0.02 + 0.05 * open, 0.024]} mat={gloss("#7A2230")} shadow={false} /><Ball at={[0, -0.09 - 0.022 * open, 0.18]} r={[0.03, 0.012 + 0.014 * open, 0.014]} mat={clay("#EF7F92")} shadow={false} /></> : <mesh position={[0, -0.07, 0.185]} rotation={[0.3, 0, 0]} geometry={smileGeo(Math.max(-1, Math.min(1, smile)))} material={ink} />}
      </group>
      {children}
    </group>
  );
};
// the same worm melted into one mesh, for crowds
const miniGeo = (c = WC, d = WD) => build(`ew-mini${c}`, () => {
  const s = SP2(), o: Part[] = [[-0.33, 0.06, 0, 0.06], [-0.19, 0.1, 0.02, 0.1], [-0.03, 0.135, 0.02, 0.138], [0.04, 0.28, 0, 0.145], [0.02, 0.42, 0, 0.146], [0, 0.55, 0, 0.138]].map(([x, y, z, r], i) => ({ g: s, c: i % 2 ? d : c, at: [x, y, z] as V3, s: [r, r, r] as V3 }));
  o.push({ g: s, c, at: [0, 0.765, 0.03], s: [0.205, 0.198, 0.19] }, { g: s, c: "#7A2230", at: [0, 0.69, 0.2], s: [0.058, 0.055, 0.024] }, { g: once("ew-band", () => new THREE.TorusGeometry(0.218, 0.021, 12, 40, Math.PI)), c: GEAR, at: [0, 0.765, 0.03] });
  for (const q of [-1, 1]) o.push({ g: s, c: "#FFFFFF", at: [q * 0.078, 0.81, 0.172], s: [0.07, 0.076, 0.055] }, { g: s, c: INK, at: [q * 0.074, 0.81, 0.213], s: [0.036, 0.04, 0.024] }, { g: s, c: GEAR, at: [q * 0.21, 0.77, 0.03], s: [0.05, 0.085, 0.085] }, stick([q * 0.05, 0.94, 0.05], [q * 0.1, 1.08, 0.06], 0.012, 0.012, d), { g: s, c: d, at: [q * 0.1, 1.1, 0.06], s: [0.03, 0.03, 0.03] });
  return o;
});
const Mini: React.FC<{ at: V3; s: number; yaw?: number; roll?: number; c?: [string, string] }> = ({ at, s, yaw = 0, roll = 0, c = [WC, WD] }) => s <= 0.01 ? null : <Built g={miniGeo(...c)} mat={painted(0.45, { coat: 0.3 })} at={at} rot={[0, yaw, roll]} scale={s} />;

// ---------------------------------------------------------------- notes: green in the head, violet in the air
const noteGeo = (kind: number, c: string) => build(`ew-note${kind}${c}`, () => {
  const s = SP2(), head = (x: number, y: number): Part => ({ g: s, c, at: [x, y, 0], s: [0.135, 0.1, 0.07], rot: [0, 0, 0.4] }), stem = (x: number, y: number): Part => ({ g: BX(0.036, 0.5, 0.05, 0.015), c, at: [x + 0.112, y + 0.27, 0] });
  return kind ? [head(-0.2, -0.25), head(0.2, -0.2), stem(-0.2, -0.25), stem(0.2, -0.2), { g: BX(0.45, 0.09, 0.06, 0.02), c, at: [0.112, 0.29, 0], rot: [0, 0, 0.12] }] : [head(-0.06, -0.25), stem(-0.06, -0.25), { g: BX(0.2, 0.075, 0.055, 0.025), c, at: [0.13, 0.2, 0], rot: [0, 0, -0.75] }];
});
const Note: React.FC<{ at: V3; s: number; k?: number; rot?: number; yaw?: number; c?: string }> = ({ at, s, k = 0, rot = 0, yaw = 0, c = WC }) => s <= 0.01 ? null : <Built g={noteGeo(k % 2, c)} mat={painted(0.35, { coat: 0.4, emissive: c, glow: 0.22 })} at={at} rot={[0, yaw, rot]} scale={s} />;
// notes that circle round a point, or fly up from it
const Orbit: React.FC<{ t: number; at: V3; r: number; n?: number; s?: number; w?: number; k?: number; tilt?: number }> = ({ t, at, r, n = 4, s = 0.2, w = 1.6, k = 1, tilt = 0.12 }) => <>{Array.from({ length: n }, (_, i) => { const a = t * w + (i / n) * Math.PI * 2; return <Note key={i} at={[at[0] + r * Math.sin(a), at[1] + tilt * r * Math.cos(a * 1 + i) + 0.03 * Math.sin(t * 4 + i * 2), at[2] + r * Math.cos(a) * 0.8]} s={s * k} k={i} rot={0.2 * Math.sin(t * 3 + i)} />; })}</>;
const Rise: React.FC<{ t: number; at: V3; n?: number; h?: number; w?: number; s?: number; k?: number; c?: string; sp?: number }> = ({ t, at, n = 5, h = 0.8, w = 0.5, s = 0.2, k = 1, c = WC, sp = 0.45 }) => <>{Array.from({ length: n }, (_, i) => { const u = (((t * sp + i / n) % 1) + 1) % 1, d = ((i * 0.618) % 1) * 2 - 1; return <Note key={i} at={[at[0] + d * w * (0.3 + 0.7 * u) + 0.05 * Math.sin(t * 3 + i * 2), at[1] + h * u, at[2] + 0.1 * Math.cos(i * 2)]} s={s * k * Math.sin(Math.PI * Math.min(1, u * 1.05))} k={i} rot={0.3 * Math.sin(t * 2.5 + i)} c={c} />; })}</>;

// ---------------------------------------------------------------- the record; its scratch and the mark on the label show that it turns
const Disc: React.FC<{ r: number; spin: number; at?: V3 }> = ({ r, spin, at = [0, 0, 0] }) => (
  <group position={at} scale={r} rotation={[0, -spin, 0]}>
    <mesh position={[0, -0.035, 0]} geometry={once("ew-disc", () => new THREE.CylinderGeometry(1, 1, 0.07, 72))} material={gloss("#221E2B", { rough: 0.3 })} castShadow receiveShadow />
    {[0.94, 0.8, 0.66, 0.52].map((q) => <mesh key={q} rotation={[Math.PI / 2, 0, 0]} geometry={once(`ew-gr${q}`, () => new THREE.TorusGeometry(q, 0.011, 6, 72))} material={clay("#514A60", { rough: 0.35 })} />)}
    <mesh position={[0, 0.008, 0]} geometry={once("ew-lab", () => new THREE.CylinderGeometry(0.37, 0.37, 0.03, 48))} material={clay(WC, { rough: 0.5 })} receiveShadow />
    <RBox at={[0, 0.026, 0.24]} size={[0.24, 0.012, 0.07]} r={0.005} mat={clay("#FFFFFF")} shadow={false} /><RBox at={[0.16, 0.026, -0.16]} size={[0.1, 0.012, 0.1]} r={0.005} rot={[0, 0.7, 0]} mat={clay("#FFFFFF")} shadow={false} />
    {[[0.46, 0.5, 0.58, 0.68], [0.58, 0.68, 0.6, 0.6], [0.6, 0.6, 0.73, 0.76]].map(([a, b, c, d], i) => <Seg key={i} a={[-a, 0.008, b]} b={[-c, 0.008, d]} r={0.013} mat={clay("#EDE7F5", { emissive: "#FFFFFF", glow: 0.25 })} shadow={false} />)}
    <Ball at={[0, 0.03, 0]} r={[0.035, 0.05, 0.035]} mat={metal()} />
  </group>
);

// ================================================================ the head as a music box: the hair is the lid. Goes into onHead of a bald head; children stand on the record (y 0)
const LOW: [number, number, number][] = [[1.6, 0.3, 0.078], [-1.6, 0.3, 0.078], [2.1, 0.35, 0.09], [-2.1, 0.35, 0.09], [2.7, 0.25, 0.1], [-2.7, 0.25, 0.1], [2.2, -0.1, 0.085], [-2.2, -0.1, 0.085], [2.75, -0.2, 0.09], [-2.75, -0.2, 0.09], [3.14, -0.05, 0.1]];
const sph = (a: number, e: number, r: number): V3 => [Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r];
const lowGeo = (hair: string) => build(`ew-low${hair}`, () => LOW.map(([a, e, r]) => ({ g: SP2(), c: hair, at: sph(a, e, 0.18), s: [r, r, r] as V3 })));
const lidGeo = (hair: string) => build(`ew-lid${hair}`, () => {
  const o: Part[] = [{ g: once("ew-dome", () => new THREE.SphereGeometry(0.205, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2)), c: hair, at: [0, 0, 0.19] }], add = (a: number, e: number, r: number) => { const p = sph(a, e, 0.204 + r); o.push({ g: SP2(), c: hair, at: [p[0], p[1], p[2] + 0.19], s: [r, r, r] }); };
  for (let i = 0; i < 14; i++) add((i / 14) * Math.PI * 2, 0.32, 0.066);
  for (let i = 0; i < 9; i++) add((i / 9) * Math.PI * 2 + 0.3, 0.82, 0.076);
  for (let i = 0; i < 4; i++) add((i / 4) * Math.PI * 2, 1.28, 0.075);
  return o;
});
const fringeGeo = (hair: string) => build(`ew-fr${hair}`, () => Array.from({ length: 19 }, (_, i) => { const a = (i / 19) * Math.PI * 2, r = 0.047 + 0.008 * ((i * 7) % 3); return { g: SP2(), c: hair, at: [0.186 * Math.sin(a), 0.196 + 0.012 * ((i * 5) % 3), 0.186 * Math.cos(a)] as V3, s: [r, r, r] as V3 }; }));
const DECK = 0.285;
type TopP = { lid: number; spin?: number; hair?: string; rattle?: number; empty?: boolean; children?: React.ReactNode; brim?: React.ReactNode };
const TopHead: React.FC<TopP> = ({ lid, spin = 0, hair = "#4A3428", rattle = 0, empty, children, brim }) => {
  const up = smooth(lid * 5), h = clay(hair, { rough: 0.8 }), pm = painted(0.8), q = lerp(0.82, 1, up);
  return (
    <group>
      <mesh geometry={once("ew-cap", () => new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, 1.45))} material={h} scale={[0.212, 0.222, 0.21]} rotation={[-0.64, 0, 0]} position={[0, 0.006, -0.008]} castShadow />
      <Built g={lowGeo(hair)} mat={pm} />
      {up > 0.02 ? (
        <group position={[0, -0.07 * (1 - up), 0]} scale={[q, 1, q]}>
          <Lathe at={[0, 0, 0]} name="ew-crown" pts={[[0.14, 0.13], [0.18, 0.15], [0.2, 0.18], [0.205, 0.235], [0.2, 0.262], [0.18, 0.268], [0, 0.268]]} mat={h} />
          <Built g={fringeGeo(hair)} mat={pm} />
          <mesh position={[0, 0.264, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={once("ew-rim", () => new THREE.TorusGeometry(0.205, 0.011, 12, 60))} material={metal(GOLD)} castShadow />
          {empty ? null : <Disc r={0.19} spin={spin} at={[0, DECK - 0.002, 0]} />}
          <group position={[0, DECK, 0]}>{children}</group>
          {brim}
        </group>
      ) : null}
      <group position={[0, lerp(0.075, 0.24, up), lerp(-0.165, -0.205, up)]} rotation={[-lerp(0, 1.72, lid) - 0.05 * rattle, 0, 0.05 * rattle]} scale={lerp(0.87, 1.14, up)}>
        <Built g={lidGeo(hair)} mat={pm} />
        <mesh position={[0, 0.002, 0.19]} geometry={once("ew-lining", () => new THREE.SphereGeometry(0.2, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay(LINING, { rough: 0.75, side: THREE.BackSide, emissive: "#FF5A4A", glow: 0.22 })} receiveShadow />
        <mesh position={[0, 0, 0.19]} rotation={[Math.PI / 2, 0, 0]} geometry={once("ew-rim2", () => new THREE.TorusGeometry(0.201, 0.0095, 12, 60))} material={metal(GOLD)} />
      </group>
    </group>
  );
};
// brows one can read from afar, on the free forehead under the box
const Brows: React.FC<{ f?: ToyPose["face"]; c?: string }> = ({ f = {}, c = "#4A3428" }) => <>{[-1, 1].map((s) => { const b = 0.12 + 0.014 * (f.brow ?? 0), w = 0.018 * (f.worry ?? 0), z = (x: number, y: number) => 0.206 * Math.sqrt(Math.max(0.1, 1 - (x / 0.2) ** 2 - (y / 0.21) ** 2)); return <Seg key={s} a={[s * 0.036, b + w - 0.012 * Math.max(0, -(f.brow ?? 0)), z(0.036, b + w)]} b={[s * 0.118, b - w, z(0.118, b - w)]} r={0.0135} r2={0.0095} mat={clay(c, { rough: 0.8 })} shadow={false} />; })}</>;
// the kit's highlight pokes through a lowered lid, so half-shut eyes get a second, thicker one
const Lids: React.FC<{ open: number; skin?: string }> = ({ open, skin = PAPER.skin }) => <>{[-1, 1].map((s) => <group key={s} position={[s * EYE.x, EYE.y, EYE.z]} rotation={[-lerp(-0.72, 0.76, clamp01(open)) - 0.02, 0, 0]}><mesh geometry={once("ew-lid2", () => new THREE.SphereGeometry(EYE.r * 1.24, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay(skin, { rough: 0.55 })} /><mesh rotation={[Math.PI / 2, 0, 0]} geometry={once("ew-lash2", () => new THREE.TorusGeometry(EYE.r * 1.24, 0.0042, 10, 60, 2.3).rotateZ((Math.PI - 2.3) / 2))} material={gloss(INK)} /></group>)}</>;
const Bags: React.FC<{ k?: number }> = ({ k = 1 }) => <>{[-1, 1].map((s) => <Ball key={s} at={[s * 0.083, -0.043, 0.178]} r={[0.047, 0.015, 0.014]} rot={[0.2, s * 0.35, -s * 0.1]} mat={fade("#A77BA8", 0.6 * k)} shadow={false} />)}</>;

// ---------------------------------------------------------------- people: big eyes, real hands and, if `top` is given, the music box
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: HandPose } | null;
type GuyP = { at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; top?: TopP; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const Guy: React.FC<GuyP> = ({ look, pose, eyes = {}, hands = [], top, onHead, children, ...p }) => {
  const w = wrists(pose, [0, 0, 0], 0), shut = (eyes.open ?? 1) < 0.1;
  return (
    <EyePerson look={top ? { ...look, style: "bald" } : look} pose={top ? { ...pose, face: { ...pose.face, brow: 4, worry: 0 } } : pose} {...p} eyes={shut ? { ...eyes, open: 0, pitch: Math.PI } : { ...eyes, pitch: Math.min((eyes.open ?? 1) > 0.85 ? 0.19 : 0.29, eyes.pitch ?? 0) }} onHead={<>{top ? <><TopHead hair={look.hair} {...top} /><Brows f={pose.face} c={look.hair} /></> : null}{(eyes.open ?? 1) < 0.9 && !shut ? <Lids open={eyes.open ?? 1} skin={look.skin} /> : null}{onHead}</>}>
      {hands.map((h) => h ? <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={h.pose ?? "open"} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group> : null)}
      {children}
    </EyePerson>
  );
};
const RING = [...Array.from({ length: 16 }, (_, i) => `${(5.5 * Math.cos((i * Math.PI) / 8)).toFixed(1)}px ${(5.5 * Math.sin((i * Math.PI) / 8)).toFixed(1)}px 0 #27316B`), "0 6px 18px #1E285890"].join(", ");
const NTitle: React.FC<{ text: string; on: number; size?: number }> = ({ text, on, size = 80 }) => {
  if (on <= 0.01) return null;
  const L = text.split("|");
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 160, textAlign: "center", opacity: clamp01(on * 1.6), transform: `translateY(${(1 - clamp01(on)) * -16}px)` }}>
      {L.map((l, i) => <div key={i} style={{ marginTop: i ? 10 : 0 }}><span style={{ fontFamily: FONT, fontSize: Math.min(size, 1190 / Math.max(1, l.length * 0.98)), fontWeight: 900, lineHeight: 1.22, padding: "2px 22px 4px", borderRadius: 14, whiteSpace: "nowrap", color: i === L.length - 1 ? "#2E2933" : "#FFFFFF", textShadow: i === L.length - 1 ? "none" : RING, background: i === L.length - 1 ? "#FFD43B" : "transparent" }}>{l}</span></div>)}
    </div>
  );
};
const Zs: React.FC<{ p: V3; view: View; t: number; on?: number; c?: string; s?: number }> = ({ p, view, t, on = 1, c = "#FFFFFF", s = 1 }) => <>{[0, 1, 2].map((i) => { const u = (((t * 0.42 + i / 3) % 1) + 1) % 1; return <Num key={i} p={[p[0] + 0.14 * u * s, p[1] + 0.34 * u * s, p[2]]} view={view} on={on * Math.sin(Math.PI * u)} size={(38 + 40 * u) * Math.min(1.3, 0.6 + 0.5 * s)} color={c}>զ</Num>; })}</>;

// ================================================================ the bed at three in the morning
const NIGHT = "#35427F";
const NightStudio: React.FC<StudioProps> = (p) => <Studio floor={false} bg={NIGHT} light={1.9} ambient={0.8} keyColor="#FFEBD2" keyDir={[-2.2, 4.2, 4.6]} shade={0.8} {...p} />;
const bedroomGeo = () => build("ew-bedroom", () => {
  const o: Part[] = [{ g: BX(7, 5, 0.1), c: NIGHT, at: [0, 2.4, -0.95] }, { g: BX(1.7, 1.05, 0.1, 0.05), c: "#B98654", at: [0, 0.74, -0.46] }, { g: BX(1.5, 0.8, 0.04, 0.03), c: "#A3713F", at: [0, 0.78, -0.4] }, { g: BX(1.8, 0.3, 2.4, 0.06), c: "#F3EEF8", at: [0, 0.36, 0.72] }, { g: BX(1.86, 0.2, 2.44, 0.04), c: "#8D6137", at: [0, 0.14, 0.72] }];
  for (let i = 0; i < 13; i++) o.push({ g: BX(0.05, 5, 0.01), c: "#3C4A8C", at: [-3 + i * 0.5, 2.4, -0.895] });
  for (const q of [-1, 1]) o.push({ g: BX(0.52, 0.04, 0.3, 0.012), c: "#C99160", at: [q * 0.58, 1.16, -0.75] }, { g: BX(0.04, 0.12, 0.2, 0.01), c: "#A3713F", at: [q * 0.58, 1.09, -0.8] });
  // the window
  o.push({ g: BX(0.66, 0.84, 0.03), c: "#5A74C4", at: [0.62, 1.86, -0.88] }, { g: SP2(), c: "#FFF3C9", at: [0.7, 2.0, -0.86], s: [0.1, 0.1, 0.02] });
  for (const [x, y, w, h] of [[0, 0.43, 0.76, 0.06], [0, -0.43, 0.8, 0.07], [-0.35, 0, 0.06, 0.86], [0.35, 0, 0.06, 0.86], [0, 0, 0.035, 0.84], [0, 0.04, 0.66, 0.035]]) o.push({ g: BX(w, h, 0.06, 0.012), c: "#EDEBFA", at: [0.62 + x, 1.86 + y, -0.86] });
  for (let i = 0; i < 9; i++) o.push({ g: SP2(), c: "#FFFFFF", at: [0.36 + 0.52 * random(`ews${i}`), 1.52 + 0.68 * random(`ewt${i}`), -0.862], s: [0.006, 0.006, 0.003] });
  // a picture on the left: the sea
  o.push({ g: BX(0.5, 0.38, 0.03, 0.01), c: "#EDEBFA", at: [-0.66, 1.86, -0.88] }, { g: BX(0.43, 0.31, 0.03), c: "#6C86CE", at: [-0.66, 1.86, -0.872] }, { g: BX(0.43, 0.13, 0.03), c: "#4B63AF", at: [-0.66, 1.77, -0.868] });
  return o;
});
// the blanket over someone who sits: pulled up to the chest, two knees under it
const coverGeo = () => once("ew-cover", () => {
  const nx = 60, nz = 46, pos: number[] = [], col: number[] = [], idx: number[] = [], A = new THREE.Color("#E8765C"), B = new THREE.Color("#F6B08E"), C = new THREE.Color("#FFF3E4"), g = new THREE.BufferGeometry();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = lerp(-0.98, 0.98, i / nx), v = j / nz, z = 0.17 + 1.65 * v, mid = Math.exp(-Math.pow(Math.abs(x) / 0.33, 2.6)), side = clamp01((Math.abs(x) - 0.84) / 0.14);
    const chest = lerp(1.1, 0.62, smooth(v * 2.1)), flat = lerp(1.0, 0.58, smooth(v * 2.1)), knees = 0.15 * Math.exp(-Math.pow((z - 0.72) / 0.22, 2)) * (Math.exp(-Math.pow((x - 0.13) / 0.11, 2)) + Math.exp(-Math.pow((x + 0.13) / 0.11, 2)));
    pos.push(x, lerp(flat, chest, mid) + knees + 0.012 * Math.sin(x * 17 + 3 * v) * (1 - v) + 0.008 * Math.sin(z * 23 + x * 9) - 0.42 * side * side, z);
    const c = j < 2 ? C : Math.floor((i + 1) / 4) % 3 === 0 ? B : A; col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
});
const Radio: React.FC<{ at: V3; yaw?: number; s?: number; asleep: number; t: number }> = ({ at, yaw = 0, s = 1, asleep, t }) => (
  <group position={at} rotation={[0, yaw, 0.03 * Math.sin(t * 9) * (1 - asleep)]} scale={s}>
    <RBox at={[0, 0.13, 0]} size={[0.4, 0.26, 0.15]} r={0.05} mat={gloss("#E88A3C")} /><RBox at={[0, 0.13, 0.068]} size={[0.35, 0.21, 0.02]} r={0.03} mat={clay("#FFF1DC")} />
    {[-1, 1].map((q) => asleep > 0.5 ? <mesh key={q} position={[q * 0.055, 0.165, 0.084]} rotation={[0, 0, Math.PI]} scale={0.55} geometry={happyGeo()} material={gloss(INK)} /> : <Ball key={q} at={[q * 0.055, 0.165, 0.08]} r={[0.017, 0.024, 0.01]} mat={gloss(INK)} shadow={false} />)}
    {asleep > 0.5 ? <Ball at={[0, 0.115, 0.08]} r={[0.013, 0.012 + 0.004 * Math.sin(t * 3), 0.006]} mat={gloss("#7A2230")} shadow={false} /> : <Ball at={[0, 0.11, 0.08]} r={[0.03, 0.012 + 0.016 * Math.abs(Math.sin(t * 9)), 0.008]} mat={gloss("#7A2230")} shadow={false} />}
    {[-1, 1].map((q) => <group key={q}>{[0, 1, 2].map((i) => <RBox key={i} at={[q * 0.13, 0.17 - 0.035 * i, 0.08]} size={[0.055, 0.012, 0.008]} r={0.003} mat={clay("#B8692B")} shadow={false} />)}</group>)}
    <Seg a={[0.14, 0.25, -0.02]} b={[0.24, 0.48, -0.03]} r={0.007} mat={metal()} /><Ball at={[0.24, 0.49, -0.03]} r={0.014} mat={metal()} />
    <Ball at={[-0.14, 0.27, 0]} r={[0.03, 0.02, 0.03]} mat={clay(asleep > 0.5 ? "#7C6F7E" : "#FF4B4B", { emissive: "#FF4B4B", glow: asleep > 0.5 ? 0 : 0.8 })} />
  </group>
);
const Clock317: React.FC<{ at: V3; text?: string }> = ({ at, text = "03:17" }) => (
  <group position={at} rotation={[0, -0.2, 0]}><RBox at={[0, 0.09, 0]} size={[0.36, 0.17, 0.11]} r={0.04} mat={gloss("#574C86")} /><RBox at={[0, 0.09, 0.052]} size={[0.31, 0.12, 0.012]} r={0.005} mat={clay("#17142A")} />
    <mesh position={[0, 0.09, 0.062]} material={canvasMat(`clk${text}`, 320, 120, (g) => { g.font = "800 104px NotoArm"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#FF8B5C"; g.fillText(text, 160, 66); })}><planeGeometry args={[0.29, 0.108]} /></mesh></group>
);
const bedPose = (o: ToyPose = {}): ToyPose => ({ hip: -0.222, lean: -0.05, feet: [{ p: [-0.12, 0.45, 0.62] }, { p: [0.12, 0.45, 0.62] }], arms: [{ to: [-0.16, 1.125, 0.17], pole: [-1, -0.8, 0] }, { to: [0.16, 1.125, 0.17], pole: [1, -0.8, 0] }], ...o });
const GRIP: HandSpec[] = [{ i: 0, dir: [0.12, -0.75, 1], up: [-0.1, 1, 0.75], pose: "open" }, { i: 1, dir: [-0.12, -0.75, 1], up: [0.1, 1, 0.75], pose: "open" }];
const spinAt = (t: number, w = 2.6) => t * w;
const Bed: React.FC<{ t: number; asleep?: number; pose: ToyPose; eyes?: EyesP; top: TopP; clock?: string; hands?: HandSpec[] }> = ({ t, asleep = 1, pose, eyes, top, clock, hands = GRIP }) => (
  <>
    <Built g={bedroomGeo()} />
    {[-0.42, 0.42].map((x) => <group key={x} position={[x, 0.86, -0.24]} rotation={[-0.35, 0, -x * 0.12]}><RBox at={[0, 0, 0]} size={[0.8, 0.5, 0.16]} r={0.078} mat={clay("#BFC9F2", { rough: 0.95 })} /><Ball at={[0, 0, 0.03]} r={[0.33, 0.2, 0.1]} mat={clay("#BFC9F2", { rough: 0.95 })} /></group>)}
    <Radio at={[-0.57, 1.18, -0.72]} yaw={0.18} t={t} asleep={asleep} s={0.98} /><Clock317 at={[0.56, 1.18, -0.72]} text={clock} />
    <Guy look={PJ} pose={pose} eyes={eyes} hands={hands} top={top} onHead={<Bags />} />
    <mesh geometry={coverGeo()} material={once("ew-wool", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.4, side: THREE.DoubleSide }))} castShadow receiveShadow />
    <pointLight position={[0, 1.95, 0.5]} color="#FFB37A" intensity={1.1} distance={2.4} decay={1.6} />
  </>
);
const singer = (t: number, o: Partial<WormP> = {}): WormP => ({ t, s: 0.37, sing: 1, eyes: Math.sin(t * 1.7) > -0.2 ? 1 : 0, mic: 1, brow: 0.2, hands: [[-0.36, 0.72 + 0.12 * Math.sin(t * 6.5), 0.14], [0.17, 0.66 + 0.02 * Math.sin(t * 13), 0.27]], wear: "phones bow", ...o });
const Night: React.FC<ShotP> = ({ t, T }) => {
  const a = smooth((t - T.over - 0.25) / 0.4), up = smooth((t - T.inHead + 0.15) / 0.4), roll = 0.02 * Math.sin(t * 2);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.51, 0], h: 1.3, yaw: -0.05, pitch: 0.15 }, { at: 0, dur: 1.5, c: [-0.01, 1.51, 0], h: 1.26, yaw: 0.05 }, { at: T.inHead - 0.2, dur: 1.5, c: [0, 1.62, 0.02], h: 0.88, yaw: -0.09, pitch: 0.16 }]);
  const pose = bedPose({ head: { roll: roll - 0.05, yaw: lerp(-0.12, 0, up), pitch: 0.02 - 0.06 * up }, face: { smile: lerp(-0.35, -0.7, up), brow: lerp(0.3, -0.3, up), worry: lerp(0.9, 0.2, up), blush: 0.25 } });
  return (
    <>
      <NightStudio view={cam} at={[0, 1.2, 0]} area={1.7}>
        <Bed t={t} asleep={a} pose={pose} eyes={{ open: 0.68, yaw: lerp(-0.42, 0.12 * Math.sin(t * 2), up), pitch: lerp(0, 0.4, up) }} top={{ lid: 1, spin: spinAt(t), children: <><Worm {...singer(t)} at={[0.01, 0, 0]} /><Orbit t={t} at={[0, 0.24, 0]} r={0.27} n={5} s={0.13} /></> }} />
        <Arcs at={[-0.36, 1.42, -0.45]} dir={[1, 0.25, 0.2]} s={0.22} k={1 - a} />
      </NightStudio>
      <Zs p={[-0.5, 1.52, -0.6]} view={cam} t={t} on={a * (1 - up * 0.6)} s={0.7} />
    </>
  );
};
const NightWhy: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.why + 0.2) / 0.4), pose = bedPose({ head: { pitch: -0.1, roll: 0.07 * Math.sin(t * 1.5) }, face: { smile: -0.8, brow: 0.7, worry: 1, blush: 0.3 } });
  const cam = shotAt(t, [{ at: 0, c: [0.01, 1.56, 0.02], h: 0.78, yaw: 0.26, pitch: 0.1 }, { at: T.why - 0.2, dur: 1.5, c: [0.01, 1.54, 0.04], h: 0.68, yaw: 0.12 }]);
  return (
    <NightStudio view={cam} at={[0, 1.2, 0]} area={1.7}>
      <Bed t={t} clock="04:02" pose={pose} eyes={{ open: 0.95, pitch: 0.4, cross: 0.16 * k }} top={{ lid: 1, spin: 0.4 * t, children: <Worm t={t} at={[0, 0, 0.09]} s={0.37} dance={0.4} pull={[0, -0.04, 0.42 * k]} look={[0, -1]} brow={-0.4} smile={0.9} wear="phones bow" hands={[[-0.38, 0.72, 0.3 * k], [0.38, 0.72, 0.3 * k]]} /> }} />
    </NightStudio>
  );
};
// ---------------------------------------------------------------- the same under the shower, and in the bus
const Shower: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.sameP, cam = shotAt(t, [{ at: 0, c: [0, 1.66, 0], h: 1.2, yaw: 0.2, pitch: 0.06 }, { at: T.sameP - 0.2, dur: 1.3, c: [0, 1.68, 0], h: 1.02, yaw: 0.06 }]);
  const pose: ToyPose = { arms: [{ to: [-0.3, 1.36, 0.2], pole: [-1, -0.8, 0] }, { to: [0.1, 1.12, 0.24], pole: [1, -0.6, 0] }], head: { roll: 0.06 * Math.sin(t * 5), pitch: -0.04 }, face: { smile: -0.7, brow: -0.2, worry: 0.3, blush: 0.8 } };
  const drop = (i: number, q: number): V3 => { const a = i * 2.39996, r = 0.05 + 0.3 * Math.sqrt((i % 17) / 17); return [0.05 + r * Math.cos(a) * (0.6 + 0.5 * q), 2.62 - 1.8 * q, 0.02 + r * Math.sin(a) * (0.6 + 0.4 * q)]; };
  return (
    <Studio view={cam} at={[0, 1.4, 0]} area={1.8} floor={false} bg="#BFE3E8">
      <Tiles at={[0, 1.8, -0.8]} w={4} h={3.6} s={0.2} tone={["#8CCBD6", "#A9DBE2"]} grout="#E9F7F8" seed="ews" />
      {[0, 1, 2, 3].map((i) => <Seg key={i} a={[-0.98 + 0.13 * i, 3, 0.1 + 0.05 * (i % 2)]} b={[-0.96 + 0.12 * i + 0.02 * Math.sin(t * 2 + i), 0.5, 0.12 + 0.05 * (i % 2)]} r={0.085} mat={clay(i % 2 ? "#F7D77B" : "#FBE9B5", { rough: 0.9 })} />)}
      <Seg a={[0.62, 2.1, -0.76]} b={[0.62, 2.72, -0.72]} r={0.022} mat={metal()} /><Seg a={[0.62, 2.72, -0.72]} b={[0.1, 2.72, 0]} r={0.022} mat={metal()} /><Lathe at={[0.05, 2.6, 0.02]} name="ew-shw" pts={[[0, 0.12], [0.03, 0.11], [0.05, 0.06], [0.19, 0.03], [0.2, 0], [0, 0]]} mat={metal()} />
      <Guy look={{ top: PAPER.skin, hair: "#4A3428", logo: false }} pose={pose} eyes={{ open: 0.55, pitch: 0.36, yaw: 0.05 }} hands={[{ i: 0, dir: [0.35, 1, 0], up: [-0.6, 0, -1], pose: "open" }, { i: 1, dir: [-1, 0.25, 0.2], up: [0, 0.3, 1], pose: "flat" }]} top={{ lid: 1, spin: spinAt(t), children: <>
        <Worm {...singer(t, { hands: [[-0.2, 0.86, 0.12], [0.2, 0.64, 0.27]], eyes: 0, dance: 1.3 })} at={[0.01, 0, 0]} />
        <group position={[-0.075, 0.31, 0.045]}><Seg a={[0, 0, 0]} b={[0.05, 0.2, 0]} r={0.006} mat={metal()} /><mesh position={[0.05, 0.145, 0]} rotation={[0, 0, -0.1]} scale={[1, 0.6, 1]} geometry={once("ew-umb", () => new THREE.SphereGeometry(0.21, 9, 10, 0, Math.PI * 2, 0, Math.PI / 2))} material={clay("#F2C230", { rough: 0.5, side: THREE.DoubleSide })} castShadow /></group>
      </> }} />
      <Swarm mat={clay("#FFFFFF", { rough: 0.5 })} pts={Array.from({ length: 46 }, (_, i) => { const L = i % 2 ? 1 : -1; return { p: [L * (0.1 + 0.16 * random(`sf${i}`)), 1.27 + 0.09 * random(`sg${i}`) - 0.16 * random(`sf${i}`) * 0.5, 0.02 + 0.12 * random(`sh${i}`)] as V3, r: 0.024 + 0.035 * random(`si${i}`) }; })} />
      <Streaks t={t} n={64} path={drop} speed={1.7} du={0.07} r={0.0055} mat={clay("#E9F8FF", { opacity: 0.85, rough: 0.1 })} seed="shw" />
      <Soft pts={vapour(t, 14, "shv", [0, 1.0, 0.3], [1.4, 0.4, 0.4], 1.0, 0.26, 0.5)} color="#FFFFFF" />
      {u > 0 ? <Rise t={t} at={[0, 2.1, 0.2]} n={4} h={0.5} w={0.45} s={0.13} /> : null}
    </Studio>
  );
};
const busGeo = () => build("ew-bus", () => {
  const o: Part[] = [{ g: BX(5, 0.98, 0.08), c: "#F2EBDD", at: [0, 0.5, -0.9] }, { g: BX(5, 0.7, 0.08), c: "#F2EBDD", at: [0, 2.5, -0.9] }, { g: BX(5, 0.12, 0.1), c: "#E0A23A", at: [0, 0.98, -0.88] }, { g: BX(5, 0.1, 3), c: "#8A93A6", at: [0, -0.05, 0.4] }, { g: BX(5, 0.1, 3), c: "#F7F2E8", at: [0, 2.86, 0.4] }];
  for (const x of [-1.5, -0.38, 0.74, 1.86]) o.push({ g: BX(0.12, 1.2, 0.09, 0.02), c: "#F2EBDD", at: [x, 1.55, -0.9] });
  o.push({ g: CY(0.022, 5, 14), c: "#F2B632", at: [0, 2.44, 0.12], rot: [0, 0, Math.PI / 2] }); for (const x of [-0.86, 0.86]) o.push({ g: CY(0.022, 2.6, 14), c: "#F2B632", at: [x, 1.3, -0.25] });
  for (const x of [-0.75, 0.75]) o.push({ g: BX(0.52, 0.12, 0.46, 0.05), c: "#3F74B5", at: [x, 0.46, -0.52] }, { g: BX(0.52, 0.72, 0.12, 0.05), c: "#3F74B5", at: [x, 0.84, -0.74] });
  return o;
});
const Bus: React.FC<ShotP> = ({ t, T }) => {
  const sh = 0.012 * Math.sin(t * 19), sway = 0.05 * Math.sin(t * 4), cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 1.5, yaw: -0.22, pitch: 0.05 }, { at: T.again - 0.3, dur: 1.2, c: [0, 1.52, 0], h: 1.28, yaw: -0.06 }]);
  const pose: ToyPose = { side: sway * 0.5, arms: [{ to: [-0.24, 1.7, 0.1], pole: [-1, 0.2, 0.2] }, { swing: 0.1, bend: 0.6, out: 0.2 }], head: { roll: -sway, yaw: 0.05 }, face: { smile: -0.6, brow: -0.1, worry: 0.7, blush: 0.3 } };
  const city = Array.from({ length: 9 }, (_, i) => { const x = ((((i * 1.5 - t * 5) % 13.5) + 13.5) % 13.5) - 6.75; return { p: [x, 1.1 + 0.5 * random(`bh${i}`), -4.2] as V3, s: [1.35, 2.4 + 1.2 * random(`bi${i}`), 0.6] as V3, c: ["#E6AE9E", "#DB9583", "#EBBBA8", "#C98A7A", "#F0CDB8"][i % 5] }; });
  return (
    <Studio view={cam} at={[0, 1.3, 0]} area={1.9} floor={false} bg="#BFE3F6">
      <Copies geo={BX(1, 1, 1)} mat={clay("#FFFFFF", { rough: 0.9 })} items={city} shadow={false} />
      <group position={[0, sh, 0]}>
        <Built g={busGeo()} />
        {[-0.26, 0.42].map((x, i) => <group key={x} position={[x, 2.44, 0.12]} rotation={[0, 0, i ? sway * 2 : 0]}><RBox at={[0, -0.29, 0]} size={[0.028, 0.56, 0.012]} r={0.005} mat={clay("#3B3642")} /><mesh position={[0, -0.63, 0]} material={clay("#3B3642")}><torusGeometry args={[0.065, 0.015, 10, 28]} /></mesh></group>)}
        <Guy at={[-0.75, 0.12, -0.45]} look={{ top: "#C95D78", hair: "#8A5A35", style: "bob", logo: false }} pose={{ hip: -0.335, feet: [{ p: [-0.1, -0.1, 0.36] }, { p: [0.1, -0.1, 0.36] }], arms: [{ to: [-0.1, 0.72, 0.28] }, { to: [0.1, 0.72, 0.28] }], head: { yaw: 0.35 }, face: { smile: 0.1, brow: 0.5 } }} eyes={{ yaw: 0.3, pitch: 0.2 }} />
        <Guy at={[0.75, 0.12, -0.45]} look={{ top: "#6C7A9C", hair: "#D9D4CE", style: "short", logo: false }} pose={{ hip: -0.335, feet: [{ p: [-0.1, -0.1, 0.36] }, { p: [0.1, -0.1, 0.36] }], arms: [{ to: [-0.1, 0.72, 0.28] }, { to: [0.1, 0.72, 0.28] }], head: { yaw: -0.1, pitch: 0.2 }, face: { smile: 0.2 } }} eyes={{ open: 0 }} />
        <Guy look={HERO} pose={pose} eyes={{ open: 0.6, yaw: 0.1, pitch: 0.38 }} hands={[{ i: 0, dir: [0, 1, 0.1], up: [0, 0, -1], pose: "fist" }]} top={{ lid: 1, spin: spinAt(t), children: <Worm {...singer(t, { eyes: 1, dance: 1.5 })} at={[0.01, 0, 0]} /> }} />
        <Orbit t={t} at={[0, 2.02, 0]} r={0.33} n={4} s={0.15} />
      </group>
    </Studio>
  );
};
// ---------------------------------------------------------------- on the record itself, inside the head
const insideGeo = () => build("ew-inside", () => {
  const o: Part[] = [];
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2, r = 0.2 + 0.05 * ((i * 7) % 3) * 0.5; o.push({ g: SP2(), c: i % 3 ? "#4A3428" : "#5A4132", at: [1.5 * Math.sin(a), -0.24, 1.5 * Math.cos(a)], s: [r, r, r] }); }
  o.push({ g: CY(1.32, 0.14, 60), c: "#7A4B2C", at: [0, -0.14, 0] });
  return o;
});
const Inside: React.FC<{ spin: number; dark?: boolean; children?: React.ReactNode; arm?: number }> = ({ spin, dark, children, arm = 0 }) => (
  <>
    <Built g={insideGeo()} />
    <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal(GOLD)}><torusGeometry args={[1.27, 0.04, 12, 80]} /></mesh>
    <Disc r={1.14} spin={spin} />
    <mesh position={[0, 0.3, -1.3]} rotation={[Math.PI / 2 - 0.12, 0, 0]} scale={[1.75, 1.1, 1.75]} geometry={once("ew-shell", () => new THREE.SphereGeometry(1, 60, 24, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI))} material={clay(dark ? "#8C2A45" : LINING, { rough: 0.8, side: THREE.DoubleSide })} receiveShadow />
    <group position={[1.18, 0.0, -0.62]} rotation={[0, -0.14 * arm, 0]}><Lathe at={[0, -0.05, 0]} name="ew-armb" pts={[[0, 0.26], [0.07, 0.25], [0.08, 0.1], [0.12, 0.02], [0.12, 0], [0, 0]]} mat={metal()} /><Seg a={[0, 0.17, 0]} b={[-0.36, 0.15, 0.86]} r={0.025} mat={metal()} /><group position={[-0.4, 0.1, 0.94]} rotation={[0, -0.4, 0]}><RBox at={[0, 0, 0]} size={[0.1, 0.09, 0.2]} r={0.02} mat={gloss(GEAR)} /></group></group>
    {children}
  </>
);
const Scratch: React.FC<ShotP> = ({ t, T }) => {
  // the record turns until the needle meets the scratch, then everything snaps back
  const a = T.again2 - 0.12, per = 0.62, u = t - a, n = Math.max(0, Math.floor(u / per)), q = u < 0 ? 0 : u - n * per, spin = u < 0 ? 3.5 + 2.3 * u : 2.1 + 2.3 * q + 1.4 * (1 - smooth(q / 0.15));
  const jolt = u < 0 ? 0 : bump(q, 0, 0.3), a1 = 0.72 - (spin - 2.1), cam = shotAt(t, [{ at: 0, c: [0, 0.34, 0], h: 2.5, yaw: 0.3, pitch: 0.55 }, { at: a - 0.4, dur: 1.2, c: [0, 0.36, 0], h: 2.1, yaw: 0.05, pitch: 0.46 }]);
  return (
    <Studio view={cam} at={[0, 0.2, 0]} area={2.1} floor={false} bg="#5E2338" ambient={0.75} shade={0.82}>
      <Inside spin={spin} arm={jolt}>
        <Worm {...singer(t, { s: 0.98, eyes: 0, squash: 0.45 * jolt })} at={[0.62 * Math.sin(a1), 0.02 + 0.22 * jolt, 0.62 * Math.cos(a1)]} yaw={0.3 * a1} />
        <Orbit t={t * 1.4} at={[0, 0.62, 0]} r={0.86} n={6} s={0.32} w={2} />
      </Inside>
    </Studio>
  );
};

// ================================================================ the name: a lab, boards that weigh a lot, and an ear
const labGeo = () => build("ew-lab", () => {
  const o: Part[] = [{ g: BX(9, 5, 0.1), c: "#9CC9C4", at: [0, 2.5, -1.5] }, { g: BX(9, 0.1, 16), c: "#D9C6AE", at: [0, -0.05, 6] }, { g: BX(9, 0.14, 0.05), c: "#F3FAF8", at: [0, 0.07, -1.43] }];
  for (let i = 0; i < 22; i++) o.push({ g: BX(0.025, 5, 0.01), c: "#8FBDB8", at: [-4.2 + 0.4 * i, 2.5, -1.445] });
  for (const [x, y, w] of [[-1.1, 2.05, 1.3], [1.15, 2.05, 1.3], [-1.1, 2.7, 1.3], [1.15, 2.7, 1.3]]) {
    o.push({ g: BX(w, 0.05, 0.3, 0.01), c: "#F7F1E4", at: [x, y, -1.28] });
    for (let i = 0; i < 6; i++) { const q = random(`lj${x}${y}${i}`), xx = x - w / 2 + 0.14 + i * 0.2, c = ["#E9A64A", "#D9705E", "#6E9BD1", "#F3E3A6", "#8D7BC0"][Math.floor(q * 5)]; o.push(q > 0.45 ? { g: CY(0.065, 0.22 + 0.1 * q, 18), c, at: [xx, y + 0.14 + 0.05 * q, -1.27] } : { g: BX(0.09, 0.26 + 0.12 * q, 0.2, 0.01), c, at: [xx, y + 0.16 + 0.06 * q, -1.27] }); }
  }
  // a bench, and two stands on it
  o.push({ g: BX(3.2, 0.07, 0.9, 0.02), c: "#FFFDF8", at: [0.2, 0.78, 0] }, { g: BX(3.0, 0.72, 0.7, 0.02), c: "#6D8F98", at: [0.2, 0.38, -0.02] }, { g: CY(0.26, 0.12, 40), c: "#F2C46A", at: [0.12, 0.87, 0.05] }, { g: CY(0.3, 0.05, 40), c: "#C98F35", at: [0.12, 0.83, 0.05] }, { g: CY(0.24, 0.08, 40), c: "#4A5578", at: [1.12, 0.85, -0.05] }, { g: CY(0.035, 0.4, 16), c: "#C9CED6", at: [1.12, 1.0, -0.12] });
  return o;
});
const Board: React.FC<{ at: V3; rot?: V3; w: number; h?: number; text: string; c?: string; s?: number }> = ({ at, rot, w, h = 0.2, text, c = "#F0D7A8", s = 1 }) => s <= 0.01 ? null : (
  <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[w, h, 0.09]} r={0.02} mat={clay(c, { rough: 0.7 })} />{[-1, 1].map((q) => <Ball key={q} at={[q * (w / 2 - 0.045), 0, 0.045]} r={[0.014, 0.014, 0.008]} mat={metal()} shadow={false} />)}<Words h={h * 0.86} max={w - 0.14} at={[0, 0, 0.048]}>{text}</Words></group>
);
// the outer ear as one clay skin over its folds (copied from SoundSide.tsx)
type Knot = [number, number, number, number];
const HELIX: Knot[] = [[0.02, 0.02, 0.07, 0.036], [0.15, 0.08, 0.12, 0.046], [0.27, 0.22, 0.16, 0.056], [0.29, 0.41, 0.19, 0.063], [0.18, 0.58, 0.21, 0.07], [-0.03, 0.67, 0.22, 0.075], [-0.25, 0.6, 0.23, 0.077], [-0.39, 0.42, 0.24, 0.075], [-0.44, 0.17, 0.23, 0.07], [-0.41, -0.08, 0.21, 0.062], [-0.32, -0.3, 0.17, 0.056], [-0.2, -0.48, 0.13, 0.056]];
const ANTI: Knot[] = [[0.1, 0.44, 0.11, 0.04], [-0.03, 0.34, 0.14, 0.052], [-0.13, 0.2, 0.17, 0.06], [-0.18, 0.03, 0.18, 0.063], [-0.155, -0.14, 0.17, 0.06], [-0.08, -0.27, 0.16, 0.06], [0.05, -0.32, 0.15, 0.056]];
const rope = (k: Knot[], n: number): Cone[] => {
  const c = new THREE.CatmullRomCurve3(k.map(([x, y, z]) => new THREE.Vector3(x, y, z))), r = (u: number) => { const f = u * (k.length - 1), i = Math.min(k.length - 2, Math.floor(f)); return lerp(k[i][3], k[i + 1][3], f - i); };
  return Array.from({ length: n }, (_, i) => { const a = c.getPoint(i / n), b = c.getPoint((i + 1) / n); return [a.x, a.y, a.z, b.x, b.y, b.z, r(i / n), r((i + 1) / n)]; });
};
const egg = (x: number, y: number, z: number, c: V3, r: V3) => { const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2], k0 = Math.hypot(px, py, pz), k1 = Math.hypot(px / r[0], py / r[1], pz / r[2]); return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1; };
const earGeo = () => once("ew-ear", () => {
  const hel = rope(HELIX, 26), ant = rope(ANTI, 14);
  const f = (x: number, y: number, z: number) => {
    let d = egg(x, y, z + 0.13 * x, [-0.06, 0.08, 0.04], [0.37, 0.57, 0.1]);
    d = smin(d, egg(x, y, z, [-0.02, -0.52, 0.09], [0.165, 0.17, 0.08]), 0.09); d = smin(d, egg(x, y, z, [0.1, -0.02, -0.1], [0.24, 0.36, 0.17]), 0.1);
    const chain = (l: Cone[]) => { let m = 9; for (const c of l) m = Math.min(m, coneD(x, y, z, c)); return m; };
    d = smin(d, chain(ant), 0.05); d = -smin(-d, egg(x, y, z, [0.07, -0.06, 0.17], [0.175, 0.215, 0.18]), 0.05); d = smin(d, chain(hel), 0.032);
    return smin(d, egg(x, y, z, [0.26, -0.09, 0.13], [0.066, 0.115, 0.075]), 0.045);
  };
  const g = nets(f, [-0.6, -0.78, -0.3], [0.44, 0.82, 0.38], 0.02, [0])[0], p = g.getAttribute("position"), col: number[] = [];
  for (let i = 0; i < p.count; i++) { const h = clamp01((0.215 - p.getZ(i) - 0.1 * clamp01(-p.getY(i) - 0.3)) / 0.2); col.push(1 - 0.09 * h, 1 - 0.31 * h, 1 - 0.38 * h); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
});
const EarModel: React.FC<{ at: V3; s: number; yaw?: number; wob?: number }> = ({ at, s, yaw = 0, wob = 0 }) => <group position={at} rotation={[0, yaw, wob]} scale={s}><mesh geometry={earGeo()} material={painted(0.5, { env: 0.5, coat: 0.12, tint: "#F6C49D" })} castShadow receiveShadow /><Ball at={[0.1, -0.06, 0.0]} r={[0.1, 0.12, 0.04]} mat={clay("#5E2B22", { rough: 0.9 })} shadow={false} /></group>;
const DOC: ToyLook = { top: "#FFFFFF", sleeve: "#FFFFFF", legs: "#4A5578", hair: "#8C3F2E", style: "bun", logo: false };
const Lens: React.FC<{ at: V3 }> = ({ at }) => <group position={at}><mesh material={gloss("#3B3642")} castShadow><torusGeometry args={[0.105, 0.014, 12, 40]} /></mesh><Ball at={[0, 0, -0.03]} r={[0.098, 0.098, 0.03]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[0.02, -0.01, -0.006]} r={[0.055, 0.055, 0.012]} mat={gloss("#2F8FD6")} shadow={false} /><Ball at={[0.024, -0.01, 0.004]} r={[0.03, 0.03, 0.01]} mat={gloss("#14111A")} shadow={false} /><Ball at={[0.045, 0.018, 0.012]} r={0.012} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.9 })} shadow={false} /><Seg a={[0, -0.115, 0]} b={[-0.02, -0.26, 0]} r={0.016} mat={gloss(GEAR)} /></group>;
const Name: React.FC<ShotP> = ({ t, T }) => {
  const land = [T.n1 + 0.16, T.n2 + 0.16, T.n3 + 0.16], off = clamp01((t - T.known + 0.1) / 0.55), n = land.filter((a) => t >= a).length, last = n ? land[n - 1] : -9;
  const sq = off > 0 ? 0 : [0, 0.42, 0.72, 0.98][n] + 0.35 * bump(t, last, 0.3) * (n > 0 ? 1 : 0), leap = clamp01((t - T.ear + 0.75) / 0.6), gone = leap >= 1, out = pop(t, T.ear - 0.12), W0: V3 = [0.12, 0.93, 0.05], EAR: V3 = [1.12, 1.62, -0.08];
  const headY = 0.93 + 0.72 * (1 - 0.5 * Math.min(1.2, sq)) * 0.98 + 0.06;
  const cam = shotAt(t, [{ at: 0, c: [-0.18, 1.36, 0], h: 1.5, yaw: 0.22, pitch: 0.08 }, { at: T.name.start, dur: 1.9, c: [-0.16, 1.38, 0], h: 1.38, yaw: 0.02 }, { at: T.n2, dur: 1.6, c: [-0.06, 1.42, 0], h: 1.5, yaw: -0.08 }, { at: T.known, dur: 1.0, c: [0.62, 1.55, 0], h: 1.8, yaw: 0.08 }, { at: T.ear - 0.2, dur: 1.2, c: [1.08, 1.68, 0.1], h: 1.34, yaw: -0.12 }]);
  const lean = 0.2 + 0.05 * Math.sin(t * 2), pose: ToyPose = { lean: off > 0 ? 0.02 : lean, arms: [{ to: off > 0.3 ? [-0.26, 1.0, 0.3] : [-0.05, 1.32, 0.44], pole: [-1, -0.8, 0.1] }, { to: off > 0.2 ? [0.3, 1.5, 0.28] : [0.24, 1.06 + 0.22 * bump(t, T.n1 - 0.3, 0.5) + 0.22 * bump(t, T.n2 - 0.3, 0.5) + 0.22 * bump(t, T.n3 - 0.3, 0.5), 0.36], pole: [1, -0.7, 0] }], head: { pitch: 0.1, yaw: 0.0 }, face: { smile: off > 0.3 ? 0 : 0.7, open: off > 0.3 && off < 1 ? 0.6 : 0, brow: 0.5 } };
  const fly = mix3(W0, [EAR[0], EAR[1], EAR[2]], leap);
  return (
    <>
      <Studio view={cam} at={[0.3, 1.1, 0]} area={2.3} floor={false} bg="#9CC9C4" ambient={0.8} shade={0.82}>
        <Built g={labGeo()} />
        {cam.look[0] < 0.95 ? <Guy at={[-0.84, 0, 0.3]} yaw={0.95} look={DOC} pose={pose} eyes={{ yaw: 0.1, pitch: -0.2 }} hands={[{ i: 0, dir: [0.3, 1, 0.2], up: [-0.6, 0.1, -0.7], pose: "fist" }, { i: 1, dir: [0.1, 0.4, 1], up: [0.2, 1, -0.3], pose: "open" }]} onTorso={<CoatFront shirt="#F2B45C" />}><CoatSkirt />{off < 0.3 ? <Lens at={[-0.03, 1.57, 0.4]} /> : null}</Guy> : null}
        {gone ? null : <Worm t={t} at={[fly[0], fly[1] + 0.5 * Math.sin(Math.PI * leap), fly[2] + 0.3 * Math.sin(Math.PI * leap)]} s={0.72 * lerp(1, 0.55, leap)} dance={n || off ? 0.1 : 1} squash={sq} stretch={0.3 * bump(t, T.known - 0.05, 0.5)} sing={n ? 0 : 0.9} eyes={n ? 1.1 : 1} look={[n ? 0 : -0.8, n ? 0.9 : 0.2]} brow={n && off < 0.1 ? 0.9 : 0.3} smile={n && off < 0.1 ? -0.8 : 0.9} hands={n && off < 0.1 ? [[-0.3, 0.86 * (1 - 0.5 * sq), 0.08], [0.3, 0.86 * (1 - 0.5 * sq), 0.08]] : [[-0.4, 0.75, 0.15], [0.4, 0.7, 0.15]]} wear="phones bow" />}
        {/* each new word slides in under the ones before it and lifts them, so the term reads from top to bottom */}
        {land.map((a, i) => { const y0 = 0.1 + 0.21 * land.slice(i + 1).reduce((s, b) => s + smooth(clamp01((t - b + 0.34) / 0.22)), 0), k = clamp01((t - a + 0.2) / 0.2), side = i ? 1.5 * (1 - k * k) : 0, txt = ["ակամա", "երաժշտական", "պատկերացում"][i]; if (k <= 0 || off >= 1) return null; const fall = i ? 0 : 1.3 * (1 - k * k), e = smooth(off);
          return <Board key={i} text={txt} w={[0.72, 1.06, 1.1][i]} at={[W0[0] + (i - 1) * 0.02 + side + (i % 2 ? 1.5 : -1.3) * e * (0.7 + 0.3 * i), headY + 0.07 + y0 + fall + 1.3 * e - 1.4 * e * e, W0[2] + 0.12 + 0.5 * e]} rot={[0.6 * e, 0, (0.03 - 0.03 * i) * Math.sin(t * 9) * 0.5 + (i % 2 ? -2.4 : 2.2) * e]} />; })}
        <EarModel at={EAR} s={0.72} yaw={-0.2} wob={0.05 * bump(t, T.ear - 0.15, 0.5) * Math.sin(t * 40)} />
        {gone ? <Worm t={t} at={[EAR[0] + 0.03, EAR[1] - 0.04 - 0.176 * Math.min(1.1, out), EAR[2] + 0.1]} s={0.58 * Math.min(1.05, out)} dance={0.7} eyes={1} smile={1} brow={0.5} hands={[[-0.44, 1.08, 0.3], [0.44, 1.08, 0.3]]} wear="phones bow"><Board text="ականջի որդ" w={1.5} h={0.36} at={[0, 1.3, 0.36]} c="#FFD43B" rot={[0, 0, 0.04 * Math.sin(t * 5)]} /></Worm> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.ear + 0.35)} size={50}>earworm</Tag>
    </>
  );
};

// ================================================================ Finland: 12,519 people in the snow, and ten of them in a sauna
const finGeo = () => build("ew-fin", () => {
  const o: Part[] = [{ g: BX(60, 0.2, 40), c: "#DCE9F6", at: [0, -0.1, -8] }, { g: once("ew-lake", () => new THREE.CylinderGeometry(1, 1, 0.02, 40)), c: "#A6CDE8", at: [3, 0.012, -11], s: [9, 1, 3.4] }];
  for (let i = 0; i < 46; i++) { const x = -15 + 30 * random(`fx${i}`), z = -15 - 5 * random(`fz${i}`), h = 1.5 + 1.5 * random(`fh${i}`); o.push({ g: CY(0.1, 0.5, 8), c: "#6B5147", at: [x, 0.25, z] }); for (let q = 0; q < 3; q++) o.push({ g: once("ew-cone", () => new THREE.CylinderGeometry(0, 1, 1, 12)), c: q === 2 ? "#F3F8FD" : ["#3E7A63", "#4C8C70"][i % 2], at: [x, 0.7 + q * h * 0.3, z], s: [(0.85 - 0.2 * q) * h * 0.42, h * 0.5, (0.85 - 0.2 * q) * h * 0.42] }); }
  for (const [x, z, s] of [[-3.7, -12.6, 1.75], [3.9, -13.2, 1.6]]) o.push({ g: BX(1.42, 1.42, 1.74), c: "#B8372F", at: [x, 1.3 * s, z], rot: [0, 0, Math.PI / 4], s: [s, s, s] }, { g: BX(2.2, 1.3, 1.8, 0.03), c: "#B8372F", at: [x, 0.65 * s, z], s: [s, s, s] }, { g: BX(1.5, 0.12, 2.1), c: "#FBFDFF", at: [x - 0.62 * s, 1.62 * s, z], rot: [0, 0, 0.62], s: [s, s * 1.6, s] }, { g: BX(1.5, 0.12, 2.1), c: "#FBFDFF", at: [x + 0.62 * s, 1.62 * s, z], rot: [0, 0, -0.62], s: [s, s * 1.6, s] }, { g: BX(0.45, 0.45, 0.05), c: "#FFE2A0", at: [x + 0.45 * s, 0.75 * s, z + 0.92 * s], s: [s, s, 1] }, { g: BX(0.42, 0.9, 0.05), c: "#FFFFFF", at: [x - 0.4 * s, 0.45 * s, z + 0.92 * s], s: [s, s, 1] });
  o.push({ g: CY(0.04, 4.6, 12), c: "#F4F6FA", at: [1.9, 2.3, -2.6] });
  return o;
});
const CROWD: Body[] = Array.from({ length: 210 }, (_, i) => { const r = Math.floor(i / 21), x = -5.6 + (i % 21) * 0.56 + (r % 2) * 0.28; return { x: x + 0.1 * random(`cx${i}`), z: -2.2 - r * 0.62 + 0.12 * random(`cz${i}`), s: 0.96 + 0.14 * random(`cs${i}`), yaw: 0.3 * (random(`cy${i}`) - 0.5), id: i }; });
const Finland: React.FC<ShotP> = ({ t, T }) => {
  const q = smooth((t - T.n12 + 0.1) / 1.6), cam = shotAt(t, [{ at: 0, c: [-0.1, 1.3, 0], h: 1.9, yaw: 0.25, pitch: 0.05 }, { at: T.fin - 0.1, dur: 0.9, c: [-0.1, 1.3, 0], h: 1.75, yaw: 0.1 }, { at: T.n12 - 0.15, dur: 1.9, c: [0, 1.45, -2.4], h: 6.4, yaw: -0.1, pitch: 0.2 }]);
  const breath = Array.from({ length: 6 }, (_, i) => { const u = (t * 0.8 + i / 6) % 1; return { p: [0.32 + 0.22 * u, 1.55 + 0.12 * u, 0.12] as V3, r: 0.03 + 0.07 * u, a: 0.5 * (1 - u) }; });
  return (
    <>
      <Studio view={cam} at={[0, 0.8, -1.5]} area={5.5} floor={false} bg="#CFE3F5" ambient={0.86} shade={0.8} keyDir={[-4, 6, 5]}>
        <Sky c={["#FBE3D4", "#CFE3F5", "#8FBCE6"]} />
        <Built g={finGeo()} />
        <group position={[1.95, 4.05, -2.6]} rotation={[0, 0.06 * Math.sin(t * 3), 0]}><RBox at={[0.62, 0, 0]} size={[1.2, 0.74, 0.03]} r={0.01} mat={clay("#FFFFFF")} /><RBox at={[0.45, 0, 0]} size={[0.2, 0.75, 0.04]} r={0.005} mat={clay("#1F4FA8")} /><RBox at={[0.62, 0, 0]} size={[1.21, 0.2, 0.04]} r={0.005} mat={clay("#1F4FA8")} /></group>
        <Folk people={CROWD} hop={(i) => 0.05 * Math.max(0, Math.sin(t * 5 + i * 1.7))} />
        <Copies geo={noteGeo(0, WC)} mat={painted(0.35, { coat: 0.4, emissive: WC, glow: 0.2 })} shadow={false} items={CROWD.filter((_, i) => i % 3 === 0).map((p, i) => ({ p: [p.x, 1.98 + 0.07 * Math.sin(t * 4 + i), p.z] as V3, s: 0.42 * smooth((q * 1.5 - random(`nt${i}`) * 0.7) / 0.2) + 0.001 }))} />
        <Guy at={[-0.52, 0, 0]} yaw={0.95} look={{ top: "#2F6DB5", hair: "#8C3F2E", style: "bob", logo: false }} pose={{ arms: [{ to: [-0.12, 1.02, 0.3], pole: [-1, -0.6, 0] }, { to: [0.12, 1.36, 0.46], pole: [1, -0.8, 0] }], head: { yaw: 0.05 }, face: { smile: 0.6, open: t < T.n12 ? 0.35 * Math.abs(Math.sin(t * 8)) : 0, brow: 0.5, blush: 0.9 } }} eyes={{ yaw: 0.05 }} hands={[{ i: 0, dir: [0.4, 0.1, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [0, 0.35, 1], up: [0, 1, 0], pose: "fist" }]} onHead={<Hat />} onTorso={<Scarf />}>
          <RBox at={[-0.04, 1.06, 0.42]} size={[0.28, 0.36, 0.02]} r={0.008} rot={[-0.7, 0, 0]} mat={clay("#B98654")} /><RBox at={[-0.04, 1.07, 0.427]} size={[0.24, 0.3, 0.02]} r={0.006} rot={[-0.7, 0, 0]} mat={clay("#FFFFFF")} />
          <Seg a={[0.115, 1.38, 0.52]} b={[0.11, 1.5, 0.62]} r={0.018} mat={gloss(INK)} /><Ball at={[0.108, 1.53, 0.64]} r={0.042} mat={metal("#8E95A3", { rough: 0.5 })} />
        </Guy>
        <Guy at={[0.42, 0, 0.02]} yaw={-0.85} look={{ top: "#D9A23A", hair: "#E2C27A", style: "short", logo: false }} pose={{ arms: [{ to: [-0.24, 1.62, 0.16], pole: [-1, -0.2, 0.2] }, { swing: 0.1, bend: 0.3 }], head: { yaw: -0.1, roll: 0.05 * Math.sin(t * 4) }, face: { smile: 0.9, open: 0.3 * Math.max(0, Math.sin(t * 7)), brow: 0.7, blush: 1 } }} eyes={{ pitch: 0.12 }} hands={[{ i: 0, dir: [0.45, 1, 0.1], up: [-0.5, 0, 0.9], pose: "point" }]} onHead={<Hat c="#5C8A3C" />} onTorso={<Scarf c="#5C8A3C" />} />
        <Orbit t={t} at={[0.42, 2.12, 0.02]} r={0.2} n={3} s={0.24} />
        <Soft pts={breath} color="#FFFFFF" />
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.fin, T.n12 + 0.15)} size={56}>Ֆինլանդիա</Tag>
      <Tag x={540} y={236} on={pop(t, T.n12 + 0.4)} size={66} bg="#FFD43B">12 519 մարդ</Tag>
    </>
  );
};
const capLen = (l: number, r: number) => once(`ew-cl${l}${r}`, () => new THREE.CapsuleGeometry(r, l, 6, 14));
const limb = (a: V3, b: V3, r: number, c: string): Part => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); return { g: capLen(Math.round(A.distanceTo(B) * 50) / 50, r), c, at: A.add(B).multiplyScalar(0.5).toArray() as V3, rot: [e.x, e.y, e.z] }; };
const BATH = [
  { skin: "#F2A987", hair: "#E2C27A", beard: "" }, { skin: "#EF9F80", hair: "#8C3F2E", beard: "#8C3F2E" }, { skin: "#F4AE8C", hair: "#D9D4CE", beard: "#D9D4CE" }, { skin: "#EFA283", hair: "#4A3428", beard: "" }, { skin: "#F3AC8A", hair: "#C98A3E", beard: "#C98A3E" },
  { skin: "#F2A987", hair: "#2C2430", beard: "" }, { skin: "#F4AE8C", hair: "#E2C27A", beard: "#E2C27A" }, { skin: "#EF9F80", hair: "#B98A4E", beard: "" }, { skin: "#C98260", hair: "#2C2430", beard: "" }, { skin: "#F2A987", hair: "#8A5A35", beard: "" },
];
// someone on a sauna bench, as one mesh: the seat is at y 0.45, the head's middle at 1.2; happy or puzzled
const batherGeo = (i: number, sad = false) => build(`ew-bath${i}${sad}`, () => {
  const b = BATH[i], s = SP2(), k = b.skin, o: Part[] = [{ g: s, c: k, at: [0, 0.74, 0], s: [0.2, 0.3, 0.15] }, { g: s, c: k, at: [0, 0.6, 0.05], s: [0.19, 0.19, 0.16] }, { g: CY(0.06, 0.12, 14), c: k, at: [0, 1.02, 0] }, { g: s, c: k, at: [0, 1.2, 0.01], s: [0.19, 0.2, 0.185] }, { g: s, c: hexMix(k, "#D9705E", 0.4), at: [0, 1.185, 0.2], s: [0.026, 0.024, 0.024] }];
  o.push({ g: BX(0.44, 0.13, 0.4, 0.05), c: ["#FFFFFF", "#F7D9A0", "#BFE0E8", "#FFFFFF", "#F4C1C1"][i % 5], at: [0, 0.5, 0.14] });
  for (const q of [-1, 1]) {
    o.push(limb([q * 0.2, 0.93, 0], [q * 0.27, 0.72, 0.1], 0.052, k), limb([q * 0.27, 0.72, 0.1], [q * 0.12, 0.61, 0.33], 0.045, k), { g: s, c: k, at: [q * 0.12, 0.61, 0.34], s: [0.055, 0.045, 0.055] }, limb([q * 0.1, 0.5, 0.2], [q * 0.13, 0.48, 0.44], 0.075, k), limb([q * 0.13, 0.48, 0.44], [q * 0.13, 0.1, 0.44], 0.06, k), { g: s, c: k, at: [q * 0.13, 0.05, 0.5], s: [0.06, 0.05, 0.11] }, { g: s, c: k, at: [q * 0.188, 1.19, 0], s: [0.03, 0.045, 0.035] });
    o.push({ g: s, c: "#FFFFFF", at: [q * 0.07, 1.225, 0.165], s: [0.04, 0.045, 0.028] }, { g: s, c: INK, at: [q * 0.068 + (sad ? -0.012 : 0), 1.228 + (sad ? 0 : 0.012), 0.188], s: [0.02, 0.023, 0.012] }, { g: s, c: "#E8604E", at: [q * 0.12, 1.15, 0.145], s: [0.04, 0.026, 0.014] }, { g: BX(0.07, 0.016, 0.02, 0.006), c: b.hair, at: [q * 0.075, 1.295 + (sad ? 0.012 : 0), 0.165], rot: [0, q * 0.3, sad ? -q * 0.3 : q * 0.12] });
  }
  if (b.beard) for (let j = 0; j < 9; j++) { const a = -1.15 + (2.3 * j) / 8; o.push({ g: s, c: b.beard, at: [0.17 * Math.sin(a), 1.09 - 0.05 * Math.cos(a), 0.02 + 0.15 * Math.cos(a)], s: [0.055, 0.065, 0.05] }); }
  o.push({ g: s, c: sad ? INK : "#7A2230", at: [0, 1.115, 0.19], s: sad ? [0.034, 0.008, 0.01] : [0.05, 0.026, 0.014] });
  o.push({ g: CY(0.176, 0.05, 30), c: b.hair, at: [0, 1.305, 0] }, { g: s, c: b.hair, at: [0, 1.25, -0.055], s: [0.195, 0.16, 0.16] });
  return o;
});
const flipGeo = (hair: string) => build(`ew-flip${hair}`, () => [{ g: once("ew-hd", () => new THREE.SphereGeometry(0.19, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)), c: hair, at: [0, 0, 0.18] }, { g: once("ew-hl", () => { const g = new THREE.SphereGeometry(0.178, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i += 3) { const v = (a: number) => [p.getX(a), p.getY(a), p.getZ(a)]; const A = v(i), B = v(i + 1), C = v(i + 2); p.setXYZ(i, C[0], C[1], C[2]); p.setXYZ(i + 1, B[0], B[1], B[2]); p.setXYZ(i + 2, A[0], A[1], A[2]); } for (let i = 0; i < p.count; i++) n.setXYZ(i, -p.getX(i) / 0.178, -p.getY(i) / 0.178, -p.getZ(i) / 0.178); return g; }), c: LINING, at: [0, 0.001, 0.18] }]);
const saunaGeo = () => build("ew-sauna", () => {
  const o: Part[] = [];
  for (let i = 0; i < 26; i++) o.push({ g: BX(6, 0.145, 0.06, 0.02), c: ["#9C6238", "#A66B40", "#93592F", "#AB7247"][(i * 3) % 4], at: [0, 0.08 + i * 0.15, -1.45] });
  o.push({ g: BX(6, 0.1, 4), c: "#7A4A28", at: [0, -0.05, 0.4] });
  for (const [y, z, d] of [[0.42, 0, 0.62], [1.12, -0.95, 0.62]]) { for (let i = 0; i < 4; i++) o.push({ g: BX(4.4, 0.06, 0.14, 0.015), c: "#D9A468", at: [0, y, z - d / 2 + 0.08 + i * 0.155] }); o.push({ g: BX(4.4, 0.12, 0.05, 0.01), c: "#C48E52", at: [0, y - 0.07, z + d / 2 - 0.02] }, { g: BX(4.4, y - 0.1, 0.05), c: "#8A5530", at: [0, (y - 0.1) / 2, z + d / 2 - 0.1] }); }
  // a small window on the evening snow, a lamp behind slats
  o.push({ g: BX(0.7, 0.5, 0.05), c: "#7FB0E0", at: [-1.35, 3.0, -1.4] }, { g: BX(0.7, 0.18, 0.05), c: "#F3F8FD", at: [-1.35, 2.86, -1.395] }, { g: BX(0.8, 0.07, 0.08), c: "#D9A468", at: [-1.35, 3.27, -1.38] }, { g: BX(0.8, 0.07, 0.08), c: "#D9A468", at: [-1.35, 2.73, -1.38] }, { g: BX(0.07, 0.6, 0.08), c: "#D9A468", at: [-1.72, 3.0, -1.38] }, { g: BX(0.07, 0.6, 0.08), c: "#D9A468", at: [-0.98, 3.0, -1.38] });
  return o;
});
const SEATS: V3[] = [...Array.from({ length: 5 }, (_, i) => [-1.1 + i * 0.55, -0.03, 0] as V3), ...Array.from({ length: 5 }, (_, i) => [-1.1 + i * 0.55, 0.67, -0.95] as V3)];
const ORDER = [6, 2, 0, 8, 4, 1, 5, 3, 7]; // the ninth lid is the last; number 9 stays shut
const DAYS = ["երկ", "երք", "չրք", "հնգ", "ուրբ", "շաբ", "կիր"];
const Sauna: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.4, -0.4], h: 2.75, yaw: 0.2, pitch: 0.06 }, { at: T.ten - 0.1, dur: 1.9, c: [0, 1.42, -0.4], h: 2.6, yaw: -0.03 }, { at: T.self - 0.25, dur: 1.0, c: [0.88, 1.78, -0.6], h: 1.25, yaw: -0.2, pitch: 0.05 }, { at: T.least - 0.1, dur: 0.9, c: [0, 1.98, -0.6], h: 2.6, yaw: 0.05, pitch: 0.02 }]);
  const day = pop(t, T.least + 0.45), op = (i: number) => { const j = ORDER.indexOf(i); return j < 0 ? 0 : pop(t, lerp(T.ten + 0.1, T.nine + 0.1, j / 8)); };
  return (
    <>
      <Studio view={cam} at={[0, 1.2, -0.4]} area={2.6} floor={false} bg="#8A5530" ambient={0.86} light={2.3} keyColor="#FFE2B8" keyDir={[-1.5, 4.5, 5]} shade={0.75}>
        <Built g={saunaGeo()} />
        {SEATS.map((p, i) => { const k = op(i), hop = 0.02 * Math.max(0, Math.sin(t * 6.5 + i * 1.3)) * k, look = i === 9;
          return (
            <group key={i} position={[p[0], p[1] + hop, p[2]]} rotation={[0, look ? -0.35 * smooth((t - T.self) / 0.4) : 0.06 * Math.sin(i * 5), 0]}>
              <Built g={batherGeo(i, look)} />
              <group position={[0, 1.31, -0.18]} rotation={[-1.75 * k, 0, 0]} scale={1.02}><Built g={flipGeo(BATH[i].hair)} mat={painted(0.8)} /></group>
              {k > 0.1 ? <Mini at={[0, 1.32, 0]} s={0.36 * k} roll={0.12 * Math.sin(t * 6.5 + i)} yaw={0.3 * Math.sin(i * 3)} /> : null}
            </group>
          ); })}
        <Rise t={t} at={[0, 1.7, 0.1]} n={7} h={1.0} w={1.3} s={0.17} k={smooth((t - T.nine) / 0.4) * (1 - smooth((t - T.self + 0.3) / 0.3))} />
        {DAYS.map((d, i) => { const hit = i === 3 ? day : 0; return <group key={d} position={[-0.96 + i * 0.32, 2.72 + 0.03 * hit, -1.36]} rotation={[0, 0, hit ? 0.04 * Math.sin(t * 7) : 0]} scale={1 + 0.16 * hit}><RBox at={[0, 0, 0]} size={[0.29, 0.34, 0.05]} r={0.02} mat={clay(hit > 0.3 ? "#FFD43B" : "#EED3A2")} /><Words h={0.105} at={[0, hit > 0.3 ? -0.115 : 0, 0.028]} max={0.275}>{d}</Words>{hit > 0.05 ? <Mini at={[0.01, -0.05, 0.05]} s={0.2 * hit} /> : null}</group>; })}
        <Soft pts={vapour(t, 16, "sau", [0, 0.6, 0.6], [3.4, 0.6, 0.4], 1.9, 0.4, 0.42, 0.3)} color="#FFF3E0" />
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.ten + 0.2, T.least - 0.1)} size={66} bg="#FFD43B">մոտ 10-ից 9 · 89,2%</Tag>
      <Tag x={540} y={236} on={pop(t, T.least)} size={52}>գոնե շաբաթը մեկ անգամ</Tag>
    </>
  );
};

// ================================================================ the gap: a silent library; two bridges of piano keys
const bookGeo = () => build("ew-books", () => {
  const o: Part[] = [{ g: BX(5.2, 3.8, 0.06), c: "#5B3E2C", at: [0, 1.9, -0.17] }];
  for (let r = 0; r < 7; r++) { const y = 0.1 + r * 0.52; o.push({ g: BX(5.2, 0.05, 0.34, 0.008), c: "#A57A55", at: [0, y, 0] }); let x = -2.5; for (let i = 0; x < 2.45; i++) { const w = 0.055 + 0.05 * random(`ebw${r}${i}`), h = 0.28 + 0.14 * random(`ebh${r}${i}`); if (random(`ebg${r}${i}`) > 0.07) o.push({ g: BX(Math.round(w * 100) / 100, Math.round(h * 50) / 50, 0.22, 0.008), c: ["#C97B5E", "#7E9BB5", "#D9B66A", "#8FA98B", "#B9677A", "#E8D9BC", "#5F7793"][Math.floor(random(`ebc${r}${i}`) * 7)], at: [x + w / 2, y + 0.025 + h / 2, 0.02] }); x += w + 0.007; } }
  for (const x of [-1.3, 1.3]) o.push({ g: BX(0.08, 3.8, 0.4, 0.01), c: "#8A6142", at: [x, 1.9, 0.0] });
  o.push({ g: BX(7, 0.1, 14.9), c: "#B98F68", at: [0, -0.05, 6.55] });
  return o;
});
const Dj: React.FC<{ t: number; at?: V3; s?: number; pose?: BrainPose }> = ({ t, at = [0, 0, -0.03], s = 0.36, pose }) => (
  <BrainToy at={at} scale={s} pose={pose ?? { hop: 0.05 * Math.abs(Math.sin(t * 6.5)), roll: 0.08 * Math.sin(t * 6.5), arms: [[-0.5, 0.28 + 0.12 * Math.sin(t * 6.5), 0.2], [0.42, -0.18 + 0.1 * Math.sin(t * 13), 0.36]], face: { smile: 1, open: 0.4 * Math.abs(Math.sin(t * 6.5)), brow: 0.5 } }}>
    <mesh position={[0, 0.03, 0]} geometry={once("ew-bband", () => new THREE.TorusGeometry(0.46, 0.035, 12, 48, Math.PI))} material={gloss(GEAR)} castShadow />{[-1, 1].map((q) => <Ball key={q} at={[q * 0.455, 0.03, 0.02]} r={[0.07, 0.12, 0.12]} mat={gloss(GEAR)} />)}
  </BrainToy>
);
const Library: React.FC<ShotP> = ({ t, T }) => {
  const open = pop(t, T.play - 0.15), cam = shotAt(t, [{ at: 0, c: [0, 1.38, 0], h: 1.05, yaw: 0.3, pitch: 0.12 }, { at: T.gap.start, dur: 1.1, c: [0, 1.4, 0], h: 1.15, yaw: 0.18 }, { at: T.play - 0.1, dur: 0.9, c: [0, 1.52, 0], h: 1.2, yaw: 0.05, pitch: 0.16 }, { at: T.mute + 0.15, dur: 1.5, c: [0.12, 1.42, -0.2], h: 1.9, yaw: -0.16, pitch: 0.1 }]);
  const pose: ToyPose = { hip: -0.335, lean: 0.1, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [-0.2, 0.95, 0.38], pole: [-1, -0.6, -0.2] }, { to: [0.2, 0.95, 0.38], pole: [1, -0.6, -0.2] }], head: { pitch: 0.14, roll: 0.03 * Math.sin(t * 6.5) * open }, face: { smile: 0.15 + 0.5 * open, brow: 0.2 } };
  return (
    <>
      <Studio view={cam} at={[0, 1.1, -0.1]} area={2.1} floor={false} bg="#6B4A36" ambient={0.82} shade={0.8} keyColor="#FFEBCB">
        <group position={[0, 0, -1.55]}><Built g={bookGeo()} /></group>
        <RBox at={[0, 0.71, 0.42]} size={[2.3, 0.07, 0.72]} r={0.02} mat={clay("#8A5A3A", { rough: 0.5, coat: 0.3 })} />
        {[[-0.86, "#C97B5E"], [-0.84, "#7E9BB5"], [-0.88, "#D9B66A"]].map(([x, c], i) => <RBox key={i} at={[x as number, 0.775 + 0.06 * i, 0.34]} size={[0.34, 0.055, 0.25]} r={0.01} rot={[0, 0.12 * (i - 1), 0]} mat={clay(c as string)} />)}
        <group position={[0.84, 0.745, 0.3]}><Seg a={[0, 0, 0]} b={[0, 0.36, 0]} r={0.016} mat={metal(GOLD)} /><Lathe at={[0, 0, 0]} name="ew-lampb" pts={[[0, 0.03], [0.05, 0.03], [0.09, 0.01], [0.09, 0], [0, 0]]} mat={metal(GOLD)} /><RBox at={[0, 0.39, 0.02]} size={[0.32, 0.09, 0.14]} r={0.044} mat={gloss("#2E8A67", { emissive: "#7DE0B0", glow: 0.2 })} /></group>
        <pointLight position={[0.8, 1.05, 0.5]} color="#FFD08A" intensity={0.9} distance={2.2} />
        <Guy at={[0, 0.1, -0.12]} look={HERO} pose={pose} eyes={{ pitch: -0.26, yaw: 0.22 * Math.sin(t * 3), open: 0.8 }} hands={[{ i: 0, dir: [0.5, 0.25, 0.8], up: [-0.8, 0.1, 0.5], pose: "open" }, { i: 1, dir: [-0.5, 0.25, 0.8], up: [0.8, 0.1, 0.5], pose: "open" }]} top={{ lid: Math.min(1.04, open), spin: 4 * t, children: <><Dj t={t} at={[0, 0, -0.02]} s={0.34 * Math.min(1, open)} /></> }}>
          {[-1, 1].map((q) => <group key={q} position={[q * 0.115, 0.98, 0.45]} rotation={[-0.62, q * 0.22, 0]}><RBox at={[0, 0, 0]} size={[0.235, 0.32, 0.022]} r={0.006} mat={clay("#B9434F")} /><RBox at={[-q * 0.004, 0.004, 0.016]} size={[0.22, 0.3, 0.02]} r={0.006} mat={clay("#FFFDF4")} /></group>)}
        </Guy>
        <Rise t={t} at={[0, 1.98, 0]} n={6} h={0.62} w={0.55} s={0.15} k={clamp01(open)} />
        <Guy at={[0.74, 0, -0.95]} yaw={-0.4} look={{ top: "#8A6FA8", hair: "#C9C2C6", style: "bun", logo: false }} pose={{ arms: [{ to: [-0.03, 1.35, 0.3], pole: [-1, -0.8, 0.1] }, { to: [0.16, 1.02, 0.24], pole: [1, -0.6, 0] }], head: { pitch: 0.05 }, face: { smile: 0.5, brow: 0.5 } }} eyes={{ yaw: -0.3, open: 0.75 }} hands={[{ i: 0, dir: [0.05, 1, -0.05], up: [-0.25, 0.1, -1], pose: "point" }, { i: 1, dir: [-0.8, 0.1, 0.5], up: [0.3, 0.6, 0.6], pose: "flat" }]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.mute)} size={62}>առանց ձայնի</Tag>
    </>
  );
};
// one song = a bridge of 16 keys along x; keys 5 to 10 are the silence
const KX = (i: number) => -2.25 + i * 0.3, GAP0 = 5, GAP1 = 10, isGap = (i: number) => i >= GAP0 && i <= GAP1;
const Key1: React.FC<{ i: number; y?: number; rot?: V3; c?: string; s?: number; dark?: string }> = ({ i, y = 0, rot, c = "#D9CCFB", s = 1, dark = "#5B35D0" }) => s <= 0.01 ? null : <group position={[KX(i), y, 0]} rotation={rot} scale={s}><RBox at={[0, -0.06, 0]} size={[0.284, 0.12, 0.95]} r={0.025} mat={clay(c, { rough: 0.3, coat: 0.5 })} />{[0, 3, 7, 10, 14].includes(i % 14) ? null : <RBox at={[-0.15, 0.03, -0.17]} size={[0.13, 0.1, 0.56]} r={0.02} mat={gloss(dark)} />}</group>;
const Keys: React.FC<{ z: number; fall: number; t: number; at?: number; fill?: (i: number) => number }> = ({ z, fall, t, at = -9, fill }) => (
  <group position={[0, 0, z]}>
    {[-1, 1].map((q) => <group key={q}><Seg a={[-2.42, -0.16, q * 0.4]} b={[KX(GAP0) - 0.17, -0.16, q * 0.4]} r={0.03} mat={clay("#8A5A3A")} /><Seg a={[KX(GAP1) + 0.17, -0.16, q * 0.4]} b={[2.42, -0.16, q * 0.4]} r={0.03} mat={clay("#8A5A3A")} /></group>)}
    {Array.from({ length: 16 }, (_, i) => {
      const press = -0.055 * Math.exp(-Math.pow((KX(i) - at) / 0.17, 2));
      if (!isGap(i)) return <Key1 key={i} i={i} y={press} />;
      const f = Math.max(0, fall - 0.05 * (i - GAP0)), g = fill?.(i) ?? 0;
      return <React.Fragment key={i}>{f < 1.4 ? <Key1 i={i} y={-5.5 * f * f} rot={[2.2 * f, 0, (i % 2 ? 1 : -1) * 1.8 * f]} /> : null}{g > 0.01 ? <Key1 i={i} y={press - 0.5 * (1 - Math.min(1, g))} s={Math.min(1.06, g)} c={WC} dark={WD} /> : null}</React.Fragment>;
    })}
  </group>
);
const canyonGeo = () => build("ew-canyon", () => {
  const o: Part[] = [{ g: BX(60, 0.1, 80), c: "#A9D07F", at: [0, -4.4, -28] }], C = ["#E2A488", "#D38E74", "#EDB89C", "#C77F68", "#DD9A80", "#EAB195"];
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const w = 6 + 0.25 * random(`cw${q}${i}`), y = -0.42 - i * 0.68; o.push({ g: BX(6.4, 0.7, 7.5, 0.1), c: C[(i + (q > 0 ? 2 : 0)) % 6], at: [q * (2.42 + w / 2 + 0.12 * Math.sin(i * 2)), y, -1] }); }
  for (let i = 0; i < 9; i++) { const x = 0.75 * Math.sin(i * 1.05), z = 3 - i * 5, a = 0.16 * Math.cos(i * 1.05); o.push({ g: BX(3.5, 0.08, 6.2, 0.03), c: "#EBD5A4", at: [x, -4.34, z], rot: [0, a, 0] }, { g: BX(2.5, 0.08, 6.4, 0.03), c: i % 2 ? "#4FB2DC" : "#5CBCE3", at: [x, -4.3, z], rot: [0, a, 0] }); }
  for (let i = 0; i < 26; i++) { const q = i % 2 ? 1 : -1; o.push({ g: SP2(), c: ["#6FA54C", "#5E9447", "#7DB357"][i % 3], at: [q * (2.3 + 1.6 * random(`vb${i}`)), -4.05, 1 - i * 1.5], s: [0.5, 0.55, 0.5] }); }
  for (let i = 0; i < 13; i++) o.push({ g: SP2(), c: ["#93C3A4", "#A6CFB8", "#B7D8CC"][i % 3], at: [-36 + i * 6, -4.4, -46 - 5 * (i % 2)], s: [6.5, 4.6 + 2.6 * random(`hh${i}`), 4] });
  for (const q of [-1, 1]) { o.push({ g: BX(6.2, 0.16, 7.5, 0.06), c: "#8FBF62", at: [q * 5.5, -0.05, -1] }); for (let i = 0; i < 6; i++) o.push({ g: SP2(), c: ["#6FA54C", "#7DB357"][i % 2], at: [q * (3.0 + 2.4 * random(`bu${q}${i}`)), 0.12, -2.4 - 1.7 * random(`bv${q}${i}`)], s: [0.34, 0.3, 0.3] }); }
  for (let i = 0; i < 8; i++) { const q = i % 2 ? 1 : -1, n = Math.floor(i / 2), x = q * (7.6 + 1.1 * n + random(`mx${i}`)), z = -8 - n * 5; for (let j = 0; j < 4; j++) o.push({ g: BX(8 - 0.5 * j, 1.1, 4.4, 0.16), c: hexMix(C[(i + j) % 6], "#CBE7F5", 0.12 + 0.13 * n), at: [x + 0.2 * Math.sin(i + j), -3.6 + j * 1.05, z] }); o.push({ g: BX(6.2, 0.2, 4.3, 0.08), c: hexMix("#8FBF62", "#CBE7F5", 0.12 + 0.13 * n), at: [x, 0.12, z] }); for (let j = 0; j < 4; j++) o.push({ g: SP2(), c: hexMix("#6FA54C", "#CBE7F5", 0.12 + 0.12 * n), at: [x - q * 2.6 + q * j * 0.9, 0.55, z + 1.2], s: [0.55, 0.6, 0.5] }); }
  for (const [x, z] of [[-3.4, -3.4], [-4.3, -2.7], [3.3, -3.5], [4.2, -2.9]]) o.push(stick([x, 0, z], [x, 0.7, z], 0.06, 0.05, "#7A5A44"), { g: SP2(), c: "#6FA54C", at: [x, 1.05, z], s: [0.42, 0.5, 0.42] }, { g: SP2(), c: "#7DB357", at: [x + 0.2, 0.85, z + 0.1], s: [0.28, 0.28, 0.28] });
  return o;
});
const Canyon: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <>
    <Sky c={["#DDF0F8", "#B5DDF3", "#7FBDE8"]} /><Built g={canyonGeo()} />
    {[[-2.6, 1.7, -20, 1.5], [3.4, 2.6, -24, 1.9], [0.2, 3.5, -27, 1.7]].map(([x, y, z, s], i) => <group key={i} position={[x + 0.12 * t * (i % 2 ? 1 : -1) * 0.4, y, z]} scale={s}>{[[0, 0, 0.5], [0.5, -0.08, 0.36], [-0.5, -0.1, 0.34]].map(([a, b, r], j) => <Ball key={j} at={[a, b, 0]} r={[r, r * 0.7, r * 0.7]} mat={clay("#FFFFFF", { rough: 1 })} shadow={false} />)}</group>)}
    {children}
  </>
);
const CSTUD: Omit<StudioProps, "view" | "children"> = { at: [0, 0.2, 0], area: 4.2, floor: false, bg: "#CBE7F5", ambient: 0.85, shade: 0.8, keyDir: [-3, 7, 4.5] };
const HEARTP: [number, number][] = [[0, -0.42], [-0.44, 0.02], [-0.4, 0.32], [-0.18, 0.4], [0, 0.22], [0.18, 0.4], [0.4, 0.32], [0.44, 0.02]];
const Bridges: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-1.6, 0.55, 0.9], h: 2.2, yaw: 0.5, pitch: 0.2 }, { at: T.study - 0.1, dur: 1.4, c: [-0.9, 0.35, 0.5], h: 3.3, yaw: 0.25, pitch: 0.32 }, { at: T.fam, dur: 1.5, c: [-0.45, 0.25, 0], h: 4.2, yaw: -0.22, pitch: 0.42 }, { at: T.sil - 0.2, dur: 1.6, c: [-0.55, 0.15, 0.1], h: 3.7, yaw: -0.05, pitch: 0.4 }]);
  const x = lerp(-2.75, -2.42, smooth((t - T.study) / 1)), fall = Math.max(0, t - T.sil + 0.05), shock = t > T.sil + 0.1;
  return (
    <>
      <Studio view={cam} {...CSTUD}>
        <Canyon t={t}>
          <Keys z={0.95} fall={fall} t={t} /><Keys z={-1.0} fall={fall} t={t} />
          <BrainToy at={[x, 0.03, 0.95]} yaw={0.75} pose={{ hop: 0.05 * Math.abs(Math.sin(t * 6)) * (shock ? 0 : 1), arms: shock ? [[-0.34, 0.22, 0.24], [0.34, 0.22, 0.24]] : [[-0.5, 0.02, 0.2], [0.55, 0.12, 0.2]], face: { smile: shock ? -0.4 : 0.8, open: shock ? 0.6 : 0, brow: shock ? 1 : 0.3, look: [0.8, shock ? -0.6 : 0] } }} />
          <group position={[x + 0.02, 1.36 + 0.03 * Math.sin(t * 5), 0.95]} scale={0.4 * pop(t, T.fam) * (shock ? 0 : 1)}><Puff name="ew-heart" pts={HEARTP} at={[0, 0, -0.07]} depth={0.08} bevel={0.05} mat={gloss("#E8455F")} /></group>
        </Canyon>
      </Studio>
      <Tag p={[0, 0.0, 1.45]} view={cam} dy={70} on={lab(t, T.fam, T.fam2 - 0.4)} size={48} bg="#FFFFFF">ծանոթ երգ</Tag>
      <Tag p={[0, 0.0, -1.45]} view={cam} dy={-62} on={lab(t, T.unf, T.fam2 - 0.4)} size={48} bg="#D9D4E6">անծանոթ երգ</Tag>
      <Tag x={540} y={236} on={pop(t, T.sil)} size={58} bg="#FFD43B">լռություն</Tag>
    </>
  );
};
const EARS: React.FC = () => <>{[-1, 1].map((q) => <Ball key={q} at={[q * 0.215, 0, 0]} r={[0.05, 0.085, 0.085]} mat={gloss("#4A5578")} />)}<mesh geometry={once("ew-hp", () => new THREE.TorusGeometry(0.265, 0.02, 12, 48, Math.PI))} material={gloss("#4A5578")} castShadow /></>;
const Cross: React.FC<ShotP> = ({ t, T }) => {
  const c0 = T.fam2 + 0.2, c1 = T.people + 0.1, x = t < c1 ? lerp(-2.4, KX(GAP0) - 0.42, clamp01((t - c0) / (c1 - c0))) : lerp(KX(GAP0) - 0.42, KX(GAP1) + 0.25, clamp01((t - c1) / (T.cortex - c1 - 0.05)));
  const hop = Math.abs(Math.sin((x / 0.3) * Math.PI)), inGap = x > KX(GAP0) - 0.4 && x < KX(GAP1), g = inGap ? 1 : 0;
  const cam = shotAt(t, [{ at: 0, c: [-1.5, 0.62, 0.9], h: 2.0, yaw: -0.3, pitch: 0.16 }, { at: T.fam2, dur: 2.2, c: [-0.85, 0.52, 0.9], h: 2.25, yaw: -0.05, pitch: 0.22 }, { at: T.people, dur: 2.4, c: [0.15, 0.5, 0.9], h: 2.35, yaw: 0.25, pitch: 0.26 }]);
  return (
    <>
      <Studio view={cam} {...CSTUD} at={[-0.3, 0.2, 0.6]} area={3.4}>
        <Canyon t={t}>
          <Keys z={0.95} fall={9} t={t} at={x} fill={(i) => pop(x, KX(i) - 0.52) } /><Keys z={-1.0} fall={9} t={t} />
          <BrainToy at={[x, 0.02 + 0.13 * hop, 0.95]} yaw={0.5} pose={{ roll: 0.08 * Math.sin((x / 0.3) * Math.PI), arms: g ? [[-0.5, 0.2 + 0.1 * hop, 0.2], [0.5, 0.2 + 0.1 * hop, 0.2]] : [[-0.5, 0.1, 0.15], [0.5, 0.0, 0.2]], face: { eyes: g ? 0 : 1, smile: 1, look: [0.6, -0.4], brow: 0.5 } }} />
          {[0, 1, 2].map((n) => { const u = (((t * 2.2 + n / 3) % 1) + 1) % 1; return g || x > 0 ? null : <Arcs key={n} at={[x - 0.1 + 0.1 * n, 0.25 + 0.6 * u, 1.5]} dir={[0.15 * (n - 1), 1, 0.1]} s={0.26} k={Math.sin(Math.PI * u)} />; })}
          <Rise t={t} at={[x, 1.05, 0.95]} n={5} h={0.7} w={0.4} s={0.2} k={g} />
        </Canyon>
      </Studio>
      <Peep x={815} y={425} w={270} h={270} round on={pop(t, T.people - 0.1)} line="#4A5578" bg="#CFE0EA" view={{ pos: [0.5, 1.72, 2.6], look: [0, 1.62, 0], fov: 14.5 }} at={[0, 1.4, 0]} area={1}>
        <Guy look={{ top: "#E0A84E", hair: "#6B3A2E", style: "bob", logo: false }} pose={{ head: { roll: 0.09 * Math.sin(t * 5), pitch: 0.04 }, face: { smile: 1, open: 0.18 * Math.max(0, Math.sin(t * 5)), brow: 0.6, blush: 0.7 } }} eyes={{ open: 0 }} onHead={<EARS />} />
      </Peep>
      <Tag x={540} y={236} on={pop(t, T.fam2)} size={56} bg="#FFFFFF">ծանոթ երգ</Tag>
    </>
  );
};
// the brain from the side as a clay relief on a screen; k: how bright the hearing area is
const CER: [number, number][] = [[-1.0, 0.1], [-1.02, 0.45], [-0.75, 0.85], [-0.25, 1.05], [0.3, 1.02], [0.75, 0.78], [1.0, 0.4], [0.98, 0.05], [0.7, -0.1], [0.2, -0.05], [-0.4, -0.12], [-0.8, -0.1]];
const TEM: [number, number][] = [[-0.55, -0.14], [-0.3, 0.04], [0.1, 0.07], [0.5, 0.02], [0.74, -0.15], [0.62, -0.37], [0.25, -0.43], [-0.2, -0.41], [-0.5, -0.32]];
const CBL: [number, number][] = [[-0.95, -0.18], [-0.98, -0.42], [-0.7, -0.62], [-0.38, -0.52], [-0.35, -0.28], [-0.6, -0.14]];
const STM: [number, number][] = [[-0.3, -0.4], [-0.02, -0.42], [-0.1, -0.7], [-0.15, -1.02], [-0.36, -1.02], [-0.38, -0.7]];
const FOLD: V3[][] = [[[-0.8, 0.2, 0], [-0.6, 0.35, 0], [-0.68, 0.55, 0], [-0.5, 0.66, 0]], [[-0.4, 0.92, 0], [-0.3, 0.7, 0], [-0.42, 0.45, 0], [-0.25, 0.22, 0]], [[-0.05, 0.96, 0], [0.05, 0.72, 0], [-0.05, 0.48, 0], [0.08, 0.24, 0]], [[0.3, 0.9, 0], [0.32, 0.66, 0], [0.5, 0.5, 0], [0.4, 0.26, 0]], [[0.62, 0.72, 0], [0.7, 0.5, 0], [0.84, 0.36, 0]], [[-0.3, -0.2, 0.06], [0.1, -0.24, 0.06], [0.5, -0.2, 0.06]]];
const SideBrain: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const g = r10(k * (0.85 + 0.15 * Math.sin(t * 6)));
  return (
    <group>
      <Puff name="ew-stm" pts={STM} at={[0, 0, 0]} depth={0.03} bevel={0.05} mat={clay("#E7B0A6")} /><Puff name="ew-cbl" pts={CBL} at={[0, 0, 0]} depth={0.05} bevel={0.08} mat={clay("#DE8AA2")} /><Puff name="ew-cer" pts={CER} at={[0, 0, 0]} depth={0.06} bevel={0.1} mat={clay("#F3A3BC")} /><Puff name="ew-tem" pts={TEM} at={[0, 0, 0.06]} depth={0.06} bevel={0.1} mat={clay("#EE93B0")} />
      {FOLD.map((q, i) => <Tube key={i} name={`ew-fold${i}`} pts={q.map(([x, y, z]) => [x, y, 0.262 + z] as V3)} r={0.017} mat={clay("#CF6E90")} shadow={false} />)}
      <Ball at={[-0.02, 0.0, 0.3]} r={[0.27, 0.105, 0.055]} rot={[0, 0, 0.05]} mat={clay(hexMix("#D9A9B6", WC, g), { emissive: WC, glow: r10(g * 0.9), rough: 0.4 })} />
      {k > 0.5 ? <Soft pts={[{ p: [-0.02, 0, 0.42], r: 0.55 + 0.05 * Math.sin(t * 6), a: 0.5 * k }]} color={WC} /> : null}
    </group>
  );
};
const ctrlGeo = () => build("ew-ctrl", () => {
  const o: Part[] = [{ g: BX(9, 5, 0.1), c: "#4B5F86", at: [0, 2.5, -1.3] }, { g: BX(9, 0.1, 16), c: "#8E9BB5", at: [0, -0.05, 6] }, { g: BX(3.6, 0.08, 0.6, 0.02), c: "#DCE3EE", at: [0, 0.8, -0.4] }, { g: BX(3.4, 0.76, 0.5, 0.02), c: "#6A7CA2", at: [0, 0.38, -0.42] }];
  for (let i = 0; i < 12; i++) o.push({ g: BX(0.03, 5, 0.01), c: "#43567C", at: [-4 + i * 0.73, 2.5, -1.245] });
  for (const x of [-0.95, 0.95]) o.push({ g: BX(1.42, 1.5, 0.08, 0.05), c: "#2B3148", at: [x, 1.86, -1.12] }, { g: BX(1.28, 1.36, 0.08, 0.03), c: "#1A2036", at: [x, 1.86, -1.09] });
  for (let i = 0; i < 14; i++) o.push({ g: BX(0.09, 0.03, 0.09, 0.01), c: ["#F2B45C", "#E8604E", "#7FC4B4", "#DCE3EE"][i % 4], at: [-1.4 + 0.21 * i, 0.85, -0.3] });
  return o;
});
const Scan: React.FC<ShotP> = ({ t, T }) => {
  const k1 = lerp(0.35, 1, smooth((t - T.aud) / 0.8)), cam = shotAt(t, [{ at: 0, c: [-0.6, 1.8, -0.6], h: 1.8, yaw: 0.25, pitch: 0.05 }, { at: T.cortex - 0.1, dur: 1.4, c: [-0.55, 1.82, -0.7], h: 1.9, yaw: 0.05 }, { at: T.aud + 0.35, dur: 1.0, c: [0, 1.56, -0.7], h: 2.8, yaw: -0.08 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.4, -0.5]} area={2.4} floor={false} bg="#4B5F86" ambient={0.85} shade={0.8}>
        <Built g={ctrlGeo()} />
        <group position={[-0.95, 1.86, -1.04]} scale={0.56}><SideBrain k={k1} t={t} /></group><group position={[0.95, 1.86, -1.04]} scale={0.56}><SideBrain k={0.3} t={t} /></group>
        <Guy at={[0.12, 0, 0.0]} yaw={-2.55} look={{ top: "#FFFFFF", sleeve: "#FFFFFF", legs: "#3B4A6B", hair: "#2C2430", style: "short", logo: false }} pose={{ arms: [{ swing: 0.1, bend: 0.4 }, { to: [0.36, 1.52 + 0.03 * Math.sin(t * 5), 0.3], pole: [1, -0.6, 0] }], head: { yaw: 0.1, pitch: -0.1 }, face: { smile: 0.7 } }} hands={[null, { i: 1, dir: [0.5, 0.5, 0.8], up: [0, 1, -0.4], pose: "point" }]}><CoatSkirt /></Guy>
        <BrainToy at={[-1.15, 0.84, -0.42]} scale={0.5} yaw={0.35} pose={{ hop: 0.05 * Math.abs(Math.sin(t * 6.5)) * smooth((t - T.more) / 0.3), arms: [[-0.5, 0.05, 0.2], [0.42, 0.42, 0.12]], face: { smile: 1, open: t > T.more ? 0.4 : 0, look: [0.6, 1], brow: 0.8 } }} />
      </Studio>
      <Tag p={[-0.95, 2.68, -1.0]} view={cam} on={pop(t, T.cortex)} size={46}>ծանոթ</Tag><Tag p={[0.95, 2.68, -1.0]} view={cam} on={pop(t, T.more - 0.25)} size={46} bg="#D9D4E6">անծանոթ</Tag>
      <Tag x={540} y={236} on={pop(t, T.aud - 0.05)} size={56} bg="#DDF3A8">լսողական կեղև</Tag>
      <Tag x={885} y={1072} on={pop(t, T.cortex)} size={34}>սխեմա</Tag>
    </>
  );
};
const Edge: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.none + 0.1) / 0.4), x = KX(GAP0) - 0.5, tilt = 0.07 * Math.sin(t * 5) * (1 - k), roll = t - T.unf2;
  const cam = shotAt(t, [{ at: 0, c: [-0.75, 0.5, -1.0], h: 1.9, yaw: 0.42, pitch: 0.14 }, { at: T.unf2 - 0.1, dur: 2.0, c: [-0.15, 0.4, -1.0], h: 2.4, yaw: 0.12, pitch: 0.24 }]);
  return (
    <>
      <Studio view={cam} {...CSTUD} at={[-0.2, 0.2, -0.8]} area={3.4}>
        <Canyon t={t}>
          <Keys z={-1.0} fall={9} t={t} at={x} />
          <BrainToy at={[x, 0.0, -0.95]} yaw={0.45} pose={{ roll: tilt, arms: k > 0.4 ? [[-0.6, 0.12, 0.2], [0.6, 0.12, 0.2]] : [[-0.5, 0.0, 0.15], [0.44, 0.2, 0.12]], face: { smile: -0.6 + 0.2 * k, brow: 0.9, worry: 1, look: k > 0.5 ? [0.2, 0.3] : [0.8, -1] } }} />
          <group position={[Math.max(0.8, 1.75 - 0.6 * roll), 0.22 + 0.1 * Math.abs(Math.sin(t * 5)) - 4 * Math.max(0, roll - 1.55) ** 2, -1.0]} rotation={[0, 0, roll * 4]} scale={0.21}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} rotation={[i * 0.9, i * 1.3, 0]} material={clay("#C9A15E", { rough: 1 })} castShadow><torusGeometry args={[0.8 + 0.08 * (i % 3), 0.05, 6, 28]} /></mesh>)}</group>
        </Canyon>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.unf2)} size={56} bg="#D9D4E6">անծանոթ երգ</Tag>
    </>
  );
};

// ================================================================ the chorus: a song as a toy train on a table
const TY = 0.74, PITCHX = 0.4, KIND = [0, 1, 2, 1, 2, 1, 2]; // 0 the engine, 1 a verse, 2 a chorus
const wheel = (x: number, z: number): Part[] => [{ g: CY(0.034, 0.022, 20), c: "#4A4458", at: [x, 0.034, z], rot: [Math.PI / 2, 0, 0] }, { g: CY(0.014, 0.026, 12), c: "#F4E7D3", at: [x, 0.034, z], rot: [Math.PI / 2, 0, 0] }];
const carGeoT = (k: number) => build(`ew-car${k}`, () => {
  const ws = [-0.1, 0.1].flatMap((x) => [-0.085, 0.085].flatMap((z) => wheel(x, z))), hook: Part = { g: BX(0.09, 0.014, 0.02), c: "#4A4458", at: [-0.19, 0.06, 0] };
  if (k === 0) return [...ws, { g: BX(0.32, 0.05, 0.17, 0.015), c: "#4B2FA8", at: [0, 0.075, 0] }, { g: CY(0.07, 0.2, 24), c: "#6B3FF2", at: [0.05, 0.16, 0], rot: [0, 0, Math.PI / 2] }, { g: BX(0.12, 0.2, 0.17, 0.02), c: "#6B3FF2", at: [-0.1, 0.18, 0] }, { g: BX(0.15, 0.03, 0.2, 0.012), c: "#F2C230", at: [-0.1, 0.29, 0] }, { g: CY(0.02, 0.09, 14, 0.034), c: "#4B2FA8", at: [0.1, 0.26, 0] }, { g: SP2(), c: "#F2C230", at: [0.16, 0.16, 0], s: [0.02, 0.045, 0.045] }, { g: BX(0.07, 0.07, 0.175), c: "#CFE8F3", at: [-0.1, 0.22, 0] }, hook];
  const b = k === 2 ? WC : LAV, d = k === 2 ? WD : "#B4A2E6";
  return [...ws, { g: BX(0.34, 0.04, 0.17, 0.012), c: d, at: [0, 0.075, 0] }, { g: BX(0.32, 0.15, 0.165, 0.02), c: b, at: [0, 0.165, 0] }, { g: BX(0.35, 0.03, 0.19, 0.012), c: d, at: [0, 0.25, 0] }, ...(k === 2 ? [] : [-0.09, 0, 0.09].map((x): Part => ({ g: BX(0.06, 0.06, 0.17), c: "#F6F1FF", at: [x, 0.18, 0] }))), hook];
});
const CarT: React.FC<{ at: V3; k: number; yaw?: number; s?: number; children?: React.ReactNode }> = ({ at, k, yaw = 0, s = 1, children }) => <group position={at} rotation={[0, yaw, 0]} scale={s}><Built g={carGeoT(k)} mat={painted(0.35, { coat: 0.5 })} />{k === 2 ? [-1, 1].map((q) => <group key={q} position={[-0.005, 0.166, q * 0.088]} rotation={[0, q > 0 ? 0 : Math.PI, 0]}><Built g={noteGeo(1, "#FFFFFF")} mat={painted(0.4)} scale={0.17} /></group>) : null}{children}</group>;
const playGeo = () => build("ew-play", () => {
  const o: Part[] = [{ g: BX(9, 5, 0.1), c: "#F3C98F", at: [0, 2.5, -1.7] }, { g: BX(9, 0.1, 16), c: "#C99A6A", at: [0, -0.05, 6] }];
  for (let i = 0; i < 70; i++) { const x = -3.3 + (i % 14) * 0.5 + (Math.floor(i / 14) % 2) * 0.25; o.push({ g: SP2(), c: "#F8DDB2", at: [x, 0.8 + Math.floor(i / 14) * 0.55, -1.645], s: [0.05, 0.05, 0.01] }); }
  o.push({ g: BX(1.0, 1.1, 0.04), c: "#BFE3F6", at: [1.0, 1.95, -1.64] }, { g: SP2(), c: "#8CC26B", at: [0.8, 1.45, -1.63], s: [0.5, 0.3, 0.02] }, { g: SP2(), c: "#7DB35C", at: [1.25, 1.42, -1.625], s: [0.4, 0.28, 0.02] });
  for (const [x, y, w, h] of [[0, 0.58, 1.16, 0.08], [0, -0.58, 1.24, 0.1], [-0.54, 0, 0.08, 1.16], [0.54, 0, 0.08, 1.16], [0, 0, 0.05, 1.1], [0, 0.1, 1.0, 0.05]]) o.push({ g: BX(w, h, 0.08, 0.015), c: "#FFFFFF", at: [1.0 + x, 1.95 + y, -1.6] });
  o.push({ g: BX(1.3, 0.05, 0.3, 0.01), c: "#FFFFFF", at: [-1.0, 1.75, -1.5] });
  [["#E8604E", 0.2], ["#5B8DEF", 0.2], ["#F2C230", 0.2]].forEach(([c, s], i) => o.push({ g: BX(s as number, s as number, s as number, 0.02), c: c as string, at: [-1.45 + i * 0.22 - (i === 2 ? 0.33 : 0), 1.88 + (i === 2 ? 0.2 : 0), -1.5] }));
  o.push({ g: SP2(), c: "#E8604E", at: [-0.62, 1.9, -1.48], s: [0.13, 0.13, 0.13] }, { g: SP2(), c: "#C98A54", at: [-0.92, 1.9, -1.48], s: [0.1, 0.12, 0.09] }, { g: SP2(), c: "#C98A54", at: [-0.92, 2.06, -1.46], s: [0.085, 0.08, 0.08] }, { g: SP2(), c: "#C98A54", at: [-0.99, 2.13, -1.46], s: [0.03, 0.03, 0.02] }, { g: SP2(), c: "#C98A54", at: [-0.85, 2.13, -1.46], s: [0.03, 0.03, 0.02] });
  o.push({ g: BX(3.9, 0.07, 1.0, 0.03), c: "#FBF3E4", at: [0, TY - 0.055, 0.2] }, { g: BX(0.1, 0.7, 0.8), c: "#D9C3A0", at: [-1.75, 0.34, 0.2] }, { g: BX(0.1, 0.7, 0.8), c: "#D9C3A0", at: [1.75, 0.34, 0.2] }, { g: BX(3.7, 0.012, 0.86, 0.004), c: "#8CC26B", at: [0, TY - 0.017, 0.2] });
  for (const z of [0.27, 0.41]) o.push({ g: BX(3.7, 0.014, 0.014), c: "#8E95A3", at: [0, TY + 0.004, z] }); for (let i = 0; i < 37; i++) o.push({ g: BX(0.045, 0.012, 0.24), c: "#9A6A42", at: [-1.8 + i * 0.1, TY - 0.008, 0.34] });
  for (const [x, z] of [[-1.55, -0.05], [-1.2, 0.0], [1.5, -0.08], [1.15, 0.02]]) o.push({ g: CY(0.014, 0.08, 8), c: "#8A5A3A", at: [x, TY + 0.03, z] }, { g: SP2(), c: "#5FA04A", at: [x, TY + 0.13, z], s: [0.07, 0.09, 0.07] });
  return o;
});
const PSTUD: Omit<StudioProps, "view" | "children"> = { at: [0, 0.9, 0], area: 2.4, floor: false, bg: "#F3C98F", ambient: 0.84, shade: 0.8 };
const Puffs: React.FC<{ t: number; at: V3; k?: number }> = ({ t, at, k = 1 }) => <Swarm shadow={false} mat={clay("#FFFFFF", { rough: 1 })} pts={Array.from({ length: 6 }, (_, i) => { const u = (((t * 0.9 + i / 6) % 1) + 1) % 1; return { p: [at[0] - 0.22 * u, at[1] + 0.26 * u, at[2]] as V3, r: k * (0.018 + 0.05 * u) * (1 - 0.6 * u) }; })} />;
// a boy at the toy table, his arms on it: glad 0..1; looks at a point
const Watcher: React.FC<{ x?: number; at: V3; glad: number; t: number }> = ({ x = 0, at, glad, t }) => {
  const HP: V3 = [x, 0, -0.42], pose: ToyPose = { hip: -0.3, lean: 0.2, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [-0.24, 0.82, 0.48], pole: [-1, -0.2, 0] }, { to: [0.24, 0.82, 0.48], pole: [1, -0.2, 0] }], head: { pitch: 0.02 - 0.12 * glad, roll: 0.03 * Math.sin(t * 2), yaw: 0.35 * Math.max(-1, Math.min(1, at[0] - x)) }, face: { smile: 0.4 + 0.6 * glad, open: 0.5 * Math.max(0, glad - 0.5), brow: 0.8 * glad, blush: 0.5 + 0.5 * glad } };
  return <Guy at={HP} look={HERO} pose={pose} eyes={aimEyes(headOf(HP, 0, pose), at)} hands={[{ i: 0, dir: [0.6, -0.1, 0.8], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.6, -0.1, 0.8], up: [0, 1, 0], pose: "flat" }]} />;
};
const Train: React.FC<ShotP> = ({ t, T }) => {
  const roll = smooth((t - T.chorus.start) / 2.2), x0 = lerp(0.4, 1.28, roll) + 3.2 * smooth((t - T.short - 0.55) / 2.0), take = smooth((t - T.short) / 0.55), up = smooth((t - T.short - 0.5) / 0.4), P = 2, cx = 1.28 - P * PITCHX, no = clamp01((t - T.whole + 0.1) / 0.2) * clamp01((T.short - 0.05 - t) / 0.2);
  const cam = shotAt(t, [{ at: 0, c: [0.55, 1.05, 0.3], h: 1.5, yaw: -0.5, pitch: 0.12 }, { at: T.chorus.start, dur: 1.9, c: [0.02, 1.06, 0.1], h: 1.95, yaw: -0.12, pitch: 0.15 }, { at: T.short - 0.1, dur: 1.1, c: [cx - 0.02, 1.04, 0.5], h: 1.08, yaw: 0.12, pitch: 0.16 }, { at: T.often, dur: 1.3, c: [cx, 1.07, 0.55], h: 0.94, yaw: -0.1 }]);
  const wx = lerp(-0.12, cx, up), wy = TY + lerp(0, 0.265, up) + 0.18 * Math.sin(Math.PI * up);
  return (
    <>
      <Studio view={cam} {...PSTUD}>
        <Built g={playGeo()} />
        <Watcher x={-0.72} at={[wx, wy + 0.25, 0.58]} glad={0.35 + 0.65 * take} t={t} />
        {KIND.map((k, i) => i === P ? null : <CarT key={i} at={[x0 - i * PITCHX, TY + 0.01, 0.34]} k={k} />)}
        <Puffs t={t} at={[x0 + 0.1, TY + 0.34, 0.34]} />
        <CarT at={[lerp(x0, 1.28, clamp01(take * 50)) - P * PITCHX, TY + 0.01 * (1 - take) + 0.1 * Math.sin(Math.PI * take), 0.34 + 0.24 * take]} k={2} />
        <Worm t={t} at={[wx, wy, 0.58]} s={0.42} dance={up >= 1 ? 1.2 : 0.3} sing={up >= 1 ? 1 : 0} eyes={1} look={[no ? 0 : 0.6, up >= 1 ? 0 : 0.5]} smile={no > 0.3 ? -0.5 : 0.8} brow={no > 0.3 ? -0.6 : 0.3} roll={0} face={0.45 * no * Math.sin(t * 13)} hands={take > 0.05 && up < 0.5 ? [[-0.42, 0.62, 0.0], [-0.3, 0.44, 0.1]] : no > 0.2 ? [[-0.42, 0.62, 0.12], [0.42, 0.62, 0.12]] : [[-0.36, 0.74, 0.1], [0.3, 0.7, 0.2]]} wear="phones bow" />
        {up >= 1 ? <Orbit t={t} at={[cx, TY + 0.55, 0.58]} r={0.25} n={4} s={0.12} /> : null}
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.whole - 0.1, T.short - 0.15)} size={54}>ամբողջ երգը</Tag>
      <Tag x={540} y={236} on={lab(t, T.short, T.chW - 0.1)} size={54}>մի կարճ կտոր</Tag>
      <Tag x={540} y={236} on={pop(t, T.chW - 0.05)} size={66} bg="#DDF3A8">կրկներգ</Tag>
    </>
  );
};
const Passing: React.FC<ShotP> = ({ t, T }) => {
  // three choruses pass right under the nose at three moments
  const hits = [T.times3 + 0.45, T.times3 + 1.2, T.times3 + 1.95], v = (2 * PITCHX) / 0.75, x0 = 2 * PITCHX + (t - hits[0]) * v, idx = [2, 4, 6];
  const n = hits.filter((a) => t >= a - 0.12).length, happy = Math.max(...hits.map((a) => bump(t, a - 0.2, 0.5))), near = x0 - PITCHX * (idx[Math.min(2, Math.max(0, n - 1))]), HP: V3 = [0, 0, -0.42];
  const pose: ToyPose = { hip: -0.3, lean: 0.2, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: [-0.24, 0.82, 0.48], pole: [-1, -0.2, 0] }, { to: [0.24, 0.82, 0.48], pole: [1, -0.2, 0] }], head: { pitch: 0.02 - 0.12 * happy, yaw: 0.12 * Math.max(-1, Math.min(1, near * 2)) }, face: { smile: 0.4 + 0.6 * happy, open: 0.5 * happy, brow: 0.8 * happy, blush: 0.5 + 0.5 * happy } };
  const m = headOf(HP, 0, pose), cam = shotAt(t, [{ at: 0, c: [0, 1.18, 0], h: 1.34, yaw: -0.3, pitch: 0.13 }, { at: T.times3 - 0.1, dur: 2.6, c: [0, 1.17, 0], h: 1.18, yaw: 0.1 }]);
  return (
    <>
      <Studio view={cam} {...PSTUD}>
        <Built g={playGeo()} />
        <Guy at={HP} look={HERO} pose={pose} eyes={aimEyes(m, [near, TY + 0.2, 0.34])} hands={[{ i: 0, dir: [0.6, -0.1, 0.8], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.6, -0.1, 0.8], up: [0, 1, 0], pose: "flat" }]} />
        {KIND.map((k, i) => { const j = idx.indexOf(i), b = j >= 0 ? bump(t, hits[j] - 0.12, 0.45) : 0; return <CarT key={i} at={[x0 - i * PITCHX, TY + 0.01 + 0.09 * b, 0.34]} k={k} s={1 + 0.18 * b} />; })}
        <Puffs t={t} at={[x0 + 0.1, TY + 0.34, 0.34]} />
      </Studio>
      {[1, 2, 3].map((q) => <Tag key={q} x={540 + (q - 2) * 190} y={400 - 14 * bump(t, hits[q - 1] - 0.1, 0.4)} on={pop(t, hits[q - 1] - 0.12)} size={70} bg={WC}>{q}</Tag>)}
      <Tag x={540} y={236} on={pop(t, T.times3)} size={62} bg="#DDF3A8">կրկներգ</Tag>
    </>
  );
};
const Cap: React.FC<{ s?: number }> = ({ s = 1 }) => <group scale={s}><Lathe at={[0, 0, 0]} name="ew-kepi" pts={[[0.2, 0], [0.2, 0.09], [0.26, 0.17], [0.22, 0.21], [0, 0.22]]} mat={clay("#2F4A8A", { rough: 0.7 })} /><mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} material={gloss("#D7263D")}><torusGeometry args={[0.2, 0.022, 10, 44]} /></mesh><Ball at={[0, 0.0, 0.17]} r={[0.15, 0.018, 0.1]} mat={gloss("#221E2B")} /><Ball at={[0, 0.11, 0.225]} r={[0.03, 0.03, 0.015]} mat={metal(GOLD)} /></group>;
const MemoryB: React.FC<ShotP> = ({ t, T }) => {
  const hug = smooth((t - T.mem) / 0.5), med = pop(t, T.best - 0.05), cam = shotAt(t, [{ at: 0, c: [0, 1.1, 0.3], h: 1.15, yaw: 0.35, pitch: 0.12 }, { at: T.mem - 0.1, dur: 2.4, c: [0, 1.12, 0.3], h: 0.98, yaw: 0.02 }]);
  return (
    <>
      <Studio view={cam} {...PSTUD}>
        <Built g={playGeo()} />
        {[-1, 1].map((q) => <CarT key={q} at={[q * 0.62, TY + 0.01, 0.34]} k={1} />)}
        <BrainToy at={[0, TY - 0.01, 0.14]} scale={0.68} pose={{ roll: 0.07 * Math.sin(t * 3.2), arms: [[lerp(-0.55, -0.3, hug), lerp(0.1, -0.22, hug), 0.46], [lerp(0.55, 0.3, hug), lerp(0.1, -0.22, hug), 0.46]], face: { eyes: hug > 0.6 ? 0 : 1, smile: 1, brow: 0.5 } }}><group position={[0, 0.3, 0.02]} rotation={[0, 0, 0.1]}><Cap s={1.25} /></group></BrainToy>
        <CarT at={[0, TY + 0.01 + 0.012 * Math.abs(Math.sin(t * 3.2)), 0.46]} k={2} s={0.95} />
        {med > 0.02 ? <group position={[0.0, TY + 0.11, 0.555]} scale={0.85 * med} rotation={[0, 0, 0.08 * Math.sin(t * 5)]}>{[-1, 1].map((q) => <RBox key={q} at={[q * 0.022, -0.055, 0]} size={[0.032, 0.09, 0.006]} r={0.002} rot={[0, 0, q * 0.25]} mat={clay("#D7263D")} />)}<mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#FFC83D")} castShadow><cylinderGeometry args={[0.055, 0.055, 0.016, 36]} /></mesh><Words h={0.075} at={[0, 0.002, 0.0095]}>1</Words></group> : null}
        <Rise t={t} at={[0, TY + 0.75, 0.2]} n={5} h={0.35} w={0.4} s={0.1} k={hug} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.mem + 0.1)} size={58} bg="#FAD3E0">հիշողություն</Tag>
    </>
  );
};
const railRing = () => build("ew-ring", () => {
  const o: Part[] = [];
  for (const r of [0.39, 0.45]) o.push({ g: once(`ew-rr${r}`, () => new THREE.TorusGeometry(r, 0.007, 8, 80)), c: "#8E95A3", at: [0, 0.007, 0], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2; o.push({ g: BX(0.105, 0.012, 0.026, 0.004), c: "#9A6A42", at: [0.42 * Math.sin(a), -0.006, 0.42 * Math.cos(a)], rot: [0, a - Math.PI / 2, 0] }); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.5; o.push(stick([0.17 * Math.sin(a), -0.02, 0.17 * Math.cos(a)], [0.42 * Math.sin(a), -0.015, 0.42 * Math.cos(a)], 0.009, 0.009, "#7A4B2C")); }
  return o;
});
const Looping: React.FC<ShotP> = ({ t, T }) => {
  // the car rolls to the signal («վերջ»), everybody breathes out, then the brain turns the sign and it starts all over
  const STOP = 0.62, stop = T.ends + 0.78, go = T.brainR + 0.55, w = 5.4, ang = t < stop ? STOP - 2.6 * Math.pow(Math.max(0, stop - t), 1.35) * 1.7 : t < go ? STOP : STOP + 0.5 * w * Math.pow(Math.min(0.6, t - go), 2) / 0.6 + w * Math.max(0, t - go - 0.6);
  const rel = smooth((t - stop + 0.1) / 0.3) * (1 - smooth((t - go) / 0.3)), sign = smooth((t - T.brainR - 0.1) / 0.35), doom = smooth((t - go) / 0.35), HP: V3 = [0, 0, 0];
  const pose: ToyPose = { arms: [{ to: [-0.24, 1.0, 0.26], pole: [-1, -0.5, 0] }, { to: [0.24, 1.0, 0.26], pole: [1, -0.5, 0] }], head: { roll: 0.05 * Math.sin(ang) * doom, pitch: 0.03 }, face: { smile: rel > 0.5 ? 0.9 : -0.7, open: rel > 0.4 ? 0.0 : 0, brow: rel > 0.5 ? 0.3 : doom > 0.3 ? 0.9 : 0, worry: doom > 0.3 ? 1 : 0.4, blush: 0.5 } };
  const m = headOf(HP, 0, pose), hc = new THREE.Vector3(0.42 * Math.sin(ang), 0.25, 0.42 * Math.cos(ang)).applyMatrix4(m), behind = Math.cos(ang) < -0.2;
  const e = behind ? { yaw: Math.sin(ang) > 0 ? 0.6 : -0.6, pitch: 0.3 } : aimEyes(m, [hc.x, hc.y, hc.z]), cam = shotAt(t, [{ at: 0, c: [0, 1.72, 0], h: 1.38, yaw: 0.18, pitch: 0.2 }, { at: T.ends - 0.1, dur: 1.6, c: [0.02, 1.73, 0], h: 1.24, yaw: 0.0, pitch: 0.17 }, { at: go, dur: 1.4, c: [0, 1.72, 0], h: 1.32, yaw: -0.12, pitch: 0.2 }]);
  return (
    <Studio view={cam} {...PSTUD} at={[0, 1.4, 0]} area={1.7}>
      <Built g={playGeo()} at={[0, 0.0, -0.4]} />
      <Guy look={HERO} pose={pose} eyes={{ ...e, open: rel > 0.5 ? 0.45 : 1 }} hands={[{ i: 0, dir: [0.4, -0.3, 1], up: [0, 1, 0.2], pose: "open" }, { i: 1, dir: [-0.4, -0.3, 1], up: [0, 1, 0.2], pose: "open" }]}
        top={{ lid: 1, spin: ang, brim: (
          <group position={[0, 0.235, 0]}>
            <Built g={railRing()} mat={painted(0.5)} />
            <CarT at={[0.42 * Math.sin(ang), 0.012, 0.42 * Math.cos(ang)]} yaw={ang} k={2} s={0.72}><Worm t={t} at={[0, 0.26, 0]} yaw={-ang + 0.4 * Math.sin(ang)} s={0.42} dance={rel > 0.5 ? 0.1 : 1.2} sing={rel > 0.5 ? 0 : 1} eyes={rel > 0.5 ? 0.2 : 1} smile={0.3} hands={doom > 0.2 ? [[-0.38, 0.9, 0.1], [0.38, 0.9, 0.1]] : undefined} wear="phones bow" /></CarT>
            <group position={[0.5, 0, 0.06]} rotation={[0, 0.12, 0]}><Seg a={[-0.06, -0.005, 0]} b={[0, 0, 0]} r={0.01} mat={clay("#7A4B2C")} /><Seg a={[0, 0, 0]} b={[0, 0.2, 0]} r={0.008} mat={clay("#FFFFFF")} /><group position={[0, 0.215, 0]} rotation={[0, Math.PI * sign, 0]}><RBox at={[0, 0, 0]} size={[0.24, 0.095, 0.018]} r={0.008} mat={clay(sign > 0.5 ? WC : "#F2664B")} /><Words h={0.085} max={0.21} at={[0, 0, 0.0105]} color="#FFFFFF">վերջ</Words><Words h={0.085} max={0.21} at={[0, 0, -0.0105]} rot={[0, Math.PI, 0]}>սկիզբ</Words></group></group>
          </group>
        ), children: <BrainToy at={[-0.02, 0, -0.03]} scale={0.32} pose={{ hop: 0.05 * doom * Math.abs(Math.sin(t * 7)), arms: [[-0.48, -0.05, 0.15], [0.52, lerp(-0.1, 0.42, sign) + 0.08 * Math.sin(t * 12) * sign, 0.15]], face: { smile: sign > 0.3 ? 1 : 0.2, eyes: rel > 0.6 && sign < 0.2 ? 0.3 : 1, look: [0.8, -0.3], brow: 0.5 } }}><group position={[0, 0.3, 0.02]}><Cap s={1.25} /></group></BrainToy> }} />
    </Studio>
  );
};

// ================================================================ what turns it on: asleep on the record; a shop; the street
const Asleep: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0.1, 0.42, 0], h: 1.9, yaw: 0.25, pitch: 0.42 }, { at: T.trig.start, dur: 1.4, c: [0.2, 0.5, 0], h: 2.1, yaw: 0.05, pitch: 0.32 }]), br = Math.sin(t * 3);
  return (
    <>
      <Studio view={cam} at={[0, 0.3, 0]} area={2.2} floor={false} bg="#3A1B33" ambient={0.6} light={2.0} shade={0.85} keyColor="#FFD9B0" keyDir={[-2.5, 4, 3.5]}>
        <Inside spin={0.6} dark>
          <Worm t={t} at={[-0.1, 0.03, 0.12]} s={0.92} dance={0} squash={0.45 + 0.07 * br} eyes={0.2} smile={0.5} roll={0.42} hands={[[-0.2, 0.42, 0.24], [0.1, 0.4, 0.26]]} wear="cap" />
          <group position={[-0.42, 0.02, 0.24]} rotation={[0, 0.4, 0.05]}><RBox at={[0, 0.075, 0]} size={[0.5, 0.15, 0.34]} r={0.07} mat={clay("#F4F0FB", { rough: 0.95 })} /></group>
          {/* the switch on the wall */}
          <group position={[0.86, 1.02, -0.95]} rotation={[0, -0.35, 0]}><RBox at={[0, 0, 0]} size={[0.46, 0.62, 0.08]} r={0.05} mat={clay("#FBF3E4")} /><RBox at={[0, 0, 0.04]} size={[0.17, 0.32, 0.05]} r={0.02} mat={clay("#D8CBB2")} /><group rotation={[0.5, 0, 0]}><Seg a={[0, 0, 0.02]} b={[0, -0.02, 0.2]} r={0.042} mat={gloss("#D7263D")} /></group></group>
          <pointLight position={[-0.7, 1.1, 0.9]} color="#FFC777" intensity={1.6} distance={3.5} />
        </Inside>
      </Studio>
      <Zs p={[0.12, 0.72, 0.2]} view={cam} t={t} s={1.6} />
      <Tag p={[0.86, 1.5, -0.95]} view={cam} on={pop(t, T.turnsOn - 0.1)} dy={-30} size={84} bg="#FFD43B">?</Tag>
    </>
  );
};
const shopGeo = () => build("ew-shop", () => {
  const o: Part[] = [{ g: BX(8, 0.1, 20), c: "#C9D6DE", at: [0, -0.05, 4] }, { g: BX(12, 9, 0.1), c: "#BFE0DA", at: [0, 4.5, -5] }, { g: BX(12, 0.5, 0.12), c: "#E8604E", at: [0, 2.9, -4.95] }, { g: BX(12, 0.12, 0.13), c: "#FFFFFF", at: [0, 2.6, -4.94] }], C = ["#E8604E", "#F2C230", "#5B8DEF", "#F29A4A", "#4FA8A0", "#E4738F", "#FFFFFF", "#8A6FC2"];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) o.push({ g: BX(1, 0.012, 1), c: "#DCE6EC", at: [-3.5 + i, 0.004, -4.5 + j * 1.3], s: [1, 1, 1.3] });
  for (const q of [-1, 1]) for (let r = 0; r < 5; r++) {
    const y = 0.14 + r * 0.5; o.push({ g: BX(0.5, 0.05, 6), c: "#F4F6FA", at: [q * 1.42, y, -2.1] });
    for (let i = 0; i < 20; i++) { const z = 0.75 - i * 0.29, a = random(`sp${q}${r}${Math.floor(i / 3)}`), h = [0.3, 0.24, 0.34][Math.floor(a * 3)], c = C[Math.floor(random(`sc${q}${r}${Math.floor(i / 3)}`) * 8)]; o.push(a > 0.5 ? { g: BX(0.24, h, 0.22, 0.02), c, at: [q * 1.32, y + 0.03 + h / 2, z] } : { g: CY(0.09, h, 14), c, at: [q * 1.3, y + 0.03 + h / 2, z] }, { g: BX(0.245, 0.09, 0.14), c: "#FFFFFF", at: [q * (a > 0.5 ? 1.318 : 1.36), y + 0.03 + h / 2, z] }); }
    if (r === 0) o.push({ g: BX(0.06, 2.4, 6), c: "#DDE4EC", at: [q * 1.7, 1.2, -2.1] });
  }
  for (const z of [-0.8, -2.8]) o.push({ g: BX(1.3, 0.07, 0.2, 0.02), c: "#FFFFFF", at: [0.1, 2.84, z] }, stick([-0.4, 2.86, z], [-0.4, 5, z], 0.01, 0.01, "#8E95A3"), stick([0.6, 2.86, z], [0.6, 5, z], 0.01, 0.01, "#8E95A3"));
  return o;
});
const cartGeo = () => build("ew-cart", () => {
  const o: Part[] = [], m = "#9AA5B4", y0 = 0.62, y1 = 0.98;
  for (const [a, b] of [[[-0.26, y1, 0.42], [0.26, y1, 0.42]], [[-0.26, y1, 0.42], [-0.26, y1, 1.02]], [[0.26, y1, 0.42], [0.26, y1, 1.02]], [[-0.26, y1, 1.02], [0.26, y1, 1.02]], [[-0.22, y0, 0.48], [0.22, y0, 0.48]], [[-0.22, y0, 0.96], [0.22, y0, 0.96]], [[-0.22, y0, 0.48], [-0.22, y0, 0.96]], [[0.22, y0, 0.48], [0.22, y0, 0.96]]] as [V3, V3][]) o.push(stick(a, b, 0.014, 0.014, m));
  for (let i = 0; i < 9; i++) { const u = i / 8; o.push(stick([lerp(-0.26, 0.26, u), y1, 1.02], [lerp(-0.22, 0.22, u), y0, 0.96], 0.007, 0.007, m), stick([-0.26, y1, lerp(0.42, 1.02, u)], [-0.22, y0, lerp(0.48, 0.96, u)], 0.007, 0.007, m), stick([0.26, y1, lerp(0.42, 1.02, u)], [0.22, y0, lerp(0.48, 0.96, u)], 0.007, 0.007, m)); }
  o.push(stick([-0.3, 1.02, 0.36], [0.3, 1.02, 0.36], 0.022, 0.022, "#E8604E"));
  for (const q of [-1, 1]) o.push(stick([q * 0.24, 0.98, 0.4], [q * 0.22, 0.12, 0.5], 0.014, 0.014, m), stick([q * 0.22, 0.6, 0.96], [q * 0.22, 0.12, 0.96], 0.014, 0.014, m), { g: CY(0.05, 0.04, 16), c: "#3B3642", at: [q * 0.22, 0.05, 0.5], rot: [0, 0, Math.PI / 2] }, { g: CY(0.05, 0.04, 16), c: "#3B3642", at: [q * 0.22, 0.05, 0.96], rot: [0, 0, Math.PI / 2] });
  o.push({ g: BX(0.16, 0.34, 0.12, 0.01), c: "#F2C230", at: [-0.1, 0.84, 0.7] }, { g: SP2(), c: "#E8604E", at: [0.09, 0.95, 0.66], s: [0.075, 0.07, 0.075] }, { g: SP2(), c: "#7DB357", at: [0.12, 0.92, 0.84], s: [0.1, 0.09, 0.1] }, { g: SP2(), c: "#E8604E", at: [-0.02, 0.92, 0.88], s: [0.07, 0.065, 0.07] }, stick([-0.12, 0.8, 0.86], [-0.2, 1.24, 0.92], 0.035, 0.022, "#D9A05B"));
  return o;
});
const Horn: React.FC<{ at: V3; q: V3; k: number }> = ({ at, q, k }) => <group position={at} rotation={q} scale={1 + 0.07 * k}><Lathe at={[0, 0, 0]} name="ew-horn" pts={[[0.05, 0.26], [0.06, 0.16], [0.09, 0.08], [0.19, 0.0], [0.2, -0.01], [0.15, 0.03], [0, 0.1]]} mat={clay("#F0A03C", { rough: 0.4, coat: 0.5, side: THREE.DoubleSide })} /><Seg a={[0, 0.26, 0]} b={[0, 0.36, 0]} r={0.06} mat={gloss("#4A5578")} /><Ball at={[0, 0.06, 0]} r={0.05} mat={gloss("#4A5578")} /></group>;
const Shop: React.FC<ShotP> = ({ t, T }) => {
  const beats = [T.most + 0.1, T.most + 0.75, T.recent + 0.05, T.many - 0.15, T.many + 0.15, T.many + 0.45], hitN = beats.filter((a) => t >= a + 0.42).length, last = hitN ? beats[hitN - 1] + 0.42 : -9, rat = bump(t, last, 0.3), open = pop(t, T.many + 0.55), W = walk((t - T.most) * 0.95, 0.7);
  const pose: ToyPose = { ...W, arms: [{ to: [-0.2, 1.0, 0.36], pole: [-1, -0.6, -0.2] }, { to: [0.2, 1.0, 0.36], pole: [1, -0.6, -0.2] }], head: { pitch: 0.05 * rat, roll: 0.06 * Math.sin(t * 2.2) }, face: { smile: open > 0.5 ? -0.8 : hitN > 2 ? 0.1 : 0.8, brow: open > 0.5 ? 0.2 : 0.4, worry: open > 0.5 ? 1 : 0, blush: 0.5 } };
  const cam = shotAt(t, [{ at: 0, c: [-0.06, 1.62, 0], h: 1.75, yaw: 0.3, pitch: 0.04 }, { at: T.most - 0.1, dur: 2.2, c: [-0.04, 1.66, 0], h: 1.55, yaw: 0.08 }, { at: T.many, dur: 1.3, c: [0, 1.7, 0], h: 1.2, yaw: -0.1, pitch: 0.1 }]);
  return (
    <>
      <Studio view={cam} at={[0, 1.2, 0]} area={2.3} floor={false} bg="#BFE0DA" ambient={0.88} shade={0.78}>
        <group position={[0, 0, (t - T.most) * 0.5 - 0.9]}><Built g={shopGeo()} /></group>
        <Built g={cartGeo()} />
        <Horn at={[-0.52, 2.44, 0.12]} q={[0.12, 0, 0.72]} k={Math.max(...beats.map((a) => bump(t, a - 0.05, 0.25)))} /><Seg a={[-0.72, 2.66, 0.1]} b={[-0.72, 5, 0.1]} r={0.014} mat={metal()} />
        {beats.map((a, i) => { const u = (t - a) / 0.45; return u < 0 || u > 1 ? null : <Arcs key={i} at={mix3([-0.42, 2.34, 0.14], [-0.06, 1.95, 0.08], u)} dir={[0.62, -0.68, 0]} s={0.24 + 0.05 * u} k={clamp01(u / 0.15) * clamp01((1 - u) / 0.15)} />; })}
        <Guy look={HERO} pose={pose} eyes={{ yaw: open > 0.5 ? 0 : -0.25 + 0.35 * Math.sin(t * 1.4), pitch: open > 0.5 ? 0.4 : hitN > 1 ? 0.25 : 0 }} hands={[{ i: 0, dir: [0.15, -0.2, 1], up: [0, 1, 0.2], pose: "fist" }, { i: 1, dir: [-0.15, -0.2, 1], up: [0, 1, 0.2], pose: "fist" }]} top={{ lid: Math.max(0.05 * rat * (1 + hitN * 0.4), Math.min(1.03, open)), rattle: rat * (hitN % 2 ? 1 : -1) * 0.7, spin: Math.max(0, t - T.many - 0.5) * 3, children: open > 0.05 ? <Worm {...singer(t, { s: 0.37 * Math.min(1.05, open), wear: "cap" })} /> : null }} />
        {open > 0.5 ? <Orbit t={t} at={[0, 2.0, 0]} r={0.3} n={4} s={0.14} /> : null}
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.recent - 0.1, T.many - 0.15)} size={56}>վերջերս լսած</Tag>
      <Tag x={540} y={236} on={pop(t, T.many - 0.05)} size={56} bg="#FFD43B">շատ անգամ լսած</Tag>
      <Tag x={830} y={420} on={hitN && t < T.some - 0.1 ? 1 + 0.18 * rat : 0} size={64} bg={LAV}>×{hitN}</Tag>
    </>
  );
};
const Bubble: React.FC<{ at: V3; s: number; text: string }> = ({ at, s, text }) => s <= 0.01 ? null : <group position={at} scale={s}><RBox at={[0, 0, 0]} size={[0.62, 0.32, 0.06]} r={0.028} mat={clay("#FFFFFF", { rough: 0.6 })} /><Ball at={[-0.2, -0.19, 0]} r={[0.05, 0.05, 0.03]} mat={clay("#FFFFFF")} /><Ball at={[-0.26, -0.27, 0]} r={[0.03, 0.03, 0.02]} mat={clay("#FFFFFF")} /><Words h={0.25} at={[0, 0, 0.032]}>{text}</Words></group>;
// a green thread from a thing to the head: it reminds
const Thread: React.FC<{ a: V3; b: V3; k: number; off: number }> = ({ a, b, k, off }) => k <= 0.02 || off >= 0.98 ? null : <Swarm max={18} shadow={false} mat={clay(WC, { emissive: WC, glow: 0.5 })} pts={Array.from({ length: 18 }, (_, i) => { const u = i / 17, p = mix3(a, b, u); return { p: [p[0], p[1] + 0.22 * Math.sin(Math.PI * u), p[2]] as V3, r: u <= k ? 0.021 * (1 - off) : 0 }; })} />;
const Walk: React.FC<ShotP> = ({ t, T }) => {
  const S0 = T.some - 0.2, stopT = T.itself - 0.35, v = 1.05, X0 = -5.3, tt = Math.min(t, stopT), x = X0 + (tt - S0) * v, going = 1 - smooth((t - stopT + 0.15) / 0.2), W = walk((tt - S0) * 1.12), open = pop(t, T.itself - 0.05), face = smooth((t - T.itself - 0.25) / 0.35), z = -1.5;
  const n = [T.word, T.man, T.place], at = n.map((a) => X0 + (a - S0) * v), notch = n.reduce((q, a) => q + 0.07 * pop(t, a + 0.3), 0), turn = smooth((t - stopT) / 0.4), yaw = lerp(Math.PI / 2 - 0.35, 0.25, turn);
  const pose: ToyPose = { ...W, hip: (W.hip ?? 0) * going, feet: going > 0.5 ? W.feet : [{ p: [-0.1, 0, 0] }, { p: [0.1, 0, 0.03] }], twist: (W.twist ?? 0) * going, arms: face > 0.05 ? [{ swing: 0.05, bend: 0.3 }, { to: mix3([0.3, 0.9, 0.15], [0.1, 1.5, 0.27], face), pole: [1, -0.6, 0.1] }] : W.arms, head: { yaw: -0.12 * going, pitch: 0.14 * face }, face: { smile: open > 0.4 ? -0.9 : 0.8, brow: open > 0.4 ? 0 : 0.4, worry: open > 0.4 ? 1 : 0, blush: 0.5 } };
  const HD: V3 = [x, 1.78, z], cam = shotAt(t, [{ at: 0, c: [x + 0.6, 1.34, z], h: 2.6, yaw: 0.22, pitch: 0.04 }, { at: S0, dur: 2.6, c: [x + 0.62, 1.36, z], h: 2.5, yaw: -0.06 }, { at: T.itself - 0.4, dur: 1.0, c: [x, 1.74, z], h: 1.48, yaw: -0.1, pitch: 0.06 }]);
  const near = (a: number) => pop(t, a - 0.25);
  return (
    <>
      <Studio view={cam} at={[x, 1.2, z]} area={3.4} floor={false} bg="#BFE3F6" ambient={0.88} shade={0.78} keyDir={[3, 6, 6]}>
        <Sky c={["#FDEEDC", "#CDE8F7", "#8CC5EA"]} /><Street snow={0} lit={0} parked={false} />
        {/* a word: somebody on the phone; a person: an old friend; a place: the bench under the lamp with a heart on it */}
        <Guy at={[at[0] + 0.62, 0.14, -2.95]} yaw={-0.35} look={{ top: "#E4738F", hair: "#2C2430", style: "bob", logo: false }} pose={{ arms: [{ to: [-0.2, 1.52, 0.1], pole: [-1, -0.6, 0.1] }, { to: [0.32, 1.1, 0.24], pole: [1, -0.5, 0] }], head: { roll: -0.1 }, face: { smile: 0.8, open: 0.4 * Math.abs(Math.sin(t * 9)), brow: 0.5 } }} eyes={{ yaw: 0.2 }} hands={[{ i: 0, dir: [0.4, 1, 0], up: [-1, 0.2, -0.2], pose: "open" }, { i: 1, dir: [0.3, 0.3, 1], up: [0, 1, 0], pose: "open" }]}><RBox at={[-0.225, 1.6, 0.08]} size={[0.03, 0.2, 0.09]} r={0.012} mat={gloss("#3B3642")} /></Guy>
        <Bubble at={[at[0] + 1.0, 2.42, -2.9]} s={near(T.word)} text="ծով" />
        <Guy at={[at[1] + 1.52, 0.14, -2.9]} yaw={-0.7} look={{ top: "#F2C230", hair: "#B5532E", style: "curly", logo: false }} pose={{ arms: [{ to: [-0.26, 1.72 + 0.04 * Math.sin(t * 11), 0.12], pole: [-1, -0.3, 0] }, { swing: 0, bend: 0.3 }], face: { smile: 1, open: 0.35, brow: 0.8 } }} eyes={{}} hands={[{ i: 0, dir: [0.25 * Math.sin(t * 11), 1, 0], up: [0, 0, -1], pose: "flat" }]} />
        <group position={[at[2] + 1.72, 0.14, -2.85]}><RBox at={[0, 0.44, 0]} size={[1.3, 0.06, 0.4]} r={0.02} mat={clay("#B07A4C")} /><RBox at={[0, 0.74, -0.18]} size={[1.3, 0.3, 0.05]} r={0.02} mat={clay("#B07A4C")} />{[-0.5, 0.5].map((q) => <RBox key={q} at={[q, 0.22, 0]} size={[0.06, 0.44, 0.36]} r={0.015} mat={clay("#3B4452")} />)}<group position={[0, 0.76, -0.14]} scale={0.24}><Puff name="ew-heart" pts={HEARTP} at={[0, 0, 0]} depth={0.05} bevel={0.05} mat={gloss("#E8455F")} /></group></group>
        <Guy at={[x, 0.14, z]} yaw={yaw} look={HERO} pose={pose} eyes={{ yaw: open > 0.4 ? 0 : -0.35 * Math.max(bump(t, T.word - 0.2, 0.7), bump(t, T.man - 0.2, 0.6), bump(t, T.place - 0.2, 0.7)), pitch: open > 0.4 && face < 0.5 ? 0.4 : 0, open: face > 0.6 ? 0 : 1 }} hands={[{ i: 0, dir: [0, -1, 0.2], up: [-1, 0, 0.1], pose: "open" }, { i: 1, dir: face > 0.3 ? [-0.75, 0.75, -0.1] : [0, -1, 0.2], up: face > 0.3 ? [0.1, 0.1, 1] : [1, 0, 0.1], pose: "flat" }]} top={{ lid: Math.max(Math.min(1.04, open), notch), rattle: bump(t, T.word + 0.3, 0.3) + bump(t, T.man + 0.3, 0.3) + bump(t, T.place + 0.3, 0.3), spin: 3 * Math.max(0, t - T.itself), children: notch > 0.05 ? <Worm {...singer(t, { sing: open > 0.4 ? 1 : 0, s: 0.37 * lerp(0.42, 1, clamp01(open)), dance: open > 0.4 ? 1.3 : 0 })} /> : null }} />
        <Thread a={[at[0] + 0.72, 2.36, -2.8]} b={HD} k={smooth((t - T.word) / 0.3)} off={smooth((t - T.word - 0.45) / 0.3)} /><Thread a={[at[1] + 1.38, 1.7, -2.8]} b={HD} k={smooth((t - T.man) / 0.3)} off={smooth((t - T.man - 0.45) / 0.3)} /><Thread a={[at[2] + 1.62, 0.95, -2.65]} b={HD} k={smooth((t - T.place) / 0.3)} off={smooth((t - T.place - 0.45) / 0.3)} />
        {open > 0.4 ? <Orbit t={t} at={[x, 2.2, z]} r={0.32} n={5} s={0.17} /> : null}
      </Studio>
      <Tag x={300} y={236} on={lab(t, T.word - 0.1, T.itself - 0.4)} size={54}>բառ</Tag><Tag x={540} y={236} on={lab(t, T.man - 0.1, T.itself - 0.4)} size={54}>մարդ</Tag><Tag x={780} y={236} on={lab(t, T.place - 0.1, T.itself - 0.4)} size={54}>վայր</Tag>
      <Tag x={540} y={236} on={pop(t, T.itself)} size={58} bg="#DDF3A8">ինքն իրեն</Tag>
    </>
  );
};

// ================================================================ sticky: notes on the face; a show of earworms
const homeGeo = () => build("ew-home", () => {
  const o: Part[] = [{ g: BX(9, 5, 0.1), c: "#7FB6B0", at: [0, 2.5, -1.5] }, { g: BX(9, 0.1, 16), c: "#D9AE7E", at: [0, -0.05, 6] }, { g: BX(9, 0.14, 0.05), c: "#F3FAF8", at: [0, 0.07, -1.43] }];
  for (let i = 0; i < 13; i++) o.push({ g: BX(0.3, 5, 0.012), c: "#89BEB8", at: [-3.9 + 0.65 * i, 2.5, -1.445] });
  o.push({ g: BX(2.3, 0.38, 0.7, 0.1), c: "#E89A5E", at: [-0.2, 0.36, -1.0] }, { g: BX(2.3, 0.75, 0.24, 0.1), c: "#DB8A4E", at: [-0.2, 0.74, -1.28] }, { g: BX(0.26, 0.62, 0.74, 0.1), c: "#DB8A4E", at: [-1.42, 0.42, -1.0] }, { g: BX(0.26, 0.62, 0.74, 0.1), c: "#DB8A4E", at: [1.02, 0.42, -1.0] });
  o.push({ g: BX(0.7, 0.54, 0.04, 0.01), c: "#FFFFFF", at: [-0.95, 2.05, -1.43] }, { g: BX(0.6, 0.44, 0.04), c: "#F2C46A", at: [-0.95, 2.05, -1.425] }, { g: SP2(), c: "#E8604E", at: [-0.85, 2.08, -1.4], s: [0.11, 0.11, 0.01] }, { g: BX(0.46, 0.6, 0.04, 0.01), c: "#FFFFFF", at: [0.95, 2.05, -1.43] }, { g: BX(0.37, 0.51, 0.04), c: "#B9D7E8", at: [0.95, 2.05, -1.425] });
  o.push(stick([1.45, 0, -0.9], [1.45, 1.5, -0.9], 0.02, 0.02, "#5E5468"), { g: CY(0.24, 0.3, 30, 0.15), c: "#FFE7B0", at: [1.45, 1.62, -0.9] }, { g: BX(2.4, 0.02, 1.1, 0.008), c: "#F3E3CE", at: [0, 0.01, 0.4] });
  return o;
});
const HSTUD: Omit<StudioProps, "view" | "children"> = { at: [0, 1.1, 0], area: 2.2, floor: false, bg: "#7FB6B0", ambient: 0.84, shade: 0.8 };
const Sticky: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.sticky.start - 0.1, hits = [s0 + 0.55, s0 + 1.05, T.sticks - 0.1], spots: V3[] = [[0.13, -0.075, 0.175], [-0.09, 0.2, 0.17], [-0.17, -0.06, 0.12]], pull = smooth((t - T.sticks - 0.35) / 0.5);
  const HDY = 1.585, flinch = Math.max(...hits.map((a) => bump(t, a - 0.03, 0.3))), sp: V3 = [0.13, HDY - 0.075, 0.2], hand: V3 = mix3([0.22, 1.42, 0.26], [0.38, 1.5, 0.36], pull);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.48, 0], h: 1.35, yaw: -0.3, pitch: 0.06 }, { at: s0, dur: 1.6, c: [0, 1.5, 0], h: 1.12, yaw: -0.05 }, { at: T.sticks, dur: 1.0, c: [0.07, 1.54, 0.05], h: 0.86, yaw: 0.14 }]);
  const pose: ToyPose = { twist: 0.05 * flinch, arms: [{ to: [-0.26, 1.24 + 0.05 * flinch, 0.3], pole: [-1, -0.6, 0] }, { to: [hand[0], hand[1] - 0.03, hand[2] - 0.05], pole: [1, -0.7, 0] }], head: { roll: -0.08 * flinch + 0.1 * pull, yaw: -0.12 * pull, pitch: -0.03 }, face: { smile: -0.4, brow: 0.7, worry: 0.8, open: 0.5 * flinch, blush: 0.6 } };
  return (
    <Studio view={cam} {...HSTUD}>
      <Built g={homeGeo()} />
      <Guy look={HERO} pose={pose} eyes={{ open: flinch > 0.5 ? 0.3 : 1, yaw: 0.25 * pull, pitch: pull > 0.3 ? -0.2 : 0.1, cross: 0.1 }} hands={[{ i: 0, dir: [-0.2, 1, 0.3], up: [0, -0.1, -1], pose: "open" }, { i: 1, dir: [-0.8, 0.45, -0.3], up: [0.3, 0.6, 0.6], pose: "open" }]}
        onHead={<>{hits.map((a, i) => { const p = spots[i]; if (t < a || i === 0) return null; const q = bump(t, a, 0.25); return <group key={i} position={[p[0], p[1], p[2] + 0.015]} rotation={[0, Math.atan2(p[0], p[2]), 0]}><Note at={[0, 0.02, 0.01]} s={0.24 * (1 + 0.3 * q)} k={i} rot={0.2} /><Ball at={[0, -0.04, -0.012]} r={[0.05 * (1 + q), 0.036, 0.012]} mat={gloss("#C6E86B", { opacity: 0.8 })} shadow={false} /></group>; })}</>} />
      {t >= hits[0] ? <><Note at={pull > 0.02 ? [hand[0] - 0.05, hand[1] + 0.02, hand[2] + 0.03] : [sp[0], sp[1], sp[2] + 0.02]} s={0.26} rot={-0.3 * pull} yaw={0.5} />{pull > 0.02 ? [0, 1, 2].map((i) => <Seg key={i} a={[sp[0] - 0.02, sp[1] + 0.03 - 0.03 * i, sp[2] - 0.01]} b={[hand[0] - 0.09, hand[1] + 0.03 - 0.022 * i, hand[2] + 0.02]} r={0.0065 - 0.002 * pull} mat={gloss("#C6E86B")} />) : null}<Ball at={[sp[0], sp[1], sp[2] - 0.022]} r={[0.055, 0.045, 0.018]} rot={[0, 0.6, 0]} mat={gloss("#C6E86B")} shadow={false} /></> : null}
      {/* most notes just bounce off and fall */}
      {Array.from({ length: 13 }, (_, i) => { const a = s0 - 0.5 + i * 0.24, j = hits.findIndex((h) => Math.abs(h - a - 0.5) < 0.12), u = (t - a) / 0.5, from: V3 = [i % 2 ? 1.3 : -1.3, 2.2 + 0.5 * random(`nf${i}`), 1.1], to: V3 = [(i % 2 ? 1 : -1) * (0.26 + 0.12 * random(`nx${i}`)), 1.2 + 0.65 * random(`ny${i}`), 0.2]; if (u < 0 || u > 2.4 || j >= 0) return null; const p = u < 1 ? mix3(from, to, u) : ([to[0] + (u - 1) * 0.5 * (i % 2 ? 1 : -1), to[1] + 0.5 * (u - 1) - 1.6 * (u - 1) ** 2, to[2] + 0.3 * (u - 1)] as V3); return <Note key={i} at={p} s={0.24} k={i} rot={u * 4 * (i % 2 ? 1 : -1)} c={LAV} />; })}
      {hits.map((h, i) => { const u = (t - h + 0.4) / 0.4; if (u < 0 || u >= 1) return null; const p = spots[i]; return <Note key={`h${i}`} at={mix3([i ? -1.1 : 1.1, 2.2, 1.2], [p[0], HDY + p[1], p[2] + 0.03], u)} s={0.25} k={i} rot={2 - 2 * u} />; })}
    </Studio>
  );
};
const standsPeople: Body[] = Array.from({ length: 104 }, (_, i) => { const r = Math.floor(i / 26); return { x: -5.2 + (i % 26) * 0.42 + (r % 2) * 0.2, z: -3.5 - r * 0.62, y: 0.55 + r * 0.42, s: 0.8, yaw: 0.2 * (random(`st${i}`) - 0.5), id: i + 300 }; });
const arenaGeo = (far = false) => build(`ew-arena${far}`, () => {
  const D = far ? -4.6 : 0, o: Part[] = [{ g: BX(40, 0.1, 30), c: "#7DB957", at: [0, -0.05, -4] }, { g: BX(40, 0.02, 1.6), c: "#D98A5C", at: [0, 0.008, 0.2] }];
  for (const z of [-0.62, 0.2, 1.02]) o.push({ g: BX(40, 0.024, 0.05), c: "#FFFFFF", at: [0, 0.01, z] });
  for (let r = 0; r < (far ? 2 : 4); r++) o.push({ g: BX(12.5, 0.42, 0.62), c: r % 2 ? "#DCE3EE" : "#C8D2E2", at: [0, 0.34 + r * 0.42, -3.52 - r * 0.62 + D] });
  o.push({ g: BX(12.5, 0.75, 0.08, 0.02), c: "#2F6DB5", at: [0, 0.38, -3.1 + D] }, { g: BX(12.5, 0.08, 0.1, 0.02), c: "#FFFFFF", at: [0, 0.78, -3.1 + D] });
  for (let i = 0; i < 18; i++) o.push({ g: SP2(), c: ["#5FA04A", "#6FB054", "#4F9048"][i % 3], at: [-12 + i * 1.45, far ? 0.9 : 1.6, -9 + D], s: [1.2, far ? 1.6 : 1.7, 1] });
  for (const x of far ? [-4.6, 4.6] : [-4.6, 0, 4.6]) o.push(stick([x, 0, -2.95 + D], [x, 4.0, -2.95 + D], 0.04, 0.04, "#FFFFFF"));
  for (let i = 0; i < 40; i++) { const x = -4.6 + (9.2 * i) / 39, u = far ? (x + 4.6) / 9.2 : ((x + 4.6) % 4.6) / 4.6; o.push({ g: once("ew-tri", () => new THREE.CylinderGeometry(0.13, 0.13, 0.02, 3).rotateX(Math.PI / 2).rotateZ(Math.PI)), c: ["#E8604E", "#F2C230", "#5B8DEF", "#FFFFFF"][i % 4], at: [x, 3.86 - 0.42 * Math.sin(Math.PI * u), -2.95 + D] }); }
  return o;
});
const farPeople = standsPeople.slice(0, 52).map((p) => ({ ...p, z: p.z - 4.6 }));
const Arena: React.FC<{ t: number; cheer?: number; far?: boolean }> = ({ t, cheer = 0.4, far }) => <><Sky c={["#FDF3DF", "#CDE8F7", "#7FBDE8"]} /><Built g={arenaGeo(far)} /><Folk people={far ? farPeople : standsPeople} hop={(i) => 0.12 * cheer * Math.max(0, Math.sin(t * 8 + i * 1.9))} /><Copies geo={miniGeo()} mat={painted(0.45, { coat: 0.3 })} shadow={false} items={(far ? farPeople : standsPeople).filter((_, i) => i % 2 === 0).map((p, i) => ({ p: [p.x, (p.y ?? 0) + 1.36 + 0.12 * cheer * Math.max(0, Math.sin(t * 8 + i * 3.8)), p.z] as V3, s: 0.44 }))} /></>;
const ASTUD: Omit<StudioProps, "view" | "children"> = { at: [0, 0.8, -0.5], area: 4.2, floor: false, bg: "#CDE8F7", ambient: 0.88, shade: 0.8, keyDir: [-3, 6.5, 5] };
const OWN: { x: number; look: ToyLook; s: number; wear: string }[] = [
  { x: -1.15, look: { top: "#A98BC9", hair: "#E4DFDA", style: "bun", logo: false, legs: "#6B5E86" }, s: 0.95, wear: "phones bow" }, { x: 0, look: HERO, s: 1, wear: "phones" }, { x: 1.15, look: { top: "#3B3642", hair: "#E8455F", style: "short", logo: false, legs: "#3B3642" }, s: 1.02, wear: "phones band" },
];
const Show: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-1.0, 0.95, 0.2], h: 1.85, yaw: 0.35, pitch: 0.06 }, { at: T.st3 - 0.1, dur: 1.7, c: [-0.75, 1.02, 0.2], h: 2.0, yaw: 0.12 }, { at: T.n3000 + 0.35, dur: 2.3, c: [0.2, 1.25, 0], h: 3.15, yaw: -0.12, pitch: 0.09 }]);
  return (
    <>
      <Studio view={cam} {...ASTUD}>
        <Arena t={t} cheer={0.5} />
        {OWN.map((o, i) => { const h: V3 = [0.24, 1.0 + 0.03 * Math.sin(t * 6 + i), 0.26], wx = o.x + 0.42, wz = 0.72, hop = 0.05 * Math.abs(Math.sin(t * 6.5 + i));
          return (
            <group key={i}>
              <Guy at={[o.x, 0, 0]} yaw={0.05} look={o.look} scale={o.s} pose={{ arms: i === 1 ? [{ to: [-0.27, 1.7, 0.1], pole: [-1, -0.2, 0] }, { to: h, pole: [1, -0.5, 0] }] : [{ to: [-0.24, 1.02, 0.18], pole: [-1, -0.3, 0.3] }, { to: h, pole: [1, -0.5, 0] }], head: { yaw: 0.1, pitch: 0.06, roll: 0.05 * Math.sin(t * 3 + i) }, face: { smile: 1, brow: 0.5, blush: 0.6, open: i === 1 ? 0.4 : 0 } }} eyes={{ yaw: 0.25, pitch: -0.22, open: i === 0 ? 0.7 : 1 }} hands={[{ i: 0, dir: i === 1 ? [0, 1, 0.1] : [0.4, 0, 0.6], up: i === 1 ? [0, 0, -1] : [0, 1, 0], pose: i === 1 ? "fist" : "open" }, { i: 1, dir: [0.2, -0.2, 1], up: [0, 1, 0], pose: "fist" }]} />
              <Tube name={`ew-leash${i}`} pts={[[o.x + 0.25 * o.s, 1.0 * o.s, 0.3], [o.x + 0.33, 0.66, 0.5], [wx, 0.47, wz]]} r={0.009} mat={clay("#D7263D")} />
              <Worm t={t + i * 0.4} at={[wx, hop, wz]} s={0.74} sing={i === 1 ? 1 : 0.7} yaw={-0.05} eyes={i === 2 ? 1 : 1} wear={o.wear} />
            </group>
          ); })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.n3000 - 0.05)} size={66} bg="#FFD43B">3000 մարդ</Tag>
    </>
  );
};
const Race: React.FC<ShotP> = ({ t, T }) => {
  const u = t - T.those + 0.1, x = -2.2 + 2.5 * u, sx = -0.35 + 0.35 * u, cam = shotAt(t, [{ at: 0, c: [x + 0.1, 0.62, 0], h: 1.9, yaw: 0.35, pitch: 0.08 }, { at: T.those, dur: 1.3, c: [x + 0.0, 0.58, 0.1], h: 1.75, yaw: -0.12, pitch: 0.1 }]);
  return (
    <>
      <Studio view={cam} {...ASTUD} at={[x, 0.5, 0]} area={3}>
        <Arena t={t} cheer={1} />
        <Worm t={t} at={[x, 0.02, 0.62]} s={1.15} crawl={u * 2.6} eyes={1} look={[0.6, 0]} brow={-0.8} smile={0.9} wear="phones band" />
        <Soft pts={Array.from({ length: 12 }, (_, i) => { const q = (((t * 2.2 + i / 12) % 1) + 1) % 1; return { p: [x - 0.75 - 0.9 * q, 0.1 + 0.25 * q, 0.62 + 0.15 * Math.sin(i * 3)] as V3, r: 0.07 + 0.16 * q, a: 0.55 * (1 - q) }; })} color="#F6DDC4" />
        <Worm t={t} at={[sx, 0.02, -0.22]} s={1.0} crawl={u * 0.45} c={[LAV, "#B4A2E6"]} eyes={0.6} look={[0.8, 0.2]} smile={-0.5} brow={0.6} wear="none" />
        <group position={[sx - 0.34, 0.34, -0.22]}>{[0.26, 0.17, 0.085].map((r, i) => <mesh key={i} position={[0.03 * i, 0.03 * i, 0.03 * i]} material={clay(["#C98F5C", "#DDA874", "#C98F5C"][i], { rough: 0.5 })} castShadow><torusGeometry args={[r * 0.72, r * 0.34, 14, 36]} /></mesh>)}</group>
        {[0, 1, 2, 3].map((i) => <Seg key={i} a={[x - 0.95 - 0.1 * (i % 2), 0.25 + 0.13 * i, 0.62]} b={[x - 1.35 - 0.15 * ((i + 1) % 2), 0.25 + 0.13 * i, 0.62]} r={0.012} mat={clay("#FFFFFF", { opacity: 0.8 })} shadow={false} />)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.fast - 0.25)} size={62} bg="#FFD43B">ավելի արագ</Tag>
    </>
  );
};
// the course: eleven notes on poles, their height is the pitch; `leap` lifts note 4, `rep` levels notes 6, 7 and 8
const NN = 11, NXX = (i: number) => -2.05 + i * 0.41, ARC = (i: number) => 0.45 + 1.35 * Math.sin((Math.PI * (i + 0.6)) / (NN + 0.2));
const noteH = (i: number, leap: number, rep: number) => i === 4 ? ARC(4) + 0.75 * leap : i >= 6 && i <= 8 ? lerp(ARC(i), ARC(7), rep) : ARC(i);
const Course: React.FC<{ leap: number; rep: number; hop: (i: number) => number }> = ({ leap, rep, hop }) => (
  <>{Array.from({ length: NN }, (_, i) => { const y = noteH(i, leap, rep), hi = (i === 4 ? leap : i >= 6 && i <= 8 ? rep : 0) > 0.3, c = hi ? "#FFD43B" : LAV, d = hop(i); return <group key={i} position={[NXX(i), 0, -0.1]}><Seg a={[0.1, 0, 0]} b={[0.1, y - 0.06, 0]} r={0.02} mat={clay(hi ? "#E0A82E" : "#A08FD8")} /><Ball at={[0, y - 0.09 - 0.05 * d, 0]} r={[0.2, 0.115 - 0.03 * d, 0.17]} rot={[0, 0, 0.22]} mat={gloss(c, { emissive: c, glow: hi ? 0.2 : 0 })} /></group>; })}</>
);
const hopper = (t: number, stops: { at: number; i: number }[], leap: number, rep: number, high = 0.32) => {
  let k = 0; while (k < stops.length - 1 && t >= stops[k + 1].at) k++;
  const a = stops[k], b = stops[Math.min(stops.length - 1, k + 1)], u = b === a ? 0 : clamp01((t - a.at) / (b.at - a.at)), ya = noteH(a.i, leap, rep), yb = noteH(b.i, leap, rep), up = Math.max(high, (yb - ya) * 0.5 + 0.2);
  return { p: [lerp(NXX(a.i), NXX(b.i), u), lerp(ya, yb, u) + 4 * up * u * (1 - u) * (b === a ? 0 : 1), -0.1] as V3, land: (i: number) => Math.max(...stops.map((s) => s.i === i ? bump(t, s.at - 0.02, 0.22) : 0)), u, sq: Math.max(0, 1 - Math.min(u, 1 - u) * 7) * (b === a ? 0 : 1) };
};
const Contour: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.melody + 0.1, stops = Array.from({ length: NN }, (_, i) => ({ i, at: i <= 5 ? lerp(T.rises - 0.6, T.rises + 0.55, i / 5) : lerp(T.rises + 0.55, T.falls + 0.5, (i - 5) / 5) })), H = hopper(t, stops, 0, 0, 0.2), line = smooth((t - T.form + 0.4) / 0.9);
  const pts: V3[] = Array.from({ length: 24 }, (_, i) => { const x = lerp(-2.28, 2.28, i / 23), u = (x + 2.05) / 0.41; return [x, 0.62 + 1.5 * Math.sin(Math.max(0.02, Math.min(Math.PI - 0.02, (Math.PI * (u + 0.6)) / (NN + 0.2)))), -0.42]; });
  const cam = shotAt(t, [{ at: 0, c: [-1.3, 1.1, 0], h: 2.4, yaw: 0.4, pitch: 0.06 }, { at: s0 - 0.2, dur: 1.8, c: [0, 1.32, -0.1], h: 3.85, yaw: 0.05, pitch: 0.08 }, { at: T.rises - 0.3, dur: 2.0, c: [0, 1.4, -0.1], h: 3.55, yaw: -0.12, pitch: 0.06 }]);
  return (
    <>
      <Studio view={cam} {...ASTUD}>
        <Arena t={t} cheer={t > T.falls ? 1 : 0.4} far />
        <Course leap={0} rep={0} hop={H.land} />
        {line > 0.02 ? <Tube name="ew-arc" pts={pts} r={0.045} to={line} mat={clay("#FFD43B", { emissive: "#FFD43B", glow: 0.35 })} /> : null}
        <Worm t={t} at={[H.p[0], H.p[1] + 0.02, H.p[2] + 0.02]} s={0.72} dance={t < stops[0].at || t > T.falls + 0.6 ? 1 : 0} squash={0.4 * H.sq} stretch={0.15 * (1 - H.sq) * (H.u > 0 && H.u < 1 ? 1 : 0)} sing={0.9} hands={[[-0.4, 0.8, 0.1], [0.4, 0.8, 0.1]]} wear="phones band" yaw={0.25} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.form - 0.1)} size={60} bg="#FFD43B">ծանոթ ձև</Tag>
      <Tag x={800} y={1070} on={pop(t, T.melody)} size={34}>հորինված մեղեդի</Tag>
    </>
  );
};
const Leap: React.FC<ShotP> = ({ t, T }) => {
  const lp = pop(t, T.leap - 0.45), rp = smooth((t - T.rep + 0.35) / 0.3), j = T.leap + 0.05;
  const stops = [{ i: 2, at: T.but }, { i: 3, at: T.but + 0.45 }, { i: 3, at: j }, { i: 4, at: j + 0.6 }, { i: 4, at: T.rep - 0.45 }, { i: 5, at: T.rep - 0.18 }, { i: 6, at: T.rep + 0.08 }, { i: 7, at: T.rep + 0.4 }, { i: 8, at: T.rep + 0.72 }, { i: 8, at: T.rep + 9 }], H = hopper(t, stops, Math.min(1.1, lp), rp, 0.24);
  const cam = shotAt(t, [{ at: 0, c: [-1.0, 1.75, 0], h: 2.2, yaw: 0.4, pitch: 0.03 }, { at: T.but - 0.1, dur: 1.2, c: [-0.45, 2.3, 0], h: 2.85, yaw: 0.2, pitch: 0.02 }, { at: T.rep - 0.5, dur: 0.8, c: [0.75, 1.85, 0], h: 2.05, yaw: -0.18, pitch: 0.08 }]);
  return (
    <>
      <Studio view={cam} {...ASTUD}>
        <Arena t={t} cheer={1} far />
        <Course leap={Math.min(1.1, lp)} rep={rp} hop={H.land} />
        <Worm t={t} at={[H.p[0], H.p[1] + 0.02, H.p[2] + 0.02]} s={0.72} dance={0.2} squash={0.45 * H.sq} stretch={0.25 * (H.u > 0.08 && H.u < 0.92 ? 1 : 0) * (1 - H.sq)} sing={1} eyes={t > j && t < j + 0.6 ? 1.1 : 1} look={[0.5, t < j + 0.6 ? 0.8 : -0.3]} brow={0.4} hands={[[-0.42, 0.95, 0.1], [0.42, 0.95, 0.1]]} wear="phones band" yaw={0.3} />
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.leap - 0.1, T.rep - 0.3)} size={58} bg="#FFD43B">անսովոր թռիչք</Tag>
      <Tag x={540} y={236} on={pop(t, T.rep - 0.1)} size={58} bg="#FFD43B">կրկնվող նոտաներ</Tag>
      <Tag x={800} y={1070} on={1} size={34}>հորինված մեղեդի</Tag>
    </>
  );
};

// ================================================================ how to get rid of it: pulling; gum and tapping; the desk that moves the mouth
const Pull: React.FC<ShotP> = ({ t, T }) => {
  const tug = 0.5 + 0.5 * Math.sin(t * 7), k = smooth((t - T.gum.start) / 0.35), dx = (0.42 + 0.12 * tug) * k, HD: V3 = [-0.52, 0, 0];
  const cam = shotAt(t, [{ at: 0, c: [0.05, 1.55, 0], h: 1.75, yaw: 0.2, pitch: 0.05 }, { at: T.gum.start, dur: 1.6, c: [0.1, 1.55, 0], h: 1.72, yaw: -0.06 }]);
  const wh: V3 = [HD[0] - 0.02 + 0.88 * dx, 2.155 + 0.065 * tug, 0.02]; // the loop of the rope sits behind the worm's head
  const fp: ToyPose = { lean: -0.32 - 0.08 * tug, hip: -0.08, feet: [{ p: [-0.12, 0, 0.28] }, { p: [0.12, 0, -0.1] }], arms: [{ to: [-0.06, 1.52, 0.18], pole: [-1, -0.6, 0] }, { to: [0.06, 1.42, 0.24], pole: [1, -0.6, 0] }], head: { pitch: 0.18 }, face: { smile: -0.4, open: 0.3, brow: -0.4, blush: 0.9 } };
  const hy = wrists(fp, [0.78, 0, 0], -Math.PI / 2 + 0.25)[0].c;
  return (
    <Studio view={cam} {...HSTUD}>
      <Built g={homeGeo()} />
      <Guy at={HD} look={HERO} pose={{ side: -0.05 * tug, arms: [{ to: [-0.26, 1.55, 0.14], pole: [-1, -0.4, 0.2] }, { to: [0.26, 1.52, 0.16], pole: [1, -0.4, 0.2] }], head: { roll: -0.1 - 0.05 * tug }, face: { smile: -0.9, open: 0.35 + 0.2 * tug, worry: 1, brow: 0.2, blush: 0.8 } }} eyes={{ open: 0.35, pitch: 0.2 }} hands={[{ i: 0, dir: [0.5, 1, 0.1], up: [-1, 0.4, 0], pose: "flat" }, { i: 1, dir: [-0.5, 1, 0.1], up: [1, 0.4, 0], pose: "flat" }]}
        top={{ lid: 1, spin: 0.5, children: <Worm t={t} at={[-0.02, 0, 0.02]} s={0.37} dance={0} pull={[dx / 0.37, 0.15 + 0.2 * tug, 0]} eyes={1} look={[-0.6, 0.2]} brow={-0.7} smile={0.8} roll={-0.35} hands={[[-0.3, 0.42, 0.12], [-0.2, 0.62, 0.2]]} wear="phones" /> }} />
      <Seg a={[wh[0] + 0.03, wh[1] - 0.045, wh[2] + 0.02]} b={[hy[0] - 0.02, hy[1], hy[2] + 0.02]} r={0.014} mat={clay("#D9B06A", { rough: 1 })} /><mesh position={wh} rotation={[0, Math.PI / 2, 0.5, "ZYX"]} material={clay("#D9B06A", { rough: 1 })} castShadow><torusGeometry args={[0.05, 0.014, 10, 28]} /></mesh>
      <Guy at={[0.78, 0, 0]} yaw={-Math.PI / 2 + 0.25} look={{ top: "#8A6FC2", hair: "#8A5A35", style: "bob", logo: false }} pose={fp} eyes={{ open: 0.5 }} hands={[{ i: 0, dir: [0.3, 0.1, 1], up: [0, 1, 0], pose: "fist" }, { i: 1, dir: [-0.3, 0.1, 1], up: [0, 1, 0], pose: "fist" }]} />
    </Studio>
  );
};
const testGeo = () => build("ew-test", () => {
  const o: Part[] = [{ g: BX(11, 5, 0.1), c: "#A9BEDC", at: [0.8, 2.5, -1.5] }, { g: BX(11, 0.1, 16), c: "#D5CFC4", at: [0.8, -0.05, 6] }, { g: BX(11, 0.14, 0.05), c: "#F5F8FC", at: [0.8, 0.07, -1.43] }, { g: BX(0.1, 2.6, 1.6, 0.02), c: "#F5F8FC", at: [0.95, 1.3, -0.65] }, { g: BX(0.16, 0.1, 1.66, 0.02), c: "#7F97BC", at: [0.95, 2.64, -0.65] }];
  for (const x of [0, 1.9]) o.push({ g: BX(1.35, 0.07, 0.72, 0.02), c: "#FBF6EC", at: [x, 0.74, 0.38] }, { g: BX(0.07, 0.7, 0.6), c: "#8C9BB5", at: [x - 0.58, 0.36, 0.38] }, { g: BX(0.07, 0.7, 0.6), c: "#8C9BB5", at: [x + 0.58, 0.36, 0.38] }, { g: BX(0.9, 0.66, 0.05, 0.02), c: "#FFFFFF", at: [x - 0.1, 2.15, -1.42] }, { g: BX(0.8, 0.56, 0.05), c: x ? "#D8E6C2" : "#CFE8F3", at: [x - 0.1, 2.15, -1.41] }, ...[[-0.14, 0.04, 0.12], [0, 0.1, 0.13], [0.14, 0.04, 0.12], [-0.08, -0.06, 0.12], [0.08, -0.06, 0.12]].map(([a, b, r]): Part => ({ g: SP2(), c: "#F3A3BC", at: [x - 0.36 + a * 0.8, 2.15 + b * 0.8, -1.38], s: [r * 0.8, r * 0.8, 0.02] })), ...[0, 1, 2, 3].map((i): Part => ({ g: BX(0.3, 0.03, 0.02), c: "#8FA3C4", at: [x + 0.1 - (i === 3 ? 0.05 : 0), 2.28 - i * 0.09, -1.375], s: [i === 3 ? 0.65 : 1, 1, 1] })));
  for (let i = 0; i < 5; i++) o.push({ g: BX(0.1, 0.025, 0.03, 0.006), c: GUM, at: [0.38 + 0.02 * i, 0.79 + 0.026 * i, 0.34], rot: [0, 0.2 * i, 0] });
  return o;
});
const GUY2: ToyLook = { top: "#E08A3C", hair: "#2C2430", style: "short", logo: false };
const Gum: React.FC<ShotP> = ({ t, T }) => {
  const X2 = 1.9, chew = Math.sin(t * 8.5), c0 = T.gumW, bub = (a: number, d: number) => { const u = (t - a) / d; return u < 0 || u > 1 ? 0 : smooth(u); }, B1 = bub(c0 + 0.35, 1.0), B2 = bub(T.less - 0.35, 1.0), B = Math.max(B1, B2), tired = smooth((t - T.gumW - 0.9) / 0.8), low = smooth((t - T.less + 0.25) / 0.5), second = t > T.tap - 0.65, first = t < T.tap + 0.15;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.28, 0], h: 1.5, yaw: 0.3, pitch: 0.1 }, { at: T.gst - 0.1, dur: 1.8, c: [0, 1.32, 0], h: 1.28, yaw: 0.05 }, { at: T.less - 0.2, dur: 0.9, c: [0, 1.4, 0], h: 1.1, yaw: -0.1 }, { at: T.tap - 0.5, dur: 0.65, c: [X2, 1.18, 0.05], h: 1.55, yaw: 0.12 }, { at: T.tap + 0.3, dur: 1.6, c: [X2, 1.2, 0.05], h: 1.42, yaw: -0.08, pitch: 0.12 }]);
  const seat = (o: ToyPose): ToyPose => ({ hip: -0.3, lean: 0.06, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], ...o }), tapK = (i: number) => Math.max(0, Math.sin(t * 15 + i * 1.6));
  const peek = 0.35 + 0.65 * Math.max(0, Math.sin((t - T.less) * 2.2));
  return (
    <>
      <Studio view={cam} at={[second && !first ? X2 : 0.4, 1.1, 0]} area={2.3} floor={false} bg="#A9BEDC" ambient={0.84} shade={0.8}>
        <Built g={testGeo()} />
        {first ? <Guy at={[0, 0, -0.2]} look={HERO} pose={seat({ arms: [{ to: [-0.22, 0.83, 0.42], pole: [-1, -0.4, 0] }, { to: [0.2, 0.83, 0.42], pole: [1, -0.4, 0] }], head: { roll: 0.05 * chew, pitch: 0.02 * chew }, face: { open: B > 0.02 ? 0.12 : 0.1 + 0.32 * Math.max(0, chew), smile: 0.5, brow: 0.3, blush: 0.6 } })} eyes={{ pitch: low > 0.5 ? 0.38 : 0.05, yaw: 0.1 * Math.sin(t * 2) }} hands={[{ i: 0, dir: [0.4, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.4, -0.1, 1], up: [0, 1, 0], pose: "flat" }]}
          onHead={B > 0.02 ? <group position={[0, -0.08, 0.195]}><Ball at={[0, 0, 0.115 * B]} r={0.012 + 0.118 * B} mat={gloss(GUM, { opacity: 0.9, rough: 0.12 })} /><Ball at={[-0.03 * B, 0.05 * B, 0.115 * B + 0.095 * B]} r={0.022 * B} mat={clay("#FFFFFF", { opacity: 0.8 })} shadow={false} /></group> : null}
          top={{ lid: lerp(1, 0.24 + 0.1 * peek, low), spin: 2.6 * Math.min(t, T.gumW + 1.4) * 1, children: <Worm t={t} s={0.37 * lerp(1, 0.52, low)} dance={1.2 * (1 - tired)} sing={1 - tired} eyes={tired > 0.5 ? 0.62 : 1} smile={tired > 0.5 ? -0.7 : 0.8} brow={tired > 0.5 ? 0.8 : 0} look={[0, -0.4 * tired]} squash={0.35 * tired} hands={tired > 0.5 ? [[-0.3, 0.32, 0.14], [0.3, 0.32, 0.14]] : undefined} wear="phones" /> }} /> : null}
        {first ? <Orbit t={t} at={[0, 1.93, -0.2]} r={0.32} n={5} s={0.15} k={1 - tired} /> : null}
        {second ? <><Guy at={[X2, 0, -0.2]} look={GUY2} pose={seat({ arms: [{ to: [-0.2, 0.86 + 0.012 * tapK(0), 0.42], pole: [-1, -0.4, 0] }, { to: [0.2, 0.86 + 0.012 * tapK(2), 0.42], pole: [1, -0.4, 0] }], head: { roll: 0.05 * Math.sin(t * 7.5) }, face: { smile: -0.6, brow: 0.5, worry: 0.9 } })} eyes={{ pitch: 0.38, open: 0.8 }} hands={[{ i: 0, dir: [0.15, -0.35 + 0.35 * tapK(0), 1], up: [0, 1, 0.3], pose: "open" }, { i: 1, dir: [-0.15, -0.35 + 0.35 * tapK(2), 1], up: [0, 1, 0.3], pose: "open" }]}
          top={{ lid: 1, spin: 3.2 * t, children: <Worm t={t} s={0.38} dance={1.9} beat={2.4} sing={1} eyes={Math.sin(t * 3) > 0 ? 1 : 0} smile={1} hands={[[-0.44, 0.7 + 0.2 * Math.sin(t * 15), 0.1], [0.44, 0.7 - 0.2 * Math.sin(t * 15), 0.1]]} wear="phones bow" /> }} />
          <Orbit t={t * 1.3} at={[X2, 1.95, -0.2]} r={0.34} n={6} s={0.16} />
          {[-0.2, 0.2].map((x, i) => [0, 1, 2].map((j) => { const k = tapK(i * 2); return <Seg key={`${i}${j}`} a={[X2 + x + 0.1 * (j - 1), 0.83 + 0.03 * k, 0.46]} b={[X2 + x + 0.15 * (j - 1), 0.86 + 0.07 * k, 0.5]} r={0.006} mat={fade(SOUND, k)} shadow={false} />; }))}</> : null}
      </Studio>
      <Tag x={540} y={236} on={lab(t, T.gumW - 0.05, T.less - 0.2)} size={62} bg="#C9EDFA">մաստակ</Tag><Tag x={540} y={236} on={lab(t, T.less - 0.15, T.tap - 0.35)} size={62} bg="#C9EDFA">ավելի քիչ</Tag>
      <Tag x={540} y={236} on={lab(t, T.tap, T.noHelp - 0.15)} size={54}>մատներով թխկթխկոց</Tag><Tag x={540} y={236} on={pop(t, T.noHelp - 0.1)} size={60} bg="#FBD9D5" line="#D7263D">չէր օգնում</Tag>
    </>
  );
};
const LU: [number, number][] = [[-0.83, -0.07], [-0.82, 0.09], [-0.52, 0.25], [-0.2, 0.38], [0, 0.31], [0.2, 0.38], [0.52, 0.25], [0.82, 0.09], [0.83, -0.07], [0.44, 0.02], [0, 0.05], [-0.44, 0.02]], LL: [number, number][] = [[-0.83, 0.07], [-0.44, -0.02], [0, -0.05], [0.44, -0.02], [0.83, 0.07], [0.82, -0.09], [0.5, -0.31], [0, -0.43], [-0.5, -0.31], [-0.82, -0.09]];
const Lips: React.FC<{ open: number; wide?: number; gum?: number; t: number }> = ({ open, wide = 1, gum = 0, t }) => {
  const o = clamp01(open), red = gloss("#D8455A", { rough: 0.3 });
  return (
    <group scale={[wide, 1, 1]}>
      <Ball at={[0, -0.02, -0.05]} r={[0.6, 0.05 + 0.34 * o, 0.05]} mat={clay("#5E1524")} shadow={false} />
      <group position={[0, 0.02 + 0.17 * o, 0.0]}>{[-2, -1, 0, 1, 2].map((i) => <RBox key={i} at={[i * 0.17, 0.03 - 0.012 * i * i, 0]} size={[0.16, 0.2, 0.08]} r={0.035} mat={gloss("#FFFFFF")} />)}</group>
      <group position={[0, -0.04 - 0.27 * o, 0.0]}>{[-1.5, -0.5, 0.5, 1.5].map((i) => <RBox key={i} at={[i * 0.16, -0.02 + 0.014 * i * i, 0]} size={[0.15, 0.16, 0.08]} r={0.035} mat={gloss("#FFFFFF")} />)}</group>
      {gum > 0.02 ? <Ball at={[0.16 * Math.sin(t * 4.2), -0.04, 0.07]} r={[0.2 * gum, (0.1 + 0.07 * o) * gum, 0.1 * gum]} mat={gloss(GUM)} /> : null}
      <group position={[0, 0.15 * o, 0]} scale={[1, 1 - 0.15 * o, 1]}><Puff name="ew-lu" pts={LU} at={[0, 0, -0.02]} depth={0.05} bevel={0.075} mat={red} /></group><group position={[0, -0.2 * o, 0]} scale={[1, 1 - 0.1 * o, 1]}><Puff name="ew-ll" pts={LL} at={[0, 0, 0]} depth={0.05} bevel={0.08} mat={red} /></group>
      {[-1, 1].map((q) => <Ball key={q} at={[q * 0.765, -0.025 * o, 0.06]} r={[0.082, 0.08 + 0.17 * o, 0.088]} mat={red} />)}
    </group>
  );
};
const deskGeo = () => build("ew-mdesk", () => {
  const o: Part[] = [{ g: BX(9, 5, 0.1), c: "#2F6E74", at: [0, 2.5, -1.4] }, { g: BX(9, 0.1, 16), c: "#A88A6A", at: [0, -0.05, 6] }];
  for (let i = 0; i < 22; i++) o.push({ g: once("ew-hc", () => new THREE.CylinderGeometry(0.13, 0.13, 5, 10)), c: i % 2 ? "#2A646A" : "#347880", at: [-4 + i * 0.38, 2.5, -1.36] });
  o.push({ g: BX(2.1, 1.25, 0.1, 0.05), c: "#F2C46A", at: [0.1, 2.1, -1.2] }, { g: BX(1.95, 1.1, 0.1, 0.04), c: "#F7CFAF", at: [0.1, 2.1, -1.17] });
  // the desk with its panel, and pipes up to the lips
  o.push({ g: BX(1.15, 0.8, 0.6, 0.05), c: "#F4EAD6", at: [0.32, 0.4, 0] }, { g: BX(1.2, 0.07, 0.7, 0.03), c: "#C98F35", at: [0.32, 0.83, 0.02] }, { g: BX(1.1, 0.34, 0.08, 0.03), c: "#F4EAD6", at: [0.32, 1.02, -0.26], rot: [-0.25, 0, 0] });
  for (let i = 0; i < 5; i++) o.push({ g: SP2(), c: ["#E8604E", "#F2C230", "#7FC4B4", "#E8604E", "#F2C230"][i], at: [-0.04 + 0.18 * i, 1.04, -0.215], s: [0.034, 0.034, 0.02] });
  for (const x of [0.0, 0.32, 0.64]) o.push(stick([x, 0.86, -0.3], [x, 1.55, -1.18], 0.028, 0.028, "#C9CED6"), { g: BX(0.09, 0.02, 0.26, 0.01), c: "#4A4458", at: [x, 0.87, 0.1] });
  return o;
});
const Stool: React.FC<{ at: V3 }> = ({ at }) => <group position={at}><Seg a={[0, 0.05, 0]} b={[0, 0.5, 0]} r={0.035} mat={metal()} /><Lathe at={[0, 0, 0]} name="ew-stb" pts={[[0, 0.06], [0.06, 0.05], [0.2, 0.02], [0.2, 0], [0, 0]]} mat={metal()} /><Lathe at={[0, 0.5, 0]} name="ew-sts" pts={[[0, 0.1], [0.2, 0.1], [0.24, 0.06], [0.22, 0], [0, 0]]} mat={clay("#D7263D", { rough: 0.6 })} /></group>;
const GumMan: React.FC<{ at: V3; t: number; yaw?: number; s?: number; hands: [V3, V3]; run?: number }> = ({ at, t, yaw = 0, s = 1, hands, run = 0 }) => {
  const q = 0.06 * Math.sin(t * 8.5), b = gloss(GUM, { rough: 0.2 }), ink = gloss(INK);
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={s}>
      {[-1, 1].map((e) => <group key={e}><Seg a={[e * 0.13, 0.2, 0]} b={[e * 0.14 + 0.1 * run * Math.sin(t * 16 + (e > 0 ? 3 : 0)), 0.04, 0.05]} r={0.024} mat={ink} /><RBox at={[e * 0.14 + 0.1 * run * Math.sin(t * 16 + (e > 0 ? 3 : 0)), 0.035, 0.09]} size={[0.11, 0.07, 0.19]} r={0.034} mat={clay("#FFFFFF")} /><Seg a={[e * 0.3, 0.46, 0.05]} b={hands[e < 0 ? 0 : 1]} r={0.022} mat={ink} /><Ball at={hands[e < 0 ? 0 : 1]} r={0.052} mat={clay("#FFFFFF")} /></group>)}
      <Ball at={[0, 0.47, 0]} r={[0.36 + q, 0.32 - q, 0.28]} mat={b} /><Ball at={[-0.18, 0.66 - q, 0]} r={[0.16, 0.14, 0.15]} mat={b} /><Ball at={[0.16, 0.7 - q, -0.02]} r={[0.17, 0.15, 0.15]} mat={b} />
      {[-1, 1].map((e) => <group key={e}><Ball at={[e * 0.11, 0.55, 0.245]} r={[0.062, 0.068, 0.04]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[e * 0.1 + 0.015, 0.55, 0.28]} r={[0.032, 0.036, 0.018]} mat={ink} shadow={false} /><Seg a={[e * 0.06, 0.65, 0.255]} b={[e * 0.17, 0.665, 0.235]} r={0.013} mat={ink} shadow={false} /></group>)}
      <Ball at={[0, 0.42, 0.268]} r={[0.07, 0.016 + 0.035 * Math.max(0, Math.sin(t * 8.5)), 0.02]} mat={gloss("#7A2230")} shadow={false} />
    </group>
  );
};
const MouthDesk: React.FC<ShotP> = ({ t, T }) => {
  const come = smooth((t - T.chew + 0.45) / 0.45), sitG = come >= 1, fallK = clamp01((t - T.chew + 0.05) / 0.5), SEAT: V3 = [-0.42, 0.6, 0.3], lev = Math.sin(t * 6), op = sitG ? 0.15 + 0.6 * Math.max(0, Math.sin(t * 8.5)) : 0.12 + 0.75 * Math.abs(Math.sin(t * 5.1)) * (0.6 + 0.4 * Math.sin(t * 2.3)), wide = sitG ? 1 : 0.9 + 0.12 * Math.sin(t * 3.7);
  const cam = shotAt(t, [{ at: 0, c: [-0.2, 1.15, 0], h: 1.6, yaw: 0.35, pitch: 0.06 }, { at: T.asif, dur: 1.8, c: [-0.02, 1.3, -0.2], h: 2.35, yaw: 0.12 }, { at: T.plans - 0.35, dur: 1.0, c: [0.1, 1.98, -0.9], h: 1.5, yaw: -0.1, pitch: 0.02 }, { at: T.chew - 0.75, dur: 0.6, c: [0.05, 1.05, -0.1], h: 2.5, yaw: 0.02, pitch: 0.07 }, { at: T.busy - 0.1, dur: 1.0, c: [0.05, 1.02, 0], h: 2.35, yaw: -0.12 }]);
  const wp = mix3(SEAT, [0.62, 0, 0.78], fallK), out = fallK >= 1, foot = Math.max(0, Math.sin(t * 9));
  return (
    <>
      <Studio view={cam} at={[0, 1.1, -0.2]} area={2.5} floor={false} bg="#2F6E74" ambient={0.84} shade={0.8}>
        <Built g={deskGeo()} />
        <group position={[0.1, 2.12, -1.06]} scale={0.92}><Lips open={op} wide={wide} gum={sitG ? 1 : 0} t={t} /></group>
        {[0, 1, 2].map((i) => { const a = 0.45 * Math.sin(t * (sitG ? 8.5 : 6) + i * 2) * (come > 0 && !sitG ? 0.2 : 1); return <group key={i} position={[0.0 + 0.32 * i, 0.87, 0.1]} rotation={[a, 0, 0]}><Seg a={[0, 0, 0]} b={[0, 0.2, 0]} r={0.014} mat={metal()} /><Ball at={[0, 0.22, 0]} r={0.042} mat={gloss(sitG ? GUM : WC)} /></group>; })}
        <Stool at={[SEAT[0], 0, SEAT[2]]} />
        {fallK <= 0 ? <Worm t={t} at={SEAT} yaw={0.55} s={0.78} dance={0.7} sing={1} eyes={Math.sin(t * 2.3) > 0 ? 0 : 1} hands={[[0.3, 0.6 + 0.08 * lev, 0.42], [0.52, 0.56 - 0.08 * lev, 0.12]]} wear="phones bow" /> : <Worm t={t} at={[wp[0], wp[1] + 0.55 * Math.sin(Math.PI * fallK), wp[2]]} yaw={out ? -0.45 : 0} s={0.78} dance={0.1} roll={out ? 0.05 : 1.2 * Math.sin(Math.PI * fallK)} eyes={1} look={[-0.7, 0.3]} smile={-0.8} brow={out ? -0.7 : 0.9} hands={out ? [[-0.16, 0.36, 0.2], [0.16, 0.38, 0.21]] : [[-0.45, 0.8, 0.1], [0.45, 0.8, 0.1]]} squash={0.12 * foot * (out ? 1 : 0)} wear="phones bow" />}
        {come > 0.01 ? <GumMan t={t} at={sitG ? [SEAT[0], 0.53, SEAT[2]] : [lerp(-2.0, SEAT[0], come), 0.53 * smooth(come * 1.3 - 0.3) + 0.25 * Math.sin(Math.PI * come), SEAT[2]]} yaw={0.6} s={0.95} run={sitG ? 0 : 1} hands={sitG ? [[0.18, 0.44 + 0.07 * lev, 0.42], [0.48, 0.44 - 0.07 * lev, 0.22]] : [[-0.45, 0.5, 0.1], [0.5, 0.52, 0.15]]} /> : null}
        <Rise t={t} at={[-0.42, 1.5, 0.3]} n={5} h={0.7} w={0.4} s={0.2} k={1 - smooth((t - T.chew + 0.3) / 0.2)} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.asif + 0.1)} size={44}>հնարավոր բացատրություն</Tag>
      <Tag p={[0.1, 1.42, -1.1]} view={cam} on={lab(t, T.plans - 0.1, T.chew - 0.8)} size={50} bg="#FFD43B">բերանի շարժումներ</Tag>
      <Tag p={[SEAT[0], 0.3, SEAT[2]]} view={cam} dy={40} on={pop(t, T.busy)} size={50} bg="#C9EDFA">զբաղված է</Tag>
    </>
  );
};

// ================================================================ a task that absorbs, and one that is too hard
const yardGeo = () => build("ew-yard", () => {
  const o: Part[] = [{ g: BX(16, 0.1, 22), c: "#CDB79C", at: [0, -0.05, 3] }];
  for (let i = 0; i < 60; i++) o.push({ g: BX(0.7, 0.02, 0.5, 0.01), c: ["#D8C4AB", "#C4AC90", "#D1BCA2"][i % 3], at: [-3.6 + (i % 12) * 0.74 + (Math.floor(i / 12) % 2) * 0.35, 0.002, -1.6 + Math.floor(i / 12) * 0.54] });
  // the table and an open backgammon board
  o.push({ g: CY(0.62, 0.06, 40), c: "#A5683A", at: [0, 0.7, 0], }, { g: CY(0.07, 0.68, 16), c: "#7A4B2C", at: [0, 0.34, 0] }, { g: BX(0.8, 0.05, 0.62, 0.012), c: "#6B3E22", at: [0, 0.755, 0] }, { g: BX(0.37, 0.02, 0.55), c: "#E8C48F", at: [-0.195, 0.775, 0] }, { g: BX(0.37, 0.02, 0.55), c: "#E8C48F", at: [0.195, 0.775, 0] });
  const tri = once("ew-tr", () => { const s = new THREE.Shape([new THREE.Vector2(-0.026, 0), new THREE.Vector2(0.026, 0), new THREE.Vector2(0, 0.22)]); return new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false }); });
  for (let i = 0; i < 12; i++) for (const q of [-1, 1]) o.push({ g: tri, c: (i + (q > 0 ? 1 : 0)) % 2 ? "#8E3B2B" : "#3F2A1E", at: [-0.35 + i * 0.058 + (i > 5 ? 0.062 : 0), 0.786, q * 0.265], rot: [q > 0 ? -Math.PI / 2 : Math.PI / 2, 0, 0] });
  for (const [i, q, n, c] of [[0, 1, 4, 0], [5, 1, 3, 1], [8, 1, 2, 0], [11, 1, 4, 1], [2, -1, 3, 1], [6, -1, 4, 0], [9, -1, 2, 1]]) for (let j = 0; j < n; j++) o.push({ g: CY(0.026, 0.016, 20), c: c ? "#FBF3E4" : "#2B2530", at: [-0.35 + i * 0.058 + (i > 5 ? 0.062 : 0), 0.798, q * (0.24 - j * 0.053)] });
  for (const x of [-0.88, 0.88]) o.push({ g: BX(0.42, 0.05, 0.42, 0.02), c: "#8A5A3A", at: [x, 0.43, 0] }, ...[-0.16, 0.16].flatMap((a) => [-0.16, 0.16].map((b): Part => ({ g: CY(0.02, 0.42, 10), c: "#6B4A30", at: [x + a, 0.21, b] }))));
  // a line with washing
  o.push(stick([-3.2, 2.5, -2.2], [3.2, 2.6, -2.2], 0.01, 0.01, "#FFFFFF"));
  [["#FFFFFF", 0.5], ["#5B8DEF", 0.36], ["#F2C230", 0.42], ["#E4738F", 0.36], ["#FFFFFF", 0.55]].forEach(([c, w], i) => o.push({ g: BX(w as number, 0.5 + 0.1 * (i % 2), 0.02, 0.008), c: c as string, at: [-2.2 + i * 0.72 + (i > 2 ? 0.75 : 0), 2.24, -2.2] }));
  return o;
});
const Suitcase: React.FC<{ at: V3; s?: number; rot?: V3 }> = ({ at, s = 1, rot }) => <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[0.34, 0.24, 0.12]} r={0.03} mat={clay("#A5683A", { rough: 0.6 })} />{[-0.1, 0.1].map((x) => <RBox key={x} at={[x, 0, 0]} size={[0.03, 0.245, 0.125]} r={0.004} mat={clay("#E3B34C")} />)}<mesh position={[0, 0.13, 0]} material={gloss(INK)}><torusGeometry args={[0.045, 0.011, 8, 20, Math.PI]} /></mesh></group>;
const Yard: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.task.start, bored = smooth((t - T.absorb) / 0.6), leave = smooth((t - T.notHard - 0.15) / 0.65), walkX = clamp01((t - T.notHard - 0.75) / 1.3), shut = smooth((t - T.notHard - 0.55) / 0.4), HX: V3 = [-0.86, 0, 0], roll = clamp01((t - s0 - 0.35) / 0.8);
  const cam = shotAt(t, [{ at: 0, c: [0.1, 1.1, 0], h: 1.75, yaw: -0.3, pitch: 0.16 }, { at: s0, dur: 1.7, c: [-0.04, 1.12, 0], h: 1.95, yaw: -0.05, pitch: 0.12 }, { at: T.notHard, dur: 1.5, c: [-0.06, 0.95, 0], h: 2.2, yaw: 0.1, pitch: 0.1 }]);
  const pose: ToyPose = { hip: -0.32, lean: 0.24, feet: [{ p: [-0.12, 0, 0.3] }, { p: [0.12, 0, 0.34] }], arms: [{ to: [-0.12, 1.0, 0.44], pole: [-1, -0.5, 0] }, { to: [0.1, 0.92 + 0.12 * Math.sin(Math.PI * roll), 0.5], pole: [1, -0.5, 0] }], head: { pitch: 0.1, yaw: -0.1 }, face: { smile: 0.8, brow: 0.6, open: 0.12, blush: 0.6 } };
  const old: ToyPose = { hip: -0.32, lean: 0.1, feet: [{ p: [-0.12, 0, 0.3] }, { p: [0.12, 0, 0.34] }], arms: [{ to: [-0.14, 0.86, 0.42], pole: [-1, -0.4, 0] }, { to: [0.06, 1.28 + 0.02 * Math.sin(t * 4), 0.26], pole: [1, -0.7, 0] }], head: { pitch: 0.12, roll: 0.05 * Math.sin(t * 2) }, face: { smile: 0.4, brow: 0.2, worry: 0.5 } };
  const hp = new THREE.Vector3(0, 0.29, 0).applyMatrix4(headOf(HX, 1.3, pose)), away = mix3([hp.x, hp.y, hp.z], [-1.0, 0.0, 0.62], leave), wm: V3 = [away[0] + 1.35 * walkX, away[1] + 0.35 * Math.sin(Math.PI * leave), away[2] + 0.1 * walkX];
  const dice = (q: number): V3 => { const u = roll; return [lerp(-0.4, 0.12 + 0.12 * q, u), 0.8 + 0.32 * Math.abs(Math.cos(u * 7.8)) * (1 - u), lerp(0.1, 0.06 - 0.14 * q, u)]; };
  return (
    <>
      <Studio view={cam} at={[0, 0.9, -0.3]} area={3.2} floor={false} bg="#CDE8F7" ambient={0.88} shade={0.78} keyDir={[2.6, 6, 4.5]}>
        <Sky c={["#FDF0DD", "#CDE8F7", "#8CC5EA"]} /><Built g={yardGeo()} />
        <group position={[1.5, 0, -1.8]} scale={0.8}><Built g={housesGeo()} /><Built g={glassGeo(true)} mat={painted(0.2, { tint: "#9FC2D6", env: 0.9 })} shadow={false} /><Built g={glassGeo(false)} mat={painted(0.15, { tint: "#A9C9DA", env: 1 })} shadow={false} /></group>
        <group position={[1.55, -0.05, -1.1]} scale={1.15}><mesh geometry={trunk()} material={clay("#8A5F3F", { rough: 0.9 })} castShadow /><mesh geometry={crown()} material={clay("#6FB054", { rough: 0.9 })} castShadow receiveShadow /></group>
        <Guy at={HX} yaw={1.3} look={HERO} pose={pose} eyes={{ pitch: -0.25, yaw: 0.12 * Math.sin(t * 3) }} hands={[{ i: 0, dir: [0.4, 0.5, 0.9], up: [-0.8, 0.3, 0], pose: "open" }, { i: 1, dir: [0, -0.3, 1], up: [0, 1, 0.2], pose: "open" }]} top={{ lid: 1 - shut, spin: 1.2 * t * (1 - bored), children: leave < 0.02 ? <Worm t={t} yaw={-1.0} s={0.37} dance={1 - bored} sing={(1 - bored) * 0.9} eyes={bored > 0.5 ? 0.6 : 1} smile={bored > 0.5 ? -0.7 : 0.9} brow={0.5} roll={0.15 * bored} hands={bored > 0.5 ? [[-0.14, 0.5, 0.2], [0.3, 0.3, 0.12]] : [[-0.42, 0.85, 0.1], [0.42, 0.85, 0.1]]} wear="phones bow" /> : null }} />
        {leave >= 0.02 ? <group><Worm t={t} at={wm} s={lerp(0.37, 0.55, leave)} crawl={walkX > 0 ? walkX * 3.2 : undefined} face={walkX > 0 ? 0.8 : 0} dance={0} eyes={0.65} smile={-0.8} brow={0.7} look={[0.2, -0.3]} wear="phones" /><Suitcase at={[wm[0] - 0.17, wm[1] + lerp(0.3, 0.33, leave), wm[2] + 0.02]} s={0.62} rot={[0, 0.2, 0.1 * Math.sin(t * 12)]} /></group> : null}
        <Guy at={[0.88, 0, 0]} yaw={-1.3} look={{ top: "#B8543E", hair: "#D9D4CE", style: "short", logo: false }} pose={old} eyes={{ pitch: -0.22, open: 0.75 }} hands={[{ i: 0, dir: [0.3, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.5, 0.8, 0.2], up: [0.3, 0.1, 1], pose: "open" }]} onHead={<><Lathe at={[0, 0.13, -0.01]} name="ew-kep" pts={[[0.215, 0], [0.225, 0.05], [0.2, 0.12], [0.1, 0.16], [0, 0.165]]} mat={clay("#5E5468", { rough: 0.9 })} /><Ball at={[0, 0.15, 0.2]} r={[0.15, 0.018, 0.09]} rot={[0.15, 0, 0]} mat={clay("#5E5468", { rough: 0.9 })} />{[-1, 1].map((q) => <Ball key={q} at={[q * 0.045, -0.062, 0.196]} r={[0.055, 0.02, 0.02]} rot={[0, 0, -q * 0.3]} mat={clay("#EDE9E4", { rough: 0.9 })} />)}</>} />
        {[0, 1].map((q) => <group key={q} position={dice(q)} rotation={[roll * 9 + q, roll * 6, roll * 7 * (1 - roll)]}><RBox at={[0, 0, 0]} size={[0.045, 0.045, 0.045]} r={0.009} mat={gloss("#FFFFFF")} />{[[0, 0.023, 0], [0.012, 0, 0.023], [-0.012, 0.01, 0.023], [0.023, 0, 0]].map((p, i) => <Ball key={i} at={p as V3} r={0.0055} mat={clay("#D7263D")} shadow={false} />)}</group>)}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.absorb - 0.1)} size={56} bg="#C6EBC9">կլանող զբաղմունք</Tag><Tag x={850} y={1070} on={pop(t, T.absorb)} size={34}>օրինակ</Tag>
    </>
  );
};
const HARD = "800000000003600000070090200050007000000045700000100030001000068008500010090000400";
const studyGeo = () => build("ew-study", () => {
  const o: Part[] = [{ g: BX(9, 5, 0.1), c: "#46507E", at: [0, 2.5, -1.5] }, { g: BX(9, 0.1, 16), c: "#8A6A54", at: [0, -0.05, 6] }];
  for (let i = 0; i < 14; i++) o.push({ g: BX(0.34, 5, 0.012), c: "#4C5788", at: [-4.4 + 0.68 * i, 2.5, -1.445] });
  o.push({ g: BX(1.72, 1.72, 0.05, 0.02), c: "#E8D9BC", at: [0, 1.82, -1.05] }, stick([-0.75, 2.75, -1.12], [-1.05, 0, -0.85], 0.035, 0.035, "#A5683A"), stick([0.75, 2.75, -1.12], [1.05, 0, -0.85], 0.035, 0.035, "#A5683A"), { g: BX(1.9, 0.07, 0.16, 0.015), c: "#A5683A", at: [0, 0.93, -1.0] });
  o.push({ g: BX(2.0, 0.07, 0.75, 0.02), c: "#A5683A", at: [0, 0.72, 0.4] }, { g: BX(0.08, 0.7, 0.6), c: "#7A4B2C", at: [-0.9, 0.35, 0.4] }, { g: BX(0.08, 0.7, 0.6), c: "#7A4B2C", at: [0.9, 0.35, 0.4] });
  o.push({ g: BX(0.95, 1.2, 0.03), c: "#6C84CE", at: [1.75, 2.3, -1.44] }, { g: SP2(), c: "#FFF3C9", at: [1.6, 2.6, -1.42], s: [0.12, 0.12, 0.02] }); for (const [x, y, w, h] of [[0, 0.6, 1.05, 0.07], [0, -0.6, 1.1, 0.08], [-0.48, 0, 0.07, 1.2], [0.48, 0, 0.07, 1.2], [0, 0, 0.04, 1.2], [0, 0.05, 0.95, 0.04]]) o.push({ g: BX(w, h, 0.07, 0.012), c: "#EDEBFA", at: [1.75 + x, 2.3 + y, -1.41] });
  for (const y of [1.5, 2.15, 2.8]) { o.push({ g: BX(1.0, 0.05, 0.3, 0.01), c: "#A5683A", at: [-1.7, y, -1.32] }); for (let i = 0; i < 8; i++) { const h = 0.28 + 0.14 * random(`sb${y}${i}`); o.push({ g: BX(0.085, h, 0.2, 0.008), c: ["#C97B5E", "#7E9BB5", "#D9B66A", "#8FA98B", "#B9677A"][Math.floor(random(`sq${y}${i}`) * 5)], at: [-2.1 + i * 0.1, y + 0.03 + h / 2, -1.32] }); } }
  for (let i = 0; i < 7; i++) o.push({ g: SP2(), c: "#FBF6EC", at: [[-0.72, -0.6, -0.8, 0.5, 0.66, 0.78, -0.45][i], 0.79, [0.4, 0.5, 0.56, 0.5, 0.58, 0.42, 0.62][i]], s: [0.055, 0.045, 0.05] });
  return o;
});
const Sudoku: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.contrary + 0.1) / 0.6), pops = [T.contrary + 0.1, T.contrary + 0.45, T.moreW - 0.3, T.moreW - 0.05, T.worms - 0.1, T.worms + 0.2, T.worms + 0.5], spots: [V3, number][] = [[[-0.13, 0, 0.02], 0.3], [[0.13, 0, 0.02], 0.3]], outs: [V3, number, number][] = [[[-0.62, 2.68, -1.02], 0.6, 0.15], [[0.62, 2.68, -1.02], 0.6, -0.15], [[-0.72, 0.76, 0.3], 0.52, 0.3], [[0.72, 0.76, 0.3], 0.52, -0.3], [[0, 2.68, -1.02], 0.62, 0]];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.4, 0], h: 1.6, yaw: 0.3, pitch: 0.08 }, { at: T.tooHard - 0.1, dur: 1.6, c: [0, 1.62, -0.1], h: 1.9, yaw: 0.08, pitch: 0.07 }, { at: T.contrary, dur: 2.0, c: [0, 1.93, -0.3], h: 2.65, yaw: -0.08, pitch: 0.06 }]);
  const pose: ToyPose = { hip: -0.33, lean: 0.12, feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], arms: [{ to: k > 0.3 ? [-0.25, 1.26, 0.22] : [-0.2, 0.8, 0.42], pole: [-1, -0.5, 0] }, { to: k > 0.3 ? [0.25, 1.26, 0.22] : [0.1 + 0.02 * Math.sin(t * 13), 0.84, 0.44], pole: [1, -0.5, 0] }], head: { pitch: 0.08, roll: 0.04 * Math.sin(t * 9) * k }, face: { smile: -0.9, open: 0.3 * k, brow: k > 0.3 ? 0.6 : -0.6, worry: k > 0.3 ? 1 : 0, sweat: t * 0.8, blush: 0.9 } };
  return (
    <>
      <Studio view={cam} at={[0, 1.2, -0.3]} area={2.6} floor={false} bg="#46507E" ambient={0.72} shade={0.84} keyColor="#FFE8C6">
        <Built g={studyGeo()} />
        <mesh position={[0, 1.82, -1.022]} material={canvasMat("ew-sudoku", 900, 900, (g) => { g.fillStyle = "#FFFDF6"; g.fillRect(0, 0, 900, 900); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2E2933"; g.font = "800 74px NotoArm"; for (let i = 0; i < 81; i++) if (HARD[i] !== "0") g.fillText(HARD[i], 50 + (i % 9) * 100, 55 + Math.floor(i / 9) * 100); for (let i = 0; i <= 9; i++) { g.lineWidth = i % 3 ? 4 : 13; g.strokeStyle = "#2E2933"; const p = Math.max(6, Math.min(894, i * 100)); g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 900); g.moveTo(0, p); g.lineTo(900, p); g.stroke(); } })} receiveShadow><planeGeometry args={[1.62, 1.62]} /></mesh>
        <RBox at={[0, 0.762, 0.42]} size={[0.44, 0.012, 0.34]} r={0.004} mat={clay("#FFFDF6")} />
        <Guy at={[0, 0.02, -0.18]} look={HERO} pose={pose} eyes={{ pitch: k > 0.3 ? 0.36 : -0.3, open: k > 0.3 ? 1 : 0.6, cross: k > 0.3 ? 0.08 : 0 }} hands={k > 0.3 ? [{ i: 0, dir: [0.35, 1, 0.1], up: [-1, 0.2, 0], pose: "open" }, { i: 1, dir: [-0.35, 1, 0.1], up: [1, 0.2, 0], pose: "open" }] : [{ i: 0, dir: [0.4, -0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.3, -0.3, 1], up: [0, 1, 0], pose: "fist" }]}
          top={{ lid: 1, spin: 3 * t, children: <><Worm {...singer(t, { s: 0.37 })} at={[0, 0, k * 0.06]} />{spots.map(([p, s], i) => <Worm key={i} t={t + i * 0.3} at={[p[0], 0, p[2] - 0.05]} s={s * pop(t, pops[i])} yaw={-p[0] * 2} sing={1} eyes={i} wear="phones" />)}</> }} />
        {k < 0.3 ? <Seg a={[0.1, 0.9, 0.3]} b={[0.02, 0.78, 0.38]} r={0.011} mat={gloss("#F2C230")} /> : null}
        {outs.map(([p, s, y], i) => <Worm key={i} t={t + 0.21 * i} at={p} s={s * pop(t, pops[i + 2])} yaw={y} sing={1} eyes={i % 2} hands={[[-0.36, 0.72, 0.12], [0.36, 0.72, 0.12]]} wear={i % 2 ? "phones" : "phones bow"} />)}
        <Rise t={t} at={[0, 1.95, -0.1]} n={9} h={1.0} w={0.95} s={0.18} k={k} sp={0.55} />
        <pointLight position={[0.8, 1.5, 0.8]} color="#FFC98A" intensity={1.0} distance={3} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.tooHard)} size={60} bg="#FBD9D5" line="#D7263D">չափից դժվար</Tag>
    </>
  );
};

// ================================================================ to the end of the song: the last station; the missing car; two songs, one of them cut short
const Singer: React.FC<{ x: number; at: V3; t: number }> = ({ x, at, t }) => {
  const HP: V3 = [x, 0, -0.42], base: ToyPose = { hip: -0.3, lean: 0.16, side: 0.05 * Math.sin(t * 4.2), feet: [{ p: [-0.1, 0, 0.36] }, { p: [0.1, 0, 0.36] }], head: { pitch: -0.12, roll: 0.09 * Math.sin(t * 4.2), yaw: 0.22 }, face: { smile: 0.7, open: 0.45 + 0.4 * Math.abs(Math.sin(t * 5.3)), brow: 0.9, blush: 0.9 } };
  const m = new THREE.Vector3(0.07, -0.13, 0.3).applyMatrix4(headOf([0, 0, 0], 0, base)), hand: V3 = [m.x + 0.05, m.y - 0.1, m.z + 0.02];
  const pose: ToyPose = { ...base, arms: [{ to: [-0.34, 0.98 + 0.05 * Math.sin(t * 4.2), 0.3], pole: [-1, -0.4, 0] }, { to: hand, pole: [1, -0.7, 0] }] };
  return (
    <Guy at={HP} look={HERO} pose={pose} eyes={{ open: 0.55, pitch: 0.1, yaw: 0.2 }} hands={[{ i: 0, dir: [-0.5, 0.8, 0.4], up: [0.3, 0.2, 1], pose: "open" }, { i: 1, dir: [-0.5, 0.7, -0.1], up: [0.2, 0.3, 1], pose: "fist" }]}>
      <Seg a={[hand[0] + 0.02, hand[1] - 0.05, hand[2] + 0.02]} b={[m.x, m.y, m.z]} r={0.017} r2={0.022} mat={gloss("#3B3642")} /><Ball at={[m.x - 0.008, m.y + 0.022, m.z - 0.004]} r={0.04} mat={metal("#B9BFCA", { rough: 0.5 })} />
    </Guy>
  );
};
const Terminus: React.FC<ShotP> = ({ t, T }) => {
  const s0 = T.finish.start, run = smooth((t - s0 + 0.25) / (T.toEnd - s0 + 0.5)), x0 = lerp(0.42, 0.95, run), cx = x0 - 2 * PITCHX, off = smooth((t - T.helps + 0.45) / 0.45), go = clamp01((t - T.helps - 0.05) / 1.1);
  const cam = shotAt(t, [{ at: 0, c: [-0.2, 1.1, 0.1], h: 1.6, yaw: -0.3, pitch: 0.14 }, { at: s0, dur: 2.2, c: [0.34, 1.08, 0.1], h: 2.02, yaw: -0.06, pitch: 0.15 }, { at: T.helps - 0.3, dur: 1.3, c: [0.46, 1.06, 0.2], h: 1.8, yaw: 0.06, pitch: 0.15 }]);
  const w: V3 = [lerp(cx, cx + 0.1, off) + 0.62 * go, TY + lerp(0.265, 0, off) + 0.16 * Math.sin(Math.PI * off), lerp(0.34, 0.6, off)];
  return (
    <>
      <Studio view={cam} {...PSTUD}>
        <Built g={playGeo()} />
        <Singer x={-0.62} at={[0, 1, 0.3]} t={t} />
        {[1.08, 1.4].map((x) => <Seg key={x} a={[x, TY, 0.06]} b={[x, TY + 0.62, 0.06]} r={0.016} mat={clay("#7A4B2C")} />)}<Board at={[1.24, TY + 0.6, 0.08]} w={0.52} h={0.25} text="վերջ" c="#FFD43B" />
        <RBox at={[1.3, TY + 0.09, 0.34]} size={[0.07, 0.16, 0.26]} r={0.02} mat={gloss("#D7263D")} />{[-0.07, 0.07].map((z) => <Ball key={z} at={[1.255, TY + 0.1, 0.34 + z]} r={0.026} mat={gloss("#FFF7EE")} />)}
        {KIND.map((k, i) => <CarT key={i} at={[x0 - i * PITCHX, TY + 0.01, 0.34]} k={k} />)}
        <Puffs t={t} at={[x0 + 0.1, TY + 0.34, 0.34]} k={1 - 0.7 * run} />
        <Worm t={t} at={w} s={0.42} dance={go > 0 ? 0 : 1.1} sing={go > 0 ? 0 : 1} crawl={go > 0 && go < 1 ? go * 2.6 : undefined} face={go > 0 && go < 1 ? 0.8 : 0} smile={0.8} brow={0.3} look={[go > 0 ? 0.3 : 0, 0]} hands={go >= 1 ? [[-0.3, 0.44, 0.14], [0.36, 0.86 + 0.08 * Math.sin(t * 11), 0.12]] : undefined} wear="phones bow" />
        {off > 0.1 ? <Suitcase at={[w[0] - 0.16, w[1] + 0.13, w[2] + 0.07]} s={0.55 * off} rot={[0, 0.2, 0.08 * Math.sin(t * 12) * (go < 1 ? 1 : 0)]} /> : null}
        <Rise t={t} at={[-0.35, TY + 0.55, 0.1]} n={6} h={0.5} w={0.35} s={0.13} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.toEnd - 0.35)} size={62} bg="#DDF3A8">մինչև վերջ</Tag>
    </>
  );
};
const Missing: React.FC<ShotP> = ({ t, T }) => {
  const put = smooth((t - T.half + 0.1) / 0.55), ok = clamp01((t - T.half - 0.4) / 0.25), G = -0.06;
  const cam = shotAt(t, [{ at: 0, c: [G, 1.12, 0.2], h: 1.6, yaw: 0.3, pitch: 0.14 }, { at: T.maybe - 0.1, dur: 1.8, c: [G, 1.12, 0.2], h: 1.36, yaw: 0.02, pitch: 0.13 }]);
  return (
    <>
      <Studio view={cam} {...PSTUD}>
        <Built g={playGeo()} />
        {([[0, 0.84], [1, 0.4], [1, -0.52], [2, -0.92]] as [number, number][]).map(([k, x]) => <CarT key={x} at={[x, TY + 0.01, 0.34]} k={k} />)}
        <BrainToy at={[G, TY - 0.01, 0.06]} scale={0.7} pose={{ hop: 0.06 * ok * Math.abs(Math.sin(t * 7)), roll: 0.05 * Math.sin(t * 3) * (1 - ok), arms: ok > 0.5 ? [[-0.52, 0.42 + 0.06 * Math.sin(t * 9), 0.2], [0.52, 0.42 - 0.06 * Math.sin(t * 9), 0.2]] : [[-0.34, lerp(0.34, -0.24, put), 0.46], [0.34, lerp(0.34, -0.24, put), 0.46]], face: { eyes: ok > 0.5 ? 0 : 1, look: [0, -0.5], smile: ok > 0.5 ? 1 : -0.7, brow: ok > 0.5 ? 0.6 : -0.5, worry: ok > 0.5 ? 0 : 1 } }} />
        <CarT at={[G, TY + 0.01 + 0.44 * (1 - put), lerp(0.5, 0.34, put)]} k={2} />
        <Rise t={t} at={[G, TY + 0.72, 0.2]} n={6} h={0.4} w={0.45} s={0.12} k={ok} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.maybe)} size={50}>հնարավոր բացատրություն</Tag>
    </>
  );
};
const HalfTest: React.FC<ShotP> = ({ t, T }) => {
  const inn = smooth((t - T.tested + 0.1) / 0.9), up = 0.42, rows: [string, number, number, number[], number][] = [["ամբողջ", up, -0.12, [0, 1, 2, 1, 2], T.tested], ["կիսատ", 0, 0.42, [0, 1], T.half2 - 0.1]];
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.2, 0.1], h: 1.7, yaw: 0.22, pitch: 0.2 }, { at: T.tested - 0.1, dur: 2.0, c: [0, 1.18, 0.1], h: 2.0, yaw: 0.0, pitch: 0.2 }]);
  return (
    <>
      <Studio view={cam} {...PSTUD}>
        <Built g={playGeo()} />
        <RBox at={[0, TY + up - 0.03, -0.12]} size={[2.5, 0.05, 0.36]} r={0.015} mat={clay("#FBF3E4")} />{[-1.1, 1.1].map((x) => <RBox key={x} at={[x, TY + up / 2 - 0.03, -0.16]} size={[0.07, up, 0.2]} r={0.01} mat={clay("#D9C3A0")} />)}
        {rows.map(([name, y, z, ks, at], r) => { const k = r ? smooth((t - at) / 0.7) : inn, x0 = 0.92 - 2.4 * (1 - k); return (
          <group key={name}>
            {ks.map((q, i) => <CarT key={i} at={[x0 - i * 0.325, TY + y + 0.01, z]} k={q} s={0.82} />)}
            {r ? [2, 3, 4].map((i) => <mesh key={i} position={[0.92 - i * 0.325, TY + 0.13, z]} material={fade("#8E7BB8", 0.32 * k)}><boxGeometry args={[0.26, 0.15, 0.13]} /></mesh>) : null}
            <Board at={[-0.76, TY + y + 0.13, z + 0.06]} rot={[0, 0.08, 0]} w={0.52} h={0.2} text={name} c={r ? "#CDBDF7" : "#DDF3A8"} s={pop(t, at + 0.2)} />
            {[0, 1, 2].map((i) => <Worm key={i} t={t + 0.3 * i + r} at={[0.6 - i * 0.325, TY + y + (r ? 0 : 0.225), z + (r ? 0.17 : 0)]} s={0.33 * pop(t, T.notMore - 0.25 + 0.16 * i)} sing={0.8} eyes={i % 2} yaw={0.1 * (1 - i)} wear={i % 2 ? "phones" : "phones bow"} />)}
          </group>); })}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.notMore)} size={56} bg="#FBD9D5" line="#D7263D">ոչ ավելի հաճախ</Tag><Tag x={880} y={340} on={pop(t, T.tested + 0.3)} size={34}>սխեմա</Tag>
    </>
  );
};
const WhyOpen: React.FC<ShotP> = ({ t, T }) => {
  const q = pop(t, T.reason - 0.1), sh = smooth((t - T.reason + 0.15) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0.1], h: 1.5, yaw: -0.3, pitch: 0.12 }, { at: T.soTry - 0.1, dur: 1.8, c: [-0.06, 1.2, 0.1], h: 1.92, yaw: -0.04, pitch: 0.12 }]);
  return (
    <>
      <Studio view={cam} {...PSTUD}>
        <Built g={playGeo()} />
        <Singer x={-0.6} at={[0, 1, 0.3]} t={t} />
        <BrainToy at={[0.5, TY - 0.01, 0.24]} scale={0.62} yaw={-0.12} pose={{ roll: 0.1 * Math.sin(t * 2.4), arms: [[lerp(-0.5, -0.62, sh), lerp(-0.1, 0.2, sh), 0.24], [lerp(0.5, 0.62, sh), lerp(-0.1, 0.2, sh), 0.24]], face: { eyes: 1, look: [0, sh > 0.5 ? 0.7 : 0], smile: lerp(0.7, -0.2, sh), brow: 0.7, worry: 0.5 * sh } }} />
        {q > 0.02 ? <group position={[0.52, TY + 0.98 + 0.02 * Math.sin(t * 3), 0.2]} rotation={[0, 0, 0.1 * Math.sin(t * 2.2)]} scale={q}><Tube name="ew-why" pts={[[-0.1, 0.1, 0], [-0.06, 0.19, 0], [0.04, 0.21, 0], [0.11, 0.13, 0], [0.07, 0.04, 0], [0, -0.02, 0], [0, -0.09, 0]]} r={0.03} mat={gloss("#E4738F")} /><Ball at={[0, -0.17, 0]} r={0.036} mat={gloss("#E4738F")} /></group> : null}
        <Rise t={t} at={[-0.35, TY + 0.55, 0.1]} n={5} h={0.45} w={0.3} s={0.12} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.reason)} size={54}>պատճառը պարզ չէ</Tag>
    </>
  );
};

// ================================================================ takeaway: the brain has fallen asleep next to the stop button
const Forgot: React.FC<ShotP> = ({ t, T }) => {
  const nod = smooth((t - T.just + 0.2) / 0.5), br = Math.sin(t * 3);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.66, 0], h: 0.92, yaw: 0.24, pitch: 0.2 }, { at: T.take.start, dur: 1.8, c: [0, 1.66, 0], h: 0.86, yaw: 0.02, pitch: 0.2 }, { at: T.just - 0.1, dur: 1.2, c: [0, 1.62, 0], h: 1.16, yaw: -0.12, pitch: 0.16 }, { at: T.end, dur: 1.2, c: [0, 1.51, 0], h: 1.3, yaw: -0.05, pitch: 0.15 }]);
  const pose = bedPose({ head: { roll: 0.03 * Math.sin(t * 2), pitch: -0.03 }, face: { smile: -0.5, brow: 0.1, worry: 0.8, blush: 0.25 } });
  return (
    <>
      <NightStudio view={cam} at={[0, 1.2, 0]} area={1.7}>
        <Bed t={t} clock="05:40" pose={pose} eyes={{ open: 0.6, pitch: 0.4, yaw: 0.14 * Math.sin(t * 1.4) }} top={{ lid: 1, spin: spinAt(t), children: <>
          <BrainToy at={[-0.095, 0, 0.01]} scale={0.27} yaw={0.12} pose={{ hop: nod > 0.5 ? -0.09 + 0.01 * br : 0.05 * Math.abs(Math.sin(t * 6.5)), roll: 0.34 * nod + 0.08 * Math.sin(t * 6.5) * (1 - nod), arms: nod > 0.4 ? [[-0.42, -0.28, 0.2], [0.42, -0.3, 0.24]] : [[-0.5, 0.3 + 0.1 * Math.sin(t * 6.5), 0.2], [0.44, 0.2 - 0.1 * Math.sin(t * 6.5), 0.3]], face: { eyes: nod > 0.45 ? 0 : 1, smile: 0.8, open: nod > 0.6 ? 0.18 + 0.12 * br : 0.3 * (1 - nod) } }} />
          <Worm {...singer(t, { s: 0.35, dance: 1.2, look: [-0.7, -0.1] })} at={[0.085, 0, -0.01]} />
          <Orbit t={t} at={[0, 0.25, 0]} r={0.29} n={5} s={0.12} />
          <group position={[0.0, -0.068, 0.258]} rotation={[Math.PI / 2 - 0.2, 0, 0]} scale={0.86 + 0.1 * Math.max(0, Math.sin(t * 7))}><Lathe at={[0, -0.012, 0]} name="ew-stop" pts={[[0, 0.03], [0.062, 0.03], [0.07, 0.02], [0.072, 0], [0, 0]]} mat={gloss("#F4F1EA")} /><Ball at={[0, 0.018, 0]} r={[0.053, 0.022, 0.053]} mat={gloss("#E3203F", { emissive: "#FF3355", glow: r10(0.3 + 0.3 * Math.max(0, Math.sin(t * 7))) })} /><RBox at={[0, 0.04, 0]} size={[0.036, 0.008, 0.036]} r={0.003} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.4 })} shadow={false} /></group>
        </> }} />
      </NightStudio>
      <Zs p={[-0.16, 1.86, 0.15]} view={cam} t={t} on={nod} s={0.45} />
    </>
  );
};

const HOOK = "Ինչո՞ւ է երգը|գլխումդ պտտվում", CLOSE = "Ուղեղդ մոռացել է|կանգնեցնել երգը";
const SceneRaw: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT(), T = useMemo(() => times(S), [S]), end = T.end + 0.6;
  // [from, shot, hard cut]
  const plan: [number, React.FC<ShotP>, boolean?][] = [[-1, Night], [T.sameP - 0.15, Shower, true], [T.again - 0.12, Bus, true], [T.again2 - 0.12, Scratch, true], [T.why - 0.22, NightWhy, true], [T.name.start - 0.05, Name], [T.fin - 0.2, Finland], [T.ten - 0.15, Sauna], [T.gap.start - 0.05, Library], [T.study - 0.25, Bridges], [T.fam2 - 0.15, Cross], [T.cortex - 0.1, Scan], [T.unf2 - 0.15, Edge],
    [T.chorus.start - 0.05, Train], [T.times3 - 0.15, Passing], [T.mem - 0.1, MemoryB], [T.ends - 0.2, Looping], [T.trig.start - 0.05, Asleep], [T.most - 0.25, Shop], [T.some - 0.2, Walk], [T.sticky.start - 0.05, Sticky], [T.st3 - 0.15, Show], [T.those - 0.12, Race], [T.melody - 0.1, Contour], [T.but - 0.12, Leap],
    [T.gum.start - 0.05, Pull], [T.gst - 0.15, Gum], [T.asif - 0.1, MouthDesk], [T.finish.start - 0.05, Terminus], [T.maybe - 0.12, Missing], [T.tested - 0.15, HalfTest], [T.soTry - 0.12, WhyOpen], [T.task.start - 0.05, Yard], [T.tooHard - 0.15, Sudoku], [T.take.start - 0.05, Forgot], [end + 1.4, Night]];
  const dip = Math.max(...plan.slice(1).map(([c, , hard]) => hard ? 0 : 1 - Math.min(1, Math.abs(t - c) / 0.12)));
  const shot = plan.filter(([c]) => t >= c).length - 1, Sh = plan[shot][1], last = shot === plan.length - 1;
  return (
    <>
      <Sh t={last ? Math.min(0.3, t - end - 1.4) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.name.start ? <NTitle text={HOOK} on={1 - ramp(t, T.sameP - 0.45, 0.25)} /> : null}
      {t > T.forgets - 0.4 && !last ? <NTitle text={CLOSE} on={ramp(t, T.forgets - 0.1, 0.35) * (1 - ramp(t, end + 1.1, 0.25))} size={78} /> : null}
      {last ? <NTitle text={HOOK} on={ramp(t, end + 1.45, 0.35)} /> : null}
    </>
  );
};
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.again2 - 0.1, name: "click" }, { t: T.n1 + 0.15, name: "thud" }, { t: T.n2 + 0.15, name: "thud" }, { t: T.n3 + 0.15, name: "thud" }, { t: T.ear - 0.1, name: "pop" }, { t: T.nine + 0.1, name: "pluck3" }, { t: T.play - 0.1, name: "pop" }, { t: T.sil, name: "whoosh" },
    { t: T.aud + 0.3, name: "chime" }, { t: T.chW, name: "ding" }, { t: T.fromStart, name: "swish" }, { t: T.itself, name: "pop" }, { t: T.leap + 0.6, name: "pluck4" }, { t: T.chew + 0.1, name: "thud" }, { t: T.toEnd + 0.1, name: "ding" }, { t: T.half + 0.35, name: "click" }, { t: T.notMore - 0.1, name: "pluck3" }, { t: T.reason, name: "pop" }, { t: T.worms, name: "pluck2" }, { t: T.forgets, name: "chime" },
  ];
};
export const EARWORM: StudioDef = { id: "Earworm3D", short: "earworm", raw: RAW, Scene: withFont(SceneRaw), cues, ownTitle: ["hook", "name", "gap", "chorus", "trigger", "sticky", "gum", "finish", "task", "takeaway"] };
