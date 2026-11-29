// All drawn. Showcase: paired Greek/Armenian rows open a gap for Ը; additional Armenian letters drop in.
// The same letters become four nine-letter numeral rows. Modern Noto capitals are typesetting, not a manuscript.
// The challenge keeps ου out of the single-letter slots; the two-letter exception is explained in `rule`.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import TL from "../data/mashtots.json";
import { C, FONT, easeInOut, lerp, ramp } from "../theme";
import { Backdrop } from "../zk/common";
import { loadTimeline } from "../zk/timeline";
import { PortraitCaptions } from "./captions";
import { Tag, useT } from "./parts";

const S = loadTimeline(TL, "mashtots", "portrait");
export const MASHTOTS_FPS = 30;
const TAIL_S = 1.2;
export const MASHTOTS_FRAMES = Math.ceil((S.duration + TAIL_S) * MASHTOTS_FPS);
const Q = {
  challenge: S.at("challenge", "ճնճղուկ»"), greek: S.at("challenge", "հունական"), one: S.at("challenge", "մեկ"),
  fail: S.at("no_letters", "Չի"), ch: S.at("no_letters", "ճ»-ի"), gh: S.at("no_letters", "ղ»-ի"), mashtots: S.at("no_letters", "Մաշտոցն"),
  most: S.at("author", "մեծ"), ours: S.at("author", "Մերն"), author: S.at("author", "Մաշտոցը"),
  took: S.at("author", "վերցրեց"), invented: S.at("author", "հորինեց"),
  armenia: S.at("problem", "Հայաստանը"), west: S.at("problem", "Բյուզանդիայի"), east: S.at("problem", "Պարսկաստանի"),
  church: S.at("problem", "Եկեղեցում"), greekBook: S.at("problem", "հունարեն"), syriacBook: S.at("problem", "ասորերեն"),
  puzzled: S.at("problem", "հասկանում"), preaching: S.at("problem", "քարոզում"),
  year: S.at("rule", "405"), count: S.at("rule", "36"), principle: S.at("rule", "հնարավորինս"),
  u: S.at("rule", "ու»"), two: S.at("rule", "երկու"), greekU: S.at("rule", "հունարենում"),
  same: S.at("greek_order", "նույն"), order: S.at("greek_order", "հերթականությունը՝"),
  ayb: S.at("greek_order", "այբ,"), ben: S.at("greek_order", "բեն,"), gim: S.at("greek_order", "գիմ,"), da: S.at("greek_order", "դա,"),
  alpha: S.at("greek_order", "ալֆա,"), beta: S.at("greek_order", "բետա,"), gamma: S.at("greek_order", "գամմա,"), delta: S.at("greek_order", "դելտա։"),
  newLetters: S.at("greek_order", "հորինեց"), insert: S.at("greek_order", "արանքներում"),
  numbers: S.at("numbers", "թվեր"), thirtySix: S.at("numbers", "36"),
  units: S.at("numbers", "միավորներ,"), tens: S.at("numbers", "տասնավորներ,"), hundreds: S.at("numbers", "հարյուրավորներ"), thousands: S.at("numbers", "հազարավորներ։"),
  value1: S.at("numbers", "մեկն"), value10: S.at("numbers", "տասը,"), value100: S.at("numbers", "հարյուր,"), value1000: S.at("numbers", "հազար։"),
  tradition: S.at("first_sentence", "Ասում"), proverbs: S.at("first_sentence", "Սողոմոնի"),
  classic1: S.at("first_sentence", "Ճանաչել", 0), classic2: S.at("first_sentence", "զիմաստութիւն"), classic3: S.at("first_sentence", "եւ"),
  classic4: S.at("first_sentence", "զխրատ,"), classic5: S.at("first_sentence", "իմանալ"), classic6: S.at("first_sentence", "զբանս"), classic7: S.at("first_sentence", "հանճարոյ"),
  modern1: S.at("first_sentence", "Ճանաչել", 1), modern2: S.at("first_sentence", "իմաստությունն"), modern3: S.at("first_sentence", "ու"),
  modern4: S.at("first_sentence", "խրատը,"), modern5: S.at("first_sentence", "հասկանալ"), modern6: S.at("first_sentence", "հանճարի"), modern7: S.at("first_sentence", "խոսքերը"),
  bible: S.at("result", "Աստվածաշունչը"), greekBooks: S.at("result", "հունական"), syriacBooks: S.at("result", "ասորական"), golden: S.at("result", "ոսկեդար"),
  decision: S.at("takeaway", "որոշում"), kingdom: S.at("takeaway", "Թագավորությունը"), lost: S.at("takeaway", "կորավ,"), writing: S.at("takeaway", "գիրը"), remains: S.at("takeaway", "մնաց"),
};
// Original Ա..Ք, including Ւ; later Օ/Ֆ are never included in the 36-letter numeral grid.
const LETTERS = Array.from({ length: 36 }, (_, i) => String.fromCodePoint(0x0531 + i));
const NEW = new Set(["Ը", "Ժ", "Խ", "Ծ", "Ձ", "Ղ", "Ճ", "Ջ", "Ռ"]);
const value = (i: number) => (i % 9 + 1) * 10 ** Math.floor(i / 9);
const on = (t: number, at: number) => ramp(t, at, .35);
const progress = (t: number, key: string) => ramp(t, S.beat(key).start, Math.max(.1, S.slotEnd(key, 0) - S.beat(key).start), easeInOut);
const Text: React.FC<{ text: React.ReactNode; x?: number; y: number; w?: number; size?: number; color?: string; opacity?: number }> =
  ({ text, x = 540, y, w = 880, size = 38, color = C.ink, opacity = 1 }) => <Tag text={text} x={x} y={y} width={w} size={size} color={color} opacity={opacity} />;
