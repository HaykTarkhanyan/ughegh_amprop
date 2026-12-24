// mem_face_name: the face is familiar, the name is gone (03_shorts/mem_face_name: script, FACTS.md). 3D studio (DECISIONS #77, #81); replaces the all-Manim v2.
//   hook          by Artashnots, a shaurma stall: a man with a face one does not forget says hello; his face locks on, his name tag stays blank
//   two_questions the head is a cloakroom: on the left a wall of faces (recognise: one lights up at once), on the right a board of hooks with name tags (recall: the
//                 brain tries one wrong tag after another); an old computer knows that the file exists, and nothing more
//   fair_test     faces and names on one balance; 24 people learn 40 faces with names; the same question about both; columns of 73 and 85, to scale
//   baker         a tag that will not stay on its hook; 16 faces; Baker the name, baker the job; Darbinyan and the smith
//   meaning       a bakery ties the word to eight things, the surname hangs on two threads; a face full of details, a baby that knows its mother, six toy letters;
//                 a shelf on which every new fact pushes the name along until it falls
//   tongue        the name stands on the tip of the tongue; an ice block with the name in it over a fire of hints; "Babken!"
//   advice        the first meeting, the name said back; a second look later; a round in which everybody calls the others
//   long_pointer  a word that was never on the list, gloves behind a chest, the long video and its link
//   takeaway      the other man has forgotten the name too
// Colours: teal = recognised (corner frame and tick), yellow = a name, pink = the blank (dots, question marks, the threshold).
// «հնարավոր բացատրություն» stands over the whole beat `meaning`, «մոդել» on the ice block, «սխեմա» where the paper gives no numbers.
import React from "react";
import * as THREE from "three";
import { random } from "remotion";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01, mix3 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, BrainToy, H, INKY, Lathe, MiniHead, Puff, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, W, clay, fade, gloss, metal, screenOf, shotAt, walk } from "./studio";
import type { BrainPose, StudioProps, ToyLook, ToyPose, View } from "./studio";
import { Title, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import { Soft, vapour } from "./parts/air";
import { BABY, Cot } from "./parts/baby";
import { EyePerson } from "./parts/eyes";
import type { EyesP } from "./parts/eyes";
import { Folk } from "./parts/folk";
import { Call } from "./parts/labels";
import { BX, Built, CY, build, once, stick } from "./parts/merge";
import type { Part } from "./parts/merge";
import { Words, canvasMat, withFont } from "./parts/paint";
import { palm } from "./parts/person";
import { Clock, CoatFront, CoatSkirt, Glasses, Meter, Table, Tick } from "./parts/things";
import { Cuff, Hand, POSES, aimHand, wrists } from "./parts/toyhand";
import type { HandPose } from "./parts/toyhand";
import { Dog, Street } from "./parts/winter";
import { Beam, Casement, Cat, Grade, Motes } from "./Qwerty3D";
import RAW from "../data/mem_face_name.json";

const KNOW = "#1E9C8C", NAME = "#FFD43B", BLANK = "#E5397F", GOLD = "#D9A93F", INK = "#2E2933", CREAM = "#FFF9EE", WOOD = "#B98A5E";
const smooth = (x: number) => { const q = clamp01(x); return q * q * (3 - 2 * q); };
const bump = (t: number, a: number, d = 0.45) => Math.sin(Math.PI * clamp01((t - a) / d));
const r20 = (x: number) => Math.round(x * 20) / 20;

const times = (S: Timeline) => ({
  smile: S.at("hook", "ժպտում"), hi: S.at("hook", "բարև"), face: S.at("hook", "Դեմքը"), known: S.at("hook", "ծանոթ"), nameW: S.at("hook", "անունը"), idea: S.at("hook", "գաղափար"),
  two: S.beat("two_questions"), faces: S.at("two_questions", "դեմքեր"), names: S.at("two_questions", "անուններ"), bad: S.at("two_questions", "վատ"), but: S.at("two_questions", "Բայց"), twoQ: S.at("two_questions", "երկու"), front: S.at("two_questions", "Դեմքը", 0), easy: S.at("two_questions", "հեշտ"), seen: S.at("two_questions", "տեսե՞լ"), nameQ: S.at("two_questions", "Իսկ", 0), find: S.at("two_questions", "ինքդ"), only: S.at("two_questions", "միայն"),
  dean: S.at("two_questions", "Դին"), comp: S.at("two_questions", "համակարգչի"), file: S.at("two_questions", "Այս"), what: S.at("two_questions", "Իսկ", 1), silent: S.at("two_questions", "չի"),
  fair: S.beat("fair_test"), level: S.at("fair_test", "հավասարեցրին"), n24: S.at("fair_test", "24"), n40: S.at("fair_test", "40"), later: S.at("fair_test", "իսկ"), ofF: S.at("fair_test", "դեմքերի", 0), ofN: S.at("fair_test", "անունների", 0), sameQ: S.at("fair_test", "նույն", 0), known2: S.at("fair_test", "ծանո՞թ"), samePh: S.at("fair_test", "Նույն"), n73: S.at("fair_test", "73"), sameN: S.at("fair_test", "նույն", 1), n85: S.at("fair_test", "85"), inThis: S.at("fair_test", "Այս"), won: S.at("fair_test", "հաղթեցին"),
  baker: S.beat("baker"), hard: S.at("baker", "դժվար"), classic: S.at("baker", "Մի"), strange: S.at("baker", "անծանոթ"), sur: S.at("baker", "ազգանուններն"), jobs: S.at("baker", "մասնագիտությունները"), sameW: S.at("baker", "Նույն"), v1: S.at("baker", "ազգանուն", 1), bk: S.at("baker", "Բեյքեր"), v2: S.at("baker", "մյուսում"), job: S.at("baker", "հացթուխ"), eng: S.at("baker", "Անգլերեն"), arm: S.at("baker", "մոտավորապես"), darb: S.at("baker", "Դարբինյանն"), smith: S.at("baker", "դարբինը"), as: S.at("baker", "Որպես"), much: S.at("baker", "շատ"),
  mean: S.beat("meaning"), maybe: S.at("meaning", "Հնարավոր"), pic: S.at("meaning", "պատկեր", 0), flour: S.at("meaning", "ալյուր"), oven: S.at("meaning", "վառարան"), bread: S.at("meaning", "տաք"), ties: S.at("meaning", "կապվում"), many: S.at("meaning", "բազմաթիվ"), surW: S.at("meaning", "ազգանունը"), little: S.at("meaning", "քիչ"), sameF: S.at("meaning", "Նույնն"), faceW: S.at("meaning", "Դեմքը"), detail: S.at("meaning", "մանրամասներով"), born: S.at("meaning", "մարդն"), master: S.at("meaning", "վարպետ"), nameL: S.at("meaning", "անունը", 0), letters: S.at("meaning", "տառերի"),
  meet: S.at("meaning", "ծանոթանալիս"), nameF: S.at("meaning", "անունը", 1), firstH: S.at("meaning", "առաջինն"), then: S.at("meaning", "հետո"), prof: S.at("meaning", "մասնագիտությունը"), from: S.at("meaning", "որտեղից"), does: S.at("meaning", "ինչով"), juicy: S.at("meaning", "հետաքրքիր"), out: S.at("meaning", "դուրս"),
  tongue: S.beat("tongue"), tip: S.at("tongue", "լեզվիդ"), burn: S.at("tongue", "Բըրնեթի"), hints: S.at("tongue", "հուշումները"), warm: S.at("tongue", "տաքացնել"), where: S.at("tongue", "որտեղ"), whom: S.at("tongue", "ում"), letter: S.at("tongue", "առաջին"), enough: S.at("tongue", "բավականաչափ"), comes: S.at("tongue", "գալիս"), bab: S.at("tongue", "Բաբկե"),
  adv: S.beat("advice"), use: S.at("advice", "օգտագործիր"), glad: S.at("advice", "Ուրախ"), after: S.at("advice", "իսկ"), again: S.at("advice", "նորից"), group: S.at("advice", "Խմբային"), better: S.at("advice", "լավ"), forced: S.at("advice", "ստիպված"), times: S.at("advice", "քանի"), recall: S.at("advice", "մտաբերել", 1),
  long: S.beat("long_pointer"), word: S.at("long_pointer", "բառ"), notIn: S.at("long_pointer", "չկար"), why2: S.at("long_pointer", "ինչու", 1), sure: S.at("long_pointer", "հաստատ"), see: S.at("long_pointer", "տե՛ս"), desc: S.at("long_pointer", "նկարագրությունում"), video: S.at("long_pointer", "տեսանյութում"),
  take: S.beat("takeaway"), shame: S.at("takeaway", "մի", 0), faceT: S.at("takeaway", "Դեմքը"), nameT: S.at("takeaway", "անունը", 1), end: S.beat("takeaway").end,
});
type Tm = ReturnType<typeof times>;
type ShotP = { t: number; T: Tm };

const Set: React.FC<StudioProps & { night?: number; from?: number }> = ({ night = 0, from, children, ...p }) => <><Studio {...p}>{children}</Studio><Grade night={night} from={from} /></>;

// ================================================================ people
Object.assign(POSES, { tickA: { curl: [0.3, 0.85, 0.3, 0.85], spread: 0.12, thumb: [0.85, 0.5, -0.3] }, tickB: { curl: [0.85, 0.3, 0.85, 0.3], spread: 0.12, thumb: [0.75, 0.3, -0.45] } });
type HandSpec = { i: 0 | 1; dir: V3; up: V3; pose?: string };
const MOUTH: [number, number][] = [[-0.066, 0.016], [0, 0.004], [0.066, 0.016], [0.062, -0.02], [0.038, -0.055], [0, -0.068], [-0.038, -0.055], [-0.062, -0.02]];
const arch = () => once("fn-arc", () => new THREE.TorusGeometry(0.036, 0.0075, 10, 30, Math.PI * 0.86).rotateZ(Math.PI * 0.07));
// a wide open laughing mouth with teeth and tongue; ha: the eyes squeezed to arches as well
const Laugh: React.FC<{ k: number; ha?: boolean }> = ({ k, ha }) => <>{ha ? [-1, 1].map((s) => <mesh key={s} position={[s * 0.083, 0.018, 0.206]} rotation={[0.05, s * 0.24, 0]} geometry={arch()} material={gloss("#2B2530")} />) : null}<group position={[0, -0.066, 0.18]} rotation={[0.3, 0, 0]} scale={[1, 0.35 + 0.65 * clamp01(k), 1]}><Puff name="fn-mouth" pts={MOUTH} depth={0.012} bevel={0.008} mat={gloss("#7A2230")} shadow={false} /><RBox at={[0, 0.002, 0.026]} size={[0.094, 0.018, 0.008]} r={0.004} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[0, -0.046, 0.02]} r={[0.032, 0.016, 0.012]} mat={clay("#EF7F92")} shadow={false} /></group></>;
type PeopleP = { at?: V3; yaw?: number; scale?: number; look: ToyLook; pose: ToyPose; eyes?: EyesP; hands?: HandSpec[]; laugh?: number; ha?: boolean; wide?: boolean; onHead?: React.ReactNode; onTorso?: React.ReactNode; children?: React.ReactNode };
const People: React.FC<PeopleP> = ({ look, pose, eyes = {}, hands = [], laugh = 0, ha = false, wide, onHead, children, ...p }) => {
  const now = useT(), id = random(`${look.top}${look.hair}${p.at?.[0] ?? 0}`), shut = ((now + 3.4 * id) % 3.4) < 0.13 && !wide ? 0.06 : 1;
  pose = { ...pose, hip: (pose.hip ?? 0) + 0.0035 * Math.sin(now * 2.1 + 6 * id) };
  const w = wrists(pose, [0, 0, 0], 0);
  return (
    <EyePerson look={look} pose={laugh > 0.05 ? { ...pose, face: { ...pose.face, open: 0, smile: 1 } } : pose} {...p} eyes={ha && laugh > 0.05 ? { ...eyes, open: 0, lash: false, pitch: Math.PI } : { ...eyes, open: (eyes.open ?? 1) * shut }} onHead={<>{laugh > 0.05 ? <Laugh k={laugh} ha={ha} /> : null}{onHead}</>}>
      {hands.map((h) => <group key={h.i}><Hand at={w[h.i].c} q={aimHand(h.dir, h.up)} th={h.i ? -1 : 1} pose={(h.pose ?? "open") as HandPose} /><Cuff at={w[h.i].e} dir={w[h.i].d} color={look.sleeve ?? look.top ?? INKY.teal} /></group>)}
      {children}
    </EyePerson>
  );
};
const local = (at: V3, yaw: number, p: V3): V3 => { const x = p[0] - at[0], z = p[2] - at[2], c = Math.cos(yaw), s = Math.sin(yaw); return [c * x - s * z, p[1] - at[1], s * x + c * z]; };
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428" };
const BAB: ToyLook = { top: "#5C74B0", hair: "#2A2228", style: "short", legs: "#4F4552", shoes: "#3B322D", logo: false, skin: "#F2BE98" };
const Moustache: React.FC<{ c?: string; k?: number }> = ({ c = "#2A2228", k = 1 }) => <>{[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.01, -0.066, 0.208]} b={[s * 0.075 * k, -0.082, 0.19]} r={0.024} r2={0.018} mat={clay(c, { rough: 0.85 })} /><Seg a={[s * 0.075 * k, -0.082, 0.19]} b={[s * 0.12 * k, -0.05, 0.168]} r={0.018} r2={0.006} mat={clay(c, { rough: 0.85 })} /></group>)}</>;
// a face one does not forget: a flat cap, brows like brushes, a big nose, a moustache, a mole, ears that stand out
const BabFace: React.FC<{ up?: number }> = ({ up = 0 }) => (
  <>
    {[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.028, 0.112 + 0.02 * up, 0.196]} b={[s * 0.142, 0.118 + 0.035 * up, 0.158]} r={0.021} r2={0.013} mat={clay("#2A2228", { rough: 0.9 })} /><Ball at={[s * 0.212, 0.0, -0.005]} r={[0.05, 0.072, 0.034]} rot={[0, s * 0.5, 0]} mat={clay("#F2BE98", { rough: 0.55 })} /><Ball at={[s * 0.19, 0.06, 0.03]} r={[0.028, 0.07, 0.05]} mat={clay("#2A2228", { rough: 0.8 })} /></group>)}
    <Ball at={[0, -0.018, 0.224]} r={[0.043, 0.047, 0.05]} mat={clay("#EFAF8A", { rough: 0.5 })} /><Ball at={[0, 0.03, 0.2]} r={[0.022, 0.05, 0.03]} mat={clay("#F2BE98", { rough: 0.5 })} />
    <Ball at={[0.118, -0.03, 0.168]} r={0.0135} mat={clay("#6B3F2E")} shadow={false} /><Moustache />
    <group position={[0, 0.13, -0.01]} rotation={[-0.1, 0, 0]}><Ball at={[0, 0.035, -0.02]} r={[0.232, 0.085, 0.235]} mat={clay("#7C6A58", { rough: 0.95 })} /><Ball at={[0, 0.005, 0.16]} r={[0.17, 0.022, 0.12]} rot={[0.16, 0, 0]} mat={clay("#6B5A49", { rough: 0.95 })} /><Ball at={[0, 0.118, -0.02]} r={[0.022, 0.012, 0.022]} mat={clay("#6B5A49")} /></group>
  </>
);
const ARTASH: ToyLook = { top: "#F4EFE6", hair: "#4A3428", style: "short", legs: "#4F4552", logo: false, skin: "#EDB98F" };
const Apron: React.FC<{ c?: string }> = ({ c = "#C9503F" }) => <><RBox at={[0, 0.2, 0.128]} size={[0.24, 0.36, 0.03]} r={0.012} mat={clay(c, { rough: 0.85 })} /></>;
const Chef: React.FC = () => <group position={[0, 0.16, -0.01]} rotation={[-0.08, 0, 0]}><mesh material={clay("#FFFFFF", { rough: 0.9 })} castShadow><cylinderGeometry args={[0.2, 0.2, 0.12, 40]} /></mesh>{[[-0.11, 0.13, 0.02], [0.11, 0.13, 0.02], [0, 0.16, -0.05], [0, 0.14, 0.1]].map(([x, y, z], i) => <Ball key={i} at={[x, y, z]} r={0.125} mat={clay("#FFFFFF", { rough: 0.9 })} />)}</group>;
const STR: ToyLook = { top: "#A9B4C6", hair: "#C76B35", style: "curly", legs: "#56607A", logo: false, skin: "#FBD9BF" };
const Freckles: React.FC = () => <>{[[-0.1, -0.03], [-0.075, -0.045], [-0.12, -0.05], [0.1, -0.03], [0.075, -0.045], [0.12, -0.05]].map(([x, y], i) => <Ball key={i} at={[x, y, 0.182 - Math.abs(x) * 0.18]} r={0.0065} mat={clay("#D98A5E")} shadow={false} />)}</>;
const BabMini: React.FC<{ at: V3; r?: number }> = ({ at, r = 0.1 }) => (
  <group position={at} scale={r}><MiniHead at={[0, 0, 0]} r={1} mood="ok" color="#F2BE98" hair="#2A2228" />{[-1, 1].map((s) => <group key={s}><Seg a={[s * 0.14, 0.42, 0.93]} b={[s * 0.62, 0.42, 0.78]} r={0.1} mat={clay("#2A2228")} shadow={false} /><Seg a={[s * 0.04, -0.22, 1.0]} b={[s * 0.46, -0.3, 0.86]} r={0.12} r2={0.07} mat={clay("#2A2228")} shadow={false} /></group>)}<Ball at={[0, 0.0, 1.04]} r={[0.2, 0.22, 0.2]} mat={clay("#EFAF8A")} shadow={false} /><Ball at={[0, 0.8, -0.05]} r={[1.12, 0.4, 1.12]} mat={clay("#7C6A58", { rough: 0.95 })} /><Ball at={[0, 0.68, 0.78]} r={[0.8, 0.1, 0.55]} rot={[0.16, 0, 0]} mat={clay("#6B5A49")} /></group>
);

// ================================================================ the signs of this Short: the teal corner frame, the yellow name tag, the pink question mark
const Corners: React.FC<{ at: V3; w?: number; h?: number; k: number; yaw?: number; pitch?: number; tick?: number; r?: number }> = ({ at, w = 0.6, h = 0.62, k, yaw = 0, pitch = 0, tick = 0, r = 0.017 }) => {
  if (k <= 0.02) return null;
  const q = 1 + 0.5 * (1 - clamp01(k)), m = gloss(KNOW, { emissive: KNOW, glow: 0.35 }), L = 0.15;
  return <group position={at} rotation={[pitch, yaw, 0]} scale={q}>{[-1, 1].flatMap((x) => [-1, 1].map((y) => <group key={`${x}${y}`} position={[(x * w) / 2, (y * h) / 2, 0]}><Seg a={[0, 0, 0]} b={[-x * L, 0, 0]} r={r} mat={m} /><Seg a={[0, 0, 0]} b={[0, -y * L, 0]} r={r} mat={m} /></group>))}{tick > 0.02 ? <group position={[w / 2 + 0.02, -h / 2 - 0.02, 0.03]} scale={tick}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss(KNOW)} castShadow><cylinderGeometry args={[0.1, 0.1, 0.03, 36]} /></mesh><Seg a={[-0.045, 0.002, 0.026]} b={[-0.012, -0.034, 0.026]} r={0.012} mat={clay("#FFFFFF")} shadow={false} /><Seg a={[-0.012, -0.034, 0.026]} b={[0.05, 0.04, 0.026]} r={0.012} mat={clay("#FFFFFF")} shadow={false} /></group> : null}</group>;
};
type TagP = { at: V3; rot?: V3; s?: number; text?: string; blink?: number; fill?: string; ink?: string; w?: number; cord?: number; legs?: number; mood?: "ok" | "sad" | "happy"; lean?: number; fogged?: number };
// a name tag on a cord, 0.2 high; without text three pink dots; legs: how far they stretch (a tag that stands and walks)
const NameTag: React.FC<TagP> = ({ at, rot = [0, 0, 0], s = 1, text, blink = 0, fill = NAME, ink = INK, w, cord = 0, legs = 0, mood, lean = 0 }) => {
  if (s <= 0.02) return null;
  const W0 = w ?? Math.max(0.46, (text?.length ?? 3) * 0.093 + 0.14);
  return (
    <group position={at} rotation={rot} scale={s}>
      <group position={[0, legs > 0 ? 0.1 + 0.13 * legs : 0, 0]} rotation={[0, 0, lean]}>
        <RBox at={[0, 0, 0]} size={[W0, mood ? 0.3 : 0.22, 0.045]} r={0.02} mat={clay(fill, { rough: 0.45, coat: 0.35 })} />
        {text ? <Words at={[0, mood ? -0.055 : -0.004, 0.0245]} h={0.165} max={W0 - 0.07} color={ink}>{text}</Words> : [-1, 0, 1].map((i) => <Ball key={i} at={[i * 0.11, (mood ? -0.06 : 0) + 0.022 * Math.max(0, Math.sin(blink * 7 - i * 0.9)), 0.028]} r={[0.03, 0.03, 0.016]} mat={gloss(BLANK)} shadow={false} />)}
        {mood ? <>{[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.075, 0.075, 0.026]} r={[0.036, 0.042, 0.014]} mat={gloss("#FFFFFF")} shadow={false} /><Ball at={[q * 0.075 + (mood === "sad" ? 0.004 : 0.008), 0.072 + (mood === "sad" ? -0.012 : 0), 0.036]} r={[0.019, 0.022, 0.009]} mat={gloss("#17141C")} shadow={false} />{mood === "sad" ? <Seg a={[q * 0.04, 0.136, 0.03]} b={[q * 0.115, 0.118, 0.03]} r={0.008} mat={clay(INK)} shadow={false} /> : null}</group>)}</> : null}
        {cord > 0 ? <Tube name={`fn-cord${W0.toFixed(2)}`} pts={[[-W0 * 0.32, 0.1, 0], [-W0 * 0.18, 0.2, 0], [0, 0.262, 0], [W0 * 0.18, 0.2, 0], [W0 * 0.32, 0.1, 0]]} r={0.009} mat={clay("#8D7F8B")} /> : null}
      </group>
      {legs > 0 ? [-1, 1].map((q) => <group key={q}><Seg a={[q * W0 * 0.2, 0.13 * legs, 0]} b={[q * W0 * 0.21, 0.03, 0.005]} r={0.014} mat={gloss("#2B2530")} /><RBox at={[q * W0 * 0.21, 0.022, 0.022]} size={[0.075, 0.044, 0.11]} r={0.02} mat={clay("#FFFFFF")} /></group>) : null}
    </group>
  );
};
const Question: React.FC<{ at: V3; s: number; yaw?: number; c?: string; roll?: number }> = ({ at, s, yaw = 0, c = BLANK, roll = 0 }) => s <= 0.02 ? null : (
  <group position={at} rotation={[0, yaw, roll]} scale={s}><Tube name="fn-q" pts={[[-0.13, 0.15, 0], [-0.11, 0.27, 0], [0, 0.335, 0], [0.115, 0.28, 0], [0.13, 0.17, 0], [0.06, 0.06, 0], [0.0, -0.02, 0], [0, -0.1, 0]]} r={0.044} mat={gloss(c)} /><Ball at={[-0.13, 0.15, 0]} r={0.044} mat={gloss(c)} /><Ball at={[0, -0.1, 0]} r={0.044} mat={gloss(c)} /><Ball at={[0, -0.235, 0]} r={0.056} mat={gloss(c)} /></group>
);
// a speech bubble on the page; (tx, ty) is where its tail points
const Say: React.FC<{ x: number; y: number; on: number; size?: number; tail: [number, number]; bg?: string; children: React.ReactNode }> = ({ x, y, on, size = 62, tail, bg = "#FFFFFF", children }) => on <= 0.02 ? null : (
  <><svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(on * 2) }}><polygon points={`${x - 26},${y + size * 0.5} ${x + 26},${y + size * 0.5} ${tail[0]},${tail[1]}`} fill={bg} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></svg><Tag x={x} y={y} on={on} size={size} bg={bg}>{children}</Tag><div style={{ position: "absolute", left: x - 24, top: y + size * 0.62, width: 48, height: 14, background: bg, opacity: clamp01(on * 2) }} /></>
);

// ================================================================ the street: pink tuff and the shaurma stall
const awnGeo = () => build("fn-awn", () => {
  const o: Part[] = [];
  for (let i = 0; i < 9; i++) o.push({ g: BX(0.2, 0.03, 0.72), c: i % 2 ? "#FFFFFF" : "#D9534F", at: [-0.8 + 0.2 * i, 0, 0], rot: [0.32, 0, 0] }, { g: CY(0.1, 0.03, 18), c: i % 2 ? "#FFFFFF" : "#D9534F", at: [-0.8 + 0.2 * i, -0.13, 0.35], rot: [Math.PI / 2, 0, 0] });
  return o;
});
const stallGeo = () => build("fn-stall", () => {
  const o: Part[] = [{ g: BX(1.8, 0.96, 0.56, 0.03), c: "#F2E3C9", at: [0, 0.48, 0] }, { g: BX(1.92, 0.07, 0.7, 0.02), c: "#A4774C", at: [0, 0.99, 0] }, { g: BX(1.8, 0.1, 0.58), c: "#C9503F", at: [0, 0.12, 0.0] }];
  for (const x of [-0.88, 0.88]) o.push({ g: BX(0.07, 2.2, 0.07), c: "#8A5A3A", at: [x, 1.1, -0.22] }, { g: BX(0.07, 2.0, 0.07), c: "#8A5A3A", at: [x, 1.0, 0.24] });
  // lavash in a pile, tomatoes, greens, sauces
  for (let i = 0; i < 6; i++) o.push({ g: CY(0.17, 0.014, 26), c: i % 2 ? "#F3DDB3" : "#EACB95", at: [0.6 + 0.012 * (i % 3), 1.035 + 0.016 * i, 0.08] });
  for (const [x, z] of [[-0.68, 0.1], [-0.56, 0.16], [-0.6, 0.02]] as const) o.push({ g: new THREE.SphereGeometry(0.055, 18, 14), c: "#D7402F", at: [x, 1.075, z] });
  for (let i = 0; i < 7; i++) o.push({ g: new THREE.SphereGeometry(0.045, 12, 10), c: i % 2 ? "#5FA04A" : "#7DB862", at: [-0.36 + 0.04 * (i % 4), 1.06 + 0.02 * (i % 2), 0.08 + 0.05 * Math.floor(i / 3)] });
  return o;
});
const CONE: [number, number][] = [[0, 0], [0.09, 0.0], [0.13, 0.05], [0.12, 0.09], [0.165, 0.15], [0.15, 0.2], [0.19, 0.27], [0.17, 0.32], [0.205, 0.4], [0.18, 0.46], [0.19, 0.52], [0.12, 0.56], [0, 0.57]];
const Spit: React.FC<{ at: V3; t: number }> = ({ at, t }) => (
  <group position={at}>
    <RBox at={[0, 0.02, -0.06]} size={[0.5, 0.05, 0.42]} r={0.02} mat={metal("#C5CCD4")} /><RBox at={[0, 0.42, -0.24]} size={[0.44, 0.76, 0.06]} r={0.02} mat={metal("#8F98A3")} />{[0, 1, 2].map((i) => <RBox key={i} at={[0, 0.22 + 0.2 * i, -0.2]} size={[0.36, 0.1, 0.02]} r={0.008} mat={clay("#FF8A3C", { emissive: "#FF5A1A", glow: 0.7 + 0.2 * Math.round(2 * Math.sin(t * 5 + i)) / 2 })} shadow={false} />)}
    <group rotation={[0, t * 0.9, 0]}><Lathe at={[0, 0.1, 0]} name="fn-cone" pts={CONE} mat={clay("#A85E36", { rough: 0.5, coat: 0.4 })} />{Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, y = 0.16 + 0.031 * i, r = 0.13 + 0.058 * (i / 13); return <Ball key={i} at={[Math.cos(a) * r, y, Math.sin(a) * r]} r={[0.05, 0.022, 0.05]} mat={clay(i % 3 ? "#C67A48" : "#8A4526", { rough: 0.5 })} />; })}<Ball at={[0, 0.7, 0]} r={[0.07, 0.055, 0.07]} mat={clay("#D7402F", { rough: 0.35 })} /></group>
    <Seg a={[0, 0.06, 0]} b={[0, 0.86, 0]} r={0.012} mat={metal()} />
  </group>
);
const Sign: React.FC<{ at: V3; w: number; h?: number; text: string; fill: string; ink?: string; rot?: V3 }> = ({ at, w, h = 0.26, text, fill, ink = "#FFFFFF", rot }) => <group position={at} rotation={rot}><RBox at={[0, 0, 0]} size={[w, h, 0.05]} r={0.02} mat={clay(fill, { rough: 0.5, coat: 0.3 })} /><Words at={[0, -0.004, 0.027]} h={h * 0.86} max={w - 0.08} color={ink}>{text}</Words></group>;
const Stall: React.FC<{ at: V3; t: number; yaw?: number }> = ({ at, t, yaw = 0 }) => {
  const cut = Math.sin(t * 6), p: ToyPose = { lean: 0.05, arms: [{ to: [-0.2, 1.3 + 0.05 * cut, 0.36], pole: [-1, -0.4, 0] }, { to: [0.2, 1.1, 0.34], pole: [1, -0.4, 0] }], head: { yaw: -0.3, pitch: 0.06 }, face: { smile: 0.8, brow: 0.3 } };
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      <Built g={stallGeo()} /><Built g={awnGeo()} at={[0, 2.2, 0.22]} /><Sign at={[0.36, 2.42, 0.2]} w={1.0} h={0.28} text="Շաուրմա" fill="#C9503F" /><Sign at={[-0.12, 0.62, 0.3]} w={0.98} h={0.3} text="Արտաշնոց" fill="#2F5D50" /><Swarm max={11} shadow={false} mat={clay("#FFF1C4", { emissive: "#FFD98A", glow: 1.2 })} pts={Array.from({ length: 11 }, (_, i) => ({ p: [-0.85 + 0.17 * i, 1.94 - 0.05 * Math.sin((Math.PI * i) / 10) , 0.62] as V3, r: 0.026 + 0.004 * Math.sin(t * 4 + i * 2) }))} />
      <Spit at={[-0.3, 1.02, -0.02]} t={t} /><People at={[0.24, 0, -0.52]} look={ARTASH} pose={p} eyes={{ yaw: -0.2 }} onTorso={<Apron />} onHead={<><mesh position={[0, 0.17, 0]} material={clay("#FFFFFF")} castShadow><cylinderGeometry args={[0.18, 0.2, 0.1, 36]} /></mesh><Moustache c="#4A3428" k={0.7} /></>} hands={[{ i: 0, dir: [-0.6, 0.1, 0.6], up: [0, 1, 0], pose: "fist" }]}>
        <group position={palm(p, 0, [-0.6, 0.1, 0.6], 0.07)} rotation={[0, 0.7, 0]}><RBox at={[-0.13, 0.0, 0.0]} size={[0.26, 0.035, 0.01]} r={0.004} mat={metal("#D5DAE0")} /></group>
      </People>
      <Soft pts={vapour(t, 9, "fnst", [-0.3, 1.75, 0.05], [0.24, 0.1, 0.1], 0.42, 0.09, 0.55)} color="#FFFFFF" />
    </group>
  );
};
// passers-by on the pavement behind: they cross the picture one after the other
const Passer: React.FC<{ t: number; from: number; x0: number; x1: number; look: ToyLook }> = ({ t, from, x0, x1, look }) => { const v = 0.75, per = 11, u = (((t + from) % per) + per) % per, d = Math.sign(x1 - x0), x = x0 + d * v * u; return (x - x1) * d > 0 ? null : <Toy at={[x, 0, -1.3]} yaw={(d * Math.PI) / 2} look={{ logo: false, ...look }} pose={{ ...walk((v * u) / 0.92), face: { smile: 0.5 } }} />; };
const Outside: React.FC<StudioProps & { t: number; stall?: boolean; dog?: boolean; walkers?: boolean }> = ({ t, children, stall = true, dog = true, walkers = true, ...p }) => (
  <Set at={[0.1, 1, -0.3]} area={2.7} floor={false} bg="#CFE6F2" light={2.75} ambient={0.8} shade={0.8} keyColor="#FFE9C4" keyDir={[-3.4, 5.2, 5.0]} {...p}><group position={[-2.5, -0.14, 1.9]}><Street snow={0} lit={0} parked={false} /></group>{stall ? <Stall at={[1.02, 0, -0.86]} t={t} yaw={-0.06} /> : null}
    {walkers ? <><Passer t={t} from={3.2} x0={-2.2} x1={0.1} look={{ top: "#E08A4C", hair: "#6B3A2E", style: "bob", legs: "#5A4B7C" }} /><Passer t={t} from={8.4} x0={-0.05} x1={-2.3} look={{ top: "#7FA36B", hair: "#2C2430", style: "short", legs: "#4A5578" }} /></> : null}
    {/* geraniums under the window, a dog that waits for its share */}
    <group position={[-1.42, 0, -1.2]}><Lathe at={[0, 0, 0]} name="fn-pot" pts={[[0, 0], [0.16, 0], [0.2, 0.3], [0.23, 0.31], [0.22, 0.36], [0, 0.34]]} mat={clay("#C9654B")} />{Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, r = 0.06 + 0.016 * i; return <Ball key={i} at={[Math.cos(a) * r, 0.5 + 0.09 * (i % 4) + 0.01 * Math.sin(t * 1.3 + i), Math.sin(a) * r]} r={i % 3 ? [0.11, 0.09, 0.1] : 0.06} mat={clay(i % 3 ? (i % 2 ? "#5FA04A" : "#7DB862") : "#E5486B", { rough: 0.9 })} />; })}</group>
    {dog && stall ? <group scale={[0.86, 0.86 + 0.012 * Math.sin(t * 5), 0.86]}><Dog at={[-0.42, 0, 0.3]} bark={0.25 + 0.25 * Math.sin(t * 2.2)} /></group> : null}
    {[0, 1, 2].map((i) => <Beam key={i} at={[-2.3 + 0.7 * i, 3.3, -0.9 + 0.12 * i]} w={0.42} dx={1.5} len={3.3} k={0.2} c="#FFE2A0" />)}<Motes t={t} box={[[-1.3, 0.8, -0.6], [1.4, 2.4, 0.4]]} n={30} />{children}</Set>
);
const HP: V3 = [-0.74, 0, 0.02], BP: V3 = [0.2, 0, 0.06], HY = 0.5, BY = -0.42;
const headAt = (p: V3, y = 1.6): V3 => [p[0], y, p[2]];
const babPose = (t: number, wave: number, talk = 0): ToyPose => ({ side: 0.03 * Math.sin(t * 2), arms: [{ to: [lerp(-0.26, -0.36, wave), lerp(0.86, 1.62, wave), lerp(0.16, 0.14, wave)], pole: [-1, -0.7, 0] }, { to: [0.26, 0.88, 0.2], pole: [1, -0.5, -0.3] }], head: { yaw: -0.12, roll: 0.07 * Math.sin(t * 2.2), pitch: -0.03 }, face: { smile: 1, open: talk, brow: 0.6, blush: 0.6 } });
const BabTag: React.FC<{ s: number; t: number; text?: string }> = ({ s, t, text }) => <NameTag at={[0, 0.24, 0.168]} rot={[-0.03, 0, 0]} s={0.72 * s} text={text} blink={t} />;
const Hook: React.FC<ShotP> = ({ t, T }) => {
  // the first moment holds everything (the thumbnail), then the story starts
  const pre = 1 - ramp(t, 0.55, 0.25), wave = Math.max(smooth((t - T.smile + 0.1) / 0.35) * (1 - smooth((t - T.nameW) / 0.5)), pre), lock = Math.max(pre, pop(t, T.known - 0.15)), tick = Math.max(pre, pop(t, T.known + 0.15)), tag = Math.max(pre, pop(t, T.nameW - 0.05)), lost = smooth((t - T.nameW - 0.1) / 0.4);
  const cam = shotAt(t, [{ at: 0, c: [-0.2, 1.42, 0], h: 1.36, yaw: -0.05, pitch: 0.03 }, { at: 0.4, dur: 0.8, c: [0.02, 1.24, 0], h: 1.95, yaw: -0.1, pitch: 0.05 }, { at: 1.25, dur: 2.5, c: [0.0, 1.28, 0], h: 1.8, yaw: 0.06 }, { at: T.face - 0.2, dur: 1.4, c: [0.08, 1.4, 0.05], h: 1.45, yaw: -0.1, pitch: 0.03 }, { at: T.nameW - 0.3, dur: 1.2, c: [-0.18, 1.34, 0.05], h: 1.68, yaw: 0.06 }]);
  const hero: ToyPose = { arms: lost > 0.05 ? [{ to: mix3([-0.26, 0.86, 0.14], [-0.4, 1.16, 0.26], lost), pole: [-1, -0.4, -0.2] }, { to: mix3([0.26, 0.86, 0.14], [0.4, 1.16, 0.26], lost), pole: [1, -0.4, -0.2] }] : [{ swing: 0.04, bend: 0.25 }, { swing: 0.04, bend: 0.25 }], head: { yaw: 0.1 - 0.45 * lost, roll: 0.1 * lost, pitch: -0.02 }, face: { smile: lerp(0.75, -0.25, lost), brow: 0.3 + 0.6 * lost, worry: 0.5 * lost } };
  const b = headAt(BP), hs = screenOf([BP[0] - 0.12, 1.86, 0.1], cam);
  return (
    <>
      <Outside view={cam} t={t}>
        <People at={HP} yaw={HY} look={HERO} pose={pre > 0.5 ? { ...hero, head: { yaw: -0.2, roll: 0.1, pitch: -0.02 }, arms: [{ to: [-0.1, 1.33, 0.25], pole: [-1, -0.7, 0] }, { swing: 0.04, bend: 0.3 }], face: { smile: -0.45, brow: 0.9, worry: 0.7, blush: 0.7 } } : hero} eyes={{ yaw: lerp(0.35, 0.1, lost), pitch: 0.02 }} hands={pre > 0.5 ? [{ i: 0, dir: [0.35, 0.9, -0.1], up: [-0.3, 0, 1], pose: "point" }] : lost > 0.3 ? [{ i: 0, dir: [-0.6, 0.35, 0.7], up: [0, -1, 0.3], pose: "open" }, { i: 1, dir: [0.6, 0.35, 0.7], up: [0, -1, 0.3], pose: "open" }] : []} />
        <People laugh={Math.max(pre, wave) > 0.5 ? 0.55 + 0.25 * Math.sin(t * 5) : 0} at={BP} yaw={BY} look={BAB} pose={babPose(t, wave, t > T.hi - 0.05 && t < T.hi + 0.6 ? 0.45 : 0)} eyes={{ yaw: -0.3, pitch: 0, open: 0.92 }} onHead={<BabFace up={wave} />} onTorso={<BabTag s={tag} t={t} />} hands={wave > 0.05 ? [{ i: 0, dir: [-0.25 + 0.35 * Math.sin(t * 9), 1, 0.1], up: [0, 0, -1], pose: "flat" }] : []} />
        <Corners at={[b[0] - 0.05, b[1] + 0.02, b[2] + 0.27]} yaw={-0.08} w={0.6} h={0.66} k={lock} tick={tick} />
        <Question at={[HP[0] - 0.2, 1.98 + 0.02 * Math.sin(t * 3), 0.05]} s={0.46 * Math.max(pre, 1.3 * pop(t, T.idea - 0.1))} yaw={0.3 * Math.sin(t * 2)} />
      </Outside>
      <Say x={430} y={450} on={pop(t, T.hi - 0.08) * (1 - ramp(t, T.face - 0.3, 0.2))} tail={[hs.x - 40, hs.y + 110]}>բարև՜</Say>
    </>
  );
};