const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => <svg width={1080} height={1920} style={{ position: "absolute", opacity }}>{children}</svg>;
const Tile: React.FC<{ letter: string; x: number; y: number; color?: string; opacity?: number; size?: number }> = ({ letter, x, y, color = C.ink, opacity = 1, size = 62 }) => <g opacity={opacity}>
  <rect x={x - 37} y={y - 47} width={74} height={92} rx={14} fill={C.panel} stroke={color} strokeWidth={2} />
  <text x={x} y={y + size * .34} textAnchor="middle" fontFamily={FONT} fontSize={size} fontWeight={800} fill={color}>{letter}</text>
</g>;

const Challenge: React.FC<{ t: number; answer: boolean }> = ({ t, answer }) => {
  // Six written units; this does not assert a count of spoken phonemes or unwrite the implicit schwas.
  const units = ["ճ", "ն", "ճ", "ղ", "ու", "կ"];
  const x = (i: number) => 215 + i * 130;
  return <>
    <Text text="ճնճղուկ" y={340} size={84} opacity={on(t, Q.challenge)} />
    <Svg>
      {units.map((l, i) => {
        const fit = i === 1 ? "ν" : i === 5 ? "κ" : "";
        const red = answer && (i === 0 || i === 2 || i === 3);
        const pulse = answer ? .65 + .35 * Math.sin(t * 4 + i) : 1;
        return <g key={i}>
          <Tile letter="" x={x(i)} y={600} color={red ? C.red : fit && t >= Q.one ? C.orange : C.grey} opacity={1} />
          {fit ? <text x={x(i)} y={622} textAnchor="middle" fontFamily={FONT} fontSize={62} fill={C.orange} opacity={on(t, Q.one)}>{fit}</text> : null}
          <text x={x(i)} y={485} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={red ? C.red : C.ink} opacity={red ? pulse : 1}>{l}</text>
        </g>;
      })}
      <path d="M180 760 H900" stroke={C.grey} strokeWidth={3} />
      {["ν", "κ", "α", "β", "γ", "δ"].map((l, i) => <Tile key={l} letter={l} x={215 + i * 130} y={850} color={C.dim} opacity={on(t, Q.greek)} size={52} />)}
      <circle cx={lerp(180, 900, progress(t, answer ? "no_letters" : "challenge"))} cy={760} r={9} fill={C.orange} />
    </Svg>
    <Text text="մեկ հնչյուն · մեկ տառ" y={1035} size={36} opacity={on(t, Q.one) * (answer ? 1 - on(t, Q.mashtots) : 1)} />
    <Text text="ճ" x={400} w={150} y={1035} size={64} color={C.red} opacity={answer ? on(t, Q.ch) : 0} />
    <Text text="ղ" x={680} w={150} y={1035} size={64} color={C.red} opacity={answer ? on(t, Q.gh) : 0} />
    <Text text="Մաշտոց" y={300} size={40} color={C.orange} opacity={answer ? on(t, Q.mashtots) : 0} />
    <Text text="Չի ստացվի" y={700} size={36} color={C.red} opacity={answer ? on(t, Q.fail) : 0} />
  </>;
};