// ================================================================ two questions
// framed faces: teal tick; names: tags that drop
const LOOKS = [["#FAD8BA", "#8A5A35"], ["#EDB98F", "#2C2430"], ["#F7CBA6", "#D9B26A"], ["#C98F66", "#2C2430"], ["#F7CBA6", "#B5602F"], ["#9A6B4C", "#1F1B22"], ["#FAD8BA", "#4A3428"], ["#F7CBA6", "#6B3A2E"], ["#EDB98F", "#8D8691"], ["#FAD8BA", "#C9A24A"], ["#C98F66", "#4A3428"]];
const Framed: React.FC<{ at: V3; s?: number; i: number; lit?: number; bab?: boolean; rot?: V3; happy?: boolean; frame?: string }> = ({ at, s = 1, i, lit = 0, bab, rot, happy, frame = "#C2A57E" }) => s <= 0.02 ? null : (
  <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, -0.03]} size={[0.36, 0.4, 0.04]} r={0.016} mat={lit > 0.5 ? clay(KNOW, { emissive: KNOW, glow: 0.4 }) : clay(frame, { rough: 0.6 })} /><RBox at={[0, 0, -0.012]} size={[0.3, 0.34, 0.03]} r={0.01} mat={clay(lit > 0.5 ? "#D7F2EC" : "#EAF1F6", { rough: 0.9 })} />{bab ? <BabMini at={[0, -0.015, 0.04]} r={0.105} /> : <MiniHead at={[0, -0.01, 0.04]} r={0.108} color={LOOKS[i % 11][0]} hair={LOOKS[i % 11][1]} mood={happy ? "happy" : "ok"} />}</group>
);
const Seems: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.5, 0], h: 1.6, yaw: -0.05, pitch: 0.03 }, { at: T.two.start, dur: 2.8, c: [0, 1.52, 0], h: 1.5, yaw: 0.05 }]), n = smooth((t - T.names + 0.15) / 0.3), F: V3[] = [[-0.52, 1.95, 0.1], [-0.6, 1.5, 0.16], [-0.5, 1.07, 0.22]];
  const pose: ToyPose = { arms: [{ swing: 0.02, bend: 0.2 }, { swing: 0.02, bend: 0.2 }], head: { yaw: lerp(-0.32, 0.32, n), pitch: lerp(-0.04, 0.12, n) }, face: { smile: lerp(0.9, -0.7, n), brow: 0.4, worry: 0.5 * n } };
  return (
    <Outside view={cam} t={t} stall={false} walkers={false}>
      <People look={HERO} pose={pose} eyes={{ yaw: lerp(-0.4, 0.4, n), pitch: lerp(0.05, -0.2, n) }} />
      {F.map((p, i) => { const k = pop(t, T.two.start + 0.12 + 0.2 * i); return <group key={i}><Framed at={[p[0], p[1], p[2]]} rot={[0, 0.25, 0]} i={[0, 4, 1][i]} s={0.95 * k} lit={t > T.faces + 0.16 * i ? 1 : 0} happy /><Tick at={[p[0] + 0.2, p[1] - 0.16, p[2] + 0.12]} s={0.62 * pop(t, T.faces + 0.16 * i)} color={KNOW} /></group>; })}
      {["Կարեն", "Լուսինե", "Վազգեն"].map((w, i) => { const t0 = T.names + 0.1 + 0.18 * i, k = pop(t, T.two.start + 0.5 + 0.2 * i), f = Math.max(0, t - t0), dy = -2.4 * f * f; return <NameTag key={w} at={[0.52 + 0.05 * (i % 2), [1.92, 1.52, 1.14][i] + dy, 0.1]} rot={[0, -0.25, (i % 2 ? 1 : -1) * Math.min(1.4, 1.6 * f)]} s={0.82 * k} text={f > 0.12 ? undefined : w} blink={0} />; })}
    </Outside>
  );
};
// the head as a cloakroom: skin for walls, curls for a roof, two ears
const RW = 1.36, RH = 1.98;
const headGeo = () => build("fn-head", () => {
  const skin = "#F2BE98", sp = once("fn-sp", () => new THREE.SphereGeometry(1, 28, 20)), o: Part[] = [{ g: BX(2 * RW, RH + 0.1, 0.06), c: "#CFE0E8", at: [0, RH / 2, -0.62] }, { g: BX(2 * RW + 0.26, 0.12, 1.3, 0.04), c: skin, at: [0, -0.06, 0] }, { g: BX(2 * RW - 0.1, 0.02, 1.0), c: "#D9B98F", at: [0, 0.008, -0.06] }];
  for (let i = 0; i < 9; i++) o.push({ g: BX(0.026, RH, 0.01), c: "#BFD3DE", at: [-1.24 + 0.31 * i, RH / 2, -0.585] });
  for (const q of [-1, 1]) o.push({ g: BX(0.12, RH - 0.35, 1.26, 0.04), c: skin, at: [q * (RW + 0.05), (RH - 0.35) / 2, 0] }, { g: sp, c: skin, at: [q * (RW + 0.17), 0.82, 0.2], s: [0.15, 0.26, 0.13] }, { g: sp, c: "#DE9A78", at: [q * (RW + 0.21), 0.82, 0.29], s: [0.085, 0.165, 0.07] });
  Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6, x = RW * 1.02 * u, y = RH + 0.1 - 0.42 * Math.pow(Math.abs(u), 3.2), q = 0.02 * (i % 3); o.push({ g: sp, c: i % 2 ? "#54402F" : "#4A3428", at: [x, y - 0.06 + q, 0.46], s: [0.165, 0.165, 0.165] }, { g: sp, c: i % 2 ? "#4A3428" : "#54402F", at: [x * 0.95 + 0.06, y + 0.08 - q, 0.12], s: [0.21, 0.21, 0.21] }, { g: sp, c: "#4A3428", at: [x * 0.93, y + 0.07, -0.28], s: [0.26, 0.26, 0.26] }); });
  return o;
});
const nookGeo = () => build("fn-nook", () => {
  const o: Part[] = [{ g: BX(1.7, 0.014, 0.8, 0.005), c: "#7E4E8C", at: [0, 0.024, 0.08] }, { g: BX(1.54, 0.016, 0.66, 0.005), c: "#B58CC0", at: [0, 0.026, 0.08] }, { g: BX(1.4, 0.018, 0.54, 0.005), c: "#7E4E8C", at: [0, 0.027, 0.08] }, { g: BX(2 * RW - 0.1, 0.12, 0.03), c: "#8A5A3A", at: [0, 0.07, -0.58] }];
  // a shelf of boxes and albums under the ceiling
  o.push({ g: BX(1.5, 0.04, 0.2, 0.01), c: "#8A5A3A", at: [0, 1.79, -0.5] }); ["#C7785E", "#D9A93F", "#5B8DBE", "#7FA36B", "#8A6FC2"].forEach((c, i) => o.push({ g: BX(0.2, 0.12 + 0.02 * (i % 2), 0.16, 0.012), c, at: [-0.5 + 0.25 * i, 1.875 + 0.01 * (i % 2), -0.5] }, { g: BX(0.09, 0.04, 0.01), c: "#FFF6E6", at: [-0.5 + 0.25 * i, 1.87, -0.415] }));
  return o;
});
const Inside: React.FC<StudioProps> = ({ children, ...p }) => {
  const t = useT(), sw = 0.05 * Math.sin(t * 1.4);
  return (
    <Set at={[0, 0.9, 0]} area={2.1} floor={false} bg="#D3E9F2" light={2.3} ambient={0.82} shade={0.74} keyColor="#FFEFD2" keyDir={[-1.8, 3.2, 6.4]} fog={[2.5, 34]} fogColor="#DDEEF4" {...p}>
      <group position={[-7.5, -4.4, -2.0]} scale={2.6}><Street snow={0} lit={0} parked={false} /></group>
      <Ball at={[0, -1.3, -0.15]} r={[2.05, 1.02, 0.95]} mat={clay(INKY.teal, { rough: 0.85 })} /><mesh position={[0, -0.24, -0.1]} material={clay("#EDB58D", { rough: 0.6 })}><cylinderGeometry args={[0.62, 0.7, 0.5, 40]} /></mesh><mesh position={[0, -0.4, -0.1]} rotation={[Math.PI / 2, 0, 0]} material={clay("#17877A", { rough: 0.9 })} castShadow><torusGeometry args={[0.7, 0.09, 14, 56]} /></mesh>
      <Built g={headGeo()} /><Built g={nookGeo()} />
      <group position={[-0.02, 2.0, 0.12]} rotation={[0, 0, sw]}><Seg a={[0, 0, 0]} b={[0, -0.24, 0]} r={0.008} mat={clay("#4A3428")} shadow={false} /><mesh position={[0, -0.29, 0]} material={clay("#F2A541", { rough: 0.4, coat: 0.4, side: THREE.DoubleSide })}><cylinderGeometry args={[0.04, 0.15, 0.12, 32, 1, true]} /></mesh><Ball at={[0, -0.33, 0]} r={0.05} mat={clay("#FFF6DC", { emissive: "#FFE2A0", glow: 1.5 })} shadow={false} /><pointLight position={[0, -0.45, 0.1]} intensity={1.5} distance={2.6} color="#FFD694" /></group>
      <Motes t={t} box={[[-1.2, 0.3, 0.1], [1.2, 1.8, 0.6]]} n={24} />{children}
    </Set>
  );
};
const NAMES = ["Կարեն", "Գագիկ", "Վազգեն", "Սուրեն", "Հրանտ", "Աշոտ", "Մհեր", "Լևոն", "Տիգրան"];
const HOOK_AT = (i: number): V3 => [0.39 + 0.405 * (i % 3), 1.5 - 0.39 * Math.floor(i / 3), -0.5];
const FACE_AT = (i: number): V3 => [-1.12 + 0.37 * (i % 3), 1.5 - 0.42 * Math.floor(i / 3), -0.5];
const HookBoard: React.FC<{ gone: (i: number) => number; drop?: (i: number) => { p: V3; r: number } | null; on?: number }> = ({ gone, on = 1 }) => (
  <group><RBox at={[0.79, 1.12, -0.57]} size={[1.24, 1.2, 0.03]} r={0.012} mat={clay("#B98A5E", { rough: 0.6, coat: 0.2 })} />{NAMES.map((n, i) => { const h = HOOK_AT(i), g = gone(i); return <group key={n}><Seg a={[h[0], h[1] + 0.09, -0.55]} b={[h[0], h[1] + 0.09, -0.48]} r={0.012} mat={metal(GOLD)} />{g < 0.5 && on > 0.02 ? <NameTag at={[h[0], h[1] - 0.06, h[2] + 0.02]} s={0.66 * on} text={n} cord={1} w={0.58} /> : null}</group>; })}</group>
);
const Room: React.FC<ShotP> = ({ t, T }) => {
  // left: the wall of faces and one glance; right: the board of names and a search
  const q1 = pop(t, T.twoQ - 0.05), q2 = pop(t, T.twoQ + 0.25), inn = smooth((t - T.front + 0.15) / 0.45), found = t > T.seen - 0.05 ? 1 : 0, go = smooth((t - T.nameQ + 0.1) / 0.6), dig = t - T.find + 0.35, n = Math.floor(Math.max(0, dig) / 0.36), v = clamp01((dig - n * 0.36) / 0.36), search = dig > 0;
  const bx = lerp(-0.2, 0.36, go), ph: V3 = [lerp(-0.5, 0.0, go) + (go > 0.5 ? 0.02 : 0), lerp(0.78, 0.8, go), 0.5];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.1, 0], h: 3.0, yaw: -0.12, pitch: 0.05 }, { at: T.but, dur: 1.8, c: [0, 1.08, 0], h: 2.72, yaw: 0.03 }, { at: T.front - 0.25, dur: 0.9, c: [-0.46, 1.12, 0], h: 1.95, yaw: 0.08 }, { at: T.nameQ - 0.15, dur: 0.95, c: [0.48, 1.1, 0], h: 1.95, yaw: -0.08 }, { at: T.only - 0.1, dur: 1.4, c: [0.4, 1.0, 0.05], h: 1.8, yaw: -0.02 }]);
  const reach = search ? (n % 2 ? 0.5 : 0.42) : -0.05, pose: BrainPose = { hop: 0.03 * bump(t, T.seen, 0.4) + (search ? 0.03 * Math.abs(Math.sin(t * 8)) : 0), roll: search ? 0.05 * Math.sin(t * 7) : 0, arms: [[-0.5, inn > 0.1 ? 0.12 : -0.08, 0.36], [0.5, reach, search ? -0.05 : 0.18]], face: { smile: search ? (t > T.only ? -0.7 : -0.1) : found ? 1 : 0.6, look: search ? [0.8 * Math.sin(t * 6), 0.5] : inn > 0.1 && go < 0.5 ? [-0.9, found ? 0.9 : -0.3] : [0, 0.2], brow: search ? 0.7 : 0.4, worry: search ? 0.8 : 0 } };
  const lab = (a: number, b: number) => pop(t, a) * (1 - ramp(t, b, 0.2)), g1 = screenOf([-0.74, 1.95, -0.4], cam), g2 = screenOf([0.81, 1.98, -0.4], cam);
  return (
    <>
      <Inside view={cam}>
        {Array.from({ length: 9 }, (_, i) => <Framed key={i} at={FACE_AT(i)} i={i} s={0.92} bab={i === 4} lit={i === 4 && found ? 1 : 0} />)}{found ? <Corners at={[FACE_AT(4)[0], FACE_AT(4)[1], -0.36]} w={0.44} h={0.48} r={0.013} k={pop(t, T.seen - 0.05)} tick={pop(t, T.seen + 0.1)} /> : null}
        <HookBoard gone={(i) => (search && i < n ? 1 : 0)} />
        {search ? NAMES.map((w, i) => { if (i > n) return null; const h = HOOK_AT(i), a = i === n ? v : 1, f = Math.max(0, dig - (i + 1) * 0.36), dx = 0.18 * (random(`nx${i}`) - 0.5), y = i === n ? h[1] + 0.05 * a : Math.max(0.03 + 0.02 * (i % 4), h[1] - 3.2 * f * f), down = y < 0.12; return i === n ? <NameTag key={w} at={[h[0] - 0.05 * a, y - 0.06, -0.48 + 0.45 * a]} rot={[0, 0, 0.15 * Math.sin(a * 9)]} s={0.56 + 0.16 * a} text={w} w={0.58} /> : <NameTag key={w} at={[h[0] + dx - 0.05, y, 0.05 + 0.25 * random(`nz${i}`)]} rot={down ? [-1.35, 0, 0.8 * (random(`nr${i}`) - 0.5)] : [-1.2 * f, 0, 2 * f]} s={0.6} text={w} w={0.58} />; }) : null}
        <BrainToy at={[bx, 0.02, 0.06]} scale={0.86} pose={pose} />
        {inn > 0.02 ? <group position={ph} rotation={[-0.1, 0, 0.06 * Math.sin(t * 2)]} scale={0.92 * inn}><Framed at={[0, 0, 0]} i={0} bab frame="#FFFFFF" /></group> : null}
        <Question at={[-0.72, 1.12 + 0.03 * Math.sin(t * 3), 0.5]} s={0.85 * q1 * (1 - inn)} c={KNOW} yaw={0.3 * Math.sin(t * 2)} /><Question at={[0.75, 1.12 + 0.03 * Math.sin(t * 3 + 1), 0.5]} s={0.85 * q2 * (1 - inn)} c={NAME} yaw={-0.3 * Math.sin(t * 2)} />
        <NameTag at={[1.05, 0.33, 0.42]} rot={[-0.12, -0.15, 0]} s={0.8 * pop(t, T.nameQ + 0.15)} blink={t} />
      </Inside>
      <Tag x={Math.max(250, Math.min(830, g1.x))} y={Math.max(236, g1.y)} on={lab(T.twoQ + 0.1, T.nameQ - 0.1)} size={50} bg="#BFE6DF">ճանաչել</Tag>
      <Tag x={Math.max(250, Math.min(830, g2.x))} y={Math.max(236, g2.y)} on={lab(T.twoQ + 0.4, T.front - 0.2) + lab(T.nameQ, T.dean)} size={50} bg="#FFE68A">վերհիշել</Tag>
    </>
  );
};
// an old computer that knows the file is there
const screenMat = (k: number) => canvasMat(`fn-scr${k}`, 1000, 700, (g) => {
  g.fillStyle = "#2F6E8C"; g.fillRect(0, 0, 1000, 700);
  g.fillStyle = "#FFFFFF"; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(60, 90, 880, 520, 26); g.fill(); g.stroke(); g.fillStyle = "#C9D6E2"; g.beginPath(); g.roundRect(64, 94, 872, 82, 22); g.fill();
  for (const [x, c] of [[110, "#E5695B"], [160, "#F2C230"], [210, "#6FB06A"]] as const) { g.fillStyle = c; g.beginPath(); g.arc(x, 135, 17, 0, 7); g.fill(); }
  g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "850 74px NotoArm"; if (k > 0) g.fillText("Այս ֆայլն արդեն", 624, 282, 540); if (k > 1) g.fillText("գոյություն ունի", 624, 380, 540);
  g.fillStyle = "#DAD5DE"; g.beginPath(); g.roundRect(462, 466, 340, 100, 22); g.fill(); g.fillStyle = "#857C8C"; g.font = "850 58px NotoArm"; g.fillText("Բացել", 632, 519, 300);
});
const Computer: React.FC<ShotP> = ({ t, T }) => {
  const inn = pop(t, T.dean + 0.1), k = t > T.file + 0.75 ? 2 : t > T.file - 0.05 ? 1 : 0, p1 = bump(t, T.what + 0.1, 0.32) + bump(t, T.what + 0.75, 0.32) + bump(t, T.silent, 0.3), q = pop(t, T.what + 0.15), sh = t > T.what ? 0.015 * Math.sin(t * 40) * clamp01(p1) : 0;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.0, 0], h: 2.5, yaw: -0.12, pitch: 0.06 }, { at: T.comp - 0.2, dur: 1.6, c: [0.04, 1.02, 0.1], h: 1.86, yaw: 0.05 }, { at: T.what - 0.1, dur: 1.5, c: [0.08, 1.0, 0.1], h: 1.9, yaw: -0.05 }]);
  const pose: BrainPose = { hop: 0.03 * clamp01(p1), arms: [[-lerp(0.5, 0.66, clamp01(p1)), lerp(0.0, 0.16, clamp01(p1)), 0.22], [0.46, t > T.silent ? 0.3 : -0.1, 0.2]], face: { smile: t > T.what ? -0.8 : 0.3, look: [-0.9, 0.5], brow: 0.8, worry: t > T.what ? 0.8 : 0 } };
  return (
    <>
      <Inside view={cam}>
        <Table at={[-0.3, -0.08, -0.05]} w={1.7} d={0.8} h={0.62} color="#D9B98F" />
        <group position={[-0.32 + sh, 0.54 + 0.5 * (1 - Math.min(1, inn)), -0.08]} scale={Math.max(0.02, inn)}>
          <RBox at={[0, 0.5, 0]} size={[1.34, 0.98, 0.5]} r={0.07} mat={clay("#EADFC8", { rough: 0.45, coat: 0.3 })} /><RBox at={[0, 0.54, 0.235]} size={[1.2, 0.8, 0.04]} r={0.02} mat={clay("#3B4A48")} /><mesh position={[0, 0.54, 0.257]} material={screenMat(k)}><planeGeometry args={[1.12, 0.784]} /></mesh><RBox at={[0.5, 0.075, 0.245]} size={[0.1, 0.03, 0.02]} r={0.008} mat={clay("#7DB862", { emissive: "#7DB862", glow: 0.6 })} />
          <group position={[-0.37, 0.53, 0.28]} scale={0.8}><RBox at={[0, 0, 0]} size={[0.32, 0.26, 0.05]} r={0.022} mat={clay(NAME, { rough: 0.5 })} /><RBox at={[-0.08, 0.14, 0]} size={[0.14, 0.06, 0.05]} r={0.018} mat={clay(NAME, { rough: 0.5 })} /><BabMini at={[0, 0.0, 0.045]} r={0.088} /></group>
        </group>
        <BrainToy at={[0.84, 0.02, 0.32]} scale={0.74} yaw={-0.45} pose={pose} />
        <Question at={[0.86, 1.32 + 0.03 * Math.sin(t * 3), 0.42]} s={0.62 * q} yaw={0.4 * Math.sin(t * 2)} />
      </Inside>
      <Tag x={540} y={236} on={pop(t, T.dean + 0.05)} size={44}>համեմատությունը՝ Բըրնեթի գրքից</Tag>
    </>
  );
};