const Author: React.FC<{ t: number }> = ({ t }) => <>
  {["լատինական", "հունական", "արաբական"].map((s, i) => <React.Fragment key={s}>
    <Text text={s} x={390} w={460} y={370 + i * 130} size={38} color={C.dim} opacity={on(t, Q.most)} />
    <Text text="?" x={815} w={150} y={370 + i * 130} size={58} color={C.dim} opacity={on(t, Q.most)} />
  </React.Fragment>)}
  <Svg>
    <rect x={150} y={745} width={780} height={130} rx={22} fill={C.panel} stroke={C.orange} strokeWidth={3} opacity={on(t, Q.ours)} />
    <path d="M540 880 V920 M330 955 V920 H750 V955" stroke={C.dim} strokeWidth={4} fill="none" opacity={on(t, Q.took)} />
    <circle cx={lerp(180, 900, progress(t, "author"))} cy={700} r={8} fill={C.orange} />
  </Svg>
  <Text text="Ա Բ Գ Դ" x={350} w={330} y={805} size={48} color={C.orange} opacity={on(t, Q.ours)} />
  <Text text="Մաշտոց" x={760} w={320} y={805} size={42} opacity={on(t, Q.author)} />
  <Text text="վերցրեց" x={330} w={300} y={1010} color={C.blue} opacity={on(t, Q.took)} />
  <Text text="հորինեց" x={750} w={300} y={1010} color={C.orange} opacity={on(t, Q.invented)} />
</>;