// ================================================================ fair test
const LABC = "#A9CBC1";
const labGeo = () => build("fn-lab", () => {
  const o: Part[] = [{ g: BX(11, 5.6, 0.1), c: LABC, at: [0, 2.8, -1.9] }, { g: BX(11, 1.0, 0.06), c: "#8DB3A8", at: [0, 0.5, -1.84] }, { g: BX(11, 0.06, 0.1, 0.02), c: "#D5E8E1", at: [0, 1.02, -1.82] }, { g: BX(11, 0.1, 16.3), c: "#C9AE8A", at: [0, -0.05, 5.85] }];
  for (let i = 0; i < 22; i++) o.push({ g: BX(0.4, 0.74, 0.02), c: "#9FC2B7", at: [-4.6 + 0.46 * i, 0.5, -1.81] });
  for (const y of [1.72, 2.26]) { o.push({ g: BX(1.5, 0.045, 0.26, 0.01), c: "#8A5A3A", at: [1.35, y, -1.7] }); for (let i = 0; i < 9; i++) { const k = random(`lb${y}${i}`), x = 0.72 + 0.15 * i; if (k > 0.55) o.push({ g: BX(0.055, 0.28 + 0.06 * (i % 3), 0.18, 0.008), c: ["#C7785E", "#3E7C8A", "#D9A93F", "#7E6BA6"][i % 4], at: [x, y + 0.17 + 0.03 * (i % 3), -1.7] }, { g: BX(0.05, 0.3, 0.18, 0.008), c: ["#5B8DBE", "#A2434F", "#E3DCCB"][i % 3], at: [x + 0.06, y + 0.17, -1.7] }); else if (k > 0.2) o.push({ g: CY(0.045, 0.16, 18), c: ["#8FD3C4", "#F2B56B", "#B9A3DB"][i % 3], at: [x, y + 0.1, -1.7] }, { g: CY(0.025, 0.08, 14), c: "#E9F2F0", at: [x, y + 0.22, -1.7] }); } }
  o.push({ g: CY(0.17, 0.36, 24, 0.22), c: "#D9775A", at: [-1.75, 0.18, -1.45] }); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.18 + 0.04 * (i % 3); o.push(stick([-1.75, 0.34, -1.45], [-1.75 + Math.cos(a) * r, 1.05 + 0.1 * (i % 4), -1.45 + Math.sin(a) * r], 0.012, 0.01, "#5E8A4A"), { g: new THREE.SphereGeometry(1, 12, 10), c: i % 2 ? "#4F9048" : "#76B25E", at: [-1.75 + Math.cos(a) * r * 1.35, 1.15 + 0.1 * (i % 4), -1.45 + Math.sin(a) * r], s: [0.13, 0.2, 0.05], rot: [0, a, -0.6 * Math.cos(a)] }); }
  return o;
});
const Lab: React.FC<StudioProps & { win?: boolean }> = ({ children, win = true, ...p }) => { const t = useT(); return <Set at={[0, 1, 0]} area={2.4} floor={false} bg={LABC} light={2.5} ambient={0.82} shade={0.76} keyColor="#FFF0D8" keyDir={[-2.6, 5.8, 5.4]} {...p}><Built g={labGeo()} />{win ? <><Casement at={[-0.95, 1.98, -1.8]} t={t} s={1.05} />{[0, 1].map((i) => <Beam key={i} at={[-1.42 + 0.5 * i, 2.5, -1.05 + 0.2 * i]} w={0.44} dx={1.4} len={2.5} k={0.28} />)}</> : null}<Motes t={t} box={[[-1.2, 0.7, -0.9], [1.2, 2.3, 0.2]]} n={28} />{children}</Set>; };
const PSY1: ToyLook = { top: "#FFFFFF", hair: "#8D8691", style: "short", legs: "#4A5578", logo: false }, PSY2: ToyLook = { top: "#FFFFFF", hair: "#A2502E", style: "bun", legs: "#5A4B7C", logo: false, skin: "#FAD8BA" };
const Level: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.level) / 0.9), a = lerp(0.24, 0, k) + 0.03 * Math.exp(-1.6 * Math.max(0, t - T.level - 0.6)) * Math.sin((t - T.level) * 8) * (t > T.level + 0.6 ? 1 : 0) + (t < T.level ? 0.015 * Math.sin(t * 2) : 0), Y = 1.72, L = 0.58, end = (s: number): V3 => [s * L * Math.cos(a), Y - s * L * Math.sin(a), 0.1];
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 2.3, yaw: -0.14, pitch: 0.08 }, { at: T.fair.start, dur: 3.8, c: [0, 1.22, 0], h: 2.05, yaw: 0.08 }]);
  const pan = (s: number) => { const e = end(s); return <group key={s}>{[-1, 1].map((q) => <Seg key={q} a={e} b={[e[0] + q * 0.23, e[1] - 0.62, 0.1]} r={0.006} mat={metal(GOLD)} />)}<Lathe at={[e[0], e[1] - 0.66, 0.1]} name="fn-pan" pts={[[0, 0], [0.14, 0.006], [0.25, 0.045], [0.27, 0.05], [0.15, 0.022], [0, 0.015]]} mat={metal("#E2B85A", { rough: 0.25 })} />{s < 0 ? <Framed at={[e[0], e[1] - 0.42, 0.12]} i={4} s={0.98} /> : <NameTag at={[e[0], e[1] - 0.535, 0.13]} text="Ջեյն" s={0.95} w={0.44} />}</group>; };
  const pose = (i: 0 | 1): ToyPose => ({ lean: 0.04, arms: i ? [{ to: [-0.24, 1.22 - 0.04 * a, 0.36], pole: [-1, -0.5, 0] }, { to: [0.22, 0.95, 0.3], pole: [1, -0.4, 0] }] : [{ to: [-0.22, 0.95, 0.3], pole: [-1, -0.4, 0] }, { to: [0.24, 1.18 + 0.04 * a, 0.36], pole: [1, -0.5, 0] }], head: { yaw: i ? -0.2 : 0.2, pitch: 0.02 }, face: { smile: lerp(0.1, 1, k), brow: 0.5 } });
  return (
    <>
      <Lab view={cam}>
        <Lathe at={[0, 0, 0.1]} name="fn-bal" pts={[[0, 0], [0.24, 0], [0.24, 0.04], [0.07, 0.09], [0.035, 0.16], [0.028, 1.6], [0.05, 1.68], [0.02, 1.76], [0, 1.8]]} mat={metal("#E2B85A", { rough: 0.25 })} /><Seg a={end(-1)} b={end(1)} r={0.02} mat={metal("#E2B85A", { rough: 0.25 })} /><Ball at={[0, Y, 0.1]} r={0.045} mat={metal(GOLD)} />{pan(-1)}{pan(1)}
        <People at={[-0.98, 0, -0.32]} yaw={0.55} look={PSY1} pose={pose(0)} eyes={{ yaw: 0.25 }} onHead={<Glasses />} onTorso={<CoatFront shirt="#5C74B0" />} hands={[{ i: 1, dir: [0.2, 0.1, 1], up: [0, 1, 0], pose: "open" }]}><CoatSkirt /></People>
        <People at={[0.98, 0, -0.32]} yaw={-0.55} look={PSY2} pose={pose(1)} eyes={{ yaw: -0.25 }} onTorso={<CoatFront shirt="#C7785E" />} hands={[{ i: 0, dir: [-0.2, 0.1, 1], up: [0, 1, 0], pose: "open" }]}><CoatSkirt /></People>
      </Lab>
      <Tag x={540} y={236} on={pop(t, T.level + 0.5)} size={56}>նույն հարցը</Tag>
    </>
  );
};
const LEARN = ["Ջեյն", "Մարկ", "Լյուսի", "Թոմ", "Էմմա", "Փոլ", "Ռուբի", "Նիլ", "Քեյթ", "Սեմ"];
const Learn: React.FC<ShotP> = ({ t, T }) => {
  const inn = clamp01((t - T.n24 + 0.35) / 0.8), u = clamp01((t - T.n40 + 0.15) / (T.later - T.n40 - 0.15)), x = Math.pow(u, 0.75) * 39.99, n = Math.floor(x), v = x - n, on = t > T.n40 - 0.2, shown = pop(t, T.n24 + 0.25);
  const cam = shotAt(t, [{ at: 0, c: [0, 1.55, -0.3], h: 3.4, yaw: 0.2, pitch: 0.26 }, { at: T.n24 - 0.3, dur: 4.4, c: [0, 1.62, -0.6], h: 3.1, yaw: -0.06, pitch: 0.2 }]), slow = !on ? shown : u < 0.98 ? Math.min(1, v * 5) : 1;
  return (
    <>
      <Lab view={cam} at={[0, 1, 0]} area={3.2} win={false}>
        <RBox at={[0, 2.32, -1.5]} size={[2.5, 1.36, 0.08]} r={0.03} mat={clay("#3B3650")} /><RBox at={[0, 2.32, -1.45]} size={[2.36, 1.22, 0.04]} r={0.015} mat={clay("#F7FBFD", { emissive: "#FFFFFF", glow: 0.15 })} />
        {shown > 0.02 ? <group position={[-0.58, 2.32, -1.4]} scale={[slow, 1, 1]}><Framed at={[0, 0, 0.02]} i={n * 7 + 4} s={2.5} /></group> : null}{shown > 0.02 ? <group position={[0.55, 2.32, -1.38]} scale={[slow, 1, 1]}><NameTag at={[0, 0, 0.02]} text={LEARN[n % 10]} s={1.75} w={0.62} /></group> : null}
        <Folk people={Array.from({ length: 24 }, (_, i) => { const r = Math.floor(i / 6), c = i % 6; return { x: (c - 2.5) * 0.5 + (r % 2 ? 0.12 : -0.12), z: -0.35 + r * 0.58, y: -0.35 - 1.6 * (1 - smooth(inn * 1.8 - 0.03 * i)), s: 0.94, yaw: Math.PI, id: i + 11 }; })} hop={(i) => 0.012 * Math.sin(t * 4 + i)} />
      </Lab>
      <Tag x={540} y={236} on={on ? pop(t, T.n40 - 0.15) : pop(t, T.n24 - 0.05)} size={58} bg={on ? "#FFE68A" : "#FFFFFF"}>{on ? "40 դեմք՝ անուններով" : "24 մարդ"}</Tag>
      {on ? <Tag x={540} y={1046} on={pop(t, T.n40)} size={52}>{n + 1} / 40</Tag> : null}
    </>
  );
};
const TEST: ToyLook = { top: "#E08A4C", hair: "#6B3A2E", style: "bob", legs: "#4A5578", logo: false };
const Press: React.FC<{ at: V3; c: string; text: string; k: number }> = ({ at, c, text, k }) => <group position={at} rotation={[0.35, 0, 0]}><RBox at={[0, -0.01, 0]} size={[0.36, 0.05, 0.24]} r={0.02} mat={clay("#4A4460")} /><RBox at={[0, 0.035 - 0.025 * k, 0]} size={[0.3, 0.06, 0.18]} r={0.028} mat={gloss(c, { emissive: c, glow: 0.35 * r20(k) })} /><Words at={[0, 0.067 - 0.025 * k, 0]} rot={[-Math.PI / 2, 0, 0]} h={0.13} max={0.27} color="#FFFFFF">{text}</Words></group>;
const Ask: React.FC<ShotP> = ({ t, T }) => {
  const f = pop(t, T.ofF - 0.1), n = pop(t, T.ofN - 0.1), y1 = bump(t, T.known2 + 0.15, 0.4), y2 = bump(t, T.known2 + 0.8, 0.4), side = t > T.ofN - 0.15 && t < T.sameQ - 0.2 ? 1 : t > T.known2 + 0.55 ? 1 : -1;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0.1], h: 2.05, yaw: 0.12, pitch: 0.14 }, { at: T.later - 0.1, dur: 4.6, c: [0, 1.2, 0.1], h: 1.85, yaw: -0.08, pitch: 0.17 }]), q = pop(t, T.sameQ - 0.1), a = screenOf([-0.56, 1.42, 0.2], cam), b = screenOf([0.56, 1.42, 0.2], cam);
  const pose: ToyPose = { lean: 0.1, arms: [{ to: [-0.17, 0.96 - 0.05 * y1, 0.44], pole: [-1, -0.5, 0] }, { to: [0.17, 0.96 - 0.05 * y2, 0.44], pole: [1, -0.5, 0] }], head: { yaw: 0.35 * side * clamp01(f), pitch: 0.12 }, face: { smile: 0.3, brow: 0.5, worry: 0.2 } };
  return (
    <>
      <Lab view={cam}>
        <Table at={[0, 0, 0.35]} w={2.0} d={0.85} h={0.8} color="#F7F1E8" /><People at={[0, 0, -0.32]} look={TEST} pose={pose} eyes={{ yaw: 0.35 * side, pitch: -0.2 }} hands={[{ i: 0, dir: [0.05, -0.2, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [-0.05, -0.2, 1], up: [0, 1, 0], pose: "flat" }]} />
        <Framed at={[-0.56, 1.04, 0.2]} rot={[-0.08, 0.2, 0]} i={4} s={1.12 * f} /><NameTag at={[0.56, 0.98, 0.2]} rot={[-0.08, -0.2, 0]} text="Մարկ" s={1.1 * n} w={0.46} />
        <Press at={[-0.2, 0.83, 0.42]} c="#2FA06A" text="այո" k={y1} /><Press at={[0.2, 0.83, 0.42]} c="#D65A5A" text="ոչ" k={y2} />
      </Lab>
      {q > 0.02 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: clamp01(q) }}>{[a, b].map((p, i) => <path key={i} d={`M ${540 + (i ? 90 : -90)} 285 Q ${p.x} 330 ${p.x} ${p.y - 20}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />)}{[a, b].map((p, i) => <polygon key={i} points={`${p.x - 20},${p.y - 34} ${p.x + 20},${p.y - 34} ${p.x},${p.y - 2}`} fill={INK} />)}</svg> : null}
      <Tag x={540} y={246} on={q} size={70}>ծանո՞թ է</Tag>
    </>
  );
};
const Crown: React.FC<{ at: V3; s: number }> = ({ at, s }) => s <= 0.02 ? null : <group position={at} scale={s}><mesh material={metal(GOLD, { rough: 0.25 })} castShadow><cylinderGeometry args={[0.13, 0.12, 0.07, 36]} /></mesh>{Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 + 0.31; return <group key={i} position={[0.115 * Math.cos(a), 0.08, 0.115 * Math.sin(a)]}><mesh material={metal(GOLD, { rough: 0.25 })} castShadow><coneGeometry args={[0.04, 0.11, 14]} /></mesh><Ball at={[0, 0.06, 0]} r={0.018} mat={gloss("#E05B4C")} /></group>; })}</group>;
const Bars: React.FC<ShotP> = ({ t, T }) => {
  const g1 = smooth((t - T.samePh - 0.7) / (T.n73 - T.samePh)), g2 = smooth((t - T.n85 + 0.55) / 1.1), S = 1.5, h1 = Math.max(0.03, 0.73 * S * g1), h2 = Math.max(0.03, 0.85 * S * g2), y0 = 0.12, win = pop(t, T.won - 0.5), hop = 0.05 * Math.abs(Math.sin(t * 6)) * clamp01(win);
  const cam = shotAt(t, [{ at: 0, c: [0, 0.68, 0], h: 2.6, yaw: 0.16, pitch: 0.08 }, { at: T.samePh - 0.1, dur: 4.4, c: [0, 0.66, 0], h: 2.45, yaw: -0.06 }, { at: T.inThis, dur: 3, c: [0, 0.7, 0], h: 2.55, yaw: 0.06 }]);
  const a = screenOf([-0.62, y0 + h1 * 0.5, 0.2], cam), b = screenOf([0.62, y0 + h2 * 0.5, 0.2], cam), la = screenOf([-0.62, 0, 0.3], cam), lb = screenOf([0.62, 0, 0.3], cam);
  return (
    <>
      <Lab view={cam}>
        <RBox at={[0, 0.06, 0]} size={[2.4, 0.12, 0.7]} r={0.03} mat={clay("#A9C4BA")} />
        <RBox at={[-0.62, y0 + h1 / 2, 0]} size={[0.5, h1, 0.34]} r={0.03} mat={clay(KNOW, { rough: 0.5, coat: 0.25 })} /><RBox at={[0.62, y0 + h2 / 2, 0]} size={[0.5, h2, 0.34]} r={0.03} mat={clay(NAME, { rough: 0.5, coat: 0.25 })} />
        <Framed at={[-0.62, y0 + h1 + 0.2, 0.03]} i={4} s={0.98 * pop(t, T.samePh)} /><NameTag at={[0.62, y0 + h2 + hop - 0.005, 0.03]} text="Ջեյն" legs={0.7} mood={win > 0.5 ? "happy" : "ok"} s={0.98 * pop(t, T.sameN - 0.1)} w={0.46} /><Crown at={[0.62, y0 + h2 + 0.38 + hop, 0.03]} s={win} />
        {win > 0.02 ? <RBox at={[-0.02, y0 + 0.73 * S, 0.18]} size={[1.5 * clamp01(win), 0.012, 0.012]} r={0.004} mat={clay(INK)} shadow={false} /> : null}
      </Lab>
      <Tag x={540} y={236} on={pop(t, T.samePh + 0.4)} size={52}>ճիշտ պատասխաններ</Tag>
      <Tag x={a.x} y={a.y} on={pop(t, T.n73 - 0.5)} size={66}>{Math.round(73 * g1)}%</Tag><Tag x={b.x} y={b.y} on={pop(t, T.n85 - 0.5)} size={66}>{Math.round(85 * g2)}%</Tag>
      <Tag x={la.x - 6} y={la.y + 40} on={pop(t, T.samePh + 0.1)} size={37}>նույն լուսանկարը</Tag><Tag x={lb.x + 6} y={lb.y + 40} on={pop(t, T.sameN)} size={37}>նույն անունը</Tag>
      <Tag x={la.x - 6} y={la.y + 100} on={pop(t, T.inThis)} size={31} line="#A9A0AE" ink="#5E5668">ուրիշ լուսանկար՝ 64%</Tag><Tag x={lb.x + 6} y={lb.y + 100} on={pop(t, T.inThis + 0.15)} size={31} line="#A9A0AE" ink="#5E5668">այլ տառերով՝ 83%</Tag>
    </>
  );
};

// ================================================================ baker
const Slip: React.FC<ShotP> = ({ t, T }) => {
  const t1 = T.baker.start + 0.55, t2 = T.hard - 0.55, HK: V3 = [0.1, 1.5, -0.35], one = (a: number) => { const f = t - a; if (f < -0.55 || f > 1.1) return null; const up = smooth((f + 0.55) / 0.35), sl = clamp01(f / 0.25), dr = Math.max(0, f - 0.22), p: V3 = [lerp(0.45, HK[0], up) - 0.05 * sl, lerp(0.75, HK[1] - 0.24, up) - 0.06 * sl - 3.4 * dr * dr, lerp(0.3, HK[2] + 0.06, up) + 0.12 * sl]; return p[1] < -0.05 ? null : <NameTag key={a} at={p} rot={[0, 0, 0.5 * sl + 1.8 * dr]} s={0.95} blink={t} cord={1} />; }, busy = bump(t, t1 - 0.5, 0.5) + bump(t, t2 - 0.5, 0.5);
  const cam = shotAt(t, [{ at: 0, c: [0.2, 1.0, 0], h: 2.0, yaw: 0.12, pitch: 0.04 }, { at: T.baker.start, dur: 2.8, c: [0.18, 1.02, 0], h: 1.8, yaw: -0.05 }]);
  return (
    <Inside view={cam}>
      <RBox at={[0.1, 1.56, -0.56]} size={[0.62, 0.3, 0.05]} r={0.02} mat={clay(WOOD, { rough: 0.5, coat: 0.2 })} /><Seg a={[HK[0], HK[1] + 0.05, -0.54]} b={[HK[0], HK[1], -0.38]} r={0.024} mat={metal(GOLD)} /><Seg a={[HK[0], HK[1], -0.38]} b={[HK[0], HK[1] - 0.015, -0.27]} r={0.02} mat={metal(GOLD)} />
      {one(t1)}{one(t2)}<NameTag at={[-0.25, 0.04, 0.35]} rot={[-1.35, 0, 0.3]} s={t > t1 + 0.8 ? 0.95 : 0} cord={0} />
      <BrainToy at={[0.72, 0.02, 0.05]} scale={0.95} yaw={-0.3} pose={{ hop: 0.12 * clamp01(busy), arms: [[-0.52, lerp(-0.05, 0.42, clamp01(busy)), 0.1], [0.5, t > t2 + 0.3 ? 0.3 : -0.08, 0.2]], face: { smile: t > t1 + 0.2 ? -0.7 : 0.5, look: [-0.8, busy > 0.2 ? 0.8 : -0.5], brow: 0.6, worry: t > t1 + 0.2 ? 0.7 : 0 } }} />
    </Inside>
  );
};
const Plate: React.FC<{ at: V3; text: string; fill: string; s?: number; w?: number; rot?: V3 }> = ({ at, text, fill, s = 1, w, rot }) => { const W0 = w ?? text.length * 0.088 + 0.16; return s <= 0.02 ? null : <group position={at} rotation={rot} scale={s}><RBox at={[0, 0, 0]} size={[W0, 0.21, 0.045]} r={0.02} mat={clay(fill, { rough: 0.45, coat: 0.35 })} /><Words at={[0, -0.004, 0.0245]} h={0.165} max={W0 - 0.07} color={fill === KNOW ? "#FFFFFF" : INK}>{text}</Words></group>; };
const Sixteen: React.FC<ShotP> = ({ t, T }) => {
  const f = smooth((t - T.strange - 0.45) / 0.65), cam = shotAt(t, [{ at: 0, c: [0.05, 1.3, 0], h: 2.35, yaw: 0.16, pitch: 0.05 }, { at: T.classic - 0.1, dur: 2.2, c: [0.05, 1.32, 0], h: 2.2, yaw: 0.02 }, { at: T.strange + 0.3, dur: 1.4, c: [0.02, 1.28, 0.2], h: 1.7, yaw: -0.05 }]);
  const pose: ToyPose = { arms: [{ to: [-0.1, 1.38, 0.24], pole: [-1, -0.7, 0] }, { to: [0.06, 1.02, 0.24], pole: [1, -0.5, 0] }], head: { yaw: 0.1, pitch: -0.05 }, face: { smile: 0.4, brow: 0.6 } };
  return (
    <>
      <Lab view={cam}>
        <RBox at={[0.22, 1.42, -0.62]} size={[1.7, 1.78, 0.05]} r={0.02} mat={clay("#8FAFA6")} />{[-0.5, 0.94].map((x) => <Seg key={x} a={[x, 0.55, -0.66]} b={[x, 0.02, -0.75]} r={0.025} mat={clay("#A4774C")} />)}
        {Array.from({ length: 16 }, (_, i) => i === 6 && f > 0.02 ? null : <Framed key={i} at={[-0.38 + 0.4 * (i % 4), 2.06 - 0.43 * Math.floor(i / 4), -0.56]} i={[0, 1, 2, 3, 5, 6, 4, 7, 8, 9, 10, 1, 3, 0, 5, 2][i]} s={0.94 * pop(t, T.classic - 0.05 + 0.045 * i)} />)}
        {f > 0.02 ? <group position={mix3([0.42, 1.63, -0.56], [0.2, 1.5, 0.42], f)} rotation={[0, -0.1 * f, 0]} scale={lerp(0.94, 1.75, f)}><Framed at={[0, 0, 0]} i={4} frame="#FFFFFF" /></group> : null}
        <Plate at={[0.18, 0.98, 0.5]} text="ազգանուն" fill={NAME} s={0.98 * pop(t, T.sur - 0.05)} rot={[0, -0.1, 0]} w={1.0} /><Plate at={[0.18, 0.74, 0.5]} text="մասնագիտություն" fill={KNOW} s={0.98 * pop(t, T.jobs - 0.05)} rot={[0, -0.1, 0]} w={1.24} />
        <People at={[-0.86, 0, 0.05]} yaw={0.75} look={TEST} pose={pose} eyes={{ yaw: 0.2 }} hands={[{ i: 0, dir: [0.2, 1, 0], up: [-0.3, 0, 1], pose: "point" }, { i: 1, dir: [-0.8, 0.3, 0.3], up: [0, 0.4, 1], pose: "open" }]} />
      </Lab>
      <Tag x={540} y={236} on={pop(t, T.classic + 0.1)} size={56}>16 դեմք</Tag>
    </>
  );
};
const Tiles5: React.FC<{ word: string; at: V3; fill: string; s?: number; a?: number }> = ({ word, at, fill, s = 1, a = 1 }) => s <= 0.02 ? null : <group position={at} scale={s}>{word.split("").map((c, i) => <group key={i} position={[(i - (word.length - 1) / 2) * 0.2, 0, 0]}><RBox at={[0, 0, 0]} size={[0.185, 0.22, 0.07]} r={0.03} mat={a > 0.98 ? clay(fill, { rough: 0.45, coat: 0.35 }) : fade(fill, a)} /><Words at={[0, 0.0, 0.0365]} h={0.21} max={0.17} color={fill === KNOW ? "#FFFFFF" : INK}>{c}</Words></group>)}</group>;
const Versions: React.FC<ShotP> = ({ t, T }) => {
  const e = smooth((t - T.eng + 0.05) / 0.6), k1 = pop(t, T.bk - 0.1), k2 = pop(t, T.job - 0.1), cam = shotAt(t, [{ at: 0, c: [0, 1.22, 0], h: 2.35, yaw: 0.0, pitch: 0.05 }, { at: T.sameW - 0.1, dur: 5.6, c: [0, 1.24, 0], h: 2.2, yaw: 0.0 }]);
  const pose = (i: number): ToyPose => ({ arms: i ? [{ swing: 0.03, bend: 0.3 }, { to: [0.27, 1.16, 0.3], pole: [1, -0.5, 0] }] : [{ to: [-0.3, 0.92, 0.27], pole: [-1, -0.4, -0.3] }, { to: [0.3, 0.92, 0.27], pole: [1, -0.4, -0.3] }], head: { roll: 0.05 * Math.sin(t * 2 + i * 2), yaw: i ? -0.08 : 0.08 }, face: { smile: i && k2 > 0.5 ? 1 : 0.35, brow: 0.3 } });
  return (
    <>
      <Lab view={cam}>
        <RBox at={[0, 1.2, -0.7]} size={[0.06, 2.6, 2.0]} r={0.02} mat={clay("#9CBDB2")} />
        <group position={[-0.58, 0, -0.05]}><mesh position={[0, 0.03, 0]} material={clay("#EFE3CF")} receiveShadow><cylinderGeometry args={[0.4, 0.42, 0.06, 44]} /></mesh><People at={[0, 0.06, 0]} yaw={0.08} look={STR} pose={pose(0)} onHead={<Freckles />} eyes={{ yaw: 0.05 }} /><NameTag at={[0, 0.98, 0.385]} text="Բեյքեր" s={0.98 * k1} w={0.72} /></group>
        <group position={[0.58, 0, -0.05]}><mesh position={[0, 0.03, 0]} material={clay("#EFE3CF")} receiveShadow><cylinderGeometry args={[0.4, 0.42, 0.06, 44]} /></mesh><People at={[0, 0.06, 0]} yaw={-0.08} look={STR} pose={pose(1)} onHead={<><Freckles />{k2 > 0.02 ? <group scale={Math.min(1.05, k2)}><Chef /></group> : null}</>} onTorso={k2 > 0.5 ? <Apron c="#FFFFFF" /> : null} hands={[{ i: 1, dir: [-0.3, 0.1, 1], up: [0, -1, 0], pose: "open" }]}>{k2 > 0.02 ? <group position={palm(pose(1), 1, [-0.3, 0.1, 1], 0.1)} scale={0.62 * k2}><Loaf at={[0, 0.09, 0]} /></group> : null}</People><Plate at={[0, 0.98, 0.3]} text="հացթուխ" fill={KNOW} s={0.98 * k2} w={0.82} /></group>
        <Tiles5 word="Baker" at={[lerp(-0.58, 0, e), 2.16 + 0.24 * e, 0.32]} fill={NAME} s={0.92 * pop(t, T.bk + 0.15)} /><Tiles5 word="baker" at={[lerp(0.58, 0, e), 2.16, 0.321]} fill={KNOW} s={0.92 * pop(t, T.job + 0.15)} />
      </Lab>
      <Tag x={296} y={1048} on={pop(t, T.v1 - 0.4)} size={42}>տարբերակ 1</Tag><Tag x={784} y={1048} on={pop(t, T.v2)} size={42}>տարբերակ 2</Tag>
      {e > 0.5 ? <Tag x={540} y={192} on={pop(t, T.eng + 0.35)} size={54}>անգլերեն՝ նույն բառը</Tag> : null}
    </>
  );
};
const LOAF: [number, number][] = [[-0.26, 0], [-0.22, 0.085], [-0.1, 0.12], [0.1, 0.12], [0.22, 0.085], [0.26, 0], [0.22, -0.085], [0.1, -0.12], [-0.1, -0.12], [-0.22, -0.085]];
const Loaf: React.FC<{ at: V3; rot?: V3; s?: number; dull?: boolean }> = ({ at, rot = [0, 0, 0], s = 1, dull }) => s <= 0.02 ? null : <group position={at} rotation={rot} scale={s}><group rotation={[-Math.PI / 2, 0, 0]}><Puff name="fn-loaf" pts={LOAF} at={[0, 0, -0.05]} depth={0.05} bevel={0.045} mat={clay(dull ? "#C9C0B6" : "#D98F45", { rough: 0.55, coat: dull ? 0 : 0.3 })} /></group>{[-0.12, 0, 0.12].map((x) => <Seg key={x} a={[x - 0.03, 0.088, 0.06]} b={[x + 0.03, 0.088, -0.06]} r={0.013} mat={clay(dull ? "#E0DAD2" : "#F3CE93")} shadow={false} />)}</group>;
const SMITH: ToyLook = { top: "#B9583F", hair: "#2C2430", style: "short", legs: "#4F4552", shoes: "#3B322D", logo: false, skin: "#EDB98F" }, DARB: ToyLook = { ...SMITH, top: "#3F4A6B" };
// a stone wall with tongs, horseshoes and hammers
const forgeGeo = () => build("fn-forge", () => {
  const o: Part[] = [{ g: BX(9, 6, 0.1), c: "#6F7B8B", at: [0, 2, -1.42] }, { g: BX(9, 0.1, 15.9), c: "#8A7460", at: [0, -0.05, 6.05] }];
  for (let r = 0; r < 14; r++) for (let i = 0; i < 9; i++) { const w = 0.4 + 0.12 * random(`fw${r}${i}`); o.push({ g: BX(0.46, 0.22, 0.05, 0.02), c: ["#8794A5", "#7C899A", "#939FAF", "#808A98"][Math.floor(random(`fc${r}${i}`) * 4)], at: [-2.2 + 0.52 * i + (r % 2) * 0.26, 0.12 + 0.25 * r, -1.36], s: [w / 0.46, 1, 1] }); }
  o.push({ g: BX(1.2, 0.06, 0.05, 0.01), c: "#6B4529", at: [-0.62, 2.02, -1.3] }); for (let i = 0; i < 4; i++) { const x = -1.08 + 0.3 * i; if (i % 2) o.push({ g: new THREE.TorusGeometry(0.085, 0.02, 10, 26, Math.PI * 1.4), c: "#4F5866", at: [x, 1.86, -1.28], rot: [0, 0, -0.63 + Math.PI * 0.8] }); else o.push({ g: BX(0.03, 0.34, 0.03, 0.008), c: "#A4774C", at: [x, 1.8, -1.28] }, { g: BX(0.15, 0.08, 0.06, 0.015), c: "#4F5866", at: [x, 1.98, -1.27] }); }
  return o;
});
const Smith: React.FC<ShotP> = ({ t, T }) => {
  const per = 0.62, u = (((t - T.smith + 10 * per) / per) % 1 + 1) % 1, hit = u < 0.35 ? smooth(1 - u / 0.35) : smooth((u - 0.35) / 0.65), up = lerp(1.08, 1.6, hit), spark = u > 0.32 && u < 0.75 ? (u - 0.32) / 0.43 : 0;
  const cam = shotAt(t, [{ at: 0, c: [-0.1, 1.15, 0], h: 2.25, yaw: -0.14, pitch: 0.08 }, { at: T.arm - 0.1, dur: 3, c: [0, 1.17, 0], h: 2.1, yaw: 0.06 }]);
  const p1: ToyPose = { arms: [{ to: [-0.1, 1.08, 0.23], pole: [-1, -0.5, 0] }, { swing: 0.03, bend: 0.3 }], head: { yaw: 0.05, roll: 0.05 * Math.sin(t * 2) }, face: { smile: 0.9, brow: 0.4 } }, p2: ToyPose = { lean: 0.16, arms: [{ to: [-0.14, up, 0.3], pole: [-1, 0.2, -0.3] }, { to: [0.16, 0.95, 0.42], pole: [1, -0.4, 0] }], head: { pitch: 0.12 }, face: { smile: 0.5, brow: -0.1 } }, hp = palm(p2, 0, [0.1, 0.35, 1], 0.06);
  return (
    <>
      <Set view={cam} at={[0, 1, 0]} area={2.2} floor={false} bg="#7E8A9A" light={2.3} ambient={0.72} shade={0.8} keyColor="#FFEBCB" keyDir={[-2.6, 5.8, 5.4]}>
        <Built g={forgeGeo()} /><pointLight position={[0.86, 0.95, -0.3]} intensity={2.6 + 0.3 * Math.sin(t * 11)} distance={3} color="#FF8A3C" /><Beam at={[-1.7, 2.7, -0.8]} w={0.6} dx={1.5} len={2.7} k={0.28} /><Motes t={t} box={[[-1.2, 0.6, -0.7], [0.6, 2.2, 0.2]]} n={22} /><Soft pts={vapour(t, 8, "fnf", [0.86, 1.9, -0.7], [0.3, 0.1, 0.1], 0.8, 0.14, 0.45)} color="#C9C3CC" />
        {/* a hearth behind the smith */}
        <RBox at={[0.86, 0.6, -1.05]} size={[1.0, 1.2, 0.6]} r={0.04} mat={clay("#8D7C7A")} /><RBox at={[0.86, 1.6, -1.1]} size={[0.6, 1.0, 0.42]} r={0.04} mat={clay("#9C8B88")} /><RBox at={[0.86, 0.86, -0.74]} size={[0.62, 0.36, 0.04]} r={0.015} mat={clay("#2A0C00", { emissive: "#A82A08", glow: 0.8, env: 0 })} shadow={false} />{[-0.18, 0, 0.18].map((x, i) => <Flame key={x} at={[0.86 + x, 0.7, -0.7]} s={0.62 + 0.12 * (i % 2)} t={t} i={i} />)}
        <People at={[-0.56, 0, 0]} yaw={0.12} look={DARB} pose={p1} eyes={{ yaw: 0.05 }} onHead={<Moustache />} onTorso={<><Puff name="fn-shirt" pts={[[-0.075, 0.12], [0.075, 0.12], [0.045, 0.02], [0, -0.075], [-0.045, 0.02]]} at={[0, 0.385, 0.108]} depth={0.014} bevel={0.01} mat={clay("#FFFFFF")} /><Lathe at={[0, 0.3, 0.136]} name="fn-tie" pts={[[0, 0], [0.026, 0.03], [0.014, 0.16], [0, 0.16]]} scale={[1, 1, 0.45]} mat={gloss("#C9503F")} /></>} hands={[{ i: 0, dir: [0.9, 0.2, 0.2], up: [0, 0.3, 1], pose: "flat" }]} /><NameTag at={[-0.52, 0.8, 0.34]} text="Դարբինյան" s={0.98 * pop(t, T.darb - 0.1)} w={0.98} rot={[0, 0.06, 0]} />
        <People at={[0.55, 0, -0.18]} yaw={-0.12} look={SMITH} pose={p2} eyes={{ pitch: -0.35 }} onHead={<><Moustache /><mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={clay("#C9503F")}><torusGeometry args={[0.208, 0.02, 10, 44]} /></mesh></>} onTorso={<Apron c="#7A5B45" />} hands={[{ i: 0, dir: [0.1, 0.35, 1], up: [-1, 0.2, 0], pose: "fist" }, { i: 1, dir: [-0.3, -0.05, 1], up: [0, 1, 0], pose: "fist" }]}>
          <group position={hp} rotation={[lerp(0.35, -0.75, hit), 0.1, 0]}><RBox at={[0, 0, 0.1]} size={[0.028, 0.028, 0.3]} r={0.01} mat={clay("#A4774C")} /><RBox at={[0, 0, 0.26]} size={[0.075, 0.17, 0.075]} r={0.018} mat={metal("#8F98A3")} /></group></People>
        <group position={[0.42, 0, 0.36]}><RBox at={[0, 0.26, 0]} size={[0.36, 0.52, 0.32]} r={0.05} mat={clay("#A4774C")} /><RBox at={[0, 0.58, 0]} size={[0.2, 0.14, 0.18]} r={0.03} mat={metal("#6E7884")} /><RBox at={[0, 0.7, 0]} size={[0.44, 0.12, 0.2]} r={0.03} mat={metal("#7E8894")} /><mesh position={[-0.32, 0.71, 0]} rotation={[0, 0, Math.PI / 2]} material={metal("#7E8894")} castShadow><coneGeometry args={[0.06, 0.24, 24]} /></mesh><RBox at={[0.08, 0.775, 0.02]} size={[0.34, 0.03, 0.05]} r={0.012} rot={[0, 0.5, 0]} mat={clay("#FF9A3C", { emissive: "#FF6A1A", glow: 1 })} />
          {spark > 0 ? Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + i, r = spark * (0.2 + 0.25 * random(`sk${i}`)); return <Ball key={i} at={[Math.cos(a) * r, 0.82 + 0.34 * Math.sin(Math.PI * spark) * (0.4 + random(`sh${i}`)), Math.sin(a) * r * 0.6]} r={0.016 * (1 - spark)} mat={clay("#FFD43B", { emissive: "#FFB01A", glow: 1.2 })} shadow={false} />; }) : null}</group>
        <Plate at={[0.62, 0.5, 0.66]} text="դարբին" fill={KNOW} s={0.98 * pop(t, T.smith - 0.1)} w={0.74} />
      </Set>
    </>
  );
};
const Easier: React.FC<ShotP> = ({ t, T }) => {
  const g = smooth((t - T.as) / 1.0), h1 = Math.max(0.03, 0.26 * smooth((t - T.as - 0.4) / 0.7)), h2 = Math.max(0.03, 0.74 * g), cam = shotAt(t, [{ at: 0, c: [0, 0.98, 0], h: 2.4, yaw: 0.12, pitch: 0.08 }, { at: T.as - 0.1, dur: 3.2, c: [0, 0.98, 0], h: 2.2, yaw: -0.05 }]);
  const pose = (i: 0 | 1): ToyPose => i ? { arms: [{ to: [-0.33, 1.62, 0.12], pole: [-1, -0.3, 0] }, { to: [0.33, 1.62, 0.12], pole: [1, -0.3, 0] }], head: { roll: 0.06 * Math.sin(t * 5) }, face: { smile: 1, brow: 0.6 } } : { arms: [{ to: [-0.29, 1.5 + 0.012 * Math.sin(t * 12), 0.08], pole: [-1, 0, 0.1] }, { swing: 0.03, bend: 0.3 }], head: { roll: -0.12, pitch: 0.05 }, face: { smile: -0.5, brow: 0.5, worry: 0.6 } };
  return (
    <>
      <Lab view={cam}>
        <People at={[-0.86, 0, -0.35]} yaw={0.3} look={{ top: "#8A78A8", hair: "#2C2430", style: "short", logo: false, skin: "#EDB98F" }} pose={pose(0)} eyes={{ yaw: 0.25, pitch: 0.2 }} hands={[{ i: 0, dir: [0.8, 0.6, 0], up: [0, 0, -1], pose: "open" }]} /><Question at={[-0.86, 2.02, -0.3]} s={0.55 * pop(t, T.as + 0.5)} yaw={0.3 * Math.sin(t * 2)} />
        <People laugh={0.7 + 0.3 * Math.sin(t * 6)} at={[0.9, 0, -0.35]} yaw={-0.3} look={TEST} pose={pose(1)} eyes={{ yaw: -0.2 }} hands={[{ i: 0, dir: [-0.2, 1, 0], up: [0, 0, -1], pose: "open" }, { i: 1, dir: [0.2, 1, 0], up: [0, 0, -1], pose: "open" }]} />
        <RBox at={[-0.28, 0.03 + h1 / 2, 0.15]} size={[0.42, h1, 0.32]} r={0.03} mat={clay(NAME, { rough: 0.5, coat: 0.25 })} /><RBox at={[0.3, 0.03 + h2 / 2, 0.15]} size={[0.42, h2, 0.32]} r={0.03} mat={clay(KNOW, { rough: 0.5, coat: 0.25 })} />
        <NameTag at={[-0.28, 0.03 + h1, 0.17]} text="Բեյքեր" legs={0.5} mood="sad" s={0.76} w={0.66} /><Plate at={[0.3, h2 + 0.14, 0.18]} text="հացթուխ" fill={KNOW} s={0.76} w={0.82} /><Loaf at={[0.3, h2 + 0.28, 0.16]} s={0.8} />
      </Lab>
      <Tag x={540} y={236} on={pop(t, T.much - 0.1)} size={54}>ավելի հեշտ էին հիշում</Tag><Tag x={852} y={1066} on={pop(t, T.as)} size={38}>սխեմա</Tag>
    </>
  );
};

// ================================================================ meaning: what a word is tied to
const Sack: React.FC<{ at: V3; s?: number; dull?: boolean }> = ({ at, s = 1 }) => <group position={at} scale={s}><Lathe at={[0, 0, 0]} name="fn-sack" pts={[[0, 0], [0.19, 0.0], [0.235, 0.07], [0.225, 0.28], [0.18, 0.4], [0.11, 0.45], [0.15, 0.52], [0.1, 0.52], [0, 0.47]]} scale={[1, 1, 0.8]} mat={clay("#E9DCC3", { rough: 0.95 })} /><mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]} material={clay("#A4774C")}><torusGeometry args={[0.115, 0.014, 8, 30]} /></mesh><Ball at={[0, 0.505, 0]} r={[0.12, 0.035, 0.1]} mat={clay("#FFFFFF", { rough: 1 })} /></group>;
const ovenGeo = () => build("fn-oven", () => {
  const o: Part[] = [{ g: BX(1.3, 0.7, 0.9, 0.04), c: "#C98A72", at: [0, 0.35, 0] }, { g: BX(1.4, 0.07, 1.0, 0.02), c: "#E9DCC3", at: [0, 0.73, 0] }, { g: new THREE.SphereGeometry(0.6, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2), c: "#D99C84", at: [0, 0.76, -0.02] }, { g: CY(0.1, 0.6, 18), c: "#B9776A", at: [0, 1.5, -0.2] }, { g: CY(0.13, 0.06, 18), c: "#E9DCC3", at: [0, 1.8, -0.2] }, { g: BX(0.62, 0.36, 0.2, 0.02), c: "#B9776A", at: [0, 0.92, 0.5] }];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) if (random(`ov${r}${i}`) > 0.35) o.push({ g: BX(0.22, 0.12, 0.02), c: random(`oc${r}${i}`) > 0.5 ? "#B97A64" : "#D9A08A", at: [-0.5 + 0.25 * i + (r % 2) * 0.06, 0.1 + 0.16 * r, 0.452] });
  return o;
});
const Oven: React.FC<{ at: V3; s?: number; k?: number; t: number; yaw?: number }> = ({ at, s = 1, k = 1, t, yaw = 0 }) => <group position={at} rotation={[0, yaw, 0]} scale={s}><Built g={ovenGeo()} /><RBox at={[0, 0.9, 0.59]} size={[0.44, 0.27, 0.05]} r={0.022} mat={clay(k > 0.3 ? "#2A0C00" : "#4A3A44", k > 0.3 ? { emissive: "#A82A08", glow: r20(k * (0.75 + 0.1 * Math.sin(t * 9))), env: 0 } : {})} shadow={false} />{k > 0.3 ? [-0.12, 0, 0.12].map((x, i) => <Flame key={x} at={[x, 0.79, 0.62]} s={(0.42 + 0.08 * (i % 2)) * k} t={t} i={i} />) : null}{k > 0.3 ? <pointLight position={[0, 0.95, 1.0]} intensity={0.9 * k} distance={1.8} color="#FF9A4A" /> : null}</group>;
const BAKER: ToyLook = { ...STR, top: "#FFFFFF", legs: "#6C7A9C" };
const BK = "#8DB4C8";
const bakeGeo = () => build("fn-bake", () => {
  const o: Part[] = [{ g: BX(9, 6, 0.1), c: BK, at: [0, 2, -1.52] }, { g: BX(9, 0.1, 15.9), c: "#B98A5E", at: [0, -0.05, 6.05] }];
  for (let r = 0; r < 7; r++) for (let i = 0; i < 20; i++) o.push({ g: BX(0.2, 0.2, 0.02, 0.01), c: random(`bt${r}${i}`) > 0.8 ? "#8FB9CC" : random(`bu${r}${i}`) > 0.5 ? "#E9F2F5" : "#DCEAF0", at: [-2.1 + 0.215 * i, 0.12 + 0.215 * r, -1.455] });
  o.push({ g: BX(9, 0.06, 0.06, 0.01), c: "#6F9FB5", at: [0, 1.62, -1.45] });
  // copper pans, wheat in a jar
  for (const [x, r] of [[-0.98, 0.13], [-0.7, 0.1]] as const) o.push({ g: CY(r, 0.04, 26), c: "#C97A4A", at: [x, 2.28, -1.4], rot: [Math.PI / 2, 0, 0] }, { g: BX(0.03, 0.2, 0.02, 0.006), c: "#8A4B2E", at: [x, 2.28 + r + 0.09, -1.4] });
  return o;
});
const Bakery: React.FC<ShotP> = ({ t, T }) => {
  const f = t - T.flour, ov = smooth((t - T.oven + 0.1) / 0.3), br = smooth((t - T.bread + 0.15) / 0.5), q = pop(t, T.mean.start + 0.02) * (1 - ramp(t, T.maybe + 0.3, 0.25)), cam = shotAt(t, [{ at: 0, c: [0, 1.2, 0], h: 2.2, yaw: -0.16, pitch: 0.08 }, { at: T.mean.start, dur: 3.4, c: [0.0, 1.16, 0], h: 2.05, yaw: 0.02 }, { at: T.oven - 0.2, dur: 2, c: [0.1, 1.14, 0], h: 1.95, yaw: 0.12 }]);
  const pose: ToyPose = { arms: [{ to: [-0.28, lerp(0.95, 1.12, bump(t, T.flour - 0.1, 0.8)), 0.32], pole: [-1, -0.5, 0] }, { to: [0.26, lerp(0.95, 1.1, br), 0.36], pole: [1, -0.5, 0] }], head: { yaw: -0.25 * bump(t, T.flour - 0.2, 1.0) + 0.15 * ov, roll: 0.05 * Math.sin(t * 2), pitch: 0.02 }, face: { smile: 1, brow: 0.5, blush: 0.7 } }, hp = palm(pose, 1, [0, 0, 1], 0.2);
  return (
    <>
      <Set view={cam} at={[0, 1, 0]} area={2.2} floor={false} bg={BK} light={2.45} ambient={0.86} shade={0.72} keyDir={[-2.6, 5.8, 5.4]}>
        <Built g={bakeGeo()} /><Casement at={[-0.05, 2.0, -1.42]} t={t} s={0.95} />{[0, 1].map((i) => <Beam key={i} at={[-0.5 + 0.45 * i, 2.5, -0.85]} w={0.4} dx={-1.1} len={2.5} k={0.24} />)}<Motes t={t} box={[[-1.2, 0.6, -0.7], [0.8, 2.2, 0.3]]} n={26} />
        <RBox at={[-0.72, 1.78, -1.36]} size={[1.1, 0.05, 0.26]} r={0.015} mat={clay(WOOD)} />{[-1.02, -0.62, -0.28].map((x, i) => <Loaf key={x} at={[x, 1.85, -1.34]} rot={[0.5, 0.2 * i, 0]} s={0.7} />)}
        <Oven at={[0.88, 0, -0.85]} yaw={-0.35} k={ov} t={t} s={1.0} /><Sack at={[-0.82, 0, 0.12]} s={1.25} /><Sack at={[-1.12, 0, -0.4]} s={1.15} />
        <Soft color="#FFFFFF" pts={f > -0.1 ? Array.from({ length: 16 }, (_, i) => { const u = clamp01((f + 0.1) / 1.6), a = i * 2.4, r = 0.12 + 0.42 * u * (0.5 + random(`fl${i}`)); return { p: [-0.82 + Math.cos(a) * r, 0.72 + 0.65 * u * (0.4 + random(`fm${i}`)), 0.12 + Math.sin(a) * r * 0.6] as V3, r: 0.1 + 0.18 * u, a: 0.95 * (1 - u) }; }) : []} />
        <People at={[-0.04, 0, -0.1]} yaw={0.05} look={BAKER} pose={pose} eyes={{ yaw: 0.1 * Math.sin(t) }} onHead={<><Freckles /><Chef /></>} onTorso={<Apron c="#C9503F" />} hands={[{ i: 0, dir: [-0.4, 0.1, 1], up: [0, 1, 0], pose: "open" }, { i: 1, dir: [0, 0, 1], up: [0, -1, 0], pose: "flat" }]}>{br > 0.02 ? <Loaf at={[hp[0], hp[1] + 0.1, hp[2] - 0.05]} s={1.05 * br} /> : null}</People>
        {br > 0.3 ? <Soft pts={vapour(t, 9, "fnb", [0.25, 1.36, 0.3], [0.3, 0.05, 0.1], 0.42, 0.07, br)} color="#FFFFFF" /> : null}
        <Question at={[0.0, 2.2, 0.1]} s={0.6 * q} yaw={0.3 * Math.sin(t * 3)} />
      </Set>
      <Possible t={t} T={T} />
    </>
  );
};
const Possible: React.FC<ShotP> = ({ t, T }) => <Tag x={540} y={236} on={pop(t, T.maybe - 0.05)} size={50}>հնարավոր բացատրություն</Tag>;
// eight things the word is tied to
const Item: React.FC<{ k: number; t: number }> = ({ k, t }) => k === 0 ? <Sack at={[0, -0.26, 0]} /> : k === 1 ? <Oven at={[0, -0.3, 0]} s={0.36} t={t} /> : k === 2 ? <group><Loaf at={[0, -0.05, 0]} rot={[0.5, 0, 0]} s={0.85} /><Soft pts={vapour(t, 6, "fni", [0, 0.1, 0.05], [0.2, 0.04, 0.05], 0.28, 0.05, 0.9)} color="#FFFFFF" /></group>
  : k === 3 ? <group rotation={[0, 0, 0.6]}><Seg a={[-0.15, 0, 0]} b={[0.15, 0, 0]} r={0.055} mat={clay("#D9A66B")} />{[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.21, 0, 0]} b={[q * 0.28, 0, 0]} r={0.024} mat={clay("#A4774C")} /></group>)}</group> : k === 4 ? <group position={[0, -0.18, 0]} scale={0.95}><Chef /></group>
  : k === 5 ? <group>{[-0.1, 0, 0.1].map((x, i) => <group key={x} rotation={[0, 0, -x * 2.4]}><Seg a={[x * 0.3, -0.24, 0]} b={[x, 0.05, 0]} r={0.01} mat={clay("#D9A93F")} />{[0, 1, 2, 3].map((j) => <React.Fragment key={j}>{[-1, 1].map((q) => <Ball key={q} at={[x + q * 0.026, 0.05 + 0.05 * j, 0.01 * i]} r={[0.022, 0.036, 0.02]} rot={[0, 0, -q * 0.5]} mat={clay("#EDBE4E")} />)}</React.Fragment>)}</group>)}</group>
  : k === 6 ? <group position={[0, -0.2, 0]}><RBox at={[0, 0.18, 0]} size={[0.44, 0.36, 0.14]} r={0.015} mat={clay("#E6AE9E")} /><RBox at={[-0.1, 0.13, 0.075]} size={[0.13, 0.25, 0.02]} r={0.008} mat={clay("#7C4B33")} /><RBox at={[0.1, 0.17, 0.075]} size={[0.16, 0.13, 0.02]} r={0.008} mat={clay("#CFE9F5")} />{[-2, -1, 0, 1, 2].map((i) => <RBox key={i} at={[i * 0.09, 0.32, 0.12]} size={[0.088, 0.02, 0.14]} r={0.006} rot={[0.4, 0, 0]} mat={clay(i % 2 ? "#FFFFFF" : "#D9534F")} />)}</group>
  : <group position={[0, -0.12, 0]}><RBox at={[0, 0, 0]} size={[0.42, 0.05, 0.3]} r={0.02} mat={clay(WOOD)} /><Loaf at={[-0.02, 0.07, 0]} s={0.62} /><RBox at={[0.17, 0.05, 0.08]} size={[0.03, 0.02, 0.26]} r={0.008} mat={metal()} /></group>;
const RING: V3[] = [[-0.86, 0.5, 0.05], [0.0, 0.66, 0], [0.86, 0.5, 0.05], [0.96, -0.02, 0.1], [0.8, -0.54, 0.05], [0.02, -0.68, 0.1], [-0.82, -0.54, 0.05], [-0.96, 0.0, 0.1]];
const Rope: React.FC<{ n: string; a: V3; b: V3; k: number; c: string; r?: number; sag?: number }> = ({ n, a, b, k, c, r = 0.014, sag = 0.05 }) => <Tube name={`fn-rope${n}`} pts={[a, [lerp(a[0], b[0], 0.33), lerp(a[1], b[1], 0.33) - sag, lerp(a[2], b[2], 0.33)], [lerp(a[0], b[0], 0.66), lerp(a[1], b[1], 0.66) - sag, lerp(a[2], b[2], 0.66)], b]} r={r} to={k} mat={clay(c, { rough: 0.6 })} />;
const Web: React.FC<{ t: number; at: (i: number) => number; tug?: number }> = ({ t, at, tug = 0 }) => <group>{RING.map((p, i) => { const k = pop(t, at(i)); return k < 0.02 ? null : <group key={i}><Rope n={`w${i}`} a={[p[0] * 0.28, p[1] * 0.14, 0.02]} b={[p[0] * 0.86, p[1] * 0.86, p[2]]} k={clamp01(k)} c={KNOW} /><group position={p} scale={Math.min(1.08, k)}><Item k={i} t={t} /></group></group>; })}<Plate at={[0.03 * tug * Math.sin(t * 22), 0, 0.06]} text="հացթուխ" fill={KNOW} w={0.86} /></group>;
const plankGeo = (c: string) => build(`fn-plank${c}`, () => { const o: Part[] = [{ g: BX(12, 9, 0.1), c, at: [0, 0, -0.44] }]; for (let i = 0; i < 16; i++) { const y = -2.6 + 0.36 * i; o.push({ g: BX(9, 0.34, 0.03, 0.008), c: ["#B98A5E", "#C2946A", "#AD7F54", "#BC8E63"][i % 4], at: [0.3 * (i % 3) - 0.3, y, -0.39] }); for (let j = 0; j < 3; j++) o.push({ g: CY(0.012, 0.012, 10), c: "#6B4529", at: [-2 + 2 * j + 0.4 * (i % 2), y + 0.11, -0.372], rot: [Math.PI / 2, 0, 0] }); } return o; });
const Wall: React.FC<StudioProps & { c?: string; planks?: boolean; night?: number }> = ({ children, c = "#C3D7E2", planks, ...p }) => <Set at={[0, 0, 0]} area={1.9} floor={false} bg={planks ? "#B98A5E" : c} light={2.35} ambient={0.78} shade={0.8} keyColor="#FFEFD2" keyDir={[-2.2, 3.6, 6]} {...p}>{planks ? <Built g={plankGeo("#8A5F3F")} /> : <RBox at={[0, 0, -0.42]} size={[12, 9, 0.1]} mat={clay(c, { rough: 0.95 })} />}{children}</Set>;
const Ties: React.FC<ShotP> = ({ t, T }) => {
  const at = (i: number) => T.ties - 0.35 + (i < 3 ? 0.08 * i : 0.35 + 0.17 * (i - 3)), cam = shotAt(t, [{ at: 0, c: [0, 0.02, 0], h: 2.0, yaw: -0.16, pitch: 0.04 }, { at: T.ties - 0.2, dur: 3.2, c: [0, 0.02, 0], h: 1.9, yaw: 0.1 }]);
  return <><Wall view={cam} planks><Web t={t} at={at} tug={bump(t, T.many + 1.0, 0.7)} /></Wall><Possible t={t} T={T} /></>;
};
const Threads: React.FC<ShotP> = ({ t, T }) => {
  const inn = smooth((t - T.little + 0.35) / 0.7), sw = 0.16 * Math.sin(t * 2.1), cx = lerp(0, -0.52, inn), cam = shotAt(t, [{ at: 0, c: [0, 0.02, 0], h: 1.8, yaw: 0.12, pitch: 0.03 }, { at: T.surW - 0.3, dur: 3.6, c: [0, 0.02, 0], h: 2.0, yaw: -0.04 }]);
  const A: V3 = [-0.3, 0.72, 0], B: V3 = [0.34, 0.66, 0], tag: V3 = [0.14 * sw, 0.02, 0.05];
  return (
    <>
      <Wall view={cam} planks>
        <group position={[cx, 0, 0]} scale={lerp(1.15, 0.92, inn)}>
          <Ball at={A} r={0.022} mat={metal()} /><Seg a={A} b={[tag[0] - 0.24, 0.09 - 0.1 * sw, 0.04]} r={0.006} mat={clay("#8D8494")} /><Seg a={[B[0], B[1] - 0.08, 0]} b={[tag[0] + 0.24, 0.09 + 0.1 * sw, 0.04]} r={0.006} mat={clay("#8D8494")} /><Loaf at={[B[0], B[1], 0]} rot={[0.9, 0, 0]} s={0.62} dull />
          <NameTag at={tag} rot={[0, 0, 0.35 * sw]} text="Բեյքեր" w={0.76} s={1.1} /><Question at={[0.04, -0.52 + 0.02 * Math.sin(t * 3), 0.05]} s={0.62 * pop(t, T.surW + 0.6)} yaw={0.3 * Math.sin(t * 2)} />
        </group>
        {inn > 0.02 ? <group position={[lerp(2.2, 0.58, inn), 0.02, 0]} scale={0.46}><Web t={t} at={() => 0} /></group> : null}
      </Wall><Possible t={t} T={T} />
    </>
  );
};
const LETTERS = "Բաբկեն".split("");
const Blocks: React.FC<{ at: V3; s?: number; on: (i: number) => number; hop: (i: number) => number }> = ({ at, s = 1, on, hop }) => <group position={at} scale={s}>{LETTERS.map((c, i) => { const k = on(i); return k < 0.02 ? null : <group key={i} position={[(i - 2.5) * 0.31, 0.13 + hop(i), 0]} rotation={[0, 0.12 * (i % 2 ? 1 : -1), 0]} scale={Math.min(1.08, k)}><RBox at={[0, 0, 0]} size={[0.26, 0.26, 0.26]} r={0.035} mat={clay(NAME, { rough: 0.5, coat: 0.3 })} /><Words at={[0, 0, 0.1315]} h={0.25} max={0.22}>{c}</Words></group>; })}{on(5) > 0.5 ? <Seg a={[-0.9, 0.12, -0.04]} b={[0.8, 0.12, -0.04]} r={0.01} mat={clay("#8D7F8B")} /> : null}</group>;
const Portrait: React.FC<ShotP> = ({ t, T }) => {
  const zoom = t > T.faceW - 0.1, cam = shotAt(t, [{ at: 0, c: [0, 1.36, 0], h: 1.65, yaw: 0.08, pitch: 0.03 }, { at: T.sameF - 0.1, dur: 1.8, c: [0, 1.36, 0], h: 1.55, yaw: -0.04 }, { at: T.faceW - 0.15, dur: 0.7, c: [-0.02, 1.62, 0], h: 0.88, yaw: -0.05 }, { at: T.faceW + 0.6, dur: 2.4, c: [-0.0, 1.62, 0], h: 0.84, yaw: 0.12 }]);
  const x = zoom ? lerp(-0.42, 0, smooth((t - T.faceW + 0.15) / 0.6)) : -0.42, pose: ToyPose = { arms: [{ swing: 0, bend: 0.2 }, { swing: 0, bend: 0.2 }], head: { yaw: 0.05 * Math.sin(t * 1.4), roll: 0.03 * Math.sin(t * 1.9) }, face: { smile: 1, brow: 0.5, blush: 0.6 } };
  const P: [V3, number, number, string, number][] = [[[-0.09, 1.725, 0.18], 262, 420, "հոնքեր", 0.35], [[0.02, 1.575, 0.27], 808, 520, "քիթ", 0.75], [[-0.08, 1.505, 0.2], 236, 905, "բեղ", 1.15], [[0.12, 1.56, 0.17], 838, 800, "խալ", 1.5], [[0.05, 1.8, 0.16], 770, 390, "գլխարկ", 1.8]];
  return (
    <>
      <Outside view={cam} t={t} dog={false}><group position={[x, 0, 0]}><People look={BAB} pose={pose} eyes={{ yaw: 0.12 * Math.sin(t * 1.1) }} onHead={<BabFace up={bump(t, T.faceW + 0.3, 0.6)} />} /></group>
        {t < T.faceW + 0.4 ? <group position={[lerp(0.42, 1.6, smooth((t - T.faceW + 0.15) / 0.5)), 1.36, 0.1]}><NameTag at={[0, 0, 0]} text="Բաբկեն" w={0.78} s={1.0 * pop(t, T.sameF + 0.45)} /></group> : null}</Outside>
      {P.map(([p, lx, ly, w, d], i) => <Call key={i} p={[p[0] + x, p[1], p[2]]} view={cam} x={lx} y={ly} on={pop(t, T.faceW + 0.35 + d * 0.9)} bg="#BFE6DF" size={46}>{w}</Call>)}
      <Possible t={t} T={T} />
    </>
  );
};
const MUM: ToyLook = { top: "#C7785E", hair: "#4A3428", style: "bob", legs: "#5A4B7C", logo: false, skin: "#F7CBA6" };
const nurseryGeo = () => build("fn-nursery", () => {
  const o: Part[] = [{ g: BX(10, 5.6, 0.1), c: "#8FA8D6", at: [0, 2.8, -1.6] }, { g: BX(10, 0.9, 0.05), c: "#E9EEF8", at: [0, 0.45, -1.53] }, { g: BX(10, 0.05, 0.08, 0.015), c: "#FFFFFF", at: [0, 0.92, -1.51] }, { g: BX(10, 0.1, 15.8), c: "#C9A57E", at: [0, -0.05, 6.1] }, { g: CY(1.25, 0.014, 56), c: "#F2D9A0", at: [0, 0.007, 0.4] }, { g: CY(1.05, 0.016, 56), c: "#F7E8C4", at: [0, 0.009, 0.4] }];
  for (let i = 0; i < 34; i++) { const x = -3 + 6 * random(`nx${i}`), y = 1.05 + 2.2 * random(`ny${i}`), r = 0.03 + 0.03 * random(`nr${i}`); for (const a of [0, 0.785]) o.push({ g: BX(1, 1, 0.01), c: i % 3 ? "#F7E8C4" : "#C3D2F0", at: [x, y, -1.545], s: [r, r, 1], rot: [0, 0, a] }); }
  // a shelf with a bear, a ball, a boat
  o.push({ g: BX(0.9, 0.045, 0.24, 0.01), c: "#FFFFFF", at: [-0.92, 1.92, -1.42] }); const S = (r: number) => new THREE.SphereGeometry(r, 18, 14);
  o.push({ g: S(0.1), c: "#B07A4A", at: [-1.12, 2.04, -1.4] }, { g: S(0.075), c: "#B07A4A", at: [-1.12, 2.19, -1.39] }, { g: S(0.03), c: "#B07A4A", at: [-1.17, 2.255, -1.39] }, { g: S(0.03), c: "#B07A4A", at: [-1.07, 2.255, -1.39] }, { g: S(0.035), c: "#E9C79A", at: [-1.12, 2.17, -1.325] }, { g: S(0.09), c: "#E5695B", at: [-0.8, 2.03, -1.38] }, { g: BX(0.2, 0.05, 0.09, 0.02), c: "#5B8DEF", at: [-0.58, 1.985, -1.4] }, { g: new THREE.ConeGeometry(0.08, 0.17, 4), c: "#FFFFFF", at: [-0.58, 2.1, -1.4] });
  return o;
});
const Nursery: React.FC<{ t: number }> = ({ t }) => <><Built g={nurseryGeo()} /><Casement at={[1.0, 1.9, -1.52]} t={t} s={1.0} />{[0, 1].map((i) => <Beam key={i} at={[1.15 + 0.4 * i, 2.45, -0.75]} w={0.36} dx={-1.5} len={2.4} k={0.26} />)}<Motes t={t} box={[[-1, 0.6, -0.7], [1.2, 2.2, 0.4]]} n={26} /></>;
const Born: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [-0.18, 1.24, 0], h: 1.75, yaw: 0.2, pitch: 0.1 }, { at: T.born - 0.1, dur: 2.8, c: [-0.18, 1.27, 0], h: 1.5, yaw: 0.02 }]), M: V3 = [-0.62, 0, 0.0], yaw = 1.05, k = pop(t, T.born + 0.5), pose: ToyPose = { lean: 0.32, arms: [{ to: [-0.1, 0.92, 0.42], pole: [-1, -0.4, 0] }, { to: [0.22, 0.96, 0.42], pole: [1, -0.4, 0] }], head: { yaw: -0.25, pitch: 0.05, roll: 0.06 * Math.sin(t * 2.5) }, face: { smile: 1, brow: 0.6, blush: 0.7 } };
  return (
    <>
      <Set view={cam} at={[0, 1, 0]} area={2} floor={false} bg="#8FA8D6" light={2.3} ambient={0.8} shade={0.76} keyColor="#FFE6C0" keyDir={[-2.4, 4.6, 5.2]}><Nursery t={t} />
        <group position={[0.22, 0, 0.35]}><Cot look={-0.75} up={0.5} smile={1} mouth={0.35 + 0.3 * Math.sin(t * 7)} /></group>
        <People at={M} yaw={yaw} look={MUM} pose={pose} eyes={{ yaw: -0.05, pitch: -0.35 }} hands={[{ i: 1, dir: [0, -0.1, 1], up: [0, 1, 0], pose: "flat" }]} /><Corners at={[-0.33, 1.52, 0.36]} yaw={0.1} w={0.56} h={0.6} k={k} tick={pop(t, T.born + 0.8)} />
        <group position={[0.22 + BABY.at[0], 2.12, 0.1]} rotation={[0, t * 0.7, 0]}><Seg a={[0, 0.7, 0]} b={[0, 0.05, 0]} r={0.006} mat={clay("#8D7F8B")} shadow={false} />{[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2; return <group key={i}><Seg a={[0, 0.05, 0]} b={[0.26 * Math.cos(a), 0.05, 0.26 * Math.sin(a)]} r={0.008} mat={clay("#A4774C")} /><Seg a={[0.26 * Math.cos(a), 0.05, 0.26 * Math.sin(a)]} b={[0.26 * Math.cos(a), -0.14, 0.26 * Math.sin(a)]} r={0.003} mat={clay("#8D7F8B")} shadow={false} /><Ball at={[0.26 * Math.cos(a), -0.18, 0.26 * Math.sin(a)]} r={i % 2 ? 0.055 : [0.075, 0.045, 0.045]} mat={clay(["#F2A541", "#FFFFFF", "#E5695B", "#7FB069"][i])} /></group>; })}</group>
      </Set>
      <Tag x={745} y={420} on={pop(t, T.master - 0.1)} size={56} bg="#BFE6DF">վարպետ</Tag><Possible t={t} T={T} />
    </>
  );
};
const Letters: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 0.42, 0], h: 2.1, yaw: -0.22, pitch: 0.12 }, { at: T.nameL - 0.2, dur: 2.8, c: [0, 0.42, 0], h: 1.95, yaw: 0.08 }]);
  return <><Set view={cam} at={[0, 0.2, 0]} area={1.8} floor={false} bg="#8FA8D6" light={2.4} ambient={0.8} shade={0.8} keyColor="#FFE6C0" keyDir={[-2.4, 4.6, 5]}><Nursery t={t} /><group position={[0.75, 0, -0.75]} scale={1.5}><Ball at={[0, 0.13, 0]} r={[0.13, 0.14, 0.12]} mat={clay("#B07A4A", { rough: 0.95 })} /><Ball at={[0, 0.33, 0.01]} r={0.1} mat={clay("#B07A4A", { rough: 0.95 })} />{[-1, 1].map((q) => <group key={q}><Ball at={[q * 0.075, 0.41, 0]} r={0.036} mat={clay("#B07A4A", { rough: 0.95 })} /><Ball at={[q * 0.12, 0.17, 0.05]} r={[0.045, 0.08, 0.045]} rot={[0, 0, q * 0.6]} mat={clay("#B07A4A", { rough: 0.95 })} /><Ball at={[q * 0.08, 0.04, 0.12]} r={[0.05, 0.05, 0.08]} mat={clay("#B07A4A", { rough: 0.95 })} /><Ball at={[q * 0.034, 0.345, 0.095]} r={0.012} mat={gloss("#17141C")} shadow={false} /></group>)}<Ball at={[0, 0.31, 0.09]} r={[0.045, 0.034, 0.03]} mat={clay("#E9C79A")} /><Ball at={[0, 0.322, 0.118]} r={[0.014, 0.01, 0.008]} mat={gloss("#17141C")} shadow={false} /></group><Blocks at={[0, 0, 0]} on={(i) => pop(t, T.nameL - 0.15 + 0.1 * i)} hop={(i) => 0.2 * bump(t, T.letters + 0.09 * i, 0.4)} /></Set><Possible t={t} T={T} /></>;
};
// the first meeting: a party
const partyGeo = () => build("fn-party", () => {
  const o: Part[] = [{ g: BX(11, 5.6, 0.1), c: "#A28DC6", at: [0, 2.8, -1.9] }, { g: BX(11, 0.1, 16.3), c: "#B98A5E", at: [0, -0.05, 5.85] }, { g: BX(11, 0.9, 0.05), c: "#7F69A6", at: [0, 0.45, -1.83] }, { g: BX(11, 0.06, 0.09, 0.02), c: "#D8CBEA", at: [0, 0.93, -1.81] }];
  const L = 17; for (let i = 0; i < L; i++) { const u = i / (L - 1), x = lerp(-2.6, 2.6, u), y = 2.62 - 0.32 * Math.sin(Math.PI * u) - 0.05 * Math.sin(u * 20); o.push({ g: new THREE.ConeGeometry(0.11, 0.22, 3).rotateX(Math.PI), c: ["#E5695B", "#5B8DEF", "#7FB069", "#F2A541"][i % 4], at: [x, y - 0.12, -1.6], s: [1, 1, 0.2] }); if (i) o.push(stick([lerp(-2.6, 2.6, (i - 1) / (L - 1)), 2.62 - 0.32 * Math.sin((Math.PI * (i - 1)) / (L - 1)) - 0.05 * Math.sin(((i - 1) / (L - 1)) * 20), -1.6], [x, y, -1.6], 0.01, 0.01, "#8D7F8B")); }
  return o;
});
const PARTY: { x: number; z: number; yaw: number; look: ToyLook }[] = [
  { x: -1.5, z: -1.3, yaw: 0.5, look: { top: "#E08A4C", hair: "#6B3A2E", style: "bob", legs: "#5A4B7C" } }, { x: 1.5, z: -1.3, yaw: -0.5, look: { top: "#7FA36B", hair: "#2C2430", style: "short", legs: "#4A5578", skin: "#C98F66" } }, { x: 1.0, z: -1.6, yaw: -0.1, look: { top: "#E4738F", hair: "#B98A4E", style: "bun", legs: "#4F4552" } },
];
const Guests: React.FC<{ all: boolean }> = ({ all }) => {
  const t = useT();
  return (
    <>
      {(all ? PARTY : []).map((g, i) => { const b = Math.abs(Math.sin(t * 4.4 + i)), up = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7); return <Toy key={i} at={[g.x, 0, g.z]} yaw={g.yaw + 0.15 * Math.sin(t * 1.3 + i)} look={{ logo: false, ...g.look }} pose={{ hip: -0.03 + 0.03 * b, side: 0.05 * Math.sin(t * 2.2 + i), arms: [{ to: [-0.28, 1.15 + 0.45 * up, 0.22], pole: [-1, -0.4, 0] }, { to: [0.24, 1.08 + 0.05 * b, 0.32], pole: [1, -0.5, 0] }], head: { roll: 0.08 * Math.sin(t * 2.2 + i) }, face: { smile: 1, eyes: ((t + i * 1.3) % 3.2) < 0.13 ? 0.1 : 1, brow: 0.4 } }}><Lathe at={[0.25, 1.09 + 0.05 * b, 0.36]} name="fn-cup" pts={[[0, 0], [0.045, 0], [0.055, 0.14], [0.046, 0.14], [0.04, 0.02], [0, 0.02]]} mat={gloss(i % 2 ? "#F2A541" : "#7FB069")} /></Toy>; })}
      {[[-1.5, 2.15, "#E5695B"], [-1.28, 2.38, "#5B8DEF"], [1.42, 2.3, "#F2A541"], [1.66, 2.08, "#7FB069"], [1.24, 2.02, "#E4738F"]].map(([x, y, c], i) => { const X = (x as number) + 0.05 * Math.sin(t * 1.1 + i), Y = (y as number) + 0.03 * Math.sin(t * 1.7 + i * 2); return <group key={i}><Ball at={[X, Y, -1.15]} r={[0.15, 0.18, 0.15]} mat={gloss(c as string)} /><Seg a={[X, Y - 0.18, -1.15]} b={[x as number, Y - 0.8, -1.2]} r={0.004} mat={clay("#EDE6F6")} shadow={false} /></group>; })}
      <Swarm max={15} shadow={false} mat={clay("#FFF1C4", { emissive: "#FFD98A", glow: 1.4 })} pts={Array.from({ length: 15 }, (_, i) => { const u = i / 14; return { p: [lerp(-2.4, 2.4, u), 2.98 - 0.3 * Math.sin(Math.PI * u), -1.4] as V3, r: 0.034 + 0.008 * Math.sin(t * 5 + i * 1.9) }; })} />
      <Beam at={[-1.9, 3.0, -0.9]} w={0.7} dx={1.6} len={3} k={0.2} c="#FFD9F0" /><Beam at={[1.3, 3.0, -0.8]} w={0.7} dx={-1.7} len={3} k={0.18} c="#CFE0FF" />
    </>
  );
};
const PartyRoom: React.FC<StudioProps & { guests?: boolean }> = ({ children, guests = true, ...p }) => <Set at={[0, 1, 0]} area={2.3} floor={false} bg="#8E78B4" light={2.3} ambient={0.78} shade={0.78} keyColor="#FFE3B8" keyDir={[-2.6, 5.8, 5.4]} {...p}><Built g={partyGeo()} /><Guests all={guests} />{children}</Set>;
const Feast: React.FC<{ at: V3 }> = ({ at }) => <group position={at}><Table at={[0, 0, 0]} w={1.2} d={0.6} color="#FFFFFF" /><Lathe at={[0.05, 0.74, 0]} name="fn-cake" pts={[[0, 0], [0.22, 0], [0.22, 0.14], [0.16, 0.15], [0.16, 0.26], [0, 0.27]]} mat={clay("#F5C6D6", { rough: 0.5 })} />{[0, 1, 2, 3, 4].map((i) => <Seg key={i} a={[0.05 + 0.1 * Math.cos(i * 1.26), 1.0, 0.1 * Math.sin(i * 1.26)]} b={[0.05 + 0.1 * Math.cos(i * 1.26), 1.08, 0.1 * Math.sin(i * 1.26)]} r={0.01} mat={clay("#5B8DEF")} />)}{[-0.38, 0.42].map((x) => <Lathe key={x} at={[x, 0.74, 0.08]} name="fn-cup" pts={[[0, 0], [0.045, 0], [0.055, 0.14], [0.046, 0.14], [0.04, 0.02], [0, 0.02]]} mat={gloss("#7FB069")} />)}</group>;
const Shake: React.FC<{ t: number; view: View; talkB?: number; talkH?: number; children?: React.ReactNode }> = ({ t, view, talkB = 0, talkH = 0, children }) => {
  const A: V3 = [-0.47, 0, 0], B: V3 = [0.47, 0, 0], G: V3 = [0, 1.08 + 0.035 * Math.sin(t * 11), 0.12], ya = 1.05, yb = -1.05;
  const p = (i: 0 | 1): ToyPose => ({ lean: 0.04, arms: i ? [{ to: local(B, yb, [G[0] + 0.03, G[1], G[2]]), pole: [-0.6, -1, 0] }, { swing: 0.05, bend: 0.3 }] : [{ swing: 0.05, bend: 0.3 }, { to: local(A, ya, [G[0] - 0.03, G[1], G[2]]), pole: [0.6, -1, 0] }], head: { yaw: i ? 0.25 : -0.25, roll: 0.05 * Math.sin(t * 2.4 + i) }, face: { smile: 1, brow: 0.5, open: i ? talkB : talkH, blush: 0.6 } });
  return (
    <PartyRoom view={view}>
      <Feast at={[0, 0, -1.25]} /><People at={A} yaw={ya} look={HERO} pose={p(0)} eyes={{ yaw: 0.05 }} hands={[{ i: 1, dir: [0.15, 0, 1], up: [0.9, 0.3, 0], pose: "open" }]} /><People at={B} yaw={yb} look={BAB} pose={p(1)} eyes={{ yaw: -0.05 }} onHead={<BabFace up={0.6} />} hands={[{ i: 0, dir: [-0.15, 0, 1], up: [-0.9, 0.3, 0], pose: "open" }]} />{children}
    </PartyRoom>
  );
};
const talk = (t: number, a: number, b: number) => (t > a && t < b ? 0.25 + 0.3 * Math.abs(Math.sin((t - a) * 14)) : 0);
const Meeting: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.firstH + 0.15) / 0.75), cam = shotAt(t, [{ at: 0, c: [0, 1.32, 0], h: 1.9, yaw: 0.14, pitch: 0.06 }, { at: T.meet - 0.1, dur: 3, c: [0, 1.36, 0], h: 1.7, yaw: -0.06 }]), from: V3 = [0.3, 1.92, 0.2], to: V3 = [-0.42, 1.86, 0.1], p = mix3(from, to, k), m = screenOf([0.36, 1.62, 0.2], cam);
  return (
    <>
      <Shake t={t} view={cam} talkB={talk(t, T.nameF - 0.1, T.nameF + 0.8)}>{k > 0.02 ? <NameTag at={[p[0], p[1] + 0.22 * Math.sin(Math.PI * k), p[2]]} text="Բաբկեն" w={0.78} s={lerp(0.9, 0.66, k)} rot={[0, 0, 0.2 * Math.sin(Math.PI * k)]} /> : null}</Shake>
      <Say x={690} y={420} on={pop(t, T.nameF - 0.1) * (1 - ramp(t, T.firstH - 0.2, 0.2))} tail={[m.x - 20, m.y - 60]} bg="#FFE68A">Բաբկեն</Say><Possible t={t} T={T} />
    </>
  );
};
const Fact: React.FC<{ k: 0 | 1 | 2; at: V3; s: number; step?: number }> = ({ k, at, s, step = 0 }) => s <= 0.02 ? null : (
  <group position={at} scale={s}>
    <group position={[0, 0.13, 0]}>{k === 0 ? <group><RBox at={[0, 0.16, 0]} size={[0.4, 0.29, 0.13]} r={0.035} mat={clay("#A4693F", { rough: 0.5, coat: 0.3 })} /><RBox at={[0, 0.2, 0.004]} size={[0.408, 0.03, 0.134]} r={0.01} mat={clay("#7A4C2B")} />{[-0.09, 0.09].map((x) => <RBox key={x} at={[x, 0.19, 0.07]} size={[0.04, 0.055, 0.016]} r={0.006} mat={metal(GOLD)} />)}<Tube name="fn-grip" pts={[[-0.07, 0.3, 0], [-0.06, 0.37, 0], [0.06, 0.37, 0], [0.07, 0.3, 0]]} r={0.014} mat={clay("#7A4C2B")} /></group>
      : k === 1 ? <group><RBox at={[0, 0.03, 0]} size={[0.44, 0.06, 0.24]} r={0.02} mat={clay("#8FBF6A")} /><RBox at={[-0.07, 0.15, 0.02]} size={[0.2, 0.18, 0.16]} r={0.01} mat={clay("#E6AE9E")} /><mesh position={[-0.07, 0.3, 0.02]} rotation={[0, Math.PI / 4, 0]} material={clay("#B4604E")} castShadow><coneGeometry args={[0.175, 0.13, 4]} /></mesh><RBox at={[-0.07, 0.12, 0.102]} size={[0.05, 0.11, 0.01]} r={0.004} mat={clay("#7C4B33")} /><Seg a={[0.12, 0.06, 0]} b={[0.12, 0.15, 0]} r={0.013} mat={clay("#8A5F3F")} /><Ball at={[0.12, 0.23, 0]} r={[0.07, 0.09, 0.07]} mat={clay("#6FA857")} /></group>
      : <group rotation={[-0.12, 0, 0]}><RBox at={[0, 0.2, 0]} size={[0.44, 0.38, 0.06]} r={0.015} mat={clay("#8A4B2E", { rough: 0.5, coat: 0.3 })} /><RBox at={[0, 0.2, 0.024]} size={[0.38, 0.32, 0.03]} r={0.008} mat={clay("#F0DDB8")} />{Array.from({ length: 8 }, (_, i) => <group key={i} position={[-0.165 + 0.047 * i, 0.2, 0.042]}><mesh position={[0, 0.1, 0]} rotation={[0, 0, Math.PI]} scale={[1, 1, 0.12]} material={clay(i % 2 ? "#2F2C36" : "#C9503F")}><coneGeometry args={[0.02, 0.12, 3]} /></mesh><mesh position={[0, -0.1, 0]} scale={[1, 1, 0.12]} material={clay(i % 2 ? "#C9503F" : "#2F2C36")}><coneGeometry args={[0.02, 0.12, 3]} /></mesh></group>)}{[[-0.12, 0.14], [-0.07, 0.14], [0.11, 0.26], [0.07, 0.13]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={gloss(i % 2 ? "#FFFFFF" : "#2F2C36")}><cylinderGeometry args={[0.02, 0.02, 0.016, 18]} /></mesh>)}</group>}</group>
    {[-1, 1].map((q) => <group key={q}><Seg a={[q * 0.09, 0.15, 0]} b={[q * 0.095 + 0.04 * step * q, 0.03, 0.005]} r={0.015} mat={gloss("#2B2530")} /><RBox at={[q * 0.095 + 0.04 * step * q - 0.012, 0.022, 0.012]} size={[0.1, 0.044, 0.075]} r={0.02} mat={clay("#FFFFFF")} /></group>)}
  </group>
);
const Crowd: React.FC<ShotP> = ({ t, T }) => {
  const e = (a: number) => smooth((t - a + 0.25) / 0.55), a = e(T.prof), b = e(T.from), c = e(T.does + 0.1), fall = Math.max(0, t - T.out + 0.2), SY = 0.86, big = 1 + 0.16 * smooth((t - T.juicy + 0.1) / 0.5), hop = (i: number) => 0.07 * Math.abs(Math.sin((t - T.juicy) * 7 + i)) * smooth((t - T.juicy) / 0.3) * (1 - smooth((t - T.out) / 0.3));
  const nx = 0.1 - 0.4 * a - 0.33 * b - 0.27 * c - 0.05 * smooth((t - T.juicy) / 0.6) - 0.3 * smooth(fall / 0.3), wob = c > 0.9 ? 0.09 * Math.sin(t * 9) : 0, wk = (k: number) => Math.sin(t * 16) * (k > 0.02 && k < 0.98 ? 1 : 0), dy = 4.2 * Math.max(0, fall - 0.18) ** 2;
  const cam = shotAt(t, [{ at: 0, c: [0, 1.02, 0], h: 2.35, yaw: 0.14, pitch: 0.05 }, { at: T.then - 0.1, dur: 3.4, c: [0.02, 1.0, 0], h: 2.15, yaw: -0.05 }, { at: T.juicy - 0.2, dur: 3, c: [-0.12, 0.98, 0], h: 2.05, yaw: 0.06 }]);
  const lab = (at: V3, on: number, w: string, bg = "#FFFFFF") => { const p = screenOf(at, cam); return <Tag x={Math.max(190, Math.min(890, p.x))} y={p.y} on={on} size={36} bg={bg}>{w}</Tag>; };
  return (
    <>
      <Inside view={cam}>
        <RBox at={[0.08, SY - 0.035, 0.12]} size={[1.76, 0.07, 0.46]} r={0.02} mat={clay(WOOD, { rough: 0.5, coat: 0.25 })} />{[-0.5, 0.7].map((x) => <Seg key={x} a={[x, SY - 0.06, 0.1]} b={[x, SY - 0.32, -0.5]} r={0.025} mat={clay("#96693F")} />)}
        <NameTag at={[nx, SY - dy, 0.14 + 0.1 * smooth(fall / 0.4)]} rot={[0, 0, wob + 2.4 * smooth(fall / 0.7)]} text="Բաբկեն" legs={0.8} mood={b > 0.5 ? "sad" : "happy"} s={0.72} w={0.76} />
        <Fact k={0} at={[lerp(1.5, 0.1 - 0.32 * b - 0.26 * c, a), SY + hop(0), 0.14]} s={0.92 * big * clamp01(a * 6)} step={wk(a) + wk(b)} /><Fact k={1} at={[lerp(1.6, 0.26 - 0.06 * c - 0.02, b), SY + hop(1), 0.14]} s={0.92 * big * clamp01(b * 6)} step={wk(b) + wk(c)} /><Fact k={2} at={[lerp(1.7, 0.7, c), SY + hop(2), 0.14]} s={0.92 * big * clamp01(c * 6)} step={wk(c)} />
        <BrainToy at={[0.12, 0.0, 0.32]} scale={0.62} pose={{ arms: [[-0.55, 0.3, 0.2], [0.55, 0.3, 0.2]], face: { smile: fall > 0.3 ? -0.5 : 0.8, look: [fall > 0.1 ? -0.9 : 0.6 * c, fall > 0.4 ? -0.6 : 0.9], brow: 0.6, open: t > T.juicy && fall < 0.1 ? 0.4 : 0 } }} />
      </Inside>
      {lab([lerp(1.5, 0.1 - 0.32 * b - 0.26 * c, a), SY + 0.68, 0.14], pop(t, T.prof + 0.1) * (1 - ramp(t, T.from - 0.1, 0.15)), "մասնագիտությունը")}{lab([0.26, SY + 0.68, 0.14], pop(t, T.from + 0.05) * (1 - ramp(t, T.does - 0.05, 0.12)), "որտեղից է")}{lab([0.6, SY + 0.7, 0.14], pop(t, T.does + 0.1) * (1 - ramp(t, T.juicy - 0.1, 0.15)), "ինչով է զբաղվում")}
      <Possible t={t} T={T} />
    </>
  );
};

// ================================================================ tongue
const Tip: React.FC<ShotP> = ({ t, T }) => {
  const out = smooth((t - T.tongue.start) / 0.5), b = Math.sin(t * 6.5), jig = 0.012 * b * out, cam = shotAt(t, [{ at: 0, c: [0.1, 1.52, 0.2], h: 1.3, yaw: 0.85, pitch: 0.06 }, { at: T.tongue.start, dur: 1.1, c: [0.05, 1.54, 0.24], h: 0.86, yaw: 1.12, pitch: 0.1 }, { at: T.tip, dur: 1.6, c: [0.05, 1.54, 0.26], h: 0.8, yaw: 0.96, pitch: 0.12 }]), pose: ToyPose = { arms: [{ swing: 0, bend: 0.2 }, { swing: 0, bend: 0.2 }], head: { pitch: -0.02 }, face: { smile: 0, open: 0, brow: 0.7, worry: 0.5, blush: 0.6 } };
  return (
    <Outside view={cam} t={t} stall={false} walkers={false}><group rotation={[0, 0.0, 0]}><People wide look={HERO} pose={pose} eyes={{ pitch: -0.42, cross: 0.32 * out }} onHead={
      <><Ball at={[0, -0.095, 0.172]} r={[0.07, 0.052, 0.03]} mat={gloss("#7A2230")} shadow={false} />
        <group position={[0, -0.105, 0.17]} rotation={[0.1 + 0.5 * jig, 0, 0]} scale={[1, 1, Math.max(0.05, out)]}><RBox at={[0, 0, 0.13]} size={[0.105, 0.026, 0.28]} r={0.0125} mat={gloss("#F0879B", { rough: 0.35 })} /><Ball at={[0, 0, 0.26]} r={[0.0525, 0.0135, 0.05]} mat={gloss("#F0879B", { rough: 0.35 })} /><Seg a={[0, 0.012, 0.02]} b={[0, 0.012, 0.25]} r={0.004} mat={clay("#D9647C")} shadow={false} /></group>
        <NameTag at={[0, -0.108 + 0.02 * Math.max(0, b) * out - 0.022, 0.435 * out]} rot={[0, 0.75, 0]} s={0.44 * out} legs={0.75} blink={t} mood="sad" lean={0.08 * Math.sin(t * 5)} /></>} /></group></Outside>
  );
};
const Flame: React.FC<{ at: V3; s: number; t: number; i: number }> = ({ at, s, t, i }) => s <= 0.03 ? null : <group position={at} scale={[s, s * (1 + 0.16 * Math.sin(t * 13 + i * 2)), s]} rotation={[0, 0, 0.1 * Math.sin(t * 9 + i)]}><Lathe at={[0, 0, 0]} name="fn-fl1" pts={[[0, 0], [0.09, 0.02], [0.13, 0.12], [0.08, 0.26], [0.02, 0.4], [0, 0.42]]} mat={clay("#2A0C00", { emissive: "#FF6A08", glow: 1, env: 0 })} shadow={false} /><Lathe at={[0, 0.0, 0.07]} name="fn-fl2" pts={[[0, 0], [0.05, 0.015], [0.075, 0.08], [0.04, 0.17], [0, 0.25]]} mat={clay("#2A1C00", { emissive: "#FFC81E", glow: 1, env: 0 })} shadow={false} /></group>;
const heat = (t: number, T: Tm) => lerp(lerp(lerp(lerp(0.08, 0.16, smooth((t - T.warm) / 0.6)), 0.3, smooth((t - T.where - 0.35) / 0.5)), 0.56, smooth((t - T.whom - 0.35) / 0.5)), 0.8, smooth((t - T.letter - 0.45) / 0.5)) + 0.2 * smooth((t - T.enough - 0.25) / 0.9);
const Ice: React.FC<ShotP> = ({ t, T }) => {
  const h = heat(t, T), brk = T.enough + 1.0, fr = clamp01((t - brk) / 0.7), m = smooth((h - 0.1) / 0.8), ISX = 1.02 - 0.28 * m, ISY = 0.62 - 0.24 * m, GY = 0.66, mark = 0.86, up = smooth((t - brk) / 0.6);
  const cam = shotAt(t, [{ at: 0, c: [0.0, 0.98, 0], h: 2.5, yaw: -0.14, pitch: 0.06 }, { at: T.burn - 0.1, dur: 2.4, c: [0, 0.98, 0], h: 2.25, yaw: 0.04 }, { at: T.enough - 0.2, dur: 1.5, c: [-0.05, 1.05, 0], h: 2.05, yaw: -0.06 }]);
  const fly = (a: number) => clamp01((t - a + 0.45) / 0.85), hint = (a: number, i: number, n: React.ReactNode) => { const u = fly(a); if (u <= 0 || u >= 1) return null; const p = mix3([1.15, 1.75, 0.45], [0.05 + 0.1 * (i - 1), 0.3, 0.42], smooth(u)); return <group key={i} position={[p[0], p[1] + 0.25 * Math.sin(Math.PI * u), p[2]]} rotation={[0, 0, -0.6 * u]} scale={Math.min(1, u * 6) * (1 - 0.5 * smooth((u - 0.7) / 0.3))}>{n}</group>; };
  const cur = t < T.whom - 0.25 ? 0 : t < T.letter - 0.25 ? 1 : 2, lbl = ["որտեղ եք հանդիպել", "ում հետ էր", "առաջին տառը"][cur], la = [T.where, T.whom, T.letter][cur], g0 = screenOf([-0.98, 0.13 + mark * 1.24, 0.12], cam);
  return (
    <>
      <Inside view={cam}>
        {/* a grate over the fire, the ice on it */}
        {[-0.52, 0.52].map((x) => <RBox key={x} at={[x, 0.32, 0.1]} size={[0.07, 0.64, 0.5]} r={0.02} mat={clay("#6E7884")} />)}{[-0.12, 0.02, 0.16, 0.3].map((z) => <Seg key={z} a={[-0.54, GY - 0.02, z]} b={[0.54, GY - 0.02, z]} r={0.014} mat={metal("#8F98A3")} />)}
        {[[-0.16, 0.1], [0.16, -0.1], [0, 0.05]].map(([x, r], i) => <group key={i} position={[x, 0.06 + 0.05 * (i === 2 ? 1 : 0), 0.12 + 0.05 * i]} rotation={[0, r * 4 + 0.3, 0]}><Seg a={[-0.2, 0, 0]} b={[0.2, 0, 0]} r={0.045} mat={clay("#8A5A3A", { rough: 0.95 })} /></group>)}
        {[-0.24, -0.08, 0.08, 0.24].map((x, i) => <Flame key={x} at={[x, 0.08, 0.12 + 0.06 * (i % 2)]} s={0.35 + 0.92 * h * (i % 2 ? 0.85 : 1)} t={t} i={i} />)}
        <group position={[0, GY + 0.02 * Math.sin(t * 40) * (t > T.enough + 0.4 && fr <= 0 ? 0.4 : 0), 0.1]}>
          {up > 0.001 ? <NameTag at={[-0.05 * up, 0.3 + 0.62 * up, 0.25 * up]} text="Բաբկեն" s={1.15 + 0.5 * up} w={0.76} rot={[0, 0, 0.12 * Math.sin(t * 8) * (1 - up)]} /> : <NameTag at={[0, ISY / 2, 0]} text={h > 0.62 ? "Բ" : undefined} blink={0} s={1.0} w={0.72} />}
          {fr <= 0 ? <><RBox at={[0, ISY / 2, 0]} size={[Math.round(ISX * 40) / 40, Math.round(ISY * 40) / 40, 0.42]} r={0.05} mat={clay("#A9DDF5", { opacity: h > 0.62 ? 0.34 : h > 0.4 ? 0.46 : 0.6, rough: 0.06, coat: 1, env: 1.5 })} />{[[-0.3, 0.62], [0.22, 0.75], [0.05, 0.3]].map(([x, y], i) => <Seg key={i} a={[x * ISX, y * ISY, 0.212]} b={[(x + 0.12) * ISX, (y + 0.14) * ISY, 0.212]} r={0.007} mat={clay("#FFFFFF", { opacity: 0.8 })} shadow={false} />)}</>
            : Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, r = 0.2 + 0.75 * fr; return <RBox key={i} at={[Math.cos(a) * r, 0.2 + Math.sin(a) * r * 0.6 - 0.9 * fr * fr + 0.3 * fr, 0.1 + 0.3 * fr * random(`ic${i}`)]} size={[0.12, 0.1, 0.09]} r={0.02} rot={[a * 3 + fr * 5, a, fr * 4]} mat={clay("#A9DDF5", { opacity: r20(0.7 * (1 - fr) + 0.05), rough: 0.06, coat: 1, env: 1.5 })} />; })}
          {[-0.3, 0.05, 0.32].map((x, i) => { const u = ((t * (0.6 + h) + i * 0.37) % 1 + 1) % 1; return h > 0.12 && fr <= 0 ? <Ball key={x} at={[x * ISX, -0.02 - 0.45 * u * u, 0.16]} r={[0.018, 0.026, 0.018]} mat={clay("#7CC8F0", { rough: 0.05, coat: 1 })} shadow={false} /> : null; })}
        </group>
        <Meter at={[-0.98, 0.1, 0.12]} k={Math.min(1, h)} color="#FF7414" h={1.3} /><RBox at={[-0.98, 0.13 + mark * 1.24, 0.12]} size={[0.32, 0.026, 0.27]} r={0.008} mat={gloss(BLANK, { emissive: BLANK, glow: 0.4 })} />
        <BrainToy at={[0.95, 0.02, 0.1]} scale={0.8} yaw={-0.4} pose={{ hop: 0.06 * Math.abs(Math.sin(t * 6)) * (fr > 0 ? 1 : 0), arms: fr > 0 ? [[-0.5, 0.4, 0.1], [0.5, 0.4, 0.1]] : [[-0.56, 0.02 + 0.12 * Math.sin(t * 12), 0.3], [0.48, -0.05, 0.2]], face: { smile: fr > 0 ? 1 : 0.3, open: fr > 0 ? 0.4 : 0, look: [-0.9, fr > 0 ? 0.8 : -0.1], brow: 0.6 } }} />
        {hint(T.where + 0.15, 0, <group scale={0.42}><Spit at={[0, -0.4, 0]} t={t} /></group>)}{hint(T.whom + 0.15, 1, <group><MiniHead at={[0, 0.1, 0]} r={0.12} color="#8D8494" hair="#6E6676" /><RBox at={[0, -0.12, 0]} size={[0.26, 0.18, 0.16]} r={0.07} mat={clay("#7D7482")} /></group>)}{hint(T.letter + 0.2, 2, <group><RBox at={[0, 0, 0]} size={[0.3, 0.3, 0.12]} r={0.05} mat={clay(NAME, { rough: 0.45, coat: 0.3 })} /><Words at={[0, 0, 0.0615]} h={0.27} max={0.25}>Բ</Words></group>)}
      </Inside>
      <Tag x={540} y={236} on={t < T.where - 0.3 ? pop(t, T.hints - 0.1) * (1 - ramp(t, T.where - 0.5, 0.15)) : pop(t, la - 0.1) * (1 - ramp(t, T.enough - 0.2, 0.2))} size={54}>{t < T.where - 0.3 ? "հուշումներ" : lbl}</Tag>
      <Tag x={Math.max(190, g0.x + 118)} y={g0.y} on={pop(t, T.burn + 0.7)} size={40} bg="#FBD9E6">շեմ</Tag><Tag x={862} y={330} on={pop(t, T.burn + 0.4)} size={40}>մոդել</Tag>
    </>
  );
};
const Got: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.bab + 0.2) / 0.3), fly = smooth((t - T.comes + 0.1) / 0.7), cam = shotAt(t, [{ at: 0, c: [-0.22, 1.34, 0], h: 1.78, yaw: -0.06, pitch: 0.04 }, { at: T.comes, dur: 2, c: [-0.22, 1.38, 0], h: 1.62, yaw: 0.06 }]), m = screenOf([HP[0] + 0.12, 1.62, 0.2], cam);
  const hero: ToyPose = { lean: 0.05 * k, arms: [{ to: mix3([-0.26, 0.86, 0.14], [-0.36, 1.45, 0.22], k), pole: [-1, -0.4, 0] }, { to: mix3([0.26, 0.86, 0.14], [0.36, 1.45, 0.22], k), pole: [1, -0.4, 0] }], head: { yaw: 0.05, pitch: -0.04 }, face: { smile: 1, brow: 0.9, blush: 0.7 } };
  return (
    <>
      <Outside view={cam} t={t}><People laugh={k > 0.3 ? 1 : 0} at={HP} yaw={HY + 0.15} look={HERO} pose={hero} eyes={{ yaw: 0.3 }} hands={[{ i: 0, dir: [-0.3, 1, 0.2], up: [0, 0.1, -1], pose: "open" }, { i: 1, dir: [0.3, 1, 0.2], up: [0, 0.1, -1], pose: "open" }]} />
        <People laugh={k > 0.3 ? 0.6 + 0.2 * Math.sin(t * 8) : 0} at={BP} yaw={BY - 0.1} look={BAB} pose={babPose(t, k)} eyes={{ yaw: -0.25 }} onHead={<BabFace up={1} />} onTorso={<BabTag s={1 + 0.25 * bump(t, T.bab - 0.1, 0.4)} t={t} text={fly > 0.95 ? "Բաբկեն" : undefined} />} hands={k > 0.1 ? [{ i: 0, dir: [-0.2, 1, 0.1], up: [0, 0, -1], pose: "flat" }] : []} />{fly < 0.95 ? <NameTag at={mix3([-0.76, 2.1, 0.2], [0.13, 1.12, 0.3], fly)} text="Բաբկեն" w={0.78} s={0.72} /> : null}</Outside>
      <Say x={350} y={440} on={pop(t, T.bab - 0.12)} size={70} tail={[m.x, m.y - 40]} bg="#FFE68A">Բաբկե՛ն</Say>
    </>
  );
};

// ================================================================ advice
const Glad: React.FC<ShotP> = ({ t, T }) => {
  const cam = shotAt(t, [{ at: 0, c: [0, 1.34, 0], h: 1.85, yaw: -0.14, pitch: 0.06 }, { at: T.adv.start + 0.4, dur: 4.2, c: [0, 1.36, 0], h: 1.68, yaw: 0.08 }]), m = screenOf([0.36, 1.62, 0.2], cam), n = screenOf([-0.36, 1.62, 0.2], cam);
  return <><Shake t={t} view={cam} talkB={talk(t, T.use - 0.6, T.use + 0.3)} talkH={talk(t, T.glad, T.glad + 1.3)} /><Say x={700} y={410} on={pop(t, T.use - 0.6) * (1 - ramp(t, T.glad - 0.15, 0.2))} tail={[m.x - 10, m.y - 60]} bg="#FFE68A">Բաբկեն</Say><Say x={430} y={410} on={pop(t, T.glad - 0.1)} size={58} tail={[n.x + 10, n.y - 70]}>Ուրախ եմ, <span style={{ background: NAME, borderRadius: 10, padding: "0 10px" }}>Բաբկեն</span></Say></>;
};
const Later: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.again + 0.1) / 0.4), F: V3 = [0.62, 0, -0.95], cam = shotAt(t, [{ at: 0, c: [0.05, 1.3, -0.1], h: 2.1, yaw: 0.1, pitch: 0.06 }, { at: T.after - 0.1, dur: 2.8, c: [0.0, 1.38, -0.1], h: 1.95, yaw: -0.06 }]);
  const hero: ToyPose = { arms: [{ to: [-0.12, 1.3, 0.25], pole: [-1, -0.7, 0] }, { to: [0.06, 1.04, 0.24], pole: [1, -0.5, 0] }], head: { yaw: 0.05, pitch: -0.04 + 0.03 * k, roll: 0.06 * (1 - k) }, face: { smile: lerp(-0.1, 1, k), brow: 0.6, worry: 0.4 * (1 - k) } }, bab: ToyPose = { arms: [{ to: [-0.12, 1.2 + 0.05 * Math.sin(t * 5), 0.3], pole: [-1, -0.5, 0] }, { to: [0.22, 1.02, 0.3], pole: [1, -0.5, 0] }], head: { yaw: -0.2, roll: 0.06 * Math.sin(t * 4) }, face: { smile: 1, open: 0.2 + 0.2 * Math.abs(Math.sin(t * 9)), brow: 0.4 } };
  return (
    <PartyRoom view={cam}><Feast at={[0.72, 0, -0.55]} /><Clock at={[0.34, 2.24, -1.75]} r={0.26} min={((t - T.after) * 14 + 2) % 60} sector />
      <People at={F} yaw={0.1} look={BAB} pose={bab} eyes={{ yaw: 0.2 }} onHead={<BabFace up={0.4} />} hands={[{ i: 0, dir: [0.2, 0.3, 1], up: [0, 1, 0], pose: "open" }]} />
      <People at={[-0.58, 0, 0.1]} yaw={0.75} look={HERO} pose={hero} eyes={{ yaw: 0.35, pitch: 0.05 }} hands={[{ i: 0, dir: [0.25, 1, -0.1], up: [-0.3, 0, 1], pose: "point" }, { i: 1, dir: [-0.8, 0.3, 0.3], up: [0, 0.4, 1], pose: "open" }]} />
      <NameTag at={[-0.5, 2.06 + 0.02 * Math.sin(t * 3), 0.15]} text={k > 0.5 ? "Բաբկեն" : undefined} blink={t} fill={k > 0.5 ? NAME : "#EFE3B4"} w={0.78} s={0.8 * pop(t, T.after + 0.1) * (1 + 0.2 * bump(t, T.again - 0.1, 0.4))} />
    </PartyRoom>
  );
};
const GROUP: [number, number, string][] = [[-1.08, -0.32, "Անի"], [-0.54, -0.05, "Արամ"], [0.54, -0.05, "Նարե"], [1.08, -0.32, "Գոռ"]];
const ROUND: ToyLook[] = [{ top: "#C7785E", hair: "#8A4B2E", style: "bun", legs: "#5A4B7C" }, { top: "#5B8DBE", hair: "#2C2430", style: "short", legs: "#3F4660", skin: "#EDB98F" }, { top: "#8A6FC2", hair: "#4A3428", style: "bob", legs: "#4A5578" }, { top: "#7FA36B", hair: "#B5602F", style: "curly", legs: "#4F4552" }, { top: "#E4738F", hair: "#2C2430", style: "bob", legs: "#5A4B7C", skin: "#C98F66" }, { top: "#D9775A", hair: "#C9A24A", style: "bun", legs: "#4A5578" }];
const Round: React.FC<ShotP> = ({ t, T }) => {
  const flip = smooth((t - T.forced + 0.2) / 0.45), at = (i: number) => T.times - 0.45 + 0.34 * i, now = Math.max(0, Math.min(3, Math.floor((t - at(0)) / 0.34))), run = t > at(0) - 0.1, done = pop(t, at(3) + 0.4), cam = shotAt(t, [{ at: 0, c: [0, 1.1, 0], h: 2.75, yaw: 0.12, pitch: 0.12 }, { at: T.group - 0.1, dur: 3.4, c: [0, 1.12, 0], h: 2.5, yaw: -0.05 }, { at: T.forced - 0.2, dur: 2.6, c: [0, 1.12, 0], h: 2.35, yaw: 0.05 }]);
  const sx = run ? (GROUP[now][0] < 0 ? -1 : 1) : Math.sin(t * 1.4), a: V3 = [sx * 0.36, 1.15, 0.3], pose: ToyPose = { arms: [run && sx < 0 ? { to: a, pole: [-1, -0.5, 0] } : { to: [-0.24, 1.0, 0.24], pole: [-1, -0.5, 0] }, run && sx > 0 ? { to: a, pole: [1, -0.5, 0] } : { to: [0.24, 1.0, 0.24], pole: [1, -0.5, 0] }], head: { yaw: 0.45 * sx, pitch: 0.02 }, face: { smile: 0.8, open: run && done < 0.1 ? 0.25 + 0.25 * Math.abs(Math.sin(t * 13)) : 0, brow: 0.6 } };
  return (
    <>
      <PartyRoom view={cam} area={2.7} guests={false}>
        {GROUP.map(([x, z], i) => { const j = run ? bump(t, at(i), 0.4) : 0, me = ROUND[i], say = !run && Math.floor(t * 1.6) % 4 === i; return <Toy key={i} at={[x, 0.09 * j, z - 0.45]} yaw={-x * 0.28} look={{ logo: false, ...me }} pose={{ arms: [{ to: [-0.24, lerp(0.95, 1.5, j), 0.26], pole: [-1, -0.4, 0] }, { to: [0.24, lerp(0.95, 1.5, j), 0.26], pole: [1, -0.4, 0] }], head: { yaw: 0.25 * Math.sin(t * 1.4 + i * 2), roll: 0.05 * Math.sin(t * 2 + i) }, face: { smile: flip > 0.5 && j < 0.1 && t < at(i) ? 0.1 : 1, open: say ? 0.4 : 0, brow: 0.4, eyes: ((t + i * 0.9) % 3.1) < 0.13 ? 0.1 : 1 } }} />; })}
        {GROUP.map(([x, z, w], i) => { const back = smooth((t - at(i)) / 0.22), f = flip * (1 - back), a0 = Math.PI * f; return <group key={w} position={[x + Math.sin(-x * 0.28) * 0.24, 0.92 + (run ? 0.09 * bump(t, at(i), 0.35) : 0), z - 0.17]} rotation={[0, -x * 0.28 + a0, 0]}><NameTag at={[0, 0, 0]} text={Math.cos(a0) > 0 ? w : undefined} fill={Math.cos(a0) > 0 ? NAME : "#CFC7DA"} s={0.94 * pop(t, T.group + 0.05 + 0.08 * i) * (1 + 0.25 * bump(t, at(i), 0.4))} w={0.5} />{Math.cos(a0) <= 0 ? <group rotation={[0, Math.PI, 0]}><NameTag at={[0, 0, 0.001]} s={0.94} w={0.5} fill="#CFC7DA" blink={t} /></group> : null}</group>; })}
        <People at={[0, 0, 0.0]} look={HERO} pose={pose} eyes={{ yaw: 0.4 * sx, pitch: -0.05 }} hands={run ? [{ i: sx < 0 ? 0 : 1, dir: [sx * 0.7, 0.1, 0.8], up: [0, 1, 0], pose: "open" }] : []} />
        <Tick at={[0, 2.12, 0.1]} s={1.5 * done} color={KNOW} />
      </PartyRoom>
      <Tag x={852} y={1066} on={pop(t, T.group + 0.1)} size={38}>սխեմա</Tag>
    </>
  );
};

// ================================================================ the long video
const List: React.FC<ShotP> = ({ t, T }) => {
  const k = smooth((t - T.word + 0.2) / 0.55), tick = pop(t, T.word + 0.45), q = pop(t, T.notIn - 0.05), ws = ["անկողին", "երազ", "", "գիշեր", "բարձ"], cam = shotAt(t, [{ at: 0, c: [0, 1.3, 0], h: 2.1, yaw: 0.14, pitch: 0.05 }, { at: T.long.start, dur: 3.4, c: [0.05, 1.32, 0], h: 1.9, yaw: -0.06 }]), row = (i: number) => 1.94 - 0.235 * i, hy = 1.36 + 0.12 * bump(t, T.word + 0.2, 0.6);
  const pose: ToyPose = { arms: [{ swing: 0, bend: 0.3 }, { to: [0.3, hy, 0.32], pole: [1, -0.5, 0] }], head: { yaw: 0.15, roll: 0.04 * Math.sin(t * 3) }, face: { smile: q > 0.5 ? -0.3 : 1, brow: q > 0.5 ? 0.9 : 0.4, worry: q > 0.5 ? 0.5 : 0 } }, hp = palm(pose, 1, [0.2, 0.4, 1], 0.1);
  return (
    <Lab view={cam}>
      <RBox at={[0.3, 1.46, -0.32]} size={[1.12, 1.36, 0.05]} r={0.02} mat={clay("#A4774C", { rough: 0.5, coat: 0.2 })} /><RBox at={[0.3, 1.46, -0.29]} size={[1.02, 1.26, 0.03]} r={0.01} mat={clay(CREAM, { rough: 0.9 })} />{[-0.1, 0.7].map((x) => <Seg key={x} a={[x, 0.8, -0.34]} b={[x * 1.1, 0.02, -0.5]} r={0.028} mat={clay("#A4774C")} />)}
      {ws.map((w, i) => w ? <Words key={w} at={[0.3, row(i), -0.273]} h={0.19} max={0.9}>{w}</Words> : <RBox key="gap" at={[0.3, row(2), -0.273]} size={[0.8, 0.008, 0.002]} r={0.001} mat={clay("#D8D0C6")} />)}
      {k > 0.01 ? <Plate at={[lerp(1.8, 0.3, k), row(2), -0.22]} text="քուն" fill="#F9B4CF" w={0.62} /> : null}<Tick at={[0.72, row(2) + 0.02, -0.16]} s={0.7 * tick} color={KNOW} /><Question at={[1.0, 1.66, 0.0]} s={0.62 * q} yaw={0.3 * Math.sin(t * 2)} />
      <People at={[-0.62, 0, 0.05]} yaw={0.55} look={HERO} pose={pose} eyes={{ yaw: 0.15 }} hands={[{ i: 1, dir: [0.2, 0.4, 1], up: [0.6, 0.6, 0], pose: "fist" }]}><Seg a={hp} b={[hp[0] + 0.03, hp[1] + 0.05, hp[2] + 0.13]} r={0.012} mat={clay(KNOW)} /></People>
    </Lab>
  );
};
const Glove: React.FC<{ at: V3; rot: V3; c?: string }> = ({ at, rot, c = "#C9503F" }) => <group position={at} rotation={rot}><Puff name="fn-glove" pts={[[-0.07, -0.16], [0.07, -0.16], [0.085, -0.02], [0.16, 0.05], [0.14, 0.1], [0.08, 0.06], [0.085, 0.18], [0.03, 0.24], [-0.05, 0.23], [-0.09, 0.15], [-0.085, 0]]} depth={0.03} bevel={0.03} mat={clay(c, { rough: 0.95 })} /><RBox at={[0, -0.17, 0.045]} size={[0.17, 0.07, 0.1]} r={0.025} mat={clay("#F4EFE6", { rough: 0.95 })} /></group>;
const bedGeo = () => build("fn-bedroom", () => {
  const o: Part[] = [{ g: BX(10, 6, 0.1), c: "#9FB0D0", at: [0, 2, -1.72] }, { g: BX(10, 0.1, 16.4), c: "#B98A5E", at: [0, -0.05, 5.8] }, { g: BX(2.6, 0.014, 1.7, 0.005), c: "#C7785E", at: [0.1, 0.007, 0.5] }, { g: BX(2.4, 0.016, 1.5, 0.005), c: "#E3A07E", at: [0.1, 0.009, 0.5] }, { g: BX(10, 0.12, 0.05), c: "#E3E9F5", at: [0, 0.06, -1.65] }];
  for (let i = 0; i < 26; i++) o.push({ g: BX(0.09, 5, 0.008), c: "#A9B9D6", at: [-3.2 + 0.26 * i, 2.5, -1.668] });
  // a coat rack with a coat, a hat and a scarf
  o.push(stick([1.35, 0.03, -1.2], [1.35, 1.95, -1.2], 0.028, 0.022, "#8A5A3A"), { g: CY(0.2, 0.03, 26), c: "#8A5A3A", at: [1.35, 0.02, -1.2] }, stick([1.35, 1.8, -1.2], [1.15, 1.9, -1.12], 0.014, 0.012, "#8A5A3A"), stick([1.35, 1.8, -1.2], [1.55, 1.9, -1.12], 0.014, 0.012, "#8A5A3A"), { g: BX(0.36, 0.86, 0.16, 0.07), c: "#5B8DBE", at: [1.16, 1.42, -1.08] }, { g: BX(0.13, 0.7, 0.05, 0.02), c: "#E5695B", at: [1.52, 1.5, -1.08] }, { g: new THREE.SphereGeometry(0.15, 20, 14), c: "#C9503F", at: [1.35, 1.99, -1.2], s: [1, 0.7, 1] });
  return o;
});
const Lost: React.FC<ShotP> = ({ t, T }) => {
  const o = [0, 1, 2].map((i) => smooth((t - T.why2 - 0.1 - 0.4 * i) / 0.35)), cam = shotAt(t, [{ at: 0, c: [0.12, 1.08, -0.4], h: 2.1, yaw: -0.3, pitch: 0.14 }, { at: T.why2 - 0.1, dur: 3.2, c: [0.05, 1.04, -0.4], h: 1.9, yaw: -0.62, pitch: 0.24 }]);
  const pose: ToyPose = { lean: 0.06, arms: [{ to: [-0.36, 0.86, 0.12], pole: [-1, -0.2, -0.6] }, { to: [0.29, 1.49 + 0.012 * Math.sin(t * 12), 0.08], pole: [1, 0, 0.1] }], head: { yaw: 0.3 * Math.sin(t * 2.4), pitch: 0.16, roll: -0.06 }, face: { smile: -0.6, brow: 0.6, worry: 0.7 } };
  return (
    <Set view={cam} at={[0, 0.9, 0]} area={2} floor={false} bg="#D6DDEA" light={2.45} ambient={0.86} shade={0.72} keyDir={[-3.2, 5.2, 4.2]}>
      <Built g={bedGeo()} /><Casement at={[-0.95, 1.95, -1.62]} t={t} s={1.0} /><Beam at={[-1.3, 2.5, -0.9]} w={0.7} dx={1.3} len={2.5} k={0.26} /><Motes t={t} box={[[-1.2, 0.6, -0.8], [0.8, 2.2, 0.2]]} n={24} /><Cat at={[0.36, 1.015, -0.62]} yaw={-0.4} t={t} look={0.4 * Math.sin(t * 1.8)} s={0.95} />
      <group position={[0.12, 0, -0.62]}><RBox at={[0, 0.5, 0]} size={[1.0, 0.96, 0.46]} r={0.025} mat={clay("#B98A5E", { rough: 0.5, coat: 0.2 })} /><RBox at={[0, 0.99, 0]} size={[1.08, 0.05, 0.52]} r={0.015} mat={clay("#A4774C")} />{o.map((k, i) => <group key={i} position={[0, 0.78 - 0.29 * i, 0.235 + 0.2 * k * (i === 1 ? 1 : 0.6)]}><RBox at={[0, 0, -0.1]} size={[0.88, 0.2, 0.24]} r={0.01} mat={clay("#96693F")} /><RBox at={[0, 0, 0]} size={[0.92, 0.25, 0.035]} r={0.012} mat={clay("#C99A6B", { rough: 0.5, coat: 0.2 })} /><Ball at={[0, 0, 0.03]} r={0.026} mat={metal(GOLD)} /></group>)}</group>
      <Glove at={[-0.62, 0.14, -1.02]} rot={[-1.0, 0.2, 0.5]} /><Glove at={[-0.42, 0.1, -1.15]} rot={[-1.2, 0.1, -0.4]} />
      <People at={[0.88, 0, -0.38]} yaw={-0.62} look={HERO} pose={pose} eyes={{ yaw: 0.2 * Math.sin(t * 2.4), pitch: -0.3 }} hands={[{ i: 0, dir: [-0.6, -0.1, 0.5], up: [0, 1, 0], pose: "fist" }, { i: 1, dir: [-0.8, 0.6, 0], up: [0, 0, -1], pose: "open" }]} /><Question at={[0.5, 1.98, -0.2]} s={0.55 * pop(t, T.why2 + 0.3)} yaw={-0.6 + 0.3 * Math.sin(t * 2)} />
    </Set>
  );
};
const Video: React.FC<ShotP> = ({ t, T }) => {
  const on = pop(t, T.see - 0.05), d = pop(t, T.desc), v = pop(t, T.video - 0.35), cam = shotAt(t, [{ at: 0, c: [0, 1.16, 0], h: 2.4, yaw: 0.12, pitch: 0.04 }, { at: T.see, dur: 3.6, c: [0, 1.16, 0], h: 2.2, yaw: -0.05 }]), pulse = 1 + 0.05 * Math.sin(t * 4), hop = Math.abs(Math.sin(t * 5)) * 0.05;
  return (
    <>
      <Wall view={cam} at={[0, 1.1, 0]} c="#5A5694" night={0.35}><Swarm max={28} shadow={false} mat={clay("#FFF1C4", { emissive: "#FFD98A", glow: 1.3 })} pts={Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, X = 0.86 * Math.sign(Math.cos(a)) * Math.min(1, Math.abs(Math.cos(a)) * 1.35), Y = 1.04 * Math.sign(Math.sin(a)) * Math.min(1, Math.abs(Math.sin(a)) * 1.35); return { p: [-0.05 + X, 1.18 + Y, -0.3] as V3, r: (Math.floor(t * 3) + i) % 2 ? 0.026 : 0.017 }; })} /><pointLight position={[-0.05, 1.2, 0.7]} intensity={0.8} distance={2} color="#CFE0FF" /><group position={[-0.05, 1.18, 0]} scale={Math.max(0.03, Math.min(1.04, on))}>
        <RBox at={[0, 0, -0.04]} size={[1.36, 1.72, 0.08]} r={0.06} mat={gloss("#2F2C3F")} /><RBox at={[0, 0.38, 0.01]} size={[1.24, 0.76, 0.03]} r={0.012} mat={clay("#CFE0E8")} /><group position={[-0.3, 0.12, 0.08]} scale={0.5}><BrainToy pose={{ arms: [[-0.5, 0.3, 0.15], [0.5, 0.1, 0.2]], face: { smile: 1, look: [0.5, 0], brow: 0.4 } }} /></group><group position={[0.32, 0.36, 0.05]}><BabMini at={[0, 0, 0.04]} r={0.13} /><Question at={[0.24, 0.2, 0.03]} s={0.42} /></group>
        <group position={[0, 0.38, 0.2]} scale={pulse}><mesh rotation={[Math.PI / 2, 0, 0]} material={gloss("#E5397F")} castShadow><cylinderGeometry args={[0.15, 0.15, 0.05, 44]} /></mesh><Puff name="fn-play" pts={[[-0.045, 0.07], [-0.045, -0.07], [0.075, 0]]} at={[0, 0, 0.026]} depth={0.01} bevel={0.006} smooth={false} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.5 })} shadow={false} /></group>
        <RBox at={[0, -0.42, 0.01]} size={[1.24, 0.72, 0.03]} r={0.012} mat={clay(CREAM)} />{[[-0.18, 0.9], [-0.28, 1.05], [-0.68, 0.8]].map(([y, w], i) => <RBox key={i} at={[-0.55 + w / 2, y, 0.028]} size={[w, 0.035, 0.006]} r={0.002} mat={clay("#CFC7D4")} shadow={false} />)}
        <group position={[-0.02, -0.48, 0.05]} scale={1 + 0.08 * bump(t, T.desc, 0.5)}><RBox at={[0, 0, 0]} size={[1.08, 0.18, 0.04]} r={0.016} mat={clay(d > 0.2 ? NAME : "#E9E3EC", { rough: 0.5 })} /><RBox at={[-0.42, 0, 0.022]} size={[0.1, 0.03, 0.008]} r={0.003} mat={clay("#2F6BD0")} /><RBox at={[0.08, 0, 0.022]} size={[0.8, 0.034, 0.008]} r={0.003} mat={clay("#2F6BD0")} shadow={false} /></group></group>
        <BrainToy at={[0.86, 0.12 + hop, 0.35]} scale={0.72} yaw={-0.35} pose={{ arms: [[-0.62, 0.08, 0.2], [0.5, 0.3, 0.1]], face: { smile: 1, look: [-0.8, 0], brow: 0.5 } }} />
      </Wall>
      <Tag x={540} y={236} on={v > 0.02 ? v : on} size={v > 0.02 ? 62 : 48} bg={v > 0.02 ? NAME : "#FFFFFF"}>{v > 0.02 ? "երկար տեսանյութ" : "հղումը՝ նկարագրությունում"}</Tag>
    </>
  );
};

// ================================================================ takeaway: he does not know it either
const Both: React.FC<ShotP> = ({ t, T }) => {
  const ha = smooth((t - T.shame - 0.15) / 0.4), q2 = pop(t, T.shame - 0.35), k = pop(t, T.faceT + 0.55), tk = pop(t, T.faceT + 0.95), cam = shotAt(t, [{ at: 0, c: [-0.16, 1.32, 0], h: 1.95, yaw: 0.1, pitch: 0.04 }, { at: T.take.start, dur: 3, c: [-0.2, 1.36, 0], h: 1.75, yaw: -0.05 }, { at: T.faceT - 0.1, dur: 2.6, c: [-0.1, 1.24, 0], h: 1.95, yaw: 0.05 }]), sh = ha * Math.sin(t * 15) * 0.012 * (1 - smooth((t - T.faceT) / 0.6));
  const hero: ToyPose = { hip: sh, arms: ha < 0.5 ? [{ to: [-0.29, 1.48 + 0.01 * Math.sin(t * 11), 0.06], pole: [-1, 0, 0.1] }, { swing: 0.03, bend: 0.3 }] : [{ to: [-0.06, 1.05, 0.22], pole: [-1, -0.5, 0] }, { to: [0.32, 1.12, 0.3], pole: [1, -0.5, 0] }], head: { yaw: 0.0, roll: 0.08 * (1 - ha), pitch: -0.05 * ha }, face: { smile: lerp(-0.3, 1, ha), open: 0.45 * ha, brow: 0.6, worry: 0.5 * (1 - ha), blush: 0.7 } };
  const bab: ToyPose = { hip: -sh, arms: [{ to: ha < 0.5 ? [-0.28, 1.5 + 0.01 * Math.sin(t * 10), 0.06] : [-0.33, 1.12, 0.3], pole: ha < 0.5 ? [-1, 0, 0.1] : [-1, -0.5, 0] }, { to: [0.1, 1.05, 0.22], pole: [1, -0.5, 0] }], head: { yaw: -0.05, roll: -0.08 * (1 - ha), pitch: -0.05 * ha }, face: { smile: lerp(-0.1, 1, ha), open: 0.4 * ha, brow: 0.7, worry: 0.4 * (1 - ha), blush: 0.7 } }, b = headAt(BP);
  return (
    <Outside view={cam} t={t}>
      <People laugh={ha > 0.5 ? 0.7 + 0.3 * Math.sin(t * 15) : 0} ha={t < T.faceT} at={HP} yaw={HY} look={HERO} pose={hero} eyes={{ yaw: 0.3 }} hands={ha < 0.5 ? [{ i: 0, dir: [0.8, 0.6, 0], up: [0, 0, -1], pose: "open" }] : [{ i: 0, dir: [0.9, 0.1, 0.3], up: [0, 0.3, 1], pose: "flat" }, { i: 1, dir: [0.4, 0.3, 0.9], up: [0, -1, 0.2], pose: "open" }]} />
      <People laugh={ha > 0.5 ? 0.65 + 0.3 * Math.sin(t * 15 + 1) : 0} ha={t < T.faceT} at={BP} yaw={BY} look={BAB} pose={bab} eyes={{ yaw: -0.3 }} onHead={<BabFace up={1 - ha * 0.4} />} onTorso={<BabTag s={1 + 0.3 * bump(t, T.nameT, 0.5)} t={t} />} hands={ha < 0.5 ? [{ i: 0, dir: [0.8, 0.6, 0], up: [0, 0, -1], pose: "open" }] : [{ i: 0, dir: [-0.4, 0.3, 0.9], up: [0, -1, 0.2], pose: "open" }, { i: 1, dir: [-0.9, 0.1, 0.3], up: [0, 0.3, 1], pose: "flat" }]} />
      <Question at={[HP[0], 2.04 + 0.02 * Math.sin(t * 3), 0]} s={0.55 * pop(t, T.take.start + 0.2) * (1 - ha)} yaw={0.3 * Math.sin(t * 2)} /><Question at={[BP[0] + 0.02, 2.06 + 0.02 * Math.sin(t * 3 + 1), 0]} s={0.55 * q2 * (1 - smooth((t - T.faceT) / 0.3))} yaw={-0.3 * Math.sin(t * 2)} />
      <Corners at={[b[0] - 0.05, b[1] + 0.02, b[2] + 0.27]} yaw={-0.08} w={0.6} h={0.66} k={k} tick={tk} />
    </Outside>
  );
};

const HOOK = "Դեմքը ծանոթ է,|անունը՝ գաղափար չունես", CLOSE = "Դեմքը՝ միայն ճանաչել,|անունը՝ ինքդ գտնել";
const Scene: React.FC<{ S: Timeline }> = withFont(({ S }: { S: Timeline }) => {
  const t = useT(), T = times(S), end = T.end + 0.5;
  const plan: [number, React.FC<ShotP>][] = [[-1, Hook], [T.two.start - 0.04, Seems], [T.but - 0.12, Room], [T.dean - 0.1, Computer], [T.fair.start - 0.04, Level], [T.n24 - 0.12, Learn], [T.later - 0.12, Ask], [T.samePh - 0.12, Bars], [T.baker.start - 0.12, Slip], [T.classic - 0.12, Sixteen], [T.sameW - 0.12, Versions], [T.arm - 0.1, Smith], [T.as - 0.12, Easier],
    [T.mean.start - 0.04, Bakery], [T.ties - 0.28, Ties], [T.surW - 0.32, Threads], [T.sameF - 0.12, Portrait], [T.born - 0.14, Born], [T.nameL - 0.28, Letters], [T.meet - 0.16, Meeting], [T.then - 0.14, Crowd], [T.tongue.start - 0.03, Tip], [T.burn - 0.14, Ice], [T.comes - 0.14, Got], [T.adv.start + 0.5, Glad], [T.after - 0.12, Later], [T.group - 0.12, Round],
    [T.long.start - 0.04, List], [T.why2 - 0.24, Lost], [T.see - 0.12, Video], [T.take.start - 0.1, Both], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.13))), i = plan.filter(([c]) => t >= c).length - 1, Sh = plan[i][1];
  return (
    <>
      <Sh t={i === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < T.face ? <Title text={HOOK} on={1 - ramp(t, T.face - 0.45, 0.3)} size={76} /> : null}
      {t > T.faceT - 0.2 ? <Title text={CLOSE} on={ramp(t, T.faceT, 0.4) * (1 - ramp(t, end, 0.25))} size={76} /> : null}
      {t > end + 0.3 ? <Title text={HOOK} on={ramp(t, end + 0.3, 0.4)} size={76} /> : null}
    </>
  );
});
const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.hi, name: "pop" }, { t: T.known, name: "ding" }, { t: T.but, name: "whoosh" }, { t: T.seen, name: "ding" }, { t: T.what + 0.15, name: "click" }, { t: T.level + 0.6, name: "tick" }, { t: T.n85 + 0.4, name: "chime" }, { t: T.job, name: "pop" }, { t: T.as + 0.8, name: "ding" }, { t: T.many, name: "swish" }, { t: T.out, name: "thud" },
    { t: T.where + 0.4, name: "pluck1" }, { t: T.whom + 0.4, name: "pluck2" }, { t: T.letter + 0.5, name: "pluck3" }, { t: T.enough + 1.0, name: "chime" }, { t: T.times + 1.2, name: "ding" }, { t: T.faceT + 0.8, name: "ding" },
  ];
};
export const MEM_FACE_NAME: StudioDef = { id: "MemFaceName3D", short: "mem_face_name", raw: RAW, Scene, cues, ownTitle: ["hook", "two_questions", "fair_test", "baker", "meaning", "tongue", "advice", "long_pointer", "takeaway"] };