const Book: React.FC<{ x: number; y: number; opacity?: number; color?: string; open?: number }> = ({ x, y, opacity = 1, color = C.ink, open = 0 }) => <g transform={`translate(${x} ${y})`} opacity={opacity}>
  <path d={`M-130 -95 Q-65 ${-110 - 20 * open} 0 -75 Q65 ${-110 - 20 * open} 130 -95 V100 Q65 80 0 105 Q-65 80 -130 100Z`} fill={C.panel} stroke={color} strokeWidth={4} />
  <path d="M0 -75 V105" stroke={color} strokeWidth={3} />
  {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M-105 ${-45 + i * 25} H-25 M25 ${-45 + i * 25} H105`} stroke={color} strokeWidth={3} opacity={.45} />)}
</g>;

const Problem: React.FC<{ t: number }> = ({ t }) => <>
  <Text text="նկարազարդում" y={300} size={30} color={C.dim} />
  <Svg>
    {/* A west/east partition diagram, explicitly not a reconstruction of the 387 border. */}
    <rect x={160} y={400} width={380} height={175} rx={20} fill={C.panel} stroke={C.blue} strokeWidth={3} opacity={on(t, Q.armenia)} />
    <rect x={540} y={400} width={380} height={175} rx={20} fill={C.panel} stroke={C.orange} strokeWidth={3} opacity={on(t, Q.armenia)} />
    <path d="M540 395 V580" stroke={C.ink} strokeWidth={4} strokeDasharray="8 10" opacity={on(t, Q.armenia)} />
    <Book x={330} y={760} opacity={on(t, Q.church)} open={progress(t, "problem")} color={C.blue} />
    <Book x={750} y={760} opacity={on(t, Q.church)} open={progress(t, "problem")} color={C.orange} />
    {[330, 540, 750].map((x, i) => <g key={x} opacity={on(t, Q.puzzled)} transform={`translate(${x} 1025)`}>
      <circle r={22} fill={C.grey} /><path d="M-37 62 Q0 8 37 62" fill={C.grey} />
      <text y={-30 - 4 * Math.sin(t * 2 + i)} textAnchor="middle" fontFamily={FONT} fontSize={38} fill={C.ink}>?</text>
    </g>)}
    <circle cx={lerp(270, 810, ramp(t, Q.preaching, Math.max(.1, S.slotEnd("problem", 0) - Q.preaching), easeInOut))} cy={610} r={10} fill={C.orange} opacity={on(t, Q.preaching)} />
  </Svg>
  <Text text="Հայաստան" y={350} size={42} opacity={on(t, Q.armenia)} />
  <Text text="Բյուզանդիա" x={350} w={340} y={485} size={36} color={C.blue} opacity={on(t, Q.west)} />
  <Text text="Պարսկաստան" x={730} w={340} y={485} size={36} color={C.orange} opacity={on(t, Q.east)} />
  <Text text="հունարեն" x={330} w={330} y={925} size={34} color={C.blue} opacity={on(t, Q.greekBook)} />
  <Text text="ասորերեն" x={750} w={330} y={925} size={34} color={C.orange} opacity={on(t, Q.syriacBook)} />
</>;

const Rule: React.FC<{ t: number }> = ({ t }) => {
  const exception = on(t, Q.u);
  const count = Math.floor(LETTERS.length * ramp(t, Q.count, Math.max(.2, Q.principle - Q.count), easeInOut));
  return <>
    <Text text="մոտ 405" y={310} size={58} color={C.orange} opacity={on(t, Q.year)} />
    <Svg>
      {LETTERS.map((l, i) => <g key={l} opacity={(t < Q.count ? 0 : i < count ? 1 : .08) * (1 - .8 * exception)}>
        <text x={200 + (i % 9) * 85} y={440 + Math.floor(i / 9) * 100} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={48} fill={C.ink}>{l}</text>
      </g>)}
      <path d={Array.from({ length: 81 }, (_, i) => `${i ? "L" : "M"}${210 + i * 3},${885 + Math.sin(i * .35 - t * 5) * 20}`).join(" ")} stroke={C.orange} strokeWidth={4} fill="none" opacity={on(t, Q.principle)} />
      <Tile letter="Ա" x={800} y={885} opacity={on(t, Q.principle) * (1 - exception)} color={C.orange} />
      <g opacity={exception}>
        <Tile letter="Ո" x={695} y={885} opacity={on(t, Q.two)} color={C.orange} />
        <Tile letter="Ւ" x={795} y={885} opacity={on(t, Q.two)} color={C.orange} />
      </g>
    </Svg>
    <Text text="36 տառ" y={775} size={40} opacity={on(t, Q.count) * (1 - exception)} />
    <Text text="հնարավորինս մեկ հնչյուն · մեկ տառ" y={1030} size={34} opacity={on(t, Q.principle) * (1 - exception)} />
    <Text text="ու" y={805} size={64} color={C.orange} opacity={exception} />
    <Text text="ο + υ" x={745} w={350} y={1015} size={42} color={C.blue} opacity={on(t, Q.greekU)} />
  </>;
};

const GreekOrder: React.FC<{ t: number }> = ({ t }) => {
  const gapDur = Math.min(.65, Math.max(.2, (S.slotEnd("greek_order", 0) - Q.insert) * .35));
  const gap = ramp(t, Q.insert, gapDur, easeInOut);
  const inserted = ramp(t, Q.insert + gapDur, Math.max(.3, S.slotEnd("greek_order", 0) - Q.insert - gapDur), easeInOut);
  const Greek = ["Α", "Β", "Γ", "Δ", "Ε", "Ζ", "Η", "Θ"];
  const Armenian = ["Ա", "Բ", "Գ", "Դ", "Ե", "Զ", "Է", "Թ"];
  const names = [Q.ayb, Q.ben, Q.gim, Q.da], greekNames = [Q.alpha, Q.beta, Q.gamma, Q.delta];
  const xpos = (i: number) => 160 + i * 95 + (i === 7 ? gap * 95 : 0);
  return <>
    <Text text="հունական հերթականություն" y={305} size={38} opacity={on(t, Q.order)} />
    <Svg>
      {Greek.map((l, i) => {
        const x = xpos(i);
        const lit = i < 4 ? on(t, names[i]) : on(t, Q.order);
        const second = i < 4 ? ramp(t, greekNames[i], .8) * (1 - ramp(t, greekNames[i] + .8, .4)) : 0;
        return <g key={l}>
          <Tile letter={l} x={x} y={460} color={second > .1 ? C.orange : C.blue} />
          <path d={`M${x} 510 V650`} fill="none" stroke={second > .1 ? C.orange : C.blue} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - on(t, Q.same) * lit} />
          <Tile letter={Armenian[i]} x={x} y={705} color={lit ? C.ink : C.dim} />
        </g>;
      })}
      <Tile letter="Ը" x={825} y={lerp(575, 705, inserted)} color={C.orange} opacity={inserted} />
      {["Ժ", "Խ", "Ծ", "Ձ", "Ղ", "Ճ", "Ջ", "Ռ"].map((l, i) => {
        const drop = ramp(t, Q.newLetters + i * .08, Math.max(.25, Q.insert - Q.newLetters), easeInOut);
        return <Tile key={l} letter={l} x={160 + i * 105} y={lerp(800, 960, drop)} color={C.orange} opacity={drop} size={54} />;
      })}
      <circle cx={lerp(160, 920, progress(t, "greek_order"))} cy={805} r={9} fill={C.orange} />
    </Svg>
    <Text text="նոր տառեր" y={1060} size={34} color={C.orange} opacity={on(t, Q.newLetters)} />
  </>;
};

const Numbers: React.FC<{ t: number }> = ({ t }) => {
  const labels = ["միավորներ", "տասնավորներ", "հարյուրավորներ", "հազարավորներ"];
  const rows = [Q.units, Q.tens, Q.hundreds, Q.thousands], highlights = [Q.value1, Q.value10, Q.value100, Q.value1000];
  const morph = on(t, Q.thirtySix);
  return <>
    <Text text="Տառերը նաև թվեր էին" y={310} size={42} opacity={on(t, Q.numbers)} />
    <Svg>
      {LETTERS.map((l, i) => {
        const row = Math.floor(i / 9), col = i % 9;
        const x = lerp(160 + (i % 8) * 105, 170 + col * 92, morph);
        const y = lerp(410 + Math.floor(i / 8) * 125, 455 + row * 170, morph);
        const hi = col === 0 && t >= highlights[row];
        return <g key={l}>
          <rect x={x - 39} y={y - 43} width={78} height={100} rx={12} fill={C.panel} stroke={hi ? C.orange : C.grey} strokeWidth={hi ? 4 : 2} />
          <text x={x} y={y + 1} textAnchor="middle" fontFamily={FONT} fontSize={42} fontWeight={800} fill={hi ? C.orange : C.ink}>{l}</text>
          <text x={x} y={y + 41} textAnchor="middle" fontFamily={FONT} fontSize={30} fill={hi ? C.orange : C.dim} opacity={on(t, rows[row])}>{value(i)}</text>
        </g>;
      })}
      <circle cx={lerp(160, 920, progress(t, "numbers"))} cy={1060} r={8} fill={C.orange} />
    </Svg>
    {labels.map((l, row) => <Text key={l} text={l} y={385 + row * 170} size={30} color={C.dim} opacity={on(t, rows[row])} />)}
  </>;
};

const FirstSentence: React.FC<{ t: number }> = ({ t }) => {
  const classic = ["Ճանաչել", "զիմաստութիւն", "եւ", "զխրատ,", "իմանալ", "զբանս", "հանճարոյ"];
  const ct = [Q.classic1, Q.classic2, Q.classic3, Q.classic4, Q.classic5, Q.classic6, Q.classic7];
  const modern = ["Ճանաչել", "իմաստությունն", "ու", "խրատը,", "հասկանալ", "հանճարի", "խոսքերը"];
  const mt = [Q.modern1, Q.modern2, Q.modern3, Q.modern4, Q.modern5, Q.modern6, Q.modern7];
  // Each word writes during its own actual spoken interval. The quotation is never labelled an original page.
  const write = (word: string, at: number, capitals: boolean) => {
    const shown = capitals ? word.toLocaleUpperCase("hy-AM") : word;
    const end = S.beat("first_sentence").words.find((w) => Math.abs(w.start - at) < .00001)?.end ?? at + .3;
    const n = Math.floor(shown.length * ramp(t, at, Math.max(.05, end - at), easeInOut));
    return <span style={{ display: "inline-block", margin: "0 9px", opacity: t >= at ? 1 : 0 }}>{shown.slice(0, n)}<span style={{ visibility: "hidden" }}>{shown.slice(n)}</span></span>;
  };
  return <>
    <Text text="Ասում են" y={310} size={34} color={C.dim} opacity={on(t, Q.tradition)} />
    <Svg><Book x={540} y={640} open={progress(t, "first_sentence")} /></Svg>
    <Text text="Սողոմոնի առակներ" y={390} size={40} opacity={on(t, Q.proverbs)} />
    <div style={{ position: "absolute", left: 130, top: 470, width: 820, fontFamily: FONT, fontSize: 48, lineHeight: 1.5, fontWeight: 800, color: C.orange, textAlign: "center", background: C.bg2 }}>
      {classic.map((w, i) => <React.Fragment key={i}>{write(w, ct[i], true)}</React.Fragment>)}
    </div>
    <div style={{ position: "absolute", left: 130, top: 850, width: 820, fontFamily: FONT, fontSize: 38, lineHeight: 1.4, fontWeight: 650, color: C.ink, textAlign: "center" }}>
      {modern.map((w, i) => <React.Fragment key={i}>{write(w, mt[i], false)}</React.Fragment>)}
    </div>
  </>;
};

const Results: React.FC<{ t: number }> = ({ t }) => <>
  <Svg>
    <path d="M150 810 H930 M150 1040 H930" stroke={C.grey} strokeWidth={8} />
    <Book x={540} y={640} opacity={1 - on(t, Q.bible)} open={progress(t, "result")} color={C.dim} />
    <Book x={330} y={570} opacity={on(t, Q.bible)} open={progress(t, "result")} color={C.orange} />
    <Book x={750} y={570} opacity={on(t, Q.greekBooks)} open={progress(t, "result")} color={C.ink} />
    <Book x={540} y={910} opacity={on(t, Q.syriacBooks)} open={progress(t, "result")} color={C.ink} />
    <circle cx={lerp(180, 900, progress(t, "result"))} cy={810} r={9} fill={C.orange} />
  </Svg>
  <Text text="հայերեն" y={320} size={42} color={C.orange} />
  <Text text="Աստվածաշունչ" x={330} w={360} y={730} size={32} opacity={on(t, Q.bible)} />
  <Text text="հունական գրքեր" x={750} w={360} y={730} size={32} opacity={on(t, Q.greekBooks)} />
  <Text text="ասորական գրքեր" x={540} w={400} y={1060} size={32} opacity={on(t, Q.syriacBooks)} />
  <Text text="ոսկեդար" y={380} size={54} color={C.orange} opacity={on(t, Q.golden)} />
</>;

const Takeaway: React.FC<{ t: number }> = ({ t }) => <>
  <Svg>
    <path d="M420 405 L390 290 L470 335 L540 250 L610 335 L690 290 L660 405Z" fill={C.khaki} stroke={C.orange} strokeWidth={4} opacity={on(t, Q.kingdom) * (1 - on(t, Q.lost))} />
    {LETTERS.map((l, i) => <text key={l} x={200 + (i % 9) * 85} y={570 + Math.floor(i / 9) * 105} textAnchor="middle" fontFamily={FONT} fontSize={48} fontWeight={800} fill={NEW.has(l) && t >= Q.decision ? C.orange : C.ink}>{l}</text>)}
    <circle cx={lerp(200, 880, ramp(t, S.beat("takeaway").start, Math.max(.1, Q.remains - S.beat("takeaway").start), easeInOut))} cy={970} r={8} fill={C.orange} />
  </Svg>
  <Text text="Օ · Ֆ" y={940} size={38} color={C.dim} opacity={on(t, Q.writing)} />
  <Text text="Թագավորությունը կորավ, բայց գիրը մնաց" y={1040} size={36} color={C.orange} opacity={on(t, Q.remains)} />
</>;

export const Mashtots: React.FC = () => {
  // Settle before the marked closing pause, then retain an entirely still frame through the tail.
  const t = Math.min(useT(), S.beat("takeaway").end + .4);
  const beat = S.beats.find((b, i) => t >= b.start && (i === S.beats.length - 1 || t < S.beats[i + 1].start)) ?? S.beats[0];
  return <AbsoluteFill style={{ background: C.bg, fontFamily: FONT }}>
    <Backdrop>
      {beat.key === "rule" ? <Text text="Եդեսիա և Սամոսատ, գրիչ Հռոփանոսի օգնությամբ (Կորյուն, «Վարք Մաշտոցի»)" y={155} size={30} color={C.dim} /> : null}
      {beat.key === "challenge" || beat.key === "no_letters" ? <Challenge t={t} answer={beat.key === "no_letters"} /> : beat.key === "author" ? <Author t={t} /> : beat.key === "problem" ? <Problem t={t} /> : beat.key === "rule" ? <Rule t={t} /> : beat.key === "greek_order" ? <GreekOrder t={t} /> : beat.key === "numbers" ? <Numbers t={t} /> : beat.key === "first_sentence" ? <FirstSentence t={t} /> : beat.key === "result" ? <Results t={t} /> : <Takeaway t={t} />}
    </Backdrop>
    <PortraitCaptions pages={S.pages} end={S.duration + TAIL_S} />
    <Audio src={staticFile(`mashtots/${S.audio}`)} />
  </AbsoluteFill>;
};
